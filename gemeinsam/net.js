/* Zu zweit spielen. Der Gastgeber rechnet die Partie, der Gast rechnet nur vor und wird laufend berichtigt.
   Alles läuft über „presence“ der Fähigkeit room: Jeder zeigt den anderen ein kleines Objekt (höchstens 4 KiB), das letzte gilt.
   Das darf jeder, der eingeladen ist, auch reine Betrachter. Verlorene Nachrichten schaden nicht, weil jede für sich allein stimmt:
   Gastgeber {r:'h', code, g: Partie, s: Ausschnitt des Spielstands}, der Reihe nach alle Objekte.
   Gast      {r:'g', code, rdy, hid, hb, c: [[Nummer, Befehl, ...], ...]}: alle Befehle, die noch nicht bestätigt sind. */

/* ---------- Befehle: gleich für beide Seiten, s ist die Seite, die befiehlt ---------- */
const fin = v => typeof v === 'number' && isFinite(v), own2 = (s, id) => { const e = byId.get(id); return e && e.s === s && live(e) ? e : null; };
function squad(s, u) {
  if (u === 'hero') return [heroOf(s)].filter(live); if (u === 'army') return armyOf(s).filter(live); if (u === 'all') return [...armyOf(s), heroOf(s)].filter(live);
  return Array.isArray(u) ? u.slice(0, 40).map(i => own2(s, i)).filter(e => e && !isS(e)) : [];
}
const CMD = {
  go: (s, u, x, y, calmly) => { if (fin(x) && fin(y)) order(squad(s, u), { t: calmly ? 'go' : 'move', x, y }); },
  atk: (s, u, id) => { const t = byId.get(id); if (live(t) && t.s !== s) order(squad(s, u), { t: 'atk', id }); },
  back: (s, u) => retreat(squad(s, u)),
  cast: (s, i) => ABIL[i] ? cast(heroOf(s), i) : '',
  plan: (s, k, x, y) => {
    const h = heroOf(s); if (!live(h) || (k !== 'tower' && k !== 'camp') || !fin(x) || !fin(y) || h.bq.length > 14) return 'Das geht gerade nicht';
    const q = snapSrc(k, x, y), why = canPlace(k, s, q.x, q.y); if (why) return why; h.o = null; h.bq.push({ k, ...q }); return '';
  },
  train: (s, id, k) => { const c = own2(s, id); return c && isC(c) && ['blade', 'archer', 'breaker', 'rider'].includes(k) ? train(c, k) : ''; },
  tower: (s, id, k) => { const c = own2(s, id); return c && c.k === 'tower' && (k === 'far' || k === 'bright') ? towerUp(c, k) : ''; },
  stage: (s, id) => { const c = own2(s, id); return c && isC(c) ? stageUp(c) : ''; },
  up: s => baseOf(s) ? upgrade(s) : '',
  tele: (s, a, b) => { a = own2(s, a); b = own2(s, b); return a && b && a !== b && isC(a) && isC(b) && b.prog >= 1 ? teleport(a, b) : ''; },
  perk: (s, k) => { const h = heroOf(s), i = h.offer ? h.offer.indexOf(k) : -1; if (i >= 0) choose(h, i); }
};

/* ---------- Spielstand packen und auspacken ---------- */
const KIND = ['hero', 'blade', 'archer', 'breaker', 'rider', 'titan', 'guard', 'base', 'camp', 'tower', 'wolf', 'dragon', 'kraken', 'worm', 'chest', 'hare'], WILDK = KIND.slice(10), ORD = ['', 'move', 'go', 'atk'], PK = Object.keys(PERKS), UPK = ['', 'far', 'bright', 'stage'], TRAIN = ['blade', 'archer', 'breaker', 'rider'];
const r0 = v => Math.round(v), r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
function pack(e) {
  const a = [e.id, KIND.indexOf(e.k), e.s, r0(e.x), r0(e.y), Math.max(1, r0(e.hp)), e.mx];
  if (isS(e)) { a.push(r2(e.prog), +!!e.on, e.src, r1(e.store), st(e), UPK.indexOf(e.up || ''), UPK.indexOf(e.upk || ''), r1(e.upt || 0), e.mute > G.t ? r1(e.mute) : 0); for (const q of e.q) a.push(TRAIN.indexOf(q.k), r1(q.t)); return a; }
  const o = e.o; a.push(e.rk || 0, e.tg || 0, o ? ORD.indexOf(o.t) : 0, o ? (o.t === 'atk' ? o.id : r0(o.x)) : 0, o && o.t !== 'atk' ? r0(o.y) : 0);
  if (e.k === 'hero') a.push([+!!e.dead, r1(e.rt || 0), r1(e.xp), e.lv, e.pend, e.offer ? e.offer.map(k => PK.indexOf(k)) : 0, PK.map(k => pk(e, k)), e.ab.map(r1), e.bq.flatMap(b => [+(b.k === 'camp'), r0(b.x), r0(b.y), b.src])]);
  else if (e.k === 'titan' || e.k === 'guard' || WILDK.includes(e.k)) a.push([r0(e.hx || 0), r0(e.hy || 0), r1(e.awake || 0), r1(e.till || 0)]);
  return a;
}
function unpack(a, quiet, busy) {    // eine Zeile übernehmen. busy: eigene Befehle sind noch unterwegs, deren Wirkung stehen lassen
  if (!Array.isArray(a)) return; const k = KIND[a[1]], s = a[2]; if (!k || ![0, 1, 2].includes(s) || !a.slice(0, 7).every(fin) || a[0] < 1) return;
  const n = i => fin(a[i]) ? a[i] : 0, struct = k === 'base' || k === 'camp' || k === 'tower'; let e = byId.get(a[0]), fresh = !e;
  if (e && e.k !== k) return;
  if (fresh) {
    e = { id: a[0], k, s, x: a[3], y: a[4], hp: a[5], mx: a[6], cd: 0, tg: 0, hit: -99 };
    if (struct) Object.assign(e, { prog: 0, on: false, src: -1, store: 0, q: [], comp: 0 }); else Object.assign(e, { o: null, scan: 0, f: s ? -1 : 1 }); if (k === 'hero') Object.assign(e, { bq: [], ab: [0, 0, 0, 0], pk: {}, lv: 1, xp: 0, pend: 0, offer: null });
    G.ents.push(e); G.ents.sort((p, q) => p.id - q.id); byId.set(e.id, e); if (struct) G.net = 0;
  }
  const mine = busy && s === G.me; e.mx = a[6]; e.hp = a[5]; e.s = s;
  if (struct) {
    const was = e.prog, S = st(e), U = e.up; e.x = a[3]; e.y = a[4]; e.src = n(9); e.prog = Math.max(was, clamp(n(7), 0, 1)); e.st = clamp(n(11), 0, 2) | 0; e.up = [null, 'far', 'bright'][n(12)] || null; e.mute = n(15);
    if (!mine) { e.on = !!a[8]; e.store = Math.max(0, n(10)); e.upk = UPK[n(13)] || null; if (k !== 'tower' ? e.upk !== 'stage' : e.upk === 'stage') e.upk = null; e.upt = n(14); e.q = []; for (let i = 16; i + 1 < a.length && e.q.length < 6; i += 2) if (TRAIN[a[i]]) e.q.push({ k: TRAIN[a[i]], t: n(i + 1) }); }
    if (fresh) { if (quiet) { if (e.prog >= 1 && G.rec) track(e); } else emit('site', { s, x: e.x, y: e.y }); }
    else if (was < 1 && e.prog >= 1) { G.net = 0; built(e); if (!quiet) emit('built', { e }); }
    else if (!quiet && (st(e) > S || (e.up && !U))) { G.net = 0; emit('built', { e }); }
    return;
  }
  const dx = a[3] - e.x, dy = a[4] - e.y, d = Math.hypot(dx, dy); if (d > 130 && !mine) { e.x = a[3]; e.y = a[4]; e.fx = e.fy = 0; } else if (d < 130) { e.fx = d > 2 ? dx : 0; e.fy = d > 2 ? dy : 0; }
  e.rk = clamp(n(7), 0, 2) | 0; if (!mine) { e.tg = n(8); const t = ORD[n(9)]; e.o = !t ? null : t === 'atk' ? { t, id: n(10) } : { t, x: clamp(n(10), 0, W), y: clamp(n(11), 0, H) }; }
  const X = Array.isArray(a[12]) ? a[12] : null, m = i => fin(X[i]) ? X[i] : 0;
  if (k === 'hero' && X) {
    const dead = !!X[0], lv = clamp(m(3), 1, MAXLVL) | 0; if (dead && !e.dead && !quiet) emit('die', { x: e.x, y: e.y, s, k }); if (!dead && e.dead) { e.x = a[3]; e.y = a[4]; if (!quiet) emit('tele', { x: e.x, y: e.y, s }); }
    e.dead = dead; if (dead) e.hp = 0; e.rt = m(1); e.xp = m(2); const up = lv > e.lv; e.lv = lv; if (up && !quiet) emit('level', { x: e.x, y: e.y, s });
    if (!mine) {
      e.pend = m(4); e.offer = Array.isArray(X[5]) && PK[X[5][0]] && PK[X[5][1]] ? [PK[X[5][0]], PK[X[5][1]]] : null; if (Array.isArray(X[6])) PK.forEach((q, i) => { e.pk[q] = clamp(+X[6][i] || 0, 0, PERKS[q].max); });
      if (Array.isArray(X[7])) e.ab = [0, 1, 2, 3].map(i => Math.max(0, +X[7][i] || 0)); e.bq = []; if (Array.isArray(X[8])) for (let i = 0; i + 3 < X[8].length && e.bq.length < 16; i += 4) if (X[8].slice(i, i + 4).every(fin)) e.bq.push({ k: X[8][i] ? 'camp' : 'tower', x: X[8][i + 1], y: X[8][i + 2], src: X[8][i + 3] });
    }
  } else if (X) { e.hx = m(0); e.hy = m(1); e.awake = m(2); e.till = m(3); }
  if (fresh && !quiet && s < 2) emit('born', { u: e });
}
function plainData(v, d = 0) {       // fremde Statistik: nur Zahlen und kurze Kennwörter durchlassen
  if (v === null || typeof v === 'boolean' || fin(v)) return v; if (d > 6) return null; const ok = /^[a-z0-9]{1,10}$/i;
  if (typeof v === 'string') return ok.test(v) ? v : ''; if (Array.isArray(v)) return v.map(q => plainData(q, d + 1));
  if (typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) if (ok.test(k)) o[k] = plainData(v[k], d + 1); return o; } return null;
}

/* ---------- Verbindung ---------- */
const NET = (() => {
  const LIMIT = 3850, ECHO = ['cast', 'tele', 'caught', 'tamed', 'leave', 'nobuild', 'star', 'prize', 'quake', 'roar', 'wormup'];   // Ereignisse, die der Gast nicht selbst erkennt
  let lobby = null, user = null, state = 'load', room = null, viaLobby = false, seat = null, code = '', phase = '', ui = {};   // seat: 'h' oder 'g', phase: '', 'wait', 'play', 'over'
  let set = null, foe = null, foeBy = null, foeP = {}, foeAt = 0, rtt = 0, off1 = null, names = {};
  // Gastgeber
  let ack = 0, stop = null, cd = 0, fid = 0, cycle = 0, sent = 0, evs = [], evn = 0, rec = null, reci = 0, hidden = false;
  // Gast
  let q = [], qn = 0, heard = 0, cov = 0, ready = false, hold = null, parts = [], beat = 0, evSeen = -1;
  const now = () => performance.now(), me = () => lobby ? lobby.peers().find(p => p.sameTab) : null, size = o => new TextEncoder().encode(JSON.stringify(o)).length;
  const quietly = p => Promise.resolve(p).catch(e => console.warn('Verbindung', e && e.code));
  const say = o => room && quietly(room.presence(o)), changed = () => ui.lobby && ui.lobby();
  const nameOf = by => (by && names[by]) || '';
  async function learn(by) { if (!user || !by || by in names) return; names[by] = ''; try { const p = await user.profiles([by]); names[by] = String(p[by] && p[by].name || '').slice(0, 40); changed(); } catch {} }

  async function start(u) {
    ui = u; const C = typeof LEITUNG === 'undefined' ? window.claude : LEITUNG; if (!C || !C.use) { state = 'none'; return changed(); }
    C.use('user').then(x => { user = x; for (const p of lobby ? lobby.peers() : []) learn(p.by); }).catch(() => {});
    try { lobby = await C.use('room'); } catch {} if (!lobby) { state = 'none'; return changed(); }
    lobby.onPeers(c => { for (const p of c.peers) learn(p.by); if (seat === 'h' && !viaLobby && phase && !here()) { const g = c.peers.find(p => p.presence.r === 'g' && p.presence.code === code); if (g) toLobby(); } if (viaLobby) onPeers(c); changed(); }, () => { state = 'none'; changed(); });
    lobby.onConnection(on => { state = on ? 'on' : state === 'load' ? 'load' : 'off'; changed(); }, () => {});
  }
  const games = () => !lobby ? [] : lobby.peers().filter(p => !p.sameTab && p.presence.open && typeof p.presence.open.code === 'string' && /^[A-Z]{4}$/.test(p.presence.open.code)).map(p => ({ code: p.presence.open.code, map: playable(p.presence.open.map) ? p.presence.open.map : 0, side: p.presence.open.side ? 1 : 0, run: !!p.presence.open.run, lob: !!p.presence.open.lob, name: nameOf(p.by), self: p.isMe }));
  const advert = on => lobby && quietly(lobby.presence({ open: on ? { code, map: set.map, side: 1 - set.side, run: +(phase === 'play'), lob: +viaLobby } : null }));
  function toLobby() { if (room && !viaLobby && room.leave) quietly(room.leave()); room = lobby; viaLobby = true; if (seat === 'h') { hello(); advert(true); } }
  async function enter(direct) {       // eigener Raum je Partie. Wo das nicht erlaubt ist, geht es über den gemeinsamen Raum
    viaLobby = false; room = null; const c = code; if (off1) off1(); off1 = null;
    if (!direct) try { const r = await lobby.join('tgn-' + c.toLowerCase()); if (c !== code || !seat) { quietly(r.leave()); return; } room = r; off1 = r.onPeers(onPeers, () => { if (room === r && seat) setTimeout(() => { if (room === r && seat) enter().then(hello); }, 900); }); } catch (e) { console.warn('Raum', e && e.code); }
    if (!room) { room = lobby; viaLobby = true; }
  }
  const hello = () => seat === 'h' ? say({ r: 'h', code, g: set }) : say({ r: 'g', code, rdy: +ready, hid: +document.hidden, c: q });
  const here = () => !!room && !!foe && room.peers().some(p => p.peer === foe);

  /* Gastgeber: Partie eröffnen. old: gespeicherte Partie fortsetzen */
  async function open(side, map, old) {
    code = old ? old.code : Array.from({ length: 4 }, () => 'ABCDEFGHKLMNPRSTUVWXYZ'[Math.random() * 22 | 0]).join('');
    seat = 'h'; phase = 'wait'; set = old ? old.set : { n: 1, map, side, seed: Math.random() * 3000 | 0 }; clear(); if (old) { ui.resume(old.g); phase = 'play'; } changed(); await enter(); if (seat !== 'h') return; hello(); advert(true); advert.on = true; changed();
  }
  function clear() { foe = foeBy = null; foeP = {}; ack = 0; stop = null; cd = 3; fid = 0; cycle = 0; evs = []; rec = null; reci = 0; q = []; qn = 0; heard = 0; cov = 0; ready = false; hold = ['sync']; parts = []; rtt = 0; evSeen = -1; }
  /* Gast: beitreten */
  async function join(c, lob) { code = c.toUpperCase(); seat = 'g'; phase = 'wait'; clear(); set = null; heard = now(); changed(); await enter(lob); if (seat === 'g') { hello(); onPeers({ peers: room.peers() }); } }
  function leave() {
    const r = room, v = viaLobby; if (off1) off1(); off1 = null; if (lobby) quietly(lobby.presence({ open: null, r: null, code: null, g: null, s: null, c: null, rdy: null, hid: null, hb: null, again: null, rtt: null })); if (r && !v) quietly(r.leave());
    seat = null; room = null; phase = ''; code = ''; set = null; foe = null; changed();
  }

  function onPeers(ch) {
    if (!seat || !room) return; const others = ch.peers.filter(p => !p.sameTab && p.presence.code === code);
    if (seat === 'h') {
      let g = others.find(p => p.peer === foe); if (!g) { g = others.find(p => p.presence.r === 'g'); if (g) { foe = g.peer; ack = 0; fid = 0; evs = []; } else { if (foe) { foeP = {}; changed(); } return; } }
      const P = g.presence; if (P !== foeP) { foeP = P; foeAt = now(); foeBy = g.by; learn(g.by); } if (fin(P.rtt)) rtt = clamp(P.rtt, 0, 9999);
      if (phase === 'wait') { phase = 'play'; advert(false); ui.begin(set, set.side, false); changed(); }
      if (phase === 'over') { changed(); if (P.again === set.n && wants) rematch(); }
      if (phase === 'play' && Array.isArray(P.c)) for (const c of P.c.slice(0, 30)) { if (!Array.isArray(c) || !fin(c[0]) || c[0] <= ack) continue; ack = c[0]; act(1 - set.side, c[1], c.slice(2)); }
      return;
    }
    const h = others.find(p => p.presence.r === 'h'); if (!h) { if (foe) foe = null; return; }
    const P = h.presence, fresh = P !== foeP; if (foe !== h.peer) evSeen = -1; foe = h.peer; foeBy = h.by; learn(h.by); if (!fresh) return; foeP = P; const g = P.g;
    if (g && fin(g.n) && playable(g.map) && fin(g.seed) && (!set || g.n !== set.n)) { set = { n: g.n, map: g.map, side: g.side ? 1 : 0, seed: g.seed }; q = []; cov = 0; ready = false; hold = ['sync']; parts = []; evSeen = -1; wants = false; phase = 'play'; ui.begin(set, 1 - set.side, true); say({ rdy: 0, c: q, again: null }); changed(); }
    const s = P.s; if (!s || typeof s !== 'object' || !set || !g || g.n !== set.n) return; const id = me(); if (id && s.to && s.to !== id.peer) { if (hold && hold[0] === 'sync' && now() - heard > 4000) { hold = ['full']; } return; }
    heard = now(); take(s);
  }
  function act(s, op, args) {          // Befehl einer Seite beim Gastgeber ausführen
    if (op === 'pause') { stop = args[0] ? s : null; return ''; } if (op === 'give') { giveUp(s); return ''; }
    if (!Object.hasOwn(CMD, op) || !G || G.over !== null) return ''; try { return CMD[op](s, ...args) || ''; } catch (e) { console.warn('Befehl', op, e); return ''; }
  }
  function giveUp(s) { if (!G || G.over !== null) return; G.why = 'give'; G.over = 1 - s; sample(); emit('over', { win: G.over }); }
  /* Befehl des Menschen an diesem Gerät. Der Gast führt ihn gleich selbst aus und meldet ihn dem Gastgeber */
  function run(op, ...args) {
    if (seat !== 'g') return seat === 'h' && (op === 'pause' || op === 'give') ? act(G.me, op, args) : CMD[op](G.me, ...args) || '';
    if (q.length > 24) return 'Die Verbindung hängt gerade. Warte einen Augenblick.';
    const meta = op === 'pause' || op === 'give', no = meta ? '' : CMD[op](G.me, ...args) || ''; if (!no) { q = [...q, [++qn, op, ...args]]; say({ c: q }); } return no;
  }

  /* Gastgeber: warum steht das Spiel gerade? */
  function why() { return !here() ? ['gone'] : foeP.hid || now() - foeAt > 6000 ? ['away', 1 - set.side] : hidden ? ['away', set.side] : stop !== null ? ['pause', stop] : !foeP.rdy ? ['sync'] : cd > 0 ? ['count', Math.ceil(cd)] : null; }
  function send() {
    const s = { t: r2(G.t), to: foe, ack, hb: foeP.hb || 0, h: hold, f: 0, u: 0 };
    if (phase === 'over') { s.o = [G.over, G.why === 'give' ? 1 : 0]; if (!rec) { rec = []; const j = JSON.stringify({ rec: G.rec, lost: G.lost, kills: G.kills, lvl: G.lvl }); for (let i = 0; i < j.length; i += 2300) rec.push(j.slice(i, i + 2300)); } s.p = [reci, rec.length, rec[reci]]; reci = (reci + 1) % rec.length; return say({ s, g: set }); }
    evs = evs.filter(e => e[1] > G.t - 3).slice(-12);
    Object.assign(s, { l: G.lvl, z: G.zones.map(z => [z.s, r0(z.x), r0(z.y), r0(z.r), r1(z.end)]), q: G.star ? [r0(G.star.x), r0(G.star.y), r1(G.star.born), r1(G.star.end)] : 0, b: G.boon ? G.boon.map(r1) : 0, n: G.zen ? [r1(G.zen.a), r1(G.zen.b)] : 0, e: evs, x: [] });
    let i = fid ? G.ents.findIndex(e => e.id >= fid) : 0; if (i < 0) { i = 0; fid = 0; } s.f = fid; let room0 = LIMIT - size({ r: 'h', code, g: set, s, open: 1 }) - 90;
    for (; i < G.ents.length; i++) { const e = G.ents[i]; if (isS(e) && e.hp <= 0) continue; const a = pack(e), n = JSON.stringify(a).length + 1; if (n > room0) break; room0 -= n; s.x.push(a); }
    fid = s.u = i < G.ents.length ? G.ents[i].id : 0; say({ s, g: set });
  }
  /* Gast: Ausschnitt übernehmen */
  function take(s) {
    if (fin(s.ack) && q.length) { const n = q.filter(c => c[0] > s.ack); if (n.length < q.length) { q = n; say({ c: q }); } }
    if (fin(s.hb) && s.hb && s.hb !== take.hb) { take.hb = s.hb; const v = now() - s.hb; if (v >= 0 && v < 20000) rtt = rtt ? rtt * .7 + v * .3 : v; }
    hold = Array.isArray(s.h) ? [String(s.h[0]), fin(s.h[1]) ? s.h[1] : 0] : null;
    if (Array.isArray(s.o)) {
      if (G.over === null) { G.why = s.o[1] ? 'give' : ''; const w = s.o[0] ? 1 : 0, b = baseOf(1 - w); if (b && !s.o[1]) b.hp = 0; phase = 'over'; G.over = w; sample(); emit('over', { win: w }); changed(); }
      if (Array.isArray(s.p) && parts !== null && fin(s.p[0]) && fin(s.p[1]) && s.p[1] < 60 && typeof s.p[2] === 'string') { parts[s.p[0]] = s.p[2]; if (parts.filter(x => x !== undefined).length === s.p[1]) { try { const d = plainData(JSON.parse(parts.join(''))); if (d.rec && d.rec.s.length) { G.rec = d.rec; G.lost = d.lost; G.kills = d.kills; G.lvl = d.lvl; } } catch (e) { console.warn('Statistik', e); } parts = null; } }
      return;
    }
    if (G.over !== null || !Array.isArray(s.x) || !fin(s.t)) return; const busy = q.length > 0, quiet = !ready;
    const dt = s.t - G.t; G.t = quiet || Math.abs(dt) > .6 ? s.t : G.t + dt * .15;
    if (Array.isArray(s.l) && !busy) G.lvl = [0, 1, 2].map(i => clamp(+s.l[i] || 0, 0, 3) | 0);
    if (Array.isArray(s.z) && !busy) G.zones = s.z.slice(0, 12).filter(z => Array.isArray(z) && z.every(fin)).map(z => ({ s: z[0] ? 1 : 0, x: z[1], y: z[2], r: clamp(z[3], 1, 600), end: z[4] }));
    G.star = Array.isArray(s.q) && s.q.every(fin) ? { x: s.q[0], y: s.q[1], born: s.q[2], end: s.q[3] } : null; G.zen = Array.isArray(s.n) && s.n.every(fin) ? { a: s.n[0], b: s.n[1] } : null;
    if (Array.isArray(s.b) && s.b.length === 2 && s.b.every(fin)) G.boon = [s.b[0], s.b[1]];
    const seen = new Set(); for (const a of s.x) { if (Array.isArray(a)) seen.add(a[0]); unpack(a, quiet, busy); }
    const lo = +s.f || 0, hi = +s.u || Infinity; for (const e of G.ents) if (e.id >= lo && e.id < hi && !seen.has(e.id)) { e.gone = true; if (isS(e)) { G.net = 0; const w = G.rec && G.rec.st.find(w => w.i === e.id); if (w) w.b = G.t; } if (!quiet) emit('die', { x: e.x, y: e.y, s: e.s, k: e.k }); }
    if (G.ents.some(e => e.gone)) { G.ents = G.ents.filter(e => !e.gone); index(); }
    if (Array.isArray(s.e)) for (const e of s.e) if (Array.isArray(e) && fin(e[0]) && e[0] > evSeen) { evSeen = e[0]; if (!quiet && ECHO.includes(e[2]) && e[3] && typeof e[3] === 'object') { const d = e[3], v = { s: d.s ? (d.s === 2 ? 2 : 1) : 0, x: +d.x || 0, y: +d.y || 0, r: clamp(+d.r || 0, 0, 900), i: clamp(d.i | 0, 0, e[2] === 'prize' ? 9 : 3), why: String(d.why || '').slice(0, 60) }; if (!((e[2] === 'cast' || e[2] === 'tele') && v.s === G.me)) emit(e[2], v); } }
    if (lo <= cov && !ready) { cov = Math.max(cov, hi); if (hi === Infinity) { ready = true; G.net = 0; network(0); ui.synced(); say({ rdy: 1 }); } }
  }
  /* vom Gastgeber mitgehört, damit der Gast es auch sieht und hört */
  function overhear(k, d) { if (seat !== 'h' || phase !== 'play') return; if (k === 'over') { phase = 'over'; hold = null; try { localStorage.removeItem(ui.key); } catch {} rec = null; reci = 0; changed(); return; } if (ECHO.includes(k)) evs.push([++evn, r1(G.t), k, { s: d.s, x: r0(d.x || 0), y: r0(d.y || 0), r: d.r ? r0(d.r) : undefined, i: d.i, why: d.why }]); }
  /* je Bild: liefert, warum das Spiel steht, oder null */
  function tick(dt) {
    if (!seat || phase === 'wait' || !phase) return null; const t = now();
    if (seat === 'h') {
      if (phase === 'play') { const w = why(); if (!w || w[0] === 'count') cd = Math.max(0, cd - dt); else cd = 3; hold = w; }
      if (t - sent > (hold && hold[0] !== 'count' ? 250 : phase === 'over' ? 200 : 125)) { sent = t; if (foe) send(); }
      if (phase === 'play' && t - cycle > 4000) { cycle = t; if (!here()) { if (!advert.on) { advert.on = true; advert(true); } } else if (advert.on) { advert.on = false; advert(false); } save(); }
      return phase === 'over' ? null : hold;
    }
    if (t - beat > 500) { beat = t; say({ hb: Math.round(t), rtt: Math.round(rtt) }); }
    if (phase === 'over') return null; if (hold && hold[0] === 'full') return hold; return t - heard > 3000 && ready ? ['away', set.side] : hold || (ready ? null : ['sync']);
  }
  function smooth(dt) { if (seat !== 'g') return; const k = Math.min(1, dt * 9); for (const e of G.ents) if (e.fx || e.fy) { const x = e.x + e.fx * k, y = e.y + e.fy * k; e.fx *= 1 - k; e.fy *= 1 - k; if (Math.abs(e.fx) + Math.abs(e.fy) < .5) e.fx = e.fy = 0; if (!blocked(x, y)) { e.x = x; e.y = y; } } }
  function save() { if (seat === 'h' && phase === 'play' && G && G.over === null) try { localStorage.setItem(ui.key, JSON.stringify({ code, set, g: G, at: Date.now() })); } catch {} }
  function saved() { try { const o = JSON.parse(localStorage.getItem(ui.key)); return o && o.g && o.g.ents && o.g.over === null && /^[A-Z]{4}$/.test(o.code) && Date.now() - o.at < 864e5 ? o : null; } catch { return null; } }
  let wants = false;
  function rematch() { wants = false; set = { ...set, n: set.n + 1, side: 1 - set.side, seed: Math.random() * 3000 | 0 }; const f = foe, p = foeP, a = ack; clear(); foe = f; foeP = { ...p, rdy: 0 }; foeAt = now(); ack = Math.max(a, ...(Array.isArray(p.c) ? p.c.map(c => +c[0] || 0) : [])); phase = 'play'; ui.begin(set, set.side, false); changed(); }
  function again() { wants = true; if (seat === 'g') say({ again: set.n }); else if (foeP.again === set.n) return rematch(); else say({ again: set.n }); changed(); }
  document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (!seat) return; if (seat === 'g') { heard = now(); say({ hid: +hidden }); } else { if (!hidden) foeAt = now(); if (phase === 'play' && foe) { tick(0); send(); } save(); } });
  setInterval(() => { if (!document.hidden || !seat || !phase || phase === 'wait') return; if (seat === 'h') { if (foe) { sent = 0; tick(0); } } else say({ hb: Math.round(now()) }); }, 1000);
  addEventListener('pagehide', save);
  return { start, open, join, leave, run, tick, smooth, games, overhear, again, saved, save, drop() { try { localStorage.removeItem(ui.key); } catch {} }, get state() { return state; }, get phase() { return phase; }, get seat() { return seat; }, get code() { return code; }, get set() { return set; }, get here() { return here(); }, get found() { return !!foe; }, get waited() { return now() - heard; }, get wants() { return wants; }, get theirs() { return !!set && foeP.again === set.n && here(); }, get foe() { return nameOf(foeBy) || 'Dein Gegner'; }, get rtt() { return rtt; }, get others() { return lobby ? lobby.peers().filter(p => !p.sameTab && p.kind !== 'agent').length : 0; }, get dbg() { return { ack, q, cov, ready, hold, foeP, viaLobby }; } };
})();
