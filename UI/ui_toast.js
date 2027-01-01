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

  var MAX_STACK = 3;
  var box = null;
  var seq = 0;

  function reduceMotion() {
    try {
      return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) { return false; }
  }

  function ensureBox() {
    if (box && box.parentNode) return box;
    box = document.getElementById('toastBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toastBox';
      box.className = 'toast-box';
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    return box;
  }

  function iconFor(type) {
    if (type === 'ok') return '✓';
    if (type === 'err') return '✕';
    if (type === 'warn') return '!';
    return 'i';
  }

  function show(msg, type, ms) {
    msg = (msg === undefined || msg === null) ? '' : String(msg);
    if (!msg) return null;
    if (!type) type = 'info';
    var b = ensureBox();

    while (b.children.length >= MAX_STACK) b.removeChild(b.firstChild);

    var el = document.createElement('div');
    el.className = 'toast toast--' + type + (reduceMotion() ? ' toast--nomotion' : '');
    el.setAttribute('data-toast-id', ++seq);

    var ic = document.createElement('span');
    ic.className = 'toast-ic';
    ic.textContent = iconFor(type);

    var tx = document.createElement('span');
    tx.className = 'toast-tx';
    tx.textContent = msg;      

    el.appendChild(ic);
    el.appendChild(tx);

    var timer = null;
    var close = function () {
      if (!el.parentNode) return;
      if (timer) clearTimeout(timer);
      el.classList.add('toast--out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
    };

    el.addEventListener('click', close);
    b.appendChild(el);

    var life = (typeof ms === 'number') ? ms : (type === 'err' ? 4200 : 2600);
    if (life > 0) timer = setTimeout(close, life);
    
    el.addEventListener('mouseenter', function () { if (timer) { clearTimeout(timer); timer = null; } });
    el.addEventListener('mouseleave', function () { if (!timer && life > 0) timer = setTimeout(close, 900); });

    return { close: close, el: el };
  }

  
  function bridge() {
    var m = document.getElementById('msg');
    if (!m || typeof MutationObserver === 'undefined') return;
    var last = '';
    var ob = new MutationObserver(function () {
      var txt = (m.textContent || '').trim();
      if (!txt || txt === last) return;
      last = txt;
      if (txt.length > 60) return;                 
      var cls = m.className || '';
      var type = /err|error/.test(cls) ? 'err' : (/ok|success/.test(cls) ? 'ok' : 'info');
      show(txt, type);
    });
    ob.observe(m, { childList: true, characterData: true, subtree: true });
  }

  function boot() {
    ensureBox();
    bridge();
  }

  window.Toast = { show: show, boot: boot };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
