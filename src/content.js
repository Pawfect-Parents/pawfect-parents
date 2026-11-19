// All player-facing text and level data. Edit freely; no code changes needed.
// `icon` values name pixel-art icon sprites (asset groups 3, 6, 8, 11). Never put emoji in this file.
// `{name}` is replaced with the dog's name.

export const DOG_NAMES = ['Biscuit', 'Mochi', 'Pepper', 'Noodle', 'Waffles', 'Bean', 'Pip', 'Toffee', 'Maple', 'Scout'];

export const LOADING_TIPS = [
  'Dogs can smell up to 100,000 times better than people!',
  'Puppies sleep up to 18 hours a day.',
  'A wagging tail can mean lots of things. Watch the whole body!',
  'Dogs sweat a little through their paw pads.',
];

// The level select (asset group 8). `intro` is the cutscene that starts the level.
export const LEVELS = [
  { n: 1, title: 'First Day Home', sub: 'Puppy, 2 tasks', thumb: 'thumb_home', intro: 'l1_intro' },
  { n: 2, title: 'Check-up Day', sub: 'Young dog, 2 tasks', thumb: 'thumb_clinic', intro: 'l2_intro' },
  { n: 3, title: 'Park Day', sub: 'Adult dog, 2 tasks', thumb: 'thumb_park', intro: 'l3_intro' },
];

// The story (approved story flow + Level 3). A beat is a panel with a line (face: 'parent' by default, 'vet', or null for narration),
// a time card { card, icon }, or the growth panel.
export const CUTSCENES = {
  l1_intro: [
    { card: 'Saturday morning', icon: 'morning' },
    { panel: 'bedroom', text: "Wake up, sleepyhead! It's Puppy Day. We leave in five minutes!" },
    { panel: 'car_there', text: "We're off to the rescue centre. Lots of puppies there need a family." },
    { panel: 'rescue', face: null, text: "So many puppies! But one of them can't stop wagging at you." },
    { panel: 'chosen', text: 'Looks like this little one picked you. What will you call them?' },
  ],
  l1_home: [
    { panel: 'car', text: '{name} is a little nervous. Car rides are new and a bit scary for puppies.' },
    { panel: 'porch', text: 'Welcome home, {name}! Let them sniff around. Everything smells new.' },
    { panel: 'fridge', text: "Looking after {name} is your job now. Don't worry, I'll help at first." },
    { panel: 'supplies', text: "Puppies need the right food, a potty spot and lots of love. Let's start with lunch!" },
  ],
  afternoon: [
    { card: 'Later that afternoon', icon: 'afternoon' },
    { panel: 'afternoon', text: '{name} has had lunch and lots of play. Puppies often need to go potty after that...' },
    { panel: 'afternoon_sniff', face: null, text: 'Wait... why is {name} sniffing the rug like that?' },
  ],
  night: [
    { card: 'That night', icon: 'night' },
    { panel: 'night', text: 'What a first day! {name} learned so much, and so did you.' },
  ],
  growth1: [
    { card: 'Two months later', icon: 'later' },
    { panel: 'growth', text: "Look how much {name} has grown! You're doing a great job." },
  ],
  l2_intro: [
    { card: 'One morning', icon: 'morning' },
    { panel: 'scratching', text: "{name} keeps scratching. Let's take them to the vet for a check-up." },
    { panel: 'grooming_bag', text: "Bring {name}'s grooming bag too. The vet can check what we use at home." },
    { panel: 'clinic', text: 'Here we are! {name} is a little nervous. Stay close and keep calm.' },
    { panel: 'vet_chart', face: 'vet', text: "Hello, {name}! Let's compare you with a healthy dog, and check that grooming bag too." },
  ],
  vaccine: [
    { panel: 'vaccine', face: 'vet', text: '{name} was so brave! Vaccines protect against serious diseases, and only a vet can give them.' },
    { card: 'That evening', icon: 'evening' },
  ],
  growth2: [
    { card: 'A few months later', icon: 'later' },
    { panel: 'growth', stage: 'adult', text: "Look how big {name} is now! You're doing a great job." },
  ],
  l3_intro: [
    { card: 'One sunny morning', icon: 'morning' },
    { panel: 'leash', text: "{name} is all grown up and full of energy. Let's walk to the park!" },
  ],
  park: [
    { panel: 'park_gate', text: 'Here we are! Lots of room to run. Who wants to play fetch?' },
  ],
  l3_later: [
    { card: 'A little later', icon: 'afternoon' },
  ],
  l3_end: [
    { card: 'That evening', icon: 'evening' },
    { panel: 'evening_home', text: "What a day! {name} is all grown up, and so are you. You're a Pawfect Parent!" },
  ],
};

export const LEVEL1 = {
  drainPerSec: 0.25,
  hintAfterMs: 15000,
  outro: 'night',

  snack: {
    intro: "{name}'s hungry! Tap the kitchen counter to see what we have.",
    pick: 'Tap the food that is safe for {name}.',
    hint: 'Dogs need dog food or plain, simple foods. Sweets and some fruits are dangerous.',
    rounds: [
      { safe: { id: 'kibble', label: 'Puppy kibble',
                fact: 'Puppy kibble has everything a growing puppy needs.' },
        unsafe: { id: 'chocolate', label: 'Chocolate bar',
                  fact: "Chocolate contains theobromine, which dogs can't break down. Even a little can make them very sick." } },
      { safe: { id: 'carrot', label: 'Carrot sticks',
                fact: 'Carrots are a crunchy, healthy snack for dogs.' },
        unsafe: { id: 'grapes', label: 'Grapes',
                  fact: "Grapes and raisins can hurt a dog's kidneys, even in small amounts." } },
      { safe: { id: 'chicken', label: 'Cooked chicken',
                fact: 'Cooked chicken is a safe treat. Take the meat off the bone first, and skip the skin and seasoning.' },
        unsafe: { id: 'onion', label: 'Red onion',
                  fact: "Onions and garlic harm a dog's blood, whether cooked or raw." } },
    ],
    wrongParent: "Good thing {name} didn't eat it. I'll put that up high where they can't reach.",
    next: ['{name} is hungry again! Tap the counter. Which food is safe this time?', 'One more snack! Tap the counter and choose carefully.'],
    again: 'Look again at both foods. Which one is safe for {name}?',
    done: 'Great choices! {name} has a happy tummy. Time to play!',
  },

  potty: {
    accident: {
      question: 'Oh no, {name} had an accident on the rug! What do you do?',
      choices: [
        { id: 'scold', icon: 'scold', label: 'Scold the puppy', delta: -5,
          fact: 'Scolding teaches puppies to hide when they go, not where to go.' },
        { id: 'clean', icon: 'clean', label: 'Clean it up calmly', delta: 10,
          fact: 'Clean accidents well. Leftover smell makes a puppy go there again.' },
      ],
      after: "Accidents happen. Let's give {name} a proper potty spot.",
    },
    introPad: "Here's a potty pad. Drag it to a good spot for {name}.",
    hintPad: 'Dogs like a quiet potty spot, away from where they eat and sleep.',
    spots: [
      { id: 'bowl',   correct: false, fact: "Dogs don't like to go potty near where they eat." },
      { id: 'middle', correct: false, fact: 'The middle of the room is busy and stressful, so the puppy may avoid it.' },
      { id: 'door',   correct: true,  fact: 'A quiet corner by the door makes it easier to move to outdoor potty later.' },
    ],
    introLead: "Now watch {name} closely. Sniffing and circling mean they need to go!",
    cue: '{name} is sniffing and circling. That means "I need to go!" Drag the treat from the counter to lead them to the pad.',
    cueAgain: '{name} is sniffing again! Lead them to the pad.',
    hintLead: 'Keep holding the treat, and move it slowly so {name} keeps following it.',
    cueWindowMs: 12000,
    successesNeeded: 2,
    reward: {
      title: 'Great job!',
      prompt: '{name} went on the pad! Reward them right away: drop the treat on {name}.',
      again: "{name} did it again, and you rewarded them right away. That's how puppies learn!",
      fact: "That's positive reinforcement! Rewarding good behavior right away is a great way to train a dog. {name} learns that using the pad means good things happen.",
    },
    late: "Too late, {name} couldn't wait. Let's help next time.",
    tip: 'Puppies often need to go after waking up, eating, and playing.',
    done: '{name} is learning fast!',
  },

  retry: {
    snack: "{name} got too hungry and sad. Remember: only dog-safe food. Let's try again!",
    potty: "{name} needed help with potty time. Watch for sniffing and circling. Let's try again!",
  },

  album: {
    title: 'Day 1',
    skills: [
      { icon: 'bowl', label: 'Safe foods' },
      { icon: 'pad', label: 'Potty spot' },
    ],
  },
};

// Level 2 (GAME_DESIGN.md section 7). Positions are world pixels (320x180) and mirror SPOT, BATH and the Z_* constants in tools/sprites.py.
export const LEVEL2 = {
  drainPerSec: 0.35,
  hintAfterMs: 25000,

  spot: {
    layout: { frames: [6, 164], top: 28, w: 150, dogDx: 37, dogFeet: 114, bigGround: 58, itemXs: [20, 46, 74, 102, 130], itemBottom: 152, labelY: 154 },
    bodyParts: ['ears', 'teeth', 'eyes', 'paws', 'coat', 'tail'],
    tray: ['toothpaste', 'shampoo', 'flea', 'toy', 'brush'],
    total: 8,
    intro: "On the left is a healthy dog. On the right is {name}, with the grooming bag from home. Tap anything that looks different. Can you find 8 differences?",
    hint: "Look closely at {name}'s {part}.",
    already: 'We already found that one!',
    found: { nails: 'long nails', ears: 'dirty ears', teeth: 'yellow teeth', fleas: 'fleas', toothpaste: 'the toothpaste for people', shampoo: 'the shampoo for people',
             flea: 'the flea drops for cats', toy: 'the toy that is too small' },       // what each find is called in the passport
    done: "Great eyes! You found all 8. And now, one last thing for {name}: a vaccine.",
    // the 8 differences: what part (or tray product) shows it, where it is circled on the dog (world px from the dog's corner), and what
    // the vet says: a comparison of the healthy side and {name}'s side, then why it matters
    diffs: {
      nails: { part: 'paws', ring: [45, 46], hit: [20, 28, 80, 26],
               fact: "Look at the paws. The healthy dog's nails are short, but {name}'s nails are long and curl over the toes. Long nails make walking hurt, so trim just the clear tips often." },
      ears: { part: 'ears', ring: [40, 10], hit: [44, 52, 34, 34],
              fact: "Look at the ears. The healthy dog's ears are clean, but {name}'s have brown wax. A vet can clean ears safely, and you can check them every week." },
      teeth: { part: 'teeth', ring: [58, 18], hit: [12, 34, 96, 46],
               fact: "Look at the teeth. The healthy dog's teeth are white, but {name}'s have yellow tartar. Brushing a few times a week with dog toothpaste keeps teeth and gums healthy." },
      fleas: { part: 'coat', ring: [21, 17], hit: [46, 24, 44, 34],
               fact: "Look at the coat. The healthy dog's fur is smooth, but {name}'s has tiny dark fleas and red itchy spots. Fleas can spread illness, so monthly flea prevention keeps them away." },
      toothpaste: { part: 'toothpaste', hit: [22, 37, 62, 28],
                    fact: 'Look at the tubes. The healthy dog has toothpaste made for dogs, but the one from home is for people. It often has xylitol or fluoride, which are unsafe for dogs to swallow.' },
      shampoo: { part: 'shampoo', hit: [28, 32, 42, 48],
                 fact: "Look at the bottles. The healthy dog's bottle says DOG, but the one from home is for people. A dog's skin is different from ours, so use a shampoo made for dogs." },
      flea: { part: 'flea', hit: [20, 24, 66, 68],
              fact: "Look at the boxes. The healthy dog's flea drops say DOG, but the box from home is for cats. Flea products are made for one kind of animal, so always match the label." },
      toy: { part: 'toy', hit: [52, 60, 26, 26],
             fact: "Look at the toys. The healthy dog has a big chew ring, but {name}'s toy is a tiny ball. It is small enough to swallow and could make a dog choke, so choose a toy bigger than its mouth." },
    },
    decoys: { eyes: "{name}'s eyes look just like the healthy dog's: bright and clear!", tail: 'Both tails look the same. Fluffy and happy!',
              brush: 'Both brushes are the same. That brush is just right!' },
    labels: { toothpaste: 'Tooth-\npaste', shampoo: 'Shampoo', flea: 'Flea\ndrops', toy: 'Toy', brush: 'Brush' },   // written under each tray product
    names: { ears: 'ears', teeth: 'teeth', eyes: 'eyes', paws: 'paws', coat: 'coat', tail: 'tail', toothpaste: 'toothpaste',
             shampoo: 'shampoo', flea: 'flea drops', toy: 'toy', brush: 'brush' },
  },

  bath: {
    // the overview: the dog on the mat and a shelf with three boards (two things each)
    layout: { matX: 172, matFeet: 130, bigGround: 58, shelfXs: [264, 293], boards: [46, 78, 110] },
    // the close-up scenes: tooth boxes [x, y, w, h], the claws (base centre + bottom, size, clear tip), the shower scene's dog, flea spots
    zoom: {
      teeth: [[64, 76, 30, 46], [100, 76, 30, 32], [136, 76, 30, 28], [172, 76, 30, 28], [208, 76, 30, 32], [244, 76, 30, 46]],
      nails: { bases: [[112, 100], [142, 84], [178, 84], [208, 100]], w: 12, h: 36, tip: 18 },
      dog: [122, 72],
      fleas: { spots: [[60, 72], [150, 66], [244, 72], [92, 120], [192, 130], [262, 126]], total: 6 },
    },
    order: ['toothbrush', 'clippers', 'shampoo', 'towel', 'comb', 'flea'],
    intro: "Bath time! Drag each thing from the shelf onto the right part of {name}. Start with the teeth and nails.",
    hint: 'Drag something from the shelf onto {name}.',
    wrong: "Not there! The {item} is for {name}'s {part}.",
    notYet: {
      shampoo: 'Shampoo comes after the teeth and nails.',
      towel: 'The towel comes after the shampoo and rinse.',
      comb: 'The flea comb comes after {name} is dry.',
      flea: 'Flea drops go on last, after the flea comb.',
      done: 'We already did that one!',
    },
    items: {
      toothbrush: { name: 'dog toothbrush', part: 'teeth', issue: 'teeth', cap: 'Brush the dirty teeth clean. Rub back and forth!',
                    line: 'Dog toothpaste and a gentle brush. Rub each dirty tooth clean!', title: 'Sparkly teeth',
                    after: 'Brushing a few times a week keeps teeth and gums healthy. Always use toothpaste made for dogs, never the kind made for people.' },
      clippers: { name: 'nail clippers', part: 'paws', issue: 'nails', cap: 'Clip only the clear tip. Never the pink part!',
                  line: 'Drag the clippers to each nail and snip just the clear tip.', title: 'Safe trimming',
                  quick: 'Not the pink part! That part has blood and feels pain. Only snip the clear tip.', quickShort: 'Ouch! Only the clear tip!',
                  after: 'Trim only the clear tip. The pink part, called the quick, has blood and nerves, and it hurts if it is cut.' },
      shampoo: { name: 'dog shampoo', part: 'coat', cap: 'Rub {name} all over to make lots of bubbles!', rinseCap: 'Wash all the bubbles off with the shower.',
                 line: 'Dog shampoo only! Rub {name} all over to make lots of bubbles.', rinseLine: 'So many bubbles! Now rinse every one of them off.',
                 title: 'Rinse well', after: "Rinse until every bubble is gone. Soap left on the skin makes a dog's skin dry and itchy." },
      towel: { name: 'towel', part: 'coat', cap: 'Rub {name} dry with the towel.', line: 'Rub {name} dry with the towel.',
               title: 'Dry and warm', after: 'Rub the coat dry with a towel. A dog that stays wet can get cold.' },
      comb: { name: 'flea comb', part: 'coat', issue: 'fleas', cap: 'Catch the fleas as they pop out. Tap them!',
              line: 'Fleas! Tap each one as it pops out of the fur.', title: 'Catching fleas',
              after: 'A flea comb catches the fleas it can reach, but more can hide in the fur. Flea drops keep them from coming back.' },
      flea: { name: 'flea drops', part: 'neck', line: "Flea drops go on the back of the neck, where {name} can't lick them off. Drag them onto the glowing spot!", title: 'Flea prevention',
              after: 'Monthly flea drops made for dogs keep fleas away. Always check that the label says it is for dogs.' },
    },
    hints: { drops: "Drag the flea drops onto the glowing spot on the back of {name}'s neck." },
    shower: 'Teeth and nails are done! Now for the shampoo.',
    dry: 'Squeaky clean! Time to dry {name} off.',
    fleas: 'Nice and dry! But wait, {name} is still itchy.',
    done: 'Dog shampoo, dog toothpaste, the right flea drops and a big chew toy. Now {name} has what they need!',
  },

  retry: {
    spot: "{name} got bored waiting. Compare the two pictures part by part. Let's try again!",
    bath: "{name} got cold and fed up. Drag each thing onto the right part of {name}. Let's try again!",
  },

  album: {
    title: 'Check-up Day',
    skills: [
      { icon: 'vet', label: 'Health check' },
      { icon: 'bath', label: 'Grooming' },
    ],
  },
};

// Level 3 (GAME_DESIGN.md section 7). Positions mirror WALK, PARK and the Z_* constants in tools/sprites.py. The walk and the greeting have no
// pointer cues or timed hints; the rest/water part of fetch has arrows, a task card and an idle hint.
export const LEVEL3 = {
  drainPerSec: 0.45,
  hintAfterMs: 15000,                                 // only the rest/water part of fetch sets a hint; the walk and the greeting never do
  outro: 'l3_end',

  walk: {
    layout: { width: 960, ground: 158, kidX: 56, hand: [35, -29], collar: [1, -25], slack: 54, tight: 68, gate: 868,
              distractions: [['squirrel', 330, 140], ['sandwich', 560, 161], ['cat', 752, 105]] },
    speed: 22,                                          // world px per second while holding
    intro: "Hold down anywhere to walk. If {name} pulls, let go and stop. We only walk when the leash is loose.",
    lunge: { squirrel: 'A squirrel!', sandwich: 'A dropped sandwich!', cat: 'A cat on the fence!' },
    pulled: { title: 'Stop when they pull', fact: 'If you keep walking when they pull, they learn that pulling works. Stop, and wait for a loose leash.' },
    stopped: 'Good stop! {name} sat down and the leash is loose. Hold to walk again.',
    pulledAgain: 'Let go when {name} pulls!',
    done: 'We made it to the park, and the leash stayed loose. Nice walking!',
  },

  fetch: {
    layout: { ground: 152, kidX: 60, dogX: 132, ball: [152, 150], shade: [4, 138, 84, 24], restX: 44, bowl: [262, 153],
              landFrom: 160, landPerPull: 3.2, maxPull: 40,
              // the three painted targets share the line the ball lands on: sheet size (w, h), centre (x, y), and how far off a landing may be
              // and still count (tol = half the drawn width, so a hit is a ball that lands on the ring)
              targets: [{ key: 'near', w: 56, h: 24, x: 184, y: 150, tol: 28 }, { key: 'mid', w: 46, h: 20, x: 236, y: 150, tol: 23 },
                        { key: 'far', w: 36, h: 16, x: 280, y: 150, tol: 18 }],
              fountain: [296, 120],
              // the fill scene: where the bowl, the button and the nozzle are, how many water levels, which levels are right, levels per second
              fill: { bowl: [128, 74], levels: 10, band: [6, 8], button: [60, 96], nozzle: [160, 52], rate: 2.6 } },
    tiredAfter: 4,                                      // fetches before the dog starts panting
    intro: 'Hit the glowing target with the ball! Drag back to aim, then let go. Keep an eye on {name} while you play.',
    cap: 'Hit the glowing target! Drag back to aim, then let go.',
    hit: 'Bullseye! +10',
    miss: 'Close! Aim for the glowing target.',
    stop: 'Rest',
    tooSoon: '{name} still has lots of energy! Throw the ball a few more times.',
    shade: 'Good call! {name} was panting hard. A rest in the shade helps.',
    water: 'Fresh water helps {name} cool down.',
    needWater: '{name} is resting. Now fill the coral bowl at the fountain.',
    needShade: 'Water helps! Now let {name} rest in the shade too.',
    flop: { title: 'Time for a rest!', fact: 'Panting hard and lying down mean your dog needs rest, shade and water now.' },
    flopLine: '{name} is too hot to play. Tap the shady tree, then fill the coral bowl at the fountain.',
    tip: { title: 'Hot days', fact: "On hot days, walk in the morning or evening. Test the pavement with the back of your hand: if you can't hold it there for 7 seconds, it's too hot for paws." },
    parkLine: "{name} is panting hard. That means it's time to rest. Let's go back to the park.",
    tasks: { rest: 'Rest in the shade', bowl: 'Fill the bowl', drink: 'Give water' },
    hints: { rest: 'Tap the shady tree so {name} can rest.', bowl: 'Drag the coral bowl to the fountain to fill it.', drink: 'Drag the full bowl to {name}.' },
    fill: {
      cap: 'Hold the button to fill the bowl to the green marks.',
      under: 'Not enough water. Fill it up to the green marks. Try again!',
      over: 'Too full! The water spilled. Fill it only up to the green marks.',
      done: 'Just right! Now take the bowl to {name}.',
      learn: 'A bowl filled just to the right level gives {name} plenty to drink and nothing spills.',
      empty: 'The bowl is empty. Fill it at the fountain first!',
    },
    done: '{name} is cool and happy again. Great job looking after them!',
  },

  greet: {
    samX: 200,
    hello: 'Can I pet your dog?!',
    step1: {
      question: 'Sam is running over! What do you say?',
      choices: [
        { id: 'come', icon: 'run', label: 'Sure, come here!', ok: false },
        { id: 'slow', icon: 'stop', label: 'Stop! Walk slowly, please.', ok: true },
      ],
      bad: 'Running at a dog can scare it. Ask people to walk up slowly and calmly.',
      good: 'Running at a dog can scare it, so a slow, calm walk is best.',
      again: "Let's ask Sam to try that again.",
      samSlow: "Okay! I'll walk slowly.",
    },
    step2: {
      question: 'Sam is here. Look at {name}. What should happen next?',
      choices: [
        { id: 'pet', icon: 'pet', label: 'Pet {name} right away', ok: false },
        { id: 'sniff', icon: 'sniff', label: 'Let {name} sniff your hand first', ok: true },
        { id: 'space', icon: 'space', label: 'Not today, {name} needs space', ok: false },
      ],
      calm: {
        pet: 'Petting right away can startle a dog. Let the dog sniff your hand first. A sniff is how dogs say hello.',
        sniff: 'A sniff is a dog\'s way of saying hello. {name} is wagging: that means "Nice to meet you!"',
        space: "It's always OK to say no, but look at {name}: a loose, wagging tail and a relaxed face. {name} is happy to say hello!",
      },
      stressed: {
        title: '{name} needs space',
        pet: "Look at {name}: licking lips, yawning, the whites of the eyes showing and a tucked tail. Those mean \"I'm uncomfortable\". Petting now could go wrong.",
        sniff: "Look at {name}: licking lips, yawning, the whites of the eyes showing and a tucked tail. Those mean \"I'm uncomfortable\". Not even a sniff right now.",
        space: "It's always OK to say no. Lip licking, yawning, whale eye and a tucked tail mean a dog is uncomfortable and needs space.",
      },
      samSniff: 'Hello, {name}! Here, sniff my hand.',
      samBye: 'Okay! Maybe next time. Bye, {name}!',
    },
    step3: {
      prompt: "Now drag Sam's hand onto {name}. Where do dogs like to be petted?",
      head: 'Many dogs don\'t like a hand coming over their head. The side of the neck or the chest is better.',
      chest: '{name} loves a scratch on the chest! Many dogs like that much more than a pat on the head.',
      headAgain: 'Not over the head! Try somewhere else.',
      samHappy: "{name} is so soft! Thank you!",
    },
    both: { title: 'Both sides!', fact: "When you meet a dog you don't know, ask the owner first, and let the dog sniff your hand." },
  },

  retry: {
    walk: "{name} pulled the whole way, and we ran out of time. Remember: stop when {name} pulls. Let's try again!",
    fetch: "{name} got too hot and tired. Watch for panting, slowing down and lying down, then rest in the shade with water. Let's try again!",
    greet: "{name} got overwhelmed. Read {name}'s body language and greet slowly. Let's try again!",
  },

  album: {
    title: 'Park Day',
    skills: [
      { icon: 'ball', label: 'Exercise safely' },
      { icon: 'pet', label: 'Safe greetings' },
    ],
  },
};

export const fill = (s, name) => s.replaceAll('{name}', name);
