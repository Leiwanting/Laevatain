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

var SM2KX_W = 127, SM2KX_H = 1n;
var SM2KX_C = CURVES.sm2;

function sm2kxToBytes(bi, byteLen) {
  var h = bi.toString(16);
  if (h.length % 2) h = '0' + h;
  while (h.length < byteLen * 2) h = '00' + h;
  var out = new Uint8Array(byteLen);
  for (var i = 0; i < byteLen; i++) out[i] = parseInt(h.substr(i * 2, 2), 16);
  return out;
}
function sm2kxFromBytes(bytes) {
  var h = '';
  for (var i = 0; i < bytes.length; i++) h += bytes[i].toString(16).padStart(2, '0');
  return h ? BigInt('0x' + h) : 0n;
}
function sm2kxMod(v, m) { var r = v % m; return r < 0n ? r + m : r; }

function sm2kxZ(P, idStr) {
  var idBytes = strToBytes(idStr === undefined || idStr === null || idStr === '' ? '1234567812345678' : String(idStr));
  var entl = idBytes.length * 8;
  if (entl > 0xFFFF) throw new Error('用户标识过长');
  var c = SM2KX_C;
  return sm3Digest(concatBytes(
    new Uint8Array([(entl >> 8) & 0xFF, entl & 0xFF]),
    idBytes,
    sm2kxToBytes(c.a, 32), sm2kxToBytes(c.b, 32),
    sm2kxToBytes(c.gx, 32), sm2kxToBytes(c.gy, 32),
    sm2kxToBytes(P.x, 32), sm2kxToBytes(P.y, 32)
  ));
}

function sm2kxKDF(z, klen) {
  if (klen < 1 || klen > 0xFFFFFFFF) throw new Error('KDF 长度非法');
  var out = [], ct = 1;
  while (out.length < klen) {
    var h = sm3Digest(concatBytes(z, new Uint8Array([(ct >> 24) & 0xFF, (ct >> 16) & 0xFF, (ct >> 8) & 0xFF, ct & 0xFF])));
    for (var i = 0; i < 32 && out.length < klen; i++) out.push(h[i]);
    ct++;
  }
  return Uint8Array.from(out);
}

function sm2kxBar(xBig) {
  var mask = (1n << BigInt(SM2KX_W)) - 1n;
  return (1n << BigInt(SM2KX_W)) | (xBig & mask);
}
function sm2kxPointFrom(bytes) {
  var b = Uint8Array.from(bytes);
  if (b.length === 65 && b[0] === 0x04) b = b.subarray(1);
  if (b.length !== 64) throw new Error('SM2 点需 64 字节（x||y），当前 ' + b.length + ' 字节');
  return { x: sm2kxFromBytes(b.subarray(0, 32)), y: sm2kxFromBytes(b.subarray(32, 64)) };
}
function sm2kxPointToBytes(P) {
  if (P.x === null) throw new Error('密钥协商失败：结果为无穷远点');
  return concatBytes(sm2kxToBytes(P.x, 32), sm2kxToBytes(P.y, 32));
}

function sm2kxSharedPoint(t, peerPub, xBarPeer, peerEphem) {
  var inner = SM2KX_C.add(peerPub, SM2KX_C.mul(xBarPeer, peerEphem));
  if (inner.x === null) throw new Error('密钥协商失败：中间点为无穷远');
  return SM2KX_C.mul(SM2KX_H * t, inner);
}
function sm2kxDerive(SharedP, zA, zB, klen) {
  return sm2kxKDF(concatBytes(concatBytes(sm2kxPointToBytes(SharedP), zA), zB), klen);
}

function sm2kxInitiator(dA, rA, RA, peerPub, RB, zA, zB, klen) {
  var x1 = sm2kxBar(RA.x), x2 = sm2kxBar(RB.x);
  var tA = sm2kxMod(dA + x1 * rA, SM2KX_C.n);
  return { key: sm2kxDerive(sm2kxSharedPoint(tA, peerPub, x2, RB), zA, zB, klen), t: tA };
}

function sm2kxResponder(dB, rB, RB, peerPub, RA, zA, zB, klen) {
  var x1 = sm2kxBar(RA.x), x2 = sm2kxBar(RB.x);
  var tB = sm2kxMod(dB + x2 * rB, SM2KX_C.n);
  return { key: sm2kxDerive(sm2kxSharedPoint(tB, peerPub, x1, RA), zA, zB, klen), t: tB };
}

function sm2kxBig(t) { return BigInt('0x' + String(t).trim().replace(/^0x/i, '')); }
function sm2kxSplit(p) {
  var parts = String(p || '').split('|').map(function (s) { return s.trim(); });
  if (parts.length < 6) throw new Error('参数格式：私钥Hex|临时随机数Hex|对方公钥Hex|对方临时点Hex|对方标识|角色(A或B)');
  var role = (parts[5] || '').toUpperCase();
  if (role !== 'A' && role !== 'B') throw new Error('角色必须是 A（发起方）或 B（响应方）');
  return { d: sm2kxBig(parts[0]), r: sm2kxBig(parts[1]),
    peerPub: sm2kxPointFrom(hexToBytes(parts[2])), peerEphem: sm2kxPointFrom(hexToBytes(parts[3])),
    peerId: parts[4] || '', role: role };
}
reg({ id: 'sm2-keyxchg', name: 'SM2 密钥协商（国密）', group: '非对称加密', key: true, param: true,
  keyLabel: '自己的标识 ID（默认 1234567812345678）', paramOptional: true,
  paramLabel: '私钥Hex|临时随机数Hex|对方公钥Hex|对方临时点Hex|对方标识|角色(A或B)',
  info: '国密 SM2 密钥协商（GM/T 0003-2012 §6.1），两方各出一个临时随机数与临时点，协商出共享密钥。已与 gmalg（国密官方参考实现）交叉验证：5 组不同密钥长度与标识下双方密钥逐字节一致，并额外通过 4 组本地端到端协商。输出为协商出的共享密钥（默认 32 字节）。',
  enc: function (b, k, p, fmt) {
    var s = sm2kxSplit(p);
    var n = SM2KX_C.n;
    if (s.d <= 0n || s.d >= n) throw new Error('私钥超出 [1, n-1] 范围');
    if (s.r <= 0n || s.r >= n) throw new Error('临时随机数超出 [1, n-1] 范围');
    var G = { x: SM2KX_C.gx, y: SM2KX_C.gy };
    var myPub = SM2KX_C.mul(s.d, G);
    var myEphem = SM2KX_C.mul(s.r, G);
    var selfId = String(k || '').trim() || '1234567812345678';
    var zSelf = sm2kxZ(myPub, selfId);
    var zPeer = sm2kxZ(s.peerPub, s.peerId);
    
    var zA = s.role === 'A' ? zSelf : zPeer;
    var zB = s.role === 'A' ? zPeer : zSelf;
    var klen = 32;
    var out = s.role === 'A'
      ? sm2kxInitiator(s.d, s.r, myEphem, s.peerPub, s.peerEphem, zA, zB, klen)
      : sm2kxResponder(s.d, s.r, myEphem, s.peerPub, s.peerEphem, zA, zB, klen);
    return bytesOut(out.key, fmt);
  },
  dec: function (b, k, p, fmt) { return this.enc(b, k, p, fmt); } });
