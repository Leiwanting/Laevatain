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
  var K = (typeof globalThis !== 'undefined') ? globalThis.FALCON_KG : null;
  var shake256 = (typeof globalThis !== 'undefined' && globalThis.falconShake256) || null;

  
  var BNORM_MAX = (function () {
    var b = new ArrayBuffer(8), dv = new DataView(b);
    dv.setBigUint64(0, 4670353323383631276n);
    return dv.getFloat64(0);
  })();

var GAUSS = [1283868770400643928n, 6416574995475331444n, 4078260278032692663n, 2353523259288686585n, 1227179971273316331n, 575931623374121527n, 242543240509105209n, 91437049221049666n, 30799446349977173n, 9255276791179340n, 2478152334826140n, 590642893610164n, 125206034929641n, 23590435911403n, 3948334035941n, 586753615614n, 77391054539n, 9056793210n, 940121950n, 86539696n, 7062824n, 510971n, 32764n, 1862n, 94n, 4n, 0n];

const Q = 12289;

let PREC = 1024n;                    // fractional bits
const HALF = () => 1n << (PREC - 1n);
const fp = x => x << PREC;
function fmul(a, b) { return (a * b + HALF()) >> PREC; }
function fdiv(a, b) { return (a << PREC) / b; }
function isqrt(n) {
    if (n < 0n) throw new Error('isqrt neg');
    if (n < 2n) return n;
    let x = 1n << (BigInt(n.toString(2).length) / 2n + 1n);
    for (;;) {
        const y = (x + n / x) >> 1n;
        if (y >= x) break;
        x = y;
    }
    while (x * x > n) x--;
    while ((x + 1n) * (x + 1n) <= n) x++;
    return x;
}

function csqrt(ar, ai) {
    const r = isqrt((fmul(ar, ar) + fmul(ai, ai)) << PREC);
    const pr = r + ar, mr = r - ar;
    const re = isqrt(pr > 0n ? (pr << (PREC - 1n)) : 0n);
    const im = isqrt(mr > 0n ? (mr << (PREC - 1n)) : 0n);
    return [re, ai < 0n ? -im : im];
}

let ROOT = null;
function buildRoots() {
    const t = {};
    t[2] = [-fp(1n), 0n];
    t[4] = [0n, fp(1n)];
    let L = 4n;
    while (L < 2048n) {
        t[Number(L * 2n)] = csqrt(t[Number(L)][0], t[Number(L)][1]);
        L *= 2n;
    }
    ROOT = t;
}
function getRoot(L) { if (!ROOT) buildRoots(); return ROOT[L]; }

function cmul(a, b) {
    return [fmul(a[0], b[0]) - fmul(a[1], b[1]), fmul(a[0], b[1]) + fmul(a[1], b[0])];
}
function cdiv(n, d) {
    const den = fmul(d[0], d[0]) + fmul(d[1], d[1]);
    return [fdiv(fmul(n[0], d[0]) + fmul(n[1], d[1]), den),
            fdiv(fmul(n[1], d[0]) - fmul(n[0], d[1]), den)];
}

function zetaPow(n) {
    const z = getRoot(2 * n);
    const out = [[fp(1n), 0n]];
    for (let j = 1; j < n; j++) out.push(cmul(out[j - 1], z));
    return out;
}
function fwd(a) {              // a: array of BigInt (exact ints) -> values at zeta^(2i+1)
    const n = a.length, zp = zetaPow(n);
    const b = [];
    for (let j = 0; j < n; j++) b.push([fmul(fp(a[j]), zp[j][0]), fmul(fp(a[j]), zp[j][1])]);
    return _fft(b, false);
}
function _fft(a, inv) {
    const n = a.length;
    const b = a.slice();
    let j = 0;
    for (let i = 1; i < n; i++) {
        let bit = n >> 1;
        while (j & bit) { j ^= bit; bit >>= 1; }
        j |= bit;
        if (i < j) { const t = b[i]; b[i] = b[j]; b[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
        let wl = getRoot(len);
        if (inv) wl = [wl[0], -wl[1]];
        const half = len >> 1;
        for (let i = 0; i < n; i += len) {
            let w = [fp(1n), 0n];
            for (let k = i; k < i + half; k++) {
                const u = b[k], v = cmul(b[k + half], w);
                b[k] = [u[0] + v[0], u[1] + v[1]];
                b[k + half] = [u[0] - v[0], u[1] - v[1]];
                w = cmul(w, wl);
            }
        }
    }
    if (inv) {
        const ni = fdiv(fp(1n), fp(BigInt(n)));
        for (let i = 0; i < n; i++) b[i] = [fmul(b[i][0], ni), fmul(b[i][1], ni)];
    }
    return b;
}
function invf(v) {
    const n = v.length;
    const z = getRoot(2 * n);
    const zi = cdiv([fp(1n), 0n], z);          // zeta^-1
    const zp = [[fp(1n), 0n]];
    for (let j = 1; j < n; j++) zp.push(cmul(zp[j - 1], zi));
    const b = _fft(v, true);
    const out = [];
    for (let j = 0; j < n; j++) {
        const c = cmul(b[j], zp[j]);
        const re = c[0];
        
        out.push((re + HALF()) >> PREC);
    }
    return out;
}
function fftMul(a, b) {
    const A = fwd(a), B = fwd(b);
    return invf(A.map((v, i) => cmul(v, B[i])));
}

function mulNeg(a, b) {
    const n = a.length;
    const c = new Array(2 * n - 1).fill(0n);
    for (let i = 0; i < n; i++) {
        if (a[i] === 0n) continue;
        for (let j = 0; j < n; j++) {
            if (b[j] === 0n) continue;
            c[i + j] += a[i] * b[j];
        }
    }
    const o = new Array(n).fill(0n);
    for (let i = 0; i < c.length; i++) {
        if (i < n) o[i] += c[i]; else o[i - n] -= c[i];
    }
    return o;
}
const sigma = a => a.map((v, i) => (i & 1) ? -v : v);
function fold(a) {
    const o = [];
    for (let j = 0; j < a.length / 2; j++) o.push(a[2 * j]);
    return o;
}
function lift(a) {
    const o = new Array(a.length * 2).fill(0n);
    for (let j = 0; j < a.length; j++) o[2 * j] = a[j];
    return o;
}
const addp = (a, b) => a.map((v, i) => v + b[i]);
const subp = (a, b) => a.map((v, i) => v - b[i]);

function buildTower(f, g, logn) {
    const lv = [[f.slice(), g.slice()]];
    for (let k = 0; k < logn; k++) {
        const [a, b] = lv[lv.length - 1];
        lv.push([fold(mulNeg(a, sigma(a))), fold(mulNeg(b, sigma(b)))]);
    }
    return lv;
}

function babai(F, G, f, g) {
    const n = F.length;
    const sf = sigma(f), sg = sigma(g);
    const den = addp(mulNeg(f, sf), mulNeg(g, sg));
    const num = addp(mulNeg(F, sf), mulNeg(G, sg));
    const A = fwd(den), B = fwd(num);
    const w = [];
    for (let i = 0; i < n; i++) w.push(cdiv(B[i], A[i]));
    return invf(w);
}

function solveNTRU(f, g) {
    const N = f.length;
    const logn = Math.round(Math.log2(N));
    const lv = buildTower(f, g, logn);

    const fd = lv[logn][0], gd = lv[logn][1];
    const rf = fd[0], rg = gd[0];
    
    let or_ = rf, r = rg, os = 1n, s = 0n, ot = 0n, t = 1n;
    while (r !== 0n) {
        const m = or_ / r;
        [or_, r] = [r, or_ - m * r];
        [os, s] = [s, os - m * s];
        [ot, t] = [t, ot - m * t];
    }
    if (or_ < 0n) { or_ = -or_; os = -os; ot = -ot; }
    if (or_ !== 1n) throw new Error('gcd != 1');
    let F = [-BigInt(Q) * ot], G = [BigInt(Q) * os];
    if (rf * G[0] - rg * F[0] !== BigInt(Q)) throw new Error('deepest fail');

    for (let depth = logn - 1; depth >= 0; depth--) {
        const fk = lv[depth][0], gk = lv[depth][1];
        F = mulNeg(sigma(gk), lift(F));
        G = mulNeg(sigma(fk), lift(G));
        let chk = subp(mulNeg(fk, G), mulNeg(gk, F));
        if (chk[0] !== BigInt(Q) || chk.slice(1).some(v => v !== 0n)) throw new Error('lift inv');
        const k = babai(F, G, fk, gk);
        F = subp(F, mulNeg(k, fk));
        G = subp(G, mulNeg(k, gk));
        chk = subp(mulNeg(fk, G), mulNeg(gk, F));
        if (chk[0] !== BigInt(Q) || chk.slice(1).some(v => v !== 0n)) throw new Error('babai inv');
        let mx = 0n;
        for (const v of F) mx = mx > (v > 0n ? v : -v) ? mx : (v > 0n ? v : -v);
        for (const v of G) mx = mx > (v > 0n ? v : -v) ? mx : (v > 0n ? v : -v);

    }
    return [F, G];
}

let MODQ = null;
function buildModQ() {
    
    let g0 = 2;
    for (; g0 < Q; g0++) {
        if (pow(g0, (Q - 1) / 2, Q) !== 1 && pow(g0, (Q - 1) / 3, Q) !== 1) break;
    }
    const zeta = pow(g0, (Q - 1) / 1024, Q);
    if (pow(zeta, 512, Q) !== Q - 1) throw new Error('zeta');
    MODQ = { zeta };
}
function pow(a, e, m) {
    let r = 1; a = ((a % m) + m) % m;
    while (e > 0) { if (e & 1) r = r * a % m; a = a * a % m; e >>= 1; }
    return r;
}
function nttMod(a, inv) {
    if (!MODQ) buildModQ();
    const n = a.length, z = MODQ.zeta;
    const b = a.slice();
    if (!inv) for (let j = 0; j < n; j++) b[j] = b[j] * pow(z, j, Q) % Q;
    let jj = 0;
    for (let i = 1; i < n; i++) {
        let bit = n >> 1;
        while (jj & bit) { jj ^= bit; bit >>= 1; }
        jj |= bit;
        if (i < jj) { const t = b[i]; b[i] = b[jj]; b[jj] = t; }
    }
    const omega = pow(z, 2, Q);
    for (let len = 2; len <= n; len <<= 1) {
        let wl = pow(omega, n / len, Q);
        if (inv) wl = pow(wl, Q - 2, Q);
        const half = len >> 1;
        for (let i = 0; i < n; i += len) {
            let w = 1;
            for (let k = i; k < i + half; k++) {
                const u = b[k], v = b[k + half] * w % Q;
                b[k] = (u + v) % Q; b[k + half] = (u - v + Q) % Q;
                w = w * wl % Q;
            }
        }
    }
    if (inv) {
        const ni = pow(n, Q - 2, Q);
        const zi = pow(z, Q - 2, Q);
        for (let j = 0; j < n; j++) b[j] = b[j] * ni % Q * pow(zi, j, Q) % Q;
    }
    return b;
}
function mulMod(a, b) {
    const A = nttMod(a, false), B = nttMod(b, false);
    return nttMod(A.map((v, i) => v * B[i] % Q), true);
}
function invMod(a) {
    const A = nttMod(a, false);
    return nttMod(A.map(v => pow(v, Q - 2, Q)), true);
}
function computeH(f, g) {
    const BQ = BigInt(Q);
    const fn = f.map(v => Number(((v % BQ) + BQ) % BQ));
    const gn = g.map(v => Number(((v % BQ) + BQ) % BQ));
    return mulMod(invMod(fn), gn);
}

  
  function modqEncode(x, logn) {
    var n = 1 << logn, u;
    for (u = 0; u < n; u++) if (x[u] < 0 || x[u] >= Q) return null;
    var outLen = ((n * 14) + 7) >> 3;
    var buf = new Uint8Array(outLen);
    var acc = 0, accLen = 0, p = 0;
    for (u = 0; u < n; u++) {
      acc = ((acc << 14) | (x[u] & 0x3FFF)) >>> 0;
      accLen += 14;
      while (accLen >= 8) { accLen -= 8; buf[p++] = (acc >>> accLen) & 0xff; }
    }
    if (accLen > 0) buf[p] = (acc << (8 - accLen)) & 0xff;
    return buf;
  }

  
  var LAST_BNORM = 0;
  function bnormOk(f, g, logn) {
    
    var N = 1 << logn, hn = N >> 1, u;
    var a = new Float64Array(N), b = new Float64Array(N), d = new Float64Array(N);
    for (u = 0; u < N; u++) { a[u] = f[u]; b[u] = g[u]; }
    K.FFT(a, logn); K.FFT(b, logn);
    
    for (u = 0; u < hn; u++) {
      d[u] = 1 / (a[u] * a[u] + a[u + hn] * a[u + hn] + b[u] * b[u] + b[u + hn] * b[u + hn]);
    }
    
    for (u = 0; u < hn; u++) {
      a[u + hn] = -a[u + hn] * Q * d[u];
      a[u] = a[u] * Q * d[u];
      b[u + hn] = -b[u + hn] * Q * d[u];
      b[u] = b[u] * Q * d[u];
    }
    K.iFFT(a, logn); K.iFFT(b, logn);
    var s = 0;
    for (u = 0; u < N; u++) { s += a[u] * a[u]; s += b[u] * b[u]; }
    LAST_BNORM = s;
    return s < BNORM_MAX;
  }

  var GAUSS_HI = GAUSS.map(function (x) { return Number(x >> 32n); });
  var GAUSS_LO = GAUSS.map(function (x) { return Number(x & 0xffffffffn); });

  function makeSampler(nextByte) {
    

    function u64() {
      var lo = (nextByte() | (nextByte() << 8) | (nextByte() << 16) | (nextByte() << 24)) >>> 0;
      var hi = (nextByte() | (nextByte() << 8) | (nextByte() << 16) | (nextByte() << 24)) >>> 0;
      return [lo, hi];
    }
    return function mkgauss(logn) {
      var g = 1 << (10 - logn), val = 0, i;
      for (i = 0; i < g; i++) {
        var r = u64();
        var neg = (r[1] >>> 31) & 1;
        var rh = r[1] & 0x7fffffff, rl = r[0];
        var f = (rh < GAUSS_HI[0] || (rh === GAUSS_HI[0] && rl < GAUSS_LO[0])) ? 1 : 0, v = 0;
        var r2 = u64();
        var r2h = r2[1] & 0x7fffffff, r2l = r2[0];
        for (var k = 1; k < GAUSS.length; k++) {
          var t = (r2h > GAUSS_HI[k] || (r2h === GAUSS_HI[k] && r2l >= GAUSS_LO[k])) ? 1 : 0;
          if (t && !f) v = k;
          f |= t;
        }
        val += neg ? -v : v;
      }
      return val;
    };
  }

  
  var DIAG = [];
  function keygen(seed48, logn) {
    DIAG = [];
    if (!shake256) throw new Error('falconShake256 未加载');
    if (!K) throw new Error('FALCON_KG 未加载');
    if (logn !== 9 && logn !== 10) throw new Error('仅支持 Falcon-512 / 1024（logn=9/10）');
    var n = 1 << logn;
    var streamLen = 1 << 18;
    var stream = shake256(seed48, streamLen);
    var spos = 0;
    function nextByte() {
      if (spos >= stream.length) { streamLen <<= 1; stream = shake256(seed48, streamLen); }
      return stream[spos++];
    }
    var mkgauss = makeSampler(nextByte);
    var limfg = 1 << (K.MAX_FG_BITS[logn] - 1);
    var limF = (1 << (K.MAX_FG_BITS_F[logn] - 1)) - 1;
    var tries = 0;

    function smallPoly(mod2Box) {
      var out = new Array(n), u;
      for (u = 0; u < n; u++) for (;;) {
        var s = mkgauss(logn);
        if (s < -127 || s > 127) continue;
        if (u === n - 1) { if ((mod2Box.v ^ (s & 1)) === 0) continue; }
        else mod2Box.v ^= (s & 1);
        out[u] = s; break;
      }
      return out;
    }

    for (;;) {
      tries++;
      if (tries > 64) throw new Error('密钥生成重试超过 64 次（极罕见，请换种子）');
      

      var f = smallPoly({ v: 0 });
      var g = smallPoly({ v: 0 });
      var u, ok = true;
      for (u = 0; u < n; u++) {
        if (f[u] >= limfg || f[u] <= -limfg || g[u] >= limfg || g[u] <= -limfg) { ok = false; break; }
      }
      if (!ok) continue;
      var nf = 0, ng = 0;
      for (u = 0; u < n; u++) { nf += f[u] * f[u]; ng += g[u] * g[u]; }
      if (nf + ng >= 16823) { DIAG.push({ t: tries, why: 'R2', n: nf + ng, f: f.slice(0, 8), g: g.slice(0, 8) }); continue; }
      if (!bnormOk(f, g, logn)) { DIAG.push({ t: tries, why: 'R3', b: LAST_BNORM, f: f.slice(0, 8), g: g.slice(0, 8) }); continue; }
      DIAG.push({ t: tries, why: 'pass-bnorm', b: LAST_BNORM, f: f.slice(0, 8), g: g.slice(0, 8) });
      var h = K.compute_public(f, g, logn);
      if (!h) continue;
      var Fb = f.map(function (x) { return BigInt(x); });
      var Gb = g.map(function (x) { return BigInt(x); });
      var sol;
      try { sol = solveNTRU(Fb, Gb); } catch (e) { continue; }
      var F = sol[0], G = sol[1], mx = 0;
      for (u = 0; u < n; u++) {
        mx = Math.max(mx, Math.abs(Number(F[u])), Math.abs(Number(G[u])));
      }
      if (mx > limF) continue;
      var Fs = F.map(Number), Gs = G.map(Number);
      return { f: f, g: g, F: Fs, G: Gs, h: h, tries: tries, maxFG: mx };
    }
  }

  function encodeSkFull(f, g, F, logn) {
    var bf = K.trim_i8_encode(f, logn, K.MAX_FG_BITS[logn]);
    if (!bf) return null;
    var bg = K.trim_i8_encode(g, logn, K.MAX_FG_BITS[logn]);
    if (!bg) return null;
    var bF = K.trim_i8_encode(F, logn, K.MAX_FG_BITS_F[logn]);
    if (!bF) return null;
    var sk = new Uint8Array(1 + bf.length + bg.length + bF.length);
    sk[0] = 0x50 + logn;
    sk.set(bf, 1); sk.set(bg, 1 + bf.length); sk.set(bF, 1 + bf.length + bg.length);
    return sk;
  }
  function encodePkFull(h, logn) {
    var bh = modqEncode(h, logn);
    if (!bh) return null;
    var pk = new Uint8Array(1 + bh.length);
    pk[0] = 0x00 + logn;
    pk.set(bh, 1);
    return pk;
  }
  function b2h(b) { var s = '', i; for (i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2); return s; }
  function h2b(h) { return strictBytesIn(h, 'hex', 'Falcon Hex '); }
  function cat(a, b) { var r = new Uint8Array(a.length + b.length); r.set(a, 0); r.set(b, a.length); return r; }

  if (typeof globalThis !== 'undefined') { globalThis.__FALCON_KG_DIAG = function () { return DIAG; }; globalThis.__FALCON_KG_BNORM = function (f, g, logn) { bnormOk(f, g, logn); return LAST_BNORM; }; }
  var reg = (typeof globalThis !== 'undefined' && globalThis.reg) || function () { };
  reg({
    id: 'falcon-keygen',
    name: 'Falcon 密钥生成（FN-DSA / FIPS 205）',
    group: '后量子',
    key: true, param: true,
    keyLabel: '种子（48 字节 Hex，96 个十六进制字符；留空则随机生成）',
    paramLabel: '参数集：512 或 1024（留空默认 512）',
    info: '生成 Falcon 密钥对。种子经 SHAKE256 高斯采样得 f、g，解 f·G−g·F=q 得 F、G，算 h=g/f 编码。【官方对拍】同种子下 pk 与 PQClean 逐字节一致（512 测 8 组、1024 测 2 组，重试 2~35 次均一致）；sk 的 f、g 段一致，F 段因解不唯一而不同——数学等价，签名验签均有效。1024 约 4~8 秒。',
    enc: async function (b, k, p) {
      var logn = 9, t;
      t = String(p || '').trim();
      if (t === '1024') logn = 10;
      else if (t !== '' && t !== '512') throw new Error('参数集只能填 512 或 1024（当前「' + t + '」）');
      var seed;
      var ks = (k || '').replace(/\s+|0[xX]/g, '');
      if (!ks) {
        seed = lsctRandomBytes(48);
      } else {
        seed = h2b(ks);
        if (seed.length !== 48) throw new Error('种子必须是 48 字节（96 个十六进制字符），当前 ' + seed.length + ' 字节');
      }
      var t0 = Date.now();
      var r = keygen(seed, logn);
      var ms = Date.now() - t0;
      var sk = encodeSkFull(r.f, r.g, r.F, logn);
      var pk = encodePkFull(r.h, logn);
      if (!sk || !pk) throw new Error('密钥编码失败');
      var nm = 'Falcon-' + (logn === 9 ? 512 : 1024);
      return {
        text: nm + '\n' +
          '参数集     = ' + nm + '（n=' + (1 << logn) + '）\n' +
          '种子       = ' + b2h(seed) + '\n' +
          '重试次数   = ' + r.tries + ' 次\n' +
          'max|f,g|   = ' + Math.max.apply(null, r.f.concat(r.g).map(Math.abs)) + '\n' +
          'max|F,G|   = ' + r.maxFG + '（上限 127）\n' +
          '‖f‖²+‖g‖²  = ' + (r.f.reduce(function (a, x) { return a + x * x; }, 0) + r.g.reduce(function (a, x) { return a + x * x; }, 0)) + '（上限 16823）\n' +
          '耗时       = ' + ms + ' ms\n\n' +
          '公钥 pk（' + pk.length + ' 字节）=\n' + b2h(pk) + '\n\n' +
          '私钥 sk（' + sk.length + ' 字节）=\n' + b2h(sk) + '\n\n' +
          '提示：把私钥填进「Falcon 签名」条目的密钥栏即可签名；公钥填进「Falcon 验签」条目的密钥栏。'
      };
    }
  });

  if (typeof globalThis !== 'undefined') {
    globalThis.falconKeygen = keygen;
    globalThis.falconKeygenBytes = function (seedHex, logn) {
      var r = keygen(h2b(seedHex), logn || 9);
      return { sk: encodeSkFull(r.f, r.g, r.F, logn || 9), pk: encodePkFull(r.h, logn || 9), raw: r };
    };
  }
})();
