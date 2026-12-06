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
 * crypto_worker.js —— 零依赖手写 Web Worker（本地线程，不需要联网）
 *
 * 血缘：沿用 dist/attic/crypto_worker.js 的协议与「只做无状态运算」原则，
 *       按当前交付包结构重做 importScripts 清单。
 *
 * 作用：把纯 CPU 密集运算（单向哈希、KDF / MAC）挪到后台线程，
 *       主线程不被卡住，页面仍可滚动 / 点击 / 取消。
 *
 * 为什么只加载这 5 个文件：
 *   - version.js / Encryption_and_decryption_logic.js / crypto_tables.js /
 *     crypto_core.js / crypto_modes.js 已注册 127 个算法，覆盖主逻辑
 *     WW_STATELESS 正则里的全部 36 个无状态算法（md5..poly1305）。
 *   - bundle-algo.js 内含 DOM 相关调用，在 Worker 里加载会抛错，故不加载；
 *     加解密类算法本就留在主线程（涉及 nonce / IV 回写等 UI 状态）。
 *
 * Worker 全局没有 window：算法文件里的 window.__xxxTest 等赋值需要落到 self，
 * 否则 ReferenceError。真实 Worker 提供 self.crypto.subtle 与 addEventListener。
 *
 * 主逻辑 wwInit() 已内置降级：file:// 下 Worker 被浏览器拦截、或加载失败、
 * 或 5s 超时，都会自动回退主线程同步执行，结果完全一致，只是期间短暂卡顿。
 *
 * 协议：{ id, algoId, op, bytes:[...], key, param, fmt }
 * 回应：{ id, ok:true, out:[...] } 或 { id, ok:false, err }
 * ============================================================ */
var window = self;   /* Worker 无 window；让算法文件的 window.xxx 落到 self */

try {
  importScripts(
    'version.js',
    'Encryption_and_decryption_logic.js',
    'crypto_tables.js',
    'crypto_core.js',
    'crypto_modes.js'
  );
} catch (e) {
  self.postMessage({ id: -1, ok: false, err: 'Worker 加载算法文件失败：' + e.message });
}

self.onmessage = function (e) {
  var m = e.data || {};
  var id = m.id;
  var reply = function (ok, payload) {
    self.postMessage(ok
      ? { id: id, ok: true, out: payload }
      : { id: id, ok: false, err: payload });
  };
  try {
    if (typeof ALGOS === 'undefined') throw new Error('算法表未加载');
    var a = null;
    for (var i = 0; i < ALGOS.length; i++) if (ALGOS[i].id === m.algoId) { a = ALGOS[i]; break; }
    if (!a) throw new Error('未知算法：' + m.algoId);
    var fn = (m.op === 'dec') ? a.dec : a.enc;
    if (typeof fn !== 'function') throw new Error('该算法不支持此操作');
    var bytes = new Uint8Array(m.bytes || []);
    var r = fn.call(a, bytes, m.key || '', m.param || '', m.fmt || 'base64');
    Promise.resolve(r).then(function (out) {
      /* 主逻辑 wwRun 收到后做 new Uint8Array(m.out)，再交给 bytesToStr：
         Uint8Array 会走 TextDecoder.decode。因此字符串结果必须先编码成 UTF-8
         字节回传，否则 hex/base64 字符串被 slice 成字符数组后会变成乱码。
         out 本身是 Uint8Array / Array 时保持原样。 */
      var payload = (typeof out === 'string')
        ? Array.prototype.slice.call(new TextEncoder().encode(out))
        : Array.prototype.slice.call(out || []);
      reply(true, payload);
    }, function (err2) {
      reply(false, (err2 && err2.message) ? err2.message : String(err2));
    });
  } catch (err) {
    reply(false, (err && err.message) ? err.message : String(err));
  }
};
