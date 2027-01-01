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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第十九片：GG18 Π^aff-g*
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由 _gen_i18n_gg18_affstar.js 从运行期 ALGOS[i].info 直接导出，不是手抄。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：GG18 / CGGMP21 / Π^aff-g* / Paillier / MtA / Fiat–Shamir / setup-less。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-affstarproof": [
        "CGGMP21（ePrint 2021/060）附录 A.5 Figure 27 的 Π^aff-g*：与 Π^aff-g 证明【同一个关系】D = C^x ⊕ Enc(y)，但改用 κ 轮【单比特】挑战且【不依赖 Ring-Pedersen 参数】（setup-less）。⚠ 与 Π^aff-g 最易混淆的一点：本证用【两把】Paillier 公钥——C、D 在 N0 下，Y 在 N1 下。⚠ 三个代数等式对超范围的作弊者同样成立，真正抓住他的【只有范围界】。⚠ 诚实方也有约 2^{-ε} 概率被范围界误拒，本实现对该轮做拒绝重采样（标准 ZK 做法，不影响零知识性）。⚠ 论文 Figure 27 是交互式协议，本实现用标准 Fiat–Shamir 变换改为非交互；论文未规定非交互版的哈希输入格式，故该部分属于实现选择。",
        "CGGMP21（ePrint 2021/060）附錄 A.5 Figure 27 的 Π^aff-g*：與 Π^aff-g 證明【同一個關係】D = C^x ⊕ Enc(y)，但改用 κ 輪【單一位元】挑戰且【不依賴 Ring-Pedersen 參數】（setup-less）。⚠ 與 Π^aff-g 最容易混淆的一點：本證明用【兩把】Paillier 公鑰——C、D 在 N0 下，Y 在 N1 下。⚠ 三個代數等式對超出範圍的作弊者同樣成立，真正抓住他的【只有範圍界】。⚠ 誠實方也有約 2^{-ε} 機率被範圍界誤拒，本實作對該輪做拒絕重採樣（標準 ZK 做法，不影響零知識性）。⚠ 論文 Figure 27 是互動式協定，本實作用標準 Fiat–Shamir 變換改為非互動；論文未規定非互動版的雜湊輸入格式，故該部分屬於實作選擇。",
        "Π^aff-g* from CGGMP21 (ePrint 2021/060), Appendix A.5, Figure 27: proves the *same* relation as Π^aff-g, namely D = C^x ⊕ Enc(y), but uses κ rounds of *single-bit* challenges and needs *no* Ring-Pedersen parameters (setup-less). ⚠ The point most easily confused with Π^aff-g: this proof uses *two* Paillier public keys — C and D live under N0, while Y lives under N1. ⚠ All three algebraic equations hold equally for an out-of-range cheater — the range bounds are the *only* thing that catches him. ⚠ An honest prover is also rejected with probability about 2^{-ε}; this implementation re-samples that round (standard ZK practice, zero-knowledge unaffected). ⚠ Figure 27 in the paper is interactive; this implementation makes it non-interactive via the standard Fiat–Shamir transform. The paper does not specify the hash input format for the non-interactive version, so that part is an implementation choice.",
        "CGGMP21（ePrint 2021/060）付録 A.5 Figure 27 の Π^aff-g*：Π^aff-g と【同じ関係】D = C^x ⊕ Enc(y) を証明するが、κ ラウンドの【1 ビット】チャレンジを用い、Ring-Pedersen パラメータに【依存しない】（setup-less）。⚠ Π^aff-g と最も混同しやすい点：この証明は【二つの】Paillier 公開鍵を用いる——C と D は N0 の下に、Y は N1 の下にある。⚠ 三つの代数等式は範囲外の cheat 者に対しても同様に成立するため、彼を捕らえるのは【範囲界だけ】である。⚠ 正直な prover も約 2^{-ε} の確率で範囲界に拒否される；本実装はそのラウンドを再サンプリングする（標準的な ZK の手法であり、ゼロ知識性は損なわれない）。⚠ 論文の Figure 27 は対話型プロトコルであり、本実装は標準的な Fiat–Shamir 変換で非対話型にしている。論文は非対話版のハッシュ入力形式を規定していないため、その部分は実装上の選択である。",
        "CGGMP21(ePrint 2021/060) 부록 A.5 Figure 27의 Π^aff-g*: Π^aff-g와 【동일한 관계】D = C^x ⊕ Enc(y)를 증명하지만, κ 라운드의 【단일 비트】 챌린지를 사용하고 Ring-Pedersen 파라미터에 【의존하지 않습니다】(setup-less). ⚠ Π^aff-g와 가장 혼동하기 쉬운 점: 이 증명은 【두 개의】 Paillier 공개키를 사용합니다 — C와 D는 N0 아래에, Y는 N1 아래에 있습니다. ⚠ 세 개의 대수 등식은 범위를 벗어난 부정자에 대해서도 마찬가지로 성립하므로, 그를 잡는 것은 【오직 범위 경계뿐】입니다. ⚠ 정직한 prover도 약 2^{-ε} 확률로 범위 경계에 거부됩니다; 본 구현은 해당 라운드를 다시 샘플링합니다(표준 ZK 관행이며 영지식성은 영향받지 않습니다). ⚠ 논문의 Figure 27은 대화형 프로토콜이며, 본 구현은 표준 Fiat–Shamir 변환으로 비대화형으로 만듭니다. 논문은 비대화형 버전의 해시 입력 형식을 규정하지 않으므로 그 부분은 구현상의 선택입니다.",
        "Π^aff-g* de CGGMP21 (ePrint 2021/060), annexe A.5, figure 27 : prouve la *même* relation que Π^aff-g, à savoir D = C^x ⊕ Enc(y), mais emploie κ tours de défis *à un bit* et n’exige *aucun* paramètre de Ring-Pedersen (setup-less). ⚠ Le point le plus facile à confondre avec Π^aff-g : cette preuve utilise *deux* clés publiques de Paillier — C et D vivent sous N0, tandis que Y vit sous N1. ⚠ Les trois équations algébriques sont également satisfaites par un tricheur hors plage — les bornes de plage sont la *seule* chose qui le trahit. ⚠ Un prouveur honnête est lui aussi rejeté avec une probabilité d’environ 2^{-ε} ; cette implémentation rééchantillonne alors ce tour (pratique ZK standard, la divulgation nulle n’est pas affectée). ⚠ La figure 27 de l’article est interactive ; cette implémentation la rend non interactive par la transformation de Fiat–Shamir standard. L’article ne précise pas le format d’entrée de hachage pour la version non interactive : ce point relève donc d’un choix d’implémentation.",
        "Π^aff-g* aus CGGMP21 (ePrint 2021/060), Anhang A.5, Abbildung 27: weist *dieselbe* Relation nach wie Π^aff-g, nämlich D = C^x ⊕ Enc(y), verwendet jedoch κ Runden mit *Ein-Bit*-Challenges und benötigt *keine* Ring-Pedersen-Parameter (setup-less). ⚠ Der Punkt, der am leichtesten mit Π^aff-g verwechselt wird: dieser Beweis benutzt *zwei* Paillier-Öffentlichkeitschlüssel — C und D liegen unter N0, während Y unter N1 liegt. ⚠ Alle drei algebraischen Gleichungen gelten für einen Betrüger außerhalb des Bereichs ebenso — die Bereichsgrenzen sind das *Einzige*, was ihn auffliegen lässt. ⚠ Auch ein ehrlicher Beweisführer wird mit einer Wahrscheinlichkeit von etwa 2^{-ε} abgelehnt; diese Implementierung zieht jene Runde erneut (standardmäßiges ZK-Vorgehen, die Null-Wissenseigenschaft bleibt unberührt). ⚠ Abbildung 27 im Paper ist interaktiv; diese Implementierung macht sie durch die standardmäßige Fiat–Shamir-Transformation nicht-interaktiv. Das Paper legt das Hash-Eingabeformat für die nicht-interaktive Fassung nicht fest, daher ist dieser Teil eine Implementierungsentscheidung.",
        "Π^aff-g* из CGGMP21 (ePrint 2021/060), приложение A.5, рисунок 27: доказывает *то же самое* отношение, что и Π^aff-g, а именно D = C^x ⊕ Enc(y), но использует κ раундов *однобитовых* вызовов и не требует *никаких* параметров Ring-Pedersen (setup-less). ⚠ Момент, который легче всего перепутать с Π^aff-g: это доказательство использует *два* открытых ключа Паиллье — C и D живут под N0, тогда как Y живёт под N1. ⚠ Все три алгебраических уравнения выполняются и для нарушителя вне диапазона — границы диапазона — это *единственное*, что его ловит. ⚠ Честный доказывающий также отклоняется с вероятностью около 2^{-ε}; эта реализация повторно сэмплирует такой раунд (стандартная практика ZK, нулевое разглашение не нарушается). ⚠ Рисунок 27 в статье интерактивен; эта реализация делает его неинтерактивным посредством стандартного преобразования Фиата–Шамира. В статье не задан формат хеш-входа для неинтерактивной версии, поэтому эта часть является выбором реализации."
    ]
};
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
