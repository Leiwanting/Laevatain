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
 * b209 · 模式 I 收尾三条：XCB v1 / AEZ v5 / FNR
 *
 * 全部纯 JS：AES 复用页面全局 aesMakeBlockFn；SHA-256 复用 sha256Bytes；
 * AEZ 的单轮 AES（AES4/AES10）内联 S-box + MixColumns，不引任何外部资源。
 * 不依赖 TypeScript / WASM / CDN / 网络，file:// 直接可用。
 * 期望值：testvectors/b209_kat.json，由独立 Python 裁判（_gen_b209.py）产出；
 * XCB v1 另有 2004/278 Appendix A 官方中间值与密文逐项对拍。
 * ============================================================ */
(function () {
  'use strict';
  function H(s) { return hexToBytes(String(s).replace(/[\s,:_-]/g, '')); }
  function XH(b) { return bytesToHex(b instanceof Uint8Array ? b : new Uint8Array(b)); }
  function BV(v) { return v instanceof Uint8Array ? v : new Uint8Array(v); }
  function X(a, b) { var o = new Uint8Array(a.length), i; for (i = 0; i < a.length; i++) o[i] = a[i] ^ b[i]; return o; }
  function Z16() { return new Uint8Array(16); }

  /* ---------- GF(2^128) 位向量乘法（XCB 2.3 / GCM 风格，BigInt） ---------- */
  function gmul(A, B) {
    var z = 0n, v = 0n, y = 0n, i;
    for (i = 0; i < 16; i++) v = (v << 8n) | BigInt(A[i]);
    for (i = 0; i < 16; i++) y = (y << 8n) | BigInt(B[i]);
    var R = (0xe1n << 120n), M = (1n << 128n) - 1n;
    for (i = 0; i < 128; i++) {
      if ((y >> (127n - BigInt(i))) & 1n) z ^= v;
      v = (v & 1n) ? ((v >> 1n) ^ R) : (v >> 1n);
      v &= M;
    }
    var o = new Uint8Array(16);
    for (i = 15; i >= 0; i--) { o[i] = Number(z & 0xffn); z >>= 8n; }
    return o;
  }
  function ghash(Hk, A, C) {
    var x = Z16(), i, k, blk;
    function feed(data) {
      for (k = 0; k < data.length; k += 16) {
        blk = Z16(); blk.set(data.subarray(k, Math.min(k + 16, data.length)));
        x = gmul(X(x, blk), Hk);
      }
    }
    feed(A); feed(C);
    var lb = new Uint8Array(16), la = BigInt(A.length * 8), lc = BigInt(C.length * 8), j;
    for (j = 7; j >= 0; j--) { lb[7 - j] = Number((la >> BigInt(8 * j)) & 0xffn); lb[15 - j] = Number((lc >> BigInt(8 * j)) & 0xffn); }
    return gmul(X(x, lb), Hk);
  }
  function xcbKeys(K) {
    var A = aesMakeBlockFn(K), ks = [A.enc(Z16())], i, t = Z16();
    for (i = 1; i < 5; i++) { t = Z16(); t.set(ks[i - 1].subarray(12, 16), 12); ks.push(A.enc(t)); }
    return ks;
  }
  function xcbCtr(K2, W, len) {
    var A = aesMakeBlockFn(K2), c = new Uint8Array(W), out = new Uint8Array(len), p = 0, v, i;
    while (p < len) {
      var b = A.enc(c), n = Math.min(16, len - p);
      out.set(b.subarray(0, n), p); p += n;
      v = ((c[12] << 24) | (c[13] << 16) | (c[14] << 8) | c[15]) >>> 0;
      v = (v + 1) >>> 0;
      c[12] = (v >>> 24) & 255; c[13] = (v >>> 16) & 255; c[14] = (v >>> 8) & 255; c[15] = v & 255;
    }
    return out;
  }
  function xcbV1(K, P, Z, dec) {
    if (K.length !== 16) throw new Error('XCB-AES 密钥需 16 字节');
    if (P.length < 32 || P.length % 16) throw new Error('XCB 明文需 ≥32 字节且为 16 的倍数');
    var ks = xcbKeys(K), K0 = ks[0], K1 = ks[1], K2 = ks[2], K3 = ks[3], K4 = ks[4];
    var A4 = aesMakeBlockFn(K0), A2 = aesMakeBlockFn(K2), A4d = aesMakeBlockFn(K4);
    if (!dec) {
      var Cv = A4.enc(P.subarray(0, 16));
      var Dv = X(Cv, ghash(K1, Z, P.subarray(16)));
      var Ev = X(P.subarray(16), xcbCtr(K2, Dv, P.length - 16));
      var F = X(Dv, ghash(K3, Z, Ev));
      var G = A4d.dec(F), out = new Uint8Array(P.length);
      out.set(G, 0); out.set(Ev, 16); return out;
    } else {
      var Gg = P.subarray(0, 16), Evv = P.subarray(16);
      var Ff = A4d.enc(Gg);
      var Dd = X(Ff, ghash(K3, Z, Evv));
      var Bv = X(Evv, xcbCtr(K2, Dd, Evv.length));
      var Cvv = X(Dd, ghash(K1, Z, Bv));
      var Av = A4.dec(Cvv), o2 = new Uint8Array(P.length);
      o2.set(Av, 0); o2.set(Bv, 16); return o2;
    }
  }

  /* ---------- AEZ v5：单轮 AES 原语（内联，不依赖全局单轮函数） ---------- */
  var SBOX = (function () {
    var h = '637c777bf26b6fc53001672bfed7ab76ca82c97dfa5947f0add4a2af9ca472c0'
          + 'b7fd9326363ff7cc34a5e5f171d8311504c723c31896059a071280e2eb27b275'
          + '09832c1a1b6e5aa0523bd6b329e32f8453d100ed20fcb15b6acbbe394a4c58cf'
          + 'd0efaafb434d338545f9027f503c9fa851a3408f929d38f5bcb6da2110fff3d2'
          + 'cd0c13ec5f974417c4a77e3d645d197360814fdc222a908846eeb814de5e0bdb'
          + 'e0323a0a4906245cc2d3ac629195e479e7c8376d8dd54ea96c56f4ea657aae08'
          + 'ba78252e1ca6b4c6e8dd741f4bbd8b8a703eb5664803f60e613557b986c11d9e'
          + 'e1f8981169d98e949b1e87e9ce5528df8ca1890dbfe6426841992d0fb054bb16';
    var a = [], i; for (i = 0; i < 256; i++) a.push(parseInt(h.substr(i * 2, 2), 16)); return a;
  })();
  var SR = [0,5,10,15,4,9,14,3,8,13,2,7,12,1,6,11];
  function xt(a) { return ((a & 0x80) ? (((a << 1) ^ 0x1b) & 255) : ((a << 1) & 255)); }
  function mixCol(b) {
    var o = new Uint8Array(16), c, a0, a1, a2, a3;
    for (c = 0; c < 4; c++) {
      a0 = b[4*c]; a1 = b[4*c+1]; a2 = b[4*c+2]; a3 = b[4*c+3];
      o[4*c] = xt(a0) ^ (xt(a1) ^ a1) ^ a2 ^ a3;
      o[4*c+1] = a0 ^ xt(a1) ^ (xt(a2) ^ a2) ^ a3;
      o[4*c+2] = a0 ^ a1 ^ xt(a2) ^ (xt(a3) ^ a3);
      o[4*c+3] = (xt(a3) ^ a3) ^ a0 ^ a1 ^ a2;
    }
    return o;
  }
  function aesenc(x, k) {
    var s = new Uint8Array(16), i;
    for (i = 0; i < 16; i++) s[i] = SBOX[x[SR[i]]];   /* Sub(Shift(x))：先移位再代换，等价于 Shift(Sub(x)) */
    s = mixCol(s);
    return X(s, k);
  }
  function aesN(K, In) {
    var x = X(In, K[0]), i;
    for (i = 1; i < K.length; i++) x = aesenc(x, K[i]);
    return x;
  }
  function dbl(x) {
    var v = 0n, i; for (i = 0; i < 16; i++) v = (v << 8n) | BigInt(x[i]);
    var c = v >> 127n; v = ((v << 1n) & ((1n << 128n) - 1n)) ^ (c ? 0x87n : 0n);
    var o = new Uint8Array(16);
    for (i = 15; i >= 0; i--) { o[i] = Number(v & 0xffn); v >>= 8n; }
    return o;
  }
  function mul(n, x) {
    var r = Z16(), b = new Uint8Array(x), m = BigInt(n);
    while (m > 0n) { if (m & 1n) r = X(r, b); b = dbl(b); m >>= 1n; }
    return r;
  }
  function pad10(x) {
    var o = Z16(); o.set(x.subarray(0, Math.min(16, x.length)));
    if (x.length < 16) o[x.length] = 0x80;
    return o;
  }
  function AEZ(K) {
    if (K.length !== 48) throw new Error('AEZ v5 密钥需 48 字节');
    this.I = K.subarray(0,16); this.J = K.subarray(16,32); this.L = K.subarray(32,48);
    var z = Z16();
    this.K10 = [z,this.I,this.J,this.L,this.I,this.J,this.L,this.I,this.J,this.L,this.I];
    this.K4 = [z,this.J,this.I,this.L,z];
  }
  AEZ.prototype.E = function (j, i, Xv) {
    var d, k;
    if (j === -1) return aesN(this.K10, X(Xv, mul(i, this.L)));
    d = X(X(mul(j, this.J), mul(Math.pow(2, Math.ceil(i / 8)), this.I)), mul(i % 8, this.L));
    return aesN(this.K4, X(Xv, d));
  };
  AEZ.prototype.hash = function (T) {
    var d = Z16(), idx, j, bl, k, Ti, z;
    for (idx = 0; idx < T.length; idx++) {
      Ti = T[idx]; j = idx + 3;
      bl = []; for (k = 0; k < Ti.length; k += 16) bl.push(Ti.subarray(k, Math.min(k + 16, Ti.length)));
      if (!bl.length) bl.push(new Uint8Array(0));
      for (k = 0; k < bl.length; k++) {
        z = bl[k];
        d = X(d, z.length === 16 ? this.E(j, k + 1, z) : this.E(j, 0, pad10(z)));
      }
    }
    return d;
  };
  AEZ.prototype.split = function (Xv) {
    var ln = Xv.length, m = Math.floor((ln - 32) / 32), pairs = [], i, rest, Mx, My;
    for (i = 0; i < m; i++) pairs.push([Xv.subarray(32*i, 32*i+16), Xv.subarray(32*i+16, 32*i+32)]);
    rest = Xv.subarray(32*m, ln - 32); Mx = Xv.subarray(ln-32, ln-16); My = Xv.subarray(ln-16, ln);
    return { pairs: pairs, rest: rest, Mx: Mx, My: My };
  };
  AEZ.prototype.coreEnc = function (T, Xv) {
    var Dl = this.hash(T), s = this.split(Xv), Xs = Z16(), WZ = [], i, Wi, Xi, Mi, Mip, d, Sx, Sy, S, Sp, Yi, Zi, C1, C2, Ci = [], Ys = Z16(), Cu, Cv, Cy, Cx, out, p;
    for (i = 0; i < s.pairs.length; i++) {
      Mi = s.pairs[i][0]; Mip = s.pairs[i][1];
      Wi = X(Mi, this.E(1, i+1, Mip)); Xi = X(Mip, this.E(0, 0, Wi));
      WZ.push([Wi, Xi]); Xs = X(Xs, Xi);
    }
    d = s.rest.length * 8;
    if (d === 0) { }
    else if (d <= 127) Xs = X(Xs, this.E(0, 4, pad10(s.rest)));
    else Xs = X(X(this.E(0, 4, s.rest.subarray(0, 16)), this.E(0, 5, pad10(s.rest.subarray(16)))), Xs);
    Sx = X(X(X(s.Mx, Dl), Xs), this.E(0, 1, s.My));
    Sy = X(s.My, this.E(-1, 1, Sx)); S = X(Sx, Sy);
    for (i = 0; i < WZ.length; i++) {
      Sp = this.E(2, i+1, S); Yi = X(WZ[i][0], Sp); Zi = X(WZ[i][1], Sp);
      C1 = X(Yi, this.E(0, 0, Zi)); C2 = X(Zi, this.E(1, i+1, C1));
      Ci.push(C1); Ci.push(C2); Ys = X(Ys, Yi);
    }
    Cu = new Uint8Array(0); Cv = new Uint8Array(0);
    if (d === 0) { }
    else if (d <= 127) {
      Cu = X(s.rest, this.E(-1, 4, S)).subarray(0, d / 8);
      Ys = X(Ys, this.E(0, 4, pad10(Cu)));
    } else {
      Cu = X(s.rest.subarray(0, 16), this.E(-1, 4, S));
      Cv = X(s.rest.subarray(16), this.E(-1, 5, S));
      Ys = X(X(Ys, this.E(0, 4, Cu)), this.E(0, 5, pad10(Cv)));
    }
    Cy = X(Sx, this.E(-1, 2, Sy));
    Cx = X(X(X(Sy, Dl), Ys), this.E(0, 2, Cy));
    out = new Uint8Array(Xv.length); p = 0;
    for (i = 0; i < Ci.length; i++) { out.set(Ci[i], p); p += 16; }
    out.set(Cu, p); p += Cu.length; out.set(Cv, p); p += Cv.length;
    out.set(Cx, p); p += 16; out.set(Cy, p);
    return out;
  };
  AEZ.prototype.coreDec = function (T, Xv) {
    var Dl = this.hash(T), s = this.split(Xv), YZ = [], i, Zi, Yi, Ys = Z16(), d, Cu, Cv, Sy, Sx, S, Sp, Wi, Xi, Mip, Mi, out = [], Xs = Z16(), Mu, Mv, My, Mx, res, p;
    for (i = 0; i < s.pairs.length; i++) {
      Zi = X(s.pairs[i][1], this.E(1, i+1, s.pairs[i][0]));
      Yi = X(s.pairs[i][0], this.E(0, 0, Zi)); YZ.push([Yi, Zi]); Ys = X(Ys, Yi);
    }
    d = s.rest.length * 8;
    Cu = (d > 127) ? s.rest.subarray(0, 16) : (d ? s.rest : new Uint8Array(0));
    Cv = (d > 127) ? s.rest.subarray(16) : new Uint8Array(0);
    if (d === 0) { }
    else if (d <= 127) Ys = X(Ys, this.E(0, 4, pad10(Cu)));
    else Ys = X(X(Ys, this.E(0, 4, Cu)), this.E(0, 5, pad10(Cv)));
    Sy = X(X(X(s.Mx, Dl), Ys), this.E(0, 2, s.My));
    Sx = X(s.My, this.E(-1, 2, Sy)); S = X(Sx, Sy);
    for (i = 0; i < YZ.length; i++) {
      Sp = this.E(2, i+1, S); Wi = X(YZ[i][0], Sp); Xi = X(YZ[i][1], Sp);
      Mip = X(Xi, this.E(0, 0, Wi)); Mi = X(Wi, this.E(1, i+1, Mip));
      out.push(Mi); out.push(Mip); Xs = X(Xs, Xi);
    }
    Mu = new Uint8Array(0); Mv = new Uint8Array(0);
    if (d === 0) { }
    else if (d <= 127) {
      Mu = X(Cu, this.E(-1, 4, S)).subarray(0, d / 8);
      Xs = X(Xs, this.E(0, 4, pad10(Mu)));
    } else {
      Mu = X(Cu, this.E(-1, 4, S));
      Mv = X(Cv, this.E(-1, 5, S));
      Xs = X(X(Xs, this.E(0, 4, Mu)), this.E(0, 5, pad10(Mv)));
    }
    My = X(Sy, this.E(-1, 1, Sx));
    Mx = X(X(X(Sx, Dl), Xs), this.E(0, 1, My));
    out.push(Mu); out.push(Mv); out.push(Mx); out.push(My);
    res = new Uint8Array(Xv.length); p = 0;
    for (i = 0; i < out.length; i++) { res.set(out[i], p); p += out[i].length; }
    return res;
  };
  function aezT(nonce, ad, tau) {
    var t = Z16(), i, T = [t, nonce], n = BigInt(tau * 8);
    for (i = 0; i < 8; i++) t[15 - i] = Number((n >> BigInt(8 * i)) & 0xffn);
    for (i = 0; i < ad.length; i++) T.push(ad[i]);
    return T;
  }
  function aezEnc(K, nonce, ad, tau, M) {
    var a = new AEZ(K), Xv = new Uint8Array(M.length + tau), i, C;
    Xv.set(M, 0);
    if (Xv.length < 32) throw new Error('AEZ-core 需 X=M‖0^τ 至少 32 字节（AEZ-tiny 不在本条目范围）');
    C = a.coreEnc(aezT(nonce, ad, tau), Xv);
    return C;
  }
  function aezDec(K, nonce, ad, tau, C) {
    var a = new AEZ(K);
    if (C.length < 32) throw new Error('AEZ-core 需至少 32 字节');
    var Xv = a.coreDec(aezT(nonce, ad, tau), C);
    return Xv.subarray(0, C.length - tau);
  }

  /* ---------- FNR（2014/421 Algorithm 1/2，A/B 由 key 确定性派生） ---------- */
  var FRC = [0x00, 0x03, 0x0c, 0x0f, 0x30, 0x33, 0x3c];
  function shaStream(key, label, need) {
    var out = [], c = 0, i, b;
    while (out.length < need) {
      var msg = new Uint8Array(key.length + label.length + 4), p = 0;
      msg.set(key, p); p += key.length; msg.set(label, p); p += label.length;
      msg[p] = (c >>> 24) & 255; msg[p+1] = (c >>> 16) & 255; msg[p+2] = (c >>> 8) & 255; msg[p+3] = c & 255;
      b = sha256Bytes(msg); for (i = 0; i < b.length; i++) out.push(b[i]); c++;
    }
    return new Uint8Array(out.slice(0, need));
  }
  function FNR(key, n, tweak) {
    if (n < 8 || n > 32 || n % 2) throw new Error('FNR 域 n 需为 8..32 的偶数');
    this.n = n; this.half = n / 2; this.key = key; this.tweak = tweak;
    this.ak = new Uint8Array(sha256Bytes(key).subarray(0, 16));   /* 与 Python 裁判一致：轮函数 AES 密钥 */
    var label = new Uint8Array([70,78,82,45,76,115,67,84,45,118,49]); /* FNR-LsCT-v1 */
    var need = Math.ceil((n * n + n) / 8) + 4, ctr = 0, stream, rows, B, bits = '', i, j;
    function build(stream) {
      var bs = '', A = [], k;
      for (k = 0; k < stream.length; k++) bs += ('00000000' + stream[k].toString(2)).slice(-8);
      for (k = 0; k < n; k++) A.push(parseInt(bs.substr(k * n, n), 2) || 0);
      return { A: A, B: parseInt(bs.substr(n * n, n), 2) || 0 };
    }
    function rank(A) {
      var r = A.slice(), rk = 0, bit, piv, t;
      for (bit = n - 1; bit >= 0; bit--) {
        piv = -1; for (j = rk; j < n; j++) if ((r[j] >> bit) & 1) { piv = j; break; }
        if (piv < 0) continue;
        t = r[rk]; r[rk] = r[piv]; r[piv] = t;
        for (j = 0; j < n; j++) if (j !== rk && ((r[j] >> bit) & 1)) r[j] ^= r[rk];
        rk++;
      }
      return rk;
    }
    do {
      var lab;
      if (ctr === 0) lab = label;
      else {
        lab = new Uint8Array(label.length + 4); lab.set(label, 0);
        lab[label.length] = (ctr >>> 24) & 255; lab[label.length+1] = (ctr >>> 16) & 255;
        lab[label.length+2] = (ctr >>> 8) & 255; lab[label.length+3] = ctr & 255;
      }
      stream = shaStream(key, lab, need);
      var o = build(stream); rows = o.A; B = o.B; ctr++;
    } while (rank(rows) !== n);
    this.A = rows; this.B = B;
    /* GF(2) 求逆 [A|I] */
    var a = [], col, bit2, piv, tmp;
    for (i = 0; i < n; i++) a[i] = [rows[i], Math.pow(2, n - 1 - i)];
    for (col = 0; col < n; col++) {
      bit2 = n - 1 - col; piv = -1;
      for (j = col; j < n; j++) if ((a[j][0] >> bit2) & 1) { piv = j; break; }
      if (piv < 0) throw new Error('FNR 矩阵奇异');
      tmp = a[col]; a[col] = a[piv]; a[piv] = tmp;
      for (j = 0; j < n; j++) if (j !== col && ((a[j][0] >> bit2) & 1)) {
        a[j][0] ^= a[col][0]; a[j][1] ^= a[col][1];
      }
    }
    this.Ainv = a.map(function (r) { return r[1]; });
  }
  FNR.prototype.matmul = function (x, A) {
    var y = 0, i;
    for (i = 0; i < this.n; i++) if ((x >> (this.n - 1 - i)) & 1) y ^= A[i];
    return y >>> 0;
  };
  FNR.prototype.P = function (x) { return (this.matmul(x, this.A) ^ this.B) >>> 0; };
  FNR.prototype.Pinv = function (y) { return this.matmul((y ^ this.B) >>> 0, this.Ainv) >>> 0; };
  FNR.prototype.f = function (i, R) {
    var rb = [], nb = Math.ceil(this.half / 8), j, b = new Uint8Array(16), p = 0, o;
    for (j = nb - 1; j >= 0; j--) rb.push((R >>> (8 * j)) & 255);
    b[p++] = FRC[i];
    for (j = 0; j < this.tweak.length && p < 16; j++) b[p++] = this.tweak[j];
    for (j = 0; j < rb.length && p < 16; j++) b[p++] = rb[j];
    o = aesMakeBlockFn(this.ak).enc(b);
    return (o[14] * 256 + o[15]) & ((1 << this.half) - 1);   /* 低 half 位（≤16 位） */
  };
  FNR.prototype.enc = function (x) {
    var v = this.P(x), L = Math.floor(v / (1 << this.half)), R = v % (1 << this.half), i, t;
    for (i = 0; i < 7; i++) { t = R; R = (L ^ this.f(i, R)) >>> 0; L = t; }
    return this.Pinv(((L * (1 << this.half)) + R) >>> 0);
  };
  FNR.prototype.dec = function (c) {
    var v = this.P(c), L = Math.floor(v / (1 << this.half)), R = v % (1 << this.half), i, t;
    for (i = 6; i >= 0; i--) { t = (R ^ this.f(i, L)) >>> 0; R = L; L = t; }
    return this.Pinv(((L * (1 << this.half)) + R) >>> 0);
  };

  /* ---------- 测试钩子 ---------- */
  window.__b209Test = {
    xcb: xcbV1, xcbKeys: xcbKeys, gmul: gmul, ghash: ghash,
    aezEnc: aezEnc, aezDec: aezDec, AEZ: AEZ,
    fnrEnc: function (k, n, tw, x) { return new FNR(k, n, tw).enc(x); },
    fnrDec: function (k, n, tw, c) { return new FNR(k, n, tw).dec(c); },
    FNR: FNR
  };

  /* ===== 条目注册 ===== */
  reg({ id: 'xcb-v1', name: 'XCB v1（2004/278）', group: '对称加密', key: true, param: true,
    keyLabel: '密钥（Hex，16 字节）', paramLabel: '关联数据 AD（Hex，默认 0…01）', oneway: false,
    info: 'XCB v1（IEEE P1619 提案 / ePrint 2004/278）：带关联数据的长度保持宽块加密。'
        + '轮密钥为链式派生（K_i=AES_K(0^96‖K_{i-1} 低 32 位)），GHASH 长度块为 len(AD)‖len(明文尾段)，'
        + 'CTR 在右 32 位大端 +1，输出 G‖E。与已上线 xcb（xurz97/TES 版）不兼容。'
        + '2004/278 Appendix A 的 K0–K4、X33、D、C1、F、G 与 512 字节密文逐项对拍通过。'
        + '⚠ FSE 2013 指出 XCB 解密并非加密逆、安全证明有误，仅作研究，勿用于生产。',
    enc: function (b, k, p) { var z = p ? H(p) : H('00000000000000000000000000000001');
      return bytesOut(xcbV1(H(k), BV(b), z, false), 'hex'); },
    dec: function (b, k, p) { var z = p ? H(p) : H('00000000000000000000000000000001');
      var d = (typeof b === 'string') ? H(b) : BV(b);
      return bytesOut(xcbV1(H(k), d, z, true), 'hex'); } });

  reg({ id: 'aez-v5', name: 'AEZ v5（AEAD / 宽块）', group: '认证加密', key: true, param: true,
    keyLabel: '密钥（Hex，48 字节）',
    paramLabel: 'nonce:τ:AD 三段（如 0…16:16:头部Hex，τ 单位字节）', oneway: false,
    info: 'AEZ v5（Hoang–Krovetz–Rogaway，规格 Figure 3/4 / ePrint 2014/793）：RAE 宽块认证加密，'
        + 'AES4/AES10 降轮 TBC + AEZ-hash + AEZ-core，加解密全程只用 AES 正向、无 AES 求逆。'
        + '本条目实现 AEZ-core（X=M‖0^τ 至少 32 字节；短消息的 AEZ-tiny 位级 Feistel 不在范围）。'
        + '参数格式「nonceHex : τ : ADHex」，nonce 默认 16 零字节，AD 可省略。'
        + '期望值由独立 Python 裁判按规格原文产出、JS 第二实现逐字节对拍；'
        + '与 david415/aez 参考 KAT 口径不同（4320 组参数枚举未命中），不标「官方向量通过」。',
    enc: function (b, k, p) {
      var s = String(p || '').split(':'), n = s[0] ? H(s[0]) : Z16(),
          tau = s[1] ? parseInt(s[1], 10) : 0, ad = s[2] ? [H(s[2])] : [];
      if (isNaN(tau) || tau < 0 || tau > 64) throw new Error('AEZ τ 需 0..64 字节');
      return bytesOut(aezEnc(H(k), n, ad, tau, BV(b)), 'hex'); },
    dec: function (b, k, p) {
      var s = String(p || '').split(':'), n = s[0] ? H(s[0]) : Z16(),
          tau = s[1] ? parseInt(s[1], 10) : 0, ad = s[2] ? [H(s[2])] : [];
      var d = (typeof b === 'string') ? H(b) : BV(b);
      return bytesOut(aezDec(H(k), n, ad, tau, d), 'hex'); } });

  reg({ id: 'fnr', name: 'FNR（小域保形加密）', group: '对称加密', key: true, param: true,
    keyLabel: '密钥（Hex，16 字节）',
    paramLabel: '域 bit 数:tweak（如 32:tweakHex，默认 32:tweak-is-string）', oneway: false,
    info: 'FNR（Dara–Fluhrer，ePrint 2014/421）：小域（8..32 bit）保形加密，'
        + 'PwIP_{A,B}(X)=X·A⊕B → 7 轮 Feistel → PwIP^{-1}，轮常数 00/03/0c/0f/30/33/3c。'
        + '论文原文因 A/B 矩阵随机选取导致「同一密钥结果也可能不同」、无确定性官方向量；'
        + '本条目把 A/B 改为由 key 经 SHA-256 确定性派生（LsCT 参数化），因此完全可复现，'
        + '但【不兼容 Cisco libfnr】。输入为域内整数（十进制或 0x 十六进制），输出同域整数。'
        + '独立 Python 裁判 + JS 第二实现逐字节对拍，非官方向量。',
    enc: function (b, k, p) {
      var s = String(p || '').split(':'), n = s[0] ? parseInt(s[0], 10) : 32,
          tw = s[1] ? H(s[1]) : new Uint8Array([116,119,101,97,107,45,105,115,45,115,116,114,105,110,103]);
      var v = parseInt(String(b).trim(), 10); if (isNaN(v)) v = parseInt(String(b).trim(), 16);
      if (isNaN(v)) throw new Error('FNR 输入需为域内整数');
      return String(new FNR(H(k), n, tw).enc(v)); },
    dec: function (b, k, p) {
      var s = String(p || '').split(':'), n = s[0] ? parseInt(s[0], 10) : 32,
          tw = s[1] ? H(s[1]) : new Uint8Array([116,119,101,97,107,45,105,115,45,115,116,114,105,110,103]);
      var v = parseInt(String(b).trim(), 10); if (isNaN(v)) v = parseInt(String(b).trim(), 16);
      if (isNaN(v)) throw new Error('FNR 输入需为域内整数');
      return String(new FNR(H(k), n, tw).dec(v)); } });
})();
