/* The tricksters: fighters who put things on the street. See roster2.js for how to read this. */
(function (Roster) {
  'use strict';
  var q = Roster.more, P = q.P, mix = q.mix, M = q.M, N = q.N, LO = q.LO, AIR = q.AIR, S = q.S, TH = q.TH, rep = q.rep, kit = q.kit, add = q.add;

  // ------------------------------------------------------------------ ENGINEER: gravity goes both ways
  add('engineer', {
    name: 'ENGINEER', tag: 'GRAVITY THIEF', hue: 'volt', col: '#ffd23d', life: 950, walk: 2.5, back: 2.3, jump: [11.8, 0.6, 3.9], w: 25, h: 104, ch: 66, dash: { f: 17, v: 8.2 }, bdash: { f: 21, v: -7.4 }, modes: ['BOMBS PULL UP', 'BOMBS PUSH DOWN'],
    plan: ['She builds the street she wants to fight on.', 'Gravity bombs float them UP, or pin them DOWN. The Switch flips it, even on a bomb already out.', 'UP is for combos. DOWN means they cannot jump or dash, so walk in with mines.', 'Turret behind, mine in front, wrench in hand.'],
    combos: [['TIGHTEN UP', '5L 5M 5H 6S'], ['LEAK', '2L 2M 6S'], ['LIFT OFF', '2H 8 jM jH'], ['OVERTIME PAY', '5M 5H 6S 5U']],
    moves: {
      '5L': N('SPANNER POKE', [5, 3, 8], 24, [4, 1], 2.8, [6, 78, 94, 62], { pose: 'jab' }), '5M': N('WRENCH', [8, 4, 14], 52, [4, -2], 4, [8, 86, 90, 46], { pose: 'side' }), '5H': N('BIG GLOVE', [13, 4, 19], 84, [4, -5], 6, [8, 100, 100, 44], { pose: 'link', vx: [[6, 14, 3]] }),
      '2L': LO('SHIN BOLT', [5, 3, 9], 20, [3, 0], 2.8, [6, 74, 26, 0], {}), '2M': LO('SKID PLATE', [9, 4, 14], 46, [3, -4], 3.8, [8, 94, 28, 0], {}), '2H': N('CAR JACK', [10, 5, 23], 78, [0, -10], 3, [-4, 64, 162, 44], { up: [1.6, 11.6], jc: 1, inv: [5, 13, 'air'], pose: 'ender' }),
      '6M': M('HAMMER TIME', [20, 4, 16], 62, [4, -3], 3.2, [6, 80, 112, 16], { lvl: 'high', vx: [[8, 20, 2.6]] }), '6H': N('PISTON GLOVE', [17, 4, 20], 92, [3, -4], 10, [10, 122, 96, 46], { vx: [[7, 18, 3]], pose: 'smash' }), '4M': N('ELBOW GREASE', [7, 4, 14], 48, [3, -3], 5, [4, 70, 104, 56], { pose: 'side', vx: [[1, 5, -2]] }),
      jL: AIR('AIR SPANNER', [5, 6, 8], 24, [13, 9], 2.6, [2, 62, 84, 40], { pose: 'jab' }), jM: AIR('TOOL BELT', [7, 7, 11], 48, [17, 12], 3, [-6, 74, 86, 20], { pose: 'fair' }), jH: AIR('DROP HAMMER', [9, 5, 16], 74, [20, 15], 4, [-4, 72, 72, -8], { pose: 'dhand', slam: 1 }),
      T: TH('RETURN TO SENDER', 100, 44, [8, 7]), '4T': TH('SPARE PARTS', 100, 44, [-8, 7], { back: 1, pose: 'T' }),
      '5S': S('GRAVITY BOMB', 'UP: floats them. DOWN: staggers and pins them. Leaves a field behind.', [13, 2, 19], { solo: 'gbomb', shots: [[0, { k: 'gbomb', x: 30, y: 92, vx: 5, vy: 6, g: 0.36, r: 11, hp: 9, fuse: 48, br: 96, grav: 1, dmg: 50, hs: 30, bs: 20, kb: 2 }]], pose: 'sp_side' }),
      '1S': S('FLIP THE SWITCH', 'Bombs go UP or DOWN. Works on the one already in the air.', [5, 1, 7], { swap: 'mode', util: 1, pose: 'jab' }),
      '2S': S('PORCH MINE', 'Sits there until somebody steps on it. Two at a time.', [14, 2, 18], { low: 1, shots: [[0, { k: 'mine', pack: 'mine', max: 2, b: 'trap', x: 48, r: 14, set: 26, trig: 34, life: 1300, hp: 1, brit: 1, blow: { k: 'mineb', arm: 9, act: 5, r: 52, h: 130, dmg: 72, hs: 30, bs: 20, kb: 2, up: [1.4, 9.6] } }]], pose: 'sp_down' }),
      '6S': S('RIVET GUN', 'Three rivets. Short range, quick, safe.', [9, 16, 14], { shots: rep(3, 6, function (i) { return { k: 'rivet', x: 60, y: 76, vx: 13, r: 9, hp: 1, dmg: 24, hs: 20, bs: 14, kb: i > 1 ? 5 : 1.6, life: 15 }; }), pose: 'side' }),
      '4S': S('TURRET', 'Shoots by itself every second or so. One swing breaks it.', [18, 2, 16], { solo: 'turret', shots: [[0, { k: 'turret', b: 'mini', role: 'spit', x: 46, r: 16, grow: 30, rate: 84, life: 560, hp: 1, brit: 1, tall: 60, spit: { k: 'rivet', y: 40, vx: 9, r: 8, hp: 1, dmg: 26, hs: 18, bs: 12, kb: 2.4 } }]], pose: 'sp_down' }),
      '3S': S('LOOSE SAW', 'A saw blade along the road. Hits low, keeps cutting.', [15, 2, 21], { low: 1, solo: 'saw', shots: [[0, { k: 'saw', x: 56, y: 16, vx: 4.6, r: 15, hp: 2, dmg: 30, hs: 22, bs: 15, kb: 1.4, lvl: 'low', mh: 3, every: 11, life: 120 }]], pose: 'sp_down' }),
      '8S': S('JETPACK', 'Straight up, exhaust first.', [6, 12, 28], { dmg: 88, ob: -20, kb: 4, box: [-26, 50, 150, 0], up: [2.4, 11.6], inv: [1, 8, 'all'], lift: [5, 12.4, 1], pose: 'sp_up' }),
      jS: S('BOMBS AWAY', 'Drops a gravity bomb straight down. Same switch.', [8, 4, 14], { solo: 'gbomb', hang: 1, shots: [[0, { k: 'gbomb', x: 6, y: 10, vx: 0.6, vy: -2, g: 0.36, r: 11, hp: 9, fuse: 26, br: 96, grav: 1, dmg: 50, hs: 30, bs: 20, kb: 2 }]], pose: 'sp_up' }),
      '5U': S('THE BIG ONE', 'She drew it on a napkin. It works.', [16, 2, 34], { cost: 100, sup: 1, inv: [1, 17, 'all'], shots: [[0, { k: 'rocket', x: 70, y: 66, vx: 9, r: 28, hp: 6, dmg: 215, hs: 34, bs: 28, kb: 9, up: [7, 10], sup: 1 }]], pose: 'sp_super' }),
      '2U': S('GRAVITY IS CANCELLED', 'Everything goes up. Then everything comes down.', [10, 4, 46], { cost: 200, sup: 1, inv: [1, 20, 'all'], shots: [[0, { k: 'gup', b: 'zone', at: 'foe', r: 74, h: 460, arm: 14, act: 5, follow: 3, dmg: 110, hs: 60, bs: 34, kb: 0, up: [0, 13.5], floaty: 1, sup: 1 }], [1, { k: 'gdown', b: 'zone', at: 'foe', r: 96, h: 460, arm: 62, act: 8, follow: 9, dmg: 270, hs: 40, bs: 30, kb: 0, slam: 1, sup: 1 }]], pose: 'sp_super' })
    },
    poses: mix(kit(15), {
      '2L': { w: P(0.4, -2, 25, 0, 0, 10, 14, 10, 14, 16, 0, -16, 0), h: P(0.65, 5, 26, 0, -0.3, 44, 28, 6, 12, 22, 0, -20, 0), limb: 'F' }, '2M': { w: P(0.2, -3, 25, 0, 0, 16, 14, 8, 16, 14, -10, -16, 0), h: P(-0.45, -8, 27, 0, 0.2, 14, 14, -20, 20, 64, -6, -10, 0), limb: 'f' },
      '6M': { w: P(-0.3, -4, 0, 0, -0.2, 8, -54, 12, 8, 14, 0, -18, 0), h: P(0.65, 11, 9, 0, 0.1, 46, 26, 8, 14, 26, 0, -22, 0), limb: 'F' }, dhand: { w: P(-0.2, 0, -4, 0, 0, 12, -50, 0, -46, 9, -28, -10, -26), h: P(0.55, 0, 0, 0, 0.3, 30, 42, 18, 44, 8, -32, -14, -28), limb: 'F' }
    }),
    ai: { shy: 0.5, range: [110, 260], far: [['5S', 4], ['4S', 4], ['2S', 4], ['3S', 3], ['walk', 1], ['wait', 1]], mid: [['5S', 5], ['6S', 4], ['3S', 3], ['2S', 3], ['6H', 2], ['bdash', 2], ['1S', 1]], near: [['5L', 6], ['2L', 6], ['T', 3], ['6M', 3], ['2M', 3], ['bdash', 3], ['4M', 2]], anti: ['2H', '8S', '2H'], sp: ['6S', '6S', '5S'], sup: '5U', big: '2U', supR: 400, lunge: ['6S', 190], oki: ['2S', '5S', '4S'], air: ['jS', 0.06, 20, 160] }
  });

  // ------------------------------------------------------------------ ARCANIST: she counts, then it explodes
  add('arcanist', {
    name: 'ARCANIST', tag: 'KEEPER OF THE LAST LIGHT', hue: 'void', col: '#c98bff', life: 880, walk: 2.2, back: 2.2, jump: [11.4, 0.56, 3.6], w: 24, h: 110, ch: 70, dash: { f: 22, v: 7 }, bdash: { f: 23, v: -7 }, float: 95, hover: 1,
    plan: ['She never quite touches the ground. Hold UP in the air to float.', 'Her hits plant runes on you, up to four. Zero sets them all off, from anywhere.', 'Slow Orb first, then follow it in. Everything she throws arrives late.', 'Black Hole pulls. Runes push. Stand somewhere else.'],
    combos: [['COUNT DOWN', '5L 5M 5H 1S'], ['LIGHTS OUT', '2L 2M 5H 5S'], ['WEIGHTLESS', '2H 8 jM jH'], ['LAST LIGHT', '5M 5H 6S 5U']],
    moves: {
      '5L': N('SPARK', [6, 3, 9], 20, [4, 1], 2.8, [8, 84, 100, 66], { pose: 'jab', plant: 1 }), '5M': N('CRESCENT', [9, 4, 15], 46, [4, -3], 4, [8, 100, 100, 50], { pose: 'side', plant: 1 }), '5H': N('OPEN PALM', [13, 4, 20], 74, [5, -5], 6, [10, 112, 108, 44], { pose: 'smash', plant: 1 }),
      '2L': LO('COLD FLOOR', [6, 3, 9], 18, [3, 0], 2.8, [8, 82, 26, 0], { plant: 1 }), '2M': LO('LONG SHADOW', [10, 4, 15], 42, [3, -5], 3.8, [10, 112, 28, 0], { plant: 1 }), '2H': N('MOONRISE', [10, 6, 24], 70, [0, -11], 3, [-6, 66, 176, 50], { up: [1.4, 11.8], jc: 1, inv: [5, 13, 'air'], plant: 1, pose: 'up' }),
      '6M': M('FALLING STAR', [22, 4, 16], 58, [4, -3], 3.2, [8, 88, 122, 20], { lvl: 'high', plant: 1, vx: [[8, 22, 2.4]] }), '4M': N('BACK AWAY', [9, 4, 14], 46, [3, -2], 9, [6, 88, 104, 50], { vx: [[1, 7, -3]], plant: 1, pose: 'link' }),
      jL: AIR('AIR SPARK', [5, 6, 8], 20, [13, 9], 2.6, [2, 68, 84, 36], { pose: 'jab', plant: 1 }), jM: AIR('HALO', [7, 8, 10], 42, [17, 12], 3, [-60, 74, 90, 10], { pose: 'fair', plant: 1 }), jH: AIR('NIGHTFALL', [9, 5, 15], 66, [20, 15], 3.6, [-8, 74, 60, -16], { pose: 'dair', slam: 1, plant: 1 }),
      T: TH('HELD BREATH', 96, 46, [7, 8]), '4T': TH('ELSEWHERE', 96, 46, [-8, 8], { back: 1, pose: 'T' }),
      '5S': S('SLOW ORB', 'Crawls across the street and hits three times. Walk behind it.', [15, 2, 20], { solo: 'orb', shots: [[0, { k: 'orb', x: 62, y: 62, vx: 2.1, r: 22, hp: 3, dmg: 26, hs: 26, bs: 20, kb: 1.6, mh: 3, every: 14, life: 330 }]], pose: 'sp_side' }),
      '2S': S('SLEEPING RUNE', 'Draws a rune under their feet. It wakes up a second later.', [13, 2, 17], { shots: [[0, { k: 'rune', pack: 'rune', max: 2, b: 'zone', at: 'foe', r: 42, h: 170, arm: 56, act: 6, dmg: 66, hs: 30, bs: 22, kb: 2, up: [0.8, 10] }]], pose: 'sp_down' }),
      '6S': S('STAR NEEDLE', 'The only quick thing she owns. Climbs a little.', [11, 2, 19], { shots: [[0, { k: 'needle', x: 62, y: 70, vx: 11, r: 10, hp: 1, dmg: 40, hs: 20, bs: 13, kb: 3, home: 0.22, life: 60 }]], pose: 'link' }),
      '4S': S('BLACK HOLE', 'Opens in front of them and drags them in.', [18, 2, 22], { solo: 'hole', shots: [[0, { k: 'hole', b: 'field', x: 190, y: 0, r: 120, h: 230, life: 130, pull: 2.1, tick: 34, dmg: 14, hs: 14, bs: 10, kb: 0 }]], pose: 'sp_down' }),
      '3S': S('FALLING MOON', 'Drops one at the far end, or near if you hold back.', [16, 2, 20], { solo: 'moon', shots: [[0, { k: 'moon', x: 60, y: 250, vx: 4.6, vy: -3.4, r: 20, hp: 2, dmg: 62, hs: 26, bs: 20, kb: 3, lvl: 'high', up: [2, 6] }]], pose: 'sp_up' }),
      '1S': S('ZERO', 'Every rune on them goes off, wherever they are. Four runes hurt.', [12, 2, 18], { det: 1, util: 1, pose: 'sp_super' }),
      '8S': S('RIFT', 'Folds away backwards and leaves a hole where she stood.', [6, 4, 20], { dmg: 60, ob: -14, kb: 7, box: [-40, 54, 130, 0], up: [4, 8], inv: [1, 14, 'all'], port: [10, 'back', 210], pose: 'sp_up' }),
      jS: S('LOOSE STARS', 'Three slow stars, drifting down. Floating keeps them coming.', [8, 16, 12], { hang: 1, shots: rep(3, 7, function (i) { return { k: 'star', x: 30, y: 40, vx: 2.6 + i * 1.5, vy: -2.6, r: 12, hp: 1, dmg: 28, hs: 20, bs: 14, kb: 2 }; }), pose: 'sp_side' }),
      '5U': S('ECLIPSE', 'The orb, but the size of a van.', [18, 2, 26], { cost: 100, sup: 1, inv: [1, 18, 'all'], shots: [[0, { k: 'eclipse', x: 84, y: 84, vx: 2.6, r: 62, hp: 9, dmg: 34, hs: 30, bs: 22, kb: 1, mh: 8, every: 11, sup: 1, life: 300 }]], pose: 'sp_super' }),
      '2U': S('TURN OFF THE SKY', 'Five runes, one after the other, all under you.', [12, 2, 40], { cost: 200, sup: 1, inv: [1, 20, 'all'], shots: rep(5, 0, function (i) { return { k: 'rune', b: 'zone', at: 'foe', r: 58, h: 460, arm: 10 + i * 13, act: 6, follow: 7, dmg: i === 4 ? 200 : 66, hs: 34, bs: 28, kb: 1, up: i === 4 ? [4, 13] : [0.4, 7], sup: 1 }; }).map(function (z, i) { return [Math.min(i, 1), z[1]]; }), pose: 'sp_up' })
    },
    poses: mix(kit(9, { y: 16, up: -6 }), {
      '2L': { w: P(0.4, -2, 16, 0, 0, 10, 10, -14, 6, 8, -6, -12, -6), h: P(0.7, 4, 17, 0, -0.3, 44, 26, -18, 2, 10, -4, -14, -8), limb: 'F' }, '2M': { w: P(0.3, -4, 14, 0, 0, -16, 16, -10, 14, 8, -6, -12, -6), h: P(0.85, 8, 18, 0, -0.4, 56, 24, 36, 32, 12, -4, -18, -10), limb: 'F' },
      '6M': { w: P(-0.3, -4, -12, 0, -0.2, 10, -56, -14, -44, 7, -4, -8, -8), h: P(0.7, 10, -2, 0, 0.1, 48, 24, 30, 28, 10, -8, -14, -14), limb: 'F' }
    }),
    ai: { shy: 1, range: [130, 280], far: [['5S', 6], ['2S', 5], ['4S', 3], ['3S', 3], ['6S', 2], ['wait', 1]], mid: [['5S', 4], ['2S', 4], ['6S', 4], ['4S', 2], ['2M', 3], ['bdash', 3], ['hopb', 3], ['5H', 2]], near: [['5L', 6], ['2L', 5], ['T', 3], ['4M', 4], ['bdash', 4], ['8S', 3], ['hopb', 3], ['6M', 2]], anti: ['2H', '2H', '8S'], sp: ['6S', '5S', '1S'], sup: '5U', big: '2U', supR: 400, oki: ['2S', '5S'], runes: 1, air: ['jS', 0.09, 90, 330] }
  });

  // ------------------------------------------------------------------ GOURDON: the garden fights too
  add('gourd', {
    name: 'GOURDON', tag: 'SEED WARLORD', hue: 'moss', col: '#a6d84a', life: 1100, walk: 2.0, back: 1.5, jump: [11.2, 0.62, 3.2], w: 32, h: 126, ch: 78, dash: { f: 23, v: 7 }, bdash: { f: 26, v: -5.4 },
    plan: ['Plant first. Hurt people second.', 'Three seeds: a Biter that runs, jumps and hugs, a Spitter that shoots, a Boom Pod that waits.', 'Two plants at a time. They die in one swing, so stand in front of them.', 'When the Biter has hold of somebody, that is your turn.'],
    combos: [['HARVEST', '5L 5M 5H 6S'], ['DIG', '2L 2M 3S'], ['TALL WEEDS', '2H 8 jM jH'], ['COMPOST', '5M 5H 6S 5U']],
    moves: {
      '5L': N('SLAP', [6, 3, 10], 30, [4, 0], 3, [8, 82, 108, 66], { pose: 'jab' }), '5M': N('VINE HOOK', [9, 4, 15], 62, [4, -3], 4.4, [8, 98, 104, 48], { pose: 'side', vx: [[4, 10, 2.2]] }), '5H': N('BOTH ARMS', [14, 5, 21], 102, [4, -6], 6, [8, 106, 116, 30], { pose: 'ender', vx: [[7, 15, 2.6]] }),
      '2L': LO('ROOT TAP', [6, 3, 11], 26, [3, 0], 3, [8, 78, 28, 0], {}), '2M': LO('LAWNMOWER', [10, 5, 16], 58, [3, -5], 4, [8, 108, 32, 0], {}), '2H': N('SPROUT', [11, 6, 25], 90, [0, -12], 3, [-6, 72, 176, 46], { up: [1.4, 11.4], jc: 1, inv: [6, 14, 'air'], pose: 'usmash' }),
      '6M': M('BELLY BUMP', [21, 5, 16], 76, [3, -2], 7, [4, 76, 104, 20], { lvl: 'high', vx: [[8, 23, 3.6]], hop: 1 }), '6H': N('TREE FELLER', [21, 5, 21], 122, [2, -4], 9, [10, 120, 110, 40], { armor: [6, 20], vx: [[9, 22, 3.2]], pose: 'smash' }),
      jL: AIR('AIR SLAP', [5, 7, 9], 30, [14, 10], 3, [-4, 58, 84, 26], { pose: 'nair' }), jM: AIR('OVERHAND', [8, 6, 13], 58, [17, 12], 3.4, [-4, 80, 92, 16], { pose: 'fair' }), jH: AIR('WATERMELON', [9, 12, 17], 88, [21, 16], 3.4, [-36, 56, 50, -10], { pose: 'dair', slam: 1 }),
      T: TH('REPOTTED', 118, 46, [8, 7], { thr: 92 }), '4T': TH('OVER THE FENCE', 118, 46, [-9, 7], { back: 1, thr: 92, pose: 'T' }),
      '5S': S('SEED: BITER', 'Grows, runs, jumps on them, holds on, goes off.', [16, 2, 18], { shots: [[0, { k: 'biter', pack: 'pod', max: 2, b: 'mini', role: 'leap', x: 54, r: 16, grow: 74, life: 620, hp: 1, brit: 1 }]], pose: 'sp_neutral' }),
      '2S': S('SEED: BOOM POD', 'Waits in the ground for a foot.', [14, 2, 18], { low: 1, shots: [[0, { k: 'pod', pack: 'pod', max: 2, b: 'trap', x: 56, r: 14, set: 40, trig: 42, life: 1100, hp: 1, brit: 1, blow: { k: 'bloom', arm: 10, act: 6, r: 62, h: 150, dmg: 84, hs: 32, bs: 22, kb: 3, up: [2, 10] } }]], pose: 'sp_down' }),
      '4S': S('SEED: SPITTER', 'Grows a mouth and spits across the street.', [18, 2, 18], { shots: [[0, { k: 'spitter', pack: 'pod', max: 2, b: 'mini', role: 'spit', x: 44, r: 16, grow: 70, rate: 90, life: 560, hp: 1, brit: 1, tall: 60, spit: { k: 'seed', y: 40, vx: 7, r: 11, hp: 1, dmg: 36, hs: 20, bs: 14, kb: 3 } }]], pose: 'sp_neutral' }),
      '6S': S('GARDEN GATE', 'Runs through one hit with both hands out.', [13, 9, 21], { dmg: 92, ob: -9, oh: 3, kb: 8, box: [6, 90, 112, 30], armor: [4, 20], vx: [[7, 22, 7.6]], pose: 'sp_side' }),
      '3S': S('TURN THE SOIL', 'Pounds the road. Roots come up in a line. Hits low.', [18, 3, 25], { shots: [0, 1, 2].map(function (i) { return [i * 1, { k: 'root', b: 'zone', x: 66 + i * 58, r: 30, h: 58 + i * 16, arm: 2 + i * 7, act: 6, dmg: 56, hs: 26, bs: 19, kb: 3, lvl: 'low', up: [1.6, 7] }]; }), pose: 'sp_down', stamp: 1 }),
      '1S': S('UPROOT', 'Pulls them out of the ground like a carrot. Cannot be blocked.', [10, 4, 32], { thr: 112, cmd: 1, dmg: 180, len: 58, fling: [3, 11.5], ex: 1, vx: [[2, 9, 2.2]], pose: 'T' }),
      '8S': S('PICK OF THE BUNCH', 'Jumps, grabs them out of the air, and goes off with them.', [7, 14, 30], { thr: 96, air: 1, cmd: 1, dmg: 170, len: 46, fling: [4, 10], ex: 1, inv: [1, 14, 'air'], lift: [5, 9.6, 2.4], pose: 'sp_up' }),
      jS: S('COMPOST HEAP', 'Lands on the seat of his pants. Shakes the street.', [11, 40, 20], { dmg: 96, hs: 23, bs: 19, kb: 4, lvl: 'high', box: [-44, 58, 50, -14], drop: 12, slam: 1, pose: 'dair' }),
      '5U': S('SOUP', 'Out of the mouth. Do not ask.', [16, 44, 28], { cost: 100, sup: 1, inv: [1, 17, 'all'], shots: rep(12, 4, function (i) { return { k: 'soup', x: 70, y: 88, vx: 16, r: i === 11 ? 32 : 24, hp: 3, dmg: i === 11 ? 90 : 20, hs: 24, bs: 18, kb: i === 11 ? 9 : 0.9, sup: 1, up: i === 11 ? [8, 8] : null }; }), pose: 'sp_super' }),
      '2U': S('PUMPKIN SEASON', 'It is always pumpkin season.', [7, 5, 42], { cost: 200, sup: 1, thr: 134, cmd: 1, dmg: 410, len: 122, fling: [7, 12], inv: [1, 10, 'all'], scene: 1, ex: 1, pose: 'T' })
    },
    poses: mix(kit(18), {
      '2L': { w: P(0.4, -2, 26, 0, 0, 14, 14, -14, 14, 18, 0, -20, 0), h: P(0.7, 5, 27, 0, -0.3, 46, 28, -18, 12, 24, 0, -24, 0), limb: 'F' }, '2M': { w: P(0.6, 0, 28, 0, 0, -20, 14, -24, 20, 20, 0, -22, 0), h: P(1.0, 10, 28, 0, -0.5, 58, 22, 40, 30, 28, 0, -30, 0), limb: 'F' },
      '6M': { w: P(-0.3, 0, -4, 0, 0, -20, -14, -26, -10, 12, -20, -10, -16), h: P(-0.4, 16, -2, 0, 0.1, -26, 4, -30, 8, 18, -14, -14, -12), limb: '' }
    }),
    ai: { range: [118, 280], far: [['5S', 6], ['4S', 5], ['2S', 2], ['walk', 3], ['dash', 1]], mid: [['5S', 3], ['6S', 4], ['3S', 4], ['2S', 3], ['walk', 3], ['dash', 2], ['5H', 2]], near: [['1S', 5], ['5L', 5], ['2L', 5], ['T', 2], ['6M', 3], ['2M', 2], ['2S', 1]], anti: ['8S', '2H', '2H'], sp: ['6S', '3S', '6S'], sup: '5U', big: '2U', supR: 400, lunge: ['6S', 200], oki: ['5S', '2S', '4S'] }
  });

  // ------------------------------------------------------------------ TILLY BANG: every fifth hit
  add('pop', {
    name: 'TILLY BANG', tag: 'PARTY MENACE', hue: 'candy', col: '#ff8fd8', life: 920, walk: 3.2, back: 2.7, jump: [12.4, 0.64, 4.6], w: 24, h: 104, ch: 64, dash: { f: 15, v: 9.6 }, bdash: { f: 19, v: -8.4 }, fifth: 1,
    plan: ['Count to five. Every fifth hit goes BANG and throws them.', 'The balloons under her life bar show the count. Line up a big one.', 'She bats shots back with Home Plate. She enjoys it.', 'Jack jumps out of his box when they walk past. So does she.'],
    combos: [['COUNT TO FIVE', '5L 5M 5H 6S'], ['PARTY FOUL', '2L 2M 2H'], ['POP UP', '4H 8 jM jH'], ['CAKE DAY', '5M 5H 6S 5U']],
    moves: {
      '5L': N('TAP TAP', [4, 3, 8], 20, [4, 1], 2.4, [8, 82, 94, 60], { self: 1, pose: 'jab' }), '5M': N('SWING', [8, 4, 13], 46, [4, -2], 4, [8, 104, 92, 46], { pose: 'side' }), '5H': N('CLEANUP HITTER', [12, 4, 19], 78, [4, -5], 6, [8, 116, 102, 40], { pose: 'smash', vx: [[5, 13, 3]] }),
      '2L': LO('SHOE TAP', [4, 3, 8], 18, [4, 1], 2.4, [6, 76, 24, 0], { self: 1 }), '2M': LO('GRASS CUTTER', [8, 4, 14], 42, [3, -4], 3.8, [8, 108, 26, 0], {}), '2H': LO('SLIDE INTO HOME', [10, 9, 20], 68, [0, -10], 4, [0, 74, 30, 0], { up: [2.4, 5], vx: [[5, 19, 6.4]], flat: [6, 22] }),
      '6M': M('BONK', [19, 4, 15], 56, [4, -3], 3, [6, 96, 116, 20], { lvl: 'high', hop: 1, vx: [[6, 19, 3]] }), '4H': N('POP FLY', [9, 5, 22], 72, [0, -11], 3, [-6, 78, 170, 40], { up: [1.8, 12], jc: 1, inv: [4, 12, 'air'], pose: 'usmash' }),
      jL: AIR('AIR TAP', [4, 6, 8], 22, [13, 9], 2.6, [0, 74, 80, 34], { pose: 'nair' }), jM: AIR('AIR SWING', [6, 6, 11], 46, [17, 12], 3, [-4, 90, 86, 16], { pose: 'fair' }), jH: AIR('SPIKE', [9, 5, 15], 72, [20, 15], 4, [-6, 80, 70, -14], { pose: 'dbat', slam: 1 }),
      T: TH('SURPRISE!', 100, 44, [8, 7], { ex: 1 }), '4T': TH('PASS THE PARCEL', 100, 44, [-8, 7], { back: 1, ex: 1, pose: 'T' }),
      '5S': S('BOXING GLOVE', 'On a spring. Punches from across the room and comes home.', [12, 2, 21], { solo: 'glove', shots: [[0, { k: 'glove', x: 58, y: 66, vx: 11, rv: 12, r: 15, hp: 1, dmg: 52, hs: 21, bs: 15, kb: 6, life: 90, ret: 17, tame: 1 }]], pose: 'sp_side' }),
      '2S': S('JACK IN THE BOX', 'Wind him up and leave him there.', [14, 2, 18], { shots: [[0, { k: 'box', pack: 'box', max: 1, b: 'trap', x: 46, r: 16, set: 24, trig: 46, life: 1300, hp: 1, brit: 1, blow: { k: 'jack', arm: 7, act: 8, r: 46, h: 140, dmg: 64, hs: 30, bs: 20, kb: 4, up: [2, 9.6] } }]], pose: 'sp_down' }),
      '6S': S('RUN FOR IT', 'Skips in swinging. Two hits, so mind the count.', [10, 13, 18], { dmg: 36, oh: 4, ob: -6, kb: 1.6, box: [4, 92, 100, 30], multi: [2, 7], fin: { dmg: 48, kb: 6 }, vx: [[4, 21, 6.6]], pose: 'side', flurry: 1 }),
      '4S': S('HOME PLATE', 'Hits shots back harder than they came.', [8, 9, 17], { dmg: 66, oh: 3, ob: -6, kb: 7, box: [0, 112, 116, 6], eat: 9, reflect: 1, pose: 'smash' }),
      '3S': S('STICKY BOMB', 'Bounces once, sticks, blinks, ruins the party.', [14, 2, 17], { solo: 'sticky', shots: [[0, { k: 'sticky', x: 28, y: 92, vx: 4, vy: 6.4, g: 0.38, r: 11, hp: 9, fuse: 74, br: 80, dmg: 82, hs: 32, bs: 24, kb: 3, up: [2.4, 9.4] }]], pose: 'sp_neutral' }),
      '1S': S('PARTY POPPER', 'Confetti in the face. Huge up close. Counts as two.', [11, 8, 24], { dmg: 40, ob: -8, kb: 2, box: [8, 126, 124, 20], multi: [2, 4], fin: { dmg: 56, kb: 10, up: [7, 6] }, popper: 1, pose: 'sp_side' }),
      '8S': S('CONFETTI ROCKET', 'She did not read the box.', [5, 14, 30], { dmg: 96, ob: -22, kb: 4, box: [-20, 56, 160, 6], up: [2.4, 12], inv: [1, 9, 'all'], lift: [4, 12.6, 1.4], pose: 'sp_up', twirl: 1 }),
      jS: S('PIÑATA', 'Spins down swinging. Three hits.', [7, 40, 14], { dmg: 24, hs: 20, bs: 15, kb: 1, lvl: 'high', box: [-46, 62, 80, -14], multi: [3, 6], fin: { dmg: 40, slam: 1 }, drop: 8, fall: 7, dive: 2.6, pose: 'fair', twirl: 3 }),
      '5U': S('BIRTHDAY PILE', 'Everybody gets a bomb.', [14, 24, 30], { cost: 100, sup: 1, inv: [1, 16, 'all'], shots: rep(6, 4, function (i) { return { k: 'sticky', x: 26, y: 96, vx: 2.4 + i * 1.5, vy: 6.6, g: 0.38, r: 11, hp: 9, fuse: 40 + i * 7, br: 92, dmg: 78, hs: 34, bs: 26, kb: 1, up: [1.4, 7.4], sup: 1 }; }), pose: 'sp_neutral' }),
      '2U': S('OUT OF THE PARK', 'Grand slam. They find him on Tuesday.', [8, 5, 40], { cost: 200, sup: 1, dmg: 340, ob: -20, kb: 9, box: [0, 132, 130, 0], up: [15, 12], inv: [1, 14, 'all'], vx: [[4, 9, 10]], pose: 'smash', nuke: 1 })
    },
    poses: mix(kit(14), {
      '2L': { w: P(0.2, -2, 24, 0, 0, 12, 10, 4, 14, 12, -8, -15, 0), h: P(-0.05, -4, 25, 0, 0, 8, 6, -8, 14, 50, -3, -13, 0), limb: 'f' }, '2M': { w: P(0.4, 0, 25, 0, 0, -14, 20, -20, 20, 16, 0, -18, 0), h: P(0.75, 8, 26, 0, -0.35, 48, 30, 28, 30, 24, 0, -22, 0), limb: 'F' },
      '2H': { w: P(0.5, 0, 22, 0, 0, -10, 6, -16, 10, 16, 0, -20, 0), h: P(-0.9, -8, 29, 0, 0.5, -14, 4, -26, 10, 56, -2, 6, -6), limb: 'f' }, '6M': { w: P(-0.3, 0, -8, 0, -0.2, 6, -54, 0, -46, 10, -26, -10, -20), h: P(0.65, 10, 2, 0, 0.1, 48, 22, 32, 26, 20, -10, -18, -8), limb: 'F' },
      dbat: { w: P(-0.25, 0, -4, 0, 0, 8, -52, 0, -46, 9, -28, -10, -24), h: P(0.6, 0, 0, 0, 0.3, 28, 44, 16, 46, 7, -34, -14, -30), limb: 'F' }
    }),
    ai: { range: [112, 260], far: [['3S', 4], ['2S', 4], ['dash', 4], ['walk', 3], ['hop', 2]], mid: [['5S', 5], ['6S', 4], ['3S', 2], ['dash', 3], ['hop', 3], ['2M', 3], ['2H', 2]], near: [['5L', 7], ['2L', 6], ['T', 3], ['6M', 3], ['2M', 3], ['1S', 2], ['bdash', 1]], anti: ['4H', '8S', '4H'], sp: ['6S', '1S', '6S'], sup: '5U', big: '2U', supR: 150, lunge: ['6S', 190], swat: '4S', oki: ['2S', '3S'], air: ['jS', 0.08, 30, 130] }
  });

  // ------------------------------------------------------------------ NIP AND TUCK: two against one
  add('twins', {
    name: 'NIP AND TUCK', tag: 'SNOW DAY TWINS', hue: 'ice', col: '#dbe9ff', life: 1060, walk: 2.8, back: 2.3, jump: [12, 0.62, 4.2], w: 23, h: 96, ch: 60, dash: { f: 16, v: 8.8 }, bdash: { f: 20, v: -7.6 }, pal: 1,
    plan: ['You play Nip. Tuck does what Nip says, one beat later.', 'Heavies bring Tuck in for a second hit. That is where the damage is.', 'Tell Tuck to Stay and he holds that spot. Then hit them from both sides.', 'If Tuck gets hit he sits out for a few seconds. Protect Tuck.'],
    combos: [['TOGETHER NOW', '5L 5M 5H 6S'], ['SNOW ANGEL', '2L 2M 2H'], ['BOOST', '4H 8 jM jH'], ['NO SCHOOL', '5M 5H 6S 5U']],
    moves: {
      '5L': N('TINY HAMMER', [5, 3, 8], 20, [4, 1], 2.6, [6, 76, 84, 52], { self: 1, pose: 'jab' }), '5M': N('MALLET', [8, 4, 13], 42, [4, -2], 3.4, [6, 90, 88, 36], { pose: 'side', shots: [[6, { k: 'tuck', pal: 'side', x: 44, y: 44, r: 30, hp: 1, dmg: 14, hs: 18, bs: 12, kb: 2, life: 4 }]] }), '5H': N('BIG MALLET', [13, 4, 20], 66, [4, -4], 4, [8, 98, 100, 24], { pose: 'smash', vx: [[6, 14, 3]], shots: [[8, { k: 'tuck', pal: 'smash', x: 50, y: 46, r: 36, hp: 1, dmg: 34, hs: 24, bs: 17, kb: 4, life: 4 }]] }),
      '2L': LO('KNEECAP', [5, 3, 8], 18, [3, 1], 2.6, [6, 72, 24, 0], { self: 1 }), '2M': LO('SHOVEL SWIPE', [9, 4, 14], 40, [3, -4], 3.6, [6, 92, 28, 0], {}), '2H': LO('BLACK ICE', [11, 5, 22], 60, [0, -11], 3, [6, 94, 26, 0], { up: [2, 5], shots: [[7, { k: 'tuck', pal: 'side', x: 46, y: 30, r: 34, hp: 1, dmg: 26, hs: 22, bs: 15, kb: 2, up: [1.4, 7], life: 4 }]] }),
      '6M': M('LEAPFROG BONK', [20, 4, 15], 52, [4, -3], 3, [6, 84, 112, 16], { lvl: 'high', hop: 1, vx: [[6, 20, 2.8]] }), '4H': N('SNOW LIFT', [10, 5, 22], 62, [0, -10], 3, [-6, 70, 158, 36], { up: [1.6, 11.8], jc: 1, inv: [5, 12, 'air'], pose: 'usmash', shots: [[5, { k: 'tuck', pal: 'usmash', x: 40, y: 90, r: 36, hp: 1, dmg: 20, hs: 22, bs: 15, kb: 2, up: [1.2, 9], life: 4 }]] }),
      jL: AIR('AIR HAMMER', [5, 6, 8], 20, [13, 9], 2.6, [0, 66, 76, 30], { pose: 'nair' }), jM: AIR('AIR MALLET', [7, 6, 11], 42, [17, 12], 3, [-4, 80, 82, 14], { pose: 'fair' }), jH: AIR('ICE PICK', [9, 5, 15], 66, [20, 15], 4, [-6, 70, 66, -14], { pose: 'dmal', slam: 1 }),
      T: TH('HOLD HIM, TUCK', 100, 46, [8, 7]), '4T': TH('SWAP', 100, 46, [-8, 7], { back: 1, pose: 'T' }),
      '5S': S('SNOWBALL', 'Tuck throws it from wherever Tuck is standing.', [8, 2, 16], { shots: [[0, { k: 'snow', pal: 'jab', x: 40, y: 56, vx: 8.6, r: 13, hp: 1, dmg: 46, hs: 22, bs: 15, kb: 3.4 }]], pose: 'point' }),
      '2S': S('COLD FEET', 'Ice comes up under them. Slows them down.', [18, 2, 20], { solo: 'berg', shots: [[0, { k: 'berg', b: 'zone', at: 'foe', r: 40, h: 120, arm: 38, act: 8, follow: 0.7, dmg: 60, hs: 28, bs: 20, kb: 2, up: [1, 7], slow: 150 }]], pose: 'sp_neutral' }),
      '6S': S('SNOW PLOUGH', 'Both of them, side by side, mallets first.', [11, 9, 19], { dmg: 56, oh: 4, ob: -7, kb: 5, box: [0, 80, 90, 14], vx: [[5, 20, 8]], pose: 'side', shots: [[6, { k: 'tuck', pal: 'side', x: 44, y: 44, r: 34, hp: 1, dmg: 24, hs: 24, bs: 16, kb: 6, life: 5 }]] }),
      '4S': S('GET HIM, TUCK', 'Tuck jumps on their head from anywhere. Overhead.', [10, 2, 14], { shots: [[0, { k: 'tuck', pal: 'smash', leap: 1, x: 44, y: 30, r: 40, hp: 1, wait: 20, dmg: 54, hs: 26, bs: 19, kb: 3, lvl: 'high', life: 6 }]], pose: 'point' }),
      '3S': S('SNOW BREATH', 'Freezes them solid for a moment. Close range.', [15, 6, 21], { dmg: 28, oh: 26, ob: -8, kb: 0, box: [6, 96, 96, 20], ice: 1, frost: 1, pose: 'sp_down' }),
      '1S': S('STAY / COME HERE', 'Tuck holds his spot until you call him back.', [4, 1, 6], { swap: 'stay', util: 1, pose: 'point' }),
      '8S': S('BOOST', 'Tuck throws Nip straight up.', [5, 12, 29], { dmg: 90, ob: -21, kb: 4, box: [-10, 54, 156, 6], up: [2.2, 11.8], inv: [1, 8, 'all'], lift: [4, 13, 1], pose: 'sp_up' }),
      jS: S('HAMMER TOP', 'Spins down with the mallet out.', [8, 40, 15], { dmg: 72, hs: 21, bs: 16, kb: 3.6, lvl: 'high', box: [-46, 56, 60, -14], drop: 9, slam: 1, pose: 'sp_side', twirl: 2 }),
      '5U': S('SNOWED IN', 'Six drifts. The last one is the big one.', [9, 3, 36], { cost: 100, sup: 1, inv: [1, 16, 'all'], shots: [0, -84, 84, -34, 34, 0].map(function (x, i) { return [Math.min(i, 2), { k: 'berg', b: 'zone', at: 'foe', x: x, r: i > 4 ? 56 : 42, h: i > 4 ? 230 : 160, arm: 4 + Math.ceil(i / 2) * 11, act: 7, follow: i > 4 ? 5 : i ? 0 : 4, dmg: i > 4 ? 150 : 54, hs: 36, bs: 28, kb: 1, up: i > 4 ? [2, 12] : [0.4, 6.4], sup: 1, slow: 200 }]; }), pose: 'sp_super' }),
      '2U': S('YOU ARE NOT SPLITTING US', 'Both twins, everything they have.', [8, 56, 28], { cost: 200, sup: 1, dmg: 34, kb: 0.5, box: [-60, 112, 130, 0], multi: [9, 5], fin: { dmg: 190, kb: 8, up: [6, 12] }, ob: -16, inv: [1, 15, 'all'], vx: [[4, 10, 9], [11, 54, 1.4]], pose: 'side', flurry: 1, both: 1 })
    },
    poses: mix(kit(13), {
      '2L': { w: P(0.35, -2, 22, 0, 0, 10, 16, -8, 12, 14, 0, -14, 0), h: P(0.6, 5, 23, 0, -0.3, 40, 26, -12, 10, 20, 0, -18, 0), limb: 'F' }, '2M': { w: P(0.4, 0, 23, 0, 0, -16, 18, -18, 16, 14, 0, -16, 0), h: P(0.75, 8, 24, 0, -0.4, 48, 28, 26, 30, 22, 0, -20, 0), limb: 'F' }, '2H': { w: P(0.2, 0, 20, 0, 0, -22, 8, -20, 14, 16, 0, -18, 0), h: P(0.9, 10, 25, 0, -0.5, 52, 28, 30, 32, 26, 0, -24, 0), limb: 'F', yaw: 1 },
      '6M': { w: P(-0.3, 0, -8, 0, -0.2, 6, -52, 0, -44, 10, -24, -10, -20), h: P(0.7, 10, 3, 0, 0.1, 44, 26, 30, 28, 18, -8, -16, -6), limb: 'F' }, dmal: { w: P(-0.25, 0, -4, 0, 0, 8, -50, 0, -44, 9, -26, -10, -22), h: P(0.6, 0, 0, 0, 0.3, 28, 42, 16, 44, 7, -32, -14, -28), limb: 'F' },
      point: { w: P(-0.1, -2, 2, 0, 0, 10, 6, -14, 4, 13, 0, -14, 0), h: P(0.2, 4, 2, 0, -0.1, 8, 10, 48, -10, 18, 0, -15, 0), limb: '' }
    }),
    ai: { range: [104, 270], far: [['5S', 6], ['2S', 4], ['4S', 3], ['dash', 3], ['walk', 3]], mid: [['5S', 4], ['4S', 4], ['6S', 4], ['2S', 2], ['dash', 3], ['hop', 2], ['2M', 3], ['1S', 1]], near: [['5L', 6], ['2L', 6], ['T', 3], ['6M', 3], ['2M', 3], ['4S', 2], ['3S', 2], ['2H', 2]], anti: ['4H', '8S', '4H'], sp: ['6S', '6S', '3S'], sup: '5U', big: '2U', supR: 280, lunge: ['6S', 190], oki: ['4S', '2S'] }
  });

  // ------------------------------------------------------------------ MORROW: the book bites
  add('morrow', {
    name: 'MORROW', tag: 'BESTIARY MAGE', hue: 'jade', col: '#5fe0b0', life: 950, walk: 2.4, back: 2.4, jump: [11.8, 0.6, 3.9], w: 24, h: 108, ch: 66, dash: { f: 18, v: 8 }, bdash: { f: 20, v: -8.2 },
    fuel: { name: 'PAGES', n: 4, from: 4, regen: 110, col: '#a8ffe0' },
    plan: ['Her beasts come from the other side. Block the wolf or block her, not both.', 'Every beast costs a page. Pages grow back, or Turn The Page for all of them.', 'Hit her and the beasts vanish. So do not get hit.', 'The golem stands in front of her and eats shots. Good boy.'],
    combos: [['CHAPTER ONE', '5L 5M 5H 3S'], ['FOOTNOTES', '2L 2M 3S'], ['BIRD WATCHING', '2H 8 jM jH'], ['LAST CHAPTER', '5M 5H 5U']],
    moves: {
      '5L': N('BOOKMARK', [5, 3, 9], 22, [4, 0], 2.8, [6, 78, 98, 64], { pose: 'jab' }), '5M': N('PAPER CUT', [8, 4, 15], 48, [4, -3], 4, [8, 90, 96, 50], { pose: 'side' }), '5H': N('HARD COVER', [13, 4, 20], 78, [5, -5], 6, [8, 100, 104, 44], { pose: 'smash', vx: [[6, 14, 2.6]] }),
      '2L': LO('RAT', [5, 3, 9], 18, [3, 0], 2.8, [6, 76, 24, 0], {}), '2M': LO('SNAKE', [9, 4, 15], 44, [3, -4], 3.8, [8, 106, 26, 0], {}), '2H': N('PAGES UP', [10, 5, 24], 72, [0, -11], 3, [-4, 62, 168, 50], { up: [1.6, 11.6], jc: 1, inv: [5, 13, 'air'], pose: 'ender' }),
      '6M': M('HEAVY READING', [21, 4, 16], 60, [4, -3], 3.2, [6, 80, 114, 20], { lvl: 'high', vx: [[8, 21, 2.4]] }), '4M': N('SHUSH', [8, 4, 14], 46, [3, -3], 9, [6, 82, 104, 54], { pose: 'link', vx: [[1, 6, -2.4]] }),
      jL: AIR('AIR CUT', [5, 6, 8], 22, [13, 9], 2.6, [2, 62, 84, 36], { pose: 'jab' }), jM: AIR('WINGS', [7, 7, 11], 46, [17, 12], 3, [-10, 74, 86, 16], { pose: 'fair' }), jH: AIR('DROPPED BOOK', [9, 5, 15], 70, [20, 15], 4, [-6, 70, 66, -12], { pose: 'dhand', slam: 1 }),
      T: TH('OVERDUE', 98, 46, [8, 7]), '4T': TH('RETURNS SLOT', 98, 46, [-8, 7], { back: 1, pose: 'T' }),
      '5S': S('WOLF AT THE DOOR', 'Runs in from behind them and pushes them to you.', [12, 2, 15], { fu: 1, shots: [[0, { k: 'wolf', at: 'behind', x: 260, y: 26, vx: -7.8, r: 26, hp: 2, dmg: 64, hs: 24, bs: 18, kb: 5, frail: 1, wait: 14, life: 130 }]], pose: 'sp_neutral' }),
      '2S': S('STONE HAND', 'The golem reaches up from under their feet.', [13, 2, 17], { fu: 1, solo: 'fist', shots: [[0, { k: 'fist', b: 'zone', at: 'foe', r: 34, h: 130, arm: 36, act: 7, follow: 0.8, dmg: 62, hs: 28, bs: 20, kb: 2, up: [0.6, 9.4], frail: 1 }]], pose: 'sp_down' }),
      '6S': S('HAWK', 'Drops out of the sky at them. Has to be blocked standing.', [11, 2, 16], { fu: 1, shots: [[0, { k: 'hawk', at: 'above', x: 170, y: 270, vx: 6.4, vy: -8, r: 20, hp: 1, dmg: 56, hs: 23, bs: 17, kb: 3, lvl: 'high', frail: 1 }]], pose: 'sp_up' }),
      '4S': S('GOLEM', 'Stands guard, soaks two shots, punches anyone close.', [14, 2, 16], { fu: 1, solo: 'golem', shots: [[0, { k: 'golem', b: 'mini', role: 'punch', x: 62, r: 26, grow: 22, life: 520, hp: 2, brit: 1, tall: 90, dmg: 58, hs: 26, bs: 20, kb: 7, frail: 1 }]], pose: 'sp_down' }),
      '3S': S('FOXES', 'Two of them, from her sleeve, along the ground. Low.', [12, 10, 16], { fu: 1, shots: rep(2, 8, function (i) { return { k: 'fox', x: 52, y: 18, vx: 8.6, r: 14, hp: 1, dmg: 32, hs: 22, bs: 15, kb: i ? 4 : 1.6, lvl: 'low', frail: 1, life: 44 }; }), pose: 'sp_side' }),
      '1S': S('TURN THE PAGE', 'All pages back. She is reading, so do not get caught.', [20, 2, 7], { fill: 1, util: 1, reload: 1, pose: 'read' }),
      '8S': S('NIGHT OWL', 'Carried straight up by the shoulders.', [6, 12, 29], { dmg: 86, ob: -20, kb: 4, box: [-24, 54, 164, 10], up: [2.2, 11.6], inv: [1, 9, 'all'], lift: [5, 12.4, 0.6], pose: 'sp_up', owl: 1 }),
      jS: S('TWO HAWKS', 'Both of them, both sides.', [8, 4, 14], { fu: 1, hang: 1, shots: [[0, { k: 'hawk', at: 'above', x: 150, y: 250, vx: 6, vy: -7.6, r: 17, hp: 1, dmg: 32, hs: 22, bs: 16, kb: 2, frail: 1 }], [3, { k: 'hawk', at: 'above', x: -150, y: 290, vx: -6, vy: -7.6, r: 17, hp: 1, dmg: 32, hs: 22, bs: 16, kb: 2, frail: 1 }]], pose: 'sp_up' }),
      '5U': S('THE DRAGON PAGE', 'She was told not to open it.', [11, 2, 34], { cost: 100, sup: 1, inv: [1, 20, 'all'], shots: [[0, { k: 'dragon', x: -10, y: 72, vx: 9.4, r: 50, hp: 9, dmg: 48, hs: 28, bs: 22, kb: 2, mh: 5, every: 7, sup: 1, up: null }]], pose: 'sp_super' }),
      '2U': S('READ THE WHOLE BOOK', 'Everybody out. All at once.', [14, 60, 26], { cost: 200, sup: 1, inv: [1, 40, 'all'], shots: [[0, { k: 'wolf', at: 'behind', x: 220, y: 26, vx: -11, r: 28, hp: 9, dmg: 62, hs: 34, bs: 28, kb: 1, sup: 1 }], [8, { k: 'hawk', at: 'above', x: 130, y: 250, vx: 6.4, vy: -10, r: 24, hp: 9, dmg: 54, hs: 34, bs: 28, kb: 1, sup: 1 }], [18, { k: 'fox', x: 40, y: 18, vx: 15, r: 20, hp: 9, dmg: 54, hs: 34, bs: 28, kb: 1, sup: 1 }], [24, { k: 'fist', b: 'zone', at: 'foe', r: 60, h: 240, arm: 12, act: 7, follow: 6, dmg: 80, hs: 44, bs: 30, kb: 0, up: [0, 9], sup: 1 }], [40, { k: 'dragon', x: -90, y: 80, vx: 14, r: 62, hp: 9, dmg: 68, hs: 34, bs: 26, kb: 4, mh: 3, every: 5, sup: 1, up: [5, 8] }]], pose: 'sp_super' })
    },
    poses: mix(kit(14), {
      '2L': { w: P(0.35, -2, 24, 0, 0, 10, 14, 12, 12, 15, 0, -15, 0), h: P(0.6, 5, 25, 0, -0.3, 42, 28, 12, 12, 20, 0, -18, 0), limb: 'F' }, '2M': { w: P(0.45, -2, 25, 0, 0, -10, 18, 10, 14, 15, 0, -17, 0), h: P(0.85, 8, 26, 0, -0.4, 56, 24, 10, 14, 24, 0, -22, 0), limb: 'F' },
      '6M': { w: P(-0.3, -4, 0, 0, -0.2, 4, -48, 12, -46, 14, 0, -18, 0), h: P(0.65, 11, 8, 0, 0.1, 34, 26, 44, 20, 26, 0, -22, 0), limb: 'B' }, dhand: { w: P(-0.2, 0, -4, 0, 0, 6, -46, 12, -44, 9, -26, -10, -22), h: P(0.55, 0, 0, 0, 0.3, 24, 42, 32, 38, 8, -32, -14, -28), limb: 'B' },
      read: { w: P(0.1, 0, 6, 0, 0.4, 22, 2, 18, 12, 14, 0, -14, 0), h: P(-0.05, 0, 0, 0, -0.1, 20, -30, 16, -4, 14, 0, -14, 0), limb: '' }
    }),
    ai: { shy: 1, range: [120, 270], far: [['5S', 6], ['2S', 4], ['4S', 3], ['1S', 2], ['6S', 3], ['wait', 1]], mid: [['5S', 4], ['3S', 4], ['6S', 4], ['4S', 2], ['bdash', 3], ['2M', 3], ['5H', 2]], near: [['5L', 6], ['2L', 6], ['T', 3], ['4M', 3], ['bdash', 4], ['6M', 3], ['8S', 2], ['hopb', 2]], anti: ['2H', '2H', '8S'], sp: ['3S', '3S', '5S'], sup: '5U', big: '2U', supR: 420, oki: ['5S', '4S', '1S'], pages: 1, air: ['jS', 0.05, 80, 300] }
  });

  // ------------------------------------------------------------------ BARNABY WICK: fire, frost, float, in that order
  var spell = function (a, b, c, o) { return [a, b, c].map(function (z) { return mix(mix({}, o), z); }); };
  add('wick', {
    name: 'BARNABY WICK', tag: 'EXPELLED', hue: 'volt', col: '#ffcf5a', life: 900, walk: 2.6, back: 2.4, jump: [12, 0.6, 4.2], w: 24, h: 106, ch: 66, dash: { f: 17, v: 8.4 }, bdash: { f: 20, v: -7.8 }, spells: 1,
    plan: ['His wand goes FIRE, FROST, FLOAT, and round again. The light on it says which is next.', 'Fire burns. Frost slows. Float lifts them for a combo.', 'Shuffle skips one if you do not like it.', 'The broom gets him in, out and over. The owl is not his.'],
    combos: [['FIRST YEAR', '5L 5M 5H 5S'], ['DETENTION', '2L 2M 6S'], ['BROOM CUPBOARD', '2H 8 jM jH'], ['EXPELLED', '5M 5H 5S 2U']],
    moves: {
      '5L': N('POKE', [4, 3, 9], 22, [4, 1], 2.8, [6, 82, 96, 66], { pose: 'jab' }), '5M': N('SWISH', [8, 4, 14], 48, [4, -2], 4, [8, 96, 94, 50], { pose: 'side' }), '5H': N('AND FLICK', [12, 4, 20], 78, [5, -5], 5.6, [8, 108, 104, 46], { pose: 'smash', vx: [[5, 13, 2.8]] }),
      '2L': LO('SOCK', [5, 3, 8], 18, [3, 1], 2.8, [6, 72, 24, 0], {}), '2M': LO('HEX THE FLOOR', [9, 4, 14], 44, [3, -4], 3.8, [8, 100, 28, 0], {}), '2H': N('LEVITATE', [10, 5, 23], 72, [0, -10], 3, [-4, 66, 172, 50], { up: [1.4, 12], jc: 1, inv: [5, 12, 'air'], pose: 'ender' }),
      '6M': M('BROOM HANDLE', [20, 4, 16], 60, [4, -3], 3.2, [6, 90, 116, 20], { lvl: 'high', vx: [[8, 20, 2.6]] }), '4M': N('GET BACK', [8, 4, 14], 46, [3, -2], 9, [6, 88, 100, 54], { pose: 'link', vx: [[1, 6, -2.4]] }),
      jL: AIR('AIR POKE', [4, 6, 8], 22, [13, 9], 2.6, [2, 68, 84, 40], { pose: 'jab' }), jM: AIR('SPARKS', [7, 7, 11], 46, [17, 12], 3, [-4, 78, 86, 16], { pose: 'fair' }), jH: AIR('CAULDRON', [9, 5, 15], 70, [20, 15], 4, [-6, 70, 66, -12], { pose: 'dhand', slam: 1 }),
      T: TH('UP YOU GO', 98, 46, [7, 9]), '4T': TH('WRONG WAY', 98, 46, [-8, 7], { back: 1, pose: 'T' }),
      '5S': S('WHATEVER IS NEXT', 'Fire: fast, burns. Frost: slows them. Float: slow, lifts them.', [11, 2, 20], { shots: [[0, {}]], spells: spell({ k: 'sfire', vx: 9, r: 14, dmg: 48, burn: 84, kb: 4 }, { k: 'sfrost', vx: 6.6, r: 16, dmg: 44, slow: 170, hs: 27, kb: 1.6, hp: 2 }, { k: 'sfloat', vx: 4.2, r: 18, dmg: 34, up: [0.8, 9.6], floaty: 1, kb: 2 }, { x: 62, y: 72, hp: 1, hs: 22, bs: 15 }), pose: 'sp_neutral' }),
      '2S': S('CHALK CIRCLE', 'Same three spells, out of the ground in front of him.', [14, 2, 21], { shots: [[0, {}]], spells: spell({ k: 'cfire', x: 96, arm: 6, dmg: 70, burn: 84, up: [2, 9], h: 170 }, { k: 'cfrost', x: 120, arm: 8, dmg: 56, slow: 200, lvl: 'low', up: [1, 5], h: 60, r: 56 }, { k: 'cfloat', x: 84, arm: 6, dmg: 44, up: [0.6, 12.6], floaty: 1, h: 220 }, { b: 'zone', r: 38, act: 7, hs: 28, bs: 20, kb: 2 }), pose: 'sp_down' }),
      '6S': S('BROOM CHARGE', 'Rides straight at them. Goes over low hits.', [12, 14, 19], { dmg: 72, oh: 2, ob: -8, kb: 7, box: [0, 80, 90, 24], vx: [[6, 25, 8.6]], inv: [6, 24, 'ground2'], fly: 30, pose: 'ride' }),
      '4S': S('PROTECTIVE BUBBLE', 'Shots bounce off and go home. Hits pop it.', [6, 14, 14], { dmg: 40, oh: 2, ob: -4, kb: 8, box: [-50, 60, 128, 0], eat: 9, reflect: 1, bubble: 1, pose: 'sp_side' }),
      '3S': S('SOMETHING IN A JAR', 'Lobs a jar over their shots. Puddle stays a while.', [14, 2, 18], { solo: 'jar', shots: [[0, { k: 'jar', x: 28, y: 94, vx: 4.8, vy: 6.6, g: 0.36, r: 11, hp: 1, dmg: 54, hs: 24, bs: 18, kb: 3, up: [1.4, 6], burn: 60, life: 160, one: 1 }]], pose: 'link' }),
      '1S': S('SHUFFLE', 'Skips to the next spell. Quick enough to do anywhere.', [4, 1, 6], { swap: 'spell', util: 1, pose: 'jab' }),
      '8S': S('BROOM, UP', 'Straight up through whatever was coming down.', [5, 13, 30], { dmg: 90, ob: -21, kb: 4, box: [-26, 60, 156, 4], up: [2.4, 11.8], inv: [1, 9, 'all'], lift: [4, 13, 1.6], pose: 'sp_up' }),
      jS: S('FROM THE BROOM', 'Drops the next spell on their head and hangs there.', [8, 3, 14], { hang: 1, shots: [[0, {}]], spells: spell({ k: 'sfire', dmg: 46, burn: 84, vx: 5 }, { k: 'sfrost', dmg: 40, slow: 170, vx: 4 }, { k: 'sfloat', dmg: 34, vx: 3, up: [0.8, 9], floaty: 1 }, { x: 34, y: 26, vy: -7, r: 15, hp: 1, hs: 22, bs: 16, kb: 2 }), pose: 'sp_up' }),
      '5U': S('SOMEBODY ELSE\'S OWL', 'It is very large and it does not like you.', [18, 2, 30], { cost: 100, sup: 1, inv: [1, 18, 'all'], shots: [[0, { k: 'owl', x: -120, y: 110, vx: 9, vy: -0.5, r: 54, hp: 9, dmg: 50, hs: 28, bs: 22, kb: 3, mh: 5, every: 7, sup: 1 }]], pose: 'sp_super' }),
      '2U': S('THE FORBIDDEN ONE', 'This is the spell he was expelled for.', [16, 44, 32], { cost: 200, sup: 1, inv: [1, 20, 'all'], shots: rep(11, 4, function (i) { return { k: 'forbid', x: 66, y: 74, vx: 17, r: i === 10 ? 40 : 28, hp: 9, dmg: i === 10 ? 160 : 34, hs: 26, bs: 18, kb: i === 10 ? 9 : 0.8, sup: 1, burn: 60, up: i === 10 ? [8, 9] : null }; }), pose: 'sp_super' })
    },
    poses: mix(kit(14), {
      '2L': { w: P(0.2, -2, 24, 0, 0, 14, 8, -16, 8, 12, -6, -15, 0), h: P(-0.05, -4, 25, 0, 0, 12, 6, -18, 6, 49, -3, -13, 0), limb: 'f' }, '2M': { w: P(0.4, 0, 25, 0, 0, 0, -20, -14, 10, 15, 0, -17, 0), h: P(0.7, 7, 26, 0, -0.35, 50, 28, -22, 4, 23, 0, -21, 0), limb: 'F' },
      '6M': { w: P(-0.3, -4, 0, 0, -0.2, 8, -54, -4, -44, 14, 0, -18, 0), h: P(0.65, 11, 8, 0, 0.1, 48, 24, 30, 28, 26, 0, -21, 0), limb: 'F' }, dhand: { w: P(-0.2, 0, -4, 0, 0, 10, -50, -8, -40, 9, -26, -10, -22), h: P(0.55, 0, 0, 0, 0.3, 28, 42, -14, 16, 8, -32, -14, -28), limb: 'F' },
      ride: { w: P(0.3, 0, 8, 0, 0, 24, 16, 16, 20, 4, -10, -14, -8), h: P(0.7, 8, -6, 0, -0.5, 30, 20, 22, 24, -14, -20, -26, -14), limb: 'F' }
    }),
    ai: { shy: 0.6, range: [112, 260], far: [['5S', 6], ['3S', 3], ['6S', 1], ['walk', 2], ['wait', 1], ['1S', 1]], mid: [['5S', 5], ['2S', 4], ['6S', 3], ['3S', 2], ['bdash', 2], ['2M', 3], ['hop', 2]], near: [['5L', 6], ['2L', 6], ['T', 3], ['6M', 3], ['4M', 3], ['2S', 1], ['bdash', 3]], anti: ['2H', '8S', '2H'], sp: ['5S', '2S', '5S'], sup: '5U', big: '2U', supR: 400, lunge: ['6S', 200], swat: '4S', oki: ['3S', '5S'], air: ['jS', 0.07, 60, 240] }
  });

  Roster.finish(q.order); Roster.resize();
})(typeof Roster !== 'undefined' ? Roster : require('./roster2.js') && require('./roster.js'));
if (typeof module !== 'undefined') module.exports = typeof Roster !== 'undefined' ? Roster : require('./roster.js');
