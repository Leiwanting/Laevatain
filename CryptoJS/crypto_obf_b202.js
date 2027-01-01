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
  

  function strRanges(src, q) {
    var R = [], i = 0;
    while (i < src.length) {
      if (src.charAt(i) === q) {
        var st = i; i++;
        while (i < src.length) {
          if (src.charAt(i) === '\\') { i += 2; continue; }
          if (src.charAt(i) === q) { i++; break; }
          if (src.charAt(i) === '\n') break;   
          i++;
        }
        R.push([st, Math.min(i, src.length)]);
      } else i++;
    }
    return R;
  }
  
  function commentRanges(src) {
    var R = [], off = 0, lines = src.split('\n');
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i], m = /^([ \t]*)#/.exec(L);
      if (m) R.push([off + m[1].length, off + L.length]);
      off += L.length + 1;
    }
    return R;
  }
  function apply(src, e) { return OBF.applyEdits(src, e); }

  function makeDefineRanges(src) {
    var R = [], off = 0, lines = src.split('\n'), inDef = false, st = 0;
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i].replace(/^\s+|\s+$/g, '');
      if (!inDef && /^define\s/.test(t)) { inDef = true; st = off; }
      else if (inDef && /^endef\s*$/.test(t)) { inDef = false; R.push([st, off + lines[i].length]); }
      off += lines[i].length + 1;
    }
    if (inDef) R.push([st, src.length]);
    return R;
  }
  function makeTransform(src, v) {
    var defs = makeDefineRanges(src), cmts = commentRanges(src), e = [], i, m, a, b;
    
    if (v === 'cmt') {
      var off = 0, lines = src.split('\n');
      for (i = 0; i < lines.length; i++) {
        var L = lines[i], mm = /^([ \t]*)#/.exec(L);
        if (mm && !inAny(defs, off + mm[1].length, off + L.length)) {
          var delEnd = off + L.length + 1;   
          e.push({ a: off, b: Math.min(delEnd, src.length), rep: '' });
        }
        off += L.length + 1;
      }
      return apply(src, e);
    }
    
    if (v === 'var') {
      var re = /\$\(([A-Za-z_][A-Za-z0-9_]*)\)/g;
      while ((m = re.exec(src))) {
        a = m.index; b = a + m[0].length;
        if (inAny(defs, a, b) || inAny(cmts, a, b)) continue;
        

        e.push({ a: a, b: b, rep: '${' + m[1] + '}' });
      }
      return apply(src, e);
    }
    

    if (v === 'def') {
      var off2 = 0, lines2 = src.split('\n');
      for (i = 0; i < lines2.length; i++) {
        var L2 = lines2[i], st = off2, en = off2 + L2.length;
        off2 += L2.length + 1;
        if (/^\t/.test(L2) || inAny(defs, st, en) || inAny(cmts, st, en)) continue;
        var mm2 = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*([^$#\\]*)$/.exec(L2);
        if (!mm2) continue;
        var val = mm2[2].replace(/\s+$/, '');
        if (val.length && /[\r\n]/.test(val)) continue;
        e.push({ a: st, b: en, rep: 'define ' + mm2[1] + '\n' + val + '\nendef' });
      }
      return apply(src, e);
    }
    return src;
  }

  
  function jqTransform(src, v) {
    var strs = strRanges(src, '"'), cmts = commentRanges(src), e = [], m, a, b, i;
    if (v === 'cmt') {
      var off = 0, lines = src.split('\n');
      for (i = 0; i < lines.length; i++) {
        var L = lines[i], mm = /^([ \t]*)#/.exec(L);
        if (mm && !inAny(strs, off + mm[1].length, off + L.length)) {
          e.push({ a: off, b: Math.min(off + L.length + 1, src.length), rep: '' });
        }
        off += L.length + 1;
      }
      return apply(src, e);
    }
    
    if (v === 'idx') {
      var re = /\.([A-Za-z_][A-Za-z0-9_]*)(?![A-Za-z0-9_(\[=?\/])/g;
      while ((m = re.exec(src))) {
        a = m.index; b = a + m[0].length;
        if (inAny(strs, a, b) || inAny(cmts, a, b)) continue;
        
        if (a > 0 && src.charAt(a - 1) === '.') continue;
        e.push({ a: a, b: b, rep: '.["' + m[1] + '"]' });
      }
      return apply(src, e);
    }
    
    if (v === 'str') {
      for (i = 0; i < strs.length; i++) {
        a = strs[i][0]; b = strs[i][1];
        if (inAny(cmts, a, b)) continue;
        var body = src.slice(a + 1, b - 1);
        if (body.indexOf('\\') >= 0 || !/^[\x20-\x7E]*$/.test(body) || !body.length) continue;
        var rep = '"';
        for (var k = 0; k < body.length; k++)
          rep += '\\u' + ('000' + body.charCodeAt(k).toString(16)).slice(-4);
        rep += '"';
        e.push({ a: a, b: b, rep: rep });
      }
      return apply(src, e);
    }
    return src;
  }

  
  function sedTransform(src, v) {
    var cmts = commentRanges(src), e = [], m, a, b, i;
    if (v === 'cmt') {
      var off = 0, lines = src.split('\n');
      for (i = 0; i < lines.length; i++) {
        var L = lines[i], mm = /^([ \t]*)#/.exec(L);
        
        if (mm && !/^\s*s#/.test(L)) {
          e.push({ a: off, b: Math.min(off + L.length + 1, src.length), rep: '' });
        }
        off += L.length + 1;
      }
      return apply(src, e);
    }
    
    if (v === 'cls') {
      var re = /\[([A-Za-z0-9])\]/g;
      while ((m = re.exec(src))) {
        a = m.index; b = a + m[0].length;
        if (inAny(cmts, a, b)) continue;
        
        if (a > 0 && src.charAt(a - 1) === '[') continue;
        if (src.charAt(b) === '-') continue;
        e.push({ a: a, b: b, rep: m[1] });
      }
      return apply(src, e);
    }
    
    if (v === 'del') {
      var re2 = /\bs\/([^/\\|\n]*)\/([^/\\|\n]*)\/([gIpwM0-9]*)/g;
      while ((m = re2.exec(src))) {
        a = m.index; b = a + m[0].length;
        if (inAny(cmts, a, b)) continue;
        e.push({ a: a, b: b, rep: 's|' + m[1] + '|' + m[2] + '|' + m[3] });
      }
      return apply(src, e);
    }
    return src;
  }

  
  var LANGS = {
    make: { group: 'Makefile 混淆', ext: 'mk',  variants: ['cmt', 'var', 'def'],
            name: 'Makefile', transform: makeTransform },
    jq:   { group: 'jq 混淆',      ext: 'jq',  variants: ['cmt', 'idx', 'str'],
            name: 'jq',       transform: jqTransform },
    sed:  { group: 'sed 混淆',     ext: 'sed', variants: ['cmt', 'cls', 'del'],
            name: 'sed',      transform: sedTransform }
  };
  var LABEL = {
    make: { cmt: 'Cmt 行注释擦除', var: 'Var 变量括号等价', def: 'Def define 块等价' },
    jq:   { cmt: 'Cmt 行注释擦除', idx: 'Idx 字段索引改写', str: 'Str 字符串 Unicode 编码' },
    sed:  { cmt: 'Cmt 行注释擦除', cls: 'Cls 单字符类改写', del: 'Del 替换分隔符改写' }
  };
  var NAMES = {
    make: { cmt: 'Cmt 行注释擦除', var: 'Var 变量括号等价', def: 'Def define 块等价' },
    jq:   { cmt: 'Cmt 行注释擦除', idx: 'Idx 字段索引改写', str: 'Str 字符串 Unicode 编码' },
    sed:  { cmt: 'Cmt 行注释擦除', cls: 'Cls 单字符类改写', del: 'Del 替换分隔符改写' }
  };
  var DETAIL = {
    cmt: '删除行首整行注释（define 块、字符串、s# 分隔符内的同名符号一律跳过）。',
    var: '把 $(NAME) 改写成等价的 ${NAME}；make 函数与 define 块内的括号不动。',
    def: '把单行简单赋值 NAME = VALUE 改写成等价的 define/endef 递归变量块；含 $、#、\\ 或 recipe 行跳过。',
    idx: '把 .foo 字段访问改写成等价的 .["foo"]；字符串、函数调用与可选字段跳过。',
    str: '把纯 ASCII 双引号字符串里的字符逐个改写成 \\uXXXX 转义，jq 解码后逐字节一致；含转义或非 ASCII 的字面量整条跳过。',
    cls: '把 [X] 单字符类改写成等价的 X，仅放行字母数字（放行正则元字符会改变语义）。',
    del: '把 s/a/b/ 的分隔符改写成等价的 s|a|b|；模式或替换里含 |、\\ 的跳过。'
  };
  var TAIL = ' 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名。这是可读性混淆，不是加密。';

  Object.keys(LANGS).forEach(function (lang) {
    var L = LANGS[lang];
    OBF.registerEngine(lang, {
      LABEL: LABEL[lang], ext: L.ext, group: L.group,
      obfuscate: function (bytes, variant, label) {
        var sp = OBF.splitPre(S(bytes));
        var body = L.transform(sp.body, variant);
        var head = OBF.headText(lang, label || LABEL[lang][variant]);
        return OBF.concat(B(sp.bom + sp.shebang + sp.doctype), OBF.utf8(head), B(body));
      }
    });
    L.variants.forEach(function (vv) {
      var id = lang + '-obf-' + vv;
      if (typeof reg === 'function') reg({
        id: id, name: NAMES[lang][vv], group: L.group,
        info: L.name + ' 源码混淆（' + LABEL[lang][vv] + '）：' + DETAIL[vv] + TAIL,
        enc: function (bytes) {
          var out = OBF.engines[lang].obfuscate(bytes, vv, LABEL[lang][vv]);
          var s;
          try { s = new TextDecoder('utf-8').decode(out); }
          catch (er) { s = S(out); }
          return { text: s };
        }
      });
    });
  });
  root.OBF_B202_META = { LANGS: LANGS, LABEL: LABEL, NAMES: NAMES, DETAIL: DETAIL,
    makeTransform: makeTransform, jqTransform: jqTransform, sedTransform: sedTransform };
})(typeof window !== 'undefined' ? window : globalThis);
