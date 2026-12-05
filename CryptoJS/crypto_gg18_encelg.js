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
 * GG18 / CGGMP 零知识证明套件（六）：Π^enc-elg
 *   「Paillier 加密在范围内 + ElGamal 承诺」
 * ------------------------------------------------------------
 * 证明目标（statement，逐字来自官方 Rust 实现，不是凭记忆）：
 *
 *     公共输入：Paillier 公钥 N₀、Ring-Pedersen 辅助参数 (Ñ,s,t)、
 *               密文 C、椭圆曲线点 A、B、X
 *     证明方秘密：明文 x、随机数 ρ、标量 a、b，满足
 *         C == Enc_{N₀}(x; ρ)
 *         A = a·G
 *         B = b·G
 *         X = (a·b + x)·G
 *     结论：|x| ≲ 2^{ℓ+ε}，且 C 确实是 x 的加密、X 确实由同一个 x 构成。
 *
 * 来源（可查证，非二手描述）：
 *   crates.io 包 paillier-zk（LFDT-Lockness，CGGMP21 官方实现所用）的
 *   模块 paillier_encryption_in_range_with_el_gamal，其文件头第一行写：
 *       "ZK-proof of paillier encryption in range with El-Gamal commitment.
 *        Called Пenc-elg or Renc-elg in the CGGMP24 paper."
 *   公式取自该模块的 interactive::{commit, prove, verify} 源码。
 *
 * ⚠ 一个必须纠正的命名（本项目第 N 次栽在凭记忆写协议名）：
 *   Π^enc-elg 属于【CGGMP24】论文，【不是】 ePrint 2021/060。
 *   2021/060 的附录 A「Missing Sigma Protocols」只有 6 个：
 *   Π^elog / Π^enc-elg… 不，是 Π^elog、Π^enc-elg 之外还有 Π^aff-g、
 *   Π^aff-g*、Π^fac、Π^dec —— 其中【没有】Π^enc-elg。
 *   因此本条目的出处标注为 CGGMP24 + paillier-zk 实现，不标 2021/060。
 *
 * ⚠ 结构上的一个关键点：PrivateData 里【只有 b，没有 a】。
 *   a 由证明方自行持有（构造 X 时用到），但不作为证明输入。
 *   所以 A 是公共输入、a 不出现在任何 response 里 —— 这决定了
 *   check(6) 只能写成 A·w + G·z1 = y + X·e，不能反过来解出 a。
 *
 * 五个检查项（编号沿用源码的 InvalidProofReason 编号，便于对照）：
 *   (5) Enc(z1; z2) == d ⊕ (e ⊙ C)              —— Paillier 同态
 *   (6) A·w + G·z1 == y + X·e                   —— ElGamal 结构（含 x）
 *   (7) G·w        == z + B·e                   —— w 确实由 b 生成
 *   (8) combine(z1,z3) == t · s^e mod Ñ         —— Ring-Pedersen
 *   (9) |z1| ≤ 2^{ℓ+ε}                          —— 范围界（抓作弊者的那一道）
 *
 * ⚠ 与 Π^enc / Π^aff 同一个老坑：四个代数等式对【超范围】的作弊者
 *   同样成立，真正抓住他的只有 (9)。只测诚实 prover 的话，(9) 写成
 *   恒真也全绿 —— 测试必须专门构造「四等式全过 + z1 越界」的样本。
 * ============================================================ */
(function () {
  var G0 = (typeof globalThis !== 'undefined') ? globalThis : this;

  function ZK() {
    if (!G0.GG18_ZK) throw new Error('GG18_ZK 未加载：crypto_gg18_zk.js 必须先于本文件加载');
    return G0.GG18_ZK;
  }
  function curveOf(name) {
    var C = G0.CURVES;
    if (!C || !C[name]) throw new Error('缺少曲线 ' + name);
    return C[name];
  }

  var ELG_CURVE = 'k1';
  var ELG_DEF = { bits: 1024, l: 256, eps: 384 };

  function elgSha512(bytes) {
    if (typeof sha512Digest === 'function') return sha512Digest(bytes);
    if (typeof GG18_SHA512_SYNC === 'function') return GG18_SHA512_SYNC(bytes);
    throw new Error('缺少同步 SHA-512 实现');
  }
  function digestToBig(d) {
    var v = 0n;
    for (var i = 0; i < d.length; i++) v = (v << 8n) | BigInt(d[i]);
    return v;
  }
  function hx(v) { return v.toString(16); }
  function phex(P) { return hx(P.x) + ',' + hx(P.y); }
  /* 标量归一：整数 → [0,q)。z1/e 都是有符号大整数，进 EC 前必须约简。 */
  function sc(v, q) { var r = v % q; return r < 0n ? r + q : r; }
  function ptEq(P, Q) { return P.x === Q.x && P.y === Q.y; }

  /* ---- Fiat–Shamir 挑战：e ∈ [-q, q]，有符号 ----
     输入覆盖全部公共数据与全部承诺分量；漏掉任一项都会让
     证明方通过挑选该分量来操纵挑战。 */
  function elgChallenge(pk, rp, C, A, B, X, Sc, Tc, d, Yc, Zc, l, eps) {
    var h = 'gg18-pi-enc-elg|' + hx(pk.n) + '|' + hx(rp.N) + '|' + hx(rp.s) + '|' + hx(rp.t) + '|' +
      hx(C) + '|' + phex(A) + '|' + phex(B) + '|' + phex(X) + '|' +
      hx(Sc) + '|' + hx(Tc) + '|' + hx(d) + '|' + phex(Yc) + '|' + phex(Zc) + '|' + l + '|' + eps;
    var bytes = new TextEncoder().encode(h);
    var cv = curveOf(ELG_CURVE);
    return digestToBig(elgSha512(bytes)) % (2n * cv.n + 1n) - cv.n;
  }

  /* ---- 证明（原始版，不做范围重试）----
     ⚠ 单独导出给测试用：恶意 prover 是自己写代码的，他【可以】产出
       越界的 z1。诚实 prover 走下面带重试的 elgProve；测试构造
       「四等式全过 + z1 越界」的样本只能用这一个入口。
       用 elgProve 去造恶意样本会被它自己的重试挡掉 —— 那样
       范围界的测试就是恒真的（本项目栽过多次）。 */
  function elgProveRaw(x, a, b, rho, pk, rp, l, eps, rnd) {
    var Z = ZK(), cv = curveOf(ELG_CURVE), q = cv.n;
    var Gp = { x: cv.gx, y: cv.gy };
    var N = pk.n, Nh = rp.N;

    var C = Z.encP(pk, x, rho);
    var A = cv.mul(sc(a, q), Gp);
    var B = cv.mul(sc(b, q), Gp);
    var X = cv.mul(sc((a * b) % q + x, q), Gp);
    if (!A || !B || !X) throw new Error('EC 点乘失败');

    var alpha = (rnd && rnd.alpha !== undefined) ? rnd.alpha : Z.randSigned(l + eps);
    var mu = (rnd && rnd.mu !== undefined) ? rnd.mu : Z.randSigned(l) * Nh;
    var r = (rnd && rnd.r !== undefined) ? rnd.r : Z.randUnit(pk);
    var beta = (rnd && rnd.beta !== undefined) ? rnd.beta : Z.randBits(cv.n.toString(2).length);
    var gamma = (rnd && rnd.gamma !== undefined) ? rnd.gamma : Z.randSigned(l + eps) * Nh;

    var Sc = (Z.powS(rp.s, x, Nh) * Z.powS(rp.t, mu, Nh)) % Nh;
    var Tc = (Z.powS(rp.s, alpha, Nh) * Z.powS(rp.t, gamma, Nh)) % Nh;
    var d = Z.encP(pk, alpha, r);
    var Yc = cv.add(cv.mul(sc(beta, q), A), cv.mul(sc(alpha, q), Gp));
    var Zc = cv.mul(sc(beta, q), Gp);
    if (!Yc || !Zc) throw new Error('EC 点运算失败（承诺）');

    var e = elgChallenge(pk, rp, C, A, B, X, Sc, Tc, d, Yc, Zc, l, eps);
    var z1 = alpha + e * x;
    var z2 = (r * Z.powS(rho, e, N)) % N;
    var z3 = gamma + e * mu;
    var w = sc(beta + sc(e, q) * sc(b, q), q);

    return {
      C: C, A: A, B: B, X: X,
      Sc: Sc, Tc: Tc, d: d, Yc: Yc, Zc: Zc,
      e: e, z1: z1, z2: z2, z3: z3, w: w,
      l: l, eps: eps,
      pub: { N: pk.n, Nhat: rp.N, s: rp.s, t: rp.t },
      priv: { x: x, a: a, b: b, rho: rho, alpha: alpha, mu: mu, r: r, beta: beta, gamma: gamma }
    };
  }

  /* ---- 证明 ----
     x  : 明文（秘密）
     ρ  : C 的随机因子
     a,b: 标量（秘密），用于构造 ElGamal 承诺 A/B/X */
  function elgProve(x, a, b, rho, pk, rp, l, eps) {
    var Z = ZK(), cv = curveOf(ELG_CURVE), q = cv.n;
    var Gp = { x: cv.gx, y: cv.gy };
    var N = pk.n, N2 = pk.n2, Nh = rp.N;

    var C = Z.encP(pk, x, rho);
    var A = cv.mul(sc(a, q), Gp);
    var B = cv.mul(sc(b, q), Gp);
    var X = cv.mul(sc((a * b) % q + x, q), Gp);
    if (!A || !B || !X) throw new Error('EC 点乘失败');

    var two_l_e = 1n << BigInt(l + eps);
    var nh_two_l = (1n << BigInt(l)) * Nh;
    var nh_two_l_e = two_l_e * Nh;

    var alpha, mu, r, beta, gamma, Sc, Tc, d, Yc, Zc, e, z1, z2, z3, w, guard = 0;

    do {
      alpha = Z.randSigned(l + eps);          /* ±2^{ℓ+ε}          */
      mu = Z.randSigned(l) * Nh;              /* ±2^ℓ·Ñ            */
      r = Z.randUnit(pk);                     /* Z*_N              */
      beta = Z.randBits(cv.n.toString(2).length); /* [0, 2^|q|) 标量 */
      gamma = Z.randSigned(l + eps) * Nh;     /* ±2^{ℓ+ε}·Ñ       */

      /* Ring-Pedersen 承诺：combine(v, rnd) = s^v · t^rnd mod Ñ */
      Sc = (Z.powS(rp.s, x, Nh) * Z.powS(rp.t, mu, Nh)) % Nh;
      Tc = (Z.powS(rp.s, alpha, Nh) * Z.powS(rp.t, gamma, Nh)) % Nh;
      /* d = Enc(α; r) */
      d = Z.encP(pk, alpha, r);
      /* y = A·β + G·α ；z = G·β */
      Yc = cv.add(cv.mul(sc(beta, q), A), cv.mul(sc(alpha, q), Gp));
      Zc = cv.mul(sc(beta, q), Gp);
      if (!Yc || !Zc) throw new Error('EC 点运算失败（承诺）');

      e = elgChallenge(pk, rp, C, A, B, X, Sc, Tc, d, Yc, Zc, l, eps);
      z1 = alpha + e * x;
      z2 = (r * Z.powS(rho, e, N)) % N;
      z3 = gamma + e * mu;
      w = sc(beta + sc(e, q) * sc(b, q), q);
      guard++;
    } while ((z1 > two_l_e || z1 < -two_l_e) && guard < 8);

    if (z1 > two_l_e || z1 < -two_l_e)
      throw new Error('Π^enc-elg 证明生成失败（z1 越界，请重试）');

    return {
      C: C, A: A, B: B, X: X,
      Sc: Sc, Tc: Tc, d: d, Yc: Yc, Zc: Zc,
      e: e, z1: z1, z2: z2, z3: z3, w: w,
      l: l, eps: eps,
      pub: { N: pk.n, Nhat: rp.N, s: rp.s, t: rp.t }
    };
  }

  /* ---- 验证 ----
     ⚠ checks 里每一项都单独返回，测试要断言【具体哪一项】。
       只断言 ok 的话，失效的检查会被别的检查掩盖 —— 本项目栽过多次。 */
  function elgVerify(pk, rp, pf, l, eps) {
    var Z = ZK(), cv = curveOf(ELG_CURVE), q = cv.n;
    var Gp = { x: cv.gx, y: cv.gy };
    var N = pk.n, N2 = pk.n2, Nh = rp.N;
    var out = { ok: false, why: [], checks: {} };
    var C = pf.C, A = pf.A, B = pf.B, X = pf.X;
    var e = pf.e, z1 = pf.z1;

    /* (0) 挑战域：必须落在 ±q */
    var eOk = (e >= -q && e <= q);
    out.checks.challengeDomain = eOk;
    if (!eOk) out.why.push('挑战 e 不在 ±q 内');

    /* (9) 范围界 —— 抓超范围作弊者的唯一一道 */
    var Bnd = 1n << BigInt(l + eps);
    var rOk = (z1 <= Bnd && z1 >= -Bnd);
    out.checks.range = rOk;
    if (!rOk) out.why.push('z1 超出 ±2^(ℓ+ε) —— 明文很可能不在 ±2^ℓ 内');

    /* (5) Enc(z1; z2) == d · C^e mod N² */
    var lhs5 = Z.encP(pk, z1, pf.z2);
    var rhs5 = (pf.d * Z.powS(C, e, N2)) % N2;
    var c5 = (lhs5 === rhs5);
    out.checks.paillier = c5;
    if (!c5) out.why.push('Paillier 同态等式不成立（Enc(z1;z2) ≠ d·C^e）');

    /* (6) A·w + G·z1 == y + X·e */
    var lhs6 = cv.add(cv.mul(sc(pf.w, q), A), cv.mul(sc(z1, q), Gp));
    var rhs6 = cv.add(pf.Yc, cv.mul(sc(e, q), X));
    var c6 = ptEq(lhs6, rhs6);
    out.checks.elgamal = c6;
    if (!c6) out.why.push('ElGamal 结构等式不成立（A·w + G·z1 ≠ y + X·e）');

    /* (7) G·w == z + B·e */
    var lhs7 = cv.mul(sc(pf.w, q), Gp);
    var rhs7 = cv.add(pf.Zc, cv.mul(sc(e, q), B));
    var c7 = ptEq(lhs7, rhs7);
    out.checks.witness = c7;
    if (!c7) out.why.push('w 的见证等式不成立（G·w ≠ z + B·e）');

    /* (8) combine(z1, z3) == Tc · Sc^e mod Ñ
       ⚠ 指数【不】取 mod Ñ：周期是 ord(s) 而非 Ñ，取模后等式直接崩。 */
    var lhs8 = (Z.powS(rp.s, z1, Nh) * Z.powS(rp.t, pf.z3, Nh)) % Nh;
    var rhs8 = (pf.Tc * Z.powS(pf.Sc, e, Nh)) % Nh;
    var c8 = (lhs8 === rhs8);
    out.checks.pedersen = c8;
    if (!c8) out.why.push('Ring-Pedersen 等式不成立（s^z1·t^z3 ≠ t·s^e）');

    out.ok = eOk && rOk && c5 && c6 && c7 && c8;
    return out;
  }

  function elgToObj(o) {
    var r = {};
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) {
      var v = o[k];
      if (typeof v === 'bigint') r[k] = v.toString();
      else if (v && typeof v === 'object' && typeof v.x !== 'undefined') {
        r[k] = { x: v.x.toString(), y: v.y.toString() };
      } else r[k] = v;
    }
    return r;
  }
  function elgParseBig(v, name) {
    if (typeof v === 'bigint') return v;
    if (typeof v === 'number') return BigInt(v);
    var s = String(v).trim();
    if (!/^-?\d+$/.test(s)) throw new Error(name + ' 必须是十进制整数（收到 ' + s.slice(0, 40) + '）');
    return BigInt(s);
  }
  function elgParsePt(o, name) {
    if (!o || typeof o.x === 'undefined' || typeof o.y === 'undefined')
      throw new Error('缺少椭圆曲线点：' + name);
    return { x: elgParseBig(o.x, name + '.x'), y: elgParseBig(o.y, name + '.y') };
  }

  G0.GG18_ENCELG = {
    curve: ELG_CURVE,
    challenge: elgChallenge,
    prove: elgProve,
    proveRaw: elgProveRaw,
    verify: elgVerify,
    toObj: elgToObj,
    parseBig: elgParseBig,
    parsePt: elgParsePt
  };

  /* ============================================================
   * 条目注册（必须在 IIFE 内 —— 局部函数在外面会 ReferenceError，
   *   且只在【实际调用条目】时才炸，加载阶段与静态检查都发现不了）
   * ============================================================ */
  if (typeof reg === 'function') {
    var ELG_D = ELG_DEF;

    reg({
      id: 'gg18-encelg-proof',
      name: 'GG18 Π^enc-elg（加密在范围内 + ElGamal 承诺）',
      group: '分布式与门限密码',
      key: true, keyOptional: true,
      keyLabel: '被证明的明文 x（十进制整数，留空随机生成；要求 |x| < 2^ℓ）',
      param: true, paramOptional: true,
      paramLabel: '参数：Paillier 位数,ℓ,ε   例：1024,256,384（默认）；512 位更快但仅供演示',
      info: 'CGGMP24 的 Π^enc-elg：证明一个 Paillier 密文 C 所加密的明文 x 落在 ±2^ℓ 内，同时证明椭圆曲线点 X = (a·b + x)·G 确由同一个 x 构成，全程不泄露 x、a、b。规格逐字取自官方实现 paillier-zk 的 paillier_encryption_in_range_with_el_gamal 模块。用途：门限 ECDSA 签名阶段把「密文里的值」与「曲线点里的值」绑定——缺了它，证明方可以让密文与曲线点各用一个不同的 x，MtA 的结果被带偏而无人发现。',
      enc: function (b, k, p, fmt) {
        var bits = ELG_D.bits, l = ELG_D.l, eps = ELG_D.eps;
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

        var Z = ZK(), cv = curveOf(ELG_CURVE), q = cv.n;
        var x;
        if (k && String(k).trim()) {
          x = elgParseBig(String(k).trim(), '明文 x');
          if (x >= (1n << BigInt(l)) || x <= -(1n << BigInt(l)))
            throw new Error('明文 |x| 必须小于 2^ℓ = 2^' + l + '，当前值超范围（诚实方不会这样）');
        } else {
          x = Z.randBits(l);
        }
        var a = Z.randBits(cv.n.toString(2).length) % q;
        var bb = Z.randBits(cv.n.toString(2).length) % q;
        var pk = Z.paillier(bits);
        var rp = Z.ringPedersen(bits);
        var rho = Z.randUnit(pk);

        var pf = elgProve(x, a, bb, rho, pk, rp, l, eps);
        var o = elgToObj({
          scheme: 'CGGMP24 Π^enc-elg（Paillier 加密在范围内 + ElGamal 承诺）',
          params: { bits: bits, l: l, eps: eps },
          N: pk.n, Nhat: rp.N, s: rp.s, t: rp.t,
          C: pf.C, A: pf.A, B: pf.B, X: pf.X,
          Sc: pf.Sc, Tc: pf.Tc, d: pf.d, Yc: pf.Yc, Zc: pf.Zc,
          z1: pf.z1, z2: pf.z2, z3: pf.z3, w: pf.w, e: pf.e
        });
        o.params = { bits: bits, l: l, eps: eps };
        var lines = [
          '══ CGGMP24 Π^enc-elg 证明 ══',
          '参数：Paillier ' + bits + ' 位，ℓ=' + l + '，ε=' + eps + '，曲线 ' +
            ((G0.CURVES && G0.CURVES[ELG_CURVE]) ? G0.CURVES[ELG_CURVE].name : ELG_CURVE),
          '被证明的明文 x（真实协议中【不】公开）：' + x.toString(),
          '',
          '── 公共输入 ──',
          'N  = ' + pk.n.toString(),
          'Ñ  = ' + rp.N.toString(),
          's  = ' + rp.s.toString(),
          't  = ' + rp.t.toString(),
          'C  = ' + pf.C.toString(),
          'A  = (' + pf.A.x.toString() + ', ' + pf.A.y.toString() + ')',
          'B  = (' + pf.B.x.toString() + ', ' + pf.B.y.toString() + ')',
          'X  = (' + pf.X.x.toString() + ', ' + pf.X.y.toString() + ')',
          '',
          '── 承诺 (s, t, d, y, z) ──',
          's  = ' + pf.Sc.toString(),
          't  = ' + pf.Tc.toString(),
          'd  = ' + pf.d.toString(),
          'y  = (' + pf.Yc.x.toString() + ', ' + pf.Yc.y.toString() + ')',
          'z  = (' + pf.Zc.x.toString() + ', ' + pf.Zc.y.toString() + ')',
          '',
          '── 响应 ──',
          'z1 = ' + pf.z1.toString(),
          'z2 = ' + pf.z2.toString(),
          'z3 = ' + pf.z3.toString(),
          'w  = ' + pf.w.toString(),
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
        var need = ['N', 'Nhat', 's', 't', 'C', 'A', 'B', 'X', 'Sc', 'Tc', 'd', 'Yc', 'Zc', 'z1', 'z2', 'z3', 'w', 'e', 'params'];
        for (var i = 0; i < need.length; i++) {
          if (typeof o[need[i]] === 'undefined') throw new Error('证明缺少字段：' + need[i]);
        }
        var bits = o.params.bits, l = o.params.l, eps = o.params.eps;
        var pk = { n: elgParseBig(o.N, 'N'), bits: bits };
        pk.n2 = pk.n * pk.n;
        var rp = { N: elgParseBig(o.Nhat, 'Ñ'), s: elgParseBig(o.s, 's'), t: elgParseBig(o.t, 't') };
        var pf = {
          C: elgParseBig(o.C, 'C'),
          A: elgParsePt(o.A, 'A'), B: elgParsePt(o.B, 'B'), X: elgParsePt(o.X, 'X'),
          Sc: elgParseBig(o.Sc, 's'), Tc: elgParseBig(o.Tc, 't'), d: elgParseBig(o.d, 'd'),
          Yc: elgParsePt(o.Yc, 'y'), Zc: elgParsePt(o.Zc, 'z'),
          z1: elgParseBig(o.z1, 'z1'), z2: elgParseBig(o.z2, 'z2'),
          z3: elgParseBig(o.z3, 'z3'), w: elgParseBig(o.w, 'w'), e: elgParseBig(o.e, 'e')
        };
        /* 挑战必须重算：直接采信证明里带的 e，伪造者可任意指定。 */
        var eRec = elgChallenge(pk, rp, pf.C, pf.A, pf.B, pf.X, pf.Sc, pf.Tc, pf.d, pf.Yc, pf.Zc, l, eps);
        var fresh = (eRec === pf.e);
        var v = elgVerify(pk, rp, pf, l, eps);
        var L = [
          '══ Π^enc-elg 验证结果 ══',
          '参数：ℓ=' + l + '，ε=' + eps + '，Paillier ' + bits + ' 位',
          '',
          '① 挑战重算（Fiat–Shamir）：' + (fresh ? '✅ 与证明一致' : '❌ 与证明不一致（证明被篡改或 e 是伪造的）'),
          '② 范围界 |z1| ≤ 2^(ℓ+ε)：' + (v.checks.range ? '✅ 通过' : '❌ 未通过 —— 明文很可能不在 ±2^ℓ 内'),
          '③ Paillier 同态 Enc(z1;z2) = d·C^e mod N²：' + (v.checks.paillier ? '✅ 通过' : '❌ 未通过'),
          '④ ElGamal 结构 A·w + G·z1 = y + X·e：' + (v.checks.elgamal ? '✅ 通过' : '❌ 未通过'),
          '⑤ w 见证 G·w = z + B·e：' + (v.checks.witness ? '✅ 通过' : '❌ 未通过'),
          '⑥ Ring-Pedersen s^z1·t^z3 = t·s^e mod Ñ：' + (v.checks.pedersen ? '✅ 通过' : '❌ 未通过'),
          ''
        ];
        if (fresh && v.ok) {
          L.push('✅ 证明有效：C 的明文确实落在 ±2^' + l + ' 内，且 X 与 C 用的是同一个 x。');
          L.push('（注意：四个代数等式对【超范围】的作弊者同样成立，');
          L.push('  真正抓住它的是第 ② 项范围界。）');
        } else {
          L.push('❌ 证明无效。');
          if (!fresh) L.push('   · 挑战重算不一致');
          for (var j = 0; j < v.why.length; j++) L.push('   · ' + v.why[j]);
        }
        return L.join('\n');
      }
    });
  }
})();
