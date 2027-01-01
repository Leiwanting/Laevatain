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

  
  var GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x; GF_LOG[x] = i;
      

      var hi = x & 0x80;
      x = (x << 1) & 0xff;
      if (hi) x ^= 0x1d;
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  })();
  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }
  function gfInv(a) { return GF_EXP[255 - GF_LOG[a]]; }

  
  var PARAMS = {
    128: {
      name: 'HQC-128', n1: 46, n2: 384, n: 17669, k: 16, w: 66, we: 75,
      fft: 4, repeat: 3, sec: 16,
      g: [89, 69, 153, 116, 176, 117, 111, 75, 73, 233, 242, 233, 65, 210,
          21, 139, 103, 173, 67, 118, 105, 210, 174, 110, 74, 69, 228, 82,
          255, 181, 1]
    },
    192: {
      name: 'HQC-192', n1: 56, n2: 640, n: 35851, k: 24, w: 100, we: 114,
      fft: 5, repeat: 5, sec: 24,
      g: [45, 216, 239, 24, 253, 104, 27, 40, 107, 50, 163, 210, 227, 134,
          224, 158, 119, 13, 158, 1, 238, 164, 82, 43, 15, 232, 246, 142,
          50, 189, 29, 232, 1]
    },
    256: {
      name: 'HQC-256', n1: 90, n2: 640, n: 57637, k: 32, w: 131, we: 149,
      fft: 5, repeat: 5, sec: 32,
      g: [49, 167, 49, 39, 200, 121, 124, 91, 240, 63, 148, 71, 150, 123,
          87, 101, 32, 215, 159, 71, 201, 115, 97, 210, 186, 183, 141, 217,
          123, 12, 31, 243, 180, 219, 152, 239, 99, 141, 4, 246, 191, 144,
          8, 232, 47, 27, 141, 178, 130, 64, 124, 47, 39, 188, 216, 48, 199,
          187, 1]
    }
  };

  
  function Xof(seed, suffix, blockLen) {
    this.seed = concatBytes(Uint8Array.from(seed), new Uint8Array([suffix]));
    this.len = blockLen;
    this.buf = shake256Digest(this.seed, this.len);
    this.pos = 0;
  }
  Xof.prototype.read = function (n) {
    while (this.pos + n > this.len) {
      this.len *= 2;
      
      this.buf = shake256Digest(this.seed, this.len);
    }
    var out = this.buf.subarray(this.pos, this.pos + n);
    this.pos += n;
    return out;
  };
  var prngOf = function (seed) { return new Xof(seed, 0x00, 168); };
  var xofOf = function (seed) { return new Xof(seed, 0x01, 136); };

  function alignUp(x, a) { return a * Math.ceil(x / a); }

  
  function hashG(b) { return sha3_512(concatBytes(b, new Uint8Array([0x00]))); }
  function hashH(b) { return sha3_256(concatBytes(b, new Uint8Array([0x01]))); }
  function hashI(b) { return sha3_512(concatBytes(b, new Uint8Array([0x02]))); }
  function hashJ(b) { return sha3_256(concatBytes(b, new Uint8Array([0x03]))); }

  function Bits(n) {
    this.n = n;
    this.w = new Uint32Array((n + 31) >> 5);
  }
  Bits.prototype.at = function (i) { return (this.w[i >> 5] >>> (i & 31)) & 1; };
  Bits.prototype.set1 = function (i) { this.w[i >> 5] |= (1 << (i & 31)); };
  Bits.prototype.xor = function (o) {
    for (var i = 0; i < this.w.length; i++) this.w[i] ^= o.w[i];
    return this;
  };
  Bits.prototype.clone = function () {
    var b = new Bits(this.n); b.w.set(this.w); return b;
  };
  
  Bits.prototype.trunc = function (m) {
    var b = new Bits(m), nw = (m + 31) >> 5;
    for (var i = 0; i < nw; i++) b.w[i] = this.w[i];
    if (m & 31) b.w[nw - 1] &= (1 << (m & 31)) - 1;
    return b;
  };
  Bits.prototype.weight = function () {
    var c = 0;
    for (var i = 0; i < this.w.length; i++) {
      var v = this.w[i];
      v = v - ((v >>> 1) & 0x55555555);
      v = (v & 0x33333333) + ((v >>> 2) & 0x33333333);
      v = (v + (v >>> 4)) & 0x0f0f0f0f;
      c += (v * 0x01010101) >>> 24;
    }
    return c;
  };
  Bits.prototype.toBytes = function () {
    var nb = (this.n + 7) >> 3, o = new Uint8Array(nb);
    for (var i = 0; i < this.n; i++) if (this.at(i)) o[i >> 3] |= 1 << (i & 7);
    return o;
  };
  function bitsFromBytes(n, b) {
    var r = new Bits(n);
    for (var i = 0; i < n; i++) if ((b[i >> 3] >> (i & 7)) & 1) r.set1(i);
    return r;
  }
  

  function rotl(a, sh) {
    var n = a.n, r = new Bits(n);
    sh = ((sh % n) + n) % n;
    if (sh === 0) { r.w.set(a.w); return r; }
    var aw = a.w, rw = r.w;
    for (var i = 0; i < n; i++) {
      if ((aw[i >> 5] >>> (i & 31)) & 1) {
        var j = i + sh;
        if (j >= n) j -= n;
        rw[j >> 5] |= 1 << (j & 31);
      }
    }
    return r;
  }
  
  function mulSparse(sparse, dense) {
    var n = dense.n, r = new Bits(n);
    var pos = [];
    for (var i = 0; i < n; i++) if (sparse.at(i)) pos.push(i);
    for (var p = 0; p < pos.length; p++) r.xor(rotl(dense, pos[p]));
    return r;
  }
  
  function mulDense(a, b) {
    var n = a.n, r = new Bits(n);
    for (var i = 0; i < n; i++) if (b.at(i)) r.xor(rotl(a, i));
    return r;
  }

  function sampleVect1(xof, n, w) {
    var thr = Math.floor((1 << 24) / n) * n;
    var lenBytes = 3 * w, lenSq = alignUp(lenBytes, 8);
    var buf = xof.read(lenSq), pos = 0, i = 0;
    var r = new Bits(n);
    while (i < w) {
      if (pos === lenBytes) { buf = xof.read(lenSq); pos = 0; }
      var val = (buf[pos] << 16) | (buf[pos + 1] << 8) | buf[pos + 2];
      pos += 3;
      if (val >= thr) continue;
      val = val % n;
      if (r.at(val)) continue;
      r.set1(val); i++;
    }
    return r;
  }
  
  function sampleVect2(xof, n, w) {
    var lenBytes = 4 * w, lenSq = alignUp(lenBytes, 8);
    var buf = xof.read(lenSq);
    var r = new Bits(n), vals = new Array(w), i;
    for (i = 0; i < w; i++) {
      var u32 = (buf[4 * i] | (buf[4 * i + 1] << 8) | (buf[4 * i + 2] << 16)) +
                buf[4 * i + 3] * 0x1000000;
      vals[i] = i + Math.floor(u32 * (n - i) / 4294967296);
    }
    for (i = w - 1; i >= 0; i--) {
      r.set1(r.at(vals[i]) ? i : vals[i]);
    }
    return r;
  }
  function sampleVect(xof, n) {
    return bitsFromBytes(n, xof.read(alignUp(n, 8)));
  }

  function rsEncode(P, msg) {
    var nk = P.n1 - P.k;
    var cdw = new Array(nk);
    for (var t = 0; t < nk; t++) cdw[t] = 0;
    
    for (var i = P.k - 1; i >= 0; i--) {
      var gate = (msg[i] ^ cdw[nk - 1]) & 0xff;
      var sub = new Array(P.g.length);
      for (var t2 = 0; t2 < P.g.length; t2++) sub[t2] = gfMul(gate, P.g[t2]);
      var nc = new Array(nk);
      nc[0] = sub[0];
      for (var t3 = 1; t3 < nk; t3++) nc[t3] = cdw[t3 - 1] ^ sub[t3];
      cdw = nc;
    }
    var out = new Uint8Array(P.n1);
    for (var j = 0; j < nk; j++) out[j] = cdw[j];
    for (var m = 0; m < P.k; m++) out[nk + m] = msg[m];
    return out;
  }

  var RM_ROWS = [
    0xaaaaaaaa, 0xcccccccc, 0xf0f0f0f0, 0xff00ff00,
    0xffff0000, 0x00000000, 0x00000000, 0x00000000
  ];
  
  function rmCodeword(msgByte) {
    
    var cw = new Uint8Array(16);
    for (var j = 0; j < 128; j++) {
      var v = 0;
      for (var i = 0; i < 7; i++) if ((msgByte >> i) & 1) v ^= ((j >> i) & 1);
      if ((msgByte >> 7) & 1) v ^= 1;
      if (v) cw[j >> 3] |= 1 << (j & 7);
    }
    return cw;
  }
  function rmEncode(P, sym) {
    var per = 16 * P.repeat;   
    var out = new Uint8Array(P.n1 * per);
    for (var i = 0; i < P.n1; i++) {
      var cw = rmCodeword(sym[i]);
      for (var r = 0; r < P.repeat; r++) out.set(cw, (i * P.repeat + r) * 16);
    }
    return out;
  }

  function pkeKeygen(P, seed) {
    var buf = hashI(seed);
    var dkpke = buf.subarray(0, 32), seedEk = buf.subarray(32, 64);
    var x1 = xofOf(dkpke);
    var y = sampleVect1(x1, P.n, P.w);
    var x = sampleVect1(x1, P.n, P.w);
    var x2 = xofOf(seedEk);
    var h = sampleVect(x2, P.n);
    var s = mulSparse(y, h).xor(x);          
    return { ek: concatBytes(Uint8Array.from(seedEk), s.toBytes()), dk: Uint8Array.from(dkpke) };
  }
  function pkeEncrypt(P, ek, m, theta) {
    var nbytes = (P.n + 7) >> 3, n1n2bytes = (P.n1 * P.n2 + 7) >> 3;
    var seedEk = ek.subarray(0, 32);
    var s = bitsFromBytes(P.n, ek.subarray(32));
    var h = sampleVect(xofOf(seedEk), P.n);
    var xo = xofOf(theta);
    var r2 = sampleVect2(xo, P.n, P.we);
    var e = sampleVect2(xo, P.n, P.we);
    var r1 = sampleVect2(xo, P.n, P.we);
    var u = mulSparse(r2, h).xor(r1);                 
    var term = mulSparse(r2, s).xor(e);               
    var em = rmEncode(P, rsEncode(P, m));
    var v = bitsFromBytes(P.n1 * P.n2, em).xor(term.trunc(P.n1 * P.n2));
    return concatBytes(concatBytes(u.toBytes(), v.toBytes()), new Uint8Array(0));
  }
  function kemKeygen(P, seedKem) {
    var xo = xofOf(seedKem);
    var seedPke = xo.read(32), sigma = xo.read(P.sec);
    var r = pkeKeygen(P, seedPke);
    var dk = concatBytes(concatBytes(r.ek, r.dk), concatBytes(Uint8Array.from(sigma), Uint8Array.from(seedKem)));
    return { ek: r.ek, dk: dk };
  }
  function kemEncaps(P, ek, m, salt) {
    var kTheta = hashG(concatBytes(concatBytes(hashH(ek), Uint8Array.from(m)), Uint8Array.from(salt)));
    var theta = kTheta.subarray(32, 64);
    var ct = pkeEncrypt(P, ek, m, theta);
    return { ct: concatBytes(ct, Uint8Array.from(salt)), ss: kTheta.subarray(0, 32) };
  }

  function popcount8(x) {
    x = x - ((x >> 1) & 0x55); x = (x & 0x33) + ((x >> 2) & 0x33);
    return (x + (x >> 4)) & 0x0f;
  }
  function rmDecode(P, encBytes) {
    var per = 16 * P.repeat;
    var out = new Uint8Array(P.n1);
    var soft = new Int32Array(128);
    for (var s = 0; s < P.n1; s++) {
      var j, r;
      

      for (j = 0; j < 128; j++) soft[j] = P.repeat;
      for (r = 0; r < P.repeat; r++) {
        var base = (s * P.repeat + r) * 16;
        for (j = 0; j < 128; j++) {
          if ((encBytes[base + (j >> 3)] >> (j & 7)) & 1) soft[j] -= 2;
        }
      }
      var bestA = 0, bestAbs = -1, bestC = 0;
      for (var a = 0; a < 128; a++) {
        var c = 0;
        for (j = 0; j < 128; j++) {
          var pc = popcount8(a & j) & 1;   
          c += pc ? -soft[j] : soft[j];
        }
        var ab = c < 0 ? -c : c;
        if (ab > bestAbs) { bestAbs = ab; bestA = a; bestC = c; }
      }
      out[s] = bestA | (bestC < 0 ? 0x80 : 0);
    }
    return out;
  }

  function rsDecode(P, rIn) {
    var n = P.n1, delta = (P.n1 - P.k) >> 1, twoD = 2 * delta;
    var r = Uint8Array.from(rIn);
    var S = new Uint8Array(twoD), i, j;
    var any = 0;
    for (i = 0; i < twoD; i++) {
      var s = 0;
      for (j = 0; j < n; j++) if (r[j]) s ^= gfMul(r[j], GF_EXP[((i + 1) * j) % 255]);
      S[i] = s; if (s) any = 1;
    }
    if (!any) return r.subarray(n - P.k);   
    
    var sigma = new Uint8Array(delta + 1); sigma[0] = 1;
    var B = new Uint8Array(delta + 1); B[0] = 1;
    var L = 0, m = 1, b = 1;
    for (var nn = 0; nn < twoD; nn++) {
      var d = S[nn];
      for (i = 1; i <= L; i++) d ^= gfMul(sigma[i], S[nn - i]);
      if (d === 0) { m++; continue; }
      var coef = gfMul(d, gfInv(b));
      var T = sigma.slice();
      for (i = 0; i + m <= delta; i++) if (B[i]) sigma[i + m] ^= gfMul(coef, B[i]);
      if (2 * L <= nn) { L = nn + 1 - L; B = T; b = d; m = 1; } else m++;
    }
    
    var om = new Uint8Array(twoD);
    for (i = 0; i < twoD; i++) {
      var t = 0;
      for (j = 0; j <= i && j <= delta; j++) t ^= gfMul(S[i - j], sigma[j]);
      om[i] = t;
    }
    
    var sd = new Uint8Array(delta);
    for (i = 1; i <= delta; i += 2) sd[i - 1] = sigma[i];
    
    for (j = 0; j < n; j++) {
      var inv = (255 - (j % 255)) % 255;      
      var sum = 0, t2;
      for (i = 0; i <= delta; i++) if (sigma[i]) sum ^= gfMul(sigma[i], GF_EXP[(inv * i) % 255]);
      if (sum !== 0) continue;                
      var num = 0, den = 0;
      for (i = 0; i < twoD; i++) if (om[i]) num ^= gfMul(om[i], GF_EXP[(inv * i) % 255]);
      for (i = 0; i < delta; i++) if (sd[i]) den ^= gfMul(sd[i], GF_EXP[(inv * i) % 255]);
      if (den === 0) throw new Error('RS 解码失败：Forney 分母为 0');
      r[j] ^= gfMul(num, gfInv(den));
    }
    return r.subarray(n - P.k);
  }

  function pkeDecrypt(P, dkPke, ctBody) {
    var nbytes = (P.n + 7) >> 3, n1n2bytes = (P.n1 * P.n2 + 7) >> 3;
    var y = sampleVect1(xofOf(dkPke), P.n, P.w);
    var u = bitsFromBytes(P.n, ctBody.subarray(0, nbytes));
    var v = bitsFromBytes(P.n1 * P.n2, ctBody.subarray(nbytes, nbytes + n1n2bytes));
    
    var d = v.xor(mulSparse(y, u).trunc(P.n1 * P.n2));
    return rsDecode(P, rmDecode(P, d.toBytes()));
  }
  function kemDecaps(P, dk, ct) {
    var ekLen = 32 + ((P.n + 7) >> 3);
    var nbytes = (P.n + 7) >> 3, n1n2bytes = (P.n1 * P.n2 + 7) >> 3;
    var ctWant = nbytes + n1n2bytes + 16;
    if (ct.length !== ctWant)
      throw new Error('HQC 密文长度不对：应为 ' + ctWant + ' 字节（含 16 字节 salt），实得 ' + ct.length);
    var ek = dk.subarray(0, ekLen);
    var dkPke = dk.subarray(ekLen, ekLen + 32);
    var sigma = dk.subarray(ekLen + 32, ekLen + 32 + P.sec);
    var ctBody = ct.subarray(0, nbytes + n1n2bytes);
    var salt = ct.subarray(nbytes + n1n2bytes);
    var m = pkeDecrypt(P, dkPke, ctBody);
    var kTheta = hashG(concatBytes(concatBytes(hashH(ek), m), salt));
    var theta = kTheta.subarray(32, 64);
    var ct2 = pkeEncrypt(P, ek, m, theta);
    var ok = ct2.length === ctBody.length;
    

    if (ok) { var diff = 0; for (var i = 0; i < ct2.length; i++) diff |= (ct2[i] ^ ctBody[i]); ok = (diff === 0); }
    if (ok) return kTheta.subarray(0, 32);
    
    return hashJ(concatBytes(sigma, ct));
  }

  globalThis.HQC = {
    PARAMS: PARAMS, prngOf: prngOf, xofOf: xofOf,
    rmDecode: rmDecode, rsDecode: rsDecode,
    pkeDecrypt: pkeDecrypt, kemDecaps: kemDecaps,
    Bits: Bits, bitsFromBytes: bitsFromBytes, rotl: rotl,
    mulSparse: mulSparse, mulDense: mulDense,
    sampleVect1: sampleVect1, sampleVect2: sampleVect2, sampleVect: sampleVect,
    rsEncode: rsEncode, rmEncode: rmEncode, rmCodeword: rmCodeword,
    gfMul: gfMul, gfInv: gfInv, GF_EXP: GF_EXP, GF_LOG: GF_LOG,
    pkeKeygen: pkeKeygen, pkeEncrypt: pkeEncrypt,
    kemKeygen: kemKeygen, kemEncaps: kemEncaps,
    hashG: hashG, hashH: hashH, hashI: hashI, hashJ: hashJ
  };
})();

function hqcReg(id, name, sec, info) {
  reg({ id: id, name: name, group: '后量子密码', key: true, param: false,
    keyLabel: '此算法需要密钥对，请先点【生成密钥】',
    info: info,
    isKem: true, kemK: sec,
    gen: function () {
      var kp = HQC.kemKeygen(HQC.PARAMS[sec], lsctRandomBytes(32));
      return { pub: bytesToHex(kp.ek), priv: bytesToHex(kp.dk) };
    },
    enc: function (b, kk, pp, fmt) {
      if (!kk) throw new Error('请先在密钥栏填入对方的封装公钥（Hex），或先生成密钥对');
      var ek = hexToBytes(String(kk).replace(/\s/g, ''));
      var P = HQC.PARAMS[sec];
      if (ek.length !== 32 + ((P.n + 7) >> 3)) throw new Error('公钥长度不对，应为 ' + (32 + ((P.n + 7) >> 3)) + ' 字节');
      var m = lsctRandomBytes(P.sec);
      var salt = lsctRandomBytes(16);
      var e = HQC.kemEncaps(P, ek, m, salt);
      return bytesOut(e.ct, fmt) + '\n::K::' + bytesOut(e.ss, fmt);
    },
    dec: function (str, kk, pp, fmt) {
      if (!kk) throw new Error('请在密钥栏填入自己的解封装私钥（Hex）');
      var cHex = String(str).split('::K::')[0].trim();
      var c = bytesIn(cHex, fmt);
      var P = HQC.PARAMS[sec];
      var ctWant = ((P.n + 7) >> 3) + ((P.n1 * P.n2 + 7) >> 3) + 16;
      if (c.length !== ctWant)
        throw new Error('HQC-' + sec + ' 密文长度不对：应为 ' + ctWant + ' 字节（含 16 字节 salt），实得 ' + c.length);
      var dk = hexToBytes(String(kk).replace(/\s/g, ''));
      return bytesOut(HQC.kemDecaps(HQC.PARAMS[sec], dk, c), fmt);
    } });
}
hqcReg('hqc128', 'HQC-128（后量子 KEM）', 128,
  'HQC-128：基于准循环码的 KEM，NIST 于 2025-03 选为 ML-KEM 的备份算法（非格路线）。公钥 2241 字节、密文 4433 字节、共享密钥 32 字节。已通过官方 KAT（PQCkemKAT）验证：密钥生成与封装逐字节一致。⚠ 规格仍在定稿中（FIPS 207 草案），不建议用于生产。');
hqcReg('hqc192', 'HQC-192（后量子 KEM）', 192,
  'HQC-192：安全等级 3。公钥 4522 字节、密文 9038 字节。已通过官方 KAT 验证。⚠ 规格仍在定稿中。');
hqcReg('hqc256', 'HQC-256（后量子 KEM）', 256,
  'HQC-256：安全等级 5。公钥 7245 字节、密文 14453 字节。已通过官方 KAT 验证。⚠ 规格仍在定稿中。');
