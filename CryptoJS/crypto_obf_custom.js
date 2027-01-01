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

  var KW = { 'and': 1, 'break': 1, 'do': 1, 'else': 1, 'elseif': 1, 'end': 1,
    'false': 1, 'for': 1, 'function': 1, 'goto': 1, 'if': 1, 'in': 1,
    'local': 1, 'nil': 1, 'not': 1, 'or': 1, 'repeat': 1, 'return': 1,
    'then': 1, 'true': 1, 'until': 1, 'while': 1 };
  var PROTECTED = { '_G': 1, '_VERSION': 1, '_ENV': 1 };

  function validIdent(s) {
    return typeof s === 'string' && /^[A-Za-z_][A-Za-z0-9_]*$/.test(s)
      && !KW[s] && !PROTECTED[s];
  }
  function isAux(name) {
    
    return /^_[A-Za-z0-9_]{2,9}$/.test(name)
      && name.indexOf('_Ls') !== 0
      && !PROTECTED[name];
  }

  
  function walk(text, cb) {
    var out = '', i = 0, n = text.length, c, m, e, close, k, w;
    while (i < n) {
      c = text[i];
      
      if (c === '-' && text[i + 1] === '-') {
        m = /^\[(=*)\[/.exec(text.slice(i + 2));
        if (m) {
          close = ']' + m[1] + ']';
          e = text.indexOf(close, i + 2 + m[0].length);
          e = e < 0 ? n : e + close.length;
        } else {
          e = text.indexOf('\n', i); e = e < 0 ? n : e;
        }
        out += text.slice(i, e); i = e; continue;
      }
      
      if (c === '"' || c === "'") {
        var q = c, j = i + 1;
        while (j < n) {
          if (text[j] === '\\') { j += 2; continue; }
          if (text[j] === q) { j++; break; }
          j++;
        }
        out += text.slice(i, j); i = j; continue;
      }
      
      if (c === '[') {
        m = /^\[(=*)\[/.exec(text.slice(i));
        if (m) {
          close = ']' + m[1] + ']';
          e = text.indexOf(close, i + m[0].length);
          e = e < 0 ? n : e + close.length;
          out += text.slice(i, e); i = e; continue;
        }
      }
      
      if (/[A-Za-z_]/.test(c)) {
        k = i + 1;
        while (k < n && /[A-Za-z0-9_]/.test(text[k])) k++;
        w = text.slice(i, k);
        out += cb ? cb(w) : w;
        i = k; continue;
      }
      out += c; i++;
    }
    return out;
  }

  function parseKV(str) {
    var out = {}, re = /([A-Za-z_][A-Za-z0-9_]*)\s*=\s*/g, m, keys = [], i;
    str = String(str || '');
    while ((m = re.exec(str))) keys.push({ k: m[1].toLowerCase(), s: re.lastIndex, st: m.index });
    for (i = 0; i < keys.length; i++) {
      var e = (i + 1 < keys.length) ? keys[i + 1].st : str.length;
      out[keys[i].k] = str.slice(keys[i].s, e).trim().replace(/^[,\s;]+|[,\s;]+$/g, '');
    }
    return out;
  }

  var KW_EXTRA = { 'class': 1, 'const': 1, 'let': 1, 'var': 1, 'function': 1,
    'return': 1, 'new': 1, 'delete': 1, 'typeof': 1, 'instanceof': 1, 'void': 1,
    'this': 1, 'super': 1, 'import': 1, 'export': 1, 'default': 1, 'extends': 1,
    'async': 1, 'await': 1, 'yield': 1, 'def': 1, 'lambda': 1, 'from': 1,
    'global': 1, 'nonlocal': 1, 'pass': 1, 'raise': 1, 'with': 1, 'as': 1,
    'elif': 1, 'except': 1, 'finally': 1, 'is': 1, 'None': 1, 'True': 1, 'False': 1 };

  function validIdentFor(s, lang) {
    if (!validIdent(s)) return false;
    return lang === 'lua' || !KW_EXTRA[s];
  }

  function walkGeneric(text, cb) {
    var out = '', i = 0, n = text.length, c, j, q, e, close, k, w, prev;
    while (i < n) {
      c = text[i];
      
      if ((c === '/' && text[i + 1] === '/') || c === '#') {
        e = text.indexOf('\n', i); e = e < 0 ? n : e;
        out += text.slice(i, e); i = e; continue;
      }
      
      if (c === '/' && text[i + 1] === '*') {
        e = text.indexOf('*/', i + 2); e = e < 0 ? n : e + 2;
        out += text.slice(i, e); i = e; continue;
      }
      if (c === '<' && text.slice(i, i + 4) === '<!--') {
        e = text.indexOf('-->', i + 4); e = e < 0 ? n : e + 3;
        out += text.slice(i, e); i = e; continue;
      }
      

      if (c === '"' || c === "'" || c === '`') {
        q = c; j = i + 1;
        if (q === '`') {
          var parts = ['`'], segStart = j, closedAt = -1;
          while (j < n) {
            if (text[j] === '\\') { j += 2; continue; }
            if (text[j] === '$' && text[j + 1] === '{') {
              parts.push(text.slice(segStart, j));       
              parts.push('${');
              var d = 1, k2 = j + 2;
              while (k2 < n && d > 0) {
                if (text[k2] === '{') d++;
                else if (text[k2] === '}') { d--; if (!d) break; }
                else if (text[k2] === '\\') k2++;
                k2++;
              }
              parts.push(walkGeneric(text.slice(j + 2, k2), cb));  
              parts.push('}');
              j = k2 + 1; segStart = j;
              continue;
            }
            if (text[j] === '`') {
              parts.push(text.slice(segStart, j)); parts.push('`');
              closedAt = j; j++; break;
            }
            j++;
          }
          if (closedAt < 0) parts.push(text.slice(segStart, j));  
          out += parts.join(''); i = j; continue;
        }
        while (j < n) {
          if (text[j] === '\\') { j += 2; continue; }
          if (text[j] === q) { j++; break; }
          j++;
        }
        out += text.slice(i, j); i = j; continue;
      }
      
      if (c === '/') {
        prev = ''; k = i - 1;
        while (k >= 0 && /\s/.test(text[k])) k--;
        if (k >= 0) prev = text[k];
        if (k < 0 || /[=(,:[!&|?{;]/.test(prev) || /return/.test(text.slice(Math.max(0, i - 10), i))) {
          j = i + 1; var inClass = false, esc = false, closed = false;
          while (j < n) {
            if (text[j] === '\\') { j += 2; continue; }
            if (text[j] === '[') { inClass = true; j++; continue; }
            if (text[j] === ']') { inClass = false; j++; continue; }
            if (text[j] === '/' && !inClass) { j++; closed = true; break; }
            if (text[j] === '\n') break;
            j++;
          }
          if (closed) {
            while (j < n && /[a-z]/i.test(text[j])) j++;
            out += text.slice(i, j); i = j; continue;
          }
        }
      }
      
      if (/[A-Za-z_$]/.test(c)) {
        k = i + 1;
        while (k < n && /[A-Za-z0-9_$]/.test(text[k])) k++;
        w = text.slice(i, k);
        out += cb ? cb(w) : w;
        i = k; continue;
      }
      out += c; i++;
    }
    return out;
  }

  function applyNames(text, param, lang) {
    var L = String(lang || 'lua').toLowerCase();
    

    var SUPPORTED = { lua: 1, js: 1, py: 1, sh: 1 };
    if (!SUPPORTED[L]) {
      return { text: String(text), report: {
        candidates: [], map: {}, lang: L, noAux: true, changed: false,
        notes: ['该语言产物不支持变量名改名（仅 Lua / JS / Python / Shell 可用）']
      } };
    }
    var walker = (L === 'lua') ? walk : walkGeneric;
    var P = parseKV(param), notes = [], map = {}, cands = [], existing = {}, seen = {};
    var src = String(text);
    
    walker(src, function (w) {
      existing[w] = 1;
      if (isAux(w) && !seen[w]) { seen[w] = 1; cands.push(w); }
      return w;
    });

    var nameSpec = P.names || P.rename || '';
    var prefix = P.prefix || '';
    var i, k, v, pair;

    if (nameSpec) {
      var items = nameSpec.split(/[,;|]/).map(function (x) { return x.trim(); }).filter(Boolean);
      var hasMap = items.some(function (x) { return x.indexOf(':') > 0; });
      if (hasMap) {
        
        for (i = 0; i < items.length; i++) {
          if (items[i].indexOf(':') <= 0) { notes.push('忽略无冒号项 ' + items[i]); continue; }
          pair = items[i].split(':');
          k = pair[0].trim(); v = pair.slice(1).join(':').trim();
          if (!seen[k] && !existing[k]) { notes.push('产物里没有 ' + k + '，跳过'); continue; }
          if (!validIdentFor(v, L)) { notes.push('新名 ' + v + ' 不是合法标识符或是关键字，跳过'); continue; }
          if (map[k] && map[k] !== v) { notes.push(k + ' 被指定多次，取第一次'); continue; }
          map[k] = v;
        }
      } else {
        
        for (i = 0; i < items.length && i < cands.length; i++) {
          v = items[i];
          if (!validIdentFor(v, L)) { notes.push('新名 ' + v + ' 不是合法标识符或是关键字，跳过'); continue; }
          map[cands[i]] = v;
        }
        if (items.length > cands.length) notes.push('给了 ' + items.length + ' 个名字，产物里只有 ' + cands.length + ' 个辅助名，多出的忽略');
      }
    } else if (prefix) {
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(prefix)) {
        notes.push('prefix=' + prefix + ' 不是合法标识符前缀，整项跳过');
      } else {
        for (i = 0; i < cands.length; i++) map[cands[i]] = prefix + '_' + (i + 1);
      }
    }

    
    var usedNew = {}, finalMap = {};
    for (k in map) {
      if (!Object.prototype.hasOwnProperty.call(map, k)) continue;
      v = map[k];
      if (usedNew[v] && usedNew[v] !== k) { notes.push('新名 ' + v + ' 重复，' + k + ' 保持原名'); continue; }
      if (existing[v] && v !== k) { notes.push('新名 ' + v + ' 与产物里已有标识符冲突，' + k + ' 保持原名'); continue; }
      usedNew[v] = k;
      finalMap[k] = v;
    }

    var out = Object.keys(finalMap).length
      ? walker(src, function (w) { return finalMap[w] || w; })
      : src;
    return {
      text: out,
      report: {
        candidates: cands,
        map: finalMap,
        notes: notes,
        lang: L,
        noAux: cands.length === 0,
        changed: out !== src
      }
    };
  }

  
  var OBF = root.OBF || (root.OBF = {});
  OBF.applyNames = applyNames;
  OBF.luaIdentWalk = walk;
  OBF.genericIdentWalk = walkGeneric;
  OBF.validLuaIdent = validIdent;

  
  var origReg = root.reg;
  if (typeof origReg === 'function') {
    root.reg = function (cfg) {
      

      if (cfg && typeof cfg.id === 'string' && cfg.id.indexOf('-obf-') >= 0) {
        cfg.param = true;
        cfg.paramOptional = true;
        cfg.paramLabel = '变量名（选填）：names=_z7nb:_ovoy 改指定名 · names=_ovoy 改首个 · prefix=Foo 全改 · seed=123 复现 · report=1 报告';
      }
      if (cfg && typeof cfg.id === 'string' && cfg.id.indexOf('-obf-') >= 0
          && typeof cfg.enc === 'function') {
        var orig = cfg.enc;
        
        cfg.enc = function () {
          var param = String(arguments[2] || '');
          var res = orig.apply(this, arguments);
          if (res && typeof res.text === 'string'
              && /\b(names|prefix|rename)\s*=/.test(param)) {
            

            var m = /^([a-z0-9]+)-obf-/.exec(cfg.id);
            return { text: applyNames(res.text, param, m ? m[1] : 'lua').text };
          }
          return res;
        };
      }
      

      if (cfg && typeof cfg.id === 'string' && cfg.id.indexOf('-obf-') >= 0
          && typeof cfg.dec !== 'function') {
        cfg.dec = function (input, key, param) {
          var D = root.DEOBF;
          if (!D || typeof D.run !== 'function') throw new Error('反混淆内核未加载，无法还原');
          var s, pp = String(param || '');
          if (typeof input === 'string') s = input;
          else { try { s = new TextDecoder('utf-8').decode(input); } catch (e) { s = String(input); } }
          return { text: D.run(s, {
            report: /report\s*=\s*1/.test(pp),
            param: pp,
            lang: (/lang\s*=\s*([A-Za-z0-9_-]+)/.exec(pp) || [])[1] || ''
          }).text };
        };
      }
      return origReg.call(this, cfg);
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
