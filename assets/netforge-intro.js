/* ------------------------------------------------------------------
   Netforge — intro animation (adaptativa)

   NetforgeIntro.create(host, {
     profile : 'site' | 'piece'   perfil de tiempos
     theme   : 'dark' | 'paper'
     grid    : bool               retícula de puntos de fondo
     bar     : bool               barra de progreso fina
     tagline : bool               cierre "diseñado píxel a píxel"
     lang    : 'es' | 'en'
     loop    : bool
     autoplay: bool               (default true; false = esperar .play())
     onEnd   : fn()
   }) -> controlador

   El JS sólo mide, arranca y reinicia. El movimiento es 100 % CSS.
------------------------------------------------------------------ */
(function (global) {
  'use strict';

  /* posiciones del logo, en % del cuadro (mismo sistema en todo el sitio) */
  var MARKS = [
    { l: 4,  t: 56, s: 17, c: 'a' },
    { l: 29, t: 30, s: 26, c: 'b' },
    { l: 70, t: 62, s: 13, c: 'a' },
    { l: 38, t: 2,  s: 15, c: 'b' },
    { l: 11, t: 22, s: 10, c: 'a' }
  ];

  var TAGLINE = { es: 'forjado píxel a píxel', en: 'forged pixel by pixel' };

  var DURATION = { site: 2900, piece: 6000 };

  function reduced() {
    return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }

  function create(host, o) {
    o = o || {};
    var profile = o.profile === 'site' ? 'site' : 'piece';
    var theme   = o.theme || (profile === 'site' ? 'dark' : 'paper');
    var lang    = o.lang === 'en' ? 'en' : 'es';
    var wantGrid = o.grid !== undefined ? !!o.grid : profile === 'piece';
    var wantBar  = o.bar  !== undefined ? !!o.bar  : profile === 'site';
    var wantTag  = o.tag  !== undefined ? !!o.tag  : profile === 'piece';

    var root = el('div', 'pxi');
    root.setAttribute('data-profile', profile);
    root.setAttribute('data-theme', theme);
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', 'Netforge');

    var bg = el('div', 'pxi-bg');
    root.appendChild(bg);

    var grid = null;
    if (wantGrid) { grid = el('div', 'pxi-grid'); root.appendChild(grid); }

    var stage = el('div', 'pxi-stage');
    var settle = el('div', 'pxi-settle');
    var logo = el('div', 'pxi-logo');

    var marks = el('div', 'pxi-marks');
    MARKS.forEach(function (m) {
      var d = el('div', 'pxi-mark');
      d.style.left = m.l + '%';
      d.style.top = m.t + '%';
      d.style.width = m.s + '%';
      d.style.height = m.s + '%';
      d.style.background = m.c === 'a' ? 'var(--pxi-a)' : 'var(--pxi-b)';
      marks.appendChild(d);
    });

    var word = el('div', 'pxi-word');
    word.textContent = 'Netforge';

    logo.appendChild(marks);
    logo.appendChild(word);
    settle.appendChild(logo);
    stage.appendChild(settle);

    var bar = null;
    if (wantBar) {
      bar = el('div', 'pxi-bar');
      bar.appendChild(el('i'));
      stage.appendChild(bar);
    }

    var tag = null;
    if (wantTag) {
      tag = el('div', 'pxi-tag');
      ['es', 'en'].forEach(function (k) {
        var s = el('span');
        s.setAttribute('data-pxi-lang', k);
        s.textContent = TAGLINE[k];
        if (k === lang) s.className = 'is-on';
        tag.appendChild(s);
      });
      stage.appendChild(tag);
    }

    root.appendChild(stage);
    host.appendChild(root);

    /* -- medida adaptativa ------------------------------------------
       El perfil "site" usa clamp() puro en CSS. El perfil "piece" se
       adapta al contenedor: horizontal en 16:9 / 1:1, apilado en 9:16. */
    var ro = null;
    function layout() {
      if (profile === 'site') return;
      var w = root.clientWidth, h = root.clientHeight;
      if (!w || !h) return;
      var portrait = (w / h) < 1.15;
      root.setAttribute('data-orient', portrait ? 'portrait' : 'landscape');
      // "Netforge" es ~35% más ancho que el wordmark anterior: los factores
      // están recalculados para que el logo siga ocupando ~32% del ancho.
      var f = portrait ? Math.min(w * 0.180, h * 0.115)
                       : Math.min(w * 0.059, h * 0.130);
      root.style.setProperty('--pxi-f', Math.max(16, f).toFixed(2) + 'px');
      root.style.setProperty('--pxi-gs', Math.max(16, Math.min(w, h) * 0.0444).toFixed(2) + 'px');
    }
    layout();
    if (profile === 'piece') {
      if (global.ResizeObserver) { ro = new ResizeObserver(layout); ro.observe(root); }
      else { global.addEventListener('resize', layout); }
    }

    /* -- reproducción ------------------------------------------------ */
    var endTimer = null, loopTimer = null, ended = false;
    var loop = !!o.loop;
    var dur = DURATION[profile];

    function clearTimers() { clearTimeout(endTimer); clearTimeout(loopTimer); }

    function finish() {
      ended = true;
      root.classList.add('is-done');
      if (typeof o.onEnd === 'function') o.onEnd();
      // sin bucle si el usuario pidió menos movimiento: quedaría parpadeando
      if (loop && !reduced()) loopTimer = setTimeout(play, 700);
    }

    function play() {
      clearTimers();
      ended = false;
      root.classList.remove('is-done', 'is-run');
      if (reduced()) { root.classList.add('is-done'); finish(); return; }
      void root.offsetWidth;           // reinicia las animaciones CSS
      layout();
      root.classList.add('is-run');
      endTimer = setTimeout(finish, dur);
    }

    if (o.autoplay !== false) play();

    return {
      el: root,
      logoEl: logo,
      barEl: bar,
      bgEl: bg,
      duration: dur,
      play: play,
      replay: play,
      isDone: function () { return ended; },
      setLang: function (l) {
        lang = l === 'en' ? 'en' : 'es';
        if (!tag) return;
        Array.prototype.forEach.call(tag.querySelectorAll('[data-pxi-lang]'), function (s) {
          s.className = s.getAttribute('data-pxi-lang') === lang ? 'is-on' : '';
        });
      },
      setTheme: function (t) { theme = t === 'paper' ? 'paper' : 'dark'; root.setAttribute('data-theme', theme); },
      setLoop: function (v) {
        loop = !!v;
        if (!loop) clearTimeout(loopTimer);
        else if (ended && !reduced()) loopTimer = setTimeout(play, 700);
      },
      destroy: function () {
        clearTimers();
        if (ro) ro.disconnect(); else global.removeEventListener('resize', layout);
        if (root.parentNode) root.parentNode.removeChild(root);
      }
    };
  }

  global.NetforgeIntro = { create: create, MARKS: MARKS, TAGLINE: TAGLINE, reduced: reduced };
})(window);
