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
  if (typeof ALGOS === 'undefined') return;

  var RC = [0xf0, 0xe1, 0xd2, 0xc3, 0xb4, 0xa5, 0x96, 0x87, 0x78, 0x69, 0x5a, 0x4b];
  
  
  var IV_A_LO = 0x808C0001, IV_A_HI = 0x00001000;   
  

  var IV_V12_LO = 0x00000000, IV_V12_HI = 0x80400C06;
  

  var _rl = 0, _rh = 0;
  function ror(lo, hi, n) {
    if (n < 32) {
      _rl = ((lo >>> n) | (hi << (32 - n))) >>> 0;
      _rh = ((hi >>> n) | (lo << (32 - n))) >>> 0;
    } else {
      var m = n - 32;
      _rl = ((hi >>> m) | (lo << (32 - m))) >>> 0;
      _rh = ((lo >>> m) | (hi << (32 - m))) >>> 0;
    }
  }
  
  function asconP(sl, sh, n) {
    var start = 12 - n, i;
    for (i = start; i < 12; i++) {
      var x0l = sl[0], x0h = sh[0], x1l = sl[1], x1h = sh[1],
          x2l = sl[2], x2h = sh[2], x3l = sl[3], x3h = sh[3],
          x4l = sl[4], x4h = sh[4];
      x2l = (x2l ^ RC[i]) >>> 0;
      x0l = (x0l ^ x4l) >>> 0; x0h = (x0h ^ x4h) >>> 0;
      x4l = (x4l ^ x3l) >>> 0; x4h = (x4h ^ x3h) >>> 0;
      x2l = (x2l ^ x1l) >>> 0; x2h = (x2h ^ x1h) >>> 0;
      var t0l = (x0l ^ (~x1l & x2l)) >>> 0, t0h = (x0h ^ (~x1h & x2h)) >>> 0;
      var t1l = (x1l ^ (~x2l & x3l)) >>> 0, t1h = (x1h ^ (~x2h & x3h)) >>> 0;
      var t2l = (x2l ^ (~x3l & x4l)) >>> 0, t2h = (x2h ^ (~x3h & x4h)) >>> 0;
      var t3l = (x3l ^ (~x4l & x0l)) >>> 0, t3h = (x3h ^ (~x4h & x0h)) >>> 0;
      var t4l = (x4l ^ (~x0l & x1l)) >>> 0, t4h = (x4h ^ (~x0h & x1h)) >>> 0;
      t1l = (t1l ^ t0l) >>> 0; t1h = (t1h ^ t0h) >>> 0;
      t0l = (t0l ^ t4l) >>> 0; t0h = (t0h ^ t4h) >>> 0;
      t3l = (t3l ^ t2l) >>> 0; t3h = (t3h ^ t2h) >>> 0;
      t2l = (~t2l) >>> 0; t2h = (~t2h) >>> 0;
      ror(t0l, t0h, 19); var a0l = _rl, a0h = _rh;
      ror(t0l, t0h, 28); sl[0] = (t0l ^ a0l ^ _rl) >>> 0; sh[0] = (t0h ^ a0h ^ _rh) >>> 0;
      ror(t1l, t1h, 61); var a1l = _rl, a1h = _rh;
      ror(t1l, t1h, 39); sl[1] = (t1l ^ a1l ^ _rl) >>> 0; sh[1] = (t1h ^ a1h ^ _rh) >>> 0;
      ror(t2l, t2h, 1);  var a2l = _rl, a2h = _rh;
      ror(t2l, t2h, 6);  sl[2] = (t2l ^ a2l ^ _rl) >>> 0; sh[2] = (t2h ^ a2h ^ _rh) >>> 0;
      ror(t3l, t3h, 10); var a3l = _rl, a3h = _rh;
      ror(t3l, t3h, 17); sl[3] = (t3l ^ a3l ^ _rl) >>> 0; sh[3] = (t3h ^ a3h ^ _rh) >>> 0;
      ror(t4l, t4h, 7);  var a4l = _rl, a4h = _rh;
      ror(t4l, t4h, 41); sl[4] = (t4l ^ a4l ^ _rl) >>> 0; sh[4] = (t4h ^ a4h ^ _rh) >>> 0;
    }
  }

  function ld64(b, off, be) {
    

    if (be) return [
      (b[off+4] << 24 | (b[off+5] << 16) | (b[off+6] << 8) | b[off+7]) >>> 0,
      (b[off] << 24 | (b[off+1] << 16) | (b[off+2] << 8) | b[off+3]) >>> 0];
    return [(b[off] | (b[off+1] << 8) | (b[off+2] << 16) | (b[off+3] << 24)) >>> 0,
            (b[off+4] | (b[off+5] << 8) | (b[off+6] << 16) | (b[off+7] << 24)) >>> 0];
  }
  function st64(b, off, lo, hi, be) {
    if (be) {
      b[off] = (hi >>> 24) & 0xff; b[off+1] = (hi >>> 16) & 0xff;
      b[off+2] = (hi >>> 8) & 0xff; b[off+3] = hi & 0xff;
      b[off+4] = (lo >>> 24) & 0xff; b[off+5] = (lo >>> 16) & 0xff;
      b[off+6] = (lo >>> 8) & 0xff; b[off+7] = lo & 0xff;
      return;
    }
    b[off] = lo & 0xff; b[off+1] = (lo >>> 8) & 0xff;
    b[off+2] = (lo >>> 16) & 0xff; b[off+3] = (lo >>> 24) & 0xff;
    b[off+4] = hi & 0xff; b[off+5] = (hi >>> 8) & 0xff;
    b[off+6] = (hi >>> 16) & 0xff; b[off+7] = (hi >>> 24) & 0xff;
  }
  
  function ld64n(b, off, n, be) {
    var lo = 0, hi = 0, j;
    if (be) {
      for (j = 0; j < n && j < 4; j++) hi = (hi | (b[off+j] << (24 - 8*j))) >>> 0;
      for (; j < n; j++) lo = (lo | (b[off+j] << (56 - 8*j))) >>> 0;
      return [lo, hi];
    }
    for (j = 0; j < n && j < 4; j++) lo = (lo | (b[off+j] << (8*j))) >>> 0;
    for (; j < n; j++) hi = (hi | (b[off+j] << (8*(j-4)))) >>> 0;
    return [lo, hi];
  }
  
  function st64n(b, off, lo, hi, n, be) {
    var j;
    if (be) {
      for (j = 0; j < n && j < 4; j++) b[off+j] = (hi >>> (24 - 8*j)) & 0xff;
      for (; j < n; j++) b[off+j] = (lo >>> (56 - 8*j)) & 0xff;
      return;
    }
    for (j = 0; j < n && j < 4; j++) b[off+j] = (lo >>> (8*j)) & 0xff;
    for (; j < n; j++) b[off+j] = (hi >>> (8*(j-4))) & 0xff;
  }
  
  function pad64(i, be) {
    if (be) return i < 4 ? [0, (0x80 << (24 - 8*i)) >>> 0]
                         : [(0x80 << (56 - 8*i)) >>> 0, 0];
    return i < 4 ? [(1 << (8*i)) >>> 0, 0] : [0, (1 << (8*(i-4))) >>> 0];
  }
  
  function clear64(lo, hi, n, be) {
    if (n <= 0) return [lo, hi];
    if (be) {
      if (n < 4) return [lo, (hi & ((1 << (32 - 8*n)) - 1)) >>> 0];
      if (n === 4) return [lo, 0];
      return [(lo & ((1 << (32 - 8*(n-4))) - 1)) >>> 0, 0];
    }
    if (n < 4) return [(lo & ~((1 << (8*n)) - 1)) >>> 0, hi];
    if (n === 4) return [0, hi];
    return [0, (hi & ~((1 << (8*(n-4))) - 1)) >>> 0];
  }

  
  function asconAEAD(key, nonce, ad, msg, rate, pb, ivLo, ivHi, encrypt, be) {
    be = !!be;
    var k0 = ld64(key, 0, be), k1 = ld64(key, 8, be);
    var n0 = ld64(nonce, 0, be), n1 = ld64(nonce, 8, be);
    var sl = [ivLo, k0[0], k1[0], n0[0], n1[0]];
    var sh = [ivHi, k0[1], k1[1], n0[1], n1[1]];
    asconP(sl, sh, 12);
    sl[3] = (sl[3] ^ k0[0]) >>> 0; sh[3] = (sh[3] ^ k0[1]) >>> 0;
    sl[4] = (sl[4] ^ k1[0]) >>> 0; sh[4] = (sh[4] ^ k1[1]) >>> 0;

    
    var w = rate / 8, i = 0, alen = ad.length, j, t;
    if (alen) {
      while (alen >= rate) {
        for (j = 0; j < w; j++) { t = ld64(ad, i + 8 * j, be); sl[j] = (sl[j] ^ t[0]) >>> 0; sh[j] = (sh[j] ^ t[1]) >>> 0; }
        asconP(sl, sh, pb);
        i += rate; alen -= rate;
      }
      if (alen >= 8) {
        t = ld64(ad, i, be);       sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
        t = ld64n(ad, i + 8, alen - 8, be); sl[1] = (sl[1] ^ t[0]) >>> 0; sh[1] = (sh[1] ^ t[1]) >>> 0;
        t = pad64(alen - 8, be);   sl[1] = (sl[1] ^ t[0]) >>> 0; sh[1] = (sh[1] ^ t[1]) >>> 0;
      } else {
        t = ld64n(ad, i, alen, be); sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
        t = pad64(alen, be);        sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
      }
      asconP(sl, sh, pb);
    }
    
    if (be) sl[4] = (sl[4] ^ 0x01) >>> 0;
    else sh[4] = (sh[4] ^ 0x80000000) >>> 0;

    
    var bodyLen = encrypt ? msg.length : msg.length - 16;
    if (bodyLen < 0) throw new Error('密文至少需要 16 字节标签');
    var out = new Uint8Array(bodyLen);
    var o = 0, ci = 0, mlen = bodyLen, c, d;

    if (encrypt) {
      while (mlen >= rate) {
        for (j = 0; j < w; j++) {
          t = ld64(msg, ci + 8 * j, be);
          sl[j] = (sl[j] ^ t[0]) >>> 0; sh[j] = (sh[j] ^ t[1]) >>> 0;   
          st64(out, o + 8 * j, sl[j], sh[j], be);
        }
        asconP(sl, sh, pb);
        ci += rate; o += rate; mlen -= rate;
      }
      if (mlen >= 8) {
        t = ld64(msg, ci, be);              sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
        st64(out, o, sl[0], sh[0], be);
        t = ld64n(msg, ci + 8, mlen - 8, be); sl[1] = (sl[1] ^ t[0]) >>> 0; sh[1] = (sh[1] ^ t[1]) >>> 0;
        st64n(out, o + 8, sl[1], sh[1], mlen - 8, be);
        t = pad64(mlen - 8, be);            sl[1] = (sl[1] ^ t[0]) >>> 0; sh[1] = (sh[1] ^ t[1]) >>> 0;
      } else {
        t = ld64n(msg, ci, mlen, be);       sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
        st64n(out, o, sl[0], sh[0], mlen, be);
        t = pad64(mlen, be);                sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
      }
    } else {
      while (mlen >= rate) {
        for (j = 0; j < w; j++) {
          c = ld64(msg, ci + 8 * j, be);
          st64(out, o + 8 * j, (sl[j] ^ c[0]) >>> 0, (sh[j] ^ c[1]) >>> 0, be);
          sl[j] = c[0]; sh[j] = c[1];       
        }
        asconP(sl, sh, pb);
        ci += rate; o += rate; mlen -= rate;
      }
      if (mlen >= 8) {
        c = ld64(msg, ci, be);
        st64(out, o, (sl[0] ^ c[0]) >>> 0, (sh[0] ^ c[1]) >>> 0, be);
        sl[0] = c[0]; sh[0] = c[1];
        c = ld64n(msg, ci + 8, mlen - 8, be);
        st64n(out, o + 8, (sl[1] ^ c[0]) >>> 0, (sh[1] ^ c[1]) >>> 0, mlen - 8, be);
        d = clear64(sl[1], sh[1], mlen - 8, be);
        sl[1] = (d[0] | c[0]) >>> 0; sh[1] = (d[1] | c[1]) >>> 0;
        t = pad64(mlen - 8, be); sl[1] = (sl[1] ^ t[0]) >>> 0; sh[1] = (sh[1] ^ t[1]) >>> 0;
      } else {
        c = ld64n(msg, ci, mlen, be);
        st64n(out, o, (sl[0] ^ c[0]) >>> 0, (sh[0] ^ c[1]) >>> 0, mlen, be);
        d = clear64(sl[0], sh[0], mlen, be);
        sl[0] = (d[0] | c[0]) >>> 0; sh[0] = (d[1] | c[1]) >>> 0;
        t = pad64(mlen, be); sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
      }
    }

    sl[w] = (sl[w] ^ k0[0]) >>> 0; sh[w] = (sh[w] ^ k0[1]) >>> 0;
    sl[w+1] = (sl[w+1] ^ k1[0]) >>> 0; sh[w+1] = (sh[w+1] ^ k1[1]) >>> 0;
    asconP(sl, sh, 12);
    var tag = new Uint8Array(16);
    st64(tag, 0, (sl[3] ^ k0[0]) >>> 0, (sh[3] ^ k0[1]) >>> 0, be);
    st64(tag, 8, (sl[4] ^ k1[0]) >>> 0, (sh[4] ^ k1[1]) >>> 0, be);

    if (encrypt) {
      var res = new Uint8Array(bodyLen + 16);
      res.set(out, 0); res.set(tag, bodyLen);
      return res;
    }
    for (i = 0; i < 16; i++) if (tag[i] !== msg[bodyLen + i]) throw new Error('Ascon 认证失败：标签不匹配');
    return out;
  }

  var IV_H_LO = 0x00CC0002, IV_H_HI = 0x00000801;
  function asconHash(msg) {
    var sl = [IV_H_LO, 0, 0, 0, 0], sh = [IV_H_HI, 0, 0, 0, 0];
    asconP(sl, sh, 12);
    var i = 0, len = msg.length, t;
    while (len >= 8) {
      t = ld64(msg, i);
      sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
      asconP(sl, sh, 12);
      i += 8; len -= 8;
    }
    t = ld64n(msg, i, len);
    sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
    t = pad64(len);
    sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
    asconP(sl, sh, 12);
    var out = new Uint8Array(32), o = 0, rem = 32;
    while (rem > 8) {
      st64(out, o, sl[0], sh[0]);
      asconP(sl, sh, 12);
      o += 8; rem -= 8;
    }
    st64n(out, o, sl[0], sh[0], rem);
    return out;
  }

  function mkEntry(id, name, rate, pb, ivLo, ivHi, desc, be) {
    return {
      id: id, name: name, group: '认证加密', key: true, param: true,
      info: desc,
      enc: function (b, k, p, fmt) {
        var key = hexToBytes(String(k || ''));
        var nonce = hexToBytes(String(p || ''));
        var ad = new Uint8Array(0), data = b;
        if (typeof b === 'string' && b.indexOf(',') >= 0) {
          var ps = b.split(',');
          ad = hexToBytes(ps[0] || '');
          data = hexToBytes(ps.slice(1).join(','));
        } else if (typeof b === 'string') {
          

          try { data = bytesIn(b, fmt || 'hex'); } catch (e) { data = new Uint8Array(0); }
        }
        return bytesOut(asconAEAD(key, nonce, ad, new Uint8Array(data), rate, pb, ivLo, ivHi, true, be), fmt);
      },
      dec: function (b, k, p, fmt) {
        var key = hexToBytes(String(k || ''));
        var nonce = hexToBytes(String(p || ''));
        var ad = new Uint8Array(0), data = b;
        if (typeof b === 'string' && b.indexOf(',') >= 0) {
          var ps = b.split(',');
          ad = hexToBytes(ps[0] || '');
          data = hexToBytes(ps.slice(1).join(','));
        } else if (typeof b === 'string') {
          

          try { data = bytesIn(b, fmt || 'hex'); } catch (e) { data = new Uint8Array(0); }
        }
        return bytesOut(asconAEAD(key, nonce, ad, new Uint8Array(data), rate, pb, ivLo, ivHi, false, be), fmt);
      }
    };
  }

  ALGOS.push(mkEntry('ascon128a', 'Ascon-AEAD128（NIST SP 800-232）', 16, 8, IV_A_LO, IV_A_HI,
    'NIST SP 800-232 标准化的 Ascon-AEAD128：小端字节序、16 字节分块、块间 8 轮置换、新初始向量 0x00001000808C0001。密钥 16 字节填密钥栏、nonce 16 字节填参数栏；输入栏可用「AD的Hex,明文」带附加数据。已通过 SP 800-232 官方 LWC KAT 全部 1089 组（空明文到 32 字节 AD/明文）。**注意**：它不是 LWC 提交期的 Ascon-128a v1.2，两者 IV/字节序不同、密文不互通。', false));

  ALGOS.push(mkEntry('ascon128', 'Ascon-128 v1.2（LWC 提交变体）', 8, 6, IV_V12_LO, IV_V12_HI,
    'Ascon-128 v1.2（NIST LWC 竞赛提交版，非 SP 800-232 标准）：大端字节序、8 字节分块、块间 6 轮置换、IV=0x80400C0600000000。密钥 16 字节填密钥栏、nonce 16 字节填参数栏；输入栏可用「AD的Hex,明文」带附加数据。已通过 ascon-c v1.2 官方 LWC KAT 全部 1089 组。与 SP 800-232 的 Ascon-AEAD128 不互通，勿混用。', true));

  var IV_XOF_LO = 0x00CC0003, IV_XOF_HI = 0x00000800;
  var IV_CXOF_LO = 0x00CC0004, IV_CXOF_HI = 0x00000800;

  function asconXof(msg, outLen, ivLo, ivHi) {
    var sl = [ivLo, 0, 0, 0, 0], sh = [ivHi, 0, 0, 0, 0];
    asconP(sl, sh, 12);
    var i = 0, len = msg.length, t;
    while (len >= 8) {
      t = ld64(msg, i); sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
      asconP(sl, sh, 12); i += 8; len -= 8;
    }
    t = ld64n(msg, i, len);
    sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
    t = pad64(len);
    sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
    asconP(sl, sh, 12);
    var out = new Uint8Array(outLen), o = 0, rem = outLen;
    while (rem > 8) { st64(out, o, sl[0], sh[0]); asconP(sl, sh, 12); o += 8; rem -= 8; }
    st64n(out, o, sl[0], sh[0], rem);
    return out;
  }

  function asconCxof(msg, z, outLen) {
    var sl = [IV_CXOF_LO, 0, 0, 0, 0], sh = [IV_CXOF_HI, 0, 0, 0, 0];
    asconP(sl, sh, 12);
    
    var bits = z.length * 8;
    sl[0] = (sl[0] ^ (bits >>> 0)) >>> 0;
    sh[0] = (sh[0] ^ (Math.floor(bits / 4294967296) >>> 0)) >>> 0;
    asconP(sl, sh, 12);
    
    var absorb = function (src) {
      var i = 0, len = src.length, t;
      while (len >= 8) {
        t = ld64(src, i); sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
        asconP(sl, sh, 12); i += 8; len -= 8;
      }
      t = ld64n(src, i, len);
      sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
      t = pad64(len);
      sl[0] = (sl[0] ^ t[0]) >>> 0; sh[0] = (sh[0] ^ t[1]) >>> 0;
      asconP(sl, sh, 12);
    };
    absorb(z);
    
    absorb(msg);
    var out = new Uint8Array(outLen), o = 0, rem = outLen;
    while (rem > 8) { st64(out, o, sl[0], sh[0]); asconP(sl, sh, 12); o += 8; rem -= 8; }
    st64n(out, o, sl[0], sh[0], rem);
    return out;
  }

  function xofOutLen(p, dflt) {
    var n = parseInt(String(p == null ? '' : p), 10);
    if (!(n >= 1) || n > 4096) n = dflt;
    return n;
  }
  function toBytesIn(b) {
    return (b instanceof Uint8Array || ArrayBuffer.isView(b)) ? new Uint8Array(b) : strToBytes(String(b));
  }

  ALGOS.push({
    id: 'ascon-xof128', name: 'Ascon-XOF128（可扩展输出）', group: '单向哈希',
    key: false, param: true,
    info: 'NIST SP 800-232 的可扩展输出函数，与 Ascon-Hash256 同结构（分块 8 字节、每块后 12 轮置换），但输出长度可任意指定。**参数栏填输出字节数**（十进制，1~4096，不填默认 32）；输入栏是消息。已过官方 LWC KAT 全部 1025 组（输出 64 字节）。',
    enc: function (b, k, p, fmt) {
      return bytesOut(asconXof(toBytesIn(b), xofOutLen(p, 32), IV_XOF_LO, IV_XOF_HI), fmt);
    }
  });

  ALGOS.push({
    id: 'ascon-cxof128', name: 'Ascon-CXOF128（可定制 XOF）', group: '单向哈希',
    key: false, param: true,
    info: '带定制串（customization string）的 Ascon-XOF128，同一消息配不同定制串可得到互不相关的输出流。**参数栏填「定制串Hex,输出字节数」**，例如 0a1b2c,64；只填数字则定制串为空、该数字当输出长度（1~4096，默认 32）；输入栏是消息。流程上定制串的**比特长度会先单独异或进状态并置换一次**，再吸收定制串本体、再吸收消息 —— 三步缺一不可。已过官方 LWC KAT 全部 1025 组。',
    enc: function (b, k, p, fmt) {
      var ps = String(p == null ? '' : p), z = new Uint8Array(0), n = 32, comma = ps.indexOf(',');
      if (comma >= 0) {
        /* A malformed customization string must fail loudly: silently falling
           back to empty would remove the domain separation the caller asked for. */
        var zh = ps.slice(0, comma).trim().replace(/^0x/i, '');
        if (zh && (!/^[0-9a-fA-F]+$/.test(zh) || zh.length % 2)) {
          throw new Error('Ascon-CXOF128 定制串须为偶数位 Hex（如 0a1b2c,64）');
        }
        z = zh ? hexToBytes(zh) : new Uint8Array(0);
        n = xofOutLen(ps.slice(comma + 1), 32);
      } else {
        n = xofOutLen(ps, 32);
      }
      return bytesOut(asconCxof(toBytesIn(b), z, n), fmt);
    }
  });

  ALGOS.push({
    id: 'ascon-hash256',
    name: 'Ascon-Hash256',
    group: '单向哈希',
    key: false, param: false,
    info: 'NIST SP 800-232 轻量级哈希标准，32 字节摘要。与 Ascon-128a 同源自 320 位置换。已通过官方 LWC KAT 1025 组。',
    enc: function (b, k, p, fmt) {
      var m = (b instanceof Uint8Array || ArrayBuffer.isView(b)) ? new Uint8Array(b) : strToBytes(String(b));
      return bytesOut(asconHash(m), fmt);
    }
  });
})();
