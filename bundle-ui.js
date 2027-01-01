/* bundle-ui.js —— 自动生成，请勿手工编辑
 * SPDX-License-Identifier: AGPL-3.0-only
 * 由 _build_bundle.js 按 index.html 的加载顺序拼接，共 6 个源文件：
 *   UI/algo_picker.js
 *   UI/ui_splash.js
 *   UI/ui_toast.js
 *   UI/ui_sidebar.js
 *   UI/ui_tooltip.js
 *   UI/ui_lua_obf.js
 * 改了其中任一源文件后必须重新运行：node _build_bundle.js && node _sync_html_bundle.js
 */

/* ===== 源文件：UI/algo_picker.js ===== */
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

var ALGO_CATS = [
  {
    id: 'c-enc', name: '编码与古典密码', en: 'Encoding & Classical',
    subs: [
      

      { id: 'c-enc-1', name: '编码', en: 'Encoding', byGroup: ['编码'] },
      { id: 'c-enc-2', name: '古典密码', en: 'Classical', byGroup: ['古典密码'] },
      

      { id: 'c-enc-3', name: '其他', en: 'Other', ids: [] }
    ]
  },
  { id: 'c-hash',  name: '单向哈希与 KDF',     en: 'Hash & KDF',
    byGroup: ['单向哈希', '密钥派生'] },
  { id: 'c-sym',   name: '对称加密',           en: 'Symmetric',               byGroup: ['对称加密'] },
  { id: 'c-aead',  name: '认证加密（AEAD）',    en: 'Authenticated (AEAD)',    byGroup: ['认证加密'] },
  { id: 'c-asym',  name: '非对称与密钥协商',   en: 'Asymmetric & Key Exchange',
    byGroup: ['非对称加密', '数字签名'] },
  { id: 'c-ec',    name: '椭圆曲线与高级代数', en: 'Elliptic Curves & Advanced Math',
    byGroup: ['椭圆曲线与高级代数'] },
  

  { id: 'c-pqc',   name: '后量子密码',         en: 'Post-Quantum (PQC)',
    byGroup: ['后量子密码', '后量子'] },
  { id: 'c-mpc',   name: '分布式与门限密码',   en: 'Distributed & Threshold (MPC)',
    byGroup: ['分布式与门限密码'] },
  { id: 'c-util',  name: '校验和与工具',       en: 'Checksums & Tools',
    byGroup: ['校验和', '密钥工具'] },
  

  { id: 'c-obf',   name: '代码混淆',           en: 'Code Obfuscation',
    subs: [
      { id: 'c-obf-lua',  name: 'Lua 混淆',   en: 'Lua Obfuscation',   byGroup: ['Lua 混淆'] },
      { id: 'c-obf-cpp',  name: 'C++ 混淆',   en: 'C++ Obfuscation',   byGroup: ['C++ 混淆'] },
      { id: 'c-obf-py',   name: 'Python 混淆', en: 'Python Obfuscation', byGroup: ['Python 混淆'] },
      { id: 'c-obf-html', name: 'HTML 混淆',  en: 'HTML Obfuscation',  byGroup: ['HTML 混淆'] },
      { id: 'c-obf-css',  name: 'CSS 混淆',   en: 'CSS Obfuscation',   byGroup: ['CSS 混淆'] },
      { id: 'c-obf-js',   name: 'JS 混淆',    en: 'JS Obfuscation',    byGroup: ['JS 混淆'] },
      { id: 'c-obf-java', name: 'Java 混淆',  en: 'Java Obfuscation',  byGroup: ['Java 混淆'] },
      { id: 'c-obf-sh',   name: 'Shell 混淆', en: 'Shell Obfuscation', byGroup: ['Shell 混淆'] },
      { id: 'c-obf-wasm', name: 'WASM 混淆',  en: 'WASM Obfuscation',  byGroup: ['WASM 混淆'] },
      { id: 'c-obf-rust', name: 'Rust 混淆',  en: 'Rust Obfuscation',  byGroup: ['Rust 混淆'] },
      { id: 'c-obf-php',  name: 'PHP 混淆',   en: 'PHP Obfuscation',   byGroup: ['PHP 混淆'] },
      
      { id: 'c-obf-perl', name: 'Perl 混淆',  en: 'Perl Obfuscation',  byGroup: ['Perl 混淆'] },
      { id: 'c-obf-tcl',  name: 'Tcl 混淆',   en: 'Tcl Obfuscation',   byGroup: ['Tcl 混淆'] },
      { id: 'c-obf-awk',  name: 'Awk 混淆',   en: 'Awk Obfuscation',   byGroup: ['Awk 混淆'] },
      { id: 'c-obf-sql',  name: 'SQL 混淆',   en: 'SQL Obfuscation',   byGroup: ['SQL 混淆'] },
      { id: 'c-obf-make', name: 'Makefile 混淆', en: 'Makefile Obfuscation', byGroup: ['Makefile 混淆'] },
      { id: 'c-obf-jq',   name: 'jq 混淆',     en: 'jq Obfuscation',     byGroup: ['jq 混淆'] },
      { id: 'c-obf-sed',  name: 'sed 混淆',    en: 'sed Obfuscation',    byGroup: ['sed 混淆'] },
    ] }
];

var ALGO_CAT_OVERRIDE = {
  'frost': { cat: 'c-mpc', sub: null },
  'gg20':  { cat: 'c-mpc', sub: null },
  'x25519': { cat: 'c-ec', sub: null }
};

var ALGO_CAT_FALLBACK = { cat: 'c-enc', sub: 'c-enc-3' };

var ALGO_PICK = {
  open: {},          
  subOpen: {},       
  history: [],       
  recent: [],        
  built: false
};

function algoCatOf(id, group) {
  if (ALGO_CAT_OVERRIDE[id]) return ALGO_CAT_OVERRIDE[id];
  for (var i = 0; i < ALGO_CATS.length; i++) {
    var c = ALGO_CATS[i];
    if (c.subs) {
      for (var j = 0; j < c.subs.length; j++) {
        var s = c.subs[j];
        if (s.ids && s.ids.indexOf(id) >= 0) return { cat: c.id, sub: s.id };
        if (s.byGroup && s.byGroup.indexOf(group) >= 0) return { cat: c.id, sub: s.id };
      }
    }
    if (c.ids && c.ids.indexOf(id) >= 0) return { cat: c.id, sub: null };
    if (c.byGroup && c.byGroup.indexOf(group) >= 0) return { cat: c.id, sub: null };
  }
  

  if (typeof ALGO_PICK !== 'undefined' && ALGO_PICK) {
    ALGO_PICK.unmapped = ALGO_PICK.unmapped || [];
    ALGO_PICK.unmapped.push(id + ' [' + group + ']');
  }
  return ALGO_CAT_FALLBACK;
}

var FUZZY_MINLEN = 4;
function fuzzyScore(query, text, mode) {
  if (!query) return 0;
  var q = query.toLowerCase(), t = String(text || '').toLowerCase();
  var idx = t.indexOf(q);
  if (idx >= 0) return 1000 - idx * 8 + (t.length === q.length ? 40 : 0);
  if (mode === 'sub' || q.length < FUZZY_MINLEN) return -1;
  var qi = 0, ti = 0, gaps = 0, last = -1;
  while (qi < q.length && ti < t.length) {
    if (q.charAt(qi) === t.charAt(ti)) {
      if (last >= 0 && ti - last > 1) gaps += (ti - last - 1);
      last = ti; qi++;
    }
    ti++;
  }
  if (qi === q.length) return Math.max(1, 420 - gaps * 6 - Math.floor(t.length / 4));
  return -1;
}

function algoMatchScore(q, a) {
  var w = algoCatOf(a.id, a.group);
  var cm = algoCatMeta(w.cat), sm = null;
  if (w.sub) {
    for (var i = 0; i < ALGO_CATS.length; i++) {
      if (ALGO_CATS[i].id !== w.cat || !ALGO_CATS[i].subs) continue;
      for (var j = 0; j < ALGO_CATS[i].subs.length; j++)
        if (ALGO_CATS[i].subs[j].id === w.sub) sm = ALGO_CATS[i].subs[j];
    }
  }
  var catScore = Math.max(
    cm ? fuzzyScore(q, cm.name, 'sub') : -1,
    cm ? fuzzyScore(q, cm.en, 'sub') : -1,
    sm ? fuzzyScore(q, sm.name, 'sub') : -1,
    sm ? fuzzyScore(q, sm.en, 'sub') : -1
  );
  if (catScore > 0) catScore = Math.min(catScore, 380);
  
  var infoScore = fuzzyScore(q, a.info || '', 'sub');
  if (infoScore > 0) infoScore = Math.min(infoScore, 300);
  var s = Math.max(
    fuzzyScore(q, a.name),
    fuzzyScore(q, a.id, 'sub'),
    infoScore,
    catScore
  );
  return s;
}

var HIST_KEY = 'algo_search_history_v1', RECENT_KEY = 'algo_recent_v1';
function loadHistory() {
  try {
    ALGO_PICK.history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
    ALGO_PICK.recent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch (e) { ALGO_PICK.history = []; ALGO_PICK.recent = []; }
}
function pushHistory(q) {
  q = String(q || '').trim();
  if (!q) return;
  ALGO_PICK.history = [q].concat(ALGO_PICK.history.filter(function (x) { return x !== q; })).slice(0, 8);
  try { localStorage.setItem(HIST_KEY, JSON.stringify(ALGO_PICK.history)); } catch (e) {}
}
function clearHistory() {
  ALGO_PICK.history = [];
  try { localStorage.removeItem(HIST_KEY); } catch (e) {}
}
function pushRecent(id) {
  ALGO_PICK.recent = [id].concat(ALGO_PICK.recent.filter(function (x) { return x !== id; })).slice(0, 8);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(ALGO_PICK.recent)); } catch (e) {}
}

function algoEl(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function algoCatMeta(cid) {
  for (var i = 0; i < ALGO_CATS.length; i++) if (ALGO_CATS[i].id === cid) return ALGO_CATS[i];
  return null;
}

function algoRenderPanel() {
  

  var panel = document.getElementById('algoList');
  if (!panel) return;
  var q = (document.getElementById('algoSearch') || {}).value || '';
  q = q.trim();
  panel.innerHTML = '';

  if (q) {
    var hits = [];
    for (var i = 0; i < ALGOS.length; i++) {
      var sc = algoMatchScore(q, ALGOS[i]);
      if (sc > 0) hits.push({ a: ALGOS[i], s: sc });
    }
    hits.sort(function (x, y) { return y.s - x.s; });
    

    if (hits.length) {
      var top = hits[0].s, keep = [];
      for (var k = 0; k < hits.length; k++)
        if (hits[k].s >= 900 || hits[k].s >= top * 0.45) keep.push(hits[k]);
      hits = keep;
    }
    if (!hits.length) {
      panel.appendChild(algoEl('div', 'algo-empty', '没有匹配的算法，试试「AES」「SM2」「哈希」「门限」'));
      return;
    }
    var head = algoEl('div', 'algo-res-head', '匹配 ' + hits.length + ' 个算法');
    panel.appendChild(head);
    var shown = Math.min(hits.length, 60);
    for (var h = 0; h < shown; h++) {
      (function (item) {
        var where = algoCatOf(item.a.id, item.a.group);
        var cm = algoCatMeta(where.cat);
        var row = algoEl('div', 'algo-item algo-hit');
        var nm = algoEl('span', 'algo-hit-name', item.a.name);
        var ct = algoEl('span', 'algo-hit-cat', cm ? cm.name : '其他');
        row.appendChild(nm); row.appendChild(ct);
        row.addEventListener('click', function () { algoPickById(item.a.id); });
        panel.appendChild(row);
      })(hits[h]);
    }
    if (hits.length > shown) panel.appendChild(algoEl('div', 'algo-empty', '还有 ' + (hits.length - shown) + ' 个结果，请输入更具体的关键字'));
    return;
  }

  var bucket = {};
  ALGO_PICK.unmapped = [];          
  for (var k = 0; k < ALGOS.length; k++) {
    var a = ALGOS[k], w = algoCatOf(a.id, a.group);
    var key = w.sub ? (w.cat + '|' + w.sub) : (w.cat + '|');
    if (!bucket[key]) bucket[key] = [];
    bucket[key].push(a);
  }
  if (ALGO_PICK.unmapped.length && typeof console !== 'undefined') {
    console.warn('algo_picker: ' + ALGO_PICK.unmapped.length + ' 个算法的 group 没有分类收下，掉进了「其他」：' + ALGO_PICK.unmapped.join('; '));
  }

  for (var c = 0; c < ALGO_CATS.length; c++) {
    (function (cat) {
      var total = 0;
      for (var key in bucket) if (key.indexOf(cat.id + '|') === 0) total += bucket[key].length;
      if (!total) return;                       
      var opened = !!ALGO_PICK.open[cat.id];

      var box = algoEl('div', 'algo-cat' + (opened ? ' is-open' : ''));
      var hd = algoEl('div', 'algo-cat-head');
      var arrow = algoEl('span', 'algo-arrow', opened ? '▾' : '▸');
      var nm = algoEl('span', 'algo-cat-name', cat.name);
      var en = algoEl('span', 'algo-cat-en', cat.en);
      var ct = algoEl('span', 'algo-cat-count', String(total));
      hd.appendChild(arrow); hd.appendChild(nm); hd.appendChild(en); hd.appendChild(ct);
      hd.addEventListener('click', function () {
        ALGO_PICK.open[cat.id] = !ALGO_PICK.open[cat.id];
        algoRenderPanel();
      });
      box.appendChild(hd);

      if (opened) {
        var body = algoEl('div', 'algo-cat-body');
        if (cat.subs) {
          for (var s = 0; s < cat.subs.length; s++) {
            (function (sub) {
              var list = bucket[cat.id + '|' + sub.id] || [];
              if (!list.length) return;          
              var sOpen = !!ALGO_PICK.subOpen[sub.id];
              var sb = algoEl('div', 'algo-sub' + (sOpen ? ' is-open' : ''));
              var sh = algoEl('div', 'algo-sub-head');
              sh.appendChild(algoEl('span', 'algo-arrow', sOpen ? '▾' : '▸'));
              sh.appendChild(algoEl('span', 'algo-sub-name', sub.name));
              sh.appendChild(algoEl('span', 'algo-sub-en', sub.en));
              sh.appendChild(algoEl('span', 'algo-cat-count', String(list.length)));
              sh.addEventListener('click', function () {
                ALGO_PICK.subOpen[sub.id] = !ALGO_PICK.subOpen[sub.id];
                algoRenderPanel();
              });
              sb.appendChild(sh);
              if (sOpen) {
                var lb = algoEl('div', 'algo-sub-body');
                for (var m = 0; m < list.length; m++) lb.appendChild(algoItemEl(list[m]));
                sb.appendChild(lb);
              }
              body.appendChild(sb);
            })(cat.subs[s]);
          }
        } else {
          var all = bucket[cat.id + '|'] || [];
          for (var m2 = 0; m2 < all.length; m2++) body.appendChild(algoItemEl(all[m2]));
        }
        box.appendChild(body);
      }
      panel.appendChild(box);
    })(ALGO_CATS[c]);
  }
}

function algoItemEl(a) {
  var row = algoEl('div', 'algo-item');
  var cur = (document.getElementById('algo') || {}).value;
  if (cur === a.id) row.className += ' is-active';
  row.appendChild(algoEl('span', 'algo-item-name', a.name));
  row.addEventListener('click', function () { algoPickById(a.id); });
  return row;
}

function algoPickById(id) {
  var sel = document.getElementById('algo');
  if (!sel) return;
  sel.value = id;
  if (sel.value !== id) {                     
    for (var i = 0; i < ALGOS.length; i++) if (ALGOS[i].id === id) break;
    return;
  }
  pushRecent(id);
  algoClosePanel();
  algoSyncButton();
  try { sel.dispatchEvent(new Event('change')); } catch (e) {}
}

function algoSyncButton() {
  var sel = document.getElementById('algo');
  var btn = document.getElementById('algoBtn');
  var txt = document.getElementById('algoBtnText');
  if (!sel || !btn) return;
  var a = null;
  for (var i = 0; i < ALGOS.length; i++) if (ALGOS[i].id === sel.value) a = ALGOS[i];
  var label = a ? a.name : (sel.value || '请选择算法');
  if (txt) txt.textContent = label;
  var w = a ? algoCatOf(a.id, a.group) : null;
  var cm = w ? algoCatMeta(w.cat) : null;
  var sm = null;
  if (w && w.sub) {
    for (var ci = 0; ci < ALGO_CATS.length && !sm; ci++) {
      var cc = ALGO_CATS[ci];
      if (cc.id !== w.cat || !cc.subs) continue;
      for (var si = 0; si < cc.subs.length; si++)
        if (cc.subs[si].id === w.sub) { sm = cc.subs[si]; break; }
    }
  }
  var sub = document.getElementById('algoBtnCat');
  if (sub) sub.textContent = cm ? (cm.name + (sm ? ' · ' + sm.name : '')) : '';
}

function algoOpenPanel() {
  var p = document.getElementById('algoPanel');
  var b = document.getElementById('algoBtn');
  if (p) p.classList.remove('hidden');
  if (b) b.classList.add('is-open');
  var si = document.getElementById('algoSearch');
  if (si) setTimeout(function () { try { si.focus(); } catch (e) {} }, 30);
}
function algoClosePanel() {
  var p = document.getElementById('algoPanel');
  var b = document.getElementById('algoBtn');
  if (p) p.classList.add('hidden');
  if (b) b.classList.remove('is-open');
  var si = document.getElementById('algoSearch');
  if (si && (si.value || '').trim()) { pushHistory(si.value); algoRenderHistory(); }
}

function algoRenderHistory() {
  var box = document.getElementById('algoHist');
  if (!box) return;
  box.innerHTML = '';
  if (!ALGO_PICK.history.length) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  var lab = algoEl('span', 'algo-hist-label', '最近搜索');
  box.appendChild(lab);
  for (var i = 0; i < ALGO_PICK.history.length; i++) {
    (function (q) {
      var chip = algoEl('button', 'algo-hist-chip', q);
      chip.type = 'button';
      chip.addEventListener('click', function () {
        var si = document.getElementById('algoSearch');
        if (si) { si.value = q; algoRenderPanel(); }
      });
      box.appendChild(chip);
    })(ALGO_PICK.history[i]);
  }
  var clr = algoEl('button', 'algo-hist-clear', '清空');
  clr.type = 'button';
  clr.addEventListener('click', function () {
    clearHistory();
    var si = document.getElementById('algoSearch');
    if (si) si.value = '';
    algoRenderHistory(); algoRenderPanel();
  });
  box.appendChild(clr);
}

function initAlgoPicker() {
  var btn = document.getElementById('algoBtn');
  var panel = document.getElementById('algoPanel');
  var si = document.getElementById('algoSearch');
  var sel = document.getElementById('algo');
  if (!btn || !panel || !sel) return;

  

  if (ALGO_PICK.built) { algoRenderHistory(); algoRenderPanel(); algoSyncButton(); return; }

  loadHistory();
  var cur = sel.value;
  if (cur) {
    for (var i = 0; i < ALGOS.length; i++) {
      if (ALGOS[i].id === cur) {
        var w = algoCatOf(ALGOS[i].id, ALGOS[i].group);
        ALGO_PICK.open[w.cat] = true;
        if (w.sub) ALGO_PICK.subOpen[w.sub] = true;
        break;
      }
    }
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (panel.classList.contains('hidden')) { algoRenderPanel(); algoOpenPanel(); }
    else algoClosePanel();
  });
  panel.addEventListener('click', function (e) { e.stopPropagation(); });
  document.addEventListener('click', function () { algoClosePanel(); });

  if (si) {
    si.addEventListener('input', function () { algoRenderPanel(); });
    si.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { algoClosePanel(); return; }
      if (e.key === 'Enter') {
        var first = panel.querySelector('.algo-hit');
        if (first) { first.click(); return; }
        pushHistory(si.value);
        algoRenderHistory();
      }
    });
    si.addEventListener('blur', function () {
      if ((si.value || '').trim()) { pushHistory(si.value); algoRenderHistory(); }
    });
  }

  sel.addEventListener('change', algoSyncButton);
  algoRenderHistory();
  algoRenderPanel();
  algoSyncButton();
  ALGO_PICK.built = true;
}

if (typeof document !== 'undefined' && document.addEventListener) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAlgoPicker);
  } else {
    initAlgoPicker();
  }
}

/* ===== 源文件：UI/ui_splash.js ===== */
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

(function () {
  'use strict';

  var DURATION = 2000;      
  

  var DURATION_REDUCED = 1100;
  var FADE = 320;           
  

  var SNOW_MAX = 340;       
  var SNOW_DENSITY = 2600;

  var el = null;            
  var raf = 0;
  var timer = 0;
  var closed = false;
  var prev = 0;             
  var t0 = 0;
  var snow = null;          
  var lastErr = '';         

  function reduceMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function t(k, fb) {
    try { if (window.I18N && window.I18N.t) return window.I18N.t(k); } catch (e) {}
    return fb || k;
  }

  function appFull() {
    
    try { if (window.I18N && window.I18N.t) return window.I18N.t('app.full'); } catch (e) {}
    return "Laevatain_sky's Cryptography Toolbox";
  }

  

  

  function geom(cx, cy, R) {
    if (cx === undefined) cx = 100;
    if (cy === undefined) cy = 100;
    if (R === undefined) R = 62;
    var rIn = R / SQRT3;
    var out = [];
    for (var i = 0; i < 12; i++) {
      var deg = -90 + i * 30;
      var a = deg * Math.PI / 180;
      var r = (i % 2 === 0) ? R : rIn;
      out.push([round(cx + r * Math.cos(a)), round(cy + r * Math.sin(a))]);
    }
    return out;
  }

  var SQRT3 = Math.sqrt(3);

  function round(x) { return Math.round(x * 100) / 100; }

  
  function starPath(cx, cy, R) {
    var p = geom(cx, cy, R), d = '';
    for (var i = 0; i < p.length; i++) {
      d += (i === 0 ? 'M' : 'L') + p[i][0] + ' ' + p[i][1];
    }
    return d + 'Z';
  }

  
  function hexPath(cx, cy, R) {
    var rIn = R / SQRT3, d = '';
    for (var i = 0; i < 6; i++) {
      var a = (-90 + 30 + i * 60) * Math.PI / 180;
      var x = round(cx + rIn * Math.cos(a)), y = round(cy + rIn * Math.sin(a));
      d += (i === 0 ? 'M' : 'L') + x + ' ' + y;
    }
    return d + 'Z';
  }

  

  function triPoints(cx, cy, R) {
    function pt(deg) {
      var a = deg * Math.PI / 180;
      return [round(cx + R * Math.cos(a)), round(cy + R * Math.sin(a))];
    }
    return [[pt(-90), pt(30), pt(150)], [pt(90), pt(210), pt(330)]];
  }

  function triPath(pts) {
    return 'M' + pts[0][0] + ' ' + pts[0][1] +
           'L' + pts[1][0] + ' ' + pts[1][1] +
           'L' + pts[2][0] + ' ' + pts[2][1] + 'Z';
  }

  

  
  function nextProgress(prevP, elapsed, total, ready) {
    var p = total > 0 ? elapsed / total : 1;
    if (p > 1) p = 1;
    if (p < 0) p = 0;
    if (!ready && p > 0.9) p = 0.9;
    if (p < prevP) p = prevP;
    return p;
  }

  function ready() {
    try { return typeof ALGOS !== 'undefined' && ALGOS && ALGOS.length > 0; } catch (e) { return false; }
  }

  

  

  var FLAKE_PX = 72;                 
  var FLAKE_VARIANTS = 4;

  

  function renderFlake(variant, spark) {
    var cv;
    try { cv = document.createElement('canvas'); } catch (e) { return null; }
    if (!cv || typeof cv.getContext !== 'function') return null;
    cv.width = FLAKE_PX; cv.height = FLAKE_PX;
    var g = cv.getContext('2d');
    if (!g) return null;

    var c = FLAKE_PX / 2;
    var arm = c * 0.92;              
    
    var joints = [0.30, 0.52, 0.74];
    var sideLen = [0.20, 0.16, 0.11][variant % 3];
    var tipFork = (variant % 2) === 0;

    g.clearRect(0, 0, FLAKE_PX, FLAKE_PX);
    g.strokeStyle = '#ffffff';
    g.lineWidth = Math.max(1, FLAKE_PX / 46);
    g.lineCap = 'round';

    if (spark) {
      g.lineWidth = Math.max(1.6, FLAKE_PX / 15);
      for (var k2 = 0; k2 < 6; k2++) {
        var a2 = (k2 * 60) * Math.PI / 180;
        var dx2 = Math.cos(a2), dy2 = Math.sin(a2);
        g.beginPath();
        g.moveTo(c, c);
        g.lineTo(c + dx2 * arm * 0.95, c + dy2 * arm * 0.95);
        g.stroke();
        var bx2 = c + dx2 * arm * 0.5, by2 = c + dy2 * arm * 0.5;
        var L2 = arm * 0.26;
        for (var s3 = -1; s3 <= 1; s3 += 2) {
          var ba2 = a2 + s3 * (60 * Math.PI / 180);
          g.beginPath();
          g.moveTo(bx2, by2);
          g.lineTo(bx2 + Math.cos(ba2) * L2, by2 + Math.sin(ba2) * L2);
          g.stroke();
        }
      }
      g.beginPath();
      g.arc(c, c, arm * 0.16, 0, Math.PI * 2);
      g.fillStyle = '#ffffff';
      g.fill();
      return cv;
    }

    for (var k = 0; k < 6; k++) {
      var a = (k * 60) * Math.PI / 180;
      var dx = Math.cos(a), dy = Math.sin(a);
      var ex = c + dx * arm, ey = c + dy * arm;
      g.beginPath();
      g.moveTo(c, c);
      g.lineTo(ex, ey);
      g.stroke();

      
      for (var j = 0; j < joints.length; j++) {
        var f = joints[j];
        if (variant === 3 && j === 2) continue;   
        var bx = c + dx * arm * f, by = c + dy * arm * f;
        var L = arm * sideLen * (1 - f * 0.45);
        for (var s = -1; s <= 1; s += 2) {
          var ba = a + s * (60 * Math.PI / 180);
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx + Math.cos(ba) * L, by + Math.sin(ba) * L);
          g.stroke();
        }
      }

      

      if (tipFork) {
        for (var s2 = -1; s2 <= 1; s2 += 2) {
          var ta = a + s2 * (60 * Math.PI / 180);
          var tl = arm * 0.13;
          g.beginPath();
          g.moveTo(ex, ey);
          g.lineTo(ex + Math.cos(ta) * tl, ey + Math.sin(ta) * tl);
          g.stroke();
        }
      }
    }
    
    g.beginPath();
    for (var h = 0; h < 6; h++) {
      var ha = (h * 60) * Math.PI / 180;
      var hr = arm * 0.09;
      var hx = c + Math.cos(ha) * hr, hy = c + Math.sin(ha) * hr;
      if (h === 0) g.moveTo(hx, hy); else g.lineTo(hx, hy);
    }
    g.closePath();
    g.stroke();
    return cv;
  }

  

  function snowCount(w, h) {
    return Math.max(70, Math.min(SNOW_MAX, Math.round(w * h / SNOW_DENSITY)));
  }

  

  function flakeSpec(q) {
    var size, v, a, far;
    if (q < 0.70) {                       
      far = 1; size = 5 + Math.random() * 7;   v = 7 + Math.random() * 14;
      a = 0.20 + Math.random() * 0.26;
    } else if (q < 0.93) {                
      far = 0; size = 11 + Math.random() * 9;  v = 18 + Math.random() * 20;
      a = 0.42 + Math.random() * 0.26;
    } else {                              
      far = 0; size = 21 + Math.random() * 15; v = 34 + Math.random() * 28;
      a = 0.68 + Math.random() * 0.27;
    }
    return { size: size, v: v, a: a, far: far };
  }

  function buildSnow(cv) {
    var dpr = 1;
    try { dpr = Math.min(window.devicePixelRatio || 1, 2); } catch (e) { dpr = 1; }
    var w = cv.clientWidth || window.innerWidth || 360;
    var h = cv.clientHeight || window.innerHeight || 640;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    if (typeof cv.getContext !== 'function') return null;
    var g = cv.getContext('2d');
    if (!g) return null;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    
    var tiles = [];
    var tilesFar = [];
    for (var v = 0; v < FLAKE_VARIANTS; v++) {
      var t = renderFlake(v, false);
      if (t) tiles.push(t);
      var tf = renderFlake(v, true);
      if (tf) tilesFar.push(tf);
    }
    

    if (!tiles.length) tiles = null;
    if (!tilesFar.length) tilesFar = null;

    var n = snowCount(w, h);
    var ps = [];
    for (var i = 0; i < n; i++) {
      var sp = flakeSpec(Math.random());
      var size = sp.size, v = sp.v, a = sp.a, far = sp.far;
      ps.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: size,                          
        v: v,                                
        drift: 3 + size * 0.28,              
        ph: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,    
        spin: (Math.random() - 0.5) * 0.5,   
        a: a,
        far: far,
        tile: Math.floor(Math.random() * FLAKE_VARIANTS)
      });
    }
    return { g: g, w: w, h: h, ps: ps, last: 0, tiles: tiles, tilesFar: tilesFar };
  }

  function drawSnow(s, dt, time) {
    var g = s.g, i, p;
    g.clearRect(0, 0, s.w, s.h);
    var tiles = s.tiles;
    for (i = 0; i < s.ps.length; i++) {
      p = s.ps[i];
      p.y += p.v * dt;
      if (p.y - p.size > s.h) { p.y = -p.size; p.x = Math.random() * s.w; }
      var x = p.x + Math.sin(time * 0.7 + p.ph) * p.drift;

      var pool = (p.far && s.tilesFar) ? s.tilesFar : tiles;
      if (!pool) {
        
        g.beginPath();
        g.arc(x, p.y, Math.max(0.8, p.size * 0.12), 0, Math.PI * 2);
        g.fillStyle = 'rgba(226,240,255,' + p.a.toFixed(3) + ')';
        g.fill();
        continue;
      }

      var img = pool[p.tile % pool.length];
      var sz = p.size;
      g.save();
      g.globalAlpha = p.a;
      g.translate(x, p.y);
      g.rotate(p.rot + time * p.spin);
      g.drawImage(img, -sz / 2, -sz / 2, sz, sz);
      g.restore();
    }
  }

  

  function build() {
    if (el) return el;
    lastErr = '';
    

    closed = false; prev = 0; t0 = 0;

    var root = document.createElement('div');
    root.className = 'splash';
    root.id = 'splash';
    

    try {
      var rs = root.style;
      rs.position = 'fixed';
      rs.top = '0';
      rs.left = '0';
      rs.width = '100%';
      rs.height = '100%';
      rs.zIndex = '9999';
      rs.display = 'flex';
      rs.alignItems = 'center';
      rs.justifyContent = 'center';
      rs.overflow = 'hidden';
      rs.background = '#05070d';
    } catch (e) {}
    root.setAttribute('role', 'progressbar');
    root.setAttribute('aria-label', 'loading');
    root.setAttribute('aria-valuemin', '0');
    root.setAttribute('aria-valuemax', '100');
    root.setAttribute('aria-valuenow', '0');

    var cv = document.createElement('canvas');
    cv.className = 'splash-snow';
    cv.id = 'splashSnow';
    cv.setAttribute('aria-hidden', 'true');
    
    try {
      var cs = cv.style;
      cs.position = 'absolute';
      cs.top = '0';
      cs.left = '0';
      cs.width = '100%';
      cs.height = '100%';
      cs.display = 'block';
    } catch (e) {}
    root.appendChild(cv);

    var stage = document.createElement('div');
    stage.className = 'splash-stage';

    
    var svgns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgns, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    

    svg.setAttribute('class', 'splash-hex');
    svg.setAttribute('aria-hidden', 'true');

    
    try {
      function el2(tag, attrs, cls) {
        var n = document.createElementNS(svgns, tag);
        for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, String(attrs[k]));
        if (cls) n.setAttribute('class', cls);
        return n;
      }

      
      var outer = el2('g', {}, 'splash-outer');
      [95, 89].forEach(function (r, i) {
        outer.appendChild(el2('circle', { cx: 100, cy: 100, r: r }, 'splash-ring' + (i ? ' splash-ring-dash' : '')));
      });
      
      var ticks = el2('g', {}, 'splash-ticks');
      

      for (var ti = 0; ti < 36; ti++) {
        var ta = (ti * 10) * Math.PI / 180;
        var r0 = 89.5, r1 = 95;
        ticks.appendChild(el2('line', {
          x1: round(100 + Math.cos(ta) * r0), y1: round(100 + Math.sin(ta) * r0),
          x2: round(100 + Math.cos(ta) * r1), y2: round(100 + Math.sin(ta) * r1)
        }));
      }
      outer.appendChild(ticks);

      
      var runes = el2('g', {}, 'splash-runes');
      for (var q = 0; q < 6; q++) {
        var qa = (-90 + q * 60) * Math.PI / 180;
        var rx = round(100 + Math.cos(qa) * 80), ry = round(100 + Math.sin(qa) * 80);
        var rg = el2('g', { transform: 'translate(' + rx + ' ' + ry + ')' }, 'splash-rune');
        rg.appendChild(el2('path', { d: starPath(0, 0, 8.5) }));
        runes.appendChild(rg);
      }
      outer.appendChild(runes);
      svg.appendChild(outer);

      
      var core = el2('g', {}, 'splash-core');
      core.appendChild(el2('circle', { cx: 100, cy: 100, r: 70 }, 'splash-ring splash-ring-in'));
      core.appendChild(el2('path', { d: starPath(100, 100, 62) }, 'splash-star'));
      core.appendChild(el2('path', { d: hexPath(100, 100, 62) }, 'splash-inner-hex'));
      core.appendChild(el2('circle', { cx: 100, cy: 100, r: 13 }, 'splash-rose'));
      core.appendChild(el2('circle', { cx: 100, cy: 100, r: 5.5 }, 'splash-rose-dot'));
      svg.appendChild(core);

      stage.appendChild(svg);
    } catch (e) { lastErr = 'svg: ' + (e && e.message || e); }

    var name = document.createElement('div');
    name.className = 'splash-name';
    name.id = 'splashName';
    name.textContent = appFull();
    stage.appendChild(name);

    var bar = document.createElement('div');
    bar.className = 'splash-bar';
    var fill = document.createElement('i');
    fill.className = 'splash-bar-fill';
    fill.id = 'splashBar';
    bar.appendChild(fill);
    stage.appendChild(bar);

    var stat = document.createElement('div');
    stat.className = 'splash-stat';
    var stxt = document.createElement('span');
    stxt.className = 'splash-stat-t';
    stxt.id = 'splashStat';
    stxt.textContent = t('splash.init', '正在初始化算法表…');
    var spct = document.createElement('b');
    spct.className = 'splash-pct';
    spct.id = 'splashPct';
    spct.textContent = '0%';
    stat.appendChild(stxt);
    stat.appendChild(spct);
    stage.appendChild(stat);

    var hint = document.createElement('div');
    hint.className = 'splash-hint';
    hint.id = 'splashHint';
    hint.textContent = t('splash.skip', '点击跳过');
    stage.appendChild(hint);

    root.appendChild(stage);
    document.body.appendChild(root);

    el = {
      root: root, cv: cv, fill: fill, pct: spct, stat: stxt, hint: hint,
      dur: reduceMotion() ? DURATION_REDUCED : DURATION
    };
    return el;
  }

  

  function setProgress(p) {
    prev = p;
    var v = Math.round(p * 100);
    if (el.fill) el.fill.style.width = (v.toFixed(1)) + '%';
    if (el.pct) el.pct.textContent = v + '%';
    if (el.root) el.root.setAttribute('aria-valuenow', String(v));
  }

  function frame(now) {
    if (closed || !el) return;
    if (!t0) t0 = now;
    var elapsed = now - t0;

    if (snow) {
      var dt = snow.last ? Math.min((now - snow.last) / 1000, 0.05) : 0.016;
      snow.last = now;
      drawSnow(snow, dt, elapsed / 1000);
    }

    var p = nextProgress(prev, elapsed, el.dur, ready());
    setProgress(p);

    if (p >= 1) { finish(); return; }
    raf = tick(frame);
  }

  function finish() {
    if (closed) return;
    closed = true;
    if (raf) { untick(raf); raf = 0; }
    if (timer) { clearTimeout(timer); timer = 0; }
    if (prev < 1) setProgress(1);
    var root = el && el.root;
    if (!root) return;

    try {
      if (el.stat) el.stat.textContent = t('splash.ready', '就绪');
    } catch (e) {}

    var kill = function () {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      try { document.body.style.overflow = ''; } catch (e) {}
      snow = null;
      el = null;
    };
    if (reduceMotion()) { kill(); return; }
    root.classList.add('splash-out');
    setTimeout(kill, FADE);
  }

  function onSkip() { if (!closed) finish(); }

  

  function capable() {
    try {
      if (typeof document === 'undefined' || !document.body) return false;
      if (typeof document.body.appendChild !== 'function') return false;
      if (typeof document.createElement !== 'function') return false;
      if (typeof document.createElementNS !== 'function') return false;
      if (window.__SPLASH_NO_AUTOSTART) return false;
      return true;
    } catch (e) { return false; }
  }

  
  function tick(fn) {
    if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(fn);
    return setTimeout(function () { fn(Date.now()); }, 32);
  }
  function untick(id) {
    if (!id) return;
    if (typeof cancelAnimationFrame === 'function') { try { cancelAnimationFrame(id); } catch (e) {} }
    clearTimeout(id);
  }

  

  function buildMinimal() {
    var root = document.createElement('div');
    root.id = 'splash';
    root.className = 'splash splash-minimal';
    var rs = root.style;
    rs.position = 'fixed'; rs.top = '0'; rs.left = '0';
    rs.width = '100%'; rs.height = '100%';
    rs.zIndex = '9999'; rs.display = 'flex';
    rs.alignItems = 'center'; rs.justifyContent = 'center';
    rs.background = '#05070d'; rs.color = '#e2f0ff';
    var box = document.createElement('div');
    box.style.textAlign = 'center';
    var nm = document.createElement('div');
    nm.id = 'splashName';
    nm.textContent = appFull();
    nm.style.fontSize = '18px';
    var st = document.createElement('div');
    st.id = 'splashStat';
    st.textContent = t('splash.init', '正在初始化算法表…');
    st.style.marginTop = '10px'; st.style.opacity = '0.75';
    box.appendChild(nm); box.appendChild(st);
    root.appendChild(box);
    root.addEventListener('click', function () { if (root.parentNode) root.parentNode.removeChild(root); }, false);
    document.body.appendChild(root);
    el = { root: root, cv: null, fill: null, pct: null, stat: st, hint: null, dur: DURATION };
    return el;
  }

  function start() {
    if (!capable()) return;
    try {
      build();
    } catch (e) {
      
      lastErr = 'build: ' + (e && e.message || e);
      try { console.error('[splash] build 失败，已降级：', lastErr); } catch (e2) {}
      try { buildMinimal(); } catch (e3) { lastErr += ' | minimal: ' + (e3 && e3.message || e3); return; }
    }
    try { document.body.style.overflow = 'hidden'; } catch (e) {}

    
    try {
      if (window.I18N && window.I18N.onChange) {
        window.I18N.onChange(function () {
          if (!el) return;
          if (el.root && el.root.id) {
            var n = document.getElementById('splashName');
            if (n) n.textContent = appFull();
          }
          var h = document.getElementById('splashHint');
          if (h) h.textContent = t('splash.skip', '点击跳过');
          var s = document.getElementById('splashStat');
          if (s && !closed) s.textContent = t('splash.init', '正在初始化算法表…');
        });
      }
    } catch (e) {}

    

    
    try {
      snow = (el && el.cv) ? buildSnow(el.cv) : null;
      if (snow) drawSnow(snow, 0.016, 0);
    } catch (e) { snow = null; lastErr = lastErr || ('snow: ' + (e && e.message || e)); }

    el.root.addEventListener('click', onSkip, false);
    try {
      window.addEventListener('keydown', onSkip, false);
    } catch (e) {}

    if (reduceMotion()) {
      

      setProgress(1);
      timer = setTimeout(finish, DURATION_REDUCED);
      return;
    }

    
    timer = setTimeout(finish, el.dur + 1200);

    raf = tick(frame);
  }

  

  function safeStart() {
    try { start(); } catch (e) {
      try { if (el && el.root && el.root.parentNode) el.root.parentNode.removeChild(el.root); } catch (e2) {}
      try { document.body.style.overflow = ''; } catch (e3) {}
      el = null; closed = true;
    }
  }

  var API = {
    start: safeStart,
    skip: onSkip,
    geom: geom,
    starPath: starPath,
    hexPath: hexPath,
    triPoints: triPoints,
    triPath: triPath,
    renderFlake: renderFlake,
    nextProgress: nextProgress,
    
    _state: function () { return { closed: closed, prev: prev }; },
    
    
    snowCount: snowCount,
    flakeSpec: flakeSpec,
    
    _diag: function () {
      return {
        ok: !!(el && el.root && el.root.parentNode),
        err: lastErr || '',
        capable: (typeof capable === 'function') ? capable() : false,
        minimal: !!(el && el.root && /splash-minimal/.test(el.root.className || ''))
      };
    }
  };

  if (typeof window !== 'undefined') window.Splash = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;

  try {
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', safeStart, false);
      } else {
        safeStart();
      }
    }
  } catch (e) {}
})();

/* ===== 源文件：UI/ui_toast.js ===== */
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

(function () {
  'use strict';

  var MAX_STACK = 3;
  var box = null;
  var seq = 0;

  function reduceMotion() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) { return false; }
  }

  function ensureBox() {
    if (box && box.parentNode) return box;
    box = document.getElementById('toastBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toastBox';
      box.className = 'toast-box';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    return box;
  }

  function iconFor(type) {
    if (type === 'ok') return '✓';
    if (type === 'err') return '✕';
    if (type === 'warn') return '!';
    return 'i';
  }

  function show(msg, type, ms) {
    msg = (msg === undefined || msg === null) ? '' : String(msg);
    if (!msg) return null;
    if (!type) type = 'info';
    var b = ensureBox();

    while (b.children.length >= MAX_STACK) b.removeChild(b.firstChild);

    var el = document.createElement('div');
    el.className = 'toast toast--' + type + (reduceMotion() ? ' toast--nomotion' : '');
    el.setAttribute('data-toast-id', ++seq);

    var ic = document.createElement('span');
    ic.className = 'toast-ic';
    ic.textContent = iconFor(type);

    var tx = document.createElement('span');
    tx.className = 'toast-tx';
    tx.textContent = msg;      

    el.appendChild(ic);
    el.appendChild(tx);

    var timer = null;
    var close = function () {
      if (!el.parentNode) return;
      if (timer) clearTimeout(timer);
      el.classList.add('toast--out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    };

    el.addEventListener('click', close);
    b.appendChild(el);

    var life = (typeof ms === 'number') ? ms : (type === 'err' ? 4200 : 2600);
    if (life > 0) timer = setTimeout(close, life);
    
    el.addEventListener('mouseenter', function () { if (timer) { clearTimeout(timer); timer = null; } });
    el.addEventListener('mouseleave', function () { if (!timer && life > 0) timer = setTimeout(close, 900); });

    return { close: close, el: el };
  }

  
  function bridge() {
    var m = document.getElementById('msg');
    if (!m || typeof MutationObserver === 'undefined') return;
    var last = '';
    var ob = new MutationObserver(function () {
      var txt = (m.textContent || '').trim();
      if (!txt || txt === last) return;
      last = txt;
      if (txt.length > 60) return;                 
      var cls = m.className || '';
      var type = /err|error/.test(cls) ? 'err' : (/ok|success/.test(cls) ? 'ok' : 'info');
      show(txt, type);
    });
    ob.observe(m, { childList: true, characterData: true, subtree: true });
  }

  function boot() {
    ensureBox();
    bridge();
  }

  window.Toast = { show: show, boot: boot };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ===== 源文件：UI/ui_sidebar.js ===== */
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

(function () {
  'use strict';

  var refs = null;
  var fabIcon = null;

  function t(k) { return (window.I18N && window.I18N.t) ? window.I18N.t(k) : k; }

  var NAV = [
    { key: 'side.goTool',       target: 'algo',           scroll: true },
    { key: 'side.goVersion',    target: 'verCard',        open: true },
    { key: 'side.goFormat',     target: 'docFormat',      open: true },
    { key: 'side.goUsage',      target: 'docUsage',       open: true },
    { key: 'side.goDisclaimer', target: 'docDisclaimer',  scroll: true },
    

    { key: 'side.playSplash',   splash: true }
  ];

  function build() {
    if (refs) return refs;

    var mask = document.createElement('div');
    mask.className = 'side-mask hidden';
    mask.id = 'sideMask';

    var bar = document.createElement('aside');
    bar.className = 'sidebar';
    bar.id = 'sidebar';
    bar.setAttribute('aria-hidden', 'true');

    
    var head = document.createElement('div');
    head.className = 'side-head';
    var title = document.createElement('span');
    title.className = 'side-title';
    title.setAttribute('data-i18n', 'app.name');
    title.textContent = t('app.name');
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'side-close';
    close.id = 'sideClose';
    close.setAttribute('aria-label', 'close');
    close.setAttribute('data-i18n', 'side.close');
    close.textContent = t('side.close');
    head.appendChild(title);
    head.appendChild(close);

    
    var langWrap = document.createElement('div');
    langWrap.className = 'side-sec';
    var langT = document.createElement('div');
    langT.className = 'side-sec-t';
    langT.setAttribute('data-i18n', 'side.language');
    langT.textContent = t('side.language');
    langWrap.appendChild(langT);
    var grid = document.createElement('div');
    grid.className = 'lang-grid';
    grid.id = 'langGrid';
    langWrap.appendChild(grid);

    
    var navWrap = document.createElement('div');
    navWrap.className = 'side-sec';
    var navT = document.createElement('div');
    navT.className = 'side-sec-t';
    navT.setAttribute('data-i18n', 'side.nav');
    navT.textContent = t('side.nav');
    navWrap.appendChild(navT);
    var navList = document.createElement('div');
    navList.className = 'side-nav';
    navList.id = 'sideNav';
    navWrap.appendChild(navList);

    
    var note = document.createElement('p');
    note.className = 'side-note';
    note.setAttribute('data-i18n', 'side.note');
    note.textContent = t('side.note');

    bar.appendChild(head);
    bar.appendChild(langWrap);
    bar.appendChild(navWrap);
    bar.appendChild(note);

    
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'side-fab';
    fab.id = 'sideFab';
    fab.setAttribute('aria-label', 'menu');
    
    fabIcon = (window.Morph && window.Morph.mount) ? window.Morph.mount(fab, 'menu') : null;
    if (!fabIcon) fab.innerHTML = '<span class="side-fab-bars"></span>';
    var fabTx = document.createElement('span');
    fabTx.className = 'side-fab-tx';
    fabTx.setAttribute('data-i18n', 'side.open');
    fabTx.textContent = t('side.open');
    fab.appendChild(fabTx);

    document.body.appendChild(mask);
    document.body.appendChild(bar);
    

    var host = document.getElementById('sideFabHost');
    if (host) {
      fab.classList.add('side-fab--inbar');
      host.appendChild(fab);
    } else {
      document.body.appendChild(fab);
    }

    refs = { mask: mask, bar: bar, grid: grid, nav: navList, fab: fab, close: close, fabIcon: fabIcon };
    return refs;
  }

  function renderLangs() {
    var r = refs || build();
    var cur = (window.I18N && window.I18N.get) ? window.I18N.get() : 'zh-CN';
    var langs = (window.I18N && window.I18N.LANGS) ? window.I18N.LANGS : [];
    r.grid.innerHTML = '';
    for (var i = 0; i < langs.length; i++) {
      (function (L) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lang-btn' + (L.code === cur ? ' lang-btn--on' : '');
        b.setAttribute('data-lang', L.code);
        b.setAttribute('lang', L.code);
        if (L.code === cur) b.setAttribute('aria-current', 'true');
        var s = document.createElement('span');
        s.className = 'lang-btn-short';
        s.textContent = L.short;
        var n = document.createElement('span');
        n.className = 'lang-btn-name';
        n.textContent = L.native;
        b.appendChild(s);
        b.appendChild(n);
        b.addEventListener('click', function () {
          if (window.I18N) window.I18N.set(L.code);
          if (window.Toast) window.Toast.show(t('toast.langset'), 'ok');
          close();
        });
        r.grid.appendChild(b);
      })(langs[i]);
    }
  }

  function renderNav() {
    var r = refs || build();
    r.nav.innerHTML = '';
    for (var i = 0; i < NAV.length; i++) {
      (function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'side-nav-btn';
        b.setAttribute('data-i18n', item.key);
        b.textContent = t(item.key);
        b.addEventListener('click', function () {
          if (item.splash) {
            try {
              if (window.Splash && typeof window.Splash.start === 'function') {
                window.Splash.start();
                

                var d = (window.Splash._diag && window.Splash._diag()) || null;
                if (d && !d.ok) {
                  var why = d.err || (d.capable ? '未知' : '环境不支持');
                  try { if (window.Toast && window.Toast.show) window.Toast.show('开屏未显示：' + why, 'warn'); } catch (e2) {}
                }
              } else {
                try { if (window.Toast && window.Toast.show) window.Toast.show('开屏脚本未加载（ui_splash.js）', 'warn'); } catch (e3) {}
              }
            } catch (e) {}
          } else {
            go(item);
          }
          close();
        });
        r.nav.appendChild(b);
      })(NAV[i]);
    }
  }

  function go(item) {
    var el = document.getElementById(item.target);
    if (!el) return;                                  
    if (item.open && el.tagName === 'DETAILS') el.open = true;
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      el.scrollIntoView();                            
    }
  }

  function open() {
    var r = refs || build();
    r.mask.classList.remove('hidden');
    r.bar.classList.add('sidebar--on');
    r.bar.setAttribute('aria-hidden', 'false');
    r.fab.classList.add('side-fab--off');
    if (window.Morph && r.fabIcon) window.Morph.to(r.fabIcon, 'close');
  }

  function close() {
    var r = refs || build();
    r.mask.classList.add('hidden');
    r.bar.classList.remove('sidebar--on');
    r.bar.setAttribute('aria-hidden', 'true');
    r.fab.classList.remove('side-fab--off');
    if (window.Morph && r.fabIcon) window.Morph.to(r.fabIcon, 'menu');
  }

  function boot() {
    build();
    renderLangs();
    renderNav();

    refs.fab.addEventListener('click', open);
    refs.close.addEventListener('click', close);
    refs.mask.addEventListener('click', close);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) close();
    });

    
    if (window.I18N) {
      window.I18N.onChange(function () {
        renderLangs();
        renderNav();
        if (window.I18N.apply) window.I18N.apply(refs.bar);
      });
    }
  }

  window.Sidebar = { open: open, close: close, boot: boot };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ===== 源文件：UI/ui_tooltip.js ===== */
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

(function () {
  'use strict';

  var tip = null;
  var timer = null;
  var current = null;
  var DELAY = 320;

  function isTouch() {
    try {
      return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    } catch (e) { return false; }
  }

  function ensure() {
    if (tip && tip.parentNode) return tip;
    tip = document.createElement('div');
    tip.className = 'tooltip hidden';
    tip.id = 'tooltip';
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    return tip;
  }

  function place(el) {
    var t = ensure();
    var r = el.getBoundingClientRect();
    t.classList.remove('hidden');
    
    var tw = t.offsetWidth, th = t.offsetHeight;
    var pad = 8;
    var left = r.left + r.width / 2 - tw / 2;
    var top = r.top - th - pad;

    if (top < pad) top = r.bottom + pad;             
    if (left < pad) left = pad;
    var maxLeft = window.innerWidth - tw - pad;
    if (left > maxLeft) left = Math.max(pad, maxLeft);

    t.style.left = left + 'px';
    t.style.top = top + 'px';
    t.classList.add('tooltip--on');
  }

  function show(el) {
    var txt = el.getAttribute('data-tip');
    if (!txt) return;
    var t = ensure();
    if (current === el && !t.classList.contains('hidden')) return;
    current = el;
    t.textContent = txt;
    place(el);
  }

  function hide() {
    if (timer) { clearTimeout(timer); timer = null; }
    var t = ensure();
    t.classList.remove('tooltip--on');
    t.classList.add('hidden');
    current = null;
  }

  function schedule(el) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { show(el); }, DELAY);
  }

  function closestTip(node) {
    while (node && node !== document) {
      if (node.getAttribute && node.getAttribute('data-tip')) return node;
      node = node.parentNode;
    }
    return null;
  }

  function boot() {
    ensure();
    var touch = isTouch();

    document.addEventListener('mouseover', function (e) {
      if (touch) return;                              
      var el = closestTip(e.target);
      if (el) schedule(el);
    });

    document.addEventListener('mouseout', function (e) {
      if (touch) return;
      var el = closestTip(e.target);
      if (el) { if (timer) { clearTimeout(timer); timer = null; } hide(); }
    });

    document.addEventListener('focusin', function (e) {
      var el = closestTip(e.target);
      if (el) show(el);
    });
    document.addEventListener('focusout', function () { hide(); });

    if (touch) {
      document.addEventListener('click', function (e) {
        var el = closestTip(e.target);
        if (el) { show(el); return; }
        hide();                                       
      }, true);
    }

    window.addEventListener('scroll', function () { if (current) hide(); }, true);
    window.addEventListener('resize', function () { if (current) hide(); });
  }

  window.Tooltip = { show: show, hide: hide, boot: boot };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ===== 源文件：UI/ui_lua_obf.js ===== */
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
  if (typeof document === 'undefined') return;

  var saveHandle = null;
  var hooked = false;
  var running = false;   

  function $(id) { return document.getElementById(id); }
  function t(key, fallback) {
    try {
      if (root.I18N && typeof root.I18N.t === 'function') {
        var v = root.I18N.t(key);
        if (v && v !== key) return v;
      }
    } catch (e) {}
    return fallback;
  }
  function msg(text, cls) {
    try { if (typeof setMsg === 'function') setMsg(text, cls); } catch (e) {}
  }
  function currentId() { var a = $('algo'); return a ? String(a.value || '') : ''; }
  function parse() {
    var m = /^([a-z0-9]+)-obf-(.+)$/.exec(currentId());
    return m ? { lang: m[1], variant: m[2] } : null;
  }
  function engine(p) {
    if (!p) return null;
    if (root.OBF && root.OBF.engines && root.OBF.engines[p.lang]) return root.OBF.engines[p.lang];
    

    if (p.lang === 'lua' && root.LUAOBF && typeof root.LUAOBF.obfuscate === 'function') {
      return { obfuscate: root.LUAOBF.obfuscate, LABEL: root.LUAOBF.LABEL,
               ext: 'lua', group: 'Lua 混淆', seedFor: root.LUAOBF.seedFor };
    }
    return null;
  }
  function parsedEngine() {
    var p = parse(), e = engine(p);
    return e ? { p: p, e: e } : null;
  }

  function syncUI() {
    try {
      var p = $('luaObfPanel');
      if (p && p.classList) p.classList.toggle('hidden', !parsedEngine());
      var st = $('luaOutState');
      if (st) {
        st.textContent = saveHandle
          ? t('lua.picked', '已选择输出文件，混淆结果将直接写入')
          : t('lua.nopick', '未选择（点右侧按钮指定位置；否则由浏览器下载对话框选择）');
      }
    } catch (e) {}
  }

  function hookI18n() {
    if (hooked) return true;
    if (!root.I18N || typeof root.I18N.onChange !== 'function') return false;
    root.I18N.onChange(syncUI);
    hooked = true;
    return true;
  }

  function defaultName(eng) {
    var el = $('luaOutName');
    var n = el && el.value ? String(el.value).trim() : '';
    if (!n) n = 'obfuscated.' + (eng.ext || 'txt');
    var ext = eng.ext || 'txt';
    if (!new RegExp('\\.' + ext + '$', 'i').test(n)) n += '.' + ext;
    return n.replace(/[\\/:*?"<>|]/g, '_');
  }

  async function writeOut(bytes, name) {
    if (saveHandle && typeof saveHandle.createWritable === 'function') {
      var w = await saveHandle.createWritable();
      await w.write(new Blob([bytes], { type: 'text/plain;charset=utf-8' }));
      await w.close();
      return 'handle';
    }
    var blob = new Blob([bytes], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    if (document.body && document.body.appendChild) {
      document.body.appendChild(a);
      if (a.click) a.click();
      if (document.body.removeChild) document.body.removeChild(a);
    }
    setTimeout(function () { try { URL.revokeObjectURL(a.href); } catch (e) {} }, 1000);
    return 'download';
  }

  

  function makeRandomNames(param, count) {
    var P = {}, re = /([A-Za-z_][A-Za-z0-9_]*)\s*=\s*/g, m, keys = [];
    var s = String(param || '');
    while ((m = re.exec(s))) keys.push({ k: m[1].toLowerCase(), st: m.index, s: re.lastIndex });
    for (var i = 0; i < keys.length; i++) {
      var e = (i + 1 < keys.length) ? keys[i + 1].st : s.length;
      P[keys[i].k] = s.slice(keys[i].s, e).trim().replace(/^[,\s;]+|[,\s;]+$/g, '');
    }
    
    var seedNum = null;
    if (P.seed && /^(0x[0-9a-fA-F]+|\d+)$/.test(P.seed)) {
      seedNum = parseInt(P.seed, 10) >>> 0;
    }
    var chars = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
    var out = [], q, j, k, buf;
    function nextByte() {
      if (seedNum !== null) {
        seedNum = (Math.imul(seedNum, 1664525) + 1013904223) >>> 0;
        return (seedNum >>> 16) & 0xff;
      }
      if (typeof lsctRandomBytes === 'function') return lsctRandomBytes(1)[0];
      if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
        var a = new Uint8Array(1); crypto.getRandomValues(a); return a[0];
      }
      throw new Error('随机数不可用：需要 crypto.getRandomValues');
    }
    for (q = 0; q < count; q++) {
      buf = '_';
      for (j = 0; j < 5; j++) { k = nextByte() % chars.length; buf += chars.charAt(k); }
      out.push(buf);
    }
    return out.join(',');
  }

  function hasNameParam(param) {
    return /\b(?:names|prefix|rename)\s*=/.test(String(param || ''));
  }

  async function run() {
    if (running) return;                 
    var pe = parsedEngine();
    if (!pe) return;
    running = true;
    var eng = pe.e, v = pe.p.variant;
    var bytes = null;
    try {
      bytes = (typeof getInputBytes === 'function') ? getInputBytes() : null;
    } catch (e) { bytes = null; }
    if (!bytes || !bytes.length) {
      
      running = false;
      msg(t('lua.err.noinput', '请先载入源码文件，或在输入区粘贴代码'), 'err'); return;
    }
    var label = (eng.LABEL && eng.LABEL[v]) || v, name = defaultName(eng);
    try {
      

      var peField = $('param');
      var param = peField ? String(peField.value || '') : '';
      
      var seed = (typeof eng.seedFor === 'function') ? eng.seedFor(v) : undefined;
      var out = eng.obfuscate(bytes, v, label, seed);
      if (!out || !out.length) { msg(t('lua.err.empty', '混淆结果为空'), 'err'); return; }

      var nameNote = '';
      var spec = param;
      
      if (!hasNameParam(param) && pe.p.lang === 'lua') {
        spec = 'names=' + makeRandomNames(param, 16);
        nameNote = ' · 变量名已随机';
      }
      if (spec && root.OBF && typeof root.OBF.applyNames === 'function') {
        var txt;
        try { txt = new TextDecoder('utf-8').decode(new Uint8Array(out)); }
        catch (e) { txt = null; }
        if (txt !== null) {
          

          var renamed = root.OBF.applyNames(txt, spec, pe.p.lang);
          var rep = renamed && renamed.report;
          if (rep && rep.changed) {
            var enc = new TextEncoder();
            out = enc.encode(renamed.text);
            if (hasNameParam(param)) {
              var mp = rep.map || {}, ks = Object.keys(mp);
              if (ks.length) nameNote = ' · 已改名 ' + ks[0] + '→' + mp[ks[0]] +
                (ks.length > 1 ? ' 等 ' + ks.length + ' 个' : '');
            }
          } else if (hasNameParam(param)) {
            nameNote = rep && rep.noAux
              ? ' · 该语言产物不含可改名的辅助变量（参数未生效）'
              : (rep && rep.notes.length
                 ? ' · 变量名参数未生效（' + rep.notes[0] + '）'
                 : ' · 变量名参数未生效');
          }
        }
      }

      var how = await writeOut(out, name);
      var o = $('output');
      if (o) {
        o.value = t('lua.report', 'Algorithm: {a}\nInput: {i} bytes\nOutput: {o} bytes\nSaved as: {f}\n\nThe obfuscated source was written to a file; it is not shown here on purpose.')
          .replace('{a}', label).replace('{i}', String(bytes.length))
          .replace('{o}', String(out.length)).replace('{f}', name)
          + (nameNote ? '\n' + nameNote.replace(/^ · /, '') : '');
      }
      var done = how === 'handle'
        ? t('lua.saved', '已写入所选文件：') + name
        : t('lua.downloaded', '已开始下载：') + name + t('lua.tail', '（由浏览器保存对话框选择位置）');
      msg(done + ' · ' + (eng.group || '') + ' · ' + label + ' · ' + bytes.length + ' → ' + out.length + ' 字节' + nameNote, 'ok');
    } catch (e) {
      msg(t('lua.err.fail', '混淆失败：') + (e && e.message ? e.message : String(e)), 'err');
      var oe = $('output'); if (oe) oe.value = '';   
    } finally {
      running = false;
    }
  }

  function init() {
    var sel = $('algo');
    if (sel && sel.addEventListener) sel.addEventListener('change', syncUI);
    var pick = $('btnPickLuaOut');
    if (pick && pick.addEventListener) {
      pick.addEventListener('click', async function () {
        var pe = parsedEngine();
        if (!pe) return;
        if (!root.showSaveFilePicker) {
          msg(t('lua.nopicker', '当前浏览器不支持直接选择保存路径；点【加密】后由下载对话框选择位置。'), 'warn');
          return;
        }
        try {
          var ext = pe.e.ext || 'txt';
          var accept = {};
          accept['text/plain'] = ['.' + ext];
          saveHandle = await root.showSaveFilePicker({
            suggestedName: defaultName(pe.e),
            types: [{ description: (pe.e.group || 'Source') + ' source', accept: accept }]
          });
          syncUI();
          msg(t('lua.pickok', '输出文件已选定，点【加密】即可写入。'), 'ok');
        } catch (e) {
          syncUI();   
        }
      });
    }
    
    document.addEventListener('click', function (e) {
      var target = e && e.target;
      var btn = target && target.id === 'btnEnc' ? target
        : (target && target.closest ? target.closest('#btnEnc') : null);
      if (!btn || !parsedEngine()) return;
      if (e.preventDefault) e.preventDefault();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      else if (e.stopPropagation) e.stopPropagation();
      run();
    }, true);

    syncUI();
    if (!hookI18n()) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookI18n);
      else setTimeout(hookI18n, 0);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
