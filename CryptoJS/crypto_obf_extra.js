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
/* crypto_obf_extra.js —— b198：新增 Perl / Tcl / Awk / SQL(SQLite) 四门语言
 *
 * 立规矩（旧 agent 传下来的硬约束，不破）：
 *   1. 没有真解释器实跑裁判就不上架。四门语言的裁判分别是
 *        perl / tclsh / awk -f / python3 内置 sqlite3（SQLite 引擎），
 *      全部比 stdout + exit code，不采信实现自己的判断。
 *   2. 只做「按位置切片替换」，不重建语法树、不用 printer。
 *   3. 宁可少改绝不改坏：识别不出的上下文一律标为保护区，整段跳过。
 *      本批先吃过亏 —— 上一轮的诊断正是用「裸正则」在已有语言里挖出
 *      6 处静默语义破坏（UTF-8 中文被按 Latin-1 切断、heredoc 正文被注入等），
 *      所以这里从第一行就带上下文扫描器。
 *   4. 头部两行署名用 OBF.headText，版本取 window.APP_VERSION 单一真源。
 *
 * ⚠ 扫描器返回【分类区间】而不是一锅烩的 R：
 *   all      = 所有不可随意改写的区间（供数字改写跳过）
 *   dq / sq  = 双引号 / 单引号字符串区间（oct / cast 档的【匹配目标】）
 *   comments = 真注释区间（cmt 档的【匹配目标】）
 *   第一版把目标自身也扫进 all，导致 oct/cmt/cast 全被自己的保护区跳过 ——
 *   产物与原文只差两行署名，所有实跑当然「等价」，是典型恒等变换假绿。
 *   t_obf_extra 的 B 段「变换真的生效」就是专门钉这个的，不许删。
 *
 * 每门 3 档，共 12 条。文件输出通道按 <lang>-obf-<variant> 自动识别，UI 无需改动。
 */
(function (root) {
  'use strict';
  var OBF = root.OBF;
  if (!OBF) return;
  var S = OBF.b2l, B = OBF.l2b;

  function inAny(R, a, b) {
    for (var i = 0; i < R.length; i++) if (a < R[i][1] && b > R[i][0]) return true;
    return false;
  }
  function push(R, a, b) { if (b > a) R.push([a, b]); }
  function editsApply(src, e) { return OBF.applyEdits(src, e); }
  function mkCtx() { return { all: [], dq: [], sq: [], comments: [] }; }

  /* ============ 通用：定长八进制 / 十六进制 ============ */
  function oct3(s) {
    var out = '', i;
    for (i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c > 127) return null;           /* 非 ASCII 一律不改写（UTF-8 保真） */
      /* 定长三位，避免 \65 后跟数字被吞成 \656 */
      out += '\\' + ('00' + c.toString(8)).slice(-3);
    }
    return out;
  }
  function hexBytes(s) {
    var out = '', i;
    for (i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c > 127) return null;
      out += ('0' + c.toString(16)).slice(-2);
    }
    return out;
  }
  /* 数字改写：只看纯十进制多位整数，且左右不能是标识符/小数点/前缀 */
  function numEdits(src, all, build, opts) {
    var e = [], re = /(^|[^0-9A-Za-z_$.])(\d{2,9})(?=$|[^0-9A-Za-z_.])/g, m;
    while ((m = re.exec(src))) {
      var a = m.index + m[1].length, b = a + m[2].length;
      if (inAny(all, a, b)) continue;
      if (m[2].charAt(0) === '0') continue;   /* 前导零可能是八进制/日期 */
      /* b201：Perl 的列表操作符歧义（真解释器实跑抓到，不报错只少输出）。
       * `print 42,"\n"` 被 opaque 改成 `print (21 + 21),"\n"` 后，Perl 把
       * `(21 + 21)` 解析成 print 的【整个参数列表】，后面的 `,"\n"` 变成
       * 独立空上下文表达式不再输出 —— stdout 从 "42\n" 静默变成 "42"。
       * 判据：数字前面（跳过空白）是标识符结尾【且】后面（跳过空白）是逗号，
       * 说明它是某个列表操作符的第一个参数，整条跳过不改写。
       * 列表中间的数字（前面是逗号）不受影响，实测安全，照常改写。
       * 只对 Perl 启用；awk / SQL 无此语法歧义，覆盖率保持不变。 */
      if (opts && opts.guardListOp) {
        var p = a - 1;
        while (p >= 0 && /\s/.test(src.charAt(p))) p--;
        var prevIdent = p >= 0 && /[A-Za-z_]/.test(src.charAt(p));
        var q2 = b;
        while (q2 < src.length && /\s/.test(src.charAt(q2))) q2++;
        if (prevIdent && src.charAt(q2) === ',') continue;
      }
      var v = parseInt(m[2], 10);
      if (!Number.isSafeInteger(v) || v < 10) continue;
      var rep = build(v, m[2]);
      if (rep && rep !== m[2]) e.push({ a: a, b: b, rep: rep });
    }
    return e;
  }
  var opaqueBuild = function (v) {
    var lo = Math.floor(v / 2), hi = v - lo;
    return '(' + lo + ' + ' + hi + ')';
  };
  function delComments(src, C) {
    var e = [];
    C.forEach(function (r) { if (r[1] > r[0]) e.push({ a: r[0], b: r[1], rep: '' }); });
    return editsApply(src, e);
  }
  function octStrings(src, DQ, filter) {
    var e = [];
    DQ.forEach(function (r) {
      var inner = src.slice(r[0] + 1, r[1] - 1);
      if (!inner.length || filter.test(inner)) return;
      var t = oct3(inner); if (!t) return;
      e.push({ a: r[0], b: r[1], rep: '"' + t + '"' });
    });
    return editsApply(src, e);
  }

  /* ============ 1. Perl ============
   * 保护区：单/双引号串、正则字面量、$# 下标、POD 块、__DATA__/__END__ 之后。
   * comments 只装真 # 行注释；dq 只装双引号串。
   */
  function perlRanges(src) {
    var C = mkCtx(), n = src.length, i = 0, q, j;
    var lines = src.split('\n'), off = 0, k;
    for (k = 0; k < lines.length; k++) {
      var t = lines[k], st = off;
      off += t.length + 1;
      if (/^=(?:pod|head\d|begin|for|item|over|back|encoding)\b/.test(t)) {
        var m0 = k + 1;
        while (m0 < lines.length && !/^=cut\b/.test(lines[m0])) m0++;
        var end = st;
        for (var q2 = k; q2 <= m0 && q2 < lines.length; q2++) end += lines[q2].length + 1;
        push(C.all, st, Math.min(end, n)); k = m0; continue;
      }
      if (/^__(?:DATA|END)__\s*$/.test(t)) { push(C.all, st, n); break; }
    }
    while (i < n) {
      var ch = src.charAt(i);
      if (ch === "'" || ch === '"') {
        var qq = ch; q = i + 1;
        while (q < n) {
          if (src.charAt(q) === '\\') { q += 2; continue; }
          if (src.charAt(q) === qq) { q++; break; }
          q++;
        }
        push(C.all, i, q);
        if (qq === '"') push(C.dq, i, q); else push(C.sq, i, q);
        i = q; continue;
      }
      if (ch === '#') {
        /* $#array 是数组最大下标语法，不是注释 */
        if (i > 0 && src.charAt(i - 1) === '$') { push(C.all, i, i + 1); i++; continue; }
        j = src.indexOf('\n', i); if (j < 0) j = n;
        push(C.all, i, j); push(C.comments, i, j);
        i = j; continue;
      }
      if (ch === '/') {
        /* 保守：把 /.../ 整段当正则字面量保护（拿不准就少改，绝不改坏） */
        j = i + 1;
        while (j < n) {
          if (src.charAt(j) === '\\') { j += 2; continue; }
          if (src.charAt(j) === '/') { j++; break; }
          if (src.charAt(j) === '\n') { j = i + 1; break; }
          j++;
        }
        if (j > i + 1) { push(C.all, i, j); i = j; continue; }
      }
      i++;
    }
    return C;
  }
  function perlTransform(src, v) {
    var C = perlRanges(src);
    if (v === 'cmt') return delComments(src, C.comments);
    if (v === 'oct') return octStrings(src, C.dq, /[\\$@]/);
    if (v === 'opaque') return editsApply(src, numEdits(src, C.all, opaqueBuild, { guardListOp: true }));
    return src;
  }

  /* ============ 2. Tcl ============
   * Tcl 的 # 只在「命令开头」才是注释；大括号 {} 内 # 就是普通字符。
   * comments 只装 depth=0 的行首 # 注释整行（含换行，删后不留空行）。
   * hex 档只改 expr { ... } 区间内的整数。
   */
  function tclRanges(src) {
    var C = mkCtx(), n = src.length, i = 0, q, j, depth = 0, braceStart = [];
    while (i < n) {
      var ch = src.charAt(i);
      if (ch === '"') {
        q = i + 1;
        while (q < n) {
          if (src.charAt(q) === '\\') { q += 2; continue; }
          if (src.charAt(q) === '"') { q++; break; }
          q++;
        }
        push(C.all, i, q);
        /* 大括号内是字面字符串，不是可求值的双引号串：只能保护，不能改写 */
        if (depth === 0) push(C.dq, i, q);
        i = q; continue;
      }
      if (ch === '{') { braceStart.push(i); depth++; push(C.all, i, i + 1); i++; continue; }
      if (ch === '}') {
        var bst = braceStart.pop();
        if (bst !== undefined) push(C.all, bst, i + 1);
        depth = Math.max(0, depth - 1); push(C.all, i, i + 1); i++; continue;
      }
      if (ch === '[') {
        q = i + 1;
        while (q < n && src.charAt(q) !== ']') { if (src.charAt(q) === '\\') q++; q++; }
        var be = Math.min(q + 1, n);
        push(C.all, i, be); i = be; continue;
      }
      if (ch === '#') {
        var ls = src.lastIndexOf('\n', i - 1) + 1;
        if (depth === 0 && /^[ \t]*$/.test(src.slice(ls, i))) {
          j = src.indexOf('\n', i); if (j < 0) j = n;
          push(C.all, i, j); push(C.comments, ls, j < n ? j + 1 : j);
          i = j; continue;
        }
      }
      i++;
    }
    return C;
  }
  function tclExprRanges(src) {
    var out = [], re = /\bexpr\s*\{/g, m;
    while ((m = re.exec(src))) {
      var a = m.index + m[0].length, d = 1, j = a;
      while (j < src.length && d > 0) {
        if (src.charAt(j) === '{') d++;
        else if (src.charAt(j) === '}') d--;
        j++;
      }
      if (d === 0) out.push([a, j - 1]);
    }
    return out;
  }
  function tclTransform(src, v) {
    var C = tclRanges(src), e = [], m;
    if (v === 'oct') return octStrings(src, C.dq, /[\\$\[\]]/);
    if (v === 'hex') {
      tclExprRanges(src).forEach(function (rg) {
        var sub = src.slice(rg[0], rg[1]);
        var re = /(^|[^0-9A-Za-z_$.])(\d{1,9})(?=$|[^0-9A-Za-z_.])/g, mm;
        while ((mm = re.exec(sub))) {
          var aa = mm.index + mm[1].length, bb = aa + mm[2].length;
          if (mm[2].charAt(0) === '0' && mm[2].length > 1) continue;
          var vv = parseInt(mm[2], 10);
          if (!Number.isSafeInteger(vv) || vv < 0) continue;
          e.push({ a: rg[0] + aa, b: rg[0] + bb, rep: '0x' + vv.toString(16) });
        }
      });
      return editsApply(src, e);
    }
    if (v === 'cmt') return delComments(src, C.comments);
    return src;
  }

  /* ============ 3. Awk ============
   * 保护区：双引号串、正则字面量 /.../、单引号串。
   * comments 只装真 # 行注释。
   */
  function awkRanges(src) {
    var C = mkCtx(), n = src.length, i = 0, q, j;
    while (i < n) {
      var ch = src.charAt(i);
      if (ch === '"' || ch === "'") {
        var qq = ch; q = i + 1;
        while (q < n) {
          if (src.charAt(q) === '\\') { q += 2; continue; }
          if (src.charAt(q) === qq) { q++; break; }
          q++;
        }
        push(C.all, i, q);
        if (qq === '"') push(C.dq, i, q); else push(C.sq, i, q);
        i = q; continue;
      }
      if (ch === '#') {
        j = src.indexOf('\n', i); if (j < 0) j = n;
        push(C.all, i, j); push(C.comments, i, j);
        i = j; continue;
      }
      if (ch === '/') {
        /* 除法 a/b 不当正则；只在「表达式起始位置」后把 /.../ 当正则保护 */
        var prev = i > 0 ? src.charAt(i - 1) : '\n';
        if (!/[A-Za-z0-9_)\]]/.test(prev)) {
          q = i + 1;
          while (q < n) {
            if (src.charAt(q) === '\\') { q += 2; continue; }
            if (src.charAt(q) === '/') { q++; break; }
            if (src.charAt(q) === '\n') { q = i + 1; break; }
            q++;
          }
          if (q > i + 1) { push(C.all, i, q); i = q; continue; }
        }
      }
      i++;
    }
    return C;
  }
  function awkTransform(src, v) {
    var C = awkRanges(src);
    if (v === 'cmt') return delComments(src, C.comments);
    if (v === 'oct') return octStrings(src, C.dq, /[\\]/);
    if (v === 'opaque') return editsApply(src, numEdits(src, C.all, opaqueBuild));
    return src;
  }

  /* ============ 4. SQL / SQLite ============
   * 保护区：单引号文本（'' 转义）、双引号标识符（"" 转义）、-- 行注释、/* *\/ 块注释。
   * cast 档把纯 ASCII 文本字面量换成 CAST(x'hex' AS TEXT) —— SQLite 真引擎实跑等价。
   */
  function sqlRanges(src) {
    var C = mkCtx(), n = src.length, i = 0, q, j;
    while (i < n) {
      var ch = src.charAt(i);
      if (ch === "'" || ch === '"') {
        var qq = ch; q = i + 1;
        while (q < n) {
          if (src.charAt(q) === qq && src.charAt(q + 1) === qq) { q += 2; continue; }
          if (src.charAt(q) === qq) { q++; break; }
          q++;
        }
        push(C.all, i, q);
        if (qq === "'") push(C.sq, i, q);
        i = q; continue;
      }
      if (ch === '-' && src.charAt(i + 1) === '-') {
        j = src.indexOf('\n', i); if (j < 0) j = n;
        push(C.all, i, j); push(C.comments, i, j);
        i = j; continue;
      }
      if (ch === '/' && src.charAt(i + 1) === '*') {
        j = src.indexOf('*/', i + 2); j = j < 0 ? n : j + 2;
        push(C.all, i, j); push(C.comments, i, j);
        i = j; continue;
      }
      i++;
    }
    return C;
  }
  function sqlTransform(src, v) {
    var C = sqlRanges(src), e = [];
    if (v === 'cmt') return delComments(src, C.comments);
    if (v === 'cast') {
      C.sq.forEach(function (r) {
        /* x'...' / X'...' 是 blob 字面量，不是文本；二次 CAST 会语法错 */
        if (r[0] > 0 && (src.charAt(r[0] - 1) === 'x' || src.charAt(r[0] - 1) === 'X')) return;
        var inner = src.slice(r[0] + 1, r[1] - 1);
        if (!inner.length || inner.indexOf("''") >= 0) return;
        var t = hexBytes(inner); if (!t) return;
        e.push({ a: r[0], b: r[1], rep: "CAST(x'" + t + "' AS TEXT)" });
      });
      return editsApply(src, e);
    }
    if (v === 'opaque') return editsApply(src, numEdits(src, C.all, opaqueBuild));
    return src;
  }

  /* ============ 5. 条目与引擎注册 ============ */
  var LANGS = {
    perl: { group: 'Perl 混淆', ext: 'pl',  variants: ['cmt', 'oct', 'opaque'] },
    tcl:  { group: 'Tcl 混淆',  ext: 'tcl', variants: ['oct', 'hex', 'cmt'] },
    awk:  { group: 'Awk 混淆',  ext: 'awk', variants: ['cmt', 'oct', 'opaque'] },
    sql:  { group: 'SQL 混淆',  ext: 'sql', variants: ['cmt', 'opaque', 'cast'] }
  };
  var NAMES = {
    perl: { cmt: 'Cmt 行注释擦除', oct: 'Oct 八进制字符串编码', opaque: 'Opaque 不透明常量' },
    tcl:  { oct: 'Oct 八进制字符串编码', hex: 'Hex 十六进制数字编码', cmt: 'Cmt 行注释擦除' },
    awk:  { cmt: 'Cmt 行注释擦除', oct: 'Oct 八进制字符串编码', opaque: 'Opaque 不透明常量' },
    sql:  { cmt: 'Cmt 注释擦除', opaque: 'Opaque 不透明常量', cast: 'Cast 十六进制文本编码' }
  };
  var LABEL = {
    perl: { cmt: '行注释擦除', oct: '八进制字符串编码', opaque: '不透明常量' },
    tcl:  { oct: '八进制字符串编码', hex: '十六进制数字编码', cmt: '行注释擦除' },
    awk:  { cmt: '行注释擦除', oct: '八进制字符串编码', opaque: '不透明常量' },
    sql:  { cmt: '注释擦除', opaque: '不透明常量', cast: '十六进制文本编码' }
  };
  var DETAIL = {
    cmt: '删除行注释（Perl/Tcl/Awk 的 #、SQL 的 -- 与 /* */）；字符串、正则、POD、heredoc、大括号块内的同名符号一律跳过，识别不出的上下文整段不改写。',
    oct: '把纯 ASCII 双引号字符串里的字符逐个改写成定长三位八进制转义，Perl/Tcl/Awk 解码后逐字节一致；含插值符号、反斜杠或非 ASCII 的字面量整条跳过。',
    opaque: '把多位十进制整数改写成等价的 (A + B) 加法式；字符串内、浮点、前导零、版本号与字段引用全部跳过。',
    hex: '仅把 expr { ... } 区间内的十进制整数改写成 0x 十六进制；大括号外的数字一律不动。',
    cast: "把纯 ASCII 单引号文本字面量改写成 CAST(x'十六进制字节' AS TEXT)，SQLite 解码后字符串逐字节一致；含转义单引号或非 ASCII 的字面量跳过。"
  };
  var TRANSFORM = { perl: perlTransform, tcl: tclTransform, awk: awkTransform, sql: sqlTransform };
  var _TAIL = ' 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。';

  Object.keys(LANGS).forEach(function (lang) {
    var L = LANGS[lang];
    OBF.registerEngine(lang, {
      LABEL: LABEL[lang], ext: L.ext, group: L.group,
      obfuscate: function (bytes, variant, label) {
        var sp = OBF.splitPre(S(bytes));
        var body = TRANSFORM[lang](sp.body, variant);
        var head = OBF.headText(lang, label || LABEL[lang][variant]);
        return OBF.concat(B(sp.bom + sp.shebang + sp.doctype), OBF.utf8(head), B(body));
      }
    });
    L.variants.forEach(function (vv) {
      var id = lang + '-obf-' + vv;
      if (typeof reg === 'function') reg({
        id: id,
        name: NAMES[lang][vv],
        group: L.group,
        info: lang.toUpperCase() + ' 源码混淆（' + LABEL[lang][vv] + '）：' + DETAIL[vv] + _TAIL,
        enc: function (bytes) {
          var out = OBF.engines[lang].obfuscate(bytes, vv, LABEL[lang][vv]);
          var s;
          try { s = new TextDecoder('utf-8').decode(out); }
          catch (e) { s = S(out); }
          return { text: s };
        }
      });
    });
  });

  root.OBF_EXTRA_META = {
    LANGS: LANGS, NAMES: NAMES, LABEL: LABEL, DETAIL: DETAIL,
    perlRanges: perlRanges, tclRanges: tclRanges, tclExprRanges: tclExprRanges,
    awkRanges: awkRanges, sqlRanges: sqlRanges,
    perlTransform: perlTransform, tclTransform: tclTransform,
    awkTransform: awkTransform, sqlTransform: sqlTransform
  };
})(typeof window !== 'undefined' ? window : globalThis);
