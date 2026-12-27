// Bewohner der weiten Karten: Wölfe, Drache, Kraken, Sandwurm, Goldhase, Truhen und Steintore. Kein Zeichnen, das steht in wild-art.js.
// Alle sind Einträge in G.ents mit s = 2. G.wild ist ihr Gedächtnis und bleibt als JSON speicherbar. Zu zweit entscheidet darüber nur der Gastgeber.
// Kennwerte: [Sichtweite, so weit weg vom eigenen Platz jagt es, steht mit im Gedränge]
const WILD = { wolf: [230, 420, true], dragon: [240, 430, true], kraken: [0, 0, false], worm: [0, 0, false], chest: [0, 0, false], hare: [0, 0, true] };
const BACK = { pack: 150, dragon: 260, kraken: 220, worm: 200, chest: 210 };   // Sekunden bis zur Wiederkehr
const WORM = { warn: 3.5, up: 9, r: 95, dmg: 55, pause: 42 }, FIRE = 90;        // FIRE: so lange wirkt das Drachenfeuer
const wildSeen = e => e.k === 'chest' ? false : e.k === 'dragon' || e.k === 'kraken' ? e.awake > G.t : true;   // wird von selbst angegriffen
const wildOpen = e => e.k === 'chest' ? false : e.k === 'kraken' ? e.awake > G.t : true;                       // kann Schaden nehmen
function beast(k, x, y) { const e = add(k, 2, x, y); e.hx = x; e.hy = y; e.awake = 0; e.till = 0; return e; }

function wildSetup() {
  G.boon = [0, 0]; G.wild = { packs: [], chests: MAP.chests.map(() => 0), opened: MAP.chests.map(() => 0), lairs: MAP.lairs.map(() => 0), den: 0, worm: MAP.worm ? { at: 75, hp: DEF.worm.hp, q: null } : null, hare: 100 };
  MAP.chests.forEach((p, i) => { beast('chest', ...p).site = i; });
  MAP.lairs.forEach((p, i) => { beast('kraken', ...p).site = i; });
  if (MAP.den) beast('dragon', ...MAP.den);
  MAP.roam.forEach((way, i) => { G.wild.packs.push({ x: way[0][0], y: way[0][1], to: 1, back: 0 }); wolves(i); });
}
function wolves(i) {
  const way = MAP.roam[i], p = G.wild.packs[i]; [p.x, p.y] = way[0]; p.to = 1; p.back = 0;
  for (let k = 0; k < 4; k++) { const q = freeSpot(p.x + Math.cos(k * 1.6) * 34, p.y + Math.sin(k * 1.6) * 26), e = beast('wolf', ...q); e.pack = i; e.nr = k; }
}
/* Belohnungen. 0 bis 3 kommen aus Truhen, die übrigen von besiegten Bewohnern. h ist der Held, dem sie zusteht */
const PRIZE = [{ ess: 70 }, { xp: 60 }, { heal: 1 }, { men: ['blade', 'blade', 'archer'] }, { ess: 150, fire: 1 }, { ess: 100 }, { ess: 80 }, { ess: 45 }, { ess: 60 }];
function prize(s, h, i, x, y) {
  const P = PRIZE[i], p = h ? plr(h) : s, b = homeOf(p);
  if (P.ess && b) b.store = Math.min(capOf(b), b.store + P.ess);
  if (P.xp) gain(h, P.xp);
  if (P.heal) for (const e of G.ents) if (e.s === s && !isS(e) && live(e)) { e.hp = e.mx; emit('heal', { x: e.x, y: e.y, s }); }
  if (P.men) P.men.forEach((k, n) => { const u = add(k, s, ...freeSpot(x + (n - 1) * 30, y + 34), h && h.b); emit('born', { u }); });
  if (P.fire) G.boon[s] = G.t + FIRE;
  emit('prize', { s, p, i, x, y });
}
function wildDown(e, by) {           // ein Bewohner ist besiegt
  const w = G.wild, won = by < 2; if (!w) return;
  if (e.k === 'dragon') w.den = G.t + BACK.dragon;
  if (e.k === 'kraken') w.lairs[e.site] = G.t + BACK.kraken;
  if (e.k === 'worm') { w.worm.at = G.t + BACK.worm; w.worm.hp = DEF.worm.hp; }
  if (e.k === 'wolf' && !G.ents.some(q => q !== e && q.k === 'wolf' && q.pack === e.pack && q.hp > 0)) w.packs[e.pack].back = G.t + BACK.pack; else if (e.k === 'wolf') return;   // erst das ganze Rudel zählt
  const i = { dragon: 4, kraken: 5, worm: 6, wolf: 7, hare: 8 }[e.k]; if (won && i) prize(by, closest(heroesOf(by), e), i, e.x, e.y);
}

/* ---------- Was von selbst geschieht ---------- */
function wildStep(dt) {
  const w = G.wild, t = G.t; if (G.guest) return;
  w.packs.forEach((p, i) => {
    if (p.back) { if (t > p.back) wolves(i); return; }
    const way = MAP.roam[i], q = way[p.to], [x, y] = waypoint(p.x, p.y, ...q), d = Math.hypot(x - p.x, y - p.y), v = 46 * dt;
    if (d > v) { p.x += (x - p.x) / d * v; p.y += (y - p.y) / d * v; } else if (Math.hypot(q[0] - p.x, q[1] - p.y) < 40) p.to = (p.to + 1) % way.length; else { p.x = x; p.y = y; }
  });
  if (w.den && t > w.den) { w.den = 0; beast('dragon', ...MAP.den); }
  w.lairs.forEach((v, i) => { if (v && t > v) { w.lairs[i] = 0; beast('kraken', ...MAP.lairs[i]).site = i; } });
  w.chests.forEach((v, i) => { if (v && t > v) { w.chests[i] = 0; beast('chest', ...MAP.chests[i]).site = i; } });
  if (w.worm) wormStep(w.worm);
  if (t > w.hare) {                  // Goldhase: läuft weg und verschwindet nach einer Weile
    w.hare = t + 150; const a = Math.random() * 6.283, e = beast('hare', ...freeSpot(W / 2 + Math.cos(a) * 500, H / 2 + Math.sin(a) * 800)); e.till = t + 60;
  }
}
const sandy = (x, y) => { const t = terrAt(x, y); return t === GRASS && !G.ents.some(e => isS(e) && Math.hypot(e.x - x, e.y - y) < 230); };   // Bauten schrecken den Wurm ab
function wormStep(w) {
  if (w.q) {
    if (G.t < w.q.t) return; const { x, y } = w.q, e = beast('worm', x, y); w.q = null; w.at = 1e9; e.hp = w.hp; e.till = G.t + WORM.up; emit('wormup', { x, y, s: 2 });
    for (const u of G.ents) if (u.s < 2 && !isS(u) && live(u) && Math.hypot(u.x - x, u.y - y) < WORM.r) hurt(u, WORM.dmg, 2);
    return;
  }
  if (G.t < w.at) return; w.at = G.t + 5;
  const l = G.ents.filter(e => e.s < 2 && !isS(e) && live(e) && sandy(e.x, e.y)).map(e => ({ e, n: G.ents.filter(u => u.s === e.s && !isS(u) && live(u) && dist(u, e) < 110).length })).filter(q => q.n > 2 || q.e.k === 'hero').sort((a, b) => b.n - a.n)[0];
  if (l) { w.q = { x: l.e.x, y: l.e.y, t: G.t + WORM.warn }; emit('quake', { x: l.e.x, y: l.e.y, s: 2, r: WORM.r }); }
}
function nearest(e, r, f) { let b = null; for (const u of G.ents) if (u.s < 2 && live(u) && (!f || f(u))) { const d = dist(u, e); if (d < r) { r = d; b = u; } } return b; }
function wildUnit(e, dt) {
  if (e.k === 'wolf') {              // läuft mit seinem Rudel
    const p = G.wild.packs[e.pack]; if (p && !G.guest) { e.hx = p.x + Math.cos(e.nr * 1.6) * 34; e.hy = p.y + Math.sin(e.nr * 1.6) * 26; if (blocked(e.hx, e.hy)) { e.hx = p.x; e.hy = p.y; } }
    return stepGuard(e, dt);
  }
  if (e.k === 'dragon') { const t = byId.get(e.tg); if (e.awake > G.t && live(t) && G.t - e.hit < 9) e.awake = G.t + 4; return stepGuard(e, dt); }
  if (e.k === 'kraken') {            // taucht auf, wenn jemand nahe ist, und nach einer Weile wieder ab
    const up = e.awake > G.t; if (!up) e.hp = Math.min(e.mx, e.hp + 10 * dt);
    if ((e.scan -= dt) <= 0) { e.scan = .4; const b = nearest(e, 296, u => !isS(u)); e.tg = b ? b.id : 0; if (b && !up && G.t > e.till && !G.guest) { e.awake = G.t + 14; e.till = G.t + 32; e.cd = 1.2; emit('roar', { x: e.x, y: e.y, s: 2, i: 1 }); } }
    const t = byId.get(e.tg); if (up && live(t) && e.cd <= 0 && dist(e, t) <= reach(e, t)) strike(e, t); return;
  }
  if (e.k === 'worm') {
    if (G.t > e.till && !G.guest) { const w = G.wild.worm; w.hp = Math.max(e.hp, DEF.worm.hp * .4); w.at = G.t + WORM.pause; e.hp = 0; emit('wormup', { x: e.x, y: e.y, s: 2, i: 1 }); return; }
    if (e.cd <= 0) { const t = nearest(e, DEF.worm.range + DEF.worm.r + 14, u => !isS(u)); if (t) strike(e, t); } return;
  }
  if (e.k === 'chest') {
    if (G.guest || (e.scan -= dt) > 0) return; e.scan = .2; const u = nearest(e, 46, q => !isS(q)); if (!u) return;
    const w = G.wild, i = e.site, half = i >> 1; w.chests[i] = G.t + BACK.chest; e.hp = 0; prize(u.s, heroOf(plr(u)), (half + w.opened[i]++ + G.seed) % 4, e.x, e.y); return;   // gegenüberliegende Truhen enthalten dasselbe
  }
  if (e.k === 'hare') {
    if (G.guest) return; if (G.t > e.till) { e.hp = 0; emit('tele', { x: e.x, y: e.y, s: 2 }); return; }
    const u = nearest(e, 210); if (u && !(e.run > G.t)) { let b = null, bv = -1; for (let k = 0; k < 10; k++) { const a = Math.atan2(e.y - u.y, e.x - u.x) + (Math.random() - .5) * 2.4, p = freeSpot(clamp(e.x + Math.cos(a) * 190, 60, W - 60), clamp(e.y + Math.sin(a) * 190, 90, H - 60)), n = nearest({ x: p[0], y: p[1] }, 600), v = n ? dist(n, { x: p[0], y: p[1] }) : 600; if (v > bv) { bv = v; b = p; } } [e.hx, e.hy] = b; e.run = G.t + 1.1; }
    if (Math.hypot(e.hx - e.x, e.hy - e.y) > 8) walk(e, e.hx, e.hy, dt);
  }
}
function wildStrike(e, t, dmg) {     // Feueratem und Fangarme treffen eine ganze Gruppe
  const r = e.k === 'dragon' ? 78 : 64;
  for (const u of [...G.ents]) if (u !== t && u.s !== e.s && live(u) && dist(u, t) < r) hurt(u, dmg * .5, e.s);
  const p = { x: t.x, y: t.y, s: 2, fx: e.x + (t.x < e.x ? -46 : 46), fy: e.y - 74, r, e: e.k }; hurt(t, dmg, e.s); emit(e.k === 'dragon' ? 'fire' : 'slam', p);
}

/* ---------- Steintore ---------- */
function gateAt(o) { if (o.x === undefined || !MAP.big) return null; for (const g of MAP.gates) for (const p of g) if (Math.hypot(p[0] - o.x, p[1] - o.y) < 62) return { x: p[0], y: p[1] }; return null; }
function passGate(e, o) {            // true = gerade hindurchgegangen
  for (const g of MAP.gates) for (const k of [0, 1]) if (g[k][0] === o.x && g[k][1] === o.y) {
    if (G.guest || Math.hypot(e.x - o.x, e.y - o.y) > 44) return false; const q = spot(e.id % 12, 1), to = g[1 - k];
    emit('tele', { x: e.x, y: e.y, s: e.s, p: -1 }); [e.x, e.y] = freeSpot(to[0] + q[0], to[1] + 55 + Math.abs(q[1])); e.o = null; e.tg = 0; e.wp = null; emit('tele', { x: e.x, y: e.y, s: e.s, p: -1 }); return true;
  }
  return false;
}
