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
/* ============================================================
 * crypto_obf_custom.js —— 混淆产物的「自定义变量名」（b213）
 *
 * 诉求：LsCT 的混淆器会随机生成 _k64a / _tb9i / _efuc / _c2yq / _z7nb /
 * _jjh7 这类短名。用户想把它们换成自己指定的字符，例如把
 *   local _z7nb=0  →  local myCheck=0   或   local LaevatainAwA=0
 *
 * 实现位置：本文件在 crypto_obf_common.js 之后、所有 obf 引擎之前加载，
 * 包装全局 reg() —— 对所有 id 含 "-obf-" 的条目，把 enc 包一层，从参数框
 * 第 3 个参数读 names= / prefix=，在产物【文本层】做安全的标识符替换。
 * 一处包装覆盖 Lua 20 档 + 多语言全部混淆档，不用逐个引擎改。
 *
 * 参数（写在参数框，值可含逗号/冒号）：
 *   names=_z7nb:myCheck,_k64a:myQ     精确映射（old:new）
 *   names=LaevatainAwA,Laevatain_sky  按产物里辅助名出现顺序依次命名
 *   prefix=Laevatain                  全部辅助名改成 Laevatain_1, Laevatain_2, …
 *   rename=...                        deobf 侧同义别名（还原结果改名）
 * 不填参数时产物与原来逐字节一致，绝不偷偷改名。
 *
 * 安全约束（防止把产物改坏）：
 *   · 词法扫描：字符串字面量（短引号 / [[..]] / [=[..]=]）与注释内的文字
 *     一律原样输出，只替换【代码区】的标识符；载荷字节一个都不动。
 *   · 只改 LsCT 生成的随机短名 ^_[A-Za-z0-9_]{2,9}$，排除 _Ls* 固定骨架
 *     （more/ex 层解码器名，改了会让反混淆认不出）与 _G/_VERSION/_ENV。
 *   · 新名必须是合法 Lua 标识符、非关键字、不与产物里已有标识符冲突、
 *     彼此不重复；不合格的跳过并在报告里写明，不静默塞进去。
 *   · 反混淆侧复用同一函数：还原结果里的 _jjh7 等也能批量改成可读名。
 *
 * 零联网、零 TS/WASM/CDN，纯 JS 字符串处理，不执行产物代码。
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
    /* LsCT 随机短名：下划线开头、2~10 字符；排除固定骨架 _Ls* */
    return /^_[A-Za-z0-9_]{2,9}$/.test(name)
      && name.indexOf('_Ls') !== 0
      && !PROTECTED[name];
  }

  /* Lua 词法扫描：注释 / 短字符串 / 长字符串原样输出，代码区标识符交给 cb */
  function walk(text, cb) {
    var out = '', i = 0, n = text.length, c, m, e, close, k, w;
    while (i < n) {
      c = text[i];
      /* 行注释 / 块注释 */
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
      /* 短字符串 */
      if (c === '"' || c === "'") {
        var q = c, j = i + 1;
        while (j < n) {
          if (text[j] === '\\') { j += 2; continue; }
          if (text[j] === q) { j++; break; }
          j++;
        }
        out += text.slice(i, j); i = j; continue;
      }
      /* 长字符串 / 长括号 [=[...]=] */
      if (c === '[') {
        m = /^\[(=*)\[/.exec(text.slice(i));
        if (m) {
          close = ']' + m[1] + ']';
          e = text.indexOf(close, i + m[0].length);
          e = e < 0 ? n : e + close.length;
          out += text.slice(i, e); i = e; continue;
        }
      }
      /* 标识符 */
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

  /* 核心：把 text 里的 LsCT 辅助名按参数重命名，返回 {text, report} */
  function applyNames(text, param) {
    var P = parseKV(param), notes = [], map = {}, cands = [], existing = {}, seen = {};
    var src = String(text);
    /* 收集：所有标识符（冲突检测用）+ 辅助名（按首次出现顺序） */
    walk(src, function (w) {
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
        /* 精确映射 old:new */
        for (i = 0; i < items.length; i++) {
          if (items[i].indexOf(':') <= 0) { notes.push('忽略无冒号项 ' + items[i]); continue; }
          pair = items[i].split(':');
          k = pair[0].trim(); v = pair.slice(1).join(':').trim();
          if (!seen[k] && !existing[k]) { notes.push('产物里没有 ' + k + '，跳过'); continue; }
          if (!validIdent(v)) { notes.push('新名 ' + v + ' 不是合法 Lua 标识符或是关键字，跳过'); continue; }
          if (map[k] && map[k] !== v) { notes.push(k + ' 被指定多次，取第一次'); continue; }
          map[k] = v;
        }
      } else {
        /* 顺序分配：第 i 个名字给第 i 个辅助名；没分到的保持原名 */
        for (i = 0; i < items.length && i < cands.length; i++) {
          v = items[i];
          if (!validIdent(v)) { notes.push('新名 ' + v + ' 不是合法 Lua 标识符或是关键字，跳过'); continue; }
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

    /* 冲突校验：新名之间重复 / 与产物里已有标识符相撞（原名自身除外） */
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
      ? walk(src, function (w) { return finalMap[w] || w; })
      : src;
    return {
      text: out,
      report: {
        candidates: cands,
        map: finalMap,
        notes: notes,
        changed: out !== src
      }
    };
  }

  /* ---- 暴露给公共层，反混淆条目也会复用 ---- */
  var OBF = root.OBF || (root.OBF = {});
  OBF.applyNames = applyNames;
  OBF.luaIdentWalk = walk;
  OBF.validLuaIdent = validIdent;

  /* ---- 包装 reg：只对混淆条目生效 ---- */
  var origReg = root.reg;
  if (typeof origReg === 'function') {
    root.reg = function (cfg) {
      if (cfg && typeof cfg.id === 'string' && cfg.id.indexOf('-obf-') >= 0
          && typeof cfg.enc === 'function') {
        var orig = cfg.enc;
        /* b214：不再往每个档位的说明里追加文字（界面太吵），参数说明统一放 README。 */
        cfg.enc = function () {
          var param = String(arguments[2] || '');
          var res = orig.apply(this, arguments);
          if (res && typeof res.text === 'string'
              && /\b(names|prefix|rename)\s*=/.test(param)) {
            /* 只做纯替换，不往产物里追加任何注释：
               Makefile / jq / sed 的注释符不是 --，追加会破坏语法。
               用户填了什么参数自己清楚，改了哪些名在反混淆 report=1 里可见。 */
            return { text: applyNames(res.text, param).text };
          }
          return res;
        };
      }
      /* b214：混淆档点「解密」直接还原 LsCT 自家产物，不再报「只有加密操作」，
         也不用跳到单独的「反混淆」条目。DEOBF 在 bundle 里晚于本文件加载，
         故在调用时惰性查找；不填参数时由内核自动提取档位与运行期参数。 */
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
