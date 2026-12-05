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
 * SKIPJACK —— 64 位分组 / 80 位密钥
 *   设计：NSA，1987；1998 年 5 月解密公开，用于 Clipper 芯片
 *
 * 参照物（三个独立来源一致）：
 *   1. NIST《SKIPJACK and KEA Algorithm Specifications》(1998-05) 第 18 页
 *      —— 给出 key=00998877665544332211 / pt=33221100ddccbbaa 的
 *         32 轮全部中间状态 w1..w4，可把错误定位到具体某一轮
 *   2. Bouncy Castle SkipjackTest
 *   3. LibTomCrypt skipjack.c（含两块相同的用例）
 *
 * 字节序：按规范文档写法，w1 = 输入前两字节（大端）。
 *   NIST SP 800-17 的 KAT 表把 key/pt/ct 整体按小端反转印刷，
 *   若要用那张表需先反转，本实现不采用该写法。
 *
 * 实现要点（两个易错处）：
 *   · 密钥无编排：第 i 轮（0-based）直接用 key[4i], key[4i+1],
 *     key[4i+2], key[4i+3]（下标 mod 10），周期 5 轮
 *   · Rule B 的 w3' = w1 ^ w2 ^ counter 中，右端的 w1、w2 都是**旧值**
 *     （同时赋值），写成新的 G(w1) 会在第 9 轮就与官方值分岔
 *
 * 状态：已废弃。NIST 2015 年撤销批准；存在差分与相关密钥攻击。
 *       本项目保留仅作密码学史教学，禁止用于任何实际保护。
 * ============================================================ */
(function (global) {
  'use strict';

  /* F 表：256 字节置换。校验点 F[0x00]=0xa3、F[0x22]=0x02、F[0xff]=0x46 */
  var F = new Uint8Array([
    0xa3, 0xd7, 0x09, 0x83, 0xf8, 0x48, 0xf6, 0xf4, 0xb3, 0x21, 0x15, 0x78, 0x99, 0xb1, 0xaf, 0xf9,
    0xe7, 0x2d, 0x4d, 0x8a, 0xce, 0x4c, 0xca, 0x2e, 0x52, 0x95, 0xd9, 0x1e, 0x4e, 0x38, 0x44, 0x28,
    0x0a, 0xdf, 0x02, 0xa0, 0x17, 0xf1, 0x60, 0x68, 0x12, 0xb7, 0x7a, 0xc3, 0xe9, 0xfa, 0x3d, 0x53,
    0x96, 0x84, 0x6b, 0xba, 0xf2, 0x63, 0x9a, 0x19, 0x7c, 0xae, 0xe5, 0xf5, 0xf7, 0x16, 0x6a, 0xa2,
    0x39, 0xb6, 0x7b, 0x0f, 0xc1, 0x93, 0x81, 0x1b, 0xee, 0xb4, 0x1a, 0xea, 0xd0, 0x91, 0x2f, 0xb8,
    0x55, 0xb9, 0xda, 0x85, 0x3f, 0x41, 0xbf, 0xe0, 0x5a, 0x58, 0x80, 0x5f, 0x66, 0x0b, 0xd8, 0x90,
    0x35, 0xd5, 0xc0, 0xa7, 0x33, 0x06, 0x65, 0x69, 0x45, 0x00, 0x94, 0x56, 0x6d, 0x98, 0x9b, 0x76,
    0x97, 0xfc, 0xb2, 0xc2, 0xb0, 0xfe, 0xdb, 0x20, 0xe1, 0xeb, 0xd6, 0xe4, 0xdd, 0x47, 0x4a, 0x1d,
    0x42, 0xed, 0x9e, 0x6e, 0x49, 0x3c, 0xcd, 0x43, 0x27, 0xd2, 0x07, 0xd4, 0xde, 0xc7, 0x67, 0x18,
    0x89, 0xcb, 0x30, 0x1f, 0x8d, 0xc6, 0x8f, 0xaa, 0xc8, 0x74, 0xdc, 0xc9, 0x5d, 0x5c, 0x31, 0xa4,
    0x70, 0x88, 0x61, 0x2c, 0x9f, 0x0d, 0x2b, 0x87, 0x50, 0x82, 0x54, 0x64, 0x26, 0x7d, 0x03, 0x40,
    0x34, 0x4b, 0x1c, 0x73, 0xd1, 0xc4, 0xfd, 0x3b, 0xcc, 0xfb, 0x7f, 0xab, 0xe6, 0x3e, 0x5b, 0xa5,
    0xad, 0x04, 0x23, 0x9c, 0x14, 0x51, 0x22, 0xf0, 0x29, 0x79, 0x71, 0x7e, 0xff, 0x8c, 0x0e, 0xe2,
    0x0c, 0xef, 0xbc, 0x72, 0x75, 0x6f, 0x37, 0xa1, 0xec, 0xd3, 0x8e, 0x62, 0x8b, 0x86, 0x10, 0xe8,
    0x08, 0x77, 0x11, 0xbe, 0x92, 0x4f, 0x24, 0xc5, 0x32, 0x36, 0x9d, 0xcf, 0xf3, 0xa6, 0xbb, 0xac,
    0x5e, 0x6c, 0xa9, 0x13, 0x57, 0x25, 0xb5, 0xe3, 0xbd, 0xa8, 0x3a, 0x01, 0x05, 0x59, 0x2a, 0x46
  ]);

  /* G：4 步 Feistel，每步吃一个密钥字节 */
  function G(w, k0, k1, k2, k3) {
    var g1 = (w >>> 8) & 0xFF, g2 = w & 0xFF;
    var g3 = g1 ^ F[g2 ^ k0];
    var g4 = g2 ^ F[g3 ^ k1];
    var g5 = g3 ^ F[g4 ^ k2];
    var g6 = g4 ^ F[g5 ^ k3];
    return ((g5 << 8) | g6) & 0xFFFF;
  }

  /* G 的逆：由 (g5,g6) 反推 (g1,g2) */
  function Ginv(w, k0, k1, k2, k3) {
    var g5 = (w >>> 8) & 0xFF, g6 = w & 0xFF;
    var g4 = g6 ^ F[g5 ^ k3];
    var g3 = g5 ^ F[g4 ^ k2];
    var g2 = g4 ^ F[g3 ^ k1];
    var g1 = g3 ^ F[g2 ^ k0];
    return ((g1 << 8) | g2) & 0xFFFF;
  }

  /* Rule A 用于第 1–8、17–24 轮；其余为 Rule B（i 为 0-based） */
  function ruleA(i) { return i < 8 || (i >= 16 && i < 24); }

  function encBlock(pt, key) {
    var w = [0, 0, 0, 0], i;
    for (i = 0; i < 4; i++) w[i] = (pt[2 * i] << 8) | pt[2 * i + 1];
    for (i = 0; i < 32; i++) {
      var b = (4 * i) % 10;
      var gw = G(w[0], key[b], key[(b + 1) % 10], key[(b + 2) % 10], key[(b + 3) % 10]);
      var c = i + 1, n0, n1, n2, n3;
      if (ruleA(i)) { n0 = gw ^ w[3] ^ c; n1 = gw; n2 = w[1];              n3 = w[2]; }
      else          { n0 = w[3];          n1 = gw; n2 = w[0] ^ w[1] ^ c;   n3 = w[2]; }
      w[0] = n0 & 0xFFFF; w[1] = n1 & 0xFFFF; w[2] = n2 & 0xFFFF; w[3] = n3 & 0xFFFF;
    }
    return new Uint8Array([w[0] >> 8, w[0] & 255, w[1] >> 8, w[1] & 255,
                           w[2] >> 8, w[2] & 255, w[3] >> 8, w[3] & 255]);
  }

  function decBlock(ct, key) {
    var w = [0, 0, 0, 0], i;
    for (i = 0; i < 4; i++) w[i] = (ct[2 * i] << 8) | ct[2 * i + 1];
    for (i = 31; i >= 0; i--) {
      var b = (4 * i) % 10, c = i + 1, o0, o1, o2, o3;
      if (ruleA(i)) {
        /* 逆 A：w1=Ginv(w2')、w2=w3'、w3=w4'、w4=w1'^w2'^c */
        o0 = Ginv(w[1], key[b], key[(b + 1) % 10], key[(b + 2) % 10], key[(b + 3) % 10]);
        o1 = w[2];
        o2 = w[3];
        o3 = w[0] ^ w[1] ^ c;
      } else {
        /* 逆 B：w1=Ginv(w2')、w2=w3'^w1^c、w3=w4'、w4=w1'
           ⚠ w2 要用 w[2]（w3'），写成 w[0] 会让第 32 轮还原出的 w2 变成 0x3f7b（应为 0x60ee） */
        o0 = Ginv(w[1], key[b], key[(b + 1) % 10], key[(b + 2) % 10], key[(b + 3) % 10]);
        o1 = w[2] ^ o0 ^ c;
        o2 = w[3];
        o3 = w[0];
      }
      w[0] = o0 & 0xFFFF; w[1] = o1 & 0xFFFF; w[2] = o2 & 0xFFFF; w[3] = o3 & 0xFFFF;
    }
    return new Uint8Array([w[0] >> 8, w[0] & 255, w[1] >> 8, w[1] & 255,
                           w[2] >> 8, w[2] & 255, w[3] >> 8, w[3] & 255]);
  }

  global.SKIPJACK = { encBlock: encBlock, decBlock: decBlock, G: G, Ginv: Ginv, F: F };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.SKIPJACK;
})(typeof window !== 'undefined' ? window : globalThis);
