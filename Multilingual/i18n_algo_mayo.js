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

/* i18n_algo_mayo.js —— MAYO-1 条目说明的多语言翻译
 *
 * 顺序为 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 * zh-CN 由 _gen_mayo_i18n.js 从 crypto_mayo_algo.js 的 info 原文自动提取，
 * 不手抄 —— 手抄会产生「原文漂移」，t_i18n_algo.js 的 B 段会直接报出来。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    'mayo-keygen': [
      "生成 MAYO-1 参数集的密钥对（NIST PQC 附加轮，GF(16) 上的油醋不平衡多变量签名）：n = 88、m = 80、o = 8、v = 80、k = 10。私钥 csk 为 24 字节种子；公钥 cpk 为 1456 字节 = seed_pk(16) ‖ P3(1440)。流程：csk 经 SHAKE256 展开出 seed_pk 与油醋矩阵 O → seed_pk 经 AES-128-CTR 展开出上三角 P1 与 P2 → 由 P3 = Oᵀ(P1·O + P2) 取上三角得到 P3。已与官方参考实现实跑的 100 组 NIST KAT 逐字节一致。",
      "產生 MAYO-1 參數集的金鑰對（NIST PQC 附加輪，GF(16) 上的油醋不平衡多變量簽章）：n = 88、m = 80、o = 8、v = 80、k = 10。私鑰 csk 為 24 位元組種子；公鑰 cpk 為 1456 位元組 = seed_pk(16) ‖ P3(1440)。流程：csk 經 SHAKE256 展開出 seed_pk 與油醋矩陣 O → seed_pk 經 AES-128-CTR 展開出上三角 P1 與 P2 → 由 P3 = Oᵀ(P1·O + P2) 取上三角得到 P3。已與官方參考實作實跑的 100 組 NIST KAT 逐位元組一致。",
      "Generates a keypair for MAYO-1 (NIST PQC additional round, unbalanced oil-and-vinegar multivariate signature over GF(16)): n = 88, m = 80, o = 8, v = 80, k = 10. The secret key csk is a 24-byte seed; the public key cpk is 1456 bytes = seed_pk(16) || P3(1440). Flow: csk is expanded by SHAKE256 into seed_pk and the oil-vinegar matrix O; seed_pk expands the upper-triangular P1 and P2 via AES-128-CTR; P3 = Oᵀ(P1·O + P2) is reduced to its upper triangle. Byte-for-byte identical to 100 NIST KAT cases produced by the official reference implementation.",
      "MAYO-1（NIST PQC 追加ラウンド、GF(16) 上の Oil-Vinegar 多変数署名）の鍵ペアを生成：n = 88、m = 80、o = 8、v = 80、k = 10。秘密鍵 csk は 24 バイトの種、公開鍵 cpk は 1456 バイト = seed_pk(16) ‖ P3(1440)。流れ：csk を SHAKE256 で seed_pk と Oil-Vinegar 行列 O に展開 → seed_pk から AES-128-CTR で上三角 P1 と P2 を展開 → P3 = Oᵀ(P1·O + P2) の上三角を取り P3 を得る。公式リファレンス実装を実走した 100 件の NIST KAT とバイト単位で一致。",
      "MAYO-1 매개변수 집합(NIST PQC 추가 라운드, GF(16) 상의 Oil-Vinegar 다변수 서명)의 키 쌍 생성: n = 88, m = 80, o = 8, v = 80, k = 10. 개인키 csk는 24바이트 시드, 공개키 cpk는 1456바이트 = seed_pk(16) ‖ P3(1440). 흐름: csk를 SHAKE256으로 전개해 seed_pk와 Oil-Vinegar 행렬 O를 얻음 → seed_pk에서 AES-128-CTR로 상삼각 P1과 P2를 전개 → P3 = Oᵀ(P1·O + P2)의 상삼각 부분을 취해 P3를 얻음. 공식 참조 구현을 실행한 100건의 NIST KAT와 바이트 단위로 일치.",
      "Génère une paire de clés pour MAYO-1 (tour additionnel NIST PQC, signature multivariée oil-and-vinegar déséquilibrée sur GF(16)) : n = 88, m = 80, o = 8, v = 80, k = 10. La clé secrète csk est une graine de 24 octets ; la clé publique cpk fait 1456 octets = seed_pk(16) || P3(1440). Déroulé : csk est étendu par SHAKE256 en seed_pk et en matrice O ; seed_pk étend P1 (triangulaire supérieure) et P2 via AES-128-CTR ; P3 = Oᵀ(P1·O + P2) est réduit à sa partie triangulaire supérieure. Identique octet par octet à 100 cas NIST KAT produits par l’implémentation de référence officielle.",
      "Erzeugt ein Schlüsselpaar für MAYO-1 (zusätzliche NIST-PQC-Runde, unbalancierte Oil-and-Vinegar-Signatur über GF(16)): n = 88, m = 80, o = 8, v = 80, k = 10. Der geheime Schlüssel csk ist ein 24-Byte-Seed; der öffentliche Schlüssel cpk ist 1456 Byte = seed_pk(16) || P3(1440). Ablauf: csk wird per SHAKE256 zu seed_pk und der Matrix O expandiert; seed_pk expandiert das obere Dreieck P1 und P2 über AES-128-CTR; P3 = Oᵀ(P1·O + P2) wird auf sein oberes Dreieck reduziert. Byte für Byte identisch mit 100 NIST-KAT-Fällen der offiziellen Referenzimplementierung.",
      "Генерирует пару ключей для MAYO-1 (дополнительный раунд NIST PQC, несбалансированная многомерная подпись Oil-and-Vinegar над GF(16)): n = 88, m = 80, o = 8, v = 80, k = 10. Секретный ключ csk — 24-байтовое семя; открытый ключ cpk равен 1456 байт = seed_pk(16) || P3(1440). Порядок: csk раскрывается через SHAKE256 в seed_pk и матрицу O; seed_pk раскрывает верхнетреугольные P1 и P2 через AES-128-CTR; P3 = Oᵀ(P1·O + P2) приводится к верхнетреугольному виду. Побайтово совпадает со 100 наборами NIST KAT официальной эталонной реализации."
    ],
    'mayo-sign': [
      "对消息做 MAYO-1 签名，输出 464 字节 = 编码后的 s(440) ‖ salt(24)。流程：由消息摘要与随机盐经 SHAKE256 得到 t 与 λ 种子 → AES-128-ECB 展开 λ → 每次尝试由 SHAKE256 生成 vinegar 向量 V 与随机 r → 计算 M = V·L 并补 Oᵀ·λ_vin 与 λ_oil 两项修正，再经 compute_A 与常数时间行阶梯化求油变量 x → 组装 s = [v + O·x | x]。用确定性随机源复现的签名与官方 dsign 输出逐字节一致。",
      "對訊息做 MAYO-1 簽章，輸出 464 位元組 = 編碼後的 s(440) ‖ salt(24)。流程：由訊息摘要與隨機鹽經 SHAKE256 得到 t 與 λ 種子 → AES-128-ECB 展開 λ → 每次嘗試由 SHAKE256 生成 vinegar 向量 V 與隨機 r → 計算 M = V·L 並補 Oᵀ·λ_vin 與 λ_oil 兩項修正，再經 compute_A 與常數時間行階梯化求油變數 x → 組裝 s = [v + O·x | x]。用確定性隨機源復現的簽章與官方 dsign 輸出逐位元組一致。",
      "Signs a message with MAYO-1, producing 464 bytes = encoded s(440) || salt(24). Flow: the message digest and a random salt are fed to SHAKE256 to obtain t and the lambda seed; lambda is expanded by AES-128-ECB; each attempt derives the vinegar vectors V and a random r from SHAKE256; M = V·L is computed with the two corrections Oᵀ·lambda_vin and lambda_oil, then compute_A and a constant-time row-echelon solver recover the oil variables x; finally s = [v + O·x | x] is assembled. With a deterministic random source the signature is byte-for-byte identical to the official dsign output.",
      "メッセージに MAYO-1 署名を行い 464 バイトを出力 = 符号化された s(440) ‖ salt(24)。流れ：メッセージダイジェストとランダム salt を SHAKE256 に入れて t と λ の種を得る → λ を AES-128-ECB で展開 → 各試行で SHAKE256 から vinegar ベクトル V と乱数 r を生成 → M = V·L に Oᵀ·λ_vin と λ_oil の 2 項補正を加え、compute_A と定数時間の行階段化で oil 変数 x を求める → s = [v + O·x | x] を組み立てる。決定的乱源で再現した署名は公式 dsign の出力とバイト単位で一致。",
      "메시지에 MAYO-1 서명을 수행하고 464바이트를 출력 = 인코딩된 s(440) ‖ salt(24). 흐름: 메시지 다이제스트와 무작위 salt를 SHAKE256에 넣어 t와 λ 시드를 얻음 → λ를 AES-128-ECB로 전개 → 각 시도에서 SHAKE256으로 vinegar 벡터 V와 난수 r을 생성 → M = V·L에 Oᵀ·λ_vin 및 λ_oil 두 항을 보정하고 compute_A와 상수 시간 행 사다리꼴화로 oil 변수 x를 구함 → s = [v + O·x | x]를 조립. 결정적 난원으로 재현한 서명은 공식 dsign 출력과 바이트 단위로 일치.",
      "Signe un message avec MAYO-1 et produit 464 octets = s encodé(440) || salt(24). Déroulé : le condensé du message et un salt aléatoire alimentent SHAKE256 pour obtenir t et la graine lambda ; lambda est étendu par AES-128-ECB ; chaque tentative dérive de SHAKE256 les vecteurs vinaigre V et un r aléatoire ; M = V·L reçoit les deux corrections Oᵀ·lambda_vin et lambda_oil, puis compute_A et une mise en échelon à temps constant donnent les variables huile x ; enfin s = [v + O·x | x] est assemblé. Avec une source aléatoire déterministe, la signature est identique octet par octet à la sortie officielle dsign.",
      "Signiert eine Nachricht mit MAYO-1 und erzeugt 464 Byte = kodiertes s(440) || salt(24). Ablauf: Nachrichtendigest und zufälliges salt werden per SHAKE256 zu t und dem lambda-Seed verarbeitet; lambda wird durch AES-128-ECB expandiert; jeder Versuch leitet aus SHAKE256 die Vinegar-Vektoren V und ein zufälliges r ab; M = V·L erhält die zwei Korrekturen Oᵀ·lambda_vin und lambda_oil, danach liefern compute_A und eine konstantzeitliche Zeilenstufenform die Oil-Variablen x; zuletzt wird s = [v + O·x | x] zusammengesetzt. Mit deterministischer Zufallsquelle ist die Signatur byte-identisch zur offiziellen dsign-Ausgabe.",
      "Подписывает сообщение схемой MAYO-1, выдавая 464 байта = закодированное s(440) || salt(24). Порядок: дайджест сообщения и случайная соль через SHAKE256 дают t и семя lambda; lambda раскрывается через AES-128-ECB; каждая попытка выводит из SHAKE256 vinegar-векторы V и случайное r; для M = V·L добавляются две поправки Oᵀ·lambda_vin и lambda_oil, затем compute_A и постоянное по времени приведение к ступенчатому виду дают oil-переменные x; наконец собирается s = [v + O·x | x]. При детерминированном источнике случайности подпись побайтово совпадает с официальным выводом dsign."
    ],
    'mayo-verify': [
      "验证 MAYO-1 签名。流程：由消息与签名尾部 salt 重算 t 与 λ 种子 → AES-128-ECB 展开 λ → 从 cpk 的 seed_pk 经 AES-128-CTR 重建 P1/P2，并读入 P3 → 解码签名得到 s → 逐项累加二次型 SPS → 按 whipping 调度做 Horner 求值与模 f(X) 约简得到 y，要求 y 等于 t。已过官方 100 组 NIST KAT，改消息 / 改签名体 / 改 salt / 改公钥 / 全零签名 / 换消息六类篡改全部拒绝。",
      "驗證 MAYO-1 簽章。流程：由訊息與簽章尾部 salt 重算 t 與 λ 種子 → AES-128-ECB 展開 λ → 從 cpk 的 seed_pk 經 AES-128-CTR 重建 P1/P2，並讀入 P3 → 解碼簽章得到 s → 逐項累加二次型 SPS → 按 whipping 調度做 Horner 求值與模 f(X) 約簡得到 y，要求 y 等於 t。已過官方 100 組 NIST KAT，改訊息 / 改簽章本體 / 改 salt / 改公鑰 / 全零簽章 / 換訊息六類竄改全部拒絕。",
      "Verifies a MAYO-1 signature. Flow: t and the lambda seed are recomputed from the message and the trailing salt; lambda is expanded by AES-128-ECB; P1/P2 are rebuilt from seed_pk via AES-128-CTR and P3 is read from cpk; s is decoded from the signature; the quadratic forms SPS are accumulated; a Horner evaluation over the whipping schedule with reduction mod f(X) yields y, which must equal t. Passes 100 official NIST KAT cases and rejects all six tamperings: changed message, changed signature body, changed salt, changed public key, all-zero signature, and a swapped message.",
      "MAYO-1 署名を検証。流れ：メッセージと署名末尾の salt から t と λ の種を再計算 → λ を AES-128-ECB で展開 → cpk の seed_pk から AES-128-CTR で P1/P2 を再構築し P3 を読み込む → 署名から s を復号 → 二次形式 SPS を逐項累積 → whipping スケジュールに沿った Horner 評価と mod f(X) 約簡で y を得て、y が t に等しいことを要求。公式 100 件の NIST KAT を通過し、メッセージ改変・署名本体改変・salt 改変・公開鍵改変・全零署名・メッセージ差し替えの 6 種すべてを拒否。",
      "MAYO-1 서명을 검증. 흐름: 메시지와 서명 끝의 salt에서 t와 λ 시드를 재계산 → λ를 AES-128-ECB로 전개 → cpk의 seed_pk에서 AES-128-CTR로 P1/P2를 재구성하고 P3을 읽음 → 서명에서 s를 복호 → 이차 형식 SPS를 항별로 누적 → whipping 스케줄에 따른 Horner 평가와 mod f(X) 약분으로 y를 얻어 y가 t와 같음을 요구. 공식 100건 NIST KAT를 통과하며, 메시지 변경·서명 본문 변경·salt 변경·공개키 변경·전영 서명·메시지 교체 6종 모두를 거부.",
      "Vérifie une signature MAYO-1. Déroulé : t et la graine lambda sont recalculés depuis le message et le salt final ; lambda est étendu par AES-128-ECB ; P1/P2 sont reconstruits depuis seed_pk via AES-128-CTR et P3 est lu dans cpk ; s est décodé depuis la signature ; les formes quadratiques SPS sont accumulées ; une évaluation de Horner selon le whipping schedule avec réduction mod f(X) donne y, qui doit égaler t. Passe 100 cas NIST KAT officiels et rejette les six altérations : message modifié, corps de signature modifié, salt modifié, clé publique modifiée, signature nulle et message substitué.",
      "Verifiziert eine MAYO-1-Signatur. Ablauf: t und der lambda-Seed werden aus Nachricht und abschließendem salt neu berechnet; lambda wird per AES-128-ECB expandiert; P1/P2 werden aus seed_pk über AES-128-CTR rekonstruiert und P3 aus cpk gelesen; s wird aus der Signatur dekodiert; die quadratischen Formen SPS werden akkumuliert; eine Horner-Auswertung nach dem Whipping-Schedule mit Reduktion mod f(X) liefert y, das gleich t sein muss. Besteht 100 offizielle NIST-KAT-Fälle und weist alle sechs Verfälschungen ab: geänderte Nachricht, geänderter Signaturkörper, geändertes salt, geänderter öffentlicher Schlüssel, Null-Signatur und ausgetauschte Nachricht.",
      "Проверяет подпись MAYO-1. Порядок: t и семя lambda пересчитываются из сообщения и завершающей соли; lambda раскрывается через AES-128-ECB; P1/P2 восстанавливаются из seed_pk через AES-128-CTR, а P3 читается из cpk; s декодируется из подписи; накапливаются квадратичные формы SPS; вычисление по схеме Горнера согласно whipping-расписанию с приведением mod f(X) даёт y, которое должно совпадать с t. Проходит 100 официальных наборов NIST KAT и отвергает все шесть подмен: изменённое сообщение, изменённое тело подписи, изменённая соль, изменённый открытый ключ, нулевая подпись и подменённое сообщение."
    ]
  };

  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
