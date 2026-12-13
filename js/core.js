/* Grundlagen: Konstanten, Hilfsfunktionen, Tastatur, Spielstand. */
window.Gerda = window.Gerda || {};
(function (G) {
  'use strict';

  G.VW = 960;          // logische Bildbreite
  G.VH = 540;          // logische Bildhöhe
  G.T = 40;            // Kachelgröße
  G.ROWS = 14;         // Levelhöhe in Kacheln
  G.CAM_Y = 20;        // die oberste Kachelreihe ist halb verdeckt
  G.FONT = '"Trebuchet MS", Verdana, sans-serif';
  G.debug = /[?&]debug\b/.test(location.search);

  G.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  G.approach = function (v, target, step) {
    return v < target ? Math.min(v + step, target) : Math.max(v - step, target);
  };
  G.lerp = function (a, b, t) { return a + (b - a) * t; };
  G.rand = function (a, b) { return a + Math.random() * (b - a); };
  /* Stabile Pseudo-Zufallszahl 0..1 zu einer Ganzzahl (für Deko, die nicht flackern darf). */
  G.hash = function (n) {
    var s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  G.overlap = function (a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  };

  /* ---------- Tastatur ---------- */
  var KEYS = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    Space: 'jump',
    ShiftLeft: 'run', ShiftRight: 'run', KeyK: 'run',
    KeyX: 'shoot', KeyJ: 'shoot',
    Enter: 'ok', NumpadEnter: 'ok',
    Escape: 'pause', KeyP: 'pause',
    KeyM: 'mute'
  };
  var down = {};      // Taste (code) -> gedrückt
  var pressed = {};   // Aktion -> seit dem letzten Schritt neu gedrückt

  G.input = {
    held: function (action) {
      if (pressed[action]) return true;   // auch ganz kurzes Antippen zählt
      for (var code in down) if (down[code] && KEYS[code] === action) return true;
      return false;
    },
    hit: function (action) { return !!pressed[action]; },
    endStep: function () { pressed = {}; },
    clear: function () { down = {}; pressed = {}; },
    press: function (code) { down[code] = true; if (KEYS[code]) pressed[KEYS[code]] = true; },
    release: function (code) { down[code] = false; }
  };

  window.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!KEYS[e.code]) return;
    e.preventDefault();
    if (!e.repeat) G.input.press(e.code);
    if (G.audio) G.audio.unlock();
  });
  window.addEventListener('keyup', function (e) { G.input.release(e.code); });
  window.addEventListener('blur', function () {
    G.input.clear();
    if (G.onBlur) G.onBlur();
  });

  /* ---------- Spielstand ---------- */
  var SAVE_KEY = 'gerda.spielstand.v1';
  var OPT_KEY = 'gerda.optionen.v1';

  function read(key) {
    try {
      var v = JSON.parse(localStorage.getItem(key));
      return v && typeof v === 'object' ? v : null;
    } catch (e) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* Spiel läuft auch ohne Speicher */ }
  }
  function num(v, min, max, fallback) {
    return typeof v === 'number' && isFinite(v) ? G.clamp(Math.floor(v), min, max) : fallback;
  }

  G.freshSave = function () {
    return { cleared: {}, pandas: {}, points: 0, lives: 5, node: 0 };
  };
  G.save = null;      // aktueller Spielstand
  G.hasSave = function () { return !!read(SAVE_KEY); };
  G.loadSave = function () {
    var raw = read(SAVE_KEY), s = G.freshSave();
    if (raw) {
      s.points = num(raw.points, 0, 999999, 0);
      s.lives = num(raw.lives, 1, 99, 5);
      s.node = num(raw.node, 0, G.STAGES.length - 1, 0);
      G.STAGES.forEach(function (st) {
        if (raw.cleared && raw.cleared[st.id] === true) s.cleared[st.id] = true;
        var bits = raw.pandas ? num(raw.pandas[st.id], 0, 7, 0) : 0;
        if (bits) s.pandas[st.id] = bits;
      });
    }
    G.save = s;
  };
  G.store = function () { if (G.save) write(SAVE_KEY, G.save); };

  var o = read(OPT_KEY) || {};
  G.opts = {
    music: o.music !== false,
    sfx: o.sfx !== false,
    speech: o.speech === true,
    autorun: o.autorun === true
  };
  G.storeOpts = function () { write(OPT_KEY, G.opts); };

  /* ---------- Fortschritt ---------- */
  G.bitCount = function (b) { return (b & 1) + (b >> 1 & 1) + (b >> 2 & 1); };
  G.pandasIn = function (area) {
    return G.STAGES.reduce(function (n, s) {
      return s.area === area && !s.boss ? n + G.bitCount(G.save.pandas[s.id] || 0) : n;
    }, 0);
  };
  G.pandasTotal = function () { return G.pandasIn(1) + G.pandasIn(2) + G.pandasIn(3); };
  G.PANDAS_FOR_BOSS = 4;
  G.hasCape = function () { return !!G.save.cleared['1-B']; };
  G.canClimb = function () { return !!G.save.cleared['2-B']; };
  /* Liefert null, wenn die Stage offen ist, sonst den Grund als Text. */
  G.lockReason = function (i) {
    if (G.debug) return null;
    var s = G.STAGES[i];
    if (i > 0 && !G.save.cleared[G.STAGES[i - 1].id]) return 'Schaffe zuerst „' + G.STAGES[i - 1].name + '“.';
    if (s.boss) {
      var missing = G.PANDAS_FOR_BOSS - G.pandasIn(s.area);
      if (missing > 0) return 'Befreie noch ' + missing + (missing === 1 ? ' Panda' : ' Pandas') + ' in diesem Gebiet.';
    }
    return null;
  };
})(window.Gerda);
