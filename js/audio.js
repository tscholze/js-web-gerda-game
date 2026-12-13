/* Ton: alle Klänge und Melodien werden live erzeugt, es gibt keine Audiodateien. */
(function (G) {
  'use strict';

  var ctx = null, musicGain = null, sfxGain = null, noiseBuf = null;

  function unlock() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ctx = new AC(); } catch (e) { return; }
      musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.32; sfxGain.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(out, type, f0, f1, t, dur, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out);
    o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(freq, t, dur, vol) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxGain);
    s.start(t); s.stop(t + dur);
  }

  var SFX = {
    jump: function (t) { tone(sfxGain, 'triangle', 300, 620, t, 0.16, 0.5); },
    bounce: function (t) { tone(sfxGain, 'sine', 180, 760, t, 0.28, 0.7); },
    fruit: function (t) { tone(sfxGain, 'triangle', 880, 880, t, 0.08, 0.45); tone(sfxGain, 'triangle', 1318, 1318, t + 0.06, 0.12, 0.4); },
    grow: function (t) { [392, 494, 587, 784].forEach(function (f, i) { tone(sfxGain, 'triangle', f, f, t + i * 0.05, 0.12, 0.45); }); },
    shrink: function (t) { [587, 466, 349, 262].forEach(function (f, i) { tone(sfxGain, 'triangle', f, f * 0.94, t + i * 0.06, 0.13, 0.45); }); },
    rainbow: function (t) { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(sfxGain, 'sine', f, f, t + i * 0.045, 0.16, 0.4); }); },
    shoot: function (t) { tone(sfxGain, 'sawtooth', 420, 1200, t, 0.14, 0.22); tone(sfxGain, 'sine', 700, 1500, t, 0.18, 0.35); },
    empty: function (t) { tone(sfxGain, 'sine', 220, 160, t, 0.12, 0.35); },
    pop: function (t) { tone(sfxGain, 'sine', 500, 180, t, 0.16, 0.5); noise(1800, t, 0.1, 0.35); },
    hurt: function (t) { tone(sfxGain, 'square', 330, 140, t, 0.26, 0.28); },
    splash: function (t) { noise(900, t, 0.3, 0.6); },
    sneeze: function (t) { noise(2400, t, 0.22, 0.6); tone(sfxGain, 'triangle', 700, 260, t, 0.18, 0.35); },
    stone: function (t) { noise(300, t, 0.16, 0.8); },
    stomp: function (t) { tone(sfxGain, 'sine', 120, 40, t, 0.35, 0.9); noise(200, t, 0.25, 0.8); },
    free: function (t) { [659, 784, 988, 1319].forEach(function (f, i) { tone(sfxGain, 'triangle', f, f, t + i * 0.09, 0.22, 0.45); }); },
    lamp: function (t) { tone(sfxGain, 'sine', 784, 784, t, 0.2, 0.4); tone(sfxGain, 'sine', 1175, 1175, t + 0.1, 0.3, 0.4); },
    life: function (t) { [523, 784, 659, 1047].forEach(function (f, i) { tone(sfxGain, 'square', f, f, t + i * 0.08, 0.14, 0.2); }); },
    win: function (t) { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(sfxGain, 'triangle', f, f, t + i * 0.12, 0.28, 0.45); }); },
    move: function (t) { tone(sfxGain, 'sine', 520, 520, t, 0.06, 0.3); },
    ok: function (t) { tone(sfxGain, 'sine', 620, 930, t, 0.12, 0.4); }
  };

  /* ---------- Musik ----------
   * Jede Zeile: Achtelnoten, "." = Pause, "-" = Note weiterklingen lassen.
   * Alle Melodien sind für dieses Spiel neu geschrieben. */
  var SONGS = {
    title: { bpm: 108, wave: 'triangle',
      lead: 'G4 . B4 D5 - B4 A4 . C5 . E5 D5 - . B4 . A4 . C5 E5 - C5 B4 . A4 G4 F#4 A4 G4 - - .',
      bass: 'G2 . D3 . G2 . D3 . C3 . G3 . G2 . D3 . A2 . E3 . E2 . B2 . D3 . A2 . G2 . D3 .' },
    meadow: { bpm: 132, wave: 'triangle',
      lead: 'C5 . E5 . D5 C5 A4 . G4 . A4 C5 D5 - . . E5 . G5 . E5 D5 C5 . A4 C5 B4 D5 C5 - . . ' +
            'F5 . A5 . G5 F5 E5 . D5 . E5 F5 G5 - . . E5 . C5 . D5 . B4 . C5 E5 D5 B4 C5 - . .',
      bass: 'C3 . G3 . C3 . G3 . F2 . C3 . G2 . D3 . C3 . G3 . A2 . E3 . F2 . G2 . C3 . G2 . ' +
            'F2 . C3 . F2 . C3 . G2 . D3 . G2 . B2 . A2 . E3 . G2 . D3 . F2 . G2 . C3 . G2 .' },
    river: { bpm: 112, wave: 'sine',
      lead: 'E5 - D5 - B4 - G4 - A4 - B4 D5 B4 - . . C5 - B4 - A4 - E4 - F#4 - A4 C5 B4 - . . ' +
            'E5 - G5 - F#5 - D5 - C5 - E5 - D5 - . . B4 - A4 - G4 - F#4 - E4 G4 F#4 D4 E4 - . .',
      bass: 'E3 . B3 . E3 . B3 . G2 . D3 . G2 . D3 . A2 . E3 . A2 . E3 . B2 . F#3 . B2 . F#3 . ' +
            'C3 . G3 . D3 . A3 . A2 . E3 . B2 . F#3 . G2 . D3 . D3 . A2 . C3 . D3 . E3 . B2 .' },
    desert: { bpm: 124, wave: 'triangle',
      lead: 'A4 . C5 B4 A4 . E4 . F4 . A4 G#4 A4 - . . E5 . F5 E5 D5 C5 B4 . C5 B4 G#4 B4 A4 - . . ' +
            'D5 . F5 . E5 D5 C5 . B4 . D5 C5 B4 - . . A4 B4 C5 D5 E5 . C5 . B4 G#4 E4 G#4 A4 - . .',
      bass: 'A2 . . A2 E3 . A2 . F2 . . F2 E2 . E3 . A2 . . A2 D3 . D3 . E3 . E2 . A2 . E3 . ' +
            'D3 . . D3 A2 . A2 . G2 . . G2 E2 . E3 . F2 . . F2 C3 . C3 . E3 . E2 . A2 . E2 .' },
    night: { bpm: 100, wave: 'sine',
      lead: 'D5 - . A4 - . F4 - G4 - . A4 C5 - A4 - F5 - . E5 - . C5 - D5 - . . A4 - . . ' +
            'A#4 - . D5 - . F5 - E5 - . C5 - . G4 - A4 - A#4 A4 G4 - E4 - D4 - . . A4 - . .',
      bass: 'D3 . . A3 . . D3 . C3 . . G3 . . C3 . F2 . . C3 . . F2 . D3 . . A2 . . D3 . ' +
            'A#2 . . F3 . . A#2 . C3 . . G3 . . C3 . G2 . . D3 . . A2 . D3 . . A2 . . D3 .' },
    boss: { bpm: 150, wave: 'sawtooth',
      lead: 'E4 . E4 G4 . E4 A4 . A#4 . A4 G4 . E4 D4 . E4 . E4 G4 . E4 B4 . C5 . B4 G4 . F#4 E4 . ' +
            'G4 . G4 A#4 . G4 C5 . C#5 . C5 A#4 . G4 F4 . E4 G4 B4 E5 . D5 B4 . A4 . F#4 D#4 E4 - . .',
      bass: 'E2 E2 E3 E2 E2 E2 E3 E2 C3 C3 C2 C3 D2 D2 D3 D2 E2 E2 E3 E2 E2 E2 E3 E2 C3 C3 C2 C3 B2 B2 B2 B2 ' +
            'G2 G2 G3 G2 G2 G2 G3 G2 A#2 A#2 A#2 A#2 F2 F2 F3 F2 E2 E2 E3 E2 G2 G2 G3 G2 B2 B2 B2 B2 E2 . E2 .' }
  };
  var SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  function freq(n) {
    var m = /^([A-G]#?)(\d)$/.exec(n);
    return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] - 4) * 12 - 9) / 12);
  }
  function parse(line) {
    var raw = line.trim().split(/\s+/);
    return raw.map(function (n, i) {
      if (n === '.' || n === '-') return null;
      var len = 1;
      while (raw[i + len] === '-') len++;
      return { f: freq(n), len: len };
    });
  }
  Object.keys(SONGS).forEach(function (k) {
    SONGS[k].leadN = parse(SONGS[k].lead);
    SONGS[k].bassN = parse(SONGS[k].bass);
  });

  var song = null, step = 0, nextT = 0;
  function tick() {
    if (!ctx || !song || !G.opts.music || document.hidden) return;
    var s = SONGS[song], dt = 30 / s.bpm;
    if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.05;
    while (nextT < ctx.currentTime + 0.25) {
      var a = s.leadN[step % s.leadN.length], b = s.bassN[step % s.bassN.length];
      if (a) tone(musicGain, s.wave, a.f, a.f, nextT, dt * a.len * 0.95, s.wave === 'sawtooth' ? 0.3 : 0.6);
      if (b) tone(musicGain, 'triangle', b.f, b.f, nextT, dt * 0.9, 0.55);
      nextT += dt; step++;
    }
  }
  setInterval(tick, 60);

  /* ---------- Vorlesen ---------- */
  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    if (!G.opts.speech || !text) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = G.texts().voice;
    var own = speechSynthesis.getVoices().filter(function (v) { return v.lang.slice(0, 2).toLowerCase() === G.opts.lang; });
    // Bevorzugt Stimmen, die auf dem Gerät selbst laufen
    u.voice = own.filter(function (v) { return v.localService; })[0] || own[0] || null;
    u.rate = 0.95;
    speechSynthesis.speak(u);
  }

  G.audio = {
    unlock: unlock,
    play: function (name) {
      if (!ctx || !G.opts.sfx || !SFX[name]) return;
      SFX[name](ctx.currentTime + 0.001);
    },
    music: function (name) { if (song !== name) { song = name; step = 0; } },
    speak: speak,
    songs: SONGS
  };
})(window.Gerda);
