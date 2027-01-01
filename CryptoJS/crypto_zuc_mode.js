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

function zucModeParse(p, defaultBits) {
  var d = { count: 0, bearer: 0, dir: 0, len: defaultBits };
  var parts = String(p == null ? '' : p).split(',');
  for (var i = 0; i < parts.length; i++) parts[i] = parts[i].trim();
  function hx(name, v, max) {
    if (!/^[0-9a-fA-F]+$/.test(v)) throw new Error('ZUC 参数 ' + name + ' 需十六进制整数，收到 "' + v + '"');
    var n = parseInt(v, 16);
    if (!isFinite(n) || (max !== undefined && n > max))
      throw new Error('ZUC 参数 ' + name + ' 超出范围：' + v);
    return n;
  }
  if (parts[0]) d.count = hx('COUNT', parts[0], 0xffffffff) >>> 0;
  if (parts[1]) d.bearer = hx('BEARER', parts[1], 0x1f) & 0x1f;
  if (parts[2]) d.dir = hx('DIRECTION', parts[2], 1) & 1;
  if (parts[3]) d.len = hx('LENGTH', parts[3]);
  if (!(d.len >= 0)) d.len = defaultBits;
  return d;
}

function eea3IV(count, bearer, dir) {
  var v = new Uint8Array(16);
  v[0] = (count >>> 24) & 0xff; v[1] = (count >>> 16) & 0xff;
  v[2] = (count >>> 8) & 0xff;  v[3] = count & 0xff;
  v[4] = ((bearer & 0x1f) << 3) | ((dir & 1) << 2);
  for (var i = 8; i < 16; i++) v[i] = v[i - 8];
  return v;
}
function eia3IV(count, bearer, dir) {
  var v = new Uint8Array(16), d7 = (dir & 1) << 7;
  v[0] = (count >>> 24) & 0xff; v[1] = (count >>> 16) & 0xff;
  v[2] = (count >>> 8) & 0xff;  v[3] = count & 0xff;
  v[4] = (bearer & 0x1f) << 3;
  v[8] = v[0] ^ d7; v[9] = v[1]; v[10] = v[2]; v[11] = v[3];
  v[12] = v[4]; v[13] = v[5]; v[14] = v[6] ^ d7; v[15] = v[7];
  return v;
}

function zucEEA3IV(data, key, iv, lenBits) {
  var L = Math.ceil(lenBits / 32);
  var ks = zucKeystream(key, iv, L);
  var nb = Math.ceil(lenBits / 8);
  var out = new Uint8Array(data.length), i;
  for (i = 0; i < data.length; i++) out[i] = (i < nb) ? (data[i] ^ ks[i]) : data[i];
  if (lenBits % 8) {
    var m = (0xFF << (8 - (lenBits % 8))) & 0xFF;
    out[nb - 1] = (data[nb - 1] & ~m & 0xFF) | ((data[nb - 1] ^ ks[nb - 1]) & m);
  }
  return out;
}

function zucEIA3IV(data, key, iv, lenBits) {
  var L = Math.ceil(lenBits / 32) + 2;
  var ks = zucKeystream(key, iv, L);
  var bits = new Uint8Array(L * 32), bi = 0, i, j;
  for (i = 0; i < ks.length; i++)
    for (j = 7; j >= 0; j--) bits[bi++] = (ks[i] >> j) & 1;
  function K(idx) {
    var v = 0;
    for (var t = 0; t < 32; t++) v = ((v << 1) | bits[idx + t]) >>> 0;
    return v >>> 0;
  }
  var mb = new Uint8Array(data.length * 8), mi = 0;
  for (i = 0; i < data.length; i++)
    for (j = 7; j >= 0; j--) mb[mi++] = (data[i] >> j) & 1;
  var T = 0;
  for (i = 0; i < lenBits; i++) if (mb[i]) T = (T ^ K(i)) >>> 0;
  T = (T ^ K(lenBits)) >>> 0;
  var mac = (T ^ K(32 * (L - 1))) >>> 0;
  return new Uint8Array([(mac >>> 24) & 0xff, (mac >>> 16) & 0xff, (mac >>> 8) & 0xff, mac & 0xff]);
}

function zucEEA3(data, key, count, bearer, dir, lenBits) {
  return zucEEA3IV(data, key, eea3IV(count, bearer, dir), lenBits);
}
function zucEIA3(data, key, count, bearer, dir, lenBits) {
  return zucEIA3IV(data, key, eia3IV(count, bearer, dir), lenBits);
}

function zucModeIV(ivHex) {
  var t = String(ivHex == null ? '' : ivHex).replace(/[\s,:_-]/g, '');
  if (!t) return null;
  if (!/^[0-9a-fA-F]{32}$/.test(t)) throw new Error('ZUC 的 IV 必须是 16 字节（32 位 Hex），当前 ' + t.length + ' 位');
  return hexToBytes(t);
}

function zucModeKey(k) {
  var key = hexToBytes(k);
  if (key.length !== 16) throw new Error('ZUC 密钥需 16 字节（32 位 Hex），当前 ' + key.length + ' 字节');
  return key;
}

reg({
  id: 'zuc-eea3', name: 'ZUC-128-EEA3（LTE 机密性算法）', group: '对称加密',
  key: true, param: true, paramOptional: true,
  keyLabel: '密钥 CK（Hex，16 字节）',
  paramLabel: 'COUNT,BEARER,DIRECTION[,LENGTH]（Hex）；留空则均为 0，LENGTH 取输入字节数×8',
  ivNeed: true, ivOptional: true, ivLabel: 'IV（16 字节 Hex，32 位）；填了就直接用它，留空则由下面的 COUNT/BEARER/DIRECTION 构造',
  info: 'ZUC-128-EEA3（GM/T 0001.2-2012，等同 3GPP 128-EEA3）：用 CK 与 COUNT/BEARER/DIRECTION 构造 IV 驱动 ZUC 密钥流，明文按位异或。流密码，加解密同一操作。已用标准附录 A 第 1 组（LENGTH=0xc1）逐位验证：192 位密钥流与官方 IBS⊕OBS 完全一致。',
  enc: function (b, k, p, fmt, k2, ivHex) {
    var d = zucModeParse(p, b.length * 8);
    var iv = zucModeIV(ivHex) || eea3IV(d.count, d.bearer, d.dir);
    return bytesOut(zucEEA3IV(b, zucModeKey(k), iv, d.len), fmt);
  },
  dec: function (b, k, p, fmt, k2, ivHex) {
    

    var bb = (b instanceof Uint8Array || ArrayBuffer.isView(b)) ? new Uint8Array(b) : bytesIn(String(b), fmt || 'hex');
    var d = zucModeParse(p, bb.length * 8);
    var iv = zucModeIV(ivHex) || eea3IV(d.count, d.bearer, d.dir);
    return zucEEA3IV(bb, zucModeKey(k), iv, d.len);
  }
});

reg({
  id: 'zuc-eia3', name: 'ZUC-128-EIA3（LTE 完整性算法）', group: '单向哈希',
  key: true, param: true, paramOptional: true,
  keyLabel: '完整性密钥 IK（Hex，16 字节）',
  paramLabel: 'COUNT,BEARER,DIRECTION[,LENGTH]（Hex）；留空则均为 0，LENGTH 取输入字节数×8',
  ivNeed: true, ivOptional: true, ivLabel: 'IV（16 字节 Hex，32 位）；填了就直接用它，留空则由下面的 COUNT/BEARER/DIRECTION 构造',
  info: 'ZUC-128-EIA3（GM/T 0001.3-2012，等同 3GPP 128-EIA3）：带密钥的消息认证码，输出 32 位 MAC-I。按消息比特逐位累加滑动窗口密钥字 k_i，可与 EEA3 配套做完整性校验。已用标准附录 A 第 1 组（IK=COUNT=0、LENGTH=1）验证：MAC=c8a9595e 与官方一致。',
  enc: function (b, k, p, fmt, k2, ivHex) {
    var d = zucModeParse(p, b.length * 8);
    var iv = zucModeIV(ivHex) || eia3IV(d.count, d.bearer, d.dir);
    return bytesOut(zucEIA3IV(b, zucModeKey(k), iv, d.len), fmt);
  },
  dec: function (b, k, p, fmt, k2, ivHex) {
    var bb = (b instanceof Uint8Array || ArrayBuffer.isView(b)) ? new Uint8Array(b) : bytesIn(String(b), fmt || 'hex');
    var d = zucModeParse(p, bb.length * 8);
    var iv = zucModeIV(ivHex) || eia3IV(d.count, d.bearer, d.dir);
    return bytesOut(zucEIA3IV(bb, zucModeKey(k), iv, d.len), fmt);
  }
});
