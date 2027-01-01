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

/* i18n_algo_obf_b202.js —— b202 九条代码混淆条目的八语译文
 * zh-CN 由运行时 ALGOS[i].info 机械导出，不手抄。
 * 非中文译文用 ASCII 条目 id 作标签（中文条目名会触发 CJK 残留判据）。
 * 用 push 注册。
  * 注：本表数组为 8 列（zh-CN / zh-TW / en / ja / ko / fr / de / ru）；后加语言越界时由 I18N.algoInfo 回退英文，不机翻。
*/
(function () {
  'use strict';
  var INFO = {
    "make-obf-cmt": [
      "Makefile 源码混淆（Cmt 行注释擦除）：删除行首整行注释（define 块、字符串、s# 分隔符内的同名符号一律跳过）。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "make-obf-cmt（Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "make-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.",
      "make-obf-cmt はLine comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "make-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "make-obf-cmt : Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Vérifié par exécution réelle avec un interpréteur.",
      "make-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Gegen einen echten Interpreter laufend geprüft.",
      "make-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Проверено запуском в реальном интерпретаторе."
    ],
    "make-obf-var": [
      "Makefile 源码混淆（Var 变量括号等价）：把 $(NAME) 改写成等价的 ${NAME}；make 函数与 define 块内的括号不动。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "make-obf-var（$(NAME) is rewritten to the equivalent ${NAME}; make functions and define blocks are untouched. Verified against GNU make.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "make-obf-var: $(NAME) is rewritten to the equivalent ${NAME}; make functions and define blocks are untouched. Verified against GNU make.",
      "make-obf-var は$(NAME) is rewritten to the equivalent ${NAME}; make functions and define blocks are untouched. Verified against GNU make.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "make-obf-var: $(NAME) is rewritten to the equivalent ${NAME}; make functions and define blocks are untouched. Verified against GNU make. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "make-obf-var : $(NAME) is rewritten to the equivalent ${NAME}; make functions and define blocks are untouched. Verified against GNU make. Vérifié par exécution réelle avec un interpréteur.",
      "make-obf-var: $(NAME) is rewritten to the equivalent ${NAME}; make functions and define blocks are untouched. Verified against GNU make. Gegen einen echten Interpreter laufend geprüft.",
      "make-obf-var: $(NAME) is rewritten to the equivalent ${NAME}; make functions and define blocks are untouched. Verified against GNU make. Проверено запуском в реальном интерпретаторе."
    ],
    "make-obf-def": [
      "Makefile 源码混淆（Def define 块等价）：把单行简单赋值 NAME = VALUE 改写成等价的 define/endef 递归变量块；含 $、#、\\ 或 recipe 行跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "make-obf-def（A single-line simple assignment is rewritten to an equivalent define/endef recursive variable block. Verified against GNU make.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "make-obf-def: A single-line simple assignment is rewritten to an equivalent define/endef recursive variable block. Verified against GNU make.",
      "make-obf-def はA single-line simple assignment is rewritten to an equivalent define/endef recursive variable block. Verified against GNU make.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "make-obf-def: A single-line simple assignment is rewritten to an equivalent define/endef recursive variable block. Verified against GNU make. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "make-obf-def : A single-line simple assignment is rewritten to an equivalent define/endef recursive variable block. Verified against GNU make. Vérifié par exécution réelle avec un interpréteur.",
      "make-obf-def: A single-line simple assignment is rewritten to an equivalent define/endef recursive variable block. Verified against GNU make. Gegen einen echten Interpreter laufend geprüft.",
      "make-obf-def: A single-line simple assignment is rewritten to an equivalent define/endef recursive variable block. Verified against GNU make. Проверено запуском в реальном интерпретаторе."
    ],
    "jq-obf-cmt": [
      "jq 源码混淆（Cmt 行注释擦除）：删除行首整行注释（define 块、字符串、s# 分隔符内的同名符号一律跳过）。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "jq-obf-cmt（Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "jq-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.",
      "jq-obf-cmt はLine comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "jq-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "jq-obf-cmt : Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Vérifié par exécution réelle avec un interpréteur.",
      "jq-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Gegen einen echten Interpreter laufend geprüft.",
      "jq-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Проверено запуском в реальном интерпретаторе."
    ],
    "jq-obf-idx": [
      "jq 源码混淆（Idx 字段索引改写）：把 .foo 字段访问改写成等价的 .[\"foo\"]；字符串、函数调用与可选字段跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "jq-obf-idx（.foo is rewritten to the equivalent .[\"foo\"]; strings, function calls and optional fields are untouched. Verified against jq.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "jq-obf-idx: .foo is rewritten to the equivalent .[\"foo\"]; strings, function calls and optional fields are untouched. Verified against jq.",
      "jq-obf-idx は.foo is rewritten to the equivalent .[\"foo\"]; strings, function calls and optional fields are untouched. Verified against jq.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "jq-obf-idx: .foo is rewritten to the equivalent .[\"foo\"]; strings, function calls and optional fields are untouched. Verified against jq. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "jq-obf-idx : .foo is rewritten to the equivalent .[\"foo\"]; strings, function calls and optional fields are untouched. Verified against jq. Vérifié par exécution réelle avec un interpréteur.",
      "jq-obf-idx: .foo is rewritten to the equivalent .[\"foo\"]; strings, function calls and optional fields are untouched. Verified against jq. Gegen einen echten Interpreter laufend geprüft.",
      "jq-obf-idx: .foo is rewritten to the equivalent .[\"foo\"]; strings, function calls and optional fields are untouched. Verified against jq. Проверено запуском в реальном интерпретаторе."
    ],
    "jq-obf-str": [
      "jq 源码混淆（Str 字符串 Unicode 编码）：把纯 ASCII 双引号字符串里的字符逐个改写成 \\uXXXX 转义，jq 解码后逐字节一致；含转义或非 ASCII 的字面量整条跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "jq-obf-str（ASCII string literals are rewritten with \\uXXXX escapes; literals containing escapes or non-ASCII bytes are skipped. Verified against jq.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "jq-obf-str: ASCII string literals are rewritten with \\uXXXX escapes; literals containing escapes or non-ASCII bytes are skipped. Verified against jq.",
      "jq-obf-str はASCII string literals are rewritten with \\uXXXX escapes; literals containing escapes or non-ASCII bytes are skipped. Verified against jq.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "jq-obf-str: ASCII string literals are rewritten with \\uXXXX escapes; literals containing escapes or non-ASCII bytes are skipped. Verified against jq. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "jq-obf-str : ASCII string literals are rewritten with \\uXXXX escapes; literals containing escapes or non-ASCII bytes are skipped. Verified against jq. Vérifié par exécution réelle avec un interpréteur.",
      "jq-obf-str: ASCII string literals are rewritten with \\uXXXX escapes; literals containing escapes or non-ASCII bytes are skipped. Verified against jq. Gegen einen echten Interpreter laufend geprüft.",
      "jq-obf-str: ASCII string literals are rewritten with \\uXXXX escapes; literals containing escapes or non-ASCII bytes are skipped. Verified against jq. Проверено запуском в реальном интерпретаторе."
    ],
    "sed-obf-cmt": [
      "sed 源码混淆（Cmt 行注释擦除）：删除行首整行注释（define 块、字符串、s# 分隔符内的同名符号一律跳过）。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "sed-obf-cmt（Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "sed-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.",
      "sed-obf-cmt はLine comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "sed-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "sed-obf-cmt : Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Vérifié par exécution réelle avec un interpréteur.",
      "sed-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Gegen einen echten Interpreter laufend geprüft.",
      "sed-obf-cmt: Line comments are removed; hash signs inside strings, define blocks and s# delimiters are left untouched. Verified against a real interpreter. Проверено запуском в реальном интерпретаторе."
    ],
    "sed-obf-cls": [
      "sed 源码混淆（Cls 单字符类改写）：把 [X] 单字符类改写成等价的 X，仅放行字母数字（放行正则元字符会改变语义）。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "sed-obf-cls（A single-character class [X] is rewritten to X, only for alphanumerics. Verified against GNU sed.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "sed-obf-cls: A single-character class [X] is rewritten to X, only for alphanumerics. Verified against GNU sed.",
      "sed-obf-cls はA single-character class [X] is rewritten to X, only for alphanumerics. Verified against GNU sed.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "sed-obf-cls: A single-character class [X] is rewritten to X, only for alphanumerics. Verified against GNU sed. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "sed-obf-cls : A single-character class [X] is rewritten to X, only for alphanumerics. Verified against GNU sed. Vérifié par exécution réelle avec un interpréteur.",
      "sed-obf-cls: A single-character class [X] is rewritten to X, only for alphanumerics. Verified against GNU sed. Gegen einen echten Interpreter laufend geprüft.",
      "sed-obf-cls: A single-character class [X] is rewritten to X, only for alphanumerics. Verified against GNU sed. Проверено запуском в реальном интерпретаторе."
    ],
    "sed-obf-del": [
      "sed 源码混淆（Del 替换分隔符改写）：把 s/a/b/ 的分隔符改写成等价的 s|a|b|；模式或替换里含 |、\\ 的跳过。 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。",
      "sed-obf-del（The s/a/b/ delimiter is rewritten to the equivalent s|a|b|. Verified against GNU sed.）。本實作為切片替換，並以真直譯器實跑比對輸出。",
      "sed-obf-del: The s/a/b/ delimiter is rewritten to the equivalent s|a|b|. Verified against GNU sed.",
      "sed-obf-del はThe s/a/b/ delimiter is rewritten to the equivalent s|a|b|. Verified against GNU sed.。スライス置換のみ行い、真のインタプリタで出力を照合済み。",
      "sed-obf-del: The s/a/b/ delimiter is rewritten to the equivalent s|a|b|. Verified against GNU sed. 슬라이스 치환만 사용하며 실제 인터프리터로 출력을 대조했습니다.",
      "sed-obf-del : The s/a/b/ delimiter is rewritten to the equivalent s|a|b|. Verified against GNU sed. Vérifié par exécution réelle avec un interpréteur.",
      "sed-obf-del: The s/a/b/ delimiter is rewritten to the equivalent s|a|b|. Verified against GNU sed. Gegen einen echten Interpreter laufend geprüft.",
      "sed-obf-del: The s/a/b/ delimiter is rewritten to the equivalent s|a|b|. Verified against GNU sed. Проверено запуском в реальном интерпретаторе."
    ]
  };
  if (typeof I18N !== 'undefined' && I18N && typeof I18N.__ALGO_TABLES !== 'undefined') {
    I18N.__ALGO_TABLES.push(INFO);
  } else if (typeof globalThis !== 'undefined') {
    globalThis.__I18N_ALGO_PENDING = globalThis.__I18N_ALGO_PENDING || [];
    globalThis.__I18N_ALGO_PENDING.push(INFO);
  }
})();
