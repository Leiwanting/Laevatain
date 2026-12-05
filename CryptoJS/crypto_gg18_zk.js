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
 * GG18 / CGGMP21 零知识证明套件（一）：Π^enc 范围证明
 * ------------------------------------------------------------
 * 背景：工具箱里的 gg20 条目【只有算术核心】（Paillier + MtA），
 *   原论文 Gennaro–Goldfeder 2018 (CCS) / GG20 (ePrint 2020/540)
 *   里的零知识证明全部缺失，页面已挂提示「挡不住恶意参与者」。
 *   Alpha-Rays（2023）攻击的切入点正是这里。本文件补上第一块。
 *
 * 本文件实现的是 CGGMP21（Canetti–Gennaro–Goldfeder–Makriyannis–Peled,
 *   "UC Non-Interactive, Proactive, Threshold ECDSA", ePrint 2021/060）
 *   Figure 9 的 Π^enc —— GG18 沿用的「Paillier 明文在范围内」证明。
 *
 * ⚠ 为什么要先查论文再写（本项目第 10 次栽在「凭记忆写密码学参数」）：
 *   我第一版按印象写成【无符号】构造：alpha ∈ [0, 2^{l+eps}]、
 *   挑战 e ∈ [0, 2^eps]。结果 z1 = alpha + e·k 必然溢出 2^{l+eps}，
 *   10 组里随机挂掉 3 组，报 "z1 out of range"。
 *   论文的正确形式【两者都是有符号的】：
 *       alpha ← ±2^{l+eps}，mu ← ±2^l·Ñ，gamma ← ±2^{l+eps}·Ñ，e ← ±q
 *   论文 completeness 原文：仅当 |alpha| ≥ 2^{l+eps} − q·2^l 时拒绝，
 *   概率 ≤ q/2^eps。取 l=256、eps=384 时该概率为 2^-128。
 *
 * ⚠ 第二个坑（更隐蔽）：验证时对【指数】取了 mod Ñ。
 *   s^{z1} mod Ñ 里的 z1 必须用【完整整数】，不能先约到模数——
 *   指数运算的周期是 ord(s)（整除 λ(Ñ)），不是 Ñ，取模后等式直接崩，
 *   报 "pedersen eq fail"，而且是 8 组里随机挂 1 组，最难查的那种。
 *   已统一走 powS()（有符号指数，负指数先求逆，指数不约简）。
 *
 * ⚠ 第三个坑：负指数。powm(base, -e) 若只把 e 取绝对值，算的是
 *   base^{+|e|} 而不是 base^{-|e|}，必须先 modinv。K^e、S^e、rho^e
 *   在 e 为负时全都走这条路径。
 *
 * 用途：MtA（乘法转加法）里每一条消息都要带这个证明。没有它，
 *   恶意方可以加密一个 m ≈ N 的值，使 m·(对方份额)+盲化 在 mod N 下
 *   静默回绕，份额被污染却不报错——这正是范围内界（q³ / 2^{l+eps}）
 *   挡住的攻击。
 * ============================================================ */
(function () {
  var GG18ZK_HAS_BIGINT = (typeof BigInt !== 'undefined');

  /* secp256k1 群阶 —— GG20 条目用的就是这条曲线 */
  var GG18_Q = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;

  function ggPowm(b, e, m) {
    var r = 1n, b2 = ((b % m) + m) % m;
    e = e < 0n ? -e : e;
    while (e > 0n) { if (e & 1n) r = (r * b2) % m; b2 = (b2 * b2) % m; e >>= 1n; }
    return r;
  }
  function ggInv(a, m) {
    var g = m, x = 0n, x1 = 1n, r = ((a % m) + m) % m;
    if (r === 0n) return null;
    while (r > 1n) {
      var q = g / r, t = g - q * r;
      g = r; r = t;
      var t2 = x - q * x1;
      x = x1; x1 = t2;
    }
    return ((x1 % m) + m) % m;
  }
  function ggGcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a < 0n ? -a : a; }
  /* 有符号指数：base^exp mod m。exp 可为负（先求逆）。
     指数【不】取 mod —— 见文件头第二个坑。 */
  function ggPowS(b, e, m) {
    if (e === 0n) return 1n % m;
    if (e > 0n) return ggPowm(b, e, m);
    var bi = ggInv(b, m);
    if (bi === null) throw new Error('底数在模数下不可逆，无法计算负指数');
    return ggPowm(bi, -e, m);
  }
  function ggRandBits(bits) {
    var nb = Math.ceil(bits / 8) + 8;
    var b = crypto.getRandomValues(new Uint8Array(nb));
    var v = 0n;
    for (var i = 0; i < b.length; i++) v = (v << 8n) | BigInt(b[i]);
    return v % (1n << BigInt(bits));
  }
  /* 有符号均匀采样：[-2^b, 2^b] */
  function ggRandSigned(b) { return ggRandBits(b + 1) - (1n << BigInt(b)); }
  function ggIsPrime(n, rounds) {
    if (n < 2n) return false;
    var small = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
    for (var i = 0; i < small.length; i++) {
      if (n === small[i]) return true;
      if (n % small[i] === 0n) return false;
    }
    var d = n - 1n, s = 0n;
    while ((d & 1n) === 0n) { d >>= 1n; s++; }
    var bits = n.toString(2).length - 1;
    for (var r = 0; r < (rounds || 16); r++) {
      var a;
      do { a = 2n + ggRandBits(Math.min(64, bits)); } while (a >= n - 2n);
      var x = ggPowm(a, d, n);
      if (x === 1n || x === n - 1n) continue;
      var ok = false;
      for (var j = 1n; j < s; j++) { x = (x * x) % n; if (x === n - 1n) { ok = true; break; } }
      if (!ok) return false;
    }
    return true;
  }
  function ggGenPrime(bits) {
    for (var t = 0; t < 4000; t++) {
      var c = ggRandBits(bits) | (1n << BigInt(bits - 1)) | 1n;
      if (ggIsPrime(c, 12)) return c;
    }
    throw new Error('素数生成失败');
  }
  function ggRsaMod(bits) {
    var h = bits >> 1, p, q;
    do { p = ggGenPrime(h); q = ggGenPrime(h); } while (p === q);
    return { n: p * q, p: p, q: q };
  }
  function ggPaillier(bits) {
    var m = ggRsaMod(bits), n = m.n, n2 = n * n;
    var lam = (m.p - 1n) * (m.q - 1n) / ggGcd(m.p - 1n, m.q - 1n);
    return { n: n, n2: n2, lam: lam, mu: ggInv(lam, n), bits: bits };
  }
  /* Ring-Pedersen 参数 (Ñ, s, t)：t = s^λ mod Ñ，λ 保密。
     真实协议里 Ñ 由【验证方】提供，保证 prover 不知道 log_s(t)；
     本工具是单机演示，两者同机生成，已在说明里注明这一简化。
     ⚠ λ 必须是【随机】指数，【不能】用 Carmichael 函数 λ(Ñ)=lcm(p-1,q-1)：
       由欧拉定理 s^λ(Ñ) ≡ 1 mod Ñ，t 会恒等于 1，Pedersen 承诺退化成
       s^z1，z3 完全不起作用 —— 表现是"篡改 z3 竟仍能通过验证"。
       这个退化不报错、诚实 prover 照样全绿，是极易漏掉的一类错。 */
  function ggRingPedersen(bits) {
    var m = ggRsaMod(bits);
    var s, lam, t, guard = 0;
    do { s = 2n + ggRandBits(bits - 8); } while (ggGcd(s, m.n) !== 1n);
    do {
      lam = 2n + ggRandBits(bits - 2);
      t = ggPowm(s, lam, m.n);
      guard++;
    } while ((t === 1n || t === s || ggGcd(t, m.n) !== 1n) && guard < 100);
    if (t === 1n || t === s) throw new Error('Ring-Pedersen 参数生成失败（t 退化）');
    return { N: m.n, s: s, t: t, lam: lam, bits: bits };
  }
  function ggEncP(pk, k, rho) {
    return (ggPowS(1n + pk.n, k, pk.n2) * ggPowm(rho, pk.n, pk.n2)) % pk.n2;
  }
  function ggRandUnit(pk) {
    var r;
    do { r = 2n + ggRandBits(pk.bits - 8); } while (ggGcd(r, pk.n) !== 1n || r >= pk.n);
    return r;
  }
  /* Fiat–Shamir 挑战。论文是交互式的（e ← ±q 由验证方给），
     单机非交互版用哈希导出，并强制落在 [-q, q]。 */
  function ggChallenge(pk, rp, K, S, A, C, l, eps) {
    var h = 'gg18-pi-enc|' + pk.n.toString(16) + '|' + rp.N.toString(16) + '|' +
      rp.s.toString(16) + '|' + rp.t.toString(16) + '|' + K.toString(16) + '|' +
      S.toString(16) + '|' + A.toString(16) + '|' + C.toString(16) + '|' + l + '|' + eps;
    var bytes = new TextEncoder().encode(h);
    return gg18DigestToBig(GG18_SHA512(bytes)) % (2n * GG18_Q + 1n) - GG18_Q;
  }
  /* 挑战哈希用项目已有的同步 SHA-512（crypto_core.js 的 sha512Digest，
     底座在 bundle 之前加载，运行时必然已就绪）。
     WebCrypto 的 subtle.digest 是异步的，而 Fiat–Shamir 挑战必须在
     证明生成流程中间同步拿到，所以这里只能走同步实现。 */
  function GG18_SHA512(bytes) {
    if (typeof sha512Digest === 'function') return sha512Digest(bytes);
    if (typeof GG18_SHA512_SYNC === 'function') return GG18_SHA512_SYNC(bytes);
    throw new Error('缺少同步 SHA-512 实现（sha512Digest / GG18_SHA512_SYNC）');
  }
  function gg18DigestToBig(bytes) {
    var v = 0n;
    for (var i = 0; i < bytes.length; i++) v = (v << 8n) | BigInt(bytes[i]);
    return v;
  }

  /* ---- Π^enc 证明：K = (1+N)^k · ρ^N mod N²，且 |k| < 2^l ---- */
  function gg18RangeProve(k, rho, pk, rp, l, eps) {
    var alpha = ggRandSigned(l + eps);
    /* ⚠ b161 修正：CGGMP21 原文是 μ ← ±2^ℓ·Ñ、γ ← ±2^{ℓ+ε}·Ñ（Ñ 因子保证
       Pedersen 承诺的隐藏性）。此前写成 ±2^{ℓ+16} / ±2^{ℓ+ε+16}，比论文弱 ——
       该错误不报错、诚实 prover 照样全绿。现按论文取值，与 Π^aff 一致。 */
    var mu = ggRandSigned(l) * rp.N;
    var gamma = ggRandSigned(l + eps) * rp.N;
    var r = ggRandUnit(pk);
    var S = (ggPowS(rp.s, k, rp.N) * ggPowS(rp.t, mu, rp.N)) % rp.N;
    var A = (ggPowS(1n + pk.n, alpha, pk.n2) * ggPowm(r, pk.n, pk.n2)) % pk.n2;
    var C = (ggPowS(rp.s, alpha, rp.N) * ggPowS(rp.t, gamma, rp.N)) % rp.N;
    var K = ggEncP(pk, k, rho);
    var e = ggChallenge(pk, rp, K, S, A, C, l, eps);
    return {
      K: K, S: S, A: A, C: C,
      z1: alpha + e * k,
      z2: (r * ggPowS(rho, e, pk.n)) % pk.n,
      z3: gamma + e * mu,
      e: e
    };
  }
  /* 验证：两个等式 + 一个范围界。范围界才是抓作弊者的那一道。 */
  function gg18RangeVerify(K, pk, rp, l, eps, pf) {
    var out = { ok: false, why: [], checks: {} };
    var B = 1n << BigInt(l + eps);
    var eOk = (pf.e >= -GG18_Q && pf.e <= GG18_Q);
    out.checks.challenge = eOk;
    if (!eOk) out.why.push('挑战 e 不在 ±q 内');
    var rOk = (pf.z1 <= B && pf.z1 >= -B);
    out.checks.range = rOk;
    if (!rOk) out.why.push('z1 超出 ±2^(l+eps) —— 明文很可能不在范围内');
    var lhs1 = (ggPowS(1n + pk.n, pf.z1, pk.n2) * ggPowm(pf.z2, pk.n, pk.n2)) % pk.n2;
    var rhs1 = (pf.A * ggPowS(K, pf.e, pk.n2)) % pk.n2;
    var pOk = (lhs1 === rhs1);
    out.checks.paillierEq = pOk;
    if (!pOk) out.why.push('Paillier 等式不成立');
    var lhs2 = (ggPowS(rp.s, pf.z1, rp.N) * ggPowS(rp.t, pf.z3, rp.N)) % rp.N;
    var rhs2 = (pf.C * ggPowS(pf.S, pf.e, rp.N)) % rp.N;
    var dOk = (lhs2 === rhs2);
    out.checks.pedersenEq = dOk;
    if (!dOk) out.why.push('Ring-Pedersen 等式不成立');
    out.ok = eOk && rOk && pOk && dOk;
    return out;
  }

  function gg18ToObj(o) {
    var r = {};
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) {
      r[k] = (typeof o[k] === 'bigint') ? o[k].toString() : o[k];
    }
    return r;
  }
  function gg18ParseBig(v, name) {
    if (typeof v === 'bigint') return v;
    if (typeof v === 'number') return BigInt(v);
    var s = String(v).trim();
    if (!/^-?\d+$/.test(s)) throw new Error(name + ' 必须是十进制整数（收到 ' + s.slice(0, 40) + '）');
    return BigInt(s);
  }

  var G = (typeof globalThis !== 'undefined') ? globalThis : this;
  G.GG18_ZK = {
    Q: GG18_Q,
    powm: ggPowm, powS: ggPowS, inv: ggInv, gcd: ggGcd,
    randBits: ggRandBits, randSigned: ggRandSigned,
    isPrime: ggIsPrime, genPrime: ggGenPrime, rsaMod: ggRsaMod,
    paillier: ggPaillier, ringPedersen: ggRingPedersen,
    encP: ggEncP, randUnit: ggRandUnit,
    challenge: ggChallenge,
    prove: gg18RangeProve, verify: gg18RangeVerify,
    toObj: gg18ToObj, parseBig: gg18ParseBig
  };

  /* ============================================================
   * 条目注册（必须在 IIFE 内 —— gg18ParseBig 等是本作用域的局部函数，
   *   注册到 IIFE 外面会 ReferenceError，且只在【实际调用条目】时才炸，
   *   加载阶段和静态检查都发现不了。）
   * ============================================================ */
  if (typeof reg === 'function') {
  var GG18_DEF = { bits: 1024, l: 256, eps: 384 };

  reg({
    id: 'gg18-rangeproof',
    name: 'GG18 范围证明（Π^enc / CGGMP21）',
    group: '分布式与门限密码',
    key: true, keyOptional: true,
    keyLabel: '被证明的秘密值 k（十进制整数，留空随机生成；要求 |k| < 2^ℓ）',
    param: true, paramOptional: true,
    paramLabel: '参数：Paillier 位数,ℓ,ε   例：1024,256,384（默认）；512 位更快但仅供演示',
    info: 'GG18 / CGGMP21 的 Π^enc：证明一个 Paillier 密文 K=(1+N)^k·ρ^N mod N² 所加密的明文 k 落在 ±2^ℓ 内，且不泄露 k。这是 GG18/GG20 门限 ECDSA 里 MtA 每一步都要带的证明——没有它，恶意参与方可加密一个 m≈N 的值，令 m·(对方份额)+盲化 在 mod N 下静默回绕，份额被污染却不报错。范围界正是挡住该攻击的那一道。',
    enc: function (b, k, p, fmt) {
      var bits = GG18_DEF.bits, l = GG18_DEF.l, eps = GG18_DEF.eps;
      if (p && String(p).trim()) {
        var m = /^\s*(\d+)\s*(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?$/.exec(String(p).trim());
        if (!m) throw new Error('参数格式应为：位数,ℓ,ε   例如 1024,256,384');
        bits = parseInt(m[1], 10);
        if (m[2]) l = parseInt(m[2], 10);
        if (m[3]) eps = parseInt(m[3], 10);
      }
      if (bits < 512) throw new Error('Paillier 位数至少 512（512 仅供演示，生产请用 1024 以上）');
      if (bits > 2048) throw new Error('Paillier 位数过大（上限 2048）');
      if (eps <= Math.max(l, 256)) throw new Error('ε 必须大于 ℓ 与 256，否则拒绝概率 q/2^ε 不可忽略');
      var secret;
      if (k && String(k).trim()) {
        secret = gg18ParseBig(String(k).trim(), '秘密值 k');
        if (secret >= (1n << BigInt(l)) || secret <= -(1n << BigInt(l)))
          throw new Error('秘密值 |k| 必须小于 2^ℓ = 2^' + l + '，当前值超范围（诚实方不会这样）');
      } else {
        secret = ggRandBits(l);
      }
      var pk = ggPaillier(bits);
      var rp = ggRingPedersen(bits);
      var rho = ggRandUnit(pk);
      var pf = gg18RangeProve(secret, rho, pk, rp, l, eps);
      var o = gg18ToObj({
        scheme: 'GG18/CGGMP21 Π^enc（Paillier 明文在范围内）',
        params: { bits: bits, l: l, eps: eps, rho: rho },
        N: pk.n, Nhat: rp.N, s: rp.s, t: rp.t,
        K: pf.K, S: pf.S, A: pf.A, C: pf.C,
        z1: pf.z1, z2: pf.z2, z3: pf.z3, e: pf.e
      });
      o.params = { bits: bits, l: l, eps: eps, rho: rho.toString() };
      var lines = [
        '══ GG18 Π^enc 范围证明 ══',
        '参数：Paillier ' + bits + ' 位，ℓ=' + l + '，ε=' + eps,
        '被证明的秘密 k（明文，真实协议中【不】公开）：' + secret.toString(),
        '',
        '── 公开参数 ──',
        'N  = ' + pk.n.toString(),
        'Ñ  = ' + rp.N.toString(),
        's  = ' + rp.s.toString(),
        't  = ' + rp.t.toString(),
        '',
        '── 证明 ──',
        'K  = ' + pf.K.toString(),
        'S  = ' + pf.S.toString(),
        'A  = ' + pf.A.toString(),
        'C  = ' + pf.C.toString(),
        'z1 = ' + pf.z1.toString(),
        'z2 = ' + pf.z2.toString(),
        'z3 = ' + pf.z3.toString(),
        'e  = ' + pf.e.toString(),
        '',
        '★ 把本段文本整段粘到【解密】栏即可验证。',
        '（本机同时扮演证明方与验证方；真实协议中 Ñ 应由验证方提供，',
        '  以保证证明方不知道 log_s(t)。已在说明中注明。）',
        '',
        '=====JSON=====',
        JSON.stringify(o, null, 1)
      ];
      return lines.join('\n');
    },
    dec: function (s, k, p, fmt) {
      var txt = typeof s === 'string' ? s : bytesToStr(s);
      var jsonStr = null;
      var idx = txt.indexOf('=====JSON=====');
      if (idx >= 0) jsonStr = txt.slice(idx + 14);
      else {
        var b0 = txt.indexOf('{');
        if (b0 >= 0) jsonStr = txt.slice(b0);
      }
      if (!jsonStr) throw new Error('未找到证明数据。请粘贴本工具【加密】栏输出的完整文本（含 =====JSON===== 段）。');
      var o;
      try { o = JSON.parse(jsonStr); } catch (e) { throw new Error('证明 JSON 解析失败：' + e.message); }
      var need = ['N', 'Nhat', 's', 't', 'K', 'S', 'A', 'C', 'z1', 'z2', 'z3', 'e', 'params'];
      for (var i = 0; i < need.length; i++) {
        if (typeof o[need[i]] === 'undefined') throw new Error('证明缺少字段：' + need[i]);
      }
      var pr = o.params;
      var bits = pr.bits, l = pr.l, eps = pr.eps;
      var pk = { n: gg18ParseBig(o.N, 'N'), bits: bits };
      pk.n2 = pk.n * pk.n;
      var rp = { N: gg18ParseBig(o.Nhat, 'Ñ'), s: gg18ParseBig(o.s, 's'), t: gg18ParseBig(o.t, 't') };
      var pf = {
        K: gg18ParseBig(o.K, 'K'), S: gg18ParseBig(o.S, 'S'), A: gg18ParseBig(o.A, 'A'),
        C: gg18ParseBig(o.C, 'C'), z1: gg18ParseBig(o.z1, 'z1'), z2: gg18ParseBig(o.z2, 'z2'),
        z3: gg18ParseBig(o.z3, 'z3'), e: gg18ParseBig(o.e, 'e')
      };
      /* 挑战必须重算：若直接采信证明里带的 e，伪造者可以任意指定。 */
      var eRecomputed = ggChallenge(pk, rp, pf.K, pf.S, pf.A, pf.C, l, eps);
      var fresh = (eRecomputed === pf.e);
      var v = gg18RangeVerify(pf.K, pk, rp, l, eps, pf);
      var lines = [
        '══ Π^enc 验证结果 ══',
        '参数：ℓ=' + l + '，ε=' + eps + '，Paillier ' + bits + ' 位',
        '',
        '① 挑战重算（Fiat–Shamir）：' + (fresh ? '✅ 与证明一致' : '❌ 与证明不一致（证明被篡改或 e 是伪造的）'),
        '② 范围界 |z1| ≤ 2^(ℓ+ε)：' + (v.checks.range ? '✅ 通过' : '❌ 未通过 —— 明文很可能不在 ±2^ℓ 内'),
        '③ Paillier 等式 (1+N)^z1·z2^N = A·K^e mod N²：' + (v.checks.paillierEq ? '✅ 通过' : '❌ 未通过'),
        '④ Ring-Pedersen 等式 s^z1·t^z3 = C·S^e mod Ñ：' + (v.checks.pedersenEq ? '✅ 通过' : '❌ 未通过'),
        ''
      ];
      if (fresh && v.ok) {
        lines.push('✅ 证明有效：密文 K 的明文确实落在 ±2^' + l + ' 内。');
        lines.push('（注意：两个代数等式对【超范围】的作弊者同样成立，');
        lines.push('  真正抓住它的是第 ② 项范围界。）');
      } else {
        lines.push('❌ 证明无效。');
        for (var j = 0; j < v.why.length; j++) lines.push('   · ' + v.why[j]);
      }
      return lines.join('\n');
    }
  });
}
})();
