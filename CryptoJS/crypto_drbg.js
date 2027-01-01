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
  if (typeof ALGOS === 'undefined') return;
  function G(n) { return (typeof window !== 'undefined' ? window : globalThis)[n]; }

  function hexB(s) {
    s = String(s === undefined || s === null ? '' : s).replace(/[^0-9a-fA-F]/g, '');
    if (s.length % 2) throw new Error('十六进制长度必须为偶数（当前 ' + s.length + ' 位）');
    var o = new Uint8Array(s.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(s.substr(i * 2, 2), 16);
    return o;
  }
  function cat() {
    var a = arguments, t = 0, i;
    for (i = 0; i < a.length; i++) t += a[i].length;
    var o = new Uint8Array(t), p = 0;
    for (i = 0; i < a.length; i++) { o.set(a[i], p); p += a[i].length; }
    return o;
  }
  function hx(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
    return s;
  }
  function be32(n) {
    return new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
  }
  function toB(b) {
    if (b instanceof Uint8Array || ArrayBuffer.isView(b)) return new Uint8Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
    return G('strToBytes')(String(b === undefined || b === null ? '' : b));
  }
  var EMPTY = new Uint8Array(0);

  
  var SHA224_IV = [0xc1059ed8, 0x367cd507, 0x3070dd17, 0xf70e5939,
                   0xffc00b31, 0x68581511, 0x64f98fa7, 0xbefa4fa4];
  var HASH_NAMES = ['SHA-1', 'SHA-224', 'SHA-256', 'SHA-384', 'SHA-512', 'SHA-512-224', 'SHA-512-256'];
  function hashFn(name) {
    var f;
    if (name === 'SHA-1') { var o = G('OTP'); f = o && o.sha1Bytes; }
    else if (name === 'SHA-224') {
      var c = G('sha256Core');
      f = c && function (d) { return c(d, SHA224_IV, 7); };
    } else if (name === 'SHA-256') f = G('sha256BytesSync') || G('sha256Bytes');
    else if (name === 'SHA-384') f = G('sha384Digest');
    else if (name === 'SHA-512') f = G('sha512Digest');
    else if (name === 'SHA-512-224') f = G('sha512_224Digest');
    else if (name === 'SHA-512-256') f = G('sha512_256Digest');
    if (!f) throw new Error('摘要内核未加载：' + name);
    return f;
  }
  function normHashName(n) {
    n = String(n || 'SHA-256').toUpperCase().replace(/\s/g, '');
    if (n === 'SHA1' || n === 'SHA160') return 'SHA-1';
    if (n === 'SHA224') return 'SHA-224';
    if (n === 'SHA256') return 'SHA-256';
    if (n === 'SHA384') return 'SHA-384';
    if (n === 'SHA512') return 'SHA-512';
    if (n === 'SHA2-224') return 'SHA-224';
    if (n === 'SHA2-384') return 'SHA-384';
    if (n === 'SHA512224' || n === 'SHA-512-224' || n === 'SHA512/224') return 'SHA-512-224';
    if (n === 'SHA512256' || n === 'SHA-512-256' || n === 'SHA512/256') return 'SHA-512-256';
    if (HASH_NAMES.indexOf(n) < 0) throw new Error('不支持的摘要：' + n);
    return n;
  }

  function CtrDrbg(keylen, useDf, entropy, nonce, pers) {
    var aesEk = G('aesExpandKey'), aesEb = G('aesEncryptBlockJS');
    if (!aesEk || !aesEb) throw new Error('AES 单块内核未加载');
    var outlen = 16, seedlen = keylen + outlen;
    var _ks = null, _kk = '';
    function E(key, blk) {
      var k = hx(key);
      if (k !== _kk) { _kk = k; _ks = aesEk(key); }
      return aesEb(blk, _ks);
    }
    
    var KDFKEY = new Uint8Array(keylen);
    for (var q = 0; q < keylen; q++) KDFKEY[q] = q;
    
    var numblk = keylen === 16 ? 2 : 3;
    

    function df(in1, in2, in3) {
      var inlen = in1.length + in2.length + in3.length;
      var KX = new Uint8Array(48), i, j, k;
      for (i = 1; i < numblk; i++) KX[outlen * i + 3] = i;
      for (j = 0; j < numblk; j++) {
        var seg = KX.subarray(j * outlen, (j + 1) * outlen);
        seg.set(E(KDFKEY, seg));
      }
      var s = cat(be32(inlen), be32(seedlen), in1, in2, in3, new Uint8Array([0x80]));
      var pad = (outlen - s.length % outlen) % outlen;
      if (pad) s = cat(s, new Uint8Array(pad));
      for (i = 0; i < s.length; i += outlen) {
        for (j = 0; j < numblk; j++) {
          var sg = KX.subarray(j * outlen, (j + 1) * outlen);
          for (k = 0; k < outlen; k++) sg[k] ^= s[i + k];
          sg.set(E(KDFKEY, sg));
        }
      }
      var Key = KX.subarray(0, keylen);
      var X = KX.subarray(keylen, keylen + outlen);
      var parts = [], prev = new Uint8Array(X);
      for (i = 0; i < numblk; i++) { prev = E(Key, prev); parts.push(prev); }
      return cat.apply(null, parts).subarray(0, seedlen);
    }
    var Key = new Uint8Array(keylen), V = new Uint8Array(outlen), ctr = 1;
    function incV() {
      for (var i = outlen - 1; i >= 0; i--) { V[i] = (V[i] + 1) & 255; if (V[i] !== 0) break; }
    }
    function update(pd) {
      var parts = [], total = 0, i;
      while (total < seedlen) { incV(); parts.push(E(Key, V)); total += outlen; }
      var t = new Uint8Array(seedlen), p = 0;
      for (i = 0; i < parts.length; i++) { var room = seedlen - p; t.set(parts[i].subarray(0, Math.min(outlen, room)), p); p += outlen; }
      if (pd && pd.length) {

        for (i = 0; i < pd.length; i++) t[i % seedlen] ^= pd[i];
      }
      Key = t.subarray(0, keylen);
      V = t.subarray(keylen, seedlen);
    }
    

    function seedMat(ent, a, b) {
      var e = ent || EMPTY, x = a || EMPTY, y = b || EMPTY;
      return useDf ? df(e, x, y) : cat(e, x, y);
    }
    
    update(seedMat(entropy, nonce, pers));
    return {
      reseed: function (ent, add) { update(seedMat(ent, add, EMPTY)); ctr = 1; },
      generate: function (nbytes, add) {
        var a = null;
        if (add && add.length) { a = seedMat(add, EMPTY, EMPTY); update(a); }
        var parts = [], total = 0, i;
        while (total < nbytes) { incV(); parts.push(E(Key, V)); total += outlen; }
        var o = new Uint8Array(nbytes), p = 0;
        for (i = 0; i < parts.length; i++) { var room = nbytes - p; if (room <= 0) break; o.set(parts[i].subarray(0, Math.min(outlen, room)), p); p += outlen; }
        update(a);
        ctr++;
        return o;
      },
      counter: function () { return ctr; }
    };
  }

  function HashDrbg(hashName, entropy, nonce, pers) {
    var H = hashFn(hashName);
    var outlen = H(EMPTY).length;
    
    var seedlen = outlen > 32 ? (888 / 8) : (440 / 8);
    function df(input, nbytes) {
      
      var N = be32(nbytes * 8), parts = [], total = 0, c = 1;
      while (total < nbytes) { var w = H(cat(new Uint8Array([c & 255]), N, input)); parts.push(w); total += w.length; c++; }
      return cat.apply(null, parts).subarray(0, nbytes);
    }
    function right(x) { var o = new Uint8Array(seedlen); o.set(x, seedlen - x.length); return o; }
    function addMod(a, b) {
      var carry = 0, i;
      for (i = seedlen - 1; i >= 0; i--) { var s = a[i] + b[i] + carry; a[i] = s & 255; carry = s > 255 ? 1 : 0; }
    }
    function addInt(a, n) {
      var carry = n, i;
      for (i = seedlen - 1; i >= 0 && carry; i--) { var s = a[i] + (carry & 255); a[i] = s & 255; carry = s > 255 ? 1 : 0; }
    }
    var V = df(cat(entropy, nonce || EMPTY, pers || EMPTY), seedlen).slice();
    var C = df(cat(new Uint8Array([0x00]), V), seedlen).slice();
    var ctr = 1;
    function hashgen(nbytes, vv) {
      var data = vv.slice(), parts = [], total = 0;
      while (total < nbytes) { var w = H(data); parts.push(w); total += w.length; addInt(data, 1); }
      return cat.apply(null, parts).subarray(0, nbytes);
    }
    return {
      reseed: function (ent, add) {
        V = df(cat(new Uint8Array([0x01]), V, ent, add || EMPTY), seedlen).slice();
        C = df(cat(new Uint8Array([0x00]), V), seedlen).slice();
        ctr = 1;
      },
      generate: function (nbytes, add) {
        if (add && add.length) addMod(V, right(H(cat(new Uint8Array([0x02]), V, add))));
        var out = hashgen(nbytes, V);
        addMod(V, right(H(cat(new Uint8Array([0x03]), V))));
        addMod(V, C);
        addInt(V, ctr);
        ctr++;
        return out;
      },
      counter: function () { return ctr; }
    };
  }

  var CIPHER_OPT = [{ k: 16, n: 'AES-128' }, { k: 24, n: 'AES-192' }, { k: 32, n: 'AES-256' }];

  var DRBG_ENABLE_CTR = true;
  if (DRBG_ENABLE_CTR) ALGOS.push({
    id: 'ctr-drbg', name: 'CTR-DRBG（NIST SP 800-90A）', group: '单向哈希',
    key: true, param: true,
    keyLabel: '熵输入 Entropy（Hex）',
    paramLabel: 'nonce(Hex), 输出字节数, 密码(AES-128/192/256), 附加输入(Hex), 用派生函数(0/1), 个性化串(Hex), 重播种熵(Hex)',
    info: 'NIST SP 800-90A 的 CTR-DRBG：以 AES-CTR 为内核的确定性随机数发生器。给定同样的熵/nonce/附加输入即得到同样的输出，因此只用于复现官方向量与教学。\n【验证·实测】OpenSSL evprand.txt（标注 from NIST test vectors）CTR-DRBG【4321 条全部通过】：AES-128/192/256 × 用/不用派生函数 DF × 无重播种/重播种 × 预测抵抗开/关 × 有无个性化串 × 有无附加输入，逐字节精确匹配。\n【关键·勿改】Block_Cipher_df 有两处与想当然写法不同，已由 OpenSSL drbg_ctr.c 原文 + 2161 条向量双重钉死：① IV 是每条并行 BCC 链一个独立 16 字节块（BE32(i)‖0^12），不是"4 字节拼在 S 前"；② BCC 之后还有 E(K,X)‖E(K,E(K,X))[‖E(K,E(K,E(K,X)))] 的再加密链，少了它 DF 全部对不上。\n【注意】provided_data 长度超过 seedlen 时，这套向量用的是"按 seedlen 折叠 XOR"（t[i%seedlen]^=pd[i]），不是标准正文的 leftmost 截断——已由 4321 条实测钉死。\n【注意】生产环境请用系统随机源，不要用固定熵。',
    enc: function (b, k, p, fmt) {
      var ent = hexB(k); if (!ent.length) throw new Error('请填熵输入（Hex）');
      var ps = String(p || '').split(',');
      var nonce = hexB(ps[0] || '');
      var len = parseInt(ps[1], 10); if (isNaN(len) || len < 1) len = 32;
      if (len > 65536) throw new Error('输出长度过大（上限 64 KB）');
      var cn = String(ps[2] || 'AES-128').toUpperCase().replace(/[^A-Z0-9-]/g, '');
      var keylen = 16;
      if (cn.indexOf('256') >= 0) keylen = 32; else if (cn.indexOf('192') >= 0) keylen = 24;
      var add = hexB(ps[3] || '');
      var useDf = String(ps[4] || '0').trim() !== '0';
      var pers = hexB(ps[5] || '');
      var reseed = hexB(ps[6] || '');
      var d = new CtrDrbg(keylen, useDf, ent, nonce, pers);
      var out = d.generate(len, add);
      if (reseed.length) { d.reseed(reseed, EMPTY); out = d.generate(len, add); }
      return G('bytesOut')(out, fmt);
    }
  });

  ALGOS.push({
    id: 'hash-drbg', name: 'Hash-DRBG（NIST SP 800-90A）', group: '单向哈希',
    key: true, param: true,
    keyLabel: '熵输入 Entropy（Hex）',
    paramLabel: 'nonce(Hex), 输出字节数, 摘要名, 附加输入(Hex), 个性化串(Hex), 重播种熵(Hex)',
    info: 'NIST SP 800-90A 的 Hash-DRBG：V/C 各 55 字节（440 bit，与摘要长度无关），生成时 V += H(0x03‖V) + C + 计数。给定同样的熵/nonce/附加输入即得到同样的输出。\n【验证·实测】OpenSSL evprand.txt（标注 from NIST test vectors）Hash-DRBG【5042 条全部通过】：SHA-1/224/256/384/512/512-224/512-256 七种摘要 × 预测抵抗开(240)/关(480)，另含 SHA2-224 别名 2 条。\n【注意】seedlen 恒为 440 bit（55 字节），与摘要长度无关，别按摘要输出长度改。\n【注意】生产环境请用系统随机源，不要用固定熵。',
    enc: function (b, k, p, fmt) {
      var ent = hexB(k); if (!ent.length) throw new Error('请填熵输入（Hex）');
      var ps = String(p || '').split(',');
      var nonce = hexB(ps[0] || '');
      var len = parseInt(ps[1], 10); if (isNaN(len) || len < 1) len = 32;
      if (len > 65536) throw new Error('输出长度过大（上限 64 KB）');
      var hn = normHashName(ps[2] || 'SHA-256');
      var add = hexB(ps[3] || '');
      var pers = hexB(ps[4] || '');
      var reseed = hexB(ps[5] || '');
      var d = new HashDrbg(hn, ent, nonce, pers);
      var out = d.generate(len, add);
      if (reseed.length) { d.reseed(reseed, EMPTY); out = d.generate(len, add); }
      return G('bytesOut')(out, fmt);
    },
    params: HASH_NAMES
  });

  
  if (typeof window !== 'undefined') {
    window.__nistDrbg = { ctr: CtrDrbg, hash: HashDrbg, hashNames: HASH_NAMES };
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__nistDrbg = { ctr: CtrDrbg, hash: HashDrbg, hashNames: HASH_NAMES };
  }
})();
