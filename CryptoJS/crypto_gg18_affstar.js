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
 * GG18 / CGGMP21 零知识证明套件（四）：Π^aff-g*（setup-less 仿射变换证明）
 * ------------------------------------------------------------
 * 来源：CGGMP21《UC Non-Interactive, Proactive, Threshold ECDSA with
 *       Identifiable Aborts》ePrint 2021/060，附录 A.5，Figure 27。
 *       本实现按论文给出的 PDF 原文逐条对照（不是凭记忆、不是推导）。
 *
 * 与套件（三）Π^aff-g 的关系：
 *   两者证明的是【同一个关系】R^aff-g，但协议结构完全不同：
 *
 *   ┌──────────────┬──────────────────────┬────────────────────────┐
 *   │              │ Π^aff-g（套件三）     │ Π^aff-g*（本文件）      │
 *   ├──────────────┼──────────────────────┼────────────────────────┤
 *   │ 挑战         │ 一次性大挑战 e∈±q     │ κ 轮【单比特】e_j∈{0,1}│
 *   │ 是否需要     │ 需要 Ring-Pedersen    │ 不需要（setup-less）    │
 *   │ setup        │ (Ñ,s,t)              │                        │
 *   │ 轮数         │ 1                    │ κ                      │
 *   │ Paillier 公钥│ 单把 N               │ 【两把】N0 与 N1        │
 *   └──────────────┴──────────────────────┴────────────────────────┘
 *
 * "setup-less" 的实用价值：
 *   套件（三）依赖 Ring-Pedersen 参数 (Ñ,s,t)，而真实部署里这组参数必须由
 *   【验证方】提供、且证明方不能知道 log_s(t)。这个信任假设在单机工具里
 *   本来就满足不了（套件三的条目说明里已注明）。Π^aff-g* 没有这个假设，
 *   代价是 κ 轮 —— 计算量线性增长，故 κ 做成参数可调。
 *
 * ── statement（论文 Figure 27 原文）────────────────────────────
 *   公共输入：(G, g, N0, N1, C, D, Y, X) 与安全参数 κ
 *   证明方秘密：(x, y, ρ, μ)，满足
 *       x ∈ ±2^ℓ,  y ∈ ±2^ℓ′,
 *       g^x = X,
 *       (1+N1)^y · μ^{N1} = Y mod N1²,          ← Y 在 【N1】 下
 *       D = C^x · (1+N0)^y · ρ^{N0} mod N0²     ← C、D 在 【N0】 下
 *
 *   ⚠ 注意 C/D 与 Y 用的是【不同】的 Paillier 公钥，这是它与套件三最
 *     容易搞混的地方。套件三用单把 N，所有密文同属一个模。
 *
 *   第 j 轮（j ∈ [κ]）：
 *       α_j ← ±2^{ℓ+ε},  β_j ← ±2^{ℓ′+ε},  r_j ← Z*_{N0},  s_j ← Z*_{N1}
 *       A_j = C^{α_j} · ((1+N0)^{β_j} · r_j^{N0}) mod N0²
 *       R_j = g^{α_j}
 *       B_j = (1+N1)^{β_j} · s_j^{N1} mod N1²
 *   验证者回 e_j ← {0,1}
 *   证明方回：
 *       z_j  = α_j + e_j·x          w_j = r_j · ρ^{e_j} mod N0
 *       z'_j = β_j + e_j·y          λ_j = s_j · μ^{e_j} mod N1
 *
 *   等式检查：
 *       ① C^{z_j} · (1+N0)^{z'_j} · w_j^{N0} = A_j · D^{e_j}  mod N0²
 *       ② g^{z_j} = R_j · X^{e_j}                              （EC）
 *       ③ (1+N1)^{z'_j} · λ_j^{N1} = B_j · Y^{e_j}  mod N1²
 *   范围检查：z_j ∈ ±2^{ℓ+ε},  z'_j ∈ ±2^{ℓ′+ε}
 *
 * ── 关于非交互化（必须说清）────────────────────────────────────
 *   Figure 27 本身是【交互式】的（验证者逐轮回 e_j）。本工具是单页离线
 *   工具，故用标准 Fiat–Shamir 变换改为非交互：
 *       先把 κ 轮的 (A_j, B_j, R_j) 全部生成，
 *       再对全部承诺做一次 SHA-512 得到根种子 root，
 *       然后 e_j = bit_j( SHA512(root ‖ ⌊j/512⌋) )。
 *   论文【没有】给出非交互版本的哈希输入格式，因此域串与本实现定义的
 *   输入顺序属于实现选择（不影响可靠性，只要哈希覆盖全部承诺）。
 *
 * ── 范围界的真实含义（沿用套件三的说明，避免误用）──────────────
 *   界是 |z_j| ≤ 2^{ℓ+ε}，而 z_j = α_j + e_j·x、|x| ≤ 2^ℓ。
 *   因 e_j ∈ {0,1}（不是 ±q），这里能挡住的是 |x| 大到让 α_j + x 越界
 *   的情形，即实际保证 |x| ≲ 2^{ℓ+ε}。
 *   ℓ=256、ε=384 时界约 2^640，而 N0 是 1024 位，2^640 << N0，
 *   足以杜绝 MtA 里的 mod N 静默回绕 —— 这才是这道证明的目的。
 *
 * ⚠ 三个代数等式对【超范围】的作弊者同样成立，真正抓住他的只有范围界。
 *   测试里必须专门构造「三等式全过 + z 越界」的样本，否则范围界写成
 *   恒真也全绿（套件三已踩过这个坑，本文件同样处理）。
 *
 * ⚠ 诚实方也可能被范围界误拒：α_j 均匀取自 ±2^{ℓ+ε}，加上 x 后有小概率
 *   越界（概率约 2^{-ε}）。本实现对该轮做拒绝重采样 —— 这是标准 ZK 做法，
 *   不改变 α 的分布支撑，故不影响零知识性。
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

  var AFFS_CURVE = 'k1';
  var AFFS_DEF = { bits: 1024, l: 256, lp: 256, eps: 384, kappa: 64 };

  function affsSha512(bytes) {
    if (typeof sha512Digest === 'function') return sha512Digest(bytes);
    if (typeof GG18_SHA512_SYNC === 'function') return GG18_SHA512_SYNC(bytes);
    throw new Error('缺少同步 SHA-512 实现');
  }
  function digestToBig(d) {
    var v = 0n;
    for (var i = 0; i < d.length; i++) v = (v << 8n) | BigInt(d[i]);
    return v;
  }
  function hex(v) { return v.toString(16); }

  /* ---- 全部承诺的根种子：一次性哈希 κ 轮承诺 ---- */
  function affsRoot(N0, N1, C, D, Y, X, com, l, lp, eps, kappa) {
    var parts = ['gg18-pi-affstar|' + hex(N0) + '|' + hex(N1) + '|' +
      hex(C) + '|' + hex(D) + '|' + hex(Y) + '|' +
      hex(X.x) + '|' + hex(X.y) + '|' + l + '|' + lp + '|' + eps + '|' + kappa];
    for (var j = 0; j < com.length; j++) {
      parts.push(hex(com[j].A) + '|' + hex(com[j].B) + '|' +
        hex(com[j].R.x) + '|' + hex(com[j].R.y));
    }
    return affsSha512(new TextEncoder().encode(parts.join('|')));
  }

  /* ---- 由根种子派生 κ 个单比特挑战 e_j ← {0,1} ---- */
  function affsChallenges(root, kappa) {
    var e = new Array(kappa);
    var blocks = Math.ceil(kappa / 512);
    for (var b = 0; b < blocks; b++) {
      var buf = new Uint8Array(root.length + 4);
      buf.set(root, 0);
      buf[root.length] = (b >>> 24) & 0xff;
      buf[root.length + 1] = (b >>> 16) & 0xff;
      buf[root.length + 2] = (b >>> 8) & 0xff;
      buf[root.length + 3] = b & 0xff;
      var d = affsSha512(buf);
      for (var i = 0; i < 512; i++) {
        var j = b * 512 + i;
        if (j >= kappa) break;
        e[j] = (d[i >> 3] >> (i & 7)) & 1;
      }
    }
    return e;
  }

  /* ---- 证明 ----
     x,y    : 秘密
     rho    : D 的随机因子（模 N0）
     mu     : Y 的随机因子（模 N1）—— 论文命名如此，不要与套件三的 μ 混淆
     pk0/pk1: 两把 Paillier 公钥（N0 / N1）
     C      : 输入密文，其明文证明方【不知道】 */
  function affsProve(x, y, rho, mu, pk0, pk1, C, l, lp, eps, kappa, opts) {
    /* opts.noReject —— 仅供验收脚本使用：跳过拒绝重采样，允许产出 z 越界的
       证明。用途是构造「三个代数等式全过、仅范围界能拒绝」的样本，
       否则范围界写成恒真也会全绿（套件三 Π^aff-g 已踩过此坑）。 */
    var noReject = !!(opts && opts.noReject);
    var Z = ZK(), cv = curveOf(AFFS_CURVE), q = cv.n;
    var Gp = { x: cv.gx, y: cv.gy };
    var N0 = pk0.n, N02 = pk0.n2, N1 = pk1.n, N12 = pk1.n2;

    /* κ 必须 ≥ 1：κ=0 会产生【空证明】，而空证明的所有检查循环都不执行、
       全部默认通过 —— 那等于任何东西都能"验证成功"。这是本验收脚本 E3 抓出来的。 */
    if (!(kappa >= 1 && kappa <= 256)) throw new Error('κ 必须在 1..256（κ=0 会产生空证明）');
    var X = cv.mul(((x % q) + q) % q, Gp);
    if (!X) throw new Error('EC 点乘失败（X）');
    var Y = Z.encP(pk1, y, mu);                                     /* mod N1² */
    var D = (Z.powS(C, x, N02) * Z.encP(pk0, y, rho)) % N02;        /* mod N0² */

    var Bz = 1n << BigInt(l + eps);
    var Bzp = 1n << BigInt(lp + eps);

    var com = new Array(kappa);
    var zs = new Array(kappa), wz = new Array(kappa);
    var j, tries;

    for (j = 0; j < kappa; j++) {
      /* 单轮：采样 → 承诺。承诺不依赖 e，故可先全部算出 */
      var alpha = Z.randSigned(l + eps);
      var beta = Z.randSigned(lp + eps);
      var r = Z.randUnit(pk0);
      var s = Z.randUnit(pk1);
      com[j] = {
        A: (Z.powS(C, alpha, N02) * Z.encP(pk0, beta, r)) % N02,
        B: Z.encP(pk1, beta, s),
        R: cv.mul(((alpha % q) + q) % q, Gp),
        alpha: alpha, beta: beta, r: r, s: s
      };
      if (!com[j].R) throw new Error('EC 点乘失败（R_' + j + '）');
    }

    var root = affsRoot(N0, N1, C, D, Y, X, com, l, lp, eps, kappa);
    var e = affsChallenges(root, kappa);

    for (j = 0; j < kappa; j++) {
      var cj = com[j], ej = BigInt(e[j]);
      var z = cj.alpha + ej * x;
      var zp = cj.beta + ej * y;
      /* 拒绝重采样：诚实方也有约 2^{-ε} 概率越界，越界则整轮重来 */
      tries = 0;
      while (!noReject && (z > Bz || z < -Bz || zp > Bzp || zp < -Bzp) && tries < 64) {
        cj.alpha = Z.randSigned(l + eps);
        cj.beta = Z.randSigned(lp + eps);
        cj.r = Z.randUnit(pk0);
        cj.s = Z.randUnit(pk1);
        cj.A = (Z.powS(C, cj.alpha, N02) * Z.encP(pk0, cj.beta, cj.r)) % N02;
        cj.B = Z.encP(pk1, cj.beta, cj.s);
        cj.R = cv.mul(((cj.alpha % q) + q) % q, Gp);
        if (!cj.R) throw new Error('EC 点乘失败（R_' + j + ' 重采样）');
        z = cj.alpha + ej * x;
        zp = cj.beta + ej * y;
        tries++;
      }
      if (!noReject && (z > Bz || z < -Bz || zp > Bzp || zp < -Bzp))
        throw new Error('第 ' + j + ' 轮拒绝采样失败：请检查 ε 是否足够大');
      zs[j] = { z: z, zp: zp,
        w: (cj.r * Z.powm(rho, ej, N0)) % N0,
        lam: (cj.s * Z.powm(mu, ej, N1)) % N1,
        e: e[j] };
    }

    return {
      scheme: 'Π^aff-g* (CGGMP21 Figure 27, setup-less)',
      curve: AFFS_CURVE, l: l, lp: lp, eps: eps, kappa: kappa,
      N0: N0, N1: N1, C: C, D: D, Y: Y, X: { x: X.x, y: X.y },
      root: Array.from(root),
      com: com.map(function (c) { return { A: c.A, B: c.B, R: { x: c.R.x, y: c.R.y } }; }),
      resp: zs
    };
  }

  /* ---- 验证 ---- */
  function affsVerify(pf, pk0, pk1) {
    var Z = ZK(), cv = curveOf(pf.curve || AFFS_CURVE);
    var N0 = pk0.n, N02 = pk0.n2, N1 = pk1.n, N12 = pk1.n2;
    var l = pf.l, lp = pf.lp, eps = pf.eps, kappa = pf.kappa;
    var Bz = 1n << BigInt(l + eps);
    var Bzp = 1n << BigInt(lp + eps);
    var X = { x: pf.X.x, y: pf.X.y };

    var why = [];
    var checks = { challenge: true, range: true, affine: true, ec: true, encY: true };

    /* 空证明必须拒绝：否则所有检查循环都不执行、全部默认通过 */
    if (!(kappa >= 1 && kappa <= 256)) {
      checks.challenge = false; why.push('κ 不合法（κ=' + kappa + '，应在 1..256）');
      return { ok: false, why: why, checks: checks, counts: { range: 0, affine: 0, ec: 0, encY: 0 } };
    }
    if (!Array.isArray(pf.com) || !Array.isArray(pf.resp) ||
        pf.com.length !== kappa || pf.resp.length !== kappa) {
      checks.challenge = false;
      why.push('轮数不匹配：com=' + (pf.com || []).length + '、resp=' + (pf.resp || []).length +
               '，而 κ=' + kappa + '（空证明必须拒绝）');
      return { ok: false, why: why, checks: checks, counts: { range: 0, affine: 0, ec: 0, encY: 0 } };
    }
    var nAff = 0, nEc = 0, nY = 0, nRange = 0;

    /* ① Fiat–Shamir 自洽：重算挑战，必须与证明里的一致 */
    var root2 = affsRoot(N0, N1, pf.C, pf.D, pf.Y, X, pf.com, l, lp, eps, kappa);
    var e2 = affsChallenges(root2, kappa);
    for (var j = 0; j < kappa; j++) {
      if (e2[j] !== pf.resp[j].e) { checks.challenge = false; why.push('第 ' + j + ' 轮挑战不自洽'); break; }
    }

    for (j = 0; j < kappa; j++) {
      var rp = pf.resp[j], cj = pf.com[j];
      var z = BigInt(rp.z), zp = BigInt(rp.zp);
      var w = BigInt(rp.w), lam = BigInt(rp.lam);
      var ej = BigInt(rp.e);

      /* ② 范围界 */
      if (z > Bz || z < -Bz || zp > Bzp || zp < -Bzp) {
        nRange++;
        if (checks.range) { checks.range = false; why.push('第 ' + j + ' 轮 z 或 z′ 超界'); }
      }

      /* ③ 仿射等式（mod N0²） */
      var lhsA = (Z.powS(pf.C, z, N02) * Z.powS(1n + N0, zp, N02) * Z.powm(w, N0, N02)) % N02;
      var rhsA = (cj.A * Z.powS(pf.D, ej, N02)) % N02;
      if (lhsA !== rhsA) {
        nAff++;
        if (checks.affine) { checks.affine = false; why.push('第 ' + j + ' 轮仿射等式不成立'); }
      }

      /* ④ EC 等式 */
      var lhsG = cv.mul(((z % cv.n) + cv.n) % cv.n, { x: cv.gx, y: cv.gy });
      var rhsG = ej === 1n ? cv.add(cj.R, X) : cj.R;
      if (!lhsG || lhsG.x !== rhsG.x || lhsG.y !== rhsG.y) {
        nEc++;
        if (checks.ec) { checks.ec = false; why.push('第 ' + j + ' 轮 EC 等式不成立'); }
      }

      /* ⑤ Y 等式（mod N1²） */
      var lhsY = (Z.powS(1n + N1, zp, N12) * Z.powm(lam, N1, N12)) % N12;
      var rhsY = (cj.B * Z.powS(pf.Y, ej, N12)) % N12;
      if (lhsY !== rhsY) {
        nY++;
        if (checks.encY) { checks.encY = false; why.push('第 ' + j + ' 轮 Y 等式不成立'); }
      }
    }

    var ok = checks.challenge && checks.range && checks.affine && checks.ec && checks.encY;
    return { ok: ok, why: why, checks: checks,
      counts: { range: nRange, affine: nAff, ec: nEc, encY: nY } };
  }

  function affsToObj(pf, pk0, pk1) {
    return {
      scheme: pf.scheme, curve: pf.curve,
      l: pf.l, lp: pf.lp, eps: pf.eps, kappa: pf.kappa,
      pk0: { n: pk0.n, bits: pk0.bits }, pk1: { n: pk1.n, bits: pk1.bits },
      root: pf.root,
      C: pf.C, D: pf.D, Y: pf.Y, X: { x: pf.X.x, y: pf.X.y },
      com: pf.com.map(function (c) {
        return { A: c.A, B: c.B, R: { x: c.R.x, y: c.R.y } };
      }),
      resp: pf.resp.map(function (r) { return { z: r.z, zp: r.zp, w: r.w, lam: r.lam, e: r.e }; })
    };
  }

  function affsParseObj(o) {
    var B = function (v, n) {
      if (typeof v === 'bigint') return v;
      if (typeof v === 'number') return BigInt(v);
      if (typeof v === 'string') return BigInt(v);
      throw new Error(n + ' 不是合法大整数');
    };
    var Z = ZK();
    var pk0 = { n: B(o.pk0.n, 'N0'), bits: o.pk0.bits }; pk0.n2 = pk0.n * pk0.n;
    var pk1 = { n: B(o.pk1.n, 'N1'), bits: o.pk1.bits }; pk1.n2 = pk1.n * pk1.n;
    var pf = {
      scheme: o.scheme, curve: o.curve || AFFS_CURVE,
      l: o.l, lp: o.lp, eps: o.eps, kappa: o.kappa,
      C: B(o.C, 'C'), D: B(o.D, 'D'), Y: B(o.Y, 'Y'),
      X: { x: B(o.X.x, 'X.x'), y: B(o.X.y, 'X.y') },
      root: Uint8Array.from(o.root),
      com: o.com.map(function (c) {
        return { A: B(c.A, 'A'), B: B(c.B, 'B'), R: { x: B(c.R.x, 'R.x'), y: B(c.R.y, 'R.y') } };
      }),
      resp: o.resp.map(function (r) {
        return { z: B(r.z, 'z'), zp: B(r.zp, 'z′'), w: B(r.w, 'w'), lam: B(r.lam, 'λ'), e: Number(r.e) };
      })
    };
    return { pf: pf, pk0: pk0, pk1: pk1 };
  }

  G0.GG18_AFFSTAR = {
    prove: affsProve, verify: affsVerify,
    toObj: affsToObj, parseObj: affsParseObj,
    challengeRoot: affsRoot, challenges: affsChallenges,
    CURVE: AFFS_CURVE, DEF: AFFS_DEF
  };

  if (typeof reg === 'function') {
    reg({
      id: 'gg18-affstarproof',
      name: 'GG18 Π^aff-g*（setup-less 仿射变换证明）',
      group: '分布式与门限密码',
      key: true, keyOptional: true,
      keyLabel: '秘密值 x,y（十进制整数，用英文逗号分隔，留空随机生成）',
      param: true, paramOptional: true,
      paramLabel: '参数：Paillier 位数,ℓ,ℓ′,ε,κ   例：512,256,256,384,64（默认 1024,256,256,384,64；κ 越大越安全但越慢）',
      info: 'CGGMP21（ePrint 2021/060）附录 A.5 Figure 27 的 Π^aff-g*：与 Π^aff-g 证明【同一个关系】D = C^x ⊕ Enc(y)，但改用 κ 轮【单比特】挑战且【不依赖 Ring-Pedersen 参数】（setup-less）。⚠ 与 Π^aff-g 最易混淆的一点：本证用【两把】Paillier 公钥——C、D 在 N0 下，Y 在 N1 下。⚠ 三个代数等式对超范围的作弊者同样成立，真正抓住他的【只有范围界】。⚠ 诚实方也有约 2^{-ε} 概率被范围界误拒，本实现对该轮做拒绝重采样（标准 ZK 做法，不影响零知识性）。⚠ 论文 Figure 27 是交互式协议，本实现用标准 Fiat–Shamir 变换改为非交互；论文未规定非交互版的哈希输入格式，故该部分属于实现选择。',
      enc: function (b, k, p, fmt) {
        var bits = AFFS_DEF.bits, l = AFFS_DEF.l, lp = AFFS_DEF.lp,
            eps = AFFS_DEF.eps, kappa = AFFS_DEF.kappa;
        if (p && String(p).trim()) {
          var m = /^\s*(\d+)\s*(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?$/
                  .exec(String(p).trim());
          if (!m) throw new Error('参数格式应为：位数,ℓ,ℓ′,ε,κ   例如 512,256,256,384,64');
          bits = parseInt(m[1], 10);
          if (m[2]) l = parseInt(m[2], 10);
          if (m[3]) lp = parseInt(m[3], 10);
          if (m[4]) eps = parseInt(m[4], 10);
          if (m[5]) kappa = parseInt(m[5], 10);
        }
        if (!(bits >= 512 && bits <= 2048)) throw new Error('Paillier 位数应在 512..2048');
        if (!(kappa >= 1 && kappa <= 256)) throw new Error('κ 应在 1..256');
        if (eps <= Math.max(l, lp)) throw new Error('ε 必须大于 ℓ 与 ℓ′');

        var Z = ZK();
        var x, y;
        if (k && String(k).trim()) {
          var ks = String(k).trim().split(',');
          if (ks.length !== 2) throw new Error('密钥格式应为：x,y   两个十进制整数，英文逗号分隔');
          x = Z.parseBig(ks[0].trim(), 'x');
          y = Z.parseBig(ks[1].trim(), 'y');
          if (x >= (1n << BigInt(l)) || x <= -(1n << BigInt(l)))
            throw new Error('|x| 必须小于 2^ℓ = 2^' + l);
          if (y >= (1n << BigInt(lp)) || y <= -(1n << BigInt(lp)))
            throw new Error('|y| 必须小于 2^ℓ′ = 2^' + lp);
        } else {
          x = Z.randSigned(l);
          y = Z.randSigned(lp);
        }
        /* Π^aff-g* 需要【两把】Paillier 公钥：N0 用于 C/D，N1 用于 Y */
        var pk0 = Z.paillier(bits);
        var pk1 = Z.paillier(bits);
        var m = Z.randSigned(l);              /* C 的明文，证明方不知道 */
        var C = Z.encP(pk0, m, Z.randUnit(pk0));
        var rho = Z.randUnit(pk0), mu = Z.randUnit(pk1);
        var pf = affsProve(x, y, rho, mu, pk0, pk1, C, l, lp, eps, kappa);
        return JSON.stringify(affsToObj(pf, pk0, pk1), null, 1);
      },
      dec: function (b, k, p, fmt) {
        var s = typeof b === 'string' ? b : new TextDecoder().decode(b);
        var o;
        try { o = JSON.parse(s); } catch (e) { throw new Error('证明不是合法 JSON：' + e.message); }
        if (!o.scheme || String(o.scheme).indexOf('aff-g*') < 0)
          throw new Error('这不是 Π^aff-g* 证明（scheme=' + o.scheme + '）');
        var pr = affsParseObj(o);
        var r = affsVerify(pr.pf, pr.pk0, pr.pk1);
        var L = [
          '══ GG18 Π^aff-g* 验证结果 ══',
          '参数：Paillier ' + pr.pk0.bits + ' 位（N0 / N1 各一把），ℓ=' + pr.pf.l +
            '，ℓ′=' + pr.pf.lp + '，ε=' + pr.pf.eps + '，κ=' + pr.pf.kappa +
            '，曲线 ' + (pr.pf.curve || AFFS_CURVE),
          '模式：setup-less（不依赖 Ring-Pedersen），κ 轮单比特挑战',
          '',
          '① 挑战自洽（Fiat–Shamir，κ 轮）  ：' + (r.checks.challenge ? '✓' : '✗'),
          '② 范围界 |z|≤2^{ℓ+ε}、|z′|≤2^{ℓ′+ε}：' + (r.checks.range ? '✓' : '✗') +
            (r.counts.range ? '（越界 ' + r.counts.range + ' 轮）' : ''),
          '③ 仿射等式 C^z(1+N0)^z′w^N0 == A·D^e：' + (r.checks.affine ? '✓' : '✗') +
            (r.counts.affine ? '（不符 ' + r.counts.affine + ' 轮）' : ''),
          '④ EC 等式 g^z == R·X^e               ：' + (r.checks.ec ? '✓' : '✗') +
            (r.counts.ec ? '（不符 ' + r.counts.ec + ' 轮）' : ''),
          '⑤ Y 等式 (1+N1)^z′λ^N1 == B·Y^e     ：' + (r.checks.encY ? '✓' : '✗') +
            (r.counts.encY ? '（不符 ' + r.counts.encY + ' 轮）' : ''),
          '',
          r.ok ? '结论：证明有效 —— D 确实是 C^x ⊕ Enc(y)（N0 下）、Y 是 y 在 N1 下的加密，'
                + '且 x、y 在范围内（二者均未泄露）'
               : '结论：证明无效 —— ' + r.why.slice(0, 5).join('；')
        ];
        return L.join('\n');
      }
    });
  }
})();
