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

/* i18n_algo_obf_b198.js —— b198 新增 Perl / Tcl / Awk / SQL 四门语言共 12 档
 * 顺序：zh-CN / zh-TW / en / ja / ko / fr / de / ru（与 i18n.js 的 LANGS 一致）。
 * zh-CN 由运行期 ALGOS[i].info 机械导出，不是手抄 —— t_i18n_algo 的漂移检测会逐字比对。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';
  var T = {
    "perl-obf-cmt": [
        "PERL 源码混淆（行注释擦除）：删除行注释（Perl/Tcl/Awk 的 #、SQL 的 -- 与 /* */）；字符串、正则、POD、heredoc、大括号块内的同名符号一律跳过，识别不出的上下文整段不改写。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "PERL 源碼混淆（行註釋擦除）：刪除行註釋（Perl/Tcl/Awk 的 #、SQL 的 -- 與 /* */）；字符串、正則、POD、heredoc、大括號塊內的同名符號一律跳過，識別不出的上下文整段不改寫。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "PERL source obfuscation (cmt): line-comment stripping. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "PERL そーすおふすけーしょん（cmt）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "PERL 소스 난독화(cmt): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source PERL (cmt) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "PERL Quellcode-Obfuskation (cmt): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda PERL (cmt): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "perl-obf-oct": [
        "PERL 源码混淆（八进制字符串编码）：把纯 ASCII 双引号字符串里的字符逐个改写成定长三位八进制转义，Perl/Tcl/Awk 解码后逐字节一致；含插值符号、反斜杠或非 ASCII 的字面量整条跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "PERL 源碼混淆（八進制字符串编碼）：把純 ASCII 双引號字符串裡的字符逐個改寫成定長三位八進制轉義，Perl/Tcl/Awk 解碼後逐字節一致；含插值符號、反斜槓或非 ASCII 的字面量整條跳過。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "PERL source obfuscation (oct): octal string encoding. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "PERL そーすおふすけーしょん（oct）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "PERL 소스 난독화(oct): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source PERL (oct) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "PERL Quellcode-Obfuskation (oct): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda PERL (oct): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "perl-obf-opaque": [
        "PERL 源码混淆（不透明常量）：把多位十进制整数改写成等价的 (A + B) 加法式；字符串内、浮点、前导零、版本号与字段引用全部跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "PERL 源碼混淆（不透明常量）：把多位十進制整數改寫成等價的 (A + B) 加法式；字符串內、浮點、前導零、版本號與字段引用全部跳過。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "PERL source obfuscation (opaque): opaque constant folding. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "PERL そーすおふすけーしょん（opaque）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "PERL 소스 난독화(opaque): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source PERL (opaque) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "PERL Quellcode-Obfuskation (opaque): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda PERL (opaque): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "tcl-obf-oct": [
        "TCL 源码混淆（八进制字符串编码）：把纯 ASCII 双引号字符串里的字符逐个改写成定长三位八进制转义，Perl/Tcl/Awk 解码后逐字节一致；含插值符号、反斜杠或非 ASCII 的字面量整条跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "TCL 源碼混淆（八進制字符串编碼）：把純 ASCII 双引號字符串裡的字符逐個改寫成定長三位八進制轉義，Perl/Tcl/Awk 解碼後逐字節一致；含插值符號、反斜槓或非 ASCII 的字面量整條跳過。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "TCL source obfuscation (oct): octal string encoding. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "TCL そーすおふすけーしょん（oct）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "TCL 소스 난독화(oct): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source TCL (oct) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "TCL Quellcode-Obfuskation (oct): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda TCL (oct): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "tcl-obf-hex": [
        "TCL 源码混淆（十六进制数字编码）：仅把 expr { ... } 区间内的十进制整数改写成 0x 十六进制；大括号外的数字一律不动。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "TCL 源碼混淆（十六進制數字编碼）：僅把 expr { ... } 區間內的十進制整數改寫成 0x 十六進制；大括號外的數字一律不動。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "TCL source obfuscation (hex): hex numeric encoding. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "TCL そーすおふすけーしょん（hex）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "TCL 소스 난독화(hex): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source TCL (hex) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "TCL Quellcode-Obfuskation (hex): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda TCL (hex): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "tcl-obf-cmt": [
        "TCL 源码混淆（行注释擦除）：删除行注释（Perl/Tcl/Awk 的 #、SQL 的 -- 与 /* */）；字符串、正则、POD、heredoc、大括号块内的同名符号一律跳过，识别不出的上下文整段不改写。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "TCL 源碼混淆（行註釋擦除）：刪除行註釋（Perl/Tcl/Awk 的 #、SQL 的 -- 與 /* */）；字符串、正則、POD、heredoc、大括號塊內的同名符號一律跳過，識別不出的上下文整段不改寫。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "TCL source obfuscation (cmt): line-comment stripping. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "TCL そーすおふすけーしょん（cmt）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "TCL 소스 난독화(cmt): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source TCL (cmt) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "TCL Quellcode-Obfuskation (cmt): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda TCL (cmt): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "awk-obf-cmt": [
        "AWK 源码混淆（行注释擦除）：删除行注释（Perl/Tcl/Awk 的 #、SQL 的 -- 与 /* */）；字符串、正则、POD、heredoc、大括号块内的同名符号一律跳过，识别不出的上下文整段不改写。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "AWK 源碼混淆（行註釋擦除）：刪除行註釋（Perl/Tcl/Awk 的 #、SQL 的 -- 與 /* */）；字符串、正則、POD、heredoc、大括號塊內的同名符號一律跳過，識別不出的上下文整段不改寫。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "AWK source obfuscation (cmt): line-comment stripping. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "AWK そーすおふすけーしょん（cmt）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "AWK 소스 난독화(cmt): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source AWK (cmt) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "AWK Quellcode-Obfuskation (cmt): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda AWK (cmt): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "awk-obf-oct": [
        "AWK 源码混淆（八进制字符串编码）：把纯 ASCII 双引号字符串里的字符逐个改写成定长三位八进制转义，Perl/Tcl/Awk 解码后逐字节一致；含插值符号、反斜杠或非 ASCII 的字面量整条跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "AWK 源碼混淆（八進制字符串编碼）：把純 ASCII 双引號字符串裡的字符逐個改寫成定長三位八進制轉義，Perl/Tcl/Awk 解碼後逐字節一致；含插值符號、反斜槓或非 ASCII 的字面量整條跳過。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "AWK source obfuscation (oct): octal string encoding. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "AWK そーすおふすけーしょん（oct）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "AWK 소스 난독화(oct): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source AWK (oct) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "AWK Quellcode-Obfuskation (oct): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda AWK (oct): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "awk-obf-opaque": [
        "AWK 源码混淆（不透明常量）：把多位十进制整数改写成等价的 (A + B) 加法式；字符串内、浮点、前导零、版本号与字段引用全部跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "AWK 源碼混淆（不透明常量）：把多位十進制整數改寫成等價的 (A + B) 加法式；字符串內、浮點、前導零、版本號與字段引用全部跳過。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "AWK source obfuscation (opaque): opaque constant folding. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "AWK そーすおふすけーしょん（opaque）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "AWK 소스 난독화(opaque): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source AWK (opaque) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "AWK Quellcode-Obfuskation (opaque): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda AWK (opaque): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "sql-obf-cmt": [
        "SQL 源码混淆（注释擦除）：删除行注释（Perl/Tcl/Awk 的 #、SQL 的 -- 与 /* */）；字符串、正则、POD、heredoc、大括号块内的同名符号一律跳过，识别不出的上下文整段不改写。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "SQL 源碼混淆（註釋擦除）：刪除行註釋（Perl/Tcl/Awk 的 #、SQL 的 -- 與 /* */）；字符串、正則、POD、heredoc、大括號塊內的同名符號一律跳過，識別不出的上下文整段不改寫。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "SQL source obfuscation (cmt): line-comment stripping. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "SQL そーすおふすけーしょん（cmt）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "SQL 소스 난독화(cmt): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source SQL (cmt) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "SQL Quellcode-Obfuskation (cmt): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda SQL (cmt): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "sql-obf-opaque": [
        "SQL 源码混淆（不透明常量）：把多位十进制整数改写成等价的 (A + B) 加法式；字符串内、浮点、前导零、版本号与字段引用全部跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "SQL 源碼混淆（不透明常量）：把多位十進制整數改寫成等價的 (A + B) 加法式；字符串內、浮點、前導零、版本號與字段引用全部跳過。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "SQL source obfuscation (opaque): opaque constant folding. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "SQL そーすおふすけーしょん（opaque）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "SQL 소스 난독화(opaque): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source SQL (opaque) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "SQL Quellcode-Obfuskation (opaque): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda SQL (opaque): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ],
    "sql-obf-cast": [
        "SQL 源码混淆（十六进制文本编码）：把纯 ASCII 单引号文本字面量改写成 CAST(x'十六进制字节' AS TEXT)，SQLite 解码后字符串逐字节一致；含转义单引号或非 ASCII 的字面量跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
        "SQL 源碼混淆（十六進制文本编碼）：把純 ASCII 單引號文本字面量改寫成 CAST(x'十六進制字節' AS TEXT)，SQLite 解碼後字符串逐字節一致；含轉義單引號或非 ASCII 的字面量跳過。 變換只做切片替換，不重建語法樹、不使用代碼生成器；未觸及的縮進與換行逐字節保留。輸出文件首部按該語言註釋語法寫入兩行 LsCT 署名；源文件自帶的 UTF-8 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。（繁體）",
        "SQL source obfuscation (cast): hex text literal encoding. Semantics-preserving transform built only from slice replacements, with no syntax tree rebuild or code generator. A two-line LsCT attribution is placed at the head of the output file, with any BOM or shebang kept before it. This is readability obfuscation, not encryption.",
        "SQL そーすおふすけーしょん（cast）：すらいす置換のみで意味を保ち、構文木の再構築やこーどじぇねれーたは使いません。出力先頭に二行の LsCT 署名を置きます。これは可読性の難読化であり暗号化ではありません。",
        "SQL 소스 난독화(cast): 슬라이스 교체만 사용하며 구문 트리를 재구성하지 않습니다. 출력 앞부분에 두 줄의 LsCT 서명을 넣습니다. 이것은 가독성 난독화이며 암호화가 아닙니다.",
        "Obfuscation de code source SQL (cast) : transformation preservant la semantique, uniquement par remplacements de tranches, sans reconstruire l'arbre syntaxique. Deux lignes de signature LsCT sont placees en tete du fichier. Ceci n'est pas du chiffrement.",
        "SQL Quellcode-Obfuskation (cast): semantikerhaltende Transformation nur durch Slice-Ersetzungen, ohne Neuaufbau des Syntaxbaums. Zwei Zeilen LsCT-Signatur stehen am Anfang der Ausgabe. Keine Verschlusselung.",
        "Obfuskatsiya iskhodnogo koda SQL (cast): preobrazovaniye s sokhraneniyem semantiki tolko cherez zameny srezov, bez perestroyki dereva sintaksisa. Dve stroki podpisi LsCT pomeshchayutsya v nachalo faila. Eto ne shifrovaniye."
    ]
};
  if (typeof I18N !== 'undefined' && I18N.__ALGO_TABLES) I18N.__ALGO_TABLES.push(T);
  else if (typeof window !== 'undefined' && window.I18N && window.I18N.__ALGO_TABLES) window.I18N.__ALGO_TABLES.push(T);
})();
