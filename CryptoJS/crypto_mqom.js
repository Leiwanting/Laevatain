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
    LABEL: 'MQOM3-L1-gf16-fast-ct',
    BASE_FIELD: 4, EXT_FIELD: 8, MU: 2,
    MQ_N: 64, MQ_M: 64,
    TAU: 17,
    NB_EVALS_LOG: 8, NB_EVALS: 256,
    ETA: 16,
    W: 9,
    SEED_SIZE: 16, SALT_SIZE: 16, DIGEST_SIZE: 32,
    
    BLOG: 4, BATCH: 16,
    
    PAR: 8,
    PK_SIZE: 64, SK_SIZE: 96,
    SIG_HDR: 52,          
    CHUNK_PATH_OFF: 0, CHUNK_LSCOM_OFF: 128, CHUNK_PDELTA_OFF: 160, CHUNK_ALPHA1_OFF: 176,
    CHUNK: 192,           
    SIG_SIZE: 52 + 17 * 192
  };
  P.GRIND_PTXT_BYTES = P.SEED_SIZE - 4;          
  P.GRIND_MATERIAL_BYTES = 2 * P.GRIND_PTXT_BYTES + 2 * P.SEED_SIZE;  
  P.GRIND_TRUNC_BYTES = Math.floor((P.W - 1 + 7) / 8);                

  
  var DS = {
    SEEDEQ: 0x00, COM2: 0x01, PRESIGID: 0x02, MSGDIGEST: 0x03,
    SIGID: 0x04, GRINDING: 0x05, CHALLENGE: 0x06, COM1: 0x07, GAMMA: 0x08
  };
  
  var SALT_SEL = { BLC_LEFT: 0, BLC_RIGHT: 1, GGM: 2, SEED_EXPAND: 3 };

  var api = {};

  function shake(data, n) {
    if (typeof shake128Digest !== 'function') {
      throw new Error('MQOM: shake128Digest 不可用（crypto_core.js 未加载？）');
    }
    return shake128Digest(data, n);
  }

  function cat() {
    var parts = [], total = 0, i;
    for (i = 0; i < arguments.length; i++) { parts.push(arguments[i]); total += arguments[i].length; }
    var out = new Uint8Array(total), off = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], off); off += parts[i].length; }
    return out;
  }

  
  var _aesCache = { key: null, fn: null };
  function aesBlock(keyBytes) {
    if (typeof ALGOS === 'undefined') throw new Error('MQOM: ALGOS 不可用');
    var k = Array.prototype.slice.call(keyBytes).join(',');
    if (_aesCache.key === k && _aesCache.fn) return _aesCache.fn;
    var fn = null;
    for (var i = 0; i < ALGOS.length; i++) {
      if (ALGOS[i].id === 'aes128' && typeof ALGOS[i].makeBlockFn === 'function') {
        fn = ALGOS[i].makeBlockFn(keyBytes).enc; break;
      }
    }
    if (!fn) throw new Error('MQOM: 找不到 aes128 的 makeBlockFn');
    _aesCache.key = k; _aesCache.fn = fn;
    return fn;
  }

  function linOrtho(seed) {
    var h = P.SEED_SIZE / 2, out = new Uint8Array(P.SEED_SIZE), i;
    for (i = 0; i < h; i++) out[i] = seed[h + i];
    for (i = 0; i < h; i++) out[h + i] = seed[i];
    for (i = 0; i < h; i++) out[i] ^= seed[i];
    return out;
  }

  function xorBlocks(a, b) {
    var out = new Uint8Array(a.length), i;
    for (i = 0; i < a.length; i++) out[i] = a[i] ^ b[i];
    return out;
  }

  
  function tweakSalt(salt, sel, v) {
    var t = sel + 4 * v, out = new Uint8Array(P.SALT_SIZE);
    out.set(salt, 0);
    out[P.SALT_SIZE - 2] = t & 0xff;
    out[P.SALT_SIZE - 1] = (t >>> 8) & 0xff;
    return out;
  }

  
  function indexIdentifier(e, j) { return e + 64 * j; }

  
  function seedDerive(keyBytes, seed) {
    return api.xorBlocks(aesBlock(keyBytes)(seed), api.linOrtho(seed));
  }
  function ggmLevelKey(salt, e, j) {
    return api.tweakSalt(salt, SALT_SEL.GGM, indexIdentifier(e, j));
  }

  
  function depthCommon(a, b) {
    var d = (a ^ b) >>> 0, j = P.NB_EVALS_LOG - P.BLOG + 1;
    while (d !== 0) { j--; d >>>= 1; }
    return j;
  }

  function grindingDerive(sigId) {
    var buf = shake(cat(new Uint8Array([DS.GRINDING]), sigId), P.GRIND_MATERIAL_BYTES);
    var g0 = buf.subarray(0, P.GRIND_PTXT_BYTES);
    var g1 = buf.subarray(P.GRIND_PTXT_BYTES, 2 * P.GRIND_PTXT_BYTES);
    var k0 = new Uint8Array(buf.subarray(2 * P.GRIND_PTXT_BYTES, 2 * P.GRIND_PTXT_BYTES + P.SEED_SIZE));
    var k1 = new Uint8Array(buf.subarray(2 * P.GRIND_PTXT_BYTES + P.SEED_SIZE, P.GRIND_MATERIAL_BYTES));
    k0[P.SEED_SIZE - 1] = (k0[P.SEED_SIZE - 1] & 0x3f) | 0x80;
    k1[P.SEED_SIZE - 1] = (k1[P.SEED_SIZE - 1] & 0x3f) | 0xc0;
    return { g0: g0, g1: g1, k0: k0, k1: k1 };
  }

  function deriveChallenge(sigId, nonce) {
    if (sigId.length !== P.DIGEST_SIZE) throw new Error('MQOM: sig_id 必须 32 字节');
    if (nonce.length !== 4) throw new Error('MQOM: nonce 必须 4 字节');
    var m = grindingDerive(sigId);
    var pt0 = cat(m.g0, nonce), pt1 = cat(m.g1, nonce);
    var ct0 = aesBlock(m.k0)(pt0), ct1 = aesBlock(m.k1)(pt1);
    var xorTrunc = 0, i;
    for (i = 0; i < P.GRIND_TRUNC_BYTES; i++) xorTrunc |= (ct0[i] ^ ct1[i]) << (8 * i);
    xorTrunc &= (1 << (P.W - 1)) - 1;
    if (xorTrunc !== 0) return null;
    var tmp = shake(cat(new Uint8Array([DS.CHALLENGE]), sigId, nonce, ct0, ct1), P.TAU * 2);
    var iStar = new Array(P.TAU);
    for (i = 0; i < P.TAU; i++) {
      
      iStar[i] = ((tmp[2 * i] + tmp[2 * i + 1] * 256) & (P.NB_EVALS - 1));
    }
    return iStar;
  }

  function ggmLeaves(salt, e, iStar, path) {
    if (iStar < 0 || iStar >= P.NB_EVALS) throw new Error('MQOM: i_star 越界');
    if (path.length !== P.NB_EVALS_LOG * P.SEED_SIZE) throw new Error('MQOM: path 必须 128 字节');
    var opening = [], i;
    for (i = 0; i < P.NB_EVALS_LOG; i++) opening.push(path.subarray(i * P.SEED_SIZE, (i + 1) * P.SEED_SIZE));
    var pa = new Array(P.NB_EVALS_LOG - P.BLOG + 1);
    var active = false, numLeaf = 0, out = [], zero = new Uint8Array(P.SEED_SIZE);

    for (var b = 0; b < P.NB_EVALS / P.BATCH; b++) {
      var j;
      if (active) { numLeaf += 1; j = api.depthCommon(numLeaf - 1, numLeaf); }
      else { numLeaf = 0; active = true; j = 1; }

      var ls = new Array(P.BATCH);
      var hidden = (numLeaf === (iStar >> P.BLOG));
      if (hidden) {
        ls[0] = zero; j = P.NB_EVALS_LOG - P.BLOG;
      } else {
        var higher = api.depthCommon(numLeaf, iStar >> P.BLOG);
        if (j <= higher) { pa[higher] = opening[P.NB_EVALS_LOG - higher]; j = higher; }
        else { pa[j] = api.xorBlocks(pa[j - 1], pa[j]); }
        while (j < P.NB_EVALS_LOG - P.BLOG) {
          pa[j + 1] = api.seedDerive(api.ggmLevelKey(salt, e, j), pa[j]);
          j++;
        }
        ls[0] = pa[P.NB_EVALS_LOG - P.BLOG];
      }
      var nb = 1, k, par;
      while (j < P.NB_EVALS_LOG) {
        var lk = api.ggmLevelKey(salt, e, j);
        par = ls.slice(0, nb);
        for (k = 0; k < nb; k++) {
          ls[2 * k] = api.seedDerive(lk, par[k]);
          ls[2 * k + 1] = api.xorBlocks(ls[2 * k], par[k]);
        }
        nb *= 2;
        if (hidden) {
          var hi = (iStar >> ((P.NB_EVALS_LOG - 1) - j)) & (nb - 1);
          ls[hi ^ 1] = opening[(P.NB_EVALS_LOG - 1) - j];
          ls[hi] = zero;
        }
        j++;
      }
      out = out.concat(ls);
    }
    return out;
  }

  
  function com1(salt, e, iStar, lsComOut, leaves, pdelta) {
    var ctx = cat(new Uint8Array([DS.COM1]), new Uint8Array([e & 0xff]), salt);
    var kl = api.tweakSalt(salt, SALT_SEL.BLC_LEFT, e);
    var kr = api.tweakSalt(salt, SALT_SEL.BLC_RIGHT, e);
    var absorbed = [], i, k;
    for (i = 0; i < P.NB_EVALS; i += P.PAR) {
      var chunk = new Uint8Array(P.PAR * P.DIGEST_SIZE), o = 0;
      for (k = 0; k < P.PAR; k++) {
        var sd = leaves[i + k], lo = api.linOrtho(sd);
        var c0 = api.xorBlocks(aesBlock(kl)(sd), lo);
        var c1 = api.xorBlocks(aesBlock(kr)(sd), lo);
        chunk.set(c0, o); o += P.SEED_SIZE;
        chunk.set(c1, o); o += P.SEED_SIZE;
      }
      if (iStar >= i && iStar < i + P.PAR) {
        chunk.set(lsComOut, (iStar - i) * P.DIGEST_SIZE);
      }
      absorbed.push(chunk);
    }
    var body = cat.apply(null, absorbed);
    var all = cat(ctx, body, pdelta);
    return shake(all, P.DIGEST_SIZE);
  }

  function gf256Mul(a, b) {
    var r = 0, i;
    for (i = 0; i < 8; i++) {
      if (b & 1) r ^= a;
      var hi = a & 0x80;
      a = (a << 1) & 0xff;
      if (hi) a ^= 0x1b;
      b >>= 1;
    }
    return r;
  }

  function gf16Lift(a) {
    var v = 0;
    if (a & 1) v ^= 0x01;
    if (a & 2) v ^= 0xE0;
    if (a & 4) v ^= 0x5D;
    if (a & 8) v ^= 0xB0;
    return v;
  }

  function grayPos(i) {
    var n = i + 1, c = 0;
    if (n >= P.NB_EVALS) return P.NB_EVALS_LOG - 1;
    while ((n & 1) === 0) { n >>= 1; c++; }
    return c;
  }

  function fold(salt, e, iStar, leaves, pdelta) {
    var BX = P.MQ_N / 2;                    
    var ACC = BX + P.ETA;                   
    var NPRG = (BX + P.ETA - P.SEED_SIZE) / P.SEED_SIZE;  
    var acc = new Uint8Array(ACC), j, i, k, i_;
    var data = [], p;
    for (j = 0; j < P.NB_EVALS_LOG; j++) data.push(new Uint8Array(ACC));

    for (i = 0; i < P.NB_EVALS; i += P.PAR) {
      var lseed = [], xm = [];
      for (i_ = 0; i_ < P.PAR; i_++) lseed.push(leaves[i + i_]);
      var k0 = api.tweakSalt(salt, SALT_SEL.SEED_EXPAND, api.indexIdentifier(e, 0));
      for (i_ = 0; i_ < P.PAR; i_++) xm.push(aesBlock(k0)(lseed[i_]));

      for (i_ = 0; i_ < P.PAR; i_++) {
        if (iStar !== i + i_) {
          for (k = 0; k < P.SEED_SIZE; k++) acc[k] ^= lseed[i_][k];
        }
        p = data[api.grayPos(i + i_)];
        for (k = 0; k < P.SEED_SIZE; k++) p[k] ^= acc[k];
      }

      for (j = 0; j < NPRG; j++) {
        var kj = api.tweakSalt(salt, SALT_SEL.SEED_EXPAND, api.indexIdentifier(e, j + 1));
        var off = (j + 1) * P.SEED_SIZE;
        for (i_ = 0; i_ < P.PAR; i_++) {
          var od = api.xorBlocks(aesBlock(kj)(lseed[i_]), xm[i_]);
          if (iStar === i + i_) od = new Uint8Array(P.SEED_SIZE);
          for (k = 0; k < P.SEED_SIZE; k++) acc[off + k] ^= od[k];
          p = data[api.grayPos(i + i_)];
          for (k = 0; k < P.SEED_SIZE; k++) p[off + k] ^= acc[off + k];
        }
      }
    }

    
    var r = iStar ^ (iStar >>> 1);
    var ser = new Uint8Array(BX);
    ser.set(pdelta, P.SEED_SIZE);
    var xEval = new Uint8Array(P.MQ_N), uEval = new Uint8Array(P.ETA), t;
    for (j = 0; j < P.NB_EVALS_LOG; j++) {
      var c = 1 << j, dj = data[j];
      for (k = 0; k < P.MQ_N; k++) {
        t = api.gf256Mul(c, api.gf16Lift((dj[k >> 1] >> (4 * (k & 1))) & 0x0f));
        xEval[k] ^= t;
      }
      for (k = 0; k < P.ETA; k++) uEval[k] ^= api.gf256Mul(c, dj[BX + k]);
    }
    for (k = 0; k < P.MQ_N; k++) {
      var ax = (acc[k >> 1] >> (4 * (k & 1))) & 0x0f;
      var dx = (ser[k >> 1] >> (4 * (k & 1))) & 0x0f;
      xEval[k] ^= api.gf256Mul(r, api.gf16Lift(ax ^ dx));
    }
    for (k = 0; k < P.ETA; k++) uEval[k] ^= api.gf256Mul(r, acc[BX + k]);
    return { xEval: xEval, uEval: uEval };
  }

  function prgStream(seedEq, nbytes) {
    var out = new Uint8Array(nbytes), blk = new Uint8Array(P.SEED_SIZE), i, k;
    for (i = 0; i * P.SEED_SIZE < nbytes; i++) {
      blk[0] = i & 0xff; blk[1] = (i >>> 8) & 0xff;
      blk[2] = (i >>> 16) & 0xff; blk[3] = (i >>> 24) & 0xff;
      var enc = aesBlock(seedEq)(blk), take = Math.min(P.SEED_SIZE, nbytes - i * P.SEED_SIZE);
      for (k = 0; k < take; k++) out[i * P.SEED_SIZE + k] = enc[k];
    }
    return out;
  }

  function seedEq(mseedEq, i) {
    return shake(cat(new Uint8Array([DS.SEEDEQ]), mseedEq,
      new Uint8Array([i & 0xff, (i >>> 8) & 0xff])), P.SEED_SIZE);
  }

  function expandEquations(mseedEq) {
    var NEQ = P.MQ_M / P.MU;                 
    var NF = P.MQ_N + P.MQ_N * (P.MQ_N + 1) / 2;   
    var rows = [], i, j;
    for (i = 0; i < NEQ; i++) {
      var st = api.prgStream(api.seedEq(mseedEq, i), NF);
      var A = [], b = new Uint8Array(P.MQ_N);
      for (j = 0; j < P.MQ_N; j++) {
        var off = j * (j + 1) / 2;
        A.push(st.subarray(off, off + j + 1));
      }
      b.set(st.subarray(P.MQ_N * (P.MQ_N + 1) / 2, NF));
      rows.push({ A: A, b: b });
    }
    return rows;
  }

  
  function dot(a, b, n) {
    var r = 0, i;
    for (i = 0; i < n; i++) r ^= api.gf256Mul(a[i], b[i]);
    return r;
  }

  function recomputeAlpha0(com1Arr, alpha1Arr, iStarArr, xEvalArr, uEvalArr, mseedEq, y) {
    var NEQ = P.MQ_M / P.MU, tau = iStarArr.length, e, i, j, k;
    var r = [], vz = [], alpha0 = [];
    for (e = 0; e < tau; e++) r.push(iStarArr[e] ^ (iStarArr[e] >>> 1));
    var eq = api.expandEquations(mseedEq);

    for (e = 0; e < tau; e++) {
      var vt = new Uint8Array(P.MQ_N), zv = new Uint8Array(NEQ);
      for (i = 0; i < NEQ; i++) {
        for (j = 0; j < P.MQ_N; j++) {
          vt[j] = api.dot(eq[i].A[j], xEvalArr[e], j + 1);
        }
        for (j = 0; j < P.MQ_N; j++) vt[j] ^= api.gf256Mul(r[e], eq[i].b[j]);
        zv[i] = api.dot(vt, xEvalArr[e], P.MQ_N);
      }
      var r2 = api.gf256Mul(r[e], r[e]);
      for (i = 0; i < NEQ; i++) zv[i] ^= api.gf256Mul(r2, y[i]);
      vz.push(zv);
    }

    for (e = 0; e < tau; e++) {
      var g = shake(cat(new Uint8Array([DS.GAMMA]), com1Arr[e]), P.ETA * NEQ);
      var a0 = new Uint8Array(P.ETA), va = new Uint8Array(P.ETA);
      for (i = 0; i < P.ETA; i++) {
        var gi = g.subarray(i * NEQ, (i + 1) * NEQ);
        va[i] = api.dot(gi, vz[e], NEQ);
      }
      for (i = 0; i < P.ETA; i++) va[i] ^= uEvalArr[e][i];
      for (i = 0; i < P.ETA; i++) a0[i] = api.gf256Mul(r[e], alpha1Arr[e][i]);
      for (i = 0; i < P.ETA; i++) a0[i] ^= va[i];
      alpha0.push(a0);
    }
    return alpha0;
  }

  function digestAll(dsByte, parts, n) {
    return shake(cat.apply(null, [new Uint8Array([dsByte])].concat(parts)), n);
  }

  function verify(pk, msg, sig) {
    if (pk.length !== P.PK_SIZE) throw new Error('MQOM: pk 必须 64 字节');
    if (sig.length !== P.SIG_SIZE) throw new Error('MQOM: 签名必须 3316 字节');
    var sigId = sig.subarray(0, 32);
    var salt = sig.subarray(32, 48);
    var nonce = sig.subarray(48, 52);
    var iStar = api.deriveChallenge(sigId, nonce);
    if (!iStar) return false;

    var mseedEq = pk.subarray(0, 32), y = pk.subarray(32, 64);
    var chunks = [], com1Arr = [], a1Arr = [], i;
    for (i = 0; i < P.TAU; i++) {
      var c = sig.subarray(P.SIG_HDR + i * P.CHUNK, P.SIG_HDR + (i + 1) * P.CHUNK);
      chunks.push(c);
      a1Arr.push(c.subarray(P.CHUNK_ALPHA1_OFF, P.CHUNK_ALPHA1_OFF + P.ETA));
    }
    var xEvalArr = [], uEvalArr = [];
    for (i = 0; i < P.TAU; i++) {
      var lv = api.ggmLeaves(salt, i, iStar[i], chunks[i].subarray(0, 128));
      var r = api.fold(salt, i, iStar[i], lv, chunks[i].subarray(160, 176));
      xEvalArr.push(r.xEval); uEvalArr.push(r.uEval);
      com1Arr.push(api.com1(salt, i, iStar[i], chunks[i].subarray(128, 160), lv,
        chunks[i].subarray(160, 176)));
    }
    var a0Arr = api.recomputeAlpha0(com1Arr, a1Arr, iStar, xEvalArr, uEvalArr, mseedEq, y);

    var alphaSer = [];
    for (i = 0; i < P.TAU; i++) { alphaSer.push(a0Arr[i]); alphaSer.push(a1Arr[i]); }
    var com2 = api.digestAll(DS.COM2, alphaSer, P.DIGEST_SIZE);
    var presigId = api.digestAll(DS.PRESIGID, [pk].concat(com1Arr, [com2]), P.DIGEST_SIZE);
    var msgHash = api.digestAll(DS.MSGDIGEST, [msg], P.DIGEST_SIZE);
    var got = api.digestAll(DS.SIGID, [presigId, msgHash], P.DIGEST_SIZE);
    var same = true;
    for (i = 0; i < 32; i++) if (got[i] !== sigId[i]) same = false;
    return same;
  }

  function ggmFull(salt, e, mseed, delta) {
    if (mseed.length !== P.SEED_SIZE) throw new Error('MQOM: mseed 必须 16 字节');
    if (delta.length !== P.SEED_SIZE) throw new Error('MQOM: delta 必须 16 字节');
    var lv = [[delta]], j, n;
    var L = [api.seedDerive(api.ggmLevelKey(salt, e, 0), mseed)];
    L.push(api.xorBlocks(L[0], delta));
    lv.push(L);
    for (j = 1; j < P.NB_EVALS_LOG; j++) {
      var k = api.ggmLevelKey(salt, e, j), nl = new Array(L.length * 2);
      for (n = 0; n < L.length; n++) {
        nl[2 * n] = api.seedDerive(k, L[n]);
        nl[2 * n + 1] = api.xorBlocks(nl[2 * n], L[n]);
      }
      L = nl; lv.push(L);
    }
    return { levels: lv, leaves: L };
  }

  function ggmOpening(salt, e, iStar, mseed, delta) {
    var lv = api.ggmFull(salt, e, mseed, delta).levels;
    var out = new Uint8Array(P.NB_EVALS_LOG * P.SEED_SIZE), m;
    for (m = 0; m < P.NB_EVALS_LOG; m++) {
      var L = P.NB_EVALS_LOG - m;
      out.set(lv[L][(iStar >> (P.NB_EVALS_LOG - L)) ^ 1], m * P.SEED_SIZE);
    }
    return out;
  }

  function gf16Unpack(p, i) { return (p[i >> 1] >> (4 * (i & 1))) & 0x0f; }

  function liftVect(xBytes) {
    if (xBytes.length !== P.MQ_N / 2) throw new Error('MQOM: seed_x 必须 32 字节');
    var out = new Uint8Array(P.MQ_N), i;
    for (i = 0; i < P.MQ_N; i++) out[i] = api.gf16Lift(api.gf16Unpack(xBytes, i));
    return out;
  }

  function deriveDelta(seedX) {
    if (seedX.length !== P.MQ_N / 2) throw new Error('MQOM: seed_x 必须 32 字节');
    return seedX.subarray(0, P.SEED_SIZE);
  }

  function keygen(seedX, mseedEq) {
    if (mseedEq.length !== 2 * P.SEED_SIZE) throw new Error('MQOM: mseed_eq 必须 32 字节');
    var xl = api.liftVect(seedX);
    var eq = api.expandEquations(mseedEq);
    var NEQ = P.MQ_M / P.MU, vt = new Uint8Array(P.MQ_N), i, j;
    var y = new Uint8Array(NEQ);
    for (i = 0; i < NEQ; i++) {
      for (j = 0; j < P.MQ_N; j++) vt[j] = api.dot(eq[i].A[j], xl, j + 1);
      y[i] = api.dot(vt, xl, P.MQ_N) ^ api.dot(eq[i].b, xl, P.MQ_N);
    }
    var pk = new Uint8Array(P.PK_SIZE), sk = new Uint8Array(P.SK_SIZE);
    pk.set(mseedEq, 0); pk.set(y, 2 * P.SEED_SIZE);
    sk.set(pk, 0); sk.set(seedX, 2 * P.SEED_SIZE + NEQ);
    return { pk: pk, sk: sk, y: y, xLifted: xl };
  }

  function convertToLine(salt, e, leaves, xBytes) {
    if (xBytes.length !== P.MQ_N / 2) throw new Error('MQOM: x 必须 32 字节（packed）');
    var BX = P.MQ_N / 2;                 
    var ACC = BX + P.ETA;                
    var NPRG = (BX + P.ETA - P.SEED_SIZE) / P.SEED_SIZE;  
    var acc = new Uint8Array(ACC), data = [], j, i, k, i_;
    for (j = 0; j < P.NB_EVALS_LOG; j++) data.push(new Uint8Array(ACC));

    for (i = 0; i < P.NB_EVALS; i += P.PAR) {
      var lseed = [], xm = [];
      for (i_ = 0; i_ < P.PAR; i_++) lseed.push(leaves[i + i_]);
      var k0 = api.tweakSalt(salt, SALT_SEL.SEED_EXPAND, api.indexIdentifier(e, 0));
      for (i_ = 0; i_ < P.PAR; i_++) xm.push(aesBlock(k0)(lseed[i_]));

      
      for (i_ = 0; i_ < P.PAR; i_++) {
        for (k = 0; k < P.SEED_SIZE; k++) acc[k] ^= lseed[i_][k];
        var p0 = data[api.grayPos(i + i_)];
        for (k = 0; k < P.SEED_SIZE; k++) p0[k] ^= acc[k];
      }
      for (j = 0; j < NPRG; j++) {
        var kj = api.tweakSalt(salt, SALT_SEL.SEED_EXPAND, api.indexIdentifier(e, j + 1));
        var off = (j + 1) * P.SEED_SIZE;
        for (i_ = 0; i_ < P.PAR; i_++) {
          var od = api.xorBlocks(aesBlock(kj)(lseed[i_]), xm[i_]);
          for (k = 0; k < P.SEED_SIZE; k++) acc[off + k] ^= od[k];
          var p = data[api.grayPos(i + i_)];
          for (k = 0; k < P.SEED_SIZE; k++) p[off + k] ^= acc[off + k];
        }
      }
    }

    var x0 = new Uint8Array(P.MQ_N), u0 = new Uint8Array(P.ETA), u1 = new Uint8Array(P.ETA);
    for (j = 0; j < P.NB_EVALS_LOG; j++) {
      var c = 1 << j, dj = data[j];
      for (k = 0; k < P.MQ_N; k++) {
        x0[k] ^= api.gf256Mul(c, api.gf16Lift(api.gf16Unpack(dj, k)));
      }
      for (k = 0; k < P.ETA; k++) u0[k] ^= api.gf256Mul(c, dj[BX + k]);
    }
    for (k = 0; k < P.ETA; k++) u1[k] = acc[BX + k];

    var ser = new Uint8Array(BX);
    for (k = 0; k < BX; k++) ser[k] = xBytes[k] ^ acc[k];
    var pdelta = ser.subarray(P.SEED_SIZE, BX);
    return { x0: x0, u0: u0, u1: u1, pdelta: pdelta, deltaX: ser };
  }

  function com1Commit(salt, e, leaves, pdelta) {
    return api.com1(salt, e, -1, new Uint8Array(0), leaves, pdelta);
  }

  function computePz(x0e, xLifted, eq) {
    var NEQ = P.MQ_M / P.MU, i, j;
    var z0 = new Uint8Array(NEQ), z1 = new Uint8Array(NEQ);
    for (i = 0; i < NEQ; i++) {
      var t0 = new Uint8Array(P.MQ_N), t1 = new Uint8Array(P.MQ_N);
      for (j = 0; j < P.MQ_N; j++) {
        t0[j] = api.dot(eq[i].A[j], x0e, j + 1);
        t1[j] = api.dot(eq[i].A[j], xLifted, j + 1) ^ eq[i].b[j];
      }
      z0[i] = api.dot(t0, x0e, P.MQ_N);
      z1[i] = api.dot(t0, xLifted, P.MQ_N) ^ api.dot(t1, x0e, P.MQ_N);
    }
    return { z0: z0, z1: z1 };
  }

  function computePAlpha(com1Arr, x0Arr, u0Arr, u1Arr, xBytes, mseedEq) {
    var NEQ = P.MQ_M / P.MU, tau = com1Arr.length, e, i;
    if (x0Arr.length !== tau || u0Arr.length !== tau || u1Arr.length !== tau) {
      throw new Error('MQOM: ComputePAlpha 各数组长度必须等于 TAU');
    }
    var xl = api.liftVect(xBytes);
    var eq = api.expandEquations(mseedEq);
    var a0 = [], a1 = [];
    for (e = 0; e < tau; e++) {
      var z = api.computePz(x0Arr[e], xl, eq);
      var g = shake(cat(new Uint8Array([DS.GAMMA]), com1Arr[e]), P.ETA * NEQ);
      var r0 = new Uint8Array(P.ETA), r1 = new Uint8Array(P.ETA);
      for (i = 0; i < P.ETA; i++) {
        var gi = g.subarray(i * NEQ, (i + 1) * NEQ);
        r0[i] = api.dot(gi, z.z0, NEQ) ^ u0Arr[e][i];
        r1[i] = api.dot(gi, z.z1, NEQ) ^ u1Arr[e][i];
      }
      a0.push(r0); a1.push(r1);
    }
    return { alpha0: a0, alpha1: a1 };
  }

  function sampleChallenge(sigId, maxTries) {
    var n = new Uint8Array(4), iStar = null, t;
    var lim = (maxTries === undefined) ? 0x100000000 : maxTries;
    for (t = 0; t < lim; t++) {
      n[0] = t & 0xff; n[1] = (t >>> 8) & 0xff; n[2] = (t >>> 16) & 0xff; n[3] = (t >>> 24) & 0xff;
      iStar = api.deriveChallenge(sigId, n);
      if (iStar) return { nonce: n, iStar: iStar, tries: t + 1 };
    }
    return null;
  }

  
  function leafCommit(salt, e, seed) {
    var kl = api.tweakSalt(salt, SALT_SEL.BLC_LEFT, e);
    var kr = api.tweakSalt(salt, SALT_SEL.BLC_RIGHT, e);
    var lo = api.linOrtho(seed);
    var out = new Uint8Array(P.DIGEST_SIZE);
    out.set(api.xorBlocks(aesBlock(kl)(seed), lo), 0);
    out.set(api.xorBlocks(aesBlock(kr)(seed), lo), P.SEED_SIZE);
    return out;
  }

  function blcOpen(salt, mseed, delta, iStarArr, alpha1Arr, pdeltaArr) {
    var out = new Uint8Array(P.TAU * P.CHUNK), e;
    for (e = 0; e < P.TAU; e++) {
      var base = e * P.CHUNK;
      var leaves = api.ggmFull(salt, e, mseed, delta).leaves;
      out.set(api.ggmOpening(salt, e, iStarArr[e], mseed, delta), base + P.CHUNK_PATH_OFF);
      out.set(api.leafCommit(salt, e, leaves[iStarArr[e]]), base + P.CHUNK_LSCOM_OFF);
      out.set(pdeltaArr[e], base + P.CHUNK_PDELTA_OFF);
      out.set(alpha1Arr[e], base + P.CHUNK_ALPHA1_OFF);
    }
    return out;
  }

  function sign(sk, msg, salt, mseed) {
    if (sk.length !== P.SK_SIZE) throw new Error('MQOM: sk 必须 96 字节');
    if (salt.length !== P.SALT_SIZE) throw new Error('MQOM: salt 必须 16 字节');
    if (mseed.length !== P.SEED_SIZE) throw new Error('MQOM: mseed 必须 16 字节');
    var seedX = sk.subarray(2 * P.SEED_SIZE + P.MQ_M / P.MU, P.SK_SIZE);
    var mseedEq = sk.subarray(0, 2 * P.SEED_SIZE);
    var pk = sk.subarray(0, P.PK_SIZE);
    var delta = api.deriveDelta(seedX);
    var com1 = [], x0 = [], u0 = [], u1 = [], pd = [], e;
    for (e = 0; e < P.TAU; e++) {
      var lv = api.ggmFull(salt, e, mseed, delta).leaves;
      var ct = api.convertToLine(salt, e, lv, seedX);
      com1.push(api.com1Commit(salt, e, lv, ct.pdelta));
      x0.push(ct.x0); u0.push(ct.u0); u1.push(ct.u1); pd.push(ct.pdelta);
    }
    var A = api.computePAlpha(com1, x0, u0, u1, seedX, mseedEq);
    var ser = [];
    for (e = 0; e < P.TAU; e++) { ser.push(A.alpha0[e]); ser.push(A.alpha1[e]); }
    var com2 = api.digestAll(DS.COM2, ser, P.DIGEST_SIZE);
    var presig = api.digestAll(DS.PRESIGID, [pk].concat(com1, [com2]), P.DIGEST_SIZE);
    var mh = api.digestAll(DS.MSGDIGEST, [msg], P.DIGEST_SIZE);
    var sid = api.digestAll(DS.SIGID, [presig, mh], P.DIGEST_SIZE);
    var sc = api.sampleChallenge(sid);
    if (!sc) throw new Error('MQOM: grinding 未找到合格 nonce（不应发生）');
    var op = api.blcOpen(salt, mseed, delta, sc.iStar, A.alpha1, pd);
    var out = new Uint8Array(P.SIG_SIZE);
    out.set(sid, 0); out.set(salt, 32); out.set(sc.nonce, 48); out.set(op, P.SIG_HDR);
    return { sig: out, sigId: sid, nonce: sc.nonce, iStar: sc.iStar, tries: sc.tries,
      com2: com2, presigId: presig, msgHash: mh };
  }

  api.sign = sign;
  api.digestAll = digestAll; api.verify = verify;
  api.sampleChallenge = sampleChallenge; api.leafCommit = leafCommit; api.blcOpen = blcOpen;
  api.convertToLine = convertToLine; api.com1Commit = com1Commit;
  api.computePz = computePz; api.computePAlpha = computePAlpha;
  api.ggmFull = ggmFull; api.ggmOpening = ggmOpening;
  api.gf16Unpack = gf16Unpack; api.liftVect = liftVect;
  api.deriveDelta = deriveDelta; api.keygen = keygen;
  api.prgStream = prgStream; api.seedEq = seedEq; api.expandEquations = expandEquations;
  api.dot = dot; api.recomputeAlpha0 = recomputeAlpha0;
  api.gf256Mul = gf256Mul; api.gf16Lift = gf16Lift; api.grayPos = grayPos; api.fold = fold;
  api.P = P; api.DS = DS; api.SALT_SEL = SALT_SEL;
  api.shake = shake; api.cat = cat; api.xorBlocks = xorBlocks; api.linOrtho = linOrtho;
  api.tweakSalt = tweakSalt; api.indexIdentifier = indexIdentifier; api.depthCommon = depthCommon;
  api.seedDerive = seedDerive; api.ggmLevelKey = ggmLevelKey;
  api.grindingDerive = grindingDerive; api.deriveChallenge = deriveChallenge;
  api.ggmLeaves = ggmLeaves; api.com1 = com1;

  root.MQOM = api;
})(typeof window !== 'undefined' ? window : global);
