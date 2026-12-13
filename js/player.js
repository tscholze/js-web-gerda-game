/* Gerdas Bewegung. Hängt nur von Figur, Eingabe, Level und Umgebung ab –
 * der Schaffbarkeitstest in tests/ benutzt dieselbe Funktion. */
(function (G) {
  'use strict';
  var T = G.T;

  var P = G.P = {
    HALF: 17,             // halbe Breite
    NECK_MAX: 4,
    BREATH: 130,          // Schritte, die Gerda unter Wasser aushält
    height: function (neck) { return 46 + neck * 22; },
    /* Standard-Umgebung; Level können Werte überschreiben */
    env: function (o) {
      var e = { g: 0.55, jumpV: 12.2, cape: false, climb: false, minX: P.HALF, maxX: Infinity };
      for (var k in o) e[k] = o[k];
      return e;
    },
    create: function (x, y, neck) {
      return {
        x: x, y: y, vx: 0, vy: 0, neck: neck, h: P.height(neck), dir: 1,
        ground: false, climbing: false, coyote: 0, jbuf: 0, jumping: false,
        inWater: false, headUnder: false, breath: P.BREATH, tooTall: false, slippery: false,
        crushed: false, ev: {}
      };
    }
  };

  function solidAt(lv, cx, cy) {
    if (cx < 0 || cx >= lv.w) return true;
    if (cy < 0 || cy >= G.ROWS) return false;
    return G.isSolid(lv.at(cx, cy));
  }
  /* Berührt der Körper (Mitte x, Füße y, Höhe h) festes Gelände? */
  function hits(lv, x, y, h) {
    var x0 = Math.floor((x - P.HALF) / T), x1 = Math.floor((x + P.HALF - 0.01) / T);
    var y0 = Math.floor((y - h) / T), y1 = Math.floor((y - 0.01) / T);
    for (var cx = x0; cx <= x1; cx++) for (var cy = y0; cy <= y1; cy++) if (solidAt(lv, cx, cy)) return true;
    return false;
  }
  P.hits = hits;

  function tile(lv, x, y) { return lv.at(Math.floor(x / T), Math.floor(y / T)); }

  function readWater(p, lv) {
    var cx = Math.floor(p.x / T), cy = Math.floor((p.y - 4) / T);
    if (lv.at(cx, cy) !== '~') { p.inWater = p.headUnder = false; p.tooDeep = false; return; }
    var top = cy, bottom = cy;
    while (lv.at(cx, top - 1) === '~') top--;
    while (lv.at(cx, bottom + 1) === '~') bottom++;
    var surface = top * T + G.WATER_TOP;
    p.inWater = true;
    p.surface = surface;
    p.headUnder = p.y - p.h > surface - 4;
    p.tooDeep = (bottom + 1) * T - p.h > surface - 4;   // auch im Stehen kein Kopf über Wasser
  }

  /* Ein Zeitschritt (1/60 s). inp: left,right,up,down,run,jump (gehalten), jumpHit,upHit (neu) */
  P.step = function (p, inp, lv, env) {
    var ev = p.ev = {};
    var wasWater = p.inWater;

    // Hals wächst oder schrumpft allmählich, aber nie durch eine Decke
    var want = P.height(p.neck);
    if (p.h < want) { var nh = Math.min(want, p.h + 2); if (!hits(lv, p.x, p.y, nh)) p.h = nh; }
    else if (p.h > want) p.h = Math.max(want, p.h - 3);

    readWater(p, lv);
    if (p.inWater && !wasWater && p.vy > 3) ev.splash = true;

    // Ranken
    var vine = tile(lv, p.x, p.y - 2) === 'V' || tile(lv, p.x, p.y - 22) === 'V';
    var mayClimb = vine && env.climb && p.neck >= 3;
    p.vineHint = vine && !mayClimb && inp.up;
    if (!mayClimb) p.climbing = false;
    else if (inp.up || (inp.down && !p.ground)) p.climbing = true;

    var upJumps = !vine || !mayClimb;
    if (inp.jumpHit || (inp.upHit && upJumps)) p.jbuf = 8; else if (p.jbuf > 0) p.jbuf--;
    var jumpHeld = inp.jump || (inp.up && upJumps);
    if (p.ground) p.coyote = 7; else if (p.coyote > 0) p.coyote--;

    // waagerecht
    var move = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    p.slippery = p.ground && !!(lv.slimeAt && lv.slimeAt(p.x, p.y));
    var max = p.climbing ? 1.7 : p.inWater ? 2 : inp.run ? 5 : 3.2;
    var acc = p.slippery ? 0.1 : p.ground ? 0.45 : 0.32;
    var brake = p.slippery ? 0.025 : p.ground ? 0.5 : 0.14;
    if (move) { p.dir = move; p.vx = G.approach(p.vx, move * max, Math.abs(p.vx) > max ? brake : acc); }
    else p.vx = G.approach(p.vx, 0, p.climbing ? 1 : brake);

    // springen
    if (p.climbing) {
      p.vy = inp.up ? -2.6 : inp.down ? 2.6 : 0;
      p.jumping = false;
      if (p.jbuf > 0 && inp.jumpHit) { p.climbing = false; p.vy = -env.jumpV * 0.85; p.jumping = true; p.jbuf = 0; ev.jump = true; }
    } else {
      if (p.jbuf > 0 && (p.coyote > 0 || (p.inWater && p.ground))) {
        p.vy = p.inWater ? -8.5 : -env.jumpV;
        p.jbuf = 0; p.coyote = 0; p.ground = false; p.jumping = true; ev.jump = true;
      }
      if (p.jumping && !jumpHeld && p.vy < -env.jumpV * 0.4) p.vy = -env.jumpV * 0.4;
      p.vy += p.inWater ? 0.38 : env.g;
      p.gliding = false;
      if (env.cape && jumpHeld && p.vy > 1.5 && !p.inWater) { p.vy = 1.5; p.gliding = true; }
      p.vy = Math.min(p.vy, p.inWater ? 3 : 12);
    }
    if (p.vy >= 0) p.jumping = false;

    // x bewegen
    var nx = p.x + p.vx;
    p.tooTall = false;
    if (nx < env.minX) { nx = env.minX; if (p.vx < 0) p.vx = 0; }
    if (nx > env.maxX) { nx = env.maxX; if (p.vx > 0) p.vx = 0; }
    if (hits(lv, nx, p.y, p.h)) {
      var d = nx > p.x ? 1 : -1;
      if (!hits(lv, nx, p.y, P.height(0)) && move) p.tooTall = true;
      var edge = d > 0 ? Math.floor((nx + P.HALF - 0.01) / T) * T - P.HALF : (Math.floor((nx - P.HALF) / T) + 1) * T + P.HALF;
      // nur bis an die Wand heran, nie darüber hinaus
      nx = d > 0 ? Math.max(p.x, Math.min(nx, edge)) : Math.min(p.x, Math.max(nx, edge));
      p.vx = 0;
    }
    p.x = nx;
    p.crushed = p.x < env.minX - 1;      // der Bildrand schiebt, aber eine Wand ist im Weg

    // y bewegen
    var oy = p.y, ny = p.y + p.vy;
    p.ground = false;
    var x0 = Math.floor((p.x - P.HALF) / T), x1 = Math.floor((p.x + P.HALF - 0.01) / T), cx, cy;
    if (p.vy >= 0) {
      for (cy = Math.floor((oy - 0.01) / T); cy <= Math.floor(ny / T); cy++) {
        var top = cy * T, land = false;
        for (cx = x0; cx <= x1; cx++) {
          var ch = lv.at(cx, cy);
          if (solidAt(lv, cx, cy)) land = true;
          else if (ch === '=' && oy <= top + 0.01 && !p.climbing) land = true;
          else if (ch === 'O' && Math.abs((cx + 0.5) * T - p.x) < 30 && oy <= top + 14 && ny >= top + 8 && p.vy > 1) {
            p.y = top + 8; p.vy = -16.8; p.jumping = false; p.coyote = 0;
            ev.bounce = { x: cx, y: cy };
            readWater(p, lv);
            return;
          }
        }
        if (land && ny >= top && oy <= top + 0.01) {
          if (p.vy > 5) ev.land = true;
          ny = top; p.vy = 0; p.ground = true; p.climbing = false;
          break;
        }
      }
    } else if (hits(lv, p.x, ny, p.h)) {
      ny = (Math.floor((ny - p.h) / T) + 1) * T + p.h;
      if (ny > oy) ny = oy;
      p.vy = 0; p.jumping = false;
    }
    p.y = ny;

    readWater(p, lv);
    if (p.headUnder || p.tooDeep) p.breath--;
    else p.breath = Math.min(P.BREATH, p.breath + 4);
  };

  /* Dornen unter oder neben den Füßen? */
  P.onThorns = function (p, lv) {
    return tile(lv, p.x - 8, p.y - 6) === '^' || tile(lv, p.x + 8, p.y - 6) === '^';
  };
})(window.Gerda);
