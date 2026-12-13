/* Ein laufendes Level: Regeln, Kamera, Zeichnen, Anzeige. */
(function (G) {
  'use strict';
  var A = G.art, T = G.T, VW = G.VW, VH = G.VH;

  /* on: { win(W), over(W) } */
  G.createWorld = function (stageIndex, on) {
    var stage = G.STAGES[stageIndex], lv = G.buildLevel(stage);
    lv.slimes = [];
    lv.slimeAt = function (x, y) {
      for (var i = 0; i < lv.slimes.length; i++) if (Math.abs(lv.slimes[i].x - x) < 26 && Math.abs(lv.slimes[i].y - y) < 6) return true;
      return false;
    };
    var W = {
      stage: stage, stageIndex: stageIndex, lv: lv, ents: [], parts: [], words: [], t: 0,
      ammo: 0, boss: null, tip: '', msg: '', msgT: 0, shake: 0, inv: 0, fade: 0, dying: 0,
      flip: 0, newPandas: 0, gained: 0, done: false, singing: false, phase: 0, mouth: 0, bubble: null, bubbleT: 0
    };
    G.spawnThings(W);
    var envOpt = { cape: G.hasCape(), climb: G.canClimb() };
    for (var k in stage.env) envOpt[k] = stage.env[k];
    W.env = G.P.env(envOpt);
    W.checkpoint = { x: W.start.x, y: W.start.y };
    W.p = G.P.create(W.start.x, W.start.y, 2);
    W.maxCam = lv.w * T - VW;
    W.cam = camGoal();
    W.scrollWait = 120;

    function camGoal() { return G.clamp(W.p.x - 390 + W.p.dir * 50, 0, W.maxCam); }

    W.add = function (e) { W.ents.push(e); };
    W.sfx = function (n) { if (!W.silent) G.audio.play(n); };
    W.solidAtPx = function (x, y) { return G.isSolid(lv.at(Math.floor(x / T), Math.floor(y / T))); };
    W.burst = function (x, y, n, cols) {
      for (var i = 0; i < n; i++) W.parts.push({ x: x, y: y, vx: G.rand(-3, 3), vy: G.rand(-4, 1), life: G.rand(20, 40), col: cols[i % cols.length], r: G.rand(3, 6) });
      if (W.parts.length > 220) W.parts.splice(0, W.parts.length - 220);
    };
    W.say = function (x, y, text, col) { W.words.push({ x: x, y: y, text: text, col: col || '#fff', life: 70 }); };
    W.message = function (text) { W.msg = text; W.msgT = 150; };
    W.addPoints = function (n, x, y) {
      var s = G.save, before = Math.floor(s.points / 100);
      s.points += n; W.gained += n;
      if (x !== undefined) W.say(x, y - 14, '+' + n, '#ff9f2e');
      if (Math.floor(s.points / 100) > before) {
        s.lives = Math.min(99, s.lives + 1); W.sfx('life'); W.say(W.p.x, W.p.y - W.p.h - 40, G.tr('extraLife'), '#ff5470');
      }
    };
    W.freePanda = function (e) {
      G.save.pandas[stage.id] = (G.save.pandas[stage.id] || 0) | (1 << e.bit);
      W.newPandas++;
      G.store();
      W.sfx('free'); W.burst(e.x, e.y - 30, 22, A.RB); W.addPoints(20, e.x, e.y - 80);
      W.message(G.pick(G.MSG.free));
    };
    W.clearHazards = function () {
      W.ents.forEach(function (e) { if (e.foe && !e.isBoss) { e.dead = true; W.burst(e.x, e.y, 4, ['#fff']); } });
    };
    W.win = function () {
      if (W.done) return;
      W.done = true; W.sfx('win'); W.burst(W.p.x, W.p.y - 60, 40, A.RB);
      on.win(W);
    };

    function loseLife(texts) {
      G.save.lives--; W.sfx('hurt');
      if (G.save.lives <= 0) { W.done = true; on.over(W); return false; }
      W.message(G.pick(texts));
      return true;
    }
    W.hurt = function (fromX) {
      if (W.inv > 0 || W.dying || W.done || W.god) return;
      W.inv = 120; W.shake = 8;
      if (!loseLife(G.MSG.hurt)) return;
      var p = W.p;
      p.vx = (p.x < fromX ? -1 : 1) * 4; p.vy = p.inWater ? -3 : -5; p.ground = false; p.climbing = false; p.jumping = false;
    };
    /* Sturz, Ertrinken, eingeklemmt: zurück zur letzten Laterne */
    W.fallOut = function (texts) {
      if (W.dying || W.done) return;
      if (loseLife(texts)) W.dying = 1;
    };
    function respawn() {
      var c = W.checkpoint, p = W.p;
      W.p = G.P.create(c.x, c.y, G.clamp(p.neck, 2, 3));
      W.inv = 120; W.cam = stage.scroll ? G.clamp(c.x - 260, 0, W.maxCam) : camGoal(); W.scrollWait = 90;
    }

    function think(icon, frames) { W.bubble = icon; W.bubbleT = frames; }

    W.step = function (inp) {
      var p = W.p, i;
      W.t++;
      W.tip = '';
      if (W.shake > 0) W.shake--;
      if (W.msgT > 0) W.msgT--;
      if (W.dying) { // kurze Blende
        W.dying++;
        if (W.dying === 28) respawn();
        if (W.dying > 56) W.dying = 0;
        W.fade = W.dying ? 1 - Math.abs(W.dying - 28) / 28 : 0;
        return;
      }
      if (W.done) inp = { right: !W.boss && p.x < lv.w * T - 60 };
      if (W.inv > 0) W.inv--;
      if (W.bubbleT > 0) W.bubbleT--;

      if (stage.scroll) {
        if (W.scrollWait > 0) W.scrollWait--;
        else if (!W.done) W.cam = Math.min(W.maxCam, W.cam + stage.scroll);
        W.cam = G.clamp(Math.max(W.cam, p.x - 600), 0, W.maxCam);
        W.env.minX = W.cam + 24;
      }

      G.P.step(p, inp, lv, W.env);
      if (p.ev.jump) W.sfx('jump');
      if (p.ev.splash) { W.sfx('splash'); W.burst(p.x, p.surface, 10, ['#bfe9ff', '#fff']); }
      if (p.ev.bounce) { W.sfx('bounce'); lv.bounce = { x: p.ev.bounce.x, y: p.ev.bounce.y, t: W.t }; }
      W.phase += Math.abs(p.vx) * 0.085 + (p.climbing && p.vy ? 0.2 : 0);

      // Gedankenblasen helfen weiter
      if (p.tooTall) think('a', 40);
      else if (p.headUnder) think('c', 10);
      else if (p.vineHint) think(W.env.climb ? 'c' : '?', 40);

      if (p.y > G.ROWS * T + 80 + p.h) W.fallOut(G.MSG.fall);
      else if (p.breath <= 0) W.fallOut(G.MSG.drown);
      else if (p.crushed) W.fallOut(G.MSG.fall);
      else if (G.P.onThorns(p, lv)) { W.hurt(p.x + p.vx); }

      if (W.mouth > 0) W.mouth--;
      if (inp.shootHit && !W.done) {
        if (W.ammo > 0) { W.ammo--; W.mouth = 16; W.add(G.ent.shot(W)); W.sfx('shoot'); }
        else { W.sfx('empty'); think('r', 50); }
      }

      var body = { x: p.x - 13, y: p.y - p.h + 5, w: 26, h: p.h - 7 };
      for (i = 0; i < W.ents.length; i++) {
        var e = W.ents[i];
        if (e.dead) continue;
        e.update(W);
        if (e.foe && !e.dead && !W.done && W.inv <= 0 && !W.dying && G.overlap(body, e.box())) W.hurt(e.x);
      }
      W.ents = W.ents.filter(function (q) { return !q.dead; });
      lv.slimes = lv.slimes.filter(function (s) { return --s.life > 0; });

      W.parts = W.parts.filter(function (q) { q.x += q.vx; q.y += q.vy; q.vy += 0.15; return --q.life > 0; });
      W.words = W.words.filter(function (q) { q.y -= 0.7; return --q.life > 0; });

      if (!stage.scroll) W.cam += (camGoal() - W.cam) * 0.09;
      var flipped = lv.flips.filter(function (x) { return x < p.x; }).length % 2;
      W.flip = G.approach(W.flip, flipped, 0.03);
    };

    W.draw = function (c) {
      c.save();
      if (W.flip > 0) { // Kopfüber: Ansicht senkrecht kippen
        var f = Math.cos(W.flip * Math.PI);
        c.translate(0, VH / 2); c.scale(1, Math.abs(f) < 0.02 ? 0.02 : f); c.translate(0, -VH / 2);
      }
      G.drawBackground(c, stage.theme, W.cam, W.t);
      var sh = W.shake ? Math.sin(W.t * 2.3) * W.shake * 0.5 : 0;
      c.translate(-W.cam + sh, -G.CAM_Y);
      G.drawBorders(c, lv, stage.theme);
      G.drawTiles(c, lv, stage.theme, W.cam, W.t);
      G.waterBack(c, lv, W.cam, W.t);
      lv.slimes.forEach(function (s) { A.slime(c, s.x, s.y, Math.min(1, s.life / 60)); });
      var lo = W.cam - 160, hi = W.cam + VW + 160;
      var seen = W.ents.filter(function (e) { return e.isBoss || (e.x > lo && e.x < hi); });
      seen.forEach(function (e) { if (e.type !== 'jelly') e.draw(c, W); });
      drawGerda(c);
      G.drawWater(c, lv, W.cam, W.t, W.p);
      seen.forEach(function (e) { if (e.type === 'jelly') e.draw(c, W); });   // Quallen gut sichtbar
      W.parts.forEach(function (q) { c.globalAlpha = Math.min(1, q.life / 14); A.oval(c, q.x, q.y, q.r, q.r, q.col); });
      c.globalAlpha = 1;
      c.restore();

      // Texte liegen außerhalb der Spiegelung, damit sie lesbar bleiben
      W.words.forEach(function (q) {
        var y = q.y - G.CAM_Y; if (W.flip > 0.5) y = VH - y;
        c.globalAlpha = Math.min(1, q.life / 20); G.text(c, q.text, q.x - W.cam, y, 20, q.col, 'center', '#fff'); c.globalAlpha = 1;
      });
      if (W.bubbleT > 0 && !W.done) drawBubble(c);
      if (stage.theme === 'storm') G.drawStorm(c, W.t);
      if (W.fade > 0) { c.fillStyle = 'rgba(29,36,64,' + W.fade + ')'; c.fillRect(0, 0, VW, VH); }
    };

    function drawGerda(c) {
      var p = W.p;
      if (W.inv > 0 && Math.floor(W.inv / 5) % 2 && !W.done) return;
      A.gerda(c, p.x, p.y, {
        h: p.h, t: W.t, dir: p.dir, phase: W.phase, walk: p.ground || p.climbing ? Math.min(1, Math.abs(p.vx) / 2.4 + (p.climbing ? 0.6 : 0)) : 0,
        air: !p.ground && !p.climbing, climb: p.climbing, cape: W.env.cape, mouth: W.mouth > 0,
        shiver: !W.env.cape && p.ground && Math.abs(p.vx) < 0.3 ? 0.6 : 0, blink: W.t % 190 < 8, hurt: W.inv > 90, happy: W.done
      });
      if (p.headUnder && W.t % 14 === 0) W.parts.push({ x: p.x + 14, y: p.y - p.h + 6, vx: 0, vy: -2.4, life: 30, col: '#e9fbff', r: 4 });
    }
    function drawBubble(c) {
      var p = W.p, x = p.x - W.cam + 46, y = p.y - p.h - G.CAM_Y - 34;
      if (W.flip > 0.5) y = VH - y;
      y = G.clamp(y, 90, VH - 40);
      A.oval(c, x - 20, y + 24, 5, 4, '#fff', 2.4); A.oval(c, x, y, 25, 21, '#fff', 3);
      if (W.bubble === 'a') A.banana(c, x, y, 0.9);
      else if (W.bubble === 'c') A.cherry(c, x, y + 1, 0.9);
      else if (W.bubble === 'r') A.rainbow(c, x, y + 3, 0.75);
      else G.text(c, '?', x, y + 9, 26, '#7c4dbd', 'center');
    }

    W.drawHud = function (c) {
      var i, s = G.save;
      // Leben als kleine Herzen; ab 8 als Zahl
      A.box(c, 14, 12, s.lives > 7 ? 92 : 22 + s.lives * 27, 38, 19, 'rgba(255,255,255,.88)', 3);
      if (s.lives > 7) { A.heart(c, 36, 33, 1.05); G.text(c, '× ' + s.lives, 54, 39, 20, '#3a2430', 'left'); }
      else for (i = 0; i < s.lives; i++) A.heart(c, 38 + i * 27, 33, 1.05);
      // Punkte
      A.box(c, VW - 150, 12, 136, 38, 19, 'rgba(255,255,255,.88)', 3);
      A.fruit(c, VW - 128, 31, 0, 0.9); G.text(c, String(s.points), VW - 28, 39, 21, '#3a2430', 'right');
      // Pandas und Regenbogen-Schüsse
      if (!stage.boss) {
        var bits = s.pandas[stage.id] || 0;
        A.box(c, VW - 292, 12, 130, 38, 19, 'rgba(255,255,255,.88)', 3);
        for (i = 0; i < 3; i++) { c.globalAlpha = bits >> i & 1 ? 1 : 0.22; pandaFace(c, VW - 264 + i * 37, 32); c.globalAlpha = 1; }
      }
      if (W.ammo > 0) {
        A.box(c, 14, 58, 62 + W.ammo * 17, 32, 16, 'rgba(255,255,255,.88)', 3);
        A.rainbow(c, 40, 74, 0.6);
        for (i = 0; i < W.ammo; i++) A.oval(c, 72 + i * 17, 74, 6, 6, A.RB[i], 2);
      }
      if (W.boss) {
        var b = W.boss;
        A.box(c, 300, 12, 360, 38, 19, 'rgba(255,255,255,.88)', 3);
        G.text(c, b.name, 318, 38, 18, '#3a2430', 'left');
        for (i = 0; i < b.max; i++) A.star(c, 644 - (b.max - i) * 24 + 12, 32, 11, i < b.hp ? '#ffb52e' : '#d9d4e0', 2.2);
      }
      // Luft anhalten
      if (W.p.breath < G.P.BREATH - 4) {
        A.box(c, W.p.x - W.cam - 34, 100, 68, 13, 6, '#fff', 2.6);
        A.box(c, W.p.x - W.cam - 31, 103, Math.max(6, 62 * W.p.breath / G.P.BREATH), 7, 3.5, W.p.breath < 45 ? '#ff5470' : '#3fa7f0');
      }
      if (W.msgT > 0 && !W.done) {
        c.globalAlpha = Math.min(1, W.msgT / 25);
        G.text(c, W.msg, VW / 2, 96, 26, '#fff', 'center', '#3a2430'); c.globalAlpha = 1;
      }
      if (W.tip && !W.done) {
        A.box(c, 120, VH - 92, 720, 76, 20, 'rgba(255,255,255,.95)', 3.5);
        A.funzel(c, 166, VH - 54, { t: W.t, scale: 0.72 });
        G.paragraph(c, W.tip, 218, VH - 60, 600, 19, '#3a2430');
      }
    };
    function pandaFace(c, x, y) {
      A.oval(c, x - 9, y - 9, 5, 5, '#33313d'); A.oval(c, x + 9, y - 9, 5, 5, '#33313d'); A.oval(c, x, y, 13, 11.5, '#fffdf5', 2.4);
      A.oval(c, x - 5, y - 1, 3.4, 4, '#33313d', 0, 0.4); A.oval(c, x + 5, y - 1, 3.4, 4, '#33313d', 0, -0.4); A.oval(c, x, y + 4, 2, 1.5, '#33313d');
    }
    W.pandaFace = pandaFace;
    return W;
  };

  /* ---------- Textausgabe ---------- */
  G.text = function (c, s, x, y, size, col, align, outline) {
    c.font = 'bold ' + size + 'px ' + G.FONT; c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    if (outline) { c.lineJoin = 'round'; c.lineWidth = Math.max(4, size * 0.24); c.strokeStyle = outline; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y);
  };
  G.wrap = function (c, s, width, size) {
    c.font = 'bold ' + size + 'px ' + G.FONT;
    var lines = [], line = '';
    s.split(' ').forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (line && c.measureText(t).width > width) { lines.push(line); line = w; } else line = t;
    });
    lines.push(line);
    return lines;
  };
  /* Zentriert die Zeilen senkrecht um y */
  G.paragraph = function (c, s, x, y, width, size, col, align) {
    var lines = G.wrap(c, s, width, size), lh = size * 1.32;
    lines.forEach(function (l, i) { G.text(c, l, x, y + size * 0.55 + (i - (lines.length - 1) / 2) * lh, size, col, align); });
    return lines.length * lh;
  };
})(window.Gerda);
