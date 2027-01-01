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

/* i18n_algo_uov.js —— UOV（多变量二次型签名）条目说明的多语言翻译
 *
 * 顺序为 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 * 专有名词不翻：UOV / GF(256) / SHAKE256 / AES128-CTR / vinegar / oil / KAT / pqov
 *   一律保持原样——翻了用户就跟官方参考实现和论文对不上号。
 * 校验：testscript/t_i18n_algo.js 会逐条比对本表的 zh-CN 与运行期 ALGOS[i].info，
 *   算法说明改动而译文没跟上时直接报「原文漂移」。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    'uov-keygen': [
      '生成 UOV 参数集 uov-Ip 的密钥对：GF(256) 上 n = 119 = v(74) + o(45)，公钥 321,300 字节、私钥 278,087 字节。流程：sk_seed 经 SHAKE256 展开出 pk_seed 与线性变换 O，pk_seed 用 AES128-CTR 生成 P1（vinegar-vinegar）与 P2（vinegar-oil），再由 O 算出 P3（oil-oil）与私钥的 S。已与官方 C 参考实现 pqov 的 5 组 KAT 逐字节一致。⚠ 公钥体积过大无法在网页内传递，本条目以 32 字节 sk_seed 作为密钥句柄，输出 pk / sk 的 SHA-256 供核对。',
      '產生 UOV 參數數集 uov-Ip 的金鑰對：GF(256) 上 n = 119 = v(74) + o(45)，公開金鑰 321,300 位元組、私密金鑰 278,087 位元組。流程：sk_seed 經 SHAKE256 展開出 pk_seed 與線性变換 O，pk_seed 用 AES128-CTR 產生 P1（vinegar-vinegar）與 P2（vinegar-oil），再由 O 算出 P3（oil-oil）與私密金鑰的 S。已與官方 C 參數考實作 pqov 的 5 組 KAT 逐位元組一致。⚠ 公開金鑰體积過大無法在網頁內傳遞，本条目以 32 位元組 sk_seed 作為金鑰控制代碼，輸出 pk / sk 的 SHA-256 供核對。',
      'Generates a keypair for parameter set uov-Ip: over GF(256) with n = 119 = v(74) + o(45), public key 321,300 bytes, secret key 278,087 bytes. Flow: sk_seed is expanded by SHAKE256 into pk_seed and the linear map O; pk_seed drives AES128-CTR to produce P1 (vinegar-vinegar) and P2 (vinegar-oil), then P3 (oil-oil) and the secret S are derived from O. Byte-for-byte identical to 5 official KAT cases from the reference C implementation pqov. ⚠ The public key is too large to pass around inside a web page, so this entry uses the 32-byte sk_seed as the key handle and prints the SHA-256 of pk / sk for cross-checking.',
      'uov-Ip の鍵ペアを生成：GF(256) 上 n = 119 = v(74) + o(45)、公開鍵 321,300 バイト、秘密鍵 278,087 バイト。流れ：sk_seed を SHAKE256 で展開して pk_seed と線形変換 O を得る → pk_seed から AES128-CTR で P1（vinegar-vinegar）と P2（vinegar-oil）を生成 → O から P3（oil-oil）と秘密鍵の S を算出。公式 C 実装 pqov の 5 組の KAT とバイト単位で一致。⚠ 公開鍵が大きすぎてウェブ内で受け渡しできないため、本項目は 32 バイトの sk_seed を鍵ハンドルとし、pk / sk の SHA-256 を出力して照合に供する。',
      'uov-Ip 키 쌍 생성: GF(256) 상에서 n = 119 = v(74) + o(45), 공개키 321,300바이트, 개인키 278,087바이트. 흐름: sk_seed를 SHAKE256으로 전개해 pk_seed와 선형 변환 O를 얻음 → pk_seed에서 AES128-CTR로 P1(vinegar-vinegar)과 P2(vinegar-oil) 생성 → O에서 P3(oil-oil)와 개인키의 S 산출. 공식 C 구현 pqov의 5건 KAT와 바이트 단위로 일치. ⚠ 공개키가 너무 커서 웹 안에서 전달할 수 없으므로, 본 항목은 32바이트 sk_seed를 키 핸들로 쓰고 pk / sk의 SHA-256을 출력해 대조에 사용합니다.',
      'Génère une paire de clés pour le jeu de paramètres uov-Ip : sur GF(256), n = 119 = v(74) + o(45), clé publique 321 300 octets, clé secrète 278 087 octets. Déroulé : sk_seed est étendu par SHAKE256 en pk_seed et en application linéaire O ; pk_seed alimente AES128-CTR pour produire P1 (vinegar-vinegar) et P2 (vinegar-oil), puis P3 (oil-oil) et le S secret sont dérivés de O. Identique octet par octet à 5 cas KAT officiels de l’implémentation C de référence pqov. ⚠ La clé publique est trop volumineuse pour circuler dans une page web : cette entrée utilise le sk_seed de 32 octets comme porte-clés et affiche le SHA-256 de pk / sk pour vérification.',
      'Erzeugt ein Schlüsselpaar für den Parametersatz uov-Ip: über GF(256) mit n = 119 = v(74) + o(45), öffentlicher Schlüssel 321.300 Byte, geheimer Schlüssel 278.087 Byte. Ablauf: sk_seed wird per SHAKE256 zu pk_seed und der linearen Abbildung O expandiert; pk_seed speist AES128-CTR zur Erzeugung von P1 (vinegar-vinegar) und P2 (vinegar-oil), dann werden P3 (oil-oil) und das geheime S aus O abgeleitet. Byte für Byte identisch mit 5 offiziellen KAT-Fällen der C-Referenzimplementierung pqov. ⚠ Der öffentliche Schlüssel ist zu groß, um in einer Webseite weitergereicht zu werden; dieser Eintrag nutzt daher den 32-Byte-sk_seed als Schlüssel-Handle und gibt den SHA-256 von pk / sk zum Abgleich aus.',
      'Генерирует пару ключей для набора параметров uov-Ip: над GF(256) при n = 119 = v(74) + o(45), открытый ключ 321 300 байт, секретный ключ 278 087 байт. Порядок: sk_seed раскрывается через SHAKE256 в pk_seed и линейное преобразование O; pk_seed питает AES128-CTR для получения P1 (vinegar-vinegar) и P2 (vinegar-oil), затем из O выводятся P3 (oil-oil) и секретное S. Побайтово совпадает с 5 официальными наборами KAT эталонной реализации на C pqov. ⚠ Открытый ключ слишком велик для передачи внутри веб-страницы, поэтому этот пункт использует 32-байтовый sk_seed как дескриптор ключа и выводит SHA-256 pk / sk для сверки.'
    ],
    'uov-sign': [
      '对消息做 UOV 签名，输出 135 字节 = w(119) ‖ salt(16)。流程：随机 16 字节 salt → y = SHAKE256(消息‖salt) → 逐次取 vinegar = SHAKE256(消息‖salt‖sk_seed‖ctr)（ctr = 0…255）→ 由私钥的 S 构造 oil 上的 45×45 线性系统 → GF(256) 高斯消元 + 回代求出 oil 值 → 经线性变换 O 得到 w。系统奇异则换下一个 ctr（最多 256 次）。已与官方 C 参考实现 pqov 的 5 组 KAT 逐字节一致。',
      '對訊息做 UOV 簽名，輸出 135 位元組 = w(119) ‖ salt(16)。流程：隨机 16 位元組 salt → y = SHAKE256(訊息‖salt) → 逐次取 vinegar = SHAKE256(訊息‖salt‖sk_seed‖ctr)（ctr = 0…255）→ 由私密金鑰的 S 構造造 oil 上的 45×45 線性系統 → GF(256) 高斯消元 + 回代求出 oil 值 → 經線性变換 O 得到 w。系統奇異則換下一個 ctr（最多 256 次）。已與官方 C 參數考實作 pqov 的 5 組 KAT 逐位元組一致。',
      'Signs a message with UOV, output 135 bytes = w(119) ‖ salt(16). Flow: random 16-byte salt → y = SHAKE256(message‖salt) → take vinegar = SHAKE256(message‖salt‖sk_seed‖ctr) in turn (ctr = 0…255) → build the 45×45 linear system over the oil variables from the secret S → GF(256) Gaussian elimination plus back-substitution yields the oil values → the linear map O turns them into w. If the system is singular, move on to the next ctr (at most 256 attempts). Byte-for-byte identical to 5 official KAT cases from the reference C implementation pqov.',
      'メッセージに UOV 署名する。出力 135 バイト = w(119) ‖ salt(16)。流れ：16 バイトの salt を乱数で選ぶ → y = SHAKE256(メッセージ‖salt) → vinegar = SHAKE256(メッセージ‖salt‖sk_seed‖ctr) を順に試す（ctr = 0…255）→ 秘密鍵の S から oil 変数上の 45×45 線形系を構成 → GF(256) のガウス消去と後退代入で oil 値を求める → 線形変換 O で w を得る。系が特異なら次の ctr へ（最大 256 回）。公式 C 実装 pqov の 5 組の KAT とバイト単位で一致。',
      '메시지에 UOV 서명, 출력 135바이트 = w(119) ‖ salt(16). 흐름: 16바이트 salt를 난수로 선택 → y = SHAKE256(메시지‖salt) → vinegar = SHAKE256(메시지‖salt‖sk_seed‖ctr)를 차례로 시도(ctr = 0…255) → 개인키의 S로 oil 변수 위의 45×45 선형계 구성 → GF(256) 가우스 소거와 후방 대입으로 oil 값 산출 → 선형 변환 O로 w 획득. 계가 특이하면 다음 ctr로(최대 256회). 공식 C 구현 pqov의 5건 KAT와 바이트 단위로 일치.',
      'Signe un message avec UOV, sortie de 135 octets = w(119) ‖ salt(16). Déroulé : sel aléatoire de 16 octets → y = SHAKE256(message‖salt) → vinegar = SHAKE256(message‖salt‖sk_seed‖ctr) pris successivement (ctr = 0…255) → construction du système linéaire 45×45 sur les variables oil à partir du S secret → élimination gaussienne en GF(256) puis substitution arrière donnent les valeurs oil → la transformation linéaire O produit w. Si le système est singulier, on passe au ctr suivant (256 tentatives au plus). Identique octet par octet à 5 cas KAT officiels de l’implémentation C de référence pqov.',
      'Signiert eine Nachricht mit UOV, Ausgabe 135 Byte = w(119) ‖ salt(16). Ablauf: zufälliges 16-Byte-Salt → y = SHAKE256(Nachricht‖salt) → nacheinander vinegar = SHAKE256(Nachricht‖salt‖sk_seed‖ctr) (ctr = 0…255) → aus dem geheimen S das 45×45-Linearsystem über den Oil-Variablen aufbauen → GF(256)-Gauß-Elimination plus Rückwärtssubstitution liefert die Oil-Werte → die lineare Abbildung O ergibt w. Ist das System singulär, wird der nächste ctr probiert (höchstens 256 Versuche). Byte für Byte identisch mit 5 offiziellen KAT-Fällen der C-Referenzimplementierung pqov.',
      'Подписывает сообщение схемой UOV, выход 135 байт = w(119) ‖ salt(16). Порядок: случайная 16-байтовая соль → y = SHAKE256(сообщение‖salt) → по очереди берётся vinegar = SHAKE256(сообщение‖salt‖sk_seed‖ctr) (ctr = 0…255) → из секретного S строится линейная система 45×45 над oil-переменными → исключение Гаусса в GF(256) плюс обратная подстановка дают значения oil → линейное преобразование O даёт w. Если система вырождена, берётся следующий ctr (не более 256 попыток). Побайтово совпадает с 5 официальными наборами KAT эталонной реализации на C pqov.'
    ],
    'uov-verify': [
      '验证 UOV 签名。流程：取签名前 119 字节作为 w、后 16 字节作为 salt → 用公钥的 7140 个上三角项求值二次型 P(w)（GF(256)，纯二次无常数项与一次项）→ 与 SHAKE256(消息‖salt) 的前 45 字节逐字节比较。已过官方 C 参考实现 pqov 的 5 组 KAT，并验证改消息 / 改 vinegar / 改 oil / 改 salt 四种篡改全部被拒绝。',
      '驗證 UOV 簽名。流程：取簽名前 119 位元組作為 w、後 16 位元組作為 salt → 用公開金鑰的 7140 個上三角項求值二次型 P(w)（GF(256)，純二次無常數項與一次項）→ 與 SHAKE256(訊息‖salt) 的前 45 位元組逐位元組比較。已過官方 C 參數考實作 pqov 的 5 組 KAT，並驗證改訊息 / 改 vinegar / 改 oil / 改 salt 四種竄改全部被拒絕。',
      'Verifies a UOV signature. Flow: take the first 119 bytes of the signature as w and the last 16 bytes as salt → evaluate the quadratic map P(w) using the 7,140 upper-triangular terms of the public key (over GF(256); purely quadratic, no constant or linear terms) → compare byte for byte with the first 45 bytes of SHAKE256(message‖salt). Passed 5 official KAT cases from the reference C implementation pqov, and all four tamperings — modified message, modified vinegar, modified oil and modified salt — are rejected.',
      'UOV 署名を検証する。流れ：署名の先頭 119 バイトを w、末尾 16 バイトを salt とする → 公開鍵の上三角 7140 項で二次形式 P(w) を評価（GF(256)、純二次で定数項・一次項なし）→ SHAKE256(メッセージ‖salt) の先頭 45 バイトとバイト単位で比較する。公式 C 実装 pqov の 5 組の KAT を合格し、メッセージ改変 / vinegar 改変 / oil 改変 / salt 改変の 4 種の改ざんがすべて拒否されることも確認済み。',
      'UOV 서명을 검증. 흐름: 서명 앞 119바이트를 w, 뒤 16바이트를 salt로 사용 → 공개키의 상삼각 7140항으로 이차형식 P(w) 평가(GF(256), 순수 이차로 상수항·일차항 없음) → SHAKE256(메시지‖salt)의 앞 45바이트와 바이트 단위 비교. 공식 C 구현 pqov의 5건 KAT를 통과했고, 메시지 변경 / vinegar 변경 / oil 변경 / salt 변경 네 가지 변조가 모두 거부됨을 확인했습니다.',
      'Vérifie une signature UOV. Déroulé : les 119 premiers octets de la signature sont w, les 16 derniers sont le salt → évaluation de la forme quadratique P(w) à l’aide des 7 140 termes triangulaires supérieurs de la clé publique (dans GF(256) ; purement quadratique, sans terme constant ni terme linéaire) → comparaison octet par octet avec les 45 premiers octets de SHAKE256(message‖salt). Validé sur 5 cas KAT officiels de l’implémentation C de référence pqov, et les quatre falsifications — message, vinegar, oil et salt modifiés — sont toutes rejetées.',
      'Verifiziert eine UOV-Signatur. Ablauf: die ersten 119 Byte der Signatur sind w, die letzten 16 Byte das Salt → Auswertung der quadratischen Abbildung P(w) mit den 7.140 oberen Dreieckstermen des öffentlichen Schlüssels (über GF(256); rein quadratisch, ohne konstante oder lineare Terme) → Byte-für-Byte-Vergleich mit den ersten 45 Byte von SHAKE256(Nachricht‖salt). Bestanden auf 5 offiziellen KAT-Fällen der C-Referenzimplementierung pqov; außerdem werden alle vier Verfälschungen — geänderte Nachricht, geändertes vinegar, geändertes oil, geändertes Salt — abgelehnt.',
      'Проверяет подпись UOV. Порядок: первые 119 байт подписи — это w, последние 16 байт — salt → вычисление квадратичной формы P(w) по 7 140 верхнетреугольным членам открытого ключа (над GF(256); чисто квадратичная, без константного и линейного членов) → побайтовое сравнение с первыми 45 байтами SHAKE256(сообщение‖salt). Пройдено на 5 официальных наборах KAT эталонной реализации на C pqov; кроме того, все четыре подмены — сообщения, vinegar, oil и salt — отвергаются.'
    ]
  };

  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
