/* The duel roster: every move for every fighter, with its frame data and its poses.
   s/a/r = start-up, active, recovery in 60ths of a second. oh/ob = who moves first after a hit / a block.
   box = [near, far, top, bottom] measured from the feet, facing right, up is positive here.
   lvl: mid | low (must crouch-block) | high (must stand-block). in: 5 neutral 2 down 6 forward 4 back 8 up 3 down-forward 1 down-back j air. */
var Roster = (function () {
  'use strict';
  function P() { return Array.prototype.slice.call(arguments); }
  var R = {};

  R.unit = {
    id: 'unit', name: 'UNIT TEN', tag: 'THE WALK-DOWN', hue: 'storm', col: '#ff4a3c', life: 1000, walk: 1.75, back: 1.35, jump: [11.6, 0.6, 3.4], w: 30, h: 128, ch: 74,
    dash: { f: 24, v: 6.2 }, bdash: { f: 26, v: -5.2 }, reboot: 1,
    plan: ['Slow, but every shot buys you a step forward.', 'Slug Shot makes them block or jump. Walk in behind it.', 'Up close, choose: Target Locked beats blocking, Iron Boot beats crouching.', 'Reboot: hold SPECIAL while knocked down to get straight back up, once a round.'],
    combos: [['PRESSURE', '5L 5M 5H 6S'], ['ROUTE HOME', '2L 2M 5H 3S'], ['ELEVATOR', '2H 8 jM jH'], ['END OF SERVICE', '5M 5H 5S 5U']],
    moves: {
      '5L': { n: 'PISTON JAB', s: 6, a: 3, r: 9, dmg: 32, oh: 5, ob: 2, kb: 3.4, box: [10, 78, 104, 78], sp: 1 },
      '5M': { n: 'BODY HAMMER', s: 9, a: 4, r: 15, dmg: 62, oh: 5, ob: -2, kb: 4.6, box: [10, 92, 92, 52], sp: 1, vx: [[4, 10, 2.4]] },
      '5H': { n: 'WRECKING STRAIGHT', s: 14, a: 4, r: 21, dmg: 96, oh: 4, ob: -5, kb: 6, box: [12, 122, 104, 66], sp: 1, vx: [[8, 15, 3.4]] },
      '2L': { n: 'SHIN PISTON', s: 6, a: 3, r: 10, dmg: 28, oh: 4, ob: 1, kb: 3.2, lvl: 'low', box: [8, 80, 34, 2], sp: 1, low: 1 },
      '2M': { n: 'BOLT CUTTER', s: 9, a: 4, r: 16, dmg: 56, oh: 3, ob: -4, kb: 4.4, lvl: 'low', box: [10, 100, 32, 0], sp: 1, low: 1 },
      '2H': { n: 'CAR LIFTER', s: 11, a: 6, r: 24, dmg: 90, ob: -10, box: [2, 72, 170, 46], up: [1.6, 11.5], sp: 1, jc: 1, inv: [5, 14, 'air'] },
      '6M': { n: 'IRON BOOT', s: 21, a: 4, r: 17, dmg: 74, oh: 3, ob: -4, kb: 4, lvl: 'high', box: [10, 90, 108, 14], vx: [[8, 20, 2.2]] },
      '6H': { n: 'WRECKING BALL', s: 25, a: 5, r: 22, dmg: 130, ob: 3, kb: 8, box: [10, 118, 120, 30], up: [6, 5], armor: [6, 24], vx: [[10, 25, 3]], crush: 1 },
      '4M': { n: 'GUN BUTT', s: 7, a: 4, r: 16, dmg: 58, oh: 2, ob: -5, kb: 6.4, box: [6, 66, 142, 84], sp: 1 },
      jL: { n: 'KNEE PLATE', s: 5, a: 9, r: 9, dmg: 36, hs: 15, bs: 10, kb: 3, lvl: 'high', box: [-4, 52, 62, 14] },
      jM: { n: 'TWIN PISTONS', s: 8, a: 5, r: 14, dmg: 60, hs: 17, bs: 12, kb: 3.6, lvl: 'high', box: [-10, 78, 104, 40] },
      jH: { n: 'FALLING SAFE', s: 9, a: 6, r: 18, dmg: 88, hs: 20, bs: 15, kb: 4, lvl: 'high', box: [0, 84, 96, -4], slam: 1 },
      T: { n: 'BY THE COLLAR', s: 5, a: 3, r: 24, thr: 84, dmg: 100, len: 44, fling: [7.4, 6.5] },
      '4T': { n: 'OUT OF THE WAY', s: 5, a: 3, r: 24, thr: 84, dmg: 100, len: 44, fling: [-7, 7], back: 1 },
      '5S': { n: 'SLUG SHOT', d: 'Slow, heavy and crosses the whole street. Hold to load a bigger one.', s: 17, a: 2, r: 27, hold: 28, spc: 1, gun: 1, shots: [[0, { k: 'slug', x: 74, y: 78, vx: 5.2, r: 17, hp: 2, dmg: 64, hs: 24, bs: 19, kb: 6 }]], big: { k: 'slug', x: 74, y: 78, vx: 8, r: 24, hp: 3, dmg: 112, hs: 30, bs: 24, kb: 9, up: [5, 6] } },
      '2S': { n: 'LOW SHOT', d: 'Skims the road and trips them. Block it crouching, or jump.', s: 15, a: 2, r: 26, spc: 1, gun: 1, low: 1, shots: [[0, { k: 'skid', x: 72, y: 15, vx: 8.6, r: 13, hp: 1, dmg: 56, hs: 20, bs: 14, kb: 4, lvl: 'low', up: [2.4, 4.4] }]] },
      '4S': { n: 'SCATTER BLAST', d: 'Enormous up close, nothing at range. Wipes out shots.', s: 12, a: 3, r: 28, dmg: 138, ob: -6, kb: 10, box: [10, 142, 122, 26], up: [8.5, 6.5], spc: 1, gun: 1, eat: 3, blast: 1, kick: -3 },
      '6S': { n: 'WALKING FIRE', d: 'Three blasts while he keeps walking.', s: 10, a: 25, r: 17, spc: 1, gun: 1, vx: [[4, 34, 2.7]], shots: [0, 10, 20].map(function (f, i) { return [f, { k: 'pellet', x: 74, y: 80, vx: 13, r: 13, hp: 1, dmg: 36, hs: 20, bs: 15, kb: i > 1 ? 7 : 2.6, life: 11 }]; }) },
      '3S': { n: 'SHOULDER CHARGE', d: 'Runs through one hit. Unsafe if they block it.', s: 12, a: 14, r: 22, dmg: 90, ob: -11, kb: 9, box: [4, 58, 120, 18], up: [7, 6], armor: [5, 20], vx: [[9, 26, 8.6]], spc: 1 },
      '1S': { n: 'TARGET LOCKED', d: 'A grab they cannot block. Jump it.', s: 11, a: 4, r: 32, thr: 100, cmd: 1, dmg: 160, len: 56, fling: [4, 10], spc: 1, vx: [[2, 9, 2.6]] },
      '8S': { n: 'ROCKET BOOTS', d: 'Beats jump-ins. Miss and you are wide open.', s: 5, a: 15, r: 30, dmg: 118, ob: -22, kb: 5, box: [-22, 54, 168, 4], up: [3, 12], inv: [1, 9, 'all'], lift: [4, 12.4, 1.2], spc: 1, thrust: 1 },
      jS: { n: 'DROP PRESS', d: 'Stops in the air, then stamps straight down.', s: 13, a: 40, r: 19, dmg: 92, ob: 1, hs: 22, bs: 20, kb: 4, lvl: 'high', box: [-34, 52, 44, -14], drop: 15, spc: 1, slam: 1 },
      '5U': { n: 'END OF SERVICE', d: 'Ten rounds, full screen.', cost: 100, s: 9, a: 50, r: 30, spc: 1, gun: 1, sup: 1, inv: [1, 11, 'all'], shots: [0, 5, 10, 15, 20, 25, 30, 35, 40, 47].map(function (f, i) { return [f, { k: i === 9 ? 'slug' : 'round', x: 78, y: 84 - i % 3 * 8, vx: 17, r: i === 9 ? 26 : 13, hp: 2, dmg: i === 9 ? 120 : 24, hs: 22, bs: 16, kb: i === 9 ? 9 : 0.9, sup: 1, up: i === 9 ? [8, 7] : null }]; }) },
      '2U': { n: 'TERMINATION', d: 'The grab nobody gets up from.', cost: 200, s: 6, a: 4, r: 40, thr: 126, cmd: 1, dmg: 390, len: 122, fling: [8, 10], spc: 1, sup: 1, inv: [1, 9, 'all'], scene: 1 }
    },
    poses: {
      idle: P(0.04, 0, 2, 0, 0, 22, 18, -20, 18, 16, 0, -16, 0), crouch: P(0.42, 0, 24, 0, -0.1, 26, 12, -14, 20, 22, 0, -20, 0),
      guard: P(-0.12, -4, 6, 0, 0.12, 20, -16, 16, -6, 17, 0, -18, 0), cguard: P(0.25, -2, 25, 0, 0, 20, -12, 18, -2, 22, 0, -20, 0),
      '5L': { w: P(-0.1, -2, 3, 0, 0, -4, 6, 8, 12, 15, 0, -15, 0), h: P(0.2, 8, 4, 0, 0, 52, -6, -12, 12, 22, 0, -18, 0), limb: 'F' },
      '5M': { w: P(-0.35, -5, 8, 0, 0, 20, 10, -34, 16, 16, 0, -20, 0), h: P(0.42, 11, 9, 0, 0, -14, 8, 50, 14, 27, 0, -22, 0), limb: 'B' },
      '5H': { w: P(-0.5, -12, 7, 0, 0.1, 22, 4, -42, -10, 15, 0, -26, 0), h: P(0.62, 18, 8, 0, 0, -18, 12, 66, -2, 36, 0, -28, 0), limb: 'B' },
      '2L': { w: P(0.35, -3, 24, 0, 0, 24, 10, -12, 18, 12, -6, -20, 0), h: P(0.1, -4, 24, 0, 0, 22, 8, -18, 16, 50, -3, -18, 0), limb: 'f' },
      '2M': { w: P(0.6, 0, 26, 0, 0, -14, 14, 12, 16, 20, 0, -22, 0), h: P(1.05, 8, 26, 0, -0.5, 54, 24, 10, 24, 28, 0, -30, 0), limb: 'F' },
      '2H': { w: P(0.65, 0, 26, 0, 0, 16, 34, -16, 18, 20, 0, -20, 0), h: P(-0.22, 5, -5, 0, -0.45, 24, -60, -16, 16, 20, 0, -14, -2), limb: 'F' },
      '6M': { w: P(-0.35, 0, -2, 0, 0, 16, 10, -20, 8, 34, -56, -10, 0), h: P(0.45, 10, 6, 0, 0.1, 10, 14, -26, 6, 44, -4, -20, 0), limb: 'f' },
      '6H': { w: P(-0.7, -14, 10, 0, 0.2, 6, -44, -30, -40, 14, 0, -30, 0), h: P(0.9, 18, 14, 0, 0, 54, 14, 42, 20, 38, 0, -28, 0), limb: 'F' },
      '4M': { w: P(-0.1, -3, 6, 0, 0, 12, 14, 10, 16, 15, 0, -16, 0), h: P(-0.12, 3, 2, 0, -0.2, 32, -42, 24, -30, 18, 0, -17, 0), limb: 'F' },
      jL: { w: P(0.1, 0, 0, 0, 0, 20, 0, -14, 6, 8, -20, -8, -18), h: P(0.05, 0, 0, 0, 0, 18, -8, -20, 0, 32, -22, -12, -8), limb: 'f' },
      jM: { w: P(0.2, 0, 0, 0, 0, 8, 6, 2, 8, 10, -24, -8, -22), h: P(0.5, 2, 0, 0, 0, 54, 6, 46, 14, 8, -20, -20, -18), limb: 'F' },
      jH: { w: P(-0.4, 0, -4, 0, 0, 12, -50, 2, -48, 10, -26, -10, -26), h: P(0.7, 2, 0, 0, 0.2, 34, 40, 24, 44, 8, -30, -16, -28), limb: 'F' },
      '5S': { w: P(0.02, -2, 7, 0, 0, 45, 5, 26, 12, 20, 0, -20, 0), h: P(-0.2, -9, 7, 0, 0, 48, 4, 26, 10, 24, 0, -26, 0), limb: '' },
      '2S': { w: P(0.5, 0, 25, 0, -0.2, 30, 10, 20, 18, 24, 0, -20, 0), h: P(0.35, -6, 25, 0, -0.1, 34, 18, 20, 20, 25, 0, -24, 0), limb: '' },
      '4S': { w: P(0.2, -4, 10, 0, 0, 18, 14, 16, 18, 20, 0, -20, 0), h: P(-0.36, -12, 8, 0, 0.1, 50, 2, 30, 8, 26, 0, -30, 0), limb: '' },
      '6S': { w: P(0.15, 2, 4, 0, 0, 44, 4, -20, 14, 26, 0, -14, -4), h: P(0.12, 3, 5, 0, 0, 48, 3, -22, 12, 26, 0, -18, 0), g: P(0.04, 1, 3, 0, 0, 43, 1, -22, 12, 4, -10, 2, 0), limb: '' },
      '3S': { w: P(-0.25, -6, 8, 0, 0, 14, 8, -20, 10, 16, 0, -22, 0), h: P(0.95, 12, 10, 0, -0.6, 18, 20, -22, 6, 30, 0, -34, -4), limb: '' },
      '1S': { w: P(-0.25, -6, 8, 0, 0, 10, -30, -10, -34, 18, 0, -22, 0), h: P(0.6, 14, 9, 0, 0, 54, -2, 48, 10, 30, 0, -28, 0), limb: 'F' },
      '8S': { w: P(0.4, 0, 22, 0, 0, 20, 26, -20, 24, 16, 0, -16, 0), h: P(-0.02, 0, -6, 0, -0.2, 16, -56, -24, 24, 8, 8, -8, 10), limb: 'F' },
      jS: { w: P(0.1, 0, -6, 0, 0.1, 24, -30, -24, -30, 10, -34, -8, -34), h: P(0.02, 0, -4, 0, 0.2, 26, -36, -26, -36, 7, 12, -7, 12), limb: 'f' },
      '5U': { w: P(0, 0, 9, 0, 0, 30, 12, 20, 18, 22, 0, -22, 0), h: P(-0.08, -4, 9, 0, 0, 49, 4, 28, 10, 26, 0, -28, 0), g: P(-0.16, -8, 9, 0, 0, 43, 2, 22, 6, 26, 0, -28, 0), limb: '' },
      '2U': { w: P(0.1, 0, 10, 0, 0, 6, 10, -10, 12, 18, 0, -20, 0), h: P(0.65, 18, 8, 0, 0, 58, -8, 40, 6, 34, 0, -30, 0), limb: 'F' },
      T: { w: P(-0.05, -2, 5, 0, 0, 10, 4, 6, 8, 16, 0, -17, 0), h: P(0.4, 10, 5, 0, 0, 48, -4, 42, 6, 26, 0, -22, 0), limb: 'F' },
      hold: P(-0.05, 0, 3, 0, 0, 44, -34, -18, 12, 20, 0, -18, 0), slam: P(0.8, 10, 12, 0, 0, 44, 30, -20, 4, 30, 0, -26, 0), gutshot: P(-0.1, 0, 4, 0, 0, 38, -10, 40, -4, 22, 0, -24, 0)
    }
  };
  R.unit.moves['4T'].pose = 'T';

  R.scope = {
    id: 'scope', name: 'DOT DEADEYE', tag: 'RUN AND RELOAD', hue: 'fire', col: '#ff8a2a', life: 1000, walk: 3.0, back: 2.5, jump: [12.2, 0.62, 4.6], w: 24, h: 104, ch: 66,
    dash: { f: 15, v: 9.4 }, bdash: { f: 20, v: -8.4 }, ammo: 8,
    plan: ['Fast, but every shot costs a dart.', 'Aim high, low or up at the sky. Make them guess wrong.', 'The last dart is the loaded one. It knocks them down.', 'Reload when they are on the floor or far away, never up close.'],
    combos: [['BASIC TRAINING', '5L 5M 5H 5S'], ['SWEEP THE LEG', '2L 2M 2H'], ['UP AND OVER', '4H 8 jM jH'], ['TEN COUNT', '5M 5H 6S 2U']],
    moves: {
      '5L': { n: 'STOCK JAB', s: 5, a: 3, r: 7, dmg: 24, oh: 5, ob: 2, kb: 3, box: [6, 66, 88, 62], sp: 1, self: 1 },
      '5M': { n: 'FRONT BOOT', s: 7, a: 4, r: 13, dmg: 50, oh: 4, ob: -1, kb: 4.8, box: [8, 78, 78, 44], sp: 1, vx: [[3, 8, 2]] },
      '5H': { n: 'BUTTSTROKE', s: 11, a: 4, r: 18, dmg: 78, oh: 5, ob: -4, kb: 5.6, box: [8, 82, 98, 50], sp: 1, vx: [[5, 12, 3.4]] },
      '2L': { n: 'TOE TAP', s: 5, a: 3, r: 8, dmg: 20, oh: 4, ob: 1, kb: 2.8, lvl: 'low', box: [6, 70, 24, 0], sp: 1, low: 1, self: 1 },
      '2M': { n: 'ANKLE KICK', s: 7, a: 4, r: 13, dmg: 44, oh: 3, ob: -3, kb: 4.2, lvl: 'low', box: [8, 82, 26, 0], sp: 1, low: 1 },
      '2H': { n: 'LEG SWEEP', s: 10, a: 5, r: 22, dmg: 72, ob: -9, kb: 4, lvl: 'low', box: [6, 90, 26, 0], up: [2.5, 4.5], sp: 1, low: 1 },
      '6M': { n: 'HOP KICK', s: 19, a: 4, r: 14, dmg: 58, oh: 3, ob: -3, kb: 3.4, lvl: 'high', box: [6, 72, 96, 20], vx: [[6, 19, 3.2]], hop: 1 },
      '6H': { n: 'BARREL SHOVE', s: 15, a: 4, r: 19, dmg: 84, oh: 1, ob: -3, kb: 11, box: [10, 104, 92, 56], sp: 1, vx: [[6, 16, 4]] },
      '4H': { n: 'BACKFLIP KICK', s: 8, a: 6, r: 22, dmg: 70, ob: -11, box: [0, 62, 150, 30], up: [1.8, 11.8], sp: 1, jc: 1, inv: [4, 12, 'air'] },
      jL: { n: 'AIR JAB', s: 4, a: 6, r: 8, dmg: 26, hs: 13, bs: 9, kb: 2.6, lvl: 'high', box: [2, 54, 84, 42] },
      jM: { n: 'FLYING KNEE', s: 6, a: 8, r: 11, dmg: 48, hs: 16, bs: 11, kb: 3.2, lvl: 'high', box: [-8, 54, 60, 10] },
      jH: { n: 'AXE KICK', s: 8, a: 5, r: 16, dmg: 72, hs: 19, bs: 14, kb: 4, lvl: 'high', box: [0, 80, 78, 2], slam: 1 },
      T: { n: 'POINT BLANK', s: 5, a: 3, r: 24, thr: 82, dmg: 105, len: 40, fling: [8.6, 6], thb: 1 },
      '4T': { n: 'LEAPFROG', s: 5, a: 3, r: 24, thr: 82, dmg: 105, len: 40, fling: [-8, 6], back: 1 },
      '5S': { n: 'QUICK SHOT', d: 'Fast and high. Tap again for up to three. Crouching goes under it.', s: 7, a: 2, r: 15, spc: 1, ammo: 1, chain: 3, shots: [[0, { k: 'dart', x: 60, y: 84, vx: 11.5, r: 8, hp: 1, dmg: 43, hs: 21, bs: 14, kb: 3 }]], gx: 1, gy: -0.1 },
      '2S': { n: 'LOW DART', d: 'Hits the feet. Block it crouching.', s: 10, a: 2, r: 19, spc: 1, ammo: 1, low: 1, shots: [[0, { k: 'dart', x: 56, y: 18, vx: 9, r: 8, hp: 1, dmg: 50, hs: 20, bs: 13, kb: 3, lvl: 'low' }]] },
      '4S': { n: 'SKY SHOT', d: 'Two darts straight at anyone in the air.', s: 7, a: 7, r: 19, spc: 1, ammo: 2, shots: [0, 5].map(function (f) { return [f, { k: 'dart', x: 40, y: 104, vx: 8, vy: 9, r: 10, hp: 1, dmg: 40, hs: 20, bs: 12, kb: 3, up: [3.4, 6] }]; }), gx: 0.68, gy: -0.74 },
      '6S': { n: 'SLIDE KICK', d: 'Slides under high and heavy shots. Hits low.', s: 8, a: 14, r: 15, dmg: 66, ob: -7, oh: 3, kb: 5, lvl: 'low', box: [6, 62, 30, 0], vx: [[5, 24, 8.4]], flat: [3, 26], spc: 1, juke: 1 },
      '3S': { n: 'FRAG GRENADE', d: 'Bounces, waits, goes off. Run in behind it.', s: 13, a: 2, r: 17, spc: 1, ammo: 0, shots: [[0, { k: 'nade', x: 30, y: 94, vx: 4.6, vy: 6.2, g: 0.36, r: 10, hp: 9, fuse: 62, br: 74, dmg: 96, hs: 32, bs: 24, kb: 3, up: [2.5, 9.5], one: 1 }]] },
      '1S': { n: 'RELOAD', d: 'Eight fresh darts. You are wide open while you do it.', s: 22, a: 2, r: 8, spc: 1, ammo: 0, reload: 1 },
      '8S': { n: 'ROCKET JUMP', d: 'Blows a hole where you stood and throws you up and back.', s: 6, a: 5, r: 12, dmg: 92, ob: -12, kb: 8, box: [-52, 56, 64, -6], up: [5, 9], inv: [1, 7, 'all'], lift: [6, 13, -4.6], spc: 1, boom: 1, eat: 2 },
      jS: { n: 'DIVE FIRE', d: 'Three darts down at the street. Hangs you in the air.', s: 6, a: 13, r: 9, spc: 1, ammo: 3, hang: 1, shots: [0, 6, 12].map(function (f) { return [f, { k: 'dart', x: 34, y: 34, vx: 8.2, vy: -7.4, r: 9, hp: 1, dmg: 32, hs: 20, bs: 14, kb: 2.4, lvl: 'mid' }]; }), gx: 0.74, gy: 0.67 },
      '5U': { n: 'AIRSTRIKE', d: 'Three strikes, starting right where they stand.', cost: 100, s: 22, a: 2, r: 22, spc: 1, sup: 1, inv: [1, 14, 'all'], strike: 1, dmg: 105 },
      '2U': { n: 'TEN COUNT', d: 'Ten darts, no reload. The tenth is the loud one.', cost: 200, s: 7, a: 53, r: 26, spc: 1, sup: 1, inv: [1, 9, 'all'], shots: [0, 5, 10, 15, 20, 25, 30, 35, 40, 51].map(function (f, i) { return [f, { k: i === 9 ? 'big' : 'dart', x: 56, y: 66, vx: 17, r: i === 9 ? 24 : 12, hp: 3, dmg: i === 9 ? 170 : 32, hs: 24, bs: 16, kb: i === 9 ? 9 : 0.8, sup: 1, up: i === 9 ? [9, 8] : null }]; }), gx: 1, gy: 0.02 }
    },
    poses: {
      idle: P(0.04, 0, 3, 0, 0, 17, 25, 24, 21, 14, 0, -14, 0), crouch: P(0.5, 0, 26, 0, -0.15, 24, 14, 26, 16, 20, 0, -17, 0),
      guard: P(-0.14, -4, 6, 0, 0.1, 20, -10, 18, -2, 15, 0, -17, 0), cguard: P(0.28, -2, 26, 0, 0, 20, -8, 20, 0, 20, 0, -17, 0),
      '5L': { w: P(-0.05, -2, 4, 0, 0, 10, 8, 6, 12, 14, 0, -14, 0), h: P(0.25, 7, 5, 0, 0, 46, -4, 24, 8, 20, 0, -17, 0), limb: 'F' },
      '5M': { w: P(-0.1, -2, 4, 0, 0, 18, 12, 14, 16, 16, -30, -12, 0), h: P(-0.4, 6, 3, 0, 0, 14, 12, 10, 16, 62, -40, -10, 0), limb: 'f' },
      '5H': { w: P(-0.4, -7, 6, 0, 0, -30, -14, -24, -4, 15, 0, -20, 0), h: P(0.5, 12, 6, 0, 0, 52, -2, 34, 6, 28, 0, -22, 0), limb: 'F' },
      '2L': { w: P(0.3, -2, 25, 0, 0, 20, 14, 18, 18, 12, -6, -16, 0), h: P(0.05, -4, 25, 0, 0, 16, 14, 14, 18, 48, -3, -14, 0), limb: 'f' },
      '2M': { w: P(0.2, -3, 25, 0, 0, 16, 16, 8, 18, 14, -10, -16, 0), h: P(-0.45, -8, 27, 0, 0.2, 16, 14, -22, 22, 62, -8, -8, 0), limb: 'f' },
      '2H': { w: P(0.5, 0, 26, 0, 0, 8, 26, -8, 28, 16, 0, -20, 0), h: P(-0.3, -4, 29, 0, 0.1, 10, 22, -26, 22, 66, 0, -10, 0), yaw: 1, limb: 'f' },
      '6M': { w: P(0.25, 0, -8, 0, 0, 18, 10, 12, 14, 12, -30, -8, -24), h: P(-0.15, 8, -2, 0, 0.1, 12, 12, -18, 4, 48, -26, -14, -10), limb: 'f' },
      '6H': { w: P(-0.35, -8, 6, 0, 0, 4, 12, -2, 14, 15, 0, -22, 0), h: P(0.55, 16, 8, 0, 0, 58, 0, 42, 6, 34, 0, -26, 0), limb: 'F' },
      '4H': { w: P(0.35, 0, 18, 0, 0, 10, 26, -6, 26, 15, 0, -15, 0), h: P(-0.75, 0, -8, -0.3, 0.2, 6, 24, -26, 20, 40, -74, -6, -12), limb: 'f' },
      jL: { w: P(0.1, 0, 0, 0, 0, 8, 8, 12, 12, 9, -22, -8, -18), h: P(0.2, 0, 0, 0, 0, 48, 2, 26, 10, 9, -20, -12, -16), limb: 'F' },
      jM: { w: P(0.05, 0, 0, 0, 0, 16, 12, 12, 16, 8, -14, -8, -18), h: P(-0.25, 4, 0, 0, 0, 14, 14, 8, 18, 30, -30, -16, -6), limb: 'f' },
      jH: { w: P(-0.2, 0, 0, 0, 0, 14, 8, 8, 12, 26, -66, -10, -16), h: P(0.3, 2, 0, 0, 0.1, 10, 12, -18, 2, 52, -14, -14, -22), limb: 'f' },
      '2S': { w: P(0.35, 0, 26, 0, -0.1, 34, 16, 22, 20, 21, 0, -18, 0), h: P(0.25, -4, 26, 0, -0.1, 36, 15, 22, 18, 21, 0, -20, 0), limb: '' },
      '6S': { w: P(0.3, 0, 14, 0, 0, 16, 10, -10, 14, 16, 0, -18, 0), h: P(-1.0, -10, 28, 0, 0.6, 18, -8, -20, 16, 54, -2, 8, -6), limb: 'f' },
      '3S': { w: P(-0.4, -4, 4, 0, 0, 18, 10, -28, -32, 15, 0, -18, 0), h: P(0.4, 8, 5, 0, 0, 10, 12, 46, -6, 24, 0, -20, 0), limb: '' },
      '1S': { w: P(0.22, 0, 14, 0, 0.35, 24, 6, 14, 24, 18, 0, -16, 0), h: P(0.05, 0, 8, 0, 0.1, 26, 0, 24, 2, 16, 0, -15, 0), limb: '' },
      '8S': { w: P(0.4, 0, 22, 0, 0, 12, 34, 6, 32, 15, 0, -15, 0), h: P(0.15, 0, -6, 0, -0.1, 6, 40, 0, 34, 14, -22, -12, -26), limb: '' },
      '5U': { w: P(-0.05, 0, 6, 0, -0.1, 10, 14, 10, -12, 14, 0, -14, 0), h: P(-0.1, 0, 2, 0, -0.3, 10, 14, 26, -50, 14, 0, -14, 0), limb: '' },
      T: { w: P(-0.05, -2, 5, 0, 0, 10, 8, 12, 8, 14, 0, -15, 0), h: P(0.4, 9, 5, 0, 0, 24, 8, 46, -6, 24, 0, -20, 0), limb: 'B' },
      hold: P(-0.2, -4, 4, 0, 0, 30, 6, 40, -10, 18, 0, -18, 0), slam: P(-0.35, -6, 5, 0, 0, 40, -4, 20, 4, 22, 0, -24, 0)
    }
  };
  ['5S', '4S', 'jS', '2U'].forEach(function (k) { R.scope.moves[k].pose = 'sp_neutral'; }); R.scope.moves['4T'].pose = 'T'; R.scope.moves['5U'].radio = 1; R.scope.moves['3S'].toss = 1;

  // falling, floored and getting up look the same for everyone
  var SHARED = { juggle: P(-0.55, 0, -4, -0.95, -0.4, 24, -26, -20, -24, 22, -22, -14, -26), juggle2: P(-0.3, 0, -4, -1.35, -0.3, 10, -34, -28, -20, 26, -10, -4, -24), floor: P(-0.12, 0, 0, -1.5, -0.1, 14, -22, -16, -10, 9, -2, -7, 2), rise1: P(0.7, 0, 26, 0, 0.3, 20, 30, -10, 26, 20, 0, -20, 0), lowhurt: P(0.75, -6, 22, 0, 0.5, 26, 18, 14, 22, 18, 0, -18, 0) };
  // the last knob for keeping sixteen fighters fair: how hard each one hits, in hundredths
  var POW = { seamus: 104, akecheta: 119, viktor: 92, storm: 109, kora: 82, cole: 117, tock: 115, twins: 118, engineer: 100, arcanist: 82, gourd: 84, pop: 93, morrow: 119, wick: 106, scope: 82, unit: 82 };
  if (typeof process !== 'undefined' && process.env && process.env.POW) POW = JSON.parse(process.env.POW);
  function hard(o, k) { if (!o) return; if (o.dmg) o.dmg = Math.round(o.dmg * k); hard(o.fin, k); hard(o.big, k); hard(o.blow, k); hard(o.spit, k); (o.shots || []).forEach(function (z) { if (z[1] !== o.done1) hard(z[1], k); }); (o.spells || []).forEach(function (z) { hard(z, k); }); }
  function finish(ids) { ids.forEach(function (id) { Object.keys(R[id].moves).forEach(function (k) { hard(R[id].moves[k], POW[id] / 100); }); var S = R[id].poses; Object.keys(SHARED).forEach(function (k) { S[k] = SHARED[k]; }); Object.keys(R[id].moves).forEach(function (k) { R[id].moves[k].key = k; R[id].moves[k].btn = k.slice(-1); }); }); }
  finish(['unit', 'scope']);
  var SIZE = {gourd:1.24,viktor:1.2,unit:1.17,storm:1.13,tock:0.88,kora:1.03,arcanist:1.02,seamus:0.98,cole:0.97,morrow:0.94,akecheta:0.95,wick:0.91,pop:0.87,engineer:0.86,scope:0.85,twins:0.8}; // how big they stand; bigger fighters are easier to hit
  function resize() { for (var szk in SIZE) if (R[szk]) { var szf = R[szk], szq = SIZE[szk]; szf.h = Math.max(86, Math.round(szf.h * szq)); if (szq > 1.1) szf.ch = Math.round(szf.ch * szq); /* widths stay put, so reach and combo spacing are the same against everyone */ } } // runs once, after the last fighter has been added (end of roster3.js)
  return { all: R, SIZE: SIZE, resize: resize, finish: finish, order: ['seamus', 'akecheta', 'viktor', 'storm', 'kora', 'cole', 'tock', 'twins', 'engineer', 'arcanist', 'gourd', 'pop', 'morrow', 'wick', 'scope', 'unit'] };
})();
if (typeof module !== 'undefined') module.exports = Roster;
