// Bilder und Anzeigen für „Nyras Weg“: Figuren, Lampen, Mondstaub, Wolken, Gesichter, Weltkarte. Nutzt art.js und saga-draw.js.
function paintNyra() {
  sprite('folk1', 60, 70, x => { shade(x, 11); body(x, 1, 14, 22, '#b9a58c'); head(x, 1, -27, 7.5); line(x, '#4a3f6c', 2, 9, -2, 13, -30); });
  sprite('morva1', 84, 84, x => {
    shade(x, 18); shape(x, '#3a1530', 'M-9 -32Q-24 -16 -20 -1Q-8 4 6 -3L8 -32z'); body(x, 1, 19, 31, '#7d3558'); shape(x, '#c9cdf0', 'M-6 -30L0 -20L7 -30z');
    line(x, '#e6fff8', 3.4, 14, -14, 33, -44); line(x, '#2a1238', 4, 10, -17, 19, -11); head(x, 1, -40, 9); shape(x, '#c3bdd8', 'M-9 -44Q-6 -58 6 -56Q-2 -52 -3 -42z');
  });
  sprite('kid0', 50, 50, x => { shade(x, 8); body(x, 0, 11, 15, '#c77b52'); head(x, 0, -20, 6.5); });
  sprite('house', 200, 170, x => {
    shade(x, 84, 26); shape(x, '#e6cda2', 'M-72 0V-58H20V8Q-30 10 -72 0z'); shape(x, '#b98f66', 'M20 8V-58H72V-2Q48 8 20 8z'); for (const X of [-72, -28, 20]) line(x, '#7a4c30', 4, X, X > 0 ? 6 : 2, X, -58); line(x, '#7a4c30', 4, -72, -30, 20, -30);
    shape(x, '#b8502f', 'M-84 -54L-52 -112H42L30 -54z'); shape(x, '#8a3622', 'M30 -54L42 -112L84 -54z'); for (const y of [-68, -82, -96]) line(x, 'rgba(70,20,20,.25)', 2, -76 + (-68 - y) * .57, y, 33 - (y + 54) * .2, y);
    shape(x, '#6d5a55', 'M-30 -106v-26h16v26z'); shape(x, '#4a2c22', 'M-16 6v-26a9 9 0 0118 0v27z'); for (const [X, Y] of [[-58, -22], [-50, -50], [-6, -50], [40, -40]]) { shape(x, '#5a3626', `M${X - 9} ${Y + 9}h18v-19h-18z`); shape(x, '#ffdf86', `M${X - 7} ${Y + 7}h14v-15h-14z`); line(x, '#5a3626', 1.6, X, Y + 7, X, Y - 8); }
  });
  for (const on of [0, 1]) sprite('lamp' + on, 70, 120, x => { shade(x, 13, 5); shape(x, '#4b3a40', 'M-9 1L-5 -7H5L9 1Q0 4 -9 1z'); line(x, '#4b3a40', 4.5, 0, -4, 0, -66); line(x, '#4b3a40', 3, -11, -62, 11, -62); shape(x, on ? '#ffe9a0' : '#554a66', 'M-9 -64L-12 -86H12L9 -64z'); if (on) oval(x, '#fffdf0', 0, -75, 5, 7); shape(x, '#33262e', 'M-15 -86L0 -99L15 -86z'); });
  sprite('well', 130, 130, x => { shade(x, 42, 16); oval(x, '#6f6670', 0, -6, 42, 20); shape(x, '#a79c96', 'M-42 -26V-6A42 20 0 0042 -6V-26z'); shape(x, '#857a7a', 'M10 13A42 20 0 0042 -6V-26H10z'); oval(x, '#c4b9ad', 0, -26, 42, 18); oval(x, '#1d1236', 0, -26, 32, 12.5); for (const X of [-35, 35]) line(x, '#6b4632', 5, X, -24, X, -82); shape(x, '#8a3622', 'M-50 -78L0 -108L50 -78z'); line(x, '#4a2c22', 3, -35, -66, 35, -66); });
}
function nyraPt(x, p, v) {           // Wegpunkte dieser Kampagne, true = erledigt
  const w = v.calm ? 0 : Math.sin(v.clock * 2 + p.x); if (p.k !== 'lamp' && p.k !== 'well' && p.k !== 'kid') return false;
  if (p.k === 'kid') { put(x, 'kid0', p.x, p.y); return true; }
  if (!p.done) { const shut = locked(p); x.beginPath(); x.ellipse(p.x, p.y, 105, 52, 0, 0, 7); x.strokeStyle = p.bad ? '#ff5a36' : shut ? 'rgba(190,180,210,.4)' : 'rgba(200,255,241,.6)'; x.lineWidth = 3; x.stroke(); if (p.t > 0) { x.beginPath(); x.ellipse(p.x, p.y, 105, 52, 0, -1.57, -1.57 + 6.283 * p.t / p.need); x.strokeStyle = '#a98bff'; x.lineWidth = 9; x.stroke(); } }
  if (p.k === 'lamp') { put(x, 'lamp' + +!p.done, p.x, p.y, 1, 1.15); if (!p.done) glowAt(x, 0, p.x, p.y - 86, 100, .75 + w * .06); }
  else { put(x, 'well', p.x, p.y, 1, 1.15); if (!p.done) { glowAt(x, 1, p.x, p.y - 34, 95, .8 + w * .1); crescent(x, '#e6fff8', p.x, p.y - 34 + w * 2, 10); } }
  return true;
}
function nyraOver(x, v) {            // über der Dunkelheit
  const g = G.sg, h = heroOf(1); if (v.stage) return;
  for (const p of g.pts) if (v.seen(p)) { if (p.k === 'lamp' && !p.done) glowAt(x, 0, p.x, p.y - 86, 85, .9); if (p.k === 'well' && !p.done) { glowAt(x, 1, p.x, p.y - 34, 90, .7); label(x, 'Brunnen', p.x, p.y + 38, '#e3d6ff'); } if (p.k === 'gate') label(x, 'Westtor', p.x, p.y + 40, '#e3d6ff'); }
  if (v.dark < .8) for (const c of g.clouds || []) { x.beginPath(); x.ellipse(c[0], c[1], c[2], c[3], 0, 0, 7); x.strokeStyle = `rgba(226,214,255,${.75 * (1 - v.dark)})`; x.lineWidth = 3.5; x.setLineDash([22, 16]); x.stroke(); x.setLineDash([]); }   // Rand des sicheren Schattens
  for (const d of g.dust || []) if (v.seen({ x: d.x, y: d.y - d.h }) || v.seen(d)) {
    const Y = d.y - d.h; if (d.h > 0) { const r = x.createLinearGradient(d.x, Y, d.x + 60, Y - 240); r.addColorStop(0, 'rgba(230,255,248,.85)'); r.addColorStop(1, 'rgba(200,220,255,0)'); x.strokeStyle = r; x.lineWidth = 10; x.beginPath(); x.moveTo(d.x, Y); x.lineTo(d.x + 60, Y - 240); x.stroke(); }
    sparkle(x, d.x, Y, 1 - d.m * .7, v); if (d.h === 0) { x.beginPath(); x.ellipse(d.x, d.y, 58, 29, 0, 0, 7); x.strokeStyle = 'rgba(200,255,241,.8)'; x.lineWidth = 3; x.stroke(); if (d.m > .02) meter(x, d.x, d.y - 62, 1 - d.m); label(x, 'Mondstaub', d.x, d.y + 48, '#dffff6'); }
  }
  if (g.carry && live(h) && v.seen(h)) { for (let i = 0; i < g.carry; i++) sparkle(x, h.x + (i - (g.carry - 1) / 2) * 30, h.y - 92, .75, v); if (g.cm > .02) meter(x, h.x, h.y - 122, 1 - g.cm); }
  for (const e of G.ents) if (live(e) && v.seen(e)) {
    if (e.k === 'morva') label(x, 'Morva', e.x, e.y + 27, '#ffc9dd'); if (e.lamp) { glowAt(x, 0, e.x + 12, e.y - 26, 70, .8); label(x, 'Laternenträger', e.x, e.y + 27, '#ffe08a'); }
    if (e.daze > G.t) for (let i = 0; i < 3; i++) { const a = v.clock * 4 + i * 2.1; sunDisc(x, '#c8fff1', e.x + Math.cos(a) * 15, e.y - 50 + Math.sin(a) * 5, 3.6, 5); }
  }
}
function meter(x, X, Y, q) { x.fillStyle = 'rgba(30,10,44,.8)'; x.fillRect(X - 27, Y - 2, 54, 8); x.fillStyle = q > .4 ? '#c8fff1' : '#ff9a5a'; x.fillRect(X - 25, Y, 50 * q, 4); }
function sparkle(x, X, Y, q, v) { glowAt(x, 1, X, Y - 8, 85 * q + 20, .85); for (let i = 0; i < 9; i++) { const a = i * 2.4 + (v.calm ? 0 : v.clock * .7), r = 4 + i * 2.6 * q, s = 1.6 + (v.calm ? 1 : 1 + Math.sin(v.clock * 5 + i * 2)) * 1.1; sunDisc(x, i % 3 ? '#e6fff8' : '#ffffff', X + Math.cos(a) * r, Y - 8 + Math.sin(a) * r * .6, s * q + 1, 4); } }
function nyraMini(x) {               // Übersichtskarte
  const g = G.sg; for (const c of g.clouds || []) { x.fillStyle = 'rgba(40,24,92,.45)'; x.beginPath(); x.ellipse(c[0], c[1], c[2], c[3], 0, 0, 7); x.fill(); }
  for (const d of g.dust || []) { oval(x, '#2c1238', d.x, d.y, 74); sunDisc(x, '#dffff6', d.x, d.y, 58, 5); }
}

/* ---------- Gesichter ---------- */
function nyraFace(x, w, S) {         // true, wenn das Gesicht hierher gehört
  if (w !== 'morva' && w !== 'ilan' && w !== 'kind' && w !== 'traeger') return false; const day = w === 'kind' || w === 'traeger';
  x.save(); x.scale(S / 120, S / 120); x.lineCap = x.lineJoin = 'round'; const g = x.createLinearGradient(0, 0, 0, 120); (w === 'morva' ? ['#7a3566', '#240c30'] : w === 'ilan' ? ['#5b6390', '#1c1a3c'] : w === 'kind' ? ['#4d6a94', '#222450'] : ['#8a6a3c', '#33213a']).forEach((c, i) => g.addColorStop(i, c)); x.fillStyle = g; x.fillRect(0, 0, 120, 120);
  const skin = { morva: '#a08cc2', ilan: '#9fa0cc', kind: '#dda077', traeger: '#d3a07c' }[w], low = { morva: '#75609c', ilan: '#7476a8', kind: '#b8764f', traeger: '#a87653' }[w];
  const eyes = (c, y, o, r = 5.4) => { for (const X of [48, 72]) { oval(x, '#fffaf0', X, y, r, o); oval(x, c, X + .6, y, 2.9, Math.min(3.2, o)); } }, mouth = (a, b, c, f) => { x.beginPath(); x.moveTo(51, a); x.quadraticCurveTo(60, b, 69, c); x.strokeStyle = f; x.lineWidth = 2.6; x.stroke(); };
  if (w === 'morva') {
    shape(x, '#4a1a38', 'M10 122Q14 92 44 86L76 86Q106 92 110 122z'); shape(x, '#c9cdf0', 'M40 86L60 106L80 86L86 92L60 120L34 92z'); shape(x, '#2a1238', 'M30 66Q22 20 60 14Q98 20 90 66L84 84L36 84z'); shape(x, low, 'M50 74h20v16q-10 8 -20 0z'); oval(x, skin, 60, 55, 23, 27);
    shape(x, '#2a1238', 'M35 58Q32 24 64 20Q92 26 86 56Q80 38 62 34Q46 38 35 58z'); shape(x, '#d9d3ea', 'M62 20Q46 24 38 46Q50 34 66 33z'); eyes('#b0467c', 55, 3); line(x, '#2a1238', 3, 41, 49, 54, 50); line(x, '#2a1238', 3, 66, 47, 79, 45); line(x, low, 2, 60, 57, 58, 65, 61, 66); mouth(75, 75, 72, '#5b2350'); line(x, '#e8d7f2', 2, 44, 62, 50, 70); crescent(x, '#c8fff1', 60, 110, 5);
  } else if (w === 'ilan') {
    shape(x, '#3c3f66', 'M16 122Q22 96 46 90L74 90Q98 96 104 122z'); shape(x, low, 'M52 76h16v16q-8 7 -16 0z'); oval(x, skin, 60, 56, 23, 28); shape(x, '#2a2440', 'M34 62Q26 22 58 17Q96 18 87 60L80 40L70 48L62 34L52 47L44 38z'); eyes('#dff6ff', 56, 5, 6); line(x, '#2a2440', 2.4, 42, 45, 54, 43); line(x, '#2a2440', 2.4, 66, 43, 78, 45); line(x, low, 2.4, 42, 63, 52, 65); line(x, low, 2.4, 68, 65, 78, 63); mouth(76, 74, 76, '#4d4576');
  } else if (w === 'kind') {
    shape(x, '#8fb0c9', 'M22 122Q28 100 48 95L72 95Q92 100 98 122z'); shape(x, low, 'M53 82h14v14q-7 6 -14 0z'); oval(x, skin, 60, 60, 26, 27); shape(x, '#6b3f22', 'M32 66Q22 24 60 20Q98 24 88 66Q86 44 72 40Q50 46 40 42Q34 50 32 66z'); for (const X of [28, 92]) oval(x, '#6b3f22', X, 66, 7, 11); eyes('#3d5a80', 61, 6.2, 6.4); for (const X of [49.5, 73.5]) oval(x, '#fff', X, 59, 1.4); line(x, '#6b3f22', 2.2, 43, 50, 53, 48); line(x, '#6b3f22', 2.2, 67, 48, 77, 50); oval(x, low, 60, 69, 2.4, 1.8); mouth(77, 81, 77, '#8d3f30');
  } else {
    shape(x, '#5a4638', 'M10 122Q16 94 44 88L76 88Q104 94 110 122z'); shape(x, low, 'M50 74h20v18q-10 8 -20 0z'); oval(x, skin, 60, 57, 24, 27); shape(x, '#d9d2c6', 'M37 64Q42 74 52 70Q60 66 68 70Q78 74 83 64Q84 92 60 98Q36 92 37 64z'); shape(x, '#3f3430', 'M26 46Q60 34 94 46L84 40Q82 16 60 16Q38 16 36 40z'); eyes('#6b4a24', 55, 2.8); line(x, '#d9d2c6', 3.4, 41, 49, 54, 50); line(x, '#d9d2c6', 3.4, 66, 50, 79, 49); line(x, low, 3, 60, 56, 57, 65, 62, 66); mouth(77, 79, 77, '#8f4a35');
  }
  x.restore(); return true;
}

/* ---------- Weltkarte: dieselbe Insel bei Nacht, über ihr der Mond, dem Scherben fehlen ---------- */
const NROAD = [[355, 330], [180, 440], [215, 610], [440, 645], [585, 520], [470, 440], [560, 300], [600, 170]];
function nyraAtlas(x, done) {
  const r = rng(41); x.setTransform(2, 0, 0, 2, 0, 0); x.lineCap = x.lineJoin = 'round'; const s = x.createLinearGradient(0, 0, 0, 750); s.addColorStop(0, '#0d1436'); s.addColorStop(1, '#1d2f5c'); x.fillStyle = s; x.fillRect(0, 0, 720, 750); for (let i = 0; i < 90; i++) oval(x, `rgba(225,240,255,${.25 + r() * .6})`, r() * 720, r() * 750, .7 + r() * 1.3);
  const coast = (k, f) => { x.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.283, w = 1 + .05 * Math.sin(a * 5 + 1) + .035 * Math.sin(a * 11) + .02 * Math.sin(a * 23); x.lineTo(360 + Math.cos(a) * (322 * w + k), 420 + Math.sin(a) * (295 * w + k)); } x.closePath(); x.fillStyle = f; x.fill(); };
  coast(18, 'rgba(150,190,255,.14)'); coast(8, 'rgba(150,190,255,.22)'); coast(0, '#39406e'); x.save(); x.clip(); for (let i = 0; i < 110; i++) oval(x, i % 2 ? 'rgba(84,98,150,.4)' : 'rgba(36,36,80,.4)', r() * 720, r() * 750, 20 + r() * 46, 9 + r() * 20);
  for (let i = 0; i < done; i++) { const [a, b] = NROAD[i], q = x.createRadialGradient(a, b, 0, a, b, 150); q.addColorStop(0, 'rgba(190,240,240,.6)'); q.addColorStop(1, 'rgba(150,210,235,0)'); x.fillStyle = q; x.fillRect(0, 0, 720, 750); } x.restore();
  const way = smooth(NROAD); x.setLineDash([3, 11]); for (const [w, c] of [[8, 'rgba(8,8,34,.6)'], [4.5, '#cfe6f5']]) line(x, c, w, ...way.flat()); x.setLineDash([]);
  const im = (k, a, b, z) => put(x, k, a, b, 1, z); im('base1', 300, 300, .46); im('pt_gate', 120, 425, .42); for (const [a, b] of [[255, 470], [282, 482], [140, 500]]) im('lush1', a, b, .55); im('house', 150, 590, .36); im('house', 262, 566, .32); im('lamp1', 188, 572, .5);
  oval(x, '#5f86b8', 500, 668, 64, 17); im('beacon0', 500, 662, .4); im('tower1', 540, 470, .62); im('tower0', 640, 480, .62); im('peak1', 430, 400, .55); im('peak1', 500, 385, .45); im('pt_heart0', 620, 300, .6); im('base0', 655, 195, .4);
  scarMoon(x, 360, 72, 46, [0, 0, 0, 1, 2, 3, 4, 4, 4][Math.min(done, 8)], '#101a40');
}
function scarMoon(x, X, Y, R, have, gap) {   // Mond, dem noch 4 - have Scherben fehlen
  glowAt(x, 1, X, Y, R * 2.8, .7); oval(x, '#dfeff5', X, Y, R); for (const [a, b, c] of [[-14, -10, 9], [12, 14, 7], [6, -20, 5]]) oval(x, '#bcd3e2', X + a * R / 46, Y + b * R / 46, c * R / 46, c * R / 54);
  x.save(); x.beginPath(); x.arc(X, Y, R + 1, 0, 7); x.clip(); [[.5, .2], [1.75, .22], [3.4, .2], [5.2, .24]].forEach(([a, k], i) => { if (i >= have) { x.beginPath(); x.moveTo(X + Math.cos(a) * R * .35, Y + Math.sin(a) * R * .35); x.lineTo(X + Math.cos(a - k) * R * 1.3, Y + Math.sin(a - k) * R * 1.3); x.lineTo(X + Math.cos(a + k * 1.6) * R * 1.3, Y + Math.sin(a + k * 1.6) * R * 1.3); x.closePath(); x.fillStyle = gap; x.fill(); } }); x.restore();
}
