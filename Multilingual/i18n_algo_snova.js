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

/* i18n_algo_snova.js —— SNOVA（非满秩 UOV 变体）条目说明的多语言翻译
 *
 * 顺序为 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 * 专有名词不翻：SNOVA / GF(16) / SHAKE256 / AES-128-CTR / vinegar / oil /
 *   whip / num_sign / KAT 一律保持原样 —— 翻了就跟官方参考实现对不上号。
 * zh-CN 由 _gen_i18n_snova.js 从 crypto_snova_algo.js 的 info 字段原样提取，
 *   不做手抄（手抄必然产生「原文漂移」，t_i18n_algo.js 会 FAIL）。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    'snova-keygen': [
      '生成 SNOVA 参数集 SNOVA_I_S_AES 的密钥对：GF(16) 上 v=27、o=5、n=32、l=4、r=4、m1=5、alpha=24，公钥 1016 字节、私钥 96 字节、签名 272 字节。流程：种子前 16 字节作 AES-128-CTR 的密钥生成 P11/P12/P21 三个分块，后 32 字节经 SHAKE256 生成私钥 T12；P22 = T12·F12 + P21·T12；ABQ（A/B/q1/q2）对所有参数集固定，由常量串 SNOVA_ABQ 经 SHAKE256 派生。已与官方 C 参考实现（SNOVA-main, OPT=REF）实跑产出的 100 组 NIST KAT 逐字节一致。',
      '產生 SNOVA 參數集 SNOVA_I_S_AES 的金鑰對：GF(16) 上 v=27、o=5、n=32、l=4、r=4、m1=5、alpha=24，公開金鑰 1016 位元組、私密金鑰 96 位元組、簽名 272 位元組。流程：種子前 16 位元組作為 AES-128-CTR 的金鑰生成 P11/P12/P21 三個分塊，後 32 位元組經 SHAKE256 生成私密金鑰 T12；P22 = T12·F12 + P21·T12；ABQ（A/B/q1/q2）對所有參數集固定，由常數字串 SNOVA_ABQ 經 SHAKE256 衍生。已與官方 C 參考實作（SNOVA-main, OPT=REF）實跑產出的 100 組 NIST KAT 逐位元組一致。',
      'Generates a keypair for parameter set SNOVA_I_S_AES: over GF(16) with v=27, o=5, n=32, l=4, r=4, m1=5, alpha=24; public key 1016 bytes, secret key 96 bytes, signature 272 bytes. Flow: the first 16 bytes of the seed act as the AES-128-CTR key that generates the three blocks P11/P12/P21, while the following 32 bytes yield the secret T12 via SHAKE256; P22 = T12·F12 + P21·T12; ABQ (A/B/q1/q2) is fixed for every parameter set and derived from the constant string SNOVA_ABQ via SHAKE256. Byte-for-byte identical to 100 NIST KAT cases produced by the official C reference implementation (SNOVA-main, OPT=REF).',
      'SNOVA パラメータ集合 SNOVA_I_S_AES の鍵ペアを生成：GF(16) 上で v=27、o=5、n=32、l=4、r=4、m1=5、alpha=24、公開鍵 1016 バイト、秘密鍵 96 バイト、署名 272 バイト。流れ：種子の先頭 16 バイトを AES-128-CTR の鍵として P11/P12/P21 の 3 ブロックを生成し、続く 32 バイトから SHAKE256 で秘密の T12 を生成；P22 = T12·F12 + P21·T12；ABQ（A/B/q1/q2）は全パラメータ集合で固定され、定数文字列 SNOVA_ABQ から SHAKE256 で導出される。公式 C リファレンス実装（SNOVA-main, OPT=REF）を実走させた 100 件の NIST KAT とバイト単位で一致。',
      'SNOVA 파라미터 집합 SNOVA_I_S_AES의 키 쌍을 생성: GF(16) 상에서 v=27, o=5, n=32, l=4, r=4, m1=5, alpha=24, 공개키 1016바이트, 개인키 96바이트, 서명 272바이트. 흐름: 시드 앞 16바이트를 AES-128-CTR 키로 삼아 P11/P12/P21 세 블록을 생성하고, 뒤 32바이트에서 SHAKE256으로 개인키 T12를 생성; P22 = T12·F12 + P21·T12; ABQ(A/B/q1/q2)는 모든 파라미터 집합에서 고정되며 상수 문자열 SNOVA_ABQ에서 SHAKE256으로 유도됨. 공식 C 참조 구현(SNOVA-main, OPT=REF)을 실주행해 얻은 100건의 NIST KAT와 바이트 단위로 일치.',
      'Génère une paire de clés pour le jeu de paramètres SNOVA_I_S_AES : sur GF(16) avec v=27, o=5, n=32, l=4, r=4, m1=5, alpha=24 ; clé publique 1016 octets, clé secrète 96 octets, signature 272 octets. Déroulé : les 16 premiers octets de la graine servent de clé AES-128-CTR qui génère les trois blocs P11/P12/P21, tandis que les 32 octets suivants produisent le secret T12 via SHAKE256 ; P22 = T12·F12 + P21·T12 ; ABQ (A/B/q1/q2) est fixe pour tous les jeux de paramètres et dérivé de la chaîne constante SNOVA_ABQ via SHAKE256. Identique octet par octet à 100 cas KAT NIST produits par l’implémentation de référence officielle en C (SNOVA-main, OPT=REF).',
      'Erzeugt ein Schlüsselpaar für den Parametersatz SNOVA_I_S_AES: über GF(16) mit v=27, o=5, n=32, l=4, r=4, m1=5, alpha=24; öffentlicher Schlüssel 1016 Byte, geheimer Schlüssel 96 Byte, Signatur 272 Byte. Ablauf: die ersten 16 Byte des Seeds dienen als AES-128-CTR-Schlüssel, der die drei Blöcke P11/P12/P21 erzeugt, während die folgenden 32 Byte über SHAKE256 das Geheimnis T12 liefern; P22 = T12·F12 + P21·T12; ABQ (A/B/q1/q2) ist für alle Parametersätze fest und wird über SHAKE256 aus der Konstanten-Zeichenkette SNOVA_ABQ abgeleitet. Byte für Byte identisch mit 100 NIST-KAT-Fällen der offiziellen C-Referenzimplementierung (SNOVA-main, OPT=REF).',
      'Генерирует пару ключей для набора параметров SNOVA_I_S_AES: над GF(16) при v=27, o=5, n=32, l=4, r=4, m1=5, alpha=24; открытый ключ 1016 байт, секретный ключ 96 байт, подпись 272 байта. Порядок: первые 16 байт семени служат ключом AES-128-CTR, порождающим три блока P11/P12/P21, а следующие 32 байта через SHAKE256 дают секрет T12; P22 = T12·F12 + P21·T12; ABQ (A/B/q1/q2) фиксирована для всех наборов параметров и выводится из константной строки SNOVA_ABQ через SHAKE256. Побайтово совпадает со 100 наборами NIST KAT, полученными официальной эталонной реализацией на C (SNOVA-main, OPT=REF).'
    ],
    'snova-sign': [
      '对消息做 SNOVA 签名，输出 272 字节 = 压缩签名体(256) ‖ salt(16)。流程：digest = SHAKE256(消息, 64 字节) → 由 sk_seed‖digest‖salt‖num_sign 经 SHAKE256 生成 vinegar（v·l·r = 432 个 GF(16)）→ 用 S 的幂把 vinegar 「whip」展开 → 经 P11 求二次型 Fvv → 用固定的 A/B/q1/q2 线性组合 → 对 oil 部分解 o·l·r = 80 阶的 GF(16) 线性系统（奇异则换下一个 num_sign）→ 再用 T12 回代。已与官方 C 参考实现的 100 组 NIST KAT 逐字节一致。',
      '對訊息做 SNOVA 簽名，輸出 272 位元組 = 壓縮簽名體(256) ‖ salt(16)。流程：digest = SHAKE256(訊息, 64 位元組) → 由 sk_seed‖digest‖salt‖num_sign 經 SHAKE256 生成 vinegar（v·l·r = 432 個 GF(16)）→ 用 S 的冪把 vinegar「whip」展開 → 經 P11 求二次型 Fvv → 用固定的 A/B/q1/q2 線性組合 → 對 oil 部分解 o·l·r = 80 階的 GF(16) 線性系統（奇異則換下一個 num_sign）→ 再用 T12 回代。已與官方 C 參考實作的 100 組 NIST KAT 逐位元組一致。',
      'Signs a message with SNOVA, producing 272 bytes = compressed signature body(256) ‖ salt(16). Flow: digest = SHAKE256(message, 64 bytes) → sk_seed‖digest‖salt‖num_sign is fed through SHAKE256 to produce the vinegar values (v·l·r = 432 elements of GF(16)) → the vinegar is "whipped" out by the powers of S → the quadratic form Fvv is computed via P11 → combined linearly with the fixed A/B/q1/q2 → an o·l·r = 80 linear system over GF(16) is solved for the oil part (if singular, the next num_sign is tried) → finally T12 is substituted back. Byte-for-byte identical to 100 NIST KAT cases from the official C reference implementation.',
      'メッセージに SNOVA 署名を行い、272 バイト = 圧縮署名本体(256) ‖ salt(16) を出力。流れ：digest = SHAKE256(メッセージ, 64 バイト) → sk_seed‖digest‖salt‖num_sign から SHAKE256 で vinegar（v·l·r = 432 個の GF(16)）を生成 → S の冪で vinegar を「whip」展開 → P11 で二次形式 Fvv を算出 → 固定の A/B/q1/q2 で線形結合 → oil 部分について o·l·r = 80 次元の GF(16) 線形システムを解く（特異なら次の num_sign に進む）→ 最後に T12 を代入。公式 C リファレンス実装の 100 件の NIST KAT とバイト単位で一致。',
      '메시지에 SNOVA 서명을 수행하고 272바이트 = 압축 서명 본문(256) ‖ salt(16)을 출력. 흐름: digest = SHAKE256(메시지, 64바이트) → sk_seed‖digest‖salt‖num_sign을 SHAKE256에 통과시켜 vinegar(v·l·r = 432개의 GF(16)) 생성 → S의 거듭제곱으로 vinegar를 「whip」 전개 → P11로 이차 형식 Fvv 산출 → 고정된 A/B/q1/q2로 선형 결합 → oil 부분에 대해 o·l·r = 80차 GF(16) 선형 시스템을 풀이(특이하면 다음 num_sign으로) → 마지막에 T12를 대입. 공식 C 참조 구현의 100건 NIST KAT와 바이트 단위로 일치.',
      'Signe un message avec SNOVA et produit 272 octets = corps de signature compressé(256) ‖ salt(16). Déroulé : digest = SHAKE256(message, 64 octets) → sk_seed‖digest‖salt‖num_sign passe par SHAKE256 pour produire les valeurs vinegar (v·l·r = 432 éléments de GF(16)) → le vinegar est « fouetté » par les puissances de S → la forme quadratique Fvv est calculée via P11 → combinée linéairement avec les A/B/q1/q2 fixes → un système linéaire o·l·r = 80 sur GF(16) est résolu pour la partie oil (s’il est singulier, on passe au num_sign suivant) → enfin T12 est substitué en retour. Identique octet par octet à 100 cas KAT NIST de l’implémentation de référence officielle en C.',
      'Signiert eine Nachricht mit SNOVA und erzeugt 272 Byte = komprimierter Signaturkörper(256) ‖ salt(16). Ablauf: digest = SHAKE256(Nachricht, 64 Byte) → aus sk_seed‖digest‖salt‖num_sign werden über SHAKE256 die Vinegar-Werte erzeugt (v·l·r = 432 Elemente von GF(16)) → das Vinegar wird durch die Potenzen von S „aufgeschlagen“ → über P11 wird die quadratische Form Fvv berechnet → mit den festen A/B/q1/q2 linear kombiniert → für den Oil-Teil wird ein lineares System der Ordnung o·l·r = 80 über GF(16) gelöst (ist es singulär, wird der nächste num_sign probiert) → zum Schluss wird T12 rückwärts eingesetzt. Byte für Byte identisch mit 100 NIST-KAT-Fällen der offiziellen C-Referenzimplementierung.',
      'Подписывает сообщение схемой SNOVA, выдавая 272 байта = сжатое тело подписи(256) ‖ salt(16). Порядок: digest = SHAKE256(сообщение, 64 байта) → из sk_seed‖digest‖salt‖num_sign через SHAKE256 получаются значения vinegar (v·l·r = 432 элемента GF(16)) → vinegar «взбивается» степенями S → через P11 вычисляется квадратичная форма Fvv → затем линейная комбинация с фиксированными A/B/q1/q2 → для oil-части решается линейная система порядка o·l·r = 80 над GF(16) (если она вырождена, берётся следующий num_sign) → в конце подставляется T12. Побайтово совпадает со 100 наборами NIST KAT официальной эталонной реализации на C.'
    ],
    'snova-verify': [
      '验证 SNOVA 签名。流程：把 512 个 GF(16) 从签名体解出 → 用 S 的幂 whip 成 l·n·l·r → 与公钥的 P（m1·n·n·l²）求二次型 → 经固定 ABQ 线性组合出 o·l·r = 80 个 GF(16) → 与 SHAKE256(pk_hash‖digest‖salt) 展开的 80 个 GF(16) 逐项比较。已过官方 C 参考实现的 100 组 KAT，并验证改消息 / 改签名体 / 改 salt / 换公钥 / 全零签名五种情形全部被拒绝。',
      '驗證 SNOVA 簽名。流程：把 512 個 GF(16) 從簽名體解出 → 用 S 的冪 whip 成 l·n·l·r → 與公開金鑰的 P（m1·n·n·l²）求二次型 → 經固定 ABQ 線性組合出 o·l·r = 80 個 GF(16) → 與 SHAKE256(pk_hash‖digest‖salt) 展開的 80 個 GF(16) 逐項比較。已過官方 C 參考實作的 100 組 KAT，並驗證改訊息 / 改簽名體 / 改 salt / 換公開金鑰 / 全零簽名五種情形全部被拒絕。',
      'Verifies a SNOVA signature. Flow: unpack the 512 elements of GF(16) from the signature body → whip them into l·n·l·r using the powers of S → form the quadratic form against P from the public key (m1·n·n·l²) → combine linearly with the fixed ABQ into o·l·r = 80 elements of GF(16) → compare them entry by entry with the 80 elements of GF(16) expanded from SHAKE256(pk_hash‖digest‖salt). Passes the 100 KAT cases of the official C reference implementation, and rejects all five tamperings: modified message, modified signature body, modified salt, swapped public key, all-zero signature.',
      'SNOVA 署名を検証。流れ：署名本体から 512 個の GF(16) を取り出す → S の冪で l·n·l·r に whip → 公開鍵の P（m1·n·n·l²）と二次形式を計算 → 固定 ABQ で線形結合して o·l·r = 80 個の GF(16) を得る → SHAKE256(pk_hash‖digest‖salt) から展開した 80 個の GF(16) と項目ごとに比較。公式 C リファレンス実装の 100 件の KAT を通過し、メッセージ改変・署名本体改変・salt 改変・公開鍵差し替え・全ゼロ署名の 5 種すべてを拒否。',
      'SNOVA 서명을 검증. 흐름: 서명 본문에서 512개의 GF(16)을 추출 → S의 거듭제곱으로 l·n·l·r 형태로 whip → 공개키의 P(m1·n·n·l²)와 이차 형식 계산 → 고정 ABQ로 선형 결합해 o·l·r = 80개의 GF(16) 산출 → SHAKE256(pk_hash‖digest‖salt)에서 전개한 80개의 GF(16)과 항목별로 비교. 공식 C 참조 구현의 100건 KAT를 통과하며, 메시지 변경·서명 본문 변경·salt 변경·공개키 교체·전부 0인 서명 다섯 가지를 모두 거부.',
      'Vérifie une signature SNOVA. Déroulé : extraire les 512 éléments de GF(16) du corps de signature → les « fouetter » en l·n·l·r à l’aide des puissances de S → calculer la forme quadratique avec P de la clé publique (m1·n·n·l²) → combiner linéairement avec les ABQ fixes pour obtenir o·l·r = 80 éléments de GF(16) → les comparer un par un aux 80 éléments de GF(16) étendus depuis SHAKE256(pk_hash‖digest‖salt). Passe les 100 cas KAT de l’implémentation de référence officielle en C et rejette les cinq altérations : message modifié, corps de signature modifié, salt modifié, clé publique remplacée, signature entièrement nulle.',
      'Verifiziert eine SNOVA-Signatur. Ablauf: die 512 Elemente von GF(16) werden aus dem Signaturkörper entpackt → mit den Potenzen von S zu l·n·l·r aufgeschlagen → mit P aus dem öffentlichen Schlüssel (m1·n·n·l²) wird die quadratische Form gebildet → über die festen ABQ linear zu o·l·r = 80 Elementen von GF(16) kombiniert → diese werden Element für Element mit den 80 Elementen von GF(16) verglichen, die aus SHAKE256(pk_hash‖digest‖salt) expandiert wurden. Besteht die 100 KAT-Fälle der offiziellen C-Referenzimplementierung und weist alle fünf Verfälschungen ab: geänderte Nachricht, geänderter Signaturkörper, geändertes salt, ausgetauschter öffentlicher Schlüssel, vollständig aus Nullen bestehende Signatur.',
      'Проверяет подпись SNOVA. Порядок: из тела подписи извлекаются 512 элементов GF(16) → они «взбиваются» степенями S в l·n·l·r → строится квадратичная форма с P из открытого ключа (m1·n·n·l²) → фиксированные ABQ дают линейную комбинацию из o·l·r = 80 элементов GF(16) → они сравниваются поэлементно с 80 элементами GF(16), развёрнутыми из SHAKE256(pk_hash‖digest‖salt). Проходит 100 наборов KAT официальной эталонной реализации на C и отвергает все пять подмен: изменённое сообщение, изменённое тело подписи, изменённый salt, подменённый открытый ключ, полностью нулевая подпись.'
    ]
  };

  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
