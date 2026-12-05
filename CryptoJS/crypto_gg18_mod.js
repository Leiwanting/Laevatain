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
 * GG18 / CGGMP21 零知识证明套件（八）：Π^mod
 *   —— 「Paillier-Blum 模数」证明：N = p·q，p、q 均为 Blum 素数
 * ------------------------------------------------------------
 * 证明目标：向验证方证明自己给出的 Paillier 模数 N 满足
 *     ① N = p·q，p、q 为不同的奇素数
 *     ② p ≡ q ≡ 3 (mod 4)      （即 N 是 Blum 整数）
 *     ③ gcd(N, φ(N)) = 1       （Paillier 解密需要的条件）
 *   且不泄露 p、q。用在门限 ECDSA 的密钥生成/刷新阶段：谁给出一个
 *   含小因子或非 Blum 的模数，别人就有可能把它分解掉或让解密失效。
 *
 * 结构（非交互式，m = StatParam 轮并行挑战，无 Fiat–Shamir 单挑战）：
 *   证明方先公开一个【二次非剩余】W（Jacobi(W,N) = -1），
 *   m 个挑战 y_i 由哈希确定性派生，对每一个 y_i：
 *     · Z_i = y_i^{N⁻¹ mod φ(N)} mod N     —— 证明 y_i 有 N 次根（⇒ gcd(N,φ)=1）
 *     · 找 (a_i, b_i) 使 y'_i = (-1)^{a_i}·W^{b_i}·y_i 是二次剩余
 *     · X_i = (y'_i)^{1/4} mod N           —— 证明 y'_i 有四次根（⇒ N 是 Blum）
 *   验证方重算 y_i，逐条检查：
 *     ① Jacobi(W, N) == -1
 *     ② Z_i^N == y_i (mod N)
 *     ③ X_i^4 == (-1)^{a_i}·W^{b_i}·y_i (mod N)
 *     （另有 N 必须是奇数且不是素数、各分量落在 [0,N) 等格式检查）
 *
 * ⚠ 关键坑一：四次根指数不是 (φ+4)/8，而是它的【平方】：
 *      e = ((φ+4)/8)² mod φ
 *    推导：Blum 整数下 φ = (p-1)(q-1) ≡ 4 (mod 8)，故 (φ+4)/8 是整数，
 *    且它就是平方根指数（N-p-q+5 = (p-1)(q-1)+4 = φ+4 的经典结果）；
 *    再平方一次即得四次根指数。只写 (φ+4)/8 的话 X^4 ≠ y'，
 *    而且【不报错】——只表现为验证通过率恒为 0。
 *
 * ⚠ 关键坑二：四次根总是存在的，因为 Blum 整数的 QR 群阶
 *    |QR_N| = (p-1)(q-1)/4 = ((p-1)/2)·((q-1)/2) 是【奇数】（p≡q≡3 mod 4
 *    ⇒ (p-1)/2、(q-1)/2 均奇），奇数阶群上平方映射是双射，故每个 QR
 *    都有唯一平方根、且平方根仍是 QR —— 四次根因此必然存在。
 *
 * ⚠ 关键坑三：Z 的指数是 N⁻¹ mod φ(N)（在【模 φ】下求逆），不是 mod N。
 *    这一项存在的意义正是「N 在模 φ 下可逆」⇔ gcd(N, φ(N)) = 1。
 *
 * ⚠ 关键坑四：本证明【不使用】Paillier 密钥或 Ring-Pedersen 参数，
 *    只需要 N 与 p、q（后者仅在证明方一侧）。它是本套件里唯一
 *    「不含任何同态/承诺结构」的证明，只有模算术。
 *
 * 规格来源：taurushq-io/multi-party-sig（Go）pkg/zk/mod/mod.go ——
 *    Proof/Response 结构体字段注释、NewProof（156–198 行）、
 *    Response.Verify（200–225 行）、fourthRootExponent（75–81 行）；
 *    轮数默认取 internal/params.StatParam = 80。
 *    另有 dfns/paillier-zk 的 paillier_blum_modulus 模块文档佐证
 *    「Called Пmod or Rmod in the CGGMP21 paper」。
 *   ⚠ 挑战 y_i 的派生方式 Go 走 sample.ModN(digest, n)（单次 digest
 *     连续采样），本实现改用计数模式哈希派生 —— 这是【实现选择】，
 *     论文与 Go 都未规定具体字节格式，已在条目说明中注明。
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

  /* ---- Jacobi 符号 (a/n)，n 为奇正数 ---- */
  function jacobi(a, n) {
    if (n <= 0n || (n & 1n) === 0n) throw new Error('Jacobi 的模数必须是正奇数');
    a = ((a % n) + n) % n;
    var result = 1n;
    while (a !== 0n) {
      while ((a & 1n) === 0n) { a >>= 1n; var r = n & 7n; if (r === 3n || r === 5n) result = -result; }
      var t = a; a = n; n = t;                       /* swap */
      if ((a & 3n) === 3n && (n & 3n) === 3n) result = -result;
      a = a % n;
    }
    return n === 1n ? result : 0n;
  }

  /* ---- Blum 素数：p ≡ 3 (mod 4) ---- */
  function genBlumPrime(bits) {
    for (var t = 0; t < 8000; t++) {
      /* 直接把最低两位置成 11b = 3，省掉 3/4 的候选 */
      var c = ZK().randBits(bits) | (1n << BigInt(bits - 1)) | 3n;
      if ((c & 3n) !== 3n) continue;
      if (ZK().isPrime(c, 12)) return c;
    }
    throw new Error('Blum 素数生成失败（已尝试 8000 次）');
  }
  function genBlumModulus(bits) {
    var h = bits >> 1, p, q;
    do { p = genBlumPrime(h); q = genBlumPrime(h); } while (p === q);
    return { n: p * q, p: p, q: q, phi: (p - 1n) * (q - 1n) };
  }

  /* ---- 四次根指数 e = ((φ+4)/8)² mod φ ---- */
  function fourthRootExponent(phi) {
    var e = (phi + 4n) / 8n;
    return (e * e) % phi;
  }

  /* ---- 挑战派生：y_i ← H("gg18-pi-mod|N|W|i") mod N，计数模式 ---- */
  function modChallenge(N, W, rounds) {
    var ys = [];
    for (var i = 0; i < rounds; i++) {
      var h = 'gg18-pi-mod|' + hx(N) + '|' + hx(W) + '|' + i;
      ys.push(digestToBig(modSha512(new TextEncoder().encode(h))) % N);
    }
    return ys;
  }

  /* ---- 二次非剩余 W：Jacobi(W,N) = -1 ---- */
  function sampleQNR(N) {
    for (var t = 0; t < 4000; t++) {
      var w = 2n + ZK().randBits(N.toString(2).length);
      if (w >= N) continue;
      if (ZK().gcd(w, N) !== 1n) continue;
      if (jacobi(w, N) === -1n) return w;
    }
    throw new Error('二次非剩余采样失败（N 可能不是两个不同奇素数的乘积）');
  }

  /* ---- 判定 y 是否同时是 mod p 与 mod q 的二次剩余 ---- */
  function isQRmodPQ(y, pHalf, qHalf, p, q) {
    return (ZK().powm(y, pHalf, p) === 1n) && (ZK().powm(y, qHalf, q) === 1n);
  }

  /* ---- 把 y 调整成二次剩余：y' = (-1)^a · W^b · y ----
     四种组合按 Go 的顺序尝试：(0,0) → (1,0) → (1,1) → (0,1)。
     ⚠ 分支顺序不能改：Go 第三步是在【已经取过负】的基础上再乘 W，
       所以 (1,1) 对应的是 -y·W 而不是 +y·W。验证侧同样按
       「先判 A 取负、再判 B 乘 W」还原，两边必须一致。 */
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

  /* ---- 证明 ---- */
  function modProve(N, p, q, phi, rounds, W) {
    var Z = ZK();
    if (N !== p * q) throw new Error('N ≠ p·q');
    if ((p & 3n) !== 3n || (q & 3n) !== 3n) throw new Error('Π^mod 要求 p ≡ q ≡ 3 (mod 4)（Blum 素数）');
    if (p === q) throw new Error('p 与 q 必须不同');

    var Wv = (W === undefined || W === null) ? sampleQNR(N) : W;
    if (jacobi(Wv, N) !== -1n) throw new Error('W 不是二次非剩余（Jacobi(W,N) 必须为 -1）');

    var pHalf = (p - 1n) >> 1n, qHalf = (q - 1n) >> 1n;
    var ninv = Z.inv(N % phi, phi);                 /* N⁻¹ mod φ(N) */
    if (ninv === null) throw new Error('N 在模 φ(N) 下不可逆 —— gcd(N,φ(N)) ≠ 1，该模数不合格');
    var e = fourthRootExponent(phi);

    var ys = modChallenge(N, Wv, rounds);
    var rs = [];
    for (var i = 0; i < rounds; i++) {
      var y = ys[i];
      var z = Z.powm(y, ninv, N);                   /* Z = y^{N⁻¹ mod φ} mod N */
      var t = makeQuadraticResidue(y, Wv, pHalf, qHalf, N, p, q);
      var x = Z.powm(t.yp, e, N);                   /* X = (y')^{1/4} */
      rs.push({ a: t.a, b: t.b, x: x, z: z });
    }
    return { W: Wv, rounds: rounds, responses: rs };
  }

  /* ---- 验证 ---- */
  function modVerify(N, pf) {
    var Z = ZK();
    var out = { ok: false, why: [], checks: {} };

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

    var ys = modChallenge(N, W, pf.rounds);
    var zOk = true, xOk = true, fmtOk = true;
    for (var i = 0; i < pf.rounds; i++) {
      var r = pf.responses[i];
      if (!r) { fmtOk = false; break; }
      if (r.x < 0n || r.x >= N || r.z < 0n || r.z >= N) { fmtOk = false; break; }
      /* ② Z^N == y */
      if (Z.powm(r.z, N, N) !== ys[i]) { zOk = false; }
      /* ③ X^4 == (-1)^a · W^b · y */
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

    out.ok = nOdd && notPrime && wInRange && jOk && zOk && xOk && fmtOk;
    return out;
  }

  /* ---- JSON 编解码 ---- */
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

  /* ============================================================
   * 条目注册
   * ============================================================ */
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
