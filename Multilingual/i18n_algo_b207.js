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
/* b207 · 算法 E/F/H + 模式 J/M 的英文说明（8 列之外的后加语言，越界时由 I18N.algoInfo 回退英文） */
(function () {
  'use strict';
  var T = {
    'rc4-drop1536': 'RC4-drop1536: standard RC4 KSA/PRGA, discards the first 1536 keystream bytes before XOR, to avoid early keystream bias. Not compatible with plain RC4. RC4 itself is deprecated; compatibility/teaching only.',
    'rc4-drop3072': 'RC4-drop3072: standard RC4 with the first 3072 keystream bytes discarded. Not compatible with plain RC4. Deprecated for new systems; compatibility/teaching only.',
    'chaskey': 'Chaskey-12: lightweight ARX MAC (12 rounds). Subkeys K1=2K, K2=2K1 over GF(2^128); full final block XOR K1, padded short final block XOR K2; 16-byte tag. Independent dual-implementation referee; official KAT pending.',
    'chaskey-lts': 'Chaskey-LTS: the 16-round long-term-support variant of the Chaskey ARX MAC. Same subkey schedule and padding as Chaskey-12. Independent dual-implementation referee.',
    'strkey': 'StrKey (Stellar / XRP): version byte + 32-byte payload + CRC16-XModem (2 bytes, little-endian), Base58 encoded. Encoding and decoding are both supported; a bad CRC is rejected explicitly.',
    'ss58': 'SS58 (Polkadot): address prefix + 32-byte public key + first 2 bytes of BLAKE2b-512("SS58PRE" || body), Base58 encoded. Checksum mismatch is rejected explicitly.',
    'pmac': 'PMAC (Rogaway, parallelizable MAC): L = AES_K(0), L_i = dbl(L_{i-1}), Sigma = XOR of AES_K(m_i XOR L_i); full final block gives tag = AES_K(m_n XOR L_n XOR Sigma). Full-block messages only in this entry.',
    'xcbc': 'XCBC-MAC (Black-Rogaway): K1/K2/K3 derived from AES_K(0x01/0x02/0x03 x16), CBC-MAC under K1, full final block XOR K2, 10*-padded short final block XOR K3. Accepts arbitrary-length messages.',
    'luks2-hdr': 'LUKS2 on-disk header parser (read-only): validates magic/version and reports label, uuid, cipher, AF parameters, Argon2 KDF and segment offset from the JSON area. Never decrypts or modifies the disk.',
    'essiv-sha256': 'ESSIV (Encrypted Salt-Sector IV) salt derivation: salt = SHA-256(master key), reusing the built-in sha256Bytes core, for CBC-ESSIV / dm-crypt. Outputs the salt only; performs no encryption.'
  };
  if (typeof window !== 'undefined') {
    window.__b207I18N = T;
    if (window.I18N_ALGO_EXTRA) { for (var k in T) window.I18N_ALGO_EXTRA[k] = T[k]; }
    else window.I18N_ALGO_EXTRA = T;
  }
})();
