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
/* MAYO 界面条目：生成密钥 / 签名 / 验签。
 *
 * 算法本体在 crypto_mayo.js（须先加载），本文件只做界面注册。
 * 参数集 MAYO-1：csk 24B / cpk 1456B / sig 464B。
 *
 * 验收依据（testscript/t_mayo_full.js，全部由官方参考实现实跑对照）：
 *   KeyGen —— 100 组 NIST KAT，cpk 逐字节一致
 *   Verify —— 100 组官方签名全部接受；六类篡改全部拒绝
 *   Sign   —— 确定性随机源下的签名与官方 dsign 输出逐字节一致
 *   反向验证 —— 把三处已修缺陷注回实现文件，三条断言全部抓到
 */
(function () {
  'use strict';
  if (typeof reg !== 'function') return;
  var M = (typeof window !== 'undefined' ? window : globalThis).MAYO;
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
        else if (c < 0x800) arr.push(0xc0 | (c >> 6), 0x80 | (c & 63));
        else arr.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      }
      return new Uint8Array(arr);
    }
    return new Uint8Array(0);
  };

  /* ---------------- 生成密钥 ---------------- */
  reg({
    id: 'mayo-keygen',
    name: 'MAYO 密钥生成（多变量签名）',
    group: '后量子',
    key: true,
    keyOptional: true,
    keyLabel: '可选：csk（24 字节 Hex，留空随机；复现官方 KAT 时用）',
    info: '生成 MAYO-1 参数集的密钥对（NIST PQC 附加轮，GF(16) 上的油醋不平衡多变量签名）：n = 88、m = 80、o = 8、v = 80、k = 10。私钥 csk 为 24 字节种子；公钥 cpk 为 1456 字节 = seed_pk(16) ‖ P3(1440)。流程：csk 经 SHAKE256 展开出 seed_pk 与油醋矩阵 O → seed_pk 经 AES-128-CTR 展开出上三角 P1 与 P2 → 由 P3 = Oᵀ(P1·O + P2) 取上三角得到 P3。已与官方参考实现实跑的 100 组 NIST KAT 逐字节一致。',
    enc: function (b, k) {
      var csk;
      if (k && String(k).trim()) {
        csk = h2b(String(k).trim());
        if (csk.length !== P.sk_seed_bytes) throw new Error('csk 必须 ' + P.sk_seed_bytes + ' 字节，当前 ' + csk.length + ' 字节');
      } else {
        csk = rnd(P.sk_seed_bytes);
      }
      var t0 = Date.now();
      var cpk = M.keygen(csk);
      var ms = Date.now() - t0;
      return {
        text: 'MAYO-1 密钥对\n' +
          '私钥 csk（24 字节）=\n' + b2h(csk) + '\n' +
          '公钥 cpk（1456 字节，输入验签条目的密钥框）=\n' + b2h(cpk) + '\n' +
          '  ├ seed_pk（16 字节）= ' + b2h(cpk.subarray(0, 16)) + '\n' +
          '  └ P3（1440 字节，上三角）\n' +
          '签名长度 = ' + P.sig_bytes + ' 字节\n' +
          '耗时 = ' + ms + ' ms'
      };
    }
  });

  /* ---------------- 签名 ---------------- */
  reg({
    id: 'mayo-sign',
    name: 'MAYO 签名（多变量签名）',
    group: '后量子',
    key: true,
    keyLabel: 'csk（24 字节 Hex，来自「MAYO 密钥生成」）',
    info: '对消息做 MAYO-1 签名，输出 464 字节 = 编码后的 s(440) ‖ salt(24)。流程：由消息摘要与随机盐经 SHAKE256 得到 t 与 λ 种子 → AES-128-ECB 展开 λ → 每次尝试由 SHAKE256 生成 vinegar 向量 V 与随机 r → 计算 M = V·L 并补 Oᵀ·λ_vin 与 λ_oil 两项修正，再经 compute_A 与常数时间行阶梯化求油变量 x → 组装 s = [v + O·x | x]。用确定性随机源复现的签名与官方 dsign 输出逐字节一致。',
    enc: function (b, k) {
      var csk = h2b(String(k || '').trim());
      if (csk.length !== P.sk_seed_bytes) throw new Error('csk 必须 ' + P.sk_seed_bytes + ' 字节，当前 ' + csk.length + ' 字节');
      var msg = toBytes(b);
      var salt = rnd(P.salt_bytes);
      var t0 = Date.now();
      var sig = M.sign(csk, msg, salt);
      var ms = Date.now() - t0;
      if (!sig) throw new Error('256 次尝试内未找到可解线性系统，请重试');
      return {
        text: 'MAYO-1 签名\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          '签名长度 = ' + sig.length + ' 字节\n' +
          'salt     = ' + b2h(sig.subarray(sig.length - P.salt_bytes)) + '\n' +
          '耗时     = ' + ms + ' ms\n' +
          '\n签名（Hex，填入验签条目的参数框）=\n' + b2h(sig)
      };
    }
  });

  /* ---------------- 验签 ---------------- */
  reg({
    id: 'mayo-verify',
    name: 'MAYO 验签（多变量签名）',
    group: '后量子',
    key: true,
    keyLabel: '公钥 cpk（1456 字节 Hex，来自「MAYO 密钥生成」）',
    param: true,
    paramLabel: '签名（464 字节 Hex）',
    info: '验证 MAYO-1 签名。流程：由消息与签名尾部 salt 重算 t 与 λ 种子 → AES-128-ECB 展开 λ → 从 cpk 的 seed_pk 经 AES-128-CTR 重建 P1/P2，并读入 P3 → 解码签名得到 s → 逐项累加二次型 SPS → 按 whipping 调度做 Horner 求值与模 f(X) 约简得到 y，要求 y 等于 t。已过官方 100 组 NIST KAT，改消息 / 改签名体 / 改 salt / 改公钥 / 全零签名 / 换消息六类篡改全部拒绝。',
    enc: function (b, k, p) {
      var cpk = h2b(String(k || '').trim());
      if (cpk.length !== P.pk_seed_bytes + P.P3_bytes) {
        throw new Error('公钥必须 ' + (P.pk_seed_bytes + P.P3_bytes) + ' 字节，当前 ' + cpk.length + ' 字节');
      }
      var sig = h2b(String(p || '').trim());
      if (sig.length !== P.sig_bytes) throw new Error('签名必须 ' + P.sig_bytes + ' 字节，当前 ' + sig.length + ' 字节');
      var msg = toBytes(b);
      var t0 = Date.now();
      var okv = false;
      try { okv = M.verify(cpk, msg, sig); } catch (e) { okv = false; }
      var ms = Date.now() - t0;
      return {
        text: (okv ? '✓ 签名有效' : '✗ 签名无效') + '\n' +
          '消息长度 = ' + msg.length + ' 字节\n' +
          '签名长度 = ' + sig.length + ' 字节\n' +
          '耗时     = ' + ms + ' ms'
      };
    }
  });
})();
