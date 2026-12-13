/* English texts (default language). Same structure as de.js. */
(function (G) {
  'use strict';
  G.TEXTS.en = {
    label: 'English', voice: 'en-US',

    ui: {
      pageTitle: 'Gerda – The Giraffe Adventure',
      pageInfo: 'A small jump’n’run: help Gerda the giraffe to free the pandas.',
      canvasLabel: 'Gerda, a jump’n’run. Play with the arrow keys, space, X and Enter.',
      subtitle: 'The Giraffe Adventure',

      resume: 'Continue', newGame: 'New game', options: 'Options', controls: 'Controls',
      askNew: 'There is already a saved game. Do you really want to start over?',
      askNo: 'Better not', askYes: 'Yes, start over',
      titleHelp: 'Arrow keys: select     Enter: confirm',

      language: 'Language', music: 'Music', sfx: 'Sounds', speech: 'Read texts aloud', autorun: 'Always run',
      back: 'Back', on: 'On', off: 'Off', speechOn: 'I will read the story to you now.',
      soundOn: 'Sound on', soundOff: 'Sound off',

      keys: [['← →', 'walk'], ['Shift or K', 'run'], ['Space or ↑', 'jump, glide with the cape'], ['↑ ↓', 'climb vines'], ['X or J', 'spit a rainbow'], ['P or Esc', 'pause'], ['M', 'sound on and off']],
      keysBack: 'Enter: back',

      area1: 'Bamboo Land', area2: 'Desert', area3: 'Foggy Mountains',
      bossPrefix: 'Boss: ', bossDone: 'Already done. Another round?', bossReady: 'Are you ready?',
      pandasOf3: function (n) { return 'Pandas: ' + n + ' of 3'; },
      go: 'Enter: go!',
      lockedStage: function (name) { return 'First finish “' + name + '”.'; },
      lockedBoss: function (n) { return 'Free ' + n + ' more ' + (n === 1 ? 'panda' : 'pandas') + ' in this area.'; },

      next: 'Enter ▸', skip: 'Esc: skip',

      pause: 'Pause', resumeLevel: 'Resume', restart: 'Restart', toMap: 'To the map', again: 'Try again',
      wonBoss: 'You won!', wonLevel: 'You did it!', overTitle: 'Little break?',
      points: function (n) { return '+' + n + ' points'; },
      bossMissing: function (n) { return n + ' more ' + (n === 1 ? 'panda' : 'pandas') + ' needed for the boss.'; },
      bossOpen: 'The way to the boss is open!',
      proceed: 'Enter: continue', newLives: 'You get 5 new lives.',

      extraLife: 'Extra life!', yum: 'Yum!', yuck: 'Yuck!', rainbow: 'Rainbow!', saved: 'Saved!',
      sneeze: 'Achoo!', sneezeBig: 'ACHOO!', sneezeSoon: 'Ah… ah…', watchOut: 'Watch out!', ballAlarm: 'Ball alert!',
      trumpet: 'Tooooot!', cherrySneeze: 'Cherries?! Achoo!', stomp: 'Stomp!', dreamy: 'Oh, how lovely…', unmoved: 'Pah!'
    },

    stages: {
      '1-1': { name: 'Panda Village', tips: [
        'Hello Gerda! I am Professor Glowfin. Use the arrow keys to walk and Shift to run.',
        'Press space to jump. Hold it longer to jump higher!',
        'Cherries! They make your neck grow. A panda is waiting ahead, too: touch the cage to set it free.',
        'Phew, that is low! You do not like bananas, but they make your neck shorter. Then you fit through.',
        'Eat the rainbow and spit it at cheeky bats with X!',
        'Boing! Bouncy mushrooms take you way up high.'] },
      '1-2': { name: 'Deep River', tips: [
        'You can wade through shallow water as long as your head stays above the surface.',
        'It is deep here! Eat cherries until your neck is really long. And watch out for jellyfish!',
        'Somebody is sitting up there. You cannot reach them without a cape. Remember this place and come back later!'] },
      '1-B': { name: 'Baron Flap', tips: [] },
      '2-1': { name: 'Hot Dunes', tips: [
        'Porcupines do not move, but they sneeze! Wait until the spikes are gone.',
        'Snails are friendly. Only their slime is terribly slippery.',
        'You can climb vines once you have learned how. And only with a long neck!'] },
      '2-2': { name: 'Sandstorm', tips: [
        'The storm pushes you to the right and there is no way back. Keep moving!'] },
      '2-B': { name: 'Spiky Stina', tips: [] },
      '3-1': { name: 'Moon Summit', tips: [
        'This close to the moon you are light as a feather. You jump higher and farther than ever before!',
        'With the cape you can glide: hold down the jump key.'] },
      '3-2': { name: 'Upside-Down Canyon', tips: [
        'In this canyon the world sometimes stands on its head. Do not let it confuse you!',
        'The only way up is to climb. Eat cherries and press up at the vine.'] },
      '3-B': { name: 'Count Grumble', tips: [] }
    },

    scenes: {
      intro: [
        'This is Gerda. She is the only giraffe in Panda Village. She moved here from the faraway savanna because of the cherries.',
        'Hello! Shall we be friends?',
        'Hee hee, look at that long neck! We do not play with someone like that.',
        'Sadly, Gerda went for a walk over the green hills, all alone. When she came back, the village was very quiet.',
        'Sniff! Count Grumble, the elephant, was here. His gang took all the pandas away. And all the cherries!',
        'M-m-my knees are shaking. But we have to help them!',
        'The river is too deep for me. But you can get across with your long neck! Please save the others, Gerda!'
      ],
      'after-1-B': [
        'Whoa, I am so dizzy! All right, you win. I will flutter off to bed now.',
        'Gerda! You of all people came to save us? Here, the old hero’s cape from our village. It fits you.',
        'Oh! My knees are shaking much less already.',
        'New ability: gliding! Hold down the jump key in the air. Now you can also reach the panda at the deep river.'
      ],
      'after-2-B': [
        'Achoo! Excuse me. Up in the Foggy Mountains we all have a cold. That is why the Count wanted the cherries.',
        'You are ill? I had no idea. Get well soon!',
        'You are really brave, Gerda! Come on, we will show you how pandas climb.',
        'New ability: climbing! With a long neck you can grab vines. Just press up when you reach one.'
      ],
      'after-3-B': [
        'Stop! I give up. I never wanted to hurt anyone. Every night I hear my people coughing, all the way up to the castle.',
        'No cherries grow here. And the singing of the pandas was meant to make everyone happy and healthy again.',
        'Why did you not simply ask?',
        'We have more than enough! From today on we share our cherries. And we will gladly come and sing. Because we want to!',
        'Gerda, we laughed at your neck. And yet it is the very reason you could save us. We are sorry.',
        'And now let us all eat cherries together!',
        'And so they celebrated late into the night. Nobody laughed at Gerda anymore, but everybody laughed with her. All’s well that ends well!'
      ]
    },

    msg: {
      hurt: ['Ouch! Never mind, keep going.', 'Chin up, Gerda!', 'That was close. You can do it!'],
      fall: ['Oops! Let’s try that again.', 'No problem, you continue here.', 'Almost! You will land the next jump.'],
      drown: ['Glug! It works with a longer neck.', 'Too deep! Look for cherries.'],
      over: ['You have earned a break.', 'That was really good already!', 'Every hero needs a second try sometimes.'],
      win: ['Wonderful, Gerda!', 'That was amazing!', 'Very well done!', 'What a brave giraffe!'],
      free: ['Thank you, Gerda!', 'Yippee, I am free!', 'You are the best!', 'At last! Thank you!']
    }
  };
})(window.Gerda);
