// Spielregeln und Simulation. Kein DOM, kein Zeichnen: läuft auch ohne Browser.
// Seite 0 = Tag, Seite 1 = Nacht, Seite 2 = neutrale Quellwächter. Verweise zwischen Objekten sind ids, damit G als JSON speicherbar bleibt.
let W = 3000, H = 1800;              // Größe der geladenen Karte, setzt loadMap
function sizeWorld(w, h) { W = w; H = h; }
const LINK = 300, CAP = 30;
const CYCLE = { day: 50, dusk: 10, night: 50, dawn: 10, len: 120 };
const DEF = {
  hero:    { hp: 420, dmg: 24, cd: .8, range: 130, speed: 120, r: 15, struct: .7 },
  blade:   { hp: 90, dmg: 11, cd: .9, range: 30, speed: 74, r: 11, cost: 20, time: 5, struct: .5 },
  archer:  { hp: 55, dmg: 10, cd: 1.1, range: 155, speed: 70, r: 10, cost: 28, time: 6, struct: .5 },
  breaker: { hp: 190, dmg: 11, cd: 1.8, range: 36, speed: 54, r: 15, cost: 50, time: 10, struct: 4 },
  rider:   { hp: 235, dmg: 23, cd: 1, range: 36, speed: 98, r: 16, cost: 75, time: 12, struct: .7 },
  folk:    { hp: 110, dmg: 3, cd: 1.4, range: 28, speed: 84, r: 10 },
  nyra:    { hp: 560, dmg: 27, cd: .9, range: 125, speed: 108, r: 15, struct: .7 },
  corvin:  { hp: 5600, dmg: 30, cd: 1.1, range: 150, speed: 70, r: 18, struct: 1 },
  morva:   { hp: 430, dmg: 20, cd: .9, range: 34, speed: 102, r: 14, struct: .7 },
  titan:   { hp: 1500, dmg: 42, cd: 1.6, range: 56, speed: 66, r: 32, struct: 2 },
  wolf:    { hp: 120, dmg: 12, cd: .9, range: 32, speed: 104, r: 13, struct: .5 },
  dragon:  { hp: 3200, dmg: 40, cd: 2, range: 165, speed: 62, r: 40, struct: 1 },
  kraken:  { hp: 1500, dmg: 34, cd: 2.1, range: 250, speed: 0, r: 46, struct: 1 },
  worm:    { hp: 1100, dmg: 34, cd: 1.3, range: 75, speed: 0, r: 34, struct: 1 },
  chest:   { hp: 1, dmg: 0, cd: 9, range: 0, speed: 0, r: 16 },
  hare:    { hp: 70, dmg: 0, cd: 9, range: 0, speed: 128, r: 11 },
  guard:   { hp: 300, dmg: 17, cd: 1.3, range: 40, speed: 80, r: 17, struct: 1 },
  base:    { hp: 4500, dmg: 26, cd: 1, range: 230, r: 58, aura: 380, cap: 300, gen: 4, up: .5 },
  camp:    { hp: 900, dmg: 12, cd: 1.1, range: 210, r: 40, aura: 270, cap: 150, gen: 3, up: .5, cost: 80, time: 9 },
  tower:   { hp: 260, r: 16, aura: 180, up: .15, cost: 25, time: 4 }
};
const ABIL = [{ cd: 10, r: 175 }, { cd: 30, r: 240, cost: 15, dur: 14 }, { cd: 22, r: 220 }, { cd: 80, r: 650, cost: 30, dur: 9, lv: 5 }];   // zuletzt die große Fähigkeit
const ALLY = 90, SLEEP = 150;       // Sekunden, die der Steinhirsch folgt und danach fortbleibt
const TOWUP = {                      // Ausbau eines Turms: entweder weiter oder stärker leuchten
  far:    { cost: 80, time: 5, aura: 310, up: .3 },
  bright: { cost: 80, time: 5, aura: 200, up: .3, power: 2 }
};
// Ausbau der Lager. Basislager: mehr Essenz und Speicher. Lager: Truppen von dort sind stärker, ab Stufe 2 gibt es Reiter
const STAGE = {
  base: { cost: [250, 400], time: 12, gen: 1.2, cap: 75, hp: 600 },
  camp: { cost: [200, 300], time: 9, gen: 0, cap: 40, hp: 250 }
};
const RANK = .15;                    // Leben und Schaden je Lagerstufe
const st = e => e.st || 0, capOf = e => DEF[e.k].cap + STAGE[e.k].cap * st(e), genOf = e => DEF[e.k].gen + STAGE[e.k].gen * st(e);
const lvlAt = (s, b) => b ? s + 3 : s, lvlOf = p => G.lvl[lvlAt(p & 1, p > 1)];   // G.lvl: Tag, Nacht, neutral, zweiter Tagspieler, zweiter Nachtspieler
const power = e => 1 + .2 * G.lvl[lvlAt(e.s, e.b)] + RANK * (e.rk || 0);
// Verbesserungen des Helden. max: wie oft wählbar
const PERKS = {
  life:   { max: 3, n: ['Zähigkeit', 'Zähigkeit'], d: '+100 Leben' },
  might:  { max: 3, n: ['Sonnenspeer', 'Mondsense'], d: '+25 % Schaden' },
  swift:  { max: 2, n: ['Leichtfuß', 'Leichtfuß'], d: '+15 % Tempo, auch im Wasser' },
  reach:  { max: 2, n: ['Weitblick', 'Weitblick'], d: '+30 Reichweite' },
  blast:  { max: 2, n: ['Gleißender Stoß', 'Tiefer Stoß'], d: 'Stoß: +40 % Schaden, größer' },
  dome:   { max: 2, n: ['Große Kuppel', 'Große Kuppel'], d: 'Kuppel: größer, 6 s länger' },
  bless:  { max: 2, n: ['Reicher Segen', 'Reicher Segen'], d: 'Segen heilt 60 % mehr' },
  haste:  { max: 2, n: ['Klarer Geist', 'Klarer Geist'], d: 'Fähigkeiten 15 % öfter' },
  torch:  { max: 2, n: ['Lichtträger', 'Schattenträger'], d: 'Eigenes Feld um den Helden' },
  skin:   { max: 2, n: ['Dämmerhaut', 'Dämmerhaut'], d: 'Tageszeit schadet 40 % weniger' },
  build:  { max: 1, n: ['Baumeister', 'Baumeister'], d: 'Bauten kosten 20 % weniger' },
  lead:   { max: 2, n: ['Anführer', 'Anführer'], d: 'Truppen beim Helden: +15 % Schaden' }
};
const XP = { folk: 5, blade: 10, archer: 12, breaker: 20, rider: 28, guard: 22, titan: 130, nyra: 0, morva: 0, corvin: 200, wolf: 14, dragon: 160, kraken: 110, worm: 90, chest: 0, hare: 15, tower: 22, camp: 60, hero: 70, base: 0 }, MAXLVL = 10;
const xpFor = l => 45 + 30 * l;      // Erfahrung bis zur nächsten Stufe
const pk = (e, k) => (e && e.pk && e.pk[k]) || 0;
// Schwierigkeit: Leicht, Mittel, Schwer. inc: Einkommen des Gegners, plus: Einkommen des Spielers, dmg: Schaden des Gegners,
// sky: Schaden der falschen Tageszeit am Spieler, xp: Erfahrung des Gegnerhelden, army/camps: Obergrenzen, think: Sekunden je Entscheidung
const EASE = [
  { inc: .4, plus: 1.35, dmg: .6, sky: .55, xp: .4, army: 9, camps: 3, think: 3, first: 340, wave: 5, up: false },
  { inc: .7, plus: 1.15, dmg: .8, sky: .8, xp: .7, army: 17, camps: 5, think: 1.6, first: 170, wave: 7, up: true },
  { inc: 1.2, plus: 1, dmg: 1, sky: 1, xp: 1, army: 26, camps: 9, think: .6, first: 0, wave: 6, up: true },
  { inc: 1.15, plus: 1.15, dmg: 1, sky: 1, xp: 1, army: 26, camps: 9, think: 1, first: 100, wave: 7, up: true }   // Duell: für beide Seiten dieselben Werte
];
const easeNow = () => rise() || EASE[G.diff];   // für dmg, sky und plus: in der zweiten Hälfte der Kampagne gilt RISE (saga.js)
const UPCOST = [90, 150, 220], TELE = 4, RESERVE = 10;

let stage = null;                    // Regie für Vorspann und Schlussszene: {sun, wave: {x, y, r, s}, split}
let G = null, byId = new Map(), auras = [], emit = () => {};   // emit(art, daten): Hinweis an die Anzeige

const isS = e => e.k === 'base' || e.k === 'camp' || e.k === 'tower';
const isC = e => e.k === 'base' || e.k === 'camp';
const live = e => !!e && e.hp > 0 && !e.dead;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const players = () => G.team ? [0, 1, 2, 3] : [0, 1];
const heroOf = p => G.ents.find(e => e.k === 'hero' && isOf(e, p));
const baseOf = p => G.ents.find(e => e.k === 'base' && isOf(e, p));
const homeOf = p => baseOf(p) || (G.team ? baseOf(p ^ 2) : undefined);   // fällt das eigene Basislager, hilft das des Partners
const armyOf = p => G.ents.filter(e => isOf(e, p) && !isS(e) && e.k !== 'hero');
const heroesOf = s => players().filter(p => (p & 1) === s).map(heroOf).filter(Boolean);
const closest = (l, e) => l.reduce((a, q) => !a || dist(q, e) < dist(a, e) ? q : a, null);
const capU = () => G.team ? 24 : CAP;   // zu viert weniger je Spieler, damit Handys mitkommen

function newGame(diff, map = 0, o = {}) {
  loadMap(map); const mi = o.mi ?? -1, M = MISSIONS[mi];
  G = { t: 0, nid: 1, diff, ents: [], shots: [], zones: [], links: [], comps: {}, lvl: [0, 0, 0], kills: [0, 0, 0], lost: [0, 0, 0], map, seed: o.seed ?? Math.random() * 3000 | 0, duel: !!o.duel, guest: !!o.guest, team: !!o.team, bots: {}, star: null, starN: 0, me: o.me || 0, pl: o.pl ?? (o.me || 0), off: o.off ?? (o.me ? 60 : 0), mi, first: M && M.first, curse: M && M.curse || null, razed: { camp: 0, tower: 0 }, tamed: false, zen: null, titanAt: 0, net: 0, ai: [{}, {}, {}, {}], over: null };
  if (G.team) G.lvl = [0, 0, 0, 0, 0];
  if (M && M.saga >= 0) { G.day = M.day; G.me = G.pl = M.me; G.off = M.off ?? 60; const p = MAP.home[M.me]; if (p) { const b = addStruct('base', M.me, ...p); b.prog = 1; b.hp = b.mx; b.store = 180; } add('hero', M.me, p ? p[0] + (M.me ? -130 : 130) : 0, p ? p[1] : 0); index(); sagaSetup(M, o.hero); return; }
  for (const p of players()) {
    const s = p & 1, m = p >> 1, [x, y] = G.team ? MAP.starts[s][m] : MAP.home[s], d = s ? -1 : 1;
    const b = addStruct('base', s, x, y, -1, m); b.prog = 1; b.hp = b.mx; b.store = 160;
    add('hero', s, x + d * 130, y, m);
    add('blade', s, x + d * 110, y - 70, m); add('blade', s, x + d * 110, y + 70, m);
  }
  SOURCES.forEach((p, i) => { const n = MAP.guards[i] || 0; for (let j = 0; j < n; j++) { const a = j / n * 6.283 + 1.57, g = add('guard', 2, p[0] + Math.cos(a) * 75, p[1] + Math.sin(a) * 50); g.hx = g.x; g.hy = g.y; } });
  titanSleep(); if (MAP.big) wildSetup();
  if (M && M.strong) { const b = baseOf(1 - G.me); b.st = 1; b.store = 300; b.mx += 600; b.hp = b.mx; for (let i = 0; i < 3; i++) add(i % 2 ? 'archer' : 'blade', 1 - G.me, b.x + (G.me ? 150 : -150), 820 + i * 40); }
  index(); network(0);
}
function titanSleep() { if (!MAP.titan) return; const [x, y] = MAP.titan, e = add('titan', 2, x, y); e.hx = x; e.hy = y; }
function adopt(g) {                  // Spielstand übernehmen, auch aus der ersten Version
  G = g; G.map ??= 3; G.seed ??= 1; G.star ??= null; G.starN ??= 0; G.me ??= 0; G.pl ??= G.me; G.bots ??= {}; G.off ??= 0; G.mi ??= -1; G.razed ??= { camp: 0, tower: 0 }; G.titanAt ??= 0; if (!G.ents.some(e => e.k === 'titan') && !G.titanAt) G.titanAt = 30; for (const k of ['lvl', 'kills', 'lost']) G[k][2] ??= 0;
  loadMap(G.map); if (G.sg && G.sg.holes) freeze(); for (const e of G.ents) if (e.k === 'hero') initHero(e);
  index(); network(0);
}
function initHero(e) { e.xp ??= 0; e.lv ??= 1; e.pend ??= 0; e.pk ??= {}; e.offer ??= null; if (e.ab) e.ab[3] ??= 0; }
function add(k, s, x, y, b) {
  const u = s === 1 && k !== 'corvin' && rise(), m = k === 'hero' ? 1 : (1 + .2 * G.lvl[lvlAt(s, b)]) * (u ? u.tough : 1), hp = Math.round(DEF[k].hp * m);
  const e = { id: G.nid++, k, s, x, y, hp, mx: hp, cd: 0, o: null, tg: 0, scan: 0, f: s ? -1 : 1, hit: -99 }; if (b) e.b = 1;
  if (k === 'hero') { e.bq = []; e.ab = [0, 0, 0, 0]; initHero(e); }
  G.ents.push(e); byId.set(e.id, e); return e;
}
function addStruct(k, s, x, y, src = -1, b) {
  const e = { id: G.nid++, k, s, x, y, hp: DEF[k].hp * .2, mx: DEF[k].hp, cd: 0, tg: 0, prog: 0, on: false, src, store: k === 'tower' ? 0 : 25, q: [], hit: -99, comp: 0 }; if (b) e.b = 1;
  G.ents.push(e); byId.set(e.id, e); return e;
}
function index() { byId = new Map(G.ents.map(e => [e.id, e])); }

/* ---------- Tag und Nacht ---------- */
const SKY = ['eclipse', 'moon', null], ECL = [20, 38], MOON = -.25;
const skyOf = n => n < 1 || G.day !== undefined || MAP.old ? null : SKY[(n - 1 + G.seed) % 3];   // Himmelsereignis im n-ten Zyklus
const cyc = () => (G.t + G.off) % CYCLE.len, cycN = () => (G.t + G.off) / CYCLE.len | 0;   // Wer die Nacht spielt, beginnt bei Nacht
/* Wetter: liegt immer außerhalb der Himmelsereignisse */
function wxOf(n) {
  if (n < 1 || MAP.old) return null; const k = skyOf(n), alt = ((n - 1 + G.seed) / 3 | 0) % 2;
  return k === 'eclipse' ? { k: alt ? 'fog' : 'storm', a: 62, b: 97 } : k === 'moon' ? { k: alt ? 'fog' : 'rain', a: 4, b: 36 } : alt ? { k: 'storm', a: 62, b: 97 } : { k: 'fog', a: 28, b: 60 };
}
function wxNow() {
  if (G.sg) { const k = MISSIONS[G.mi].wx, p = G.t % 90; return !k || p < 42 ? null : p < 50 ? { k, wait: 50 - p } : { k, left: 90 - p, p: p - 50 }; }
  const w = wxOf(cycN()), p = cyc(); return !w || p < w.a - 8 || p > w.b ? null : p < w.a ? { k: w.k, wait: w.a - p } : { k: w.k, left: w.b - p, p: p - w.a }; }
const flash = () => { const w = wxNow(); return !!w && w.k === 'storm' && !w.wait && w.p % 4.5 < 1; };
const raining = () => { const w = wxNow(); return !!w && w.k === 'rain' && !w.wait; };
function sunAt(t) {                  // wirkliche Helligkeit: Himmel, Blitze und Zenit des Taghelden
  if (stage) return stage.sun; let v = baseSun(t); if (flash()) v = Math.max(v, .9);
  const z = G.zen; if (z && t < z.b) v += (1 - v) * clamp(Math.min((t - z.a) / .7, (z.b - t) / .7), 0, 1);
  return v;
}
function baseSun(t) {                // 1 = heller Tag, -1 = tiefe Nacht
  t += G.off;
  const v = plainSun(t - G.off), ev = skyOf(t / CYCLE.len | 0), p = t % CYCLE.len;
  if (ev === 'eclipse' && p > ECL[0] && p < ECL[1]) return Math.min(v, 1 - 2 * Math.min(1, (p - ECL[0]) / 2.5, (ECL[1] - p) / 2.5));
  return ev === 'moon' ? Math.max(v, MOON) : v;
}
function skyNow() {                  // {k, wait} vor dem Ereignis, {k, left} währenddessen
  const p = cyc(), k = skyOf(cycN()); if (!k) return null;
  const [a, b] = k === 'eclipse' ? ECL : [CYCLE.day + 5, CYCLE.len - 5];
  return p < a - 14 || p > b ? null : p < a ? { k, wait: a - p } : { k, left: b - p };
}
function plainSun(t) {
  const f = sagaSky(t); if (f) { const q = clamp(Math.min(t - f.a, f.b - t) / 2, 0, 1), k = G.sg.sky; G.sg.sky = null; const v = plainSun(t); G.sg.sky = k; return v + (f.v - v) * q; }
  t += G.off;
  if (G.day !== undefined) { const a0 = Math.abs(t % CYCLE.len - 25), a = G.sg.c ? Math.min(a0, CYCLE.len - a0) : a0, h = G.day / 2; return !G.day ? -1 : a < h ? 1 : a < h + 10 ? Math.cos((a - h) / 10 * Math.PI) : -1; }   // Kampagne: Der Tag wächst mit jedem Splitter
  const p = t % CYCLE.len, a = CYCLE.day, b = a + CYCLE.dusk, c = b + CYCLE.night;
  if (p < a) return 1;
  if (p < b) return Math.cos((p - a) / CYCLE.dusk * Math.PI);
  if (p < c) return -1;
  return -Math.cos((p - c) / CYCLE.dawn * Math.PI);
}
function phaseLeft(t) {              // Sekunden bis zum Wechsel zwischen Tag und Nacht
  if (G.day !== undefined) { if (!G.day || G.day >= 200) return Infinity; const p = (t + G.off) % CYCLE.len, h = G.day / 2 + 5; if (G.sg.c && p > CYCLE.len + 25 - h) return CYCLE.len + 25 + h - p; return p < 25 - h ? 25 - h - p : p < 25 + h ? 25 + h - p : CYCLE.len + 25 - h - p; }
  const p = (t + G.off) % CYCLE.len, m = CYCLE.day + CYCLE.dusk / 2, n = CYCLE.len - CYCLE.dawn / 2;
  return p < m ? m - p : p < n ? n - p : CYCLE.len + m - p;
}
function lightAt(x, y) {             // Tageslicht plus Lichtfelder minus Schattenfelder
  if (G.sg && G.sg.creep && x < G.sg.creep.x) return -3;
  let d = 0, n = 0;
  for (const a of auras) {
    const q = Math.hypot(a.x - x, a.y - y); if (q >= a.r) continue;
    const v = Math.min(1, (a.r - q) / (a.r * .12)) * (a.p || 1);
    if (a.s) n = Math.max(n, v); else d = Math.max(d, v);
  }
  let sun = sunAt(G.t); const t = terrAt(x, y);
  if (t === WOOD || (G.sg && G.sg.clouds && cloudAt(x, y))) sun = Math.min(sun, 0); else if (t === GLOW) sun = Math.max(sun, 0);   // Waldschatten, Kristallschein
  return sun + d - n;
}
function fieldAt(s, x, y) { let v = 0; for (const a of auras) if (a.s === s) v = Math.max(v, Math.min(1, (a.r - Math.hypot(a.x - x, a.y - y)) / (a.r * .2))); return Math.max(0, v); }
function bloomAt(x, y) {             // 1 = blüht, 0 = tot. Felder der Gebäude überstimmen die Tageszeit
  if (G.sg && G.sg.creep && x < G.sg.creep.x) return 0;
  let d = 0, n = 0;
  for (const a of auras) { const q = Math.hypot(a.x - x, a.y - y); if (q >= a.r) continue; const v = Math.min(1, (a.r - q) / (a.r * .2)); if (a.s) n = Math.max(n, v); else d = Math.max(d, v); }
  const v = clamp(.5 + .6 * (sunAt(G.t) * (1 - Math.max(d, n)) + d - n), 0, 1); if (!G.curse) return v;
  const c = Math.min(...G.curse.map(c => Math.hypot(c[0] - x, c[1] - y)));   // verfluchter Wald lebt nur in deinem Licht
  return Math.min(v, Math.max(d, clamp((c - 150) / 90, 0, 1)));
}
const comfort = e => (e.s ? -1 : 1) * lightAt(e.x, e.y);   // unter -0,3: Schaden, über 0,3: Erholung

/* ---------- Energienetz ---------- */
function network(dt) {
  const st = G.ents.filter(e => isS(e) && e.hp > 0), links = [];
  st.forEach(e => e.comp = 0);
  const adj = new Map(st.map(e => [e, []]));
  for (let i = 0; i < st.length; i++) for (let j = i + 1; j < st.length; j++) {
    const a = st[i], b = st[j];
    if (a.s === b.s && a.prog >= 1 && b.prog >= 1 && dist(a, b) <= LINK) { links.push([a.id, b.id]); adj.get(a).push(b); adj.get(b).push(a); }
  }
  G.links = links; G.comps = {};
  let n = 0;
  for (const e of st) {
    if (e.comp || e.prog < 1) continue;
    const c = [], stack = [e]; e.comp = ++n;
    while (stack.length) { const q = stack.pop(); c.push(q); for (const o of adj.get(q)) if (!o.comp) { o.comp = n; stack.push(o); } }
    flow(c, n, dt);
  }
  auras = [];
  const wx = wxNow(), mist = wx && wx.k === 'fog' && !wx.wait ? .75 : 1;   // Nebel verkleinert alle Felder
  for (const e of st) if (e.on && !e.gd) { const u = TOWUP[e.up]; auras.push({ s: e.s, x: e.x, y: e.y, r: (u ? u.aura : DEF[e.k].aura) * mist, p: u && u.power || 1, b: u ? u.aura : DEF[e.k].aura }); }
  for (const e of G.ents) if (e.k === 'hero' && !e.dead && (pk(e, 'torch') || (G.sg && !e.s))) auras.push({ s: e.s, x: e.x, y: e.y, r: ((G.sg && !e.s ? (G.sh ? 200 : 150) : 70) + (G.sg ? 40 : 60) * pk(e, 'torch')) * mist, h: e.id });
  for (const e of G.ents) if (e.lamp && live(e)) auras.push({ s: 0, x: e.x, y: e.y, r: e.lamp, p: 1.5, h: e.id });   // Laternenträger
  for (const z of G.zones) auras.push({ s: z.s, x: z.x, y: z.y, r: z.r, p: z.p });
}
function flow(c, n, dt) {
  const camps = c.filter(isC), s = c[0].s, mult = s !== G.me ? EASE[G.diff].inc : easeNow().plus;
  let rate = 0, use = 0;
  for (const e of c) {
    use += DEF[e.k].up + (TOWUP[e.up] ? TOWUP[e.up].up : 0);
    const bot = G.bots[plr(e)], g = e.k === 'base' || e.src >= 0 || e.gd ? genOf(e) * (bot === undefined ? mult : EASE[bot].inc) : 0;
    rate += g; if (G.rec) G.rec.ess[s] += g * dt; if (isC(e)) e.store = Math.min(capOf(e), e.store + g * dt);
  }
  if (camps.length) {
    for (const e of camps) e.store = Math.max(0, e.store - use * dt / camps.length);
    // Ausgleich zwischen den Lagern, je Lager höchstens 7 Energie pro Sekunde
    const sum = camps.reduce((a, e) => a + e.store, 0), cap = camps.reduce((a, e) => a + capOf(e), 0);
    const mv = camps.map(e => clamp(sum / cap * capOf(e) - e.store, -7 * dt, 7 * dt));
    const inn = mv.reduce((a, v) => a + Math.max(0, v), 0), out = -mv.reduce((a, v) => a + Math.min(0, v), 0), m = Math.min(inn, out);
    camps.forEach((e, i) => { if (m > 0) e.store += mv[i] > 0 ? mv[i] * m / inn : mv[i] * m / out; });
  }
  let any = false;
  for (const e of camps) { e.on = e.on ? e.store > .2 : e.store > 3; any = any || e.on; }
  for (const e of c) if (e.k === 'tower') e.on = any && !(e.mute > G.t);
  G.comps[n] = { s, rate: rate - use, ids: camps.map(e => e.id) };
}
function avail(comp) { const c = G.comps[comp]; return c ? c.ids.reduce((a, i) => a + Math.max(0, (byId.get(i)?.store || 0) - RESERVE), 0) : 0; }
function pay(comp, cost) {
  const a = avail(comp); if (a < cost) return false;
  for (const i of G.comps[comp].ids) { const e = byId.get(i); if (e) e.store -= Math.max(0, e.store - RESERVE) * cost / a; }
  if (G.rec) G.rec.spent[G.comps[comp].s] += cost; return true;
}
const purse = p => { const b = homeOf(p); return b ? avail(b.comp) : 0; };

/* ---------- Bauen, Ausbilden, Teleport ---------- */
function snapSrc(k, x, y) {
  if (k === 'camp') for (let i = 0; i < SOURCES.length; i++) if (Math.hypot(SOURCES[i][0] - x, SOURCES[i][1] - y) < 95) return { x: SOURCES[i][0], y: SOURCES[i][1], src: i };
  return { x, y, src: -1 };
}
function canPlace(k, s, x, y) {      // leerer Text = erlaubt
  if (x < 60 || y < 80 || x > W - 60 || y > H - 50) return 'Zu nah am Kartenrand';
  if (ice0[cellOf(x, y)]) return 'Auf dem Eis kann man nicht bauen';
  const t = terrAt(x, y); if (wall(t) || t === RIVER || t === BRIDGE) return t === ROCK ? 'Auf Felsen kann man nicht bauen' : 'Im Wasser kann man nicht bauen';
  if (k === 'camp' && G.ents.some(e => e.k === 'guard' && Math.hypot(e.hx - x, e.hy - y) < 190)) return 'Besiege zuerst die Wächter';
  if (k === 'tower') for (const q of SOURCES) if (Math.hypot(q[0] - x, q[1] - y) < 85) return 'Die Quelle braucht Platz für ein Lager';
  for (const e of G.ents) if (isS(e)) {
    const d = Math.hypot(e.x - x, e.y - y);
    if (e.s !== s && d < 200) return 'Zu nah am Gegner';
    if (d < (k === 'camp' && isC(e) ? 230 : 85)) return 'Zu nah an einem Gebäude';
  }
  return '';
}
function train(camp, k) {
  const p = plr(camp), n = armyOf(p).length + G.ents.reduce((a, e) => a + (isOf(e, p) && e.q ? e.q.length : 0), 0);
  if (!camp.on || camp.prog < 1) return 'Dieses Lager hat keine Energie';
  if (n >= capU()) return 'Höchstens ' + capU() + ' Einheiten';
  if (k === 'rider' && !st(camp)) return 'Dafür braucht das Lager Stufe 2';
  if (camp.q.length >= 5) return 'Die Warteschlange ist voll';
  if (!pay(camp.comp, DEF[k].cost)) return 'Zu wenig Essenz in diesem Netz';
  camp.q.push({ k, t: DEF[k].time }); return '';
}
function buildCost(k, h) { return Math.round(DEF[k].cost * (h && pk(h, 'build') ? .8 : 1) * (h && !h.s && G.sh >= 2 ? .8 : 1)); }
function stageUp(e) {
  const S = STAGE[e.k], n = st(e);
  if (n >= 2) return 'Höchste Stufe erreicht';
  if (e.upk) return 'Der Ausbau läuft schon';
  if (!e.on || e.prog < 1) return 'Dieses Lager hat keine Energie';
  if (!pay(e.comp, S.cost[n])) return 'Zu wenig Essenz in diesem Netz';
  e.upk = 'stage'; e.upt = S.time; return '';
}
function towerUp(e, k) {
  if (e.up || e.upk) return 'Dieser Turm ist schon ausgebaut';
  if (!e.on) return 'Dieser Turm hat keine Energie';
  if (!pay(e.comp, TOWUP[k].cost)) return 'Zu wenig Essenz in diesem Netz';
  e.upk = k; e.upt = TOWUP[k].time; return '';
}
/* ---------- Erfahrung ---------- */
function gain(h, n) {
  if (G.guest || !h || h.lv >= MAXLVL) return; h.xp += n * (h.s === G.me ? (G.sg ? .6 : 1) : EASE[G.diff].xp);
  while (h.lv < MAXLVL && h.xp >= xpFor(h.lv)) { h.xp -= xpFor(h.lv); h.lv++; h.pend++; h.mx += 15; if (!h.dead) h.hp += 15; if (h.lv === 5) note(h.s, 'five'); emit('level', { x: h.x, y: h.y, s: h.s, p: plr(h) }); }
  offer(h);
}
function offer(h) {
  if (G.guest || !h.pend || h.offer) return;
  const l = Object.keys(PERKS).filter(k => pk(h, k) < PERKS[k].max), a = l.splice(Math.random() * l.length | 0, 1)[0], b = l[Math.random() * l.length | 0]; h.offer = [a, b];
}
function choose(h, i) {
  const k = h.offer && h.offer[i]; if (!k) return; h.pk[k] = pk(h, k) + 1; h.pend--; h.offer = null;
  if (k === 'life') { h.mx += 100; if (!h.dead) h.hp += 100; } G.net = 0; offer(h);
}
function upgrade(p) {
  const l = lvlOf(p), b = homeOf(p);
  if (l >= 3) return 'Höchste Stufe erreicht';
  if (!b || !pay(b.comp, UPCOST[l])) return 'Zu wenig Essenz';
  G.lvl[lvlAt(p & 1, p > 1)]++;
  for (const e of armyOf(p)) { const m = Math.round(DEF[e.k].hp * power(e)); e.hp += m - e.mx; e.mx = m; }
  return '';
}
const nearCamp = c => G.ents.filter(e => !isS(e) && plr(e) === plr(c) && live(e) && dist(e, c) < 210);
function teleport(a, b) {
  const u = nearCamp(a);
  if (!u.length) return 'Keine Einheiten am Lager';
  if (!a.on || !b.on) return 'Beide Lager brauchen Energie';
  if (!pay(a.comp, u.length * TELE)) return 'Zu wenig Essenz'; if (G.rec) G.rec.tele[a.s] += u.length;
  emit('tele', { x: a.x, y: a.y, s: a.s, p: plr(a) }); emit('tele', { x: b.x, y: b.y, s: a.s, p: plr(a) });
  u.forEach((e, i) => { const q = spot(i, 1); e.x = b.x + (e.s ? -70 : 70) + q[0]; e.y = b.y + 30 + q[1]; [e.x, e.y] = freeSpot(e.x, e.y); e.o = null; e.tg = 0; if (e.bq) e.bq = []; });
  return '';
}

/* ---------- Befehle ---------- */
const spot = (i, m) => { const r = 27 * Math.sqrt(i) * m, a = i * 2.4; return [Math.cos(a) * r, Math.sin(a) * r * .8]; };
function order(units, o) {           // o: {t:'move'|'go'|'atk', x, y, id}. 'go' beachtet unterwegs keine Gegner
  units.forEach((e, i) => {
    const q = spot(i, 1);
    if (o.t === 'atk') { const t = byId.get(o.id); if (t && t.k === 'kraken' && DEF[e.k].range < 60) return; e.o = { t: 'atk', id: o.id }; }   // im Wasser trifft ihn nur der Fernkampf
    else if (gateAt(o)) e.o = { t: 'go', ...gateAt(o) };   // Steintor: alle gehen genau hinein
    else { const [x, y] = freeSpot(clamp(o.x + q[0], 20, W - 20), clamp(o.y + q[1], 30, H - 20)); e.o = { t: o.t, x, y }; }
    e.tg = 0; if (e.bq) e.bq = [];
  });
}
function haven(e) {                  // nächstes leuchtendes eigenes Lager
  let b = null, bd = 1e9;
  for (const c of G.ents) if (isC(c) && c.s === e.s && c.on && c.hp > 0) { const d = dist(c, e); if (d < bd) { bd = d; b = c; } }
  return b || homeOf(plr(e));
}
function retreat(units) {
  const g = new Map(); for (const e of units) { const h = haven(e); if (h) (g.get(h) || g.set(h, []).get(h)).push(e); }
  for (const [h, u] of g) order(u, { t: 'go', x: h.x + (h.s ? -75 : 75), y: h.y + 35 });
}
function cast(h, i) {
  const A = ABIL[i], a = { ...A, r: A.r * (1 + (i === 0 ? .15 * pk(h, 'blast') : i === 1 ? .2 * pk(h, 'dome') : 0)), cd: A.cd * (1 - .15 * pk(h, 'haste')) }; if (!live(h)) return 'Dein Held kehrt gerade zurück';
  if (h.lv < (A.lv || 0) && !(G.sh >= 3)) return 'Erst ab Heldenstufe ' + A.lv;
  if (h.ab[i] > 0) return 'Noch nicht bereit';
  const near = G.ents.filter(e => live(e) && dist(e, h) < a.r + (isS(e) ? DEF[e.k].r : 0));
  if (i === 0) {
    const f = near.filter(e => e.s !== h.s && !dormant(e)); if (!f.length) return 'Kein Gegner in Reichweite';
    f.forEach(e => e.hm ? (e.daze = G.t + 7, emit('daze', e)) : hurt(e, (isS(e) ? 45 : 60) * (1 + .4 * pk(h, 'blast')), h.s));
  } else if (i === 1) {
    const b = homeOf(plr(h)); if (b ? !pay(b.comp, a.cost) : !G.sg) return 'Zu wenig Essenz';
    G.zones.push({ s: h.s, x: h.x, y: h.y, r: a.r, end: G.t + a.dur + 6 * pk(h, 'dome') });
  } else if (i === 3) {              // Zenit: Tag ruft die Sonne. Erlöschen: Nacht löscht die Türme ringsum
    const t = near.filter(e => e.k === 'tower' && e.s !== h.s && e.on); if (h.s && !t.length) return 'Kein leuchtender Turm in der Nähe';
    if (!h.s && baseSun(G.t) > .5) return 'Die Sonne scheint schon';
    const b = homeOf(plr(h)); if (b ? !pay(b.comp, a.cost) : !G.sg) return 'Zu wenig Essenz';
    if (h.s) t.forEach(e => { e.mute = G.t + a.dur; }); else G.zen = { a: G.t, b: G.t + a.dur }; G.net = 0;
  } else near.filter(e => e.s === h.s && !isS(e)).forEach(e => { e.hp = Math.min(e.mx, e.hp + 90 * (1 + .6 * pk(h, 'bless'))); emit('heal', { x: e.x, y: e.y, s: h.s }); });
  h.ab[i] = a.cd; if (G.rec) G.rec.cast[h.s]++; emit('cast', { i, x: h.x, y: h.y, s: h.s, r: a.r, p: plr(h) }); return '';
}

/* ---------- Kampf ---------- */
function hurt(e, d, by) {
  if (!live(e) || e.hm || G.over !== null || (e.k === 'titan' && by === e.s) || (WILD[e.k] && !wildOpen(e))) return;
  if (shielded(e)) return emit('shield', e);
  if (G.guest) { e.hp = Math.max(1, e.hp - d); e.hit = G.t; emit('hit', { e }); return; }   // Verluste meldet nur der Gastgeber
  if (by === 1 - G.me && e.s === G.me) d *= easeNow().dmg;
  if (by === 2 && MAP.big && e.s === G.me) d *= EASE[G.diff].dmg;
  const R = G.rec; if (R && by < 2 && by !== e.s) R.dmg[by] += Math.min(d, e.hp);
  e.hp -= d; e.hit = G.t; emit('hit', { e }); if (e.k === 'titan' || e.k === 'dragon') { if (e.k === 'dragon' && !(e.awake > G.t)) emit('roar', { x: e.x, y: e.y, s: 2 }); e.awake = G.t + 9; }
  if (e.hp > 0) return;
  if (e.k === 'titan' && e.s === 2 && by < 2) { // bezwungen: folgt dem Sieger für eine Weile
    const lead = closest(heroesOf(by), e); e.s = by; if (lead && lead.b) e.b = 1; e.hp = e.mx * .7; e.till = G.mi === 3 && by === G.me ? 1e9 : G.t + ALLY; e.o = null; e.tg = 0;   // in der Steinhirsch-Partie bleibt er
    for (const u of G.ents) { if (u.tg === e.id) u.tg = 0; if (u.s === by && u.o && u.o.t === 'atk' && u.o.id === e.id) u.o = null; } G.shots = G.shots.filter(p => !(p.to === e.id && p.s === by));   // die eigene Truppe lässt von ihm ab
    G.kills[by]++; heroesOf(by).forEach(h => gain(h, XP.titan)); if (by === G.me) G.tamed = true; note(by, 'tame'); emit('tamed', { x: e.x, y: e.y, s: by, p: plr(e) }); return;
  }
  if (WILD[e.k]) wildDown(e, by);
  if (e.k === 'titan') G.titanAt = G.t + SLEEP;
  if (by === G.me && e.s !== by && G.razed[e.k] !== undefined) G.razed[e.k]++;
  emit('die', { x: e.x, y: e.y, s: e.s, k: e.k });
  if (by !== e.s) { G.kills[by]++; if (by < 2) for (const h of heroesOf(by)) gain(h, XP[e.k] * (dist(h, e) < 500 ? 1 : .4)); }
  if (e.k === 'guard' && by < 2) { const h = closest(heroesOf(by), e), b = homeOf(h ? plr(h) : by); if (b) b.store = Math.min(capOf(b), b.store + 15); }
  if (!isS(e)) G.lost[e.s]++;
  if (R) {
    if (e.k === 'guard' && by < 2) R.guard[by]++;
    if (e.k === 'hero') { R.hdie[e.s]++; note(e.s, 'hero'); }
    if (isS(e)) { const q = R.st.find(q => q.i === e.id); if (q) q.b = G.t; if (e.k !== 'base') R.fell[e.s][e.k]++; if (e.k === 'camp' && q) note(e.s, 'gone'); }
  }
  if (e.k === 'hero') { e.hp = 0; e.dead = true; e.rt = Math.min(30, 12 + G.t / 60); e.o = null; e.bq = []; e.tg = 0; }
  if (e.k === 'base' && G.team && G.ents.some(q => q.k === 'base' && q.s === e.s && live(q))) emit('fell', { x: e.x, y: e.y, s: e.s, p: plr(e) });   // im Team zählt erst das zweite Basislager
  else if (e.k === 'base') { G.over = 1 - e.s; sample(); emit('over', { win: G.over }); }
}
const shielded = e => e.k === 'base' && G.mi >= 0 && !!MISSIONS[G.mi].shield && !G.tamed && e.s !== G.me || e.k === 'corvin' && (e.inv > G.t || G.ents.some(q => q.gd && isS(q) && q.hp > 0));   // Schattenschild, bis der Steinhirsch bezwungen ist
const dormant = e => e.s === 2 && (e.k === 'titan' ? !(e.awake > G.t) : !!WILD[e.k] && !wildSeen(e));   // schläft und wird nicht von selbst angegriffen
const rangeOf = e => DEF[e.k].range + (e.k === 'hero' ? 30 * pk(e, 'reach') : 0);
const reach = (e, t) => rangeOf(e) + DEF[t.k].r + (isS(e) ? DEF[e.k].r * .5 : 0);
function strike(e, t) {
  const D = DEF[e.k]; let m = 1;
  if (e.k === 'hero') m += .25 * pk(e, 'might') + (G.sh >= 5 && !e.s ? .3 : 0);
  else if (!isS(e) && e.s < 2) { m = power(e); const h = heroOf(plr(e)); if (pk(h, 'lead') && live(h) && dist(h, e) < 280) m *= 1 + .15 * pk(h, 'lead'); }
  const bot = G.bots[plr(e)]; if (bot !== undefined && t.s < 2) m *= EASE[bot].dmg;   // Mitspieler, die der Computer führt
  if (e.s < 2 && G.boon && G.boon[e.s] > G.t && !isS(e)) m *= 1.25;   // Drachenfeuer
  if (e.pa) m *= 2.4;                // Streifen im Wald: ein offener Kampf lohnt nicht
  const dmg = D.dmg * m * (isS(t) ? (D.struct || 1) : 1);
  e.cd = D.cd; if (!isS(e)) { e.f = t.x < e.x ? -1 : 1; e.sw = G.t; }
  if (e.k === 'dragon' || e.k === 'kraken') wildStrike(e, t, dmg);
  else if (D.range > 60 && e.k !== 'worm') G.shots.push({ x: e.x, y: e.y - (isS(e) ? 60 : 20), to: t.id, dmg, s: e.s, big: e.k === 'hero' || isS(e) });
  else if (e.k === 'titan') { for (const u of G.ents) if (u.s !== e.s && live(u) && dist(u, t) < 70) hurt(u, u === t ? dmg : dmg * .5, e.s); emit('stomp', { x: t.x, y: t.y, s: e.s }); }
  else { hurt(t, dmg, e.s); emit('slash', { x: t.x, y: t.y - 12, s: e.s }); }
}
function seek(e, range) {
  let b = null, bv = 1e9; if (e.pa && !e.al) return null;   // Streifen kämpfen erst, wenn sie jemanden entdeckt haben
  for (const t of G.ents) {
    if (t.s === e.s || !live(t) || t.hm || dormant(t) || (t.bk && !t.on) || (t.pa && !t.al) || (t.k === 'kraken' && DEF[e.k].range < 60)) continue;   // kaltes Leuchtfeuer lockt niemanden
    const d = dist(e, t) - DEF[t.k].r; if (d > range) continue;
    const v = d + (e.k === 'breaker' ? (isS(t) ? 0 : 400) : isS(t) ? 120 : 0);
    if (v < bv) { bv = v; b = t; }
  }
  return b;
}
function drag(e) {                   // Fluss bremst. Im Dunkeln wird er zum Moor: das liegt der Nacht, das klare Wasser dem Tag
  const t = terrAt(e.x, e.y); if (t === WOOD) return .85; if (t !== RIVER) return 1;
  const moor = lightAt(e.x, e.y) < 0; return (e.s === 2 || moor === (e.s === 1) ? .62 : .42) * (raining() ? .65 : 1) * (1 + .25 * pk(e, 'swift'));
}
function walk(e, x, y, dt) {
  const far = Math.hypot(x - e.x, y - e.y), v = DEF[e.k].speed * (G.sg && e.k === 'hero' && e.s === G.me && MISSIONS[G.mi].pace ? .72 : 1) * (e.slow || 1) * (1 + .15 * pk(e, 'swift')) * dt * drag(e);
  if (far <= v || (far < 34 && blocked(x, y))) { if (!blocked(x, y)) { e.x = x; e.y = y; } return true; }
  if (!e.wp || G.t > e.wt || e.wx !== x || e.wy !== y) { e.wp = waypoint(e.x, e.y, x, y); e.wt = G.t + .3; e.wx = x; e.wy = y; }
  let dx = e.wp[0] - e.x, dy = e.wp[1] - e.y; const d = Math.hypot(dx, dy); if (d <= v) { e.wt = 0; if (d < .01) return false; }
  const mvx = dx / d * Math.min(d, v), mvy = dy / d * Math.min(d, v);
  if (!blocked(e.x + mvx, e.y + mvy)) { e.x += mvx; e.y += mvy; } else if (!blocked(e.x + mvx, e.y)) e.x += mvx; else if (!blocked(e.x, e.y + mvy)) e.y += mvy; else e.wt = 0; if (Math.abs(dx) > 2) e.f = dx < 0 ? -1 : 1; e.mv = G.t; return false;
}

function step(dt) {
  if (!G || G.over !== null) return;
  if (!G.rec) startRec(); if (G.t >= G.rec.nx) sample();
  G.t += dt; index();
  G.net -= dt; if (G.net <= 0) { network(.25 - Math.min(0, G.net)); G.net = .25; }
  G.zones = G.zones.filter(z => z.end > G.t);
  for (const a of auras) if (a.h) { const h = byId.get(a.h); if (h) { a.x = h.x; a.y = h.y; } }
  if (G.sg) { sagaStep(dt); if (G.over !== null) return; } else if (!G.guest) stars(); if (!G.guest && G.titanAt && G.t > G.titanAt) { G.titanAt = 0; titanSleep(); }
  if (G.mi >= 0 && G.t > 1 && (G.chk = (G.chk || 0) - dt) <= 0) { G.chk = .5; const [a, b] = MISSIONS[G.mi].goal(); if (a >= b) { G.over = G.me; sample(); emit('over', { win: G.me }); return; } }
  if (G.wild) wildStep(dt);
  for (const e of [...G.ents]) {
    e.cd -= dt;
    if (isS(e)) { if (e.hp > 0) stepStruct(e, dt); continue; }
    if (e.dead) {
      e.rt -= dt; const b = !G.guest && (homeOf(plr(e)) || (G.sg && e.s === G.me && G.sg.camp));
      if (e.rt <= 0 && b) { e.dead = false; e.hp = e.mx; e.x = b.x + (e.s ? -110 : 110); e.y = b.y + 20; emit('tele', { x: e.x, y: e.y, s: e.s, p: plr(e) }); }
      if (e.ab) e.ab = e.ab.map(v => Math.max(0, v - dt)); continue;
    }
    if (e.k === 'titan' && e.s < 2 && G.t > e.till && !G.guest) { e.hp = 0; G.titanAt = G.t + SLEEP; emit('leave', { s: e.s, p: plr(e) }); emit('die', { x: e.x, y: e.y, s: 2, k: e.k }); continue; }
    if (WILD[e.k]) { if (e.hp > 0) wildUnit(e, dt); continue; }
    if (e.k === 'guard' || (e.k === 'titan' && e.s === 2)) { if (e.hp > 0) stepGuard(e, dt); } else if (e.hp > 0) stepUnit(e, dt);
  }
  crowd();
  for (const p of G.shots) {
    const t = byId.get(p.to); if (!live(t)) { p.done = true; continue; }
    const ty = t.y - (isS(t) ? 25 : 15), dx = t.x - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), v = 430 * dt;
    if (d <= v + 6) { p.done = true; hurt(t, p.dmg, p.s); emit('spark', { x: p.x, y: p.y, s: p.s }); } else { p.x += dx / d * v; p.y += dy / d * v; p.a = Math.atan2(dy, dx); }
  }
  G.shots = G.shots.filter(p => !p.done);
  if (G.ents.some(e => e.hp <= 0 && !e.dead)) { G.ents = G.ents.filter(e => e.hp > 0 || e.dead); index(); G.net = 0; }
}
function stars() {                   // Sternschnuppe: fällt auf die Mittellinie, wer zuerst da ist, bekommt Essenz
  if (MAP.old) return; const n = cycN(), p = cyc();
  if (n > 0 && G.starN < n && p > (n % 2 ? 8 : 72)) { G.starN = n; const [x, y] = freeSpot(W / 2, 180 + (G.seed * 7 + n * 613) % (H - 360)); G.star = { x, y, born: G.t, end: G.t + 45 }; emit('star', G.star); }
  if (!G.star) return; if (G.t > G.star.end) { G.star = null; return; }
  if (G.t > G.star.born + 1.2) for (const p of players()) { const h = heroOf(p), s = p & 1; if (live(h) && dist(h, G.star) < 48) { const b = homeOf(p); if (b) b.store = Math.min(capOf(b), b.store + 60); gain(h, 30); if (G.rec) G.rec.star[s]++; note(s, 'star'); emit('caught', { x: h.x, y: h.y, s, p }); G.star = null; return; } }
}
function stepGuard(e, dt) {          // Wächter bleiben an ihrer Quelle
  let t = byId.get(e.tg); const home = q => Math.hypot(q.x - e.hx, q.y - e.hy);
  const [see, leash] = WILD[e.k] || [200, 300];
  if (!live(t) || home(t) > leash) t = null;
  if (dormant(e)) t = null; else if ((e.scan -= dt) <= 0) { e.scan = .4; let b = null, bd = 1e9; for (const u of G.ents) if (u.s < 2 && !isS(u) && live(u) && home(u) < (G.t - e.hit < 4 ? leash : see)) { const d = dist(u, e); if (d < bd) { bd = d; b = u; } } t = b; e.tg = b ? b.id : 0; }
  if (t) { if (dist(e, t) <= reach(e, t)) { if (e.cd <= 0) strike(e, t); } else walk(e, t.x, t.y, dt); }
  else { if (home(e) > 6) walk(e, e.hx, e.hy, dt); if (G.t - e.hit > 6) e.hp = Math.min(e.mx, e.hp + 12 * dt); }
}
function stepStruct(e, dt) {
  const D = DEF[e.k];
  if (e.prog < 1) {
    e.prog = Math.min(1, e.prog + dt / D.time); e.hp = Math.min(e.mx, e.hp + e.mx * .8 * dt / D.time);
    if (e.prog >= 1) { G.net = 0; built(e); emit('built', { e }); } return;
  }
  if (!e.on) return;
  if (e.upk && (e.upt = Math.max(0, e.upt - dt)) <= 0 && !G.guest) { let h = 120; if (e.upk === 'stage') { e.st = st(e) + 1; h = STAGE[e.k].hp; } else e.up = e.upk; grown(e); e.upk = null; e.mx += h; e.hp += h; G.net = 0; emit('built', { e }); }
  if (G.t - e.hit > 8) e.hp = Math.min(e.mx, e.hp + e.mx * .006 * dt);
  if (D.dmg && e.cd <= 0) { const t = seek(e, D.range + D.r * .5); if (t && !isS(t)) strike(e, t); else e.cd = .2; }
  if (e.q.length && (e.q[0].t = Math.max(0, e.q[0].t - dt)) <= 0 && !G.guest) {
    const k = e.q.shift().k, a = Math.random() * 2 - 1, d = e.s ? -1 : 1;
    const u = add(k, e.s, e.x + d * (D.r + 25), e.y + 25 + a * 25, e.b); [u.x, u.y] = freeSpot(u.x, u.y); const q = freeSpot(e.x + d * (D.r + 60 + Math.random() * 50), e.y + a * 110); u.o = { t: 'move', x: q[0], y: q[1] };
    if (st(e)) { u.rk = st(e); u.mx = u.hp = Math.round(DEF[k].hp * power(u)); }
    if (G.rec) G.rec.tr[e.s][k] = (G.rec.tr[e.s][k] || 0) + 1; emit('born', { u });
  }
}
function stepUnit(e, dt) {
  const hero = e.k === 'hero', c = e.nu ? e.s === G.me ? .5 : 0 : comfort(e); e.c = c;
  if (e.daze > G.t) return;           // vom Stoß betäubt
  if (e.k === 'titan') { /* Stein kennt weder Tag noch Nacht */ }
  else if (c < -.3) { const was = e.hp; e.hp -= (hero ? 5 : 4) * (1 + 2 * Math.max(0, -c - 2)) * (1 - .4 * pk(e, 'skin')) * (e.s === G.me ? easeNow().sky * (G.sg && MISSIONS[G.mi].heat || 1) : 1) * (G.sh >= 4 && !e.s ? .5 : 1) * dt; if (G.rec) G.rec.sky[e.s] += was - Math.max(0, e.hp); if (e.hp <= 0) { e.hp = .001; hurt(e, 9, 1 - e.s); return; } }
  else if (c > .3 && G.t - e.hit > 4) e.hp = Math.min(e.mx, e.hp + (hero ? 6 : 1.5) * (c > 1.3 ? 1.6 : 1) * dt);
  if (hero) {
    e.ab = e.ab.map(v => Math.max(0, v - dt));
    if (!e.o && e.bq.length) {        // Bauauftrag: hingehen, bezahlen, errichten
      const b = e.bq[0];
      if (Math.hypot(b.x - e.x, b.y - e.y) > 62) walk(e, b.x, b.y, dt);
      else if (G.guest) { /* der Gastgeber baut */ }
      else if (canPlace(b.k, e.s, b.x, b.y)) { emit('nobuild', { s: e.s, p: plr(e), why: canPlace(b.k, e.s, b.x, b.y) }); e.bq.shift(); }
      else { const base = homeOf(plr(e)); if (base && pay(base.comp, buildCost(b.k, e))) { addStruct(b.k, e.s, b.x, b.y, b.src, e.b); e.bq.shift(); emit('site', { s: e.s, p: plr(e), x: b.x, y: b.y }); } else e.wait = G.t; }
      const t = e.cd <= 0 && seek(e, rangeOf(e)); if (t) strike(e, t);
      return;
    }
  }
  const o = e.o;
  if (o && o.t === 'go' && MAP.big && passGate(e, o)) return;
  if (o && o.t === 'go') { if (walk(e, o.x, o.y, dt)) e.o = null; if (hero && e.cd <= 0) { const t = seek(e, rangeOf(e)); if (t) strike(e, t); } return; }
  let t = null;
  if (o && o.t === 'atk') { t = byId.get(o.id); if (!live(t) || t.s === e.s) { e.o = null; t = null; } }
  else if (hero && o) { if (e.cd <= 0) { const n = seek(e, rangeOf(e)); if (n) strike(e, n); } }
  else {
    t = byId.get(e.tg); if (!live(t) || t.s === e.s || dist(e, t) > 330) t = null;
    if ((e.scan -= dt) <= 0) { e.scan = .4; const n = seek(e, hero ? 150 : e.k === 'breaker' ? 260 : 210); if (n) t = n; e.tg = t ? t.id : 0; }
  }
  if (t) {
    if (dist(e, t) <= reach(e, t)) { if (e.cd <= 0) strike(e, t); }
    else walk(e, t.x, t.y, dt);
  } else if (e.o && e.o.x !== undefined && walk(e, e.o.x, e.o.y, dt)) e.o = null;
}
function crowd() {                   // Einheiten schieben sich auseinander und stehen nicht in Gebäuden
  const u = G.ents.filter(e => !isS(e) && live(e) && !(WILD[e.k] && !WILD[e.k][2])), st = G.ents.filter(isS);
  for (let i = 0; i < u.length; i++) {
    const a = u[i], px = a.x, py = a.y;
    for (let j = i + 1; j < u.length; j++) {
      const b = u[j], m = DEF[a.k].r + DEF[b.k].r, dx = b.x - a.x, dy = b.y - a.y;
      if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
      const d = Math.hypot(dx, dy) || .1; if (d >= m) continue;
      const p = (m - d) * .25 / d; a.x -= dx * p; a.y -= dy * p + .01; b.x += dx * p; b.y += dy * p + .01;
    }
    for (const s of st) {
      const m = DEF[s.k].r * .8 + DEF[a.k].r, dx = a.x - s.x, dy = a.y - s.y, d = Math.hypot(dx, dy) || .1;
      if (d < m) { // seitlich ausweichen, damit niemand hängen bleibt
        const p = m - d; a.x += dx / d * p - dy / d * p * .6; a.y += dy / d * p + dx / d * p * .6;
      }
    }
    a.x = clamp(a.x, 15, W - 15); a.y = clamp(a.y, 30, H - 15);
    if (blocked(a.x, a.y)) { if (!blocked(px, py)) { a.x = px; a.y = py; } else if (a.lx && !blocked(a.lx, a.ly)) { a.x = a.lx; a.y = a.ly; } else [a.x, a.y] = freeSpot(a.x, a.y); } a.lx = a.x; a.ly = a.y;
  }
}

/* ---------- Mitschrift für die Statistik am Ende ---------- */
function startRec() {
  const n = () => [0, 0], o = f => [f(), f()];
  G.rec = { from: G.t, iv: 4, nx: G.t, s: [], st: [], ev: [], tr: o(() => ({})), made: o(() => ({ tower: 0, camp: 0 })), fell: o(() => ({ tower: 0, camp: 0 })), up: o(() => ({ far: 0, bright: 0, stage: 0 })), dmg: n(), ess: n(), spent: n(), sky: n(), tele: n(), star: n(), guard: n(), hdie: n(), cast: n() };
  for (const e of G.ents) if (isS(e) && e.prog >= 1) track(e);
}
const track = e => G.rec.st.push({ i: e.id, k: e.k, s: e.s, x: e.x, y: e.y, a: G.t, b: null, o: [], f: e.up === 'far' ? G.t : null });
function note(s, k) { if (G.rec && G.rec.ev.length < 400) G.rec.ev.push([G.t, s, k]); }
function built(e) { if (!G.rec) return; track(e); G.rec.made[e.s][e.k]++; if (e.k === 'camp') note(e.s, 'camp'); }
function grown(e) {
  if (!G.rec) return; const u = G.rec.up[e.s]; if (e.upk === 'stage') { u.stage++; if (e.k === 'base') note(e.s, 'stage' + st(e)); return; }
  u[e.upk]++; const q = G.rec.st.find(q => q.i === e.id); if (q && e.upk === 'far') q.f = G.t;
}
function land() {                    // Anteil der Karte in den Feldern der Gebäude, in Prozent
  const c = [0, 0], A = auras.filter(a => a.b); let n = 0;
  for (let x = CELL; x < W; x += CELL * 2) for (let y = CELL; y < H; y += CELL * 2) {
    n++; const v = [0, 0]; for (const a of A) { const q = 1 - Math.hypot(a.x - x, a.y - y) / a.b; if (q > v[a.s]) v[a.s] = q; }
    if (v[0] > v[1]) c[0]++; else if (v[1] > 0) c[1]++;
  }
  return c.map(v => Math.round(v / n * 1000) / 10);
}
/* Eine Zeile: Zeit, dann je Tag und Nacht Land, Truppen, Türme, erzeugte Essenz bis hierher, Held x und y */
function sample() {
  const R = G.rec; if (!R) return; if (R.s.length && G.t - R.s[R.s.length - 1][0] < .5) R.s.pop();
  const two = f => [f(0), f(1)], h = two(s => { const e = heroOf(s); return e && !e.dead ? [Math.round(e.x), Math.round(e.y)] : [-1, -1]; });
  R.s.push([Math.round(G.t * 10) / 10, ...land(), ...two(s => G.ents.filter(e => e.s === s && !isS(e) && e.k !== 'hero').length), ...two(s => G.ents.filter(e => e.k === 'tower' && e.s === s && e.prog >= 1 && e.hp > 0).length), ...R.ess.map(Math.round), ...h[0], ...h[1]]);
  for (const q of R.st) if (q.b === null) { const e = byId.get(q.i); if (e && e.on !== (q.o.length % 2 === 1)) q.o.push(Math.round(G.t)); }
  if (R.s.length > 220) { R.s = R.s.filter((_, i) => i % 2 === 0); R.iv *= 2; }
  R.nx = G.t + R.iv;
}
