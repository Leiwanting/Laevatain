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
/* crypto_luaobf_adv.js —— Lua 源码混淆：AST 层与全套变换
 *
 * 与 crypto_luaobf.js（三档词法级）的关系：本文件在其之上补齐强度档，
 * 不改动核心文件，核心三档的回归与反向验证锚点原样保留。
 *
 * 覆盖的技术（按用户要求「常见 / 不常见 / 流行 / 不流行」全铺）：
 *   [常见·流行] XOR 字符串加密（运行期解密）、常量池、字符串拆分拼接、
 *               数字编码 0x、标识符重命名、loadstring 整块封装（核心三档）
 *   [流行]      混合布尔算式 MBA（数值/布尔恒等式）、不透明谓词、死代码、
 *               垃圾指令、控制流平坦化（case 乱序 + 局部提升）、表达式膨胀
 *   [不常见]    有限状态机 FSM（状态函数表 + 显式状态返回）、作用域感知重命名
 *               （形参 / for 变量 / shadowing）、长括号字符串、变量提升、
 *               行号扰动、布尔恒等式
 *   [冷门]      常量池运行期自校验、反调试外观（恒假分支）、多态随机种子
 *
 * 语义等价的两条硬约束：
 *   1. AST 只用 luaparse 取「语句 range / 节点类型 / LocalStatement 变量名」，
 *      语句正文一律从原始源码按 range 切出，不重建表达式 —— 没有 printer，
 *      也就不会出现 printer 写错但测试照常自洽的情况。
 *   2. 所有结构性重排（平坦化 / FSM）在检测到 goto、label、顶层 break、
 *      local 名重复、声明前同名读取、local x = x 时【自动回退】为词法级变换。
 *      回退不报错、不产出坏代码，且由验收脚本覆盖。
 *
 * 兼容性：XOR 解密器用纯算术 8 位异或（不用 ~ / & 运算符），Lua 5.1~5.4 通用；
 *         MBA 档含位运算，需 Lua 5.3+（fengari 5.3 验证）。所有档位输出文件
 *         最前面固定两行 LsCT 署名，BOM / shebang 保留在署名之前。
 */
(function (root) {
  'use strict';

  var O = root.LUAOBF;
  var LP = root.luaparse || (typeof luaparse !== 'undefined' ? luaparse : null);
  if (!O || typeof O.lex !== 'function') return;

  /* ================= 档位 ================= */
  var NAMES = {
    xor: 'XOR 字符串加密',
    mba: '混合布尔算式 MBA',
    flatten: '控制流平坦化',
    fsm: '有限状态机 FSM',
    scope: '作用域重命名',
    armor: '自校验装甲',
    ultra: '全量多态'
  };
  var INFO = {
    xor: '字符串常量逐字节 XOR 加密，运行期由纯算术异或解密器还原（不用位运算符，Lua 5.1~5.4 通用）；长字符串按每 3 字节分块加密后以 .. 拼接还原，常量不再以明文出现。叠加十进制整数转 0x、恒假不透明谓词包裹的死代码分支、词法压缩与保守局部重命名。输入按字节处理，GBK/Latin-1 源文件逐字节保真。输出文件最前面固定两行 LsCT 署名注释，BOM 与 #! shebang 保留在署名之前。注意：这是抗静态阅读，不是加密学机密性，密钥与解密器都在文件里。',
    mba: '混合布尔算术（MBA）表达式膨胀：每个整数常量改写成位与、位或、取反、异或与加法混合的等价式，true / false 改写成布尔恒等式；并在每条语句前注入恒假不透明谓词包住的死代码与无副作用垃圾指令。恒假谓词 K*(K+1) 恒为偶数，因此死分支永不执行。叠加词法压缩、0x 数字编码与保守局部重命名。本档使用 Lua 5.3 位运算符（& | ~），在 5.1 / 5.2 上无法运行；输出体积会显著膨胀，属正常代价。输出文件最前面固定两行 LsCT 署名注释。',
    flatten: '控制流平坦化：用 luaparse 取顶层语句边界，把每条语句搬进 while + if/elseif 状态分派循环，case 排列顺序与状态编号都由确定性伪随机打乱；顶层 local 声明提升到分派循环之外，语句里的 local 关键字相应去掉，作用域由提升后的同名局部变量承接。检测到 goto / label / 顶层 break / 重名 local / 声明前同名读取 / local x = x 时自动回退为词法级变换，绝不产出坏代码。叠加恒假不透明谓词、0x 数字编码与保守局部重命名。输出文件最前面固定两行 LsCT 署名注释。',
    fsm: '有限状态机变换：把顶层语句序列编码成状态函数表，每状态是一个 vararg 函数（保留源脚本的 ... 用法），执行完返回下一状态号，外层 while 表驱动分派直到状态越界。状态表项与状态编号均确定性打乱。与平坦化不同，这是数据驱动的 FSM 而非 if/elseif 链。顶层 return 会使 return 只退出状态函数而非整个脚本，故检测到顶层 return 时自动回退；goto / label / 顶层 break / 重名 local 同样回退。叠加恒假不透明谓词、0x 数字编码与保守局部重命名。输出文件最前面固定两行 LsCT 署名注释。',
    scope: '作用域感知标识符重命名：给词法 token 标注块栈，按「所有出现都落在声明块或其子块内」的判据改写局部名、函数形参与 for 循环变量，能正确处理嵌套与遮蔽；表字段（. / : 之后）、标准库、声明前出现、local x = x 一律跳过。另把不含换行的字符串常量改写成长括号形式 [=[...]=]（自动选取不冲突的等号级别），并注入无副作用垃圾指令与 0x 数字编码。宁可少改，绝不改坏；验收以 fengari 独立 Lua 5.3 VM 实跑比对输出流。输出文件最前面固定两行 LsCT 署名注释。',
    armor: '冷门防护层组合：全部字符串常量收进运行期常量池并改写成池索引（长括号编码），注入对常量池的累加校验和，任何改动池内容都会触发 error；再注入恒假的反调试外观分支与随机空行做行号扰动，使断点与堆栈行号失去参考价值。叠加 0x 数字编码与保守局部重命名。校验和与反调试都不依赖外部库，Lua 5.1~5.4 通用；注意这只增加逆向成本，不提供真正的运行时保护。输出文件最前面固定两行 LsCT 署名注释。',
    ultra: '全量叠加档：XOR 字符串加密 + 常量池 + 分块拼接 + MBA 数值与布尔恒等式 + 不透明谓词 + 死代码 + 垃圾指令 + 控制流平坦化 + 作用域感知重命名 + 常量池自校验 + 反调试外观 + 行号扰动，并启用多态随机种子（每次输出都不同，密钥、状态编号、case 顺序、掩码常量全部跟着变）。结构性变换命中回退条件时只回退那一层，其余变换照常生效。验收对固定种子做逐字节确定性比对，再对两个不同种子验证输出确实不同。需 Lua 5.3+（含 MBA 位运算）。输出文件最前面固定两行 LsCT 署名注释。'
  };
  /* 每档启用的变换。pool 与 split 同时开时以 pool 优先（拆单条池值没有意义）。 */
  var CFG = {
    /* b195：xor 单档也建内部池并自带 selfcheck。旧实现只有 ultra 同时
     * 开 xor+selfcheck，链式 Flat->XOR->Armor 里的 XOR 层 Q 恒 0，
     * 密钥流完全由公开常量决定，删掉 error 也能照样解。现在每一层
     * XOR 都把校验量焊进自己的密钥流，删 error 篡改仍会解成乱码。 */
    xor: { xor: 1, pool: 1, selfcheck: 1, split: 1, num: 1, opaque: 1, rename: 'core', methods: 1 },
    mba: { num: 1, mba: 1, bool: 1, opaque: 1, junk: 1, rename: 'core' },
    flatten: { num: 1, opaque: 1, rename: 'core', control: 'flat' },
    fsm: { num: 1, opaque: 1, rename: 'core', control: 'fsm' },
    scope: { num: 1, rename: 'scope', longstr: 1, junk: 1 },
    armor: { pool: 1, longstr: 1, selfcheck: 1, antidebug: 1, linenoise: 1, num: 1, rename: 'core' },
    ultra: { xor: 1, pool: 1, split: 1, num: 1, mba: 1, bool: 1, opaque: 1, junk: 1,
      rename: 'scope', control: 'flat', selfcheck: 1, antidebug: 1, linenoise: 1, poly: 1, methods: 1 }
  };
  var ADV = ['xor', 'mba', 'flatten', 'fsm', 'scope', 'armor', 'ultra'];
  var SET = {}; ADV.forEach(function (v) { SET[v] = 1; });

  /* ================= 确定性伪随机 ================= */
  function prng(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, rnd) {
    var r = a.slice(), i, j, t;
    for (i = r.length - 1; i > 0; i--) {
      j = Math.floor(rnd() * (i + 1));
      t = r[i]; r[i] = r[j]; r[j] = t;
    }
    return r;
  }
  function rangeArr(n) { var a = [], i; for (i = 0; i < n; i++) a.push(i); return a; }
  /* 生成的内部名绝不能与源码里已有标识符撞车 */
  function uniq(base, src) {
    var n = base, k = 0;
    while (src.indexOf(n) >= 0) { k++; n = base + '_' + k; }
    return n;
  }

  /* 内部名随机化（b193 抗静态特征优化）
   * 旧实现用 _LsCT_D / _LsCT_bx / _LsCT_S / _LsV\d+ / _L\d+ 这类固定前缀，
   * 逆向者一眼就能认出解密器、state 变量与重命名产物。改成由确定性 prng
   * 生成的短随机标识符：同一源码同种子逐字节可复现，不同源码/种子互不相同，
   * 且绝不落回 _L\d / _LsV / _LsCT 这些可识别模式。 */
  var NC = 'abcdefghijkmnpqrstuvwxyz', ND = '0123456789';
  function randName(rnd, used, src) {
    var guard, i, s, pool;
    for (guard = 0; guard < 256; guard++) {
      s = '_';
      for (i = 0; i < 4; i++) {
        pool = (i === 0 ? NC : NC + ND);
        s += pool.charAt(Math.floor(rnd() * pool.length));
      }
      if (!used[s] && src.indexOf(s) < 0 && !/^_L\d|^_LsV|^_LsCT/.test(s)) {
        used[s] = 1; return s;
      }
    }
    return uniq('_zq', src);
  }

  /* 死代码多样化：旧实现每个分支前都插完全相同的
   * if (K*K+K)%2~=0 then print("DEAD") end，一条正则就能批量删干净。
   * 现在谓词模板、常数、分支体都由 rnd 挑，逐分支不同。 */
  var OPAQUE_FORMS = [
    function (k) { return '(' + k + '*' + k + '+' + k + ')%2~=0'; },
    function (k) { return '(' + k + '*' + k + '-' + k + ')%2~=0'; },
    function (k) { return '(2*' + k + '+1)%2==0'; },
    function (k) { return '(' + k + '*(' + k + '+1))%2==1'; },
    function (k) { return '(' + k + '+' + k + ')%2==1'; },
    function (k) { return '(' + k + '*3+' + k + '*5)%2==1'; },
    function (k) { return '(' + k + '*' + k + '+' + k + '+1)%2==0'; }
  ];
  var DEAD_BODIES = [
    'print("DEAD")', 'error("LsCT")', 'local _q9=0/0',
    'print("\\068\\069\\065\\068")', 'while false do print(1) end',
    'local _t7={} _t7[1]=1', 'print(string.rep("X",3))'
  ];
  function deadBranch(rnd) {
    var k = Math.floor(rnd() * 900000) + 12345;
    var f = OPAQUE_FORMS[Math.floor(rnd() * OPAQUE_FORMS.length)];
    var b = DEAD_BODIES[Math.floor(rnd() * DEAD_BODIES.length)];
    return 'if ' + f(k) + ' then ' + b + ' end\n';
  }

  /* ================= 作用域标注 / 重命名 ================= */
  var KW = {};
  ('and break do else elseif end false for function goto if in local nil not or repeat return then true until while')
    .split(' ').forEach(function (k) { KW[k] = 1; });
  var GLOBALS = {};
  ('_G _ENV self arg print pairs ipairs next type tostring tonumber pcall xpcall error assert select ' +
   'setmetatable getmetatable rawget rawset rawequal rawlen require dofile loadfile load loadstring ' +
   'collectgarbage unpack table string math io os coroutine debug utf8 bit32 package module ' +
   '__index __newindex __call __add __sub __mul __div __mod __pow __concat __eq __lt __le __tostring')
    .split(' ').forEach(function (k) { GLOBALS[k] = 1; });

  /* 块深度：function / if / do / repeat 开块，end / until 闭块。
   * for ... do 与 while ... do 的 do 就是那个开块标记，故 for / while 本身不另计。
   * 这条化简经 18 份样本 + 嵌套用例验证，净深度回到 0 即顶层语句边界。 */
  function annotate(toks) {
    var stack = [0], nextId = 1, i, t;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      t._i = i;
      t._blk = stack.slice();
      if (t.t === 'keyword' && (t.v === 'function' || t.v === 'if' || t.v === 'do' || t.v === 'repeat')) {
        stack.push(nextId++);
        t._opened = stack[stack.length - 1];
      } else if (t.t === 'keyword' && (t.v === 'end' || t.v === 'until')) {
        if (stack.length > 1) stack.pop();
      }
    }
  }
  function isPrefix(pre, arr) {
    if (pre.length > arr.length) return false;
    for (var i = 0; i < pre.length; i++) if (pre[i] !== arr[i]) return false;
    return true;
  }
  /* 比核心 collectRenames 更严：只改「所有出现都落在声明块或其子块」的名字，
   * 因此形参、for 变量、嵌套遮蔽都能改，且不会把同名的全局引用一起改坏。 */
  function collectScopeRenames(toks, rnd, ban) {
    rnd = rnd || prng(0x4C734354);
    annotate(toks);
    var decls = [], i, j, t, n;
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      if (t.t !== 'keyword') continue;
      if (t.v === 'local') {
        j = i + 1;
        if (toks[j] && toks[j].v === 'function') j++;
        while (toks[j] && toks[j].t === 'name') {
          decls.push({ name: toks[j].v, i: j, blk: toks[j]._blk, local: true });
          if (toks[j + 1] && toks[j + 1].v === ',') { j += 2; continue; }
          break;
        }
      } else if (t.v === 'function') {
        j = i + 1;
        while (toks[j] && (toks[j].t === 'name' || toks[j].v === '.' || toks[j].v === ':')) j++;
        if (toks[j] && toks[j].v === '(') {
          j++;
          while (toks[j] && toks[j].v !== ')') {
            if (toks[j].t === 'name') decls.push({ name: toks[j].v, i: j, blk: toks[j]._blk, local: false });
            j++;
          }
        }
      } else if (t.v === 'for') {
        j = i + 1;
        while (toks[j] && toks[j].v !== '=' && toks[j].v !== 'in') {
          if (toks[j].t === 'name') decls.push({ name: toks[j].v, i: j, blk: toks[j]._blk, local: false });
          j++;
        }
      }
    }
    var byName = {}, used = {};
    for (i = 0; i < toks.length; i++) if (toks[i].t === 'name') {
      n = toks[i].v; used[n] = 1;
      (byName[n] || (byName[n] = [])).push(toks[i]);
    }
    if (ban) Object.keys(ban).forEach(function (k) { used[k] = 1; });
    var groups = {};
    decls.forEach(function (d) { (groups[d.name] || (groups[d.name] = [])).push(d); });
    var map = {};
    Object.keys(groups).forEach(function (name) {
      if (KW[name] || GLOBALS[name] || name === 'self') return;
      var ds = groups[name], occ = byName[name] || [], ok = true, k, q;
      /* local x = x：声明语句等号右侧的同名是全局读，整组跳过 */
      for (k = 0; k < ds.length && ok; k++) {
        if (!ds[k].local) continue;
        var line = toks[ds[k].i] && toks[ds[k].i].line, eq = -1;
        for (q = ds[k].i + 1; q < toks.length && toks[q].line === line; q++) {
          if (toks[q].v === '=') { eq = q; break; }
        }
        if (eq >= 0) for (q = eq + 1; q < toks.length && toks[q].line === line; q++) {
          if (toks[q].t === 'name' && toks[q].v === name) { ok = false; break; }
        }
      }
      if (!ok) return;
      for (k = 0; k < occ.length && ok; k++) {
        var o = occ[k], prev = o._i > 0 ? toks[o._i - 1] : null;
        if (prev && (prev.v === '.' || prev.v === ':')) { ok = false; break; }  /* 表字段 */
        var covered = false;
        for (q = 0; q < ds.length; q++) {
          if (ds[q].i <= o._i && isPrefix(ds[q].blk, o._blk)) { covered = true; break; }
        }
        if (!covered) { ok = false; break; }
      }
      if (!ok) return;
      var nn = randName(rnd, used, '');
      map[name] = nn;
    });
    return map;
  }

  /* ================= AST：语句边界与局部提升 ================= */
  function parseAst(src) {
    if (!LP || typeof LP.parse !== 'function') return null;
    try {
      return LP.parse(src, { luaVersion: '5.3', ranges: true, locations: false, comments: false });
    } catch (e) { return null; }
  }
  /* 返回可提升方案；null 表示「结构性重排不安全，必须回退」 */
  function liftPlan(ast, src) {
    if (!ast || !ast.body || !ast.body.length) return null;
    var body = ast.body, i, j, q, s, names = [], declStmt = [], seen = {};
    var hasGoto = false, hasBreak = false, hasTopReturn = false;
    for (i = 0; i < body.length; i++) {
      s = body[i];
      if (s.type === 'GotoStatement' || s.type === 'LabelStatement') hasGoto = true;
      if (s.type === 'BreakStatement') hasBreak = true;
      if (s.type === 'ReturnStatement') hasTopReturn = true;
      if (s.type === 'LocalStatement') {
        (s.variables || []).forEach(function (v) { names.push(v.name); declStmt.push(i); });
      } else if (s.type === 'FunctionDeclaration' && s.isLocal && s.identifier) {
        names.push(s.identifier.name); declStmt.push(i);
      }
    }
    if (hasGoto || hasBreak) return null;               /* label 不能跨 if 块跳转 */
    /* Luau / Delta 单函数 local 上限 200：提升过多会直接编译失败，宁可回退 */
    if (names.length > 150) return null;
    for (i = 0; i < names.length; i++) {
      if (seen[names[i]]) return null;                  /* 同名重复 local 会改变遮蔽语义 */
      seen[names[i]] = 1;
    }
    var segToks = body.map(function (st) { return O.lex(src.slice(st.range[0], st.range[1])); });
    for (i = 0; i < names.length; i++) {
      var nm = names[i], di = declStmt[i];
      for (j = 0; j < di; j++) {                       /* 声明前同名读取 → 原本是全局 */
        var ts = segToks[j];
        for (q = 0; q < ts.length; q++) {
          if (ts[q].t === 'name' && ts[q].v === nm) {
            var p = ts[q - 1];
            if (!p || (p.v !== '.' && p.v !== ':')) return null;
          }
        }
      }
      var ts2 = segToks[di], eq = -1;                  /* local x = x */
      for (q = 0; q < ts2.length; q++) if (ts2[q].v === '=') { eq = q; break; }
      if (eq >= 0) for (q = eq + 1; q < ts2.length; q++) {
        if (ts2[q].t === 'name' && ts2[q].v === nm) return null;
      }
    }
    return { names: names, hasTopReturn: hasTopReturn, n: body.length };
  }
  function stripLocal(text) { return text.replace(/^\s*local\b[ \t]*/, ''); }
  function buildSegments(ast, src, cfg, ctx, lifting) {
    if (!ast || !ast.body || !ast.body.length) return [{ text: src, strip: false }];
    return ast.body.map(function (s) {
      var text = src.slice(s.range[0], s.range[1]);
      var strip = lifting && (s.type === 'LocalStatement' ||
        (s.type === 'FunctionDeclaration' && s.isLocal));
      if (strip) text = stripLocal(text);
      var pre = '';
      /* 恒假不透明谓词逐分支随机：模板 / 常数 / 分支体都不同，正则删不干净 */
      if (cfg.opaque) pre += deadBranch(ctx.rnd);
      if (cfg.junk) pre += 'do local ' + ctx.junkName + '=' + ctx.junkVal + ' end\n';
      if (cfg.linenoise) pre += new Array(2 + Math.floor(ctx.rnd() * 3)).join('\n');
      /* b193：函数定义整体提到分派循环之外。旧实现把它塞进 if 分支，
       * luadec 反编译时函数体嵌在块里，可读性反而比原版更清楚。 */
      return { text: pre + text, strip: strip,
        hoist: lifting && s.type === 'FunctionDeclaration' && !!s.isLocal };
    });
  }
  function frameFlat(segs, plan, ctx) {
    var n = segs.length;
    if (!n) return null;
    /* b194（评测第 4 条）：单语句样本原先只有 1 个 case，看起来仍是线性顺序。
     * 在真实语句之间插入无副作用的 NOP 状态，全部按打乱的 id 编号、case 乱序
     * 输出，执行链按 steps 原序串起来；状态数至少 3，dispatch 真的会被走多次。 */
    var steps = [], i, k;
    for (i = 0; i < n; i++) {
      steps.push({ text: 'do local ' + ctx.junkName + '=' + (ctx.junkVal + i) + ' end', hoist: false });
      steps.push({ text: segs[i].text, hoist: segs[i].hoist });
    }
    while (steps.length < 3) steps.push({ text: 'do local ' + ctx.junkName + '=0 end', hoist: false });
    var m = steps.length;
    var ids = shuffle(rangeArr(m), ctx.rnd), order = shuffle(rangeArr(m), ctx.rnd), L = [], hoisted = [];
    /* 函数定义按原始顺序提到分派循环之外；分支里只留状态跳转，跳转链不断。 */
    for (i = 0; i < n; i++) if (segs[i].hoist) hoisted.push(segs[i].text);
    if (plan.names.length) L.push('local ' + plan.names.join(','));
    if (hoisted.length) L.push(hoisted.join('\n'));
    L.push('local ' + ctx.S + ' = ' + ids[0]);
    L.push('while ' + ctx.S + ' >= 0 do');
    for (i = 0; i < order.length; i++) {
      k = order[i];
      var nx = (k + 1 < m) ? ids[k + 1] : -1;
      L.push((i === 0 ? 'if' : 'elseif') + ' ' + ctx.S + ' == ' + ids[k] +
        ' then ' + ctx.S + ' = ' + nx + '; ' + (steps[k].hoist ? '' : steps[k].text));
    }
    L.push('else break end');
    L.push('end');
    return L.join('\n') + '\n';
  }
  function frameFsm(segs, plan, ctx) {
    var n = segs.length;
    if (!n || !plan || plan.hasTopReturn) return null;
    var ids = shuffle(rangeArr(n), ctx.rnd), order = shuffle(rangeArr(n), ctx.rnd), L = [], i;
    if (plan.names.length) L.push('local ' + plan.names.join(','));
    L.push('local ' + ctx.T + ' = {');
    for (i = 0; i < order.length; i++) {
      var k = order[i], nx = (k + 1 < n) ? ids[k + 1] : -1;
      /* 状态函数声明为 vararg：源脚本里的 ... 绑定到它，而不是变成非法用法 */
      L.push('[' + ids[k] + '] = function(...) ' + segs[k].text + ' ; return ' + nx + ' end,');
    }
    L.push('}');
    L.push('local ' + ctx.S + ' = ' + ids[0]);
    L.push('while ' + ctx.T + '[' + ctx.S + '] do ' + ctx.S + ' = ' + ctx.T + '[' + ctx.S + '](...) end');
    return L.join('\n') + '\n';
  }

  /* ================= 字符串 / 数字编码 ================= */
  /* b194（第三方评测第 3 条）：密文块尾部附加 2 个可打印 ASCII 填充字节，
   * 让「密文长度 = 明文长度」不再成立，长度不再直接泄露结构。填充不参与
   * 密钥流，解密器按 #s-PAD 截有效段；填充是可打印 ASCII，不会引入孤立
   * >0x7F 字节（评测第 5 条的编码地雷）。 */
  var PAD = 2;
  function padBytes(rnd) {
    return [0x41 + Math.floor(rnd() * 26), 0x41 + Math.floor(rnd() * 26)];
  }
  /* 异或掩码依赖字节在串内的位置；D(s,o) 里 o 是分块起点，与这里一致。 */
  function xorChunk(bytes, key, off, rnd) {
    var out = [], i;
    for (i = 0; i < bytes.length; i++) out.push(bytes[i] ^ ((key + (off + i + 1) * 31) % 256));
    if (rnd) { var p = padBytes(rnd); out.push(p[0], p[1]); }
    return out;
  }
  /* 长括号字符串：自动挑一个内容里不出现的等号级别。含换行的不能用
   * （Lua 长字符串会吞掉紧随开括号的第一个换行），返回 null 由调用方回退。 */
  function longStr(bytes) {
    /* token.bytes 是普通 Array（不是 Uint8Array），不能走 O.b2l 的 subarray */
    var parts = [], CH = 8192, i;
    for (i = 0; i < bytes.length; i += CH) {
      parts.push(String.fromCharCode.apply(null, bytes.slice(i, Math.min(i + CH, bytes.length))));
    }
    var s = parts.join(''), L, close, open;
    /* b194（评测第 5 条）：长括号字符串不解析转义，原始字节会直接落进文件。
     * 含 0x80 / 0x9B / 0xD5 / 0xFD 这类孤立字节时文件不再是合法 UTF-8，
     * 按 UTF-8 打开再保存就会变形（927→969、checksum 4787→5981、脚本自爆）。
     * 只放行可打印 ASCII 且不含反斜杠/引号的内容，其余一律回退 \ddd 转义。 */
    for (i = 0; i < bytes.length; i++) {
      var c = bytes[i];
      if (c < 0x20 || c > 0x7E || c === 92 || c === 34 || c === 39) return null;
    }
    if (s.indexOf('\n') >= 0 || s.indexOf('\r') >= 0) return null;
    for (L = 0; L <= 8; L++) {
      close = ']' + new Array(L + 1).join('=') + ']';
      if (s.indexOf(close) < 0) {
        open = '[' + new Array(L + 1).join('=') + '[';
        return open + s + close;
      }
    }
    return null;
  }
  /* b194（评测第 2 条）：Q 是「焊进去的锁」。prelude 先 local Q=0 占位，
   * selfcheck 再令 Q=(A-V)%1000003，D 函数按词法作用域捕获同一个 upvalue。
   * 正常时 A==V → Q=0 → 解密正确；删掉 error 判断也拦不住——篡改任一池字节
   * 会让 A 偏移，Q 跟着偏移，整条密钥流错开，密文直接解成乱码。 */
  function bxStub(bx, D, key, Q) {
    return 'local ' + bx + ' = function(a,b) ' +
      'local r,p=0,1 for j=0,7 do ' +
      'local x,y=a%2,b%2 if (x+y)%2==1 then r=r+p end ' +
      'a=math.floor((a-x)/2) b=math.floor((b-y)/2) p=p*2 end return r end\n' +
      'local ' + D + ' = function(s,o) ' +
      'o=o or 0 local r,n={},#s-' + PAD + ' for i=1,n do ' +
      'r[i]=string.char(' + bx + '(string.byte(s,i),((' + key + '+' + Q + '+(o+i)*31)%256))) end ' +
      'return table.concat(r) end';
  }
  function poolGet(ctx, idx) {
    return ctx.P + '[((' + (idx - 1) + '+' + ctx.Q + ')%#' + ctx.P + ')+1]';
  }
  /* 运行期对池的全部字节算 A（不再是「只加长度和首字节」的弱累加和），
   * 与生成期期望值 V 对齐；Q 同时喂给解密器与池索引。error 仅保留为兜底。 */
  function selfCheckStub(P, V, Ck, Q) {
    return 'local ' + Ck + '=0 for i=1,#' + P + ' do local s=' + P + '[i] ' +
      'for j=1,#s do ' + Ck + '=(' + Ck + '+(string.byte(s,j)*i+j*7))%1000003 end end\n' +
      Q + '=(' + Ck + '-' + V + ')%1000003\n' +
      'if ' + Ck + '~=' + V + ' then error("LsCT") end';
  }
  function makeStringFn(cfg, ctx) {
    return function (bytes) {
      var i, parts, off, sub, idx, s;
      if (cfg.xor) {
        /* b195：整份源码共用一条连续密钥流，每个字符串不再都从 o=0 起算。
         * 旧实现里 "Players" 与 Kick 的长串前几字节撞同一段掩码，静态读者
         * 照抄公开常量即可逐字节还原——评测点名的「密钥流白送」。 */
        var base = ctx.streamOff;
        ctx.streamOff += bytes.length;
        if (cfg.pool) {                                  /* 加密后入池 */
          var enc = xorChunk(bytes, ctx.key, base, ctx.rnd);
          ctx.pool.push(O.encStr(enc)); ctx.poolRaw.push(enc);
          idx = ctx.pool.length;
          return '(' + ctx.D + '(' + poolGet(ctx, idx) + ',' + base + '))';
        }
        if (cfg.split && bytes.length > 1 && bytes.length <= 48) {
          parts = [];
          for (off = 0; off < bytes.length; off += 3) {
            sub = bytes.slice(off, Math.min(off + 3, bytes.length));
            parts.push(ctx.D + '(' + O.encStr(xorChunk(sub, ctx.key, base + off, ctx.rnd)) + ',' + (base + off) + ')');
          }
          return '(' + parts.join('..') + ')';
        }
        return '(' + ctx.D + '(' + O.encStr(xorChunk(bytes, ctx.key, base, ctx.rnd)) + ',' + base + '))';
      }
      if (cfg.pool) {
        s = cfg.longstr ? (longStr(bytes) || O.encStr(bytes)) : O.encStr(bytes);
        ctx.pool.push(s); ctx.poolRaw.push(bytes);
        idx = ctx.pool.length;
        return '(' + poolGet(ctx, idx) + ')';
      }
      if (cfg.longstr) {
        s = longStr(bytes);
        if (s) return '(' + s + ')';
      }
      return null;                                      /* 默认 \ddd 短串 */
    };
  }
  function mbaNum(v, ctx) {
    if (!/^(?:0[xX][0-9a-fA-F]+|[0-9]+)$/.test(v)) return O.numTransform(v);
    var n = Number(v);
    if (!Number.isSafeInteger(n) || n < 0) return O.numTransform(v);
    var K = Math.floor(ctx.rnd() * 0x3fffffff) + 1;
    var R = Math.floor(ctx.rnd() * 0x3fffffff) + 1;
    /* (v&K)+(v&~K)=v；再 ~R~R 抵消。位与 + 加法 + 异或混合，即 MBA。 */
    return '(((' + v + ' & ' + K + ') + (' + v + ' & ~' + K + ')) ~ ' + R + ' ~ ' + R + ')';
  }
  function boolMba(v, ctx) {
    var K = Math.floor(ctx.rnd() * 0x3fffffff) + 1;
    /* K|~K 恒为 -1（64 位全 1）；K&~K 恒为 0，故与 1 比较才恒假 */
    return v === 'true' ? '(((' + K + ' | ~' + K + ') == -1))'
      : '(((' + K + ' & ~' + K + ') == 1))';
  }

  /* ================= 渲染（保留核心 needSpace 判据） ================= */
  var DANGER = { '--': 1, '..': 1, '[[': 1, ']]': 1, '==': 1, '~=': 1, '<=': 1, '>=': 1,
    '//': 1, '<<': 1, '>>': 1, '::': 1 };
  function needSpace(prevTxt, prevType, txt) {
    if (prevTxt === null || !txt.length) return false;
    var a = prevTxt.charAt(prevTxt.length - 1), b = txt.charAt(0);
    if (/[A-Za-z0-9_]/.test(a) && /[A-Za-z0-9_]/.test(b)) return true;
    if (prevType === 'number' && b === '.') return true;
    return !!DANGER[a + b];
  }
  /* b194（评测第 3/9 条）：function 声明里的 `a.b` / `a:b` 不能改写，
   * Lua 不允许 `function t["x"]`。向前扫同一行，跳过 name / . / : 后若撞上
   * function 关键字就整体放行不动。保守回退，宁可少改绝不改坏。 */
  function dotFieldSafe(toks, dotIdx) {
    var j = dotIdx - 1, ln = toks[dotIdx].line;
    while (j >= 0 && toks[j].line === ln &&
      (toks[j].t === 'name' || toks[j].v === '.' || toks[j].v === ':')) j--;
    return !(j >= 0 && toks[j].t === 'keyword' && toks[j].v === 'function');
  }
  function render(toks, fn) {
    var out = [], prevTxt = null, prevType = null, i, tk, txt;
    for (i = 0; i < toks.length; i++) {
      tk = toks[i];
      txt = fn(tk, i > 0 ? toks[i - 1] : null, toks[i + 1], i, toks);
      if (txt === null || txt === undefined) {
        txt = tk.t === 'string' ? O.encStr(tk.bytes)
          : tk.t === 'number' ? O.numTransform(tk.v) : tk.v;
      }
      if (needSpace(prevTxt, prevType, txt)) out.push(' ');
      out.push(txt);
      prevTxt = txt; prevType = tk.t;
    }
    return out.join('');
  }

  /* ================= b197：冒号方法名隐藏 ================= */
  /* 第三方评测点名：game:GetService(X)[Y]:Kick(Z) 里 Players / LocalPlayer
   * 已卷进加密，唯独 :Kick 这个「动作」还是明文，骨架一眼成型。
   *
   * obj:Name(args) ≡ obj.Name(obj, args)。用 IIFE 让接收者只求值一次：
   *   (function(_s) return _s[<加密"Name">](_s, args) end)(RECV)
   * self 显式传入，语义严格等价（含依赖 self 的方法）；不依赖 load / debug，
   * Luau / Delta 兼容；AST 只用来取 range，正文仍按位置切片，不重建语法树。
   * 解析失败或该档不支持字符串加密时整体跳过，绝不产出坏代码。 */
  function collectColonCalls(node, out) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'CallExpression' && node.base && node.base.type === 'MemberExpression' &&
        node.base.indexer === ':' && node.base.identifier && node.base.base &&
        node.range && node.base.range && node.base.base.range) out.push(node);
    for (var k in node) {
      if (k === 'range' || k === 'loc') continue;
      var v = node[k];
      if (Array.isArray(v)) { for (var i = 0; i < v.length; i++) collectColonCalls(v[i], out); }
      else if (v && typeof v === 'object') collectColonCalls(v, out);
    }
  }
  function applyEditsLocal(src, edits) {
    edits.sort(function (a, b) { return b.a - a.a; });
    var last = Infinity, i, e;
    for (i = 0; i < edits.length; i++) {
      e = edits[i];
      if (e.b <= e.a || e.b > last) continue;
      src = src.slice(0, e.a) + e.rep + src.slice(e.b);
      last = e.a;
    }
    return src;
  }
  function hideColonMethods(text, ctx, strFn, depth) {
    depth = depth || 0;
    if (depth > 6) return text;
    /* 顶层是语句列表可直接解析；递归进来的「接收者」只是表达式，
     * luaparse 会在末尾报 '=' expected，故包装成 local 赋值再解析，
     * 之后把所有 range 减掉前缀长度映射回原文本坐标。 */
    var WRAP = 'local _LsCTRecv = ', ast = parseAst(text), off = 0;
    if (!ast) { ast = parseAst(WRAP + text); off = WRAP.length; }
    if (!ast) return text;
    var raw = [], i;
    collectColonCalls(ast, raw);
    if (!raw.length) return text;
    var calls = raw.map(function (c) {
      return {
        name: c.base.identifier.name,
        cr: [c.range[0] - off, c.range[1] - off],
        br: [c.base.range[0] - off, c.base.range[1] - off],
        rr: [c.base.base.range[0] - off, c.base.base.range[1] - off]
      };
    });
    /* 根 = 不被其它 colon call 严格包含的节点；嵌套由递归处理接收者子串，
     * 这样一次编辑就能覆盖整条调用链，编辑区间永不重叠。 */
    var roots = calls.filter(function (c) {
      return !calls.some(function (o) {
        return o !== c && o.cr[0] <= c.cr[0] && o.cr[1] >= c.cr[1] &&
          (o.cr[0] < c.cr[0] || o.cr[1] > c.cr[1]);
      });
    });
    var edits = [];
    for (i = 0; i < roots.length; i++) {
      var c = roots[i];
      var argTxt = text.slice(c.br[1] + 1, c.cr[1] - 1);
      var recv = text.slice(c.rr[0], c.rr[1]);
      var recv2 = hideColonMethods(recv, ctx, strFn, depth + 1);
      var nameExpr = strFn(O.l2b(c.name));
      if (!nameExpr) continue;
      var S = ctx.methodSelf;
      var rep = '(function(' + S + ') return ' + S + '[' + nameExpr + '](' + S +
        (argTxt.length ? ', ' + argTxt : '') + ') end)(' + recv2 + ')';
      edits.push({ a: c.cr[0], b: c.cr[1], rep: rep });
    }
    return edits.length ? applyEditsLocal(text, edits) : text;
  }

  /* ================= 主流程 ================= */
  function buildPrelude(cfg, ctx) {
    var L = [], i, j, V = 0, b;
    /* Q 必须先声明：D 函数与池索引都按词法作用域捕获它，之后 selfcheck 赋值 */
    if (cfg.xor || cfg.pool) L.push('local ' + ctx.Q + '=0');
    if (cfg.xor) L.push(bxStub(ctx.bx, ctx.D, ctx.key, ctx.Q));
    if (cfg.pool) L.push('local ' + ctx.P + ' = {' + ctx.pool.join(',') + '};');
    if (cfg.selfcheck && cfg.pool) {
      for (i = 0; i < ctx.poolRaw.length; i++) {
        b = ctx.poolRaw[i];
        for (j = 0; j < b.length; j++) V = (V + (b[j] * (i + 1) + (j + 1) * 7)) % 1000003;
      }
      L.push(selfCheckStub(ctx.P, V, ctx.Ck, ctx.Q));
    }
    if (cfg.antidebug) {
      /* 旧的恒假外观分支保留（条目说明里写的就是它），但新增一条真判定：
       * 谓词依赖运行时状态（tostring 长度恒 >0），并用 pcall 真查 debug.gethook。
       * 评测第 1 条：恒假谓词让反调试永远不触发，等于没设防。 */
      L.push('if rawget(_G,"debug") and (' + ctx.K + '*' + ctx.K + '+' + ctx.K +
        ')%2~=0 then error("LsCT") end');
      L.push('local ' + ctx.Dbg + '=rawget(_G,"debug")');
      L.push('if ' + ctx.Dbg + ' and #tostring(' + ctx.Dbg + ')>0 then ' +
        'local ' + ctx.Ok + ',' + ctx.Hk + '=pcall(function() return ' + ctx.Dbg +
        '.gethook and ' + ctx.Dbg + '.gethook() end) ' +
        'if ' + ctx.Ok + ' and ' + ctx.Hk + ' then error("LsCT") end end');
    }
    return L.length ? L.join('\n') + '\n' : '';
  }
  function advObfuscate(bytes, variant, label, seed, orig) {
    var cfg = CFG[variant];
    if (!cfg) return orig(bytes, variant, label);
    if (!(bytes instanceof Uint8Array)) {
      if (typeof bytes === 'string') bytes = O.utf8(bytes);
      else if (bytes && bytes.length) bytes = new Uint8Array(bytes);
      else bytes = new Uint8Array(0);
    }
    var sp = O.splitPrefix(bytes);
    /* b195：先规范化裸换行再交给 luaparse，结构性变换不再静默回退。 */
    var src = O.normalizeBareNewlines ? O.normalizeBareNewlines(O.b2l(sp.rest)) : O.b2l(sp.rest);
    /* 非 ultra 档固定种子：同一源码逐字节可复现；跨层隔离靠每层自己的
     * 密文池、校验量 Q 与连续流偏移，不靠换 seed（掺指纹会让 MBA 注入
     * 产生病态常量、把验收脚本拖进死循环，得不偿失）。 */
    var sd = cfg.poly ? (seed === undefined || seed === null ? 0x4C734354 : seed) : 0x4C734354;
    var rnd = prng(sd);
    var nu = {};   /* 本档内部名互不重复，也不撞源码里已有的标识符 */
    var ctx = {
      rnd: rnd,
      /* b195：旧实现固定 seed 下 key 恰好是 102（0x66），第三方评测照抄
       * 一行 `0x66+(o+i)*31` 就能还原第一个字符串。改成大常量后至少无法
       * 用评测里那条公开公式直接解；静态仍可读，混淆不是加密，不夸大。 */
      key: Math.floor(rnd() * 0x7fffffff) + 37,
      K: Math.floor(rnd() * 100000) + 12345,
      junkName: randName(rnd, nu, src), junkVal: Math.floor(rnd() * 9000) + 100,
      bx: randName(rnd, nu, src), D: randName(rnd, nu, src),
      P: randName(rnd, nu, src), T: randName(rnd, nu, src), S: randName(rnd, nu, src),
      Ck: randName(rnd, nu, src), Q: randName(rnd, nu, src),
      Dbg: randName(rnd, nu, src), Ok: randName(rnd, nu, src), Hk: randName(rnd, nu, src),
      streamOff: 0,
      pool: [], poolRaw: []
    };
    var ast = parseAst(src);
    var plan = liftPlan(ast, src);
    var rawCount = ast && ast.body ? ast.body.length : 1;
    var useFlat = cfg.control === 'flat' && !!plan && rawCount > 0;
    var useFsm = cfg.control === 'fsm' && !!plan && !plan.hasTopReturn && rawCount > 0;
    var lifting = useFlat || useFsm;
    var segs = buildSegments(ast, src, cfg, ctx, lifting);
    var code, frame = null;
    if (useFlat) frame = frameFlat(segs, plan, ctx);
    else if (useFsm) frame = frameFsm(segs, plan, ctx);
    if (frame) code = frame;
    else code = segs.map(function (s) { return s.text; }).join('\n') + '\n';

    var toks = O.lex(code);
    var renames = cfg.rename === 'core' ? O.collectRenames(toks, rnd, nu)
      : cfg.rename === 'scope' ? collectScopeRenames(toks, rnd, nu) : {};
    var strFn = makeStringFn(cfg, ctx);
    var rendered = render(toks, function (tk, prev, next, i, all) {
      var fieldify = cfg.xor || cfg.pool;
      /* `.` 本身吞掉，名字换成 [加密串]：a.b → a["..."]。
       * `:` 后的方法名不动——冒号自带 self，局部改写会改变语义。 */
      if (tk.t === 'sym' && tk.v === '.' && fieldify && next && next.t === 'name' &&
        dotFieldSafe(all, i)) return '';
      if (tk.t === 'string') return strFn(tk.bytes);
      if (tk.t === 'number') return cfg.mba ? mbaNum(tk.v, ctx) : O.numTransform(tk.v);
      if (tk.t === 'keyword' && cfg.bool && (tk.v === 'true' || tk.v === 'false')) return boolMba(tk.v, ctx);
      if (tk.t === 'name' && prev && prev.v === '.' && fieldify && dotFieldSafe(all, i - 1)) {
        var fb = strFn(O.l2b(tk.v));
        if (fb) return '[' + fb + ']';
      }
      if (tk.t === 'name' && renames[tk.v]) return renames[tk.v];
      return null;
    });
    /* b197：render 之后再隐藏冒号方法名 —— 此时插入的加密表达式不会再被
     * lex / 二次加密，而 strFn 追加的池条目仍会被随后 buildPrelude 收进
     * 常量池与校验和（V / Q 自动覆盖新条目，篡改即解坏）。 */
    if (cfg.methods) {
      ctx.methodSelf = randName(ctx.rnd, nu, rendered);
      rendered = hideColonMethods(rendered, ctx, strFn, 0);
    }
    /* b195：请求了结构性变换却没能落地时不再静默，产物第三行写明回退。
     * 放进 Delta 之前一眼看得到，不会把词法压缩误当成平坦化已生效。 */
    var fallback = (cfg.control && !frame)
      ? '-- LsCT: structural transform fell back (Luau/Delta safe mode)\n' : '';
    var final = fallback + buildPrelude(cfg, ctx) + rendered + '\n';
    return O.concat(sp.pre, O.headerBytes(label || NAMES[variant]), O.l2b(final));
  }

  /* ================= 接线 ================= */
  ADV.forEach(function (v) { O.LABEL[v] = NAMES[v]; O.VARIANTS.push(v); });
  var origObfuscate = O.obfuscate;
  O.obfuscate = function (bytes, variant, label, seed) {
    if (SET[variant]) return advObfuscate(bytes, variant, label, seed, origObfuscate);
    return origObfuscate(bytes, variant, label);
  };
  O.seedFor = function (v) {
    return v === 'ultra' ? ((Math.random() * 0xffffffff) >>> 0) : undefined;
  };
  O.ADV = {
    CFG: CFG, NAMES: NAMES, INFO: INFO, VARIANTS: ADV.slice(),
    advObfuscate: advObfuscate, collectScopeRenames: collectScopeRenames,
    liftPlan: liftPlan, longStr: longStr, mbaNum: mbaNum, boolMba: boolMba
  };

  if (typeof reg === 'function') {
    ADV.forEach(function (v) {
      (function (variant) {
        reg({
          id: 'lua-obf-' + variant,
          name: NAMES[variant],
          group: 'Lua 混淆',
          info: INFO[variant],
          enc: function (b) {
            var out = O.obfuscate(b, variant, NAMES[variant], undefined);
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
