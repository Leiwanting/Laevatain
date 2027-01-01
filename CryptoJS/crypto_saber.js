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
  'use strict';
  if (typeof ALGOS === 'undefined') return;

  
  function makeSaber(P) {
    var N = 256, EQ = 13, EP = 10;
    var L = P.L, MU = P.MU, ET = P.ET;
    var POLYBYTES = EQ * N / 8;                    // 416
    var POLYVECBYTES = L * POLYBYTES;
    var POLYCOINBYTES = MU * N / 8;
    var POLYCOMPRESSEDBYTES = EP * N / 8;          // 320
    var POLYVECCOMPRESSEDBYTES = L * POLYCOMPRESSEDBYTES;
    var SCALEBYTES_KEM = ET * N / 8;
    var INCPA_PKBYTES = POLYVECCOMPRESSEDBYTES + 32;
    var PKBYTES = INCPA_PKBYTES;
    var SKBYTES = POLYVECBYTES + INCPA_PKBYTES + 32 + 32;
    var CTBYTES = POLYVECCOMPRESSEDBYTES + SCALEBYTES_KEM;
    var h1 = 1 << (EQ - EP - 1);
    var h2 = (1 << (EP - 2)) - (1 << (EP - ET - 1)) + (1 << (EQ - EP - 1));

    function BS2POLq(by, off, d, doff) {
      for (var j = 0; j < N / 8; j++) {
        var ob = off + 13 * j, od = doff + 8 * j;
        d[od + 0] = (by[ob + 0] & 0xff) | ((by[ob + 1] & 0x1f) << 8);
        d[od + 1] = ((by[ob + 1] >> 5) & 0x07) | ((by[ob + 2] & 0xff) << 3) | ((by[ob + 3] & 0x03) << 11);
        d[od + 2] = ((by[ob + 3] >> 2) & 0x3f) | ((by[ob + 4] & 0x7f) << 6);
        d[od + 3] = ((by[ob + 4] >> 7) & 0x01) | ((by[ob + 5] & 0xff) << 1) | ((by[ob + 6] & 0x0f) << 9);
        d[od + 4] = ((by[ob + 6] >> 4) & 0x0f) | ((by[ob + 7] & 0xff) << 4) | ((by[ob + 8] & 0x01) << 12);
        d[od + 5] = ((by[ob + 8] >> 1) & 0x7f) | ((by[ob + 9] & 0x3f) << 7);
        d[od + 6] = ((by[ob + 9] >> 6) & 0x03) | ((by[ob + 10] & 0xff) << 2) | ((by[ob + 11] & 0x07) << 10);
        d[od + 7] = ((by[ob + 11] >> 3) & 0x1f) | ((by[ob + 12] & 0xff) << 5);
      }
    }
    function POLq2BS(d, doff, by, off) {
      for (var j = 0; j < N / 8; j++) {
        var ob = off + 13 * j, od = doff + 8 * j;
        by[ob + 0] = d[od + 0] & 0xff;
        by[ob + 1] = ((d[od + 0] >> 8) & 0x1f) | ((d[od + 1] & 0x07) << 5);
        by[ob + 2] = (d[od + 1] >> 3) & 0xff;
        by[ob + 3] = ((d[od + 1] >> 11) & 0x03) | ((d[od + 2] & 0x3f) << 2);
        by[ob + 4] = ((d[od + 2] >> 6) & 0x7f) | ((d[od + 3] & 0x01) << 7);
        by[ob + 5] = (d[od + 3] >> 1) & 0xff;
        by[ob + 6] = ((d[od + 3] >> 9) & 0x0f) | ((d[od + 4] & 0x0f) << 4);
        by[ob + 7] = (d[od + 4] >> 4) & 0xff;
        by[ob + 8] = ((d[od + 4] >> 12) & 0x01) | ((d[od + 5] & 0x7f) << 1);
        by[ob + 9] = ((d[od + 5] >> 7) & 0x3f) | ((d[od + 6] & 0x03) << 6);
        by[ob + 10] = (d[od + 6] >> 2) & 0xff;
        by[ob + 11] = ((d[od + 6] >> 10) & 0x07) | ((d[od + 7] & 0x1f) << 3);
        by[ob + 12] = (d[od + 7] >> 5) & 0xff;
      }
    }
    function POLp2BS(d, doff, by, off) {
      for (var j = 0; j < N / 4; j++) {
        var ob = off + 5 * j, od = doff + 4 * j;
        by[ob + 0] = d[od + 0] & 0xff;
        by[ob + 1] = ((d[od + 0] >> 8) & 0x03) | ((d[od + 1] & 0x3f) << 2);
        by[ob + 2] = ((d[od + 1] >> 6) & 0x0f) | ((d[od + 2] & 0x0f) << 4);
        by[ob + 3] = ((d[od + 2] >> 4) & 0x3f) | ((d[od + 3] & 0x03) << 6);
        by[ob + 4] = (d[od + 3] >> 2) & 0xff;
      }
    }
    function BS2POLp(by, off, d, doff) {
      for (var j = 0; j < N / 4; j++) {
        var ob = off + 5 * j, od = doff + 4 * j;
        d[od + 0] = (by[ob + 0] & 0xff) | ((by[ob + 1] & 0x03) << 8);
        d[od + 1] = ((by[ob + 1] >> 2) & 0x3f) | ((by[ob + 2] & 0x0f) << 6);
        d[od + 2] = ((by[ob + 2] >> 4) & 0x0f) | ((by[ob + 3] & 0x3f) << 4);
        d[od + 3] = ((by[ob + 3] >> 6) & 0x03) | ((by[ob + 4] & 0xff) << 2);
      }
    }
    function POLT2BS(d, doff, by, off) {
      var j, ob, od;
      if (ET === 3) {
        for (j = 0; j < N / 8; j++) {
          ob = off + 3 * j; od = doff + 8 * j;
          by[ob + 0] = (d[od + 0] & 0x7) | ((d[od + 1] & 0x7) << 3) | ((d[od + 2] & 0x3) << 6);
          by[ob + 1] = ((d[od + 2] >> 2) & 0x01) | ((d[od + 3] & 0x7) << 1) | ((d[od + 4] & 0x7) << 4) | ((d[od + 5] & 0x01) << 7);
          by[ob + 2] = ((d[od + 5] >> 1) & 0x03) | ((d[od + 6] & 0x7) << 2) | ((d[od + 7] & 0x7) << 5);
        }
      } else if (ET === 4) {
        for (j = 0; j < N / 2; j++) { by[off + j] = (d[doff + 2 * j] & 0x0f) | ((d[doff + 2 * j + 1] & 0x0f) << 4); }
      } else {
        for (j = 0; j < N / 4; j++) {
          ob = off + 3 * j; od = doff + 4 * j;
          by[ob + 0] = (d[od + 0] & 0x3f) | ((d[od + 1] & 0x03) << 6);
          by[ob + 1] = ((d[od + 1] >> 2) & 0x0f) | ((d[od + 2] & 0x0f) << 4);
          by[ob + 2] = ((d[od + 2] >> 4) & 0x03) | ((d[od + 3] & 0x3f) << 2);
        }
      }
    }
    function BS2POLT(by, off, d, doff) {
      var j, ob, od;
      if (ET === 3) {
        for (j = 0; j < N / 8; j++) {
          ob = off + 3 * j; od = doff + 8 * j;
          d[od + 0] = by[ob + 0] & 0x07;
          d[od + 1] = (by[ob + 0] >> 3) & 0x07;
          d[od + 2] = ((by[ob + 0] >> 6) & 0x03) | ((by[ob + 1] & 0x01) << 2);
          d[od + 3] = (by[ob + 1] >> 1) & 0x07;
          d[od + 4] = (by[ob + 1] >> 4) & 0x07;
          d[od + 5] = ((by[ob + 1] >> 7) & 0x01) | ((by[ob + 2] & 0x03) << 1);
          d[od + 6] = (by[ob + 2] >> 2) & 0x07;
          d[od + 7] = (by[ob + 2] >> 5) & 0x07;
        }
      } else if (ET === 4) {
        for (j = 0; j < N / 2; j++) { d[doff + 2 * j] = by[off + j] & 0x0f; d[doff + 2 * j + 1] = (by[off + j] >> 4) & 0x0f; }
      } else {
        for (j = 0; j < N / 4; j++) {
          ob = off + 3 * j; od = doff + 4 * j;
          d[od + 0] = by[ob + 0] & 0x3f;
          d[od + 1] = ((by[ob + 0] >> 6) & 0x03) | ((by[ob + 1] & 0x0f) << 2);
          d[od + 2] = ((by[ob + 1] & 0xff) >> 4) | ((by[ob + 2] & 0x03) << 4);
          d[od + 3] = ((by[ob + 2] & 0xff) >> 2);
        }
      }
    }
    function BS2POLmsg(by, off, d) { for (var j = 0; j < 32; j++) for (var i = 0; i < 8; i++) d[j * 8 + i] = (by[off + j] >> i) & 0x01; }
    function POLmsg2BS(d, by, off) {
      for (var i = 0; i < 32; i++) by[off + i] = 0;
      for (var j = 0; j < 32; j++) for (var i2 = 0; i2 < 8; i2++) by[off + j] |= ((d[j * 8 + i2] & 0x01) << i2);
    }
    
    function cbd(buf, off, s, sOff) {
      var i, j, k, t, d;
      if (MU === 8) {
        for (i = 0; i < N / 4; i++) {
          t = 0; for (k = 0; k < 4; k++) t |= buf[off + 4 * i + k] << (8 * k);
          d = 0; for (j = 0; j < 4; j++) d += (t >>> j) & 0x11111111;
          s[sOff + 4 * i + 0] = ((d & 0xf) - ((d >> 4) & 0xf)) & 0xffff;
          s[sOff + 4 * i + 1] = (((d >> 8) & 0xf) - ((d >> 12) & 0xf)) & 0xffff;
          s[sOff + 4 * i + 2] = (((d >> 16) & 0xf) - ((d >> 20) & 0xf)) & 0xffff;
          s[sOff + 4 * i + 3] = (((d >> 24) & 0xf) - ((d >> 28) & 0xf)) & 0xffff;
        }
      } else if (MU === 6) {
        for (i = 0; i < N / 4; i++) {
          t = 0; for (k = 0; k < 3; k++) t |= buf[off + 3 * i + k] << (8 * k);
          d = 0; for (j = 0; j < 3; j++) d += (t >>> j) & 0x249249;
          s[sOff + 4 * i + 0] = ((d & 0x7) - ((d >> 3) & 0x7)) & 0xffff;
 