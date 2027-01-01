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
