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

  var KW = Object.create(null);
  ('and break do else elseif end false for function goto if in local nil not or repeat return then true until while')
    .split(' ').forEach(function (k) { KW[k] = 1; });

  
  var GLOBALS = Object.create(null);
  ('_G _ENV self arg print pairs ipairs next type tostring tonumber pcall xpcall error assert select ' +
   'setmetatable getmetatable rawget rawset rawequal rawlen require dofile loadfile load loadstring ' +
   'collectgarbage unpack table string math io os coroutine debug utf8 bit32 package module ' +
   '__index __newindex __call __add __sub __mul __div __mod __pow __concat __eq __lt __le __tostring')
    .split(' ').forEach(function (k) { GLOBALS[k] = 1; });

  var SYMS = ['...', '::', '//', '<<', '>>', '..', '==', '~=', '<=', '>=',
    '+', '-', '*', '/', '%', '^', '#', '&', '~', '|', '<', '>', '=',
    '(', ')', '{', '}', '[', ']', ';', ':', ',', '.'];
  

  var SYM_BY_HEAD = Object.create(null);
  SYMS.forEach(function (s) {
    var h = s.charAt(0);
    (SYM_BY_HEAD[h] || (SYM_BY_HEAD[h] = [])).push(s);
  });

  
  function longOpen(src, i) {
    if (src.charCodeAt(i) !== 91) return -1; 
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
      
      bytes.push(e.charCodeAt(0) & 255);
    }
    return { bytes: bytes, end: i };
  }
  function decodeLong(src, start, level) {
    var bodyStart = start + level + 2;
    var close = findLongClose(src, bodyStart, level);
    if (close < 0) close = src.length;
    var body = src.slice(bodyStart, close);
    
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
      
      if (cc === 32 || cc === 9 || cc === 10 || cc === 13 || cc === 12 || cc === 11) {
        if (cc === 10) line++;
        i++; continue;
      }
      
      if (c === '-' && src.charAt(i + 1) === '-') {
        var lv = longOpen(src, i + 2);
        if (lv >= 0) {
          var ce = findLongClose(src, i + 2 + lv + 2, lv);
          var endC = ce < 0 ? n : ce + lv + 2;
          line += countNL(src.slice(i, endC));
          i = endC;
        } else {
          var e2 = src.indexOf('\n', i);
          i = e2 < 0 ? n : e2; 
        }
        continue;
      }
      
      var lo = longOpen(src, i);
      if (lo >= 0) {
        var r = decodeLong(src, i, lo);
        line += countNL(src.slice(i, r.end));
        add('string', src.slice(i, r.end), r.bytes);
        i = r.end; continue;
      }
      
      if (c === '"' || c === "'") {
        var rs = decodeShort(src, i, c);
        var rawS = src.slice(i, rs.end);
        line += countNL(rawS);
        add('string', rawS, rs.bytes);
        i = rs.end; continue;
      }

      var nm = null;
      if ((cc >= 48 && cc <= 57) || (c === '.' && /[0-9]/.test(src.charAt(i + 1)))) {
        var win = src.slice(i, i + 96);
        nm = /^(?:0[xX][0-9a-fA-F]+(?:\.[0-9a-fA-F]*)?(?:[pP][+-]?\d+)?|\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/.exec(win);
      }
      if (nm) {
        add('number', nm[0]);
        i += nm[0].length; continue;
      }
      
      if (/[A-Za-z_]/.test(c)) {
        var j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(src.charAt(j))) j++;
        var word = src.slice(i, j);
        add(KW[word] ? 'keyword' : 'name', word);
        i = j; continue;
      }
      
      var cand = SYM_BY_HEAD[c] || null, hit = null;
      if (cand) for (var s = 0; s < cand.length; s++) {
        if (src.substr(i, cand[s].length) === cand[s]) { hit = cand[s]; break; }
      }
      if (hit) { add('sym', hit); i += hit.length; continue; }
      
      add('sym', c); i++;
    }
    return t;
  }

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
    

    if (!/^[0-9]+$/.test(v)) return v;
    var x = Number(v);
    

    if (x <= 9 || !Number.isSafeInteger(x) || x > 0x7fffffff) return v;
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

  function annotateBlocks(toks) {
    var stack = [0], nextId = 1, i, t, pend = 0;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      t._i = i;
      t._blk = stack.slice();
      if (t.t !== 'keyword') continue;
      if (t.v === 'for') { pend++; stack.push(nextId++); }
      else if (t.v === 'do') { if (pend > 0) pend--; else stack.push(nextId++); }
      else if (t.v === 'function' || t.v === 'if' || t.v === 'repeat') stack.push(nextId++);
      else if (t.v === 'end' || t.v === 'until') { if (stack.length > 1) stack.pop(); }
    }
  }
  function isPrefixBlk(pre, arr) {
    if (pre.length > arr.length) return false;
    for (var i = 0; i < pre.length; i++) if (pre[i] !== arr[i]) return false;
    return true;
  }
  function canEndExpr(tk) {
    if (!tk) return false;
    if (tk.t === 'name' || tk.t === 'number' || tk.t === 'string') return true;
    if (tk.t === 'keyword') return tk.v === 'true' || tk.v === 'false' || tk.v === 'nil' || tk.v === 'end';
    return tk.v === ')' || tk.v === ']' || tk.v === '}';
  }
  function canStartStmt(tk) {
    if (!tk) return false;
    if (tk.t === 'name' || tk.v === '(') return true;
    if (tk.t !== 'keyword') return false;
    return /^(local|function|if|for|while|repeat|return|do|goto|break)$/.test(tk.v);
  }
  function localSelfRef(toks, d, name) {
    var eq = -1, i, tk;
    for (i = d + 1; i < toks.length; i++) {
      tk = toks[i];
      if (tk.v === '=') { eq = i; break; }
      if (tk.t === 'name' || tk.v === ',') continue;
      return false;
    }
    if (eq < 0) return false;
    var depth = 0, prev = toks[eq];
    for (i = eq + 1; i < toks.length; i++) {
      tk = toks[i];
      if (tk.v === '(' || tk.v === '{' || tk.v === '[') depth++;
      else if (tk.v === ')' || tk.v === '}' || tk.v === ']') { if (depth === 0) break; depth--; }
      if (depth === 0) {
        if (tk.v === ';') break;
        if (tk.t === 'keyword' && /^(local|function|if|for|while|repeat|return|do|end|else|elseif|until|break|goto)$/.test(tk.v)) break;
        if (i > eq + 1 && tk.line > prev.line && canEndExpr(prev) && canStartStmt(tk)) break;
      }
      if (tk.t === 'name' && tk.v === name) return true;
      prev = tk;
    }
    return false;
  }

  function collectRenames(toks, rnd, ban) {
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
    annotateBlocks(toks);
    var NC = 'abcdefghijkmnpqrstuvwxyz', ND = '0123456789';
    var byName = Object.create(null), i;
    var tdepth = new Array(toks.length), dd = 0;
    for (i = 0; i < toks.length; i++) {
      if (toks[i].v === '}') dd = dd > 0 ? dd - 1 : 0;
      tdepth[i] = dd;
      if (toks[i].v === '{') dd++;
      if (toks[i].t === 'name') {
        var n = toks[i].v;
        (byName[n] || (byName[n] = [])).push(i);
      }
    }
    var decls = Object.create(null), fnDecl = Object.create(null);
    for (i = 0; i < toks.length - 1; i++) {
      if (toks[i].t !== 'keyword' || toks[i].v !== 'local') continue;
      var j = i + 1;
      if (toks[j] && toks[j].t === 'keyword' && toks[j].v === 'function') {
        j++;
        if (toks[j] && toks[j].t === 'name') {
          (decls[toks[j].v] || (decls[toks[j].v] = [])).push(j);
          fnDecl[j] = 1;
        }
        continue;
      }
      while (toks[j] && toks[j].t === 'name') {
        (decls[toks[j].v] || (decls[toks[j].v] = [])).push(j);
        if (toks[j + 1] && toks[j + 1].v === ',') { j += 2; continue; }
        break;
      }
    }
    var used = Object.create(null), map = Object.create(null);
    for (i = 0; i < toks.length; i++) if (toks[i].t === 'name') used[toks[i].v] = 1;
    if (ban) Object.keys(ban).forEach(function (k) { used[k] = 1; });
    Object.keys(decls).forEach(function (n) {
      if (KW[n] || GLOBALS[n] || n === 'self') return;
      var occ = byName[n] || [], ds = decls[n], bad = false, k, q;
      for (k = 0; k < occ.length; k++) {
        var idx = occ[k], p = toks[idx - 1], cov = false;
        if (p && (p.v === '.' || p.v === ':')) { bad = true; break; }
        if (tdepth[idx] > 0 && toks[idx + 1] && toks[idx + 1].v === '=') { bad = true; break; }
        for (q = 0; q < ds.length; q++) {
          if (ds[q] <= idx && isPrefixBlk(toks[ds[q]]._blk, toks[idx]._blk)) { cov = true; break; }
        }
        if (!cov) { bad = true; break; }
      }
      if (bad) return;
      for (k = 0; k < ds.length && !bad; k++) {
        if (fnDecl[ds[k]]) continue;
        if (localSelfRef(toks, ds[k], n)) bad = true;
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

  function packCode(code) {
    return 'local _LsF=(loadstring or load)(' + encStr(l2b(code)) + ');return _LsF(...)';
  }

  var LABEL = { lite: '词法压缩', rename: '局部重命名', pack: '整块封装' };
  var HEAD = "--- Laevatain_sky's Cryptography ToolBox(LsCT) ";

  function normalizeBareNewlines(src) {
    var out = [], i = 0, n = src.length, q = null, esc = false, c2, lv, ce, end, e;
    while (i < n) {
      var ch = src.charAt(i);
      c2 = src.charAt(i + 1);
      if (q) {
        if (esc) {
          out.push(ch); esc = false; i++;
          

          if (ch === 'z') {
            while (i < n && /\s/.test(src.charAt(i))) { out.push(src.charAt(i)); i++; }
          }
          continue;
        }
        if (ch === '\\') { out.push(ch); esc = true; i++; continue; }
        if (ch === q) { out.push(ch); q = null; i++; continue; }
        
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
  

  function lsctVersion() {
    var V = root.APP_VERSION || (root.window && root.window.APP_VERSION);
    return V ? ('Version' + V.core + ' ' + V.build) : 'Version LsCT (build unknown)';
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

  if (root.OBF && typeof root.OBF.registerEngine === 'function') {
    root.OBF.registerEngine('lua', {
      obfuscate: function (b, v, l, sd) { return API.obfuscate(b, v, l, sd); },
      LABEL: LABEL,
      ext: 'lua',
      group: 'Lua 混淆',
      

      seedFor: function (v) { return typeof API.seedFor === 'function' ? API.seedFor(v) : undefined; }
    });
  }

  if (typeof reg === 'function') {
    var INFO = {
      lite: 'Lua 源码词法压缩（不改标识符、不重组控制流，语义等价）：删除行注释与长注释、折叠空白、把全部字符串常量重编码为定长三位 \\ddd 转义、把十进制整数改写为 0x 十六进制。输入按字节处理，GBK/Latin-1 源文件也逐字节保真。输出文件最前面固定两行 LsCT 署名注释；源文件自带的 UTF-8 BOM 或 #! shebang 会保留在署名之前，以免破坏可执行性。这是可读性混淆，不是加密：字符串常量仍完整留在文件里。',
      rename: '在词法压缩的基础上做局部标识符重命名。只改由 local 引入、且能确定全文所有出现都指向该局部的名字；声明之前出现过、作为表字段（. / : 之后）、与声明同行且等号右侧又出现（local x = x）、以及标准库与 _G 成员一律跳过——宁可少改，绝不改坏。函数形参、全局名、表字段名保持原样。验收以 fengari（独立 Lua 5.3 VM）实跑比对混淆前后的输出流，含闭包、表字段、local x = x 等边界样本。输出文件最前面固定两行 LsCT 署名注释。',
      pack: '在局部重命名的基础上把整个代码块封进一个 \\ddd 字符串，运行期用 (loadstring or load) 还原执行，覆盖 Lua 5.1 与 5.2+；外层传 ... 以保住源脚本的 vararg 用法。混淆后源码在文件里只剩一行长字符串，阅读成本最高。注意：若宿主沙箱禁用了 load / loadstring（部分游戏 Lua 环境），此档无法运行，请改用前两档；行号与调试信息也会变化。输出文件最前面固定两行 LsCT 署名注释，BOM / shebang 仍保留在最前。'
    };
    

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
