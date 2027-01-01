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
  if (typeof reg !== 'function') { console.error('crypto_proto_a.js 需要在算法注册框架之后加载'); return; }

  
  function _xor(a, b) {
    var n = Math.min(a.length, b.length), o = new Uint8Array(n), i;
    for (i = 0; i < n; i++) o[i] = a[i] ^ b[i];
    return o;
  }
  function _zeros(n) { return new Uint8Array(n); }
  function _rand(n) {
    return lsctRandomBytes(n);
  }
  function _hex(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
    return s;
  }
  function _u8(s) { return typeof strToBytes === 'function' ? strToBytes(s) : new TextEncoder().encode(s); }
  function _str(b) { return typeof bytesToStr === 'function' ? bytesToStr(b) : new TextDecoder().decode(b); }

  function hsalsa20(key, nonce16) {
    if (key.length !== 32) throw new Error('XSalsa20 密钥必须 32 字节');
    if (nonce16.length !== 16) throw new Error('HSalsa20 nonce 必须 16 字节');
    var st = new Uint32Array(16), i;
    st[0] = 0x61707865;
    for (i = 0; i < 4; i++) st[1 + i] = readU32LE(key, i * 4);
    st[5] = 0x3320646e;
    st[6] = readU32LE(nonce16, 0); st[7] = readU32LE(nonce16, 4);
    st[8] = readU32LE(nonce16, 8); st[9] = readU32LE(nonce16, 12);
    st[10] = 0x79622d32;
    for (i = 0; i < 4; i++) st[11 + i] = readU32LE(key, 16 + i * 4);
    st[15] = 0x6b206574;
    var x = new Uint32Array(st), r;
    for (r = 0; r < 10; r++) {
      

      salsaQR(x, 0, 4, 8, 12); salsaQR(x, 5, 9, 13, 1);
      salsaQR(x, 10, 14, 2, 6); salsaQR(x, 15, 3, 7, 11);
      salsaQR(x, 0, 1, 2, 3); salsaQR(x, 5, 6, 7, 4);
      salsaQR(x, 10, 11, 8, 9); salsaQR(x, 15, 12, 13, 14);
    }
    

    var out = new Uint8Array(32);
    var idx = [0, 5, 10, 15, 6, 7, 8, 9];
    for (i = 0; i < 8; i++) writeU32LE(x[idx[i]], out, i * 4);
    return out;
  }
  function xsalsa20Stream(key, nonce24, len) {
    if (nonce24.length !== 24) throw new Error('XSalsa20 nonce 必须 24 字节');
    var sub = hsalsa20(key, nonce24.subarray(0, 16));
    var n8 = nonce24.subarray(16, 24);
    var out = new Uint8Array(len), ks, ctr = 0n, i, j;
    for (i = 0; i < len; i += 64) {
      ks = salsa20Keystream(sub, n8, ctr++);
      var n = Math.min(64, len - i);
      for (j = 0; j < n; j++) out[i + j] = ks[j];
    }
    return out;
  }
  function xsalsa20Crypt(data, key, nonce24) {
    return _xor(data, xsalsa20Stream(key, nonce24, data.length));
  }

  
  function secretboxSeal(msg, key32, nonce24) {
    var ks = xsalsa20Stream(key32, nonce24, 32 + msg.length);
    var polyKey = ks.subarray(0, 32);
    var ct = _xor(msg, ks.subarray(32));
    var tag = poly1305Mac(ct, polyKey);
    return { box: concatBytes(tag, ct), tag: tag, ct: ct };
  }
  function secretboxOpen(box, key32, nonce24) {
    if (box.length < 16) throw new Error('secretbox 数据太短');
    var tag = box.subarray(0, 16), ct = box.subarray(16);
    var ks = xsalsa20Stream(key32, nonce24, 32 + ct.length);
    var t2 = poly1305Mac(ct, ks.subarray(0, 32));
    if (_hex(t2) !== _hex(tag)) throw new Error('secretbox 认证失败：密钥或 nonce 不匹配，或密文被篡改');
    return _xor(ct, ks.subarray(32));
  }

  function boxBeforenm(sk, pk) {
    return hsalsa20(x25519ScalarMult(sk, pk), _zeros(16));
  }
  function pubFromSk(sk) { return x25519ScalarMult(sk, _x25519Base()); }
  function _x25519Base() {
    var b = new Uint8Array(32); b[0] = 9; return b;
  }

  
  function hchacha20(key, nonce16) {
    if (key.length !== 32) throw new Error('XChaCha20 密钥必须 32 字节');
    if (nonce16.length !== 16) throw new Error('HChaCha20 nonce 必须 16 字节');
    var x = new Uint32Array(16), i;
    x[0] = 0x61707865; x[1] = 0x3320646e; x[2] = 0x79622d32; x[3] = 0x6b206574;
    for (i = 0; i < 8; i++) x[4 + i] = readU32LE(key, i * 4);
    for (i = 0; i < 4; i++) x[12 + i] = readU32LE(nonce16, i * 4);
    var w = new Uint32Array(x), r;
    for (r = 0; r < 10; r++) {
      chachaQuarter(w, 0, 4, 8, 12); chachaQuarter(w, 1, 5, 9, 13);
      chachaQuarter(w, 2, 6, 10, 14); chachaQuarter(w, 3, 7, 11, 15);
      chachaQuarter(w, 0, 5, 10, 15); chachaQuarter(w, 1, 6, 11, 12);
      chachaQuarter(w, 2, 7, 8, 13); chachaQuarter(w, 3, 4, 9, 14);
    }
    var out = new Uint8Array(32);
    for (i = 0; i < 4; i++) writeU32LE(w[i], out, i * 4);
    for (i = 0; i < 4; i++) writeU32LE(w[12 + i], out, 16 + i * 4);
    return out;
  }
  function xchacha20Stream(key, nonce24, len) {
    if (nonce24.length !== 24) throw new Error('XChaCha20 nonce 必须 24 字节');
    var sub = hchacha20(key, nonce24.subarray(0, 16));
    var c12 = new Uint8Array(12);
    c12.set(nonce24.subarray(16, 24), 4);
    return chacha20Stream(sub, c12, 0, len);
  }
  function xchacha20Crypt(data, key, nonce24) {
    return _xor(data, xchacha20Stream(key, nonce24, data.length));
  }
  
  function xchacha20Poly1305Encrypt(plain, key, nonce24, aad) {
    var sub = hchacha20(key, nonce24.subarray(0, 16));
    var c12 = new Uint8Array(12);
    c12.set(nonce24.subarray(16, 24), 4);
    return chacha20Poly1305Encrypt(plain, sub, c12, aad || new Uint8Array(0));
  }
  function xchacha20Poly1305Decrypt(ct, tag, key, nonce24, aad) {
    var sub = hchacha20(key, nonce24.subarray(0, 16));
    var c12 = new Uint8Array(12);
    c12.set(nonce24.subarray(16, 24), 4);
    return chacha20Poly1305Decrypt(ct, tag, sub, c12, aad || new Uint8Array(0));
  }

  
  function _le64(n) {
    var b = new Uint8Array(8), v = n;
    for (var i = 0; i < 8; i++) { b[i] = Number(v & 0xffn); v >>= 8n; }
    return b;
  }
  function pae(pieces) {
    var out = _le64(BigInt(pieces.length)), i;
    for (i = 0; i < pieces.length; i++) {
      out = concatBytes(out, _le64(BigInt(pieces[i].length)));
      out = concatBytes(out, pieces[i]);
    }
    return out;
  }
  
  function b64u(b) {
    if (typeof b64urlEncode === 'function') {
      var r = b64urlEncode(b);
      return typeof r === 'string' ? r : _str(r);
    }
    return null;
  }
  

  function b64uPad(b) {
    var s = typeof bytesToBase64 === 'function' ? bytesToBase64(b) : null;
    if (!s) return b64u(b);
    return s.replace(/\+/g, '-').replace(/\//g, '_');
  }
  function b64uDec(s) {
    if (typeof b64urlDecode === 'function') return b64urlDecode(s);
    return null;
  }

  
  function aes128CbcEncrypt(plain, key16, iv16) {
    var ks = aesExpandKey(key16);
    var encFn = function (blk) { return aesEncryptBlockJS(blk, ks); };
    return cbcEnc(plain, 16, encFn, 'PKCS7', iv16);
  }
  function aes128CbcDecrypt(ct, key16, iv16) {
    var ks = aesExpandKey(key16);
    var decFn = (typeof aesDecryptBlockJS === 'function')
      ? function (blk) { return aesDecryptBlockJS(blk, ks); }
      : null;
    if (!decFn) throw new Error('缺少 AES 解密块函数');
    return cbcDec(ct, 16, decFn, 'PKCS7', iv16);
  }
  function fernetEncrypt(payload, key32, tsSec, iv16) {
    if (key32.length !== 32