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

function biigeEnc(plain, bs, blockFn, padMode, iv) {
  if (iv.length !== bs * 4) throw new Error('biIGE 的 IV 必须为 ' + (bs * 4) + ' 字节（' + (bs * 8) + ' 位 Hex）：前 ' + (bs * 2) + ' 字节是 ivec1，后 ' + (bs * 2) + ' 字节是 ivec2');
  var ivec1 = iv.subarray(0, bs * 2), ivec2 = iv.subarray(bs * 2, bs * 4);
  var t = igeEnc(plain, bs, blockFn, padMode, ivec2);        
  return igeEncRaw(t, bs, blockFn, ivec1);                   
}
function biigeDec(cipher, bs, invFn, padMode, iv) {
  if (iv.length !== bs * 4) throw new Error('biIGE 的 IV 必须为 ' + (bs * 4) + ' 字节');
  var ivec1 = iv.subarray(0, bs * 2), ivec2 = iv.subarray(bs * 2, bs * 4);
  var t = igeDecRaw(cipher, bs, invFn, ivec1);               
  return igeDec(t, bs, invFn, padMode, ivec2);               
}

function igeEncRaw(d, bs, blockFn, iv) {
  if (d.length === 0 || d.length % bs !== 0) throw new Error('biIGE 内部：中间结果长度必须是块大小整数倍');
  var out = new Uint8Array(d.length);
  var cp = new Uint8Array(iv.subarray(0, bs)), xp = new Uint8Array(iv.subarray(bs, bs * 2));
  var P = new Uint8Array(bs), C = new Uint8Array(bs), i, j, x = new Uint8Array(bs);
  for (i = 0; i < d.length; i += bs) {
    for (j = 0; j < bs; j++) x[j] = d[i + j] ^ cp[j];
    var y = blockFn(x);
    for (j = 0; j < bs; j++) C[j] = y[j] ^ xp[j];
    out.set(C, i);
    P.set(d.subarray(i, i + bs)); cp.set(C); xp.set(P);
  }
  return out;
}
function igeDecRaw(cipher, bs, invFn, iv) {
  if (cipher.length === 0 || cipher.length % bs !== 0) throw new Error('biIGE 密文长度必须是块大小 ' + bs + ' 的整数倍');
  var out = new Uint8Array(cipher.length);
  var cp = new Uint8Array(iv.subarray(0, bs)), xp = new Uint8Array(iv.subarray(bs, bs * 2));
  var P = new Uint8Array(bs), C = new Uint8Array(bs), i, j, x = new Uint8Array(bs);
  for (i = 0; i < cipher.length; i += bs) {
    C.set(cipher.subarray(i, i + bs));
    for (j = 0; j < bs; j++) x[j] = C[j] ^ xp[j];
    var y = invFn(x);
    for (j = 0; j < bs; j++) P[j] = y[j] ^ cp[j];
    out.set(P, i);
    xp.set(P); cp.set(C);
  }
  return out;
}

var ETM_LIST = [
  { id: 'none',         name: '无（不附加认证）', tagLen: 0 },
  { id: 'hmac-sha256',  name: 'EtM · HMAC-SHA-256',  tagLen: 32 },
  { id: 'hmac-sha512',  name: 'EtM · HMAC-SHA-512',  tagLen: 64 },
  { id: 'hmac-sha3-256',name: 'EtM · HMAC-SHA3-256', tagLen: 32 },
  { id: 'cmac-aes',     name: 'EtM · AES-CMAC',      tagLen: 16 },
  { id: 'poly1305',     name: 'EtM · Poly1305',      tagLen: 16 }
];
function etmTagLen(id) {
  for (var i = 0; i < ETM_LIST.length; i++) if (ETM_LIST[i].id === id) return ETM_LIST[i].tagLen;
  return 0;
}

function etmDeriveKey(keyBytes, macName, need) {
  var seed = concatBytes(keyBytes, strToBytes('etm-mac'), strToBytes(macName));
  var out = new Uint8Array(0);
  for (var ctr = 0; out.length < need; ctr++) {
    var block = sha256Bytes(concatBytes(seed, new Uint8Array([(ctr >>> 24) & 255, (ctr >>> 16) & 255, (ctr >>> 8) & 255, ctr & 255])));
    out = concatBytes(out, block);
  }
  return out.subarray(0, need);
}

function etmMacInput(iv, aad, ct) {
  function lp(x) {
    var n = x ? x.length : 0;
    return concatBytes(new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]), x || new Uint8Array(0));
  }
  return concatBytes(lp(iv), lp(aad), lp(ct));
}

function hmacSha3_256(keyBytes, msg) {
  var BLK = 136;
  var k = keyBytes;
  if (k.length > BLK) k = sha3Digest(k, 32);
  var ik = new Uint8Array(BLK), ok = new Uint8Array(BLK);
  for (var i = 0; i < BLK; i++) { var kb = i < k.length ? k[i] : 0; ik[i] = kb ^ 0x36; ok[i] = kb ^ 0x5c; }
  return sha3Digest(concatBytes(ok, sha3Digest(concatBytes(ik, msg), 32)), 32);
}

function etmTag(macName, keyBytes, iv, aad, ct) {
  var msg = etmMacInput(iv, aad, ct);
  if (macName === 'hmac-sha256') return hmacSha256(etmDeriveKey(keyBytes, macName, 32), msg);
  if (macName === 'hmac-sha512') return hmacSha512(etmDeriveKey(keyBytes, macName, 64), msg);
  if (macName === 'hmac-sha3-256') return hmacSha3_256(etmDeriveKey(keyBytes, macName, 32), msg);
  if (macName === 'cmac-aes') return cmacAes(etmDeriveKey(keyBytes, macName, 16), msg);
  if (macName === 'poly1305') {
    

    var macKey = etmDeriveKey(keyBytes, macName, 32);
    var otk = hmacSha256(macKey, concatBytes(strToBytes('lsct-etm-poly1305-otk'), msg));
    return poly1305Mac(msg, otk);
  }
  throw new Error('未知的 EtM 算法: ' + macName);
}

function etmCtEq(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  var d = 0;
  for (var i = 0; i < a.length; i++) d |= (a[i] ^ b[i]);
  return d === 0;
}

function etmAppend(macName, keyBytes, iv, aad, ct) {
  if (!macName || macName === 'none') return ct;
  return concatBytes(ct, etmTag(macName, keyBytes, iv, aad, ct));
}

function etmSplit(macName, keyBytes, iv, aad, bufWithTag) {
  var tl = etmTagLen(macName);
  if (!tl) return bufWithTag;
  if (bufWithTag.length < tl) throw new Error('EtM 数据长度不足（至少需要 ' + tl +
    ' 字节的认证标签）。若这是本工具 b200 之前产出的无标签密文，请把「附加认证」改选「无（不附加认证）」再解密；否则请确认与加密时的选项一致');
  var ct = bufWithTag.subarray(0, bufWithTag.length - tl);
  var tag = bufWithTag.subarray(bufWithTag.length - tl);
  if (!etmCtEq(tag, etmTag(macName, keyBytes, iv, aad, ct)))
    throw new Error('认证失败（EtM 标签不匹配）：密文、IV、AAD 或密钥被篡改，或「附加认证」选择不一致。' +
      '若这是本工具 b200 之前产出的无标签密文，请把「附加认证」改选「无（不附加认证）」再解密；' +
      '若是 b201 之前版本产出的密文且当时填过 AAD（旧版误把 AAD 丢弃），请清空 AAD 框再解密');
  return ct;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { biigeEnc: biigeEnc, biigeDec: biigeDec, etmTag: etmTag, etmAppend: etmAppend, etmSplit: etmSplit, ETM_LIST: ETM_LIST };
}
