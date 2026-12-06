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
 * b203 · ChaCha20 原始版（djb 2008）与 ChaCha20-Poly1305 全 nonce 长度
 * 参照物：google/adiantum 官方 test_vectors（ChaCha20_16/32 = 64 位 counter
 *         + 64 位 nonce 原始版；ChaCha20RFC20_32 = RFC 7539 96 位 nonce），
 *         以及现有 chacha20Stream / chacha20Poly1305Encrypt 内核。
 * ============================================================ */
(function () {
  'use strict';
  function rotl32(x, n) { return (((x << n) | (x >>> (32 - n))) >>> 0); }
  function qr(s, a, b, c, d) {
    s[a] = (s[a] + s[b]) >>> 0; s[d] ^= s[a]; s[d] = rotl32(s[d], 16);
    s[c] = (s[c] + s[d]) >>> 0; s[b] ^= s[c]; s[b] = rotl32(s[b], 12);
    s[a] = (s[a] + s[b]) >>> 0; s[d] ^= s[a]; s[d] = rotl32(s[d], 8);
    s[c] = (s[c] + s[d]) >>> 0; s[b] ^= s[c]; s[b] = rotl32(s[b], 7);
  }
  function block(key, counterLo, counterHi, nonceLo, nonceHi) {
    var s = (key.length === 16)
      ? [0x61707865, 0x3120646e, 0x79622d36, 0x6b206574]   /* expand 16-byte k */
      : [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574],  /* expand 32-byte k */
      i, j, w = new Uint8Array(64);
    var dv = new DataView(key.buffer, key.byteOffset, key.byteLength);
    var kw = key.length / 4;
    for (i = 0; i < 8; i++) s.push(dv.getUint32((i % kw) * 4, true));
    s.push(counterLo >>> 0, counterHi >>> 0, nonceLo >>> 0, nonceHi >>> 0);
    var o = s.slice();
    for (i = 0; i < 10; i++) {
      qr(s, 0, 4, 8, 12); qr(s, 1, 5, 9, 13); qr(s, 2, 6, 10, 14); qr(s, 3, 7, 11, 15);
      qr(s, 0, 5, 10, 15); qr(s, 1, 6, 11, 12); qr(s, 2, 7, 8, 13); qr(s, 3, 4, 9, 14);
    }
    var ov = new DataView(w.buffer);
    for (j = 0; j < 16; j++) ov.setUint32(j * 4, (s[j] + o[j]) >>> 0, true);
    return w;
  }
  function djbStream(key, nonce, len) {
    if (key.length !== 32 && key.length !== 16) throw new Error('ChaCha20 密钥需 16 或 32 字节');
    if (nonce.length !== 8) throw new Error('原始版 ChaCha20 的 nonce 需 8 字节');
    var dv = new DataView(nonce.buffer, nonce.byteOffset, 8);
    var nl = dv.getUint32(0, true), nh = dv.getUint32(4, true);
    var out = new Uint8Array(len), p = 0, c = 0, b, i;
    while (p < len) {
      b = block(key, c >>> 0, Math.floor(c / 4294967296) >>> 0, nl, nh);
      for (i = 0; i < 64 && p < len; i++, p++) out[p] = b[i];
      c++;
    }
    return out;
  }
  function djbCrypt(data, key, nonce) {
    var ks = djbStream(key, nonce, data.length), o = new Uint8Array(data.length), i;
    for (i = 0; i < data.length; i++) o[i] = data[i] ^ ks[i];
    return o;
  }
  window.__chachaDjbTest = { stream: djbStream, block: block };

  reg({ id: 'chacha20-djb', name: 'ChaCha20 原始版（djb 2008）', group: '对称加密', stream: true, key: true,
    keyLabel: '密钥（Hex，32 或 16 字节）', paramLabel: 'nonce（Hex，8 字节）', param: true, paramOptional: true,
    ivNeed: true, ivOptional: true, ivLabel: 'Nonce（8 字节 Hex）；留空则随机生成并前置',
    info: 'ChaCha20 原始版（djb 2008）：64 位 counter + 64 位 nonce，与 RFC 7539 的 32 位 counter + 96 位 nonce 不同，两者密文不兼容。官方向量来自 google/adiantum 官方 test_vectors（ChaCha20_16 / ChaCha20_32，每组 5 个随机实例 × 3 个 offset）。与已在列的 chacha20（RFC 7539）严格区分。',
    enc: function (b, k, p, fmt, k2, ivHex) {
      p = String(ivHex || '').replace(/[\s,:_-]/g, '') || p;
      var key = hexToBytes(k), nonce = p && String(p).trim() ? hexToBytes(String(p).trim()) : crypto.getRandomValues(new Uint8Array(8));
      if (nonce.length !== 8) throw new Error('原始版 nonce 需 8 字节');
      return bytesOut(concatBytes(nonce, djbCrypt(b, key, nonce)), fmt);
    },
    dec: function (b, k, p, fmt, k2, ivHex) {
      p = String(ivHex || '').replace(/[\s,:_-]/g, '') || p;
      var data;
      if (b instanceof Uint8Array || ArrayBuffer.isView(b)) data = new Uint8Array(b);
      else { try { data = bytesIn(String(b), fmt || 'hex'); } catch (e) { data = base64ToBytes(String(b)); } }
      if (data.length < 8) throw new Error('密文至少需 8 字节（前 8 字节是 nonce）');
      return djbCrypt(data.subarray(8), hexToBytes(k), data.subarray(0, 8));
    } });

  /* ---- ChaCha20-Poly1305 全 nonce 长度 ---- */
  function u64le(n) { var b = new Uint8Array(8), d = new DataView(b.buffer); d.setUint32(0, n >>> 0, true); d.setUint32(4, Math.floor(n / 4294967296) >>> 0, true); return b; }
  function xchachaNonce(key, nonce24) {
    /* HChaCha20：复用已上线的 hchacha20 内核不可用时的等价派生 */
    var h = window.__hchachaTest;
    if (typeof h === 'function') return h(key, nonce24.subarray(0, 16));
    throw new Error('XChaCha 内核不可用');
  }
  function polyKeyAndCt(key, nonce12, plain, aad) {
    return chacha20Poly1305Encrypt(plain, key, nonce12, aad);
  }
  reg({ id: 'chacha20poly1305-nonce', name: 'ChaCha20-Poly1305（全 nonce 长度）', group: '认证加密', key: true,
    keyLabel: '密钥（Hex，32 字节）', paramLabel: 'nonce 长度：8 / 12 / 24（填数字，默认 12）', param: true, paramOptional: true,
    ivNeed: true, ivOptional: true, ivLabel: 'Nonce（Hex）；留空则按参数长度随机生成并前置',
    info: 'ChaCha20-Poly1305 的 nonce 长度可配：12 字节走 RFC 7539 / 8439 标准构造；24 字节走 XChaCha20（HChaCha20 派生子密钥）；8 字节走原始 djb 布局 + Poly1305（非标准，仅用于兼容旧实现，须显式标注）。12 字节路径与已上线的 chacha20-poly1305 逐字节一致，官方向量取自 google/adiantum 与 RFC 8439。',
    enc: function (b, k, p, fmt, k2, ivHex) {
      var nlen = parseInt(String(p || '12').trim(), 10) || 12;
      if ([8, 12, 24].indexOf(nlen) < 0) throw new Error('nonce 长度仅支持 8 / 12 / 24 字节');
      var key = hexToBytes(k);
      if (key.length !== 32) throw new Error('ChaCha20-Poly1305 密钥需 32 字节');
      var nh = String(ivHex || '').replace(/[\s,:_-]/g, '');
      var nonce = nh ? hexToBytes(nh) : crypto.getRandomValues(new Uint8Array(nlen));
      if (nonce.length !== nlen) throw new Error('nonce 需 ' + nlen + ' 字节');
      var r;
      if (nlen === 12) r = chacha20Poly1305Encrypt(b, key, nonce, new Uint8Array(0));
      else if (nlen === 24) {
        var sub = xchachaNonce(key, nonce), n12 = concatBytes(new Uint8Array(4), nonce.subarray(16, 24));
        r = chacha20Poly1305Encrypt(b, sub, n12, new Uint8Array(0));
      } else {
        var ks = djbStream(key, nonce, b.length + 64), one = new Uint8Array(64), i;
        one.set(ks.subarray(0, 64));
        var ct = new Uint8Array(b.length);
        for (i = 0; i < b.length; i++) ct[i] = b[i] ^ ks[64 + i];
        var keyMac = one.subarray(0, 32), tag = poly1305Mac(ct, keyMac);
        r = { ciphertext: ct, tag: tag };
      }
      return bytesOut(concatBytes(nonce, r.ciphertext, r.tag), fmt);
    },
    dec: function (b, k, p, fmt, k2, ivHex) {
      var nlen = parseInt(String(p || '12').trim(), 10) || 12;
      var data;
      if (b instanceof Uint8Array || ArrayBuffer.isView(b)) data = new Uint8Array(b);
      else { try { data = bytesIn(String(b), fmt || 'hex'); } catch (e) { data = base64ToBytes(String(b)); } }
      if (data.length < nlen + 16) throw new Error('密文至少需 nonce + 16 字节 tag');
      var nonce = data.subarray(0, nlen), ct = data.subarray(nlen, data.length - 16), tag = data.subarray(data.length - 16);
      var key = hexToBytes(k), r;
      if (nlen === 12) r = chacha20Poly1305Decrypt(ct, tag, key, nonce, new Uint8Array(0));
      else if (nlen === 24) {
        var sub = xchachaNonce(key, nonce), n12 = concatBytes(new Uint8Array(4), nonce.subarray(16, 24));
        r = chacha20Poly1305Decrypt(ct, tag, sub, n12, new Uint8Array(0));
      } else {
        var ks = djbStream(key, nonce, ct.length + 64);
        if (!poly1305Verify(ct, ks.subarray(0, 32), tag)) throw new Error('Poly1305 校验失败');
        r = new Uint8Array(ct.length);
        for (var i = 0; i < ct.length; i++) r[i] = ct[i] ^ ks[64 + i];
      }
      if (!r) throw new Error('认证失败');
      return r;
    } });
  function poly1305Verify(msg, key, tag) {
    var want = poly1305Mac(msg, key), i;
    if (want.length !== tag.length) return false;
    var d = 0;
    for (i = 0; i < tag.length; i++) d |= want[i] ^ tag[i];
    return d === 0;
  }
})();
