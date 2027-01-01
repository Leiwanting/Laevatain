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

var SPX_N = 16, SPX_H = 66, SPX_D = 22, SPX_HP = SPX_H / SPX_D;   
var SPX_K = 33, SPX_A = 6, SPX_T = 1 << SPX_A;                    
var SPX_W = 16, SPX_LEN1 = 32, SPX_LEN2 = 3, SPX_LEN = 35;
var SPX_SIGBYTES = 17088, SPX_PKBYTES = 32, SPX_SKBYTES = 64;
var SPX_FORS_MSG = Math.ceil(SPX_K * SPX_A / 8);                  
var SPX_TREE_BITS = SPX_H - SPX_HP;                               
var SPX_TREE_BYTES = Math.ceil(SPX_TREE_BITS / 8);                
var SPX_LEAF_BYTES = Math.ceil(SPX_HP / 8);                       
var SPX_DGST = SPX_FORS_MSG + SPX_TREE_BYTES + SPX_LEAF_BYTES;    

var A_WOTS = 0, A_WOTSPK = 1, A_HASHTREE = 2,
    A_FORSTREE = 3, A_FORSPK = 4, A_WOTSPRF = 5, A_FORSPRF = 6;

function adrNew() { return new Uint8Array(32); }
function adrCopy(a) { return new Uint8Array(a); }
function spxU32be(a, o, v) { a[o] = (v >>> 24) & 0xff; a[o + 1] = (v >>> 16) & 0xff; a[o + 2] = (v >>> 8) & 0xff; a[o + 3] = v & 0xff; }
function setLayer(a, v) { spxU32be(a, 0, v); }
function setTree(a, v) { v = BigInt(v); spxU32be(a, 4, 0); spxU32be(a, 8, Number((v >> 32n) & 0xffffffffn)); spxU32be(a, 12, Number(v & 0xffffffffn)); }
function setType(a, v) { spxU32be(a, 16, v); }        
function setKeyPair(a, v) { spxU32be(a, 20, v); }
function setChain(a, v) { spxU32be(a, 24, v); }
function setHash(a, v) { spxU32be(a, 28, v); }
function setTreeHeight(a, v) { spxU32be(a, 24, v); }
function setTreeIndex(a, v) { spxU32be(a, 28, v); }
function copyKeypair(dst, src) { dst.set(src.subarray(0, 24), 0); }  

function spxCat(parts) {
  var n = 0, i;
  for (i = 0; i < parts.length; i++) n += parts[i].length;
  var o = new Uint8Array(n), p = 0;
  for (i = 0; i < parts.length; i++) { o.set(parts[i], p); p += parts[i].length; }
  return o;
}

function spxThash(pkSeed, adrs, input, blocks) {
  var pre = spxCat([pkSeed, adrs]);
  var bm = shake256Digest(pre, blocks * SPX_N);
  var x = new Uint8Array(input.length);
  for (var i = 0; i < input.length; i++) x[i] = input[i] ^ bm[i];
  return shake256Digest(spxCat([pre, x]), SPX_N);
}
function spxF(pkSeed, adrs, m) { return spxThash(pkSeed, adrs, m, 1); }
function spxH(pkSeed, adrs, m1, m2) { return spxThash(pkSeed, adrs, spxCat([m1, m2]), 2); }
function spxT(pkSeed, adrs, m, l) { return spxThash(pkSeed, adrs, m, l); }
function spxPRF(pkSeed, skSeed, adrs) { return shake256Digest(spxCat([pkSeed, adrs, skSeed]), SPX_N); }
function spxPRFmsg(skPrf, optRand, m) { return shake256Digest(spxCat([skPrf, optRand, m]), SPX_N); }
function spxHmsg(R, pk, m) { return shake256Digest(spxCat([R, pk, m]), SPX_DGST); }
function bytesToUll(b, off, nb) { var v = 0n; for (var i = 0; i < nb; i++) v = (v << 8n) | BigInt(b[off + i]); return v; }

function wotsGenSk(pkSeed, skSeed, adrs) {
  var sk = [];
  for (var i = 0; i < SPX_LEN; i++) {
    var a = adrCopy(adrs); setChain(a, i); setHash(a, 0); setType(a, A_WOTSPRF);
    sk.push(spxPRF(pkSeed, skSeed, a));
  }
  return sk;
}
function wotsGenPk(pkSeed, skSeed, adrs) {
  var sk = wotsGenSk(pkSeed, skSeed, adrs), pk = new Uint8Array(SPX_LEN * SPX_N);
  for (var i = 0; i < SPX_LEN; i++) {
    var a = adrCopy(adrs); setType(a, A_WOTS); setChain(a, i);
    var t = sk[i];
    for (var j = 0; j < SPX_W - 1; j++) { setHash(a, j); t = spxF(pkSeed, a, t); }
    pk.set(t, i * SPX_N);
  }
  return pk;
}
function baseW(input, outLen) {
  var out = [], inIdx = 0, bits = 0, total = 0;
  for (var c = 0; c < outLen; c++) {
    if (bits === 0) { total = input[inIdx++]; bits = 8; }
    bits -= 4;
    out.push((total >> bits) & (SPX_W - 1));
  }
  return out;
}
function chainLengths(msg) {
  var b = baseW(msg, SPX_LEN1), csum = 0, i;
  for (i = 0; i < SPX_LEN1; i++) csum += SPX_W - 1 - b[i];
  csum = csum << ((8 - ((SPX_LEN2 * 4) % 8)) % 8);
  var cb = new Uint8Array([(csum >> 8) & 0xff, csum & 0xff]);
  return b.concat(baseW(cb, SPX_LEN2));
}
function wotsSign(msg, pkSeed, skSeed, adrs) {
  var sk = wotsGenSk(pkSeed, skSeed, adrs), m = chainLengths(msg);
  var sig = new Uint8Array(SPX_LEN * SPX_N);
  for (var i = 0; i < SPX_LEN; i++) {
    var a = adrCopy(adrs); setType(a, A_WOTS); setChain(a, i);
    var t = sk[i];
    for (var j = 0; j < m[i]; j++) { setHash(a, j); t = spxF(pkSeed, a, t); }
    sig.set(t, i * SPX_N);
  }
  return sig;
}
function wotsPkFromSig(sig, msg, pkSeed, adrs) {
  var m = chainLengths(msg), pk = new Uint8Array(SPX_LEN * SPX_N);
  for (var i = 0; i < SPX_LEN; i++) {
    var a = adrCopy(adrs); setType(a, A_WOTS); setChain(a, i);
    var t = sig.subarray(i * SPX_N, (i + 1) * SPX_N);
    for (var j = m[i]; j < SPX_W - 1; j++) { setHash(a, j); t = spxF(pkSeed, a, t); }
    pk.set(t, i * SPX_N);
  }
  return pk;
}
function xmssLeaf(pkSeed, adrs, wotsPk) {
  var a = adrCopy(adrs); setType(a, A_WOTSPK);
  return spxT(pkSeed, a, wotsPk, SPX_LEN);
}
function xmssTree(pkSeed, skSeed, adrs) {
  var lv = [], cur = [], i;
  for (i = 0; i < (1 << SPX_HP); i++) {
    var w = adrCopy(adrs); setKeyPair(w, i);
    cur.push(xmssLeaf(pkSeed, w, wotsGenPk(pkSeed, skSeed, w)));
  }
  lv.push(cur);
  for (var h = 1; h <= SPX_HP; h++) {
    var next = [];
    for (i = 0; i < (cur.length >> 1); i++) {
      var a = adrCopy(adrs); setType(a, A_HASHTREE); setTreeHeight(a, h); setTreeIndex(a, i);
      next.push(spxH(pkSeed, a, cur[2 * i], cur[2 * i + 1]));
    }
    lv.push(next); cur = next;
  }
  return lv;
}
function xmssSign(msg, pkSeed, skSeed, adrs, kp) {
  var w = adrCopy(adrs); setKeyPair(w, kp);
  var sig = wotsSign(msg, pkSeed, skSeed, w);
  var lv = xmssTree(pkSeed, skSeed, adrs), auth = [], nodeIdx = kp;
  for (var h = 0; h < SPX_HP; h++) { auth.push(lv[h][nodeIdx ^ 1]); nodeIdx >>= 1; }
  return { sig: sig, auth: auth, root: lv[SPX_HP][0] };
}
function xmssPkFromSig(sig, auth, msg, pkSeed, adrs, kp) {
  var w = adrCopy(adrs); setKeyPair(w, kp);
  var node = xmssLeaf(pkSeed, w, wotsPkFromSig(sig, msg, pkSeed, w)), nodeIdx = kp;
  for (var h = 0; h < SPX_HP; h++) {
    var a = adrCopy(adrs); setType(a, A_HASHTREE); setTreeHeight(a, h + 1); setTreeIndex(a, nodeIdx >> 1);
    node = (nodeIdx & 1) ? spxH(pkSeed, a, auth[h], node) : spxH(pkSeed, a, node, auth[h]);
    nodeIdx >>= 1;
  }
  return node;
}

function messageToIndices(m) {
  var idx = [], off = 0;
  for (var i = 0; i < SPX_K; i++) {
    var v = 0;
    for (var j = 0; j < SPX_A; j++) { v ^= ((m[off >> 3] >> (off & 7)) & 1) << j; off++; }
    idx.push(v);
  }
  return idx;
}
function forsGenSk(pkSeed, skSeed, adrs, treeIdx) {
  var a = adrCopy(adrs); setType(a, A_FORSPRF); setTreeHeight(a, 0); setTreeIndex(a, treeIdx);
  return spxPRF(pkSeed, skSeed, a);
}
function forsLeaf(pkSeed, skSeed, adrs, treeIdx) {
  var a = adrCopy(adrs); setType(a, A_FORSPRF); setTreeHeight(a, 0); setTreeIndex(a, treeIdx);
  var sk = spxPRF(pkSeed, skSeed, a);
  setType(a, A_FORSTREE);
  return spxF(pkSeed, a, sk);
}
function forsTree(pkSeed, skSeed, adrs, treeIdx) {
  var lv = [], cur = [], i;
  for (i = 0; i < SPX_T; i++) cur.push(forsLeaf(pkSeed, skSeed, adrs, treeIdx * SPX_T + i));
  lv.push(cur);
  for (var h = 1; h <= SPX_A; h++) {
    var next = [], off = treeIdx * (SPX_T >> h);
    for (i = 0; i < (cur.length >> 1); i++) {
      var a = adrCopy(adrs); setType(a, A_FORSTREE); setTreeHeight(a, h); setTreeIndex(a, off + i);
      next.push(spxH(pkSeed, a, cur[2 * i], cur[2 * i + 1]));
    }
    lv.push(next); cur = next;
  }
  return lv;
}
function forsSign(md, pkSeed, skSeed, adrs) {
  var idx = messageToIndices(md), sig = [], auth = [];
  for (var i = 0; i < SPX_K; i++) {
    var off = i * SPX_T;
    sig.push(forsGenSk(pkSeed, skSeed, adrs, idx[i] + off));
    var lv = forsTree(pkSeed, skSeed, adrs, i), a = [], nodeIdx = idx[i];
    for (var h = 0; h < SPX_A; h++) { a.push(lv[h][nodeIdx ^ 1]); nodeIdx >>= 1; }
    auth.push(a);
  }
  var roots = [];
  for (var q = 0; q < SPX_K; q++) { var lvq = forsTree(pkSeed, skSeed, adrs, q); roots.push(lvq[SPX_A][0]); }
  var pa = adrCopy(adrs); setType(pa, A_FORSPK);
  return { sig: sig, auth: auth, idx: idx, pk: spxT(pkSeed, pa, spxCat(roots), SPX_K) };
}
function forsPkFromSig(sig, auth, md, pkSeed, adrs) {
  var idx = messageToIndices(md), roots = [];
  for (var i = 0; i < SPX_K; i++) {
    var off = i * SPX_T;
    var a0 = adrCopy(adrs); setType(a0, A_FORSTREE); setTreeHeight(a0, 0); setTreeIndex(a0, idx[i] + off);
    var node = spxF(pkSeed, a0, sig[i]), nodeIdx = idx[i];
    for (var h = 0; h < SPX_A; h++) {
      var a = adrCopy(adrs); setType(a, A_FORSTREE); setTreeHeight(a, h + 1);
      setTreeIndex(a, i * (SPX_T >> (h + 1)) + (nodeIdx >> 1));
      node = (nodeIdx & 1) ? spxH(pkSeed, a, auth[i][h], node) : spxH(pkSeed, a, node, auth[i][h]);
      nodeIdx >>= 1;
    }
    roots.push(node);
  }
  var pa = adrCopy(adrs); setType(pa, A_FORSPK);
  return spxT(pkSeed, pa, spxCat(roots), SPX_K);
}

function spxGenKeypair(seed48) {
  var skSeed = seed48.subarray(0, 16), pkSeed = seed48.subarray(32, 48);
  var a = adrNew(); setLayer(a, SPX_D - 1); setTree(a, 0n);
  var root = xmssTree(pkSeed, skSeed, a)[SPX_HP][0];
  return { sk: spxCat([seed48, root]), pk: spxCat([pkSeed, root]) };
}
function spxIndices(md) {
  var tree = bytesToUll(md, SPX_FORS_MSG, SPX_TREE_BYTES) & ((1n << BigInt(SPX_TREE_BITS)) - 1n);
  var leaf = md[SPX_FORS_MSG + SPX_TREE_BYTES] & ((1 << SPX_HP) - 1);
  return { tree: tree, leaf: leaf };
}
function spxSign(msg, sk, optRand) {
  optRand = optRand || new Uint8Array(SPX_N);
  var skSeed = sk.subarray(0, 16), skPrf = sk.subarray(16, 32),
      pkSeed = sk.subarray(32, 48), pk = sk.subarray(32, 64);
  var R = spxPRFmsg(skPrf, optRand, msg);
  var md = spxHmsg(R, pk, msg);
  var idx = spxIndices(md);
  var fa = adrNew(); setLayer(fa, 0); setTree(fa, idx.tree); setKeyPair(fa, idx.leaf);
  var fs = forsSign(md, pkSeed, skSeed, fa);
  

  var parts = [R];
  for (var i = 0; i < SPX_K; i++) { parts.push(fs.sig[i]); parts.push(spxCat(fs.auth[i])); }
  var m = fs.pk;
  for (var layer = 0; layer < SPX_D; layer++) {
    var a = adrNew(); setLayer(a, layer); setTree(a, idx.tree >> BigInt(SPX_HP * layer));
    var kp = (layer === 0) ? idx.leaf
           : Number((idx.tree >> BigInt(SPX_HP * (layer - 1))) & ((1n << BigInt(SPX_HP)) - 1n));
    var xs = xmssSign(m, pkSeed, skSeed, a, kp);
    parts.push(xs.sig);
    parts.push(spxCat(xs.auth));
    m = xs.root;
  }
  var tot = 0; for (var q = 0; q < parts.length; q++) tot += parts[q].length;
  if (typeof globalThis !== 'undefined' && globalThis.__SPXDBG) {
    console.log('[dbg] parts 数=' + parts.length + ' 总计=' + tot +
      ' 明细前6=' + parts.slice(0, 6).map(function (z) { return z.length; }).join(','));
  }
  return spxCat(parts);
}
function spxVerify(msg, sig, pk) {
  if (!sig || sig.length !== SPX_SIGBYTES || !pk || pk.length !== SPX_PKBYTES) return false;
  var pkSeed = pk.subarray(0, 16), pkRoot = pk.subarray(16, 32);
  var R = sig.subarray(0, SPX_N);
  var md = spxHmsg(R, pk, msg);
  var idx = spxIndices(md);
  var pos = SPX_N, fsig = [], fauth = [], i;
  for (i = 0; i < SPX_K; i++) {
    fsig.push(sig.subarray(pos, pos + SPX_N)); pos += SPX_N;
    var aa = [];
    for (var h = 0; h < SPX_A; h++) { aa.push(sig.subarray(pos, pos + SPX_N)); pos += SPX_N; }
    fauth.push(aa);
  }
  var fa = adrNew(); setLayer(fa, 0); setTree(fa, idx.tree); setKeyPair(fa, idx.leaf);
  var m = forsPkFromSig(fsig, fauth, md, pkSeed, fa);
  for (var layer = 0; layer < SPX_D; layer++) {
    var a = adrNew(); setLayer(a, layer); setTree(a, idx.tree >> BigInt(SPX_HP * layer));
    var kp = (layer === 0) ? idx.leaf
           : Number((idx.tree >> BigInt(SPX_HP * (layer - 1))) & ((1n << BigInt(SPX_HP)) - 1n));
    var xsig = sig.subarray(pos, pos + SPX_LEN * SPX_N); pos += SPX_LEN * SPX_N;
    var auth = [];
    for (var hh = 0; hh < SPX_HP; hh++) { auth.push(sig.subarray(pos, pos + SPX_N)); pos += SPX_N; }
    m = xmssPkFromSig(xsig, auth, m, pkSeed, a, kp);
  }
  for (i = 0; i < SPX_N; i++) if (m[i] !== pkRoot[i]) return false;
  return true;
}
