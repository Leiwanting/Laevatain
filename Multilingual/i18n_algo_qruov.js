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

/* i18n_algo_qruov.js —— QR-UOV（商环 UOV）条目说明的多语言翻译
 *
 * 顺序为 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 * 专有名词不翻：QR-UOV / GF(127) / SHAKE256 / AES-128-CTR / vinegar / oil /
 *   perm / Sd / Pi1 / Pi2 / P3 / KAT 一律保持原样 —— 翻了就跟官方参考实现对不上号。
 * zh-CN 由脚本从 crypto_qruov_algo.js 的 info 字段原样提取，不做手抄
 *   （手抄必然产生「原文漂移」，t_i18n_algo.js 会 FAIL）。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    'qruov-keygen': [
      '生成 QR-UOV 参数集 qruov1q127L3v156m54 的密钥对：GF(127) 上 v=156、m=54、L=3，变量看成 F_q[X]/(X³−X−1) 上的 N=70 个块变量。流程：seed_sk 经 AES-128-CTR + 拒绝采样展成块矩阵 Sd（V×M = 52×18），seed_pk 展成 m=54 组（Pi1 对称块矩阵、Pi2 块矩阵），再由 P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2 算出 oil-oil 部分。公钥 24256 字节（16 字节 seed_pk + 位打包 P3），私钥 32 字节。已与官方 qruov/round2 ref 的 16 组 NIST KAT 逐字节一致。',
      '產生 QR-UOV 參數集 qruov1q127L3v156m54 的金鑰對：GF(127) 上 v=156、m=54、L=3，變數視為 F_q[X]/(X³−X−1) 上的 N=70 個區塊變數。流程：seed_sk 經 AES-128-CTR 加拒絕取樣展開成區塊矩陣 Sd（V×M = 52×18），seed_pk 展開成 m=54 組（Pi1 對稱區塊矩陣、Pi2 區塊矩陣），再由 P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2 算出 oil-oil 部分。公開金鑰 24256 位元組（16 位元組 seed_pk + 位元打包 P3），私密金鑰 32 位元組。已與官方 qruov/round2 ref 的 16 組 NIST KAT 逐位元組一致。',
      'Generates a keypair for QR-UOV parameter set qruov1q127L3v156m54: over GF(127) with v=156, m=54, L=3, the variables being viewed as N=70 block variables over F_q[X]/(X^3-X-1). Flow: seed_sk is expanded by AES-128-CTR plus rejection sampling into the block matrix Sd (V×M = 52×18); seed_pk is expanded into m=54 pairs (Pi1 a symmetric block matrix, Pi2 a block matrix); the oil-oil part then follows from P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2. Public key 24256 bytes (16-byte seed_pk plus bit-packed P3), secret key 32 bytes. Byte-for-byte identical to 16 NIST KAT cases of the official qruov/round2 ref.',
      'QR-UOV パラメータ集合 qruov1q127L3v156m54 の鍵ペアを生成：GF(127) 上で v=156、m=54、L=3、変数は F_q[X]/(X³−X−1) 上の N=70 個のブロック変数とみなす。流れ：seed_sk を AES-128-CTR と棄却サンプリングでブロック行列 Sd（V×M = 52×18）に展開し、seed_pk を m=54 組（Pi1 対称ブロック行列、Pi2 ブロック行列）に展開し、P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2 から oil-oil 部分を算出する。公開鍵 24256 バイト（16 バイトの seed_pk + ビット詰め P3）、秘密鍵 32 バイト。公式 qruov/round2 ref の 16 件の NIST KAT とバイト単位で一致。',
      'QR-UOV 파라미터 집합 qruov1q127L3v156m54의 키 쌍을 생성: GF(127) 상에서 v=156, m=54, L=3이며 변수는 F_q[X]/(X³−X−1) 위의 N=70개 블록 변수로 본다. 흐름: seed_sk를 AES-128-CTR과 거부 샘플링으로 블록 행렬 Sd(V×M = 52×18)로 전개하고, seed_pk를 m=54쌍(Pi1 대칭 블록 행렬, Pi2 블록 행렬)으로 전개한 뒤 P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2로 oil-oil 부분을 산출한다. 공개키 24256바이트(16바이트 seed_pk + 비트 패킹된 P3), 개인키 32바이트. 공식 qruov/round2 ref의 16건 NIST KAT와 바이트 단위로 일치.',
      'Génère une paire de clés pour le jeu de paramètres QR-UOV qruov1q127L3v156m54 : sur GF(127) avec v=156, m=54, L=3, les variables étant vues comme N=70 variables de bloc sur F_q[X]/(X³−X−1). Déroulé : seed_sk est étendu par AES-128-CTR avec échantillonnage par rejet en la matrice de blocs Sd (V×M = 52×18), seed_pk est étendu en m=54 paires (Pi1 matrice de blocs symétrique, Pi2 matrice de blocs), puis la partie oil-oil découle de P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2. Clé publique 24256 octets (seed_pk de 16 octets plus P3 compacté en bits), clé secrète 32 octets. Identique octet par octet à 16 cas KAT NIST de l’implémentation officielle qruov/round2 ref.',
      'Erzeugt ein Schlüsselpaar für den QR-UOV-Parametersatz qruov1q127L3v156m54: über GF(127) mit v=156, m=54, L=3, wobei die Variablen als N=70 Blockvariablen über F_q[X]/(X³−X−1) aufgefasst werden. Ablauf: seed_sk wird per AES-128-CTR mit Verwerfungssampling zur Blockmatrix Sd (V×M = 52×18) expandiert, seed_pk zu m=54 Paaren (Pi1 symmetrische Blockmatrix, Pi2 Blockmatrix), und der Oil-Oil-Teil folgt aus P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2. Öffentlicher Schlüssel 24256 Byte (16 Byte seed_pk plus bitgepacktes P3), geheimer Schlüssel 32 Byte. Byte für Byte identisch mit 16 NIST-KAT-Fällen der offiziellen qruov/round2-ref.',
      'Генерирует пару ключей для набора параметров QR-UOV qruov1q127L3v156m54: над GF(127) при v=156, m=54, L=3, где переменные рассматриваются как N=70 блочных переменных над F_q[X]/(X³−X−1). Порядок: seed_sk раскрывается через AES-128-CTR с выборкой с отклонением в блочную матрицу Sd (V×M = 52×18), seed_pk — в m=54 пары (Pi1 симметричная блочная матрица, Pi2 блочная матрица), а часть oil-oil получается как P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2. Открытый ключ 24256 байт (16 байт seed_pk плюс побитно упакованный P3), секретный ключ 32 байта. Побайтово совпадает с 16 наборами NIST KAT официальной реализации qruov/round2 ref.'
    ],
    'qruov-sign': [
      '对消息做 QR-UOV 签名，输出 200 字节 = salt(16) ‖ 位打包的 s[70]。流程：seed_y 展成 vinegar 块向量 y → 逐个 i 算出 oil 上的线性系统（系数矩阵 eqn[i][·] 由 yᵀ·Pi1·Sd − yᵀ·Pi2 经 perm=[0,2,1] 重排得来）→ GF(127) 阶梯化 → 由 salt 经 SHAKE256 派生 msg 哈希，b = msg − c，系统不相容就换下一个 salt → 回代解出 oil_u → 与 y 拼成签名 s。已与官方 ref 的 16 组 KAT 逐字节一致（含 salt 重试次数）。',
      '對訊息做 QR-UOV 簽名，輸出 200 位元組 = salt(16) ‖ 位元打包的 s[70]。流程：seed_y 展成 vinegar 區塊向量 y → 逐個 i 算出 oil 上的線性系統（係數矩陣 eqn[i][·] 由 yᵀ·Pi1·Sd − yᵀ·Pi2 經 perm=[0,2,1] 重排得來）→ GF(127) 階梯化 → 由 salt 經 SHAKE256 派生訊息雜湊，b = msg − c，系統不相容就換下一個 salt → 回代解出 oil_u → 與 y 拼成簽名 s。已與官方 ref 的 16 組 KAT 逐位元組一致（含 salt 重試次數）。',
      'Signs a message with QR-UOV, producing 200 bytes = salt(16) ‖ bit-packed s[70]. Flow: seed_y is expanded into the vinegar block vector y; for each i the linear system over the oil variables is built (the coefficient matrix eqn[i][·] comes from yᵀ·Pi1·Sd − yᵀ·Pi2, reordered by perm=[0,2,1]); echelonisation over GF(127) follows; the salt yields the message hash via SHAKE256, b = msg − c, and if the system is inconsistent the next salt is tried; back-substitution gives oil_u, which is concatenated with y into the signature s. Byte-for-byte identical to 16 KAT cases of the official ref, including the salt retry count.',
      'メッセージに QR-UOV 署名を行い、200 バイト = salt(16) ‖ ビット詰めの s[70] を出力する。流れ：seed_y を vinegar ブロックベクトル y に展開 → 各 i について oil 上の線形システムを構成（係数行列 eqn[i][·] は yᵀ·Pi1·Sd − yᵀ·Pi2 を perm=[0,2,1] で並べ替えたもの）→ GF(127) で階段化 → salt から SHAKE256 でメッセージハッシュを導出し、b = msg − c、システムが不整合なら次の salt を試す → 後代入で oil_u を求め、y と連結して署名 s とする。公式 ref の 16 件の KAT とバイト単位で一致（salt の再試行回数も含む）。',
      '메시지에 QR-UOV 서명을 수행하고 200바이트 = salt(16) ‖ 비트 패킹된 s[70]을 출력한다. 흐름: seed_y를 vinegar 블록 벡터 y로 전개 → 각 i에 대해 oil 변수 위의 선형 시스템을 구성(계수 행렬 eqn[i][·]는 yᵀ·Pi1·Sd − yᵀ·Pi2를 perm=[0,2,1]로 재배열한 것) → GF(127)에서 사다리꼴화 → salt에서 SHAKE256으로 메시지 해시를 유도하고 b = msg − c, 시스템이 부적합하면 다음 salt를 시도 → 후방 대입으로 oil_u를 구하고 y와 이어 붙여 서명 s를 만든다. 공식 ref의 16건 KAT와 바이트 단위로 일치(salt 재시도 횟수 포함).',
      'Signe un message avec QR-UOV et produit 200 octets = salt(16) ‖ s[70] compacté en bits. Déroulé : seed_y est étendu en le vecteur de blocs vinegar y ; pour chaque i le système linéaire sur les variables oil est construit (la matrice des coefficients eqn[i][·] provient de yᵀ·Pi1·Sd − yᵀ·Pi2 réordonné par perm=[0,2,1]) ; vient ensuite la mise en échelon sur GF(127) ; le salt donne le condensé du message via SHAKE256, b = msg − c, et si le système est inconsistant on passe au salt suivant ; la substitution arrière fournit oil_u, qui est concaténé avec y pour former la signature s. Identique octet par octet aux 16 cas KAT de l’implémentation de référence officielle, nombre de reprises du salt inclus.',
      'Signiert eine Nachricht mit QR-UOV und erzeugt 200 Byte = salt(16) ‖ bitgepacktes s[70]. Ablauf: seed_y wird zum Vinegar-Blockvektor y expandiert; für jedes i wird das lineare System über den Oil-Variablen aufgestellt (die Koeffizientenmatrix eqn[i][·] stammt aus yᵀ·Pi1·Sd − yᵀ·Pi2, umgeordnet mit perm=[0,2,1]); es folgt die Stufenform über GF(127); aus dem salt wird über SHAKE256 der Nachrichten-Hash abgeleitet, b = msg − c, und bei einem unlösbaren System wird das nächste salt probiert; die Rückwärtssubstitution liefert oil_u, das mit y zur Signatur s verbunden wird. Byte für Byte identisch mit 16 KAT-Fällen der offiziellen Referenzimplementierung, einschließlich der Zahl der salt-Wiederholungen.',
      'Подписывает сообщение схемой QR-UOV, выдавая 200 байт = salt(16) ‖ побитно упакованное s[70]. Порядок: seed_y раскрывается в блочный вектор vinegar y; для каждого i строится линейная система над oil-переменными (матрица коэффициентов eqn[i][·] получается из yᵀ·Pi1·Sd − yᵀ·Pi2, переупорядоченного по perm=[0,2,1]); далее приведение к ступенчатому виду над GF(127); из salt через SHAKE256 выводится хеш сообщения, b = msg − c, и при несовместности системы берётся следующее salt; обратная подстановка даёт oil_u, который вместе с y образует подпись s. Побайтово совпадает с 16 наборами KAT официальной эталонной реализации, включая число повторов salt.'
    ],
    'qruov-verify': [
      '验证 QR-UOV 签名。流程：从 pk 取出 seed_pk 并解包 P3 → mu = SHAKE256(seed_pk‖消息) → msg = 拒绝采样(SHAKE256(mu‖salt)) → 从签名解出 vinegar 块向量 y 与 oil 块向量 → 逐个 i 检查 yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil 的第 perm(0)=0 号系数是否等于 msg[i]。已与官方 ref 的 16 组 KAT 一致：官方签名全部接受，改消息 / 改签名 / 改 salt / 换 pk / 全零签名全部拒绝。',
      '驗證 QR-UOV 簽名。流程：從 pk 取出 seed_pk 並解包 P3 → mu = SHAKE256(seed_pk‖訊息) → msg = 拒絕取樣(SHAKE256(mu‖salt)) → 從簽名解出 vinegar 區塊向量 y 與 oil 區塊向量 → 逐個 i 檢查 yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil 的第 perm(0)=0 號係數是否等於 msg[i]。已與官方 ref 的 16 組 KAT 一致：官方簽名全部接受，改訊息 / 改簽名 / 改 salt / 換 pk / 全零簽名全部拒絕。',
      'Verifies a QR-UOV signature. Flow: take seed_pk from pk and unpack P3 → mu = SHAKE256(seed_pk‖message) → msg = rejection sampling of SHAKE256(mu‖salt) → recover the vinegar block vector y and the oil block vector from the signature → for each i check whether coefficient perm(0)=0 of yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil equals msg[i]. Matches 16 KAT cases of the official ref: every genuine signature is accepted, while a modified message, modified signature, modified salt, swapped pk and an all-zero signature are all rejected.',
      'QR-UOV 署名を検証する。流れ：pk から seed_pk を取り出して P3 を展開 → mu = SHAKE256(seed_pk‖メッセージ) → msg = SHAKE256(mu‖salt) の棄却サンプリング → 署名から vinegar ブロックベクトル y と oil ブロックベクトルを復元 → 各 i について yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil の perm(0)=0 番目の係数が msg[i] と等しいかを調べる。公式 ref の 16 件の KAT と一致：正規の署名はすべて受理し、メッセージ改変・署名改変・salt 改変・pk 差し替え・全ゼロ署名はすべて拒否する。',
      'QR-UOV 서명을 검증한다. 흐름: pk에서 seed_pk를 꺼내 P3를 복원 → mu = SHAKE256(seed_pk‖메시지) → msg = SHAKE256(mu‖salt)의 거부 샘플링 → 서명에서 vinegar 블록 벡터 y와 oil 블록 벡터를 복원 → 각 i에 대해 yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil의 perm(0)=0번 계수가 msg[i]와 같은지 확인. 공식 ref의 16건 KAT와 일치: 정상 서명은 모두 수락하고, 메시지 변경·서명 변경·salt 변경·pk 교체·전부 0인 서명은 모두 거부한다.',
      'Vérifie une signature QR-UOV. Déroulé : extraire seed_pk de pk et dépaqueter P3 → mu = SHAKE256(seed_pk‖message) → msg = échantillonnage par rejet de SHAKE256(mu‖salt) → retrouver le vecteur de blocs vinegar y et le vecteur de blocs oil depuis la signature → pour chaque i, vérifier si le coefficient numéro perm(0)=0 de yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil vaut msg[i]. Conforme aux 16 cas KAT de l’implémentation de référence : toutes les signatures authentiques sont acceptées, tandis qu’un message modifié, une signature modifiée, un salt modifié, un pk remplacé et une signature entièrement nulle sont tous rejetés.',
      'Verifiziert eine QR-UOV-Signatur. Ablauf: seed_pk wird aus pk entnommen und P3 entpackt → mu = SHAKE256(seed_pk‖Nachricht) → msg = Verwerfungssampling von SHAKE256(mu‖salt) → aus der Signatur werden der Vinegar-Blockvektor y und der Oil-Blockvektor rekonstruiert → für jedes i wird geprüft, ob der Koeffizient Nummer perm(0)=0 von yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil gleich msg[i] ist. Entspricht den 16 KAT-Fällen der offiziellen Referenzimplementierung: alle echten Signaturen werden akzeptiert, während eine geänderte Nachricht, geänderte Signatur, geändertes salt, ausgetauschtes pk und eine aus Nullen bestehende Signatur sämtlich abgewiesen werden.',
      'Проверяет подпись QR-UOV. Порядок: из pk извлекается seed_pk и распаковывается P3 → mu = SHAKE256(seed_pk‖сообщение) → msg = выборка с отклонением от SHAKE256(mu‖salt) → из подписи восстанавливаются блочный вектор vinegar y и блочный вектор oil → для каждого i проверяется, равен ли коэффициент с номером perm(0)=0 выражения yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil значению msg[i]. Совпадает с 16 наборами KAT официальной эталонной реализации: все подлинные подписи принимаются, а изменённое сообщение, изменённая подпись, изменённое salt, подменённый pk и полностью нулевая подпись все отвергаются.'
    ]
  };

  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
