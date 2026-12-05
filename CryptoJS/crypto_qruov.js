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
/* QR-UOV —— 商环 UOV（Quotient Ring Unbalanced Oil and Vinegar）
 * 参数集 qruov1q127L3v156m54：GF(127)，v=156、m=54、L=3，n=210、N=70、V=52、M=18。
 *   pk 24256 字节（16 字节 seed_pk + 位打包 P3），sk 32 字节（seed_sk‖seed_pk），
 *   签名 200 字节（16 字节 salt + 位打包 s[70]）。
 *
 * 与 UOV 的区别：不再把变量分成 vinegar/oil 两块标量，而是把 n 个变量看成
 * F_q[X]/(f) 上的 N = n/L 个「块变量」，f(X) = X^3 - X - 1（fc=1, fe=1, fc0=1）。
 * 公钥是 m 个块矩阵 P3[i]（oil-oil 部分），私钥是块矩阵 Sd（V×M）。
 *
 * 对照数据：官方 qruov/round2 ref 实跑产出的 16 组 NIST KAT，见 Json/qruov_kat.json。
 *   KAT 只暴露 pk/sk/sm，内部任一模块写错都只表现为「签名不符」而无法定位，
 *   因此另有逐阶段中间值（Sd / y / c / eqn / mu / salt / msg_hash / b / oil_u），
 *   由 dump_qruov.c 从官方源码导出。
 *
 * 五个极易写错、且写错不报错的点（均已写入断言）：
 *   1. Fq^L 约简是 X^3 = X + 1（fc0 落 T[i-3]、fc 落 T[i-3+fe]）。写成 X^3 = 1
 *      全部系数静默偏移，只有逐字节比对才暴露。
 *   2. QRUOV_perm = [0,2,1]（fe=1）。eqn 取的是 perm(k) 号系数，不是 k。
 *   3. RejSamp 的 aux 区从 dst[length] 起，且掩码 127 覆盖全部 tau 个字节——
 *      只掩前 length 个会让 aux 里的 127 被当成合法值。
 *   4. Expand_pk 的索引是 2*i（Pi1）与 2*i+1（Pi2），IV 是大端 64 位放在前 8 字节。
 *   5. PRG2（salt）是连续的 AES-128-CTR 流，每次 yield 16 字节后计数器继续走，
 *      不能每次重新 init。
 */
(function (root) {
  'use strict';

  var P = {
    LABEL: 'qruov1q127L3v156m54',
    q: 127, v: 156, m: 54, L: 3, fc: 1, fe: 1, fc0: 1
  };
  P.n = P.v + P.m;            // 210
  P.N = P.n / P.L;            // 70
  P.V = P.v / P.L;            // 52
  P.M = P.m / P.L;            // 18
  P.SEED = 16;                // cat1
  P.MU = 64;
  P.tau1 = 4267;              // n1 = L*V*(V+1)/2 = 4134
  P.tau2 = 2916;              // n2 = L*V*M      = 2808
  P.tau3 = 192;               // n3 = L*V        = 156
  P.tau4 = 82;                // n4 = L*M        = 54
  P.N1 = P.L * P.V * (P.V + 1) / 2;   // 4134
  P.N2 = P.L * P.V * P.M;             // 2808
  P.N3 = P.L * P.V;                   // 156
  P.N4 = P.L * P.M;                   // 54
  P.PK = P.SEED + Math.ceil(P.m * P.M * (P.M + 1) / 2 * P.L * 7 / 8); // 24256
  P.SK = 2 * P.SEED;                  // 32
  P.SIG = P.SEED + Math.ceil(P.N * P.L * 7 / 8);                      // 200

  /* 内部一律经 _I.* 调用，便于反向验证注入（直接调局部闭包会静默失效）。 */
  var _I = {};

  /* ---------------- GF(127) ---------------- */
  var INV = new Uint8Array(P.q);
  function initFq() {
    for (var x = 1; x < P.q; x++) {
      var a = x, r = 1, e = P.q - 2;
      while (e) { if (e & 1) r = (r * a) % P.q; a = (a * a) % P.q; e >>= 1; }
      INV[x] = r;
    }
  }
  function fqAdd(a, b) { var t = a + b; return t >= P.q ? t % P.q : t; }
  function fqSub(a, b) { var t = (a - b) % P.q; return t < 0 ? t + P.q : t; }
  function fqMul(a, b) { return (a * b) % P.q; }
  function fqInv(a) { return INV[a]; }

  /* perm(i) = (i <= fe-1) ? (fe-1-i) : (L+fe-1-i)，fe=1 → [0,2,1] */
  function perm(i) { return i <= P.fe - 1 ? (P.fe - 1 - i) : (P.L + P.fe - 1 - i); }

  /* ---------------- F_q^L = F_q[X]/(X^L - fc*X^fe - fc0) ---------------- */
  /* T[i+j] += a[i]*b[j]；再从高位往低位约简：T[i-L] += fc0*T[i]，T[i-L+fe] += fc*T[i] */
  function fqlMul(a, ao, b, bo, out, oo) {
    var T = [0, 0, 0, 0, 0], i, j;
    for (i = 0; i < P.L; i++)
      for (j = 0; j < P.L; j++) T[i + j] += a[ao + i] * b[bo + j];
    for (i = 2 * P.L - 2; i >= P.L; i--) {
      T[i - P.L] += P.fc0 * T[i];
      T[i - P.L + P.fe] += P.fc * T[i];
    }
    for (i = 0; i < P.L; i++) out[oo + i] = T[i] % P.q;
  }

  /* VECTOR_V_dot_VECTOR_V / VECTOR_M_dot_VECTOR_M：
     两个「块向量」做 Fq^L 内积，len 是块数（V 或 M） */
  function blockDot(A, ao, B, bo, len, out, oo) {
    var T = [0, 0, 0, 0, 0], i, j, p, s;
    for (i = 0; i < P.L; i++)
      for (j = 0; j < P.L; j++) {
        s = 0;
        for (p = 0; p < len; p++) s += A[ao + i * len + p] * B[bo + j * len + p];
        T[i + j] += s;
      }
    for (i = 2 * P.L - 2; i >= P.L; i--) {
      T[i - P.L] += P.fc0 * T[i];
      T[i - P.L + P.fe] += P.fc * T[i];
    }
    for (i = 0; i < P.L; i++) out[oo + i] = T[i] % P.q;
  }

  /* ---------------- 外部原语 ---------------- */
  function shake256(inp, n) {
    if (typeof shake256Digest !== 'function') throw new Error('QR-UOV: shake256Digest 不可用');
    return shake256Digest(inp, n);
  }
  function aesCtr(key, iv, len) {
    if (typeof aesMakeBlockFn !== 'function') throw new Error('QR-UOV: aesMakeBlockFn 不可用');
    var f = aesMakeBlockFn(key), out = new Uint8Array(len);
    var ctr = iv ? new Uint8Array(iv) : new Uint8Array(16);
    for (var off = 0; off < len; off += 16) {
      var ks = f.enc(ctr);
      for (var j = 0; j < 16 && off + j < len; j++) out[off + j] = ks[j];
      for (var i = 15; i >= 0; i--) { var t = ctr[i] + 1; ctr[i] = t & 0xff; if (t < 256) break; }
    }
    return out;
  }

  /* ---------------- 拒绝采样 ---------------- */
  /* RejSamp(length, tau, dst)：
   *   (1) dst[0..tau) 全部 &= q
   *   (2) aux = dst+length，跳过 q；对 dst[0..length) 中等于 q 的位置用 aux 补 */
  function rejSamp(dst, length, tau) {
    var i;
    for (i = 0; i < tau; i++) dst[i] &= P.q;   // 127 == 0x7f
    var aux = length;
    while (aux < tau && dst[aux] === P.q) aux++;
    for (i = 0; i < length; i++) {
      if (dst[i] === P.q) {
        dst[i] = dst[aux]; aux++;
        while (aux < tau && dst[aux] === P.q) aux++;
      }
    }
    return dst;
  }
  /* RejSampPRG：AES-128-CTR，key = seed，IV = 大端 64 位 index ‖ 8 字节 0 */
  function rejSampPRG(seed, index, length, tau) {
    var iv = new Uint8Array(16), t = index;
    for (var i = 7; i >= 0; i--) { iv[i] = t & 0xff; t = Math.floor(t / 256); }
    var ks = aesCtr(seed, iv, tau);
    _I.rejSamp(ks, length, tau);
    return ks;
  }

  /* ---------------- 矩阵布局 ----------------
     MATRIX_VxM : (i,k,j) = (i*L+k)*M + j         size V*L*M
     MATRIX_MxV : (j,k,i) = (j*L+k)*V + i         size M*L*V
     MATRIX_VxV : (i,k,j) = (i*L+k)*V + j         size V*L*V
     MATRIX_MxM : (j,k,c) = (j*L+k)*M + c         size M*L*M   （P3[i] 的布局）
     VECTOR_V   : (k,i)   = k*V + i
     VECTOR_M   : (k,j)   = k*M + j                                            */
  function newVxM() { return new Uint8Array(P.V * P.L * P.M); }
  function newMxV() { return new Uint8Array(P.M * P.L * P.V); }
  function newVxV() { return new Uint8Array(P.V * P.L * P.V); }
  function newMxM() { return new Uint8Array(P.M * P.L * P.M); }

  function transposeVxM(A, C) {
    for (var i = 0; i < P.V; i++)
      for (var k = 0; k < P.L; k++)
        for (var j = 0; j < P.M; j++) C[(j * P.L + k) * P.V + i] = A[(i * P.L + k) * P.M + j];
    return C;
  }

  /* ExpandMatrixVxM：src[(i*M+j)*L + k] → A[(i*L+k)*M + j] */
  function expandMatrixVxM(src) {
    var A = newVxM(), s = 0;
    for (var i = 0; i < P.V; i++)
      for (var j = 0; j < P.M; j++)
        for (var k = 0; k < P.L; k++) A[(i * P.L + k) * P.M + j] = src[s++];
    return A;
  }
  /* ExpandSymmetricMatrixVxV：上三角（j>=i）顺序读取，下三角镜像 */
  function expandSymVxV(src) {
    var A = newVxV(), s = 0;
    for (var i = 0; i < P.V; i++)
      for (var j = 0; j < P.V; j++)
        for (var k = 0; k < P.L; k++)
          A[(i * P.L + k) * P.V + j] = j < i ? A[(j * P.L + k) * P.V + i] : src[s++];
    return A;
  }
  /* ExpandVectorV：src[i*L+k] → A[k*V+i] */
  function expandVectorV(src) {
    var A = new Uint8Array(P.L * P.V), s = 0;
    for (var i = 0; i < P.V; i++)
      for (var k = 0; k < P.L; k++) A[k * P.V + i] = src[s++];
    return A;
  }

  function expandSk(seedSk) {
    var r = _I.rejSampPRG(seedSk, 0, P.N2, P.tau2);
    var Sd = _I.expandMatrixVxM(r);
    var SdT = _I.transposeVxM(Sd, newMxV());
    return { Sd: Sd, SdT: SdT, raw: r.subarray(0, P.N2) };
  }
  function expandPk(seedPk, index) {
    var r1 = _I.rejSampPRG(seedPk, 2 * index, P.N1, P.tau1);
    var r2 = _I.rejSampPRG(seedPk, 2 * index + 1, P.N2, P.tau2);
    return { Pi1: _I.expandSymVxV(r1), Pi2: _I.expandMatrixVxM(r2) };
  }
  function expandY(seedY) {
    var r = _I.rejSampPRG(seedY, 0, P.N3, P.tau3);
    return { y: _I.expandVectorV(r), raw: r.subarray(0, P.N3) };
  }
  function expandSol(seedSol) {
    var r = _I.rejSampPRG(seedSol, 0, P.N4, P.tau4);
    return r.subarray(0, P.N4);
  }

  /* ---------------- 块矩阵运算 ---------------- */
  /* VECTOR_V_MUL_SYMMETRIC_MATRIX_VxV(A:VECTOR_V, B:MATRIX_VxV) → C:VECTOR_V */
  function vecV_mul_symVxV(A, ao, B, bo, C, co) {
    var t = new Uint8Array(P.L);
    for (var i = 0; i < P.V; i++) {
      _I.blockDot(A, ao, B, bo + i * P.L * P.V, P.V, t, 0);
      for (var k = 0; k < P.L; k++) C[co + k * P.V + i] = t[k];
    }
  }
  /* VECTOR_V_MUL_MATRIX_VxM(A:VECTOR_V, B:MATRIX_VxM) → C:VECTOR_M（内部转置 B） */
  function vecV_mul_VxM(A, ao, B, bo, C, co) {
    var BT = newMxV();
    for (var i = 0; i < P.V; i++)
      for (var k = 0; k < P.L; k++)
        for (var j = 0; j < P.M; j++) BT[(j * P.L + k) * P.V + i] = B[bo + (i * P.L + k) * P.M + j];
    var t = new Uint8Array(P.L);
    for (var j2 = 0; j2 < P.M; j2++) {
      _I.blockDot(A, ao, BT, j2 * P.L * P.V, P.V, t, 0);
      for (var k2 = 0; k2 < P.L; k2++) C[co + k2 * P.M + j2] = t[k2];
    }
  }
  function matMxV_mul_symVxV(A, B, C) {   // A:MATRIX_MxV, B:MATRIX_VxV → C:MATRIX_MxV
    for (var i = 0; i < P.M; i++) _I.vecV_mul_symVxV(A, i * P.L * P.V, B, 0, C, i * P.L * P.V);
  }
  function matMul_MxV_VxM(A, B, C) {      // A:MATRIX_MxV, B:MATRIX_VxM → C:MATRIX_MxM
    /* C 内部先转置一次再逐行做点积（与官方 VECTOR_V_MUL_MATRIX_VxM 等价，
       只是把转置提到循环外——结果逐字节相同，省掉 M-1 次重复转置） */
    var BT = newMxV();
    for (var a = 0; a < P.V; a++)
      for (var k = 0; k < P.L; k++)
        for (var j = 0; j < P.M; j++) BT[(j * P.L + k) * P.V + a] = B[(a * P.L + k) * P.M + j];
    var t = new Uint8Array(P.L);
    for (var i = 0; i < P.M; i++) {
      for (var j2 = 0; j2 < P.M; j2++) {
        _I.blockDot(A, i * P.L * P.V, BT, j2 * P.L * P.V, P.V, t, 0);
        for (var k2 = 0; k2 < P.L; k2++) C[(i * P.L + k2) * P.M + j2] = t[k2];
      }
    }
  }
  function matMulAdd_MxV_VxM(A, B, C) {   // C += A*B
    var T = newMxM();
    _I.matMul_MxV_VxM(A, B, T);
    for (var i = 0; i < T.length; i++) C[i] = fqAdd(C[i], T[i]);
  }
  function matSub_MxV(A, B, C) {          // C = A - B，逐元素
    for (var i = 0; i < C.length; i++) C[i] = fqSub(A[i], B[i]);
  }
  function vecM_sub(A, B, C) { for (var i = 0; i < C.length; i++) C[i] = fqSub(A[i], B[i]); }

  /* ---------------- 位打包 ---------------- */
  function storeBits(pool, poolBits, x, numBits) {
    var shift = poolBits.b & 7, index = poolBits.b >> 3;
    var mask = (1 << numBits) - 1;
    x &= mask; x <<= shift;
    var x0 = x & 0xFF;
    if (shift === 0) pool[index] = x0; else pool[index] |= x0;
    if (shift + numBits > 8) pool[index + 1] = (x >> 8);
    poolBits.b += numBits;
  }
  function restoreBits(pool, poolBits, numBits) {
    var shift = poolBits.b & 7, index = poolBits.b >> 3;
    var mask = (1 << numBits) - 1;
    var x = pool[index] | (((shift + numBits > 8) ? pool[index + 1] : 0) << 8);
    x >>= shift; x &= mask;
    poolBits.b += numBits;
    return x;
  }
  function storeFq(pool, pb, x) { storeBits(pool, pb, x, 7); }
  function restoreFq(pool, pb) { return restoreBits(pool, pb, 7); }

  function storeP3(P3, pool, pb) {
    for (var i = 0; i < P.m; i++)
      for (var j = 0; j < P.M; j++)
        for (var k = 0; k < P.M; k++) {
          if (k < j) continue;
          for (var n = 0; n < P.L; n++) storeFq(pool, pb, P3[((i * P.M + j) * P.L + n) * P.M + k]);
        }
  }
  function restoreP3(pool, pb, P3) {
    for (var i = 0; i < P.m; i++)
      for (var j = 0; j < P.M; j++)
        for (var k = 0; k < P.M; k++) {
          if (k < j) {
            for (var n = 0; n < P.L; n++) P3[((i * P.M + j) * P.L + n) * P.M + k] = P3[((i * P.M + k) * P.L + n) * P.M + j];
          } else {
            for (var n2 = 0; n2 < P.L; n2++) P3[((i * P.M + j) * P.L + n2) * P.M + k] = restoreFq(pool, pb);
          }
        }
  }

  /* ---------------- 线性代数（与官方 LU_decompose / consistent / sample_a_solution 逐行对应） ---------------- */
  function luDecompose(A) {   // A: Uint8Array(m*m)，原地破坏
    var rowId = new Int32Array(P.m), index = new Int32Array(P.m);
    var i, j, k;
    for (i = 0; i < P.m; i++) { rowId[i] = i; index[i] = -1; }
    function EQN(r, c) { return A[rowId[r] * P.m + c]; }
    function setEQN(r, c, v) { A[rowId[r] * P.m + c] = v; }
    var rank = 0, c = -1;
    for (i = 0; i < P.m; i++) {
      c++; if (c >= P.m) break;
      j = i;
      while (EQN(j, c) === 0) {
        j++;
        if (j >= P.m) { c++; if (c >= P.m) break; j = i; }
      }
      if (c >= P.m || j >= P.m) break;
      var tmp = rowId[i]; rowId[i] = rowId[j]; rowId[j] = tmp;
      index[rank++] = c;
      var pivot = EQN(i, c), inv = fqInv(pivot);
      setEQN(i, i, pivot);
      for (k = c + 1; k < P.m; k++) setEQN(i, k, fqMul(inv, EQN(i, k)));
      for (j = i + 1; j < P.m; j++) {
        var mul = EQN(j, c);
        setEQN(j, i, mul);
        for (k = c + 1; k < P.m; k++) setEQN(j, k, fqSub(EQN(j, k), fqMul(mul, EQN(i, k))));
      }
    }
    return { A: A, rowId: rowId, index: index, rank: rank, EQN: EQN, setEQN: setEQN };
  }

  function lInverse(ef, R) {
    for (var i = 0; i < P.m * P.m; i++) R[i] = 0;
    for (var a = 0; a < P.m; a++) R[a * P.m + a] = 1;
    for (var i2 = 0; i2 < ef.rank; i2++) {
      var pivot = ef.EQN(i2, i2), inv = fqInv(pivot);
      for (var k = 0; k <= i2; k++) R[i2 * P.m + k] = fqMul(R[i2 * P.m + k], inv);
      for (var j = i2 + 1; j < P.m; j++)
        for (var k2 = 0; k2 <= i2; k2++)
          R[j * P.m + k2] = fqSub(R[j * P.m + k2], fqMul(ef.EQN(j, i2), R[i2 * P.m + k2]));
    }
  }
  function consistent(ef, b, cacheR) {
    if (ef.rank === P.m) return 1;
    if (!cacheR.R) { cacheR.R = new Uint8Array(P.m * P.m); lInverse(ef, cacheR.R); }
    var R = cacheR.R;
    for (var i = ef.rank; i < P.m; i++) {
      var t = 0, k;
      for (var j = 0; j < ef.rank; j++) { k = ef.rowId[j]; t += R[i * P.m + j] * b[k]; }
      k = ef.rowId[i];
      t += R[i * P.m + i] * b[k];
      t %= P.q;
      if (t) return 0;
    }
    return 1;
  }
  function sampleSolution(seedSol, ef, b, x, b2) {
    var rank = ef.rank, index = ef.index, i, j, k;
    var rnd = new Uint8Array(P.m), rp = 0;
    if (rank < P.m) rnd = _I.expandSol(seedSol);
    for (i = 0; i < rank; i++) {
      var t = 0;
      for (j = 0; j < i; j++) t += ef.EQN(i, j) * b2[j];
      var tmp = t % P.q;
      k = ef.rowId[i];
      tmp = fqSub(b[k], tmp);
      b2[i] = fqMul(tmp, fqInv(ef.EQN(i, i)));
    }
    i = P.m - 1;
    for (j = rank - 1; j >= 0; j--) {
      k = index[j];
      for (; i > k; i--) x[i] = rnd[rp++];
      var t2 = 0;
      for (k++; k < P.m; k++) t2 += ef.EQN(j, k) * x[k];
      x[i] = fqSub(b2[j], t2 % P.q);
      i--;
    }
    for (; i >= 0; i--) x[i] = rnd[rp++];
    return x;
  }

  /* ---------------- KeyGen ---------------- */
  function keygen(seedSk, seedPk) {
    var sk = _I.expandSk(seedSk);
    var P3 = new Uint8Array(P.m * P.M * P.L * P.M);
    var Pi2T = newMxV(), TMP = newMxV(), blk = newMxM();
    for (var i = 0; i < P.m; i++) {
      var pk = _I.expandPk(seedPk, i);
      _I.transposeVxM(pk.Pi2, Pi2T);
      _I.matMxV_mul_symVxV(sk.SdT, pk.Pi1, TMP);
      _I.matSub_MxV(Pi2T, TMP, TMP);
      _I.matMul_MxV_VxM(TMP, sk.Sd, blk);
      for (var t = 0; t < blk.length; t++) P3[i * blk.length + t] = blk[t];
      for (t = 0; t < blk.length; t++) blk[t] = 0;
      _I.matMulAdd_MxV_VxM(sk.SdT, pk.Pi2, blk);
      var base = i * P.M * P.L * P.M;
      for (t = 0; t < blk.length; t++) P3[base + t] = fqAdd(P3[base + t], blk[t]);
    }
    /* 序列化 */
    var pkb = new Uint8Array(P.PK), pb = { b: 0 };
    for (i = 0; i < P.SEED; i++) pkb[i] = seedPk[i];
    pb.b = P.SEED * 8;
    _I.storeP3(P3, pkb, pb);
    var skb = new Uint8Array(P.SK);
    for (i = 0; i < P.SEED; i++) { skb[i] = seedSk[i]; skb[P.SEED + i] = seedPk[i]; }
    return { pk: pkb, sk: skb, P3: P3 };
  }

  /* ---------------- Sign ---------------- */
  function expandMu(seedPk, msg) { return shake256(concat(seedPk, msg), P.MU); }
  function hashMu(mu, salt) {
    var tmp = shake256(concat(mu, salt), P.tau4);
    _I.rejSamp(tmp, P.m, P.tau4);
    return tmp.subarray(0, P.m);
  }
  /* PRG2 = AES-128-CTR(key=seedR, IV=0)。关键在于它是**一条连续的流**：
     每次 yield 16 字节后计数器继续走，不能每次重新 init（写错的话在
     tries==1 时结果完全相同，只有多轮重试的密钥才暴露）。 */
  function saltPrg(seedR) {
    var f = aesMakeBlockFn(seedR), ctr = new Uint8Array(16), buf = new Uint8Array(16), pos = 16;
    return {
      next16: function () {
        if (pos >= 16) {
          buf = f.enc(ctr); pos = 0;
          for (var i = 15; i >= 0; i--) { var t = ctr[i] + 1; ctr[i] = t & 0xff; if (t < 256) break; }
        }
        var o = new Uint8Array(16);
        for (var j = 0; j < 16; j++) o[j] = buf[pos + j];
        pos = 16;
        return o;
      }
    };
  }

  function sign(seedSk, seedPk, seedY, seedR, seedSol, msg) {
    var sk = _I.expandSk(seedSk);
    var yy = _I.expandY(seedY), y = yy.y;
    var Sd = sk.Sd;
    var eqn = new Uint8Array(P.m * P.m);
    var c = new Uint8Array(P.m);
    var t3 = new Uint8Array(P.L), ta = new Uint8Array(P.L), tb = new Uint8Array(P.L);
    var yT_Pi1 = new Uint8Array(P.L * P.V), yT_Pi1_Sd = new Uint8Array(P.L * P.M);
    var yT_Pi2 = new Uint8Array(P.L * P.M), yT_Fi2 = new Uint8Array(P.L * P.M);
    for (var i = 0; i < P.m; i++) {
      var pk = _I.expandPk(seedPk, i);
      _I.vecV_mul_symVxV(y, 0, pk.Pi1, 0, yT_Pi1, 0);
      _I.vecV_mul_VxM(yT_Pi1, 0, Sd, 0, yT_Pi1_Sd, 0);
      _I.vecV_mul_VxM(y, 0, pk.Pi2, 0, yT_Pi2, 0);
      vecM_sub(yT_Pi2, yT_Pi1_Sd, yT_Fi2);
      for (var j = 0; j < P.M; j++)
        for (var k = 0; k < P.L; k++) {
          var u = yT_Fi2[_I.perm(k) * P.M + j];
          eqn[i * P.m + P.L * j + k] = fqAdd(u, u);
        }
      var ci = 0;
      for (j = 0; j < P.V; j++) {
        for (k = 0; k < P.L; k++) { ta[k] = yT_Pi1[k * P.V + j]; tb[k] = y[k * P.V + j]; }
        _I.fqlMul(ta, 0, tb, 0, t3, 0);
        ci += t3[_I.perm(0)];
      }
      c[i] = ci % P.q;
    }
    var eqnBefore = new Uint8Array(eqn);   /* LU 会原地破坏，先留一份供逐点比对 */
    var ef = _I.luDecompose(eqn);
    var mu = _I.expandMu(seedPk, msg);
    var prg = _I.saltPrg(seedR);
    var tries = 0, salt = new Uint8Array(P.SEED);
    var msgh = null, b = new Uint8Array(P.m);
    var cacheR = { R: null };
    for (;;) {
      salt = prg.next16();
      msgh = _I.hashMu(mu, salt);
      for (i = 0; i < P.m; i++) b[i] = fqSub(msgh[i], c[i]);
      tries++;
      if (_I.consistent(ef, b, cacheR)) break;
      if (tries > 100000) throw new Error('QR-UOV: salt 重试次数异常');
    }
    var oilU = new Uint8Array(P.m), b2 = new Uint8Array(P.m);
    _I.sampleSolution(seedSol, ef, b, oilU, b2);
    /* pack_0：oil[k][i] = oil_u[i*L+k] */
    var oil = new Uint8Array(P.L * P.M);
    for (i = 0; i < P.M; i++)
      for (k = 0; k < P.L; k++) oil[k * P.M + i] = oilU[i * P.L + k];
    /* SIG_GEN */
    var sig = new Uint8Array(P.SIG), pb = { b: 0 };
    for (i = 0; i < P.SEED; i++) sig[i] = salt[i];
    pb.b = P.SEED * 8;
    var u3 = new Uint8Array(P.L), tt = new Uint8Array(P.L);
    for (i = 0; i < P.V; i++) {
      for (k = 0; k < P.L; k++) u3[k] = y[k * P.V + i];
      _I.blockDot(oil, 0, Sd, i * P.L * P.M, P.M, tt, 0);
      for (k = 0; k < P.L; k++) storeFq(sig, pb, fqSub(u3[k], tt[k]));
    }
    for (i = P.V; i < P.N; i++) {
      for (k = 0; k < P.L; k++) u3[k] = oil[k * P.M + (i - P.V)];
      for (k = 0; k < P.L; k++) storeFq(sig, pb, u3[k]);
    }
    return {
      sig: sig, salt: salt, mu: mu, msgHash: msgh, c: c, b: b, oilU: oilU,
      eqn0: eqnBefore, tries: tries, rank: ef.rank, y: y, Sd: sk.Sd
    };
  }

  /* ---------------- Verify ---------------- */
  function verify(pkBytes, msg, sigBytes) {
    var seedPk = pkBytes.subarray(0, P.SEED);
    var P3 = new Uint8Array(P.m * P.M * P.L * P.M);
    var pb = { b: P.SEED * 8 };
    _I.restoreP3(pkBytes, pb, P3);
    var mu = _I.expandMu(seedPk, msg);
    var msgh = _I.hashMu(mu, sigBytes.subarray(0, P.SEED));
    /* 还原 s */
    var y = new Uint8Array(P.L * P.V), oil = new Uint8Array(P.L * P.M);
    var sp = { b: P.SEED * 8 };
    for (var i = 0; i < P.V; i++)
      for (var k = 0; k < P.L; k++) y[k * P.V + i] = restoreFq(sigBytes, sp);
    for (i = 0; i < P.M; i++)
      for (k = 0; k < P.L; k++) oil[k * P.M + i] = restoreFq(sigBytes, sp);
    var tmpV = new Uint8Array(P.L * P.V), tmpO = new Uint8Array(P.L * P.M);
    var t = new Uint8Array(P.L), u = new Uint8Array(P.L);
    for (i = 0; i < P.m; i++) {
      var pk = _I.expandPk(seedPk, i);
      for (var j = 0; j < P.V; j++) {
        _I.blockDot(oil, 0, pk.Pi2, j * P.L * P.M, P.M, t, 0);
        _I.blockDot(y, 0, pk.Pi1, j * P.L * P.V, P.V, u, 0);
        for (k = 0; k < P.L; k++) tmpV[k * P.V + j] = fqAdd(fqAdd(t[k], t[k]), u[k]);
      }
      for (j = 0; j < P.M; j++) {
        _I.blockDot(oil, 0, P3, (i * P.M + j) * P.L * P.M, P.M, t, 0);
        for (k = 0; k < P.L; k++) tmpO[k * P.M + j] = t[k];
      }
      _I.blockDot(y, 0, tmpV, 0, P.V, t, 0);
      _I.blockDot(oil, 0, tmpO, 0, P.M, u, 0);
      if (msgh[i] !== fqAdd(t[_I.perm(0)], u[_I.perm(0)])) return false;
    }
    return true;
  }

  function concat(a, b) {
    var o = new Uint8Array(a.length + b.length);
    o.set(a, 0); o.set(b, a.length);
    return o;
  }

  initFq();

  _I.perm = perm; _I.expandSol = expandSol; _I.matMulAdd_MxV_VxM = matMulAdd_MxV_VxM; _I.fqlMul = fqlMul; _I.blockDot = blockDot; _I.rejSamp = rejSamp;
  _I.rejSampPRG = rejSampPRG; _I.expandSk = expandSk; _I.expandPk = expandPk;
  _I.expandY = expandY; _I.expandSymVxV = expandSymVxV; _I.expandMatrixVxM = expandMatrixVxM;
  _I.expandVectorV = expandVectorV; _I.transposeVxM = transposeVxM;
  _I.vecV_mul_symVxV = vecV_mul_symVxV; _I.vecV_mul_VxM = vecV_mul_VxM;
  _I.matMxV_mul_symVxV = matMxV_mul_symVxV; _I.matMul_MxV_VxM = matMul_MxV_VxM;
  _I.matSub_MxV = matSub_MxV; _I.luDecompose = luDecompose; _I.consistent = consistent;
  _I.sampleSolution = sampleSolution; _I.expandMu = expandMu; _I.hashMu = hashMu;
  _I.storeP3 = storeP3; _I.restoreP3 = restoreP3; _I.saltPrg = saltPrg;

  var api = {
    P: P, INV: INV, perm: perm,
    init: function () { initFq(); },
    keygen: keygen, sign: sign, verify: verify,
    _I: _I
  };
  root.QRUOV = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
