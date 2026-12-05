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
/* CROSS 界面条目：生成密钥 / 签名 / 验签。
 *
 * 算法本体在 crypto_cross.js（须先加载），本文件只做界面注册。
 *
 * 验收依据（全部由官方参考实现实跑对照，不是自洽）：
 *   KeyGen —— 5 组 KAT，pk 逐字节一致（sk 就是 32 字节 seed，pk 完全由它决定）
 *   Sign   —— 5 组签名逐字节一致（随机流与官方同源同序的 splitmix64）
 *   Verify —— 官方签名被接受；改消息 / 改签名体 / 改 salt / 改 pk / 改 digest_cmt
 *             / 改 seed path 全部拒绝
 *   反向验证 —— 注入 3 处缺陷（限制子群表、拆开共享 SHAKE 流、验签端表）均被抓到
 */
(function () {
  'use strict';
  if (typeof reg !== 'function') return;
  var M = (typeof window !== 'undefined' ? window : global).CROSS;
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
      for (var i = 0; i < b.length; i++) {
        var c = b.charCodeAt(i);
        if (c < 0x80) arr.push(c);
        else if (c < 0x800) { arr.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
        else { arr.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
      }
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
    id: 'cross-keygen',
    name: 'CROSS 密钥生成（码基签名）',
    group: '后量子',
    key: true,
    keyOptional: true,
    keyLabel: '可选：seed_sk（32 字节 Hex，留空随机；复现官方 KAT 时用）',
    info: '生成 CROSS 参数集 R-SDP1-fast 的密钥对：GF(127) 上 N = 127、K = 76，限制子群阶 Z = 7（生成元 g = 2），承诺轮数 T = 157、公开 W = 82。私钥就是 32 字节 seed_sk；公钥 77 字节 = seed_pk(32) ‖ 稠密打包伴随式(45)。流程：seed_sk 经 SHAKE128 展开出 seed_e 与 seed_pk → seed_pk 生成校验矩阵的非系统部分 V（76×51）→ seed_e 生成受限错误向量 e（127 个 0…6）→ 伴随式 s = e·H 规范化后按 7 位稠密打包。已与官方参考实现（CROSS v2.2）用确定性随机源实跑的 5 组 KAT 逐字节一致。',
    enc: function (b, k) {
      var seed;
      if (k && String(k).trim()) {
        seed = h2b(String(k).trim());
        if (seed.length !== P.SK) throw new Error('seed_sk 必须 ' + P.SK + ' 字节（64 个十六进制字符），当前 ' + seed.length + ' 字节');
      } else {
        seed = rnd(P.SK);
      }
      var t0 = Date.now();
      var r = M.keygen(seed);
      var ms = Date.now() - t0;
      var sp = sha256hex(r.pk);
      return {
        text: 'CROSS（R-SDP1-fast）密钥对\n' +
          '私钥 seed_sk（32 字节）= ' + b2h(r.sk) + '\n' +
          '公钥 pk（77 字节）     = ' + b2h(r.pk) + '\n' +
          '  ├ seed_pk（32 字节）= ' + b2h(r.pk.subarray(0, 32)) + '\n' +
          '  └ 伴随式（45 字节） = ' + b2h(r.pk.subarray(32, 77)) + '\n' +
          '签名长度 = ' + P.SIG + ' 字节\n' +
          '耗时     = ' + ms + ' ms\n' +
          (sp ? '公钥 SHA-256 = ' + sp + '\n' : '') +
          '\n验签条目请把上面 77 字节公钥整串填入密钥框。'
      };
    }
  });

  /* ---------------- 签名 ---------------- */
  reg({
    id: 'cross-sign',
    name: 'CROSS 签名（码基签名）',
    group: '后量子',
    key: true,
    keyLabel: 'seed_sk（32 字节 Hex，来自「CROSS 密钥生成」）',
    info: '对消息做 CROSS 签名，输出 18432 字节。流程：随机 root_seed(16) 与 salt(32) → 种子树展开出 T = 157 个轮种子 → 每轮由轮种子生成受限向量 e′ 与 u′，算出 v = e − e′、u = v·u′、伴随式 s′ = u·H，承诺 cmt_0 = H(s′‖v‖salt)、cmt_1 = H(轮种子‖salt) → 默克尔树根与 cmt_1 汇总成 digest_cmt → 由消息与 salt 提取挑战 chall_1（GF(127) 非零元）→ 响应 y = u′ + chall_1·e′ → chall_2 为重量 82/157 的固定重量串 → 公开 chall_2 = 0 的 75 轮响应（y 与 v），其余 82 轮由种子树路径与默克尔证明恢复。已与官方参考实现实跑的 5 组 KAT 逐字节一致。',
    enc: function (b, k) {
      var sk = h2b(String(k || '').trim());
      if (sk.length !== P.SK) throw new Error('seed_sk 必须 ' + P.SK + ' 字节（64 个十六进制字符），当前 ' + sk.length + ' 字节');
      var msg = toBytes(b);
      var t0 = Date.now();
      var r = M.sign(sk, msg, rnd);
      var ms = Date.now() - t0;
      var sh = sha256hex(r.sig);
      return {
        text: 'CROSS 签名（R-SDP1-fast）\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          '签名长度 = ' + r.sig.length + ' 字节（36864 个十六进制字符，较长）\n' +
          'salt     = ' + b2h(r.salt) + '\n' +
          '公开响应 = ' + r.published + ' 轮（T-W = 75）\n' +
          '耗时     = ' + ms + ' ms\n' +
          (sh ? '签名 SHA-256 = ' + sh + '\n' : '') +
          '\n签名（Hex）=\n' + b2h(r.sig)
      };
    }
  });

  /* ---------------- 验签 ---------------- */
  reg({
    id: 'cross-verify',
    name: 'CROSS 验签（码基签名）',
    group: '后量子',
    key: true,
    keyLabel: '公钥 pk（77 字节 Hex，来自「CROSS 密钥生成」）',
    param: true,
    paramLabel: '签名（18432 字节 Hex）',
    info: '验证 CROSS 签名。流程：由消息、digest_cmt 与 salt 重算 chall_1，由 digest_chall_2 还原固定重量挑战 chall_2 → 用签名里的种子树路径重建 157 个轮种子 → chall_2 = 1 的 82 轮用轮种子重算承诺，chall_2 = 0 的 75 轮用响应中的 y 与 v 重算伴随式 s′ = (v·y)·H − chall_1·s → 重算默克尔根并与 digest_cmt 比对，同时校验 y 的打包与重算出的 digest_chall_2。已过官方 5 组 KAT，并验证改消息 / 改签名体 / 改 salt / 改 pk / 改 digest_cmt / 改 seed path 六种篡改全部被拒绝。',
    enc: function (b, k, p) {
      var pk = h2b(String(k || '').trim());
      if (pk.length !== P.PK) throw new Error('公钥必须 ' + P.PK + ' 字节（154 个十六进制字符），当前 ' + pk.length + ' 字节');
      var sig = h2b(String(p || '').trim());
      if (sig.length !== P.SIG) throw new Error('签名必须 ' + P.SIG + ' 字节（36864 个十六进制字符），当前 ' + sig.length + ' 字节');
      var msg = toBytes(b);
      var t0 = Date.now();
      var ok = M.verify(pk, msg, sig);
      var ms = Date.now() - t0;
      return {
        text: (ok ? '✓ 签名有效' : '✗ 签名无效') + '\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          '签名长度 = ' + sig.length + ' 字节\n' +
          'salt     = ' + b2h(sig.subarray(0, P.SALT)) + '\n' +
          '耗时     = ' + ms + ' ms'
      };
    }
  });
})();
