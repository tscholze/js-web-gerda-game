/* Sprachen. Alle sichtbaren Texte stehen in js/lang/<Kürzel>.js; beide Dateien haben denselben Aufbau.
 * Englisch ist Standard. Umschalten: Optionen, Taste L im Hauptmenü oder ?lang=de in der Adresse. */
(function (G) {
  'use strict';

  G.LANGS = ['en', 'de'];
  G.TEXTS = {};

  var wish = /[?&]lang=(en|de)\b/.exec(location.search);
  if (wish) G.opts.lang = wish[1];

  /* Alle Texte der gewählten Sprache */
  G.texts = function () { return G.TEXTS[G.opts.lang]; };
  /* Einzelner Text der Oberfläche; Texte mit Platzhalter sind Funktionen */
  G.tr = function (key, value) {
    var v = G.texts().ui[key];
    return typeof v === 'function' ? v(value) : v;
  };
  G.otherLang = function () { return G.LANGS[(G.LANGS.indexOf(G.opts.lang) + 1) % G.LANGS.length]; };

  /* Titel und Beschriftungen der Webseite */
  G.labelPage = function () {
    var canvas = document.getElementById('game'), meta = document.querySelector('meta[name="description"]');
    if (G.manual) return;                       // die Testseite behält ihren eigenen Titel
    document.documentElement.lang = G.opts.lang;
    document.title = G.tr('pageTitle');
    if (meta) meta.content = G.tr('pageInfo');
    if (canvas) canvas.setAttribute('aria-label', G.tr('canvasLabel'));
  };
  G.setLang = function (lang) {
    if (G.LANGS.indexOf(lang) < 0) return;
    G.opts.lang = lang; G.storeOpts(); G.labelPage();
  };
})(window.Gerda);
