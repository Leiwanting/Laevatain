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

/* i18n_algo_misc.js —— 算法说明多语言（第三片：签名 / 密钥工具 / 古典密码 / 秘密共享 / PASETO / KDF）
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由脚本从运行期 ALGOS[i].info 直接导出（不是手抄）。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "ecc-ecdsa": ["加密按钮 = 用私钥签名；解密按钮 = 用公钥验签（参数栏填签名，输入框填原消息）。曲线可用前缀指定：p256: / p384: / p521: / secp256k1: / sm2:（写在密钥或参数栏开头，默认 P-256）","加密按鈕 = 用私鑰簽章；解密按鈕 = 用公鑰驗章（參數欄填簽章，輸入框填原始訊息）。曲線可用前綴指定：p256: / p384: / p521: / secp256k1: / sm2:（寫在金鑰或參數欄開頭，預設 P-256）","The Encrypt button signs with the private key; the Decrypt button verifies with the public key (signature in the parameter field, original message in the input box). The curve is selected with a prefix: p256: / p384: / p521: / secp256k1: / sm2: (at the start of the key or parameter field; defaults to P-256).","「加密」ボタンは秘密鍵で署名し、「復号」ボタンは公開鍵で検証します（パラメータ欄に署名、入力欄に元のメッセージ）。曲線は接頭辞で指定：p256: / p384: / p521: / secp256k1: / sm2:（鍵またはパラメータ欄の先頭、既定は P-256）。","암호화 버튼 = 개인키 서명, 복호화 버튼 = 공개키 검증(서명은 매개변수 칸, 원문은 입력 칸). 곡선은 접두사로 지정: p256: / p384: / p521: / secp256k1: / sm2:(키 또는 매개변수 칸 앞쪽, 기본 P-256).","Le bouton « Chiffrer » signe avec la clé privée ; le bouton « Déchiffrer » vérifie avec la clé publique (signature dans le champ de paramètres, message d'origine dans la zone de saisie). La courbe se choisit par un préfixe : p256: / p384: / p521: / secp256k1: / sm2: (au début de la clé ou du champ de paramètres ; P-256 par défaut).","Die Schaltfläche „Verschlüsseln“ signiert mit dem privaten Schlüssel; „Entschlüsseln“ verifiziert mit dem öffentlichen Schlüssel (Signatur in das Parameterfeld, ursprüngliche Nachricht in das Eingabefeld). Die Kurve wird über ein Präfix gewählt: p256: / p384: / p521: / secp256k1: / sm2: (am Anfang des Schlüssel- oder Parameterfelds; Standard P-256).","Кнопка «Зашифровать» подписывает закрытым ключом; кнопка «Расшифровать» проверяет открытым ключом (подпись — в поле параметров, исходное сообщение — в поле ввода). Кривая задаётся префиксом: p256: / p384: / p521: / secp256k1: / sm2: (в начале ключа или поля параметров; по умолчанию P-256)."],
    "dsa": ["FIPS 186 数字签名算法，采用 RFC 5114 Group 22 域参数（1024 位 p / 160 位 q），哈希为 SHA-256。加密按钮 = 私钥签名；解密按钮 = 公钥验签（参数栏填签名，输入框填原消息）。密钥可用“密钥生成”工具生成。","FIPS 186 數位簽章演算法，採用 RFC 5114 Group 22 域參數（1024 位元 p / 160 位元 q），雜湊為 SHA-256。加密按鈕 = 私鑰簽章；解密按鈕 = 公鑰驗章（參數欄填簽章，輸入框填原始訊息）。金鑰可用「金鑰生成」工具產生。","FIPS 186 digital signature algorithm using the RFC 5114 Group 22 domain parameters (1024-bit p / 160-bit q), with SHA-256 as the hash. The Encrypt button signs with the private key; the Decrypt button verifies with the public key (signature in the parameter field, original message in the input box). Keys can be produced with the \"key generation\" tool.","FIPS 186 のデジタル署名アルゴリズム。RFC 5114 Group 22 のドメインパラメータ（1024 ビット p / 160 ビット q）を使用し、ハッシュは SHA-256。「暗号化」ボタンは秘密鍵で署名、「復号」ボタンは公開鍵で検証（パラメータ欄に署名、入力欄に元のメッセージ）。鍵は「鍵生成」ツールで作成できます。","FIPS 186 디지털 서명 알고리즘, RFC 5114 Group 22 도메인 매개변수(1024비트 p / 160비트 q) 사용, 해시는 SHA-256. 암호화 버튼 = 개인키 서명, 복호화 버튼 = 공개키 검증(서명은 매개변수 칸, 원문은 입력 칸). 키는 '키 생성' 도구로 생성 가능.","Algorithme de signature numérique FIPS 186, avec les paramètres de domaine RFC 5114 Group 22 (p de 1024 bits / q de 160 bits) et SHA-256 comme fonction de hachage. Le bouton « Chiffrer » signe avec la clé privée ; le bouton « Déchiffrer » vérifie avec la clé publique (signature dans le champ de paramètres, message d'origine dans la zone de saisie). Les clés peuvent être produites avec l'outil de génération de clés.","Digitaler Signaturalgorithmus nach FIPS 186 mit den Domänenparametern RFC 5114 Group 22 (1024-Bit p / 160-Bit q); Hash ist SHA-256. „Verschlüsseln“ signiert mit dem privaten Schlüssel; „Entschlüsseln“ verifiziert mit dem öffentlichen Schlüssel (Signatur in das Parameterfeld, ursprüngliche Nachricht in das Eingabefeld). Schlüssel lassen sich mit dem Werkzeug zur Schlüsselerzeugung erzeugen.","Алгоритм цифровой подписи FIPS 186 с доменными параметрами RFC 5114 Group 22 (p 1024 бита / q 160 бит), хеш — SHA-256. Кнопка «Зашифровать» подписывает закрытым ключом; «Расшифровать» проверяет открытым (подпись — в поле параметров, исходное сообщение — в поле ввода). Ключи можно создать инструментом генерации ключей."],
    "sm2-sign": ["国密 SM2 数字签名（GM/T 0003-2012）：SM3 杂凑，默认用户标识 ID = 1234567812345678。加密按钮 = 私钥签名；解密按钮 = 公钥验签（参数栏填签名，输入框填原消息）。","國密 SM2 數位簽章（GM/T 0003-2012）：SM3 雜湊，預設使用者識別 ID = 1234567812345678。加密按鈕 = 私鑰簽章；解密按鈕 = 公鑰驗章（參數欄填簽章，輸入框填原始訊息）。","Chinese national SM2 digital signature (GM/T 0003-2012): SM3