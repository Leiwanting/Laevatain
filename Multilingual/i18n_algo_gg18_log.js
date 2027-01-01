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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第十七片：GG18 Π^log
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由 _gen_i18n_gg18_log.js 从运行期 ALGOS[i].info 直接导出，不是手抄。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：GG18 / CGGMP21 / Π^log / Paillier / MtA / Chaum–Pedersen / Schnorr。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-logproof": [
        "GG18 / CGGMP21 的 Π^log：证明 Paillier 密文 c=Enc(x;ρ) 与 EC 点 Q=g^x 用的是【同一个 x】，且不泄露 x。结构为标准 Chaum–Pedersen（两条等式共用同一挑战）：(1+N)^z·w^N == A·c^e 且 g^z == R·Q^e。MtA 的正确性依赖它——缺了这道，c 里加密的可以是任意值，与 Q 对不上也无人发现。⚠ z 同时用于 Paillier 明文（周期 N）与 EC 标量（周期 q），【不能】按纯 Schnorr 习惯取 mod q，否则两条等式都崩。",
        "GG18 / CGGMP21 的 Π^log：證明 Paillier 密文 c=Enc(x;ρ) 與 EC 點 Q=g^x 用的是【同一個 x】，且不洩露 x。結構為標準 Chaum–Pedersen（兩條等式共用同一挑戰）：(1+N)^z·w^N == A·c^e 且 g^z == R·Q^e。MtA 的正確性依賴它——缺了這道，c 裡加密的可以是任意值，與 Q 對不上也無人發現。⚠ z 同時用於 Paillier 明文（週期 N）與 EC 標量（週期 q），【不能】按純 Schnorr 習慣取 mod q，否則兩條等式都崩。",
        "Π^log from GG18 / CGGMP21: proves that a Paillier ciphertext c = Enc(x; ρ) and an EC point Q = g^x use the *same* x, without revealing x. The structure is standard Chaum–Pedersen (two equations sharing one challenge): (1+N)^z · w^N == A · c^e and g^z == R · Q^e. MtA correctness depends on it — without this proof the value encrypted in c could be arbitrary, and nobody would notice that it does not match Q. ⚠ z is used both as a Paillier plaintext (period N) and as an EC scalar (period q); it must *not* be reduced mod q as one would in plain Schnorr, or both equations collapse.",
        "GG18 / CGGMP21 の Π^log：Paillier 暗号文 c=Enc(x;ρ) と EC 点 Q=g^x が【同じ x】を用いていることを、x を漏らさずに証明する。構造は標準的な Chaum–Pedersen（2 つの等式が同一のチャレンジを共有）：(1+N)^z·w^N == A·c^e かつ g^z == R·Q^e。MtA の正当性はこれに依存する——これが無ければ、c に暗号化された値は任意のものになり得て、Q と一致しなくても誰も気付かない。⚠ z は Paillier のプレーンテキスト（周期 N）と EC スカラー（周期 q）の両方に用いられるため、通常の Schnorr のように mod q で還元してはならない（両方の等式が崩れる）。",
        "GG18 / CGGMP21의 Π^log: Paillier 암호문 c = Enc(x; ρ)와 EC 점 Q = g^x가 【동일한 x】를 사용함을 x를 드러내지 않고 증명합니다. 구조는 표준 Chaum–Pedersen(두 등식이 하나의 챌린지를 공유): (1+N)^z·w^N == A·c^e 및 g^z == R·Q^e. MtA의 정당성은 이것에 의존합니다 — 이 증명이 없으면 c에 암호화된 값은 임의의 값이 될 수 있고, Q와 일치하지 않아도 아무도 알아차리지 못합니다. ⚠ z는 Paillier 평문(주기 N)과 EC 스칼라(주기 q) 양쪽에 사용되므로, 일반적인 Schnorr처럼 mod q로 축약해서는 안 됩니다(두 등식이 모두 무너짐).",
        "Π^log de GG18 / CGGMP21 : prouve qu’un chiffré de Paillier c = Enc(x; ρ) et un point EC Q = g^x utilisent le *même* x, sans révéler x. La structure est un Chaum–Pedersen standard (deux équations partageant un même défi) : (1+N)^z · w^N == A · c^e et g^z == R · Q^e. La correction de MtA en dépend — sans cette preuve, la valeur chiffrée dans c pourrait être arbitraire et personne ne remarquerait qu’elle ne correspond pas à Q. ⚠ z sert à la fois de clair Paillier (période N) et de scalaire EC (période q) ; il ne faut *pas* le réduire mod q comme dans un Schnorr ordinaire, sinon les deux équations s’effondrent.",
        "Π^log aus GG18 / CGGMP21: weist nach, dass ein Paillier-Chiffrat c = Enc(x; ρ) und ein EC-Punkt Q = g^x *dasselbe* x verwenden, ohne x preiszugeben. Die Struktur ist ein Standard-Chaum–Pedersen (zwei Gleichungen, ein gemeinsames Challenge): (1+N)^z · w^N == A · c^e und g^z == R · Q^e. Die Korrektheit von MtA hängt daran — ohne diesen Beweis könnte der in c verschlüsselte Wert beliebig sein, und niemandem würde auffallen, dass er nicht zu Q passt. ⚠ z wird sowohl als Paillier-Klartext (Periode N) als auch als EC-Skalar (Periode q) verwendet; es darf *nicht* wie bei gewöhnlichem Schnorr mod q reduziert werden, sonst brechen beide Gleichungen zusammen.",
        "Π^log из GG18 / CGGMP21: доказывает, что шифртекст Паillier c = Enc(x; ρ) и точка EC Q = g^x используют *один и тот же* x, не раскрывая x. Структура — стандартный Chaum–Pedersen (два уравнения с общим вызовом): (1+N)^z · w^N == A · c^e и g^z == R · Q^e. От него зависит корректность MtA — без этого доказательства зашифрованное в c значение может быть произвольным, и никто не заметит, что оно не соответствует Q. ⚠ z используется и как открытый текст Паillier (период N), и как скаляр EC (период q); его *нельзя* приводить по mod q как в обычном Schnorr, иначе оба уравнения разрушатся."
    ]
};
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
