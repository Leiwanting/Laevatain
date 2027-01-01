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

  var TD = (typeof TextDecoder !== 'undefined') ? new TextDecoder('utf-8') : null;
  function fromBytes(arr) {
    var b = new Uint8Array(arr);
    if (TD) { try { return TD.decode(b); } catch (e) {} }
    var s = '', i; for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return s;
  }
  function b64decode(s) {
    if (typeof atob === 'function') {
      var raw = atob(s), a = new Uint8Array(raw.length), i;
      for (i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i) & 255;
      return fromBytes(a);
    }
    return '';
  }
  function parseNumList(s) {
    var p = s.split(','), out = [], i, v;
    for (i = 0; i < p.length; i++) {
      v = parseInt(p[i].trim(), 10);
      if (!isNaN(v) && v >= 0 && v <= 255) out.push(v);
    }
    return out;
  }

  
  function stripHead(s) {
    var lines = s.split('\n'), out = [], removed = 0, label = '', i, L, m;
    for (i = 0; i < lines.length; i++) {
      L = lines[i];
      if (i < 12 && L.indexOf('LsCT') >= 0 && L.indexOf('算法混淆') >= 0) {
        m = /\)\s*(.+?)\s*算法混淆/.exec(L);
        if (m) label = m[1].replace(/^[\s#\/\-*!<>|]+/, '').trim();
        removed++;
        if (i + 1 < lines.length && /By LsCT\(/.test(lines[i + 1])) i++;
        continue;
      }
      out.push(L);
    }
    return { text: out.join('\n'), label: label, removed: removed };
  }

  
  function rPayload(s) {
    var m, arr, hit = 0, dec = '';
    m = /exec\(bytes\(\[([\d,\s]+)\]\)\.decode\(['"]utf-8['"]\)\)/.exec(s);
    if (m) { arr = parseNumList(m[1]); dec = fromBytes(arr); hit = 1; }
    if (!hit) {
      m = /(?:0\s*,\s*eval\)\(|eval\()\s*new TextDecoder\(["']utf-8["']\)\.decode\(Uint8Array\.from\(\[([\d,\s]+)\]\)\)\)\s*;?/.exec(s);
      if (m) { arr = parseNumList(m[1]); dec = fromBytes(arr); hit = 2; }
    }
    if (!hit) {
      m = /<\?php\s+eval\("\?>"\s*\.\s*base64_decode\("([A-Za-z0-9+/=]+)"\)\);\s*\?>/.exec(s);
      if (m) { dec = b64decode(m[1]); hit = 3; }
    }
    if (!hit && /exec\(bytes\(\[/.test(s)) {
      m = /\[([\d,\s]+)\]/.exec(s);
      if (m) { arr = parseNumList(m[1]); dec = fromBytes(arr); hit = 4; }
    }
    if (!hit) return { text: s, hit: false };
    
    var pre = '', pm = /^(\uFEFF|#![^\n]*\n|<!DOCTYPE[^>]*>\n|<\?php[^\n]*\n)/.exec(s);
    if (pm) pre = pm[1];
    var tail = s.slice((pm ? pm[0].length : 0) + (m ? m.index + m[0].length : 0));
    
    tail = tail.replace(/^\r?\n/, '');
    return { text: pre + dec + tail, hit: true, kind: hit };
  }

  
  function parsePool(body) {
    var arr = [], i = 0, q, st, buf, esc;
    while (i < body.length) {
      while (i < body.length && /[\s,]/.test(body[i])) i++;
      if (i >= body.length) break;
      q = body[i];
      if (q !== '"' && q !== "'") { 
        st = i; while (i < body.length && body[i] !== ',') i++;
        arr.push(body.slice(st, i).trim()); continue;
      }
      st = i; i++; buf = ''; esc = false;
      while (i < body.length) {
        if (esc) { buf += body[i]; esc = false; i++; continue; }
        if (body[i] === '\\') { buf += body[i]; esc = true; i++; continue; }
        if (body[i] === q) { i++; break; }
        buf += body[i++];
      }
      arr.push(q + buf + q);
    }
    return arr;
  }
  function rPool(s) {
    var m = /var\s+_LsCT_P\s*=\s*\[([\s\S]*?)\]\s*;\s*function\s+_LsCT_S\s*\(\s*i\s*\)\s*\{\s*return\s+_LsCT_P\s*\[\s*i\s*\]\s*;\s*\}\s*;?\s*\n?/.exec(s);
    if (!m) return { text: s, hit: false };
    var pool = parsePool(m[1]), out = s.replace(m[0], ''), n = 0;
    out = out.replace(/_LsCT_S\s*\(\s*(\d+)\s*\)/g, function (all, k) {
      var v = pool[parseInt(k, 10)];
      if (v === undefined) return all;
      n++; return v;
    });
    out = out.replace(/var\s+_LsCT_P\s*=\s*\[[\s\S]*?\]\s*;\s*/, '');
    out = out.replace(/function\s+_LsCT_S\s*\(\s*i\s*\)\s*\{\s*return\s+_LsCT_P\s*\[\s*i\s*\]\s*;\s*\}\s*;?/, '');
    return { text: out, hit: true, count: n };
  }

  
  function stringRegions(s, lang) {
    var rg = [], i = 0, q, st, esc;
    while (i < s.length) {
      
      if (s[i] === '/' && s[i + 1] === '/') { st = i; i += 2; while (i < s.length && s[i] !== '\n') i++; rg.push([st, i]); continue; }
      if (s[i] === '/' && s[i + 1] === '*') { st = i; i += 2; while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++; i = Math.min(s.length, i + 2); rg.push([st, i]); continue; }
      if ((s[i] === '#' || (s[i] === '-' && s[i + 1] === '-')) && (!rg.length || true)) {
        
        var j = i - 1; while (j >= 0 && (s[j] === ' ' || s[j] === '\t')) j--;
        if (j < 0 || s[j] === '\n' || s[j] === ';') { st = i; while (i < s.length && s[i] !== '\n') i++; rg.push([st, i]); continue; }
      }
      if (s[i] === '"' || s[i] === "'" || s[i] === '`') {
        q = s[i]; st = i; i++; esc = false;
        while (i < s.length) {
          if (esc) { esc = false; i++; continue; }
          if (s[i] === '\\') { esc = true; i++; continue; }
          if (s[i] === q) { i++; break; }
          if (q !== '`' && s[i] === '\n') break;
          i++;
        }
        rg.push([st, i]); continue;
      }
      i++;
    }
    return rg;
  }
  function inRegions(rg, p) {
    var lo = 0, hi = rg.length - 1, mid;
    while (lo <= hi) { mid = (lo + hi) >> 1; if (rg[mid][0] <= p && p < rg[mid][1]) return true; if (rg[mid][0] > p) hi = mid - 1; else lo = mid + 1; }
    return false;
  }
  function mapInside(s, fn, lang) {
    var rg = stringRegions(s, lang), out = '', p = 0, i;
    for (i = 0; i < rg.length; i++) {
      out += s.slice(p, rg[i][0]);
      out += fn(s.slice(rg[i][0], rg[i][1]));
      p = rg[i][1];
    }
    return out + s.slice(p);
  }
  function unescBody(body, octMode) {
    return body
      .replace(/\\x([0-9a-fA-F]{2})/g, function (a, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/\\u\{([0-9a-fA-F]+)\}/g, function (a, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/\\u([0-9a-fA-F]{4})/g, function (a, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/\\([0-9]{1,3})/g, function (a, d) {
        var v = parseInt(d, octMode ? 8 : 10);
        if (v > 255 || v < 0) return a;
        return String.fromCharCode(v);
      });
  }
  function rEsc(s, octMode, lang) {
    var before = s;
    s = mapInside(s, function (seg) { return unescBody(seg, octMode); }, lang);
    return { text: s, hit: s !== before };
  }
  function rEntity(s) {
    var before = s;
    

    s = s.replace(/&#x([0-9a-fA-F]+);/g, function (a, h) { return String.fromCharCode(parseInt(h, 16)); })
         .replace(/&#(\d+);/g, function (a, d) { return String.fromCharCode(parseInt(d, 10)); });
    return { text: s, hit: s !== before };
  }
  function rCssUni(s) {
    var before = s;
    s = s.replace(/\\([0-9a-fA-F]{1,6})(?:\s|$)/g, function (a, h) {
      var v = parseInt(h, 16); return (v <= 0x10ffff) ? String.fromCharCode(v) : a;
    });
    return { text: s, hit: s !== before };
  }

  
  function rHexNum(s, lang) {
    var rg = stringRegions(s, lang), out = '', p = 0, m, rx = /0x([0-9a-fA-F]+)/g, hit = false;
    while ((m = rx.exec(s))) {
      if (inRegions(rg, m.index)) continue;
      var prev = m.index > 0 ? s[m.index - 1] : '\n';
      if (/[A-Za-z0-9_$.]/.test(prev)) continue;
      var next = s[m.index + m[0].length];
      if (next && /[A-Za-z0-9_]/.test(next)) continue;
      out += s.slice(p, m.index) + String(parseInt(m[1], 16));
      p = m.index + m[0].length; hit = true;
    }
    return { text: out + s.slice(p), hit: hit };
  }

  
  function litContent(lit) {
    var q = lit[0], body = lit.slice(1, -1);
    return body.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r')
      .replace(/\\x([0-9a-fA-F]{2})/g, function (a, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/\\u([0-9a-fA-F]{4})/g, function (a, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/\\(['"\\])/g, '$1');
  }
  function quoteBody(body, q) {
    return q + body.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t')
      .replace(/\r/g, '\\r').replace(new RegExp('\\' + q, 'g'), '\\' + q) + q;
  }
  var LIT = /(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/;
  function mergeTwo(a, b) {
    var q = a[0];
    return quoteBody(litContent(a) + litContent(b), q);
  }
  function rSplit(s) {
    var before = s, out, prev, guard = 0;
    do {
      prev = s; guard++;
      out = s.replace(new RegExp('(' + LIT.source + ')\\s*\\+\\s*(' + LIT.source + ')', 'g'),
        function (all, a, b) { return mergeTwo(a, b); });
      out = out.replace(new RegExp('(' + LIT.source + ')\\s*\\.\\.\\s*(' + LIT.source + ')', 'g'),
        function (all, a, b) { return mergeTwo(a, b); });
      out = out.replace(new RegExp('(' + LIT.source + ')\\.concat\\(\\s*(' + LIT.source + ')\\s*\\)', 'g'),
        function (all, a, b) { return mergeTwo(a, b); });
      
      out = out.replace(new RegExp('(' + LIT.source + ')(\\s+)(' + LIT.source + ')', 'g'),
        function (all, a, sp, b) { return mergeTwo(a, b); });
      s = out;
    } while (s !== prev && guard < 8);
    return { text: s, hit: s !== before };
  }

  
  function rProp(s) {
    var before = s;
    s = s.replace(/\[\s*(["'])([A-Za-z_$][A-Za-z0-9_$]*)\1\s*\]/g, '.$2');
    return { text: s, hit: s !== before };
  }
  function rAnsi(s) {
    var before = s;
    s = s.replace(/\$('(?:[^'\\]|\\.)*')/g, function (a, lit) {
      return quoteBody(unescBody(lit.slice(1, -1), false), "'");
    });
    return { text: s, hit: s !== before };
  }
  function rBrace(s) {
    var before = s;
    s = s.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, '$$$1');
    return { text: s, hit: s !== before };
  }
  
  function evalNumExpr(e) {
    if (!/^[0-9a-fA-FxX+\-*/%^&|~<>() \t]+$/.test(e)) return null;
    if (/[A-Za-z_]/.test(e.replace(/0x[0-9a-fA-F]+/g, ''))) return null;
    var t = e.replace(/\s+/g, ''), i = 0;
    function prim() {
      if (t[i] === '(') { i++; var v = expr(0); if (t[i] === ')') i++; return v; }
      if (t[i] === '~') { i++; return ~prim(); }
      if (t[i] === '-') { i++; return -prim(); }
      var st = i;
      if (t.slice(i, i + 2).toLowerCase() === '0x') { i += 2; while (i < t.length && /[0-9a-fA-F]/.test(t[i])) i++; return parseInt(t.slice(st, i), 16); }
      while (i < t.length && /[0-9]/.test(t[i])) i++;
      if (st === i) throw new Error('bad');
      return parseInt(t.slice(st, i), 10);
    }
    var PR = { '|': 1, '^': 2, '&': 3, '<<': 4, '>>': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%': 6 };
    function expr(min) {
      var l = prim(), op, r;
      while (i < t.length) {
        op = t.slice(i, i + 2); if (!(op in PR)) op = t[i];
        if (!(op in PR) || PR[op] < min) break;
        i += op.length; r = expr(PR[op] + 1);
        if (op === '+') l += r; else if (op === '-') l -= r; else if (op === '*') l *= r;
        else if (op === '/') l = Math.trunc(l / r); else if (op === '%') l %= r;
        else if (op === '^') l ^= r; else if (op === '&') l &= r; else if (op === '|') l |= r;
        else if (op === '<<') l <<= r; else if (op === '>>') l >>= r;
        l = l | 0;
      }
      return l;
    }
    try { var v = expr(0); return (i === t.length) ? v : null; } catch (e2) { return null; }
  }
  function rOpaque(s) {
    var before = s, rx = /\(([0-9a-fA-FxX+\-*/%^&|~<>() \t]{3,})\)/g;
    s = s.replace(rx, function (all, e) {
      if (!/[+\-*/%^&|~<>]/.test(e)) return all;
      var v = evalNumExpr(e);
      return (v === null) ? all : String(v);
    });
    return { text: s, hit: s !== before };
  }

  
  var LOSSY = [
    [/注释擦除|词法压缩|注释压缩|Min 注释|压缩/, '注释与空白已丢弃'],
    [/重命名|Rename|Scope/, '标识符映射未随产物保存'],
    [/控制流|平坦化|Flat|FSM|状态机|VM 指令|Ultra|装甲|Armor/, '运行期分派结构需原解码器'],
    [/多层|洋葱|Onion|Chain|链式|Nibble|半字节|Affine|仿射|Reader|流式|Len 表长度|Junk|垃圾块|Mark|隐写/, '多层/运行期封装，静态逆不覆盖'],
    [/MBA|不透明谓词|死代码/, '表达式膨胀与原结构不可区分'],
    [/颜色等价|零值化简|calc 等价|引号等价|分隔符改写|单字符类|字段索引|Opaque 不透明常量/, '等价改写可规范化，但字节不等于原文'],
    [/Entity|字符实体|HexEnt|十六进制实体|Attr|属性重排|Case|标签大小写|Min 注释与引号|注释与引号|Min 注释/, 'HTML 属性引号 / 大小写 / 属性顺序等形态改写不可恢复'],
    [/空指令|常量拆分|自定义段|署名段|空命令|变量引用|算术展开/, '结构等价改写，原文形态不可恢复']
  ];
  function lossyOf(label) {
    var out = [], i;
    if (!label) return ['未识别 LsCT 署名，按通用规则尽力还原'];
    for (i = 0; i < LOSSY.length; i++) if (LOSSY[i][0].test(label)) out.push(LOSSY[i][1]);
    return out;
  }

  function parseParams(param) {
    

    var str = String(param || ''), P = {}, keys = [], re = /([A-Za-z_][A-Za-z0-9_]*)\s*=\s*/g, m;
    while ((m = re.exec(str))) keys.push({ k: m[1].toLowerCase(), s: re.lastIndex, start: m.index });
    for (var i = 0; i < keys.length; i++) {
      var e = (i + 1 < keys.length) ? keys[i + 1].start : str.length;
      var v = str.slice(keys[i].s, e).trim().replace(/^[,\s;]+|[,\s;]+$/g, '');
      P[keys[i].k] = /^0x[0-9a-fA-F]+$/.test(v) ? parseInt(v, 16) : v;
    }
    return P;
  }
  function num(P, k, dflt) {
    var v = P[k];
    if (v === undefined || v === '') return dflt;
    var n = Number(v);
    return isFinite(n) ? n : dflt;
  }
  function arrParam(P, k) {
    var v = P[k];
    if (!v) return null;
    var a = String(v).split(/[,;|]/).map(function (x) { return parseInt(x.trim(), 10); });
    return a.every(function (x) { return isFinite(x); }) ? a : null;
  }
  
  function luaLitBytes(lit) {
    var body = lit.slice(1, -1), out = [], i = 0, d, escMap = { a: 7, b: 8, f: 12, n: 10, r: 13, t: 9, v: 11 };
    while (i < body.length) {
      if (body[i] === '\\') {
        i++;
        if (i >= body.length) { out.push(92); break; }
        var e = body[i];
        if (/[0-9]/.test(e)) {
          d = ''; while (d.length < 3 && /[0-9]/.test(body[i])) { d += body[i]; i++; }
          out.push(parseInt(d, 10) & 255); continue;
        }
        if (e === 'x' && /^[0-9a-fA-F]{2}$/.test(body.substr(i + 1, 2))) {
          out.push(parseInt(body.substr(i + 1, 2), 16)); i += 3; continue;
        }
        if (Object.prototype.hasOwnProperty.call(escMap, e)) out.push(escMap[e]);
        else out.push(e.charCodeAt(0) & 255);
        i++; continue;
      }
      out.push(body.charCodeAt(i) & 255); i++;
    }
    return out;
  }
  function bytesToStrL1(b) {
    var s = '', i;
    for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return s;
  }
  function luaQuote(s) {
    return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
      .replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t') + '"';
  }
  function printableScore(b) {
    var n = 0, i, c;
    if (!b.length) return 0;
    for (i = 0; i < b.length; i++) {
      c = b[i];
      if (c >= 32 && c <= 126) n++;
      else if (c === 9 || c === 10 || c === 13) n++;
      else if (c >= 128) n += 0.5;
    }
    return n / b.length;
  }
  function modInv(a, m) {
    a = ((a % m) + m) % m;
    for (var x = 1; x < m; x++) if ((a * x) % m === 1) return x;
    return null;
  }
  
  function stripDead(s) {
    var before = s;
    
    s = s.replace(/if\([^)]*\)\s*%2==\d+\s*then\s*while false do[\s\S]*?end\s*end/gi, '');
    s = s.replace(/if\([^)]*\)\s*%2==\d+\s*then\s*local\s+\w+=\{\}\s*\w+\[1\]=1\s*end/gi, '');
    s = s.replace(/if\([^)]*\)\s*%2==\d+\s*then\s*error\([^)]*\)\s*end/gi, '');
    s = s.replace(/do\s+local\s+\w+\s*=\s*0x[0-9a-fA-F]+\s+end/gi, '');
    s = s.replace(/if\(\d+\*\d+\+\d+\)%2~\=0\s+then[\s\S]*?end/gi, '');
    return { text: s, hit: s !== before };
  }
  
  function dddConst(s) {
    var before = s, rx = /"(?:\\(?:\d{1,3}|[abfnrtv\\"'])|[^"\\])*"/g;
    s = s.replace(rx, function (lit) {
      if (!/\\[0-9]{3}/.test(lit)) return lit;
      var b = luaLitBytes(lit), str = bytesToStrL1(b);
      if (printableScore(b) < 0.85) return lit;
      return luaQuote(str);
    });
    return { text: s, hit: s !== before };
  }

  function runtimeLayers(src, P) {
    var steps = [], used = {}, conflicts = [], guard = 0, changed = true, s = src, payload = null;
    var keep = num(P, 'keep', 0) === 1;
    var onionCount = 0;
    function note(k, val, auto) {
      used[k] = val;
      var u = P[k];
      
      if (u !== undefined && auto !== undefined && String(u) !== String(auto)) {
        conflicts.push(k + ': 用户填 ' + u + '，产物内为 ' + auto + '；已按用户值还原，请核对结果可读性');
      }
    }
    while (changed && guard++ < 16) {
      changed = false;
      var m, i, j, b, out, rep;

      
      m = /local\s+_LsS\s*=\s*\{([\s\S]*?)\}\s*;?\s*\nlocal\s+_LsP\s*=\s*\{([\d,\s]+)\}/.exec(s);
      if (!m) m = /local\s+_LsS\s*=\s*\{([\s\S]*?)\}\s*\nlocal\s+_LsP\s*=\s*\{([\d,\s]+)\}/.exec(s);
      if (m) {
        var segs = (m[1].match(/"(?:\\.|[^"\\])*"/g) || []);
        var autoPerm = m[2].split(',').map(function (x) { return parseInt(x.trim(), 10); });
        var perm = arrParam(P, 'perm') || autoPerm;
        note('perm', perm.join(','), autoPerm.join(','));
        var ordered = [], okp = true;
        for (i = 0; i < perm.length; i++) {
          var seg = segs[perm[i] - 1];
          if (!seg) { okp = false; break; }
          ordered.push(bytesToStrL1(luaLitBytes(seg)));
        }
        if (okp && ordered.length) {
          var joined = ordered.join('');
          if (printableScore(luaLitBytes('"' + joined.replace(/["\\]/g, '\\$&') + '"')) > 0.7 || /local|print|return|function/.test(joined)) {
            s = s.replace(m[0], '');
            s = s.replace(/local\s+_LsB\s*=\s*\{\}\s*;?\s*/, '');
            s = s.replace(/for\s+_Lsi=1,#_LsP\s+do[\s\S]*?end\s*/, '');
            s = s.replace(/local\s+_LsF\s*=\s*\(loadstring\s+or\s+load\)\(table\.concat\(_LsB\)\)\s*;?\s*/, '');
            s = s.replace(/return\s+_LsF\(\.\.\.\)\s*;?/, '');
            s = joined + (keep ? '\n-- [LsCT] VM 段序 ' + perm.join(',') + '\n' : '') + '\n' + s;
            steps.push('VM 取指序还原（' + perm.length + ' 段，参数 perm）'); changed = true;
          }
        }
      }

      
      m = /local\s+_LsR\s*=\s*\{([\s\S]*?)\}\s*\nlocal\s+_Lsj=0/.exec(s);
      if (m) {
        var rsegs = m[1].match(/"(?:\\.|[^"\\])*"/g) || [];
        var joinedR = rsegs.map(function (x) { return bytesToStrL1(luaLitBytes(x)); }).join('');
        s = s.replace(m[0], '');
        s = s.replace(/local\s+_LsF\s*=\s*load\(function\(\)[\s\S]*?,"=LsCT"\)\s*;?\s*/, '');
        s = s.replace(/return\s+_LsF\(\.\.\.\)\s*;?/, '');
        s = joinedR + '\n' + s;
        note('chunk', num(P, 'chunk', 37), 37);
        steps.push('Reader 流式切片重组（' + rsegs.length + ' 块）'); changed = true;
      }

      
      m = /local\s+_LsH\s*=\s*("(?:\\.|[^"\\])*")\s*\nlocal\s+_LsL\s*=\s*("(?:\\.|[^"\\])*")/.exec(s);
      if (m) {
        var H = luaLitBytes(m[1]), L = luaLitBytes(m[2]), nb = [];
        for (i = 0; i < Math.min(H.length, L.length); i++) nb.push((H[i] * 16 + L[i]) & 255);
        s = s.replace(m[0], '');
        s = s.replace(/local\s+_LsO\s*=\s*\{\}\s*;?\s*/, '');
        s = s.replace(/for\s+_Lsi=1,#_LsH\s+do[\s\S]*?end\s*/, '');
        s = s.replace(/local\s+_LsF\s*=\s*\(loadstring\s+or\s+load\)\(table\.concat\(_LsO\)\)\s*;?\s*/, '');
        s = s.replace(/return\s+_LsF\(\.\.\.\)\s*;?/, '');
        s = bytesToStrL1(nb) + '\n' + s;
        steps.push('Nibble 半字节重组（' + nb.length + ' 字节）'); changed = true;
      }

      
      m = /local\s+_LsA\s*=\s*("(?:\\.|[^"\\])*")[\s\S]*?\((\d+)\*_Lsx\)%256/.exec(s);
      if (m) {
        var cb = luaLitBytes(m[1]), ab = [], A = num(P, 'a', 37), B = num(P, 'b', 71);
        var ainv = modInv(A, 256);
        if (ainv === null) { conflicts.push('a=' + A + ' 与 256 不互素，无法求模逆'); }
        else {
          for (i = 0; i < cb.length; i++) ab.push((ainv * (((cb[i] - B - i) % 256 + 256) % 256)) % 256);
          s = s.replace(/local\s+_LsA\s*=\s*"(?:\\.|[^"\\])*"\s*;?\s*/, '');
          s = s.replace(/local\s+_LsO\s*=\s*\{\}\s*;?\s*/, '');
          s = s.replace(/for\s+_Lsi=1,#_LsA\s+do[\s\S]*?end\s*/, '');
          s = s.replace(/local\s+_LsF\s*=\s*\(loadstring\s+or\s+load\)\(table\.concat\(_LsO\)\)\s*;?\s*/, '');
          s = s.replace(/return\s+_LsF\(\.\.\.\)\s*;?/, '');
          s = bytesToStrL1(ab) + '\n' + s;
          note('a', A, 37); note('b', B, 71);
          steps.push('Affine 仿射逆变换（a=' + A + ' b=' + B + ' a⁻¹=' + ainv + '）'); changed = true;
        }
      }

      
      m = /local\s+_LsC\s*=\s*("(?:\\.|[^"\\])*")/.exec(s);
      if (m && /_Lsp\s*=\s*\d+/.test(s)) {
        var ivAuto = parseInt((/_Lsp\s*=\s*(\d+)/.exec(s) || [])[1], 10);
        var IV = num(P, 'iv', ivAuto), cbC = luaLitBytes(m[1]), pb = [], prev = IV;
        for (i = 0; i < cbC.length; i++) { pb.push((cbC[i] ^ prev) & 255); prev = cbC[i]; }
        s = s.replace(/local\s+function\s+_LsX[\s\S]*?end\s*\n/, '');
        s = s.replace(/local\s+_LsC\s*=\s*"(?:\\.|[^"\\])*"\s*;?\s*\n?/, '');
        s = s.replace(/local\s+_LsO\s*=\s*\{\}\s*;?\s*\n?/, '');
        s = s.replace(/local\s+_Lsp\s*=\s*\d+\s*;?\s*\n?/, '');
        s = s.replace(/for\s+_Lsi=1,#_LsC\s+do[\s\S]*?end\s*\n?/, '');
        s = s.replace(/local\s+_LsF\s*=\s*\(loadstring\s+or\s+load\)\(table\.concat\(_LsO\)\)\s*;?\s*/, '');
        s = s.replace(/return\s+_LsF\(\.\.\.\)\s*;?/, '');
        s = bytesToStrL1(pb) + '\n' + s;
        note('iv', IV, ivAuto);
        steps.push('Chain 链式异或逆链（IV=' + IV + '，' + pb.length + ' 字节）'); changed = true;
      }

      var xorHead = /local\s+(\w+)\s*=\s*function\(s,o\)/.exec(s);
      var xorKey = /\((\d+)\s*\+\s*(\w+)\s*\+\s*\(o\+i\)\*(\d+)\)%256\)/.exec(s);
      var xorPad = /#s-(\d+)/.exec(s);
      var poolM = /local\s+(\w+)\s*=\s*\{([\s\S]*?)\}\s*;\s*\n/.exec(s);
      if (xorHead && xorKey && xorPad && poolM) {
        var D = xorHead[1], keyAuto = parseInt(xorKey[1], 10), Qvar = xorKey[2];
        var stepAuto = parseInt(xorKey[3], 10), padAuto = parseInt(xorPad[1], 10);
        var qM = new RegExp(Qvar + '\\s*=\\s*\\(\\s*\\w+\\s*-\\s*(\\d+)\\s*\\)\\s*%\\s*(\\d+)').exec(s);
        var chkM = /if\s+(\w+)\s*~=\s*(\d+)\s+then/.exec(s);
        var Qauto = (qM && chkM)
          ? ((parseInt(chkM[2], 10) - parseInt(qM[1], 10)) % parseInt(qM[2], 10) + parseInt(qM[2], 10)) % parseInt(qM[2], 10)
          : 0;
        var poolLits = poolM[2].match(/"(?:\\.|[^"\\])*"|\[\[[\s\S]*?\]\]/g) || [];
        
        var calls = [], rxCall = new RegExp(D + '\\s*\\(\\s*' + poolM[1] +
          '\\s*\\[([^\\]]*)\\]\\s*,\\s*(\\d+)\\s*\\)', 'g'), cmx;
        while ((cmx = rxCall.exec(s))) {
          var im = /(\d+)\s*\+/.exec(cmx[1]);
          calls.push({ idx: im ? parseInt(im[1], 10) : 0, off: parseInt(cmx[2], 10) });
        }
        var offBy = {};
        for (i = 0; i < calls.length; i++) offBy[calls[i].idx] = calls[i].off;
        var forceOff = P.xoroff !== undefined ? num(P, 'xoroff', 0) : null;

        function xorDec(key, step, pad, Q) {
          var dec = [], good = true, offs = [];
          for (var q = 0; q < poolLits.length; q++) {
            var lit = poolLits[q];
            var ciph = lit.slice(0, 2) === '[['
              ? (function (t) { var a = [], k; for (k = 0; k < t.length; k++) a.push(t.charCodeAt(k) & 255); return a; })(lit.slice(2, -2))
              : luaLitBytes(lit);
            var off = forceOff !== null ? forceOff : (offBy[q] !== undefined ? offBy[q] : 0);
            offs.push(off);
            var plain = [];
            for (var j2 = 0; j2 < ciph.length - pad; j2++) {
              plain.push((ciph[j2] ^ ((key + Q + (off + j2 + 1) * step) % 256)) & 255);
            }
            if (printableScore(plain) < 0.7) good = false;
            dec.push(bytesToStrL1(plain));
          }
          return { dec: dec, good: good, offs: offs };
        }

        var key = num(P, 'xor', keyAuto), step = num(P, 'xorstep', stepAuto);
        var pad = num(P, 'xorpad', padAuto), Q = num(P, 'xorq', Qauto);
        var res = xorDec(key, step, pad, Q);
        
        if (!res.good && (P.xor !== undefined || P.xorq !== undefined || P.xoroff !== undefined || P.xorstep !== undefined)) {
          conflicts.push('XOR 用户参数解出不可读文本，已回退产物内自动值重解');
          key = keyAuto; step = stepAuto; pad = padAuto; Q = Qauto;
          res = xorDec(key, step, pad, Q);
        }
        note('xor', key, keyAuto); note('xorstep', step, stepAuto);
        note('xorpad', pad, padAuto); note('xorq', Q, Qauto);
        if (P.xoroff !== undefined) note('xoroff', forceOff, res.offs.join('/'));
        if (res.good) {
          var dec = res.dec;
          
          var replaced = 0;
          s = s.replace(new RegExp(D + '\\s*\\(\\s*' + poolM[1] + '\\s*\\[([^\\]]*)\\]\\s*,\\s*\\d+\\s*\\)', 'g'),
            function (all, inner) {
              var im2 = /(\d+)\s*\+/.exec(inner), k2 = im2 ? parseInt(im2[1], 10) : 0;
              if (dec[k2] === undefined) return all;
              replaced++;
              return luaQuote(dec[k2]);
            });
          

          payload = res.dec;
          if (!replaced) conflicts.push('产物里没有找到解码器调用点（可能被截断）');
          
          s = s.replace(/local\s+\w+\s*=\s*function\(a,b\)[\s\S]*?end\s*\n/, '');
          s = s.replace(new RegExp('local\\s+' + D + '\\s*=\\s*function\\(s,o\\)[\\s\\S]*?end\\s*\\n'), '');
          s = s.replace(new RegExp('local\\s+' + poolM[1] + '\\s*=\\s*\\{[\\s\\S]*?\\}\\s*;?\\s*'), '');
          

          s = s.replace(/^\s*local\s+\w+\s*=\s*0\s+for\s+i=1,#\w+\s+do[^\n]*\n?/m, '');
          s = s.replace(new RegExp(Qvar + '\\s*=\\s*\\([^)]*\\)%\\d+\\s*'), '');
          s = s.replace(/if\s+\w+\s*~=\s*\d+\s+then\s*error\([^)]*\)\s*end\s*/, '');
          s = s.replace(new RegExp('^\\s*local\\s+' + Qvar + '\\s*=\\s*0\\s*;?\\s*\\n', 'm'), '');
          if (keep) s = '-- [LsCT] XOR key=' + key + ' step=' + step + ' Q=' + Q + '\n' + s;
          steps.push('XOR 字符串池解密（key=' + key + ' step=' + step + ' Q=' + Q + '，' + dec.length + ' 项）');
          changed = true;
        }
      }

      
      var plainPool = /local\s+(\w+)\s*=\s*\{\s*\[\[([\s\S]*?)\]\]\s*\}\s*;/.exec(s);
      if (plainPool && !xorHead) {
        var pv = plainPool[2];
        s = s.replace(plainPool[0], '');
        s = s.replace(new RegExp(plainPool[1] + '\\s*\\[[^\\]]*\\]', 'g'), luaQuote(pv));
        s = s.replace(/local\s+\w+=0\s+for\s+i=1,#\w+\s+do[\s\S]*?end\s*/, '');
        s = s.replace(/if\s+\w+\s*~=\s*\d+\s+then\s*error\([^)]*\)\s*end\s*/, '');
        s = s.replace(/if\s+rawget\(_G,"debug"\)[\s\S]*?end\s*/, '');
        s = s.replace(/local\s+\w+\s*=\s*rawget\(_G,"debug"\)[\s\S]*?end\s*/, '');
        s = s.replace(/^\s*local\s+\w+\s*=\s*0\s*;?\s*\n/m, '');
        payload = [pv];
        steps.push('明文常量池内联（' + pv.length + ' 字符）');
        changed = true;
      }

      
      m = /local\s+([\w,\s]+?)\s+local\s+(\w+)\s*=\s*(\d+)\s+while\s+\2\s*>=\s*0\s+do\s+([\s\S]*?)\s+else\s+break\s+end\s+end/.exec(s);
      if (m) {
        var vars = m[1].trim(), st = m[2], start = parseInt(m[3], 10), block = m[4];
        var cases = {}, nextOf = {}, bodyOf = {}, rxC = new RegExp(st + '\\s*==\\s*(\\d+)\\s+then\\s*' + st + '\\s*=\\s*(-?\\d+)\\s*;\\s*([\\s\\S]*?)(?=\\s*elseif\\s+' + st + '\\s*==|$)', 'g'), cm;
        while ((cm = rxC.exec(block))) {
          var k0 = parseInt(cm[1], 10);
          cases[k0] = 1; nextOf[k0] = parseInt(cm[2], 10);
          bodyOf[k0] = cm[3].replace(/\s*elseif\s*$/, '');
        }
        var autoOrder = [], cur = start, seen = {};
        while (cases[cur] && !seen[cur] && autoOrder.length < 200) { seen[cur] = 1; autoOrder.push(cur); cur = nextOf[cur]; }
        var order = arrParam(P, 'order') || autoOrder;
        note('order', order.join(','), autoOrder.join(','));
        if (order.length) {
          var bodies = order.map(function (k) { return stripDead(bodyOf[k] || '').text.trim(); }).filter(Boolean);
          s = s.replace(m[0], 'local ' + vars + '\n' + bodies.join('\n') +
            (keep ? '\n-- [LsCT] 状态序 ' + order.join(',') : '') + '\n');
          steps.push('控制流平坦化展开（状态序 ' + order.join('→') + '，' + bodies.length + ' 条语句）');
          changed = true;
        }
      }

      
      m = /local\s+([\w,\s]+?)\s+local\s+(\w+)\s*=\s*\{([\s\S]*?)\}\s*local\s+(\w+)\s*=\s*(\d+)\s+while/.exec(s);
      if (m) {
        var fvars = m[1].trim(), tbl = m[2], tbody = m[3], startAuto = parseInt(m[5], 10);
        var fstates = {}, fnext = {}, fbody = {}, rxF = /\[(\d+)\]\s*=\s*function\(\.\.\.\)([\s\S]*?)\s*;\s*return\s*(-?\d+)\s+end/g, fm;
        while ((fm = rxF.exec(tbody))) {
          var k = parseInt(fm[1], 10); fstates[k] = 1; fnext[k] = parseInt(fm[3], 10); fbody[k] = fm[2];
        }
        var fstart = num(P, 'start', startAuto);
        var forder = arrParam(P, 'order') || (function () {
          var o = [], c = fstart, sn = {};
          while (fstates[c] && !sn[c] && o.length < 200) { sn[c] = 1; o.push(c); c = fnext[c]; }
          return o;
        })();
        note('start', fstart, startAuto);
        if (forder.length) {
          var fb = forder.map(function (k) { return stripDead(fbody[k] || '').text.trim(); }).filter(Boolean);
          s = s.replace(m[0], '');
          s = s.replace(new RegExp('while\\s+' + m[4] + '\\s*\\[[^\\]]*\\]do[\\s\\S]*?end\\s*'), '');
          s = 'local ' + fvars + '\n' + fb.join('\n') +
            (keep ? '\n-- [LsCT] FSM 状态序 ' + forder.join(',') : '') + '\n' + s;
          steps.push('FSM 状态表展开（' + forder.join('→') + '，' + fb.length + ' 条）'); changed = true;
        }
      }

      
      m = /local\s+(\w+)\s*=\s*\(loadstring\s+or\s+load\)\(\s*("(?:\\.|[^"\\])*")\s*\)\s*;\s*return\s+\1\(\.\.\.\)/.exec(s);
      if (m) {
        var maxL = num(P, 'layers', 16);
        if (onionCount < maxL) {
          var inner = bytesToStrL1(luaLitBytes(m[2]));
          s = s.replace(m[0], inner);
          onionCount++;
          steps.push('整块 \\ddd 装载剥壳（第 ' + onionCount + ' 层）');
          note('layers', maxL, 3);
          changed = true;
        }
      }

      
      var dc = dddConst(s);
      if (dc.hit) { s = dc.text; steps.push('字符串常量 \\ddd 转义还原'); changed = true; }
      
      var sd = stripDead(s);
      if (sd.hit) { s = sd.text; steps.push('剥离恒假谓词与垃圾块'); changed = true; }
    }
    return { text: s, steps: steps, used: used, conflicts: conflicts, guard: guard, payload: payload };
  }

  
  function applyNameParam(text, P) {
    if (!P || !(P.names || P.prefix || P.rename)) return null;
    var fn = root.OBF && root.OBF.applyNames;
    if (typeof fn !== 'function') return null;
    var spec = [];
    if (P.names) spec.push('names=' + P.names);
    if (P.prefix) spec.push('prefix=' + P.prefix);
    if (P.rename && !P.names) spec.push('rename=' + P.rename);
    return fn(text, spec.join(' '));
  }
  function nameLine(r, cm, ce) {
    if (!r || !r.report || !r.report.changed) return null;
    return cm + '自定义变量名：' + Object.keys(r.report.map)
      .map(function (k) { return k + '→' + r.report.map[k]; }).join('  ') + ce;
  }

  
  function deobf(input, opt) {
    opt = opt || {};
    var s = String(input), steps = [], label = '', exact = false, rt = null;
    var P = parseParams(opt.param);
    if (/\breport\s*=\s*1/.test(String(opt.param || ''))) opt.report = true;
    var h = stripHead(s);
    s = h.text; label = h.label;
    if (h.removed) steps.push('剥离 LsCT 两行署名头');

    
    var isLuaRuntime = /\(loadstring\s+or\s+load\)|local\s+_Ls[A-Z]|_LsP\s*=\s*\{|_rbqr\s*=\s*\{|function\(s,o\)|>=\s*0\s+do|_LsX\(/.test(s)
      || /控制流平坦化|有限状态机|指令分派|多层封装|链式异或|半字节|仿射|流式装载|XOR 字符串|全量多态|自校验装甲|整块封装|词法压缩|局部重命名|MBA|作用域/.test(label);
    if (isLuaRuntime) {
      rt = runtimeLayers(s, P);
      s = rt.text;
      steps = steps.concat(rt.steps);
      var luaLossy = [
        '产物在这些层之前已做词法压缩：注释与空白不可恢复',
        '局部/作用域重命名：标识符映射未随产物保存（_jjh7 等改不回原名）',
        '控制流平坦化 / FSM：只能展开成顺序语句列表，原 if/while 块结构不可重建',
        'MBA 膨胀 / 不透明谓词 / 死代码：已剥离可识别部分，不等于原文形态'
      ];
      var lossy0 = lossyOf(label).filter(function (x) { return x.indexOf('未识别') < 0; });
      var report0 = {
        label: label || '（未识别档位）',
        steps: steps,
        lossy: luaLossy.concat(lossy0),
        params: rt.used,
        conflicts: rt.conflicts,
        verdict: rt.steps.length
          ? '运行期层已还原至「词法压缩 + 局部重命名后」的等价源码（非原始输入文件）'
          : '未命中可还原的运行期层',
        note: '参数不填也能自动提取；用户填值用于覆盖与校验，冲突见 conflicts。'
      };
      var nm0 = applyNameParam(s, P);
      var text0 = nm0 ? nm0.text : s;
      

      var ttrim = String(text0).replace(/\s/g, '');
      if ((!ttrim || /^(end|else|elseif|then|do|break|return)+$/.test(ttrim))
          && rt.payload && rt.payload.length) {
        text0 = rt.payload.join('\n');
        report0.conflicts.push('产物不完整：未找到解码器调用点，已直接输出解出的载荷');
        report0.verdict = '部分还原：产物不完整，已输出可恢复的载荷（非原始输入文件）';
        text0 = '-- [LsCT] 产物不完整：以下为直接解出的载荷（report=1 看详情）\n' + text0;
      }
      if (nm0 && nm0.report) report0.names = nm0.report;
      if (opt.report) {
        var L0 = [
          '-- LsCT 反混淆报告',
          '-- 档位：' + report0.label,
          '-- 已还原：' + (rt.steps.length ? rt.steps.join(' / ') : '无'),
          '-- 使用的参数：' + (Object.keys(rt.used).length
            ? Object.keys(rt.used).map(function (k) { return k + '=' + rt.used[k]; }).join('  ') : '全部自动提取')
        ];
        if (rt.conflicts.length) L0.push('-- 参数冲突：' + rt.conflicts.join('；'));
        var nl0 = nameLine(nm0, '-- ', '');
        if (nl0) L0.push(nl0);
        L0.push('-- 不可恢复：' + report0.lossy.join('；'));
        L0.push('-- 结论：' + report0.verdict);
        text0 = L0.join('\n') + '\n' + text0;
      }
      return { text: text0, report: report0 };
    }

    var p = rPayload(s);
    if (p.hit) { s = p.text; steps.push('整块字节装载解码（逐字节还原）'); exact = true; }

    var pool = rPool(s);
    if (pool.hit) { s = pool.text; steps.push('字符串数组池内联（' + pool.count + ' 处）'); }

    var radix = /Radix|十六进制字面量|进制数字编码|Hex 十六进制数字|字符串|转义|Unicode|Str |Esc|Oct|八进制/.test(label);
    var octMode = /Oct|八进制/.test(label);
    var entity = /Entity|字符实体|HexEnt|十六进制实体|Cast/.test(label);
    var cssUni = /Uni|选择器 Unicode/.test(label);
    var ansi = /Ansi|ANSI-C/.test(label);
    var brace = /Brace|花括号展开/.test(label);
    var prop = /Prop|属性访问改写/.test(label);
    var split = /Split|拆分|拼接|Concat/.test(label);
    var opaque = /Opaque|不透明常量/.test(label);
    var esc = /Esc|Unicode 转义|Hex|十六进制字符串|Oct|八进制字符串|Str 字符串|Unicode 编码|Xstr/.test(label);
    if (!h.label) { esc = true; split = true; entity = true; }   

    var r;
    if (esc) { r = rEsc(s, octMode); if (r.hit) { s = r.text; steps.push('字符串转义还原'); } }
    if (octMode) { r = rEsc(s, true); if (r.hit) { s = r.text; steps.push('八进制字符串还原'); } }
    if (entity) { r = rEntity(s); if (r.hit) { s = r.text; steps.push('HTML 字符实体还原'); } }
    if (cssUni) { r = rCssUni(s); if (r.hit) { s = r.text; steps.push('CSS 选择器 Unicode 转义还原'); } }
    if (ansi) { r = rAnsi(s); if (r.hit) { s = r.text; steps.push("ANSI-C $'...' 还原"); } }
    if (brace) { r = rBrace(s); if (r.hit) { s = r.text; steps.push('${var} → $var'); } }
    if (prop) { r = rProp(s); if (r.hit) { s = r.text; steps.push('属性访问改写还原'); } }
    if (opaque) { r = rOpaque(s); if (r.hit) { s = r.text; steps.push('不透明常量折叠'); } }
    if (split) { r = rSplit(s); if (r.hit) { s = r.text; steps.push('拆分字符串合并'); } }
    if (radix) { r = rHexNum(s); if (r.hit) { s = r.text; steps.push('0x 整数字面量 → 十进制（仅该档启用）'); } }

    var lossy = lossyOf(label);
    if (!exact && lossy.length) exact = false;
    if (!exact) exact = false;   

    var report = {
      label: label || '（未识别档位）',
      steps: steps,
      lossy: lossy,
      verdict: exact ? '逐字节还原（除署名头）' : '部分还原：等价编码层已还原，信息丢弃层见下',
      note: '仅针对 LsCT 自家混淆产物；不处理第三方混淆；不执行产物代码。'
    };
    var nm = applyNameParam(s, P);
    var text = nm ? nm.text : s;
    if (nm && nm.report) report.names = nm.report;
    if (opt.report) {
      var cm = opt.lang === 'py' || opt.lang === 'sh' || opt.lang === 'make' || opt.lang === 'lua' || opt.lang === 'perl' || opt.lang === 'tcl' || opt.lang === 'awk' ? '# '
             : (opt.lang === 'html' ? '<!-- ' : (opt.lang === 'css' ? '/* ' : (opt.lang === 'sql' ? '-- ' : '// ')));
      var ce = (opt.lang === 'html' ? ' -->' : (opt.lang === 'css' ? ' */' : ''));
      var L = [];
      L.push(cm + 'LsCT 反混淆报告' + ce);
      L.push(cm + '档位：' + report.label + ce);
      L.push(cm + '已还原：' + (steps.length ? steps.join(' / ') : '无（未命中可逆层）') + ce);
      var nl = nameLine(nm, cm, ce);
      if (nl) L.push(nl);
      if (lossy.length) L.push(cm + '不可恢复：' + lossy.join('；') + ce);
      L.push(cm + '结论：' + report.verdict + ce);
      text = L.join('\n') + '\n' + text;
    }
    return { text: text, report: report };
  }

  root.DEOBF = { run: deobf, stripHead: stripHead, rPayload: rPayload, rPool: rPool };
})(typeof window !== 'undefined' ? window : this);
