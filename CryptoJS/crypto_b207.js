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
 * b207 · 算法 E / F / H + 模式 J / M
 *
 * 裁判口径：testvectors/b207_kat.json 的期望值全部由独立 Python 实现
 * （_gen_b207.py）产出，本文件是第二份独立实现，逐字节对拍。
 * 规范定义写在每个函数上方；未冒充「官方 KAT 对拍」。
 * ============================================================ */
(function () {
  'use strict';
  var M32 = 0xffffffff;
  function rotl(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }
  function xor4(a, b) { return [a[0]^b[0], a[1]^b[1], a[2]^b[2], a[3]^b[3]]; }
  function wordsLE(b, n) {
    n = n || 4;
    var out = [], i, t;
    for (i = 0; i < n; i++) {
      t = 0;
      for (var j = 3; j >= 0; j--) t = (t * 256 + (b[i*4+j] || 0)) >>> 0;
      out.push(t);
    }
    return out;
  }
  function packLE(w) {
    var o = new Uint8Array(w.length * 4), i, j, x;
    for (i = 0; i < w.length; i++) { x = w[i] >>> 0; for (j = 0; j < 4; j++) o[i*4+j] = (x >>> (8*j)) & 255; }
    return o;
  }
  function dblLE(k) {
    var c = (k[3] >>> 31) & 1, r = [0,0,0,0], i;
    for (i = 3; i > 0; i--) r[i] = (((k[i] << 1) | (k[i-1] >>> 31)) >>> 0);
    r[0] = (k[0] << 1) >>> 0;
    if (c) r[0] = (r[0] ^ 0x87) >>> 0;
    return r;
  }
  function chaskeyPerm(v, rounds) {
    for (var r = 0; r < rounds; r++) {
      v[0] = (v[0] + v[1]) >>> 0; v[1] = rotl(v[1], 5); v[1] = (v[1] ^ v[0]) >>> 0; v[0] = rotl(v[0], 16);
      v[2] = (v[2] + v[3]) >>> 0; v[3] = rotl(v[3], 8); v[3] = (v[3] ^ v[2]) >>> 0;
      v[0] = (v[0] + v[3]) >>> 0; v[3] = rotl(v[3], 13); v[3] = (v[3] ^ v[0]) >>> 0;
      v[2] = (v[2] + v[1]) >>> 0; v[1] = rotl(v[1], 7); v[1] = (v[1] ^ v[2]) >>> 0; v[2] = rotl(v[2], 16);
    }
    return v;
  }
  /* Chaskey ARX MAC：K1=2K、K2=2K1（GF(2^128)）；整块末块 XOR K1，
     非整块 10* 填充后 XOR K2；末状态 XOR K 取前 16 字节。12 轮 / LTS 16 轮。 */
  function chaskey(key, msg, rounds) {
    var k = wordsLE(key), k1 = dblLE(k), k2 = dblLE(k1), v = k.slice(), i, b, pad, last;
    var blocks = [];
    for (i = 0; i < msg.length; i += 16) blocks.push(msg.subarray(i, Math.min(i+16, msg.length)));
    if (!blocks.length) blocks.push(new Uint8Array(0));
    for (i = 0; i < blocks.length - 1; i++) v = chaskeyPerm(xor4(v, wordsLE(blocks[i])), rounds);
    last = blocks[blocks.length - 1];
    if (last.length === 16) {
      v = xor4(v, xor4(wordsLE(last), k1));
    } else {
      pad = new Uint8Array(16); pad.set(last); pad[last.length] = 0x80;
      v = xor4(v, xor4(wordsLE(pad), k2));
    }
    v = chaskeyPerm(v, rounds);
    return packLE(xor4(v, k));
  }

  /* ---- 内联 BLAKE2b-512（SS58 校验和用；项目无全局 blake2b） ---- */
  var B2IV = [0x6a09e667f3bcc908n, 0xbb67ae8584caa73bn, 0x3c6ef372fe94f82bn, 0xa54ff53a5f1d36f1n,
              0x510e527fade682d1n, 0x9b05688c2b3e6c1fn, 0x1f83d9abfb41bd6bn, 0x5be0cd19137e2179n];
  var B2SIG = [
    [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],
    [14,10,4,8,9,15,13,6,1,12,0,2,11,7,5,3],
    [11,8,12,0,5,2,15,13,10,14,3,6,7,1,9,4],
    [7,9,3,1,13,12,11,14,2,6,5,10,4,0,15,8],
    [9,0,5,7,2,4,10,15,14,1,11,12,6,8,3,13],
    [2,12,6,10,0,11,8,3,4,13,7,5,15,14,1,9],
    [12,5,1,15,14,13,4,10,0,7,6,3,9,2,8,11],
    [13,11,7,14,12,1,3,9,5,0,15,4,8,6,2,10],
    [6,15,14,9,11,3,0,8,12,2,13,7,1,4,10,5],
    [10,2,8,4,7,6,1,5,15,11,9,14,3,12,13,0],
    [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],
    [14,10,4,8,9,15,13,6,1,12,0,2,11,7,5,3]];
  var M64 = (1n << 64n) - 1n;
  function b2ror(x, n) { n = BigInt(n); return ((x >> n) | (x << (64n - n))) & M64; }
  function b2G(v, a, b, c, d, x, y) {
    v[a] = (v[a] + v[b] + x) & M64; v[d] = b2ror(v[d] ^ v[a], 32);
    v[c] = (v[c] + v[d]) & M64;     v[b] = b2ror(v[b] ^ v[c], 24);
    v[a] = (v[a] + v[b] + y) & M64; v[d] = b2ror(v[d] ^ v[a], 16);
    v[c] = (v[c] + v[d]) & M64;     v[b] = b2ror(v[b] ^ v[c], 63);
  }
  function b207_blake2b(msg, outlen) {
    var h = B2IV.slice(), i, q, z, w;
    h[0] = (h[0] ^ (0x01010000n | BigInt(outlen))) & M64;
    var nblk = Math.max(1, Math.ceil(msg.length / 128));
    for (var bi = 0; bi < nblk; bi++) {
      var blk = new Uint8Array(128);
      blk.set(msg.subarray(bi * 128, Math.min((bi + 1) * 128, msg.length)));
      var m = [];
      for (q = 0; q < 16; q++) {
        w = 0n;
        for (z = 7; z >= 0; z--) w = (w << 8n) | BigInt(blk[q * 8 + z]);
        m.push(w);
      }
      var v = h.concat(B2IV), t = BigInt(Math.min((bi + 1) * 128, msg.length));
      v[12] = (v[12] ^ t) & M64;
      if (bi === nblk - 1) v[14] = (v[14] ^ M64) & M64;
      for (var r = 0; r < 12; r++) {
        var s = B2SIG[r];
        b2G(v,0,4,8,12,m[s[0]],m[s[1]]);  b2G(v,1,5,9,13,m[s[2]],m[s[3]]);
        b2G(v,2,6,10,14,m[s[4]],m[s[5]]); b2G(v,3,7,11,15,m[s[6]],m[s[7]]);
        b2G(v,0,5,10,15,m[s[8]],m[s[9]]); b2G(v,1,6,11,12,m[s[10]],m[s[11]]);
        b2G(v,2,7,8,13,m[s[12]],m[s[13]]); b2G(v,3,4,9,14,m[s[14]],m[s[15]]);
      }
      for (q = 0; q < 8; q++) h[q] = (h[q] ^ v[q] ^ v[q + 8]) & M64;
    }
    var out = new Uint8Array(outlen);
    for (q = 0; q < outlen; q++) out[q] = Number((h[Math.floor(q / 8)] >> BigInt(8 * (q % 8))) & 255n);
    return out;
  }

  /* RC4-drop：标准 RC4 KSA/PRGA，丢弃前 drop 字节密钥流后再异或。 */
  function rc4drop(key, data, drop) {
    var S = new Uint8Array(256), i, j = 0, t;
    for (i = 0; i < 256; i++) S[i] = i;
    for (i = 0; i < 256; i++) { j = (j + S[i] + key[i % key.length]) & 255; t = S[i]; S[i] = S[j]; S[j] = t; }
    i = j = 0;
    for (var d = 0; d < drop; d++) { i = (i+1)&255; j = (j+S[i])&255; t=S[i];S[i]=S[j];S[j]=t; }
    var out = new Uint8Array(data.length);
    for (var q = 0; q < data.length; q++) {
      i = (i+1)&255; j = (j+S[i])&255; t=S[i];S[i]=S[j];S[j]=t;
      out[q] = data[q] ^ S[(S[i]+S[j])&255];
    }
    return out;
  }
  var B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  function b58enc(b) {
    var z = 0, i, s = '', arr = Array.prototype.slice.call(b), out = [], n, r;
    while (z < arr.length && arr[z] === 0) z++;
    for (i = z; i < arr.length; i++) out.push(arr[i]);
    /* 大整数除法（Base58 逐位），避免依赖 BigInt 之外的环境 */
    var digs = [];
    for (i = 0; i < out.length; i++) {
      var carry = out[i];
      for (var d = 0; d < digs.length; d++) { carry += digs[d] * 256; digs[d] = carry % 58; carry = Math.floor(carry / 58); }
      while (carry > 0) { digs.push(carry % 58); carry = Math.floor(carry / 58); }
    }
    for (i = digs.length - 1; i >= 0; i--) s += B58[digs[i]];
    return '1'.repeat(z) + s;
  }
  function b58dec(str) {
    var s = String(str), z = 0, i, digs = [], out = [], carry, d, j;
    while (z < s.length && s[z] === '1') z++;
    for (i = 0; i < s.length; i++) digs.push(B58.indexOf(s[i]));
    /* 逐位 58 进制 → 256 进制 */
    var bytes = [];
    for (i = 0; i < digs.length; i++) {
      carry = digs[i];
      for (j = 0; j < bytes.length; j++) { carry += bytes[j] * 58; bytes[j] = carry & 255; carry >>= 8; }
      while (carry > 0) { bytes.push(carry & 255); carry >>= 8; }
    }
    for (i = bytes.length - 1; i >= 0; i--) out.push(bytes[i]);
    return new Uint8Array(new Array(z).fill(0).concat(out));
  }
  function crc16X(data) {
    var crc = 0, i, k;
    for (i = 0; i < data.length; i++) {
      crc ^= (data[i] << 8); crc &= 0xffff;
      for (k = 0; k < 8; k++) crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xffff) : ((crc << 1) & 0xffff);
    }
    return crc;
  }
  /* StrKey（Stellar / XRP）：version(1) ‖ payload(32) ‖ CRC16-XModem(2, LE) → Base58 */
  function strkeyEnc(ver, payload) {
    var raw = new Uint8Array(1 + payload.length + 2), i;
    raw[0] = ver; for (i = 0; i < payload.length; i++) raw[1+i] = payload[i];
    var c = crc16X(raw.subarray(0, raw.length - 2));
    raw[raw.length-2] = c & 255; raw[raw.length-1] = (c >>> 8) & 255;
    return b58enc(raw);
  }
  function strkeyDec(s) {
    var raw = b58dec(s), body = raw.subarray(0, raw.length-2);
    var c = crc16X(body), want = raw[raw.length-2] | (raw[raw.length-1] << 8);
    if (c !== want) throw new Error('StrKey CRC16-XModem 校验失败');
    return { ver: raw[0], payload: raw.subarray(1, raw.length-2) };
  }
  /* SS58（Polkadot）：prefix(1) ‖ pubkey(32) ‖ blake2b-512("SS58PRE"‖body)[:2] → Base58。
     blake2b-512 由已上线全局函数提供；若不可用则明确报错，不静默降级。 */
  function ss58Enc(pre, pub) {
    var body = new Uint8Array(1 + pub.length), i;
    body[0] = pre; for (i = 0; i < pub.length; i++) body[1+i] = pub[i];
    var pre_bytes = [83,83,53,56,80,82,69], msg = new Uint8Array(pre_bytes.length + body.length);
    for (i = 0; i < pre_bytes.length; i++) msg[i] = pre_bytes[i];
    msg.set(body, pre_bytes.length);
    var h = b207_blake2b(msg, 64), raw = new Uint8Array(body.length + 2);
    raw.set(body); raw[body.length] = h[0]; raw[body.length+1] = h[1];
    return b58enc(raw);
  }
  function ss58Dec(s) {
    var raw = b58dec(s), body = raw.subarray(0, raw.length-2);
    var pre_bytes = [83,83,53,56,80,82,69], msg = new Uint8Array(pre_bytes.length + body.length), i;
    for (i = 0; i < pre_bytes.length; i++) msg[i] = pre_bytes[i];
    msg.set(body, pre_bytes.length);
    var h = b207_blake2b(msg, 64);
    if (h[0] !== raw[raw.length-2] || h[1] !== raw[raw.length-1]) throw new Error('SS58 校验和失败');
    return { prefix: body[0], pub: body.subarray(1) };
  }
  /* PMAC（Rogaway，整块消息路径）：L=E_K(0)，L_i=dbl(L_{i-1})，
     Σ=⊕E_K(m_i⊕L_i)，末块整块时 tag=E_K(m_n⊕L_n⊕Σ)。 */
  function dblBE(L) {
    var out = new Uint8Array(16), c = L[0] >>> 7, i;
    for (i = 0; i < 15; i++) out[i] = ((L[i] << 1) | (L[i+1] >>> 7)) & 255;
    out[15] = (L[15] << 1) & 255;
    if (c) out[15] ^= 0x87;
    return out;
  }
  function pmac(key, msg) {
    var E = aesMakeBlockFn(key).enc, L = E(new Uint8Array(16)), Ls = [L], i;
    for (i = 0; i < 64; i++) Ls.push(dblBE(Ls[i]));
    var blocks = [];
    for (i = 0; i < msg.length; i += 16) blocks.push(msg.subarray(i, i+16));
    if (!blocks.length) blocks.push(new Uint8Array(16));
    var sigma = new Uint8Array(16), y, a, b;
    for (i = 0; i < blocks.length - 1; i++) {
      a = new Uint8Array(16); for (b = 0; b < 16; b++) a[b] = blocks[i][b] ^ Ls[i][b];
      y = E(a); for (b = 0; b < 16; b++) sigma[b] ^= y[b];
    }
    var last = blocks[blocks.length-1];
    if (last.length !== 16) throw new Error('PMAC 本条目仅接受 16 字节整块消息');
    var x = new Uint8Array(16);
    for (b = 0; b < 16; b++) x[b] = last[b] ^ Ls[blocks.length-1][b] ^ sigma[b];
    return E(x);
  }
  /* XCBC（Black–Rogaway）：K1/K2/K3 = E_K(0x01/0x02/0x03 ×16)；
     CBC-MAC(K1)，整块末块 XOR K2、非整块 10* 填充后 XOR K3。 */
  function xcbc(key, msg) {
    var E = aesMakeBlockFn(key).enc, i, t, b;
    function constBlock(v) { var x = new Uint8Array(16); for (var j=0;j<16;j++) x[j]=v; return x; }
    var K1 = E(constBlock(1)), K2 = E(constBlock(2)), K3 = E(constBlock(3));
    var blocks = [];
    for (i = 0; i < msg.length; i += 16) blocks.push(msg.subarray(i, Math.min(i+16, msg.length)));
    if (!blocks.length) blocks.push(new Uint8Array(0));
    var y = new Uint8Array(16);
    for (i = 0; i < blocks.length - 1; i++) {
      t = new Uint8Array(16);
      for (b = 0; b < 16; b++) t[b] = blocks[i][b] ^ y[b];
      y = E(t);
    }
    var last = blocks[blocks.length-1], x = new Uint8Array(16);
    if (last.length === 16) {
      for (b = 0; b < 16; b++) x[b] = last[b] ^ K2[b] ^ y[b];
    } else {
      var pad = new Uint8Array(16); pad.set(last); pad[last.length] = 0x80;
      for (b = 0; b < 16; b++) x[b] = pad[b] ^ K3[b] ^ y[b];
    }
    return E(x);
  }
  /* LUKS2 头解析：magic/version/label/cipher/AF/KDF/segment/uuid 只读解析，不解密。 */
  function luks2Parse(data) {
    var d = data instanceof Uint8Array ? data : new Uint8Array(data), i;
    if (d.length < 4096 + 2) throw new Error('LUKS2 头不足 4098 字节');
    var magic = '';
    for (i = 0; i < 6; i++) magic += String.fromCharCode(d[i]);
    if (!(d[0]===76&&d[1]===85&&d[2]===75&&d[3]===83&&d[4]===0xba&&d[5]===0xbe))
      throw new Error('不是 LUKS2 头（magic 不符）');
    var ver = (d[6]<<8)|d[7];
    if (ver !== 2) throw new Error('LUKS 版本不是 2');
    var txt = '', end = Math.min(d.length, 4096 + 12288);
    for (i = 4096; i < end && d[i] !== 0; i++) txt += String.fromCharCode(d[i]);
    var m;
    try { m = JSON.parse(txt); } catch (e) { throw new Error('LUKS2 JSON area 不是合法 JSON'); }
    var ks = m.keyslots && m.keyslots['0'], seg = m.segments && m.segments['0'];
    if (!ks || !seg) throw new Error('LUKS2 JSON 缺 keyslot 0 / segment 0');
    return {
      magic: magic, version: ver, label: String(m.label || ''), uuid: String(m.uuid || ''),
      cipher: String(seg.encryption || ''), af_hash: String(ks.af && ks.af.hash || ''),
      af_stripes: Number(ks.af && ks.af.stripes || 0), kdf: String(ks.kdf && ks.kdf.type || ''),
      kdf_time: Number(ks.kdf && ks.kdf.time || 0), salt: String(ks.kdf && ks.kdf.salt || ''),
      segment_offset: Number(seg.offset || 0)
    };
  }
  /* ESSIV salt = Hash(主密钥)。sha256/sha512 用已上线摘要；sm3 走全局函数。 */
  function essivSalt(key, hashname) {
    if (hashname !== 'sha256') throw new Error('ESSIV 当前只接 sha256 后端');
    var fn = typeof sha256Bytes === 'function' ? sha256Bytes : (window.sha256Bytes);
    if (typeof fn !== 'function') throw new Error('ESSIV 需要 sha256Bytes 摘要内核');
    var r = fn(key);
    return r instanceof Uint8Array ? r : new Uint8Array(r);
  }

  /* ---------- 测试钩子（供 t_b207.js 逐字节对拍，UI 不直接调用） ---------- */
  window.__b207Test = {
    chaskey: chaskey, rc4drop: rc4drop, strkeyEnc: strkeyEnc, strkeyDec: strkeyDec,
    ss58Enc: ss58Enc, ss58Dec: ss58Dec, pmac: pmac, xcbc: xcbc,
    luks2Parse: luks2Parse, essivSalt: essivSalt,
    b58enc: b58enc, b58dec: b58dec, crc16X: crc16X
  };

  function H(s) { return hexToBytes(String(s).replace(/[\s,:_-]/g, '')); }
  function X(b) { return bytesToHex(b instanceof Uint8Array ? b : new Uint8Array(b)); }
  function B(v) { return v instanceof Uint8Array ? v : new Uint8Array(v); }

  /* ===== 算法 E · RC4-drop ===== */
  [1536, 3072].forEach(function (drop) {
    reg({ id: 'rc4-drop' + drop, name: 'RC4-drop' + drop, group: '对称加密', stream: true, key: true,
      keyLabel: '密钥（Hex，1–32 字节）', oneway: false,
      info: 'RC4 的 drop-' + drop + ' 变体：标准 RC4 KSA/PRGA 后丢弃前 ' + drop + ' 字节密钥流再异或，用于规避 RC4 初期密钥流偏差。与已上线 RC4 密文不兼容。逐字节对拍由独立 Python 裁判（b207_kat.json）完成。注意 RC4 本身已不推荐用于新系统，本条目仅供兼容与教学。',
      enc: function (b, k) { return bytesOut(rc4drop(H(k), B(b), drop), 'hex'); },
      dec: function (b, k) { var d = (typeof b === 'string') ? H(b) : B(b); return bytesOut(rc4drop(H(k), d, drop), 'hex'); } });
  });

  /* ===== 算法 F · Chaskey ===== */
  [[12, 'chaskey', 'Chaskey-12'], [16, 'chaskey-lts', 'Chaskey-LTS']].forEach(function (t) {
    reg({ id: t[1], name: t[2] + ' MAC', group: '认证加密', key: true, oneway: true,
      keyLabel: '密钥（Hex，16 字节）',
      info: t[2] + '：基于 ARX 置换的轻量 MAC（' + t[0] + ' 轮）。子密钥 K1=2K、K2=2K1（GF(2^128)），整块末块 XOR K1、非整块 10* 填充后 XOR K2，末状态 XOR K 输出 16 字节标签。本批为独立双实现裁判，官方 KAT 待补。',
      enc: function (b, k) { return bytesOut(chaskey(H(k), B(b), t[0]), 'hex'); },
      dec: function () { throw new Error(t[2] + ' 是单向 MAC，不支持解密'); } });
  });

  /* ===== 算法 H · 钱包地址 ===== */
  reg({ id: 'strkey', name: 'StrKey（Stellar / XRP）', group: '编码', key: false, param: true,
    paramLabel: '版本字节（十进制，默认 48 = Ed25519 公钥 G…）', oneway: false,
    info: 'Stellar / XRP StrKey：version(1) ‖ payload(32) ‖ CRC16-XModem(2, LE) 再做 Base58。编码/解码双向，CRC 不符明确报错。独立 Python 裁判逐字节对拍。',
    enc: function (b, k, p) { var ver = parseInt(String(p || '48'), 10); if (isNaN(ver)) ver = 48; return strkeyEnc(ver, B(b)); },
    dec: function (b) { var s = String(b), d = strkeyDec(s); return bytesOut(d.payload, 'hex'); } });
  reg({ id: 'ss58', name: 'SS58（Polkadot 地址）', group: '编码', key: false, param: true,
    paramLabel: '地址前缀（十进制，默认 0 = Polkadot）', oneway: false,
    info: 'Polkadot SS58：prefix(1) ‖ pubkey(32) ‖ blake2b-512("SS58PRE"‖body) 前 2 字节校验和，再做 Base58。校验和不符明确报错。独立 Python 裁判逐字节对拍。',
    enc: function (b, k, p) { var pre = parseInt(String(p || '0'), 10); if (isNaN(pre)) pre = 0; return ss58Enc(pre, B(b)); },
    dec: function (b) { return bytesOut(ss58Dec(String(b)).pub, 'hex'); } });

  /* ===== 模式 J · PMAC / XCBC ===== */
  reg({ id: 'pmac', name: 'PMAC（AES-128 并行 MAC）', group: '认证加密', key: true, oneway: true,
    keyLabel: '密钥（Hex，16 字节）',
    info: 'Rogaway PMAC：L=E_K(0)，L_i=dbl(L_{i-1})，Σ=⊕E_K(m_i⊕L_i)，末块整块时 tag=E_K(m_n⊕L_n⊕Σ)。可并行认证。本条目仅接受 16 字节整块消息；非整块请先用填充。独立双实现裁判。',
    enc: function (b, k) { return bytesOut(pmac(H(k), B(b)), 'hex'); },
    dec: function () { throw new Error('PMAC 是单向 MAC，不支持解密'); } });
  reg({ id: 'xcbc', name: 'XCBC-MAC（AES-128）', group: '认证加密', key: true, oneway: true,
    keyLabel: '密钥（Hex，16 字节）',
    info: 'Black–Rogaway XCBC：K1/K2/K3 = E_K(0x01/0x02/0x03 ×16)，CBC-MAC(K1)，整块末块 XOR K2、非整块 10* 填充后 XOR K3。任意长度消息无需额外分组填充。独立双实现裁判。',
    enc: function (b, k) { return bytesOut(xcbc(H(k), B(b)), 'hex'); },
    dec: function () { throw new Error('XCBC-MAC 是单向 MAC，不支持解密'); } });

  /* ===== 模式 M · LUKS2 头解析 / ESSIV ===== */
  reg({ id: 'luks2-hdr', name: 'LUKS2 头解析（只读）', group: '密钥工具', key: false, oneway: true,
    info: 'LUKS2 on-disk 头只读解析：校验 magic/version，读出 JSON area 的 label / uuid / cipher / AF 参数 / Argon2 KDF / segment offset。不解密、不改动磁盘。独立 Python 构造样本逐字段对拍。',
    enc: function (b) { var d = (typeof b === 'string') ? H(b) : B(b); return JSON.stringify(luks2Parse(d)); },
    dec: function () { throw new Error('LUKS2 头解析是单向只读操作'); } });
  reg({ id: 'essiv-sha256', name: 'ESSIV salt（SHA-256）', group: '密钥工具', key: true, oneway: true,
    keyLabel: '主密钥（Hex）',
    info: 'ESSIV（Encrypted Salt-Sector IV）：IV salt = SHA-256(主密钥)，复用页面已上线的 sha256Bytes 内核。供 CBC-ESSIV / dm-crypt 复用；本条目只输出 salt，不做加密。独立 Python 裁判逐字节对拍。',
    enc: function (b, k) { return bytesOut(essivSalt(H(k), 'sha256'), 'hex'); },
    dec: function () { throw new Error('ESSIV salt 是单向派生，不支持解密'); } });
})();
