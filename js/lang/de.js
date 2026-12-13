/* Deutsche Texte. Gleicher Aufbau wie en.js. */
(function (G) {
  'use strict';
  G.TEXTS.de = {
    label: 'Deutsch', voice: 'de-DE',

    ui: {
      pageTitle: 'Gerda – Das Giraffen-Abenteuer',
      pageInfo: 'Ein kleines Jump’n’Run: Hilf der Giraffe Gerda, die Pandas zu befreien.',
      canvasLabel: 'Gerda, ein Jump’n’Run. Steuerung mit Pfeiltasten, Leertaste, X und Enter.',
      subtitle: 'Das Giraffen-Abenteuer',

      resume: 'Weiterspielen', newGame: 'Neues Spiel', options: 'Optionen', controls: 'Steuerung',
      askNew: 'Es gibt schon einen Spielstand. Wirklich von vorn beginnen?',
      askNo: 'Lieber nicht', askYes: 'Ja, neu anfangen',
      titleHelp: 'Pfeiltasten: auswählen     Enter: bestätigen',

      language: 'Sprache', music: 'Musik', sfx: 'Geräusche', speech: 'Texte vorlesen', autorun: 'Immer rennen',
      back: 'Zurück', on: 'An', off: 'Aus', speechOn: 'Ich lese dir jetzt die Geschichte vor.',
      soundOn: 'Ton an', soundOff: 'Ton aus',

      keys: [['← →', 'laufen'], ['Shift oder K', 'rennen'], ['Leertaste oder ↑', 'springen, mit Umhang gleiten'], ['↑ ↓', 'an Ranken klettern'], ['X oder J', 'Regenbogen spucken'], ['P oder Esc', 'Pause'], ['M', 'Ton an und aus']],
      keysBack: 'Enter: zurück',

      area1: 'Bambusland', area2: 'Wüste', area3: 'Nebelberge',
      bossPrefix: 'Boss: ', bossDone: 'Schon geschafft. Noch eine Runde?', bossReady: 'Bist du bereit?',
      pandasOf3: function (n) { return 'Pandas: ' + n + ' von 3'; },
      go: 'Enter: los!',
      lockedStage: function (name) { return 'Schaffe zuerst „' + name + '“.'; },
      lockedBoss: function (n) { return 'Befreie noch ' + n + (n === 1 ? ' Panda' : ' Pandas') + ' in diesem Gebiet.'; },

      next: 'Enter ▸', skip: 'Esc: überspringen',

      pause: 'Pause', resumeLevel: 'Weiter', restart: 'Neu starten', toMap: 'Zur Karte', again: 'Noch einmal',
      wonBoss: 'Gewonnen!', wonLevel: 'Geschafft!', overTitle: 'Kleine Pause?',
      points: function (n) { return '+' + n + ' Punkte'; },
      bossMissing: function (n) { return 'Für den Boss fehlen noch ' + n + (n === 1 ? ' Panda.' : ' Pandas.'); },
      bossOpen: 'Der Weg zum Boss ist frei!',
      proceed: 'Enter: weiter', newLives: 'Du bekommst 5 neue Leben.',

      extraLife: 'Extraleben!', yum: 'Mjam!', yuck: 'Igitt!', rainbow: 'Regenbogen!', saved: 'Gemerkt!',
      sneeze: 'Hatschi!', sneezeBig: 'HATSCHI!', sneezeSoon: 'Ha… ha…', watchOut: 'Achtung!', ballAlarm: 'Kugelalarm!',
      trumpet: 'Törööö!', cherrySneeze: 'Kirschen?! Hatschi!', stomp: 'Stampf!', dreamy: 'Ach, wie schön…', unmoved: 'Pah!'
    },

    stages: {
      '1-1': { name: 'Pandadorf', tips: [
        'Hallo Gerda! Ich bin Professor Funzel. Mit den Pfeiltasten läufst du, mit Shift rennst du.',
        'Mit der Leertaste springst du. Halte sie länger gedrückt, dann springst du höher!',
        'Kirschen! Davon wächst dein Hals. Gleich wartet auch ein Panda: Berühre den Käfig, um ihn zu befreien.',
        'Uff, niedrig! Bananen magst du nicht, aber dein Hals wird davon kürzer. Dann passt du hindurch.',
        'Friss den Regenbogen und spucke ihn mit X auf freche Fledermäuse!',
        'Boing! Auf Sprungpilzen kommst du ganz hoch hinaus.'] },
      '1-2': { name: 'Tiefer Fluss', tips: [
        'Durch flaches Wasser kannst du waten, solange dein Kopf herausschaut.',
        'Hier ist es tief! Friss Kirschen, bis dein Hals ganz lang ist. Und Vorsicht, Quallen!',
        'Da oben sitzt jemand. Ohne Umhang kommst du noch nicht hin. Merk dir die Stelle und komm später wieder!'] },
      '1-B': { name: 'Baron Flatter', tips: [] },
      '2-1': { name: 'Heiße Dünen', tips: [
        'Stachelschweine bewegen sich nicht, aber sie niesen! Warte, bis die Stacheln weg sind.',
        'Schnecken sind freundlich. Nur ihr Schleim ist schrecklich rutschig.',
        'An Ranken kannst du klettern, sobald du es gelernt hast. Und nur mit langem Hals!'] },
      '2-2': { name: 'Sandsturm', tips: [
        'Der Sturm schiebt dich nach rechts, zurück geht es nicht. Bleib in Bewegung!'] },
      '2-B': { name: 'Stachel-Stina', tips: [] },
      '3-1': { name: 'Mondgipfel', tips: [
        'So nah am Mond bist du federleicht. Hier springst du höher und weiter als je zuvor!',
        'Mit dem Umhang kannst du gleiten: Halte die Sprungtaste gedrückt.'] },
      '3-2': { name: 'Kopfüber-Schlucht', tips: [
        'In dieser Schlucht steht manchmal die Welt auf dem Kopf. Lass dich nicht verwirren!',
        'Hinauf geht es nur kletternd. Friss Kirschen und drücke an der Ranke nach oben.'] },
      '3-B': { name: 'Graf Grummel', tips: [] }
    },

    scenes: {
      intro: [
        'Das ist Gerda. Sie ist die einzige Giraffe im Pandadorf. Der Kirschen wegen ist sie aus der fernen Savanne hergezogen.',
        'Hallo! Wollen wir Freunde sein?',
        'Hihi, guckt euch mal diesen langen Hals an! Mit so einer spielen wir nicht.',
        'Traurig ging Gerda allein über die grünen Hügel spazieren. Als sie zurückkam, war es im Dorf ganz still.',
        'Schnief! Graf Grummel, der Elefant, war hier. Seine Truppe hat alle Pandas mitgenommen. Und alle Kirschen!',
        'M-m-mir zittern die Knie. Aber wir müssen ihnen doch helfen!',
        'Der Fluss ist zu tief für mich. Aber du kommst mit deinem langen Hals hindurch! Bitte rette die anderen, Gerda!'
      ],
      'after-1-B': [
        'Uiuiui, mir ist ganz schwindelig! Schon gut, du hast gewonnen. Ich flattere jetzt ins Bett.',
        'Gerda! Ausgerechnet du rettest uns? Hier, der alte Heldenumhang aus unserem Dorf. Er passt dir.',
        'Oh! Meine Knie zittern schon viel weniger.',
        'Neue Fähigkeit: Gleiten! Halte in der Luft die Sprungtaste gedrückt. So erreichst du auch den Panda am tiefen Fluss.'
      ],
      'after-2-B': [
        'Hatschi! Entschuldige. In den Nebelbergen haben wir alle Schnupfen. Deshalb wollte der Graf ja die Kirschen.',
        'Ihr seid krank? Davon wusste ich ja gar nichts. Gute Besserung!',
        'Du bist ganz schön mutig, Gerda! Komm, wir zeigen dir, wie Pandas klettern.',
        'Neue Fähigkeit: Klettern! Mit langem Hals greifst du nach Ranken. Drücke dort einfach nach oben.'
      ],
      'after-3-B': [
        'Halt! Ich gebe auf. Ich wollte doch niemandem wehtun. Jede Nacht höre ich mein Volk husten, bis hinauf in die Burg.',
        'Hier wachsen keine Kirschen. Und der Gesang der Pandas sollte alle wieder froh und gesund machen.',
        'Warum hast du denn nicht einfach gefragt?',
        'Wir haben doch genug! Ab heute teilen wir unsere Kirschen. Und singen kommen wir auch gern. Freiwillig!',
        'Gerda, wir haben über deinen Hals gelacht. Dabei konntest du uns nur deswegen retten. Es tut uns leid.',
        'Und jetzt essen wir alle zusammen Kirschen!',
        'Und so feierten sie bis spät in die Nacht. Niemand lachte mehr über Gerda, aber alle lachten mit ihr. Ende gut, alles gut!'
      ]
    },

    msg: {
      hurt: ['Autsch! Macht nichts, weiter geht’s.', 'Kopf hoch, Gerda!', 'Das war knapp. Du schaffst das!'],
      fall: ['Hoppla! Gleich noch einmal.', 'Nicht schlimm, hier geht es weiter.', 'Fast! Der nächste Sprung sitzt.'],
      drown: ['Blubb! Mit längerem Hals klappt es.', 'Zu tief! Such nach Kirschen.'],
      over: ['Du hast dir eine Pause verdient.', 'Das war schon richtig gut!', 'Jede Heldin braucht mal einen zweiten Versuch.'],
      win: ['Wunderbar, Gerda!', 'Das war große Klasse!', 'Ganz toll gemacht!', 'So eine mutige Giraffe!'],
      free: ['Danke, Gerda!', 'Juhu, ich bin frei!', 'Du bist die Beste!', 'Endlich! Danke!']
    }
  };
})(window.Gerda);
