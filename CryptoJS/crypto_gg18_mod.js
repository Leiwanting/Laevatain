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

  var MOD_DEF = { bits: 1024, rounds: 80 };

  function modSha512(bytes) {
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

  
  function jacobi(a, n) {
    if (n <= 0n || (n & 1n) === 0n) throw new Error('Jacobi 的模数必须是正奇数');
    a = ((a % n) + n) % n;
    var result = 1n;
    while (a !== 0n) {
      while ((a & 1n) === 0n) { a >>= 1n; var r = n & 7n; if (r === 3n || r === 5n) result = -result; }
      var t = a; a = n; n = t;                       
      if ((a & 3n) === 3n && (n & 3n) === 3n) result = -result;
      a = a % n;
    }
    return n === 1n ? result : 0n;
  }

  
  function genBlumPrime(bits) {
    for (var t = 0; t < 8000; t++) {
      
      var c = ZK().randBits(bits) | (1n << BigInt(bits - 1)) | 3n;
      if (ZK().isPrime(c, 12)) return c;
    }
    throw new Error('Blum 素数生成失败（已尝试 8000 次）');
  }
  function genBlumModulus(bits) {
    var h = bits >> 1, p, q;
    do { p = genBlumPrime(h); q = genBlumPrime(h); } while (p === q);
    return { n: p * q, p: p, q: q, phi: (p - 1n) * (q - 1n) };
  }

  
  function fourthRootExponent(phi) {
    var e = (phi + 4n) / 8n;
    return (e * e) % phi;
  }

  
  function fsPrefix(sid) { return sid ? 'sid|' + sid + '|' : ''; }
  function modChallenge(N, W, rounds, sid) {
    var ys = [];
    for (var i = 0; i < rounds; i++) {
      var h = fsPrefix(sid) + 'gg18-pi-mod|' + hx(N) + '|' + hx(W) + '|' + i;
      ys.push(digestToBig(modSha512(new TextEncoder().encode(h))) % N);
    }
    return ys;
  }

  
  function sampleQNR(N) {
    for (var t = 0; t < 4000; t++) {
      var w = 2n + ZK().randBits(N.toString(2).length);
      if (w >= N) continue;
      if (ZK().gcd(w, N) !== 1n) continue;
      if (jacobi(w, N) === -1n) return w;
    }
    throw new Error('二次非剩余采样失败（N 可能不是两个不同奇素数的乘积）');
  }

  
  function isQRmodPQ(y, pHalf, qHalf, p, q) {
    return (ZK().powm(y, pHalf, p) === 1n) && (ZK().powm(y, qHalf, q) === 1n);
  }

  function makeQuadraticResidue(y, W, pHalf, qHalf, N, p, q) {
    var out = ((y % N) + N) % N;
    if (isQRmodPQ(out, pHalf, qHalf, p, q)) return { a: false, b: false, yp: out };
    out = (N - out) % N;
    if (isQRmodPQ(out, pHalf, qHalf, p, q)) return { a: true, b: false, yp: out };
    out = (out * W) % N;
    if (isQRmodPQ(out, pHalf, qHalf, p, q)) return { a: true, b: true, yp: out };
    out = (N - out) % N;
    return { a: false, b: true, yp: out };
  }

  
  function modProve(N, p, q, phi, rounds, W, sid) {
    var Z = ZK();
    if (N !== p * q) throw new Error('N ≠ p·q');
    if ((p & 3n) !== 3n || (q & 3n) !== 3n) throw new Error('Π^mod 要求 p ≡ q ≡ 3 (mod 4)（Blum 素数）');
    if (p === q) throw new Error('p 与 q 必须不同');

    var Wv = (W === undefined || W === null) ? sampleQNR(N) : W;
    if (jacobi(Wv, N) !== -1n) throw new Error('W 不是二次非剩余（Jacobi(W,N) 必须为 -1）');

    var pHalf = (p - 1n) >> 1n, qHalf = (q - 1n) >> 1n;
    var ninv = Z.inv(N % phi, phi);                 
    if (ninv === null) throw new Error('N 在模 φ(N) 下不可逆 —— gcd(N,φ(N)) ≠ 1，该模数不合格');
    var e = fourthRootExponent(phi);

    var ys = modChallenge(N, Wv, rounds, sid);
    var rs = [];
    for (var i = 0; i < rounds; i++) {
      var y = ys[i];
      var z = Z.powm(y, ninv, N);                   
      var t = makeQuadraticResidue(y, Wv, pHalf, qHalf, N, p, q);
      var x = Z.powm(t.yp, e, N);                   
      rs.push({ a: t.a, b: t.b, x: x, z: z });
    }
    return { W: Wv, rounds: rounds, responses: rs };
  }

  
  function modVerify(N, pf, sid) {
    var Z = ZK();
    var out = { ok: false, why: [], checks: {} };

    /* b259: 轮数来自可篡改 JSON 的 responses 长度，必须强制统计安全下限，
       否则截短 responses 可静默降低安全参数且仍显示「证明有效」。 */
    var roundsOk = Number.isInteger(pf.rounds) && pf.rounds >= 8 && pf.rounds <= 256;
    out.checks.rounds = roundsOk;
    if (!roundsOk) {
      out.why.push('轮数不足或非法（至少 8，上限 256）');
      return out;
    }

    var nOdd = (N > 0n) && ((N & 1n) === 1n);
    out.checks.oddN = nOdd;
    if (!nOdd) out.why.push('N 不是正奇数');

    var notPrime = !Z.isPrime(N, 8);
    out.checks.notPrime = notPrime;
    if (!notPrime) out.why.push('N 是素数（应为两个素数的乘积）');

    var W = pf.W;
    var wInRange = (W > 0n && W < N);
    out.checks.wRange = wInRange;
    if (!wInRange) out.why.push('W 不在 [1, N) 内');

    var jOk = wInRange && (jacobi(W, N) === -1n);
    out.checks.jacobi = jOk;
    if (!jOk) out.why.push('Jacobi(W,N) ≠ -1 —— W 不是二次非剩余');

    var ys = modChallenge(N, W, pf.rounds, sid);
    var zOk = true, xOk = true, fmtOk = true;
    for (var i = 0; i < pf.rounds; i++) {
      var r = pf.responses[i];
      if (!r) { fmtOk = false; break; }
      if (r.x < 0n || r.x >= N || r.z < 0n || r.z >= N) { fmtOk = false; break; }
      
      if (Z.powm(r.z, N, N) !== ys[i]) { zOk = false; }
      
      var x2 = (r.x * r.x) % N, x4 = (x2 * x2) % N;
      var rhs = ys[i];
      if (r.a) rhs = (N - rhs) % N;
      if (r.b) rhs = (rhs * W) % N;
      if (x4 !== rhs) { xOk = false; }
    }
    out.checks.nthRoot = zOk;
    if (!zOk) out.why.push('存在 Z_i^N ≠ y_i —— gcd(N,φ(N)) 很可能不为 1');
    out.checks.fourthRoot = xOk;
    if (!xOk) out.why.push('存在 X_i^4 ≠ (-1)^a·W^b·y_i —— N 很可能不是 Blum 整数');
    out.checks.format = fmtOk;
    if (!fmtOk) out.why.push('响应分量越界或轮数不足');

    out.ok = roundsOk && nOdd && notPrime && wInRange && jOk && zOk && xOk && fmtOk;
    return out;
  }

  
  function modToObj(N, pf) {
    return {
      scheme: 'GG18 Π^mod（Paillier-Blum 模数）',
      N: N.toString(),
      W: pf.W.toString(),
      rounds: pf.rounds,
      responses: pf.responses.map(function (r) {
        return { a: r.a ? 1 : 0, b: r.b ? 1 : 0, x: r.x.toString(), z: r.z.toString() };
      })
    };
  }
  function modParseObj(o) {
    var Z = ZK();
    function big(v, name) { return Z.parseBig(v, name); }
    var N = big(o.N, 'N');
    var rs = (o.responses || []).map(function (r, i) {
      return { a: !!r.a, b: !!r.b, x: big(r.x, 'responses[' + i + '].x'), z: big(r.z, 'responses[' + i + '].z') };
    });
    return { N: N, pf: { W: big(o.W, 'W'), rounds: rs.length, responses: rs } };
  }

  G0.GG18_MOD = {
    jacobi: jacobi, genBlumPrime: genBlumPrime, genBlumModulus: genBlumModulus,
    fourthRootExponent: fourthRootExponent, challenge: modChallenge,
    sampleQNR: sampleQNR, makeQuadraticResidue: makeQuadraticResidue,
    prove: modProve, verify: modVerify,
    toObj: modToObj, parseObj: modParseObj, def: MOD_DEF
  };

  if (typeof reg === 'function') {
    reg({
      id: 'gg18-modproof',
      name: 'GG18 Π^mod（Paillier-Blum 模数证明）',
      group: '分布式与门限密码',
      key: true, keyOptional: true,
      keyLabel: '素数 p,q（十进制，逗号分隔；留空自动生成 Blum 素数对 p≡q≡3 mod 4）',
      param: true, paramOptional: true,
      paramLabel: '参数：N 位数,轮数   例：1024,80（默认）；512 位更快但仅供演示，轮数最小 8',
      info: 'GG18 / CGGMP21 的 Π^mod：证明 Paillier 模数 N 满足 ① N=p·q 且 p、q 为不同奇素数 ② p≡q≡3 (mod 4)（N 是 Blum 整数）③ gcd(N,φ(N))=1，且不泄露 p、q。密钥生成与刷新阶段用它自证「我的模数合格」——非 Blum 或含小因子的模数会让他人有机可乘。做法：公开一个二次非剩余 W（Jacobi(W,N)=-1），对 m 个哈希派生的挑战 y_i 给出 Z_i = y_i^{N⁻¹ mod φ}（证 y_i 有 N 次根 ⇒ gcd(N,φ)=1）与 X_i = (y\'_i)^{1/4}（证四次根存在 ⇒ N 是 Blum），其中 y\'_i = (-1)^{a_i}·W^{b_i}·y_i。⚠ 两个易错点：四次根指数是 ((φ+4)/8)² 而非 (φ+4)/8；Z 的指数是 N⁻¹ mod 【φ(N)】不是 mod N。⚠ 挑战 y_i 的字节派生格式属实现选择（论文与参考实现均未规定）。',
      enc: function (b, k, p, fmt) {
        var bits = MOD_DEF.bits, rounds = MOD_DEF.rounds;
        if (p && String(p).trim()) {
          var m = /^\s*(\d+)\s*(?:,\s*(\d+)\s*)?$/.exec(String(p).trim());
          if (!m) throw new Error('参数格式应为：N 位数,轮数   例如 1024,80');
          bits = parseInt(m[1], 10);
          if (m[2]) rounds = parseInt(m[2], 10);
        }
        if (bits < 512) throw new Error('N 位数至少 512（512 仅供演示，生产请用 2048）');
        if (bits > 4096) throw new Error('N 位数过大（上限 4096）');
        if (bits % 2 !== 0) throw new Error('N 位数必须为偶数（p、q 等长）');
        if (rounds < 8) throw new Error('轮数至少 8（统计安全参数，参考实现取 80）');
        if (rounds > 256) throw new Error('轮数过大（上限 256）');

        var N, pp, qq, phi;
        if (k && String(k).trim()) {
          var s = String(k).trim();
          var parts = s.split(',');
          if (parts.length !== 2) throw new Error('请输入两个素数，格式：p,q（十进制，逗号分隔）');
          pp = ZK().parseBig(parts[0].trim(), 'p');
          qq = ZK().parseBig(parts[1].trim(), 'q');
          if (pp === qq) throw new Error('p 与 q 必须不同');
          N = pp * qq;
          phi = (pp - 1n) * (qq - 1n);
        } else {
          var bm = genBlumModulus(bits);
          N = bm.n; pp = bm.p; qq = bm.q; phi = bm.phi;
        }
        var pf = modProve(N, pp, qq, phi, rounds);
        var o = modToObj(N, pf);
        o.p = pp.toString();
        o.q = qq.toString();
        o.note = '⚠ p、q 仅用于【本机演示与复算】——真实协议中它们是证明方的私有输入，绝不能随证明发送。';
        return JSON.stringify(o, null, 2);
      },
      dec: function (b, k, p, fmt) {
        var s = typeof b === 'string' ? b : new TextDecoder().decode(b);
        var o;
        try { o = JSON.parse(s); } catch (e) { throw new Error('证明不是合法 JSON：' + e.message); }
        if (o.scheme && o.scheme.indexOf('Π^mod') < 0)
          throw new Error('这不是 Π^mod 证明（scheme=' + o.scheme + '）');
        var pr = modParseObj(o);
        var r = modVerify(pr.N, pr.pf);
        var ab = pr.pf.responses.reduce(function (acc, x) {
          acc[(x.a ? 'a' : '-') + (x.b ? 'b' : '-')] = (acc[(x.a ? 'a' : '-') + (x.b ? 'b' : '-')] || 0) + 1;
          return acc;
        }, {});
        var lines = [
          '══ GG18 Π^mod 验证结果 ══',
          '模数 N 位数：' + pr.N.toString(2).length + ' 位',
          '轮数 m = ' + pr.pf.rounds + '（统计安全参数，参考实现取 80）',
          '(a,b) 组合分布：' + JSON.stringify(ab) + '（四种组合都应出现，否则 y_i 派生或 QR 判定有误）',
          '',
          'N 是正奇数：' + (r.checks.oddN ? '✓' : '✗'),
          'N 不是素数：' + (r.checks.notPrime ? '✓' : '✗'),
          'W 落在 [1,N)：' + (r.checks.wRange ? '✓' : '✗'),
          'Jacobi(W,N) = -1（W 是二次非剩余）：' + (r.checks.jacobi ? '✓' : '✗'),
          'Z_i^N == y_i（⇒ gcd(N,φ(N))=1）：' + (r.checks.nthRoot ? '✓' : '✗'),
          'X_i^4 == (-1)^a·W^b·y_i（⇒ N 是 Blum）：' + (r.checks.fourthRoot ? '✓' : '✗'),
          '响应格式（各分量 ∈ [0,N)、轮数齐）：' + (r.checks.format ? '✓' : '✗'),
          '',
          r.ok ? '结论：证明有效 —— N 是合格的 Paillier-Blum 模数（p、q 未泄露）'
               : '结论：证明无效 —— ' + r.why.join('；')
        ];
        return lines.join('\n');
      }
    });
  }
})();
