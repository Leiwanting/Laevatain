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
 * SM9 密钥交换协议 —— GM/T 0044.3-2016 第 3 部分
 *
 * ⚠ 编号：密钥交换是【第 3 部分 0044.3】；0044.4 是密钥封装/公钥加密。
 *   此前路线图/CHANGELOG 误标 0044.4，已更正。
 *
 * 流程（A 发起 / B 响应，两次或可选三次传递）：
 *   A1–A4  Q_B=[H1(ID_B‖hid,N)]P1+P_pub-e ; R_A=[r_A]Q_B
 *   B1–B3  Q_A=[H1(ID_A‖hid,N)]P1+P_pub-e ; R_B=[r_B]Q_A
 *   B4     g1=e(R_A,de_B), g2=e(P_pub-e,P2)^r_B, g3=g1^r_B
 *   B5     SK_B=KDF(ID_A‖ID_B‖R_A‖R_B‖g1‖g2‖g3, klen)
 *   B6(选) S_B=Hash(0x82‖g1‖Hash(g2‖g3‖ID_A‖ID_B‖R_A‖R_B))
 *   A5     g1'=e(P_pub-e,P2)^r_A, g2'=e(R_B,de_A), g3'=g2'^r_A
 *   A6(选) S_1=Hash(0x82‖g1'‖Hash(g2'‖g3'‖ID_A‖ID_B‖R_A‖R_B))，校验 S_1=S_B
 *   A7     SK_A=KDF(ID_A‖ID_B‖R_A‖R_B‖g1'‖g2'‖g3', klen)
 *   A8/B8  S_A / S_2 = Hash(0x83‖g1‖Hash(...))
 *
 * hid：密钥交换专用 0x02（加密/封装用 0x03）。由 SM9-misc 官方测试向量
 *   Q_A/Q_B 反推钉死：hid=0x02 时 H1(ID‖hid) 复现 Q_A/Q_B，0x03 不复现。
 * 内核复用 crypto_sm9.js 的 __sm9Test（R-ate 配对 / G1·G2 点乘 / Fp12 /
 *   SM3-KDF / SM3），不重写双线性对。
 *
 * 官方向量：SM9-misc 的 sm9-key-ex.txt（pbc+gmp）与 GmSSL 3 sm9_exch.c
 *   硬编码 rA/rB 完全一致；IDA="Alice" / IDB="Bob" 取自 GmSSL sm9test.c。
 *   已逐字节对拍 Q_A/Q_B、R_A/R_B、g1/g2/g3、SK_A/SK_B。
 * 可选确认码：按 GM/T 0044.3 标准公式（SM3）计算，S_B / S_1 / S_A / S_2
 *   与官方 KAT 逐字节一致。
 * ⚠ 调试期踩过的坑：在 Node 探针里 new Uint8Array 属 Node realm，不是页面
 *   window.Uint8Array 的实例；直接喂 sm3Digest 会走 strToBytes(String(input))
 *   分支（把字节数组转成 "40,49,44,..." 再哈希），算出假值，一度误判为
 *   「第三方确认码口径不一致」。页面内条目用同 realm 字节数组，结果正确。
 *   回归里已加断言钉死这个陷阱，勿再用跨 realm 数组手算确认码。
 * ============================================================ */
(function () {
  'use strict';
  var HID_EXCH = new Uint8Array([0x02]);
  function T_() {
    var t = (typeof window !== 'undefined') ? window.__sm9Test : null;
    if (!t || !t.pairing || !t.sm3) throw new Error('SM9 内核未就绪（__sm9Test 缺失）');
    return t;
  }
  function cat() {
    var a = Array.prototype.slice.call(arguments), n = 0, i, o, q = 0;
    for (i = 0; i < a.length; i++) n += a[i].length;
    o = new Uint8Array(n);
    for (i = 0; i < a.length; i++) { o.set(a[i], q); q += a[i].length; }
    return o;
  }
  function utf8(s) { return new TextEncoder().encode(String(s)); }
  function h2b(h) { return new Uint8Array(String(h).match(/../g).map(function (x) { return parseInt(x, 16); })); }
  function b2h(b) { return Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function scalar(h) {
    var s = String(h || '').replace(/[\s:_]/g, '');
    if (!/^[0-9a-fA-F]{1,64}$/.test(s)) throw new Error('随机数须为 Hex（≤32 字节）');
    return BigInt('0x' + s);
  }
  function parse3(k, n, labels) {
    var p = String(k || '').split('|'), i;
    if (p.length < n) throw new Error('密钥栏须为 ' + labels);
    for (i = 0; i < n; i++) p[i] = p[i].trim();
    return p;
  }
  function parseP(p) {
    var a = String(p || '').split('|');
    if (a.length < 4) throw new Error('参数栏须为 ID_A|ID_B|rA|rB[:klen]');
    var o = { idA: a[0], idB: a[1], rA: scalar(a[2]), rB: a[3] ? scalar(a[3]) : null,
      klen: a.length > 4 && a[4].trim() ? parseInt(a[4], 10) : 16 };
    if (!(o.klen > 0 && o.klen < 65536)) throw new Error('klen 需为 1 ~ 65535 字节');
    if (!o.idA || !o.idB) throw new Error('ID_A / ID_B 不能为空');
    return o;
  }
  function g1bytes(T, P) { return h2b(T.g1ToHex(P)); }
  function hashConfirm(T, prefix, g1, g2, g3, idA, idB, ra, rb) {
    var inner = T.sm3(cat(g2, g3, idA, idB, ra, rb));
    return T.sm3(cat(new Uint8Array([prefix]), g1, inner));
  }
  function fullRun(mpkHex, deAHex, deBHex, o) {
    var T = T_();
    var mpk = T.parseG1(mpkHex), deA = T.parseG2(deAHex), deB = T.parseG2(deBHex);
    if (!T.g1IsOn(mpk)) throw new Error('mpk_e 不在 G1 上');
    if (!T.g2IsOn(deA) || !T.g2IsOn(deB)) throw new Error('de_A / de_B 不在 G2 上');
    var idA = utf8(o.idA), idB = utf8(o.idB);
    /* A1–A4 */
    var QB = T.g1Add(T.g1Mul(T.G1, T.h1(cat(idB, HID_EXCH))), mpk);
    var RA = T.g1Mul(QB, o.rA);
    if (!T.g1IsOn(RA)) throw new Error('R_A 计算失败（不在 G1 上）');
    /* B1–B3 */
    var QA = T.g1Add(T.g1Mul(T.G1, T.h1(cat(idA, HID_EXCH))), mpk);
    var RB = T.g1Mul(QA, o.rB);
    if (!T.g1IsOn(RB)) throw new Error('R_B 计算失败（不在 G1 上）');
    /* B4 —— B 侧视角 */
    var gPair = T.pairing(mpk, T.G2);                    /* e(P_pub-e, P2) */
    var e1 = T.pairing(RA, deB);
    var g1 = T.etob(e1);
    var g2 = T.etob(T.f12pow(gPair, o.rB));
    var g3 = T.etob(T.f12pow(e1, o.rB));
    /* A5 —— A 侧独立路径（双线性等式应使三值分别相等） */
    var e1p = T.f12pow(gPair, o.rA);
    var e2p = T.pairing(RB, deA);
    var g1p = T.etob(e1p), g2p = T.etob(e2p), g3p = T.etob(T.f12pow(e2p, o.rA));
    var ra = g1bytes(T, RA), rb = g1bytes(T, RB);
    /* B5 / A7 */
    var SKB = T.kdf(cat(idA, idB, ra, rb, g1, g2, g3), o.klen);
    var SKA = T.kdf(cat(idA, idB, ra, rb, g1p, g2p, g3p), o.klen);
    /* 可选确认码：按标准公式，两条路径各自算一遍 */
    var SB = hashConfirm(T, 0x82, g1, g2, g3, idA, idB, ra, rb);
    var S1 = hashConfirm(T, 0x82, g1p, g2p, g3p, idA, idB, ra, rb);
    var SA = hashConfirm(T, 0x83, g1p, g2p, g3p, idA, idB, ra, rb);
    var S2 = hashConfirm(T, 0x83, g1, g2, g3, idA, idB, ra, rb);
    return {
      QB: T.g1ToHex(QB), QA: T.g1ToHex(QA), RA: T.g1ToHex(RA), RB: T.g1ToHex(RB),
      g1: g1, g2: g2, g3: g3, g1p: g1p, g2p: g2p, g3p: g3p,
      SKB: SKB, SKA: SKA, SB: SB, S1: S1, SA: SA, S2: S2,
      bilinear: b2h(g1) === b2h(g1p) && b2h(g2) === b2h(g2p) && b2h(g3) === b2h(g3p),
      skEqual: b2h(SKA) === b2h(SKB),
      s1Equal: b2h(S1) === b2h(SB), s2Equal: b2h(S2) === b2h(SA)
    };
  }
  function report(R, klen, withKatNote) {
    var L = [
      'GM/T 0044.3-2016 · SM9 密钥交换（hid = 0x02）',
      'Q_B = ' + R.QB, 'R_A = ' + R.RA,
      'Q_A = ' + R.QA, 'R_B = ' + R.RB,
      'g1 (B) = ' + b2h(R.g1), 'g2 (B) = ' + b2h(R.g2), 'g3 (B) = ' + b2h(R.g3),
      'g1′(A) = ' + b2h(R.g1p), 'g2′(A) = ' + b2h(R.g2p), 'g3′(A) = ' + b2h(R.g3p),
      'SK_B = ' + b2h(R.SKB), 'SK_A = ' + b2h(R.SKA) + '   (klen = ' + klen + ' 字节)',
      'S_B  = ' + b2h(R.SB), 'S_1  = ' + b2h(R.S1) + '   [A6 校验 S_1 = S_B]',
      'S_A  = ' + b2h(R.SA), 'S_2  = ' + b2h(R.S2) + '   [B8 校验 S_2 = S_A]',
      '',
      '双线性等式 g/g′ 三值一致: ' + (R.bilinear ? '✓' : '✗'),
      'SK_A = SK_B: ' + (R.skEqual ? '✓ 协商成功' : '✗ 协商失败'),
      'S_1 = S_B (B→A 密钥确认): ' + (R.s1Equal ? '✓' : '✗'),
      'S_2 = S_A (A→B 密钥确认): ' + (R.s2Equal ? '✓' : '✗')
    ];
    if (withKatNote) L.push('', '注：S_B / S_1 / S_A / S_2 按 GM/T 0044.3 标准公式计算，已与官方 KAT 逐字节对拍。');
    return L.join('\n');
  }
  if (typeof reg === 'function') reg({
    id: 'sm9-keyxchg', name: 'SM9 密钥交换（GM/T 0044.3）', group: '非对称加密',
    key: true, param: true,
    keyLabel: 'mpk_e | de_A | de_B（G1 128 Hex ／ G2 256 Hex，可带 04 前缀）',
    paramLabel: 'ID_A|ID_B|rA|rB[:klen]（r 为 32 字节 Hex，klen 默认 16 字节）',
    info: 'SM9 标识密码密钥交换协议，GM/T 0044.3-2016【第 3 部分】（0044.4 是密钥封装/公钥加密，勿混）。A 用对方标识与自身加密私钥经两次/可选三次传递商定会话密钥。hid = 0x02（交换专用；加密/封装是 0x03）。内核复用已上线的 R-ate 配对与 G1/G2 点乘。官方向量：SM9-misc sm9-key-ex.txt（pbc+gmp）与 GmSSL 3 sm9_exch.c / sm9test.c，IDA="Alice"、IDB="Bob"，Q_A/Q_B、R_A/R_B、g1/g2/g3、SK_A/SK_B 逐字节对拍通过。可选密钥确认码按 GM/T 0044.3 标准公式（SM3）计算，S_B / S_1 / S_A / S_2 与官方 KAT 逐字节一致。仅用于协商与教学，实际部署请使用经认证的随机数发生器。',
    enc: function (b, k, p, fmt) {
      var kk = parse3(k, 3, 'mpk_e|de_A|de_B');
      var o = parseP(p);
      if (o.rB === null) throw new Error('全量协商需提供 rB');
      var R = fullRun(kk[0], kk[1], kk[2], o);
      if (!R.bilinear || !R.skEqual) throw new Error('协商失败：双线性等式或 SK 不一致');
      return report(R, o.klen, true);
    },
    dec: function (b, k, p, fmt) {
      /* A 收到 R_B（可选附 S_B）后完成 A5–A8 */
      var T = T_();
      var kk = parse3(k, 2, 'mpk_e|de_A（A 侧完成只需自身私钥）');
      var a = String(p || '').split('|');
      if (a.length < 3) throw new Error('参数栏须为 ID_A|ID_B|rA[:klen]');
      var o = { idA: a[0], idB: a[1], rA: scalar(a[2]), rB: null,
        klen: a.length > 3 && a[3].trim() ? parseInt(a[3], 10) : 16 };
      if (!(o.klen > 0 && o.klen < 65536)) throw new Error('klen 需为 1 ~ 65535 字节');
      var input = (b instanceof Uint8Array || ArrayBuffer.isView(b))
        ? new TextDecoder().decode(new Uint8Array(b)) : String(b === undefined ? '' : b);
      var pair = input.trim().split('|');
      var RBhex = pair[0].replace(/[\s:_]/g, '');
      var SBhex = pair.length > 1 ? pair[1].replace(/[\s:_]/g, '') : '';
      var mpk = T.parseG1(kk[0]), deA = T.parseG2(kk[1]), RB = T.parseG1(RBhex);
      if (!T.g1IsOn(mpk)) throw new Error('mpk_e 不在 G1 上');
      if (!T.g2IsOn(deA)) throw new Error('de_A 不在 G2 上');
      if (!T.g1IsOn(RB)) throw new Error('R_B 不在 G1 上，协商失败（B4 校验）');
      var idA = utf8(o.idA), idB = utf8(o.idB);
      var QB = T.g1Add(T.g1Mul(T.G1, T.h1(cat(idB, HID_EXCH))), mpk);
      var RA = T.g1Mul(QB, o.rA);
      var gPair = T.pairing(mpk, T.G2);
      var e1p = T.f12pow(gPair, o.rA), e2p = T.pairing(RB, deA);
      var g1p = T.etob(e1p), g2p = T.etob(e2p), g3p = T.etob(T.f12pow(e2p, o.rA));
      var ra = g1bytes(T, RA), rb = h2b(T.g1ToHex(RB));
      var SKA = T.kdf(cat(idA, idB, ra, rb, g1p, g2p, g3p), o.klen);
      var S1 = hashConfirm(T, 0x82, g1p, g2p, g3p, idA, idB, ra, rb);
      var SA = hashConfirm(T, 0x83, g1p, g2p, g3p, idA, idB, ra, rb);
      var L = [
        'GM/T 0044.3-2016 · A 侧完成（A5–A8）',
        'R_A = ' + T.g1ToHex(RA), 'R_B = ' + T.g1ToHex(RB),
        'g1′ = ' + b2h(g1p), 'g2′ = ' + b2h(g2p), 'g3′ = ' + b2h(g3p),
        'SK_A = ' + b2h(SKA) + '   (klen = ' + o.klen + ' 字节)',
        'S_1 = ' + b2h(S1), 'S_A = ' + b2h(SA)
      ];
      if (SBhex) {
        var ok = b2h(S1).toLowerCase() === SBhex.toLowerCase();
        L.push('', 'A6 从 B 到 A 的密钥确认: ' + (ok ? '✓ S_1 = S_B' : '✗ 从B到A的密钥确认失败'));
        if (!ok) throw new Error('从B到A的密钥确认失败（S_1 ≠ S_B）');
      }
      return L.join('\n');
    }
  });
})();
