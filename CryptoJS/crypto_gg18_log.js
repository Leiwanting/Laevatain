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
 * GG18 / CGGMP21 零知识证明套件（二）：Π^log
 *   —— 「EC 离散对数 == Paillier 明文」相等性证明
 * ------------------------------------------------------------
 * 证明目标：给定 Paillier 密文 c = Enc(x; ρ) 与 EC 点 Q = g^x，
 *   证明【两者的 x 是同一个】，且不泄露 x。
 *   这是 GG18/CGGMP21 里把 Paillier 密文与 EC 群元素绑在一起的那一道，
 *   MtA 正确性依赖它（缺了它，c 里加密的可以是任意值）。
 *
 * 结构：标准 Chaum–Pedersen（两条等式同一挑战）
 *   A = Enc(α; τ)          R = g^α
 *   e = H(...)             z = α + e·x（完整整数，不取模）
 *                          w = τ · ρ^e mod N
 *   验证：(1+N)^z·w^N == A·c^e mod N²   且   g^z == R·Q^e
 *
 * ⚠ 关键坑（与套件（一）Π^enc 同源，本项目第 11 次栽在「凭记忆写参数」）：
 *   z 同时用于【Paillier 明文】（周期 N）和【EC 标量】（周期 q）。
 *   若按纯 Schnorr 的习惯把 z 取 mod q，两条等式【都会崩】：
 *     · (1+N)^z 里明文周期是 N，z 与真实 α+e·x 相差 q 的倍数时不成立
 *     · 诚实 prover 会莫名其妙失败，且不报有意义的错
 *   所以 α 取 ±2^{ℓ+ε}、e 取 ±q、z = α + e·x 用【完整整数】。
 *
 * ⚠ 范围界不能省：z 若不设界，任何人都能任选 z 反解出 w 使等式成立，
 *   证明退化为「我知道某个 z」而不是「我知道 x」。界是 ±(2^{ℓ+ε} + q·2^ℓ)，
 *   诚实 prover 必然落在界内（|α|≤2^{ℓ+ε}, |e|≤q, |x|<2^ℓ）。
 *
 * ⚠ 负指数：e 可为负，ρ^e 必须先 modinv 再算，不能直接取绝对值。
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

  var LOG_CURVE = 'k1';
  var LOG_DEF = { bits: 1024, l: 256, eps: 384 };

  /* ---- 同步 SHA-512（与套件（一）同源）---- */
  function logSha512(bytes) {
    if (typeof sha512Digest === 'function') return sha512Digest(bytes);
    if (typeof GG18_SHA512_SYNC === 'function') return GG18_SHA512_SYNC(bytes);
    throw new Error('缺少同步 SHA-512 实现');
  }
  function digestToBig(d) {
    var v = 0n;
    for (var i = 0; i < d.length; i++) v = (v << 8n) | BigInt(d[i]);
    return v;
  }

  /* ---- Fiat–Shamir 挑战：e ∈ [-q, q]，有符号 ---- */
  function logChallenge(n, c, Q, A, R, l, eps, q) {
    var h = 'gg18-pi-log|' + n.toString(16) + '|' + c.toString(16) + '|' +
      Q.x.toString(16) + '|' + Q.y.toString(16) + '|' +
      A.toString(16) + '|' + R.x.toString(16) + '|' + R.y.toString(16) + '|' +
      l + '|' + eps;
    var bytes = new TextEncoder().encode(h);
    return digestToBig(logSha512(bytes)) % (2n * q + 1n) - q;
  }

  function logRandScalar(q) {
    /* α ∈ [1, q) —— 与 Π^enc 一致，避免零值退化 */
    var v;
    do { v = ZK().randBits(q.toString(2).length) % q; } while (v === 0n);
    return v;
  }

  /* ---- 证明 ---- */
  /* x: 秘密（< 2^ℓ）；rho: Paillier 随机因子；pk: {n,n2,bits} */
  function logProve(x, rho, pk, l, eps) {
    var Z = ZK(), cv = curveOf(LOG_CURVE), q = cv.n;
    var Gp = { x: cv.gx, y: cv.gy };
    var c = Z.encP(pk, x, rho);
    var Q = cv.mul(((x % q) + q) % q, Gp);
    if (!Q) throw new Error('EC 点乘失败（Q）');

    var bound = (1n << BigInt(l + eps)) + q * (1n << BigInt(l));

    var alpha, tau, A, R, e, z, w, guard = 0;
    do {
      alpha = logRandScalar(q);
      tau = Z.randUnit(pk);
      A = Z.encP(pk, alpha, tau);
      R = cv.mul(alpha, Gp);
      if (!R) throw new Error('EC 点乘失败（R）');
      e = logChallenge(pk.n, c, Q, A, R, l, eps, q);
      z = alpha + e * x;
      w = (tau * Z.powS(rho, e, pk.n)) % pk.n;
      guard++;
      /* 诚实 prover 落在界内的概率 1 − q/2^ε；越界则重采 */
    } while ((z > bound || z < -bound) && guard < 8);

    if (z > bound || z < -bound) throw new Error('Π^log 证明生成失败（z 越界，请重试）');

    return { c: c, Q: Q, A: A, R: R, e: e, z: z, w: w, bound: bound, l: l, eps: eps };
  }

  /* ---- 验证 ---- */
  function logVerify(pf, pk) {
    var Z = ZK(), cv = curveOf(LOG_CURVE), q = cv.n;
    var Gp = { x: cv.gx, y: cv.gy };
    var out = { ok: false, checks: {}, why: [] };

    /* 1. 挑战必须可复现（Fiat–Shamir 自洽） */
    var e2 = logChallenge(pk.n, pf.c, pf.Q, pf.A, pf.R, pf.l, pf.eps, q);
    out.checks.challenge = (e2 === pf.e);
    if (!out.checks.challenge) out.why.push('Fiat–Shamir 挑战不匹配');

    /* 2. 范围界 */
    var bound = (1n << BigInt(pf.l + pf.eps)) + q * (1n << BigInt(pf.l));
    out.checks.range = (pf.z <= bound && pf.z >= -bound);
    if (!out.checks.range) out.why.push('z 超出范围界 ±(2^{ℓ+ε} + q·2^ℓ)');

    /* 3. Paillier 等式：(1+N)^z · w^N == A · c^e mod N² */
    var lhs = (Z.powS(1n + pk.n, pf.z, pk.n2) * Z.powm(pf.w, pk.n, pk.n2)) % pk.n2;
    var rhs = (pf.A * Z.powS(pf.c, pf.e, pk.n2)) % pk.n2;
    out.checks.paillier = (lhs === rhs);
    if (!out.checks.paillier) out.why.push('Paillier 等式不成立');

    /* 4. EC 等式：g^z == R · Q^e */
    var L = cv.mul(((pf.z % q) + q) % q, Gp);
    var R2 = cv.mul(((pf.e % q) + q) % q, pf.Q);
    var RR = cv.add(pf.R, R2);
    out.checks.ec = !!(L && RR && L.x === RR.x && L.y === RR.y);
    if (!out.checks.ec) out.why.push('EC 等式不成立（离散对数与明文不是同一个 x）');

    out.ok = out.checks.challenge && out.checks.range &&
             out.checks.paillier && out.checks.ec;
    return out;
  }

  function logToObj(pf, pk) {
    return {
      scheme: 'GG18/CGGMP21 Π^log（EC 离散对数 == Paillier 明文）',
      params: { bits: pk.bits, l: pf.l, eps: pf.eps, curve: (G0.CURVES && G0.CURVES[LOG_CURVE]) ? G0.CURVES[LOG_CURVE].name : LOG_CURVE },
      N: pk.n.toString(),
      c: pf.c.toString(),
      Q: { x: pf.Q.x.toString(), y: pf.Q.y.toString() },
      A: pf.A.toString(),
      R: { x: pf.R.x.toString(), y: pf.R.y.toString() },
      e: pf.e.toString(),
      z: pf.z.toString(),
      w: pf.w.toString()
    };
  }

  function logParseObj(o) {
    var cv = curveOf(LOG_CURVE);
    var Z = ZK();
    var pk = { n: Z.parseBig(o.N, 'N'), bits: (o.params && o.params.bits) || 1024 };
    pk.n2 = pk.n * pk.n;
    return {
      pk: pk,
      pf: {
        c: Z.parseBig(o.c, 'c'),
        Q: { x: Z.parseBig(o.Q.x, 'Q.x'), y: Z.parseBig(o.Q.y, 'Q.y') },
        A: Z.parseBig(o.A, 'A'),
        R: { x: Z.parseBig(o.R.x, 'R.x'), y: Z.parseBig(o.R.y, 'R.y') },
        e: Z.parseBig(o.e, 'e'),
        z: Z.parseBig(o.z, 'z'),
        w: Z.parseBig(o.w, 'w'),
        l: (o.params && o.params.l) || 256,
        eps: (o.params && o.params.eps) || 384
      }
    };
  }

  G0.GG18_LOG = {
    prove: logProve, verify: logVerify,
    toObj: logToObj, parseObj: logParseObj,
    challenge: logChallenge, curve: (G0.CURVES && G0.CURVES[LOG_CURVE]) ? G0.CURVES[LOG_CURVE].name : LOG_CURVE
  };

  if (typeof reg === 'function') {
    reg({
      id: 'gg18-logproof',
      name: 'GG18 Π^log（离散对数与 Paillier 明文相等）',
      group: '分布式与门限密码',
      key: true, keyOptional: true,
      keyLabel: '秘密值 x（十进制整数，留空随机生成；要求 |x| < 2^ℓ）',
      param: true, paramOptional: true,
      paramLabel: '参数：Paillier 位数,ℓ,ε   例：1024,256,384（默认）；512 位更快但仅供演示',
      info: 'GG18 / CGGMP21 的 Π^log：证明 Paillier 密文 c=Enc(x;ρ) 与 EC 点 Q=g^x 用的是【同一个 x】，且不泄露 x。结构为标准 Chaum–Pedersen（两条等式共用同一挑战）：(1+N)^z·w^N == A·c^e 且 g^z == R·Q^e。MtA 的正确性依赖它——缺了这道，c 里加密的可以是任意值，与 Q 对不上也无人发现。⚠ z 同时用于 Paillier 明文（周期 N）与 EC 标量（周期 q），【不能】按纯 Schnorr 习惯取 mod q，否则两条等式都崩。',
      enc: function (b, k, p, fmt) {
        var bits = LOG_DEF.bits, l = LOG_DEF.l, eps = LOG_DEF.eps;
        if (p && String(p).trim()) {
          var m = /^\s*(\d+)\s*(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?$/.exec(String(p).trim());
          if (!m) throw new Error('参数格式应为：位数,ℓ,ε   例如 1024,256,384');
          bits = parseInt(m[1], 10);
          if (m[2]) l = parseInt(m[2], 10);
          if (m[3]) eps = parseInt(m[3], 10);
        }
        if (bits < 512) throw new Error('Paillier 位数至少 512（512 仅供演示，生产请用 1024 以上）');
        if (bits > 2048) throw new Error('Paillier 位数过大（上限 2048）');
        if (eps <= Math.max(l, 256)) throw new Error('ε 必须大于 ℓ 与 256，否则诚实方被拒概率不可忽略');

        var cv = curveOf(LOG_CURVE), q = cv.n, Z = ZK();
        var x;
        if (k && String(k).trim()) {
          x = Z.parseBig(String(k).trim(), '秘密值 x');
          if (x >= (1n << BigInt(l)) || x <= -(1n << BigInt(l)))
            throw new Error('秘密值 |x| 必须小于 2^ℓ = 2^' + l);
        } else {
          x = Z.randBits(l);
        }
        var pk = Z.paillier(bits);
        var rho = Z.randUnit(pk);
        var pf = logProve(x, rho, pk, l, eps);
        return JSON.stringify(logToObj(pf, pk), null, 2);
      },
      dec: function (b, k, p, fmt) {
        var Z = ZK();
        var s = typeof b === 'string' ? b : new TextDecoder().decode(b);
        var o;
        try { o = JSON.parse(s); } catch (e) { throw new Error('证明不是合法 JSON：' + e.message); }
        if (o.scheme && o.scheme.indexOf('Π^log') < 0)
          throw new Error('这不是 Π^log 证明（scheme=' + o.scheme + '）');
        var pr = logParseObj(o);
        var r = logVerify(pr.pf, pr.pk);
        var lines = [
          '══ GG18 Π^log 验证结果 ══',
          '参数：Paillier ' + pr.pk.bits + ' 位，ℓ=' + pr.pf.l + '，ε=' + pr.pf.eps + '，曲线 ' + LOG_CURVE,
          '',
          '挑战自洽（Fiat–Shamir）：' + (r.checks.challenge ? '✓' : '✗'),
          '范围界 |z| ≤ 2^{ℓ+ε}+q·2^ℓ：' + (r.checks.range ? '✓' : '✗'),
          'Paillier 等式 (1+N)^z·w^N == A·c^e：' + (r.checks.paillier ? '✓' : '✗'),
          'EC 等式 g^z == R·Q^e：' + (r.checks.ec ? '✓' : '✗'),
          '',
          r.ok ? '结论：证明有效 —— c 与 Q 用的是同一个 x（x 未被泄露）'
               : '结论：证明无效 —— ' + r.why.join('；')
        ];
        return lines.join('\n');
      }
    });
  }
})();
