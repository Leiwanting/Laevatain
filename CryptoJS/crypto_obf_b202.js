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
/* crypto_obf_b202.js —— 三个新代码混淆大类
 *
 * Makefile / jq / sed，每门 3 档共 9 条。三门在本环境里都有【真解释器】：
 *   make -> make -f <file> <target>
 *   jq   -> jq -f <prog> <input.json>
 *   sed  -> sed -f <prog> <input.txt>
 * 全部比 stdout + exit code，不采信实现自己的判断（旧 agent 立下的硬规矩）。
 *
 * 沿用 b198 的四条：只做切片替换、不重建语法树、宁可少改绝不改坏、
 * 署名头用 OBF.headText（语言注释语法已在 common.js 的 COMMENT 里注册）。
 *
 * ⚠ 三门各自最容易「不报错、只输出错」的地方：
 *   Makefile：define..endef 块内的 # 是正文不是注释；$(shell ...) 里的
 *             括号不是「变量引用」；recipe 行（tab 开头）不能当赋值语句。
 *   jq：字符串里的 # 与 .foo 不是注释/字段；.foo?、.foo(...) 不能改。
 *   sed：s#...#...# 里的 # 不是注释；[.] 改成 . 会变成通配（语义破坏），
 *        所以 Cls 只放行字母数字单字符类。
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
  /* 扫描字符串的字节区间（按 Latin-1 单字节处理，UTF-8 源码里 0x22 仍是引号）。
   * 支持 \ 转义；返回 [start,end] 列表，含引号本身。 */
  function strRanges(src, q) {
    var R = [], i = 0;
    while (i < src.length) {
      if (src.charAt(i) === q) {
        var st = i; i++;
        while (i < src.length) {
          if (src.charAt(i) === '\\') { i += 2; continue; }
          if (src.charAt(i) === q) { i++; break; }
          if (src.charAt(i) === '\n') break;   /* 未闭合：只保护到行尾 */
          i++;
        }
        R.push([st, Math.min(i, src.length)]);
      } else i++;
    }
    return R;
  }
  /* 行注释区间：行首（可有空白）# 到行尾。 */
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

  /* ============ Makefile ============ */
  /* define..endef 区间：块内 # 是正文，且不能把整块当赋值行改写。 */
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
    /* 行注释擦除：define 块内跳过 */
    if (v === 'cmt') {
      var off = 0, lines = src.split('\n');
      for (i = 0; i < lines.length; i++) {
        var L = lines[i], mm = /^([ \t]*)#/.exec(L);
        if (mm && !inAny(defs, off + mm[1].length, off + L.length)) {
          var delEnd = off + L.length + 1;   /* 连同换行一起删 */
          e.push({ a: off, b: Math.min(delEnd, src.length), rep: '' });
        }
        off += L.length + 1;
      }
      return apply(src, e);
    }
    /* 变量引用括号等价 $(NAME) <-> ${NAME} */
    if (v === 'var') {
      var re = /\$\(([A-Za-z_][A-Za-z0-9_]*)\)/g;
      while ((m = re.exec(src))) {
        a = m.index; b = a + m[0].length;
        if (inAny(defs, a, b) || inAny(cmts, a, b)) continue;
        /* make 函数形如 $(shell ...)、$(if ...) 不会被上面的正则匹配（含空格），
           但 $(VAR) 后面紧跟 ':' 或 '=' 时是赋值/目标，仍等价，放行。 */
        e.push({ a: a, b: b, rep: '${' + m[1] + '}' });
      }
      return apply(src, e);
    }
    /* 简单赋值 -> define/endef 等价块。
     * 只放行：行首 NAME = VALUE，VALUE 单行、不含 $ # \ 、非 recipe(tab 开头)。 */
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

  /* ============ jq ============ */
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
    /* .foo -> .["foo"]：后面不能跟 ( [ = ? / 数字字母，避免函数调用/可选/索引 */
    if (v === 'idx') {
      var re = /\.([A-Za-z_][A-Za-z0-9_]*)(?![A-Za-z0-9_(\[=?\/])/g;
      while ((m = re.exec(src))) {
        a = m.index; b = a + m[0].length;
        if (inAny(strs, a, b) || inAny(cmts, a, b)) continue;
        /* 前面是 '.' 说明是 .. 或 ...，跳过 */
        if (a > 0 && src.charAt(a - 1) === '.') continue;
        e.push({ a: a, b: b, rep: '.["' + m[1] + '"]' });
      }
      return apply(src, e);
    }
    /* 纯 ASCII 双引号字符串 -> \uXXXX；含转义/非 ASCII 的整条跳过 */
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

  /* ============ sed ============ */
  function sedTransform(src, v) {
    var cmts = commentRanges(src), e = [], m, a, b, i;
    if (v === 'cmt') {
      var off = 0, lines = src.split('\n');
      for (i = 0; i < lines.length; i++) {
        var L = lines[i], mm = /^([ \t]*)#/.exec(L);
        /* ⚠ s#...#...# 里的 # 不是注释；这类行整行跳过 */
        if (mm && !/^\s*s#/.test(L)) {
          e.push({ a: off, b: Math.min(off + L.length + 1, src.length), rep: '' });
        }
        off += L.length + 1;
      }
      return apply(src, e);
    }
    /* 单字符类 [X] -> X，X 仅字母数字（放行元字符会改变正则语义） */
    if (v === 'cls') {
      var re = /\[([A-Za-z0-9])\]/g;
      while ((m = re.exec(src))) {
        a = m.index; b = a + m[0].length;
        if (inAny(cmts, a, b)) continue;
        /* 前面是 '[' 或后面是 '-' 说明是区间/复合类的一部分，跳过 */
        if (a > 0 && src.charAt(a - 1) === '[') continue;
        if (src.charAt(b) === '-') continue;
        e.push({ a: a, b: b, rep: m[1] });
      }
      return apply(src, e);
    }
    /* s/../../ 分隔符 / -> |，模式与替换里不含 | 与 \（避免转义歧义） */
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

  /* ============ 注册 ============ */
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
