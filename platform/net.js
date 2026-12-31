/* Home Before Dark: Ten Seconds - online versus.
   Both devices run the same fight and only trade button presses. A press that arrives late rewinds the fight a few
   frames and replays it, so your own fighter always answers at once. Rooms are matched by a five letter code. */
var Net = (function () {
  'use strict';
  var clamp = Sim.clamp, BITS = ['jump', 'drop', 'attack', 'heavy', 'special', 'dash', 'block', 'grab'], TAPS = 1 | 4 | 8 | 16 | 32 | 128, AIMED = 4 | 8 | 16 | 32 | 128, REST = pack(Sim.empty()), VER = 'p3';
  // one press state as a single whole number: 8 buttons, then the stick in fiftieths
  function pack(k) { var b = 0; BITS.forEach(function (n, i) { if (k[n]) b |= 1 << i; }); return b | (Math.round(clamp(k.x || 0, -1, 1) * 50) + 64) << 8 | (Math.round(clamp(k.aim || 0, -1, 1) * 50) + 64) << 15; }
  function unpack(v, b) { var k = { x: clamp((v >> 8 & 127) - 64, -50, 50) / 50, aim: clamp((v >> 15 & 127) - 64, -50, 50) / 50 }; BITS.forEach(function (n, i) { k[n] = !!(b >> i & 1); }); return k; }

  // stops are short, so the fight never wades; only a finish or a super may hold the stage
  function tight(h) { return h > 0.4 ? h * 0.6 : h * 0.42; }
  function ease(s) { return s >= 0.5 ? s * 0.6 : 0; }
  // how long each blow holds the action, and slows it after. Seconds.
  function weight(e) {
    var h = 0, s = 0, k = e.k;
    if (k === 'hit') {
      var p = Math.min(1, e.pow), u = clamp(e.hv - 1, 0, 1), key = e.key === 'ender' ? 'up' : e.key; h = e.multi ? 0.045 : clamp(0.075 + p * 0.3 + (e.imp > 1050 ? 0.06 : 0), 0.075, 0.3); if (!e.multi && (p > 0.35 || e.imp > 900)) s = 0.16;
      if (e.scene) { h = Math.max(h, 0.42); s = 0.75; } else if (key && !e.grab && !e.multi && !e.sup) { if (key !== 'rivet' && key !== 'wave' && key !== 'rune') { h = Math.max(h, clamp(0.17 + e.pow * 0.12, 0, 0.26)); s = 0.26; } else h = Math.max(h, 0.12); }
      else if (e.grab) { h = Math.max(h, 0.24); s = 0.42; } else if (e.hv) { h = Math.max(h, 0.23 + u * 0.1); s = 0.3 + u * 0.12; } else if (e.nm && !e.multi && !e.sup) h = Math.max(h, p > 0.23 ? 0.13 + p * 0.12 : 0.085);
      if (e.fin) { h = 0.46; s = 0.55; }
    } else if (k === 'ko') { h = e.buzz ? 0.28 : 0.16; if (e.buzz) s = 0.7; } else if (k === 'win') s = 1.1; else if (k === 'super') h = 0.5; else if (k === 'scene') h = 0.16; else if (k === 'shift') h = 0.13; else if (k === 'burn') h = 0.12; else if (k === 'grip') h = 0.1; else if (k === 'armor') h = 0.07; else if (k === 'quake') h = 0.05;
    else if (k === 'gripbeat') h = e.sup ? e.id === 'viktor' ? 0.1 : 0.022 : 0.035;
    return [Math.round(tight(h) * 60), Math.round(ease(s) * 60)];
  }
  // one sixtieth of a second of the whole fight, holds included. Same presses in, same fight out, on any device.
  function World(g) { this.g = g; this.fz = 0; this.slow = 0; this.acc = 0; this.last = [REST, REST]; this.kept = [{ b: 0, v: REST, n: 0 }, { b: 0, v: REST, n: 0 }]; }
  World.prototype.step = function (inp) {
    var g = this.g, w = this, out = [], ks = [], i; if (w.slow > 0) w.slow--;
    for (i = 0; i < 2; i++) { var v = inp[i], b = v & 255, q = w.kept[i], hot = b & ~(w.last[i] & 255) & TAPS; w.last[i] = v;
      if (w.fz > 0) { if (hot) { q.b |= hot; q.n = 3; if (hot & AIMED) q.v = v; else if (!(q.b & AIMED)) q.v = v; } } // a tap during a hold counts when time starts again
      else { var from = v; if (q.b) { if (q.n === 3) BITS.forEach(function (n, j) { if (q.b >> j & 1) g.players[i].prev[n] = false; }); b |= q.b; if (q.b & AIMED) from = q.v; if (--q.n <= 0) q.b = 0; } ks.push(unpack(from, b)); } }
    if (w.fz > 0) { w.fz--; return out; }
    w.acc += w.slow > 0 ? 0.6 : 2;
    while (w.acc >= 1) { w.acc--; g.tick(ks); if (!g.events.length) continue; var ev = g.events; g.events = []; ev.forEach(function (e) { var t = weight(e); w.fz = Math.max(w.fz, t[0]); w.slow = Math.max(w.slow, t[1]); out.push(e); }); if (w.fz > 0) w.acc = 0; }
    return out;
  };
  World.prototype.save = function () { var k = this.kept; return { g: Sim.copy(this.g), fz: this.fz, slow: this.slow, acc: this.acc, last: this.last.slice(), kept: k.map(function (q) { return { b: q.b, v: q.v, n: q.n }; }) }; };
  World.prototype.load = function (s) { Sim.restore(this.g, s.g); this.fz = s.fz; this.slow = s.slow; this.acc = s.acc; this.last = s.last.slice(); this.kept = s.kept.map(function (q) { return { b: q.b, v: q.v, n: q.n }; }); };

  // the rewind: guess that a friend keeps holding what they held, and fix it when the truth arrives
  var AHEAD = 13, SPAN = 16;
  function Roll(g, me, delay) { this.w = new World(g); this.me = me; this.D = delay; this.cur = 0; this.have = 0; this.acked = 0; this.mine = []; this.theirs = []; this.used = []; this.snaps = {}; this.dirty = 1e9; this.out = []; this.log = []; this.held = []; this.sums = {}; this.their = {}; this.bad = 0; this.back = 0; this.deepest = 0; this.done = false; for (var i = 0; i < delay; i++) this.mine.push(REST); }
  Roll.prototype.stuck = function () { return this.cur - this.have >= AHEAD; };
  Roll.prototype.press = function (v) { this.mine[this.cur + this.D] = v; };
  Roll.prototype.one = function () {
    var f = this.cur, r = f < this.have ? this.theirs[f] : this.have ? this.theirs[this.have - 1] : REST, inp = this.me ? [r, this.mine[f]] : [this.mine[f], r], self = this;
    this.used[f] = r; this.snaps[f] = this.w.save(); var ev = this.w.step(inp); this.cur++;
    ev.forEach(function (e) {
      if (e.k === 'ko' || e.k === 'win') { self.held.push({ f: f, e: e }); return; } // never show a knockout that might be taken back
      var s = [e.k, e.i, e.n, e.key, e.name, e.nm, e.kind].join('|'); for (var j = 0; j < self.log.length; j++) { var q = self.log[j]; if (!q.m && q.s === s && Math.abs(q.f - f) <= SPAN) { q.m = 1; q.f = f; return; } }
      self.log.push({ f: f, s: s, m: 1 }); self.out.push(e);
    });
  };
  Roll.prototype.fix = function () {
    if (this.dirty >= this.cur) { this.dirty = 1e9; return; } var a = this.dirty, to = this.cur; this.dirty = 1e9; this.back++; this.deepest = Math.max(this.deepest, to - a);
    this.w.load(this.snaps[a]); this.cur = a; this.log.forEach(function (q) { if (q.f >= a) q.m = 0; }); this.held = this.held.filter(function (q) { return q.f < a; }); while (this.cur < to) this.one();
  };
  Roll.prototype.step = function () { this.fix(); this.one(); this.settle(); };
  Roll.prototype.settle = function () { // everything before `have` is now certain
    var self = this, sure = Math.min(this.have, this.cur); if (this.dirty < 1e9) return;
    this.held = this.held.filter(function (q) { if (q.f >= sure) return true; self.out.push(q.e); if (q.e.k === 'win') self.done = true; return false; });
    Object.keys(this.snaps).forEach(function (k) { if (+k >= sure) return; if (k % 60 === 0) { self.sums[k] = Sim.sum(self.snaps[k].g); self.check(k); } delete self.snaps[k]; });
    this.log = this.log.filter(function (q) { return q.f > self.cur - 60; });
  };
  Roll.prototype.check = function (k) { if (this.sums[k] !== undefined && this.their[k] !== undefined && this.sums[k] !== this.their[k]) this.bad++; };
  Roll.prototype.recv = function (start, list) { // presses from the other device, some of them repeats
    if (start > this.have) return; for (var i = this.have - start; i < list.length; i++) { var v = list[i] & 0x3fffff, f = this.have; this.theirs[f] = v; if (f < this.cur && this.used[f] !== v) this.dirty = Math.min(this.dirty, f); this.have++; }
  };
  Roll.prototype.packet = function () { var a = this.acked, ks = Object.keys(this.sums), k = ks[ks.length - 1]; return [this.cur, this.have, a, this.mine.slice(a, a + 60), k === undefined ? -1 : +k, k === undefined ? 0 : this.sums[k]]; };
  Roll.prototype.read = function (m) { if (!Array.isArray(m) || !Array.isArray(m[3]) || m[3].length > 60 || !(m[2] >= 0)) return; if (m[1] > this.acked && m[1] <= this.mine.length) this.acked = m[1] | 0; this.recv(m[2] | 0, m[3]); this.far = m[0] | 0; if (m[4] >= 0 && this.their[m[4]] === undefined) { this.their[m[4]] = m[5]; this.check(m[4]); } };

  // ---------- rooms: public message boards pass one sealed note each way, then the two devices talk directly ----------
  var ABC = 'BCDFGHJKLMNPQRSTVWXZ', SIZE = 5, ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], BOARDS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'], TE = new TextEncoder(), TD = new TextDecoder();
  function word(n) { var s = '', a = new Uint8Array(n), i; crypto.getRandomValues(a); for (i = 0; i < n; i++) s += ABC[a[i] % ABC.length]; return s; }
  function text(s) { var b = TE.encode(s); return [b.length >> 8, b.length & 255].concat(Array.from(b)); }
  function wrap(type, body) { var n = body.length, h = [type]; do { var d = n % 128; n = Math.floor(n / 128); h.push(n ? d | 128 : d); } while (n); var o = new Uint8Array(h.length + body.length); o.set(h); o.set(body, h.length); return o; }
  // the room code makes both the address and the key, so a board only ever sees noise on a random line
  function lock(code) { return crypto.subtle.importKey('raw', TE.encode(code), 'PBKDF2', false, ['deriveBits']).then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: TE.encode('home before dark room 3'), iterations: 150000 }, k, 512); }).then(function (b) { var u = new Uint8Array(b); return crypto.subtle.importKey('raw', u.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']).then(function (key) { return { key: key, line: 'hbd10s/' + Array.from(u.slice(32, 48)).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('') }; }); }); }
  function Board(url, line, up, note, down) { // the few words of MQTT a room needs
    var self = this, buf = new Uint8Array(0), ws = this.ws = new WebSocket(url, 'mqtt'); this.ok = false; this.line = line; ws.binaryType = 'arraybuffer';
    ws.onopen = function () { ws.send(wrap(0x10, text('MQTT').concat([4, 2, 0, 30], text('hbd' + word(14).toLowerCase())))); };
    ws.onmessage = function (m) { if (typeof m.data === 'string') return; var a = new Uint8Array(m.data), j = new Uint8Array(buf.length + a.length); j.set(buf); j.set(a, buf.length); buf = j; if (buf.length > 60000) { ws.close(); return; }
      for (;;) { var n = 0, sh = 0, i = 1, c; do { if (i >= buf.length) return; c = buf[i++]; n += (c & 127) * Math.pow(2, sh); sh += 7; } while (c & 128 && sh < 28); if (buf.length < i + n) return; var t = buf[0] >> 4, b = buf.slice(i, i + n); buf = buf.slice(i + n);
        if (t === 2) { if (b[1]) { ws.close(); return; } ws.send(wrap(0x82, [0, 1].concat(text(line), [0]))); } else if (t === 9) { self.ok = b[2] !== 128; if (self.ok) up(); else ws.close(); } else if (t === 3) { var l = b[0] << 8 | b[1]; note(b.slice(2 + l)); } } };
    ws.onclose = function () { self.ok = false; clearInterval(self.beat); down(); }; this.beat = setInterval(function () { if (ws.readyState === 1) ws.send(new Uint8Array([0xc0, 0])); }, 20000);
  }
  Board.prototype.put = function (b) { if (this.ok && this.ws.readyState === 1) { var h = text(this.line), o = new Uint8Array(h.length + b.length); o.set(h); o.set(b, h.length); this.ws.send(wrap(0x30, o)); } };
  Board.prototype.shut = function () { this.ws.onclose = null; this.ok = false; clearInterval(this.beat); try { this.ws.close(); } catch (e) { } };

  function Room(on) { this.on = on; this.host = false; this.code = ''; this.id = word(10); this.open = false; this.dead = false; this.lag = 0; this.loss = 0; this.rtt = 0; this.seen = 0; this.boards = []; this.drops = []; this.ready = false; this.relay = false; this.via = {}; this.sent = {}; this.box = []; this.boxN = 0; this.heardN = 0; }
  Room.prototype.fail = function (s) { if (this.dead) return; this.close(); this.on.fail(s); };
  Room.prototype.leaveBoards = function () { clearInterval(this.knock); clearInterval(this.pump); clearTimeout(this.late); clearTimeout(this.plan); clearTimeout(this.giveUp); this.boards.forEach(function (b) { if (b) b.shut(); }); this.boards = []; };
  Room.prototype.close = function () { this.dead = true; this.open = false; this.leaveBoards(); var pc = this.pc; if (pc) { pc.onconnectionstatechange = null; setTimeout(function () { try { pc.close(); } catch (e) { } }, 250); } };
  Room.prototype.make = function () { this.host = true; this.code = word(SIZE); this.begin(); };
  Room.prototype.join = function (code) { this.code = code; this.begin(); };
  Room.prototype.begin = function () {
    var self = this; if (typeof WebSocket === 'undefined' || typeof crypto === 'undefined' || !crypto.subtle) { setTimeout(function () { self.fail('THIS BROWSER CANNOT PLAY ONLINE'); }, 0); return; }
    this.late = setTimeout(function () { if (!self.ready) self.fail('THE ROOM SERVICE IS NOT ANSWERING'); }, 15000); lock(this.code).then(function (k) { if (self.dead) return; self.k = k; BOARDS.forEach(function (u, i) { self.dial(i); }); }).catch(function () { self.fail('ONLINE PLAY IS BLOCKED ON THIS PAGE'); });
  };
  Room.prototype.dial = function (i) {
    var self = this; if (this.dead || this.open && !this.relay || !this.k) return; var old = this.boards[i]; if (old) old.shut();
    try { this.boards[i] = new Board(BOARDS[i], this.k.line, function () { var first = !self.ready; self.ready = true; if (self.host) { if (first) self.on.code(self.code); } else self.call(); }, function (b) { self.unseal(b, i); }, function () { if (self.dead || self.open && !self.relay ) return; var tries = self.drops[i] = (self.drops[i] || 0) + 1; setTimeout(function () { self.dial(i); }, Math.min(20000, 2000 + tries * 500)); }); } catch (e) { if (i === 0) this.fail('ONLINE PLAY IS BLOCKED ON THIS PAGE'); }
  };
  Room.prototype.wake = function () { var self = this; if (this.dead || this.open && !this.relay) return; this.boards.forEach(function (b, i) { if (b && b.ws.readyState > 1) self.dial(i); }); }; // back from sending the code in another app
  Room.prototype.post = function (o, one) { var self = this, iv = crypto.getRandomValues(new Uint8Array(12)); o.from = this.id; crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, this.k.key, TE.encode(JSON.stringify(o))).then(function (c) { var b = new Uint8Array(12 + c.byteLength); b.set(iv); b.set(new Uint8Array(c), 12); self.boards.forEach(function (q, i) { if (q && (one === undefined || one === i)) q.put(b); }); }); };
  Room.prototype.unseal = function (b, i) { var self = this; if (b.length < 30 || b.length > 20000) return; crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, this.k.key, b.slice(12)).then(function (p) { var d = JSON.parse(TD.decode(p)); if (d && d.from !== self.id && typeof d.from === 'string' && !self.dead) { if (d.t === 'ask' || d.t === 'yes') { if (!self.open && typeof d.sdp === 'string') self.hear(d); } else self.relayed(d, i); } }).catch(function () { }); };
  Room.prototype.hear = function (d) {
    var self = this;
    if (d.t === 'ask' && this.host) {
      if (this.src === d.from) { if (this.answer) this.post({ t: 'yes', to: d.from, sdp: this.answer }); return; } if (this.src && this.pc && this.pc.connectionState === 'connected') return;
      if (this.pc) { this.pc.onconnectionstatechange = null; this.pc.close(); } this.src = d.from; this.answer = null; this.on.found(); clearTimeout(this.giveUp); this.giveUp = setTimeout(function () { if (!self.open && !self.dead) { self.src = null; self.on.code(self.code); } }, 30000); if (d.sdp === 'none' || !this.peer()) { this.answer = 'none'; this.post({ t: 'yes', to: d.from, sdp: 'none' }); return; } var pc = this.pc;
      pc.setRemoteDescription({ type: 'offer', sdp: d.sdp }).then(function () { return pc.createAnswer(); }).then(function (a) { return pc.setLocalDescription(a); }).then(function () { return gathered(pc); }).then(function () { if (pc !== self.pc || self.dead) return; self.answer = pc.localDescription.sdp; self.post({ t: 'yes', to: d.from, sdp: self.answer }); }).catch(function () { self.answer = 'none'; self.post({ t: 'yes', to: d.from, sdp: 'none' }); });
    } else if (d.t === 'yes' && !this.host && d.to === this.id && !this.got) { this.got = 1; this.src = d.from; this.on.found(); if (d.sdp === 'none' || !this.pc) { this.detour(); return; } this.plan = setTimeout(function () { self.detour(); }, 6000); this.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }).catch(function () { self.detour(); }); }
  };
  Room.prototype.call = function () { // knock until the room answers: the other phone may be in its messages, sending the code
    var self = this, n = 0; if (this.called) return; this.called = 1; var knock = function (sdp) {
      var go = function () { if (self.dead || self.open || self.got) return clearInterval(self.knock); if (++n > 28) { self.fail('NO ROOM ANSWERED THAT CODE'); return; } self.post({ t: 'ask', sdp: sdp }); };
      go(); self.knock = setInterval(go, 1500);
    };
    if (!this.peer()) { knock('none'); return; } var pc = this.pc;
    pc.createOffer().then(function (o) { return pc.setLocalDescription(o); }).then(function () { return gathered(pc); }).then(function () { knock(pc.localDescription.sdp); }).catch(function () { knock('none'); });
  };
  // ---------- the detour: when two networks refuse a direct line, the sealed messages go through a board instead. Slower, but it gets there ----------
  Room.prototype.detour = function () { // the one who knocked asks for it until the host agrees
    var self = this, n = 0; if (this.dead || this.open || this.asking) return; this.asking = 1; clearTimeout(this.plan); var go = function () { if (self.dead || self.open) return clearInterval(self.knock); if (++n > 30) { self.fail('COULD NOT REACH YOUR FRIEND'); return; } self.post({ t: 'rel', to: self.src }); }; clearInterval(this.knock); go(); this.knock = setInterval(go, 700);
  };
  Room.prototype.takeDetour = function () {
    var self = this; if (this.open) return; this.relay = true; this.open = true; this.seen = Date.now(); clearInterval(this.knock); clearTimeout(this.plan); clearTimeout(this.giveUp); clearTimeout(this.late); var pc = this.pc; if (pc) { this.pc = null; pc.onconnectionstatechange = null; try { pc.close(); } catch (e) { } }
    this.pump = setInterval(function () { self.flush(); }, 250); this.on.up();
  };
  Room.prototype.flush = function () { if (this.box.length || this.owe) { this.owe = 0; this.post({ t: 'm', to: this.src, a: this.heardN, q: this.box.slice(0, 12) }); } };
  Room.prototype.relayed = function (d, i) {
    if (d.to !== this.id) return; if (this.src !== d.from) return;
    if (d.t === 'rel' && this.host) { if (this.open && !this.relay) return; this.post({ t: 'rok', to: d.from }); this.takeDetour(); return; }
    if (d.t === 'rok' && !this.host && !this.open) { this.takeDetour(); return; } if (!this.relay) return; this.via[i] = (this.via[i] || 0) + 1;
    if (d.t === 'f' && d.o && typeof d.o === 'object') { this.take(d.o); return; }
    if (d.t === 'm') { this.box = this.box.filter(function (q) { return q[0] > d.a; }); if (Array.isArray(d.q)) d.q.forEach(function (q) { if (!Array.isArray(q)) return; this.owe = 1; if (q[0] === this.heardN + 1 && q[1] && typeof q[1] === 'object') { this.heardN++; this.take(q[1]); } }, this); }
  };
  Room.prototype.take = function (d) { if (this.dead) return; this.seen = Date.now(); if (d.t === 'ping') { this.send({ t: 'pong', c: d.c }, 1); return; } if (d.t === 'pong') { var r = Date.now() - d.c; if (r >= 0 && r < 5000) this.rtt = this.rtt ? this.rtt * 0.8 + r * 0.2 : r; return; } if (d.t === 'bye') { this.fail('YOUR FRIEND LEFT'); return; } this.on.msg(d); };
  Room.prototype.relaySend = function (o, quick) { if (!quick) { this.box.push([++this.boxN, o]); this.flush(); return; } var t = Date.now(); if (t - (this.sent[o.t] || 0) < 38) return; this.sent[o.t] = t; var all = o.t === 'ping' || o.t === 'pong' || t - (this.sent.all || 0) > 170; if (all && o.t !== 'ping' && o.t !== 'pong') this.sent.all = t;
    this.post({ t: 'f', to: this.src, o: o }, all ? undefined : 0); }; // the first board carries everything; the others, which choke on more than ten a second, carry a slower copy in case it stalls
  function gathered(pc) { return new Promise(function (ok) { if (pc.iceGatheringState === 'complete') return ok(); var t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); }); }
  Room.prototype.peer = function () {
    var self = this, pc; if (Room.noDirect === 2 || typeof RTCPeerConnection === 'undefined') return false; try { pc = this.pc = new RTCPeerConnection({ iceServers: ICE, iceTransportPolicy: Room.noDirect ? 'relay' : 'all' }); } catch (e) { return false; } var sure = this.sure = pc.createDataChannel('sure', { negotiated: true, id: 0 }), fast = this.fast = pc.createDataChannel('fast', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
    var up = function () { if (pc !== self.pc || self.dead || self.open || sure.readyState !== 'open' || fast.readyState !== 'open') return; self.open = true; self.seen = Date.now(); self.leaveBoards(); self.on.up(); };
    var got = function (m) { if (pc !== self.pc || self.dead || typeof m.data !== 'string' || m.data.length > 6000) return; var d; try { d = JSON.parse(m.data); } catch (e) { return; } if (!d || typeof d !== 'object') return; self.seen = Date.now(); if (d.t === 'ping') { self.send({ t: 'pong', c: d.c }, 1); return; } if (d.t === 'pong') { var r = Date.now() - d.c; if (r >= 0 && r < 5000) self.rtt = self.rtt ? self.rtt * 0.8 + r * 0.2 : r; return; } self.on.msg(d); };
    sure.onopen = fast.onopen = up; sure.onmessage = fast.onmessage = got; sure.onclose = function () { if (pc === self.pc && self.open) self.fail('YOUR FRIEND LEFT'); };
    pc.onconnectionstatechange = function () { if (pc !== self.pc) return; if (pc.connectionState === 'failed') { if (self.open) self.fail('THE CONNECTION WAS LOST'); else if (!self.host) self.detour(); } }; return true;
  };
  Room.prototype.send = function (o, quick) { if (this.relay) { if (quick && this.loss && Math.random() < this.loss) return; this.relaySend(o, quick); return; } var ch = quick ? this.fast : this.sure, s = JSON.stringify(o), put = function () { try { if (ch.readyState === 'open' && (!quick || ch.bufferedAmount < 60000)) ch.send(s); } catch (e) { } }; if (quick && this.loss && Math.random() < this.loss) return; if (this.lag) setTimeout(put, this.lag * (quick ? 0.8 + Math.random() * 0.4 : 1)); else put(); };

  return { RoomKind: Room, VER: VER, tight: tight, ease: ease, SIZE: SIZE, ABC: ABC, AHEAD: AHEAD, pack: pack, unpack: unpack, World: World, Roll: Roll, Room: Room };
})();
if (typeof module !== 'undefined') module.exports = Net;
