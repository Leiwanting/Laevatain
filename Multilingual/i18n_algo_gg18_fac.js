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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第二十五片：GG18 Π^fac
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由脚本从运行期 ALGOS[i].info 直接导出，不是手抄。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：GG18 / CGGMP21 / Π^fac / Ring-Pedersen / Paillier / Fiat–Shamir / RSA。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-nosmallfactor": [
      "CGGMP21 附录 A.4 的 Π^fac：证明 RSA 模数 N = p·q 的两个因子都【足够大】（p、q 均落在 [√N/2^ℓ, √N·2^ℓ]），且不泄露 p、q——即 N 没有小因子。门限 ECDSA 里它用在密钥生成之后：若某方的模数含小因子，别的一方就有可能把它分解掉。⚠ 三个代数等式对【任意】p、q 都成立，作弊者（例如 p 只用 128 位）同样能算出满足等式的响应，真正拒绝他的是【范围界 |z1|,|z2| ≤ 2^{ℓ+ε}·√N】。⚠ 论文里 Π^fac 是交互式协议，本实现用标准 Fiat–Shamir 改为非交互；论文与官方实现都未规定非交互版的哈希输入格式，故该部分属于实现选择。⚠ Π^fac 只需要 Ring-Pedersen 参数（Ñ,s,t），不需要 Paillier 密钥——全部运算都在 Ñ 的指数上。",
      "CGGMP21 附錄 A.4 的 Π^fac：證明 RSA 模數 N = p·q 的兩個因子都【足夠大】（p、q 均落在 [√N/2^ℓ, √N·2^ℓ]），且不洩露 p、q——即 N 沒有小因子。門限 ECDSA 裡它用在金鑰生成之後：若某一方的模數含有小因子，另一方就有可能把它分解掉。⚠ 三個代數等式對【任意】p、q 都成立，作弊者（例如 p 只取 128 位元）同樣能算出滿足等式的響應，真正拒絕他的是【範圍界 |z1|,|z2| ≤ 2^{ℓ+ε}·√N】。⚠ 論文中的 Π^fac 是互動式協議，本實作以標準 Fiat–Shamir 轉為非互動；論文與官方實作皆未規定非互動版的雜湊輸入格式，故該部分屬於實作選擇。⚠ Π^fac 只需要 Ring-Pedersen 參數（Ñ,s,t），不需要 Paillier 金鑰——全部運算都在 Ñ 的指數上。",
      "Π^fac from CGGMP21, Appendix A.4: proves that both factors of an RSA modulus N = p·q are *large enough* (both p and q lie in [√N/2^ℓ, √N·2^ℓ]) without revealing them — i.e. N has no small factors. In threshold ECDSA it is used right after key generation: if one party's modulus contains a small factor, another party may be able to factor it. ⚠ The three algebraic equations hold for *any* p and q: a cheater (say, taking p of only 128 bits) can equally produce responses satisfying them. What actually rejects him is the *range bound* |z1|,|z2| ≤ 2^{ℓ+ε}·√N. ⚠ In the paper Π^fac is interactive; this implementation makes it non-interactive via the standard Fiat–Shamir transform. Neither the paper nor the reference implementation fixes the hash input format for the non-interactive version, so that part is an implementation choice. ⚠ Π^fac needs only Ring-Pedersen parameters (Ñ,s,t), not a Paillier key — every operation lives in the exponents modulo Ñ.",
      "CGGMP21 付録 A.4 の Π^fac：RSA 法 N = p·q の二つの因子がいずれも【十分に大きい】（p と q はともに [√N/2^ℓ, √N·2^ℓ] に入る）ことを、p・q を漏らさずに証明する——すなわち N に小さな因子がないことの証明である。閾値 ECDSA では鍵生成の直後に用いられる：ある参加者の法が小さな因子を含めば、別の参加者がそれを分解できてしまう。⚠ 三つの代数等式は【任意の】p、q について成立するため、 cheat 者（例えば p を 128 ビットしか取らない）も等式を満たす応答を作れる。彼を実際に拒否するのは【範囲界 |z1|,|z2| ≤ 2^{ℓ+ε}·√N】である。⚠ 論文の Π^fac は対話型プロトコルであり、本実装は標準的な Fiat–Shamir 変換で非対話型にしている。論文も公式実装も非対話版のハッシュ入力形式を定めていないため、その部分は実装上の選択である。⚠ Π^fac は Ring-Pedersen パラメータ（Ñ,s,t）だけを必要とし、Paillier 鍵は不要である——すべての演算は Ñ を法とする指数上で行われる。",
      "CGGMP21 부록 A.4의 Π^fac: RSA 모듈러스 N = p·q의 두 인자가 모두 【충분히 큼】을 (p와 q가 모두 [√N/2^ℓ, √N·2^ℓ]에 있음) p와 q를 드러내지 않고 증명합니다 — 즉 N에 작은 인자가 없다는 증명입니다. 임계값 ECDSA에서는 키 생성 직후에 사용됩니다: 어떤 참여자의 모듈러스에 작은 인자가 있으면 다른 참여자가 그것을 인수분해할 수 있습니다. ⚠ 세 개의 대수 등식은 【임의의】 p, q에 대해 성립하므로, 부정자(예를 들어 p를 128비트만 취하는)도 등식을 만족하는 응답을 만들 수 있습니다. 그를 실제로 거부하는 것은 【범위 경계 |z1|,|z2| ≤ 2^{ℓ+ε}·√N】입니다. ⚠ 논문에서 Π^fac는 대화형 프로토콜이며, 본 구현은 표준 Fiat–Shamir 변환으로 비대화형으로 만듭니다. 논문과 공식 구현 모두 비대화형 버전의 해시 입력 형식을 정하지 않았으므로 그 부분은 구현상의 선택입니다. ⚠ Π^fac는 Ring-Pedersen 파라미터(Ñ,s,t)만 필요로 하며 Paillier 키는 필요하지 않습니다 — 모든 연산이 Ñ를 법으로 하는 지수 위에서 이루어집니다.",
      "Π^fac de CGGMP21, annexe A.4 : prouve que les deux facteurs d'un module RSA N = p·q sont *suffisamment grands* (p et q appartiennent tous deux à [√N/2^ℓ, √N·2^ℓ]) sans les divulguer — autrement dit, N n'a pas de petit facteur. Dans ECDSA à seuil, elle est employée juste après la génération des clés : si le module d'une partie contient un petit facteur, une autre partie peut parvenir à le factoriser. ⚠ Les trois équations algébriques sont satisfaites pour *n'importe quels* p et q : un tricheur (prenant par exemple p de seulement 128 bits) peut tout aussi bien produire des réponses qui les vérifient. Ce qui le rejette réellement, c'est la *borne de plage* |z1|,|z2| ≤ 2^{ℓ+ε}·√N. ⚠ Dans l'article, Π^fac est interactif ; cette implémentation la rend non interactive par la transformation de Fiat–Shamir standard. Ni l'article ni l'implémentation de référence ne fixent le format d'entrée de hachage pour la version non interactive : ce point relève donc d'un choix d'implémentation. ⚠ Π^fac n'a besoin que des paramètres de Ring-Pedersen (Ñ,s,t), pas d'une clé de Paillier — toutes les opérations se déroulent dans les exposants modulo Ñ.",
      "Π^fac aus CGGMP21, Anhang A.4: weist nach, dass beide Faktoren eines RSA-Moduls N = p·q *groß genug* sind (p und q liegen beide in [√N/2^ℓ, √N·2^ℓ]), ohne sie zu offenbaren — das heißt, N hat keine kleinen Faktoren. Im Schwellenwert-ECDSA wird es unmittelbar nach der Schlüsselerzeugung eingesetzt: Enthält der Modulus einer Partei einen kleinen Faktor, kann eine andere Partei ihn unter Umständen faktorisieren. ⚠ Die drei algebraischen Gleichungen gelten für *beliebige* p und q: Ein Betrüger (der etwa p mit nur 128 Bit wählt) kann ebenso Antworten erzeugen, die sie erfüllen. Was ihn tatsächlich zurückweist, ist die *Bereichsgrenze* |z1|,|z2| ≤ 2^{ℓ+ε}·√N. ⚠ Im Paper ist Π^fac interaktiv; diese Implementierung macht es durch die standardmäßige Fiat–Shamir-Transformation nicht-interaktiv. Weder das Paper noch die Referenzimplementierung legen das Hash-Eingabeformat für die nicht-interaktive Fassung fest, daher ist dieser Teil eine Implementierungsentscheidung. ⚠ Π^fac benötigt nur Ring-Pedersen-Parameter (Ñ,s,t) und keinen Paillier-Schlüssel — sämtliche Operationen laufen in den Exponenten modulo Ñ.",
      "Π^fac из CGGMP21, приложение A.4: доказывает, что оба множителя RSA-модуля N = p·q *достаточно велики* (p и q лежат в [√N/2^ℓ, √N·2^ℓ]), не раскрывая их — то есть у N нет малых множителей. В пороговом ECDSA это используется сразу после генерации ключей: если модуль одной стороны содержит малый множитель, другая сторона может суметь его разложить. ⚠ Три алгебраических уравнения выполняются для *любых* p и q: нарушитель (взяв, например, p всего в 128 бит) точно так же способен построить ответы, их удовлетворяющие. Что действительно его отвергает — это *граница диапазона* |z1|,|z2| ≤ 2^{ℓ+ε}·√N. ⚠ В статье Π^fac интерактивен; данная реализация делает его неинтерактивным посредством стандартного преобразования Фиата–Шамира. Ни статья, ни эталонная реализация не задают формат хеш-входа для неинтерактивной версии, поэтому эта часть является выбором реализации. ⚠ Π^fac нужны только параметры Ring-Pedersen (Ñ,s,t), ключ Паиллье не требуется — все вычисления происходят в показателях степеней по модулю Ñ."
    ]
  };
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
