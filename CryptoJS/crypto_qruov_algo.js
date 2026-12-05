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
/* QR-UOV（商环 UOV）界面条目：生成密钥 / 签名 / 验签。
 *
 * 算法本体在 crypto_qruov.js（须先加载），本文件只做界面注册。
 *
 * 验收依据（全部由官方 qruov/round2 ref 实跑对照，不是自洽）：
 *   KeyGen —— 16 组 NIST KAT，pk / sk 逐字节一致
 *   Sign   —— 16 组签名逐字节一致（salt / 重试次数 / 阶梯化秩也逐项相同）
 *   Verify —— 官方签名被接受；改消息 / 改签名 / 改 salt / 换 pk / 全零签名全部拒绝
 *   中间值 —— Sd / y / c / eqn / mu / salt / msg_hash / b / oil_u 九段逐点一致
 *   反向验证 —— 7 处注入（fc0 缺失、fc 缺失、rejSamp 掩码不全、Pi2 索引、
 *                ExpandVectorV 次序、perm 恒等、salt 流不连续）均被断言抓到
 *
 * 与已上线的 UOV 的区别：UOV 把变量分成 vinegar/oil 两组标量，QR-UOV 把
 * n 个变量看成 F_q[X]/(X^3-X-1) 上的 N = n/L 个块变量，公钥是 m 个块矩阵。
 */
(function () {
  'use strict';
  if (typeof reg !== 'function') return;
  var M = (typeof window !== 'undefined' ? window : global).QRUOV;
  if (!M) return;

  var P = M.P;
  var cleanHex = function (t) { return String(t || '').replace(/\s+|0[xX]/g, ''); };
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
      var s = cleanHex(b);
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

  /* ---------------- 生成密钥 ---------------- */
  reg({
    id: 'qruov-keygen',
    name: 'QR-UOV 密钥生成（商环 UOV 多变量签名）',
    group: '后量子',
    key: true,
    keyOptional: true,
    keyLabel: '可选：sk（32 字节 Hex = seed_sk‖seed_pk，留空随机）',
    info: '生成 QR-UOV 参数集 qruov1q127L3v156m54 的密钥对：GF(127) 上 v=156、m=54、L=3，变量看成 F_q[X]/(X³−X−1) 上的 N=70 个块变量。流程：seed_sk 经 AES-128-CTR + 拒绝采样展成块矩阵 Sd（V×M = 52×18），seed_pk 展成 m=54 组（Pi1 对称块矩阵、Pi2 块矩阵），再由 P3[i] = (Pi2ᵀ − SdT·Pi1)·Sd + SdT·Pi2 算出 oil-oil 部分。公钥 24256 字节（16 字节 seed_pk + 位打包 P3），私钥 32 字节。已与官方 qruov/round2 ref 的 16 组 NIST KAT 逐字节一致。',
    enc: function (b, k) {
      var sk;
      if (k && cleanHex(k)) {
        sk = h2b(k);
        if (sk.length !== P.SK) throw new Error('sk 必须 ' + P.SK + ' 字节（64 个十六进制字符），当前 ' + sk.length + ' 字节');
      } else {
        sk = rnd(P.SK);
      }
      var t0 = Date.now();
      var r = M.keygen(sk.subarray(0, P.SEED), sk.subarray(P.SEED, P.SEED * 2));
      var ms = Date.now() - t0;
      return {
        text: 'QR-UOV（qruov1q127L3v156m54）密钥对\n' +
          'seed_sk  = ' + b2h(sk.subarray(0, P.SEED)) + '\n' +
          'seed_pk  = ' + b2h(sk.subarray(P.SEED, P.SEED * 2)) + '\n' +
          '公钥长度 = ' + r.pk.length + ' 字节（16 字节 seed_pk + 位打包 P3）\n' +
          '私钥长度 = ' + r.sk.length + ' 字节\n' +
          '签名长度 = ' + P.SIG + ' 字节\n' +
          '耗时     = ' + ms + ' ms\n\n' +
          '私钥 sk（Hex，32 字节）=\n' + b2h(r.sk) + '\n\n' +
          '公钥 pk（Hex，' + r.pk.length + ' 字节）=\n' + b2h(r.pk) + '\n\n' +
          '⚠ 公钥 ' + r.pk.length + ' 字节（' + (r.pk.length * 2) + ' 个十六进制字符），\n' +
          '  验签条目需要完整粘贴它；也可只留 seed_pk 让本条目重新生成。'
      };
    }
  });

  /* ---------------- 签名 ---------------- */
  reg({
    id: 'qruov-sign',
    name: 'QR-UOV 签名（商环 UOV 多变量签名）',
    group: '后量子',
    key: true,
    keyLabel: 'sk（32 字节 Hex = seed_sk‖seed_pk，来自「QR-UOV 密钥生成」）',
    param: true,
    paramOptional: true,
    paramLabel: '可选：签名随机数 seed_y‖seed_r‖seed_sol（48 字节 Hex，留空随机；复现官方 KAT 时用）',
    info: '对消息做 QR-UOV 签名，输出 200 字节 = salt(16) ‖ 位打包的 s[70]。流程：seed_y 展成 vinegar 块向量 y → 逐个 i 算出 oil 上的线性系统（系数矩阵 eqn[i][·] 由 yᵀ·Pi1·Sd − yᵀ·Pi2 经 perm=[0,2,1] 重排得来）→ GF(127) 阶梯化 → 由 salt 经 SHAKE256 派生 msg 哈希，b = msg − c，系统不相容就换下一个 salt → 回代解出 oil_u → 与 y 拼成签名 s。已与官方 ref 的 16 组 KAT 逐字节一致（含 salt 重试次数）。',
    enc: function (b, k, p) {
      var sk = h2b(k || '');
      if (sk.length !== P.SK) throw new Error('sk 必须 ' + P.SK + ' 字节（64 个十六进制字符），当前 ' + sk.length + ' 字节');
      var rr;
      if (p && cleanHex(p)) {
        rr = h2b(p);
        if (rr.length !== 3 * P.SEED) throw new Error('签名随机数必须 ' + (3 * P.SEED) + ' 字节（96 个十六进制字符），当前 ' + rr.length + ' 字节');
      } else {
        rr = rnd(3 * P.SEED);
      }
      var msg = toBytes(b);
      var t0 = Date.now();
      var r = M.sign(sk.subarray(0, P.SEED), sk.subarray(P.SEED, P.SEED * 2),
        rr.subarray(0, P.SEED), rr.subarray(P.SEED, 2 * P.SEED), rr.subarray(2 * P.SEED, 3 * P.SEED), msg);
      var ms = Date.now() - t0;
      return {
        text: 'QR-UOV（qruov1q127L3v156m54）签名\n' +
          '消息长度   = ' + msg.length + ' 字节\n' +
          'salt       = ' + b2h(r.salt) + '\n' +
          'salt 重试  = ' + r.tries + ' 次\n' +
          '阶梯化秩   = ' + r.rank + ' / ' + P.m + '\n' +
          '耗时       = ' + ms + ' ms\n' +
          '签名长度   = ' + r.sig.length + ' 字节\n\n' +
          '签名（Hex）=\n' + b2h(r.sig)
      };
    }
  });

  /* ---------------- 验签 ---------------- */
  reg({
    id: 'qruov-verify',
    name: 'QR-UOV 验签（商环 UOV 多变量签名）',
    group: '后量子',
    key: true,
    keyLabel: 'pk（24256 字节 Hex，来自「QR-UOV 密钥生成」）',
    param: true,
    paramLabel: '签名（200 字节 Hex）',
    info: '验证 QR-UOV 签名。流程：从 pk 取出 seed_pk 并解包 P3 → mu = SHAKE256(seed_pk‖消息) → msg = 拒绝采样(SHAKE256(mu‖salt)) → 从签名解出 vinegar 块向量 y 与 oil 块向量 → 逐个 i 检查 yᵀ·(2·(oil·Pi2) + y·Pi1) + oil·P3ᵀ·oil 的第 perm(0)=0 号系数是否等于 msg[i]。已与官方 ref 的 16 组 KAT 一致：官方签名全部接受，改消息 / 改签名 / 改 salt / 换 pk / 全零签名全部拒绝。',
    enc: function (b, k, p) {
      var pk = h2b(k || '');
      if (pk.length !== P.PK) throw new Error('pk 必须 ' + P.PK + ' 字节（' + (P.PK * 2) + ' 个十六进制字符），当前 ' + pk.length + ' 字节');
      var sig = h2b(p || '');
      if (sig.length !== P.SIG) throw new Error('签名必须 ' + P.SIG + ' 字节（' + (P.SIG * 2) + ' 个十六进制字符），当前 ' + sig.length + ' 字节');
      var msg = toBytes(b);
      var t0 = Date.now();
      var okv = M.verify(pk, msg, sig);
      var ms = Date.now() - t0;
      return {
        text: 'QR-UOV（qruov1q127L3v156m54）验签\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          '签名     = ' + b2h(sig) + '\n' +
          '耗时     = ' + ms + ' ms\n\n' +
          (okv ? '✔ 签名有效（m = 54 个方程全部成立）' : '✘ 签名无效')
      };
    }
  });
})();
