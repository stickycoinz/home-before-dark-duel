/* One against one, on the ground, sixty steps a second. Everything that decides a fight is in here and nothing is drawn.
   Distances are street units, x to the right, y is height above the road. Same inputs in, same fight out. */
var Duel = (function (Roster) {
  'use strict';
  var STAGE = 1040, VIEW = 650, SHIFT = 600, ROUND = 60 * 60, RANK = { L: 1, M: 2, H: 3 };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, sign = function (v) { return v < 0 ? -1 : v > 0 ? 1 : 0; };
  var STREETS = ['maple', 'rush', 'moon', 'gale', 'sun', 'snow', 'lava', 'trees', 'flood', 'bounce'];
  // Browsers may round sine and friends differently, which would let two online players drift apart. These only add, multiply and take roots.
  function far2(a, b) { return Math.sqrt(a * a + b * b); }
  function wave(h) { var s = 1; h -= 2 * Math.floor(h / 2); if (h > 1) { h -= 1; s = -1; } if (h > 0.5) h = 1 - h; var x = h * Math.PI, q = x * x; return s * x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))); } // sine of h half turns
  var ROUTE = 15, LONG = { viktor: 8, gourd: 8, unit: 8, storm: 8 }, BDCC = 7, WAKE = 24; // the frame a backdash may be crouched out of: just as its dodge ends
  function hold(n) { return n < 6 ? 8 : n < 11 ? 6 : 4; } // how early a button may be pressed: generous at first, then the timing is on you
  function none() { return { x: 0, y: 0, L: 0, M: 0, H: 0, S: 0, T: 0, U: 0 }; }

  function Game(o) {
    this.o = o = o || {}; this.rs = (o.seed || 7) >>> 0; this.wins = [0, 0]; this.round = 0; this.training = !!o.training; this.dummy = 'stand'; this.events = [];
    this.p = (o.who || ['unit', 'scope']).map(function (id, i) { return { i: i, id: id, f: Roster.all[id], meter: 0, inp: none(), was: none(), ai: null }; });
    this.newRound();
  }
  var G = Game.prototype;
  G.rnd = function () { this.rs = (Math.imul(this.rs, 1664525) + 1013904223) >>> 0; return this.rs / 4294967296; };
  G.ev = function (k, o) { o = o || {}; o.k = k; this.events.push(o); };
  G.newRound = function () {
    var g = this; this.round++; this.t = 0; this.time = ROUND; this.phase = 'intro'; this.pt = 0; this.stop = 0; this.freeze = 0; this.freezer = -1; this.proj = []; this.halt = null; this.winner = -1; this.street = this.round - 1; this.shifts = 0; this.tally = [0, 0];
    this.p.forEach(function (p, i) {
      p.life = p.f.life; p.red = p.life; p.x = STAGE / 2 + (i ? 120 : -120); p.y = 0; p.vx = p.vy = 0; p.face = i ? -1 : 1; p.st = 'free'; p.t = 0; p.m = null; p.crouch = 0; p.stun = 0; p.kbv = 0; p.combo = 0; p.cdmg = 0; p.scale = 1; p.jug = 0; p.noThrow = 0; p.inv = 0; p.flash = 0; p.buf = null; p.tapX = 0; p.tapT = 0; p.lastX = 0; p.ammo = p.f.ammo || 0; p.reboot = p.f.reboot || 0; p.arm = 0; p.armT = 0; p.airAct = 1; p.hits = 0; p.held = null; p.fuel = p.f.fuel ? p.f.fuel.from === undefined ? p.f.fuel.n : p.f.fuel.from : 0; p.fuelT = 0; p.mode = 0; p.spell = 0; p.shock = p.shockT = 0; p.runes = p.runeT = 0; p.fifth = 0; p.slow = 0; p.burn = 0; p.ice = 0; p.heavy = 0; p.floaty = 0; p.fly = p.f.float || 0; p.mark = null; p.runB = 0; p.pal = p.f.pal ? { x: p.x - p.face * 50, y: 0, vy: 0, face: p.face, out: 0, stay: 0, act: null, vx: 0 } : null; p.lowHit = 0; p.walked = 0; p.ai = { t: 0, fl: 0, cmd: null, plan: [], hold: none(), wait: 0, seen: -1 };
    });
    this.ev('round', { n: this.round });
  };
  G.foe = function (p) { return this.p[1 - p.i]; };
  G.street_id = function () { return STREETS[this.street % STREETS.length]; };
  G.dist = function () { return Math.abs(this.p[0].x - this.p[1].x); };
  G.grounded = function (p) { return p.y <= 0; };
  G.low = function (p) { var m = p.m && p.m.mv; return m ? m.low || m.flat && p.m.f >= m.flat[0] && p.m.f <= m.flat[1] ? 1 : 0 : p.crouch && p.y <= 0; };
  G.hurt = function (p) { // what can be hit right now: [left, right, bottom, top]
    var f = p.f, w = f.w, h = this.low(p) ? f.ch : f.h, m = p.m && p.m.mv, y = p.y; if (m && m.flat && p.m.f >= m.flat[0] && p.m.f <= m.flat[1]) h = 44; if (p.st === 'jug') h = f.h * 0.62; if (p.st === 'air' || p.y > 4 && p.st === 'atk') { h *= 0.86; y += 8; }
    var l = p.x - w, r = p.x + w; if (m && m.box && p.m.f >= m.s - 2 && p.m.f < m.s + m.a + 6) { var e = m.box[1] * 0.62; if (p.face > 0) r = Math.max(r, p.x + e); else l = Math.min(l, p.x - e); } return [l, r, y, y + h];
  };
  G.keyOf = function (p, b, inp) { // which move does this button mean, given where the stick is
    var M = p.f.moves, x = inp.x * p.face, y = inp.y, air = p.y > 0; if (b === 'T' && !air) return x < 0 ? '4T' : 'T';
    if (air) return M['j' + b] ? 'j' + b : null; var t = [];
    if (b === 'S') { if (y < 0) t.push('8S'); else if (y > 0) t.push(x > 0 ? '3S' : x < 0 ? '1S' : '2S', '2S'); else if (x > 0) t.push('6S'); else if (x < 0) t.push('4S'); } else if (y > 0) t.push('2' + b); else if (x > 0) t.push('6' + b); else if (x < 0) t.push('4' + b);
    t.push('5' + b); for (var i = 0; i < t.length; i++) if (M[t[i]]) return t[i]; return null;
  };
  G.pay = function (p, mv) { return !(mv.cost && p.meter < mv.cost) && !(mv.fu && Math.floor(p.fuel + 0.001) < mv.fu); };
  G.out = function (p, k) { return this.proj.some(function (z) { return z.own === p.i && z.k === k; }); };
  G.can = function (p, key) { // may this move start now, from nothing or out of the move before it
    var mv = p.f.moves[key]; if (!mv || !this.pay(p, mv) || mv.solo && this.out(p, mv.solo) || mv.need && this.out(p, mv.need)) return false; if (p.st === 'free' || p.st === 'air') return !(p.st === 'air' && mv.spc && !p.airAct);
    if (p.st === 'pre') return key === '8S' || mv.sup; if (p.st === 'dash') return p.t > 5 && p.dir > 0; if (p.st !== 'atk') return false;
    var m = p.m, c = m.mv; if (c.chain && key === m.key && m.f >= c.s + 3 && m.f < c.s + 14 && m.n < c.chain) return true; if (!m.hit || m.since > 15) return false; if (c.rek && mv.rek && key !== m.key && m.rek < 3 && (p.y > 0) === (key[0] === 'j')) return true;
    if (mv.sup) return !c.sup && (c.sp || c.multi || c.spc && m.hit === 1 || key[0] === 'j'); if (mv.spc) return !!c.sp || c.key[0] === 'j' && key === 'jS' && !c.spc && p.airAct; if (mv.thr) return false;
    if (c.spc) return false; if (c.key[0] === 'j') return key[0] === 'j' && RANK[mv.btn] > RANK[c.btn]; if (!c.sp) return false; return RANK[mv.btn] > RANK[c.btn] || c.self && mv.btn === 'L' && c.btn === 'L' && m.selfn < 2;
  };
  G.begin = function (p, key) {
    var mv = p.f.moves[key], old = p.m, foe = this.foe(p), again = old && old.key === key && mv.chain && !old.fresh, sn = old && old.mv.btn === 'L' && mv.btn === 'L' ? old.selfn + 1 : 0; if (p.st === 'free') p.face = foe.x >= p.x ? 1 : -1;
    if (mv.cost) { p.meter -= mv.cost; this.freeze = 34; this.freezer = p.i; this.ev('super', { i: p.i, n: mv.n, x: p.x, y: p.y + 70, big: mv.cost > 100 }); }
    if (key[0] === 'j' && mv.spc) p.airAct = 0; p.st = 'atk'; p.t = 0; p.m = { key: key, mv: mv, f: again ? 3 : 0, hit: 0, since: 0, n: again ? old.n + 1 : 1, selfn: sn, held: 0, big: 0, armor: mv.armor ? mv.armor[2] || 1 : 0, rek: mv.rek ? old && old.mv.rek ? old.rek + 1 : 1 : 0, nth: this.nth = ((this.nth || 0) + 1) % 6, uid: this.uid = (this.uid || 0) + 1, i0: 0 }; p.crouch = mv.low ? 1 : 0; p.buf = null; if (mv.fu && !(this.training && p.fuel < mv.fu + 0.01 && (p.fuel = p.f.fuel.n))) p.fuel -= mv.fu;
    if (!mv.cost) this.ev('swing', { i: p.i, heavy: mv.btn === 'H' ? 1 : 0, spc: mv.spc, id: p.id });
  };
  G.jump = function (p, x) { p.st = 'pre'; p.t = 0; p.jx = x; p.m = null; p.crouch = 0; };
  G.setFree = function (p) { p.st = p.y > 0 ? 'air' : 'free'; p.m = null; p.t = 0; if (p.y <= 0) { p.vx = 0; p.face = this.foe(p).x >= p.x ? 1 : -1; } };

  G.step = function (ins) {
    var g = this, i; this.t++;
    var hx = this.halt; this.p.forEach(function (p, i) { // read the buttons first, so nothing pressed during a hit is lost
      var n = ins[i] || none(), w = p.inp, k; p.was = w; p.inp = n; if (p.buf && !(g.stop > 0 || g.freeze > 0) && --p.buf.t <= 8 - hold(g.p[1 - i].combo)) p.buf = null; if (p.tapT > 0) p.tapT--;
      ['L', 'M', 'H', 'S', 'T', 'U'].forEach(function (b) { if (n[b] && !w[b]) p.buf = { b: b, t: 8, inp: { x: n.x, y: n.y } }; }); if (p.buf && p.buf.b === 'M' && n.L && !w.M || p.buf && p.buf.b === 'L' && n.M && !w.L) p.buf.b = 'T'; if (p.buf && n.S && n.H && (!w.S || !w.H)) p.buf.b = 'U';
      if (p.buf && p.buf.t > 5 && !p.buf.lock && (n.x || n.y)) { p.buf.inp = { x: n.x, y: n.y }; } // a hair of leniency: stick and button do not have to land on the same frame
      p.run = 0; if (n.x && n.x !== w.x) { if (p.tapX === n.x && p.tapT > 0) { p.run = n.x; p.tapT = 0; } else { p.tapX = n.x; p.tapT = 13; } } if (n.dash) p.run = n.dash; if (p.run) p.runB = p.run * 9; else if (p.runB && !(g.stop > 0 || g.freeze > 0)) p.runB -= sign(p.runB);
    });
    if (this.freeze > 0) { this.freeze--; return; }
    if (this.stop > 0) { this.stop--; if (this.slowmo) this.slowmo = 0; return; }
    this.pt++;
    if (this.phase === 'intro' && this.pt >= 100) { this.phase = 'fight'; this.pt = 0; this.ev('fight'); }
    if (this.phase === 'fight') { this.clock(); }
    if (this.phase === 'ko' && this.pt > 190) { if (this.wins[0] >= 2 || this.wins[1] >= 2) { if (this.phase !== 'over') { this.phase = 'over'; this.pt = 0; this.ev('over', { i: this.wins[0] > this.wins[1] ? 0 : 1 }); } } else { this.newRound(); return; } }
    for (i = 0; i < 2; i++) if (!(hx && hx.i === i)) this.act(this.p[i]); this.pals(); this.bodies(); this.throws(); for (i = 0; i < 2; i++) this.strike(this.p[(i + this.t) % 2]); this.shots();
    this.p.forEach(function (p) { if (p.flash > 0) p.flash--; if (p.inv > 0) p.inv--; if (p.bdc > 0) p.bdc--; if (p.wake > 0) { if (p.st === 'free') p.wake--; else if (p.st !== 'bstun') p.wake = 0; } if (p.noThrow > 0) p.noThrow--; if (p.armT > 0) { p.armT--; if (!p.armT) p.arm = 0; } if (p.slow > 0) p.slow--; if (p.ice > 0) p.ice--; if (p.heavy > 0) p.heavy--; if (p.floaty > 0) p.floaty--; if (p.shockT > 0 && !--p.shockT) p.shock = 0; if (p.runeT > 0 && !--p.runeT) p.runes = 0; if (p.burn > 0 && g.phase === 'fight') { p.burn--; if (p.burn % 14 === 0) { p.life = Math.max(1, p.life - 4); g.ev('burn', { i: p.i, x: p.x, y: p.y + 60 }); } } if (p.mark && --p.mark.t <= 0) p.mark = null; var fu = p.f.fuel; if (fu && fu.regen && p.fuel < fu.n && g.phase === 'fight') { if (++p.fuelT >= (g.training ? 40 : fu.regen)) { p.fuelT = 0; p.fuel = Math.min(fu.n, p.fuel + 1); } } if (!p.stun && p.red > p.life) p.red = Math.max(p.life, p.red - 7); }); if (hx && --hx.t <= 0) { this.halt = null; this.ev('halt', { on: 0, i: 1 - hx.i }); }
  };
  G.clock = function () {
    var g = this; if (!this.training) this.time--; else this.p.forEach(function (p) { if (p.st === 'free' && !g.foe(p).combo) p.meter = 200; }); /* practice pays like a real match, then fills back up when the combo ends */ if (this.training) this.p.forEach(function (p) { if (p.st === 'free' && !g.foe(p).combo && p.t > 40) { p.life = p.f.life; p.red = p.life; if (!p.f.moves.x) p.reboot = p.f.reboot || 0; } });
    if (this.pt % SHIFT === 0) { var a = this.tally[0], b = this.tally[1], w = a > b ? 0 : b > a ? 1 : -1; this.street++; this.shifts++; if (w >= 0) this.p[w].meter = Math.min(200, this.p[w].meter + 30); this.tally = [0, 0]; this.ev('shift', { i: w, id: this.street_id() }); }
    if (this.time <= 0) { var r0 = this.p[0].life / this.p[0].f.life, r1 = this.p[1].life / this.p[1].f.life; this.end(r0 > r1 ? 0 : r1 > r0 ? 1 : -1, 'time'); }
  };
  G.end = function (w, why) { if (this.halt) { this.ev('halt', { on: 0, i: 1 - this.halt.i }); this.halt = null; } if (this.phase !== 'fight') return; this.phase = 'ko'; this.pt = 0; this.winner = w; if (w >= 0) this.wins[w]++; else { if (this.wins[0] < 1) this.wins[0]++; if (this.wins[1] < 1) this.wins[1]++; } this.ev('ko', { i: w, why: why, perfect: w >= 0 && this.p[w].life >= this.p[w].f.life }); };

  G.act = function (p) {
    var f = p.f, n = p.inp, foe = this.foe(p), fight = this.phase === 'fight', x = fight ? n.x : 0, y = fight ? n.y : 0, key; p.t++; if (!fight) p.buf = null;
    var want = p.buf && !(p.buf.b !== 'T' && p.buf.b !== 'U' && p.buf.t === 8 && RANK[p.buf.b]) ? this.keyOf(p, p.buf.b, p.buf.inp) : null; // one frame of patience on L M H, so L+M can become a throw
    if (want && !this.pay(p, f.moves[want])) { this.ev('nometer', { i: p.i, fuel: f.moves[want].fu && Math.floor(p.fuel + 0.001) < f.moves[want].fu ? f.fuel.name : '' }); p.buf = null; want = null; }
    p.kbv *= 0.86; if (Math.abs(p.kbv) < 0.12) p.kbv = 0;
    if (p.st === 'free') {
      p.combo = 0; p.cdmg = 0; p.jug = 0; p.face = foe.x >= p.x ? 1 : -1; p.crouch = y > 0 ? 1 : 0; p.vx = 0;
      if (want && this.can(p, want)) { this.begin(p, want); this.moveAct(p); }
      else if (y < 0 && !p.heavy) this.jump(p, x); else if (p.run && !p.heavy) { p.dir = p.run * p.face; p.st = 'dash'; p.t = 0; p.crouch = 0; p.stale = p.bdc > 0 ? 1 : 0; this.ev('dash', { i: p.i, x: p.x }); }
      else if (!p.crouch && x) p.vx = (x * p.face > 0 ? x * f.walk : x * f.back) * (p.heavy ? 0.4 : p.slow ? 0.6 : 1); p.walked += p.vx * p.face; if (this.guarding(p) && this.danger(p)) p.vx = 0;
    } else if (p.st === 'pre') { if (want && this.can(p, want)) { this.begin(p, want); this.moveAct(p); } else if (p.t >= 4) { p.st = 'air'; p.t = 0; p.vy = f.jump[0]; p.vx = (x || p.jx) * f.jump[2] * (p.slow ? 0.7 : 1); p.y = 0.01; p.airAct = 1; p.fly = f.float || 0; this.ev('jump', { i: p.i, x: p.x }); } }
    else if (p.st === 'dash') { var d = p.dir > 0 ? f.dash : f.bdash, u = p.t / d.f; p.vx = p.face * d.v * (p.slow ? 0.6 : 1) * (u < 0.65 ? 1 : 1 - (u - 0.65) * 2.4); if (p.dir < 0 && p.t < 7 && !p.stale) p.inv = Math.max(p.inv, 1);
      if (p.dir < 0 && p.t >= BDCC && y > 0) { this.setFree(p); p.crouch = 1; p.bdc = 16; this.ev('bdcc', { i: p.i, x: p.x }); if (want && this.can(p, want)) { this.begin(p, want); this.moveAct(p); } } // down stops a backdash dead: stand just outside their button, then hit yours
      else if (want && this.can(p, want)) { this.begin(p, want); this.moveAct(p); } else if (p.t >= d.f) this.setFree(p); else if (p.dir > 0 && p.t > 7 && y < 0) this.jump(p, x); }
    else if (p.st === 'air') { if (want && this.can(p, want)) { this.begin(p, want); this.moveAct(p); } }
    else if (p.st === 'atk') { if (want && this.can(p, want)) { this.begin(p, want); this.moveAct(p); } else if (p.m.mv.jc && p.m.hit === 1 && p.m.since < 16 && y < 0 && p.y <= 0) { this.jump(p, p.face); p.t = 1; } else if (f.dashc && p.m.hit && p.m.since < 18 && p.y <= 0 && p.runB * p.face > 0 && p.fuel >= 1 && !p.m.mv.sup) { p.fuel--; p.runB = 0; p.dir = 1; p.st = 'dash'; p.t = 2; p.m = null; p.crouch = 0; this.ev('dash', { i: p.i, x: p.x, hot: 1 }); } else this.moveAct(p); }
    else if (p.st === 'stun' || p.st === 'bstun') { p.vx = 0; if (--p.stun <= 0) { p.stun = 0; if (p.st === 'bstun') p.noThrow = 5; else p.noThrow = 5; this.setFree(p); } }
    else if (p.st === 'jug') { }
    else if (p.st === 'down') { p.vx *= 0.8; if (p.reboot && n.S && p.t > 6 && p.life > 0 && fight) { p.reboot--; p.st = 'rise'; p.t = 6; p.arm = 1; p.armT = 90; p.life = Math.min(f.life, p.life + 90); p.red = Math.max(p.red, p.life); p.inv = 14; p.buf = null; this.ev('reboot', { i: p.i, x: p.x, y: 60 }); } else if (p.t > 30 && p.life > 0) { p.st = 'rise'; p.t = 0; } }
    else if (p.st === 'rise') { p.vx = 0; if (p.t >= 18) { p.noThrow = 7; p.combo = 0; p.wake = WAKE; this.setFree(p); } }
    else if (p.st === 'thr') this.thr(p); else if (p.st === 'held' || p.st === 'win') p.vx = 0;
    // fly, fall, land
    var flying = f.float && p.y > 16 && p.fly > 0 && y < 0 && p.vy <= 0.6 && (p.st === 'air' || p.st === 'atk' && p.m && !p.m.mv.drop); if (flying) { p.fly--; p.vy = 0; p.vx = x * 2.5; } p.flying = flying ? 1 : 0;
    if (p.y > 0 && p.st !== 'held' && p.st !== 'thr' && !flying && !(p.st === 'atk' && this.still(p))) { p.vy -= p.st === 'jug' ? (p.floaty ? p.vy > 0 ? 0.5 : 0.24 : 0.62) : f.jump[1] * (p.heavy ? 1.8 : 1); p.y += p.vy; if (p.y <= 0) this.landed(p); }
    p.x += p.vx + p.kbv; if (p.x < 30 || p.x > STAGE - 30) { p.x = clamp(p.x, 30, STAGE - 30); if (p.st === 'jug' && Math.abs(p.vx) > 5 && p.life > 0 && !p.splat) { p.splat = 1; p.vx = -p.vx * 0.32; p.vy = Math.max(p.vy, 6.5); this.ev('wall', { i: p.i, x: p.x, y: p.y + 40 }); } }
  };
  G.still = function (p) { var m = p.m, mv = m.mv; if (mv.hang && m.f < mv.s + mv.a) { p.vx *= 0.94; p.vy = 0; return true; } return !!(mv.drop && m.f < mv.drop && ((p.vx *= 0.8), p.vy = 0, true)); };
  G.landed = function (p) {
    var hard = p.vy; p.y = 0; p.vy = 0; if (p.st === 'jug') { if (hard < -7.5 && !p.bounced && p.life > 0) { p.bounced = 1; p.y = 0.01; p.vy = 3.6; p.vx *= 0.5; this.ev('thud', { i: p.i, x: p.x, big: 1 }); return; } p.st = 'down'; p.t = 0; p.stun = 0; p.splat = 0; this.ev('thud', { i: p.i, x: p.x }); if (p.life <= 0) p.vx *= 0.5; return; }
    if (p.st === 'atk') { var m = p.m, mv = m.mv; if (mv.drop) { m.f = mv.s + mv.a; p.vx = 0; p.lag = 0; this.ev('quake', { i: p.i, x: p.x + p.face * 10, hit: m.hit }); return; } if (mv.lift) { p.vx = 0; p.st = 'stun'; p.stun = 14; p.lagOnly = 1; p.m = null; this.ev('land', { i: p.i, x: p.x }); return; } if (mv.spc) { p.vx = 0; p.st = 'stun'; p.stun = 7; p.lagOnly = 1; p.m = null; this.ev('land', { i: p.i, x: p.x }); return; } if (mv.hop) return; }
    p.vx = 0; this.setFree(p); p.landT = 5; this.ev('land', { i: p.i, x: p.x });
  };
  G.moveAct = function (p) { // walk one frame through a move
    var m = p.m, mv = m.mv, g = this, foe = this.foe(p), i, end = mv.s + mv.a + mv.r; if (m.hit) m.since++;
    if (mv.hold && m.f === mv.s - 1 && p.inp.S && m.held < mv.hold) { m.held++; if (m.held === mv.hold) { m.big = 1; this.ev('charged', { i: p.i, x: p.x + p.face * 60, y: 78 }); } p.vx = 0; return; }
    m.f++; if (p.y <= 0) p.vx = 0; (mv.vx || []).forEach(function (q) { if (m.f >= q[0] && m.f <= q[1]) p.vx = q[2] * p.face; });
    if (mv.lift && m.f === mv.lift[0]) { p.vy = mv.lift[1]; p.vx = mv.lift[2] * p.face; p.y = 0.01; if (mv.boom) this.ev('boom', { i: p.i, x: p.x, y: 6, big: 0 }); else this.ev('jet', { i: p.i, x: p.x }); }
    if (mv.drop && m.f === mv.drop) { p.vy = -(mv.fall || 14); p.vx = (mv.dive || 0) * p.face; }
    if (mv.kick && m.f === mv.s) p.kbv = mv.kick * p.face; if (mv.blast && m.f === mv.s) this.ev('blast', { i: p.i, x: p.x + p.face * 84, y: 74, f: p.face });
    if (mv.reload && m.f === mv.s) { p.ammo = p.f.ammo; this.ev('reload', { i: p.i, x: p.x, y: 70 }); }
    if (mv.strike && m.f === mv.s) for (i = 0; i < 3; i++) this.proj.push({ k: 'strike', own: p.i, x: clamp(foe.x + (i === 1 ? 74 : i === 2 ? -74 : 0) * p.face, 20, STAGE - 20), y: 0, vx: 0, vy: 0, r: 44, wait: 16 + i * 17, hp: 99, dmg: mv.dmg, hs: 30, bs: 24, kb: 3, up: [2, 9.5], life: 24 + i * 17, sup: 1, mv: mv, uid: m.uid });
    if (m.redo && m.f >= m.redo) { m.done = 0; m.redo = 0; }
    if (m.f === mv.s) {
      if (mv.swap === 'mode') { p.mode ^= 1; this.ev('mode', { i: p.i, m: p.mode, x: p.x, y: 80 }); } else if (mv.swap === 'spell') { p.spell = (p.spell + 1) % 3; this.ev('spell', { i: p.i, m: p.spell, x: p.x, y: 90 }); } else if (mv.swap === 'stay' && p.pal) { p.pal.stay ^= 1; this.ev('stay', { i: p.i, m: p.pal.stay }); }
      if (mv.buff) { p.arm = 1; p.armT = 420; this.ev('coat', { i: p.i, x: p.x, y: 70, n: mv.buff }); }
      if (mv.fill) { p.fuel = p.f.fuel.n; this.ev('fill', { i: p.i, x: p.x, y: 80 }); }
      if (mv.halt) { this.halt = { i: foe.i, t: mv.halt }; this.ev('halt', { on: 1, i: p.i, x: p.x, y: 70 }); }
      if (mv.det) { if (foe.runes) { var rn = foe.runes; foe.runes = 0; foe.runeT = 0; this.ev('zero', { i: p.i, x: foe.x, y: foe.y + 60, n: rn }); this.land(p, foe, { k: 'zero', dmg: 26 + 24 * rn, hs: 30, bs: 14, kb: 5, up: rn > 2 ? [2, 9 + rn * 0.5] : null, uid: m.uid }, p.face, foe.x, foe.y + 60, 1); m.hit = 0; } else this.ev('norune', { i: p.i }); }
      if (mv.recall) { if (p.mark) { this.port(p, p.mark.x); p.mark = null; } else { p.mark = { x: p.x, t: 900 }; this.ev('mark', { i: p.i, x: p.x, y: 40 }); } }
    }
    if (mv.port && m.f === mv.port[0]) this.port(p, mv.port[1] === 'behind' ? foe.x + p.face * mv.port[2] : p.x - p.face * mv.port[2]);
    (mv.shots || []).forEach(function (s) { if (m.f === mv.s + s[0]) g.fire(p, m, s[1]); });
    if (mv.drop && p.y > 0 && m.f >= mv.s + mv.a - 1) m.f = mv.s + mv.a - 2; if (m.f >= end) { if (p.y > 0) { p.st = 'air'; p.m = null; p.t = 20; } else this.setFree(p); }
  };
  G.port = function (p, x) { this.ev('port', { i: p.i, x: p.x, y: p.y + 60 }); p.x = clamp(x, 34, STAGE - 34); p.face = this.foe(p).x >= p.x ? 1 : -1; this.ev('port', { i: p.i, x: p.x, y: p.y + 60, to: 1 }); };
  G.pals = function () { // the little brother: walks behind, swings when told, sits out when he gets hit
    this.p.forEach(function (p) { var t = p.pal; if (!t) return; if (t.act && --t.act.t <= 0) t.act = null; if (t.out > 0) { t.out--; if (!t.out) { t.x = p.x - p.face * 60; t.y = 0; } return; } var ox = t.x, want = p.x - p.face * (p.st === 'atk' ? 38 : 52); if (!t.act && !(t.stay && p.st !== 'held')) t.x += clamp(want - t.x, -6, 6); if (!t.act && Math.abs(t.x - p.x) > 2) t.face = t.stay ? (this.foe(p).x >= t.x ? 1 : -1) : p.face; t.x = clamp(t.x, 24, STAGE - 24); t.vx = t.x - ox; if (t.y > 0 || t.vy > 0) { t.vy -= 0.7; t.y = Math.max(0, t.y + t.vy); if (!t.y) t.vy = 0; } }, this);
  };
  G.fire = function (p, m, o) {
    var mv = m.mv, q = {}, k, foe = this.foe(p), pal = p.pal, g = this; if (mv.spells) { o = mv.spells[p.spell]; } if (mv.ammo) { if (p.ammo <= 0 && !this.training) { this.ev('empty', { i: p.i, x: p.x + p.face * 50, y: p.y + 74 }); return; } if (p.ammo > 0) p.ammo--; if (this.training && p.ammo <= 0) p.ammo = p.f.ammo; }
    if (m.big && mv.big) o = mv.big; for (k in o) q[k] = o[k]; if (q.one && this.proj.some(function (z) { return z.k === q.k && z.own === p.i; })) return; if (o.max) { var L0 = this.proj.filter(function (z) { return z.own === p.i && z.pack === o.pack; }); if (L0.length >= o.max) { L0[0].dead = 1; } } if (o.pal) { if (!pal || pal.out > 0) return; pal.act = { k: o.pal, t: 20, T: 20 }; pal.face = foe.x >= pal.x ? 1 : -1; if (o.leap) { pal.x = clamp(foe.x - pal.face * 46, 24, STAGE - 24); pal.y = 40; pal.vy = 2; } } var last = mv.ammo && p.ammo === 0 && !this.training; if (last) { q.r += 7; q.hp = 2; q.dmg = Math.round(q.dmg * 1.9); q.last = 1; q.up = q.up || [5, 5.5]; q.kb = 7; }
    q.own = p.i; q.x = p.x + o.x * p.face; q.y = p.y + (o.y || 0); q.vx = (o.vx || 0) * p.face; q.b = o.b; if (o.at === 'foe') { q.x = clamp(foe.x + (o.x || 0) * p.face, 24, STAGE - 24); q.y = o.y || 0; } else if (o.at === 'behind') { q.x = clamp(foe.x + o.x * p.face, 20, STAGE - 20); q.y = o.y; } else if (o.at === 'above') { q.x = foe.x - p.face * o.x; q.y = o.y; } else if (o.pal) { q.x = pal.x + (o.x || 0) * pal.face; q.y = pal.y + (o.y || 0); q.vx = (o.vx || 0) * pal.face; } if (q.b) { q.y = q.b === 'field' ? q.y : 0; q.x = clamp(q.x, 24, STAGE - 24); q.dir = foe.x >= q.x ? 1 : -1; if (o.life === undefined) q.life = 9999; } q.vy = o.vy || 0; q.life = o.life || 200; q.t = 0; q.mv = mv; q.uid = m.uid; q.lvl = o.lvl || 'mid'; if (mv.spells) { q.spell = p.spell; p.spell = (p.spell + 1) % 3; } if (q.g && !q.b) q.vx += p.inp.x * p.face > 0 ? 1.6 * p.face : p.inp.x * p.face < 0 ? -1.8 * p.face : 0; if (q.life === undefined || isNaN(q.life)) q.life = 200; this.proj.push(q); this.ev('shoot', { i: p.i, id: p.id, kind: q.k, x: q.x, y: q.y, vx: q.vx, vy: q.vy, big: q.r > 20 || last, b: q.b, spell: q.spell });
  };

  G.guarding = function (p) { if (this.halt && this.halt.i === p.i) return false; var a = p.inp.x * p.face < 0; if (this.training && this.dummy === 'block' && p.i === 1) a = true; return a && p.y <= 0 && (p.st === 'free' || p.st === 'bstun'); };
  G.danger = function (p) { // something is coming: holding back plants the feet instead of walking away
    var q = this.foe(p); if (q.st === 'atk' && q.m.mv.box && q.m.f < q.m.mv.s + q.m.mv.a && Math.abs(q.x - p.x) < q.m.mv.box[1] + 70) return true; return this.proj.some(function (z) { return z.own !== p.i && z.vx * (p.x - z.x) > 0 && Math.abs(z.x - p.x) < 110; });
  };
  G.blocks = function (p, lvl) { if (!this.guarding(p)) return false; var c = p.inp.y > 0; if (this.training && this.dummy === 'block' && p.i === 1) c = lvl === 'low'; if (lvl === 'low' && !c || lvl === 'high' && c) return false; p.crouch = c ? 1 : 0; return true; };
  G.invul = function (p, kind) { if (this.halt && this.halt.i === p.i && p.st !== 'held' && p.st !== 'thr' && p.life > 0) return p.st === 'jug' && p.jug >= 7 && !this.sn; /* nobody dodges while their time is stopped */ if (p.inv > 0 || p.st === 'down' || p.st === 'rise' || p.st === 'held' || p.st === 'thr' && p.f.moves[p.thK].scene || p.st === 'thr' || p.life <= 0 && this.phase !== 'fight') return true; if (p.st === 'jug' && p.jug >= 7 && !this.sn) return true; var m = p.m; if (m && m.mv.inv && m.f >= m.mv.inv[0] && m.f <= m.mv.inv[1] && (m.mv.inv[2] === 'all' || m.mv.inv[2] === kind || m.mv.inv[2] === 'ground2' && this.lowNow)) return true; return false; };
  // Land something on q. Returns 0 miss, 1 hit, 2 blocked, 3 armoured
  G.land = function (p, q, o, dir, hx, hy, shot) {
    var lvl = o.lvl || 'mid', mv = o, fromAir = p.y > 0 && !shot, qm = q.m, id = shot ? o.uid : p.m && p.m.uid; this.sn = o.sup && (!q.combo || !q.cs || q.cs === id) ? 1 : 0; /* one super a combo gets the special treatment */ this.lowNow = lvl === 'low'; if (this.invul(q, shot ? 'shot' : fromAir ? 'air' : 'ground')) return 0; var m = p.m, left = m && !shot ? mv.s + mv.a + mv.r - m.f : 0, heavy = o.dmg > 85, st = o.sup ? 5 : clamp(Math.round(6 + o.dmg / 16), 5, 15);
    var iced = this.halt && this.halt.i === q.i; if (qm && qm.mv.parry && !iced && !o.sup && qm.f >= qm.mv.parry[0] && qm.f <= qm.mv.parry[1]) { // caught: hand it straight back
      this.stop = 14; this.gain(q, 14); this.ev('parry', { i: q.i, x: q.x + q.face * 26, y: hy, shot: shot ? 1 : 0 }); if (!shot) { p.st = p.y > 0 ? 'jug' : 'stun'; p.stun = 40; p.m = null; p.vx = 0; p.vy = 2; p.crouch = 0; p.jug = 3; p.combo = 0; p.cdmg = 0; p.lowHit = 0; if (qm.mv.portrip) this.port(q, p.x + q.face * 56); this.begin(q, qm.mv.rip); } else this.setFree(q); return 4;
    }
    if (this.blocks(q, lvl)) {
      var bs = o.bs || Math.max(6, left + (o.ob === undefined ? -4 : o.ob)); if (o.bs === undefined && shot) bs = 12; var wk = q.wake > 0 ? 2.6 : 1; q.st = 'bstun'; q.stun = bs; q.m = null; q.kbv = dir * (o.kb || 4) * 1.15 * wk; q.vx = 0; if (wk > 1 ? Math.abs(q.x - p.x) < 190 && p.y <= 0 : !shot && (q.x < 40 || q.x > STAGE - 40)) p.kbv = -sign(q.x - p.x) * (o.kb || 4) * 1.1 * wk; /* blocking as you get up shoves them off, so a knockdown is not a free trap */ if (o.spc || shot) { var chip = Math.max(1, Math.round(o.dmg * 0.13)); q.life = Math.max(1, q.life - chip); }
      this.gain(p, 3); this.gain(q, 2); this.stop = Math.max(this.stop, Math.min(9, st - 1)); this.ev('block', { i: q.i, x: hx, y: hy, crush: o.crush, wk: wk > 1 ? 1 : 0 }); return 2;
    }
    var am = q.m; if (!o.sup && !iced && (q.arm > 0 || am && am.armor > 0 && am.f >= am.mv.armor[0] && am.f <= am.mv.armor[1])) { if (q.arm > 0) q.arm--; else am.armor--; q.life = Math.max(1, q.life - Math.round(o.dmg * 0.6)); q.flash = 5; this.stop = 8; this.ev('armor', { i: q.i, x: hx, y: hy }); return 3; }
    if (p.f.fifth && ++p.fifth >= 5) { p.fifth = 0; o = copy(o, { dmg: o.dmg + 42, up: o.up || (o.sup ? null : [4.5, 8]), kb: 8 }); this.ev('bang', { i: p.i, x: hx, y: hy }); }
    if (o.cash && q.shock) { var sk = q.shock; o = copy(o, { dmg: o.dmg + 20 * sk, up: sk > 2 ? [4, 10] : o.up }); q.shock = 0; q.shockT = 0; this.ev('cash', { i: p.i, x: q.x, y: q.y + 60, n: sk }); }
    heavy = o.dmg > 85; var counter = q.st === 'atk' && am && am.f < am.mv.s + am.mv.a && !am.mv.reload, wasUp = q.y > 0 || q.st === 'jug', punish = q.st === 'atk' && !counter; q.combo++; if (q.combo === 1) q.cs = 0; if (o.sup && !q.cs) q.cs = id || 1; var over = !this.sn && q.combo > (LONG[p.id] || ROUTE); /* loop all you like up to here; after that only a super keeps it going, anything else knocks them away */ q.scale = q.combo < 3 ? 1 : Math.max(o.sup ? 0.5 : 0.25, 1 - (q.combo - 2) * 0.11); if (counter && q.combo === 1) q.ctr = 1.2; else if (q.combo === 1) q.ctr = 1;
    var stale = 1, key = !shot && !o.sup && p.m && p.m.key; if (q.combo === 1) q.used = {}; if (p.f.rep && key && q.used) { if (q.used[key] && q.used[key] !== id) stale = p.f.rep; else q.used[key] = id; } /* some fighters hit softer when they repeat a move in one combo */
    var dmg = Math.max(1, Math.round(o.dmg * q.scale * (q.ctr || 1) * stale)); q.life = Math.max(0, q.life - dmg); q.cdmg += dmg; q.flash = 4; this.tally[p.i] += dmg; if (!o.sup) this.gain(p, 4 + dmg / 14); this.gain(q, dmg / 22); q.lowHit = lvl === 'low' || hy < 45 ? 1 : 0; q.m = null; q.crouch = 0; q.lagOnly = 0; p.hits++; if (p.f.fuel && p.f.fuel.onhit) p.fuel = Math.min(p.f.fuel.n, p.fuel + p.f.fuel.onhit);
    if (o.shk) { q.shock = Math.min(3, q.shock + o.shk); q.shockT = 420; } if (o.plant) { q.runes = Math.min(4, q.runes + 1); q.runeT = 540; } if (o.slow) q.slow = o.slow; if (o.burn) q.burn = o.burn; if (o.ice) q.ice = 40; if (o.floaty) q.floaty = 80; this.proj.forEach(function (z) { if (z.own === q.i && z.frail) { z.dead = 1; } }); q.mark = q.mark || null;
    var dead = q.life <= 0, up = o.up; if (over) { up = [7, 5.5]; q.jug = 7; q.splat = 1; this.ev('route', { i: p.i, x: q.x, y: q.y + 70 }); } if (iced && (q.st === 'down' || q.st === 'rise')) { up = up || [2, 6]; q.jug = Math.max(q.jug, 3); } 
    if (dead) up = up || [6, 7.5]; if (up || wasUp) { q.jug++; q.st = 'jug'; q.stun = 1; q.splat = q.splat && q.jug < 5 ? 1 : 0; q.bounced = 0; q.vx = dir * (up ? up[0] : o.slam ? 4 : 2.6); q.vy = up ? up[1] * (q.jug > 1 ? Math.max(0.55, 1 - q.jug * 0.09) : 1) : o.slam ? -6 : Math.max(3.6, 7.6 - q.jug * 0.55); if (wasUp && p.y > 0 && !shot) p.vy = Math.max(p.vy, 4.2); q.y = Math.max(q.y, 0.5); q.kbv = 0; }
    else { q.st = 'stun'; q.stun = Math.max(8, (o.hs !== undefined ? o.hs : left + (o.oh || 0)) + (counter ? 3 : 0)); q.kbv = dir * (o.kb === undefined ? 4 : o.kb); q.vx = 0; if (o.pull) q.kbv = -sign(q.x - p.x) * Math.max(0, Math.abs(q.x - p.x) - 62) * 0.14; } if (o.pull && q.st === 'jug') q.vx = -sign(q.x - p.x) * Math.max(0, Math.abs(q.x - p.x) - 50) / 22; if (!shot && (q.x < 42 || q.x > STAGE - 42) && p.y <= 0) p.kbv = -dir * (o.kb || 4) * 0.95;
    this.stop = Math.max(this.stop, dead ? 26 : st + (counter ? 3 : 0)); this.ev('hit', { i: p.i, v: q.i, x: hx, y: hy, dmg: dmg, raw: o.dmg, n: q.combo, total: q.cdmg, heavy: heavy, counter: counter, punish: punish && q.combo === 1, up: !!up, dir: dir, spc: !!(o.spc || shot && o.dmg > 60), sup: o.sup, id: p.id, shot: shot ? o.k : null, key: m ? m.key : '' }); if (dead) this.end(p.i, 'ko'); return 1;
  };
  G.gain = function (p, n) { if (this.halt && this.halt.i !== p.i) return; /* stolen time earns no meter, so stops cannot chain */ p.meter = Math.min(200, p.meter + n * 1.15); };
  G.strike = function (p) {
    var m = p.m; if (p.st !== 'atk' || !m || m.done) return; var mv = m.mv; if (!mv.box || m.f < mv.s || m.f >= mv.s + mv.a) return; var q = this.foe(p), b = mv.box, l = p.face > 0 ? p.x + b[0] : p.x - b[1], r = p.face > 0 ? p.x + b[1] : p.x - b[0], hi = p.y + b[2], lo = p.y + b[3], h = this.hurt(q), g = this;
    if (mv.eat) this.proj.forEach(function (z) { if (z.own !== p.i && z.k !== 'strike' && z.x + z.r > l && z.x - z.r < r && z.y - z.r < hi && z.y + z.r > lo && !z.b) { if (mv.reflect) { g.flip(z, p); return; } z.hp -= mv.eat; if (z.hp <= 0) { z.dead = 1; g.ev('clash', { x: z.x, y: z.y }); } } });
    this.proj.forEach(function (z) { if (z.brit && z.own !== p.i && z.cut !== m.uid && z.x + 20 > l && z.x - 20 < r && lo < 60) { z.cut = m.uid; if (--z.hp <= 0) z.dead = 1; g.ev('snap', { x: z.x, y: 20, dead: z.dead }); } });
    var pl = q.pal; if (pl && !pl.out && pl.x + 20 > l && pl.x - 20 < r && pl.y < hi && pl.y + 80 > lo && m.pc !== m.uid && Math.abs(pl.x - q.x) > 30) { m.pc = m.uid; pl.out = 210; pl.stay = 0; pl.act = null; this.ev('palout', { i: q.i, x: pl.x, y: 40 }); }
    if (h[1] < l || h[0] > r || h[2] > hi || h[3] < lo) return; var fin = mv.multi && (m.mh || 0) >= mv.multi[0] - 1 && mv.fin, hx = clamp(q.x - p.face * q.f.w * 0.5, l, r), hy = clamp((Math.max(lo, h[2]) + Math.min(hi, h[3])) / 2, lo, hi), res = this.land(p, q, fin ? copy(mv, mv.fin) : m.big && mv.box ? copy(mv, mv.big) : mv, p.face, hx, hy); if (!res || res === 4) return; m.done = 1; if (mv.multi && (m.mh = (m.mh || 0) + 1) < mv.multi[0]) m.redo = m.f + mv.multi[1]; m.hit = res === 1 ? 1 : 2; m.since = 0; if (res === 3) m.hit = 0;
  };
  function copy(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  G.flip = function (z, p) { z.own = p.i; z.vx = -z.vx * 1.25; if (z.vy) z.vy = Math.abs(z.vy) * 0.3; z.uid = 0; z.t = 0; z.life = 200; z.ret = 0; z.frail = 0; z.home = 0; z.pull = 0; z.dead = 0; z.dmg = Math.round(z.dmg * 1.15); if (z.vx * p.face < 0) z.vx = -z.vx; this.ev('reflect', { i: p.i, x: z.x, y: z.y }); };
  G.touch = function (q, res) { var p = this.p[q.own]; if (p.m && p.m.uid === q.uid && res < 3) { p.m.hit = res; p.m.since = 0; } };
  G.toy = function (q) { // everything that is not a plain shot: pillars, traps, helpers, gravity
    var g = this, p = this.p[q.own], e = this.p[1 - q.own], h = this.hurt(e), dx = e.x - q.x, d = Math.abs(dx), res, live = this.phase === 'fight'; q.t++; if (--q.life <= 0) { q.dead = 1; if (q.b !== 'field') this.ev('fizz', { x: q.x, y: 14 }); return; }
    if (q.b === 'zone') {
      if (q.t < q.arm) { if (q.follow && q.t < q.arm - 16) q.x = clamp(q.x + clamp(dx, -q.follow, q.follow), 24, STAGE - 24); return; } if (q.t === q.arm) this.ev('zone', { kind: q.k, x: q.x, r: q.r, h: q.h, i: q.own, spell: q.spell, sup: q.sup, grav: q.grav });
      if (!q.done && h[1] > q.x - q.r && h[0] < q.x + q.r && h[2] < q.h) { res = this.land(p, e, q, q.toward ? -sign(e.x - p.x) || 1 : sign(e.x - p.x) || p.face, e.x, clamp(e.y + 50, 8, q.h), 1); if (res) { q.done = 1; this.touch(q, res); } } if (q.t >= q.arm + q.act) q.dead = 1;
    } else if (q.b === 'trap') { if (live && q.t > q.set && d < q.trig && e.y < 70 && e.st !== 'down' && e.st !== 'rise') { this.ev('click', { x: q.x, y: 20 }); for (var k in q.blow) q[k] = q.blow[k]; q.b = 'zone'; q.t = 0; q.life = 200; q.brit = 0; } }
    else if (q.b === 'field') {
      if (d < q.r && e.y < (q.h || 220) && e.st !== 'held' && e.st !== 'thr') { if (q.pull) { e.x += sign(-dx) * Math.min(q.pull, d); if (e.st === 'jug') { e.vx *= 0.8; e.vy = Math.max(e.vy, -1.6); } } if (q.grav > 0) e.floaty = 3; if (q.grav < 0) { e.heavy = 3; if (e.y > 0) e.vy -= 0.8; } if (q.tick && q.t % q.tick === 0) { res = this.land(p, e, q, sign(dx) || 1, e.x, e.y + 55, 1); this.touch(q, res || 9); } }
    } else if (q.b === 'mini') {
      if (q.t < q.grow) return; if (q.t === q.grow) this.ev('ripe', { x: q.x, y: 20, i: q.own, kind: q.k }); if (!live) return; if (q.kick > 0) q.kick--;
      if (q.role === 'spit') { q.dir = sign(dx) || 1; if ((q.t - q.grow) % q.rate === q.rate >> 1) { var z = copy(q.spit, { own: q.own, x: q.x + q.dir * 24, y: q.spit.y, vx: q.spit.vx * q.dir, vy: 0, t: 0, life: q.spit.life || 200, mv: q.mv, uid: -1, lvl: 'mid' }); this.proj.push(z); q.kick = 10; this.ev('spit', { x: z.x, y: z.y, i: q.own, kind: q.k }); } }
      else if (q.role === 'punch') { q.dir = sign(dx) || 1; if (q.wind > 0) { if (--q.wind === 0) { q.kick = 14; this.ev('thud', { i: q.own, x: q.x + q.dir * 50 }); if (d < 104 && e.y < 80) this.land(p, e, q, q.dir, e.x, e.y + 50, 1); q.cool = 70; } } else if (q.cool > 0) q.cool--; else if (d < 88 && e.st !== 'down' && e.st !== 'rise') q.wind = 20; }
      else if (q.role === 'leap') { q.yy = q.yy || 0; if (q.s === undefined) q.s = 0; if (q.s === 0) { q.dir = sign(dx) || 1; q.x += q.dir * 3.1; if (d < 118 && e.st !== 'down' && e.st !== 'rise') { q.s = 1; q.vy = 9; q.lx = clamp(dx / 24, -5, 5); q.dir = sign(dx) || 1; } } else if (q.s === 1) { q.x += q.lx; q.vy -= 0.75; q.yy += q.vy; if (d < 34 && q.yy < e.y + 100 && q.yy + 30 > e.y) { res = this.land(p, e, { k: 'bite', dmg: 24, hs: 42, bs: 18, kb: 0, spc: 0 }, q.dir, q.x, e.y + 60, 1); if (res === 1) { q.s = 2; q.w = 30; } else if (res) q.dead = 1; } if (q.yy <= 0) { q.yy = 0; q.s = 0; } } else { q.x = e.x - q.dir * 10; q.yy = e.y + 50; if (--q.w <= 0) { q.dead = 1; this.ev('boom', { x: q.x, y: q.yy, i: q.own, big: 1, hue: 1 }); this.land(p, e, { k: 'pod', dmg: 74, hs: 30, bs: 20, kb: 3, up: [2.5, 9.5] }, q.dir, q.x, q.yy, 1); } } }
    }
  };
  G.shots = function () {
    var g = this, L = this.proj, i, j;
    L.forEach(function (q) {
      if (q.k === 'strike') { if (--q.wait === 0) { g.ev('strike', { x: q.x, i: q.own }); q.hot = 6; } if (q.hot > 0) { q.hot--; var e = g.p[1 - q.own], h = g.hurt(e); if (!q.done && h[1] > q.x - q.r && h[0] < q.x + q.r) { if (g.land(g.p[q.own], e, q, sign(e.x - q.x) || 1, e.x, e.y + 50, 1)) q.done = 1; } } if (--q.life <= 0) q.dead = 1; return; }
      if (g.halt && g.halt.i === q.own) return; if (q.b) { g.toy(q); return; } var own = g.p[q.own], vs = g.p[1 - q.own]; if (q.cool > 0) q.cool--; if (q.t < q.wait) { q.t++; return; }
      if (q.home) { q.vy = clamp(q.vy + clamp((vs.y + 56 - q.y) * 0.012, -q.home, q.home), -4, 4); } if (q.ret && q.t >= q.ret) { if (!q.back) { q.back = 1; q.cool = 0; q.mh = Math.max(q.mh || 1, 1); q.uid = 0; } q.vx = sign(own.x - q.x) * q.rv; q.y += clamp(own.y + 60 - q.y, -5, 5); if (Math.abs(own.x - q.x) < 26) { q.dead = 1; g.ev('caught', { i: q.own, x: q.x, y: q.y }); } }
      q.t++; q.x += q.vx; q.y += q.vy; if (q.g) { q.vy -= q.g; if (q.y < q.r) { q.y = q.r; q.vy = Math.abs(q.vy) > 1.5 ? -q.vy * 0.45 : 0; q.vx *= 0.55; } if (q.x < 14 || q.x > STAGE - 14) { q.vx = -q.vx * 0.5; q.x = clamp(q.x, 14, STAGE - 14); } } if (--q.life <= 0) { q.dead = 1; if (q.k === 'pellet') g.ev('fizz', { x: q.x, y: q.y }); }
      if (!q.ret && (q.x < -40 || q.x > STAGE + 40) || q.y > 620) q.dead = 1; if (q.ret && !q.back && (q.x < 10 || q.x > STAGE - 10)) q.t = q.ret; if (!q.g && q.y < 4) { q.dead = 1; g.ev('fizz', { x: q.x, y: 4 }); }
      if (q.fuse && q.grav && q.t >= q.fuse) { q.dead = 1; g.gravity(q); return; } if (q.fuse && q.t >= q.fuse) { q.dead = 1; g.ev('boom', { x: q.x, y: q.y, i: q.own, big: 1, kind: q.k }); var e = g.p[1 - q.own], h = g.hurt(e), nx = clamp(q.x, h[0], h[1]), ny = clamp(q.y, h[2], h[3]); if (far2(nx - q.x, ny - q.y) < q.br) g.land(g.p[q.own], e, q, sign(e.x - q.x) || 1, nx, ny, 1); }
    });
    for (i = 0; i < L.length; i++) for (j = i + 1; j < L.length; j++) { var a = L[i], b = L[j]; if (a.own === b.own || a.dead || b.dead) continue; if (a.b || b.b) { var T = a.b ? a : b, O = a.b ? b : a; if (T.brit && !O.b && O.k !== 'strike' && !O.fuse && T.cut !== O.uid + 0.5 && Math.abs(T.x - O.x) < 18 + O.r && O.y - O.r < (T.tall || 34)) { T.cut = O.uid + 0.5; if (--T.hp <= 0) T.dead = 1; O.hp--; if (O.hp <= 0) O.dead = 1; g.ev('snap', { x: T.x, y: 24, dead: T.dead }); } continue; } if ( a.k === 'strike' || b.k === 'strike' || a.fuse || b.fuse) continue; if (far2(a.x - b.x, a.y - b.y) < a.r + b.r + Math.abs(a.vx - b.vx) * 0.5) { var n = Math.min(a.hp, b.hp); a.hp -= n; b.hp -= n; if (a.hp <= 0) a.dead = 1; if (b.hp <= 0) b.dead = 1; g.ev('clash', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); } }
    L.forEach(function (q) { if (q.dead || q.b || q.k === 'strike' || q.fuse || q.cool > 0 || q.t < q.wait || g.halt && g.halt.i === q.own) return; var e = g.p[1 - q.own], h = g.hurt(e); if (q.x + q.r < h[0] || q.x - q.r > h[1] || q.y + q.r < h[2] || q.y - q.r > h[3]) return; var p = g.p[q.own], res = g.land(p, e, q, sign(q.vx) || 1, clamp(q.x, h[0], h[1]), q.y, 1); if (res === 4) g.flip(q, e); else if (res) { if (q.mh > 1) { q.mh--; q.cool = q.every || 12; } else if (q.ret && !q.back) q.cool = 999; else q.dead = 1; g.touch(q, res); } });
    this.proj = L.filter(function (q) { return !q.dead; });
  };

  G.gravity = function (q) { // her bomb: up floats them, down pins them
    var p = this.p[q.own], e = this.p[1 - q.own], up = !p.mode, h = this.hurt(e), nx = clamp(q.x, h[0], h[1]), ny = clamp(q.y, h[2], h[3]); this.ev('gravity', { x: q.x, y: q.y, i: q.own, up: up }); if (far2(nx - q.x, ny - q.y) < q.br) this.land(p, e, up ? { k: 'grav', dmg: 46, hs: 30, bs: 20, kb: 1, up: [0.6, 11.5], floaty: 1 } : { k: 'grav', dmg: 62, hs: 42, bs: 26, kb: 0, slam: 1 }, sign(e.x - q.x) || 1, nx, ny, 1);
    this.proj.push({ k: 'grav', b: 'field', own: q.own, x: q.x, y: 0, vx: 0, vy: 0, r: 92, h: 240, life: 150, t: 0, grav: up ? 1 : -1, hp: 9, mv: q.mv, uid: -1 });
  };

  // ---- throws ----
  G.throws = function () {
    var g = this, who = this.p.filter(function (p) { var m = p.m; if (p.st !== 'atk' || !m.mv.thr || m.f < m.mv.s || m.f >= m.mv.s + m.mv.a) return false; var q = g.foe(p); return Math.abs(q.x - p.x) < m.mv.thr && (q.x - p.x) * p.face > 0 && (m.mv.air ? q.y > 6 && q.y - p.y < 135 && p.y - q.y < 60 && (q.st === 'air' || q.st === 'atk' || q.st === 'jug' && q.jug < 6) : q.y <= 0 && !q.noThrow && ['free', 'dash', 'atk', 'bstun'].indexOf(q.st) >= 0) && !(q.st === 'bstun') && !g.invul(q, 'thr'); });
    if (who.length === 2) { this.apart(); return; } if (!who.length) return; var p = who[0], q = this.foe(p), mv = p.m.mv; p.thK = p.m.key; p.st = 'thr'; p.t = 0; p.m = null; p.vx = p.kbv = 0; q.st = 'held'; q.t = 0; q.m = null; q.vx = q.kbv = 0; q.stun = 0; q.crouch = 0; q.held = p.i; if (!mv.air) { q.combo = 0; q.cdmg = 0; } p.vy = q.vy = 0; q.buf = null; p.beat = 0; this.ev('grab', { i: p.i, x: q.x, y: 70, cmd: mv.cmd, sup: mv.sup });
  };
  G.apart = function () { this.p.forEach(function (p) { p.st = 'bstun'; p.stun = 16; p.m = null; p.y = 0; p.crouch = 0; }); var a = this.p[0], b = this.p[1], d = a.x < b.x ? -1 : 1; a.kbv = d * 7; b.kbv = -d * 7; this.ev('tech', { x: (a.x + b.x) / 2, y: 70 }); };
  G.thr = function (p) {
    var mv = p.f.moves[p.thK], q = this.foe(p), u = p.t / mv.len, g = this, hit = Math.round(mv.len * 0.72); if (!mv.cmd && p.t < 11 && (q.buf && q.buf.b === 'T')) { this.apart(); return; }
    p.y = Math.max(0, p.y - 8); var side = mv.back && u > 0.4 ? -1 : 1, reach = 56, h = mv.scene ? (p.t > 14 ? 34 : 6) : mv.back ? wave(Math.min(1, u / 0.72)) * 74 : u > 0.2 && u < 0.7 ? 22 : 4; q.x = clamp(p.x + p.face * reach * (mv.back ? wave(clamp((u - 0.15) / 0.5, 0, 1) + 0.5) : 1), 30, STAGE - 30); q.y = h + p.y; q.vy = 0; q.face = -p.face; var beats = mv.scene ? [26, 38, 50, 62] : [];
    beats.forEach(function (b, n) { if (p.t === b) { q.life = Math.max(1, q.life - 40); q.flash = 5; q.combo++; q.cdmg += 40; g.tally[p.i] += 40; g.ev('beat', { x: q.x, y: 80, n: n, i: p.i }); g.stop = 5; } });
    if (p.t === hit) { var dmg = mv.dmg - beats.length * 40; q.combo++; q.cdmg += dmg; this.tally[p.i] += dmg; q.life = Math.max(0, q.life - dmg); q.flash = 5; this.gain(p, 10); this.gain(q, 5); this.stop = mv.scene ? 20 : 12; this.ev('throw', { i: p.i, v: q.i, x: q.x, y: 60, dmg: dmg, total: q.cdmg, sup: mv.sup, cmd: mv.cmd, shot: mv.thb || mv.ex || mv.scene || mv.cmd && p.id === 'unit' ? 1 : 0, dir: p.face * side }); if (mv.shk) { q.shock = Math.min(3, q.shock + mv.shk); q.shockT = 420; } if (mv.slow) q.slow = mv.slow; if (mv.heal) { p.life = Math.min(p.f.life, p.life + mv.heal); p.red = Math.max(p.red, p.life); } q.st = 'jug'; q.t = 0; q.jug = 5; q.stun = 1; q.y = Math.max(q.y, 10); q.vx = mv.fling[0] * p.face; q.vy = mv.fling[1]; q.held = null; q.splat = 0; q.bounced = 0; if (mv.back) { q.x = clamp(p.x - p.face * 40, 30, STAGE - 30); } if (q.life <= 0) this.end(p.i, 'ko'); }
    if (p.t >= mv.len) this.setFree(p);
  };
  G.bodies = function () { // two bodies cannot share a spot
    var a = this.p[0], b = this.p[1]; if (a.st === 'held' || b.st === 'held' || a.st === 'thr' || b.st === 'thr' || a.st === 'down' || b.st === 'down' || a.st === 'jug' || b.st === 'jug') return; if (Math.abs(a.y - b.y) > 70) return; var need = (a.f.w + b.f.w) * 1.26, d = b.x - a.x, over = need - Math.abs(d); if (over <= 0) { this.far(a, b); return; } var s = d === 0 ? (a.i ? -1 : 1) : sign(d); a.x -= s * over / 2; b.x += s * over / 2;
    if (a.x < 30) { b.x += 30 - a.x; a.x = 30; } if (b.x < 30) { a.x += 30 - b.x; b.x = 30; } if (a.x > STAGE - 30) { b.x -= a.x - STAGE + 30; a.x = STAGE - 30; } if (b.x > STAGE - 30) { a.x -= b.x - STAGE + 30; b.x = STAGE - 30; } this.far(a, b);
  };
  G.far = function (a, b) { var over = Math.abs(a.x - b.x) - VIEW; if (over > 0) { var s = sign(a.x - b.x); a.x -= s * over / 2; b.x += s * over / 2; } }; // never further apart than the screen

  // ---- the computer: sees what a player sees, a few frames late, and presses the same buttons ----
  var BOOK = {
    unit: { supR: 700, lunge: ['3S', 220], far: [['5S', 5], ['5S!', 2], ['2S', 3], ['walk', 5], ['dash', 3]], mid: [['6S', 5], ['3S', 2], ['2M', 3], ['5H', 3], ['walk', 4], ['5S', 2], ['hop', 1], ['wait', 1]], near: [['5L', 5], ['2L', 5], ['1S', 4], ['6M', 3], ['T', 3], ['4S', 2], ['2M', 2], ['6H', 1]], anti: ['2H', '8S', '4M'], punish: ['5M', '5L', '2M'], range: [130, 330], follow: { '5L': ['5M', '2M'], '2L': ['2M', '5M'], '5M': ['5H'], '2M': ['5H'], '5H': ['3S', '6S', '4S'], '2H': ['jump'], '4M': ['4S'] }, safe: { '5H': ['6S', '5S', null], '2M': [null, '6S'], '5M': ['5H', '6S', null] }, sup: '5U', big: '2U' },
    scope: { shy: 1, supR: 700, oki: ['1S', '3S'], lunge: ['6S', 170], air: ['jS', 0.08, 140, 300], far: [['5S', 6], ['2S', 4], ['3S', 4], ['reload', 4], ['walk', 1], ['wait', 1]], mid: [['5S', 4], ['2S', 5], ['3S', 3], ['5M', 1], ['2M', 2], ['6S', 2], ['bdash', 6], ['walk', 1], ['hop', 1], ['6H', 2]], near: [['5L', 6], ['2L', 5], ['T', 3], ['6M', 3], ['bdash', 6], ['8S', 2], ['2M', 3], ['hopb', 3], ['4H', 1]], anti: ['4S', '4H', '4H'], punish: ['5M', '5L', '2M'], range: [100, 260], follow: { '5L': ['5M', '2M'], '2L': ['2M', '5M'], '5M': ['5H', '4H'], '2M': ['2H', '5H'], '5H': ['6S', '5S'], '4H': ['jump'], '6H': ['5S'] }, safe: { '5H': ['5S', '2S', '3S'], '2M': [null, '2S'], '5M': ['5H', '5S', null] }, sup: '5U', big: '2U' }
  }, DIR = { 5: [0, 0], 2: [0, 1], 6: [1, 0], 4: [-1, 0], 8: [0, -1], 3: [1, 1], 1: [-1, 1], 9: [1, -1], 7: [-1, -1] };
  Object.keys(Roster.all).forEach(function (id) { // most of a plan can be worked out from the moves themselves
    var B = Roster.all[id].ai, M = Roster.all[id].moves; if (!B || BOOK[id]) return; BOOK[id] = B; var up = M['2H'].jc ? '2H' : M['4H'] && M['4H'].jc ? '4H' : null, F = B.follow = { '5L': ['5M', '2M'], '2L': ['2M', '5M'], '5M': up === '4H' ? ['5H', '5H', '4H'] : ['5H', '5H', '2H'], '2M': M['2H'].low ? ['2H', '5H'] : ['5H'], '5H': B.sp, '6H': B.sp, '4M': B.sp, '4H': B.sp }; if (up) F[up] = ['jump']; if (up !== '2H') F['2H'] = M['2H'].thr ? [] : B.sp; else if (!M['2H'].jc) F['2H'] = B.sp;
    if (B.rek) Object.keys(B.rek).forEach(function (k) { F[k] = B.rek[k]; }); B.punish = B.punish || ['5M', '5L', '2M']; B.safe = { '5H': [B.sp[0], null], '2M': [null, B.sp[0]], '5M': ['5H', null, null] }; if (B.rek) Object.keys(B.rek).forEach(function (k) { B.safe[k] = B.rek[k]; });
  });
  function press(p, key) { var o = none(), d = key[0] === 'j' ? [0, 0] : key === 'T' ? [1, 0] : key === '4T' ? [-1, 0] : DIR[key[0]], b = key.slice(-1); o.x = d[0] * p.face; o.y = d[1]; o[b] = 1; return o; }
  function pick(g, l) { var s = 0, i, r; l.forEach(function (q) { s += q[1]; }); r = g.rnd() * s; for (i = 0; i < l.length; i++) if ((r -= l[i][1]) <= 0) return l[i][0]; return l[0][0]; }
  G.think = function (p, skill) {
    var a = p.ai, q = this.foe(p), B = BOOK[p.id], d = Math.abs(q.x - p.x), g = this, o = none(), late = Math.round(24 - skill * 15), back = -p.face, i; if (this.phase !== 'fight') return o; a.t++; var can = function (k) { var v = p.f.moves[k]; return !!v && f_ammo(p, k) <= (p.f.ammo ? p.ammo : 9) && !(v.fu && p.fuel < v.fu) && !(v.solo && g.out(p, v.solo)) && !(v.need && g.out(p, v.need)); };
    if (p.st === 'dash' && p.dir < 0) { if (p.t === 6) a.bc = q.st === 'atk' && !!q.m.mv.box && !q.m.mv.shots && g.rnd() < 0.25 + 0.6 * skill || !B.shy && d < 190 && g.rnd() < 0.3 * skill ? 1 : 0; if (a.bc && p.t >= 6) { o.y = 1; a.wait = 0; } return o; } // short backdash, ready to catch a miss
    // confirm: a move just touched, carry on
    if (p.st === 'atk') { var m = p.m; if (m.key === '5S' && m.mv.hold && a.big && m.held < 30) { o.S = 1; return o; } if (m.key === '5S' && m.mv.chain && m.f === m.mv.s + 6 && m.n < 3 && p.ammo > 1 && d > 130 && g.rnd() < 0.55) return press(p, '5S'); if (m.hit && m.since === 2 + (a.t % 2) && a.done !== m.uid) { a.done = m.uid; if (g.rnd() < 0.35 + skill * 0.65) { var hit = m.hit === 1; if (hit && m.mv.spc && p.meter >= 100 && g.rnd() < 0.3 * skill || hit && m.mv.btn === 'H' && p.meter >= 100 && g.rnd() < 0.55 * skill) { var bg = p.f.moves[B.big]; if (d < B.supR || bg.shots) return press(p, p.meter >= 200 && !bg.thr ? B.big : B.sup); } var L = hit ? B.follow[m.key] : B.safe[m.key] || (m.mv.btn === 'L' ? B.follow[m.key] : null), nx = L && L[Math.floor(g.rnd() * L.length)]; if (nx && nx !== 'jump' && !can(nx)) nx = null; if (B.runes && hit && m.mv.btn === 'H' && q.runes > 2) nx = '1S'; if (p.f.dashc && p.fuel >= 1 && m.mv.btn === 'H' && g.rnd() < 0.5 * skill) { o.dash = p.face; return o; } if (nx === 'jump') { o.y = -1; o.x = p.face; a.air = ['jM', 'jH']; return o; } if (nx) return press(p, nx); if (m.key === 'jM') return press(p, 'jH'); } } return a.hold && a.wait-- > 0 && m.mv.shots ? a.hold : o; }
    if (p.st === 'pre') { o.y = -1; o.x = p.jx || p.face; return o; }
    if (p.st === 'air') { if (a.air && a.air.length && p.t > 3) { if (q.st === 'jug' || d < 95 && p.vy < 1) { var k = a.air.shift(); return press(p, k); } } if (p.vy < -2 && d < 90 && !a.air) { a.air = []; return press(p, g.rnd() < 0.7 ? 'jH' : g.rnd() < 0.7 ? 'jM' : 'jL'); } if (B.air && p.airAct && can('jS') && d > B.air[2] && d < B.air[3] && p.vy < 2 && g.rnd() < B.air[1]) { o = press(p, 'jS'); if (p.f.float) o.y = -1; return o; } if (p.f.float && p.fly > 0 && d > 90 && p.vy < 1 && a.t % 200 < 110) { o.y = -1; o.x = d < 190 ? back : 0; } return o; }
    a.air = null; if (p.st === 'down') { if (p.reboot && p.t > 8 && p.life < p.f.life * 0.75 && a.t % 40 < 12) o.S = 1; return o; } if (p.st === 'held') { if (p.t > 4 && p.t < 10 && g.rnd() < 0.06 + 0.13 * skill) o.T = 1; return o; }
    // defence comes first
    var th = q.st === 'atk' && q.m, seen = th && q.m.f >= late || th && th.uid !== a.seen && false, shot = null; this.proj.forEach(function (z) { if (z.own !== p.i && (z.k === 'strike' || z.fuse || z.vx * (p.x - z.x) > 0) && Math.abs(z.x - p.x) < (z.fuse ? 95 : z.k === 'strike' ? 70 : 60 + Math.abs(z.vx) * 13)) shot = z; });
    if (th && a.uid !== th.uid) { a.uid = th.uid; a.gd = g.rnd() < 0.42 + skill * 0.5; a.guess = g.rnd() < 0.62; } if (shot && a.sh !== shot.uid) { a.sh = shot.uid; a.sd = g.rnd() < 0.5 + skill * 0.45; a.sj = g.rnd(); }
    if (th && q.m.mv.thr && !q.m.mv.air && p.st === 'free' && d < q.m.mv.thr + 40 && q.m.f < q.m.mv.s + 2 && q.m.mv.s > 6 && !a.gj) { a.gj = 1; if (g.rnd() < 0.18 + 0.46 * skill) { o.y = -1; o.x = back; return o; } } if (!th) a.gj = 0; if (B.near[0][0] !== '1S' && p.st === 'free' && BOOK[q.id].near.some(function (z) { return z[0] === '1S' && q.f.moves['1S'].thr; }) && d < 118 && d > 60 && a.t % 24 === 0 && g.rnd() < 0.1 + 0.16 * skill) { if (g.rnd() < 0.5 && p.x > 120 && p.x < STAGE - 120) o.dash = back; else { o.y = -1; o.x = back; } return o; } if (p.st === 'bstun' || th && a.gd && q.m.mv.box && q.m.f < q.m.mv.s + q.m.mv.a && d < q.m.mv.box[1] + 80 && (seen || p.st === 'bstun' || q.m.mv.s < late && a.guess)) { var lv = th ? q.m.mv.lvl : 'mid'; o.x = back; o.y = lv === 'high' ? (seen && g.rnd() < 0.9 ? 0 : a.guess ? 1 : 0) : lv === 'low' ? (seen || a.guess ? 1 : 0) : 1; if (p.st === 'bstun' && shot && shot.lvl !== 'low') o.y = 0; if (shot && shot.lvl === 'low') o.y = 1; a.wait = 3; return o; }
    if (shot && a.sd) { if (shot.fuse && !shot.g0 && p.st === 'free') { o.dash = p.x < shot.x ? -1 : 1; if ((p.x < 80 || p.x > STAGE - 80)) { o.dash = 0; o.x = back; } return o; } if (a.sj > 0.72 && Math.abs(shot.x - p.x) > 70 && Math.abs(shot.x - p.x) < 130 && shot.y < 95 && shot.k !== 'strike') { o.y = -1; o.x = p.face; return o; } o.x = back; o.y = shot.lvl === 'low' ? 1 : p.id === 'scope' && shot.y > 85 ? 1 : 0; if (B.swat && a.sj < 0.4 && Math.abs(shot.x - p.x) < 100 && p.st === 'free' && !shot.fuse) return press(p, B.swat); return o; }
    if (q.y > 24 && q.st !== 'jug' && d < 150 && q.vy < 3 && (q.x - p.x) * q.vx <= 0 && p.st === 'free') { if (a.aa !== q.airN) { a.aa = q.airN; a.ad = g.rnd() < 0.22 + skill * 0.55; } if (a.ad && d < 105 && q.y < 100) { var an = B.anti[Math.floor(g.rnd() * 3)]; if (!can(an)) an = B.anti[1]; if (!can(an)) an = '5L'; a.ad = 0; return press(p, an); } if (!a.ad && d < 100) { o.x = back; return o; } }
    if (p.st !== 'free') return o; if (B.parry && th && a.uid === th.uid && !a.par && q.m.mv.box && q.m.f < 6 && d < 120 && g.rnd() < 0.05 + 0.13 * skill) { a.par = th.uid; return press(p, B.parry); } if (!th) a.par = 0; if (B.shy && q.st === 'free' && d < 105 && a.fear !== (a.fear = Math.floor(a.t / 22)) && g.rnd() < (0.25 + 0.3 * skill) * B.shy && p.x > 120 && p.x < STAGE - 120) { if (g.rnd() < 0.6) o.dash = back; else { o.y = -1; o.x = back; } return o; }
    if (q.st === 'atk' && q.m.f >= q.m.mv.s + q.m.mv.a && !a.pun) { var rem = q.m.mv.s + q.m.mv.a + q.m.mv.r - q.m.f; a.pun = 1; if (rem > 10 && g.rnd() < 0.3 + skill * 0.65) { if (d < 88) return press(p, B.punish[Math.floor(g.rnd() * 3)]); if (p.meter >= 100 && rem > 16 && d < B.supR && g.rnd() < 0.4 * skill) return press(p, B.sup); if (B.lunge && d < B.lunge[1] && can(B.lunge[0])) return press(p, B.lunge[0]); } } if (q.st !== 'atk') a.pun = 0;
    if (q.st === 'down' || q.st === 'rise') { if (p.f.ammo && p.ammo < 5) return press(p, '1S'); if (p.f.fuel && p.f.moves['1S'].fill && p.fuel < 2) return press(p, '1S'); if (B.runes && q.runes > 2) return press(p, '1S'); if (B.oki && g.rnd() < 0.05) { var ok = B.oki[Math.floor(g.rnd() * B.oki.length)]; if (!p.f.moves[ok].reload && can(ok)) return press(p, ok); } o.x = d > B.range[0] - 40 ? p.face : 0; return o; }
    if (a.wait-- > 0 && a.hold) return a.hold; a.hold = null; if (g.rnd() < 0.55 - skill * 0.4) { a.wait = 5 + g.rnd() * 14; a.hold = none(); if (g.rnd() < 0.5) a.hold.x = g.rnd() < 0.5 ? back : p.face; return a.hold; }
    if (B.stop && p.meter >= 100 && p.meter < 200 && d < 150 && q.st === 'free' && g.rnd() < 0.05 * skill) return press(p, '5U'); if (this.halt && this.halt.i === q.i) { if (d > 86) { o.x = p.face; return o; } return press(p, ['5M', '2M', '5L'][Math.floor(g.rnd() * 3)]); } if (B.runes && q.runes > 1 && g.rnd() < 0.02 * q.runes) return press(p, '1S'); if (B.mark && q.shock > 2 && d < 118 && g.rnd() < 0.1) return press(p, '6H'); if (p.meter >= 200 && p.f.moves[B.big].thr && d < p.f.moves[B.big].thr - 16 && q.y <= 0 && q.st !== 'stun' && g.rnd() < 0.05 + 0.2 * skill) return press(p, '2U');
    var z = pick(g, d > B.range[1] ? B.far : d > B.range[0] ? B.mid : B.near); if (/^[1-9T]/.test(z) && z !== '5S!' && !can(z)) z = p.f.ammo ? d > 170 ? 'reload' : 'bdash' : d > B.range[1] ? 'wait' : 'walk'; if (z === '1S' && p.f.moves['1S'].fill && p.fuel > 1) z = 'wait'; if (B.runes && z === '1S' && !q.runes) z = '5S'; if (z === 'reload') { if (p.ammo > 4 || d < 190) z = d < 190 ? 'bdash' : 'wait'; else return press(p, '1S'); }
    if (z === 'walk') { a.hold = none(); a.hold.x = p.face; a.wait = 12 + g.rnd() * 20; return a.hold; } if (z === 'wait') { a.hold = none(); a.hold.x = g.rnd() < 0.5 ? back : 0; a.hold.y = g.rnd() < 0.4 ? 1 : 0; a.wait = 8 + g.rnd() * 16; return a.hold; } if (z === 'dash') { o.dash = p.face; return o; } if (z === 'bdash') { if (p.x < 110 || p.x > STAGE - 110) return press(p, g.rnd() < 0.4 ? '8S' : '5M'); o.dash = back; return o; } if (z === 'hopb') { o.y = -1; o.x = back; return o; } if (z === 'hop') { o.y = -1; o.x = p.face; return o; } if (z === '5S!') { a.big = 1; return press(p, '5S'); } a.big = 0;
    if (p.f.moves[z].thr) { if (d > p.f.moves[z].thr + 12) { a.hold = none(); a.hold.x = p.face; a.wait = 6; return a.hold; } } if (p.f.moves[z].box && !p.f.moves[z].vx && d > p.f.moves[z].box[1] + 14) { a.hold = none(); a.hold.x = p.face; a.wait = 5; return a.hold; } return press(p, z);
  };
  function f_ammo(p, k) { var m = p.f.moves[k]; return m && m.ammo || 0; }
  G.doll = function (p) { var o = none(); if (this.dummy === 'crouch') o.y = 1; if (this.dummy === 'jump' && p.st === 'free' && p.t > 20) o.y = -1; return o; };
  G.frame = function (mv) { // what the move list prints
    return { start: mv.s, hit: mv.up ? 'KNOCKDOWN' : mv.thr ? 'GRAB' : mv.oh !== undefined ? (mv.oh > 0 ? '+' : '') + mv.oh : '-', block: mv.thr ? 'NO BLOCK' : mv.ob !== undefined ? (mv.ob > 0 ? '+' : '') + mv.ob : '-' };
  };
  // ---------- a whole fight can be copied, put back and fingerprinted: online play is built on this ----------
  var FIXED = new Set(), SKIP = { px: 1, gp: 1, seen: 1, gb: 1, landT: 1 }; (function walk(o) { if (!o || typeof o !== 'object' || FIXED.has(o)) return; FIXED.add(o); Object.keys(o).forEach(function (k) { walk(o[k]); }); })(Roster.all);
  function dup(o, seen) { if (!o || typeof o !== 'object' || FIXED.has(o)) return o; var n = seen.get(o), i, k; if (n) return n; if (Array.isArray(o)) { n = []; seen.set(o, n); for (i = 0; i < o.length; i++) n.push(dup(o[i], seen)); return n; } n = Object.create(Object.getPrototypeOf(o)); seen.set(o, n); for (k in o) if (Object.prototype.hasOwnProperty.call(o, k) && !SKIP[k]) n[k] = dup(o[k], seen); return n; }
  function save(g) { return dup(g, new Map()); }
  function load(g, s) { // the same fight and fighter objects, with their old contents
    var seen = new Map(), pair = [[s, g], [s.p[0], g.p[0]], [s.p[1], g.p[1]]]; pair.forEach(function (q) { seen.set(q[0], q[1]); });
    pair.forEach(function (q) { var a = q[0], b = q[1]; Object.keys(b).forEach(function (k) { if (!(k in a) && !SKIP[k]) delete b[k]; }); Object.keys(a).forEach(function (k) { b[k] = dup(a[k], seen); }); }); return g;
  }
  var F8 = new Float64Array(1), U4 = new Uint32Array(F8.buffer);
  function sum(g) { // every number in the fight, so a drift cannot hide
    var h = 2166136261, met = new Set(), add = function (v) { F8[0] = v; h = Math.imul(h ^ U4[0], 16777619); h = Math.imul(h ^ U4[1] ^ h >>> 15, 16777619); };
    (function go(o) { if (typeof o === 'number') add(o || 0); else if (typeof o === 'boolean') add(o ? 1 : 0); else if (typeof o === 'string') add(o.length + o.charCodeAt(0)); else if (o && typeof o === 'object' && !FIXED.has(o) && !met.has(o)) { met.add(o); Object.keys(o).sort().forEach(function (k) { if (!SKIP[k] && k !== 'events' && k !== 'o' && k !== 'ai') go(o[k]); }); } })(g); return h >>> 0;
  }
  return { save: save, load: load, sum: sum, Game: Game, STAGE: STAGE, VIEW: VIEW, SHIFT: SHIFT, STREETS: STREETS, none: none, press: press };
})(typeof Roster !== 'undefined' ? Roster : (require('./roster2.js'), require('./roster3.js'), require('./roster.js')));
if (typeof module !== 'undefined') module.exports = Duel;
