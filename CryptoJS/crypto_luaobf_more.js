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
/* crypto_luaobf_more.js —— Lua 源码混淆：再补五档（第 183 批）
 *
 * 接续 core 三档 / adv 七档 / ex 三档，再补五个此前没有的载荷编码方向，
 * 覆盖「常见 / 不常见 / 流行 / 不流行」里剩下的空位：
 *   onion   多层封装：整块代码连续包 3 层 \ddd，运行期逐层 load 剥开（常见）。
 *   chain   链式异或：每字节与【前一密文字节】异或（CBC 式），运行期逆链还原（流行）。
 *   nibble  半字节拆分：每字节拆高/低 4 位存进两条独立字符串，运行期重组（不常见）。
 *   affine  仿射置换：c = (37*p + 71 + i) mod 256，运行期用 37 的模逆 173 还原（不流行）。
 *   reader  流式装载：源码切片后由 load 的函数式 reader 逐块喂入编译（冷门）。
 *
 * 硬约束（沿用 adv / ex 的教训）：
 *   1. 不重建表达式、不重组控制流、不用 printer。code 只经 lex/emit 做词法压缩 +
 *      保守局部重命名，再按字节编码，运行期解码后交给 load —— 作用域 / vararg /
 *      goto / 顶层 return 全部原样。
 *   2. 解码器只用 Lua 5.1+ 都有的算术、string.byte/char、table.concat、load；
 *      异或用纯算术逐位实现，不用 ~ / & 等位运算符（5.3 才有）。
 *   3. 全部确定性（固定常量与位置依赖，无 Math.random），验收可逐字节复现。
 *
 * 输出文件最前面固定两行 LsCT 署名，BOM / #! shebang 保留在署名之前。
 * 定位写清楚：这些是抗静态阅读的载荷编码，不是加密学机密性 —— 解码器与密文
 * 都在同一个文件里，任何人都能还原源码。
 */
(function (root) {
  'use strict';

  var O = root.LUAOBF;
  if (!O || typeof O.lex !== 'function' || typeof O.obfuscate !== 'function') return;

  var MORE = ['onion', 'chain', 'nibble', 'affine', 'reader'];
  var NAMES = {
    onion: '多层封装', chain: '链式异或', nibble: '半字节拆分',
    affine: '仿射置换', reader: '流式装载'
  };
  var LABELS = {
    onion: '多层封装', chain: '链式异或', nibble: '半字节拆分',
    affine: '仿射置换', reader: '流式装载'
  };

  /* 模逆用扩展欧几里得实算，不凭记忆写常量：37 在 mod 256 下的逆必须是 173 */
  function modInv(a, m) {
    var t = 0, nt = 1, r = m, nr = a % m, q, tmp;
    while (nr !== 0) {
      q = Math.floor(r / nr);
      tmp = nt; nt = t - q * nt; t = tmp;
      tmp = nr; nr = r - q * nr; r = tmp;
    }
    if (r !== 1) throw new Error('A 必须与 256 互素');
    return ((t % m) + m) % m;
  }
  var A = 37, B = 71, AINV = modInv(A, 256);
  if (AINV !== 173) throw new Error('模逆计算异常：' + AINV);

  var IV = 0xA5;
  var LAYERS = 3;
  var CHUNK = 37;

  /* 纯算术 8 位异或：不用 ~ / & / //，Lua 5.1~5.4 通用。
   * ⚠ 不用 `local a=1,b=2` 的逗号多赋值：随包固化的 fengari 构建不接受这种写法
   *   （报 unexpected symbol near '='），拆成单赋值语句后 5.1~5.4 全部通用。 */
  var LUA_BXOR =
    'local function _LsX(a,b) local r=0 local p=1 local i=0 ' +
    'while i<8 do local x=a%2 local y=b%2 if x~=y then r=r+p end ' +
    'a=math.floor((a-x)/2) b=math.floor((b-y)/2) p=p*2 i=i+1 end return r end\n';

  var LOADER =
    'local _LsF=(loadstring or load)(table.concat(_LsO))\n' +
    'return _LsF(...)\n';

  /* ---------- 五档载荷 ---------- */
  function wrapOnion(raw) {
    var inner = 'local _LsF=(loadstring or load)(' + O.encStr(raw) + ');return _LsF(...)';
    for (var i = 1; i < LAYERS; i++) {
      inner = 'local _LsF=(loadstring or load)(' + O.encStr(O.l2b(inner)) + ');return _LsF(...)';
    }
    return inner + '\n';
  }

  function wrapChain(raw) {
    var c = new Uint8Array(raw.length), prev = IV, i;
    for (i = 0; i < raw.length; i++) {
      c[i] = (raw[i] ^ prev) & 255;
      prev = c[i];
    }
    return LUA_BXOR +
      'local _LsC=' + O.encStr(c) + '\n' +
      'local _LsO={}\n' +
      'local _Lsp=165\n' +
      'for _Lsi=1,#_LsC do local _Lsc=_LsC:byte(_Lsi) ' +
      '_LsO[_Lsi]=string.char(_LsX(_Lsc,_Lsp)) _Lsp=_Lsc end\n' +
      LOADER;
  }

  function wrapNibble(raw) {
    var hi = new Uint8Array(raw.length), lo = new Uint8Array(raw.length), i;
    for (i = 0; i < raw.length; i++) { hi[i] = raw[i] >> 4; lo[i] = raw[i] & 15; }
    return 'local _LsH=' + O.encStr(hi) + '\n' +
      'local _LsL=' + O.encStr(lo) + '\n' +
      'local _LsO={}\n' +
      'for _Lsi=1,#_LsH do ' +
      '_LsO[_Lsi]=string.char(_LsH:byte(_Lsi)*16+_LsL:byte(_Lsi)) end\n' +
      LOADER;
  }

  function wrapAffine(raw) {
    var c = new Uint8Array(raw.length), i;
    for (i = 0; i < raw.length; i++) {
      c[i] = (A * raw[i] + B + i) % 256;
    }
    return 'local _LsA=' + O.encStr(c) + '\n' +
      'local _LsO={}\n' +
      'for _Lsi=1,#_LsA do ' +
      'local _Lsx=(_LsA:byte(_Lsi)-' + B + '-(_Lsi-1))%256 ' +
      '_LsO[_Lsi]=string.char((' + AINV + '*_Lsx)%256) end\n' +
      LOADER;
  }

  function wrapReader(raw) {
    var segs = [], i;
    for (i = 0; i < raw.length; i += CHUNK) {
      segs.push(O.encStr(raw.subarray(i, Math.min(raw.length, i + CHUNK))));
    }
    if (!segs.length) segs.push(O.encStr(new Uint8Array(0)));
    return 'local _LsR={' + segs.join(',') + '}\n' +
      'local _Lsj=0\n' +
      'local _LsF=load(function() _Lsj=_Lsj+1 return _LsR[_Lsj] end,"=LsCT")\n' +
      'return _LsF(...)\n';
  }

  var WRAP = {
    onion: wrapOnion, chain: wrapChain, nibble: wrapNibble,
    affine: wrapAffine, reader: wrapReader
  };

  function moreObfuscate(bytes, variant, label) {
    if (!(bytes instanceof Uint8Array)) {
      if (typeof bytes === 'string') bytes = O.utf8(bytes);
      else if (bytes && bytes.length) bytes = new Uint8Array(bytes);
      else bytes = new Uint8Array(0);
    }
    var sp = O.splitPrefix(bytes);
    var toks = O.lex(O.b2l(sp.rest));
    var ren = O.collectRenames(toks);
    var code = O.emit(toks, ren, true);
    var raw = O.l2b(code);
    var body = WRAP[variant](raw);
    return O.concat(sp.pre, O.headerBytes(label || LABELS[variant]), O.l2b(body));
  }

  /* 链式覆盖：core → adv → ex → more，不认识的档位交回上一层（seed 必须透传） */
  var orig = O.obfuscate;
  O.obfuscate = function (bytes, variant, label, seed) {
    if (MORE.indexOf(variant) >= 0) return moreObfuscate(bytes, variant, label);
    return orig(bytes, variant, label, seed);
  };
  MORE.forEach(function (v) { O.LABEL[v] = LABELS[v]; O.VARIANTS.push(v); });
  O.MORE = {
    VARIANTS: MORE.slice(), NAMES: NAMES, LABELS: LABELS,
    modInv: modInv, moreObfuscate: moreObfuscate,
    wrapOnion: wrapOnion, wrapChain: wrapChain, wrapNibble: wrapNibble,
    wrapAffine: wrapAffine, wrapReader: wrapReader,
    A: A, B: B, AINV: AINV, IV: IV, LAYERS: LAYERS, CHUNK: CHUNK
  };

  if (typeof reg === 'function') {
    var INFO = {
      onion: 'Lua 源码多层封装混淆（常见做法，语义等价）：先做词法压缩与保守局部重命名，再把整块代码连续包进 3 层 \\ddd 字符串，运行期由 (loadstring or load) 逐层剥开执行，形成「洋葱式」解码链；每层都把 ... 原样向下传，源脚本的 vararg 用法不受影响。层数固定、全程确定性，同一输入逐字节可复现。输出文件最前面固定两行 LsCT 署名注释，BOM 与 #! shebang 保留在署名之前。注意：解码器就写在同一个文件里，这只是增加静态阅读成本，不提供机密性。',
      chain: 'Lua 源码链式异或混淆（CBC 式，流行做法，语义等价）：整块代码按字节做链式变换，每个字节与【前一个密文字节】异或（初始向量 165），因此同一段明文在不同位置会得到不同密文；运行期用纯算术逐位异或逆链还原，再交给 (loadstring or load) 执行。异或解码器不用 ~ / & 等位运算符，Lua 5.1~5.4 通用。叠加词法压缩与保守局部重命名，外层传 ... 保住 vararg。这是载荷编码而非加密：解码器与密文同文件，任何人可还原源码。输出文件最前面固定两行 LsCT 署名注释，BOM 与 #! shebang 保留在署名之前。',
      nibble: 'Lua 源码半字节拆分混淆（不常见方向，语义等价）：把压缩后的每个字节拆成高 4 位与低 4 位，分别存进两条独立的 \\ddd 字符串，运行期逐位重组 string.char(hi*16+lo) 后交给 (loadstring or load) 执行。两条载荷长度相同、单独看都不含完整字节，静态扫描难以直接拼回源码。叠加词法压缩与保守局部重命名，外层传 ... 保住 vararg；输入按字节处理，GBK/Latin-1 源文件逐字节保真。定位是抗静态阅读的结构拆分，不是加密。输出文件最前面固定两行 LsCT 署名注释，BOM 与 #! shebang 保留在署名之前。',
      affine: 'Lua 源码仿射置换混淆（不流行方向，语义等价）：把压缩后的每个字节 p 按 c = (37*p + 71 + i) mod 256 变换，37 与 256 互素、模逆为 173（由扩展欧几里得实算并断言，非凭记忆写常量），位置 i 参与运算使相同字节在不同位置得到不同密文；运行期用逆元还原 p = (173*(c-71-i)) mod 256 后交给 (loadstring or load) 执行。全程只用算术与取模，Lua 5.1~5.4 通用；叠加词法压缩与保守局部重命名，外层传 ... 保住 vararg。仿射置换是可逆置换而非加密，密钥材料全在文件里。输出文件最前面固定两行 LsCT 署名注释，BOM 与 #! shebang 保留在署名之前。',
      reader: 'Lua 源码流式装载混淆（冷门方向，语义等价）：把压缩后的代码按 37 字节切片存成表，运行期用 load 的函数式 reader 逐块返回、由编译器自行拼接，源码不再以单个完整字面体出现。reader 返回 nil 结束；外层传 ... 保住源脚本的 vararg 用法。依赖宿主提供接受函数 reader 的 load（Lua 5.1+ 标准库均有；若宿主只暴露 loadstring 或禁用了 load，此档不可用，请改用整块封装档）——这一点如实说明，不伪装成无条件可用。叠加词法压缩与保守局部重命名，输出文件最前面固定两行 LsCT 署名注释，BOM 与 #! shebang 保留在署名之前。'
    };
    MORE.forEach(function (v) {
      (function (variant) {
        reg({
          id: 'lua-obf-' + variant,
          name: NAMES[variant],
          group: 'Lua 混淆',
          info: INFO[variant],
          enc: function (b) {
            var out = moreObfuscate(b, variant, LABELS[variant]);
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
