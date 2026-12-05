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
/* UOV（Unbalanced Oil and Vinegar）—— 多变量二次型签名（NIST PQC 附加签名算法）
 * 参数集 uov-Ip：GF(256)，n = 119 = v(74) + o(45)，签名 135 字节，
 *   公钥 321,300 字节，私钥 278,087 字节，salt 16 字节，sk_seed 32 字节。
 *
 * 结构（与官方 pqov 参考实现一致，全部索引约定已用真实 KAT 逐点验证）：
 *   中心映射 F^(l)(x_v, x_o)
 *     = Σ_{i≤j<v} P1[i][j][l]·x_i·x_j  +  Σ_{i<v, k<o} S[i][k][l]·x_i·x_o[k]
 *   （注意 UOV 的油-油项系数恒为 0，这正是「给定 vinegar 后对 oil 线性」的由来）
 *   公钥 P = F ∘ T，其中 T(w) = (w_v + O·w_o, w_o)，Omat[j][k] = Ob[k·v + j]
 *
 * 全部对照数据由官方 C 参考实现（pqov, PROJ=ref, _OV256_119_45, _OV_CLASSIC）
 * 用确定性 salt 实跑产出，见 Json/uov_kat.json 与 testscript/t_uov.js。
 *
 * 三个极易写错、且写错了不报错的点（均已写入断言）：
 *   1. P3 的对角项是 R[k][k] 本身，非对角才是 R[k][k'] ⊕ R[k'][k]；
 *      统一写成对称化会把对角清成 0，验签静默失败。
 *   2. 公钥的 vinegar-oil 段就是原始 P2（未经 O 变换），P1 段同理；
 *      只有 oil-oil 段 P3 需要计算。
 *   3. 线性系统矩阵 mat_l1 送进高斯消元时是【列主序】A[l][k] = Σ_i v_i·S[i][k][l]，
 *      行号 l 是方程、列号 k 是 oil 变量——弄反了不报错，只是签名永远验不过。
 */
(function (root) {
  'use strict';

  var P = {
    LABEL: 'uov-Ip',
    GF: 256, N: 119, V: 74, O: 45,
    SALT: 16, SKSEED: 32,
    SIG: 135,
    PK: 321300, SK: 278087,
    P1B: 124875, P2B: 149850, P3B: 46575,
    OB: 3330,
    MAX_ATTEMPT: 256
  };
  P.TRIV = P.V * (P.V + 1) / 2;      // 2775
  P.TRIO = P.O * (P.O + 1) / 2;      // 1035

  /* ---------- GF(256)：本原多项式 0x11b（AES 域） ---------- */
  var EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  (function () {
    var x = 1, i;
    for (i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x ^= (x << 1) ^ ((x & 0x80) ? 0x1b : 0); x &= 0xff; }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  function gmul(a, b) { return (a && b) ? EXP[LOG[a] + LOG[b]] : 0; }
  function ginv(a) { return a ? EXP[255 - LOG[a]] : 0; }

  /* MULC[c·256 + a] = a·c —— 用 64KB 表把内层的乘法降成一次查表 */
  var MULC = new Uint8Array(65536);
  (function () {
    for (var c = 0; c < 256; c++) { var b = c << 8; for (var a = 0; a < 256; a++) MULC[b + a] = gmul(a, c); }
  })();

  /* ---------- 上三角索引 ---------- */
  var TRIV_OFF = new Uint32Array(P.V), TRIO_OFF = new Uint32Array(P.O);
  (function () {
    var off = 0, i;
    for (i = 0; i < P.V; i++) { TRIV_OFF[i] = off; off += P.V - i; }
    off = 0;
    for (i = 0; i < P.O; i++) { TRIO_OFF[i] = off; off += P.O - i; }
  })();
  function idxV(i, j) { return i <= j ? (TRIV_OFF[i] + j - i) : (TRIV_OFF[j] + i - j); }
  function idxO(i, j) { return i <= j ? (TRIO_OFF[i] + j - i) : (TRIO_OFF[j] + i - j); }
  /* 公钥统一索引：先 vinegar-vinegar，再 vinegar-oil，再 oil-oil */
  function idxPK(i, j) {
    if (i > j) { var t = i; i = j; j = t; }
    if (j < P.V) return TRIV_OFF[i] + (j - i);
    if (i < P.V) return P.TRIV + i * P.O + (j - P.V);
    return P.TRIV + P.V * P.O + (TRIO_OFF[i - P.V] + (j - i));
  }

  /* ---------- 外部依赖（懒加载） ---------- */
  function shake(inp, n) {
    if (typeof shake256Digest !== 'function') throw new Error('UOV: shake256Digest 不可用');
    return shake256Digest(inp, n);
  }
  function cat() {
    var parts = [], total = 0, i;
    for (i = 0; i < arguments.length; i++) { parts.push(arguments[i]); total += arguments[i].length; }
    var out = new Uint8Array(total), off = 0;
    for (i = 0; i < parts.length; i++) { out.set(parts[i], off); off += parts[i].length; }
    return out;
  }
  var _aes = { key: null, fn: null };
  function aesBlock(keyBytes) {
    if (typeof ALGOS === 'undefined') throw new Error('UOV: ALGOS 不可用');
    var k = Array.prototype.slice.call(keyBytes).join(',');
    if (_aes.key === k && _aes.fn) return _aes.fn;
    var fn = null;
    for (var i = 0; i < ALGOS.length; i++) {
      if (ALGOS[i].id === 'aes128' && typeof ALGOS[i].makeBlockFn === 'function') {
        fn = ALGOS[i].makeBlockFn(keyBytes).enc; break;
      }
    }
    if (!fn) throw new Error('UOV: 找不到 aes128 的 makeBlockFn');
    _aes.key = k; _aes.fn = fn;
    return fn;
  }
  /* AES128-CTR：nonce 全零 16 字节，计数器以大端加在末 4 字节（pqov 默认后端语义） */
  function aesCtr(keyBytes, outLen) {
    var enc = aesBlock(keyBytes), out = new Uint8Array(outLen);
    var blk = new Uint8Array(16), i, n = 0;
    for (i = 0; i < outLen; i += 16) {
      blk[12] = (n >>> 24) & 0xff; blk[13] = (n >>> 16) & 0xff;
      blk[14] = (n >>> 8) & 0xff; blk[15] = n & 0xff;
      var c = enc(blk), take = Math.min(16, outLen - i);
      for (var j = 0; j < take; j++) out[i + j] = c[j];
      n++;
    }
    return out;
  }

  /* 反向验证钩子：仅供 testscript/t_uov.js 注入缺陷，正常路径恒为 false。
   * 没有这些钩子，「P3 对角被对称化」这类错误只能等端到端 KAT 失败才发现，
   * 而且届时只知道「不对」、不知道错在哪一步。 */
  var hooks = { p3DiagSym: false, matNoTranspose: false, pkP2asS: false, skipP1O: false };

  /* ---------- 密钥生成 ---------- */
  function keygen(skSeed) {
    if (skSeed.length !== P.SKSEED) throw new Error('sk_seed 必须 ' + P.SKSEED + ' 字节');
    var buf = shake(skSeed, 16 + P.OB);
    var pkSeed = buf.subarray(0, 16), Ob = buf.subarray(16);

    var ks = aesCtr(pkSeed, P.P1B + P.P2B);
    var P1 = ks.subarray(0, P.P1B), P2 = ks.subarray(P.P1B);

    /* S' = P2 + P1·O（仅上三角 j ≥ i） */
    var Sp = new Uint8Array(P2);
    var V = P.V, O = P.O, i, j, k, l;
    if (hooks.skipP1O) { /* 注入：认为中心映射的 vinegar-oil 项就是原始 P2 */ }
    else for (i = 0; i < V; i++) {
      for (j = i; j < V; j++) {
        var p1o = idxV(i, j) * O;
        for (k = 0; k < O; k++) {
          var c = Ob[k * V + j];
          if (!c) continue;
          var mc = c << 8, base = (i * O + k) * O;
          for (l = 0; l < O; l++) Sp[base + l] ^= MULC[mc + P1[p1o + l]];
        }
      }
    }

    /* P3：R[k][k'][l] = Σ_i Omat[i][k]·S'[i][k'][l]，对角取 R[k][k]，非对角取 R[k][k']⊕R[k'][k] */
    var Rall = new Uint8Array(O * O * O);
    for (k = 0; k < O; k++) {
      for (var kp = 0; kp < O; kp++) {
        var acc = new Uint8Array(O);
        for (i = 0; i < V; i++) {
          var c2 = Ob[k * V + i];
          if (!c2) continue;
          var mc2 = c2 << 8, sb = (i * O + kp) * O;
          for (l = 0; l < O; l++) acc[l] ^= MULC[mc2 + Sp[sb + l]];
        }
        Rall.set(acc, (k * O + kp) * O);
      }
    }
    var P3 = new Uint8Array(P.P3B);
    for (k = 0; k < O; k++) {
      for (var kp2 = k; kp2 < O; kp2++) {
        var off = idxO(k, kp2) * O, a1 = (k * O + kp2) * O, a2 = (kp2 * O + k) * O;
        for (l = 0; l < O; l++) {
          var v = Rall[a1 + l];
          if (kp2 > k || hooks.p3DiagSym) v ^= Rall[a2 + l];
          P3[off + l] = v;
        }
      }
    }

    /* S = S' + P1ᵀ·O（下三角，【含对角】——两个三角各含一次对角，
     * 在特征 2 下相加抵消，正好还原成 Σ_{j≠i}。写成 j < i 会留下一次
     * 对角项：不报错、P3 与公钥依旧全对，只有签名永远错） */
    var S = new Uint8Array(Sp);
    for (i = 0; i < V; i++) {
      for (j = 0; j <= i; j++) {
        var p1o2 = idxV(j, i) * O;
        for (k = 0; k < O; k++) {
          var c3 = Ob[k * V + j];
          if (!c3) continue;
          var mc3 = c3 << 8, base2 = (i * O + k) * O;
          for (l = 0; l < O; l++) S[base2 + l] ^= MULC[mc3 + P1[p1o2 + l]];
        }
      }
    }

    var pk = new Uint8Array(P.PK);
    pk.set(P1, 0); pk.set(hooks.pkP2asS ? S : P2, P.P1B); pk.set(P3, P.P1B + P.P2B);
    var sk = new Uint8Array(P.SK);
    sk.set(skSeed, 0); sk.set(Ob, P.SKSEED); sk.set(P1, P.SKSEED + P.OB);
    sk.set(S, P.SKSEED + P.OB + P.P1B);
    return { pk: pk, sk: sk, pkSeed: pkSeed };
  }

  /* ---------- 私钥解码 ---------- */
  function skDecode(sk) {
    return {
      skSeed: sk.subarray(0, P.SKSEED),
      Ob: sk.subarray(P.SKSEED, P.SKSEED + P.OB),
      P1: sk.subarray(P.SKSEED + P.OB, P.SKSEED + P.OB + P.P1B),
      S: sk.subarray(P.SKSEED + P.OB + P.P1B)
    };
  }

  /* ---------- GF(256) 线性系统：行阶梯化 + 回代（复刻 pqov ref 实现） ---------- */
  function gaussElim(mat, constant, len) {
    var r8 = 1, i, j, c;
    for (i = 0; i < len; i++) {
      var ai = i * len;
      /* 主元为 0：依次把下面的行加进来，一旦非零就停 */
      for (j = i + 1; j < len; j++) {
        if (mat[ai + i] === 0) {
          var aj = j * len;
          for (c = i; c < len; c++) mat[ai + c] ^= mat[aj + c];
          constant[i] ^= constant[j];
        }
      }
      if (mat[ai + i] === 0) { r8 = 0; continue; }
      var piv = ginv(mat[ai + i]);
      if (piv !== 1) {
        for (c = i; c < len; c++) mat[ai + c] = gmul(mat[ai + c], piv);
        constant[i] = gmul(constant[i], piv);
      }
      for (j = i + 1; j < len; j++) {
        var aj2 = j * len, f = mat[aj2 + i];
        if (!f) continue;
        for (c = i; c < len; c++) mat[aj2 + c] ^= gmul(mat[ai + c], f);
        constant[j] ^= gmul(constant[i], f);
      }
    }
    return r8;
  }
  function backSubstitute(constant, mat, len) {
    var temp = new Uint8Array(constant), i, j;
    for (i = len - 1; i > 0; i--) {
      var ti = temp[i];
      if (!ti) continue;
      for (j = 0; j < i; j++) temp[j] ^= gmul(mat[j * len + i], ti);
    }
    return temp;
  }

  /* ---------- 中心映射 P1 段求值：r[l] = Σ_{i≤j} P1[i][j][l]·v_i·v_j ---------- */
  function evalP1(P1, v) {
    var out = new Uint8Array(P.O), i, j, l;
    for (i = 0; i < P.V; i++) {
      for (j = i; j < P.V; j++) {
        var p = gmul(v[i], v[j]);
        if (!p) continue;
        var mc = p << 8, off = idxV(i, j) * P.O;
        for (l = 0; l < P.O; l++) out[l] ^= MULC[mc + P1[off + l]];
      }
    }
    return out;
  }

  /* ---------- 签名 ---------- */
  function sign(sk, msg, salt) {
    var d = skDecode(sk);
    var y = shake(cat(msg, salt), P.O);
    var V = P.V, O = P.O, nAttempt = 0, i, k, l;
    var w = null, tries = 0, ctrUsed = -1;
    while (P.MAX_ATTEMPT > nAttempt) {
      var ctr = nAttempt & 0xff;
      nAttempt++; tries++;
      var vinegar = shake(cat(msg, salt, d.skSeed, new Uint8Array([ctr])), V);

      /* 线性系统：A[l][k] = Σ_i v_i·S[i][k][l]（行主序直接构造） */
      var mat = new Uint8Array(O * O);
      for (i = 0; i < V; i++) {
        var vi = vinegar[i];
        if (!vi) continue;
        var mc = vi << 8, sb = i * O * O;
        for (k = 0; k < O; k++) {
          var base = sb + k * O, rb = k * O;
          for (l = 0; l < O; l++) mat[rb + l] ^= MULC[mc + d.S[base + l]];
        }
      }
      /* 注意：官方送进高斯消元的是列主序 A[row=l][col=k] = mat[k·O+l]，
       * 这里按同样含义直接写行主序，等价且省一次转置。 */
      var A = new Uint8Array(O * O);
      if (hooks.matNoTranspose) A.set(mat);
      else for (k = 0; k < O; k++) for (l = 0; l < O; l++) A[l * O + k] = mat[k * O + l];

      var r = evalP1(d.P1, vinegar);
      for (l = 0; l < O; l++) r[l] ^= y[l];

      if (!gaussElim(A, r, O)) continue;
      var xo = backSubstitute(r, A, O);

      /* w = (vinegar + O·x_o) ‖ x_o */
      w = new Uint8Array(P.N);
      w.set(vinegar, 0); w.set(xo, V);
      for (i = 0; i < V; i++) {
        var acc = 0;
        for (k = 0; k < O; k++) {
          var c = d.Ob[k * V + i];
          if (c) acc ^= MULC[(c << 8) + xo[k]];
        }
        w[i] ^= acc;
      }
      ctrUsed = ctr;
      break;
    }
    if (!w) throw new Error('UOV 签名失败：' + P.MAX_ATTEMPT + ' 次尝试均未得到非奇异系统（概率极低）');
    var sig = new Uint8Array(P.SIG);
    sig.set(w, 0); sig.set(salt, P.N);
    return { sig: sig, tries: tries, ctr: ctrUsed, salt: salt };
  }

  /* ---------- 验签 ---------- */
  function publicmap(pk, w) {
    var out = new Uint8Array(P.O), i, j, l;
    for (i = 0; i < P.N; i++) {
      for (j = i; j < P.N; j++) {
        var p = gmul(w[i], w[j]);
        if (!p) continue;
        var mc = p << 8, off = idxPK(i, j) * P.O;
        for (l = 0; l < P.O; l++) out[l] ^= MULC[mc + pk[off + l]];
      }
    }
    return out;
  }
  function verify(pk, msg, sig) {
    if (sig.length !== P.SIG) return false;
    var salt = sig.subarray(P.N, P.N + P.SALT);
    var d = publicmap(pk, sig.subarray(0, P.N));
    var correct = shake(cat(msg, salt), P.O);
    var cc = 0, i;
    for (i = 0; i < P.O; i++) cc |= (d[i] ^ correct[i]);
    return cc === 0;
  }

  root.UOV = {
    P: P,
    gmul: gmul, ginv: ginv, MULC: MULC,
    idxV: idxV, idxO: idxO, idxPK: idxPK,
    keygen: keygen, skDecode: skDecode, sign: sign, verify: verify,
    publicmap: publicmap, evalP1: evalP1,
    gaussElim: gaussElim, backSubstitute: backSubstitute,
    aesCtr: aesCtr,
    _hooks: hooks
  };
})(typeof window !== 'undefined' ? window : global);
