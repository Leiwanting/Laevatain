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
 * ZUC-256 流密码（3GPP TS 35.246 / TS 35.247）
 *
 * 参照物：TS 35.246 §6.2.7 Key/IV-loading（7-bit π 常数 d_i）、
 *         Annex A 参考 C（ZUC256_INIT_ROUND_CLOCKS = 48）、
 *         TS 35.247 §5.3 三组 32 字密钥流（已逐字对拍通过）。
 *
 * 与 ZUC-128 的关系：F 函数（BitReorganization + FSM + LFSR 模 2^31-1）
 * 完全等价，故直接复用 crypto_zuc.js 的 zucF / zucGenerate / zucLfsrWork。
 * 差异只在两点：
 *   ① key/IV 装填：256-bit key + 128-bit IV，s_i = K_i<<23 ^ d_i<<16 ^ b<<8 ^ a
 *      （d_i 是 7-bit 常数，放在 bit16..22；ZUC-128 用的是 15-bit D 放 bit8..22）
 *   ② 初始化 48 轮（ZUC-128 是 32 轮），之后同样丢弃首字。
 *
 * ⚠ 本条目只做 keystream mode（IV 16 字节）。MAC mode 用 184-bit IV
 *    （GM/T 0001 扩展的 25 字节 IV）与不同 d 常数，不在此混用。
 * ============================================================ */
(function () {
  'use strict';
  var Z256_D = [0x64, 0x43, 0x7b, 0x2a, 0x11, 0x05, 0x51, 0x42,
                0x1a, 0x31, 0x18, 0x66, 0x14, 0x2e, 0x01, 0x5c];
  /* Annex A 的 zuci(i,b,a) 对照表：每对是 (b, a) */
  function z256Pairs(key, iv) {
    return [
      [key[16], key[24]], [key[17], key[25]], [key[18], key[26]], [key[19], key[27]],
      [key[20], key[28]], [key[21], key[29]], [key[22], key[30]],
      [iv[0], iv[8]], [iv[1], iv[9]], [iv[2], iv[10]], [iv[3], iv[11]],
      [iv[4], iv[12]], [iv[5], iv[13]], [iv[6], iv[14]], [iv[7], iv[15]],
      [key[23], key[31]]
    ];
  }
  function z256BR(st) {
    var S = st.S;
    /* br_hl(a,b) = ((a<<1)&0xffff0000)|(b&0xffff) ⇔ ((a>>>15)<<16)|(b&0xffff)
       br_lh(a,b) = (a<<16)|(b>>>15)              ⇔ ((a&0xffff)<<16)|(b>>>15) */
    return [
      (((S[15] >>> 15) << 16) | (S[14] & 0xffff)) >>> 0,
      (((S[11] & 0xffff) << 16) | (S[9] >>> 15)) >>> 0,
      (((S[7] & 0xffff) << 16) | (S[5] >>> 15)) >>> 0
    ];
  }
  function zuc256Init(key, iv) {
    if (key.length !== 32) throw new Error('ZUC-256 密钥需 32 字节');
    if (iv.length !== 16) throw new Error('ZUC-256 keystream mode 的 IV 需 16 字节');
    var pairs = z256Pairs(key, iv), S = new Array(16), i, br;
    for (i = 0; i < 16; i++) {
      S[i] = (((key[i] << 23) ^ (Z256_D[i] << 16) ^ (pairs[i][0] << 8) ^ pairs[i][1]) >>> 0) & 0x7fffffff;
    }
    var st = { S: S, R1: 0, R2: 0 };
    for (i = 0; i < 48; i++) {
      br = z256BR(st);
      zucLfsrWork(st, zucF(st, br[0], br[1], br[2]) >>> 1);
    }
    zucGenerate(st);   /* 丢弃首字，与 Annex A 的 i=48 一致 */
    return st;
  }
  function zuc256Keystream(key, iv, words) {
    var st = zuc256Init(key, iv), out = new Uint8Array(words * 4), z, i;
    for (i = 0; i < words; i++) {
      z = zucGenerate(st);
      out[i * 4] = (z >>> 24) & 255; out[i * 4 + 1] = (z >>> 16) & 255;
      out[i * 4 + 2] = (z >>> 8) & 255; out[i * 4 + 3] = z & 255;
    }
    return out;
  }
  function zuc256Crypt(data, key, iv) {
    var ks = zuc256Keystream(key, iv, Math.ceil(data.length / 4));
    var out = new Uint8Array(data.length), i;
    for (i = 0; i < data.length; i++) out[i] = data[i] ^ ks[i];
    return out;
  }
  window.__zuc256Test = { keystream: zuc256Keystream, init: zuc256Init, D: Z256_D };

  reg({ id: 'zuc256', name: 'ZUC-256（3GPP TS 35.246）', group: '对称加密', stream: true, key: true,
    keyLabel: '密钥（Hex，32 字节）', paramLabel: 'IV（Hex，16 字节）', param: true, paramOptional: true,
    ivNeed: true, ivOptional: true, ivLabel: 'IV（16 字节 Hex）；留空则随机生成并前置在密文里',
    info: 'ZUC-256 流密码（3GPP TS 35.246 / 35.247，keystream mode）。256 位密钥、128 位 IV，初始化 48 轮后丢弃首字。与已上线的 ZUC-128（GM/T 0001.1）共用 F 函数但装填与轮数不同，密文不兼容。官方向量：TS 35.247 §5.3 三组 32 字密钥流逐字对拍通过。流密码：加密与解密是同一操作；MAC mode（184-bit IV）不在本条目内。',
    enc: function (b, k, p, fmt, k2, ivHex) {
      p = String(ivHex || '').replace(/[\s,:_-]/g, '') || p;
      var key = hexToBytes(k);
      if (key.length !== 32) throw new Error('ZUC-256 密钥需 32 字节（64 位 Hex）');
      var iv = (p && String(p).trim()) ? hexToBytes(String(p).trim()) : crypto.getRandomValues(new Uint8Array(16));
      if (iv.length !== 16) throw new Error('ZUC-256 IV 需 16 字节');
      return bytesOut(concatBytes(iv, zuc256Crypt(b, key, iv)), fmt);
    },
    dec: function (b, k, p, fmt, k2, ivHex) {
      p = String(ivHex || '').replace(/[\s,:_-]/g, '') || p;
      var data;
      if (b instanceof Uint8Array || ArrayBuffer.isView(b)) data = new Uint8Array(b);
      else { try { data = bytesIn(String(b), fmt || 'hex'); } catch (e) { data = base64ToBytes(String(b)); } }
      if (data.length < 16) throw new Error('密文至少需 16 字节（前 16 字节是 IV）');
      var key = hexToBytes(k);
      if (key.length !== 32) throw new Error('ZUC-256 密钥需 32 字节');
      return zuc256Crypt(data.subarray(16), key, data.subarray(0, 16));
    } });
})();
