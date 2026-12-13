/* Alles, was im Level steht, fliegt oder herumliegt.
 * Schnittstelle: update(W), draw(c, W), optional box() für Berührungen,
 * foe = schadet bei Berührung, hitBy(shot, W) = wurde von einem Regenbogen getroffen. */
(function (G) {
  'use strict';
  var A = G.art, T = G.T;
  var E = G.ent = {};

  function near(W, e, d) { return Math.abs(W.p.x - e.x) < d; }

  /* ---------- Früchte und Regenbögen ---------- */
  E.item = function (th, kind, index) {
    return {
      type: 'item', kind: kind, x: th.x, y: th.y - 20, gone: 0, taken: false, idx: index,
      update: function (W) {
        if (this.gone > 0) { this.gone--; return; }
        if (this.gone < 0) return;
        var p = W.p;
        if (Math.abs(p.x - this.x) < 34 && this.y > p.y - p.h - 16 && this.y < p.y + 14) this.eat(W);
      },
      eat: function (W) {
        var p = W.p;
        if (kind === 'c') {
          if (p.neck < G.P.NECK_MAX) p.neck++;
          W.sfx('grow'); W.say(p.x, p.y - p.h - 20, G.tr('yum'), '#e8253f'); this.gone = 240;
        } else if (kind === 'a') {
          if (p.neck > 0) p.neck--;
          W.sfx('shrink'); W.say(p.x, p.y - p.h - 20, G.tr('yuck'), '#b98500'); this.gone = 240;
        } else if (kind === 'r') {
          W.ammo = 5; W.sfx('rainbow'); W.say(p.x, p.y - p.h - 20, G.tr('rainbow'), '#9a5be0'); this.gone = W.boss ? 300 : 600;
        } else { W.sfx('fruit'); W.addPoints(5, this.x, this.y); this.gone = -1; }
        if (!this.taken && kind === 'c') W.addPoints(5);
        this.taken = true;
        W.burst(this.x, this.y, 7, ['#fff', '#ffe14d', '#ff9ccb']);
      },
      draw: function (c, W) {
        if (this.gone) return;
        var y = this.y + Math.sin(W.t * 0.07 + this.x) * 3;
        if (kind === 'c') A.cherry(c, this.x, y, 1.1);
        else if (kind === 'a') A.banana(c, this.x, y, 1.1);
        else if (kind === 'r') A.rainbow(c, this.x, y, 1);
        else A.fruit(c, this.x, y, this.idx, 1);
      }
    };
  };

  /* ---------- Panda im Käfig ---------- */
  E.atCage = function (p, cage) { return Math.abs(p.x - cage.x) < 44 && p.y > cage.y - 62 && p.y < cage.y + 24; };
  E.panda = function (th, bit, saved) {
    return {
      type: 'panda', x: th.x, y: th.y, bit: bit, free: saved, open: saved ? 1 : 0, hop: 0, isNew: false,
      update: function (W) {
        var p = W.p;
        // Die Füße müssen ungefähr auf Käfighöhe sein, ein langer Hals von unten genügt nicht
        if (!this.free && E.atCage(p, this)) {
          this.free = this.isNew = true; this.hop = 1;
          W.freePanda(this);
        }
        if (this.free && this.open < 1) this.open = Math.min(1, this.open + 0.03);
        if (this.hop) this.hop++;
      },
      draw: function (c, W) {
        var j = this.hop && this.hop < 220 ? Math.abs(Math.sin(this.hop * 0.12)) * 16 : 0;
        A.panda(c, this.x, this.y - j, { t: W.t, scarf: A.SCARVES[(this.bit + W.stageIndex * 2) % 6], sad: !this.free, happy: j > 0, wave: this.free, dir: W.p.x < this.x ? -1 : 1 });
        if (this.open < 1) A.cage(c, this.x, this.y, { open: this.open });
      }
    };
  };

  /* ---------- Laterne, Flagge, Professor ---------- */
  E.lamp = function (th) {
    return {
      type: 'lamp', x: th.x, y: th.y, lit: false,
      update: function (W) {
        if (!this.lit && near(W, this, 26) && Math.abs(W.p.y - this.y) < 100) {
          this.lit = true; W.checkpoint = { x: this.x, y: this.y };
          W.sfx('lamp'); W.say(this.x, this.y - 96, G.tr('saved'), '#d98c00');
        }
      },
      draw: function (c, W) { A.lamp(c, this.x, this.y, this.lit, W.t); }
    };
  };
  E.flag = function (th) {
    return {
      type: 'flag', x: th.x, y: th.y, done: false,
      update: function (W) { if (!this.done && W.p.x > this.x - 22 && W.p.y > this.y - 170) { this.done = true; W.win(); } },
      draw: function (c, W) { A.flag(c, this.x, this.y, W.t, this.done); }
    };
  };
  E.funzel = function (th, text) {
    return {
      type: 'funzel', x: th.x, y: th.y, text: text, told: false,
      update: function (W) {
        if (near(W, this, 170)) {
          W.tip = this.text;
          if (!this.told) { this.told = true; G.audio.speak(this.text); }
        }
      },
      draw: function (c, W) { A.funzel(c, this.x, this.y - 190, { t: W.t, dir: W.p.x < this.x ? -1 : 1, scale: 0.9 }); }
    };
  };

  /* ---------- Gegner ---------- */
  function nap(W, e, dy) { // Gegner schläft ein und verschwindet
    e.dead = true; W.sfx('pop');
    W.burst(e.x, e.y + (dy || 0), 14, A.RB);
    W.say(e.x, e.y + (dy || 0) - 16, 'Zzz…', '#6a5acd');
    W.addPoints(5);
  }
  E.bat = function (th, thrower) {
    return {
      type: 'bat', foe: true, x: th.x, y: th.y - 20, ox: th.x, oy: th.y - 20, ph: th.x * 0.01, dir: -1, cool: 60,
      box: function () { return { x: this.x - 15, y: this.y - 13, w: 30, h: 26 }; },
      update: function (W) {
        this.ph += thrower ? 0.012 : 0.015;
        var nx = this.ox + Math.sin(this.ph) * (thrower ? 100 : 130);
        this.dir = nx < this.x ? -1 : 1; this.x = nx;
        this.y = this.oy + Math.sin(this.ph * 3.1) * 16;
        if (thrower) {
          if (this.cool > 0) this.cool--;
          else if (near(W, this, 110) && W.p.y > this.y) {
            this.cool = 130; W.add(E.stone(this.x, this.y + 22)); W.sfx('empty');
          }
        }
      },
      hitBy: function (s, W) { nap(W, this); return true; },
      draw: function (c, W) { A.bat(c, this.x, this.y, { t: W.t + this.ox, dir: this.dir, stone: thrower && this.cool < 40, body: thrower ? '#7d8fd6' : null, wing: thrower ? '#5a69b0' : null }); }
    };
  };
  E.stone = function (x, y) {
    return {
      type: 'stone', foe: true, x: x, y: y, vy: 0,
      box: function () { return { x: this.x - 8, y: this.y - 8, w: 16, h: 16 }; },
      update: function (W) {
        this.vy = Math.min(9, this.vy + 0.22); this.y += this.vy;
        if (W.solidAtPx(this.x, this.y + 8)) { this.dead = true; W.sfx('stone'); W.burst(this.x, this.y, 6, ['#8b8f9c', '#c3c7d2']); }
        if (this.y > 700) this.dead = true;
      },
      draw: function (c) { A.stone(c, this.x, this.y, 10); }
    };
  };
  E.spike = function (x, y, vx, vy, g) {
    return {
      type: 'spike', foe: true, x: x, y: y, vx: vx, vy: vy, life: 200,
      box: function () { return { x: this.x - 6, y: this.y - 6, w: 12, h: 12 }; },
      update: function (W) {
        this.x += this.vx; this.y += this.vy; this.vy += g;
        if (--this.life < 0 || this.y > 700 || W.solidAtPx(this.x, this.y)) this.dead = true;
      },
      draw: function (c) { A.spike(c, this.x, this.y, Math.atan2(this.vy, this.vx)); }
    };
  };
  E.porcupine = function (th) {
    return {
      type: 'porcupine', foe: true, x: th.x, y: th.y, k: 0, dir: -1,
      box: function () { return { x: this.x - 20, y: this.y - 30, w: 40, h: 30 }; },
      update: function (W) {
        if (!near(W, this, 620)) return;
        this.dir = W.p.x < this.x ? -1 : 1;
        if (++this.k === 165) {
          W.sfx('sneeze'); W.say(this.x, this.y - 48, G.tr('sneeze'), '#8d5fb8');
          W.add(E.spike(this.x - 14, this.y - 24, -3.6, -2.6, 0.1));
          W.add(E.spike(this.x, this.y - 34, 0, -5.4, 0.13));
          W.add(E.spike(this.x + 14, this.y - 24, 3.6, -2.6, 0.1));
          this.k = 0;
        }
      },
      hitBy: function (s, W) { nap(W, this, -20); return true; },
      draw: function (c, W) { A.porcupine(c, this.x, this.y, { t: W.t, dir: this.dir, puff: G.clamp((this.k - 115) / 45, 0, 1), red: this.k > 115 }); }
    };
  };
  E.jelly = function (th, lv) {
    var cx = th.cx, top = th.cy, bot = th.cy;
    while (lv.at(cx, top - 1) === '~') top--;
    while (lv.at(cx, bot + 1) === '~') bot++;
    var hi = top * T + G.WATER_TOP + 26, lo = (bot + 1) * T - 22;
    return {
      type: 'jelly', foe: true, x: th.x, y: lo, ph: cx,
      box: function () { return { x: this.x - 15, y: this.y - 18, w: 30, h: 28 }; },
      update: function () { this.ph += 0.016; this.y = (hi + lo) / 2 + Math.sin(this.ph) * (lo - hi) / 2; },
      hitBy: function (s, W) { nap(W, this); return true; },
      draw: function (c, W) { A.jelly(c, this.x, this.y, { t: W.t }); }
    };
  };
  E.snail = function (th, lv) {
    return {
      type: 'snail', x: th.x, y: th.y, dir: -1, k: 0,
      update: function () {
        var ax = Math.floor((this.x + this.dir * 24) / T), ay = Math.floor((this.y - 5) / T);
        if (ax < 0 || ax >= lv.w || lv.at(ax, ay) !== '.' || !G.isSolid(lv.at(ax, ay + 1))) this.dir *= -1;
        else this.x += this.dir * 0.35;
        if (++this.k % 120 === 0) lv.slimes.push({ x: this.x - this.dir * 22, y: this.y, life: 480 });
      },
      draw: function (c, W) { A.snail(c, this.x, this.y, { t: W.t, dir: this.dir }); }
    };
  };

  /* ---------- Gerdas Regenbogen ---------- */
  E.shot = function (W) {
    var p = W.p, x = p.x + p.dir * 24, y = p.y - p.h + 16, best = null, bd = 460;
    // kleine Zielhilfe: nächster Gegner vor Gerda
    W.ents.forEach(function (e) {
      if (!e.hitBy || e.dead || (e.untouchable && e.untouchable())) return;
      var b = e.box(), dx = (b.x + b.w / 2 - x) * p.dir, dy = b.y + b.h / 2 - y, d = Math.hypot(dx, dy);
      if (dx > -10 && Math.abs(dy) < dx * 1.6 + 90 && d < bd) { bd = d; best = { dx: dx * p.dir, dy: dy, d: d }; }
    });
    return {
      type: 'shot', x: x, y: y, life: 70, trail: [],
      vx: best ? best.dx / best.d * 9 : p.dir * 9, vy: best ? best.dy / best.d * 9 : -0.6,
      update: function (W) {
        this.trail.unshift({ x: this.x, y: this.y }); if (this.trail.length > 12) this.trail.pop();
        this.x += this.vx; this.y += this.vy;
        if (!best) this.vy += 0.09;
        var me = { x: this.x - 11, y: this.y - 11, w: 22, h: 22 };
        for (var i = 0; i < W.ents.length; i++) {
          var e = W.ents[i];
          if (e.hitBy && !e.dead && G.overlap(me, e.box()) && e.hitBy(this, W)) { this.dead = true; break; }
        }
        if (--this.life < 0 || W.solidAtPx(this.x, this.y)) { this.dead = true; }
        if (this.dead) W.burst(this.x, this.y, 8, A.RB);
      },
      draw: function (c, W) {
        var tr = this.trail, me = this;
        c.lineCap = 'round';
        A.RB.forEach(function (col, i) {
          c.beginPath(); c.moveTo(me.x, me.y - 7 + i * 2.8);
          tr.forEach(function (q, k) { c.lineTo(q.x, q.y - 7 + i * 2.8 + Math.sin(W.t * 0.3 + k * 0.5) * 2); });
          c.lineWidth = 3.2; c.strokeStyle = col; c.globalAlpha = 0.85; c.stroke();
        });
        c.globalAlpha = 1;
        A.shot(c, this.x, this.y, W.t);
      }
    };
  };

  /* Erzeugt alle Dinge aus der Levelkarte. */
  G.spawnThings = function (W) {
    var lv = W.lv, bit = 0, tip = 0, fruit = 0, saved = G.save.pandas[W.stage.id] || 0;
    lv.flips = [];
    lv.things.forEach(function (th) {
      var e = null;
      switch (th.ch) {
        case 'S': W.start = { x: th.x, y: th.y }; break;
        case 'U': lv.flips.push(th.x); break;
        case 'c': case 'a': case 'r': e = E.item(th, th.ch); break;
        case 'f': e = E.item(th, 'f', fruit++); break;
        case 'P': e = E.panda(th, bit, !!(saved >> bit & 1)); bit++; break;
        case 'C': e = E.lamp(th); break;
        case 'F': e = E.flag(th); break;
        case 'T': e = E.funzel(th, W.stage.tips[tip++] || ''); break;
        case 'b': e = E.bat(th, false); break;
        case 'B': e = E.bat(th, true); break;
        case 'p': e = E.porcupine(th); break;
        case 'j': e = E.jelly(th, lv); break;
        case 'n': e = E.snail(th, lv); break;
        case 'Z': e = W.boss = G.bosses[W.stage.boss](th); break;
      }
      if (e) W.ents.push(e);
    });
  };
})(window.Gerda);
