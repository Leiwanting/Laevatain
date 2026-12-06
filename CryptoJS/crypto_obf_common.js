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
/* crypto_obf_common.js —— 多语言源码混淆的公共层（第 186 批）
 *
 * 与 Lua 混淆共用同一套「文件输出」通道：混淆结果通常几 MB，不能塞进 textarea。
 * 本文件只做三件事，不含任何语言特有的变换：
 *   1) 字节 ↔ Latin-1 字符串（按字节处理，UTF-8/GBK 源码都逐字节保真）
 *   2) 拆分 BOM / #! shebang / HTML doctype，署名头必须排在它们之后
 *   3) 引擎注册表：UI 层按 id 前缀 <lang>-obf- 找到对应引擎，不再硬编码 Lua
 *
 * 署名文案沿用第 180 批的要求，但注释符按语言适配，否则非 Lua 文件会语法错误：
 *   Lua 保持 --- 原样；Python 用井号；C++/Java/JS 用双斜线；CSS 用斜杠星号包裹；HTML 用尖括号叹号包裹。
 * 第一行末尾那个空格照抄，不 trim。
 *
 * ⚠ 这是可读性混淆，不是加密：解码器与原文同处一个文件（载荷档尤其明显）。
 */
(function (root) {
  'use strict';

  function b2l(b) {
    var out = [], CH = 8192, i;
    for (i = 0; i < b.length; i += CH) {
      out.push(String.fromCharCode.apply(null, b.subarray(i, Math.min(i + CH, b.length))));
    }
    return out.join('');
  }
  function l2b(s) {
    var a = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255;
    return a;
  }
  function utf8(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
    var a = [], i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c < 0x80) a.push(c);
      else if (c < 0x800) a.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else a.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return new Uint8Array(a);
  }
  function concat() {
    var n = 0, i;
    for (i = 0; i < arguments.length; i++) n += arguments[i].length;
    var out = new Uint8Array(n), p = 0;
    for (i = 0; i < arguments.length; i++) { out.set(arguments[i], p); p += arguments[i].length; }
    return out;
  }

  /* 注释语法：line(text) 把一行文案变成该语言的合法注释。 */
  var COMMENT = {
    lua:  { line: function (x) { return x; }, ext: 'lua',  group: 'Lua 混淆' },
    py:   { line: function (x) { return '# ' + x; }, ext: 'py', group: 'Python 混淆' },
    cpp:  { line: function (x) { return '// ' + x; }, ext: 'cpp', group: 'C++ 混淆' },
    java: { line: function (x) { return '// ' + x; }, ext: 'java', group: 'Java 混淆' },
    js:   { line: function (x) { return '// ' + x; }, ext: 'js', group: 'JS 混淆' },
    css:  { line: function (x) { return '/* ' + x + ' */'; }, ext: 'css', group: 'CSS 混淆' },
    html: { line: function (x) { return '<!-- ' + x + ' -->'; }, ext: 'html', group: 'HTML 混淆' },
    /* b198：新增四门语言，全部有真解释器实跑裁判才上架。
     * SQL 用 -- 行注释；Perl/Tcl/Awk 用 #。Tcl 的 # 只在命令开头才是注释，
     * 而 headText 产出的正是「行首 # ...」，合法。 */
    perl: { line: function (x) { return '# ' + x; }, ext: 'pl',  group: 'Perl 混淆' },
    tcl:  { line: function (x) { return '# ' + x; }, ext: 'tcl', group: 'Tcl 混淆' },
    awk:  { line: function (x) { return '# ' + x; }, ext: 'awk', group: 'Awk 混淆' },
    sql:  { line: function (x) { return '-- ' + x; }, ext: 'sql', group: 'SQL 混淆' },
    /* b202：再加三门。Makefile / jq / sed 的脚本行注释都是行首 #。
     * sed 的 # 注释仅在行首生效（GNU sed），headText 产出的正是行首 #。 */
    make: { line: function (x) { return '# ' + x; }, ext: 'mk',  group: 'Makefile 混淆' },
    jq:   { line: function (x) { return '# ' + x; }, ext: 'jq',  group: 'jq 混淆' },
    sed:  { line: function (x) { return '# ' + x; }, ext: 'sed', group: 'sed 混淆' }
  };

  /* b196：署名第二行带版本与批次，便于离线产物溯源。
   * 版本取 version.js 的 window.APP_VERSION（由 _ver.js 从 VERSION 单一真源生成）；
   * 独立测试 VM 未加载 version.js 时回退到发布期快照，t_obf_head 会钉住它与 VERSION 一致。 */
  function lsctVersion() {
    var V = root.APP_VERSION || (root.window && root.window.APP_VERSION);
    return V ? ('Version' + V.core + ' ' + V.build) : 'Version4.2.4 b217';
  }
  function headText(lang, label) {
    var c = COMMENT[lang] || COMMENT.js;
    var l1 = "--- Laevatain_sky's Cryptography ToolBox(LsCT) " + String(label || '') + "算法混淆";
    var l2 = '--- By LsCT(' + lsctVersion() + ') Laevatain(Owner)';
    return c.line(l1) + '\n' + c.line(l2) + '\n';
  }

  /* 拆出必须留在署名之前的三类前缀。
   * HTML 的 <!doctype> 若被注释顶到第二行会退化成怪异模式，故也一并前置。 */
  function splitPre(s) {
    var bom = '', shebang = '', doctype = '';
    if (s.charCodeAt(0) === 0xEF && s.charCodeAt(1) === 0xBB && s.charCodeAt(2) === 0xBF) {
      bom = s.slice(0, 3); s = s.slice(3);
    }
    if (s.slice(0, 2) === '#!') {
      var nl = s.indexOf('\n');
      if (nl < 0) { shebang = s; s = ''; }
      else { shebang = s.slice(0, nl + 1); s = s.slice(nl + 1); }
    }
    var m = /^[ \t\r\n]*<!doctype[^>]*>/i.exec(s);
    if (m) { doctype = m[0]; s = s.slice(m[0].length); }
    return { bom: bom, shebang: shebang, doctype: doctype, body: s };
  }

  function compose(sp, head, body) {
    return sp.bom + sp.shebang + sp.doctype + head + body;
  }

  /* 从后往前应用切片替换：未触及的部分（缩进、换行、空白）逐字节原样保留。
   * 这是全部变换「语义等价」的结构性保证：不重建源码、不用 printer。 */
  function applyEdits(src, edits) {
    /* 从后往前应用，坐标始终是原串坐标：前面的编辑不受后面编辑的长度变化影响。
       last 是「已应用编辑的最小起点」；当前编辑若 e.b > last 才与已应用区间重叠。
       初值必须是 +Infinity —— 写成 -1 会让第一个编辑之后的全部编辑被误判为重叠而丢弃，
       表现为「只有最后一处变换生效」，且不报错。 */
    edits.sort(function (a, b) { return b.a - a.a; });
    var last = Infinity, i, e;
    for (i = 0; i < edits.length; i++) {
      e = edits[i];
      if (e.b <= e.a && e.rep === '') continue;
      if (e.a < 0 || e.b > src.length || e.b > last) continue;
      src = src.slice(0, e.a) + e.rep + src.slice(e.b);
      last = e.a;
    }
    return src;
  }

  var OBF = {
    b2l: b2l, l2b: l2b, utf8: utf8, concat: concat,
    COMMENT: COMMENT, headText: headText, lsctVersion: lsctVersion, splitPre: splitPre,
    compose: compose, applyEdits: applyEdits,
    engines: {},
    registerEngine: function (lang, eng) {
      if (!lang || !eng || typeof eng.obfuscate !== 'function') return false;
      var c = COMMENT[lang] || {};
      eng.ext = eng.ext || c.ext || 'txt';
      eng.group = eng.group || c.group || ('代码混淆');
      eng.LABEL = eng.LABEL || {};
      this.engines[lang] = eng;
      return true;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = OBF;
  root.OBF = OBF;
})(typeof window !== 'undefined' ? window : globalThis);
