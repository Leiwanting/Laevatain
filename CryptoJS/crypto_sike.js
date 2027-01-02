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

  // SIKE 缩比参数：p = 2^33·3^19 − 1（64 位），E0: y² = x³ − 11x + 14（由 A=6 的 SIKE 起始曲线变换而来）
  var EA = 33, EB = 19, P = (1n << 33n) * 1162261467n - 1n; // 3^19 = 1162261467
  var R2 = 1n << 33n, R3 = 1162261467n, R3M1 = 387420489n; // 3^18 = 387420489

  function mod(a) { a %= P; return a < 0n ? a + P : a; }
  function inv(a) {
    a = mod(a);
    var b = P, x0 = 1n, x1 = 0n;
    while (b) {
      var q = a / b, t = a - q * b; a = b; b = t;
      t = x0 - q * x1; x0 = x1; x1 = t;
    }
    if (a !== 1n) throw new Error('F_p 求逆失败');
    return mod(x0);
  }
  function f2add(x, y) { return [mod(x[0] + y[0]), mod(x[1] + y[1])]; }
  function f2sub(x, y) { return [mod(x[0] - y[0]), mod(x[1] - y[1])]; }
  function f2neg(x) { return [mod(-x[0]), mod(-x[1])]; }
  function f2mul(x, y) { return [mod(x[0] * y[0] - x[1] * y[1]), mod(x[0] * y[1] + x[1] * y[0])]; }
  function f2sq(x) { return f2mul(x, x); }
  function f2smul(x, k) { k = mod(k); return [mod(x[0] * k), mod(x[1] * k)]; }
  function f2inv(x) { var n = mod(x[0] * x[0] + x[1] * x[1]); var ni = inv(n); return [mod(x[0] * ni), mod(-x[1] * ni)]; }
  function f2div(x, y) { return f2mul(x, f2inv(y)); }
  function f2is0(x) { return x[0] === 0n && x[1] === 0n; }
  function f2eq(x, y) { return x[0] === y[0] && x[1] === y[1]; }

  function ptAdd(A, B, a) {
    if (A === null) return B;
    if (B === null) return A;
    var x1 = A[0], y1 = A[1], x2 = B[0], y2 = B[1], m;
    if (f2eq(x1, x2)) {
      if (!f2eq(y1, y2) || f2is0(y1)) return null;
      m = f2div(f2add(f2smul(f2sq(x1), 3n), a), f2smul(y1, 2n));
      var nx = f2sub(f2sq(m), f2smul(x1, 2n));
      return [nx, f2sub(f2mul(m, f2sub(x1, nx)), y1)];
    }
    m = f2div(f2sub(y2, y1), f2sub(x2, x1));
    var x3 = f2sub(f2sub(f2sq(m), x1), x2);
    return [x3, f2sub(f2mul(m, f2sub(x1, x3)), y1)];
  }
  function ptMul(Q, k, a) {
    var R = null;
    while (k > 0n) { if (k & 1n) R = ptAdd(R, Q, a); Q = ptAdd(Q, Q, a); k >>= 1n; }
    return R;
  }
  function ptNeg(Q) { return Q === null ? null : [Q[0], f2neg(Q[1])]; }
  function ptOn(Q, E) {
    if (Q === null) return true;
    return f2eq(f2sq(Q[1]), f2add(f2murp(Q[0], E.a), E.b));
  }
  function f2murp(x, a) { return f2add(f2mul(f2sq(x), x), f2mul(a, x)); }

  // Vélu 公式（短 Weierstrass），kernel 点列表 S 为全部非零核点
  function velu(E, S) {
    var a = E.a, b = E.b, alpha = [0n, 0n], beta = [0n, 0n], i;
    for (i = 0; i < S.length; i++) {
      var Q = S[i], x = Q[0];
      alpha = f2add(alpha, f2add(f2smul(f2sq(x), 3n), a));
      beta = f2add(beta, f2add(f2add(f2smul(f2mul(f2sq(x), x), 5n), f2smul(f2mul(a, x), 3n)), f2smul(b, 2n)));
    }
    var E2 = { a: f2sub(a, f2smul(alpha, 5n)), b: f2sub(b, f2smul(beta, 7n)) };
    function evalPt(Q) {
      if (Q === null) return null;
      for (var j = 0; j < S.length; j++) if (f2eq(Q[0], S[j][0]) && f2eq(Q[1], S[j][1])) return null;
      var x = Q[0], y = Q[1], nx = x, ny = y;
      for (j = 0; j < S.length; j++) {
        var T = ptAdd(Q, S[j], a);
        if (T === null) return null;
        nx = f2add(nx, f2sub(T[0], S[j][0]));
        ny = f2add(ny, f2sub(T[1], S[j][1]));
      }
      return [nx, ny];
    }
    return { E: E2, eval: evalPt };
  }
  function powBig(ell, e) { var k = 1n; for (var i = 0; i < e; i++) k *= BigInt(ell); return k; }
  var P2 = [], P3 = [];
  (function () { P2[0] = 1n; for (var i = 1; i <= EA; i++) P2[i] = P2[i - 1] * 2n; P3[0] = 1n; for (i = 1; i <= EB; i++) P3[i] = P3[i - 1] * 3n; })();

  function walk(E, R, others, e, ell) {
    var pw = ell === 2 ? P2 : P3;
    for (var step = 0; step < e; step++) {
      var K = ptMul(R, pw[e - 1 - step], E.a);
      if (K === null) throw new Error('核点退化');
      var S = ell === 2 ? [K] : [K, ptAdd(K, K, E.a)];
      var v = velu(E, S);
      R = v.eval(R);
      var no = [];
      for (var j = 0; j < others.length; j++) no.push(others[j] === null ? null : v.eval(others[j]));
      others = no; E = v.E;
    }
    return { E: E, others: others };
  }

  function h2b(s) {
    s = String(s == null ? '' : s).trim().replace(/\s+/g, '');
    if (!/^[0-9a-fA-F]*$/.test(s) || s.length % 2) throw new Error('Hex 需偶数位十六进制字符');
    var o = new Uint8Array(s.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16);
    return o;
  }
  function b2h(b) { var s = ''; for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2); return s; }
  function hx64(z) { return z.toString(16).padStart(16, '0'); }
  function pt4(s) {
    var v = [], i;
    for (i = 0; i < 4; i++) v.push(BigInt('0x' + s.substr(i * 16, 16)));
    return [[v[0], v[1]], [v[2], v[3]]];
  }
  var BAS = {
    PA0: pt4('565ad62d8aab772f3db8cde71b0f80bc842ff1f4ed697b436216be351c906b7c'),
    QA: pt4('39c431817638a5af09ae0328ec68ae2e3b50e230cb0c905040dee4512eb7c727'),
    PB0: pt4('35dc1cb9ef82af9233f707965b29d4bb2375ef526b22a2a160a12e8b55103605'),
    QB: pt4('14a49a65e5c40c4408c822a04832d1f22883ae75b8beda3b21271b295d530b87')
  };
  var E0 = { a: [P - 11n, 0n], b: [14n, 0n] };

  function f2ToHex(z) { return hx64(z[0]) + hx64(z[1]); }
  function ptToHex(Q) { return Q === null ? '00'.repeat(32) : f2ToHex(Q[0]) + f2ToHex(Q[1]); }
  function pkHex(E, Q1, Q2) { return f2ToHex(E.a) + f2ToHex(E.b) + ptToHex(Q1) + ptToHex(Q2); }
  function pkParse(hex) {
    hex = String(hex).trim().replace(/\s+/g, '');
    if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length !== 192) throw new Error('公钥/密文必须 96 字节（192 个十六进制字符），当前 ' + hex.length + ' 字符');
    var E = { a: [BigInt('0x' + hex.slice(0, 16)), BigInt('0x' + hex.slice(16, 32))], b: [BigInt('0x' + hex.slice(32, 48)), BigInt('0x' + hex.slice(48, 64))] };
    var Q1 = pt4(hex.slice(64, 128)), Q2 = pt4(hex.slice(128, 192));
    if (!f2lt(E.a) || !f2lt(E.b)) throw new Error('曲线系数超出 F_p');
    if (Q1 === null || Q2 === null) throw new Error('公钥点无效');
    if (!ptOn(Q1, E) || !ptOn(Q2, E)) throw new Error('公钥点不在曲线上');
    return { E: E, q1: Q1, q2: Q2 };
  }
  function f2lt(z) { return z[0] < P && z[1] < P && z[0] >= 0n && z[1] >= 0n; }
  function jF2(E) {
    var a3 = f2mul(f2sq(E.a), E.a), b2 = f2sq(E.b);
    var num = f2smul(a3, 4n), den = f2add(num, f2smul(b2, 27n));
    return f2smul(f2div(num, den), 1728n);
  }
  function randScalar(lim) {
    var rb = lsctRandomBytes(8), v = 0n;
    for (var i = 0; i < 8; i++) v = (v << 8n) | BigInt(rb[i]);
    return (v % (lim - 1n)) + 1n;
  }
  function keygenB(sB) {
    var RB = ptAdd(BAS.PB0, ptMul(BAS.QB, sB, E0.a), E0.a);
    var w = walk(E0, RB, [BAS.PA0, BAS.QA], EB, 3);
    return pkHex(w.E, w.others[0], w.others[1]);
  }
  function ephA(sA) {
    var RA = ptAdd(BAS.PA0, ptMul(BAS.QA, sA, E0.a), E0.a);
    var w = walk(E0, RA, [BAS.PB0, BAS.QB], EA, 2);
    return pkHex(w.E, w.others[0], w.others[1]);
  }
  function sharedFromPk(pkHexStr, sA) {
    var K = pkParse(pkHexStr);
    var R = ptAdd(K.q1, ptMul(K.q2, sA, K.E.a), K.E.a);
    var w = walk(K.E, R, [], EA, 2);
    return f2ToHex(jF2(w.E));
  }
  function sharedFromCt(ctHex, sB) {
    var K = pkParse(ctHex);
    var R = ptAdd(K.q1, ptMul(K.q2, sB, K.E.a), K.E.a);
    var w = walk(K.E, R, [], EB, 3);
    return f2ToHex(jF2(w.E));
  }
  function kdf(jHex, ctHex, pkHexStr) {
    var a = h2b(jHex), c = h2b(ctHex), p = h2b(pkHexStr);
    var buf = new Uint8Array(a.length + c.length + p.length);
    buf.set(a, 0); buf.set(c, a.length); buf.set(p, a.length + c.length);
    return b2h(shake256Digest(buf, 32));
  }
  var WARN = '⚠ 已破解：2022 年 Castryck–Decru 用「辅助点攻击」（基于扭点同源）在数分钟内恢复 SIKE 私钥，NIST 已淘汰 SIKE。本条为缩比教学实现（p = 2^33·3^19 − 1，64 位；eA=33 / eB=19），非官方 SIKEp434 等参数，不可用于任何真实场景。';

  reg({ id: 'sike-keygen', name: 'SIKE 密钥生成（已破解，缩比 SIDH）', group: '后量子密码',
    key: false, param: true, paramOptional: true, paramLabel: '可选：sk_B（16 位 Hex，留空随机）',
    info: 'SIKE（SIDH 型 KEM）缩比实现：p=2^33·3^19−1，E0: y²=x³−11x+14，基点为 E0(Fp²) 上 2^33 与 3^19 阶独立点。密钥对用 3^19 阶同源走 19 步 3-isogeny 生成，输出 96 字节公钥 + 16 字节私钥（8 字节 Hex）。\n' + WARN,
    enc: function (b, k, p) {
      var sB;
      if (p && String(p).trim()) {
        var h = String(p).trim();
        if (!/^[0-9a-fA-F]{1,16}$/.test(h)) throw new Error('sk_B 需 1..16 位 Hex');
        sB = BigInt('0x' + h) % (R3 - 1n) + 1n;
      } else sB = randScalar(R3);
      var t0 = Date.now(), pk = keygenB(sB), ms = Date.now() - t0;
      return { text: 'SIKE（缩比 SIDH）密钥对\n' +
        'sk_B（16 字节 Hex）= ' + b2h(new Uint8Array(8).map(function (_, i) { return Number((sB >> BigInt(8 * (7 - i))) & 255n); })) + '\n' +
        'pk_B（96 字节 Hex）= ' + pk + '\n' +
        '耗时 = ' + ms + ' ms\n\n' + WARN };
    } });

  reg({ id: 'sike-encaps', name: 'SIKE 封装（已破解，缩比 SIDH）', group: '后量子密码',
    key: true, keyLabel: '接收方公钥 pk_B（96 字节 Hex = 192 字符）',
    info: 'SIKE 封装：随机 s_A∈[1,2^33) 生成临时的 2^33 阶同源公钥 ct（96 字节），再用 s_A 在 pk_B 上走 2-isogeny 链求共享 j-不变量，ss=SHAKE256(j‖ct‖pk_B,32)。输出 ct 与 ss（各 96 / 32 字节）。\n' + WARN,
    enc: function (b, k, p, fmt) {
      var pk = String(k || '').trim();
      if (!pk) throw new Error('请在密钥栏填入 pk_B（96 字节 Hex）');
      pkParse(pk);
      var sA = randScalar(R2 - 0n);
      var t0 = Date.now(), ct = ephA(sA);
      var j = sharedFromPk(pk, sA);
      var ss = kdf(j, ct, pk);
      var ms = Date.now() - t0;
      return { text: 'SIKE（缩比 SIDH）封装\n' +
        'ct（96 字节 Hex）= ' + ct + '\n' +
        'ss（32 字节 Hex）= ' + ss + '\n' +
        '耗时 = ' + ms + ' ms\n\n' + WARN };
    } });

  reg({ id: 'sike-decaps', name: 'SIKE 解封装（已破解，缩比 SIDH）', group: '后量子密码',
    key: true, keyLabel: '私钥 sk_B（16 位 Hex）',
    param: true, paramLabel: '密文 ct（96 字节 Hex = 192 字符）',
    info: 'SIKE 解封装：参数栏填 ct（96 字节 Hex），用 sk_B 在 ct 曲线上走 3-isogeny 链求共享 j-不变量，重算 ss=SHAKE256(j‖ct‖pk_B,32)。\n' + WARN,
    enc: function (b, k, p) {
      var skh = String(k || '').trim();
      if (!/^[0-9a-fA-F]{1,16}$/.test(skh)) throw new Error('sk_B 需 1..16 位 Hex');
      var sB = BigInt('0x' + skh);
      if (sB < 1n || sB >= R3) throw new Error('sk_B 需在 1..3^19−1 内');
      var ct = String(p == null ? '' : p).trim().replace(/\s+/g, '').toLowerCase();
      if (!/^[0-9a-f]+$/.test(ct) || ct.length !== 192) throw new Error('ct 需 96 字节（192 个十六进制字符），当前 ' + ct.length + ' 字符');
      var pk = keygenB(sB);
      var t0 = Date.now(), j = sharedFromCt(ct, sB), ss = kdf(j, ct, pk), ms = Date.now() - t0;
      return { text: 'SIKE（缩比 SIDH）解封装\n共享密钥 ss（32 字节 Hex）= ' + ss + '\n耗时 = ' + ms + ' ms\n\n' + WARN };
    } });

  if (typeof globalThis !== 'undefined') globalThis.SIKE = {
    EA: EA, EB: EB, P: P, BAS: BAS, E0: E0, keygenB: keygenB, ephA: ephA,
    sharedFromPk: sharedFromPk, sharedFromCt: sharedFromCt, pkHex: pkHex, jF2: jF2, f2ToHex: f2ToHex
  };
})();
