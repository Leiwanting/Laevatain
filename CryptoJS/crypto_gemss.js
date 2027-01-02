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
  if (typeof reg !== 'function') return;

  // GeMSS 缩比参数：GF(2^16)，v=2，Δ=2，m=14，n=16，N=18；HFE 项 X^{2^i+2^j}（i,j≤4）
  var NB = 16, VV = 2, DELTA = 2, M = NB - DELTA, NN = NB + VV, D4 = 4;
  var POLY = 0x1100B; // x^16 + x^12 + x^3 + x + 1
  var ORD = 65535;

  var EXP = new Uint16Array(ORD * 2 + 2), LOG = new Int32Array(65536).fill(-1);
  (function () {
    var x = 1, i;
    for (i = 0; i < ORD; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x10000) x ^= POLY; }
    for (i = ORD; i < EXP.length; i++) EXP[i] = EXP[i - ORD];
  })();
  function gmul(a, b) { return (a && b) ? EXP[LOG[a] + LOG[b]] : 0; }
  function gsq(a) { return a ? EXP[(LOG[a] << 1) % ORD] : 0; }
  function popcnt(x) { var c = 0; while (x) { x &= x - 1n; c++; } return c; }
  function applyMat(rows, x, n) {
    var y = 0n;
    for (var i = 0; i < n; i++) if (popcnt(rows[i] & x) & 1) y |= 1n << BigInt(i);
    return y;
  }
  function matInv2(rows, n) {
    var a = rows.slice(), inv = [], i;
    for (i = 0; i < n; i++) inv.push(1n << BigInt(i));
    for (var c = 0; c < n; c++) {
      var p = -1;
      for (i = c; i < n; i++) if ((a[i] >> BigInt(c)) & 1n) { p = i; break; }
      if (p < 0) return null;
      if (p !== c) { var t = a[p]; a[p] = a[c]; a[c] = t; t = inv[p]; inv[p] = inv[c]; inv[c] = t; }
      for (i = 0; i < n; i++) if (i !== c && ((a[i] >> BigInt(c)) & 1n)) { a[i] ^= a[c]; inv[i] ^= inv[c]; }
    }
    return inv;
  }
  function cat() {
    var n = 0, i;
    for (i = 0; i < arguments.length; i++) n += arguments[i].length;
    var o = new Uint8Array(n), p = 0;
    for (i = 0; i < arguments.length; i++) { o.set(arguments[i], p); p += arguments[i].length; }
    return o;
  }
  function Stream(seed) { this.seed = seed; this.ctr = 0; this.buf = null; this.pos = 0; }
  Stream.prototype.byte = function () {
    if (!this.buf || this.pos >= this.buf.length) {
      var c = new Uint8Array(4), v = this.ctr++;
      c[0] = (v >>> 24) & 255; c[1] = (v >>> 16) & 255; c[2] = (v >>> 8) & 255; c[3] = v & 255;
      this.buf = shake256Digest(cat(this.seed, c), 512); this.pos = 0;
    }
    return this.buf[this.pos++];
  };
  Stream.prototype.u16 = function () { return (this.byte() | (this.byte() << 8)) & 0xFFFF; };
  function randRows(st, n, cnt) {
    var lim = 1n << BigInt(n), rows = [];
    for (var i = 0; i < cnt; i++) {
      var v = 0n;
      for (var k = 0; k < n; k += 8) v |= BigInt(st.byte()) << BigInt(k);
      rows.push(v & (lim - 1n));
    }
    return rows;
  }
  function randInv2(st, n) {
    for (var k = 0; k < 64; k++) {
      var A = randRows(st, n, n), B = matInv2(A, n);
      if (B) return { A: A, B: B };
    }
    throw new Error('GF(2) 矩阵采样失败（不可逆）');
  }

  function derive(seed) {
    var st = new Stream(seed), s = randInv2(st, M), t = randInv2(st, NN), i, j;
    var cf = [];
    for (i = 0; i <= D4; i++) for (j = i; j <= D4; j++) cf.push(st.u16());
    var a0 = [], a1 = [];
    for (i = 0; i <= D4; i++) a0.push(st.u16());
    for (i = 0; i <= D4; i++) a1.push(st.u16());
    var c0 = st.u16();
    return { S: s.A, Sinv: s.B, T: t.A, Tinv: t.B, cf: cf, a0: a0, a1: a1, c0: c0, pm: null };
  }

  function centralF(D, X, vb) {
    var z = [X & 0xFFFF, 0, 0, 0, 0], i, j, k = 0, out;
    for (i = 1; i <= D4; i++) z[i] = gsq(z[i - 1]);
    out = D.c0;
    for (i = 0; i <= D4; i++) for (j = i; j <= D4; j++) {
      var c = D.cf[k++];
      if (c) { var p = gmul(z[i], z[j]); if (p) out ^= gmul(c, p); }
    }
    if (vb & 1) for (i = 0; i <= D4; i++) { var q0 = gmul(D.a0[i], z[i]); if (q0) out ^= q0; }
    if (vb & 2) for (i = 0; i <= D4; i++) { var q1 = gmul(D.a1[i], z[i]); if (q1) out ^= q1; }
    return out & 0xFFFF;
  }
  function pubEval(D, z) {
    var u = applyMat(D.T, z, NN);
    var X = Number(u & 0xFFFFn);
    var vb = Number((u >> BigInt(NB)) & 3n);
    var o = centralF(D, X, vb) & 0x3FFF;
    return applyMat(D.S, BigInt(o), M);
  }
  function publicMap(D) {
    if (D.pm) return D.pm;
    var c = pubEval(D, 0n), lin = [], cross = [], i, j, ex = [];
    for (i = 0; i < NN; i++) {
      var e = 1n << BigInt(i);
      ex.push(e);
      lin.push(pubEval(D, e) ^ c);
    }
    for (i = 0; i < NN; i++) {
      cross.push([]);
      for (j = 0; j < NN; j++) cross[i].push(0n);
      for (j = i + 1; j < NN; j++) cross[i][j] = pubEval(D, ex[i] | ex[j]) ^ pubEval(D, ex[i]) ^ pubEval(D, ex[j]) ^ c;
    }
    D.pm = { c: c, lin: lin, cross: cross };
    return D.pm;
  }
  function pubCoef(pm, z) {
    var y = pm.c, i, j;
    for (i = 0; i < NN; i++) if ((z >> BigInt(i)) & 1n) {
      y ^= pm.lin[i];
      for (j = i + 1; j < NN; j++) if ((z >> BigInt(j)) & 1n) y ^= pm.cross[i][j];
    }
    return y;
  }
  function digestBits(msg, salt) {
    var d = sha256Bytes(cat(msg, salt)), h = 0n;
    for (var i = 0; i < M; i++) if ((d[i >> 3] >> (i & 7)) & 1) h |= 1n << BigInt(i);
    return h;
  }
  function signWith(D, msg, salt) {
    var h = digestBits(msg, salt), yt = Number(applyMat(D.Sinv, h, M));
    var lim = 1 << NN;
    for (var at = 0; at < 64; at++) {
      var rb = lsctRandomBytes(3), st = ((rb[0] << 16) | (rb[1] << 8) | rb[2]) & (lim - 1), k;
      for (k = 0; k < lim; k++) {
        var u = (st + k) & (lim - 1);
        if ((centralF(D, u & 0xFFFF, (u >> NB) & 3) & 0x3FFF) === yt) {
          return { z: applyMat(D.Tinv, BigInt(u), NN), tries: k + 1 };
        }
      }
    }
    throw new Error('GeMSS 签名失败：未找到原像');
  }
  function packSig(z, salt) {
    var sig = new Uint8Array(8 + 3);
    sig.set(salt, 0);
    for (var i = 0; i < 3; i++) sig[8 + 2 - i] = Number((z >> BigInt(8 * i)) & 0xFFn);
    return sig;
  }

  function h2b(t) {
    var s = String(t == null ? '' : t).trim().replace(/\s+/g, '');
    if (!/^[0-9a-fA-F]*$/.test(s) || s.length % 2) throw new Error('Hex 需偶数位十六进制字符');
    var o = new Uint8Array(s.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16);
    return o;
  }
  function b2h(b) { var s = ''; for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2); return s; }
  function toBytes(b) { return b instanceof Uint8Array ? b : (typeof b === 'string' ? new TextEncoder().encode(b) : new Uint8Array(b || [])); }
  var WARN = '⚠ 已破解：2022 年 Beullens 的 Support-Minors 攻击使 GeMSS 被 NIST 淘汰。本条为教学缩比参数（GF(2^16)，n=16，v=2，Δ=2，m=14），非官方 GeMSS128（n=174，D=513），不可用于任何真实场景。';

  reg({ id: 'gemss-keygen', name: 'GeMSS 密钥生成（已破解，缩比 HFEv-）', group: '后量子密码',
    key: true, keyOptional: true, keyLabel: '可选：sk_seed（32 字节 Hex，留空随机）',
    info: 'GeMSS（HFEv- 多变量签名）的缩比教学实现：GF(2^16)，n=16，v=2，Δ=2，m=14，HFE 项 X^{2^i+2^j}（i,j≤4），公钥 301 字节（14×172 bit），签名 11 字节（salt 8 + z 3）。私钥用 32 字节 sk_seed 作句柄，S/T/中心映射由 SHAKE256 展开。\n' + WARN,
    enc: function (b, k) {
      var seed = String(k == null ? '' : k).trim() ? h2b(k) : lsctRandomBytes(32);
      if (seed.length !== 32) throw new Error('sk_seed 必须 32 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      var D = derive(seed), t0 = Date.now(), pm = publicMap(D), ms = Date.now() - t0;
      if (!pm) throw new Error('公钥展开失败');
      return { text: 'GeMSS（缩比 HFEv-）密钥对\n' +
        'sk_seed  = ' + b2h(seed) + '\n' +
        '参数     = GF(2^16), n=16, v=2, Δ=2, m=14 (N=18)\n' +
        '公钥长度 = 301 字节（14 × 172 bit）\n' +
        '签名长度 = 11 字节（salt 8 + z 3）\n' +
        '公钥展开 = ' + ms + ' ms\n\n' + WARN };
    } });

  reg({ id: 'gemss-sign', name: 'GeMSS 签名（已破解，缩比 HFEv-）', group: '后量子密码',
    key: true, keyLabel: 'sk_seed（32 字节 Hex，来自「GeMSS 密钥生成」）',
    param: true, paramOptional: true, paramLabel: '可选：salt（8 字节 Hex，留空随机）',
    info: 'GeMSS 签名：h = SHA-256(消息‖salt) 低 14 位 → S⁻¹h → 穷举 F2^18 的 (X,vinegar) 让中心映射 F 低 14 位命中（期望约 16 个解）→ z = T⁻¹u → 输出 salt(8)‖z(3)。\n' + WARN,
    enc: function (b, k, p) {
      var seed = h2b(k);
      if (seed.length !== 32) throw new Error('sk_seed 必须 32 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      var salt = String(p == null ? '' : p).trim() ? h2b(p) : lsctRandomBytes(8);
      if (salt.length !== 8) throw new Error('salt 必须 8 字节（16 个十六进制字符），当前 ' + salt.length + ' 字节');
      var D = derive(seed), t0 = Date.now(), r = signWith(D, toBytes(b), salt), sig = packSig(r.z, salt);
      return { text: 'GeMSS（缩比 HFEv-）签名\n' +
        '消息长度 = ' + toBytes(b).length + ' 字节\n' +
        'salt     = ' + b2h(salt) + '\n' +
        '穷举步数 = ' + r.tries + ' · 耗时 ' + (Date.now() - t0) + ' ms\n' +
        '签名长度 = ' + sig.length + ' 字节\n\n签名（Hex）=\n' + b2h(sig) };
    } });

  reg({ id: 'gemss-verify', name: 'GeMSS 验签（已破解，缩比 HFEv-）', group: '后量子密码',
    key: true, keyLabel: 'sk_seed（32 字节 Hex，来自「GeMSS 密钥生成」）',
    param: true, paramLabel: '签名（11 字节 Hex = 22 字符）',
    info: 'GeMSS 验签：拆 salt(8B) 与 z(3B) → 由 sk_seed 展开公钥二次型（301 字节）→ 计算 P(z) 与 SHA-256(消息‖salt) 低 14 位比对。\n' + WARN,
    enc: function (b, k, p) {
      var seed = h2b(k);
      if (seed.length !== 32) throw new Error('sk_seed 必须 32 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      var sig = h2b(p);
      if (sig.length !== 11) throw new Error('签名必须 11 字节（22 个十六进制字符），当前 ' + sig.length + ' 字节');
      var z = (BigInt(sig[8]) << 16n) | (BigInt(sig[9]) << 8n) | BigInt(sig[10]);
      if (z >> BigInt(NN)) throw new Error('签名 z 超出 18 位范围');
      var salt = sig.subarray(0, 8);
      var D = derive(seed), pm = publicMap(D);
      var ok = pubCoef(pm, z) === digestBits(toBytes(b), salt);
      return { text: 'GeMSS（缩比 HFEv-）验签\n' + (ok ? '✓ 签名有效' : '✗ 签名无效') +
        '\nsalt     = ' + b2h(salt) + '\n签名长度 = ' + sig.length + ' 字节' };
    } });

  if (typeof globalThis !== 'undefined') globalThis.GEMSS = { derive: derive, centralF: centralF, pubEval: pubEval, publicMap: publicMap, signWith: signWith, NB: NB, M: M, NN: NN };
})();
