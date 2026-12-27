// Zeichnet, was nur in den Kapiteln 6 bis 10 vorkommt. Gilt für beide Fassungen: nutzt nur put, oval, line und SPR.
const SAGA_PT = { signal: 1, sign: 1, wisp: 1, nyra: 1, chain: 1, nyx: 1, mirror: 1, spire: 1 };
const glowAt = (x, s, X, Y, r, a) => { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.max(0, Math.min(1, a)); x.drawImage(SPR['glow' + s].c, X - r, Y - r, r * 2, r * 2); x.restore(); };
const label = (x, t, X, Y, c) => { x.font = '600 21px "Grenze Gotisch", serif'; x.textAlign = 'center'; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = 'rgba(34,14,52,.85)'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); };
function sagaPt(x, p, v) {           // Wegpunkt zeichnen, true = erledigt
  if (!SAGA_PT[p.k]) return false; const w = v.calm ? 0 : Math.sin(v.clock * 2 + p.x), shut = locked(p);
  if (p.need < 1e9 && !p.done) { x.beginPath(); x.ellipse(p.x, p.y, 105, 52, 0, 0, 7); x.strokeStyle = p.bad ? '#ff5a36' : shut ? 'rgba(190,180,210,.4)' : 'rgba(255,243,196,.75)'; x.lineWidth = 3; x.stroke(); if (p.t > 0) { x.beginPath(); x.ellipse(p.x, p.y, 105, 52, 0, -1.57, -1.57 + 6.283 * p.t / p.need); x.strokeStyle = '#ffc92e'; x.lineWidth = 9; x.stroke(); } }
  if (p.k === 'signal') { put(x, 'beacon' + +p.done, p.x, p.y, 1, .62); if (p.done) glowAt(x, 0, p.x, p.y - 95, 90, .6 + w * .06); }
  else if (p.k === 'sign') { shape2(x, p.x, p.y, [[-24, 4], [-28, -52], [-12, -78], [14, -80], [28, -54], [26, 4]], '#8d8a99'); shape2(x, p.x, p.y, [[4, 6], [6, -79], [14, -80], [28, -54], [26, 4]], '#6b6880'); sunDisc(x, '#ffc92e', p.x - 2, p.y - 44, 10, 8); for (const q of [-12, -4, 4, 12]) line(x, '#4a3a2c', 2.4, p.x - 2 + q, p.y - 62, p.x - 2 + q, p.y - 26); if (!shut) glowAt(x, 0, p.x, p.y - 44, 80, .4 + w * .1); }
  else if (p.k === 'wisp') { if (p.done) glowAt(x, 0, p.x, p.y - 20, 120, .35); }
  else if (p.k === 'nyra') { if (!p.done) { put(x, 'hero1', p.x, p.y, 1, 1.12); glowAt(x, 1, p.x, p.y - 30, 90, .5); label(x, 'Nyra', p.x, p.y + 26, '#e3d6ff'); } }
  else if (p.k === 'chain') { put(x, 'pt_heart0', p.x, p.y); if (p.done) { glowAt(x, 1, p.x, p.y - 50, 170, .8); crescent(x, '#e6fff8', p.x, p.y - 128 + w * 5, 15); } else { for (const [r, y] of [[44, -22], [36, -52], [25, -80]]) { x.setLineDash([9, 5]); x.beginPath(); x.ellipse(p.x, p.y + y, r, r * .36, 0, 0, 7); x.strokeStyle = '#7a4a12'; x.lineWidth = 7; x.stroke(); x.strokeStyle = '#ffd25a'; x.lineWidth = 4; x.stroke(); x.setLineDash([]); } glowAt(x, 0, p.x, p.y - 50, 100, .35 + w * .06); } }
  else if (p.k === 'nyx') { put(x, 'base1', p.x, p.y); label(x, 'Nyxgard', p.x, p.y + 78, '#e3d6ff'); }
  else if (p.k === 'mirror') { put(x, 'tower0', p.x, p.y, 1, 1.25); if (!p.done) { put(x, 'bright0', p.x, p.y - 64, 1, 1.35); glowAt(x, 0, p.x, p.y - 84, 130, .85 + w * .1); } }
  else if (p.k === 'spire') { put(x, 'beacon1', p.x, p.y, 1, 1.5); const on = G.sg.beam !== null; glowAt(x, 0, p.x, p.y - 235, on ? 260 : 110, on ? .95 : .4); if (on && !v.stage) { sunDisc(x, 'rgba(255,240,180,.85)', p.x, p.y - 235, 24 + w * 2, 12); oval(x, '#fffdf0', p.x, p.y - 235, 15, 15); } }
  return true;
}
function wisp(x, p, v) { const w = v.calm ? 0 : Math.sin(v.clock * 2 + p.x); const Y = p.y - 34 + w * 8, X = p.x + (v.calm ? 0 : Math.cos(v.clock * 1.3 + p.y) * 12); glowAt(x, 0, X, Y, 100, .8); glowAt(x, 2, X, Y, 60, .7); oval(x, '#fffbe0', X, Y, 7.5, 7.5); for (let i = 0; i < 3; i++) { const a = v.clock * 1.8 + i * 2.1; oval(x, '#fff3c4', X + Math.cos(a) * 24, Y + Math.sin(a) * 13, 2.6, 2.6); } }
function shape2(x, X, Y, l, f) { x.beginPath(); for (const [a, b] of l) x.lineTo(X + a, Y + b); x.closePath(); x.fillStyle = f; x.fill(); }
function sagaGround(x, v) {          // auf dem Boden, unter den Figuren
  const g = G.sg; if (g.holes) {
    for (const h of g.holes) if (v.seen(h)) { const q = Math.min(1, (h.end - G.t) / 5), r = HOLE * (.35 + .65 * q), rim = (k, f) => { x.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, m = r * k * (.9 + .16 * Math.abs(Math.sin(i * 2.3 + h.x))); x.lineTo(h.x + Math.cos(a) * m, h.y + Math.sin(a) * m * .82); } x.closePath(); x.fillStyle = f; x.fill(); }; rim(1.12, '#eef6fa'); rim(1, '#3f7f9c'); rim(.86, '#17384f'); for (let i = 0; i < 5; i++) { const a = i * 1.3 + h.y, m = r * .5; shape2(x, h.x + Math.cos(a) * m, h.y + Math.sin(a) * m * .75 + (v.calm ? 0 : Math.sin(v.clock * 1.4 + i) * 2), [[-11, 0], [-3, -7], [10, -4], [7, 5], [-6, 6]], '#d6e9f2'); } }
    for (const c of g.crk) if (v.seen(c) && c.v > 0) { const s = c.x | 0; for (let i = 0; i < 9; i++) { let a = i / 9 * 6.283 + (s * (i + 1) % 7) * .09, X = c.x, Y = c.y; const l = [X, Y], n = 1 + Math.floor(c.v * 5); for (let k = 0; k < n; k++) { a += ((s * (i + 3) * (k + 2) % 11) / 11 - .45) * 1.1; X += Math.cos(a) * 21; Y += Math.sin(a) * 17; l.push(X, Y); } line(x, 'rgba(20,56,84,.85)', 4.5, ...l); line(x, '#ffffff', 1.8, ...l); } }
  }
  if (g.pat && !v.stage) for (const p of g.pat) if (!p.gone) for (const e of p.ids.map(i => byId.get(i)).filter(live).slice(0, 1)) { if (!v.seen(e) && !v.seen({ x: e.x + 180, y: e.y }) && !v.seen({ x: e.x - 180, y: e.y }) && !v.seen({ x: e.x, y: e.y + 180 }) && !v.seen({ x: e.x, y: e.y - 180 })) continue; const q = p.al ? 1 : p.see, f = p.al ? '255,60,40' : `${255},${Math.round(236 - 150 * q)},${Math.round(150 - 90 * q)}`; const r = G.me ? sightOn(heroOf(G.me)) : SIGHT, h = x.createRadialGradient(e.x, e.y, 0, e.x, e.y, r); h.addColorStop(0, `rgba(${f},.12)`); h.addColorStop(1, `rgba(${f},${.24 + .2 * q})`); x.fillStyle = h; x.beginPath(); x.arc(e.x, e.y, r, 0, 7); x.fill(); x.strokeStyle = `rgba(${f},.75)`; x.lineWidth = 2.5; x.stroke(); }
}
function sagaOver(x, v) {            // über den Figuren und der Nacht: Lichter, Strahl, Schild, Namen
  const g = G.sg; if (v.stage) return;
  for (const p of g.pts) if (v.seen(p)) {
    if (p.k === 'wisp' && !p.done) wisp(x, p, v); else if (p.k === 'signal' && p.done) glowAt(x, 0, p.x, p.y - 95, 110, .7);
    else if (p.k === 'nyra' && !p.done) { glowAt(x, 1, p.x, p.y - 30, 95, .5 + .4 * v.dark); x.globalAlpha = .5 * v.dark; put(x, 'hero1', p.x, p.y, 1, 1.12); x.globalAlpha = 1; label(x, 'Nyra', p.x, p.y + 26, '#e3d6ff'); }
    else if (p.k === 'chain') glowAt(x, p.done ? 1 : 0, p.x, p.y - 50, p.done ? 180 : 110, .35 + .35 * v.dark); else if (p.k === 'sign' && !locked(p)) glowAt(x, 0, p.x, p.y - 44, 110, .7);
    else if (p.k === 'spire') glowAt(x, 0, p.x, p.y - 235, 170, .5 + .4 * v.dark); else if (p.k === 'nyx') label(x, 'Nyxgard', p.x, p.y + 78, '#e3d6ff');
  }
  if (v.dark > .3) for (const e of G.ents) if (e.gd && !isS(e) && live(e) && v.seen(e)) glowAt(x, 0, e.x, e.y - 18, 34, .42 * v.dark);
  if (g.beam !== undefined && g.beam !== null) {
    const T = g.pts.find(p => p.k === 'spire'), L = beamLen(), a = g.beam, X = T.x, Y = T.y, q = v.calm ? 1 : .92 + .08 * Math.sin(v.clock * 9); x.save(); x.globalCompositeOperation = 'lighter';
    for (const [w, o] of [[.078, .5], [.045, .55]]) { const G1 = x.createRadialGradient(X, Y, 0, X, Y, L); G1.addColorStop(0, `rgba(255,246,205,${o * q})`); G1.addColorStop(.85, `rgba(255,226,140,${o * .75 * q})`); G1.addColorStop(1, 'rgba(255,210,110,0)'); x.fillStyle = G1; x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, L, a - w, a + w); x.closePath(); x.fill(); } x.restore();
    x.strokeStyle = 'rgba(255,120,60,.45)'; x.lineWidth = 2; x.setLineDash([12, 10]); x.beginPath(); x.moveTo(X + Math.cos(a + .32) * 70, Y + Math.sin(a + .32) * 70); x.lineTo(X + Math.cos(a + .32) * L, Y + Math.sin(a + .32) * L); x.stroke(); x.setLineDash([]);
    const n = nyra(); if (live(n)) { x.beginPath(); x.arc(n.x, n.y, 135, 0, 7); x.fillStyle = 'rgba(60,40,130,.2)'; x.fill(); x.strokeStyle = 'rgba(190,170,255,.6)'; x.lineWidth = 2; x.stroke(); }
  }
  for (const e of G.ents) if (live(e) && v.seen(e)) {
    if (e.k === 'nyra') label(x, 'Nyra', e.x, e.y + 27, '#e3d6ff');
    if (e.k === 'corvin') { label(x, 'Corvin', e.x, e.y + 31, '#ffe08a'); if (shielded(e)) { const h = x.createRadialGradient(e.x, e.y - 34, 22, e.x, e.y - 34, 72); h.addColorStop(0, 'rgba(255,220,120,0)'); h.addColorStop(.8, 'rgba(255,214,110,.3)'); h.addColorStop(1, 'rgba(255,246,205,.8)'); x.fillStyle = h; x.beginPath(); x.arc(e.x, e.y - 34, 72, 0, 7); x.fill(); } }
    if (e.gd && isS(e)) { glowAt(x, 0, e.x, e.y - 50, 170, .55); label(x, 'Goldener Käfig', e.x, e.y + 62, '#ffe08a'); }
  }
}
function sagaMini(x) {               // Übersichtskarte
  const g = G.sg; if (g.beam) { const T = g.pts.find(p => p.k === 'spire'), L = beamLen(); x.fillStyle = 'rgba(255,240,170,.7)'; x.beginPath(); x.moveTo(T.x, T.y); x.arc(T.x, T.y, L, g.beam - .08, g.beam + .08); x.closePath(); x.fill(); }
  const c = G.ents.find(e => e.k === 'corvin'); if (live(c)) sunDisc(x, '#ff6a3a', c.x, c.y, 60, 8);
}
