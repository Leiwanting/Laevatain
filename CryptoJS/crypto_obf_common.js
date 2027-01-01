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
    var out = [], CH = 8192, i;
    for (i = 0; i < b.length; i += CH) {
      out.push(String.fromCharCode.apply(null, b.subarray(i, Math.min(i + CH, b.length))));
    }
    return out.join('');
  }
  function l2b(s) {
    var a = new Uint8Array(s.length), i;
    for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 255;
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

  
  var COMMENT = {
    lua:  { line: function (x) { return x; }, ext: 'lua',  group: 'Lua 混淆' },
    py:   { line: function (x) { return '# ' + x; }, ext: 'py', group: 'Python 混淆' },
    cpp:  { line: function (x) { return '// ' + x; }, ext: 'cpp', group: 'C++ 混淆' },
    java: { line: function (x) { return '// ' + x; }, ext: 'java', group: 'Java 混淆' },
    js:   { line: function (x) { return '// ' + x; }, ext: 'js', group: 'JS 混淆' },
    css:  { line: function (x) { return '/* ' + x + ' */'; }, ext: 'css', group: 'CSS 混淆' },
    html: { line: function (x) { return '<!-- ' + x + ' -->'; }, ext: 'html', group: 'HTML 混淆' },
    

    perl: { line: function (x) { return '# ' + x; }, ext: 'pl',  group: 'Perl 混淆' },
    tcl:  { line: function (x) { return '# ' + x; }, ext: 'tcl', group: 'Tcl 混淆' },
    awk:  { line: function (x) { return '# ' + x; }, ext: 'awk', group: 'Awk 混淆' },
    sql:  { line: function (x) { return '-- ' + x; }, ext: 'sql', group: 'SQL 混淆' },
    

    make: { line: function (x) { return '# ' + x; }, ext: 'mk',  group: 'Makefile 混淆' },
    jq:   { line: function (x) { return '# ' + x; }, ext: 'jq',  group: 'jq 混淆' },
    sed:  { line: function (x) { return '# ' + x; }, ext: 'sed', group: 'sed 混淆' }
  };

  function lsctVersion() {
    var V = root.APP_VERSION || (root.window && root.window.APP_VERSION);
    /* Fallback must not pin an expired build number. */
    return V ? ('Version' + V.core + ' ' + V.build) : 'Version LsCT (build unknown)';
  }
  function headText(lang, label) {
    var c = COMMENT[lang] || COMMENT.js;
    var l1 = "--- Laevatain_sky's Cryptography ToolBox(LsCT) " + String(label || '') + "算法混淆";
    var l2 = '--- By LsCT(' + lsctVersion() + ') Laevatain(Owner)';
    return c.line(l1) + '\n' + c.line(l2) + '\n';
  }

  function splitPre(s) {
    var bom = '', shebang = '', doctype = '';
    if (s.charCodeAt(0) === 0xEF && s.charCodeAt(1) === 0xBB && s.charCodeAt(2) === 0xBF) {
      bom = s.slice(0, 3); s = s.slice(3);
    }
    if (s.slice(0, 2) === '#!') {
      var nl = s.indexOf('\n');
      if (nl < 0) { shebang = s; s = ''; }
      else { shebang = s.slice(0, nl + 1); s = s.slice(nl + 1); }
    }
    var m = /^[ \t\r\n]*<!doctype[^>]*>/i.exec(s);
    if (m) { doctype = m[0]; s = s.slice(m[0].length); }
    return { bom: bom, shebang: shebang, doctype: doctype, body: s };
  }

  function compose(sp, head, body) {
    return sp.bom + sp.shebang + sp.doctype + head + body;
  }

  function applyEdits(src, edits) {
    

    edits.sort(function (a, b) { return b.a - a.a; });
    var last = Infinity, i, e;
    for (i = 0; i < edits.length; i++) {
      e = edits[i];
      if (e.b <= e.a && e.rep === '') continue;
      if (e.a < 0 || e.b > src.length || e.b > last) continue;
      src = src.slice(0, e.a) + e.rep + src.slice(e.b);
      last = e.a;
    }
    return src;
  }

  var OBF = {
    b2l: b2l, l2b: l2b, utf8: utf8, concat: concat,
    COMMENT: COMMENT, headText: headText, lsctVersion: lsctVersion, splitPre: splitPre,
    compose: compose, applyEdits: applyEdits,
    engines: {},
    registerEngine: function (lang, eng) {
      if (!lang || !eng || typeof eng.obfuscate !== 'function') return false;
      var c = COMMENT[lang] || {};
      eng.ext = eng.ext || c.ext || 'txt';
      eng.group = eng.group || c.group || ('代码混淆');
      eng.LABEL = eng.LABEL || {};
      this.engines[lang] = eng;
      return true;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = OBF;
  root.OBF = OBF;
})(typeof window !== 'undefined' ? window : globalThis);
