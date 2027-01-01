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

  var SBOX = [0xC, 0x5, 0x6, 0xB, 0x9, 0x0, 0xA, 0xD,
              0x3, 0xE, 0xF, 0x8, 0x4, 0x7, 0x1, 0x2];
  var SBOX_INV = (function () {
    var inv = new Uint8Array(16), i;
    for (i = 0; i < 16; i++) inv[SBOX[i]] = i;
    return inv;
  })();

  
  function bytesToBits(b) {
    var bits = new Uint8Array(64), j, m;
    for (j = 0; j < 8; j++)
      for (m = 0; m < 8; m++) bits[63 - 8 * j - m] = (b[j] >> (7 - m)) & 1;
    return bits;
  }
  function bitsToBytes(bits) {
    var b = new Uint8Array(8), j, m;
    for (j = 0; j < 8; j++) {
      var v = 0;
      for (m = 0; m < 8; m++) v |= (bits[63 - 8 * j - m] & 1) << (7 - m);
      b[j] = v;
    }
    return b;
  }

  function pLayer(b) {
    var bits = bytesToBits(b), out = new Uint8Array(64), i;
    for (i = 0; i < 63; i++) out[(i * 16) % 63] = bits[i];
    out[63] = bits[63];
    return bitsToBytes(out);
  }
  function pLayerInv(b) {
    var bits = bytesToBits(b), out = new Uint8Array(64), i;
    for (i = 0; i < 63; i++) out[i] = bits[(i * 16) % 63];
    out[63] = bits[63];
    return bitsToBytes(out);
  }

  function sBoxLayer(b, box) {
    var o = new Uint8Array(8), i;
    for (i = 0; i < 8; i++) o[i] = (box[(b[i] >> 4) & 15] << 4) | box[b[i] & 15];
    return o;
  }

  function addRoundKey(st, k) {
    var i;
    for (i = 0; i < 8; i++) st[i] ^= k[i];
  }

  function keySchedule(key) {
    var len = key.length === 10 ? 80 : (key.length === 16 ? 128 : 0);
    if (!len) throw new Error('PRESENT 密钥必须为 10 字节（80 位）或 16 字节（128 位），收到 ' + (key ? key.length : 'null'));
    var reg = new Uint8Array(len), i, j, m;
    for (j = 0; j < key.length; j++)
      for (m = 0; m < 8; m++) reg[8 * j + m] = (key[j] >> (7 - m)) & 1;

    var rk = [];
    for (i = 1; i <= 32; i++) {
      var rkb = new Uint8Array(8);
      for (j = 0; j < 8; j++) {
        var v = 0;
        for (m = 0; m < 8; m++) v |= (reg[8 * j + m] & 1) << (7 - m);
        rkb[j] = v;
      }
      rk.push(rkb);
      if (i === 32) break;

      
      var nr = new Uint8Array(len);
      for (j = 0; j < len; j++) nr[j] = reg[(j + 61) % len];
      reg = nr;

      
      var nib = (reg[0] << 3) | (reg[1] << 2) | (reg[2] << 1) | reg[3];
      var sn = SBOX[nib];
      reg[0] = (sn >> 3) & 1; reg[1] = (sn >> 2) & 1; reg[2] = (sn >> 1) & 1; reg[3] = sn & 1;
      if (len === 128) {
        var nib2 = (reg[4] << 3) | (reg[5] << 2) | (reg[6] << 1) | reg[7];
        var sn2 = SBOX[nib2];
        reg[4] = (sn2 >> 3) & 1; reg[5] = (sn2 >> 2) & 1; reg[6] = (sn2 >> 1) & 1; reg[7] = sn2 & 1;
      }

      
      var cpos = (len === 80) ? 60 : 61;
      for (m = 0; m < 5; m++) reg[cpos + m] ^= (i >> (4 - m)) & 1;
    }
    return rk;
  }

  function presentEnc(pt, rk) {
    if (!pt || pt.length !== 8) throw new Error('PRESENT 明文必须为 8 字节，收到 ' + (pt ? pt.length : 'null'));
    var st = new Uint8Array(pt), i;
    for (i = 0; i < 31; i++) {
      addRoundKey(st, rk[i]);
      st = sBoxLayer(st, SBOX);
      st = pLayer(st);
    }
    addRoundKey(st, rk[31]);
    return st;
  }
  function presentDec(ct, rk) {
    if (!ct || ct.length !== 8) throw new Error('PRESENT 密文必须为 8 字节，收到 ' + (ct ? ct.length : 'null'));
    var st = new Uint8Array(ct), i;
    addRoundKey(st, rk[31]);
    for (i = 30; i >= 0; i--) {
      st = pLayerInv(st);
      st = sBoxLayer(st, SBOX_INV);
      addRoundKey(st, rk[i]);
    }
    return st;
  }

  var api = {
    SBOX: SBOX, SBOX_INV: SBOX_INV,
    keySchedule: keySchedule,
    presentEnc: presentEnc, presentDec: presentDec,
    pLayer: pLayer, pLayerInv: pLayerInv, sBoxLayer: sBoxLayer
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.PRESENT = api;
})(typeof window !== 'undefined' ? window : globalThis);
