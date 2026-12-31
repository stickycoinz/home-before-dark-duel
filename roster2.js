/* The other fourteen. Same rules as roster.js; every fighter also has one idea nobody else has.
   M(name, [start, active, recovery], damage, [on hit, on block], push, [near, far, top, bottom], more)
   S(name, what it does, [start, active, recovery], more) is a special. The ai block is how the computer plays them. */
(function (Roster) {
  'use strict';
  function P() { return Array.prototype.slice.call(arguments); }
  function mix(m, o) { for (var k in o) m[k] = o[k]; return m; }
  function M(n, f, dmg, adv, kb, box, o) { var m = { n: n, s: f[0], a: f[1], r: f[2], dmg: dmg, kb: kb, box: box }; if (adv) { if (adv[0] !== null) m.oh = adv[0]; m.ob = adv[1]; } return mix(m, o || {}); }
  function N(n, f, dmg, adv, kb, box, o) { return M(n, f, dmg, adv, kb, box, mix({ sp: 1 }, o || {})); }
  function LO(n, f, dmg, adv, kb, box, o) { return M(n, f, dmg, adv, kb, box, mix({ sp: 1, lvl: 'low', low: 1 }, o || {})); }
  function AIR(n, f, dmg, hb, kb, box, o) { return mix({ n: n, s: f[0], a: f[1], r: f[2], dmg: dmg, hs: hb[0], bs: hb[1], kb: kb, box: box, lvl: 'high' }, o || {}); }
  function S(n, d, f, o) { return mix({ n: n, d: d, s: f[0], a: f[1], r: f[2], spc: 1 }, o); }
  function TH(n, dmg, len, fling, o) { return mix({ n: n, s: 5, a: 3, r: 24, thr: 84, dmg: dmg, len: len, fling: fling }, o || {}); }
  function rep(n, gap, f) { var l = [], i; for (i = 0; i < n; i++) l.push([i * gap, f(i)]); return l; }
  function kit(w, o) { // crouching, guarding and holding, at this fighter's width
    o = o || {}; var y = o.y || 25, u = o.up || 0;
    return { crouch: P(0.42, 0, y, 0, -0.1, 24, 12, 8, 16, w + 5, u, -w - 3, u), guard: P(-0.14, -4, 6, 0, 0.1, 19, -14, 15, -5, w, u, -w - 2, u), cguard: P(0.26, -2, y, 0, 0, 19, -11, 17, -2, w + 5, u, -w - 3, u),
      hold: P(-0.08, 0, 3, 0, 0, 42, -30, 34, -20, w + 4, u, -w - 2, u), slam: P(0.8, 10, 12, 0, 0, 42, 30, 28, 32, w + 12, u, -w - 8, u), T: { w: P(-0.05, -2, 5, 0, 0, 10, 6, 8, 8, w, u, -w - 1, u), h: P(0.4, 9, 5, 0, 0, 46, -4, 42, 6, w + 8, u, -w - 5, u), limb: 'F' } };
  }
  var R = Roster.all, order = [];
  function add(id, f) { f.id = id; R[id] = f; order.push(id); }

  // ------------------------------------------------------------------ SEAMUS: everything is a punch, and he does not stop
  add('seamus', {
    name: 'SEAMUS', tag: 'NEVER STOPS', hue: 'fire', col: '#ff8a3c', life: 1000, walk: 3.1, back: 2.3, jump: [11.8, 0.62, 4], w: 26, h: 112, ch: 68, dash: { f: 15, v: 9.6 }, bdash: { f: 21, v: -7 }, dashc: 1,
    fuel: { name: 'STEAM', n: 3, from: 1, onhit: 0.34, col: '#ffd9a8' },
    plan: ['No kicks, no shots. Walk in and punch.', 'Every punch that lands boils a little steam.', 'After any normal lands or is blocked, dash forward: it spends one steam and you keep swinging.', 'Stuck at range? Steam Punch soaks one hit on the way in.'],
    combos: [['ROUND ONE', '5L 5M 5H 6S'], ['PLUMBING', '2L 2M 5H 5S'], ['GOING UP', '2H 8 jM jH'], ['LAST BELL', '5M 5H 2S 5U']],
    moves: {
      '5L': N('JAB', [4, 3, 7], 24, [5, 2], 2.6, [6, 74, 96, 66], { self: 1, pose: 'jab' }), '5M': N('CROSS', [7, 3, 13], 52, [5, 0], 3.6, [8, 84, 92, 58], { pose: 'side', vx: [[3, 8, 2.6]] }), '5H': N('BOILER HOOK', [11, 4, 17], 84, [6, -2], 4.4, [8, 82, 96, 48], { pose: 'link', vx: [[5, 12, 3]] }),
      '2L': LO('SHIN KNUCKLE', [5, 3, 8], 20, [4, 1], 2.6, [6, 70, 30, 0], { self: 1 }), '2M': N('GUT PUNCH', [7, 4, 12], 50, [4, -1], 3.4, [8, 84, 58, 24], { low: 1, pose: 'down' }), '2H': N('BASEMENT UPPERCUT', [9, 5, 23], 82, [0, -10], 3, [0, 62, 158, 40], { up: [1.6, 11.6], jc: 1, inv: [4, 11, 'air'], pose: 'up' }),
      '6M': M('OVERTIME', [20, 4, 15], 66, [4, -2], 3.4, [8, 82, 112, 20], { lvl: 'high', vx: [[8, 20, 2.4]] }), '6H': N('CLOCK IN', [16, 4, 15], 90, [6, 3], 6.5, [10, 106, 98, 54], { vx: [[6, 17, 4.6]], pose: 'smash' }), '4M': N('SLIP AND POP', [10, 4, 14], 58, [4, -3], 4, [6, 78, 104, 60], { inv: [2, 9, 'all'], vx: [[1, 6, -2.4], [7, 13, 3.4]] }),
      jL: AIR('AIR JAB', [4, 6, 8], 26, [13, 9], 2.6, [2, 58, 80, 34], { pose: 'nair' }), jM: AIR('FALLING HOOK', [6, 6, 12], 50, [17, 12], 3.2, [0, 70, 84, 14], { pose: 'fair' }), jH: AIR('ANVIL', [9, 5, 16], 78, [20, 15], 4, [-4, 58, 60, -12], { pose: 'dair', slam: 1 }),
      T: TH('CLINCH AND CLOBBER', 104, 42, [8, 6]), '4T': TH('SPIN HIM ROUND', 104, 42, [-7.4, 6.6], { back: 1, pose: 'T' }),
      '5S': S('STEAM PUNCH', 'Soaks one hit, then lands. Hold it for a bigger one.', [18, 4, 20], { dmg: 96, ob: -5, kb: 9, up: [7, 5], box: [6, 108, 104, 40], armor: [4, 20], vx: [[11, 20, 6]], pose: 'sp_side', hold: 22, big: { dmg: 150 } }),
      '2S': S('BODY WORK', 'Three quick ones to the ribs. Safe if they block all three.', [8, 16, 13], { dmg: 34, oh: 5, ob: -2, kb: 1.4, box: [6, 80, 74, 20], multi: [3, 5], fin: { dmg: 46, kb: 6 }, low: 1, vx: [[4, 22, 2]], pose: 'body' }),
      '6S': S('LAST TRAM HOME', 'Sprints across the street behind a straight right.', [13, 8, 20], { dmg: 80, oh: 3, ob: -8, kb: 6, box: [6, 74, 96, 46], vx: [[4, 20, 10.4]], pose: 'side' }),
      '4S': S('SWAY HOOK', 'Leans out of the way first, then hits.', [16, 4, 17], { dmg: 88, oh: 7, ob: -3, kb: 5, box: [4, 88, 104, 46], inv: [2, 14, 'all'], vx: [[1, 8, -3], [11, 18, 6]], pose: 'link' }),
      '3S': S('PIPE BURST', 'Gut punch that sends them up for more.', [12, 4, 23], { dmg: 72, ob: -9, kb: 3, box: [6, 76, 90, 20], up: [2, 11.4], vx: [[5, 14, 4]], pose: 'ender' }),
      '1S': S('BLOW THE VALVE', 'Costs one steam. Blasts everything off him, shots too.', [6, 8, 18], { fu: 1, dmg: 60, oh: 2, ob: -1, kb: 12, box: [-90, 90, 120, 0], eat: 3, inv: [1, 10, 'shot'], vent: 1, pose: 'sp_down' }),
      '8S': S('RISING BOILER', 'Straight up through anything. Miss and pay for it.', [5, 13, 30], { dmg: 108, ob: -22, kb: 4, box: [-14, 58, 164, 8], up: [2.6, 12], inv: [1, 9, 'all'], lift: [4, 12, 1.8], pose: 'sp_up' }),
      jS: S('MANHOLE', 'Punches the road. The road loses.', [11, 40, 16], { dmg: 84, hs: 22, bs: 18, kb: 4, lvl: 'high', box: [-30, 50, 50, -14], drop: 12, slam: 1, pose: 'sp_down' }),
      '5U': S('FULL STEAM', 'Nine punches and a way out.', [8, 58, 26], { cost: 100, sup: 1, dmg: 26, kb: 0.9, box: [4, 104, 110, 14], multi: [9, 5], fin: { dmg: 90, kb: 8, up: [9, 8] }, ob: -14, inv: [1, 14, 'all'], vx: [[4, 9, 8], [10, 62, 2]], pose: 'sp_super', flurry: 1 }),
      '2U': S('TWELVE ROUNDS', 'All of them. Right now.', [6, 4, 40], { cost: 200, sup: 1, thr: 122, cmd: 1, dmg: 360, len: 118, fling: [9, 9], inv: [1, 9, 'all'], scene: 1, vx: [[2, 8, 5]], pose: 'T' })
    },
    poses: mix(kit(16), {
      '2L': { w: P(0.4, -2, 25, 0, 0, 14, 12, 12, 8, 18, 0, -18, 0), h: P(0.75, 6, 26, 0, -0.4, 46, 26, 8, 6, 24, 0, -22, 0), limb: 'F' },
      '6M': { w: P(-0.35, -6, 4, 0, 0, 20, -4, -26, -44, 14, -8, -20, 0), h: P(0.7, 14, 10, 0, 0, -6, 6, 50, 22, 30, 0, -24, 0), limb: 'B' },
      '4M': { w: P(-0.5, -12, 8, 0, 0.2, 16, -6, 8, 0, 10, 0, -26, 0), h: P(0.35, 10, 5, 0, 0, 54, -8, 4, 2, 26, 0, -20, 0), limb: 'F' },
      body: { w: P(0.55, 2, 22, 0, 0, -8, 12, 34, 12, 20, 0, -20, 0), h: P(0.65, 8, 22, 0, -0.2, 52, 12, 2, 8, 26, 0, -24, 0), g: P(0.65, 8, 22, 0, -0.2, 2, 8, 54, 14, 26, 0, -24, 0), limb: 'F' }
    }),
    ai: { range: [96, 240], far: [['dash', 6], ['walk', 5], ['6S', 3], ['hop', 2], ['5S', 2]], mid: [['dash', 6], ['6S', 3], ['5S', 3], ['4S', 2], ['hop', 3], ['6H', 3]], near: [['5L', 7], ['2L', 6], ['T', 3], ['6M', 3], ['2M', 3], ['4M', 2], ['4S', 1]], anti: ['2H', '8S', '2H'], sp: ['6S', '2S', '3S', '5S'], sup: '5U', big: '2U', supR: 130, lunge: ['6S', 210] }
  });

  // ------------------------------------------------------------------ JILTO: kicks that turn into other kicks
  add('akecheta', {
    name: 'JILTO', tag: 'SIX SHADOWS', hue: 'shade', col: '#35d6c4', life: 960, walk: 3.6, back: 3, jump: [12.6, 0.66, 5], w: 24, h: 106, ch: 64, dash: { f: 14, v: 10.4 }, bdash: { f: 19, v: -9 },
    plan: ['All legs. Fast, thin, and hard to pin down.', 'A kick special that touches them can turn into another one, three in a row, hit or block.', 'Finish on something safe, or finish on Heel Drop and make them guess.', 'Sixth Shadow puts you behind them. Do it when they expect a kick.'],
    combos: [['THREE SHADOWS', '5M 5H 6S 2S 3S'], ['LOW ROAD', '2L 2M 2S 6S'], ['AIR WALK', '2H 8 jM jH'], ['ALL SIX', '5L 5M 5H 6S 5U']],
    moves: {
      '5L': N('SNAP KICK', [4, 3, 7], 21, [5, 2], 2.4, [6, 74, 70, 30], { self: 1, pose: 'jab' }), '5M': N('ROUNDHOUSE', [7, 4, 12], 46, [4, -1], 3.6, [6, 86, 100, 50], { pose: 'side' }), '5H': N('SPINNING HEEL', [11, 4, 18], 76, [5, -4], 4.4, [6, 96, 112, 58], { pose: 'smash', vx: [[5, 12, 2.6]] }),
      '2L': LO('ANKLE FLICK', [4, 3, 8], 18, [4, 1], 2.4, [6, 72, 24, 0], { self: 1 }), '2M': LO('LONG SWEEP', [8, 4, 13], 42, [3, -3], 3.8, [6, 96, 26, 0], { pose: 'down' }), '2H': N('MOON KICK', [9, 5, 22], 74, [0, -10], 3, [-6, 60, 168, 40], { up: [1.6, 12], jc: 1, inv: [4, 12, 'air'], pose: 'usmash' }),
      '6M': M('STEP AND CHOP', [18, 4, 15], 58, [4, -3], 3.2, [6, 80, 110, 20], { lvl: 'high', vx: [[5, 18, 3.4]], hop: 1 }), '4H': N('BACK KICK', [9, 4, 17], 72, [3, -4], 8, [8, 104, 88, 44], {}),
      jL: AIR('AIR SNAP', [4, 6, 7], 24, [13, 9], 2.4, [2, 60, 70, 26], { pose: 'nair' }), jM: AIR('SPLIT KICK', [6, 7, 10], 46, [17, 12], 3, [-46, 72, 74, 20], { pose: 'fair' }), jH: AIR('HEEL FROM HEAVEN', [8, 5, 15], 70, [20, 15], 4, [-2, 72, 80, -6], { pose: 'airDownHeavy', slam: 1 }),
      T: TH('KNEE, KNEE, GOODBYE', 100, 42, [8.6, 6]), '4T': TH('OVER THE SHOULDER', 100, 42, [-8, 7], { back: 1, pose: 'T' }),
      '5S': S('SHADOW CRESCENT', 'A kick that keeps going. Fades out at mid range.', [12, 2, 20], { shots: [[0, { k: 'cres', x: 60, y: 64, vx: 8, r: 17, hp: 1, dmg: 46, hs: 21, bs: 15, kb: 3.4, life: 26 }]], pose: 'side' }),
      '6S': S('FLYING SIDE KICK', 'Covers half the street. Turns into other kicks.', [8, 9, 14], { fly: 24, dmg: 64, oh: 4, ob: -4, kb: 3.2, box: [4, 78, 96, 40], vx: [[3, 17, 9]], rek: 1, pose: 'dashAttack' }),
      '2S': S('GROUND FAN', 'Spinning sweep. Hits low. Turns into other kicks.', [8, 7, 16], { dmg: 58, oh: 4, ob: -5, kb: 2.4, lvl: 'low', low: 1, box: [-50, 92, 30, 0], vx: [[2, 12, 3]], rek: 1, pose: 'dsmash' }),
      '4S': S('HEEL DROP', 'Overhead. Turns into other kicks.', [16, 4, 16], { dmg: 70, oh: 5, ob: -2, kb: 2.6, lvl: 'high', box: [4, 84, 118, 16], vx: [[6, 17, 3]], rek: 1, pose: 'chop' }),
      '3S': S('RISING LADDER', 'Three kicks going up. Knocks them into the air.', [8, 15, 24], { dmg: 26, ob: -14, kb: 1.2, box: [0, 66, 140, 24], multi: [3, 4], fin: { dmg: 44, up: [2.6, 10.6] }, vx: [[4, 20, 3]], rek: 1, pose: 'up' }),
      '1S': S('SIXTH SHADOW', 'Gone. Then behind them. Can follow any kick special.', [7, 2, 15], { inv: [3, 12, 'all'], port: [9, 'behind', 62], rek: 1, util: 1, pose: 'sp_down' }),
      '8S': S('EVENING STAR', 'Backflip kick that beats jump-ins.', [5, 9, 28], { dmg: 94, ob: -20, kb: 4, box: [-18, 58, 160, 14], up: [2, 11], inv: [1, 8, 'all'], lift: [4, 11, 0.6], pose: 'sp_up' }),
      jS: S('HAWK DIVE', 'Straight down at an angle. Bounce off them if it lands.', [8, 40, 12], { dmg: 62, hs: 21, bs: 15, kb: 3, lvl: 'high', box: [-10, 52, 40, -14], drop: 9, dive: 7, pose: 'dair' }),
      '5U': S('SIX SHADOWS', 'Five of him kick. The sixth one hurts.', [7, 52, 26], { cost: 100, sup: 1, dmg: 32, kb: 0.8, box: [0, 112, 130, 0], multi: [6, 7], fin: { dmg: 120, kb: 8, up: [8, 9] }, ob: -14, inv: [1, 13, 'all'], vx: [[4, 10, 10], [11, 52, 2]], pose: 'sp_super', flurry: 1 }),
      '2U': S('NOBODY THERE', 'He was never in front of you.', [10, 46, 28], { cost: 200, sup: 1, dmg: 46, kb: 0.6, box: [-20, 112, 140, 0], multi: [7, 6], fin: { dmg: 170, kb: 9, up: [9, 10] }, ob: -16, inv: [1, 16, 'all'], port: [8, 'behind', 64], vx: [[11, 50, 1.6]], pose: 'smash', flurry: 1 })
    },
    poses: mix(kit(15), {
      '2L': { w: P(0.2, -3, 25, 0, 0, 16, 6, 10, 12, 12, -8, -16, 0), h: P(-0.15, -5, 26, 0, 0.1, 14, 8, -12, 18, 52, -4, -12, 0), limb: 'f' },
      '6M': { w: P(-0.3, 0, -6, 0, 0, 16, -4, -16, 2, 26, -70, -8, -14), h: P(0.3, 9, 2, 0, 0, 8, 12, -20, 0, 50, -10, -18, -4), limb: 'f' }, chop: { w: P(-0.45, 0, -4, 0, 0, 14, -8, -18, 0, 26, -84, -8, 0), h: P(0.35, 8, 8, 0, 0, 10, 14, -24, 2, 54, -6, -20, 0), limb: 'f' },
      '4H': { w: P(0.35, -2, 4, 0, 0, 16, 10, -12, 8, 8, 0, 14, -24), h: P(1.15, 6, 2, 0, -0.5, 18, 18, -8, 18, 4, 0, 66, -48), limb: 'r', yaw: 1 }
    }),
    ai: { range: [98, 260], far: [['dash', 6], ['walk', 3], ['5S', 3], ['hop', 3], ['6S', 2]], mid: [['6S', 5], ['5S', 3], ['dash', 4], ['hop', 4], ['1S', 2], ['2M', 3], ['bdash', 1]], near: [['5L', 6], ['2L', 7], ['T', 3], ['6M', 3], ['2M', 3], ['4S', 3], ['1S', 1], ['bdash', 1]], anti: ['2H', '8S', '2H'], sp: ['6S', '2S', '4S', '3S'], rek: { '6S': ['2S', '4S', '3S', '1S'], '2S': ['4S', '6S', '3S'], '4S': ['2S', '3S', '6S'], '3S': ['6S', null] }, sup: '5U', big: '2U', supR: 130, lunge: ['6S', 200], air: ['jS', 0.1, 40, 170] }
  });

  // ------------------------------------------------------------------ VIKTOR: get close, then it is over
  add('viktor', {
    name: 'VIKTOR', tag: 'WINTER GRAPPLER', hue: 'ice', col: '#8fb4ff', life: 1150, walk: 1.9, back: 1.4, jump: [11, 0.64, 3], w: 32, h: 132, ch: 80, dash: { f: 25, v: 6.6 }, bdash: { f: 27, v: -5 },
    plan: ['Slow and huge. One good guess is a quarter of their life.', 'Winter Coat soaks the next hit. Put it on, then walk.', 'Up close: block it and Bear Hug takes you. Jump it and Snow Shovel takes you.', 'Cold Breath makes them slow. Slow things get grabbed.'],
    combos: [['SHOVEL WORK', '5L 5M 5H 4S'], ['BLACK ICE', '2L 2M 2S'], ['SNOWFALL', '2H 3S'], ['WHITEOUT', '5M 2H 3S']],
    moves: {
      '5L': N('PALM', [6, 3, 10], 32, [4, 1], 3, [8, 80, 108, 70], { pose: 'jab' }), '5M': N('FOREARM', [10, 4, 15], 66, [4, -3], 4, [8, 92, 104, 50], { pose: 'side', vx: [[4, 11, 2.2]] }), '5H': N('DOUBLE FIST', [15, 5, 22], 108, [4, -6], 5, [8, 108, 116, 40], { pose: 'ender', vx: [[8, 16, 2.8]] }),
      '2L': LO('BOOT SCRAPE', [6, 3, 11], 28, [3, 0], 3, [8, 80, 28, 0], {}), '2M': LO('KNEE HIGH SNOW', [10, 5, 16], 58, [3, -5], 4, [8, 104, 30, 0], {}), '2H': N('RISING PALMS', [11, 6, 25], 90, [0, -12], 3, [-10, 72, 178, 50], { up: [1.2, 11.2], inv: [5, 14, 'air'], pose: 'up' }),
      '6M': M('HEADBUTT', [22, 4, 17], 80, [4, -3], 3, [8, 84, 130, 40], { lvl: 'high', vx: [[9, 22, 2.4]] }), '6H': M('LOG SPLITTER', [27, 5, 24], 138, [0, -4], 6, [8, 112, 130, 0], { up: [3, 6], armor: [7, 26], crush: 1, vx: [[12, 27, 2.6]], pose: 'smash' }), '4M': N('SHOVE', [8, 4, 17], 50, [1, -5], 11, [6, 84, 100, 50], { pose: 'sp_side' }),
      jL: AIR('KNEE', [5, 8, 9], 34, [14, 10], 3, [-6, 52, 60, 10], { pose: 'nair' }), jM: AIR('ELBOW', [8, 6, 13], 60, [17, 12], 3.4, [-8, 72, 90, 24], { pose: 'fair' }), jH: AIR('BELLY FLOP', [9, 14, 18], 92, [21, 16], 3, [-40, 58, 60, -6], { pose: 'dair', slam: 1 }),
      T: TH('GET OUT OF MY SNOW', 125, 46, [9, 7], { thr: 98 }), '4T': TH('OTHER WAY', 125, 46, [-8, 7], { back: 1, thr: 98, pose: 'T' }),
      '5S': S('WINTER COAT', 'Shrugs off the next hit completely in the way. Lasts seven seconds.', [20, 2, 12], { buff: 'COAT ON', util: 1, pose: 'coat' }),
      '1S': S('BEAR HUG', 'Cannot be blocked. Biggest grab in the game. Jump it.', [8, 4, 34], { thr: 128, cmd: 1, dmg: 210, len: 66, fling: [3, 11], ex: 1, pose: 'T' }),
      '6S': S('SLEIGH RIDE', 'Runs through a hit and grabs. They can block the run, not the grab.', [20, 9, 26], { thr: 92, cmd: 1, dmg: 150, len: 50, fling: [9, 6], armor: [4, 24], vx: [[8, 28, 7.4]], ex: 1, pose: 'dashAttack' }),
      '2S': S('CRACK THE POND', 'Stamps. A ridge of ice runs out along the road. Hits low.', [18, 3, 24], { low: 1, shots: [[0, { k: 'ridge', x: 56, y: 14, vx: 7.4, r: 14, hp: 2, dmg: 62, hs: 24, bs: 17, kb: 3, lvl: 'low', up: [1.6, 5], life: 34 }]], pose: 'sp_down', stamp: 1 }),
      '3S': S('SNOW SHOVEL', 'Snatches them out of the air.', [8, 9, 28], { thr: 116, air: 1, cmd: 1, dmg: 140, len: 48, fling: [5, 9], ex: 1, inv: [1, 12, 'air'], pose: 'sp_up' }),
      '4S': S('SWAT', 'Backhand that sends shots back where they came from.', [8, 10, 18], { dmg: 84, ob: -7, oh: 3, kb: 8, box: [0, 118, 124, 30], eat: 9, reflect: 1, pose: 'swat' }),
      '8S': S('LARIAT', 'Both arms out, spinning. Shots go straight past him.', [9, 26, 22], { dmg: 88, ob: -10, kb: 6, up: [6, 6], box: [-86, 86, 126, 60], inv: [3, 34, 'shot'], vx: [[8, 34, 2.4]], pose: 'lariat', twirl: 2 }),
      jS: S('AVALANCHE', 'All of him, all at once.', [10, 40, 22], { dmg: 104, hs: 24, bs: 20, kb: 4, lvl: 'high', box: [-46, 62, 60, -14], drop: 11, slam: 1, pose: 'dair' }),
      '5U': S('SIBERIAN EXPRESS', 'Soaks everything, then grabs. Beats any block.', [14, 8, 36], { cost: 100, sup: 1, thr: 120, cmd: 1, dmg: 300, len: 84, fling: [5, 13], ex: 1, inv: [1, 14, 'all'], vx: [[8, 20, 7]], pose: 'sp_side' }),
      '2U': S('RUSSIAN WINTER', 'Nobody has ever won against it.', [6, 5, 44], { cost: 200, sup: 1, thr: 144, cmd: 1, dmg: 440, len: 124, fling: [6, 12], inv: [1, 10, 'all'], scene: 1, pose: 'sp_super' })
    },
    poses: mix(kit(18), {
      '2L': { w: P(0.3, -3, 26, 0, 0, 24, 12, -12, 18, 14, -6, -20, 0), h: P(0.05, -4, 26, 0, 0, 22, 10, -18, 16, 54, -3, -18, 0), limb: 'f' }, '2M': { w: P(0.7, 0, 28, 0, 0, -18, 10, 14, 18, 22, 0, -22, 0), h: P(1.1, 10, 28, 0, -0.6, 56, 24, 20, 26, 30, 0, -30, 0), limb: 'F' },
      '6M': { w: P(-0.5, -6, 4, 0, -0.5, 26, 6, -26, 6, 18, 0, -24, 0), h: P(0.95, 18, 8, 0, 0.3, -20, 18, -26, 14, 34, 0, -28, 0), limb: '' }, coat: { w: P(0.1, 0, 6, 0, 0.2, 26, -10, -26, -10, 20, 0, -20, 0), h: P(-0.15, 0, 2, 0, -0.3, 14, 4, -6, 8, 22, 0, -22, 0), limb: '' },
      swat: { w: P(0.25, 4, 8, 0, 0, -26, -4, -30, 12, 20, 0, -22, 0), h: P(-0.1, 4, 6, 0, 0, 58, -10, -34, 10, 28, 0, -24, 0), limb: 'F' }, lariat: { w: P(0.1, 0, 14, 0, 0, 20, 4, -24, 4, 20, 0, -20, 0), h: P(0.02, 0, 5, 0, 0, 60, -8, -60, -8, 22, 0, -22, 0), limb: 'F' }
    }),
    ai: { range: [118, 270], far: [['walk', 7], ['5S', 4], ['2S', 3], ['dash', 4], ['hop', 1]], mid: [['walk', 5], ['6S', 4], ['2S', 3], ['5S', 1], ['dash', 3], ['5H', 2], ['8S', 1], ['hop', 2]], near: [['1S', 7], ['5L', 4], ['2L', 4], ['T', 3], ['6M', 3], ['2M', 2], ['4M', 1], ['6H', 1]], anti: ['3S', '3S', '2H'], sp: ['6S', '4S', '2S'], sup: '5U', big: '2U', supR: 118, lunge: ['6S', 200], swat: '4S' }
  });

  // ------------------------------------------------------------------ KHARUN: mark them, then hit them hard
  add('storm', {
    name: 'KHARUN', tag: 'STORM KING', hue: 'storm', col: '#ff5470', life: 1050, walk: 2.4, back: 1.9, jump: [11.8, 0.6, 3.8], w: 28, h: 122, ch: 74, dash: { f: 18, v: 8.4 }, bdash: { f: 22, v: -6.6 },
    plan: ['His lightning leaves a mark. Up to three.', 'Any heavy cashes the marks in for extra damage.', 'Three marks and a heavy throws them into the sky. That is the combo.', 'Play at sword length. Make them come through the thunder.'],
    combos: [['TAXES', '5L 5M 5S'], ['PAID IN FULL', '2M 5H 6S'], ['CORONATION', '2H 8 jM jH'], ['ROYAL DECREE', '5M 5H 6S 5U']],
    moves: {
      '5L': N('BACKHAND', [5, 3, 8], 28, [4, 1], 3, [6, 80, 106, 70], { pose: 'jab' }), '5M': N('SCEPTRE HAND', [8, 4, 14], 58, [4, -2], 4, [8, 92, 98, 54], { pose: 'side', shk: 1 }), '5H': N('KNEEL', [13, 4, 20], 92, [4, -5], 5.4, [8, 104, 112, 40], { pose: 'smash', cash: 1, vx: [[6, 14, 3]] }),
      '2L': LO('BOOT', [5, 3, 9], 24, [3, 0], 3, [6, 76, 26, 0], {}), '2M': LO('GROUND CURRENT', [9, 4, 14], 52, [3, -4], 3.8, [8, 102, 26, 0], { shk: 1 }), '2H': N('RISE, PEASANT', [10, 5, 23], 84, [0, -10], 3, [0, 66, 172, 46], { up: [1.6, 11.6], jc: 1, inv: [5, 13, 'air'], cash: 1, pose: 'usmash' }),
      '6M': M('LOOK UP', [20, 4, 16], 70, [3, -4], 3.4, [6, 86, 116, 20], { lvl: 'high', vx: [[8, 20, 2.4]] }), '6H': N('CROWN BREAKER', [17, 5, 19], 100, [3, -3], 9, [10, 122, 104, 46], { cash: 1, vx: [[7, 18, 4]], pose: 'link' }), '4M': N('ELBOW ROOM', [7, 4, 15], 54, [2, -4], 7, [4, 68, 130, 70], { pose: 'ender' }),
      jL: AIR('AIR BACKHAND', [5, 7, 8], 28, [13, 9], 2.8, [0, 60, 90, 36], { pose: 'nair' }), jM: AIR('STATIC', [7, 7, 11], 52, [17, 12], 3.2, [-14, 72, 90, 20], { pose: 'fair', shk: 1 }), jH: AIR('GAVEL', [9, 5, 16], 82, [20, 15], 4, [-4, 74, 70, -10], { pose: 'dair', slam: 1, cash: 1 }),
      T: TH('ON YOUR KNEES', 104, 44, [6, 7], { shk: 1 }), '4T': TH('BANISHED', 104, 44, [-9, 6], { back: 1, shk: 1, pose: 'T' }),
      '5S': S('SPARK', 'Quick bolt from the hand. Leaves a mark. Dies out at mid range.', [10, 2, 20], { shots: [[0, { k: 'spark', x: 62, y: 74, vx: 13, r: 12, hp: 1, dmg: 42, hs: 21, bs: 14, kb: 3, life: 20, shk: 1 }]], pose: 'sp_neutral' }),
      '2S': S('THUNDER, COME', 'A bolt falls where they stand. Two marks. Keep moving.', [16, 2, 22], { solo: 'bolt', shots: [[0, { k: 'bolt', b: 'zone', at: 'foe', r: 34, h: 420, arm: 34, act: 6, follow: 1.1, dmg: 66, hs: 28, bs: 20, kb: 2, shk: 2, up: [0.8, 7] }]], pose: 'sp_down' }),
      '6S': S('RIDE THE LIGHTNING', 'Shoulder first across the street. Leaves a mark.', [11, 9, 20], { dmg: 66, oh: 3, ob: -8, kb: 5, box: [0, 64, 104, 24], vx: [[6, 20, 10.5]], shk: 1, pose: 'sp_side' }),
      '4S': S('CROWN OF SPARKS', 'A cage of lightning around him. Eats shots.', [12, 18, 20], { dmg: 28, oh: 3, ob: -6, kb: 2, box: [-72, 78, 134, 10], multi: [3, 6], fin: { dmg: 36, kb: 7 }, shk: 1, eat: 2, crown: 1, pose: 'ender' }),
      '3S': S('EXECUTION', 'Slow drop of the fist. Cashes marks and floors them.', [22, 5, 22], { dmg: 112, ob: -6, kb: 4, box: [6, 100, 130, 0], up: [2.4, 6], cash: 1, crush: 1, vx: [[12, 23, 3]], pose: 'smash' }),
      '1S': S('TRIBUTE', 'A grab they cannot block. Takes two marks worth of dignity.', [10, 4, 30], { thr: 100, cmd: 1, dmg: 120, len: 50, fling: [5, 9], shk: 2, ex: 1, vx: [[2, 9, 2.4]], pose: 'T' }),
      '8S': S('ASCEND', 'Up on a bolt of his own.', [6, 12, 30], { dmg: 104, ob: -21, kb: 4, box: [-20, 56, 166, 6], up: [2.6, 12], inv: [1, 9, 'all'], lift: [5, 12.2, 1], cash: 1, pose: 'sp_up' }),
      jS: S('THUNDER STEP', 'Kicks down out of the sky, lightning first.', [10, 40, 14], { dmg: 72, hs: 21, bs: 16, kb: 3.4, lvl: 'high', box: [-16, 54, 44, -14], drop: 11, dive: 5.5, shk: 1, pose: 'dair' }),
      '5U': S('THUNDER ROAD', 'Four bolts, marching away from him.', [12, 4, 40], { cost: 100, sup: 1, inv: [1, 14, 'all'], shots: rep(1, 0, function () { return { k: 'bolt', b: 'zone', x: 60, r: 40, h: 430, arm: 3, act: 6, dmg: 70, hs: 44, bs: 34, kb: 2, sup: 1 }; }).concat([1, 2, 3].map(function (i) { return [i, { k: 'bolt', b: 'zone', x: 60 + i * 74, r: 42, h: 430, arm: 3 + i * 9, act: 6, dmg: i === 3 ? 110 : 66, hs: 40, bs: 30, kb: 2, sup: 1, up: i === 3 ? [6, 11] : [3.4, 6] }]; })), pose: 'sp_super' }),
      '2U': S("THE KING'S DUE", 'Everything they owe, with interest. Marks hurt more.', [9, 5, 38], { cost: 200, sup: 1, dmg: 300, ob: -18, kb: 6, box: [0, 134, 150, 0], up: [5, 13], cash: 1, inv: [1, 15, 'all'], vx: [[4, 10, 9]], pose: 'smash', nuke: 1 })
    },
    poses: mix(kit(17), {
      '2L': { w: P(0.25, -3, 25, 0, 0, 20, 6, -14, 10, 14, -6, -18, 0), h: P(0, -4, 25, 0, 0, 18, 4, -20, 8, 52, -3, -16, 0), limb: 'f' }, '2M': { w: P(0.4, 0, 26, 0, 0, 6, -16, -14, 14, 18, 0, -20, 0), h: P(0.85, 8, 27, 0, -0.4, 54, 26, -20, 6, 26, 0, -26, 0), limb: 'F' },
      '6M': { w: P(-0.35, -4, 0, 0, -0.2, 12, -56, -20, 6, 16, 0, -20, 0), h: P(0.65, 12, 9, 0, 0.1, 48, 26, -24, 2, 30, 0, -24, 0), limb: 'F' }
    }),
    ai: { range: [118, 270], far: [['2S', 6], ['walk', 4], ['5S', 1], ['dash', 3], ['wait', 1]], mid: [['5S', 5], ['2S', 4], ['6S', 3], ['walk', 3], ['2M', 3], ['6H', 2], ['hop', 2]], near: [['5L', 5], ['2L', 5], ['1S', 3], ['6M', 3], ['T', 2], ['5M', 3], ['2M', 3], ['4S', 1]], anti: ['2H', '8S', '4M'], sp: ['6S', '5S', '4S'], sup: '5U', big: '2U', supR: 280, lunge: ['6S', 220], mark: 1 }
  });

  // ------------------------------------------------------------------ KORA: spear pulls in, shield sends back
  add('kora', {
    name: 'KORA', tag: 'KEEPER OF THE PORCH', hue: 'fire', col: '#e0483c', life: 1050, walk: 2.5, back: 2, jump: [11.8, 0.62, 3.9], w: 26, h: 114, ch: 70, dash: { f: 18, v: 8.2 }, bdash: { f: 21, v: -6.8 },
    plan: ['The longest honest reach in the game.', 'Spear Cast drags them to you. Shield Rush walks through shots.', 'Throw the shield and it comes back. While it is gone, so are your shield moves.', 'Shield Up catches one hit and answers it.'],
    combos: [['OFF THE PORCH', '5L 5M 5H 6S'], ['COME HERE', '2M 5H 5S'], ['OVER THE FENCE', '2H 8 jM jH'], ['STAY OUT', '5M 5H 6S 5U']],
    moves: {
      '5L': N('SPEAR TAP', [6, 3, 9], 26, [4, 1], 3, [10, 104, 96, 66], { pose: 'jab' }), '5M': N('LONG THRUST', [10, 4, 16], 56, [3, -4], 4.4, [16, 132, 90, 58], { pose: 'side' }), '5H': N('SHIELD BASH', [12, 4, 18], 84, [6, -3], 5, [4, 82, 108, 40], { pose: 'link', vx: [[5, 13, 3.6]], need: 'shield' }),
      '2L': LO('BUTT END', [5, 3, 9], 22, [3, 0], 3, [6, 78, 28, 0], {}), '2M': LO('ANKLE SPEAR', [10, 4, 17], 50, [3, -5], 3.8, [14, 130, 26, 0], {}), '2H': N('RAISE THE SPEAR', [11, 6, 24], 82, [0, -11], 3, [4, 72, 188, 60], { up: [1.6, 11.4], jc: 1, inv: [5, 14, 'air'], pose: 'sp_up' }),
      '6M': M('SHIELD EDGE', [20, 4, 16], 66, [4, -3], 3.4, [6, 78, 116, 20], { lvl: 'high', vx: [[8, 20, 2.6]], need: 'shield' }), '6H': N('BATTERING LINE', [20, 5, 20], 104, [2, -5], 9, [16, 152, 92, 50], { vx: [[9, 21, 3.6]], pose: 'smash' }), '4M': N('SPEAR SWEEP BACK', [8, 5, 16], 52, [2, -6], 8, [4, 96, 104, 40], { pose: 'ender' }),
      jL: AIR('AIR TAP', [5, 6, 8], 26, [13, 9], 2.8, [4, 82, 84, 40], { pose: 'jab' }), jM: AIR('SPIN GUARD', [7, 7, 12], 50, [17, 12], 3.2, [-40, 76, 86, 20], { pose: 'nair' }), jH: AIR('SKEWER', [9, 6, 16], 78, [20, 15], 3.6, [0, 88, 60, -20], { pose: 'dspear' }),
      T: TH('GET OFF MY PORCH', 104, 44, [10, 6]), '4T': TH('OUT THE BACK', 104, 44, [-8, 7], { back: 1, pose: 'T' }),
      '5S': S('SPEAR CAST', 'Spear on a chain. If it lands, it drags them in.', [14, 2, 24], { shots: [[0, { k: 'spear', x: 70, y: 70, vx: 13, r: 12, hp: 2, dmg: 48, hs: 34, bs: 15, kb: 2, life: 19, pull: 1 }]], pose: 'sp_neutral' }),
      '6S': S('SHIELD RUSH', 'Runs behind the shield. Shots bounce off.', [12, 10, 20], { dmg: 78, oh: 3, ob: -5, kb: 7, box: [2, 68, 112, 20], inv: [3, 24, 'shot'], vx: [[6, 22, 7.6]], need: 'shield', pose: 'link' }),
      '2S': S('SHIELD TOSS', 'Goes out, comes back, hits both ways. Behind them is the good one.', [15, 2, 20], { solo: 'shield', shots: [[0, { k: 'shield', x: 60, y: 62, vx: 8.4, rv: 8.4, r: 18, hp: 3, dmg: 52, hs: 23, bs: 17, kb: 3, life: 400, ret: 34 }]], pose: 'sp_side' }),
      '4S': S('SHIELD UP', 'Catches one hit, even a shot, and answers it.', [4, 20, 18], { parry: [3, 22], rip: 'xR', util: 1, need: 'shield', pose: 'block2' }),
      '3S': S('PORCH LIGHT', 'Stamps the spear down. Fire jumps up in front.', [16, 3, 22], { shots: [[0, { k: 'fire', b: 'zone', x: 98, r: 32, h: 120, arm: 2, act: 7, dmg: 70, hs: 24, bs: 18, kb: 3, up: [2, 9] }]], pose: 'sp_down', stamp: 1 }),
      '1S': S('TRIP WIRE', 'Hooks the ankle with the spear and pulls. Hits low.', [15, 4, 20], { dmg: 58, oh: 6, ob: -7, kb: 0, lvl: 'low', low: 1, box: [20, 150, 26, 0], pull: 1, pose: '2M' }),
      '8S': S('OVER THE WALL', 'Vaults up behind the spear.', [6, 12, 29], { dmg: 98, ob: -20, kb: 4, box: [-6, 62, 182, 10], up: [2.4, 12], inv: [1, 9, 'all'], lift: [5, 12, 1.6], pose: 'sp_up' }),
      jS: S('PIN THE RUG', 'Spear first, straight down.', [11, 40, 17], { dmg: 80, hs: 22, bs: 17, kb: 3, lvl: 'high', box: [-10, 44, 50, -20], drop: 12, slam: 1, pose: 'dspear' }),
      '5U': S('HOLD THE LINE', 'Eight thrusts and a shove.', [10, 54, 28], { cost: 100, sup: 1, dmg: 27, kb: 0.8, box: [6, 156, 110, 10], multi: [8, 6], fin: { dmg: 96, kb: 10, up: [9, 7] }, ob: -14, inv: [1, 14, 'all'], vx: [[4, 9, 7], [10, 54, 1.4]], pose: 'sp_super', flurry: 1 }),
      '2U': S('THIS! IS! MY! PORCH!', 'You know the one.', [7, 5, 42], { cost: 200, sup: 1, thr: 126, cmd: 1, dmg: 380, len: 118, fling: [15, 8], inv: [1, 10, 'all'], scene: 1, ex: 1, pose: 'T' }),
      xR: M('ANSWER', [6, 6, 18], 96, [0, -4], 7, [0, 130, 120, 20], { up: [6, 8], spc: 1, hid: 1, pose: 'link', inv: [0, 10, 'all'] })
    },
    poses: mix(kit(17), {
      '2L': { w: P(0.4, -2, 25, 0, 0, 2, 12, 10, 6, 18, 0, -18, 0), h: P(0.65, 5, 26, 0, -0.3, 30, 26, 14, 8, 22, 0, -22, 0), limb: 'F' }, '2M': { w: P(0.35, -4, 26, 0, 0, -8, 18, 18, 6, 18, 0, -22, 0), h: P(0.7, 9, 27, 0, -0.35, 48, 32, 6, 12, 28, 0, -26, 0), limb: 'F' },
      '6M': { w: P(-0.35, -5, 2, 0, 0, -20, 8, 16, -44, 14, 0, -20, 0), h: P(0.6, 12, 9, 0, 0, -22, 6, 46, 20, 30, 0, -24, 0), limb: 'B' }, dspear: { w: P(-0.1, 0, -4, 0, 0, 10, -40, 12, 0, 10, -28, -10, -24), h: P(0.45, 0, 0, 0, 0.3, 24, 46, 10, 6, 8, -32, -14, -30), limb: 'F' },
      block2: { w: P(0.12, 0, 10, 0, 0, -14, 10, 24, 4, 20, 0, -20, 0), h: P(0.18, 2, 12, 0, 0, -18, 6, 34, 2, 24, 0, -22, 0), limb: '' }, guard: P(-0.05, -3, 7, 0, 0.1, -12, 12, 26, 0, 17, 0, -19, 0), cguard: P(0.28, -2, 25, 0, 0, -12, 16, 26, 2, 22, 0, -20, 0)
    }),
    ai: { range: [128, 290], far: [['2S', 5], ['walk', 4], ['5S', 1], ['dash', 3], ['wait', 1]], mid: [['5M', 5], ['2M', 4], ['5S', 4], ['6S', 3], ['1S', 3], ['2S', 2], ['6H', 2], ['walk', 1]], near: [['5L', 5], ['2L', 5], ['5H', 3], ['6M', 3], ['T', 3], ['4M', 2], ['3S', 1]], anti: ['2H', '8S', '2H'], sp: ['6S', '3S', '5S'], sup: '5U', big: '2U', supR: 160, lunge: ['6S', 190], parry: '4S' }
  });

  // ------------------------------------------------------------------ PAPA COLE: lets you go first
  add('cole', {
    name: 'PAPA COLE', tag: 'CANE MASTER', rep: 0.8, hue: 'volt', col: '#e8a83c', life: 950, walk: 2.3, back: 2.2, jump: [11.4, 0.6, 3.6], w: 24, h: 112, ch: 68, dash: { f: 19, v: 7.6 }, bdash: { f: 20, v: -8 },
    plan: ['Patient. The cane is long and he has seen it all before.', 'Try It catches any hit, high or low, and gives it back.', 'Hook them in with the crook, trip them, walk away.', 'The slipper goes over their shots. Belt or slipper, they choose.'],
    combos: [['MANNERS', '5L 5M 5H 5S'], ['SIT DOWN', '2L 2M 1S'], ['GET UP', '2H 8 jM jH'], ['OLD SCHOOL', '5M 5H 5S 5U']],
    moves: {
      '5L': N('CANE TAP', [5, 3, 8], 24, [4, 1], 3, [8, 90, 98, 66], { pose: 'side' }), '5M': N('PALM CHECK', [8, 4, 13], 52, [4, -1], 5, [6, 78, 100, 60], { pose: 'link', vx: [[3, 9, 2.4]] }), '5H': N('FULL SWING', [13, 4, 19], 84, [4, -5], 5.4, [10, 120, 108, 50], { pose: 'ender' }),
      '2L': LO('TOE POKE', [5, 3, 9], 20, [3, 0], 2.8, [8, 84, 24, 0], {}), '2M': LO('ANKLE CRACK', [9, 4, 14], 48, [3, -4], 4, [10, 112, 28, 0], {}), '2H': N('HAT TIP', [10, 5, 23], 78, [0, -10], 3, [0, 70, 178, 50], { up: [1.6, 11.6], jc: 1, inv: [5, 13, 'air'], pose: 'usmash' }),
      '6M': M('KNOCK KNOCK', [21, 4, 16], 64, [4, -3], 3.2, [10, 108, 116, 20], { lvl: 'high' }), '4H': N('STEP BACK STRIKE', [14, 4, 16], 82, [3, -3], 7, [14, 132, 100, 48], { vx: [[1, 9, -4.4], [12, 16, 2]], pose: 'smash' }), '6H': N('GOING FOR A WALK', [18, 4, 18], 88, [5, 1], 5, [10, 116, 96, 40], { vx: [[5, 19, 4.4]], pose: 'smash' }),
      jL: AIR('AIR TAP', [5, 6, 8], 24, [13, 9], 2.6, [2, 76, 84, 40], { pose: 'side' }), jM: AIR('PROPELLER', [7, 8, 11], 48, [17, 12], 3, [-50, 78, 90, 24], { pose: 'nair' }), jH: AIR('CANE DROP', [9, 5, 16], 74, [20, 15], 4, [0, 86, 84, -10], { pose: 'dcane', slam: 1 }),
      T: TH('BY THE EAR', 100, 46, [7, 6]), '4T': TH('EXCUSE ME', 100, 42, [-8.4, 6], { back: 1, pose: 'T' }),
      '5S': S('ONE HUNDRED TAPS', 'Six quick jabs of the cane.', [9, 24, 15], { dmg: 16, oh: 4, ob: -4, kb: 0.8, box: [6, 116, 104, 44], multi: [6, 4], fin: { dmg: 30, kb: 7 }, vx: [[4, 32, 1.6]], pose: 'sp_side', flurry: 1 }),
      '2S': S('TRY IT', 'Waits for you to swing. Then it is his turn. Loses to grabs.', [3, 24, 16], { parry: [2, 26], rip: 'xR', util: 1, pose: 'sp_down' }),
      '6S': S('COME HERE', 'Hooks them with the crook and drags them over.', [15, 4, 20], { dmg: 46, oh: 8, ob: -6, kb: 0, box: [30, 176, 100, 50], pull: 1, pose: 'side', crook: 1 }),
      '4S': S('LAY THE LAW', 'Big overhead. Slow, but they have to stand up for it.', [25, 5, 20], { dmg: 98, ob: -2, kb: 4, lvl: 'high', box: [8, 122, 140, 0], up: [2, 5], vx: [[12, 25, 2.4]], pose: 'law' }),
      '3S': S('THE SLIPPER', 'Sails over shots and lands on heads.', [16, 2, 18], { solo: 'slipper', shots: [[0, { k: 'slipper', x: 30, y: 100, vx: 5.4, vy: 7.4, g: 0.36, r: 13, hp: 1, dmg: 56, hs: 24, bs: 18, kb: 3, lvl: 'high', life: 58 }]], pose: 'jab' }),
      '1S': S('SIT DOWN, SON', 'Long low sweep of the cane. They will.', [14, 5, 24], { dmg: 72, ob: -12, kb: 3, lvl: 'low', low: 1, box: [8, 130, 28, 0], up: [2.2, 4.8], vx: [[4, 14, 2.6]], pose: '2M' }),
      '8S': S('STILL GOT IT', 'Backflip kick. He regrets it on the way down.', [5, 9, 31], { dmg: 96, ob: -21, kb: 4, box: [-10, 58, 164, 20], up: [2, 11.6], inv: [1, 8, 'all'], lift: [4, 11.4, -0.8], pose: 'sp_up' }),
      jS: S('CANE STAND', 'Plants the cane and bounces off it.', [9, 40, 13], { dmg: 70, hs: 21, bs: 16, kb: 3, lvl: 'high', box: [-18, 46, 40, -24], drop: 10, slam: 1, pose: 'dcane' }),
      '5U': S('RESPECT YOUR ELDERS', 'Eleven taps and one full swing.', [8, 60, 26], { cost: 100, sup: 1, dmg: 20, kb: 0.7, box: [4, 128, 116, 10], multi: [12, 4], fin: { dmg: 112, kb: 9, up: [8, 9] }, ob: -14, inv: [1, 13, 'all'], vx: [[4, 9, 7], [10, 56, 1.8]], pose: 'sp_super', flurry: 1 }),
      '2U': S('THE TALK', 'It lasts four hours.', [7, 5, 42], { cost: 200, sup: 1, thr: 128, cmd: 1, dmg: 360, len: 118, fling: [7, 11], inv: [1, 10, 'all'], scene: 1, ex: 1, pose: 'T' }),
      xR: M('GIVE IT BACK', [7, 5, 18], 118, [0, -4], 6, [0, 126, 130, 10], { up: [4, 10.5], spc: 1, hid: 1, inv: [0, 11, 'all'], pose: 'ender' })
    },
    poses: mix(kit(14), {
      '2L': { w: P(0.35, -2, 24, 0, 0, 8, 16, -12, 6, 16, 0, -16, 0), h: P(0.5, 4, 25, 0, -0.2, 38, 30, -16, 6, 20, 0, -20, 0), limb: 'F' }, '2M': { w: P(0.4, 0, 25, 0, 0, -18, 22, -16, 6, 16, 0, -20, 0), h: P(0.7, 8, 27, 0, -0.35, 50, 30, -24, 4, 26, 0, -24, 0), limb: 'F' },
      '6M': { w: P(-0.25, -4, 2, 0, -0.1, 10, -52, -18, 6, 14, 0, -18, 0), h: P(0.45, 9, 7, 0, 0, 50, 14, -24, 2, 26, 0, -20, 0), limb: 'F' }, law: { w: P(-0.5, -8, 2, 0, -0.3, -6, -58, -16, -46, 14, 0, -24, 0), h: P(0.8, 14, 13, 0, 0.1, 52, 26, 40, 30, 32, 0, -26, 0), limb: 'F' },
      dcane: { w: P(-0.1, 0, -4, 0, 0, 12, -42, -8, -36, 9, -28, -10, -24), h: P(0.4, 0, 0, 0, 0.3, 22, 48, 8, 40, 7, -34, -12, -30), limb: 'F' }
    }),
    ai: { range: [120, 280], far: [['3S', 6], ['walk', 4], ['wait', 3], ['4H', 1]], mid: [['5H', 3], ['6S', 5], ['2M', 4], ['4H', 4], ['3S', 2], ['1S', 2], ['wait', 1], ['6H', 2]], near: [['5L', 5], ['2L', 5], ['2S', 3], ['5M', 3], ['6M', 3], ['T', 3], ['bdash', 3], ['4H', 2]], anti: ['2H', '8S', '2S'], sp: ['5S', '1S', '5S'], sup: '5U', big: '2U', supR: 140, lunge: ['6S', 176], parry: '2S' }
  });

  // ------------------------------------------------------------------ TOCK: steals seconds
  add('tock', {
    name: 'TOCK', tag: 'TIME THIEF', hue: 'void', col: '#8b7bff', life: 970, walk: 2.8, back: 2.3, jump: [12, 0.62, 4.2], w: 24, h: 118, ch: 72, dash: { f: 14, v: 9.4 }, bdash: { f: 19, v: -8 },
    fuel: { name: 'SECONDS', n: 3, from: 2, regen: 260, col: '#cfc6ff' },
    plan: ['He carries stolen seconds. They come back slowly.', 'Skip puts him behind them. Stolen Second stops one person for a moment.', 'Bookmark leaves a clock on the floor. Press it again and he is back there.', 'Do not waste seconds. An assassin with none is a tall man in a coat.'],
    combos: [['ON TIME', '5L 5M 5H 5S'], ['STOP THE CLOCK', '2L 2M 2S 5H'], ['LUNCH BREAK', '2H 8 jM jH'], ['OUT OF TIME', '5M 5H 5S 2U']],
    moves: {
      '5L': N('FINGER', [4, 3, 8], 24, [4, 1], 2.8, [6, 78, 100, 70], { pose: 'jab', self: 1 }), '5M': N('PALM', [7, 3, 14], 50, [4, -2], 3.8, [8, 88, 98, 60], { pose: 'side', vx: [[3, 8, 2.4]] }), '5H': N('SECOND HAND', [11, 4, 19], 80, [5, -5], 5, [8, 104, 104, 54], { pose: 'ender', vx: [[5, 12, 3.4]] }),
      '2L': LO('SHOELACE', [5, 3, 8], 20, [3, 1], 2.8, [6, 74, 24, 0], {}), '2M': LO('HEEL TURN', [8, 4, 14], 46, [3, -4], 3.8, [6, 92, 26, 0], {}), '2H': N('HIGH NOON', [9, 5, 23], 78, [0, -10], 3, [0, 60, 172, 50], { up: [1.6, 11.8], jc: 1, inv: [4, 12, 'air'], pose: 'usmash' }),
      '6M': M('ALARM CLOCK', [19, 4, 16], 60, [3, -4], 3.2, [6, 84, 116, 24], { lvl: 'high', vx: [[7, 19, 2.8]] }), '6H': N('LONG REACH', [15, 4, 21], 86, [2, -6], 6, [12, 128, 98, 58], { vx: [[8, 16, 3.4]], pose: 'smash' }),
      jL: AIR('AIR FINGER', [4, 6, 8], 24, [13, 9], 2.6, [2, 64, 84, 42], { pose: 'jab' }), jM: AIR('PENDULUM', [6, 7, 11], 48, [17, 12], 3, [-6, 72, 80, 10], { pose: 'fair' }), jH: AIR('MIDNIGHT', [9, 5, 15], 74, [20, 15], 4, [-2, 78, 76, -4], { pose: 'dhand', slam: 1 }),
      T: TH('TIME OUT', 100, 44, [7, 7]), '4T': TH('YESTERDAY', 100, 44, [-8, 7], { back: 1, pose: 'T' }),
      '5S': S('PRESSED AIR', 'Hits you from arm and a half away before you see it.', [11, 2, 20], { shots: [[0, { k: 'palm', x: 58, y: 76, vx: 15, r: 15, hp: 1, dmg: 56, hs: 22, bs: 15, kb: 4, life: 16 }]], pose: 'sp_neutral' }),
      '2S': S('STOLEN SECOND', 'Costs a second. Stops them cold for one. Do what you like.', [13, 4, 19], { fu: 1, dmg: 24, oh: 30, ob: -8, kb: 0, box: [6, 88, 104, 40], ice: 1, vx: [[5, 13, 3.4]], pose: 'sp_down' }),
      '6S': S('SKIP', 'Costs a second. Steps out of time and in behind them.', [6, 2, 9], { fu: 1, inv: [1, 11, 'all'], port: [7, 'behind', 58], util: 1, pose: 'sp_side' }),
      '4S': S('BOOKMARK', 'Leaves a clock. Press again to be standing there.', [8, 2, 9], { recall: 1, inv: [4, 14, 'all'], util: 1, pose: 'sp_down' }),
      '3S': S('LATER', 'Hits the air. The hit arrives one second later.', [12, 2, 12], { shots: [[0, { k: 'echo', pack: 'echo', max: 2, b: 'zone', x: 92, r: 36, h: 130, arm: 62, act: 6, dmg: 64, hs: 30, bs: 22, kb: 3, up: [1.4, 8] }]], pose: 'link' }),
      '1S': S('ALREADY HAPPENED', 'If you hit him, you did not. He is behind you.', [3, 20, 20], { parry: [2, 22], rip: 'xR', portrip: 1, util: 1, pose: 'sp_down' }),
      '8S': S('CUCKOO', 'Springs straight up.', [5, 11, 29], { dmg: 96, ob: -21, kb: 4, box: [-10, 54, 168, 10], up: [2, 11.8], inv: [1, 8, 'all'], lift: [4, 12, 0.8], pose: 'sp_up' }),
      jS: S('DROPPED STITCH', 'Skips the fall and is already on the floor.', [6, 40, 14], { dmg: 64, hs: 21, bs: 15, kb: 3, lvl: 'high', box: [-20, 56, 60, -14], drop: 7, fall: 26, pose: 'dhand' }),
      '5U': S('TIME STOP', 'Two whole seconds that belong to him alone.', [4, 2, 6], { cost: 100, sup: 1, halt: 118, util: 1, inv: [1, 6, 'all'], pose: 'sp_down' }),
      '2U': S('TWELVE STRIKES', 'You feel all of them at midnight.', [9, 58, 28], { cost: 200, sup: 1, dmg: 24, kb: 0.4, box: [0, 122, 130, 0], multi: [12, 4], fin: { dmg: 190, kb: 9, up: [8, 10] }, ob: -16, inv: [1, 15, 'all'], vx: [[4, 11, 11], [12, 60, 1.4]], pose: 'sp_super', flurry: 1 }),
      xR: M('ALREADY DID', [9, 4, 18], 104, [0, -4], 6, [0, 104, 120, 20], { up: [4, 8.5], spc: 1, hid: 1, inv: [0, 12, 'all'], pose: 'smash' })
    },
    poses: mix(kit(14), {
      '2L': { w: P(0.2, -3, 24, 0, 0, 14, 6, -9, 24, 12, -6, -15, 0), h: P(-0.05, -4, 25, 0, 0, 12, 6, -12, 24, 50, -3, -13, 0), limb: 'f' }, '2M': { w: P(0.3, 0, 25, 0, 0, 12, 10, -9, 24, 14, 0, -16, 0), h: P(-0.3, -6, 27, 0, 0.1, 10, 14, -16, 22, 62, -4, -10, 0), limb: 'f', yaw: 1 },
      '6M': { w: P(-0.25, -3, 0, 0, -0.2, 14, -56, -9, 24, 14, 0, -18, 0), h: P(0.5, 11, 7, 0, 0, 50, 16, -18, 16, 28, 0, -22, 0), limb: 'F' }, dhand: { w: P(-0.2, 0, -4, 0, 0, 14, -48, -12, 18, 9, -26, -10, -22), h: P(0.55, 0, 0, 0, 0.2, 36, 38, -16, 12, 8, -32, -16, -28), limb: 'F' }
    }),
    ai: { range: [104, 260], far: [['walk', 4], ['6S', 3], ['dash', 4], ['4S', 1], ['wait', 2], ['3S', 1]], mid: [['5S', 6], ['6S', 3], ['3S', 3], ['2M', 3], ['6H', 3], ['walk', 2], ['hop', 2]], near: [['5L', 6], ['2L', 6], ['T', 3], ['6M', 3], ['2S', 3], ['1S', 1], ['bdash', 2], ['3S', 1]], anti: ['2H', '8S', '2H'], sp: ['5S', '2S', '3S'], sup: '2U', big: '2U', supR: 130, lunge: ['5S', 150], parry: '1S', stop: 1 }
  });
  Roster.more = { P: P, mix: mix, M: M, N: N, LO: LO, AIR: AIR, S: S, TH: TH, rep: rep, kit: kit, add: add, order: order };
})(typeof Roster !== 'undefined' ? Roster : require('./roster.js'));
