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
/* MAYO 四参数集派生版 —— 由 crypto_mayo.js 精确替换生成，勿手改
 * 生成器：testscript/_build_mayo_params.py
 * 新增：unpack/pack_m_vecs 布局转换（m%16!=0 时必需）
 *
 * 原 MAYO（Multivariate Quadratic / Oil-Vinegar 变体）—— 后量子签名
 * 参数集：MAYO-1（NIST PQC 附加轮，cat1，GF(16)，n=88 / m=80 / o=8 / v=80 / k=10）
 *   csk 24 字节 · cpk 1456 字节 · sig 464 字节
 *
 * 全部对照数据由官方参考实现（MAYO-C，generic 后端）实跑产出：
 *   Json/mayo_kat.json（四参数集中间值）、testscript/refs.txt（签名侧逐步值）、
 *   KAT/PQCsignKAT_24_MAYO_1.rsp（100 组 NIST KAT）。
 *
 * 四个「写错了不报错、只算错」的点，均已写进 testscript/t_mayo_full.js 的断言：
 *   1. compute_rhs 乘 X 时 top 取 nibble (m-1)，不是 padding 后的 NB-1；
 *      m 为 16 倍数时两者重合，故只有 MAYO-3/5 会暴露。
 *   2. 签名侧 L 已展开（use_l=1）时必须走 M = V*L，再补两项 lambda 修正
 *      （O^t·lambda_vin 与 lambda_oil 到 block 0）；混用隐式路线会重复加 (P1+P1^t)*O。
 *   3. compute_A 输出重排的字节偏移是 (base+c)*8，c 是 uint64 列索引；
 *      写成 base*8+c 会让第 2 个 16 列块起整体错位。
 *   4. 常数时间 EF 的 pivot_row 在找到主元时应 +1；写成 -1 会把整张矩阵
 *      消成全零，sampleSolution 恒判「不满秩」，签名从第 1 字节就错。
 */
(function (root) {
  'use strict';

  var __mods = {};
  function __r(n) {
    if (!__mods[n]) throw new Error('MAYO module missing: ' + n);
    return __mods[n];
  }
  function __def(n, fn) {
    var m = { exports: {} };
    fn(m, m.exports, __r);
    __mods[n] = m.exports;
  }

__def('_core', function (module, exports, __r) {
'use strict';
// MAYO 核心原语：U64(BigInt) / AES-128 / Keccak-SHAKE256
const M64 = 0xFFFFFFFFFFFFFFFFn;
const u64 = (x) => BigInt.asUintN(64, x);
const shl = (x, n) => BigInt.asUintN(64, x << BigInt(n));
const rotl = (x, n) => { n = BigInt(n) & 63n; return BigInt.asUintN(64, (x << n) | (x >> (64n - n))); };
const shr = (x, n) => BigInt.asUintN(64, x >> BigInt(n));

/* ---------------- AES-128 ---------------- */
const SBOX = new Uint8Array([
  0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
  0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
  0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
  0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
  0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
  0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
  0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
  0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
  0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
  0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
  0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
  0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
  0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
  0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
  0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
  0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16,
]);

function aes128KeyExp(key) {
  const Nk = 4, Nr = 10, w = new Uint8Array(16 * (Nr + 1));
  w.set(key, 0);
  let rcon = 1;
  for (let i = Nk; i < 4 * (Nr + 1); i++) {
    let t = [w[(i - 1) * 4], w[(i - 1) * 4 + 1], w[(i - 1) * 4 + 2], w[(i - 1) * 4 + 3]];
    if (i % Nk === 0) {
      const tmp = t[0];
      t = [SBOX[t[1]] ^ rcon, SBOX[t[2]], SBOX[t[3]], SBOX[tmp]];
      rcon = ((rcon << 1) ^ ((rcon & 0x80) ? 0x1b : 0)) & 0xff;
    }
    for (let j = 0; j < 4; j++) w[i * 4 + j] = w[(i - Nk) * 4 + j] ^ t[j];
  }
  return w;
}
const xtime = (a) => ((a << 1) ^ ((a & 0x80) ? 0x1b : 0)) & 0xff;

function aes128EncryptBlock(w, inb) {
  const Nr = 10;
  const s = new Uint8Array(16);
  for (let i = 0; i < 16; i++) s[i] = inb[i] ^ w[i];
  for (let r = 1; r <= Nr; r++) {
    for (let i = 0; i < 16; i++) s[i] = SBOX[s[i]];
    // ShiftRows：全程 column-major（idx = 4*col + row），行 r 左移 r
    const t = new Uint8Array(16);
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) t[4 * c + r] = s[4 * ((c + r) % 4) + r];
    }
    if (r !== Nr) {
      for (let c = 0; c < 4; c++) {
        const a = [t[c * 4], t[c * 4 + 1], t[c * 4 + 2], t[c * 4 + 3]];
        t[c * 4] = xtime(a[0]) ^ (a[1] ^ xtime(a[1])) ^ a[2] ^ a[3];
        t[c * 4 + 1] = a[0] ^ xtime(a[1]) ^ (a[2] ^ xtime(a[2])) ^ a[3];
        t[c * 4 + 2] = a[0] ^ a[1] ^ xtime(a[2]) ^ (a[3] ^ xtime(a[3]));
        t[c * 4 + 3] = (a[0] ^ xtime(a[0])) ^ a[1] ^ a[2] ^ xtime(a[3]);
      }
    }
    for (let i = 0; i < 16; i++) s[i] = t[i] ^ w[r * 16 + i];
  }
  return s;
}
function aes128Ecb(key, blocks) {
  const w = aes128KeyExp(key);
  const out = new Uint8Array(blocks.length);
  for (let i = 0; i < blocks.length; i += 16) {
    const b = aes128EncryptBlock(w, blocks.subarray(i, i + 16));
    out.set(b, i);
  }
  return out;
}
// OQS 风格 CTR：iv 作为 128 位计数器（大端递增）
function aes128CtrKeystream(key, iv, len) {
  const w = aes128KeyExp(key);
  const out = new Uint8Array(len);
  const ctr = Uint8Array.from(iv);
  for (let off = 0; off < len; off += 16) {
    const blk = aes128EncryptBlock(w, ctr);
    const take = Math.min(16, len - off);
    out.set(blk.subarray(0, take), off);
    // 注意：++ 对 TypedArray 返回未截断的值（255 -> 256），不能用来判断进位
    for (let i = 15; i >= 0; i--) { const v = (ctr[i] + 1) & 0xff; ctr[i] = v; if (v !== 0) break; }
  }
  return out;
}

/* ---------------- Keccak / SHAKE256 ---------------- */
const RC = [
  0x0000000000000001n, 0x0000000000008082n, 0x800000000000808An, 0x8000000080008000n,
  0x000000000000808Bn, 0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n,
  0x000000000000008An, 0x0000000000000088n, 0x0000000080008009n, 0x000000008000000An,
  0x000000008000808Bn, 0x800000000000008Bn, 0x8000000000008089n, 0x8000000000008003n,
  0x8000000000008002n, 0x8000000000000080n, 0x000000000000800An, 0x800000008000000An,
  0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n,
];
const ROT = [
  [0, 36, 3, 41, 18],
  [1, 44, 10, 45, 2],
  [62, 6, 43, 15, 61],
  [28, 55, 25, 21, 56],
  [27, 20, 39, 8, 14],
];
function keccakP1600(A) {
  const C = new Array(5), D = new Array(5);
  for (let r = 0; r < 24; r++) {
    for (let x = 0; x < 5; x++) C[x] = A[x][0] ^ A[x][1] ^ A[x][2] ^ A[x][3] ^ A[x][4];
    for (let x = 0; x < 5; x++) D[x] = C[(x + 4) % 5] ^ rotl(C[(x + 1) % 5], 1);
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) A[x][y] ^= D[x];
    const B = [[], [], [], [], []];
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) B[y][(2 * x + 3 * y) % 5] = rotl(A[x][y], ROT[x][y]);
    for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) A[x][y] = B[x][y] ^ (~B[(x + 1) % 5][y] & B[(x + 2) % 5][y]);
    A[0][0] ^= RC[r];
  }
}
function shake256(msg, outLen) {
  const rate = 136;
  const A = [[], [], [], [], []];
  for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) A[x][y] = 0n;
  const padded = new Uint8Array(Math.ceil((msg.length + 1) / rate) * rate);
  padded.set(msg);
  padded[msg.length] = 0x1f;
  padded[padded.length - 1] ^= 0x80;
  for (let off = 0; off < padded.length; off += rate) {
    for (let i = 0; i < rate; i += 8) {
      let v = 0n;
      for (let j = 7; j >= 0; j--) v = (v << 8n) | BigInt(padded[off + i + j]);
      const lane = (i / 8) % 5, x = (i / 8) % 5, y = Math.floor((i / 8) / 5);
      A[x][y] ^= v;
    }
    keccakP1600(A);
  }
  const out = new Uint8Array(outLen);
  let produced = 0;
  while (produced < outLen) {
    for (let i = 0; i < rate && produced < outLen; i += 8) {
      const x = (i / 8) % 5, y = Math.floor((i / 8) / 5);
      let v = A[x][y];
      for (let j = 0; j < 8 && produced < outLen; j++) { out[produced++] = Number(v & 0xffn); v >>= 8n; }
    }
    if (produced < outLen) keccakP1600(A);
  }
  return out;
}
module.exports = { M64, u64, shl, shr, rotl, aes128Ecb, aes128CtrKeystream, shake256, SBOX };

});

__def('_mayo', function (module, exports, __r) {
'use strict';
const { u64, shl, shr, aes128Ecb, aes128CtrKeystream, shake256 } = __r('_core');
const M64 = 0xFFFFFFFFFFFFFFFFn;

// GF(16) 乘法 mod x^4+x+1
function mulF(a, b) {
  let p = (a & 1) * b; p ^= (a & 2) * b; p ^= (a & 4) * b; p ^= (a & 8) * b;
  const topP = p & 0xf0;
  return (p ^ (topP >> 4) ^ (topP >> 3)) & 0x0f;
}
function mulTable(b) {
  const x = Math.imul(b & 0xff, 0x08040201) >>> 0;
  const h = x & 0xf0f0f0f0;
  return (x ^ (h >>> 4) ^ (h >>> 3)) >>> 0;
}

// ---------- 四参数集（官方 include/mayo_constants.h） ----------
const PARAMS = {"MAYO-1":{"n":88,"m":80,"o":8,"v":80,"k":10,"q":16,"m_vec_limbs":5,"m_bytes":40,"P1_bytes":129600,"P2_bytes":25600,"P3_bytes":1440,"sig_bytes":464,"salt_bytes":24,"digest_bytes":32,"pk_seed_bytes":16,"sk_seed_bytes":24,"cpk_bytes":1456,"O_bytes":320,"v_bytes":40,"r_bytes":40,"f_tail":[2,0,4,2],"whip_pos":[5,1,6,4,8,5,8,8,9,2,8,0,1,1,2,0,7,2,9,7,0,0,6,1,6,0,5,5,7,1,3,3,3,2,7,5,9,4,4,1,7,6,8,2,4,4,8,3,5,0,1,0,5,3,9,0,9,9,8,7,5,2,9,8,7,0,5,4,9,3,7,4,6,6,8,1,7,7,4,3,4,0,8,4,4,2,9,6,3,0,2,1,6,5,9,5,6,3,8,6,3,1,2,2,9,1,6,2,7,3]},"MAYO-2":{"n":86,"m":64,"o":13,"v":73,"k":5,"q":16,"m_vec_limbs":4,"m_bytes":32,"P1_bytes":86432,"P2_bytes":30368,"P3_bytes":2912,"sig_bytes":239,"salt_bytes":24,"digest_bytes":32,"pk_seed_bytes":16,"sk_seed_bytes":24,"cpk_bytes":2928,"O_bytes":475,"v_bytes":37,"r_bytes":33,"f_tail":[8,0,2,8],"whip_pos":[1,1,3,2,4,1,2,0,3,0,4,2,4,0,4,4,2,2,4,3,3,1,0,0,3,3,1,0,2,1]},"MAYO-3":{"n":118,"m":108,"o":10,"v":108,"k":11,"q":16,"m_vec_limbs":7,"m_bytes":54,"P1_bytes":317844,"P2_bytes":58320,"P3_bytes":2970,"sig_bytes":681,"salt_bytes":32,"digest_bytes":48,"pk_seed_bytes":16,"sk_seed_bytes":32,"cpk_bytes":2986,"O_bytes":540,"v_bytes":54,"r_bytes":55,"f_tail":[8,0,1,7],"whip_pos":[5,4,9,6,10,8,8,5,4,0,4,3,2,2,5,0,10,5,9,8,7,3,3,1,9,1,1,0,7,0,3,2,6,2,10,6,3,3,5,1,10,1,5,3,5,5,10,4,9,3,8,8,7,7,6,5,6,3,7,4,8,6,10,3,3,0,10,10,7,2,0,0,8,1,6,6,4,4,2,0,6,0,10,7,2,1,8,0,8,2,7,6,9,2,5,2,9,5,7,1,10,2,8,3,8,7,9,9,8,4,1,1,6,4,4,2,6,1,9,7,9,4,7,5,9,0,4,1,10,0,10,9]},"MAYO-5":{"n":154,"m":142,"o":12,"v":142,"k":12,"q":16,"m_vec_limbs":9,"m_bytes":71,"P1_bytes":720863,"P2_bytes":120984,"P3_bytes":5538,"sig_bytes":964,"salt_bytes":40,"digest_bytes":64,"pk_seed_bytes":16,"sk_seed_bytes":40,"cpk_bytes":5554,"O_bytes":852,"v_bytes":71,"r_bytes":72,"f_tail":[4,0,8,1],"whip_pos":[5,0,9,5,7,4,11,9,8,4,6,3,6,4,1,1,10,3,9,1,7,2,10,2,7,0,11,10,6,6,11,1,4,3,9,3,7,3,11,2,9,0,10,5,6,5,8,5,4,0,6,0,3,2,5,4,9,9,7,6,1,0,6,1,11,0,8,8,9,2,8,1,10,8,2,1,11,4,10,7,8,2,4,4,8,3,4,1,8,6,5,2,10,9,7,1,11,5,7,5,10,10,9,4,2,0,3,0,6,2,3,1,11,7,10,0,7,7,9,7,5,3,3,3,0,0,5,5,2,2,9,6,11,11,8,7,10,4,10,1,5,1,8,0,11,6,9,8,11,8,11,3,4,2,10,6]}};
// P 是同一个可变对象：module.exports 持的是引用，setParams 原地改写，
// 不替换对象，否则加载期导出的 P 会永远停在 MAYO-1。
let P = Object.assign({}, PARAMS['MAYO-1']);
function setParams(name) {
  if (!PARAMS[name]) throw new Error('MAYO 未知参数集: ' + name);
  Object.assign(P, PARAMS[name]);
  MVL = P.m_vec_limbs;
  return P;
}
// 官方 mayo.c:236 / :302。m%16==0 时 packed stride 恰等于 padded stride，
// 转换退化为恒等；m=108/142 时每个 m-vec 尾部补 1~2 字节 slack。
// 官方倒序遍历是为了原地 memcpy，这里目标是新 buffer，顺序不影响结果。
function unpackMVecs(inp, vecs, m, mvl) {
  const packed = m >> 1, padded = mvl * 8;
  if (inp.length < vecs * packed) throw new Error('unpack_m_vecs: 输入过短');
  const out = new Uint8Array(vecs * padded);   // slack 自动为 0
  for (let i = vecs - 1; i >= 0; i--)
    out.set(inp.subarray(i * packed, i * packed + packed), i * padded);
  return out;
}
function packMVecs(inp, vecs, m, mvl) {
  const packed = m >> 1, padded = mvl * 8;
  if (inp.length < vecs * padded) throw new Error('pack_m_vecs: 输入过短');
  const out = new Uint8Array(vecs * packed);
  for (let i = 0; i < vecs; i++)
    out.set(inp.subarray(i * padded, i * padded + packed), i * packed);
  return out;
}

// ---------- nibble 编解码 ----------
function decode(m, mdeclen) {
  const out = new Uint8Array(mdeclen);
  let o = 0, i = 0;
  for (i = 0; i < (mdeclen >> 1); i++) { out[o++] = m[i] & 0xf; out[o++] = m[i] >> 4; }
  if (mdeclen % 2 === 1) out[o++] = m[i] & 0x0f;
  return out;
}
function encode(m) {
  const out = new Uint8Array((m.length + 1) >> 1);
  for (let i = 0; i < (m.length >> 1); i++) out[i] = m[2 * i] | (m[2 * i + 1] << 4);
  if (m.length % 2 === 1) out[m.length >> 1] = m[m.length - 1];
  return out;
}
// 小端字节 <-> BigInt limb
function bytesToLimbs(b) {
  const n = b.length / 8, out = new Array(n);
  for (let i = 0; i < n; i++) {
    let v = 0n;
    for (let j = 7; j >= 0; j--) v = (v << 8n) | BigInt(b[i * 8 + j]);
    out[i] = v;
  }
  return out;
}
function limbsToBytes(L) {
  const out = new Uint8Array(L.length * 8);
  for (let i = 0; i < L.length; i++) {
    let v = L[i];
    for (let j = 0; j < 8; j++) { out[i * 8 + j] = Number(v & 0xffn); v >>= 8n; }
  }
  return out;
}

// ---------- m-vec 运算（M_VEC_LIMBS_MAX，随参数集变化） ----------
let MVL = 5;
function mVecAdd(inp, iOff, acc, aOff) {
  for (let i = 0; i < MVL; i++) acc[aOff + i] ^= inp[iOff + i];
}
function mVecMulAdd(inp, iOff, a, acc, aOff) {
  const tab = mulTable(a);
  const lsb = 0x1111111111111111n;
  const t0 = BigInt(tab & 0xff), t1 = BigInt((tab >> 8) & 0xf), t2 = BigInt((tab >> 16) & 0xf), t3 = BigInt((tab >> 24) & 0xf);
  for (let i = 0; i < MVL; i++) {
    const v = inp[iOff + i];
    acc[aOff + i] ^= (((v & lsb) * t0) ^ (((v >> 1n) & lsb) * t1) ^ (((v >> 2n) & lsb) * t2) ^ (((v >> 3n) & lsb) * t3)) & M64;
  }
}
function mVecMulAddX(inp, iOff, acc, aOff) {
  const mask = 0x8888888888888888n;
  for (let i = 0; i < MVL; i++) {
    const v = inp[iOff + i], t = v & mask;
    acc[aOff + i] ^= (shl(v ^ t, 1)) ^ ((t >> 3n) * 3n);
  }
}
function mVecMulAddXInv(inp, iOff, acc, aOff) {
  const mask = 0x1111111111111111n;
  for (let i = 0; i < MVL; i++) {
    const v = inp[iOff + i], t = v & mask;
    acc[aOff + i] ^= ((v ^ t) >> 1n) ^ (t * 9n);
  }
}
// bins: 16 个 m-vec；按官方顺序折叠，最后取 bins[1]
function mVecMultiplyBins(bins, base, out, oOff) {
  const B = (i) => base + i * MVL;
  mVecMulAddXInv(bins, B(5), bins, B(10));
  mVecMulAddX(bins, B(11), bins, B(12));
  mVecMulAddXInv(bins, B(10), bins, B(7));
  mVecMulAddX(bins, B(12), bins, B(6));
  mVecMulAddXInv(bins, B(7), bins, B(14));
  mVecMulAddX(bins, B(6), bins, B(3));
  mVecMulAddXInv(bins, B(14), bins, B(15));
  mVecMulAddX(bins, B(3), bins, B(8));
  mVecMulAddXInv(bins, B(15), bins, B(13));
  mVecMulAddX(bins, B(8), bins, B(4));
  mVecMulAddXInv(bins, B(13), bins, B(9));
  mVecMulAddX(bins, B(4), bins, B(2));
  mVecMulAddXInv(bins, B(9), bins, B(1));
  mVecMulAddX(bins, B(2), bins, B(1));
  for (let i = 0; i < MVL; i++) out[oOff + i] = bins[B(1) + i];
}

// ---------- PS / SPS ----------
function calculatePS_SPS(P1, P2, P3, S, lambda) {
  const { n, v, o, k } = P;
  const mvl = MVL;
  const PS = new BigUint64Array(n * k * mvl);
  const acc = new BigUint64Array(16 * MVL * k * n);
  let P1_used = 0;
  for (let row = 0; row < v; row++) {
    for (let j = row; j < v; j++) {
      for (let col = 0; col < k; col++)
        mVecAdd(P1, P1_used * mvl, acc, ((row * k + col) * 16 + S[col * n + j]) * mvl);
      P1_used++;
    }
    for (let j = 0; j < o; j++) {
      for (let col = 0; col < k; col++)
        mVecAdd(P2, (row * o + j) * mvl, acc, ((row * k + col) * 16 + S[(col * n) + j + v]) * mvl);
    }
  }
  let P3_used = 0;
  for (let row = v; row < n; row++) {
    for (let j = row; j < n; j++) {
      for (let col = 0; col < k; col++)
        mVecAdd(P3, P3_used * mvl, acc, ((row * k + col) * 16 + S[col * n + j]) * mvl);
      P3_used++;
    }
  }
  for (let i = 0; i < n * k; i++) mVecMultiplyBins(acc, i * 16 * mvl, PS, i * mvl);

  for (let r = 0; r < n; r++) mVecAdd(lambda, r * mvl, PS, r * k * mvl);

  const SPS = new BigUint64Array(k * k * mvl);
  const acc2 = new BigUint64Array(16 * MVL * k * k);
  for (let row = 0; row < k; row++) {
    for (let j = 0; j < n; j++) {
      for (let col = 0; col < k; col++)
        mVecAdd(PS, (j * k + col) * mvl, acc2, ((row * k + col) * 16 + S[row * n + j]) * mvl);
    }
  }
  for (let i = 0; i < k * k; i++) mVecMultiplyBins(acc2, i * 16 * mvl, SPS, i * mvl);
  return SPS;
}

// ---------- compute_rhs ----------
function computeRhs(vPv, t) {
  const { m, k, m_vec_limbs: mvl, f_tail: ft, whip_pos: wp } = P;
  const topPos = ((m - 1) % 16) * 4;
  const temp = new Array(mvl).fill(0n);
  const nLabels = k * (k + 1) / 2;
  for (let l = nLabels - 1; l >= 0; l--) {
    const row = wp[2 * l], col = wp[2 * l + 1];
    // 乘以 X：整体左移 4 位，取出的 top 用于模 f(X) 约简
    const top = Number((temp[mvl - 1] >> BigInt(topPos)) & 0xfn) % 16;
    temp[mvl - 1] = shl(temp[mvl - 1], 4);
    for (let kk = mvl - 2; kk >= 0; kk--) {
      temp[kk + 1] ^= temp[kk] >> 60n;
      temp[kk] = shl(temp[kk], 4);
    }
    // 小端：字节 0/1 即 limb0 的最低两个字节，每个字节两个 nibble
    let low = 0n;
    for (let jj = 0; jj < 4; jj++) {
      low |= BigInt(mulF(top, ft[jj]) & 0xf) << BigInt(4 * jj);
    }
    temp[0] ^= low;
    for (let kk = 0; kk < mvl; kk++) {
      temp[kk] ^= vPv[(row * k + col) * mvl + kk] ^ ((row !== col) ? vPv[(col * k + row) * mvl + kk] : 0n);
    }
  }
  const tb = limbsToBytes(temp);
  const y = new Uint8Array(m);
  for (let i = 0; i < m; i += 2) {
    y[i] = t[i] ^ (tb[i >> 1] & 0xF);
    y[i + 1] = t[i + 1] ^ (tb[i >> 1] >> 4);
  }
  return y;
}

// ---------- lambda ----------
function deriveLambda(seed) {
  const { n, m } = P;
  const nbytes = n * m / 2;
  const key = seed.subarray(0, 16);
  const iv = seed.subarray(16, 32);
  const ks = new Uint8Array(nbytes);
  let done = 0, ctr = 0;
  while (done < nbytes) {
    let nb = Math.ceil((nbytes - done) / 16);
    if (nb > 64) nb = 64;
    const inb = new Uint8Array(nb * 16);
    for (let b = 0; b < nb; b++, ctr++) {
      inb.set(iv, 16 * b);
      inb[16 * b + 12] ^= (ctr >>> 24) & 0xff;
      inb[16 * b + 13] ^= (ctr >>> 16) & 0xff;
      inb[16 * b + 14] ^= (ctr >>> 8) & 0xff;
      inb[16 * b + 15] ^= ctr & 0xff;
    }
    const outb = aes128Ecb(key, inb);
    const take = Math.min(nbytes - done, nb * 16);
    ks.set(outb.subarray(0, take), done);
    done += take;
  }
  return bytesToLimbs(unpackMVecs(ks, n, m, MVL));
}

// ---------- verify ----------
function mayoVerify(cpk, msg, sig) {
  const { n, m, k, m_bytes, P1_bytes, P2_bytes, P3_bytes, sig_bytes, salt_bytes, digest_bytes, pk_seed_bytes } = P;
  const mvl = MVL;
  const digest = shake256(msg, digest_bytes);
  const tmp = new Uint8Array(digest_bytes + salt_bytes);
  tmp.set(digest, 0);
  tmp.set(sig.subarray(sig_bytes - salt_bytes, sig_bytes), digest_bytes);
  const tEnc = shake256(tmp, m_bytes + 32);
  const t = decode(tEnc.subarray(0, m_bytes), m);
  const lambda = deriveLambda(tEnc.subarray(m_bytes, m_bytes + 32));

  const ks = aes128CtrKeystream(cpk.subarray(0, pk_seed_bytes), new Uint8Array(16), P1_bytes + P2_bytes);
  const ksP = unpackMVecs(ks, (P1_bytes + P2_bytes) / m_bytes, m, mvl);
  const P1 = bytesToLimbs(ksP.subarray(0, (P1_bytes / m_bytes) * mvl * 8));
  const P2 = bytesToLimbs(ksP.subarray((P1_bytes / m_bytes) * mvl * 8));
  const P3 = bytesToLimbs(unpackMVecs(cpk.subarray(pk_seed_bytes, pk_seed_bytes + P3_bytes), P3_bytes / m_bytes, m, mvl));

  const s = decode(sig, k * n);
  const SPS = calculatePS_SPS(P1, P2, P3, s, lambda);
  const y = computeRhs(SPS, new Uint8Array(m));
  for (let i = 0; i < m; i++) if (y[i] !== t[i]) return false;
  return true;
}
module.exports = { P, PARAMS, setParams, unpackMVecs, packMVecs, mayoVerify, decode, encode, bytesToLimbs, limbsToBytes, deriveLambda, mulF, calculatePS_SPS, computeRhs };

// ---------- keygen 需要的矩阵运算 ----------
function mulAddMUpperTriangularMatXMat(bs, mat, acc, rows, cols, matCols, triangular) {
  let used = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = triangular * r; c < cols; c++) {
      for (let k = 0; k < matCols; k++)
        mVecMulAdd(bs, used * MVL, mat[c * matCols + k], acc, (r * matCols + k) * MVL);
      used++;
    }
  }
}
function mulAddMatTransXMMat(mat, bs, acc, matRows, matCols, bsCols) {
  for (let r = 0; r < matCols; r++) {
    for (let c = 0; c < matRows; c++) {
      for (let k = 0; k < bsCols; k++)
        mVecMulAdd(bs, (c * bsCols + k) * MVL, mat[c * matCols + r], acc, (r * bsCols + k) * MVL);
    }
  }
}
function mUpper(size, inA, out) {
  let stored = 0;
  for (let r = 0; r < size; r++) {
    for (let c = r; c < size; c++) {
      for (let i = 0; i < MVL; i++) out[stored * MVL + i] = inA[(r * size + c) * MVL + i];
      if (r !== c) for (let i = 0; i < MVL; i++) out[stored * MVL + i] ^= inA[(c * size + r) * MVL + i];
      stored++;
    }
  }
}
// sk(24B) -> cpk
function mayoKeypairCompact(csk) {
  const { v, o, k, m, m_bytes, m_vec_limbs: mvl, P1_bytes, P2_bytes, P3_bytes, pk_seed_bytes, sk_seed_bytes, O_bytes } = P;
  const S = shake256(csk, pk_seed_bytes + O_bytes);
  const seedPk = S.subarray(0, pk_seed_bytes);
  const O = decode(S.subarray(pk_seed_bytes, pk_seed_bytes + O_bytes), v * o);
  const ks = aes128CtrKeystream(seedPk, new Uint8Array(16), P1_bytes + P2_bytes);
  const ksP = unpackMVecs(ks, (P1_bytes + P2_bytes) / m_bytes, m, mvl);
  const P1 = bytesToLimbs(ksP.subarray(0, (P1_bytes / m_bytes) * mvl * 8));
  const P2 = bytesToLimbs(ksP.subarray((P1_bytes / m_bytes) * mvl * 8));
  const P3 = new BigUint64Array(o * o * mvl);
  // P2 <- P1*O + P2
  mulAddMUpperTriangularMatXMat(P1, O, P2, v, v, o, 1);
  // P3 = O^t * P2
  mulAddMatTransXMMat(O, P2, P3, v, o, o);
  const P3u = new BigUint64Array(o * (o + 1) / 2 * mvl);
  mUpper(o, P3, P3u);
  const cpk = new Uint8Array(pk_seed_bytes + P3_bytes);
  cpk.set(seedPk, 0);
  cpk.set(packMVecs(limbsToBytes(P3u), o * (o + 1) / 2, m, mvl), pk_seed_bytes);
  return cpk;
}
module.exports.mayoKeypairCompact = mayoKeypairCompact;
module.exports.mUpper = mUpper;

});

__def('_sign', function (module, exports, __r) {
'use strict';
const { shake256, aes128CtrKeystream } = __r('_core');
const M = __r('_mayo');
const { P, decode, encode, bytesToLimbs, limbsToBytes, mulF, deriveLambda, computeRhs } = M;
const M64 = 0xFFFFFFFFFFFFFFFFn;
let MVL = 5;
function setMVL(v) { MVL = v; }

// ---- GF(16) 打包运算 ----
function mulFx8(a, b) {
  const A = BigInt(a);
  let p = ((A & 1n) * b) ^ ((A & 2n) * b) ^ ((A & 4n) * b) ^ ((A & 8n) * b);
  p = BigInt.asUintN(64, p);
  const topP = p & 0xf0f0f0f0f0f0f0f0n;
  return BigInt.asUintN(64, (p ^ (topP >> 4n) ^ (topP >> 3n)) & 0x0f0f0f0f0f0f0f0fn);
}
function inverseF(a) { // a^(14)
  const a2 = mulF(a, a), a4 = mulF(a2, a2), a8 = mulF(a4, a4);
  return mulF(a8, mulF(a2, a4));
}
// ---- 常数时间比较（返回值语义照抄官方） ----
function ctCompare64(a, b) {
  const d = -(BigInt(a ^ b));
  return BigInt.asUintN(64, BigInt.asIntN(64, d) >> 63n);
}
function ct64IsGreaterThan(a, b) {
  const d = BigInt(b) - BigInt(a);
  return BigInt.asUintN(64, BigInt.asIntN(64, d) >> 63n);
}
function ctCompare8(a, b) {
  const d = -((a ^ b) | 0);
  return ((d >> 31) & 1) ? 0xFF : 0x00;
}
// ---- 矩阵（nibble 数组） ----
function lincomb(a, aOff, b, bOff, n, m) {
  let ret = 0;
  for (let i = 0; i < n; i++) ret ^= mulF(a[aOff + i], b[bOff + i * m]);
  return ret;
}
function matMul(a, b, c, colrow, rowA, colB) {
  let ao = 0;
  for (let i = 0; i < rowA; i++, ao += colrow) {
    for (let j = 0; j < colB; j++) c[i * colB + j] = lincomb(a, ao, b, j, colrow, colB);
  }
}
function matAdd(a, aOff, b, bOff, m, n) {
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) a[aOff + i * n + j] ^= b[bOff + i * n + j];
}
// ---- m-vec ----
function mVecMulAddU64(inp, iOff, a, acc, aOff, legs) {
  const tab = M.mulTable ? M.mulTable(a) : null;
  const t = mulTableLocal(a);
  const lsb = 0x1111111111111111n;
  for (let i = 0; i < legs; i++) {
    const v = inp[iOff + i];
    acc[aOff + i] ^= (((v & lsb) * t[0]) ^ (((v >> 1n) & lsb) * t[1]) ^ (((v >> 2n) & lsb) * t[2]) ^ (((v >> 3n) & lsb) * t[3])) & M64;
  }
}
function mulTableLocal(b) {
  const x = Math.imul(b & 0xff, 0x08040201) >>> 0;
  const h = x & 0xf0f0f0f0;
  const tab = (x ^ (h >>> 4) ^ (h >>> 3)) >>> 0;
  return [BigInt(tab & 0xff), BigInt((tab >> 8) & 0xf), BigInt((tab >> 16) & 0xf), BigInt((tab >> 24) & 0xf)];
}
// ---- echelon form ----
function mExtractElement(inp, index) {
  return Number((inp[Math.floor(index / 16)] >> BigInt((index % 16) * 4)) & 0xFn);
}
function efPackMVec(inp, off, ncols) {
  const rowLen = Math.ceil(ncols / 16);
  const out = new Array(rowLen).fill(0n);
  const outB = new Uint8Array(rowLen * 8);
  let i = 0;
  for (; i + 1 < ncols; i += 2) outB[i >> 1] = (inp[off + i] << 0) | (inp[off + i + 1] << 4);
  if (ncols % 2 === 1) outB[i >> 1] = inp[off + i] << 0;
  return bytesToLimbs(outB);
}
function efUnpackMVec(legs, inp) {
  const b = limbsToBytes(inp);
  const out = new Uint8Array(legs * 16);
  for (let i = 0; i < legs * 16; i += 2) { out[i] = b[i >> 1] & 0xF; out[i + 1] = b[i >> 1] >> 4; }
  return out;
}
function EF(A, nrows, ncols) {
  const rowLen = Math.ceil(ncols / 16);
  const packed = new Array(nrows * rowLen).fill(0n);
  for (let i = 0; i < nrows; i++) {
    const v = efPackMVec(A, i * ncols, ncols);
    for (let j = 0; j < rowLen; j++) packed[i * rowLen + j] = v[j];
  }
  const _pivot_row = new Array(rowLen).fill(0n);
  const _pivot_row2 = new Array(rowLen).fill(0n);
  let pivot_row = 0;
  for (let pivot_col = 0; pivot_col < ncols; pivot_col++) {
    const lb = Math.max(0, pivot_col + nrows - ncols);
    const ub = Math.min(nrows - 1, pivot_col);
    for (let i = 0; i < rowLen; i++) { _pivot_row[i] = 0n; _pivot_row2[i] = 0n; }
    let pivot = 0;
    let pivot_is_zero = M64;
    const hi = Math.min(nrows - 1, ub + 32);
    for (let row = lb; row <= hi; row++) {
      const is_pivot_row = ~ctCompare64(row, pivot_row) & M64;
      const below = ct64IsGreaterThan(row, pivot_row);
      for (let j = 0; j < rowLen; j++) _pivot_row[j] ^= (is_pivot_row | (below & pivot_is_zero)) & packed[row * rowLen + j];
      pivot = mExtractElement(_pivot_row, pivot_col);
      pivot_is_zero = ~ctCompare64(pivot, 0) & M64;
    }
    const inverse = inverseF(pivot);
    for (let i = 0; i < rowLen; i++) _pivot_row2[i] = 0n;
    mVecMulAddU64(_pivot_row, 0, inverse, _pivot_row2, 0, rowLen);
    for (let row = lb; row <= ub; row++) {
      const do_copy = (~ctCompare64(row, pivot_row) & M64) & (~pivot_is_zero & M64);
      const do_not_copy = ~do_copy & M64;
      for (let col = 0; col < rowLen; col++)
        packed[row * rowLen + col] = (do_not_copy & packed[row * rowLen + col]) | (do_copy & _pivot_row2[col]);
    }
    for (let row = lb; row < nrows; row++) {
      const below_pivot = row > pivot_row ? 1 : 0;
      const elt = mExtractElement(packed.slice(row * rowLen), pivot_col);
      mVecMulAddU64(_pivot_row2, 0, (below_pivot * elt) & 0xff, packed, row * rowLen, rowLen);
    }
    // 官方 pivot_row += (-(int64_t)(~pivot_is_zero))：
    //   pivot 非零 -> pivot_is_zero=0 -> ~0 = -1 -> -(-1) = +1
    //   pivot 为零 -> pivot_is_zero=M64 -> ~M64 = 0 -> 0
    // 旧版写成 -(...) 即 -1，主元行号一路变负，整张矩阵被消成全零 ->
    // sampleSolution 恒判 "不满秩"，256 次尝试全失败且签名从第 1 字节就错。
    pivot_row += Number((~pivot_is_zero & M64) === M64);
  }
  for (let i = 0; i < nrows; i++) {
    const t = efUnpackMVec(rowLen, packed.slice(i * rowLen, i * rowLen + rowLen));
    for (let j = 0; j < ncols; j++) A[i * ncols + j] = t[j];
  }
}
function sampleSolution(A, y, r, k, o, m, A_cols) {
  const x = new Uint8Array(k * o);
  for (let i = 0; i < k * o; i++) x[i] = r[i];
  const Ar = new Uint8Array(m);
  for (let i = 0; i < m; i++) A[k * o + i * (k * o + 1)] = 0;
  matMul(A, r, Ar, k * o + 1, m, 1);
  for (let i = 0; i < m; i++) A[k * o + i * (k * o + 1)] = y[i] ^ Ar[i];
  EF(A, m, k * o + 1);
  let full_rank = 0;
  for (let i = 0; i < A_cols - 1; i++) full_rank |= A[(m - 1) * A_cols + i];
  if (full_rank === 0) return null;
  for (let row = m - 1; row >= 0; row--) {
    let finished = 0;
    const col_upper_bound = Math.min(row + Math.floor(32 / (m - row)), k * o);
    for (let col = row; col <= col_upper_bound; col++) {
      const correct_column = ctCompare8(A[row * A_cols + col], 0) & ~finished & 0xff;
      const u = correct_column & A[row * A_cols + A_cols - 1];
      x[col] ^= u & 0xff;
      for (let i = 0; i < row; i += 8) {
        let tmp = 0n;
        for (let j = 0; j < 8; j++) tmp ^= BigInt(A[(i + j) * A_cols + col] & 0xff) << BigInt(8 * j);
        tmp = mulFx8(u & 0xff, tmp);
        for (let j = 0; j < 8; j++) A[(i + j) * A_cols + A_cols - 1] ^= Number((tmp >> BigInt(8 * j)) & 0xFn) & 0xf;
      }
      finished = finished | correct_column;
    }
  }
  return x;
}
module.exports = { EF, sampleSolution, matMul, matAdd, mulFx8, inverseF, ctCompare64, ct64IsGreaterThan, ctCompare8, mExtractElement, mVecMulAddU64, setMVL };

});

__def('_sign2', function (module, exports, __r) {
'use strict';
const { shake256, aes128CtrKeystream } = __r('_core');
const M = __r('_mayo');
const S = __r('_sign');
const { P, decode, encode, bytesToLimbs, limbsToBytes, mulF, deriveLambda, computeRhs } = M;
const M64 = 0xFFFFFFFFFFFFFFFFn;
let MVL = 5;
function setMVL(v) { MVL = v; }

// ---- compute_A ----
function transpose16x16Nibbles(A, base) {
  const even_nibbles = 0x0f0f0f0f0f0f0f0fn, even_bytes = 0x00ff00ff00ff00ffn;
  const even_2bytes = 0x0000ffff0000ffffn, even_half = 0x00000000ffffffffn;
  for (let i = 0; i < 16; i += 2) {
    const t = (((A[base + i] >> 4n) ^ A[base + i + 1]) & even_nibbles);
    A[base + i] ^= t << 4n; A[base + i + 1] ^= t;
  }
  for (let i = 0; i < 16; i += 4) {
    const t0 = ((A[base + i] >> 8n) ^ A[base + i + 2]) & even_bytes;
    const t1 = ((A[base + i + 1] >> 8n) ^ A[base + i + 3]) & even_bytes;
    A[base + i] ^= t0 << 8n; A[base + i + 1] ^= t1 << 8n;
    A[base + i + 2] ^= t0; A[base + i + 3] ^= t1;
  }
  for (let i = 0; i < 4; i++) {
    const t0 = ((A[base + i] >> 16n) ^ A[base + i + 4]) & even_2bytes;
    const t1 = ((A[base + i + 8] >> 16n) ^ A[base + i + 12]) & even_2bytes;
    A[base + i] ^= t0 << 16n; A[base + i + 8] ^= t1 << 16n;
    A[base + i + 4] ^= t0; A[base + i + 12] ^= t1;
  }
  for (let i = 0; i < 8; i++) {
    const t = ((A[base + i] >> 32n) ^ A[base + i + 8]) & even_half;
    A[base + i] ^= t << 32n; A[base + i + 8] ^= t;
  }
}
function gf16MulcXor(dst, dOff, src, sOff, n, coeff) {
  const low = 0x1111111111111111n;
  const f0 = BigInt(mulF(coeff, 1)), f1 = BigInt(mulF(coeff, 2)), f2 = BigInt(mulF(coeff, 4)), f3 = BigInt(mulF(coeff, 8));
  for (let i = 0; i < n; i++) {
    const v = src[sOff + i];
    dst[dOff + i] ^= (((v & low) * f0) ^ (((v >> 1n) & low) * f1) ^ (((v >> 2n) & low) * f2) ^ (((v >> 3n) & low) * f3)) & M64;
  }
}
function computeAcc(A, A_width, row0, col, Mm, o, mvl, bits) {
  const sh = BigInt(bits);
  for (let c = 0; c < o; c++) {
    for (let l = 0; l < mvl; l++) {
      const v = Mm[c * mvl + l];
      A[(row0 + l) * A_width + col + c] ^= BigInt.asUintN(64, v << sh);
      if (bits > 0) A[(row0 + l + 1) * A_width + col + c] ^= v >> (64n - sh);
    }
  }
}
function computeA(VtL) {
  const { m, k, o, f_tail: ft, whip_pos: wp } = P;
  const mvl = MVL;
  if (m % 16 !== 0) {
    const mask = (1n << BigInt((m % 16) * 4)) - 1n;
    for (let i = 0; i < o * k; i++) VtL[i * mvl + mvl - 1] &= mask;
  }
  const A_width = Math.ceil(o * k / 16) * 16;
  const A = new Array(A_width * Math.ceil((P.m + 7) / 8) * 2).fill(0n);
  const nLabels = k * (k + 1) / 2;
  for (let l = 0; l < nLabels; l++) {
    const row = wp[2 * l], col = wp[2 * l + 1];
    const words_to_shift = Math.floor(l / 16), bits_to_shift = 4 * (l % 16);
    computeAcc(A, A_width, words_to_shift, o * row, VtL.slice(col * mvl * o), o, mvl, bits_to_shift);
    if (row !== col) computeAcc(A, A_width, words_to_shift, o * col, VtL.slice(row * mvl * o), o, mvl, bits_to_shift);
  }
  const span = A_width * Math.ceil((m + nLabels + 15) / 16);
  for (let c = 0; c < span; c += 16) transpose16x16Nibbles(A, c);
  const ftailRows = nLabels;
  const ft_src = new Array(ftailRows).fill(0n);
  const ft_dst = new Array(ftailRows + 4).fill(0n);
  for (let c = 0; c < A_width; c += 16) {
    for (let i = 0; i < ftailRows; i++) {
      const r = m + i;
      ft_src[i] = A[Math.floor(r / 16) * A_width + c + (r % 16)];
    }
    for (let i = 0; i < ftailRows + 4; i++) ft_dst[i] = 0n;
    for (let t = 0; t < 4; t++) gf16MulcXor(ft_dst, t, ft_src, 0, ftailRows, ft[t]);
    for (let i = 0; i < ftailRows + 4 - 1; i++) {
      A[Math.floor(i / 16) * A_width + c + (i % 16)] ^= ft_dst[i];
    }
  }
  // 输出：row-major nibble 矩阵 m × A_cols
  const A_cols = k * o + 1;
  const Aout = new Uint8Array(((Math.ceil(m / 8) * 8)) * A_cols + 32);
  const Ab = limbsToBytes(A);
  for (let row = 0; row < m; row++) {
    const base = (row & ~15) * A_width / 16 + (row & 15);
    for (let c = 0; c < A_cols - 1; c += 16) {
      const len = Math.min(16, A_cols - 1 - c);
      // 官方 decode((unsigned char *)&A[base + c], ...)：c 是 uint64 列索引，
      // 每个 limb 占 8 字节，故字节偏移为 (base+c)*8。旧写法 base*8+c 会让
      // 第 2 个 16 列块起整体错位（c=0 时恰好相同，只测 Arow0 前 16 位抓不到）。
      const dec = decode(Ab.subarray((base + c) * 8), len);
      for (let j = 0; j < len; j++) Aout[A_cols * row + c + j] = dec[j];
    }
  }
  return Aout;
}
module.exports = { computeA, transpose16x16Nibbles, gf16MulcXor, setMVL };

});

__def('_sign3', function (module, exports, __r) {
'use strict';
const { shake256, aes128CtrKeystream } = __r('_core');
const M = __r('_mayo');
const S1 = __r('_sign');
const S2 = __r('_sign2');
const { P, decode, encode, bytesToLimbs, limbsToBytes, mulF, deriveLambda, computeRhs } = M;
const M64 = 0xFFFFFFFFFFFFFFFFn; let MVL = 5;
function setMVL(v) { MVL = v; }

function mVecMulAdd(inp, iOff, a, acc, aOff) {
  const x = Math.imul(a & 0xff, 0x08040201) >>> 0; const h = x & 0xf0f0f0f0;
  const tab = (x ^ (h >>> 4) ^ (h >>> 3)) >>> 0;
  const lsb = 0x1111111111111111n;
  const t0 = BigInt(tab & 0xff), t1 = BigInt((tab >> 8) & 0xf), t2 = BigInt((tab >> 16) & 0xf), t3 = BigInt((tab >> 24) & 0xf);
  for (let i = 0; i < MVL; i++) {
    const v = inp[iOff + i];
    acc[aOff + i] ^= (((v & lsb) * t0) ^ (((v >> 1n) & lsb) * t1) ^ (((v >> 2n) & lsb) * t2) ^ (((v >> 3n) & lsb) * t3)) & M64;
  }
}
function mulAddMatXMMat(mat, bs, acc, matRows, matCols, bsCols) {
  for (let r = 0; r < matRows; r++)
    for (let c = 0; c < matCols; c++)
      for (let k = 0; k < bsCols; k++)
        mVecMulAdd(bs, (c * bsCols + k) * MVL, mat[r * matCols + c], acc, (r * bsCols + k) * MVL);
}
function P1P1tTimesO(P1, O, acc) {
  const { v, o } = P; let used = 0;
  for (let r = 0; r < v; r++) {
    for (let c = r; c < v; c++) {
      if (c === r) { used++; continue; }
      for (let k = 0; k < o; k++) {
        mVecMulAdd(P1, used * MVL, O[c * o + k], acc, (r * o + k) * MVL);
        mVecMulAdd(P1, used * MVL, O[r * o + k], acc, (c * o + k) * MVL);
      }
      used++;
    }
  }
}
function computeMandVPVImplicit(Vdec, P2, P1, O, lambda) {
  const { k, v, o } = P;
  const Pv = new BigUint64Array(v * k * MVL), Pt = new BigUint64Array(v * k * MVL);
  let used = 0;
  for (let r = 0; r < v; r++) {
    for (let c = r; c < v; c++) {
      for (let j = 0; j < k; j++) {
        mVecMulAdd(P1, used * MVL, Vdec[j * v + c], Pv, (r * k + j) * MVL);
        mVecMulAdd(P1, used * MVL, Vdec[j * v + r], Pt, (c * k + j) * MVL);
      }
      used++;
    }
  }
  for (let r = 0; r < v; r++) for (let i = 0; i < MVL; i++) Pv[(r * k) * MVL + i] ^= lambda[r * MVL + i];
  const VP1V = new BigUint64Array(k * k * MVL);
  mulAddMatXMMat(Vdec, Pv, VP1V, k, v, k);
  for (let i = 0; i < v * k * MVL; i++) Pv[i] ^= Pt[i];
  const Mm = new BigUint64Array(k * o * MVL);
  for (let r = 0; r < v; r++) for (let j = 0; j < k; j++) for (let l = 0; l < o; l++)
    mVecMulAdd(Pv, (r * k + j) * MVL, O[r * o + l], Mm, (j * o + l) * MVL);
  mulAddMatXMMat(Vdec, P2, Mm, k, v, o);
  return { M: Mm, VP1V };
}
// ---- use_l=1 路线（官方 arithmetic.h 342-366）：L 已在 expandSK 中展开 ----
//   Mtmp = V * L，再往 block 0 补两项：
//     m_lambda_o_correction: block0[c] += sum_r O[r][c] * lambda[r]
//     m_lambda_oil:          block0[c] ^= lambda[v+c]
// 旧 computeMandVPVImplicit 走的是 use_l=0（隐式 L）路线，却又喂进已展开的 L，
// 等于把 (P1+P1^t)*O 重复加了一次，且两项 lambda 修正全漏 —— Mtmp 从头错到尾。
function computeMandVPV(Vdec, L, P1, O, lambda) {
  const { k, v, o } = P;
  const Pv = new BigUint64Array(v * k * MVL), Pt = new BigUint64Array(v * k * MVL);
  let used = 0;
  for (let r = 0; r < v; r++) {
    for (let c = r; c < v; c++) {
      for (let j = 0; j < k; j++) {
        mVecMulAdd(P1, used * MVL, Vdec[j * v + c], Pv, (r * k + j) * MVL);
        mVecMulAdd(P1, used * MVL, Vdec[j * v + r], Pt, (c * k + j) * MVL);
      }
      used++;
    }
  }
  for (let r = 0; r < v; r++) for (let i = 0; i < MVL; i++) Pv[(r * k) * MVL + i] ^= lambda[r * MVL + i];
  const VPV = new BigUint64Array(k * k * MVL);
  mulAddMatXMMat(Vdec, Pv, VPV, k, v, k);
  const Mm = new BigUint64Array(k * o * MVL);
  mulAddMatXMMat(Vdec, L, Mm, k, v, o);           // M = V * L
  for (let c = 0; c < o; c++) {
    for (let r = 0; r < v; r++) mVecMulAdd(lambda, r * MVL, O[r * o + c], Mm, c * MVL);
    for (let i = 0; i < MVL; i++) Mm[c * MVL + i] ^= lambda[(v + c) * MVL + i];
  }
  return { M: Mm, VPV };
}

function mComputeS(O, Vdec, x) {
  const { n, o, v, k } = P;
  const s = new Uint8Array(k * n);
  const Ox = new Uint8Array(v);
  for (let i = 0; i < k; i++) {
    S1.matMul(O, x.subarray(i * o, i * o + o), Ox, o, v, 1);
    for (let j = 0; j < v; j++) s[i * n + j] = Vdec[i * v + j] ^ Ox[j];
    for (let j = 0; j < o; j++) s[i * n + v + j] = x[i * o + j];
  }
  return s;
}
function expandSK(csk) {
  const { m, m_bytes, m_vec_limbs: mvl, v, o, k, P1_bytes, P2_bytes, pk_seed_bytes, O_bytes } = P;
  const S = shake256(csk, pk_seed_bytes + O_bytes);
  const seedPk = S.subarray(0, pk_seed_bytes);
  const O = decode(S.subarray(pk_seed_bytes), v * o);
  const ks = aes128CtrKeystream(seedPk, new Uint8Array(16), P1_bytes + P2_bytes);
  const ksP = M.unpackMVecs(ks, (P1_bytes + P2_bytes) / m_bytes, m, mvl);
  const P1 = bytesToLimbs(ksP.subarray(0, (P1_bytes / m_bytes) * mvl * 8));
  const P2 = bytesToLimbs(ksP.subarray((P1_bytes / m_bytes) * mvl * 8));
  P1P1tTimesO(P1, O, P2);   // P2 <- P2 + (P1+P1^t)*O = L
  return { P1, P2, O, seedPk };
}
function mayoSign(csk, msg, randSalt) {
  const { m, n, k, o, v, m_bytes, digest_bytes, salt_bytes, sk_seed_bytes, v_bytes, r_bytes } = P;
  const A_cols = k * o + 1;
  const { P1, P2, O } = expandSK(csk);
  const digest = shake256(msg, digest_bytes);
  const tmp = new Uint8Array(digest_bytes + salt_bytes + sk_seed_bytes + 1);
  tmp.set(digest, 0);
  tmp.set(randSalt.subarray(0, salt_bytes), digest_bytes);
  tmp.set(csk, digest_bytes + salt_bytes);
  const salt = shake256(tmp.subarray(0, digest_bytes + salt_bytes + sk_seed_bytes), salt_bytes);
  tmp.set(salt, digest_bytes);
  const tenc = shake256(tmp.subarray(0, digest_bytes + salt_bytes), m_bytes + 32);
  const t = decode(tenc.subarray(0, m_bytes), m);
  const lambda = deriveLambda(tenc.subarray(m_bytes, m_bytes + 32));
  let sol = null, Vdec = null;
  for (let ctr = 0; ctr <= 255; ctr++) {
    tmp[digest_bytes + salt_bytes + sk_seed_bytes] = ctr;
    const V = shake256(tmp, k * v_bytes + r_bytes);
    Vdec = new Uint8Array(k * v);
    for (let i = 0; i < k; i++) {
      const d = decode(V.subarray(i * v_bytes, i * v_bytes + v_bytes), v);
      for (let j = 0; j < v; j++) Vdec[i * v + j] = d[j];
    }
    const { M: Mm, VPV: VP1V } = computeMandVPV(Vdec, P2, P1, O, lambda);
    const y = computeRhs(VP1V, t);
    const A = S2.computeA(Mm);
    for (let i = 0; i < m; i++) A[(1 + i) * (k * o + 1) - 1] = 0;
    const r = decode(V.subarray(k * v_bytes), k * o);
    const x = S1.sampleSolution(A, y, r, k, o, m, A_cols);
    if (x) { sol = x; break; }
  }
  if (!sol) return null;
  const s = mComputeS(O, Vdec, sol);
  const sig = new Uint8Array(P.sig_bytes);
  const enc = encode(s);
  sig.set(enc, 0);
  sig.set(salt, P.sig_bytes - salt_bytes);
  return sig;
}
module.exports = { mayoSign, expandSK, computeMandVPV, computeMandVPVImplicit, mComputeS, P1P1tTimesO, setMVL };

});


  var M = __r('_mayo'), S1 = __r('_sign'), S2 = __r('_sign2'), S3 = __r('_sign3'), C = __r('_core');
  var API = {
    P: M.P, PARAMS: M.PARAMS,
    setParams: function (name) {
      var p = M.setParams(name);
      S1.setMVL(p.m_vec_limbs); S2.setMVL(p.m_vec_limbs); S3.setMVL(p.m_vec_limbs);
      return p;
    },
    unpackMVecs: M.unpackMVecs, packMVecs: M.packMVecs,
    core: C, deriveLambda: M.deriveLambda, calculatePS_SPS: M.calculatePS_SPS,
    computeRhs: M.computeRhs, bytesToLimbs: M.bytesToLimbs,
    limbsToBytes: M.limbsToBytes, decode: M.decode,
    keygen: M.mayoKeypairCompact,
    verify: M.mayoVerify,
    sign: S3.mayoSign,
    decode: M.decode,
    encode: M.encode
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.MAYO_PARAMS = API;
})(typeof window !== 'undefined' ? window : globalThis);
