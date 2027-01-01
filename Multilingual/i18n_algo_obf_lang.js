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

/* i18n_algo_obf_lang.js —— 第 189 批修订
 * b188 新增 12 档八语译文；b189 撤下 9 个未达标档，只保留 Shell 3 档。
 * 顺序与 i18n.js 的 LANGS 一致：zh-CN / zh-TW / en / ja / ko / fr / de / ru。
 * 用 push 注册：写成挂属性会让译文片根本不被加载而测试仍绿。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';
  var T = {
    "sh-obf-ansi": ["Shell 源码混淆（ANSI-C 引号编码）：把纯 ASCII 单引号字符串改写成 $'\\xNN...' ANSI-C 引号形式，bash 展开后逐字节一致。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。", "Shell 原始碼混淆（ANSI-C 引号编码）：把纯 ASCII 单引号字串改写成 $'\\xNN...' ANSI-C 引号形式，bash 展开后逐位元組一致。 變換只做切片替换，不重建語法樹、不使用代码生成器。输出文件首部按该语言註解语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可讀性混淆，不是加密。（繁體）", "SH source obfuscation (ansi): semantics-preserving transform built only from slice replacements or binary section re-encoding, with no syntax tree rebuild. A two-line LsCT attribution is placed at the head of the output file, or in a custom section for WASM binary output. This is readability obfuscation, not encryption.", "SH そーすおふすけーしょん（ansi）：すらいす置換またはせくしょん再えんこーどのみで意味を保ち、構文木は再構築しません。出力先頭に二行の LsCT 署名を置きます（WASM の場合は custom section）。これは可読性の難読化であり暗号化ではありません。", "SH 소스 난독화(ansi): 슬라이스 교체 또는 섹션 재인코딩만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다(WASM은 커스텀 섹션). 이것은 가독성 난독화이며 암호화가 아닙니다.", "Obfuscation de code source SH (ansi) : transformation preservant la semantique, uniquement par remplacements de tranches ou reencodage de sections, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier (section personnalisee pour WASM). Ceci n'est pas du chiffrement.", "SH Quellcode-Obfuskation (ansi): semantikerhaltende Transformation nur durch Slice-Ersetzungen bzw. Neukodierung von Sektionen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe (bei WASM in einer Custom Section). Keine Verschlusselung.", "Obfuskatsiya iskhodnogo koda SH (ansi): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov ili perekodirovaniye sektsiy, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila (dlya WASM - v polzovatelskuyu sektsiyu). Eto ne shifrovaniye."],
    "sh-obf-var": ["Shell 源码混淆（变量引用展开）：把 $name 展开为 ${name}；跳过位置参数、特殊变量与已带花括号的写法。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。", "Shell 原始碼混淆（变量引用展开）：把 $name 展开为 ${name}；跳过位置参数、特殊变量与已带花括号的写法。 變換只做切片替换，不重建語法樹、不使用代码生成器。输出文件首部按该语言註解语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可讀性混淆，不是加密。（繁體）", "SH source obfuscation (var): semantics-preserving transform built only from slice replacements or binary section re-encoding, with no syntax tree rebuild. A two-line LsCT attribution is placed at the head of the output file, or in a custom section for WASM binary output. This is readability obfuscation, not encryption.", "SH そーすおふすけーしょん（var）：すらいす置換またはせくしょん再えんこーどのみで意味を保ち、構文木は再構築しません。出力先頭に二行の LsCT 署名を置きます（WASM の場合は custom section）。これは可読性の難読化であり暗号化ではありません。", "SH 소스 난독화(var): 슬라이스 교체 또는 섹션 재인코딩만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다(WASM은 커스텀 섹션). 이것은 가독성 난독화이며 암호화가 아닙니다.", "Obfuscation de code source SH (var) : transformation preservant la semantique, uniquement par remplacements de tranches ou reencodage de sections, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier (section personnalisee pour WASM). Ceci n'est pas du chiffrement.", "SH Quellcode-Obfuskation (var): semantikerhaltende Transformation nur durch Slice-Ersetzungen bzw. Neukodierung von Sektionen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe (bei WASM in einer Custom Section). Keine Verschlusselung.", "Obfuskatsiya iskhodnogo koda SH (var): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov ili perekodirovaniye sektsiy, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila (dlya WASM - v polzovatelskuyu sektsiyu). Eto ne shifrovaniye."],
    "sh-obf-noop": ["Shell 源码混淆（空命令注入）：仅在原本就是空行或注释行的位置后插入一行空命令 :，命令序列、stdout 与退出码完全不变。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。", "Shell 原始碼混淆（空命令注入）：仅在原本就是空行或註解行的位置后插入一行空命令 :，命令序列、stdout 与退出码完全不变。 變換只做切片替换，不重建語法樹、不使用代码生成器。输出文件首部按该语言註解语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可讀性混淆，不是加密。（繁體）", "SH source obfuscation (noop): semantics-preserving transform built only from slice replacements or binary section re-encoding, with no syntax tree rebuild. A two-line LsCT attribution is placed at the head of the output file, or in a custom section for WASM binary output. This is readability obfuscation, not encryption.", "SH そーすおふすけーしょん（noop）：すらいす置換またはせくしょん再えんこーどのみで意味を保ち、構文木は再構築しません。出力先頭に二行の LsCT 署名を置きます（WASM の場合は custom section）。これは可読性の難読化であり暗号化ではありません。", "SH 소스 난독화(noop): 슬라이스 교체 또는 섹션 재인코딩만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다(WASM은 커스텀 섹션). 이것은 가독성 난독화이며 암호화가 아닙니다.", "Obfuscation de code source SH (noop) : transformation preservant la semantique, uniquement par remplacements de tranches ou reencodage de sections, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier (section personnalisee pour WASM). Ceci n'est pas du chiffrement.", "SH Quellcode-Obfuskation (noop): semantikerhaltende Transformation nur durch Slice-Ersetzungen bzw. Neukodierung von Sektionen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe (bei WASM in einer Custom Section). Keine Verschlusselung.", "Obfuskatsiya iskhodnogo koda SH (noop): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov ili perekodirovaniye sektsiy, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila (dlya WASM - v polzovatelskuyu sektsiyu). Eto ne shifrovaniye."]
  };
  if (typeof I18N !== 'undefined' && I18N.__ALGO_TABLES) I18N.__ALGO_TABLES.push(T);
  else if (typeof window !== 'undefined' && window.I18N && window.I18N.__ALGO_TABLES) window.I18N.__ALGO_TABLES.push(T);
})();
