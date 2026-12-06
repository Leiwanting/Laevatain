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
 * ============================================================  * 注：本表数组为 8 列；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
 */
/* i18n_algo_b204.js —— b204 三条算法的说明（8 列增量表）
 * 顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru；后加语言由 algoInfo 回退英文。 */
(function () {
  'use strict';
  var INFO = {
    'zuc256': ['ZUC-256 流密码（3GPP TS 35.246 / 35.247，keystream mode）。256 位密钥、128 位 IV，初始化 48 轮后丢弃首字。与已上线的 ZUC-128（GM/T 0001.1）共用 F 函数但装填与轮数不同，密文不兼容。官方向量：TS 35.247 §5.3 三组 32 字密钥流逐字对拍通过。流密码：加密与解密是同一操作；MAC mode（184-bit IV）不在本条目内。',
      'ZUC-256 串流密碼（3GPP TS 35.246 / 35.247，keystream mode）。256 位元金鑰、128 位元 IV，初始化 48 輪後丟棄首字。與 ZUC-128 共用 F 函式但裝填與輪數不同，密文不相容。官方向量：TS 35.247 §5.3 三組 32 字金鑰流逐字對拍通過。',
      'ZUC-256 stream cipher (3GPP TS 35.246 / 35.247, keystream mode). 256-bit key, 128-bit IV, 48 initialisation rounds then one discarded word. Shares the F function with ZUC-128 (GM/T 0001.1) but differs in key/IV loading and round count, so ciphertexts are incompatible. Official vectors: three 32-word keystreams from TS 35.247 §5.3, byte-for-byte verified. A stream cipher: encryption and decryption are the same operation. MAC mode (184-bit IV) is not included.',
      'ZUC-256 ストリーム暗号（3GPP TS 35.246 / 35.247、keystream mode）。256 ビット鍵、128 ビット IV、48 ラウンド初期化後に 1 語破棄。ZUC-128 と F 関数を共有するが装填とラウンド数が異なり互換性なし。公式ベクトル：TS 35.247 §5.3 の 3 組。',
      'ZUC-256 스트림 암호(3GPP TS 35.246 / 35.247, keystream mode). 256비트 키, 128비트 IV, 48라운드 초기화 후 1워드 폐기. ZUC-128과 F 함수를 공유하지만 적재와 라운드 수가 달라 호환되지 않음. 공식 벡터: TS 35.247 §5.3 3세트.',
      'Chiffrement par flot ZUC-256 (3GPP TS 35.246 / 35.247, mode keystream). Clé 256 bits, IV 128 bits, 48 tours d\'initialisation puis un mot écarté. Partage la fonction F avec ZUC-128 mais diffère par le chargement et le nombre de tours. Vecteurs officiels : trois suites de 32 mots de TS 35.247 §5.3.',
      'ZUC-256-Stromchiffre (3GPP TS 35.246 / 35.247, Keystream-Modus). 256-Bit-Schlüssel, 128-Bit-IV, 48 Initialisierungsrunden, dann ein verworfenes Wort. Teilt die F-Funktion mit ZUC-128, unterscheidet sich aber in Ladung und Rundenzahl. Offizielle Vektoren: drei 32-Wort-Folgen aus TS 35.247 §5.3.',
      'Поточный шифр ZUC-256 (3GPP TS 35.246 / 35.247, режим keystream). Ключ 256 бит, IV 128 бит, 48 раундов инициализации, затем одно отброшенное слово. F-функция общая с ZUC-128, но загрузка и число раундов различаются. Официальные векторы: три последовательности из TS 35.247 §5.3.'],
    'rabbit': ['Rabbit 流密码（RFC 4503 / eSTREAM Profile 1）。128 位密钥、可选 64 位 IV，每轮输出 16 字节密钥流。本条目默认采用 RFC 4503 口径（S[127..0] 大端输出），官方向量：RFC 4503 附录 A.1 三组无 IV 密钥流与 B.1 的 48 字节输出逐字对拍通过。⚠ 已知字节序分歧：eSTREAM rabbit.c / Crypto++ 采用 32 位字小端输出，与 RFC 发布向量不同，两者密文不兼容；本实现同时提供 estreamLayoutKeystream 复现该布局（Crypto++ 三组向量全过），与其他工具互通时需先确认口径。IV 路径按 §2.4 实现；按 §3.2，无 IV 模式下同一密钥绝不可重置重用。',
      'Rabbit 串流密碼（RFC 4503 / eSTREAM Profile 1）。128 位元金鑰、可選 64 位元 IV，每輪輸出 16 位元組。官方向量：RFC 4503 附錄 A.1 三組與 B.1 的 48 位元組逐字對拍通過。無 IV 模式下同一金鑰絕不可重置重用。',
      'Rabbit stream cipher (RFC 4503 / eSTREAM Profile 1). 128-bit key, optional 64-bit IV, 16 bytes of keystream per round. This entry defaults to the RFC 4503 layout (S[127..0] big-endian); official vectors A.1 (three no-IV keystreams) and B.1 (48 bytes) verified byte-for-byte. ⚠ Known endianness split: the eSTREAM rabbit.c / Crypto++ reference emits 32-bit words little-endian, incompatible with the RFC published vectors; estreamLayoutKeystream reproduces that layout (three Crypto++ vectors all pass). Confirm the layout before interoperating. IV path follows §2.4; per §3.2, in no-IV mode a key must never be reset and reused.',
      'Rabbit ストリーム暗号（RFC 4503 / eSTREAM Profile 1）。128 ビット鍵、任意の 64 ビット IV、1 ラウンド 16 バイト。公式ベクトル：RFC 4503 付録 A.1 の 3 組と B.1 の 48 バイト。IV なしモードでは同一鍵の再利用は禁止。',
      'Rabbit 스트림 암호(RFC 4503 / eSTREAM Profile 1). 128비트 키, 선택적 64비트 IV, 라운드당 16바이트. 공식 벡터: RFC 4503 부록 A.1 3세트와 B.1 48바이트. IV 없이 동일 키 재사용 금지.',
      'Chiffrement par flot Rabbit (RFC 4503 / eSTREAM Profile 1). Clé 128 bits, IV 64 bits optionnel, 16 octets par tour. Vecteurs officiels : RFC 4503 Annexe A.1 (trois suites sans IV) et les 48 octets de B.1. En mode sans IV, une clé ne doit jamais être réutilisée.',
      'Rabbit-Stromchiffre (RFC 4503 / eSTREAM Profile 1). 128-Bit-Schlüssel, optionaler 64-Bit-IV, 16 Byte pro Runde. Offizielle Vektoren: RFC 4503 Anhang A.1 (drei ohne IV) und die 48 Byte aus B.1. Ohne IV darf ein Schlüssel nicht zurückgesetzt und wiederverwendet werden.',
      'Поточный шифр Rabbit (RFC 4503 / eSTREAM Profile 1). Ключ 128 бит, необязательный IV 64 бита, 16 байт за раунд. Официальные векторы: RFC 4503 Приложение A.1 (три без IV) и 48 байт из B.1. В режиме без IV ключ нельзя сбрасывать и повторно использовать.'],
    'snow3g': ['SNOW 3G 流密码（ETSI TS 35.216，3GPP UEA2 机密性 / UIA2 完整性算法）。128 位密钥、128 位 IV，16 级 32-bit LFSR + 三寄存器 FSM，初始化 32 轮后丢弃一字。官方向量：TS 35.217 官方 Test Set 1–4 逐字对拍通过，另含 Test Set 2 的 16 字节长流。流密码：加密与解密是同一操作。',
      'SNOW 3G 串流密碼（ETSI TS 35.216，3GPP UEA2 / UIA2）。128 位元金鑰、128 位元 IV，16 級 32-bit LFSR + 三暫存器 FSM，初始化 32 輪後丟棄一字。官方向量：TS 35.217 官方 Test Set 1–4 逐字對拍通過。',
      'SNOW 3G stream cipher (ETSI TS 35.216, 3GPP UEA2 confidentiality / UIA2 integrity). 128-bit key, 128-bit IV, a 16-stage 32-bit LFSR plus a three-register FSM, 32 initialisation rounds then one discarded word. Official vectors: TS 35.217 Test Set 1–4 verified byte-for-byte, plus the 16-byte long stream of Test Set 2. A stream cipher: encryption and decryption are the same operation.',
      'SNOW 3G ストリーム暗号（ETSI TS 35.216、3GPP UEA2 / UIA2）。128 ビット鍵、128 ビット IV、16 段 32 ビット LFSR + 3 レジスタ FSM、32 ラウンド初期化後に 1 語破棄。公式ベクトル：TS 35.217 Test Set 1–4。',
      'SNOW 3G 스트림 암호(ETSI TS 35.216, 3GPP UEA2 / UIA2). 128비트 키, 128비트 IV, 16단 32비트 LFSR + 3레지스터 FSM, 32라운드 초기화 후 1워드 폐기. 공식 벡터: TS 35.217 Test Set 1–4.',
      'Chiffrement par flot SNOW 3G (ETSI TS 35.216, 3GPP UEA2 / UIA2). Clé 128 bits, IV 128 bits, LFSR 16 étages de 32 bits + FSM à trois registres, 32 tours d\'initialisation puis un mot écarté. Vecteurs officiels : TS 35.217 Test Set 1–4.',
      'SNOW 3G-Stromchiffre (ETSI TS 35.216, 3GPP UEA2 / UIA2). 128-Bit-Schlüssel, 128-Bit-IV, 16-stufiges 32-Bit-LFSR plus Drei-Register-FSM, 32 Initialisierungsrunden, dann ein verworfenes Wort. Offizielle Vektoren: TS 35.217 Test Set 1–4.',
      'Поточный шифр SNOW 3G (ETSI TS 35.216, 3GPP UEA2 / UIA2). Ключ 128 бит, IV 128 бит, 16-каскадный 32-битный LFSR и FSM из трёх регистров, 32 раунда инициализации, затем одно отброшенное слово. Официальные векторы: TS 35.217 Test Set 1–4.']
  };
  if (typeof window !== 'undefined' && window.I18N && window.I18N.merge) window.I18N.merge(INFO);
  else if (typeof globalThis !== 'undefined') { globalThis.__I18N_B204 = INFO; }
})();
