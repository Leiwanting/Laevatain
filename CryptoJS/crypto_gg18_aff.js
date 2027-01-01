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

  var AFF_CURVE = 'k1';
  var AFF_DEF = { bits: 1024, l: 256, lp: 256, eps: 384 };

  function affSha512(bytes) {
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

  
  function fsPrefix(sid) { return sid ? 'sid|' + sid + '|' : ''; }
  function affChallenge(pk, rp, C, D, Y, X, A, Ay, Bx, By, E, S, R, l, lp, eps, sid) {
    var h = fsPrefix(sid) + 'gg18-pi-aff|' + hex(pk.n) + '|' + hex(rp.N) + '|' + hex(rp.s) + '|' + hex(rp.t) + '|' +
      hex(C) + '|' + hex(D) + '|' + hex(Y) + '|' +
      hex(X.x) + '|' + hex(X.y) + '|' +
      hex(A) + '|' + hex(Ay) + '|' + hex(Bx) + '|' + hex(By) + '|' +
      hex(E) + '|' + hex(S) + '|' +
      hex(R.x) + '|' + hex(R.y) + '|' + l + '|' + lp + '|' + eps;
    var bytes = new TextEncoder().encode(h);
    var cv = curveOf(AFF_CURVE);
    return digestToBig(affSha512(bytes)) % (2n * cv.n + 1n) - cv.n;
  }

  function affProve(x, y, rho, rhoY, pk, rp, C, l, lp, eps, sid) {
    var Z = ZK(), cv = curveOf(AFF_CURVE), q = cv.n;
    var Gp = { x: cv.gx, y: cv.gy };
    var N = pk.n, N2 = pk.n2, Nh = rp.N;

    var X = cv.mul(((x % q) + q) % q, Gp);
    if (!X) throw new Error('EC 点乘失败（X）');
    var Y = (Z.powS(1n + N, y, N2) * Z.powm(rhoY, N, N2)) % N2;
    var D = (Z.powS(C, x, N2) * Z.powS(1n + N, y, N2) * Z.powm(rho, N, N2)) % N2;

    var B1 = (1n << BigInt(l + eps)) + q * (1n << BigInt(l));
    var B2 = (1n << BigInt(lp + eps)) + q * (1n << BigInt(lp));

    var alpha, beta, r, rY, mu, gamma, nu, delta;
    var A, Ay, Bx, By, E, S, R, e, z1, z2, z3, z4, w, wY, guard = 0;

    do {
      alpha = Z.randSigned(l + eps);
      beta = Z.randSigned(lp + eps);
      r = Z.randUnit(pk);
      rY = Z.randUnit(pk);
      

      mu = Z.randSigned(l) * Nh;
      gamma = Z.randSigned(l + eps) * Nh;
      nu = Z.randSigned(lp) * Nh;
      delta = Z.randSigned(lp + eps) * Nh;

      A = (Z.powS(C, alpha, N2) * Z.powS(1n + N, beta, N2) * Z.powm(r, N, N2)) % N2;
      Ay = (Z.powS(1n + N, beta, N2) * Z.powm(rY, N, N2)) % N2;
      Bx = (Z.powS(rp.s, alpha, Nh) * Z.powS(rp.t, gamma, Nh)) % Nh;
      By = (Z.powS(rp.s, beta, Nh) * Z.powS(rp.t, delta, Nh)) % Nh;
      E = (Z.powS(rp.s, x, Nh) * Z.powS(rp.t, mu, Nh)) % Nh;
      S = (Z.powS(rp.s, y, Nh) * Z.powS(rp.t, nu, Nh)) % Nh;
      R = cv.mul(((alpha % q) + q) % q, Gp);
      if (!R) throw new Error('EC 点乘失败（R）');

      e = affChallenge(pk, rp, C, D, Y, X, A, Ay, Bx, By, E, S, R, l, lp, eps, sid);
      z1 = alpha + e * x;
      z2 = beta + e * y;
      z3 = gamma + e * mu;
      z4 = delta + e * nu;
      w = (r * Z.powS(rho, e, N)) % N;
      wY = (rY * Z.powS(rhoY, e, N)) % N;
      guard++;
    } while (((z1 > B1 || z1 < -B1) || (z2 > B2 || z2 < -B2)) && guard < 8);

    if ((z1 > B1 || z1 < -B1) || (z2 > B2 || z2 < -B2))
      throw new Error('Π^aff 证明生成失败（z 越界，请重试）');

    return {
      C: C, D: D, Y: Y, X: X,
      A: A, Ay: Ay, Bx: Bx, By: By, E: E, S: S, R: R,
      e: e, z1: z1, z2: z2, z3: z3, z4: z4, w: w, wY: wY,
      l: l, lp: lp, eps: eps
    };
  }

  
  function affVerify(pf, pk, rp, sid) {
    var Z = ZK(), cv = curveOf(AFF_CURVE), q = cv.n;
    var Gp = { x: cv.gx, y: cv.gy };
    var N = pk.n, N2 = pk.n2, Nh = rp.N;
    var out = { ok: false, checks: {}, why: [] };

    
    var e2 = affChallenge(pk, rp, pf.C, pf.D, pf.Y, pf.X, pf.A, pf.Ay, pf.Bx, pf.By,
      pf.E, pf.S, pf.R, pf.l, pf.lp, pf.eps, sid);
    out.checks.challenge = (e2 === pf.e);
    if (!out.checks.challenge) out.why.push('Fiat–Shamir 挑战不匹配');

    
    var B1 = (1n << BigInt(pf.l + pf.eps)) + q * (1n << BigInt(pf.l));
    var B2 = (1n << BigInt(pf.lp + pf.eps)) + q * (1n << BigInt(pf.lp));
    out.checks.rangeX = (pf.z1 <= B1 && pf.z1 >= -B1);
    out.checks.rangeY = (pf.z2 <= B2 && pf.z2 >= -B2);
    if (!out.checks.rangeX) out.why.push('z1 超界 —— x 很可能不在承诺范围内');
    if (!out.checks.rangeY) out.why.push('z2 超界 —— y 很可能不在承诺范围内');

    
    var Le = cv.mul(((pf.z1 % q) + q) % q, Gp);
    var Re = cv.mul(((pf.e % q) + q) % q, pf.X);
    var Re2 = cv.add(pf.R, Re);
    out.checks.ec = !!(Le && Re2 && Le.x === Re2.x && Le.y === Re2.y);
    if (!out.checks.ec) out.why.push('EC 等式不成立（X 与 z1 用的不是同一个 x）');

    
    var l4 = (Z.powS(pf.C, pf.z1, N2) * Z.powS(1n + N, pf.z2, N2) * Z.powm(pf.w, N, N2)) % N2;
    var r4 = (pf.A * Z.powS(pf.D, pf.e, N2)) % N2;
    out.checks.affine = (l4 === r4);
    if (!out.checks.affine) out.why.push('仿射等式不成立（D 不是 C^x ⊕ Enc(y)）');

    
    var l5 = (Z.powS(1n + N, pf.z2, N2) * Z.powm(pf.wY, N, N2)) % N2;
    var r5 = (pf.Ay * Z.powS(pf.Y, pf.e, N2)) % N2;
    out.checks.encY = (l5 === r5);
    if (!out.checks.encY) out.why.push('Y 等式不成立（Y 里的 y 与 D 里的不是同一个）');

    
    var l6 = (Z.powS(rp.s, pf.z1, Nh) * Z.powS(rp.t, pf.z3, Nh)) % Nh;
    var r6 = (pf.Bx * Z.powS(pf.E, pf.e, Nh)) % Nh;
    out.checks.pedX = (l6 === r6);
    if (!out.checks.pedX) out.why.push('Ring-Pedersen 等式（x 侧）不成立');

    
    var l7 = (Z.powS(rp.s, pf.z2, Nh) * Z.powS(rp.t, pf.z4, Nh)) % Nh;
    var r7 = (pf.By * Z.powS(pf.S, pf.e, Nh)) % Nh;
    out.checks.pedY = (l7 === r7);
    if (!out.checks.pedY) out.why.push('Ring-Pedersen 等式（y 侧）不成立');

    out.ok = out.checks.challenge && out.checks.rangeX && out.checks.rangeY &&
      out.checks.ec && out.checks.affine && out.checks.encY &&
      out.checks.pedX && out.checks.pedY;
    return out;
  }

  function affToObj(pf, pk, rp) {
    return {
      scheme: 'GG18/CGGMP21 Π^aff-g（仿射变换证明）',
      params: {
        bits: pk.bits, l: pf.l, lp: pf.lp, eps: pf.eps,
        curve: (G0.CURVES && G0.CURVES[AFF_CURVE]) ? G0.CURVES[AFF_CURVE].name : AFF_CURVE
      },
      N: pk.n.toString(),
      Nhat: rp.N.toString(), s: rp.s.toString(), t: rp.t.toString(),
      C: pf.C.toString(),
      D: pf.D.toString(),
      Y: pf.Y.toString(),
      X: { x: pf.X.x.toString(), y: pf.X.y.toString() },
      A: pf.A.toString(), Ay: pf.Ay.toString(),
      Bx: pf.Bx.toString(), By: pf.By.toString(),
      E: pf.E.toString(), S: pf.S.toString(),
      R: { x: pf.R.x.toString(), y: pf.R.y.toString() },
      e: pf.e.toString(),
      z1: pf.z1.toString(), z2: pf.z2.toString(),
      z3: pf.z3.toString(), z4: pf.z4.toString(),
      w: pf.w.toString(), wY: pf.wY.toString()
    };
  }

  function affParseObj(o) {
    var Z = ZK(), cv = curveOf(AFF_CURVE);
    var bits = (o.params && o.params.bits) || 1024;
    var pk = { n: Z.parseBig(o.N, 'N'), bits: bits };
    pk.n2 = pk.n * pk.n;
    var rp = {
      N: Z.parseBig(o.Nhat, 'Ñ'),
      s: Z.parseBig(o.s, 's'),
      t: Z.parseBig(o.t, 't')
    };
    var pf = {
      C: Z.parseBig(o.C, 'C'),
      D: Z.parseBig(o.D, 'D'),
      Y: Z.parseBig(o.Y, 'Y'),
      X: { x: Z.parseBig(o.X.x, 'X.x'), y: Z.parseBig(o.X.y, 'X.y') },
      A: Z.parseBig(o.A, 'A'), Ay: Z.parseBig(o.Ay, 'Ay'),
      Bx: Z.parseBig(o.Bx, 'Bx'), By: Z.parseBig(o.By, 'By'),
      E: Z.parseBig(o.E, 'E'), S: Z.parseBig(o.S, 'S'),
      R: { x: Z.parseBig(o.R.x, 'R.x'), y: Z.parseBig(o.R.y, 'R.y') },
      e: Z.parseBig(o.e, 'e'),
      z1: Z.parseBig(o.z1, 'z1'), z2: Z.parseBig(o.z2, 'z2'),
      z3: Z.parseBig(o.z3, 'z3'), z4: Z.parseBig(o.z4, 'z4'),
      w: Z.parseBig(o.w, 'w'), wY: Z.parseBig(o.wY, 'wY'),
      l: (o.params && o.params.l) || 256,
      lp: (o.params && o.params.lp) || 256,
      eps: (o.params && o.params.eps) || 384
    };
    return { pk: pk, rp: rp, pf: pf };
  }

  G0.GG18_AFF = {
    prove: affProve, verify: affVerify,
    toObj: affToObj, parseObj: affParseObj,
    challenge: affChallenge,
    curve: (G0.CURVES && G0.CURVES[AFF_CURVE]) ? G0.CURVES[AFF_CURVE].name : AFF_CURVE
  };

  if (typeof reg === 'function') {
    reg({
      id: 'gg18-affproof',
      name: 'GG18 Π^aff-g（仿射变换证明）',
      group: '分布式与门限密码',
      key: true, keyOptional: true,
      keyLabel: '秘密值 x,y（十进制整数，用英文逗号分隔，留空随机生成）',
      param: true, paramOptional: true,
      paramLabel: '参数：Paillier 位数,ℓ,ℓ′,ε   例：1024,256,256,384（默认）；512 位更快但仅供演示',
      info: 'GG18 / CGGMP21 的 Π^aff-g：证明对输入密文 C 做的仿射变换 D = C^x ⊕ Enc(y) 确实是用【同一个 x】和【同一个 y】完成的，且不泄露二者；同时证明 |x|、|y| 落在承诺范围内。七个检查项：挑战自洽、两个范围界、EC 等式 g^z1 == R·X^e、仿射等式 C^z1·(1+N)^z2·w^N == A·D^e、Y 等式、以及两侧 Ring-Pedersen 等式。⚠ 五个代数等式对超范围的作弊者同样成立，真正抓住他的【只有范围界】。⚠ 范围界实际保证的是 |x| ≲ 2^{ℓ+ε}/q，而非精确 ±2^ℓ；ℓ=256、ε=384 时约为 2^640，远小于 1024 位的 N，足以杜绝 MtA 里的 mod N 静默回绕——这才是它的真实用途。',
      enc: function (b, k, p, fmt) {
        var bits = AFF_DEF.bits, l = AFF_DEF.l, lp = AFF_DEF.lp, eps = AFF_DEF.eps;
        if (p && String(p).trim()) {
          var m = /^\s*(\d+)\s*(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?(?:,\s*(\d+)\s*)?$/.exec(String(p).trim());
          if (!m) throw new Error('参数格式应为：位数,ℓ,ℓ′,ε   例如 1024,256,256,384');
          bits = parseInt(m[1], 10);
          if (m[2]) l = parseInt(m[2], 10);
          if (m[3]) lp = parseInt(m[3], 10);
          if (m[4]) eps = parseInt(m[4], 10);
        }
        if (bits < 512) throw new Error('Paillier 位数至少 512（512 仅供演示，生产请用 1024 以上）');
        if (bits > 2048) throw new Error('Paillier 位数过大（上限 2048）');
        if (eps <= Math.max(l, lp, 256)) throw new Error('ε 必须大于 ℓ、ℓ′ 与 256，否则诚实方被拒概率不可忽略');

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
        var pk = Z.paillier(bits);
        var rp = Z.ringPedersen(bits);
        
        var m = Z.randSigned(l);
        var rhoC = Z.randUnit(pk);
        var C = Z.encP(pk, m, rhoC);
        var rho = Z.randUnit(pk), rhoY = Z.randUnit(pk);
        var pf = affProve(x, y, rho, rhoY, pk, rp, C, l, lp, eps);
        return JSON.stringify(affToObj(pf, pk, rp), null, 1);
      },
      dec: function (b, k, p, fmt) {
        var s = typeof b === 'string' ? b : new TextDecoder().decode(b);
        var o;
        try { o = JSON.parse(s); } catch (e) { throw new Error('证明不是合法 JSON：' + e.message); }
        if (o.scheme && o.scheme.indexOf('Π^aff') < 0)
          throw new Error('这不是 Π^aff-g 证明（scheme=' + o.scheme + '）');
        var pr = affParseObj(o);
        var r = affVerify(pr.pf, pr.pk, pr.rp);
        var L = [
          '══ GG18 Π^aff-g 验证结果 ══',
          '参数：Paillier ' + pr.pk.bits + ' 位，ℓ=' + pr.pf.l + '，ℓ′=' + pr.pf.lp +
            '，ε=' + pr.pf.eps + '，曲线 ' + AFF_CURVE,
          '',
          '① 挑战自洽（Fiat–Shamir）      ：' + (r.checks.challenge ? '✓' : '✗'),
          '② 范围界 |z1| ≤ 2^{ℓ+ε}+q·2^ℓ  ：' + (r.checks.rangeX ? '✓' : '✗'),
          '③ 范围界 |z2| ≤ 2^{ℓ′+ε}+q·2^ℓ′：' + (r.checks.rangeY ? '✓' : '✗'),
          '④ EC 等式 g^z1 == R·X^e         ：' + (r.checks.ec ? '✓' : '✗'),
          '⑤ 仿射等式 C^z1·(1+N)^z2·w^N == A·D^e：' + (r.checks.affine ? '✓' : '✗'),
          '⑥ Y 等式 (1+N)^z2·wY^N == Ay·Y^e ：' + (r.checks.encY ? '✓' : '✗'),
          '⑦ Pedersen（x 侧）s^z1·t^z3 == Bx·E^e：' + (r.checks.pedX ? '✓' : '✗'),
          '⑧ Pedersen（y 侧）s^z2·t^z4 == By·S^e：' + (r.checks.pedY ? '✓' : '✗'),
          '',
          r.ok ? '结论：证明有效 —— D 确实是 C^x ⊕ Enc(y)，且 x、y 在范围内（二者均未泄露）'
               : '结论：证明无效 —— ' + r.why.join('；')
        ];
        return L.join('\n');
      }
    });
  }
})();
