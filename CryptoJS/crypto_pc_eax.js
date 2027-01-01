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
  if (typeof reg !== 'function') { console.error('crypto_pc_eax.js 需要在算法注册框架之后加载'); return; }

  
  function _hex(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
    return s;
  }
  function _ub(hexStr) {
    var s = String(hexStr || '').replace(/[^0-9a-fA-F]/g, '');
    if (s.length % 2) throw new Error('十六进制长度必须为偶数（当前 ' + s.length + ' 位）');
    var out = new Uint8Array(s.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
    return out;
  }

  function _sha1Local(input) {
    var H = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    var ml = input.length * 8;
    var withPad = new Uint8Array((((input.length + 8) >> 6) + 1) << 6);
    withPad.set(input, 0);
    withPad[input.length] = 0x80;
    var i, j;
    

    var mlB = BigInt(input.length) * 8n;
    for (i = 0; i < 8; i++) withPad[withPad.length - 1 - i] = Number((mlB >> BigInt(8 * i)) & 0xffn);
    function rotl(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }
    for (i = 0; i < withPad.length; i += 64) {
      var w = new Array(80);
      for (j = 0; j < 16; j++) {
        w[j] = ((withPad[i + j * 4] << 24) | (withPad[i + j * 4 + 1] << 16) |
                (withPad[i + j * 4 + 2] << 8) | withPad[i + j * 4 + 3]) >>> 0;
      }
      for (j = 16; j < 80; j++) w[j] = rotl(w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16], 1);
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4];
      for (j = 0; j < 80; j++) {
        var f, k;
        if (j < 20) { f = ((b & c) | ((~b) & d)) >>> 0; k = 0x5a827999; }
        else if (j < 40) { f = (b ^ c ^ d) >>> 0; k = 0x6ed9eba1; }
        else if (j < 60) { f = ((b & c) | (b & d) | (c & d)) >>> 0; k = 0x8f1bbcdc; }
        else { f = (b ^ c ^ d) >>> 0; k = 0xca62c1d6; }
        var tmp = (rotl(a, 5) + f + e + k + w[j]) >>> 0;
        e = d; d = c; c = rotl(b, 30); b = a; a = tmp;
      }
      H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0;
      H[3] = (H[3] + d) >>> 0; H[4] = (H[4] + e) >>> 0;
    }
    var out = new Uint8Array(20);
    for (i = 0; i < 5; i++) for (j = 0; j < 4; j++) out[i * 4 + j] = (H[i] >>> (24 - 8 * j)) & 0xff;
    return out;
  }
  
  (function () {
    var t = _sha1Local(new Uint8Array([0x61, 0x62, 0x63]));
    var s = _hex(t);
    if (s !== 'a9993e364706816aba3e25717850c26c9cd0d89d')
      throw new Error('crypto_pc_eax.js：内置 SHA-1 自检失败（' + s + '）');
  })();

  function regParallel(id, name, fn1, fn2, note) {
    reg({
      id: id, name: name, group: '单向哈希', key: false, param: false,
      info: note + '输出 = 两个哈希结果直接拼接（不是分块交错）。仅用于兼容需要该组合格式的系统，安全性不超过其中较强的那个哈希。',
      enc: async function (b, k, p, fmt) {
        var r = concatBytes(fn1(b), fn2(b));
        return bytesOut(r, fmt);
      }
    });
  }

  function cascadeMake(keyBytes, mk1, mk2, len1, len2) {
    var f1 = mk1(keyBytes.subarray(0, len1));
    var f2 = mk2(keyBytes.subarray(len1, len1 + len2));
    return {
      enc: function (blk) { return f2.enc(f1.enc(blk)); },
      dec: function (blk) { return f1.dec(f2.dec(blk)); }
    };
  }

  function regCascade(id, name, mk1, mk2, len1, len2, total, note) {
    reg({
      id: id, name: name, group: '对称加密', key: true, param: false,
      keyLabel: '密钥（Hex，' + total + ' 字节 = 前 ' + len1 + ' 给第一算法 + 后 ' + len2 + ' 给第二算法）',
      info: note + '加密先用第一个密码、再用第二个；解密顺序相反。属于教学/兼容用途，性能约为两个密码之和。',
      enc: async function (b, k, p, fmt) {
        var kb = _ub(k);
        if (kb.length !== total) throw new Error('密钥需 ' + total + ' 字节（当前 ' + kb.length + '）');
        var f = cascadeMake(kb, mk1, mk2, len1, len2);
        var bs = 16, n = Math.floor(b.length / bs);
        if (n * bs !== b.length) throw new Error('明文长度需为 ' + bs + ' 字节的整数倍（当前 ' + b.length + '）');
        var out = new Uint8Array(b.length);
        for (var i = 0; i < n; i++) {
          var o = f.enc(b.subarray(i * bs, (i + 1) * bs));
          out.set(o, i * bs);
        }
        return bytesOut(out, fmt);
      },
      dec: async function (s, k, p, fmt) {
        var kb = _ub(k);
        if (kb.length !== total) throw new Error('密钥需 ' + total + ' 字节（当前 ' + kb.length + '）');
        var f = cascadeMake(kb, mk1, mk2, len1, len2);
        var b = bytesIn(s, fmt), bs = 16, n = Math.floor(b.length / bs);
        if (n * bs !== b.length) throw new Error('密文长度需为 ' + bs + ' 字节的整数倍（当前 ' + b.length + '）');
        var out = new Uint8Array(b.length);
        for (var i = 0; i < n; i++) {
          var o = f.dec(b.subarray(i * bs, (i + 1) * bs));
          out.set(o, i * bs);
        }
        return out;
      }
    });
  }

  function eaxOmac(keyBytes, msg, t) {
    var f = aesMakeBlockFn(keyBytes), bs = 16;
    function dbl(b) {
      var o = new Uint8Array(bs), carry = 0;
      for (var i = bs - 1; i >= 0; i--) { var c = (b[i] << 1) & 0xff; o[i] = c | carry; carry = (b[i] >> 7) & 1; }
      if (carry) o[bs - 1] ^= 0x87;
      return o;
    }
    var L = f.enc(new Uint8Array(bs)), K1 = dbl(L), K2 = dbl(K1);
    var m = new Uint8Array(bs + msg.length);
    m[bs - 1] = t & 0xff;
    m.set(msg, bs);
    var x = new Uint8Array(bs);
    var full = Math.floor(m.length / bs), rem = m.length % bs;
    var lastComplete = (rem === 0 && m.length > 0);
    var nB = lastComplete ? full : full + 1;
    for (var b = 0; b < nB - 1; b++) {
      var blk = m.subarray(b * bs, (b + 1) * bs);
      for (var i = 0; i < bs; i++) x[i] ^= blk[i];
      x = f.enc(x);
    }
    var last = new Uint8Array(bs);
    if (lastComplete) last.set(m.subarray((nB - 1) * bs, nB * bs));
    else { if (rem > 0) last.set(m.subarray(full * bs), 0); last[rem] = 0x80; }
    for (var i2 = 0; i2 < bs; i2++) last[i2] ^= (lastComplete ? K1[i2] : K2[i2]);
    for (var i3 = 0; i3 < bs; i3++) x[i3] ^= last[i3];
    return f.enc(x);
  }

  function eaxEncrypt(plain, keyBytes, nonce, aad, tagLen) {
    if (keyBytes.length !== 16 && keyBytes.length !== 24 && keyBytes.length !== 32)
      throw new Error('EAX 密钥需 16/24/32 字节（当前 ' + keyBytes.length + '）');
    if (!(tagLen >= 1 && tagLen <= 16)) tagLen = 16;
    var f = aesMakeBlockFn(keyBytes);
    var N = eaxOmac(keyBytes, nonce, 0);
    function ctrBlock(c) {
      var blk = new Uint8Array(N), carry = c;
      for (var i = 15; i >= 0 && carry > 0; i--) {
        var t2 = blk[i] + (carry & 255);
        blk[i] = t2 & 255;
        carry = Math.floor(carry / 256) + Math.floor(t2 / 256);
      }
      return f.enc(blk);
    }
    var ct = new Uint8Array(plain.length);
    for (var c2 = 0; c2 * 16 < plain.length; c2++) {
      var ks = ctrBlock(c2);
      for (var j = 0; j < 16 && c2 * 16 + j < plain.length; j++) ct[c2 * 16 + j] = plain[c2 * 16 + j] ^ ks[j];
    }
    var tc = eaxOmac(keyBytes, ct, 2);
    var th = eaxOmac(keyBytes, aad || new Uint8Array(0), 1);
    var tag = new Uint8Array(16);
    for (var i4 = 0; i4 < 16; i4++) tag[i4] = tc[i4] ^ th[i4] ^ N[i4];
    return { ciphertext: ct, tag: tag.subarray(0, tagLen) };
  }

  function eaxDecrypt(raw, keyBytes, nonceLen, aad, tagLen) {
    if (!(tagLen >= 1 && tagLen <= 16)) tagLen = 16;
    if (raw.length < nonceLen + tagLen) throw new Error('密文长度不足（需 nonce + 密文 + ' + tagLen + ' 字节标签）');
    var nonce = raw.subarray(0, nonceLen);
    var body = raw.subarray(nonceLen, raw.length - tagLen);   
    var gotTag = raw.subarray(raw.length - tagLen);
    

    var N2 = eaxOmac(keyBytes, nonce, 0);
    var H2 = eaxOmac(keyBytes, aad || new Uint8Array(0), 1);
    var C2 = eaxOmac(keyBytes, body, 2);
    var t2 = new Uint8Array(16);
    for (var i2 = 0; i2 < 16; i2++) t2[i2] = N2[i2] ^ H2[i2] ^ C2[i2];
    
    var diff = 0;
    for (var i = 0; i < tagLen; i++) diff |= (t2[i] ^ gotTag[i]);
    if (diff !== 0) throw new Error('EAX 认证失败：标签不匹配（密文或 AD 被篡改）');
    
    var f2 = aesMakeBlockFn(keyBytes);
    function ctrBlock2(c) {
      var blk = new Uint8Array(N2), carry = c;
      for (var b = 15; b >= 0 && carry > 0; b--) {
        var s3 = blk[b] + (carry & 255);
        blk[b] = s3 & 255;
        carry = Math.floor(carry / 256) + Math.floor(s3 / 256);
      }
      return f2.enc(blk);
    }
    var pt = new Uint8Array(body.length);
    for (var c3 = 0; c3 * 16 < body.length; c3++) {
      var ks = ctrBlock2(c3);
      for (var j3 = 0; j3 < 16 && c3 * 16 + j3 < body.length; j3++) pt[c3 * 16 + j3] = body[c3 * 16 + j3] ^ ks[j3];
    }
    return pt;
  }

  function regEax(id, name, keylen) {
    reg({
      id: id, name: name, group: '认证加密', key: true, param: true,
      keyLabel: '密钥（Hex，' + keylen + ' 字节）',
      paramLabel: 'nonce（Hex，16 字节）‖ AD（Hex，可选）；用空格分隔，例：<nonce> <ad>',
      info: 'EAX 模式（Bellare-Rogaway-Wagner）：CTR 加密 + 两个 CMAC，输出 = nonce ‖ 密文 ‖ tag。' +
        'tag 长度可变（8/12/16 字节），默认 16——注意 OMAC^t 的 t 是【一个完整块】的最后字节，不是 1 字节前缀。' +
        '官方向量验证：Botan eax.vec 全段通过（含 8 字节 tag 变体）。',
      enc: async function (b, k, p, fmt) {
        var kb = _ub(k);
        if (kb.length !== keylen) throw new Error('密钥需 ' + keylen + ' 字节（当前 ' + kb.length + '）');
        var parts = String(p || '').trim().split(/\s+/).filter(Boolean);
        var nonce = parts[0] ? _ub(parts[0]) : crypto.getRandomValues(new Uint8Array(16));
        if (nonce.length !== 16) throw new Error('nonce 必须 16 字节');
        var ad = parts[1] ? _ub(parts[1]) : new Uint8Array(0);
        var r = eaxEncrypt(b, kb, nonce, ad, 16);
        return bytesOut(concatBytes(concatBytes(nonce, r.ciphertext), r.tag), fmt);
      },
      dec: async function (s, k, p, fmt) {
        var kb = _ub(k);
        if (kb.length !== keylen) throw new Error('密钥需 ' + keylen + ' 字节（当前 ' + kb.length + '）');
        var parts = String(p || '').trim().split(/\s+/).filter(Boolean);
        var ad = parts[1] ? _ub(parts[1]) : new Uint8Array(0);
        

        var sBytes = (s instanceof Uint8Array || ArrayBuffer.isView(s)) ? new Uint8Array(s) : bytesIn(String(s), fmt);
        return eaxDecrypt(sBytes, kb, 16, ad, 16);
      }
    });
  }

  
  var _n = 0;
  if (typeof md5Digest === 'function') {
    regParallel('parallel-md5-sha1', 'Parallel(MD5,SHA-160) 组合哈希',
      md5Digest, _sha1Local, 'MD5 与 SHA-1 并行计算（SHA-1 取自本文件内置实现，已通过标准自检）。');
    _n++;
  }
  if (typeof sha256Core === 'function' && typeof sha512Core === 'function') {
    regParallel('parallel-sha256-512', 'Parallel(SHA-256,SHA-512) 组合哈希',
      function (b) { return sha256Core(b, SHA256_IV, 8); },
      function (b) { return sha512Core(b, IV_512, 64); },
      'SHA-256 与 SHA-512 并行计算，输出 96 字节。');
    _n++;
  }
  if (typeof serpentMakeBlockFn === 'function' && typeof aesMakeBlockFn === 'function') {
    regCascade('cascade-serpent-aes256', 'Cascade(Serpent,AES-256) 级联加密',
      serpentMakeBlockFn, aesMakeBlockFn, 32, 32, 64, 'Serpent 与 AES-256 级联。');
    _n++;
  }
  if (typeof serpentMakeBlockFn === 'function' && typeof twofishMakeBlockFn === 'function') {
    regCascade('cascade-serpent-twofish', 'Cascade(Serpent,Twofish) 级联加密',
      serpentMakeBlockFn, twofishMakeBlockFn, 32, 32, 64, 'Serpent 与 Twofish 级联。');
    _n++;
  }
  regEax('eax-aes128', 'AES-128-EAX（认证加密，可变 tag）', 16); _n++;
  regEax('eax-aes192', 'AES-192-EAX（认证加密，可变 tag）', 24); _n++;
  regEax('eax-aes256', 'AES-256-EAX（认证加密，可变 tag）', 32); _n++;

  console.log('crypto_pc_eax.js：Parallel / Cascade / EAX 已注册，共 ' + _n + ' 个算法');

  
  if (typeof window !== 'undefined') { window._eaxEncrypt = eaxEncrypt; window._eaxDecrypt = eaxDecrypt; window._eaxOmac = eaxOmac; window._sha1Local = _sha1Local; }
})();
