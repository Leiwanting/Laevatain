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
  var K = global.KASUMI;

  function xor16(a, b, v) {
    var o = new Uint8Array(16), i;
    for (i = 0; i < 16; i++) o[i] = a[i] ^ b[i] ^ (v === undefined ? 0 : v);
    return o;
  }
  function constBytes(v, n) { var a = new Uint8Array(n), i; for (i = 0; i < n; i++) a[i] = v; return a; }
  function xor8(a, b) { var o = new Uint8Array(8), i; for (i = 0; i < 8; i++) o[i] = a[i] ^ b[i]; return o; }
  function u8(hexs) { var a = [], i; for (i = 0; i < hexs.length; i += 2) a.push(parseInt(hexs.substr(i, 2), 16)); return new Uint8Array(a); }
  function toHex(b) { return Array.prototype.map.call(b, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }

  
  function f8(CK, count, bearer, direction, ibs, lengthBits) {
    var KM = constBytes(0x55, 16);
    var modKey = xor16(CK, KM);
    
    var A = new Uint8Array(8);
    A[0] = (count >>> 24) & 255; A[1] = (count >>> 16) & 255;
    A[2] = (count >>> 8) & 255;  A[3] = count & 255;
    A[4] = ((bearer & 0x1F) << 3) | ((direction & 1) << 2);
    A[5] = A[6] = A[7] = 0;
    A = K.kasumiEnc(A, modKey);                 

    var blocks = Math.ceil(lengthBits / 64);
    var ks = [], n, i;
    var prev = new Uint8Array(8);
    for (n = 1; n <= blocks; n++) {
      var inb = new Uint8Array(8), cnt = n - 1;
      for (i = 0; i < 8; i++) inb[i] = A[i] ^ prev[i];
      inb[7] ^= (cnt & 0xFF);                   
      var ksb = K.kasumiEnc(inb, CK);
      ks.push(ksb);
      prev = ksb;
    }
    var outBytes = Math.ceil(lengthBits / 8);
    var out = new Uint8Array(outBytes);
    for (i = 0; i < outBytes; i++) {
      out[i] = ibs[i] ^ ks[Math.floor(i / 8)][i % 8];
    }
    return out;
  }

  
  function f9(IK, count, fresh, direction, msg, lengthBits) {
    

    var key1 = IK;
    var key2 = xor16(IK, constBytes(0xAA, 16));

    
    var totalBits = 64 + lengthBits + 1 + 1;    
    var padBytes = Math.ceil(totalBits / 8);
    var ps = new Uint8Array(padBytes);
    var i;
    ps[0] = (count >>> 24) & 255; ps[1] = (count >>> 16) & 255;
    ps[2] = (count >>> 8) & 255;  ps[3] = count & 255;
    ps[4] = (fresh >>> 24) & 255; ps[5] = (fresh >>> 16) & 255;
    ps[6] = (fresh >>> 8) & 255;  ps[7] = fresh & 255;
    for (i = 0; i < Math.ceil(lengthBits / 8); i++) ps[8 + i] = msg[i];
    
    var bitPos = 64 + lengthBits;
    ps[Math.floor(bitPos / 8)] |= (direction & 1) << (7 - (bitPos % 8));
    bitPos++;
    ps[Math.floor(bitPos / 8)] |= 1 << (7 - (bitPos % 8));

    var acc = new Uint8Array(8), state = new Uint8Array(8);
    for (i = 0; i < padBytes; i += 8) {
      var blk = ps.slice(i, i + 8);
      state = K.kasumiEnc(xor8(blk, state), key1);
      acc = xor8(acc, state);
    }
    var fin = K.kasumiEnc(acc, key2);
    return fin.slice(0, 4);
  }

  global.KASUMI_MODE = { f8: f8, f9: f9 };

  
  if (typeof reg === 'function') {
    function parseKey(k) {
      var s = String(k || '').replace(/\s|:/g, '');
      if (/^[0-9a-fA-F]{32}$/.test(s)) return u8(s);
      throw new Error('密钥须为 32 位十六进制（16 字节）');
    }
    function parseTriple(p, n, maskB) {
      var parts = String(p || '').split(',');
      if (parts.length < n) throw new Error('参数须形如 ' + (n === 3 ? 'COUNT,BEARER,DIRECTION' : 'COUNT,FRESH,DIRECTION') + '（十六进制）');
      function hx(name, v, max) {
        var s = String(v).trim();
        if (!/^[0-9a-fA-F]+$/.test(s))
          throw new Error('KASUMI 参数 ' + name + ' 需十六进制整数，收到 "' + s + '"');
        var x = parseInt(s, 16);
        if (!isFinite(x) || (max !== undefined && x > max))
          throw new Error('KASUMI 参数 ' + name + ' 超出范围：' + s);
        return x;
      }
      var a = hx('COUNT', parts[0], 0xffffffff);
      var b = hx('BEARER/FRESH', parts[1], maskB);
      var d = hx('DIRECTION', parts[2], 1);
      /* 第 4 段留空 = 按输入长度自动定长；填了就必须是十进制整数，不静默归 0。 */
      var len = (parts.length > 3 && String(parts[3]).trim() !== '')
        ? lsctStrictInt(parts[3], 'KASUMI 比特长度', 0, 100000000) : 0;
      return [a >>> 0, b & maskB, d & 1, len];
    }
    

    function entryBytes(b, fmt) {
      if (b instanceof Uint8Array || ArrayBuffer.isView(b)) return new Uint8Array(b);
      var s = String(b === undefined || b === null ? '' : b), f = fmt || 'hex';
      if (/^(hex|hexupper|hexsp|hexcol)$/.test(f)) {
        var t = s.replace(/[\s:,_]/g, '').replace(/^0[xX]/, '');
        if (!/^[0-9a-fA-F]*$/.test(t) || t.length % 2)
          throw new Error('输入不是合法 Hex：需偶数位十六进制字符（当前 ' + t.length + ' 位）');
        s = t;
      }
      try { return bytesIn(s, f); }
      catch (e) { throw new Error('输入不是合法的 ' + f + ' 编码：' + e.message); }
    }
    

    function bitLen(p, b, maskB) { var t = parseTriple(p, 3, maskB); return t[3] > 0 ? t[3] : b.length * 8; }
    reg({
      id: 'kasumi_f8', name: 'KASUMI f8（3GPP 机密性算法）', group: '对称加密',
      key: true, param: true,
      keyLabel: 'CK 机密性密钥（32 位十六进制）',
      paramLabel: 'COUNT,BEARER,DIRECTION[,比特长度]（十六进制，如 72A4F20F,0C,1,798）',
      info: '3GPP TS 35.201 的 f8 机密性算法：以 KASUMI 为核心的类 OFB 流密码，用于 UMTS 空口加密。初始化用 CK⊕0x55… 修正密钥，生成密钥流改用原始 CK。已用 TS 35.203 官方测试集验证（Test Set 1 的 13 块密钥流逐字节一致，2–5 往返一致）。按整字节处理，加解密同为异或。',
      enc: function (b, k, p, f) {
        var t = parseTriple(p, 3, 0x1F), ib = entryBytes(b, f);
        return bytesOut(f8(parseKey(k), t[0], t[1], t[2], ib, bitLen(p, ib, 0x1F)), f);
      },
      dec: function (b, k, p, f) {
        var t = parseTriple(p, 3, 0x1F), ib = entryBytes(b, f);
        
        return f8(parseKey(k), t[0], t[1], t[2], ib, bitLen(p, ib, 0x1F));
      }
    });
    reg({
      id: 'kasumi_f9', name: 'KASUMI f9（3GPP 完整性算法）', group: '单向哈希',
      key: true, param: true,
      keyLabel: 'IK 完整性密钥（32 位十六进制）',
      paramLabel: 'COUNT,FRESH,DIRECTION[,比特长度]（十六进制，如 38A6F056,05D2EC49,0,189）',
      info: '3GPP TS 35.201 的 f9 完整性算法：基于 KASUMI 的 CBC-MAC，输出 32 位 MAC-I，用于 UMTS 信令完整性。填充为 COUNT‖FRESH‖MESSAGE‖DIRECTION‖1‖0…0。⚠ 与 f8 的密钥修正不同：主循环用原始 IK，仅最后一步换 IK⊕0xAA…。已用 TS 35.203 官方测试集验证（F63BD72C / A9DAF1FF）。',
      enc: function (b, k, p, f) {
        var t = parseTriple(p, 3, 0xFFFFFFFF), ib = entryBytes(b, f);
        return bytesOut(f9(parseKey(k), t[0], t[1] >>> 0, t[2], ib, bitLen(p, ib, 0xFFFFFFFF)), f);
      }
    });
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = global.KASUMI_MODE;
})(typeof window !== 'undefined' ? window : globalThis);
