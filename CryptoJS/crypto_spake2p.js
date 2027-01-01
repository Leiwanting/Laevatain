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

'use strict';

var SPAKE_M_HEX =
  '04886e2f97ace46e55ba9dd7242579f2993b64e16ef3dcab95afd497333d8fa12f' +
  '5ff355163e43ce224e0b0e65ff02ac8e5c7be09419c785e0ca547d55a12e2d20';
var SPAKE_N_HEX =
  '04d8bbd6c639c62937b04d997f38c3770719c629d7014d49a24b4f98baa1292b49' +
  '07d60aa6bfade45008a636337f5168c64d9bd36034808cd564490b1e656edbe7';

var SPAKE_P256 = (typeof CURVES !== 'undefined' && CURVES.p256) ? CURVES.p256 : null;

function spakeCurve() {
  if (!SPAKE_P256) throw new Error('P-256 曲线不可用（CURVES.p256 未定义）');
  return SPAKE_P256;
}
function spakeM() { return spakeCurve().bytesToPoint(hexToBytes(SPAKE_M_HEX)); }
function spakeN() { return spakeCurve().bytesToPoint(hexToBytes(SPAKE_N_HEX)); }

function spakeLen(bytes) {
  var n = bytes.length, out = new Uint8Array(8), i;
  for (i = 0; i < 8; i++) {
    var d = Math.pow(2, 8 * i);
    out[i] = Math.floor(n / d) % 256;
  }
  return out;
}
function spakeEncode(bytes) { return concatBytes(spakeLen(bytes), bytes); }
function spakeEncodeBig(v, byteLen) { return spakeEncode(bigToBytes(v, byteLen)); }

function spakePointBytes(P) { return spakeCurve().pointToBytes(P, false); }

function spakeProverShare(w0, x) {
  var C = spakeCurve();
  var P = { x: C.gx, y: C.gy };
  return C.add(C.mul(x, P), C.mul(w0, spakeM()));
}
function spakeVerifierShare(w0, y) {
  var C = spakeCurve();
  var P = { x: C.gx, y: C.gy };
  return C.add(C.mul(y, P), C.mul(w0, spakeN()));
}

function spakeProverShared(w0, w1, x, Y) {
  var C = spakeCurve();
  var t = C.add(Y, C.neg(C.mul(w0, spakeN())));   
  return { Z: C.mul(x, t), V: C.mul(w1, t) };
}

function spakeVerifierShared(w0, L, y, X) {
  var C = spakeCurve();
  var t = C.add(X, C.neg(C.mul(w0, spakeM())));   
  return { Z: C.mul(y, t), V: C.mul(y, L) };
}

function spakeDerive(ctx, idProver, idVerifier, X, Y, Z, V, w0) {
  var C = spakeCurve();
  var TT = concatBytes(
    spakeEncode(strToBytes(ctx || '')),
    spakeEncode(strToBytes(idProver || '')),
    spakeEncode(strToBytes(idVerifier || '')),
    spakeEncode(hexToBytes(SPAKE_M_HEX)),
    spakeEncode(hexToBytes(SPAKE_N_HEX)),
    spakeEncode(spakePointBytes(X)),
    spakeEncode(spakePointBytes(Y)),
    spakeEncode(spakePointBytes(Z)),
    spakeEncode(spakePointBytes(V)),
    spakeEncodeBig(w0, C.byteLen)
  );
  var Kmain = sha256Bytes(TT);
  var ck = hkdfSha256(Kmain, null, strToBytes('ConfirmationKeys'), 64);
  var KconfirmP = ck.subarray(0, 32), KconfirmV = ck.subarray(32, 64);
  var Kshared = hkdfSha256(Kmain, null, strToBytes('SharedKey'), 32);
  return {
    TT: TT, Kmain: Kmain,
    KconfirmP: KconfirmP, KconfirmV: KconfirmV, Kshared: Kshared,
    confirmP: hmacSha256(KconfirmP, spakePointBytes(Y)),
    confirmV: hmacSha256(KconfirmV, spakePointBytes(X))
  };
}

function spakeRandScalar() {
  var C = spakeCurve(), b = new Uint8Array(C.byteLen + 8), i, v;
  crypto.getRandomValues(b);
  v = 0n;
  for (i = 0; i < b.length; i++) v = (v << 8n) | BigInt(b[i]);
  return (v % (C.n - 1n)) + 1n;
}

function spakeScalarHex(v) { return bytesToHex(bigToBytes(v, spakeCurve().byteLen)); }
function spakeFromBytes(b) {
  var v = 0n, i;
  for (i = 0; i < b.length; i++) v = (v << 8n) | BigInt(b[i]);
  return v;
}

function spakeParseParam(p) {
  var seg = String(p == null ? '' : p).split(';');
  return {
    share: (seg[0] || '').trim(),
    ctx:   (seg[1] || '').trim(),
    idP:   (seg[2] || '').trim(),
    idV:   (seg[3] || '').trim()
  };
}

function spakeSplitHex(s, n, what) {
  var parts = String(s).split(/[,\s;]+/).filter(function (x) { return x.length; });
  if (parts.length < n) throw new Error(what + '：需要 ' + n + ' 个 Hex 值，当前 ' + parts.length);
  return parts.map(function (h) {
    h = h.replace(/^0x/i, '');
    if (!/^[0-9a-fA-F]+$/.test(h)) throw new Error(what + '：不是合法 Hex -> ' + h.slice(0, 16));
    return bigFromHex(h);
  });
}
function spakePointFromHex(h, what) {
  h = String(h).trim().replace(/^0x/i, '').replace(/\s+/g, '');
  var b;
  try { b = hexToBytes(h); } catch (e) { throw new Error(what + '：不是合法 Hex'); }
  try { return spakeCurve().bytesToPoint(b); }
  catch (e) { throw new Error(what + '：不是合法的 P-256 未压缩点（应以 04 开头，65 字节）'); }
}

if (typeof reg === 'function') {
  
  reg({
    id: 'spake2p-register', name: 'SPAKE2+ 注册（口令 → w0/w1/L）', group: '非对称加密',
    key: true, param: true, paramOptional: true,
    keyLabel: '口令（任意字符串）', paramLabel: '盐 Salt（Hex，留空用默认值）',
    info: '把口令转为 SPAKE2+ 注册记录：输出 w0/L（给服务器）与 w1（给客户端）。服务器不存明文口令。',
    enc: function (b, k, p, fmt) {
      /* The key field is labelled "password"; keep the input area as a fallback
         so callers that pass the password as b (existing KATs) stay unchanged. */
      var pwSrc = (k != null && String(k).length) ? String(k) : b;
      var pw = (pwSrc instanceof Uint8Array || ArrayBuffer.isView(pwSrc)) ? new Uint8Array(pwSrc) : strToBytes(String(pwSrc));
      if (!pw.length) throw new Error('请输入口令');
      var salt = (p && String(p).trim())
        ? hexToBytes(String(p).trim().replace(/^0x/i, ''))
        : strToBytes('SPAKE2+-P256-SHA256-HKDF-SHA256-HMAC-SHA256');
      var C = spakeCurve();
      var dk = pbkdf2Sha256(pw, salt, 10000, 64);
      var w0 = spakeFromBytes(dk.subarray(0, 32)) % C.n;
      var w1 = (spakeFromBytes(dk.subarray(32, 64)) % (C.n - 1n)) + 1n;  
      var L = C.mul(w1, { x: C.gx, y: C.gy });
      return [
        '【交给服务器】w0 = ' + spakeScalarHex(w0),
        '【交给服务器】L  = ' + bytesToHex(spakePointBytes(L)),
        '【交给客户端】w1 = ' + spakeScalarHex(w1)
      ].join('\n');
    },
    dec: function (b, k, p, fmt) { return this.enc(b, k, p, fmt); }
  });

  
  reg({
    id: 'spake2p-prover', name: 'SPAKE2+ Prover（客户端）', group: '非对称加密',
    key: true, param: true,
    keyLabel: 'w0, w1, x（Hex 逗号分隔；x 留空则随机）',
    paramLabel: '对方 shareV/Y（65 字节 Hex）[; context [; idProver [; idVerifier]]]',
    info: 'SPAKE2+ 客户端。填 w0/w1/x 与对方 share，得到 K_shared。⚠ RFC 9383 未规定 PBKDF 选择，注册条目的 PBKDF2 仅供演示。',
    enc: function (b, k, p, fmt) {
      var v = spakeSplitHex(k, 2, 'w0,w1');
      var w0 = v[0], w1 = v[1];
      var x = (v.length > 2 && String(k).split(/[,\s;]+/).filter(function (s) { return s.length; })[2] !== undefined)
        ? v[2] : spakeRandScalar();
      var pm = spakeParseParam(p);
      if (!pm.share) throw new Error('需要对方的 shareV / Y');
      var Y = spakePointFromHex(pm.share, 'shareV');
      var X = spakeProverShare(w0, x);
      var sh = spakeProverShared(w0, w1, x, Y);
      var D = spakeDerive(pm.ctx, pm.idP, pm.idV, X, Y, sh.Z, sh.V, w0);
      return [
        '【发出】shareP / X = ' + bytesToHex(spakePointBytes(X)),
        '【共享】K_shared    = ' + bytesToHex(D.Kshared),
        '【确认】confirmP    = ' + bytesToHex(D.confirmP),
        '（x = ' + spakeScalarHex(x) + '）'
      ].join('\n');
    },
    dec: function (b, k, p, fmt) { return this.enc(b, k, p, fmt); }
  });

  
  reg({
    id: 'spake2p-verifier', name: 'SPAKE2+ Verifier（服务器）', group: '非对称加密',
    key: true, param: true,
    keyLabel: 'w0, L, y（Hex 逗号分隔；y 留空则随机；L 为未压缩点）',
    paramLabel: '对方 shareP/X（65 字节 Hex）[; context [; idProver [; idVerifier]]]',
    info: 'SPAKE2+ 服务端。填 w0/L/y 与对方 share，得到 K_shared。需与客户端结果一致才算协商成功。',
    enc: function (b, k, p, fmt) {
      var parts = String(k).split(/[,\s;]+/).filter(function (s) { return s.length; });
      if (parts.length < 2) throw new Error('w0,L：需要至少 w0 与 L 两个值');
      var w0 = bigFromHex(parts[0]);
      var L = spakePointFromHex(parts[1], 'L');
      var y = (parts.length > 2) ? bigFromHex(parts[2]) : spakeRandScalar();
      var pm = spakeParseParam(p);
      if (!pm.share) throw new Error('需要对方的 shareP / X');
      var X = spakePointFromHex(pm.share, 'shareP');
      var Y = spakeVerifierShare(w0, y);
      var sh = spakeVerifierShared(w0, L, y, X);
      var D = spakeDerive(pm.ctx, pm.idP, pm.idV, X, Y, sh.Z, sh.V, w0);
      return [
        '【发出】shareV / Y = ' + bytesToHex(spakePointBytes(Y)),
        '【共享】K_shared    = ' + bytesToHex(D.Kshared),
        '【确认】confirmV    = ' + bytesToHex(D.confirmV),
        '（y = ' + spakeScalarHex(y) + '）'
      ].join('\n');
    },
    dec: function (b, k, p, fmt) { return this.enc(b, k, p, fmt); }
  });
}
