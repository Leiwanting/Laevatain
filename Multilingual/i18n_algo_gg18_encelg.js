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

/* i18n_algo —— 算法说明（ALGOS[i].info）多语言，第二十七片：CGGMP24 Π^enc-elg
 *
 * 与 i18n_algo.js 同机制：按条目 id 建表，增量覆盖，未收录的回退中文原文。
 * 数组顺序 zh-CN / zh-TW / en / ja / ko / fr / de / ru（8 列）；后加语言越界时回退英文，不机翻。
 *
 * ⚠ zh-CN 那一格由脚本从运行期 ALGOS[i].info 直接导出，不是手抄。
 *   testscript/t_i18n_algo.js 会逐字比对，算法说明一改而译文没跟上就会报「原文漂移」。
 *
 * ⚠ 专有名词不翻：CGGMP24 / Π^enc-elg / Ring-Pedersen / Paillier / ElGamal /
 *   Fiat–Shamir / MtA / paillier-zk。
 *
 * ⚠ 出处标注必须写 CGGMP24，不能写 ePrint 2021/060 ——
 *   Π^enc-elg 属于 2021/060 的后续版本论文，官方 crate 文件头写的是
 *   "Called Пenc-elg or Renc-elg in the CGGMP24 paper"。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';

  var INFO = {
    "gg18-encelg-proof": [
      "CGGMP24 的 Π^enc-elg：证明一个 Paillier 密文 C 所加密的明文 x 落在 ±2^ℓ 内，同时证明椭圆曲线点 X = (a·b + x)·G 确由同一个 x 构成，全程不泄露 x、a、b。规格逐字取自官方实现 paillier-zk 的 paillier_encryption_in_range_with_el_gamal 模块。用途：门限 ECDSA 签名阶段把「密文里的值」与「曲线点里的值」绑定——缺了它，证明方可以让密文与曲线点各用一个不同的 x，MtA 的结果被带偏而无人发现。",
      "CGGMP24 的 Π^enc-elg：證明一個 Paillier 密文 C 所加密的明文 x 落在 ±2^ℓ 內，同時證明橢圓曲線點 X = (a·b + x)·G 確由同一個 x 構成，全程不洩露 x、a、b。規格逐字取自官方實作 paillier-zk 的 paillier_encryption_in_range_with_el_gamal 模組。用途：門限 ECDSA 簽章階段把「密文裡的值」與「曲線點裡的值」綁定——缺少它，證明方可以讓密文與曲線點各自使用不同的 x，MtA 的結果被帶偏而無人發現。",
      "Π^enc-elg from CGGMP24: proves that the plaintext x encrypted in a Paillier ciphertext C lies within ±2^ℓ, and at the same time that the elliptic-curve point X = (a·b + x)·G is built from that very same x — all without revealing x, a or b. The specification is taken verbatim from the paillier_encryption_in_range_with_el_gamal module of the reference implementation paillier-zk. Use: during threshold ECDSA signing it binds *the value inside the ciphertext* to *the value inside the curve point*. Without it, a prover could use one x in the ciphertext and a different one in the point, skewing the MtA result with nobody noticing.",
      "CGGMP24 の Π^enc-elg：Paillier 暗号文 C に暗号化された平文 x が ±2^ℓ の範囲にあることと、楕円曲線点 X = (a·b + x)·G がまさに同じ x から構成されていることを、x・a・b を一切漏らさずに証明する。仕様は公式実装 paillier-zk の paillier_encryption_in_range_with_el_gamal モジュールから逐語的に採録した。用途：閾値 ECDSA の署名フェーズで「暗号文中の値」と「曲線点中の値」を結び付ける——これが無ければ、証明者は暗号文と曲線点に別々の x を使え、MtA の結果が誰にも気付かれずに狂わされる。",
      "CGGMP24의 Π^enc-elg: Paillier 암호문 C에 암호화된 평문 x가 ±2^ℓ 범위에 있음을, 동시에 타원곡선 점 X = (a·b + x)·G가 바로 그 동일한 x로 구성되었음을 x·a·b를 전혀 드러내지 않고 증명합니다. 사양은 공식 구현 paillier-zk의 paillier_encryption_in_range_with_el_gamal 모듈에서 글자 그대로 가져왔습니다. 용도: 임계값 ECDSA 서명 단계에서 「암호문 속 값」과 「곡선 점 속 값」을 묶습니다 — 이것이 없으면 증명자는 암호문과 곡선 점에 서로 다른 x를 사용할 수 있고, MtA 결과가 아무도 모르게 어긋납니다.",
      "Π^enc-elg de CGGMP24 : prouve que le texte clair x chiffré dans un chiffré de Paillier C appartient à ±2^ℓ, et en même temps que le point de courbe elliptique X = (a·b + x)·G est construit à partir de ce même x — le tout sans divulguer x, a ni b. La spécification est reprise mot pour mot du module paillier_encryption_in_range_with_el_gamal de l'implémentation de référence paillier-zk. Usage : pendant la signature ECDSA à seuil, elle lie *la valeur contenue dans le chiffré* à *la valeur contenue dans le point de courbe*. Sans elle, un prouveur pourrait employer un x dans le chiffré et un autre dans le point, faussant le résultat de MtA sans que personne ne le remarque.",
      "Π^enc-elg aus CGGMP24: weist nach, dass der in einem Paillier-Chiffrat C verschlüsselte Klartext x innerhalb von ±2^ℓ liegt, und zugleich, dass der elliptische Kurvenpunkt X = (a·b + x)·G aus genau diesem x gebildet ist — ohne x, a oder b preiszugeben. Die Spezifikation ist dem Modul paillier_encryption_in_range_with_el_gamal der Referenzimplementierung paillier-zk Wort für Wort entnommen. Zweck: Beim Schwellenwert-ECDSA-Signieren bindet es *den Wert im Chiffrat* an *den Wert im Kurvenpunkt*. Ohne es könnte ein Beweisführer im Chiffrat ein anderes x verwenden als im Punkt und so das MtA-Ergebnis verfälschen, ohne dass jemand es bemerkt.",
      "Π^enc-elg из CGGMP24: доказывает, что открытый текст x, зашифрованный в шифротексте Пайе C, лежит в пределах ±2^ℓ, и одновременно что точка эллиптической кривой X = (a·b + x)·G построена ровно из того же самого x — при этом x, a и b не раскрываются. Спецификация взята дословно из модуля paillier_encryption_in_range_with_el_gamal эталонной реализации paillier-zk. Применение: на этапе подписи в пороговом ECDSA он связывает *значение внутри шифротекста* с *значением внутри точки кривой*. Без него доказывающий мог бы использовать одно x в шифротексте и другое в точке, из-за чего результат MtA искажается незаметно для всех."
    ]
  };
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
