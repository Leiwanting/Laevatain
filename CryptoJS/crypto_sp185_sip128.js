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
  var G = '单向哈希';

  
  var MSK = 0xffffffffffffffffn;
  function le64(b, o) {
    var x = 0n;
    for (var i = 7; i >= 0; i--) x = (x << 8n) | BigInt(b[o + i] & 255);
    return x;
  }
  function rot(x, n) { return ((x << BigInt(n)) | (x >> BigInt(64 - n))) & MSK; }
  function siphash128(key, msg, c, d) {
    if (!key || key.length !== 16) throw new Error('SipHash 密钥必须 16 字节');
    var k0 = le64(key, 0), k1 = le64(key, 8);
    var v = [k0 ^ 0x736f6d6570736575n, k1 ^ 0x646f72616e646f6dn,
             k0 ^ 0x6c7967656e657261n, k1 ^ 0x7465646279746573n];
    v[1] ^= 0xeen;                                   
    function rnd() {
      v[0] = (v[0] + v[1]) & MSK; v[1] = rot(v[1], 13); v[1] ^= v[0]; v[0] = rot(v[0], 32);
      v[2] = (v[2] + v[3]) & MSK; v[3] = rot(v[3], 16); v[3] ^= v[2];
      v[0] = (v[0] + v[3]) & MSK; v[3] = rot(v[3], 21); v[3] ^= v[0];
      v[2] = (v[2] + v[1]) & MSK; v[1] = rot(v[1], 17); v[1] ^= v[2]; v[2] = rot(v[2], 32);
    }
    var n = msg.length, i = 0, r;
    for (; n - i >= 8; i += 8) {
      var m = le64(msg, i);
      v[3] ^= m; for (r = 0; r < c; r++) rnd(); v[0] ^= m;
    }
    var t = new Uint8Array(8), rem = n - i;
    for (var j = 0; j < rem; j++) t[j] = msg[i + j];
    t[7] = n & 0xff;                              
    var bb = le64(t, 0);
    v[3] ^= bb; for (r = 0; r < c; r++) rnd(); v[0] ^= bb;
    v[2] ^= 0xeen;                                
    for (r = 0; r < d; r++) rnd();
    var out = new Uint8Array(16);
    var o1 = (v[0] ^ v[1] ^ v[2] ^ v[3]) & MSK;
    for (var q = 0; q < 8; q++) { out[q] = Number(o1 & 0xffn); o1 >>= 8n; }
    v[1] ^= 0xddn;                                
    for (r = 0; r < d; r++) rnd();
    var o2 = (v[0] ^ v[1] ^ v[2] ^ v[3]) & MSK;
    for (q = 0; q < 8; q++) { out[8 + q] = Number(o2 & 0xffn); o2 >>= 8n; }
    return out;
  }
  function parseSipKey(k) {
    var s = String(k || '').trim().replace(/\s/g, '');
    if (!s) throw new Error('请在密钥栏填 16 字节密钥（32 个十六进制字符）');
    if (!/^[0-9a-fA-F]+$/.test(s) || s.length % 2) throw new Error('密钥须为偶数位十六进制');
    var b = hexToBytes(s);
    if (b.length !== 16) throw new Error('SipHash 密钥必须 16 字节（当前 ' + b.length + '）');
    return b;
  }
  function sipEnc(c, d) {
    return function (b, k, p, fmt) { return bytesOut(siphash128(parseSipKey(k), b, c, d), fmt); };
  }
  oneway({ id: 'siphash128-24', name: 'SipHash-128-2-4（128 位 PRF）', group: G, key: true, param: false,
    keyLabel: '16 字节密钥（32 个十六进制字符）',
    info: 'SipHash 的 128 位输出变体（c=2, d=4），官方 veorq/SipHash siphash.c outlen=16 分支。密钥 16 字节，输出 16 字节。与已上线的 SipHash-2-4（64 位）不互通。它不是加密哈希，不能替代 SHA-256。',
    enc: sipEnc(2, 4) });
  oneway({ id: 'siphash128-48', name: 'SipHash-128-4-8（128 位 PRF）', group: G, key: true, param: false,
    keyLabel: '16 字节密钥（32 个十六进制字符）',
    info: 'SipHash 的 128 位输出变体（c=4, d=8），与 SipHash-128-2-4 同为 16 字节输出但轮数不同、结果不同。参照 veorq/SipHash 官方实现以 -DcROUNDS=4 -DdROUNDS=8 编译产出的 64 组 KAT。',
    enc: sipEnc(4, 8) });

  
  function splitTuple(b) {
    

    if (!b.length) return [];
    var out = [], cur = [];
    for (var i = 0; i < b.length; i++) {
      if (b[i] === 0x7c) { out.push(new Uint8Array(cur)); cur = []; }
      else cur.push(b[i]);
    }
    out.push(new Uint8Array(cur));
    return out;
  }
  function concatAll(arrs) {
    var n = 0, i;
    for (i = 0; i < arrs.length; i++) n += arrs[i].length;
    var o = new Uint8Array(n), p = 0;
    for (i = 0; i < arrs.length; i++) { o.set(arrs[i], p); p += arrs[i].length; }
    return o;
  }
  function parseOutLen(p, dflt) {
    var n = parseInt(String(p || '').split(',')[0], 10);
    if (isNaN(n) || n < 1 || n > 4096) n = dflt;
    return n;
  }
  

  function parseS(k) {
    var s = String(k || '');
    if (s.indexOf('hex:') === 0) {
      var h = s.slice(4).replace(/\s/g, '');
      if (!/^[0-9a-fA-F]*$/.test(h) || h.length % 2) throw new Error('hex: 后须为偶数位十六进制');
      return hexToBytes(h);
    }
    return strToBytes(s);
  }
  

  function tupleHashElements(els, S, L, sec) {
    var parts = [];
    els.forEach(function (el) { parts.push(leftEncode(el.length * 8), el); });
    parts.push(rightEncode(L * 8));
    var data = concatAll(parts);
    return sec === 256 ? cshake256Digest(data, L, strToBytes('TupleHash'), S)
                       : cshake128Digest(data, L, strToBytes('TupleHash'), S);
  }
  function tupleHash(b, k, p, sec, dflt, sOverride) {
    var L = parseOutLen(p, dflt);
    var S = sOverride || parseS(k);
    return tupleHashElements(splitTuple(b), S, L, sec);
  }
  function parallelHash(b, k, p, sec, dflt, sOverride) {
    var ps = String(p || '').split(',');
    var L = parseInt(ps[0], 10); if (isNaN(L) || L < 1 || L > 4096) L = dflt;
    var B = parseInt(ps[1], 10); if (isNaN(B) || B < 8) B = 128;
    
    if ((B & (B - 1)) !== 0) throw new Error('块大小 B 必须是 2 的幂（XKCP 官方实现约束，如 128 / 256 / 512）');
    var S = sOverride || parseS(k);
    var capBytes = sec === 256 ? 64 : 32;
    var shake = sec === 256 ? shake256Digest : shake128Digest;
    var nBlocks = Math.ceil(b.length / B);
    var parts = [leftEncode(B)];
    for (var i = 0; i < nBlocks; i++) {
      var block = b.subarray(i * B, Math.min((i + 1) * B, b.length));
      parts.push(shake(block, capBytes));
    }
    parts.push(rightEncode(nBlocks), rightEncode(L * 8));
    var data = concatAll(parts);
    return sec === 256 ? cshake256Digest(data, L, strToBytes('ParallelHash'), S)
                       : cshake128Digest(data, L, strToBytes('ParallelHash'), S);
  }

  oneway({ id: 'tuplehash128', name: 'TupleHash128（SP 800-185）', group: G, key: true, keyOptional: true, param: true,
    keyLabel: '定制串 S（可选）', paramLabel: '输出字节数（默认 32）',
    info: 'NIST SP 800-185 元组哈希，各元素按长度前缀编码后一起哈希，天然抗「拼接歧义」。输入栏用竖线 | 分隔多个元素（如 aa|bb|cc），密钥栏填定制串 S，参数栏填输出字节数。裁判为 XKCP 官方 SP800-185.c 编译产出的 54 组 KAT。',
    enc: function (b, k, p, fmt) { return bytesOut(tupleHash(b, k, p, 128, 32), fmt); } });
  oneway({ id: 'tuplehash256', name: 'TupleHash256（SP 800-185）', group: G, key: true, keyOptional: true, param: true,
    keyLabel: '定制串 S（可选）', paramLabel: '输出字节数（默认 64）',
    info: 'TupleHash 的 256 位安全版本（cSHAKE256 内核，默认输出 64 字节）。输入栏用 | 分隔元素，密钥栏填定制串 S。与 TupleHash128 结果不互通。',
    enc: function (b, k, p, fmt) { return bytesOut(tupleHash(b, k, p, 256, 64), fmt); } });
  oneway({ id: 'parallelhash128', name: 'ParallelHash128（SP 800-185）', group: G, key: true, keyOptional: true, param: true,
    keyLabel: '定制串 S（可选）', paramLabel: '输出字节数,块大小B（默认 32,128）',
    info: 'NIST SP 800-185 可并行哈希：消息按 B 字节分块，各块独立 SHAKE128 取 32 字节摘要，再串接做 cSHAKE128。输入栏填消息，密钥栏填定制串 S，参数栏可写「32,128」指定输出长度与块大小。B 必须是 2 的幂（XKCP 官方实现约束）。裁判为 XKCP 官方实现编译产出的 72 组 KAT。',
    enc: function (b, k, p, fmt) { return bytesOut(parallelHash(b, k, p, 128, 32), fmt); } });
  oneway({ id: 'parallelhash256', name: 'ParallelHash256（SP 800-185）', group: G, key: true, keyOptional: true, param: true,
    keyLabel: '定制串 S（可选）', paramLabel: '输出字节数,块大小B（默认 64,128）',
    info: 'ParallelHash 的 256 位安全版本（各块 SHAKE256 取 64 字节摘要，外层 cSHAKE256，默认输出 64 字节）。与 ParallelHash128 结果不互通。',
    enc: function (b, k, p, fmt) { return bytesOut(parallelHash(b, k, p, 256, 64), fmt); } });

  if (typeof window !== 'undefined') {
    window.__LSCT_B202 = {
      siphash128: siphash128,
      tupleHash: tupleHash,
      tupleHashElements: tupleHashElements,
      parallelHash: parallelHash,
      leftEncode: leftEncode,
      rightEncode: rightEncode
    };
  }
})();
