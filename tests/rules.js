/* Prüft die Spielregeln an kleinen, eigens gebauten Leveln und am Spielstand. */
(function (G) {
  'use strict';
  var FLOOR = '\n########################\n########################\n########################\n########################';
  function world(map, o) {
    o = o || {};
    var keep = G.STAGES[0], log = { win: 0, over: 0 };
    G.STAGES[0] = { id: '1-1', area: 1, name: 'Test', theme: 'village', map2d: [map], tips: [], scroll: o.scroll, env: o.env || {} };
    G.save = G.freshSave();
    if (o.cleared) o.cleared.forEach(function (id) { G.save.cleared[id] = true; });
    var W = G.createWorld(0, { win: function () { log.win++; }, over: function () { log.over++; } });
    G.STAGES[0] = keep;
    W.silent = true; W.log = log;
    return W;
  }
  function run(W, n, inp) { for (var i = 0; i < n; i++) { var k = {}; for (var q in inp) k[q] = inp[q]; if (k.jump) k.jumpHit = i === 0; if (k.shoot) k.shootHit = i === 0; W.step(k); } return W; }

  var TESTS = {
    'Kirsche macht den Hals länger': function () { var W = run(world('.S.c....................' + FLOOR), 60, { right: true }); return W.p.neck === 3 && W.p.h === G.P.height(3); },
    'Banane macht den Hals kürzer': function () { var W = run(world('.S.a....................' + FLOOR), 60, { right: true }); return W.p.neck === 1 && W.p.h === G.P.height(1); },
    'Langer Hals passt nicht in den niedrigen Tunnel': function () { var W = run(world('.....XXXX...............\n........................\n.S......................' + FLOOR), 200, { right: true }); return W.p.x < 200 && W.bubble === 'a'; },
    'Kurzer Hals passt hindurch': function () { var W = run(world('.....XXXX...............\n........................\n.S.a....................' + FLOOR), 200, { right: true }); return W.p.x > 400; },
    'Im Tunnel wächst der Hals nicht durch die Decke': function () { var W = world('.....XXXXXXXXXX.........\n........................\n.S.a....c...............' + FLOOR); run(W, 100, { right: true }); return W.p.neck === 2 && W.p.h <= 80 && run(W, 150, { right: true }).p.h === G.P.height(2); },
    'Mittlerer Hals watet durch flaches Wasser': function () { var W = run(world('.S......................\n####~~~~~~~~~~~~~~~~####\n####~~~~~~~~~~~~~~~~####\n########################\n########################'), 240, { right: true }); return G.save.lives === 5 && W.p.inWater; },
    'In tiefem Wasser geht Gerda mit kurzem Hals unter': function () { run(world('.S......................\n####~~~~~~~~~~~~~~~~####\n####~~~~~~~~~~~~~~~~####\n####~~~~~~~~~~~~~~~~####\n########################'), 300, { right: true }); return G.save.lives === 4; },
    'Mit ganz langem Hals nicht': function () { var W = world('.S......................\n####~~~~~~~~~~~~~~~~####\n####~~~~~~~~~~~~~~~~####\n####~~~~~~~~~~~~~~~~####\n########################'); W.p.neck = 4; run(W, 300, { right: true }); return G.save.lives === 5 && W.p.inWater; },
    'Sturz kostet ein Leben und führt zur Laterne zurück': function () { var W = run(world('.S....C.................\n##########...###########\n##########...###########\n##########...###########\n##########...###########'), 230, { right: true }); return G.save.lives === 4 && W.checkpoint.x === 260 && W.p.x >= 259; },
    'Treffer kostet genau ein Leben': function () { run(world('.S...p..................' + FLOOR), 70, { right: true }); return G.save.lives === 4; },
    'Regenbogen trifft Gegner': function () { var W = run(world('.S.r......p.............' + FLOOR), 45, { right: true }); var had = W.ammo; run(W, 60, { shoot: true }); return had === 5 && W.ammo === 4 && !W.ents.some(function (e) { return e.type === 'porcupine'; }) && G.save.lives === 5; },
    'Ohne Regenbogen kein Schuss': function () { var W = run(world('.S......................' + FLOOR), 5, { shoot: true }); return !W.ents.some(function (e) { return e.type === 'shot'; }); },
    '100 Punkte geben ein Extraleben': function () { var W = world('.S......................' + FLOOR); W.addPoints(95); var a = G.save.lives; W.addPoints(5); return a === 5 && G.save.lives === 6; },
    'Panda wird befreit und gemerkt': function () { run(world('.S...P..................' + FLOOR), 80, { right: true }); return G.save.pandas['1-1'] === 1; },
    'Flagge beendet das Level': function () { return run(world('.S...F..................' + FLOOR), 120, { right: true }).log.win === 1; },
    'Ohne Leben ist Schluss': function () { var W = world('.S...p..................' + FLOOR); G.save.lives = 1; run(W, 100, { right: true }); return W.log.over === 1 && W.log.win === 0; },
    'Sprungpilz wirft höher als ein Sprung': function () { var W = world('.S..O...................' + FLOOR), top = 999; W.p.x = 180; W.p.y = 340; for (var i = 0; i < 60; i++) { W.step({}); if (i > 8) top = Math.min(top, W.p.y); } return top < 180; },
    'Klettern geht nur mit Fähigkeit': function () {
      var map = '........................\n....V...................\n....V...................\n....V...................\n....V...................\n.S..V...................' + FLOOR, low = [];
      [[], ['2-B']].forEach(function (c) { var W = world(map, { cleared: c }); W.p.neck = 3; W.p.x = 180; W.god = true; var m = 999; for (var i = 0; i < 100; i++) { W.step({ up: true }); m = Math.min(m, W.p.y); } low.push(m); });
      return low[0] > 380 && low[1] < 260;
    },
    'Umhang lässt Gerda weiter fliegen': function () {
      var d = [[], ['1-B']].map(function (c) { var W = world('.S......................' + FLOOR, { cleared: c }), x = W.p.x, n = 0; run(W, 5, {}); do { W.step({ right: true, run: true, jump: true, jumpHit: n === 0 }); n++; } while (!W.p.ground && n < 400); return W.p.x - x; });
      return d[1] > d[0] * 1.6;
    },
    'Boss öffnet erst ab 4 Pandas': function () {
      var i = G.STAGES.indexOf(G.stageById('1-B'));
      G.save = G.freshSave(); G.save.cleared = { '1-1': true, '1-2': true }; G.save.pandas = { '1-1': 7 };
      var shut = G.lockReason(i); G.save.pandas['1-2'] = 1;
      return shut === G.tr('lockedBoss', 1) && G.lockReason(i) === null;
    },
    'Kaputter Spielstand führt nicht zum Absturz': function () {
      var key = 'gerda.spielstand.v1', old = null, ok = true;
      try { old = localStorage.getItem(key); } catch (e) { return true; }
      ['{kaputt', '[]', '5', '{"lives":"x","points":-3,"cleared":7,"pandas":{"1-1":99}}', 'null'].forEach(function (s) {
        localStorage.setItem(key, s);
        try { G.loadSave(); ok = ok && G.save.lives === 5 && G.save.points === 0 && (G.save.pandas['1-1'] || 0) <= 7; } catch (e) { ok = false; }
      });
      if (old === null) localStorage.removeItem(key); else localStorage.setItem(key, old);
      return ok;
    },
    'Beide Sprachen haben dieselben Texte': function () {
      function same(a, b) {
        if (typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) return false;
        if (typeof a === 'string') return !!a.trim() && !!b.trim();
        if (typeof a === 'function') return !!a(2) && !!b(2);
        var k = Object.keys(a); return k.length === Object.keys(b).length && k.every(function (q) { return q in b && same(a[q], b[q]); });
      }
      return same(G.TEXTS.en, G.TEXTS.de) && Object.keys(G.SCENES).every(function (k) { return G.TEXTS.en.scenes[k].length === G.SCENES[k].length; });
    },
    'Sprache wechselt alle Texte': function () {
      var old = G.opts.lang, st = G.stageById('1-2'), got = ['en', 'de'].map(function (l) { G.opts.lang = l; return [st.name, st.tips[0], G.SCENES.intro[0].text, G.MSG.win[0], G.tr('newGame')]; });
      G.opts.lang = old;
      return got[0].every(function (v, i) { return v && got[1][i] && v !== got[1][i]; });
    },
    'Alle Szenen nennen vorhandene Sprecher': function () {
      return Object.keys(G.SCENES).every(function (k) { return G.SCENES[k].every(function (p) { return p.text && (p.who === undefined || p.cast[p.who]); }); });
    }
  };

  /* Läuft ohne zu speichern und stellt den Spielstand wieder her. */
  G.testRules = function () {
    var store = G.store, save = G.save, out = [];
    G.store = function () {};
    Object.keys(TESTS).forEach(function (name) { var ok, err = ''; try { ok = !!TESTS[name](); } catch (e) { ok = false; err = String(e); } out.push({ name: name, ok: ok, err: err }); });
    G.store = store; G.save = save;
    return out;
  };
})(window.Gerda);
