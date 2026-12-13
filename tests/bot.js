/* Testspieler: spielt ein Level im echten Spiel mit allen Gegnern.
 * Er folgt dem Weg des Solvers, schießt, wenn er kann, und plant nach jedem Treffer neu.
 * Gegnern weicht er nicht aus – ein Mensch sollte also mit weniger Treffern auskommen. */
(function (G) {
  'use strict';
  G.bot = function (index, opt) {
    opt = opt || {};
    var stage = G.STAGES[index], sk = { cape: G.hasCape(), climb: G.canClimb() };
    var res = { id: stage.id, won: false, hits: 0, plans: 0, where: [] };
    var W = G.createWorld(index, { win: function () { res.won = true; }, over: function () { res.over = true; } });
    W.silent = true; W.god = !!opt.god;
    if (opt.god) W.lv.slimeAt = function () { return false; };
    var wanted = G.solve(stage, sk).pandas.map(function (ok) { return !ok; });   // unerreichbare auslassen
    while (!W.done && res.plans < 40 && W.t < 60 * 240) {
      // warten, bis Gerda wieder steht
      for (var k = 0; k < 400 && !W.done && (W.dying || !W.p.ground); k++) W.step({});
      var bits = G.save.pandas[stage.id] || 0;
      var plan = G.solve(stage, { cape: sk.cape, climb: sk.climb, skip: wanted.map(function (skip, i) { return skip || !!(bits >> i & 1); }),
        from: { p: W.p, t: stage.scroll ? Math.max(0, W.cam / stage.scroll + (W.scrollWait > 0 ? 120 - W.scrollWait : 120)) : 0 } });
      res.plans++;
      if (!plan.path.length) { res.stuck = Math.round(W.p.x / 40); break; }
      var held = false, lives = G.save.lives, slip = false;
      for (var s = 0; s < plan.path.length && !W.done; s++) {
        var seg = plan.path[s];
        for (var n = 0; n < seg.n && !W.done; n++) {
          var inp = G.solverInput(seg.a, n === 0, held);
          inp.shootHit = W.ammo > 0 && W.ents.some(function (e) { return e.hitBy && (e.x - W.p.x) * W.p.dir > 0 && Math.abs(e.x - W.p.x) < 330; }) && W.t % 24 === 0;
          W.step(inp);
          if (G.save.lives < lives) { res.hits++; res.where.push(Math.round(W.p.x / 40)); slip = true; break; }
          lives = G.save.lives;
          if (W.p.slippery) slip = true;
        }
        held = seg.a.jump;
        if (slip) break;
      }
    }
    res.pandas = G.bitCount(G.save.pandas[stage.id] || 0); res.seconds = Math.round(W.t / 60); res.points = W.gained;
    return res;
  };
  /* Einfacher Testkämpfer: holt Regenbögen, schießt auf den Boss, springt über Gefahren. */
  G.bossBot = function (index, frames) {
    var res = { id: G.STAGES[index].id, won: false, hits: 0 }, W = G.createWorld(index, { win: function () { res.won = true; }, over: function () { res.over = true; } });
    W.silent = true;
    var b = W.boss, lives = G.save.lives, hold = 0;
    for (var t = 0; t < (frames || 60 * 240) && !W.done; t++) {
      var p = W.p, i = { run: true }, goal = null, d = 1e9;
      if (!W.ammo) W.ents.forEach(function (e) { if (e.type === 'item' && e.kind === 'r' && !e.gone && Math.abs(e.x - p.x) < d) { d = Math.abs(e.x - p.x); goal = e.x; } });
      if (goal !== null && p.y < 395 && d < 60) goal = 480;            // erst von der Plattform herunter
      if (goal === null) goal = b.x > 480 ? 200 : 760;                 // sonst Abstand halten
      var ready = b.state !== 'beaten' && !(b.untouchable && b.untouchable()) && (!b.soft || b.soft());
      if (W.ammo && ready && Math.abs(b.x - p.x) >= 420) goal = b.x;   // in Schussweite gehen
      else if (W.ammo && ready) {                                       // zum Boss drehen und schießen
        goal = b.x > p.x ? p.x + 30 : p.x - 30;
        if (t % 18 === 0 && (b.x - p.x) * p.dir > 0) i.shootHit = true;
      }
      if (Math.abs(goal - p.x) > 14) i[goal > p.x ? 'right' : 'left'] = true;
      var danger = W.ents.some(function (e) { return e.foe && Math.abs(e.x - p.x) < (e.isBoss ? 170 : 85) && Math.abs(e.y - p.y) < 90; });
      if (danger && p.ground) hold = 40;
      if (hold > 0) { i.jump = true; i.jumpHit = hold === 40; hold--; }
      W.step(i);
      if (G.save.lives < lives) res.hits++;
      lives = G.save.lives;
    }
    res.seconds = Math.round(W.t / 60); res.bossHp = b.hp;
    return res;
  };
})(window.Gerda);
