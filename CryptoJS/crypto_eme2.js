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

  function hexToBytes(s) {
    s = (s || '').replace(/[^0-9a-fA-F]/g, '');
    if (s.length % 2) throw new Error('十六进制长度必须为偶数');
    var o = new Uint8Array(s.length / 2);
    for (var i = 0; i < o.length; i++) {
      var v = parseInt(s.substr(i * 2, 2), 16);
      if (isNaN(v)) throw new Error('非法十六进制：' + s.substr(i * 2, 2));
      o[i] = v;
    }
    return o;
  }
  function bytesToHex(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16);
    return s;
  }
  function xor16(a, b) {
    var o = new Uint8Array(16);
    for (var i = 0; i < 16; i++) o[i] = a[i] ^ b[i];
    return o;
  }
  
  function crank(b) {
    var v = 0n, i;
    for (i = 15; i >= 0; i--) v = (v << 8n) | BigInt(b[i]);
    var carry = (v >> 127n) & 1n;
    v = (v << 1n) & M128;
    if (carry) v ^= 0x87n;
    var o = new Uint8Array(16);
    for (i = 0; i < 16; i++) { o[i] = Number(v & 0xffn); v >>= 8n; }
    return o;
  }

  
  function eme2Tstar(aes, Kad, ad) {
    if (!ad.length) return aes.enc(Kad.slice());
    var T = new Uint8Array(16), kad = Kad.slice(), i;
    for (i = 0; i < ad.length / 16; i++) {
      kad = crank(kad);
      var blk = new Uint8Array(16);
      for (var j = 0; j < 16; j++) blk[j] = ad[i * 16 + j];
      var t = xor16(aes.enc(xor16(kad, blk)), kad);
      T = xor16(T, t);
    }
    return T;
  }

  
  function eme2Crypt(key, pt, ad, encrypt) {
    if (key.length !== 48) throw new Error('EME2-AES-128 密钥需 48 字节（Kad‖Kecb‖Kaes）');
    if (pt.length < 16) throw new Error('EME2 明文至少 16 字节');
    if (pt.length % 16 !== 0) throw new Error('EME2 明文长度必须是 16 字节的整数倍（参考实现只定义整块行为）');
    if (ad.length % 16 !== 0) throw new Error('关联数据长度必须是 16 字节的整数倍');

    var Kad = key.subarray(0, 16), Kecb = key.subarray(16, 32), Kaes = key.subarray(32, 48);
    var aes = aesMake(Kaes);
    var m = pt.length / 16, i, j;
    var Tstar = eme2Tstar(aes, Kad, ad);

    var PPP = [], CCC = [], L = Kecb.slice();
    if (encrypt) {
      
      for (i = 0; i < m; i++) {
        var p = new Uint8Array(16);
        for (j = 0; j < 16; j++) p[j] = pt[i * 16 + j];
        PPP.push(aes.enc(xor16(L, p)));
        L = crank(L);
      }
      
      var MP = Tstar.slice();
      for (i = 0; i < m; i++) MP = xor16(MP, PPP[i]);
      var MC = aes.enc(MP), MC1 = MC.slice();
      var M0 = xor16(MP, MC), M = M0.slice(), M1 = M0.slice();
      var C0 = xor16(MC1, Tstar);
      for (i = 1; i < m; i++) {
        var ci;
        if (i % 128) {
          M = crank(M);
          ci = xor16(PPP[i], M);
        } else {
          var mp2 = xor16(PPP[i], M1);
          var mc2 = aes.enc(mp2);
          M = xor16(mp2, mc2);
          ci = xor16(mc2, M1);
        }
        CCC[i] = ci;
        C0 = xor16(C0, ci);
      }
      CCC[0] = C0;
      
      var out = new Uint8Array(pt.length);
      L = Kecb.slice();
      for (i = 0; i < m; i++) {
        var c = xor16(aes.enc(CCC[i]), L);
        for (j = 0; j < 16; j++) out[i * 16 + j] = c[j];
        L = crank(L);
      }
      return out;
    }

    
    L = Kecb.slice();
    for (i = 0; i < m; i++) {
      var c2 = new Uint8Array(16);
      for (j = 0; j < 16; j++) c2[j] = pt[i * 16 + j];
      CCC[i] = aes.dec(xor16(c2, L));
      L = crank(L);
    }
    var C0d = CCC[0].slice();
    for (i = 1; i < m; i++) C0d = xor16(C0d, CCC[i]);
    var MC1 = xor16(C0d, Tstar);
    var MPd = aes.dec(MC1);
    var M0d = xor16(MPd, MC1), Md = M0d.slice(), M1d = M0d.slice();
    for (i = 1; i < m; i++) {
      if (i % 128) {
        Md = crank(Md);
        PPP[i] = xor16(CCC[i], Md);
      } else {
        var mc3 = xor16(CCC[i], M1d);
        var mp3 = aes.dec(mc3);
        Md = xor16(mp3, mc3);
        PPP[i] = xor16(mp3, M1d);
      }
    }
    
    var xr = Tstar.slice();
    for (i = 1; i < m; i++) xr = xor16(xr, PPP[i]);
    PPP[0] = xor16(MPd, xr);
    var out2 = new Uint8Array(pt.length);
    L = Kecb.slice();
    for (i = 0; i < m; i++) {
      var pp = xor16(aes.dec(PPP[i]), L);
      for (j = 0; j < 16; j++) out2[i * 16 + j] = pp[j];
      L = crank(L);
    }
    return out2;
  }

  
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { eme2Crypt: eme2Crypt, crank: crank, bytesToHex: bytesToHex, hexToBytes: hexToBytes };
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__eme2 = { eme2Crypt: eme2Crypt, crank: crank, bytesToHex: bytesToHex, hexToBytes: hexToBytes };
  }
})();
