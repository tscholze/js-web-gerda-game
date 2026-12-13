/* Die drei Bosskämpfe. Jeder Boss ist ein kleiner Zustandsautomat:
 * state = was er gerade tut, k = Schritte in diesem Zustand. */
(function (G) {
  'use strict';
  var A = G.art, E = G.ent, B = G.bosses = {};
  var LEFT = 70, RIGHT = 890;      // Laufbereich in der Arena

  function base(o) {
    o.foe = true; o.isBoss = true; o.k = 0; o.flash = 0; o.max = o.hp;
    o.go = function (s) { this.state = s; this.k = 0; };
    o.damage = function (W) {
      if (this.flash > 0 || this.state === 'beaten') return false;
      this.hp--; this.flash = 75; W.sfx('pop'); W.shake = 8;
      W.burst(this.x, this.y - 40, 16, A.RB);
      if (this.hp <= 0) { this.foe = false; this.go('beaten'); W.clearHazards(); }
      return true;
    };
    o.tickBeaten = function (W) {
      if (this.k % 12 === 0) W.burst(this.x + G.rand(-50, 50), this.y - G.rand(10, 90), 6, ['#ffe14d', '#fff', '#ff9ccb']);
      if (this.k === 110) W.win();
    };
    return o;
  }
  function blink(c, b, fn) { // nach einem Treffer flackern
    if (b.flash > 0 && Math.floor(b.flash / 4) % 2) c.globalAlpha = 0.45;
    fn(); c.globalAlpha = 1;
  }

  /* ---------- Baron Flatter ---------- */
  B.flatter = function (th) {
    return base({
      type: 'boss', name: G.texts().stages['1-B'].name, hp: 6, x: th.x, y: 170, ph: 1, state: 'hover', dir: -1,
      box: function () { return { x: this.x - 34, y: this.y - 34, w: 68, h: 68 }; },
      update: function (W) {
        this.k++; if (this.flash > 0) this.flash--;
        var s = this.state, weak = this.hp <= 2;
        this.foe = s === 'hover' || s === 'warn' || s === 'swoop';
        if (s === 'hover') {
          this.ph += weak ? 0.022 : 0.017;
          var tx = 480 + Math.sin(this.ph) * 340, ty = 178 + Math.sin(this.ph * 2.7) * 24;
          this.dir = tx < this.x ? -1 : 1;
          this.x += G.clamp((tx - this.x) * 0.08, -6, 6); this.y += (ty - this.y) * 0.06;
          if (this.k % (weak ? 65 : 90) === 60) { W.add(E.stone(this.x, this.y + 40)); W.sfx('empty'); }
          if (this.k > (weak ? 200 : 260)) this.go('warn');
        } else if (s === 'warn') {
          this.dir = W.p.x < this.x ? -1 : 1; this.y -= 0.5;
          if (this.k === 1) W.say(this.x, this.y - 60, G.tr('watchOut'), '#e2344f');
          if (this.k > 45) { this.tx = G.clamp(W.p.x, LEFT, RIGHT); this.sx = this.x; this.sy = this.y; this.go('swoop'); }
        } else if (s === 'swoop') {
          var q = Math.min(1, this.k / 48);
          this.x = G.lerp(this.sx, this.tx, q); this.y = G.lerp(this.sy, 362, q * q);
          if (q === 1) { W.shake = 10; W.sfx('stomp'); this.go('dizzy'); }
        } else if (s === 'dizzy') {
          if (this.k > 130) { this.ph = Math.asin(G.clamp((this.x - 480) / 340, -1, 1)); this.go('hover'); }
        } else { this.y = Math.min(362, this.y + 4); this.tickBeaten(W); }
      },
      hitBy: function (shot, W) { this.damage(W); return true; },
      draw: function (c, W) {
        var b = this, dz = b.state === 'dizzy' || b.state === 'beaten';
        blink(c, b, function () {
          A.bat(c, b.x, b.y, { t: W.t, scale: 2.6, dir: b.dir, baron: true, dizzy: dz, flap: dz ? 0.06 : 0.22, tilt: b.state === 'swoop' ? 0.5 : 0 });
        });
        if (dz) ringOfStars(c, b.x, b.y - 92, W.t);
      }
    });
  };

  /* ---------- Stachel-Stina ---------- */
  B.stina = function (th) {
    return base({
      type: 'boss', name: G.texts().stages['2-B'].name, hp: 6, x: th.x, y: th.y, state: 'idle', dir: -1, volleys: 0, rolls: 0, rot: 0,
      box: function () { return this.state === 'roll' ? { x: this.x - 30, y: this.y - 66, w: 60, h: 66 } : { x: this.x - 44, y: this.y - 74, w: 88, h: 74 }; },
      untouchable: function () { return this.state === 'roll'; },
      update: function (W) {
        this.k++; if (this.flash > 0) this.flash--;
        var s = this.state, weak = this.hp <= 3;
        this.foe = s !== 'dizzy' && s !== 'beaten';
        if (s === 'idle') {
          this.dir = W.p.x < this.x ? -1 : 1;
          if (this.k > (weak ? 45 : 65)) { if (this.volleys >= 2) { this.volleys = 0; this.go('curl'); } else this.go('puff'); }
        } else if (s === 'puff') {
          if (this.k === 1) W.say(this.x, this.y - 110, G.tr('sneezeSoon'), '#8d5fb8');
          if (this.k > 48) {
            W.sfx('sneeze'); W.say(this.x, this.y - 110, G.tr('sneezeBig'), '#e2344f'); W.shake = 6;
            var n = weak ? 7 : 5;
            for (var i = 0; i < n; i++) {
              var a = Math.PI + (i + 0.5) / n * Math.PI;
              W.add(E.spike(this.x + Math.cos(a) * 40, this.y - 44 + Math.sin(a) * 34, Math.cos(a) * 6.2, Math.sin(a) * 6.2, 0.12));
            }
            this.volleys++; this.go('idle');
          }
        } else if (s === 'curl') {
          if (this.k === 1) W.say(this.x, this.y - 110, G.tr('ballAlarm'), '#e2344f');
          if (this.k > 42) { this.dir = W.p.x < this.x ? -1 : 1; this.rolls = weak ? 2 : 1; this.go('roll'); }
        } else if (s === 'roll') {
          this.x += this.dir * 6; this.rot += this.dir * 0.17;
          if (this.x < LEFT || this.x > RIGHT) {
            this.x = G.clamp(this.x, LEFT, RIGHT); this.dir *= -1; W.shake = 8; W.sfx('stone');
            if (--this.rolls <= 0) this.go('dizzy');
          }
        } else if (s === 'dizzy') {
          if (this.k > 120) this.go('idle');
        } else this.tickBeaten(W);
      },
      hitBy: function (shot, W) { if (this.state === 'roll') { W.sfx('empty'); return true; } this.damage(W); return true; },
      draw: function (c, W) {
        var b = this, s = b.state;
        blink(c, b, function () {
          if (s === 'roll' || (s === 'curl' && b.k > 20)) A.spikeBall(c, b.x, b.y - 36, 38, b.rot + (s === 'curl' ? Math.sin(b.k) * 0.1 : 0));
          else A.porcupine(c, b.x, b.y, { t: W.t, scale: 2.5, dir: b.dir, red: true, scarf: true, puff: s === 'puff' ? b.k / 48 : 0, dizzy: s === 'dizzy' || s === 'beaten' });
        });
        if (s === 'dizzy' || s === 'beaten') ringOfStars(c, b.x, b.y - 104, W.t);
      }
    });
  };

  /* ---------- Graf Grummel ---------- */
  function wave(x, y, dir) {
    return {
      type: 'wave', foe: true, x: x, y: y, life: 190, k: 0,
      box: function () { return { x: this.x - 13, y: this.y - 24, w: 26, h: 24 }; },
      update: function () { this.k++; this.x += dir * 5; if (--this.life < 0 || this.x < 10 || this.x > 950) this.dead = true; },
      draw: function (c) {
        for (var i = 0; i < 3; i++) A.oval(c, this.x - dir * i * 13, this.y - 8 - Math.abs(Math.sin(this.k * 0.3 + i)) * 8, 12 - i * 2.5, 11 - i * 2.5, '#cbb9ea', 2.6);
      }
    };
  }
  function barrel(x, y, vx, vy) {
    return {
      type: 'barrel', foe: true, x: x, y: y, vx: vx, vy: vy, rot: 0, life: 240,
      box: function () { return { x: this.x - 15, y: this.y - 15, w: 30, h: 30 }; },
      update: function (W) {
        this.vy += 0.3; this.x += this.vx; this.y += this.vy; this.rot += this.vx * 0.05;
        if (this.y > 381) { this.y = 381; if (this.vy > 3) W.sfx('stone'); this.vy *= -0.45; }
        if (--this.life < 0 || this.x < -30 || this.x > 990) { this.dead = true; W.burst(this.x, this.y, 6, ['#b57a43', '#d39a5f']); }
      },
      draw: function (c) { A.barrel(c, this.x, this.y, this.rot); }
    };
  }
  B.grummel = function (th) {
    return base({
      type: 'boss', name: G.texts().stages['3-B'].name, hp: 6, x: th.x, y: th.y, state: 'idle', dir: -1, phase: 0, n: 0, took: 0,
      box: function () { return { x: this.x - 50, y: this.y - 98, w: 108, h: 98 }; },
      soft: function () { return this.state === 'dreamy' || this.state === 'sneeze'; },
      update: function (W) {
        this.k++; if (this.flash > 0) this.flash--;
        var s = this.state, weak = this.hp <= 3, b = this;
        this.foe = !this.soft() && s !== 'beaten';
        W.singing = s === 'dreamy';
        if (s === 'idle') {
          this.dir = W.p.x < this.x ? -1 : 1;
          if (this.k > (weak ? 45 : 65)) {
            // Angriff, Angriff, dann singen die Pandas
            this.go(['warn', 'throw', 'dreamy', 'lift', 'warn', 'dreamy'][this.n++ % 6]); this.took = 0;
          }
        } else if (s === 'warn') {
          this.phase += 0.4;
          if (this.k === 1) W.say(this.x, this.y - 170, G.tr('trumpet'), '#e2344f');
          if (this.k > 50) this.go('charge');
        } else if (s === 'charge') {
          this.x += this.dir * (weak ? 7.4 : 6.4); this.phase += 0.35;
          if (this.k % 14 === 0) W.sfx('stone');
          W.ents.forEach(function (e) { // Kirschen bringen ihn zum Niesen
            if (b.state === 'charge' && e.type === 'item' && e.kind === 'c' && !e.gone && Math.abs(e.x - b.x) < 30) {
              e.gone = 600; W.sfx('sneeze'); W.say(b.x, b.y - 170, G.tr('cherrySneeze'), '#e8253f'); b.go('sneeze');
            }
          });
          if (this.x < LEFT + 10 || this.x > RIGHT - 10) { this.x = G.clamp(this.x, LEFT + 10, RIGHT - 10); W.shake = 10; W.sfx('stomp'); this.go('idle'); }
        } else if (s === 'lift') {
          if (this.k === 1) W.say(this.x, this.y - 170, G.tr('stomp'), '#e2344f');
          if (this.k === 45 || (weak && this.k === 85)) {
            W.shake = 14; W.sfx('stomp'); W.add(wave(this.x - 40, this.y, -1)); W.add(wave(this.x + 40, this.y, 1));
          }
          if (this.k > (weak ? 105 : 70)) this.go('idle');
        } else if (s === 'throw') {
          this.dir = W.p.x < this.x ? -1 : 1;
          if (this.k % 48 === 30) {
            var dx = W.p.x - this.x;
            W.sfx('jump'); W.add(barrel(this.x + this.dir * 60, this.y - 120, G.clamp(dx / 62, -7, 7), -6));
          }
          if (this.k > (weak ? 170 : 125)) this.go('idle');
        } else if (s === 'dreamy' || s === 'sneeze') {
          if (s === 'dreamy' && this.k === 1) { W.say(this.x, this.y - 170, G.tr('dreamy'), '#9a5be0'); W.sfx('free'); }
          if (this.k > (s === 'dreamy' ? 230 : 130) || this.took >= 2) this.go('idle');
        } else this.tickBeaten(W);
      },
      hitBy: function (shot, W) {
        if (this.soft()) { if (this.damage(W)) this.took++; }
        else if (this.state !== 'beaten') { W.sfx('empty'); W.say(this.x, this.y - 170, G.tr('unmoved'), '#5d6f92'); }
        return true;
      },
      draw: function (c, W) {
        var b = this, s = b.state;
        // Pandas singen auf dem Balkon
        A.box(c, 340, 168, 280, 16, 6, '#d7c6ee', 3); A.box(c, 372, 184, 16, 26, 4, '#b7a3da', 3); A.box(c, 572, 184, 16, 26, 4, '#b7a3da', 3);
        for (var i = 0; i < 4; i++) A.panda(c, 384 + i * 64, 168, { t: W.t, scale: 0.95, sing: W.singing, happy: W.singing || s === 'beaten', scarf: A.SCARVES[i] });
        if (W.singing) for (i = 0; i < 6; i++) {
          var q = (W.t * 0.012 + i / 6) % 1;
          c.globalAlpha = 1 - q; A.note(c, G.lerp(400 + i * 34, b.x, q) + Math.sin(q * 9 + i) * 14, G.lerp(120, b.y - 130, q), 1.2, A.RB[i]); c.globalAlpha = 1;
        }
        blink(c, b, function () {
          A.grummel(c, b.x, b.y, {
            t: W.t, scale: 1.2, dir: b.dir, phase: b.phase, walk: s === 'charge' ? 1 : s === 'warn' ? 0.4 : 0,
            angry: s === 'warn' || s === 'charge' || s === 'lift' || s === 'throw', dreamy: s === 'dreamy', dizzy: s === 'sneeze',
            happy: s === 'beaten', trunkUp: s === 'throw' || s === 'sneeze' || s === 'lift' || s === 'warn'
          });
        });
        if (s === 'sneeze') ringOfStars(c, b.x, b.y - 150, W.t);
      }
    });
  };

  function ringOfStars(c, x, y, t) {
    for (var i = 0; i < 4; i++) { var a = t * 0.08 + i * Math.PI / 2; A.star(c, x + Math.cos(a) * 40, y + Math.sin(a) * 11, 8, '#ffe14d', 2); }
  }
})(window.Gerda);
