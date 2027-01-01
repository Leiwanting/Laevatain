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

/* b227 · GIFT-COFB 英文说明
 * 算法说明增量表仍是 8 列，后加语言越界时由 I18N.algoInfo 回退英文、不机翻。
 */
(function () {
  'use strict';
  var T = {
    'gift-cofb': 'GIFT-COFB (Banik et al., NIST LWC final-round submission / v1.1 spec 2.5): '
               + 'COFB (COmbined FeedBack) mode over GIFT-128, with a 128-bit key, 128-bit nonce '
               + 'and 128-bit tag; rate 1, inverse-free decryption, 1.5n+k state. The G feedback '
               + 'is Y[2] || Y[1]<<<1; masks are 2=alpha and 3=1+alpha multiples in GF(2^64) '
               + '(x^64+x^4+x^3+x+1); Pad is 10*; AD and message final blocks use 3^2 domain '
               + 'separation; the tag is the final E_K output. All 1089 official '
               + 'LWC_AEAD_KAT_128_128.txt vectors pass byte-for-byte, cross-checked against the '
               + 'C reference implementation compiled from the official ref/encrypt.c. Parameter '
               + 'format is nonceHex:ADHex, output is ciphertext||tag as Hex; authentication '
               + 'failure is reported explicitly and no unverified plaintext is ever returned. '
               + 'The shipped gift128 kernel uses a different byte order from this reference, '
               + 'so this entry carries its own calibrated kernel and is not interchangeable '
               + 'with other gift128 outputs.'
  };
  if (typeof window !== 'undefined') {
    window.__b227I18N = T;
    if (window.I18N_ALGO_EXTRA) { for (var k in T) window.I18N_ALGO_EXTRA[k] = T[k]; }
    else window.I18N_ALGO_EXTRA = T;
  }
})();
