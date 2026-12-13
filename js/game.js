/* Hauptprogramm: Spielbildschirm, Ergebnis, Pause und die Schleife mit festem Zeitschritt. */
(function (G) {
  'use strict';
  var A = G.art, S = G.screens, VW = G.VW, VH = G.VH, DARK = '#3a2430';
  var canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  var screen = null;

  G.go = function (s) { screen = G.screen = s; G.input.endStep(); };

  function readInput() {
    var i = G.input;
    return {
      left: i.held('left'), right: i.held('right'), up: i.held('up'), down: i.held('down'), jump: i.held('jump'),
      run: i.held('run') !== G.opts.autorun,          // "Immer rennen" dreht die Taste um
      jumpHit: i.hit('jump'), upHit: i.hit('up'), shootHit: i.hit('shoot')
    };
  }

  G.startStage = function (index) {
    var stage = G.STAGES[index];
    G.audio.music(stage.song);
    G.go(playScreen(index));
  };

  function playScreen(index) {
    var pause = null, end = null, t = 0, intro = 110, stage = G.STAGES[index];
    var W = G.createWorld(index, { win: onWin, over: onOver });

    function onWin() {
      var first = !G.save.cleared[stage.id];
      G.save.cleared[stage.id] = true;
      if (first && index + 1 < G.STAGES.length && !G.lockReason(index + 1)) G.save.node = index + 1;
      G.store();
      G.audio.speak('');
      end = { kind: 'win', t: 0, first: first, text: G.pick(G.MSG.win) };
    }
    function onOver() {
      G.save.lives = 5; G.store();
      G.audio.speak('');
      end = { kind: 'over', t: 0, text: G.pick(G.MSG.over) };
      end.menu = S.menu([{ label: 'Noch einmal', act: function () { G.startStage(index); } }, { label: 'Zur Karte', act: toMap }], VW / 2, 330, 300);
    }
    function toMap() { G.store(); G.audio.speak(''); G.go(S.map()); }
    function openPause() {
      G.audio.play('move');
      pause = S.menu([
        { label: 'Weiter', act: function () { pause = null; } },
        { label: 'Neu starten', act: function () { G.startStage(index); } },
        { label: 'Zur Karte', act: toMap }
      ], VW / 2, 236, 300);
    }

    return {
      name: 'play', world: W,
      blur: function () { if (!pause && !end) openPause(); },
      step: function () {
        t++;
        if (pause) { if (G.input.hit('pause')) pause = null; else pause.step(); return; }
        if (end) {
          end.t++; W.step({});
          if (end.kind === 'over') { if (end.t > 30) end.menu.step(); return; }
          if (end.t > 60 && (G.input.hit('ok') || G.input.hit('jump'))) {
            var id = 'after-' + stage.id;
            if (stage.boss && end.first && G.SCENES[id]) G.go(S.scene(id, function () { G.go(S.map()); }));
            else G.go(S.map());
          }
          return;
        }
        if (intro > 0) intro--;
        if (G.input.hit('pause')) { openPause(); return; }
        W.step(readInput());
      },
      draw: function (c) {
        W.draw(c); W.drawHud(c);
        if (intro > 0 && !end) {
          c.globalAlpha = Math.min(1, intro / 30);
          if (!stage.boss) G.text(c, stage.id, VW / 2, 176, 34, '#ffe14d', 'center', DARK);
          G.text(c, stage.name, VW / 2, 226, 50, '#fff', 'center', DARK);
          c.globalAlpha = 1;
        }
        if (pause) {
          c.fillStyle = 'rgba(29,36,64,.55)'; c.fillRect(0, 0, VW, VH);
          A.box(c, 280, 130, 400, 300, 30, 'rgba(255,255,255,.96)', 4); G.text(c, 'Pause', VW / 2, 194, 42, DARK, 'center'); pause.draw(c, t);
        }
        if (end) drawEnd(c);
      }
    };

    function drawEnd(c) {
      var win = end.kind === 'win', q = Math.min(1, end.t / 25);
      c.save(); c.translate(VW / 2, 270); c.scale(q, q); c.translate(-VW / 2, -270);
      A.box(c, 210, 110, 540, 340, 34, 'rgba(255,255,255,.97)', 4.5);
      G.text(c, win ? (stage.boss ? 'Gewonnen!' : 'Geschafft!') : 'Kleine Pause?', VW / 2, 172, 44, win ? '#2f9a3a' : '#c0476a', 'center');
      G.paragraph(c, end.text, VW / 2, 208, 470, 22, DARK, 'center');
      if (win) {
        if (!stage.boss) {
          var bits = G.save.pandas[stage.id] || 0;
          for (var i = 0; i < 3; i++) { c.globalAlpha = bits >> i & 1 ? 1 : 0.2; A.panda(c, 384 + i * 96, 322, { t: t, scale: 1.45, happy: !!(bits >> i & 1), scarf: A.SCARVES[(i + index * 2) % 6] }); }
          c.globalAlpha = 1;
          G.text(c, '+' + W.gained + ' Punkte', VW / 2, 366, 24, '#d98c00', 'center');
          var need = G.PANDAS_FOR_BOSS - G.pandasIn(stage.area);
          if (stage.id.charAt(2) === '2') G.text(c, need > 0 ? 'Für den Boss fehlen noch ' + need + (need === 1 ? ' Panda.' : ' Pandas.') : 'Der Weg zum Boss ist frei!', VW / 2, 396, 18, '#7a5a6a', 'center');
        } else {
          A.gerda(c, 470, 350, { h: 112, t: t, cape: G.hasCape(), happy: true });
          for (i = 0; i < 5; i++) A.star(c, 350 + i * 65, 372 + Math.sin(t * 0.08 + i) * 5, 11, '#ffc933', 2.4);
        }
        if (end.t > 60) G.text(c, 'Enter: weiter', VW / 2, 430, 18, '#8a6a7a', 'center');
      } else {
        A.gerda(c, 340, 300, { h: 68, t: t, shiver: 0 });
        G.text(c, 'Du bekommst 5 neue Leben.', VW / 2 + 40, 286, 20, '#7a5a6a', 'center');
        end.menu.draw(c, t);
      }
      c.restore();
    }
  }

  /* ---------- Schleife ---------- */
  var STEP = 1000 / 60, acc = 0, last = 0, muteT = 0;
  function tick() { // genau ein Spielschritt
    if (G.input.hit('mute')) {
      var on = !(G.opts.music || G.opts.sfx); G.opts.music = G.opts.sfx = on; G.storeOpts(); muteT = 80;
    }
    if (muteT > 0) muteT--;
    screen.step();
    G.input.endStep();
  }
  function render() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(w / VW, 0, 0, h / VH, 0, 0);
    ctx.globalAlpha = 1;
    screen.draw(ctx);
    if (muteT > 0) { A.box(ctx, VW / 2 - 80, 60, 160, 40, 20, 'rgba(255,255,255,.95)', 3); G.text(ctx, G.opts.sfx ? 'Ton an' : 'Ton aus', VW / 2, 87, 20, DARK, 'center'); }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min(100, now - last); last = now;
    while (acc >= STEP) { tick(); acc -= STEP; }
    render();
  }
  G.onBlur = function () { if (screen && screen.blur && !G.noBlurPause) screen.blur(); };

  /* Für Tests: Schritte ohne Echtzeit ausführen und das Bild auffrischen */
  G.tick = function (n) { for (var i = 0; i < (n || 1); i++) tick(); };
  G.render = render;

  G.loadSave();
  G.go(S.title());
  if (!G.manual) requestAnimationFrame(function (now) { last = now; frame(now); });
})(window.Gerda);
