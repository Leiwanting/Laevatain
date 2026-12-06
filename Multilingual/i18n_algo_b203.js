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
/* i18n_algo_b203.js —— b203 新增条目的算法说明（8 列增量表）
 *
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru；
 * 后加语言（es / pt-BR / it / id）越界时由 I18N.algoInfo 回退英文，不机翻。
 */
(function () {
  'use strict';
  var INFO = {
    'chacha20-djb': ['ChaCha20 原始版（djb 2008）：64 位 counter + 64 位 nonce，与 RFC 7539 的 32 位 counter + 96 位 nonce 不同，两者密文不兼容。官方向量来自 google/adiantum 官方 test_vectors（ChaCha20_16 / ChaCha20_32，每组 5 个随机实例 × 3 个 offset）。与已在列的 chacha20（RFC 7539）严格区分。',
      'ChaCha20 原始版（djb 2008）：64 位元 counter + 64 位元 nonce，與 RFC 7539 的 32 位元 counter + 96 位元 nonce 不同，兩者密文不相容。官方向量來自 google/adiantum 官方 test_vectors。',
      'Original ChaCha20 (djb 2008): 64-bit counter + 64-bit nonce, incompatible with RFC 7539 (32-bit counter + 96-bit nonce). Official vectors from google/adiantum test_vectors (ChaCha20_16 / ChaCha20_32, 5 random instances × 3 offsets each). Distinct from the existing chacha20 (RFC 7539) entry.',
      'ChaCha20 オリジナル版（djb 2008）：64 ビット counter + 64 ビット nonce。RFC 7539 とは互換性なし。公式ベクトルは google/adiantum の test_vectors。',
      'ChaCha20 원본(djb 2008): 64비트 counter + 64비트 nonce, RFC 7539와 호환되지 않음. 공식 벡터는 google/adiantum test_vectors.',
      'ChaCha20 original (djb 2008) : compteur 64 bits + nonce 64 bits, incompatible avec RFC 7539. Vecteurs officiels google/adiantum test_vectors.',
      'Ursprüngliches ChaCha20 (djb 2008): 64-Bit-Zähler + 64-Bit-Nonce, nicht kompatibel mit RFC 7539. Offizielle Vektoren von google/adiantum test_vectors.',
      'Оригинальный ChaCha20 (djb 2008): 64-битный счётчик + 64-битный nonce, несовместим с RFC 7539. Официальные векторы из google/adiantum test_vectors.'],
    'chacha20poly1305-nonce': ['ChaCha20-Poly1305 的 nonce 长度可配：12 字节走 RFC 7539 / 8439 标准构造；24 字节走 XChaCha20（HChaCha20 派生子密钥）；8 字节走原始 djb 布局 + Poly1305（非标准，仅用于兼容旧实现，须显式标注）。12 字节路径与已上线的 chacha20-poly1305 逐字节一致，官方向量取自 google/adiantum 与 RFC 8439。',
      'ChaCha20-Poly1305 的 nonce 长度可配：12 位元組走 RFC 7539 / 8439 標準；24 位元組走 XChaCha20；8 位元組走原始 djb 布局（非標準）。12 位元組路徑與既有 chacha20-poly1305 逐位元組一致。',
      'Configurable ChaCha20-Poly1305 nonce length: 12 bytes follows RFC 7539/8439; 24 bytes uses XChaCha20 (HChaCha20 subkey); 8 bytes uses the original djb layout with Poly1305 (non-standard, compatibility only). The 12-byte path is byte-identical to the existing chacha20-poly1305 entry. Official vectors from google/adiantum and RFC 8439.',
      'ChaCha20-Poly1305 の nonce 長を設定可能：12 バイトは RFC 7539/8439、24 バイトは XChaCha20、8 バイトは djb オリジナル（非標準）。',
      'ChaCha20-Poly1305 nonce 길이 설정: 12바이트 RFC 7539/8439, 24바이트 XChaCha20, 8바이트 djb 원본(비표준).',
      'Longueur de nonce ChaCha20-Poly1305 configurable : 12 octets RFC 7539/8439, 24 octets XChaCha20, 8 octets djb original (non standard).',
      'Konfigurierbare ChaCha20-Poly1305-Nonce-Länge: 12 Byte nach RFC 7539/8439, 24 Byte XChaCha20, 8 Byte djb-Original (nicht standard).',
      'Настраиваемая длина nonce ChaCha20-Poly1305: 12 байт RFC 7539/8439, 24 байта XChaCha20, 8 байт оригинальный djb (не стандарт).'],
    'wif': ['Wallet Import Format：0x80 版本字节 + 32 字节私钥（+ 0x01 压缩标志）+ 双 SHA-256 前 4 字节校验和，再做 Base58Check。参照 BIP-0032 的 Base58Check 与 Bitcoin WIF 规范；加密方向编码、解密方向解码并校验。',
      'Wallet Import Format：0x80 版本位元組 + 32 位元組私鑰（+ 0x01 壓縮標誌）+ 雙 SHA-256 前 4 位元組校驗和，再做 Base58Check。',
      'Wallet Import Format: 0x80 version byte + 32-byte private key (+ optional 0x01 compression flag) + first 4 bytes of double SHA-256, then Base58Check. Follows BIP-0032 Base58Check and the Bitcoin WIF specification. Encode on encrypt, decode and verify on decrypt.',
      'Wallet Import Format：0x80 + 32 バイト秘密鍵（+ 0x01）+ 二重 SHA-256 の先頭 4 バイト、Base58Check。',
      'Wallet Import Format: 0x80 + 32바이트 개인키(+ 0x01) + 이중 SHA-256 앞 4바이트, Base58Check.',
      'Wallet Import Format : octet de version 0x80 + clé privée 32 octets (+ 0x01) + 4 premiers octets du double SHA-256, puis Base58Check.',
      'Wallet Import Format: 0x80 + 32-Byte-Privatschlüssel (+ 0x01) + erste 4 Byte des doppelten SHA-256, dann Base58Check.',
      'Wallet Import Format: 0x80 + 32-байтный закрытый ключ (+ 0x01) + первые 4 байта двойного SHA-256, затем Base58Check.'],
    'bip85': ['BIP-0085：从 BIP32 根密钥经专用 hardened 路径派生确定性熵，输出 = HMAC-SHA512(key="bip-entropy-from-k", msg=派生私钥) 的前 32 字节。可稳定再生 BIP39 助记词、WIF、XPRV、HEX 等。官方向量来自 BIP-0085 文档测试向量。复用已上线的 bip32Derive / hmacSha512。',
      'BIP-0085：從 BIP32 根金鑰經專用 hardened 路徑派生確定性熵，輸出 = HMAC-SHA512 前 32 位元組。',
      'BIP-0085: derives deterministic entropy from a BIP32 root via an application-specific hardened path. Output = first 32 bytes of HMAC-SHA512(key="bip-entropy-from-k", msg=derived private key). Regenerates BIP39 mnemonics, WIF, XPRV, HEX. Official vectors from the BIP-0085 document. Reuses the existing bip32Derive / hmacSha512 cores.',
      'BIP-0085：BIP32 ルートから専用 hardened パスで決定論的エントロピーを派生。出力は HMAC-SHA512 の先頭 32 バイト。',
      'BIP-0085: BIP32 루트에서 전용 hardened 경로로 결정적 엔트로피 파생. 출력은 HMAC-SHA512 앞 32바이트.',
      'BIP-0085 : dérive une entropie déterministe depuis une racine BIP32 via un chemin hardened dédié. Sortie = 32 premiers octets de HMAC-SHA512.',
      'BIP-0085: leitet deterministische Entropie aus einer BIP32-Wurzel über einen dedizierten Hardened-Pfad ab. Ausgabe = erste 32 Byte von HMAC-SHA512.',
      'BIP-0085: выводит детерминированную энтропию из корня BIP32 по выделенному hardened-пути. Результат — первые 32 байта HMAC-SHA512.'],
    'slip10': ['SLIP-0010：ed25519 的确定性私钥派生。主密钥 = HMAC-SHA512(key="ed25519 seed", msg=种子)，子密钥 = HMAC-SHA512(key=链码, msg=0x00‖私钥‖ser32(i+2^31))，只允许 hardened。官方 ed25519 测试向量来自 SLIP-0010 文档（Test vector 1 / 2）。',
      'SLIP-0010：ed25519 的確定性私鑰派生。主金鑰 = HMAC-SHA512(key="ed25519 seed", msg=種子)，只允許 hardened。',
      'SLIP-0010: deterministic ed25519 private-key derivation. Master = HMAC-SHA512(key="ed25519 seed", msg=seed); child = HMAC-SHA512(key=chain code, msg=0x00‖key‖ser32(i+2^31)); hardened indexes only. Official ed25519 vectors from the SLIP-0010 document (Test vector 1 / 2).',
      'SLIP-0010：ed25519 の決定論的 secret key 派生。マスター = HMAC-SHA512(key="ed25519 seed", msg=seed)。hardened のみ。',
      'SLIP-0010: ed25519 결정적 개인키 파생. 마스터 = HMAC-SHA512(key="ed25519 seed", msg=seed). hardened만 허용.',
      'SLIP-0010 : dérivation déterministe de clés ed25519. Maître = HMAC-SHA512(key="ed25519 seed", msg=graine) ; index hardened uniquement.',
      'SLIP-0010: deterministische ed25519-Schlüsselableitung. Master = HMAC-SHA512(key="ed25519 seed", msg=Seed); nur Hardened-Indizes.',
      'SLIP-0010: детерминированный вывод закрытых ключей ed25519. Мастер = HMAC-SHA512(key="ed25519 seed", msg=seed); только hardened-индексы.'],
    'eip712': ['EIP-712 typed structured data：encodeType → typeHash = keccak256(encodeType)，hashStruct = keccak256(typeHash‖各成员编码)。本条目输出 hashStruct 的 32 字节 Hex（不含 \\x19\\x01 前缀与 domainSeparator）。官方向量与 encodeType 规则来自 EIP-712 规范文档示例。',
      'EIP-712 typed structured data：encodeType → typeHash → hashStruct。輸出 hashStruct 的 32 位元組 Hex（不含前綴）。',
      'EIP-712 typed structured data: encodeType → typeHash = keccak256(encodeType), hashStruct = keccak256(typeHash ‖ encoded members). This entry outputs the 32-byte hex of hashStruct (without the \\x19\\x01 prefix or domainSeparator). Rules and examples from the EIP-712 specification.',
      'EIP-712 typed structured data：encodeType → typeHash → hashStruct。32 バイト Hex を出力（プレフィックス不含）。',
      'EIP-712 typed structured data: encodeType → typeHash → hashStruct. 32바이트 Hex 출력(프리픽스 제외).',
      'EIP-712 typed structured data : encodeType → typeHash → hashStruct. Sortie = 32 octets hex de hashStruct (sans préfixe).',
      'EIP-712 typed structured data: encodeType → typeHash → hashStruct. Ausgabe = 32-Byte-Hex von hashStruct (ohne Präfix).',
      'EIP-712 typed structured data: encodeType → typeHash → hashStruct. Вывод — 32 байта hex hashStruct (без префикса).']
  };
  if (typeof window !== 'undefined' && window.I18N && window.I18N.merge) window.I18N.merge(INFO);
  else if (typeof globalThis !== 'undefined') { globalThis.__I18N_B203 = INFO; }
})();
