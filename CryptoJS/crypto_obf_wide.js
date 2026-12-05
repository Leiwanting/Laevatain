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
/* crypto_obf_wide.js —— 按公开混淆技术清单补齐 16 档（第 187 批）
 *
 * 来源：公开资料里各语言反复出现的变换，挑「当前实现还没有」且
 * 「只用切片替换就能保证语义等价」的补上。不重建语法树、不用 printer。
 *
 *   cpp  : mba   算术表达式替换（指令替换 / MBA 的最轻量形态）[OLLVM sub]
 *          split 相邻字面量拆分（字符串拆分，C++ 用编译期相邻拼接）
 *   java : mba 算术表达式替换 / split 字符串拆分拼接
 *   py   : mba / split / imp 动态导入调用（__import__ + getattr）
 *   js   : pool 字符串数组池 + 索引解码（obfuscator.io 招牌）
 *          prop 点号属性 → 括号字符串拼接（document['coo'+'kie']）
 *          split 字符串拆分拼接
 *   html : case 标签大小写扰动 / hexent 十六进制字符实体
 *   css  : calc calc() 等价表达式 / uni 选择器 Unicode 转义
 *   lua  : len 表长度编码（数字不以字面量出现）/ junk 垃圾块注入
 *
 * 刻意没做的：控制流平坦化 / 自定义 VM / 不透明谓词 / 反调试 / 域名锁 /
 * JSFuck 一类符号艺术。它们要么需要重建控制流（会破坏「只做切片」的
 * 结构性保证），要么产生的代码无法在本项目「实跑比对 stdout」的裁判下
 * 证明等价。清单里查到了，但不硬塞。
 *
 * 定位照旧：抗静态阅读的可读性混淆，不是加密；解码器/常量池与原文同文件。
 */
(function (root) {
  'use strict';
  var OBF = root.OBF;
  if (!OBF || !OBF.engines || typeof OBF.applyEdits !== 'function') return;
  var S = OBF.b2l, B = OBF.l2b, AE = OBF.applyEdits;

  /* ---------------- 词法器 ----------------
   * 与 crypto_obf_src.js 的 scan 同构（本文件不依赖它未导出的内部函数）。
   * t ∈ ws / comment / str / num / ident / other；str 带 q 与 skip 标记。 */
  function lex(src, cfg) {
    var toks = [], i = 0, n = src.length, c, c2, j, k, q, ok, d, tri, p, eq, close, e, pv, allow, last, cls, esc, found;
    function idCh(ch) { return /[A-Za-z0-9_$]/.test(ch); }
    function idStart(ch) { return /[A-Za-z_$]/.test(ch); }
    function prevMeaningful(idx) {
      for (var z = idx - 1; z >= 0; z--) if (!/[ \t\r\n]/.test(src.charAt(z))) return src.charAt(z);
      return '';
    }
    while (i < n) {
      c = src.charAt(i); c2 = src.substr(i, 2);
      if (cfg.triples) {
        tri = null;
        for (k = 0; k < cfg.triples.length; k++)
          if (src.substr(i, cfg.triples[k].length) === cfg.triples[k]) { tri = cfg.triples[k]; break; }
        if (tri) {
          j = src.indexOf(tri, i + tri.length); j = j < 0 ? n : j + tri.length;
          toks.push({ t: 'str', a: i, b: j, raw: src.slice(i, j), q: tri, skip: true }); i = j; continue;
        }
      }
      if (cfg.raw && c === 'R' && src.charAt(i + 1) === '"') {
        p = i + 2; eq = '';
        while (p < n && eq.length < 16 && src.charAt(p) !== '(') { eq += src.charAt(p); p++; }
        if (src.charAt(p) === '(') {
          close = ')' + eq + '"'; e = src.indexOf(close, p + 1);
          j = e < 0 ? n : e + close.length;
          toks.push({ t: 'str', a: i, b: j, raw: src.slice(i, j), skip: true }); i = j; continue;
        }
      }
      if (cfg.line && c2 === cfg.line) {
        j = src.indexOf('\n', i); if (j < 0) j = n;
        toks.push({ t: 'comment', a: i, b: j, raw: src.slice(i, j), line: true }); i = j; continue;
      }
      if (cfg.block && c2 === cfg.block[0]) {
        e = src.indexOf(cfg.block[1], i + 2); j = e < 0 ? n : e + cfg.block[1].length;
        toks.push({ t: 'comment', a: i, b: j, raw: src.slice(i, j), line: false }); i = j; continue;
      }
      if (cfg.regex && c === '/' && c2 !== '//' && c2 !== '/*') {
        pv = prevMeaningful(i);
        allow = /[=([!,:;?{}&|+\-*%~^<>]/.test(pv) || pv === '';
        if (!allow) {
          last = toks[toks.length - 1];
          if (last && last.t === 'ident' &&
              /^(return|typeof|case|delete|void|instanceof|in|of|new|throw|else|do|yield)$/.test(last.raw)) allow = true;
        }
        if (allow) {
          j = i + 1; cls = false; esc = false; found = false;
          while (j < n) {
            d = src.charAt(j);
            if (esc) { esc = false; j++; continue; }
            if (d === '\\') { esc = true; j++; continue; }
            if (d === '[') { cls = true; j++; continue; }
            if (d === ']') { cls = false; j++; continue; }
            if (d === '/' && !cls) { found = true; j++; break; }
            if (d === '\n') break;
            j++;
          }
          if (found) {
            while (j < n && /[a-z]/i.test(src.charAt(j))) j++;
            toks.push({ t: 'str', a: i, b: j, raw: src.slice(i, j), skip: true }); i = j; continue;
          }
        }
      }
      if (cfg.quotes && cfg.quotes.indexOf(c) >= 0) {
        q = c; j = i + 1; ok = true;
        while (j < n) {
          d = src.charAt(j);
          if (d === '\\') { j += 2; continue; }
          if (d === q) { j++; break; }
          if (d === '\n' && !cfg.multilineStr) { ok = false; break; }
          j++;
        }
        if (j > n) j = n;
        toks.push({ t: 'str', a: i, b: j, raw: src.slice(i, j), q: q, skip: !ok }); i = j; continue;
      }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src.charAt(i + 1)))) {
        j = i; while (j < n && /[0-9A-Za-z_.]/.test(src.charAt(j))) j++;
        toks.push({ t: 'num', a: i, b: j, raw: src.slice(i, j) }); i = j; continue;
      }
      if (idStart(c)) {
        j = i + 1; while (j < n && idCh(src.charAt(j))) j++;
        toks.push({ t: 'ident', a: i, b: j, raw: src.slice(i, j) }); i = j; continue;
      }
      if (/[ \t\r\n]/.test(c)) {
        j = i + 1; while (j < n && /[ \t\r\n]/.test(src.charAt(j))) j++;
        toks.push({ t: 'ws', a: i, b: j, raw: src.slice(i, j) }); i = j; continue;
      }
      toks.push({ t: 'other', a: i, b: i + 1, raw: c }); i++;
    }
    return toks;
  }

  var CFG = {
    cpp:  { quotes: ['"', "'"], line: '//', block: ['/*', '*/'], raw: true },
    java: { quotes: ['"', "'"], line: '//', block: ['/*', '*/'] },
    py:   { quotes: ['"', "'"], line: '#', triples: ['"""', "'''"] },
    js:   { quotes: ['"', "'", '`'], line: '//', block: ['/*', '*/'], regex: true, triples: ['`'] },
    css:  { quotes: ['"', "'"], block: ['/*', '*/'] }
  };
  function prevOf(toks, idx) {
    for (var i = idx - 1; i >= 0; i--) if (toks[i].t !== 'ws' && toks[i].t !== 'comment') return toks[i];
    return null;
  }
  function nextOf(toks, idx) {
    for (var i = idx + 1; i < toks.length; i++) if (toks[i].t !== 'ws' && toks[i].t !== 'comment') return toks[i];
    return null;
  }
  function lineHead(src, a) {
    var s = src.lastIndexOf('\n', a - 1) + 1;
    return src.slice(s, a);
  }

  /* ---------------- A. 算术表达式替换（cpp / java / py） ----------------
   * 纯十进制整数 N → (A + B)，A+B=N 且 A,B 都 ≥1。
   * 跳过 0/1（C++ 的 null pointer constant 必须是字面量 0）、浮点、后缀、
   * 数字分隔符、十六进制、C++ 预处理行、Python match-case 的字面量模式。 */
  function numMBA(src, lang) {
    var toks = lex(src, CFG[lang]), edits = [], i, t, N, A, head;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (t.t !== 'num' || !/^[0-9]{1,9}$/.test(t.raw)) continue;
      N = parseInt(t.raw, 10);
      if (N < 2) continue;
      head = lineHead(src, t.a);
      if (/^\s*#/.test(head)) continue;                       // C++ 预处理行
      if (/^\s*case\s+$/.test(head)) continue;                // Python match-case / JS case
      if (t.a > 0 && src.charAt(t.a - 1) === '.') continue;  // 成员访问 / 浮点尾
      var pv = prevOf(toks, i);
      if (pv && pv.t === 'ident' && pv.b === t.a) continue;  // 紧贴标识符（后缀/前缀）
      A = Math.floor(N / 2);
      edits.push({ a: t.a, b: t.b, rep: '(' + A + ' + ' + (N - A) + ')' });
    }
    return AE(src, edits);
  }

  /* ---------------- B. 字符串拆分拼接（cpp / java / py / js） ----------------
   * 关键：切点只落在「转义序列之间」，原文片段逐字复用，绝不重新转义。
   * C++ 用相邻字面量编译期拼接（"a" "b"），不能用 +（const char* 不支持）。
   * 跳过前缀字面量（L""/f""/b""）、字符字面量 'A'、指令序言与 docstring、对象键。 */
  function escAdvance(raw, p) {
    var c = raw.charAt(p + 1), j;
    if (c === 'x') return 4;                       // \xNN
    if (c === 'u') {
      if (raw.charAt(p + 2) === '{') { j = raw.indexOf('}', p + 3); return j < 0 ? 2 : j - p + 1; }
      return 6;                                    // \uNNNN
    }
    if (c >= '0' && c <= '7') { j = 2; while (j < 4 && raw.charAt(p + j) >= '0' && raw.charAt(p + j) <= '7') j++; return j; }
    return 2;
  }
  function safeCut(raw) {
    var len = raw.length, bounds = [], p = 1;
    while (p < len - 1) {
      if (raw.charAt(p) === '\\') { p += escAdvance(raw, p); continue; }
      p++; if (p < len - 1) bounds.push(p);
    }
    if (!bounds.length) return -1;
    return bounds[Math.floor(bounds.length / 2)];
  }
  var ALLOW_PREV = { '(': 1, ',': 1, '=': 1, '+': 1, '[': 1, ':': 1, '?': 1, 'return': 1, 'yield': 1, '=>': 1 };
  function strSplit(src, lang) {
    var toks = lex(src, CFG[lang]), edits = [], i, t, cut, pv, nx;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (t.t !== 'str' || t.skip || typeof t.q !== 'string' || t.q.length !== 1) continue;
      if (t.q === "'" && (lang === 'cpp' || lang === 'java')) continue;   // 字符字面量
      /* b198（深挖）：src 是 Latin-1 字节串，UTF-8 汉字占 3 个「字符」。
       * safeCut 在字符位上切，会把多字节序列劈成两半，拆出来的两个字符串
       * 各带半个字符 → 运行期输出乱码且不报错。含非 ASCII 一律跳过。 */
      if (/[^\x00-\x7f]/.test(t.raw)) continue;
      if (t.raw.length < 4) continue;
      pv = prevOf(toks, i);
      if (!pv) continue;                                    // 文件首字符串：directive / docstring
      if (pv.t === 'ident' && pv.b === t.a) continue;      // L"" / f"" / b"" 等前缀
      if (!ALLOW_PREV[pv.raw]) continue;                   // 对象键 { / 语句开头 等
      if (pv.raw === ':' && /\n/.test(src.slice(pv.b, t.a))) continue;  // 缩进块首行 docstring
      nx = nextOf(toks, i);
      /* 后面紧跟 . / [ / ( 时不能拆：("1" + "2".match(re)) 会因 + 优先级
         低于成员访问而变成 "1" + ["2"]，语义静默改变且不报错。 */
      if (nx && (nx.raw === ':' || nx.raw === '.' || nx.raw === '[' || nx.raw === '(')) continue;
      cut = safeCut(t.raw);
      if (cut < 0) continue;
      var sep = lang === 'cpp' ? '" "' : t.q + ' + ' + t.q;
      /* e.g. "hello\tworld" → "hello" + "\tworld" */
      var rep = t.raw.slice(0, cut) + t.q + (lang === 'cpp' ? ' ' + t.q : ' + ' + t.q) + t.raw.slice(cut);
      void sep;
      edits.push({ a: t.a, b: t.b, rep: rep });
    }
    return AE(src, edits);
  }

  /* ---------------- C. Python 动态导入调用 ----------------
   * `import math` → `math = __import__("math")`；`math.sqrt(` → `getattr(math,"sqrt")(`
   * 只改顶层/缩进块的绝对导入（不含 as / 逗号 / 点号），只改紧跟 ( 的属性调用。
   * from-import 一律跳过，不猜相对导入语义。 */
  function pyImp(src) {
    var out = src.replace(/^([ \t]*)import[ \t]+([A-Za-z_][A-Za-z0-9_]*)[ \t]*$/gm,
      function (all, ind, mod) { return ind + mod + ' = __import__("' + mod + '")'; });
    var toks = lex(out, CFG.py), edits = [], i, t, pv, ppv, nx;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (t.t !== 'ident' || t.raw.length < 2) continue;
      pv = prevOf(toks, i);
      if (!pv || pv.t !== 'other' || pv.raw !== '.') continue;
      ppv = prevOf(toks, i - 1);
      if (!ppv || ppv.t !== 'ident') continue;             // super().foo() 等跳过
      nx = nextOf(toks, i);
      if (!nx || nx.raw !== '(') continue;                 // 只改调用位置
      if (ppv.raw === 'self' || ppv.raw === 'cls') continue;
      edits.push({ a: ppv.a, b: t.b, rep: 'getattr(' + ppv.raw + ', "' + t.raw + '")' });
    }
    return AE(out, edits);
  }

  /* ---------------- D. JS 字符串数组池 ----------------
   * 把所有「表达式位置」的字符串抽到顶部数组，原位改成 _LsCT_S(k)。
   * 跳过：指令序言、import/export/from 说明符、对象键、正则、模板串。
   * 池定义插在 directive prologue 之后，否则 "use strict" 不再是首语句。 */
  function jsPool(src) {
    var toks = lex(src, CFG.js), edits = [], pool = [], i, t, pv, nx, first = -1;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (t.t !== 'str' || t.skip || typeof t.q !== 'string' || t.q.length !== 1) continue;
      if (t.q === '`') continue;
      if (first < 0) first = i;
      if (i === first) continue;                            // "use strict" / 首个 directive
      if (/^(use\s|"use\s)/.test(t.raw.slice(1))) continue;
      pv = prevOf(toks, i);
      if (!pv) continue;
      if (pv.t === 'ident' && /^(import|export|from)$/.test(pv.raw)) continue;
      if (!ALLOW_PREV[pv.raw] && !(pv.t === 'ident' && !/^(case|import|export|from)$/.test(pv.raw))) continue;
      nx = nextOf(toks, i);
      if (nx && nx.raw === ':') continue;                  // 对象键 / 三元保守跳过
      var k = pool.length;
      pool.push(t.raw);
      edits.push({ a: t.a, b: t.b, rep: '_LsCT_S(' + k + ')' });
    }
    if (!pool.length) return src;
    if (src.indexOf('_LsCT_S') >= 0 || src.indexOf('_LsCT_P') >= 0) return src;  // 名字冲突则不动
    var body = AE(src, edits);
    var m = /^\s*(?:"use strict"|'use strict')[ \t]*;?/.exec(body);
    var at = m ? m[0].length : 0;
    var header = 'var _LsCT_P=[' + pool.join(',') + '];function _LsCT_S(i){return _LsCT_P[i];}\n';
    return body.slice(0, at) + header + body.slice(at);
  }

  /* ---------------- E. JS 点号属性改写 ----------------
   * obj.foo → obj["f" + "oo"]。跳过可选链、数字成员、正则与字符串内部。 */
  function jsProp(src) {
    var toks = lex(src, CFG.js), edits = [], i, t, pv, ppv;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (t.t !== 'ident' || t.raw.length < 2 || /^_LsCT_/.test(t.raw)) continue;
      pv = prevOf(toks, i);
      if (!pv || pv.t !== 'other' || pv.raw !== '.') continue;
      ppv = prevOf(toks, i - 1);
      if (!ppv || ppv.t === 'num' || ppv.t === 'str' || (ppv.t === 'other' && (ppv.raw === '.' || ppv.raw === '?'))) continue;
      var cut = 1;
      edits.push({ a: pv.a, b: t.b, rep: '["' + t.raw.slice(0, cut) + '" + "' + t.raw.slice(cut) + '"]' });
    }
    return AE(src, edits);
  }

  /* ---------------- F. HTML 标签大小写扰动 ----------------
   * 只改标签名（HTML 标签名大小写不敏感）；属性值、文本、注释、script/style
   * 原始文本区一律不动。裁判 HTMLParser 会把 tag.lower() 归一化。 */
  function htmlCase(src) {
    var out = [], i = 0, n = src.length, j, name, end, q, edits = [], mode = 'text', rawTag = '';
    function addTag(a, b, nm, idx) {
      var r = '';
      for (var z = 0; z < nm.length; z++) {
        var ch = nm.charAt(z);
        r += ((z + idx) % 2 === 0) ? ch.toUpperCase() : ch.toLowerCase();
      }
      if (r !== nm) edits.push({ a: a, b: b, rep: r });
    }
    while (i < n) {
      if (src.substr(i, 4) === '<!--') { j = src.indexOf('-->', i + 4); i = j < 0 ? n : j + 3; continue; }
      if (src.charAt(i) === '<' && /[A-Za-z/]/.test(src.charAt(i + 1))) {
        j = i + 1; end = false;
        if (src.charAt(j) === '/') { end = true; j++; }
        name = '';
        while (j < n && /[A-Za-z0-9]/.test(src.charAt(j))) { name += src.charAt(j); j++; }
        if (!name) { i++; continue; }
        addTag(j - name.length, j, name, end ? 1 : 0);
        /* 跳过标签余部（引号内的 < 不算标签） */
        q = '';
        while (j < n) {
          var c = src.charAt(j);
          if (q) { if (c === q) q = ''; }
          else if (c === '"' || c === "'") q = c;
          else if (c === '>') { j++; break; }
          j++;
        }
        if (!end && /^(script|style|textarea|title|pre|xmp|iframe|noembed|noframes)$/i.test(name)) {
          var closeRe = new RegExp('</\\s*' + name + '\\s*>', 'i');
          var rest = src.slice(j), mm = closeRe.exec(rest);
          var stop = mm ? j + mm.index : n;
          i = stop; continue;
        }
        i = j; continue;
      }
      i++;
    }
    return AE(src, edits);
  }

  /* ---------------- G/H. CSS 声明值区替换 ----------------
   * 只在最内层 { ... } 块里、冒号之后的片段上动手；@media 的 selector 不碰。
   * 字符串/注释整体划为保护区。 */
  var UNIT = '(px|em|rem|%|pt|pc|in|cm|mm|ex|ch|vh|vw|vmin|vmax|deg|rad|grad|turn|s|ms)';
  function cssDecl(src, replacer) {
    var toks = lex(src, CFG.css);
    var guard = toks.filter(function (t) { return t.t === 'str' || t.t === 'comment'; })
                    .map(function (t) { return [t.a, t.b]; });
    function guarded(a, b) {
      for (var g = 0; g < guard.length; g++) if (a < guard[g][1] && b > guard[g][0]) return true;
      return false;
    }
    var edits = [], bre = /\{([^{}]*)\}/g, bm;
    while ((bm = bre.exec(src))) {
      var blk = bm[1], base = bm.index + 1;
      if (/calc/i.test(blk)) continue;
      var dre = /:\s*([^;{}"']*)/g, dm;
      while ((dm = dre.exec(blk))) {
        var a = base + dm.index + dm[0].length - dm[1].length, b = a + dm[1].length;
        if (!dm[1] || guarded(a, b)) continue;
        var r = dm[1].replace(new RegExp('\\b(\\d+)' + UNIT + '\\b', 'gi'), replacer);
        if (r !== dm[1]) edits.push({ a: a, b: b, rep: r });
      }
    }
    return AE(src, edits);
  }
  function cssCalc(src) {
    return cssDecl(src, function (all, num, unit) {
      var N = parseInt(num, 10);
      if (N < 2 || N > 100000) return all;
      var A = Math.floor(N / 2);
      return 'calc(' + A + unit + ' + ' + (N - A) + unit + ')';
    });
  }

  /* ---------------- I. CSS 选择器 Unicode 转义 ----------------
   * 只改类选择器 .foo 的字母，每个字符固定用 6 位 hex escape，避免后续
   * hex 字符被吞进同一个转义（CSS 最多吃 6 位）。ID / 伪类 / keyframes 不动。 */
  function cssUni(src) {
    var edits = [], re = /([^{}]+)\{/g, m;
    while ((m = re.exec(src))) {
      var sel = m[1], base = m.index, sre = /\.([A-Za-z_][A-Za-z0-9_-]*)/g, sm;
      while ((sm = sre.exec(sel))) {
        var nm = sm[1], a = base + sm.index + 1, b = a + nm.length;
        var r = '', z, h;
        for (z = 0; z < nm.length; z++) {
          h = nm.charCodeAt(z).toString(16);
          if (h.length > 2) continue;                    // 非 ASCII 跳过
          while (h.length < 6) h = '0' + h;
          r += '\\' + h;
        }
        if (r) edits.push({ a: a, b: b, rep: r });
      }
    }
    return AE(src, edits);
  }

  /* ---------------- J/K. Lua 两档 ---------------- */
  function luaNumLen(src) {
    var toks = lex(src, { quotes: ['"', "'"], line: '--', block: ['--[[', ']]'], triples: ['[[', ']]'] });
    var edits = [], i, t, N;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (t.t !== 'num' || !/^[0-9]{1,2}$/.test(t.raw)) continue;
      N = parseInt(t.raw, 10);
      if (N > 32) continue;
      if (t.a > 0 && src.charAt(t.a - 1) === '.') continue;
      var pv = prevOf(toks, i);
      if (pv && pv.t === 'ident' && pv.b === t.a) continue;
      var els = [];
      for (var z = 0; z < N; z++) els.push('0');
      edits.push({ a: t.a, b: t.b, rep: '#{' + els.join(',') + '}' });
    }
    return AE(src, edits);
  }
  var LUA_JUNK = [
    'if 1 == 2 then local _lsct_dead = 0 end',
    'pcall(function() error("lsct") end)',
    'local _lsct_noop = (loadstring or load)("")'
  ].join('\n') + '\n';

  /* ---------------- 组装与注册 ---------------- */
  var GROUPS = { cpp: 'C++ 混淆', java: 'Java 混淆', py: 'Python 混淆', js: 'JS 混淆',
    html: 'HTML 混淆', css: 'CSS 混淆', lua: 'Lua 混淆' };
  var VARIANTS = {
    cpp: ['mba', 'split'], java: ['mba', 'split'], py: ['mba', 'split', 'imp'],
    js: ['pool', 'prop', 'split'], html: ['case', 'hexent'],
    css: ['calc', 'uni'], lua: ['len', 'junk']
  };
  var NAMES = {
    cpp:  { mba: '算术表达式替换', split: '相邻字面量拆分' },
    java: { mba: '算术表达式替换', split: '字符串拆分拼接' },
    py:   { mba: '算术表达式替换', split: '字符串拆分拼接', imp: '动态导入调用' },
    js:   { pool: '字符串数组池', prop: '属性访问改写', split: '字符串拆分拼接' },
    html: { case: '标签大小写扰动', hexent: '十六进制实体' },
    css:  { calc: 'calc 等价表达式', uni: '选择器 Unicode 转义' },
    lua:  { len: '表长度编码', junk: '垃圾块注入' }
  };
  var INFO = {};
  var DETAIL = {
    mba: '把纯十进制整数字面量改写成等价的 (A + B) 算术表达式（指令替换 / MBA 的最轻量形态）。跳过 0 与 1（C++ 的空指针常量必须是字面量 0）、浮点、后缀、数字分隔符、十六进制、预处理行与 match-case 的字面量模式；切片替换不重建表达式。',
    split: '把字符串常量在转义序列之间切成两段再拼接，原文片段逐字复用、不重新转义。C++ 用相邻字面量的编译期拼接（const char* 不支持 +），Java/Python/JS 用 +。跳过前缀字面量（L"" / f"" / b""）、字符字面量、指令序言、docstring 与对象键。',
    imp: '把绝对导入 `import X` 改写为 `X = __import__("X")`，并把紧跟调用括号的 `X.m(` 改写为 `getattr(X, "m")(`。带 as、逗号、点号与 from-import 的形式一律跳过，不猜测相对导入语义。',
    pool: '把所有表达式位置的字符串抽到文件顶部的数组，原位改成索引解码函数 _LsCT_S(k)（javascript-obfuscator 的经典形态）。数组定义插在 "use strict" 指令序言之后，跳过模块说明符、对象键、正则与模板字符串；解码器与明文同处一个文件，只增加静态阅读成本。',
    prop: '把点号属性访问 obj.foo 改写成 obj["f" + "oo"]，属性名由拼接产生。跳过可选链、数字成员、正则与字符串内部；getter / 方法调用的 this 绑定不变。',
    case: '按确定性规则扰动 HTML 标签名的大小写（HTML 标签名大小写不敏感），属性值、文本节点、注释与 script/style 等原始文本区原样保留；浏览器解析结果与原文一致。',
    hexent: '在字符实体档的基础上把十进制字符引用 &#65; 改写为等价的十六进制形式 &#x41;，浏览器解码后文本一致；script/style 原始文本元素原样保留。',
    calc: '把声明值里带单位的正整数 N 改写为 calc(A + B)（A+B=N，单位相同），例如 10px → calc(5px + 5px)。只作用于最内层规则块的声明值区，跳过零值、已在 calc 内的值与 @media 选择器。',
    uni: '把 CSS 类选择器的每个字符改写为固定 6 位的 Unicode 十六进制转义（.foo → .\\000066\\00006f\\00006f），浏览器解析出的选择器名不变；固定 6 位是为了避免后续 hex 字符被吞进同一个转义。ID、伪类与 @keyframes 名不动。',
    len: '把 0~32 的十进制整数改写为表长度表达式 #{0,0,...}，数字本身不再以字面量出现在源码里（Lua 混淆里对抗常量折叠的常见手法）。仅作用于代码 token，字符串与注释内不改；再经词法压缩与两行 LsCT 署名后输出。',
    junk: '在正文之前注入三段永不生效的垃圾块：恒假分支里的死局部变量、被 pcall 捕获的 error 调用、以及只编译不调用的空 load。不会改变输出流；宿主需提供 load 或 loadstring（Lua 5.1+ 标准库均有）。'
  };
  var LANGS = Object.keys(VARIANTS);
  LANGS.forEach(function (lang) {
    VARIANTS[lang].forEach(function (v) {
      INFO[lang + '-obf-' + v] = GROUPS[lang] + '（' + NAMES[lang][v] + '）：' + DETAIL[v] +
        ' 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。' +
        '输出文件首部按该语言注释语法写入两行 LsCT 署名，源文件自带的 UTF-8 BOM、#! shebang 或 HTML doctype 保留在署名之前。' +
        '这是抗静态阅读的可读性混淆，不是加密。';
    });
  });

  /* 链式覆盖：新档位走本文件，旧档位交回上一层。
   * Lua 特殊：OBF.engines.lua.obfuscate 是 core 注册时的旧引用，而
   * adv/ex/more 覆盖的是 LUAOBF.obfuscate。这里把两者统一到最新链，
   * 顺带修掉「UI 文件输出通道调不到新档位」的断链。 */
  var TRANSFORM = {
    cpp:  { mba: numMBA, split: strSplit },
    java: { mba: numMBA, split: strSplit },
    py:   { mba: numMBA, split: strSplit, imp: pyImp },
    js:   { pool: jsPool, prop: jsProp, split: strSplit },
    html: { case: htmlCase },
    css:  { calc: cssCalc, uni: cssUni }
  };

  function wideSix(lang, bytes, variant, label, orig) {
    var sp = OBF.splitPre(S(bytes));
    var body;
    if (lang === 'html' && variant === 'hexent') {
      /* 复用 ent 档输出，再把 &#123; 整体换成 &#x7b;（纯 ASCII 字节替换，
         署名里的 UTF-8 汉字不参与匹配，Latin-1 往返逐字节保真） */
      var ent = orig(bytes, 'ent', label);
      var s = S(ent).replace(/&#([0-9]+);/g, function (all, d) { return '&#x' + parseInt(d, 10).toString(16) + ';'; });
      return B(s);
    }
    var fn = TRANSFORM[lang][variant];
    body = fn ? fn(sp.body, lang) : sp.body;
    return OBF.concat(B(sp.bom + sp.shebang + sp.doctype),
                      OBF.utf8(OBF.headText(lang, label || NAMES[lang][variant])), B(body));
  }

  function wideLua(bytes, variant, label, origLua) {
    var O = root.LUAOBF;
    if (!O) return origLua(bytes, variant, label);
    var sp = O.splitPrefix(bytes);
    var rest;
    if (variant === 'len') rest = O.utf8(luaNumLen(S(sp.rest)));
    else rest = O.concat(O.utf8(LUA_JUNK), sp.rest);      /* junk：垃圾块在 shebang 之后 */
    var merged = O.concat(sp.pre, rest);
    return origLua(merged, 'lite', label);
  }

  LANGS.forEach(function (lang) {
    var eng = OBF.engines[lang];
    if (!eng) return;
    VARIANTS[lang].forEach(function (v) { eng.LABEL[v] = NAMES[lang][v]; });
    var orig, origLua;
    if (lang === 'lua') {
      origLua = root.LUAOBF ? root.LUAOBF.obfuscate : eng.obfuscate;
      orig = origLua;
      eng.obfuscate = function (bytes, variant, label, seed) {
        if (VARIANTS.lua.indexOf(variant) >= 0) return wideLua(bytes, variant, label, origLua);
        return origLua(bytes, variant, label, seed);
      };
      if (root.LUAOBF) root.LUAOBF.obfuscate = eng.obfuscate;
    } else {
      orig = eng.obfuscate;
      eng.obfuscate = function (bytes, variant, label) {
        if (VARIANTS[lang].indexOf(variant) >= 0) return wideSix(lang, bytes, variant, label, orig);
        return orig(bytes, variant, label);
      };
    }
  });

  if (typeof reg === 'function') {
    LANGS.forEach(function (lang) {
      VARIANTS[lang].forEach(function (v) {
        (function (l, vv) {
          reg({
            id: l + '-obf-' + vv,
            name: NAMES[l][vv],
            group: GROUPS[l],
            info: INFO[l + '-obf-' + vv],
            enc: function (bytes) {
              var out = OBF.engines[l].obfuscate(bytes, vv, NAMES[l][vv]);
              var s;
              try { s = new TextDecoder('utf-8').decode(out); }
              catch (e) { s = S(out); }
              return { text: s };
            }
          });
        })(lang, v);
      });
    });
  }

  root.OBF_WIDE_META = { INFO: INFO, NAMES: NAMES, GROUPS: GROUPS, VARIANTS: VARIANTS, LANGS: LANGS,
    numMBA: numMBA, strSplit: strSplit, pyImp: pyImp, jsPool: jsPool, jsProp: jsProp,
    htmlCase: htmlCase, cssCalc: cssCalc, cssUni: cssUni, luaNumLen: luaNumLen, LUA_JUNK: LUA_JUNK };
})(typeof window !== 'undefined' ? window : globalThis);
