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
/* SNOVA 界面条目：生成密钥 / 签名 / 验签。
 *
 * 算法本体在 crypto_snova.js（须先加载），本文件只做界面注册。
 *
 * 验收依据（全部由官方 C 参考实现 SNOVA-main 实跑对照，不是自洽）：
 *   KeyGen —— 100 组 NIST KAT，pk(1016) / sk(96) 逐字节一致
 *   Sign   —— 100 组签名逐字节一致（salt 取自 sm[256..272)，vinegar 走同一条流）
 *   Verify —— 官方签名全部接受；改消息 / 改签名 / 改 salt / 换 pk / 全零签名全部拒绝
 *   反向验证 —— 7 处注入全部被断言抓到（见文件末尾说明）
 *
 * 与 UOV 不同：SNOVA 的 pk 只有 1016 字节、sk 96 字节，可以直接用 Hex 传递，
 * 不需要「seed 当句柄」的变通。
 */
(function () {
  'use strict';
  if (typeof reg !== 'function') return;
  var M = (typeof window !== 'undefined' ? window : global).SNOVA;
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
  var digestOf = function (msg) {
    if (typeof shake256Digest !== 'function') throw new Error('shake256Digest 不可用');
    return new Uint8Array(shake256Digest(msg, P.BYTES_DIGEST));
  };

  /* ---------------- 生成密钥 ---------------- */
  reg({
    id: 'snova-keygen',
    name: 'SNOVA 密钥生成（非满秩 UOV 变体）',
    group: '后量子',
    key: true,
    keyOptional: true,
    keyLabel: '可选：密钥对种子（48 字节 Hex，留空随机）',
    info: '生成 SNOVA 参数集 SNOVA_I_S_AES 的密钥对：GF(16) 上 v=27、o=5、n=32、l=4、r=4、m1=5、alpha=24，公钥 1016 字节、私钥 96 字节、签名 272 字节。流程：种子前 16 字节作 AES-128-CTR 的密钥生成 P11/P12/P21 三个分块，后 32 字节经 SHAKE256 生成私钥 T12；P22 = T12·F12 + P21·T12；ABQ（A/B/q1/q2）对所有参数集固定，由常量串 SNOVA_ABQ 经 SHAKE256 派生。已与官方 C 参考实现（SNOVA-main, OPT=REF）实跑产出的 100 组 NIST KAT 逐字节一致。',
    enc: function (b, k) {
      var seed;
      if (k && String(k).trim()) {
        seed = h2b(String(k).trim());
        if (seed.length !== 48) throw new Error('种子必须 48 字节（96 个十六进制字符），当前 ' + seed.length + ' 字节');
      } else {
        seed = rnd(48);
      }
      var t0 = Date.now();
      var r = M.genkeys(seed);
      var ms = Date.now() - t0;
      return {
        text: 'SNOVA（SNOVA_I_S_AES）密钥对\n' +
          '种子     = ' + b2h(seed) + '\n' +
          '公钥长度 = ' + r.pk.length + ' 字节\n' +
          '私钥长度 = ' + r.sk.length + ' 字节\n' +
          '签名长度 = ' + P.BYTES_SIG + ' 字节\n' +
          '耗时     = ' + ms + ' ms\n\n' +
          '公钥（Hex）=\n' + b2h(r.pk) + '\n\n' +
          '私钥（Hex，含 48 字节 pk_hash）=\n' + b2h(r.sk)
      };
    }
  });

  /* ---------------- 签名 ---------------- */
  reg({
    id: 'snova-sign',
    name: 'SNOVA 签名（非满秩 UOV 变体）',
    group: '后量子',
    key: true,
    keyLabel: '私钥（96 字节 Hex，来自「SNOVA 密钥生成」）',
    param: true,
    paramOptional: true,
    paramLabel: '可选：salt（16 字节 Hex，留空随机）',
    info: '对消息做 SNOVA 签名，输出 272 字节 = 压缩签名体(256) ‖ salt(16)。流程：digest = SHAKE256(消息, 64 字节) → 由 sk_seed‖digest‖salt‖num_sign 经 SHAKE256 生成 vinegar（v·l·r = 432 个 GF(16)）→ 用 S 的幂把 vinegar 「whip」展开 → 经 P11 求二次型 Fvv → 用固定的 A/B/q1/q2 线性组合 → 对 oil 部分解 o·l·r = 80 阶的 GF(16) 线性系统（奇异则换下一个 num_sign）→ 再用 T12 回代。已与官方 C 参考实现的 100 组 NIST KAT 逐字节一致。',
    enc: function (b, k, p) {
      var sk = h2b(String(k || '').trim());
      if (sk.length !== P.BYTES_SK) throw new Error('私钥必须 ' + P.BYTES_SK + ' 字节（192 个十六进制字符），当前 ' + sk.length + ' 字节');
      var salt;
      if (p && String(p).trim()) {
        salt = h2b(String(p).trim());
        if (salt.length !== P.BYTES_SALT) throw new Error('salt 必须 ' + P.BYTES_SALT + ' 字节（32 个十六进制字符），当前 ' + salt.length + ' 字节');
      } else {
        salt = rnd(P.BYTES_SALT);
      }
      var msg = toBytes(b);
      var dg = digestOf(msg);
      var t0 = Date.now();
      var sig = M.sign(sk, dg, salt);
      var ms = Date.now() - t0;
      if (!sig) throw new Error('签名失败：连续 254 次线性系统奇异（概率约 q^-255，属异常）');
      return {
        text: 'SNOVA（SNOVA_I_S_AES）签名\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          'digest   = ' + b2h(dg) + '\n' +
          'salt     = ' + b2h(salt) + '\n' +
          '耗时     = ' + ms + ' ms\n' +
          '签名长度 = ' + sig.length + ' 字节\n\n' +
          '签名（Hex）=\n' + b2h(sig)
      };
    }
  });

  /* ---------------- 验签 ---------------- */
  reg({
    id: 'snova-verify',
    name: 'SNOVA 验签（非满秩 UOV 变体）',
    group: '后量子',
    key: true,
    keyLabel: '公钥（1016 字节 Hex，来自「SNOVA 密钥生成」）',
    param: true,
    paramLabel: '签名（272 字节 Hex）',
    info: '验证 SNOVA 签名。流程：把 512 个 GF(16) 从签名体解出 → 用 S 的幂 whip 成 l·n·l·r → 与公钥的 P（m1·n·n·l²）求二次型 → 经固定 ABQ 线性组合出 o·l·r = 80 个 GF(16) → 与 SHAKE256(pk_hash‖digest‖salt) 展开的 80 个 GF(16) 逐项比较。已过官方 C 参考实现的 100 组 KAT，并验证改消息 / 改签名体 / 改 salt / 换公钥 / 全零签名五种情形全部被拒绝。',
    enc: function (b, k, p) {
      var pk = h2b(String(k || '').trim());
      if (pk.length !== P.BYTES_PK) throw new Error('公钥必须 ' + P.BYTES_PK + ' 字节（2032 个十六进制字符），当前 ' + pk.length + ' 字节');
      var sig = h2b(String(p || '').trim());
      if (sig.length !== P.BYTES_SIG) throw new Error('签名必须 ' + P.BYTES_SIG + ' 字节（544 个十六进制字符），当前 ' + sig.length + ' 字节');
      var msg = toBytes(b);
      var dg = digestOf(msg);
      var t0 = Date.now();
      var ok = M.verify(pk, sig, dg);
      var ms = Date.now() - t0;
      return {
        text: (ok ? '✓ 签名有效' : '✗ 签名无效') + '\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          'digest   = ' + b2h(dg) + '\n' +
          '签名长度 = ' + sig.length + ' 字节\n' +
          'salt     = ' + b2h(sig.subarray(P.BYTES_SIG - P.BYTES_SALT, P.BYTES_SIG)) + '\n' +
          '耗时     = ' + ms + ' ms'
      };
    }
  });
})();
