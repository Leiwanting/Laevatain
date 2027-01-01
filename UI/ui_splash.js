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

  var DURATION = 2000;      
  

  var DURATION_REDUCED = 1100;
  var FADE = 320;           
  

  var SNOW_MAX = 340;       
  var SNOW_DENSITY = 2600;

  var el = null;            
  var raf = 0;
  var timer = 0;
  var closed = false;
  var prev = 0;             
  var t0 = 0;
  var snow = null;          
  var lastErr = '';         

  function reduceMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function t(k, fb) {
    try { if (window.I18N && window.I18N.t) return window.I18N.t(k); } catch (e) {}
    return fb || k;
  }

  function appFull() {
    
    try { if (window.I18N && window.I18N.t) return window.I18N.t('app.full'); } catch (e) {}
    return "Laevatain_sky's Cryptography Toolbox";
  }

  

  

  function geom(cx, cy, R) {
    if (cx === undefined) cx = 100;
    if (cy === undefined) cy = 100;
    if (R === undefined) R = 62;
    var rIn = R / SQRT3;
    var out = [];
    for (var i = 0; i < 12; i++) {
      var deg = -90 + i * 30;
      var a = deg * Math.PI / 180;
      var r = (i % 2 === 0) ? R : rIn;
      out.push([round(cx + r * Math.cos(a)), round(cy + r * Math.sin(a))]);
    }
    return out;
  }

  var SQRT3 = Math.sqrt(3);

  function round(x) { return Math.round(x * 100) / 100; }

  
  function starPath(cx, cy, R) {
    var p = geom(cx, cy, R), d = '';
    for (var i = 0; i < p.length; i++) {
      d += (i === 0 ? 'M' : 'L') + p[i][0] + ' ' + p[i][1];
    }
    return d + 'Z';
  }

  
  function hexPath(cx, cy, R) {
    var rIn = R / SQRT3, d = '';
    for (var i = 0; i < 6; i++) {
      var a = (-90 + 30 + i * 60) * Math.PI / 180;
      var x = round(cx + rIn * Math.cos(a)), y = round(cy + rIn * Math.sin(a));
      d += (i === 0 ? 'M' : 'L') + x + ' ' + y;
    }
    return d + 'Z';
  }

  

  function triPoints(cx, cy, R) {
    function pt(deg) {
      var a = deg * Math.PI / 180;
      return [round(cx + R * Math.cos(a)), round(cy + R * Math.sin(a))];
    }
    return [[pt(-90), pt(30), pt(150)], [pt(90), pt(210), pt(330)]];
  }

  function triPath(pts) {
    return 'M' + pts[0][0] + ' ' + pts[0][1] +
           'L' + pts[1][0] + ' ' + pts[1][1] +
           'L' + pts[2][0] + ' ' + pts[2][1] + 'Z';
  }

  

  
  function nextProgress(prevP, elapsed, total, ready) {
    var p = total > 0 ? elapsed / total : 1;
    if (p > 1) p = 1;
    if (p < 0) p = 0;
    if (!ready && p > 0.9) p = 0.9;
    if (p < prevP) p = prevP;
    return p;
  }

  function ready() {
    try { return typeof ALGOS !== 'undefined' && ALGOS && ALGOS.length > 0; } catch (e) { return false; }
  }

  

  

  var FLAKE_PX = 72;                 
  var FLAKE_VARIANTS = 4;

  

  function renderFlake(variant, spark) {
    var cv;
    try { cv = document.createElement('canvas'); } catch (e) { return null; }
    if (!cv || typeof cv.getContext !== 'function') return null;
    cv.width = FLAKE_PX; cv.height = FLAKE_PX;
    var g = cv.getContext('2d');
    if (!g) return null;

    var c = FLAKE_PX / 2;
    var arm = c * 0.92;              
    
    var joints = [0.30, 0.52, 0.74];
    var sideLen = [0.20, 0.16, 0.11][variant % 3];
    var tipFork = (variant % 2) === 0;

    g.clearRect(0, 0, FLAKE_PX, FLAKE_PX);
    g.strokeStyle = '#ffffff';
    g.lineWidth = Math.max(1, FLAKE_PX / 46);
    g.lineCap = 'round';

    if (spark) {
      g.lineWidth = Math.max(1.6, FLAKE_PX / 15);
      for (var k2 = 0; k2 < 6; k2++) {
        var a2 = (k2 * 60) * Math.PI / 180;
        var dx2 = Math.cos(a2), dy2 = Math.sin(a2);
        g.beginPath();
        g.moveTo(c, c);
        g.lineTo(c + dx2 * arm * 0.95, c + dy2 * arm * 0.95);
        g.stroke();
        var bx2 = c + dx2 * arm * 0.5, by2 = c + dy2 * arm * 0.5;
        var L2 = arm * 0.26;
        for (var s3 = -1; s3 <= 1; s3 += 2) {
          var ba2 = a2 + s3 * (60 * Math.PI / 180);
          g.beginPath();
          g.moveTo(bx2, by2);
          g.lineTo(bx2 + Math.cos(ba2) * L2, by2 + Math.sin(ba2) * L2);
          g.stroke();
        }
      }
      g.beginPath();
      g.arc(c, c, arm * 0.16, 0, Math.PI * 2);
      g.fillStyle = '#ffffff';
      g.fill();
      return cv;
    }

    for (var k = 0; k < 6; k++) {
      var a = (k * 60) * Math.PI / 180;
      var dx = Math.cos(a), dy = Math.sin(a);
      var ex = c + dx * arm, ey = c + dy * arm;
      g.beginPath();
      g.moveTo(c, c);
      g.lineTo(ex, ey);
      g.stroke();

      
      for (var j = 0; j < joints.length; j++) {
        var f = joints[j];
        if (variant === 3 && j === 2) continue;   
        var bx = c + dx * arm * f, by = c + dy * arm * f;
        var L = arm * sideLen * (1 - f * 0.45);
        for (var s = -1; s <= 1; s += 2) {
          var ba = a + s * (60 * Math.PI / 180);
          g.beginPath();
          g.moveTo(bx, by);
          g.lineTo(bx + Math.cos(ba) * L, by + Math.sin(ba) * L);
          g.stroke();
        }
      }

      

      if (tipFork) {
        for (var s2 = -1; s2 <= 1; s2 += 2) {
          var ta = a + s2 * (60 * Math.PI / 180);
          var tl = arm * 0.13;
          g.beginPath();
          g.moveTo(ex, ey);
          g.lineTo(ex + Math.cos(ta) * tl, ey + Math.sin(ta) * tl);
          g.stroke();
        }
      }
    }
    
    g.beginPath();
    for (var h = 0; h < 6; h++) {
      var ha = (h * 60) * Math.PI / 180;
      var hr = arm * 0.09;
      var hx = c + Math.cos(ha) * hr, hy = c + Math.sin(ha) * hr;
      if (h === 0) g.moveTo(hx, hy); else g.lineTo(hx, hy);
    }
    g.closePath();
    g.stroke();
    return cv;
  }

  

  function snowCount(w, h) {
    return Math.max(70, Math.min(SNOW_MAX, Math.round(w * h / SNOW_DENSITY)));
  }

  

  function flakeSpec(q) {
    var size, v, a, far;
    if (q < 0.70) {                       
      far = 1; size = 5 + Math.random() * 7;   v = 7 + Math.random() * 14;
      a = 0.20 + Math.random() * 0.26;
    } else if (q < 0.93) {                
      far = 0; size = 11 + Math.random() * 9;  v = 18 + Math.random() * 20;
      a = 0.42 + Math.random() * 0.26;
    } else {                              
      far = 0; size = 21 + Math.random() * 15; v = 34 + Math.random() * 28;
      a = 0.68 + Math.random() * 0.27;
    }
    return { size: size, v: v, a: a, far: far };
  }

  function buildSnow(cv) {
    var dpr = 1;
    try { dpr = Math.min(window.devicePixelRatio || 1, 2); } catch (e) { dpr = 1; }
    var w = cv.clientWidth || window.innerWidth || 360;
    var h = cv.clientHeight || window.innerHeight || 640;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    if (typeof cv.getContext !== 'function') return null;
    var g = cv.getContext('2d');
    if (!g) return null;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    
    var tiles = [];
    var tilesFar = [];
    for (var v = 0; v < FLAKE_VARIANTS; v++) {
      var t = renderFlake(v, false);
      if (t) tiles.push(t);
      var tf = renderFlake(v, true);
      if (tf) tilesFar.push(tf);
    }
    

    if (!tiles.length) tiles = null;
    if (!tilesFar.length) tilesFar = null;

    var n = snowCount(w, h);
    var ps = [];
    for (var i = 0; i < n; i++) {
      var sp = flakeSpec(Math.random());
      var size = sp.size, v = sp.v, a = sp.a, far = sp.far;
      ps.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: size,                          
        v: v,                                
        drift: 3 + size * 0.28,              
        ph: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,    
        spin: (Math.random() - 0.5) * 0.5,   
        a: a,
        far: far,
        tile: Math.floor(Math.random() * FLAKE_VARIANTS)
      });
    }
    return { g: g, w: w, h: h, ps: ps, last: 0, tiles: tiles, tilesFar: tilesFar };
  }

  function drawSnow(s, dt, time) {
    var g = s.g, i, p;
    g.clearRect(0, 0, s.w, s.h);
    var tiles = s.tiles;
    for (i = 0; i < s.ps.length; i++) {
      p = s.ps[i];
      p.y += p.v * dt;
      if (p.y - p.size > s.h) { p.y = -p.size; p.x = Math.random() * s.w; }
      var x = p.x + Math.sin(time * 0.7 + p.ph) * p.drift;

      var pool = (p.far && s.tilesFar) ? s.tilesFar : tiles;
      if (!pool) {
        
        g.beginPath();
        g.arc(x, p.y, Math.max(0.8, p.size * 0.12), 0, Math.PI * 2);
        g.fillStyle = 'rgba(226,240,255,' + p.a.toFixed(3) + ')';
        g.fill();
        continue;
      }

      var img = pool[p.tile % pool.length];
      var sz = p.size;
      g.save();
      g.globalAlpha = p.a;
      g.translate(x, p.y);
      g.rotate(p.rot + time * p.spin);
      g.drawImage(img, -sz / 2, -sz / 2, sz, sz);
      g.restore();
    }
  }

  

  function build() {
    if (el) return el;
    lastErr = '';
    

    closed = false; prev = 0; t0 = 0;

    var root = document.createElement('div');
    root.className = 'splash';
    root.id = 'splash';
    

    try {
      var rs = root.style;
      rs.position = 'fixed';
      rs.top = '0';
      rs.left = '0';
      rs.width = '100%';
      rs.height = '100%';
      rs.zIndex = '9999';
      rs.display = 'flex';
      rs.alignItems = 'center';
      rs.justifyContent = 'center';
      rs.overflow = 'hidden';
      rs.background = '#05070d';
    } catch (e) {}
    root.setAttribute('role', 'progressbar');
    root.setAttribute('aria-label', 'loading');
    root.setAttribute('aria-valuemin', '0');
    root.setAttribute('aria-valuemax', '100');
    root.setAttribute('aria-valuenow', '0');

    var cv = document.createElement('canvas');
    cv.className = 'splash-snow';
    cv.id = 'splashSnow';
    cv.setAttribute('aria-hidden', 'true');
    
    try {
      var cs = cv.style;
      cs.position = 'absolute';
      cs.top = '0';
      cs.left = '0';
      cs.width = '100%';
      cs.height = '100%';
      cs.display = 'block';
    } catch (e) {}
    root.appendChild(cv);

    var stage = document.createElement('div');
    stage.className = 'splash-stage';

    
    var svgns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(svgns, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    

    svg.setAttribute('class', 'splash-hex');
    svg.setAttribute('aria-hidden', 'true');

    
    try {
      function el2(tag, attrs, cls) {
        var n = document.createElementNS(svgns, tag);
        for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) n.setAttribute(k, String(attrs[k]));
        if (cls) n.setAttribute('class', cls);
        return n;
      }

      
      var outer = el2('g', {}, 'splash-outer');
      [95, 89].forEach(function (r, i) {
        outer.appendChild(el2('circle', { cx: 100, cy: 100, r: r }, 'splash-ring' + (i ? ' splash-ring-dash' : '')));
      });
      
      var ticks = el2('g', {}, 'splash-ticks');
      

      for (var ti = 0; ti < 36; ti++) {
        var ta = (ti * 10) * Math.PI / 180;
        var r0 = 89.5, r1 = 95;
        ticks.appendChild(el2('line', {
          x1: round(100 + Math.cos(ta) * r0), y1: round(100 + Math.sin(ta) * r0),
          x2: round(100 + Math.cos(ta) * r1), y2: round(100 + Math.sin(ta) * r1)
        }));
      }
      outer.appendChild(ticks);

      
      var runes = el2('g', {}, 'splash-runes');
      for (var q = 0; q < 6; q++) {
        var qa = (-90 + q * 60) * Math.PI / 180;
        var rx = round(100 + Math.cos(qa) * 80), ry = round(100 + Math.sin(qa) * 80);
        var rg = el2('g', { transform: 'translate(' + rx + ' ' + ry + ')' }, 'splash-rune');
        rg.appendChild(el2('path', { d: starPath(0, 0, 8.5) }));
        runes.appendChild(rg);
      }
      outer.appendChild(runes);
      svg.appendChild(outer);

      
      var core = el2('g', {}, 'splash-core');
      core.appendChild(el2('circle', { cx: 100, cy: 100, r: 70 }, 'splash-ring splash-ring-in'));
      core.appendChild(el2('path', { d: starPath(100, 100, 62) }, 'splash-star'));
      core.appendChild(el2('path', { d: hexPath(100, 100, 62) }, 'splash-inner-hex'));
      core.appendChild(el2('circle', { cx: 100, cy: 100, r: 13 }, 'splash-rose'));
      core.appendChild(el2('circle', { cx: 100, cy: 100, r: 5.5 }, 'splash-rose-dot'));
      svg.appendChild(core);

      stage.appendChild(svg);
    } catch (e) { lastErr = 'svg: ' + (e && e.message || e); }

    var name = document.createElement('div');
    name.className = 'splash-name';
    name.id = 'splashName';
    name.textContent = appFull();
    stage.appendChild(name);

    var bar = document.createElement('div');
    bar.className = 'splash-bar';
    var fill = document.createElement('i');
    fill.className = 'splash-bar-fill';
    fill.id = 'splashBar';
    bar.appendChild(fill);
    stage.appendChild(bar);

    var stat = document.createElement('div');
    stat.className = 'splash-stat';
    var stxt = document.createElement('span');
    stxt.className = 'splash-stat-t';
    stxt.id = 'splashStat';
    stxt.textContent = t('splash.init', '正在初始化算法表…');
    var spct = document.createElement('b');
    spct.className = 'splash-pct';
    spct.id = 'splashPct';
    spct.textContent = '0%';
    stat.appendChild(stxt);
    stat.appendChild(spct);
    stage.appendChild(stat);

    var hint = document.createElement('div');
    hint.className = 'splash-hint';
    hint.id = 'splashHint';
    hint.textContent = t('splash.skip', '点击跳过');
    stage.appendChild(hint);

    root.appendChild(stage);
    document.body.appendChild(root);

    el = {
      root: root, cv: cv, fill: fill, pct: spct, stat: stxt, hint: hint,
      dur: reduceMotion() ? DURATION_REDUCED : DURATION
    };
    return el;
  }

  

  function setProgress(p) {
    prev = p;
    var v = Math.round(p * 100);
    if (el.fill) el.fill.style.width = (v.toFixed(1)) + '%';
    if (el.pct) el.pct.textContent = v + '%';
    if (el.root) el.root.setAttribute('aria-valuenow', String(v));
  }

  function frame(now) {
    if (closed || !el) return;
    if (!t0) t0 = now;
    var elapsed = now - t0;

    if (snow) {
      var dt = snow.last ? Math.min((now - snow.last) / 1000, 0.05) : 0.016;
      snow.last = now;
      drawSnow(snow, dt, elapsed / 1000);
    }

    var p = nextProgress(prev, elapsed, el.dur, ready());
    setProgress(p);

    if (p >= 1) { finish(); return; }
    raf = tick(frame);
  }

  function finish() {
    if (closed) return;
    closed = true;
    if (raf) { untick(raf); raf = 0; }
    if (timer) { clearTimeout(timer); timer = 0; }
    if (prev < 1) setProgress(1);
    var root = el && el.root;
    if (!root) return;

    try {
      if (el.stat) el.stat.textContent = t('splash.ready', '就绪');
    } catch (e) {}

    var kill = function () {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      try { document.body.style.overflow = ''; } catch (e) {}
      snow = null;
      el = null;
    };
    if (reduceMotion()) { kill(); return; }
    root.classList.add('splash-out');
    setTimeout(kill, FADE);
  }

  function onSkip() { if (!closed) finish(); }

  

  function capable() {
    try {
      if (typeof document === 'undefined' || !document.body) return false;
      if (typeof document.body.appendChild !== 'function') return false;
      if (typeof document.createElement !== 'function') return false;
      if (typeof document.createElementNS !== 'function') return false;
      if (window.__SPLASH_NO_AUTOSTART) return false;
      return true;
    } catch (e) { return false; }
  }

  
  function tick(fn) {
    if (typeof requestAnimationFrame === 'function') return requestAnimationFrame(fn);
    return setTimeout(function () { fn(Date.now()); }, 32);
  }
  function untick(id) {
    if (!id) return;
    if (typeof cancelAnimationFrame === 'function') { try { cancelAnimationFrame(id); } catch (e) {} }
    clearTimeout(id);
  }

  

  function buildMinimal() {
    var root = document.createElement('div');
    root.id = 'splash';
    root.className = 'splash splash-minimal';
    var rs = root.style;
    rs.position = 'fixed'; rs.top = '0'; rs.left = '0';
    rs.width = '100%'; rs.height = '100%';
    rs.zIndex = '9999'; rs.display = 'flex';
    rs.alignItems = 'center'; rs.justifyContent = 'center';
    rs.background = '#05070d'; rs.color = '#e2f0ff';
    var box = document.createElement('div');
    box.style.textAlign = 'center';
    var nm = document.createElement('div');
    nm.id = 'splashName';
    nm.textContent = appFull();
    nm.style.fontSize = '18px';
    var st = document.createElement('div');
    st.id = 'splashStat';
    st.textContent = t('splash.init', '正在初始化算法表…');
    st.style.marginTop = '10px'; st.style.opacity = '0.75';
    box.appendChild(nm); box.appendChild(st);
    root.appendChild(box);
    root.addEventListener('click', function () { if (root.parentNode) root.parentNode.removeChild(root); }, false);
    document.body.appendChild(root);
    el = { root: root, cv: null, fill: null, pct: null, stat: st, hint: null, dur: DURATION };
    return el;
  }

  function start() {
    if (!capable()) return;
    try {
      build();
    } catch (e) {
      
      lastErr = 'build: ' + (e && e.message || e);
      try { console.error('[splash] build 失败，已降级：', lastErr); } catch (e2) {}
      try { buildMinimal(); } catch (e3) { lastErr += ' | minimal: ' + (e3 && e3.message || e3); return; }
    }
    try { document.body.style.overflow = 'hidden'; } catch (e) {}

    
    try {
      if (window.I18N && window.I18N.onChange) {
        window.I18N.onChange(function () {
          if (!el) return;
          if (el.root && el.root.id) {
            var n = document.getElementById('splashName');
            if (n) n.textContent = appFull();
          }
          var h = document.getElementById('splashHint');
          if (h) h.textContent = t('splash.skip', '点击跳过');
          var s = document.getElementById('splashStat');
          if (s && !closed) s.textContent = t('splash.init', '正在初始化算法表…');
        });
      }
    } catch (e) {}

    

    
    try {
      snow = (el && el.cv) ? buildSnow(el.cv) : null;
      if (snow) drawSnow(snow, 0.016, 0);
    } catch (e) { snow = null; lastErr = lastErr || ('snow: ' + (e && e.message || e)); }

    el.root.addEventListener('click', onSkip, false);
    try {
      window.addEventListener('keydown', onSkip, false);
    } catch (e) {}

    if (reduceMotion()) {
      

      setProgress(1);
      timer = setTimeout(finish, DURATION_REDUCED);
      return;
    }

    
    timer = setTimeout(finish, el.dur + 1200);

    raf = tick(frame);
  }

  

  function safeStart() {
    try { start(); } catch (e) {
      try { if (el && el.root && el.root.parentNode) el.root.parentNode.removeChild(el.root); } catch (e2) {}
      try { document.body.style.overflow = ''; } catch (e3) {}
      el = null; closed = true;
    }
  }

  var API = {
    start: safeStart,
    skip: onSkip,
    geom: geom,
    starPath: starPath,
    hexPath: hexPath,
    triPoints: triPoints,
    triPath: triPath,
    renderFlake: renderFlake,
    nextProgress: nextProgress,
    
    _state: function () { return { closed: closed, prev: prev }; },
    
    
    snowCount: snowCount,
    flakeSpec: flakeSpec,
    
    _diag: function () {
      return {
        ok: !!(el && el.root && el.root.parentNode),
        err: lastErr || '',
        capable: (typeof capable === 'function') ? capable() : false,
        minimal: !!(el && el.root && /splash-minimal/.test(el.root.className || ''))
      };
    }
  };

  if (typeof window !== 'undefined') window.Splash = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;

  try {
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', safeStart, false);
      } else {
        safeStart();
      }
    }
  } catch (e) {}
})();
