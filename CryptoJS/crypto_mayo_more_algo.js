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
/* MAYO-2 / MAYO-3 / MAYO-5 界面条目：每个参数集 生成密钥 / 签名 / 验签。
 *
 * 算法本体在 crypto_mayo_params.js（须先加载，挂 root.MAYO_PARAMS），
 * 本文件只做界面注册。参数全部由 M.PARAMS 读取，不手写常量 ——
 * 四个参数集的 m / o / k / 字节数各不相同，抄错不报错、只算错。
 *
 * 验收：testscript/t_mayo_sign_params.js（81/0），裁判为官方参考实现实跑的
 *   80 组 NIST KAT + 4 组确定性签名；反向验证 4 处注入全部抓到。
 */
(function () {
  'use strict';
  if (typeof reg !== 'function') return;
  var M = (typeof window !== 'undefined' ? window : globalThis).MAYO_PARAMS;
  if (!M || !M.PARAMS) return;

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

  var SETS = ['MAYO-2', 'MAYO-3', 'MAYO-5'];

  SETS.forEach(function (NAME) {
    var shortId = NAME.replace('MAYO-', 'mayo');
    var meta = M.PARAMS[NAME];
    var spec = 'n = ' + meta.n + '、m = ' + meta.m + '、o = ' + meta.o +
               '、v = ' + meta.v + '、k = ' + meta.k + '、m_vec_limbs = ' + meta.m_vec_limbs;
    var sizes = 'csk ' + meta.sk_seed_bytes + ' B / cpk ' + meta.cpk_bytes +
                ' B / sig ' + meta.sig_bytes + ' B';

    /* ---------------- 生成密钥 ---------------- */
    reg({
      id: shortId + '-keygen',
      name: NAME + ' 密钥生成（多变量签名）',
      group: '后量子',
      key: true,
      keyOptional: true,
      keyLabel: '可选：csk（' + meta.sk_seed_bytes + ' 字节 Hex，留空随机；复现官方 KAT 时用）',
      info: '生成 ' + NAME + ' 参数集的密钥对（NIST PQC 附加轮，GF(16) 上的油醋不平衡多变量签名）：' + spec + '。' + sizes + '。私钥 csk 为种子；公钥 cpk = seed_pk ‖ P3（上三角）。流程：csk 经 SHAKE256 展开出 seed_pk 与油醋矩阵 O → seed_pk 经 AES-128-CTR 展开出上三角 P1 与 P2 → 由 P3 = Oᵀ(P1·O + P2) 取上三角得到 P3。m 不是 16 倍数时，内部 m-vec 需按 padded limb 布局展开，序列化时再 pack 回紧凑字节。已与官方参考实现实跑的 20 组 NIST KAT 逐字节一致。',
      enc: function (b, k) {
        var P = M.setParams(NAME);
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
          text: NAME + ' 密钥对\n' +
            '私钥 csk（' + P.sk_seed_bytes + ' 字节）=\n' + b2h(csk) + '\n' +
            '公钥 cpk（' + P.cpk_bytes + ' 字节，输入验签条目的密钥框）=\n' + b2h(cpk) + '\n' +
            '  ├ seed_pk（' + P.pk_seed_bytes + ' 字节）= ' + b2h(cpk.subarray(0, P.pk_seed_bytes)) + '\n' +
            '  └ P3（' + P.P3_bytes + ' 字节，上三角）\n' +
            '签名长度 = ' + P.sig_bytes + ' 字节\n' +
            '耗时 = ' + ms + ' ms'
        };
      }
    });

    /* ---------------- 签名 ---------------- */
    reg({
      id: shortId + '-sign',
      name: NAME + ' 签名（多变量签名）',
      group: '后量子',
      key: true,
      keyLabel: 'csk（' + meta.sk_seed_bytes + ' 字节 Hex，来自「' + NAME + ' 密钥生成」）',
      info: '对消息做 ' + NAME + ' 签名，输出 ' + meta.sig_bytes + ' 字节 = 编码后的 s ‖ salt(' + meta.salt_bytes + ')。流程：由消息摘要与随机盐经 SHAKE256 得到 t 与 λ 种子 → AES-128-ECB 展开 λ → 每次尝试由 SHAKE256 生成 vinegar 向量 V 与随机 r → 计算 M = V·L 并补 Oᵀ·λ_vin 与 λ_oil 两项修正，再经 compute_A 与常数时间行阶梯化求油变量 x → 组装 s = [v + O·x | x]。compute_A 内 m-vec 按 m_vec_limbs 分块，m 不是 16 倍数时先清零尾部 slack。用确定性随机源复现的签名与官方 dsign 输出逐字节一致。',
      enc: function (b, k) {
        var P = M.setParams(NAME);
        var csk = h2b(String(k || '').trim());
        if (csk.length !== P.sk_seed_bytes) throw new Error('csk 必须 ' + P.sk_seed_bytes + ' 字节，当前 ' + csk.length + ' 字节');
        var msg = toBytes(b);
        var salt = rnd(P.salt_bytes);
        var t0 = Date.now();
        var sig = M.sign(csk, msg, salt);
        var ms = Date.now() - t0;
        if (!sig) throw new Error('256 次尝试内未找到可解线性系统，请重试');
        return {
          text: NAME + ' 签名\n' +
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
      id: shortId + '-verify',
      name: NAME + ' 验签（多变量签名）',
      group: '后量子',
      key: true,
      keyLabel: '公钥 cpk（' + meta.cpk_bytes + ' 字节 Hex，来自「' + NAME + ' 密钥生成」）',
      param: true,
      paramLabel: '签名（' + meta.sig_bytes + ' 字节 Hex）',
      info: '验证 ' + NAME + ' 签名。流程：由消息与签名尾部 salt 重算 t 与 λ 种子 → AES-128-ECB 展开 λ → 从 cpk 的 seed_pk 经 AES-128-CTR 重建 P1/P2，并读入 P3（m 不是 16 倍数时按 padded limb 布局展开）→ 解码签名得到 s → 逐项累加二次型 SPS → 按 whipping 调度做 Horner 求值与模 f(X) 约简得到 y，要求 y 等于 t。已过官方 20 组 NIST KAT，改消息 / 改签名体 / 改公钥 / 全零签名 / 截断签名 / 改 salt 六类篡改全部拒绝。',
      enc: function (b, k, p) {
        var P = M.setParams(NAME);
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
  });
})();
