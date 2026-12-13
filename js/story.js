/* Geschichte: Wer steht wo? Die Texte dazu stehen in js/lang/ in derselben Reihenfolge.
 * Ein Bild einer Szene: bg = Landschaft, cast = Figuren, who = Index der sprechenden Figur
 * (ohne who spricht der Erzähler).
 * water = Fluss im Vordergrund; der Wert ist die Stelle, an der Gerdas Hals aus dem Wasser schaut. */
(function (G) {
  'use strict';

  var GERDA_SHY = { a: 'gerda', x: 250, h: 112, shiver: 1 };
  var GERDA_CAPE = { a: 'gerda', x: 250, h: 112, cape: true };
  function pandas(x, opt) {
    return [0, 1, 2].map(function (i) {
      var p = { a: 'panda', x: x + i * 88, dir: -1, scarf: i, scale: 1.7 };
      for (var k in opt) p[k] = opt[k];
      return p;
    });
  }
  function mila(x, opt) {
    var p = { a: 'panda', x: x, dir: -1, flower: true, scale: 1.25 };
    for (var k in opt) p[k] = opt[k];
    return p;
  }

  G.SCENES = {
    intro: [
      { bg: 'village', cast: [GERDA_SHY].concat(pandas(600, { happy: true })) },
      { bg: 'village', cast: [GERDA_SHY].concat(pandas(600, { happy: true })), who: 0 },
      { bg: 'village', cast: [GERDA_SHY].concat(pandas(600, { happy: true })), who: 2 },
      { bg: 'river', cast: [{ a: 'gerda', x: 420, h: 112, shiver: 0.4 }] },
      { bg: 'village', cast: [{ a: 'gerda', x: 300, h: 112, shiver: 1 }, mila(640, { sad: true })], who: 1 },
      { bg: 'village', cast: [{ a: 'gerda', x: 300, h: 112, shiver: 1 }, mila(640)], who: 0 },
      { bg: 'river', water: 358, cast: [{ a: 'gerda', x: 330, y: 504, h: 134, shiver: 0.5 }, mila(640, { wave: true })], who: 1 }
    ],
    'after-1-B': [
      { bg: 'river', cast: [GERDA_SHY, { a: 'bat', x: 640, y: 330, scale: 3, dir: -1, baron: true }], who: 1 },
      { bg: 'river', cast: [GERDA_SHY].concat(pandas(600, {})), who: 1 },
      { bg: 'river', cast: [{ a: 'gerda', x: 250, h: 112, cape: true, shiver: 0.4 }].concat(pandas(600, { happy: true })), who: 0 },
      { bg: 'river', cast: [GERDA_CAPE, { a: 'funzel', x: 660, y: 280, scale: 1.8, dir: -1 }], who: 1 }
    ],
    'after-2-B': [
      { bg: 'desert', cast: [GERDA_CAPE, { a: 'porcupine', x: 660, scale: 3, dir: -1, red: true, scarf: true }], who: 1 },
      { bg: 'desert', cast: [GERDA_CAPE, { a: 'porcupine', x: 660, scale: 3, dir: -1, red: true, scarf: true }], who: 0 },
      { bg: 'desert', cast: [GERDA_CAPE].concat(pandas(600, { happy: true })), who: 2 },
      { bg: 'desert', cast: [GERDA_CAPE, { a: 'funzel', x: 660, y: 280, scale: 1.8, dir: -1 }], who: 1 }
    ],
    'after-3-B': [
      { bg: 'castle', cast: [GERDA_CAPE, { a: 'grummel', x: 680, scale: 1.7, dir: -1 }], who: 1 },
      { bg: 'castle', cast: [GERDA_CAPE, { a: 'grummel', x: 680, scale: 1.7, dir: -1 }], who: 1 },
      { bg: 'castle', cast: [GERDA_CAPE, { a: 'grummel', x: 680, scale: 1.7, dir: -1 }], who: 0 },
      { bg: 'village', cast: [GERDA_CAPE, { a: 'grummel', x: 480, scale: 1.4, dir: -1, happy: true }].concat(pandas(660, {})), who: 3 },
      { bg: 'village', cast: [GERDA_CAPE, mila(440, { happy: true })].concat(pandas(600, { sad: true })), who: 3 },
      { bg: 'village', cast: [{ a: 'gerda', x: 250, h: 134, cape: true, happy: true }, mila(440, { happy: true, wave: true })].concat(pandas(600, { happy: true, sing: true })), who: 0 },
      { bg: 'village', party: true, cast: [{ a: 'gerda', x: 330, h: 134, cape: true, happy: true }, mila(200, { happy: true, sing: true }), { a: 'grummel', x: 520, scale: 1.4, dir: -1, happy: true }].concat(pandas(690, { happy: true, sing: true })) }
    ]
  };

  /* Texte aus js/lang/ anhängen; sie folgen der gewählten Sprache */
  Object.keys(G.SCENES).forEach(function (id) {
    G.SCENES[id].forEach(function (p, i) {
      Object.defineProperty(p, 'text', { get: function () { return G.texts().scenes[id][i]; } });
    });
  });
  Object.defineProperty(G, 'MSG', { get: function () { return G.texts().msg; } });
  G.pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };
})(window.Gerda);
