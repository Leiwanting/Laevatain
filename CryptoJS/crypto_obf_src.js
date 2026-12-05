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
/* crypto_obf_src.js —— 多语言源码混淆（第 186 批）
 *
 * 六种语言 × 3~4 档 = 20 档：C++ / Java / Python / JS / HTML / CSS。
 * 沿用 Lua 混淆的「文件输出」通道，条目 id 统一 <lang>-obf-<variant>，
 * UI 按 id 前缀查 OBF.engines，不再为每种语言写一套拦截逻辑。
 *
 * ★ 全部变换只做【切片替换】，不重建源码、不用 printer：
 *   scanner 把源码切成 token，变换函数收集 [起,止,替换文本]，
 *   applyEdits 从后往前应用。缩进 / 换行 / 未触及的空白逐字节原样保留 ——
 *   这是语义等价的结构性保证，也避免「编码与解码同时写反却自洽」的老坑。
 *
 * ★ 不重组控制流、不改标识符。字符串与数字的改写都带保守判据：
 *   带前缀字面量、非 ASCII（Java/Python 的 \ooo / \x 是码位而非字节）、
 *   未支持的转义、正则字面量、raw string、三引号 —— 一律跳过，宁可少改。
 *
 * 定位：可读性混淆，不是加密。载荷档（py/js 的装载档）把解码器与原文
 * 放在同一个文件里，任何人都能还原，说明文案里如实写明。
 */
(function (root) {
  'use strict';
  var OBF = root.OBF;
  if (!OBF || typeof OBF.applyEdits !== 'function') return;

  var S = OBF.b2l, B = OBF.l2b;

  /* ---------------- 通用词法器 ----------------
   * 产出 {t, a, b, raw}；t ∈ ws / comment / str / num / ident / other。
   * cfg: quotes, line, block, triples, raw(cpp R"..."), regex(js), multilineStr。 */
  function scan(src, cfg) {
    var toks = [], i = 0, n = src.length, c, c2, j, k, m, q, ok, d;
    function idCh(ch) { return /[A-Za-z0-9_$]/.test(ch); }
    function idStart(ch) { return /[A-Za-z_$]/.test(ch); }
    function prevMeaningful(idx) {
      for (var z = idx - 1; z >= 0; z--) {
        if (!/[ \t\r\n]/.test(src.charAt(z))) return src.charAt(z);
      }
      return '';
    }
    while (i < n) {
      c = src.charAt(i); c2 = src.substr(i, 2);

      /* 三引号 / 模板字符串：整体跳过，不参与任何变换 */
      if (cfg.triples) {
        var tri = null;
        for (k = 0; k < cfg.triples.length; k++) {
          if (src.substr(i, cfg.triples[k].length) === cfg.triples[k]) { tri = cfg.triples[k]; break; }
        }
        if (tri) {
          j = src.indexOf(tri, i + tri.length);
          j = j < 0 ? n : j + tri.length;
          toks.push({ t: 'str', a: i, b: j, raw: src.slice(i, j), q: tri, skip: true });
          i = j; continue;
        }
      }
      /* C++ raw string R"delim( ... )delim" */
      if (cfg.raw && c === 'R' && src.charAt(i + 1) === '"') {
        var p = i + 2, eq = '';
        while (p < n && eq.length < 16 && src.charAt(p) !== '(') { eq += src.charAt(p); p++; }
        if (src.charAt(p) === '(') {
          var close = ')' + eq + '"', e = src.indexOf(close, p + 1);
          j = e < 0 ? n : e + close.length;
          toks.push({ t: 'str', a: i, b: j, raw: src.slice(i, j), skip: true });
          i = j; continue;
        }
      }
      /* 行注释 */
      if (cfg.line && c2 === cfg.line) {
        j = src.indexOf('\n', i); if (j < 0) j = n;
        toks.push({ t: 'comment', a: i, b: j, raw: src.slice(i, j), line: true });
        i = j; continue;
      }
      /* 块注释 */
      if (cfg.block && c2 === cfg.block[0]) {
        var e2 = src.indexOf(cfg.block[1], i + 2);
        j = e2 < 0 ? n : e2 + cfg.block[1].length;
        toks.push({ t: 'comment', a: i, b: j, raw: src.slice(i, j), line: false });
        i = j; continue;
      }
      /* JS 正则字面量：仅在「前一个有效字符允许表达式起始」时识别，
         否则 / 一律当除号。识别后整体跳过，避免正则里的 // 被当注释、数字被改写。 */
      if (cfg.regex && c === '/' && c2 !== '//' && c2 !== '/*') {
        var pv = prevMeaningful(i);
        var allow = /[=([!,:;?{}&|+\-*%~^<>]/.test(pv) || pv === '';
        if (!allow) {
          var last = toks[toks.length - 1];
          if (last && last.t === 'ident' &&
              /^(return|typeof|case|delete|void|instanceof|in|of|new|throw|else|do|yield)$/.test(last.raw)) allow = true;
        }
        if (allow) {
          j = i + 1; var cls = false, esc = false, found = false;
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
            toks.push({ t: 'str', a: i, b: j, raw: src.slice(i, j), skip: true });
            i = j; continue;
          }
        }
      }
      /* 字符串字面量 */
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
        toks.push({ t: 'str', a: i, b: j, raw: src.slice(i, j), q: q, skip: !ok });
        i = j; continue;
      }
      /* 数字（尽量宽读，具体是不是十进制整数由 numRep 再判） */
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src.charAt(i + 1)))) {
        j = i;
        while (j < n && /[0-9A-Za-z_.]/.test(src.charAt(j))) j++;
        toks.push({ t: 'num', a: i, b: j, raw: src.slice(i, j) });
        i = j; continue;
      }
      /* 标识符 */
      if (idStart(c)) {
        j = i + 1; while (j < n && idCh(src.charAt(j))) j++;
        toks.push({ t: 'ident', a: i, b: j, raw: src.slice(i, j) });
        i = j; continue;
      }
      /* 空白 */
      if (/[ \t\r\n]/.test(c)) {
        j = i + 1; while (j < n && /[ \t\r\n]/.test(src.charAt(j))) j++;
        toks.push({ t: 'ws', a: i, b: j, raw: src.slice(i, j) });
        i = j; continue;
      }
      toks.push({ t: 'other', a: i, b: i + 1, raw: c });
      i++;
    }
    return toks;
  }

  /* ---------------- 共用变换 ---------------- */
  function eraseComments(toks, edits, foldWS) {
    toks.forEach(function (t) {
      if (t.t === 'comment') {
        /* 换行保留 → 行号不变，JS 的 ASI / C++ 预处理指令都不受影响 */
        edits.push({ a: t.a, b: t.b, rep: t.raw.replace(/[^\r\n]/g, ' ') });
      }
    });
    if (foldWS) {
      toks.forEach(function (t) {
        if (t.t !== 'ws') return;
        var r = t.raw.replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+(\r?\n)/g, '$1');
        if (r !== t.raw) edits.push({ a: t.a, b: t.b, rep: r });
      });
    }
  }
  function trimEOL(toks, edits) {
    toks.forEach(function (t) {
      if (t.t !== 'ws' || !/[\r\n]/.test(t.raw)) return;
      var r = t.raw.replace(/[ \t]+(\r?\n)/g, '$1');
      if (r !== t.raw) edits.push({ a: t.a, b: t.b, rep: r });
    });
  }
  /* 纯十进制整数（可带整型后缀）→ 0x。
     前后相邻若还有标识符字符 / 小数点 / 数字分隔符，一律跳过。 */
  function numRep(src, t) {
    var prev = src.charAt(t.a - 1), next = src.charAt(t.b);
    if (/[A-Za-z0-9_$.']/.test(prev)) return null;
    if (/[A-Za-z0-9_$.']/.test(next)) return null;
    var m = /^(0|[1-9][0-9]*)([uUlLnN]*)$/.exec(t.raw);
    if (!m) return null;
    var v = parseInt(m[1], 10);
    if (!isFinite(v)) return null;
    return '0x' + v.toString(16) + m[2];
  }
  function addNum(toks, src, edits) {
    toks.forEach(function (t) {
      if (t.t !== 'num') return;
      var r = numRep(src, t);
      if (r !== null && r !== t.raw) edits.push({ a: t.a, b: t.b, rep: r });
    });
  }

  /* 转义串解析：flavor c / js / py。返回码位数组；遇到不支持的转义返回 null。 */
  function unescape(s, flavor) {
    var out = [], i = 0, ch, hx, j;
    while (i < s.length) {
      ch = s.charAt(i);
      if (ch !== '\\') { out.push(s.charCodeAt(i)); i++; continue; }
      i++;
      if (i >= s.length) return null;
      var e = s.charAt(i);
      var SIMPLE = { n: 10, t: 9, r: 13, a: 7, b: 8, f: 12, v: 11 };
      if (Object.prototype.hasOwnProperty.call(SIMPLE, e)) { out.push(SIMPLE[e]); i++; continue; }
      if (e === '0' && (flavor === 'js' || flavor === 'py')) {
        /* \0 后跟数字在 JS 严格模式非法 / Python 是八进制：整段跳过，不猜 */
        if (/[0-9]/.test(s.charAt(i + 1))) return null;
        out.push(0); i++; continue;
      }
      if (e === '\\' || e === "'" || e === '"' || e === '?' || e === '`') { out.push(e.charCodeAt(0)); i++; continue; }
      if (e === 'x') {
        hx = s.substr(i + 1, 2);
        if (!/^[0-9a-fA-F]{2}$/.test(hx)) return null;
        out.push(parseInt(hx, 16)); i += 3; continue;
      }
      if ((e === 'u' || e === 'U') && flavor === 'js') {
        if (s.charAt(i + 1) === '{') {
          j = s.indexOf('}', i + 2); if (j < 0) return null;
          hx = s.slice(i + 2, j);
          if (!/^[0-9a-fA-F]{1,6}$/.test(hx)) return null;
          var cp = parseInt(hx, 16); if (cp > 0x10FFFF) return null;
          var u = String.fromCodePoint(cp);
          for (var z = 0; z < u.length; z++) out.push(u.charCodeAt(z));
          i = j + 1; continue;
        }
        hx = s.substr(i + 1, 4);
        if (!/^[0-9a-fA-F]{4}$/.test(hx)) return null;
        out.push(parseInt(hx, 16)); i += 5; continue;
      }
      if ((e === 'u' || e === 'U') && flavor === 'py') {
        var need = e === 'u' ? 4 : 8;
        hx = s.substr(i + 1, need);
        if (!new RegExp('^[0-9a-fA-F]{' + need + '}$').test(hx)) return null;
        out.push(parseInt(hx, 16)); i += 1 + need; continue;
      }
      if (/[0-7]/.test(e) && flavor === 'c') {
        hx = ''; j = i;
        while (j < s.length && hx.length < 3 && /[0-7]/.test(s.charAt(j))) { hx += s.charAt(j); j++; }
        out.push(parseInt(hx, 8)); i = j; continue;
      }
      if ((e === '\n' || e === '\r') && flavor === 'js') { i++; continue; } /* 行续 */
      return null; /* 未知转义：整段跳过，绝不猜 */
    }
    return out;
  }
  function oct3(v) {
    var s = (v & 255).toString(8);
    return '\\' + '000'.slice(s.length) + s;
  }
  function hex4(v) { return '\\u' + ('0000' + (v & 0xffff).toString(16)).slice(-4); }
  function hex2(v) { return '\\x' + ('00' + (v & 255).toString(16)).slice(-2); }
  /* 紧邻前缀（u8"..." / L"..." / r"..." / f"..."）一律跳过 */
  function hasPrefix(src, t) {
    var p = t.a - 1;
    while (p >= 0 && /[A-Za-z]/.test(src.charAt(p))) p--;
    return p !== t.a - 1;
  }
  function addStrC(toks, src, edits, asciiOnly) {
    toks.forEach(function (t) {
      if (t.t !== 'str' || t.skip || t.q.length !== 1 || hasPrefix(src, t)) return;
      var inner = t.raw.slice(1, -1), u = unescape(inner, 'c');
      if (!u) return;
      if (asciiOnly && u.some(function (x) { return x > 127; })) return;
      var rep = t.q + u.map(oct3).join('') + t.q;
      if (rep !== t.raw) edits.push({ a: t.a, b: t.b, rep: rep });
    });
  }
  function addStrJs(toks, src, edits) {
    toks.forEach(function (t) {
      if (t.t !== 'str' || t.skip || (t.q !== '"' && t.q !== "'") || hasPrefix(src, t)) return;
      var u = unescape(t.raw.slice(1, -1), 'js');
      if (!u) return;
      /* b198（深挖）：源码按 Latin-1 逐字节处理，UTF-8 汉字是 3 个 >127 的
       * 「字符」。若照旧 map(hex4)，会把每个字节变成一个独立 \u00XX 码点，
       * 运行期输出从「中文」变成 mojibake「ä¸­æ」且不报错。
       * addStrPy 早有此护栏，JS 侧漏了 —— 一律跳过含非 ASCII 的字面量。 */
      if (u.some(function (x) { return x > 127; })) return;
      var rep = t.q + u.map(hex4).join('') + t.q;
      if (rep !== t.raw) edits.push({ a: t.a, b: t.b, rep: rep });
    });
  }
  function addStrPy(toks, src, edits) {
    toks.forEach(function (t) {
      if (t.t !== 'str' || t.skip || (t.q !== '"' && t.q !== "'") || hasPrefix(src, t)) return;
      var u = unescape(t.raw.slice(1, -1), 'py');
      if (!u) return;
      if (u.some(function (x) { return x > 127; })) return;
      var rep = t.q + u.map(hex2).join('') + t.q;
      if (rep !== t.raw) edits.push({ a: t.a, b: t.b, rep: rep });
    });
  }

  /* 载荷装载档：按 UTF-8 字节还原，避免把多字节源码当 Latin-1 解码 */
  function payloadPy(body) {
    var arr = [], i, bytes = B(body);
    for (i = 0; i < bytes.length; i++) arr.push(bytes[i]);
    return 'exec(bytes([' + arr.join(',') + "]).decode('utf-8'))\n";
  }
  function payloadJs(body) {
    var arr = [], i, bytes = B(body);
    for (i = 0; i < bytes.length; i++) arr.push(bytes[i]);
    return '(0,eval)(new TextDecoder("utf-8").decode(Uint8Array.from([' + arr.join(',') + '])));\n';
  }

  /* ---------------- C-like 三兄弟 ---------------- */
  var CFG_CPP = { quotes: ['"', "'"], line: '//', block: ['/*', '*/'], raw: true };
  var CFG_JAVA = { quotes: ['"', "'"], line: '//', block: ['/*', '*/'], triples: ['"""'] };
  var CFG_JS = { quotes: ['"', "'"], line: '//', block: ['/*', '*/'], triples: ['`'], regex: true };
  var CFG_PY = { quotes: ['"', "'"], line: '#', triples: ['"""', "'''"] };

  function clike(body, variant, cfg, asciiOnly) {
    var toks = scan(body, cfg), edits = [];
    eraseComments(toks, edits, true);
    if (variant === 'num' || variant === 'str' || variant === 'pack') addNum(toks, body, edits);
    if (variant === 'str') addStrC(toks, body, edits, asciiOnly);
    return OBF.applyEdits(body, edits);
  }
  function python(body, variant) {
    if (variant === 'pack') return payloadPy(body);
    var toks = scan(body, CFG_PY), edits = [];
    eraseComments(toks, edits, false); trimEOL(toks, edits);
    if (variant === 'num' || variant === 'str') addNum(toks, body, edits);
    if (variant === 'str') addStrPy(toks, body, edits);
    return OBF.applyEdits(body, edits);
  }
  function jscript(body, variant) {
    if (variant === 'pack') return payloadJs(body);
    var toks = scan(body, CFG_JS), edits = [];
    eraseComments(toks, edits, true);
    if (variant === 'num' || variant === 'str') addNum(toks, body, edits);
    if (variant === 'str') addStrJs(toks, body, edits);
    return OBF.applyEdits(body, edits);
  }

  /* ---------------- HTML ---------------- */
  var RAW_TAGS = ['script', 'style', 'pre', 'textarea', 'code'];
  function scanHtml(src) {
    var toks = [], i = 0, n = src.length, j, m;
    while (i < n) {
      if (src.charAt(i) !== '<') {
        j = src.indexOf('<', i); if (j < 0) j = n;
        toks.push({ t: 'text', a: i, b: j, raw: src.slice(i, j) }); i = j; continue;
      }
      if (src.substr(i, 4) === '<!--') {
        j = src.indexOf('-->', i + 4); j = j < 0 ? n : j + 3;
        toks.push({ t: 'comment', a: i, b: j, raw: src.slice(i, j) }); i = j; continue;
      }
      m = /^<([a-zA-Z][a-zA-Z0-9-]*)/.exec(src.slice(i));
      var tagName = m ? m[1].toLowerCase() : '';
      if (RAW_TAGS.indexOf(tagName) >= 0) {
        var re = new RegExp('</' + tagName + '\\s*>', 'i'), rest = src.slice(i), mm = re.exec(rest);
        j = mm ? i + mm.index + mm[0].length : n;
        toks.push({ t: 'raw', a: i, b: j, raw: src.slice(i, j) }); i = j; continue;
      }
      /* 普通标签：< ... >，引号内的 > 不当结束 */
      j = i + 1; var q = '';
      while (j < n) {
        var d = src.charAt(j);
        if (q) { if (d === q) q = ''; }
        else if (d === '"' || d === "'") q = d;
        else if (d === '>') { j++; break; }
        j++;
      }
      toks.push({ t: 'tag', a: i, b: j, raw: src.slice(i, j) }); i = j;
    }
    return toks;
  }
  /* 解析标签内部：返回 {head, attrs:[{name,val,quoted}], tail} */
  function parseTag(raw) {
    var inner = raw.replace(/^<\s*\/?/, '').replace(/\/?\s*>$/, '');
    var out = { head: '', attrs: [], raw: raw }, i = 0, m;
    m = /^[^\s/]+/.exec(inner);
    if (!m) return null;
    out.head = m[0]; i = m[0].length;
    var rest = inner.slice(i), re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g, mm;
    while ((mm = re.exec(rest))) {
      var v = mm[2] !== undefined ? mm[2] : (mm[3] !== undefined ? mm[3] : mm[4]);
      out.attrs.push({ name: mm[1], val: v, quoted: v !== undefined && (mm[2] !== undefined || mm[3] !== undefined) });
    }
    return out;
  }
  function buildTag(p, mode) {
    var a = p.attrs.slice();
    if (mode === 'attr') {
      a.sort(function (x, y) { return x.name < y.name ? -1 : x.name > y.name ? 1 : 0; });
    }
    var parts = a.map(function (x) {
      if (x.val === undefined) return x.name;
      if (mode === 'min') {
        if (/^[A-Za-z0-9_\-:.]+$/.test(x.val)) return x.name + '=' + x.val;
      }
      return x.name + '="' + x.val.replace(/"/g, '&quot;') + '"';
    });
    var slash = /^<\s*\//.test(p.raw) ? '/' : '';
    /* 自闭合标签必须在 / 前留空格：min 档会去掉属性引号，写成 id=i/> 时
       HTML 解析器会把 "i/" 当成属性值，语义悄悄变了。 */
    var self = /\/\s*>$/.test(p.raw) ? ' />' : '>';
    return '<' + slash + p.head + (parts.length ? ' ' + parts.join(' ') : '') + self;
  }
  function entText(s) {
    return s.replace(/&[#a-zA-Z0-9]+;|[A-Za-z0-9]/g, function (mm) {
      if (mm.charAt(0) === '&') return mm;               /* 已有实体不二次编码 */
      return '&#x' + mm.charCodeAt(0).toString(16) + ';';
    });
  }
  function html(body, variant) {
    var toks = scanHtml(body), edits = [];
    toks.forEach(function (t) {
      if (t.t === 'comment') { edits.push({ a: t.a, b: t.b, rep: '' }); return; }
      if (t.t === 'text' && variant !== 'min') {
        var r = entText(t.raw);
        if (r !== t.raw) edits.push({ a: t.a, b: t.b, rep: r });
        return;
      }
      if (t.t === 'tag' && /^<\/?[a-zA-Z]/.test(t.raw)) {
        var p = parseTag(t.raw);
        if (p) {
          var r2 = buildTag(p, variant === 'attr' ? 'attr' : 'min');
          if (r2 !== t.raw) edits.push({ a: t.a, b: t.b, rep: r2 });
        }
      }
    });
    return OBF.applyEdits(body, edits);
  }

  /* ---------------- CSS ---------------- */
  var CSS_KW = { white: '#ffffff', black: '#000000', red: '#ff0000',
    blue: '#0000ff', green: '#008000', yellow: '#ffff00', gray: '#808080',
    grey: '#808080', silver: '#c0c0c0', maroon: '#800000', olive: '#808000',
    purple: '#800080', teal: '#008080', navy: '#000080', lime: '#00ff00',
    aqua: '#00ffff', fuchsia: '#ff00ff', orange: '#ffa500' };
  function css(body, variant) {
    var toks = scan(body, { quotes: ['"', "'"], block: ['/*', '*/'] }), edits = [];
    toks.forEach(function (t) {
      if (t.t === 'comment') {
        /* CSS 注释等价于一个空白：删成空会把「div + 注释 + span」粘成一个选择器 */
        edits.push({ a: t.a, b: t.b, rep: ' ' }); return;
      }
      if (t.t === 'ws') {
        var r = t.raw.replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+(\r?\n)/g, '$1');
        if (r !== t.raw) edits.push({ a: t.a, b: t.b, rep: r });
      }
    });
    var base = OBF.applyEdits(body, edits);
    if (variant === 'min') return base;

    /* 声明值区：在「冒号之后到 ; } 之前」的连续片段上做替换。
       不能按 token 做—— '#fff' 会被扫成 '#' + 'fff' 两个 token，正则永远匹配不到。
       字符串与注释整体划为保护区，url() 里带引号的值也自动排除。 */
    var t2 = scan(base, { quotes: ['"', "'"], block: ['/*', '*/'] });
    var guard = t2.filter(function (t) { return t.t === 'str' || t.t === 'comment'; })
                  .map(function (t) { return [t.a, t.b]; });
    function guarded(a, b) {
      for (var g = 0; g < guard.length; g++) if (a < guard[g][1] && b > guard[g][0]) return true;
      return false;
    }
    var e2 = [], re = /(:\s*)([^;{}"']*)/g, m;
    while ((m = re.exec(base))) {
      var a = m.index + m[1].length, b = a + m[2].length;
      if (!m[2] || guarded(a, b)) continue;
      var r = m[2].replace(/#([0-9a-fA-F]{6})\b/g, function (all, h) {
        if (h[0] === h[1] && h[2] === h[3] && h[4] === h[5]) return '#' + (h[0] + h[2] + h[4]).toLowerCase();
        return '#' + h.toLowerCase();
      }).replace(/#([0-9a-fA-F]{3})\b/g, function (all, h) { return '#' + h.toLowerCase(); });
      if (variant === 'color' || variant === 'zero') {
        r = r.replace(/\b([a-zA-Z]+)\b/g, function (all, w) {
          return CSS_KW[w.toLowerCase()] || all;
        });
      }
      if (variant === 'zero') {
        r = r.replace(/\b0(px|em|rem|%|pt|pc|in|cm|mm|ex|ch|vh|vw|vmin|vmax|deg|rad|grad|turn|s|ms)\b/gi, '0');
      }
      if (r !== m[2]) e2.push({ a: a, b: b, rep: r });
    }
    return OBF.applyEdits(base, e2);
  }

  /* ---------------- 元数据与注册 ---------------- */
  var GROUPS = { cpp: 'C++ 混淆', java: 'Java 混淆', py: 'Python 混淆',
    js: 'JS 混淆', html: 'HTML 混淆', css: 'CSS 混淆' };
  var VARIANTS = {
    cpp: ['lex', 'num', 'str'],
    java: ['lex', 'num', 'str'],
    py: ['lex', 'num', 'str', 'pack'],
    js: ['lex', 'num', 'str', 'pack'],
    html: ['min', 'ent', 'attr'],
    css: ['min', 'color', 'zero']
  };
  var NAMES = {
    cpp: { lex: '注释擦除', num: '十六进制字面量', str: '八进制字符串' },
    java: { lex: '注释擦除', num: '十六进制字面量', str: '八进制字符串' },
    py: { lex: '注释擦除', num: '十六进制字面量', str: '十六进制字符串', pack: '字节码装载' },
    js: { lex: '注释擦除', num: '十六进制字面量', str: 'Unicode 转义', pack: '字符码装载' },
    html: { min: '注释与引号', ent: '字符实体', attr: '属性重排' },
    css: { min: '注释压缩', color: '颜色等价', zero: '零值化简' }
  };
  var LANGS = ['cpp', 'java', 'py', 'js', 'html', 'css'];
  var LANG_FULL = { cpp: 'C++', java: 'Java', py: 'Python', js: 'JavaScript', html: 'HTML', css: 'CSS' };

  /* 说明文案：语义等价的保证方式 + 限制 + 署名头，全部如实写。 */
  var INFO = {};
  var DETAIL = {
    lex: '擦除注释并折叠多余空白，换行与缩进逐字节保留，行号不变；不改名、不动控制流。',
    num: '在注释擦除之上把纯十进制整数字面量改写为 0x 十六进制，带前缀、浮点、数字分隔符与相邻标识符的数字全部跳过。',
    str: '在十六进制字面量之上把字符串常量重编码为定长转义（C++/Java 用三位八进制，Python/JS 用十六进制或 Unicode 转义）；带前缀字面量、非 ASCII 与未知转义一律跳过，宁可少改绝不改坏。',
    pack: '把整块源码按 UTF-8 字节编码进数组，运行期解码后执行；解码器与原文同处一个文件，只增加静态阅读成本，不提供机密性。顶层 return / import / __file__ 等文件级语义会变化。',
    min: '删除注释、折叠空白、简化可省略的属性引号；HTML 文本节点里的空白保持原样，避免改变渲染结果。',
    ent: '在注释与引号档之上把文本节点的字母数字改写为字符实体，浏览器解码后文本一致；script/style 等原始文本元素原样保留。',
    attr: '在字符实体档之上按属性名重排标签属性并统一引号；HTML 属性顺序无关，属性值逐字不改。',
    color: '在注释压缩档之上把声明值里的六位十六进制颜色缩短为三位、颜色关键字换成等价十六进制；选择器里的同名 ID 不受影响。',
    zero: '在颜色等价档之上把带单位的零值（0px / 0em / 0% 等）化简为 0；仅作用于声明值区。'
  };
  LANGS.forEach(function (lang) {
    VARIANTS[lang].forEach(function (v) {
      INFO[lang + '-obf-' + v] =
        LANG_FULL[lang] + ' 源码混淆（' + NAMES[lang][v] + '）：' + DETAIL[v] +
        ' 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；' +
        '源文件自带的 UTF-8 BOM、#! shebang 或 HTML doctype 保留在署名之前。这是可读性混淆，不是加密。';
    });
  });

  var ENGINE = {
    cpp: function (body, v) { return clike(body, v, CFG_CPP, false); },
    java: function (body, v) { return clike(body, v, CFG_JAVA, true); },
    py: python, js: jscript, html: html, css: css
  };

  LANGS.forEach(function (lang) {
    var tr = ENGINE[lang];
    var eng = { LABEL: NAMES[lang], ext: OBF.COMMENT[lang].ext, group: GROUPS[lang],
      obfuscate: function (bytes, variant, label) {
        var sp = OBF.splitPre(S(bytes));
        var body = tr(sp.body, variant);
        var head = OBF.headText(lang, label || NAMES[lang][variant]);
        /* 前缀与正文是「字节的 Latin-1 表示」，用 l2b 原样还原；
           署名含中文，必须用 UTF-8 单独编码，否则 l2b 会把汉字码位截断成乱码字节。 */
        return OBF.concat(B(sp.bom + sp.shebang + sp.doctype), OBF.utf8(head), B(body));
      }
    };
    OBF.registerEngine(lang, eng);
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

  root.OBF_SRC_META = { INFO: INFO, NAMES: NAMES, GROUPS: GROUPS, VARIANTS: VARIANTS, LANGS: LANGS };
})(typeof window !== 'undefined' ? window : globalThis);
