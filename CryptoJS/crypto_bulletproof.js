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

var BP_L = ED_L;
var BP_SINVREV = true; 
var BP_P = ED_P;

function bpq(a) { var v = a % BP_L; return v < 0n ? v + BP_L : v; }
function bpqAdd(a, b) { return bpq(a + b); }
function bpqSub(a, b) { return bpq(a - b); }
function bpqMul(a, b) { return bpq(a * b); }
function bpqNeg(a) { return bpq(-a); }
function bpqInv(a) {
  var t0 = 0n, t1 = 1n, r0 = BP_L, r1 = bpq(a), q, tr, tt;
  while (r1 !== 0n) { q = r0 / r1; tr = r0 - q * r1; r0 = r1; r1 = tr; tt = t0 - q * t1; t0 = t1; t1 = tt; }
  if (t0 < 0n) t0 += BP_L;
  return r0 === 1n ? t0 : 0n;
}

function bpF1600(buf) {
  var S = new Array(50), i;
  for (i = 0; i < 25; i++) {
    S[2 * i] = (buf[i * 8] | (buf[i * 8 + 1] << 8) | (buf[i * 8 + 2] << 16) | (buf[i * 8 + 3] << 24)) >>> 0;
    S[2 * i + 1] = (buf[i * 8 + 4] | (buf[i * 8 + 5] << 8) | (buf[i * 8 + 6] << 16) | (buf[i * 8 + 7] << 24)) >>> 0;
  }
  keccakF(S);
  for (i = 0; i < 25; i++) {
    var l = S[2 * i], h = S[2 * i + 1];
    buf[i * 8] = l & 0xff; buf[i * 8 + 1] = (l >>> 8) & 0xff;
    buf[i * 8 + 2] = (l >>> 16) & 0xff; buf[i * 8 + 3] = (l >>> 24) & 0xff;
    buf[i * 8 + 4] = h & 0xff; buf[i * 8 + 5] = (h >>> 8) & 0xff;
    buf[i * 8 + 6] = (h >>> 16) & 0xff; buf[i * 8 + 7] = (h >>> 24) & 0xff;
  }
}

var STROBE_R = 166;
var FLAG_I = 1, FLAG_A = 2, FLAG_C = 4, FLAG_T = 8, FLAG_M = 16, FLAG_K = 32;
function bpStrobeNew(protoLabel) {
  var st = new Uint8Array(200), i;
  st[0] = 1; st[1] = STROBE_R + 2; st[2] = 1; st[3] = 0; st[4] = 1; st[5] = 96;
  var s = "STROBEv1.0.2";
  for (i = 0; i < 12; i++) st[6 + i] = s.charCodeAt(i);
  bpF1600(st);
  var T = { st: st, pos: 0, posBegin: 0, curFlags: 0 };
  bpStrobeMetaAd(T, protoLabel, false);
  return T;
}
function bpStrobeRunF(T) {
  T.st[T.pos] ^= T.posBegin;
  T.st[T.pos + 1] ^= 0x04;
  T.st[STROBE_R + 1] ^= 0x80;
  bpF1600(T.st);
  T.pos = 0; T.posBegin = 0;
}
function bpStrobeAbsorb(T, d) {
  for (var i = 0; i < d.length; i++) { T.st[T.pos] ^= d[i]; T.pos++; if (T.pos === STROBE_R) bpStrobeRunF(T); }
}
function bpStrobeSqueeze(T, out) {
  for (var i = 0; i < out.length; i++) { out[i] = T.st[T.pos]; T.st[T.pos] = 0; T.pos++; if (T.pos === STROBE_R) bpStrobeRunF(T); }
}
function bpStrobeBeginOp(T, flags, more) {
  if (more) { if (T.curFlags !== flags) throw new Error('STROBE：续接 op 时 flag 不一致'); return; }
  if (flags & FLAG_T) throw new Error('STROBE：不支持 T flag');
  var oldBegin = T.posBegin;
  T.posBegin = T.pos + 1;
  T.curFlags = flags;
  bpStrobeAbsorb(T, [oldBegin, flags]);
  var forceF = 0 !== (flags & (FLAG_C | FLAG_K));
  if (forceF && T.pos !== 0) bpStrobeRunF(T);
}
function bpStrobeMetaAd(T, d, m) { bpStrobeBeginOp(T, FLAG_M | FLAG_A, m); bpStrobeAbsorb(T, d); }
function bpStrobeAd(T, d, m) { bpStrobeBeginOp(T, FLAG_A, m); bpStrobeAbsorb(T, d); }
function bpStrobePrf(T, out, m) { bpStrobeBeginOp(T, FLAG_I | FLAG_A | FLAG_C, m); bpStrobeSqueeze(T, out); }

var BP_LABELS = {};
function bpL(s) { if (!BP_LABELS[s]) { var o = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); BP_LABELS[s] = o; } return BP_LABELS[s]; }
function bpLE32(x) { return Uint8Array.from([x & 0xff, (x >>> 8) & 0xff, (x >>> 16) & 0xff, (x >>> 24) & 0xff]); }

function bpTranscriptNew(userLabel) {
  var T = bpStrobeNew(bpL("Merlin v1.0"));
  if (userLabel) bpTAppendMessage(T, bpL("dom-sep"), bpL(userLabel));
  return T;
}
function bpTAppendMessage(T, label, msg) {
  bpStrobeMetaAd(T, label, false);
  bpStrobeMetaAd(T, bpLE32(msg.length), true);
  bpStrobeAd(T, msg, false);
}
function bpTAppendU64(T, label, x) {
  var b = new Uint8Array(8), v = BigInt(x);
  for (var i = 0; i < 8; i++) b[i] = Number((v >> BigInt(8 * i)) & 0xffn);
  bpTAppendMessage(T, label, b);
}
function bpTChallengeBytes(T, label, len) {
  bpStrobeMetaAd(T, label, false);
  bpStrobeMetaAd(T, bpLE32(len), true);
  var out = new Uint8Array(len);
  bpStrobePrf(T, out, false);
  return out;
}

function bpTChallengeScalar(T, label) {
  var b = bpTChallengeBytes(T, label, 64), v = 0n;
  for (var i = 63; i >= 0; i--) v = (v << 8n) | BigInt(b[i]);
  return v % BP_L;
}
function bpTRangeproofDomainSep(T, n, m) {
  bpTAppendMessage(T, bpL("dom-sep"), bpL("rangeproof v1"));
  bpTAppendU64(T, bpL("n"), n);
  bpTAppendU64(T, bpL("m"), m);
}
function bpTIppDomainSep(T, n) {
  bpTAppendMessage(T, bpL("dom-sep"), bpL("ipp v1"));
  bpTAppendU64(T, bpL("n"), n);
}

var BP_PC = null;
function bpPedersenGens() {
  if (BP_PC) return BP_PC;
  var B = [ED_B[0], ED_B[1]];
  var comp = ristEncodeAffine(B);
  var h = sha3Digest(comp, 64);
  BP_PC = { B: B, BBlind: ristFromUniformBytes(h) };
  return BP_PC;
}

var BP_GENS = null;
function bpGenChain(labelBytes, count) {
  var pfx = "GeneratorsChain", input = new Uint8Array(15 + labelBytes.length), i;
  for (i = 0; i < 15; i++) input[i] = pfx.charCodeAt(i);
  input.set(labelBytes, 15);
  var out = shake256Digest(input, 64 * count), arr = [];
  for (i = 0; i < count; i++) arr.push(ristFromUniformBytes(out.subarray(i * 64, i * 64 + 64)));
  return arr;
}
function bpGensLabel(c, idx) {
  var l = new Uint8Array(5);
  l[0] = c.charCodeAt(0);
  l[1] = idx & 0xff; l[2] = (idx >>> 8) & 0xff; l[3] = (idx >>> 16) & 0xff; l[4] = (idx >>> 24) & 0xff;
  return l;
}
function bpBpGens(gensCapacity, partyCapacity) {
  var G = [], H = [], i;
  for (i = 0; i < partyCapacity; i++) {
    G.push(bpGenChain(bpGensLabel('G', i), gensCapacity));
    H.push(bpGenChain(bpGensLabel('H', i), gensCapacity));
  }
  return { G: G, H: H };
}

function bpAggGens(gens, which, n, m) {
  var src = which === 'G' ? gens.G : gens.H, out = [], p, g;
  for (p = 0; p < m; p++) for (g = 0; g < n; g++) out.push(src[p][g]);
  return out;
}

function bpExpIter(base, count) { var a = [], p = 1n; for (var i = 0; i < count; i++) { a.push(p); p = bpqMul(p, base); } return a; }
function bpSumOfPowers(base, count) { var s = 0n, p = 1n; for (var i = 0; i < count; i++) { s = bpqAdd(s, p); p = bpqMul(p, base); } return s; }
function bpDelta(n, m, y, z) {
  var sumY = bpSumOfPowers(y, n * m), sum2 = bpSumOfPowers(2n, n), sumZ = bpSumOfPowers(z, m);
  var z2 = bpqMul(z, z), z3 = bpqMul(z2, z);
  return bpqSub(bpqMul(bpqSub(z, z2), sumY), bpqMul(bpqMul(z3, sum2), sumZ));
}

function bpScalarFromBytes(b) {
  var v = 0n;
  for (var i = 31; i >= 0; i--) v = (v << 8n) | BigInt(b[i]);
  return v % BP_L;
}
function bpPointFromBytes(b) { return ristToAffine(ristDecode(b)); }
function bpRangeProofFromBytes(raw) {
  if (raw.length < 224) throw new Error('RangeProof 至少 224 字节，当前 ' + raw.length);
  var o = { A: bpPointFromBytes(raw.subarray(0, 32)), S: bpPointFromBytes(raw.subarray(32, 64)),
    T1: bpPointFromBytes(raw.subarray(64, 96)), T2: bpPointFromBytes(raw.subarray(96, 128)) };
  o.Abytes = raw.subarray(0, 32); o.Sbytes = raw.subarray(32, 64);
  o.T1bytes = raw.subarray(64, 96); o.T2bytes = raw.subarray(96, 128);
  o.txBytes = raw.subarray(128, 160); o.txBlindingBytes = raw.subarray(160, 192); o.eBlindingBytes = raw.subarray(192, 224);
  o.tx = bpScalarFromBytes(o.txBytes);
  o.txBlinding = bpScalarFromBytes(o.txBlindingBytes);
  o.eBlinding = bpScalarFromBytes(o.eBlindingBytes);
  var rest = raw.length - 224;
  
  var lg = (rest - 64) / 64;
  if (!Number.isInteger(lg) || lg < 0) throw new Error('RangeProof 尾部长度异常：' + rest + ' 字节');
  o.L = []; o.R = []; o.Lbytes = []; o.Rbytes = [];
  

  var p = 224, i;
  for (i = 0; i < lg; i++) {
    o.Lbytes.push(raw.subarray(p, p + 32)); o.L.push(bpPointFromBytes(raw.subarray(p, p + 32))); p += 32;
    o.Rbytes.push(raw.subarray(p, p + 32)); o.R.push(bpPointFromBytes(raw.subarray(p, p + 32))); p += 32;
  }
  o.a = bpScalarFromBytes(raw.subarray(p, p + 32));
  o.b = bpScalarFromBytes(raw.subarray(p + 32, p + 64));
  return o;
}

function bpIpaVerificationScalars(proof, n, T) {
  var lgN = proof.L.length, i;
  if (lgN >= 32) throw new Error('IPA 轮数过大');
  if (n !== (1 << lgN)) throw new Error('IPA 长度 ' + n + ' 与 L/R 对数 ' + lgN + ' 不符');
  bpTIppDomainSep(T, n);
  var challenges = [];
  for (i = 0; i < lgN; i++) {
    bpTAppendMessage(T, bpL("L"), proof.Lbytes[i]);
    bpTAppendMessage(T, bpL("R"), proof.Rbytes[i]);
    challenges.push(bpTChallengeScalar(T, bpL("u")));
  }
  var inv = challenges.map(bpqInv), allinv = 1n;
  for (i = 0; i < lgN; i++) allinv = bpqMul(allinv, inv[i]);
  var chSq = challenges.map(function (c) { return bpqMul(c, c); });
  var chInvSq = inv.map(function (c) { return bpqMul(c, c); });
  

  var s = new Array(n);
  s[0] = allinv;
  for (i = 1; i < n; i++) {
    var lgI = 31 - Math.clz32(i), k = 1 << lgI;
    s[i] = bpqMul(s[i - k], chSq[(lgN - 1) - lgI]);
  }
  return { xSq: chSq, xInvSq: chInvSq, s: s };
}

function bpVerifyRangeProofPoint(raw, Vlist, n, c) {
  var proof = bpRangeProofFromBytes(raw), m = Vlist.length, i, j;
  if (!(n === 8 || n === 16 || n === 32 || n === 64)) throw new Error('n 必须是 8/16/32/64');
  var T = bpTranscriptNew2();
  var pg = bpPedersenGens();
  if (!BP_GENS) BP_GENS = bpBpGens(64, 8);
  var gens = BP_GENS;
  bpTRangeproofDomainSep(T, n, m);
  for (i = 0; i < m; i++) bpTAppendMessage(T, bpL("V"), Vlist[i]);
  bpTAppendMessage(T, bpL("A"), proof.Abytes);
  bpTAppendMessage(T, bpL("S"), proof.Sbytes);
  var y = bpTChallengeScalar(T, bpL("y"));
  var z = bpTChallengeScalar(T, bpL("z"));
  var zz = bpqMul(z, z), minusZ = bpqNeg(z);
  bpTAppendMessage(T, bpL("T_1"), proof.T1bytes);
  bpTAppendMessage(T, bpL("T_2"), proof.T2bytes);
  var x = bpTChallengeScalar(T, bpL("x"));
  bpTAppendMessage(T, bpL("t_x"), proof.txBytes);
  bpTAppendMessage(T, bpL("t_x_blinding"), proof.txBlindingBytes);
  bpTAppendMessage(T, bpL("e_blinding"), proof.eBlindingBytes);
  var w = bpTChallengeScalar(T, bpL("w"));
  var ipa = bpIpaVerificationScalars(proof, n * m, T);
  var s = ipa.s, sInv = s.slice().reverse();
  var a = proof.a, b = proof.b;
  var powers2 = bpExpIter(2n, n), expZ = bpExpIter(z, m), concatZ2 = [];
  for (j = 0; j < m; j++) for (i = 0; i < n; i++) concatZ2.push(bpqMul(powers2[i], expZ[j]));
  var expYinv = bpExpIter(bpqInv(y), n * m);
  var g = [], h = [];
  for (i = 0; i < n * m; i++) g.push(bpqSub(minusZ, bpqMul(a, s[i])));
  for (i = 0; i < n * m; i++) h.push(bpqAdd(z, bpqMul(expYinv[i], bpqSub(bpqMul(zz, concatZ2[i]), bpqMul(b, sInv[i])))));
  var vcScalars = [];
  for (j = 0; j < m; j++) vcScalars.push(bpqMul(bpqMul(c, zz), expZ[j]));
  var delta = bpDelta(n, m, y, z);
  var basepointScalar = bpqAdd(bpqMul(w, bpqSub(proof.tx, bpqMul(a, b))), bpqMul(c, bpqSub(delta, proof.tx)));
  var scalars = [1n, x, bpqMul(c, x), bpqMul(c, bpqMul(x, x))];
  scalars = scalars.concat(ipa.xSq, ipa.xInvSq);
  scalars.push(bpqSub(bpqNeg(proof.eBlinding), bpqMul(c, proof.txBlinding)));
  scalars.push(basepointScalar);
  scalars = scalars.concat(g, h, vcScalars);
  var points = [proof.A, proof.S, proof.T1, proof.T2];
  points = points.concat(proof.L, proof.R);
  points.push(pg.BBlind, pg.B);
  points = points.concat(bpAggGens(gens, 'G', n, m), bpAggGens(gens, 'H', n, m));
  for (j = 0; j < m; j++) points.push(bpPointFromBytes(Vlist[j]));
  if (scalars.length !== points.length) throw new Error('内部错误：标量/点数量不等');
  

  var R = edMultiScalarMul(points, scalars);
  if (R === null) return false;
  return R;
}

function bpIsIdentity(P) {
  if (P === null) return true;
  var e = ristEncodeAffine(P);
  for (var i = 0; i < 32; i++) if (e[i] !== 0) return false;
  return true;
}
function bpVerifyRangeProof(raw, Vlist, n, c) {
  return bpIsIdentity(bpVerifyRangeProofPoint(raw, Vlist, n, c));
}
var BP_TRANSCRIPT_LABEL = "Deserialize-And-Verify Test";
function bpTranscriptNew2() { return bpTranscriptNew(BP_TRANSCRIPT_LABEL); }

function bpParseVList(s) {
  var parts = String(s).split(/[,\s;]+/).filter(function (x) { return x.length; });
  if (!parts.length) throw new Error('请提供至少一个值承诺 V（32 字节 Hex）');
  return parts.map(function (h) {
    if (!/^[0-9a-fA-F]{64}$/.test(h)) throw new Error('值承诺必须是 32 字节 Hex：' + h.slice(0, 16));
    return hexToBytes(h);
  });
}
function bpParseN(s) {
  var n = parseInt(String(s).trim(), 10);
  if (n !== 8 && n !== 16 && n !== 32 && n !== 64) throw new Error('位宽 n 必须是 8 / 16 / 32 / 64');
  return n;
}
if (typeof reg === 'function') {
  reg({
    id: 'bulletproof-verify', name: 'Bulletproofs 范围证明验证（Ristretto255）',
    group: '椭圆曲线与高级代数',
    key: true, param: true,
    keyLabel: '值承诺 V（32 字节 Hex，多个用逗号分隔；个数即聚合数 m）',
    paramLabel: '位宽 n（8 / 16 / 32 / 64）',
    info: '校验 dalek bulletproofs 生成的范围证明。\n【输入】证明 Hex；【密钥】值承诺 V（多个用逗号分隔，个数即 m）；【参数】位宽 n。\n⚠ 只有验证方，无证明方。',
    enc: function (b, k, p, fmt) {
      var raw;
      if (b instanceof Uint8Array || ArrayBuffer.isView(b)) raw = new Uint8Array(b.buffer || b);
      else {
        var s = String(b).trim();
        
        s = s.replace(/^0x/i, '').replace(/\s+/g, '');
        if (!/^[0-9a-fA-F]+$/.test(s)) throw new Error('证明必须是 Hex 字符串或 Hex 字节');
        if (s.length % 2) throw new Error('Hex 长度必须为偶数，当前 ' + s.length);
        raw = hexToBytes(s);
      }
      var V = bpParseVList(k);
      var n = bpParseN(p);
      if (V.length > 8) throw new Error('聚合数 m 最多 8（生成器容量 8）');
      var ok = bpVerifyRangeProof(raw, V, n, 1n);
      return ok ? '✓ 验证通过：证明合法（值均在 [0, 2^' + n + ') 内）'
        : '✗ 验证失败：证明不成立或数据被篡改';
    },
    dec: function (b, k, p, fmt) {
      
      return this.enc(b, k, p, fmt);
    }
  });
}
