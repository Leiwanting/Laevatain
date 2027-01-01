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

  var tip = null;
  var timer = null;
  var current = null;
  var DELAY = 320;

  function isTouch() {
    try {
      return ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    } catch (e) { return false; }
  }

  function ensure() {
    if (tip && tip.parentNode) return tip;
    tip = document.createElement('div');
    tip.className = 'tooltip hidden';
    tip.id = 'tooltip';
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    return tip;
  }

  function place(el) {
    var t = ensure();
    var r = el.getBoundingClientRect();
    t.classList.remove('hidden');
    
    var tw = t.offsetWidth, th = t.offsetHeight;
    var pad = 8;
    var left = r.left + r.width / 2 - tw / 2;
    var top = r.top - th - pad;

    if (top < pad) top = r.bottom + pad;             
    if (left < pad) left = pad;
    var maxLeft = window.innerWidth - tw - pad;
    if (left > maxLeft) left = Math.max(pad, maxLeft);

    t.style.left = left + 'px';
    t.style.top = top + 'px';
    t.classList.add('tooltip--on');
  }

  function show(el) {
    var txt = el.getAttribute('data-tip');
    if (!txt) return;
    var t = ensure();
    if (current === el && !t.classList.contains('hidden')) return;
    current = el;
    t.textContent = txt;
    place(el);
  }

  function hide() {
    if (timer) { clearTimeout(timer); timer = null; }
    var t = ensure();
    t.classList.remove('tooltip--on');
    t.classList.add('hidden');
    current = null;
  }

  function schedule(el) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(function () { show(el); }, DELAY);
  }

  function closestTip(node) {
    while (node && node !== document) {
      if (node.getAttribute && node.getAttribute('data-tip')) return node;
      node = node.parentNode;
    }
    return null;
  }

  function boot() {
    ensure();
    var touch = isTouch();

    document.addEventListener('mouseover', function (e) {
      if (touch) return;                              
      var el = closestTip(e.target);
      if (el) schedule(el);
    });

    document.addEventListener('mouseout', function (e) {
      if (touch) return;
      var el = closestTip(e.target);
      if (el) { if (timer) { clearTimeout(timer); timer = null; } hide(); }
    });

    document.addEventListener('focusin', function (e) {
      var el = closestTip(e.target);
      if (el) show(el);
    });
    document.addEventListener('focusout', function () { hide(); });

    if (touch) {
      document.addEventListener('click', function (e) {
        var el = closestTip(e.target);
        if (el) { show(el); return; }
        hide();                                       
      }, true);
    }

    window.addEventListener('scroll', function () { if (current) hide(); }, true);
    window.addEventListener('resize', function () { if (current) hide(); });
  }

  window.Tooltip = { show: show, hide: hide, boot: boot };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
