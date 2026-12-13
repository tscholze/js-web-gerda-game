/* Figuren und Gegenstände. Alles wird mit Canvas-Pfaden gezeichnet.
 * Koordinaten: Ursprung = Mitte der Füße, Blick nach rechts, y nach oben negativ. */
(function (G) {
  'use strict';

  var INK = '#3a2430';          // Konturfarbe
  var TAU = Math.PI * 2;
  var A = G.art = { INK: INK };

  /* Fläche mit dicker Kontur */
  function paint(c, fill, lw, ink) {
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = ink || INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  }
  function oval(c, x, y, rx, ry, fill, lw, rot) {
    c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, TAU); paint(c, fill, lw);
  }
  function box(c, x, y, w, h, r, fill, lw, ink) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath(); paint(c, fill, lw, ink);
  }
  /* Schlauch: dicke Linie mit Kontur (Beine, Hals, Rüssel) */
  function tube(c, path, w, fill, lw) {
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); path(c); c.lineWidth = w + lw * 2; c.strokeStyle = INK; c.stroke();
    c.beginPath(); path(c); c.lineWidth = w; c.strokeStyle = fill; c.stroke();
  }
  function eye(c, x, y, r, o) {
    o = o || {};
    if (o.closed) {
      c.beginPath(); c.arc(x, y - r * 0.2, r * 0.8, 0.15 * Math.PI, 0.85 * Math.PI); paint(c, null, 2.5); return;
    }
    if (o.dizzy) {
      c.beginPath(); c.moveTo(x - r * 0.6, y - r * 0.6); c.lineTo(x + r * 0.6, y + r * 0.6);
      c.moveTo(x + r * 0.6, y - r * 0.6); c.lineTo(x - r * 0.6, y + r * 0.6); paint(c, null, 2.8); return;
    }
    oval(c, x, y, r * 0.85, r, '#fff', o.lw === undefined ? 2 : o.lw);
    var lx = (o.lx || 0) * r * 0.3, ly = (o.ly || 0) * r * 0.3;
    oval(c, x + lx, y + ly, r * 0.5, r * 0.62, o.iris || '#2b1a22');
    oval(c, x + lx + r * 0.18, y + ly - r * 0.25, r * 0.2, r * 0.22, '#fff');
  }
  A.paint = paint; A.oval = oval; A.box = box; A.tube = tube; A.eye = eye;

  function at(c, x, y, sx, sy, fn) {
    c.save(); c.translate(x, y); c.scale(sx, sy === undefined ? sx : sy); fn(); c.restore();
  }
  A.at = at;

  /* ---------- Gerda ----------
   * o: h (Körperhöhe), dir, phase (Laufzyklus), walk 0..1, air, climb, cape, shiver 0..1,
   *    mouth (offen), blink, hurt, happy, t (Zeit) */
  var YEL = '#ffc933', YEL2 = '#ffe08a', SPOT = '#b5652b', MANE = '#c8412f', HOOF = '#6b4030';
  A.gerda = function (c, x, y, o) {
    var h = o.h || 90, t = o.t || 0, dir = o.dir || 1, s = o.scale || 1;
    at(c, x, y, dir * s, s, function () {
      var swing = Math.sin(o.phase || 0), w = o.walk || 0;
      var bob = w ? Math.abs(Math.cos(o.phase || 0)) * 2 : Math.sin(t * 0.05) * 0.8;
      var shake = o.shiver ? Math.sin(t * 1.1) * 1.8 * o.shiver : 0;
      var by = -29 - bob;                           // Bauchmitte
      var headX = 17, headY = -(h - 13);            // Kopfmitte
      var sway = Math.sin(t * 0.04) * Math.min(3, (h - 46) / 30);
      headX += sway;

      // Umhang hinter dem Körper
      if (o.cape) {
        var fl = Math.sin(t * 0.16) * 5 + (o.air ? -12 : 0) - w * 6;
        c.beginPath();
        c.moveTo(8, by - 12);
        c.quadraticCurveTo(-18, by - 22 + fl * 0.4, -44 - w * 8, by - 2 + fl);
        c.quadraticCurveTo(-38, by + 8 + fl, -42 - w * 6, by + 18 + fl);
        c.quadraticCurveTo(-16, by + 10, 4, by + 4);
        c.closePath(); paint(c, '#e2344f', 3);
      }
      // Schwanz
      var tw = Math.sin(t * 0.09) * 6;
      tube(c, function (k) { k.moveTo(-23, by - 4); k.quadraticCurveTo(-35, by - 4 + tw * 0.4, -35 + tw * 0.4, by + 10); }, 3, YEL, 2);
      oval(c, -35 + tw * 0.4, by + 14, 4, 6, MANE, 2.2);

      // Beine: hinten dunkler, vorne hell
      function leg(lx, off, col, back) {
        var a = o.air ? (back ? -7 : 7) : Math.sin((o.phase || 0) + off) * 9 * w;
        var lift = o.air ? 4 : Math.max(0, Math.cos((o.phase || 0) + off)) * 5 * w;
        var k = shake * (lx > 0 ? 1 : -1);
        tube(c, function (p) { p.moveTo(lx, by + 6); p.quadraticCurveTo(lx + a * 0.4 + k * 1.6, -14, lx + a, -5 - lift); }, 7, col, 2.5);
        box(c, lx + a - 5, -7 - lift, 11, 7, 3, HOOF, 2.2);
      }
      leg(-10, Math.PI, '#e8ad22', true); leg(13, Math.PI * 0.5, '#e8ad22', false);
      leg(-18, 0, YEL, true); leg(6, Math.PI * 1.5, YEL, false);

      // Hals mit Mähne (hinter dem Körperrand)
      var nx = 11, ny = by - 4, mx = G.lerp(nx, headX, 0.5) - 3, my = (ny + headY) / 2;
      var tufts = Math.max(2, Math.round((ny - headY) / 10));
      for (var i = 0; i <= tufts; i++) {
        var q = i / tufts;
        var px = (1 - q) * (1 - q) * nx + 2 * (1 - q) * q * mx + q * q * (headX - 4);
        var py = (1 - q) * (1 - q) * ny + 2 * (1 - q) * q * my + q * q * headY;
        oval(c, px - 8, py - 2, 5.5, 5, MANE, 2.2, -0.5);
      }
      tube(c, function (p) { p.moveTo(nx, ny); p.quadraticCurveTo(mx, my, headX - 3, headY + 2); }, 13, YEL, 2.8);

      // Rumpf
      oval(c, -5, by, 23, 14.5, YEL, 3);
      c.save();
      c.beginPath(); c.ellipse(-5, by, 21.5, 13, 0, 0, TAU); c.clip();
      oval(c, 0, by + 11, 20, 7, YEL2);
      oval(c, -17, by - 5, 5.5, 4.5, SPOT, 0, 0.4); oval(c, -5, by - 8, 5, 4, SPOT, 0, -0.3);
      oval(c, -9, by + 3, 4.5, 3.8, SPOT); oval(c, -21, by + 5, 4, 3.5, SPOT);
      c.restore();
      // Übergang Hals/Rumpf ohne Kontur
      c.beginPath(); c.moveTo(nx, ny + 4); c.quadraticCurveTo(nx, ny, G.lerp(nx, mx, 0.2), G.lerp(ny, my, 0.2));
      c.lineWidth = 12.5; c.lineCap = 'butt'; c.strokeStyle = YEL; c.stroke();
      oval(c, 6, by + 2, 4, 4.5, SPOT);
      // Flecken am Hals
      for (i = 1; i < (ny - headY - 12) / 15; i++) {
        q = i * 15 / (ny - headY);
        px = (1 - q) * (1 - q) * nx + 2 * (1 - q) * q * mx + q * q * (headX - 4);
        oval(c, px + (i % 2 ? 2.6 : -2.2), ny - i * 15, 3, 3.7, SPOT);
      }
      if (o.cape) { // Schleife des Umhangs
        oval(c, nx + 5, by - 10, 4.5, 4.5, '#ffe14d', 2.2);
      }

      // Kopf
      var hurt = o.hurt, up = o.mouth ? -0.14 : 0;
      c.save(); c.translate(headX, headY); c.rotate(up + (o.climb ? -0.2 : 0));
      tube(c, function (p) { p.moveTo(-2, -8); p.lineTo(-4, -15); }, 3, YEL, 2);
      tube(c, function (p) { p.moveTo(4, -8); p.lineTo(4, -16); }, 3, YEL, 2);
      oval(c, -4, -16, 3.2, 3, SPOT, 2); oval(c, 4, -17, 3.2, 3, SPOT, 2);
      oval(c, -11, -5, 7, 3.6, YEL, 2.4, 0.45 + Math.sin(t * 0.07) * 0.12);
      oval(c, -10.5, -4.8, 3.6, 1.6, '#f6a5a0', 0, 0.45);
      if (o.mouth) oval(c, 13, 9, 7, 5, '#a3273e', 2.4, 0.3);
      c.beginPath();                                   // Kopfform mit runder Schnauze
      c.moveTo(-9, -3); c.bezierCurveTo(-9, -13, 7, -14, 10, -5);
      c.bezierCurveTo(21, -5, 23, 8, 13, 8); c.bezierCurveTo(6, 9, -9, 10, -9, -3);
      c.closePath(); paint(c, YEL, 2.8);
      c.save(); c.clip(); oval(c, 16, 3, 9, 8, YEL2); c.restore();
      oval(c, 16.5, -0.5, 1.4, 1.1, INK);
      oval(c, 4, 4, 3.4, 2.2, 'rgba(255,120,110,.55)');
      eye(c, 3.5, -3.5, 5, { closed: o.blink || o.happy, dizzy: hurt, lx: 0.7, iris: '#3d5b2a' });
      if (!o.mouth) { c.beginPath(); c.arc(13, 2.5, 4.6, hurt ? Math.PI * 1.2 : 0.2 * Math.PI, hurt ? Math.PI * 1.8 : 0.85 * Math.PI); paint(c, null, 2); }
      c.restore();
    });
  };

  /* ---------- Panda ---------- o: scarf (Farbe), sing, happy, sad, wave, flower, t */
  A.panda = function (c, x, y, o) {
    o = o || {};
    var t = o.t || 0, s = o.scale || 1, B = '#33313d', W = '#fffdf5';
    at(c, x, y, s * (o.dir || 1), s, function () {
      var bob = Math.sin(t * 0.08 + x) * 1.2, arm = o.wave ? Math.sin(t * 0.2) * 5 : 0;
      oval(c, -9, -5, 7.5, 5.5, B, 2.5); oval(c, 9, -5, 7.5, 5.5, B, 2.5);
      oval(c, 0, -15 + bob * 0.4, 14.5, 13, W, 2.8);
      if (o.wave) tube(c, function (p) { p.moveTo(12, -21); p.lineTo(20, -33 + arm); }, 6, B, 2);
      else oval(c, 13.5, -16, 4.5, 8, B, 2.2, -0.4);
      oval(c, -13.5, -16, 4.5, 8, B, 2.2, 0.4);
      c.save(); c.translate(0, -36 + bob);
      oval(c, -13, -11, 6, 6, B, 2.4); oval(c, 13, -11, 6, 6, B, 2.4);
      oval(c, 0, 0, 18, 15.5, W, 2.8);
      oval(c, -7.5, -1, 5.4, 6.4, B, 0, 0.5); oval(c, 7.5, -1, 5.4, 6.4, B, 0, -0.5);
      eye(c, -6.5, -1.5, 3.8, { closed: o.happy, lw: 0, lx: 0.3, iris: '#33313d' });
      eye(c, 6.5, -1.5, 3.8, { closed: o.happy, lw: 0, lx: 0.3, iris: '#33313d' });
      if (o.happy) { // helle Lider auf dunklem Fell
        c.beginPath(); c.arc(-7, -1.5, 3, 1.1 * Math.PI, 1.9 * Math.PI); c.moveTo(10, -1.5); c.arc(7, -1.5, 3, 1.9 * Math.PI, 1.1 * Math.PI, true);
        c.strokeStyle = W; c.lineWidth = 2; c.stroke();
      }
      oval(c, 0, 4, 2.8, 2, B);
      oval(c, -12, 5, 3, 2, 'rgba(255,130,130,.5)'); oval(c, 12, 5, 3, 2, 'rgba(255,130,130,.5)');
      if (o.sing) oval(c, 0, 9.5, 3.4, 3 + Math.sin(t * 0.25 + x) * 1.4, '#a3273e', 1.8);
      else {
        c.beginPath();
        if (o.sad) c.arc(0, 12, 4, 1.2 * Math.PI, 1.8 * Math.PI); else c.arc(0, 5.5, 4, 0.2 * Math.PI, 0.8 * Math.PI);
        paint(c, null, 2);
      }
      if (o.flower) {
        for (var i = 0; i < 5; i++) oval(c, 13 + Math.cos(i * TAU / 5) * 4.4, -14 + Math.sin(i * TAU / 5) * 4.4, 3.4, 3.4, '#ff8fb5', 1.6);
        oval(c, 13, -14, 2.8, 2.8, '#ffe14d', 1.4);
      }
      c.restore();
      if (o.scarf) {
        box(c, -13, -25 + bob, 26, 7, 3.5, o.scarf, 2.2);
        box(c, 5, -22 + bob, 6.5, 12, 3, o.scarf, 2.2);
      }
    });
  };
  A.SCARVES = ['#ef5b5b', '#3fa7d6', '#f5a623', '#8e6bd1', '#3fb37f', '#f07ab4'];

  /* ---------- Käfig ---------- open 0..1 */
  A.cage = function (c, x, y, o) {
    at(c, x, y, 1, 1, function () {
      var k = o.open || 0;
      c.save(); c.translate(0, -k * 26); c.globalAlpha = 1 - k;
      box(c, -33, -66, 66, 8, 4, '#a9794a', 2.8);
      c.beginPath(); c.arc(0, -70, 5, 0, TAU); paint(c, null, 3);
      for (var i = -2; i <= 2; i++) box(c, i * 14.5 - 1.5, -59, 3.4, 54, 1.7, '#e8c18a', 1.6);
      c.restore();
      c.globalAlpha = 1 - k; box(c, -35, -7, 70, 8, 4, '#a9794a', 2.8); c.globalAlpha = 1;
    });
  };

  /* ---------- Fledermaus ---------- */
  A.bat = function (c, x, y, o) {
    var t = o.t || 0, s = o.scale || 1, f = Math.sin(t * (o.flap || 0.28));
    at(c, x, y, s * (o.dir || 1), s, function () {
      if (o.tilt) c.rotate(o.tilt);
      [-1, 1].forEach(function (d) {
        c.beginPath(); c.moveTo(d * 8, -2);
        c.quadraticCurveTo(d * 20, -20 - f * 12, d * 38, -8 - f * 16);
        c.quadraticCurveTo(d * 34, 0 - f * 8, d * 33, 7 - f * 9); c.quadraticCurveTo(d * 26, -1 - f * 4, d * 22, 9 - f * 4);
        c.quadraticCurveTo(d * 16, 1, d * 9, 9); c.closePath(); paint(c, o.wing || '#7a5bb0', 2.8);
      });
      c.beginPath(); c.moveTo(-12, -8); c.lineTo(-12, -23); c.lineTo(-2, -13); c.closePath(); paint(c, o.body || '#9a7bd0', 2.8);
      c.beginPath(); c.moveTo(12, -8); c.lineTo(12, -23); c.lineTo(2, -13); c.closePath(); paint(c, o.body || '#9a7bd0', 2.8);
      oval(c, 0, 0, 15, 14, o.body || '#9a7bd0', 2.8);
      oval(c, 0, 6, 8, 6, '#c9b4ec');
      eye(c, -5.5, -3, 5, { lx: 0.6, dizzy: o.dizzy }); eye(c, 5.5, -3, 5, { lx: 0.6, dizzy: o.dizzy });
      c.beginPath(); c.arc(0, 4, 5, 0.1 * Math.PI, 0.9 * Math.PI); paint(c, null, 2);
      c.beginPath(); c.moveTo(-3.5, 7.5); c.lineTo(-2, 11); c.lineTo(-0.5, 8.6); c.closePath(); paint(c, '#fff', 1.2);
      if (o.baron) {
        box(c, -15, -19, 30, 5, 2.5, '#2b2b3a', 2.2); box(c, -9, -35, 18, 17, 3, '#2b2b3a', 2.2);
        box(c, -9, -24, 18, 4, 1, '#e2344f', 0);
        c.beginPath(); c.moveTo(0, 14); c.lineTo(-9, 9); c.lineTo(-9, 19); c.closePath(); paint(c, '#e2344f', 2);
        c.beginPath(); c.moveTo(0, 14); c.lineTo(9, 9); c.lineTo(9, 19); c.closePath(); paint(c, '#e2344f', 2);
      }
      if (o.stone) { oval(c, 0, 22, 8, 7, '#8b8f9c', 2.4); }
    });
  };

  /* ---------- Stachelschwein ---------- puff 0..1 = holt Luft */
  A.porcupine = function (c, x, y, o) {
    var s = o.scale || 1, p = o.puff || 0, t = o.t || 0;
    at(c, x, y, s * (o.dir || 1), s, function () {
      var q = 1 + p * 0.14 + Math.sin(t * 0.07) * 0.02;
      [-11, -3, 6, 13].forEach(function (lx) { tube(c, function (k) { k.moveTo(lx, -8); k.lineTo(lx, -3); }, 4.5, '#8c5a3c', 2); });
      for (var layer = 0; layer < 2; layer++) {
        for (var i = 0; i < 9 - layer; i++) {
          var a = Math.PI * (0.98 + i * 0.094 + layer * 0.05), r = (33 - layer * 7) * q;
          c.beginPath();
          c.moveTo(Math.cos(a - 0.1) * 15, -15 + Math.sin(a - 0.1) * 12);
          c.lineTo(Math.cos(a) * r, -15 + Math.sin(a) * r * 0.92);
          c.lineTo(Math.cos(a + 0.1) * 15, -15 + Math.sin(a + 0.1) * 12);
          c.closePath(); paint(c, layer ? '#e9d3a7' : '#8d7bb8', 2.2);
        }
      }
      oval(c, 0, -15, 19 * q, 13 * q, '#b98259', 2.8);
      oval(c, 13, -13, 11, 9.5, '#e3b58a', 2.6);
      oval(c, 23.5, -13.5, 4, 3.6, o.red ? '#ff5b6b' : '#4a2f35', 2);
      eye(c, 12.5, -17, 4.4, { lx: 0.6, closed: p > 0.6, dizzy: o.dizzy });
      c.beginPath(); c.arc(15, -9.5, 3.4, 0.1 * Math.PI, 0.8 * Math.PI); paint(c, p > 0.6 ? '#a3273e' : null, 1.8);
      if (o.scarf) { box(c, 0, -10, 9, 8, 4, '#3fa7d6', 2.2); box(c, -3, -5, 6, 11, 3, '#3fa7d6', 2.2); }
    });
  };
  A.spikeBall = function (c, x, y, r, rot) {
    at(c, x, y, 1, 1, function () {
      c.rotate(rot);
      for (var i = 0; i < 14; i++) {
        c.rotate(TAU / 14);
        c.beginPath(); c.moveTo(-6, -r * 0.6); c.lineTo(0, -r * 1.2); c.lineTo(6, -r * 0.6); c.closePath(); paint(c, i % 2 ? '#e9d3a7' : '#8d7bb8', 2.4);
      }
      oval(c, 0, 0, r * 0.78, r * 0.78, '#b98259', 3);
      eye(c, 6, -4, 7, { closed: true }); oval(c, 14, 4, 5, 4.4, '#ff5b6b', 2);
    });
  };
  A.spike = function (c, x, y, ang) {
    at(c, x, y, 1, 1, function () {
      c.rotate(ang); c.beginPath(); c.moveTo(-10, -4); c.lineTo(12, 0); c.lineTo(-10, 4); c.closePath(); paint(c, '#e9d3a7', 2.2);
    });
  };

  /* ---------- Qualle ---------- */
  A.jelly = function (c, x, y, o) {
    var t = o.t || 0, q = Math.sin(t * 0.09);
    at(c, x, y, 1, 1, function () {
      for (var i = -2; i <= 2; i++) (function (i) {
        tube(c, function (p) {
          p.moveTo(i * 6, 0);
          p.quadraticCurveTo(i * 6 + Math.sin(t * 0.1 + i) * 6, 8, i * 6 + Math.sin(t * 0.1 + i + 1) * 3, 17 + (i % 2 ? 0 : 4));
        }, 2.6, '#ff9ccb', 1.6);
      })(i);
      c.beginPath(); c.moveTo(-18 - q, 2); c.bezierCurveTo(-19, -28 + q * 2, 19, -28 + q * 2, 18 + q, 2);
      c.quadraticCurveTo(12, 7, 9, 2); c.quadraticCurveTo(4, 7, 0, 2); c.quadraticCurveTo(-4, 7, -9, 2); c.quadraticCurveTo(-12, 7, -18 - q, 2);
      c.closePath(); paint(c, '#ff79b6', 2.8);
      oval(c, -8, -14, 4, 2.6, 'rgba(255,255,255,.6)', 0, -0.5);
      eye(c, -5, -6, 4.6, { ly: 0.2 }); eye(c, 5, -6, 4.6, { ly: 0.2 });
    });
  };

  /* ---------- Schnecke ---------- */
  A.snail = function (c, x, y, o) {
    var t = o.t || 0, q = Math.sin(t * 0.08) * 2;
    at(c, x, y, o.dir || 1, 1, function () {
      c.beginPath(); c.moveTo(-22 - q, 0); c.quadraticCurveTo(-6, -11, 10, -8); c.quadraticCurveTo(12, -19, 19, -18);
      c.quadraticCurveTo(26, -16, 22 + q, 0); c.closePath(); paint(c, '#b8d977', 2.6);
      tube(c, function (p) { p.moveTo(17, -17); p.lineTo(15, -25); }, 2.4, '#b8d977', 1.6);
      tube(c, function (p) { p.moveTo(21, -16); p.lineTo(23, -25); }, 2.4, '#b8d977', 1.6);
      eye(c, 15, -27, 3.6, { lx: 0.5, lw: 1.6 }); eye(c, 23, -27, 3.6, { lx: 0.5, lw: 1.6 });
      c.beginPath(); c.arc(20, -10, 3, 0.1 * Math.PI, 0.8 * Math.PI); paint(c, null, 1.6);
      oval(c, -3, -17, 15, 14, '#f08a4b', 2.8);
      c.beginPath();
      for (var a = 0; a < 11; a += 0.3) c.lineTo(-3 + Math.cos(a) * a * 1.05, -17 + Math.sin(a) * a);
      paint(c, null, 2.4, '#a64c22');
    });
  };
  A.slime = function (c, x, y, fade) {
    c.globalAlpha = fade;
    c.beginPath(); c.moveTo(x - 20, y); c.quadraticCurveTo(x - 18, y - 7, x - 8, y - 6);
    c.quadraticCurveTo(x, y - 11, x + 8, y - 5); c.quadraticCurveTo(x + 18, y - 7, x + 20, y); c.closePath();
    paint(c, '#c9ef6a', 2, '#6f9a2a');
    oval(c, x - 5, y - 5, 4, 1.6, 'rgba(255,255,255,.8)');
    c.globalAlpha = 1;
  };

  /* ---------- Professor Funzel ---------- */
  A.funzel = function (c, x, y, o) {
    var t = o.t || 0, s = o.scale || 1, b = Math.sin(t * 0.05) * 4;
    at(c, x, y + b, s * (o.dir || 1), s, function () {
      var glow = c.createRadialGradient(30, -24, 2, 30, -24, 34);
      glow.addColorStop(0, 'rgba(255,240,130,.9)'); glow.addColorStop(1, 'rgba(255,240,130,0)');
      oval(c, 0, 0, 40, 40, 'rgba(160,225,255,.35)');
      c.beginPath(); c.moveTo(-18, 2); c.lineTo(-34, -11); c.lineTo(-30, 2); c.lineTo(-34, 15); c.closePath(); paint(c, '#1f8f86', 2.6);
      oval(c, 0, 2, 22, 19, '#2fb5a6', 2.8);
      c.save(); c.beginPath(); c.ellipse(0, 2, 20.5, 17.5, 0, 0, TAU); c.clip(); oval(c, 6, 17, 20, 11, '#a7ead9'); c.restore();
      oval(c, -7, 8, 6, 3.6, '#1f8f86', 2, 0.5 + Math.sin(t * 0.12) * 0.3);
      c.beginPath(); c.moveTo(2, 9); c.quadraticCurveTo(12, 15, 21, 6); paint(c, null, 2.4);
      c.beginPath(); c.moveTo(7, 11); c.lineTo(9, 7.5); c.lineTo(11, 11.5); c.moveTo(14, 11); c.lineTo(16, 7); c.lineTo(18, 9.4); paint(c, '#fff', 1.6);
      eye(c, 9, -4, 6, { lx: 0.5 });
      c.beginPath(); c.arc(9, -4, 8.6, 0, TAU); c.moveTo(0, -5); c.lineTo(-10, -8); paint(c, null, 2.2, '#7a4b21');
      tube(c, function (p) { p.moveTo(2, -16); p.quadraticCurveTo(12, -42, 28, -30); }, 2.6, '#2fb5a6', 1.8);
      oval(c, 30, -24, 34, 34, glow);
      oval(c, 30, -24, 6, 7, '#fff3a0', 2.4);
      oval(c, 0, 0, 40, 40, null, 0);
      c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke();
      oval(c, -20, -24, 8, 4, 'rgba(255,255,255,.85)', 0, -0.7);
    });
  };

  /* ---------- Graf Grummel ---------- Elefant mit Suppentopf-Helm und Strickschal
   * o: walk, phase, dreamy, angry, sneeze, trunkUp, happy, t */
  A.grummel = function (c, x, y, o) {
    var t = o.t || 0, s = o.scale || 1, H = '#8ea3c4', H2 = '#b9c8e0';
    at(c, x, y, s * (o.dir || 1), s, function () {
      var w = o.walk || 0, ph = o.phase || 0, bob = Math.sin(t * 0.06) * 1.5;
      tube(c, function (p) { p.moveTo(-46, -48); p.quadraticCurveTo(-62, -44, -60 + Math.sin(t * 0.1) * 4, -28); }, 4, H, 2.4);
      [[-28, Math.PI], [24, 0], [-38, 0], [12, Math.PI]].forEach(function (l, i) {
        var a = Math.sin(ph + l[1]) * 8 * w;
        box(c, l[0] + a - 9, -26, 20, 26, 7, i < 2 ? '#7289ad' : H, 3);
        c.beginPath(); c.arc(l[0] + a - 3, -3, 2.6, Math.PI, 0); c.arc(l[0] + a + 5, -3, 2.6, Math.PI, 0); paint(c, '#fff', 1.4);
      });
      oval(c, -8, -50 + bob * 0.5, 45, 33, H, 3.4);
      c.save(); c.translate(28, -74 + bob); if (o.dreamy) c.rotate(Math.sin(t * 0.06) * 0.1);
      var ear = Math.sin(t * 0.07) * 0.1 + (o.angry ? 0.2 : 0);
      // Rüssel
      tube(c, function (p) {
        p.moveTo(20, 6);
        if (o.trunkUp) p.bezierCurveTo(44, 12, 52, -14, 40 + (o.sneeze ? 8 : 0), -32);
        else p.bezierCurveTo(44, 14, 34, 40, 40 + Math.sin(t * 0.08) * 5, 50);
      }, 13, H, 3);
      c.beginPath(); c.moveTo(14, 16); c.quadraticCurveTo(26, 28, 31, 18); c.quadraticCurveTo(24, 18, 20, 9); c.closePath(); paint(c, '#fff8e6', 2.6);
      oval(c, 4, 0, 28, 26, H, 3.4);
      oval(c, -18, 2, 18, 25, H2, 3.2, ear); oval(c, -17, 3, 11, 17, '#e9b7c8', 0, ear);
      eye(c, 13, -5, 7, { closed: o.dreamy || o.happy, lx: 0.5, dizzy: o.dizzy });
      c.beginPath();
      if (o.angry) { c.moveTo(4, -18); c.lineTo(21, -11); } else if (!o.happy && !o.dreamy) { c.moveTo(5, -13); c.lineTo(20, -15); }
      paint(c, null, 3.4);
      oval(c, 6, 9, 5, 3, 'rgba(255,120,130,.5)');
      // Topf als Helm
      c.save(); c.translate(2, -22); c.rotate(-0.12);
      box(c, -19, -17, 38, 19, 5, '#c9ced8', 3); box(c, -22, -2, 44, 6, 3, '#e6e9ef', 2.6);
      box(c, 20, -13, 13, 5, 2.5, '#c9ced8', 2.4); oval(c, -8, -10, 5, 2.5, 'rgba(255,255,255,.8)', 0, -0.3);
      c.restore();
      c.restore();
      // Schal
      tube(c, function (p) { p.moveTo(2, -62); p.quadraticCurveTo(14, -40, 36, -46); }, 11, '#7c4dbd', 2.8);
      tube(c, function (p) { p.moveTo(14, -46); p.quadraticCurveTo(8, -32, 13, -20 + Math.sin(t * 0.08) * 3); }, 9, '#7c4dbd', 2.8);
      c.beginPath(); c.moveTo(8, -34); c.lineTo(16, -33); c.moveTo(9, -27); c.lineTo(17, -26); paint(c, null, 2.4, '#ffe14d');
    });
  };

  /* ---------- Gegenstände ---------- Mittelpunkt statt Füße */
  A.cherry = function (c, x, y, s) {
    at(c, x, y, s || 1, s || 1, function () {
      c.beginPath(); c.moveTo(-6, 4); c.quadraticCurveTo(-3, -8, 4, -13); c.moveTo(7, 5); c.quadraticCurveTo(7, -6, 4, -13); paint(c, null, 3, '#3f7d32');
      oval(c, 10, -12, 7, 3.6, '#5cb84a', 2.2, -0.3);
      oval(c, -7, 7, 7.5, 7.2, '#e8253f', 2.6); oval(c, 8, 8, 7.5, 7.2, '#e8253f', 2.6);
      oval(c, -9.5, 4.5, 2, 1.6, '#fff'); oval(c, 5.5, 5.5, 2, 1.6, '#fff');
    });
  };
  A.banana = function (c, x, y, s) {
    at(c, x, y, s || 1, s || 1, function () {
      c.beginPath(); c.moveTo(-11, -12); c.quadraticCurveTo(-13, 12, 13, 11); c.quadraticCurveTo(15, 7, 11, 5);
      c.quadraticCurveTo(-3, 5, -5, -13); c.closePath(); paint(c, '#ffe14d', 2.6);
      c.beginPath(); c.moveTo(-8, -7); c.quadraticCurveTo(-7, 7, 9, 8); paint(c, null, 1.8, '#d9a400');
      box(c, -12, -17, 8, 6, 2, '#8a5a2b', 2); oval(c, 13, 8.5, 2.4, 2.8, '#8a5a2b', 1.4);
    });
  };
  A.RB = ['#ff4d4d', '#ff9f2e', '#ffe14d', '#4fcf5f', '#3fa7f0', '#9a5be0'];
  A.rainbow = function (c, x, y, s) {
    at(c, x, y + 8, s || 1, s || 1, function () {
      c.lineCap = 'butt';
      c.beginPath(); c.arc(0, 0, 13, Math.PI, 0); c.lineWidth = 19; c.strokeStyle = INK; c.stroke();
      A.RB.forEach(function (col, i) { c.beginPath(); c.arc(0, 0, 19.5 - i * 2.5, Math.PI, 0); c.lineWidth = 2.7; c.strokeStyle = col; c.stroke(); });
      [-13, 13].forEach(function (k) { oval(c, k - 4, 1, 6, 5, '#fff', 2.2); oval(c, k + 4, 1, 6, 5, '#fff', 2.2); oval(c, k, -1.5, 6, 5.4, '#fff'); });
    });
  };
  var FRUITS = [
    function (c) { // Apfel
      oval(c, 0, 2, 11, 10.5, '#7ccf4a', 2.6); c.beginPath(); c.moveTo(0, -8); c.lineTo(2, -14); paint(c, null, 3, '#7a4b21');
      oval(c, 6, -12, 5, 2.6, '#3f9a3f', 1.8, -0.4); oval(c, -4, -2, 2.4, 3, 'rgba(255,255,255,.75)', 0, 0.5);
    },
    function (c) { // Erdbeere
      c.beginPath(); c.moveTo(0, 13); c.bezierCurveTo(-17, 2, -10, -9, 0, -7); c.bezierCurveTo(10, -9, 17, 2, 0, 13); c.closePath(); paint(c, '#ff5470', 2.6);
      [[-5, -1], [4, -2], [0, 4], [-3, 7], [6, 3]].forEach(function (p) { oval(c, p[0], p[1], 1, 1.5, '#ffe9a8'); });
      oval(c, -5, -8, 5, 2.4, '#4fb84a', 1.8, 0.4); oval(c, 5, -8, 5, 2.4, '#4fb84a', 1.8, -0.4);
    },
    function (c) { // Orange
      oval(c, 0, 1, 11, 11, '#ff9a2e', 2.6); oval(c, 4, -10, 5, 2.6, '#3f9a3f', 1.8, -0.4);
      oval(c, -4, -3, 2.6, 2, 'rgba(255,255,255,.7)'); oval(c, 3, 4, 0.9, 0.9, '#c96a0c'); oval(c, -2, 6, 0.9, 0.9, '#c96a0c');
    },
    function (c) { // Trauben
      [[-6, -4], [0, -5], [6, -4], [-3, 2], [3, 2], [0, 8]].forEach(function (p) { oval(c, p[0], p[1], 4.8, 4.8, '#8c5bd6', 2); oval(c, p[0] - 1.4, p[1] - 1.6, 1.1, 1.1, '#fff'); });
      oval(c, 4, -12, 5, 3, '#4fb84a', 1.8, -0.3);
    }
  ];
  A.fruit = function (c, x, y, kind, s) { at(c, x, y, s || 1, s || 1, function () { FRUITS[kind % FRUITS.length](c); }); };
  A.stone = function (c, x, y, r) { oval(c, x, y, r, r * 0.9, '#8b8f9c', 2.6); oval(c, x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.18, '#c3c7d2'); };
  A.barrel = function (c, x, y, rot) {
    at(c, x, y, 1, 1, function () {
      c.rotate(rot); oval(c, 0, 0, 19, 19, '#b57a43', 3); oval(c, 0, 0, 13, 13, '#d39a5f', 2);
      c.beginPath(); c.moveTo(-12, -4); c.lineTo(12, -4); c.moveTo(-12, 4); c.lineTo(12, 4); paint(c, null, 1.8);
    });
  };
  A.shot = function (c, x, y, t) {
    A.RB.forEach(function (col, i) { oval(c, x, y, 11 - i * 1.7, 11 - i * 1.7, col, i ? 0 : 2.2); });
    oval(c, x - 3, y - 4, 2.4, 1.8, '#fff');
    star(c, x + Math.cos(t * 0.4) * 13, y + Math.sin(t * 0.4) * 13, 4, '#fff');
  };
  function star(c, x, y, r, fill, lw) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath(); paint(c, fill, lw || 0);
  }
  A.star = star;
  A.heart = function (c, x, y, s, fill) {
    at(c, x, y, s, s, function () {
      c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-16, -2, -9, -13, 0, -5); c.bezierCurveTo(9, -13, 16, -2, 0, 9); c.closePath(); paint(c, fill || '#ff5470', 2.4);
    });
  };
  A.note = function (c, x, y, s, col) {
    at(c, x, y, s, s, function () { c.beginPath(); c.moveTo(4, 6); c.lineTo(4, -10); c.quadraticCurveTo(10, -8, 11, -2); paint(c, null, 3, col); oval(c, 0, 7, 5, 4, col, 0, -0.3); });
  };

  /* ---------- Laterne (Checkpoint) und Zielflagge ---------- */
  A.lamp = function (c, x, y, lit, t) {
    at(c, x, y, 1, 1, function () {
      if (lit) {
        var g = c.createRadialGradient(0, -62, 4, 0, -62, 52 + Math.sin(t * 0.1) * 4);
        g.addColorStop(0, 'rgba(255,236,120,.85)'); g.addColorStop(1, 'rgba(255,236,120,0)'); oval(c, 0, -62, 56, 56, g);
      }
      box(c, -4, -48, 8, 48, 3, '#6b7a99', 2.6); box(c, -12, -6, 24, 7, 3, '#6b7a99', 2.6);
      box(c, -11, -76, 22, 28, 6, lit ? '#fff0a0' : '#9fb0c9', 2.8); box(c, -14, -81, 28, 7, 3, '#6b7a99', 2.6);
      if (lit) star(c, 0, -62, 7, '#ffb52e', 1.8);
    });
  };
  A.flag = function (c, x, y, t, done) {
    at(c, x, y, 1, 1, function () {
      box(c, -4, -150, 8, 150, 3, '#e6e9ef', 2.8); oval(c, 0, -154, 8, 8, '#ffe14d', 2.8); box(c, -18, -8, 36, 9, 4, '#a9794a', 2.8);
      var w = Math.sin(t * 0.09) * 5;
      c.beginPath(); c.moveTo(4, -146); c.quadraticCurveTo(30, -154 + w, 64, -142 - w * 0.5);
      c.lineTo(60, -120 - w * 0.4); c.lineTo(64, -100 - w * 0.5); c.quadraticCurveTo(30, -108 + w, 4, -100); c.closePath(); paint(c, done ? '#5ccf6a' : '#ff5470', 3);
      A.cherry(c, 31, -126 + w * 0.2, 1);
    });
  };
})(window.Gerda);
