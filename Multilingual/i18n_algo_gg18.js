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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第十六片：GG18 范围证明
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由本脚本从运行期 ALGOS[i].info 直接导出（不是手抄）。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：GG18 / CGGMP21 / Π^enc / Paillier / MtA / ECDSA / Ring-Pedersen。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-rangeproof": [
        "GG18 / CGGMP21 的 Π^enc：证明一个 Paillier 密文 K=(1+N)^k·ρ^N mod N² 所加密的明文 k 落在 ±2^ℓ 内，且不泄露 k。这是 GG18/GG20 门限 ECDSA 里 MtA 每一步都要带的证明——没有它，恶意参与方可加密一个 m≈N 的值，令 m·(对方份额)+盲化 在 mod N 下静默回绕，份额被污染却不报错。范围界正是挡住该攻击的那一道。",
        "GG18 / CGGMP21 的 Π^enc：證明一個 Paillier 密文 K=(1+N)^k·ρ^N mod N² 所加密的明文 k 落在 ±2^ℓ 內，且不洩露 k。這是 GG18/GG20 門檻式 ECDSA 裡 MtA 每一步都要帶的證明——沒有它，惡意參與方可加密一個 m≈N 的值，令 m·(對方份額)+盲化 在 mod N 下靜默迴繞，份額被污染卻不報錯。範圍界正是擋住該攻擊的那一道。",
        "Π^enc from GG18 / CGGMP21: proves that a Paillier ciphertext K = (1+N)^k · ρ^N mod N² encrypts a plaintext k lying within ±2^ℓ, without revealing k. This is the proof that must accompany every MtA step in GG18/GG20 threshold ECDSA — without it, a malicious participant can encrypt a value m ≈ N so that m·(counterparty share) + blinding silently wraps modulo N, corrupting the share without raising any error. The range bound is precisely what stops that attack.",
        "GG18 / CGGMP21 の Π^enc：Paillier 暗号文 K=(1+N)^k·ρ^N mod N² が暗号化するプレーンテキスト k が ±2^ℓ の範囲にあり、かつ k を漏らさないことを証明する。これは GG18/GG20 閾値 ECDSA で MtA の各ステップに必ず付随すべき証明である——これが無いと、悪意ある参加者が m≈N の値を暗号化し、m·(相手のシェア)+ブラインド値 が mod N で静かに回り込んで、シェアがエラーなしに汚染される。この攻撃を防ぐのがまさに範囲界である。",
        "GG18 / CGGMP21의 Π^enc: Paillier 암호문 K = (1+N)^k · ρ^N mod N² 이 암호화한 평문 k가 ±2^ℓ 범위 안에 있음을 k를 드러내지 않고 증명합니다. 이는 GG18/GG20 임계값 ECDSA에서 MtA의 모든 단계에 반드시 수반되어야 하는 증명입니다 — 이것이 없으면 악의적 참여자가 m≈N 값을 암호화하여 m·(상대방 몫)+블라인딩이 mod N에서 조용히 랩어라운드되고, 몫이 오류 없이 오염됩니다. 범위 경계야말로 그 공격을 막는 장치입니다.",
        "Π^enc de GG18 / CGGMP21 : prouve qu’un chiffré de Paillier K = (1+N)^k · ρ^N mod N² chiffre un clair k situé dans ±2^ℓ, sans révéler k. C’est la preuve qui doit accompagner chaque étape MtA du ECDSA à seuil GG18/GG20 — sans elle, un participant malveillant peut chiffrer une valeur m ≈ N de sorte que m·(part de la contrepartie) + masquage boucle silencieusement modulo N, corrompant la part sans aucune erreur. La borne de plage est précisément ce qui bloque cette attaque.",
        "Π^enc aus GG18 / CGGMP21: weist nach, dass ein Paillier-Chiffrat K = (1+N)^k · ρ^N mod N² einen Klartext k im Bereich ±2^ℓ verschlüsselt, ohne k preiszugeben. Dies ist der Beweis, der in GG18/GG20-Threshold-ECDSA jeden MtA-Schritt begleiten muss — ohne ihn kann ein bösartiger Teilnehmer einen Wert m ≈ N verschlüsseln, sodass m·(Anteil der Gegenseite) + Maskierung stillschweigend modulo N überläuft und der Anteil ohne Fehlermeldung verfälscht wird. Genau diese Bereichsgrenze hält den Angriff auf.",
        "Π^enc из GG18 / CGGMP21: доказывает, что шифртекст Паillier K = (1+N)^k · ρ^N mod N² шифрует открытый текст k, лежащий в пределах ±2^ℓ, не раскрывая k. Это доказательство должно сопровождать каждый шаг MtA в пороговом ECDSA GG18/GG20 — без него злонамеренный участник может зашифровать значение m ≈ N так, что m·(доля контрагента) + маскировка молча переносится по модулю N, искажая долю без всякой ошибки. Именно граница диапазона останавливает эту атаку."
    ]
};
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
