// Ember Clash — tuning and fighter definitions. One file, one job: numbers only.
// The arena is a 1280x720 canvas; the floor sits at y = 620.
export const ARENA = {
  width: 1280,
  height: 720,
  floorY: 620,
  leftWall: 60,
  rightWall: 1220,
  gravity: 0.9,
  roundTime: 60,
  roundsToWin: 2,
};

// A move is data: reach in pixels, startup/active/recover frames, damage, push.
export const MOVES = {
  jab:   { reach: 78,  startup: 4,  active: 3,  recover: 8,  damage: 6,  push: 4,  hitstun: 12, blockstun: 7,  meter: 8 },
  heavy: { reach: 108, startup: 10, active: 4,  recover: 18, damage: 12, push: 11, hitstun: 20, blockstun: 12, meter: 14 },
  bolt:  { reach: 0,   startup: 12, active: 2,  recover: 20, damage: 8,  push: 6,  hitstun: 14, blockstun: 9,  meter: -50, speed: 9 },
};

// Fighters are original characters drawn from code, no borrowed art or names.
export const FIGHTERS = [
  {
    name: 'EMBER',
    title: 'the Spark Brawler',
    body: '#e5484d', trim: '#ffb224', dark: '#7a1f22',
    boltColor: '#ff6b35', boltName: 'FIREBALL',
    walk: 4.4, jump: -16.5, width: 64, height: 128,
    keys: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', heavy: 'KeyG', bolt: 'KeyH' },
    taunt: 'Burn bright, fall fast.',
  },
  {
    name: 'FROST',
    title: 'the Glacial Duelist',
    body: '#4cc2ff', trim: '#b8ecff', dark: '#1c4d7a',
    boltColor: '#7dd7ff', boltName: 'ICE BOLT',
    walk: 4.8, jump: -17.5, width: 60, height: 132,
    keys: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'KeyK', heavy: 'KeyL', bolt: 'KeyO' },
    taunt: 'Cold wins. Always.',
  },
];

// Ember walks a touch slower but hits a touch harder; Frost is quicker on her feet.
export const BALANCE_NOTE = 'jab trades into heavy; a blocked heavy still chips 1 hp; a bolt costs 50 meter.';
