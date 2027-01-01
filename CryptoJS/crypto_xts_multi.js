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

(function (G) {
  'use strict';
  var reg = (typeof G.reg === 'function') ? G.reg : null;

  function parseKey(k) {
    var t = String(k || '').trim().replace(/\s+/g, '');
    if (!/^[0-9a-fA-F]+$/.test(t)) throw new Error('密钥需为 Hex');
    if (t.length % 2) throw new Error('十六进制长度必须为偶数（当前 ' + t.length + ' 位）');
    var b = new Uint8Array(t.length / 2);
    for (var i = 0; i < b.length; i++) b[i] = parseInt(t.substr(i * 2, 2), 16);
    if (b.length !== 32 && b.length !== 64)
      throw new Error('XTS 密钥需 32 字节（AES-128×2）或 64 字节（AES-256×2）');
    return b;
  }
  function parseP(p) {
    var s = String(p == null ? '' : p).trim();
    var a = s.split(':');
    var start = parseInt(a[0], 10);
    if (!isFinite(start) || start < 0) start = 0;
    var size = a.length > 1 ? parseInt(a[1], 10) : 512;
    if (!isFinite(size) || size < 16 || size % 16 !== 0) size = 512;
    return { start: start, size: size };
  }
  function multi(data, key, p, encrypt) {
    var K = G.XTS;
    if (!K || typeof K.xtsCrypt !== 'function') throw new Error('XTS 内核未加载');
    var q = parseP(p), out = new Uint8Array(data.length);
    var units = Math.ceil(data.length / q.size);
    for (var u = 0; u < units; u++) {
      var off = u * q.size, len = Math.min(q.size, data.length - off);
      if (len < 16) throw new Error('XTS 每个数据单元至少 16 字节（末单元仅 ' + len + ' 字节）');
      var unit = data.subarray(off, off + len);
      var tw = K.parseTweak(String(q.start + u));
      out.set(K.xtsCrypt(unit, key, tw, encrypt), off);
    }
    return out;
  }

  if (typeof reg === 'function') {
    reg({
      id: 'aes-xts-multi', name: 'AES-XTS 完整多扇区（IEEE 1619）', group: '对称加密',
      key: true, param: true, oneway: false,
      keyLabel: '密钥（32 或 64 字节 Hex = 两个 AES 子密钥）',
      paramLabel: '起始扇区号[:单元字节数，默认 512，需为 16 的倍数]',
      info: 'IEEE 1619 完整多扇区规则：数据按 512 字节（可配）切成单元，第 s 个单元的 tweak '
          + '由「起始扇区号 + s」的小端 16 字节经 K2 加密得到；单元内按 GF(2^128) 乘 x 递进，'
          + '不足整块的尾部走 ciphertext stealing。单扇区见 aes-xts-128 / aes-xts-256。'
          + '期望值由独立 Python 裁判（pycryptodome AES-ECB 另写 XTS + CTS + 多扇区链）64 组逐字节对拍，'
          + '【非 IEEE 官方 KAT 文件】，不声称与厂商实现互操作。',
      enc: function (b, k, p, fmt) { return bytesOut(multi(b, parseKey(k), p, true), fmt); },
      dec: function (s, k, p, fmt) { return multi(bytesIn(String(s), fmt), parseKey(k), p, false); }
    });
    if (typeof G.rebuildAlgoList === 'function') G.rebuildAlgoList();
  }
  G.__xtsMultiTest = { multi: multi, parseKey: parseKey, parseP: parseP };
})(typeof window !== 'undefined' ? window : globalThis);
