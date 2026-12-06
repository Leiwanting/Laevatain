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
/* crypto_luaobf.js —— Lua 源码混淆（词法级，三档）
 *
 * 这不是加密算法，是代码变换。定位写清楚：混淆只增加阅读成本，
 * 不提供任何机密性——字符串常量仍以 \ddd 形式完整留在文件里。
 *
 * 三档（递进，后一档包含前一档）：
 *   lite    去注释 / 折叠空白 / 字符串常量转 \ddd / 十进制整数转 0x
 *   rename  lite + 局部标识符重命名（保守作用域判据，见 collectRenames）
 *   pack    rename + 整块封进字符串，运行期由 (loadstring or load) 还原执行
 *
 * 所有变换都保持语义：验收脚本 t_luaobf.js 用 fengari（Lua 5.3 VM，独立于本实现）
 * 对 12 份样本实跑，比对混淆前后的输出流。
 *
 * ⚠ 输入按【字节】处理，不做 UTF-8 解码：Lua 源文件可能含 GBK/Latin-1
 * 字符串字面量，按字节 Latin-1 映射才能逐字节保真。字符串一律重编码成
 * 定长三位 \ddd（写满三位，避免 \65 后跟数字被吞成 \656）。
 *
 * 输出文件最前面固定两行（b180 立，b196 改版）：
 *   --- Laevatain_sky's Cryptography ToolBox(LsCT) <档位>算法混淆\n
 *   --- By LsCT(Version<版本> <批次>) Laevatain(Owner)\n
 * b196 起首行不再带尾随空格，第二行版本取 version.js 的 window.APP_VERSION。
 * 若源文件带 UTF-8 BOM 或 #! shebang，这两者原样保留在更前面——
 * 否则 shebang 会失效，文件不再可直接执行。
 */
(function (root) {
  'use strict';

  /* ---------------- 字节 ↔ Latin-1 字符串 ---------------- */
  function b2l(b) {
    var out = [], CH = 8192;
    for (var i = 0; i < b.length; i += CH) {
      out.push(String.fromCharCode.apply(null, b.subarray(i, Math.min(i + CH, b.length))));
    }
    return out.join('');
  }
  function l2b(s) {
    var a = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255;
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
  function countNL(s) { var n = 0; for (var i = 0; i < s.length; i++) if (s.charCodeAt(i) === 10) n++; return n; }

  /* ---------------- 词法器 ---------------- */
  var KW = {};
  ('and break do else elseif end false for function goto if in local nil not or repeat return then true until while')
    .split(' ').forEach(function (k) { KW[k] = 1; });

  /* 标准库 / 全局名：绝不重命名。宁可少改一个，也不能把 print 改坏。 */
  var GLOBALS = {};
  ('_G _ENV self arg print pairs ipairs next type tostring tonumber pcall xpcall error assert select ' +
   'setmetatable getmetatable rawget rawset rawequal rawlen require dofile loadfile load loadstring ' +
   'collectgarbage unpack table string math io os coroutine debug utf8 bit32 package module ' +
   '__index __newindex __call __add __sub __mul __div __mod __pow __concat __eq __lt __le __tostring')
    .split(' ').forEach(function (k) { GLOBALS[k] = 1; });

  var SYMS = ['...', '::', '//', '<<', '>>', '..', '==', '~=', '<=', '>=',
    '+', '-', '*', '/', '%', '^', '#', '&', '~', '|', '<', '>', '=',
    '(', ')', '{', '}', '[', ']', ';', ':', ',', '.'];

  /* 长括号：[=[ / ]=] 级别。只向前看少量字符，避免整串 slice。 */
  function longOpen(src, i) {
    if (src.charCodeAt(i) !== 91) return -1; /* '[' */
    var j = i + 1, eq = 0;
    while (src.charCodeAt(j) === 61) { eq++; j++; }
    if (src.charCodeAt(j) === 91) return eq;
    return -1;
  }
  function findLongClose(src, from, level) {
    var close = ']' + new Array(level + 1).join('=') + ']';
    return src.indexOf(close, from);
  }
  function pushUtf8(arr, cp) {
    if (cp < 0x80) arr.push(cp);
    else if (cp < 0x800) arr.push(0xc0 | (cp >> 6), 0x80 | (cp & 63));
    else if (cp < 0x10000) arr.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    else arr.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
  }

  /* 短字符串：解成字节数组。转义按 Lua 5.1–5.4 的交集 + 常见扩展处理。 */
  function decodeShort(src, start, quote) {
    var i = start + 1, bytes = [], esc = {
      a: 7, b: 8, f: 12, n: 10, r: 13, t: 9, v: 11,
      '\\': 92, '"': 34, "'": 39
    };
    while (i < src.length) {
      var ch = src.charAt(i);
      if (ch === quote) return { bytes: bytes, end: i + 1 };
      if (ch !== '\\') { bytes.push(src.charCodeAt(i) & 255); i++; continue; }
      i++;
      var e = src.charAt(i);
      if (e === '') { bytes.push(92); break; }
      if (/[0-9]/.test(e)) {
        var d = '';
        while (d.length < 3 && /[0-9]/.test(src.charAt(i))) { d += src.charAt(i); i++; }
        bytes.push(parseInt(d, 10) & 255);
        continue;
      }
      i++;
      if (Object.prototype.hasOwnProperty.call(esc, e)) { bytes.push(esc[e]); continue; }
      if (e === 'x') {
        var hx = src.substr(i, 2);
        if (/^[0-9a-fA-F]{2}$/.test(hx)) { bytes.push(parseInt(hx, 16)); i += 2; }
        else bytes.push(120);
        continue;
      }
      if (e === 'z') {
        while (i < src.length && /\s/.test(src.charAt(i))) i++;
        continue;
      }
      if (e === 'u' && src.charAt(i) === '{') {
        var cl = src.indexOf('}', i);
        if (cl > i) { pushUtf8(bytes, parseInt(src.slice(i + 1, cl), 16) || 0); i = cl + 1; }
        else bytes.push(117);
        continue;
      }
      /* 未知转义：Lua 会报错；这里原样保留字符，不静默吞掉 */
      bytes.push(e.charCodeAt(0) & 255);
    }
    return { bytes: bytes, end: i };
  }
  function decodeLong(src, start, level) {
    var bodyStart = start + level + 2;
    var close = findLongClose(src, bodyStart, level);
    if (close < 0) close = src.length;
    var body = src.slice(bodyStart, close);
    /* Lua 长字符串：紧随开括号的第一个换行被忽略（\r\n 一并处理） */
    if (body.charAt(0) === '\r') body = body.slice(1);
    if (body.charAt(0) === '\n') body = body.slice(1);
    var bytes = [];
    for (var i = 0; i < body.length; i++) bytes.push(body.charCodeAt(i) & 255);
    return { bytes: bytes, end: Math.min(src.length, close + level + 2) };
  }

  function lex(src) {
    var t = [], i = 0, line = 1, n = src.length;
    function add(type, v, extra) {
      var o = { t: type, v: v, line: line };
      if (extra) { o.bytes = extra; }
      t.push(o);
    }
    while (i < n) {
      var c = src.charAt(i), cc = src.charCodeAt(i);
      /* 空白：不产 token，只推进行号 */
      if (cc === 32 || cc === 9 || cc === 10 || cc === 13 || cc === 12 || cc === 11) {
        if (cc === 10) line++;
        i++; continue;
      }
      /* 注释 */
      if (c === '-' && src.charAt(i + 1) === '-') {
        var lv = longOpen(src, i + 2);
        if (lv >= 0) {
          var ce = findLongClose(src, i + 2 + lv + 2, lv);
          var endC = ce < 0 ? n : ce + lv + 2;
          line += countNL(src.slice(i, endC));
          i = endC;
        } else {
          var e2 = src.indexOf('\n', i);
          i = e2 < 0 ? n : e2; /* 换行留给空白分支推进行号 */
        }
        continue;
      }
      /* 长字符串 */
      var lo = longOpen(src, i);
      if (lo >= 0) {
        var r = decodeLong(src, i, lo);
        line += countNL(src.slice(i, r.end));
        add('string', src.slice(i, r.end), r.bytes);
        i = r.end; continue;
      }
      /* 短字符串 */
      if (c === '"' || c === "'") {
        var rs = decodeShort(src, i, c);
        var rawS = src.slice(i, rs.end);
        line += countNL(rawS);
        add('string', rawS, rs.bytes);
        i = rs.end; continue;
      }
      /* 数字：只在有限窗口里做正则，避免 O(n²) 的整串 slice */
      var win = src.slice(i, i + 96);
      var nm = /^(?:0[xX][0-9a-fA-F]+(?:\.[0-9a-fA-F]*)?(?:[pP][+-]?\d+)?|\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/.exec(win);
      if (nm) {
        add('number', nm[0]);
        i += nm[0].length; continue;
      }
      /* 标识符 / 关键字 */
      if (/[A-Za-z_]/.test(c)) {
        var j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(src.charAt(j))) j++;
        var word = src.slice(i, j);
        add(KW[word] ? 'keyword' : 'name', word);
        i = j; continue;
      }
      /* 符号（最长匹配） */
      var hit = null;
      for (var s = 0; s < SYMS.length; s++) {
        if (src.substr(i, SYMS[s].length) === SYMS[s]) { hit = SYMS[s]; break; }
      }
      if (hit) { add('sym', hit); i += hit.length; continue; }
      /* 兜底：未知字节原样保留，绝不静默丢数据 */
      add('sym', c); i++;
    }
    return t;
  }

  /* ---------------- 输出编码 ---------------- */
  /* 定长三位 \ddd：写满三位，避免 "\65" 后跟 '6' 被吞成 \656 */
  function encStr(bytes) {
    var parts = ['"'];
    for (var i = 0; i < bytes.length; i++) {
      var d = String(bytes[i]);
      parts.push('\\', d.length === 3 ? d : (d.length === 2 ? '0' + d : '00' + d));
    }
    parts.push('"');
    return parts.join('');
  }
  function numTransform(v) {
    /* 只对「纯十进制整数且落在安全整数范围」转 0x。
       浮点 / 科学计数法 / 超大整数一律原样——转成十六进制会改变数值类型或值。 */
    if (!/^[0-9]+$/.test(v)) return v;
    var x = Number(v);
    if (x <= 9 || !Number.isSafeInteger(x)) return v;
    return '0x' + x.toString(16);
  }
  var DANGER = { '--': 1, '..': 1, '[[': 1, ']]': 1, '==': 1, '~=': 1, '<=': 1, '>=': 1,
    '//': 1, '<<': 1, '>>': 1, '::': 1 };
  function needSpace(prev, next) {
    if (!prev || !next) return false;
    var pv = typeof prev === 'string' ? prev : String(prev.v);
    var nv = typeof next === 'string' ? next : String(next.v);
    var pt = typeof prev === 'string' ? null : prev.t;
    var a = pv.charAt(pv.length - 1), b = nv.charAt(0);
    if (/[A-Za-z0-9_]/.test(a) && /[A-Za-z0-9_]/.test(b)) return true;
    if (pt === 'number' && b === '.') return true;
    return !!DANGER[a + b];
  }

  /* ---------------- 局部名重命名（保守） ----------------
   * 只改由 local 引入、且能确定「全文所有出现都指向这个局部」的名字。
   * 排除条件：
   *   - 声明之前出现过（那次可能是全局）
   *   - 出现在 '.' / ':' 之后（表字段，不是变量）
   *   - 与声明同一行、且等号右侧又出现（local x = x 的右侧是全局）
   *   - 标准库 / _G / 关键字 / 方法名
   * 宁可少改，绝不改坏。 */
  function collectRenames(toks, rnd, ban) {
    /* b193：重命名结果不再用 _L<序号> 这种一眼可识别的模式。
     * 未传随机源时，用 token 内容的 FNV-1a 摘要做确定性种子：
     * 同一源码输出逐字节可复现，不同源码名字不同。 */
    if (!rnd) {
      var h = 2166136261 >>> 0, ti, tj, tv;
      for (ti = 0; ti < toks.length; ti++) {
        tv = toks[ti].v;
        for (tj = 0; tj < tv.length; tj++) { h ^= tv.charCodeAt(tj); h = Math.imul(h, 16777619) >>> 0; }
      }
      h ^= 0x4C734354; h = Math.imul(h, 16777619) >>> 0;
      rnd = function () {
        h = (h + 0x6D2B79F5) >>> 0;
        var z = h;
        z = Math.imul(z ^ (z >>> 15), z | 1);
        z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
        return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
      };
    }
    var NC = 'abcdefghijkmnpqrstuvwxyz', ND = '0123456789';
    var byName = {}, i;
    for (i = 0; i < toks.length; i++) {
      if (toks[i].t !== 'name') continue;
      var n = toks[i].v;
      (byName[n] || (byName[n] = [])).push(i);
    }
    var decls = {};
    for (i = 0; i < toks.length - 1; i++) {
      if (toks[i].t !== 'keyword' || toks[i].v !== 'local') continue;
      var j = i + 1;
      if (toks[j] && toks[j].t === 'keyword' && toks[j].v === 'function') {
        j++;
        if (toks[j] && toks[j].t === 'name') (decls[toks[j].v] || (decls[toks[j].v] = [])).push(j);
        continue;
      }
      while (toks[j] && toks[j].t === 'name') {
        (decls[toks[j].v] || (decls[toks[j].v] = [])).push(j);
        if (toks[j + 1] && toks[j + 1].v === ',') { j += 2; continue; }
        break;
      }
    }
    var used = {}, map = {};
    for (i = 0; i < toks.length; i++) if (toks[i].t === 'name') used[toks[i].v] = 1;
    if (ban) Object.keys(ban).forEach(function (k) { used[k] = 1; });
    Object.keys(decls).forEach(function (n) {
      if (KW[n] || GLOBALS[n] || n === 'self') return;
      var occ = byName[n] || [], ds = decls[n], first = Math.min.apply(null, ds), bad = false, k;
      for (k = 0; k < occ.length; k++) {
        var idx = occ[k];
        if (idx < first) { bad = true; break; }                         /* 声明前的出现 */
        var p = toks[idx - 1];
        if (p && (p.v === '.' || p.v === ':')) { bad = true; break; }   /* 表字段 */
      }
      if (bad) return;
      /* 同一行、等号右侧又出现同名：local x = x 之类，跳过 */
      for (k = 0; k < ds.length && !bad; k++) {
        var d = ds[k], ln = toks[d].line;
        for (var q = d + 1; q < toks.length && toks[q].line === ln; q++) {
          if (toks[q].v === '=') {
            for (var z = q + 1; z < toks.length && toks[z].line === ln; z++) {
              if (toks[z].t === 'name' && toks[z].v === n) { bad = true; break; }
            }
            break;
          }
        }
      }
      if (bad) return;
      var nn, gi, pool;
      do {
        nn = '_';
        for (gi = 0; gi < 4; gi++) {
          pool = (gi === 0 ? NC : NC + ND);
          nn += pool.charAt(Math.floor(rnd() * pool.length));
        }
      } while (used[nn] || /^_L\d|^_LsV|^_LsCT/.test(nn));
      used[nn] = 1;
      map[n] = nn;
    });
    return map;
  }

  /* ---------------- 生成 ---------------- */
  function emit(toks, renames, doRename) {
    var out = [], prevTxt = null, prevType = null;
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i], txt;
      if (tk.t === 'string') txt = encStr(tk.bytes);
      else if (tk.t === 'number') txt = numTransform(tk.v);
      else if (tk.t === 'name' && doRename && renames[tk.v]) txt = renames[tk.v];
      else txt = tk.v;
      if (prevTxt !== null && needSpace({ v: prevTxt, t: prevType }, txt)) out.push(' ');
      out.push(txt);
      prevTxt = txt; prevType = tk.t;
    }
    return out.join('');
  }

  /* pack：整块封进字符串，运行期还原。
   * 用 (loadstring or load) 覆盖 Lua 5.1（loadstring）与 5.2+（load）。
   * 外层是主 chunk，'...' 合法；传给它可保住源脚本里的 vararg 用法。
   * ⚠ 若宿主沙箱禁用了 load/loadstring（部分游戏 Lua 环境），此档不可用。 */
  function packCode(code) {
    return 'local _LsF=(loadstring or load)(' + encStr(l2b(code)) + ');return _LsF(...)';
  }

  var LABEL = { lite: '词法压缩', rename: '局部重命名', pack: '整块封装' };
  var HEAD = "--- Laevatain_sky's Cryptography ToolBox(LsCT) ";

  /* BOM 与 shebang 必须留在最前面，否则文件不再可直接执行 */
  /* b195：短字符串里的「裸换行」规范化。
   * Roblox Delta 客户端粘贴的原文经常把字符串里的 \n 排版成真实换行，
   * Lua 普通字符串不允许裸换行，luaparse 会报 unfinished string，于是
   * 平坦化 / FSM 静默回退成纯词法编码（用户看到的「Flat 没落地」）。
   * 这里只把串内的裸 CR / LF 换成等值的 \013 / \010 文本转义：
   *   - 字节值不变（core lex 解码后仍是 13 / 10），逐字节保真；
   *   - 源码文本变合法，luaparse 能解析，结构性变换照常生效；
   *   - 长括号字符串 / 注释里的换行本来合法，一律不动；
   *   - 反斜杠后的换行（Lua 合法转义）原样保留。
   * 只做文本级切片替换，不重建语法树，符合本项目的硬约束。 */
  function normalizeBareNewlines(src) {
    var out = [], i = 0, n = src.length, q = null, esc = false, c2, lv, ce, end, e;
    while (i < n) {
      var ch = src.charAt(i);
      c2 = src.charAt(i + 1);
      if (q) {
        if (esc) { out.push(ch); esc = false; i++; continue; }
        if (ch === '\\') { out.push(ch); esc = true; i++; continue; }
        if (ch === q) { out.push(ch); q = null; i++; continue; }
        /* 逐字节等价：裸 CR -> \013，裸 LF -> \010 */
        if (ch === '\r') out.push('\\013');
        else if (ch === '\n') out.push('\\010');
        else out.push(ch);
        i++; continue;
      }
      if (ch === '-' && c2 === '-') {
        lv = longOpen(src, i + 2);
        if (lv >= 0) {
          ce = findLongClose(src, i + 2 + lv + 2, lv);
          end = ce < 0 ? n : ce + lv + 2;
          out.push(src.slice(i, end)); i = end; continue;
        }
        e = src.indexOf('\n', i); if (e < 0) e = n;
        out.push(src.slice(i, e)); i = e; continue;
      }
      lv = longOpen(src, i);
      if (lv >= 0) {
        ce = findLongClose(src, i + lv + 2, lv);
        end = ce < 0 ? n : ce + lv + 2;
        out.push(src.slice(i, end)); i = end; continue;
      }
      if (ch === '"' || ch === "'") { q = ch; out.push(ch); i++; continue; }
      out.push(ch); i++;
    }
    return out.join('');
  }

  function splitPrefix(bytes) {
    var pre = new Uint8Array(0), rest = bytes;
    if (bytes.length >= 3 && bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF) {
      pre = bytes.slice(0, 3); rest = bytes.slice(3);
    }
    if (rest.length >= 2 && rest[0] === 0x23 && rest[1] === 0x21) {
      var k = 0;
      while (k < rest.length && rest[k] !== 10) k++;
      if (k < rest.length) k++;
      pre = concat(pre, rest.slice(0, k));
      rest = rest.slice(k);
    }
    return { pre: pre, rest: rest };
  }
  /* b196：署名第二行带版本与批次，便于离线产物溯源。
   * 版本取 version.js 的 window.APP_VERSION（由 _ver.js 从 VERSION 单一真源生成）；
   * 独立测试 VM 未加载 version.js 时回退到发布期快照，t_obf_head 会钉住它与 VERSION 一致。 */
  function lsctVersion() {
    var V = root.APP_VERSION || (root.window && root.window.APP_VERSION);
    return V ? ('Version' + V.core + ' ' + V.build) : 'Version4.2.4 b217';
  }
  function headerBytes(label) {
    return utf8(HEAD + String(label || '') + '算法混淆\n--- By LsCT(' +
      lsctVersion() + ') Laevatain(Owner)\n');
  }

  function obfuscate(bytes, variant, label) {
    if (variant !== 'lite' && variant !== 'rename' && variant !== 'pack') {
      throw new Error('未知混淆档位：' + variant);
    }
    if (!(bytes instanceof Uint8Array)) {
      if (typeof bytes === 'string') bytes = utf8(bytes);
      else if (bytes && bytes.length) bytes = new Uint8Array(bytes);
      else bytes = new Uint8Array(0);
    }
    var lb = LABEL[variant] || variant;
    var sp = splitPrefix(bytes);
    var toks = lex(normalizeBareNewlines(b2l(sp.rest)));
    var renames = (variant === 'lite') ? {} : collectRenames(toks);
    var code = emit(toks, renames, variant !== 'lite');
    if (variant === 'pack') code = packCode(code);
    return concat(sp.pre, headerBytes(label || lb), l2b(code + '\n'));
  }

  var API = {
    lex: lex, emit: emit, encStr: encStr, numTransform: numTransform,
    collectRenames: collectRenames, obfuscate: obfuscate,
    b2l: b2l, l2b: l2b, utf8: utf8, concat: concat,
    splitPrefix: splitPrefix, headerBytes: headerBytes, packCode: packCode,
    lsctVersion: lsctVersion, normalizeBareNewlines: normalizeBareNewlines,
    LABEL: LABEL, HEAD: HEAD,
    VARIANTS: ['lite', 'rename', 'pack']
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.LUAOBF = API;

  /* 第 186 批：代码混淆按语言扩展后，文件输出通道改为查 OBF.engines。
     LABEL 与 API.LABEL 是同一对象，adv / ex / more 后续往里追加 18 档仍可见。 */
  if (root.OBF && typeof root.OBF.registerEngine === 'function') {
    root.OBF.registerEngine('lua', {
      obfuscate: API.obfuscate,
      LABEL: LABEL,
      ext: 'lua',
      group: 'Lua 混淆',
      seedFor: API.seedFor
    });
  }

  /* ---------------- 界面条目 ----------------
   * 三个条目的 enc 都能独立工作（小文本可直接看到结果）。
   * 大文件走 UI/ui_lua_obf.js 的文件输出通道，不把几 MB 塞进 textarea。 */
  if (typeof reg === 'function') {
    var INFO = {
      lite: 'Lua 源码词法压缩（不改标识符、不重组控制流，语义等价）：删除行注释与长注释、折叠空白、把全部字符串常量重编码为定长三位 \\ddd 转义、把十进制整数改写为 0x 十六进制。输入按字节处理，GBK/Latin-1 源文件也逐字节保真。输出文件最前面固定两行 LsCT 署名注释；源文件自带的 UTF-8 BOM 或 #! shebang 会保留在署名之前，以免破坏可执行性。这是可读性混淆，不是加密：字符串常量仍完整留在文件里。',
      rename: '在词法压缩的基础上做局部标识符重命名。只改由 local 引入、且能确定全文所有出现都指向该局部的名字；声明之前出现过、作为表字段（. / : 之后）、与声明同行且等号右侧又出现（local x = x）、以及标准库与 _G 成员一律跳过——宁可少改，绝不改坏。函数形参、全局名、表字段名保持原样。验收以 fengari（独立 Lua 5.3 VM）实跑比对混淆前后的输出流，含闭包、表字段、local x = x 等边界样本。输出文件最前面固定两行 LsCT 署名注释。',
      pack: '在局部重命名的基础上把整个代码块封进一个 \\ddd 字符串，运行期用 (loadstring or load) 还原执行，覆盖 Lua 5.1 与 5.2+；外层传 ... 以保住源脚本的 vararg 用法。混淆后源码在文件里只剩一行长字符串，阅读成本最高。注意：若宿主沙箱禁用了 load / loadstring（部分游戏 Lua 环境），此档无法运行，请改用前两档；行号与调试信息也会变化。输出文件最前面固定两行 LsCT 署名注释，BOM / shebang 仍保留在最前。'
    };
    /* 【第 185 批】名字不再带「Lua 混淆 · 」前缀：picker 已按语言分子类，
       层级由 c-obf-lua 子分类承载。LABEL 仍用于输出文件头两行署名，不变。 */
    var NAMES = {
      lite: '词法压缩',
      rename: '局部重命名',
      pack: '整块封装'
    };
    ['lite', 'rename', 'pack'].forEach(function (v) {
      (function (variant) {
        reg({
          id: 'lua-obf-' + variant,
          name: NAMES[variant],
          group: 'Lua 混淆',
          info: INFO[variant],
          enc: function (b) {
            var out = API.obfuscate(b, variant, LABEL[variant]);
            var s;
            try { s = new TextDecoder('utf-8').decode(out); }
            catch (e) { s = API.b2l(out); }
            return { text: s };
          }
        });
      })(v);
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
