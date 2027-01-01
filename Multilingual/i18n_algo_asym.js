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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第九片：非对称加密
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由 _gen_i18n_algo.js 从运行期 ALGOS[i].info 直接导出（不是手抄）。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：BLS12-381 / BN254 / RFC 7748 / Ed448 / COSE / CBOR / AEAD / nonce ...
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "rsa": ["RSA-OAEP + SHA-256。加密填公钥（SPKI PEM），解密填私钥（PKCS#8 PEM）。","RSA-OAEP + SHA-256。加密填公鑰（SPKI PEM），解密填私鑰（PKCS#8 PEM）。","RSA-OAEP + SHA-256. For encryption enter the public key (SPKI PEM), for decryption the private key (PKCS#8 PEM).","RSA-OAEP + SHA-256。暗号化には公開鍵（SPKI PEM）、復号には秘密鍵（PKCS#8 PEM）を入力します。","RSA-OAEP + SHA-256. 암호화에는 공개키(SPKI PEM), 복호화에는 개인키(PKCS#8 PEM)를 입력합니다.","RSA-OAEP + SHA-256. Renseignez la clé publique (SPKI PEM) pour chiffrer, la clé privée (PKCS#8 PEM) pour déchiffrer.","RSA-OAEP + SHA-256. Zum Verschlüsseln den öffentlichen Schlüssel (SPKI PEM), zum Entschlüsseln den privaten Schlüssel (PKCS#8 PEM) eingeben.","RSA-OAEP + SHA-256. Для шифрования укажите открытый ключ (SPKI PEM), для расшифрования — закрытый (PKCS#8 PEM)."],
    "rsa-pss": ["RSA-PSS + SHA-256 + MGF1，盐长 32 字节。PSS 是概率性签名（每次签名结果不同），比 RSA PKCS#1 v1.5 更安全，是新系统的推荐选择。加密＝私钥签名；解密＝公钥验签（参数栏填签名）。","RSA-PSS + SHA-256 + MGF1，鹽長 32 位元組。PSS 是機率性簽章（每次簽章結果不同），比 RSA PKCS#1 v1.5 更安全，是新系統的推薦選擇。加密＝私鑰簽章；解密＝公鑰驗簽（參數欄填簽章）。","RSA-PSS + SHA-256 + MGF1, salt length 32 bytes. PSS is a probabilistic signature (each signature differs) and is more secure than RSA PKCS#1 v1.5 — the recommended choice for new systems. Encrypt = sign with the private key; Decrypt = verify with the public key (put the signature in the parameter field).","RSA-PSS + SHA-256 + MGF1、ソルト長 32 バイト。PSS は確率的署名で（署名結果は毎回異なる）、RSA PKCS#1 v1.5 より安全であり、新規システムでは推奨されます。暗号化＝秘密鍵で署名、復号＝公開鍵で検証（署名はパラメータ欄に入力）。","RSA-PSS + SHA-256 + MGF1, 솔트 길이 32바이트. PSS는 확률적 서명이며(매번 결과가 다름) RSA PKCS#1 v1.5보다 안전해 새 시스템에 권장됩니다. 암호화＝개인키 서명, 복호화＝공개키 검증(서명은 파라미터 칸에 입력).","RSA-PSS + SHA-256 + MGF1, sel de 32 octets. PSS est une signature probabiliste (chaque signature diffère), plus sûre que RSA PKCS#1 v1.5 — recommandée pour les nouveaux systèmes. Chiffrer = signer avec la clé privée ; Déchiffrer = vérifier avec la clé publique (signature dans le champ de paramètre).","RSA-PSS + SHA-256 + MGF1, Salz 32 Bytes. PSS ist eine probabilistische Signatur (jede Signatur unterscheidet sich) und sicherer als RSA PKCS#1 v1.5 — empfohlen für neue Systeme. Verschlüsseln = mit privatem Schlüssel signieren; Entschlüsseln = mit öffentlichem Schlüssel prüfen (Signatur ins Parameterfeld).","RSA-PSS + SHA-256 + MGF1, длина соли 32 байта. PSS — вероятностная подпись (каждый раз разная), безопаснее RSA PKCS#1 v1.5, рекомендуется для новых систем. Шифрование = подпись закрытым ключом; расшифрование = проверка открытым (подпись — в поле параметров)."],
    "ecdsa-p256": ["加密 = 私钥签名；解密 = 公钥验签，需在参数栏填签名。","加密 = 私鑰簽章；解密 = 公鑰驗簽，需在參數欄填簽章。","Encrypt = sign with the private key; Decrypt = verify with the public key — enter the signature in the parameter field.","暗号化 = 秘密鍵で署名；復号 = 公開鍵で検証。署名はパラメータ欄に入力します。","암호화 = 개인키 서명; 복호화 = 공개키 검증. 서명은 파라미터 칸에 입력합니다.","Chiffrer = signer avec la clé privée ; Déchiffrer = vérifier avec la clé publique — la signature va dans le champ de paramètre.","Verschlüsseln = mit privatem Schlüssel signieren; Entschlüsseln = mit öffentlichem Schlüssel prüfen — Signatur ins Parameterfeld.","Шифрование = подпись закрытым ключом; расшифрование = проверка открытым ключом, подпись указывается в поле параметров."],
    "ecdsa-p384": ["同上，使用 P-384 曲线。","同上，使用 P-384 曲線。","Same as above, using the P-384 curve.","同上、P-384 曲線を使用します。","위와 동일하며 P-384 곡선을 사용합니다.","Identique, mais avec la courbe P-384.","Wie oben, jedoch mit der Kurve P-384.","То же самое, но с кривой P-384."],
    "ed25519": ["加密 = 私钥签名；解密 = 公钥验签。需要浏览器支持 Ed25519。","加密 = 私鑰簽章；解密 = 公鑰驗簽。需要瀏覽器支援 Ed25519。","Encrypt = sign with the private key; Decrypt = verify with the public key. Requires browser support for Ed25519.","暗号化 = 秘密鍵で署名；復号 = 公開鍵で検証。ブラウザが Ed25519 に対応している必要があります。","암호화 = 개인키 서명; 복호화 = 공개키 검증. 브라우저가 Ed25519를 지원해야 합니다.","Chiffrer = signer avec la clé privée ; Déchiffrer = vérifier avec la clé publique. Nécessite la prise en charge d'Ed25519 par le navigateur.","Verschlüsseln = mit privatem Schlüssel signieren; Entschlüsseln = mit öffentlichem Schlüssel prüfen. Erfordert Browser-Unterstützung für Ed25519.","Шифрование = подпись закрытым ключом; расшифрование = проверка открытым. Требуется поддержка Ed25519 в браузере."],
    "ecdh-p256": ["加密与解密同一操作：协商出 32 字节共享密钥。","加密與解密同一操作：協商出 32 位元組共享金鑰。","Encryption and