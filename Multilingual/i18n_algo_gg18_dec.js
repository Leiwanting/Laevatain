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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第二十一片：GG18 Π^dec
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由条目 info 原文直接导出，不是手抄。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：GG18 / CGGMP21 / Π^dec / Π^log / Paillier / Ring-Pedersen /
 *   MtA / Schnorr / Gamma。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-decproof": [
        "GG18 / CGGMP21 的 Π^dec：证明 Paillier 密文 C=Enc(y;ρ) 解密后对曲线阶取模的结果正是公开标量 X（即 X = y mod q），且不泄露 y 与 ρ。签名最后一步某方声明自己的解密份额时用它自证「解对了、没偷换」。五个量共用一个挑战：S=s^y·t^μ、T=s^α·t^ν、A=Enc(α;r)、Gamma=α mod q，响应 Z1=α+e·y、Z2=ν+e·μ、W=r·ρ^e；验证含 Ring-Pedersen 等式、Paillier 同态等式、范围界与标量一致性 Z1 ≡ e·X+Gamma (mod q)。⚠ 与 Π^log 的区别：公开值是【标量】而非 EC 点，等式落在 Z_q 上，因此无需点乘。⚠ Z1、Z2 都不取模，按 Schnorr 习惯对 Z1 取 mod q 会让两条等式一起崩。",
        "GG18 / CGGMP21 的 Π^dec：證明 Paillier 密文 C=Enc(y;ρ) 解密後對曲線階取模的結果正是公開純量 X（即 X = y mod q），且不洩露 y 與 ρ。簽名最後一步某方聲明自己的解密份額時用它自證「解對了、沒偷換」。五個量共用一個挑戰：S=s^y·t^μ、T=s^α·t^ν、A=Enc(α;r)、Gamma=α mod q，響應 Z1=α+e·y、Z2=ν+e·μ、W=r·ρ^e；驗證含 Ring-Pedersen 等式、Paillier 同態等式、範圍界與純量一致性 Z1 ≡ e·X+Gamma (mod q)。⚠ 與 Π^log 的區別：公開值是【純量】而非 EC 點，等式落在 Z_q 上，因此無需點乘。⚠ Z1、Z2 都不取模，按 Schnorr 習慣對 Z1 取 mod q 會讓兩條等式一起崩。",
        "Π^dec from GG18 / CGGMP21: proves that the value obtained by decrypting the Paillier ciphertext C = Enc(y; ρ) and reducing it modulo the curve order equals the public scalar X (i.e. X = y mod q), without revealing y or ρ. It is used in the final signing step, when a party announces its decrypted share and must prove it decrypted correctly and did not substitute another value. Five quantities share a single challenge: S = s^y·t^μ, T = s^α·t^ν, A = Enc(α; r), Gamma = α mod q; the responses are Z1 = α + e·y, Z2 = ν + e·μ, W = r·ρ^e. Verification covers the Ring-Pedersen equation, the Paillier homomorphic equation, a range bound, and the scalar consistency check Z1 ≡ e·X + Gamma (mod q). ⚠ Difference from Π^log: the public value is a *scalar*, not an EC point, so the equation lives in Z_q and no point multiplication is needed. ⚠ Neither Z1 nor Z2 is reduced; reducing Z1 mod q as in plain Schnorr would break both equations at once.",
        "GG18 / CGGMP21 の Π^dec：Paillier 暗号文 C=Enc(y;ρ) を復号して曲線位数で還元した値が公開スカラー X（すなわち X = y mod q）に等しいことを、y と ρ を漏らさずに証明する。署名の最終ステップで、ある参加者が自身の復号シェアを宣言する際に「正しく復号した、すり替えていない」ことを自証するために用いられる。5 つの量が 1 つのチャレンジを共有する：S=s^y·t^μ、T=s^α·t^ν、A=Enc(α;r)、Gamma=α mod q。応答は Z1=α+e·y、Z2=ν+e·μ、W=r·ρ^e。検証には Ring-Pedersen 等式、Paillier 同態等式、範囲制約、そしてスカラー一致性 Z1 ≡ e·X+Gamma (mod q) が含まれる。⚠ Π^log との違い：公開値は EC 点ではなく【スカラー】であり、等式は Z_q 上にあるため点乗算が不要。⚠ Z1・Z2 はどちらも還元しない。通常の Schnorr のように Z1 を mod q で還元すると 2 つの等式が同時に崩れる。",
        "GG18 / CGGMP21의 Π^dec: Paillier 암호문 C = Enc(y; ρ)를 복호화하고 곡선 위수로 환산한 값이 공개 스칼라 X(즉 X = y mod q)와 같음을 y와 ρ를 드러내지 않고 증명합니다. 서명의 마지막 단계에서 한 참여자가 자신의 복호화된 몫을 선언할 때 「올바르게 복호화했고 바꿔치지 않았다」는 것을 스스로 증명하는 데 사용됩니다. 다섯 개의 값이 하나의 챌린지를 공유합니다: S = s^y·t^μ, T = s^α·t^ν, A = Enc(α; r), Gamma = α mod q. 응답은 Z1 = α + e·y, Z2 = ν + e·μ, W = r·ρ^e. 검증에는 Ring-Pedersen 등식, Paillier 동형 등식, 범위 경계, 그리고 스칼라 일치성 Z1 ≡ e·X + Gamma (mod q)가 포함됩니다. ⚠ Π^log와의 차이: 공개값은 EC 점이 아니라 【스칼라】이므로 등식이 Z_q 위에 있고 점 곱셈이 필요하지 않습니다. ⚠ Z1과 Z2는 모두 환원하지 않습니다. 일반적인 Schnorr처럼 Z1을 mod q로 환원하면 두 등식이 동시에 무너집니다.",
        "Π^dec de GG18 / CGGMP21 : prouve que la valeur obtenue en déchiffrant le chiffré de Paillier C = Enc(y; ρ) puis en la réduisant modulo l’ordre de la courbe est exactement le scalaire public X (c’est-à-dire X = y mod q), sans révéler y ni ρ. Il est utilisé à la dernière étape de la signature, lorsqu’une partie annonce sa part déchiffrée et doit prouver qu’elle a déchiffré correctement et n’a rien substitué. Cinq quantités partagent un même défi : S = s^y·t^μ, T = s^α·t^ν, A = Enc(α; r), Gamma = α mod q ; les réponses sont Z1 = α + e·y, Z2 = ν + e·μ, W = r·ρ^e. La vérification couvre l’équation Ring-Pedersen, l’équation homomorphe de Paillier, une borne de intervalle et la cohérence scalaire Z1 ≡ e·X + Gamma (mod q). ⚠ Différence avec Π^log : la valeur publique est un *scalaire* et non un point EC, l’équation vit donc dans Z_q et aucune multiplication de point n’est nécessaire. ⚠ Ni Z1 ni Z2 ne sont réduits ; réduire Z1 mod q comme dans un Schnorr ordinaire casserait les deux équations à la fois.",
        "Π^dec aus GG18 / CGGMP21: weist nach, dass der Wert, der sich durch Entschlüsseln des Paillier-Chiffrats C = Enc(y; ρ) und anschließende Reduktion modulo der Kurvenordnung ergibt, genau der öffentliche Skalar X ist (also X = y mod q), ohne y oder ρ preiszugeben. Er wird im letzten Signaturschritt verwendet, wenn eine Partei ihren entschlüsselten Anteil bekannt gibt und beweisen muss, dass sie korrekt entschlüsselt und nichts ausgetauscht hat. Fünf Größen teilen sich ein gemeinsames Challenge: S = s^y·t^μ, T = s^α·t^ν, A = Enc(α; r), Gamma = α mod q; die Antworten sind Z1 = α + e·y, Z2 = ν + e·μ, W = r·ρ^e. Die Verifikation umfasst die Ring-Pedersen-Gleichung, die homomorphe Paillier-Gleichung, eine Intervallgrenze und die Skalar-Konsistenz Z1 ≡ e·X + Gamma (mod q). ⚠ Unterschied zu Π^log: Der öffentliche Wert ist ein *Skalar* und kein EC-Punkt, die Gleichung lebt also in Z_q und es wird keine Punktmultiplikation benötigt. ⚠ Weder Z1 noch Z2 werden reduziert; würde man Z1 wie bei gewöhnlichem Schnorr mod q reduzieren, brächen beide Gleichungen zugleich zusammen.",
        "Π^dec из GG18 / CGGMP21: доказывает, что значение, полученное расшифрованием шифртекста Паillier C = Enc(y; ρ) и приведением по модулю порядка кривой, в точности равно открытому скаляру X (то есть X = y mod q), не раскрывая ни y, ни ρ. Применяется на последнем шаге подписи, когда участник объявляет свою расшифрованную долю и должен доказать, что расшифровал корректно и ничего не подменил. Пять величин используют общий вызов: S = s^y·t^μ, T = s^α·t^ν, A = Enc(α; r), Gamma = α mod q; ответы: Z1 = α + e·y, Z2 = ν + e·μ, W = r·ρ^e. Проверка включает уравнение Ring-Pedersen, гомоморфное уравнение Паillier, границу диапазона и скалярную согласованность Z1 ≡ e·X + Gamma (mod q). ⚠ Отличие от Π^log: открытым значением является *скаляр*, а не точка EC, поэтому уравнение живёт в Z_q и умножение точки не требуется. ⚠ Ни Z1, ни Z2 не приводятся по модулю; приведение Z1 по mod q как в обычном Schnorr разрушит оба уравнения сразу."
    ]
};
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
