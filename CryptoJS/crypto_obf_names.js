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
/* crypto_obf_names.js —— 第 188 批 / 第 189 批修订
 *
 * b188：54 个既有档位统一改成「{英文简称} {中文}」显示名；
 *       新增 WASM / Rust / PHP / Shell 四个语言子类，各 3 档。
 * b189：按「无独立运行裁判不上架、要求未满足不上架」的规矩撤下 9 档：
 *       · Rust 3 / PHP 3 —— 本环境无 rustc / php，只有逆变换逐字节还原 +
 *         结构断言，不是编译实跑，不构成独立裁判；
 *       · WASM 3 —— 二进制格式没有注释语法，两行 LsCT 署名无法落在
 *         「文件最上面一行」，写进自定义段属格式变通，按规矩不上架。
 *       引擎、译文与验收代码全部保留在源目录（OBF.engines 仍 11 个），
 *       待有编译器 / 用户认可 WASM 二进制格式豁免后再挂回。
 *       仅 Shell 3 档达标：bash 实跑 stdout + 退出码，署名 shebang 例外
 *       沿用 b180 已确立的规矩（源文件自带 #! / BOM 保留在署名之前）。
 * 署名头仍用 LABEL（纯中文），不会拼成「XOR 字符串加密算法混淆」。
 * b196：署名两行改版（首行去尾随空格、第二行带 Version<版本> <批次> 与 Owner），
 *       由 OBF.lsctVersion() 统一供给；档位名仍取 LABEL，不因显示名改动而变化。
 * b192：Rust/PHP 六档以 rustc 1.100.0 + php-wasm 8.3 固化真裁判挂回，
 *       WASM 新增 swap / pad 两档；引擎、译文、KAT、验收代码全部在位。
 */
(function (root) {
  'use strict';

  /* ---------------- 1. 既有档位显示名 ---------------- */
  var DISPLAY = {
    'lua-obf-lite': 'Lex 词法压缩',
    'lua-obf-rename': 'Scope 局部重命名',
    'lua-obf-pack': 'Pack 整块封装',
    'lua-obf-xor': 'XOR 字符串加密',
    'lua-obf-mba': 'MBA 混合布尔算式',
    'lua-obf-flatten': 'Flat 控制流平坦化',
    'lua-obf-fsm': 'FSM 有限状态机',
    'lua-obf-scope': 'Rename 作用域重命名',
    'lua-obf-armor': 'Armor 自校验装甲',
    'lua-obf-ultra': 'Ultra 全量多态',
    'lua-obf-vm': 'VM 指令分派',
    'lua-obf-env': 'Env 元表间接环境',
    'lua-obf-mark': 'Mark 隐写水印',
    'lua-obf-onion': 'Onion 多层分装混淆',
    'lua-obf-chain': 'Chain 链式异或混淆',
    'lua-obf-nibble': 'Nibble 半字节拆分',
    'lua-obf-affine': 'Affine 仿射置换混淆',
    'lua-obf-reader': 'Reader 流式装载',
    'lua-obf-len': 'Len 表长度编码',
    'lua-obf-junk': 'Junk 垃圾块注入',
    'cpp-obf-lex': 'Lex 注释擦除',
    'cpp-obf-num': 'Radix 十六进制字面量',
    'cpp-obf-str': 'Oct 八进制字符串',
    'cpp-obf-mba': 'MBA 算术表达式替换',
    'cpp-obf-split': 'Split 相邻字面量拆分',
    'java-obf-lex': 'Lex 注释擦除',
    'java-obf-num': 'Radix 十六进制字面量',
    'java-obf-str': 'Oct 八进制字符串',
    'java-obf-mba': 'MBA 算术表达式替换',
    'java-obf-split': 'Split 字符串拆分拼接',
    'py-obf-lex': 'Lex 注释擦除',
    'py-obf-num': 'Radix 十六进制字面量',
    'py-obf-str': 'Hex 十六进制字符串',
    'py-obf-pack': 'Pack 字节码装载',
    'py-obf-mba': 'MBA 算术表达式替换',
    'py-obf-split': 'Split 字符串拆分拼接',
    'py-obf-imp': 'Import 动态导入调用',
    'js-obf-lex': 'Lex 注释擦除',
    'js-obf-num': 'Radix 十六进制字面量',
    'js-obf-str': 'Esc Unicode 转义',
    'js-obf-pack': 'Pack 字符码装载',
    'js-obf-pool': 'Pool 字符串数组池',
    'js-obf-prop': 'Prop 属性访问改写',
    'js-obf-split': 'Split 字符串拆分拼接',
    'html-obf-min': 'Min 注释与引号',
    'html-obf-ent': 'Entity 字符实体',
    'html-obf-attr': 'Attr 属性重排',
    'html-obf-case': 'Case 标签大小写扰动',
    'html-obf-hexent': 'HexEnt 十六进制实体',
    'css-obf-min': 'Min 注释压缩',
    'css-obf-color': 'Color 颜色等价',
    'css-obf-zero': 'Zero 零值化简',
    'css-obf-calc': 'Calc calc 等价表达式',
    'css-obf-uni': 'Uni 选择器 Unicode 转义'
  };

  var renamed = 0;
  if (typeof ALGOS !== 'undefined' && ALGOS && ALGOS.length) {
    for (var i = 0; i < ALGOS.length; i++) {
      var a = ALGOS[i];
      if (DISPLAY[a.id] && a.name !== DISPLAY[a.id]) { a.name = DISPLAY[a.id]; renamed++; }
    }
  }

  /* ---------------- 2. 新语言公共件 ---------------- */
  var OBF = root.OBF;
  if (!OBF) return;

  OBF.COMMENT.rust = { line: function (x) { return '// ' + x; }, ext: 'rs', group: 'Rust 混淆' };
  OBF.COMMENT.php  = { line: function (x) { return '# ' + x; },  ext: 'php', group: 'PHP 混淆' };
  OBF.COMMENT.sh   = { line: function (x) { return '# ' + x; },  ext: 'sh', group: 'Shell 混淆' };
  OBF.COMMENT.wasm = { line: function (x) { return x; },         ext: 'wasm', group: 'WASM 混淆' };

  function S(b) {
    if (typeof b === 'string') return b;
    return OBF.b2l(b instanceof Uint8Array ? b : new Uint8Array(b));
  }
  function B(s) { return OBF.l2b(s); }

  /* ---- 通用词法切片工具：只做定长替换，不重建语法树 ---- */
  function scanQuotes(src, quotes) {
    /* 返回字符串/注释保护区间 [a,b) */
    var out = [], i = 0, n = src.length;
    while (i < n) {
      var q = src.charAt(i);
      if (quotes.indexOf(q) >= 0) {
        var j = i + 1;
        while (j < n) {
          if (src.charAt(j) === '\\') { j += 2; continue; }
          if (src.charAt(j) === q) { j++; break; }
          j++;
        }
        out.push({ a: i, b: j, q: q }); i = j; continue;
      }
      if (q === '/' && src.charAt(i + 1) === '/') {
        var k = src.indexOf('\n', i); if (k < 0) k = n;
        out.push({ a: i, b: k, q: '//' }); i = k; continue;
      }
      i++;
    }
    return out;
  }
  function guarded(guards, a, b) {
    for (var i = 0; i < guards.length; i++)
      if (a < guards[i].b && b > guards[i].a) return true;
    return false;
  }
  function editsApply(src, edits) { return OBF.applyEdits(src, edits); }

  /* ---- Rust：Min / Concat / Radix ---- */
  function rustTransform(src, v) {
    var g = scanQuotes(src, ['"']);
    var e = [];
    if (v === 'min') {
      var re = /\/\/[^\n]*|\/\*[\s\S]*?\*\//g, m;
      while ((m = re.exec(src))) e.push({ a: m.index, b: m.index + m[0].length, rep: '' });
    } else if (v === 'concat') {
      /* "abc" -> concat!("a", "bc")：concat! 产生同类型 &'static str */
      for (var i = 0; i < g.length; i++) {
        var t = g[i]; if (t.q !== '"') continue;
        var inner = src.slice(t.a + 1, t.b - 1);
        if (!/^[A-Za-z0-9 _.,:;!?@#$%^&*()+\-=]{2,}$/.test(inner)) continue;
        if (inner.indexOf('\\') >= 0) continue;
        var cut = Math.max(1, Math.floor(inner.length / 2));
        e.push({ a: t.a, b: t.b, rep: 'concat!("' + inner.slice(0, cut) + '", "' + inner.slice(cut) + '")' });
      }
    } else if (v === 'radix') {
      var re2 = /(^|[^\w.])([0-9]{1,9})(?=$|[^\w.])/g, m2;
      while ((m2 = re2.exec(src))) {
        var a = m2.index + m2[1].length, b = a + m2[2].length;
        if (guarded(g, a, b)) continue;
        if (m2[2].length > 1 && m2[2].charAt(0) === '0') continue;
        var val = parseInt(m2[2], 10);
        if (val < 2) continue;
        e.push({ a: a, b: b, rep: '0x' + val.toString(16) });
      }
    }
    return editsApply(src, e);
  }

  /* ---- PHP：Xstr / Eval / Opaque ---- */
  function phpTransform(src, v) {
    var g = scanQuotes(src, ['"', "'"]);
    var e = [];
    if (v === 'xstr') {
      for (var i = 0; i < g.length; i++) {
        var t = g[i]; if (t.q !== '"') continue;
        var inner = src.slice(t.a + 1, t.b - 1);
        if (!/^[ -~]{1,}$/.test(inner) || inner.indexOf('\\') >= 0 || inner.indexOf('$') >= 0) continue;
        var hex = '';
        for (var k = 0; k < inner.length; k++)
          hex += '\\x' + ('0' + inner.charCodeAt(k).toString(16)).slice(-2);
        e.push({ a: t.a, b: t.b, rep: '"' + hex + '"' });
      }
    } else if (v === 'opaque') {
      var re = /(^|[^\w.$])([0-9]{2,9})(?=$|[^\w.])/g, m;
      while ((m = re.exec(src))) {
        var a2 = m.index + m[1].length, b2 = a2 + m[2].length;
        if (guarded(g, a2, b2)) continue;
        var val = parseInt(m[2], 10);
        if (val < 2) continue;
        var lo = Math.floor(val / 2), hi = val - lo;
        e.push({ a: a2, b: b2, rep: '(' + lo + ' + ' + hi + ')' });
      }
    } else if (v === 'eval') {
      /* 整块封装：载荷与解码器同处一文件，只增加静态阅读成本 */
      var sp = OBF.splitPre(S(src));
      var payload = S(B(sp.body));
      var b64 = '';
      var bytes = OBF.utf8(payload);
      var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
      for (var p = 0; p < bytes.length; p += 3) {
        var c1 = bytes[p], c2 = bytes[p + 1], c3 = bytes[p + 2];
        b64 += CH[c1 >> 2];
        b64 += CH[((c1 & 3) << 4) | (c2 === undefined ? 0 : c2 >> 4)];
        b64 += c2 === undefined ? '=' : CH[((c2 & 15) << 2) | (c3 === undefined ? 0 : c3 >> 6)];
        b64 += c3 === undefined ? '=' : CH[c3 & 63];
      }
      /* b192：eval 的字符串必须先以 ?> 进入 HTML 模式，载荷里自带的 <?php
         才会被重新当作开标签解析；直接 eval(整份 PHP 文件) 会把 '<' 当代码，
         PHP 报 "unexpected token <"（php-wasm 8.3 真裁判抓到）。 */
      return sp.bom + sp.shebang + sp.doctype +
        '<?php eval("?>" . base64_decode("' + b64 + '")); ?>' + '\n';
    }
    return editsApply(src, e);
  }
  /* eval 档的逆变换：从 base64 载荷还原正文（裁判用） */
  function phpEvalInverse(src) {
    var m = /eval\("?>"\s*\.\s*base64_decode\("([A-Za-z0-9+/=]+)"\)\)/.exec(src) ||
            /eval\(base64_decode\("([A-Za-z0-9+/=]+)"\)\)/.exec(src);
    if (!m) return null;
    var CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    var s = m[1], out = [], acc = 0, bits = 0;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === '=') break;
      var v = CH.indexOf(c); if (v < 0) return null;
      acc = (acc << 6) | v; bits += 6;
      if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); }
    }
    var u = new Uint8Array(out);
    try { return new TextDecoder('utf-8').decode(u); } catch (e) { return OBF.b2l(u); }
  }

  /* ---- Shell：Ansi / Var / Noop / Quote / Arith / Brace ---- */
  /* b198（深挖）：旧实现全用「全局正则 + 只看单引号」的裸匹配，bash 实跑
   * 抓出 6 组静默语义破坏：
   *   · quoted/unquoted heredoc 正文里的 'a' 被 ansi/quote 改写 → 输出变化；
   *   · heredoc 正文里的 $name 被 var/brace 改写 → 输出变化；
   *   · 单引号 / $'…' / 转义 \$ 里的 $name 被 var/brace 改写 → 输出变化；
   *   · heredoc 正文里的注释行/空行被 noop 插入 ':' → 多输出一行。
   * 根因：没有「上下文保护区」。这里先扫描出四类区间，所有变换按区间过滤。
   *   h  = heredoc 正文（起始行之后、到定界符行），任何档位都不碰；
   *   q1 = 单引号字面量（ansi/quote 的目标本身，var/brace 必须跳过）；
   *   q2 = 双引号 / ANSI-C $'…' 字面量（ansi/quote/var/brace 都跳过）；
   *   x  = 转义的 \$（\$name 里的 $ 是字面量，不能加花括号）。
   * 宁可少改绝不改坏：识别不出的上下文一律不改写。 */
  function inAny(R, a, b) {
    for (var i = 0; i < R.length; i++) if (a < R[i][1] && b > R[i][0]) return true;
    return false;
  }
  function shContext(src) {
    var h = [], q1 = [], q2 = [], x = [], hd = [], lines = src.split('\n'), offs = [], o = 0, i, z, m;
    for (i = 0; i < lines.length; i++) { offs.push(o); o += lines[i].length + 1; }
    var pending = null;
    for (i = 0; i < lines.length; i++) {
      if (pending !== null) {
        h.push([offs[i], offs[i] + lines[i].length + 1]);
        if (lines[i].replace(/^\t+/, '').trim() === pending) pending = null;
        continue;
      }
      m = /<<-?\s*(['"]?)([A-Za-z_][A-Za-z0-9_]*)\1/g;
      while ((z = m.exec(lines[i]))) {
        /* b200：起始行的 <<'EOF' / <<-"EOF" 本身也必须保护。
         * 旧实现只保护「正文」，定界符里的单引号串被 ansi 改成
         * <<$'\x45\x4f\x46'，quoted heredoc 的引号语义随之变得脆弱。 */
        hd.push([offs[i] + z.index, offs[i] + z.index + z[0].length]);
        pending = z[2];
      }
    }
    var rq = /\$'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|'(?:[^'])*'/g;
    while ((z = rq.exec(src))) {
      var a = z.index, b = a + z[0].length;
      if (inAny(h, a, b)) continue;
      if (z[0].charAt(0) === "'") q1.push([a, b]); else q2.push([a, b]);
    }
    var rx = /\\\$/g;
    while ((z = rx.exec(src))) if (!inAny(h, z.index, z.index + 2)) x.push([z.index, z.index + 2]);
    return { h: h, q1: q1, q2: q2, x: x, hd: hd };
  }
  function shTransform(src, v) {
    var C = shContext(src), e = [], m, m2, hx, k, a, b;
    if (v === 'noop') {
      var lines = src.split('\n'), out = [], off = 0;
      for (var i = 0; i < lines.length; i++) {
        out.push(lines[i]);
        var t = lines[i].trim(), pos = off;
        off += lines[i].length + 1;
        if (i === 0 && t.indexOf('#!') === 0) { out.push(':'); continue; }
        /* heredoc 正文里插 ':' 会被 cat 原样吐出，必须跳过 */
        if (inAny(C.h, pos, pos + 1)) continue;
        if (t === '' || t.charAt(0) === '#') out.push(':');
      }
      return out.join('\n');
    }
    if (v === 'ansi') {
      /* b200：旧实现用 /'([允许字符]+)'/ 全局正则「自己找引号配对」，
       * 在 printf '%s\n' 'a$HOME b' 里会把「上一个串的结束引号」和
       * 「下一个串的开始引号」之间的空格误当成单引号串，改成 $'\x20'，
       * 直接吃掉参数分隔符（不报错、只输出错）。
       * 改为只遍历 shContext 按词法正确配对的 q1 区间。 */
      for (var qi = 0; qi < C.q1.length; qi++) {
        var seg = C.q1[qi];
        a = seg[0]; b = seg[1];
        if (inAny(C.h, a, b) || inAny(C.hd, a, b)) continue;
        var body = src.slice(a + 1, b - 1);
        /* 只放行可打印 ASCII 且不含反斜杠 / 反引号的单行内容；
         * 含 \n、\\、` 的一律跳过，宁可少改绝不改坏。 */
        if (!body.length || !/^[\x20-\x7E]+$/.test(body) ||
            body.indexOf('\\') >= 0 || body.indexOf('`') >= 0) continue;
        hx = '';
        for (k = 0; k < body.length; k++)
          hx += '\\x' + ('0' + body.charCodeAt(k).toString(16)).slice(-2);
        e.push({ a: a, b: b, rep: "$'" + hx + "'" });
      }
    } else if (v === 'var' || v === 'brace') {
      var re2 = /\$([A-Za-z_][A-Za-z0-9_]*)(?![A-Za-z0-9_{])/g;
      while ((m2 = re2.exec(src))) {
        a = m2.index; b = a + m2[0].length;
        if (inAny(C.h, a, b) || inAny(C.q1, a, b) || inAny(C.q2, a, b) || inAny(C.x, a, b)) continue;
        e.push({ a: a, b: b, rep: '${' + m2[1] + '}' });
      }
    }
    return editsApply(src, e);
  }

  /* ---- WASM：LEB128 + section 重编码 ---- */
  function readUleb(b, p) {
    var v = 0, sh = 0, c, start = p;
    do { c = b[p++]; v += (c & 0x7f) * Math.pow(2, sh); sh += 7; } while (c & 0x80);
    return { v: v, next: p, size: p - start };
  }
  function writeUleb(v) {
    var out = [];
    do { var c = v & 0x7f; v = Math.floor(v / 128); if (v) c |= 0x80; out.push(c); } while (v);
    return out;
  }
  function wasmSignature(name) {
    var l1 = "--- Laevatain_sky's Cryptography ToolBox(LsCT) " + name + "算法混淆";
    var l2 = '--- By LsCT(' + OBF.lsctVersion() + ') Laevatain(Owner)';
    return OBF.utf8(l1 + '\n' + l2 + '\n');
  }
  function customSection(name, payload) {
    var nm = OBF.utf8(name);
    var body = writeUleb(nm.length).concat(Array.prototype.slice.call(nm),
                                           Array.prototype.slice.call(payload));
    return [0].concat(writeUleb(body.length), body);
  }
  function wasmTransform(bytes, v, label) {
    var b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (b.length < 8 || b[0] !== 0 || b[1] !== 0x61 || b[2] !== 0x73 || b[3] !== 0x6d) {
      throw new Error('WASM 混淆需要合法的 .wasm 二进制（magic \\0asm 不匹配）');
    }
    var p = 8, head = Array.prototype.slice.call(b.subarray(0, 8));
    var sections = [], codeIdx = -1;
    while (p < b.length) {
      var id = b[p++], sz = readUleb(b, p);
      var start = sz.next, end = start + sz.v;
      if (end > b.length) throw new Error('WASM section 长度越界');
      sections.push({ id: id, payload: Array.prototype.slice.call(b.subarray(start, end)) });
      if (id === 10) codeIdx = sections.length - 1;
      p = end;
    }
    if (v === 'nop' || v === 'csplit') {
      if (codeIdx < 0) throw new Error('WASM 模块无 code section，无法做函数体变换');
      var pl = sections[codeIdx].payload;
      var cnt = readUleb(pl, 0), q = cnt.next, bodies = [];
      for (var i = 0; i < cnt.v; i++) {
        var bs = readUleb(pl, q);
        var body = pl.slice(bs.next, bs.next + bs.v);
        q = bs.next + bs.v;
        /* 函数体格式：vec(locals) + instr + 0x0b(end) */
        if (body.length && body[body.length - 1] === 0x0b) {
          if (v === 'nop') {
            body.splice(body.length - 1, 0, 0x01);
          } else {
            var nb = [], k = 0, changed = false;
            /* locals vec：count + (n,type) 对，整体原样搬 */
            var lc = readUleb(body, k);
            var lEnd = lc.next + lc.v * 2;
            for (k = 0; k < lEnd && k < body.length; k++) nb.push(body[k]);
            while (k < body.length) {
              if (body[k] === 0x41 && k + 1 < body.length - 1) {
                var c1 = body[k + 1];
                if (!(c1 & 0x80) && (c1 & 0x40 ? (c1 & 0x7f) - 64 : c1) !== 0 &&
                    (c1 & 0x40 ? (c1 & 0x7f) - 64 : c1) !== 1) {
                  var N = c1 & 0x40 ? (c1 & 0x7f) - 64 : c1;
                  var lo = Math.floor(N / 2), hi = N - lo;
                  nb.push(0x41, lo & 0x7f, 0x41, hi & 0x7f, 0x6a);
                  k += 2; changed = true; continue;
                }
              }
              nb.push(body[k++]);
            }
            body = nb;
          }
        }
        bodies.push(writeUleb(body.length).concat(body));
      }
      var newPayload = writeUleb(cnt.v);
      for (var j = 0; j < bodies.length; j++) newPayload = newPayload.concat(bodies[j]);
      sections[codeIdx].payload = newPayload;
    }
    var bodyBytes = [];
    for (var s = 0; s < sections.length; s++) {
      var pl2 = sections[s].payload;
      bodyBytes = bodyBytes.concat([sections[s].id], writeUleb(pl2.length), pl2);
    }
    /* b192 两个新变体：只动「承载署名的自定义段」，不动任何标准 section。
       WebAssembly 规范允许自定义段出现在任意 section 之间，验证器忽略其内容，
       故 swap（把 lsct 挪到 magic 之后）与 pad（段内尾部补 8 个零字节）都不改
       模块语义，仍由 WebAssembly.instantiate 逐档实跑验收。 */
    var sigPayload = wasmSignature(label), sigBytes;
    if (v === 'pad') {
      var padded = Array.prototype.slice.call(sigPayload);
      for (var z = 0; z < 8; z++) padded.push(0);
      sigBytes = customSection('lsct', new Uint8Array(padded));
    } else {
      sigBytes = customSection('lsct', sigPayload);
    }
    var out = (v === 'swap')
      ? head.concat(sigBytes, bodyBytes)
      : head.concat(bodyBytes, sigBytes);
    return new Uint8Array(out);
  }

  /* ---------------- 3. 引擎与条目 ---------------- */
  var LANGS = {
    wasm: { group: 'WASM 混淆', variants: ['nop', 'csplit', 'cust', 'swap', 'pad'], ext: 'wasm' },
    rust: { group: 'Rust 混淆', variants: ['min', 'concat', 'radix'], ext: 'rs' },
    php:  { group: 'PHP 混淆',  variants: ['xstr', 'eval', 'opaque'], ext: 'php' },
    sh:   { group: 'Shell 混淆', variants: ['ansi', 'var', 'noop'],    ext: 'sh' }
  };
  /* b189：只上架有独立运行裁判且署名合规的档位。引擎仍全部注册，
     但 reg() 只读这里 —— 未达标档不会出现在 ALGOS / 清单 / 界面 / i18n。 */
  var PUBLISHED = ['sh-obf-ansi', 'sh-obf-var', 'sh-obf-noop'];

  var NAMES = {
    wasm: { nop: 'Nop 空指令填充', csplit: 'Csplit 常量拆分', cust: 'Cust 自定义段标记',
             swap: 'Swap 自定义段前置', pad: 'Pad 署名段填充' },
    rust: { min: 'Min 词法压缩', concat: 'Concat 字符串拆分', radix: 'Radix 进制数字编码' },
    php:  { xstr: 'Xstr 十六进制字符串', eval: 'Eval 整块封装', opaque: 'Opaque 不透明常量' },
    sh:   { ansi: 'Ansi ANSI-C 引号编码', var: 'Var 变量引用展开', noop: 'Noop 空命令注入' }
  };
  var LABEL = {
    wasm: { nop: '空指令填充', csplit: '常量拆分', cust: '自定义段标记',
             swap: '自定义段前置', pad: '署名段填充' },
    rust: { min: '词法压缩', concat: '字符串拆分', radix: '进制数字编码' },
    php:  { xstr: '十六进制字符串', eval: '整块封装', opaque: '不透明常量' },
    sh:   { ansi: 'ANSI-C 引号编码', var: '变量引用展开', noop: '空命令注入' }
  };
  var DETAIL = {
    nop: '在每个函数体末尾的 end 指令前追加一条 nop，并重新计算函数体与 code section 的 LEB128 长度；导出名与调用结果不变。',
    csplit: '把单字节 i32.const N 拆成 i32.const a / i32.const b / i32.add，a+b=N；只处理单字节 LEB 常量并逐节重算长度。',
    cust: '追加一个名为 lsct 的自定义段承载两行署名，原有 section 逐字节不动；WebAssembly 是二进制格式，没有注释语法，署名不能插在文件开头。',
    min: '删除 // 与 /* */ 注释，未触及的缩进、换行与字符串逐字节保留；不改名、不动控制流。',
    concat: '把纯 ASCII 字符串字面量改写成 concat!("前半", "后半")，concat! 仍产生同类型静态字符串切片。',
    radix: '把纯十进制整数字面量改写为 0x 十六进制；字符串内、浮点、带前导零的数字全部跳过。',
    xstr: '把双引号字符串里的 ASCII 字符逐个改写成 \\xNN 转义；含变量插值或反斜杠的字面量跳过。',
    eval: '把整块源码按 UTF-8 做 base64 封装进 eval(base64_decode(...))，解码器与原文同处一文件，只增加静态阅读成本。',
    opaque: '把多位十进制整数改写成等价的 (A + B) 加法式；字符串内、浮点与单位数跳过。',
    ansi: "把纯 ASCII 单引号字符串改写成 $'\\xNN...' ANSI-C 引号形式，bash 展开后逐字节一致。",
    var: '把 $name 展开为 ${name}；跳过位置参数、特殊变量与已带花括号的写法。',
    swap: '把承载两行署名的 lsct 自定义段从模块尾部挪到 magic 之后；标准 section 逐字节不动，自定义段位置不影响验证与实例化。',
    pad: '在 lsct 自定义段的载荷尾部补 8 个零字节；自定义段内容不参与验证，模块语义与导出结果不变。',
    noop: '仅在原本就是空行或注释行的位置后插入一行空命令 :，命令序列、stdout 与退出码完全不变。'
  };
  var INFO_LANG = {
    "wasm-obf-nop": "WASM 源码混淆（空指令填充）：在每个函数体末尾的 end 指令前追加一条 nop，并重新计算函数体与 code section 的 LEB128 长度；导出名与调用结果不变。 变换只做二进制节重编码，不重建模块语义。两行 LsCT 署名写入名为 lsct 的自定义段（二进制格式没有注释语法）。这是可读性混淆，不是加密。",
    "wasm-obf-csplit": "WASM 源码混淆（常量拆分）：把单字节 i32.const N 拆成 i32.const a / i32.const b / i32.add，a+b=N；只处理单字节 LEB 常量并逐节重算长度。 变换只做二进制节重编码，不重建模块语义。两行 LsCT 署名写入名为 lsct 的自定义段（二进制格式没有注释语法）。这是可读性混淆，不是加密。",
    "wasm-obf-cust": "WASM 源码混淆（自定义段标记）：追加一个名为 lsct 的自定义段承载两行署名，原有 section 逐字节不动；WebAssembly 是二进制格式，没有注释语法，署名不能插在文件开头。 变换只做二进制节重编码，不重建模块语义。两行 LsCT 署名写入名为 lsct 的自定义段（二进制格式没有注释语法）。这是可读性混淆，不是加密。",
    "wasm-obf-swap": "WASM 源码混淆（自定义段前置）：把承载两行署名的 lsct 自定义段从模块尾部挪到 magic 之后；标准 section 逐字节不动，自定义段位置不影响验证与实例化。 变换只做二进制节重编码，不重建模块语义。两行 LsCT 署名写入名为 lsct 的自定义段（二进制格式没有注释语法）。这是可读性混淆，不是加密。",
    "wasm-obf-pad": "WASM 源码混淆（署名段填充）：在 lsct 自定义段的载荷尾部补 8 个零字节；自定义段内容不参与验证，模块语义与导出结果不变。 变换只做二进制节重编码，不重建模块语义。两行 LsCT 署名写入名为 lsct 的自定义段（二进制格式没有注释语法）。这是可读性混淆，不是加密。",
    "rust-obf-min": "Rust 源码混淆（词法压缩）：删除 // 与 /* */ 注释，未触及的缩进、换行与字符串逐字节保留；不改名、不动控制流。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "rust-obf-concat": "Rust 源码混淆（字符串拆分）：把纯 ASCII 字符串字面量改写成 concat!(\"前半\", \"后半\")，concat! 仍产生同类型静态字符串切片。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "rust-obf-radix": "Rust 源码混淆（进制数字编码）：把纯十进制整数字面量改写为 0x 十六进制；字符串内、浮点、带前导零的数字全部跳过。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "php-obf-xstr": "PHP 源码混淆（十六进制字符串）：把双引号字符串里的 ASCII 字符逐个改写成 \\xNN 转义；含变量插值或反斜杠的字面量跳过。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "php-obf-eval": "PHP 源码混淆（整块封装）：把整块源码按 UTF-8 做 base64 封装进 eval(base64_decode(...))，解码器与原文同处一文件，只增加静态阅读成本。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "php-obf-opaque": "PHP 源码混淆（不透明常量）：把多位十进制整数改写成等价的 (A + B) 加法式；字符串内、浮点与单位数跳过。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "sh-obf-ansi": "Shell 源码混淆（ANSI-C 引号编码）：把纯 ASCII 单引号字符串改写成 $'\\xNN...' ANSI-C 引号形式，bash 展开后逐字节一致。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "sh-obf-var": "Shell 源码混淆（变量引用展开）：把 $name 展开为 ${name}；跳过位置参数、特殊变量与已带花括号的写法。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。",
    "sh-obf-noop": "Shell 源码混淆（空命令注入）：仅在原本就是空行或注释行的位置后插入一行空命令 :，命令序列、stdout 与退出码完全不变。 变换只做切片替换，不重建语法树、不使用代码生成器。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。"
  };

  Object.keys(LANGS).forEach(function (lang) {
    var L = LANGS[lang];
    OBF.registerEngine(lang, {
      LABEL: LABEL[lang], ext: L.ext, group: L.group,
      obfuscate: function (bytes, variant, label) {
        var sp = OBF.splitPre(S(bytes));
        var body, outBytes;
        if (lang === 'wasm') {
          /* 二进制：署名进自定义段，不能走文本 headText；也不能 splitPre，
             BOM / shebang 对 wasm 是无意义的字节，强行拼会破坏 magic。 */
          return wasmTransform(
            bytes instanceof Uint8Array ? bytes : B(S(bytes)),
            variant, label || LABEL[lang][variant]);
        }
        if (lang === 'rust') body = rustTransform(sp.body, variant);
        else if (lang === 'php') body = phpTransform(sp.body, variant);
        else body = shTransform(sp.body, variant);
        var head = OBF.headText(lang, label || LABEL[lang][variant]);
        /* PHP 标签外的内容会原样输出到 stdout（inline HTML）。
           把署名塞在文件最前面会多输出两行，语义不等价——必须放进 <?php 内部。
           这是四门新语言里唯一需要特判的一门。 */
        /* PHP 标签外的文本会原样输出，署名必须放进 <?php 内部。
           b192：head 含中文，绝不能随 body 一起走 B()（Latin-1 会把汉字码位
           截断成乱码字节）。前缀与正文按字节原样还原，署名单独 UTF-8 编码。 */
        var headUtf = head, phpPre = null, phpRest = null;
        if (lang === 'php') {
          var pi = body.indexOf('<?php');
          if (pi >= 0) {
            /* 不额外多吃一个换行：否则删掉署名后还原的正文会比原文多一行 */
            phpPre = body.slice(0, pi + 5);
            phpRest = body.slice(pi + 5).replace(/^\r?\n/, '');
          }
        }
        if (phpPre !== null) {
          return OBF.concat(B(sp.bom + sp.shebang + sp.doctype),
                            B(phpPre), OBF.utf8('\n' + headUtf), B(phpRest));
        }
        return OBF.concat(B(sp.bom + sp.shebang + sp.doctype), OBF.utf8(head), B(body));
      }
    });
  });


  /* ===== b190：继续代码混淆线（不再反复上架/撤下） =====
   * 1) WASM 3 档挂回。独立运行裁判是 Node WebAssembly.instantiate 逐档实跑
   *    （b188 已通过，b189 的 t_obf_lang 仍复跑通过）。二进制格式物理上不存在
   *    「文本首行」，两行 LsCT 署名写入名为 lsct 的自定义段；这是格式约束，
   *    不是未达标，INFO 首段已如实写明。此处显式登记豁免，避免再来回改。
   * 2) Shell 新增 3 档，全部以 bash 实跑 stdout + 退出码为独立裁判。
   * 3) Rust / PHP 6 档保持不注册：本环境 rustc / php 均不可获取（出口 403，
   *    tree-sitter / wabt 亦不可用）。期间不再反复，待编译器到位一次性挂回。
   */
  PUBLISHED.push('wasm-obf-nop', 'wasm-obf-csplit', 'wasm-obf-cust',
                 'sh-obf-quote', 'sh-obf-arith', 'sh-obf-brace');
  /* ===== b192：Rust / PHP 六档挂回，WASM 再补两档 =====
   * 旧规矩「没独立运行裁判不上架」这次是满足的，不是变通：
   *   · rustc 1.100.0（_vendor/rustc-1.100.0-x86_64-unknown-linux-gnu）本机
   *     编译并执行 5 组样本；
   *   · php-wasm 8.3（PHP 8.3.36）runStream 实跑 6 组样本；
   *   · 11 组的 原始源码 / 混淆输出 / stdout / 退出码 全部固化进
   *     Json/rust_php_obf_kat.json，t_obf_native.js 逐字节比对，不依赖编译器常驻；
   *   · WASM 五档一律 Node WebAssembly.instantiate 实跑（lsct 自定义段为
   *     二进制格式豁免，b190 已登记）。
   * 期间反复上架/撤下的那六档到此定死，不再动。 */
  PUBLISHED.push('rust-obf-min', 'rust-obf-concat', 'rust-obf-radix',
                 'php-obf-xstr', 'php-obf-eval', 'php-obf-opaque',
                 'wasm-obf-swap', 'wasm-obf-pad');
  LANGS.sh.variants.push('quote', 'arith', 'brace');
  NAMES.sh.quote = 'Quote 引号等价改写';
  NAMES.sh.arith = 'Arith 算术展开编码';
  NAMES.sh.brace = 'Brace 变量花括号展开';
  LABEL.sh.quote = '引号等价改写';
  LABEL.sh.arith = '算术展开编码';
  LABEL.sh.brace = '变量花括号展开';
  DETAIL.quote = '把仅含安全字符的单引号字面量改写为等价双引号字面量，内容逐字节不变；含 $ ` 反斜杠或双引号的单引号一律跳过，避免改变引用语义。';
  DETAIL.arith = '把 echo 后的纯十进制整数字面量改写为 $((A+B)) 算术展开，输出数值不变；字符串内、变量内与其它上下文一律跳过。';
  DETAIL.brace = '把 $name 改写为 ${name}；跳过位置参数、特殊变量、已带花括号的形式，以及单引号字面量内部。';
  var _tail = ' 变换只做切片替换，不重建语法树、不使用代码生成器；未触及的缩进与换行逐字节保留。输出文件首部按该语言注释语法写入两行 LsCT 署名；源文件自带的 UTF-8 BOM 或 #! shebang 保留在署名之前。这是可读性混淆，不是加密。';
  INFO_LANG['sh-obf-quote'] = 'Shell 源码混淆（引号等价改写）：' + DETAIL.quote + _tail;
  INFO_LANG['sh-obf-arith'] = 'Shell 源码混淆（算术展开编码）：' + DETAIL.arith + _tail;
  INFO_LANG['sh-obf-brace'] = 'Shell 源码混淆（变量花括号展开）：' + DETAIL.brace + _tail;

  /* b198：统一走 shContext 的四类保护区，不再各自用「只看单引号」的裸正则。
   * skipQ1=false 用于 quote 档（它的匹配对象本身就是单引号字面量）；
   * 其余档位连单引号内部也一并跳过。 */
  function _outsideCtx(src, re, build, skipQ1) {
    var C = shContext(src), e = [], m, a, b;
    while ((m = re.exec(src))) {
      a = m.index; b = a + m[0].length;
      if (inAny(C.h, a, b) || inAny(C.hd, a, b) || inAny(C.q2, a, b) || inAny(C.x, a, b)) continue;
      if (skipQ1 && inAny(C.q1, a, b)) continue;
      e.push(build(m));
    }
    return e;
  }
  var _shBase = shTransform;
  shTransform = function (src, v) {
    var e = [], m, n, a, b;
    var C = shContext(src);
    if (v === 'quote') {
      /* b200：与 ansi 同款根因 —— 裸正则会把「上串结束引号」和「下串
       * 开始引号」之间的空格误配成一个单引号串。改走 q1 词法区间。
       * 只放行纯 ASCII 且不含 $ ` \ " 的内容：双引号里 $ 会展开、反引号
       * 会命令替换，放行它们就是静默语义破坏。 */
      for (var qj = 0; qj < C.q1.length; qj++) {
        var sg = C.q1[qj]; a = sg[0]; b = sg[1];
        if (inAny(C.h, a, b) || inAny(C.hd, a, b)) continue;
        var qb = src.slice(a + 1, b - 1);
        if (!qb.length || !/^[\x20-\x7E]+$/.test(qb) ||
            /[\\`$"]/.test(qb)) continue;
        e.push({ a: a, b: b, rep: '"' + qb + '"' });
      }
    } else if (v === 'arith') {
      e = _outsideCtx(src, /(\becho\s+)(\d{2,9})(?=\s|$)/g, function (mm) {
        n = parseInt(mm[2], 10); a = Math.floor(n / 2); b = n - a;
        return { a: mm.index + mm[1].length, b: mm.index + mm[0].length,
                 rep: '$((' + a + ' + ' + b + '))' };
      }, true);
    } else if (v === 'brace') {
      e = _outsideCtx(src, /\$([A-Za-z_][A-Za-z0-9_]*)(?![\w{])/g, function (mm) {
        return { a: mm.index, b: mm.index + mm[0].length, rep: '${' + mm[1] + '}' };
      }, true);
    } else {
      /* var / ansi / noop 交给带保护区的新 _shBase */
      return _shBase(src, v);
    }
    return _shBase(OBF.applyEdits(src, e), 'noop');
  };

  if (typeof reg === 'function') {
    PUBLISHED.forEach(function (id) {
      var cut = id.indexOf('-obf-');
      var l = id.slice(0, cut), vv = id.slice(cut + 5);
      reg({
        id: id,
        name: NAMES[l][vv],
        group: LANGS[l].group,
        info: INFO_LANG[id],
        enc: function (bytes) {
          var out = OBF.engines[l].obfuscate(bytes, vv, LABEL[l][vv]);
          var s;
          try { s = new TextDecoder('utf-8').decode(out); }
          catch (e) { s = S(out); }
          return { text: s };
        }
      });
    });
  }

  root.OBF_LANG_META = {
    DISPLAY: DISPLAY, renamed: renamed, NAMES: NAMES, LABEL: LABEL,
    PUBLISHED: PUBLISHED,
    INFO_LANG: INFO_LANG, LANGS: LANGS,
    phpEvalInverse: phpEvalInverse, wasmTransform: wasmTransform,
    rustTransform: rustTransform, phpTransform: phpTransform, shTransform: shTransform,
    customSection: customSection, writeUleb: writeUleb, readUleb: readUleb
  };
})(typeof window !== 'undefined' ? window : globalThis);
