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
/* b209 · XCB v1 / AEZ v5 / FNR 的英文说明（12 门语言里后加语言越界时由 I18N.algoInfo 回退英文） */
(function () {
  'use strict';
  var T = {
    'xcb-v1': 'XCB v1 (IEEE P1619 proposal / ePrint 2004/278): length-preserving wide-block '
            + 'encipherment with associated data. Round keys are derived in a chain '
            + '(K_i = AES_K(0^96 || low 32 bits of K_{i-1})); GHASH uses a len(AD)||len(tail) '
            + 'length block; CTR increments the rightmost 32 bits. Every intermediate value '
            + '(K0..K4, X33, D, C1, F, G) and the 512-byte ciphertext of Appendix A are '
            + 'byte-for-byte checked. NOT compatible with the already-shipped xcb (xurz97/TES). '
            + 'FSE 2013 showed XCB decryption is not the inverse of encryption; research only.',
    'aez-v5': 'AEZ v5 (Hoang-Krovetz-Rogaway, spec Figure 3/4 / ePrint 2014/793): RAE wide-block '
            + 'AEAD built from reduced-round AES4/AES10 tweakable blockciphers, AEZ-hash and '
            + 'AEZ-core; inverse-free (AES decryption is never used). This entry implements '
            + 'AEZ-core (X = M || 0^tau, at least 32 bytes); the bit-level AEZ-tiny Feistel '
            + 'for short messages is out of scope. Expected values come from an independent '
            + 'Python referee following the spec, and a second JS implementation is checked '
            + 'byte-for-byte; it is NOT claimed as official-KAT verified because the '
            + 'david415/aez reference vectors use a different encoding.',
    'fnr': 'FNR (Dara-Fluhrer, ePrint 2014/421): format-preserving encryption on a small '
         + 'domain (8..64 bits), PwIP_{A,B}(X)=X*A xor B, 7 Feistel rounds, then PwIP^-1. '
         + 'The paper warns results may vary because A/B matrices are chosen randomly, so no '
         + 'deterministic official vectors exist. This entry derives A/B deterministically '
         + 'from the key via SHA-256 (LsCT parameterisation), making it fully reproducible '
         + 'but NOT compatible with Cisco libfnr. Independent dual-implementation referee, '
         + 'not official KAT.'
  };
  if (typeof window !== 'undefined') {
    window.__b209I18N = T;
    if (window.I18N_ALGO_EXTRA) { for (var k in T) window.I18N_ALGO_EXTRA[k] = T[k]; }
    else window.I18N_ALGO_EXTRA = T;
  }
})();
