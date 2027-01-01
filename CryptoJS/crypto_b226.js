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
  function H(s) { return hexToBytes(String(s).replace(/[\s,:_-]/g, '')); }
  function XH(b) { return bytesToHex(b instanceof Uint8Array ? b : new Uint8Array(b)); }
  function BV(v) { return v instanceof Uint8Array ? v : new Uint8Array(v); }
  function XO(a, b) { var o = new Uint8Array(a.length), i; for (i = 0; i < a.length; i++) o[i] = a[i] ^ b[i]; return o; }
  function cat(a, b) { var o = new Uint8Array(a.length + b.length); o.set(a, 0); o.set(b, a.length); return o; }
  function Z(n) { return new Uint8Array(n); }
  var M32 = function (x) { return x >>> 0; };
  function rotr(x, n) { return ((x >>> n) | (x << (32 - n))) >>> 0; }
  function rotl(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }

  
  function triviumKs(key, iv, n) {
    var s = Z(288), i, step, t1, t2, t3, z, cur = 0, bit = 0, p = 0, out = Z(n), kb = 0n, vb = 0n;
    if (key.length !== 10 || iv.length !== 10) throw new Error('Trivium 需 80 位密钥与 80 位 IV（各 10 字节）');
    for (i = key.length - 1; i >= 0; i--) kb = (kb << 8n) | BigInt(key[i]);
    for (i = iv.length - 1; i >= 0; i--) vb = (vb << 8n) | BigInt(iv[i]);
    for (i = 0; i < 80; i++) {
      s[i] = Number((kb >> BigInt(79 - i)) & 1n);
      s[93 + i] = Number((vb >> BigInt(79 - i)) & 1n);
    }
    s[285] = s[286] = s[287] = 1;
    for (step = 0; step < 1152 + n * 8; step++) {
      t1 = s[65] ^ s[92]; t2 = s[161] ^ s[176]; t3 = s[242] ^ s[287];
      z = t1 ^ t2 ^ t3;
      if (step >= 1152) { cur |= z << bit; bit++; if (bit === 8) { out[p++] = cur; cur = 0; bit = 0; } }
      t1 ^= (s[90] & s[91]) ^ s[170];
      t2 ^= (s[174] & s[175]) ^ s[263];
      t3 ^= (s[285] & s[286]) ^ s[68];
      for (i = 92; i > 0; i--) s[i] = s[i - 1]; s[0] = t3;
      for (i = 176; i > 93; i--) s[i] = s[i - 1]; s[93] = t1;
      for (i = 287; i > 177; i--) s[i] = s[i - 1]; s[177] = t2;
    }
    return out;
  }
  function triviumCrypt(key, iv, data) { return XO(data, triviumKs(key, iv, data.length)); }

  
  function F1(x) { return (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) >>> 0; }
  function F2(x) { return (rotr(x, 17) ^ rotr(x, 19) ^ (x >>> 10)) >>> 0; }
  function H1(Q, x) { return (Q[x & 255] + Q[256 + ((x >>> 16) & 255)]) >>> 0; }
  function H2(P, x) { return (P[x & 255] + P[256 + ((x >>> 16) & 255)]) >>> 0; }
  function G1(P, i) { return ((rotr(P[(i + 509) % 512], 10) ^ rotr(P[(i + 1) % 512], 23)) + rotr(P[(i + 502) % 512], 8)) >>> 0; }
  function G2(Q, i) { return ((rotl(Q[(i + 509) % 512], 10) ^ rotl(Q[(i + 1) % 512], 23)) + rotl(Q[(i + 502) % 512], 8)) >>> 0; }
  function hc128Init(key, iv) {
    var K = [], V = [], i, W = new Uint32Array(1280);
    if (key.length !== 16 || iv.length !== 16) throw new Error('HC-128 需 16 字节密钥与 16 字节 IV');
    for (i = 0; i < 4; i++) {
      K.push((key[4 * i] | key[4 * i + 1] << 8 | key[4 * i + 2] << 16 | key[4 * i + 3] << 24) >>> 0);
      V.push((iv[4 * i] | iv[4 * i + 1] << 8 | iv[4 * i + 2] << 16 | iv[4 * i + 3] << 24) >>> 0);
    }
    for (i = 0; i < 8; i++) W[i] = K[i % 4];
    for (i = 8; i < 16; i++) W[i] = V[(i - 8) % 4];
    for (i = 16; i < 1280; i++) W[i] = (F2(W[i - 2]) + W[i - 7] + F1(W[i - 15]) + W[i - 16] + i) >>> 0;
    var P = W.slice(256, 768), Q = W.slice(768, 1280);
    for (i = 0; i < 512; i++) P[i] = ((P[i] + G1(P, i)) ^ H1(Q, P[(i + 500) % 512])) >>> 0;
    for (i = 0; i < 512; i++) Q[i] = ((Q[i] + G2(Q, i)) ^ H2(P, Q[(i + 500) % 512])) >>> 0;
    return { P: P, Q: Q };
  }
  function hc128Ks(st, n) {
    var P = st.P, Q = st.Q, out = Z(n), p = 0, i = 0, j, s, b;
    while (p < n) {
      j = i % 512;
      if (i % 1024 < 512) { P[j] = (P[j] + G1(P, j)) >>> 0; s = (P[j] ^ H1(Q, P[(j + 500) % 512])) >>> 0; }
      else { Q[j] = (Q[j] + G2(Q, j)) >>> 0; s = (Q[j] ^ H2(P, Q[(j + 500) % 512])) >>> 0; }
      for (b = 0; b < 4 && p < n; b++) out[p++] = (s >>> (8 * b)) & 255;
      i++;
    }
    return out;
  }

  
  function lightmac(key, msg, taglen) {
    if (key.length !== 16) throw new Error('LightMAC 需 AES-128 的 16 字节密钥');
    var A = aesMakeBlockFn(key), K2 = A.enc(Z(16)), A2 = aesMakeBlockFn(K2);
    var BLK = 12, blocks = [], i, j;
    for (i = 0; i < msg.length; i += BLK) blocks.push(msg.subarray(i, Math.min(i + BLK, msg.length)));
    if (!blocks.length) blocks.push(Z(0));
    var full = msg.length > 0 && msg.length % BLK === 0, V = Z(16);
    for (i = 0; i < blocks.length; i++) {
      var inp = Z(16), c = i + 1, last = i === blocks.length - 1;
      inp[0] = (c >>> 24) & 255; inp[1] = (c >>> 16) & 255; inp[2] = (c >>> 8) & 255; inp[3] = c & 255;
      if (last && !full) { inp.set(blocks[i], 4); inp[4 + blocks[i].length] = 0x80; }
      else inp.set(blocks[i], 4);
      var e = A.enc(inp);
      for (j = 0; j < 16; j++) V[j] ^= e[j];
    }
    V[15] ^= full ? 0x01 : 0x02;
    return A2.enc(V).subarray(0, taglen || 16);
  }

  
  function utf8Bytes(s) {
    var o = [], i, c, c2, cp;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c < 0x80) o.push(c);
      else if (c < 0x800) { o.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        c2 = s.charCodeAt(i + 1);
        if (c2 >= 0xdc00 && c2 <= 0xdfff) {
          cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00); i++;
          o.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
        } else o.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      } else o.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return new Uint8Array(o);
  }
  function jcsBytes(text) {
    var v = JSON.parse(text);
    function ser(x) {
      if (x === null) return 'null';
      if (x === true) return 'true';
      if (x === false) return 'false';
      if (typeof x === 'number') {
        if (!isFinite(x)) throw new Error('JCS: I-JSON 不允许 NaN/Infinity');
        return String(x);
      }
      if (typeof x === 'string') return JSON.stringify(x);
      if (Array.isArray(x)) return '[' + x.map(ser).join(',') + ']';
      var ks = Object.keys(x).sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
      return '{' + ks.map(function (k) { return JSON.stringify(k) + ':' + ser(x[k]); }).join(',') + '}';
    }
    return utf8Bytes(ser(v));
  }
  function jcsSortedValues(text) {
    var o = JSON.parse(text), ks = Object.keys(o).sort(function (a, b) { return a < b ? -1 : a > b ? 1 : 0; });
    return ks.map(function (k) { return o[k]; });
  }

  
  var TAGN = { 0x01:'BOOLEAN', 0x02:'INTEGER', 0x03:'BIT STRING', 0x04:'OCTET STRING', 0x05:'NULL',
    0x06:'OID', 0x0c:'UTF8String', 0x13:'PrintableString', 0x16:'IA5String', 0x17:'UTCTime',
    0x30:'SEQUENCE', 0x31:'SET' };
  function derParse(data) {
    var lines = [];
    function tlv(p, dep, end) {
      if (p >= end) throw new Error('DER 截断');
      var t = data[p], q = p + 1, l, body, name, ind = '', k;
      if ((t & 0x1f) === 0x1f) throw new Error('DER 不支持高位标签号');
      if (q >= end) throw new Error('DER 长度截断');
      l = data[q]; q++;
      if (l & 0x80) {
        var nb = l & 0x7f;
        if (!nb || nb > 4 || q + nb > end) throw new Error('DER 非法长形式长度');
        l = 0; for (k = 0; k < nb; k++) l = l * 256 + data[q + k];
        q += nb;
      }
      if (q + l > end) throw new Error('DER 内容越界');
      body = data.subarray(q, q + l); name = TAGN[t] || ('TAG 0x' + t.toString(16));
      for (k = 0; k < dep; k++) ind += '  ';
      if (t === 0x30 || t === 0x31) {
        lines.push(ind + '[' + name + '] len=' + l);
        var r = q, e = q + l;
        while (r < e) r = tlv(r, dep + 1, e);
      } else if (t === 0x06) {
        var o = [];
        if (body.length) {
          o.push(String(Math.floor(body[0] / 40))); o.push(String(body[0] % 40));
          var v = 0;
          for (k = 1; k < body.length; k++) { v = v * 128 + (body[k] & 127); if (!(body[k] & 128)) { o.push(String(v)); v = 0; } }
        }
        lines.push(ind + '[OID] ' + (o.length ? o.join('.') : '(empty)'));
      } else if (t === 0x02) {
        var neg = body.length && (body[0] & 0x80), num = 0n;
        for (k = 0; k < body.length; k++) num = (num << 8n) | BigInt(body[k]);
        if (neg) num -= 1n << BigInt(8 * body.length);
        lines.push(ind + '[INTEGER] ' + num.toString());
      } else if (t === 0x05) lines.push(ind + '[NULL]');
      else if (t === 0x01) lines.push(ind + '[BOOLEAN] ' + (body.length && body[0] ? 'true' : 'false'));
      else if (t === 0x03) lines.push(ind + '[BIT STRING] ' + (body.length ? body[0] : 0) + ' unused, ' + Math.max(0, body.length - 1) + ' bytes');
      else if (t === 0x0c || t === 0x13 || t === 0x16 || t === 0x17) {
        var s = ''; for (k = 0; k < body.length; k++) s += String.fromCharCode(body[k]);
        lines.push(ind + '[' + name + '] ' + s);
      } else lines.push(ind + '[' + name + '] ' + XH(body.subarray(0, 16)) + (body.length > 16 ? '...' : ''));
      return q + l;
    }
    tlv(0, 0, data.length);
    return lines.join('\n');
  }

  
  function streamSplit(msg, chunk) {
    if (!msg.length) return [Z(0)];
    var full = Math.floor(msg.length / chunk), rem = msg.length % chunk, a = [], i;
    var n = rem === 0 ? full : full + 1;
    for (i = 0; i < n; i++) a.push(msg.subarray(i * chunk, Math.min((i + 1) * chunk, msg.length)));
    if (rem === 0) return a;                  // 正好整块：末块为满块，不多空块
    a[full] = msg.subarray(full * chunk);     // 短末块
    return a;
  }
  function streamNonce(counter, last) {
    var n = Z(12), v = BigInt(counter) & ((1n << 88n) - 1n), i;
    for (i = 10; i >= 0; i--) { n[i] = Number(v & 255n); v >>= 8n; }
    n[11] = last ? 1 : 0;
    return n;
  }
  function streamSeal(key, msg, chunk) {
    if (key.length !== 32) throw new Error('STREAM 需 32 字节 ChaCha20-Poly1305 密钥');
    var blks = streamSplit(msg, chunk), out = [], i;
    for (i = 0; i < blks.length; i++) {
      var last = i === blks.length - 1, r = chacha20Poly1305Encrypt(blks[i], key, streamNonce(i, last), Z(0));
      out.push(r.ciphertext, r.tag);
    }
    var tot = 0; for (i = 0; i < out.length; i++) tot += out[i].length;
    var o = Z(tot), p = 0;
    for (i = 0; i < out.length; i++) { o.set(out[i], p); p += out[i].length; }
    return o;
  }
  function streamOpen(key, ct, chunk) {
    var enc = chunk + 16, out = [], p = 0, i = 0;
    if (!ct.length) throw new Error('STREAM 空密文（缺末块）');
    while (p < ct.length) {
      var take = Math.min(enc, ct.length - p), part = ct.subarray(p, p + take); p += take;
      var last = take < enc, n = streamNonce(i, last), blk;
      try { blk = chacha20Poly1305Decrypt(part.subarray(0, Math.max(0, part.length - 16)), part.subarray(Math.max(0, part.length - 16)), key, n, Z(0)); }
      catch (e) {
        if (last) throw e;
        blk = chacha20Poly1305Decrypt(part.subarray(0, Math.max(0, part.length - 16)), part.subarray(Math.max(0, part.length - 16)), key, streamNonce(i, true), Z(0));
        last = true;
      }
      if (last && p < ct.length) throw new Error('STREAM 末块后存在尾随数据');
      out.push(blk); i++;
    }
    var tot = 0, k; for (k = 0; k < out.length; k++) tot += out[k].length;
    var o = Z(tot), q = 0;
    for (k = 0; k < out.length; k++) { o.set(out[k], q); q += out[k].length; }
    return o;
  }

  
  var T = {
    triviumKs: triviumKs, triviumCrypt: triviumCrypt,
    hc128Init: hc128Init, hc128Ks: hc128Ks,
    lightmac: lightmac, jcsBytes: jcsBytes, jcsSortedValues: jcsSortedValues,
    derParse: derParse, streamSeal: streamSeal, streamOpen: streamOpen, streamSplit: streamSplit
  };
  if (typeof window !== 'undefined') window.__b226Test = T;

  
  reg({ id: 'trivium', name: 'Trivium（eSTREAM / ISO 29192-3）', group: '对称加密', key: true, param: true,
    keyLabel: '密钥（Hex，10 字节 / 80 位）', paramLabel: 'IV（Hex，10 字节，默认全零）', oneway: false,
    info: 'Trivium（De Cannière–Preneel，eSTREAM Profile 2 / ISO/IEC 29192-3）：288 位三寄存器 NLFSR 流密码，80 位密钥 + 80 位 IV，1152 轮初始化后每轮输出 1 位密钥流。'
        + '密钥/IV 位序按 eSTREAM 官方向量校准；keystream 位按 LSB-first 组装成字节。'
        + '官方 KAT：eSTREAM Set 1 与 Set 6 两组各 64 字节密钥流逐字节通过。',
    enc: function (b, k, p) { return bytesOut(triviumCrypt(H(k), p ? H(p) : Z(10), BV(b)), 'hex'); },
    dec: function (b, k, p) { return bytesOut(triviumCrypt(H(k), p ? H(p) : Z(10), typeof b === 'string' ? H(b) : BV(b)), 'hex'); } });

  reg({ id: 'hc128', name: 'HC-128（eSTREAM）', group: '对称加密', key: true, param: true,
    keyLabel: '密钥（Hex，16 字节）', paramLabel: 'IV（Hex，16 字节，默认全零）', oneway: false,
    info: 'HC-128（Hongjun Wu，eSTREAM Profile 1）：512 项 P/Q 双表、f1/f2（SHA-256 σ 函数）、g1/g2 与 h1/h2 的 32 位字流密码，1024 步初始化。'
        + '字按小端加载，每步输出 4 字节小端密钥流。官方 KAT：Crypto++ TestVectors/hc128.txt（由 eSTREAM hc-128.c 参考实现生成）5 组逐字节通过。',
    enc: function (b, k, p) { return bytesOut(XO(BV(b), hc128Ks(hc128Init(H(k), p ? H(p) : Z(16)), BV(b).length)), 'hex'); },
    dec: function (b, k, p) { var d = typeof b === 'string' ? H(b) : BV(b); return bytesOut(XO(d, hc128Ks(hc128Init(H(k), p ? H(p) : Z(16)), d.length)), 'hex'); } });

  reg({ id: 'lightmac', name: 'LightMAC（AES-128，LsCT 参数化）', group: '认证加密', key: true, param: true,
    keyLabel: '密钥（Hex，16 字节 AES-128）', paramLabel: '标签长度（字节，默认 16，最大 16）', oneway: true,
    info: 'LightMAC 结构（Luykx 等 / ISO/IEC 29192-6 系）的 LsCT 参数化实现：AES-128 后端，12 字节消息块 + 4 字节大端块索引，'
        + 'K2 = E_K1(0^128)，末块 10* 填充，完整末块与非完整末块用 0x01/0x02 做域分离。'
        + '期望值由独立 Python 裁判（pycryptodome AES）逐字节对拍，【非 ISO 官方 KAT 验证】，不声称与标准实现互操作。',
    enc: function (b, k, p) { var tl = p ? Math.min(16, Math.max(1, parseInt(p, 10) || 16)) : 16;
      return XH(lightmac(H(k), BV(b), tl)); },
    dec: function () { throw new Error('LightMAC 是单向消息认证码（MAC），无解密操作；请比较标签'); } });

  reg({ id: 'jcs', name: 'JCS（RFC 8785 JSON 规范化）', group: '编码', key: false, param: false, oneway: true,
    info: 'RFC 8785 JSON Canonicalization Scheme：属性名按 UTF-16 码元排序，字符串用 ECMAScript JSON.stringify 最小转义，'
        + '数字用 ES6 Number::toString（如 1E30 → 1e+30、4.50 → 4.5、-0 → 0），最后编码为 UTF-8。'
        + '输出为规范化 UTF-8 字节的 Hex，可直接送签名/哈希。官方测试数据：RFC 8785 §3.2.2 排序例与 §3.2.3 期望 hex。',
    enc: function (b) { var s = typeof b === 'string' ? b : new TextDecoder().decode(BV(b)); return XH(jcsBytes(s)); },
    dec: function () { throw new Error('JCS 是单向规范化（Canonicalization），无逆操作'); } });

  reg({ id: 'asn1-der', name: 'ASN.1 DER 结构解析（只读）', group: '编码', key: false, param: false, oneway: true,
    info: 'ASN.1 DER 只读结构解析：TLV 长度（短/长形式）、BOOLEAN/INTEGER/BIT STRING/OCTET STRING/NULL/OID/'
        + 'UTF8String/PrintableString/IA5String/UTCTime/SEQUENCE/SET，输出缩进结构树。'
        + '期望树由独立 Python DER 解析器交叉对拍；只读解析，不执行任何解码出的内容，非加密原语。',
    enc: function (b) { return derParse(typeof b === 'string' ? H(b) : BV(b)); },
    dec: function () { throw new Error('ASN.1 DER 解析是只读操作，无解密'); } });

  reg({ id: 'stream-chain', name: 'STREAM/CHAIN 分块 AEAD（age v1 规则）', group: '认证加密', key: true, param: true,
    keyLabel: '密钥（Hex，32 字节 ChaCha20-Poly1305）', paramLabel: '分块大小（字节，默认 65536，测试可用 64）', oneway: false,
    info: 'STREAM/CHAIN 分块认证加密，规则取自 age v1.2.1 官方 internal/stream/stream.go：'
        + '每块 ChaCha20-Poly1305（12 字节 nonce = 88 位大端块计数 ‖ 末块标志 0x01），明文块 64KiB、密文块 +16 字节标签；'
        + '明文正好整块倍数时【不多空末块】，空明文产生唯一空末块；满长末块解密时以末块标志重试，末块后禁止尾随数据。'
        + '独立裁判：Python cryptography ChaCha20Poly1305 按官方规则实现，逐字节对拍（含 65536×2 整块边界）；非 LWC 官方 KAT。',
    enc: function (b, k, p) { var c = p ? Math.max(1, parseInt(p, 10) || 65536) : 65536;
      return XH(streamSeal(H(k), BV(b), c)); },
    dec: function (b, k, p) { var c = p ? Math.max(1, parseInt(p, 10) || 65536) : 65536;
      return XH(streamOpen(H(k), typeof b === 'string' ? H(b) : BV(b), c)); } });
})();
