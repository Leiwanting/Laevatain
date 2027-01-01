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

  
  function oct3(s) {
    var out = '', i;
    for (i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c > 127) return null;           
      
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
  
  function numEdits(src, all, build, opts) {
    var e = [], re = /(^|[^0-9A-Za-z_$.])(\d{2,9})(?=$|[^0-9A-Za-z_.])/g, m;
    while ((m = re.exec(src))) {
      var a = m.index + m[1].length, b = a + m[2].length;
      if (inAny(all, a, b)) continue;
      if (m[2].charAt(0) === '0') continue;   
      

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
        
        if (i > 0 && src.charAt(i - 1) === '$') { push(C.all, i, i + 1); i++; continue; }
        j = src.indexOf('\n', i); if (j < 0) j = n;
        push(C.all, i, j); push(C.comments, i, j);
        i = j; continue;
      }
      if (ch === '/') {
        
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
