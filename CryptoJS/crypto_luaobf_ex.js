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
/* crypto_luaobf_ex.js —— Lua 源码混淆：补充档位（第 182 批）
 *
 * 在 core 三档（lite/rename/pack）与 adv 七档之上再补三档，覆盖
 * 「常见 / 不常见 / 流行 / 不流行」里此前缺的几种：
 *   vm    指令分派：把整块 \ddd 字符串切成若干段乱序存放，运行期按取指表
 *         逐段取回、table.concat 拼回后再 load —— 典型的「取指-解码-执行」外观。
 *   env   元表间接环境：load 的第四参数挂一个 setmetatable 环境，
 *         所有全局读写都经 __index / __newindex 转发，源码里看不到直接全局名解析。
 *   mark  隐写水印：头部之后插入一行长注释，内含零宽字符（U+200B/U+200C）
 *         按位编码的 LsCT 指纹；视觉上是一行空注释，可由 decodeMark 还原。
 *
 * 三条硬约束（沿用 adv 的教训）：
 *   1. 不重建表达式、不重组控制流。code 只经 lex/emit 做词法压缩 + 保守重命名，
 *      然后整块封进字符串由运行期 load —— 作用域、vararg、goto、return 全部原样。
 *   2. 不用 printer。语句正文永远来自 O.emit，不存在「打印错了却自洽」。
 *   3. 全部变换确定性（固定 LCG 种子），不做 Math.random，验收可逐字节复现。
 *
 * 输出文件最前面固定两行 LsCT 署名，BOM / #! shebang 保留在署名之前。
 * 兼容性：只用 Lua 5.1+ 都有的 loadstring/load、table.concat、setmetatable；
 *         env 档的第四参数是 Lua 5.3 语义，若宿主忽略该参数，语义仍等价，
 *         只是元表层不生效（已在说明里注明，不伪装成更强的保证）。
 */
(function (root) {
  'use strict';

  var O = root.LUAOBF;
  if (!O || typeof O.lex !== 'function' || typeof O.obfuscate !== 'function') return;

  var EX = ['vm', 'env', 'mark'];
  var NAMES = {
    vm: '指令分派 VM',
    env: '元表间接环境',
    mark: '隐写水印'
  };
  var LABELS = {
    vm: '指令分派VM',
    env: '元表间接环境',
    mark: '隐写水印'
  };
  var ZW0 = '\u200B', ZW1 = '\u200C';

  /* ---------- 确定性洗牌（LCG，不用 Math.random） ---------- */
  function shuffle(n, seed) {
    var a = [], i, s = seed >>> 0, t, j;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) {
      s = (s * 1664525 + 1013904223) >>> 0;
      j = s % (i + 1);
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;                       /* a[pos] = 该位置存放的原始段下标 */
  }

  /* encStr 产出的字面体一定形如 '"' + ('\ddd' * k) + '"'，按 4 字符单元切段 */
  function splitLit(lit, k) {
    var body = lit.slice(1, lit.length - 1);
    var units = Math.floor(body.length / 4);
    var per = Math.max(1, Math.ceil(units / k));
    var segs = [], i;
    for (i = 0; i < body.length; i += per * 4) {
      segs.push('"' + body.slice(i, Math.min(body.length, i + per * 4)) + '"');
    }
    return segs;
  }

  function wrapVM(lit) {
    var segs = splitLit(lit, 5), n = segs.length, perm = shuffle(n, 0x5A17), i;
    var inv = [], stored = [];
    for (i = 0; i < n; i++) inv[i] = perm.indexOf(i) + 1;   /* 1-based */
    for (i = 0; i < n; i++) stored.push(segs[perm[i]]);
    return 'local _LsS={' + stored.join(',') + '}\n' +
           'local _LsP={' + inv.join(',') + '}\n' +
           'local _LsB={}\n' +
           'for _Lsi=1,#_LsP do _LsB[_Lsi]=_LsS[_LsP[_Lsi]] end\n' +
           'local _LsF=(loadstring or load)(table.concat(_LsB))\n' +
           'return _LsF(...)';
  }

  function wrapENV(lit) {
    return 'local _LsE=setmetatable({}, {__index=function(_,k) return _G[k] end,' +
           '__newindex=function(_,k,v) _G[k]=v end})\n' +
           'local _LsF=(load or loadstring)(' + lit + ',"=LsCT","t",_LsE)\n' +
           'return _LsF(...)';
  }

  function hash32(s) {
    var h = 0x811c9dc5, i;
    for (i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i) & 0xff;
      h = (h * 0x01000193) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  function markPayload(code) { return 'LsCT:MARK:' + hash32(code); }

  function markLine(code) {
    var p = markPayload(code), zw = '', i, j, c, bit;
    for (i = 0; i < p.length; i++) {
      c = p.charCodeAt(i);
      for (j = 7; j >= 0; j--) {
        bit = (c >> j) & 1;
        zw += bit ? ZW1 : ZW0;
      }
    }
    return '\n--[[' + zw + ']]\n';
  }

  function decodeMark(s) {
    var bits = [], i, c, v, j, out = [];
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c === 0x200B) bits.push(0);
      else if (c === 0x200C) bits.push(1);
      else if (bits.length) break;
    }
    for (i = 0; i + 8 <= bits.length; i += 8) {
      v = 0;
      for (j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      out.push(String.fromCharCode(v));
    }
    return out.join('');
  }

  function exObfuscate(bytes, variant, label) {
    if (!(bytes instanceof Uint8Array)) {
      if (typeof bytes === 'string') bytes = O.utf8(bytes);
      else if (bytes && bytes.length) bytes = new Uint8Array(bytes);
      else bytes = new Uint8Array(0);
    }
    var sp = O.splitPrefix(bytes);
    var toks = O.lex(O.b2l(sp.rest));
    var ren = O.collectRenames(toks);
    var code = O.emit(toks, ren, true);
    var lit = O.encStr(O.l2b(code));
    var body, head = O.concat(sp.pre, O.headerBytes(label || LABELS[variant]));
    if (variant === 'vm') body = wrapVM(lit);
    else if (variant === 'env') body = wrapENV(lit);
    else body = 'local _LsF=(loadstring or load)(' + lit + ');return _LsF(...)';
    if (variant === 'mark') {
      return O.concat(head, O.utf8(markLine(code)), O.l2b(body + '\n'));
    }
    return O.concat(head, O.l2b(body + '\n'));
  }

  /* 链式覆盖：先 adv 后 ex，不认识的档位交回上一层 */
  var orig = O.obfuscate;
  O.obfuscate = function (bytes, variant, label, seed) {
    if (EX.indexOf(variant) >= 0) return exObfuscate(bytes, variant, label);
    return orig(bytes, variant, label, seed);
  };
  EX.forEach(function (v) { O.LABEL[v] = LABELS[v]; O.VARIANTS.push(v); });
  O.EX = {
    VARIANTS: EX.slice(), NAMES: NAMES,
    decodeMark: decodeMark, markPayload: markPayload,
    exObfuscate: exObfuscate
  };

  if (typeof reg === 'function') {
    var INFO = {
      vm: 'Lua 源码指令分派混淆（不重组控制流，语义等价）：先做词法压缩与保守局部重命名，再把整块代码封进 \\ddd 字符串并切成 5 段乱序存放；运行期用取指表按正确顺序逐段取回、table.concat 拼回后交给 (loadstring or load) 执行，形成「取指-解码-执行」的虚拟机外观。段序由固定 LCG 种子决定，同一输入逐字节可复现；外层传 ... 保住源脚本的 vararg 用法。输出文件最前面固定两行 LsCT 署名注释，BOM 与 #! shebang 保留在署名之前。这是抗静态阅读的结构伪装，不是加密学机密性。',
      env: 'Lua 源码元表间接环境混淆（不重组控制流，语义等价）：整块代码经 \\ddd 封装后，用 load 的第四参数挂一个 setmetatable 环境，__index 把全局读取转发给 _G、__newindex 把全局赋值写回 _G，于是源码里的全局名字解析不再直接可见。宿主若忽略 load 的第四参数（Lua 5.1/5.2 语义），语义仍完全等价、只是元表层不生效——这一点如实说明，不伪装成更强的保证。叠加词法压缩与保守局部重命名，外层传 ... 保住 vararg。输出文件最前面固定两行 LsCT 署名注释。',
      mark: 'Lua 源码隐写水印混淆（冷门方向，语义等价）：在固定两行 LsCT 署名之后插入一行看似空的长注释，注释内用零宽字符 U+200B / U+200C 按位编码 LsCT 指纹与源码 FNV-1a 摘要，肉眼与常规 diff 都看不见，可由 decodeMark 还原校验；代码本体仍走 \\ddd 整块封装 + 运行期 load。水印是纯注释，不参与求值，故不影响输出流。输入按字节处理，GBK/Latin-1 源文件逐字节保真；BOM 与 #! shebang 保留在署名之前。注意：水印只能证明来源，不提供完整性保护，删掉注释即可去除。'
    };
    EX.forEach(function (v) {
      (function (variant) {
        reg({
          id: 'lua-obf-' + variant,
          name: NAMES[variant],
          group: 'Lua 混淆',
          info: INFO[variant],
          enc: function (b) {
            var out = exObfuscate(b, variant, LABELS[variant]);
            var s;
            try { s = new TextDecoder('utf-8').decode(out); }
            catch (e) { s = O.b2l(out); }
            return { text: s };
          }
        });
      })(v);
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
