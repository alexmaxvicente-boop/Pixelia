/* ------------------------------------------------------------------
   Netforge — cambio de idioma de las páginas legales.
   Comparte la misma clave de almacenamiento que el sitio, así que si
   alguien llega leyendo en inglés, estas páginas lo respetan.
------------------------------------------------------------------ */
(function () {
  'use strict';

  var lang = 'es';

  function apply(next) {
    lang = next === 'en' ? 'en' : 'es';
    document.documentElement.lang = lang;

    // Valor explícito, no cadena vacía: legal.css oculta [data-lang="en"] por
    // omisión para que no parpadeen los dos idiomas antes de que corra el JS,
    // y vaciar el estilo en línea devolvería el control a esa regla.
    document.querySelectorAll('[data-lang]').forEach(function (n) {
      n.style.display = n.getAttribute('data-lang') === lang ? 'inline' : 'none';
    });
    var pill = document.querySelector('.lg-pill');
    if (pill) pill.style.transform = lang === 'en' ? 'translateX(36px)' : 'none';
    document.querySelectorAll('.lg-lang b').forEach(function (b) {
      b.setAttribute('data-on', b.getAttribute('data-code') === lang ? '1' : '0');
    });
    // los títulos del documento también cambian
    var t = document.querySelector('[data-title-' + lang + ']');
    if (t) document.title = t.getAttribute('data-title-' + lang);
  }

  try {
    if (localStorage.getItem('netforge-lang') === 'en') apply('en'); else apply('es');
  } catch (e) { apply('es'); }

  var btn = document.querySelector('.lg-lang');
  if (btn) btn.addEventListener('click', function () {
    var next = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('netforge-lang', next); } catch (e) {}
    apply(next);
  });
})();
