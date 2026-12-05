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
/* MQOM（MQOM3-L1-gf16-fast-ct）界面条目：生成密钥 / 签名 / 验签。
 *
 * 算法本体在 crypto_mqom.js（须先加载），本文件只做界面注册。
 *
 * 验收依据（全部由官方 C 参考实现实跑对照，不是自洽）：
 *   KeyGen        —— 100/100 组 NIST KAT，pk / sk 逐字节一致
 *   ConvertToLine —— x0 / u0 / u1 / pdelta，3 组 × 17 轮
 *   com1（签名侧）—— 3 组 × 17 轮
 *   ComputePAlpha —— alpha0 / alpha1，3 组 × 17 轮
 *   GGM 全树      —— 16/16（反向喂给官方 dump_leaves 复现）
 *   端到端        —— 3 组签出的签名被 verify 接受，且全部中间值与官方一致
 */
(function () {
  'use strict';
  if (typeof reg !== 'function') return;
  var M = (typeof window !== 'undefined' ? window : global).MQOM;
  if (!M) return;

  var P = M.P;
  var cleanHex = function (t) { return (t || '').replace(/\s+|0[xX]/g, ''); };
  function h2b(t) {
    var s = cleanHex(t);
    if (s.length % 2) throw new Error('十六进制长度必须为偶数（当前 ' + s.length + '）');
    if (/[^0-9a-fA-F]/.test(s)) throw new Error('含非十六进制字符');
    var out = new Uint8Array(s.length / 2);
    for (var i = 0; i < out.length; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
    return out;
  }
  function b2h(b) {
    var s = '';
    for (var i = 0; i < b.length; i++) s += ('0' + b[i].toString(16)).slice(-2);
    return s;
  }
  function toBytes(b) {
    if (typeof b === 'string') {
      if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(b);
      var o = new Uint8Array(b.length);
      for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i) & 0xff;
      return o;
    }
    return new Uint8Array(b || []);
  }
  function rnd(n) {
    var o = new Uint8Array(n);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(o);
    else for (var i = 0; i < n; i++) o[i] = Math.floor(Math.random() * 256);
    return o;
  }

  /* ---------------- 生成密钥 ---------------- */
  reg({
    id: 'mqom-keygen',
    name: 'MQOM 生成密钥（多变量签名）',
    group: '后量子',
    key: false,
    param: true, paramOptional: true,
    paramLabel: '可选：种子（Hex，64 字节 = seed_x 32 ‖ mseed_eq 32；留空随机）',
    info: 'MQOM3-L1-gf16-fast-ct 的密钥生成：seed_x（32 字节）直接就是 x 的 packed 序列化（v3 起 XOF_0 被移除），提升到 GF(256) 后代入 mseed_eq 展开出的 32 个下三角 MQ 方程，得到 y = xᵀA_hat x ⊕ xᵀb_hat。pk = mseed_eq‖y（64 字节），sk = pk‖seed_x（96 字节）。已用官方 C 实现在 100/100 组 NIST KAT 上逐字节对照。',
    enc: function (b, k, p) {
      var seed;
      if (p && String(p).trim()) {
        seed = h2b(p);
        if (seed.length !== 64) throw new Error('种子必须 64 字节（128 个十六进制字符），当前 ' + seed.length + ' 字节');
      } else {
        seed = rnd(64);
      }
      var r = M.keygen(seed.subarray(0, 32), seed.subarray(32, 64));
      return {
        text: 'MQOM3-L1-gf16-fast-ct（τ=17，N=256，GF(16)/GF(256)）\n' +
          'seed_x   = ' + b2h(seed.subarray(0, 32)) + '\n' +
          'mseed_eq = ' + b2h(seed.subarray(32, 64)) + '\n' +
          '公钥 PK（' + r.pk.length + ' 字节）=\n' + b2h(r.pk) + '\n\n' +
          '私钥 SK（' + r.sk.length + ' 字节）=\n' + b2h(r.sk)
      };
    }
  });

  /* ---------------- 签名 ---------------- */
  reg({
    id: 'mqom-sign',
    name: 'MQOM 签名（多变量签名）',
    group: '后量子',
    key: true,
    keyLabel: '私钥 SK（Hex，96 字节）',
    param: true, paramOptional: true,
    paramLabel: '可选：salt(16B),mseed(16B) 十六进制，逗号分隔（留空随机；复现官方 dump 时用）',
    info: 'MQOM 签名，输出 3316 字节 = sig_id(32)‖salt(16)‖nonce(4)‖opening(17×192)。流程：GGM 全树展开 17 轮各 256 个叶子 → BLC.ConvertToLine 得到 x0/u0/u1/partial_delta_x → com1 = Hash_7 → ComputePAlpha 得到 α0/α1 → com2 / presig_id / sig_id → grinding 搜 nonce（W=9，平均约 256 次）→ BLC_Open 开链。全部模块已用官方 C 实现逐字节对照（3 组 × 17 轮）。⚠ 单线程纯 JS，17 轮全树展开 + grinding，大约需要数秒。',
    enc: function (b, k, p) {
      var sk = h2b(k);
      if (sk.length !== P.SK_SIZE) throw new Error('私钥必须 96 字节（192 个十六进制字符），当前 ' + sk.length + ' 字节');
      var salt, mseed;
      if (p && String(p).trim()) {
        var parts = String(p).trim().split(',');
        if (parts.length !== 2) throw new Error('参数格式应为：salt,mseed   两个各 16 字节的十六进制串');
        salt = h2b(parts[0]); mseed = h2b(parts[1]);
        if (salt.length !== 16) throw new Error('salt 必须 16 字节');
        if (mseed.length !== 16) throw new Error('mseed 必须 16 字节');
      } else {
        salt = rnd(16); mseed = rnd(16);
      }
      var msg = toBytes(b);
      var t0 = Date.now();
      var r = M.sign(sk, msg, salt, mseed);
      var ms = Date.now() - t0;
      return {
        text: 'MQOM3-L1-gf16-fast-ct 签名\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          'salt     = ' + b2h(salt) + '\n' +
          'mseed    = ' + b2h(mseed) + '\n' +
          'nonce    = ' + b2h(r.nonce) + '（grinding 第 ' + r.tries + ' 次命中）\n' +
          'i*       = ' + r.iStar.join(',') + '\n' +
          'com2     = ' + b2h(r.com2) + '\n' +
          'presig_id= ' + b2h(r.presigId) + '\n' +
          '耗时     = ' + ms + ' ms\n' +
          '签名长度 = ' + r.sig.length + ' 字节\n\n' +
          '签名（Hex）=\n' + b2h(r.sig)
      };
    }
  });

  /* ---------------- 验签 ---------------- */
  reg({
    id: 'mqom-verify',
    name: 'MQOM 验签（多变量签名）',
    group: '后量子',
    key: true,
    keyLabel: '公钥 PK（Hex，64 字节）',
    param: true,
    paramLabel: '签名（Hex，3316 字节）',
    info: '验证 MQOM 签名。由 nonce 重做 grinding 检查 → DeriveChallenge 推出 17 个 i* → GGM 树部分展开重建 256 个叶子（隐藏叶置零）→ ConvertToLineEval 得到 x_eval/u_eval → com1 → RecomputePAlpha 重算 α0 → 重算 com2 / presig_id / sig_id，与签名头部所载的 sig_id 逐字节比较。已过官方 KAT 100 组中的 3 组端到端，并逐模块对照官方中间值。',
    enc: function (b, k, p) {
      var pk = h2b(k);
      if (pk.length !== P.PK_SIZE) throw new Error('公钥必须 64 字节（128 个十六进制字符），当前 ' + pk.length + ' 字节');
      var sig = h2b(p);
      if (sig.length !== P.SIG_SIZE) throw new Error('签名必须 3316 字节（6632 个十六进制字符），当前 ' + sig.length + ' 字节');
      var msg = toBytes(b);
      var ok = M.verify(pk, msg, sig);
      return { text: (ok ? '✓ 签名有效' : '✗ 签名无效') + '\n' +
        '公钥长度 = ' + pk.length + ' 字节\n' +
        '消息长度 = ' + msg.length + ' 字节\n' +
        '签名长度 = ' + sig.length + ' 字节' };
    }
  });
})();
