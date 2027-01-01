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

function ff3RevBytes(b) { var o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b[b.length - 1 - i]; return o; }
function ff3RevArr(a) { return a.slice().reverse(); }

function ff3Tweak56to64(t) {
  var o = new Uint8Array(8);
  o[0] = t[0]; o[1] = t[1]; o[2] = t[2];
  o[3] = t[3] & 0xF0;
  o[4] = t[4]; o[5] = t[5]; o[6] = t[6];
  o[7] = (t[3] & 0x0F) << 4;
  return o;
}
function ff3Core(keyBytes, tweakBytes, digits, radix, encrypt) {
  var n = digits.length;
  if (tweakBytes.length === 7) tweakBytes = ff3Tweak56to64(tweakBytes);   
  if (tweakBytes.length !== 8) throw new Error('FF3 的 tweak 必须为 8 字节（64 位），FF3-1 为 7 字节（56 位）');
  if (n < 2 || n > 56) throw new Error('FF3 明文长度需在 2 ~ 56 之间');
  if (radix < 2 || radix > 65536) throw new Error('radix 需在 2 ~ 65536 之间');
  
  var aesFn = ff1AesEcbFn(ff3RevBytes(keyBytes));
  var u = Math.ceil(n / 2), v = n - u;
  var A = digits.slice(0, u), B = digits.slice(u);
  var TL = tweakBytes.subarray(0, 4), TR = tweakBytes.subarray(4, 8);
  var r = BigInt(radix), i, j;
  for (i = 0; i < 8; i++) {
    var rd = encrypt ? i : 7 - i;
    var m = (rd % 2 === 0) ? u : v;
    var W = (rd % 2 === 0) ? TR : TL;
    

    var src = encrypt ? B : A;
    var P = new Uint8Array(16);
    for (j = 0; j < 4; j++) P[j] = W[j] ^ (j === 3 ? rd : 0);   
    var bb = ff1B(ff1NumRadix(ff3RevArr(src), radix), 12);
    for (j = 0; j < 12; j++) P[4 + j] = bb[j];
    var S = ff3RevBytes(aesFn.enc(ff3RevBytes(P)));
    var y = ff1Num(S);
    var mod = r ** BigInt(m);
    var base = encrypt ? A : B;
    var c = encrypt ? ((ff1NumRadix(ff3RevArr(base), radix) + y) % mod)
                    : ((ff1NumRadix(ff3RevArr(base), radix) - y) % mod);
    if (c < 0n) c += mod;
    var C = ff3RevArr(ff1StrRadix(m, c, radix));
    if (encrypt) { A = B; B = C; } else { A = C; B = src; }
  }
  return A.concat(B);
}

reg({ id: 'ff3', name: 'FF3 格式保留加密', group: '对称加密', key: true,
  keyLabel: 'AES 密钥（Hex，16/24/32 字节）',
  paramLabel: '参数：radix,tweak(8字节Hex)  例：10,D8E7920AFA330A73',
  param: true, paramOptional: true,
  info: 'FF3（NIST SP 800-38G）：16 位卡号加密后仍是 16 位数字。⚠ 原始 FF3 已被 NIST 于 2025 年移除（tweak 调度攻击），遗留数据解密可用，新系统请用 FF1。',
  enc: function (b, k, p, fmt) { return ff3Entry(b, k, p, true); },
  dec: function (b, k, p, fmt) { return ff3Entry(b, k, p, false); } });
function ff3Entry(b, k, p, encrypt, wantTweakLen) {
  var parts = String(p || '10,').split(',');
  var alpha = (parts[2] || '').trim();
  var radix;
  if (alpha) radix = alpha.length;
  else {
    var rs = (parts[0] || '').trim() || '10';
    if (!/^[0-9]+$/.test(rs)) throw new Error('FF3 参数 radix 需十进制整数，收到 "' + rs + '"');
    radix = parseInt(rs, 10);
  }
  if (!(radix >= 2 && radix <= 65536)) throw new Error('radix 需在 2 ~ 65536 之间，当前 ' + radix);
  var twStr = (parts[1] || '').trim();
  var wl = wantTweakLen || 8;
  var tw = twStr ? strictBytesIn(twStr, 'hex', 'tweak ') : new Uint8Array(wl);
  if (twStr && tw.length !== wl)
    throw new Error('tweak 需 ' + wl + ' 字节（' + (wl * 2) + ' 位 Hex），当前给了 ' + tw.length + ' 字节');
  var key = hexToBytes(k);
  

  var s = (typeof b === 'string') ? b.trim()
        : ((b instanceof Uint8Array || ArrayBuffer.isView(b)) ? bytesToStr(b).trim() : String(b || '').trim());
  

  var digits = [], i, c, idx;
  for (i = 0; i < s.length; i++) {
    if (alpha) {
      idx = alpha.indexOf(s[i]);
      if (idx < 0) throw new Error('字符 "' + s[i] + '" 不在字符集内');
    } else {
      c = s.charCodeAt(i);
      if (c >= 48 && c <= 57) idx = c - 48;
      else if (c >= 97 && c <= 122) idx = c - 87;
      else if (c >= 65 && c <= 90) idx = c - 65;
      else throw new Error('FF3 输入只能包含 0-9 / a-z / A-Z（可在参数第三段自定义字符集）');
    }
    if (idx >= radix) throw new Error('字符 "' + s[i] + '" 超出 radix=' + radix);
    digits.push(idx);
  }
  var out = ff3Core(key, tw, digits, radix, encrypt);
  return out.map(function (d) { return alpha ? alpha[d] : (d < 10 ? String.fromCharCode(48 + d) : String.fromCharCode(87 + d)); }).join('');
}
if (typeof SEC_RULES === 'object') SEC_RULES.ff3 = { level: 'danger', msg: 'FF3 已被 NIST 于 2025 年从 SP 800-38G 移除（tweak 调度攻击）。仅建议用于解密遗留数据，新系统请用 FF1。' };

reg({ id: 'ff3-1', name: 'FF3-1 格式保留加密', group: '对称加密', key: true,
  keyLabel: 'AES 密钥（Hex，16/24/32 字节）',
  paramLabel: '参数：radix,tweak(7字节Hex)[,字符集]  例：10,CBD09280979564 或 64,5F9140601D224B,0123456789A…+/',
  param: true, paramOptional: true,
  info: 'FF3-1（NIST SP 800-38G Rev.1）：FF3 的修订版，把 tweak 从 64 位缩到 56 位以修复小域攻击。加密后保持原长度与原字符集（如卡号仍是卡号）。已通过 ACVP 官方 18 条向量（radix 10/26/64 × AES-128/192/256）。参数第三段可自定义字符集（如 radix 64 的 0-9A-Za-z+/），给了字符集则 radix 自动取其长度。',
  enc: function (b, k, p, fmt) { return ff3Entry(b, k, p, true, 7); },
  dec: function (b, k, p, fmt) { return ff3Entry(b, k, p, false, 7); } });
if (typeof SEC_RULES === 'object') SEC_RULES['ff3-1'] = { level: 'warn', msg: 'FF3-1 相较 FF3 已修补小域攻击，但 NIST 仍推荐新系统优先用 FF1。tweak 必须 7 字节（56 位）。' };

reg({ id: 'ed448', name: 'Ed448 签名', group: '椭圆曲线与高级代数', keyLen: 57,
  key: true, keyOptional: true, param: true, paramOptional: true,
  keyLabel: '私钥 57 字节（Hex）', paramLabel: '验签：「签名Hex,公钥Hex」（公钥可省略，省略则用私钥推导）',
  info: 'Ed448（RFC 8032）：448 位 Edwards 曲线，SHAKE256 哈希。私钥/公钥 57 字节，签名 114 字节。用法：密钥栏留空点【加密】生成密钥对；签名时输入区放消息、密钥栏放私钥；验签时输入区放消息、参数栏放「签名Hex,公钥Hex」。',
  enc: function (b, k, p, fmt) {
    var s = String(k || '').trim();
    if (!s) {
      

      var sk = crypto.getRandomValues(new Uint8Array(57));
      return '私钥（Hex，57 字节）：' + bytesToHex(sk) +
        '\n公钥（Hex，57 字节）：' + bytesToHex(ed448PublicFromPriv(sk)) +
        '\n（签名时把私钥填密钥栏；验签时把公钥填参数栏）';
    }
    var sk = hexToBytes(s);
    if (sk.length !== 57) throw new Error('Ed448 私钥必须为 57 字节（114 位 Hex）');
    return bytesOut(ed448Sign(b, sk), fmt);
  },
  

  dec: function (b, k, p, fmt) {
    var ps = String(p || '').trim();
    var parts = ps.split(',');
    var sigHex = (parts[0] || '').trim();
    var pubHex = (parts[1] || '').trim();
    var sig = hexToBytes(sigHex);
    if (sig.length !== 114) throw new Error('参数栏需填「签名Hex,公钥Hex」：签名 114 字节（228 位 Hex），公钥可省略（省略则用密钥栏私钥推导）');
    var pub = pubHex ? hexToBytes(pubHex) : ed448PublicFromPriv(hexToBytes(String(k || '').trim()));
    if (pub.length !== 57) throw new Error('公钥必须为 57 字节（114 位 Hex）');
    return ed448Verify(b, sig, pub) ? '验签通过（Ed448 / RFC 8032）' : '验签失败（消息或签名不匹配）';
  } });
