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

var B45 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';
function outBase45(b) {
  var s = '', i;
  for (i = 0; i < b.length - 1; i += 2) {
    var v = b[i] | (b[i + 1] << 8);
    s += B45[v % 45] + B45[Math.floor(v / 45) % 45] + B45[Math.floor(v / 2025)];
  }
  if (i < b.length) { var r = b[i]; s += B45[r % 45] + B45[Math.floor(r / 45)]; }
  return s;
}
function inBase45(s) {
  var out = [], i, d0, d1, d2;
  for (i = 0; i + 2 < s.length; i += 3) {
    d0 = B45.indexOf(s[i]); d1 = B45.indexOf(s[i + 1]); d2 = B45.indexOf(s[i + 2]);
    if (d0 < 0 || d1 < 0 || d2 < 0) throw new Error('Base45 非法字符');
    var v = d0 + d1 * 45 + d2 * 2025;
    if (v < 0 || v > 0xFFFF) throw new Error('Base45 组合值越界');
    out.push(v & 0xff, (v >> 8) & 0xff);
  }
  if (i < s.length) {
    if (s.length - i !== 2) throw new Error('Base45 长度非法');
    d0 = B45.indexOf(s[i]); d1 = B45.indexOf(s[i + 1]);
    if (d0 < 0 || d1 < 0) throw new Error('Base45 非法字符');
    var v2 = d0 + d1 * 45;
    if (v2 < 0 || v2 > 0xff) throw new Error('Base45 组合值越界');
    out.push(v2);
  }
  return new Uint8Array(out);
}
var Z85 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&<>()[]{}@%$#';
function outZ85(b) {
  if (b.length % 4 !== 0) throw new Error('Z85 要求输入长度为 4 的倍数');
  var s = '', i;
  for (i = 0; i < b.length; i += 4) {
    var v = (b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0;
    for (var j = 4; j >= 0; j--) s += Z85[Math.floor(v / Math.pow(85, j)) % 85];
  }
  return s;
}
function inZ85(s) {
  if (s.length % 5 !== 0) throw new Error('Z85 要求字符数为 5 的倍数');
  var out = new Uint8Array(s.length / 5 * 4), o = 0, i;
  for (i = 0; i < s.length; i += 5) {
    var v = 0;
    for (var j = 0; j < 5; j++) { var d = Z85.indexOf(s[i + j]); if (d < 0) throw new Error('Z85 非法字符'); v = v * 85 + d; }
    out[o++] = (v >>> 24) & 0xff; out[o++] = (v >>> 16) & 0xff; out[o++] = (v >>> 8) & 0xff; out[o++] = v & 0xff;
  }
  return out;
}
function outUU(b) {
  var s = 'begin 644 -\n', i;
  for (i = 0; i < b.length; i += 45) {
    var n = Math.min(45, b.length - i);
    s += String.fromCharCode(32 + n);
    for (var j = 0; j < n; j += 3) {
      var c0 = b[i + j], c1 = (j + 1 < n) ? b[i + j + 1] : 0, c2 = (j + 2 < n) ? b[i + j + 2] : 0;
      s += String.fromCharCode(32 + (c0 >> 2));
      s += String.fromCharCode(32 + (((c0 & 3) << 4) | (c1 >> 4)));
      s += String.fromCharCode(32 + (((c1 & 15) << 2) | (c2 >> 6)));
      s += String.fromCharCode(32 + (c2 & 63));
    }
    s += '\n';
  }
  return s + '`\nend\n';
}
function outHexdump(b) {
  var s = '', i, j;
  for (i = 0; i < b.length; i += 16) {
    var hex = '', asc = '';
    for (j = 0; j < 16; j++) {
      if (i + j < b.length) { hex += (b[i + j] < 16 ? '0' : '') + b[i + j].toString(16) + ' '; asc += (b[i + j] >= 32 && b[i + j] < 127) ? String.fromCharCode(b[i + j]) : '.'; }
      else { hex += '   '; }
    }
    s += (i).toString(16).padStart(8, '0') + ': ' + hex + ' ' + asc + '\n';
  }
  return s;
}
function outPyLiteral(b) { return 'b"' + Array.from(b).map(function (x) { return '\\x' + (x < 16 ? '0' : '') + x.toString(16); }).join('') + '"'; }
function outGoLiteral(b) { return '[]byte{0x' + Array.from(b).map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(', 0x') + '}'; }
function outRustLiteral(b) { return '[' + Array.from(b).map(function (x) { return '0x' + (x < 16 ? '0' : '') + x.toString(16); }).join(', ') + ']'; }

if (typeof OUT_FORMATS === 'object') {
  OUT_FORMATS.base45 = { label: 'Base45（二维码）', out: outBase45, inFn: inBase45 };
  OUT_FORMATS.z85 = { label: 'Z85（ZeroMQ）', out: outZ85, inFn: inZ85 };
  OUT_FORMATS.uuencode = { label: 'UUEncode', out: outUU, inFn: null };
  OUT_FORMATS.hexdump = { label: 'Hex dump（带偏移）', out: outHexdump, inFn: null };
  OUT_FORMATS.pyliteral = { label: 'Python bytes 字面量', out: outPyLiteral, inFn: null };
  OUT_FORMATS.goliteral = { label: 'Go []byte 字面量', out: outGoLiteral, inFn: null };
  OUT_FORMATS.rustliteral = { label: 'Rust 数组字面量', out: outRustLiteral, inFn: null };
}

function outJsonArr(b) { return '[' + Array.from(b).join(', ') + ']'; }
function inJsonArr(s) {
  var a = JSON.parse(String(s || '').trim());
  if (!Array.isArray(a)) throw new Error('JSON 数组格式应为 [1, 2, 3]');
  a.forEach(function (x) { if (!(x >= 0 && x <= 255)) throw new Error('数组元素需在 0~255'); });
  return new Uint8Array(a);
}
function outMime64(b) { return bytesToBase64(b).replace(/(.{76})/g, '$1\n'); }
function inMime64(s) { return base64ToBytes(String(s || '').replace(/\s+/g, '')); }
if (typeof OUT_FORMATS === 'object') {
  OUT_FORMATS.jsonarr = { label: 'JSON 数组 [1, 2, ..]', out: outJsonArr, inFn: inJsonArr };
  OUT_FORMATS.mime64 = { label: 'Base64（MIME 76 换行）', out: outMime64, inFn: inMime64 };
}

(function refillFmtSelect() {
  if (typeof document === 'undefined' || !document.getElementById) return;
  var sel = document.getElementById('fmt');
  if (!sel || typeof OUT_FORMATS !== 'object') return;
  var cur = sel.value;
  sel.innerHTML = '';
  Object.keys(OUT_FORMATS).forEach(function (k) {
    var o = document.createElement('option');
    o.value = k; o.textContent = OUT_FORMATS[k].label;
    sel.appendChild(o);
  });
  sel.value = OUT_FORMATS[cur] ? cur : 'base64';
})();
