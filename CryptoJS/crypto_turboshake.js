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

  function ptn(n) {
    var p = new Uint8Array(251);
    for (var i = 0; i < 251; i++) p[i] = i;
    var out = new Uint8Array(n);
    for (var j = 0; j < n; j++) out[j] = p[j % 251];
    return out;
  }

  
  function lengthEncode(x) {
    var S = [];
    var v = x;
    while (v > 0) { S.unshift(v % 256); v = Math.floor(v / 256); }
    S.push(S.length);
    return new Uint8Array(S);
  }

  
  function turboShake(input, D, rateBytes, outLen) {
    var lanes = rateBytes / 8;
    var A = kecStateNew();
    var blocks = Math.floor(input.length / rateBytes);
    var i, b;
    for (b = 0; b < blocks; b++) {
      for (i = 0; i < lanes; i++) kecXorLane(A, i, input, b * rateBytes + i * 8);
      keccakF(A, 12);
    }
    var rem = input.length - blocks * rateBytes;
    var pad = new Uint8Array(rateBytes);
    for (i = 0; i < rem; i++) pad[i] = input[blocks * rateBytes + i];
    pad[rem] = D & 0xff;
    pad[rateBytes - 1] ^= 0x80;
    for (i = 0; i < lanes; i++) kecXorLane(A, i, pad, i * 8);
    keccakF(A, 12);

    var out = new Uint8Array(outLen);
    var pos = 0;
    while (pos < outLen) {
      var chunk = keccakStateToBytes(A, lanes);
      var take = Math.min(chunk.length, outLen - pos);
      out.set(chunk.subarray(0, take), pos);
      pos += take;
      if (pos < outLen) keccakF(A, 12);
    }
    return out;
  }

  
  function kt(input, custom, outLen, rateBytes, cvLen) {
    var S = concatBytes(input, concatBytes(custom, lengthEncode(custom.length)));
    var B = 8192;
    var n = Math.ceil(S.length / B) || 1;
    if (n === 1) return turboShake(S, 0x07, rateBytes, outLen);
    var chunks = [];
    for (var i = 0; i < n; i++) chunks.push(S.subarray(i * B, Math.min((i + 1) * B, S.length)));
    var parts = [chunks[0], new Uint8Array([0x03, 0, 0, 0, 0, 0, 0, 0])];
    for (var j = 1; j < n; j++) parts.push(turboShake(chunks[j], 0x0B, rateBytes, cvLen));
    parts.push(lengthEncode(n - 1));
    parts.push(new Uint8Array([0xFF, 0xFF]));
    var finalNode = parts[0], k;
    for (k = 1; k < parts.length; k++) finalNode = concatBytes(finalNode, parts[k]);
    return turboShake(finalNode, 0x06, rateBytes, outLen);
  }

  
  function splitParam(p) {
    var s = String(p == null ? '' : p).trim();
    return s ? s.split(':') : [];
  }
  function parseLen(v, def) {
    if (v === undefined || v === null || String(v).trim() === '') return def;
    var n = parseInt(String(v).trim(), 10);
    if (!isFinite(n) || n <= 0) throw new Error('输出长度必须是正整数');
    if (n > 4096) throw new Error('输出长度上限 4096 字节（当前 ' + n + '）');
    return n;
  }
  function parseD(v, def) {
    if (v === undefined || v === null || String(v).trim() === '') return def;
    var s = String(v).trim();
    var n = parseInt(s, 16);
    if (!isFinite(n) || n < 0 || n > 255) throw new Error('域分隔字节 D 须为 00-FF 的十六进制（当前 "' + s + '"）');
    return n;
  }
  var te = new TextEncoder();
  function parseCustom(v) {
    if (v === undefined || v === null || v === '') return new Uint8Array(0);
    var s = String(v);
    if (/^hex:/i.test(s)) {
      var h = s.slice(4).replace(/\s/g, '');
      if (!/^[0-9a-fA-F]*$/.test(h)) throw new Error('定制串 hex: 后须为十六进制');
      return hexToBytes(h);
    }
    return te.encode(s);
  }

  var G = '单向哈希';

  reg({
    id: 'turboshake128', name: 'TurboSHAKE128（12 轮 XOF）', group: G,
    key: false, param: true, paramLabel: '输出长度[:域分隔字节D(十六进制)]（默认 32:1F）',
    info: 'RFC 9861 的 TurboSHAKE128：Keccak 轮数减半（12 轮）的可扩展输出函数，比 SHAKE128 约快一倍，安全强度 128 位。参数填输出长度，可选填域分隔字节 D（默认 1F）。',
    enc: function (b, k, p, fmt) {
      var a = splitParam(p);
      return bytesOut(turboShake(b, parseD(a[1], 0x1F), 168, parseLen(a[0], 32)), fmt);
    }, dec: false
  });

  reg({
    id: 'turboshake256', name: 'TurboSHAKE256（12 轮 XOF）', group: G,
    key: false, param: true, paramLabel: '输出长度[:域分隔字节D(十六进制)]（默认 64:1F）',
    info: 'RFC 9861 的 TurboSHAKE256：12 轮 Keccak，安全强度 256 位，速率 136 字节。比 SHAKE256 约快一倍。参数填输出长度，可选填域分隔字节 D（默认 1F）。',
    enc: function (b, k, p, fmt) {
      var a = splitParam(p);
      return bytesOut(turboShake(b, parseD(a[1], 0x1F), 136, parseLen(a[0], 64)), fmt);
    }, dec: false
  });

  reg({
    id: 'kt128', name: 'KT128 / KangarooTwelve', group: G,
    key: false, param: true, paramLabel: '输出长度[:定制串]（定制串可用 hex: 前缀，默认 32 且无定制）',
    info: 'RFC 9861 的 KT128（即 KangarooTwelve）：在 TurboSHAKE128 上做树哈希，可并行、长输入远快于串行哈希。输入超过 8192 字节走树模式（中间节点 0B、终节点 06）。定制串用于域分隔。',
    enc: function (b, k, p, fmt) {
      var a = splitParam(p);
      var c = a.length > 1 ? a.slice(1).join(':') : '';
      return bytesOut(kt(b, parseCustom(c), parseLen(a[0], 32), 168, 32), fmt);
    }, dec: false
  });

  reg({
    id: 'kt256', name: 'KT256', group: G,
    key: false, param: true, paramLabel: '输出长度[:定制串]（定制串可用 hex: 前缀，默认 64 且无定制）',
    info: 'RFC 9861 的 KT256：KangarooTwelve 的 256 位强度版本，基于 TurboSHAKE256（速率 136，CV 长 64）。长输入走树哈希。定制串用于域分隔。',
    enc: function (b, k, p, fmt) {
      var a = splitParam(p);
      var c = a.length > 1 ? a.slice(1).join(':') : '';
      return bytesOut(kt(b, parseCustom(c), parseLen(a[0], 64), 136, 64), fmt);
    }, dec: false
  });

  globalThis.TS = { turboShake: turboShake, kt: kt, ptn: ptn, lengthEncode: lengthEncode };
})();
