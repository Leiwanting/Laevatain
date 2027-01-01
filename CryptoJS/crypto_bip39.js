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
(function () {
  if (typeof ALGOS === 'undefined' || typeof reg !== 'function') {
    console.error('crypto_bip39.js 需要在 Encryption_and_decryption_logic.js 之后加载');
    return;
  }
  var W = globalThis.BIP39_WORDS;
  if (!W || W.length !== 2048) {
    console.error('crypto_bip39.js：BIP-39 词表缺失或非 2048 词');
    return;
  }
  var WIDX = {};
  for (var i = 0; i < W.length; i++) WIDX[W[i]] = i;

  
  function entBitsByWords(n) {
    return ({ 12: 128, 15: 160, 18: 192, 21: 224, 24: 256 })[n] || 0;
  }
  function bytesToBin(b, bitLen) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += b[i].toString(2).padStart(8, '0');
    return bitLen ? s.slice(0, bitLen) : s;
  }

  function utf8(s) { return new TextEncoder().encode(s); }

  /* BIP-39 requires NFKD on both the mnemonic sentence and the passphrase.
     Never trim the passphrase: leading/trailing spaces are part of the salt. */
  function nfkd(s) {
    var x = String(s == null ? '' : s);
    try { return x.normalize('NFKD'); } catch (e) { return x; }
  }
  /* Sentence normalisation: NFKD, fold every whitespace run to one U+0020,
     drop only the outer formatting whitespace, then case-fold and NFKD again
     so the PBKDF2 password and the word lookup share one canonical sentence. */
  function normMnemonic(m) { return nfkd(nfkd(m).replace(/\s+/g, ' ').trim().toLowerCase()); }
  function hx(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += (b[i] < 16 ? '0' : '') + b[i].toString(16);
    return s;
  }
  function unhx(h) {
    h = String(h || '').replace(/[^0-9a-fA-F]/g, '');
    if (h.length % 2) throw new Error('Hex 长度须为偶数');
    var o = new Uint8Array(h.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(h.substr(i * 2, 2), 16);
    return o;
  }
  async function sha256(b) {
    var d = await crypto.subtle.digest('SHA-256', b);
    return new Uint8Array(d);
  }

  
  async function entropyToMnemonic(entBytes) {
    var ENT = entBytes.length * 8;
    if ([128, 160, 192, 224, 256].indexOf(ENT) < 0) {
      throw new Error('熵长度须为 16/20/24/28/32 字节（128~256 位）');
    }
    var CS = ENT / 32;
    var chk = await sha256(entBytes);
    var bits = bytesToBin(entBytes) + bytesToBin(chk, CS);
    var words = [];
    for (var i = 0; i < bits.length; i += 11) {
      words.push(W[parseInt(bits.substr(i, 11), 2)]);
    }
    return words.join(' ');
  }

  
  async function mnemonicToEntropy(mnemonic) {
    var words = normMnemonic(mnemonic).toLowerCase().split(' ').filter(Boolean);
    var ENT = entBitsByWords(words.length);
    if (!ENT) throw new Error('助记词个数须为 12/15/18/21/24');
    var bits = '';
    for (var i = 0; i < words.length; i++) {
      var idx = WIDX[words[i]];
      if (idx === undefined) throw new Error('第 ' + (i + 1) + ' 个词「' + words[i] + '」不在 BIP-39 词表中');
      bits += idx.toString(2).padStart(11, '0');
    }
    var CS = ENT / 32;
    var entBits = bits.slice(0, ENT), chkBits = bits.slice(ENT, ENT + CS);
    if (bits.slice(ENT + CS).indexOf('1') >= 0) throw new Error('助记词尾部有多余位，可能已损坏');
    var ent = new Uint8Array(ENT / 8);
    for (var j = 0; j < ent.length; j++) ent[j] = parseInt(entBits.substr(j * 8, 8), 2);
    var want = bytesToBin(await sha256(ent), CS);
    if (want !== chkBits) throw new Error('✗ 校验和不匹配（助记词有误或被篡改）');
    return ent;
  }

  
  async function mnemonicToSeed(mnemonic, passphrase) {
    var salt = utf8('mnemonic' + nfkd(passphrase || ''));
    var key = await crypto.subtle.importKey('raw', utf8(normMnemonic(mnemonic)), 'PBKDF2', false, ['deriveBits']);
    var bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: salt, iterations: 2048, hash: 'SHA-512' }, key, 512);
    return new Uint8Array(bits);
  }

  reg({
    id: 'bip39-mnemonic', name: 'BIP-39 助记词', group: '编码',
    key: false,
    param: false,
    info: 'BIP-39 助记词（比特币/以太坊钱包标准）。加密：输入熵 Hex（16/20/24/28/32 字节）→ 12~24 个助记词；解密：输入助记词 → 还原熵并校验校验和，篡改会报错。词表为 bitcoin/bips 官方 2048 词。',
    enc: async function (b) {
      

      var ent;
      if (b instanceof Uint8Array || ArrayBuffer.isView(b)) {
        ent = new Uint8Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
        if (!ent.length) ent = null;
      } else {
        var s = String(b || '').trim();
        ent = s ? unhx(s) : null;
      }
      if (!ent) {
        ent = (function () {
          return lsctRandomBytes(16);
        })();
      }
      return await entropyToMnemonic(ent);
    },
    dec: async function (input) {
      var ent = await mnemonicToEntropy(input);
      return hx(ent) + '（校验和 ✓）';
    }
  });

  reg({
    id: 'bip39-seed', name: 'BIP-39 种子派生', group: '单向哈希',
    key: false,
    param: true, paramLabel: '口令 passphrase（可留空）',
    info: 'BIP-39 助记词 → BIP-32 根种子：PBKDF2-HMAC-SHA512(NFKD 助记词, "mnemonic"+NFKD 口令, 2048 轮, 64 字节)。输入助记词（大小写/多空格自动归一），参数栏填口令（官方向量用 "TREZOR"，前后空格保留），输出 64 字节种子 Hex。',
    enc: async function (b, k, p) {
      
      var m;
      if (b instanceof Uint8Array || ArrayBuffer.isView(b)) {
        var mb = new Uint8Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
        m = (typeof globalThis.bytesToStr === 'function')
          ? globalThis.bytesToStr(mb)
          : (typeof TextDecoder !== 'undefined' ? new TextDecoder().decode(mb) : String.fromCharCode.apply(null, mb));
      } else {
        m = String(b || '');
      }
      m = normMnemonic(m);
      if (!m) throw new Error('请输入助记词');
      try { await mnemonicToEntropy(m); } catch (e) { throw new Error('助记词无效：' + e.message); }
      return hx(await mnemonicToSeed(m, nfkd(p || '')));
    },
    dec: false
  });

  if (typeof window.rebuildAlgoList === 'function') window.rebuildAlgoList();
})();
