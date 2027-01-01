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

  var refs = null;
  var fabIcon = null;

  function t(k) { return (window.I18N && window.I18N.t) ? window.I18N.t(k) : k; }

  var NAV = [
    { key: 'side.goTool',       target: 'algo',           scroll: true },
    { key: 'side.goVersion',    target: 'verCard',        open: true },
    { key: 'side.goFormat',     target: 'docFormat',      open: true },
    { key: 'side.goUsage',      target: 'docUsage',       open: true },
    { key: 'side.goDisclaimer', target: 'docDisclaimer',  scroll: true },
    

    { key: 'side.playSplash',   splash: true }
  ];

  function build() {
    if (refs) return refs;

    var mask = document.createElement('div');
    mask.className = 'side-mask hidden';
    mask.id = 'sideMask';

    var bar = document.createElement('aside');
    bar.className = 'sidebar';
    bar.id = 'sidebar';
    bar.setAttribute('aria-hidden', 'true');

    
    var head = document.createElement('div');
    head.className = 'side-head';
    var title = document.createElement('span');
    title.className = 'side-title';
    title.setAttribute('data-i18n', 'app.name');
    title.textContent = t('app.name');
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'side-close';
    close.id = 'sideClose';
    close.setAttribute('aria-label', 'close');
    close.setAttribute('data-i18n', 'side.close');
    close.textContent = t('side.close');
    head.appendChild(title);
    head.appendChild(close);

    
    var langWrap = document.createElement('div');
    langWrap.className = 'side-sec';
    var langT = document.createElement('div');
    langT.className = 'side-sec-t';
    langT.setAttribute('data-i18n', 'side.language');
    langT.textContent = t('side.language');
    langWrap.appendChild(langT);
    var grid = document.createElement('div');
    grid.className = 'lang-grid';
    grid.id = 'langGrid';
    langWrap.appendChild(grid);

    
    var navWrap = document.createElement('div');
    navWrap.className = 'side-sec';
    var navT = document.createElement('div');
    navT.className = 'side-sec-t';
    navT.setAttribute('data-i18n', 'side.nav');
    navT.textContent = t('side.nav');
    navWrap.appendChild(navT);
    var navList = document.createElement('div');
    navList.className = 'side-nav';
    navList.id = 'sideNav';
    navWrap.appendChild(navList);

    
    var note = document.createElement('p');
    note.className = 'side-note';
    note.setAttribute('data-i18n', 'side.note');
    note.textContent = t('side.note');

    bar.appendChild(head);
    bar.appendChild(langWrap);
    bar.appendChild(navWrap);
    bar.appendChild(note);

    
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'side-fab';
    fab.id = 'sideFab';
    fab.setAttribute('aria-label', 'menu');
    
    fabIcon = (window.Morph && window.Morph.mount) ? window.Morph.mount(fab, 'menu') : null;
    if (!fabIcon) fab.innerHTML = '<span class="side-fab-bars"></span>';
    var fabTx = document.createElement('span');
    fabTx.className = 'side-fab-tx';
    fabTx.setAttribute('data-i18n', 'side.open');
    fabTx.textContent = t('side.open');
    fab.appendChild(fabTx);

    document.body.appendChild(mask);
    document.body.appendChild(bar);
    

    var host = document.getElementById('sideFabHost');
    if (host) {
      fab.classList.add('side-fab--inbar');
      host.appendChild(fab);
    } else {
      document.body.appendChild(fab);
    }

    refs = { mask: mask, bar: bar, grid: grid, nav: navList, fab: fab, close: close, fabIcon: fabIcon };
    return refs;
  }

  function renderLangs() {
    var r = refs || build();
    var cur = (window.I18N && window.I18N.get) ? window.I18N.get() : 'zh-CN';
    var langs = (window.I18N && window.I18N.LANGS) ? window.I18N.LANGS : [];
    r.grid.innerHTML = '';
    for (var i = 0; i < langs.length; i++) {
      (function (L) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lang-btn' + (L.code === cur ? ' lang-btn--on' : '');
        b.setAttribute('data-lang', L.code);
        b.setAttribute('lang', L.code);
        if (L.code === cur) b.setAttribute('aria-current', 'true');
        var s = document.createElement('span');
        s.className = 'lang-btn-short';
        s.textContent = L.short;
        var n = document.createElement('span');
        n.className = 'lang-btn-name';
        n.textContent = L.native;
        b.appendChild(s);
        b.appendChild(n);
        b.addEventListener('click', function () {
          if (window.I18N) window.I18N.set(L.code);
          if (window.Toast) window.Toast.show(t('toast.langset'), 'ok');
          close();
        });
        r.grid.appendChild(b);
      })(langs[i]);
    }
  }

  function renderNav() {
    var r = refs || build();
    r.nav.innerHTML = '';
    for (var i = 0; i < NAV.length; i++) {
      (function (item) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'side-nav-btn';
        b.setAttribute('data-i18n', item.key);
        b.textContent = t(item.key);
        b.addEventListener('click', function () {
          if (item.splash) {
            try {
              if (window.Splash && typeof window.Splash.start === 'function') {
                window.Splash.start();
                

                var d = (window.Splash._diag && window.Splash._diag()) || null;
                if (d && !d.ok) {
                  var why = d.err || (d.capable ? '未知' : '环境不支持');
                  try { if (window.Toast && window.Toast.show) window.Toast.show('开屏未显示：' + why, 'warn'); } catch (e2) {}
                }
              } else {
                try { if (window.Toast && window.Toast.show) window.Toast.show('开屏脚本未加载（ui_splash.js）', 'warn'); } catch (e3) {}
              }
            } catch (e) {}
          } else {
            go(item);
          }
          close();
        });
        r.nav.appendChild(b);
      })(NAV[i]);
    }
  }

  function go(item) {
    var el = document.getElementById(item.target);
    if (!el) return;                                  
    if (item.open && el.tagName === 'DETAILS') el.open = true;
    try {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      el.scrollIntoView();                            
    }
  }

  function open() {
    var r = refs || build();
    r.mask.classList.remove('hidden');
    r.bar.classList.add('sidebar--on');
    r.bar.setAttribute('aria-hidden', 'false');
    r.fab.classList.add('side-fab--off');
    if (window.Morph && r.fabIcon) window.Morph.to(r.fabIcon, 'close');
  }

  function close() {
    var r = refs || build();
    r.mask.classList.add('hidden');
    r.bar.classList.remove('sidebar--on');
    r.bar.setAttribute('aria-hidden', 'true');
    r.fab.classList.remove('side-fab--off');
    if (window.Morph && r.fabIcon) window.Morph.to(r.fabIcon, 'menu');
  }

  function boot() {
    build();
    renderLangs();
    renderNav();

    refs.fab.addEventListener('click', open);
    refs.close.addEventListener('click', close);
    refs.mask.addEventListener('click', close);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) close();
    });

    
    if (window.I18N) {
      window.I18N.onChange(function () {
        renderLangs();
        renderNav();
        if (window.I18N.apply) window.I18N.apply(refs.bar);
      });
    }
  }

  window.Sidebar = { open: open, close: close, boot: boot };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
