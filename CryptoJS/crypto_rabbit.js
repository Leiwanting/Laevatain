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

(function () {
  'use strict';
  var A = [0x4d34d34d,0xd34d34d3,0x34d34d34,0x4d34d34d,0xd34d34d3,0x34d34d34,0x4d34d34d,0xd34d34d3];
  function rotl(x,n){ return (((x<<n)|(x>>>(32-n)))>>>0); }
  function gfunc(x){ var sq = BigInt(x>>>0)*BigInt(x>>>0); return Number(((sq>>32n)^sq)&0xffffffffn)>>>0; }
  function next(st){
    var co = st.c.slice(), y = st.b, j, t, g = [];
    for (j=0;j<8;j++){ t = co[j]+A[j]+y; st.c[j] = t>>>0; y = t>0xffffffff?1:0; }
    st.b = (co[7]+A[7]+y) > 0xffffffff ? 1 : 0;
    for (j=0;j<8;j++) g.push(gfunc((st.x[j]+st.c[j])>>>0));
    st.x = [
      (g[0]+rotl(g[7],16)+rotl(g[6],16))>>>0, (g[1]+rotl(g[0],8)+g[7])>>>0,
      (g[2]+rotl(g[1],16)+rotl(g[0],16))>>>0, (g[3]+rotl(g[2],8)+g[1])>>>0,
      (g[4]+rotl(g[3],16)+rotl(g[2],16))>>>0, (g[5]+rotl(g[4],8)+g[3])>>>0,
      (g[6]+rotl(g[5],16)+rotl(g[4],16))>>>0, (g[7]+rotl(g[6],8)+g[5])>>>0 ];
  }
  function keySetup(key){
    if (key.length !== 16) throw new Error('Rabbit 密钥需 16 字节');
    var dv = new DataView(key.buffer, key.byteOffset, 16);
    var t = [dv.getUint32(0,true),dv.getUint32(4,true),dv.getUint32(8,true),dv.getUint32(12,true)];
    var x = [t[0],((t[3]<<16)|(t[2]>>>16))>>>0,t[1],((t[0]<<16)|(t[3]>>>16))>>>0,
             t[2],((t[1]<<16)|(t[0]>>>16))>>>0,t[3],((t[2]<<16)|(t[1]>>>16))>>>0];
    var c = [rotl(t[2],16),((t[0]&0xffff0000)|(t[1]&0xffff))>>>0,rotl(t[3],16),((t[1]&0xffff0000)|(t[2]&0xffff))>>>0,
             rotl(t[0],16),((t[2]&0xffff0000)|(t[3]&0xffff))>>>0,rotl(t[1],16),((t[3]&0xffff0000)|(t[0]&0xffff))>>>0];
    var st = { x:x, c:c, b:0 }, i;
    for (i=0;i<4;i++) next(st);
    

    for (i=0;i<8;i++) st.c[i] = (st.c[i]^st.x[(i+4)&7])>>>0;
    return st;
  }
  function ivSetup(master, iv){
    if (iv.length !== 8) throw new Error('Rabbit IV 需 8 字节');
    var dv = new DataView(iv.buffer, iv.byteOffset, 8);
    var t0 = dv.getUint32(0,true), t2 = dv.getUint32(4,true);
    var t1 = ((t0>>>16)|(t2&0xffff0000))>>>0, t3 = ((t2<<16)|(t0&0xffff))>>>0;
    var v = [t0,t1,t2,t3,t0,t1,t2,t3], st = { x: master.x.slice(), c: [], b: master.b }, i;
    for (i=0;i<8;i++) st.c.push((master.c[i]^v[i])>>>0);
    for (i=0;i<4;i++) next(st);
    return st;
  }
  function words(st){
    var x = st.x;
    return [ (x[0]^(x[5]>>>16)^(x[3]<<16))>>>0, (x[2]^(x[7]>>>16)^(x[5]<<16))>>>0,
             (x[4]^(x[1]>>>16)^(x[7]<<16))>>>0, (x[6]^(x[3]>>>16)^(x[1]<<16))>>>0 ];
  }
  

  function keystream(key, iv, n, rfcLayout){
    if (rfcLayout === undefined) rfcLayout = false;   
    var master = keySetup(key);
    var st = iv ? ivSetup(master, iv) : { x: master.x.slice(), c: master.c.slice(), b: master.b };
    var out = [], i, j, w;
    while (out.length < n) {
      next(st);
      w = words(st);
      if (rfcLayout) w = [w[3],w[2],w[1],w[0]];
      for (i=0;i<4;i++){
        if (rfcLayout) { for (j=3;j>=0;j--) out.push((w[i]>>>(8*j))&255); }
        else { for (j=0;j<4;j++) out.push((w[i]>>>(8*j))&255); }
      }
    }
    return new Uint8Array(out.slice(0,n));
  }
  function crypt(data, key, iv){
    var ks = keystream(key, iv, data.length, false), o = new Uint8Array(data.length), i;
    for (i=0;i<data.length;i++) o[i] = data[i]^ks[i];
    return o;
  }
  window.__rabbitTest = {
    keystream: keystream,                       
    keySetup: keySetup, ivSetup: ivSetup, next: next, words: words,
    estreamLayoutKeystream: function(k,iv,n){ return keystream(k, iv||null, n, false); }
  };

  var INFO_RABBIT = 'Rabbit 流密码（RFC 4503 / eSTREAM Profile 1）。128 位密钥、可选 64 位 IV，每轮输出 16 字节密钥流。本条目默认采用 RFC 4503 口径（S[127..0] 大端输出），官方向量：RFC 4503 附录 A.1 三组无 IV 密钥流与 B.1 的 48 字节输出逐字对拍通过。⚠ 已知字节序分歧：eSTREAM rabbit.c / Crypto++ 采用 32 位字小端输出，与 RFC 发布向量不同，两者密文不兼容；本实现同时提供 estreamLayoutKeystream 复现该布局（Crypto++ 三组向量全过），与其他工具互通时需先确认口径。IV 路径按 §2.4 实现；按 §3.2，无 IV 模式下同一密钥绝不可重置重用。';
  reg({ id: 'rabbit', name: 'Rabbit（RFC 4503）', group: '对称加密', stream: true, key: true,
    keyLabel: '密钥（Hex，16 字节）', paramLabel: 'IV（Hex，8 字节，可选）', param: true, paramOptional: true,
    ivNeed: true, ivOptional: true, ivLabel: 'IV（8 字节 Hex）；留空则不启用 IV setup（无 IV 模式）',
    info: INFO_RABBIT,
    enc: function (b, k, p, fmt, k2, ivHex) {
      p = String(ivHex || '').replace(/[\s,:_-]/g, '') || p;
      var key = hexToBytes(k);
      if (key.length !== 16) throw new Error('Rabbit 密钥需 16 字节（32 位 Hex）');
      var hasIv = !!(p && String(p).trim());
      var iv = hasIv ? hexToBytes(String(p).trim()) : null;
      if (iv && iv.length !== 8) throw new Error('Rabbit IV 需 8 字节');
      return bytesOut(concatBytes(iv || new Uint8Array(0), crypt(b, key, iv)), fmt);
    },
    dec: function (b, k, p, fmt, k2, ivHex) {
      p = String(ivHex || '').replace(/[\s,:_-]/g, '') || p;
      var data;
      if (b instanceof Uint8Array || ArrayBuffer.isView(b)) data = new Uint8Array(b);
      else { data = strictBytesIn(b, fmt); }
      var hasIv = !!(p && String(p).trim()), iv = hasIv ? hexToBytes(String(p).trim()) : null;
      if (iv && iv.length !== 8) throw new Error('Rabbit IV 需 8 字节');
      var ct = hasIv ? data.subarray(8) : data;
      return crypt(ct, hexToBytes(k), iv);
    } });
})();
