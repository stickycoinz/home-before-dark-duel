/* Home Before Dark: The Duel - online play.
   Both computers run the same fight and only trade button presses. A press that arrives late rewinds the fight a few
   frames and replays it, so your own fighter always answers at once.
   Two ways to meet: on claude.ai, whoever has the page open (PageLink); anywhere else, a direct line found by a room code (CodeLink).
   Everything sent is the whole current state, so a lost or late message never matters: the next one says it all again. */
var Net = (function () {
  'use strict';
  var VER = 'd10', BTN = ['L', 'M', 'H', 'S', 'T', 'U'], REST = 5, AHEAD = 14, SPAN = 18;
  function pack(k) { var b = (k.x > 0 ? 2 : k.x < 0 ? 0 : 1) | (k.y > 0 ? 2 : k.y < 0 ? 0 : 1) << 2; BTN.forEach(function (n, i) { if (k[n]) b |= 16 << i; }); return b; }
  function unpack(v) { var k = { x: Math.min(2, v & 3) - 1, y: Math.min(2, v >> 2 & 3) - 1 }; BTN.forEach(function (n, i) { k[n] = v >> i + 4 & 1; }); return k; }
  function write(l) { return l.map(function (v) { return (v + 1296).toString(36).slice(-2); }).join(''); }
  function read(s) { var l = [], i, v; for (i = 0; i + 1 < s.length; i += 2) { v = parseInt(s.slice(i, i + 2), 36); l.push(v >= 0 && v < 1024 ? v : REST); } return l; }

  // ---------- the rewind: guess that a buddy keeps holding what they held, and fix it when the truth arrives ----------
  function Roll(g, me, delay) { this.g = g; this.me = me; this.D = delay; this.cur = 0; this.have = 0; this.acked = 0; this.mine = []; this.theirs = []; this.used = []; this.snaps = {}; this.dirty = 1e9; this.out = []; this.log = []; this.held = []; this.sums = {}; this.their = {}; this.top = -1; this.bad = 0; this.back = 0; this.deepest = 0; this.done = false; for (var i = 0; i < delay; i++) this.mine.push(REST); }
  Roll.prototype.stuck = function () { return this.cur - this.have >= AHEAD; };
  Roll.prototype.press = function (v) { this.mine[this.cur + this.D] = v; };
  Roll.prototype.one = function () {
    var f = this.cur, r = f < this.have ? this.theirs[f] : this.have ? this.theirs[this.have - 1] : REST, a = unpack(this.mine[f]), b = unpack(r), self = this, g = this.g;
    this.used[f] = r; g.events = []; this.snaps[f] = Duel.save(g); g.step(this.me ? [b, a] : [a, b]); var ev = g.events; g.events = []; this.cur++;
    ev.forEach(function (e) {
      if (e.k === 'ko' || e.k === 'over') { self.held.push({ f: f, e: e }); return; } // never show a knockout that might be taken back
      var s = [e.k, e.k === 'shift' ? '' : e.i, e.v, e.n, e.kind, e.id].join('|'); for (var j = 0; j < self.log.length; j++) { var q = self.log[j]; if (!q.m && q.s === s && Math.abs(q.f - f) <= SPAN) { q.m = 1; q.f = f; return; } }
      self.log.push({ f: f, s: s, m: 1 }); self.out.push(e);
    });
  };
  Roll.prototype.fix = function () {
    if (this.dirty >= this.cur) { this.dirty = 1e9; return; } var a = this.dirty, to = this.cur; this.dirty = 1e9; this.back++; this.deepest = Math.max(this.deepest, to - a);
    Duel.load(this.g, this.snaps[a]); this.cur = a; this.log.forEach(function (q) { if (q.f >= a) q.m = 0; }); this.held = this.held.filter(function (q) { return q.f < a; }); while (this.cur < to) this.one();
  };
  Roll.prototype.step = function () { this.fix(); this.one(); this.settle(); };
  Roll.prototype.settle = function () { // everything before `have` is now certain
    var self = this, sure = Math.min(this.have, this.cur); if (this.dirty < 1e9) return;
    this.held = this.held.filter(function (q) { if (q.f >= sure) return true; self.out.push(q.e); if (q.e.k === 'over') self.done = true; return false; });
    Object.keys(this.snaps).forEach(function (k) { if (+k >= sure) return; if (k % 60 === 0) { self.sums[k] = Duel.sum(self.snaps[k]); self.top = +k; self.check(k); } delete self.snaps[k]; });
    this.log = this.log.filter(function (q) { return q.f > self.cur - 60; });
  };
  Roll.prototype.check = function (k) { if (this.sums[k] !== undefined && this.their[k] !== undefined && this.sums[k] !== this.their[k]) this.bad++; };
  Roll.prototype.packet = function () { var a = this.acked; return [this.cur, this.have, a, write(this.mine.slice(a, a + 90)), this.top, this.top < 0 ? 0 : this.sums[this.top]]; };
  Roll.prototype.read = function (m) {
    if (!Array.isArray(m) || typeof m[3] !== 'string' || m[3].length > 180 || !(m[0] >= 0) || !(m[1] >= 0) || !(m[2] >= 0)) return; if (m[1] > this.acked && m[1] <= this.mine.length) this.acked = m[1] | 0; this.far = Math.max(this.far || 0, m[0] | 0);
    var start = m[2] | 0, list = read(m[3]); if (start <= this.have) for (var i = this.have - start; i < list.length; i++) { var f = this.have; this.theirs[f] = list[i]; if (f < this.cur && this.used[f] !== list[i]) this.dirty = Math.min(this.dirty, f); this.have++; }
    if (m[4] >= 0 && this.their[m[4]] === undefined) { this.their[m[4]] = m[5]; this.check(m[4]); }
  };

  // ---------- rooms: public message boards pass one sealed note each way, then the two devices talk directly ----------
  var ABC = 'BCDFGHJKLMNPQRSTVWXZ', SIZE = 5, ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], BOARDS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://test.mosquitto.org:8081/mqtt'], TE = new TextEncoder(), TD = new TextDecoder();
  function word(n) { var s = '', a = new Uint8Array(n), i; crypto.getRandomValues(a); for (i = 0; i < n; i++) s += ABC[a[i] % ABC.length]; return s; }
  function text(s) { var b = TE.encode(s); return [b.length >> 8, b.length & 255].concat(Array.from(b)); }
  function wrap(type, body) { var n = body.length, h = [type]; do { var d = n % 128; n = Math.floor(n / 128); h.push(n ? d | 128 : d); } while (n); var o = new Uint8Array(h.length + body.length); o.set(h); o.set(body, h.length); return o; }
  // the room code makes both the address and the key, so a board only ever sees noise on a random line
  function lock(code) { return crypto.subtle.importKey('raw', TE.encode(code), 'PBKDF2', false, ['deriveBits']).then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: TE.encode('home before dark duel room 3'), iterations: 150000 }, k, 512); }).then(function (b) { var u = new Uint8Array(b); return crypto.subtle.importKey('raw', u.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']).then(function (key) { return { key: key, line: 'hbdduel/' + Array.from(u.slice(32, 48)).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join('') }; }); }); }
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
    var self = this, n = 0; if (this.dead || this.open || this.asking) return; this.asking = 1; clearTimeout(this.plan); var go = function () { if (self.dead || self.open) return clearInterval(self.knock); if (++n > 30) { self.fail('COULD NOT REACH YOUR BUDDY'); return; } self.post({ t: 'rel', to: self.src }); }; clearInterval(this.knock); go(); this.knock = setInterval(go, 700);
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
  Room.prototype.take = function (d) { if (this.dead) return; this.seen = Date.now(); if (d.t === 'ping') { this.send({ t: 'pong', c: d.c }, 1); return; } if (d.t === 'pong') { var r = Date.now() - d.c; if (r >= 0 && r < 5000) this.rtt = this.rtt ? this.rtt * 0.8 + r * 0.2 : r; return; } if (d.t === 'bye') { this.fail('YOUR BUDDY LEFT'); return; } this.on.msg(d); };
  Room.prototype.relaySend = function (o, quick) { if (!quick) { this.box.push([++this.boxN, o]); this.flush(); return; } var t = Date.now(); if (t - (this.sent[o.t] || 0) < 38) return; this.sent[o.t] = t; var all = o.t === 'ping' || o.t === 'pong' || t - (this.sent.all || 0) > 170; if (all && o.t !== 'ping' && o.t !== 'pong') this.sent.all = t;
    this.post({ t: 'f', to: this.src, o: o }, all ? undefined : 0); }; // the first board carries everything; the others, which choke on more than ten a second, carry a slower copy in case it stalls
  function gathered(pc) { return new Promise(function (ok) { if (pc.iceGatheringState === 'complete') return ok(); var t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', function () { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); }); }
  Room.prototype.peer = function () {
    var self = this, pc; if (Room.noDirect === 2 || typeof RTCPeerConnection === 'undefined') return false; try { pc = this.pc = new RTCPeerConnection({ iceServers: ICE, iceTransportPolicy: Room.noDirect ? 'relay' : 'all' }); } catch (e) { return false; } var sure = this.sure = pc.createDataChannel('sure', { negotiated: true, id: 0 }), fast = this.fast = pc.createDataChannel('fast', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
    var up = function () { if (pc !== self.pc || self.dead || self.open || sure.readyState !== 'open' || fast.readyState !== 'open') return; self.open = true; self.seen = Date.now(); self.leaveBoards(); self.on.up(); };
    var got = function (m) { if (pc !== self.pc || self.dead || typeof m.data !== 'string' || m.data.length > 6000) return; var d; try { d = JSON.parse(m.data); } catch (e) { return; } if (!d || typeof d !== 'object') return; self.seen = Date.now(); if (d.t === 'ping') { self.send({ t: 'pong', c: d.c }, 1); return; } if (d.t === 'pong') { var r = Date.now() - d.c; if (r >= 0 && r < 5000) self.rtt = self.rtt ? self.rtt * 0.8 + r * 0.2 : r; return; } self.on.msg(d); };
    sure.onopen = fast.onopen = up; sure.onmessage = fast.onmessage = got; sure.onclose = function () { if (pc === self.pc && self.open) self.fail('YOUR BUDDY LEFT'); };
    pc.onconnectionstatechange = function () { if (pc !== self.pc) return; if (pc.connectionState === 'failed') { if (self.open) self.fail('THE CONNECTION WAS LOST'); else if (!self.host) self.detour(); } }; return true;
  };
  Room.prototype.send = function (o, quick) { if (this.relay) { if (quick && this.loss && Math.random() < this.loss) return; this.relaySend(o, quick); return; } var ch = quick ? this.fast : this.sure, s = JSON.stringify(o), put = function () { try { if (ch.readyState === 'open' && (!quick || ch.bufferedAmount < 60000)) ch.send(s); } catch (e) { } }; if (quick && this.loss && Math.random() < this.loss) return; if (this.lag) setTimeout(put, this.lag * (quick ? 0.8 + Math.random() * 0.4 : 1)); else put(); };


  // ---------- the two ways to meet. Both offer: send(state), poll() -> the buddy's newest state, close(), and call on.up / on.fail / on.wait ----------
  function CodeLink(on, code) {
    var self = this; this.on = on; this.up = 0; this.got = null; this.code = ''; var r = this.r = new Room({ code: function (c) { self.code = c; on.wait('code'); }, found: function () { on.wait('found'); }, up: function () { self.up = 1; self.me = r.host ? 0 : 1; on.up(); }, msg: function (d) { if (d.t === 'bye') r.fail('YOUR BUDDY LEFT'); else if (d.t === 's' && d.s && typeof d.s === 'object' && !(self.got && d.s.t < self.got.t)) self.got = d.s; }, fail: function (s) { on.fail(s); } });
    this.lag = function (ms, loss) { r.lag = ms; r.loss = loss; }; if (code) r.join(code); else r.make();
  }
  CodeLink.prototype.send = function (s) { this.r.send({ t: 's', s: s }, 1); };
  CodeLink.prototype.poll = function () { return this.got; };
  CodeLink.prototype.close = function () { var r = this.r; if (r.open) { r.send({ t: 'bye' }); r.dead = true; setTimeout(function () { r.close(); }, 300); } else r.close(); };

  var HERE = typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function', room = null; if (HERE) room = window.claude.use('room').catch(function () { return null; });
  function PageLink(on) { // everybody with the page open can see who pressed PLAY ONLINE. The first two to pick each other are matched
    var self = this; this.on = on; this.up = 0; this.got = null; this.key = word(8); this.want = null; this.s = null; this.dead = false; this.lost = 0; this.off0 = 0;
    room.then(function (r) { if (self.dead) return; if (!r) { self.fail('THIS PAGE CANNOT CONNECT YOU'); return; } self.r = r; self.off = r.onPeers(function () { self.look(); }, function (e) { self.fail(e && e.code === 'revoked' ? 'THIS PAGE WAS CLOSED TO YOU' : 'THIS PAGE CANNOT CONNECT YOU'); }); on.wait('open'); self.tell(); self.look(); });
  }
  PageLink.prototype.tell = function () { var self = this; if (!this.r || this.dead) return; this.r.presence({ duel: { k: this.key, w: this.want, s: this.s } }).catch(function (e) { if (e && /not_granted|revoked|capability/.test(e.code)) self.fail('THIS PAGE CANNOT CONNECT YOU'); }); };
  PageLink.prototype.look = function () {
    if (!this.r || this.dead) return; var self = this, all = this.r.peers(), my = null, t = Date.now(), others = [], him = null;
    if (!this.r.connected()) { this.off0 = this.off0 || t; if (this.up && t - this.off0 > 20000) this.fail('THE CONNECTION WAS LOST'); } else this.off0 = 0;
    all.forEach(function (p) { if (p.sameTab) { my = p.peer; return; } var d = p.presence && p.presence.duel; if (p.kind !== 'viewer' || !d || typeof d !== 'object' || typeof d.k !== 'string') return; others.push({ id: p.peer + ':' + d.k, peer: p.peer, w: d.w, s: d.s }); }); if (!my) return; my += ':' + this.key;
    others.forEach(function (o) { if (o.id === self.want) him = o; });
    if (this.up) { if (him && him.w === my) { this.lost = 0; if (him.s && typeof him.s === 'object') this.got = him.s; } else if (him) this.fail('YOUR BUDDY LEFT'); else { this.lost = this.lost || t; var back = all.some(function (p) { return p.peer === self.want.split(':')[0]; }); if (t - this.lost > (back ? 300 : 12000)) this.fail('YOUR BUDDY LEFT'); } return; }
    if (!him || him.w && him.w !== my) { him = null; others.sort(function (a, b) { return (b.w === my) - (a.w === my) || (a.id < b.id ? -1 : 1); }).some(function (o) { if (!o.w || o.w === my) { him = o; return true; } return false; }); var w = him ? him.id : null; if (w !== this.want) { this.want = w; this.tell(); } }
    if (him && him.w === my) { this.up = 1; this.me = my < him.id ? 0 : 1; this.on.up(); this.tell(); }
  };
  PageLink.prototype.send = function (s) { this.s = s; this.tell(); };
  PageLink.prototype.poll = function () { this.look(); return this.got; };
  PageLink.prototype.fail = function (s) { if (this.dead) return; this.close(); this.on.fail(s); };
  PageLink.prototype.close = function () { if (this.dead) return; this.dead = true; if (this.off) this.off(); if (this.r) this.r.presence({ duel: null }).catch(function () { }); };

  return { RoomKind: Room, VER: VER, SIZE: SIZE, ABC: ABC, AHEAD: AHEAD, REST: REST, HERE: !!HERE, pack: pack, unpack: unpack, write: write, read: read, Roll: Roll, CodeLink: CodeLink, PageLink: PageLink };
})();
if (typeof module !== 'undefined') module.exports = Net;
