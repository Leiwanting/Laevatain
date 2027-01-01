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

var HPKE_INFO = 'crypto-toolbox:ecdh-hkdf-aead:v1';
function hpkeRand(n) { return crypto.getRandomValues(new Uint8Array(n)); }

function hpkeGen() {
  var sk = hpkeRand(32);
  return { sk: sk, pk: x25519Base(x25519Clamp(sk)) };
}
function hpkeShared(skBytes, pkBytes) {
  return x25519ScalarMult(x25519Clamp(skBytes), pkBytes);
}
function hpkeKey(shared, ephPk) {
  return hkdfSha256(shared, null, concatBytes(new TextEncoder().encode(HPKE_INFO), ephPk), 32);
}

reg({ id: 'hpke', name: 'ECDH+HKDF+AEAD 混合加密', group: '非对称加密', key: true, param: true,
  keyLabel: '接收方私钥（Hex 32 字节）；加密时留空则自动生成临时密钥对并输出', keyOptional: true,
  paramLabel: '对方公钥（Hex 32 字节）。加密时填接收方公钥；解密时留空（从密文取临时公钥）', paramOptional: true,
  info: 'HPKE 风格：X25519 ECDH → HKDF-SHA256 → AES-256-GCM。加密需填对方公钥，输出「临时公钥‖nonce‖密文+tag」；解密填自己的私钥，密文里自带临时公钥，无需额外参数。',
  enc: async function (b, k, p, fmt) {
    var peerPk = p ? hexToBytes(String(p).trim()) : null;
    if (!peerPk || peerPk.length !== 32) throw new Error('加密需要在参数栏填接收方公钥（32 字节 Hex）');
    var eph = hpkeGen();
    var shared = hpkeShared(eph.sk, peerPk);
    var key = hpkeKey(shared, eph.pk);
    var nonce = hpkeRand(12);
    

    var g = aesGcmEncrypt(b, key, nonce, new Uint8Array(0));
    return bytesOut(concatBytes(eph.pk, nonce, g.ciphertext, g.tag), fmt);
  },
  dec: async function (s, k, p, fmt) {
    var data = (typeof s === 'string') ? bytesIn(String(s), fmt || 'base64') : s;
    if (data.length < 32 + 12 + 16) throw new Error('密文过短：至少需 32(临时公钥)+12(nonce)+16(tag) 字节');
    var ephPk = data.subarray(0, 32), nonce = data.subarray(32, 44), ct = data.subarray(44);
    var sk = hexToBytes(String(k || '').trim());
    if (sk.length !== 32) throw new Error('解密需要接收方私钥（32 字节 Hex）');
    var shared = hpkeShared(sk, ephPk);
    var key = hpkeKey(shared, ephPk);
    

    if (ct.length < 16) throw new Error('密文至少要含 16 字节认证标签');
    var body = ct.subarray(0, ct.length - 16), tag = ct.subarray(ct.length - 16);
    return aesGcmDecrypt(body, tag, key, nonce, new Uint8Array(0));
  } });
