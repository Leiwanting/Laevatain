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
/* b211 · 反混淆条目英文说明（12 门语言里后加语言越界时由 I18N.algoInfo 回退英文） */
(function () {
  'use strict';
  var T = {
    'deobf': 'Static de-obfuscation for LsCT\'s own obfuscator output. Restores the '
      + 'two-line LsCT header removal, whole-file byte payloads (Python exec(bytes(...)), '
      + 'JS Uint8Array.from([...]), PHP base64_decode), the _LsCT_P / _LsCT_S string pool, '
      + 'hex/octal/Unicode string escapes, HTML entities, split-string concatenation, '
      + 'Radix 0x integer literals (only for that variant, so native 0x literals in the '
      + 'original are not damaged), property access, ANSI-C quoting, ${var}, CSS selector '
      + 'escapes and opaque numeric constants. Lua runtime layers are restored with '
      + 'user-supplied parameters (xor=, xorq=, xorstep=, xorpad=, xoroff=, iv=, a=, b=, '
      + 'layers=, perm=1,4,3,2,5, order=0,5,4,1,2,3, start=, keep=1): control-flow '
      + 'flattening / FSM / VM dispatch / XOR string pool / Onion / Chain / Nibble / Affine / '
      + 'Reader / Armor / Ultra / Pack. The decoder and its constants are already embedded '
      + 'in the output, so every parameter is auto-extracted when omitted; a supplied value '
      + 'overrides it and any difference from the embedded value is reported, never silently '
      + 'applied. LOSSY parts are reported, never faked: the layers above run after lexical '
      + 'compression and local renaming, so the result is the compressed/renamed equivalent '
      + 'source, NOT the original file — identifier mapping, comments, whitespace and the '
      + 'original if/while block structure cannot be rebuilt. Colour / zero / calc / quote / '
      + 'separator rewrites are equivalent but not byte-identical. Does not handle '
      + 'Custom variable names: names=_z7nb:myCheck, names=Foo,Bar or prefix=Foo (also '
      + 'rename=) replace the random short identifiers with user-supplied ones, on both '
      + 'obfuscation and de-obfuscation. Lexically safe: string literals and comments are '
      + 'left untouched, _Ls* decoder skeletons and _G/_VERSION/_ENV are protected. '
      + 'Does not handle third-party obfuscators, never executes the payload, zero network access.'
  };
  if (typeof window !== 'undefined') {
    window.__b211I18N = T;
    if (window.I18N_ALGO_EXTRA) { for (var k in T) window.I18N_ALGO_EXTRA[k] = T[k]; }
    else window.I18N_ALGO_EXTRA = T;
  }
})();
