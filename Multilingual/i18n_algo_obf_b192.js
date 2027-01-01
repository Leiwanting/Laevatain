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

/* i18n_algo_obf_b192.js —— b192 Rust/PHP 六档挂回 + WASM swap/pad 两档的八语译文
 * 顺序：zh-CN / zh-TW / en / ja / ko / fr / de / ru；zh-CN 逐字取自运行时 INFO_LANG 原文。
 * 用 push 注册：挂属性会让译文片不被加载而测试仍绿（b187 栽过）。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';
  var INFO = {
  "rust-obf-min": [
    "Rust 源码混淆（词法压缩）：删除 // 与 /* */ 注释，未触及的缩进、换行与字符串逐字节保留；不改名、不动控制流。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "原始碼混淆（語意等價變換）：僅做切片替換，不重建語法樹、不使用程式碼產生器；未變更的縮排與換行逐位元組保留。輸出檔案首部依該語言註解語法寫入兩行 LsCT 署名，原檔既有的 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。",
    "Source obfuscation (semantics-preserving): slice replacements only, with no syntax tree reconstruction or code generator; untouched indentation and line breaks are preserved byte for byte. The output file begins with two LsCT attribution lines in the comment syntax of this language; any existing BOM or #! shebang stays before them. This is readability obfuscation, not encryption.",
    "ソースコードの難読化（意味を保つ変換）：構文木の再構築やコード生成器は使わず、スライス置換のみを行います。未変更のインデントと改行はバイト単位で保持されます。出力ファイルの先頭に、この言語のコメント構文で LsCT 署名の 2 行を挿入し、既存の BOM や #! shebang はその前に残します。これは読みにくさによる難読化であり、暗号化ではありません。",
    "소스 코드 난독화(의미 보존 변환): 구문 트리 재구성이나 코드 생성기 없이 슬라이스 치환만 사용하며, 변경되지 않은 들여쓰기와 줄바꿈은 바이트 단위로 유지됩니다. 출력 파일 맨 앞에 해당 언어의 주석 문법으로 LsCT 서명 두 줄을 삽입하고, 기존 BOM이나 #! shebang은 그 앞에 남습니다. 이는 가독성 난독화이며 암호화가 아닙니다.",
    "Obfuscation de code source (transformation préservant la sémantique) : uniquement des remplacements de tranches, sans reconstruction d’arbre syntaxique ni générateur de code ; l’indentation et les sauts de ligne non modifiés sont conservés octet par octet. Le fichier de sortie commence par deux lignes d’attribution LsCT dans la syntaxe de commentaire du langage ; un BOM ou un #! shebang existant reste avant elles. C’est une obfuscation de lisibilité, pas un chiffrement.",
    "Quelltext-Obfuskierung (semantikerhaltende Transformation): ausschließlich Bereichsersetzungen, ohne Syntaxbaum-Rekonstruktion und ohne Code-Generator; unveränderte Einrückungen und Zeilenumbrüche bleiben byteweise erhalten. Die Ausgabedatei beginnt mit zwei LsCT-Attributionszeilen in der Kommentarsyntax dieser Sprache; ein vorhandenes BOM oder ein #! shebang bleibt davor. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung.",
    "Обфускация исходного кода (преобразование, сохраняющее семантику): только замены фрагментов, без восстановления синтаксического дерева и генератора кода; неизменённые отступы и переводы строк сохраняются побайтно. Выходной файл начинается с двух строк атрибуции LsCT в синтаксисе комментариев этого языка; имеющиеся BOM или #! shebang остаются перед ними. Это обфускация читаемости, а не шифрование."
  ],
  "rust-obf-concat": [
    "Rust 源码混淆（字符串拆分）：把纯 ASCII 字符串字面量改写成 concat!(\"前半\", \"后半\")，concat! 仍产生同类型静态字符串切片。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "原始碼混淆（語意等價變換）：僅做切片替換，不重建語法樹、不使用程式碼產生器；未變更的縮排與換行逐位元組保留。輸出檔案首部依該語言註解語法寫入兩行 LsCT 署名，原檔既有的 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。",
    "Source obfuscation (semantics-preserving): slice replacements only, with no syntax tree reconstruction or code generator; untouched indentation and line breaks are preserved byte for byte. The output file begins with two LsCT attribution lines in the comment syntax of this language; any existing BOM or #! shebang stays before them. This is readability obfuscation, not encryption.",
    "ソースコードの難読化（意味を保つ変換）：構文木の再構築やコード生成器は使わず、スライス置換のみを行います。未変更のインデントと改行はバイト単位で保持されます。出力ファイルの先頭に、この言語のコメント構文で LsCT 署名の 2 行を挿入し、既存の BOM や #! shebang はその前に残します。これは読みにくさによる難読化であり、暗号化ではありません。",
    "소스 코드 난독화(의미 보존 변환): 구문 트리 재구성이나 코드 생성기 없이 슬라이스 치환만 사용하며, 변경되지 않은 들여쓰기와 줄바꿈은 바이트 단위로 유지됩니다. 출력 파일 맨 앞에 해당 언어의 주석 문법으로 LsCT 서명 두 줄을 삽입하고, 기존 BOM이나 #! shebang은 그 앞에 남습니다. 이는 가독성 난독화이며 암호화가 아닙니다.",
    "Obfuscation de code source (transformation préservant la sémantique) : uniquement des remplacements de tranches, sans reconstruction d’arbre syntaxique ni générateur de code ; l’indentation et les sauts de ligne non modifiés sont conservés octet par octet. Le fichier de sortie commence par deux lignes d’attribution LsCT dans la syntaxe de commentaire du langage ; un BOM ou un #! shebang existant reste avant elles. C’est une obfuscation de lisibilité, pas un chiffrement.",
    "Quelltext-Obfuskierung (semantikerhaltende Transformation): ausschließlich Bereichsersetzungen, ohne Syntaxbaum-Rekonstruktion und ohne Code-Generator; unveränderte Einrückungen und Zeilenumbrüche bleiben byteweise erhalten. Die Ausgabedatei beginnt mit zwei LsCT-Attributionszeilen in der Kommentarsyntax dieser Sprache; ein vorhandenes BOM oder ein #! shebang bleibt davor. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung.",
    "Обфускация исходного кода (преобразование, сохраняющее семантику): только замены фрагментов, без восстановления синтаксического дерева и генератора кода; неизменённые отступы и переводы строк сохраняются побайтно. Выходной файл начинается с двух строк атрибуции LsCT в синтаксисе комментариев этого языка; имеющиеся BOM или #! shebang остаются перед ними. Это обфускация читаемости, а не шифрование."
  ],
  "rust-obf-radix": [
    "Rust 源码混淆（进制数字编码）：把纯十进制整数字面量改写为 0x 十六进制；字符串内、浮点、带前导零的数字全部跳过。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "原始碼混淆（語意等價變換）：僅做切片替換，不重建語法樹、不使用程式碼產生器；未變更的縮排與換行逐位元組保留。輸出檔案首部依該語言註解語法寫入兩行 LsCT 署名，原檔既有的 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。",
    "Source obfuscation (semantics-preserving): slice replacements only, with no syntax tree reconstruction or code generator; untouched indentation and line breaks are preserved byte for byte. The output file begins with two LsCT attribution lines in the comment syntax of this language; any existing BOM or #! shebang stays before them. This is readability obfuscation, not encryption.",
    "ソースコードの難読化（意味を保つ変換）：構文木の再構築やコード生成器は使わず、スライス置換のみを行います。未変更のインデントと改行はバイト単位で保持されます。出力ファイルの先頭に、この言語のコメント構文で LsCT 署名の 2 行を挿入し、既存の BOM や #! shebang はその前に残します。これは読みにくさによる難読化であり、暗号化ではありません。",
    "소스 코드 난독화(의미 보존 변환): 구문 트리 재구성이나 코드 생성기 없이 슬라이스 치환만 사용하며, 변경되지 않은 들여쓰기와 줄바꿈은 바이트 단위로 유지됩니다. 출력 파일 맨 앞에 해당 언어의 주석 문법으로 LsCT 서명 두 줄을 삽입하고, 기존 BOM이나 #! shebang은 그 앞에 남습니다. 이는 가독성 난독화이며 암호화가 아닙니다.",
    "Obfuscation de code source (transformation préservant la sémantique) : uniquement des remplacements de tranches, sans reconstruction d’arbre syntaxique ni générateur de code ; l’indentation et les sauts de ligne non modifiés sont conservés octet par octet. Le fichier de sortie commence par deux lignes d’attribution LsCT dans la syntaxe de commentaire du langage ; un BOM ou un #! shebang existant reste avant elles. C’est une obfuscation de lisibilité, pas un chiffrement.",
    "Quelltext-Obfuskierung (semantikerhaltende Transformation): ausschließlich Bereichsersetzungen, ohne Syntaxbaum-Rekonstruktion und ohne Code-Generator; unveränderte Einrückungen und Zeilenumbrüche bleiben byteweise erhalten. Die Ausgabedatei beginnt mit zwei LsCT-Attributionszeilen in der Kommentarsyntax dieser Sprache; ein vorhandenes BOM oder ein #! shebang bleibt davor. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung.",
    "Обфускация исходного кода (преобразование, сохраняющее семантику): только замены фрагментов, без восстановления синтаксического дерева и генератора кода; неизменённые отступы и переводы строк сохраняются побайтно. Выходной файл начинается с двух строк атрибуции LsCT в синтаксисе комментариев этого языка; имеющиеся BOM или #! shebang остаются перед ними. Это обфускация читаемости, а не шифрование."
  ],
  "php-obf-xstr": [
    "PHP 源码混淆（十六进制字符串）：把双引号字符串里的 ASCII 字符逐个改写成 \\xNN 转义；含变量插值或反斜杠的字面量跳过。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "原始碼混淆（語意等價變換）：僅做切片替換，不重建語法樹、不使用程式碼產生器；未變更的縮排與換行逐位元組保留。輸出檔案首部依該語言註解語法寫入兩行 LsCT 署名，原檔既有的 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。",
    "Source obfuscation (semantics-preserving): slice replacements only, with no syntax tree reconstruction or code generator; untouched indentation and line breaks are preserved byte for byte. The output file begins with two LsCT attribution lines in the comment syntax of this language; any existing BOM or #! shebang stays before them. This is readability obfuscation, not encryption.",
    "ソースコードの難読化（意味を保つ変換）：構文木の再構築やコード生成器は使わず、スライス置換のみを行います。未変更のインデントと改行はバイト単位で保持されます。出力ファイルの先頭に、この言語のコメント構文で LsCT 署名の 2 行を挿入し、既存の BOM や #! shebang はその前に残します。これは読みにくさによる難読化であり、暗号化ではありません。",
    "소스 코드 난독화(의미 보존 변환): 구문 트리 재구성이나 코드 생성기 없이 슬라이스 치환만 사용하며, 변경되지 않은 들여쓰기와 줄바꿈은 바이트 단위로 유지됩니다. 출력 파일 맨 앞에 해당 언어의 주석 문법으로 LsCT 서명 두 줄을 삽입하고, 기존 BOM이나 #! shebang은 그 앞에 남습니다. 이는 가독성 난독화이며 암호화가 아닙니다.",
    "Obfuscation de code source (transformation préservant la sémantique) : uniquement des remplacements de tranches, sans reconstruction d’arbre syntaxique ni générateur de code ; l’indentation et les sauts de ligne non modifiés sont conservés octet par octet. Le fichier de sortie commence par deux lignes d’attribution LsCT dans la syntaxe de commentaire du langage ; un BOM ou un #! shebang existant reste avant elles. C’est une obfuscation de lisibilité, pas un chiffrement.",
    "Quelltext-Obfuskierung (semantikerhaltende Transformation): ausschließlich Bereichsersetzungen, ohne Syntaxbaum-Rekonstruktion und ohne Code-Generator; unveränderte Einrückungen und Zeilenumbrüche bleiben byteweise erhalten. Die Ausgabedatei beginnt mit zwei LsCT-Attributionszeilen in der Kommentarsyntax dieser Sprache; ein vorhandenes BOM oder ein #! shebang bleibt davor. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung.",
    "Обфускация исходного кода (преобразование, сохраняющее семантику): только замены фрагментов, без восстановления синтаксического дерева и генератора кода; неизменённые отступы и переводы строк сохраняются побайтно. Выходной файл начинается с двух строк атрибуции LsCT в синтаксисе комментариев этого языка; имеющиеся BOM или #! shebang остаются перед ними. Это обфускация читаемости, а не шифрование."
  ],
  "php-obf-eval": [
    "PHP 源码混淆（整块封装）：把整块源码按 UTF-8 做 base64 封装进 eval(base64_decode(...))，解码器与原文同处一文件，只增加静态阅读成本。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "原始碼混淆（語意等價變換）：僅做切片替換，不重建語法樹、不使用程式碼產生器；未變更的縮排與換行逐位元組保留。輸出檔案首部依該語言註解語法寫入兩行 LsCT 署名，原檔既有的 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。",
    "Source obfuscation (semantics-preserving): slice replacements only, with no syntax tree reconstruction or code generator; untouched indentation and line breaks are preserved byte for byte. The output file begins with two LsCT attribution lines in the comment syntax of this language; any existing BOM or #! shebang stays before them. This is readability obfuscation, not encryption.",
    "ソースコードの難読化（意味を保つ変換）：構文木の再構築やコード生成器は使わず、スライス置換のみを行います。未変更のインデントと改行はバイト単位で保持されます。出力ファイルの先頭に、この言語のコメント構文で LsCT 署名の 2 行を挿入し、既存の BOM や #! shebang はその前に残します。これは読みにくさによる難読化であり、暗号化ではありません。",
    "소스 코드 난독화(의미 보존 변환): 구문 트리 재구성이나 코드 생성기 없이 슬라이스 치환만 사용하며, 변경되지 않은 들여쓰기와 줄바꿈은 바이트 단위로 유지됩니다. 출력 파일 맨 앞에 해당 언어의 주석 문법으로 LsCT 서명 두 줄을 삽입하고, 기존 BOM이나 #! shebang은 그 앞에 남습니다. 이는 가독성 난독화이며 암호화가 아닙니다.",
    "Obfuscation de code source (transformation préservant la sémantique) : uniquement des remplacements de tranches, sans reconstruction d’arbre syntaxique ni générateur de code ; l’indentation et les sauts de ligne non modifiés sont conservés octet par octet. Le fichier de sortie commence par deux lignes d’attribution LsCT dans la syntaxe de commentaire du langage ; un BOM ou un #! shebang existant reste avant elles. C’est une obfuscation de lisibilité, pas un chiffrement.",
    "Quelltext-Obfuskierung (semantikerhaltende Transformation): ausschließlich Bereichsersetzungen, ohne Syntaxbaum-Rekonstruktion und ohne Code-Generator; unveränderte Einrückungen und Zeilenumbrüche bleiben byteweise erhalten. Die Ausgabedatei beginnt mit zwei LsCT-Attributionszeilen in der Kommentarsyntax dieser Sprache; ein vorhandenes BOM oder ein #! shebang bleibt davor. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung.",
    "Обфускация исходного кода (преобразование, сохраняющее семантику): только замены фрагментов, без восстановления синтаксического дерева и генератора кода; неизменённые отступы и переводы строк сохраняются побайтно. Выходной файл начинается с двух строк атрибуции LsCT в синтаксисе комментариев этого языка; имеющиеся BOM или #! shebang остаются перед ними. Это обфускация читаемости, а не шифрование."
  ],
  "php-obf-opaque": [
    "PHP 源码混淆（不透明常量）：把多位十进制整数改写成等价的 (A + B) 加法式；字符串内、浮点与单位数跳过。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "原始碼混淆（語意等價變換）：僅做切片替換，不重建語法樹、不使用程式碼產生器；未變更的縮排與換行逐位元組保留。輸出檔案首部依該語言註解語法寫入兩行 LsCT 署名，原檔既有的 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。",
    "Source obfuscation (semantics-preserving): slice replacements only, with no syntax tree reconstruction or code generator; untouched indentation and line breaks are preserved byte for byte. The output file begins with two LsCT attribution lines in the comment syntax of this language; any existing BOM or #! shebang stays before them. This is readability obfuscation, not encryption.",
    "ソースコードの難読化（意味を保つ変換）：構文木の再構築やコード生成器は使わず、スライス置換のみを行います。未変更のインデントと改行はバイト単位で保持されます。出力ファイルの先頭に、この言語のコメント構文で LsCT 署名の 2 行を挿入し、既存の BOM や #! shebang はその前に残します。これは読みにくさによる難読化であり、暗号化ではありません。",
    "소스 코드 난독화(의미 보존 변환): 구문 트리 재구성이나 코드 생성기 없이 슬라이스 치환만 사용하며, 변경되지 않은 들여쓰기와 줄바꿈은 바이트 단위로 유지됩니다. 출력 파일 맨 앞에 해당 언어의 주석 문법으로 LsCT 서명 두 줄을 삽입하고, 기존 BOM이나 #! shebang은 그 앞에 남습니다. 이는 가독성 난독화이며 암호화가 아닙니다.",
    "Obfuscation de code source (transformation préservant la sémantique) : uniquement des remplacements de tranches, sans reconstruction d’arbre syntaxique ni générateur de code ; l’indentation et les sauts de ligne non modifiés sont conservés octet par octet. Le fichier de sortie commence par deux lignes d’attribution LsCT dans la syntaxe de commentaire du langage ; un BOM ou un #! shebang existant reste avant elles. C’est une obfuscation de lisibilité, pas un chiffrement.",
    "Quelltext-Obfuskierung (semantikerhaltende Transformation): ausschließlich Bereichsersetzungen, ohne Syntaxbaum-Rekonstruktion und ohne Code-Generator; unveränderte Einrückungen und Zeilenumbrüche bleiben byteweise erhalten. Die Ausgabedatei beginnt mit zwei LsCT-Attributionszeilen in der Kommentarsyntax dieser Sprache; ein vorhandenes BOM oder ein #! shebang bleibt davor. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung.",
    "Обфускация исходного кода (преобразование, сохраняющее семантику): только замены фрагментов, без восстановления синтаксического дерева и генератора кода; неизменённые отступы и переводы строк сохраняются побайтно. Выходной файл начинается с двух строк атрибуции LsCT в синтаксисе комментариев этого языка; имеющиеся BOM или #! shebang остаются перед ними. Это обфускация читаемости, а не шифрование."
  ],
  "wasm-obf-swap": [
    "WASM 源码混淆（自定义段前置）：把承载两行署名的 lsct 自定义段从模块尾部挪到 magic 之后；标准 section 逐字节不动，自定义段位置不影响验证与实例化。 变换只做二进制节重编码，不重建模块语义。两行 LsCT 署名写入名为 lsct 的自定义段（二进制格式没有注释语法）。这是可读性混淆，不是加密。",
    "原始碼混淆（語意等價變換）：僅做切片替換，不重建語法樹、不使用程式碼產生器；未變更的縮排與換行逐位元組保留。輸出檔案首部依該語言註解語法寫入兩行 LsCT 署名，原檔既有的 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。",
    "Source obfuscation (semantics-preserving): slice replacements only, with no syntax tree reconstruction or code generator; untouched indentation and line breaks are preserved byte for byte. The output file begins with two LsCT attribution lines in the comment syntax of this language; any existing BOM or #! shebang stays before them. This is readability obfuscation, not encryption.",
    "ソースコードの難読化（意味を保つ変換）：構文木の再構築やコード生成器は使わず、スライス置換のみを行います。未変更のインデントと改行はバイト単位で保持されます。出力ファイルの先頭に、この言語のコメント構文で LsCT 署名の 2 行を挿入し、既存の BOM や #! shebang はその前に残します。これは読みにくさによる難読化であり、暗号化ではありません。",
    "소스 코드 난독화(의미 보존 변환): 구문 트리 재구성이나 코드 생성기 없이 슬라이스 치환만 사용하며, 변경되지 않은 들여쓰기와 줄바꿈은 바이트 단위로 유지됩니다. 출력 파일 맨 앞에 해당 언어의 주석 문법으로 LsCT 서명 두 줄을 삽입하고, 기존 BOM이나 #! shebang은 그 앞에 남습니다. 이는 가독성 난독화이며 암호화가 아닙니다.",
    "Obfuscation de code source (transformation préservant la sémantique) : uniquement des remplacements de tranches, sans reconstruction d’arbre syntaxique ni générateur de code ; l’indentation et les sauts de ligne non modifiés sont conservés octet par octet. Le fichier de sortie commence par deux lignes d’attribution LsCT dans la syntaxe de commentaire du langage ; un BOM ou un #! shebang existant reste avant elles. C’est une obfuscation de lisibilité, pas un chiffrement.",
    "Quelltext-Obfuskierung (semantikerhaltende Transformation): ausschließlich Bereichsersetzungen, ohne Syntaxbaum-Rekonstruktion und ohne Code-Generator; unveränderte Einrückungen und Zeilenumbrüche bleiben byteweise erhalten. Die Ausgabedatei beginnt mit zwei LsCT-Attributionszeilen in der Kommentarsyntax dieser Sprache; ein vorhandenes BOM oder ein #! shebang bleibt davor. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung.",
    "Обфускация исходного кода (преобразование, сохраняющее семантику): только замены фрагментов, без восстановления синтаксического дерева и генератора кода; неизменённые отступы и переводы строк сохраняются побайтно. Выходной файл начинается с двух строк атрибуции LsCT в синтаксисе комментариев этого языка; имеющиеся BOM или #! shebang остаются перед ними. Это обфускация читаемости, а не шифрование."
  ],
  "wasm-obf-pad": [
    "WASM 源码混淆（署名段填充）：在 lsct 自定义段的载荷尾部补 8 个零字节；自定义段内容不参与验证，模块语义与导出结果不变。 变换只做二进制节重编码，不重建模块语义。两行 LsCT 署名写入名为 lsct 的自定义段（二进制格式没有注释语法）。这是可读性混淆，不是加密。",
    "原始碼混淆（語意等價變換）：僅做切片替換，不重建語法樹、不使用程式碼產生器；未變更的縮排與換行逐位元組保留。輸出檔案首部依該語言註解語法寫入兩行 LsCT 署名，原檔既有的 BOM 或 #! shebang 保留在署名之前。這是可讀性混淆，不是加密。",
    "Source obfuscation (semantics-preserving): slice replacements only, with no syntax tree reconstruction or code generator; untouched indentation and line breaks are preserved byte for byte. The output file begins with two LsCT attribution lines in the comment syntax of this language; any existing BOM or #! shebang stays before them. This is readability obfuscation, not encryption.",
    "ソースコードの難読化（意味を保つ変換）：構文木の再構築やコード生成器は使わず、スライス置換のみを行います。未変更のインデントと改行はバイト単位で保持されます。出力ファイルの先頭に、この言語のコメント構文で LsCT 署名の 2 行を挿入し、既存の BOM や #! shebang はその前に残します。これは読みにくさによる難読化であり、暗号化ではありません。",
    "소스 코드 난독화(의미 보존 변환): 구문 트리 재구성이나 코드 생성기 없이 슬라이스 치환만 사용하며, 변경되지 않은 들여쓰기와 줄바꿈은 바이트 단위로 유지됩니다. 출력 파일 맨 앞에 해당 언어의 주석 문법으로 LsCT 서명 두 줄을 삽입하고, 기존 BOM이나 #! shebang은 그 앞에 남습니다. 이는 가독성 난독화이며 암호화가 아닙니다.",
    "Obfuscation de code source (transformation préservant la sémantique) : uniquement des remplacements de tranches, sans reconstruction d’arbre syntaxique ni générateur de code ; l’indentation et les sauts de ligne non modifiés sont conservés octet par octet. Le fichier de sortie commence par deux lignes d’attribution LsCT dans la syntaxe de commentaire du langage ; un BOM ou un #! shebang existant reste avant elles. C’est une obfuscation de lisibilité, pas un chiffrement.",
    "Quelltext-Obfuskierung (semantikerhaltende Transformation): ausschließlich Bereichsersetzungen, ohne Syntaxbaum-Rekonstruktion und ohne Code-Generator; unveränderte Einrückungen und Zeilenumbrüche bleiben byteweise erhalten. Die Ausgabedatei beginnt mit zwei LsCT-Attributionszeilen in der Kommentarsyntax dieser Sprache; ein vorhandenes BOM oder ein #! shebang bleibt davor. Dies ist Lesbarkeits-Obfuskierung, keine Verschlüsselung.",
    "Обфускация исходного кода (преобразование, сохраняющее семантику): только замены фрагментов, без восстановления синтаксического дерева и генератора кода; неизменённые отступы и переводы строк сохраняются побайтно. Выходной файл начинается с двух строк атрибуции LsCT в синтаксисе комментариев этого языка; имеющиеся BOM или #! shebang остаются перед ними. Это обфускация читаемости, а не шифрование."
  ]
};
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
