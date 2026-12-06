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
/* i18n_algo_b206.js —— SM9 密钥交换条目说明（8 列增量表；越界时由 I18N.algoInfo 回退英文） */
(function () {
  'use strict';
  var INFO = {
    'sm9-keyxchg': [
      'SM9 标识密码密钥交换协议，GM/T 0044.3-2016【第 3 部分】（0044.4 是密钥封装/公钥加密，勿混）。A 用对方标识与自身加密私钥经两次/可选三次传递商定会话密钥。hid = 0x02（交换专用；加密用 0x03）。官方向量：SM9-misc sm9-key-ex.txt 与 GmSSL 3 sm9_exch.c，IDA="Alice"、IDB="Bob"，Q_A/Q_B、R_A/R_B、g1/g2/g3、SK_A/SK_B 逐字节对拍通过。可选确认码按标准公式（SM3）计算，S_B/S_1/S_A/S_2 与官方 KAT 逐字节一致。',
      'SM9 標識密碼金鑰交換協定，GM/T 0044.3-2016【第 3 部分】（0044.4 是金鑰封裝/公鑰加密）。hid = 0x02（交換專用）。官方向量：SM9-misc sm9-key-ex.txt 與 GmSSL 3 sm9_exch.c，逐位元組對拍通過。可選確認碼按標準公式（SM3）計算，與官方 KAT 逐位元組一致。',
      'SM9 identity-based key exchange, GM/T 0044.3-2016 Part 3 (Part 4 is KEM/public-key encryption). Two or optional three passes; hid = 0x02 for exchange (0x03 for encryption). Official vectors: SM9-misc sm9-key-ex.txt and GmSSL 3 sm9_exch.c, IDA="Alice", IDB="Bob"; Q_A/Q_B, R_A/R_B, g1/g2/g3 and SK_A/SK_B verified byte-for-byte. Optional confirmation codes follow the standard SM3 formula; S_B / S_1 / S_A / S_2 match the official KAT byte-for-byte.',
      'SM9 識別ベース鍵交換プロトコル、GM/T 0044.3-2016 第 3 部（第 4 部は KEM/公開鍵暗号）。hid = 0x02（交換専用）。公式ベクトル：SM9-misc sm9-key-ex.txt と GmSSL 3 sm9_exch.c を逐バイト照合。任意確認コードは標準 SM3 式で算出し、公式 KAT と逐バイト一致。',
      'SM9 식별자 기반 키 교환, GM/T 0044.3-2016 제3부(제4부는 KEM/공개키 암호). hid = 0x02(교환 전용). 공식 벡터: SM9-misc sm9-key-ex.txt 및 GmSSL 3 sm9_exch.c 바이트 단위 대조. 선택적 확인 코드는 표준 SM3 식으로 계산하며 공식 KAT 와 바이트 단위 일치.',
      'Échange de clés SM9 basé sur l’identité, GM/T 0044.3-2016 partie 3 (la partie 4 est KEM/chiffrement à clé publique). hid = 0x02 pour l’échange. Vecteurs officiels : SM9-misc sm9-key-ex.txt et GmSSL 3 sm9_exch.c, vérifiés octet par octet. Les codes de confirmation optionnels suivent la formule SM3 standard ; S_B / S_1 / S_A / S_2 correspondent octet par octet au KAT officiel.',
      'SM9 identitätsbasierter Schlüsselaustausch, GM/T 0044.3-2016 Teil 3 (Teil 4 ist KEM/Public-Key-Verschlüsselung). hid = 0x02 für Austausch. Offizielle Vektoren: SM9-misc sm9-key-ex.txt und GmSSL 3 sm9_exch.c, bytegleich geprüft. Optionale Bestätigungscodes nach SM3-Standardformel; S_B / S_1 / S_A / S_2 stimmen bytegleich mit dem offiziellen KAT überein.',
      'SM9 протокол обмена ключами на основе идентификатора, GM/T 0044.3-2016 часть 3 (часть 4 — KEM/шифрование с открытым ключом). hid = 0x02 для обмена. Официальные векторы: SM9-misc sm9-key-ex.txt и GmSSL 3 sm9_exch.c, побайтово сверены. Необязательные коды подтверждения по стандартной формуле SM3; S_B / S_1 / S_A / S_2 побайтово совпадают с официальным KAT.'
    ]
  };
  if (typeof window !== 'undefined' && window.I18N && window.I18N.merge) window.I18N.merge(INFO);
  else if (typeof globalThis !== 'undefined') { globalThis.__I18N_B206 = INFO; }
})();
