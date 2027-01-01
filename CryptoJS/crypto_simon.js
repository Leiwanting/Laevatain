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
  var CFG = {
    'simon64-96'  : { n: 32, m: 3, T: 42, z: 0x7369f885192c0ef5n },
    'simon64-128' : { n: 32, m: 4, T: 44, z: 0xfc2ce51207a635dbn },
    'simon128'    : { n: 64, m: 2, T: 68, z: 0x7369f885192c0ef5n },
    'simon128-192': { n: 64, m: 3, T: 69, z: 0xfc2ce51207a635dbn },
    'simon128-256': { n: 64, m: 4, T: 72, z: 0xfdc94c3a046d678bn }
  };
  var DESC = {
    'simon64-96'  : ['Simon-64/96', 8, 12],
    'simon64-128' : ['Simon-64/128', 8, 16],
    'simon128'    : ['Simon-128/128', 16, 16],
    'simon128-192': ['Simon-128/192', 16, 24],
    'simon128-256': ['Simon-128/256', 16, 32]
  };

  function make(id) {
    var c = CFG[id], n = c.n, W = n / 8, m = c.m, T = c.T;
    var MASK = (1n << BigInt(n)) - 1n, C = MASK ^ 3n;
    function ROTL(x, k) { return ((x << BigInt(k)) | (x >> BigInt(n - k))) & MASK; }
    function ROTR(x, k) { return ((x >> BigInt(k)) | (x << BigInt(n - k))) & MASK; }
    function rd(b, o) { var v = 0n; for (var i = W - 1; i >= 0; i--) v = (v << 8n) | BigInt(b[o + i]); return v; }
    function wr(v, b, o) { for (var i = 0; i < W; i++) { b[o + i] = Number(v & 0xffn); v >>= 8n; } }

    function ks(keyBytes) {
      var reg = [];
      for (var i = m - 1; i >= 0; i--) reg.push(rd(keyBytes, i * W));
      var rk = [];
      for (var r = 0; r < T; r++) {
        var zb = (c.z >> BigInt(r % 62)) & 1n;
        var v = C ^ zb ^ ROTR(reg[0], 3) ^ ROTR(reg[0], 4) ^ reg[m - 1];
        if (m === 4) { var t = reg[m - 2]; v ^= t ^ ROTR(t, 1); }
        rk.push(reg.pop()); reg.unshift(v & MASK);
      }
      return rk;
    }
    function enc(b, rk) {
      var x = rd(b, W), y = rd(b, 0);
      for (var i = 0; i < rk.length; i++) {
        var nx = rk[i] ^ ((((ROTL(x, 1) & ROTL(x, 8)) ^ y) ^ ROTL(x, 2)) & MASK);
        y = x; x = nx & MASK;
      }
      var o = new Uint8Array(2 * W); wr(y, o, 0); wr(x, o, W); return o;
    }
    function dec(b, rk) {
      var x = rd(b, W), y = rd(b, 0);
      for (var i = rk.length - 1; i >= 0; i--) {
        var ny = ((rk[i] ^ x) ^ ROTL(y, 2)) ^ (ROTL(y, 1) & ROTL(y, 8));
        x = y; y = ny & MASK;
      }
      var o = new Uint8Array(2 * W); wr(y, o, 0); wr(x, o, W); return o;
    }
    return function (keyBytes) {
      var want = DESC[id][2];
      if (!keyBytes || keyBytes.length !== want) {
        throw new Error(DESC[id][0] + ' 密钥必须是 ' + want + ' 字节（' + (want * 8) + ' 位），实得 ' + (keyBytes ? keyBytes.length : 0));
      }
      var rk = ks(keyBytes);
      return { enc: function (b) { return enc(b, rk); }, dec: function (b) { return dec(b, rk); } };
    };
  }

  globalThis.SIMON = { make: make, makeBlockFn: make('simon128') };

  if (typeof regSym !== 'function') return;
  Object.keys(CFG).forEach(function (id) {
    var d = DESC[id], c = CFG[id];
    regSym({
      id: id, name: d[0] + '（NSA 轻量分组密码）', group: '对称加密',
      blockSize: d[1], keyLen: d[2], makeBlockFn: make(id),
      info: 'NSA 2013 年轻量分组密码 Simon，' + d[1] * 8 + ' 位块 / ' + d[2] * 8 + ' 位密钥 / ' +
        c.T + ' 轮（轮数随参数集变，不是常数）。轮函数只用与/异或/循环移位。' +
        '官方向量：Crypto++ TestVectors/simon.txt 8/8 全过。字节序【小端】。'
    });
  });
})();
