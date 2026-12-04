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
