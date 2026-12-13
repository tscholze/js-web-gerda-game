/* Landschaften: blasse Parallax-Hintergründe und kontrastreiche Kacheln. */
(function (G) {
  'use strict';
  var A = G.art, VW = G.VW, VH = G.VH, T = G.T;
  var paint = A.paint, oval = A.oval, box = A.box, hash = G.hash;

  G.THEMES = {
    village: { sky: ['#8fd9ff', '#eafaff'], far: '#c4ecc9', near: '#a5dfac', top: '#63c94b', topD: '#3f9a3a', soil: '#c98a52', soilD: '#a96c3b', stone: '#d9b98c' },
    river:   { sky: ['#a6e4ff', '#f3fff4'], far: '#bfe9d6', near: '#9cdcbb', top: '#4fc27a', topD: '#2f8f5a', soil: '#b98558', soilD: '#966440', stone: '#b9c2ae' },
    desert:  { sky: ['#ffc56e', '#fff0cc'], far: '#ffdba6', near: '#f9cb8c', top: '#ffd766', topD: '#d99a2e', soil: '#e9a858', soilD: '#c8823a', stone: '#d98e5a' },
    storm:   { sky: ['#e0a25e', '#f6d9a4'], far: '#eabf85', near: '#dfae70', top: '#ffd05c', topD: '#c98726', soil: '#d9964a', soilD: '#b57331', stone: '#c27a4a' },
    moon:    { sky: ['#28306b', '#7d7fc4'], far: '#5d63a8', near: '#4c5194', top: '#c9d4ff', topD: '#8d9be0', soil: '#6f76b8', soilD: '#555b99', stone: '#8f96c9' },
    gorge:   { sky: ['#2c2350', '#7b5c9c'], far: '#5b4887', near: '#4a3a75', top: '#9fd0b4', topD: '#5f9a80', soil: '#75609c', soilD: '#5a4a80', stone: '#8d80b0' },
    castle:  { sky: ['#4b3f6e', '#7a6aa0'], far: '#6a5c92', near: '#5c4f83', top: '#d7c6ee', topD: '#9c86c4', soil: '#8573ad', soilD: '#6a5a90', stone: '#a08fc6' }
  };

  function hills(c, cam, speed, base, amp, len, col) {
    c.beginPath(); c.moveTo(0, VH);
    for (var x = 0; x <= VW + 20; x += 20) {
      var w = (x + cam * speed) / len;
      c.lineTo(x, base - Math.sin(w) * amp - Math.sin(w * 2.3 + 1) * amp * 0.35);
    }
    c.lineTo(VW, VH); c.closePath(); c.fillStyle = col; c.fill();
  }
  function peaks(c, cam, speed, base, hgt, step, col, snow) {
    var off = cam * speed, first = Math.floor(off / step) - 1;
    for (var i = first; i < first + VW / step + 3; i++) {
      var x = i * step - off, h = hgt * (0.65 + hash(i * 3.1) * 0.5), w = step * (0.75 + hash(i + 9) * 0.3);
      c.beginPath(); c.moveTo(x - w, VH); c.lineTo(x - w * 0.12, base - h); c.quadraticCurveTo(x, base - h - 12, x + w * 0.12, base - h); c.lineTo(x + w, VH); c.closePath();
      c.fillStyle = col; c.fill();
      if (snow) {
        c.beginPath(); c.moveTo(x - w * 0.12, base - h); c.quadraticCurveTo(x, base - h - 12, x + w * 0.12, base - h);
        c.lineTo(x + w * 0.24, base - h + 40); c.lineTo(x + w * 0.08, base - h + 28); c.lineTo(x - w * 0.04, base - h + 44); c.lineTo(x - w * 0.22, base - h + 34);
        c.closePath(); c.fillStyle = snow; c.fill();
      }
    }
  }
  function repeat(cam, speed, step, fn) {
    var off = cam * speed, first = Math.floor(off / step) - 1;
    for (var i = first; i < first + VW / step + 3; i++) fn(i * step - off + hash(i) * step * 0.4, i);
  }
  function clouds(c, cam, t, col, n) {
    repeat(cam + t * 0.6, 0.12, n || 300, function (x, i) {
      var y = 60 + hash(i * 7) * 110, s = 0.7 + hash(i * 5) * 0.6;
      oval(c, x, y, 46 * s, 17 * s, col); oval(c, x - 20 * s, y - 10 * s, 22 * s, 18 * s, col); oval(c, x + 12 * s, y - 15 * s, 26 * s, 22 * s, col);
    });
  }
  function bamboo(c, cam, speed, step, col, leaf, base) {
    repeat(cam, speed, step, function (x, i) {
      var h = 170 + hash(i * 2.7) * 130;
      for (var k = 0; k < 3; k++) {
        var px = x + k * 17, ph = h * (0.75 + hash(i + k) * 0.3);
        c.fillStyle = col; c.fillRect(px, base - ph, 8, ph + 60);
        for (var y = 0; y < ph; y += 38) { c.fillRect(px - 1.5, base - y - 3, 11, 4); if (hash(i * 5 + k + y) > 0.55) oval(c, px + 15, base - y - 10, 13, 4, leaf, 0, -0.4); }
      }
    });
  }
  /* Rundes Pandahaus mit Pilzdach */
  function hut(c, x, y, s, wall, roof, door) {
    A.at(c, x, y, s, s, function () {
      box(c, -42, -62, 84, 64, 18, wall);
      c.beginPath(); c.moveTo(-60, -52); c.quadraticCurveTo(-46, -112, 0, -116); c.quadraticCurveTo(46, -112, 60, -52); c.quadraticCurveTo(0, -38, -60, -52); c.closePath(); c.fillStyle = roof; c.fill();
      oval(c, -20, -96, 11, 11, roof); oval(c, 20, -96, 11, 11, roof);  // Pandaohren am Dach
      box(c, -13, -36, 26, 38, 13, door); oval(c, 28, -28, 8, 8, door);
    });
  }
  function cactus(c, x, y, s, col) {
    A.at(c, x, y, s, s, function () {
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = 20;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -90); c.moveTo(0, -35); c.lineTo(26, -35); c.lineTo(26, -62); c.moveTo(0, -48); c.lineTo(-24, -48); c.lineTo(-24, -72); c.stroke();
    });
  }
  function stars(c, t) {
    for (var i = 0; i < 46; i++) {
      c.globalAlpha = 0.45 + 0.45 * Math.sin(t * 0.03 + i * 2);
      oval(c, hash(i) * VW, hash(i + 80) * 300, 1.2 + hash(i + 3) * 1.4, 1.2 + hash(i + 3) * 1.4, '#fffbe0');
    }
    c.globalAlpha = 1;
  }
  function castleSil(c, x, y, s, col, win) {
    A.at(c, x, y, s, s, function () {
      c.fillStyle = col;
      [[-70, 110, 34], [-30, 150, 60], [36, 122, 34]].forEach(function (b) {
        c.fillRect(b[0], -b[1], b[2], b[1] + 30);
        c.beginPath(); c.moveTo(b[0] - 6, -b[1]); c.lineTo(b[0] + b[2] / 2, -b[1] - 46); c.lineTo(b[0] + b[2] + 6, -b[1]); c.closePath(); c.fill();
      });
      [[-58, -80], [-10, -110], [8, -70], [48, -90]].forEach(function (w) { box(c, w[0], w[1], 10, 17, 5, win); });
    });
  }

  G.drawBackground = function (c, theme, cam, t) {
    var th = G.THEMES[theme], g = c.createLinearGradient(0, 0, 0, VH);
    g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    c.fillStyle = g; c.fillRect(0, 0, VW, VH);

    if (theme === 'village' || theme === 'river') {
      oval(c, 790, 88, 62, 62, 'rgba(255,244,170,.5)'); oval(c, 790, 88, 42, 42, '#fff2a0');
      clouds(c, cam, t, 'rgba(255,255,255,.85)');
      hills(c, cam, 0.12, 330, 38, 170, th.far);
      if (theme === 'village') {
        repeat(cam, 0.24, 330, function (x, i) {
          hut(c, x, 372 + hash(i) * 14, 0.95 + hash(i + 4) * 0.35, ['#ffeccb', '#ffdfe0', '#e6f1ff'][Math.abs(i) % 3], ['#f2a9a0', '#a9c7ee', '#f4cf8e'][Math.abs(i) % 3], '#d5b08c');
        });
        hills(c, cam, 0.3, 392, 18, 120, th.near);
      } else {
        bamboo(c, cam, 0.22, 190, '#aadcb0', '#8fd0a0', 380);
        hills(c, cam, 0.3, 380, 22, 130, th.near);
      }
      bamboo(c, cam, 0.42, 420, '#8fd08f', '#74c27c', 430);
    } else if (theme === 'desert' || theme === 'storm') {
      oval(c, 220, 130, 78, 78, 'rgba(255,250,210,.45)'); oval(c, 220, 130, 52, 52, '#fff6c8');
      clouds(c, cam, t, 'rgba(255,250,235,.55)', 420);
      repeat(cam, 0.1, 360, function (x, i) { // Tafelberge
        var h = 90 + hash(i) * 70, w = 120 + hash(i + 2) * 70;
        c.beginPath(); c.moveTo(x, 400); c.lineTo(x + 22, 360 - h); c.lineTo(x + w - 22, 360 - h); c.lineTo(x + w, 400); c.closePath(); c.fillStyle = theme === 'storm' ? '#dba86c' : '#fbcf9a'; c.fill();
      });
      hills(c, cam, 0.18, 365, 30, 190, th.far);
      repeat(cam, 0.3, 300, function (x, i) { cactus(c, x, 420, 0.6 + hash(i) * 0.5, theme === 'storm' ? '#b9a56a' : '#b5cf8e'); });
      hills(c, cam, 0.34, 410, 22, 150, th.near);
    } else if (theme === 'castle') {
      for (var y = 0; y < VH; y += 44) for (var k = -1; k < 14; k++) {
        var bx = k * 78 + ((y / 44) % 2) * 39 - (cam * 0.4) % 78;
        box(c, bx + 2, y + 2, 74, 40, 7, hash(k + y * 3) > 0.5 ? '#6a5c92' : '#63558a');
      }
      repeat(cam, 0.4, 320, function (x) {
        box(c, x, 110, 84, 150, 42, '#2c2757'); oval(c, x + 52, 165, 14, 14, '#fff6c8');
        c.fillStyle = '#8a7bb3'; c.fillRect(x + 39, 112, 6, 148); c.fillRect(x, 186, 84, 6);
        c.beginPath(); c.moveTo(x + 150, 70); c.lineTo(x + 204, 70); c.lineTo(x + 204, 214); c.lineTo(x + 177, 190); c.lineTo(x + 150, 214); c.closePath(); c.fillStyle = '#9a4f86'; c.fill();
        A.cherry(c, x + 177, 130, 1.1);
      });
    } else {
      stars(c, t);
      var big = theme === 'moon' ? 96 : 54;
      oval(c, 730, 140, big + 22, big + 22, 'rgba(255,250,215,.18)'); oval(c, 730, 140, big, big, '#fff6cf');
      oval(c, 730 - big * 0.3, 140 - big * 0.2, big * 0.2, big * 0.2, '#f0e2ac'); oval(c, 730 + big * 0.3, 140 + big * 0.28, big * 0.28, big * 0.28, '#f0e2ac'); oval(c, 730 + big * 0.16, 140 - big * 0.5, big * 0.12, big * 0.12, '#f0e2ac');
      peaks(c, cam, 0.1, 330, 170, 230, th.far, 'rgba(235,235,255,.4)');
      if (theme === 'gorge') castleSil(c, 560 - cam * 0.06, 350, 0.9, '#43346b', '#ffe38a');
      peaks(c, cam, 0.25, 430, 150, 260, th.near, 'rgba(235,235,255,.22)');
      c.fillStyle = 'rgba(220,220,255,.10)';
      for (var m = 0; m < 3; m++) oval(c, ((m * 460 - cam * 0.35 + t * 0.25) % 1500 + 1500) % 1500 - 270, 400 + m * 22, 260, 22, 'rgba(225,225,255,.13)');
    }
  };

  /* Wehender Sand über dem Spielgeschehen */
  G.drawStorm = function (c, t) {
    c.lineCap = 'round';
    for (var i = 0; i < 34; i++) {
      var sp = 9 + hash(i) * 10, len = 40 + hash(i + 5) * 70;
      var x = VW + 120 - ((t * sp + hash(i + 9) * 1400) % (VW + 300)), y = hash(i + 20) * VH + Math.sin(t * 0.03 + i) * 12;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y - 5); c.lineWidth = 2 + hash(i + 2) * 3; c.strokeStyle = 'rgba(255,236,190,.5)'; c.stroke();
    }
  };

  /* ---------- Kacheln ---------- */
  G.isSolid = function (ch) { return ch === '#' || ch === 'X'; };

  G.drawTiles = function (c, lv, theme, cam, t) {
    var th = G.THEMES[theme], x0 = Math.max(0, Math.floor(cam / T) - 1), x1 = Math.min(lv.w - 1, Math.ceil((cam + VW) / T) + 1);
    var x, y, ch, px, py;
    function solid(a, b) { return a < 0 || a >= lv.w || b >= G.ROWS ? true : b < 0 ? false : G.isSolid(lv.at(a, b)); }

    // Ranken liegen hinter allem
    for (x = x0; x <= x1; x++) for (y = 0; y < G.ROWS; y++) if (lv.at(x, y) === 'V') {
      px = x * T + 20; py = y * T;
      var sw = Math.sin(t * 0.03 + y * 0.6) * 2;
      c.beginPath(); c.moveTo(px + sw, py); c.lineTo(px + Math.sin(t * 0.03 + (y + 1) * 0.6) * 2, py + T); c.lineCap = 'butt'; c.lineWidth = 9; c.strokeStyle = A.INK; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#4fae4a'; c.stroke();
      oval(c, px + 10 + sw, py + 10, 9, 5, '#6fd05c', 2.2, -0.5); oval(c, px - 10 + sw, py + 29, 9, 5, '#6fd05c', 2.2, 0.5);
    }

    for (x = x0; x <= x1; x++) for (y = 0; y < G.ROWS; y++) {
      ch = lv.at(x, y); px = x * T; py = y * T;
      if (G.isSolid(ch)) {
        c.fillStyle = ch === 'X' ? th.stone : th.soil; c.fillRect(px - 0.5, py - 0.5, T + 1, T + 1);
        var r = hash(x * 13 + y * 57);
        if (ch === 'X') {
          c.beginPath(); c.moveTo(px + 6, py + 13 + r * 12); c.lineTo(px + 20, py + 13 + r * 12); c.moveTo(px + 24, py + 30); c.lineTo(px + 34, py + 30);
          c.lineWidth = 3; c.lineCap = 'round'; c.strokeStyle = 'rgba(60,36,48,.22)'; c.stroke();
        } else if (r > 0.62) oval(c, px + 8 + r * 22, py + 12 + hash(x + y * 9) * 18, 6, 4, th.soilD);
      }
    }
    // Konturen und Grasnarbe
    c.lineCap = 'round';
    for (x = x0; x <= x1; x++) for (y = 0; y < G.ROWS; y++) {
      ch = lv.at(x, y); px = x * T; py = y * T;
      if (G.isSolid(ch)) {
        c.strokeStyle = A.INK; c.lineWidth = 3.5; c.beginPath();
        if (!solid(x - 1, y)) { c.moveTo(px, py); c.lineTo(px, py + T); }
        if (!solid(x + 1, y)) { c.moveTo(px + T, py); c.lineTo(px + T, py + T); }
        if (!solid(x, y + 1)) { c.moveTo(px, py + T); c.lineTo(px + T, py + T); }
        c.stroke();
        if (!solid(x, y - 1)) {
          var wet = lv.at(x, y - 1) === '~';                          // unter Wasser liegt Sand statt Gras
          var l = solid(x - 1, y) && !solid(x - 1, y - 1) ? 0 : 4, rr = solid(x + 1, y) && !solid(x + 1, y - 1) ? 0 : 4;
          c.beginPath(); c.moveTo(px - l, py + 1);
          c.lineTo(px + T + rr, py + 1); c.lineTo(px + T + rr, py + 9);
          c.quadraticCurveTo(px + 33, py + 18, px + 26, py + 10); c.quadraticCurveTo(px + 19, py + 19, px + 13, py + 10); c.quadraticCurveTo(px + 6, py + 17, px - l, py + 9); c.closePath();
          c.fillStyle = wet ? '#ecd29a' : th.top; c.fill();
          c.beginPath(); c.moveTo(px + T + rr, py + 9); c.quadraticCurveTo(px + 33, py + 18, px + 26, py + 10); c.quadraticCurveTo(px + 19, py + 19, px + 13, py + 10); c.quadraticCurveTo(px + 6, py + 17, px - l, py + 9);
          c.lineWidth = 2.5; c.strokeStyle = wet ? '#b98d55' : th.topD; c.stroke();
          c.beginPath(); c.moveTo(px - l, py); c.lineTo(px + T + rr, py); c.lineWidth = 3.5; c.strokeStyle = A.INK; c.stroke();
        }
      } else if (ch === '=') {
        var a = lv.at(x - 1, y) === '=' || solid(x - 1, y), b = lv.at(x + 1, y) === '=' || solid(x + 1, y);
        c.fillStyle = th.soil; c.fillRect(px, py + 5, T, 11); c.fillStyle = th.top; c.fillRect(px, py, T, 8);
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + T, py); c.moveTo(px, py + 17); c.lineTo(px + T, py + 17);
        if (!a) { c.moveTo(px, py); c.lineTo(px, py + 17); } if (!b) { c.moveTo(px + T, py); c.lineTo(px + T, py + 17); }
        c.lineWidth = 3.5; c.strokeStyle = A.INK; c.stroke();
      } else if (ch === '^') {
        for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(px + 1 + i * 13, py + T); c.lineTo(px + 7 + i * 13, py + 14 + (i % 2) * 5); c.lineTo(px + 13 + i * 13, py + T); c.closePath(); paint(c, '#c05a8a', 2.6); }
      } else if (ch === 'O') {
        var sq = lv.bounce && lv.bounce.x === x && lv.bounce.y === y ? Math.max(0, 1 - (t - lv.bounce.t) / 14) : 0;
        box(c, px + 13, py + 22, 14, 19, 5, '#fff0d8', 2.8);
        c.beginPath(); c.moveTo(px + 1, py + 26 + sq * 5); c.quadraticCurveTo(px + 4, py + 5 + sq * 14, px + 20, py + 5 + sq * 14); c.quadraticCurveTo(px + 36, py + 5 + sq * 14, px + 39, py + 26 + sq * 5); c.quadraticCurveTo(px + 20, py + 33, px + 1, py + 26 + sq * 5); c.closePath(); paint(c, '#ff6f8e', 3);
        oval(c, px + 13, py + 16 + sq * 8, 4, 3.4, '#fff'); oval(c, px + 27, py + 18 + sq * 8, 3.4, 3, '#fff'); oval(c, px + 20, py + 25 + sq * 5, 2.6, 2.2, '#fff');
      }
    }
  };

  /* Wasser im Level. waterBack zeichnet Becken und Grund hinter den Figuren, drawWater die
   * durchscheinende Fläche davor. Seerosen gibt es hier bewusst nicht: Sie sähen wie Plattformen aus. */
  G.WATER_TOP = 8;
  function waveAt(y, x, t) { return y + Math.sin(x * 0.035 + t * 0.05) * 2.2 + Math.sin(x * 0.013 - t * 0.03) * 1.8; }
  /* Becken eines Levels: x0..x1 in Kacheln, floor[i] = Bodenreihe je Spalte */
  function poolsOf(lv) {
    if (lv.pools) return lv.pools;
    lv.pools = [];
    for (var y = 0; y < G.ROWS; y++) for (var x = 0; x < lv.w; x++) {
      if (lv.at(x, y) !== '~' || lv.at(x, y - 1) === '~') continue;
      var p = { x0: x, top: y, floor: [], deep: y };
      for (; lv.at(x, y) === '~'; x++) { var f = y; while (lv.at(x, f) === '~') f++; p.floor.push(f); p.deep = Math.max(p.deep, f); }
      p.x1 = x; lv.pools.push(p);
    }
    return lv.pools;
  }
  function eachPool(c, lv, cam, fn) { // nur sichtbare Becken, auf ihre Form beschnitten
    poolsOf(lv).forEach(function (p) {
      if (p.x1 * T < cam - 80 || p.x0 * T > cam + VW + 80) return;
      var P = { l: p.x0 * T, r: p.x1 * T, w: (p.x1 - p.x0) * T, s: p.top * T + G.WATER_TOP, b: p.deep * T, floor: p.floor, x0: p.x0, seed: p.x0 * 7 };
      c.save(); c.beginPath(); c.moveTo(P.l, p.top * T);
      p.floor.forEach(function (f, i) { c.lineTo(P.l + i * T, f * T); c.lineTo(P.l + (i + 1) * T, f * T); });
      c.lineTo(P.r, p.top * T); c.closePath(); c.clip();
      fn(P); c.restore();
    });
  }
  function fillPool(c, P, t, top, mid, low) {
    var g = c.createLinearGradient(0, P.s, 0, P.b);
    g.addColorStop(0, top); g.addColorStop(0.5, mid); g.addColorStop(1, low);
    c.beginPath(); c.moveTo(P.l, waveAt(P.s, P.l, t));
    for (var x = P.l; x <= P.r; x += 10) c.lineTo(x, waveAt(P.s, x, t));
    c.lineTo(P.r, P.b); c.lineTo(P.l, P.b); c.closePath(); c.fillStyle = g; c.fill();
  }
  G.waterBack = function (c, lv, cam, t) {
    eachPool(c, lv, cam, function (P) {
      var i, x, n = P.floor.length;
      fillPool(c, P, t, '#a6eaf3', '#66c3e8', '#3c8fcd');
      c.fillStyle = 'rgba(255,255,255,.2)';                          // Sonnenstrahlen
      for (i = 0; i * 96 < P.w; i++) {
        x = P.l + 46 + i * 96 + Math.sin(t * 0.012 + i) * 12;
        c.beginPath(); c.moveTo(x, P.s); c.lineTo(x + 24 + i % 2 * 12, P.s); c.lineTo(x - 14, P.b); c.lineTo(x - 48, P.b); c.closePath(); c.fill();
      }
      c.globalAlpha = 0.4;                                            // blasse Fische weit hinten, keine Gegner
      for (i = 0; i < 2; i++) {
        var len = P.w + 120, q = (t * (0.5 + i * 0.2) + P.seed * 31 + i * 260) % (len * 2), right = q < len;
        fish(c, right ? P.l - 60 + q : P.r + 60 - (q - len), G.lerp(P.s, P.b, 0.42 + i * 0.24) + Math.sin(t * 0.04 + i * 2) * 4, right ? 1 : -1, t, i ? '#ffd98a' : '#ffb27a', 0.7);
      }
      c.globalAlpha = 1;
      for (i = 0; i < n; i++) {                                       // Sand, Kiesel und Pflanzen auf dem Grund
        var fx = P.l + i * T, fy = P.floor[i] * T, h = hash(P.seed + i * 3), flat = P.floor[i] * T === P.b;
        c.beginPath(); c.moveTo(fx - 1, fy); c.lineTo(fx - 1, fy - 5); c.quadraticCurveTo(fx + 10, fy - 9 - h * 3, fx + 20, fy - 5); c.quadraticCurveTo(fx + 30, fy - 2, fx + T + 1, fy - 5); c.lineTo(fx + T + 1, fy); c.closePath(); c.fillStyle = '#ecd29a'; c.fill();
        if (h > 0.66) {
          blade(c, fx + 12, fy, 22 + h * 14, Math.sin(t * 0.04 + fx) * 7, '#3f9f74'); blade(c, fx + 21, fy, 14 + h * 12, Math.sin(t * 0.04 + fx + 1) * 6, '#56b585');
        } else if (h < 0.3 && flat) { pebble(c, fx + 14, fy - 4, 7 + h * 14, '#a9b4c4'); pebble(c, fx + 29, fy - 3, 6, '#c9bfae'); }
      }
    });
    // Schilf am Ufer, hinter Gerda
    poolsOf(lv).forEach(function (p) {
      if (p.x1 * T < cam - 80 || p.x0 * T > cam + VW + 80) return;
      [[p.x0 * T - 13, -1], [p.x1 * T + 13, 1]].forEach(function (b) {
        var x = b[0], y = p.top * T + 2, d = b[1];
        reed(c, x + d * 12, y, 58, t, d * 4); reed(c, x, y, 78, t, -d * 2); blade(c, x + d * 6, y, 30, d * 9, '#5fb64f'); blade(c, x - d * 3, y, 22, -d * 6, '#74c85c');
      });
    });
  };
  /* p = Gerda; schaut sie aus dem Wasser, ziehen Ringe um ihren Hals */
  G.drawWater = function (c, lv, cam, t, p) {
    eachPool(c, lv, cam, function (P) {
      var i, x, y, q, l;
      fillPool(c, P, t, 'rgba(120,220,240,.3)', 'rgba(60,160,220,.38)', 'rgba(28,104,186,.46)');
      c.lineCap = 'round';
      for (i = 0; i * 44 < P.w; i++) { // Lichtreflexe
        x = P.l + (hash(i + P.seed) * P.w + t * (0.3 + hash(i + 7) * 0.4)) % P.w; y = P.s + 14 + hash(i + 3) * (P.b - P.s - 30); l = 7 + hash(i + 5) * 12;
        c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 4, x + l, y); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,' + (0.2 + 0.16 * Math.sin(t * 0.05 + i)) + ')'; c.stroke();
      }
      for (i = 0; i * 90 < P.w; i++) { // Luftblasen
        q = (hash(i + 60 + P.seed) + t * 0.004 * (0.6 + hash(i))) % 1; x = P.l + 30 + hash(i + 12 + P.seed) * (P.w - 60) + Math.sin(t * 0.06 + i) * 3;
        c.beginPath(); c.arc(x, G.lerp(P.b - 10, P.s + 8, q), 2 + hash(i + 2) * 2, 0, Math.PI * 2); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
      }
      [[7, 7, 'rgba(255,255,255,.28)'], [0, 4.5, '#f4feff']].forEach(function (k) { // Schaumkante
        c.beginPath(); for (x = P.l - 10; x <= P.r + 10; x += 10) c.lineTo(x, waveAt(P.s, x, t) + k[0]); c.lineWidth = k[1]; c.strokeStyle = k[2]; c.stroke();
      });
      if (p && p.inWater && !p.headUnder && p.x > P.l && p.x < P.r) {
        x = p.x + p.dir * 13; y = waveAt(P.s, x, t) + 2;
        for (i = 0; i < 3; i++) {
          q = (t * 0.012 + i / 3) % 1;
          c.beginPath(); c.ellipse(x, y, 12 + q * 34, 2.4 + q * 5, 0, 0.05 * Math.PI, 0.95 * Math.PI); c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,255,255,' + (1 - q) * 0.9 + ')'; c.stroke();
        }
      }
    });
  };

  /* Natürliche Levelgrenzen: große Bäume bzw. Felsen am Anfang und Ende */
  G.drawBorders = function (c, lv, theme) {
    var rocky = theme === 'moon' || theme === 'gorge' || theme === 'desert' || theme === 'storm', th = G.THEMES[theme];
    if (theme === 'castle') return;
    [[0, 1], [lv.w * T, -1]].forEach(function (b) {
      A.at(c, b[0], lv.groundAt(b[1] > 0 ? 0 : lv.w - 1) * T, b[1], 1, function () {
        if (rocky) {
          c.beginPath(); c.moveTo(-40, 4); c.lineTo(-40, -460); c.lineTo(-14, -440); c.lineTo(-4, -300); c.lineTo(12, -180); c.lineTo(4, -90); c.lineTo(24, 4); c.closePath(); paint(c, th.stone, 3.5);
          c.beginPath(); c.moveTo(-18, -330); c.lineTo(-8, -260); c.moveTo(-14, -130); c.lineTo(-4, -70); paint(c, null, 3, 'rgba(60,36,48,.35)');
        } else {
          box(c, -34, -330, 44, 340, 10, '#a9744a', 3.5);
          oval(c, -20, -380, 76, 64, '#4fae55', 3.5); oval(c, 22, -330, 46, 40, '#5fc061', 3.5); oval(c, -26, -320, 52, 40, '#5fc061', 3.5);
        }
      });
    });
  };

  /* Fluss im Querschnitt für die Comic-Szene. Erst riverBack (Ufer, Grund), dann die Figuren,
   * dann riverFront (Wasser davor). neckX = Stelle, an der jemand aus dem Wasser schaut. */
  var R = G.RIVER = { left: 112, right: 548, bank: 408, surface: 424, bed: 500 };
  function riverEdge(c) { // Uferlinie von links nach rechts
    c.lineTo(R.left - 10, R.bank);
    c.bezierCurveTo(R.left + 22, R.bank + 2, R.left + 14, R.bed - 34, R.left + 58, R.bed - 8);
    c.bezierCurveTo(R.left + 140, R.bed + 10, R.right - 150, R.bed - 8, R.right - 60, R.bed - 6);
    c.bezierCurveTo(R.right - 12, R.bed - 34, R.right - 24, R.bank + 2, R.right + 10, R.bank);
  }
  function surfaceAt(x, t) { return R.surface + Math.sin(x * 0.035 + t * 0.05) * 2.6 + Math.sin(x * 0.013 - t * 0.03) * 2; }
  function waterBody(c, t) { // Wasserfläche: gewellte Oberkante, unten das Flussbett
    c.beginPath(); c.moveTo(R.left - 20, surfaceAt(R.left - 20, t));
    for (var x = R.left - 20; x <= R.right + 20; x += 10) c.lineTo(x, surfaceAt(x, t));
    c.lineTo(R.right + 20, R.bed + 30); c.lineTo(R.left - 20, R.bed + 30); c.closePath();
  }
  function channel(c) { c.beginPath(); c.moveTo(R.left - 10, R.bank); riverEdge(c); c.closePath(); }
  function reed(c, x, y, h, t, lean) { // Rohrkolben
    var s = Math.sin(t * 0.03 + x) * 3 + lean;
    A.tube(c, function (p) { p.moveTo(x, y); p.quadraticCurveTo(x, y - h * 0.5, x + s, y - h); }, 3, '#5fae4c', 1.8);
    A.tube(c, function (p) { p.moveTo(x + s * 0.94, y - h + 4); p.lineTo(x + s * 1.1, y - h - 15); }, 7, '#9a5b34', 2.2);
  }
  function blade(c, x, y, h, lean, col) {
    c.beginPath(); c.moveTo(x - 4, y); c.quadraticCurveTo(x - 2 + lean * 0.3, y - h * 0.6, x + lean, y - h); c.quadraticCurveTo(x + 5 + lean * 0.3, y - h * 0.5, x + 5, y); c.closePath(); paint(c, col, 2.2);
  }
  function lily(c, x, t, s, flower) {
    var y = surfaceAt(x, t) + 1;
    A.at(c, x, y, s, s, function () {
      c.rotate(Math.sin(t * 0.04 + x) * 0.05);
      c.beginPath(); c.moveTo(4, -1); c.ellipse(0, 0, 25, 7, 0, -0.15, Math.PI * 1.82); c.closePath(); paint(c, '#57bb5b', 2.8);
      c.beginPath(); c.moveTo(2, 0); c.lineTo(-17, 1); c.moveTo(2, 0); c.lineTo(-8, -4); c.moveTo(2, 0); c.lineTo(-4, 5); paint(c, null, 1.6, '#3b8f47');
      if (!flower) return;
      [-0.95, 0.95, -0.5, 0.5, 0].forEach(function (a) { A.at(c, -3, -3, 1, 1, function () { c.rotate(a); oval(c, 0, -9, 4.2, 9, a ? '#ffb3d1' : '#ffd6e6', 2); }); });
      oval(c, -3, -5, 3.4, 2.6, '#ffe14d', 1.6);
    });
  }
  function fish(c, x, y, dir, t, col, s) {
    A.at(c, x, y, dir * s, s, function () {
      var w = Math.sin(t * 0.25 + y) * 4;
      c.beginPath(); c.moveTo(-9, 0); c.lineTo(-19, -7 + w); c.lineTo(-16, 0 + w * 0.5); c.lineTo(-19, 7 + w); c.closePath(); paint(c, col, 2.4);
      oval(c, 0, 0, 13, 8, col, 2.6); oval(c, 1, 4, 8, 3, 'rgba(255,255,255,.45)');
      c.beginPath(); c.moveTo(-3, -7); c.quadraticCurveTo(0, -13, 6, -7); paint(c, col, 2.2);
      A.eye(c, 7, -1.5, 3, { lw: 1.4, lx: 0.3 });
    });
  }
  function pebble(c, x, y, r, col) { oval(c, x, y, r, r * 0.68, col, 2.6); oval(c, x - r * 0.3, y - r * 0.26, r * 0.32, r * 0.14, 'rgba(255,255,255,.55)', 0, -0.2); }

  G.riverBack = function (c, th, t) {
    var g, i;
    // Wasser im Hintergrund, nach unten tiefer
    c.save(); channel(c); c.clip();
    waterBody(c, t); g = c.createLinearGradient(0, R.surface, 0, R.bed);
    g.addColorStop(0, '#9be6f2'); g.addColorStop(0.45, '#5cbfe6'); g.addColorStop(1, '#3a8fce'); c.fillStyle = g; c.fill();
    c.globalAlpha = 0.22;                                    // Sonnenstrahlen
    for (i = 0; i < 5; i++) {
      var sx = R.left + 50 + i * 88 + Math.sin(t * 0.012 + i) * 12;
      c.beginPath(); c.moveTo(sx, R.surface); c.lineTo(sx + 26 + i % 2 * 12, R.surface); c.lineTo(sx - 10, R.bed + 10); c.lineTo(sx - 46, R.bed + 10); c.closePath(); c.fillStyle = '#fff'; c.fill();
    }
    c.restore();

    // Erdreich mit ausgespartem Flussbett
    c.beginPath(); c.moveTo(-10, VH + 10); c.lineTo(-10, R.bank); riverEdge(c); c.lineTo(VW + 10, R.bank); c.lineTo(VW + 10, VH + 10); c.closePath();
    c.fillStyle = th.soil; c.fill();
    c.save(); c.clip();
    c.beginPath(); c.moveTo(R.left - 10, R.bank); riverEdge(c); c.lineWidth = 26; c.strokeStyle = '#e8cd92'; c.stroke();   // Sandsaum
    for (i = 0; i < 30; i++) { var bx = hash(i + 11) * VW, by = R.bank + 30 + hash(i + 31) * 80; if (bx < R.left - 24 || bx > R.right + 24) oval(c, bx, by, 6, 4, th.soilD); }
    c.restore();
    c.beginPath(); c.moveTo(-10, R.bank); riverEdge(c); c.lineTo(VW + 10, R.bank); c.lineWidth = 4; c.strokeStyle = A.INK; c.lineJoin = 'round'; c.stroke();

    // Grasnarbe, die über die Uferkante hängt
    [[-10, R.left + 6], [R.right - 6, VW + 10]].forEach(function (b) {
      c.beginPath(); c.moveTo(b[0], R.bank - 1); c.lineTo(b[1], R.bank - 1); c.lineTo(b[1], R.bank + 9);
      for (var x = b[1]; x > b[0]; x -= 16) c.quadraticCurveTo(x - 8, R.bank + 21 + hash(Math.round(x)) * 5, Math.max(b[0], x - 16), R.bank + 10);
      c.closePath(); paint(c, th.top, 3.4);
    });

    // Auf dem Grund: Kiesel und Wasserpflanzen
    [[196, 8, '#a9b4c4'], [214, 12, '#c9bfae'], [268, 7, '#b7a4bf'], [404, 9, '#c9bfae'], [424, 14, '#a9b4c4'], [448, 7, '#e0c9a6']].forEach(function (p) { pebble(c, p[0], R.bed - 1 - p[1] * 0.3, p[1], p[2]); });
    [[180, 34], [190, 24], [462, 40], [473, 28], [452, 22]].forEach(function (p) { blade(c, p[0], R.bed - 4, p[1], Math.sin(t * 0.04 + p[0]) * 9, '#3f9f74'); });
  };

  G.riverFront = function (c, t, neckX) {
    var g, i, x;
    c.save(); channel(c); c.clip();
    // Wasser vor den Figuren
    waterBody(c, t); g = c.createLinearGradient(0, R.surface, 0, R.bed);
    g.addColorStop(0, 'rgba(120,220,240,.34)'); g.addColorStop(1, 'rgba(28,104,186,.5)'); c.fillStyle = g; c.fill();
    // ein kleiner Schwarm zieht durchs Bild
    [[0, 462, '#ff9f4a', 1], [60, 476, '#ffd04a', 0.8]].forEach(function (f) {
      var q = (t * 0.7 + f[0]) % 1040, right = q < 520; fish(c, right ? R.left - 40 + q : R.right + 40 - (q - 520), f[1] + Math.sin(t * 0.04 + f[0]) * 5, right ? 1 : -1, t, f[2], f[3]);
    });
    c.lineCap = 'round';
    for (i = 0; i < 13; i++) { // Lichtreflexe treiben mit der Strömung
      x = R.left + (hash(i) * 480 + t * (0.35 + hash(i + 7) * 0.4)) % 480 - 20; var y = R.surface + 14 + hash(i + 3) * 52, l = 8 + hash(i + 5) * 14;
      c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 4, x + l, y); c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,255,255,' + (0.2 + 0.18 * Math.sin(t * 0.05 + i)) + ')'; c.stroke();
    }
    for (i = 0; i < 7; i++) { // Luftblasen
      var b = (hash(i + 60) + t * 0.004 * (0.6 + hash(i))) % 1; x = [186, 192, 300, 372, 440, 458, 466][i] + Math.sin(t * 0.06 + i) * 3;
      c.beginPath(); c.arc(x, G.lerp(R.bed - 8, R.surface + 8, b), 2 + hash(i + 2) * 2.4, 0, Math.PI * 2); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
    }
    // helle Wasserkante mit Schaum
    c.beginPath(); for (x = R.left - 20; x <= R.right + 20; x += 10) c.lineTo(x, surfaceAt(x, t) + 7); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke();
    c.beginPath(); for (x = R.left - 20; x <= R.right + 20; x += 10) c.lineTo(x, surfaceAt(x, t)); c.lineWidth = 4.5; c.strokeStyle = '#f4feff'; c.stroke();
    c.restore();

    if (neckX) { // Ringe um den Hals
      var ny = surfaceAt(neckX, t) + 2;
      for (i = 0; i < 3; i++) {
        var q = (t * 0.008 + i / 3) % 1;
        c.beginPath(); c.ellipse(neckX, ny, 18 + q * 44, 3 + q * 6, 0, 0.05 * Math.PI, 0.95 * Math.PI); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,' + (1 - q) * 0.95 + ')'; c.stroke();
      }
    }
    lily(c, 186, t, 1, true); lily(c, 238, t, 0.72, false); lily(c, 462, t, 0.9, false);

    // Uferpflanzen rahmen den Fluss ein
    blade(c, 66, R.bank + 4, 30, -10, '#74c85c'); reed(c, 78, R.bank + 6, 74, t, -5); reed(c, 94, R.bank + 7, 98, t, 3); blade(c, 88, R.bank + 8, 38, 9, '#5fb64f'); blade(c, 104, R.bank + 8, 26, 12, '#74c85c');
    pebble(c, 52, R.bank + 2, 13, '#b4bccb'); pebble(c, 570, R.bank + 3, 15, '#b4bccb'); pebble(c, 589, R.bank + 5, 9, '#cfc4b2');
    blade(c, 553, R.bank + 6, 30, -11, '#74c85c'); reed(c, 562, R.bank + 2, 66, t, -4);
  };

  /* Weltkarte: Bambusland unten links, Wüste Mitte, Nebelberge oben rechts */
  G.drawMapLand = function (c, t) {
    c.fillStyle = '#5fb8e8'; c.fillRect(0, 0, VW, VH);
    c.lineCap = 'round';
    for (var i = 0; i < 26; i++) {
      var wx = hash(i) * VW, wy = hash(i + 40) * VH, k = Math.sin(t * 0.03 + i) * 4;
      c.beginPath(); c.moveTo(wx - 12 + k, wy); c.quadraticCurveTo(wx + k, wy - 6, wx + 12 + k, wy); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke();
    }
    function land(pts, fill) {
      c.beginPath();
      for (var j = 0; j < pts.length; j++) {
        var p = pts[j], n = pts[(j + 1) % pts.length], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2;
        if (!j) { var l = pts[pts.length - 1]; c.moveTo((l[0] + p[0]) / 2, (l[1] + p[1]) / 2); }
        c.quadraticCurveTo(p[0], p[1], mx, my);
      }
      c.closePath(); paint(c, fill, 4);
    }
    land([[40, 300], [130, 220], [300, 240], [400, 320], [400, 470], [250, 500], [70, 480]], '#8fdc7c');
    land([[350, 250], [480, 190], [640, 260], [660, 400], [540, 470], [390, 440]], '#ffd98a');
    land([[560, 90], [720, 60], [900, 90], [930, 260], [840, 360], [690, 330], [590, 240]], '#a9a5d8');
    for (i = 0; i < 9; i++) { var tx = 80 + hash(i + 3) * 260, ty = 268 + (i / 9) * 210; box(c, tx - 2, ty - 20, 5, 22, 2, '#58a84e', 1.8); oval(c, tx + 8, ty - 18, 8, 3.4, '#74c85c', 1.6, -0.4); oval(c, tx - 7, ty - 12, 8, 3.4, '#74c85c', 1.6, 0.4); }
    hut(c, 112, 322, 0.42, '#fff1d6', '#ef7f73', '#a9744a'); hut(c, 152, 306, 0.34, '#ffe3e6', '#6fa8e6', '#a9744a');
    cactus(c, 600, 300, 0.3, '#5fa655'); cactus(c, 420, 412, 0.26, '#5fa655'); cactus(c, 560, 440, 0.3, '#5fa655');
    [[640, 150], [690, 130], [880, 200], [860, 300], [720, 290]].forEach(function (m) {
      c.beginPath(); c.moveTo(m[0] - 30, m[1] + 26); c.lineTo(m[0], m[1] - 26); c.lineTo(m[0] + 30, m[1] + 26); c.closePath(); paint(c, '#7d79b5', 2.8);
      c.beginPath(); c.moveTo(m[0] - 10, m[1] - 9); c.lineTo(m[0], m[1] - 26); c.lineTo(m[0] + 10, m[1] - 9); c.lineTo(m[0] + 2, m[1] - 13); c.closePath(); paint(c, '#fff', 2);
    });
    castleSil(c, 858, 128, 0.36, '#564a86', '#ffe38a');
  };
})(window.Gerda);
