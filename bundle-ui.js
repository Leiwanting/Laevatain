/* bundle-ui.js —— 自动生成，请勿手工编辑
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
 * 算法选择器：九大分类折叠 + 顶部模糊搜索 + 搜索历史
 *
 * 设计要点：
 *  1. 原生 <select id="algo"> 保留但隐藏，作为"唯一状态源"。
 *     所有既有逻辑（读 value、派发 change）不受影响。
 *  2. 分类可折叠；带 subs 的分类按语言/类型再细分（代码混淆按语言分）。
 *  3. 搜索框位于面板最顶部，支持直接子串匹配与模糊（子序列）匹配。
 *  4. 历史搜索持久化到 localStorage，最多 8 条。
 * ============================================================ */

var ALGO_CATS = [
  {
    id: 'c-enc', name: '编码与古典密码', en: 'Encoding & Classical',
    subs: [
      /* ⚠ 这里曾经用 ids 白名单逐个列举，结果新增的 base45/base62/bech32/cbor 等
         13 个编码算法没进白名单，静默掉进「其他」。改成 byGroup 后自动收录。 */
      { id: 'c-enc-1', name: '编码', en: 'Encoding', byGroup: ['编码'] },
      { id: 'c-enc-2', name: '古典密码', en: 'Classical', byGroup: ['古典密码'] },
      /* 「其他」只作兜底。只要下面每个 group 都有归属，它就应该是空的；
         非空 = 有算法的 group 没被任何分类收下，属于 bug，见 algoCatOf 末尾的告警。 */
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
  /* 注意有两个 group 都叫「后量子」系：『后量子密码』(41) 与『后量子』(3, Falcon)。
     只写前者会让 Falcon 静默掉进「其他」，两个都要收。 */
  { id: 'c-pqc',   name: '后量子密码',         en: 'Post-Quantum (PQC)',
    byGroup: ['后量子密码', '后量子'] },
  { id: 'c-mpc',   name: '分布式与门限密码',   en: 'Distributed & Threshold (MPC)',
    byGroup: ['分布式与门限密码'] },
  { id: 'c-util',  name: '校验和与工具',       en: 'Checksums & Tools',
    byGroup: ['校验和', '密钥工具'] },
  /* 【第 180 / 185 批】源码混淆：不属于密码算法，但走同一套条目/文件输出机制。
     按「语言/类型」再分一层子分类，条目名因此不必再带「Lua 混淆 · 」前缀。
     ⚠ 新增语言（如 JS 混淆）必须同时在这里加一个 sub 并写 byGroup，
       否则 algoCatOf 会把它推给 fallback，并记入 ALGO_PICK.unmapped。
     ⚠ 顶层 byGroup 故意不写：有 subs 时若 sub 未匹配却让顶层收下，会返回
       sub:null；渲染只遍历 bucket[cat|sub.id]，这批条目将静默消失。 */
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
      /* b198：四门新语言，全部先过真解释器实跑裁判才上架 */
      { id: 'c-obf-perl', name: 'Perl 混淆',  en: 'Perl Obfuscation',  byGroup: ['Perl 混淆'] },
      { id: 'c-obf-tcl',  name: 'Tcl 混淆',   en: 'Tcl Obfuscation',   byGroup: ['Tcl 混淆'] },
      { id: 'c-obf-awk',  name: 'Awk 混淆',   en: 'Awk Obfuscation',   byGroup: ['Awk 混淆'] },
      { id: 'c-obf-sql',  name: 'SQL 混淆',   en: 'SQL Obfuscation',   byGroup: ['SQL 混淆'] },
      { id: 'c-obf-make', name: 'Makefile 混淆', en: 'Makefile Obfuscation', byGroup: ['Makefile 混淆'] },
      { id: 'c-obf-jq',   name: 'jq 混淆',     en: 'jq Obfuscation',     byGroup: ['jq 混淆'] },
      { id: 'c-obf-sed',  name: 'sed 混淆',    en: 'sed Obfuscation',    byGroup: ['sed 混淆'] },
      /* b211：反混淆与混淆共用文件输出通道，但方向相反，单独一个子分类；
         c-obf 有 subs 时顶层 byGroup 故意不写，不加这个 sub 会掉进「其他」。 */
      { id: 'c-obf-de',   name: '反混淆',      en: 'De-obfuscation',     byGroup: ['反混淆'] }
    ] }
];

/* 按 id 的强制归类，优先级高于 byGroup。
 * 只放「按 group 会归错」的少数项：
 *   frost/gg20 的 group 是『非对称加密』，但它们属于门限密码；
 *   x25519 的 group 是『密钥工具』，但它本质是曲线算法。
 * ⚠ 历史上这里用 ids 白名单逐个列举，新增算法忘了加就静默掉进「其他」，
 *   一度有 23 个项目被误分。改成 group 驱动后不再有这个问题。 */
var ALGO_CAT_OVERRIDE = {
  'frost': { cat: 'c-mpc', sub: null },
  'gg20':  { cat: 'c-mpc', sub: null },
  'x25519': { cat: 'c-ec', sub: null }
};

var ALGO_CAT_FALLBACK = { cat: 'c-enc', sub: 'c-enc-3' };

var ALGO_PICK = {
  open: {},          /* 分类 id -> 是否展开 */
  subOpen: {},       /* 子分类 id -> 是否展开 */
  history: [],       /* 搜索历史 */
  recent: [],        /* 最近使用的算法 id */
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
  /* 走到这里说明有个 group 没被任何分类收下。
     以前只是静默塞进「其他」，AEAD 那 8 个就这么藏了很久。现在记下来。 */
  if (typeof ALGO_PICK !== 'undefined' && ALGO_PICK) {
    ALGO_PICK.unmapped = ALGO_PICK.unmapped || [];
    ALGO_PICK.unmapped.push(id + ' [' + group + ']');
  }
  return ALGO_CAT_FALLBACK;
}

/* mode='sub' 时只做连续子串匹配，不退化成子序列。
   子序列（x..c..b 按序出现即可）对短词毫无区分度：
   搜 "xcb" 会在 SPAKE2+ / CRC64 的说明文字里按序凑出 x、c、b，
   于是无关算法也进了结果。规定：
     · 查询长度 < 4   → 一律只子串（短词子序列必是噪声）
     · info 长文本    → 一律只子串（同上）
     · 分类名         → 一律只子串（名字本来就短，无需子序列）
     · id 内部标识    → 一律只子串。id 是内部名（如 spake2p-register），
       用户不会按"隔字母挑"的方式输它，却极易被子序列凑中：
       搜 aegis 命中 spake2p-register（s·e·g·i·s 在 id 里按序存在），
       搜 seed 命中 nacl-sealedbox-enc（s·e·e·d）。这类结果全是噪声。
       用户真按 id 搜时基本是完整输入，子串足够。
   只有 name 在查询 ≥4 字符时才保留子序列模糊能力（如 "aes2"）。 */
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
  /* info 是长文本，只认连续子串，且封顶以免盖过真正的名字命中 */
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
  /* 渲染目标必须是内层 #algoList：若直接清空 #algoPanel，
     会把顶部的搜索框与历史记录一起删掉。 */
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
    /* 相对阈值：只保留与最佳命中同量级的结果。
       否则"搜到一堆只沾边的"会淹没真正要找的那个。
       0.2 太松，会把 info 命中（上限 300）连同名字精确命中一起留下：
       搜 hmac 时 CRC32 / PBKDF2 也进了列表（它们的说明文字里含 hmac）。
       改成 0.45 后，只要有名字级命中（≥900），说明级命中自然被筛掉；
       而纯说明命中（如搜 kyber 找到 ML-KEM）时 top 本身就是 300，仍可保留。 */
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
  ALGO_PICK.unmapped = [];          /* 每次重算，反映当前 ALGOS 的真实状态 */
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
      if (!total) return;                       /* 空分类不显示 */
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
              if (!list.length) return;          /* 空子分类不显示 */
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
  if (sel.value !== id) {                     /* 极端情况：选项不存在 */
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

  /* 幂等：重复调用只重绘，不再挂第二套监听器。
     否则点击按钮时两个 handler 依次执行（开→关），面板永远打不开。 */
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
/* ui_splash.js —— 开屏动画：六芒星魔法阵 + 雪花飘落 + 进度条
 *
 * 设计要点（改动前请先读）：
 * 1. 零依赖、纯 DOM + Canvas。容器由本文件自建，index.html 只需 <script> 引一行。
 *    放在 body 末尾加载即可——此时同步脚本已跑完，ALGOS 通常已就绪。
 * 2. 每次启动都播（约 2s），点击/按键可跳过，2s 后自动淡出移除。
 *    不写 localStorage：本批选择是「每次启动都播」。
 * 3. 进度条不是纯装饰：它反映「算法表是否就绪」这一真实状态。
 *    未就绪时最多推进到 90%，就绪后才允许到 100%，随后才关闭。
 *    这样即使某次初始化慢，也不会出现「进度条已满但页面还没准备好」。
 * 4. 几何与进度做成不依赖 DOM 的纯函数（Splash.geom / Splash.nextProgress），
 *    测试可直接调用断言，不需要浏览器。
 * 5. 尊重系统「减少动态效果」：开启时不跑 rAF、不旋转、进度直跳 100%，
 *    并缩短到 600ms 后关闭。
 * 6. 关闭后必须真正从 DOM 移除并解锁滚动——残留的覆盖层会让整页点不动，
 *    这类 bug 不报错、只有上手才发现。
 */
(function () {
  'use strict';

  var DURATION = 2000;      /* 正常时长 */
  /* 减少动态效果时也别一闪而过：原来 600ms 太短，用户还没意识到就消失了，
     反馈是"开屏没触发"。延长到 1.1s 且照样画雪花，只是不做动画。 */
  var DURATION_REDUCED = 1100;
  var FADE = 320;           /* 淡出时长 */
  /* 雪花密度：SNOW_DENSITY 是"每片雪花摊到多少 px²"，越小越密。
     原来取 11000，手机上 400×800 只算出 29 片，稀得看不出在下雪。 */
  var SNOW_MAX = 340;       /* 雪花上限 */
  var SNOW_DENSITY = 2600;

  var el = null;            /* 覆盖层根元素 */
  var raf = 0;
  var timer = 0;
  var closed = false;
  var prev = 0;             /* 上一帧进度，保证单调不减 */
  var t0 = 0;
  var snow = null;          /* canvas 上下文与粒子 */
  var lastErr = '';         /* 上一次失败原因，供 _diag() 与界面提示 */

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
    /* 产品全称是专有名词，十二门语言同一串，不做翻译 */
    try { if (window.I18N && window.I18N.t) return window.I18N.t('app.full'); } catch (e) {}
    return "Laevatain_sky's Cryptography Toolbox";
  }

  /* ---------- 纯函数：六芒星几何 ---------- */

  /* 六芒星不是「两个三角形」，而是 12 个顶点连成的一整个星形轮廓：
       外顶点 6 个，半径 R，角度 -90 + 60i（尖角，正上方起）
       内顶点 6 个，半径 R/√3，角度 -90 + 30 + 60i（两三角的交点）
     内顶点半径取 R/√3 是正六芒星的准确值（Wolfram MathWorld: Hexagram，
     「穿过三角形交点的圆的半径」= R/√3 ≈ 0.577R）。取 R/2 会画成
     一个偏瘦的星，看着就"不对劲"。
     返回 12 个 [x,y]，外内交替。 */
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

  /* 12 点轮廓 → 单条闭合 path。一整条，不是两个三角各自成 path。 */
  function starPath(cx, cy, R) {
    var p = geom(cx, cy, R), d = '';
    for (var i = 0; i < p.length; i++) {
      d += (i === 0 ? 'M' : 'L') + p[i][0] + ' ' + p[i][1];
    }
    return d + 'Z';
  }

  /* 内接正六边形：六个内顶点连起来。魔法阵里它常作为内层边界。 */
  function hexPath(cx, cy, R) {
    var rIn = R / SQRT3, d = '';
    for (var i = 0; i < 6; i++) {
      var a = (-90 + 30 + i * 60) * Math.PI / 180;
      var x = round(cx + rIn * Math.cos(a)), y = round(cy + rIn * Math.sin(a));
      d += (i === 0 ? 'M' : 'L') + x + ' ' + y;
    }
    return d + 'Z';
  }

  /* 兼容旧测试：返回「向上三角 / 向下三角」两组顶点。
     仅供断言使用，绘制一律走 starPath —— 界面上不再出现两个独立三角。 */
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

  /* ---------- 纯函数：进度 ---------- */

  /* 单调不减；未就绪封顶 90%；时间到即为 1。 */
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

  /* ---------- 雪花：真实的六角分支晶体 ---------- */

  /* 原来是 g.arc() 画的圆点，那不是雪花，是"白点雨"。
     真实雪花是六重对称的枝晶：一条主枝 + 两侧对称分出的侧枝，
     侧枝与主枝固定成 60°（这就是雪花为什么都是六角形的物理原因）。
     这里按这个结构画：主枝 + 3 组侧枝 + 末端分叉。

     性能：每片直接描线要 ~18 条线段，90 片 × 60fps 太重。
     改为一次性预渲染 4 种形态到离屏 canvas，运行时只 drawImage + 旋转。 */
  var FLAKE_PX = 72;                 /* 离屏雪花画布边长 */
  var FLAKE_VARIANTS = 4;

  /* spark=true 时画"远景版"：六条粗主线 + 每枝中部一对粗短侧枝 + 中心亮点。
     为什么需要两套：精细枝晶的线宽约 1.6px（基于 72px 画布），缩到 5~6px
     显示时线宽只剩约 0.1px，远景的雪会整体"淡到消失"，密度提上去也白提。
     远景改用粗线六角星，缩到极小仍然成形，且一眼仍是六角雪晶。 */
  function renderFlake(variant, spark) {
    var cv;
    try { cv = document.createElement('canvas'); } catch (e) { return null; }
    if (!cv || typeof cv.getContext !== 'function') return null;
    cv.width = FLAKE_PX; cv.height = FLAKE_PX;
    var g = cv.getContext('2d');
    if (!g) return null;

    var c = FLAKE_PX / 2;
    var arm = c * 0.92;              /* 主枝长度 */
    /* 侧枝位置（占主枝比例）随形态变化，制造出不同雪花 */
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

      /* 侧枝：与主枝成 ±60° */
      for (var j = 0; j < joints.length; j++) {
        var f = joints[j];
        if (variant === 3 && j === 2) continue;   /* 形态 4 少一组，更像针状雪晶 */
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

      /* 末端 V 形分叉。夹角同样取 60°：真实雪晶的每次分枝都保持 60°，
         这由冰晶六方晶格的对称性决定，写成 55° 看着就"不像雪花"。 */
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
    /* 中心小六边形，模拟雪晶核 */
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

  /* 雪花数量：按面积给密度，再受 SNOW_MAX 封顶。抽成纯函数便于测试断言
     ——"不够密"这类观感问题，只有能算出具体片数才不会反复靠肉眼调。 */
  function snowCount(w, h) {
    return Math.max(70, Math.min(SNOW_MAX, Math.round(w * h / SNOW_DENSITY)));
  }

  /* 单个雪花的参数：按 q∈[0,1) 分成远/中/近三档。
     远景小、淡、慢且数量占多数（密度靠它们撑起来），近景大、亮、快（制造纵深）。
     三档混用同一套参数会糊成一片白。 */
  function flakeSpec(q) {
    var size, v, a, far;
    if (q < 0.70) {                       /* 远景 70% */
      far = 1; size = 5 + Math.random() * 7;   v = 7 + Math.random() * 14;
      a = 0.20 + Math.random() * 0.26;
    } else if (q < 0.93) {                /* 中景 23% */
      far = 0; size = 11 + Math.random() * 9;  v = 18 + Math.random() * 20;
      a = 0.42 + Math.random() * 0.26;
    } else {                              /* 近景 7% */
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

    /* 预渲染 4 种雪花形态，近景一套精细枝晶 + 远景一套粗线六角星 */
    var tiles = [];
    var tilesFar = [];
    for (var v = 0; v < FLAKE_VARIANTS; v++) {
      var t = renderFlake(v, false);
      if (t) tiles.push(t);
      var tf = renderFlake(v, true);
      if (tf) tilesFar.push(tf);
    }
    /* 一张都渲染不出来（极端老 WebView / 隐私模式）时退回圆点，
       保证"有雪"而不是"一片空白"。 */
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
        size: size,                          /* 显示边长 px */
        v: v,                                /* 下落 px/s */
        drift: 3 + size * 0.28,              /* 横向漂移幅度 px */
        ph: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,    /* 初始朝向 */
        spin: (Math.random() - 0.5) * 0.5,   /* 自旋 rad/s，真实雪花翻滚很慢 */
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
        /* 兜底：圆点 */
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

  /* ---------- 构建 DOM ---------- */

  function build() {
    if (el) return el;
    lastErr = '';
    /* 状态复位：closed / prev / t0 是模块级的，上一次开屏关闭后不会自动清零。
       不复位的话，第二次调用 build+start 时 finish() 会在入口直接 return，
       覆盖层建出来却永远关不掉——页面看得见点不动，且不报任何错。 */
    closed = false; prev = 0; t0 = 0;

    var root = document.createElement('div');
    root.className = 'splash';
    root.id = 'splash';
    /* 关键定位写成内联样式，不依赖 style.css。
       原因：开屏层是 appendChild 到 body 末尾的，一旦 CSS 没生效（文件未加载、
       或老 WebView 不认 inset 简写而丢弃整条声明），它就只剩 position:fixed
       而无任何偏移，停在文档流最末尾——页面很长时用户只看得到顶部，
       表现正是"开屏没触发"。内联样式保证无论 CSS 成败都铺满视口。 */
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
    /* 同上：canvas 的定位也内联，避免 CSS 未生效时尺寸塌成 0 而看不到雪花 */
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

    /* 魔法阵：外环（刻度 + 符文小星）/ 内圈 / 中心六芒星 / 内接六边形 / 核心 */
    var svgns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgns, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    /* 关键坑：SVG 元素的 className 是只读的 SVGAnimatedString，
       `svg.className = 'x'` 在 Chrome / Safari / Firefox 上都会抛 TypeError。
       必须走 setAttribute('class', ...)。
       这条曾被 try/catch 静默吞掉，导致开屏层根本没建成、界面上完全无感。 */
    svg.setAttribute('class', 'splash-hex');
    svg.setAttribute('aria-hidden', 'true');

    /* 魔法阵是装饰：任何一步失败都不能拖垮开屏本体（名字 + 进度条）。 */
    try {
      function el2(tag, attrs, cls) {
        var n = document.createElementNS(svgns, tag);
        for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, String(attrs[k]));
        if (cls) n.setAttribute('class', cls);
        return n;
      }

      /* --- 外环：双圈 + 刻度 + 六个符文小星（缓慢反向，制造层次） --- */
      var outer = el2('g', {}, 'splash-outer');
      [95, 89].forEach(function (r, i) {
        outer.appendChild(el2('circle', { cx: 100, cy: 100, r: r }, 'splash-ring' + (i ? ' splash-ring-dash' : '')));
      });
      /* 两圈之间的刻度：36 条短线 */
      var ticks = el2('g', {}, 'splash-ticks');
      /* 循环变量不能叫 t：模块级已有 i18n 翻译函数 t()，var 提升会把整个
         build() 里的 t 遮蔽成数字，随后 t('splash.init') 直接抛
         "t is not a function"，整个开屏被降级成最小层。 */
      for (var ti = 0; ti < 36; ti++) {
        var ta = (ti * 10) * Math.PI / 180;
        var r0 = 89.5, r1 = 95;
        ticks.appendChild(el2('line', {
          x1: round(100 + Math.cos(ta) * r0), y1: round(100 + Math.sin(ta) * r0),
          x2: round(100 + Math.cos(ta) * r1), y2: round(100 + Math.sin(ta) * r1)
        }));
      }
      outer.appendChild(ticks);

      /* 六个符文小六芒星，坐在外环与内圈之间（所罗门魔法圆的常见布法） */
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

      /* --- 主体：顺时针旋转的六芒星 + 内圈 + 内接六边形 + 核心 --- */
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

  /* ---------- 生命周期 ---------- */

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

  /* 能力检测：只保留真正必需的能力。
     判据刻意选 createElementNS —— 测试用的 mock DOM 没有它，因此不会在套件里
     留下定时器拖慢回归；而真实浏览器/微信 WebView 一定有。
     注：原来这里还硬性要求 requestAnimationFrame。缺 rAF 就该完全不开屏的判断
     过于武断——个别老 WebView 未必暴露它，结果用户完全看不到开屏。
     现在改为缺 rAF 时用 setTimeout 驱动（见 tick()），宁可慢一点也不缺席。 */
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

  /* rAF 缺失时的兜底驱动：用定时器模拟 ~16ms 一帧 */
  function tick(fn) {
    if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(fn);
    return setTimeout(function () { fn(Date.now()); }, 32);
  }
  function untick(id) {
    if (!id) return;
    if (typeof cancelAnimationFrame === 'function') { try { cancelAnimationFrame(id); } catch (e) {} }
    clearTimeout(id);
  }

  /* 最小核心层：只含名字与进度条，不碰 canvas 与 SVG。
     当 build() 因任何原因失败时兜底——开屏是"有没有"的问题，
     不是"好不好看"的问题，宁可朴素也必须出现。 */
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
      /* 不再静默吞掉：记录原因，再退到最小核心层保证开屏一定出现 */
      lastErr = 'build: ' + (e && e.message || e);
      try { console.error('[splash] build 失败，已降级：', lastErr); } catch (e2) {}
      try { buildMinimal(); } catch (e3) { lastErr += ' | minimal: ' + (e3 && e3.message || e3); return; }
    }
    try { document.body.style.overflow = 'hidden'; } catch (e) {}

    /* 语言切换后重刷文案（开屏只在启动时可见，但保持一致性） */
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

    /* 雪花与跳过绑定对所有模式都生效 —— 原来减少动态效果时直接 return，
       既没有雪花、又只有 600ms，用户反馈就是"根本没看到开屏"。 */
    /* 雪花同样是装饰：canvas 上下文拿不到（隐私模式、老 WebView）时不能连累本体 */
    try {
      snow = (el && el.cv) ? buildSnow(el.cv) : null;
      if (snow) drawSnow(snow, 0.016, 0);
    } catch (e) { snow = null; lastErr = lastErr || ('snow: ' + (e && e.message || e)); }

    el.root.addEventListener('click', onSkip, false);
    try {
      window.addEventListener('keydown', onSkip, false);
    } catch (e) {}

    if (reduceMotion()) {
      /* 不跑动画循环、三角不旋转，但仍要看得见：进度直达 100%，
         按缩短后的时长关闭（1.1s），避免出现"完全没看到"的错觉。 */
      setProgress(1);
      timer = setTimeout(finish, DURATION_REDUCED);
      return;
    }

    /* 兜底：即使 rAF 不跑（后台标签页）也必须关掉，否则整页被盖住 */
    timer = setTimeout(finish, el.dur + 1200);

    raf = tick(frame);
  }

  /* 对外只暴露被保护过的入口：任何异常都不允许冒泡到页面，
     更不允许留下一个盖住整页却关不掉的覆盖层。 */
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
    /* 测试用：不经过 DOM 直接验几何与进度语义 */
    _state: function () { return { closed: closed, prev: prev }; },
    /* 诊断：上一次失败原因与当前是否已挂载，界面可据此给出可见提示 */
    /* 测试用：雪花密度与分层参数，纯函数 */
    snowCount: snowCount,
    flakeSpec: flakeSpec,
    /* 诊断：上一次失败原因与当前是否已挂载，界面可据此给出可见提示 */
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
/* ui_toast.js —— 轻提示（Toast）
 *
 * 设计要点：
 * 1. 不依赖任何框架，纯 DOM；容器由本文件自建，index.html 不需要预埋节点。
 * 2. 同一时刻最多堆 3 条，超出先摘最旧的，避免刷屏。
 * 3. 错误类停留更久（4.2s），普通提示 2.6s；鼠标悬停暂停自动关闭。
 * 4. 自动桥接主逻辑的 #msg：短文本（≤60 字符）的成功/失败提示会顺带弹一次 Toast，
 *    长文本（自检报告等）不弹——那类信息该留在页面上慢慢看。
 *    桥接用 MutationObserver，因此不需要改动 Encryption_and_decryption_logic.js。
 * 5. 尊重系统「减少动态效果」设置：开启时不播放滑入动画。
 */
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
    tx.textContent = msg;      /* 用 textContent，绝不 innerHTML：杜绝消息内容注入 */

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
    /* 悬停暂停：鼠标移入取消计时，移出重新计时 */
    el.addEventListener('mouseenter', function () { if (timer) { clearTimeout(timer); timer = null; } });
    el.addEventListener('mouseleave', function () { if (!timer && life > 0) timer = setTimeout(close, 900); });

    return { close: close, el: el };
  }

  /* 桥接 #msg：把主逻辑的短提示也弹一次 Toast */
  function bridge() {
    var m = document.getElementById('msg');
    if (!m || typeof MutationObserver === 'undefined') return;
    var last = '';
    var ob = new MutationObserver(function () {
      var txt = (m.textContent || '').trim();
      if (!txt || txt === last) return;
      last = txt;
      if (txt.length > 60) return;                 /* 长报告不弹 */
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
/* ui_sidebar.js —— 左侧边栏：语言切换 + 页面导航
 *
 * 设计要点：
 * 1. 结构由本文件自建（不要求 index.html 预埋），只要求页面里有 <body>。
 * 2. 移动端：从左侧滑出 + 半透明遮罩；桌面端同样可用，不强行常驻，避免挤压内容区。
 * 3. 语言列表读 window.I18N.LANGS，不在这里硬编码语言名——加语言只改 i18n.js 一处。
 * 4. 关闭方式三种：关闭按钮、点遮罩、按 Esc；切换语言后自动收起并弹 Toast。
 * 5. 导航项是「滚动到 + 展开 <details>」，不是路由跳转——本页没有路由。
 *    目标元素不存在时静默跳过，不报错。
 */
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
    /* 手动播放开屏：既是入口，也是排查手段——用户可主动触发，
       不必靠刷新碰运气，也能立刻确认开屏到底是"没触发"还是"闪太快没看见"。 */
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

    /* --- 头部 --- */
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

    /* --- 语言区 --- */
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

    /* --- 导航区 --- */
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

    /* --- 说明 --- */
    var note = document.createElement('p');
    note.className = 'side-note';
    note.setAttribute('data-i18n', 'side.note');
    note.textContent = t('side.note');

    bar.appendChild(head);
    bar.appendChild(langWrap);
    bar.appendChild(navWrap);
    bar.appendChild(note);

    /* --- 打开按钮 --- */
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'side-fab';
    fab.id = 'sideFab';
    fab.setAttribute('aria-label', 'menu');
    /* 优先用可形变的 SVG 图标；Morph 不可用（或 mock DOM 环境）时退回原来的 CSS 竖条 */
    fabIcon = (window.Morph && window.Morph.mount) ? window.Morph.mount(fab, 'menu') : null;
    if (!fabIcon) fab.innerHTML = '<span class="side-fab-bars"></span>';
    var fabTx = document.createElement('span');
    fabTx.className = 'side-fab-tx';
    fabTx.setAttribute('data-i18n', 'side.open');
    fabTx.textContent = t('side.open');
    fab.appendChild(fabTx);

    document.body.appendChild(mask);
    document.body.appendChild(bar);
    /* 打开按钮的位置：优先放进顶栏预埋的 #sideFabHost（用户要求的顶栏最左位置）。
       找不到占位容器时退回挂在 body 上，保持旧行为，不报错。 */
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
                /* 开屏"点了没反应"曾是最难排查的一类故障：内部异常被吞掉、
                   界面完全无感。现在播完立刻自检，失败就把原因显示出来。 */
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
    if (!el) return;                                  /* 目标不存在就静默跳过 */
    if (item.open && el.tagName === 'DETAILS') el.open = true;
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      el.scrollIntoView();                            /* 老浏览器没有 smooth 选项 */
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

    /* 语言变化时重建语言按钮的高亮，并把侧边栏文案一起换掉 */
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
/* ui_tooltip.js —— 气泡提示（Tooltip）
 *
 * 设计要点：
 * 1. 触发方式：给任意元素加 data-tip="提示文字" 即可，不需要预先注册。
 * 2. 桌面用 hover（延迟 320ms 防抖），键盘用 focus，触摸设备用点击（再点别处关闭）。
 *    触摸端没有 hover，只做 hover 会让手机用户完全看不到提示。
 * 3. 全局只有一个气泡节点，复用，不每次新建。
 * 4. 定位优先放上方，顶部空间不够放下方；左右会被夹在视口内，不会溢出屏幕。
 * 5. 内容走 textContent，不解析 HTML。
 */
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
    /* 先显示再量：隐藏状态下 offsetWidth 为 0，算不出位置 */
    var tw = t.offsetWidth, th = t.offsetHeight;
    var pad = 8;
    var left = r.left + r.width / 2 - tw / 2;
    var top = r.top - th - pad;

    if (top < pad) top = r.bottom + pad;             /* 上方放不下就翻到下方 */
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
      if (touch) return;                              /* 触摸端交给 click 处理 */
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
        hide();                                       /* 点空白收起 */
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
/* ui_lua_obf.js —— 代码混淆的「文件输出」通道（第 186 批已通用化）
 *
 * 文件名保留历史，但逻辑不再只服务 Lua：
 *   - 条目 id 统一 <lang>-obf-<variant>；Lua 档位形如 ^lua-obf-<variant>，通用正则同样覆盖；
 *   - 按前缀解析出语言，查 OBF.engines[lang] 取对应引擎与扩展名；
 *   - 选中任一混淆档 → 显示输出文件面板；点【加密】在捕获阶段拦截，
 *     直接把混淆后的字节写文件；#output 只放一行摘要，绝不放正文。
 *
 * 保存优先用 File System Access API 的 showSaveFilePicker，不支持或被拒绝时
 * 回退到 Blob + a.download（浏览器保存对话框同样是「选择输出文件」）。
 *
 * ⚠ 新增语言只要调 OBF.registerEngine(lang, {...}) 并在 picker 里加一个 sub，
 *   这里不需要改动——硬编码白名单曾让新档位被主逻辑抢走、结果塞进 textarea。
 */
(function (root) {
  'use strict';
  if (typeof document === 'undefined') return;

  var saveHandle = null;
  var hooked = false;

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
    /* 兼容只加载了 Lua 核心、尚无通用引擎表的环境（旧验收脚本的 mini DOM）。
       真实页面里 OBF.engines.lua 一定存在，这条只作兜底。 */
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

  async function run() {
    var pe = parsedEngine();
    if (!pe) return;
    var eng = pe.e, v = pe.p.variant;
    var bytes = null;
    try {
      bytes = (typeof getInputBytes === 'function') ? getInputBytes() : null;
    } catch (e) { bytes = null; }
    if (!bytes || !bytes.length) {
      msg(t('lua.err.noinput', '请先载入源码文件，或在输入区粘贴代码'), 'err'); return;
    }
    var label = (eng.LABEL && eng.LABEL[v]) || v, name = defaultName(eng);
    try {
      /* 多态档每次换随机种子；其余档固定种子，逐字节可复现 */
      var seed = (typeof eng.seedFor === 'function') ? eng.seedFor(v) : undefined;
      var out = eng.obfuscate(bytes, v, label, seed);
      if (!out || !out.length) { msg(t('lua.err.empty', '混淆结果为空'), 'err'); return; }
      var how = await writeOut(out, name);
      var o = $('output');
      if (o) {
        o.value = t('lua.report', 'Algorithm: {a}\nInput: {i} bytes\nOutput: {o} bytes\nSaved as: {f}\n\nThe obfuscated source was written to a file; it is not shown here on purpose.')
          .replace('{a}', label).replace('{i}', String(bytes.length))
          .replace('{o}', String(out.length)).replace('{f}', name);
      }
      var done = how === 'handle'
        ? t('lua.saved', '已写入所选文件：') + name
        : t('lua.downloaded', '已开始下载：') + name + t('lua.tail', '（由浏览器保存对话框选择位置）');
      msg(done + ' · ' + (eng.group || '') + ' · ' + label + ' · ' + bytes.length + ' → ' + out.length + ' 字节', 'ok');
    } catch (e) {
      msg(t('lua.err.fail', '混淆失败：') + (e && e.message ? e.message : String(e)), 'err');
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
          syncUI();   /* 用户取消不算错误，保持回退下载 */
        }
      });
    }
    /* 捕获阶段拦截【加密】：只拦 <lang>-obf-*，其余算法完全不受影响 */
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
