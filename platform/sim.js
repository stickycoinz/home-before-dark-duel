/* Home Before Dark: Ten Seconds - fight simulation.
   Physics and the shared move table come from Home Before Dark V5; the fighters
   and their specials come from GRIME. World is 720 wide, portrait, y grows down. */
/* Phones and computers round sines and arctangents differently in the last digit. Two devices sharing one fight cannot,
   so the simulation brings its own, made only of sums, products and roots. */
var SimMath = (function (M) {
  'use strict';
  var H = M.PI / 2, o = {}; ['abs', 'max', 'min', 'floor', 'ceil', 'round', 'sign', 'sqrt'].forEach(function (k) { o[k] = M[k]; }); o.PI = M.PI;
  function s0(x) { var z = x * x; return x + x * z * (-1.66666666666666324348e-01 + z * (8.33333333332248946124e-03 + z * (-1.98412698298579493134e-04 + z * (2.75573137070700676789e-06 + z * (-2.50507602534068634195e-08 + z * 1.58969099521155010221e-10))))); }
  function c0(x) { var z = x * x; return 1 - z / 2 + z * z * (4.16666666666666019037e-02 + z * (-1.38888888888741095749e-03 + z * (2.48015872894767294178e-05 + z * (-2.75573143513906633035e-07 + z * (2.08757232129817482790e-09 + z * -1.13596475577881948265e-11))))); }
  function turn(x, q) { var n = M.round(x / H), y = x - n * H; q = ((n + q) % 4 + 4) % 4; return q === 0 ? s0(y) : q === 1 ? c0(y) : q === 2 ? -s0(y) : -c0(y); }
  function at(x) { var z = x * x; return x - x * z * (3.33333333333329318027e-01 + z * (-1.99999999998764832476e-01 + z * (1.42857142725034663711e-01 + z * (-1.11111104054623557880e-01 + z * (9.09088713343650656196e-02 + z * (-7.69187620504482999495e-02 + z * (6.66107313738753120669e-02 + z * (-5.83357013379057348645e-02 + z * (4.97687799461593236017e-02 + z * (-3.65315727442169155270e-02 + z * 1.62858201153657823623e-02)))))))))); }
  function atan(x) { var a = x < 0 ? -x : x, v = a < 0.4 ? at(a) : a > 2.4 ? H - at(1 / a) : H / 2 + at((a - 1) / (a + 1)); return x < 0 ? -v : v; }
  o.sin = function (x) { return turn(x, 0); }; o.cos = function (x) { return turn(x, 1); }; o.hypot = function (x, y) { return M.sqrt(x * x + y * y); };
  o.atan2 = function (y, x) { if (x === 0) return y > 0 ? H : y < 0 ? -H : 0; var v = atan(y / x); return x > 0 ? v : y >= 0 ? v + M.PI : v - M.PI; };
  return o;
})(Math);
var Sim = (function () {
  'use strict';
  var Math = SimMath;
  var W = 720, FLOOR = 900, STEP = 1 / 120, SHIFT = 10, TELL = 3, MORPH = 0.45;
  var AL = -330, AR = W + 330, KO = { l: -400, r: W + 400, t: -470, b: FLOOR + 400 }, HANG = 110;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); }, sign = Math.sign;
  var approach = function (x, y, a) { return x < y ? Math.min(x + a, y) : Math.max(x - a, y); };
  var mix = function (a, b, t) { return a + (b - a) * t; };
  var empty = function () { return { x: 0, aim: 0, jump: false, drop: false, attack: false, heavy: false, special: false, dash: false, block: false, grab: false }; };

  // [first active frame, active, recovery, reach, power, landing lag] at 60 Hz, from HBD V5.
  var MOVES = {
    jab: [4, 3, 11, 74, 0.07, 0], side: [6, 4, 15, 104, 0.25, 0], up: [5, 6, 16, 108, 0.2, 0], down: [7, 4, 17, 96, 0.18, 0],
    nair: [5, 7, 13, 86, 0.14, 8], fair: [8, 5, 17, 108, 0.34, 12], bair: [7, 4, 18, 106, 0.39, 12], uair: [6, 6, 13, 112, 0.19, 9], dair: [11, 5, 20, 110, 0.34, 15],
    dashAttack: [8, 6, 20, 110, 0.36, 0], smash: [13, 5, 24, 128, 0.77, 0], usmash: [10, 5, 23, 128, 0.72, 0], dsmash: [12, 5, 25, 114, 0.74, 0],
    airHeavy: [14, 5, 23, 124, 0.77, 16], airUpHeavy: [13, 5, 22, 124, 0.7, 15], airDownHeavy: [15, 5, 25, 124, 0.79, 18]
  };

  /* Specials: s/a/r = startup, active, recovery frames. shape: front | circle.
     vx/vy are set when the move goes active. multi = re-hit every n frames. */
  var FIGHTERS = {
    seamus: { trait: 'HOLD HIT: NOTHING STOPS YOUR SMASH', name: 'SEAMUS', tag: 'STEAM BOXER', run: 300, jump: 1.0, weight: 1.12, size: 1.08, pow: 1.014, reach: 1.0, col: '#ff8a3c',
      combo: { n: 'BOILERMAKER', link: { n: 'BODY HOOK', s: 6, a: 4, r: 16, reach: 120, pow: 0.08, shape: 'circle', hold: 1 }, end: { n: 'BOILERMAKER', s: 8, a: 6, r: 22, reach: 126, pow: 0.44, shape: 'circle', dir: 'up' } },
      specials: {
        side: { n: 'STEAM RUSH', s: 8, a: 17, r: 14, reach: 84, pow: 0.53, vx: 760, shape: 'front', hover: 1 },
        up: { n: 'PISTON UPPERCUT', s: 6, a: 13, r: 20, reach: 94, pow: 0.48, vy: -1040, vx: 130, shape: 'circle', dir: 'up', rec: 1 },
        down: { n: 'GAUNTLET SLAM', s: 13, a: 7, r: 24, reach: 142, pow: 0.57, shape: 'circle', plunge: 1 },
        super: { n: 'OVERDRIVE', s: 14, a: 52, r: 22, reach: 128, pow: 0.05, vx: 210, shape: 'front', multi: 6, final: 0.95, hover: 1, inv: 1 } } },
    akecheta: { trait: 'EVERY KICK CANCELS INTO ANOTHER, 3 TIMES', name: 'JILTO', tag: 'SHADOW KICKBOXER', run: 430, jump: 1.08, weight: 0.97, size: 1, pow: 0.992, reach: 1.02, col: '#35d6c4',
      combo: { n: 'SIXTH SHADOW', six: 1 },
      specials: {
        side: { n: 'SHADOW STEP', s: 7, a: 6, r: 15, reach: 98, pow: 0.44, tele: 185, shape: 'circle', hover: 1 },
        up: { n: 'RISING KNEE', s: 5, a: 14, r: 18, reach: 86, pow: 0.44, vy: -1080, vx: 230, shape: 'circle', dir: 'up', rec: 1 },
        down: { n: 'SPINNING BACKFIST', s: 8, a: 14, r: 15, reach: 104, pow: 0.16, shape: 'circle', multi: 7, final: 0.56 },
        super: { n: 'BLACKOUT', s: 12, a: 46, r: 18, reach: 122, pow: 0.05, shape: 'circle', multi: 6, final: 0.95, hunt: 1, hover: 1, inv: 1 } } },
    engineer: { trait: 'GRAVITY BOMBS: UP FLOATS, PRESS AGAIN TO SLAM', name: 'ENGINEER', tag: 'SCRAP INVENTOR', run: 340, jump: 1, weight: 1.08, size: 0.97, pow: 1.247, reach: 1.1, col: '#ffd23d',
      combo: { n: 'SHORT FUSE', link: { n: 'WRENCH HOOK', s: 6, a: 4, r: 15, reach: 122, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'SHORT FUSE', s: 7, a: 3, r: 18, reach: 0, pow: 0, shape: 'none', proj: { kind: 'gbomb', vx: 0, vy: 0, g: 0, r: 16, life: 3, dmg: 9, pow: 0.36, onFoe: 1 } } },
      specials: {
        side: { n: 'GRAVITY BOMB', s: 10, a: 3, r: 16, reach: 0, pow: 0, shape: 'none', proj: { kind: 'gbomb', vx: 500, vy: -300, g: 1350, r: 16, life: 3, dmg: 10, pow: 0.4 } },
        up: { n: 'JETPACK', s: 5, a: 26, r: 12, reach: 68, pow: 0.38, vy: -720, vx: 90, shape: 'circle', dir: 'down', rec: 1, thrust: 1 },
        down: { n: 'TURRET', s: 14, a: 2, r: 18, reach: 0, pow: 0, shape: 'none', turret: 1 },
        super: { n: 'SCRAP CANNON', s: 24, a: 4, r: 34, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, proj: { kind: 'rocket', vx: 560, vy: 0, g: 0, r: 54, life: 2.2, dmg: 32, pow: 1.05, home: 2.6 } } } },
    viktor: { trait: 'HUGE GRABS, BRUTAL THROWS: DODGE + HIT', name: 'VIKTOR', tag: 'WINTER GRAPPLER', run: 305, jump: 0.93, weight: 1.2, size: 1.2, pow: 1.257, reach: 0.96, col: '#8fb4ff',
      combo: { n: 'BEAR DRIVER', link: { n: 'FOREARM', s: 7, a: 4, r: 17, reach: 112, pow: 0.08, shape: 'circle', hold: 1 }, end: { n: 'BEAR DRIVER', s: 8, a: 6, r: 24, reach: 112, pow: 0.4, shape: 'circle', grab: 1, extra: -0.2 } },
      specials: {
        side: { n: 'IRON GRAB', s: 11, a: 9, r: 22, reach: 84, pow: 0.5, vx: 400, shape: 'front', grab: 1, hover: 1 },
        up: { n: 'BEAR LEAP', s: 8, a: 20, r: 18, reach: 90, pow: 0.49, vy: -960, vx: 300, shape: 'circle', dir: 'up', rec: 1 },
        down: { n: 'QUAKE STOMP', s: 15, a: 4, r: 24, reach: 100, pow: 0.52, shape: 'circle', plunge: 1, wave: 1 },
        super: { n: 'AVALANCHE', s: 20, a: 40, r: 22, reach: 0, pow: 0, shape: 'none', rocks: 1, inv: 1 } } },
    arcanist: { trait: 'HITS PLANT RUNES THAT EXPLODE AT ZERO', name: 'ARCANIST', tag: 'KEEPER OF THE LAST LIGHT', run: 325, jump: 1.04, weight: 0.97, size: 1.02, pow: 0.86, reach: 1.12, col: '#c98bff',
      combo: { n: 'VEIL CUT', link: { n: 'SIGIL PALM', s: 6, a: 4, r: 15, reach: 122, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'VEIL CUT', s: 9, a: 5, r: 18, reach: 122, pow: 0.4, shape: 'circle', behind: 1 } },
      specials: {
        side: { n: 'RUNE BOLT', s: 12, a: 3, r: 17, reach: 0, pow: 0, shape: 'none', proj: { kind: 'rune', vx: 330, vy: 0, g: 0, r: 15, life: 1.9, dmg: 9, pow: 0.28, home: 2.1 } },
        up: { n: 'BLINK', s: 7, a: 5, r: 15, reach: 82, pow: 0.36, tele: 40, teleY: -290, shape: 'circle', dir: 'up', rec: 1 },
        down: { n: 'GRAVITY WELL', s: 14, a: 2, r: 20, reach: 0, pow: 0, shape: 'none', proj: { kind: 'well', vx: 0, vy: 0, g: 0, r: 105, life: 2.4, dmg: 2, pow: 0, zone: 0.3, pull: 1, ahead: 130, final: 0.42 } },
        super: { n: 'ECLIPSE', s: 22, a: 4, r: 30, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, proj: { kind: 'eclipse', vx: 0, vy: 0, g: 0, r: 165, life: 1.5, dmg: 4, pow: 0.02, zone: 0.17, pull: 1, onFoe: 1, final: 1.0 } } } }
  };
  FIGHTERS.gourd = { trait: 'PLANT A SEED, THEN FIGHT BESIDE IT', name: 'GOURDON', tag: 'SEED WARLORD', run: 290, jump: 0.93, weight: 1.18, size: 1.18, pow: 1.49, reach: 1.1, col: '#a6d84a',
    combo: { n: 'HARVEST', link: { n: 'BACKHAND', s: 7, a: 4, r: 17, reach: 114, pow: 0.08, shape: 'circle', hold: 1 }, end: { n: 'HARVEST', s: 9, a: 6, r: 24, reach: 122, pow: 0.42, shape: 'circle', sow: 1 } },
    specials: {
      neutral: { n: 'SEED BLAST', s: 15, a: 3, r: 19, reach: 0, pow: 0, shape: 'none', hover: 1, aim: 1, ahead: 130, proj: { kind: 'bloom', vx: 0, vy: 0, g: 0, r: 88, life: 0.22, dmg: 0, pow: 0, final: 0.46 } },
      side: { n: 'OVERHEAD SLAM', s: 14, a: 6, r: 22, reach: 126, pow: 0.6, vx: 190, shape: 'front', feint: 1 },
      up: { n: 'ROOT GEYSER', s: 7, a: 17, r: 20, reach: 96, pow: 0.48, vy: -1010, vx: 170, shape: 'circle', dir: 'up', rec: 1 },
      down: { n: 'SOW', s: 10, a: 2, r: 15, reach: 0, pow: 0, shape: 'none', sow: 1, grows: 1 },
      super: { n: 'GIANT HARVEST', s: 27, a: 4, r: 32, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, aim: 1, ahead: 170, proj: { kind: 'bloom', vx: 0, vy: 0, g: 0, r: 165, life: 0.3, dmg: 0, pow: 0, final: 1.0 } } } };
  FIGHTERS.storm = { trait: 'SHOCK THEM, THEN HIT HARD TO CASH IT IN', name: 'KHARUN', tag: 'STORM KING', run: 340, jump: 1, weight: 1.07, size: 1.08, pow: 0.791, reach: 1.02, col: '#ff5470',
    combo: { n: 'THUNDERCLAP', link: { n: 'ROYAL BACKHAND', s: 6, a: 4, r: 16, reach: 116, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'THUNDERCLAP', s: 8, a: 6, r: 22, reach: 122, pow: 0.4, shape: 'circle' } },
    specials: {
      neutral: { n: 'THUNDER CALL', s: 14, a: 3, r: 18, reach: 0, pow: 0, shape: 'none', hover: 1, aim: 1, ahead: 150, col: { kind: 'bolt', w: 34, h: 1500, wait: 0.2, dmg: 8, pow: 0.36 } },
      side: { n: 'STORM RUSH', s: 8, a: 12, r: 16, reach: 86, pow: 0.44, vx: 780, shape: 'front', hover: 1, trail: 1 },
      up: { n: 'ASCEND', s: 5, a: 26, r: 14, reach: 78, pow: 0.34, vy: -620, shape: 'circle', dir: 'up', rec: 1, fly: 1 },
      down: { n: 'STORM WALL', s: 6, a: 15, r: 17, reach: 104, pow: 0.38, shape: 'circle', reflect: 1, hover: 1 },
      super: { n: 'WRATH OF THE SKY', s: 26, a: 4, r: 30, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, aim: 1, ahead: 170, col: { kind: 'bolt', w: 92, h: 1500, wait: 0.26, dmg: 12, pow: 0.9, sup: 1 } } } };
  FIGHTERS.pop = { trait: 'EVERY FIFTH HIT, THE CONFETTI GOES BANG', name: 'TILLY BANG', tag: 'PARTY MENACE', run: 410, jump: 1.06, weight: 1.03, size: 0.95, pow: 1.451, reach: 1.11, col: '#ff8fd8',
    combo: { n: 'SURPRISE!', link: { n: 'HONK', s: 5, a: 4, r: 15, reach: 116, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'SURPRISE!', s: 8, a: 5, r: 19, reach: 122, pow: 0.4, shape: 'circle', dir: 'up' } },
    specials: {
      neutral: { n: 'STICKY BOMB', s: 8, a: 3, r: 14, reach: 0, pow: 0, shape: 'none', hover: 1, sticky: 1 },
      side: { n: 'GLOVE GUN', s: 9, a: 4, r: 17, reach: 0, pow: 0, vx: -260, shape: 'none', proj: { kind: 'glove', vx: 700, vy: 0, g: 0, r: 21, life: 0.5, dmg: 11, pow: 0.47 } },
      up: { n: 'BAT SWING', s: 5, a: 14, r: 18, reach: 96, pow: 0.46, vy: -1060, vx: 210, shape: 'circle', dir: 'up', rec: 1 },
      down: { n: 'JACK IN THE BOX', s: 11, a: 2, r: 16, reach: 0, pow: 0, shape: 'none', box: 1 },
      super: { n: 'GRAND FINALE', s: 24, a: 4, r: 30, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, aim: 1, ahead: 170, proj: { kind: 'pile', vx: 0, vy: 0, g: 0, r: 160, life: 0.55, dmg: 0, pow: 0, final: 1.0 } } } };
  FIGHTERS.twins = { trait: 'TWO FIGHTERS! KEEP TUCK CLOSE', name: 'NIP AND TUCK', tag: 'SNOW DAY TWINS', run: 350, jump: 1.04, weight: 0.99, size: 0.95, pow: 0.897, reach: 1.02, col: '#dbe9ff',
    combo: { n: 'DOUBLE BONK', link: { n: 'BONK', s: 6, a: 4, r: 15, reach: 114, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'DOUBLE BONK', s: 8, a: 6, r: 20, reach: 118, pow: 0.36, shape: 'circle' } },
    specials: {
      neutral: { n: 'ICEBERG', s: 14, a: 3, r: 18, reach: 0, pow: 0, shape: 'none', hover: 1, aim: 1, ahead: 130, col: { kind: 'berg', w: 44, h: 150, wait: 0.16, dmg: 9, pow: 0.4 } },
      side: { n: 'HAMMER WHIRL', s: 8, a: 22, r: 16, reach: 92, pow: 0.12, vx: 330, shape: 'circle', multi: 7, final: 0.46, hover: 1 },
      up: { n: 'ROPE TOSS', s: 6, a: 14, r: 18, reach: 84, pow: 0.38, vy: -1120, vx: 200, shape: 'circle', dir: 'up', rec: 1, rope: 1 },
      down: { n: 'FROST BREATH', s: 10, a: 12, r: 18, reach: 118, pow: 0.1, shape: 'front', freeze: 1 },
      super: { n: 'WHITEOUT PEAK', s: 25, a: 4, r: 30, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, aim: 1, ahead: 160, col: { kind: 'berg', w: 115, h: 330, wait: 0.24, dmg: 12, pow: 0.9, sup: 1 } } } };
  FIGHTERS.cole = { trait: 'DOWN + SPECIAL CATCHES A HIT AND GIVES IT BACK', name: 'PAPA COLE', tag: 'CANE MASTER', run: 330, jump: 1, weight: 1.02, size: 1.02, pow: 1.055, reach: 1.08, col: '#e8a83c',
    combo: { n: 'OLD SCHOOL', link: { n: 'OPEN PALM', s: 5, a: 4, r: 15, reach: 116, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'OLD SCHOOL', s: 8, a: 5, r: 19, reach: 122, pow: 0.4, shape: 'circle' } },
    specials: {
      neutral: { n: 'CANE SWEEP', s: 7, a: 5, r: 14, reach: 116, pow: 0.24, shape: 'circle', dir: 'up' },
      side: { n: 'CHAIN PUNCHES', s: 7, a: 24, r: 14, reach: 98, pow: 0.1, vx: 330, shape: 'front', multi: 5, final: 0.46, hover: 1 },
      up: { n: 'CANE VAULT', s: 5, a: 13, r: 18, reach: 92, pow: 0.44, vy: -1080, vx: 240, shape: 'circle', dir: 'up', rec: 1 },
      down: { n: 'SOFT HANDS', s: 3, a: 22, r: 13, reach: 0, pow: 0, shape: 'none', parry: 1, hover: 1 },
      super: { n: 'A HUNDRED LESSONS', s: 14, a: 50, r: 22, reach: 126, pow: 0.05, vx: 220, shape: 'front', multi: 6, final: 0.95, hover: 1, inv: 1 } } };
  FIGHTERS.unit = { trait: 'BADLY HURT, IT STOPS FLINCHING AT QUICK HITS', name: 'UNIT TEN', tag: 'RELENTLESS MACHINE', run: 285, jump: 0.95, weight: 1.1, size: 1.12, pow: 0.769, reach: 1.02, col: '#ff4a3c',
    combo: { n: 'DECOMMISSION', link: { n: 'PISTON JAB', s: 6, a: 4, r: 16, reach: 114, pow: 0.08, shape: 'circle', hold: 1 }, end: { n: 'DECOMMISSION', s: 9, a: 6, r: 22, reach: 122, pow: 0.43, shape: 'circle' } },
    specials: {
      neutral: { n: 'SCATTER BLAST', s: 13, a: 3, r: 20, reach: 205, pow: 0.58, vx: -240, shape: 'front', blast: 1 },
      side: { n: 'SHOULDER CHARGE', s: 9, a: 17, r: 16, reach: 84, pow: 0.47, vx: 640, shape: 'front', hover: 1, armor: 1 },
      up: { n: 'ROCKET BOOTS', s: 6, a: 24, r: 14, reach: 78, pow: 0.4, vy: -720, shape: 'circle', dir: 'up', rec: 1, thrust: 1 },
      down: { n: 'TARGET LOCKED', s: 12, a: 6, r: 24, reach: 104, pow: 0.3, vx: 260, shape: 'front', grab: 1, extra: 0.04 },
      super: { n: 'END OF SERVICE', s: 16, a: 20, r: 26, reach: 124, pow: 0.95, vx: 520, shape: 'front', hover: 1, inv: 1 } } };
  FIGHTERS.tock = { trait: 'SKIPS BEHIND THEM, THEN STOPS THEIR CLOCK', name: 'TOCK', tag: 'TIME THIEF', run: 375, jump: 1.05, weight: 0.91, size: 1, pow: 0.859, reach: 1.02, col: '#8b7bff',
    combo: { n: 'LATE FEE', link: { n: 'FLICK', s: 5, a: 4, r: 15, reach: 116, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'LATE FEE', s: 9, a: 5, r: 18, reach: 122, pow: 0.4, shape: 'circle', behind: 1 } },
    specials: {
      neutral: { n: 'TIME SKIP', s: 9, a: 6, r: 15, reach: 98, pow: 0.32, shape: 'circle', hover: 1, behind: 1, range: 330 },
      side: { n: 'VITAL POINT', s: 10, a: 3, r: 17, reach: 0, pow: 0, shape: 'none', hover: 1, proj: { kind: 'palm', vx: 1500, vy: 0, g: 0, r: 24, life: 0.2, dmg: 9, pow: 0.42 } },
      up: { n: 'SKIPPED STEP', s: 6, a: 5, r: 15, reach: 84, pow: 0.38, tele: 40, teleY: -300, shape: 'circle', dir: 'up', rec: 1 },
      down: { n: 'STOLEN SECOND', s: 11, a: 4, r: 20, reach: 124, pow: 0.08, shape: 'circle', freeze: 1, hover: 1 },
      super: { n: 'THE TENTH SECOND', s: 18, a: 8, r: 24, reach: 140, pow: 0.95, shape: 'circle', hunt: 1, hover: 1, inv: 1 } } };
  FIGHTERS.morrow = { trait: 'HER BEASTS FIGHT WHILE SHE DOES', name: 'MORROW', tag: 'BESTIARY MAGE', run: 336, jump: 1.03, weight: 1, size: 1, pow: 1.09, reach: 1.06, col: '#5fe0b0',
    combo: { n: 'STAMPEDE', link: { n: 'PAGE TURN', s: 6, a: 4, r: 15, reach: 118, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'STAMPEDE', s: 9, a: 5, r: 19, reach: 122, pow: 0.38, shape: 'circle' } },
    specials: {
      neutral: { n: 'CALL WOLF', s: 11, a: 3, r: 16, reach: 0, pow: 0, shape: 'none', proj: { kind: 'wolf', vx: 470, vy: -60, g: 1500, r: 28, life: 1.25, dmg: 8, pow: 0.34, one: 1 } },
      side: { n: 'CALL HAWK', s: 10, a: 3, r: 16, reach: 0, pow: 0, shape: 'none', hover: 1, proj: { kind: 'hawk', vx: 520, vy: -150, g: 0, r: 20, life: 1.15, dmg: 7, pow: 0.32, home: 2.6 } },
      up: { n: 'GIANT MOTH', s: 6, a: 22, r: 14, reach: 84, pow: 0.36, vy: -780, shape: 'circle', dir: 'up', rec: 1, thrust: 1 },
      down: { n: 'CALL GOLEM', s: 14, a: 3, r: 18, reach: 0, pow: 0, shape: 'none', golem: 1 },
      super: { n: 'DRAGON OF PAGE TEN', s: 24, a: 4, r: 32, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, proj: { kind: 'dragon', vx: 880, vy: 0, g: 0, r: 78, life: 0.95, dmg: 12, pow: 0.9, ahead: -120 } } } };
  FIGHTERS.kora = { trait: 'SPEAR PULLS THEM IN, SHIELD SENDS SHOTS BACK', name: 'KORA', tag: 'SHIELD OF THE PASS', run: 365, jump: 1.02, weight: 1.14, size: 1.05, pow: 1.333, reach: 1.1, col: '#e0483c',
    combo: { n: 'HOLD THE LINE', link: { n: 'SHIELD EDGE', s: 6, a: 4, r: 15, reach: 116, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'HOLD THE LINE', s: 8, a: 6, r: 20, reach: 124, pow: 0.41, shape: 'circle' } },
    specials: {
      neutral: { n: 'CHAIN SPEAR', s: 11, a: 3, r: 18, reach: 0, pow: 0, shape: 'none', hover: 1, proj: { kind: 'spear', vx: 980, vy: 0, g: 0, r: 18, life: 0.32, dmg: 6, pow: 0.1 } },
      side: { n: 'SHIELD RUSH', s: 8, a: 16, r: 16, reach: 86, pow: 0.46, vx: 720, shape: 'front', hover: 1, reflect: 1 },
      up: { n: 'RISING SPEAR', s: 5, a: 13, r: 19, reach: 104, pow: 0.45, vy: -1080, vx: 170, shape: 'circle', dir: 'up', rec: 1 },
      down: { n: 'SHIELD SLAM', s: 11, a: 6, r: 21, reach: 134, pow: 0.5, shape: 'circle', plunge: 1 },
      super: { n: 'THE LAST STAND', s: 15, a: 22, r: 26, reach: 126, pow: 0.95, vx: 560, shape: 'front', hover: 1, inv: 1 } } };
  FIGHTERS.scope = { trait: 'HOLD SPECIAL TO SHOOT, THEN AIM WITH THE STICK', name: 'DOT DEADEYE', tag: 'FOAM COMMANDO', run: 390, jump: 1.03, weight: 1.12, size: 0.98, pow: 1.223, reach: 1.02, col: '#ff8a2a',
    combo: { n: 'DOUBLE TAP', link: { n: 'STOCK SMACK', s: 5, a: 4, r: 15, reach: 114, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'DOUBLE TAP', s: 8, a: 5, r: 19, reach: 122, pow: 0.4, shape: 'circle' } },
    specials: {
      neutral: { n: 'RAPID FIRE', s: 5, a: 2, r: 9, reach: 0, pow: 0, shape: 'none', gun: 1 },
      side: { n: 'SLIDE KICK', s: 6, a: 15, r: 13, reach: 82, pow: 0.36, vx: 740, shape: 'front', dir: 'up' },
      up: { n: 'ROCKET JUMP', s: 7, a: 7, r: 20, reach: 98, pow: 0.42, vy: -1190, vx: 230, shape: 'circle', rec: 1, boom: 1 },
      down: { n: 'FRAG GRENADE', s: 9, a: 3, r: 15, reach: 0, pow: 0, shape: 'none', proj: { kind: 'nade', vx: 400, vy: -290, g: 1300, r: 96, life: 1.1, dmg: 0, pow: 0, final: 0.45 } },
      super: { n: 'AIRSTRIKE', s: 28, a: 4, r: 28, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, aim: 1, ahead: 180, col: { kind: 'strike', w: 100, h: 1500, wait: 0.3, dmg: 12, pow: 0.9, sup: 1 } } } };
  FIGHTERS.wick = { trait: 'SPELLS GO FIRE, FROST, FLOAT, IN THAT ORDER', name: 'BARNABY WICK', tag: 'WAND DROPOUT', run: 358, jump: 1.05, weight: 1.07, size: 0.97, pow: 1.115, reach: 1.04, col: '#ffcf5a',
    combo: { n: 'DETENTION', link: { n: 'WAND TAP', s: 6, a: 4, r: 15, reach: 116, pow: 0.07, shape: 'circle', hold: 1 }, end: { n: 'DETENTION', s: 8, a: 5, r: 19, reach: 122, pow: 0.39, shape: 'circle', dir: 'up' } },
    specials: {
      neutral: { n: 'THREE SPELLS', s: 9, a: 3, r: 15, reach: 0, pow: 0, shape: 'none', hover: 1, proj: { kind: 'spell', vx: 610, vy: 0, g: 0, r: 16, life: 0.85, dmg: 8, pow: 0.36 } },
      side: { n: 'SHOVE CHARM', s: 9, a: 6, r: 17, reach: 158, pow: 0.44, shape: 'front', hover: 1 },
      up: { n: 'BROOMSTICK', s: 5, a: 27, r: 13, reach: 78, pow: 0.32, vy: -620, shape: 'circle', dir: 'up', rec: 1, fly: 1 },
      down: { n: 'LANTERN CHARM', s: 6, a: 16, r: 17, reach: 108, pow: 0.36, shape: 'circle', reflect: 1, hover: 1 },
      super: { n: 'THE GREAT OWL', s: 24, a: 4, r: 30, reach: 0, pow: 0, shape: 'none', hover: 1, inv: 1, proj: { kind: 'owl', vx: 720, vy: 0, g: 0, r: 66, life: 1.15, dmg: 12, pow: 0.9, home: 1.7, ahead: -60 } } } };
  var ORDER = ['seamus', 'akecheta', 'engineer', 'viktor', 'arcanist', 'gourd', 'storm', 'pop', 'twins', 'cole', 'unit', 'tock', 'morrow', 'kora', 'scope', 'wick'], NEW = { cole: 1, unit: 1, tock: 1, morrow: 1, kora: 1, scope: 1, wick: 1 };

  // Ten streets. p = [x, y, width, type].
  var S = 'street';
  // the fifth entry makes a platform travel: [how far across, how far down, seconds there and back]
  var MAPS = [
    { id: 'maple', name: 'MAPLE STREET', rule: "FIGHT!", p: [[-140, 900, 1000, S], [-10, 742, 210, 'garage'], [520, 742, 210, 'garage'], [250, 590, 220, 'tower']] },
    { id: 'lava', name: 'LAVA STREET', rule: "STAY OFF THE ROAD", p: [[-140, 900, 1000, S], [-90, 760, 200, 'deck'], [610, 760, 200, 'deck'], [255, 700, 210, 'van'], [80, 550, 160, 'wing', [80, 0, 5]], [480, 550, 160, 'wing', [-80, 0, 5]]] },
    { id: 'trees', name: 'TREETOPS', rule: "DON'T LOOK DOWN", p: [[-160, 800, 280, 'tree'], [600, 800, 280, 'tree'], [225, 830, 270, 'tree'], [60, 610, 170, 'wing', [0, 70, 4.5]], [490, 610, 170, 'wing', [0, -70, 4.5]], [275, 460, 170, 'wing', [110, 0, 6]]] },
    { id: 'moon', name: 'MOONLIGHT', rule: "LOW GRAVITY", p: [[-60, 900, 840, S], [-190, 720, 170, 'wing', [0, 70, 6]], [740, 720, 170, 'wing', [0, -70, 6]], [265, 570, 190, 'wing', [150, 0, 7]]] },
    { id: 'rush', name: 'RUSH HOUR', rule: "JUMP THE BUS", p: [[-190, 900, 1100, S], [-60, 725, 190, 'deck'], [590, 725, 190, 'deck'], [265, 590, 190, 'wing', [130, 0, 6]]] },
    { id: 'flood', name: 'FLASH FLOOD', rule: "GET ABOVE THE WATER", p: [[-140, 900, 1000, S], [-100, 745, 210, 'garage'], [610, 745, 210, 'garage'], [260, 620, 200, 'tower'], [40, 480, 150, 'wing', [0, 50, 5]], [530, 480, 150, 'wing', [0, -50, 5]]] },
    { id: 'sun', name: 'SUNNY SIDE', rule: "DODGE THE BEAM", p: [[-140, 900, 1000, S], [40, 735, 220, 'garage'], [460, 735, 220, 'garage'], [275, 570, 170, 'wing', [180, 0, 6]]] },
    { id: 'gale', name: 'GALE WARNING', rule: "HOLD YOUR GROUND", p: [[-60, 900, 840, S], [-130, 740, 180, 'deck'], [670, 740, 180, 'deck'], [270, 600, 180, 'wing', [0, 60, 5]]] },
    { id: 'bounce', name: 'BACKYARDS', rule: "BOUNCE!", p: [[-160, 900, 250, S], [100, 900, 150, 'tramp'], [260, 900, 200, S], [470, 900, 150, 'tramp'], [630, 900, 250, S], [90, 590, 170, 'wing'], [460, 590, 170, 'wing'], [275, 430, 170, 'wing', [140, 0, 6]]] },
    { id: 'snow', name: 'SNOW DAY', rule: "SLIPPERY!", p: [[-140, 900, 1000, S], [-40, 745, 230, 'garage'], [530, 745, 230, 'garage'], [265, 590, 190, 'wing', [140, 0, 6]]] }
  ];

  var CARDS = [
    { id: 'last', name: 'LAST CALL', desc: 'Hit 40% harder in the last 3 seconds before every change.', clock: 1 },
    { id: 'early', name: 'EARLY BIRD', desc: 'Move faster and hit harder for 3 seconds after every change.', clock: 1 },
    { id: 'fresh', name: 'FRESH START', desc: 'Every change heals 14 damage.', clock: 1 },
    { id: 'after', name: 'AFTERSHOCK', desc: 'Every change blasts nearby rivals away from you.', clock: 1 },
    { id: 'encore', name: 'ENCORE', desc: 'Every change fills a third of your super.', clock: 1 },
    { id: 'tenth', name: 'TENTH HIT', desc: 'Every tenth hit you land is enormous.', clock: 1 },
    { id: 'screen', name: 'SUNSCREEN', desc: 'Lava, water, beams and buses cannot hurt you.' },
    { id: 'snooze', name: 'SNOOZE BUTTON', desc: 'Start every fight with one extra life.' },
    { id: 'jump', name: 'MOON SHOES', desc: 'Gain a third jump.' },
    { id: 'push', name: 'BIG HANDS', desc: 'Your hits send rivals 20% farther.' },
    { id: 'speed', name: 'SUGAR RUSH', desc: 'Run 20% faster.' },
    { id: 'heavy', name: 'HEAVY BOOTS', desc: 'Take 20% less knockback.' },
    { id: 'quick', name: 'ROLLER SKATES', desc: 'Dodge twice as often.' },
    { id: 'reach', name: 'LONG ARMS', desc: 'Your attacks reach 25% farther.' }
  ];

  function Game(o) {
    this.seed = (o.seed >>> 0) || 1; this.time = 0; this.phase = 'ready'; this.events = []; this.proj = []; this.plats = [];
    this.skill = o.skill === undefined ? 0.5 : o.skill; this.bots = o.bots || [false, true]; this.winner = -1;
    this.fair = !!o.fair; this.ticks = 0; this.bag = []; this.shifts = 0; this.mt = 0; this.map = MAPS[0]; this.wind = 0; this.water = 2000; this.lava = 0; this.bus = null; this.beam = null; this.drops = []; this.orb = null; this.plan = this.schedule();
    var self = this;
    this.map.p.forEach(function (a) { self.plats.push(mk(a)); });
    this.next = this.draw();
    this.players = o.who.map(function (id, i) {
      var perks = (o.perks && o.perks[i]) || [], x = i ? 610 : 110;
      return { i: i, id: id, f: FIGHTERS[id], perks: perks, x: x, y: 742, vx: 0, vy: 0, face: i ? -1 : 1, ground: null, lives: (o.lives || 3) + (perks.indexOf('snooze') >= 0 ? 1 : 0),
        heat: 0, meter: 0, hits: 0, dealt: 0, dead: 0, stun: 0, flash: 0, tumble: 0, move: null, tap: null, wind: false, charge: 0, pend: null, buf: null, landLag: 0, dash: 0, dashCD: 0, inv: 0, guard: 100, block: false, guardLock: 0,
        grip: null, gripBy: -1, gripRot: 0, noGrab: 0, grabT: 0, grabCD: 0, held: -1, jumps: 1, recUsed: false, coyote: 0, jbuf: 0, drop: 0, hang: null, hangCD: 0, hangN: 0, bob: 0, land: 0, prev: empty(), koBy: -1, slow: 0, hzCD: 0, di: 0, airT: 0,
        ai: { t: 0, plan: empty(), hold: 0, atk: 0.8, dodge: 0, r: 0 } };
    });
    this.players.forEach(function (p) { p.ground = self.plats[p.i ? 2 : 1]; if (p.perks.indexOf('jump') >= 0) p.jumps = 2; });
  }
  function mk(a) { return { x: a[0], y: a[1], w: a[2], t: a[3], dx: 0, dy: 0, from: null, to: null, dead: 0, born: 1, bx: a[0], by: a[1], mv: a[4] || null }; }

  var G = Game.prototype;
  G.rand = function () { var s = this.seed; s ^= s << 13; s ^= s >>> 17; s ^= s << 5; this.seed = s >>> 0; return this.seed / 4294967296; };
  G.pick = function (a) { return a[Math.floor(this.rand() * a.length)]; };
  G.ev = function (k, o) { o = o || {}; o.k = k; this.events.push(o); };
  G.has = function (p, id) { return p.perks.indexOf(id) >= 0; };
  G.foe = function (p) { return this.players[1 - p.i]; };
  var FAIR = ['maple', 'trees', 'rush', 'bounce', 'moon', 'lava', 'snow', 'flood']; // the same streets in the same order every match
  G.draw = function () {
    if (this.fair) { var fid = FAIR[(this.shifts + 1) % FAIR.length]; return MAPS.filter(function (m) { return m.id === fid; })[0]; }
    if (!this.bag.length) { this.bag = MAPS.filter(function (m) { return m.id !== 'maple' || this.shifts > 3; }, this); if (this.force) this.bag = this.force.map(function (id) { return MAPS.find(function (m) { return m.id === id; }); });
      else for (var i = this.bag.length - 1; i > 0; i--) { var j = Math.floor(this.rand() * (i + 1)), t = this.bag[i]; this.bag[i] = this.bag[j]; this.bag[j] = t; } }
    var m = this.bag.pop(); if (m === this.map && this.bag.length) { var o = this.bag.pop(); this.bag.push(m); m = o; }
    return m;
  };

  // Something is always on its way: strikes from the sky and one piece of sunfire per street.
  G.schedule = function () {
    if (this.fair) return [];
    if (!this.shifts) return [[3, 'orb'], [5.6, 'drop', 2]];
    return { lava: 1, rush: 1, flood: 1, sun: 1, gale: 1 }[this.map.id] ? [[3.4, 'orb']] : [[3, 'orb'], [5.4, 'drop', 2]];
  };
  G.happen = function (shock) {
    var self = this, d = STEP; while (this.plan.length && this.mt >= this.plan[0][0]) { var e = this.plan.shift(), al = this.players.filter(function (p) { return !p.dead; });
      if (e[1] === 'orb') { this.orb = { x: 20 + this.rand() * 680, y: -160, t: 0 }; this.ev('orbdrop', { x: this.orb.x }); }
      else { var x = al.length ? this.pick(al).x : 360, gap = 170 + this.rand() * 60, dir = x > 360 ? -1 : 1; for (var i = 0; i < e[2]; i++) this.drops.push({ x: clamp(x + dir * i * gap, AL + 40, AR - 40), t: -0.16 * i, kind: this.map.id }); this.ev('omen', {}); } }
    this.drops.forEach(function (q) { q.t += d; q.y = 980; self.plats.forEach(function (a) { if (!a.dead && q.x > a.x && q.x < a.x + a.w && a.y < q.y) q.y = a.y; });
      if (q.t >= 1.05 && !q.done) { q.done = 1; self.ev('strike', { x: q.x, y: q.y, kind: q.kind }); self.players.forEach(function (p) { if (Math.abs(p.x - q.x) < 78 && Math.abs(p.y - 20 - q.y) < 96) shock(p, 12, sign(p.x - q.x || 1) * 420, -720, 'drop'); }); } });
    this.drops = this.drops.filter(function (q) { return !q.done; });
    if (this.orb) { var o = this.orb, fl = 1100; o.t += d; this.plats.forEach(function (a) { if (!a.dead && o.x > a.x - 10 && o.x < a.x + a.w + 10 && a.y - 48 >= o.y - 4 && a.y < fl) fl = a.y; }); if (fl > 1000) o.x += (360 - o.x) * d; o.y = Math.min(o.y + 250 * d, Math.max(o.y, Math.min(fl - 48, 850)));
      this.players.forEach(function (p) { if (self.orb && !p.dead && Math.hypot(p.x - o.x, p.y - 45 - o.y) < 62) { p.hot = 5; self.orb = null; self.ev('orb', { i: p.i, x: o.x, y: o.y }); } }); if (this.orb && o.t > 8) this.orb = null; }
  };

  // The big moment: every ten seconds the whole street rearranges under everyone.
  G.shift = function () {
    var self = this, old = this.plats.filter(function (a) { return !a.dead; });
    this.shifts++; this.map = this.next; this.mt = 0; this.plan = this.schedule(); this.drops = []; this.orb = null; this.wind = 0; this.water = 2000; this.lava = 0; this.bus = null; this.beam = null;
    // the old street falls away and the new one drops in, piece by piece
    old.forEach(function (q) { q.dead = 0.001; });
    this.map.p.forEach(function (a, i) { var n = mk(a); n.born = -0.1 * i; self.plats.push(n); });
    this.proj.forEach(function (q) { if (q.kind === 'turret' || q.kind === 'golem') q.life = 0; if (q.stop) { q.stop = 0; q.g = 1150; q.vy = -300; } if (q.kind === 'sprout' && !q.boom && !q.on) { q.vy = -560; q.leap = 0.5; q.bit = 1; q.wait = 0; } });
    this.next = this.draw();
    this.ev('shift', { map: this.map });
    this.players.forEach(function (q) { var n = q.marks || 0, p = self.foe(q); q.marks = 0; if (!n || q.dead) return; self.ev('runes', { x: q.x, y: q.y - 45, i: p.i, n: n }); q.inv = 0; self.hurt(q, p, (sign(q.x - p.x) || 1) * 0.5, -1, 2 + n * 3, 0.08 + n * 0.09, { far: 1, rune: 1 }); });
    this.players.forEach(function (p) {
      if (p.dead) return;
      if (p.stun <= 0) { p.vy = self.map.id === 'moon' ? -700 : -1100; p.ground = null; p.coyote = 0; p.recUsed = false; p.jumps = Math.max(1, p.jumps); p.dash = 0; p.landLag = 0; p.airT = 1; }
      p.meter = Math.min(100, p.meter + (self.has(p, 'encore') ? 45 : 12));
      if (self.has(p, 'fresh')) p.heat = Math.max(0, p.heat - 14);
      if (self.has(p, 'after')) { var q = self.foe(p); self.ev('blast', { x: p.x, y: p.y - 40, i: p.i }); if (!q.dead && Math.hypot(q.x - p.x, q.y - p.y) < 210) self.hurt(q, p, sign(q.x - p.x) || 1, -0.5, 9, 0.4); }
    });
  };

  G.tick = function (inputs) {
    if (this.phase !== 'fight') return;
    var self = this, d = STEP;
    this.time += d; this.mt += d;
    if (this.mt >= SHIFT) this.shift();
    this.plats.forEach(function (a) {
      var ox = a.x, oy = a.y; if (a.mv && !a.dead) { var tr = Math.sin(self.mt * 2 * Math.PI / a.mv[2]); a.x = a.bx + a.mv[0] * tr; a.y = a.by + a.mv[1] * tr; }
      if (a.to) { a.m = Math.min(1, a.m + d / MORPH); var e = a.m * a.m * (3 - 2 * a.m); a.x = a.from[0] + (a.to[0] - a.from[0]) * e; a.y = a.from[1] + (a.to[1] - a.from[1]) * e; a.w = a.from[2] + (a.to[2] - a.from[2]) * e; if (a.m >= 1) a.to = null; }
      if (a.born < 1) { a.born = Math.min(1, a.born + d / MORPH); if (a.born >= 1) self.ev('slam', { x: a.x + a.w / 2, y: a.y, w: a.w, big: a.t === S }); }
      if (a.dead) a.dead += d;
      a.dx = a.x - ox; a.dy = a.y - oy;
    });
    this.plats = this.plats.filter(function (a) { return a.dead < 0.6; });
    this.hazards(); var turn = this.fair && this.ticks++ % 2 ? [this.players[1], this.players[0]] : this.players; // nobody always strikes first
    turn.forEach(function (p) {
      if (p.dead) { p.dead -= d; if (p.dead <= 0 && p.lives > 0) self.respawn(p); return; }
      self.move(p, self.bots[p.i] ? self.bot(p) : (inputs && inputs[p.i]) || empty());
    });
    turn.forEach(function (p) { if (!p.dead && p.move) self.strike(p); });
    this.projectiles();
    this.players.forEach(function (p) { if (!p.dead && p.lives > 0 && (p.x < KO.l || p.x > KO.r || p.y > KO.b || (p.y < KO.t && p.tumble > 0))) self.ko(p); });
  };

  G.respawn = function (p) {
    p.dead = 0; p.x = W / 2 + (p.i ? 70 : -70); p.y = 330; p.vx = p.vy = 0; p.heat = 0; p.marks = 0; p.hot = 0; p.stun = 0; p.tumble = 0; p.inv = 2.2; p.move = null; p.wind = false; p.guard = 100; p.ground = null; p.recUsed = false; p.jumps = this.has(p, 'jump') ? 2 : 1; p.face = p.i ? -1 : 1;
    this.ev('spawn', { i: p.i, x: p.x, y: p.y });
  };
  G.ko = function (p) {
    p.lives--; p.dead = 1.1; p.hang = null; p.hangN = 0; p.move = null; p.wind = false; p.grip = null; p.gripBy = -1; p.gripRot = 0;
    var bz = p.buzz !== undefined && this.time - p.buzz < 2; p.buzz = -9; if (bz) { var by = this.foe(p); by.meter = Math.min(100, by.meter + 50); by.buzzers = (by.buzzers || 0) + 1; }
    this.ev('ko', { buzz: bz, last: p.lives <= 0, i: p.i, x: clamp(p.x, AL + 20, AR - 20), y: clamp(p.y, -200, FLOOR + 60) });
    if (p.lives <= 0) { p.dead = 1e9; this.winner = 1 - p.i; this.phase = 'over'; this.ev('win', { i: this.winner }); }
  };

  G.hazards = function () {
    var self = this, t = this.mt, id = this.map.id, d = STEP;
    var shock = function (p, dmg, vx, vy, k) { if (p.dead || p.inv > 0 || p.hzCD > 0 || self.has(p, 'screen')) return; p.hzCD = 0.5; p.heat = Math.min(250, p.heat + dmg); p.vx = vx; p.vy = vy; p.ground = null; p.move = null; p.wind = false; p.stun = 0.22; p.flash = 0.15; p.recUsed = false; p.jumps = Math.max(1, p.jumps); self.ev('burn', { i: p.i, x: p.x, y: p.y - 30, kind: k }); };
    this.happen(shock);
    if (id === 'lava') {
      this.lava = t < 1.6 ? 1 : 2;
      if (this.lava === 2) this.players.forEach(function (p) { if (p.ground && p.ground.t === S) shock(p, 13, p.vx * 0.5, -900, 'lava'); });
    }
    if (id === 'flood') {
      this.water = 960 - 235 * clamp((t - 1.2) / 2, 0, 1) * clamp((10.2 - t) / 1, 0, 1);
      this.players.forEach(function (p) { p.slow = p.y - 20 > self.water && !self.has(p, 'screen') ? 1 : 0; if (p.slow && !p.dead && !p.inv) { p.heat = Math.min(250, p.heat + d * 9); if (Math.floor((p.heat - d * 9) / 5) !== Math.floor(p.heat / 5)) self.ev('wet', { x: p.x, y: self.water, i: p.i }); } });
    } else this.players.forEach(function (p) { p.slow = 0; });
    if (id === 'gale') { var q = (t + 0.6) % 3.3; this.windTell = Math.floor((t + 0.6) / 3.3) % 2 ? -1 : 1; this.wind = q > 1 ? this.windTell : 0; }
    if (id === 'rush') {
      if (!this.bus && ((t > 1 && t < 1.1) || (t > 5.2 && t < 5.3))) { this.bus = { dir: this.fair ? (t < 3 ? 1 : -1) : this.rand() < 0.5 ? 1 : -1, t: 0, x: -2000, hit: {} }; this.ev('honk', { dir: this.bus.dir }); }
      if (this.bus) { var b = this.bus; b.t += d; b.x = W / 2 + b.dir * ((b.t - 1.1) * 1200 - 880);
        if (b.t > 1.1) this.players.forEach(function (p) { if (!b.hit[p.i] && Math.abs(p.x - b.x) < 150 && p.y > FLOOR - 118 && p.y < FLOOR + 40) { b.hit[p.i] = 1; shock(p, 20, b.dir * 560, -860, 'bus'); } });
        if (b.t > 2.6) this.bus = null; }
    }
    if (id === 'sun') {
      if (!this.beam && [0.9, 3.7, 6.5].some(function (k) { return t > k && t < k + 0.05; })) { var a = this.players.filter(function (p) { return !p.dead; }); if (a.length) { this.beam = { x: this.pick(a).x, t: 0 }; this.ev('warn', { x: this.beam.x }); } }
      if (this.beam) { var m = this.beam; m.t += d; if (m.t >= 1.15 && m.t - d < 1.15) this.ev('zap', { x: m.x });
        if (m.t >= 1.15 && m.t < 1.6) this.players.forEach(function (p) { if (Math.abs(p.x - m.x) < 68) shock(p, 22, sign(p.x - m.x || 1) * 420, -900, 'beam'); });
        if (m.t > 1.8) this.beam = null; }
    }
  };

  var AIR = { nair: 1, fair: 1, bair: 1, uair: 1, dair: 1 }, AUTO = ['jab', 'side', 'down', 'side', 'up', 'side'];
  var LIGHT = { jab: 1, side: 1, up: 1, down: 1, dashAttack: 1 };
  G.hurt = function (q, p, ax, ay, dmg, pow, o) {
    o = o || {};
    if (q.dead || q.inv > 0 || this.phase !== 'fight') return false;
    var late = this.mt > SHIFT - TELL && this.has(p, 'last'), early = this.mt < 3 && this.has(p, 'early'), ten = false, light = this.mt > SHIFT - TELL;
    dmg *= p.f.pow * (late ? 1.25 : 1) * (early ? 1.25 : 1) * (light ? 1.15 : 1) * (p.hot > 0 ? 1.3 : 1);
    if (q.block && !o.grab && (q.x - p.x) * q.face <= 8) {
      q.guard = Math.max(0, q.guard - (12 + dmg * 1.1)); q.vx = ax * (90 + pow * 90); q.flash = 0.08;
      if (q.guard <= 0) { q.block = false; q.guardLock = 1.5; q.stun = 0.9; this.ev('break', { i: q.i, x: q.x, y: q.y - 50 }); } else this.ev('block', { i: q.i, x: q.x, y: q.y - 45 });
      return true;
    }
    if (o.chip) { q.heat = Math.min(250, q.heat + dmg); p.dealt += dmg; p.meter = Math.min(100, p.meter + dmg * 0.85); q.meter = Math.min(100, q.meter + dmg * 0.35); q.flash = 0.05; q.vx += sign(ax) * 26; this.ev('chip', { i: p.i, x: q.x, y: q.y - 45, dir: sign(ax) }); return true; }
    if (q.move && q.move.sp && q.move.sp.parry && q.move.phase === 'on' && !o.grab && !o.sup && q.gripBy < 0) { // Papa Cole was waiting for that
      q.inv = 0.35; q.face = sign(p.x - q.x) || q.face; this.ev('parry', { i: q.i, x: q.x + q.face * 30, y: q.y - 50 }); if (!o.far && Math.hypot(p.x - q.x, p.y - q.y) < 170 && p.gripBy < 0 && !p.grip) { q.move.tick = Math.max(q.move.tick, 42); p.inv = 0; this.hurt(p, q, q.face, -0.35, 6 + dmg * 0.6, 0.3 + Math.min(0.2, pow * 0.4), { key: 'counter' }); } else q.meter = Math.min(100, q.meter + 8); return true; }
    if (q.id === 'unit' && !o.grab && !o.sup && q.stun <= 0 && (q.move && q.move.sp && q.move.sp.armor && q.move.phase !== 'end' && pow < 0.6 || q.heat > 80 && !q.tough && (LIGHT[o.nm] || AIR[o.nm] || pow < 0.2))) { if (!(q.move && q.move.sp && q.move.sp.armor)) q.tough = 2.5; q.heat = Math.min(250, q.heat + dmg * 0.8); p.dealt += dmg * 0.8; q.flash = 0.06; q.inv = 0.08; this.ev('armor', { i: q.i, x: q.x, y: q.y - 45 }); return true; }
    if (q.id === 'seamus' && !o.grab && !o.sup && !o.rune && pow < 0.5 && (q.wind || q.move && q.move.heavy && q.move.phase === 'start')) { q.heat = Math.min(250, q.heat + dmg * 0.7); q.flash = 0.06; q.inv = 0.08; this.ev('armor', { i: q.i, x: q.x, y: q.y - 45 }); return true; }
    if (o.sup && !o.scene && !p.dead && this.startScene(p, q, ax)) return true;
    var held = q.stun > 0 && q.koBy === p.i, mk = o.key || o.nm || '', st = 0;
    if (!held) { p.used = {}; p.airn = p.gn = 0; p.lift1 = 0; if (p.move) { p.used[p.move.heavy ? 'heavy' : p.move.name] = 1; if (AIR[p.move.name]) p.airn = 1; else if (LIGHT[p.move.name]) p.gn = 1; } }
    var perk = this.perk(p, q, o, held, mk); dmg *= perk.d; pow += perk.p; if (perk.ax !== undefined) { ax = perk.ax; ay = perk.ay; }
    if (!o.multi) { p.cc = held ? (p.cc || 0) + 1 : 1; dmg *= Math.max(0.4, 1 - 0.08 * (p.cc - 1)); if (mk && mk !== 'link' && mk !== 'ender' && !o.sup && !o.grab) { p.last = p.last || []; p.last.forEach(function (k) { if (k === mk) st++; }); p.last.push(mk); if (p.last.length > 4) p.last.shift(); dmg *= 1 - 0.1 * st; } }
    if (p.id === 'akecheta' && !o.multi && !o.far && p.cc === 6) { pow += 0.3; this.ev('ender', { i: p.i, id: p.id, n: p.f.combo.n, x: q.x, y: q.y - 45 }); }
    var cash = p.id === 'storm' && q.shock > 0 && o.hv && !o.far && q.heat < 95, fifth = p.id === 'pop' && (q.conf || 0) === 4 && !o.multi && !o.scene && !o.grab && /^(up|usmash|ender|uair)$/.test(mk);
    if (p.id === 'storm' && !o.multi && !o.scene) { if (q.shock > 0 && !o.far && (o.hv || o.key || o.grab)) { q.shock = 0; dmg += 5; pow += 0.13; this.ev('shocked', { x: q.x, y: q.y - 45, i: p.i }); } else if (o.key && !o.sup) q.shock = 5; }
    if (p.id === 'pop' && !o.multi && !o.scene && !o.grab) { q.conf = (q.conf || 0) + 1; if (q.conf >= 5) { q.conf = 0; dmg += 8; pow += 0.18; this.ev('confetti', { x: q.x, y: q.y - 45, i: p.i }); } }
    p.hits++; if (this.has(p, 'tenth') && p.hits % 10 === 0) { ten = true; pow += 0.7; dmg += 10; }
    var force = (this.has(p, 'push') ? 1.2 : 1) * (this.has(q, 'heavy') ? 0.8 : 1) * (late ? 1.4 : 1) * (light ? 1.2 : 1) * (p.hot > 0 ? 1.25 : 1) / q.f.weight;
    var imp = Math.min(1750, (178 + pow * 290 + q.heat * (1.55 + pow * 2.75)) * force * 1.22), n = Math.hypot(ax, ay) || 1;
    if (ay > 0.4 && q.ground) { ay = -0.8; imp *= 0.7; }
    q.vx = ax / n * imp; q.vy = ay / n * imp - (Math.abs(ay) < 0.3 ? 170 + imp * 0.24 : 0);
    if (o.multi && !o.far) { q.vx = clamp((p.x + p.face * 58 - q.x) * 7, -300, 300); q.vy = clamp((p.y - 12 - q.y) * 5, -160, 90); } // held in the spin until the last blow
    if (o.hold) { q.vx = clamp((p.x + p.face * 60 - q.x) * 6, -260, 260); q.vy = -150; imp = 200; }
    q.heat = Math.min(250, q.heat + dmg); p.dealt += dmg; p.meter = Math.min(100, p.meter + dmg * (o.sup ? 0 : 0.85)); q.meter = Math.min(100, q.meter + dmg * 0.35);
    q.stun = 0.13 + pow * 0.1 + Math.min(0.32, q.heat * 0.0014 * (0.5 + pow)); q.tumble = imp > 560 ? q.stun + 0.25 : 0; q.di = 0.24; q.flash = 0.13; q.inv = o.multi ? 0.02 : 0.06; q.ground = null;
    if (o.hold) { q.stun = 0.4; q.tumble = 0; } else if (LIGHT[o.nm] || AIR[o.nm]) q.stun = Math.max(q.stun, 0.37 + Math.min(0.12, q.heat * 0.001));
    if (o.ice && !q.frz) { q.stun = 0.75; q.iced = 0.75; q.frz = 3.5; q.vx = 0; q.vy = -60; q.tumble = 0; } else q.iced = 0;
    if (!o.multi && !o.scene && !o.grab && !q.iced) q.stun *= Math.max(0.5, 1 - 0.04 * (p.cc - 1)); // long combos wear thin
    this.after(p, q, o, held, mk, cash, fifth);
    q.hang = null; q.dash = 0; q.wind = false; q.move = null; q.pend = null; q.grabT = 0; q.block = false; q.recUsed = false; q.jumps = Math.max(q.jumps, 1); q.koBy = p.i; q.landLag = 0; q.buzz = this.mt > SHIFT - 1.5 ? this.time : -9;
    if (p.move && !o.far) p.move.landed = 1; if (p.id === 'akecheta' && !o.multi) { p.chain = p.chainT > 0 ? p.chain + 1 : 1; p.chainT = 0.9; } if (p.id === 'arcanist' && !o.multi && !o.rune) q.marks = Math.min(5, (q.marks || 0) + (this.proj.some(function (w) { return w.kind === 'well' && w.own === p.i && Math.hypot(w.x - q.x, w.y - q.y + 40) < 175; }) ? 2 : 1));
    var fin = false; if (q.lives === 1 && !o.multi) { var fx = q.x, fy = q.y, fv = q.vy; for (var n1 = 0; n1 < q.stun + 0.2; n1 += 0.02) { fx += q.vx * 0.02; fv += 41 * (this.map.id === 'moon' ? 0.5 : 1); fy += fv * 0.02; if (fx < KO.l || fx > KO.r || fy < KO.t) { fin = true; break; } } }
    this.ev('hit', { x: (q.x + p.x * 0.35 + (o.x || q.x) * 0) / 1.35 * (o.far ? 0 : 1) + (o.far ? q.x : 0), y: q.y - 45, i: p.i, other: q.i, pow: pow, imp: imp, ax: ax / n, ay: ay / n, dmg: dmg, ten: ten, fin: fin, light: light, multi: !!o.multi, sup: !!o.sup, far: !!o.far, id: p.id, chain: o.multi ? 0 : p.cc, stale: st, grab: !!o.grab, scene: !!o.scene, key: o.key || '', hv: o.hv || 0, nm: o.nm || '' });
    return true;
  };

  /* Everyone's own hands and feet. quick / air / heavy: [frames added to the start, to the finish, reach x, power x].
     Single moves are written out: [first active frame, active, recovery, reach, power, landing lag, which way it sends them]. */
  var OWN = {
    seamus: { quick: [0, 0, 1, 1], air: [1, 1, 0.98, 1.08], heavy: [2, 1, 1, 1.08], jab: [3, 2, 9, 70, 0.06, 0], side: [7, 4, 16, 110, 0.31, 0], up: [5, 7, 18, 104, 0.29, 0], down: [6, 4, 14, 88, 0.16, 0] },
    akecheta: { quick: [-1, -2, 1.04, 0.9], air: [-1, -1, 1.03, 0.92], heavy: [-1, -1, 1.03, 0.92], jab: [3, 3, 9, 78, 0.06, 0], down: [6, 5, 13, 102, 0.15, 0, [0.35, -1]], bair: [5, 5, 15, 112, 0.38, 10] },
    engineer: { quick: [1, 1, 1.08, 1.08], air: [1, 0, 1.08, 1.05], heavy: [1, 0, 1.06, 1.04], jab: [5, 3, 11, 84, 0.09, 0], fair: [10, 4, 18, 120, 0.43, 13], uair: [7, 8, 14, 122, 0.21, 10] },
    viktor: { quick: [1, 2, 0.97, 1.16], air: [1, 2, 0.97, 1.16], heavy: [2, 2, 0.98, 1.12], jab: [5, 4, 12, 74, 0.1, 0], down: [9, 5, 19, 98, 0.32, 0], nair: [6, 9, 14, 90, 0.22, 9] },
    arcanist: { quick: [1, 1, 1.12, 0.92], air: [0, 1, 1.1, 0.95], heavy: [1, 0, 1.1, 0.96], jab: [5, 4, 12, 88, 0.06, 0], side: [8, 5, 16, 122, 0.23, 0], nair: [5, 11, 13, 96, 0.14, 7] },
    gourd: { quick: [2, 2, 1.04, 1.22], air: [2, 1, 1.04, 1.2], heavy: [3, 2, 1.04, 1.15], jab: [6, 4, 13, 82, 0.13, 0], side: [9, 5, 18, 112, 0.37, 0], dair: [14, 6, 22, 114, 0.52, 18] },
    storm: { quick: [0, 0, 1, 1.05], air: [0, 1, 1, 1.05], heavy: [0, 1, 1, 1.03], jab: [4, 3, 12, 76, 0.09, 0], side: [7, 3, 15, 104, 0.31, 0], up: [6, 9, 17, 112, 0.23, 0], nair: [6, 9, 14, 90, 0.17, 8], bair: [8, 3, 19, 108, 0.47, 13] },
    pop: { quick: [-1, 0, 1, 0.95], air: [-1, 0, 1, 0.96], heavy: [1, 0, 1.05, 1.04], jab: [4, 2, 9, 72, 0.06, 0], side: [6, 4, 17, 116, 0.31, 0, [0.75, -0.7]], dashAttack: [6, 9, 19, 108, 0.3, 0] },
    twins: { quick: [0, 1, 1.04, 1], air: [0, 0, 1.03, 1], heavy: [2, 0, 1.05, 1.1], jab: [5, 4, 10, 78, 0.08, 0], side: [8, 6, 15, 110, 0.27, 0], nair: [5, 10, 12, 90, 0.15, 7] },
    cole: { quick: [-1, -1, 1, 0.94], air: [0, 0, 1.03, 0.98], heavy: [1, 0, 1.06, 1], jab: [3, 3, 9, 72, 0.06, 0], side: [5, 3, 13, 100, 0.21, 0], down: [8, 5, 17, 114, 0.2, 0, [0.25, -1]] },
    unit: { quick: [2, 1, 1.02, 1.18], air: [2, 1, 1.02, 1.12], heavy: [2, 1, 1.02, 1.1], jab: [6, 3, 12, 80, 0.12, 0], side: [8, 4, 16, 108, 0.35, 0], down: [9, 5, 18, 100, 0.26, 0, [1, -0.45]], dashAttack: [10, 9, 22, 112, 0.45, 0] },
    tock: { quick: [-1, -2, 0.95, 0.88], air: [-1, -2, 0.96, 0.9], heavy: [1, -2, 1, 0.98], jab: [3, 2, 8, 66, 0.05, 0], side: [4, 2, 14, 98, 0.21, 0], bair: [5, 3, 14, 100, 0.38, 9] },
    morrow: { quick: [0, 0, 1.06, 0.96], air: [0, 0, 1.06, 0.96], heavy: [1, 1, 1.06, 1], side: [7, 5, 15, 114, 0.25, 0], down: [8, 6, 16, 108, 0.18, 0], uair: [6, 8, 13, 118, 0.2, 9] },
    kora: { quick: [1, 0, 1.12, 1.04], air: [1, 0, 1.1, 1.04], heavy: [1, 1, 1.1, 1.03], jab: [5, 3, 11, 88, 0.08, 0], side: [7, 3, 16, 124, 0.28, 0, [1, -0.35]], up: [6, 4, 17, 124, 0.24, 0], dair: [12, 7, 21, 120, 0.4, 16] },
    scope: { quick: [0, -1, 0.94, 1], air: [-1, 0, 0.96, 1], heavy: [0, 1, 0.98, 1], jab: [4, 3, 10, 68, 0.07, 0], dashAttack: [6, 10, 18, 104, 0.31, 0, [0.45, -1]], bair: [6, 5, 17, 104, 0.41, 11] },
    wick: { quick: [0, 2, 1.02, 1.02], air: [0, 1, 1.03, 1.03], heavy: [0, 2, 1.04, 1.04], jab: [4, 3, 13, 76, 0.08, 0], side: [7, 6, 16, 110, 0.24, 0], nair: [4, 7, 15, 84, 0.15, 9], dair: [10, 6, 22, 112, 0.36, 16] }
  }, NORMALS = {};
  Object.keys(OWN).forEach(function (id) {
    var o = OWN[id], out = NORMALS[id] = {};
    Object.keys(MOVES).forEach(function (n) {
      var b = MOVES[n], k = /smash|Heavy/.test(n) ? o.heavy : /air$/.test(n) ? o.air : o.quick, v = o[n] || [Math.max(3, b[0] + k[0]), b[1], b[2] + k[1], Math.round(b[3] * k[2]), Math.round(b[4] * k[3] * 1000) / 1000, b[5]];
      out[n] = { s: v[0], a: v[1], r: v[2], reach: v[3] * FIGHTERS[id].reach, pow: v[4], lag: v[5], to: v[6] || null, shape: n === 'nair' || n === 'dsmash' ? 'circle' : 'front' };
    });
  });
  function spec(p, m) { // unified frame data for normals and specials
    if (m.sp) return m.sp;
    return NORMALS[p.id][m.name];
  }

  /* Who may follow what. Everyone: jab > down > side / up > jump > two air hits, quick hit > smash, and the built-in jab ender.
     ex = the routes only that fighter has. cast = specials that can be cut short once thrown at a rival who is already reeling. */
  var ANY = ['light', 'jump'], ROUTES = {
    seamus: { ex: { heavy: ['sp_side', 'sp_up'], sp_side: ['jump'] } },
    akecheta: { free: 1, air: 9, ex: { sp_side: ANY, sp_down: ANY, sp_up: ['light', 'jump'] } },
    engineer: { cast: { sp_side: 1 }, ex: { jab: ['sp_side'], sp_side: ['light', 'jump', 'heavy', 'sp_up'] } },
    viktor: { max: 2, air: 1, ex: { grab: ANY, sp_down: ['jump'] } },
    arcanist: { cast: { sp_down: 1, sp_side: 1 }, rep: { sp_up: 2 }, ex: { sp_up: ANY, sp_down: ANY, well: ANY, sp_side: ['light', 'sp_up'] } },
    gourd: { cast: { sp_neutral: 1 }, ex: { seedpop: ANY, sp_neutral: ANY } },
    storm: { ex: { sp_side: ['heavy', 'jump'], sp_down: ['heavy', 'light'], cash: ANY, bolt: ['heavy', 'light', 'jump'] } },
    pop: { air: 3, rep: { jab: 3, nair: 2 }, ex: { jab: ['jab'], nair: ['nair'], fifth: ANY } },
    twins: { rep: { jab: 2 }, ex: { sp_side: ANY, sp_down: ['light', 'jump', 'heavy'], tuck: ['light', 'jump', 'sp_side', 'sp_down'] } },
    cole: { ex: { sp_neutral: ANY, sp_down: ['light', 'jump', 'heavy', 'sp_side', 'sp_neutral'], jab: ['sp_neutral'] } },
    unit: { max: 2, air: 1, ex: { sp_side: ['heavy', 'sp_neutral', 'sp_down'], jab: ['sp_down'] } },
    tock: { air: 3, ex: { jab: ['sp_neutral'], sp_neutral: ANY, sp_down: ['light', 'jump', 'sp_neutral'] } },
    morrow: { cast: { sp_neutral: 1, sp_side: 1 }, ex: { jab: ['sp_neutral', 'sp_side'], sp_neutral: ANY, sp_side: ANY } },
    kora: { cast: { sp_neutral: 1 }, ex: { sp_neutral: ['light', 'jump', 'heavy'], jab: ['sp_neutral'] } },
    scope: { ex: { sp_side: ['sp_neutral', 'jump'], sp_neutral: ['sp_up', 'jump'], down: ['sp_side'] } },
    wick: { cast: { sp_neutral: 1 }, rep: { sp_neutral: 4 }, ex: { jab: ['sp_neutral'], sp_neutral: ['light', 'jump', 'sp_neutral'] } }
  }, RANK = { jab: 1, down: 2, dashAttack: 2, side: 3, up: 3 };
  var FARK = { dart: 'sp_neutral', spell: 'sp_neutral', bloom: 'sp_neutral', wolf: 'sp_neutral', spear: 'sp_neutral', hawk: 'sp_side', rune: 'sp_side', gfloat: 'sp_side', well: 'well', bolt: 'bolt', tuck: 'tuck', seedpop: 'seedpop' };
  G.may = function (p, from, to) {
    var R = ROUTES[p.id], u = p.used || {}, ex = R.ex[from], cap = to === 'jump' ? 2 : R.rep && R.rep[to] || (R.free ? 3 : 1), hit = LIGHT[to] || AIR[to];
    if ((u[to] || 0) >= cap && !(p.id === 'arcanist' && to === 'sp_up' && u[to] < 2)) return false;
    if (to === 'sp_super') return true; if (from === 'jumped') return to !== 'jump';
    if (ex && (ex.indexOf(to) >= 0 || hit && ex.indexOf('light') >= 0)) return true;
    if (from === 'link') return !hit; if (from === 'grab' || from === 'ender' || !LIGHT[from] && !AIR[from]) return !!R.free && !!hit && from === 'far';
    if (to === 'jump') return true;
    if (hit) {
      if (R.free || p.any > 0) return true;
      if (AIR[from]) return !AIR[to] || (p.airn || 0) < (R.air || 2);
      return AIR[to] ? true : !(R.max && (p.gn || 0) >= R.max) && (to === 'dashAttack' ? 3 : RANK[to]) > RANK[from];
    }
    return from !== 'jab';
  };
  G.sig = function (p, q, n) { this.ev('sig', { i: p.i, id: p.id, n: n, x: q.x, y: q.y - 45 }); };

  G.selectMove = function (p, req) {
    var air = !p.ground, x = sign(req.x), y = Math.abs(req.aim) > Math.abs(req.x) * 0.9 ? sign(req.aim) : 0, name;
    if (req.kind === 'special') {
      var key = y < 0 ? 'up' : y > 0 ? 'down' : x ? 'side' : p.meter >= 100 ? 'super' : p.f.specials.neutral ? 'neutral' : 'side', sp = p.f.specials[key];
      if (sp.rec && p.recUsed) return null;
      if (key === 'super') { p.meter = 0; this.ev('super', { i: p.i, n: sp.n }); }
      return { name: 'sp_' + key, key: key, sp: sp, ax: x || p.face, ay: 0, air: air };
    }
    if (req.kind === 'heavy') name = air ? (y < 0 ? 'airUpHeavy' : y > 0 ? 'airDownHeavy' : 'airHeavy') : (y < 0 ? 'usmash' : y > 0 ? 'dsmash' : 'smash');
    else if (air) name = y < 0 ? 'uair' : y > 0 ? 'dair' : !x ? 'nair' : x === p.face ? 'fair' : 'bair';
    else name = y < 0 ? 'up' : y > 0 ? 'down' : !x ? 'jab' : Math.abs(p.vx) > 250 ? 'dashAttack' : 'side';
    return { name: name, key: name, ax: y ? 0 : x || p.face, ay: y < 0 ? -1 : y > 0 && air ? 1 : 0, air: air, heavy: req.kind === 'heavy', low: y > 0 && !air };
  };
  G.startMove = function (p, m, charge) {
    var via = p.via; p.via = 0;
    if (this.linked(p, this.foe(p), 185, 170)) { p.used = p.used || {}; var uk = m.heavy ? 'heavy' : m.name; if (!via && p.from && m.key !== 'super' && uk !== 'link' && uk !== 'ender' && !this.may(p, p.from, uk)) m.off = 1; if (AIR[uk]) p.airn = (p.airn || 0) + 1; else if (LIGHT[uk]) p.gn = (p.gn || 0) + 1; p.used[uk] = (p.used[uk] || 0) + 1; if (!m.sp) { m.near = 1; var tq = this.foe(p); if (!m.ay && m.name !== 'bair') { p.face = sign(tq.x - p.x) || p.face; m.ax = p.face; } } }
    m.tick = 0; m.hit = {}; m.nth = p.chainT > 0 ? p.chain || 0 : 0; m.charge = charge || 0; p.move = m; p.wind = false; p.pend = null;
    if (m.air && m.ay > 0 && !m.sp) p.vy = Math.min(p.vy, 120);
    if (m.sp && m.sp.rec) p.recUsed = true;
    if (m.sp && m.sp.inv) p.inv = Math.max(p.inv, m.sp.s / 60);
    if (m.sp) this.ev('special', { i: p.i, x: p.x, y: p.y - 45, key: m.key, id: p.id });
  };

  G.move = function (p, k) {
    var d = STEP, self = this, i, prev = p.prev, f = p.f; if (p.id === 'twins') this.twin(p); if (p.id === 'scope') this.clip(p);
    ['stun', 'flash', 'tumble', 'landLag', 'dash', 'dashCD', 'inv', 'guardLock', 'grabT', 'grabCD', 'coyote', 'jbuf', 'drop', 'land', 'hzCD', 'hot', 'chainT', 'noGrab', 'lock', 'shock', 'frz', 'iced', 'hangCD', 'tough', 'lift', 'any'].forEach(function (n) { if (p[n] > 0) p[n] = Math.max(0, p[n] - d); });
    p.prev = { x: k.x, aim: k.aim, jump: !!k.jump, drop: !!k.drop, attack: !!k.attack, heavy: !!k.heavy, special: !!k.special, dash: !!k.dash, block: !!k.block, grab: !!k.grab };
    if (p.grip) { this.gripStep(p, clamp(k.x || 0, -1, 1), clamp(k.aim || 0, -1, 1), d); return; }
    if (p.gripBy >= 0) { p.hang = null; if (this.players[p.gripBy].grip) return; p.gripBy = -1; p.gripRot = 0; }
    var x = clamp(k.x || 0, -1, 1), aim = clamp(k.aim || 0, -1, 1), free = p.stun <= 0, moon = this.map.id === 'moon', was = p.ground;
    if (p.hang) { if (free && this.hangStep(p, k, prev, x, aim)) return; p.hang = null; }
    if (p.ground) { p.hangN = 0; p.x += p.ground.dx; p.y += p.ground.dy; p.coyote = 0.09; p.airT = 0; } else p.airT += d;
    if (k.jump && !prev.jump) p.jbuf = 0.13;
    if (k.special && !prev.special && p.id === 'engineer' && free && Math.abs(aim) < 0.5 && !(p.meter >= 100 && Math.abs(x) < 0.3) && this.flip(p)) p.buf = null;
    else if (k.special && !prev.special) p.buf = { kind: 'special', x: x, aim: aim, ttl: 16 };
    else if (k.heavy && !prev.heavy) { p.tap = null; p.buf = { kind: 'heavy', x: x, aim: aim, ttl: 16 }; if (p.move && p.move.wait && p.move.phase !== 'on' && p.move.phase !== 'end') { if (p.used && p.used[p.move.name]) p.used[p.move.name]--; p.move = null; } }
    else if (k.attack && !prev.attack && (p.move || p.wind || p.landLag || p.dash || p.grabT || p.block || !free)) p.tap = { x: x, aim: aim };
    else if (k.attack && !prev.attack) { p.tap = null; p.buf = { kind: 'light', x: x, aim: aim, ttl: 24, now: 1 }; }
    else if (p.tap && !k.attack) { p.buf = { kind: 'light', x: p.tap.x, aim: p.tap.aim, ttl: 24 }; p.tap = null; }
    else if (p.buf && --p.buf.ttl < 0) p.buf = null;
    if (p.tap && Math.hypot(x, aim) > 0.3) { p.tap.x = x; p.tap.aim = aim; }
    if (!p.ground && !k.jump && prev.jump && p.vy < -480 && p.airT < 0.14 && !p.move) p.vy = -480;       // short hop
    if (!p.ground && aim > 0.6 && !(prev.aim > 0.6) && p.vy > 0 && !p.move && free && !p.buf && !k.attack && !k.heavy && !k.special) p.vy = Math.max(p.vy, 1150); // fast fall
    p.block = !!k.block && free && !!p.ground && !p.guardLock && !p.dash && !p.wind && !p.move && !p.landLag && !p.grabT && p.guard > 4;
    if (p.block) { p.guard = Math.max(0, p.guard - d * 20); if (x) p.face = sign(x); } else if (!p.guardLock) p.guard = Math.min(100, p.guard + d * 30);
    if (free) {
      if (x && !p.dash && !p.move && !p.wind && p.ground) p.face = sign(x);
      if (k.grab && !prev.grab && !p.grabCD && !p.move && !p.wind && !p.landLag && !p.dash) { p.block = false; p.grabT = 0.34; p.grabCD = 0.75; p.buf = null; this.ev('grabwind', { i: p.i }); }
      if (p.grabT > 0.12 && p.grabT <= 0.22) this.tryThrow(p, x, aim);
      if (k.drop && !prev.drop && p.ground && p.ground.t !== S && !p.move) { p.y += 5; p.ground = null; p.drop = 0.17; p.vy = 160; p.coyote = 0; }
      if (p.move && p.move.sp && p.move.sp.feint && p.move.phase === 'start' && (k.dash && !prev.dash || k.block && !prev.block)) { p.move = null; p.landLag = 0.07; p.buf = null; this.ev('feint', { i: p.i, x: p.x, y: p.y - 45 }); }
      if (p.move && p.move.landed && (p.buf || p.jbuf > 0 || k.grab)) this.tryCancel(p, k, prev);
      if (p.jbuf > 0 && !p.move && !p.wind && !p.landLag && !p.grabT && (p.coyote > 0 || p.jumps > 0)) {
        if (!(p.coyote > 0)) { p.jumps--; this.ev('jump2', { i: p.i, x: p.x, y: p.y }); } else this.ev('jump', { i: p.i, x: p.x, y: p.y });
        p.vy = (moon ? -820 : -1068) * f.jump * (p.slow ? 0.8 : 1); p.jbuf = 0; p.coyote = 0; p.ground = null; p.dash = 0; p.block = false; p.airT = 0; if (x) p.face = sign(x);
        var jq = this.foe(p); if (this.linked(p, jq, 230, 330)) { p.vx = clamp((jq.x - p.x) * 5, -420, 420); p.airn = 0; p.via = 0; p.from = 'jumped'; jq.stun = Math.max(jq.stun, 0.43 - 0.03 * (p.cc || 0)); jq.vx *= 0.8; p.vy = -clamp(560 + (p.y - jq.y) * 1.9, 560, 1180); p.face = sign(jq.x - p.x) || p.face; } // jump cancel: leap after them
      }
      if (k.dash && !prev.dash && !p.dashCD && !p.wind && !p.move && !p.landLag && !p.grabT) {
        if (x) p.face = sign(x); p.dash = 0.17; p.inv = Math.max(p.inv, 0.19); p.dashCD = this.has(p, 'quick') ? 0.4 : 0.75; p.vy = p.ground ? 0 : Math.min(-90, p.vy * 0.2); this.ev('dash', { i: p.i, x: p.x, y: p.y - 30, dir: p.face });
      }
      if (p.buf && !p.move && !p.wind && !p.landLag && !p.block && !p.grabT && !p.dash) {
        var req = p.buf, m = this.selectMove(p, req); p.buf = null; if (m && req.auto) { m.name = m.key = req.auto; m.low = req.auto === 'down'; m.ay = req.auto === 'up' ? -1 : 0; m.ax = m.ay ? 0 : p.face; }
        if (m) { if (m.name !== 'bair' && m.ax) p.face = sign(m.ax); if (req.kind === 'heavy') { p.wind = true; p.charge = 0; p.pend = m; } else { if (req.now && !m.sp) { m.wait = 1; m.flat = Math.hypot(req.x, req.aim) < 0.3; } this.startMove(p, m, 0); } }
      }
      if (p.wind) { var c0 = p.charge; p.charge += d; if (c0 < 0.6 && p.charge >= 0.6) this.ev('charged', { i: p.i, id: p.id, x: p.x, y: p.y - 45 }); if (!k.heavy || p.charge >= 0.65) this.startMove(p, p.pend, Math.min(1, p.charge / 0.65)); }
    } else { p.move = null; p.wind = false; p.pend = null; p.grabT = 0; }
    if (p.move) this.moveFrame(p, x, aim);

    var sp = p.move && p.move.sp, mv = f.run * 1.22 * (this.has(p, 'speed') ? 1.2 : 1) * (this.has(p, 'early') && this.mt < 3 ? 1.25 : 1) * (p.slow ? 0.55 : 1), icy = this.map.id === 'snow' && p.ground ? 0.2 : 1;
    if (p.dash) p.vx = p.face * (p.id === 'arcanist' ? 800 : 760) * (p.slow ? 0.6 : 1);
    else if (sp && p.move.driving) p.vx = approach(p.vx, p.move.dvx, 9000 * d);
    else if (free) { var top = p.block || p.grabT ? 40 : p.wind ? 150 : p.landLag ? 160 : p.move ? (p.ground ? 140 : mv * 0.9) : mv; p.vx = approach(p.vx, x * top, (p.ground ? 4600 : 2400) * icy * d); }
    else { p.vx *= 0.9985; var v = Math.hypot(p.vx, p.vy); if (p.di > 0 && v > 160 && Math.hypot(x, aim) > 0.3) { var n = Math.hypot(x, aim), cross = (p.vx * aim - p.vy * x) / (v * n), an = sign(cross) * Math.min(p.di, Math.abs(cross) * d * 1.7), a = p.vx, b = p.vy; p.vx = a * Math.cos(an) - b * Math.sin(an); p.vy = a * Math.sin(an) + b * Math.cos(an); p.di -= Math.abs(an); } }
    p.x += (p.vx + (this.wind || 0) * (p.ground ? 75 : 150)) * d;
    if (p.ground && sp && p.move.driving && !sp.rec) { var ex = clamp(p.x, p.ground.x + 4, p.ground.x + p.ground.w - 4); if (ex !== p.x) { p.x = ex; p.vx = 0; p.move.dvx = 0; } }
    var old = p.y, hov = p.move && sp && sp.hover && p.move.phase !== 'end';
    p.hover = 0; if (p.ground) p.fuel = 0.95; else if (p.id === 'engineer' && k.jump && p.vy > 20 && p.fuel > 0 && free && !p.move) { p.fuel -= d; p.hover = 1; p.vy = approach(p.vy, 50, 5200 * d); }
    if (!p.dash && !p.hover) { if (hov) p.vy = approach(p.vy, 0, 5200 * d); else p.vy = Math.min(p.slow ? 420 : 1300, p.vy + (moon ? 1050 : 2050) * (!moon && free && !(p.move && p.move.sp) && !this.linked(p, this.foe(p), 420, 520) ? 1.32 : 1) * (p.id === 'arcanist' && p.vy > 0 && free ? 0.85 : 1) * (p.slow ? 0.6 : 1) * d); }
    if (p.ground) { p.vy = 0; if (p.x < p.ground.x - 8 || p.x > p.ground.x + p.ground.w + 8 || p.ground.dead || this.plats.indexOf(p.ground) < 0) p.ground = null; }
    if (!p.ground) {
      p.y += p.vy * d;
      if (p.vy >= 0) {
        var L = null;
        this.plats.forEach(function (a) { if (a.dead || (p.drop > 0 && a.t !== S)) return; if (p.x < a.x - 8 || p.x > a.x + a.w + 8 || a.y - a.dy < old - 1.5 || a.y > p.y + 0.01) return; if (!L || a.y < L.y) L = a; });
        if (L) {
          p.y = L.y; p.jumps = this.has(p, 'jump') ? 2 : 1; p.recUsed = false;
          if (L.t === 'tramp' && p.stun <= 0) { p.vy = -1367; p.coyote = 0; p.move = null; L.squish = 0.2; this.ev('spring', { i: p.i, x: p.x, y: p.y }); }
          else {
            p.ground = L; if (!was && p.vy > 330) { p.land = 0.12; this.ev('land', { i: p.i, x: p.x, y: p.y }); }
            if (p.tumble > 0 && p.vy > 260) { p.ground = null; p.vy = -p.vy * 0.45; p.vx *= 0.75; p.tumble = Math.min(p.tumble, 0.2); this.ev('thud', { i: p.i, x: p.x, y: p.y }); }
            else { p.vy = 0; if (p.move && p.move.air) { if (sp && sp.plunge && p.move.phase === 'plunge') { p.move.tick = sp.s * 2; p.move.phase = ''; p.move.air = false; this.ev('quake', { i: p.i, id: p.id, x: p.x, y: p.y, big: 1 }); } else if (!sp) { p.landLag = NORMALS[p.id][p.move.name].lag / 85 * (p.move.landed ? 0.35 : 1); p.move = null; } else p.move.air = false; } if (p.wind && p.pend && p.pend.air) { p.wind = false; p.pend = null; } }
          }
        }
      }
    }
    p.bob += Math.abs(p.vx) * d * 0.034;
    if (!p.ground && free && p.vy > -60 && !p.hangCD && !p.grip && p.gripBy < 0 && aim < 0.6 && !p.dash && !p.wind && !(p.move && !(p.move.sp && p.move.sp.rec)) && !p.grabT) this.catchLedge(p);
  };

  // Ledges: the ends of the street and the big trees can be caught on the way down.
  G.catchLedge = function (p) {
    var self = this, best = null; this.plats.forEach(function (a) { if (a.dead || a.born < 1 || a.t !== S && a.t !== 'tree') return; [-1, 1].forEach(function (s) {
      var ex = s < 0 ? a.x : a.x + a.w, out = (p.x - ex) * s, dn = p.y - a.y; if (out < -6 || out > 46 || dn < 14 || dn > 140) return;
      if (self.plats.some(function (b) { return b !== a && !b.dead && Math.abs(b.y - a.y) < 40 && ex + s * 30 > b.x && ex + s * 30 < b.x + b.w; })) return; best = { a: a, s: s, t: 0 }; }); });
    if (!best) return; var q = this.foe(p); if (q.hang && q.hang.a === best.a && q.hang.s === best.s) { q.hang = null; q.hangCD = 0.5; q.vx = best.s * 220; q.vy = -420; }
    p.hang = best; p.hangN++; p.move = null; p.buf = null; p.jbuf = 0; p.landLag = 0; p.vx = p.vy = 0; p.tumble = 0; p.face = -best.s; p.recUsed = false; p.jumps = this.has(p, 'jump') ? 2 : 1; if (p.hangN < 3) p.inv = Math.max(p.inv, p.hangN < 2 ? 0.8 : 0.3);
    p.x = (best.s < 0 ? best.a.x : best.a.x + best.a.w) + best.s * 14; p.y = best.a.y + HANG; this.ev('ledge', { i: p.i, x: p.x - best.s * 12, y: best.a.y });
  };
  G.hangStep = function (p, k, prev, x, aim) { // still holding on?
    var h = p.hang, a = h.a, s = h.s, self = this, ex; if (a.dead || this.plats.indexOf(a) < 0) return false; ex = s < 0 ? a.x : a.x + a.w; h.t += STEP; p.x = ex + s * 14; p.y = a.y + HANG; p.vx = p.vy = 0; p.ground = null; p.airT = 1; p.coyote = 0; if (h.t < 0.12) return true;
    var inn = x * -s, tap = inn > 0.5 && !(prev.x * -s > 0.5), up = function () { p.hang = null; p.hangCD = 0.4; p.y = a.y; p.x = ex - s * 34; p.ground = a; p.face = -s; p.inv = Math.max(p.inv, 0.25); self.ev('climb', { i: p.i, x: p.x, y: p.y }); };
    if (k.jump && !prev.jump) { p.hang = null; p.hangCD = 0.35; p.vy = (this.map.id === 'moon' ? -860 : -1000) * p.f.jump; p.vx = -s * 150; p.y = a.y + 20; p.inv = Math.max(p.inv, 0.15); this.ev('jump', { i: p.i, x: p.x, y: p.y }); return true; }
    if (k.dash && !prev.dash) { up(); p.dash = 0.17; p.inv = Math.max(p.inv, 0.3); p.dashCD = 0.9; this.ev('dash', { i: p.i, x: p.x, y: p.y - 30, dir: p.face }); return true; }
    if (k.attack && !prev.attack || k.heavy && !prev.heavy || k.special && !prev.special) { up(); p.buf = { kind: 'light', x: -s, aim: 0, ttl: 24 }; return true; }
    if (tap || inn > 0.5 && h.t > 0.32 || aim < -0.5 && (h.t > 0.32 || !(prev.aim < -0.5))) { up(); p.landLag = 0.1; return true; }
    if (aim > 0.6 || inn < -0.6 && h.t > 0.25 || k.drop && !prev.drop || h.t > 3) { p.hang = null; p.hangCD = 0.45; p.vy = 120; return true; }
    return true;
  };

  G.flip = function (p) { var b = this.proj.filter(function (q) { return q.kind === 'gbomb' && q.own === p.i && !q.fix && q.life > 0.05; })[0]; if (!b) return false; b.dn = b.dn ? 0 : 1; if (b.open && b.dn) b.life = Math.min(b.life, 0.1); this.ev('gflip', { i: p.i, x: b.x, y: b.y, dn: b.dn }); return true; };
  G.linked = function (p, q, rx, ry) { return q.stun > 0 && q.koBy === p.i && !q.dead && q.gripBy < 0 && !q.grip && Math.abs(q.x - p.x) < rx && Math.abs(q.y - p.y) < ry; };
  /* Cancels. A landed move can be cut short into another: light > light > smash, special or jump. Each move works twice in one
     combo (Jilto three times), smashes and specials once. What still reaches depends on how far the rival flies, so on their percent. */
  G.tryCancel = function (p, k, prev) {
    var m = p.move, q = this.foe(p), u = p.used || (p.used = {}), id = p.id, b = p.buf, s = m.sp, go = 0;
    if (p.cc >= 12 || m.off) return; var from = m.heavy ? 'heavy' : m.name; if (from === 'heavy' && p.from === 'cash') from = 'cash'; if (p.from === 'fifth' && !s) from = 'fifth';
    var string = m.name === 'link' || m.name === 'ender', light = !s && !m.heavy || m.name === 'link', spec1 = s && !string && m.key !== 'super' && !(s.multi && m.phase !== 'end') && !(s.rec && id !== 'arcanist' && id !== 'akecheta');
    if (k.grab && !prev.grab && id === 'viktor' && light && !u.grab && this.linked(p, q, 135, 80)) { u.grab = 1; q.noGrab = 0; p.buf = null; this.ev('cancel', { i: p.i, x: p.x, y: p.y - 45 }); this.startGrip(p, q, k.x ? sign(k.x) : p.face, k.aim || 0, -0.15); return; }
    if (p.jbuf > 0 && (p.ground || p.jumps > 0) && this.may(p, from, 'jump')) { u.jump = (u.jump || 0) + 1; go = 1; }
    else if (b && b.kind === 'light' && !(s && s.multi && m.phase !== 'end')) {
      var flat = Math.abs(b.x) < 0.3 && Math.abs(b.aim) < 0.3;
      if (flat && p.ground && p.f.combo.link && light && (m.name === 'link' || !q.lock) && this.linked(p, q, 190, 105)) { this.ev('cancel', { i: p.i, x: p.x, y: p.y - 45 }); this.comboMove(p, q, m.name === 'link' ? 2 : 1); return; }
      if (flat && p.ground && id === 'akecheta') b.auto = AUTO[Math.min(5, p.cc || 0)];
      var nm = b.auto || this.selectMove(p, b).name; if (this.may(p, from, nm)) go = 1;
    }
    else if (b && b.kind === 'heavy' && !(s && s.multi && m.phase !== 'end') && this.may(p, from, 'heavy')) go = 1;
    else if (b && b.kind === 'special' && !(s && s.multi && m.phase !== 'end')) {
      var ky = Math.abs(b.aim) > Math.abs(b.x) * 0.9 && b.aim ? b.aim < 0 ? 'up' : 'down' : sign(b.x) ? 'side' : p.meter >= 100 ? 'super' : p.f.specials.neutral ? 'neutral' : 'side';
      if (this.may(p, from, 'sp_' + ky)) go = 1;
    }
    if (go) { p.via = 1; if (b && b.kind === 'special' && !(p.jbuf > 0) && q.heat < 125) { if (from === 'heavy') q.vx = clamp((p.x - q.x) * 2, -180, 180); else q.vx *= 0.45; if (from === 'heavy') { q.vy = clamp(q.vy, -260, 0); q.stun = Math.max(q.stun, 0.5); q.tumble = 0; } else q.stun = Math.max(q.stun, 0.42); } p.move = null; p.landLag = 0; this.ev('cancel', { i: p.i, x: p.x, y: p.y - 45 }); }
  };
  G.comboMove = function (p, q, n) { // each fighter's own second hit, then a finisher nobody else has
    var o = n === 1 ? p.f.combo.link : p.f.combo.end, aim = p.buf.aim, x = p.buf.x; p.buf = null; p.face = sign(q.x - p.x) || p.face;
    q.stun = Math.max(q.stun, (o.s + o.a) / 60 + 0.05); q.inv = 0; q.vx *= 0.15; q.vy = clamp(q.vy, -110, 0); q.tumble = 0; if (n === 2) { q.lock = 1.1; q.noGrab = 0; if (!o.grab) this.ev('ender', { i: p.i, id: p.id, n: o.n, x: q.x, y: q.y - 45 }); }
    this.startMove(p, { name: n === 1 ? 'link' : 'ender', key: n === 1 ? 'link' : 'ender', sp: o, ax: p.face, ay: 0, air: !p.ground, aim: aim, tx: x, near: 1 }, 0);
  };
  G.moveFrame = function (p, x, aim) {
    var m = p.move, s = spec(p, m), t = m.tick, first = (s.s - 1) * 2, end = first + s.a * 2, total = end + s.r * 2 * (m.landed && !m.sp && !m.heavy ? 0.7 : 1), foe = this.foe(p), self = this;
    if (m.sp && s.plunge && m.air && t >= first && m.phase !== 'landed') { m.phase = 'plunge'; p.vy = 1150; p.vx = approach(p.vx, x * 120, 30); if (!p.ground) return; }
    if (m.wait) { // the button may still be down: hold the fist back a moment in case this is a smash
      if (!p.prev.attack) m.wait = 0;
      else if (m.flat && t <= 6 && Math.hypot(x, aim) > 0.6) { var m2 = this.selectMove(p, { kind: 'light', x: x, aim: aim }); if (m2 && !m2.sp) { if (m2.name !== 'bair' && m2.ax) p.face = sign(m2.ax); this.startMove(p, m2, 0); m2.tick = t; m2.wait = 1; m2.phase = 'start'; m2.prog = m.prog || 0; } return; }
      else if (t >= first - 1 && (m.held || 0) < 0.17) { m.held = (m.held || 0) + STEP; m.phase = 'start'; m.prog = 0.9; return; } }
    if (s.grows && t === first - 1 && p.prev.special && (m.held || 0) < 0.72) { var h0 = m.held || 0; m.held = h0 + STEP; [0.2, 0.5].forEach(function (v, i) { if (h0 < v && m.held >= v) self.ev('seedup', { i: p.i, x: p.x, y: p.y, n: i + 1 }); }); m.phase = 'start'; m.prog = 0.7; return; }
    if (s.gun && t === first - 1) { m.phase = 'start'; m.prog = 0.7; this.fire(p, m, x, aim); if (p.prev.special && p.ammo > 0 && (m.held || 0) < 3) { m.held = (m.held || 0) + STEP; return; } }
    m.tick++;
    m.prog = t < first ? t / Math.max(1, first) : t < end ? 1 + (t - first) / (s.a * 2) : 2 + (t - end) / (s.r * 2);
    m.phase = t < first ? 'start' : t < end ? 'on' : 'end';
    if (m.near && t < first && !foe.dead) { // step or fly in with the rival you just hit
      var nx = approach(p.x, foe.x - (m.ay ? p.face * 24 : (m.ax || p.face) * 58), 900 * STEP); if (p.ground) nx = clamp(nx, Math.min(p.x, p.ground.x + 5), Math.max(p.x, p.ground.x + p.ground.w - 5)); p.x = clamp(nx, AL + 24, AR - 24);
      if (!p.ground) p.vy = approach(p.vy, clamp((foe.y + (m.ay < 0 ? 52 : m.ay > 0 ? -52 : 0) - p.y) * 9, -640, 640), 75); }
    if (s.aim && t < first) { if (!m.mk || m.key !== 'super' && Math.hypot(x, aim) < 0.3 && this.linked(p, foe, 330, 300)) m.mk = m.key !== 'super' && this.linked(p, foe, 330, 300) ? { x: foe.x, y: foe.y - 42 } : { x: p.x + p.face * s.ahead, y: p.y - 60 }; m.mk.x = clamp(m.mk.x + x * 780 * STEP, AL + 30, AR - 30); m.mk.y = clamp(m.mk.y + aim * 780 * STEP, 120, FLOOR - 40); }
    if (t === first) {
      if (s.behind && !foe.dead && (!s.range || Math.hypot(foe.x - p.x, foe.y - p.y) < s.range)) { this.ev('tele', { i: p.i, x: p.x, y: p.y }); p.x = clamp(foe.x + p.face * 60, AL + 24, AR - 24); if (s.range) { if (Math.abs(foe.y - p.y) > 6) { p.y = foe.y; p.ground = foe.ground; p.vy = 0; } } if (p.ground) p.x = clamp(p.x, p.ground.x + 5, p.ground.x + p.ground.w - 5); p.face = sign(foe.x - p.x) || p.face; m.ax = p.face; this.ev('tele', { i: p.i, x: p.x, y: p.y, to: 1 }); }
      if (p.id === 'twins' && s.shape !== 'none') { var tk = this.tuck(p); if (tk) { tk.act = { t: 0.1, on: 0.12, ax: s.shape === 'circle' ? 0 : m.ax || 0, ay: s.dir === 'up' ? -1 : m.ay || 0, reach: Math.max(70, Math.min(120, s.reach || 0)), pow: Math.min(0.42, s.final || s.pow) * 0.5, ice: s.freeze }; } }
      this.ev('swing', { i: p.i, name: m.name, key: m.key, x: p.x, y: p.y - 45, dir: p.face, ax: m.ax, ay: m.ay, sp: !!m.sp, heavy: !!m.heavy, charge: m.charge || 0, reach: s.reach || 0, size: p.f.size, id: p.id });
      if (m.sp) {
        if (s.plunge && p.ground) this.ev('quake', { i: p.i, id: p.id, x: p.x, y: p.y });
        if (s.tele) { this.ev('tele', { i: p.i, x: p.x, y: p.y }); p.x = clamp(p.x + (s.teleY ? x * 200 : p.face * s.tele), AL + 24, AR - 24); if (s.teleY) { p.y += s.teleY; p.vy = -140; p.ground = null; p.vx = 0; } else { p.inv = 0.1; if (!foe.dead && Math.abs(foe.x - p.x) < 110) p.face = sign(foe.x - p.x) || p.face; if (p.ground && (p.x < p.ground.x || p.x > p.ground.x + p.ground.w)) p.x = clamp(p.x, p.ground.x + 5, p.ground.x + p.ground.w - 5); } this.ev('tele', { i: p.i, x: p.x, y: p.y, to: 1 }); }
        if (s.vy) { p.vy = s.vy * (p.slow ? 0.8 : 1); p.ground = null; p.coyote = 0; p.jumps = Math.max(0, p.jumps); }
        if (s.vx) { m.dvx = (s.rec ? (x || p.face * 0.6) : p.face) * s.vx; m.driving = true; }
        if (s.hunt && !foe.dead) { this.ev('tele', { i: p.i, x: p.x, y: p.y }); p.x = clamp(foe.x - p.face * 66, AL + 24, AR - 24); p.y = foe.y; p.ground = foe.ground; p.vy = 0; }
        if (s.proj) { this.shoot(p, s.proj, foe); if (m.name === 'ender' || !m.off && ROUTES[p.id].cast && ROUTES[p.id].cast[m.name] && this.linked(p, foe, 330, 300)) { m.landed = 1; foe.stun = Math.max(foe.stun, 0.36); foe.vx *= 0.3; } }
        if (s.col) this.column(p, s.col, m.mk.x, m.mk.y);
        if (s.trail) this.column(p, { kind: 'bolt', w: 30, h: 1500, wait: 0.5, dmg: 7, pow: 0.3 }, p.x, p.y);
        if (s.rope && !this.tuck(p)) p.vy = -860;
        if (s.sticky) { var st = this.proj.filter(function (q) { return q.kind === 'sticky' && q.own === p.i; }); if (st.length) st.forEach(function (q) { q.life = 0; }); else { this.proj.push({ kind: 'sticky', own: p.i, x: p.x + p.face * 34, y: p.y - 60, vx: p.face * 470, vy: -230, g: 1150, r: 82, life: 3.6, t: 0, on: 0, stop: 0, hit: {} }); this.ev('shoot', { kind: 'gbomb', x: p.x, y: p.y - 60, i: p.i }); } }
        if (s.box) { this.proj = this.proj.filter(function (q) { return !(q.kind === 'box' && q.own === p.i); }); this.proj.push({ kind: 'box', own: p.i, x: clamp(p.x + p.face * 40, AL + 30, AR - 30), y: p.y - 14, vx: 0, vy: 0, g: 1500, r: 20, life: 12, t: 0, dir: p.face, open: 0, solid: 1, hit: {} }); this.ev('sow', { x: p.x + p.face * 40, y: p.y, i: p.i }); }
        if (s.golem) { this.proj.forEach(function (q) { if (q.kind === 'golem' && q.own === p.i) q.life = 0; }); this.proj.push({ kind: 'golem', own: p.i, x: clamp(p.x + p.face * 52, AL + 30, AR - 30), y: p.y - 14, vx: 0, vy: 0, g: 1500, r: 26, life: 8, t: 0, hp: 3, dir: p.face, cd: 0.6, act: 0, solid: 1, hit: {} }); this.ev('sow', { x: p.x + p.face * 52, y: p.y, i: p.i }); }
        if (s.sow) this.sow(p, m.name === 'sp_down', (m.held || 0) >= 0.5 ? 2 : (m.held || 0) >= 0.2 ? 1 : 0);
        if (s.turret) { this.proj.forEach(function (q) { if (q.kind === 'turret' && q.own === p.i) q.life = 0; }); this.proj.push({ kind: 'turret', own: p.i, x: clamp(p.x + p.face * 38, AL + 30, AR - 30), y: p.y - 14, vx: 0, vy: 0, g: 1500, r: 22, life: 7.5, t: 0, hp: 2, dir: p.face, cd: 0.7, solid: 1 }); }
        if (s.wave) [-1, 1].forEach(function (q) { if (p.ground) self.proj.push({ kind: 'wave', own: p.i, x: p.x + q * 50, y: p.y - 16, vx: q * 430, vy: 0, g: 0, r: 24, life: 0.55, t: 0, dmg: 9, pow: 0.32, hit: {}, up: 1 }); });
      }
    }
    if (m.sp && s.thrust && m.phase === 'on') { p.vy = approach(p.vy, s.vy, 60); m.dvx = x * 250; }
    if (m.sp && s.rocks && m.phase === 'on' && (t - first) % 14 === 0) this.proj.push({ kind: 'rock', own: p.i, x: clamp(foe.x + (this.fair ? ((t / 14 | 0) * 97 % 260) / 260 - 0.5 : this.rand() - 0.5) * 260, AL + 40, AR - 40), y: -260, vx: 0, vy: 520, g: 900, r: 34, life: 2.2, t: 0, dmg: 13, pow: 0.55, hit: {}, sup: 1 });
    if (m.sp && s.fly && m.phase === 'on') { var fl = Math.hypot(x, aim); m.driving = true; if (fl > 0.3) { m.dvx = x / fl * 600; p.vy = approach(p.vy, aim / fl * 640, 110); } else { m.dvx = 0; p.vy = approach(p.vy, -560, 110); } if (p.vy < 0) p.ground = null; }
    if (m.sp && s.reflect && m.phase === 'on') this.proj.forEach(function (q) { if (q.own !== p.i && /^(rivet|rune|rocket|glove|pellet|sticky|gbomb|wave|dart|palm|spell|hawk|nade)$/.test(q.kind) && !q.open && !q.on && !q.sup && Math.hypot(q.x - p.x, q.y - p.y + 45) < 125) { q.own = p.i; q.vx = -q.vx * 1.25 || p.face * 400; q.vy = -Math.abs(q.vy) * 0.4; q.hit = {}; q.life = Math.max(q.life, 0.8); self.ev('clank', { x: q.x, y: q.y }); } });
    if (t >= end) m.driving = false;
    if (t >= total) { p.move = null; if (s.rec && !p.ground) p.landLag = 0; }
  };

  // one seed at a time. It grows a minion that hunts on its own; sow again once it is grown and it throws itself at them.
  // something that falls from the sky or bursts from the ground, at a place both players can see coming
  G.column = function (p, o, x, y) {
    var b = 9999; this.plats.forEach(function (a) { if (!a.dead && a.born >= 1 && x > a.x - 10 && x < a.x + a.w + 10 && a.y >= y - 6 && a.y < b) b = a.y; }); if (b > 2000) b = Math.min(FLOOR, y + 60);
    this.proj.push({ kind: o.kind, own: p.i, x: x, y: b, vx: 0, vy: 0, g: 0, r: o.w, h: o.h, wait: o.wait, on: 0.14, dmg: o.dmg, pow: o.pow, sup: o.sup, life: 9, t: 0, hit: {} });
  };
  G.tuck = function (p) { return this.proj.filter(function (q) { return q.kind === 'tuck' && q.own === p.i && !q.out; })[0]; };
  // the second twin: walks in the first one's footsteps, swings a beat later, and can be knocked out for a while
  G.twin = function (p) {
    var q = this.proj.filter(function (o) { return o.kind === 'tuck' && o.own === p.i; })[0], e = this.foe(p), d = STEP;
    if (!q) { q = { kind: 'tuck', own: p.i, x: p.x - p.face * 40, y: p.y, vx: 0, vy: 0, g: 0, r: 0, life: 9, t: 0, hp: 3, out: 0, dir: p.face, cd: 0, act: null, flash: 0, solid: 1, hit: {} }; this.proj.push(q); p.path = []; }
    q.life = 9; q.dir = p.face; q.cd = Math.max(0, q.cd - d); q.flash = Math.max(0, q.flash - d);
    p.path.push([p.x, p.y]); if (p.path.length > 16) p.path.shift(); var at = p.path[0];
    if (q.out > 0) { q.out = Math.max(0, q.out - d); q.x = clamp(p.x - p.face * 40, AL + 20, AR - 20); q.y = p.y; q.act = null; if (!q.out) { q.hp = 3; this.ev('tuckin', { x: q.x, y: q.y - 40, i: p.i }); } return; }
    if (p.dead) { q.x = p.x; q.y = p.y; return; }
    var hurt = p.stun > 0 || p.gripBy >= 0, tx = clamp(at[0] - p.face * 42, AL + 16, AR - 16), ty = at[1]; if (p.ground && Math.abs(ty - p.y) < 2) { tx = clamp(tx, Math.min(p.x, p.ground.x + 6), Math.max(p.x, p.ground.x + p.ground.w - 6)); }
    if (Math.hypot(tx - q.x, ty - q.y) > 330) { q.x = tx; q.y = ty; } if (!hurt) { q.x = approach(q.x, tx, 760 * d); q.y = approach(q.y, ty, 1500 * d); } else if (Math.hypot(tx - q.x, ty - q.y) > 200) { q.x = approach(q.x, tx, 500 * d); q.y = approach(q.y, ty, 900 * d); }
    if (e.dead) { q.act = null; return; }
    if (e.move && e.move.phase === 'on' && e.move.key !== 'super' && Math.hypot(e.x - q.x, e.y - q.y) < 92 && q.by !== e.move.name + e.hits && sign(q.x - e.x) !== -e.face) { q.by = e.move.name + e.hits; q.flash = 0.13; q.act = null; this.ev('clank', { x: q.x, y: q.y - 40 }); if (--q.hp <= 0) { q.out = 6; this.ev('tuckout', { x: q.x, y: q.y - 40, i: p.i, vx: sign(q.x - e.x) }); return; } } else if (!e.move) q.by = null;
    if (hurt && !q.act && !q.cd && Math.abs(e.x - q.x) < 80 && Math.abs(e.y - q.y) < 60) { q.cd = 1.5; q.act = { t: 0.16, on: 0.1, ax: sign(e.x - q.x) || 1, ay: 0, reach: 84, pow: 0.12 }; }
    var a = q.act; if (!a) return; a.t -= d; if (a.t > 0) return; a.on -= d; if (a.on <= 0) { q.act = null; return; }
    var rx = e.x - q.x, ry = e.y - q.y, ok = a.ay ? ry * a.ay > -20 && Math.abs(ry) < a.reach + 20 && Math.abs(rx) < 62 : a.ax ? rx * a.ax > -24 && rx * a.ax < a.reach && Math.abs(ry) < 66 : Math.hypot(rx, ry) < a.reach;
    if (ok && e.inv <= 0 && !e.grip && e.gripBy < 0) { q.act = null; this.hurt(e, p, a.ay ? (sign(rx) || p.face) * 0.35 : a.ax || sign(rx) || p.face, a.ay, 2 + 9 * a.pow, a.pow, { far: 1, key: 'tuck' }); }
  };
  G.sow = function (p, order, kind) {
    var o = this.proj.filter(function (q) { return q.kind === 'sprout' && q.own === p.i; })[0], self = this;
    if (o) { if (!order || o.boom || o.on) return; if (o.ripe) { this.ev('sic', { x: o.x, y: o.y - 20, i: p.i }); if (o.type === 1) { [-0.5, -0.8, -1.1].forEach(function (v) { self.spit(o, p, v); }); o.life = Math.min(o.life, 0.25); } else if (o.type === 2) { o.cd = 0; o.wait = 0.05; o.far = 1; } else { o.boom = 0.8; o.solid = 0; o.g = 0; } return; } this.proj.splice(this.proj.indexOf(o), 1); }
    kind = kind || 0; this.proj.push({ kind: 'sprout', type: kind, own: p.i, x: clamp(p.x + p.face * 40, AL + 30, AR - 30), y: p.y - 14, vx: 0, vy: 0, g: 1500, r: 20, life: 20, t: 0, hp: 1, dir: p.face, cd: 0.4, grow: [1.3, 1.5, 1.8][kind], ripe: 0, boom: 0, leap: 0, wait: 0, on: 0, solid: 1, hit: {} }); this.ev('sow', { x: p.x + p.face * 40, y: p.y, i: p.i, n: kind });
  };
  G.spit = function (q, p, a) { this.proj.push({ kind: 'pellet', own: q.own, x: q.x + q.dir * 18, y: q.y - 34, vx: q.dir * Math.cos(a) * 520, vy: Math.sin(a) * 520, g: 900, r: 10, life: 1.4, t: 0, dmg: 5, pow: 0.13, hit: {} }); this.ev('shoot', { kind: 'rivet', x: q.x, y: q.y - 30, i: q.own }); };
  G.sprout = function (q, p, e, d) {
    var dx = e.x - q.x, dy = e.y - 30 - q.y, dist = Math.hypot(dx, dy), open = !e.dead && e.inv <= 0 && e.gripBy < 0 && !e.grip, land = q.solid && q.vy === 0, at = null;
    if (!q.on && !q.boom && open && e.stun > 0 && e.koBy === q.own && q.t > 0.35 && dist < 74 && !(p.used && p.used.seedpop)) { this.hurt(e, p, (sign(p.x - e.x) || 1) * 0.25, -1, 7, 0.16, { far: 1, key: 'seedpop' }); if (e.stun > 0) { p.used.seedpop = 1; e.vx = clamp((p.x - e.x) * 1.3, -260, 260); e.vy = -640; e.stun = Math.max(e.stun, 0.68); e.tumble = 0; if (p.move) p.move.landed = 1; this.sig(p, e, 'SEED POP!'); } q.life = 0; this.ev('blast', { x: q.x, y: q.y - 20, i: q.own }); return; }
    if (q.on) { // snatched: hangs on, roots them, then goes off. Mashing buttons shortens nothing but throwing a dodge shakes it loose
      if (e.dead || e.gripBy >= 0) { q.life = 0; return; }
      q.on -= d; q.life = 5; q.g = 0; q.vx = q.vy = 0; q.x = e.x + q.dir * -14; q.y = e.y - 52; var keys = (e.prev.attack ? 1 : 0) + (e.prev.jump ? 2 : 0) + (e.prev.special ? 4 : 0) + (e.prev.dash || e.prev.block ? 8 : 0); if (keys & ~(q.keys || 0)) q.mash = (q.mash || 0) + 1; q.keys = keys;
      if (q.mash >= 7) { q.on = 0; q.life = 0.3; q.bit = 1; q.leap = 1; q.g = 1500; q.vy = -420; q.vx = -q.dir * 260; q.solid = 0; this.ev('feint', { i: e.i, x: e.x, y: e.y - 45, free: 1 }); return; }
      if (e.stun <= 0.1) { e.stun = 0.1; e.vx = 0; if (!e.ground) e.vy = Math.min(e.vy, 120); }
      if (q.on <= 0) { q.on = 0; e.inv = 0; this.hurt(e, p, q.dir * 0.7, -0.9, 13, 0.56, { far: 1, key: 'sprout' }); q.life = 0; } return; }
    if (q.boom) { q.boom -= d; if (!e.dead) { var a = Math.atan2(dy, dx); q.vx = approach(q.vx, Math.cos(a) * 640, 3400 * d); q.vy = approach(q.vy, Math.sin(a) * 640, 3400 * d); q.dir = sign(dx) || q.dir; } if (open && dist < 54) { this.hurt(e, p, sign(dx) || q.dir, -0.8, 9, 0.4, { far: 1, key: 'sprout' }); q.life = 0; } else if (q.boom <= 0) q.life = 0; return; }
    if (e.move && e.move.phase === 'on' && !e.dead && dist < 88 && q.hurtBy !== e.move.name + e.hits) { q.hurtBy = e.move.name + e.hits; this.ev('clank', { x: q.x, y: q.y - 14 }); if (--q.hp <= 0) { q.life = 0; return; } if (q.type !== 1) q.vx = -sign(dx) * 200; } else if (!e.move) q.hurtBy = null;
    if (!q.ripe) { q.vx = 0; q.grow -= d; if (q.grow <= 0) { q.ripe = 1; q.hp = [2, 3, 2][q.type]; q.life = [8.5, 9, 8][q.type]; q.vy = q.type === 1 ? 0 : -380; this.ev('sprout', { x: q.x, y: q.y, i: q.own }); } return; }
    q.cd -= d;
    if (q.type === 1) { q.vx = 0; if (!e.dead) q.dir = sign(dx) || q.dir; if (q.cd <= 0 && !e.dead && land) { q.cd = 1.5; this.spit(q, p, -clamp(0.25 + Math.abs(dx) / 700 - dy / 500, 0.05, 1.3)); q.kick = 0.2; } q.kick = Math.max(0, (q.kick || 0) - d); return; }
    if (q.leap > 0) { q.leap -= d; if (open && dist < 60 && !q.bit) { if (q.type === 2) { if (e.block && e.ground) { q.bit = 1; q.vx *= -0.8; q.vy = -300; return; } q.on = 0.85; q.solid = 0; q.keys = 15; q.mash = 0; e.move = null; e.wind = false; e.pend = null; this.ev('snatch', { x: q.x, y: q.y, i: q.own, other: e.i }); return; } q.bit = 1; q.vx *= -0.4; q.vy = -260; this.hurt(e, p, q.dir * 0.5, -0.9, 5, 0.14, { far: 1, key: 'bite' }); } if (land && q.leap < 0.4) q.leap = 0; return; }
    if (!land) return; q.vx = 0; if (e.dead) return; q.dir = sign(dx) || q.dir;
    if (q.wait > 0) { q.wait -= d; if (q.wait <= 0) { q.leap = q.type === 2 ? 0.75 : 0.55; q.bit = 0; q.cd = q.type === 2 ? 2 : 1.5; var v = q.far ? 560 : q.type === 2 ? 420 : 340; q.vx = clamp(dx * 2.6, -v, v); q.vy = dy < -60 ? -700 : q.type === 2 ? -480 : -400; q.far = 0; } return; }
    if (q.cd <= 0 && Math.abs(dx) < (q.type === 2 ? 170 : 125) && Math.abs(dy) < 120) { q.wait = q.type === 2 ? 0.4 : 0.26; return; }
    this.plats.forEach(function (o) { if (!o.dead && q.x > o.x && q.x < o.x + o.w && Math.abs(o.y - 14 - q.y) < 3) at = o; });
    if (q.cd <= 0 && dy < -120) { q.vy = -900; q.vx = clamp(dx, -170, 170); q.cd = 1.4; q.leap = 0.6; q.bit = 1; return; }
    if (Math.abs(dx) > 40) { var nx = q.x + q.dir * 20; if (!at || nx > at.x + 6 && nx < at.x + at.w - 6) q.vx = q.dir * (q.type === 2 ? 115 : 145); else if (q.cd <= 0) { q.vy = -640; q.vx = q.dir * 260; q.cd = 1.4; q.leap = 0.6; q.bit = 1; } }
  };

  // Dot's blaster: ten foam darts, one every eighth of a second, wherever the stick points. The tenth is loaded with something else.
  G.clip = function (p) {
    if (p.ammo === undefined) { p.ammo = 10; p.rl = 0; p.gcd = 0; } if (p.gcd > 0) p.gcd = Math.max(0, p.gcd - STEP); var on = p.move && p.move.sp && p.move.sp.gun;
    if (p.ammo < 10 && !on) { p.rl += STEP; if (p.rl >= 1.1) { p.ammo = 10; p.rl = 0; this.ev('reload', { i: p.i, x: p.x, y: p.y - 50 }); } } else p.rl = 0;
  };
  G.fire = function (p, m, x, aim) {
    var n = Math.hypot(x, aim), jt = this.foe(p); if (n <= 0.35 && this.linked(p, jt, 420, 420)) { x = jt.x - p.x; aim = jt.y - p.y + 8; n = Math.hypot(x, aim) || 1; } if (n > 0.35) { m.gx = x / n; m.gy = aim / n; if (Math.abs(x) > 0.3) p.face = sign(x); } else { m.gx = p.face; m.gy = 0; } m.ax = p.face;
    if (p.gcd > 0 || p.ammo <= 0) return; p.gcd = 0.115; p.ammo--; var big = p.ammo === 0, sp = big ? 900 : 1050;
    this.proj.push({ kind: 'dart', own: p.i, x: p.x + m.gx * 46, y: p.y - 50 + m.gy * 40, vx: m.gx * sp, vy: m.gy * sp, g: 0, r: big ? 17 : 9, life: big ? 0.5 : 0.36, t: 0, dmg: big ? 10 : 2, pow: big ? 0.4 : 0, chip: !big, big: big, hit: {} });
    if (!p.ground) p.vy = Math.min(p.vy, 130); this.ev('shoot', { kind: 'dart', big: big, x: p.x + m.gx * 50, y: p.y - 50 + m.gy * 44, i: p.i });
  };
  G.shoot = function (p, o, foe) {
    if (o.one) this.proj.forEach(function (q) { if (q.kind === o.kind && q.own === p.i) q.life = 0; });
    var q = { kind: o.kind, own: p.i, x: p.x + p.face * (o.ahead || 40), y: p.y - 48, vx: p.face * o.vx, vy: o.vy, g: o.g, r: o.r, life: o.life, t: 0, dmg: o.dmg, pow: o.pow, home: o.home, zone: o.zone, pull: o.pull, final: o.final, hit: {}, sup: p.move.key === 'super' };
    if (o.kind === 'gbomb' && p.move.name === 'ender') q.dn = q.fix = 1; if (o.onFoe && !foe.dead) { q.x = foe.x; q.y = clamp(foe.y - 40, 120, FLOOR - 40); }
    if (o.kind === 'well' && this.linked(p, foe, 330, 300)) { q.x = foe.x; q.y = foe.y - 60; } if (o.kind === 'gbomb' && !o.onFoe && this.linked(p, foe, 330, 300)) { q.vx = (foe.x - q.x) * 7; q.vy = (foe.y - 42 - q.y) * 7 - 60; } if (/^(spell|rune|hawk|spear)$/.test(o.kind) && this.linked(p, foe, 330, 300)) q.vy = clamp((foe.y - 46 - q.y) / Math.max(0.05, Math.abs(foe.x - q.x) / Math.abs(q.vx)), -700, 700); if (p.move.mk) { q.x = p.move.mk.x; q.y = p.move.mk.y; }
    if (o.kind === 'spell') { q.sc = p.sc = ((p.sc === undefined ? -1 : p.sc) + 1) % 3; if (q.sc === 1) { q.dmg = 4; q.pow = 0.08; q.ice = 1; } else if (q.sc === 2) { q.dmg = 5; q.pow = 0.12; q.lift = 1; } }
    if (o.kind === 'wolf') { q.y = p.y - 16; q.solid = 1; } if (o.kind === 'dragon') q.y = clamp(p.y - 60, 200, FLOOR - 70);
    this.proj.push(q); this.ev('shoot', { kind: o.kind, x: q.x, y: q.y, i: p.i });
  };

  G.projectiles = function () {
    var self = this, d = STEP;
    this.proj.forEach(function (q) {
      var p = self.players[q.own], e = self.players[1 - q.own], old = q.y; q.t += d; q.life -= d;
      if (q.life <= 0 && q.kind === 'sticky') { if (q.life > -0.9) { if (!e.dead && Math.hypot(e.x - q.x, e.y - 40 - q.y) < q.r) self.hurt(e, p, (sign(e.x - q.x) || p.face) * 0.7, -0.8, 12, 0.47, { far: 1, key: 'sticky' }); self.ev('fizz', { x: q.x, y: q.y, kind: q.kind, r: q.r }); } return; }
      if (q.life <= 0) { if (q.final && !e.dead && Math.hypot(e.x - q.x, e.y - 40 - q.y) < q.r) self.hurt(e, p, sign(e.x - p.x) || 1, -0.75, q.sup ? 14 : 10, q.final, { sup: q.sup, far: 1, key: q.kind === 'bloom' || q.kind === 'pile' || q.kind === 'nade' ? q.kind : 'well' }); if (q.kind === 'turret' && !e.dead && Math.hypot(e.x - q.x, e.y - 30 - q.y) < 125) self.hurt(e, p, sign(e.x - q.x) || 1, -0.8, 9, 0.4, { far: 1, key: 'turret' }); self.ev('fizz', { x: q.x, y: q.y, kind: q.kind, r: q.r }); return; }
      if (q.home && !e.dead) { var a = Math.atan2(e.y - 42 - q.y, e.x - q.x), c = Math.atan2(q.vy, q.vx), v = Math.hypot(q.vx, q.vy), df = Math.atan2(Math.sin(a - c), Math.cos(a - c)); c += clamp(df, -q.home * d, q.home * d); q.vx = Math.cos(c) * v; q.vy = Math.sin(c) * v; }
      q.vy += (q.g || 0) * d; q.x += q.vx * d; q.y += q.vy * d;
      if (q.solid && q.vy >= 0) self.plats.forEach(function (a) { if (!a.dead && q.x > a.x && q.x < a.x + a.w && a.y >= old + 14 - 1 && a.y <= q.y + 14) { q.y = a.y - 14; q.vy = 0; } });
      if (q.kind === 'bloom' || q.kind === 'pile' || q.kind === 'tuck') return;
      if (q.kind === 'nade') { if (q.vy > 0) self.plats.forEach(function (a) { if (!a.dead && q.x > a.x && q.x < a.x + a.w && old + 12 <= a.y + 4 && q.y + 12 > a.y) { q.y = a.y - 12; q.vy = q.vy > 150 ? -q.vy * 0.5 : 0; q.vx *= 0.7; } }); if (q.t > 0.1 && !e.dead && e.inv <= 0 && Math.hypot(e.x - q.x, e.y - 42 - q.y) < 44) q.life = Math.min(q.life, d); return; }
      if (q.kind === 'golem') {
        q.cd = Math.max(0, q.cd - d); var gdx = e.x - q.x, gok = !e.dead && Math.abs(gdx) < 104 && Math.abs(e.y - 14 - q.y) < 84;
        if (q.act > 0) { var ga = q.act; q.act -= d; if (ga > 0.16 && q.act <= 0.16) { self.ev('golem', { x: q.x + q.dir * 50, y: q.y - 30, i: q.own }); if (gok && gdx * q.dir > -20 && e.inv <= 0) self.hurt(e, p, q.dir, -0.6, 8, 0.4, { far: 1, key: 'golem' }); } if (q.act <= 0) q.act = 0; }
        else if (gok && !q.cd) { q.dir = sign(gdx) || 1; q.act = 0.46; q.cd = 1.5; }
        if (e.move && e.move.phase === 'on' && Math.hypot(gdx, e.y - 40 - q.y) < 85 && !q.hurtBy) { q.hurtBy = e.move.name; q.flash = 0.12; if (--q.hp <= 0) q.life = 0; self.ev('clank', { x: q.x, y: q.y - 24 }); } else if (!e.move) q.hurtBy = null; if (q.flash > 0) q.flash -= d;
        return;
      }
      if (q.kind === 'bolt' || q.kind === 'berg' || q.kind === 'strike') { if (q.wait > 0) { q.wait -= d; if (q.wait <= 0) self.ev('column', { kind: q.kind, x: q.x, y: q.y, r: q.r, h: q.h, i: q.own }); return; } q.on -= d; if (!q.hit[e.i] && !e.dead && e.inv <= 0 && Math.abs(e.x - q.x) < q.r + 20 && e.y > q.y - q.h && e.y - 88 < q.y) { q.hit[e.i] = 1; self.hurt(e, p, (sign(e.x - q.x) || p.face) * 0.5, -0.9, q.dmg, q.pow, { far: 1, sup: q.sup, key: q.kind }); } if (q.on <= 0) q.life = Math.min(q.life, q.kind === 'berg' ? 0.35 : 0.12); if (q.on < -0.01) q.hit[e.i] = 1; return; }
      if (q.kind === 'sticky') { var near = Math.hypot(e.x - q.x, e.y - 42 - q.y); if (q.on) { q.x = e.x + q.ox; q.y = e.y - 50; q.vx = q.vy = 0; if (e.dead) { q.life = -1; } } else if (!e.dead && e.inv <= 0 && near < 44) { q.on = 1; q.ox = clamp(q.x - e.x, -16, 16); q.g = 0; self.ev('clank', { x: q.x, y: q.y }); } else if (!q.stop && q.vy > 0) self.plats.forEach(function (a) { if (!a.dead && q.x > a.x && q.x < a.x + a.w && old + 12 <= a.y + 4 && q.y + 12 > a.y) { q.y = a.y - 12; q.stop = 1; q.vx = q.vy = q.g = 0; } }); if (q.life <= d * 1.5 && q.life > 0) q.life = 0; return; }
      if (q.kind === 'box') { if (q.open) { q.open -= d; if (q.open <= 0) q.life = 0; } else if (q.t > 0.6 && !e.dead && e.inv <= 0 && Math.abs(e.x - q.x) < 52 && Math.abs(e.y - 14 - q.y) < 60) { q.open = 0.5; self.ev('jack', { x: q.x, y: q.y, i: q.own }); self.hurt(e, p, (sign(e.x - q.x) || q.dir) * 0.3, -1, 10, 0.46, { far: 1, key: 'box' }); } else if (e.move && e.move.phase === 'on' && Math.hypot(e.x - q.x, e.y - 40 - q.y) < 70 && q.t > 0.3) { q.life = 0; self.ev('clank', { x: q.x, y: q.y }); } return; }
      if (q.kind === 'sprout') { self.sprout(q, p, e, d); return; }
      if (q.kind === 'turret') {
        q.cd -= d; if (!e.dead) q.dir = sign(e.x - q.x) || 1;
        if (q.cd <= 0 && !e.dead) { q.cd = 1.15; var an = Math.atan2(e.y - 45 - (q.y - 26), e.x - q.x); self.proj.push({ kind: 'rivet', own: q.own, x: q.x + q.dir * 24, y: q.y - 26, vx: Math.cos(an) * 470, vy: Math.sin(an) * 470, g: 0, r: 9, life: 1.1, t: 0, dmg: 4, pow: 0.07, hit: {}, small: 1 }); self.ev('shoot', { kind: 'rivet', x: q.x, y: q.y - 20, i: q.own }); }
        if (e.move && e.move.phase === 'on' && Math.hypot(e.x - q.x, e.y - 40 - q.y) < 85 && !q.hurtBy) { q.hurtBy = e.move; if (--q.hp <= 0) q.life = 0; self.ev('clank', { x: q.x, y: q.y - 14 }); } else if (!e.move) q.hurtBy = null;
        return;
      }
      if (q.kind === 'gbomb') { // thrown, lands, opens a field that floats a rival, then slams them down
        var gx = e.x - q.x, gy = e.y - 42 - q.y, gd = Math.hypot(gx, gy);
        if (!q.open) { if (q.vy > 0) self.plats.forEach(function (a) { if (!a.dead && q.x > a.x && q.x < a.x + a.w && old + q.r <= a.y + 4 && q.y + q.r > a.y) { q.y = a.y - q.r; q.open = q.t; } }); if (!e.dead && e.inv <= 0 && gd < 52 || q.t > 1.1) q.open = q.t; if (q.open) { q.vx = q.vy = q.g = 0; q.y -= 40; q.life = q.dn ? 0.3 : 0.85; self.ev('gopen', { x: q.x, y: q.y, i: q.own, dn: q.dn }); } return; }
        if (!e.dead && gd < 128 && e.inv <= 0 && !e.grip && e.gripBy < 0) { if (e.block && e.ground) return; if (!q.got) { q.got = 1; e.move = null; e.wind = false; if (!q.dn) self.hurt(e, p, 0, -0.4, 3, 0.02, { far: 1, key: 'gfloat' }); if (e.stun <= 0) return; p.from = 'sp_side'; } e.koBy = p.i; e.stun = Math.max(e.stun, 0.12); e.ground = null; e.vx = -gx * 5; e.vy = clamp((q.y - 62 - (e.y - 42)) * 6, -330, 330); }
        if (q.life <= d * 1.5 && !q.dn) { q.life = -1; if (!e.dead && gd < 150 && q.got && e.stun > 0) { e.vx *= 0.2; e.vy = -430; e.stun = Math.max(e.stun, 0.5); } self.ev('gpop', { x: q.x, y: q.y, i: q.own }); return; }
        if (q.life <= d * 1.5) { q.life = 0.0001; if (!e.dead && gd < 150) { if (e.ground) e.y -= 2; e.ground = null; self.hurt(e, p, (sign(gx || 1)) * 0.3, 0.9, q.dmg, q.pow, { far: 1, key: 'gbomb' }); } self.ev('gslam', { x: q.x, y: q.y, i: q.own }); q.life = -1; }
        return;
      }
      if (q.kind === 'rivet' || q.kind === 'rock') self.plats.forEach(function (a) { if (!a.dead && q.vy > 0 && q.x > a.x && q.x < a.x + a.w && old + q.r <= a.y + 4 && q.y + q.r > a.y && (a.t === S || q.kind === 'rivet')) q.life = Math.min(q.life, 0.001); });
      if (e.dead) return;
      var dx = e.x - q.x, dy = e.y - 42 - q.y, dist = Math.hypot(dx, dy);
      if (q.pull && dist < q.r * 1.6 && e.inv <= 0) { e.vx -= dx / (dist || 1) * 1500 * d; e.vy -= dy / (dist || 1) * 1500 * d; if (e.ground && dy > 0 && q.sup) e.ground = null; }
      if (q.kind === 'well' && !q.got && dist < q.r + 14 && e.inv <= 0 && e.stun > 0 && e.koBy === p.i) { q.got = 1; q.last = q.t; self.hurt(e, p, 0, -0.3, 3, 0.02, { far: 1, key: 'well' }); if (e.stun > 0) { e.vx = 0; e.stun = Math.max(e.stun, 0.6); if (p.move && p.move.name === 'sp_down') p.move.landed = 1; } return; }
      if (q.zone) { if (dist < q.r + 14 && q.t - (q.last || 0) >= q.zone) { q.last = q.t; self.hurt(e, p, -dx * 0.004, -0.15, q.dmg, q.pow, { multi: 1, sup: q.sup, far: 1 }); } return; }
      if (dist < q.r + 28 && !q.hit[e.i]) {
        if (e.inv > 0) return; q.hit[e.i] = 1;
        var was = self.hurt(e, p, sign(q.vx) || sign(dx) || 1, q.up ? -1.2 : q.kind === 'rock' ? 0.3 : q.kind === 'dart' ? q.vy / 900 - 0.2 : q.kind === 'wolf' ? -0.6 : -0.35, q.dmg, q.pow, { sup: q.sup, far: 1, key: q.small ? '' : q.kind, chip: q.chip && !self.sting(p, e, q), ice: q.ice }); if (q.chip && was && p.id === 'scope' && e.stun > 0 && e.koBy === p.i && !e.ground && (p.jug || 0) < 9) { p.jug = (p.jug || 0) + 1; e.stun = Math.max(e.stun, 0.34); e.vx *= 0.35; e.vy = Math.min(e.vy, -150); if (p.move && p.move.sp && p.move.sp.gun) p.move.landed = 1; }
        if (was && !e.block && !e.grip && e.gripBy < 0 && e.stun > 0 && e.koBy === p.i) { if (q.kind === 'spear') { e.vx = clamp((p.x + sign(q.vx) * 66 - e.x) * 3.3, -900, 900); e.vy = clamp((p.y - e.y) * 2.2 - 230, -620, 300); e.stun = 0.5; e.tumble = 0; if (p.used) { p.used = { sp_neutral: 1, heavy: p.used.heavy, jump: p.used.jump }; p.airn = p.gn = 0; } self.ev('yank', { i: p.i, x: e.x, y: e.y - 45, px: p.x, py: p.y - 50 }); } if (q.lift) { e.vx *= 0.15; e.vy = -560; e.stun = 0.62; e.tumble = 0; e.lift = 0.62; } } if (q.kind !== 'rocket' && q.kind !== 'wave') q.life = 0; else self.ev('boom', { x: q.x, y: q.y });
        if (q.kind === 'rocket') q.life = 0;
      }
    });
    this.proj = this.proj.filter(function (q) { return q.life > 0 && (q.kind === 'tuck' || q.x > KO.l - 60 && q.x < KO.r + 60 && q.y < KO.b); });
  };

  G.tryThrow = function (p, x, aim) {
    var q = this.foe(p); if (q.dead || q.inv > 0 || Math.abs(q.y - p.y) > 64 || (q.x - p.x) * p.face < -14 || (q.x - p.x) * p.face > (p.id === 'viktor' ? 124 : 82)) return; var vk = true;
    this.startGrip(p, q, Math.abs(x) > 0.3 ? sign(x) : p.face, aim, 0); return vk;
  };

  // ---------- grabs: a short scene both fighters are locked into, then one enormous hit ----------
  // T length, beats = times of the small blows, dmg/pow of the finish, up = how steeply it launches
  var GRIPS = {
    seamus: { n: 'FURNACE CRUSH', T: 0.74, beats: [0.2, 0.34, 0.48], dmg: 11, pow: 0.6, up: -0.5 },
    akecheta: { n: 'FIVE SHADOWS', T: 0.72, beats: [0.12, 0.22, 0.32, 0.42, 0.52], dmg: 9, pow: 0.58, up: -0.5 },
    engineer: { n: 'LIVE WIRE', T: 0.76, beats: [0.16, 0.28, 0.4, 0.52], dmg: 10, pow: 0.6, up: -1.1 },
    viktor: { n: 'BEAR DRIVER', T: 0.86, beats: [0.2], dmg: 17, pow: 0.75, up: -0.8 },
    arcanist: { n: 'SOUL RIP', T: 0.84, beats: [0.36, 0.5, 0.64], dmg: 10, pow: 0.6, up: -0.45 },
    gourd: { n: 'THRESHER', T: 0.88, beats: [0.28, 0.48, 0.68], dmg: 12, pow: 0.64, up: -0.75 },
    storm: { n: 'SKYFALL', T: 0.84, beats: [0.2, 0.36], dmg: 14, pow: 0.64, up: -0.7 },
    pop: { n: 'PARTY FAVOR', T: 0.78, beats: [0.14, 0.26, 0.38, 0.5], dmg: 10, pow: 0.6, up: -0.65 },
    twins: { n: 'SNOW SANDWICH', T: 0.78, beats: [0.16, 0.28, 0.4, 0.52], dmg: 10, pow: 0.6, up: -0.6 },
    cole: { n: 'TEA TIME', T: 0.8, beats: [0.14, 0.22, 0.3, 0.38, 0.46, 0.54], dmg: 9, pow: 0.6, up: -0.55 },
    unit: { n: 'DISMANTLE', T: 0.88, beats: [0.34, 0.5], dmg: 14, pow: 0.66, up: -0.65 },
    tock: { n: 'LOST TIME', T: 0.8, beats: [0.2, 0.3, 0.4, 0.5], dmg: 10, pow: 0.6, up: -0.55 },
    morrow: { n: 'FEEDING TIME', T: 0.82, beats: [0.2, 0.32, 0.44, 0.56], dmg: 10, pow: 0.6, up: -0.6 },
    kora: { n: 'DOWN THE WELL', T: 0.78, beats: [0.16, 0.3], dmg: 13, pow: 0.66, up: -0.35 },
    scope: { n: 'POINT BLANK', T: 0.78, beats: [0.16, 0.24, 0.32, 0.4, 0.48], dmg: 9, pow: 0.6, up: -0.5 },
    wick: { n: 'UPSIDE DOWN', T: 0.86, beats: [0.34, 0.48, 0.62], dmg: 11, pow: 0.6, up: -0.8 }
  };
  G.startGrip = function (p, q, ax, aim, extra, quiet) {
    if (q.noGrab > 0 || q.gripBy >= 0 || p.gripBy >= 0 || this.phase !== 'fight') return false;
    if (q.grip) { this.players[q.grip.o].gripBy = -1; q.grip = null; }
    var s = GRIPS[p.id]; p.face = sign(q.x - p.x) || p.face; p.grip = { o: q.i, t: 0, ax: ax, aim: aim, x: p.x, y: p.y, qx: q.x, qy: q.y, b: 0, f: p.face, extra: extra || 0 };
    p.move = null; p.wind = false; p.pend = null; p.buf = null; p.block = false; p.grabT = 0; p.dash = 0;
    q.gripBy = p.i; q.gripRot = 0; q.block = false; q.move = null; q.wind = false; q.pend = null; q.grabT = 0; q.dash = 0; q.tumble = 0; q.ground = null; q.face = -p.face;
    if (!quiet) this.ev('grip', { i: p.i, other: q.i, id: p.id, n: s.n, T: s.T, x: q.x, y: q.y - 45 }); return true;
  };
  // ---------- supers: when the opening blow connects, a longer scene with the biggest hit in the game ----------
  var SCENES = {
    seamus: { T: 1.55, beats: [0.16, 0.27, 0.37, 0.46, 0.54, 0.61, 0.68, 0.74, 0.8, 0.86, 0.91, 0.96], dmg: 22, pow: 1.12, up: -0.75 },
    akecheta: { T: 1.5, beats: [0.14, 0.24, 0.34, 0.43, 0.52, 0.6, 0.68, 0.76, 0.84, 0.92], dmg: 21, pow: 1.08, up: -0.6 },
    engineer: { T: 1.55, beats: [0.12, 0.35, 0.58, 0.8, 1.02], dmg: 28, pow: 1.18, up: -0.72 },
    viktor: { T: 1.75, beats: [0.46, 0.94], dmg: 29, pow: 1.15, up: -0.85 },
    arcanist: { T: 1.6, beats: [0.4, 0.56, 0.72, 0.88, 1.04, 1.2], dmg: 21, pow: 0.96, up: -0.62 },
    gourd: { T: 1.65, beats: [0.34, 0.54, 0.72, 0.88, 1.02, 1.14], dmg: 24, pow: 1.08, up: -0.8 },
    storm: { T: 1.6, beats: [0.3, 0.5, 0.68, 0.84, 0.98, 1.1, 1.2], dmg: 23, pow: 1.08, up: -0.75 },
    pop: { T: 1.55, beats: [0.3, 0.48, 0.66, 0.84, 1.0], dmg: 24, pow: 1.08, up: -0.75 },
    twins: { T: 1.6, beats: [0.36, 0.6, 0.84, 1.08], dmg: 24, pow: 1.06, up: -0.8 },
    cole: { T: 1.6, beats: [0.16, 0.26, 0.35, 0.43, 0.5, 0.57, 0.63, 0.69, 0.75, 0.81, 0.87, 0.93], dmg: 22, pow: 1.1, up: -0.6 },
    unit: { T: 1.65, beats: [0.3, 0.56, 0.82, 1.06], dmg: 26, pow: 1.12, up: -0.7 },
    tock: { T: 1.65, beats: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], dmg: 22, pow: 1.08, up: -0.6 },
    morrow: { T: 1.65, beats: [0.4, 0.56, 0.72, 0.86, 0.98, 1.1], dmg: 23, pow: 1.06, up: -0.75 },
    kora: { T: 1.6, beats: [0.2, 0.36, 0.5, 0.64, 0.78, 0.9], dmg: 24, pow: 1.1, up: -0.65 },
    scope: { T: 1.6, beats: [0.3, 0.44, 0.58, 0.72, 0.86, 1.0, 1.14], dmg: 23, pow: 1.08, up: -0.8 },
    wick: { T: 1.62, beats: [0.34, 0.52, 0.7, 0.88, 1.06], dmg: 24, pow: 1.06, up: -0.75 }
  };
  G.startScene = function (p, q, ax) {
    if (this.phase !== 'fight' || p.gripBy >= 0 || p.grip) return false; q.noGrab = 0; if (!this.startGrip(p, q, sign(ax) || p.face, 0, 0, 1)) return false;
    var h = p.grip, gy = 9999; h.sup = 1; this.plats.forEach(function (a) { if (!a.dead && a.born >= 1 && p.x > a.x - 6 && p.x < a.x + a.w + 6 && a.y >= p.y - 6 && a.y < gy) gy = a.y; }); h.gy = gy > 2000 ? Math.min(p.y, 860) : gy; p.stun = 0; p.tumble = 0;
    this.proj = this.proj.filter(function (o) { if (o.own === p.i && o.sup) { o.life = 0; o.final = 0; return false; } return true; });
    this.ev('scene', { i: p.i, other: q.i, id: p.id, T: SCENES[p.id].T, x: q.x, y: q.y - 45 }); return true;
  };
  G.sceneStep = function (p, q, h, t, e, in1) {
    var s = SCENES[p.id], f = h.f, gy = h.gy, tx, ty, rot = 0, py = gy, px = h.x;
    if (p.id === 'seamus') { px = h.x + f * Math.min(66, h.b * 5.5); tx = px + f * (52 + (h.b % 2) * 6); ty = gy - 30 * in1 - 16 * e(1, 1.4); rot = -0.12 - (h.b % 2) * 0.2 - 0.25 * e(1, 1.3); }
    else if (p.id === 'cole' || p.id === 'unit' || p.id === 'kora') { px = h.x + f * Math.min(60, h.b * 7); tx = px + f * (p.id === 'cole' ? 54 : 66); ty = gy - 34 * in1 - 14 * e(1, 1.4); rot = -0.12 - (h.b % 2) * 0.2 - 0.2 * e(1, 1.3); if (p.id === 'unit') { ty = gy - 34 * in1 - 60 * e(0.1, 0.3) + 40 * e(1.1, 1.3); rot = Math.sin(h.b * 2) * 0.3; } }
    else if (p.id === 'tock') { tx = clamp(h.qx, AL + 130, AR - 130); ty = gy - 60 * in1; rot = 0.12; if (h.b) { var k9 = h.b * 2.4; px = tx + Math.cos(k9) * 96; py = Math.min(gy, ty + 20 + Math.sin(k9) * 90); p.face = sign(tx - px) || 1; } if (t > 1.1) { px = tx + f * 140; py = gy; p.face = f; } }
    else if (p.id === 'akecheta') { tx = clamp(h.qx, AL + 130, AR - 130); ty = gy - 74 * in1; rot = Math.sin(h.b * 2.3) * 0.5; if (h.b) { var a = h.b * 2.4; px = tx + Math.cos(a) * 88; py = Math.min(gy, ty + Math.sin(a) * 84); p.face = sign(tx - px) || 1; } if (t > 1.04) { px = tx + f * 128; py = gy; p.face = f; rot = 0.5 * e(1.04, 1.4); } }
    else if (p.id === 'engineer') { var up = e(0.1, 0.66), dn = clamp((t - 1.12) / (s.T - 1.12), 0, 1); tx = h.qx + (360 - h.qx) * 0.4 * up; ty = gy - 14 - Math.max(120, Math.min(430, gy - 380)) * up * (1 - dn * dn); rot = Math.PI * e(0.66, 1.1); }
    else if (p.id === 'viktor') { // three drivers, each from higher up
      var k = t < 0.46 ? 0 : t < 0.94 ? 1 : 2, t0 = [0, 0.46, 0.94][k], t1 = [0.46, 0.94, s.T][k], u = (t - t0) / (t1 - t0), H = Math.min([120, 190, 340][k], Math.max(60, gy - 380)), rise = clamp(u / 0.62, 0, 1), fall = clamp((u - 0.7) / 0.3, 0, 1), flip = clamp((u - 0.5) / 0.2, 0, 1); rise = 1 - (1 - rise) * (1 - rise);
      py = gy - H * rise * (1 - fall * fall); h.drive = u > 0.6 ? 1 : 0; h.k = k; px = h.x + f * 26 * (k + u); tx = px + f * (12 + 12 * flip); ty = py - 88 + 62 * flip; rot = Math.PI * (0.5 + 0.5 * flip) * Math.min(1, t / 0.15); }
    else if (p.id === 'gourd' || p.id === 'storm' || p.id === 'pop' || p.id === 'twins' || p.id === 'morrow' || p.id === 'scope' || p.id === 'wick') { tx = clamp(h.qx, AL + 130, AR - 130); ty = gy - 20 - Math.max(90, Math.min(230, gy - 420)) * e(0.12, 0.5) + 14 * Math.sin(h.b * 2.2); px = clamp(tx - f * 150, AL + 40, AR - 40); if (Math.abs(px - tx) < 90) px = clamp(tx + f * 150, AL + 40, AR - 40); p.face = sign(tx - px) || f; rot = Math.sin(h.b * 1.9) * 0.35; }
    else { tx = clamp(h.qx, AL + 150, AR - 150); ty = Math.max(400, gy - 190 * e(0.05, 0.45)); px = clamp(tx - f * 128, AL + 30, AR - 30); py = gy - 44 * e(0.1, 0.5); rot = t * 2.2; p.face = sign(tx - px) || f; }
    if ((p.id === 'akecheta' || p.id === 'tock') && h.b) { p.x = clamp(px, AL + 24, AR - 24); p.y = py; } else { p.x = mix(h.x, clamp(px, AL + 24, AR - 24), in1); p.y = mix(h.y, py, in1); }
    q.x = clamp(mix(h.qx, tx, in1), AL + 24, AR - 24); q.y = mix(h.qy, ty, in1); q.gripRot = rot; q.ground = null; p.ground = null;
    while (h.b < s.beats.length && t >= s.beats[h.b]) { h.b++; q.heat = Math.min(250, q.heat + 1); p.dealt += 1; this.ev('gripbeat', { i: p.i, other: q.i, id: p.id, n: h.b, sup: 1, x: q.x, y: p.id === 'viktor' ? gy - 10 : q.y - 45 }); }
    if (t < s.T) return;
    p.grip = null; p.y = Math.min(p.y, gy); p.landLag = 0.2; p.inv = 0.5; q.gripBy = -1; q.gripRot = 0; q.stun = 0; q.inv = 0; q.noGrab = 1.6; if (p.id === 'viktor' || p.id === 'engineer') q.y = gy - 6;
    var ax = h.ax, ay = s.up; if (h.aim < -0.5) { ax *= 0.22; ay = -1; }
    this.hurt(q, p, ax, ay, s.dmg, s.pow, { sup: 1, scene: 1, far: p.id === 'arcanist' || p.id === 'gourd' || p.id === 'storm' || p.id === 'pop' || p.id === 'twins' || p.id === 'morrow' || p.id === 'scope' || p.id === 'wick' || p.id === 'tock' || p.id === 'engineer' || p.id === 'akecheta' ? 1 : 0 });
  };
  G.gripStep = function (p, x, aim, d) {
    var h = p.grip, q = this.players[h.o], s = GRIPS[p.id], f = h.f, t = h.t += d, e = function (a, b) { var u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, tx, ty, rot = 0;
    if (q.dead) { p.grip = null; q.gripBy = -1; return; }
    if (Math.abs(x) > 0.3) h.ax = sign(x); h.aim = aim; p.inv = Math.max(p.inv, 0.1); q.inv = Math.max(q.inv, 0.1); q.stun = 0.2; p.vx = p.vy = q.vx = q.vy = 0;
    var in1 = e(0, 0.14); if (h.sup) return this.sceneStep(p, q, h, t, e, in1);
    if (p.id === 'viktor') { // hoist, leap, drive them into the street head first
      var top = Math.min(250, Math.max(70, h.y - 400)), up = e(0.3, 0.56), dn = clamp((t - 0.64) / (s.T - 0.64), 0, 1); p.y = h.y - top * (up - dn * dn * up); tx = p.x + f * (46 - 36 * e(0, 0.2) + 16 * e(0.5, 0.64)); ty = p.y - 88 * e(0, 0.2) + 62 * e(0.5, 0.64); rot = Math.PI * (0.5 * e(0.02, 0.2) + 0.5 * e(0.46, 0.62));
    } else if (p.id === 'seamus') { tx = p.x + f * (54 + (h.b ? 5 : 0)); ty = h.y - 26 * in1; rot = -0.15 * in1; }
    else if (p.id === 'akecheta') { tx = clamp(h.x + f * 56, AL + 60, AR - 60); ty = h.y - 34 * in1; var side = h.b % 2 ? 1 : -1; if (h.b) { p.x = tx + f * side * 58; p.y = h.y - (h.b % 3) * 22; p.face = -f * side; } rot = Math.sin(h.b * 2.1) * 0.35; }
    else if (p.id === 'engineer') { tx = p.x + f * 56; ty = h.y - 18 * in1; if (h.b) { tx += (this.rand() - 0.5) * 9; rot = (this.rand() - 0.5) * 0.3; } }
    else if (p.id === 'storm') { var up1 = e(0.08, 0.42), dn1 = clamp((t - 0.6) / 0.24, 0, 1), hi1 = Math.min(230, Math.max(70, h.y - 400)); p.y = h.y - hi1 * up1 * (1 - dn1 * dn1); tx = p.x + f * 44; ty = p.y - 30 * in1 + 26 * dn1; rot = 0.3 * up1 + 1.2 * dn1; }
    else if (p.id === 'cole') { tx = p.x + f * (52 + (h.b % 2) * 7); ty = h.y - 18 * in1; rot = (h.b % 2 ? 0.12 : -0.16) * in1; }
    else if (p.id === 'unit') { var hu = e(0.06, 0.3), sl = clamp((t - 0.68) / 0.2, 0, 1); tx = p.x + f * (40 + 24 * sl); ty = h.y - 74 * hu * (1 - sl * sl); rot = -0.1 + (h.b ? (h.b % 2 ? 0.2 : -0.2) : 0) + 1.3 * sl; }
    else if (p.id === 'tock') { tx = clamp(h.x + f * 56, AL + 70, AR - 70); ty = h.y - 40 * in1; rot = 0.1; if (h.b) { var sd = h.b % 2 ? 1 : -1; p.x = tx + f * sd * 64; p.face = -f * sd; } }
    else if (p.id === 'morrow') { tx = p.x + f * 96; ty = h.y - 24 * in1; rot = (h.b % 2 ? 1 : -1) * 0.5 * (h.b ? 1 : 0); tx += (h.b % 2 ? 10 : -10); }
    else if (p.id === 'kora') { tx = p.x + f * (h.b ? 62 + h.b * 4 : 50); ty = h.y - 14 * in1; rot = -0.2 * h.b; }
    else if (p.id === 'scope') { tx = p.x + f * (52 + h.b * 3); ty = h.y - 18 * in1; rot = -0.06 * h.b; }
    else if (p.id === 'wick') { tx = p.x + f * 90; ty = h.y - 110 * e(0.05, 0.36) + (h.b ? 9 * Math.sin(h.b * 3) : 0); rot = Math.PI * e(0.08, 0.32); }
    else if (p.id === 'pop') { tx = p.x + f * 56; ty = h.y - 16 * in1; if (h.b) { tx += (this.rand() - 0.5) * 7; rot = (h.b % 2 ? 1 : -1) * 0.22; } }
    else if (p.id === 'twins') { tx = p.x + f * (50 + (h.b % 2) * 12); ty = h.y - 14 * in1; rot = (h.b % 2 ? 1 : -1) * 0.25 * in1; }
    else if (p.id === 'gourd') { var w = t < 0.12 ? 0 : t < 0.28 ? 1 - e(0.12, 0.28) : t < 0.48 ? e(0.28, 0.48) : t < 0.68 ? 1 - e(0.48, 0.68) : 0.3 * e(0.68, 0.88), an = Math.PI * w; if (t < 0.12) an = Math.PI * 0.95 * e(0, 0.12); tx = p.x + f * Math.cos(an) * 82; ty = h.y - Math.sin(an) * 118 - 4; rot = Math.PI * 0.5 - an; }
    else { tx = p.x + f * 86; ty = h.y - 105 * e(0.05, 0.38); rot = t * 1.1 * in1; }
    q.x = clamp(mix(h.qx, tx, in1), AL + 24, AR - 24); q.y = mix(h.qy, ty, in1); q.gripRot = rot; q.ground = null; p.ground = null;
    while (h.b < s.beats.length && t >= s.beats[h.b]) { h.b++; q.heat = Math.min(250, q.heat + 1.5); p.dealt += 1.5; this.ev('gripbeat', { i: p.i, other: q.i, id: p.id, n: h.b, x: q.x, y: q.y - 45 }); }
    if (t < s.T) return;
    p.grip = null; p.y = h.y; p.landLag = 0.12; p.inv = Math.max(p.inv, 0.14); q.gripBy = -1; q.gripRot = 0; q.stun = 0; q.inv = 0; q.noGrab = 1.6; if (p.id === 'viktor') q.y = Math.min(h.y - 4, q.y);
    if (p.id === 'akecheta' || p.id === 'tock') { p.x = clamp(q.x - h.ax * 58, AL + 20, AR - 20); p.face = h.ax; }
    var ax = h.ax, ay = s.up, pow = s.pow + h.extra; if (h.aim < -0.5) { ax *= 0.22; ay = -1; } else if (h.aim > 0.5) { ax *= 0.35; ay = -0.7; pow = 0.16; }
    this.hurt(q, p, ax, ay, s.dmg, pow, { grab: 1 });
    if (p.id === 'viktor' && h.aim > 0.5 && q.stun > 0) { q.vx = h.ax * 90; q.vy = -690; q.stun = 0.72; q.tumble = 0; p.landLag = 0; p.used = { grab: 1, jump: 0 }; p.airn = p.gn = 0; p.from = 'grab'; this.sig(p, q, 'BOUNCE!'); }
  };

  G.sting = function (p, e, q) { if (e.stun > 0 && e.koBy === p.i && !e.ground && !(p.used && p.used.sting)) { if (p.used) p.used.sting = 1; p.jug = 0; q.pow = 0.02; q.dmg = 3; return true; } return false; };
  // what a hit is worth in the right hands, before it lands
  G.perk = function (p, q, o, held, mk) {
    if (o.nm && !o.far) mk = o.nm; var r = { d: 1, p: 0 }, u = p.used || {}, id = p.id; if (o.multi || o.scene || o.sup) return r;
    if (id === 'unit' && (LIGHT[mk] || AIR[mk])) r.d = 1.25;
    if (id === 'tock' && held && mk === 'bair' && u.sp_neutral) { r.p = 0.16; r.d = 1.3; this.sig(p, q, 'BACK STAB!'); }
    if (id === 'wick' && mk === 'spell' && held && p.sc === 0 && p.lift1) { r.p = 0.2; r.d = 1.4; this.sig(p, q, 'FULL MARKS!'); }
    return r;
  };
  // and what it does to them after
  G.after = function (p, q, o, held, mk, cash, fifth) {
    if (o.nm && !o.far) mk = o.nm; var id = p.id, pop = function (vx, vy, st) { q.vx = vx; q.vy = vy; q.stun = Math.max(q.stun, st); q.tumble = 0; };
    if (o.sup || o.scene) return;
    if (o.off && !o.grab && !q.iced) q.stun = Math.min(q.stun, 0.2);
    if (o.nm === 'usmash' || o.nm === 'airUpHeavy') { q.vy *= 1 + clamp((q.heat - 75) / 70, 0, 1) * 1.35; if (q.heat > 110) q.tumble = Math.max(q.tumble, 1.4); }
    if (o.multi) return; p.from = o.far ? FARK[mk] || null : o.grab ? 'grab' : o.hv ? 'heavy' : o.nm || mk;
    if (id === 'storm') { if (cash) { pop(q.vx * 0.12, -800, 0.7); p.from = 'cash'; this.sig(p, q, 'CASHED IN!'); } else if (mk === 'bolt' && held) pop(q.vx * 0.2, -520, 0.55); else if (mk === 'sp_side' && q.heat < 95) pop(p.face * 210, -330, 0.5); else if (mk === 'sp_down' && q.heat < 95) pop(p.face * 60, -380, 0.5); }
    if (fifth && q.heat < 110) { pop(q.vx * 0.2, -860, 0.75); p.from = 'fifth'; this.sig(p, q, 'PARTY TIME!'); }
    if (mk === 'counter') { p.any = 3; p.used = { sp_down: 1 }; p.airn = p.gn = 0; p.from = 'sp_down'; pop(p.face * 70, -330, 0.75); this.sig(p, q, 'LESSON ONE!'); }
    if (id === 'cole' && mk === 'sp_neutral' && held && !p.used.again) { p.used = { sp_neutral: 1, again: 1, jump: p.used.jump, heavy: p.used.heavy }; p.airn = p.gn = 0; pop(q.vx * 0.3, -330, 0.55); this.sig(p, q, 'FROM THE TOP!'); }
    if (id === 'seamus' && o.hv && q.heat < 110) q.stun = Math.max(q.stun, 0.42);
    if (id === 'twins' && mk === 'tuck' && held) pop(q.vx * 0.25, Math.max(-240, q.vy * 0.4), 0.42);
    if (id === 'twins' && mk === 'sp_side' && q.heat < 110) pop(q.vx * 0.3, -430, 0.55);
    if (held && mk === 'wolf') { pop((sign(p.x - q.x) || 1) * 40, -500, 0.6); this.sig(p, q, 'GOOD WOLF!'); }
    if (held && mk === 'hawk') { pop(q.vx * 0.15, -300, 0.55); this.sig(p, q, 'HAWK STRIKE!'); }
    if (held && mk === 'bloom' && id === 'gourd') pop(clamp((p.x - q.x) * 1.2, -240, 240), -560, 0.6);
    if (id === 'scope' && mk === 'sp_side' && q.heat < 120) { p.jug = 0; pop(p.face * 60, -700, 0.62); }
    if (id === 'unit' && mk === 'sp_side' && q.heat < 95) pop(p.face * 200, -260, 0.5);
    if (id === 'tock' && mk === 'sp_neutral' && held) pop(p.face * 40, -400, 0.55);
    if (mk === 'spell') { if (p.sc === 2) p.lift1 = 1; else if (p.sc === 0 && !p.lift1 && q.heat < 110 && Math.abs(q.x - p.x) < 210) pop(q.vx * 0.25, -260, 0.5); if (p.move && p.move.name === 'sp_neutral' && Math.abs(q.x - p.x) < 210) p.move.landed = 1; }
  };

  G.strike = function (p) {
    var m = p.move, s = spec(p, m), q = this.foe(p); if (m.phase !== 'on' && m.phase !== 'plunge') return; if (s.shape === 'none' || q.dead || !s.reach) return;
    var rx = q.x - p.x, ry = q.y - p.y, reach = s.reach * p.f.size * (this.has(p, 'reach') ? 1.25 : 1) * (m.heavy ? 1 + m.charge * 0.12 : 1), t = m.tick - 1 - (s.s - 1) * 2, hit = false, last = s.multi && t >= s.a * 2 - 3;
    if (s.multi) { var slot = last ? 999 : Math.floor(t / (s.multi * 2)); if (m.slot !== slot) { m.slot = slot; m.hit = {}; } }
    if (m.hit[q.i]) return;
    if (m.phase === 'plunge') hit = Math.abs(rx) < 46 && ry > -40 && ry < 70;
    else if (s.shape === 'circle') hit = Math.hypot(rx, ry * (m.name === 'dsmash' ? 1.5 : 1)) < reach && (!s.plunge || Math.abs(ry) < 74);
    else if (m.ay) hit = ry * m.ay > 4 && ry * m.ay < reach + 14 && Math.abs(rx) < 56 + Math.abs(ry) * 0.12 || m.ay < 0 && !m.air && Math.abs(ry) < 26 && rx * p.face > -34 && rx * p.face < 72 * p.f.size;
    else hit = rx * (m.ax || p.face) > -22 && rx * (m.ax || p.face) < reach && Math.abs(ry) < (m.low ? 46 : 68);
    if (!hit) return;
    m.hit[q.i] = 1;
    var pow = (last && s.final) || s.pow + (m.heavy ? m.charge * 0.42 : 0); if (s.blast) pow *= clamp(1.25 - Math.abs(rx) / 230, 0.42, 1); var dmg = s.multi && !last ? 3 : 5 + 17 * pow, ax = m.ax || p.face * 0.3, ay = m.ay;
    if (s.shape === 'circle') { ax = sign(rx) || p.face; ay = 0; }
    if (s.dir === 'up') { ax *= m.name === 'ender' ? 0.12 : 0.35; ay = -1; } if (s.dir === 'down') { ax *= 0.5; ay = 0.8; }
    if (m.phase === 'plunge') { ax = sign(rx) * 0.4; ay = 1; }
    if (m.name === 'down') { ax = p.face * 0.55; ay = -0.8; }
    if (s.to) { ax = p.face * s.to[0]; ay = s.to[1]; }
    if (s.multi && !last) { ax = p.face * 0.25; ay = -0.05; }
    if (s.grab && q.inv <= 0) { if (this.startGrip(p, q, Math.abs(m.tx || 0) > 0.3 ? sign(m.tx) : m.ax || p.face, m.aim || 0, s.extra || 0.08)) return; ay = -0.6; }
    this.hurt(q, p, ax, ay, dmg, pow, { multi: s.multi && !last, sup: m.key === 'super', grab: s.grab, ice: s.freeze, key: m.sp && !s.hold ? m.key : '', hold: s.hold, hv: m.heavy ? 1 + m.charge : 0, nm: m.name, off: m.off });
  };

  /* Rival brain. Skill 0..1 sets how often it reads the clock, dodges and punishes. */
  var WANT = {
    seamus: { heavy: ['sp_side', 'sp_up'], sp_side: ['jump'] }, akecheta: { side: ['sp_down'], sp_down: ['side'], sp_side: ['up'] },
    engineer: { side: ['sp_side'], jab: ['sp_side'], sp_side: ['side', 'up'], gfloat: ['side', 'jump'] }, viktor: { grab: ['up', 'side'] },
    arcanist: { side: ['sp_down'], sp_down: ['side', 'down'], sp_up: ['jump'] }, gourd: { side: ['sp_neutral'], seedpop: ['jump', 'side'], sp_neutral: ['jump'], bloom: ['jump'] },
    storm: { side: ['sp_side'], down: ['sp_down'], sp_side: ['heavy'], sp_down: ['heavy'], cash: ['jump'] }, pop: { fifth: ['jump'] },
    twins: { side: ['sp_side'], down: ['sp_down'], sp_side: ['jump', 'down'], sp_down: ['side'] }, cole: { down: ['sp_neutral'], jab: ['sp_neutral'], sp_neutral: ['side', 'down'], sp_down: ['side'] },
    unit: { side: ['sp_side'], sp_side: ['heavy', 'sp_neutral'], jab: ['sp_down'] }, tock: { jab: ['sp_neutral'], side: ['sp_neutral'], sp_neutral: ['jump'], sp_down: ['sp_neutral'] },
    morrow: { side: ['sp_neutral'], down: ['sp_side'], sp_side: ['side'], sp_neutral: ['jump', 'up'], hawk: ['side'], wolf: ['jump', 'up'] }, kora: { side: ['sp_neutral'], jab: ['sp_neutral'], sp_neutral: ['down', 'side'], spear: ['down', 'side'] },
    scope: { down: ['sp_side'], side: ['sp_side'], sp_side: ['sp_neutral'], sp_neutral: ['sp_up'] }, wick: { side: ['sp_neutral'], jab: ['sp_neutral'], sp_neutral: ['side', 'sp_neutral'], spell: ['sp_neutral', 'side'] } };
  G.route = function (p, q, k, sk, h) { // true: k now holds the next step of this fighter's own plan
    var m = p.move, from = m && !(m.sp && p.from === 'sp_neutral' && 0) ? m.heavy ? p.from === 'cash' ? 'cash' : 'heavy' : m.name : p.from, L = WANT[p.id][p.from === 'fifth' ? 'fifth' : from], to, f = sign(q.x - p.x) || 1;
    if (p.id === 'pop' && q.conf === 4 && from !== 'up' && Math.abs(h) < 110) L = ['up'];
    if (p.id === 'tock' && !p.ground && p.used && p.used.sp_neutral && !p.used.bair) { k.attack = true; k.x = -f; p.face = f; return true; }
    if (!L || this.rand() > 0.35 + sk * 0.5) return false; to = L[Math.floor(this.rand() * L.length)]; if (!this.may(p, from, to)) return false;
    k.x = k.aim = 0; if (to === 'jump') k.jump = true; else if (to === 'heavy') { k.heavy = true; k.x = f; p.ai.hold = 0.03; } else if (to.slice(0, 3) === 'sp_') { if (to === 'sp_neutral' && p.meter >= 100) return false; k.special = true; if (to === 'sp_side') k.x = f; else if (to === 'sp_up') k.aim = -1; else if (to === 'sp_down') k.aim = 1; } else { k.attack = true; if (to === 'side') k.x = f; else if (to === 'up') k.aim = -1; else if (to === 'down') k.aim = 1; }
    return true;
  };
  G.bot = function (p) {
    if (p.grip && p.id === 'viktor' && this.foe(p).heat < 95) { var kv = empty(); kv.aim = p.grip.b >= 0 ? 1 : 0; return kv; }
    if (p.id === 'engineer' && p.stun <= 0) { var gb = this.proj.filter(function (o) { return o.kind === 'gbomb' && o.own === p.i && o.open && o.got && !o.dn && o.life < 0.3; })[0]; if (gb && gb.ask === undefined) { gb.ask = this.rand() < (this.foe(p).heat > 70 ? 0.75 : 0.2) ? 1 : 0; if (gb.ask) { p.ai.plan = empty(); var kb = empty(); kb.special = true; kb.x = p.face; return kb; } } }
    var ai = p.ai, d = STEP, q = this.foe(p), self = this, sk = p.skill === undefined ? this.skill : p.skill; ai.t -= d; ai.atk -= d; ai.dodge -= d; ai.hold -= d;
    if (p.move && p.move.sp && p.move.sp.aim && p.move.phase !== 'end') { var kk = empty(), mk = p.move.mk; if (mk && !q.dead) { var ax = q.x + q.vx * 0.2 - mk.x, ay = q.y - 40 + q.vy * 0.1 - mk.y; kk.x = Math.abs(ax) > 24 ? sign(ax) * (0.35 + 0.65 * sk) : 0; kk.aim = Math.abs(ay) > 24 ? sign(ay) * (0.35 + 0.65 * sk) : 0; } ai.plan = empty(); return kk; }
    if (p.move && p.move.sp && p.move.sp.grows && p.move.phase !== 'on' && p.move.phase !== 'end') { if (p.move.want === undefined) p.move.want = [0, 0.3, 0.6][Math.floor(this.rand() * 3)]; var kg = empty(); kg.special = (p.move.held || 0) < p.move.want || !p.move.want && !p.move.held && p.move.tick < 3; kg.aim = 1; return kg; }
    if (p.move && p.move.sp && p.move.sp.gun && p.move.phase !== 'end') { var kf = empty(), fx0 = q.x - p.x, fy0 = q.y - p.y, fn0 = Math.hypot(fx0, fy0) || 1; ai.plan = empty(); if (!q.dead && fn0 < 460 && !(q.inv > 0.3)) { kf.special = true; kf.x = Math.abs(fx0 / fn0) > 0.38 ? sign(fx0) : 0; kf.aim = Math.abs(fy0 / fn0) > 0.38 ? sign(fy0) : 0; } return kf; }
    if (p.hang) { var hk = empty(), hr = p.hang.t; ai.plan = empty(); ai.t = 0; if (hr < 0.2 + (1 - sk) * 0.5) return hk; if (ai.hr === undefined || ai.hn !== p.hangN || hr < 0.25) { ai.hr = this.rand(); ai.hn = p.hangN; } if (ai.hr < 0.3) hk.jump = true; else if (ai.hr < 0.5) hk.dash = true; else if (ai.hr < 0.72) hk.attack = true; else hk.x = -p.hang.s; if (p.prev.jump || p.prev.dash || p.prev.attack) return empty(); return hk; }
    var k = ai.plan; if (ai.t > 0) { k.jump = k.jump && ai.t > ai.tj; k.attack = k.special = k.dash = k.grab = k.drop = false; k.heavy = ai.hold > 0; return k; }
    ai.t = 0.1 + (1 - sk) * 0.13 + this.rand() * 0.06; ai.tj = ai.t - 0.09; k = ai.plan = empty();
    if (q.dead && this.winner < 0) q = { x: W / 2, y: 700, dead: 1, heat: 0, move: null };
    var plats = this.plats.filter(function (a) { return !a.dead; }), below = plats.filter(function (a) { return p.x > a.x - 4 && p.x < a.x + a.w + 4 && a.y >= p.y - 4; }).sort(function (a, b) { return a.y - b.y; })[0];
    var bad = function (a) { return a.t === S && (self.lava || self.water < 940 || (self.bus && self.bus.t < 1.9)); };
    var goal = q.x, gy = q.y, bail = false, soon = this.mt > SHIFT - 1.9 && this.rand() < 0.35 + sk * 0.6;
    if (soon && p.ground) { var ok = this.next.p.some(function (a) { return p.x > a[0] && p.x < a[0] + a[2]; }); if (!ok) { var b = this.next.p.map(function (a) { return clamp(p.x, a[0] + 40, a[0] + a[2] - 40); }).sort(function (a, b) { return Math.abs(a - p.x) - Math.abs(b - p.x); })[0]; goal = b; bail = true; } }
    if (p.ground && bad(p.ground) || (!p.ground && below && bad(below))) { var c = plats.filter(function (a) { return !bad(a) && a.t !== 'tramp'; }).map(function (a) { return { x: clamp(p.x, a.x + 30, a.x + a.w - 30), y: a.y }; }).sort(function (a, b) { return Math.abs(a.x - p.x) + Math.abs(a.y - p.y) * 0.4 - Math.abs(b.x - p.x) - Math.abs(b.y - p.y) * 0.4; })[0]; if (c) { goal = c.x; gy = c.y; bail = true; } }
    if (this.beam && Math.abs(p.x - this.beam.x) < 95 && this.rand() < 0.3 + sk * 0.7) { goal = this.beam.x + (this.beam.x < W / 2 ? 170 : -170); bail = true; }
    var dr = this.drops.filter(function (o) { return Math.abs(p.x - o.x) < 92; })[0]; if (dr && this.rand() < 0.25 + sk * 0.6) { goal = dr.x + (p.x < dr.x ? -125 : 125); if (goal < -120 || goal > W + 120) goal = dr.x + (dr.x < W / 2 ? 140 : -140); bail = true; } else if (this.orb && !bail && this.orb.y > 200 && Math.abs(this.orb.x - p.x) < Math.abs(q.x - p.x) + 60 + sk * 120) { goal = this.orb.x; gy = this.orb.y + 40; bail = true; }
    var off = !below && !p.ground;
    if (off) { var n = plats.map(function (a) { return { x: clamp(p.x, a.x + 34, a.x + a.w - 34), y: a.y }; }).sort(function (a, b) { return Math.abs(a.x - p.x) + Math.max(0, p.y - a.y) * 0.5 - Math.abs(b.x - p.x) - Math.max(0, p.y - b.y) * 0.5; })[0]; goal = n.x; gy = n.y; bail = true;
      if (p.move && p.move.sp && p.move.sp.fly) { k.x = sign(goal - p.x); k.aim = p.y > gy - 40 ? -1 : 0; return k; }
      k.x = sign(goal - p.x); if (p.vy > 60 && p.y > gy - 110) { if (p.jumps > 0) k.jump = true; else if (!p.recUsed) { k.special = true; k.aim = -1; } } return k; }
    var dx = goal - p.x, dy = gy - p.y, near = Math.abs(q.x - p.x), h = q.y - p.y;
    k.x = Math.abs(dx) > (bail ? 14 : 62) ? sign(dx) : 0;
    if (dy < -70 && (p.ground || (p.vy > -120 && p.jumps > 0)) && (bail || this.rand() < 0.6)) k.jump = true;
    if (!bail && dy > 90 && p.ground && p.ground.t !== S && this.rand() < 0.6) k.drop = true;
    if (p.ground && !bail) { var ahead = p.x + sign(k.x) * 60; if (k.x && !plats.some(function (a) { return ahead > a.x - 6 && ahead < a.x + a.w + 6 && a.y >= p.y - 8; })) { if (near < 250) k.x = 0; else k.jump = true; } }
    if (q.dead) return k;
    var threat = q.move && (q.move.phase === 'start' || q.move.phase === 'on') && near < 135 && Math.abs(h) < 95 || q.wind && near < 140 || this.proj.some(function (o) { return o.own !== p.i && !o.solid && Math.hypot(o.x - p.x, o.y - p.y + 40) < 130; });
    if (threat && this.rand() < sk * 0.55 && ai.dodge <= 0 && !p.move) { ai.dodge = 0.5; if (p.dashCD <= 0 && this.rand() < 0.55) { k.dash = true; k.x = this.rand() < 0.5 ? sign(q.x - p.x) : -sign(q.x - p.x); } else { k.block = true; k.x = sign(q.x - p.x); } return k; }
    if (p.move && p.move.landed && near < 190 && q.stun > 0 && this.rand() < sk * 0.8) {
      var pr0 = this.rand(), toward = sign(q.x - p.x) || 1, hot = q.heat > 85; ai.t = 0.07; if (this.route(p, q, k, sk, h)) return k;
      if (p.id === 'viktor' && !p.move.sp && pr0 < 0.25 && Math.abs(h) < 70) { k.grab = true; k.x = toward; }
      else if (hot && p.ground && pr0 < 0.5) { k.heavy = true; ai.hold = 0.03; k.x = h < -60 ? 0 : toward; k.aim = h < -60 ? -1 : 0; }
      else if (pr0 > (hot ? 0.7 : 0.86)) { k.special = true; k.x = toward; if (this.rand() < 0.4) { k.aim = this.rand() < 0.5 ? -1 : 1; k.x = 0; } }
      else if (h < -75 && p.ground) k.jump = true;
      else { k.attack = true; k.x = 0; var pr1 = this.rand(); if (h < -45) k.aim = -1; else if (pr1 < 0.35) k.x = toward; else if (pr1 < 0.5) k.aim = -1; else if (pr1 < 0.62) k.aim = 1; }
      return k; }
    if (!p.move && this.linked(p, q, 200, 190) && this.route(p, q, k, sk, h)) return k;
    if (!p.ground && !p.move && this.linked(p, q, 150, 170) && this.rand() < sk) { k.attack = true; k.jump = false; k.x = h < -45 ? 0 : sign(q.x - p.x); k.aim = h < -45 ? -1 : 0; return k; }
    if (ai.atk > 0 || p.move) return k;
    var pace = function () { ai.atk = 0.22 + (1 - sk) * 0.75 + self.rand() * 0.35; }, face = sign(q.x - p.x) || 1, finish = q.heat > 75;
    if (p.meter >= 100 && this.rand() < 0.5 && near < 260 && Math.abs(h) < 120) { k.special = true; k.x = 0; k.aim = 0; p.face = face; pace(); return k; }
    if (p.id === 'viktor' && p.ground && near < 112 && Math.abs(h) < 50 && this.rand() < 0.3) { k.grab = true; k.x = face; pace(); return k; }
    if (p.ground && near < 66 && Math.abs(h) < 40 && !q.noGrab && this.rand() < 0.07) { k.grab = true; k.x = face; pace(); return k; }
    if (q.block && near < 80 && Math.abs(h) < 55) { k.grab = true; k.x = face; pace(); return k; }
    if (near < 98 && Math.abs(h) < 60) { k.x = face; if (this.rand() < (finish ? 0.5 : 0.16)) { k.heavy = true; ai.hold = 0.05 + this.rand() * 0.3; } else if (this.rand() < 0.2) { k.special = true; if (this.rand() < 0.5) k.aim = 1; } else { k.attack = true; if (this.rand() < 0.25) { k.aim = this.rand() < 0.6 ? -1 : 1; k.x = 0; } else if (this.rand() < 0.35) k.x = 0; } pace(); return k; }
    if (near < 74 && h < -40 && h > -150) { k.aim = -1; k.x = 0; if (this.rand() < 0.3) k.heavy = !!(ai.hold = 0.12); else k.attack = true; pace(); return k; }
    if (near < 60 && h > 40 && h < 140 && !p.ground) { k.aim = 1; k.x = 0; k.attack = true; pace(); return k; }
    if (near > 120 && near < 430 && Math.abs(h) < 90 && this.rand() < 0.3) { var pr = p.f.specials.side.proj; if (pr || near < 230) { k.special = true; k.x = face; pace(); return k; } }
    if ((p.id === 'storm' || p.id === 'pop' || p.id === 'twins') && !p.move) {
      var mine = this.proj.filter(function (o) { return o.own === p.i && (o.kind === 'sticky' || o.kind === 'box'); }), stk = mine.filter(function (o) { return o.kind === 'sticky'; })[0], bx0 = mine.filter(function (o) { return o.kind === 'box'; })[0];
      if (stk && Math.hypot(q.x - stk.x, q.y - 40 - stk.y) < 70 && this.rand() < 0.35 * (0.4 + sk)) { k.special = true; k.x = k.aim = 0; pace(); return k; }
      if (p.id === 'pop' && !bx0 && p.ground && near > 150 && this.rand() < 0.2) { k.special = true; k.x = 0; k.aim = 1; pace(); return k; }
      if (!stk && near > 90 && near < 340 && Math.abs(h) < 190 && this.rand() < 0.2) { k.special = true; k.x = k.aim = 0; pace(); return k; } }
    if (NEW[p.id] && !p.move && this.rand() < 0.3) { // what each of them wants to do from a step away
      var gm = this.proj.some(function (o) { return o.own === p.i && o.kind === 'golem'; }), go = function (x, a) { k.special = true; k.x = x; k.aim = a; pace(); return k; }, lvl = Math.abs(h) < 70; k.jump = k.jump && p.id !== 'scope';
      if (p.id === 'scope') { if (p.ammo > 5 && near > 100 && near < 380 && this.rand() < 0.6) return go(0, 0); if (near > 130 && near < 300 && lvl) return go(0, 1); }
      if (p.id === 'morrow') { if (!gm && p.ground && this.rand() < 0.5) return go(0, 1); if (near > 90 && near < 430) return go(lvl && this.rand() < 0.55 ? 0 : face, 0); }
      if (p.id === 'wick' && near > 90 && near < 430 && lvl) return go(0, 0);
      if (p.id === 'tock' && near > 90 && near < 320) return this.rand() < 0.4 && lvl ? go(face, 0) : go(0, 0);
      if (p.id === 'kora' && near > 110 && near < 290 && lvl) return go(0, 0);
      if (p.id === 'unit' && near < 190 && lvl) return go(0, this.rand() < 0.35 ? 1 : 0);
      if (p.id === 'cole' && near < 115 && lvl) return go(0, 0); }
    if (p.id === 'cole' && threat && !p.move && this.rand() < 0.25 * sk) { k.special = true; k.x = 0; k.aim = 1; return k; }
    if (p.f.specials.down.sow && !p.move) { var sd = this.proj.filter(function (o) { return o.kind === 'sprout' && o.own === p.i; })[0]; if (p.ground && (!sd && near > 110 && this.rand() < 0.4 || sd && sd.ripe && !sd.boom && sd.life < 5 && this.rand() < 0.12)) { k.special = true; k.aim = 1; k.x = 0; pace(); return k; } if (near > 90 && near < 360 && Math.abs(h) < 200 && this.rand() < 0.14) { k.special = true; k.x = 0; k.aim = 0; pace(); return k; } }
    if (p.f.specials.down.turret && p.ground && near > 170 && this.rand() < 0.12) { k.special = true; k.aim = 1; k.x = 0; pace(); }
    return k;
  };

  // ---------- a whole fight can be copied, put back and fingerprinted, which is what online play is built on ----------
  var FIXED = new Set(); (function walk(o) { if (!o || typeof o !== 'object' || FIXED.has(o)) return; FIXED.add(o); Object.keys(o).forEach(function (k) { walk(o[k]); }); })([MAPS, FIGHTERS, MOVES, CARDS, GRIPS, SCENES, NORMALS]);
  function dup(o, seen) {
    if (!o || typeof o !== 'object' || FIXED.has(o)) return o; var n = seen.get(o); if (n) return n;
    if (Array.isArray(o)) { n = []; seen.set(o, n); for (var i = 0; i < o.length; i++) n.push(dup(o[i], seen)); return n; }
    n = Object.create(Object.getPrototypeOf(o)); seen.set(o, n); for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) n[k] = dup(o[k], seen); return n;
  }
  function copy(g) { return dup(g, new Map()); }
  function restore(g, s) { // the same fight and fighter objects, with their old contents
    var seen = new Map(), pair = [[s, g], [s.players[0], g.players[0]], [s.players[1], g.players[1]]]; pair.forEach(function (q) { seen.set(q[0], q[1]); });
    pair.forEach(function (q) { var a = q[0], b = q[1]; Object.keys(b).forEach(function (k) { if (!(k in a)) delete b[k]; }); Object.keys(a).forEach(function (k) { b[k] = dup(a[k], seen); }); }); return g;
  }
  var F8 = new Float64Array(1), U4 = new Uint32Array(F8.buffer);
  function sum(g) { var h = 2166136261, add = function (v) { F8[0] = +v || 0; h = (h ^ U4[0]) >>> 0; h = (h << 7 | h >>> 25) >>> 0; h = (h + U4[1]) >>> 0; h ^= h << 13; h ^= h >>> 17; h ^= h << 5; h >>>= 0; };
    [g.seed, g.time, g.mt, g.shifts, g.winner].forEach(add); g.players.forEach(function (p) { ['x', 'y', 'vx', 'vy', 'heat', 'meter', 'lives', 'stun', 'guard', 'charge', 'dead', 'inv', 'face', 'jumps', 'cc', 'marks'].forEach(function (k) { add(p[k]); }); add(p.move ? p.move.tick : -1); add(p.grip ? p.grip.t : -1); }); g.proj.forEach(function (q) { add(q.x); add(q.y); add(q.life); }); g.plats.forEach(function (a) { add(a.x); add(a.y); }); return h; }

  return { copy: copy, restore: restore, sum: sum, W: W, FLOOR: FLOOR, STEP: STEP, SHIFT: SHIFT, TELL: TELL, MORPH: MORPH, KO: KO, MOVES: MOVES, NORMALS: NORMALS, FIGHTERS: FIGHTERS, ORDER: ORDER, FAIR: FAIR, MAPS: MAPS, CARDS: CARDS, Game: Game, empty: empty, clamp: clamp, spec: spec };
})();
if (typeof module !== 'undefined') module.exports = Sim;
