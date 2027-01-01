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

(function (global) {
  'use strict';

  function kconst(i) {
    if (i < 20) return 0x5A827999;
    if (i < 40) return 0x6ED9EBA1;
    if (i < 60) return 0x8F1BBCDC;
    return 0xCA62C1D6;
  }
  function rotl(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }
  function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }

  
  function expandKey(key) {
    var W = new Int32Array(80), i;
    for (i = 0; i < 16; i++) {
      var o = 4 * i;
      W[i] = (((key[o] || 0) << 24) | ((key[o + 1] || 0) << 16) |
              ((key[o + 2] || 0) << 8) | (key[o + 3] || 0)) | 0;
    }
    for (i = 16; i < 80; i++) {
      W[i] = rotl((W[i - 3] ^ W[i - 8] ^ W[i - 14] ^ W[i - 16]) | 0, 1) >>> 0;
    }
    return W;
  }

  function loadWords(b) {
    var w = new Int32Array(5), i;
    for (i = 0; i < 5; i++) w[i] = ((b[4 * i] << 24) | (b[4 * i + 1] << 16) |
                                    (b[4 * i + 2] << 8) | b[4 * i + 3]) | 0;
    return w;
  }
  function storeWords(w) {
    var b = new Uint8Array(20), i;
    for (i = 0; i < 5; i++) {
      b[4 * i] = (w[i] >>> 24) & 255; b[4 * i + 1] = (w[i] >>> 16) & 255;
      b[4 * i + 2] = (w[i] >>> 8) & 255; b[4 * i + 3] = w[i] & 255;
    }
    return b;
  }

  function f(i, b, c, d) {
    if (i < 20) return ((b & c) | ((~b) & d)) | 0;
    if (i < 40 || i >= 60) return (b ^ c ^ d) | 0;
    return ((b & c) | (b & d) | (c & d)) | 0;
  }

  
  function compressFwd(h, W) {
    var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], i;
    for (i = 0; i < 80; i++) {
      var t = (rotl(a, 5) + f(i, b, c, d) + e + W[i] + kconst(i)) | 0;
      

      e = d; d = c; c = rotl(b, 30) >>> 0; b = a; a = t;
    }
    return [a, b, c, d, e];
  }

  function compressBwd(out, W) {
    var a = out[0], b = out[1], c = out[2], d = out[3], e = out[4], i;
    for (i = 79; i >= 0; i--) {
      var oa = a, ob = b, oc = c, od = d;
      var ia = ob, ib = rotr(oc, 30) >>> 0, ic = od, id = e;
      var ie = (oa - rotl(ia, 5) - f(i, ib, ic, id) - W[i] - kconst(i)) | 0;
      a = ia; b = ib; c = ic; d = id; e = ie;
    }
    return [a, b, c, d, e];
  }

  function chk(b, n, what) {
    if (!b || b.length !== n) throw new Error('SHACAL-1 ' + what + '必须为 ' + n + ' 字节，收到 ' + (b ? b.length : 'null'));
  }
  function chkKey(key) {
    if (!key || key.length > 64) throw new Error('SHACAL-1 密钥最长 64 字节（512 位），收到 ' + (key ? key.length : 'null'));
  }

  function shacal1Enc(pt, key) { chk(pt, 20, '明文'); chkKey(key); return storeWords(compressFwd(loadWords(pt), expandKey(key))); }
  function shacal1Dec(ct, key) { chk(ct, 20, '密文'); chkKey(key); return storeWords(compressBwd(loadWords(ct), expandKey(key))); }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { shacal1Enc: shacal1Enc, shacal1Dec: shacal1Dec, expandKey: expandKey };
  }
  global.SHACAL1 = { shacal1Enc: shacal1Enc, shacal1Dec: shacal1Dec, expandKey: expandKey };
})(typeof window !== 'undefined' ? window : globalThis);
