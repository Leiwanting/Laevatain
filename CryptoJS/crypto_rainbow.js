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

  var V1 = 36, O1 = 32, O2 = 32, V2 = V1 + O1, N = V2 + O2, M = O1 + O2, NC = N * (N + 1) / 2;
  var OFF = new Uint32Array(N);
  (function () { var o = 0; for (var i = 0; i < N; i++) { OFF[i] = o; o += N - i; } })();

  var EXP = new Uint8Array(30), LOG = new Uint8Array(16), MUL = new Uint8Array(256);
  (function () {
    var x = 1, i;
    for (i = 0; i < 15; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 16) x ^= 0x13; }
    for (i = 15; i < 30; i++) EXP[i] = EXP[i - 15];
    for (i = 0; i < 256; i++) {
      var a = i >> 4, b = i & 15;
      MUL[i] = (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
    }
  })();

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
      this.buf = shake256Digest(cat(this.seed, c), 512);
      this.pos = 0;
    }
    return this.buf[this.pos++];
  };
  Stream.prototype.nib = function () { return this.byte() & 15; };
  function randMat(st, n) {
    var a = new Uint8Array(n * n);
    for (var i = 0; i < a.length; i++) a[i] = st.nib();
    return a;
  }
  function matInv(A, n) {
    var w = 2 * n, m = new Uint8Array(n * w), r, c, i;
    for (r = 0; r < n; r++) {
      m.set(A.subarray(r * n, r * n + n), r * w);
      m[r * w + n + r] = 1;
    }
    for (c = 0; c < n; c++) {
      var p = -1;
      for (r = c; r < n; r++) if (m[r * w + c]) { p = r; break; }
      if (p < 0) return null;
      if (p !== c) for (i = 0; i < w; i++) { var t = m[c * w + i]; m[c * w + i] = m[p * w + i]; m[p * w + i] = t; }
      var iv = EXP[15 - LOG[m[c * w + c]]];
      if (iv !== 1) for (i = 0; i < w; i++) m[c * w + i] = MUL[(m[c * w + i] << 4) | iv];
      for (r = 0; r < n; r++) {
        if (r === c) continue;
        var f = m[r * w + c];
        if (!f) continue;
        for (i = 0; i < w; i++) m[r * w + i] ^= MUL[(f << 4) | m[c * w + i]];
      }
    }
    var out = new Uint8Array(n * n);
    for (r = 0; r < n; r++) out.set(m.subarray(r * w + n, r * w + w), r * n);
    return out;
  }
  function randInvMat(st, n) {
    for (var k = 0; k < 64; k++) {
      var A = randMat(st, n), B = matInv(A, n);
      if (B) return { A: A, B: B };
    }
    throw new Error('矩阵采样失败（不可逆）');
  }
  function matVec(A, x, n) {
    var y = new Uint8Array(n), r, c;
    for (r = 0; r < n; r++) {
      var acc = 0, base = r * n;
      for (c = 0; c < n; c++) { var a = A[base + c]; if (a && x[c]) acc ^= MUL[(a << 4) | x[c]]; }
      y[r] = acc;
    }
    return y;
  }
  function solveLinear(A, b, n) {
    var w = n + 1, m = new Uint8Array(n * w), r, c, i;
    for (r = 0; r < n; r++) { m.set(A.subarray(r * n, r * n + n), r * w); m[r * w + n] = b[r]; }
    for (c = 0; c < n; c++) {
      var p = -1;
      for (r = c; r < n; r++) if (m[r * w + c]) { p = r; break; }
      if (p < 0) return null;
      if (p !== c) for (i = 0; i < w; i++) { var t = m[c * w + i]; m[c * w + i] = m[p * w + i]; m[p * w + i] = t; }
      var iv = EXP[15 - LOG[m[c * w + c]]];
      if (iv !== 1) for (i = c; i < w; i++) m[c * w + i] = MUL[(m[c * w + i] << 4) | iv];
      for (r = 0; r < n; r++) {
        if (r === c) continue;
        var f = m[r * w + c];
        if (!f) continue;
        for (i = c; i < w; i++) m[r * w + i] ^= MUL[(f << 4) | m[c * w + i]];
      }
    }
    var out = new Uint8Array(n);
    for (r = 0; r < n; r++) out[r] = m[r * w + n];
    return out;
  }

  function derive(seed) {
    var st = new Stream(seed), k;
    var s = randInvMat(st, M), t = randInvMat(st, N);
    var F = new Uint8Array(M * NC);
    for (var l = 0; l < M; l++) {
      var base = l * NC;
      for (var i = 0; i < N; i++) {
        var off = base + OFF[i];
        for (var j = i; j < N; j++) {
          var ok = l < O1 ? (i < V1 && j < V2) : (i < V2);
          if (ok) F[off + j - i] = st.nib();
        }
      }
    }
    return { S: s.A, Sinv: s.B, T: t.A, Tinv: t.B, F: F };
  }

  function evalF(D, x) {
    var y = new Uint8Array(M);
    for (var l = 0; l < M; l++) {
      var base = l * NC, acc = 0;
      for (var i = 0; i < N; i++) {
        var xi = x[i];
        if (!xi) continue;
        var off = base + OFF[i];
        for (var j = i; j < N; j++) {
          var c = D.F[off + j - i];
          if (!c) continue;
          var p = MUL[(xi << 4) | x[j]];
          if (p) acc ^= MUL[(c << 4) | p];
        }
      }
      y[l] = acc;
    }
    return y;
  }
  function solveLayer(D, x, l0, l1, u0, u1, hp) {
    var o = u1 - u0, A = new Uint8Array(o * o), b = new Uint8Array(o), l, i, j, acc;
    for (l = l0; l < l1; l++) {
      var base = l * NC, cv = 0;
      for (i = 0; i < u0; i++) {
        var xi = x[i];
        if (!xi) continue;
        var off = base + OFF[i];
        for (j = i; j < u0; j++) {
          var c0 = D.F[off + j - i];
          if (c0) { var p0 = MUL[(xi << 4) | x[j]]; if (p0) cv ^= MUL[(c0 << 4) | p0]; }
        }
      }
      for (j = u0; j < u1; j++) {
        acc = 0;
        for (i = 0; i < u0; i++) {
          var c1 = D.F[base + OFF[i] + j - i];
          if (c1 && x[i]) acc ^= MUL[(c1 << 4) | x[i]];
        }
        A[(l - l0) * o + (j - u0)] = acc;
      }
      b[l - l0] = hp[l] ^ cv;
    }
    return solveLinear(A, b, o);
  }
  function digestNib(seed, msg, salt) {
    var dig = sha256Bytes(cat(msg, salt)), h = new Uint8Array(M);
    for (var i = 0; i < M; i++) {
      var b = dig[i >> 1];
      h[i] = (i & 1) ? (b >> 4) : (b & 15);
    }
    return h;
  }
  function check(D, z, h) {
    var y = evalF(D, matVec(D.T, z, N)), ys = matVec(D.S, y, M);
    for (var i = 0; i < M; i++) if (ys[i] !== h[i]) return false;
    return true;
  }
  function signWith(D, msg, salt) {
    var h = digestNib(null, msg, salt), hp = matVec(D.Sinv, h, M);
    for (var at = 0; at < 128; at++) {
      var x = new Uint8Array(N), rb = lsctRandomBytes((V1 + 1) >> 1), i;
      for (i = 0; i < V1; i++) x[i] = (i & 1) ? (rb[i >> 1] >> 4) : (rb[i >> 1] & 15);
      var s1 = solveLayer(D, x, 0, O1, V1, V2, hp);
      if (!s1) continue;
      for (i = 0; i < O1; i++) x[V1 + i] = s1[i];
      var s2 = solveLayer(D, x, O1, M, V2, N, hp);
      if (!s2) continue;
      for (i = 0; i < O2; i++) x[V2 + i] = s2[i];
      var z = matVec(D.Tinv, x, N);
      if (check(D, z, h)) return { z: z, tries: at + 1 };
    }
    throw new Error('Rainbow 签名失败：128 次尝试内未能解出线性系统');
  }
  function packSig(z, salt) {
    var sig = new Uint8Array(N / 2 + 16);
    for (var i = 0; i < N / 2; i++) sig[i] = z[2 * i] | (z[2 * i + 1] << 4);
    sig.set(salt, N / 2);
    return sig;
  }

  var strim = function (s) { return String(s == null ? '' : s).trim(); };
  function h2b(t) {
    var s = strim(t).replace(/\s+/g, '');
    if (!/^[0-9a-fA-F]*$/.test(s) || s.length % 2) throw new Error('Hex 需偶数位十六进制字符');
    var o = new Uint8Array(s.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16);
    return o;
  }
  function b2h(b) { var s = ''; for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2); return s; }
  function toBytes(b) {
    if (b instanceof Uint8Array) return b;
    if (typeof b === 'string') return new TextEncoder().encode(b);
    return new Uint8Array(b || []);
  }
  var WARN = '⚠ 已破解：2022 年 Beullens 的「结构攻击」（Rainbow Band Separation / Kipnis-Shamir 改进）完全攻破 Round-3 Rainbow，NIST 淘汰该候选。仅供学习与考古，禁止用于任何真实安全场景。';

  reg({ id: 'rainbow-keygen', name: 'Rainbow 密钥生成（已破解，Rainbow-I-Classic）', group: '后量子密码',
    key: true, keyOptional: true, keyLabel: '可选：sk_seed（32 字节 Hex，留空随机）',
    info: 'Rainbow 多变量签名，Round-3 I-Classic 官方参数：GF(16)，v1=36，o1=32，o2=32（n=100，m=64），签名 66 字节（50 字节 z + 16 字节 salt），公钥 161,600 字节（nibble 打包，未在网页展开）。私钥以 32 字节 sk_seed 作句柄，签名/验签按需由 seed 复现 S/T/中心映射。\n' + WARN,
    enc: function (b, k) {
      var seed = strim(k) ? h2b(strim(k)) : lsctRandomBytes(32);
      if (seed.length !== 32) throw new Error('sk_seed 必须 32 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      var D = derive(seed);
      return { text: 'Rainbow-I-Classic 密钥对\n' +
        'sk_seed  = ' + b2h(seed) + '\n' +
        '参数     = GF(16), v1=36, o1=32, o2=32 (n=100, m=64)\n' +
        '签名长度 = 66 字节（z 50 + salt 16）\n' +
        '公钥长度 = 161,600 字节（nibble 打包，省略传输）\n' +
        '中心映射 = ' + M + ' × ' + NC + ' 系数\n\n' + WARN };
    } });

  reg({ id: 'rainbow-sign', name: 'Rainbow 签名（已破解，Rainbow-I-Classic）', group: '后量子密码',
    key: true, keyLabel: 'sk_seed（32 字节 Hex，来自「Rainbow 密钥生成」）',
    param: true, paramOptional: true, paramLabel: '可选：salt（16 字节 Hex，留空随机）',
    info: '用 sk_seed 复现私钥并对消息签名：随机 salt → h=SHA-256(消息‖salt) 的 64 个 nibble → S⁻¹h → 随机第一层 vinegar → 解 32×32 GF(16) 线性系统得 O1 → 解第二层 32×32 得 O2 → z=T⁻¹x → 输出 z(50 字节)‖salt(16 字节)=66 字节。\n' + WARN,
    enc: function (b, k, p) {
      var seed = h2b(strim(k));
      if (seed.length !== 32) throw new Error('sk_seed 必须 32 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      var salt = strim(p) ? h2b(strim(p)) : lsctRandomBytes(16);
      if (salt.length !== 16) throw new Error('salt 必须 16 字节（32 个十六进制字符），当前 ' + salt.length + ' 字节');
      var D = derive(seed), t0 = Date.now();
      var r = signWith(D, toBytes(b), salt), sig = packSig(r.z, salt);
      return { text: 'Rainbow-I-Classic 签名\n' +
        '消息长度 = ' + toBytes(b).length + ' 字节\n' +
        'salt     = ' + b2h(salt) + '\n' +
        '尝试次数 = ' + r.tries + ' · 耗时 ' + (Date.now() - t0) + ' ms\n' +
        '签名长度 = ' + sig.length + ' 字节\n\n签名（Hex）=\n' + b2h(sig) };
    } });

  reg({ id: 'rainbow-verify', name: 'Rainbow 验签（已破解，Rainbow-I-Classic）', group: '后量子密码',
    key: true, keyLabel: 'sk_seed（32 字节 Hex，来自「Rainbow 密钥生成」）',
    param: true, paramLabel: '签名（66 字节 Hex = 132 字符）',
    info: '验证 Rainbow 签名：拆出 z(50B) 与 salt(16B) → 由 sk_seed 复现中心映射与 S/T → 计算 y=S·F(T·z) → 与 SHA-256(消息‖salt) 的 64 个 nibble 比对。\n' + WARN,
    enc: function (b, k, p) {
      var seed = h2b(strim(k));
      if (seed.length !== 32) throw new Error('sk_seed 必须 32 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      var sig = h2b(strim(p));
      if (sig.length !== N / 2 + 16) throw new Error('签名必须 ' + (N / 2 + 16) + ' 字节（' + (N + 32) + ' 个十六进制字符），当前 ' + sig.length + ' 字节');
      var z = new Uint8Array(N), i;
      for (i = 0; i < N / 2; i++) { z[2 * i] = sig[i] & 15; z[2 * i + 1] = sig[i] >> 4; }
      var salt = sig.subarray(N / 2);
      var D = derive(seed), h = digestNib(null, toBytes(b), salt);
      var ok = check(D, z, h);
      return { text: 'Rainbow-I-Classic 验签\n' +
        (ok ? '✓ 签名有效' : '✗ 签名无效') + '\n' +
        'salt     = ' + b2h(salt) + '\n' +
        '签名长度 = ' + sig.length + ' 字节' };
    } });

  if (typeof globalThis !== 'undefined') globalThis.RAINBOW = {
    derive: derive, evalF: evalF, signWith: signWith, check: check, solveLayer: solveLayer, solveLinear: solveLinear,
    matInv: matInv, matVec: matVec, V1: V1, O1: O1, O2: O2, N: N, M: M, NC: NC
  };
})();
