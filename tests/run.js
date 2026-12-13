/* Führt den Leveltest aus und zeigt das Ergebnis als Tabelle. */
(function (G) {
  'use strict';
  var out = document.getElementById('out'), state = document.getElementById('state'), i = 0, allOk = true, reach = { 1: 0, 2: 0, 3: 0 };
  G.testResults = [];

  function skills(stage) { return { cape: stage.area > 1, climb: stage.area > 2 }; }
  function layoutProblems(stage) {
    var n = {}, bad = [];
    G.buildLevel(stage).things.forEach(function (t) { n[t.ch] = (n[t.ch] || 0) + 1; if ('SFCTPcarfbBpnjZU'.indexOf(t.ch) < 0) bad.push('unbekanntes Zeichen ' + t.ch); });
    if (n.S !== 1) bad.push('braucht genau ein S');
    if (stage.boss) { if (n.Z !== 1) bad.push('braucht genau ein Z'); }
    else {
      if (n.F !== 1) bad.push('braucht genau ein F');
      if (n.P !== 3) bad.push('braucht genau drei P');
    }
    if ((n.T || 0) !== stage.tips.length) bad.push('Anzahl T passt nicht zu den Tipps');
    return bad;
  }
  function next() {
    if (i >= G.STAGES.length) {
      state.textContent = allOk ? 'Alles in Ordnung.' : 'Es gibt Probleme, siehe Tabelle.';
      state.className = allOk ? 'ok' : 'bad'; G.testDone = true; return;
    }
    var stage = G.STAGES[i++], bad = layoutProblems(stage), row = { id: stage.id, layout: bad }, cells;
    if (stage.boss) {
      var ok = reach[stage.area] >= G.PANDAS_FOR_BOSS;
      row.ok = !bad.length && ok;
      cells = [stage.id + ' ' + stage.name, bad.join(', ') || 'ok', '–', '–', reach[stage.area] + ' von ' + G.PANDAS_FOR_BOSS + ' nötigen'];
    } else {
      var r = G.solve(stage, skills(stage)), full = r.pandas.every(Boolean) ? r : G.solve(stage, { cape: true, climb: true });
      var first = r.pandas.filter(Boolean).length; reach[stage.area] += first;
      row.flag = r.flag; row.pandas = r.pandas; row.later = full.pandas; row.states = r.states; row.seconds = Math.round(r.time / 60);
      row.ok = !bad.length && r.flag && full.pandas.every(Boolean);
      cells = [stage.id + ' ' + stage.name, bad.join(', ') || 'ok', r.flag ? 'erreichbar' : 'NICHT erreichbar',
        first + ' sofort, ' + full.pandas.filter(Boolean).length + ' mit allen Fähigkeiten', ''];
    }
    allOk = allOk && row.ok; G.testResults.push(row);
    var tr = document.createElement('tr'); tr.className = row.ok ? 'ok' : 'bad';
    cells.forEach(function (t) { var td = document.createElement('td'); td.textContent = t; tr.appendChild(td); });
    out.appendChild(tr);
    setTimeout(next, 10);
  }
  G.testRules().forEach(function (r) {
    var li = document.createElement('li'); li.className = r.ok ? 'ok' : 'bad'; li.textContent = (r.ok ? 'ok: ' : 'FEHLER: ') + r.name + (r.err ? ' – ' + r.err : '');
    document.getElementById('rules').appendChild(li); allOk = allOk && r.ok;
  });
  setTimeout(next, 50);
})(window.Gerda);
