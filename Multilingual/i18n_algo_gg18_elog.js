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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第二十三片：GG18 Π^elog
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由条目 info 原文直接导出，不是手抄。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：GG18 / CGGMP21 / Π^elog / ElGamal / MtA / Schnorr / Π^dec / Π^log。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-elogproof": [
        "GG18 / CGGMP21 附录 A.1 的 Π^elog：证明 ElGamal 密文 E=(L,M)=(λ·G, y·G+λ·X) 里加密的 y，与独立基点 H 下的承诺点 Y=y·H 使用的是同一个 y，且不泄露 y 与 λ。门限 ECDSA 的 MtA 之后各方持有的是「加了密的份额」，必须用这条证明把密文里的值与对外承诺的点绑死，否则参与方可对同一密文声称两个不同的 y。三条等式共用一个挑战：A=α·G、Nc=m·G+α·X、B=m·H，响应 Z=α+e·λ、U=m+e·y（均在 mod q 下）；验证 ① Z·G == A+e·L ② U·G+Z·X == Nc+e·M ③ U·H == B+e·Y。⚠ 三个易错点：Z、U 是纯标量 mod q（与 Π^dec / Π^log 的「不取模」写法相反）；基点 H 的离散对数对 G 必须未知（写成 H=2·G 会直接泄露 y，证明却照样通过）；三条等式各只覆盖一个公开分量、互不冗余。⚠ 挑战 e 的字节派生格式属实现选择。",
        "GG18 / CGGMP21 附錄 A.1 的 Π^elog：證明 ElGamal 密文 E=(L,M)=(λ·G, y·G+λ·X) 中所加密的 y，與獨立基點 H 下的承諾點 Y=y·H 使用的是同一個 y，且不洩露 y 與 λ。門限 ECDSA 的 MtA 之後各方持有的是「加了密的份額」，必須用這條證明把密文裡的值與對外承諾的點綁死，否則參與方可對同一密文聲稱兩個不同的 y。三條等式共用一個挑戰：A=α·G、Nc=m·G+α·X、B=m·H，響應 Z=α+e·λ、U=m+e·y（均在 mod q 下）；驗證 ① Z·G == A+e·L ② U·G+Z·X == Nc+e·M ③ U·H == B+e·Y。⚠ 三個易錯點：Z、U 是純純量 mod q（與 Π^dec / Π^log 的「不取模」寫法相反）；基點 H 對 G 的離散對數必須未知（寫成 H=2·G 會直接洩露 y，證明卻照樣通過）；三條等式各只覆蓋一個公開分量、互不冗餘。⚠ 挑戰 e 的位元組派生格式屬實作選擇。",
        "Π^elog from Appendix A.1 of GG18 / CGGMP21: proves that the value y encrypted in the ElGamal ciphertext E = (L, M) = (λ·G, y·G + λ·X) is the same y that appears in the commitment point Y = y·H under an independent base point H, without revealing y or λ. After the MtA step of threshold ECDSA each party holds an *encrypted* share, so this proof is needed to bind the value inside the ciphertext to the point published alongside it; otherwise a party could claim two different values of y for the same ciphertext. Three equations share one challenge: A = α·G, Nc = m·G + α·X, B = m·H, with responses Z = α + e·λ and U = m + e·y (both mod q); verification checks ① Z·G == A + e·L, ② U·G + Z·X == Nc + e·M, ③ U·H == B + e·Y. ⚠ Three easy mistakes: Z and U are plain scalars mod q (the opposite of the \"do not reduce\" rule in Π^dec / Π^log); the discrete logarithm of H with respect to G must be unknown (writing H = 2·G leaks y outright while the proof still verifies); and each of the three equations covers exactly one public component, so none of them is redundant. ⚠ The byte format used to derive the challenge e is an implementation choice.",
        "GG18 / CGGMP21 付録 A.1 の Π^elog：ElGamal 暗号文 E=(L,M)=(λ·G, y·G+λ·X) に暗号化された y が、独立な基底点 H の下でのコミットメント点 Y=y·H に用いられた y と同一であることを、y と λ を漏らさずに証明する。閾値 ECDSA の MtA の後、各参加者が持つのは【暗号化された】シェアであるため、暗号文中の値と外部に公開した点をこの証明で結び付ける必要がある。さもなければ参加者は同一の暗号文に対して異なる 2 つの y を主張できてしまう。3 つの等式が 1 つのチャレンジを共有する：A=α·G、Nc=m·G+α·X、B=m·H、応答は Z=α+e·λ、U=m+e·y（いずれも mod q）。検証は ① Z·G == A+e·L ② U·G+Z·X == Nc+e·M ③ U·H == B+e·Y。⚠ 間違いやすい 3 点：Z、U は純粋なスカラー mod q である（Π^dec / Π^log の「還元しない」規則とは逆）；基底点 H の G に関する離散対数は未知でなければならない（H=2·G とすると y が丸ごと漏れるのに証明は通ってしまう）；3 つの等式はそれぞれ公開値 1 個のみを対象とし、互いに冗長ではない。⚠ チャレンジ e の導出バイト形式は実装依存である。",
        "GG18 / CGGMP21 부록 A.1의 Π^elog: ElGamal 암호문 E = (L, M) = (λ·G, y·G + λ·X)에 암호화된 y가 독립적인 기준점 H 아래의 커밋먼트 점 Y = y·H에 사용된 y와 동일함을 y와 λ를 드러내지 않고 증명합니다. 임계값 ECDSA의 MtA 이후 각 참여자가 갖는 것은 【암호화된】몫이므로, 이 증명으로 암호문 속 값과 함께 공개된 점을 묶어 두어야 합니다. 그렇지 않으면 참여자가 같은 암호문에 대해 서로 다른 두 y를 주장할 수 있습니다. 세 등식이 하나의 챌린지를 공유합니다: A = α·G, Nc = m·G + α·X, B = m·H, 응답은 Z = α + e·λ, U = m + e·y(모두 mod q). 검증은 ① Z·G == A + e·L ② U·G + Z·X == Nc + e·M ③ U·H == B + e·Y. ⚠ 흔한 실수 세 가지: Z와 U는 순수한 스칼라 mod q입니다(Π^dec / Π^log의 「환원하지 않음」규칙과 반대); 기준점 H의 G에 대한 이산대수는 알려지지 않아야 합니다(H = 2·G로 두면 증명은 통과하는데 y가 그대로 유출됩니다); 세 등식은 각각 공개값 정확히 하나만을 다루므로 어느 것도 중복되지 않습니다. ⚠ 챌린지 e의 유도 바이트 형식은 구현 선택입니다.",
        "Π^elog de l’annexe A.1 de GG18 / CGGMP21 : prouve que la valeur y chiffrée dans le chiffré ElGamal E = (L, M) = (λ·G, y·G + λ·X) est la même que celle du point d’engagement Y = y·H construit sur un point base indépendant H, sans révéler y ni λ. Après l’étape MtA du ECDSA à seuil, chaque partie détient une part *chiffrée* ; cette preuve est donc nécessaire pour lier la valeur contenue dans le chiffré au point publié à côté, faute de quoi une partie pourrait revendiquer deux valeurs différentes de y pour un même chiffré. Trois équations partagent un même défi : A = α·G, Nc = m·G + α·X, B = m·H, avec les réponses Z = α + e·λ et U = m + e·y (toutes deux mod q) ; la vérification contrôle ① Z·G == A + e·L, ② U·G + Z·X == Nc + e·M, ③ U·H == B + e·Y. ⚠ Trois erreurs fréquentes : Z et U sont de simples scalaires mod q (le contraire de la règle « ne pas réduire » de Π^dec / Π^log) ; le logarithme discret de H par rapport à G doit être inconnu (écrire H = 2·G divulgue y directement alors que la preuve reste valide) ; et chacune des trois équations ne porte que sur une seule composante publique, aucune n’est donc redondante. ⚠ Le format d’octets servant à dériver le défi e est un choix d’implémentation.",
        "Π^elog aus Anhang A.1 von GG18 / CGGMP21: weist nach, dass der im ElGamal-Chiffrat E = (L, M) = (λ·G, y·G + λ·X) verschlüsselte Wert y derselbe ist wie der im Commitment-Punkt Y = y·H über einem unabhängigen Basispunkt H verwendete Wert y, ohne y oder λ preiszugeben. Nach dem MtA-Schritt des Schwellwert-ECDSA hält jede Partei einen *verschlüsselten* Anteil; diese Proof wird benötigt, um den Wert im Chiffrat an den parallel veröffentlichten Punkt zu binden, da eine Partei sonst für dasselbe Chiffrat zwei verschiedene y behaupten könnte. Drei Gleichungen teilen sich ein Challenge: A = α·G, Nc = m·G + α·X, B = m·H, mit den Antworten Z = α + e·λ und U = m + e·y (jeweils mod q); die Verifikation prüft ① Z·G == A + e·L, ② U·G + Z·X == Nc + e·M, ③ U·H == B + e·Y. ⚠ Drei häufige Fehler: Z und U sind gewöhnliche Skalare mod q (das Gegenteil der „nicht reduzieren“-Regel von Π^dec / Π^log); der diskrete Logarithmus von H bezüglich G muss unbekannt sein (H = 2·G zu setzen gibt y direkt preis, während der Beweis trotzdem durchgeht); und jede der drei Gleichungen betrifft genau eine öffentliche Komponente, keine ist also überflüssig. ⚠ Das Byteformat zur Ableitung des Challenges e ist eine Implementierungsentscheidung.",
        "Π^elog из приложения A.1 GG18 / CGGMP21: доказывает, что значение y, зашифрованное в шифртексте ElGamal E = (L, M) = (λ·G, y·G + λ·X), совпадает со значением y в точке-обязательстве Y = y·H относительно независимого базисного пункта H, не раскрывая ни y, ни λ. После шага MtA порогового ECDSA каждый участник владеет *зашифрованной* долей, поэтому это доказательство необходимо, чтобы связать значение внутри шифртекста с опубликованной рядом точкой; иначе участник мог бы объявить два разных y для одного и того же шифртекста. Три уравнения используют общий вызов: A = α·G, Nc = m·G + α·X, B = m·H; ответы Z = α + e·λ и U = m + e·y (оба по mod q). Проверка: ① Z·G == A + e·L, ② U·G + Z·X == Nc + e·M, ③ U·H == B + e·Y. ⚠ Три частые ошибки: Z и U — обычные скаляры по mod q (в отличие от правила «не приводить» в Π^dec / Π^log); дискретный логарифм H относительно G должен быть неизвестен (запись H = 2·G напрямую раскрывает y, хотя доказательство при этом проходит); и каждое из трёх уравнений проверяет ровно одну открытую компоненту, так что ни одно из них не избыточно. ⚠ Байтовый формат вывода вызова e — вопрос реализации."
    ]
};
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
