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
  function G(n) { return (typeof window !== 'undefined' ? window : globalThis)[n]; }
  var aesMake = G('aesMakeBlockFn');
  if (typeof aesMake !== 'function' || typeof reg !== 'function') return;

  var M128 = (1n << 128n) - 1n;
  
  var MODN = (1n << 127n) | (1n << 126n) | (1n << 121n) | 1n;
  
  var PVC = (1n << 127n) | (1n << 124n) | (1n << 121n) | (1n << 114n) | 1n;

  
  function hexToBytes(s) {
    s = (s || '').replace(/[^0-9a-fA-F]/g, '');
    if (s.length % 2) throw new Error('十六进制长度必须为偶数');
    var o = new Uint8Array(s.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16);
    return o;
  }
  function bytesToHex(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16);
    return s;
  }
  function cat() {
    var tot = 0, i;
    for (i = 0; i < arguments.length; i++) tot += arguments[i].length;
    var o = new Uint8Array(tot), p = 0;
    for (i = 0; i < arguments.length; i++) { o.set(arguments[i], p); p += arguments[i].length; }
    return o;
  }
  function xor(a, b) {
    var o = new Uint8Array(a.length);
    for (var i = 0; i < a.length; i++) o[i] = a[i] ^ b[i];
    return o;
  }
  
  function leInt(b) {
    var v = 0n;
    for (var i = b.length - 1; i >= 0; i--) v = (v << 8n) | BigInt(b[i]);
    return v;
  }
  function leBytes(v, n) {
    var o = new Uint8Array(n || 16);
    for (var i = 0; i < o.length; i++) { o[i] = Number(v & 0xffn); v >>= 8n; }
    return o;
  }
  

  function pad16(s) { return cat(s, new Uint8Array((16 - (s.length % 16)) % 16)); }

  
  function gfMul(a, b) {
    var p = 0n, i;
    for (i = 0; i < 128; i++) {
      if (b & 1n) p ^= a;
      b >>= 1n;
      var carry = (a >> 127n) & 1n;
      a = (a << 1n) & M128;
      if (carry) a ^= MODN;
    }
    return p;
  }

  
  function polyval(key, message) {
    if (message.length % 16 !== 0) throw new Error('POLYVAL 输入必须是 16 字节的整数倍');
    var hpoly = gfMul(leInt(key), PVC);
    var acc = 0n;
    for (var i = 0; i < message.length; i += 16) {
      acc ^= leInt(message.subarray(i, i + 16));
      acc = gfMul(acc, hpoly);
    }
    return leBytes(acc);
  }

  
  function hHash(hashKey, message, tweak) {
    var awkward = message.length % 16 !== 0;
    var lengthint = tweak.length * 8 * 2 + 2;
    if (awkward) lengthint += 1;
    var blocks = leBytes(BigInt(lengthint));
    blocks = cat(blocks, pad16(tweak));
    blocks = cat(blocks, awkward ? pad16(cat(message, new Uint8Array([1]))) : message);
    return polyval(hashKey, blocks);
  }

  
  function xctrGen(len, nonce, aes) {
    var out = new Uint8Array(len), p = 0, count = 0, i, n;
    while (p < len) {
      count++;
      var cb = leBytes(BigInt(count), nonce.length);
      var blk = new Uint8Array(nonce.length);
      for (i = 0; i < nonce.length; i++) blk[i] = nonce[i] ^ cb[i];
      var e = aes.enc(blk);
      n = Math.min(16, len - p);
      for (i = 0; i < n; i++) out[p + i] = e[i];
      p += n;
    }
    return out;
  }

  
  function hctr2Setup(key) {
    var aes = aesMake(key);
    return { aes: aes, hk: aes.enc(leBytes(0n)), l: aes.enc(leBytes(1n)) };
  }
  function hctr2Encrypt(pt, key, tweak) {
    if (pt.length < 16) throw new Error('HCTR2 输入至少 16 字节（一个块），实得 ' + pt.length + ' 字节');
    var S = hctr2Setup(key);
    var m = pt.subarray(0, 16), n = pt.subarray(16);
    var mm = xor(m, hHash(S.hk, n, tweak));
    var uu = S.aes.enc(mm);
    var s = xor(xor(mm, uu), S.l);
    var v = xor(n, xctrGen(n.length, s, S.aes));
    var u = xor(uu, hHash(S.hk, v, tweak));
    return cat(u, v);
  }
  function hctr2Decrypt(ct, key, tweak) {
    if (ct.length < 16) throw new Error('HCTR2 密文至少 16 字节（一个块），实得 ' + ct.length + ' 字节');
    var S = hctr2Setup(key);
    var u = ct.subarray(0, 16), v = ct.subarray(16);
    var uu = xor(u, hHash(S.hk, v, tweak));
    var mm = S.aes.dec(uu);
    var s = xor(xor(mm, uu), S.l);
    var n = xor(v, xctrGen(v.length, s, S.aes));
    var m = xor(mm, hHash(S.hk, n, tweak));
    return cat(m, n);
  }

  globalThis.__hctr2Kat = {
    enc: hctr2Encrypt, dec: hctr2Decrypt, polyval: polyval, gfMul: gfMul,
    hHash: hHash, xctrGen: xctrGen, leInt: leInt, leBytes: leBytes, cat: cat, xor: xor
  };
})();
