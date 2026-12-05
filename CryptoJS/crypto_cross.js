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
/* CROSS（Codes and Restricted Objects Signature Scheme）—— 码基签名（NIST PQC 附加轮）
 * 参数集：CROSS-R-SDP1-fast（RSDP + CATEGORY_1 + SPEED）
 *   P = 127（GF(127)），Z = 7（限制子群阶），N = 127，K = 76，T = 157，W = 82
 *   pk = 77 字节（seed_pk 32 ‖ 稠密打包伴随式 45）
 *   sk = 32 字节（就是 seed_sk 本身）
 *   签名 = 18432 字节
 *
 * 全部对照数据由官方参考实现（CROSS v2.2, Reference_Implementation）用确定性
 * splitmix64 随机源实跑产出，见 Json/cross_kat.json 与 testscript/t_cross.js。
 *
 * 三个极易写错、且写错了不报错的点（均已写入断言）：
 *   1. RSDP 下 RESTR_TO_VAL 走单寄存器表 RESTR_G_TABLE = 0x0140201008040201，
 *      即 [1,2,4,8,16,32,64,1]（末项 g^7 = 1，用于免去重整指数）；
 *      用「2^x mod 127」现算在 x = 7 时会得到 1，恰好也对，但 x > 7 会崩。
 *   2. 同一轮里的 csprng_fz_vec 与 csprng_fp_vec 共用同一个 SHAKE 流：
 *      fz 先取 90 字节、fp 接着取 141 字节，必须按 231 字节一次切开，
 *      分成两次独立初始化会静默产出完全不同的签名。
 *   3. v_bar 的次序是「先 convert_restr_vec_to_fp(v) 再 fz_dz_norm_n(v_bar)」，
 *      反过来会让承诺差一个规范化步骤，签名验不过但不报错。
 */
(function (root) {
  'use strict';

  var P = {
    N: 127, K: 76, T: 157, W: 82, PF: 127, Z: 7,
    SEED: 16, KPSEED: 32, HASH: 32, SALT: 32,
    SYN: 45,          /* DENSELY_PACKED_FP_SYN_SIZE  = 45  */
    FPV: 112,         /* DENSELY_PACKED_FP_VEC_SIZE  = 112 */
    FZV: 48,          /* DENSELY_PACKED_FZ_VEC_SIZE  = 48  */
    STORE: 82,        /* TREE_NODES_TO_STORE         = 82  */
    PK: 77, SK: 32, SIG: 18432
  };
  var NK = P.N - P.K;              /* 51  */
  var TW = P.T - P.W;              /* 75  */
  var NUM_NODES = 2 * P.T - 1;     /* 313 */
  var LOG2T = 8;

  /* 派生树常量（parameters.h：CATEGORY_1 && RSDP && SPEED） */
  var OFF = [0, 0, 0, 0, 0, 2, 2, 58, 58];
  var NPL = [1, 2, 4, 8, 16, 30, 60, 64, 128];
  var LPL = [0, 0, 0, 0, 1, 0, 28, 0, 128];
  var SUBROOTS = 3;
  var LEAF_START = [185, 93, 30];
  var CONS_LEAVES = [128, 28, 1];

  /* CSPRNG 缓冲字节数（ROUND_UP(BITS_*_CT_RNG,8)/8） */
  var B_FZ = 90, B_FP = 141, B_MAT = 3504, B_CH1 = 178, B_CW = 457;

  var CSPRNG_DSC = 0, HASH_DSC = 32768;
  var DSC_SK = CSPRNG_DSC + (3 * P.T + 1);   /* 472 */
  var DSC_PK = CSPRNG_DSC + (3 * P.T + 2);   /* 473 */
  var DSC_E = CSPRNG_DSC + (3 * P.T + 3);    /* 474 */
  var DSC_CH1 = CSPRNG_DSC + (3 * P.T - 1);  /* 470 */
  var DSC_B = CSPRNG_DSC + (3 * P.T);        /* 471 */

  var RESTR = [1, 2, 4, 8, 16, 32, 64, 1];

  /* 内部互相调用一律走 api.*，否则测试替换导出引用时内部仍用闭包里的原函数，
   * 反向验证会变成恒真绿（本项目第 13 次同类错误） */
  var api = {};

  /* ---------- 基础工具 ---------- */
  function shake(data, n) {
    if (typeof shake128Digest !== 'function') {
      throw new Error('CROSS: shake128Digest 不可用（crypto_core.js 未加载？）');
    }
    return shake128Digest(data, n);
  }
  function cat() {
    var n = 0, i, j, a;
    for (i = 0; i < arguments.length; i++) n += arguments[i].length;
    var out = new Uint8Array(n), o = 0;
    for (i = 0; i < arguments.length; i++) {
      a = arguments[i];
      for (j = 0; j < a.length; j++) out[o++] = a[j];
    }
    return out;
  }
  /* hash(m, dsc)：SHAKE128，域分隔常量以小端 2 字节附在末尾 */
  function hash(m, dsc) {
    return shake(cat(m, new Uint8Array([dsc & 0xff, (dsc >> 8) & 0xff])), P.HASH);
  }
  /* csprng_initialize + 一次/多次 csprng_randombytes（SHAKE 流连续，等价于一次取足） */
  function csprng(seed, dsc, len) {
    return shake(cat(seed, new Uint8Array([dsc & 0xff, (dsc >> 8) & 0xff])), len);
  }
  function hex(b) {
    var s = '', i;
    for (i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
    return s;
  }
  function unhex(s) {
    var n = s.length >> 1, out = new Uint8Array(n), i;
    for (i = 0; i < n; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
    return out;
  }

  /* ---------- GF(127) 与 FZ 归约 ---------- */
  function fpred1(x) { return (x & 0x7f) + (x >> 7); }
  function fpred2(x) { return fpred1(fpred1(x)); }
  function fpOpp(x) { return x ^ 0x7f; }
  function fpDzNorm(x) { return (x + ((x + 1) >> 7)) & 0x7f; }
  function fzred1(x) { return (x & 0x07) + (x >> 3); }
  function fzOpp(x) { return x ^ 0x07; }
  function fzDzNorm(x) { return (x + ((x + 1) >> 3)) & 0x07; }

  /* ---------- 采样：位缓冲 + 拒绝 ---------- */
  var MASK64 = (1n << 64n) - 1n;
  function sample(out, n, buf, bits, mask, limit, addOne) {
    var sub = 0n, i;
    for (i = 0; i < 8; i++) sub |= BigInt(buf[i]) << BigInt(8 * i);
    var bitsIn = 64, pos = 8, remaining = buf.length - 8, placed = 0, v;
    while (placed < n) {
      if (bitsIn <= 32 && remaining > 0) {
        var amt = remaining >= 4 ? 4 : remaining, rb = 0;
        for (i = 0; i < amt; i++) rb |= buf[pos + i] << (8 * i);
        pos += amt;
        sub |= (BigInt(rb >>> 0) << BigInt(bitsIn)) & MASK64;
        bitsIn += 8 * amt;
        remaining -= amt;
      }
      v = Number(sub & BigInt(mask));
      if (addOne) v += 1;
      if (v < limit) out[placed++] = v;
      sub >>= BigInt(bits);
      bitsIn -= bits;
    }
    return out;
  }
  function fpVec(buf, off) { return sample(new Uint8Array(P.N), P.N, buf.subarray(off, off + B_FP), 7, 127, P.PF, false); }
  function fzVec(buf, off) { return sample(new Uint8Array(P.N), P.N, buf.subarray(off, off + B_FZ), 3, 7, P.Z, false); }
  function fpMat(buf) {
    var flat = sample(new Uint8Array(P.K * NK), P.K * NK, buf, 7, 127, P.PF, false);
    var m = new Uint8Array(P.K * NK);
    m.set(flat);
    return m;   /* 行主序 V_tr[i][j] = m[i*NK + j] */
  }
  function chall1Vec(buf) { return sample(new Uint8Array(P.T), P.T, buf, 7, 127, P.PF, true); }

  /* ---------- 线性代数 ---------- */
  /* s = e·H，H = [V | I]，V 以转置形式给出（列主序访问 V_tr[i][j]） */
  function restrVecByFpMat(e, Vtr) {
    var res = new Uint8Array(NK), i, j;
    for (i = P.K; i < P.N; i++) res[i - P.K] = RESTR[e[i]];
    for (i = 0; i < P.K; i++) {
      var ei = RESTR[e[i]];
      if (!ei) continue;
      for (j = 0; j < NK; j++) res[j] = fpred2(res[j] + ei * Vtr[i * NK + j]);
    }
    return res;
  }
  function fpVecByFpMat(e, Vtr) {
    var res = new Uint8Array(NK), i, j;
    for (j = 0; j < NK; j++) res[j] = e[P.K + j];
    for (i = 0; i < P.K; i++) {
      var ei = e[i];
      if (!ei) continue;
      for (j = 0; j < NK; j++) res[j] = fpred2(res[j] + ei * Vtr[i * NK + j]);
    }
    return res;
  }
  function pointwise(a, b) {
    var res = new Uint8Array(P.N), i;
    for (i = 0; i < P.N; i++) res[i] = fpred2(a[i] * b[i]);
    return res;
  }
  /* y = u_prime + chall_1 · RESTR_TO_VAL(e) */
  function scaled(res, e, chall, up) {
    var c = chall, i;
    for (i = 0; i < P.N; i++) res[i] = fpred2(up[i] + RESTR[e[i]] * c);
    return res;
  }
  /* s_prime = y_prime_H − chall_1·s */
  function syndMinusScaled(synd, chall, s) {
    var res = new Uint8Array(NK), j;
    for (j = 0; j < NK; j++) {
      var tmp = fpDzNorm(fpred2(s[j] * chall));
      res[j] = fpred1(synd[j] + fpOpp(tmp));
    }
    return res;
  }
  function dzNormSynd(v) { var i; for (i = 0; i < NK; i++) v[i] = fpDzNorm(v[i]); return v; }
  function dzNorm(v) { var i; for (i = 0; i < P.N; i++) v[i] = fpDzNorm(v[i]); return v; }

  /* ---------- 稠密位打包（7 位 / 3 位，LSB 优先位流） ---------- */
  function packBits(inn, n, bits) {
    var total = n * bits, outLen = (total + 7) >> 3;
    var out = new Uint8Array(outLen), acc = 0, used = 0, o = 0, i, m = (1 << bits) - 1;
    for (i = 0; i < n; i++) {
      acc |= (inn[i] & m) << used;
      used += bits;
      while (used >= 8) { out[o++] = acc & 0xff; acc >>>= 8; used -= 8; }
    }
    if (used) out[o++] = acc & 0xff;
    return out;
  }
  function unpackBits(inn, n, bits) {
    var out = new Uint8Array(n), acc = 0, used = 0, p = 0, i, m = (1 << bits) - 1, ok = true;
    for (i = 0; i < n; i++) {
      while (used < bits) { acc |= inn[p++] << used; used += 8; }
      out[i] = acc & m;
      acc >>>= bits;
      used -= bits;
    }
    if (acc !== 0) ok = false;
    for (; p < inn.length; p++) if (inn[p]) ok = false;
    return { v: out, ok: ok };
  }
  function packFpSyn(v) { return packBits(v, NK, 7); }
  function packFpVec(v) { return packBits(v, P.N, 7); }
  function packFzVec(v) { return packBits(v, P.N, 3); }
  function unpackFpSyn(b) { return unpackBits(b, NK, 7); }
  function unpackFpVec(b) { return unpackBits(b, P.N, 7); }
  function unpackFzVec(b) { return unpackBits(b, P.N, 3); }

  /* ---------- 密钥展开 ---------- */
  function expandPk(seedPk) {
    return fpMat(csprng(seedPk, DSC_PK, B_MAT));
  }
  function expandSk(seedSk) {
    var pair = csprng(seedSk, DSC_SK, 2 * P.KPSEED);
    var seedE = pair.subarray(0, P.KPSEED), seedPk = pair.subarray(P.KPSEED, 2 * P.KPSEED);
    var Vtr = expandPk(seedPk);
    var eBar = fzVec(csprng(seedE, DSC_E, B_FZ), 0);
    return { eBar: eBar, Vtr: Vtr, seedPk: seedPk, seedE: seedE };
  }

  function keygen(seedSk) {
    if (seedSk.length !== P.SK) throw new Error('CROSS: seed_sk 必须 32 字节');
    var d = expandSk(seedSk);
    var s = dzNormSynd(restrVecByFpMat(d.eBar, d.Vtr));
    return {
      sk: new Uint8Array(seedSk),
      pk: cat(d.seedPk, packFpSyn(s)),
      eBar: d.eBar, Vtr: d.Vtr
    };
  }

  /* ---------- 种子树 ---------- */
  function PARENT(i) { return (i % 2) ? ((i - 1) / 2) : ((i - 2) / 2); }
  function SIBLING(i) { return (i % 2) ? (i + 1) : (i - 1); }

  function genSeedTree(rootSeed, salt) {
    var tree = new Uint8Array(NUM_NODES * P.SEED), i;
    tree.set(rootSeed, 0);
    var startNode = 0;
    for (var level = 0; level < LOG2T; level++) {
      for (var nil = 0; nil < NPL[level] - LPL[level]; nil++) {
        var father = startNode + nil;
        var left = 2 * father + 1 - OFF[level];
        var inp = cat(tree.subarray(father * P.SEED, (father + 1) * P.SEED), salt);
        var out = csprng(inp, CSPRNG_DSC + father, 2 * P.SEED);
        tree.set(out, left * P.SEED);
      }
      startNode += NPL[level];
    }
    return tree;
  }
  function seedLeaves(tree) {
    var rs = new Uint8Array(P.T * P.SEED), cnt = 0, i, j;
    for (i = 0; i < SUBROOTS; i++) {
      for (j = 0; j < CONS_LEAVES[i]; j++) {
        rs.set(tree.subarray((LEAF_START[i] + j) * P.SEED, (LEAF_START[i] + j + 1) * P.SEED), cnt * P.SEED);
        cnt++;
      }
    }
    return rs;
  }
  function computeSeedsToPublish(idx) {
    var flags = new Uint8Array(NUM_NODES), cnt = 0, i, j;
    for (i = 0; i < SUBROOTS; i++) {
      for (j = 0; j < CONS_LEAVES[i]; j++) flags[LEAF_START[i] + j] = idx[cnt++] ? 1 : 0;
    }
    var startNode = LEAF_START[0];
    for (var level = LOG2T; level > 0; level--) {
      for (var k = NPL[level] - 2; k >= 0; k -= 2) {
        var cur = startNode + k;
        var par = PARENT(cur) + (OFF[level - 1] >> 1);
        flags[par] = (flags[cur] === 1 && flags[SIBLING(cur)] === 1) ? 1 : 0;
      }
      startNode -= NPL[level - 1];
    }
    return flags;
  }
  function seedPath(tree, idx) {
    var flags = computeSeedsToPublish(idx);
    var store = new Uint8Array(P.STORE * P.SEED), published = 0, startNode = 1;
    for (var level = 1; level <= LOG2T; level++) {
      for (var nil = 0; nil < NPL[level]; nil++) {
        var cur = startNode + nil;
        var par = PARENT(cur) + (OFF[level - 1] >> 1);
        if (flags[cur] === 1 && flags[par] === 0) {
          if (published < P.STORE) {
            store.set(tree.subarray(cur * P.SEED, (cur + 1) * P.SEED), published * P.SEED);
          }
          published++;
        }
      }
      startNode += NPL[level];
    }
    return store;
  }
  function rebuildTree(idx, stored, salt) {
    var tree = new Uint8Array(NUM_NODES * P.SEED);
    var flags = computeSeedsToPublish(idx);
    var nodesUsed = 0, startNode = 1, ok = true;
    for (var level = 1; level <= LOG2T; level++) {
      for (var nil = 0; nil < NPL[level]; nil++) {
        var cur = startNode + nil;
        var par = PARENT(cur) + (OFF[level - 1] >> 1);
        var left = 2 * cur + 1 - OFF[level];
        if (flags[cur] === 1) {
          if (flags[par] === 0) {
            if (nodesUsed < P.STORE) {
              tree.set(stored.subarray(nodesUsed * P.SEED, (nodesUsed + 1) * P.SEED), cur * P.SEED);
            }
            nodesUsed++;
          }
        }
        if (flags[cur] === 1 && nil < NPL[level] - LPL[level]) {
          var inp = cat(tree.subarray(cur * P.SEED, (cur + 1) * P.SEED), salt);
          tree.set(csprng(inp, CSPRNG_DSC + cur, 2 * P.SEED), left * P.SEED);
        }
      }
      startNode += NPL[level];
    }
    for (var i = nodesUsed * P.SEED; i < P.STORE * P.SEED; i++) if (stored[i]) ok = false;
    return { tree: tree, ok: ok };
  }

  /* ---------- 默克尔树 ---------- */
  function placeCmtOnLeaves(tree, cmt) {
    var cnt = 0, i, j;
    for (i = 0; i < SUBROOTS; i++) {
      for (j = 0; j < CONS_LEAVES[i]; j++) {
        tree.set(cmt.subarray(cnt * P.HASH, (cnt + 1) * P.HASH), (LEAF_START[i] + j) * P.HASH);
        cnt++;
      }
    }
  }
  function treeRoot(cmt) {
    var tree = new Uint8Array(NUM_NODES * P.HASH);
    placeCmtOnLeaves(tree, cmt);
    var startNode = LEAF_START[0];
    for (var level = LOG2T; level > 0; level--) {
      for (var k = NPL[level] - 2; k >= 0; k -= 2) {
        var cur = startNode + k;
        var par = PARENT(cur) + (OFF[level - 1] >> 1);
        var inp = cat(tree.subarray(cur * P.HASH, (cur + 2) * P.HASH), new Uint8Array(0));
        tree.set(hash(inp, HASH_DSC), par * P.HASH);
      }
      startNode -= NPL[level - 1];
    }
    return { root: tree.subarray(0, P.HASH), tree: tree };
  }
  function treeProof(tree, idx) {
    var flags = new Uint8Array(NUM_NODES), cnt = 0, i, j;
    for (i = 0; i < SUBROOTS; i++) {
      for (j = 0; j < CONS_LEAVES[i]; j++) {
        if (idx[cnt] === 0) flags[LEAF_START[i] + j] = 1;
        cnt++;
      }
    }
    var mtp = new Uint8Array(P.STORE * P.HASH), published = 0;
    var startNode = LEAF_START[0];
    for (var level = LOG2T; level > 0; level--) {
      for (var k = NPL[level] - 2; k >= 0; k -= 2) {
        var cur = startNode + k;
        var par = PARENT(cur) + (OFF[level - 1] >> 1);
        flags[par] = (flags[cur] === 1 || flags[SIBLING(cur)] === 1) ? 1 : 0;
        if (flags[cur] === 0 && flags[SIBLING(cur)] === 1) {
          if (published < P.STORE) mtp.set(tree.subarray(cur * P.HASH, (cur + 1) * P.HASH), published * P.HASH);
          published++;
        }
        if (flags[cur] === 1 && flags[SIBLING(cur)] === 0) {
          if (published < P.STORE) mtp.set(tree.subarray(SIBLING(cur) * P.HASH, (SIBLING(cur) + 1) * P.HASH), published * P.HASH);
          published++;
        }
      }
      startNode -= NPL[level - 1];
    }
    return mtp;
  }
  function recomputeRoot(cmt, mtp, idx) {
    var tree = new Uint8Array(NUM_NODES * P.HASH);
    var flags = new Uint8Array(NUM_NODES), cnt = 0, i, j;
    placeCmtOnLeaves(tree, cmt);
    for (i = 0; i < SUBROOTS; i++) {
      for (j = 0; j < CONS_LEAVES[i]; j++) {
        if (idx[cnt] === 0) flags[LEAF_START[i] + j] = 1;
        cnt++;
      }
    }
    var published = 0, startNode = LEAF_START[0];
    for (var level = LOG2T; level > 0; level--) {
      for (var k = NPL[level] - 2; k >= 0; k -= 2) {
        var cur = startNode + k;
        var par = PARENT(cur) + (OFF[level - 1] >> 1);
        if (flags[cur] === 0 && flags[SIBLING(cur)] === 0) continue;
        var inp = new Uint8Array(2 * P.HASH);
        if (flags[cur] === 1) inp.set(tree.subarray(cur * P.HASH, (cur + 1) * P.HASH), 0);
        else { if (published < P.STORE) inp.set(mtp.subarray(published * P.HASH, (published + 1) * P.HASH), 0); published++; }
        if (flags[SIBLING(cur)] === 1) inp.set(tree.subarray(SIBLING(cur) * P.HASH, (SIBLING(cur) + 1) * P.HASH), P.HASH);
        else { if (published < P.STORE) inp.set(mtp.subarray(published * P.HASH, (published + 1) * P.HASH), P.HASH); published++; }
        tree.set(hash(inp, HASH_DSC), par * P.HASH);
        flags[par] = 1;
      }
      startNode -= NPL[level - 1];
    }
    var ok = true;
    for (i = published * P.HASH; i < P.STORE * P.HASH; i++) if (mtp[i]) ok = false;
    return { root: tree.subarray(0, P.HASH), ok: ok };
  }

  /* ---------- 固定重量挑战 ---------- */
  function expandDigestToFixedWeight(digest) {
    var buf = csprng(digest, DSC_B, B_CW);
    var fw = new Uint8Array(P.T), i;
    for (i = 0; i < P.W; i++) fw[i] = 1;
    for (i = P.W; i < P.T; i++) fw[i] = 0;
    var sub = 0n;
    for (i = 0; i < 8; i++) sub |= BigInt(buf[i]) << BigInt(8 * i);
    var bitsIn = 64, pos = 8, remaining = buf.length - 8;
    var curr = 0;
    while (curr < P.T) {
      if (bitsIn <= 32 && remaining > 0) {
        var amt = remaining >= 4 ? 4 : remaining, rb = 0;
        for (i = 0; i < amt; i++) rb |= buf[pos + i] << (8 * i);
        pos += amt;
        sub |= (BigInt(rb >>> 0) << BigInt(bitsIn)) & MASK64;
        bitsIn += 8 * amt;
        remaining -= amt;
      }
      var bitsForPos = 32 - Math.clz32(P.T - 1 - curr);   /* BITS_TO_REPRESENT(T-1-curr) */
      var posMask = (1n << BigInt(bitsForPos)) - 1n;
      var cand = Number(sub & posMask);
      if (cand < P.T - curr) {
        var dest = curr + cand, tmp = fw[curr];
        fw[curr] = fw[dest];
        fw[dest] = tmp;
        curr++;
      }
      sub >>= BigInt(bitsForPos);
      bitsIn -= bitsForPos;
    }
    return fw;
  }

  /* ---------- 签名 ---------- */
  /* rng(n) 返回 n 字节随机（测试时注入确定性 splitmix64 以对齐官方 KAT） */
  function sign(sk, msg, rng) {
    if (sk.length !== P.SK) throw new Error('CROSS: sk 必须 32 字节');
    var d = expandSk(sk);
    var rootSeed = rng(P.SEED), salt = rng(P.SALT);
    var tree = genSeedTree(rootSeed, salt);
    var roundSeeds = seedLeaves(tree);

    var cmt0 = new Uint8Array(P.T * P.HASH), cmt1 = new Uint8Array(P.T * P.HASH);
    var eBarPrime = [], vBar = [], uPrime = [], i;
    var cmt0In = new Uint8Array(P.SYN + P.FZV + P.SALT);
    cmt0In.set(salt, P.SYN + P.FZV);

    for (i = 0; i < P.T; i++) {
      var csprngInput = cat(roundSeeds.subarray(i * P.SEED, (i + 1) * P.SEED), salt);
      var buf = csprng(csprngInput, CSPRNG_DSC + i + (2 * P.T - 1), B_FZ + B_FP);
      var ebp = api.fzVec(buf, 0);
      var vb = new Uint8Array(P.N), j;
      for (j = 0; j < P.N; j++) vb[j] = fzred1(d.eBar[j] + fzOpp(ebp[j]));
      var v = new Uint8Array(P.N);
      for (j = 0; j < P.N; j++) v[j] = RESTR[vb[j]];
      for (j = 0; j < P.N; j++) vb[j] = fzDzNorm(vb[j]);
      var up = api.fpVec(buf, B_FZ);
      var u = pointwise(v, up);
      var sp = dzNormSynd(fpVecByFpMat(u, d.Vtr));
      cmt0In.set(packFpSyn(sp), 0);
      cmt0In.set(packFzVec(vb), P.SYN);
      var dscHash = HASH_DSC + i + (2 * P.T - 1);
      cmt0.set(hash(cmt0In.subarray(0, P.SYN + P.FZV + P.SALT), dscHash), i * P.HASH);
      cmt1.set(hash(csprngInput, dscHash), i * P.HASH);
      eBarPrime.push(ebp); vBar.push(vb); uPrime.push(up);
    }

    var tr = treeRoot(cmt0);
    var dcc = new Uint8Array(2 * P.HASH);
    dcc.set(tr.root, 0);
    dcc.set(hash(cmt1, HASH_DSC), P.HASH);
    var digestCmt = hash(dcc, HASH_DSC);

    var dmcs = new Uint8Array(2 * P.HASH + P.SALT);
    dmcs.set(hash(msg, HASH_DSC), 0);
    dmcs.set(digestCmt, P.HASH);
    dmcs.set(salt, 2 * P.HASH);
    var digestChall1 = hash(dmcs, HASH_DSC);

    var chall1 = chall1Vec(csprng(digestChall1, DSC_CH1, B_CH1));

    var y = [], yi;
    for (i = 0; i < P.T; i++) {
      yi = new Uint8Array(P.N);
      scaled(yi, eBarPrime[i], chall1[i], uPrime[i]);
      y.push(dzNorm(yi));
    }
    var yd = new Uint8Array(P.T * P.FPV + P.HASH);
    for (i = 0; i < P.T; i++) yd.set(packFpVec(y[i]), i * P.FPV);
    yd.set(digestChall1, P.T * P.FPV);
    var digestChall2 = hash(yd, HASH_DSC);

    var chall2 = expandDigestToFixedWeight(digestChall2);
    var proof = treeProof(tr.tree, chall2);
    var path = seedPath(tree, chall2);

    var sig = new Uint8Array(P.SIG), o = 0, pub = 0;
    sig.set(salt, o); o += P.SALT;
    sig.set(digestCmt, o); o += P.HASH;
    sig.set(digestChall2, o); o += P.HASH;
    sig.set(path, o); o += P.STORE * P.SEED;
    sig.set(proof, o); o += P.STORE * P.HASH;
    var resp1 = new Uint8Array(TW * P.HASH), resp0 = new Uint8Array(TW * (P.FPV + P.FZV));
    for (i = 0; i < P.T; i++) {
      if (chall2[i] === 0) {
        resp0.set(packFpVec(y[i]), pub * (P.FPV + P.FZV));
        resp0.set(packFzVec(vBar[i]), pub * (P.FPV + P.FZV) + P.FPV);
        resp1.set(cmt1.subarray(i * P.HASH, (i + 1) * P.HASH), pub * P.HASH);
        pub++;
      }
    }
    sig.set(resp1, o); o += TW * P.HASH;
    sig.set(resp0, o); o += TW * (P.FPV + P.FZV);

    return { sig: sig, salt: salt, chall2: chall2, digestCmt: digestCmt, digestChall2: digestChall2, published: pub };
  }

  /* ---------- 验签 ---------- */
  function verify(pk, msg, sig) {
    if (pk.length !== P.PK) return false;
    if (sig.length !== P.SIG) return false;
    var Vtr = expandPk(pk.subarray(0, P.KPSEED));
    var sUn = unpackFpSyn(pk.subarray(P.KPSEED, P.KPSEED + P.SYN));
    var s = sUn.v, isPaddKeyOk = sUn.ok;

    var o = 0;
    var salt = sig.subarray(o, o + P.SALT); o += P.SALT;
    var digestCmt = sig.subarray(o, o + P.HASH); o += P.HASH;
    var digestChall2 = sig.subarray(o, o + P.HASH); o += P.HASH;
    var path = sig.subarray(o, o + P.STORE * P.SEED); o += P.STORE * P.SEED;
    var proof = sig.subarray(o, o + P.STORE * P.HASH); o += P.STORE * P.HASH;
    var resp1 = sig.subarray(o, o + TW * P.HASH); o += TW * P.HASH;
    var resp0 = sig.subarray(o, o + TW * (P.FPV + P.FZV)); o += TW * (P.FPV + P.FZV);

    var dmcs = new Uint8Array(2 * P.HASH + P.SALT);
    dmcs.set(hash(msg, HASH_DSC), 0);
    dmcs.set(digestCmt, P.HASH);
    dmcs.set(salt, 2 * P.HASH);
    var digestChall1 = hash(dmcs, HASH_DSC);
    var chall1 = chall1Vec(csprng(digestChall1, DSC_CH1, B_CH1));
    var chall2 = expandDigestToFixedWeight(digestChall2);

    var rb = rebuildTree(chall2, path, salt);
    var isStreeOk = rb.ok;
    var roundSeeds = seedLeaves(rb.tree);

    var cmt0 = new Uint8Array(P.T * P.HASH), cmt1 = new Uint8Array(P.T * P.HASH);
    var cmt0In = new Uint8Array(P.SYN + P.FZV + P.SALT);
    cmt0In.set(salt, P.SYN + P.FZV);
    var y = [], usedRsps = 0, isSigOk = true, isPackedOk = true, i, j;

    for (i = 0; i < P.T; i++) {
      var dscC = CSPRNG_DSC + i + (2 * P.T - 1);
      var dscH = HASH_DSC + i + (2 * P.T - 1);
      if (chall2[i] === 1) {
        var ci = cat(roundSeeds.subarray(i * P.SEED, (i + 1) * P.SEED), salt);
        cmt1.set(hash(ci, dscH), i * P.HASH);
        var buf = csprng(ci, dscC, B_FZ + B_FP);
        var ebp = fzVec(buf, 0);
        var up = api.fpVec(buf, B_FZ);
        var yi = new Uint8Array(P.N);
        scaled(yi, ebp, chall1[i], up);
        y.push(dzNorm(yi));
      } else {
        var yb = unpackFpVec(resp0.subarray(usedRsps * (P.FPV + P.FZV), usedRsps * (P.FPV + P.FZV) + P.FPV));
        isPackedOk = isPackedOk && yb.ok;
        var vbU = unpackFzVec(resp0.subarray(usedRsps * (P.FPV + P.FZV) + P.FPV, usedRsps * (P.FPV + P.FZV) + P.FPV + P.FZV));
        isPackedOk = isPackedOk && vbU.ok;
        var vb = vbU.v;
        cmt0In.set(resp0.subarray(usedRsps * (P.FPV + P.FZV) + P.FPV, usedRsps * (P.FPV + P.FZV) + P.FPV + P.FZV), P.SYN);
        for (j = 0; j < P.N; j++) if (vb[j] >= P.Z) { isSigOk = false; break; }
        cmt1.set(resp1.subarray(usedRsps * P.HASH, (usedRsps + 1) * P.HASH), i * P.HASH);
        usedRsps++;
        var v = new Uint8Array(P.N);
        for (j = 0; j < P.N; j++) v[j] = RESTR[vb[j]];
        var yp = pointwise(v, yb.v);
        var ypH = dzNormSynd(fpVecByFpMat(yp, Vtr));
        var sp = dzNormSynd(syndMinusScaled(ypH, chall1[i], s));
        cmt0In.set(packFpSyn(sp), 0);
        cmt0.set(hash(cmt0In, dscH), i * P.HASH);
        y.push(yb.v);
      }
    }

    var dcc = new Uint8Array(2 * P.HASH);
    var rr = recomputeRoot(cmt0, proof, chall2);
    dcc.set(rr.root, 0);
    dcc.set(hash(cmt1, HASH_DSC), P.HASH);
    var dcPrime = hash(dcc, HASH_DSC);

    var yd = new Uint8Array(P.T * P.FPV + P.HASH);
    for (i = 0; i < P.T; i++) yd.set(packFpVec(y[i]), i * P.FPV);
    yd.set(digestChall1, P.T * P.FPV);
    var dc2Prime = hash(yd, HASH_DSC);

    var matchCmt = true, matchC2 = true;
    for (i = 0; i < P.HASH; i++) {
      if (dcPrime[i] !== digestCmt[i]) matchCmt = false;
      if (dc2Prime[i] !== digestChall2[i]) matchC2 = false;
    }
    return !!(isSigOk && matchCmt && matchC2 && rr.ok && isStreeOk && isPaddKeyOk && isPackedOk);
  }

  root.CROSS = api;
  Object.assign(api, {
    P: P, NK: NK, TW: TW,
    RESTR: RESTR,
    keygen: keygen, sign: sign, verify: verify,
    expandSk: expandSk, expandPk: expandPk,
    packFpSyn: packFpSyn, packFpVec: packFpVec, packFzVec: packFzVec,
    unpackFpSyn: unpackFpSyn, unpackFpVec: unpackFpVec, unpackFzVec: unpackFzVec,
    genSeedTree: genSeedTree, seedLeaves: seedLeaves, seedPath: seedPath, rebuildTree: rebuildTree,
    treeRoot: treeRoot, treeProof: treeProof, recomputeRoot: recomputeRoot,
    expandDigestToFixedWeight: expandDigestToFixedWeight,
    chall1Vec: chall1Vec, fpVec: fpVec, fzVec: fzVec, fpMat: fpMat,
    csprng: csprng, hash: hash, shake: shake, cat: cat,
    hex: hex, unhex: unhex
  });
})(typeof window !== 'undefined' ? window : global);
