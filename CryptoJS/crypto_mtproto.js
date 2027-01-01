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
  if (typeof ALGOS === 'undefined') return;
  function G(n) { return (typeof window !== 'undefined' ? window : globalThis)[n]; }

  
  function hexToB(s) {
    return G('hexToBytes')(String(s || '').replace(/[\s,:]/g, ''));
  }
  function bToHex(b) {
    var h = '', i, c;
    for (i = 0; i < b.length; i++) { c = b[i].toString(16); h += c.length < 2 ? '0' + c : c; }
    return h;
  }
  function out(b, fmt) { return G('bytesOut')(b, fmt); }
  function inB(b) {
    if (b instanceof Uint8Array || ArrayBuffer.isView(b)) {
      return new Uint8Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
    }
    return G('strToBytes')(String(b === undefined || b === null ? '' : b));
  }
  function cat() {
    var i, n = 0; for (i = 0; i < arguments.length; i++) n += arguments[i].length;
    var o = new Uint8Array(n), p = 0;
    for (i = 0; i < arguments.length; i++) { o.set(arguments[i], p); p += arguments[i].length; }
    return o;
  }
  function sha256(b) { return G('sha256Bytes')(b); }
  function sha1(b) {
    var o = G('OTP');
    if (o && o.sha1Bytes) return o.sha1Bytes(b);
    throw new Error('SHA-1 不可用');
  }
  function rnd(n) {
    var b = new Uint8Array(n);
    return lsctRandomBytes(n);
  }
  
  function le64(v) {
    var o = new Uint8Array(8), lo = v % 4294967296, hi = Math.floor(v / 4294967296), i;
    for (i = 0; i < 4; i++) { o[i] = lo & 255; lo = Math.floor(lo / 256); }
    for (i = 4; i < 8; i++) { o[i] = hi & 255; hi = Math.floor(hi / 256); }
    return o;
  }
  function le64rand() {
    var b = rnd(8), v = 0n, i;
    for (i = 7; i >= 0; i--) v = (v << 8n) | BigInt(b[i]);
    return v;   
  }
  function le32(v) {
    var o = new Uint8Array(4);
    o[0] = v & 255; o[1] = (v >>> 8) & 255; o[2] = (v >>> 16) & 255; o[3] = (v >>> 24) & 255;
    return o;
  }
  function rdU64(b, off) {
    var v = 0n, i;
    for (i = 7; i >= 0; i--) v = (v << 8n) | BigInt(b[off + i]);
    return v;
  }
  function rdI32(b, off) {
    return (b[off] | (b[off + 1] << 8) | (b[off + 2] << 16) | (b[off + 3] << 24)) | 0;
  }

  
  function calcKey(authKey, msgKey, client) {
    if (authKey.length !== 256) throw new Error('auth_key 必须是 256 字节（512 位 Hex）');
    if (msgKey.length !== 16) throw new Error('msg_key 必须是 16 字节（32 位 Hex）');
    var x = client ? 0 : 8;
    var a = sha256(cat(msgKey, authKey.subarray(x, x + 36)));
    var b = sha256(cat(authKey.subarray(x + 40, x + 76), msgKey));
    var aesKey = cat(a.subarray(0, 8), b.subarray(8, 24), a.subarray(24, 32));
    var aesIv = cat(b.subarray(0, 8), a.subarray(8, 24), b.subarray(24, 32));
    return { key: aesKey, iv: aesIv };
  }
  

  function authKeyId(authKey) {
    return sha1(authKey).subarray(12, 20);
  }

  function igeEnc(plain, aes, iv) {
    var n = plain.length;
    if (n === 0 || n % 16 !== 0) throw new Error('IGE 输入必须是 16 的倍数');
    var outp = new Uint8Array(n);
    var cp = iv.subarray(0, 16).slice(), xp = iv.subarray(16, 32).slice();
    var x = new Uint8Array(16), y, C, P, i, j;
    for (i = 0; i < n; i += 16) {
      P = plain.subarray(i, i + 16);
      for (j = 0; j < 16; j++) x[j] = P[j] ^ cp[j];
      y = aes.enc(x);
      C = new Uint8Array(16);
      for (j = 0; j < 16; j++) C[j] = y[j] ^ xp[j];
      outp.set(C, i);
      cp = C; xp = P.slice();
    }
    return outp;
  }
  function igeDec(cipher, aes, iv) {
    var n = cipher.length;
    if (n === 0 || n % 16 !== 0) throw new Error('IGE 密文必须是 16 的倍数');
    var outp = new Uint8Array(n);
    var cp = iv.subarray(0, 16).slice(), xp = iv.subarray(16, 32).slice();
    var x = new Uint8Array(16), y, C, P, i, j;
    for (i = 0; i < n; i += 16) {
      C = cipher.subarray(i, i + 16);
      for (j = 0; j < 16; j++) x[j] = C[j] ^ xp[j];
      y = aes.dec(x);
      P = new Uint8Array(16);
      for (j = 0; j < 16; j++) P[j] = y[j] ^ cp[j];
      outp.set(P, i);
      cp = C.slice(); xp = P;
    }
    return outp;
  }

  
  function buildPayload(salt, sessionId, msgId, seqNo, data) {
    
    var head = new Uint8Array(32);
    head.set(salt, 0); head.set(sessionId, 8); head.set(msgId, 16);
    head.set(le32(seqNo), 24); head.set(le32(data.length), 28);
    return cat(head, data);
  }
  
  function paddingLen(total) {
    var p = -((total + 12) % 16) + 16;
    
    p = (16 - ((total + 12) % 16)) % 16 + 12;
    return p;
  }

  
  function mtprotoEncrypt(authKeyHex, dataBytes, opts) {
    opts = opts || {};
    var ak = hexToB(authKeyHex);
    if (ak.length !== 256) throw new Error('auth_key 必须是 256 字节（512 位 Hex）');
    var client = opts.client !== false;
    var x = client ? 0 : 8;
    var salt = opts.salt || le64randHex();
    var sess = opts.session || le64randHex();
    var mid = opts.msgId || le64randHex();
    var seq = (opts.seqNo === undefined || opts.seqNo === null) ? 0 : opts.seqNo;
    var saltB = typeof salt === 'string' ? hexToB(salt) : salt;
    var sessB = typeof sess === 'string' ? hexToB(sess) : sess;
    var midB = typeof mid === 'string' ? hexToB(mid) : mid;
    if (saltB.length !== 8 || sessB.length !== 8 || midB.length !== 8) {
      throw new Error('salt / session_id / msg_id 必须各 8 字节 Hex');
    }
    var payload = buildPayload(saltB, sessB, midB, seq, dataBytes);
    var pad = opts.padding ? hexToB(opts.padding) : rnd(paddingLen(payload.length));
    if (pad.length < 12 || pad.length > 1024) throw new Error('padding 必须 12..1024 字节，当前 ' + pad.length);
    if ((payload.length + pad.length) % 16 !== 0) throw new Error('payload+padding 必须是 16 的倍数，当前 ' + (payload.length + pad.length));
    var msgKey = sha256(cat(ak.subarray(88 + x, 88 + x + 32), payload, pad)).subarray(8, 24);
    var k = calcKey(ak, msgKey, client);
    var aes = G('aesMakeBlockFn')(k.key);
    var ct = igeEnc(cat(payload, pad), aes, k.iv);
    var kid = authKeyId(ak);
    return {
      blob: cat(kid, msgKey, ct), msgKey: msgKey, aesKey: k.key, aesIv: k.iv,
      salt: saltB, session: sessB, msgId: midB, seqNo: seq,
      padding: pad, payload: payload
    };
  }
  function le64randHex() { return bToHex(rnd(8)); }

  function mtprotoDecrypt(authKeyHex, blobBytes, client) {
    var ak = hexToB(authKeyHex);
    if (ak.length !== 256) throw new Error('auth_key 必须是 256 字节（512 位 Hex）');
    if (blobBytes.length < 24) throw new Error('报文至少 24 字节（auth_key_id+msg_key）');
    if ((blobBytes.length - 24) % 16 !== 0) throw new Error('密文部分必须是 16 的倍数');
    var x = client ? 0 : 8;
    var kid = blobBytes.subarray(0, 8);
    var msgKey = blobBytes.subarray(8, 24);
    var k = calcKey(ak, msgKey, client);
    var aes = G('aesMakeBlockFn')(k.key);
    var body = igeDec(blobBytes.subarray(24), aes, k.iv);
    var check = sha256(cat(ak.subarray(88 + x, 88 + x + 32), body)).subarray(8, 24);
    var ok = bToHex(check) === bToHex(msgKey);
    

    if (!ok) {
      return { ok: false, authKeyId: kid, msgKey: msgKey, aesKey: k.key, aesIv: k.iv,
        salt: null, session: null, msgId: null, seqNo: 0, dlen: 0,
        data: new Uint8Array(0), padding: new Uint8Array(0), body: body };
    }
    if (body.length < 32) throw new Error('解密后长度不足 32 字节（内部头）');
    var dlen = rdI32(body, 28);
    if (dlen < 0 || 32 + dlen > body.length) throw new Error('msg_length 越界：' + dlen);
    return {
      ok: true, authKeyId: kid, msgKey: msgKey, aesKey: k.key, aesIv: k.iv,
      salt: body.subarray(0, 8), session: body.subarray(8, 16),
      msgId: body.subarray(16, 24), seqNo: rdI32(body, 24),
      dlen: dlen, data: body.subarray(32, 32 + dlen),
      padding: body.subarray(32 + dlen), body: body
    };
  }

  function calcKeyV1(authKey, msgKey, client) {
    if (authKey.length !== 256) throw new Error('auth_key 必须是 256 字节（512 位 Hex）');
    if (msgKey.length !== 16) throw new Error('msg_key 必须是 16 字节（32 位 Hex）');
    var x = client ? 0 : 8;
    var a = sha1(cat(msgKey, authKey.subarray(x, x + 32)));
    var b = sha1(cat(authKey.subarray(x + 32, x + 48), msgKey, authKey.subarray(x + 48, x + 64)));
    var c = sha1(cat(authKey.subarray(x + 64, x + 96), msgKey));
    var d = sha1(cat(msgKey, authKey.subarray(x + 96, x + 128)));
    var aesKey = cat(a.subarray(0, 8), b.subarray(8, 20), c.subarray(4, 16));
    var aesIv = cat(a.subarray(8, 20), b.subarray(0, 8), c.subarray(16, 20), d.subarray(0, 8));
    return { key: aesKey, iv: aesIv };
  }
  
  function paddingLenV1(total) { return (16 - (total % 16)) % 16; }

  function mtproto1Encrypt(authKeyHex, dataBytes, opts) {
    opts = opts || {};
    var ak = hexToB(authKeyHex);
    if (ak.length !== 256) throw new Error('auth_key 必须是 256 字节（512 位 Hex）');
    var client = opts.client !== false;
    var salt = opts.salt || le64randHex();
    var sess = opts.session || le64randHex();
    var mid = opts.msgId || le64randHex();
    var seq = (opts.seqNo === undefined || opts.seqNo === null) ? 0 : opts.seqNo;
    var saltB = typeof salt === 'string' ? hexToB(salt) : salt;
    var sessB = typeof sess === 'string' ? hexToB(sess) : sess;
    var midB = typeof mid === 'string' ? hexToB(mid) : mid;
    if (saltB.length !== 8 || sessB.length !== 8 || midB.length !== 8) {
      throw new Error('salt / session_id / msg_id 必须各 8 字节 Hex');
    }
    var payload = buildPayload(saltB, sessB, midB, seq, dataBytes);
    var pad = opts.padding ? hexToB(opts.padding) : rnd(paddingLenV1(payload.length));
    if (pad.length < 0 || pad.length > 15) throw new Error('MTProto 1.0 的 padding 必须 0..15 字节，当前 ' + pad.length);
    if ((payload.length + pad.length) % 16 !== 0) {
      throw new Error('payload+padding 必须是 16 的倍数，当前 ' + (payload.length + pad.length));
    }
    
    var msgKey = sha1(payload).subarray(4, 20);
    var k = calcKeyV1(ak, msgKey, client);
    var aes = G('aesMakeBlockFn')(k.key);
    var ct = igeEnc(cat(payload, pad), aes, k.iv);
    return {
      blob: cat(authKeyId(ak), msgKey, ct), msgKey: msgKey, aesKey: k.key, aesIv: k.iv,
      salt: saltB, session: sessB, msgId: midB, seqNo: seq, padding: pad, payload: payload
    };
  }

  function mtproto1Decrypt(authKeyHex, blobBytes, client) {
    var ak = hexToB(authKeyHex);
    if (ak.length !== 256) throw new Error('auth_key 必须是 256 字节（512 位 Hex）');
    if (blobBytes.length < 24) throw new Error('报文至少 24 字节（auth_key_id+msg_key）');
    if ((blobBytes.length - 24) % 16 !== 0) throw new Error('密文部分必须是 16 的倍数');
    var kid = blobBytes.subarray(0, 8);
    var msgKey = blobBytes.subarray(8, 24);
    var k = calcKeyV1(ak, msgKey, client);
    var aes = G('aesMakeBlockFn')(k.key);
    var body = igeDec(blobBytes.subarray(24), aes, k.iv);
    if (body.length < 32) {
      return { ok: false, authKeyId: kid, msgKey: msgKey, aesKey: k.key, aesIv: k.iv,
        salt: null, session: null, msgId: null, seqNo: 0, dlen: 0,
        data: new Uint8Array(0), padding: new Uint8Array(0), body: body };
    }
    var dlen = rdI32(body, 28);
    if (dlen < 0 || 32 + dlen > body.length) {
      return { ok: false, authKeyId: kid, msgKey: msgKey, aesKey: k.key, aesIv: k.iv,
        salt: null, session: null, msgId: null, seqNo: 0, dlen: dlen,
        data: new Uint8Array(0), padding: new Uint8Array(0), body: body };
    }
    
    var check = sha1(body.subarray(0, 32 + dlen)).subarray(4, 20);
    var ok = bToHex(check) === bToHex(msgKey);
    if (!ok) {
      return { ok: false, authKeyId: kid, msgKey: msgKey, aesKey: k.key, aesIv: k.iv,
        salt: null, session: null, msgId: null, seqNo: 0, dlen: dlen,
        data: new Uint8Array(0), padding: new Uint8Array(0), body: body };
    }
    return {
      ok: true, authKeyId: kid, msgKey: msgKey, aesKey: k.key, aesIv: k.iv,
      salt: body.subarray(0, 8), session: body.subarray(8, 16),
      msgId: body.subarray(16, 24), seqNo: rdI32(body, 24),
      dlen: dlen, data: body.subarray(32, 32 + dlen),
      padding: body.subarray(32 + dlen), body: body
    };
  }

  function splitParams(p) {
    return String(p === undefined || p === null ? '' : p).split(',').map(function (s) { return String(s).trim(); });
  }
  function isHexStr(s) { return /^[0-9a-fA-F]*$/.test(s) && s.length % 2 === 0; }

  function b64ToB(s) {
    var bin = G('atob')(s);
    var o = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) o[i] = bin.charCodeAt(i) & 0xff;
    return o;
  }
  function flexToB(s, what) {
    var raw = String(s === undefined || s === null ? '' : s).replace(/[\s,:]/g, '');
    if (raw === '') throw new Error(what + '为空');
    if (isHexStr(raw)) return hexToB(raw);
    if (/^[A-Za-z0-9+/]+={0,2}$/.test(raw)) {
      try { return b64ToB(raw); } catch (e) {  }
    }
    throw new Error(what + '既不是合法 Hex 也不是合法 Base64。'
      + '若手上是抓包数据，请确认取的是完整报文：auth_key_id(8字节)‖msg_key(16字节)‖密文。');
  }

  
  ALGOS.push({
    id: 'mtproto-enc', name: 'MTProto 2.0 消息加密（Telegram）', group: '对称加密',
    key: true, param: true,
    keyLabel: 'auth_key（256 字节 Hex = 512 位）',
    paramLabel: '方向 c|s,数据格式 hex|text（salt/session_id/msg_id/seq_no/padding 无需填，自动生成）',
    info: "Telegram MTProto 2.0 报文加密：payload 补 padding 后算 msg_key="
      + "SHA256(auth_key[88+x:120+x]‖payload‖padding)[8:24]，aes_key/aes_iv 由两个"
      + "SHA-256 拼出，密文=AES-256-IGE。x=0 客户端/8 服务端。输出 auth_key_id‖msg_key‖密文。\n"
      + "【salt / session_id / msg_id / seq_no 不用填，也填不出来】这四项是【加密前的内部"
      + "头】，被一起加密进密文里——抓包数据里看不到它们，解密后才能看到。加密时留空即由"
      + "工具自动生成；想复现某条官方测试向量时才需要显式指定，此时按「方向,格式,salt,"
      + "session_id,msg_id,seq_no,padding」七段填。",
    enc: function (b, k, p, fmt) {
      var a = splitParams(p);
      var client = (a[0] || 'c').toLowerCase() !== 's';
      var asHex = (a[1] || 'text').toLowerCase() === 'hex';
      var data = asHex ? new Uint8Array(0) : inB(b);
      if (asHex) {
        var raw = String(b === undefined || b === null ? '' : b).replace(/[\s,:]/g, '');
        
        if (raw !== '' && !isHexStr(raw)) throw new Error('数据格式选了 hex，但明文框不是合法 Hex');
        data = raw === '' ? new Uint8Array(0) : hexToB(raw);
      }
      var opts = { client: client };
      if (a[2]) opts.salt = a[2];
      if (a[3]) opts.session = a[3];
      if (a[4]) opts.msgId = a[4];
      if (a[5] !== undefined && a[5] !== '') opts.seqNo = parseInt(a[5], 10) | 0;
      if (a[6]) opts.padding = a[6];
      var r = mtprotoEncrypt(k, data, opts);
      return out(r.blob, fmt);
    }
  });

  
  ALGOS.push({
    id: 'mtproto-dec', name: 'MTProto 2.0 消息解密（Telegram）', group: '对称加密',
    key: true, param: true,
    keyLabel: 'auth_key（256 字节 Hex = 512 位）',
    paramLabel: '方向 c|s（可留空：留空则两个方向都试，自动判定）',
    info: "MTProto 2.0 报文解密：输入 auth_key_id‖msg_key‖密文（Hex 或 Base64 均可），"
      + "由 auth_key 派生 aes_key/aes_iv，IGE 解密后重算 msg_key 校验完整性，再解出 "
      + "salt、session_id、msg_id、seq_no、data、padding。"
      + "【解密只需要三样东西】① auth_key（256 字节 Hex）——这是客户端与服务端的长期"
      + "共享密钥，无法从报文里推出，必须从客户端侧取得；② 完整报文——必须含开头的 "
      + "auth_key_id(8字节)‖msg_key(16字节)，只截取中间的密文段无法解密；③ 方向 c/s，"
      + "留空会自动两个方向都试。salt / session_id / msg_id / seq_no 是【加密前的内部头】，"
      + "被一起加密进密文，抓包里看不到——解密成功后由工具自动解出并逐项列出，无需提前填，"
      + "也无处可找。",
    dec: function (s, k, p, fmt) {
      var a = splitParams(p);
      var asked = (a[0] || '').toLowerCase();
      var blob = flexToB(s, '待解密报文');
      

      var usedClient, r;
      if (asked === 'c' || asked === 's') {
        usedClient = (asked === 'c');
        r = mtprotoDecrypt(k, blob, usedClient);
      } else {
        var rc = mtprotoDecrypt(k, blob, true);
        if (rc.ok) { r = rc; usedClient = true; }
        else { r = mtprotoDecrypt(k, blob, false); usedClient = false; if (!r.ok) r = rc; }
      }
      var autoDir = (asked !== 'c' && asked !== 's');
      var preview = '';
      try { preview = new TextDecoder('utf-8', { fatal: false }).decode(r.data); } catch (e) { preview = '(非 UTF-8)'; }
      var head = 'msg_key 校验：' + (r.ok ? '✓ 通过' : '✗ 失败') + '\n'
        + '方向        : ' + (usedClient ? 'c（客户端→服务端）' : 's（服务端→客户端）')
        + (autoDir ? '（已自动探测）' : '（按参数栏指定）') + '\n'
        + 'auth_key_id : ' + bToHex(r.authKeyId) + '\n'
        + 'msg_key     : ' + bToHex(r.msgKey) + '\n'
        + 'aes_key     : ' + bToHex(r.aesKey) + '\n'
        + 'aes_iv      : ' + bToHex(r.aesIv) + '\n';
      if (!r.ok) {
        var idOk = bToHex(r.authKeyId) === bToHex(G('OTP').sha1Bytes(hexToB(k)).subarray(12, 20));
        return head + '—— 校验未通过，后续字段已停止解析（解密出的内容是无效的）\n'
          + (idOk ? '报文里的 auth_key_id 与当前 auth_key 对得上，说明 auth_key 正确；'
                  + '两个方向都试过了仍失败，通常是报文不完整或 mid-server 的 auth_key 不同。\n'
                  + '请确认：报文必须含开头的 auth_key_id(8字节)‖msg_key(16字节)，'
                  + '只粘中间的密文段无法解密。'
                  : '报文里的 auth_key_id 与当前 auth_key 【对不上】，说明 auth_key 填错了，'
                    + '或这报文属于另一个 session。');
      }
      var txt = head
        + 'salt        : ' + bToHex(r.salt) + '\n'
        + 'session_id  : ' + bToHex(r.session) + '\n'
        + 'msg_id      : ' + bToHex(r.msgId) + '  (' + (rdU64(r.msgId, 0) >> 32n).toString() + ' 秒)\n'
        + 'seq_no      : ' + r.seqNo + '\n'
        + 'msg_length  : ' + r.dlen + '\n'
        + 'padding     : ' + r.padding.length + ' 字节\n'
        + 'data(hex)   : ' + bToHex(r.data) + '\n'
        + 'data(utf8)  : ' + preview;
      return txt;
    }
  });

  
  ALGOS.push({
    id: 'mtproto-kdf', name: 'MTProto 2.0 密钥派生（auth_key+msg_key→aes_key/aes_iv）', group: '密钥派生',
    key: true, param: true,
    keyLabel: 'auth_key（256 字节 Hex = 512 位）',
    paramLabel: '方向 c|s（默认 c）',
    info: "MTProto 2.0 的 KDF：a=SHA256(msg_key‖auth_key[x:x+36])，b=SHA256("
      + "auth_key[x+40:x+76]‖msg_key)；aes_key=a[0:8]‖b[8:24]‖a[24:32]，"
      + "aes_iv=b[0:8]‖a[8:24]‖b[24:32]。x=0/8。输出 aes_key‖aes_iv。",
    enc: function (b, k, p, fmt) {
      var a = splitParams(p);
      var client = (a[0] || 'c').toLowerCase() !== 's';
      var raw = String(b === undefined || b === null ? '' : b).replace(/[\s,:]/g, '');
      if (!isHexStr(raw)) throw new Error('msg_key 必须是 16 字节 Hex（32 位）');
      var r = calcKey(hexToB(k), hexToB(raw), client);
      return out(cat(r.key, r.iv), fmt);
    }
  });

  
  function encInput(b, a) {
    var asHex = (a[1] || 'text').toLowerCase() === 'hex';
    if (!asHex) return inB(b);
    var raw = String(b === undefined || b === null ? '' : b).replace(/[\s,:]/g, '');
    
    if (raw !== '' && !isHexStr(raw)) throw new Error('数据格式选了 hex，但明文框不是合法 Hex');
    return raw === '' ? new Uint8Array(0) : hexToB(raw);
  }
  function encOpts(a) {
    var o = { client: (a[0] || 'c').toLowerCase() !== 's' };
    if (a[2]) o.salt = a[2];
    if (a[3]) o.session = a[3];
    if (a[4]) o.msgId = a[4];
    if (a[5] !== undefined && a[5] !== '') o.seqNo = parseInt(a[5], 10) | 0;
    if (a[6]) o.padding = a[6];
    return o;
  }
  function decReport(r, extra) {
    var preview = '';
    try { preview = new TextDecoder('utf-8', { fatal: false }).decode(r.data); } catch (e) { preview = '(非 UTF-8)'; }
    var head = 'msg_key 校验：' + (r.ok ? '✓ 通过' : '✗ 失败（方向或 auth_key 不对）') + '\n'
      + 'auth_key_id : ' + bToHex(r.authKeyId) + '\n'
      + 'msg_key     : ' + bToHex(r.msgKey) + '\n'
      + 'aes_key     : ' + bToHex(r.aesKey) + '\n'
      + 'aes_iv      : ' + bToHex(r.aesIv) + '\n' + (extra || '');
    if (!r.ok) {
      return head + '—— 校验未通过，后续字段已停止解析（解密出的内容是无效的）\n'
        + '提示：把方向参数 c/s 换一下再试；两个方向都失败则是 auth_key 不对。';
    }
    return head
      + 'salt        : ' + bToHex(r.salt) + '\n'
      + 'session_id  : ' + bToHex(r.session) + '\n'
      + 'msg_id      : ' + bToHex(r.msgId) + '\n'
      + 'seq_no      : ' + r.seqNo + '\n'
      + 'msg_length  : ' + r.dlen + '\n'
      + 'padding     : ' + r.padding.length + ' 字节\n'
      + 'data(hex)   : ' + bToHex(r.data) + '\n'
      + 'data(utf8)  : ' + preview;
  }

  ALGOS.push({
    id: 'mtproto-parse', name: 'MTProto 报文结构解析（Telegram，不解密）', group: '对称加密',
    key: false, param: false,
    info: "把抓到的 MTProto 报文（Hex 或 Base64 均可）按字节分段标注："
      + "auth_key_id(8字节)‖msg_key(16字节)‖密文(N×16字节)。"
      + "若开头多了 4 或 8 字节（TCP 传输层的长度前缀 / 包序号），会自动识别并跳过。"
      + "【本条目不解密、也不需要 auth_key】，只回答三件事：报文各段在哪、"
      + "抓得完不完整、要解密还差哪几样。",
    enc: function (b) {
      var blob = flexToB(b, '报文');
      var total = blob.length;
      var L = ['报文总长   : ' + total + ' 字节'];
      if (total < 24) {
        L.push('—— 太短：一条完整 MTProto 报文至少 24 字节'
          + '（auth_key_id 8 字节 + msg_key 16 字节），当前只有 ' + total + ' 字节。');
        L.push('请确认抓的是完整报文，而不是从中间截取的一段。');
        return L.join('\n');
      }
      

      var cands = [];
      [0, 4, 8].forEach(function (off) {
        if (total - off < 24) return;
        if ((total - off - 24) % 16 === 0) cands.push(off);
      });
      var off = cands.length ? cands[0] : 0;
      var ctLen = total - off - 24;
      var aligned = (total - off - 24) % 16 === 0;

      if (off !== 0) {
        L.push('传输层前缀 : ' + off + ' 字节 —— ' + bToHex(blob.subarray(0, off))
          + '（疑似长度/序号，已跳过）');
      } else {
        L.push('传输层前缀 : 无（报文直接从 auth_key_id 开始）');
      }
      var kid = blob.subarray(off, off + 8);
      var mk = blob.subarray(off + 8, off + 24);
      L.push('');
      L.push('[' + off + '..' + (off + 8) + ')      auth_key_id : ' + bToHex(kid));
      L.push('[' + (off + 8) + '..' + (off + 24) + ')     msg_key     : ' + bToHex(mk));
      L.push('[' + (off + 24) + '..' + total + ')   密文        : ' + ctLen + ' 字节 = '
        + (ctLen / 16) + ' 个 16 字节块' + (aligned ? ' ✓' : ' ✗ 不是 16 的倍数'));
      if (cands.length > 1) {
        L.push('            （偏移 ' + cands.join(' / ') + ' 都满足 16 字节对齐，'
          + '默认取 ' + off + '；若解密失败可换另一个）');
      }
      L.push('');
      if (!aligned) {
        L.push('⚠ 密文长度不是 16 的倍数，报文多半【截取不完整】或被截断。');
        L.push('  IGE 模式要求密文必须是 16 字节的整数倍。请回到抓包工具重新取完整报文，');
        L.push('  确认是从 auth_key_id 那 8 字节开始、到报文末尾结束。');
        return L.join('\n');
      }
      L.push('结构完整 ✓ —— 可以拿去解密了。');
      L.push('');
      L.push('还差什么（这两样报文里都没有）：');
      L.push('  ① auth_key（256 字节 Hex）—— 客户端与服务端的长期共享密钥，');
      L.push('     【抓包拿不到】，必须从客户端侧取得（tdata 导出、已登录客户端内存等）。');
      L.push('     拿到后可用 auth_key_id 反查：auth_key_id = SHA1(auth_key)[12:20]，');
      L.push('     与本条目输出的 auth_key_id 比对，一致才说明找对了 key。');
      L.push('  ② 方向 c/s —— 可选，留空会自动两个方向都试。');
      L.push('');
      L.push('下一步：选「MTProto 2.0 消息解密」条目，auth_key 填 ①，'
        + '这段报文原样粘进输入框即可。');
      L.push('');
      L.push('（salt / session_id / msg_id / seq_no 不用找——它们是加密前的内部头，');
      L.push('  被一起加密在密文里，解密成功后工具会自动解出来。）');
      return L.join('\n');
    }
  });

  
  ALGOS.push({
    id: 'mtproto1-enc', name: 'MTProto 1.0 消息加密（Telegram，已废弃）', group: '对称加密',
    key: true, param: true,
    keyLabel: 'auth_key（256 字节 Hex = 512 位）',
    paramLabel: '方向 c|s,数据格式 hex|text,salt,session_id,msg_id,seq_no,padding（后五项可留空自动生成）',
    info: "MTProto 1.0 报文加密（官方已废弃，仅用于兼容验证）：msg_key=SHA1(payload)[4:20]"
      + "不含 padding，padding 仅 0..15 字节，aes_key/aes_iv 由四个 SHA-1 拼出，"
      + "密文=AES-256-IGE。安全性弱于 2.0，勿用于真实通信。",
    enc: function (b, k, p, fmt) {
      var a = splitParams(p);
      var r = mtproto1Encrypt(k, encInput(b, a), encOpts(a));
      return out(r.blob, fmt);
    }
  });

  
  ALGOS.push({
    id: 'mtproto1-dec', name: 'MTProto 1.0 消息解密（Telegram，已废弃）', group: '对称加密',
    key: true, param: true,
    keyLabel: 'auth_key（256 字节 Hex = 512 位）',
    paramLabel: '方向 c|s（客户端发出的填 c，服务端回的填 s）',
    info: "MTProto 1.0 报文解密：由 auth_key 派生 aes_key/aes_iv，IGE 解密后重算"
      + "msg_key=SHA1(payload)[4:20] 校验（padding 不参与校验）。方向 c/s 填反会"
      + "校验失败，可据此判断方向。",
    dec: function (s, k, p, fmt) {
      var a = splitParams(p);
      var asked = (a[0] || '').toLowerCase();
      var blob = flexToB(s, '待解密报文');
      

      var usedClient, r;
      if (asked === 'c' || asked === 's') {
        usedClient = (asked === 'c');
        r = mtproto1Decrypt(k, blob, usedClient);
      } else {
        var rc = mtproto1Decrypt(k, blob, true);
        if (rc.ok) { r = rc; usedClient = true; }
        else { r = mtproto1Decrypt(k, blob, false); usedClient = false; if (!r.ok) r = rc; }
      }
      return decReport(r, '方向        : ' + (usedClient ? 'c（客户端→服务端）' : 's（服务端→客户端）')
        + (asked === 'c' || asked === 's' ? '（按参数栏指定）' : '（已自动探测）') + '\n');
    }
  });

  
  ALGOS.push({
    id: 'mtproto1-kdf', name: 'MTProto 1.0 密钥派生（auth_key+msg_key→aes_key/aes_iv）', group: '密钥派生',
    key: true, param: true,
    keyLabel: 'auth_key（256 字节 Hex = 512 位）',
    paramLabel: '方向 c|s（默认 c）',
    info: "MTProto 1.0 的 KDF（已废弃，仅兼容验证）：四个 SHA-1 由 msg_key 与"
      + "auth_key 四段交叉拼出；aes_key=a[0:8]‖b[8:20]‖c[4:16]，"
      + "aes_iv=a[8:20]‖b[0:8]‖c[16:20]‖d[0:8]，x=0/8。输出 aes_key‖aes_iv。",
    enc: function (b, k, p, fmt) {
      var a = splitParams(p);
      var client = (a[0] || 'c').toLowerCase() !== 's';
      var raw = String(b === undefined || b === null ? '' : b).replace(/[\s,:]/g, '');
      if (!isHexStr(raw)) throw new Error('msg_key 必须是 16 字节 Hex（32 位）');
      var r = calcKeyV1(hexToB(k), hexToB(raw), client);
      return out(cat(r.key, r.iv), fmt);
    }
  });

  
  ALGOS.push({
    id: 'mtproto-authkeyid', name: 'Telegram auth_key_id（auth_key→密钥标识）', group: '单向哈希',
    key: true, param: false,
    keyLabel: 'auth_key（256 字节 Hex = 512 位）',
    info: "auth_key_id = SHA1(auth_key)[12:20]（低 64 位）。官方规定 2.0 这里"
      + "【仍然用 SHA-1】，因为密钥标识要与协议版本无关。附带输出 aux_hash="
      + "SHA1(auth_key)[0:8]。已与 telethon 的 AuthKey 类交叉验证。",
    enc: function (b, k, p, fmt) {
      var ak = hexToB(k);
      if (ak.length !== 256) throw new Error('auth_key 必须是 256 字节（512 位 Hex）');
      var d = sha1(ak);
      return 'auth_key_id : ' + bToHex(d.subarray(12, 20)) + '\n'
        + 'aux_hash    : ' + bToHex(d.subarray(0, 8)) + '\n'
        + 'sha1(全)    : ' + bToHex(d) + '\n'
        + 'auth_key_id(bytesOut): ' + out(d.subarray(12, 20), fmt);
    }
  });

  if (typeof window !== 'undefined') {
    window.MTPROTO = {
      calcKey: calcKey, encrypt: mtprotoEncrypt, decrypt: mtprotoDecrypt,
      calcKeyV1: calcKeyV1, encryptV1: mtproto1Encrypt, decryptV1: mtproto1Decrypt,
      igeEnc: igeEnc, igeDec: igeDec, authKeyId: authKeyId
    };
  }
})();
