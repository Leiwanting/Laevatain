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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第十八片：GG18 Π^aff-g
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由 _gen_i18n_gg18_aff.js 从运行期 ALGOS[i].info 直接导出，不是手抄。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：GG18 / CGGMP21 / Π^aff-g / Paillier / MtA / Ring-Pedersen。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-affproof": [
        "GG18 / CGGMP21 的 Π^aff-g：证明对输入密文 C 做的仿射变换 D = C^x ⊕ Enc(y) 确实是用【同一个 x】和【同一个 y】完成的，且不泄露二者；同时证明 |x|、|y| 落在承诺范围内。七个检查项：挑战自洽、两个范围界、EC 等式 g^z1 == R·X^e、仿射等式 C^z1·(1+N)^z2·w^N == A·D^e、Y 等式、以及两侧 Ring-Pedersen 等式。⚠ 五个代数等式对超范围的作弊者同样成立，真正抓住他的【只有范围界】。⚠ 范围界实际保证的是 |x| ≲ 2^{ℓ+ε}/q，而非精确 ±2^ℓ；ℓ=256、ε=384 时约为 2^640，远小于 1024 位的 N，足以杜绝 MtA 里的 mod N 静默回绕——这才是它的真实用途。",
        "GG18 / CGGMP21 的 Π^aff-g：證明對輸入密文 C 做的仿射變換 D = C^x ⊕ Enc(y) 確實是用【同一個 x】與【同一個 y】完成的，且不洩露二者；同時證明 |x|、|y| 落在承諾範圍內。七個檢查項：挑戰自洽、兩個範圍界、EC 等式 g^z1 == R·X^e、仿射等式 C^z1·(1+N)^z2·w^N == A·D^e、Y 等式、以及兩側 Ring-Pedersen 等式。⚠ 五個代數等式對超範圍的作弊者同樣成立，真正抓住他的【只有範圍界】。⚠ 範圍界實際保證的是 |x| ≲ 2^{ℓ+ε}/q，而非精確 ±2^ℓ；ℓ=256、ε=384 時約為 2^640，遠小於 1024 位的 N，足以杜絕 MtA 裡的 mod N 靜默回繞——這才是它的真實用途。",
        "Π^aff-g from GG18 / CGGMP21: proves that the affine transform D = C^x ⊕ Enc(y) applied to an input ciphertext C really used the *same* x and the *same* y, without revealing either; it also proves that |x| and |y| lie inside the committed range. Seven checks: challenge consistency, two range bounds, the EC equation g^z1 == R · X^e, the affine equation C^z1 · (1+N)^z2 · w^N == A · D^e, the Y equation, and the two Ring-Pedersen equations. ⚠ All five algebraic equations hold equally for an out-of-range cheater — the range bounds are the *only* thing that catches him. ⚠ The bounds actually guarantee |x| ≲ 2^{ℓ+ε}/q, not exactly ±2^ℓ; at ℓ=256, ε=384 that is about 2^640, far below a 1024-bit N, which is enough to rule out silent mod-N wraparound in MtA — that is its real purpose.",
        "GG18 / CGGMP21 の Π^aff-g：入力暗号文 C に対するアフィン変換 D = C^x ⊕ Enc(y) が、本当に【同じ x】と【同じ y】で行われたことを、両者を漏らさずに証明する。同時に |x|、|y| がコミット範囲内にあることも証明する。検査項目は七つ：チャレンジの自己整合性、二つの範囲界、EC 等式 g^z1 == R·X^e、アフィン等式 C^z1·(1+N)^z2·w^N == A·D^e、Y 等式、および両側の Ring-Pedersen 等式。⚠ 五つの代数等式は範囲外の cheat 者に対しても同樣に成立するため、彼を捕らえるのは【範囲界だけ】である。⚠ 範囲界が実際に保証するのは |x| ≲ 2^{ℓ+ε}/q であって、厳密な ±2^ℓ ではない。ℓ=256、ε=384 なら約 2^640 であり、1024 ビットの N より十分小さく、MtA における mod N の暗黙の回り込みを防ぐには足りる——これが本来の用途である。",
        "GG18 / CGGMP21의 Π^aff-g: 입력 암호문 C에 대한 아핀 변환 D = C^x ⊕ Enc(y)가 실제로 【동일한 x】와 【동일한 y】로 수행되었음을 둘 다 드러내지 않고 증명합니다. 동시에 |x|와 |y|가 커밋된 범위 안에 있음도 증명합니다. 검사 항목은 일곱 가지: 챌린지 자기 일관성, 두 개의 범위 경계, EC 등식 g^z1 == R·X^e, 아핀 등식 C^z1·(1+N)^z2·w^N == A·D^e, Y 등식, 그리고 양쪽 Ring-Pedersen 등식. ⚠ 다섯 개의 대수 등식은 범위를 벗어난 부정자에 대해서도 마찬가지로 성립하므로, 그를 잡는 것은 【오직 범위 경계뿐】입니다. ⚠ 범위 경계가 실제로 보장하는 것은 정확한 ±2^ℓ이 아니라 |x| ≲ 2^{ℓ+ε}/q입니다. ℓ=256, ε=384이면 약 2^640으로 1024비트 N보다 훨씬 작아, MtA에서의 mod N 조용한 랩어라운드를 막기에 충분합니다 — 이것이 본래의 용도입니다.",
        "Π^aff-g de GG18 / CGGMP21 : prouve que la transformation affine D = C^x ⊕ Enc(y) appliquée à un chiffré d’entrée C a bien utilisé le *même* x et le *même* y, sans révéler l’un ni l’autre ; elle prouve aussi que |x| et |y| sont dans la plage engagée. Sept vérifications : cohérence du défi, deux bornes de plage, l’équation EC g^z1 == R · X^e, l’équation affine C^z1 · (1+N)^z2 · w^N == A · D^e, l’équation Y, et les deux équations de Ring-Pedersen. ⚠ Les cinq équations algébriques sont également satisfaites par un tricheur hors plage — les bornes de plage sont la *seule* chose qui le trahit. ⚠ Les bornes garantissent en fait |x| ≲ 2^{ℓ+ε}/q, et non exactement ±2^ℓ ; à ℓ=256, ε=384 cela vaut environ 2^640, bien en dessous d’un N de 1024 bits, ce qui suffit à exclure tout bouclage silencieux mod N dans MtA — tel est son véritable objet.",
        "Π^aff-g aus GG18 / CGGMP21: weist nach, dass die affine Transformation D = C^x ⊕ Enc(y) auf ein Eingangschiffrat C tatsächlich mit *demselben* x und *demselben* y ausgeführt wurde, ohne eines von beiden preiszugeben; zugleich wird nachgewiesen, dass |x| und |y| im zugesagten Bereich liegen. Sieben Prüfungen: Challenge-Konsistenz, zwei Bereichsgrenzen, die EC-Gleichung g^z1 == R · X^e, die affine Gleichung C^z1 · (1+N)^z2 · w^N == A · D^e, die Y-Gleichung und die beiden Ring-Pedersen-Gleichungen. ⚠ Alle fünf algebraischen Gleichungen gelten für einen Betrüger außerhalb des Bereichs ebenso — die Bereichsgrenzen sind das *Einzige*, was ihn auffliegen lässt. ⚠ Die Grenzen garantieren tatsächlich |x| ≲ 2^{ℓ+ε}/q und nicht exakt ±2^ℓ; bei ℓ=256, ε=384 sind das etwa 2^640, weit unter einem 1024-Bit-N, genug um stilles mod-N-Wraparound in MtA auszuschließen — das ist ihr eigentlicher Zweck.",
        "Π^aff-g из GG18 / CGGMP21: доказывает, что аффинное преобразование D = C^x ⊕ Enc(y), применённое к входному шифртексту C, действительно выполнено с *одним и тем же* x и *одним и тем же* y, не раскрывая ни того, ни другого; одновременно доказывается, что |x| и |y| лежат внутри заявленного диапазона. Семь проверок: согласованность вызова, две границы диапазона, уравнение EC g^z1 == R · X^e, аффинное уравнение C^z1 · (1+N)^z2 · w^N == A · D^e, уравнение Y и два уравнения Ring-Pedersen. ⚠ Все пять алгебраических уравнений выполняются и для нарушителя вне диапазона — границы диапазона — это *единственное*, что его ловит. ⚠ Границы фактически гарантируют |x| ≲ 2^{ℓ+ε}/q, а не точное ±2^ℓ; при ℓ=256, ε=384 это примерно 2^640, что намного меньше 1024-битного N и достаточно, чтобы исключить тихое свёртывание по mod N в MtA — в этом и состоит его реальное назначение."
    ]
};
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
