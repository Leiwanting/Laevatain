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
 * ChaCha8 / ChaCha12 —— djb 2008 布局的降轮变体
 *   规范/向量：google/adiantum 官方 test_vectors 的 other.json
 *   （rounds = 8 / 12 / 20，key 16 或 32 字节，nonce 8 字节）
 *
 * 与已上线的 chacha20-djb 共用同一布局（64 位 counter + 64 位 nonce、
 * 16 字节密钥用 "expand 16-byte k" 且密钥重复两次），唯一差别是双轮次数：
 *   20 轮 → 10 次双轮；12 轮 → 6 次；8 轮 → 4 次。
 * 与 RFC 7539 的 chacha20（32 位 counter + 96 位 nonce）不兼容。
 *
 * ⚠ 官方向量里的 offset 是【块索引】不是字节偏移；result_hex 是该块起
 *   的 64 字节密钥流。b203 曾把 offset 当字节偏移，一度 25/50 假红。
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
  function block(key, counterLo, counterHi, nonceLo, nonceHi, rounds) {
    if (rounds !== 8 && rounds !== 12 && rounds !== 20) throw new Error('轮数须为 8 / 12 / 20');
    if (key.length !== 16 && key.length !== 32) throw new Error('ChaCha 密钥需 16 或 32 字节');
    var s = (key.length === 16)
      ? [0x61707865, 0x3120646e, 0x79622d36, 0x6b206574]   /* expand 16-byte k */
      : [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574],  /* expand 32-byte k */
      i, j, w = new Uint8Array(64);
    var dv = new DataView(key.buffer, key.byteOffset, key.byteLength);
    var kw = key.length / 4;
    for (i = 0; i < 8; i++) s.push(dv.getUint32((i % kw) * 4, true));
    s.push(counterLo >>> 0, counterHi >>> 0, nonceLo >>> 0, nonceHi >>> 0);
    var o = s.slice();
    for (i = 0; i < rounds / 2; i++) {
      qr(s, 0, 4, 8, 12); qr(s, 1, 5, 9, 13); qr(s, 2, 6, 10, 14); qr(s, 3, 7, 11, 15);
      qr(s, 0, 5, 10, 15); qr(s, 1, 6, 11, 12); qr(s, 2, 7, 8, 13); qr(s, 3, 4, 9, 14);
    }
    var ov = new DataView(w.buffer);
    for (j = 0; j < 16; j++) ov.setUint32(j * 4, (s[j] + o[j]) >>> 0, true);
    return w;
  }
  function stream(key, nonce, len, rounds) {
    if (nonce.length !== 8) throw new Error('djb 布局 nonce 需 8 字节');
    var dv = new DataView(nonce.buffer, nonce.byteOffset, 8);
    var nl = dv.getUint32(0, true), nh = dv.getUint32(4, true);
    var out = new Uint8Array(len), p = 0, c = 0, b, i;
    while (p < len) {
      b = block(key, c >>> 0, Math.floor(c / 4294967296) >>> 0, nl, nh, rounds);
      for (i = 0; i < 64 && p < len; i++, p++) out[p] = b[i];
      c++;
    }
    return out;
  }
  function crypt(data, key, nonce, rounds) {
    var ks = stream(key, nonce, data.length, rounds), o = new Uint8Array(data.length), i;
    for (i = 0; i < data.length; i++) o[i] = data[i] ^ ks[i];
    return o;
  }
  window.__chachaReducedTest = { block: block, stream: stream, crypt: crypt };

  function entry(id, name, rounds) {
    reg({ id: id, name: name, group: '对称加密', stream: true, key: true,
      keyLabel: '密钥（Hex，32 或 16 字节）', paramLabel: 'nonce（Hex，8 字节）',
      param: true, paramOptional: true, ivNeed: true, ivOptional: true,
      ivLabel: 'Nonce（8 字节 Hex）；留空则随机生成并前置',
      info: 'ChaCha' + rounds + '（djb 2008 布局的降轮变体）：64 位 counter + 64 位 nonce，与 RFC 7539 的 chacha20 不兼容；与已上线的 chacha20-djb 同布局，仅双轮次数由 10 降为 ' + (rounds / 2) + '。官方向量：google/adiantum 官方 test_vectors 的 other.json（8/12/20 轮各 16 组，16 与 32 字节密钥、offset 0/1），逐字节对拍通过。⚠ 降轮版安全性低于 20 轮，仅供互通与教学，不用于新系统。',
      enc: function (b, k, p, fmt, k2, ivHex) {
        p = String(ivHex || '').replace(/[\s,:_-]/g, '') || p;
        var key = hexToBytes(k), nonce = p && String(p).trim() ? hexToBytes(String(p).trim()) : crypto.getRandomValues(new Uint8Array(8));
        if (nonce.length !== 8) throw new Error('djb 布局 nonce 需 8 字节');
        return bytesOut(concatBytes(nonce, crypt(b, key, nonce, rounds)), fmt);
      },
      dec: function (b, k, p, fmt, k2, ivHex) {
        p = String(ivHex || '').replace(/[\s,:_-]/g, '') || p;
        var data;
        if (b instanceof Uint8Array || ArrayBuffer.isView(b)) data = new Uint8Array(b);
        else { try { data = bytesIn(String(b), fmt || 'hex'); } catch (e) { data = base64ToBytes(String(b)); } }
        if (data.length < 8) throw new Error('密文至少需 8 字节（前 8 字节是 nonce）');
        return crypt(data.subarray(8), hexToBytes(k), data.subarray(0, 8), rounds);
      } });
  }
  entry('chacha20-8', 'ChaCha8（djb 2008 降轮版）', 8);
  entry('chacha20-12', 'ChaCha12（djb 2008 降轮版）', 12);
})();
