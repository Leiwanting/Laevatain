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
  
  function sha1Bytes(msg) {
    var H = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    var ml = msg.length * 8;
    

    var total = Math.ceil((msg.length + 9) / 64) * 64;
    var buf = new Uint8Array(total);
    buf.set(msg);
    buf[msg.length] = 0x80;
    var dv = new DataView(buf.buffer);
    dv.setUint32(total - 8, Math.floor(ml / 4294967296));
    dv.setUint32(total - 4, ml >>> 0);
    var W = new Array(80);
    for (var off = 0; off < total; off += 64) {
      for (var t = 0; t < 16; t++) W[t] = dv.getUint32(off + t * 4);
      for (t = 16; t < 80; t++) {
        var v = W[t - 3] ^ W[t - 8] ^ W[t - 14] ^ W[t - 16];
        W[t] = (v << 1) | (v >>> 31);
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f, k, tmp;
      for (t = 0; t < 80; t++) {
        if (t < 20) { f = (b & c) | (~b & d); k = 0x5a827999; }
        else if (t < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
        else if (t < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
        else { f = b ^ c ^ d; k = 0xca62c1d6; }
        tmp = (((a << 5) | (a >>> 27)) + f + e + k + W[t]) >>> 0;
        e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = tmp;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0;
      H[3] = (H[3] + d) >>> 0; H[4] = (H[4] + e) >>> 0;
    }
    var out = new Uint8Array(20);
    var odv = new DataView(out.buffer);
    for (var i = 0; i < 5; i++) odv.setUint32(i * 4, H[i]);
    return out;
  }

  
  function hmacLocal(hashFn, blockSize, key, msg) {
    var k = key;
    if (k.length > blockSize) k = hashFn(k);
    var ipad = new Uint8Array(blockSize), opad = new Uint8Array(blockSize);
    for (var i = 0; i < blockSize; i++) {
      var kb = i < k.length ? k[i] : 0;
      ipad[i] = kb ^ 0x36; opad[i] = kb ^ 0x5c;
    }
    return hashFn(concatBytes(opad, hashFn(concatBytes(ipad, msg))));
  }
  function otpHmac(alg, key, msg) {
    if (alg === 'sha1') return hmacLocal(sha1Bytes, 64, key, msg);
    if (alg === 'sha256') return hmacLocal(sha256BytesSync, 64, key, msg);
    if (alg === 'sha512') return hmacLocal(sha512Digest, 128, key, msg);
    throw new Error('不支持的算法：' + alg + '（可选 sha1 / sha256 / sha512）');
  }

  
  var B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  function b32decode(s) {
    s = String(s).toUpperCase().replace(/[\s=]/g, '');
    var bits = 0, acc = 0, out = [];
    for (var i = 0; i < s.length; i++) {
      var v = B32.indexOf(s[i]);
      if (v < 0) throw new Error('Base32 含非法字符：' + s[i]);
      acc = (acc << 5) | v; bits += 5;
      if (bits >= 8) { out.push((acc >> (bits - 8)) & 0xff); bits -= 8; }
    }
    return new Uint8Array(out);
  }
  function b32encode(b) {
    var s = '', bits = 0, acc = 0;
    for (var i = 0; i < b.length; i++) {
      acc = (acc << 8) | b[i]; bits += 8;
      while (bits >= 5) { s += B32[(acc >> (bits - 5)) & 31]; bits -= 5; }
    }
    if (bits) s += B32[(acc << (5 - bits)) & 31];
    return s;
  }

  
  function parseSecret(s) {
    /* raw: takes the rest of the field verbatim - outer spaces are key bytes,
       not formatting, so recognise the prefix before any trimming. */
    var raw = String(s || '');
    if (/^\s*raw:/i.test(raw)) return strToBytes(raw.replace(/^\s+/, '').slice(4));
    s = raw.trim();
    if (!s) throw new Error('请在密钥栏填写共享密钥（Base32，或 hex:… / raw:…）');
    if (/^hex:/i.test(s)) {
      var h = s.slice(4).replace(/\s/g, '');
      if (!/^[0-9a-fA-F]+$/.test(h) || h.length % 2) throw new Error('hex: 后需偶数个十六进制字符');
      return hexToBytes(h);
    }
    return b32decode(s);
  }

  
  function truncate(mac, digits) {
    var off = mac[mac.length - 1] & 0x0f;
    var bin = ((mac[off] & 0x7f) << 24) | (mac[off + 1] << 16) | (mac[off + 2] << 8) | mac[off + 3];
    var mod = 1;
    for (var i = 0; i < digits; i++) mod *= 10;
    var code = String(bin % mod);
    while (code.length < digits) code = '0' + code;
    return code;
  }
  function hotpAt(secret, counter, digits, alg) {
    var msg = new Uint8Array(8);
    var dv = new DataView(msg.buffer);
    dv.setUint32(0, Math.floor(counter / 4294967296));
    dv.setUint32(4, counter >>> 0);
    return truncate(otpHmac(alg, secret, msg), digits);
  }
  function parseAlg(x, def) {
    var a = String(x || '').trim().toLowerCase();
    if (!a) return def;
    if (a !== 'sha1' && a !== 'sha256' && a !== 'sha512') throw new Error('算法只支持 sha1 / sha256 / sha512');
    return a;
  }
  function parseDigits(x, def) {
    var d = String(x || '').trim();
    if (!d) return def;
    d = parseInt(d, 10);
    if (!(d >= 6 && d <= 8)) throw new Error('位数须为 6~8');
    return d;
  }

  var G = '单向哈希';

  reg({
    id: 'hotp', name: 'HOTP 一次性口令（RFC 4226）', group: G, key: true, param: true,
    keyLabel: '共享密钥（Base32，或 hex:… / raw:…）',
    paramLabel: '计数器[，位数 6~8[，算法 sha1/sha256/sha512]]',
    info: '基于计数器的事件型一次性口令（RFC 4226）。每认证一次计数器 +1，服务端需容忍少量超前窗口。密钥优先按 Base32 解析；原样 ASCII 请用 raw: 前缀，十六进制用 hex: 前缀。',
    enc: function (b, k, p) {
      var sec = parseSecret(k);
      var parts = String(p || '').split(',');
      var counter = parseInt(String(parts[0] || '').trim(), 10);
      if (isNaN(counter) || counter < 0) throw new Error('参数栏首位须填非负计数器');
      var digits = parseDigits(parts[1], 6);
      var alg = parseAlg(parts[2], 'sha1');
      return hotpAt(sec, counter, digits, alg);
    },
    dec: function (input, k, p) {
      
      var sec = parseSecret(k);
      var parts = String(p || '').split(',');
      var counter = parseInt(String(parts[0] || '').trim(), 10);
      if (isNaN(counter) || counter < 0) throw new Error('参数栏首位须填非负计数器');
      var digits = parseDigits(parts[1], 6);
      var alg = parseAlg(parts[2], 'sha1');
      var want = hotpAt(sec, counter, digits, alg);
      var got = String(input || '').trim();
      return (got === want ? '✓ 匹配' : '✗ 不匹配') + '（期望 ' + want + '，输入 ' + (got || '空') + '）';
    }
  });

  reg({
    id: 'totp', name: 'TOTP 时间型口令（RFC 6238）', group: G, key: true, param: true,
    keyLabel: '共享密钥（Base32，或 hex:… / raw:…）',
    paramLabel: '可空；或 位数[，算法[，步长秒[，Unix 时间]]]',
    info: '基于时间的一次性口令（RFC 6238），Google/微软验证器即此。默认 6 位、30 秒步长、HMAC-SHA1。参数栏留空即取当前时间；填 Unix 时间可复现确定值。',
    enc: function (b, k, p) {
      var sec = parseSecret(k);
      var parts = String(p || '').split(',');
      var digits = parseDigits(parts[0], 6);
      var alg = parseAlg(parts[1], 'sha1');
      var period = parseInt(String(parts[2] || '').trim(), 10);
      if (isNaN(period) || period <= 0) period = 30;
      var t = parseInt(String(parts[3] || '').trim(), 10);
      if (isNaN(t) || t < 0) t = Math.floor(Date.now() / 1000);
      var counter = Math.floor(t / period);
      var code = hotpAt(sec, counter, digits, alg);
      var left = period - (t % period);
      return code + '\n（计数器 T=' + counter + '，本窗口剩余 ' + left + ' 秒）';
    },
    dec: function (input, k, p) {
      var sec = parseSecret(k);
      var parts = String(p || '').split(',');
      var digits = parseDigits(parts[0], 6);
      var alg = parseAlg(parts[1], 'sha1');
      var period = parseInt(String(parts[2] || '').trim(), 10);
      if (isNaN(period) || period <= 0) period = 30;
      var t = parseInt(String(parts[3] || '').trim(), 10);
      if (isNaN(t) || t < 0) t = Math.floor(Date.now() / 1000);
      var c = Math.floor(t / period);
      

      var rawIn = String(input || '').trim();
      var nums = rawIn.match(/\d+/g) || [];
      var got = nums.filter(function (s) { return s.length === digits; })[0] || nums[0] || rawIn;
      
      var win = [c - 1, c, c + 1].map(function (x) { return hotpAt(sec, x, digits, alg); });
      return (win.indexOf(got) >= 0 ? '✓ 匹配' : '✗ 不匹配') + '（当前窗口 ' + win[1] + '，已容忍 ±1 窗口）';
    }
  });

  globalThis.OTP = {
    sha1Bytes: sha1Bytes, otpHmac: otpHmac, hotpAt: hotpAt,
    b32encode: b32encode, b32decode: b32decode, parseSecret: parseSecret,
    truncate: truncate
  };
})();
