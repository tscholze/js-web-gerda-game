/* Geschichte und Meldungen.
 * Ein Bild einer Szene: bg = Landschaft, cast = Figuren, who = Index der sprechenden Figur
 * (ohne who spricht der Erzähler), text = Sprechblase.
 * water = Fluss im Vordergrund; der Wert ist die Stelle, an der Gerdas Hals aus dem Wasser schaut. */
(function (G) {
  'use strict';

  var GERDA_SHY = { a: 'gerda', x: 250, h: 112, shiver: 1 };
  var GERDA_CAPE = { a: 'gerda', x: 250, h: 112, cape: true };
  function pandas(x, opt) {
    return [0, 1, 2].map(function (i) {
      var p = { a: 'panda', x: x + i * 88, dir: -1, scarf: i, scale: 1.7 };
      for (var k in opt) p[k] = opt[k];
      return p;
    });
  }
  function mila(x, opt) {
    var p = { a: 'panda', x: x, dir: -1, flower: true, scale: 1.25 };
    for (var k in opt) p[k] = opt[k];
    return p;
  }

  G.SCENES = {
    intro: [
      { bg: 'village', cast: [GERDA_SHY].concat(pandas(600, { happy: true })),
        text: 'Das ist Gerda. Sie ist die einzige Giraffe im Pandadorf. Der Kirschen wegen ist sie aus der fernen Savanne hergezogen.' },
      { bg: 'village', cast: [GERDA_SHY].concat(pandas(600, { happy: true })), who: 0,
        text: 'Hallo! Wollen wir Freunde sein?' },
      { bg: 'village', cast: [GERDA_SHY].concat(pandas(600, { happy: true })), who: 2,
        text: 'Hihi, guckt euch mal diesen langen Hals an! Mit so einer spielen wir nicht.' },
      { bg: 'river', cast: [{ a: 'gerda', x: 420, h: 112, shiver: 0.4 }],
        text: 'Traurig ging Gerda allein über die grünen Hügel spazieren. Als sie zurückkam, war es im Dorf ganz still.' },
      { bg: 'village', cast: [{ a: 'gerda', x: 300, h: 112, shiver: 1 }, mila(640, { sad: true })], who: 1,
        text: 'Schnief! Graf Grummel, der Elefant, war hier. Seine Truppe hat alle Pandas mitgenommen. Und alle Kirschen!' },
      { bg: 'village', cast: [{ a: 'gerda', x: 300, h: 112, shiver: 1 }, mila(640)], who: 0,
        text: 'M-m-mir zittern die Knie. Aber wir müssen ihnen doch helfen!' },
      { bg: 'river', water: 358, cast: [{ a: 'gerda', x: 330, y: 504, h: 134, shiver: 0.5 }, mila(640, { wave: true })], who: 1,
        text: 'Der Fluss ist zu tief für mich. Aber du kommst mit deinem langen Hals hindurch! Bitte rette die anderen, Gerda!' }
    ],
    'after-1-B': [
      { bg: 'river', cast: [GERDA_SHY, { a: 'bat', x: 640, y: 330, scale: 3, dir: -1, baron: true }], who: 1,
        text: 'Uiuiui, mir ist ganz schwindelig! Schon gut, du hast gewonnen. Ich flattere jetzt ins Bett.' },
      { bg: 'river', cast: [GERDA_SHY].concat(pandas(600, {})), who: 1,
        text: 'Gerda! Ausgerechnet du rettest uns? Hier, der alte Heldenumhang aus unserem Dorf. Er passt dir.' },
      { bg: 'river', cast: [{ a: 'gerda', x: 250, h: 112, cape: true, shiver: 0.4 }].concat(pandas(600, { happy: true })), who: 0,
        text: 'Oh! Meine Knie zittern schon viel weniger.' },
      { bg: 'river', cast: [GERDA_CAPE, { a: 'funzel', x: 660, y: 280, scale: 1.8, dir: -1 }], who: 1,
        text: 'Neue Fähigkeit: Gleiten! Halte in der Luft die Sprungtaste gedrückt. So erreichst du auch den Panda am tiefen Fluss.' }
    ],
    'after-2-B': [
      { bg: 'desert', cast: [GERDA_CAPE, { a: 'porcupine', x: 660, scale: 3, dir: -1, red: true, scarf: true }], who: 1,
        text: 'Hatschi! Entschuldige. In den Nebelbergen haben wir alle Schnupfen. Deshalb wollte der Graf ja die Kirschen.' },
      { bg: 'desert', cast: [GERDA_CAPE, { a: 'porcupine', x: 660, scale: 3, dir: -1, red: true, scarf: true }], who: 0,
        text: 'Ihr seid krank? Davon wusste ich ja gar nichts. Gute Besserung!' },
      { bg: 'desert', cast: [GERDA_CAPE].concat(pandas(600, { happy: true })), who: 2,
        text: 'Du bist ganz schön mutig, Gerda! Komm, wir zeigen dir, wie Pandas klettern.' },
      { bg: 'desert', cast: [GERDA_CAPE, { a: 'funzel', x: 660, y: 280, scale: 1.8, dir: -1 }], who: 1,
        text: 'Neue Fähigkeit: Klettern! Mit langem Hals greifst du nach Ranken. Drücke dort einfach nach oben.' }
    ],
    'after-3-B': [
      { bg: 'castle', cast: [GERDA_CAPE, { a: 'grummel', x: 680, scale: 1.7, dir: -1 }], who: 1,
        text: 'Halt! Ich gebe auf. Ich wollte doch niemandem wehtun. Jede Nacht höre ich mein Volk husten, bis hinauf in die Burg.' },
      { bg: 'castle', cast: [GERDA_CAPE, { a: 'grummel', x: 680, scale: 1.7, dir: -1 }], who: 1,
        text: 'Hier wachsen keine Kirschen. Und der Gesang der Pandas sollte alle wieder froh und gesund machen.' },
      { bg: 'castle', cast: [GERDA_CAPE, { a: 'grummel', x: 680, scale: 1.7, dir: -1 }], who: 0,
        text: 'Warum hast du denn nicht einfach gefragt?' },
      { bg: 'village', cast: [GERDA_CAPE, { a: 'grummel', x: 480, scale: 1.4, dir: -1, happy: true }].concat(pandas(660, {})), who: 3,
        text: 'Wir haben doch genug! Ab heute teilen wir unsere Kirschen. Und singen kommen wir auch gern. Freiwillig!' },
      { bg: 'village', cast: [GERDA_CAPE, mila(440, { happy: true })].concat(pandas(600, { sad: true })), who: 3,
        text: 'Gerda, wir haben über deinen Hals gelacht. Dabei konntest du uns nur deswegen retten. Es tut uns leid.' },
      { bg: 'village', cast: [{ a: 'gerda', x: 250, h: 134, cape: true, happy: true }, mila(440, { happy: true, wave: true })].concat(pandas(600, { happy: true, sing: true })), who: 0,
        text: 'Und jetzt essen wir alle zusammen Kirschen!' },
      { bg: 'village', party: true, cast: [{ a: 'gerda', x: 330, h: 134, cape: true, happy: true }, mila(200, { happy: true, sing: true }), { a: 'grummel', x: 520, scale: 1.4, dir: -1, happy: true }].concat(pandas(690, { happy: true, sing: true })),
        text: 'Und so feierten sie bis spät in die Nacht. Niemand lachte mehr über Gerda, aber alle lachten mit ihr. Ende gut, alles gut!' }
    ]
  };

  G.MSG = {
    hurt: ['Autsch! Macht nichts, weiter geht’s.', 'Kopf hoch, Gerda!', 'Das war knapp. Du schaffst das!'],
    fall: ['Hoppla! Gleich noch einmal.', 'Nicht schlimm, hier geht es weiter.', 'Fast! Der nächste Sprung sitzt.'],
    drown: ['Blubb! Mit längerem Hals klappt es.', 'Zu tief! Such nach Kirschen.'],
    over: ['Du hast dir eine Pause verdient.', 'Das war schon richtig gut!', 'Jede Heldin braucht mal einen zweiten Versuch.'],
    win: ['Wunderbar, Gerda!', 'Das war große Klasse!', 'Ganz toll gemacht!', 'So eine mutige Giraffe!'],
    free: ['Danke, Gerda!', 'Juhu, ich bin frei!', 'Du bist die Beste!', 'Endlich! Danke!']
  };
  G.pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };
})(window.Gerda);
