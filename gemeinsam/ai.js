// Computergegner. Er nutzt dieselben Befehle und Kosten wie der Spieler und kann beide Seiten führen.
const PEER = { army: 26, camps: 9, think: 1, first: 100, wave: 7, up: true };   // falls der Computer im Test auch die Spielerseite führt
function ai(p, dt) {                 // p: Spieler. Im Teamspiel führt der Computer auch freie Plätze
  const s = p & 1, bot = G.bots && G.bots[p], D = bot ?? G.diff, m = G.ai[p] || (G.ai[p] = {}); m.next = (m.next ?? 1) - dt; if (m.next > 0) return;
  const E = bot !== undefined ? { ...EASE[bot], army: Math.min(22, EASE[bot].army) } : s === G.me ? PEER : EASE[G.diff]; m.next = E.think;
  const base = baseOf(p) || (G.team && baseOf(p ^ 2)), h = heroOf(p); if (!base || !h) return;
  const mine = G.ents.filter(e => isS(e) && isOf(e, p)), foe = G.ents.filter(e => isS(e) && e.s === 1 - s && !shielded(e)), army = armyOf(p), foes = G.ents.filter(e => !isS(e) && e.s === 1 - s && live(e));
  const sign = s ? -1 : 1, good = sign * baseSun(G.t) > 0, left = phaseLeft(G.t), money = purse(p);
  const enemyBase = foe.filter(e => e.k === 'base').sort((a, b) => dist(a, base) - dist(b, base))[0] || foe[0] || { x: W - 200, y: H / 2 };

  if (h.offer) choose(h, Math.random() * 2 | 0);

  // Held: erst überleben, dann Fähigkeiten
  if (live(h)) {
    const near = (r, l) => l.filter(e => dist(e, h) < r);
    if (near(165, foes).length >= 2 || (near(165, foes).length && h.hp < h.mx * .5)) cast(h, 0);
    const pals = near(210, army);
    if (h.hp < h.mx * .5 || pals.filter(e => e.hp < e.mx * .55).length >= 3) cast(h, 2);
    if (h.c < -.3 && (h.hp < h.mx * .6 || pals.length >= 4)) cast(h, 1);
    if (h.lv >= 5 && h.ab[3] <= 0) {
      const pain = army.filter(e => e.c < -.3).length + (h.c < -.3 ? 1 : 0), close = near(420, foes).length;
      if (s ? !good ? false : close >= 3 && near(650, foe).filter(e => e.k === 'tower' && e.on).length >= 2 : !good && (pain >= 5 || (close >= 5 && h.hp < h.mx * .7))) cast(h, 3);
    }
    if (h.hp < h.mx * .35 && !m.flee) { m.flee = true; retreat([h]); }
    if (m.flee && h.hp > h.mx * .8) m.flee = false;
  } else m.flee = false;

  // Ausbauen: getrennte Lager wieder anbinden, dann die nächste Quelle erschließen
  const want = Math.min(E.army, 4 + G.t / 60 * (1.2 + D * .8) + G.comps[base.comp]?.ids.length);
  let plan = nextBuild(s, base, mine, foe); if (plan && !plan.fix && mine.filter(isC).length > E.camps) plan = null;
  const slow = mine.filter(isC).length < 2 + G.t / 100;      // Ausbau hinkt hinterher: dafür sparen
  const poor = army.length < (slow ? want * .55 : want);
  if (live(h) && !m.flee && plan && !h.bq.length && m.mode !== 'attack') {
    const c = buildCost(plan.k, h);
    if (money >= c && (!poor || plan.fix || G.t % 20 < 10 || money > c + 40) && (h.c > -.3 || h.hp > h.mx * .6)) { h.o = null; h.bq = [plan]; }
  }

  // Lager ausbauen: erst mehr Essenz im Basislager, dann stärkere Truppen vorn
  let grow = null;
  if (E.up && !plan?.fix && G.t > 110 && army.length > want * .6) {
    const c = [base, ...mine.filter(e => e.k === 'camp' && e.comp === base.comp && e.on && e.prog >= 1).sort((a, b) => dist(a, enemyBase) - dist(b, enemyBase))].filter(e => st(e) < 2 && !e.upk && G.t > 110 + st(e) * 150)[0];
    if (c) { grow = STAGE[c.k].cost[st(c)]; if (money >= grow + 15) { stageUp(c); grow = null; } }
  }

  // Ausbilden im vordersten Lager des Netzes
  const camps = mine.filter(e => isC(e) && e.on && e.prog >= 1).sort((a, b) => dist(a, enemyBase) - dist(b, enemyBase));
  const save = plan && !poor ? DEF[plan.k].cost : grow && army.length > want * .85 ? grow : 0;
  if (camps.length && money > save + 20 && army.length < E.army && (poor || army.length < want + 2 || money > 240)) {
    const cnt = k => army.filter(e => e.k === k).length;
    const front = camps.find(e => e.comp === base.comp), k = front && st(front) && cnt('rider') < army.length * .25 ? 'rider' : cnt('breaker') < army.length * .2 - .5 ? 'breaker' : cnt('archer') < army.length * .4 ? 'archer' : 'blade';
    if (E.up && G.lvl[p > 1 ? p + 1 : p] < 3 && G.t > 150 + 70 * (2 - D) && army.length > want * .8 && money > UPCOST[G.lvl[p > 1 ? p + 1 : p]]) upgrade(p);
    else { const c = camps.filter(e => e.comp === base.comp && e.q.length < 2)[0]; if (c && avail(c.comp) >= DEF[k].cost) train(c, k); }
  }

  // Vordere Türme ausbauen, wenn Essenz übrig ist
  if (E.up && !poor && !plan?.fix && money > 110 && G.t > 140) {
    const tw = mine.filter(e => e.k === 'tower' && e.on && !e.up && !e.upk && e.comp === base.comp), up = mine.filter(e => e.up || e.upk).length;
    if (tw.length && up < 1 + G.t / 120) { tw.sort((a, b) => dist(a, enemyBase) - dist(b, enemyBase)); towerUp(tw[0], up % 2 ? 'far' : 'bright'); }
  }

  // Truppe: verteidigen, sammeln, in der eigenen Tageszeit angreifen
  const front = camps[0] || base, home = { x: front.x + sign * 90, y: front.y + 20 };
  const watch = G.team ? [...mine, ...G.ents.filter(e => e.k === 'base' && e.s === s && !isOf(e, p))] : mine;   // auch dem Partner beistehen
  const threat = foes.map(f => ({ f, d: Math.min(...watch.map(e => dist(e, f))) })).filter(q => q.d < 330).sort((a, b) => a.d - b.d)[0];
  const weak = foes.length * 2 + 3 < army.length;   // klar überlegen: früher nachsetzen
  const size = weak ? 7 : Math.min(18, E.army * .8, E.wave + G.t / 60), big = army.length >= 22;
  const team = live(h) && !m.flee && h.hp > h.mx * .5 ? [...army, h] : army;
  // Gefahr am eigenen Lager: Angriff abbrechen, wenn das Basislager bedroht ist, und zurückspringen
  const danger = foes.filter(f => dist(f, base) < 520).length >= 3;
  if (m.mode === 'attack' && danger && !army.some(e => dist(e, enemyBase) < 650)) { m.mode = 'rest'; retreat(army); return; }
  if (threat && m.mode !== 'attack') {
    const near = c => dist(c, threat.f), to = camps.slice().sort((a, b) => near(a) - near(b))[0];
    for (const c of camps) if (c !== to && dist(c, to) > 600 && nearCamp(c).length >= 4 && !foes.some(f => dist(f, c) < 400)) { teleport(c, to); break; }
  }
  if (m.mode === 'attack') {
    const cx = army.reduce((a, e) => a + e.x, 0) / (army.length || 1), cy = army.reduce((a, e) => a + e.y, 0) / (army.length || 1);
    if (army.length < m.start * .35 || (!good && !big) || (left < 7 && !big)) { m.mode = 'rest'; retreat(army); if (live(h)) retreat([h]); return; }
    let t = byId.get(m.target); if (!live(t) && !foe.length) { m.mode = 'rest'; return; }
    if (!live(t)) { t = target({ x: cx, y: cy }, foe, enemyBase); m.target = t.id; order(team, { t: 'move', x: t.x, y: t.y }); }
    else order(team.filter(e => !e.o && !e.tg && !(e.bq && e.bq.length)), { t: 'move', x: t.x, y: t.y });
    // Kernbrecher und Held nehmen das Ziel selbst aufs Korn, sobald sie nah sind
    for (const e of team) if ((e.k === 'breaker' || e.k === 'hero') && dist(e, t) < 300 && !(e.o && e.o.t === 'atk')) e.o = { t: 'atk', id: t.id };
    return;
  }
  if (threat) {
    const u = army.filter(e => !e.tg); order(u, { t: 'move', x: threat.f.x, y: threat.f.y });
    if (live(h) && !m.flee && !h.bq.length && dist(h, threat.f) < 700 && h.hp > h.mx * .5) order([h], { t: 'atk', id: threat.f.id });
    return;
  }
  if (foe.length && G.t > (G.first ?? E.first) && army.length >= size && ((good && left > 25) || big)) {
    m.mode = 'attack'; m.start = army.length; m.target = 0; return;
  }
  // Sternschnuppe holen, Wächter der nächsten freien Quelle vertreiben
  if (G.star && live(h) && !m.flee && !h.bq.length && h.hp > h.mx * .6 && dist(h, G.star) < 1300) { if (!h.o) order([h], { t: 'go', x: G.star.x, y: G.star.y }); }
  const box = live(h) && !m.flee && !h.bq.length && !h.o && h.hp > h.mx * .6 && h.c > -.3 && G.ents.find(e => e.k === 'chest' && dist(e, h) < 750); if (box) order([h], { t: 'go', x: box.x, y: box.y });
  const stag = G.ents.find(e => (e.k === 'titan' || e.k === 'dragon') && e.s === 2);
  if (stag && G.t > 200 && army.length >= (stag.k === 'dragon' ? 18 : 12) && good && left > (m.stag ? 6 : 24) && !foe.some(f => dist(f, stag) < 250)) {
    m.stag = true; order([...army.filter(e => !(e.o && e.o.t === 'atk')), ...(live(h) && !m.flee && !h.bq.length && !(h.o && h.o.t === 'atk') ? [h] : [])], { t: 'atk', id: stag.id }); return;
  }
  m.stag = false;
  const prey = army.length >= 5 && (good || !m.hunt) && huntSpot(s, base, mine, foe);
  if (prey && good && left > 12) {
    m.hunt = true; const u = army.filter(e => !e.tg && !e.o); if (u.length) order(u, { t: 'move', x: prey.x, y: prey.y });
    if (live(h) && !m.flee && !h.bq.length && !h.o && !G.star && h.hp > h.mx * .5) order([h], { t: 'atk', id: prey.id }); return;
  }
  m.hunt = false;
  const idle = army.filter(e => !e.o && !e.tg && dist(e, home) > 200);
  if (idle.length) order(idle, { t: good ? 'move' : 'go', x: home.x, y: home.y });
  if (live(h) && !h.o && !h.bq.length && dist(h, home) > 240 && !m.flee) order([h], { t: 'go', x: home.x, y: home.y });
}
function target(p, foe, base) {      // nah und leicht zuerst, das Basislager zieht mit
  return foe.map(e => ({ e, v: dist(p, e) + (e.k === 'camp' ? 120 : 0) + dist(e, base) * .35 })).sort((a, b) => a.v - b.v)[0].e;
}
function huntSpot(s, base, mine, foe) {
  const g = G.ents.filter(e => e.k === 'guard' && !foe.some(f => dist(f, e) < 330)); let b = null, bd = 1100;
  for (const e of g) { const d = Math.min(...mine.map(q => dist(q, e))) + dist(base, e) * .3; if (d < bd) { bd = d; b = e; } }
  return b;
}
function nextBuild(s, base, mine, foe) {
  if (mine.some(e => e.prog < 1)) return null;
  const net = mine.filter(e => e.comp === base.comp), close = (l, p) => l.reduce((a, e) => !a || dist(e, p) < dist(a, p) ? e : a, null);
  let goal = null, fix = false; const guards = G.ents.filter(e => e.k === 'guard');
  for (const c of mine) if (isC(c) && c.comp !== base.comp) { const n = close(net, c), d = dist(n, c); if (!goal || d < goal.d) goal = { x: c.x, y: c.y, d, n, link: true }; fix = true; }
  if (!goal) SOURCES.forEach(([x, y], i) => {
    if (G.ents.some(e => isC(e) && e.src === i)) return;
    if (foe.some(e => Math.hypot(e.x - x, e.y - y) < 260) || guards.some(e => Math.hypot(e.hx - x, e.hy - y) < 190)) return;
    const n = close(net, { x, y }), d = dist(n, { x, y }), v = d + Math.hypot(base.x - x, base.y - y) * .4;
    if (!goal || v < goal.v) goal = { x, y, d, v, n, i };
  });
  if (!goal) return null;
  if (!goal.link && goal.d <= LINK - 5) return { k: 'camp', x: goal.x, y: goal.y, src: goal.i, fix };
  const a = Math.atan2(goal.y - goal.n.y, goal.x - goal.n.x), r = goal.d > LINK * 2 ? 285 : Math.max(goal.d / 2, goal.d - 290);
  let best = null, bv = 1e9;         // Platz mit der kürzesten Reststrecke, auch um Berge und Seen herum
  for (const q of [r, 285, 230, 170]) for (let o = -1.5; o <= 1.5; o += .25) {
    const x = goal.n.x + Math.cos(a + o) * q, y = goal.n.y + Math.sin(a + o) * q, v = Math.hypot(goal.x - x, goal.y - y) + Math.abs(o) * 12;
    if (v < bv && v < goal.d - 40 && !canPlace('tower', s, x, y)) { bv = v; best = { k: 'tower', x: Math.round(x), y: Math.round(y), src: -1, fix }; }
  }
  if (best) return best;
  return null;
}
