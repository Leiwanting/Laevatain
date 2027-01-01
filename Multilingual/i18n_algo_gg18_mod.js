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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第二十二片：GG18 Π^mod
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由条目 info 原文直接导出，不是手抄。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：GG18 / CGGMP21 / Π^mod / Paillier / Blum / Jacobi / φ(N)。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-modproof": [
        "GG18 / CGGMP21 的 Π^mod：证明 Paillier 模数 N 满足 ① N=p·q 且 p、q 为不同奇素数 ② p≡q≡3 (mod 4)（N 是 Blum 整数）③ gcd(N,φ(N))=1，且不泄露 p、q。密钥生成与刷新阶段用它自证「我的模数合格」——非 Blum 或含小因子的模数会让他人有机可乘。做法：公开一个二次非剩余 W（Jacobi(W,N)=-1），对 m 个哈希派生的挑战 y_i 给出 Z_i = y_i^{N⁻¹ mod φ}（证 y_i 有 N 次根 ⇒ gcd(N,φ)=1）与 X_i = (y\'_i)^{1/4}（证四次根存在 ⇒ N 是 Blum），其中 y\'_i = (-1)^{a_i}·W^{b_i}·y_i。⚠ 两个易错点：四次根指数是 ((φ+4)/8)² 而非 (φ+4)/8；Z 的指数是 N⁻¹ mod 【φ(N)】不是 mod N。⚠ 挑战 y_i 的字节派生格式属实现选择（论文与参考实现均未规定）。",
        "GG18 / CGGMP21 的 Π^mod：證明 Paillier 模數 N 滿足 ① N=p·q 且 p、q 為不同奇素數 ② p≡q≡3 (mod 4)（N 是 Blum 整數）③ gcd(N,φ(N))=1，且不洩露 p、q。金鑰生成與重新整理階段用它自證「我的模數合格」——非 Blum 或含小因子的模數會讓他人有機可乘。做法：公開一個二次非剩餘 W（Jacobi(W,N)=-1），對 m 個雜湊派生的挑戰 y_i 給出 Z_i = y_i^{N⁻¹ mod φ}（證 y_i 有 N 次根 ⇒ gcd(N,φ)=1）與 X_i = (y'_i)^{1/4}（證四次根存在 ⇒ N 是 Blum），其中 y'_i = (-1)^{a_i}·W^{b_i}·y_i。⚠ 兩個易錯點：四次根指數是 ((φ+4)/8)² 而非 (φ+4)/8；Z 的指數是 N⁻¹ mod 【φ(N)】不是 mod N。⚠ 挑戰 y_i 的位元組派生格式屬實作選擇（論文與參考實作均未規定）。",
        "Π^mod from GG18 / CGGMP21: proves that the Paillier modulus N satisfies (i) N = p·q with p, q distinct odd primes, (ii) p ≡ q ≡ 3 (mod 4), i.e. N is a Blum integer, and (iii) gcd(N, φ(N)) = 1 — all without revealing p or q. It is used during key generation and refresh so that each party can prove its modulus is well-formed; a non-Blum modulus or one with small factors gives the other parties an opening. The prover publishes a quadratic non-residue W (Jacobi(W, N) = -1) and, for m hash-derived challenges y_i, returns Z_i = y_i^{N⁻¹ mod φ} (proving y_i has an N-th root, hence gcd(N, φ) = 1) and X_i = (y'_i)^{1/4} (proving a fourth root exists, hence N is Blum), where y'_i = (-1)^{a_i}·W^{b_i}·y_i. ⚠ Two easy mistakes: the fourth-root exponent is ((φ+4)/8)², not (φ+4)/8; and the exponent of Z is N⁻¹ mod *φ(N)*, not mod N. ⚠ The byte format used to derive the challenges y_i is an implementation choice (neither the paper nor the reference implementation fixes it).",
        "GG18 / CGGMP21 の Π^mod：Paillier 法の法 N が ① N=p·q（p、q は異なる奇素数）② p≡q≡3 (mod 4)（すなわち N は Blum 数）③ gcd(N,φ(N))=1 を満たすことを、p と q を明かさずに証明する。鍵生成・更新フェーズで「自分の法は正当である」と自証するために用いられる。Blum 数でない法や小さな因子を持つ法は、他者に付け入る隙を与える。構成：証明者は二次非剰余 W（Jacobi(W,N) = -1）を公開し、ハッシュから導出した m 個のチャレンジ y_i に対して、Z_i = y_i^{N⁻¹ mod φ}（y_i が N 乗根を持つ ⇒ gcd(N,φ)=1 を示す）と X_i = (y'_i)^{1/4}（四次根が存在する ⇒ N は Blum 数であることを示す）を返す。ただし y'_i = (-1)^{a_i}·W^{b_i}·y_i。⚠ 間違いやすい 2 点：四次根の指数は ((φ+4)/8)² であって (φ+4)/8 ではない；Z の指数は N⁻¹ mod【φ(N)】であり mod N ではない。⚠ チャレンジ y_i の導出バイト形式は実装依存である（論文にも参考実装にも規定がない）。",
        "GG18 / CGGMP21의 Π^mod: Paillier 법 N이 ① N = p·q (p, q는 서로 다른 홀수 소수) ② p ≡ q ≡ 3 (mod 4), 즉 N은 Blum 정수 ③ gcd(N, φ(N)) = 1을 만족함을 p와 q를 드러내지 않고 증명합니다. 키 생성과 새로고침 단계에서 각 참여자가 「내 법은 정상이다」라고 스스로 증명하는 데 사용됩니다. Blum 정수가 아니거나 작은 인자를 갖는 법은 다른 참여자에게 빌미를 줍니다. 구성: 증명자는 이차 비잉여 W(Jacobi(W, N) = -1)를 공개하고, 해시에서 유도된 m개의 챌린지 y_i에 대해 Z_i = y_i^{N⁻¹ mod φ}(y_i가 N제곱근을 가짐 ⇒ gcd(N, φ) = 1을 보임)와 X_i = (y'_i)^{1/4}(四次根이 존재함 ⇒ N이 Blum 정수임을 보임)를 반환합니다. 여기서 y'_i = (-1)^{a_i}·W^{b_i}·y_i. ⚠ 흔한 실수 두 가지: 四次根 지수는 (φ+4)/8이 아니라 ((φ+4)/8)²입니다; Z의 지수는 mod N이 아니라 N⁻¹ mod【φ(N)】입니다. ⚠ 챌린지 y_i의 유도 바이트 형식은 구현 선택입니다(논문과 참조 구현 모두 이를 규정하지 않음).",
        "Π^mod de GG18 / CGGMP21 : prouve que le module de Paillier N vérifie (i) N = p·q avec p, q premiers impairs distincts, (ii) p ≡ q ≡ 3 (mod 4), c’est-à-dire que N est un entier de Blum, et (iii) pgcd(N, φ(N)) = 1 — sans révéler p ni q. Il est utilisé lors de la génération et du rafraîchissement des clés pour que chaque partie prouve que son module est correctement formé ; un module non-Blum ou possédant de petits facteurs offre une prise aux autres participants. Le prouveur publie un non-résidu quadratique W (Jacobi(W, N) = -1) et, pour m défis y_i dérivés par hachage, renvoie Z_i = y_i^{N⁻¹ mod φ} (prouvant que y_i admet une racine N-ième, donc pgcd(N, φ) = 1) et X_i = (y'_i)^{1/4} (prouvant l’existence d’une racine quatrième, donc que N est de Blum), où y'_i = (-1)^{a_i}·W^{b_i}·y_i. ⚠ Deux erreurs fréquentes : l’exposant de la racine quatrième vaut ((φ+4)/8)² et non (φ+4)/8 ; et l’exposant de Z est N⁻¹ mod *φ(N)*, et non mod N. ⚠ Le format d’octets servant à dériver les défis y_i est un choix d’implémentation (ni l’article ni l’implémentation de référence ne le fixent).",
        "Π^mod aus GG18 / CGGMP21: weist nach, dass der Paillier-Modul N (i) N = p·q mit verschiedenen ungeraden Primzahlen p, q erfüllt, (ii) p ≡ q ≡ 3 (mod 4), N also eine Blum-Zahl ist, und (iii) ggT(N, φ(N)) = 1 gilt — und das, ohne p oder q preiszugeben. Er wird bei der Schlüsselerzeugung und -auffrischung verwendet, damit jede Partei beweisen kann, dass ihr Modul wohldefiniert ist; ein Nicht-Blum-Modul oder eines mit kleinen Faktoren bietet den anderen eine Angriffsfläche. Der Beweiser veröffentlicht einen quadratischen Nichtrest W (Jacobi(W, N) = -1) und liefert für m hash-abgeleitete Challenges y_i die Werte Z_i = y_i^{N⁻¹ mod φ} (belegt, dass y_i eine N-te Wurzel besitzt, also ggT(N, φ) = 1) und X_i = (y'_i)^{1/4} (belegt die Existenz einer vierten Wurzel, also dass N eine Blum-Zahl ist), wobei y'_i = (-1)^{a_i}·W^{b_i}·y_i. ⚠ Zwei häufige Fehler: Der Exponent der vierten Wurzel ist ((φ+4)/8)², nicht (φ+4)/8; und der Exponent von Z ist N⁻¹ mod *φ(N)*, nicht mod N. ⚠ Das Byteformat zur Ableitung der Challenges y_i ist eine Implementierungsentscheidung (weder das Paper noch die Referenzimplementierung legen es fest).",
        "Π^mod из GG18 / CGGMP21: доказывает, что модуль Паillier N удовлетворяет (i) N = p·q, где p, q — различные нечётные простые, (ii) p ≡ q ≡ 3 (mod 4), то есть N — число Блюма, и (iii) НОД(N, φ(N)) = 1, не раскрывая ни p, ни q. Применяется на этапе генерации и обновления ключей, чтобы каждый участник мог доказать корректность своего модуля; модуль, не являющийся числом Блюма или имеющий малые множители, даёт остальным зацепку. Доказывающий публикует квадратичный невычет W (Jacobi(W, N) = -1) и для m хеш-производных вызовов y_i возвращает Z_i = y_i^{N⁻¹ mod φ} (доказывает, что у y_i есть корень степени N, значит НОД(N, φ) = 1) и X_i = (y'_i)^{1/4} (доказывает существование корня четвёртой степени, значит N — число Блюма), где y'_i = (-1)^{a_i}·W^{b_i}·y_i. ⚠ Две частые ошибки: показатель корня четвёртой степени равен ((φ+4)/8)², а не (φ+4)/8; и показатель у Z — это N⁻¹ mod *φ(N)*, а не mod N. ⚠ Байтовый формат вывода вызовов y_i — вопрос реализации (ни статья, ни эталонная реализация его не фиксируют)."
    ]
};
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
