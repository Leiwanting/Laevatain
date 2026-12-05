/* ============================================================
 * LsCT · Laevatain_sky's Cryptography Toolbox
 * Copyright (C) 2026 Laevatain_sky (Laevatian); AI-assisted development.
 *
 * This file is part of LsCT and is licensed under the
 * GNU Affero General Public License, version 3 (AGPL-3.0) ONLY.
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of version 3 of the GNU Affero General Public License
 * as published by the Free Software Foundation.
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * Network use (AGPL-3.0 Section 13): if you modify this program and let
 * users interact with it over a network, you must offer them the
 * Corresponding Source of your modified version.
 *
 * The full text of AGPL-3.0 is in the LICENSE file at the project root.
 * No commercial dual-license is offered at present; see README.md.
 * Third-party components keep their own licenses: see
 * THIRD_PARTY_NOTICES.md.
 * ============================================================ */
/* ============================================================
 * ECVRF —— 可验证随机函数（RFC 9381）
 * ------------------------------------------------------------
 * 本批上线：ECVRF-P256-SHA256-TAI（suite_string = 0x01）
 *
 * VRF 的性质：持有私钥者可对任意输入 alpha 算出伪随机输出 beta 与证明 pi；
 * 任何人能用公钥验证 pi 确实对应 (alpha, beta)，但无法自行算出新的 beta，
 * 也无法从 (pi, beta) 反推 alpha。用于抽签 / 共识 / 隐私索引等场景。
 *
 * 官方向量（RFC 9381 附录 Example 10 / 11 / 12）：
 *   SK、PK、alpha、H（哈希到曲线点）、k（nonce）、U=k·B、V=k·H、
 *   pi（81 字节 = Gamma 33 ‖ c 16 ‖ s 32）、beta 全部逐项吻合。
 *
 * ⚠ 三条不可改的常量（改了向量立刻全红，别凭记忆改）：
 *   - encode_to_curve 前后分隔符 = 0x01 / 0x00
 *   - challenge_generation 前后分隔符 = 0x02 / 0x00，cLen = 16
 *   - proof_to_hash 前后分隔符 = 0x03 / 0x00
 *   三者共用前缀 suite_string = 0x01。
 *
 * ⚠ ECVRF-EDWARDS25519-SHA512-TAI（suite 0x03）本批【未上线】：
 *   官方 H 已用 V = [k]H 反推独立确认无误，但 encode_to_curve 的
 *   hash 输入构造（含 64 字节 SHA-512 输出如何取 32 字节点编码）
 *   未能与 RFC 9381 §5.4.1.1 的 edwards25519 分支对齐，
 *   六种输入布局 × ctr 0..63 全部未命中 → 按规矩不上线，留待后续。
 * ============================================================ */
(function () {
  'use strict';
  if (typeof ALGOS === 'undefined') return;
  function G(n) { return (typeof window !== 'undefined' ? window : globalThis)[n]; }
  var push = (typeof reg === 'function') ? reg : function (o) { ALGOS.push(o); };

  /* ---------------- 自包含的小工具 ---------------- */
  function h2b(s) {
    s = String(s || '').replace(/[\s:]/g, '');
    if (s.length % 2) throw new Error('Hex 长度必须是偶数');
    if (!/^[0-9a-fA-F]*$/.test(s)) throw new Error('Hex 含非法字符');
    var o = new Uint8Array(s.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16);
    return o;
  }
  function b2h(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
    return s;
  }
  function cat() {
    var n = 0, i, j;
    for (i = 0; i < arguments.length; i++) n += arguments[i].length;
    var o = new Uint8Array(n), p = 0;
    for (i = 0; i < arguments.length; i++) {
      var a = arguments[i];
      for (j = 0; j < a.length; j++) o[p++] = (typeof a[j] === 'number') ? a[j] : a[j];
    }
    return o;
  }
  function u8(b) { return (b instanceof Uint8Array) ? b : new Uint8Array(b); }
  var SUITE = 0x01;

  function C256() {
    var c = G('CURVES') && G('CURVES').p256;
    if (!c) throw new Error('P-256 曲线不可用');
    return c;
  }
  function sha(b) { return u8(G('sha256Bytes')(u8(b))); }

  /* HMAC-SHA-256：只需要能对任意字节串调用 SHA-256，key 自行填充到 64 字节 */
  function hmac(key, msg) {
    var K = u8(key), i;
    if (K.length > 64) K = sha(K);
    var ipad = new Uint8Array(64), opad = new Uint8Array(64);
    for (i = 0; i < 64; i++) { ipad[i] = 0x36; opad[i] = 0x5c; }
    for (i = 0; i < K.length; i++) { ipad[i] ^= K[i]; opad[i] ^= K[i]; }
    return sha(cat(opad, sha(cat(ipad, u8(msg)))));
  }

  function beInt(b) { var v = 0n; for (var i = 0; i < b.length; i++) v = (v << 8n) | BigInt(b[i]); return v; }
  function beStr(v, n) { var o = new Uint8Array(n); for (var i = n - 1; i >= 0; i--) { o[i] = Number(v & 0xffn); v >>= 8n; } return o; }

  /* ---------------- ECVRF 构件 ---------------- */
  /* point_to_string：SEC1 压缩点，ptLen = 33 */
  function ptStr(C, P) { return u8(C.pointToBytes(P, true)); }
  /* string_to_point：解码失败返回 null（RFC 要求输出 INVALID） */
  function strPt(C, b) {
    try {
      var P = C.bytesToPoint(u8(b));
      if (!P || P.x === null) return null;
      if (!C.isOnCurve(P.x, P.y)) return null;
      return P;
    } catch (e) { return null; }
  }

  /* §5.4.1.1 try-and-increment：H = Hash(01 ‖ 01 ‖ salt ‖ alpha ‖ ctr ‖ 00)
     解释成点用 string_to_point(0x02 ‖ s) —— 前缀固定 0x02（取偶 y），
     x 不在曲线上时该次 INVALID，ctr 递增重试。 */
  function encodeToCurve(C, salt, alpha) {
    var ctr, hs, P;
    for (ctr = 0; ctr < 256; ctr++) {
      hs = sha(cat([SUITE, 0x01], u8(salt), u8(alpha), [ctr & 0xff], [0x00]));
      P = strPt(C, cat([0x02], hs));
      if (P) return { H: P, ctr: ctr };
    }
    throw new Error('ECVRF：哈希到曲线失败（256 次均未命中）');
  }

  /* §5.4.2.1 nonce：RFC 6979 HMAC_DRBG，m = point_to_string(H)，
     省略 RFC 6979 step h.3 的「适合 DSA/ECDSA」检查（VRF 无 r/s）。 */
  function nonce6979(x, hString, q, qlen) {
    function bits2int(b) {
      var bl = b.length * 8, v = beInt(b);
      return bl > qlen ? (v >> BigInt(bl - qlen)) : v;
    }
    function int2oct(i) { return beStr(i, (qlen + 7) >> 3); }
    function bits2oct(b) {
      var z1 = bits2int(b), z2 = z1 >= q ? z1 - q : z1;
      return int2oct(z2);
    }
    var h1 = sha(hString);
    var V = new Uint8Array(32), K = new Uint8Array(32), i;
    for (i = 0; i < 32; i++) { V[i] = 0x01; K[i] = 0x00; }
    var xo = int2oct(x), ho = bits2oct(h1);
    K = hmac(K, cat(V, [0x00], xo, ho)); V = hmac(K, V);
    K = hmac(K, cat(V, [0x01], xo, ho)); V = hmac(K, V);
    for (var guard = 0; guard < 1000; guard++) {
      var T = [], tlen = 0;
      while (tlen < qlen) { V = hmac(K, V); T.push(V); tlen += V.length * 8; }
      var k = bits2int(cat.apply(null, T));
      if (k >= 1n && k < q) return k;
      K = hmac(K, cat(V, [0x00])); V = hmac(K, V);
    }
    throw new Error('ECVRF：RFC 6979 nonce 派生失败');
  }

  /* §5.4.3 challenge：c = LE/BE 解析(截断到 cLen=16) 的
     Hash(01 ‖ 02 ‖ Y ‖ H ‖ Gamma ‖ U ‖ V ‖ 00) */
  function challenge(C, Y, H, Gam, U, V) {
    var hs = sha(cat([SUITE, 0x02], ptStr(C, Y), ptStr(C, H), ptStr(C, Gam), ptStr(C, U), ptStr(C, V), [0x00]));
    return beInt(hs.slice(0, 16));
  }

  /* §5.3 proof_to_hash：beta = Hash(01 ‖ 03 ‖ cofactor·Gamma ‖ 00)，本套件 cofactor = 1 */
  function proofToHash(C, Gam) {
    return sha(cat([SUITE, 0x03], ptStr(C, Gam), [0x00]));
  }

  function proveRaw(skHex, alpha) {
    var C = C256(), n = C.n;
    var skb = h2b(skHex);
    if (skb.length !== 32) throw new Error('ECVRF-P256 私钥需 32 字节（64 位 Hex）');
    var x = beInt(skb);
    if (x < 1n || x >= n) throw new Error('ECVRF-P256 私钥标量不在 [1, n-1]');
    var B = { x: C.gx, y: C.gy };
    var Y = C.mul(x, B), Ys = ptStr(C, Y);
    var e = encodeToCurve(C, Ys, alpha);
    var H = e.H, hs = ptStr(C, H);
    var Gam = C.mul(x, H);
    var k = nonce6979(x, hs, n, 256);
    var U = C.mul(k, B), V = C.mul(k, H);
    var c = challenge(C, Y, H, Gam, U, V);
    var s = (k + c * x) % n;
    return {
      pk: b2h(Ys), h: b2h(hs), ctr: e.ctr, gamma: Gam,
      k: k, U: U, V: V, c: c, s: s,
      pi: b2h(cat(ptStr(C, Gam), beStr(c, 16), beStr(s, 32))),
      beta: b2h(proofToHash(C, Gam))
    };
  }

  function verifyRaw(pkHex, alpha, piHex) {
    var C = C256(), n = C.n;
    var pkb = h2b(pkHex);
    if (pkb.length !== 33) throw new Error('ECVRF-P256 公钥需 33 字节压缩点（66 位 Hex）');
    var Y = strPt(C, pkb);
    if (!Y) throw new Error('ECVRF-P256 公钥不是曲线上的有效点');
    var pi = h2b(piHex);
    if (pi.length !== 81) throw new Error('ECVRF-P256 证明需 81 字节（162 位 Hex）');
    var Gam = strPt(C, pi.slice(0, 33));
    if (!Gam) throw new Error('证明中的 Gamma 不是有效点');
    var c = beInt(pi.slice(33, 49));
    var s = beInt(pi.slice(49, 81));
    if (s >= n) throw new Error('证明中的 s 不满足 s < q');
    var H = encodeToCurve(C, pkb, alpha).H;
    var B = { x: C.gx, y: C.gy };
    /* U = s·B − c·Y ；V = s·H − c·Gamma */
    var U = C.add(C.mul(s, B), C.neg(C.mul(c, Y)));
    var V = C.add(C.mul(s, H), C.neg(C.mul(c, Gam)));
    var c2 = challenge(C, Y, H, Gam, U, V);
    if (c !== c2) throw new Error('验签失败：证明与输入/公钥不匹配');
    return { valid: true, c: c, beta: b2h(proofToHash(C, Gam)) };
  }

  /* 暴露给测试脚本直接调用（不经过 ALGOS 的文字 I/O 层） */
  try { (typeof window !== 'undefined' ? window : globalThis).ECVRF = { prove: proveRaw, verify: verifyRaw, encodeToCurve: function (pkHex, alpha) { var C = C256(); return encodeToCurve(C, h2b(pkHex), alpha); } }; } catch (e) {}

  /* ---------------- 条目 ---------------- */
  push({
    id: 'ecvrf-p256-keygen', name: 'ECVRF-P256 密钥生成（RFC 9381）', group: '椭圆曲线与高级代数',
    info: '生成 ECVRF-P256-SHA256-TAI 密钥对：私钥 x 为 32 字节大端标量，公钥 Y = x·B 为 33 字节 SEC1 压缩点（RFC 9381 §5.5，suite_string = 0x01）。VRF 私钥可对任意输入算出唯一的伪随机输出 beta 与证明 pi；公钥持有者能验证但不能自行算出新的 beta。椭圆曲线运算走项目既有 P-256 实现（雅可比标量乘）。',
    enc: function () {
      var C = C256(), n = C.n, x, i;
      var b = new Uint8Array(32);
      var gc = (typeof globalThis !== 'undefined' && globalThis.crypto) ? globalThis.crypto : null;
      for (i = 0; i < 32; i++) b[i] = 0;
      if (gc && gc.getRandomValues) gc.getRandomValues(b);
      else for (i = 0; i < 32; i++) b[i] = Math.floor(Math.random() * 256);
      x = beInt(b) % n;
      if (x === 0n) x = 1n;
      var Y = C.mul(x, { x: C.gx, y: C.gy });
      return '私钥 x（Hex，32 字节）: ' + b2h(beStr(x, 32)) +
             '\n公钥 Y（Hex，33 字节压缩）: ' + b2h(ptStr(C, Y));
    }
  });

  push({
    id: 'ecvrf-p256-prove', name: 'ECVRF-P256 证明（VRF 输出）', group: '椭圆曲线与高级代数',
    key: true, param: false,
    keyLabel: '私钥 x（32 字节 Hex）',
    info: '对输入 alpha 计算 VRF 证明 pi（81 字节 = Gamma 33 ‖ c 16 ‖ s 32），并给出 VRF 输出 beta = SHA-256(01 ‖ 03 ‖ Gamma ‖ 00)。nonce k 走 RFC 6979 确定性派生（RFC 9381 §5.4.2.1），同一私钥 + 同一输入永远得到同一个证明。哈希到曲线用 try-and-increment（§5.4.1.1）。官方向量（RFC 9381 Example 10/11/12）逐项吻合。',
    enc: function (b, k, p, fmt) {
      var r = proveRaw(String(k || ''), u8(b));
      return 'pi   = ' + r.pi + '\nbeta = ' + r.beta;
    }
  });

  push({
    id: 'ecvrf-p256-verify', name: 'ECVRF-P256 验证（RFC 9381）', group: '椭圆曲线与高级代数',
    key: true, param: true,
    keyLabel: '公钥 Y（33 字节 Hex，压缩点）',
    paramLabel: '证明 pi（81 字节 Hex）；输入栏填 alpha',
    info: '用公钥验证证明 pi 是否对应输入 alpha：重算 U = s·B − c·Y、V = s·H − c·Gamma，再算 c′ 与 pi 中的 c 比对（RFC 9381 §5.3）。通过后输出 VRF 输出 beta。s ≥ q、Gamma 不在曲线上、pi 长度不为 81 字节都会直接判无效——不做静默通过。官方向量（RFC 9381 Example 10/11/12）逐项吻合。',
    dec: function (b, k, p, fmt) {
      var r = verifyRaw(String(k || ''), u8(b), String(p || '').trim());
      return '验签通过：证明有效\nbeta = ' + r.beta;
    }
  });

  /* ============================================================
   * ECVRF-EDWARDS25519-SHA512-TAI（suite_string = 0x03）
   * ------------------------------------------------------------
   * 与 P-256 套件的六处结构差异（全部出自 RFC 9381 §5.5；改任何一条
   * 官方向量立刻全红，不要凭记忆改）：
   *   1. Hash = SHA-512（hLen = 64），不是 SHA-256
   *   2. 整数一律【小端】（int_to_string / string_to_int 走 RFC 8032
   *      §5.1.2 第一段）；P-256 是大端
   *   3. pi = Gamma(32) ‖ c(16) ‖ s(32) = 80 字节，不是 81
   *   4. nonce 走 §5.4.2.2（RFC 8032）：
   *      k = LE(SHA-512(SHA-512(SK)[32..63] ‖ h_string)) mod q，
   *      不是 P-256 用的 RFC 6979（§5.4.2.1）
   *   5. encode_to_curve 取哈希值【前 32 字节】做点解码
   *      （P-256 是 0x02 ‖ 32 字节）
   *   6. cofactor = 8：H 与 proof_to_hash 里的 Gamma 都要【乘 8】
   *      —— 第 6 条正是本套件此前一直对不上的唯一原因：P-256 的
   *      cofactor = 1，那边根本没这一步，照抄过来就永远差一个 8 倍点。
   * ============================================================ */
  var SUITE_ED = 0x03;

  /* 取项目既有的 edwards25519 原语（已被 FROST / RFC 9591 官方向量验证）。
     拿不到就明确报错，绝不静默退化成"算出一个错的值"。 */
  function EDX() {
    var g = (typeof window !== 'undefined' ? window : globalThis);
    var o = {
      B: g.ED_B, L: g.ED_L, add: g.edAdd, mul: g.edMul, neg: g.edNeg,
      ser: g.edSerialize, de: g.edDeserialize
    };
    var k;
    for (k in o) if (typeof o[k] === 'undefined' || o[k] === null) {
      throw new Error('edwards25519 原语不可用（缺 ' + k + '）：crypto_threshold.js 需在本文件之前加载');
    }
    return o;
  }
  function sha512b(b) {
    var f = G('sha512Digest');
    if (typeof f !== 'function') throw new Error('SHA-512 不可用');
    return u8(f(u8(b)));
  }
  function leInt(b) { var v = 0n, i; for (i = b.length - 1; i >= 0; i--) v = (v << 8n) | BigInt(b[i]); return v; }
  function leStr(v, n) { var o = new Uint8Array(n), i; v = BigInt(v); for (i = 0; i < n; i++) { o[i] = Number(v & 0xffn); v >>= 8n; } return o; }
  function isIdent(P) { return !!P && P[0] === 0n && P[1] === 1n; }

  /* RFC 8032 §5.1.5：SK（32 字节种子）→ 标量 x（clamp） */
  function edExpandSk(sk) {
    var h = sha512b(sk), a = new Uint8Array(32), i;
    for (i = 0; i < 32; i++) a[i] = h[i];
    a[0] &= 248; a[31] &= 127; a[31] |= 64;
    return leInt(a);
  }

  /* §5.4.1.1 + edwards25519 分支：H = 8 · string_to_point(hash[0..31]) */
  function edEncodeToCurve(E, pkStr, alpha) {
    var ctr, hs, P, H;
    for (ctr = 0; ctr < 256; ctr++) {
      hs = sha512b(cat([SUITE_ED, 0x01], u8(pkStr), u8(alpha), [ctr & 0xff], [0x00]));
      P = E.de(u8(hs.slice(0, 32)));
      if (P) {
        H = E.mul(P, 8n);
        if (!isIdent(H)) return { H: H, ctr: ctr };
      }
    }
    throw new Error('ECVRF-ED25519：哈希到曲线失败（256 次均未命中）');
  }

  /* §5.4.2.2 nonce（RFC 8032） */
  function edNonce(sk, hStr) {
    var hashedSk = sha512b(sk);
    var kString = sha512b(cat(hashedSk.slice(32, 64), u8(hStr)));
    return { k: leInt(kString) % EDX().L, kString: kString };
  }

  /* §5.4.3 challenge：c = LE(SHA-512(03 ‖ 02 ‖ Y ‖ H ‖ Gamma ‖ U ‖ V ‖ 00)[0..15]) */
  function edChallenge(E, Y, H, Gam, U, V) {
    var cs = sha512b(cat([SUITE_ED, 0x02], E.ser(Y), E.ser(H), E.ser(Gam), E.ser(U), E.ser(V), [0x00]));
    return leInt(cs.slice(0, 16));
  }

  /* §5.2 proof_to_hash：beta = SHA-512(03 ‖ 03 ‖ point_to_string(8·Gamma) ‖ 00) */
  function edProofToHash(E, Gam) {
    return sha512b(cat([SUITE_ED, 0x03], E.ser(E.mul(Gam, 8n)), [0x00]));
  }

  function edProveRaw(skHex, alpha) {
    var E = EDX(), L = E.L;
    var sk = h2b(skHex);
    if (sk.length !== 32) throw new Error('ECVRF-ED25519 私钥需 32 字节（64 位 Hex）');
    var x = edExpandSk(sk);
    var Y = E.mul(E.B, x), Ys = E.ser(Y);
    var e = edEncodeToCurve(E, Ys, alpha), H = e.H, hs = E.ser(H);
    var Gam = E.mul(H, x);
    var nz = edNonce(sk, hs), k = nz.k;
    var U = E.mul(E.B, k), V = E.mul(H, k);
    var c = edChallenge(E, Y, H, Gam, U, V);
    var s = (k + c * x) % L;
    return {
      sk: b2h(sk), pk: b2h(Ys), x: b2h(leStr(x, 32)), ctr: e.ctr, h: b2h(hs),
      kString: b2h(nz.kString), k: b2h(leStr(k, 32)),
      u: b2h(E.ser(U)), v: b2h(E.ser(V)),
      pi: b2h(cat(E.ser(Gam), leStr(c, 16), leStr(s, 32))),
      beta: b2h(edProofToHash(E, Gam))
    };
  }

  function edVerifyRaw(pkHex, alpha, piHex) {
    var E = EDX(), L = E.L;
    var pkb = h2b(pkHex);
    if (pkb.length !== 32) throw new Error('ECVRF-ED25519 公钥需 32 字节（64 位 Hex）');
    var Y = E.de(pkb);
    if (!Y) throw new Error('ECVRF-ED25519 公钥不是曲线上的有效点');
    var pi = h2b(piHex);
    if (pi.length !== 80) throw new Error('ECVRF-ED25519 证明需 80 字节（160 位 Hex）');
    var Gam = E.de(u8(pi.slice(0, 32)));
    if (!Gam) throw new Error('证明中的 Gamma 不是有效点');
    var c = leInt(pi.slice(32, 48));
    var s = leInt(pi.slice(48, 80));
    if (s >= L) throw new Error('证明中的 s 不满足 s < q');
    var H = edEncodeToCurve(E, pkb, alpha).H;
    /* U = s·B − c·Y ；V = s·H − c·Gamma */
    var U = E.add(E.mul(E.B, s), E.neg(E.mul(Y, c)));
    var V = E.add(E.mul(H, s), E.neg(E.mul(Gam, c)));
    var c2 = edChallenge(E, Y, H, Gam, U, V);
    if (c !== c2) throw new Error('验签失败：证明与输入/公钥不匹配');
    return { valid: true, c: c, beta: b2h(edProofToHash(E, Gam)) };
  }

  push({
    id: 'ecvrf-ed25519-keygen', name: 'ECVRF-ED25519 密钥生成（RFC 9381）', group: '椭圆曲线与高级代数',
    info: '生成 ECVRF-EDWARDS25519-SHA512-TAI 密钥对（suite_string = 0x03）：私钥是 32 字节随机种子 SK，标量 x 由 SHA-512(SK) 前半经 clamp（RFC 8032 §5.1.5）得到，公钥 Y = x·B 为 32 字节 RFC 8032 点编码。与 P-256 套件不同：整数一律小端，哈希用 SHA-512，证明 pi 为 80 字节。',
    enc: function () {
      var E = EDX(), i;
      var b = new Uint8Array(32);
      var gc = (typeof globalThis !== 'undefined' && globalThis.crypto) ? globalThis.crypto : null;
      if (gc && gc.getRandomValues) gc.getRandomValues(b);
      else for (i = 0; i < 32; i++) b[i] = Math.floor(Math.random() * 256);
      var x = edExpandSk(b);
      var Y = E.mul(E.B, x);
      return '私钥 SK（Hex，32 字节种子）: ' + b2h(b) +
             '\n标量 x = clamp(SHA-512(SK)[0..31])（小端）: ' + b2h(leStr(x, 32)) +
             '\n公钥 Y（Hex，32 字节 RFC 8032 点）: ' + b2h(E.ser(Y));
    }
  });

  push({
    id: 'ecvrf-ed25519-prove', name: 'ECVRF-ED25519 证明（VRF 输出）', group: '椭圆曲线与高级代数',
    key: true, param: false,
    keyLabel: '私钥 SK（32 字节 Hex 种子）',
    info: '对输入 alpha 计算 VRF 证明 pi（80 字节 = Gamma 32 ‖ c 16 ‖ s 32），并给出 VRF 输出 beta = SHA-512(03 ‖ 03 ‖ 8·Gamma ‖ 00)（64 字节）。nonce k 走 RFC 8032 派生（RFC 9381 §5.4.2.2），哈希到曲线用 try-and-increment 且取哈希值前 32 字节做点解码、再乘 cofactor 8（§5.4.1.1）。官方向量（RFC 9381 Example 16/17/18）逐项吻合。',
    enc: function (b, k, p, fmt) {
      var r = edProveRaw(String(k || ''), u8(b));
      return 'pi   = ' + r.pi + '\nbeta = ' + r.beta + '\n（H 命中 ctr = ' + r.ctr + '）';
    }
  });

  push({
    id: 'ecvrf-ed25519-verify', name: 'ECVRF-ED25519 验证（RFC 9381）', group: '椭圆曲线与高级代数',
    key: true, param: true,
    keyLabel: '公钥 Y（32 字节 Hex，RFC 8032 点）',
    paramLabel: '证明 pi（80 字节 Hex）；输入栏填 alpha',
    info: '用公钥验证证明 pi 是否对应输入 alpha：重算 U = s·B − c·Y、V = s·H − c·Gamma，再算 c′ 与 pi 中的 c 比对（RFC 9381 §5.3）。通过后输出 VRF 输出 beta。s ≥ q、Gamma 不在曲线上、pi 长度不为 80 字节都会直接判无效——不做静默通过。官方向量（RFC 9381 Example 16/17/18）逐项吻合。',
    dec: function (b, k, p, fmt) {
      var r = edVerifyRaw(String(k || ''), u8(b), String(p || '').trim());
      return '验签通过：证明有效\nbeta = ' + r.beta;
    }
  });

  try {
    var WX = (typeof window !== 'undefined' ? window : globalThis);
    WX.ECVRF = WX.ECVRF || {};
    WX.ECVRF.ed = { prove: edProveRaw, verify: edVerifyRaw };
  } catch (e) {}
})();
