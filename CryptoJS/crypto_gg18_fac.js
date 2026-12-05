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
 * GG18 / CGGMP21 零知识证明套件（五）：Π^fac —— RSA 模数「无小因子」证明
 * ------------------------------------------------------------
 * 证明目标（官方实现文件头的原文描述）：
 *   一方 P 持有 N = p·q，要向验证方 V 证明 p、q 都【足够大】而不泄露它们：
 *       p, q ≤ sqrt(N) · 2^ℓ     等价于      p, q ≥ sqrt(N) / 2^ℓ
 *   即 N 没有「小因子」。CGGMP21 里这条证明用在 Paillier 密钥生成之后——
 *   门限 ECDSA 的安全性依赖参与方无法用小因子去分解别人的模数。
 *
 * ⚠ 本文件不是凭记忆写的。CGGMP21 论文 PDF（ePrint 2021/060）在本环境
 *   robots 禁抓，改从【官方 Rust 实现 dfns/paillier-zk 的 src/no_small_factor.rs】
 *   逐行读取（该文件头第一行即写着 "Called Пfac or Rfac in the CGGMP21 paper"），
 *   并按其 commit / prove / verify 三段逐条转写。三段对照见下方协议正文。
 *   ⚠ 论文中的 Π^fac 是【交互式】协议（挑战 e ← ±q 由验证方给出）；
 *     本工具单机非交互化走标准 Fiat–Shamir，哈希输入格式属于实现选择，
 *     论文与 crate 都未规定（crate 用的是 udigest + rand_hash 的私有方案，
 *     与 JS 侧不可逐位对齐），已在条目说明中注明。
 *
 * 协议（全部运算在 Ring-Pedersen 模数 Ñ 的【指数】上，不需要 Paillier）：
 *   公共：Ñ, s, t（t = s^λ，λ 保密）、N、N_root = isqrt(N)、安全参数 ℓ, ε, q
 *   私有：p, q（N = p·q）
 *
 *   commit：
 *     α, β  ← ±(2^{ℓ+ε} · N_root)
 *     μ, ν  ← ±(2^ℓ · Ñ)
 *     σ     ← ±(2^ℓ · N · Ñ)
 *     r     ← ±(2^{ℓ+ε} · N · Ñ)
 *     x, y  ← ±(2^{ℓ+ε} · Ñ)
 *     P̂ = s^p·t^μ     Q̂ = s^q·t^ν     A = s^α·t^x     B = s^β·t^y
 *     T = Q̂^α · t^r                     （注意：是 Q̂^α，不是 s^q·t^ν 之外的东西）
 *     comm = (P̂, Q̂, A, B, T, σ)
 *
 *   prove（挑战 e ← ±q）：
 *     σ̂ = σ − ν·p        ← 这一项是 check3 能成立的关键，见下
 *     z1 = α + e·p        z2 = β + e·q
 *     w1 = x + e·μ        w2 = y + e·ν
 *     v  = r + e·σ̂
 *
 *   verify（R = s^N · t^σ）：
 *     ① s^{z1}·t^{w1} == A · P̂^e
 *     ② s^{z2}·t^{w2} == B · Q̂^e
 *     ③ Q̂^{z1}·t^{v}  == T · R^e
 *     ④ |z1| ≤ 2^{ℓ+ε}·N_root
 *     ⑤ |z2| ≤ 2^{ℓ+ε}·N_root
 *
 * ⚠ check ③ 的代数（我手推过一遍，确认 σ̂ 里那个 −ν·p 不是笔误）：
 *     LHS = Q̂^{α+ep}·t^{r+e(σ−νp)}
 *         = (s^q t^ν)^{α+ep} · t^{r+eσ−eνp}
 *         = s^{qα + epq} · t^{να + νep + r + eσ − eνp}
 *         = s^{qα + eN} · t^{να + r + eσ}          （epq = eN；νep − eνp = 0）
 *     RHS = T·R^e = (Q̂^α·t^r)·(s^N·t^σ)^e = s^{qα + Ne}·t^{να + r + σe}  ✔
 *   若把 σ̂ 写成 σ（漏掉 −ν·p），LHS 的 t 指数会多出 e·ν·p，等式立刻崩——
 *   而这个崩法【只在诚实时才暴露】，所以测试里必须放诚实 prover。
 *
 * ⚠ 范围界才是抓作弊者的那一道（与套件一二三同源）：
 *   ① ② ③ 对【任意】p、q（哪怕 p=2^128、q=2^384）都成立——作弊者同样能
 *   算出满足三个等式的 z1/z2/w1/w2/v。真正拒绝他的是 ④ ⑤：
 *   crate 自带的 failing 用例（p 128 位、q 384 位、ℓ=4、ε=128）正是被
 *   RangeCheck(2) 拦下的。本文件 t_gg18_fac.js 的 C 段复现了这一条。
 *
 * ⚠ 与 Π^enc 相同的「指数不取模」坑：所有 powS 都必须走完整整数指数，
 *   不能先 mod Ñ——指数周期是 ord(s) 而非 Ñ。
 * ============================================================ */
(function () {
  var G0 = (typeof globalThis !== 'undefined') ? globalThis : this;

  function ZK() {
    if (!G0.GG18_ZK) throw new Error('GG18_ZK 未加载：crypto_gg18_zk.js 必须先于本文件加载');
    return G0.GG18_ZK;
  }

  var FAC_DEF = { bits: 1024, l: 64, eps: 192, qbits: 128 };

  /* ---- 同步 SHA-512（与套件（一）同源）---- */
  function facSha512(bytes) {
    if (typeof sha512Digest === 'function') return sha512Digest(bytes);
    if (typeof GG18_SHA512_SYNC === 'function') return GG18_SHA512_SYNC(bytes);
    throw new Error('缺少同步 SHA-512 实现');
  }
  function facDigestToBig(d) {
    var v = 0n;
    for (var i = 0; i < d.length; i++) v = (v << 8n) | BigInt(d[i]);
    return v;
  }

  /* 整数平方根（向下取整）。牛顿迭代，初值取不小于真值的 2 的幂。 */
  function facIsqrt(n) {
    if (n < 0n) throw new Error('负数没有实平方根');
    if (n < 2n) return n;
    var x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));
    for (var guard = 0; guard < 200; guard++) {
      var y = (x + n / x) >> 1n;
      if (y >= x) return x;
      x = y;
    }
    throw new Error('isqrt 未收敛');
  }

  /* 有符号均匀采样：[-range, range-1]，与 crate 的
     `range_twice.random_below(rng) - range` 一致。
     ⚠ 多取 16 字节（128 位）再取模，把模偏差压到 2^-128 量级；
        直接 randBits(bitlen) % m 的偏差会随 range 位数一起变大。 */
  function facRandPm(range) {
    if (range <= 0n) return 0n;
    var m = 2n * range;
    var nb = Math.ceil(m.toString(2).length / 8) + 16;
    var b = crypto.getRandomValues(new Uint8Array(nb));
    var v = 0n;
    for (var i = 0; i < b.length; i++) v = (v << 8n) | BigInt(b[i]);
    return (v % m) - range;
  }

  /* ---- Fiat–Shamir 挑战：e ∈ [-q, q]，有符号 ---- */
  function facChallenge(aux, N, Nroot, comm, sec) {
    var h = 'gg18-pi-fac|' + aux.N.toString(16) + '|' + aux.s.toString(16) + '|' +
      aux.t.toString(16) + '|' + N.toString(16) + '|' + Nroot.toString(16) + '|' +
      comm.P.toString(16) + '|' + comm.Q.toString(16) + '|' + comm.A.toString(16) + '|' +
      comm.B.toString(16) + '|' + comm.T.toString(16) + '|' + comm.sigma.toString(16) + '|' +
      sec.l + '|' + sec.eps + '|' + sec.q.toString(16);
    var d = facSha512(new TextEncoder().encode(h));
    return facDigestToBig(d) % (2n * sec.q + 1n) - sec.q;
  }

  /* ---- commit ---- */
  function facCommit(p, q, N, Nroot, aux, sec) {
    var Z = ZK();
    var Nah = aux.N;
    var twoL = 1n << BigInt(sec.l);
    var twoLE = 1n << BigInt(sec.l + sec.eps);
    var alpha = facRandPm(twoLE * Nroot);
    var beta = facRandPm(twoLE * Nroot);
    var mu = facRandPm(twoL * Nah);
    var nu = facRandPm(twoL * Nah);
    var sigma = facRandPm(twoL * N * Nah);
    var r = facRandPm(twoLE * N * Nah);
    var x = facRandPm(twoLE * Nah);
    var y = facRandPm(twoLE * Nah);
    var P = (Z.powS(aux.s, p, Nah) * Z.powS(aux.t, mu, Nah)) % Nah;
    var Q = (Z.powS(aux.s, q, Nah) * Z.powS(aux.t, nu, Nah)) % Nah;
    var A = (Z.powS(aux.s, alpha, Nah) * Z.powS(aux.t, x, Nah)) % Nah;
    var B = (Z.powS(aux.s, beta, Nah) * Z.powS(aux.t, y, Nah)) % Nah;
    var T = (Z.powS(Q, alpha, Nah) * Z.powS(aux.t, r, Nah)) % Nah;
    return {
      comm: { P: P, Q: Q, A: A, B: B, T: T, sigma: sigma },
      priv: { alpha: alpha, beta: beta, mu: mu, nu: nu, r: r, x: x, y: y }
    };
  }

  /* ---- prove ---- */
  function facProve(p, q, N, Nroot, aux, sec) {
    var C = facCommit(p, q, N, Nroot, aux, sec);
    var e = facChallenge(aux, N, Nroot, C.comm, sec);
    var sigmaCirc = C.comm.sigma - C.priv.nu * p;
    return {
      comm: C.comm,
      e: e,
      z1: C.priv.alpha + e * p,
      z2: C.priv.beta + e * q,
      w1: C.priv.x + e * C.priv.mu,
      w2: C.priv.y + e * C.priv.nu,
      v: C.priv.r + e * sigmaCirc
    };
  }

  /* ---- verify ---- */
  function facVerify(N, Nroot, aux, sec, pf) {
    var Z = ZK();
    var Nah = aux.N;
    var out = { ok: false, why: [], checks: {} };

    var eFresh = (pf.e === facChallenge(aux, N, Nroot, pf.comm, sec));
    var eInRange = (pf.e >= -sec.q && pf.e <= sec.q);
    out.checks.challenge = eFresh && eInRange;
    if (!eInRange) out.why.push('挑战 e 不在 ±q 内');
    if (!eFresh) out.why.push('挑战重算不一致（承诺被篡改或 e 是伪造的）');

    var bound = (1n << BigInt(sec.l + sec.eps)) * Nroot;
    out.checks.range1 = (pf.z1 <= bound && pf.z1 >= -bound);
    if (!out.checks.range1) out.why.push('z1 超出 ±2^{ℓ+ε}·√N —— p 很可能太小或太大');
    out.checks.range2 = (pf.z2 <= bound && pf.z2 >= -bound);
    if (!out.checks.range2) out.why.push('z2 超出 ±2^{ℓ+ε}·√N —— q 很可能太小或太大');

    var R = (Z.powS(aux.s, N, Nah) * Z.powS(aux.t, pf.comm.sigma, Nah)) % Nah;

    var lhs1 = (Z.powS(aux.s, pf.z1, Nah) * Z.powS(aux.t, pf.w1, Nah)) % Nah;
    var rhs1 = (pf.comm.A * Z.powS(pf.comm.P, pf.e, Nah)) % Nah;
    out.checks.eq1 = (lhs1 === rhs1);
    if (!out.checks.eq1) out.why.push('等式① s^{z1}·t^{w1} == A·P̂^e 不成立');

    var lhs2 = (Z.powS(aux.s, pf.z2, Nah) * Z.powS(aux.t, pf.w2, Nah)) % Nah;
    var rhs2 = (pf.comm.B * Z.powS(pf.comm.Q, pf.e, Nah)) % Nah;
    out.checks.eq2 = (lhs2 === rhs2);
    if (!out.checks.eq2) out.why.push('等式② s^{z2}·t^{w2} == B·Q̂^e 不成立');

    var lhs3 = (Z.powS(pf.comm.Q, pf.z1, Nah) * Z.powS(aux.t, pf.v, Nah)) % Nah;
    var rhs3 = (pf.comm.T * Z.powS(R, pf.e, Nah)) % Nah;
    out.checks.eq3 = (lhs3 === rhs3);
    if (!out.checks.eq3) out.why.push('等式③ Q̂^{z1}·t^{v} == T·R^e 不成立');

    out.ok = out.checks.challenge && out.checks.range1 && out.checks.range2 &&
      out.checks.eq1 && out.checks.eq2 && out.checks.eq3;
    return out;
  }

  function facToObj(o) {
    var r = {};
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) {
      r[k] = (typeof o[k] === 'bigint') ? o[k].toString() : o[k];
    }
    return r;
  }
  function facParseBig(v, name) {
    if (typeof v === 'bigint') return v;
    if (typeof v === 'number') return BigInt(v);
    var s = String(v).trim();
    if (!/^-?\d+$/.test(s)) throw new Error(name + ' 必须是十进制整数（收到 ' + s.slice(0, 40) + '）');
    return BigInt(s);
  }

  G0.GG18_FAC = {
    DEF: FAC_DEF,
    isqrt: facIsqrt, randPm: facRandPm,
    challenge: facChallenge, commit: facCommit,
    prove: facProve, verify: facVerify,
    toObj: facToObj, parseBig: facParseBig
  };

  /* ============================================================
   * 条目注册（必须在 IIFE 内 —— facParseBig 等是本作用域的局部函数）
   * ============================================================ */
  if (typeof reg === 'function') {
    reg({
      id: 'gg18-nosmallfactor',
      name: 'GG18 无小因子证明（Π^fac / CGGMP21）',
      group: '分布式与门限密码',
      key: true, keyOptional: true,
      keyLabel: '素数 p,q（十进制，逗号分隔；留空则随机生成两个等长素数）',
      param: true, paramOptional: true,
      paramLabel: '参数：N 位数,ℓ,ε,挑战位数   例：1024,64,192,128（默认）；512 位更快但仅供演示',
      info: 'CGGMP21 附录 A.4 的 Π^fac：证明 RSA 模数 N = p·q 的两个因子都【足够大】（p、q 均落在 [√N/2^ℓ, √N·2^ℓ]），且不泄露 p、q——即 N 没有小因子。门限 ECDSA 里它用在密钥生成之后：若某方的模数含小因子，别的一方就有可能把它分解掉。⚠ 三个代数等式对【任意】p、q 都成立，作弊者（例如 p 只用 128 位）同样能算出满足等式的响应，真正拒绝他的是【范围界 |z1|,|z2| ≤ 2^{ℓ+ε}·√N】。⚠ 论文里 Π^fac 是交互式协议，本实现用标准 Fiat–Shamir 改为非交互；论文与官方实现都未规定非交互版的哈希输入格式，故该部分属于实现选择。⚠ Π^fac 只需要 Ring-Pedersen 参数（Ñ,s,t），不需要 Paillier 密钥——全部运算都在 Ñ 的指数上。',
      enc: function (b, k, p, fmt) {
        var Z = ZK();
        var bits = FAC_DEF.bits, l = FAC_DEF.l, eps = FAC_DEF.eps, qbits = FAC_DEF.qbits;
        if (p && String(p).trim()) {
          var m = /^\s*(\d+)\s*(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?$/.exec(String(p).trim());
          if (!m) throw new Error('参数格式应为：N位数,ℓ,ε,挑战位数   例如 1024,64,192,128');
          bits = parseInt(m[1], 10);
          if (m[2]) l = parseInt(m[2], 10);
          if (m[3]) eps = parseInt(m[3], 10);
          if (m[4]) qbits = parseInt(m[4], 10);
        }
        if (bits < 256 || bits > 2048) throw new Error('N 位数应在 256~2048 之间（512 及以下仅供演示）');
        if (l < 4) throw new Error('ℓ 至少 4');
        if (eps < 8) throw new Error('ε 至少 8');
        if (qbits < 8 || qbits > 512) throw new Error('挑战位数应在 8~512 之间');
        /* 诚实方被范围界误拒的概率 ≈ 2^{qbits}/2^{ℓ+ε+1}，必须可忽略 */
        if (l + eps < qbits + 64)
          throw new Error('ℓ+ε 必须比挑战位数至少大 64，否则诚实方会被范围界误拒（当前 ℓ+ε=' +
            (l + eps) + '，挑战 ' + qbits + ' 位）');

        var pp, qq;
        if (k && String(k).trim()) {
          var m2 = /^\s*(\d+)\s*,\s*(\d+)\s*$/.exec(String(k).trim());
          if (!m2) throw new Error('密钥格式应为：p,q   两个十进制素数，用逗号分隔');
          pp = BigInt(m2[1]); qq = BigInt(m2[2]);
        } else {
          var hb = bits >> 1;
          if (hb < 128) throw new Error('N 位数过小，无法拆成两个足够大的素数');
          pp = Z.genPrime(hb);
          do { qq = Z.genPrime(hb); } while (qq === pp);
        }
        var N = pp * qq;
        var Nroot = facIsqrt(N);
        var aux = Z.ringPedersen(bits);
        var sec = { l: l, eps: eps, q: 1n << BigInt(qbits) };
        var pf = facProve(pp, qq, N, Nroot, aux, sec);
        var v = facVerify(N, Nroot, aux, sec, pf);

        var o = facToObj({
          scheme: 'GG18/CGGMP21 Π^fac（RSA 模数无小因子）',
          params: { bits: bits, l: l, eps: eps, qbits: qbits },
          N: N, Nroot: Nroot,
          Nhat: aux.N, s: aux.s, t: aux.t,
          P: pf.comm.P, Q: pf.comm.Q, A: pf.comm.A, B: pf.comm.B, T: pf.comm.T,
          sigma: pf.comm.sigma,
          z1: pf.z1, z2: pf.z2, w1: pf.w1, w2: pf.w2, v: pf.v, e: pf.e
        });
        var lines = [
          '══ GG18 Π^fac 无小因子证明 ══',
          '参数：N ' + bits + ' 位，ℓ=' + l + '，ε=' + eps + '，挑战 ' + qbits + ' 位',
          '（p、q 为真实协议中的【秘密】，此处一并打印仅为演示）',
          'p = ' + pp.toString(),
          'q = ' + qq.toString(),
          '',
          '── 公共输入 ──',
          'N      = ' + N.toString(),
          '√N     = ' + Nroot.toString(),
          'Ñ      = ' + aux.N.toString(),
          's      = ' + aux.s.toString(),
          't      = ' + aux.t.toString(),
          '',
          '── 承诺 ──',
          'P̂ = ' + pf.comm.P.toString(),
          'Q̂ = ' + pf.comm.Q.toString(),
          'A  = ' + pf.comm.A.toString(),
          'B  = ' + pf.comm.B.toString(),
          'T  = ' + pf.comm.T.toString(),
          'σ  = ' + pf.comm.sigma.toString(),
          '',
          '── 响应 ──',
          'z1 = ' + pf.z1.toString(),
          'z2 = ' + pf.z2.toString(),
          'w1 = ' + pf.w1.toString(),
          'w2 = ' + pf.w2.toString(),
          'v  = ' + pf.v.toString(),
          'e  = ' + pf.e.toString(),
          '',
          '── 自检（本机同时扮演证明方与验证方）──',
          '① ' + (v.checks.eq1 ? '✅' : '❌') + '  ② ' + (v.checks.eq2 ? '✅' : '❌') +
          '  ③ ' + (v.checks.eq3 ? '✅' : '❌') +
          '  范围 ' + (v.checks.range1 && v.checks.range2 ? '✅' : '❌'),
          '',
          '★ 把本段文本整段粘到【解密】栏即可验证。',
          '',
          '=====JSON=====',
          JSON.stringify(o, null, 1)
        ];
        return lines.join('\n');
      },
      dec: function (b, k, p, fmt) {
        var txt = typeof b === 'string' ? b : new TextDecoder().decode(b);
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
        var need = ['N', 'Nhat', 's', 't', 'P', 'Q', 'A', 'B', 'T', 'sigma',
          'z1', 'z2', 'w1', 'w2', 'v', 'e', 'params'];
        for (var i = 0; i < need.length; i++) {
          if (typeof o[need[i]] === 'undefined') throw new Error('证明缺少字段：' + need[i]);
        }
        var pr = o.params;
        var l = pr.l, eps = pr.eps, qbits = pr.qbits;
        var N = facParseBig(o.N, 'N');
        /* 验证方【自己】算 √N，不采信证明里带的 Nroot —— 否则证明方可以
           用一个偏大的 √N 把越界的 z1/z2 塞进范围界内。 */
        var Nroot = facIsqrt(N);
        var aux = {
          N: facParseBig(o.Nhat, 'Ñ'),
          s: facParseBig(o.s, 's'),
          t: facParseBig(o.t, 't')
        };
        var sec = { l: l, eps: eps, q: 1n << BigInt(qbits) };
        var pf = {
          comm: {
            P: facParseBig(o.P, 'P̂'), Q: facParseBig(o.Q, 'Q̂'),
            A: facParseBig(o.A, 'A'), B: facParseBig(o.B, 'B'),
            T: facParseBig(o.T, 'T'), sigma: facParseBig(o.sigma, 'σ')
          },
          z1: facParseBig(o.z1, 'z1'), z2: facParseBig(o.z2, 'z2'),
          w1: facParseBig(o.w1, 'w1'), w2: facParseBig(o.w2, 'w2'),
          v: facParseBig(o.v, 'v'), e: facParseBig(o.e, 'e')
        };
        var r = facVerify(N, Nroot, aux, sec, pf);
        var lines = [
          '══ Π^fac 验证结果 ══',
          '参数：N ' + (o.params.bits || '?') + ' 位，ℓ=' + l + '，ε=' + eps + '，挑战 ' + qbits + ' 位',
          '',
          '⓪ 挑战自洽（Fiat–Shamir 重算，√N 由验证方自算）：' + (r.checks.challenge ? '✅' : '❌'),
          '① 等式 s^{z1}·t^{w1} == A·P̂^e：' + (r.checks.eq1 ? '✅' : '❌'),
          '② 等式 s^{z2}·t^{w2} == B·Q̂^e：' + (r.checks.eq2 ? '✅' : '❌'),
          '③ 等式 Q̂^{z1}·t^{v} == T·R^e（R = s^N·t^σ）：' + (r.checks.eq3 ? '✅' : '❌'),
          '④ 范围界 |z1| ≤ 2^{ℓ+ε}·√N：' + (r.checks.range1 ? '✅' : '❌'),
          '⑤ 范围界 |z2| ≤ 2^{ℓ+ε}·√N：' + (r.checks.range2 ? '✅' : '❌'),
          ''
        ];
        if (r.ok) {
          lines.push('✅ 证明有效：N 的两个因子都落在 [√N/2^' + l + ', √N·2^' + l + '] 内。');
          lines.push('（注意：①②③ 对【任意】p、q 都成立，作弊者同样算得出响应，');
          lines.push('  真正拒绝小因子的是第 ④⑤ 项范围界。）');
        } else {
          lines.push('❌ 证明无效。');
          for (var j = 0; j < r.why.length; j++) lines.push('   · ' + r.why[j]);
        }
        return lines.join('\n');
      }
    });
  }
})();
