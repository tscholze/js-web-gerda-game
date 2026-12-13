/* Sucht mit der echten Physik (G.P.step) einen Weg durch ein Level.
 * Gezielte Suche über Spielzustände: In jedem Zustand werden einige Tastenkombinationen
 * für ein paar Schritte ausprobiert, der aussichtsreichste Zustand kommt zuerst dran.
 * Ziele sind nacheinander die Pandas von links nach rechts und dann die Flagge. */
(function (G) {
  'use strict';
  var T = G.T;
  var HOLD = 6;            // so viele Schritte bleibt eine Tastenkombination gedrückt
  var LIMIT = 160000;      // danach gilt ein Ziel als unerreichbar

  var MOVES = [
    { d: 1, jump: false }, { d: 1, jump: true }, { d: -1, jump: false }, { d: -1, jump: true },
    { d: 0, jump: false }, { d: 0, jump: true },
    { d: 0, jump: false, up: true }, { d: 1, jump: false, up: true }, { d: -1, jump: false, up: true }
  ];
  /* Dieselbe Eingabe, die sonst die Tastatur liefert */
  G.solverInput = function (a, first, held) {
    return { left: a.d < 0, right: a.d > 0, run: true, jump: a.jump, up: !!a.up, down: false, jumpHit: a.jump && first && !held, upHit: false };
  };
  function copy(p) { var q = {}; for (var k in p) q[k] = p[k]; return q; }

  function Heap() { this.a = []; }
  Heap.prototype.push = function (n) {
    var a = this.a, i = a.push(n) - 1;
    while (i > 0) { var q = (i - 1) >> 1; if (a[q].f <= n.f) break; a[i] = a[q]; i = q; }
    a[i] = n;
  };
  Heap.prototype.pop = function () {
    var a = this.a, top = a[0], n = a.pop();
    if (a.length) {
      var i = 0;
      for (;;) { var c = 2 * i + 1; if (c >= a.length) break; if (c + 1 < a.length && a[c + 1].f < a[c].f) c++; if (a[c].f >= n.f) break; a[i] = a[c]; i = c; }
      a[i] = n;
    }
    return top;
  };

  /* opt: { cape, climb, from: {p, t}, skip: [bool] } -> { flag, pandas: [bool], path: [{a, n}], states } */
  G.solve = function (stage, opt) {
    var lv = G.buildLevel(stage), envO = { cape: opt.cape, climb: opt.climb };
    for (var k in stage.env) envO[k] = stage.env[k];
    var env = G.P.env(envO), start, goals = [], food = [], states = 0, moves = opt.climb ? MOVES : MOVES.slice(0, 6);
    lv.things.forEach(function (t) {
      if (t.ch === 'S') start = t;
      else if (t.ch === 'P') goals.push({ x: t.x, y: t.y, done: function (p) { return G.ent.atCage(p, t); } });
      else if (t.ch === 'c' || t.ch === 'a') food.push(t);
    });
    var flag = lv.things.filter(function (t) { return t.ch === 'F'; })[0];
    goals.push({ x: flag.x, y: flag.y, done: function (p) { return p.x > flag.x - 20 && p.y > flag.y - 160; } });
    var scroll = stage.scroll || 0;

    function key(p, held) {
      return [Math.round(p.x / 16), Math.round(p.y / 16), Math.round(p.vx / 2.5), Math.round(p.vy / 3), p.neck, (p.ground ? 1 : 0) + (p.climbing ? 2 : 0) + (held ? 4 : 0), Math.floor(p.breath / 45)].join();
    }
    function search(from, goal) {
      var open = new Heap(), seen = new Set(), n = 0;
      function rate(p, t) { return Math.abs(p.x - goal.x) + 0.6 * Math.abs(p.y - goal.y) + (t - from.t) * 1.2; }
      open.push({ p: from.p, held: from.held, t: from.t, eat: from.eat, parent: from, a: null, n: 0, f: 0 });
      while (open.a.length && n < LIMIT) {
        var node = open.pop();
        for (var j = 0; j < moves.length; j++) {
          var a = moves[j], p = copy(node.p), eat = node.eat, bad = false;
          for (var s = 0; s < HOLD && !bad; s++) {
            G.P.step(p, G.solverInput(a, s === 0, node.held), lv, env);
            if (p.y > G.ROWS * T + 40 || p.breath <= 0 || G.P.onThorns(p, lv)) bad = true;
            if (scroll && p.x < Math.max(0, node.t + s - 100) * scroll + 60) bad = true;
            for (var f = 0; f < food.length; f++) {
              var it = food[f], iy = it.y - 20;
              if (Math.abs(p.x - it.x) < 34 && iy > p.y - p.h - 16 && iy < p.y + 14 && node.t + s >= (eat[f] || 0)) {
                eat = eat.slice(); eat[f] = node.t + s + 242;
                p.neck = G.clamp(p.neck + (it.ch === 'c' ? 1 : -1), 0, G.P.NECK_MAX);
              }
            }
            if (!bad && goal.done(p)) { states += n; return { p: p, held: a.jump, t: node.t + s + 1, eat: eat, parent: node, a: a, n: s + 1 }; }
          }
          if (bad) continue;
          var kk = key(p, a.jump);
          if (seen.has(kk)) continue;
          seen.add(kk); n++;
          open.push({ p: p, held: a.jump, t: node.t + HOLD, eat: eat, parent: node, a: a, n: HOLD, f: rate(p, node.t + HOLD) });
        }
      }
      states += n;
      return null;
    }

    var f0 = opt.from || { p: G.P.create(start.x, start.y, 2), t: 0 };
    var at = { p: copy(f0.p), held: false, t: f0.t, eat: food.map(function () { return 0; }), parent: null, a: null };
    var got = goals.map(function (goal, gi) {
      if (opt.skip && opt.skip[gi]) return false;
      var r = search(at, goal);
      if (r) at = r;
      return !!r;
    });
    var path = [];
    for (var m = at; m; m = m.parent) if (m.a) path.unshift({ a: m.a, n: m.n });
    return { flag: got.pop(), pandas: got, path: path, time: at.t, states: states };
  };
})(window.Gerda);
