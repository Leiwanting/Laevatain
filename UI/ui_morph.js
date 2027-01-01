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

  var SVGNS = 'http://www.w3.org/2000/svg';

  function reduceMotion() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) { return false; }
  }

  

  var CMD_RE = /([MmLlHhVvCcSsQqTtAaZz])\s*([^MmLlHhVvCcSsQqTtAaZz]*)/g;
  var NUM_RE = /-?\d*\.?\d+(?:[eE][-+]?\d+)?/g;

  function parsePath(d) {
    var out = [], m;
    CMD_RE.lastIndex = 0;
    var s = String(d === undefined || d === null ? '' : d);
    while ((m = CMD_RE.exec(s)) !== null) {
      var nums = (m[2] || '').trim();
      var v = [], p;
      if (nums) {
        NUM_RE.lastIndex = 0;
        while ((p = NUM_RE.exec(nums)) !== null) v.push(parseFloat(p[0]));
      }
      out.push({ c: m[1], v: v });
    }
    return out;
  }

  function compatible(a, b) {
    var A = parsePath(a), B = parsePath(b), i, j;
    if (A.length !== B.length) return false;
    for (i = 0; i < A.length; i++) {
      if (A[i].c !== B[i].c) return false;
      if (A[i].v.length !== B[i].v.length) return false;
      for (j = 0; j < A[i].v.length; j++) {
        if (!isFinite(A[i].v[j]) || !isFinite(B[i].v[j])) return false;
      }
    }
    return true;
  }

  
  function num(x) {
    var s = x.toFixed(3);
    if (s.indexOf('.') >= 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
    return s === '-0' ? '0' : s;
  }

  function lerpPath(a, b, t) {
    if (!compatible(a, b)) return t < 0.5 ? a : b;      
    var A = parsePath(a), B = parsePath(b), out = '', i, j;
    for (i = 0; i < A.length; i++) {
      out += A[i].c;
      for (j = 0; j < A[i].v.length; j++) {
        out += (j ? ' ' : '') + num(A[i].v[j] + (B[i].v[j] - A[i].v[j]) * t);
      }
      if (i < A.length - 1) out += ' ';
    }
    return out;
  }

  

  var ZETA = 0.62;    
  var OMEGA = 12;     

  function spring(u, zeta, omega) {
    if (!(u > 0)) return 0;
    if (u >= 1) return 1;
    var z = (zeta === undefined) ? ZETA : zeta;
    var w = (omega === undefined) ? OMEGA : omega;
    if (z >= 1) return u;                                
    var wd = w * Math.sqrt(1 - z * z);
    var e = Math.exp(-z * w * u);
    return 1 - e * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u));
  }

  

  var ICONS = {
    
    menu: {
      vb: '0 0 24 24',
      p: [
        { d: 'M4 7 L20 7', o: 1 },
        { d: 'M4 12 L20 12', o: 1 },
        { d: 'M4 17 L20 17', o: 1 }
      ]
    },
    close: {
      vb: '0 0 24 24',
      p: [
        { d: 'M6 6 L18 18', o: 1 },
        { d: 'M12 12 L12 12', o: 0 },
        { d: 'M6 18 L18 6', o: 1 }
      ]
    },
    
    chevR: { vb: '0 0 24 24', p: [{ d: 'M9 6 L15 12 L9 18', o: 1 }] },
    chevD: { vb: '0 0 24 24', p: [{ d: 'M6 9 L12 15 L18 9', o: 1 }] }
  };

  
  var PAIRS = [['menu', 'close'], ['chevR', 'chevD']];

  

  function mount(host, name) {
    if (typeof document === 'undefined') return null;
    

    if (typeof document.createElementNS !== 'function') return null;
    var ic = ICONS[name];
    if (!ic) return null;
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', ic.vb);
    svg.setAttribute('class', 'morph-ico');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('data-morph', name);
    svg.__paths = [];
    for (var i = 0; i < ic.p.length; i++) {
      var p = document.createElementNS(SVGNS, 'path');
      p.setAttribute('d', ic.p[i].d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      if (ic.p[i].o !== 1 && p.style) p.style.opacity = String(ic.p[i].o);
      svg.appendChild(p);
      svg.__paths.push(p);
    }
    if (host && host.appendChild) host.appendChild(svg);
    return svg;
  }

  function curOp(el) {
    var s = (el.style && el.style.opacity) ? el.style.opacity : '';
    var v = parseFloat(s);
    return isNaN(v) ? 1 : v;
  }

  function animate(el, fromD, toD, fromO, toO, opts) {
    opts = opts || {};
    var dur = (typeof opts.duration === 'number') ? opts.duration : 420;
    if (dur <= 0 || reduceMotion()) {
      el.setAttribute('d', toD);
      if (el.style && toO !== undefined) el.style.opacity = String(toO);
      return null;
    }
    if (el.__morph && el.__morph.cancel) el.__morph.cancel();

    var t0 = null, raf = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var u = Math.min(1, (ts - t0) / dur);
      var pr = spring(u, opts.zeta, opts.omega);
      el.setAttribute('d', lerpPath(fromD, toD, pr));
      if (el.style && toO !== undefined) {
        el.style.opacity = String(fromO + (toO - fromO) * Math.min(1, u));
      }
      if (u >= 1) {
        el.setAttribute('d', toD);
        if (el.style && toO !== undefined) el.style.opacity = String(toO);
        el.__morph = null;
        return;
      }
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    var h = {
      cancel: function () {
        if (raf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(raf);
        el.__morph = null;
      }
    };
    el.__morph = h;
    return h;
  }

  
  function set(svg, name) {
    if (!svg) return;
    var ic = ICONS[name];
    if (!ic || !svg.__paths || svg.__paths.length !== ic.p.length) return;
    for (var i = 0; i < svg.__paths.length; i++) {
      svg.__paths[i].setAttribute('d', ic.p[i].d);
      if (svg.__paths[i].style) svg.__paths[i].style.opacity = String(ic.p[i].o);
    }
    svg.setAttribute('data-morph', name);
  }

  
  function to(svg, name, opts) {
    if (!svg) return;
    var ic = ICONS[name];
    if (!ic) return;
    var cur = svg.__paths || [];
    if (cur.length !== ic.p.length) { set(svg, name); return; }
    for (var i = 0; i < cur.length; i++) {
      animate(cur[i], cur[i].getAttribute('d'), ic.p[i].d, curOp(cur[i]), ic.p[i].o, opts);
    }
    svg.setAttribute('data-morph', name);
  }

  

  function decorateDetails(d) {
    if (!d || d.__morphChev) return;
    var s = (d.querySelector) ? d.querySelector('summary') : null;
    if (!s) return;
    var svg = mount(s, d.open ? 'chevD' : 'chevR');
    if (!svg) return;
    svg.setAttribute('class', 'morph-ico morph-chev');
    d.__morphChev = svg;
    d.addEventListener('toggle', function () {
      to(svg, d.open ? 'chevD' : 'chevR');
    });
  }

  function decorateAll() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    var ds = document.querySelectorAll('details'), i;
    for (i = 0; i < ds.length; i++) {
      
      var ex = ds[i].__morphChev;
      if (ex && ex.parentNode) continue;
      ds[i].__morphChev = null;
      decorateDetails(ds[i]);
    }
  }

  function boot() {
    decorateAll();
    
    if (window.I18N && window.I18N.onChange) {
      window.I18N.onChange(function () { decorateAll(); });
    }
  }

  var API = {
    parse: parsePath,
    compatible: compatible,
    lerp: lerpPath,
    spring: spring,
    num: num,
    mount: mount,
    set: set,
    to: to,
    decorateAll: decorateAll,
    reduceMotion: reduceMotion,
    ICONS: ICONS,
    PAIRS: PAIRS,
    ZETA: ZETA,
    OMEGA: OMEGA
  };

  if (typeof window !== 'undefined') {
    window.Morph = API;
    if (typeof document !== 'undefined') {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
      } else {
        boot();
      }
    }
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})();
