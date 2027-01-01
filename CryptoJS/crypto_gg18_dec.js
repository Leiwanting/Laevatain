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

  var DEC_CURVE = 'k1';
  var DEC_DEF = { bits: 1024, l: 256, eps: 384 };

  function decSha512(bytes) {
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

  
  function fsPrefix(sid) { return sid ? 'sid|' + sid + '|' : ''; }
  function decChallenge(pk, rp, C, X, S, T, A, Gamma, l, eps, q, sid) {
    var h = fsPrefix(sid) + 'gg18-pi-dec|' + hx(pk.n) + '|' + hx(rp.N) + '|' + hx(rp.s) + '|' + hx(rp.t) + '|' +
      hx(C) + '|' + hx(X) + '|' + hx(S) + '|' + hx(T) + '|' + hx(A) + '|' + hx(Gamma) + '|' +
      l + '|' + eps;
    return digestToBig(decSha512(new TextEncoder().encode(h))) % (2n * q + 1n) - q;
  }

  function decBound(l, eps, q) {
    return (1n << BigInt(l + eps)) + q * (1n << BigInt(l));
  }

  function decProveRaw(y, rho, X, pk, rp, l, eps, sid) {
    var Z = ZK(), cv = curveOf(DEC_CURVE), q = cv.n;
    var Nh = rp.N, bound = decBound(l, eps, q);
    var C = Z.encP(pk, y, rho);
    var Xv = (X === null || X === undefined) ? ((y % q) + q) % q : ((X % q) + q) % q;

    var alpha, mu, nu, r, S, T, A, Gamma, e, z1, z2, W, guard = 0;
    do {
      alpha = Z.randSigned(l + eps);
      mu = Z.randSigned(l) * Nh;
      nu = Z.randSigned(l + eps) * Nh;
      r = Z.randUnit(pk);
      S = (Z.powS(rp.s, y, Nh) * Z.powS(rp.t, mu, Nh)) % Nh;
      T = (Z.powS(rp.s, alpha, Nh) * Z.powS(rp.t, nu, Nh)) % Nh;
      A = Z.encP(pk, alpha, r);
      Gamma = ((alpha % q) + q) % q;
      e = decChallenge(pk, rp, C, Xv, S, T, A, Gamma, l, eps, q, sid);
      z1 = alpha + e * y;
      z2 = nu + e * mu;
      W = (r * Z.powS(rho, e, pk.n)) % pk.n;
      guard++;
    } while ((z1 > bound || z1 < -bound) && guard < 8);

    if (z1 > bound || z1 < -bound) throw new Error('Π^dec 证明生成失败（Z1 越界，请重试）');

    return {
      C: C, X: Xv, S: S, T: T, A: A, Gamma: Gamma,
      e: e, z1: z1, z2: z2, W: W,
      l: l, eps: eps, bound: bound
    };
  }

  function decProve(y, rho, pk, rp, l, eps, sid) {
    return decProveRaw(y, rho, null, pk, rp, l, eps, sid);
  }

  
  function decVerify(pf, pk, rp, sid) {
    var Z = ZK(), cv = curveOf(DEC_CURVE), q = cv.n;
    var Nh = rp.N, N2 = pk.n2;
    var out = { ok: false, checks: {}, why: [] };

    
    var e2 = decChallenge(pk, rp, pf.C, pf.X, pf.S, pf.T, pf.A, pf.Gamma, pf.l, pf.eps, q, sid);
    out.checks.challenge = (e2 === pf.e);
    if (!out.checks.challenge) out.why.push('Fiat–Shamir 挑战不匹配');

    
    var bound = decBound(pf.l, pf.eps, q);
    out.checks.range = (pf.z1 <= bound && pf.z1 >= -bound);
    if (!out.checks.range) out.why.push('Z1 超出范围界 ±(2^{ℓ+ε}+q·2^ℓ)');

    
    var lhs3 = (Z.powS(rp.s, pf.z1, Nh) * Z.powS(rp.t, pf.z2, Nh)) % Nh;
    var rhs3 = (pf.T * Z.powS(pf.S, pf.e, Nh)) % Nh;
    out.checks.pedersen = (lhs3 === rhs3);
    if (!out.checks.pedersen) out.why.push('Ring-Pedersen 等式不成立');

    
    var lhs4 = (Z.powS(1n + pk.n, pf.z1, N2) * Z.powm(pf.W, pk.n, N2)) % N2;
    var rhs4 = (pf.A * Z.powS(pf.C, pf.e, N2)) % N2;
    out.checks.paillier = (lhs4 === rhs4);
    if (!out.checks.paillier) out.why.push('Paillier 同态等式不成立');

    var lhs5 = ((pf.z1 % q) + q) % q;
    var rhs5 = (((pf.e * pf.X + pf.Gamma) % q) + q) % q;
    out.checks.scalar = (lhs5 === rhs5);
    if (!out.checks.scalar) out.why.push('标量一致性不成立（X 不是 C 的解密值 mod q）');

    out.ok = out.checks.challenge && out.checks.range && out.checks.pedersen &&
             out.checks.paillier && out.checks.scalar;
    return out;
  }

  
  function decToObj(pf, pk, rp) {
    return {
      scheme: 'GG18/CGGMP21 Π^dec（同态解密正确性 / 解密值 == 公开标量）',
      params: {
        bits: pk.bits, l: pf.l, eps: pf.eps,
        curve: (G0.CURVES && G0.CURVES[DEC_CURVE]) ? G0.CURVES[DEC_CURVE].name : DEC_CURVE
      },
      N: pk.n.toString(), Nhat: rp.N.toString(), s: rp.s.toString(), t: rp.t.toString(),
      C: pf.C.toString(), X: pf.X.toString(),
      S: pf.S.toString(), T: pf.T.toString(), A: pf.A.toString(), Gamma: pf.Gamma.toString(),
      e: pf.e.toString(), z1: pf.z1.toString(), z2: pf.z2.toString(), W: pf.W.toString()
    };
  }

  function decParseObj(o) {
    var Z = ZK();
    function big(v, name) { return Z.parseBig(v, name); }
    var pk = { n: big(o.N, 'N'), bits: (o.params && o.params.bits) || 1024 };
    pk.n2 = pk.n * pk.n;
    var rp = { N: big(o.Nhat, 'Ñ'), s: big(o.s, 's'), t: big(o.t, 't'), bits: pk.bits };
    return {
      pk: pk, rp: rp,
      pf: {
        C: big(o.C, 'C'), X: big(o.X, 'X'),
        S: big(o.S, 'S'), T: big(o.T, 'T'), A: big(o.A, 'A'), Gamma: big(o.Gamma, 'Gamma'),
        e: big(o.e, 'e'), z1: big(o.z1, 'z1'), z2: big(o.z2, 'z2'), W: big(o.W, 'W'),
        l: (o.params && o.params.l) || 256,
        eps: (o.params && o.params.eps) || 384
      }
    };
  }

  G0.GG18_DEC = {
    prove: decProve, proveRaw: decProveRaw, verify: decVerify,
    toObj: decToObj, parseObj: decParseObj,
    challenge: decChallenge, bound: decBound,
    curve: (G0.CURVES && G0.CURVES[DEC_CURVE]) ? G0.CURVES[DEC_CURVE].name : DEC_CURVE
  };

  if (typeof reg === 'function') {
    reg({
      id: 'gg18-decproof',
      name: 'GG18 Π^dec（同态解密正确性 / 解密值 == 公开标量）',
      group: '分布式与门限密码',
      key: true, keyOptional: true,
      keyLabel: '明文 y（十进制整数，留空随机生成；要求 |y| < 2^ℓ）',
      param: true, paramOptional: true,
      paramLabel: '参数：Paillier 位数,ℓ,ε   例：1024,256,384（默认）；512 位更快但仅供演示',
      info: 'GG18 / CGGMP21 的 Π^dec：证明 Paillier 密文 C=Enc(y;ρ) 解密后对曲线阶取模的结果正是公开标量 X（即 X = y mod q），且不泄露 y 与 ρ。签名最后一步某方声明自己的解密份额时用它自证「解对了、没偷换」。五个量共用一个挑战：S=s^y·t^μ、T=s^α·t^ν、A=Enc(α;r)、Gamma=α mod q，响应 Z1=α+e·y、Z2=ν+e·μ、W=r·ρ^e；验证含 Ring-Pedersen 等式、Paillier 同态等式、范围界与标量一致性 Z1 ≡ e·X+Gamma (mod q)。⚠ 与 Π^log 的区别：公开值是【标量】而非 EC 点，等式落在 Z_q 上，因此无需点乘。⚠ Z1、Z2 都不取模，按 Schnorr 习惯对 Z1 取 mod q 会让两条等式一起崩。',
      enc: function (b, k, p, fmt) {
        var bits = DEC_DEF.bits, l = DEC_DEF.l, eps = DEC_DEF.eps;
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

        var cv = curveOf(DEC_CURVE), Z = ZK();
        var y;
        if (k && String(k).trim()) {
          y = Z.parseBig(String(k).trim(), '明文 y');
          if (y >= (1n << BigInt(l)) || y <= -(1n << BigInt(l)))
            throw new Error('明文 |y| 必须小于 2^ℓ = 2^' + l + '，当前值超范围（诚实方不会这样）');
        } else {
          y = Z.randBits(l);
        }
        var pk = Z.paillier(bits);
        var rp = Z.ringPedersen(bits);
        var rho = Z.randUnit(pk);
        var pf = decProve(y, rho, pk, rp, l, eps);
        

        return JSON.stringify(decToObj(pf, pk, rp), null, 2);
      },
      dec: function (b, k, p, fmt) {
        var s = typeof b === 'string' ? b : new TextDecoder().decode(b);
        var o;
        try { o = JSON.parse(s); } catch (e) { throw new Error('证明不是合法 JSON：' + e.message); }
        if (o.scheme && o.scheme.indexOf('Π^dec') < 0)
          throw new Error('这不是 Π^dec 证明（scheme=' + o.scheme + '）');
        var pr = decParseObj(o);
        var r = decVerify(pr.pf, pr.pk, pr.rp);
        var lines = [
          '══ GG18 Π^dec 验证结果 ══',
          '参数：Paillier ' + pr.pk.bits + ' 位，ℓ=' + pr.pf.l + '，ε=' + pr.pf.eps + '，曲线 ' + DEC_CURVE,
          '公开标量 X = ' + pr.pf.X.toString(),
          '',
          '挑战自洽（Fiat–Shamir）：' + (r.checks.challenge ? '✓' : '✗'),
          '范围界 |Z1| ≤ 2^{ℓ+ε}+q·2^ℓ：' + (r.checks.range ? '✓' : '✗'),
          'Ring-Pedersen s^Z1·t^Z2 == T·S^e：' + (r.checks.pedersen ? '✓' : '✗'),
          'Paillier 同态 (1+N)^Z1·W^N == A·C^e：' + (r.checks.paillier ? '✓' : '✗'),
          '标量一致性 Z1 ≡ e·X + Gamma (mod q)：' + (r.checks.scalar ? '✓' : '✗'),
          '',
          r.ok ? '结论：证明有效 —— X 确实是 C 解密后对 q 取模的结果（y 与 ρ 未泄露）'
               : '结论：证明无效 —— ' + r.why.join('；')
        ];
        return lines.join('\n');
      }
    });
  }
})();
