/* Zu zweit oder zu viert spielen. Der Gastgeber rechnet die Partie, die Gäste rechnen nur vor und werden laufend berichtigt.
   Alles läuft über „presence“: Jeder zeigt den anderen ein kleines Objekt, das letzte gilt (verbindung.js).
   Verlorene Nachrichten schaden nicht, weil jede für sich allein stimmt:
   Gastgeber {r:'h', code, g: Partie, l: Plätze, s: Ausschnitt des Spielstands}, der Reihe nach alle Objekte. s.a: je Gast [bestätigter Befehl, Zeitmarke]
   Gast      {r:'g', code, u, rdy, hid, hb, want, c: [[Nummer, Befehl, ...], ...]}: alle Befehle, die noch nicht bestätigt sind. */

/* ---------- Befehle: gleich für beide Seiten, p ist der Spieler, der befiehlt ---------- */
const fin = v => typeof v === 'number' && isFinite(v), own2 = (p, id) => { const e = byId.get(id); return e && isOf(e, p) && live(e) ? e : null; };
function squad(p, u) {
  if (u === 'hero') return [heroOf(p)].filter(live); if (u === 'army') return armyOf(p).filter(live); if (u === 'all') return [...armyOf(p), heroOf(p)].filter(live);
  return Array.isArray(u) ? u.slice(0, 40).map(i => own2(p, i)).filter(e => e && !isS(e)) : [];
}
const CMD = {
  go: (p, u, x, y, calmly) => { if (fin(x) && fin(y)) order(squad(p, u), { t: calmly ? 'go' : 'move', x, y }); },
  atk: (p, u, id) => { const t = byId.get(id); if (live(t) && t.s !== (p & 1)) order(squad(p, u), { t: 'atk', id }); },
  back: (p, u) => retreat(squad(p, u)),
  cast: (p, i) => ABIL[i] ? cast(heroOf(p), i) : '',
  plan: (p, k, x, y) => {
    const h = heroOf(p); if (!live(h) || (k !== 'tower' && k !== 'camp') || !fin(x) || !fin(y) || h.bq.length > 14) return 'Das geht gerade nicht';
    const q = snapSrc(k, x, y), why = canPlace(k, p & 1, q.x, q.y); if (why) return why; h.o = null; h.bq.push({ k, ...q }); return '';
  },
  train: (p, id, k) => { const c = own2(p, id); return c && isC(c) && ['blade', 'archer', 'breaker', 'rider'].includes(k) ? train(c, k) : ''; },
  tower: (p, id, k) => { const c = own2(p, id); return c && c.k === 'tower' && (k === 'far' || k === 'bright') ? towerUp(c, k) : ''; },
  stage: (p, id) => { const c = own2(p, id); return c && isC(c) ? stageUp(c) : ''; },
  up: p => upgrade(p),
  tele: (p, a, b) => { a = own2(p, a); b = byId.get(b); return a && live(b) && b.s === a.s && a !== b && isC(a) && isC(b) && b.prog >= 1 ? teleport(a, b) : ''; },
  perk: (p, k) => { const h = heroOf(p), i = h.offer ? h.offer.indexOf(k) : -1; if (i >= 0) choose(h, i); }
};

/* ---------- Spielstand packen und auspacken ---------- */
const KIND = ['hero', 'blade', 'archer', 'breaker', 'rider', 'titan', 'guard', 'base', 'camp', 'tower', 'wolf', 'dragon', 'kraken', 'worm', 'chest', 'hare'], WILDK = KIND.slice(10), ORD = ['', 'move', 'go', 'atk'], PK = Object.keys(PERKS), UPK = ['', 'far', 'bright', 'stage'], TRAIN = ['blade', 'archer', 'breaker', 'rider'];
const r0 = v => Math.round(v), r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
function pack(e) {
  const a = [e.id, KIND.indexOf(e.k), lvlAt(e.s, e.b), r0(e.x), r0(e.y), Math.max(1, r0(e.hp)), e.mx];
  if (isS(e)) { a.push(r2(e.prog), +!!e.on, e.src, r1(e.store), st(e), UPK.indexOf(e.up || ''), UPK.indexOf(e.upk || ''), r1(e.upt || 0), e.mute > G.t ? r1(e.mute) : 0); for (const q of e.q) a.push(TRAIN.indexOf(q.k), r1(q.t)); return a; }
  const o = e.o; a.push(e.rk || 0, e.tg || 0, o ? ORD.indexOf(o.t) : 0, o ? (o.t === 'atk' ? o.id : r0(o.x)) : 0, o && o.t !== 'atk' ? r0(o.y) : 0);
  if (e.k === 'hero') a.push([+!!e.dead, r1(e.rt || 0), r1(e.xp), e.lv, e.pend, e.offer ? e.offer.map(k => PK.indexOf(k)) : 0, PK.map(k => pk(e, k)), e.ab.map(r1), e.bq.flatMap(b => [+(b.k === 'camp'), r0(b.x), r0(b.y), b.src])]);
  else if (e.k === 'titan' || e.k === 'guard' || WILDK.includes(e.k)) a.push([r0(e.hx || 0), r0(e.hy || 0), r1(e.awake || 0), r1(e.till || 0)]);
  return a;
}
function unpack(a, quiet, busy) {    // eine Zeile übernehmen. busy: eigene Befehle sind noch unterwegs, deren Wirkung stehen lassen
  if (!Array.isArray(a)) return; const k = KIND[a[1]], second = a[2] > 2, s = second ? a[2] - 3 : a[2]; if (!k || ![0, 1, 2].includes(s) || !a.slice(0, 7).every(fin) || a[0] < 1) return;
  const n = i => fin(a[i]) ? a[i] : 0, struct = k === 'base' || k === 'camp' || k === 'tower'; let e = byId.get(a[0]), fresh = !e;
  if (e && e.k !== k) return; const own = busy && s === (G.pl & 1) && second === G.pl > 1;
  if (fresh) {
    e = { id: a[0], k, s, x: a[3], y: a[4], hp: a[5], mx: a[6], cd: 0, tg: 0, hit: -99 };
    if (struct) Object.assign(e, { prog: 0, on: false, src: -1, store: 0, q: [], comp: 0 }); else Object.assign(e, { o: null, scan: 0, f: s ? -1 : 1 }); if (k === 'hero') Object.assign(e, { bq: [], ab: [0, 0, 0, 0], pk: {}, lv: 1, xp: 0, pend: 0, offer: null });
    G.ents.push(e); G.ents.sort((p, q) => p.id - q.id); byId.set(e.id, e); if (struct) G.net = 0;
  }
  const mine = own; if (second) e.b = 1; else delete e.b; e.mx = a[6]; e.hp = a[5]; e.s = s;
  if (struct) {
    const was = e.prog, S = st(e), U = e.up; e.x = a[3]; e.y = a[4]; e.src = n(9); e.prog = Math.max(was, clamp(n(7), 0, 1)); e.st = clamp(n(11), 0, 2) | 0; e.up = [null, 'far', 'bright'][n(12)] || null; e.mute = n(15);
    if (!mine) { e.on = !!a[8]; e.store = Math.max(0, n(10)); e.upk = UPK[n(13)] || null; if (k !== 'tower' ? e.upk !== 'stage' : e.upk === 'stage') e.upk = null; e.upt = n(14); e.q = []; for (let i = 16; i + 1 < a.length && e.q.length < 6; i += 2) if (TRAIN[a[i]]) e.q.push({ k: TRAIN[a[i]], t: n(i + 1) }); }
    if (fresh) { if (quiet) { if (e.prog >= 1 && G.rec) track(e); } else emit('site', { s, p: plr(e), x: e.x, y: e.y }); }
    else if (was < 1 && e.prog >= 1) { G.net = 0; built(e); if (!quiet) emit('built', { e }); }
    else if (!quiet && (st(e) > S || (e.up && !U))) { G.net = 0; emit('built', { e }); }
    return;
  }
  const dx = a[3] - e.x, dy = a[4] - e.y, d = Math.hypot(dx, dy); if (d > 130 && !mine) { e.x = a[3]; e.y = a[4]; e.fx = e.fy = 0; } else if (d < 130) { e.fx = d > 2 ? dx : 0; e.fy = d > 2 ? dy : 0; }
  e.rk = clamp(n(7), 0, 2) | 0; if (!mine) { e.tg = n(8); const t = ORD[n(9)]; e.o = !t ? null : t === 'atk' ? { t, id: n(10) } : { t, x: clamp(n(10), 0, W), y: clamp(n(11), 0, H) }; }
  const X = Array.isArray(a[12]) ? a[12] : null, m = i => fin(X[i]) ? X[i] : 0;
  if (k === 'hero' && X) {
    const dead = !!X[0], lv = clamp(m(3), 1, MAXLVL) | 0; if (dead && !e.dead && !quiet) emit('die', { x: e.x, y: e.y, s, k }); if (!dead && e.dead) { e.x = a[3]; e.y = a[4]; if (!quiet) emit('tele', { x: e.x, y: e.y, s, p: plr(e) }); }
    e.dead = dead; if (dead) e.hp = 0; e.rt = m(1); e.xp = m(2); const up = lv > e.lv; e.lv = lv; if (up && !quiet) emit('level', { x: e.x, y: e.y, s, p: plr(e) });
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
/* Plätze: Spieler 0 bis 1, im Teamspiel 0 bis 3 (gerade Tag, ungerade Nacht). seats führt nur der Gastgeber:
   null frei, {me} er selbst, {bot} führt der Computer, sonst ein Gast. An alle geht davon plan: 0, Stärke + 1 oder [Kennung, Name]. */
const NET = (() => {
  const ECHO = ['cast', 'tele', 'caught', 'tamed', 'leave', 'nobuild', 'star', 'fell', 'prize', 'quake', 'roar', 'wormup'];   // Ereignisse, die ein Gast nicht selbst erkennt
  let lobby = null, user = null, state = 'load', room = null, seat = null, code = '', phase = '', ui = {};   // seat: 'h' oder 'g', phase: '', 'wait', 'play', 'over'
  let set = null, plan = [], mine = -1, rtt = 0, off1 = null, names = {}, wants = false;                      // mine: eigener Spieler
  // Gastgeber
  let seats = [], left = new Set(), stop = null, cd = 0, fid = 0, cycle = 0, sent = 0, evs = [], evn = 0, rec = null, reci = 0, hidden = false;
  // Gast
  let host = null, hostP = {}, begun = '', q = [], qn = 0, wn = 0, heard = 0, cov = 0, ready = false, hold = null, parts = [], beat = 0, evSeen = -1;
  const now = () => performance.now(), me = () => { const p = lobby && lobby.peers().find(p => p.sameTab); return p ? p.peer : ''; }, size = o => new TextEncoder().encode(JSON.stringify(o)).length;
  const quietly = p => Promise.resolve(p).catch(e => console.warn('Verbindung', e && e.code));
  const say = o => room && quietly(room.presence(o)), changed = () => ui.lobby && ui.lobby();
  const nameOf = by => (by && names[by]) || '', myName = () => typeof LEITUNG === 'undefined' ? '' : LEITUNG.name;
  async function learn(by) { if (!user || !by) return; try { const p = await user.profiles([by]), n = String(p[by] && p[by].name || '').slice(0, 24); if (n !== names[by]) { names[by] = n; if (seat === 'h') publish(); changed(); } } catch {} }
  let uid = ''; try { uid = sessionStorage.getItem('tgn-u') || ''; if (!uid) sessionStorage.setItem('tgn-u', uid = Math.random().toString(36).slice(2, 10)); } catch {}   // erkennt einen Gast nach dem Neuladen wieder

  async function start(u) {
    ui = u; const C = typeof LEITUNG === 'undefined' ? window.claude : LEITUNG; if (!C || !C.use) { state = 'none'; return changed(); }
    try { user = await C.use('user'); lobby = await C.use('room'); } catch {} if (!lobby) { state = 'none'; return changed(); }
    lobby.onConnection(on => { state = on ? 'on' : state === 'load' ? 'load' : 'off'; changed(); }, () => {});
  }
  async function enter() {             // eigener Raum je Partie
    room = null; const c = code; if (off1) off1(); off1 = null;
    const r = await lobby.join('tgn-' + c.toLowerCase()); if (c !== code || !seat) { quietly(r.leave()); return; } room = r; off1 = r.onPeers(onPeers);
  }
  const human = s => !!s && !s.me && s.bot === undefined, guests = () => seats.filter(human);
  const present = s => !!room && !!s.peer && room.peers().some(p => p.peer === s.peer), everyone = () => guests().every(present);
  const okMap = i => playable(i) && !(set && set.team && !MAPS[i].starts);
  const bots = () => { if (!G || !G.duel) return; const o = {}; plan.forEach((s, p) => { if (fin(s) && s > 0) o[p] = clamp(s - 1, 0, 2) | 0; }); G.bots = o; };

  /* ---------- Gastgeber ---------- */
  function publish(more) { plan = seats.map(s => !s ? 0 : s.bot !== undefined ? s.bot + 1 : [s.me ? me() : s.peer || '', s.me ? myName() : (s.name = nameOf(s.peer) || s.name || '')]); bots(); say({ r: 'h', code, g: set, l: plan, ...more }); changed(); }
  /* Partie eröffnen. old: gespeicherte Partie fortsetzen, team: zwei gegen zwei */
  async function open(side, map, old, team) {
    leaveRoom(); code = old ? old.code : Array.from({ length: 4 }, () => 'ABCDEFGHKLMNPRSTUVWXYZ'[Math.random() * 22 | 0]).join(''); clear(); left.clear();
    seat = 'h'; phase = 'wait'; set = old ? { h: old.set.side, go: 1, ...old.set } : { n: 1, map, side, h: side, seed: Math.random() * 3000 | 0, team: +!!team, lv: 0, go: 0 };
    mine = set.h; seats = old && old.seats ? old.seats.map(s => s && (s.me || s.bot !== undefined ? s : { ...s, peer: '', P: {}, at: 0, ack: 0 })) : Array(set.team ? 4 : 2).fill(null); seats[mine] = { me: 1 };
    if (old && !old.seats) seats[1 - mine] = { peer: '', P: {}, at: 0, ack: 0 };
    if (old) { phase = 'play'; publish(); ui.resume(old.g); bots(); } changed(); await enter(); if (seat === 'h') publish({ s: null });
  }
  function clear() { stop = null; cd = 3; fid = 0; cycle = 0; evs = []; rec = null; reci = 0; q = []; heard = now(); cov = 0; ready = false; hold = ['sync']; parts = []; rtt = 0; evSeen = -1; wants = false; }
  function begin() {                   // alle legen los. Freie Plätze übernimmt der Computer
    if (seat !== 'h' || phase !== 'wait') return; if (set.team) seats = seats.map(s => s || { bot: set.lv });
    set = { ...set, go: 1 }; phase = 'play'; for (const s of guests()) s.P = { ...s.P, rdy: 0 }; ui.begin(set, mine, false); publish(); sent = 0;
  }
  function strength(v) { if (seat === 'h' && phase === 'wait') { set = { ...set, lv: clamp(v | 0, 0, 2) }; publish(); } }
  function sit(p) {                    // im Warteraum einen anderen Platz nehmen
    if (phase !== 'wait' || !set || !set.team || p === mine || plan[p] !== 0) return; if (seat === 'g') return say({ want: [++wn, p] });
    seats[mine] = null; mine = p; seats[p] = { me: 1 }; set = { ...set, h: p, side: p & 1 }; publish();
  }
  function takeOver(p) {               // der Computer spielt für jemanden weiter, der fehlt. Kommt er zurück, bekommt er seinen Platz wieder
    const s = seats[p]; if (seat !== 'h' || !set.team || !human(s)) return; seats[p] = { bot: set.lv, was: s.uid || '-', name: s.name }; if (stop === p) stop = null; const h = G && heroOf(p); if (h && G.ai) G.ai[p] = {}; publish();
  }
  function welcome(g) {                // Platz für einen neuen Gast suchen
    const P = g.presence, u = typeof P.u === 'string' ? P.u.slice(0, 12) : '', free = i => i >= 0; let i = -1;
    if (left.has(g.peer)) return false;
    if (phase === 'wait') i = (set.team ? [mine ^ 1, mine ^ 2, mine ^ 3] : [1 - mine]).find(p => !seats[p]) ?? -1;
    else {
      if (P.hid) return false; if (u) i = seats.findIndex(s => s && (s.was === u || (human(s) && s.uid === u && !present(s))));
      if (!free(i)) i = seats.findIndex(s => human(s) && !present(s)); if (!free(i)) i = seats.findIndex(s => s && s.bot !== undefined);
    }
    if (!free(i)) return false; if (seats[i] && seats[i].bot !== undefined && G.ai) G.ai[i] = {};
    seats[i] = { peer: g.peer, uid: u, name: nameOf(g.peer), P: { ...P, rdy: 0 }, raw: P, at: now(), ack: top(P), wn: 0 }; fid = 0; return true;
  }
  const top = P => Math.max(0, ...(Array.isArray(P.c) ? P.c.map(c => +c[0] || 0) : []));
  function hostSees(others) {
    let news = false; const gs = others.filter(p => p.presence.r === 'g');
    if (phase === 'wait') seats.forEach((s, i) => { if (human(s) && !gs.some(g => g.peer === s.peer)) { seats[i] = null; news = true; } });
    for (const g of gs) { learn(g.peer); if (!seats.some(s => human(s) && s.peer === g.peer) && welcome(g)) news = true; }
    seats.forEach((s, i) => {
      if (!human(s)) return; const g = gs.find(g => g.peer === s.peer); if (!g || g.presence === s.raw) return; const P = s.raw = g.presence; s.at = now(); s.P = P;
      if (fin(P.rtt)) s.rtt = clamp(P.rtt, 0, 9999);
      if (phase === 'wait' && Array.isArray(P.want) && P.want[0] > s.wn) { s.wn = P.want[0]; const p = P.want[1]; if (set.team && [0, 1, 2, 3].includes(p) && !seats[p]) { seats[p] = s; seats[i] = null; news = true; } }
      if (phase === 'play' && Array.isArray(P.c)) for (const c of P.c.slice(0, 30)) { if (!Array.isArray(c) || !fin(c[0]) || c[0] <= s.ack) continue; s.ack = c[0]; act(i, c[1], c.slice(2)); }
    });
    rtt = Math.max(0, ...guests().map(s => s.rtt || 0)); if (news) publish();
    if (phase === 'wait' && !set.team && guests().length) begin(); if (phase === 'over') { changed(); tryAgain(); }
  }
  function onPeers(ch) { if (!seat || !room) return; const others = ch.peers.filter(p => !p.sameTab && p.presence.code === code); if (seat === 'h') hostSees(others); else guestSees(others.find(p => p.presence.r === 'h')); }
  function act(p, op, args) {          // Befehl eines Spielers beim Gastgeber ausführen
    if (op === 'pause') { stop = args[0] ? p : null; return ''; } if (op === 'give') { giveUp(p); return ''; }
    if (!Object.hasOwn(CMD, op) || !G || G.over !== null) return ''; try { return CMD[op](p, ...args) || ''; } catch (e) { console.warn('Befehl', op, e); return ''; }
  }
  function giveUp(p) {                 // im Team steigt ein Gast nur selbst aus, der Computer führt seine Truppen weiter
    if (!G || G.over !== null) return; const s = seats[p]; if (set.team && human(s)) { left.add(s.peer); seats[p] = { bot: set.lv, name: s.name }; if (stop === p) stop = null; G.ai[p] = {}; return publish(); }
    G.why = 'give'; G.over = 1 - (p & 1); sample(); emit('over', { win: G.over });
  }
  /* Befehl des Menschen an diesem Gerät. Der Gast führt ihn gleich selbst aus und meldet ihn dem Gastgeber */
  function run(op, ...args) {
    const p = G.pl; if (seat !== 'g') return seat === 'h' && (op === 'pause' || op === 'give') ? act(p, op, args) : CMD[op](p, ...args) || '';
    if (q.length > 24) return 'Die Verbindung hängt gerade. Warte einen Augenblick.';
    const meta = op === 'pause' || op === 'give', no = meta ? '' : CMD[op](p, ...args) || ''; if (!no) { q = [...q, [++qn, op, ...args]]; say({ c: q }); } return no;
  }

  /* warum steht das Spiel gerade? Der zweite Wert ist der Spieler, auf den gewartet wird */
  function why() {
    for (let p = 0; p < seats.length; p++) if (human(seats[p]) && !present(seats[p])) return ['gone', p];
    for (let p = 0; p < seats.length; p++) if (human(seats[p]) && (seats[p].P.hid || now() - seats[p].at > 6000)) return ['away', p];
    if (hidden) return ['away', mine]; if (stop !== null) return ['pause', stop]; const p = seats.findIndex(s => human(s) && !s.P.rdy); return p >= 0 ? ['sync', p] : cd > 0 ? ['count', Math.ceil(cd)] : null;
  }
  function send() {
    const a = {}; seats.forEach((s, p) => { if (human(s)) a[p] = [s.ack, s.P.hb || 0]; });
    const s = { t: r2(G.t), a, h: hold, f: 0, u: 0 };
    if (phase === 'over') { s.o = [G.over, G.why === 'give' ? 1 : 0]; if (!rec) { rec = []; const j = JSON.stringify({ rec: G.rec, lost: G.lost, kills: G.kills, lvl: G.lvl }); for (let i = 0; i < j.length; i += 2300) rec.push(j.slice(i, i + 2300)); } s.p = [reci, rec.length, rec[reci]]; reci = (reci + 1) % rec.length; return say({ s, g: set }); }
    evs = evs.filter(e => e[1] > G.t - 3).slice(set.team ? -24 : -12);
    Object.assign(s, { l: G.lvl, z: G.zones.map(z => [z.s, r0(z.x), r0(z.y), r0(z.r), r1(z.end)]), q: G.star ? [r0(G.star.x), r0(G.star.y), r1(G.star.born), r1(G.star.end)] : 0, b: G.boon ? G.boon.map(r1) : 0, n: G.zen ? [r1(G.zen.a), r1(G.zen.b)] : 0, e: evs, x: [] });
    let i = fid ? G.ents.findIndex(e => e.id >= fid) : 0; if (i < 0) { i = 0; fid = 0; } s.f = fid; let room0 = (set.team ? 9000 : 3850) - size({ r: 'h', code, g: set, l: plan, s }) - 90;
    for (; i < G.ents.length; i++) { const e = G.ents[i]; if (isS(e) && e.hp <= 0) continue; const a = pack(e), n = JSON.stringify(a).length + 1; if (n > room0) break; room0 -= n; s.x.push(a); }
    fid = s.u = i < G.ents.length ? G.ents[i].id : 0; say({ s, g: set });
  }

  /* ---------- Gast ---------- */
  async function join(c) { leaveRoom(); code = c.toUpperCase(); seat = 'g'; phase = 'wait'; clear(); set = null; plan = []; mine = -1; host = null; hostP = {}; begun = ''; changed(); await enter(); if (seat === 'g') { say({ r: 'g', code, u: uid, rdy: 0, hid: +document.hidden, c: q }); onPeers({ peers: room.peers() }); } }
  function guestSees(h) {
    if (!h) { host = null; return; } const P = h.presence, fresh = P !== hostP; if (host !== h.peer) evSeen = -1; host = h.peer; if (!fresh) return; hostP = P; const g = P.g, id = me();
    if (!g || !fin(g.n) || !fin(g.seed) || !Array.isArray(P.l)) return; const s0 = { n: g.n, map: g.map, side: g.side ? 1 : 0, h: clamp(g.h | 0, 0, 3), seed: g.seed, team: +!!g.team, lv: clamp(g.lv | 0, 0, 2), go: +!!g.go };
    if (!okMap(s0.map) || s0.team && !MAPS[s0.map].starts) return; if (phase === 'wait') heard = now();
    const l = P.l.slice(0, s0.team ? 4 : 2).map(s => Array.isArray(s) ? [String(s[0]), String(s[1] || '').slice(0, 24)] : fin(s) ? s : 0), was = JSON.stringify([plan, set]); set = s0; plan = l; mine = l.findIndex(s => Array.isArray(s) && s[0] === id); bots(); if (was !== JSON.stringify([plan, set])) changed();
    if (mine < 0) { if (set.go && now() - heard > 4000 || phase !== 'wait' && now() - heard > 4000) hold = ['full']; begun = ''; return; }
    const key = set.n + ':' + mine; if (set.go && key !== begun) { begun = key; clear(); phase = 'play'; ui.begin(set, mine, true); bots(); say({ rdy: 0, c: q, again: null, want: null }); changed(); }
    if (begun && P.s && typeof P.s === 'object') { heard = now(); take(P.s); }
  }
  /* Ausschnitt übernehmen */
  function take(s) {
    const a = s.a && s.a[mine]; if (!Array.isArray(a)) return;
    if (fin(a[0]) && q.length) { const n = q.filter(c => c[0] > a[0]); if (n.length < q.length) { q = n; say({ c: q }); } }
    if (fin(a[1]) && a[1] && a[1] !== take.hb) { take.hb = a[1]; const v = now() - a[1]; if (v >= 0 && v < 20000) rtt = rtt ? rtt * .7 + v * .3 : v; }
    hold = Array.isArray(s.h) ? [String(s.h[0]), fin(s.h[1]) ? s.h[1] : 0] : null;
    if (Array.isArray(s.o)) {
      if (G.over === null) { G.why = s.o[1] ? 'give' : ''; const w = s.o[0] ? 1 : 0; if (!s.o[1]) for (const b of G.ents) if (b.k === 'base' && b.s === 1 - w) b.hp = 0; phase = 'over'; G.over = w; sample(); emit('over', { win: w }); changed(); }
      if (Array.isArray(s.p) && parts !== null && fin(s.p[0]) && fin(s.p[1]) && s.p[1] < 90 && typeof s.p[2] === 'string') { parts[s.p[0]] = s.p[2]; if (parts.filter(x => x !== undefined).length === s.p[1]) { try { const d = plainData(JSON.parse(parts.join(''))); if (d.rec && d.rec.s.length) { G.rec = d.rec; G.lost = d.lost; G.kills = d.kills; G.lvl = d.lvl; } } catch (e) { console.warn('Statistik', e); } parts = null; } }
      changed(); return;
    }
    if (G.over !== null || !Array.isArray(s.x) || !fin(s.t)) return; const busy = q.length > 0, quiet = !ready;
    const dt = s.t - G.t; G.t = quiet || Math.abs(dt) > .6 ? s.t : G.t + dt * .15;
    if (Array.isArray(s.l) && !busy) G.lvl = G.lvl.map((_, i) => clamp(+s.l[i] || 0, 0, 3) | 0);
    if (Array.isArray(s.z) && !busy) G.zones = s.z.slice(0, 12).filter(z => Array.isArray(z) && z.every(fin)).map(z => ({ s: z[0] ? 1 : 0, x: z[1], y: z[2], r: clamp(z[3], 1, 600), end: z[4] }));
    G.star = Array.isArray(s.q) && s.q.every(fin) ? { x: s.q[0], y: s.q[1], born: s.q[2], end: s.q[3] } : null; G.zen = Array.isArray(s.n) && s.n.every(fin) ? { a: s.n[0], b: s.n[1] } : null;
    if (Array.isArray(s.b) && s.b.length === 2 && s.b.every(fin)) G.boon = [s.b[0], s.b[1]];
    const seen = new Set(); for (const a of s.x) { if (Array.isArray(a)) seen.add(a[0]); unpack(a, quiet, busy); }
    const lo = +s.f || 0, hi = +s.u || Infinity; for (const e of G.ents) if (e.id >= lo && e.id < hi && !seen.has(e.id)) { e.gone = true; if (isS(e)) { G.net = 0; const w = G.rec && G.rec.st.find(w => w.i === e.id); if (w) w.b = G.t; } if (!quiet) emit('die', { x: e.x, y: e.y, s: e.s, k: e.k }); }
    if (G.ents.some(e => e.gone)) { G.ents = G.ents.filter(e => !e.gone); index(); }
    if (Array.isArray(s.e)) for (const e of s.e) if (Array.isArray(e) && fin(e[0]) && e[0] > evSeen) { evSeen = e[0]; if (!quiet && ECHO.includes(e[2]) && e[3] && typeof e[3] === 'object') { const d = e[3], v = { s: d.s ? (d.s === 2 ? 2 : 1) : 0, x: +d.x || 0, y: +d.y || 0, r: clamp(+d.r || 0, 0, 900), i: clamp(d.i | 0, 0, e[2] === 'prize' ? 9 : 3), why: String(d.why || '').slice(0, 60) }; v.p = fin(d.p) ? clamp(d.p | 0, -1, 3) : v.s > 1 ? -1 : v.s; if (!((e[2] === 'cast' || e[2] === 'tele') && v.p === G.pl)) emit(e[2], v); } }
    if (lo <= cov && !ready) { cov = Math.max(cov, hi); if (hi === Infinity) { ready = true; G.net = 0; network(0); ui.synced(); say({ rdy: 1 }); } }
  }

  /* ---------- Beide ---------- */
  /* vom Gastgeber mitgehört, damit die Gäste es auch sehen und hören */
  function overhear(k, d) { if (seat !== 'h' || phase !== 'play') return; if (k === 'over') { phase = 'over'; hold = null; drop(); rec = null; reci = 0; changed(); return; } if (ECHO.includes(k)) evs.push([++evn, r1(G.t), k, { s: d.s, p: d.p, x: r0(d.x || 0), y: r0(d.y || 0), r: d.r ? r0(d.r) : undefined, i: d.i, why: d.why }]); }
  /* je Bild: liefert, warum das Spiel steht, oder null */
  function tick(dt) {
    if (!seat || phase === 'wait' || !phase) return null; const t = now();
    if (seat === 'h') {
      if (phase === 'play') { const w = why(); if (!w || w[0] === 'count') cd = Math.max(0, cd - dt); else cd = 3; hold = w; }
      if (t - sent > (hold && hold[0] !== 'count' ? 250 : phase === 'over' ? 200 : 125)) { sent = t; if (guests().length) send(); }
      if (phase === 'play' && t - cycle > 4000) { cycle = t; save(); }
      return phase === 'over' ? null : hold;
    }
    if (t - beat > 500) { beat = t; say({ hb: Math.round(t), rtt: Math.round(rtt) }); }
    if (phase === 'over') return null; if (hold && hold[0] === 'full') return hold; return t - heard > 3000 && ready ? ['away', set.h] : hold || (ready ? null : ['sync', mine]);
  }
  function smooth(dt) { if (seat !== 'g') return; const k = Math.min(1, dt * 9); for (const e of G.ents) if (e.fx || e.fy) { const x = e.x + e.fx * k, y = e.y + e.fy * k; e.fx *= 1 - k; e.fy *= 1 - k; if (Math.abs(e.fx) + Math.abs(e.fy) < .5) e.fx = e.fy = 0; if (!blocked(x, y)) { e.x = x; e.y = y; } } }
  function save() { if (seat === 'h' && phase === 'play' && G && G.over === null) try { localStorage.setItem(ui.key, JSON.stringify({ code, set, g: G, at: Date.now(), seats: seats.map(s => !s ? null : s.me ? { me: 1 } : s.bot !== undefined ? s : { uid: s.uid, name: s.name }) })); } catch {} }
  function saved() { try { const o = JSON.parse(localStorage.getItem(ui.key)); return o && o.g && o.g.ents && o.g.over === null && /^[A-Z]{4}$/.test(o.code) && Date.now() - o.at < 864e5 ? o : null; } catch { return null; } }
  const drop = () => { try { localStorage.removeItem(ui.key); } catch {} };
  /* Revanche: alle wechseln die Seite, Partner bleiben zusammen */
  function tryAgain() {
    if (!wants || phase !== 'over') return; if (set.team) seats = seats.map(s => human(s) && !present(s) ? { bot: set.lv, was: s.uid || '-', name: s.name } : s); if (!everyone() || !guests().every(s => s.P.again === set.n)) return publish();
    const o = seats; seats = o.map((_, p) => o[p ^ 1]); mine ^= 1; clear(); set = { ...set, n: set.n + 1, side: mine & 1, h: mine, seed: Math.random() * 3000 | 0 };
    for (const s of guests()) { s.ack = Math.max(s.ack, top(s.P)); s.P = { ...s.P, rdy: 0 }; s.at = now(); } phase = 'play'; ui.begin(set, mine, false); publish({ s: null });
  }
  function again() { wants = true; if (seat === 'g') say({ again: set.n }); else { say({ again: set.n }); tryAgain(); } changed(); }
  function leaveRoom() { if (off1) off1(); off1 = null; const r = room; room = null; if (r) quietly(r.leave()); }
  function leave() { leaveRoom(); seat = null; phase = ''; code = ''; set = null; plan = []; seats = []; mine = -1; host = null; begun = ''; changed(); }
  document.addEventListener('visibilitychange', () => { hidden = document.hidden; if (!seat) return; if (seat === 'g') { heard = now(); say({ hid: +hidden }); } else { if (!hidden) for (const s of guests()) s.at = now(); if (phase === 'play' && guests().length) { tick(0); send(); } save(); } });
  setInterval(() => { if (!document.hidden || !seat || !phase || phase === 'wait') return; if (seat === 'h') { if (guests().length) { sent = 0; tick(0); } } else say({ hb: Math.round(now()) }); }, 1000);
  addEventListener('pagehide', save);
  const others = () => plan.map((s, p) => p).filter(p => p !== mine && Array.isArray(plan[p]));
  /* Name eines Spielers. Ohne Eintrag: Partner, Gegner */
  const who = p => { const s = plan[p]; return fin(s) && s > 0 ? 'Der Computer' : Array.isArray(s) && s[1] || (set && set.team ? (p & 1) === (mine & 1) ? 'Dein Partner' : ['Gegner', 'Gegner 2'][p >> 1] : 'Dein Gegner'); };
  const isHere = p => { const s = plan[p]; return !!room && Array.isArray(s) && !!s[0] && room.peers().some(q => q.peer === s[0]); };
  return { start, open, join, leave, run, tick, smooth, overhear, again, saved, save, drop, begin, sit, strength, takeOver, who, isHere, games: () => [], get state() { return state; }, get phase() { return phase; }, get seat() { return seat; }, get code() { return code; }, get set() { return set; }, get plan() { return plan; }, get mine() { return mine; },
    get here() { return others().some(isHere); }, get all() { return others().every(isHere); }, get found() { return seat === 'g' ? !!host : guests().length > 0; }, get waited() { return now() - heard; }, get full() { return seat === 'g' && !!host && !!set && mine < 0; }, get wants() { return wants; },
    get theirs() { return !!set && !!room && room.peers().some(p => !p.sameTab && p.presence.again === set.n); }, get foe() { return who(others()[0] ?? 1 - mine); }, get rtt() { return rtt; }, get dbg() { return { ack: seats.map(s => s && s.ack), q, cov, ready, hold, foeP: hostP, seats, plan, host }; } };
})();
