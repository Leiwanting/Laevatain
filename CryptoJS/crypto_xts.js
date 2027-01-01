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
  

  function aesBlock(enc, key, b) {
    var ks = aesExpandKey(key);
    return enc ? aesEncryptBlockJS(b, ks) : aesDecryptBlockJS(b, ks);
  }
  function xtsMulAlpha(t) {
    
    var o = new Uint8Array(16), carry = 0, i;
    for (i = 0; i < 16; i++) {
      var v = t[i];
      o[i] = ((v << 1) | carry) & 0xff;
      carry = (v >> 7) & 1;
    }
    if (carry) o[0] ^= 0x87;
    return o;
  }
  function xor16(a, b) { var o = new Uint8Array(16); for (var i = 0; i < 16; i++) o[i] = a[i] ^ b[i]; return o; }

  function xtsCrypt(pt, key, tweakLe, encrypt) {
    var ks = key.length / 2, k1 = key.subarray(0, ks), k2 = key.subarray(ks);
    var T = aesBlock(true, k2, tweakLe);
    var out = new Uint8Array(pt.length);
    var n = Math.floor(pt.length / 16), rem = pt.length % 16;
    var i, j;
    if (rem === 0) {
      for (j = 0; j < n; j++) {
        var blk = pt.subarray(j * 16, j * 16 + 16);
        var x = xor16(blk, T);
        var y = aesBlock(encrypt, k1, x);
        for (i = 0; i < 16; i++) out[j * 16 + i] = y[i] ^ T[i];
        T = xtsMulAlpha(T);
      }
      return out;
    }

    if (n < 1) throw new Error('XTS 至少需要 16 字节（1 个完整块）');
    var m = n - 1;                                   
    for (j = 0; j < m; j++) {
      var blk2 = pt.subarray(j * 16, j * 16 + 16);
      var y2 = aesBlock(encrypt, k1, xor16(blk2, T));
      for (i = 0; i < 16; i++) out[j * 16 + i] = y2[i] ^ T[i];
      T = xtsMulAlpha(T);
    }
    var Tm1 = xtsMulAlpha(T);
    var pm = pt.subarray(m * 16, m * 16 + 16);
    var tail = pt.subarray((m + 1) * 16);            
    if (encrypt) {
      var CC = aesBlock(true, k1, xor16(pm, T));
      for (i = 0; i < 16; i++) CC[i] ^= T[i];
      var ppIn = new Uint8Array(16);
      for (i = 0; i < rem; i++) ppIn[i] = tail[i];
      for (i = rem; i < 16; i++) ppIn[i] = CC[i];
      var PP = aesBlock(true, k1, xor16(ppIn, Tm1));
      for (i = 0; i < 16; i++) out[m * 16 + i] = PP[i] ^ Tm1[i];
      for (i = 0; i < rem; i++) out[(m + 1) * 16 + i] = CC[i];
    } else {
      var PPc = new Uint8Array(16);
      for (i = 0; i < 16; i++) PPc[i] = pm[i];       
      var tmp = aesBlock(false, k1, xor16(PPc, Tm1));
      for (i = 0; i < 16; i++) tmp[i] ^= Tm1[i];     
      var CCfull = new Uint8Array(16);
      for (i = 0; i < rem; i++) CCfull[i] = tail[i]; 
      for (i = rem; i < 16; i++) CCfull[i] = tmp[i];
      var Pm_ = aesBlock(false, k1, xor16(CCfull, T));
      for (i = 0; i < 16; i++) out[m * 16 + i] = Pm_[i] ^ T[i];
      for (i = 0; i < rem; i++) out[(m + 1) * 16 + i] = tmp[i];
    }
    return out;
  }

  function parseTweak(p) {
    p = String(p == null ? '' : p).trim();
    var t = new Uint8Array(16);
    if (!p) return t;
    if (/^0x[0-9a-fA-F]+$/.test(p) || /^\d+$/.test(p)) {
      var v = BigInt(p);
      for (var i = 0; i < 16; i++) { t[i] = Number(v & 0xffn); v >>= 8n; }   
      return t;
    }
    var b = hexToBytes(p.replace(/\s/g, ''));
    if (b.length > 16) throw new Error('tweak 最多 16 字节');
    var o = new Uint8Array(16);
    
    for (var j = 0; j < b.length; j++) o[j] = b[b.length - 1 - j];
    return o;
  }
  function parseKey(k, want) {
    var b = hexToBytes(String(k || '').replace(/\s/g, ''));
    if (b.length !== want * 2) throw new Error('密钥需 ' + (want * 2) + ' 字节（XTS-' + (want * 8) + '：两个 ' + want + ' 字节子密钥）');
    return b;
  }

  var G = '对称加密';
  reg({ id: 'aes-xts-128', name: 'AES-XTS-128（磁盘扇区加密）', group: G, key: true, param: true,
    keyLabel: '密钥（32 字节 Hex = 两个 AES-128 子密钥）', paramLabel: '扇区号（十进制或 0x 前缀，如 0）', paramOptional: true,
    info: 'IEEE 1619 磁盘加密模式，BitLocker / FileVault / LUKS 使用。同一明文在不同扇区产生不同密文——这是它防"水印攻击"的关键。已与 OpenSSL（Python cryptography）交叉验证。',
    enc: function (b, k, p, fmt) { return bytesOut(xtsCrypt(b, parseKey(k, 16), parseTweak(p), true), fmt); },
    dec: function (s, k, p, fmt) { return xtsCrypt(bytesIn(String(s), fmt), parseKey(k, 16), parseTweak(p), false); } });

  reg({ id: 'aes-xts-256', name: 'AES-XTS-256（磁盘扇区加密）', group: G, key: true, param: true,
    keyLabel: '密钥（64 字节 Hex = 两个 AES-256 子密钥）', paramLabel: '扇区号（十进制或 0x 前缀，如 0）', paramOptional: true,
    info: 'AES-256 版本 XTS，密钥 64 字节。已与 OpenSSL（Python cryptography）交叉验证。',
    enc: function (b, k, p, fmt) { return bytesOut(xtsCrypt(b, parseKey(k, 32), parseTweak(p), true), fmt); },
    dec: function (s, k, p, fmt) { return xtsCrypt(bytesIn(String(s), fmt), parseKey(k, 32), parseTweak(p), false); } });

  globalThis.XTS = { xtsCrypt: xtsCrypt, xtsMulAlpha: xtsMulAlpha, parseTweak: parseTweak };
})();
