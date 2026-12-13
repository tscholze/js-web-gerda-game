/* Menüs, Weltkarte und Comic-Szenen. Jeder Bildschirm hat step() und draw(c). */
(function (G) {
  'use strict';
  var A = G.art, VW = G.VW, VH = G.VH, S = G.screens = {};
  var DARK = '#3a2430';

  function hit(a) { return G.input.hit(a); }
  function okHit() { return hit('ok') || hit('jump'); }
  function snd(n) { G.audio.play(n); }

  /* Senkrechte Auswahlliste. items: [{label, act, value?}] */
  function menu(items, x, y, w) {
    return {
      i: 0, items: items,
      step: function () {
        if (hit('up')) { this.i = (this.i + items.length - 1) % items.length; snd('move'); }
        if (hit('down')) { this.i = (this.i + 1) % items.length; snd('move'); }
        if (okHit()) { snd('ok'); items[this.i].act(); }
      },
      draw: function (c, t) {
        for (var k = 0; k < items.length; k++) {
          var on = k === this.i, py = y + k * 56, gr = on ? Math.sin(t * 0.1) * 2 + 4 : 0;
          A.box(c, x - w / 2 - gr, py - gr / 2, w + gr * 2, 46 + gr, 23, on ? '#ffc933' : '#fff8ea', 3.5);
          G.text(c, items[k].label, items[k].value ? x - w / 2 + 26 : x, py + 31, 22, DARK, items[k].value ? 'left' : 'center');
          if (items[k].value) G.text(c, items[k].value(), x + w / 2 - 26, py + 31, 22, items[k].color ? items[k].color() : DARK, 'right');
          if (on) A.cherry(c, x - w / 2 - 28, py + 24, 1.15);
        }
      }
    };
  }
  function title(c, t) {
    c.save(); c.translate(VW / 2, 128); c.rotate(-0.03);
    'Gerda'.split('').forEach(function (ch, i) {
      var x = [-176, -78, 8, 92, 178][i], y = Math.sin(t * 0.05 + i * 0.7) * 5;
      c.font = 'bold 128px ' + G.FONT; c.textAlign = 'center'; c.lineJoin = 'round';
      c.lineWidth = 26; c.strokeStyle = DARK; c.strokeText(ch, x, y + 5);
      c.lineWidth = 14; c.strokeStyle = '#fff'; c.strokeText(ch, x, y);
      c.fillStyle = ['#ffb52e', '#ff6f5e', '#5fc95a', '#3fa7e8', '#a06be0'][i]; c.fillText(ch, x, y);
    });
    c.restore();
    G.text(c, G.tr('subtitle'), VW / 2, 180, 26, '#fff', 'center', DARK);
  }
  function backdrop(c, t) { // Wiese hinter den Menüs
    G.drawBackground(c, 'village', t * 0.5, t);
    c.fillStyle = '#63c94b'; c.fillRect(0, 468, VW, 80);
    c.beginPath(); c.moveTo(0, 468); c.lineTo(VW, 468); c.lineWidth = 4; c.strokeStyle = DARK; c.stroke();
  }

  /* ---------- Hauptmenü ---------- */
  S.title = function () {
    var t = 0, has = G.hasSave(), ask = null, items = [];
    G.audio.music('title');
    function fresh() { G.save = G.freshSave(); G.store(); G.go(S.scene('intro', function () { G.go(S.map()); })); }
    if (has) items.push({ label: G.tr('resume'), act: function () { G.loadSave(); G.go(S.map()); } });
    items.push({ label: G.tr('newGame'), act: function () {
      if (!has) return fresh();
      ask = menu([{ label: G.tr('askNo'), act: function () { ask = null; } }, { label: G.tr('askYes'), act: fresh }], VW / 2, 330, 320);
    } });
    items.push({ label: G.tr('options'), act: function () { G.go(S.options(S.title)); } });
    items.push({ label: G.tr('controls'), act: function () { G.go(S.controls(S.title)); } });
    var m = menu(items, VW / 2, 226, 300);
    return {
      name: 'title',
      step: function () {
        t++;
        if (ask) { if (hit('pause')) ask = null; else ask.step(); return; }
        if (hit('lang')) { G.setLang(G.otherLang()); snd('ok'); G.go(S.title()); return; }
        m.step();
      },
      draw: function (c) {
        backdrop(c, t);
        A.gerda(c, 168, 474, { h: 134, t: t, scale: 1.7, phase: t * 0.13, walk: 0.8, cape: true, blink: t % 200 < 8 });
        A.panda(c, 800, 474, { t: t, scale: 2, dir: -1, wave: true, flower: true });
        A.bat(c, 830 + Math.sin(t * 0.02) * 40, 250 + Math.sin(t * 0.05) * 14, { t: t, scale: 1.1, dir: -1 });
        title(c, t);
        if (ask) {
          A.box(c, 230, 226, 500, 224, 28, 'rgba(255,255,255,.97)', 4);
          G.paragraph(c, G.tr('askNew'), VW / 2, 276, 420, 22, DARK, 'center');
          ask.draw(c, t);
        } else m.draw(c, t);
        G.text(c, G.tr('titleHelp'), VW / 2, 516, 17, '#fff', 'center', DARK);
        // Sprachwechsel: Taste L, beschriftet in der jeweils anderen Sprache
        A.box(c, VW - 164, 16, 148, 38, 19, 'rgba(255,255,255,.92)', 3);
        A.box(c, VW - 154, 22, 28, 26, 8, '#ffe9a8', 2.4); G.text(c, 'L', VW - 140, 41, 17, DARK, 'center');
        G.text(c, G.TEXTS[G.otherLang()].label, VW - 116, 42, 18, DARK);
      }
    };
  };

  /* ---------- Optionen ---------- */
  S.options = function (back) {
    var t = 0, o = G.opts;
    function toggle(key) { return { value: function () { return G.tr(o[key] ? 'on' : 'off'); }, color: function () { return o[key] ? '#2f8f3a' : '#b0485a'; }, act: function () { o[key] = !o[key]; G.storeOpts(); if (key === 'speech') G.audio.speak(o.speech ? G.tr('speechOn') : ''); } }; }
    function item(key) { var i = toggle(key); i.label = G.tr(key); return i; }
    var lang = { label: G.tr('language'), value: function () { return G.texts().label; }, act: function () { G.setLang(G.otherLang()); G.go(S.options(back)); } };
    var m = menu([lang, item('music'), item('sfx'), item('speech'), item('autorun'),
      { label: G.tr('back'), act: function () { G.go(back()); } }], VW / 2, 146, 380);
    return {
      name: 'options',
      step: function () { t++; if (hit('pause')) G.go(back()); else m.step(); },
      draw: function (c) { backdrop(c, t); G.text(c, G.tr('options'), VW / 2, 100, 56, '#fff', 'center', DARK); m.draw(c, t); }
    };
  };

  /* ---------- Steuerung ---------- */
  S.controls = function (back) {
    var t = 0;
    return {
      name: 'controls',
      step: function () { t++; if (okHit() || hit('pause')) { snd('ok'); G.go(back()); } },
      draw: function (c) {
        backdrop(c, t);
        A.box(c, 170, 46, 620, 440, 30, 'rgba(255,255,255,.95)', 4);
        G.text(c, G.tr('controls'), VW / 2, 104, 40, DARK, 'center');
        G.tr('keys').forEach(function (k, i) {
          var y = 132 + i * 42;
          A.box(c, 206, y, 222, 33, 10, '#ffe9a8', 2.8); G.text(c, k[0], 317, y + 23, 18, DARK, 'center');
          G.text(c, k[1], 452, y + 23, 20, DARK, 'left');
        });
        G.text(c, G.tr('keysBack'), VW / 2, 462, 18, '#8a6a7a', 'center');
      }
    };
  };

  /* ---------- Weltkarte ---------- */
  S.map = function () {
    var t = 0, n = G.clamp(G.save.node, 0, G.STAGES.length - 1), note = '', noteT = 0;
    var pos = G.STAGES[n].map.slice(), dir = 1;
    G.audio.music('title');
    function locked(i) { return G.lockReason(i); }
    return {
      name: 'map',
      step: function () {
        t++; if (noteT > 0) noteT--;
        var goal = G.STAGES[n].map;
        pos[0] += (goal[0] - pos[0]) * 0.14; pos[1] += (goal[1] - pos[1]) * 0.14;
        var d = hit('right') || hit('up') ? 1 : hit('left') || hit('down') ? -1 : 0;
        if (d) {
          var k = n + d;
          if (k >= 0 && k < G.STAGES.length) {
            var why = locked(k);
            if (why) { note = why; noteT = 170; snd('empty'); }
            else { n = k; dir = d; G.save.node = n; snd('move'); noteT = 0; }
          }
        }
        if (okHit()) { snd('ok'); G.store(); G.startStage(n); }
        if (hit('pause')) { G.store(); G.go(S.title()); }
      },
      draw: function (c) {
        G.drawMapLand(c, t);
        var i, a, b, ST = G.STAGES;
        for (i = 1; i < ST.length; i++) { // Wegpunkte
          a = ST[i - 1].map; b = ST[i].map;
          var steps = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 17);
          for (var k = 1; k < steps; k++) A.oval(c, G.lerp(a[0], b[0], k / steps), G.lerp(a[1], b[1], k / steps), 4.6, 4.6, locked(i) ? '#e9e2d6' : '#ff5470', 2.2);
        }
        ST.forEach(function (s, j) {
          var lock = locked(j), done = G.save.cleared[s.id], x = s.map[0], y = s.map[1];
          A.oval(c, x, y, s.boss ? 23 : 18, s.boss ? 19 : 15, lock ? '#b9b4c4' : done ? '#5ccf6a' : '#ffc933', 3.6);
          if (s.boss) A.star(c, x, y, 12, lock ? '#e9e5ef' : '#fff', 2.4);
          else if (done) { c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x - 2, y + 6); c.lineTo(x + 8, y - 6); A.paint(c, null, 4, '#fff'); }
          if (!s.boss && !lock) { var bits = G.save.pandas[s.id] || 0; for (var q = 0; q < 3; q++) A.oval(c, x - 13 + q * 13, y + 25, 5, 5, bits >> q & 1 ? '#ffe14d' : '#fff', 2.2); }
        });
        A.gerda(c, pos[0], pos[1] + 4, { h: 80, t: t, dir: dir, scale: 0.72, cape: G.hasCape(), phase: t * 0.2, walk: Math.min(1, Math.abs(G.STAGES[n].map[0] - pos[0]) / 20), blink: t % 180 < 8 });

        [[G.tr('area1'), 226, 250], [G.tr('area2'), 500, 246], [G.tr('area3'), 726, 92]].forEach(function (l) { G.text(c, l[0], l[1], l[2], 24, '#fff', 'center', DARK); });
        // Kopfzeile
        A.box(c, 14, 12, 250, 44, 22, 'rgba(255,255,255,.95)', 3.5);
        A.heart(c, 42, 36, 1.2); G.text(c, '× ' + G.save.lives, 60, 42, 20, DARK);
        A.panda(c, 146, 52, { t: 0, scale: 0.56 }); G.text(c, G.pandasTotal() + ' / 18', 168, 42, 20, G.pandasTotal() === 18 ? '#d98c00' : DARK);
        // Infokasten
        var s = ST[n];
        A.box(c, 210, 462, 540, 62, 24, 'rgba(255,255,255,.96)', 3.5);
        G.text(c, (s.boss ? G.tr('bossPrefix') : s.id + '  ') + s.name, 236, 488, 22, DARK);
        G.text(c, s.boss ? (G.save.cleared[s.id] ? G.tr('bossDone') : G.tr('bossReady')) : G.tr('pandasOf3', G.bitCount(G.save.pandas[s.id] || 0)), 236, 512, 17, '#7a5a6a');
        G.text(c, G.tr('go'), 726, 500, 20, '#2f8f3a', 'right');
        if (noteT > 0) { A.box(c, 250, 396, 460, 48, 24, '#fff3c4', 3.5); G.text(c, note, VW / 2, 427, 19, DARK, 'center'); }
      }
    };
  };

  /* ---------- Comic-Szene ---------- */
  S.scene = function (id, done) {
    var panels = G.SCENES[id], i = -1, t = 0, shown = 0, leaving = false;
    G.audio.music(id === 'after-3-B' ? 'title' : 'river');
    function next() {
      i++; t = 0; shown = 0;
      if (i >= panels.length) { if (!leaving) { leaving = true; G.audio.speak(''); done(); } return; }
      G.audio.speak(panels[i].text);
    }
    function actor(c, a, talk) {
      var y = footY(a), s = a.scale || 1.7;
      if (a.a === 'gerda') A.gerda(c, a.x, y, { h: a.h, t: t, scale: 1.7, dir: a.dir || 1, cape: a.cape, shiver: a.shiver, happy: a.happy, blink: t % 170 < 8 });
      else if (a.a === 'panda') A.panda(c, a.x, y, { t: t, scale: s, dir: a.dir, scarf: a.scarf === undefined ? null : A.SCARVES[a.scarf], happy: a.happy, sad: a.sad, sing: a.sing || talk, wave: a.wave, flower: a.flower });
      else if (a.a === 'grummel') A.grummel(c, a.x, y, { t: t, scale: s, dir: a.dir, happy: a.happy });
      else if (a.a === 'bat') A.bat(c, a.x, y, { t: t, scale: s, dir: a.dir, baron: a.baron, dizzy: true });
      else if (a.a === 'porcupine') A.porcupine(c, a.x, y, { t: t, scale: s, dir: a.dir, red: a.red, scarf: a.scarf });
      else if (a.a === 'funzel') A.funzel(c, a.x, y, { t: t, scale: s, dir: a.dir });
    }
    function footY(a) { return a.y || (panels[Math.min(i, panels.length - 1)].water ? G.RIVER.bank + 6 : 452); }
    /* Umriss einer Figur: links, rechts, oben (ungefähr, in Bildpunkten) */
    var SIZE = { panda: [22, 54], grummel: [66, 112], bat: [40, 40], porcupine: [36, 48], funzel: [42, 42] };
    function outline(a) {
      var s = a.scale || 1.7, y = footY(a);
      if (a.a === 'gerda') return { x: a.x - 50, w: 146, y: y - a.h * 1.7 - 20, mouth: a.x + 34 };
      var z = SIZE[a.a];
      return { x: a.x - z[0] * s, w: z[0] * 2 * s, y: y - z[1] * s, mouth: a.x + (a.a === 'grummel' ? (a.dir || 1) * 34 * s : 0) };
    }
    /* Sprechblase so nah wie möglich über die Figur setzen, ohne andere zu verdecken */
    function placeBubble(c, p) {
      var me = outline(p.cast[p.who]), width = 400, lines, w, h, k, y, best = null;
      do { lines = G.wrap(c, p.text, width, 22); width += 40; } while (lines.length > 4);
      // Zeilen ausgleichen, damit kein einzelnes Wort übrig bleibt
      for (width -= 50; width > 150 && (k = G.wrap(c, p.text, width, 22)).length === lines.length; width -= 10) lines = k;
      w = 0; lines.forEach(function (l) { w = Math.max(w, c.measureText(l).width); });
      w = Math.max(190, w + 48); h = lines.length * 30 + 34;
      var others = p.cast.filter(function (a, j) { return j !== p.who; }).map(outline), lowest = Math.max(34, me.y - 26 - h);
      for (y = lowest; y >= 34 && !best; y -= 8) {
        [0, 40, -40, 80, -80, 120, -120, 160, -160].forEach(function (dx) {
          var x = G.clamp(me.mouth - w / 2 + dx, 34, VW - 34 - w);
          if (best || me.mouth < x + 34 || me.mouth > x + w - 34) return;
          for (k = 0; k < others.length; k++) { var o = others[k]; if (x < o.x + o.w + 6 && x + w + 6 > o.x && y + h + 6 > o.y) return; }
          best = { x: x, y: y };
        });
      }
      best = best || { x: G.clamp(me.mouth - w / 2, 34, VW - 34 - w), y: lowest };
      return { x: best.x, y: best.y, w: w, h: h, lines: lines, tipX: me.mouth, tipY: me.y - 6 };
    }
    next();
    return {
      name: 'scene',
      step: function () {
        if (leaving) return;
        t++; shown += 0.9;
        if (hit('pause')) { i = panels.length; next(); return; }
        if (okHit() || hit('right')) {
          if (shown < panels[i].text.length) shown = 999; else { snd('move'); next(); }
        }
      },
      draw: function (c) {
        var p = panels[Math.min(i, panels.length - 1)], th = G.THEMES[p.bg];
        c.fillStyle = '#1d2440'; c.fillRect(0, 0, VW, VH);
        c.save();
        A.box(c, 16, 16, VW - 32, VH - 32, 26, '#fff'); c.clip();
        G.drawBackground(c, p.bg, 120, t);
        if (p.water) G.riverBack(c, th, t);
        else {
          c.fillStyle = th.soil; c.fillRect(0, 450, VW, 100); c.fillStyle = th.top; c.fillRect(0, 446, VW, 18);
          c.beginPath(); c.moveTo(0, 446); c.lineTo(VW, 446); c.lineWidth = 4; c.strokeStyle = DARK; c.stroke();
        }
        if (p.party) for (var k = 0; k < 40; k++) {
          var fy = (G.hash(k) * 600 + t * (1 + G.hash(k + 3) * 1.4)) % 600 - 30;
          A.oval(c, G.hash(k + 50) * VW + Math.sin(t * 0.03 + k) * 16, fy, 5, 4, A.RB[k % 6]);
        }
        var talk = t < p.text.length * 1.2;
        p.cast.forEach(function (a, j) { actor(c, a, talk && p.who === j); });
        if (p.water) G.riverFront(c, t, p.water);
        c.restore();
        A.box(c, 16, 16, VW - 32, VH - 32, 26, null, 6);

        // Sprechblase
        var b, lines, x, y, w, h;
        if (p.who !== undefined) {
          b = placeBubble(c, p); lines = b.lines; x = b.x; y = b.y; w = b.w; h = b.h;
          var bx = G.clamp(b.tipX, x + 42, x + w - 42);
          c.beginPath(); c.moveTo(bx - 15, y + h - 4); c.lineTo(b.tipX, b.tipY); c.lineTo(bx + 15, y + h - 4); A.paint(c, '#fff', 4);
          A.box(c, x, y, w, h, 26, '#fff', 4);
          c.fillStyle = '#fff'; c.fillRect(bx - 13, y + h - 7, 26, 8);
        } else {
          lines = G.wrap(c, p.text, 660, 22); h = lines.length * 30 + 34; x = 130; y = 40; w = 700;
          A.box(c, x, y, w, h, 10, '#fff3c4', 4);
        }
        var left = Math.floor(shown);
        lines.forEach(function (l, j) { G.text(c, l.slice(0, Math.max(0, left)), x + 24, y + 36 + j * 30, 22, DARK); left -= l.length + 1; });
        if (shown >= p.text.length) G.text(c, G.tr('next'), x + w - 20, y + h - 8 + Math.sin(t * 0.12) * 2, 14, '#a0708a', 'right');
        G.text(c, G.tr('skip'), VW - 36, VH - 32, 14, '#fff', 'right', DARK);
      }
    };
  };
  S.menu = menu;
})(window.Gerda);
