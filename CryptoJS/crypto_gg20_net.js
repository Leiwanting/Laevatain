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

(function (G) {
  'use strict';

  
  function enc(v) {
    if (typeof v === 'bigint') return { $b: v.toString() };
    if (Array.isArray(v)) return v.map(enc);
    if (v && typeof v === 'object') {
      var o = {};
      Object.keys(v).sort().forEach(function (k) { o[k] = enc(v[k]); });
      return o;
    }
    return v;
  }
  function dec(v) {
    if (Array.isArray(v)) return v.map(dec);
    if (v && typeof v === 'object') {
      if (Object.prototype.hasOwnProperty.call(v, '$b')) return BigInt(v.$b);
      var o = {};
      Object.keys(v).forEach(function (k) { o[k] = dec(v[k]); });
      return o;
    }
    return v;
  }
  function canon(v) { return JSON.stringify(enc(v)); }
  function syncSha512(bytes) {
    if (typeof sha512Digest === 'function') return sha512Digest(bytes);
    if (typeof GG18_SHA512_SYNC === 'function') return GG18_SHA512_SYNC(bytes);
    throw new Error('缺少同步 SHA-512 实现');
  }
  function sha(text) {
    var d = syncSha512(new TextEncoder().encode(text)), h = '';
    for (var i = 0; i < d.length; i++) h += d[i].toString(16).padStart(2, '0');
    return h;
  }
  function digest(payload) { return sha(canon(payload)); }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  
  function abort(phase, party, why) {
    var e = new Error('[CGGMP21 abort] phase=' + phase + ' party=' + party + ' :: ' + why);
    e.code = 'CGGMP_ABORT'; e.phase = phase; e.party = party; e.why = why;
    throw e;
  }

  
  function loopback(opts) {
    opts = opts || {};
    var inboxes = [];
    return {
      kind: 'loopback',
      register: function (box) { inboxes.push(box); },
      send: function (msg) {
        var m = clone(msg);
        
        if (typeof opts.tamper === 'function') m = opts.tamper(m) || m;
        for (var i = 0; i < inboxes.length; i++) inboxes[i].push(clone(m));
      },
      close: function () { inboxes.length = 0; }
    };
  }
  function broadcastChannel(sid) {
    if (typeof BroadcastChannel === 'undefined') throw new Error('当前环境不支持 BroadcastChannel');
    var ch = new BroadcastChannel('cggmp21-' + sid), inboxes = [];
    ch.onmessage = function (ev) {
      var m = ev.data;
      for (var i = 0; i < inboxes.length; i++) inboxes[i].push(clone(m));
    };
    return {
      kind: 'broadcastChannel', channel: ch,
      register: function (box) { inboxes.push(box); },
      send: function (msg) { ch.postMessage(clone(msg)); },
      close: function () { ch.close(); inboxes.length = 0; }
    };
  }
  function websocket(url) {
    

    return {
      kind: 'websocket', url: url,
      open: function (onMsg) {
        var ws = new WebSocket(url);
        ws.onmessage = function (ev) { onMsg(JSON.parse(ev.data)); };
        return ws;
      },
      send: function (ws, m) { ws.send(JSON.stringify(m)); }
    };
  }
  function webrtc(signaling, opts) {
    

    if (typeof RTCPeerConnection === 'undefined') throw new Error('当前环境不支持 RTCPeerConnection');
    opts = opts || {};
    var peers = {}, inboxes = [], ws = null, me = String(opts.me || '0');
    var iceCfg = opts.iceServers ? { iceServers: opts.iceServers } : {};
    function deliver(m) {
      for (var i = 0; i < inboxes.length; i++) inboxes[i].push(clone(m));
    }
    function ensurePeer(peer, initiator) {
      if (peers[peer]) return peers[peer];
      var pc = new RTCPeerConnection(iceCfg);
      var slot = { pc: pc, dc: null };
      peers[peer] = slot;
      pc.onicecandidate = function (ev) {
        if (ev.candidate && ws) signaling.send(ws, { t: 'ice', from: me, to: peer, c: ev.candidate });
      };
      pc.ondatachannel = function (ev) {
        slot.dc = ev.channel;
        ev.channel.onmessage = function (e) { deliver(JSON.parse(e.data)); };
      };
      if (initiator) {
        var dc = pc.createDataChannel('cggmp21');
        dc.onmessage = function (e) { deliver(JSON.parse(e.data)); };
        slot.dc = dc;
        pc.createOffer().then(function (o) {
          return pc.setLocalDescription(o).then(function () {
            if (ws) signaling.send(ws, { t: 'offer', from: me, to: peer, sdp: pc.localDescription });
          });
        });
      }
      return slot;
    }
    var tr = {
      kind: 'webrtc',
      register: function (box) { inboxes.push(box); },
      send: function (msg) {
        Object.keys(peers).forEach(function (p) {
          var dc = peers[p].dc;
          if (dc && dc.readyState === 'open') dc.send(JSON.stringify(msg));
        });
      },
      close: function () {
        Object.keys(peers).forEach(function (p) { peers[p].pc.close(); });
        if (ws) ws.close(); inboxes.length = 0;
      }
    };
    if (signaling && typeof signaling.open === 'function') {
      ws = signaling.open(function (m) {
        if (!m || m.to !== me || !m.from) return;
        var slot = ensurePeer(String(m.from), m.t === 'hello');
        if (m.t === 'hello') {
          ensurePeer(String(m.from), false);
        } else if (m.t === 'offer') {
          slot.pc.setRemoteDescription(m.sdp).then(function () {
            return slot.pc.createAnswer();
          }).then(function (a) {
            return slot.pc.setLocalDescription(a).then(function () {
              signaling.send(ws, { t: 'answer', from: me, to: m.from, sdp: slot.pc.localDescription });
            });
          });
        } else if (m.t === 'answer') {
          slot.pc.setRemoteDescription(m.sdp);
        } else if (m.t === 'ice' && m.c) {
          slot.pc.addIceCandidate(m.c).catch(function (e) { console.warn('[CGGMP21 webrtc] addIceCandidate 失败：' + (e && e.message || e)); });
        }
      });
      if (ws && ws.addEventListener) {
        ws.addEventListener('open', function () {
          (opts.peers || []).forEach(function (p) {
            if (String(p) === me) return;
            ensurePeer(String(p), true);
            signaling.send(ws, { t: 'hello', from: me, to: String(p) });
          });
        });
      }
    }
    return tr;
  }

  
  function createSession(cfg) {
    var sid = cfg.sid, me = cfg.me, tr = cfg.transport, seq = 0;
    var inbox = [];
    if (tr && typeof tr.register === 'function') tr.register(inbox);
    function send(phase, payload) {
      var p = enc(payload);
      
      var msg = { sid: sid, phase: phase, party: me, seq: ++seq,
                  payload: p, digest: sha(canon(p)) };
      if (tr && typeof tr.send === 'function') tr.send(msg);
      return msg;
    }
    function collect(phase, expected, opts) {
      opts = opts || {};
      var take = [], left = [];
      for (var i = 0; i < inbox.length; i++) {
        var m = inbox[i];
        if (m.sid === sid && m.phase === phase) take.push(m); else left.push(m);
      }
      inbox.length = 0;
      for (i = 0; i < left.length; i++) inbox.push(left[i]);
      var by = opts.multi ? [] : {}, seen = {};
      for (i = 0; i < take.length; i++) {
        var x = take[i];
        var d = sha(canon(x.payload));
        if (x.digest !== d) abort('collect', x.party, '消息摘要不匹配（传输中被篡改）');
        if (!opts.multi && seen[x.party] && seen[x.party] !== d)
          abort('collect', x.party, '同一阶段双播不同消息（equivocation）');
        seen[x.party] = d;
        if (opts.multi) by.push(dec(x.payload));
        else by[x.party] = dec(x.payload);
      }
      if (!opts.multi) {
        var miss = expected.filter(function (p) { return !(String(p) in by); });
        if (miss.length) abort('collect', miss[0], '未收到该方消息（缺席/丢包）');
      }
      return by;
    }
    return { sid: sid, me: me, transport: tr, send: send, collect: collect, inbox: inbox };
  }
  
  function adjudicate(session, msg, why) {
    if (!msg || msg.sid !== session.sid) return null;
    if (msg.digest !== sha(canon(msg.payload))) return { party: msg.party, why: why || '摘要不符' };
    return null;
  }

  function runDistributed(cfg) {
    var Z = G.GG18_ZK, AF = G.GG18_AFF, DC = G.GG18_DEC,
        LG = G.GG18_LOG, MD = G.GG18_MOD, FC = G.GG18_FAC;
    var curve = G.CURVES[GG20_CURVE], q = curve.n, Gp = { x: curve.gx, y: curve.gy };
    var ids = cfg.ids, n = ids.length, bits = cfg.bits || 1024;
    var l = 256, lp = 256, eps = 384;
    var sid = cfg.sid || (typeof gg20H === 'function'
      ? gg20H(['cggmp21-net', String(bits), ids.join(','), String(cfg.msgHash)]) : sha('cggmp21-net'));
    var tr = cfg.transport || loopback();
    var st = cfg.stats || { enc: 0, aff: 0, dec: 0, mod: 0, fac: 0, log: 0,
                            vss: 0, refresh: 0, rotate: 0, mtaround: 0, messages: 0 };
    var phases = ['setup', 'keygen', 'refresh', 'presign', 'sign'];
    var P = ids.map(function (id, i) {
      return {
        id: id, x: ((cfg.shares[i] % q) + q) % q,
        aux: Z.ringPedersen(bits), rp: Z.ringPedersen(bits),
        sess: createSession({ sid: sid, me: id, transport: tr }),
        pk: null, X: null, acc: 0n, sigma: 0n, k: 0n, gamma: 0n, w: 0n
      };
    });
    var index = {}; P.forEach(function (p, i) { index[p.id] = i; });
    function allSend(phase, fn) { P.forEach(function (p) { p.sess.send(phase, fn(p)); st.messages++; }); }
    function allCollect(phase, fn, opts) {
      P.forEach(function (p) {
        var by = p.sess.collect(phase, ids, opts);
        if (fn) fn(p, by);
      });
    }
    function pkFrom(m) { var N = BigInt(m.pkN); return { n: N, n2: N * N, bits: bits }; }
    function statBump(a, b, c, d, e, f) { st.enc+=a; st.aff+=b; st.dec+=c; st.mod+=d; st.fac+=e; st.log+=f; }

    
    allSend('keygen', function (p) {
      var kz = gg20PaillierKeyZK(bits, p.aux, st, sid);
      p.pk = kz.pk;
      var rho = Z.randUnit(p.pk);
      var pfLog = LG.prove(p.x, rho, p.pk, l, eps, sid);
      p.X = curve.mul(p.x, Gp);
      st.log++;
      return { pkN: p.pk.n, X: p.X, pfLog: pfLog,
               aux: p.aux, rp: p.rp, mod: kz.mod, fac: kz.fac };
    });
    var bc = {};
    allCollect('keygen', function (p, by) {
      ids.forEach(function (id) {
        var m = by[id], pk = pkFrom(m);
        var v = LG.verify(m.pfLog, pk, sid);
        if (!v.ok) abort('keygen', id, 'Π^log 验证失败：' + v.why.join('；'));
        if (!m.pfLog.Q || m.pfLog.Q.x !== m.X.x || m.pfLog.Q.y !== m.X.y)
          abort('keygen', id, 'Π^log 承诺点与份额 EC 点不一致');
        if (!m.mod.ok || !m.fac.ok) abort('keygen', id, 'Π^mod / Π^fac 未通过');
        p.peers = p.peers || {};
        p.peers[id] = { pkN: m.pkN, aux: m.aux, rp: m.rp, X: m.X };
      });
      bc[p.id] = sha(sid + '|' + canon(by));
    });
    var bcHash = sha(sid + '|' + canon(bc));
    
    var gp0 = gg20GroupPublic(P.map(function (p) { return p.x; }), ids, curve, Gp);

    
    allSend('refresh', function (p) {
      var rc = [0n], i;
      for (i = 1; i < n; i++) rc.push(Z.randBits(q.toString(2).length) % q);
      var C = gg20VssCommit(rc, curve, Gp);
      var kz = gg20PaillierKeyZK(bits, p.aux, st, sid);
      p.rot = kz.pk;
      st.rotate++; st.refresh++;
      return { rc: rc, C: C, pkN: kz.pk.n, mod: kz.mod, fac: kz.fac };
    });
    allCollect('refresh', function (p, by) {
      var RC = new Array(n).fill(0n), C = [];
      ids.forEach(function (id) {
        var m = by[id];
        if (!m.mod.ok || !m.fac.ok) abort('refresh', id, '轮换后的 Π^mod / Π^fac 未通过');
        for (var j = 0; j < n; j++) {
          RC[j] = (RC[j] + BigInt(m.rc[j])) % q;
          C[j] = C[j] ? curve.add(C[j], m.C[j]) : m.C[j];
        }
      });
      var px = pxFor(p.id, RC, q);
      if (!gg20VssVerifyShare(p.id, px, C, curve, Gp))
        abort('refresh', p.id, '刷新份额 Feldman VSS 校验失败');
      st.vss++;
      p.x = ((p.x + px) % q + q) % q;
      p.pk = p.rot;
      p.rp = Z.ringPedersen(bits);   
    });
    var gp1 = gg20GroupPublic(P.map(function (p) { return p.x; }), ids, curve, Gp);
    if (!gp1.Q || gp1.Q.x !== gp0.Q.x || gp1.Q.y !== gp0.Q.y || gp1.sk !== gp0.sk)
      abort('refresh', 0, '刷新后群公钥/私钥常数项改变');

    
    P.forEach(function (p) {
      p.k = 1n + (gg20RandBits(q.toString(2).length) % (q - 1n));
      p.gamma = 1n + (gg20RandBits(q.toString(2).length) % (q - 1n));
      p.w = (gg20Lagrange(p.id, ids, q) * p.x) % q;
      p.acc = (p.k * p.gamma) % q;
      p.sigma = (p.k * p.w) % q;
    });
    function mtRound(tag, bOf, accOf, sigmaOf) {
      
      allSend(tag + '-enc', function (p) {
        var a = p.k, rho = Z.randUnit(p.pk);
        var cA = Z.encP(p.pk, a, rho);
        var pfEnc = Z.prove(a, rho, p.pk, p.rp, l, eps, sid);
        st.enc++;
        return { cA: cA, pfEnc: pfEnc, pkN: p.pk.n, rp: p.rp };
      });
      
      allCollect(tag + '-enc', function (p, by) {
        ids.forEach(function (id) {
          if (id === p.id) return;
          var m = by[id], pk = pkFrom(m);
          var e2 = Z.challenge(pk, m.rp, m.pfEnc.K, m.pfEnc.S, m.pfEnc.A, m.pfEnc.C, l, eps, sid);
          if (e2 !== m.pfEnc.e) abort(tag, id, 'Π^enc 挑战重算（sid 域分离）不一致');
          if (!Z.verify(m.pfEnc.K, pk, m.rp, l, eps, m.pfEnc).ok)
            abort(tag, id, 'Π^enc 验证失败');
          var betaP = Z.randBits(q.toString(2).length) % q;
          var rho = Z.randUnit(pk), rhoY = Z.randUnit(pk);
          var pfAff = AF.prove(bOf(P[index[p.id]]), betaP, rho, rhoY,
                               pk, m.rp, m.cA, l, lp, eps, sid);
          var pfDec = DC.prove(betaP, rhoY, pk, m.rp, l, eps, sid);
          st.aff++; st.dec++;
          
          var beta = (q - ((pfDec.X % q) + q) % q) % q;
          accOf(p, beta);
          
          p.sess.send(tag + '-aff', { from: p.id, to: id, pfAff: pfAff,
                                      pfDec: pfDec, cA: m.cA, pkN: m.pkN, rp: m.rp });
          st.messages++;
        });
      });
      
      allCollect(tag + '-aff', function (p, by) {
        by.forEach(function (m) {
          if (m.to !== p.id) return;
          var pk = pkFrom({ pkN: m.pkN });
          var vA = AF.verify(m.pfAff, pk, m.rp, sid);
          if (!vA.ok) abort(tag, m.from, 'Π^aff-g 验证失败：' + vA.why.join('；'));
          var vD = DC.verify(m.pfDec, pk, m.rp, sid);
          if (!vD.ok) abort(tag, m.from, 'Π^dec 验证失败：' + vD.why.join('；'));
          if (m.pfDec.C !== m.pfAff.Y) abort(tag, m.from, 'Π^dec 密文与 Π^aff-g 的 Y 不同源');
          if (m.pfAff.C !== m.cA) abort(tag, m.from, 'Π^aff-g 输入密文与 Π^enc 密文不一致');
          var alpha = gg20Dec(p.pk, m.pfAff.D) % q;
          sigmaOf(p, alpha);
          st.mtaround++;
        });
      }, { multi: true });
    }
    mtRound('presign', function (p) { return p.gamma; },
      function (p, v) { p.acc = (p.acc + v) % q; },
      function (p, v) { p.acc = (p.acc + v) % q; });
    
    allSend('presign-sum', function (p) { return { acc: p.acc, Gamma: curve.mul(p.gamma, Gp) }; });
    var deltaAll = 0n, Gamma = null, r = 0n, R = null;
    allCollect('presign-sum', function (p, by) {
      var d = 0n, Gm = null;
      ids.forEach(function (id) {
        d = (d + BigInt(by[id].acc)) % q;
        Gm = Gm ? curve.add(Gm, by[id].Gamma) : by[id].Gamma;
      });
      if (!Gm) abort('presign', 0, 'Gamma 为无穷远点');
      var inv = gg20ModInv(d, q), Ri = curve.mul(inv, Gm);
      var ri = Ri.x % q;
      if (ri === 0n) abort('presign', 0, 'r 为零');
      deltaAll = d; Gamma = Gm; R = Ri; r = ri;
    });
    mtRound('sign', function (p) { return p.w; },
      function (p, v) { p.sigma = (p.sigma + v) % q; },
      function (p, v) { p.sigma = (p.sigma + v) % q; });
    allSend('sign-sum', function (p) {
      return { part: (cfg.msgHash * p.k + r * p.sigma) % q };
    });
    var s = 0n;
    allCollect('sign-sum', function (p, by) {
      var v = 0n;
      ids.forEach(function (id) { v = (v + BigInt(by[id].part)) % q; });
      if (v === 0n) abort('sign', 0, 's 为零');
      s = v;
    });
    return {
      r: r, s: s, R: R,
      zk: {
        scheme: 'CGGMP21 Π^mod + Π^fac + Π^log + Π^enc + Π^aff-g + Π^dec',
        phases: phases, sid: sid, bcHash: bcHash,
        transport: tr.kind, distributed: true, fsDomain: 'sid',
        diag: { deltaAll: deltaAll, Gamma: Gamma, r: r, sumK: P.reduce(function(a,p){return (a+p.k)%q;},0n),
                sumW: P.reduce(function(a,p){return (a+p.w)%q;},0n) },
        abort: 'identifiable(phase+party)',
        proofs: st, verified: true
      }
    };
  }

  G.GG20_NET = {
    enc: enc, dec: dec, canon: canon, sha: sha, digest: digest,
    abort: abort, adjudicate: adjudicate,
    loopback: loopback, broadcastChannel: broadcastChannel,
    websocket: websocket, webrtc: webrtc,
    createSession: createSession, runDistributed: runDistributed
  };
})(typeof window !== 'undefined' ? window : globalThis);
