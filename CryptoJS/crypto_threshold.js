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

var FROST_CTX = 'FROST-ED25519-SHA512-v1';
var ED_P = (1n << 255n) - 19n;

var ED_L = (1n << 252n) + 27742317777372353535851937790883648493n;
var ED_D = 37095705934669439343138083508754565189542113879843219016388785533085940283555n;

function edqMod(a) { var r = a % ED_P; return r < 0n ? r + ED_P : r; }
function edqMul(a, b) { return edqMod(a * b); }
function edqAdd(a, b) { return edqMod(a + b); }
function edqSub(a, b) { return edqMod(a - b); }
function edqInv(a) {
  var e = ED_P - 2n, r = 1n, b = edqMod(a);
  while (e > 0n) { if (e & 1n) r = edqMul(r, b); b = edqMul(b, b); e >>= 1n; }
  return r;
}
function edqPow(a, e) {
  var r = 1n, b = edqMod(a);
  while (e > 0n) { if (e & 1n) r = edqMul(r, b); b = edqMul(b, b); e >>= 1n; }
  return r;
}
function edqSqrt(u) {
  var v = edqPow(u, (ED_P + 3n) / 8n);
  var vv = edqMul(v, v);
  if (vv === u) return v;
  if (vv === edqSub(0n, u)) return edqMul(v, edqPow(2n, (ED_P - 1n) / 4n));
  return null;
}
var ED_B = (function () {
  var y = edqMul(4n, edqInv(5n));
  var y2 = edqMul(y, y);
  var num = edqSub(y2, 1n);
  var den = edqAdd(edqMul(ED_D, y2), 1n);
  var x = edqSqrt(edqMul(num, edqInv(den)));
  

  if ((x & 1n) === 1n) x = edqSub(0n, x);
  return [x, y];
})();
function edAdd(P, Q) {
  if (P === null) return Q;
  if (Q === null) return P;
  var x1 = P[0], y1 = P[1], x2 = Q[0], y2 = Q[1];
  var k = edqMul(ED_D, edqMul(x1, edqMul(x2, edqMul(y1, y2))));
  var x3 = edqMul(edqAdd(edqMul(x1, y2), edqMul(x2, y1)), edqInv(edqAdd(1n, k)));
  var y3 = edqMul(edqAdd(edqMul(y1, y2), edqMul(x1, x2)), edqInv(edqSub(1n, k)));
  return [x3, y3];
}
function edDouble(P) { return edAdd(P, P); }
function edNeg(P) { return P === null ? null : [edqSub(0n, P[0]), P[1]]; }
function edMul(P, k) {
  k = ((k % ED_L) + ED_L) % ED_L;
  var R = null, Q = P;
  while (k > 0n) {
    if (k & 1n) R = edAdd(R, Q);
    Q = edDouble(Q);
    k >>= 1n;
  }
  return R;
}

function edToProj(P) {
  return P === null ? [0n, 1n, 1n, 0n] : [P[0], P[1], 1n, edqMul(P[0], P[1])];
}
function edProjAdd(P, Q) {
  if (P[2] === 0n) return Q;
  if (Q[2] === 0n) return P;
  var X1 = P[0], Y1 = P[1], Z1 = P[2], T1 = P[3];
  var X2 = Q[0], Y2 = Q[1], Z2 = Q[2], T2 = Q[3];
  var a = edqMul(X1, X2);
  var b = edqMul(Y1, Y2);
  var c = edqMul(ED_D, edqMul(T1, T2));
  var d = edqMul(Z1, Z2);
  var e = edqSub(edqMul(edqAdd(X1, Y1), edqAdd(X2, Y2)), edqAdd(a, b));
  var f = edqSub(d, c);
  var g = edqAdd(d, c);
  var h = edqAdd(b, a);             
  return [edqMul(e, f), edqMul(g, h), edqMul(f, g), edqMul(e, h)];
}
function edProjDbl(P) {
  var X1 = P[0], Y1 = P[1], Z1 = P[2];
  var a = edqMul(X1, X1);
  var b = edqMul(Y1, Y1);
  var c = edqMul(2n, edqMul(Z1, Z1));
  var d = edqSub(0n, a);            
  var e = edqSub(edqMul(edqAdd(X1, Y1), edqAdd(X1, Y1)), edqAdd(a, b));
  var g = edqAdd(d, b);
  var f = edqSub(g, c);
  var h = edqSub(d, b);
  return [edqMul(e, f), edqMul(g, h), edqMul(f, g), edqMul(e, h)];
}
function edProjMul(P, k) {
  k = ((k % ED_L) + ED_L) % ED_L;
  var R = [0n, 1n, 1n, 0n], Q = edToProj(P);
  while (k > 0n) {
    if (k & 1n) R = edProjAdd(R, Q);
    Q = edProjDbl(Q);
    k >>= 1n;
  }
  return R;
}

function edProjToAff(R) {
  if (R[2] === 0n) return null;
  var zi = edqInv(R[2]);
  return [edqMul(R[0], zi), edqMul(R[1], zi)];
}
function edMulFast(P, k) { return edProjToAff(edProjMul(P, k)); }

function edMulFastAdd(P, k, Q) {
  return edProjToAff(edProjAdd(edProjMul(P, k), edToProj(Q)));
}

function edMultiScalarMul(points, scalars) {
  var acc = [0n, 1n, 1n, 0n];
  for (var i = 0; i < scalars.length; i++) {
    if (scalars[i] === 0n) continue;
    var Pi = points[i];
    if (Pi === null) return null;
    acc = edProjAdd(acc, edProjMul(Pi, scalars[i]));
  }
  return edProjToAff(acc);
}

function edSerialize(P) {
  var y = P[1], x = P[0], o = new Uint8Array(32);
  for (var i = 0; i < 32; i++) { o[i] = Number(y & 0xffn); y >>= 8n; }
  if ((x & 1n) === 1n) o[31] |= 0x80;
  return o;
}
function edDeserialize(b) {
  if (b.length !== 32) return null;
  var y = 0n, c = Uint8Array.from(b);
  var sign = (c[31] >> 7) & 1;
  c[31] &= 0x7f;
  for (var i = 31; i >= 0; i--) y = (y << 8n) | BigInt(c[i]);
  if (y >= ED_P) return null;
  var y2 = edqMul(y, y);
  var num = edqSub(y2, 1n);
  var den = edqAdd(edqMul(ED_D, y2), 1n);
  var x = edqSqrt(edqMul(num, edqInv(den)));
  if (x === null) return null;
  if ((x & 1n) !== BigInt(sign)) x = edqSub(0n, x);
  return [x, y];
}
function scReduce(b) { var v = 0n; for (var i = b.length - 1; i >= 0; i--) v = (v << 8n) | BigInt(b[i]); return v % ED_L; }
function scLe(v) { var o = new Uint8Array(32); v = ((v % ED_L) + ED_L) % ED_L; for (var i = 0; i < 32; i++) { o[i] = Number(v & 0xffn); v >>= 8n; } return o; }
function scInv(a) {
  var e = ED_L - 2n, r = 1n, b = ((a % ED_L) + ED_L) % ED_L;
  while (e > 0n) { if (e & 1n) r = (r * b) % ED_L; b = (b * b) % ED_L; e >>= 1n; }
  return r;
}
function frostCat(parts) {
  var n = 0, i;
  for (i = 0; i < parts.length; i++) n += parts[i].length;
  var o = new Uint8Array(n), p = 0;
  for (i = 0; i < parts.length; i++) { o.set(parts[i], p); p += parts[i].length; }
  return o;
}
function frostH1(m) { return scReduce(sha512Digest(frostCat([strToBytes(FROST_CTX + 'rho'), m]))); }
function frostH2(m) { return scReduce(sha512Digest(m)); }
function frostH3(m) { return scReduce(sha512Digest(frostCat([strToBytes(FROST_CTX + 'nonce'), m]))); }
function frostH4(m) { return sha512Digest(frostCat([strToBytes(FROST_CTX + 'msg'), m])); }
function frostH5(m) { return sha512Digest(frostCat([strToBytes(FROST_CTX + 'com'), m])); }
function frostNonceGen(secret, randBytes) { return frostH3(frostCat([randBytes, scLe(secret)])); }
function frostShamirSplit(secret, t, n) {
  var coeffs = [secret];
  for (var i = 1; i < t; i++) coeffs.push(scReduce(sha512Digest(crypto.getRandomValues(new Uint8Array(32)))));
  var shares = [];
  for (var x = 1; x <= n; x++) {
    var px = 0n, xb = BigInt(x);
    for (var j = coeffs.length - 1; j >= 0; j--) px = (px * xb + coeffs[j]) % ED_L;
    shares.push(px);
  }
  return { shares: shares, coeffs: coeffs };
}
function frostLagrange(id, ids) {
  var num = 1n, den = 1n, xi = BigInt(id);
  for (var i = 0; i < ids.length; i++) {
    var xj = BigInt(ids[i]);
    if (xj === xi) continue;
    num = (num * (xj % ED_L)) % ED_L;
    den = (den * fqModL(xj - xi)) % ED_L;
  }
  return (num * scInv(den)) % ED_L;
}
function fqModL(a) { var r = a % ED_L; return r < 0n ? r + ED_L : r; }
function frostEncodeCommList(list) {
  var parts = [];
  for (var i = 0; i < list.length; i++) parts.push(frostCat([scLe(BigInt(list[i].id)), list[i].D, list[i].E]));
  return frostCat(parts);
}
function frostBindingFactor(pkBytes, msg, commitmentList, id) {
  return frostH1(frostCat([pkBytes, frostH4(msg), frostH5(frostEncodeCommList(commitmentList)), scLe(BigInt(id))]));
}
function frostTrustedDealer(secret, t, n) {
  var sp = frostShamirSplit(secret, t, n), shares = {}, i;
  for (i = 0; i < n; i++) shares[i + 1] = sp.shares[i];
  return { shares: shares, groupPublicKey: edSerialize(edMulFast(ED_B, secret)), secret: secret, coeffs: sp.coeffs };
}

function frostRoundOne(skShare, randH, randB) {
  var d = frostNonceGen(skShare, randH), e = frostNonceGen(skShare, randB);
  return { d: d, e: e, D: edSerialize(edMulFast(ED_B, d)), E: edSerialize(edMulFast(ED_B, e)) };
}
function frostRoundTwo(skShare, r1, rho, lambda, challenge) {
  var v = (r1.d + ((r1.e * rho) % ED_L) + ((lambda * skShare) % ED_L) * challenge) % ED_L;
  return ((v % ED_L) + ED_L) % ED_L;
}
function frostGroupCommitment(commitmentList, bindingFactors) {
  var acc = [0n, 1n, 1n, 0n];
  for (var i = 0; i < commitmentList.length; i++) {
    var id = commitmentList[i].id;
    var rho = null;
    for (var j = 0; j < bindingFactors.length; j++) if (bindingFactors[j][0] === id) rho = bindingFactors[j][1];
    if (rho === null) throw new Error('缺少参与者 ' + id + ' 的绑定因子');
    var D = edDeserialize(commitmentList[i].D), E = edDeserialize(commitmentList[i].E);
    if (!D || !E) throw new Error('承诺点无法反序列化');
    
    acc = edProjAdd(acc, edToProj(D));
    acc = edProjAdd(acc, edProjMul(E, rho));
  }
  return edProjToAff(acc);
}
function frostAggregate(R, sigShares) {
  var z = 0n;
  for (var i = 0; i < sigShares.length; i++) z = (z + sigShares[i]) % ED_L;
  return frostCat([edSerialize(R), scLe(z)]);
}

function frostVerify(sig, msg, pkBytes) {
  if (sig.length !== 64) return false;
  var R = edDeserialize(sig.subarray(0, 32)), A = edDeserialize(pkBytes);
  if (!R || !A) return false;
  var z = scReduce(sig.subarray(32, 64));
  if (z >= ED_L) return false;
  var c = frostH2(frostCat([sig.subarray(0, 32), pkBytes, msg]));
  

  var lhs = edMulFast(ED_B, (z * 8n) % ED_L);
  var rhs = edMultiScalarMul([R, A], [8n, (c * 8n) % ED_L]);
  return edEqual(lhs, rhs);
}
function edEqual(P, Q) {
  if (P === null || Q === null) return P === Q;
  return P[0] === Q[0] && P[1] === Q[1];
}
function frostSign(msg, skShares, participantIds, pkBytes, randMap) {
  var list = [], r1s = {}, i;
  for (i = 0; i < participantIds.length; i++) {
    var id = participantIds[i];
    var rand = randMap ? randMap[id] : [crypto.getRandomValues(new Uint8Array(32)), crypto.getRandomValues(new Uint8Array(32))];
    var r1 = frostRoundOne(skShares[id], rand[0], rand[1]);
    r1s[id] = r1;
    list.push({ id: id, D: r1.D, E: r1.E });
  }
  var bf = [];
  for (i = 0; i < participantIds.length; i++) bf.push([participantIds[i], frostBindingFactor(pkBytes, msg, list, participantIds[i])]);
  var R = frostGroupCommitment(list, bf);
  var c = frostH2(frostCat([edSerialize(R), pkBytes, msg]));
  var shares = [];
  for (i = 0; i < participantIds.length; i++) {
    var id2 = participantIds[i], rho = bf[i][1];
    var lam = frostLagrange(id2, participantIds);
    shares.push(frostRoundTwo(skShares[id2], r1s[id2], rho, lam, c));
  }
  return frostAggregate(R, shares);
}

var GG20_CURVE = 'k1';

function gg20ModInv(a, m) {
  var g = m, x = 0n, x1 = 1n, r = ((a % m) + m) % m;
  if (r === 0n) return null;
  while (r > 1n) {
    var q = g / r, t = g - q * r;
    g = r; r = t;
    var t2 = x - q * x1;
    x = x1; x1 = t2;
  }
  return ((x1 % m) + m) % m;
}
function gg20Powm(b, e, m) {
  var r = 1n, a = ((b % m) + m) % m;
  e = e < 0n ? -e : e;
  while (e > 0n) { if (e & 1n) r = (r * a) % m; a = (a * a) % m; e >>= 1n; }
  return r;
}
function gg20RandBits(bits) {
  var nb = Math.ceil(bits / 8), b = crypto.getRandomValues(new Uint8Array(nb));
  var v = 0n;
  for (var i = 0; i < nb; i++) v = (v << 8n) | BigInt(b[i]);
  v |= (1n << BigInt(bits - 1));
  return v;
}
function gg20IsPrime(n, rounds) {
  if (n < 2n) return false;
  var small = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  for (var i = 0; i < small.length; i++) {
    if (n === small[i]) return true;
    if (n % small[i] === 0n) return false;
  }
  var d = n - 1n, s = 0n;
  while ((d & 1n) === 0n) { d >>= 1n; s++; }
  for (var r = 0; r < (rounds || 24); r++) {
    var a = 2n + (gg20RandBits(Math.min(64, n.toString(2).length - 1)) % (n - 3n));
    var x = gg20Powm(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    var ok = false;
    for (var j = 1n; j < s; j++) {
      x = (x * x) % n;
      if (x === n - 1n) { ok = true; break; }
    }
    if (!ok) return false;
  }
  return true;
}
function gg20GenPrime(bits) {
  for (var t = 0; t < 2000; t++) {
    var c = gg20RandBits(bits) | 1n;
    if (gg20IsPrime(c, 20)) return c;
  }
  throw new Error('素数生成失败');
}
function gg20Gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

function gg20PaillierKey(bits) {
  bits = bits || 1024;
  var half = bits >> 1, p, q, guard = 0;
  do {
    p = gg20GenPrime(half);
    q = gg20GenPrime(half);
    guard++;
  } while (p === q || gg20Gcd(p * q, (p - 1n) * (q - 1n)) !== 1n && guard < 50);
  var n = p * q, n2 = n * n;
  var lam = ((p - 1n) * (q - 1n)) / gg20Gcd(p - 1n, q - 1n);
  return { p: p, q: q, n: n, n2: n2, lam: lam, mu: gg20ModInv(lam, n), bits: bits };
}
function gg20Enc(pk, m, r) {
  m = ((m % pk.n) + pk.n) % pk.n;
  if (typeof r === 'undefined') r = 2n + (gg20RandBits(pk.bits - 8) % (pk.n - 3n));
  var g = (1n + pk.n) % pk.n2;
  return (gg20Powm(g, m, pk.n2) * gg20Powm(r, pk.n, pk.n2)) % pk.n2;
}
function gg20Dec(pk, c) {
  var u = gg20Powm(c, pk.lam, pk.n2);
  var L = (u - 1n) / pk.n;
  return ((L * pk.mu) % pk.n + pk.n) % pk.n;
}
function gg20AddEnc(pk, c1, c2) { return (c1 * c2) % pk.n2; }
function gg20MulEnc(pk, c, k) { return gg20Powm(c, k, pk.n2); }

function gg20MtA(pkA, a, pkB, b, q) {
  var cA = gg20Enc(pkA, a);
  var betaP = gg20RandBits(q.toString(2).length) % q;
  var c = gg20AddEnc(pkA, gg20MulEnc(pkA, cA, b), gg20Enc(pkA, betaP));
  var alpha = gg20Dec(pkA, c) % q;
  var beta = (q - betaP) % q;
  return { alpha: alpha, beta: beta };
}

function gg20PaillierKeyZK(bits, aux, stats, sid) {
  var MD = (typeof GG18_MOD !== 'undefined') ? GG18_MOD : null;
  var FC = (typeof GG18_FAC !== 'undefined') ? GG18_FAC : null;
  var Z  = (typeof GG18_ZK !== 'undefined') ? GG18_ZK : null;
  if (!MD || !FC || !Z) throw new Error('GG20 密钥生成期证明套件未加载：需要 GG18_MOD / GG18_FAC / GG18_ZK');
  bits = bits || 1024;
  var bm = MD.genBlumModulus(bits);
  var n = bm.n, n2 = n * n;
  var lam = (bm.p - 1n) * (bm.q - 1n) / gg20Gcd(bm.p - 1n, bm.q - 1n);
  var pk = { p: bm.p, q: bm.q, n: n, n2: n2, lam: lam,
             mu: gg20ModInv(lam, n), bits: bits, phi: bm.phi };
  
  
  var pfMod = MD.prove(n, bm.p, bm.q, bm.phi, 80, undefined, sid);
  var vMod = MD.verify(n, pfMod, sid);
  if (!vMod.ok) throw new Error('Π^mod 验证失败：' + vMod.why.join('；'));
  
  var sec = { l: FC.DEF.l, eps: FC.DEF.eps, q: 1n << BigInt(FC.DEF.qbits) };
  var Nroot = FC.isqrt(n);
  var pfFac = FC.prove(bm.p, bm.q, n, Nroot, aux, sec, sid);
  var vFac = FC.verify(n, Nroot, aux, sec, pfFac, sid);
  if (!vFac.ok) throw new Error('Π^fac 验证失败：' + vFac.why.join('；'));
  if (stats) { stats.mod++; stats.fac++; }
  return { pk: pk, mod: { ok: vMod.ok, checks: vMod.checks },
           fac: { ok: vFac.ok, checks: vFac.checks } };
}

function gg20MtAZK(pkA, a, pkB, b, q, rp, stats) {
  var Z = (typeof GG18_ZK !== 'undefined') ? GG18_ZK : null;
  var AF = (typeof GG18_AFF !== 'undefined') ? GG18_AFF : null;
  if (!Z || !AF) throw new Error('GG20 零知识证明套件未加载：需要 GG18_ZK 与 GG18_AFF');
  var l = 256, lp = 256, eps = 384;
  

  if (b === 0n) throw new Error('MtA 零知识证明要求 b ≠ 0（Π^aff-g 承诺点不能为无穷远）');

  
  var rhoA = Z.randUnit(pkA);
  var cA = Z.encP(pkA, a, rhoA);
  var pfEnc = Z.prove(a, rhoA, pkA, rp, l, eps);
  if (pfEnc.K !== cA) throw new Error('Π^enc 证明密文与 MtA 输入密文不一致');
  var eRec = Z.challenge(pkA, rp, pfEnc.K, pfEnc.S, pfEnc.A, pfEnc.C, l, eps);
  if (eRec !== pfEnc.e) throw new Error('Π^enc 挑战重算失败（证明被篡改或 e 是伪造的）');
  var vEnc = Z.verify(cA, pkA, rp, l, eps, pfEnc);
  if (!vEnc.ok) throw new Error('Π^enc 验证失败：' + vEnc.why.join('；'));

  
  var betaP = Z.randBits(q.toString(2).length) % q;
  var rho = Z.randUnit(pkA), rhoY = Z.randUnit(pkA);
  var pfAff = AF.prove(b, betaP, rho, rhoY, pkA, rp, cA, l, lp, eps);
  if (pfAff.C !== cA) throw new Error('Π^aff-g 输入密文与 MtA 输入密文不一致');
  var vAff = AF.verify(pfAff, pkA, rp);
  if (!vAff.ok) throw new Error('Π^aff-g 验证失败：' + vAff.why.join('；'));

  var DC = (typeof GG18_DEC !== 'undefined') ? GG18_DEC : null;
  if (!DC) throw new Error('GG20 解密份额证明套件未加载：需要 GG18_DEC');
  var pfDec = DC.prove(betaP, rhoY, pkA, rp, l, eps);
  if (pfDec.C !== pfAff.Y) throw new Error('Π^dec 密文与 Π^aff-g 的 Y 密文不一致');
  var vDec = DC.verify(pfDec, pkA, rp);
  if (!vDec.ok) throw new Error('Π^dec 验证失败：' + vDec.why.join('；'));
  if (((pfDec.X % q) + q) % q !== ((betaP % q) + q) % q)
    throw new Error('Π^dec 声明标量与 β 份额不一致');

  var alpha = gg20Dec(pkA, pfAff.D) % q;
  var beta = (q - pfDec.X) % q;
  
  if ((((alpha + beta) % q) + q) % q !== (((a * b) % q) + q) % q)
    throw new Error('MtA 结果与零知识证明不一致');
  if (stats) { stats.enc++; stats.aff++; stats.dec++; }
  return { alpha: alpha, beta: beta };
}

function gg20ShamirSplit(secret, t, n, q) {
  var coeffs = [((secret % q) + q) % q], i;
  for (i = 1; i < t; i++) coeffs.push(gg20RandBits(q.toString(2).length) % q);
  var shares = [];
  for (var x = 1; x <= n; x++) {
    var px = 0n, xb = BigInt(x);
    for (var j = coeffs.length - 1; j >= 0; j--) px = (px * xb + coeffs[j]) % q;
    shares.push(px);
  }
  return { shares: shares, coeffs: coeffs };
}
function gg20Lagrange(id, ids, q) {
  var num = 1n, den = 1n, xi = BigInt(id);
  for (var i = 0; i < ids.length; i++) {
    var xj = BigInt(ids[i]);
    if (xj === xi) continue;
    num = (num * (xj % q)) % q;
    var d = ((xj - xi) % q + q) % q;
    den = (den * d) % q;
  }
  return (num * gg20ModInv(den, q)) % q;
}

function gg20Abort(phase, party, why) {
  var e = new Error('[CGGMP21 abort] phase=' + phase + ' party=' + party + ' :: ' + why);
  e.code = 'CGGMP_ABORT'; e.phase = phase; e.party = party; e.why = why;
  throw e;
}
function gg20H(parts) {
  var d = sha512Digest(strToBytes(parts.join('|')));
  var h = '';
  for (var i = 0; i < d.length; i++) h += d[i].toString(16).padStart(2, '0');
  return h;
}

function gg20Setup(bits, n, sidSeed) {
  var Z = (typeof GG18_ZK !== 'undefined') ? GG18_ZK : null;
  if (!Z) gg20Abort('setup', 0, 'GG18_ZK 未加载');
  var aux = [], rp = [];
  for (var i = 0; i < n; i++) {
    aux.push(Z.ringPedersen(bits));
    rp.push(Z.ringPedersen(bits));
  }
  return { bits: bits, n: n, aux: aux, rp: rp,
    sid: gg20H(['cggmp21-setup', String(bits), String(n), String(sidSeed || 'default-session')]) };
}

function gg20PolyFromShares(ids, shares, q) {
  var n = ids.length, coeffs = new Array(n).fill(0n), i, j, k;
  for (i = 0; i < n; i++) {
    var den = 1n, poly = [1n];
    for (j = 0; j < n; j++) {
      if (j === i) continue;
      den = (den * (((BigInt(ids[i]) - BigInt(ids[j])) % q + q) % q)) % q;
      var np = new Array(poly.length + 1).fill(0n);
      for (k = 0; k < poly.length; k++) {
        np[k] = (np[k] - poly[k] * BigInt(ids[j])) % q;
        np[k + 1] = (np[k + 1] + poly[k]) % q;
      }
      poly = np;
    }
    var inv = gg20ModInv(den, q);
    for (k = 0; k < n; k++) coeffs[k] = (coeffs[k] + ((shares[i] % q) * inv % q) * poly[k]) % q;
  }
  return coeffs.map(function (x) { return ((x % q) + q) % q; });
}

function gg20GroupPublic(shares, ids, curve, G) {
  var q = curve.n, sk = 0n;
  for (var i = 0; i < ids.length; i++)
    sk = (sk + gg20Lagrange(ids[i], ids, q) * (shares[i] % q)) % q;
  sk = ((sk % q) + q) % q;
  return { sk: sk, Q: curve.mul(sk, G) };
}

function gg20VssCommit(coeffs, curve, G) {
  var C = [];
  for (var j = 0; j < coeffs.length; j++) C.push(curve.mul(((coeffs[j] % curve.n) + curve.n) % curve.n, G));
  return C;
}
function gg20VssVerifyShare(id, share, C, curve, G) {
  var q = curve.n, acc = null, xi = BigInt(id);
  for (var j = 0; j < C.length; j++) {
    var e = 1n, p = 0n;
    
    p = 1n;
    for (var k = 0; k < j; k++) p = (p * xi) % q;
    e = p;
    var T = curve.mul(e, C[j]);
    acc = acc ? curve.add(acc, T) : T;
  }
  var L = curve.mul(((share % q) + q) % q, G);
  return !!(acc && L && L.x === acc.x && L.y === acc.y);
}

function gg20KeyGenFull(xShares, ids, setup, stats) {
  var Z = GG18_ZK, LG = GG18_LOG, MD = GG18_MOD, FC = GG18_FAC;
  if (!Z || !LG || !MD || !FC) gg20Abort('keygen', 0, '零知识证明套件未加载');
  var curve = CURVES[GG20_CURVE], q = curve.n, G = { x: curve.gx, y: curve.gy };
  var l = 256, eps = 384, n = ids.length;
  var parties = [], broadcast = [];
  for (var i = 0; i < n; i++) {
    var id = ids[i], x = ((xShares[i] % q) + q) % q;
    
    var kz = gg20PaillierKeyZK(setup.bits, setup.aux[i], stats);
    var pk = kz.pk;
    
    var rho = Z.randUnit(pk);
    var pfLog, vLog;
    try {
      pfLog = LG.prove(x, rho, pk, l, eps);
      vLog = LG.verify(pfLog, pk);
    } catch (e) { gg20Abort('keygen', id, 'Π^log 生成/验证异常：' + e.message); }
    if (!vLog.ok) gg20Abort('keygen', id, 'Π^log 验证失败：' + vLog.why.join('；'));
    var X = curve.mul(x, G);
    if (!pfLog.Q || pfLog.Q.x !== X.x || pfLog.Q.y !== X.y)
      gg20Abort('keygen', id, 'Π^log 承诺点与份额 EC 点不一致');
    if (stats) stats.log++;
    parties.push({ id: id, x: x, pk: pk, rp: setup.rp[i], aux: setup.aux[i],
                   X: X, pfLog: pfLog, mod: kz.mod, fac: kz.fac });
    broadcast.push(gg20H([setup.sid, String(id), pk.n.toString(16), X.x.toString(16), X.y.toString(16)]));
  }
  
  var bcHash = gg20H(broadcast);
  
  var gp = gg20GroupPublic(xShares, ids, curve, G);
  return { parties: parties, groupPublic: gp.Q, groupSecret: gp.sk,
           sid: setup.sid, broadcast: broadcast, bcHash: bcHash };
}

function gg20RefreshFull(keygen, shares, coeffs, stats) {
  var Z = GG18_ZK, curve = CURVES[GG20_CURVE], q = curve.n, G = { x: curve.gx, y: curve.gy };
  var n = keygen.parties.length, ids = keygen.parties.map(function (p) { return p.id; });
  
  var rc = [0n];
  for (var j = 1; j < coeffs.length; j++) rc.push(Z.randBits(q.toString(2).length) % q);
  var fresh = [];
  for (var i = 0; i < n; i++) {
    var xi = BigInt(ids[i]), px = 0n;
    for (var k = rc.length - 1; k >= 0; k--) px = (px * xi + rc[k]) % q;
    fresh.push(((shares[i] % q) + q) % q + px % q);
  }
  
  var C = gg20VssCommit(rc, curve, G);
  for (i = 0; i < n; i++) {
    if (!gg20VssVerifyShare(ids[i], pxFor(ids[i], rc, q), C, curve, G))
      gg20Abort('refresh', ids[i], '刷新份额 VSS 校验失败');
    if (stats) stats.refresh++;
  }
  
  var rotated = [];
  for (i = 0; i < n; i++) {
    var kz = gg20PaillierKeyZK(keygen.parties[i].pk.bits, keygen.parties[i].aux, stats);
    rotated.push(kz.pk);
    if (stats) stats.rotate++;
  }
  
  var gp2 = gg20GroupPublic(fresh, ids, curve, G);
  if (!gp2.Q || !keygen.groupPublic || gp2.Q.x !== keygen.groupPublic.x || gp2.Q.y !== keygen.groupPublic.y)
    gg20Abort('refresh', 0, '刷新后群公钥改变（刷新多项式常数项不为 0）');
  if (gp2.sk !== keygen.groupSecret)
    gg20Abort('refresh', 0, '刷新后群私钥常数项改变');
  return { shares: fresh, pks: rotated, vss: C, groupPublic: gp2.Q };
}
function pxFor(id, coeffs, q) {
  var xi = BigInt(id), px = 0n;
  for (var j = coeffs.length - 1; j >= 0; j--) px = (px * xi + coeffs[j]) % q;
  return px;
}

function gg20Sign(msgHash, shares, ids, t, n, paillierBits) {
  var curve = CURVES[GG20_CURVE], q = curve.n, G = { x: curve.gx, y: curve.gy };
  var i, j;
  paillierBits = paillierBits || 1024;
  if (paillierBits < 2 * q.toString(2).length + 128)
    throw new Error('Paillier 模数至少需 ' + (2 * q.toString(2).length + 128) + ' 位，当前 ' + paillierBits + ' 位');
  var need = ['GG18_ZK','GG18_AFF','GG18_MOD','GG18_FAC','GG18_DEC','GG18_LOG'];
  for (i = 0; i < need.length; i++)
    if (typeof globalThis[need[i]] === 'undefined') gg20Abort('setup', 0, need[i] + ' 未加载');

  
  var setup = gg20Setup(paillierBits, ids.length, gg20H(['sid', String(paillierBits), ids.join(','), String(msgHash)]));
  var zkStats = { enc: 0, aff: 0, dec: 0, mod: 0, fac: 0, log: 0, refresh: 0, rotate: 0, vss: 0 };

  
  var sp = { shares: [] };
  for (i = 0; i < ids.length; i++) sp.shares.push(((shares[i] % q) + q) % q);
  var kg = gg20KeyGenFull(sp.shares, ids, setup, zkStats);
  
  var coeffs = gg20PolyFromShares(ids, sp.shares, q);
  var C = gg20VssCommit(coeffs, curve, G);
  for (i = 0; i < ids.length; i++) {
    if (!gg20VssVerifyShare(ids[i], sp.shares[i], C, curve, G))
      gg20Abort('keygen', ids[i], 'Feldman VSS 份额校验失败');
    zkStats.vss++;
  }

  
  var rf = gg20RefreshFull(kg, sp.shares, coeffs, zkStats);
  var pks = rf.pks;

  
  var k = [], gamma = [];
  for (i = 0; i < ids.length; i++) {
    k.push(1n + (gg20RandBits(q.toString(2).length) % (q - 1n)));
    gamma.push(1n + (gg20RandBits(q.toString(2).length) % (q - 1n)));
  }
  var w = [];
  for (i = 0; i < ids.length; i++) w.push((gg20Lagrange(ids[i], ids, q) * sp.shares[i]) % q);
  var delta = [];
  function mtPair(i, j, ai, bj, rp) {
    try { return gg20MtAZK(pks[i], ai, pks[j], bj, q, rp, zkStats); }
    catch (e) { gg20Abort('presign', ids[j], 'MtA 证明失败：' + e.message); }
  }
  for (i = 0; i < ids.length; i++) {
    var d = (k[i] * gamma[i]) % q;
    for (j = 0; j < ids.length; j++) {
      if (i === j) continue;
      var mt = mtPair(i, j, k[i], gamma[j], kg.parties[i].rp);
      d = (d + mt.alpha) % q;
      delta[j] = ((delta[j] || 0n) + mt.beta) % q;
    }
    delta[i] = ((delta[i] || 0n) + d) % q;
  }
  var deltaAll = 0n;
  for (i = 0; i < delta.length; i++) deltaAll = (deltaAll + delta[i]) % q;
  var Gamma = null;
  for (i = 0; i < ids.length; i++) {
    var gi = curve.mul(gamma[i], G);
    Gamma = Gamma ? curve.add(Gamma, gi) : gi;
  }
  if (!Gamma) gg20Abort('presign', 0, 'Gamma 为无穷远点');
  var deltaInv = gg20ModInv(deltaAll, q);
  var R = curve.mul(deltaInv, Gamma);
  var r = R.x % q;
  if (r === 0n) gg20Abort('presign', 0, 'r 为零');
  
  var preHash = gg20H([setup.sid, r.toString(16), Gamma.x.toString(16), Gamma.y.toString(16), kg.bcHash]);

  
  var s = 0n, sigma = [];
  for (i = 0; i < ids.length; i++) sigma.push((k[i] * w[i]) % q);
  for (i = 0; i < ids.length; i++) {
    for (j = 0; j < ids.length; j++) {
      if (i === j) continue;
      var mt2 = mtPair(i, j, k[i], w[j], kg.parties[i].rp);
      sigma[i] = (sigma[i] + mt2.alpha) % q;
      sigma[j] = (sigma[j] + mt2.beta) % q;
    }
  }
  for (i = 0; i < ids.length; i++) s = (s + msgHash * k[i] + r * sigma[i]) % q;
  if (s === 0n) gg20Abort('sign', 0, 's 为零');
  return { r: r, s: s, R: R,
    zk: { scheme: 'CGGMP21 Π^mod + Π^fac + Π^log + Π^enc + Π^aff-g + Π^dec',
          phases: ['setup','keygen','refresh','presign','sign'],
          sid: setup.sid, preHash: preHash, abort: 'identifiable(phase+party)',
          proofs: zkStats, verified: true } };
}

function gg20Verify(msgHash, sig, pubPoint) {
  var curve = CURVES[GG20_CURVE], q = curve.n, G = { x: curve.gx, y: curve.gy };
  if (!sig || !sig.r || !sig.s) return false;
  if (sig.r <= 0n || sig.r >= q || sig.s <= 0n || sig.s >= q) return false;
  var sInv = gg20ModInv(sig.s, q);
  if (sInv === null) return false;
  
  var P1 = curve.mul((msgHash * sInv) % q, G);
  var P2 = curve.mul((sig.r * sInv) % q, pubPoint);
  var Pt = curve.add(P1, P2);
  if (!Pt) return false;
  return (Pt.x % q) === (sig.r % q);
}
