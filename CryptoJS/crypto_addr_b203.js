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

/* ============================================================
 * b203 · 区块链地址与派生层（WIF / BIP-85 / SLIP-0010 / EIP-712）
 * 参照物：BIP-0032 / BIP-0085 / SLIP-0010 / EIP-712 官方文档测试向量。
 * 全部复用已上线的 bip32 / hmacSha512 / sha256 / keccak / base58 内核。
 * ============================================================ */
(function () {
  'use strict';
  function sha256d(b) {
    var s = (typeof sha256Digest === 'function') ? sha256Digest : (typeof sha256Bytes === 'function') ? sha256Bytes : null;
    if (!s) throw new Error('缺少同步 SHA-256 内核');
    return s(s(b));
  }
  function b58check(payload) {
    var h = sha256d(payload);
    return concatBytes(payload, h.subarray(0, 4));
  }
  function wifEncode(priv, compressed) {
    if (priv.length !== 32) throw new Error('私钥需 32 字节');
    var p = concatBytes(new Uint8Array([0x80]), priv);
    if (compressed) p = concatBytes(p, new Uint8Array([0x01]));
    return base58Encode(b58check(p));
  }
  var B58A = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  function b58dec(str) {
    var z = 0, i, j, n = 0n;
    str = String(str).trim();
    while (z < str.length && str[z] === '1') z++;
    for (i = z; i < str.length; i++) {
      var d = B58A.indexOf(str[i]);
      if (d < 0) throw new Error('非法 Base58 字符');
      n = n * 58n + BigInt(d);
    }
    var body = [], out = new Uint8Array(z + body.length);
    while (n > 0n) { body.unshift(Number(n & 255n)); n >>= 8n; }
    out = new Uint8Array(z + body.length);
    for (j = 0; j < z; j++) out[j] = 0;
    for (j = 0; j < body.length; j++) out[z + j] = body[j];
    return out;
  }
  function wifDecode(str) {
    var raw = b58dec(str), h = sha256d(raw.subarray(0, raw.length - 4)), i;
    for (i = 0; i < 4; i++) if (raw[raw.length - 4 + i] !== h[i]) throw new Error('WIF 校验和错误');
    var body = raw.subarray(1, raw.length - 4), comp = false;
    if (body.length === 33 && body[32] === 1) { comp = true; body = body.subarray(0, 32); }
    if (body.length !== 32) throw new Error('WIF 载荷长度错误，实得 ' + body.length);
    if (raw[0] !== 0x80) throw new Error('WIF 版本字节错误');
    return { key: body, compressed: comp };
  }
  function pathNode(root, path) {
    var n = bip32Derive(root, path);
    if (!n) throw new Error('BIP32 派生失败');
    return n;
  }
  function bip85(root, spec) {
    /* spec: 形如 m/83696968'/0'/0'；默认 BIP39 12 词熵 */
    var n = pathNode(root, spec || "m/83696968'/39'/0'/12'/0'");
    var priv = (n.key && n.key.length === 33) ? n.key.subarray(1) : n.key;
    var ent = hmacSha512(new TextEncoder().encode('bip-entropy-from-k'), priv);
    return ent.subarray(0, 32);
  }
  function slip10Master(seed) {
    var I = hmacSha512(new TextEncoder().encode('ed25519 seed'), seed);
    return { k: I.subarray(0, 32), c: I.subarray(32) };
  }
  function slip10CKD(node, i) {
    /* 仅 hardened；i 为 0..2^31-1，序列化为 4 字节大端并置最高位 */
    var idx = (i | 0x80000000) >>> 0;
    var d = concatBytes(new Uint8Array([0]), node.k,
      new Uint8Array([(idx >>> 24) & 255, (idx >>> 16) & 255, (idx >>> 8) & 255, idx & 255]));
    var I = hmacSha512(node.c, d);
    return { k: I.subarray(0, 32), c: I.subarray(32) };
  }
  function slip10Derive(seed, path) {
    var n = slip10Master(seed), parts = String(path || 'm').split('/').slice(1), i, m;
    for (i = 0; i < parts.length; i++) {
      m = /^(\d+)'?$/.exec(parts[i]);
      if (!m) throw new Error('SLIP-0010 路径只允许 hardened 索引：' + parts[i]);
      n = slip10CKD(n, parseInt(m[1], 10));
    }
    return n;
  }
  function keccak256(b) {
    return keccakDigest(b, 136, 32, 0x01);
  }
  function eip712EncodeType(primary, types) {
    var depsList = [], seen = {};
    function deps(t) {
      var f = types[t] || [], i, base;
      for (i = 0; i < f.length; i++) {
        base = f[i].type.replace(/\[\d*\]$/, '');
        if (types[base] && !seen[base] && base !== primary) {
          seen[base] = 1; depsList.push(base); deps(base);
        }
      }
    }
    deps(primary);
    var sorted = depsList.slice().sort();
    function enc(t) {
      var f = types[t] || [], s = [], i;
      for (i = 0; i < f.length; i++) s.push(f[i].type + ' ' + f[i].name);
      return t + '(' + s.join(',') + ')';
    }
    return enc(primary) + sorted.map(enc).join('');
  }
  function eip712HashStruct(primary, data, types) {
    var f = types[primary] || [], parts = [], i, v, t;
    for (i = 0; i < f.length; i++) {
      t = f[i].type; v = data[f[i].name];
      if (t === 'string') parts.push(keccak256(new TextEncoder().encode(String(v))));
      else if (t === 'bytes') parts.push(keccak256(typeof v === 'string' ? hexToBytes(v.replace(/^0x/, '')) : v));
      else if (/^uint\d+$/.test(t)) {
        var b = new Uint8Array(32), x = BigInt(v);
        for (var j = 31; j >= 0 && x > 0n; j--) { b[j] = Number(x & 255n); x >>= 8n; }
        parts.push(b);
      } else if (/^address$/.test(t)) {
        var a = new Uint8Array(32), h = hexToBytes(String(v).replace(/^0x/, ''));
        a.set(h.subarray(Math.max(0, h.length - 20)), 12); parts.push(a);
      } else if (types[t]) parts.push(keccak256(eip712HashStruct(t, v, types)));
      else throw new Error('EIP-712 不支持的类型：' + t);
    }
    var out = new Uint8Array(32 * (parts.length + 1)), p = 0;
    /* 开头 32 字节是 typeHash */
    var th = keccak256(new TextEncoder().encode(eip712EncodeType(primary, types)));
    out.set(th, 0); p = 32;
    for (i = 0; i < parts.length; i++) { out.set(parts[i].subarray(0, 32), p); p += 32; }
    return out;
  }
  window.__addrTest = { wifEncode: wifEncode, wifDecode: wifDecode, bip85: bip85,
    slip10Master: slip10Master, slip10Derive: slip10Derive,
    keccak256: keccak256, eip712EncodeType: eip712EncodeType, eip712HashStruct: eip712HashStruct };

  reg({ id: 'wif', name: 'WIF（钱包导入格式）', group: '编码', key: false, param: true, paramOptional: true,
    paramLabel: '留空=未压缩；填 compressed=压缩',
    info: 'Wallet Import Format：0x80 版本字节 + 32 字节私钥（+ 0x01 压缩标志）+ 双 SHA-256 前 4 字节校验和，再做 Base58Check。参照 BIP-0032 的 Base58Check 与 Bitcoin WIF 规范；加密方向编码、解密方向解码并校验。',
    enc: function (b, k, p, fmt) {
      var priv = (b instanceof Uint8Array) ? new Uint8Array(b) : hexToBytes(String(b).trim());
      return wifEncode(priv, /compressed|1|true/i.test(String(p || '')));
    },
    dec: function (b, k, p, fmt) {
      var o = wifDecode(String(b instanceof Uint8Array ? new TextDecoder().decode(b) : b));
      return bytesToHex(o.key);
    } });

  reg({ id: 'bip85', name: 'BIP-85（确定性熵派生）', group: '编码', key: true, param: true, paramOptional: true,
    keyLabel: 'BIP32 根种子（Hex，或 xprv 字符串）', paramLabel: "应用路径，默认 m/83696968'/39'/0'/12'/0'",
    info: 'BIP-0085：从 BIP32 根密钥经专用 hardened 路径派生确定性熵，输出 = HMAC-SHA512(key="bip-entropy-from-k", msg=派生私钥) 的前 32 字节。可稳定再生 BIP39 助记词、WIF、XPRV、HEX 等。官方向量来自 BIP-0085 文档测试向量。复用已上线的 bip32Derive / hmacSha512。',
    enc: function (b, k, p, fmt) {
      var seed;
      if (/^xprv/i.test(String(k).trim())) throw new Error('请提供 BIP32 根种子 Hex（xprv 需先解码）');
      seed = hexToBytes(String(k).trim());
      var root = bip32Master(seed);
      return bytesOut(bip85(root, String(p || '').trim() || undefined), fmt || 'hex');
    },
    dec: function (b, k, p, fmt) { return 'BIP-85 是单向派生，无解密操作'; } });

  reg({ id: 'slip10', name: 'SLIP-0010（ed25519 派生）', group: '编码', key: true, param: true, paramOptional: true,
    keyLabel: '种子（Hex，通常 64 字节）', paramLabel: "hardened 路径，如 m/0'/1'",
    info: 'SLIP-0010：ed25519 的确定性私钥派生。主密钥 = HMAC-SHA512(key="ed25519 seed", msg=种子)，子密钥 = HMAC-SHA512(key=链码, msg=0x00‖私钥‖ser32(i+2^31))，只允许 hardened。官方 ed25519 测试向量来自 SLIP-0010 文档（Test vector 1 / 2）。',
    enc: function (b, k, p, fmt) {
      var seed = hexToBytes(String(k).trim()), n = slip10Derive(seed, String(p || 'm').trim());
      return bytesOut(concatBytes(n.k, n.c), fmt || 'hex');
    },
    dec: function (b, k, p, fmt) { return 'SLIP-0010 是单向派生，无解密操作'; } });

  reg({ id: 'eip712', name: 'EIP-712（结构化数据哈希）', group: '单向哈希', key: false, param: true,
    paramLabel: 'JSON：{"primaryType":"Mail","types":{...},"data":{...}}',
    info: 'EIP-712 typed structured data：encodeType → typeHash = keccak256(encodeType)，hashStruct = keccak256(typeHash‖各成员编码)。本条目输出 hashStruct 的 32 字节 Hex（不含 \\x19\\x01 前缀与 domainSeparator）。官方向量与 encodeType 规则来自 EIP-712 规范文档示例。',
    enc: function (b, k, p, fmt) {
      var cfg;
      try { cfg = JSON.parse(String(p || (b instanceof Uint8Array ? new TextDecoder().decode(b) : b))); }
      catch (e) { throw new Error('EIP-712 参数需为合法 JSON：' + e.message); }
      if (!cfg.types || !cfg.data || !cfg.primaryType) throw new Error('缺少 types / data / primaryType');
      var hs = eip712HashStruct(cfg.primaryType, cfg.data, cfg.types);
      return bytesOut(keccak256(hs), fmt || 'hex');
    },
    dec: function () { return 'EIP-712 是单向哈希，无解密操作'; } });
})();
