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

(function (G) {
  'use strict';
  var reg = (typeof G.reg === 'function') ? G.reg : null;

  function B(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) throw new Error('需要十进制或 0x 整数');
    var neg = false;
    if (s[0] === '-') { neg = true; s = s.slice(1); }
    var x = /^0x/i.test(s) ? BigInt(s) : BigInt(s);
    return neg ? -x : x;
  }
  function gcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { var t = a % b; a = b; b = t; } return a; }
  function powm(a, e, m) {
    var r = 1n; a %= m;
    while (e > 0n) { if (e & 1n) r = (r * a) % m; a = (a * a) % m; e >>= 1n; }
    return r;
  }
  function inv(a, m) {
    var t = 0n, nt = 1n, r = m, nr = ((a % m) + m) % m;
    while (nr) { var q = r / nr; var x = t - q * nt; t = nt; nt = x; x = r - q * nr; r = nr; nr = x; }
    if (r !== 1n) throw new Error('模逆不存在');
    return ((t % m) + m) % m;
  }
  function key(p, q) {
    var n = p * q, n2 = n * n;
    var lam = ((p - 1n) * (q - 1n)) / gcd(p - 1n, q - 1n);
    return { p: p, q: q, n: n, n2: n2, lam: lam, mu: inv(lam, n) };
  }
  function encN(n, m, r) {
    var n2 = n * n;
    if (m < 0n || m >= n) throw new Error('明文需落在 [0, N)');
    if (gcd(r, n) !== 1n) throw new Error('随机数 r 需与 N 互素');
    return (powm(1n + n, m, n2) * powm(r, n, n2)) % n2;
  }
  function decK(K, c) {
    var u = powm(c, K.lam, K.n2);
    var L = (u - 1n) / K.n;
    return ((L * K.mu) % K.n + K.n) % K.n;
  }
  function bigOfInput(b) {
    if (b instanceof Uint8Array) {
      var x = 0n; for (var i = 0; i < b.length; i++) x = (x << 8n) | BigInt(b[i]);
      return x;
    }
    var s = String(b == null ? '' : b).trim();
    if (/^[0-9a-fA-F\s]*$/.test(s) && /[0-9a-fA-F]/.test(s)) {
      var t = s.replace(/\s+/g, ''); if (t.length % 2) t = '0' + t;
      return BigInt('0x' + t);
    }
    return B(s);
  }
  function pairOf(s) {
    var a = String(s == null ? '' : s).trim().split(':');
    if (a.length < 2) throw new Error('需要 p:q 格式');
    return key(B(a[0]), B(a[1]));
  }

  if (typeof reg === 'function') {
    reg({
      id: 'paillier-keygen', name: 'Paillier 密钥生成', group: '非对称加密',
      key: false, param: true, oneway: true,
      paramLabel: '素数 p:q（十进制或 0x 前缀）',
      info: 'Paillier（1999）加法同态公钥密码的密钥生成：N=pq，λ=lcm(p−1,q−1)，μ=λ⁻¹ mod N，'
          + '公钥 (N, g=N+1)，私钥 (λ, μ)。输出 N|λ|μ 三个十进制整数。'
          + '本条目接受自定素数以便确定性验收，【不生成随机密钥】，实际部署须用安全素数生成流程。'
          + '独立 Python 裁判 3 组密钥参数逐项对拍（非标准官方 KAT）。',
      enc: function (b, k, p) { var K = pairOf(p); return K.n + '|' + K.lam + '|' + K.mu; },
      dec: function () { throw new Error('密钥生成是单向参数推导，无逆操作'); }
    });
    reg({
      id: 'paillier-enc', name: 'Paillier 加密（加法同态）', group: '非对称加密',
      key: true, param: true, oneway: true,
      keyLabel: '公钥模数 N（十进制或 0x 前缀）',
      paramLabel: '随机数 r（十进制，默认 3；需与 N 互素）',
      info: 'Paillier 概率公钥加密：Enc(m,r) = (1+N)^m · r^N mod N²，明文按 Hex 字节串大端解析为整数且须 < N。'
          + '输出密文十进制串。⚠ r 由参数指定以保证确定性验收，实际应用必须用密码学安全随机数且不可复用。'
          + '独立 Python 裁判 63 组（3 组模数 × 7 种明文 × 3 个 r）逐字节对拍（非标准官方 KAT）。',
      enc: function (b, k, p) {
        var n = B(k), r = p ? B(p) : 3n;
        return String(encN(n, bigOfInput(b), r));
      },
      dec: function () { throw new Error('解密需私钥 (p,q)：请用 paillier-hom 的同态解密验证，或点「解密」查看私钥格式说明'); }
    });
    reg({
      id: 'paillier-hom', name: 'Paillier 同态加/标量乘', group: '非对称加密',
      key: true, param: true, oneway: true,
      keyLabel: '私钥 p:q（十进制或 0x 前缀）',
      paramLabel: 'm2:标量 k（默认 2:3）',
      info: 'Paillier 加法同态演示：以输入为 m1（Hex 字节串），确定性生成 c1=Enc(m1,3)、c2=Enc(m2,5)，'
          + '计算 cAdd=c1·c2 mod N² 与 cMul=c1^k mod N²，并用私钥解密验证 Dec(cAdd)=m1+m2、Dec(cMul)=k·m1。'
          + '输出 c1|c2|cAdd|cMul|Dec(cAdd)|Dec(cMul) 六个十进制整数。'
          + '独立 Python 裁判 9 组逐项对拍（非标准官方 KAT）；⚠ 固定 r 仅用于确定性验收，不是安全用法。',
      enc: function (b, k, p) {
        var K = pairOf(k);
        var a = String(p == null ? '' : p).trim().split(':');
        var m2 = a[0] ? B(a[0]) : 2n;
        var sc = a.length > 1 && a[1] ? B(a[1]) : 3n;
        var m1 = bigOfInput(b);
        if (m1 >= K.n || m2 >= K.n) throw new Error('明文需 < N');
        var c1 = encN(K.n, m1, 3n), c2 = encN(K.n, m2, 5n);
        var ca = (c1 * c2) % K.n2, cm = powm(c1, sc, K.n2);
        var da = decK(K, ca), dm = decK(K, cm);
        if (da !== (m1 + m2) % K.n || dm !== (sc * m1) % K.n)
          throw new Error('同态性质自检失败');
        return [c1, c2, ca, cm, da, dm].map(String).join('|');
      },
      dec: function () { throw new Error('同态计算是单向演示，无逆操作'); }
    });
    if (typeof G.rebuildAlgoList === 'function') G.rebuildAlgoList();
  }
  G.__paillierTest = { B: B, key: key, encN: encN, decK: decK, bigOfInput: bigOfInput };
})(typeof window !== 'undefined' ? window : globalThis);
