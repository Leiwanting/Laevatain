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

'use strict';

// I18N Lookup, Dynamic Labels And Algorithm-Info Rendering.
function _t(key, fb) {
  try {
    if (typeof window === 'undefined' || !window.I18N) return fb;
    var v = window.I18N.t(key);
    return (typeof v === 'string' && v !== key) ? v : fb;
  } catch (e) { return fb; }
}

function _tf(key, params, fb) {
  var s = _t(key, fb);
  if (!params) return s;
  for (var k in params) {
    if (Object.prototype.hasOwnProperty.call(params, k)) {
      s = s.split('{' + k + '}').join(String(params[k]));
    }
  }
  return s;
}

var _GRP = { '对称加密': 'grp.sym', '非对称加密': 'grp.asym', '单向哈希': 'grp.hash', '编码': 'grp.enc' };

function _setDynLabel(el, custom, key, fallback) {
  if (!el) return;
  if (custom) {
    el.textContent = custom;
    try { el.setAttribute('data-i18n-off', '1'); } catch (e) {}
  } else {
    try { el.removeAttribute('data-i18n-off'); } catch (e) {}
    el.textContent = _t(key, fallback);
  }
}
function _grp(name) {
  var k = _GRP[name];
  return k ? _t(k, name) : name;
}

function _algoInfoText(a) {
  var raw = a && a.info ? a.info : '';
  if (!raw) return '';
  try {
    if (typeof window !== 'undefined' && window.I18N && typeof window.I18N.algoInfo === 'function') {
      return window.I18N.algoInfo(a.id, raw);
    }
  } catch (e) {  }
  return raw;
}

function _rerenderAlgoInfo() {
  try {
    if (!els || !els.algoInfo) return;
    var a = (typeof currentAlgo === 'function') ? currentAlgo() : null;
    if (a) els.algoInfo.textContent = _algoInfoText(a);
  } catch (e) {}
}

function _rerenderDynamicI18n() {
  
  try { if (typeof refreshSecurity === 'function') refreshSecurity(); } catch (e) {}
  
  try { if (typeof updateModePadUI === 'function') updateModePadUI(); } catch (e) {}
  

  try {
    if (els && els.keyMode && typeof els.keyMode.dispatchEvent === 'function') {
      els.keyMode.dispatchEvent(new Event('change'));
    }
  } catch (e) {}
  
  try {
    if (typeof pendingFile !== 'undefined' && pendingFile && els) {
      if (els.fileInfo) {
        els.fileInfo.textContent = _tf('file.loaded', { n: pendingFile.name, b: pendingFile.bytes.length },
          '已加载：' + pendingFile.name + '（' + pendingFile.bytes.length + ' 字节）');
      }
      if (els.dropText) {
        els.dropText.textContent = _tf('file.picked', { n: pendingFile.name },
          '已选择：' + pendingFile.name + '（点击可重新选择）');
      }
    }
  } catch (e) {}
}

var _i18nHooked = false;
function _hookI18nListeners() {
  if (_i18nHooked) return true;
  if (typeof window === 'undefined' || !window.I18N || typeof window.I18N.onChange !== 'function') return false;
  window.I18N.onChange(_rerenderAlgoInfo);
  window.I18N.onChange(_rerenderDynamicI18n);
  _i18nHooked = true;
  return true;
}
if (!_hookI18nListeners() && typeof document !== 'undefined') {
  var _deferHook = function () { _hookI18nListeners(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', _deferHook);
  else _deferHook();
}

var APP_NAME = "Laevatain_sky's Cryptography Toolbox";
var APP_CODENAME = '';
var APP_TAGLINE = '零外部依赖';
// Build Metadata And Static Group Names.
var BUILD_INFO = { stress: 2222, selfTest: 43 };

(function () {
  function show(msg, line) {
    var el = document.getElementById('globalError');
    if (!el) return;
    el.classList.remove('hidden');
    el.textContent = '脚本错误：' + msg + (line ? '（行 ' + line + '）' : '');
  }
  window.onerror = function (msg, src, line) { show(msg, line); return false; };
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    show('异步错误：' + (r && r.message ? r.message : String(r)), 0);
  });
})();

var textEnc, textDec;
if (typeof TextEncoder === 'function' && typeof TextDecoder === 'function') {
  textEnc = new TextEncoder(); textDec = new TextDecoder('utf-8');
} else {
  textEnc = { encode: function (s) {
    s = String(s == null ? '' : s); var a = [], i, c, c2;
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) {
        c2 = s.charCodeAt(i + 1);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) { c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00); i++; }
      }
      if (c < 0x80) a.push(c);
      else if (c < 0x800) a.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) a.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else a.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return new Uint8Array(a);
  } };
  textDec = { decode: function (b) {
    b = (b && b.length !== undefined && !(typeof b === 'string')) ? new Uint8Array(b) : new Uint8Array(0);
    var out = [], i = 0, c, b2, b3, b4;
    while (i < b.length) {
      c = b[i++];
      if (c < 0x80) { out.push(String.fromCharCode(c)); continue; }
      if (c >= 0xc2 && c <= 0xdf && i < b.length) { b2 = b[i++]; out.push(String.fromCharCode(((c & 31) << 6) | (b2 & 63))); continue; }
      if (c >= 0xe0 && c <= 0xef && i + 1 < b.length) {
        b2 = b[i++]; b3 = b[i++]; c = ((c & 15) << 12) | ((b2 & 63) << 6) | (b3 & 63);
        if (c >= 0x10000) { c -= 0x10000; out.push(String.fromCharCode(0xD800 + (c >> 10), 0xDC00 + (c & 1023))); }
        else out.push(String.fromCharCode(c));
        continue;
      }
      if (c >= 0xf0 && c <= 0xf4 && i + 2 < b.length) {
        b2 = b[i++]; b3 = b[i++]; b4 = b[i++];
        c = ((c & 7) << 18) | ((b2 & 63) << 12) | ((b3 & 63) << 6) | (b4 & 63);
        c -= 0x10000; out.push(String.fromCharCode(0xD800 + (c >> 10), 0xDC00 + (c & 1023)));
        continue;
      }
      out.push('\ufffd');
    }
    return out.join('');
  } };
}

// Byte-String Conversion, Hex/Base64 Codecs And Bit Helpers.
function isByteView(v) {
  return typeof v === 'object' && v !== null && ArrayBuffer.isView(v)
    && Object.prototype.toString.call(v) === '[object Uint8Array]';
}

function strToBytes(s) { return isByteView(s) ? s : textEnc.encode(s); }

function bytesToStr(b) {
  if (isByteView(b)) return textDec.decode(b);
  return String(b === undefined || b === null ? '' : b);
}

var _HEX_CH = (function () {
  var t = new Array(256);
  for (var i = 0; i < 256; i++) t[i] = (i < 16 ? '0' : '') + i.toString(16);
  return t;
})();

var _HEX_U16 = (function () {
  var t = new Uint16Array(512);
  for (var i = 0; i < 256; i++) {
    var h = (i < 16 ? '0' : '') + i.toString(16);
    t[i * 2] = h.charCodeAt(0);
    t[i * 2 + 1] = h.charCodeAt(1);
  }
  return t;
})();
var _HEX_VAL = (function () {
  var t = new Int8Array(256);
  for (var i = 0; i < 256; i++) t[i] = -1;
  for (var i = 0; i < 10; i++) t[48 + i] = i;              
  for (var i = 0; i < 6; i++) { t[97 + i] = 10 + i; t[65 + i] = 10 + i; } 
  return t;
})();
function bytesToHex(bytes) {
  var n = bytes.length;
  if (n === 0) return '';
  var CH = 0x4000, U = _HEX_U16;
  var buf = new Uint16Array(CH * 2);       
  var parts = [], pi = 0;
  for (var i = 0; i < n; i += CH) {
    var end = i + CH; if (end > n) end = n;
    var m = end - i;
    var u = (m === CH) ? buf : new Uint16Array(m * 2);
    for (var j = 0; j < m; j++) {
      var o = bytes[i + j] * 2;
      u[j * 2] = U[o];
      u[j * 2 + 1] = U[o + 1];
    }
    parts[pi++] = String.fromCharCode.apply(null, u);
  }
  return pi === 1 ? parts[0] : parts.join('');
}
function hexToBytes(hex) {
  var src = String(hex), n = src.length, m = 0;
  var vals = new Uint8Array(n);
  for (var i = 0; i < n; i++) {
    var v = _HEX_VAL[src.charCodeAt(i)];
    if (v >= 0) vals[m++] = v;          
  }
  var odd = m & 1;
  var out = new Uint8Array((m + odd) >> 1), k = 0, s = odd ? 1 : 0;
  if (odd) out[k++] = vals[0];          
  for (; s < m; s += 2) out[k++] = (vals[s] << 4) | vals[s + 1];
  return out;
}
function bytesToBase64(bytes) {
  

  var parts = [], pi = 0, CH = 0x8000;
  for (var i = 0; i < bytes.length; i += CH)
    parts[pi++] = String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
  return btoa(pi === 1 ? parts[0] : parts.join(''));
}
function base64ToBytes(b64) {
  var s = String(b64).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  var bin = atob(s);
  var out = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function concatBytes() {
  var i, total = 0;
  for (i = 0; i < arguments.length; i++) total += arguments[i].length;
  var out = new Uint8Array(total), o = 0;
  for (i = 0; i < arguments.length; i++) { out.set(arguments[i], o); o += arguments[i].length; }
  return out;
}

function readU32LE(b, o) { return (b[o] | (b[o+1]<<8) | (b[o+2]<<16) | (b[o+3]<<24)) >>> 0; }
function readU32BE(b, o) { return ((b[o]<<24) | (b[o+1]<<16) | (b[o+2]<<8) | b[o+3]) >>> 0; }
function writeU32LE(v, b, o) { b[o]=v&255; b[o+1]=(v>>>8)&255; b[o+2]=(v>>>16)&255; b[o+3]=(v>>>24)&255; }
function writeU32BE(v, b, o) { b[o]=(v>>>24)&255; b[o+1]=(v>>>16)&255; b[o+2]=(v>>>8)&255; b[o+3]=v&255; }

function rotl32(x, n) { n &= 31; return ((x << n) | (x >>> (32 - n))) >>> 0; }
function rotr32(x, n) { n &= 31; return ((x >>> n) | (x << (32 - n))) >>> 0; }

async function deriveKeyBytes(keyStr, len, saltBytes, evpMode) {
  var evpNosalt = (evpMode === 'sha256nosalt' || evpMode === 'md5nosalt');
  var evpBase = evpNosalt ? evpMode.replace('nosalt', '') : evpMode;
  if (evpBase && typeof evpBytesToKey === 'function' && (evpNosalt || (saltBytes && saltBytes.length))) {
    var r = evpBytesToKey(keyStr || '', (saltBytes || new Uint8Array(0)), len, 0, evpBase === 'md5');
    return new Uint8Array(r.key);
  }
  if (typeof deriveKeyFromPassword === 'function') {
    

    var d = await deriveKeyFromPassword(keyStr, len, saltBytes);
    window._lastKdfTag = d.kdfTag;
    

    if (d.salt) window._lastKdfSalt = d.salt;
    return d.key;
  }
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var src = (saltBytes && saltBytes.length) ? concatBytes(saltBytes, strToBytes(keyStr || '')) : strToBytes(keyStr || '');
  var digest = await crypto.subtle.digest('SHA-256', src);
  var full = new Uint8Array(digest);
  var out = new Uint8Array(len);
  for (var i = 0; i < len; i++) out[i] = full[i % full.length];
  return out;
}

// Padding And Block-Cipher Helpers.
function padPKCS7(data, bs) {
  var p = bs - (data.length % bs);
  var out = new Uint8Array(data.length + p);
  out.set(data);
  for (var i = data.length; i < out.length; i++) out[i] = p;
  return out;
}
function unpadPKCS7(data, bs) {
  if (data.length === 0) return data;
  var p = data[data.length - 1];
  if (p === 0 || p > bs || p > data.length) throw new Error(_t('err.badpad', '填充无效，密钥或数据可能不正确'));
  for (var i = data.length - p; i < data.length; i++) if (data[i] !== p) throw new Error(_t('err.badpad', '填充无效，密钥或数据可能不正确'));
  return data.subarray(0, data.length - p);
}
function padZero(data, bs) {
  if (data.length % bs === 0) return data;
  var p = bs - (data.length % bs);
  var out = new Uint8Array(data.length + p);
  out.set(data);
  return out;
}
function unpadZero(data) {
  var end = data.length;
  while (end > 0 && data[end - 1] === 0) end--;
  return data.subarray(0, end);
}
function padNone(data, bs) {
  if (data.length % bs !== 0) throw new Error(_tf('err.pt.blockmul', { n: bs }, '无填充模式下，数据长度必须是块大小 ' + bs + ' 的整数倍'));
  return data;
}
function applyPad(data, bs, mode) {
  if (typeof applyPadEx === 'function') return applyPadEx(data, bs, mode);
  if (mode === 'PKCS7') return padPKCS7(data, bs);
  if (mode === 'Zero') return padZero(data, bs);
  if (mode === 'None') return padNone(data, bs);
  throw new Error(_t('err.unkpad', '未知填充: ') + mode);
}
function applyUnpad(data, bs, mode) {
  if (typeof applyUnpadEx === 'function') return applyUnpadEx(data, bs, mode);
  if (mode === 'PKCS7') return unpadPKCS7(data, bs);
  if (mode === 'Zero') return unpadZero(data);
  if (mode === 'None') return data;
  throw new Error(_t('err.unkpad', '未知填充: ') + mode);
}

function ecbEnc(plain, bs, blockFn, padMode) {
  var d = applyPad(plain, bs, padMode);
  var out = new Uint8Array(d.length);
  for (var o = 0; o < d.length; o += bs) out.set(blockFn(d.subarray(o, o + bs)), o);
  return out;
}
function ecbDec(cipher, bs, invFn, padMode) {
  if (cipher.length % bs !== 0) throw new Error(_t('err.ctlen', '密文长度不是块大小整数倍'));
  var out = new Uint8Array(cipher.length);
  for (var o = 0; o < cipher.length; o += bs) out.set(invFn(cipher.subarray(o, o + bs)), o);
  return applyUnpad(out, bs, padMode);
}
function cbcEnc(plain, bs, blockFn, padMode, iv) {
  var d = applyPad(plain, bs, padMode);
  var out = new Uint8Array(d.length);
  var prev = iv;
  for (var o = 0; o < d.length; o += bs) {
    var b = new Uint8Array(bs);
    for (var i = 0; i < bs; i++) b[i] = d[o + i] ^ prev[i];
    var e = blockFn(b);
    out.set(e, o);
    prev = e;
  }
  return out;
}

var CHUNK_THRESHOLD = 256 * 1024;   
var CHUNK_BLOCKS = 2048;            
var JOB = { running: false, cancel: false, pct: 0 };

function yieldToUI() {
  return new Promise(function (res) {
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { res(); });
    else setTimeout(res, 0);
  });
}
function jobStart() { JOB.running = true; JOB.cancel = false; JOB.pct = 0; setProgress(0, '准备中…'); }
function jobEnd() { JOB.running = false; JOB.cancel = false; setProgress(100, ''); }
function jobCancel() { if (JOB.running) { JOB.cancel = true; setMsg('正在取消…', 'err'); if (typeof wwCancel === 'function') wwCancel(); } }
function setProgress(pct, label) {
  JOB.pct = pct;
  var bar = document.getElementById('progBar');
  var box = document.getElementById('progBox');
  var txt = document.getElementById('progText');
  var btn = document.getElementById('btnCancel');
  if (box) box.classList.toggle('hidden', !JOB.running && pct >= 100);
  if (bar) bar.style.width = Math.max(0, Math.min(100, pct)) + '%';
  if (txt) txt.textContent = label || (pct + '%');
  if (btn) btn.classList.toggle('hidden', !JOB.running);
}
async function chunkStep(done, total, bs) {
  if (JOB.cancel) throw new Error('__CANCELLED__');
  setProgress(total ? Math.floor(done * 100 / total) : 0, null);
  await yieldToUI();
}

async function modeEncAsync(plain, bs, blockFn, mode, padMode, iv) {
  var total, i, j, o, len, ks;
  if (mode === 'ECB') {
    var d = applyPad(plain, bs, padMode);
    var out = new Uint8Array(d.length);
    total = d.length;
    for (o = 0; o < d.length; o += bs) {
      out.set(blockFn(d.subarray(o, o + bs)), o);
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return out;
  }
  if (mode === 'CBC') {
    var d2 = applyPad(plain, bs, padMode);
    var out2 = new Uint8Array(d2.length);
    total = d2.length;
    var prev = iv, b = new Uint8Array(bs);
    for (o = 0; o < d2.length; o += bs) {
      for (i = 0; i < bs; i++) b[i] = d2[o + i] ^ prev[i];
      var e = blockFn(b);
      out2.set(e, o);
      prev = e;
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return out2;
  }
  if (mode === 'CFB') {
    var out3 = new Uint8Array(plain.length);
    total = plain.length;
    var prev3 = iv;
    for (o = 0; o < plain.length; o += bs) {
      ks = blockFn(prev3);
      len = Math.min(bs, plain.length - o);
      var c = new Uint8Array(len);
      for (i = 0; i < len; i++) c[i] = plain[o + i] ^ ks[i];
      out3.set(c, o);
      
      var next = new Uint8Array(bs);
      next.set(c);
      for (j = len; j < bs; j++) next[j] = prev3[j];
      prev3 = next;
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return out3;
  }
  if (mode === 'OFB') {
    var out4 = new Uint8Array(plain.length);
    total = plain.length;
    var prev4 = iv;
    for (o = 0; o < plain.length; o += bs) {
      ks = blockFn(prev4);
      len = Math.min(bs, plain.length - o);
      for (i = 0; i < len; i++) out4[o + i] = plain[o + i] ^ ks[i];
      prev4 = ks;
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return out4;
  }
  if (mode === 'CTR') {
    var out5 = new Uint8Array(plain.length);
    total = plain.length;
    
    var ctr = new Uint8Array(bs);
    for (o = 0; o < plain.length; o += bs) {
      var cb = new Uint8Array(bs);
      for (i = 0; i < bs; i++) cb[i] = iv[i] ^ ctr[i];
      ks = blockFn(cb);
      len = Math.min(bs, plain.length - o);
      for (j = 0; j < len; j++) out5[o + j] = plain[o + j] ^ ks[j];
      for (var k = bs - 1; k >= 0; k--) { if (++ctr[k] !== 0) break; }
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return out5;
  }
  throw new Error(_t('err.unkmode', '未知模式: ') + mode);
}

async function modeDecAsync(cipher, bs, invFn, mode, padMode, iv, encFn) {
  var total, i, j, o, len, ks;
  if (mode === 'ECB') {
    if (cipher.length % bs !== 0) throw new Error(_t('err.ctlen', '密文长度不是块大小整数倍'));
    var out = new Uint8Array(cipher.length);
    total = cipher.length;
    for (o = 0; o < cipher.length; o += bs) {
      out.set(invFn(cipher.subarray(o, o + bs)), o);
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return applyUnpad(out, bs, padMode);
  }
  if (mode === 'CBC') {
    if (cipher.length % bs !== 0) throw new Error(_t('err.ctlen', '密文长度不是块大小整数倍'));
    var out2 = new Uint8Array(cipher.length);
    total = cipher.length;
    var prev = iv;
    for (o = 0; o < cipher.length; o += bs) {
      var blk = cipher.subarray(o, o + bs);
      var p = invFn(blk);
      for (i = 0; i < bs; i++) out2[o + i] = p[i] ^ prev[i];
      prev = blk.slice();
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return applyUnpad(out2, bs, padMode);
  }
  var streamFn = encFn || invFn;
  if (mode === 'CFB') {
    var out3 = new Uint8Array(cipher.length);
    total = cipher.length;
    var prev3 = iv;
    for (o = 0; o < cipher.length; o += bs) {
      ks = streamFn(prev3);
      len = Math.min(bs, cipher.length - o);
      for (i = 0; i < len; i++) out3[o + i] = cipher[o + i] ^ ks[i];
      var next = new Uint8Array(bs);
      next.set(cipher.subarray(o, o + len));
      for (j = len; j < bs; j++) next[j] = prev3[j];
      prev3 = next;
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    
    return out3;
  }
  if (mode === 'OFB') {
    var out4 = new Uint8Array(cipher.length);
    total = cipher.length;
    var prev4 = iv;
    for (o = 0; o < cipher.length; o += bs) {
      ks = streamFn(prev4);
      len = Math.min(bs, cipher.length - o);
      for (i = 0; i < len; i++) out4[o + i] = cipher[o + i] ^ ks[i];
      prev4 = ks;
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return out4;
  }
  if (mode === 'CTR') {
    var out5 = new Uint8Array(cipher.length);
    total = cipher.length;
    var ctr = new Uint8Array(bs);
    for (o = 0; o < cipher.length; o += bs) {
      var cb = new Uint8Array(bs);
      for (i = 0; i < bs; i++) cb[i] = iv[i] ^ ctr[i];
      ks = streamFn(cb);
      len = Math.min(bs, cipher.length - o);
      for (j = 0; j < len; j++) out5[o + j] = cipher[o + j] ^ ks[j];
      for (var k = bs - 1; k >= 0; k--) { if (++ctr[k] !== 0) break; }
      if ((o / bs + 1) % CHUNK_BLOCKS === 0) await chunkStep(o + bs, total, bs);
    }
    return out5;
  }
  throw new Error(_t('err.unkmode', '未知模式: ') + mode);
}
function blockFnSafe(fn, x) { return fn(x); }

function cbcDec(cipher, bs, invFn, padMode, iv) {
  if (cipher.length % bs !== 0) throw new Error(_t('err.ctlen', '密文长度不是块大小整数倍'));
  var out = new Uint8Array(cipher.length);
  var prev = iv;
  for (var o = 0; o < cipher.length; o += bs) {
    var blk = cipher.subarray(o, o + bs);
    var d = invFn(blk);
    for (var i = 0; i < bs; i++) out[o + i] = d[i] ^ prev[i];
    prev = blk;
  }
  return applyUnpad(out, bs, padMode);
}
function cfbEnc(plain, bs, blockFn, iv) {
  var out = new Uint8Array(plain.length);
  var prev = iv;
  for (var o = 0; o < plain.length; o += bs) {
    var ks = blockFn(prev);
    var len = Math.min(bs, plain.length - o);
    var c = new Uint8Array(len);
    for (var i = 0; i < len; i++) c[i] = plain[o + i] ^ ks[i];
    out.set(c, o);
    var next = new Uint8Array(bs);
    next.set(c);
    for (var j = len; j < bs; j++) next[j] = prev[j];
    prev = next;
  }
  return out;
}
function cfbDec(cipher, bs, blockFn, iv) {
  var out = new Uint8Array(cipher.length);
  var prev = iv;
  for (var o = 0; o < cipher.length; o += bs) {
    var ks = blockFn(prev);
    var len = Math.min(bs, cipher.length - o);
    for (var i = 0; i < len; i++) out[o + i] = cipher[o + i] ^ ks[i];
    var next = new Uint8Array(bs);
    next.set(cipher.subarray(o, o + len));
    for (var j = len; j < bs; j++) next[j] = prev[j];
    prev = next;
  }
  return out;
}
function ofbEnc(plain, bs, blockFn, iv) {
  var out = new Uint8Array(plain.length);
  var prev = iv;
  for (var o = 0; o < plain.length; o += bs) {
    var ks = blockFn(prev);
    var len = Math.min(bs, plain.length - o);
    for (var i = 0; i < len; i++) out[o + i] = plain[o + i] ^ ks[i];
    prev = ks;
  }
  return out;
}
function ofbDec(cipher, bs, blockFn, iv) { return ofbEnc(cipher, bs, blockFn, iv); }
function ctrEnc(plain, bs, blockFn, iv) {
  var out = new Uint8Array(plain.length);
  var ctr = new Uint8Array(bs);
  for (var o = 0; o < plain.length; o += bs) {
    var cb = new Uint8Array(bs);
    for (var i = 0; i < bs; i++) cb[i] = iv[i] ^ ctr[i];
    var ks = blockFn(cb);
    var len = Math.min(bs, plain.length - o);
    for (var j = 0; j < len; j++) out[o + j] = plain[o + j] ^ ks[j];
    for (var k = bs - 1; k >= 0; k--) { if (++ctr[k] !== 0) break; }
  }
  return out;
}
function ctrDec(cipher, bs, blockFn, iv) { return ctrEnc(cipher, bs, blockFn, iv); }

function modeEnc(plain, bs, blockFn, mode, padMode, iv) {
  if (mode === 'ECB') return ecbEnc(plain, bs, blockFn, padMode);
  if (mode === 'CBC') return cbcEnc(plain, bs, blockFn, padMode, iv);
  if (mode === 'CFB') return cfbEnc(plain, bs, blockFn, iv);
  if (mode === 'OFB') return ofbEnc(plain, bs, blockFn, iv);
  if (mode === 'CTR') return ctrEnc(plain, bs, blockFn, iv);
  if (mode === 'IGE') return igeEnc(plain, bs, blockFn, padMode, iv);
  throw new Error(_t('err.unkmode', '未知模式: ') + mode);
}

function igeEnc(plain, bs, blockFn, padMode, iv) {
  var d = applyPad(plain, bs, padMode);
  var out = new Uint8Array(d.length);
  

  var cp = new Uint8Array(iv.subarray(0, bs)), xp = new Uint8Array(iv.subarray(bs, bs * 2));
  var P = new Uint8Array(bs), C = new Uint8Array(bs), i, j, x = new Uint8Array(bs), y;
  for (i = 0; i < d.length; i += bs) {
    for (j = 0; j < bs; j++) x[j] = d[i + j] ^ cp[j];
    y = blockFn(x);
    for (j = 0; j < bs; j++) C[j] = y[j] ^ xp[j];
    out.set(C, i);
    P.set(d.subarray(i, i + bs)); cp.set(C); xp.set(P);
  }
  return out;
}
function igeDec(cipher, bs, invFn, padMode, iv) {
  if (cipher.length === 0 || cipher.length % bs !== 0) throw new Error(_tf('err.ct.blockmul', { mode: 'IGE', n: bs }, 'IGE 密文长度必须是块大小 ' + bs + ' 的整数倍'));
  var out = new Uint8Array(cipher.length);
  var cp = new Uint8Array(iv.subarray(0, bs)), xp = new Uint8Array(iv.subarray(bs, bs * 2));
  var P = new Uint8Array(bs), C = new Uint8Array(bs), i, j, x = new Uint8Array(bs), y;
  for (i = 0; i < cipher.length; i += bs) {
    C.set(cipher.subarray(i, i + bs));
    for (j = 0; j < bs; j++) x[j] = C[j] ^ xp[j];
    y = invFn(x);
    for (j = 0; j < bs; j++) P[j] = y[j] ^ cp[j];
    out.set(P, i);
    xp.set(P); cp.set(C);
  }
  return applyUnpad(out, bs, padMode);
}
function modeDec(cipher, bs, invFn, mode, padMode, iv, encFn) {
  if (mode === 'ECB') return ecbDec(cipher, bs, invFn, padMode);
  if (mode === 'CBC') return cbcDec(cipher, bs, invFn, padMode, iv);
  var streamFn = encFn || invFn;
  if (mode === 'CFB') return cfbDec(cipher, bs, streamFn, iv);
  if (mode === 'OFB') return ofbDec(cipher, bs, streamFn, iv);
  if (mode === 'CTR') return ctrDec(cipher, bs, streamFn, iv);
  if (mode === 'IGE') return igeDec(cipher, bs, invFn, padMode, iv);
  throw new Error(_t('err.unkmode', '未知模式: ') + mode);
}
var AEAD_MODES = ['GCM', 'CCM', 'SIV', 'EAX', 'OCB', 'GCMSIV'];
var BLOCK_MODES = ['ECB', 'CBC', 'CFB', 'OFB', 'CTR', 'XTS'];
var NO_PAD_MODES = ['CFB', 'OFB', 'CTR', 'XTS', 'CFB8', 'CFB1', 'LRW', 'CTS-CS1', 'CTS-CS2', 'CTS-CS3', 'KW', 'KWP', 'XEX'];

function isAEAD(mode) { return AEAD_MODES.indexOf(mode) >= 0; }
function isCTS(mode) { return mode === 'CTS-CS1' || mode === 'CTS-CS2' || mode === 'CTS-CS3'; }
function modeUsesPadding(mode) { return NO_PAD_MODES.indexOf(mode) < 0 && !isAEAD(mode); }

function ccmTagLen(t) {
  var v = (t === undefined || t === null || isNaN(t)) ? 16 : parseInt(t, 10);
  if ([4, 6, 8, 10, 12, 14, 16].indexOf(v) < 0)
    throw new Error(_tf('err.ccm.tag', { n: v }, 'CCM 的标签长度只能是 4/6/8/10/12/14/16 字节（RFC 3610 规定偶数），当前是 ' + v + ' 字节'));
  return v;
}
function aeadNonceLen(mode) {
if (mode === 'GCM') return 12;
if (mode === 'CCM') return 13;
if (mode === 'GCMSIV') return 12;
if (mode === 'EAX') return 16;
if (mode === 'OCB') return 12;
return 0;
}
function setSelectValue(sel, val) {
  if (!sel) return;
  for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].value === val) { sel.selectedIndex = i; sel.value = val; return; }
  }
  sel.value = val;
}

var DEFAULT_ALGO_ID = 'aes256';

function modeSupportedBy(mode, algo) {
  if (!algo) return true;
  if (isAEAD(mode)) return /^aes/.test(algo.id);
  if (mode === 'XTS' || mode === 'XEX' || mode === 'LRW' || mode === 'KW' || mode === 'KWP') return algo.blockSize === 16;
  return true;
}

function fallbackModeFor(algo) {
  return 'CBC';
}
function modeNeedsIV(mode) { return mode !== 'ECB' && mode !== 'XTS' && mode !== 'XEX' && mode !== 'IGE' && mode !== 'biIGE' && mode !== 'KW' && mode !== 'KWP' && !isAEAD(mode); }

function modeShowsIVField(mode) { return mode !== 'ECB' && mode !== 'KW' && mode !== 'KWP'; }

var AES_SBOX = new Uint8Array(256);
var AES_INV_SBOX = new Uint8Array(256);
(function initAES() {
  var p = 1, q = 1;
  do {
    p = (p ^ (p << 1) ^ ((p & 0x80) ? 0x1B : 0)) & 0xFF;
    q ^= q << 1; q &= 0xFF;
    q ^= q << 2; q &= 0xFF;
    q ^= q << 4; q &= 0xFF;
    if (q & 0x80) q ^= 0x09;
    q &= 0xFF;
    var x = q ^ ((q << 1) | (q >>> 7)) ^ ((q << 2) | (q >>> 6)) ^ ((q << 3) | (q >>> 5)) ^ ((q << 4) | (q >>> 4));
    x &= 0xFF;
    AES_SBOX[p] = x ^ 0x63;
  } while (p !== 1);
  AES_SBOX[0] = 0x63;
  for (var i = 0; i < 256; i++) AES_INV_SBOX[AES_SBOX[i]] = i;
})();

function aesSubWord(w) {
  return ((AES_SBOX[(w >>> 24) & 0xFF] << 24) |
          (AES_SBOX[(w >>> 16) & 0xFF] << 16) |
          (AES_SBOX[(w >>> 8) & 0xFF] << 8) |
          AES_SBOX[w & 0xFF]) >>> 0;
}
function aesXtime(b) { return ((b << 1) ^ ((b & 0x80) ? 0x1B : 0)) & 0xFF; }

function aesExpandKey(key) {
  var Nk = key.length / 4;
  var Nr = Nk + 6;
  var w = new Uint32Array(4 * (Nr + 1));
  for (var i = 0; i < Nk; i++) w[i] = readU32BE(key, i * 4);
  var Rcon = 1;
  for (var j = Nk; j < 4 * (Nr + 1); j++) {
    var t = w[j - 1];
    if (j % Nk === 0) {
      t = ((t << 8) | (t >>> 24)) >>> 0;
      t = (aesSubWord(t) ^ (Rcon << 24)) >>> 0;
      Rcon = aesXtime(Rcon);
    } else if (Nk > 6 && j % Nk === 4) {
      t = aesSubWord(t);
    }
    w[j] = (w[j - Nk] ^ t) >>> 0;
  }
  return { w: w, Nr: Nr };
}

function aesAddRoundKey(state, w, round) {
  for (var i = 0; i < 4; i++) state[i] = (state[i] ^ w[round * 4 + i]) >>> 0;
}
function aesSubBytes(state) {
  for (var i = 0; i < 4; i++) {
    state[i] = ((AES_SBOX[(state[i] >>> 24) & 0xFF] << 24) |
                (AES_SBOX[(state[i] >>> 16) & 0xFF] << 16) |
                (AES_SBOX[(state[i] >>> 8) & 0xFF] << 8) |
                AES_SBOX[state[i] & 0xFF]) >>> 0;
  }
}
function aesInvSubBytes(state) {
  for (var i = 0; i < 4; i++) {
    state[i] = ((AES_INV_SBOX[(state[i] >>> 24) & 0xFF] << 24) |
                (AES_INV_SBOX[(state[i] >>> 16) & 0xFF] << 16) |
                (AES_INV_SBOX[(state[i] >>> 8) & 0xFF] << 8) |
                AES_INV_SBOX[state[i] & 0xFF]) >>> 0;
  }
}
function aesShiftRows(state) {
  var t0 = state[0], t1 = state[1], t2 = state[2], t3 = state[3];
  state[0] = ((t0 & 0xFF000000) | (t1 & 0x00FF0000) | (t2 & 0x0000FF00) | (t3 & 0x000000FF)) >>> 0;
  state[1] = ((t1 & 0xFF000000) | (t2 & 0x00FF0000) | (t3 & 0x0000FF00) | (t0 & 0x000000FF)) >>> 0;
  state[2] = ((t2 & 0xFF000000) | (t3 & 0x00FF0000) | (t0 & 0x0000FF00) | (t1 & 0x000000FF)) >>> 0;
  state[3] = ((t3 & 0xFF000000) | (t0 & 0x00FF0000) | (t1 & 0x0000FF00) | (t2 & 0x000000FF)) >>> 0;
}
function aesInvShiftRows(state) {
  var t0 = state[0], t1 = state[1], t2 = state[2], t3 = state[3];
  state[0] = ((t0 & 0xFF000000) | (t3 & 0x00FF0000) | (t2 & 0x0000FF00) | (t1 & 0x000000FF)) >>> 0;
  state[1] = ((t1 & 0xFF000000) | (t0 & 0x00FF0000) | (t3 & 0x0000FF00) | (t2 & 0x000000FF)) >>> 0;
  state[2] = ((t2 & 0xFF000000) | (t1 & 0x00FF0000) | (t0 & 0x0000FF00) | (t3 & 0x000000FF)) >>> 0;
  state[3] = ((t3 & 0xFF000000) | (t2 & 0x00FF0000) | (t1 & 0x0000FF00) | (t0 & 0x000000FF)) >>> 0;
}
function gmul(a, b) {
  var p = 0;
  for (var i = 0; i < 8; i++) {
    if (b & 1) p ^= a;
    var hi = a & 0x80;
    a = (a << 1) & 0xFF;
    if (hi) a ^= 0x1B;
    b >>= 1;
  }
  return p;
}

var AES_MUL = {};
(function () {
  var need = [2, 3, 9, 11, 13, 14];
  for (var k = 0; k < need.length; k++) {
    var m = need[k], t = new Uint8Array(256);
    for (var i = 0; i < 256; i++) t[i] = gmul(i, m);
    AES_MUL[m] = t;
  }
})();

function aesMixColumns(state) {
  for (var c = 0; c < 4; c++) {
    var i = c * 4;
    var s0 = (state[i >> 2] >>> (24 - (i & 3) * 8)) & 0xFF;
  }
  var M2 = AES_MUL[2], M3 = AES_MUL[3];
  function mixCol(a0, a1, a2, a3) {
    return [
      M2[a0] ^ M3[a1] ^ a2 ^ a3,
      a0 ^ M2[a1] ^ M3[a2] ^ a3,
      a0 ^ a1 ^ M2[a2] ^ M3[a3],
      M3[a0] ^ a1 ^ a2 ^ M2[a3]
    ];
  }
  var tmp = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (var i = 0; i < 4; i++) {
    tmp[i * 4 + 0] = (state[i] >>> 24) & 0xFF;
    tmp[i * 4 + 1] = (state[i] >>> 16) & 0xFF;
    tmp[i * 4 + 2] = (state[i] >>> 8) & 0xFF;
    tmp[i * 4 + 3] = state[i] & 0xFF;
  }
  for (var c = 0; c < 4; c++) {
    var b0 = tmp[c * 4], b1 = tmp[c * 4 + 1], b2 = tmp[c * 4 + 2], b3 = tmp[c * 4 + 3];
    var r = mixCol(b0, b1, b2, b3);
    tmp[c * 4] = r[0]; tmp[c * 4 + 1] = r[1]; tmp[c * 4 + 2] = r[2]; tmp[c * 4 + 3] = r[3];
  }
  for (var j = 0; j < 4; j++) {
    state[j] = ((tmp[j * 4] << 24) | (tmp[j * 4 + 1] << 16) | (tmp[j * 4 + 2] << 8) | tmp[j * 4 + 3]) >>> 0;
  }
}
function aesInvMixColumns(state) {
  var M9 = AES_MUL[9], M11 = AES_MUL[11], M13 = AES_MUL[13], M14 = AES_MUL[14];
  function invMixCol(a0, a1, a2, a3) {
    return [
      M14[a0] ^ M11[a1] ^ M13[a2] ^ M9[a3],
      M9[a0] ^ M14[a1] ^ M11[a2] ^ M13[a3],
      M13[a0] ^ M9[a1] ^ M14[a2] ^ M11[a3],
      M11[a0] ^ M13[a1] ^ M9[a2] ^ M14[a3]
    ];
  }
  var tmp = new Array(16);
  for (var i = 0; i < 4; i++) {
    tmp[i * 4 + 0] = (state[i] >>> 24) & 0xFF;
    tmp[i * 4 + 1] = (state[i] >>> 16) & 0xFF;
    tmp[i * 4 + 2] = (state[i] >>> 8) & 0xFF;
    tmp[i * 4 + 3] = state[i] & 0xFF;
  }
  for (var c = 0; c < 4; c++) {
    var r = invMixCol(tmp[c*4], tmp[c*4+1], tmp[c*4+2], tmp[c*4+3]);
    tmp[c*4] = r[0]; tmp[c*4+1] = r[1]; tmp[c*4+2] = r[2]; tmp[c*4+3] = r[3];
  }
  for (var j = 0; j < 4; j++) {
    state[j] = ((tmp[j*4] << 24) | (tmp[j*4+1] << 16) | (tmp[j*4+2] << 8) | tmp[j*4+3]) >>> 0;
  }
}

function aesEncryptBlockJSRef(block, ks) {
  var state = [readU32BE(block, 0), readU32BE(block, 4), readU32BE(block, 8), readU32BE(block, 12)];
  aesAddRoundKey(state, ks.w, 0);
  for (var r = 1; r < ks.Nr; r++) {
    aesSubBytes(state);
    aesShiftRows(state);
    aesMixColumns(state);
    aesAddRoundKey(state, ks.w, r);
  }
  aesSubBytes(state);
  aesShiftRows(state);
  aesAddRoundKey(state, ks.w, ks.Nr);
  var out = new Uint8Array(16);
  writeU32BE(state[0], out, 0);
  writeU32BE(state[1], out, 4);
  writeU32BE(state[2], out, 8);
  writeU32BE(state[3], out, 12);
  return out;
}
function aesDecryptBlockJSRef(block, ks) {
  var state = [readU32BE(block, 0), readU32BE(block, 4), readU32BE(block, 8), readU32BE(block, 12)];
  aesAddRoundKey(state, ks.w, ks.Nr);
  for (var r = ks.Nr - 1; r >= 1; r--) {
    aesInvShiftRows(state);
    aesInvSubBytes(state);
    aesAddRoundKey(state, ks.w, r);
    aesInvMixColumns(state);
  }
  aesInvShiftRows(state);
  aesInvSubBytes(state);
  aesAddRoundKey(state, ks.w, 0);
  var out = new Uint8Array(16);
  writeU32BE(state[0], out, 0);
  writeU32BE(state[1], out, 4);
  writeU32BE(state[2], out, 8);
  writeU32BE(state[3], out, 12);
  return out;
}

var AES_T0 = null, AES_T1 = null, AES_T2 = null, AES_T3 = null;
var AES_IT0 = null, AES_IT1 = null, AES_IT2 = null, AES_IT3 = null;
function aesBuildTables() {
  if (AES_T0) return;
  var M2 = AES_MUL[2], M3 = AES_MUL[3], M9 = AES_MUL[9], M11 = AES_MUL[11], M13 = AES_MUL[13], M14 = AES_MUL[14];
  AES_T0 = new Uint32Array(256); AES_T1 = new Uint32Array(256); AES_T2 = new Uint32Array(256); AES_T3 = new Uint32Array(256);
  AES_IT0 = new Uint32Array(256); AES_IT1 = new Uint32Array(256); AES_IT2 = new Uint32Array(256); AES_IT3 = new Uint32Array(256);
  for (var x = 0; x < 256; x++) {
    var s = AES_SBOX[x], si = AES_INV_SBOX[x];
    var s2 = M2[s], s3 = M3[s];
    AES_T0[x] = ((s2 << 24) | (s << 16) | (s << 8) | s3) >>> 0;
    AES_T1[x] = ((s3 << 24) | (s2 << 16) | (s << 8) | s) >>> 0;
    AES_T2[x] = ((s << 24) | (s3 << 16) | (s2 << 8) | s) >>> 0;
    AES_T3[x] = ((s << 24) | (s << 16) | (s3 << 8) | s2) >>> 0;
    var i9 = M9[si], i11 = M11[si], i13 = M13[si], i14 = M14[si];
    AES_IT0[x] = ((i14 << 24) | (i9 << 16) | (i13 << 8) | i11) >>> 0;
    AES_IT1[x] = ((i11 << 24) | (i14 << 16) | (i9 << 8) | i13) >>> 0;
    AES_IT2[x] = ((i13 << 24) | (i11 << 16) | (i14 << 8) | i9) >>> 0;
    AES_IT3[x] = ((i9 << 24) | (i13 << 16) | (i11 << 8) | i14) >>> 0;
  }
}

function aesInvMixColumnsWords(a) {
  var M9 = AES_MUL[9], M11 = AES_MUL[11], M13 = AES_MUL[13], M14 = AES_MUL[14], c;
  for (c = 0; c < 4; c++) {
    var w = a[c];
    var b0 = (w >>> 24) & 255, b1 = (w >>> 16) & 255, b2 = (w >>> 8) & 255, b3 = w & 255;
    a[c] = ((M14[b0] ^ M11[b1] ^ M13[b2] ^ M9[b3]) << 24 |
            (M9[b0] ^ M14[b1] ^ M11[b2] ^ M13[b3]) << 16 |
            (M13[b0] ^ M9[b1] ^ M14[b2] ^ M11[b3]) << 8 |
            (M11[b0] ^ M13[b1] ^ M9[b2] ^ M14[b3])) >>> 0;
  }
}
function aesDecRoundKeys(ks) {
  if (ks._wi) return ks._wi;
  var wi = new Uint32Array(ks.w.length);
  wi.set(ks.w);
  for (var r = 1; r < ks.Nr; r++) {
    var q = new Uint32Array(4), i;
    for (i = 0; i < 4; i++) q[i] = ks.w[r * 4 + i];
    aesInvMixColumnsWords(q);
    for (i = 0; i < 4; i++) wi[r * 4 + i] = q[i];
  }
  ks._wi = wi;
  return wi;
}
function aesEncryptBlockJS(block, ks) {
  aesBuildTables();
  var w = ks.w, Nr = ks.Nr;
  var T0 = AES_T0, T1 = AES_T1, T2 = AES_T2, T3 = AES_T3, SB = AES_SBOX;
  var s0 = (readU32BE(block, 0) ^ w[0]) >>> 0, s1 = (readU32BE(block, 4) ^ w[1]) >>> 0,
      s2 = (readU32BE(block, 8) ^ w[2]) >>> 0, s3 = (readU32BE(block, 12) ^ w[3]) >>> 0;
  var r, o, n0, n1, n2, n3;
  for (r = 1; r < Nr; r++) {
    o = r * 4;
    n0 = T0[(s0 >>> 24) & 255] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ w[o];
    n1 = T0[(s1 >>> 24) & 255] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ w[o + 1];
    n2 = T0[(s2 >>> 24) & 255] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ w[o + 2];
    n3 = T0[(s3 >>> 24) & 255] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ w[o + 3];
    s0 = n0 >>> 0; s1 = n1 >>> 0; s2 = n2 >>> 0; s3 = n3 >>> 0;
  }
  
  o = Nr * 4;
  n0 = ((SB[(s0 >>> 24) & 255] << 24) | (SB[(s1 >>> 16) & 255] << 16) | (SB[(s2 >>> 8) & 255] << 8) | SB[s3 & 255]) ^ w[o];
  n1 = ((SB[(s1 >>> 24) & 255] << 24) | (SB[(s2 >>> 16) & 255] << 16) | (SB[(s3 >>> 8) & 255] << 8) | SB[s0 & 255]) ^ w[o + 1];
  n2 = ((SB[(s2 >>> 24) & 255] << 24) | (SB[(s3 >>> 16) & 255] << 16) | (SB[(s0 >>> 8) & 255] << 8) | SB[s1 & 255]) ^ w[o + 2];
  n3 = ((SB[(s3 >>> 24) & 255] << 24) | (SB[(s0 >>> 16) & 255] << 16) | (SB[(s1 >>> 8) & 255] << 8) | SB[s2 & 255]) ^ w[o + 3];
  var out = new Uint8Array(16);
  writeU32BE(n0 >>> 0, out, 0); writeU32BE(n1 >>> 0, out, 4);
  writeU32BE(n2 >>> 0, out, 8); writeU32BE(n3 >>> 0, out, 12);
  return out;
}
function aesDecryptBlockJS(block, ks) {
  aesBuildTables();
  var w = ks.w, Nr = ks.Nr, W = aesDecRoundKeys(ks);
  var I0 = AES_IT0, I1 = AES_IT1, I2 = AES_IT2, I3 = AES_IT3, SI = AES_INV_SBOX;
  var s0 = (readU32BE(block, 0) ^ w[Nr * 4]) >>> 0, s1 = (readU32BE(block, 4) ^ w[Nr * 4 + 1]) >>> 0,
      s2 = (readU32BE(block, 8) ^ w[Nr * 4 + 2]) >>> 0, s3 = (readU32BE(block, 12) ^ w[Nr * 4 + 3]) >>> 0;
  var r, o, n0, n1, n2, n3;
  for (r = Nr - 1; r >= 1; r--) {
    o = r * 4;
    n0 = I0[(s0 >>> 24) & 255] ^ I1[(s3 >>> 16) & 255] ^ I2[(s2 >>> 8) & 255] ^ I3[s1 & 255] ^ W[o];
    n1 = I0[(s1 >>> 24) & 255] ^ I1[(s0 >>> 16) & 255] ^ I2[(s3 >>> 8) & 255] ^ I3[s2 & 255] ^ W[o + 1];
    n2 = I0[(s2 >>> 24) & 255] ^ I1[(s1 >>> 16) & 255] ^ I2[(s0 >>> 8) & 255] ^ I3[s3 & 255] ^ W[o + 2];
    n3 = I0[(s3 >>> 24) & 255] ^ I1[(s2 >>> 16) & 255] ^ I2[(s1 >>> 8) & 255] ^ I3[s0 & 255] ^ W[o + 3];
    s0 = n0 >>> 0; s1 = n1 >>> 0; s2 = n2 >>> 0; s3 = n3 >>> 0;
  }
  
  n0 = ((SI[(s0 >>> 24) & 255] << 24) | (SI[(s3 >>> 16) & 255] << 16) | (SI[(s2 >>> 8) & 255] << 8) | SI[s1 & 255]) ^ w[0];
  n1 = ((SI[(s1 >>> 24) & 255] << 24) | (SI[(s0 >>> 16) & 255] << 16) | (SI[(s3 >>> 8) & 255] << 8) | SI[s2 & 255]) ^ w[1];
  n2 = ((SI[(s2 >>> 24) & 255] << 24) | (SI[(s1 >>> 16) & 255] << 16) | (SI[(s0 >>> 8) & 255] << 8) | SI[s3 & 255]) ^ w[2];
  n3 = ((SI[(s3 >>> 24) & 255] << 24) | (SI[(s2 >>> 16) & 255] << 16) | (SI[(s1 >>> 8) & 255] << 8) | SI[s0 & 255]) ^ w[3];
  var out = new Uint8Array(16);
  writeU32BE(n0 >>> 0, out, 0); writeU32BE(n1 >>> 0, out, 4);
  writeU32BE(n2 >>> 0, out, 8); writeU32BE(n3 >>> 0, out, 12);
  return out;
}
function aesMakeBlockFn(keyBytes) {
  var ks = aesExpandKey(keyBytes);
  return {
    enc: function (b) { return aesEncryptBlockJS(b, ks); },
    dec: function (b) { return aesDecryptBlockJS(b, ks); }
  };
}

var DES_PC1 = [57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,11,3,60,52,44,36,63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,28,20,12,4];
var DES_PC2 = [14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2,41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32];
var DES_IP  = [58,50,42,34,26,18,10,2,60,52,44,36,28,20,12,4,62,54,46,38,30,22,14,6,64,56,48,40,32,24,16,8,57,49,41,33,25,17,9,1,59,51,43,35,27,19,11,3,61,53,45,37,29,21,13,5,63,55,47,39,31,23,15,7];
var DES_FP  = [40,8,48,16,56,24,64,32,39,7,47,15,55,23,63,31,38,6,46,14,54,22,62,30,37,5,45,13,53,21,61,29,36,4,44,12,52,20,60,28,35,3,43,11,51,19,59,27,34,2,42,10,50,18,58,26,33,1,41,9,49,17,57,25];
var DES_E   = [32,1,2,3,4,5,4,5,6,7,8,9,8,9,10,11,12,13,12,13,14,15,16,17,16,17,18,19,20,21,20,21,22,23,24,25,24,25,26,27,28,29,28,29,30,31,32,1];
var DES_P   = [16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25];
var DES_SHIFTS = [1,1,2,2,2,2,2,2,1,2,2,2,2,2,2,1];
var DES_SBOX = [
  [14,4,13,1,2,15,11,8,3,10,6,12,5,9,0,7,0,15,7,4,14,2,13,1,10,6,12,11,9,5,3,8,4,1,14,8,13,6,2,11,15,12,9,7,3,10,5,0,15,12,8,2,4,9,1,7,5,11,3,14,10,0,6,13],
  [15,1,8,14,6,11,3,4,9,7,2,13,12,0,5,10,3,13,4,7,15,2,8,14,12,0,1,10,6,9,11,5,0,14,7,11,10,4,13,1,5,8,12,6,9,3,2,15,13,8,10,1,3,15,4,2,11,6,7,12,0,5,14,9],
  [10,0,9,14,6,3,15,5,1,13,12,7,11,4,2,8,13,7,0,9,3,4,6,10,2,8,5,14,12,11,15,1,13,6,4,9,8,15,3,0,11,1,2,12,5,10,14,7,1,10,13,0,6,9,8,7,4,15,14,3,11,5,2,12],
  [7,13,14,3,0,6,9,10,1,2,8,5,11,12,4,15,13,8,11,5,6,15,0,3,4,7,2,12,1,10,14,9,10,6,9,0,12,11,7,13,15,1,3,14,5,2,8,4,3,15,0,6,10,1,13,8,9,4,5,11,12,7,2,14],
  [2,12,4,1,7,10,11,6,8,5,3,15,13,0,14,9,14,11,2,12,4,7,13,1,5,0,15,10,3,9,8,6,4,2,1,11,10,13,7,8,15,9,12,5,6,3,0,14,11,8,12,7,1,14,2,13,6,15,0,9,10,4,5,3],
  [12,1,10,15,9,2,6,8,0,13,3,4,14,7,5,11,10,15,4,2,7,12,9,5,6,1,13,14,0,11,3,8,9,14,15,5,2,8,12,3,7,0,4,10,1,13,11,6,4,3,2,12,9,5,15,10,11,14,1,7,6,0,8,13],
  [4,11,2,14,15,0,8,13,3,12,9,7,5,10,6,1,13,0,11,7,4,9,1,10,14,3,5,12,2,15,8,6,1,4,11,13,12,3,7,14,10,15,6,8,0,5,9,2,6,11,13,8,1,4,10,7,9,5,0,15,14,2,3,12],
  [13,2,8,4,6,15,11,1,10,9,3,14,5,0,12,7,1,15,13,8,10,3,7,4,12,5,6,11,0,14,9,2,7,11,4,1,9,12,14,2,0,6,10,13,15,3,5,8,2,1,14,7,4,10,8,13,15,12,9,0,3,5,6,11]
];

function permuteBits(bits, table) {
  var out = new Array(table.length);
  for (var i = 0; i < table.length; i++) out[i] = bits[table[i] - 1];
  return out;
}
function bytesToBits(bytes) {
  var bits = new Array(bytes.length * 8);
  for (var i = 0; i < bytes.length; i++) for (var j = 0; j < 8; j++) bits[i*8+j] = (bytes[i] >> (7 - j)) & 1;
  return bits;
}
function bitsToBytes(bits) {
  var out = new Uint8Array(bits.length / 8);
  for (var i = 0; i < out.length; i++) {
    var v = 0;
    for (var j = 0; j < 8; j++) v = (v << 1) | bits[i*8+j];
    out[i] = v;
  }
  return out;
}

var DES_SP = (function () {
  var sp = [], i, g, j;
  for (i = 0; i < 8; i++) {
    var t = new Uint32Array(64);
    for (g = 0; g < 64; g++) {
      var row = ((g & 0x20) >> 4) | (g & 1);
      var col = (g >> 1) & 0x0f;
      var v = DES_SBOX[i][row * 16 + col];
      var acc = 0;
      for (j = 1; j <= 32; j++) {
        var src = DES_P[j - 1];
        if (((src - 1) >> 2) !== i) continue;      
        var bw = (src - 1) & 3;
        if ((v >> (3 - bw)) & 1) acc |= (1 << (32 - j));
      }
      t[g] = acc >>> 0;
    }
    sp.push(t);
  }
  return sp;
})();

function desSubkeysFast(keyBytes) {
  var kp = permuteBits(bytesToBits(keyBytes), DES_PC1);
  var C = kp.slice(0, 28), D = kp.slice(28, 56);
  var out = new Uint8Array(128), i, j;
  for (i = 0; i < 16; i++) {
    var s = DES_SHIFTS[i];
    C = C.slice(s).concat(C.slice(0, s));
    D = D.slice(s).concat(D.slice(0, s));
    var k48 = permuteBits(C.concat(D), DES_PC2);
    for (j = 0; j < 8; j++) {
      var g = 0, t;
      for (t = 0; t < 6; t++) g = (g << 1) | k48[j * 6 + t];
      out[i * 8 + j] = g;
    }
  }
  return out;
}
function desSubkeys(keyBytes) {
  var flat = desSubkeysFast(keyBytes), out = [], i, j, t;
  for (i = 0; i < 16; i++) {
    var a = new Array(48);
    for (j = 0; j < 8; j++) for (t = 0; t < 6; t++) a[j * 6 + t] = (flat[i * 8 + j] >> (5 - t)) & 1;
    out.push(a);
  }
  return out;
}
function desFeistel(R, sk) {
  var x = permuteBits(R, DES_E);
  for (var i = 0; i < 48; i++) x[i] ^= sk[i];
  var out = new Array(32);
  for (var ii = 0; ii < 8; ii++) {
    var b0 = x[ii*6], b1 = x[ii*6+1], b2 = x[ii*6+2], b3 = x[ii*6+3], b4 = x[ii*6+4], b5 = x[ii*6+5];
    var row = (b0 << 1) | b5;
    var col = (b1 << 3) | (b2 << 2) | (b3 << 1) | b4;
    var v = DES_SBOX[ii][row * 16 + col];
    for (var j = 0; j < 4; j++) out[ii*4+j] = (v >> (3 - j)) & 1;
  }
  return permuteBits(out, DES_P);
}

function desWord32(bits) {
  var v = 0, j;
  for (j = 0; j < 32; j++) v = (v << 1) | bits[j];
  return v >>> 0;
}
function desBits32(v) {
  var a = new Array(32), j;
  for (j = 0; j < 32; j++) a[j] = (v >>> (31 - j)) & 1;
  return a;
}

var DES_IPL = [], DES_IPR = [], DES_FPH = [], DES_FPL = [];
(function buildDesPermTables() {
  var p, v, j, s, bp, bt, m;
  for (p = 0; p < 8; p++) {
    DES_IPL[p] = new Uint32Array(256);
    DES_IPR[p] = new Uint32Array(256);
    DES_FPH[p] = new Uint32Array(256);
    DES_FPL[p] = new Uint32Array(256);
  }
  
  for (j = 0; j < 64; j++) {
    s = DES_IP[j] - 1; bp = s >> 3; bt = s & 7;
    m = (1 << (j < 32 ? (31 - j) : (63 - j))) >>> 0;
    for (v = 0; v < 256; v++) {
      if (!((v >>> (7 - bt)) & 1)) continue;
      if (j < 32) DES_IPL[bp][v] |= m; else DES_IPR[bp][v] |= m;
    }
  }
  
  for (j = 0; j < 64; j++) {
    s = DES_FP[j] - 1; bp = s >> 3; bt = s & 7;
    m = (1 << (j < 32 ? (31 - j) : (63 - j))) >>> 0;
    for (v = 0; v < 256; v++) {
      if (!((v >>> (7 - bt)) & 1)) continue;
      if (j < 32) DES_FPH[bp][v] |= m; else DES_FPL[bp][v] |= m;
    }
  }
})();
function desF32(R, k, off) {
  

  return (DES_SP[0][((((R >>> 27) & 0x1f)) | ((R & 1) << 5)) ^ k[off]] |
          DES_SP[1][(((R >>> 23) & 0x3f)) ^ k[off + 1]] |
          DES_SP[2][(((R >>> 19) & 0x3f)) ^ k[off + 2]] |
          DES_SP[3][(((R >>> 15) & 0x3f)) ^ k[off + 3]] |
          DES_SP[4][(((R >>> 11) & 0x3f)) ^ k[off + 4]] |
          DES_SP[5][(((R >>> 7) & 0x3f)) ^ k[off + 5]] |
          DES_SP[6][(((R >>> 3) & 0x3f)) ^ k[off + 6]] |
          DES_SP[7][(((((R >>> 1) & 0x0f) << 2) | ((R & 1) << 1) | ((R >>> 31) & 1)) ^ k[off + 7])]) >>> 0;
}
function desCryptBlock(block, subkeys) {
  var k = isByteView(subkeys) ? new Uint8Array(subkeys) : (function () {
    var f = new Uint8Array(128), i, j, t;
    for (i = 0; i < 16; i++) for (j = 0; j < 8; j++) {
      var g = 0;
      for (t = 0; t < 6; t++) g = (g << 1) | subkeys[i][j * 6 + t];
      f[i * 8 + j] = g;
    }
    return f;
  })();
  var w = desIpWords(block), L = w[0], R = w[1], i;
  for (i = 0; i < 16; i++) {
    var nR = (L ^ desF32(R, k, i * 8)) >>> 0;
    L = R; R = nR;
  }
  return desFpBytes(R, L);
}

function desRevRounds(flat) {
  var out = new Uint8Array(128), i;
  for (i = 0; i < 16; i++) out.set(flat.subarray((15 - i) * 8, (15 - i) * 8 + 8), i * 8);
  return out;
}
function desMakeBlockFn(keyBytes) {
  var sk = desSubkeysFast(keyBytes);
  var skRev = desRevRounds(sk);
  return {
    enc: function (b) { return desCryptBlock(b, sk); },
    dec: function (b) { return desCryptBlock(b, skRev); }
  };
}

function desCore32(L, R, k) {
  for (var i = 0; i < 16; i++) {
    var nR = (L ^ desF32(R, k, i * 8)) >>> 0;
    L = R; R = nR;
  }
  return [L, R];
}

function desIpWords(b) {
  var L = (DES_IPL[0][b[0]] | DES_IPL[1][b[1]] | DES_IPL[2][b[2]] | DES_IPL[3][b[3]] |
           DES_IPL[4][b[4]] | DES_IPL[5][b[5]] | DES_IPL[6][b[6]] | DES_IPL[7][b[7]]) >>> 0;
  var R = (DES_IPR[0][b[0]] | DES_IPR[1][b[1]] | DES_IPR[2][b[2]] | DES_IPR[3][b[3]] |
           DES_IPR[4][b[4]] | DES_IPR[5][b[5]] | DES_IPR[6][b[6]] | DES_IPR[7][b[7]]) >>> 0;
  return [L, R];
}

function desFpBytes(R, L) {
  var v0 = (R >>> 24) & 0xff, v1 = (R >>> 16) & 0xff, v2 = (R >>> 8) & 0xff, v3 = R & 0xff;
  var v4 = (L >>> 24) & 0xff, v5 = (L >>> 16) & 0xff, v6 = (L >>> 8) & 0xff, v7 = L & 0xff;
  var hi = (DES_FPH[0][v0] | DES_FPH[1][v1] | DES_FPH[2][v2] | DES_FPH[3][v3] |
            DES_FPH[4][v4] | DES_FPH[5][v5] | DES_FPH[6][v6] | DES_FPH[7][v7]) >>> 0;
  var lo = (DES_FPL[0][v0] | DES_FPL[1][v1] | DES_FPL[2][v2] | DES_FPL[3][v3] |
            DES_FPL[4][v4] | DES_FPL[5][v5] | DES_FPL[6][v6] | DES_FPL[7][v7]) >>> 0;
  var out = new Uint8Array(8);
  out[0] = hi >>> 24; out[1] = (hi >>> 16) & 0xff; out[2] = (hi >>> 8) & 0xff; out[3] = hi & 0xff;
  out[4] = lo >>> 24; out[5] = (lo >>> 16) & 0xff; out[6] = (lo >>> 8) & 0xff; out[7] = lo & 0xff;
  return out;
}

function desIpWordsBits(b) {
  var bits = permuteBits(bytesToBits(b), DES_IP);
  return [desWord32(bits.slice(0, 32)), desWord32(bits.slice(32, 64))];
}
function desFpBytesBits(R, L) {
  return bitsToBytes(permuteBits(desBits32(R).concat(desBits32(L)), DES_FP));
}
function des3MakeBlockFn(keyBytes) {
  var k1 = keyBytes.subarray(0, 8);
  var k2 = keyBytes.subarray(8, 16);
  var k3 = keyBytes.subarray(16, 24);
  var s1 = desSubkeysFast(k1), s2 = desSubkeysFast(k2), s3 = desSubkeysFast(k3);
  
  var s1r = desRevRounds(s1), s2r = desRevRounds(s2), s3r = desRevRounds(s3);
  return {
    enc: function (b) {
      var w = desIpWords(b), L = w[0], R = w[1], r, t;
      r = desCore32(L, R, s3); L = r[0]; R = r[1];
      t = L; L = R; R = t;                    
      r = desCore32(L, R, s2r); L = r[0]; R = r[1];
      t = L; L = R; R = t;
      r = desCore32(L, R, s1); L = r[0]; R = r[1];
      return desFpBytes(R, L);
    },
    dec: function (b) {
      var w = desIpWords(b), L = w[0], R = w[1], r, t;
      r = desCore32(L, R, s1r); L = r[0]; R = r[1];
      t = L; L = R; R = t;
      r = desCore32(L, R, s2); L = r[0]; R = r[1];
      t = L; L = R; R = t;
      r = desCore32(L, R, s3r); L = r[0]; R = r[1];
      return desFpBytes(R, L);
    }
  };
}

var SM4_SBOX = new Uint8Array([
0xd6,0x90,0xe9,0xfe,0xcc,0xe1,0x3d,0xb7,0x16,0xb6,0x14,0xc2,0x28,0xfb,0x2c,0x05,
0x2b,0x67,0x9a,0x76,0x2a,0xbe,0x04,0xc3,0xaa,0x44,0x13,0x26,0x49,0x86,0x06,0x99,
0x9c,0x42,0x50,0xf4,0x91,0xef,0x98,0x7a,0x33,0x54,0x0b,0x43,0xed,0xcf,0xac,0x62,
0xe4,0xb3,0x1c,0xa9,0xc9,0x08,0xe8,0x95,0x80,0xdf,0x94,0xfa,0x75,0x8f,0x3f,0xa6,
0x47,0x07,0xa7,0xfc,0xf3,0x73,0x17,0xba,0x83,0x59,0x3c,0x19,0xe6,0x85,0x4f,0xa8,
0x68,0x6b,0x81,0xb2,0x71,0x64,0xda,0x8b,0xf8,0xeb,0x0f,0x4b,0x70,0x56,0x9d,0x35,
0x1e,0x24,0x0e,0x5e,0x63,0x58,0xd1,0xa2,0x25,0x22,0x7c,0x3b,0x01,0x21,0x78,0x87,
0xd4,0x00,0x46,0x57,0x9f,0xd3,0x27,0x52,0x4c,0x36,0x02,0xe7,0xa0,0xc4,0xc8,0x9e,
0xea,0xbf,0x8a,0xd2,0x40,0xc7,0x38,0xb5,0xa3,0xf7,0xf2,0xce,0xf9,0x61,0x15,0xa1,
0xe0,0xae,0x5d,0xa4,0x9b,0x34,0x1a,0x55,0xad,0x93,0x32,0x30,0xf5,0x8c,0xb1,0xe3,
0x1d,0xf6,0xe2,0x2e,0x82,0x66,0xca,0x60,0xc0,0x29,0x23,0xab,0x0d,0x53,0x4e,0x6f,
0xd5,0xdb,0x37,0x45,0xde,0xfd,0x8e,0x2f,0x03,0xff,0x6a,0x72,0x6d,0x6c,0x5b,0x51,
0x8d,0x1b,0xaf,0x92,0xbb,0xdd,0xbc,0x7f,0x11,0xd9,0x5c,0x41,0x1f,0x10,0x5a,0xd8,
0x0a,0xc1,0x31,0x88,0xa5,0xcd,0x7b,0xbd,0x2d,0x74,0xd0,0x12,0xb8,0xe5,0xb4,0xb0,
0x89,0x69,0x97,0x4a,0x0c,0x96,0x77,0x7e,0x65,0xb9,0xf1,0x09,0xc5,0x6e,0xc6,0x84,
0x18,0xf0,0x7d,0xec,0x3a,0xdc,0x4d,0x20,0x79,0xee,0x5f,0x3e,0xd7,0xcb,0x39,0x48
]);
var SM4_FK = [0xa3b1bac6,0x56aa3350,0x677d9197,0xb27022dc];
var SM4_CK = [0x00070e15,0x1c232a31,0x383f464d,0x545b6269,0x70777e85,0x8c939aa1,0xa8afb6bd,0xc4cbd2d9,0xe0e7eef5,0xfc030a11,0x181f262d,0x343b4249,0x50575e65,0x6c737a81,0x888f969d,0xa4abb2b9,0xc0c7ced5,0xdce3eaf1,0xf8ff060d,0x141b2229,0x30373e45,0x4c535a61,0x686f767d,0x848b9299,0xa0a7aeb5,0xbcc3cad1,0xd8dfe6ed,0xf4fb0209,0x10171e25,0x2c333a41,0x484f565d,0x646b7279];
function sm4Tau(a) {
  return ((SM4_SBOX[(a>>>24)&0xff]<<24)|(SM4_SBOX[(a>>>16)&0xff]<<16)|(SM4_SBOX[(a>>>8)&0xff]<<8)|SM4_SBOX[a&0xff])>>>0;
}
function sm4T(a) { var b = sm4Tau(a); return (b ^ rotl32(b,2) ^ rotl32(b,10) ^ rotl32(b,18) ^ rotl32(b,24)) >>> 0; }
function sm4Tp(a) { var b = sm4Tau(a); return (b ^ rotl32(b,13) ^ rotl32(b,23)) >>> 0; }
function sm4ExpandKey(key) {
  var MK = new Uint32Array(4);
  for (var i = 0; i < 4; i++) MK[i] = readU32BE(key, i*4);
  var K = new Uint32Array(36);
  for (var j = 0; j < 4; j++) K[j] = (MK[j] ^ SM4_FK[j]) >>> 0;
  for (var r = 0; r < 32; r++) K[r+4] = (K[r] ^ sm4Tp((K[r+1]^K[r+2]^K[r+3]^SM4_CK[r])>>>0)) >>> 0;
  return K.subarray(4);
}
function sm4EncBlock(block, rk) {
  var X0 = readU32BE(block, 0), X1 = readU32BE(block, 4), X2 = readU32BE(block, 8), X3 = readU32BE(block, 12);
  for (var i = 0; i < 32; i++) {
    var X4 = (X0 ^ sm4T((X1^X2^X3^rk[i])>>>0)) >>> 0;
    X0 = X1; X1 = X2; X2 = X3; X3 = X4;
  }
  var out = new Uint8Array(16);
  writeU32BE(X3, out, 0); writeU32BE(X2, out, 4); writeU32BE(X1, out, 8); writeU32BE(X0, out, 12);
  return out;
}
function sm4DecBlock(block, rk) {
  var X0 = readU32BE(block, 0), X1 = readU32BE(block, 4), X2 = readU32BE(block, 8), X3 = readU32BE(block, 12);
  for (var i = 31; i >= 0; i--) {
    var X4 = (X0 ^ sm4T((X1^X2^X3^rk[i])>>>0)) >>> 0;
    X0 = X1; X1 = X2; X2 = X3; X3 = X4;
  }
  var out = new Uint8Array(16);
  writeU32BE(X3, out, 0); writeU32BE(X2, out, 4); writeU32BE(X1, out, 8); writeU32BE(X0, out, 12);
  return out;
}
function sm4MakeBlockFn(keyBytes) {
  var rk = sm4ExpandKey(keyBytes);
  return {
    enc: function (b) { return sm4EncBlock(b, rk); },
    dec: function (b) { return sm4DecBlock(b, rk); }
  };
}

var RC5_P = 0xB7E15163, RC5_Q = 0x9E3779B9;
var RC5_ROUNDS = 12, RC6_ROUNDS = 20;

function rcKeySchedule(keyBytes, rounds, sSize) {
  var u = 4, b = keyBytes.length, c = Math.max(1, Math.ceil(b / u));
  var L = new Uint32Array(c);
  for (var i = b - 1; i >= 0; i--) L[(i/u)|0] = (((L[(i/u)|0] << 8) >>> 0) + keyBytes[i]) >>> 0;
  var t = sSize || (2 * (rounds + 1));
  var S = new Uint32Array(t);
  S[0] = RC5_P;
  for (var j = 1; j < t; j++) S[j] = (S[j-1] + RC5_Q) >>> 0;
  var A = 0, B = 0, ii = 0, jj = 0;
  var n = 3 * Math.max(t, c);
  for (var k = 0; k < n; k++) {
    A = S[ii] = rotl32((S[ii] + A + B) >>> 0, 3);
    B = L[jj] = rotl32((L[jj] + A + B) >>> 0, (A + B) & 31);
    ii = (ii + 1) % t; jj = (jj + 1) % c;
  }
  return S;
}
function rc5EncBlock(block, S) {
  var A = (readU32LE(block, 0) + S[0]) >>> 0;
  var B = (readU32LE(block, 4) + S[1]) >>> 0;
  for (var i = 1; i <= RC5_ROUNDS; i++) {
    A = (rotl32(A ^ B, B & 31) + S[2*i]) >>> 0;
    B = (rotl32(B ^ A, A & 31) + S[2*i+1]) >>> 0;
  }
  var out = new Uint8Array(8); writeU32LE(A, out, 0); writeU32LE(B, out, 4); return out;
}
function rc5DecBlock(block, S) {
  var A = readU32LE(block, 0), B = readU32LE(block, 4);
  for (var i = RC5_ROUNDS; i >= 1; i--) {
    B = (rotr32((B - S[2*i+1]) >>> 0, A & 31) ^ A) >>> 0;
    A = (rotr32((A - S[2*i]) >>> 0, B & 31) ^ B) >>> 0;
  }
  B = (B - S[1]) >>> 0; A = (A - S[0]) >>> 0;
  var out = new Uint8Array(8); writeU32LE(A, out, 0); writeU32LE(B, out, 4); return out;
}
function rc5MakeBlockFn(keyBytes) {
  var S = rcKeySchedule(keyBytes, RC5_ROUNDS);
  return {
    enc: function (b) { return rc5EncBlock(b, S); },
    dec: function (b) { return rc5DecBlock(b, S); }
  };
}

function rc6F(x) {
  var y = ((((x << 1) >>> 0) + 1) >>> 0);   
  return Math.imul(x, y) >>> 0;              
}
function rc6EncBlock(block, S) {
  var A = readU32LE(block, 0), B = readU32LE(block, 4), C = readU32LE(block, 8), D = readU32LE(block, 12);
  B = (B + S[0]) >>> 0; D = (D + S[1]) >>> 0;
  for (var i = 1; i <= RC6_ROUNDS; i++) {
    var t = rotl32(rc6F(B), 5);
    var u = rotl32(rc6F(D), 5);
    A = (rotl32(A ^ t, u) + S[2*i]) >>> 0;
    C = (rotl32(C ^ u, t) + S[2*i+1]) >>> 0;
    var tmp = A; A = B; B = C; C = D; D = tmp;
  }
  A = (A + S[2*RC6_ROUNDS+2]) >>> 0; C = (C + S[2*RC6_ROUNDS+3]) >>> 0;
  var out = new Uint8Array(16);
  writeU32LE(A, out, 0); writeU32LE(B, out, 4); writeU32LE(C, out, 8); writeU32LE(D, out, 12);
  return out;
}
function rc6DecBlock(block, S) {
  var A = readU32LE(block, 0), B = readU32LE(block, 4), C = readU32LE(block, 8), D = readU32LE(block, 12);
  C = (C - S[2*RC6_ROUNDS+3]) >>> 0; A = (A - S[2*RC6_ROUNDS+2]) >>> 0;
  for (var i = RC6_ROUNDS; i >= 1; i--) {
    var tmp = D; D = C; C = B; B = A; A = tmp;
    var u = rotl32(rc6F(D), 5);
    var t = rotl32(rc6F(B), 5);
    C = (rotr32((C - S[2*i+1]) >>> 0, t) ^ u) >>> 0;
    A = (rotr32((A - S[2*i]) >>> 0, u) ^ t) >>> 0;
  }
  D = (D - S[1]) >>> 0; B = (B - S[0]) >>> 0;
  var out = new Uint8Array(16);
  writeU32LE(A, out, 0); writeU32LE(B, out, 4); writeU32LE(C, out, 8); writeU32LE(D, out, 12);
  return out;
}
function rc6MakeBlockFn(keyBytes) {
  var S = rcKeySchedule(keyBytes, RC6_ROUNDS, 2 * RC6_ROUNDS + 4);
  return {
    enc: function (b) { return rc6EncBlock(b, S); },
    dec: function (b) { return rc6DecBlock(b, S); }
  };
}

function rc4Process(keyBytes, data) {
  var S = new Uint8Array(256);
  for (var i = 0; i < 256; i++) S[i] = i;
  var j = 0;
  for (var ii = 0; ii < 256; ii++) {
    j = (j + S[ii] + keyBytes[ii % keyBytes.length]) & 255;
    var t = S[ii]; S[ii] = S[j]; S[j] = t;
  }
  var out = new Uint8Array(data.length);
  var i2 = 0, j2 = 0;
  for (var k = 0; k < data.length; k++) {
    i2 = (i2 + 1) & 255;
    j2 = (j2 + S[i2]) & 255;
    var t2 = S[i2]; S[i2] = S[j2]; S[j2] = t2;
    out[k] = data[k] ^ S[(S[i2] + S[j2]) & 255];
  }
  return out;
}

function chachaQR(s, a, b, c, d) {
  s[a] = (s[a] + s[b]) >>> 0; s[d] = rotr32(s[d] ^ s[a], 16);
  s[c] = (s[c] + s[d]) >>> 0; s[b] = rotr32(s[b] ^ s[c], 12);
  s[a] = (s[a] + s[b]) >>> 0; s[d] = rotr32(s[d] ^ s[a], 8);
  s[c] = (s[c] + s[d]) >>> 0; s[b] = rotr32(s[b] ^ s[c], 7);
}

function _ivHex(v, nBytes, what) {
  

  what = _t(what, what);
  var t = String(v == null ? '' : v).replace(/[\s,:_-]/g, '');
  if (!t) return null;
  if (!/^[0-9a-fA-F]+$/.test(t)) throw new Error(_tf('err.hexonly', { what: what }, what + '必须是 Hex（0-9a-f），当前含非十六进制字符'));
  var b = hexToBytes(t);
  if (b.length !== nBytes) throw new Error(_tf('err.lenneed', { what: what, n: nBytes, h: nBytes * 2, cur: b.length }, what + '需 ' + nBytes + ' 字节（' + (nBytes * 2) + ' 位 Hex），当前 ' + b.length + ' 字节'));
  return b;
}

function chacha20Process(keyBytes, nonce, counter, data) {
  var state = new Uint32Array(16);
  state[0] = 0x61707865; state[1] = 0x3320646e; state[2] = 0x79622d32; state[3] = 0x6b206574;
  for (var i = 0; i < 8; i++) state[4+i] = readU32LE(keyBytes, i*4);
  state[12] = counter >>> 0;
  for (var j = 0; j < 3; j++) state[13+j] = readU32LE(nonce, j*4);
  var out = new Uint8Array(data.length);
  for (var off = 0; off < data.length; off += 64) {
    var w = new Uint32Array(state);
    for (var r = 0; r < 10; r++) {
      chachaQR(w, 0, 4, 8, 12); chachaQR(w, 1, 5, 9, 13); chachaQR(w, 2, 6, 10, 14); chachaQR(w, 3, 7, 11, 15);
      chachaQR(w, 0, 5, 10, 15); chachaQR(w, 1, 6, 11, 12); chachaQR(w, 2, 7, 8, 13); chachaQR(w, 3, 4, 9, 14);
    }
    var ks = new Uint8Array(64);
    for (var k = 0; k < 16; k++) writeU32LE((w[k] + state[k]) >>> 0, ks, k*4);
    var len = Math.min(64, data.length - off);
    for (var m = 0; m < len; m++) out[off+m] = data[off+m] ^ ks[m];
    state[12] = (state[12] + 1) >>> 0;
  }
  return out;
}

var MD5_K = new Uint32Array([
0xd76aa478,0xe8c7b756,0x242070db,0xc1bdceee,0xf57c0faf,0x4787c62a,0xa8304613,0xfd469501,0x698098d8,0x8b44f7af,0xffff5bb1,0x895cd7be,0x6b901122,0xfd987193,0xa679438e,0x49b40821,
0xf61e2562,0xc040b340,0x265e5a51,0xe9b6c7aa,0xd62f105d,0x02441453,0xd8a1e681,0xe7d3fbc8,0x21e1cde6,0xc33707d6,0xf4d50d87,0x455a14ed,0xa9e3e905,0xfcefa3f8,0x676f02d9,0x8d2a4c8a,
0xfffa3942,0x8771f681,0x6d9d6122,0xfde5380c,0xa4beea44,0x4bdecfa9,0xf6bb4b60,0xbebfbc70,0x289b7ec6,0xeaa127fa,0xd4ef3085,0x04881d05,0xd9d4d039,0xe6db99e5,0x1fa27cf8,0xc4ac5665,
0xf4292244,0x432aff97,0xab9423a7,0xfc93a039,0x655b59c3,0x8f0ccc92,0xffeff47d,0x85845dd1,0x6fa87e4f,0xfe2ce6e0,0xa3014314,0x4e0811a1,0xf7537e82,0xbd3af235,0x2ad7d2bb,0xeb86d391
]);
var MD5_S = [7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
function md5Digest(input) {
  var bytes = isByteView(input) ? new Uint8Array(input) : strToBytes(String(input));
  var bitLen = bytes.length * 8;
  var withOne = bytes.length + 1;
  var padLen = ((56 - (withOne % 64)) + 64) % 64;
  var total = withOne + padLen + 8;
  var msg = new Uint8Array(total);
  msg.set(bytes); msg[bytes.length] = 0x80;
  var dv = new DataView(msg.buffer);
  dv.setUint32(total - 8, bitLen >>> 0, true);
  dv.setUint32(total - 4, Math.floor(bitLen / 4294967296), true);
  var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (var off = 0; off < total; off += 64) {
    var M = new Uint32Array(16);
    for (var i = 0; i < 16; i++) M[i] = dv.getUint32(off + i*4, true);
    var A = a0, B = b0, C = c0, D = d0;
    for (var j = 0; j < 64; j++) {
      var F, g;
      if (j < 16) { F = (B & C) | (~B & D); g = j; }
      else if (j < 32) { F = (D & B) | (~D & C); g = (5*j + 1) % 16; }
      else if (j < 48) { F = B ^ C ^ D; g = (3*j + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7*j) % 16; }
      F = (F + A + MD5_K[j] + M[g]) >>> 0;
      A = D; D = C; C = B; B = (B + rotl32(F, MD5_S[j])) >>> 0;
    }
    a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
  }
  var out = new Uint8Array(16);
  var odv = new DataView(out.buffer);
  odv.setUint32(0, a0, true); odv.setUint32(4, b0, true);
  odv.setUint32(8, c0, true); odv.setUint32(12, d0, true);
  return out;
}

var SM3_IV = new Uint32Array([0x7380166f,0x4914b2b9,0x172442d7,0xda8a0600,0xa96f30bc,0x163138aa,0xe38dee4d,0xb0fb0e4e]);
var SM3_T = new Uint32Array(64);
for (var smi = 0; smi < 16; smi++) SM3_T[smi] = 0x79cc4519;
for (var smj = 16; smj < 64; smj++) SM3_T[smj] = 0x7a879d8a;
function sm3Digest(input) {
  var bytes = isByteView(input) ? new Uint8Array(input) : strToBytes(String(input));
  var bitLen = bytes.length * 8;
  var withOne = bytes.length + 1;
  var padLen = ((56 - (withOne % 64)) + 64) % 64;
  var total = withOne + padLen + 8;
  var msg = new Uint8Array(total);
  msg.set(bytes); msg[bytes.length] = 0x80;
  var dv = new DataView(msg.buffer);
  dv.setUint32(total - 8, Math.floor(bitLen / 4294967296), false);
  dv.setUint32(total - 4, bitLen >>> 0, false);
  var V = new Uint32Array(SM3_IV);
  for (var off = 0; off < total; off += 64) {
    var W = new Uint32Array(68), W1 = new Uint32Array(64);
    for (var i = 0; i < 16; i++) W[i] = dv.getUint32(off + i*4, false);
    for (var ii = 16; ii < 68; ii++) {
      var x = (W[ii-16] ^ W[ii-9] ^ rotl32(W[ii-3], 15)) >>> 0;
      x = (x ^ rotl32(x, 15) ^ rotl32(x, 23)) >>> 0;
      W[ii] = (x ^ rotl32(W[ii-13], 7) ^ W[ii-6]) >>> 0;
    }
    for (var j = 0; j < 64; j++) W1[j] = (W[j] ^ W[j+4]) >>> 0;
    var A = V[0], B = V[1], C = V[2], D = V[3], E = V[4], F = V[5], G = V[6], H = V[7];
    for (var k = 0; k < 64; k++) {
      var SS1 = rotl32((rotl32(A,12) + E + rotl32(SM3_T[k], k % 32)) >>> 0, 7);
      var SS2 = (SS1 ^ rotl32(A, 12)) >>> 0;
      var FF = k < 16 ? (A ^ B ^ C) : ((A & B) | (A & C) | (B & C));
      var GG = k < 16 ? (E ^ F ^ G) : ((E & F) | (~E & G));
      var TT1 = (FF + D + SS2 + W1[k]) >>> 0;
      var TT2 = (GG + H + SS1 + W[k]) >>> 0;
      D = C; C = rotl32(B, 9); B = A; A = TT1;
      H = G; G = rotl32(F, 19); F = E;
      E = (TT2 ^ rotl32(TT2, 9) ^ rotl32(TT2, 17)) >>> 0;
    }
    V[0] ^= A; V[1] ^= B; V[2] ^= C; V[3] ^= D; V[4] ^= E; V[5] ^= F; V[6] ^= G; V[7] ^= H;
  }
  var out = new Uint8Array(32);
  var odv = new DataView(out.buffer);
  for (var m = 0; m < 8; m++) odv.setUint32(m*4, V[m], false);
  return out;
}

var BLAKE2S_IV = new Uint32Array([0x6A09E667,0xBB67AE85,0x3C6EF372,0xA54FF53A,0x510E527F,0x9B05688C,0x1F83D9AB,0x5BE0CD19]);
var BLAKE2S_SIGMA = [
[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],[14,10,4,8,9,15,13,6,1,12,0,2,11,7,5,3],
[11,8,12,0,5,2,15,13,10,14,3,6,7,1,9,4],[7,9,3,1,13,12,11,14,2,6,5,10,4,0,15,8],
[9,0,5,7,2,4,10,15,14,1,11,12,6,8,3,13],[2,12,6,10,0,11,8,3,4,13,7,5,15,14,1,9],
[12,5,1,15,14,13,4,10,0,7,6,3,9,2,8,11],[13,11,7,14,12,1,3,9,5,0,15,4,8,6,2,10],
[6,15,14,9,11,3,0,8,12,2,13,7,1,4,10,5],[10,2,8,4,7,6,1,5,15,11,9,14,3,12,13,0]
];
function blake2sCompress(h, block, t, last) {
  var v = new Uint32Array(16);
  for (var i = 0; i < 8; i++) v[i] = h[i];
  for (var j = 0; j < 8; j++) v[j+8] = BLAKE2S_IV[j];
  v[12] ^= t >>> 0; v[13] ^= Math.floor(t / 4294967296);
  if (last) v[14] = (~v[14]) >>> 0;
  var m = new Uint32Array(16);
  for (var k = 0; k < 16; k++) m[k] = readU32LE(block, k*4);
  function G(a, b, c, d, x, y) {
    v[a] = (v[a] + v[b] + x) >>> 0; v[d] = rotr32(v[d] ^ v[a], 16);
    v[c] = (v[c] + v[d]) >>> 0; v[b] = rotr32(v[b] ^ v[c], 12);
    v[a] = (v[a] + v[b] + y) >>> 0; v[d] = rotr32(v[d] ^ v[a], 8);
    v[c] = (v[c] + v[d]) >>> 0; v[b] = rotr32(v[b] ^ v[c], 7);
  }
  for (var r = 0; r < 10; r++) {
    var s = BLAKE2S_SIGMA[r];
    G(0,4,8,12,m[s[0]],m[s[1]]); G(1,5,9,13,m[s[2]],m[s[3]]);
    G(2,6,10,14,m[s[4]],m[s[5]]); G(3,7,11,15,m[s[6]],m[s[7]]);
    G(0,5,10,15,m[s[8]],m[s[9]]); G(1,6,11,12,m[s[10]],m[s[11]]);
    G(2,7,8,13,m[s[12]],m[s[13]]); G(3,4,9,14,m[s[14]],m[s[15]]);
  }
  for (var n = 0; n < 8; n++) h[n] = (h[n] ^ v[n] ^ v[n+8]) >>> 0;
}
function blake2sDigest(input, outLen) {
  var bytes = isByteView(input) ? new Uint8Array(input) : strToBytes(String(input));
  var os = outLen || 32;
  var h = new Uint32Array(BLAKE2S_IV);
  h[0] ^= 0x01010000 ^ os;
  var total = bytes.length;
  if (total === 0) blake2sCompress(h, new Uint8Array(64), 0, true);
  else {
    var off = 0;
    while (off < total) {
      var len = Math.min(64, total - off);
      var blk = new Uint8Array(64);
      blk.set(bytes.subarray(off, off + len));
      off += len;
      blake2sCompress(h, blk, off, off >= total);
    }
  }
  var out = new Uint8Array(os);
  for (var i = 0; i < os; i++) out[i] = (h[i >> 2] >>> ((i & 3) * 8)) & 0xff;
  return out;
}

async function webCryptoHash(name, bytes) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var buf = await crypto.subtle.digest(name, bytes);
  return new Uint8Array(buf);
}

var B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function base32Encode(bytes) {
  var bits = 0, value = 0, out = '';
  for (var i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i]; bits += 8;
    while (bits >= 5) { out += B32_ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; }
  }
  if (bits > 0) out += B32_ALPHABET[(value << (5 - bits)) & 31];
  while (out.length % 8) out += '=';
  return out;
}
function base32Decode(str) {
  var s = String(str).toUpperCase().replace(/=+$/g, '').replace(/\s+/g, '');
  var bits = 0, value = 0, out = [];
  for (var i = 0; i < s.length; i++) {
    var idx = B32_ALPHABET.indexOf(s[i]);
    if (idx === -1) throw new Error(_tf('err.badchar', { codec: 'Base32', c: s[i] }, '非法的 Base32 字符: ' + s[i]));
    value = (value << 5) | idx; bits += 5;
    if (bits >= 8) { out.push((value >>> (bits - 8)) & 0xff); bits -= 8; }
  }
  return new Uint8Array(out);
}

var B58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
var B58_IDX = (function () {
  var t = new Int8Array(128);
  for (var i = 0; i < 128; i++) t[i] = -1;
  for (var j = 0; j < B58_ALPHABET.length; j++) t[B58_ALPHABET.charCodeAt(j)] = j;
  return t;
})();

function base58Encode(bytes) {
  var n = bytes.length;
  if (n === 0) return '';
  var zeros = 0;
  while (zeros < n && bytes[zeros] === 0) zeros++;
  if (zeros === n) return '1'.repeat(zeros);
  var M3 = 16777216;
  var digits = new Uint32Array(Math.ceil((n - zeros) * 1.366) + 2);
  var nd = 1, i = zeros, j, v, c;
  for (; i + 3 <= n; i += 3) {
    c = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    for (j = 0; j < nd; j++) { v = digits[j] * M3 + c; digits[j] = v % 58; c = (v / 58) | 0; }
    while (c > 0) { digits[nd++] = c % 58; c = (c / 58) | 0; }
  }
  for (; i < n; i++) {
    c = bytes[i];
    for (j = 0; j < nd; j++) { v = digits[j] * 256 + c; digits[j] = v % 58; c = (v / 58) | 0; }
    while (c > 0) { digits[nd++] = c % 58; c = (c / 58) | 0; }
  }
  var out = '1'.repeat(zeros);
  for (var k = nd - 1; k >= 0; k--) out += B58_ALPHABET[digits[k]];
  return out;
}
function base58Decode(str) {
  var s = String(str).trim();
  var zeros = 0;
  while (zeros < s.length && s[zeros] === '1') zeros++;
  if (zeros === s.length) return new Uint8Array(zeros);
  var M3 = 195112; 
  var buf = new Uint8Array(Math.ceil((s.length - zeros) * 0.7326) + 2);
  var nb = 1, i = zeros, j, v, c, code, d, t;
  for (; i + 3 <= s.length; i += 3) {
    c = 0;
    for (t = 0; t < 3; t++) {
      code = s.charCodeAt(i + t); d = code < 128 ? B58_IDX[code] : -1;
      if (d < 0) throw new Error(_tf('err.badchar', { codec: 'Base58', c: s[i + t] }, '非法的 Base58 字符: ' + s[i + t]));
      c = c * 58 + d;
    }
    for (j = 0; j < nb; j++) { v = buf[j] * M3 + c; buf[j] = v & 0xff; c = v >>> 8; }
    while (c > 0) { buf[nb++] = c & 0xff; c = c >>> 8; }
  }
  for (; i < s.length; i++) {
    code = s.charCodeAt(i); d = code < 128 ? B58_IDX[code] : -1;
    if (d < 0) throw new Error(_tf('err.badchar', { codec: 'Base58', c: s[i] }, '非法的 Base58 字符: ' + s[i]));
    c = d;
    for (j = 0; j < nb; j++) { v = buf[j] * 58 + c; buf[j] = v & 0xff; c = v >>> 8; }
    while (c > 0) { buf[nb++] = c & 0xff; c = c >>> 8; }
  }
  var out = new Uint8Array(zeros + nb);
  for (var k = 0; k < nb; k++) out[out.length - 1 - k] = buf[k];
  return out;
}

function base85Encode(bytes) {
  var out = '';
  for (var i = 0; i < bytes.length; i += 4) {
    var chunk = bytes.subarray(i, i+4);
    var pad = 4 - chunk.length;
    var n = 0;
    for (var j = 0; j < 4; j++) n = n * 256 + (j < chunk.length ? chunk[j] : 0);
    if (n === 0 && chunk.length === 4) { out += 'z'; continue; }
    var s = '';
    for (var k = 0; k < 5; k++) { s = String.fromCharCode(33 + (n % 85)) + s; n = Math.floor(n / 85); }
    out += pad === 0 ? s : s.slice(0, 5 - pad);
  }
  return out;
}
function base85Decode(str) {
  var s = String(str).replace(/\s+/g, '');
  var out = [];
  var i = 0;
  while (i < s.length) {
    if (s[i] === 'z') { out.push(0,0,0,0); i++; continue; }
    var n = 0, count = 0;
    while (count < 5 && i < s.length) {
      var c = s.charCodeAt(i);
      if (c < 33 || c > 117) throw new Error(_tf('err.badchar', { codec: 'Base85', c: s[i] }, '非法的 Base85 字符: ' + s[i]));
      n = n * 85 + (c - 33); count++; i++;
    }
    

    for (var p = count; p < 5; p++) n = n * 85 + 84;
    var bc = count - 1;
    var tmp = [0,0,0,0];
    for (var j = 3; j >= 0; j--) { tmp[j] = n % 256; n = Math.floor(n / 256); }
    for (var k = 0; k < bc; k++) out.push(tmp[k]);
  }
  return new Uint8Array(out);
}

var HTML_NAMED = { amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0',copy:'\u00a9',reg:'\u00ae',trade:'\u2122',hellip:'\u2026',mdash:'\u2014',ndash:'\u2013',laquo:'\u00ab',raquo:'\u00bb',times:'\u00d7',divide:'\u00f7',deg:'\u00b0',plusmn:'\u00b1',euro:'\u20ac',pound:'\u00a3',yen:'\u00a5',sect:'\u00a7',para:'\u00b6',middot:'\u00b7',bull:'\u2022',dagger:'\u2020' };
function htmlEncode(str) { return String(str).replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); }
function htmlDecode(str) {
  return String(str).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, function (m, ent) {
    if (ent[0] === '#') {
      var code = (ent[1] === 'x' || ent[1] === 'X') ? parseInt(ent.slice(2), 16) : parseInt(ent.slice(1), 10);
      if (!isNaN(code)) return String.fromCodePoint(code);
    }
    var n = HTML_NAMED[ent.toLowerCase()];
    return n !== undefined ? n : m;
  });
}
function unicodeEscape(str) {
  var out = '';
  for (var i = 0; i < str.length; i++) {
    var cp = str.codePointAt(i);
    if (cp > 0xffff) {
      var hi = Math.floor((cp - 0x10000) / 0x400) + 0xd800;
      var lo = ((cp - 0x10000) % 0x400) + 0xdc00;
      out += '\\u' + hi.toString(16).padStart(4,'0') + '\\u' + lo.toString(16).padStart(4,'0');
      i++;
    } else out += '\\u' + cp.toString(16).padStart(4,'0');
  }
  return out;
}
function unicodeUnescape(str) {
  return String(str)
    .replace(/\\u\{([0-9a-fA-F]+)\}/g, function (m, h) { return String.fromCodePoint(parseInt(h, 16)); })
    .replace(/\\u([0-9a-fA-F]{4})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); })
    .replace(/\\x([0-9a-fA-F]{2})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); })
    .replace(/\\U([0-9a-fA-F]{8})/g, function (m, h) { return String.fromCodePoint(parseInt(h, 16)); });
}
function rot13(str) { return String(str).replace(/[a-zA-Z]/g, function (c) { var b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + 13) % 26) + b); }); }
function caesarShift(str, shift) {
  var n = parseInt(shift, 10);
  if (isNaN(n)) throw new Error(_tf('err.shift.num', null, '请输入有效的移位数'));
  n = ((n % 26) + 26) % 26;
  return String(str).replace(/[a-zA-Z]/g, function (c) { var b = c <= 'Z' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + n) % 26) + b); });
}
function caesarUnshift(str, shift) {
  var n = parseInt(shift, 10);
  if (isNaN(n)) throw new Error(_tf('err.shift.num', null, '请输入有效的移位数'));
  return caesarShift(str, -n);
}
var MORSE_MAP = {'A':'.-','B':'-...','C':'-.-.','D':'-..','E':'.','F':'..-.','G':'--.','H':'....','I':'..','J':'.---','K':'-.-','L':'.-..','M':'--','N':'-.','O':'---','P':'.--.','Q':'--.-','R':'.-.','S':'...','T':'-','U':'..-','V':'...-','W':'.--','X':'-..-','Y':'-.--','Z':'--..','0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....','6':'-....','7':'--...','8':'---..','9':'----.','.':'.-.-.-',',':'--..--','?':'..--..',"'":'.----.','!':'-.-.--','/':'-..-.','(':'-.--.',')':'-.--.-','&':'.-...',':':'---...',';':'-.-.-.','=':'-...-','+':'.-.-.','-':'-....-','_':'..--.-','"':'.-..-.','$':'...-..-','@':'.--.-.'};
var MORSE_REVERSE = {};
for (var mk in MORSE_MAP) MORSE_REVERSE[MORSE_MAP[mk]] = mk;
function morseEncode(str) {
  return String(str).toUpperCase().split(/\s+/).map(function (w) {
    return w.split('').map(function (ch) { return MORSE_MAP[ch] || ''; }).filter(Boolean).join(' ');
  }).join(' / ');
}
function morseDecode(str) {
  return String(str).trim().split(/\s*\/\s*/).map(function (w) {
    return w.trim().split(/\s+/).map(function (c) { return MORSE_REVERSE[c] || ''; }).join('');
  }).join(' ');
}

function pemToBuffer(pem) {
  var s = String(pem).trim();
  var b64 = s.replace(/-----BEGIN [^-]+-----/g, '').replace(/-----END [^-]+-----/g, '').replace(/\s+/g, '');
  return base64ToBytes(b64);
}

async function rsaPssSign(dataBytes, privPem) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var key = await crypto.subtle.importKey('pkcs8', pemToBuffer(privPem),
    { name: 'RSA-PSS', hash: 'SHA-256' }, false, ['sign']);
  var sig = await crypto.subtle.sign({ name: 'RSA-PSS', saltLength: 32 }, key, dataBytes);
  return new Uint8Array(sig);
}
async function rsaPssVerify(dataBytes, sigBytes, pubPem) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var key = await crypto.subtle.importKey('spki', pemToBuffer(pubPem),
    { name: 'RSA-PSS', hash: 'SHA-256' }, false, ['verify']);
  return await crypto.subtle.verify({ name: 'RSA-PSS', saltLength: 32 }, key, sigBytes, dataBytes);
}

async function rsaEncryptData(data, pubPem) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var key = await crypto.subtle.importKey('spki', pemToBuffer(pubPem), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  var modLen = key.algorithm.modulusLength / 8;
  var maxLen = modLen - 66;
  if (maxLen <= 0) throw new Error(_tf('err.rsa.short', null, 'RSA 密钥长度不足'));
  var parts = [];
  if (data.length === 0) {
    var ct0 = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, new Uint8Array(0));
    parts.push(new Uint8Array(ct0));
  } else {
    for (var i = 0; i < data.length; i += maxLen) {
      var ct = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, data.subarray(i, i + maxLen));
      parts.push(new Uint8Array(ct));
    }
  }
  var out = new Uint8Array(parts.length * modLen);
  parts.forEach(function (p, i) { out.set(p, i * modLen); });
  return out;
}
async function rsaDecryptData(cipher, privPem) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var key = await crypto.subtle.importKey('pkcs8', pemToBuffer(privPem), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
  var modLen = key.algorithm.modulusLength / 8;
  if (cipher.length % modLen !== 0) throw new Error(_tf('err.ct.keymismatch', null, '密文长度与密钥不匹配'));
  var parts = [];
  for (var off = 0; off < cipher.length; off += modLen) {
    var pt = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, key, cipher.subarray(off, off + modLen));
    parts.push(new Uint8Array(pt));
  }
  var total = parts.reduce(function (s, p) { return s + p.length; }, 0);
  var out = new Uint8Array(total);
  var o2 = 0;
  parts.forEach(function (p) { out.set(p, o2); o2 += p.length; });
  return out;
}
async function ecdsaSignData(data, privPem, curve) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var key = await crypto.subtle.importKey('pkcs8', pemToBuffer(privPem), { name: 'ECDSA', namedCurve: curve }, false, ['sign']);
  var sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, data);
  return new Uint8Array(sig);
}
async function ecdsaVerifyData(data, sigBytes, pubPem, curve) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var key = await crypto.subtle.importKey('spki', pemToBuffer(pubPem), { name: 'ECDSA', namedCurve: curve }, false, ['verify']);
  var ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sigBytes, data);
  return ok ? '签名有效' : '签名无效';
}
async function ed25519SignData(data, privPem) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var key = await crypto.subtle.importKey('pkcs8', pemToBuffer(privPem), { name: 'Ed25519' }, false, ['sign']);
  var sig = await crypto.subtle.sign({ name: 'Ed25519' }, key, data);
  return new Uint8Array(sig);
}
async function ed25519VerifyData(data, sigBytes, pubPem) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var key = await crypto.subtle.importKey('spki', pemToBuffer(pubPem), { name: 'Ed25519' }, false, ['verify']);
  var ok = await crypto.subtle.verify({ name: 'Ed25519' }, key, sigBytes, data);
  return ok ? '签名有效' : '签名无效';
}
async function ecdhDerive(privPem, pubPem, curve) {
  if (!window.crypto || !crypto.subtle) throw new Error(_t('err.nowebcrypto', '当前环境不支持 Web Crypto'));
  var priv = await crypto.subtle.importKey('pkcs8', pemToBuffer(privPem), { name: 'ECDH', namedCurve: curve }, false, ['deriveBits']);
  var pub = await crypto.subtle.importKey('spki', pemToBuffer(pubPem), { name: 'ECDH', namedCurve: curve }, false, []);
  var bits = await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  return new Uint8Array(bits);
}

var ALGOS = [];

var _ALGO_MAP = Object.create(null), _ALGO_MAP_LEN = -1;
function algoMap() {
  if (_ALGO_MAP_LEN !== ALGOS.length) {
    _ALGO_MAP = Object.create(null);
    for (var i = 0; i < ALGOS.length; i++) _ALGO_MAP[ALGOS[i].id] = ALGOS[i];
    _ALGO_MAP_LEN = ALGOS.length;
  }
  return _ALGO_MAP;
}
function reg(cfg) {
  var M = algoMap();
  if (M[cfg.id]) {
    if (typeof console !== 'undefined' && console.warn) console.warn('算法重复注册，已跳过：' + cfg.id);
    return;
  }
  ALGOS.push(cfg);
  _ALGO_MAP[cfg.id] = cfg;
  _ALGO_MAP_LEN = ALGOS.length;
}
function bytesOut(bytes, fmt) {
if (typeof fmtEncode === 'function') return fmtEncode(bytes, fmt);
return fmt === 'hex' ? bytesToHex(bytes) : bytesToBase64(bytes);
}
function bytesIn(str, fmt) {
if (typeof fmtDecode === 'function') return fmtDecode(str, fmt);
return fmt === 'hex' ? hexToBytes(str) : base64ToBytes(str);
}
var FMT_LIST = (typeof OUT_FORMATS === 'object') ? Object.keys(OUT_FORMATS) : ['base64', 'hex'];

function pemArmorCipher(b) {
  var b64 = bytesToBase64(b).replace(/(.{64})/g, '$1\n');
  return '-----BEGIN CIPHER-----\n' + b64 + '\n-----END CIPHER-----';
}
function pemDearchor(s) {
  var m = String(s).match(/-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/);
  if (!m) throw new Error(_tf('err.pem.armor', null, 'PEM 装甲格式不正确：应有 -----BEGIN CIPHER----- / -----END CIPHER----- 两行'));
  return base64ToBytes(m[2].replace(/\s+/g, ''));
}
async function symEncryptInner(algo, bytes, key, mode, padMode, ivHex, embedIV, aadStr, saltHex, tagLen) {
  

  if (mode === 'CCM') tagLen = ccmTagLen(tagLen);
  else if (tagLen > 16) tagLen = 16;
  var bs = algo.blockSize;
  var saltB = saltHex ? hexToBytes(saltHex) : null;
  var evpM = null;
  if (typeof CURRENT_CONTAINER !== 'undefined') {
    if (CURRENT_CONTAINER === 'openssl') evpM = 'sha256';
    else if (CURRENT_CONTAINER === 'openssl-nosalt') evpM = 'sha256nosalt';
    else if (CURRENT_CONTAINER === 'cryptojs') evpM = 'md5';
  }
  if ((evpM === 'sha256' || evpM === 'md5') && !saltB) {
    saltB = crypto.getRandomValues(new Uint8Array(8));
  }
  

  var saltUsed = saltB;
  var keyBytes = await deriveKeyBytes(key, mode === 'XTS' ? algo.keyLen * 2 : algo.keyLen, saltB, evpM);
  var bf = algo.makeBlockFn(keyBytes.subarray(0, algo.keyLen));
  var iv = null;
  var ivProvided = false;
  if (mode === 'XTS') {
    
    if (bs !== 16) throw new Error(_tf('err.block128', { mode: 'XTS', algo: (algo.name || algo.id), n: bs }, 'XTS 模式仅支持 128 位（16 字节）块，' + (algo.name || algo.id) + ' 的块大小是 ' + bs + ' 字节'));
    var tweakFn = algo.makeBlockFn(keyBytes.subarray(algo.keyLen, algo.keyLen * 2));
    var tw = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(16));
    if (tw.length !== 16) throw new Error(_tf('err.tweak16', { mode: 'XTS' }, 'XTS 的 tweak 必须为 16 字节（32 位 Hex）'));
    if (ivHex) ivProvided = true;
    var xbody = xtsEnc(bytes, bf, tweakFn, tw);
    return { ciphertext: xbody, iv: tw, ivProvided: ivProvided , salt: saltUsed };
  }
  if (mode === 'KW' || mode === 'KWP') {
    

    if (bs !== 16) throw new Error(_tf('err.block128', { mode: mode, algo: (algo.name || algo.id), n: bs }, mode + ' 模式仅支持 128 位（16 字节）块，' + (algo.name || algo.id) + ' 的块大小是 ' + bs + ' 字节'));
    var wbody = (mode === 'KW') ? kwWrap(bf, bytes) : kwpWrap(bf, bytes);
    return { ciphertext: wbody, iv: null, ivProvided: false, salt: saltUsed };
  }
  if (mode === 'XEX') {
    

    if (bs !== 16) throw new Error(_tf('err.block128', { mode: 'XEX', algo: (algo.name || algo.id), n: bs }, 'XEX 模式仅支持 128 位（16 字节）块，' + (algo.name || algo.id) + ' 的块大小是 ' + bs + ' 字节'));
    var xw = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(16));
    if (xw.length !== 16) throw new Error(_tf('err.tweak16', { mode: 'XEX' }, 'XEX 的 tweak 必须为 16 字节（32 位 Hex）'));
    if (ivHex) ivProvided = true;
    var xbody = xexEnc(bytes, bf, xw);
    return { ciphertext: xbody, iv: xw, ivProvided: ivProvided, salt: saltUsed };
  }
  if (isAEAD(mode)) {
    

    if (!/^aes/.test(algo.id)) {
      throw new Error(_tf('err.aesonly', { mode: mode, algo: (algo.name || algo.id) }, mode + ' 模式仅支持 AES 系算法，' + (algo.name || algo.id) + ' 不适用'));
    }
    var aad = strToBytes(aadStr || '');
    if (mode === 'GCM') {
      var nLen = aeadNonceLen('GCM');
      var nonce = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(nLen));
      if (nonce.length !== nLen) throw new Error(_tf('err.nonce.len', { mode: 'GCM', n: nLen, h: nLen * 2 }, 'GCM 的 nonce 必须为 ' + nLen + ' 字节（' + (nLen * 2) + ' 位 Hex）'));
      if (ivHex) ivProvided = true;
      
      var nw = (typeof nonceGuard === 'function') ? nonceGuard('GCM', keyBytes, nonce) : null;
      

      var gu = (typeof gcmUseGuard === 'function') ? gcmUseGuard(keyBytes) : null;
      
      if (nw || gu) window._lastNonceWarning = [nw, gu].filter(Boolean).join('　⚠ ');
      var g = aesGcmEncrypt(bytes, keyBytes, nonce, aad);
      if (typeof nonceRemember === 'function') nonceRemember('GCM', keyBytes, nonce);
      if (typeof gcmUseInc === 'function') gcmUseInc(keyBytes);
      return { ciphertext: concatBytes(concatBytes(nonce, g.ciphertext), g.tag), iv: nonce, ivProvided: ivProvided , salt: saltUsed };
    }
    if (mode === 'CCM') {
      if (bytes.length === 0) throw new Error(_tf('err.ccm.empty', null, 'CCM 明文不能为空'));
      var nLen2 = aeadNonceLen('CCM');
      var nonce2 = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(nLen2));
      if (nonce2.length !== nLen2) throw new Error(_tf('err.nonce.len', { mode: 'CCM', n: nLen2, h: nLen2 * 2 }, 'CCM 的 nonce 必须为 ' + nLen2 + ' 字节（' + (nLen2 * 2) + ' 位 Hex）'));
      if (ivHex) ivProvided = true;
      var nw2 = (typeof nonceGuard === 'function') ? nonceGuard('CCM', keyBytes, nonce2) : null;
      if (nw2) window._lastNonceWarning = nw2;
      var c = aesCcmEncrypt(bytes, keyBytes, nonce2, aad, ccmTagLen(tagLen));
      if (typeof nonceRemember === 'function') nonceRemember('CCM', keyBytes, nonce2);
      return { ciphertext: concatBytes(concatBytes(nonce2, c.ciphertext), c.tag), iv: nonce2, ivProvided: ivProvided , salt: saltUsed };
    }
    if (mode === 'EAX') {
      var nLe = aeadNonceLen('EAX');
      var ne = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(nLe));
      if (ne.length !== nLe) throw new Error(_tf('err.nonce.len', { mode: 'EAX', n: nLe, h: nLe * 2 }, 'EAX 的 nonce 必须为 ' + nLe + ' 字节（' + (nLe * 2) + ' 位 Hex）'));
      if (ivHex) ivProvided = true;
      var nwe = (typeof nonceGuard === 'function') ? nonceGuard('EAX', keyBytes, ne) : null;
      if (nwe) window._lastNonceWarning = nwe;
      var ee = aesEaxEncrypt(bytes, keyBytes, ne, aad);
      if (typeof nonceRemember === 'function') nonceRemember('EAX', keyBytes, ne);
      return { ciphertext: concatBytes(concatBytes(ne, ee.ciphertext), ee.tag), iv: ne, ivProvided: ivProvided, salt: saltUsed };
    }
    if (mode === 'OCB') {
      var nLo = aeadNonceLen('OCB');
      var no = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(nLo));
      if (no.length !== nLo) throw new Error(_tf('err.nonce.len', { mode: 'OCB', n: nLo, h: nLo * 2 }, 'OCB 的 nonce 必须为 ' + nLo + ' 字节（' + (nLo * 2) + ' 位 Hex）'));
      if (ivHex) ivProvided = true;
      var nwo = (typeof nonceGuard === 'function') ? nonceGuard('OCB', keyBytes, no) : null;
      if (nwo) window._lastNonceWarning = nwo;
      var oo = aesOcbEncrypt(bytes, keyBytes, no, aad);
      if (typeof nonceRemember === 'function') nonceRemember('OCB', keyBytes, no);
      return { ciphertext: concatBytes(concatBytes(no, oo.ciphertext), oo.tag), iv: no, ivProvided: ivProvided, salt: saltUsed };
    }
    if (mode === 'GCMSIV') {
      

      if (keyBytes.length !== 16 && keyBytes.length !== 32)
        throw new Error(_tf('err.gcmsiv.key', { n: keyBytes.length }, 'GCM-SIV 只支持 AES-128 / AES-256（16 或 32 字节密钥），当前密钥 ' + keyBytes.length + ' 字节'));
      var nLenG = aeadNonceLen('GCMSIV');
      var ng2 = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(nLenG));
      if (ng2.length !== nLenG) throw new Error(_tf('err.nonce.len', { mode: 'GCM-SIV', n: 12, h: 24 }, 'GCM-SIV 的 nonce 必须为 12 字节（24 位 Hex）'));
      if (ivHex) ivProvided = true;
      var gs = sivCrypt(keyBytes, ng2, bytes, aad, true);
      return { ciphertext: concatBytes(ng2, gs), iv: ng2, ivProvided: ivProvided, salt: saltUsed };
    }
    
    var sivKey = await deriveKeyBytes(key, algo.keyLen * 2);
    var sv = aesSivEncrypt(bytes, sivKey, aad.length ? [aad] : []);
    return { ciphertext: concatBytes(sv.tag, sv.ciphertext), iv: null, ivProvided: false };
  }
  if (mode === 'PCBC') {
    var piv = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(bs));
    if (piv.length !== bs) throw new Error(_tf('err.iv.lenb', { mode: 'PCBC', n: bs }, 'PCBC 的 IV 必须为 ' + bs + ' 字节'));
    if (ivHex) ivProvided = true;
    return { ciphertext: pcbcEnc(bytes, bs, bf, padMode, piv), iv: piv, ivProvided: ivProvided , salt: saltUsed };
  }
  if (mode === 'CFB8' || mode === 'CFB1') {
    var fiv = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(bs));
    if (fiv.length !== bs) throw new Error(_tf('err.iv.lenb', { mode: mode, n: bs }, mode + ' 的 IV 必须为 ' + bs + ' 字节'));
    if (ivHex) ivProvided = true;
    var cbody = (mode === 'CFB8') ? cfb8Enc(bytes, bs, bf, fiv) : cfb1Enc(bytes, bs, bf, fiv);
    return { ciphertext: cbody, iv: fiv, ivProvided: ivProvided , salt: saltUsed };
  }
  if (isCTS(mode)) {
    if (bytes.length < bs) throw new Error(_tf('err.pt.min', { mode: 'CTS', n: bs }, 'CTS 明文至少需要 ' + bs + ' 字节'));
    var civ = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(bs));
    if (civ.length !== bs) throw new Error(_tf('err.iv.lenb', { mode: 'CTS', n: bs }, 'CTS 的 IV 必须为 ' + bs + ' 字节'));
    if (ivHex) ivProvided = true;
    var variant = mode === 'CTS-CS1' ? 'CS1' : (mode === 'CTS-CS2' ? 'CS2' : 'CS3');
    return { ciphertext: ctsEnc(bytes, bs, bf, civ, variant), iv: civ, ivProvided: ivProvided , salt: saltUsed };
  }
  if (mode === 'LRW') {
    if (bs !== 16) throw new Error(_tf('err.block128', { mode: 'LRW', algo: (algo.name || algo.id), n: bs }, 'LRW 仅支持 128 位块，' + (algo.name || algo.id) + ' 的块大小是 ' + bs + ' 字节'));
    if (bytes.length < 16) throw new Error(_tf('err.pt.min', { mode: 'LRW', n: 16 }, 'LRW 明文至少需要 16 字节'));
    var lkb = await deriveKeyBytes(key, algo.keyLen * 2, saltB, evpM);
    var lbf = algo.makeBlockFn(lkb.subarray(0, algo.keyLen));
    var lk2 = lkb.subarray(algo.keyLen, algo.keyLen + 16);
    var liv = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(16));
    if (liv.length !== 16) throw new Error(_tf('err.tweak16', { mode: 'LRW' }, 'LRW 的 tweak 必须为 16 字节（32 位 Hex）'));
    if (ivHex) ivProvided = true;
    return { ciphertext: lrwEnc(bytes, lbf, lk2, liv), iv: liv, ivProvided: ivProvided , salt: saltUsed };
  }
  if (mode === 'IGE') {
    var igv = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(bs * 2));
    if (igv.length !== bs * 2) throw new Error(_tf('err.ige.iv', { mode: 'IGE', n: bs * 2, h: bs * 4, a: bs, b: bs }, 'IGE 的 IV 必须为 ' + (bs * 2) + ' 字节（' + (bs * 4) + ' 位 Hex）：前 ' + bs + ' 字节是明文反馈初值，后 ' + bs + ' 字节是密文反馈初值'));
    if (ivHex) ivProvided = true;
    return { ciphertext: igeEnc(bytes, bs, bf.enc, padMode, igv), iv: igv, ivProvided: ivProvided, salt: saltUsed };
  }
  if (mode === 'biIGE') {
    var bgv = ivHex ? hexToBytes(ivHex) : crypto.getRandomValues(new Uint8Array(bs * 4));
    if (bgv.length !== bs * 4) throw new Error(_tf('err.biige.iv', { mode: 'biIGE', n: bs * 4, h: bs * 8, a: bs * 2, b: bs * 2 }, 'biIGE 的 IV 必须为 ' + (bs * 4) + ' 字节（' + (bs * 8) + ' 位 Hex）：前 ' + (bs * 2) + ' 字节是 ivec1，后 ' + (bs * 2) + ' 字节是 ivec2'));
    if (ivHex) ivProvided = true;
    return { ciphertext: biigeEnc(bytes, bs, bf.enc, padMode, bgv), iv: bgv, ivProvided: ivProvided, salt: saltUsed };
  }
  if (modeNeedsIV(mode)) {
    if (ivHex) {
      iv = hexToBytes(ivHex);
      if (iv.length !== bs) throw new Error(_tf('err.iv.len', { mode: 'IV', n: bs, h: bs * 2 }, 'IV 长度必须为 ' + bs + ' 字节（' + (bs * 2) + ' 位 Hex）'));
      ivProvided = true;
    } else {
      iv = crypto.getRandomValues(new Uint8Array(bs));
    }
  }
  var body = (bytes.length > CHUNK_THRESHOLD && BLOCK_MODES.indexOf(mode) >= 0)
    ? await modeEncAsync(bytes, bs, bf.enc, mode, padMode, iv)
    : modeEnc(bytes, bs, bf.enc, mode, padMode, iv);
  var wantEmbed = (embedIV === undefined) ? true : !!embedIV;
  var out = (modeNeedsIV(mode) && wantEmbed) ? concatBytes(iv, body) : body;
  return { ciphertext: out, iv: iv, ivProvided: ivProvided , salt: saltUsed };
}
async function symDecryptInner(algo, cipher, key, mode, padMode, ivHex, aadStr, saltHex, tagLen) {
  

  if (mode === 'CCM') tagLen = ccmTagLen(tagLen);
  else if (tagLen > 16) tagLen = 16;
  var bs = algo.blockSize;
  var saltB = saltHex ? hexToBytes(saltHex) : null;
  var evpM = null;
  if (typeof CURRENT_CONTAINER !== 'undefined') {
    if (CURRENT_CONTAINER === 'openssl') evpM = 'sha256';
    else if (CURRENT_CONTAINER === 'openssl-nosalt') evpM = 'sha256nosalt';
    else if (CURRENT_CONTAINER === 'cryptojs') evpM = 'md5';
  }
  var iv = null;
  var body = cipher;
  

  var keyBytes = await deriveKeyBytes(key, algo.keyLen, saltB, evpM);
  var bf0 = algo.makeBlockFn(keyBytes);
  if (mode === 'KW' || mode === 'KWP') {
    if (bs !== 16) throw new Error(_tf('err.block128', { mode: mode, algo: (algo.name || algo.id), n: bs }, mode + ' 模式仅支持 128 位（16 字节）块，' + (algo.name || algo.id) + ' 的块大小是 ' + bs + ' 字节'));
    return (mode === 'KW') ? kwUnwrap(bf0, cipher) : kwpUnwrap(bf0, cipher);
  }
  if (isAEAD(mode)) {
    if (!/^aes/.test(algo.id)) {
      throw new Error(_tf('err.aesonly', { mode: mode, algo: (algo.name || algo.id) }, mode + ' 模式仅支持 AES 系算法，' + (algo.name || algo.id) + ' 不适用'));
    }
    var aad2 = strToBytes(aadStr || '');
    if (mode === 'GCM') {
      var nl = aeadNonceLen('GCM');
      if (cipher.length < nl + 16) throw new Error(_tf('err.ct.short', { mode: 'GCM', t: 16 }, 'GCM 密文长度不足（需 nonce + 密文 + 16 字节标签）'));
      var ng = cipher.subarray(0, nl);
      var tg = cipher.subarray(cipher.length - 16);
      return aesGcmDecrypt(cipher.subarray(nl, cipher.length - 16), tg, keyBytes, ng, aad2);
    }
    if (mode === 'CCM') {
      var nl2 = aeadNonceLen('CCM');
      var ccmM2 = ccmTagLen(tagLen);
      if (cipher.length < nl2 + ccmM2) throw new Error(_tf('err.ct.short', { mode: 'CCM', t: ccmM2 }, 'CCM 密文长度不足（需 nonce + 密文 + ' + ccmM2 + ' 字节标签）'));
      var nc = cipher.subarray(0, nl2);
      var tc = cipher.subarray(cipher.length - ccmM2);
      return aesCcmDecrypt(cipher.subarray(nl2, cipher.length - ccmM2), tc, keyBytes, nc, aad2, ccmM2);
    }
    if (mode === 'EAX') {
      var nlE = aeadNonceLen('EAX');
      if (cipher.length < nlE + 16) throw new Error(_tf('err.ct.short', { mode: 'EAX', t: 16 }, 'EAX 密文长度不足（需 nonce + 密文 + 16 字节标签）'));
      return aesEaxDecrypt(cipher.subarray(nlE, cipher.length - 16), cipher.subarray(cipher.length - 16), keyBytes, cipher.subarray(0, nlE), aad2);
    }
    if (mode === 'OCB') {
      var nlO = aeadNonceLen('OCB');
      if (cipher.length < nlO + 16) throw new Error(_tf('err.ct.short', { mode: 'OCB', t: 16 }, 'OCB 密文长度不足（需 nonce + 密文 + 16 字节标签）'));
      return aesOcbDecrypt(cipher.subarray(nlO, cipher.length - 16), cipher.subarray(cipher.length - 16), keyBytes, cipher.subarray(0, nlO), aad2);
    }
    if (mode === 'GCMSIV') {
      var nlG = aeadNonceLen('GCMSIV');
      if (cipher.length < nlG + 16) throw new Error(_tf('err.ct.short', { mode: 'GCM-SIV', t: 16 }, 'GCM-SIV 密文长度不足（需 nonce + 密文 + 16 字节标签）'));
      
      return sivCrypt(keyBytes, cipher.subarray(0, nlG), cipher.subarray(nlG), aad2, false);
    }
    var sivKey2 = await deriveKeyBytes(key, algo.keyLen * 2);
    if (cipher.length < 16) throw new Error(_tf('err.siv.short', null, 'SIV 密文长度不足（需 16 字节 V + 密文）'));
    return aesSivDecrypt(cipher, sivKey2, aad2.length ? [aad2] : []);
  }
  if (mode === 'PCBC') {
    if (cipher.length % bs) throw new Error(_tf('err.ct.blockmul', { mode: 'PCBC', n: bs }, 'PCBC 密文长度必须是块大小 ' + bs + ' 的整数倍'));
    if (!ivHex) throw new Error(_tf('err.need.iv', { mode: 'PCBC' }, 'PCBC 解密必须提供 IV'));
    return pcbcDec(cipher, bs, bf0, padMode, hexToBytes(ivHex));
  }
  if (mode === 'CFB8' || mode === 'CFB1') {
    if (!ivHex) throw new Error(_tf('err.need.iv', { mode: mode }, mode + ' 解密必须提供 IV'));
    return (mode === 'CFB8') ? cfb8Dec(cipher, bs, bf0, hexToBytes(ivHex)) : cfb1Dec(cipher, bs, bf0, hexToBytes(ivHex));
  }
  if (isCTS(mode)) {
    if (cipher.length < bs) throw new Error(_tf('err.ct.min', { mode: 'CTS', n: bs }, 'CTS 密文至少需要 ' + bs + ' 字节'));
    if (!ivHex) throw new Error(_tf('err.need.iv', { mode: 'CTS' }, 'CTS 解密必须提供 IV'));
    var variant2 = mode === 'CTS-CS1' ? 'CS1' : (mode === 'CTS-CS2' ? 'CS2' : 'CS3');
    return ctsDec(cipher, bs, bf0, bf0, hexToBytes(ivHex), variant2);
  }
  if (mode === 'LRW') {
    if (bs !== 16) throw new Error(_tf('err.block128b', { mode: 'LRW' }, 'LRW 仅支持 128 位块'));
    if (cipher.length < 16) throw new Error(_tf('err.ct.min', { mode: 'LRW', n: 16 }, 'LRW 密文至少需要 16 字节'));
    if (!ivHex) throw new Error(_tf('err.need.tweak', { mode: 'LRW' }, 'LRW 解密必须提供 tweak（填在 IV 框）'));
    var lkb2 = await deriveKeyBytes(key, algo.keyLen * 2, saltB, evpM);
    var lbf2 = algo.makeBlockFn(lkb2.subarray(0, algo.keyLen));
    return lrwDec(cipher, lbf2, lkb2.subarray(algo.keyLen, algo.keyLen + 16), hexToBytes(ivHex));
  }
  if (mode === 'XTS') {
    if (bs !== 16) throw new Error(_tf('err.block128', { mode: 'XTS', algo: (algo.name || algo.id), n: bs }, 'XTS 模式仅支持 128 位（16 字节）块，' + (algo.name || algo.id) + ' 的块大小是 ' + bs + ' 字节'));
    var kb = await deriveKeyBytes(key, algo.keyLen * 2);
    var dbf = algo.makeBlockFn(kb.subarray(0, algo.keyLen));
    var tbf = algo.makeBlockFn(kb.subarray(algo.keyLen, algo.keyLen * 2));
    if (!ivHex) throw new Error(_tf('err.need.tweak', { mode: 'XTS' }, 'XTS 解密必须提供 tweak（填在 IV 框）'));
    var tw = hexToBytes(ivHex);
    if (tw.length !== 16) throw new Error(_tf('err.tweak16', { mode: 'XTS' }, 'XTS 的 tweak 必须为 16 字节（32 位 Hex）'));
    return xtsDec(cipher, dbf, tbf, tw);
  }
  if (mode === 'XEX') {
    if (bs !== 16) throw new Error(_tf('err.block128', { mode: 'XEX', algo: (algo.name || algo.id), n: bs }, 'XEX 模式仅支持 128 位（16 字节）块，' + (algo.name || algo.id) + ' 的块大小是 ' + bs + ' 字节'));
    if (!ivHex) throw new Error(_tf('err.need.tweak', { mode: 'XEX' }, 'XEX 解密必须提供 tweak（填在 IV 框）'));
    var xtw = hexToBytes(ivHex);
    if (xtw.length !== 16) throw new Error(_tf('err.tweak16', { mode: 'XEX' }, 'XEX 的 tweak 必须为 16 字节（32 位 Hex）'));
    return xexDec(cipher, bf0, xtw);
  }
  var bf = bf0;
  if (mode === 'IGE') {
    if (!ivHex) throw new Error(_tf('err.need.ivn', { mode: 'IGE', n: bs * 2 }, 'IGE 解密必须提供 IV（' + (bs * 2) + ' 字节，填在 IV 框）'));
    var igv2 = hexToBytes(ivHex);
    if (igv2.length !== bs * 2) throw new Error(_tf('err.iv.lenb', { mode: 'IGE', n: bs * 2 }, 'IGE 的 IV 必须为 ' + (bs * 2) + ' 字节'));
    return igeDec(cipher, bs, bf.dec, padMode, igv2);
  }
  if (mode === 'biIGE') {
    if (!ivHex) throw new Error(_tf('err.need.ivn', { mode: 'biIGE', n: bs * 4 }, 'biIGE 解密必须提供 IV（' + (bs * 4) + ' 字节，填在 IV 框）'));
    var bgv2 = hexToBytes(ivHex);
    if (bgv2.length !== bs * 4) throw new Error(_tf('err.iv.lenb', { mode: 'biIGE', n: bs * 4 }, 'biIGE 的 IV 必须为 ' + (bs * 4) + ' 字节'));
    return biigeDec(cipher, bs, bf.dec, padMode, bgv2);
  }
  if (modeNeedsIV(mode)) {
    if (ivHex) {
      iv = hexToBytes(ivHex);
      if (iv.length !== bs) throw new Error(_tf('err.iv.len', { mode: 'IV', n: bs, h: bs * 2 }, 'IV 长度必须为 ' + bs + ' 字节（' + (bs * 2) + ' 位 Hex）'));
      

      try {
        return (cipher.length > CHUNK_THRESHOLD && BLOCK_MODES.indexOf(mode) >= 0)
          ? await modeDecAsync(cipher, bs, bf.dec, mode, padMode, iv, bf.enc)
          : modeDec(cipher, bs, bf.dec, mode, padMode, iv, bf.enc);
      } catch (e1) {
        if (cipher.length > bs && cipher.length % bs === 0) {
          try {
            var cpart = cipher.subarray(bs);
            return (cpart.length > CHUNK_THRESHOLD && BLOCK_MODES.indexOf(mode) >= 0)
              ? await modeDecAsync(cpart, bs, bf.dec, mode, padMode, iv, bf.enc)
              : modeDec(cpart, bs, bf.dec, mode, padMode, iv, bf.enc);
          } catch (e2) { throw e1; }
        }
        throw e1;
      }
    } else {
      

      if (cipher.length < bs * 2) {
        throw new Error(_tf('err.noiv.head', null, '未提供 IV：当前密文不含 IV 头（长度不足），请把加密时生成的 IV 填入 IV 框'));
      }
      iv = cipher.subarray(0, bs);
      body = cipher.subarray(bs);
    }
  }
  return (body.length > CHUNK_THRESHOLD && BLOCK_MODES.indexOf(mode) >= 0)
    ? await modeDecAsync(body, bs, bf.dec, mode, padMode, iv, bf.enc)
    : modeDec(body, bs, bf.dec, mode, padMode, iv, bf.enc);
}

reg({ id:'base64', name:'Base64', group:'编码', key:false, param:false,
  info:'标准 Base64 编码，输入文本按 UTF-8 处理。',
  enc:function(b){return bytesToBase64(b);}, dec:function(s){return base64ToBytes(s);} });
reg({ id:'base32', name:'Base32', group:'编码', key:false, param:false,
  info:'RFC 4648 Base32 编码。',
  enc:function(b){return base32Encode(b);}, dec:function(s){return base32Decode(s);} });
reg({ id:'base58', name:'Base58', group:'编码', key:false, param:false,
  info:'比特币风格 Base58。',
  enc:function(b){return base58Encode(b);}, dec:function(s){return base58Decode(s);} });
reg({ id:'base85', name:'Base85 (ASCII85)', group:'编码', key:false, param:false,
  info:'ASCII85 编码。',
  enc:function(b){return base85Encode(b);}, dec:function(s){return base85Decode(s);} });
reg({ id:'url', name:'URL 编码', group:'编码', key:false, param:false,
  info:'encodeURIComponent / decodeURIComponent。',
  enc:function(b){return encodeURIComponent(bytesToStr(b));}, dec:function(s){return strToBytes(decodeURIComponent(s));} });
reg({ id:'html', name:'HTML 实体', group:'编码', key:false, param:false,
  info:'转义 & < > " 单引号。',
  enc:function(b){return htmlEncode(bytesToStr(b));}, dec:function(s){return strToBytes(htmlDecode(s));} });
reg({ id:'unicode', name:'Unicode 转义序列', group:'编码', key:false, param:false,
  info:'\\uXXXX 形式。',
  enc:function(b){return unicodeEscape(bytesToStr(b));}, dec:function(s){return strToBytes(unicodeUnescape(s));} });
reg({ id:'hex', name:'16 进制编码', group:'编码', key:false, param:false,
  info:'每字节两位 Hex。',
  enc:function(b){return bytesToHex(b);}, dec:function(s){return hexToBytes(s);} });
reg({ id:'rot13', name:'ROT13', group:'编码', key:false, param:false,
  info:'字母旋转 13。',
  enc:function(b){return rot13(bytesToStr(b));}, dec:function(s){return strToBytes(rot13(s));} });
reg({ id:'caesar', name:'ASCII 移位 / 凯撒', group:'编码', key:false, param:true, paramLabel:'移位数（整数）',
  info:'仅对字母移位。',
  enc:function(b,k,p){return caesarShift(bytesToStr(b), p);}, dec:function(s,k,p){return strToBytes(caesarUnshift(s, p));} });
reg({ id:'morse', name:'摩尔斯电码', group:'编码', key:false, param:false,
  info:'字母间用空格，词间用 / 分隔。',
  enc:function(b){return morseEncode(bytesToStr(b));}, dec:function(s){return strToBytes(morseDecode(s));} });
reg({ id:'binary', name:'二进制', group:'编码', key:false, param:false,
  info:'每字节 8 位二进制。',
  enc:function(b){return Array.prototype.map.call(b,function(x){return x.toString(2).padStart(8,'0');}).join(' ');},
  dec:function(s){return new Uint8Array(String(s).trim().split(/\s+/).filter(Boolean).map(function(x){var v=parseInt(x,2);if(isNaN(v)||v>255)throw new Error(_tf('err.badbin', { c: x }, '非法二进制:' + x));return v;}));} });
reg({ id:'octal', name:'八进制', group:'编码', key:false, param:false,
  info:'每字节 3 位八进制。',
  enc:function(b){return Array.prototype.map.call(b,function(x){return x.toString(8).padStart(3,'0');}).join(' ');},
  dec:function(s){return new Uint8Array(String(s).trim().split(/\s+/).filter(Boolean).map(function(x){var v=parseInt(x,8);if(isNaN(v)||v>255)throw new Error(_tf('err.badoct', { c: x }, '非法八进制:' + x));return v;}));} });

var SHA256_K = new Uint32Array([
0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
]);
var SHA256_IV = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
var SHA224_IV = new Uint32Array([0xc1059ed8,0x367cd507,0x3070dd17,0xf70e5939,0xffc00b31,0x68581511,0x64f98fa7,0xbefa4fa4]);
function sha256Core(input, iv, outWords) {
  var h = iv.slice();
  var ml = input.length * 8;
  var total = Math.ceil((input.length + 9) / 64) * 64;
  var buf = new Uint8Array(total);
  buf.set(input);
  buf[input.length] = 0x80;
  var hiLen = Math.floor(ml / 4294967296), loLen = ml >>> 0;
  buf[total-8]=(hiLen>>>24)&255; buf[total-7]=(hiLen>>>16)&255; buf[total-6]=(hiLen>>>8)&255; buf[total-5]=hiLen&255;
  buf[total-4]=(loLen>>>24)&255; buf[total-3]=(loLen>>>16)&255; buf[total-2]=(loLen>>>8)&255; buf[total-1]=loLen&255;
  var w = new Uint32Array(64);
  for (var o = 0; o < total; o += 64) {
    for (var i = 0; i < 16; i++) w[i] = readU32BE(buf, o + i * 4);
    for (var i = 16; i < 64; i++) {
      var s0 = rotr32(w[i-15],7) ^ rotr32(w[i-15],18) ^ (w[i-15]>>>3);
      var s1 = rotr32(w[i-2],17) ^ rotr32(w[i-2],19) ^ (w[i-2]>>>10);
      w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
    }
    var a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],hh=h[7];
    for (var i = 0; i < 64; i++) {
      var S1 = rotr32(e,6) ^ rotr32(e,11) ^ rotr32(e,25);
      var ch = ((e & f) ^ (~e & g)) >>> 0;
      var t1 = (hh + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      var S0 = rotr32(a,2) ^ rotr32(a,13) ^ rotr32(a,22);
      var maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      var t2 = (S0 + maj) >>> 0;
      hh=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
    }
    h[0]=(h[0]+a)>>>0; h[1]=(h[1]+b)>>>0; h[2]=(h[2]+c)>>>0; h[3]=(h[3]+d)>>>0;
    h[4]=(h[4]+e)>>>0; h[5]=(h[5]+f)>>>0; h[6]=(h[6]+g)>>>0; h[7]=(h[7]+hh)>>>0;
  }
  var out = new Uint8Array(outWords * 4);
  for (var i = 0; i < outWords; i++) writeU32BE(h[i], out, i * 4);
  return out;
}
function sha224Digest(input) { return sha256Core(input, SHA224_IV, 7); }

var KEC_MASK = (1n << 64n) - 1n;   
function kecStateNew() { var s = new Array(50); for (var i = 0; i < 50; i++) s[i] = 0; return s; }

var KEC_RC = [
0x0000000000000001n,0x0000000000008082n,0x800000000000808An,0x8000000080008000n,
0x000000000000808Bn,0x0000000080000001n,0x8000000080008081n,0x8000000000008009n,
0x000000000000008An,0x0000000000000088n,0x0000000080008009n,0x000000008000000An,
0x000000008000808Bn,0x800000000000008Bn,0x8000000000008089n,0x8000000000008003n,
0x8000000000008002n,0x8000000000000080n,0x000000000000800An,0x800000008000000An,
0x8000000080008081n,0x8000000000008080n,0x0000000080000001n,0x8000000080008008n
];
var KEC_RC_LO = [], KEC_RC_HI = [];
for (var _k = 0; _k < KEC_RC.length; _k++) {
  KEC_RC_LO.push(Number(KEC_RC[_k] & 0xffffffffn));
  KEC_RC_HI.push(Number((KEC_RC[_k] >> 32n) & 0xffffffffn));
}
var KEC_ROT = [
[0,36,3,41,18],[1,44,10,45,2],[62,6,43,15,61],[28,55,25,21,56],[27,20,39,8,14]
];

var KEC_ROTF = new Int32Array(25), KEC_PI = new Int32Array(25);
var KEC_X1 = new Int32Array(25), KEC_X2 = new Int32Array(25);
(function () {
  for (var x = 0; x < 5; x++) for (var y = 0; y < 5; y++) {
    var i = x + 5 * y;
    KEC_ROTF[i] = KEC_ROT[x][y];
    KEC_PI[i]   = y + 5 * ((2 * x + 3 * y) % 5);
    KEC_X1[i]   = ((x + 1) % 5) + 5 * y;
    KEC_X2[i]   = ((x + 2) % 5) + 5 * y;
  }
})();
var KEC_TP1 = new Int32Array([1, 2, 3, 4, 0]);
var KEC_TM4 = new Int32Array([4, 0, 1, 2, 3]);

var _kecCh = new Int32Array(5), _kecCl = new Int32Array(5);
var _kecDh = new Int32Array(5), _kecDl = new Int32Array(5);
var _kecBh = new Int32Array(25), _kecBl = new Int32Array(25);

function keccakF(S, rounds) {
  

  var start = (rounds === undefined || rounds === 24) ? 0 : (24 - rounds);
  var Ch = _kecCh, Cl = _kecCl, Dh = _kecDh, Dl = _kecDl, Bh = _kecBh, Bl = _kecBl;
  var x, y, r, hi, lo, t, m, n, i4, dst;
  for (r = start; r < 24; r++) {
    
    for (x = 0; x < 5; x++) {
      var a = 2 * x, b = a + 10, c = a + 20, d = a + 30, e = a + 40;
      Ch[x] = (S[a+1] ^ S[b+1] ^ S[c+1] ^ S[d+1] ^ S[e+1]) >>> 0;
      Cl[x] = (S[a]   ^ S[b]   ^ S[c]   ^ S[d]   ^ S[e]  ) >>> 0;
    }
    
    for (x = 0; x < 5; x++) {
      var p1 = KEC_TP1[x], m4 = KEC_TM4[x];
      var h1 = Ch[p1], l1 = Cl[p1];
      var rh = ((h1 << 1) | (l1 >>> 31)) >>> 0;
      var rl = ((l1 << 1) | (h1 >>> 31)) >>> 0;
      Dh[x] = (Ch[m4] ^ rh) >>> 0;
      Dl[x] = (Cl[m4] ^ rl) >>> 0;
    }
    

    for (y = 0; y < 5; y++) for (x = 0; x < 5; x++) {
      i4 = x + 5 * y;
      hi = (S[2*i4+1] ^ Dh[x]) >>> 0;
      lo = (S[2*i4]   ^ Dl[x]) >>> 0;
      n = KEC_ROTF[i4];
      if (n === 0) {  }
      else if (n >= 32) {
        m = n - 32;
        if (m === 0) { t = hi; hi = lo; lo = t; }
        else {
          t  = ((lo << m) | (hi >>> (32 - m))) >>> 0;
          lo = ((hi << m) | (lo >>> (32 - m))) >>> 0;
          hi = t;
        }
      } else {
        t  = ((hi << n) | (lo >>> (32 - n))) >>> 0;
        lo = ((lo << n) | (hi >>> (32 - n))) >>> 0;
        hi = t;
      }
      dst = KEC_PI[i4];
      Bh[dst] = hi; Bl[dst] = lo;
    }
    
    for (i4 = 0; i4 < 25; i4++) {
      var i5 = KEC_X1[i4], i6 = KEC_X2[i4];
      S[2*i4+1] = (Bh[i4] ^ (~Bh[i5] & Bh[i6])) >>> 0;
      S[2*i4]   = (Bl[i4] ^ (~Bl[i5] & Bl[i6])) >>> 0;
    }
    
    S[1] = (S[1] ^ KEC_RC_HI[r]) >>> 0;
    S[0] = (S[0] ^ KEC_RC_LO[r]) >>> 0;
  }
}

function kecXorLane(S, laneIdx, bytes, off) {
  var lo = (bytes[off] | (bytes[off+1] << 8) | (bytes[off+2] << 16) | (bytes[off+3] << 24)) >>> 0;
  var hi = (bytes[off+4] | (bytes[off+5] << 8) | (bytes[off+6] << 16) | (bytes[off+7] << 24)) >>> 0;
  S[2*laneIdx]   = (S[2*laneIdx]   ^ lo) >>> 0;
  S[2*laneIdx+1] = (S[2*laneIdx+1] ^ hi) >>> 0;
}
function keccakStateToBytes(S, lanes) {
  var out = new Uint8Array(lanes * 8);
  for (var i = 0; i < lanes; i++) {
    var lo = S[2*i], hi = S[2*i+1];
    out[i*8]   = lo & 0xff;        out[i*8+1] = (lo >>> 8) & 0xff;
    out[i*8+2] = (lo >>> 16) & 0xff; out[i*8+3] = (lo >>> 24) & 0xff;
    out[i*8+4] = hi & 0xff;        out[i*8+5] = (hi >>> 8) & 0xff;
    out[i*8+6] = (hi >>> 16) & 0xff; out[i*8+7] = (hi >>> 24) & 0xff;
  }
  return out;
}
function keccakAbsorb(S, input, rateBytes, padByte) {
  padByte = (padByte === undefined) ? 0x1F : padByte;
  var lanes = rateBytes / 8;
  var off = 0;
  var blocks = Math.floor(input.length / rateBytes);
  for (var b = 0; b < blocks; b++) {
    for (var i = 0; i < lanes; i++) kecXorLane(S, i, input, off + i * 8);
    keccakF(S);
    off += rateBytes;
  }
  var rem = input.length - off;
  var pad = new Uint8Array(rateBytes);
  pad.set(input.subarray(off));
  pad[rem] = padByte;               
  pad[rateBytes - 1] |= 0x80;
  for (var i = 0; i < lanes; i++) kecXorLane(S, i, pad, i * 8);
  keccakF(S);
}
function keccakDigest(input, rateBytes, outLen, padByte) {
  var S = kecStateNew();
  keccakAbsorb(S, input, rateBytes, padByte);
  var lanes = rateBytes / 8;
  var out = new Uint8Array(outLen), produced = 0;
  while (produced < outLen) {
    for (var i = 0; i < lanes && produced < outLen; i++) {
      var lo = S[2*i], hi = S[2*i+1];
      var b0 = lo & 0xff, b1 = (lo >>> 8) & 0xff, b2 = (lo >>> 16) & 0xff, b3 = (lo >>> 24) & 0xff;
      var b4 = hi & 0xff, b5 = (hi >>> 8) & 0xff, b6 = (hi >>> 16) & 0xff, b7 = (hi >>> 24) & 0xff;
      var seq = [b0,b1,b2,b3,b4,b5,b6,b7];
      for (var j = 0; j < 8 && produced < outLen; j++) out[produced++] = seq[j];
    }
    if (produced < outLen) keccakF(S);
  }
  return out;
}

function sha3Digest(input, outLen) { return keccakDigest(input, 200 - 2 * outLen, outLen, 0x06); }

function oneway(cfg) { cfg.oneway = true; cfg.dec = function () { throw new Error(_tf('err.nodec.hash', null, '单向哈希不支持解密')); }; reg(cfg); }
oneway({ id:'md5', name:'MD5', group:'单向哈希', key:false, param:false, info:'128 位摘要。', enc:function(b,k,p,f){return bytesOut(md5Digest(b),f);} });
oneway({ id:'sha1', name:'SHA-1', group:'单向哈希', key:false, param:false, info:'160 位摘要。', enc:async function(b,k,p,f){return bytesOut(await webCryptoHash('SHA-1',b),f);} });
oneway({ id:'sha224', name:'SHA-224', group:'单向哈希', key:false, param:false, info:'SHA-2 家族，224 位摘要（纯 JS 实现）。', enc:function(b,k,p,f){return bytesOut(sha224Digest(b),f);} });
oneway({ id:'sha256', name:'SHA-256', group:'单向哈希', key:false, param:false, info:'SHA-2 家族，最常用。', enc:async function(b,k,p,f){return bytesOut(await webCryptoHash('SHA-256',b),f);} });
oneway({ id:'sha384', name:'SHA-384', group:'单向哈希', key:false, param:false, info:'SHA-2 家族。', enc:async function(b,k,p,f){return bytesOut(await webCryptoHash('SHA-384',b),f);} });
oneway({ id:'sha512', name:'SHA-512', group:'单向哈希', key:false, param:false, info:'SHA-2 家族。', enc:async function(b,k,p,f){return bytesOut(await webCryptoHash('SHA-512',b),f);} });
oneway({ id:'sha3-224', name:'SHA-3-224', group:'单向哈希', key:false, param:false, info:'FIPS 202 的 SHA-3 224 位变体，rate=144。', enc:function(b,k,p,f){return bytesOut(sha3Digest(b,28),f);} });
oneway({ id:'sha3-256', name:'SHA-3-256', group:'单向哈希', key:false, param:false, info:'Keccak 标准，纯 JS 实现。', enc:function(b,k,p,f){return bytesOut(sha3Digest(b,32),f);} });
oneway({ id:'sha3-384', name:'SHA-3-384', group:'单向哈希', key:false, param:false, info:'FIPS 202 的 SHA-3 384 位变体，rate=104。', enc:function(b,k,p,f){return bytesOut(sha3Digest(b,48),f);} });
oneway({ id:'sha3-512', name:'SHA-3-512', group:'单向哈希', key:false, param:false, info:'Keccak 标准，纯 JS 实现。', enc:function(b,k,p,f){return bytesOut(sha3Digest(b,64),f);} });
oneway({ id:'blake2s', name:'BLAKE2s-256', group:'单向哈希', key:false, param:false, info:'纯 JS 实现。', enc:function(b,k,p,f){return bytesOut(blake2sDigest(b,32),f);} });
oneway({ id:'sm3', name:'SM3', group:'单向哈希', key:false, param:false, info:'中国商用哈希标准。', enc:function(b,k,p,f){return bytesOut(sm3Digest(b),f);} });

function regSym(cfg) {
  cfg.isSym = true;
  cfg.key = true;
  cfg.param = false;
  reg(cfg);
}

regSym({ id:'aes128', name:'AES-128', group:'对称加密',
  keyLabel:'密钥（任意字符串，SHA-256 派生 16 字节）',
  blockSize:16, keyLen:16, makeBlockFn:aesMakeBlockFn,
  info:'AES-128 分组密码，支持 ECB/CBC/CFB/OFB/CTR，IV 自动生成并前置。' });
regSym({ id:'aes192', name:'AES-192', group:'对称加密',
  keyLabel:'密钥（任意字符串，SHA-256 派生 24 字节）',
  blockSize:16, keyLen:24, makeBlockFn:aesMakeBlockFn,
  info:'AES-192 分组密码，支持 ECB/CBC/CFB/OFB/CTR。' });
regSym({ id:'aes256', name:'AES-256', group:'对称加密',
  keyLabel:'密钥（任意字符串，SHA-256 派生 32 字节）',
  blockSize:16, keyLen:32, makeBlockFn:aesMakeBlockFn,
  info:'AES-256 分组密码，支持 ECB/CBC/CFB/OFB/CTR。' });
regSym({ id:'des', name:'DES', group:'对称加密',
  keyLabel:'密钥（任意字符串，SHA-256 派生 8 字节）',
  blockSize:8, keyLen:8, makeBlockFn:desMakeBlockFn,
  info:'DES 分组密码，支持 ECB/CBC/CFB/OFB/CTR。' });
regSym({ id:'3des', name:'3DES (Triple DES)', group:'对称加密',
  keyLabel:'密钥（任意字符串，SHA-256 派生 24 字节）',
  blockSize:8, keyLen:24, makeBlockFn:des3MakeBlockFn,
  info:'3DES-EDE 分组密码，支持 ECB/CBC/CFB/OFB/CTR。' });
regSym({ id:'sm4', name:'SM4', group:'对称加密',
  keyLabel:'密钥（任意字符串，SHA-256 派生 16 字节）',
  blockSize:16, keyLen:16, makeBlockFn:sm4MakeBlockFn,
  info:'中国商用分组密码，支持 ECB/CBC/CFB/OFB/CTR。' });
regSym({ id:'rc5', name:'RC5', group:'对称加密',
  keyLabel:'密钥（任意字符串，SHA-256 派生 16 字节）',
  blockSize:8, keyLen:16, makeBlockFn:rc5MakeBlockFn,
  info:'RC5-32/12/16，支持 ECB/CBC/CFB/OFB/CTR。' });
regSym({ id:'rc6', name:'RC6', group:'对称加密',
  keyLabel:'密钥（任意字符串，SHA-256 派生 16 字节）',
  blockSize:16, keyLen:16, makeBlockFn:rc6MakeBlockFn,
  info:'RC6-32/20/16，支持 ECB/CBC/CFB/OFB/CTR。' });

reg({ id:'rc4', name:'RC4', group:'对称加密', key:true, keyLabel:'密钥（任意字符串）', param:false,
  info:'流密码，密钥取自 SHA-256 全部 32 字节。',
  enc:async function(b,k){var kb=await deriveKeyBytes(k,32);return bytesToBase64(rc4Process(kb,b));},
  dec:async function(s,k,f){var kb=await deriveKeyBytes(k,32);return rc4Process(kb, base64ToBytes(s));} });
reg({ id:'chacha20', name:'ChaCha20', group:'对称加密', key:true, keyLabel:'密钥（任意字符串，SHA-256 派生 32 字节）', param:false,
  ivNeed:true, ivOptional:true, ivLabel:'Nonce（12 字节 Hex，24 位）；留空则随机生成并前置在密文里',
  info:'流密码，12 字节 nonce 前置。填了 Nonce 就用你给的，留空则随机生成——要与别的实现对齐时必须填。',
  enc:async function(b,k,p,fmt,k2,ivHex){
    var kb=await deriveKeyBytes(k,32);
    var nonce = _ivHex(ivHex, 12, 'desc.chacha20.nonce');
    if (!nonce) { nonce = crypto.getRandomValues(new Uint8Array(12)); }
    var ct=chacha20Process(kb,nonce,0,b);
    return bytesOut(concatBytes(nonce,ct), fmt || 'base64');
  },
  dec:async function(s,k,p,fmt,k2,ivHex){
    
    var raw=(s instanceof Uint8Array||ArrayBuffer.isView(s))?new Uint8Array(s):bytesIn(String(s), fmt||'base64');
    var kb=await deriveKeyBytes(k,32);
    var nonce = _ivHex(ivHex, 12, 'desc.chacha20.nonce');
    if (nonce) {
      

      var hit = raw.length >= 12;
      for (var i = 0; hit && i < 12; i++) if (raw[i] !== nonce[i]) hit = false;
      return chacha20Process(kb, nonce, 0, hit ? raw.subarray(12) : raw);
    }
    if (raw.length < 12) throw new Error(_tf('err.gcm.noncepre', null, '密文需含 12 字节 nonce 前缀，或在 Nonce 框里指定'));
    return chacha20Process(kb, raw.subarray(0,12), 0, raw.subarray(12));
  } });

reg({ id:'rsa', name:'RSA (RSA-OAEP)', group:'非对称加密', key:true,
  keyLabel:'加密填公钥 PEM，解密填私钥 PEM', param:false,
  info:'RSA-OAEP + SHA-256。加密填公钥（SPKI PEM），解密填私钥（PKCS#8 PEM）。',
  enc:async function(b,k,f){if(!k)throw new Error(_t('err.needpub', '请输入公钥 PEM'));return bytesOut(await rsaEncryptData(b,k),f);},
  dec:async function(s,k,f){if(!k)throw new Error(_t('err.needpriv', '请输入私钥 PEM'));return rsaDecryptData(bytesIn(s,f),k);} });
reg({ id:'rsa-pss', name:'RSA-PSS 签名', group:'非对称加密', key:true,
  keyLabel:'加密（签名）填私钥 PEM，解密（验签）填公钥 PEM', param:true, paramLabel:'验签时的签名（Base64）',
  info:'RSA-PSS + SHA-256 + MGF1，盐长 32 字节。PSS 是概率性签名（每次签名结果不同），比 RSA PKCS#1 v1.5 更安全，是新系统的推荐选择。加密＝私钥签名；解密＝公钥验签（参数栏填签名）。',
  enc:async function(b,k,p,f){ if(!k)throw new Error(_t('err.needpriv', '请输入私钥 PEM')); return bytesOut(await rsaPssSign(b,k),f); },
  dec:async function(s,k,p){ if(!k)throw new Error(_t('err.needpub', '请输入公钥 PEM')); if(!p)throw new Error(_tf('err.need.sigparam', null, '请在参数栏填入签名'));
    var ok=await rsaPssVerify(strToBytes(s),base64ToBytes(p),k);
    return strToBytes(ok?'验签通过：签名有效':'验签失败：签名无效或数据被篡改'); } });
reg({ id:'ecdsa-p256', name:'ECDSA (P-256)', group:'非对称加密', key:true,
  keyLabel:'加密（签名）填私钥，解密（验签）填公钥', param:true, paramLabel:'验签时的签名（Base64）',
  info:'加密 = 私钥签名；解密 = 公钥验签，需在参数栏填签名。',
  enc:async function(b,k,p,f){if(!k)throw new Error(_t('err.needpriv', '请输入私钥 PEM'));return bytesOut(await ecdsaSignData(b,k,'P-256'),f);},
  dec:async function(s,k,p){if(!k)throw new Error(_t('err.needpub', '请输入公钥 PEM'));if(!p)throw new Error(_t('err.needsig', '请填签名'));var r=await ecdsaVerifyData(strToBytes(s),base64ToBytes(p),k,'P-256');return strToBytes(r);} });
reg({ id:'ecdsa-p384', name:'ECDSA (P-384)', group:'非对称加密', key:true,
  keyLabel:'加密（签名）填私钥，解密（验签）填公钥', param:true, paramLabel:'验签时的签名（Base64）',
  info:'同上，使用 P-384 曲线。',
  enc:async function(b,k,p,f){if(!k)throw new Error(_t('err.needpriv', '请输入私钥 PEM'));return bytesOut(await ecdsaSignData(b,k,'P-384'),f);},
  dec:async function(s,k,p){if(!k)throw new Error(_t('err.needpub', '请输入公钥 PEM'));if(!p)throw new Error(_t('err.needsig', '请填签名'));var r=await ecdsaVerifyData(strToBytes(s),base64ToBytes(p),k,'P-384');return strToBytes(r);} });
reg({ id:'ed25519', name:'EdDSA (Ed25519)', group:'非对称加密', key:true,
  keyLabel:'加密（签名）填私钥，解密（验签）填公钥', param:true, paramLabel:'验签时的签名（Base64）',
  info:'加密 = 私钥签名；解密 = 公钥验签。需要浏览器支持 Ed25519。',
  enc:async function(b,k,p,f){if(!k)throw new Error(_t('err.needpriv', '请输入私钥 PEM'));return bytesOut(await ed25519SignData(b,k),f);},
  dec:async function(s,k,p){if(!k)throw new Error(_t('err.needpub', '请输入公钥 PEM'));if(!p)throw new Error(_t('err.needsig', '请填签名'));var r=await ed25519VerifyData(strToBytes(s),base64ToBytes(p),k);return strToBytes(r);} });
reg({ id:'ecdh-p256', name:'ECDH (P-256 密钥协商)', group:'非对称加密', key:true,
  keyLabel:'己方私钥 PEM', key2:true, key2Label:'对方公钥 PEM', rawKey:true,
  param:true, paramOptional:true, paramLabel:'对方公钥 PEM（也可填在第二密钥栏）',
  info:'加密与解密同一操作：协商出 32 字节共享密钥。',
  enc:async function(b,k,p,f,k2){var pk=k2||p; if(!k||!pk)throw new Error(_tf('err.need.keypair', null, '需要己方私钥与对方公钥'));return bytesOut(await ecdhDerive(k,pk,'P-256'),f);},
  dec:async function(s,k,p,k2){var pk=k2||p; if(!k||!pk)throw new Error(_tf('err.need.keypair', null, '需要己方私钥与对方公钥'));return ecdhDerive(k,pk,'P-256');} });

var $ = function (id) {
  return (typeof document !== 'undefined' && document.getElementById) ? document.getElementById(id) : null;
};
var els = {
  algo: $('algo'), fileIn: $('fileIn'), btnDownload: $('btnDownload'), btnImportKey: $('btnImportKey'), keyField: $('keyField'), keyLabel: $('keyLabel'), key: $('key'), keyMode: $('keyMode'),
  paramField: $('paramField'), paramLabel: $('paramLabel'), param: $('param'),
  key2Field: $('key2Field'), key2Label: $('key2Label'), key2: $('key2'),
  cipherRow: $('cipherRow'), modeField: $('modeField'), mode: $('mode'),
  padField: $('padField'), padding: $('padding'), ivField: $('ivField'), iv: $('iv'),
  algoInfo: $('algoInfo'), input: $('input'), drop: $('drop'), dropText: $('dropText'),
  file: $('file'), fileInfo: $('fileInfo'), fmt: $('fmt'),
  btnEnc: $('btnEnc'), btnDec: $('btnDec'), btnClear: $('btnClear'),
  container: $('container'), salt: $('salt'), tagLen: $('tagLen'), aad: $('aad'),
  padStrict: $('padStrict'), saltField: $('saltField'),
  algoSearch: $('algoSearch'), secWarn: $('secWarn'), nonceGuard: $('nonceGuard'),
  btnSelftest: $('btnSelftest'), selftestBox: $('selftestBox'), selftestOut: $('selftestOut'), nonceGuardField: $('nonceGuardField'), btnClearNonce: $('btnClearNonce'),
  timingBox: $('timingBox'), timingVal: $('timingVal'), btnTimingUnit: $('btnTimingUnit'),
  kdf: $('kdf'), kdfIter: $('kdfIter'), kdfField: $('kdfField'), kdfIterField: $('kdfIterField'),
  kdfHash: $('kdfHash'), kdfHashField: $('kdfHashField'), kdfIterLabel: $('kdfIterLabel'),
  aadField: $('aadField'), tagLenField: $('tagLenField'), etm: $('etm'), etmField: $('etmField'),
  output: $('output'), ivInfoBox: $('ivInfoBox'), ivInfoLabel: $('ivInfoLabel'), ivInfoValue: $('ivInfoValue'),
  btnCopyIV: $('btnCopyIV'), btnCopy: $('btnCopy'), btnDownload: $('btnDownload'), msg: $('msg')
};
var pendingFile = null;
var busy = false;

var PRO_MODE = true;
var PRO_FIELDS = ['keyField', 'key2Field', 'paramField', 'cipherRow', 'modeField',
  'padField', 'etmField', 'aadField', 'containerField', 'saltField', 'tagLenField',
  'kdfField', 'kdfHashField', 'kdfIterField', 'nonceGuardField', 'ivField',
  'keyMode', 'fmtField'];
function applyProMode() {
  if (!PRO_MODE) return;
  for (var i = 0; i < PRO_FIELDS.length; i++) {
    var n = PRO_FIELDS[i];
    var el = els[n] || (typeof document !== 'undefined' ? document.getElementById(n) : null);
    if (el && el.classList && typeof el.classList.remove === 'function') el.classList.remove('hidden');
  }
}
function setProMode(on) {
  PRO_MODE = !!on;
  try { localStorage.setItem('LSCT_PRO_MODE', PRO_MODE ? '1' : '0'); } catch (e) {}
  if (PRO_MODE) applyProMode();
  else if (typeof updateAlgoUI === 'function') updateAlgoUI();
}
window.setProMode = setProMode;

function restoreAlgoKeyLabel(a) {
  if (els.keyLabel) _setDynLabel(els.keyLabel, a && a.keyLabel, 'label.key', '密钥');
  if (els.key) { try { els.key.placeholder = ''; } catch (e) {} }
}

function keyModeCapable(a) { return !!(a && a.isSym && !a.rawKey); }
var KDF_INPUT_ENC = /^(argon2id|argon2i|argon2d)$/;
function keyInputEncoding(a) { return !!(a && a.key && !keyModeCapable(a)); }
function keyArgon2Enc(a) { return !!(a && KDF_INPUT_ENC.test(a.id)); }
function keyInputAsHex(a) {
  var lab = String((a && a.keyLabel) || '');
  return /Hex|HEX|十六进制|种子|seed|私钥|公钥|标量|承诺/i.test(lab) &&
         !/任意字符串|口令（密码）|JSON|PEM|BIP-39 助记词/i.test(lab);
}
function keyBytesToAlgoKey(a, out) {
  if (keyInputAsHex(a)) return bytesToHex(out);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(out); }
  catch (e) {
    var s = '';
    for (var i = 0; i < out.length; i++) s += String.fromCharCode(out[i]);
    return s;
  }
}
function keyInputForAlgo(a, k) {
  if (!keyInputEncoding(a) || !els.keyMode) return k;
  var m = els.keyMode.value, s = String(k || '');
  var out = null;
  if (m === 'raw') {
    var h = s.trim().replace(/^0x/i, '').replace(/\s+/g, '');
    if (!/^[0-9a-fA-F]*$/.test(h)) throw new Error('口令（Hex）只能含 0-9 a-f');
    if (h.length % 2) throw new Error('口令（Hex）长度须为偶数');
    out = hexToBytes(h);
  } else if (m === 'rawb64') {
    out = base64ToBytes(s.trim());
  } else if (m === 'rawdec') {
    var nums = s.replace(/[^0-9,]/g, '').split(',').filter(function (x) { return x !== ''; }).map(Number);
    if (nums.some(function (n) { return isNaN(n) || n < 0 || n > 255; })) throw new Error('十进制数组只能是 0~255 的整数');
    out = new Uint8Array(nums);
  }
  if (out) {
    if (!out.length) throw new Error('口令字节串不能为空');
    return keyArgon2Enc(a) ? out : keyBytesToAlgoKey(a, out);
  }
  return k;
}

var KM_LABEL = {
  raw: '密钥（Hex 原始密钥）', rawb64: '密钥（Base64 原始密钥）',
  rawtext: '密钥（文本原始密钥，UTF-8）', rawdec: '密钥（十进制数组，如 12,34,56）',
  rand: '密钥（留空则自动生成随机密钥）'
};
var KM_PH = {
  raw: '例如 32 字节密钥 = 64 位 Hex', rawb64: 'Base64 字符串，解码后须等于算法要求的长度',
  rawtext: '直接填文本，按 UTF-8 字节当密钥（弱，仅兼容旧系统）',
  rawdec: '十进制数组，如 12,34,56，元素 0~255',
  rand: '留空即可；加密后会把实际使用的密钥回写到本框'
};
var KM_KDF_LABEL = {
  raw: '口令（Hex 字节串，仍经 Argon2 派生）',
  rawb64: '口令（Base64 字节串，仍经 Argon2 派生）',
  rawtext: '口令（文本 UTF-8 字节，仍经 Argon2 派生）',
  rawdec: '口令（十进制数组字节，仍经 Argon2 派生）'
};
var KM_KDF_PH = {
  raw: 'Hex 字节串作为口令输入（如 64 位 Hex = 32 字节），仍走 Argon2',
  rawb64: 'Base64 解码后的字节作为口令输入，仍走 Argon2',
  rawtext: '文本按 UTF-8 编码后作为口令输入，仍走 Argon2',
  rawdec: '十进制数组 0~255 作为口令字节，仍走 Argon2'
};
var KM_OPT_KDF = {
  raw: '口令字节 · Hex（仍经 Argon2 派生）',
  rawb64: '口令字节 · Base64（仍经 Argon2 派生）',
  rawtext: '口令字节 · 文本 UTF-8（仍经 Argon2 派生）',
  rawdec: '口令字节 · 十进制数组（仍经 Argon2 派生）'
};
var KM_EXT_LABEL = {
  raw: '密钥（Hex 字节串，按本算法语义输入）',
  rawb64: '密钥（Base64 字节串，按本算法语义输入）',
  rawtext: '密钥（文本 UTF-8 字节，按本算法语义输入）',
  rawdec: '密钥（十进制数组字节，按本算法语义输入）'
};
var KM_EXT_PH = {
  raw: 'Hex 字节串，解码后按本条目的密钥语义使用',
  rawb64: 'Base64 字符串，解码后按本条目的密钥语义使用',
  rawtext: '文本按 UTF-8 编码后按本条目的密钥语义使用',
  rawdec: '十进制数组 0~255，解码后按本条目的密钥语义使用'
};
var KM_OPT_EXT = {
  raw: '密钥字节 · Hex（按算法语义输入）',
  rawb64: '密钥字节 · Base64（按算法语义输入）',
  rawtext: '密钥字节 · 文本 UTF-8（按算法语义输入）',
  rawdec: '密钥字节 · 十进制数组（按算法语义输入）'
};
function syncKeyModeOptions(argon2, ext) {
  var sel = els.keyMode;
  if (!sel || !sel.options) return;
  var map = argon2 ? KM_OPT_KDF : (ext ? KM_OPT_EXT : null);
  for (var i = 0; i < sel.options.length; i++) {
    var o = sel.options[i];
    if (o._lsctOrig === undefined) o._lsctOrig = o.textContent;
    var txt = map ? map[o.value] : o._lsctOrig;
    if (txt) o.textContent = txt;
    try {
      if (map) o.setAttribute('data-i18n-off', '1');
      else o.removeAttribute('data-i18n-off');
      if (o.value === 'rand') o.disabled = !!map;
    } catch (e) {}
  }
}
function syncKeyModeUI(onAlgoSwitch) {
  var a = currentAlgo(), capable = keyModeCapable(a), kdfEnc = keyInputEncoding(a);
  var argon2 = keyArgon2Enc(a), ext = kdfEnc && !argon2;
  var allowed = capable || kdfEnc;
  var m = els.keyMode ? els.keyMode.value : 'pw';
  if (!allowed && els.keyMode) { els.keyMode.value = 'pw'; m = 'pw'; }
  if ((onAlgoSwitch || m === 'rand') && els.keyMode) { els.keyMode.value = 'pw'; m = 'pw'; }
  if (typeof setKeyMode === 'function') setKeyMode(capable ? m : 'pw');
  var modes = kdfEnc ? ['raw', 'rawb64', 'rawtext', 'rawdec']
                     : ['raw', 'rawb64', 'rawtext', 'rawdec', 'rand'];
  var raw = allowed && modes.indexOf(m) >= 0;
  if (raw) {
    var lab, ph;
    if (argon2) { lab = KM_KDF_LABEL[m] || '口令（字节串）'; ph = KM_KDF_PH[m] || '请输入口令字节串'; }
    else if (ext) { lab = KM_EXT_LABEL[m] || '密钥（字节串）'; ph = KM_EXT_PH[m] || '请输入密钥字节串'; }
    else { lab = KM_LABEL[m] || '密钥'; ph = KM_PH[m] || '请输入原始密钥'; }
    if (els.keyLabel) { try { els.keyLabel.setAttribute('data-i18n-off', '1'); } catch (e) {} els.keyLabel.textContent = lab; }
    if (els.key) els.key.placeholder = ph;
  } else {
    restoreAlgoKeyLabel(a);
    if (capable && els.key) els.key.placeholder = '输入口令';
  }
  ['kdfField', 'kdfHashField', 'kdfIterField', 'saltField'].forEach(function (n) {
    var el = els[n] || (typeof document !== 'undefined' ? document.getElementById(n) : null);
    if (el) el.classList.toggle('hidden', raw);
  });
  syncKeyModeOptions(argon2, ext);
  if (typeof refreshSecurity === 'function') refreshSecurity();
  applyProMode();
}

var MAX_FILE_SIZE = 100 * 1024 * 1024;

function buildAlgoList() {
  if (!els.algo) return;
  while (els.algo.firstChild) els.algo.removeChild(els.algo.firstChild);
  var groups = {};
  for (var i = 0; i < ALGOS.length; i++) {
    var a = ALGOS[i];
    if (!groups[a.group]) groups[a.group] = [];
    groups[a.group].push(a);
  }
  var keys = Object.keys(groups);
  for (var k = 0; k < keys.length; k++) {
    var og = document.createElement('optgroup');
    og.label = _grp(keys[k]);
    var list = groups[keys[k]];
    for (var j = 0; j < list.length; j++) {
      var opt = document.createElement('option');
      opt.value = list[j].id;
      opt.textContent = list[j].name;
      og.appendChild(opt);
    }
    els.algo.appendChild(og);
  }
}

function rebuildAlgoList() {
  if (!els.algo) return;
  var keep = els.algo.value;
  while (els.algo.firstChild) els.algo.removeChild(els.algo.firstChild);
  buildAlgoList();
  if (keep) els.algo.value = keep;
  if (!els.algo.value && els.algo.options.length) els.algo.selectedIndex = 0;
  

  if (typeof algoRenderPanel === 'function') algoRenderPanel();
  if (typeof algoSyncButton === 'function') algoSyncButton();
}
window.rebuildAlgoList = rebuildAlgoList;

function currentAlgo() {
  if (!els.algo) return null;
  return algoMap()[els.algo.value] || ALGOS[0];
}

var _lastAlgoIdForReset = null;
function updateAlgoUI() {
  var a = currentAlgo();
  if (!a) return;
  

  if (_lastAlgoIdForReset !== null && _lastAlgoIdForReset !== a.id) {
    if (els.param) els.param.value = '';
    if (els.output) els.output.value = '';
    if (typeof setMsg === 'function') setMsg('');
  }
  _lastAlgoIdForReset = a.id;
  if (els.keyField) els.keyField.classList.toggle('hidden', !a.key);
  if (a.key && els.keyLabel) _setDynLabel(els.keyLabel, a.keyLabel, 'label.key', '密钥');
  

  if (els.key2Field) els.key2Field.classList.toggle('hidden', !a.key2);
  if (a.key2 && els.key2Label) _setDynLabel(els.key2Label, a.key2Label, 'label.key2', '第二密钥');
  

  if (els.keyMode) els.keyMode.classList.toggle('hidden', !!a.rawKey);
  if (els.paramField) els.paramField.classList.toggle('hidden', !a.param);
  if (a.param && els.paramLabel) _setDynLabel(els.paramLabel, a.paramLabel, 'label.param', '参数');
  

  if (els.algoInfo) els.algoInfo.textContent = _algoInfoText(a);
  if (els.cipherRow) els.cipherRow.classList.toggle('hidden', !a.isSym);
  if (a.isSym) {
    updateModePadUI();
  } else {
    

    if (els.ivField) els.ivField.classList.toggle('hidden', !a.ivNeed);
    if (a.ivNeed) {
      var ivLab = document.querySelector('label[for="iv"]');
      if (ivLab) ivLab.textContent = a.ivLabel || _t('label.iv.dflt', 'IV / Nonce（Hex，留空则自动生成）');
    }
    if (els.ivInfoBox) els.ivInfoBox.classList.add('hidden');
  }
  

  if (a.isSym && els.mode && !modeSupportedBy(els.mode.value, a)) {
    var oldMode = els.mode.value;
    setSelectValue(els.mode, fallbackModeFor(a));
    if (typeof setMsg === 'function') {
      setMsg('已把模式从 ' + oldMode + ' 切到 ' + fallbackModeFor(a) + '：' +
        (a.name || a.id) + ' 不支持 ' + oldMode + '（该模式的认证部分以 AES 原语实现）。' +
        '如需认证加密，请改用 AES-256-GCM。', 'warn');
    }
    

    if (typeof updateModePadUI === 'function') updateModePadUI();
  }
  
  if (!a.isSym) refreshSecurity();
  

  if (typeof syncKeyModeUI === 'function') syncKeyModeUI(true);
  applyProMode();
}

var SEC_LEVEL_STYLE = {
  danger: { label: 'sec.lv.danger', color: '#c62828', bg: '#fdecea' },
  warn:   { label: 'sec.lv.warn',   color: '#8d6e00', bg: '#fff8e1' },
  info:   { label: 'sec.lv.info',   color: '#1565c0', bg: '#e8f1fb' }
};

function _escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function _kdfActive(cur) {
  if (!cur || !cur.isSym) return false;
  if (cur.rawKey) return false;
  if (!els.keyMode) return true;          
  return els.keyMode.value === 'pw';
}
function refreshSecurity() {
  if (!els.secWarn || typeof securityAudit !== 'function') return;
  var cur = currentAlgo();
  var cfg = {
    algoId: cur ? cur.id : '',
    isSym: !!(cur && cur.isSym),
    blockSize: cur ? cur.blockSize : 0,
    mode: (cur && cur.isSym && els.mode) ? els.mode.value : '',
    pad: els.pad ? els.pad.value : '',
    padStrict: els.padStrict ? els.padStrict.value : '',
    

    kdfMode: _kdfActive(cur) ? (els.kdf ? els.kdf.value : '') : '',
    kdfIter: _kdfActive(cur) ? (els.kdfIter ? els.kdfIter.value : '') : '',
    kdfHash: _kdfActive(cur) ? (els.kdfHash ? els.kdfHash.value : '') : '',
    nonceGuard: els.nonceGuard ? els.nonceGuard.value : '',
    container: (typeof CURRENT_CONTAINER !== 'undefined') ? CURRENT_CONTAINER : '',
    tagLen: els.tagLen ? els.tagLen.value : '',
    fmt: els.fmt ? els.fmt.value : '',
    gcmKeyUse: _gcmUseUiN
  };
  var ws = securityAudit(cfg);
  

  if (cur && cur.isSym && cfg.mode && !isAEAD(cfg.mode) &&
      els.etm && els.etm.value && els.etm.value !== 'none') {
    ws.push({ level: 'info',
      title: '已自动启用 EtM 附加认证',
      why: '当前模式本身不带认证，已默认追加 HMAC-SHA-256 标签；密文尾部会比旧版多 32 字节。',
      use: '解密时保持「附加认证」为同一选项；本工具旧版产出的无标签密文请手动改选「无（不附加认证）」。' });
    
    if (els.aad && els.aad.value) {
      ws.push({ level: 'info',
        title: 'AAD 已参与 EtM 认证',
        why: '「AAD 附加认证数据」的内容已绑定进认证标签，改一个字节即解密失败。',
        use: '解密时必须填回完全相同的 AAD；b201 之前旧版误丢弃 AAD，那类密文请清空 AAD 框再解密。' });
    }
  }
  if (!ws.length) { els.secWarn.classList.add('hidden'); els.secWarn.innerHTML = ''; return; }
  var order = { danger: 0, warn: 1, info: 2 };
  ws.sort(function (a, b) { return (order[a.level] || 3) - (order[b.level] || 3); });
  var top = ws[0].level;
  els.secWarn.classList.remove('notice--danger', 'notice--warn', 'notice--info');
  els.secWarn.classList.add(top === 'danger' ? 'notice--danger' : (top === 'warn' ? 'notice--warn' : 'notice--info'));
  var html = '<b>' + _escHtml(_tf('sec.head', { n: ws.length }, '安全提示（' + ws.length + '）')) + '</b>';
  for (var i = 0; i < ws.length; i++) {
    var w = ws[i], st = SEC_LEVEL_STYLE[w.level] || SEC_LEVEL_STYLE.info;
    var lv = (typeof _t === 'function') ? _t(st.label, w.level) : w.level;
    html += '<div style="margin-top:8px;padding:7px 9px;border-left:3px solid ' + st.color +
      ';background:' + st.bg + ';border-radius:3px">' +
      '<b style="color:' + st.color + '">[' + _escHtml(lv) + '] ' + _escHtml(w.title) + '</b><br>' +
      '<span style="opacity:.85">' + _escHtml(w.why) + '</span><br>' +
      '<b>' + _escHtml((typeof _t === 'function') ? _t('sec.advice', '建议') : '建议') + '</b>：' +
      _escHtml(w.use) + '</div>';
  }
  els.secWarn.innerHTML = html;
  els.secWarn.classList.remove('hidden');
  

  refreshGcmUseAsync();
}

var _gcmUseUiN = 0;
var _gcmUseBusy = false;
function refreshGcmUseAsync() {
  if (_gcmUseBusy) return;
  if (!els.mode || els.mode.value !== 'GCM' || typeof gcmUseCount !== 'function') { _gcmUseUiN = 0; return; }
  var a = currentAlgo();
  if (!a || !a.isSym || !els.key || !els.key.value) { _gcmUseUiN = 0; return; }
  var saltB = null, evpM = null;
  if (typeof CURRENT_CONTAINER !== 'undefined') {
    if (CURRENT_CONTAINER === 'openssl') evpM = 'sha256';
    else if (CURRENT_CONTAINER === 'openssl-nosalt') evpM = 'sha256nosalt';
    else if (CURRENT_CONTAINER === 'cryptojs') evpM = 'md5';
  }
  var sHex = els.salt ? String(els.salt.value || '').trim() : '';
  if (sHex) { try { saltB = hexToBytes(sHex); } catch (e) { saltB = null; } }
  
  if ((evpM === 'sha256' || evpM === 'md5') && !saltB) { _gcmUseUiN = 0; return; }
  _gcmUseBusy = true;
  deriveKeyBytes(els.key.value, a.keyLen, saltB, evpM).then(function (kb) {
    _gcmUseBusy = false;
    _gcmUseUiN = gcmUseCount(kb);
    refreshSecurity();
  }).catch(function () { _gcmUseBusy = false; });
}

var ETM_USER_OVERRIDE = false;
var ETM_USER_CHOICE = null;   
function syncEtmForMode(mode) {
  if (!els.etm) return;
  var aead = isAEAD(mode);
  if (aead) {
    if (els.etm.value !== 'none') {
      
      if (ETM_USER_OVERRIDE) ETM_USER_CHOICE = els.etm.value;
      els.etm.value = 'none';
    }
    if (els.etmField) els.etmField.classList.add('hidden');
  } else {
    if (els.etmField) els.etmField.classList.remove('hidden');
    if (ETM_USER_OVERRIDE && ETM_USER_CHOICE !== null) els.etm.value = ETM_USER_CHOICE;
    else if (!ETM_USER_OVERRIDE && (!els.etm.value || els.etm.value === 'none'))
      els.etm.value = 'hmac-sha256';
  }
  window.CURRENT_ETM = els.etm.value;
}

function updateModePadUI() {
  var mode = els.mode ? els.mode.value : 'GCM';
  syncEtmForMode(mode);
  var cur = currentAlgo();
  
  var needIV = (mode === 'SIV' || mode === 'ECB') ? false : true;
  
  if (els.paramField) {
    var needAad = isAEAD(mode);
    els.paramField.classList.toggle('hidden', needAad ? false : !(cur && cur.param));
    if (needAad && els.paramLabel) _setDynLabel(els.paramLabel, '', 'label.aad', 'AAD 附加认证数据（可选）');
    else if (cur && cur.paramLabel && els.paramLabel) _setDynLabel(els.paramLabel, cur.paramLabel, 'label.param', '参数');
  }
  
  refreshSecurity();
  
  var _etmOn = els.etm && els.etm.value && els.etm.value !== 'none';
  if (els.aadField) els.aadField.classList.toggle('hidden', !(isAEAD(mode) || _etmOn));
  
  if (els.nonceGuardField) els.nonceGuardField.classList.toggle('hidden', !(mode === 'GCM' || mode === 'CCM' || mode === 'EAX' || mode === 'OCB'));
  
  if (els.tagLenField) els.tagLenField.classList.toggle('hidden', !isAEAD(mode) || mode === 'GCMSIV' || mode === 'SIV');
  

  if (els.tagLenField && cur && /^aegis(mac)?(128|256)/.test(String(cur.id || ''))) {
    els.tagLenField.classList.remove('hidden');
  }
  var needPad = modeUsesPadding(mode) && !isAEAD(mode);
  if (els.ivField) els.ivField.classList.toggle('hidden', !needIV);
  if (els.padField) {
    var hidePad = !needPad;
    if (!hidePad && cur && cur.isSym === false) hidePad = true;
    els.padField.classList.toggle('hidden', hidePad);
  }
  
  var ivLabel = document.querySelector('label[for="iv"]');
  if (ivLabel) {
    if (mode === 'XTS') ivLabel.textContent = _t('label.iv.tweak', 'Tweak（留空则自动生成并回写）');
    else if (mode === 'GCM' || mode === 'CCM' || mode === 'GCMSIV') ivLabel.textContent = _t('label.iv.nonce', 'Nonce（留空则自动生成并回写）');
    else ivLabel.textContent = _t('label.iv.iv', 'IV（留空则自动生成并回写）');
  }
  applyProMode();
}

function friendlyError(e) {
  var m = (e && e.message) ? String(e.message) : String(e || '未知错误');
  if (/重试次数过多/i.test(m)) return m.replace(/^keypair:\s*/i, '') + '。概率性失败：每次重试由上一轮 SHAKE 输出推进 seed，重抽 Goppa 多项式与排列，需同时满足「不可约」且「公钥矩阵可系统化」。换密钥/种子再点一次即可；同一固定种子会稳定复现。';
  if (/Invalid keyData|keyData/i.test(m)) return '密钥或密钥文件格式不正确：请检查是否粘贴完整（PEM 需包含 -----BEGIN / END----- 两行）。';
  if (/DataError|too large|too long/i.test(m)) return '数据过大或格式不对：非对称算法单次能处理的数据长度有限，长内容请改用对称加密。';
  if (/OperationError/i.test(m)) return '操作失败：密钥与算法不匹配，或数据已被篡改（校验未通过）。';
  if (/NotSupportedError/i.test(m)) return '当前浏览器不支持该算法或该参数组合。';
  return m;
}
function setMsg(text, cls) {
  if (!els.msg) return;
  els.msg.textContent = text || '';
  els.msg.className = 'status' + (cls ? ' ' + cls : '');
}
var TIMING = { t0: 0, unit: 'ms', last: null, failed: false };
function timingNow() {
  return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
}
function timingStart() { TIMING.t0 = timingNow(); TIMING.failed = false; }
function timingStop() { TIMING.last = { ms: timingNow() - TIMING.t0, ok: !TIMING.failed }; timingRender(); }
function timingRender() {
  if (!els.timingVal) return;
  if (els.btnTimingUnit) els.btnTimingUnit.textContent = TIMING.unit;
  if (!TIMING.last) { els.timingVal.textContent = '—'; return; }
  var ms = TIMING.last.ms, s;
  if (TIMING.unit === 's') {
    s = (ms / 1000).toFixed(ms < 1000 ? 4 : 3).replace(/0+$/, '').replace(/\.$/, '') + ' s';
  } else {
    s = (ms < 10 ? ms.toFixed(2) : ms < 1000 ? ms.toFixed(1) : Math.round(ms).toString())
      .replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '') + ' ms';
  }
  els.timingVal.textContent = s + (TIMING.last.ok ? '' : '（' + _t('timing.fail', '失败') + '）');
}
function timingInit() {
  try {
    var u = localStorage.getItem('LSCT_TIMING_UNIT');
    if (u === 's' || u === 'ms') TIMING.unit = u;
  } catch (e) {}
  if (els.btnTimingUnit) els.btnTimingUnit.addEventListener('click', function () {
    TIMING.unit = TIMING.unit === 'ms' ? 's' : 'ms';
    try { localStorage.setItem('LSCT_TIMING_UNIT', TIMING.unit); } catch (e) {}
    timingRender();
  });
  if (typeof window !== 'undefined' && window.I18N && window.I18N.onChange) {
    try { window.I18N.onChange(timingRender); } catch (e) {}
  }
  timingRender();
}
if (typeof self !== 'undefined') {
  self.__LSCT_PROGRESS = function (done, total) {
    setMsg(done + '/' + total, 'busy');
  };
}

function clearFile() {
  pendingFile = null;
  try { if (els.file) els.file.value = ''; } catch (e) {}
  if (els.fileInfo) els.fileInfo.textContent = '';
  if (els.input) els.input.placeholder = '在此输入文本，或拖拽文件到下方';
  if (els.dropText) els.dropText.textContent = _t('file.drop', '拖拽文件到此处，或点击选择文件');
}

async function loadFile(f) {
  if (!f) return;
  if (f.size > MAX_FILE_SIZE) { setMsg('文件过大（上限 ' + (MAX_FILE_SIZE/1024/1024) + 'MB）', 'err'); return; }
  try {
    var buf = await f.arrayBuffer();
    pendingFile = { name: f.name || ('未命名_' + Date.now()), bytes: new Uint8Array(buf) };
    if (els.input) { els.input.value = ''; els.input.placeholder = '已选择文件，输入框内容将被忽略'; }
    if (els.fileInfo) els.fileInfo.textContent = _tf('file.loaded', { n: pendingFile.name, b: pendingFile.bytes.length }, '已加载：' + pendingFile.name + '（' + pendingFile.bytes.length + ' 字节）');
    if (els.dropText) els.dropText.textContent = _tf('file.picked', { n: pendingFile.name }, '已选择：' + pendingFile.name + '（点击可重新选择）');
    setMsg('');
  } catch (e) { setMsg('读取文件失败：' + e.message, 'err'); }
}

function getInputBytes() {
  if (pendingFile) return pendingFile.bytes;
  return strToBytes(els.input ? els.input.value : '');
}
function renderOutput(result) {
  if (!els.output) return;
  if (typeof result === 'string') { els.output.value = result; return; }
  

  if (result && typeof result === 'object' && result.length === undefined && typeof result.text === 'string') {
    els.output.value = result.text + (result.textInfo ? '\n\n' + result.textInfo : '');
    return;
  }
  if (!result || result.length === 0) { els.output.value = ''; return; }
  try { els.output.value = bytesToStr(result); }
  catch (e) { els.output.value = '[二进制数据，' + result.length + ' 字节]\n' + bytesToHex(result); }
}
function setBusy(on) {
  busy = on;
  if (els.btnEnc) els.btnEnc.disabled = on;
  if (els.btnDec) els.btnDec.disabled = on;
  if (!on) { JOB.running = false; var b = document.getElementById('btnCancel'); if (b) b.classList.add('hidden'); }
}

var _ivUserEdited = false;
function markIvUserEdited() { _ivUserEdited = true; }
function resetIvEdited() { _ivUserEdited = false; }

var WW = { worker: null, ready: false, failed: false, warmDisabled: false, seq: 1, pending: {}, pool: {}, poolSeq: 0, caps: null, lastMeta: null, idleTimer: null, warm: null };
var WARM_PLAN = [
  { id: 'sha256', tier: 0, cost: 1, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'sha3-256', tier: 0, cost: 1, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'sha3-512', tier: 0, cost: 1, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'blake3', tier: 0, cost: 1, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'blake2b', tier: 0, cost: 1, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'blake2s', tier: 0, cost: 1, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'shake128', tier: 0, cost: 1, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'shake256', tier: 0, cost: 1, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'kmac128', tier: 0, cost: 2, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'kmac256', tier: 0, cost: 2, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'cmac', tier: 0, cost: 2, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'hmac', tier: 0, cost: 2, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'poly1305', tier: 0, cost: 2, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'hkdf', tier: 0, cost: 2, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'pbkdf2', tier: 0, cost: 3, who: 'both', bytes: [0, 1, 2, 3], fmt: 'hex' },
  { id: 'argon2id', tier: 1, cost: 20, who: 'both', bytes: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], key: 'pw', param: '1,8,32', fmt: 'hex' },
  { id: 'argon2i', tier: 1, cost: 20, who: 'both', bytes: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], key: 'pw', param: '1,8,32', fmt: 'hex' },
  { id: 'argon2d', tier: 1, cost: 20, who: 'both', bytes: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], key: 'pw', param: '1,8,32', fmt: 'hex' },
  { id: 'scrypt', tier: 1, cost: 20, who: 'both', bytes: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16], key: 'pw', param: '2,8,32', fmt: 'hex' },
  { id: 'verkle-commit', tier: 1, cost: 5, who: 'both', bytes: '1 2 3 4', fmt: 'hex' },
  { id: 'verkle-hash64', tier: 1, cost: 5, who: 'both', bytes: '00'.repeat(64), fmt: 'hex' },
  { id: 'verkle-root', tier: 1, cost: 20, who: 'both', bytes: '00'.repeat(32) + ':' + '11'.repeat(32), fmt: 'hex' },
  { id: 'verkle-ipa-prove', tier: 2, cost: 200, who: 'both', bytes: '1 2 3 4', param: '2', fmt: 'hex' },
  { id: 'verkle-ipa-verify', tier: 2, cost: 60, who: 'both', op: 'dec', bytesFrom: 'verkle-ipa-prove', key: '', param: '2', fmt: 'hex' },
  { id: 'mceliece348864-keygen', tier: 2, cost: 350, who: 'both', param: 'sk', fmt: 'hex', warmup: 'elim' },
  { id: 'mceliece348864-keygen', tier: 2, cost: 650, who: 'both', param: 'full', tag: 'pk-path', fmt: 'hex', warmup: 'elim' },
  { id: 'mceliece460896-keygen', tier: 2, cost: 450, who: 'both', param: 'sk', fmt: 'hex', warmup: 'elim' },
  { id: 'mceliece6688128-keygen', tier: 2, cost: 700, who: 'both', param: 'sk', fmt: 'hex', warmup: 'elim' },
  { id: 'mceliece6960119-keygen', tier: 2, cost: 700, who: 'both', param: 'sk', fmt: 'hex', warmup: 'elim' },
  { id: 'mceliece8192128-keygen', tier: 2, cost: 900, who: 'both', param: 'sk', fmt: 'hex', warmup: 'elim' },
  { id: 'mlkem512', tier: 1, cost: 10, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'mlkem768', tier: 1, cost: 10, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'mlkem1024', tier: 1, cost: 10, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'mldsa44', tier: 1, cost: 10, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'mldsa65', tier: 1, cost: 10, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'mldsa87', tier: 1, cost: 10, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'sphincs', tier: 2, cost: 200, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'frost', tier: 2, cost: 100, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'gg20', tier: 2, cost: 300, who: 'both', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'sm9-pairing', tier: 2, cost: 100, who: 'main', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'paillier-keygen', tier: 2, cost: 100, who: 'main', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'paillier-enc', tier: 1, cost: 20, who: 'main', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'falcon-keygen', tier: 2, cost: 100, who: 'main', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'mayo-keygen', tier: 2, cost: 100, who: 'main', bytes: [1,2,3,4], fmt: 'hex' },
  { id: 'sntrup761-keygen', tier: 2, cost: 100, who: 'main', bytes: [1,2,3,4], fmt: 'hex' }
];
function warmElimSmall(ret) {
  var N = 256, W = N >> 5, K = 8, a = new Uint32Array(N * W), T = new Uint32Array((1 << K) * W);
  var i, j, p, t, r, s, pr, pc, bit, pat, lb, tt, pv, sh, pc0, pt, v;
  for (i = 0; i < N; i++) {
    for (j = 0; j < W; j++) a[i * W + j] = (i * 1103515245 + j * 12345) | 0;
    a[i * W + (i >> 5)] |= (1 << (i & 31));
  }
  for (p = 0; p < N; p += K) {
    if (p % 32 === 0 && typeof wwCancelPoint === 'function') wwCancelPoint();
    for (t = 0; t < K; t++) {
      pr = (p + t) * W; pc = (p + t) >> 5; bit = 1 << ((p + t) & 31);
      if (!(a[pr + pc] & bit)) {
        for (s = p + t + 1; s < N; s++) {
          if (a[s * W + pc] & bit) {
            for (j = 0; j < W; j++) { v = a[pr + j]; a[pr + j] = a[s * W + j]; a[s * W + j] = v; }
            break;
          }
        }
      }
      if (!(a[pr + pc] & bit)) continue;
      for (r = p; r < p + K; r++) {
        if (r === p + t) continue;
        if (a[r * W + pc] & bit) for (j = 0; j < W; j++) a[r * W + j] ^= a[pr + j];
      }
    }
    T.fill(0);
    for (pat = 1; pat < (1 << K); pat++) {
      lb = pat & -pat; tt = 31 - Math.clz32(lb); pv = pat ^ lb;
      for (j = 0; j < W; j++) T[pat * W + j] = T[pv * W + j] ^ a[(p + tt) * W + j];
    }
    pc0 = p >> 5; sh = p & 31;
    for (r = p + K; r < N; r++) {
      pt = (a[r * W + pc0] >> sh) & ((1 << K) - 1);
      if (!pt) continue;
      for (j = 0; j < W; j++) a[r * W + j] ^= T[pt * W + j];
    }
  }
  var acc = 0;
  for (i = 0; i < a.length; i += 7) acc ^= a[i];
  if (ret) { ret.a = a; ret.N = N; ret.W = W; ret.K = K; }
  return acc >>> 0;
}

function warmMainBudgetMs() {
  try {
    var d = (typeof navigator !== 'undefined' && navigator.deviceMemory) ? navigator.deviceMemory : 0;
    if (d > 0 && d < 4) return 1200;
  } catch (e) {}
  return 4000;
}
function warmSampleBytes(item, encode, store) {
  var raw = item.bytes;
  if (item.bytesFrom && store) {
    var src = store[item.bytesFrom];
    raw = (src && typeof src === 'object') ? (src.text || '') : (typeof src === 'string' ? src : '');
    if (!raw) return null;
  }
  if (typeof raw === 'string') return (typeof encode === 'function') ? encode(raw) : strToBytes(raw);
  return new Uint8Array(raw || []);
}
function warmRunItem(item, lookup, encode, store) {
  var a = lookup(item.id);
  if (!a) return 'miss';
  var fn = (item.op === 'dec') ? a.dec : a.enc;
  if (typeof fn !== 'function') return 'miss';
  var bs = warmSampleBytes(item, encode, store);
  if (bs === null) return 'miss';
  try {
    var r = fn.call(a, bs, item.key || '', item.param || '', item.fmt || 'hex');
    if (store) store[item.id] = r;
    if (r && typeof r.then === 'function') {
      try { r.catch(function () {}); } catch (e2) {}
      return 'started';
    }
    return 'done';
  } catch (e) { return 'probe'; }
}
var MAIN_WARM = { started: false, report: null };
function mainWarmIdle() {
  if (MAIN_WARM.started) return;
  MAIN_WARM.started = true;
  var budget = warmMainBudgetMs(), t0 = Date.now(), i = 0;
  var done = [], started = [], probe = [], skipped = [], miss = [], store = {};
  var lookup = function (id) {
    for (var j = 0; j < ALGOS.length; j++) if (ALGOS[j].id === id) return ALGOS[j];
    return null;
  };
  var savedProgress = null, hadProgress = false;
  try {
    hadProgress = (typeof self !== 'undefined' && typeof self.__LSCT_PROGRESS === 'function');
    if (hadProgress) { savedProgress = self.__LSCT_PROGRESS; self.__LSCT_PROGRESS = function () {}; }
  } catch (e) {}
  function step() {
    try {
      if (i < WARM_PLAN.length) {
        var it = WARM_PLAN[i++];
        if (it.who === 'main' || it.who === 'both') {
          if (Date.now() - t0 + (it.warmup === 'elim' ? 20 : it.cost) > budget) skipped.push(it.id);
          else if (it.warmup === 'elim') { warmElimSmall(); done.push(it.id); }
          else {
            var st = warmRunItem(it, lookup, null, store);
            if (st === 'done') done.push(it.id);
            else if (st === 'started') started.push(it.id);
            else if (st === 'miss') miss.push(it.id);
            else probe.push(it.id);
          }
        }
        MAIN_WARM.report = { done: done.slice(), started: started.slice(), probe: probe.slice(), skipped: skipped.slice(),
                             miss: miss.slice(), ms: Date.now() - t0, budget: budget, running: true };
        setTimeout(step, 0);
        return;
      }
    } catch (e) {
      if (hadProgress) { try { self.__LSCT_PROGRESS = savedProgress; } catch (e2) {} }
      store = null;
      MAIN_WARM.report = { done: done, started: started, probe: probe, skipped: skipped,
                           miss: miss, ms: Date.now() - t0, budget: budget, running: false };
      return;
    }
    if (hadProgress) { try { self.__LSCT_PROGRESS = savedProgress; } catch (e2) {} }
    store = null;
    MAIN_WARM.report = { done: done, started: started, probe: probe, skipped: skipped,
                         miss: miss, ms: Date.now() - t0, budget: budget, running: false };
  }
  try {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(step, { timeout: 2000 });
    else setTimeout(step, 300);
  } catch (e) { setTimeout(step, 300); }
}
// Worker Scheduling: Eligibility, Budgets, Fallback And Cancellation.
var WW_STATELESS = /^(md5|sha1|sha224|sha256|sha384|sha512|sha3-256|sha3-512|sha512-224|sha512-256|blake2b|blake2s|blake3|sm3|ripemd160|streebog256|streebog512|shake128|shake256|cshake128|cshake256|md4|crc32|crc32c|adler32|pbkdf2|hkdf|scrypt|argon2id|argon2i|argon2d|hmac|cmac|kmac128|kmac256|poly1305)$/;
var WW_CME = /^mceliece\d+-keygen$/;
function wwEligible(a) { return !!(a && a.oneway && (WW_STATELESS.test(a.id) || WW_CME.test(a.id))); }
var WW_BOOT_MS = 8000;
var WW_BUSY_MS = 1800000;
var WW_IDLE_MS = 3000;
function wwVersionOK(caps) {
  if (!caps || !caps.version) return true;
  try {
    var mine = (typeof window !== 'undefined' && window.APP_VERSION) ? window.APP_VERSION.full : '';
    return !mine || mine === caps.version;
  } catch (e) { return true; }
}
function wwShouldFallback(code) { return code === 'timeout' || code === 'busy_timeout'; }
function wwBudgetMs(a, param) {
  try {
    if (/^mceliece\d+-keygen$/.test(a.id)) return WW_BUSY_MS;
    if (/^argon2/.test(a.id)) {
      var q = String(param || '').split(',').map(function (x) { return parseInt(x, 10); });
      var t = q[0] || 2, m = q[1] || 1024;
      return Math.min(WW_BUSY_MS, Math.max(60000, t * m * 4));
    }
  } catch (e) {}
  return Math.min(WW_BUSY_MS, 300000);
}
function wwMemCapKB() {
  try {
    var d = (typeof navigator !== 'undefined' && navigator.deviceMemory) ? navigator.deviceMemory : 0;
    if (d > 0) return Math.max(8192, Math.floor(d * 1024 * 1024 * 0.5));
  } catch (e) {}
  return 262144;
}
function wwIdleReclaim() {
  try { if (WW.worker) WW.worker.terminate(); } catch (e) {}
  WW.worker = null; WW.ready = false; WW.caps = null;
}
function wwScheduleIdle() {
  try {
    if (WW.idleTimer) clearTimeout(WW.idleTimer);
    WW.idleTimer = setTimeout(function () {
      WW.idleTimer = null;
      if (!WW.worker || WW.failed) return;
      var busy = false;
      for (var k in WW.pending) { busy = true; break; }
      if (!busy) wwIdleReclaim();
    }, WW_IDLE_MS);
  } catch (e) {}
}
function wwCancel() {
  wwCancelPool('__CANCELLED__');
  if (!WW.worker) return;
  try { WW.worker.postMessage({ kind: 'cancel' }); } catch (e) {}
  try { WW.worker.terminate(); } catch (e) {}
  WW.worker = null; WW.ready = false; WW.caps = null;
  for (var k in WW.pending) {
    var p = WW.pending[k];
    wwClearTimers(p);
    p.reject(new Error('__CANCELLED__'));
    delete WW.pending[k];
  }
}

function wwClearTimers(p) {
  if (!p) return;
  if (p.ackTimer) { clearTimeout(p.ackTimer); p.ackTimer = null; }
  if (p.busyTimer) { clearTimeout(p.busyTimer); p.busyTimer = null; }
}
function wwKillWorker() {
  WW.failed = true; WW.ready = false;
  try { if (WW.worker) WW.worker.terminate(); } catch (e) {}
  WW.worker = null;
}

function wwInit() {
  if (WW.worker || WW.failed) return WW.worker;
  try {
    if (typeof Worker === 'undefined') { WW.failed = true; return null; }
    WW.worker = new Worker('crypto_worker.js');
    WW.worker.onmessage = function (e) {
      var m = e.data || {};
      if (m.kind === 'ready') { WW.ready = true; return; }
      if (m.kind === 'caps') { WW.caps = m.caps; if (!wwVersionOK(m.caps)) wwKillWorker(); return; }
      if (m.kind === 'meta') { WW.lastMeta = m.meta; return; }
      if (m.kind === 'warm') { WW.warm = m.warm; return; }
      if (m.kind === 'cancelled') {
        if (m.taskId !== undefined && m.taskId !== null) {
          var cp = WW.pending[m.taskId];
          if (cp) { wwClearTimers(cp); delete WW.pending[m.taskId]; cp.reject(new Error('__CANCELLED__')); }
          var cs = WW.pool[m.taskId];
          if (cs) {
            delete WW.pool[m.taskId];
            try { if (cs.worker) cs.worker.terminate(); } catch (ct) {}
            if (cs.reject) cs.reject(new Error('__CANCELLED__'));
          }
        }
        return;
      }
      if (m.kind === 'batchItem') {
        var bp = WW.pending[m.id];
        if (bp) { if (!bp.batchAcc) bp.batchAcc = []; bp.batchAcc[m.index] = m.item; }
        return;
      }
      if (m.kind === 'fatal') {
        wwKillWorker();
        for (var fk in WW.pending) {
          var fp = WW.pending[fk];
          wwClearTimers(fp);
          delete WW.pending[fk];
          if (!fp.algo) { fp.reject(new Error('批量任务加载失败')); continue; }
          wwFallback(fp.algo, fp.bytes, fp.key, fp.param, fp.fmt, fp.resolve, fp.reject, fp.op);
        }
        return;
      }
      if (m.id === undefined || m.id === null) return;
      var p = WW.pending[m.id];
      if (!p) return;
      if (m.progress) { setMsg(m.progress, 'busy'); return; }
      if (m.ack) {
        if (p.acked) return;
        p.acked = true;
        wwClearTimers(p);
        p.busyTimer = setTimeout(function () {
          delete WW.pending[m.id];
          wwKillWorker();
          wwFallback(p.algo, p.bytes, p.key, p.param, p.fmt, p.resolve, p.reject, p.op);
        }, wwBudgetMs(p.algo, p.param));
        return;
      }
      delete WW.pending[m.id];
      wwClearTimers(p);
      if (m.ok) p.resolve(m.batch ? m.batch.map(function (x, xi) {
        var acc = p.batchAcc && p.batchAcc[xi];
        if (acc && acc.ok && acc.outBuf) return { ok: true, out: new Uint8Array(acc.outBuf) };
        if (x && x.ok && x.outBuf) return { ok: true, out: new Uint8Array(x.outBuf) };
        return x;
      }) : new Uint8Array(m.outBuf || m.out || []));
      else {
        var er = new Error(m.err || 'Worker 执行失败');
        er.code = m.code || 'runtime';
        if (wwShouldFallback(er.code)) wwFallback(p.algo, p.bytes, p.key, p.param, p.fmt, p.resolve, p.reject, p.op);
        else p.reject(er);
      }
    };
    WW.worker.onerror = function () {
      WW.failed = true; WW.ready = false;
      for (var k in WW.pending) {
        var p = WW.pending[k];
        wwClearTimers(p);
        p.reject(new Error('Worker 异常'));
        delete WW.pending[k];
      }
      try { WW.worker.terminate(); } catch (e2) {}
      WW.worker = null;
    };
  } catch (e) {
    WW.failed = true; WW.worker = null;
  }
  return WW.worker;
}
function wwAvailable() {
  if (WW.failed) return false;
  if (WW.worker) return true;
  return !!wwInit();
}

function wwFallback(algo, bytes, key, param, fmt, resolve, reject, op) {
  try {
    var fn = (op === 'dec' && typeof algo.dec === 'function') ? algo.dec : algo.enc;
    var arg = (op === 'dec' && isByteView(bytes)) ? bytesToStr(bytes) : bytes;
    Promise.resolve(fn.call(algo, arg, key, param, fmt)).then(resolve, reject);
  } catch (e) { reject(e); }
}
async function wwRun(algo, bytes, key, param, fmt, op) {
  if (!wwEligible(algo) || !wwAvailable()) {
    var fn0 = (op === 'dec' && typeof algo.dec === 'function') ? algo.dec : algo.enc;
    var arg0 = (op === 'dec' && isByteView(bytes)) ? bytesToStr(bytes) : bytes;
    return await fn0.call(algo, arg0, key, param, fmt);
  }
  var id = ++WW.seq;
  return await new Promise(function (resolve, reject) {
    var p = {
      algo: algo, bytes: bytes, key: key, param: param, fmt: fmt, op: op,
      acked: false, ackTimer: null, busyTimer: null,
      resolve: function (v) { wwClearTimers(p); wwScheduleIdle(); resolve(v); },
      reject: function (e) { wwClearTimers(p); wwScheduleIdle(); reject(e); }
    };
    p.ackTimer = setTimeout(function () {
      if (p.acked) return;
      delete WW.pending[id];
      wwKillWorker();
      wwFallback(algo, bytes, key, param, fmt, p.resolve, p.reject, op);
    }, WW_BOOT_MS);
    WW.pending[id] = p;
    try {
      var buf = isByteView(bytes) ? bytes.slice().buffer
              : new Uint8Array(bytes || []).buffer;
      WW.worker.postMessage({
        id: id, algoId: algo.id, op: op || 'enc', buf: buf,
        key: key || '', param: param || '', fmt: fmt || 'base64',
        asText: op === 'dec', budgetMs: wwBudgetMs(algo, param), memCapKB: wwMemCapKB(), warmBudgetMs: WW.warmDisabled ? 0 : warmMainBudgetMs()
      }, [buf]);
    } catch (e) {
      wwClearTimers(p); delete WW.pending[id];
      wwFallback(algo, bytes, key, param, fmt, p.resolve, p.reject, op);
    }
  });
}

function wwCancelPool(reason) {
  for (var k in WW.pool) {
    var slot = WW.pool[k];
    try { if (slot.worker) slot.worker.terminate(); } catch (x) {}
    if (slot.reject) slot.reject(new Error(reason));
  }
  WW.pool = {};
}
function wwPrepareBatchItem(seq, q) {
  var item = {}, k;
  for (k in q) if (k !== 'bytes' && k !== 'buf') item[k] = q[k];
  var srcBuf = q.buf;
  if (!(srcBuf instanceof ArrayBuffer)) {
    srcBuf = srcBuf ? new Uint8Array(srcBuf).buffer
           : isByteView(q.bytes) ? q.bytes.slice().buffer
           : new Uint8Array(q.bytes || []).buffer;
  }
  item.buf = srcBuf;
  return { id: seq, batch: [item], transfer: [srcBuf],
           budgetMs: wwBudgetMs({ id: q.algoId }, q.param), memCapKB: wwMemCapKB() };
}
async function wwRunBatch(list) {
  if (!wwAvailable()) return null;
  var n = (list || []).length;
  if (!n) return [];
  var jobs = [], i;
  for (i = 0; i < n; i++) {
    jobs.push(new Promise(function (resolve, reject) {
      var idx = jobs.length, seq = ++WW.poolSeq;
      var slot = { worker: null, reject: reject };
      WW.pool[seq] = slot;
      var prepared;
      try { prepared = wwPrepareBatchItem(seq, list[idx] || {}); }
      catch (e) { delete WW.pool[seq]; reject(e); return; }
      try {
        var w = new Worker('crypto_worker.js');
        slot.worker = w;
        w.onmessage = function (e) {
          var m = e.data || {};
          if (m.kind === 'cancelled') { delete WW.pool[seq]; reject(new Error('__CANCELLED__')); return; }
          if (m.id !== seq || !m.batch || !m.batch.length) return;
          var x = m.batch[0];
          delete WW.pool[seq];
          try { w.terminate(); } catch (x2) {}
          if (x && x.ok && x.outBuf) resolve({ ok: true, out: new Uint8Array(x.outBuf) });
          else if (x && x.ok && Array.isArray(x.out)) resolve({ ok: true, out: new Uint8Array(x.out) });
          else resolve({ ok: false, err: (x && x.err) || 'Worker 执行失败', code: (x && x.code) || 'runtime' });
        };
        w.onerror = function () {
          delete WW.pool[seq];
          try { w.terminate(); } catch (x3) {}
          reject(new Error('批量子 Worker 加载失败'));
        };
        w.postMessage({ id: prepared.id, batch: prepared.batch,
                        budgetMs: prepared.budgetMs, memCapKB: prepared.memCapKB }, prepared.transfer);
      } catch (e2) { delete WW.pool[seq]; reject(e2); }
    }));
  }
  return Promise.all(jobs);
}

// UI Entry Points: Encrypt, Decrypt And Timing Display.
async function runEncrypt() {
  if (busy) return;
  var a = currentAlgo();
  if (!a) return;
  setMsg('');
  setBusy(true);
  jobStart();
  timingStart();
  try {
    var key = els.key ? els.key.value : '';
    key = keyInputForAlgo(a, key);
    var param = els.param ? els.param.value : '';
    var fmt = els.fmt ? els.fmt.value : 'base64';
    var key2 = els.key2 ? els.key2.value : '';
    

    if (!a.isSym && typeof a.enc !== 'function') throw new Error(_tf('err.deconly', { algo: (a.name || a.id) }, '「' + (a.name || a.id) + '」只有解密操作，请点「解密」按钮'));
    if (a.isSym && typeof a.makeBlockFn !== 'function') throw new Error(_tf('err.kernel.miss', { algo: (a.name || a.id) }, '「' + (a.name || a.id) + '」分组密码内核缺失（makeBlockFn 不是函数）'));
    if (a.key && !key && !a.keyOptional) throw new Error(_tf('err.need.key', null, '请填写密钥'));
    if (a.key2 && !key2 && !a.key2Optional) throw new Error(_tf('err.need.param', null, '请填写：') + (a.key2Label || _tf('err.key2', null, '第二密钥')));
    if (a.param && !param && !a.paramOptional) throw new Error(_tf('err.need.paramlabel', null, '请填写参数：') + (a.paramLabel || ''));
    var bytes = getInputBytes();
    window._lastNonceWarning = null;

    if (wwEligible(a)) {
      var res = await wwRun(a, bytes, key, param, fmt);
      renderOutput(bytesToStr(res));
      var mt = WW.lastMeta && WW.lastMeta.ms ? ' · ' + WW.lastMeta.ms + 'ms' : '';
      setMsg('计算完成' + (wwAvailable() ? '（后台线程）' : '') + mt, 'ok');
      return;
    }

    if (a.isSym) {
      var mode = els.mode ? els.mode.value : 'GCM';
      var padMode = els.padding ? els.padding.value : 'PKCS7';
      var ivRaw = (els.iv && !els.ivField.classList.contains('hidden')) ? els.iv.value.trim() : '';
      var ivHex = _ivUserEdited ? ivRaw : '';
      var cont = els.container ? els.container.value : 'none';
      window.CURRENT_ETM = els.etm ? els.etm.value : 'none';
      var saltHex = els.salt ? els.salt.value : '';
      var tagLen = els.tagLen ? parseInt(els.tagLen.value, 10) : 16;
      var aad = els.aad ? els.aad.value : '';
      window.CURRENT_CONTAINER = cont;
      
      

      var r = await symEncrypt(a, bytes, key, mode, padMode, ivHex, false,
        isAEAD(mode) ? (aad || param) : (aad || ''), saltHex, tagLen);
      

      if (window._lastRandKeyHex) {
        if (els.key) els.key.value = window._lastRandKeyHex;
        if (els.keyMode) els.keyMode.value = 'raw';
        window._lastRandKeyHex = null;
      }
      var outBytes = r.ciphertext;
      if (cont === 'openssl') {
        
        var slt = (r.salt && r.salt.length === 8) ? r.salt : ((saltHex && hexToBytes(saltHex).length === 8) ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(8)));
        outBytes = opensslWrap(outBytes, slt);
        if (els.salt) els.salt.value = bytesToHex(slt);
      } else if (cont === 'cryptojs') {
        var slt2 = (r.salt && r.salt.length === 8) ? r.salt : ((saltHex && hexToBytes(saltHex).length === 8) ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(8)));
        if (els.salt) els.salt.value = bytesToHex(slt2);
        renderOutput(JSON.stringify({
          ct: bytesToBase64(outBytes),
          iv: r.iv ? bytesToHex(r.iv) : '',
          s: bytesToHex(slt2)
        }));
        if (els.ivInfoBox) els.ivInfoBox.classList.add('hidden');
        setMsg('加密完成（CryptoJS JSON；密钥用 EVP_BytesToKey(MD5) 派生，与 CryptoJS 默认一致）', 'ok');
        return;
      } else if (cont === 'pgp') {
        if (els.salt) els.salt.value = '';
        renderOutput(pgpArmor(outBytes));
        

        if (r.iv && els.ivInfoBox) {
          if (!r.ivProvided && els.iv) els.iv.value = bytesToHex(r.iv);
          els.ivInfoBox.classList.remove('hidden');
          els.ivInfoLabel.textContent = _t('iv.info.auto', 'IV（Hex，已自动填入上方 IV 框）：');
          els.ivInfoValue.textContent = bytesToHex(r.iv);
        }
        setMsg('加密完成（PGP ASCII Armor，含 CRC24 校验）', 'ok');
        return;
      } else if (cont === 'ivct') {
        if (!r.iv || !r.iv.length) throw new Error(_tf('err.ivcipher.noecb', null, 'IV‖密文 容器需要 IV，ECB 模式不适用'));
        outBytes = concatBytes(r.iv, outBytes);
        if (!r.ivProvided && els.iv) els.iv.value = bytesToHex(r.iv);
      } else if (cont === 'openssl-nosalt') {
        if (els.salt) els.salt.value = '';
      } else if (cont === 'json') {
        renderOutput(JSON.stringify({
          v: 1, alg: a.id, mode: mode, pad: padMode,
          iv: r.iv ? bytesToHex(r.iv) : '',
          salt: window._lastKdfSalt ? bytesToHex(window._lastKdfSalt) : '',
          ct: bytesToBase64(outBytes)
        }));
        if (r.iv && els.ivInfoBox) {
          if (!r.ivProvided && els.iv) els.iv.value = bytesToHex(r.iv);
          els.ivInfoBox.classList.remove('hidden');
          els.ivInfoLabel.textContent = _t('iv.info.json', 'IV（Hex，已写入 JSON 并回填输入框）：');
          els.ivInfoValue.textContent = bytesToHex(r.iv);
        }
        setMsg('加密完成（JSON 全参数容器：密文、IV、盐、模式都在里面，解密时自动读取）', 'ok');
        return;
      } else if (cont === 'pem') {
        renderOutput(pemArmorCipher(outBytes));
        if (r.iv && els.ivInfoBox) {
          if (!r.ivProvided && els.iv) els.iv.value = bytesToHex(r.iv);
          els.ivInfoBox.classList.remove('hidden');
          els.ivInfoLabel.textContent = _t('iv.info.auto', 'IV（Hex，已自动填入上方 IV 框）：');
          els.ivInfoValue.textContent = bytesToHex(r.iv);
        }
        setMsg('加密完成（PEM 装甲；只做文本封装，不携带 IV，IV 请另行保存）', 'ok');
        return;
      } else if (cont === 'jwe') {
        var cek = await deriveKeyBytes(key, 32, null, null);
        var tok = await jweEncrypt(outBytes, cek, isAEAD(mode) ? (aad || param) : '', 'A256GCM');
        renderOutput(tok);
        
        if (r.iv && els.ivInfoBox) {
          if (!r.ivProvided && els.iv) els.iv.value = bytesToHex(r.iv);
          els.ivInfoBox.classList.remove('hidden');
          els.ivInfoValue.textContent = bytesToHex(r.iv);
        }
        setMsg('加密完成（JWE 紧凑序列化；内层仍按 ' + mode + ' 解密）', 'ok');
        return;
      } else if (els.salt) {
        els.salt.value = '';
      }
      if (window._lastKdfSalt && els.salt) {
        els.salt.value = bytesToHex(window._lastKdfSalt);
      }
      renderOutput(bytesOut(outBytes, fmt));
      if (r.iv && els.ivInfoBox) {
        if (!r.ivProvided && els.iv) {
          els.iv.value = bytesToHex(r.iv);
          
          resetIvEdited();
          els.ivInfoLabel.textContent = _t('iv.info.save', 'IV（Hex，已自动填入上方 IV 框，供保存；再次加密会自动换新的）：');
        } else {
          els.ivInfoLabel.textContent = _t('iv.info.mine', 'IV（Hex，使用你填写的值）：');
        }
        els.ivInfoBox.classList.remove('hidden');
        els.ivInfoValue.textContent = bytesToHex(r.iv);
      } else if (els.ivInfoBox) {
        els.ivInfoBox.classList.add('hidden');
      }
      setMsg('加密完成' + (r.iv && !r.ivProvided ? '（IV 已填入 IV 框，请连同密文一起保存）' : '') +
        (window._lastKdfTag ? '　· 密钥派生：' + window._lastKdfTag + '，盐已填入 Salt 框，请一并保存' : '') +
        (window._lastNonceWarning ? '　⚠ ' + window._lastNonceWarning : ''),
        window._lastNonceWarning ? 'err' : 'ok');
    } else {
      

      var ivUser = (els.iv && !els.ivField.classList.contains('hidden')) ? els.iv.value.trim() : '';
      var result = await a.enc(bytes, key, param, fmt, key2, ivUser);
      renderOutput(result);
      if (els.ivInfoBox) els.ivInfoBox.classList.add('hidden');
      setMsg('加密完成', 'ok');
    }
  } catch (e) {
    TIMING.failed = true;
    if (e && e.message === '__CANCELLED__') {
      setMsg('已取消（未产生输出）', 'ok');
    } else {
      setMsg('错误：' + (typeof friendlyError === 'function' ? friendlyError(e) : (e && e.message ? e.message : e)), 'err');
    }
    
    if (els.output) els.output.value = '';
  } finally {
    timingStop();
    setBusy(false);
    jobEnd();
  }
}

async function runDecrypt() {
  if (busy) return;
  var a = currentAlgo();
  if (!a) return;
  setMsg('');
  setBusy(true);
  timingStart();
  try {
    if (wwEligible(a) && WW_CME.test(a.id) && typeof a.dec === 'function') {
      var t0 = els.input ? els.input.value : '';
      var k0 = els.key ? els.key.value : '';
      var p0 = els.param ? els.param.value : '';
      var f0 = els.fmt ? els.fmt.value : 'base64';
      var rd0 = await wwRun(a, strToBytes(t0), k0, p0, f0, 'dec');
      renderOutput(bytesToStr(rd0));
      if (els.ivInfoBox) els.ivInfoBox.classList.add('hidden');
      setMsg('解密完成（后台线程）', 'ok');
      return;
    }
    if (a.oneway) {
      

      var _m = '';
      try { a.dec('', '', ''); } catch (ee) { _m = ee && ee.message ? ee.message : ''; }
      throw new Error(_m || _tf('err.nodec.hash', null, '单向哈希不支持解密'));
    }
    var key = els.key ? els.key.value : '';
    key = keyInputForAlgo(a, key);
    var cont2 = els.container ? els.container.value : 'none';
    window.CURRENT_CONTAINER = cont2;
    window.CURRENT_ETM = els.etm ? els.etm.value : 'none';
    var param = els.param ? els.param.value : '';
    var fmt = els.fmt ? els.fmt.value : 'base64';
    var key2 = els.key2 ? els.key2.value : '';
    
    if (!a.isSym && typeof a.dec !== 'function') throw new Error(_tf('err.enconly', { algo: (a.name || a.id) }, '「' + (a.name || a.id) + '」只有加密操作，请点「加密」按钮'));
    if (a.isSym && typeof a.makeBlockFn !== 'function') throw new Error(_tf('err.kernel.miss', { algo: (a.name || a.id) }, '「' + (a.name || a.id) + '」分组密码内核缺失（makeBlockFn 不是函数）'));
    if (a.key && !key && !a.keyOptional) throw new Error(_tf('err.need.key', null, '请填写密钥'));
    if (a.key2 && !key2 && !a.key2Optional) throw new Error(_tf('err.need.param', null, '请填写：') + (a.key2Label || _tf('err.key2', null, '第二密钥')));
    if (a.param && !param && !a.paramOptional) throw new Error(_tf('err.need.paramlabel', null, '请填写参数：') + (a.paramLabel || ''));
    var text = els.input ? els.input.value : '';
    if (!text) throw new Error(_tf('err.need.content', null, '请输入要解密的内容'));

    if (a.isSym) {
      var mode = els.mode ? els.mode.value : 'GCM';
      var padMode = els.padding ? els.padding.value : 'PKCS7';
      var ivHex = (els.iv && !els.ivField.classList.contains('hidden')) ? els.iv.value : '';
      

      var saltHex2 = (els.salt && els.salt.value.trim()) ? els.salt.value.trim()
        : (window._lastKdfSalt ? bytesToHex(window._lastKdfSalt) : '');
      var aad2 = els.aad ? els.aad.value : '';
      var cont3 = els.container ? els.container.value : 'none';
      

      var cipher = (cont3 === 'pgp' || cont3 === 'cryptojs' || cont3 === 'jwe' || cont3 === 'json' || cont3 === 'pem')
        ? strToBytes(String(text))
        : bytesIn(text, fmt);
      

      if (cont3 === 'openssl') {
        var u1 = opensslUnwrap(cipher);
        cipher = u1.ciphertext;
        saltHex2 = bytesToHex(u1.salt);
        if (els.salt) els.salt.value = saltHex2;
      } else if (cont3 === 'cryptojs') {
        var u2 = cryptoJsUnwrap(bytesToStr(cipher));
        cipher = u2.ciphertext;
        if (u2.salt && u2.salt.length) { saltHex2 = bytesToHex(u2.salt); if (els.salt) els.salt.value = saltHex2; }
        if (u2.iv && u2.iv.length && !ivHex) { ivHex = bytesToHex(u2.iv); if (els.iv) els.iv.value = ivHex; }
      } else if (cont3 === 'pgp') {
        cipher = pgpDearchor(bytesToStr(cipher));
      } else if (cont3 === 'openssl-nosalt') {
        
        saltHex2 = '';
        if (els.salt) els.salt.value = '';
      } else if (cont3 === 'ivct') {
        var bs2 = a.blockSize || 16;
        if (cipher.length <= bs2) throw new Error(_tf('err.ivcipher.short', null, 'IV‖密文 容器的数据过短（至少要 IV + 1 个块）'));
        var ivb2 = cipher.subarray(0, bs2);
        if (!ivHex) { ivHex = bytesToHex(ivb2); if (els.iv) els.iv.value = ivHex; }
        cipher = cipher.subarray(bs2);
      } else if (cont3 === 'json') {
        var jo = JSON.parse(String(text).trim());
        if (!jo || typeof jo.ct !== 'string') throw new Error(_tf('err.json.noct', null, 'JSON 容器缺少 ct 字段'));
        cipher = base64ToBytes(jo.ct);
        if (jo.iv && !ivHex) { ivHex = String(jo.iv); if (els.iv) els.iv.value = ivHex; }
        if (jo.salt) { saltHex2 = String(jo.salt); if (els.salt) els.salt.value = saltHex2; }
      } else if (cont3 === 'pem') {
        cipher = pemDearchor(String(text));
      } else if (cont3 === 'jwe') {
        var cek2 = await deriveKeyBytes(key, 32, null, null);
        cipher = await jweDecrypt(String(text).trim(), cek2);
      }
      var result;
      try {
        

        result = await symDecrypt(a, cipher, key, mode, padMode, ivHex,
          isAEAD(mode) ? (aad2 || param) : (aad2 || ''), saltHex2);
      } catch (e) {
        if (!ivHex && modeNeedsIV(mode)) {
          throw new Error((e && e.message ? e.message : e) + _tf('err.noiv.append', null, '。当前 IV 框为空：新加密的密文不含 IV，请把加密时自动生成的 IV 填回 IV 框'));
        }
        throw e;
      }
      renderOutput(result);
      if (els.ivInfoBox) els.ivInfoBox.classList.add('hidden');
      setMsg('解密完成', 'ok');
    } else {
      var ivUser2 = (els.iv && !els.ivField.classList.contains('hidden')) ? els.iv.value.trim() : '';
      var r2 = await a.dec(text, key, param, fmt, key2, ivUser2);
      renderOutput(r2);
      if (els.ivInfoBox) els.ivInfoBox.classList.add('hidden');
      setMsg('解密完成', 'ok');
    }
  } catch (e) {
    TIMING.failed = true;
    if (e && e.message === '__CANCELLED__') { setMsg('已取消', 'err'); return; }
    setMsg('错误：' + (typeof friendlyError === 'function' ? friendlyError(e) : (e && e.message ? e.message : e)), 'err');
    if (els.output) els.output.value = '';
  } finally {
    timingStop();
    setBusy(false);
  }
}

function doCopy(text, okMsg) {
  var ok = false;
  try {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:none;outline:none;background:transparent;opacity:0;';
    document.body.appendChild(ta);
    ta.focus(); ta.select();
    ta.setSelectionRange(0, ta.value.length);
    ok = document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (e) { ok = false; }
  if (ok) { setMsg(okMsg || '已复制', 'ok'); return true; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { setMsg(okMsg || '已复制', 'ok'); }).catch(function () { fallbackSelect(); });
    return true;
  }
  fallbackSelect();
  return false;
}
function fallbackSelect() {
  if (!els.output) return;
  try {
    els.output.focus(); els.output.select();
    if (els.output.setSelectionRange) els.output.setSelectionRange(0, els.output.value.length);
    setMsg('已选中输出，请手动复制', 'err');
  } catch (e) { setMsg('复制失败', 'err'); }
}

function doCopyResult() {
  var text = els.output ? els.output.value : '';
  if (!text) { setMsg('没有可复制的内容', 'err'); return; }
  doCopy(text, '已复制到剪贴板');
}
function doCopyIV() {
  var v = els.ivInfoValue ? els.ivInfoValue.textContent : '';
  if (!v) { setMsg('没有 IV', 'err'); return; }
  doCopy(v, 'IV 已复制');
}
function doDownload() {
  var text = els.output ? els.output.value : '';
  if (!text) { setMsg('没有可下载的内容', 'err'); return; }
  try {
    var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'result.txt';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setMsg('已开始下载', 'ok');
  } catch (e) { setMsg('下载失败：' + e.message, 'err'); }
}
function doClear() {
  if (els.input) els.input.value = '';
  if (els.output) els.output.value = '';
  

  try {
    if (typeof window !== 'undefined') {
      ['_lastDerivedKey', '_lastKeyBytes', '_lastKeyMaterial'].forEach(function (n) {
        if (window[n] && window[n].fill) window[n].fill(0);
        delete window[n];
      });
    }
  } catch (e) {  }
  if (els.key) els.key.value = '';
  if (els.key2) els.key2.value = '';
  if (els.param) els.param.value = '';
  if (els.iv) els.iv.value = '';
  clearFile();
  if (els.ivInfoBox) els.ivInfoBox.classList.add('hidden');
  setMsg('');
}

function handleDocDragOver(e) { e.preventDefault(); }
function handleDocDrop(e) {
  if (!e.dataTransfer) return;
  var t = e.target;
  if (t && t.id === 'file') return;
  e.preventDefault();
  var dt = e.dataTransfer;
  if (dt.files && dt.files.length > 0) { loadFile(dt.files[0]); return; }
  try { var txt = dt.getData('text/plain'); if (txt && els.input) els.input.value = txt; } catch (err) {}
}

function init() {
  try {
    buildAlgoList();
    updateAlgoUI();
    if (els.algo) els.algo.addEventListener('change', updateAlgoUI);
    

    if (els.algo) {
      setSelectValue(els.algo, DEFAULT_ALGO_ID);
      updateAlgoUI();
    }
    

    if (typeof initAlgoPicker === 'function') initAlgoPicker();
    if (els.mode) els.mode.addEventListener('change', updateModePadUI);
    

    if (els.aad) els.aad.addEventListener('input', function () {
      if (typeof refreshSecurity === 'function') refreshSecurity();
    });
    
    if (els.etm) els.etm.addEventListener('change', function () {
      ETM_USER_OVERRIDE = true;
      ETM_USER_CHOICE = els.etm.value;
      window.CURRENT_ETM = els.etm.value;
      var md = els.mode ? els.mode.value : 'GCM';
      if (els.aadField) els.aadField.classList.toggle('hidden',
        !(isAEAD(md) || (els.etm.value && els.etm.value !== 'none')));
      if (typeof refreshSecurity === 'function') refreshSecurity();
      applyProMode();
    });
    if (els.file) els.file.addEventListener('change', function () {
      if (els.file.files && els.file.files[0]) loadFile(els.file.files[0]).then(function () { try { els.file.value = ''; } catch (e) {} });
    });
    if (els.drop) {
      els.drop.addEventListener('dragover', function (e) { e.preventDefault(); els.drop.classList.add('over'); });
      els.drop.addEventListener('dragleave', function () { els.drop.classList.remove('over'); });
      els.drop.addEventListener('drop', function () {});
    }
    document.addEventListener('dragover', handleDocDragOver);
    document.addEventListener('drop', handleDocDrop);
    document.addEventListener('paste', function (e) {
      var cd = e.clipboardData;
      if (!cd) return;
      if (cd.files && cd.files.length > 0) { e.preventDefault(); loadFile(cd.files[0]); return; }
      if (cd.items) {
        for (var i = 0; i < cd.items.length; i++) {
          if (cd.items[i].kind === 'file') {
            var f = cd.items[i].getAsFile();
            if (f) { e.preventDefault(); loadFile(f); return; }
          }
        }
      }
    });
    
    if (els.padStrict) {
      var applyStrict = function () {
        var loose = els.padStrict.value === 'loose';
        if (typeof setPadStrict === 'function') setPadStrict(!loose);
        
        if (loose && typeof setMsg === 'function') {
          setMsg('已切到宽松模式：填充校验不过也照样返回，这会构成 Padding Oracle 攻击面。仅用于排查旧数据，生产环境请保持严格。', 'err');
        }
      };
      els.padStrict.addEventListener('change', applyStrict);
      applyStrict();
    }
    
    if (els.nonceGuard) {
      var applyGuard = function () {
        if (typeof setNonceGuardMode === 'function') setNonceGuardMode(els.nonceGuard.value);
      };
      els.nonceGuard.addEventListener('change', applyGuard);
      applyGuard();
    }

    var pendingFileBytes = null, pendingFileExt = 'bin';
    if (els.fileIn) {
      els.fileIn.addEventListener('change', function () {
        var f = els.fileIn.files && els.fileIn.files[0];
        if (!f) return;
        var fr = new FileReader();
        fr.onload = function () {
          pendingFileBytes = new Uint8Array(fr.result);
          pendingFileExt = (f.name.indexOf('.') >= 0) ? f.name.split('.').pop() : 'bin';
          var txt = null;
          try { txt = new TextDecoder('utf-8', { fatal: true }).decode(pendingFileBytes); } catch (e) { txt = null; }
          if (txt !== null && els.input) { els.input.value = txt; }
          else if (els.input) { els.input.value = ''; }
          if (typeof setMsg === 'function') {
            setMsg('已载入文件 ' + f.name + '（' + pendingFileBytes.length + ' 字节）' +
              (txt !== null ? '，已填入输入区。' : '，为二进制内容，加密时将直接处理文件字节。'));
          }
        };
        fr.readAsArrayBuffer(f);
      });
    }
    if (els.btnDownload) {
      els.btnDownload.addEventListener('click', function () {
        var out = els.output ? els.output.value : '';
        if (!out) { if (typeof setMsg === 'function') setMsg('结果为空，没有可下载的内容。', 'err'); return; }
        var blob = new Blob([out], { type: 'text/plain;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'crypto-result.txt';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      });
    }
    if (els.btnImportKey) {
      els.btnImportKey.addEventListener('click', function () {
        var txt = els.output ? prompt('粘贴 PEM 公钥/私钥：', '') : '';
        if (!txt) return;
        try {
          var b64 = txt.replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');
          var der = atob(b64);
          var bytes = new Uint8Array(der.length);
          for (var i = 0; i < der.length; i++) bytes[i] = der.charCodeAt(i);
          if (typeof setMsg === 'function') {
            setMsg('已解析 PEM（' + bytes.length + ' 字节 DER）。' +
              '当前界面按算法要求使用密钥区/公钥区内容，请把需要的部分复制进去。');
          }
          if (els.key) els.key.value = bytesToHex(bytes);
        } catch (e) {
          if (typeof setMsg === 'function') setMsg('PEM 解析失败：' + e.message, 'err');
        }
      });
    }
    var verBadge = (typeof document !== 'undefined') ? document.getElementById('verBadge') : null;
    var verCard = (typeof document !== 'undefined') ? document.getElementById('verCard') : null;
    if (verBadge && verCard) {
      var fillVer = function () {
        var a = (typeof ALGOS !== 'undefined') ? ALGOS.length : 0;
        var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
        set('verAlgo', a);
        set('verStress', (typeof BUILD_INFO !== 'undefined' ? BUILD_INFO.stress : 0));
        set('verSelf', (typeof BUILD_INFO !== 'undefined' ? BUILD_INFO.selfTest : 0));
      };
      

      verCard.classList.add('hidden');      
      verBadge.addEventListener('click', function () {
        var nowHidden = verCard.classList.toggle('hidden');
        if (!nowHidden) fillVer();
      });
    }

    
    var proChk = typeof document !== 'undefined' ? document.getElementById('proMode') : null;
    if (proChk) {
      try {
        var saved = localStorage.getItem('LSCT_PRO_MODE');
        if (saved !== null) { PRO_MODE = saved === '1'; proChk.checked = PRO_MODE; }
      } catch (e) {}
      if (proChk.addEventListener) proChk.addEventListener('change', function () {
        setProMode(!!proChk.checked);
      });
      applyProMode();
    }
    
    ['container', 'fmt', 'tagLen', 'nonceGuard', 'padStrict', 'pad', 'mode', 'algo'].forEach(function (n) {
      var el = els[n] || (typeof document !== 'undefined' ? document.getElementById(n) : null);
      if (el) el.addEventListener('change', function () { refreshSecurity(); });
    });
    if (els.keyMode) {
      
      var applyKeyMode = function () { syncKeyModeUI(); };
      els.keyMode.addEventListener('change', applyKeyMode);
      applyKeyMode();
    }
    var KDF_COST_DEFAULT = { kdf2: '210000', argon2id: '2', argon2i: '2', argon2d: '2', scrypt: '14', bcrypt: '10', legacy: '', pbkdf1: '1000', bcryptpbkdf: '16', sp56a: '', sp56c: '', tls12: '', x942: '' };
    var kdfCustom = {};      
    var KDF_COST_LABEL = {
      kdf2: 'PBKDF2 迭代次数（建议 ≥ 210000）',
      argon2id: 'Argon2id 轮数 t（1~10，默认 2）',
      argon2i: 'Argon2i 轮数 t（1~10，默认 2）',
      argon2d: 'Argon2d 轮数 t（1~10，默认 2）',
      scrypt: 'scrypt 的 N 指数（10~20，默认 14）',
      bcrypt: 'bcrypt cost（4~18，默认 10）',
      pbkdf1: 'PBKDF1 迭代次数（1~1000000，默认 1000；最多派生 20 字节）',
      bcryptpbkdf: 'bcrypt-pbkdf 轮数（1~64，默认 16）',
      sp56a: '', sp56c: '', tls12: '', x942: '',
      legacy: ''
    };
    if (els.kdf) {
      var applyKdf = function () {
        var m = els.kdf.value;
        if (typeof setKdfMode === 'function') setKdfMode(m);
        var legacy = (m === 'legacy');
        var noCost = (m === 'sp56a' || m === 'sp56c' || m === 'tls12' || m === 'x942');
        if (els.kdfHashField) els.kdfHashField.classList.toggle('hidden', !(m === 'kdf2' || m === 'sp56a' || m === 'sp56c' || m === 'tls12'));
        if (els.kdfIterField) els.kdfIterField.classList.toggle('hidden', legacy || noCost);
        if (els.kdfIterLabel) _setDynLabel(els.kdfIterLabel, KDF_COST_LABEL[m] || '', 'kdfcost.' + m, 'PBKDF2 迭代次数');
        var key = 'cost_' + m;
        if (els.kdfIter && KDF_COST_DEFAULT[m] !== undefined && !noCost) {
          if (kdfCustom[key] !== undefined) els.kdfIter.value = kdfCustom[key];
          else els.kdfIter.value = KDF_COST_DEFAULT[m];
        }
        applyCost();
        if (legacy && typeof setMsg === 'function') {
          setMsg('注意：旧版派生（单次 SHA-256）抗不住暴力破解，仅用于解开历史密文。新数据请切回 Argon2id 或 PBKDF2。', 'err');
        }
        applyProMode();
      };
      var applyHash = function () {
        if (typeof setKdfHash === 'function') setKdfHash(els.kdfHash.value);
      };
      var applyCost = function (fromUser) {
        var m = els.kdf ? els.kdf.value : 'kdf2';
        if (fromUser && els.kdfIter.value !== '') kdfCustom['cost_' + m] = els.kdfIter.value;
        if (typeof setKdfIterations === 'function') setKdfIterations(els.kdfIter.value);
        if (typeof setKdfCost === 'function') setKdfCost(els.kdfIter.value);
        
        if (typeof kdfIterWarning === 'function' && m === 'kdf2') {
          var w = kdfIterWarning();
          if (w && typeof setMsg === 'function') setMsg('警告：' + w, 'err');
        }
      };
      els.kdf.addEventListener('change', function () { applyKdf(); refreshSecurity(); });
      if (els.kdfHash) els.kdfHash.addEventListener('change', function () { applyHash(); refreshSecurity(); });
      if (els.kdfIter) {
        els.kdfIter.addEventListener('change', function () { applyCost(true); refreshSecurity(); });
        applyCost();
      }
      applyKdf();
      if (els.kdfHash) applyHash();
    }
    if (els.btnClearNonce) {
      els.btnClearNonce.addEventListener('click', function () {
        if (typeof nonceLogClear === 'function') nonceLogClear();
        if (typeof gcmUseClear === 'function') { gcmUseClear(); _gcmUseUiN = 0; }
        if (typeof setMsg === 'function') setMsg('已清空 nonce 使用记录与 GCM 单密钥使用计数', 'ok');
      });
    }
    if (els.iv) els.iv.addEventListener('input', markIvUserEdited);
    if (els.btnSelftest) {
      var cancelBtn = document.getElementById('btnCancel');
      if (cancelBtn) cancelBtn.addEventListener('click', function () { jobCancel(); });
      els.btnSelftest.addEventListener('click', async function () {
        if (typeof runSelfTest !== 'function') { setMsg('自检模块未加载', 'err'); return; }
        setMsg('正在运行自检…', '');
        setBusy(true);
        try {
          wwRunBatch([
            { algoId: 'sha256', op: 'enc', bytes: [0, 1, 2, 3], fmt: 'hex' },
            { algoId: 'md5', op: 'enc', bytes: [0, 1, 2, 3], fmt: 'hex' },
            { algoId: 'sha1', op: 'enc', bytes: [0, 1, 2, 3], fmt: 'hex' }
          ]);
        } catch (e) {}
        try {
          var r = await runSelfTest(function (done, total, name) {
            setMsg('正在自检… ' + done + '/' + total + '（' + name + '）', '');
          });
          if (!r || !Array.isArray(r.kat) || !Array.isArray(r.rt))
            throw new Error('自检返回结构异常');
          var esc = function (s) { return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
          var html = '<b>汇总：通过 ' + r.passed + ' · 失败 ' + r.failed + ' · 跳过 ' + r.skipped + '</b><br><br>';
          html += '<b>一、已知答案测试（对标官方/权威库）</b><br>';
          for (var i = 0; i < r.kat.length; i++) {
            var mark = r.kat[i].ok === true ? '✓' : (r.kat[i].ok === 'skip' ? '－' : '✗');
            html += mark + ' ' + esc(r.kat[i].name) +
              (r.kat[i].err ? ' <span style="color:#c00">→ ' + esc(r.kat[i].err) + '</span>' : '') + '<br>';
          }
          html += '<br><b>二、往返测试（加密后解密，比对原文）</b><br>';
          var badRt = r.rt.filter(function (x) { return !x.ok; });
          if (badRt.length === 0) {
            html += '✓ 全部 ' + r.rt.length + ' 个对称算法通过<br>';
          } else {
            
            var seen = {};
            r.rt.forEach(function (x) {
              html += (x.ok ? '✓ ' : '✗ ') + esc(x.name);
              if (!x.ok && x.err) {
                if (seen[x.err]) { html += ' <span style="color:#999">（同上）</span>'; }
                else { seen[x.err] = 1; html += ' <span style="color:#c00">→ ' + esc(x.err) + '</span>'; }
              }
              html += '<br>';
            });
          }
          els.selftestOut.innerHTML = html;
          els.selftestBox.classList.remove('hidden');
          setMsg(r.failed === 0 ? '自检完成：全部通过' : '自检完成：有 ' + r.failed + ' 项未通过',
            r.failed === 0 ? 'ok' : 'err');
        } catch (e) {
          var em = e && e.message ? e.message : String(e);
          var esc2 = function (s) { return String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
          if (els.selftestOut) {
            els.selftestOut.innerHTML = '<b>自检异常</b><br>' + esc2(em);
            els.selftestBox.classList.remove('hidden');
          }
          setMsg('自检出错：' + em, 'err');
        } finally {
          setBusy(false);
        }
      });
    }
    timingInit();
    if (els.btnEnc) els.btnEnc.addEventListener('click', runEncrypt);
    if (els.btnDec) els.btnDec.addEventListener('click', runDecrypt);
    if (els.btnClear) els.btnClear.addEventListener('click', doClear);
    if (els.btnCopy) els.btnCopy.addEventListener('click', doCopyResult);
    if (els.btnCopyIV) els.btnCopyIV.addEventListener('click', doCopyIV);
    if (els.btnDownload) els.btnDownload.addEventListener('click', doDownload);
    if (!window.crypto || !crypto.subtle) setMsg('提示：当前环境不支持 Web Crypto，部分算法不可用。', 'err');
  } catch (e) { if (window.onerror) window.onerror(e.message, 'init', 0, 0, e); }
}

if (typeof document !== 'undefined' && document.readyState !== undefined) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  if (typeof mainWarmIdle === 'function') setTimeout(mainWarmIdle, 400);
}

function currentEtm() {
  return (typeof CURRENT_ETM !== 'undefined' && CURRENT_ETM) ? CURRENT_ETM : 'none';
}

async function etmMacKey(key, algo) {
  return await deriveKeyBytes(key, algo.keyLen);
}
async function symEncrypt(algo, bytes, key, mode, padMode, ivHex, embedIV, aadStr, saltHex, tagLen) {
  var r = await symEncryptInner(algo, bytes, key, mode, padMode, ivHex, embedIV, aadStr, saltHex, tagLen);
  var etm = currentEtm();
  if (etm !== 'none' && !isAEAD(mode)) {
    var mk = await etmMacKey(key, algo);
    r.ciphertext = etmAppend(etm, mk, r.iv, strToBytes(aadStr || ''), r.ciphertext);
    r.etm = etm;
  }
  return r;
}
async function symDecrypt(algo, cipher, key, mode, padMode, ivHex, aadStr, saltHex, tagLen) {
  var etm = currentEtm();
  if (etm !== 'none' && !isAEAD(mode)) {
    var mk2 = await etmMacKey(key, algo);
    

    var ivB = (mode === 'ECB') ? null : (ivHex ? hexToBytes(ivHex) : null);
    cipher = etmSplit(etm, mk2, ivB, strToBytes(aadStr || ''), cipher);
  }
  return await symDecryptInner(algo, cipher, key, mode, padMode, ivHex, aadStr, saltHex, tagLen);
}

