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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第十九片：MQOM
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格必须与 crypto_mqom_algo.js 里 reg() 的 info 完全一致；
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：MQOM / MQOM3 / GGM / BLC / PIOP / Hash_7 / grinding / nonce / KAT。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "mqom-keygen": [
      "MQOM3-L1-gf16-fast-ct 的密钥生成：seed_x（32 字节）直接就是 x 的 packed 序列化（v3 起 XOF_0 被移除），提升到 GF(256) 后代入 mseed_eq 展开出的 32 个下三角 MQ 方程，得到 y = xᵀA_hat x ⊕ xᵀb_hat。pk = mseed_eq‖y（64 字节），sk = pk‖seed_x（96 字节）。已用官方 C 实现在 100/100 组 NIST KAT 上逐字节对照。",
      "MQOM3-L1-gf16-fast-ct 的密鑰生成：seed_x（32 位元組）直接就是 x 的 packed 序列化（v3 起 XOF_0 被移除），提升到 GF(256) 後代入 mseed_eq 展開出的 32 個下三角 MQ 方程，得到 y = xᵀA_hat x ⊕ xᵀb_hat。pk = mseed_eq‖y（64 位元組），sk = pk‖seed_x（96 位元組）。已用官方 C 實作在 100/100 組 NIST KAT 上逐位元組對照。",
      "Key generation for MQOM3-L1-gf16-fast-ct: seed_x (32 bytes) is literally the packed serialisation of x (XOF_0 was removed in v3). Lifted to GF(256), it is substituted into the 32 lower-triangular MQ equations expanded from mseed_eq, giving y = xᵀA_hat x ⊕ xᵀb_hat. pk = mseed_eq‖y (64 bytes), sk = pk‖seed_x (96 bytes). Cross-checked byte for byte against the official C implementation on 100/100 NIST KAT cases.",
      "MQOM3-L1-gf16-fast-ct の鍵生成：seed_x（32 バイト）は x の packed シリアライズそのもの（v3 で XOF_0 が削除された）。GF(256) に持ち上げた後、mseed_eq から展開された 32 個の下三角 MQ 方程式に代入して y = xᵀA_hat x ⊕ xᵀb_hat を得る。pk = mseed_eq‖y（64 バイト）、sk = pk‖seed_x（96 バイト）。公式 C 実装により NIST KAT 100/100 組でバイト単位に照合済み。",
      "MQOM3-L1-gf16-fast-ct의 키 생성: seed_x(32바이트)는 x의 packed 직렬화 그 자체입니다(v3에서 XOF_0가 제거됨). GF(256)로 올린 뒤 mseed_eq에서 전개된 32개의 하삼각 MQ 방정식에 대입하여 y = xᵀA_hat x ⊕ xᵀb_hat를 얻습니다. pk = mseed_eq‖y(64바이트), sk = pk‖seed_x(96바이트). 공식 C 구현으로 NIST KAT 100/100건에 대해 바이트 단위로 대조했습니다.",
      "Génération de clés pour MQOM3-L1-gf16-fast-ct : seed_x (32 octets) est littéralement la sérialisation packed de x (XOF_0 a été supprimé en v3). Après relèvement en GF(256), il est substitué dans les 32 équations MQ triangulaires inférieures issues de mseed_eq, donnant y = xᵀA_hat x ⊕ xᵀb_hat. pk = mseed_eq‖y (64 octets), sk = pk‖seed_x (96 octets). Comparé octet par octet à l’implémentation C officielle sur 100/100 cas NIST KAT.",
      "Schlüsselerzeugung für MQOM3-L1-gf16-fast-ct: seed_x (32 Byte) ist buchstäblich die gepackte Serialisierung von x (XOF_0 wurde in v3 entfernt). Nach dem Anheben nach GF(256) wird es in die 32 unteren Dreiecks-MQ-Gleichungen eingesetzt, die aus mseed_eq expandiert werden, und ergibt y = xᵀA_hat x ⊕ xᵀb_hat. pk = mseed_eq‖y (64 Byte), sk = pk‖seed_x (96 Byte). Mit der offiziellen C-Implementierung auf 100/100 NIST-KAT-Fällen Byte für Byte abgeglichen.",
      "Генерация ключей для MQOM3-L1-gf16-fast-ct: seed_x (32 байта) — это буквально упакованная сериализация x (в v3 XOF_0 удалён). После поднятия в GF(256) он подставляется в 32 нижнетреугольных MQ-уравнения, развёрнутые из mseed_eq, давая y = xᵀA_hat x ⊕ xᵀb_hat. pk = mseed_eq‖y (64 байта), sk = pk‖seed_x (96 байт). Побайтово сверено с официальной реализацией на C на 100/100 наборах NIST KAT."
    ],
    "mqom-sign": [
      "MQOM 签名，输出 3316 字节 = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192)。流程：GGM 全树展开 17 轮各 256 个叶子 → BLC.ConvertToLine 得到 x0/u0/u1/partial_delta_x → com1 = Hash_7 → ComputePAlpha 得到 α0/α1 → com2 / presig_id / sig_id → grinding 搜 nonce（W=9，平均约 256 次）→ BLC_Open 开链。全部模块已用官方 C 实现逐字节对照（3 组 × 17 轮）。⚠ 单线程纯 JS，17 轮全树展开 + grinding，大约需要数秒。",
      "MQOM 簽章，輸出 3316 位元組 = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192)。流程：GGM 全樹展開 17 輪各 256 個葉子 → BLC.ConvertToLine 得到 x0/u0/u1/partial_delta_x → com1 = Hash_7 → ComputePAlpha 得到 α0/α1 → com2 / presig_id / sig_id → grinding 搜 nonce（W=9，平均約 256 次）→ BLC_Open 開鏈。全部模組已用官方 C 實作逐位元組對照（3 組 × 17 輪）。⚠ 單執行緒純 JS，17 輪全樹展開 + grinding，大約需要數秒。",
      "MQOM signing, output 3316 bytes = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192). Flow: expand the full GGM tree, 256 leaves for each of 17 rounds → BLC.ConvertToLine yields x0/u0/u1/partial_delta_x → com1 = Hash_7 → ComputePAlpha yields α0/α1 → com2 / presig_id / sig_id → grind for a nonce (W=9, about 256 tries on average) → BLC_Open produces the opening. Every module was cross-checked byte for byte against the official C implementation (3 groups × 17 rounds). ⚠ Single-threaded pure JS: 17 full tree expansions plus grinding, expect a few seconds.",
      "MQOM 署名。出力は 3316 バイト = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192)。流れ：GGM 木を 17 ラウンドそれぞれ 256 葉に全展開 → BLC.ConvertToLine で x0/u0/u1/partial_delta_x を得る → com1 = Hash_7 → ComputePAlpha で α0/α1 を得る → com2 / presig_id / sig_id → grinding で nonce を探索（W=9、平均約 256 回）→ BLC_Open で開示。全モジュールを公式 C 実装とバイト単位で照合済み（3 組 × 17 ラウンド）。⚠ シングルスレッド純 JS のため、17 ラウンドの全木展開と grinding で数秒かかる。",
      "MQOM 서명, 출력 3316바이트 = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192). 흐름: GGM 전체 트리를 17라운드 각각 256잎으로 전개 → BLC.ConvertToLine으로 x0/u0/u1/partial_delta_x 획득 → com1 = Hash_7 → ComputePAlpha로 α0/α1 획득 → com2 / presig_id / sig_id → grinding으로 nonce 탐색(W=9, 평균 약 256회) → BLC_Open으로 개방. 모든 모듈을 공식 C 구현과 바이트 단위로 대조했습니다(3건 × 17라운드). ⚠ 단일 스레드 순수 JS이며 17라운드 전체 트리 전개와 grinding으로 수 초가 걸립니다.",
      "Signature MQOM, sortie de 3316 octets = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192). Déroulé : expansion complète de l’arbre GGM, 256 feuilles pour chacun des 17 tours → BLC.ConvertToLine donne x0/u0/u1/partial_delta_x → com1 = Hash_7 → ComputePAlpha donne α0/α1 → com2 / presig_id / sig_id → grinding d’un nonce (W=9, environ 256 essais en moyenne) → BLC_Open produit l’ouverture. Tous les modules ont été comparés octet par octet à l’implémentation C officielle (3 groupes × 17 tours). ⚠ JS pur monothread : 17 expansions complètes d’arbre plus le grinding, compter quelques secondes.",
      "MQOM-Signatur, Ausgabe 3316 Byte = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192). Ablauf: vollständige Expansion des GGM-Baums, 256 Blätter für jede der 17 Runden → BLC.ConvertToLine liefert x0/u0/u1/partial_delta_x → com1 = Hash_7 → ComputePAlpha liefert α0/α1 → com2 / presig_id / sig_id → Grinding nach einem Nonce (W=9, im Mittel etwa 256 Versuche) → BLC_Open erzeugt die Öffnung. Alle Module wurden mit der offiziellen C-Implementierung Byte für Byte abgeglichen (3 Gruppen × 17 Runden). ⚠ Reines, single-threaded JS: 17 vollständige Baum-Expansionen plus Grinding, rechnen Sie mit einigen Sekunden.",
      "Подпись MQOM, выход 3316 байт = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192). Порядок: полное раскрытие GGM-дерева, 256 листьев для каждого из 17 раундов → BLC.ConvertToLine даёт x0/u0/u1/partial_delta_x → com1 = Hash_7 → ComputePAlpha даёт α0/α1 → com2 / presig_id / sig_id → grinding nonce (W=9, в среднем около 256 попыток) → BLC_Open формирует раскрытие. Все модули побайтово сверены с официальной реализацией на C (3 группы × 17 раундов). ⚠ Однопоточный чистый JS: 17 полных раскрытий дерева плюс grinding — ожидайте несколько секунд."
    ],
    "mqom-verify": [
      "验证 MQOM 签名。由 nonce 重做 grinding 检查 → DeriveChallenge 推出 17 个 i* → GGM 树部分展开重建 256 个叶子（隐藏叶置零）→ ConvertToLineEval 得到 x_eval/u_eval → com1 → RecomputePAlpha 重算 α0 → 重算 com2 / presig_id / sig_id，与签名头部所载的 sig_id 逐字节比较。已过官方 KAT 100 组中的 3 组端到端，并逐模块对照官方中间值。",
      "驗證 MQOM 簽章。由 nonce 重做 grinding 檢查 → DeriveChallenge 推出 17 個 i* → GGM 樹部分展開重建 256 個葉子（隱藏葉歸零）→ ConvertToLineEval 得到 x_eval/u_eval → com1 → RecomputePAlpha 重算 α0 → 重算 com2 / presig_id / sig_id，與簽章頭部所載的 sig_id 逐位元組比較。已過官方 KAT 100 組中的 3 組端到端，並逐模組對照官方中間值。",
      "MQOM signature verification. Redo the grinding check from the nonce → DeriveChallenge derives the 17 values i* → partially expand the GGM tree to rebuild the 256 leaves (the hidden leaf is zeroed) → ConvertToLineEval yields x_eval/u_eval → com1 → RecomputePAlpha recomputes α0 → recompute com2 / presig_id / sig_id and compare byte for byte with the sig_id carried in the signature header. Passed 3 of the 100 official KAT cases end to end, with every module additionally cross-checked against the official intermediate values.",
      "MQOM 署名の検証。nonce から grinding 検査をやり直す → DeriveChallenge で 17 個の i* を導出 → GGM 木を部分展開して 256 葉を再構成（隠し葉はゼロ）→ ConvertToLineEval で x_eval/u_eval を得る → com1 → RecomputePAlpha で α0 を再計算 → com2 / presig_id / sig_id を再計算し、署名ヘッダーの sig_id とバイト単位で比較する。公式 KAT 100 組中 3 組で端到端に合格し、各モジュールも公式中間値と照合済み。",
      "MQOM 서명 검증. nonce로 grinding 검사를 다시 수행 → DeriveChallenge로 17개의 i* 도출 → GGM 트리를 부분 전개해 256잎 재구성(숨은 잎은 0) → ConvertToLineEval로 x_eval/u_eval 획득 → com1 → RecomputePAlpha로 α0 재계산 → com2 / presig_id / sig_id 재계산 후 서명 헤더의 sig_id와 바이트 단위 비교. 공식 KAT 100건 중 3건을 엔드투엔드로 통과했으며, 모듈별로도 공식 중간값과 대조했습니다.",
      "Vérification de signature MQOM. Reprise du contrôle de grinding à partir du nonce → DeriveChallenge dérive les 17 valeurs i* → expansion partielle de l’arbre GGM pour reconstruire les 256 feuilles (la feuille cachée est mise à zéro) → ConvertToLineEval donne x_eval/u_eval → com1 → RecomputePAlpha recalcule α0 → recalcul de com2 / presig_id / sig_id et comparaison octet par octet avec le sig_id porté par l’en-tête de signature. Validé de bout en bout sur 3 des 100 cas KAT officiels, chaque module étant en outre confronté aux valeurs intermédiaires officielles.",
      "Verifikation einer MQOM-Signatur. Grinding-Prüfung anhand des Nonce erneut durchführen → DeriveChallenge leitet die 17 Werte i* ab → GGM-Baum teilweise expandieren, um die 256 Blätter zu rekonstruieren (das versteckte Blatt wird genullt) → ConvertToLineEval liefert x_eval/u_eval → com1 → RecomputePAlpha berechnet α0 neu → com2 / presig_id / sig_id neu berechnen und Byte für Byte mit der sig_id im Signatur-Header vergleichen. End-to-end auf 3 der 100 offiziellen KAT-Fälle bestanden, zusätzlich jedes Modul gegen die offiziellen Zwischenwerte abgeglichen.",
      "Проверка подписи MQOM. Повторная проверка grinding по nonce → DeriveChallenge выводит 17 значений i* → частичное раскрытие GGM-дерева для восстановления 256 листьев (скрытый лист обнуляется) → ConvertToLineEval даёт x_eval/u_eval → com1 → RecomputePAlpha пересчитывает α0 → пересчёт com2 / presig_id / sig_id и побайтовое сравнение с sig_id из заголовка подписи. Пройдено end-to-end на 3 из 100 официальных наборов KAT, каждый модуль дополнительно сверен с официальными промежуточными значениями."
    ]
  };

  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
