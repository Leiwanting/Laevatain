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

(function (root) {
  'use strict';

  var P = {
    LABEL: 'SNOVA_I_S_AES',
    Q: 16, V: 27, O: 5, L: 4, R: 4, M1: 5
  };
  P.N = P.V + P.O;              // 32
  P.L2 = P.L * P.L;             // 16
  P.R2 = P.R * P.R;             // 16
  P.LR = P.L * P.R;             // 16
  P.ALPHA = P.L * P.R + 2 * P.R; // 24
  P.SEED_PUB = 16;
  P.SEED_PRI = 32;
  P.BYTES_SALT = 16;
  P.BYTES_DIGEST = 64;
  P.BYTES_PK_HASH = 48;
  P.NUMGF_PK = P.M1 * P.O * P.O * P.L2;              // 2000
  P.BYTES_PK = Math.ceil(P.NUMGF_PK / 2) + P.SEED_PUB; // 1016
  P.BYTES_SK = P.SEED_PUB + P.SEED_PRI + P.BYTES_PK_HASH; // 96
  P.NUMGF_SIG = P.N * P.LR;                          // 512
  P.BYTES_SIG = Math.ceil(P.NUMGF_SIG / 2) + P.BYTES_SALT; // 272
  P.GF16_HASH = P.O * P.L * P.R;                     // 80
  P.BYTES_HASH = Math.ceil(P.GF16_HASH / 2);         // 40
  P.NUM_GEN_PUB_GF = P.M1 * (P.V * P.V + 2 * P.V * P.O) * P.L2; // 79920
  P.NUM_GEN_PUB_BYTES = Math.ceil(P.NUM_GEN_PUB_GF / 2);        // 39960
  P.ABQ_OFF = P.NUM_GEN_PUB_GF;
  P.ABQ_LEN = P.O * P.ALPHA * (P.R2 + P.LR + 2 * P.L); // 4800
  P.NUM_PUB_GF = P.ABQ_OFF + P.ABQ_LEN;               // 84720
  P.SK_BLOCK = 32;

  var _I = {};

  
  var MULT = new Uint8Array(256), ADD = new Uint8Array(256);
  var INV = new Uint8Array(16), GS = new Uint8Array(P.L * P.L2);
  var FIXED_ABQ = null;

  function matMulInto(a, ao, b, bo, c, co) {
    for (var i = 0; i < P.L; i++)
      for (var j = 0; j < P.L; j++) {
        var s = 0;
        for (var k = 0; k < P.L; k++) s ^= MULT[b[bo + i * P.L + k] * 16 + c[co + k * P.L + j]];
        a[ao + i * P.L + j] = s;
      }
  }

  function initGF() {
    var F = [1, 2, 4, 8, 3, 6, 12, 11, 5, 10, 7, 14, 15, 13, 9];
    for (var i = 0; i < 15; i++)
      for (var j = 0; j < 15; j++) MULT[F[i] * 16 + F[j]] = F[(i + j) % 15];
    for (i = 0; i < 16; i++)
      for (j = 0; j < 16; j++) ADD[i * 16 + j] = i ^ j;
    for (i = 0; i < 16; i++) {
      var v = i;
      for (var k = 3; k < 16; k++) v = MULT[v * 16 + i];
      INV[i] = v;
    }
    
    for (i = 0; i < P.L; i++) GS[i * P.L + i] = 1;
    for (i = 0; i < P.L; i++)
      for (j = 0; j < P.L; j++) GS[P.L2 + i * P.L + j] = 8 - (i + j);
    for (i = 2; i < P.L; i++) matMulInto(GS, i * P.L2, GS, P.L2, GS, (i - 1) * P.L2);
  }

  
  function det4(a, o) {
    var d = 0, dl, dr;
    function L(x, y) { dl = MULT[a[o + x] * 16 + a[o + 4 + y]] ^ MULT[a[o + y] * 16 + a[o + 4 + x]]; }
    function Rr(x, y) { dr = MULT[a[o + 8 + x] * 16 + a[o + 12 + y]] ^ MULT[a[o + 8 + y] * 16 + a[o + 12 + x]]; }
    function D22(x1, y1, x2, y2) { L(x1, y1); Rr(x2, y2); d ^= MULT[dl * 16 + dr]; }
    D22(0, 1, 2, 3); D22(0, 2, 3, 1); D22(0, 3, 1, 2);
    D22(1, 2, 0, 3); D22(1, 3, 2, 0); D22(2, 3, 0, 1);
    return d;
  }

  function genA_FqS(Qm, qmo, q, qo) {
    for (var i = 0; i < P.L2; i++) {
      var s = 0;
      for (var j = 0; j < P.L; j++) s ^= MULT[q[qo + j] * 16 + GS[j * P.L2 + i]];
      Qm[qmo + i] = s;
    }
  }

  
  function beInvertible(mat, mo, orig, oo, len) {
    for (var i = 0; i < len; i++) mat[mo + i] = orig[oo + i];
    if (_I.det4(mat, mo) === 0) {
      for (var f = 1; f < 16; f++) {
        for (i = 0; i < P.L2; i++) mat[mo + i] ^= MULT[f * 16 + GS[P.L2 + i]];
        if (_I.det4(mat, mo) !== 0) break;
      }
    }
  }

  
  function convertBytesToGF(gf, bytes, num) {
    for (var i = 0; i < (num >> 1); i++) {
      gf[2 * i] = bytes[i] & 0xf;
      gf[2 * i + 1] = bytes[i] >> 4;
    }
    if (num & 1) gf[num - 1] = bytes[num >> 1] & 0xf;
  }
  function compressGF(gf, num) {
    var nb = Math.ceil(num / 2), out = new Uint8Array(nb), oi = 0;
    for (var i = 0; i < num; i += 2) {
      out[oi++] = (gf[i] & 0xf) | ((gf[i + 1] & 0xf) << 4);
    }
    return out;
  }
  function expandGF(bytes, num) {
    var gf = new Uint8Array(num);
    for (var i = 0; i < num; i += 2) {
      var b = bytes[i >> 1];
      gf[i] = b & 0xf;
      if (i + 1 < num) gf[i + 1] = b >> 4;
    }
    return gf;
  }

  
  function shake256(inp, n) {
    if (typeof shake256Digest !== 'function') throw new Error('SNOVA: shake256Digest 不可用');
    return shake256Digest(inp, n);
  }
  function aesCtrKeystream(key, n) {
    if (typeof aesMakeBlockFn !== 'function') throw new Error('SNOVA: aesMakeBlockFn 不可用');
    var f = aesMakeBlockFn(key), out = new Uint8Array(n), ctr = new Uint8Array(16);
    for (var off = 0; off < n; off += 16) {
      var ks = f.enc(ctr);
      for (var j = 0; j < 16 && off + j < n; j++) out[off + j] = ks[j];
      for (var i = 15; i >= 0; i--) { var t = ctr[i] + 1; ctr[i] = t & 0xff; if (t < 256) break; }
    }
    return out;
  }

  
  function getFixedABQ() {
    if (FIXED_ABQ) return FIXED_ABQ;
    

    var tag = 'SNOVA_ABQ', seed = new Uint8Array(tag.length);
    for (var i = 0; i < tag.length; i++) seed[i] = tag.charCodeAt(i);
    var raw = shake256(seed, P.ABQ_LEN);
    var gf = new Uint8Array(P.ABQ_LEN);
    _I.convertBytesToGF(gf, raw, P.ABQ_LEN);
    FIXED_ABQ = gf;
    return gf;
  }

  
  function expandT12(seedPri) {
    var ncoef = P.O * P.V * P.L;               // 540
    var coef = new Uint8Array(ncoef);
    var stream = shake256(seedPri, Math.ceil(ncoef / 2) + P.SK_BLOCK);
    for (var i = 0; i < ncoef; i += 2) {
      var b = stream[i >> 1];
      coef[i] = b & 0xf;
      if (i + 1 < ncoef) coef[i + 1] = b >> 4;
    }
    var T12 = new Uint8Array(P.O * P.V * P.L2);
    for (i = 0; i < P.O * P.V; i++) _I.genA_FqS(T12, i * P.L2, coef, i * P.L);
    return T12;
  }

  
  function expandPublic(seed) {
    var bytes = aesCtrKeystream(seed.subarray(0, 16), P.NUM_GEN_PUB_BYTES);
    var gf = new Uint8Array(P.NUM_PUB_GF);
    _I.convertBytesToGF(gf, bytes, P.NUM_GEN_PUB_GF);
    return gf;
  }
  function withABQ(Pm) {
    var abq = _I.getFixedABQ();
    for (var i = 0; i < P.ABQ_LEN; i++) Pm[P.ABQ_OFF + i] = abq[i];
    return Pm;
  }

  
  function genABQ(Pm, off) {
    var n = P.O * P.ALPHA;                     // 120
    var Ao = off, Bo = off + n * P.R2, q1o = Bo + n * P.LR, q2o = q1o + n * P.L;
    var Am = new Uint8Array(n * P.R2), Bm = new Uint8Array(n * P.LR);
    var Q1 = new Uint8Array(n * P.L2), Q2 = new Uint8Array(n * P.L2);
    for (var i = 0; i < n; i++) {
      _I.beInvertible(Am, i * P.R2, Pm, Ao + i * P.R2, P.R2);
      _I.beInvertible(Bm, i * P.LR, Pm, Bo + i * P.LR, P.LR);
      _I.genA_FqS(Q1, i * P.L2, Pm, q1o + i * P.L);
      _I.genA_FqS(Q2, i * P.L2, Pm, q2o + i * P.L);
    }
    return { Am: Am, Bm: Bm, Q1: Q1, Q2: Q2, q1o: q1o, q2o: q2o, Ao: Ao, Bo: Bo };
  }

  
  function matMulAdd(a, ao, b, bo, c, co) {
    for (var i = 0; i < P.L; i++)
      for (var j = 0; j < P.L; j++) {
        var s = 0;
        for (var k = 0; k < P.L; k++) s ^= MULT[b[bo + i * P.L + k] * 16 + c[co + k * P.L + j]];
        a[ao + i * P.L + j] ^= s;
      }
  }
  
  function matMulAddLR(a, ao, b, bo, c, co, ad, bd, cd) {
    for (var i = 0; i < ad; i++)
      for (var j = 0; j < cd; j++) {
        var s = 0;
        for (var k = 0; k < bd; k++) s ^= MULT[b[bo + i * bd + k] * 16 + c[co + k * cd + j]];
        a[ao + i * cd + j] ^= s;
      }
  }

  
  function hashCombined(pkHash, digest, salt) {
    return shake256(concat3(pkHash, digest, salt), P.BYTES_HASH);
  }
  function concat3(a, b, c) {
    var out = new Uint8Array(a.length + b.length + c.length), p = 0, i;
    for (i = 0; i < a.length; i++) out[p++] = a[i];
    for (i = 0; i < b.length; i++) out[p++] = b[i];
    for (i = 0; i < c.length; i++) out[p++] = c[i];
    return out;
  }

  
  function genkeys(seed) {
    var T12 = _I.expandT12(seed.subarray(P.SEED_PUB, P.SEED_PUB + P.SEED_PRI));
    var Pm = _I.expandPublic(seed);
    var P11o = 0;
    var P12o = P.M1 * P.V * P.V * P.L2;              // 58320
    var P21o = P.M1 * P.V * P.N * P.L2;              // 69120
    var F12 = new Uint8Array(P.M1 * P.V * P.O * P.L2);
    var i, j, k, idx;

    for (i = 0; i < P.M1; i++)
      for (j = 0; j < P.V; j++)
        for (idx = 0; idx < P.V; idx++)
          for (k = 0; k < P.O; k++)
            _I.matMulAdd(F12, ((i * P.V + j) * P.O + k) * P.L2,
                      Pm, P11o + ((i * P.V + j) * P.V + idx) * P.L2,
                      T12, (idx * P.O + k) * P.L2);

    for (i = 0; i < F12.length; i++) F12[i] ^= Pm[P12o + i];

    var P22 = new Uint8Array(P.M1 * P.O * P.O * P.L2);
    for (i = 0; i < P.M1; i++)
      for (idx = 0; idx < P.V; idx++)
        for (k = 0; k < P.O; k++)
          for (j = 0; j < P.O; j++)
            _I.matMulAdd(P22, ((i * P.O + j) * P.O + k) * P.L2,
                      T12, (idx * P.O + j) * P.L2,
                      F12, ((i * P.V + idx) * P.O + k) * P.L2);

    for (i = 0; i < P.M1; i++)
      for (j = 0; j < P.O; j++)
        for (idx = 0; idx < P.V; idx++)
          for (k = 0; k < P.O; k++)
            _I.matMulAdd(P22, ((i * P.O + j) * P.O + k) * P.L2,
                      Pm, P21o + ((i * P.O + j) * P.V + idx) * P.L2,
                      T12, (idx * P.O + k) * P.L2);

    var pk = new Uint8Array(P.BYTES_PK);
    for (i = 0; i < P.SEED_PUB; i++) pk[i] = seed[i];
    var c = _I.compressGF(P22, P.NUMGF_PK);
    for (i = 0; i < c.length; i++) pk[P.SEED_PUB + i] = c[i];

    var sk = new Uint8Array(P.BYTES_SK);
    for (i = 0; i < P.SEED_PUB + P.SEED_PRI; i++) sk[i] = seed[i];
    var ph = shake256(pk, P.BYTES_PK_HASH);
    for (i = 0; i < P.BYTES_PK_HASH; i++) sk[P.SEED_PUB + P.SEED_PRI + i] = ph[i];

    return { pk: pk, sk: sk };
  }

  
  function sign(sk, digest, salt) {
    var seed = sk.subarray(0, P.SEED_PUB + P.SEED_PRI);
    var pkHash = sk.subarray(P.SEED_PUB + P.SEED_PRI, P.BYTES_SK);
    var T12 = _I.expandT12(seed.subarray(P.SEED_PUB, P.SEED_PUB + P.SEED_PRI));
    var Pm = withABQ(_I.expandPublic(seed));
    var P11o = 0, P12o = P.M1 * P.V * P.V * P.L2, P21o = P.M1 * P.V * P.N * P.L2;
    var i, j, j2, k, idx, mi, ni, nj, a1, b1, i1, j1, k1, alpha;

    var F21 = new Uint8Array(P.M1 * P.O * P.V * P.L2);
    for (i = 0; i < P.M1; i++)
      for (j = 0; j < P.V; j++)
        for (j2 = 0; j2 < P.V; j2++)
          for (k = 0; k < P.O; k++)
            _I.matMulAdd(F21, ((i * P.O + k) * P.V + j) * P.L2,
                      T12, (j2 * P.O + k) * P.L2,
                      Pm, P11o + ((i * P.V + j2) * P.V + j) * P.L2);

    var F12 = new Uint8Array(P.M1 * P.V * P.O * P.L2);
    for (i = 0; i < P.M1; i++)
      for (j = 0; j < P.V; j++)
        for (j2 = 0; j2 < P.V; j2++)
          for (k = 0; k < P.O; k++)
            _I.matMulAdd(F12, ((i * P.V + j) * P.O + k) * P.L2,
                      Pm, P11o + ((i * P.V + j) * P.V + j2) * P.L2,
                      T12, (j2 * P.O + k) * P.L2);

    for (i = 0; i < F12.length; i++) F12[i] ^= Pm[P12o + i];
    for (i = 0; i < F21.length; i++) F21[i] ^= Pm[P21o + i];

    var abq = _I.genABQ(Pm, P.ABQ_OFF);
    var Am = abq.Am, Bm = abq.Bm, Q1 = abq.Q1, Q2 = abq.Q2, q1o = abq.q1o, q2o = abq.q2o;

    var hashInGF = _I.expandGF(_I.hashCombined(pkHash, digest, salt), P.GF16_HASH);

    var nG = P.O * P.LR;                            // 80
    var gauss = new Uint8Array(nG * (nG + 1));
    var solution = new Uint8Array(nG);
    var sigGF = new Uint8Array(P.N * P.LR);
    var numSign = 0, flagRedo = 1;

    var nVine = P.V * P.L * P.R;                    // 432
    var vStreamLen = Math.ceil(nVine / 2) + P.SK_BLOCK * 8;

    do {
      gauss.fill(0);
      numSign++;
      if (numSign === 255) return null;
      flagRedo = 0;

      var vIn = { a: seed.subarray(P.SEED_PUB, P.SEED_PUB + P.SEED_PRI), b: digest, c: salt, d: numSign };
      var vStream = shake256(concat4(vIn.a, vIn.b, vIn.c, vIn.d), vStreamLen);
      for (i = 0; i < nVine; i += 2) {
        var vb = vStream[i >> 1];
        sigGF[i] = vb & 0xf;
        if (i + 1 < nVine) sigGF[i + 1] = vb >> 4;
      }

      var Fvv = new Uint8Array(nG);

      
      var wSig = new Uint8Array(P.L * P.V * P.LR);
      for (var ab = 0; ab < P.L; ab++)
        for (ni = 0; ni < P.V; ni++)
          for (i1 = 0; i1 < P.L; i1++)
            for (j1 = 0; j1 < P.R; j1++)
              for (k1 = 0; k1 < P.L; k1++)
                wSig[(ab * P.V + ni) * P.LR + i1 * P.R + j1] ^=
                  MULT[GS[ab * P.L2 + i1 * P.L + k1] * 16 + sigGF[ni * P.LR + k1 * P.R + j1]];

      var sumT0 = new Uint8Array(P.M1 * P.L * P.V * P.LR);
      var sumT1 = new Uint8Array(P.M1 * P.L2 * P.R2);
      for (mi = 0; mi < P.M1; mi++) {
        for (ni = 0; ni < P.V; ni++)
          for (b1 = 0; b1 < P.L; b1++)
            for (nj = 0; nj < P.V; nj++)
              _I.matMulAddLR(sumT0, ((mi * P.L + b1) * P.V + ni) * P.LR,
                          Pm, P11o + ((mi * P.V + ni) * P.V + nj) * P.L2,
                          wSig, (b1 * P.V + nj) * P.LR, P.L, P.L, P.R);
        for (a1 = 0; a1 < P.L; a1++)
          for (b1 = 0; b1 < P.L; b1++)
            for (ni = 0; ni < P.V; ni++)
              for (i1 = 0; i1 < P.R; i1++)
                for (j1 = 0; j1 < P.R; j1++)
                  for (k1 = 0; k1 < P.L; k1++)
                    sumT1[(mi * P.L2 + a1 * P.L + b1) * P.R2 + i1 * P.R + j1] ^=
                      MULT[wSig[(a1 * P.V + ni) * P.LR + k1 * P.R + i1] * 16 +
                           sumT0[((mi * P.L + b1) * P.V + ni) * P.LR + k1 * P.R + j1]];
      }

      
      var t1 = new Uint8Array(P.R2), t2 = new Uint8Array(P.LR), sumb = new Uint8Array(P.R2);
      for (mi = 0; mi < P.O; mi++)
        for (alpha = 0; alpha < P.ALPHA; alpha++) {
          var mp = (alpha + mi) % P.M1;
          t1.fill(0); t2.fill(0);
          for (a1 = 0; a1 < P.L; a1++) {
            sumb.fill(0);
            for (b1 = 0; b1 < P.L; b1++)
              for (i1 = 0; i1 < P.R; i1++)
                for (j1 = 0; j1 < P.R; j1++)
                  sumb[i1 * P.R + j1] ^=
                    MULT[sumT1[(mp * P.L2 + a1 * P.L + b1) * P.R2 + i1 * P.R + j1] * 16 +
                         Pm[q2o + (mi * P.ALPHA + alpha) * P.L + b1]];
            for (i1 = 0; i1 < P.R; i1++)
              for (j1 = 0; j1 < P.R; j1++)
                t1[i1 * P.R + j1] ^= MULT[sumb[i1 * P.R + j1] * 16 +
                                          Pm[q1o + (mi * P.ALPHA + alpha) * P.L + a1]];
          }
          _I.matMulAddLR(t2, 0, t1, 0, Bm, (mi * P.ALPHA + alpha) * P.LR, P.R, P.R, P.L);
          _I.matMulAddLR(Fvv, mi * P.LR, Am, (mi * P.ALPHA + alpha) * P.R2, t2, 0, P.R, P.R, P.L);
        }

      for (mi = 0; mi < P.O; mi++)
        for (i1 = 0; i1 < P.LR; i1++)
          gauss[(mi * P.LR + i1) * (nG + 1) + nG] =
            hashInGF[mi * P.LR + i1] ^ Fvv[mi * P.LR + i1];

      
      var wF21 = new Uint8Array(P.M1 * P.L * P.O * P.LR);
      var wF12 = new Uint8Array(P.M1 * P.L * P.O * P.LR);
      for (mi = 0; mi < P.M1; mi++) {
        for (idx = 0; idx < P.O; idx++)
          for (b1 = 0; b1 < P.L; b1++)
            for (nj = 0; nj < P.V; nj++)
              _I.matMulAddLR(wF21, ((mi * P.L + b1) * P.O + idx) * P.LR,
                          F21, ((mi * P.O + idx) * P.V + nj) * P.L2,
                          wSig, (b1 * P.V + nj) * P.LR, P.L, P.L, P.R);
        for (idx = 0; idx < P.O; idx++)
          for (b1 = 0; b1 < P.L; b1++)
            for (nj = 0; nj < P.V; nj++)
              for (i1 = 0; i1 < P.L; i1++)
                for (j1 = 0; j1 < P.R; j1++)
                  for (k1 = 0; k1 < P.L; k1++)
                    wF12[((mi * P.L + b1) * P.O + idx) * P.LR + i1 * P.R + j1] ^=
                      MULT[F12[((mi * P.V + nj) * P.O + idx) * P.L2 + k1 * P.L + i1] * 16 +
                           wSig[(b1 * P.V + nj) * P.LR + k1 * P.R + j1]];
      }

      
      var tmp0 = new Uint8Array(P.L2), tmp1 = new Uint8Array(P.LR), Xt = new Uint8Array(P.L2);
      for (mi = 0; mi < P.O; mi++)
        for (idx = 0; idx < P.O; idx++)
          for (alpha = 0; alpha < P.ALPHA; alpha++) {
            tmp0.fill(0); tmp1.fill(0); Xt.fill(0);
            mp = (alpha + mi) % P.M1;
            for (b1 = 0; b1 < P.L; b1++)
              for (i1 = 0; i1 < P.LR; i1++)
                tmp1[i1] ^= MULT[wF21[((mp * P.L + b1) * P.O + idx) * P.LR + i1] * 16 +
                                 Pm[q2o + (mi * P.ALPHA + alpha) * P.L + b1]];
            _I.matMulAddLR(tmp0, 0, tmp1, 0, Bm, (mi * P.ALPHA + alpha) * P.LR, P.L, P.R, P.L);
            _I.matMulAdd(Xt, 0, Q1, (mi * P.ALPHA + alpha) * P.L2, tmp0, 0);
            for (var ti1 = 0; ti1 < P.R; ti1++)
              for (var ti2 = 0; ti2 < P.L; ti2++)
                for (var tj1 = 0; tj1 < P.L; tj1++)
                  for (var tj2 = 0; tj2 < P.R; tj2++) {
                    var ti = ti1 * P.L + ti2, tj = tj1 * P.R + tj2;
                    gauss[(mi * P.LR + ti) * (nG + 1) + idx * P.LR + tj] ^=
                      MULT[Xt[tj1 * P.L + ti2] * 16 +
                           Am[(mi * P.ALPHA + alpha) * P.R2 + ti1 * P.R + tj2]];
                  }
          }

      var tb0 = new Uint8Array(P.LR), tb1 = new Uint8Array(P.LR), Xb = new Uint8Array(P.LR);
      for (mi = 0; mi < P.O; mi++)
        for (idx = 0; idx < P.O; idx++)
          for (alpha = 0; alpha < P.ALPHA; alpha++) {
            tb0.fill(0); tb1.fill(0); Xb.fill(0);
            mp = (alpha + mi) % P.M1;
            for (b1 = 0; b1 < P.L; b1++)
              for (i1 = 0; i1 < P.L; i1++)
                for (j1 = 0; j1 < P.R; j1++)
                  tb1[j1 * P.L + i1] ^=
                    MULT[wF12[((mp * P.L + b1) * P.O + idx) * P.LR + i1 * P.R + j1] * 16 +
                         Pm[q1o + (mi * P.ALPHA + alpha) * P.L + b1]];
            _I.matMulAddLR(tb0, 0, Am, (mi * P.ALPHA + alpha) * P.R2, tb1, 0, P.R, P.R, P.L);
            _I.matMulAddLR(Xb, 0, tb0, 0, Q2, (mi * P.ALPHA + alpha) * P.L2, P.R, P.L, P.L);
            for (ti1 = 0; ti1 < P.R; ti1++)
              for (ti2 = 0; ti2 < P.L; ti2++)
                for (tj1 = 0; tj1 < P.L; tj1++)
                  for (tj2 = 0; tj2 < P.R; tj2++) {
                    ti = ti1 * P.L + ti2; tj = tj1 * P.R + tj2;
                    gauss[(mi * P.LR + ti) * (nG + 1) + idx * P.LR + tj] ^=
                      MULT[Xb[ti1 * P.L + tj1] * 16 +
                           Bm[(mi * P.ALPHA + alpha) * P.LR + tj2 * P.L + ti2]];
                  }
          }

      
      for (i = 0; i < nG; i++) {
        if (gauss[i * (nG + 1) + i] === 0) {
          for (j = i + 1; j < nG; j++) {
            if (gauss[j * (nG + 1) + i] !== 0) {
              for (k = i; k <= nG; k++) {
                var t = gauss[i * (nG + 1) + k];
                gauss[i * (nG + 1) + k] = gauss[j * (nG + 1) + k];
                gauss[j * (nG + 1) + k] = t;
              }
              break;
            }
          }
        }
        if (gauss[i * (nG + 1) + i] === 0) { flagRedo = 1; break; }
        var iv = INV[gauss[i * (nG + 1) + i]];
        for (k = i; k <= nG; k++) gauss[i * (nG + 1) + k] = MULT[gauss[i * (nG + 1) + k] * 16 + iv];
        for (j = i + 1; j < nG; j++) {
          var gji = gauss[j * (nG + 1) + i];
          if (gji !== 0) {
            for (k = i; k <= nG; k++)
              gauss[j * (nG + 1) + k] ^= MULT[gauss[i * (nG + 1) + k] * 16 + gji];
          }
        }
      }

      if (!flagRedo) {
        solution.fill(0);
        for (i = nG - 1; i >= 0; i--) {
          var s = 0;
          for (k = i + 1; k < nG; k++) s ^= MULT[gauss[i * (nG + 1) + k] * 16 + solution[k]];
          solution[i] = gauss[i * (nG + 1) + nG] ^ s;
        }
        for (i = 0; i < nG; i++) sigGF[P.V * P.LR + i] = solution[i];
        for (idx = 0; idx < P.V; idx++)
          for (mi = 0; mi < P.O; mi++)
            _I.matMulAddLR(sigGF, idx * P.LR, T12, (idx * P.O + mi) * P.L2,
                        solution, mi * P.LR, P.L, P.L, P.R);
      }
    } while (flagRedo);

    var sig = new Uint8Array(P.BYTES_SIG);
    var comp = _I.compressGF(sigGF, P.NUMGF_SIG);
    for (i = 0; i < comp.length; i++) sig[i] = comp[i];
    for (i = 0; i < P.BYTES_SALT; i++) sig[P.BYTES_SIG - P.BYTES_SALT + i] = salt[i];
    return sig;
  }

  function concat4(a, b, c, d) {
    var out = new Uint8Array(a.length + b.length + c.length + 1), p = 0, i;
    for (i = 0; i < a.length; i++) out[p++] = a[i];
    for (i = 0; i < b.length; i++) out[p++] = b[i];
    for (i = 0; i < c.length; i++) out[p++] = c[i];
    out[p] = d & 0xff;
    return out;
  }

  
  function pkExpand(pk) {
    var pkSeed = pk.subarray(0, P.SEED_PUB);
    var pkHash = shake256(pk, P.BYTES_PK_HASH);
    var Pm = withABQ(_I.expandPublic(pkSeed));
    var P22 = _I.expandGF(pk.subarray(P.SEED_PUB), P.NUMGF_PK);
    var P11o = 0, P12o = P.M1 * P.V * P.V * P.L2, P21o = P.M1 * P.V * P.N * P.L2;

    var Pmat = new Uint8Array(P.M1 * P.N * P.N * P.L2);
    var mi, ni, nj, idx;
    for (mi = 0; mi < P.M1; mi++) {
      for (ni = 0; ni < P.V; ni++) {
        for (nj = 0; nj < P.V; nj++)
          for (idx = 0; idx < P.L2; idx++)
            Pmat[((mi * P.N + ni) * P.N + nj) * P.L2 + idx] =
              Pm[P11o + ((mi * P.V + ni) * P.V + nj) * P.L2 + idx];
        for (nj = P.V; nj < P.N; nj++)
          for (idx = 0; idx < P.L2; idx++)
            Pmat[((mi * P.N + ni) * P.N + nj) * P.L2 + idx] =
              Pm[P12o + ((mi * P.V + ni) * P.O + (nj - P.V)) * P.L2 + idx];
      }
      for (ni = P.V; ni < P.N; ni++) {
        for (nj = 0; nj < P.V; nj++)
          for (idx = 0; idx < P.L2; idx++)
            Pmat[((mi * P.N + ni) * P.N + nj) * P.L2 + idx] =
              Pm[P21o + ((mi * P.O + (ni - P.V)) * P.V + nj) * P.L2 + idx];
        for (nj = P.V; nj < P.N; nj++)
          for (idx = 0; idx < P.L2; idx++)
            Pmat[((mi * P.N + ni) * P.N + nj) * P.L2 + idx] =
              P22[((mi * P.O + (ni - P.V)) * P.O + (nj - P.V)) * P.L2 + idx];
      }
    }

    var n = P.O * P.ALPHA;
    var Ao = P.ABQ_OFF, Bo = Ao + n * P.R2, q1o = Bo + n * P.LR, q2o = q1o + n * P.L;
    var Am = new Uint8Array(n * P.R2), Bm = new Uint8Array(n * P.LR);
    for (idx = 0; idx < n; idx++) {
      _I.beInvertible(Am, idx * P.R2, Pm, Ao + idx * P.R2, P.R2);
      _I.beInvertible(Bm, idx * P.LR, Pm, Bo + idx * P.LR, P.LR);
    }
    return {
      P: Pmat, Am: Am, Bm: Bm,
      q1: Pm.subarray(q1o, q1o + n * P.L),
      q2: Pm.subarray(q2o, q2o + n * P.L),
      pkHash: pkHash
    };
  }

  
  function verify(pk, sig, digest) {
    var pkx = pkExpand(pk);
    var sigGF = _I.expandGF(sig, P.NUMGF_SIG);
    var mi, ni, nj, a1, b1, i1, j1, k1, idx;

    var hashInGF = new Uint8Array(P.O * P.LR);
    var sumT0 = new Uint8Array(P.M1 * P.L * P.N * P.LR);
    var sumT1 = new Uint8Array(P.M1 * P.L2 * P.R2);
    var wSig = new Uint8Array(P.L * P.N * P.LR);

    for (var ab = 0; ab < P.L; ab++)
      for (idx = 0; idx < P.N; idx++)
        for (i1 = 0; i1 < P.L; i1++)
          for (j1 = 0; j1 < P.R; j1++)
            for (k1 = 0; k1 < P.L; k1++)
              wSig[(ab * P.N + idx) * P.LR + i1 * P.R + j1] ^=
                MULT[GS[ab * P.L2 + i1 * P.L + k1] * 16 + sigGF[idx * P.LR + k1 * P.R + j1]];

    for (mi = 0; mi < P.M1; mi++) {
      for (ni = 0; ni < P.N; ni++)
        for (b1 = 0; b1 < P.L; b1++)
          for (nj = 0; nj < P.N; nj++)
            _I.matMulAddLR(sumT0, ((mi * P.L + b1) * P.N + ni) * P.LR,
                        pkx.P, ((mi * P.N + ni) * P.N + nj) * P.L2,
                        wSig, (b1 * P.N + nj) * P.LR, P.L, P.L, P.R);
      for (a1 = 0; a1 < P.L; a1++)
        for (b1 = 0; b1 < P.L; b1++)
          for (ni = 0; ni < P.N; ni++)
            for (i1 = 0; i1 < P.R; i1++)
              for (j1 = 0; j1 < P.R; j1++)
                for (k1 = 0; k1 < P.L; k1++)
                  sumT1[(mi * P.L2 + a1 * P.L + b1) * P.R2 + i1 * P.R + j1] ^=
                    MULT[wSig[(a1 * P.N + ni) * P.LR + k1 * P.R + i1] * 16 +
                         sumT0[((mi * P.L + b1) * P.N + ni) * P.LR + k1 * P.R + j1]];
    }

    var t1 = new Uint8Array(P.R2), t2 = new Uint8Array(P.LR), sumb = new Uint8Array(P.R2);
    for (mi = 0; mi < P.O; mi++)
      for (var alpha = 0; alpha < P.ALPHA; alpha++) {
        var mp = (alpha + mi) % P.M1;
        t1.fill(0); t2.fill(0);
        for (a1 = 0; a1 < P.L; a1++) {
          sumb.fill(0);
          for (b1 = 0; b1 < P.L; b1++)
            for (i1 = 0; i1 < P.R; i1++)
              for (j1 = 0; j1 < P.R; j1++)
                sumb[i1 * P.R + j1] ^=
                  MULT[sumT1[(mp * P.L2 + a1 * P.L + b1) * P.R2 + i1 * P.R + j1] * 16 +
                       pkx.q2[(mi * P.ALPHA + alpha) * P.L + b1]];
          for (i1 = 0; i1 < P.R; i1++)
            for (j1 = 0; j1 < P.R; j1++)
              t1[i1 * P.R + j1] ^= MULT[sumb[i1 * P.R + j1] * 16 +
                                        pkx.q1[(mi * P.ALPHA + alpha) * P.L + a1]];
        }
        _I.matMulAddLR(t2, 0, t1, 0, pkx.Bm, (mi * P.ALPHA + alpha) * P.LR, P.R, P.R, P.L);
        _I.matMulAddLR(hashInGF, mi * P.LR, pkx.Am, (mi * P.ALPHA + alpha) * P.R2, t2, 0, P.R, P.R, P.L);
      }

    var salt = sig.subarray(P.BYTES_SIG - P.BYTES_SALT, P.BYTES_SIG);
    var signedBytes = _I.hashCombined(pkx.pkHash, digest, salt);
    var signedGF = _I.expandGF(signedBytes, P.GF16_HASH);
    for (i1 = 0; i1 < P.GF16_HASH; i1++) if (hashInGF[i1] !== signedGF[i1]) return false;
    return true;
  }

  _I.genA_FqS = genA_FqS; _I.beInvertible = beInvertible; _I.matMulAdd = matMulAdd;
  _I.matMulAddLR = matMulAddLR; _I.expandT12 = expandT12; _I.expandPublic = expandPublic;
  _I.getFixedABQ = getFixedABQ; _I.genABQ = genABQ; _I.compressGF = compressGF;
  _I.expandGF = expandGF; _I.det4 = det4; _I.hashCombined = hashCombined;
  _I.convertBytesToGF = convertBytesToGF;

  var api = {
    P: P,
    init: function () { initGF(); FIXED_ABQ = null; _I.getFixedABQ(); },
    MULT: MULT, GS: GS, INV: INV,
    genkeys: genkeys,
    sign: sign,
    verify: verify,
    pkExpand: pkExpand,
    
    _I: _I,
    _internals: {
      genA_FqS: genA_FqS, beInvertible: beInvertible, matMulAdd: matMulAdd,
      matMulAddLR: matMulAddLR, expandT12: expandT12, expandPublic: expandPublic,
      getFixedABQ: getFixedABQ, genABQ: genABQ, compressGF: compressGF, expandGF: expandGF,
      det4: det4
    }
  };
  root.SNOVA = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
