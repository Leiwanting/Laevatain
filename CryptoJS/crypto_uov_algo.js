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
/* UOV（Unbalanced Oil and Vinegar）界面条目：生成密钥 / 签名 / 验签。
 *
 * 算法本体在 crypto_uov.js（须先加载），本文件只做界面注册。
 *
 * 验收依据（全部由官方 C 参考实现 pqov 实跑对照，不是自洽）：
 *   KeyGen —— 5 组 KAT，pk 与 sk 的 SHA-256 逐字节一致（含 P1 / P2 / P3 / S 全段）
 *   Sign   —— 5 组签名逐字节一致（salt 由外部给定，vinegar 走同一条 SHAKE256 流）
 *   Verify —— 官方签名被接受；改消息 / 改 vinegar / 改 oil / 改 salt 全部拒绝
 *   反向验证 —— 4 处注入（P3 对角对称化、矩阵不转置、公钥误用 S、S 漏项）均被断言抓到
 *
 * ⚠ 密钥句柄的说明（必须读）：
 *   uov-Ip 的公钥 321,300 字节、私钥 278,087 字节——无法在网页输入框里传递。
 *   因此本工具的三个条目统一用【32 字节 sk_seed】作为密钥句柄：签名和验签时
 *   内部重新做一遍密钥生成还原出 pk / sk。真实部署请使用完整 pk / sk 字节串。
 */
(function () {
  'use strict';
  if (typeof reg !== 'function') return;
  var M = (typeof window !== 'undefined' ? window : global).UOV;
  if (!M) return;

  var P = M.P;
  var cleanHex = function (t) { return (t || '').replace(/\s+|0[xX]/g, ''); };
  var h2b = function (t) {
    var s = cleanHex(t);
    if (s.length % 2) throw new Error('十六进制长度必须为偶数');
    if (!/^[0-9a-fA-F]*$/.test(s)) throw new Error('含非十六进制字符');
    var out = new Uint8Array(s.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
    return out;
  };
  var b2h = function (b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
    return s.toUpperCase();
  };
  var rnd = function (n) {
    var out = new Uint8Array(n);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(out);
    else for (var i = 0; i < n; i++) out[i] = Math.floor(Math.random() * 256);
    return out;
  };
  var toBytes = function (b) {
    if (b instanceof Uint8Array) return b;
    if (typeof b === 'string') {
      var s = b.replace(/^0[xX]/, '').replace(/\s+/g, '');
      if (/^[0-9a-fA-F]*$/.test(s) && s.length % 2 === 0 && s.length >= 2) {
        try { return h2b(s); } catch (e) { /* 当文本处理 */ }
      }
      var arr = [];
      for (var i = 0; i < b.length; i++) { var c = b.charCodeAt(i); if (c < 0x80) arr.push(c); else if (c < 0x800) { arr.push(0xc0 | (c >> 6), 0x80 | (c & 63)); } else { arr.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); } }
      return new Uint8Array(arr);
    }
    return new Uint8Array(0);
  };
  var sha256hex = function (b) {
    if (typeof require === 'function') {
      try { return require('crypto').createHash('sha256').update(Buffer.from(b)).digest('hex').toUpperCase(); } catch (e) { /* 浏览器 */ }
    }
    return null;
  };

  /* ---------------- 生成密钥 ---------------- */
  reg({
    id: 'uov-keygen',
    name: 'UOV 密钥生成（多变量二次型签名）',
    group: '后量子',
    key: true,
    keyOptional: true,
    keyLabel: '可选：sk_seed（32 字节 Hex，留空随机；复现官方 dump 时用）',
    info: '生成 UOV 参数集 uov-Ip 的密钥对：GF(256) 上 n = 119 = v(74) + o(45)，公钥 321,300 字节、私钥 278,087 字节。流程：sk_seed 经 SHAKE256 展开出 pk_seed 与线性变换 O，pk_seed 用 AES128-CTR 生成 P1（vinegar-vinegar）与 P2（vinegar-oil），再由 O 算出 P3（oil-oil）与私钥的 S。已与官方 C 参考实现 pqov 的 5 组 KAT 逐字节一致。⚠ 公钥体积过大无法在网页内传递，本条目以 32 字节 sk_seed 作为密钥句柄，输出 pk / sk 的 SHA-256 供核对。',
    enc: function (b, k) {
      var seed;
      if (k && String(k).trim()) {
        seed = h2b(String(k).trim());
        if (seed.length !== P.SKSEED) throw new Error('sk_seed 必须 ' + P.SKSEED + ' 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      } else {
        seed = rnd(P.SKSEED);
      }
      var t0 = Date.now();
      var r = M.keygen(seed);
      var ms = Date.now() - t0;
      var sp = sha256hex(r.pk), ss = sha256hex(r.sk);
      return {
        text: 'UOV（uov-Ip）密钥对\n' +
          'sk_seed  = ' + b2h(seed) + '\n' +
          'pk_seed  = ' + b2h(r.pkSeed) + '\n' +
          '公钥长度 = ' + r.pk.length + ' 字节\n' +
          '私钥长度 = ' + r.sk.length + ' 字节\n' +
          '签名长度 = ' + P.SIG + ' 字节\n' +
          '耗时     = ' + ms + ' ms\n' +
          (sp ? '公钥 SHA-256 = ' + sp + '\n' : '') +
          (ss ? '私钥 SHA-256 = ' + ss + '\n' : '') +
          '\n⚠ 公钥 321,300 字节、私钥 278,087 字节，无法在输入框间传递；\n' +
          '签名与验签条目请以本条输出的 sk_seed 作为密钥句柄，内部会重新生成。'
      };
    }
  });

  /* ---------------- 签名 ---------------- */
  reg({
    id: 'uov-sign',
    name: 'UOV 签名（多变量二次型签名）',
    group: '后量子',
    key: true,
    keyLabel: 'sk_seed（32 字节 Hex，来自「UOV 密钥生成」）',
    param: true,
    paramOptional: true,
    paramLabel: '可选：salt（16 字节 Hex，留空随机；复现官方 dump 时用）',
    info: '对消息做 UOV 签名，输出 135 字节 = w(119) ‖ salt(16)。流程：随机 16 字节 salt → y = SHAKE256(消息‖salt) → 逐次取 vinegar = SHAKE256(消息‖salt‖sk_seed‖ctr)（ctr = 0…255）→ 由私钥的 S 构造 oil 上的 45×45 线性系统 → GF(256) 高斯消元 + 回代求出 oil 值 → 经线性变换 O 得到 w。系统奇异则换下一个 ctr（最多 256 次）。已与官方 C 参考实现 pqov 的 5 组 KAT 逐字节一致。',
    enc: function (b, k, p) {
      var seed = h2b(String(k || '').trim());
      if (seed.length !== P.SKSEED) throw new Error('sk_seed 必须 ' + P.SKSEED + ' 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      var salt;
      if (p && String(p).trim()) {
        salt = h2b(String(p).trim());
        if (salt.length !== P.SALT) throw new Error('salt 必须 ' + P.SALT + ' 字节（32 个十六进制字符），当前 ' + salt.length + ' 字节');
      } else {
        salt = rnd(P.SALT);
      }
      var msg = toBytes(b);
      var r0 = M.keygen(seed);
      var t0 = Date.now();
      var r = M.sign(r0.sk, msg, salt);
      var ms = Date.now() - t0;
      return {
        text: 'UOV（uov-Ip）签名\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          'salt     = ' + b2h(salt) + '\n' +
          'vinegar 尝试次数 = ' + r.tries + '（ctr = ' + r.ctr + '）\n' +
          '耗时     = ' + ms + ' ms（含由 sk_seed 重新生成密钥）\n' +
          '签名长度 = ' + r.sig.length + ' 字节\n\n' +
          '签名（Hex）=\n' + b2h(r.sig)
      };
    }
  });

  /* ---------------- 验签 ---------------- */
  reg({
    id: 'uov-verify',
    name: 'UOV 验签（多变量二次型签名）',
    group: '后量子',
    key: true,
    keyLabel: 'sk_seed（32 字节 Hex，来自「UOV 密钥生成」）',
    param: true,
    paramLabel: '签名（135 字节 Hex）',
    info: '验证 UOV 签名。流程：取签名前 119 字节作为 w、后 16 字节作为 salt → 用公钥的 7140 个上三角项求值二次型 P(w)（GF(256)，纯二次无常数项与一次项）→ 与 SHAKE256(消息‖salt) 的前 45 字节逐字节比较。已过官方 C 参考实现 pqov 的 5 组 KAT，并验证改消息 / 改 vinegar / 改 oil / 改 salt 四种篡改全部被拒绝。',
    enc: function (b, k, p) {
      var seed = h2b(String(k || '').trim());
      if (seed.length !== P.SKSEED) throw new Error('sk_seed 必须 ' + P.SKSEED + ' 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      var sig = h2b(String(p || '').trim());
      if (sig.length !== P.SIG) throw new Error('签名必须 ' + P.SIG + ' 字节（270 个十六进制字符），当前 ' + sig.length + ' 字节');
      var msg = toBytes(b);
      var r0 = M.keygen(seed);
      var t0 = Date.now();
      var ok = M.verify(r0.pk, msg, sig);
      var ms = Date.now() - t0;
      return {
        text: (ok ? '✓ 签名有效' : '✗ 签名无效') + '\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          '签名长度 = ' + sig.length + ' 字节\n' +
          'salt     = ' + b2h(sig.subarray(P.N, P.N + P.SALT)) + '\n' +
          '耗时     = ' + ms + ' ms（含由 sk_seed 重新生成公钥）'
      };
    }
  });
})();
