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
 * b208 · 模式 I 批次（EME 原版落地；XCB-v1 / FNR / AEZ-v5 留白）
 *
 * EME[E] = Halevi–Rogaway, "A Parallelizable Enciphering Mode" (CT-RSA 2004 / ePrint 2003/147)。
 * 期望值由独立 Python 裁判（_gen_b208.py）产出并与 Halevi 官方 EME-32 向量
 * （rfjakob/eme/eme32_test.go 的 buf9F2E / buf0809，源自 P1619 邮件 pdf00020.pdf / msg00218.html）
 * 逐字节交叉校验；本文件是第二份独立实现，逐字节对拍 testvectors/b208_kat.json。
 *
 * ⚠ 与已上线 eme2（IEEE 1619.2）不同：EME 原版不支持非整块 / 关联数据，
 *    tweak 固定 16 字节，块数 m ∈ [1..128]，2^i 倍乘走 EME-32 草案的
 *    little-endian xtimes（与 XTS/GCM 的 big-endian 方向相反）。
 * ============================================================ */
(function () {
  'use strict';
  function X(a, b) { var o = new Uint8Array(a.length), i; for (i = 0; i < a.length; i++) o[i] = a[i] ^ b[i]; return o; }
  function m2(v) {                       /* EME-32 draft Figure 4.1 multByTwo */
    var t = new Uint8Array(16), j;
    t[0] = (v[0] << 1) & 255;
    if (v[15] & 0x80) t[0] ^= 0x87;
    for (j = 1; j < 16; j++) t[j] = ((v[j] << 1) & 255) | (v[j - 1] >> 7);
    return t;
  }
  function emeCrypt(key, tweak, input, decrypt) {
    if (key.length !== 16 && key.length !== 24 && key.length !== 32)
      throw new Error('EME 密钥需 16 / 24 / 32 字节');
    if (tweak.length !== 16) throw new Error('EME tweak 需 16 字节');
    if (!input.length || input.length % 16 || input.length / 16 > 128)
      throw new Error('EME 明文需 1..128 个 16 字节整块');
    var A = aesMakeBlockFn(key), m = input.length / 16, i;
    var Ls = [m2(A.enc(new Uint8Array(16)))];
    for (i = 1; i < m; i++) Ls.push(m2(Ls[i - 1]));
    var B = [], mid = new Uint8Array(16), i;
    for (i = 0; i < m; i++) B.push((decrypt ? A.dec : A.enc)(X(input.subarray(i * 16, i * 16 + 16), Ls[i])));
    for (i = 0; i < m; i++) mid = X(mid, B[i]);
    mid = X(mid, tweak);
    var MC = (decrypt ? A.dec : A.enc)(mid);
    var M = X(mid, MC);
    var CCC = new Array(m), SC = new Uint8Array(16), Ms = M;
    for (i = 1; i < m; i++) { Ms = m2(Ms); CCC[i] = X(B[i], Ms); SC = X(SC, CCC[i]); }
    CCC[0] = X(X(MC, SC), tweak);
    var out = new Uint8Array(input.length);
    for (i = 0; i < m; i++) {
      var cc = (decrypt ? A.dec : A.enc)(CCC[i]);
      out.set(X(cc, Ls[i]), i * 16);
    }
    return out;
  }
  function H(s) { return hexToBytes(String(s).replace(/[\s,:_-]/g, '')); }
  function XH(b) { return bytesToHex(b instanceof Uint8Array ? b : new Uint8Array(b)); }
  function BV(v) { return v instanceof Uint8Array ? v : new Uint8Array(v); }

  /* ---------- 测试钩子（供 t_b208.js 逐字节对拍，UI 不直接调用） ---------- */
  window.__b208Test = { eme: emeCrypt, m2: m2 };

  /* ===== 模式 I · EME 原版（Halevi–Rogaway 2003） ===== */
  reg({ id: 'eme', name: 'EME（EME-32 原版）', group: '对称加密', key: true, param: true,
    keyLabel: '密钥（Hex，16 / 24 / 32 字节）',
    paramLabel: 'Tweak（Hex，16 字节，默认全零）', oneway: false,
    info: 'EME（ECB-Mask-ECB，Halevi–Rogaway 2003 / ePrint 2003/147）：可并行的宽块可调整加密，'
        + '明文需 1..128 个 16 字节整块，长度保持。与已上线 eme2（IEEE 1619.2）不兼容：EME 原版'
        + '无关联数据、tweak 固定 16 字节、2^i 倍乘走 EME-32 草案的 little-endian xtimes。'
        + '逐字节对拍 Halevi 官方 EME-32 向量（buf9F2E / buf0809），独立 Python 裁判交叉校验。'
        + '仅用于兼容与教学，磁盘加密请优先用已上线 XTS / HCTR2 / eme2。',
    enc: function (b, k, p) {
      var tw = p ? H(p) : new Uint8Array(16);
      return bytesOut(emeCrypt(H(k), tw, BV(b), false), 'hex');
    },
    dec: function (b, k, p) {
      var tw = p ? H(p) : new Uint8Array(16);
      var d = (typeof b === 'string') ? H(b) : BV(b);
      return bytesOut(emeCrypt(H(k), tw, d, true), 'hex');
    } });
})();
