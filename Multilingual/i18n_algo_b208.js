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
/* b208 · EME 原版的英文说明（12 门语言里后加语言越界时由 I18N.algoInfo 回退英文） */
(function () {
  'use strict';
  var T = {
    'eme': 'EME (ECB-Mask-ECB, Halevi-Rogaway 2003 / ePrint 2003/147): a parallelizable '
         + 'tweakable wide-block enciphering scheme. Message must be 1..128 whole 16-byte blocks, '
         + 'tweak is exactly 16 bytes, length is preserved, and no associated data is supported. '
         + 'Byte-for-byte checked against the official EME-32 vectors (buf9F2E / buf0809) with an '
         + 'independent Python referee. Not compatible with the already-shipped eme2 (IEEE 1619.2). '
         + 'Compatibility and teaching only; prefer XTS / HCTR2 / eme2 for disk encryption.'
  };
  if (typeof window !== 'undefined') {
    window.__b208I18N = T;
    if (window.I18N_ALGO_EXTRA) { for (var k in T) window.I18N_ALGO_EXTRA[k] = T[k]; }
    else window.I18N_ALGO_EXTRA = T;
  }
})();
