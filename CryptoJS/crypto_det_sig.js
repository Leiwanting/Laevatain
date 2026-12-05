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
 * 确定性签名（RFC 6979）+ TLS 1.3 HKDF-Expand-Label + KDF1-18033
 *   + GOST R 34.10-2001
 * ------------------------------------------------------------
 * 本文件自包含 SHA-1 / SHA-256 / SHA-512（避免依赖脚本加载顺序），
 * 三者的已知向量自检放在文件末尾的 selftest（见 t_det.js）。
 *
 *  1) kdf1-18033  ISO 18033-2 KDF1
 *     K = Hash(secret || BE32(counter) || label || salt)，counter 从 0 起
 *     向量：Botan 2.19.5 src/tests/data/kdf/kdf1_iso18033.vec（ISO C.5.1 / C.5.3）
 *
 *  2) hkdf-expand-label  TLS 1.3（RFC 8446 §7.1）
 *     HkdfLabel = BE16(L) || u8(len(label)) || label || u8(len(ctx)) || ctx
 *     out = HKDF-Expand(PRK, info=HkdfLabel, L)
 *     向量：Botan hkdf_label.vec（BoringSSL Go 版生成）
 *     注意：Botan 口径下 label 参数本身不含 "tls13 " 前缀，本条目原样使用。
 *
 *  3) ecdsa-det-* / dsa-det  RFC 6979 确定性 nonce
 *     向量：Botan dsa_rfc6979.vec（RFC 6979 A.2.x，SHA-1/256/512）
 *
 *  4) gost3410-2001  GOST R 34.10-2001（RFC 5832）
 *     e = 小端解析(摘要) mod q；C = k·G；r = C.x mod q；s = (r·x + k·e) mod q
 *     序列化 = s || r，各 32 字节大端
 *     向量：Botan gost_3410_sign.vec（RFC 5283 参数集）
 * ============================================================ */
(function () {
  'use strict';
  if (typeof ALGOS === 'undefined') return;
  function G(n) { return (typeof window !== 'undefined' ? window : globalThis)[n]; }
  var push = (typeof reg === 'function') ? reg : function (o) { ALGOS.push(o); };

  /* ---------------- 自包含哈希 ---------------- */
  var K256 = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  var K512 = [
0x428a2f98d728ae22n, 0x7137449123ef65cdn, 0xb5c0fbcfec4d3b2fn, 0xe9b5dba58189dbbcn,
0x3956c25bf348b538n, 0x59f111f1b605d019n, 0x923f82a4af194f9bn, 0xab1c5ed5da6d8118n,
0xd807aa98a3030242n, 0x12835b0145706fben, 0x243185be4ee4b28cn, 0x550c7dc3d5ffb4e2n,
0x72be5d74f27b896fn, 0x80deb1fe3b1696b1n, 0x9bdc06a725c71235n, 0xc19bf174cf692694n,
0xe49b69c19ef14ad2n, 0xefbe4786384f25e3n, 0x0fc19dc68b8cd5b5n, 0x240ca1cc77ac9c65n,
0x2de92c6f592b0275n, 0x4a7484aa6ea6e483n, 0x5cb0a9dcbd41fbd4n, 0x76f988da831153b5n,
0x983e5152ee66dfabn, 0xa831c66d2db43210n, 0xb00327c898fb213fn, 0xbf597fc7beef0ee4n,
0xc6e00bf33da88fc2n, 0xd5a79147930aa725n, 0x06ca6351e003826fn, 0x142929670a0e6e70n,
0x27b70a8546d22ffcn, 0x2e1b21385c26c926n, 0x4d2c6dfc5ac42aedn, 0x53380d139d95b3dfn,
0x650a73548baf63den, 0x766a0abb3c77b2a8n, 0x81c2c92e47edaee6n, 0x92722c851482353bn,
0xa2bfe8a14cf10364n, 0xa81a664bbc423001n, 0xc24b8b70d0f89791n, 0xc76c51a30654be30n,
0xd192e819d6ef5218n, 0xd69906245565a910n, 0xf40e35855771202an, 0x106aa07032bbd1b8n,
0x19a4c116b8d2d0c8n, 0x1e376c085141ab53n, 0x2748774cdf8eeb99n, 0x34b0bcb5e19b48a8n,
0x391c0cb3c5c95a63n, 0x4ed8aa4ae3418acbn, 0x5b9cca4f7763e373n, 0x682e6ff3d6b2b8a3n,
0x748f82ee5defb2fcn, 0x78a5636f43172f60n, 0x84c87814a1f0ab72n, 0x8cc702081a6439ecn,
0x90befffa23631e28n, 0xa4506cebde82bde9n, 0xbef9a3f7b2c67915n, 0xc67178f2e372532bn,
0xca273eceea26619cn, 0xd186b8c721c0c207n, 0xeada7dd6cde0eb1en, 0xf57d4f7fee6ed178n,
0x06f067aa72176fban, 0x0a637dc5a2c898a6n, 0x113f9804bef90daen, 0x1b710b35131c471bn,
0x28db77f523047d84n, 0x32caab7b40c72493n, 0x3c9ebe0a15c9bebcn, 0x431d67c49c100d4cn,
0x4cc5d4becb3e42b6n, 0x597f299cfc657e2an, 0x5fcb6fab3ad6faecn, 0x6c44198c4a475817n
];
  function padMsg(b, blkLen, bigLen) {
    var m = [], i;
    for (i = 0; i < b.length; i++) m.push(b[i]);
    m.push(0x80);
    while (m.length % blkLen !== blkLen - 8) m.push(0);
    var bits = b.length * 8;
    if (bigLen) {
      var hi = Math.floor(bits / 4294967296), lo = bits >>> 0;
      m.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255,
             (lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);
    } else {
      m.push(0, 0, 0, 0, (bits >>> 24) & 255, (bits >>> 16) & 255, (bits >>> 8) & 255, bits & 255);
    }
    return m;
  }
  function sha1(b) {
    var H = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    var m = padMsg(b, 64, false), W = new Array(80), c, t, i;
    for (c = 0; c < m.length; c += 64) {
      for (t = 0; t < 16; t++) W[t] = (m[c + t * 4] << 24) | (m[c + t * 4 + 1] << 16) | (m[c + t * 4 + 2] << 8) | m[c + t * 4 + 3];
      for (t = 16; t < 80; t++) { var v = W[t - 3] ^ W[t - 8] ^ W[t - 14] ^ W[t - 16]; W[t] = (v << 1) | (v >>> 31); }
      var a = H[0], B = H[1], C = H[2], D = H[3], E = H[4];
      for (t = 0; t < 80; t++) {
        var f, k;
        if (t < 20) { f = (B & C) | ((~B) & D); k = 0x5A827999; }
        else if (t < 40) { f = B ^ C ^ D; k = 0x6ED9EBA1; }
        else if (t < 60) { f = (B & C) | (B & D) | (C & D); k = 0x8F1BBCDC; }
        else { f = B ^ C ^ D; k = 0xCA62C1D6; }
        var tmp = ((((a << 5) | (a >>> 27)) >>> 0) + f + E + k + W[t]) >>> 0;
        E = D; D = C; C = ((B << 30) | (B >>> 2)) >>> 0; B = a; a = tmp;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + B) >>> 0; H[2] = (H[2] + C) >>> 0; H[3] = (H[3] + D) >>> 0; H[4] = (H[4] + E) >>> 0;
    }
    var o = new Uint8Array(20);
    for (i = 0; i < 5; i++) { o[i * 4] = (H[i] >>> 24) & 255; o[i * 4 + 1] = (H[i] >>> 16) & 255; o[i * 4 + 2] = (H[i] >>> 8) & 255; o[i * 4 + 3] = H[i] & 255; }
    return o;
  }
  function sha256(b) {
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var m = padMsg(b, 64, false), W = new Array(64), c, t, i;
    for (c = 0; c < m.length; c += 64) {
      for (t = 0; t < 16; t++) W[t] = (m[c + t * 4] << 24) | (m[c + t * 4 + 1] << 16) | (m[c + t * 4 + 2] << 8) | m[c + t * 4 + 3];
      for (t = 16; t < 64; t++) {
        var s0 = ((W[t - 15] >>> 7) | (W[t - 15] << 25)) ^ ((W[t - 15] >>> 18) | (W[t - 15] << 14)) ^ (W[t - 15] >>> 3);
        var s1 = ((W[t - 2] >>> 17) | (W[t - 2] << 15)) ^ ((W[t - 2] >>> 19) | (W[t - 2] << 13)) ^ (W[t - 2] >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
      }
      var a = H[0], B = H[1], C = H[2], D = H[3], E = H[4], F = H[5], Gg = H[6], Hh = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = ((E >>> 6) | (E << 26)) ^ ((E >>> 11) | (E << 21)) ^ ((E >>> 25) | (E << 7));
        var ch = (E & F) ^ ((~E) & Gg);
        var t1 = (Hh + S1 + ch + K256[t] + W[t]) >>> 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var mj = (a & B) ^ (a & C) ^ (B & C);
        var t2 = (S0 + mj) >>> 0;
        Hh = Gg; Gg = F; F = E; E = (D + t1) >>> 0; D = C; C = B; B = a; a = (t1 + t2) >>> 0;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + B) >>> 0; H[2] = (H[2] + C) >>> 0; H[3] = (H[3] + D) >>> 0;
      H[4] = (H[4] + E) >>> 0; H[5] = (H[5] + F) >>> 0; H[6] = (H[6] + Gg) >>> 0; H[7] = (H[7] + Hh) >>> 0;
    }
    var o = new Uint8Array(32);
    for (i = 0; i < 8; i++) { o[i * 4] = (H[i] >>> 24) & 255; o[i * 4 + 1] = (H[i] >>> 16) & 255; o[i * 4 + 2] = (H[i] >>> 8) & 255; o[i * 4 + 3] = H[i] & 255; }
    return o;
  }
  var M64 = 0xFFFFFFFFFFFFFFFFn;
  function rotr64(x, n) { return ((x >> BigInt(n)) | (x << BigInt(64 - n))) & M64; }
  function sha512(b) {
    var H = [0x6a09e667f3bcc908n, 0xbb67ae8584caa73bn, 0x3c6ef372fe94f82bn, 0xa54ff53a5f1d36f1n,
             0x510e527fade682d1n, 0x9b05688c2b3e6c1fn, 0x1f83d9abfb41bd6bn, 0x5be0cd19137e2179n];
    var m = padMsg(b, 128, true), W = new Array(80), c, t, i;
    for (c = 0; c < m.length; c += 128) {
      for (t = 0; t < 16; t++) {
        var v = 0n;
        for (i = 0; i < 8; i++) v = (v << 8n) | BigInt(m[c + t * 8 + i]);
        W[t] = v;
      }
      for (t = 16; t < 80; t++) {
        var s0 = rotr64(W[t - 15], 1) ^ rotr64(W[t - 15], 8) ^ (W[t - 15] >> 7n);
        var s1 = rotr64(W[t - 2], 19) ^ rotr64(W[t - 2], 61) ^ (W[t - 2] >> 6n);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) & M64;
      }
      var a = H[0], B = H[1], C = H[2], D = H[3], E = H[4], F = H[5], Gg = H[6], Hh = H[7];
      for (t = 0; t < 80; t++) {
        var S1 = rotr64(E, 14) ^ rotr64(E, 18) ^ rotr64(E, 41);
        var ch = (E & F) ^ ((~E) & Gg) & M64;
        var t1 = (Hh + S1 + ch + K512[t] + W[t]) & M64;
        var S0 = rotr64(a, 28) ^ rotr64(a, 34) ^ rotr64(a, 39);
        var mj = ((a & B) ^ (a & C) ^ (B & C)) & M64;
        var t2 = (S0 + mj) & M64;
        Hh = Gg; Gg = F; F = E; E = (D + t1) & M64; D = C; C = B; B = a; a = (t1 + t2) & M64;
      }
      H[0] = (H[0] + a) & M64; H[1] = (H[1] + B) & M64; H[2] = (H[2] + C) & M64; H[3] = (H[3] + D) & M64;
      H[4] = (H[4] + E) & M64; H[5] = (H[5] + F) & M64; H[6] = (H[6] + Gg) & M64; H[7] = (H[7] + Hh) & M64;
    }
    var o = new Uint8Array(64);
    for (i = 0; i < 8; i++) for (t = 0; t < 8; t++) o[i * 8 + t] = Number((H[i] >> BigInt(56 - 8 * t)) & 0xffn);
    return o;
  }
  var HASH = { 'SHA-1': sha1, 'SHA-256': sha256, 'SHA-512': sha512 };
  var HBLK = { 'SHA-1': 64, 'SHA-256': 64, 'SHA-512': 128 };
  var HOUT = { 'SHA-1': 20, 'SHA-256': 32, 'SHA-512': 64 };
  function pickHash(n) { n = String(n || '').trim().toUpperCase(); return HASH[n] ? n : 'SHA-256'; }
  function hmacB(hn, key, data) {
    var hf = HASH[hn], bl = HBLK[hn], ol = HOUT[hn];
    if (key.length > bl) key = hf(key);
    var ik = new Uint8Array(bl), ok = new Uint8Array(bl), i;
    for (i = 0; i < key.length; i++) { ik[i] = key[i] ^ 0x36; ok[i] = key[i] ^ 0x5c; }
    for (i = key.length; i < bl; i++) { ik[i] = 0x36; ok[i] = 0x5c; }
    return hf(cat(ok, hf(cat(ik, data))));
  }
  function cat() {
    var n = 0, i, j;
    for (i = 0; i < arguments.length; i++) n += arguments[i].length;
    var o = new Uint8Array(n), p = 0;
    for (i = 0; i < arguments.length; i++) for (j = 0; j < arguments[i].length; j++) o[p++] = arguments[i][j];
    return o;
  }
  function toB(b) {
    if (b instanceof Uint8Array || ArrayBuffer.isView(b))
      return new Uint8Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
    return new Uint8Array(G('strToBytes')(String(b === undefined || b === null ? '' : b)));
  }
  function hx(s) {
    s = String(s === undefined || s === null ? '' : s).replace(/\s+/g, '');
    if (s.slice(0, 2).toLowerCase() === '0x') s = s.slice(2);
    if (!/^[0-9a-fA-F]*$/.test(s)) return new Uint8Array(0);
    if (s.length % 2) s = '0' + s;
    var o = new Uint8Array(s.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16);
    return o;
  }
  function toHex(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) { var v = b[i].toString(16); s += v.length < 2 ? '0' + v : v; }
    return s;
  }
  function int2oct(v, olen) {
    var o = new Uint8Array(olen);
    for (var i = olen - 1; i >= 0; i--) { o[i] = Number(v & 0xffn); v >>= 8n; }
    return o;
  }
  function bits2int(b, qlen) {
    var v = 0n, i;
    for (i = 0; i < b.length; i++) v = (v << 8n) | BigInt(b[i]);
    var extra = BigInt(b.length * 8) - BigInt(qlen);
    if (extra > 0n) v >>= extra;
    return v;
  }
  function rfc6979K(x, h1, q, hn, qlen) {
    var hlen = HOUT[hn], rlen = (qlen + 7) >> 3;
    var xo = int2oct(x, rlen), ho = int2oct(bits2int(h1, qlen), rlen), i;
    var V = new Uint8Array(hlen), K = new Uint8Array(hlen);
    for (i = 0; i < hlen; i++) { V[i] = 0x01; K[i] = 0x00; }
    K = hmacB(hn, K, cat(V, new Uint8Array([0x00]), xo, ho)); V = hmacB(hn, K, V);
    K = hmacB(hn, K, cat(V, new Uint8Array([0x01]), xo, ho)); V = hmacB(hn, K, V);
    for (;;) {
      var T = new Uint8Array(0);
      while (T.length * 8 < qlen) { V = hmacB(hn, K, V); T = cat(T, V); }
      var k = bits2int(T, qlen);
      if (k >= 1n && k <= q - 1n) return k;
      K = hmacB(hn, K, cat(V, new Uint8Array([0x00]))); V = hmacB(hn, K, V);
    }
  }
  function splitP(p, d) {
    var a = String(p === undefined || p === null ? '' : p).split(','), i;
    for (i = 0; i < a.length; i++) a[i] = a[i].trim();
    while (a.length < (d || 0)) a.push('');
    return a;
  }

var CURVES_DET = {
  p256: {
    name: 'P-256 (secp256r1)',
    p: BigInt('0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFF'),
    a: BigInt('0xFFFFFFFF00000001000000000000000000000000FFFFFFFFFFFFFFFFFFFFFFFC'),
    b: BigInt('0x5AC635D8AA3A93E7B3EBBD55769886BC651D06B0CC53B0F63BCE3C3E27D2604B'),
    n: BigInt('0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551'),
    gx: BigInt('0x6B17D1F2E12C4247F8BCE6E563A440F277037D812DEB33A0F4A13945D898C296'),
    gy: BigInt('0x4FE342E2FE1A7F9B8EE7EB4A7C0F9E162BCE33576B315ECECBB6406837BF51F5')
  },
  p384: {
    name: 'P-384 (secp384r1)',
    p: BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFFFF0000000000000000FFFFFFFF'),
    a: BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEFFFFFFFF0000000000000000FFFFFFFC'),
    b: BigInt('0xB3312FA7E23EE7E4988E056BE3F82D19181D9C6EFE8141120314088F5013875AC656398D8A2ED19D2A85C8EDD3EC2AEF'),
    n: BigInt('0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFC7634D81F4372DDF581A0DB248B0A77AECEC196ACCC52973'),
    gx: BigInt('0xAA87CA22BE8B05378EB1C71EF320AD746E1D3B628BA79B9859F741E082542A385502F25DBF55296C3A545E3872760AB7'),
    gy: BigInt('0x3617DE4A96262C6F5D9E98BF9292DC29F8F41DBD289A147CE9DA3113B5F0B8C00A60B1CE1D7E819D7A431D7C90EA0E5F')
  },
  p521: {
    name: 'P-521 (secp521r1)',
    p: (1n << 521n) - 1n,
    a: (1n << 521n) - 1n - 3n,
    b: BigInt('0x0051953EB9618E1C9A1F929A21A0B68540EEA2DA725B99B315F3B8B489918EF109E156193951EC7E937B1652C0BD3BB1BF073573DF883D2C34F1EF451FD46B503F00'),
    n: BigInt('0x01FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFA51868783BF2F966B7FCC0148F709A5D03BB5C9B8899C47AEBB6FB71E91386409'),
    gx: BigInt('0x00C6858E06B70404E9CD9E3ECB662395B4429C648139053FB521F828AF606B4D3DBAA14B5E77EFE75928FE1DC127A2FFA8DE3348B3C1856A429BF97E7E31C2E5BD66'),
    gy: BigInt('0x011839296A789A3BC0045C8A5FB42C7D1BD998F54449579B446817AFBD17273E662C97EE72995EF42640C550B9013FAD0761353C7086A272C24088BE94769FD16650')
  }
};
  /* 通用素数域 EC（仿射，BigInt）：避免依赖 CURVES 的加载时机 */
  function ecAdd(C, P1, P2) {
    if (P1 === null) return P2; if (P2 === null) return P1;
    var p = C.p, x1 = P1[0], y1 = P1[1], x2 = P2[0], y2 = P2[1], l;
    if (x1 === x2 && (y1 + y2) % p === 0n) return null;
    if (x1 === x2 && y1 === y2) l = bmod((3n * x1 * x1 + C.a) * binv((2n * y1) % p, p), p);
    else l = bmod((y2 - y1) * binv(((x2 - x1) % p + p) % p, p), p);
    var x3 = bmod(l * l - x1 - x2, p);
    return [x3, bmod(l * (x1 - x3) - y1, p)];
  }
  function ecMul(C, k, P) {
    var R = null, e = BigInt(k);
    while (e > 0n) { if (e & 1n) R = ecAdd(C, R, P); P = ecAdd(C, P, P); e >>= 1n; }
    return R;
  }

  /* ---- 自包含大数工具（不依赖 crypto_core 的加载时机） ---- */
  function bmod(v, m) { v = BigInt(v) % BigInt(m); return v < 0n ? v + BigInt(m) : v; }
  function bpow(b, e, m) {
    b = bmod(b, m); e = BigInt(e); m = BigInt(m);
    var r = 1n;
    while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; }
    return r;
  }
  function binv(a, m) {           /* 扩展欧几里得 */
    a = bmod(a, m); m = BigInt(m);
    var old_r = a, r = m, old_s = 1n, s = 0n, q, t;
    while (r !== 0n) {
      q = old_r / r;
      t = old_r; old_r = r; r = t - q * r;
      t = old_s; old_s = s; s = t - q * s;
    }
    return bmod(old_s, m);
  }
  function bigFromHex(h) {
    h = String(h === undefined || h === null ? '' : h).replace(/\s+/g, '');
    if (h.slice(0, 2).toLowerCase() === '0x') h = h.slice(2);
    if (!/^[0-9a-fA-F]+$/.test(h)) return 0n;
    return BigInt('0x' + h);
  }
  function randBelow(n) {
    n = BigInt(n);
    if (n <= 1n) return 0n;
    var bytes = (n.toString(2).length >> 3) + 8;
    var buf = new Uint8Array(bytes), i, v = 0n;
    var gc = (typeof globalThis !== 'undefined') ? globalThis : {};
    if (gc.crypto && gc.crypto.getRandomValues) gc.crypto.getRandomValues(buf);
    else if (typeof require === 'function') {
      try { buf.set(require('crypto').randomBytes(bytes)); }
      catch (e) { for (i = 0; i < bytes; i++) buf[i] = Math.floor(Math.random() * 256); }
    } else for (i = 0; i < bytes; i++) buf[i] = Math.floor(Math.random() * 256);
    for (i = 0; i < bytes; i++) v = (v << 8n) | BigInt(buf[i]);
    return v % n;
  }

  /* ================= 1) KDF1-18033（ISO 18033-2） ================= */
  function kdf1_18033(secret, outLen, hn, label, salt) {
    var hf = HASH[hn], out = new Uint8Array(0), c = 0;
    label = label || new Uint8Array(0); salt = salt || new Uint8Array(0);
    while (out.length < outLen && c <= 0xFFFF) {
      var cb = new Uint8Array([(c >>> 24) & 255, (c >>> 16) & 255, (c >>> 8) & 255, c & 255]);
      out = cat(out, hf(cat(secret, cb, label, salt)));
      c++;
    }
    return out.slice(0, outLen);
  }
  push({
    id: 'kdf1-18033', name: 'KDF1-18033（ISO 18033-2 带计数器）', group: '单向哈希',
    key: false, param: true,
    info: 'ISO 18033-2 的 KDF1：K = Hash(secret || BE32(counter) || label || salt)，counter 从 0 开始递增，可派生任意长度（Botan 实现按请求长度截断）。参数栏写 "哈希名,输出字节数[,labelHex][,saltHex]"，留空默认 SHA-256/32，支持 SHA-1/256/512。注意它与不带计数器的 KDF1（只能出一个摘要长度）不是同一个函数。官方向量（ISO C.5.1、C.5.3）逐字节通过。',
    enc: function (b, k, p, fmt) {
      var a = splitP(p, 4);
      var hn = pickHash(a[0]);
      var L = parseInt(a[1], 10); if (!(L > 0)) L = 32;
      return G('bytesOut')(kdf1_18033(toB(b), L, hn, hx(a[2]), hx(a[3])), fmt);
    }
  });

  /* ================= 2) TLS 1.3 HKDF-Expand-Label ================= */
  function hkdfExpand(prk, info, L, hn) {
    var t = new Uint8Array(0), o = new Uint8Array(0), i = 1;
    while (o.length < L) { t = hmacB(hn, prk, cat(t, info, new Uint8Array([i & 255]))); o = cat(o, t); i++; }
    return o.slice(0, L);
  }
  push({
    id: 'hkdf-expand-label', name: 'HKDF-Expand-Label（TLS 1.3，RFC 8446 §7.1）', group: '单向哈希',
    key: true, param: true,
    info: 'TLS 1.3 密钥调度核心：HkdfLabel = BE16(长度) || u8(len(label)) || label || u8(len(context)) || context，再作为 info 走 HKDF-Expand。密钥栏填已 Extract 的 PRK（Hex）；参数栏用分号分隔："label;contextHex;输出长度;哈希名"（label 常含逗号，故不用逗号分隔），默认 SHA-256。本条目按 Botan/BoringSSL 测试口径原样使用传入的 label，"tls13 " 前缀由调用方自行拼接，不做隐式添加。官方向量（BoringSSL 生成）通过。',
    enc: function (b, k, p, fmt) {
      var a = String(p === undefined || p === null ? '' : p).split(';'), _i; for (_i = 0; _i < a.length; _i++) a[_i] = a[_i].trim(); while (a.length < 4) a.push('');
      var label = a[0] || '';
      var ctx = hx(a[1]);
      var L = parseInt(a[2], 10); if (!(L > 0)) L = 32;
      var hn = pickHash(a[3]);
      var lb = new Uint8Array(label.length), i;
      for (i = 0; i < label.length; i++) lb[i] = label.charCodeAt(i) & 255;
      var pre = new Uint8Array(3 + lb.length + 1);
      pre[0] = (L >> 8) & 255; pre[1] = L & 255; pre[2] = lb.length & 255;
      pre.set(lb, 3); pre[3 + lb.length] = ctx.length & 255;
      var prk = hx(k); if (!prk.length) prk = toB(k);
      return G('bytesOut')(hkdfExpand(prk, cat(pre, ctx), L, hn), fmt);
    }
  });

  /* ================= 3) RFC 6979 确定性签名 ================= */
  var DSA_DEF_P = '86F5CA03DCFEB225063FF830A0C769B9DD9D6153AD91D7CE27F787C43278B447E6533B86B18BED6E8A48B784A14C252C5BE0DBF60B86D6385BD2F12FB763ED8873ABFD3F5BA2E0A8C0A59082EAC056935E529DAF7C610467899C77ADEDFC846C881870B7B19B2B58F9BE0521A17002E3BDD6B86685EE90B3D9A1B02B782B1779';
  var DSA_DEF_Q = '996F967F6C8E388D9E28D01E205FBA957A5698B1';
  var DSA_DEF_G = '07B0F92546150B62514BB771E2A0C0CE387F03BDA6C56B505209FF25FD3C133D89BBCD97E904E09114D9A7DEFDEADFC9078EA544D2E401AEECC40BB9FBBF78FD87995A10A1C27CB7789B594BA7EFB5C4326A9FE59A070E136DB77175464ADCA417BE5DCE2F40D10A46A3A3943F26AB7FD9C0398FF8C76EE0A56826A8A88F1DBD';
  push({
    id: 'dsa-det', name: '确定性 DSA（RFC 6979）', group: '数字签名',
    key: true, param: true,
    info: 'DSA 签名，nonce k 由 RFC 6979 的 HMAC_DRBG 从私钥与消息哈希确定性导出——随机 k 一旦重复或可预测，两次签名即可解出私钥，确定性方案彻底根除该风险。密钥栏填私钥 x（Hex）；参数栏写 "哈希名[,P][,Q][,G]"，留空用 RFC 6979 A.2.1 的 1024 位示例参数（仅用于复现向量，1024 位已不满足当前安全强度，勿用于生产）。官方向量（RFC 6979 A.2.x，Msg=sample/test，SHA-1/256/512）通过。',
    enc: function (b, k, p, fmt) {
      var a = splitP(p, 4);
      var hn = pickHash(a[0]);
      var P = a[1] ? bigFromHex(a[1]) : bigFromHex(DSA_DEF_P);
      var Q = a[2] ? bigFromHex(a[2]) : bigFromHex(DSA_DEF_Q);
      var Gg = a[3] ? bigFromHex(a[3]) : bigFromHex(DSA_DEF_G);
      var x = bmod(bigFromHex(String(k || '')), Q);
      var qlen = Q.toString(2).length, rlen = (qlen + 7) >> 3;
      var h1 = HASH[hn](toB(b));
      var kk = rfc6979K(x, h1, Q, hn, qlen);
      var r = bmod(bpow(Gg, kk, P), Q);
      var e = bits2int(h1, qlen);
      var s = bmod(binv(kk, Q) * (e + x * r), Q);
      return G('bytesOut')(hx(toHex(int2oct(r, rlen)) + toHex(int2oct(s, rlen))), fmt);
    }
  });

  ['p256', 'p384'].forEach(function (cid) {
    var label = cid === 'p256' ? 'P-256' : (cid === 'p384' ? 'P-384' : 'P-521');
    push({
      id: 'ecdsa-det-' + cid, name: '确定性 ECDSA ' + label + '（RFC 6979）', group: '数字签名',
      key: true, param: true,
      info: 'ECDSA（' + label + '）签名，nonce 改用 RFC 6979 确定性派生：k = HMAC_DRBG(私钥 x, 消息哈希)，不依赖随机数发生器。随机 k 一旦重复或可预测，两次签名即可解出私钥，确定性方案根除该风险。密钥栏填私钥（Hex）；参数栏填哈希名，留空 SHA-256。同一消息+同一私钥永远得到同一个签名，可当回归自检用；nonce 派生经 RFC 6979 官方向量验证，签名的椭圆曲线运算走项目既有实现。',
      enc: function (b, k, p, fmt) {
        var C = CURVES_DET[cid];
        var hn = pickHash(splitP(p, 1)[0]);
        var n = C.n, qlen = n.toString(2).length, rlen = (qlen + 7) >> 3;
        var x = bmod(bigFromHex(String(k || '')), n);
        var h1 = HASH[hn](toB(b));
        var kk = rfc6979K(x, h1, n, hn, qlen);
        var R = ecMul(C, kk, [C.gx, C.gy]);
        var r = bmod(R[0], n);
        var s = bmod(binv(kk, n) * (bits2int(h1, qlen) + r * x), n);
        return G('bytesOut')(hx(toHex(int2oct(r, rlen)) + toHex(int2oct(s, rlen))), fmt);
      }
    });
  });

  /* ================= 4) GOST R 34.10-2001 ================= */
  var GP = BigInt('0x8000000000000000000000000000000000000000000000000000000000000431');
  var GA = 0x7n;
  var GQ = BigInt('0x8000000000000000000000000000000150FE8A1892976154C59CFC193ACCF5B3');
  var GGX = 2n, GGY = BigInt('0x8E2A8A0E65147D4BD6316030E16D19C85C97F0A9CA267122B96ABBCEA7E8FC8');
  push({
    id: 'gost3410-2001', name: 'GOST R 34.10-2001 签名', group: '数字签名',
    key: true, param: true,
    info: '俄罗斯 GOST R 34.10-2001 数字签名（RFC 5832）。摘要按小端解析为整数 e（GOST 体系惯例，与大端体系相反）；C = k·G，r = C.x mod q，s = (r·x + k·e) mod q；签名序列化为 s || r，各 32 字节大端。参数栏写 "nonceHex[,raw]"：给 nonce 可复现官方向量，留空则用系统随机 nonce；含 raw 时输入内容直接当作 32 字节摘要（Hex），否则先做 SHA-256。官方向量（RFC 5283 参数集）通过。',
    enc: function (b, k, p, fmt) {
      var a = splitP(p, 2);
      var kk = a[0] ? bigFromHex(a[0]) : (randBelow(GQ - 2n) + 1n);
      var dig, i;
      if (a[1] && a[1].toLowerCase() === 'raw') { dig = hx(String(b)); if (!dig.length) dig = toB(b); }
      else dig = HASH['SHA-256'](toB(b));
      var e = 0n;
      for (i = dig.length - 1; i >= 0; i--) e = (e << 8n) | BigInt(dig[i]);
      e = bmod(e, GQ); if (e === 0n) e = 1n;
      var C = ecMul({ p: GP, a: GA }, BigInt(kk), [GGX, GGY]);
      var r = bmod(C[0], GQ);
      var s = bmod(r * bigFromHex(String(k || '')) + BigInt(kk) * e, GQ);
      return G('bytesOut')(hx(toHex(int2oct(s, 32)) + toHex(int2oct(r, 32))), fmt);
    }
  });

  /* ---------- 哈希自检：SHA-1/256/512 的已知值 ---------- */
  if (typeof globalThis !== 'undefined') {
    globalThis.__DETSIG_SELFTEST = function () {
      var t = [
        ['SHA-1', 'abc', 'a9993e364706816aba3e25717850c26c9cd0d89d'],
        ['SHA-256', 'abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
        ['SHA-512', 'abc', 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f']
      ], bad = [];
      t.forEach(function (x) {
        var g = toHex(HASH[x[0]](new Uint8Array([97, 98, 99])));
        if (g !== x[2]) bad.push(x[0] + ' got ' + g.slice(0, 24));
      });
      return bad;
    };
  }
})();
