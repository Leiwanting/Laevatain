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
// License Header Only; No Runtime Effect.
// Dependency Loading: Expose Self As Window And Import All Algorithm Scripts.
var window = self;

var LOAD_OK = false, LOAD_ERR = '';
try {
  importScripts(
    'version.js',
    'Encryption_and_decryption_logic.js',
    'crypto_tables.js',
    'crypto_core.js',
    'crypto_modes.js',
    'CryptoJS/crypto_mceliece.js',
    'CryptoJS/crypto_mceliece5.js',
    'CryptoJS/crypto_verkle_basis.js',
    'CryptoJS/crypto_verkle.js'
  );
  LOAD_OK = true;
} catch (e) {
  LOAD_ERR = 'Worker 加载算法文件失败：' + ((e && e.message) ? e.message : String(e));
  self.postMessage({ kind: 'fatal', code: 'load_fail', err: LOAD_ERR });
}

// Global State Shared Across Messages.
var wwCurId = 0;
var WW_CTX = null;
var WW_JOBS = Object.create(null);
var WW_BATCH_CONCURRENCY = 4;

// Job Lifecycle: Create, Settle, Locate Active Context, Check Cancellation.
function wwJob(id, single, total) {
  var job = { id: id, cancel: false, single: !!single, settled: false,
              total: total || 0, timers: [], abort: null, ctx: null };
  job.ctx = { id: id, job: job, warm: false };
  job.abort = function () {
    if (job.settled) return;
    job.cancel = true;
    wwFinish(job);
  };
  WW_JOBS[id] = job;
  return job;
}
function wwFinish(job) {
  if (!job || job.settled) return false;
  job.settled = true;
  delete WW_JOBS[job.id];
  if (WW_CTX && WW_CTX.job === job) WW_CTX = null;
  return true;
}
function wwActiveCtx() {
  var found = null, k;
  for (k in WW_JOBS) {
    if (!WW_JOBS[k].settled) {
      if (found) return null;
      found = WW_JOBS[k].ctx;
    }
  }
  return found;
}
function wwCancelPoint(ctx) {
  var c = ctx || WW_CTX || wwActiveCtx();
  if (!c) c = WW_JOBS[wwCurId] ? (WW_JOBS[wwCurId].ctx || { job: WW_JOBS[wwCurId] }) : null;
  var j = c && c.job;
  if (j && j.cancel) throw new Error('__CANCELLED__');
  if (WW_WARM.running && WW_WARM.cancel && (!j || c.warm)) throw new Error('__CANCELLED__');
}
// Progress Reporter; Also A Cancellation Check-Point.
var wwProgPid = -1, wwProgAt = 0;
self.__LSCT_PROGRESS = function (done, total) {
  var ctx = WW_CTX || wwActiveCtx();
  wwCancelPoint(ctx);
  if (WW_WARM.running && (!ctx || ctx.warm)) { WW_WARM.progress++; return; }
  var pid = ctx ? ctx.id : wwCurId;
  // 节流：同一任务 30ms 内只发一条进度（首条与末条必发），
  // 避免 McEliece 逐块回调把 postMessage 塞满主线程的 setMsg / DOM 更新。
  var now = Date.now();
  if (done !== 0 && done !== total && pid === wwProgPid && now - wwProgAt < 30) return;
  wwProgPid = pid; wwProgAt = now;
  self.postMessage({ id: pid, progress: done + '/' + total });
};

// Algorithm Table Access By Id.
var ALGO_MAP = null;
function algoMap() {
  if (ALGO_MAP) return ALGO_MAP;
  ALGO_MAP = Object.create(null);
  for (var i = 0; i < ALGOS.length; i++) ALGO_MAP[ALGOS[i].id] = ALGOS[i];
  return ALGO_MAP;
}
if (LOAD_OK) self.postMessage({ kind: 'ready' });

// Capability Probe: Report What This Worker Supports.
function wwCaps() {
  var v = '';
  try { v = (self.APP_VERSION && self.APP_VERSION.full) ? self.APP_VERSION.full : ''; } catch (e) {}
  self.postMessage({ kind: 'caps', caps: {
    algos: (typeof ALGOS !== 'undefined') ? ALGOS.length : 0,
    textEncoder: typeof TextEncoder !== 'undefined',
    subtle: !!(self.crypto && self.crypto.subtle),
    transferable: true,
    warmPlan: (typeof WARM_PLAN !== 'undefined') ? WARM_PLAN.length : 0,
    version: v
  } });
}
if (LOAD_OK) wwCaps();

// Encoding Helpers; Manual Utf-8 Fallback When Textencoder Unavailable.
function wwUtf8(s) {
  var n = String(s).length, out = new Uint8Array(n * 3), j = 0, i, c, c2, u;
  for (i = 0; i < n; i++) {
    c = s.charCodeAt(i);
    if (c < 0x80) out[j++] = c;
    else if (c < 0x800) { out[j++] = 0xC0 | (c >> 6); out[j++] = 0x80 | (c & 63); }
    else if (c >= 0xD800 && c <= 0xDBFF) {
      if (i + 1 < n) {
        c2 = s.charCodeAt(i + 1);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
          i++;
          u = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
          out[j++] = 0xF0 | (u >> 18);
          out[j++] = 0x80 | ((u >> 12) & 63);
          out[j++] = 0x80 | ((u >> 6) & 63);
          out[j++] = 0x80 | (u & 63);
          continue;
        }
      }
      out[j++] = 0xEF; out[j++] = 0xBF; out[j++] = 0xBD;
    }
    else if (c >= 0xDC00 && c <= 0xDFFF) { out[j++] = 0xEF; out[j++] = 0xBF; out[j++] = 0xBD; }
    else { out[j++] = 0xE0 | (c >> 12); out[j++] = 0x80 | ((c >> 6) & 63); out[j++] = 0x80 | (c & 63); }
  }
  return j === out.length ? out : out.slice(0, j);
}
function wwUtf8Decode(b) {
  var n = b.length, i = 0, c, c2, c3, c4, u;
  var units = new Uint16Array(n), j = 0;   // UTF-8 → UTF-16 的 code unit 数 <= 字节数
  while (i < n) {
    c = b[i++];
    if (c < 0x80) { units[j++] = c; continue; }
    if (c >= 0xC2 && c <= 0xDF && i < n && (b[i] & 0xC0) === 0x80) {
      units[j++] = ((c & 31) << 6) | (b[i++] & 63); continue;
    }
    if (c >= 0xE0 && c <= 0xEF && i + 1 < n && (b[i] & 0xC0) === 0x80 && (b[i + 1] & 0xC0) === 0x80) {
      c2 = b[i]; c3 = b[i + 1]; i += 2;
      if (c === 0xE0 && c2 < 0xA0) { units[j++] = 0xFFFD; continue; }
      u = ((c & 15) << 12) | ((c2 & 63) << 6) | (c3 & 63);
      if (u >= 0xD800 && u <= 0xDFFF) { units[j++] = 0xFFFD; continue; }
      units[j++] = u; continue;
    }
    if (c >= 0xF0 && c <= 0xF4 && i + 2 < n && (b[i] & 0xC0) === 0x80 && (b[i + 1] & 0xC0) === 0x80 && (b[i + 2] & 0xC0) === 0x80) {
      c2 = b[i]; c3 = b[i + 1]; c4 = b[i + 2]; i += 3;
      u = ((c & 7) << 18) | ((c2 & 63) << 12) | ((c3 & 63) << 6) | (c4 & 63);
      if (u > 0x10FFFF || u < 0x10000) { units[j++] = 0xFFFD; continue; }
      u -= 0x10000;
      units[j++] = 0xD800 + (u >> 10);
      units[j++] = 0xDC00 + (u & 1023);
      continue;
    }
    units[j++] = 0xFFFD;
  }
  if (j === 0) return '';
  var parts = [];
  for (var k = 0; k < j; k += 4096) {
    parts.push(String.fromCharCode.apply(null, units.subarray(k, Math.min(j, k + 4096))));
  }
  return parts.join('');
}
var WW_TE = null, WW_TD = null;
function wwEncode(s) {
  try {
    if (typeof TextEncoder !== 'undefined') {
      if (!WW_TE) WW_TE = new TextEncoder();
      return WW_TE.encode(s);
    }
  } catch (e) {}
  return wwUtf8(s);
}
function wwDecode(bytes) {
  try {
    if (typeof TextDecoder !== 'undefined') {
      if (!WW_TD) WW_TD = new TextDecoder();
      return WW_TD.decode(bytes);
    }
  } catch (e) {}
  return wwUtf8Decode(bytes);
}
// Error Classification And Resource Guards.
function wwErr(e) { return (e && e.message) ? e.message : String(e); }
function wwCode(s) {
  var x = String(s || '');
  if (/未知算法/.test(x)) return 'unknown_algo';
  if (/加载算法文件失败|算法表未加载/.test(x)) return 'load_fail';
  if (/不支持此操作/.test(x)) return 'unsupported_op';
  if (/预估内存超限/.test(x)) return 'mem_limit';
  if (/预算|超时/i.test(x)) return 'timeout';
  if (/__CANCELLED__|已取消/.test(x)) return 'cancelled';
  if (/轮数|内存|盐|输出长度|参数|Hex|Base64|十进制|口令字节|预算参数|budgetMs/.test(x)) return 'kdf_param';
  return 'runtime';
}
function wwBudget(m) {
  var v = m.budgetMs;
  if (v === undefined || v === null || v === '') return 0;
  var x = Number(v);
  if (!isFinite(x) || x < 0 || x !== Math.floor(x)) return -1;
  return x;
}
var WW_MCE_KB = { '348864': 2048, '460896': 3072, '6688128': 6144,
                  '6960119': 6144, '8192128': 8192 };
function wwMemKB(m) {
  try {
    var aid = m.algoId || '';
    var cm = /^mceliece(\d+)-keygen$/.exec(aid);
    if (cm) {
      var wantPk = /(^|[,,\s])(pk|full)($|[,,\s])/i.test(String(m.param || ''));
      var base = WW_MCE_KB[cm[1]] || 4096;
      return wantPk ? base * 2 : base;
    }
    if (/^verkle-(ipa|root|commit)/.test(aid)) return 2048;
    if (/^argon2/.test(aid)) {
      var q = String(m.param || '').split(',').map(function (x) { return parseInt(x, 10); });
      if (q.length >= 2 && q[1] > 0) return q[1];
    }
  } catch (e) {}
  return 0;
}
function wwResource(q, cap) {
  var need = wwMemKB(q);
  if (cap && need > cap) return '预估内存超限（需 ' + need + ' KB，上限 ' + cap + ' KB）';
  return '';
}

// Warm-Up: Pre-Run Expensive Algorithms Within A Time Budget.
var wwWarmed = false, WW_WARM_DEFAULT_MS = 8000;
var WW_WARM = { running: false, cancel: false, progress: 0, timer: null, store: null, status: '' };
function wwWarmItem(it, lookup, encode, store) {
  var a = lookup(it.id);
  if (!a) return 'miss';
  var fn = (it.op === 'dec') ? a.dec : a.enc;
  if (typeof fn !== 'function') return 'miss';
  var raw = it.bytes;
  if (it.bytesFrom && store) {
    var src = store[it.bytesFrom];
    raw = (src && typeof src === 'object') ? (src.text || '') : (typeof src === 'string' ? src : '');
    if (!raw) return 'miss';
  }
  var enc = (typeof encode === 'function') ? encode : wwEncode;
  var bs = (typeof raw === 'string') ? enc(raw) : new Uint8Array(raw || []);
  try {
    var r = fn.call(a, bs, it.key || '', it.param || '', it.fmt || 'hex');
    if (store) store[it.id] = r;
    if (r && typeof r.then === 'function') {
      try { r.catch(function () {}); } catch (e2) {}
      return 'started';
    }
    return 'done';
  } catch (e) {
    if (/__CANCELLED__/.test(String(e && e.message || e))) throw e;
    return 'probe';
  }
}
function wwWarmFinish(status, done, started, probe, skipped, miss, budget, t0, planLen, fallback) {
  WW_WARM.running = false;
  WW_WARM.store = null;
  if (WW_WARM.timer !== null) { try { clearTimeout(WW_WARM.timer); } catch (e) {} WW_WARM.timer = null; }
  self.postMessage({ kind: 'warm', warm: {
    done: done, started: started, probe: probe, skipped: skipped, miss: miss,
    progress: WW_WARM.progress, status: status, cancelled: status === 'cancelled',
    ms: Date.now() - t0, budget: budget, plan: planLen, fallback: fallback
  } });
}
function wwWarmRun(budgetMs) {
  if (wwWarmed) return;
  wwWarmed = true;
  var plan = (typeof WARM_PLAN !== 'undefined') ? WARM_PLAN.slice() : [];
  var raw = (budgetMs === undefined || budgetMs === null) ? NaN : Number(budgetMs);
  var t0 = Date.now();
  if (raw === 0) {
    WW_WARM.status = 'disabled';
    wwWarmFinish('disabled', [], [], [], plan.map(function (x) { return x.id; }), [], 0, t0, plan.length, false);
    return;
  }
  var budget = (isNaN(raw) || raw < 0) ? WW_WARM_DEFAULT_MS : raw;
  var done = [], started = [], probe = [], skipped = [], miss = [], store = {};
  var lookup = function (id) { return algoMap()[id] || null; };
  var run = (typeof warmRunItem === 'function') ? warmRunItem : wwWarmItem;
  plan.sort(function (x, y) {
    if (!!x.bytesFrom !== !!y.bytesFrom) return x.bytesFrom ? 1 : -1;
    return (x.tier || 0) - (y.tier || 0) || (x.cost || 0) - (y.cost || 0);
  });
  WW_WARM.running = true; WW_WARM.cancel = false; WW_WARM.progress = 0;
  WW_WARM.store = store; WW_WARM.status = 'running';
  var i = 0;
  function stop(status) {
    for (; i < plan.length; i++) skipped.push(plan[i].id);
    wwWarmFinish(status, done, started, probe, skipped, miss, budget, t0, plan.length, run === wwWarmItem);
  }
  function step() {
    WW_WARM.timer = null;
    var sliceT0 = Date.now();
    for (;;) {
      if (WW_WARM.cancel) { stop('cancelled'); return; }
      if (i >= plan.length) {
        wwWarmFinish('done', done, started, probe, skipped, miss, budget, t0, plan.length, run === wwWarmItem);
        return;
      }
      var it = plan[i++];
      if (it.who !== 'worker' && it.who !== 'both') continue;
      var cost = (it.warmup === 'elim') ? 20 : (it.cost || 0);
      if (Date.now() - t0 + cost > budget) { skipped.push(it.id); continue; }
      var st = 'miss';
      var savedCtx = WW_CTX;
      WW_CTX = { warm: true };
      try {
        if (it.warmup === 'elim') { warmElimSmall(); st = 'done'; }
        else st = run(it, lookup, wwEncode, store);
      } catch (e) {
        if (/__CANCELLED__/.test(String(e && e.message || e))) { stop('cancelled'); return; }
        st = 'probe';
      } finally { WW_CTX = savedCtx; }
      if (st === 'done') done.push(it.id);
      else if (st === 'started') started.push(it.id);
      else if (st === 'miss') miss.push(it.id);
      else probe.push(it.id);
      // 时间片：连续跑满 ~12ms 才让出事件循环。
      // 原来是每处理完一项就 setTimeout(step,0)，嵌套后会被浏览器钳到 4ms → 45 项白等 ~180ms。
      if (Date.now() - sliceT0 >= 12) { WW_WARM.timer = setTimeout(step, 0); return; }
    }
  }
  WW_WARM.timer = setTimeout(step, 0);
}

// Batch Processing: Queue Items With Bounded Concurrency.
function wwBatch(m, t0) {
  var list = m.batch || [], n = list.length;
  var job = wwJob(m.id, false, n);
  job.out = new Array(n);
  job.remaining = n;
  job.batch = true;
  var cap = m.memCapKB || 0;
  var budget = wwBudget(m);
  if (budget < 0) {
    wwFinish(job);
    self.postMessage({ id: m.id, ok: false, err: '预算参数非法（budgetMs）', code: 'kdf_param' });
    return;
  }
  function meta() {
    self.postMessage({ kind: 'meta', taskId: m.id, meta: { ms: Date.now() - t0, algoId: 'batch', count: n, worker: true } });
  }
  function finish() {
    if (!wwFinish(job)) return;
    for (var ti = 0; ti < job.timers.length; ti++) { try { clearTimeout(job.timers[ti]); } catch (te) {} }
    job.timers = [];
    if (job.cancel) return;
    var transfer = [], i;
    if (n === 1) for (i = 0; i < n; i++) if (job.out[i] && job.out[i].outBuf) transfer.push(job.out[i].outBuf);
    self.postMessage({ id: m.id, ok: true, batch: job.out, last: true }, transfer);
    meta();
  }
  job.abort = function () {
    if (job.settled) return;
    job.cancel = true;
    finish();
  };
  var queue = [], running = 0, stopped = false;
  function done(i, item) {
    if (job.settled) return;
    if (n > 1) {
      job.out[i] = item && item.outBuf ? { ok: true } : item;
      var t2 = item && item.outBuf ? [item.outBuf] : [];
      self.postMessage({ id: m.id, kind: 'batchItem', index: i, item: item }, t2);
    } else job.out[i] = item;
    if (--job.remaining === 0) { finish(); return; }
    running--;
    pump();
  }
  function failItem(i, err, code) {
    WW_CTX = null;
    Promise.resolve().then(function () {
      if (code === 'cancelled') { job.abort(); return; }
      done(i, { ok: false, err: err, code: code });
    });
  }
  function startOne(i) {
    if (job.settled || job.cancel) return;
    WW_CTX = job.ctx;
    var q = list[i] || {};
    var a = algoMap()[q.algoId];
    if (!a) { failItem(i, '未知算法：' + q.algoId, 'unknown_algo'); return; }
    var fn = (q.op === 'dec') ? a.dec : a.enc;
    if (typeof fn !== 'function') { failItem(i, '该算法不支持此操作', 'unsupported_op'); return; }
    var over = wwResource(q, cap);
    if (over) { failItem(i, over, 'mem_limit'); return; }
    try {
      var bs = q.buf ? new Uint8Array(q.buf)
             : (q.bytes instanceof Uint8Array) ? q.bytes : new Uint8Array(q.bytes || []);
      Promise.resolve(fn.call(a, bs, q.key || '', q.param || '', q.fmt || 'base64')).then(function (rr) {
        var u = (typeof rr === 'string') ? wwEncode(rr)
              : (rr instanceof Uint8Array) ? rr : new Uint8Array(rr || []);
        var ob = (u.byteOffset === 0 && u.byteLength === u.buffer.byteLength)
               ? u.buffer : u.slice().buffer;
        WW_CTX = null;
        done(i, { ok: true, outBuf: ob });
      }, function (err) {
        var em = wwErr(err), cd = wwCode(em);
        WW_CTX = null;
        if (cd === 'cancelled') { job.abort(); return; }
        done(i, { ok: false, err: em, code: cd });
      }).catch(function (err) {
        var em = wwErr(err), cd = wwCode(em);
        WW_CTX = null;
        if (cd === 'cancelled') { job.abort(); return; }
        done(i, { ok: false, err: em, code: cd });
      });
    } catch (err) {
      failItem(i, wwErr(err), wwCode(wwErr(err)));
    }
  }
  var pumping = false;
  function pump() {
    if (pumping || job.settled || job.cancel || stopped) return;
    pumping = true;
    if (budget && Date.now() - t0 > budget) {
      stopped = true;
      while (queue.length) {
        var qi = queue.shift();
        job.out[qi] = { ok: false, err: '批次总预算超时', code: 'timeout' };
        if (--job.remaining === 0) { finish(); return; }
      }
      if (running === 0) finish();
      pumping = false;
      return;
    }
    while (!stopped && running < WW_BATCH_CONCURRENCY && queue.length) {
      var idx = queue.shift();
      running++;
      startOne(idx);
    }
    pumping = false;
  }
  if (!n) { finish(); return; }
  for (var qi = 0; qi < n; qi++) queue.push(qi);
  pump();
}

// Single-Task Execution.
function wwSingle(m, t0, job) {
  var id = job.id;
  var budget = wwBudget(m);
  function fail(msg, code) {
    if (!wwFinish(job)) return;
    WW_CTX = null;
    if (code === 'cancelled') { self.postMessage({ kind: 'cancelled', taskId: id }); return; }
    self.postMessage({ id: id, ok: false, err: msg, code: code });
  }
  try {
    if (typeof ALGOS === 'undefined') { fail('算法表未加载', 'load_fail'); return; }
    if (budget < 0) { fail('预算参数非法（budgetMs）', 'kdf_param'); return; }
    var cap = m.memCapKB || 0, need = wwMemKB(m);
    if (cap && need > cap) { fail('预估内存超限（需 ' + need + ' KB，上限 ' + cap + ' KB）', 'mem_limit'); return; }
    if (!wwWarmed) wwWarmRun(m.warmBudgetMs);
    var a = algoMap()[m.algoId];
    if (!a) { fail('未知算法：' + m.algoId, 'unknown_algo'); return; }
    var fn = (m.op === 'dec') ? a.dec : a.enc;
    if (typeof fn !== 'function') { fail('该算法不支持此操作', 'unsupported_op'); return; }
    var bytes = m.buf ? new Uint8Array(m.buf)
              : (m.bytes instanceof Uint8Array) ? m.bytes : new Uint8Array(m.bytes || []);
    var arg = bytes;
    if (m.op === 'dec' && m.asText) arg = wwDecode(bytes);
    WW_CTX = job.ctx;
    var r = fn.call(a, arg, m.key || '', m.param || '', m.fmt || 'base64');
    WW_CTX = null;
    Promise.resolve(r).then(function (out) {
      if (job.cancel || job.settled) { wwFinish(job); return; }
      if (budget && Date.now() - t0 > budget) { fail('Worker 内预算超时', 'timeout'); return; }
      var u8 = (typeof out === 'string') ? wwEncode(out)
             : (out instanceof Uint8Array) ? out : new Uint8Array(out || []);
      var ob = (u8.byteOffset === 0 && u8.byteLength === u8.buffer.byteLength)
             ? u8.buffer : u8.slice().buffer;
      var meta = { ms: Date.now() - t0, algoId: m.algoId, op: m.op || 'enc',
                   inLen: bytes.length, worker: true };
      if (!wwFinish(job)) return;
      try {
        self.postMessage({ id: id, ok: true, outBuf: ob }, [ob]);
      } catch (e3) {
        self.postMessage({ id: id, ok: true, out: Array.prototype.slice.call(u8) });
      }
      self.postMessage({ kind: 'meta', taskId: id, meta: meta });
    }, function (err2) {
      fail(wwErr(err2), wwCode(wwErr(err2)));
    }).catch(function (err3) {
      fail(wwErr(err3), wwCode(wwErr(err3)));
    });
  } catch (err) {
    fail(wwErr(err), wwCode(wwErr(err)));
  }
}

// Message Entry: Dispatch By Kind, Then Batch Or Single.
self.onmessage = function (e) {
  var m = e.data || {};
  var id = m.id;
  wwCurId = id;
  if (m.kind === 'warmCancel') {
    if (WW_WARM.running) WW_WARM.cancel = true;
    self.postMessage({ kind: 'cancelled', taskId: 'warm' });
    return;
  }
  if (m.kind === 'cancel') {
    if (m.taskId === undefined || m.taskId === null) {
      if (WW_WARM.running) WW_WARM.cancel = true;
      for (var gk in WW_JOBS) { var gj = WW_JOBS[gk]; if (typeof gj.abort === 'function') gj.abort(); else gj.cancel = true; }
    } else {
      var tj = WW_JOBS[m.taskId];
      if (tj) { if (typeof tj.abort === 'function') tj.abort(); else tj.cancel = true; }
    }
    self.postMessage({ kind: 'cancelled', taskId: m.taskId });
    return;
  }
  if (!LOAD_OK) {
    self.postMessage({ id: id, ok: false, err: LOAD_ERR, code: 'load_fail' });
    return;
  }
  self.postMessage({ id: id, ack: true });
  var t0 = Date.now();
  if (m.batch) { wwBatch(m, t0); return; }
  var job = wwJob(id, true);
  wwSingle(m, t0, job);
};
