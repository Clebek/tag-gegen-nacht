// Karten und Wegfindung. Jede Karte wird nur zur Hälfte beschrieben, die andere Hälfte entsteht durch
// Drehung um die Mitte. So haben Tag und Nacht genau gleiche Bedingungen.
// Flächen: [x, y, Radius x, Radius y]
const MAPS = [
  { name: 'Flusstal', sources: [[760, 430], [700, 1400], [1500, 260], [1500, 900]], guards: [0, 0, 2, 3],
    river: [[1250, -60], [1180, 250], [1320, 500], [1390, 710], [1500, 900]], bridges: [[1180, 250], [1362, 625]],
    rock: [[1050, 830, 85, 130], [470, 170, 130, 70], [1090, 1700, 140, 70]], lake: [[1060, 1380, 120, 75]],
    wood: [[880, 1130, 150, 95], [930, 170, 150, 80], [330, 1560, 150, 90], [1500, 590, 85, 90]], glow: [[1290, 1240, 95, 70], [860, 700, 80, 55]] },
  { name: 'Gebirgspass', sources: [[640, 380], [640, 1420], [1500, 240], [1500, 900]], guards: [0, 1, 2, 3],
    rock: [[1500, 570, 105, 170], [1060, 620, 130, 85], [1010, 1480, 120, 80], [850, 930, 65, 100], [1230, 1690, 190, 70], [280, 150, 170, 80]],
    wood: [[1180, 960, 110, 120], [980, 250, 140, 85], [1250, 1330, 110, 80], [330, 1320, 110, 80]], glow: [[1230, 340, 85, 60], [1000, 1190, 85, 60]], lake: [[440, 1690, 170, 60]] },
  { name: 'Seenland', sources: [[800, 340], [760, 1440], [1500, 400], [1090, 900]], guards: [0, 0, 3, 2],
    river: [[1580, -60], [1450, 180], [1520, 400], [1450, 610], [1500, 900]], bridges: [[1470, 590]],
    lake: [[1325, 890, 120, 110], [1120, 580, 140, 85], [1090, 1270, 135, 80], [420, 230, 150, 80]],
    rock: [[1140, 160, 110, 80], [760, 1010, 70, 85], [1290, 1580, 90, 80]], wood: [[860, 720, 120, 85], [1240, 1440, 90, 70], [450, 1590, 170, 90], [1260, 340, 90, 80]], glow: [[1310, 1130, 80, 55], [610, 620, 80, 55]] },
  // Offene Wiese der ersten Version, nur noch für alte Spielstände
  { name: 'Wiese', old: true, sources: [[760, 430], [700, 1400], [1500, 260], [1500, 900], [1500, 1540], [2300, 400], [2240, 1370]] }
];
MAPS[0].titan = MAPS[1].titan = [1500, 748]; MAPS[2].titan = [1500, 900];   // Schlafplatz des Steinhirschs
const CELL = 30; let GW = 100, GH = 60;   // Zellen der geladenen Karte, große Karten bringen ihre eigene Größe mit (size)
const GRASS = 0, RIVER = 1, WOOD = 2, GLOW = 3, ROCK = 4, LAKE = 5, BRIDGE = 6, ICE = 7;
let MAP = null, SOURCES = [], terr = new Uint8Array(GW * GH), ice0 = new Uint8Array(GW * GH), fields = new Map();   // ice0: Zellen, die zum Eis gehören

const playable = i => Number.isInteger(i) && i >= 0 && !!MAPS[i] && (i < 3 || !!MAPS[i].big);   // Karten für freies Spiel und Partien gegeneinander
const turn = p => [GW * CELL - p[0], GH * CELL - p[1], ...p.slice(2)];
const both2 = l => (l || []).flatMap(p => { const t = turn(p); return Math.hypot(t[0] - p[0], t[1] - p[1]) < 2 ? [p] : [p, t]; });
const segDist = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y); };
function loadMap(i) {
  const m = MAPS[i], both = m.solo ? l => l || [] : both2; fields.clear();
  const [cw, ch] = m.size || [100, 60]; if (cw !== GW || ch !== GH) { GW = cw; GH = ch; terr = new Uint8Array(GW * GH); ice0 = new Uint8Array(GW * GH); } if (typeof sizeWorld === 'function') sizeWorld(GW * CELL, GH * CELL);
  MAP = { i, name: m.name, titan: m.titan, old: m.old, rock: both(m.rock), lake: both(m.lake), wood: both(m.wood), glow: both(m.glow), bridges: both(m.bridges), river: m.river ? smooth(m.solo ? m.river : [...m.river, ...m.river.slice(0, -1).reverse().map(turn)]) : null, guards: [],
    home: m.home || [[330, 900], [2670, 900]], solo: m.solo, bog: m.bog || [], lava: m.lava, ice: m.ice || [], isle: m.isle || [], snow: m.snow, town: m.town, hue: m.hue, cols: m.cols, way: m.way || [], spots: m.spots || [], ways: [m.way, m.way2, m.way3].filter(Boolean),
    big: !!m.big, sand: m.sand, starts: m.starts ? [m.starts, m.starts.map(turn)] : null, den: m.den, lairs: both(m.lairs), chests: both(m.chests), trails: (m.trails || []).flatMap(g => [g, g.map(turn)]), roam: (m.roam || []).flatMap(l => [l, l.map(turn)]), gates: (m.gates || []).flatMap(g => [g, g.map(turn)]), worm: !!m.worm };
  if (m.big) MAP.home = [m.home[0], turn(m.home[0])];
  SOURCES = m.old ? m.sources : both(m.sources);
  if (!m.old) SOURCES.forEach((s, k) => { const j = m.sources.findIndex(q => (q[0] === s[0] && q[1] === s[1]) || (GW * CELL - q[0] === s[0] && GH * CELL - q[1] === s[1])); MAP.guards[k] = m.guards[j]; });
  const inside = (l, x, y) => l.some(e => ((x - e[0]) / e[2]) ** 2 + ((y - e[1]) / e[3]) ** 2 < 1);
  for (let j = 0; j < GH; j++) for (let k = 0; k < GW; k++) {
    const x = (k + .5) * CELL, y = (j + .5) * CELL; let t = GRASS;
    if (inside(MAP.wood, x, y)) t = WOOD;
    if (inside(MAP.glow, x, y)) t = GLOW;
    if (MAP.river) for (let n = 1; n < MAP.river.length; n++) if (segDist(x, y, MAP.river[n - 1], MAP.river[n]) < 40) { t = RIVER; break; }
    if (inside(MAP.bog, x, y)) t = RIVER;
    if (inside(MAP.ice, x, y) && !inside(MAP.isle, x, y)) t = ICE;
    if (inside(MAP.lake, x, y)) t = LAKE;
    if (inside(MAP.rock, x, y)) t = ROCK;
    if (MAP.bridges.some(b => Math.abs(b[0] - x) < 85 && Math.abs(b[1] - y) < 34)) t = BRIDGE;
    if (SOURCES.some(s => Math.hypot(s[0] - x, (s[1] - y) * 1.3) < 115) || MAP.home.some(h => h && Math.hypot(h[0] - x, h[1] - y) < 230)) t = GRASS;
    if (m.titan && Math.hypot(m.titan[0] - x, (m.titan[1] - y) * 1.2) < 82) t = GRASS;
    if (m.big && (MAP.starts.flat().some(h => Math.hypot(h[0] - x, h[1] - y) < 230) || MAP.gates.flat().some(g => Math.hypot(g[0] - x, g[1] - y) < 100) || MAP.chests.some(g => Math.hypot(g[0] - x, g[1] - y) < 60) || (m.den && Math.hypot(m.den[0] - x, (m.den[1] - y) * 1.2) < 150))) t = GRASS;
    terr[j * GW + k] = t; ice0[j * GW + k] = t === ICE ? 1 : 0;
  }
}
function smooth(p) {                 // Catmull-Rom, damit der Fluss rund verläuft
  const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    for (let t = 0; t < 1; t += .125) o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t))); }
  o.push(p[p.length - 1]); return o;
}
// Spieler: 0 Tag, 1 Nacht, im Teamspiel dazu 2 Tag und 3 Nacht. Was dem zweiten Spieler einer Seite gehört, trägt b: 1
const plr = e => e.s > 1 ? -1 : e.s + (e.b ? 2 : 0), isOf = (e, p) => e.s === (p & 1) && !!e.b === p > 1;
const cellOf = (x, y) => Math.max(0, Math.min(GH - 1, y / CELL | 0)) * GW + Math.max(0, Math.min(GW - 1, x / CELL | 0));
const terrAt = (x, y) => terr[cellOf(x, y)];
const wall = t => t === ROCK || t === LAKE;
const blocked = (x, y) => wall(terrAt(x, y));
const mid = c => [(c % GW + .5) * CELL, ((c / GW | 0) + .5) * CELL];
function freeSpot(x, y) {            // nächster begehbarer Punkt
  if (!blocked(x, y)) return [x, y];
  let b = null, bd = 1e9; for (let c = 0; c < terr.length; c++) if (!wall(terr[c])) { const p = mid(c), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = p; } }
  return b;
}
function clear(x, y, a, b) {         // gerade Linie ohne Hindernis und ohne Wasser?
  const d = Math.hypot(a - x, b - y), n = Math.ceil(d / 14); let s = -1;
  for (let i = 0; i <= n; i++) { const X = x + (a - x) * i / n, Y = y + (b - y) * i / n, t = terrAt(X, Y); if (s < 0) s = t; if (wall(t) || (t === RIVER && s !== RIVER)) return false; if (d > 40 && i > 1 && i < n - 1 && (blocked(X + 11, Y) || blocked(X - 11, Y) || blocked(X, Y + 9) || blocked(X, Y - 9))) return false; }
  return true;
}
const NB = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
function field(goal) {               // Entfernung jeder Zelle zum Ziel (Dijkstra), für alle Einheiten mit gleichem Ziel nutzbar
  let f = fields.get(goal); if (f) return f;
  f = new Float64Array(GW * GH).fill(1e9); f[goal] = 0;
  const h = [[0, goal]];
  const push = v => { let i = h.push(v) - 1; while (i) { const p = i - 1 >> 1; if (h[p][0] <= v[0]) break; h[i] = h[p]; i = p; } h[i] = v; };
  const pop = () => { const r = h[0], v = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= v[0]) break; h[i] = h[c]; i = c; } h[i] = v; } return r; };
  while (h.length) {
    const [d, c] = pop(); if (d > f[c]) continue; const x = c % GW, y = c / GW | 0;
    for (const [i, j, w] of NB) {
      const a = x + i, b = y + j; if (a < 0 || b < 0 || a >= GW || b >= GH) continue; const n = b * GW + a, t = terr[n]; if (wall(t)) continue;
      if (i && j && (wall(terr[y * GW + a]) || wall(terr[b * GW + x]))) continue;
      const v = d + w * (t === RIVER ? 2.4 : t === WOOD ? 1.25 : 1); if (v < f[n] - .001) { f[n] = v; push([v, n]); }
    }
  }
  if (fields.size > 60) fields.delete(fields.keys().next().value);
  fields.set(goal, f); return f;
}
function hub(x, y) {                 // große Karten: ferne Ziele zusammenfassen, damit ein Trupp nicht für jede Einheit einen eigenen Weg rechnet
  const c = cellOf(x, y), a = Math.min(GW - 1, (c % GW >> 2) * 4 + 2), b = Math.min(GH - 1, ((c / GW | 0) >> 2) * 4 + 2), n = b * GW + a; return !wall(terr[n]) && clear(...mid(n), x, y) ? n : c;
}
function waypoint(x, y, tx, ty) {    // nächster Zwischenpunkt auf dem Weg zum Ziel
  if (clear(x, y, tx, ty)) return [tx, ty];
  const f = field(MAP.big && Math.hypot(tx - x, ty - y) > 420 ? hub(tx, ty) : cellOf(tx, ty)); let c = cellOf(x, y), best = null;
  for (let k = 0; k < 9; k++) {
    const X = c % GW, Y = c / GW | 0; let n = c, v = f[c];
    for (const [i, j] of NB) { const a = X + i, b = Y + j; if (a < 0 || b < 0 || a >= GW || b >= GH) continue; if (i && j && (wall(terr[Y * GW + a]) || wall(terr[b * GW + X]))) continue; const q = f[b * GW + a]; if (q < v) { v = q; n = b * GW + a; } }
    if (n === c) break; c = n; const p = mid(c); if (!best || clear(x, y, ...p)) best = p; else break;
  }
  return best || [tx, ty];
}
function route(a, b) {               // ganzer Weg als Punktliste, für gemalte Pfade
  const o = [[...a]]; let p = a; for (let i = 0; i < 160; i++) { if (Math.hypot(p[0] - b[0], p[1] - b[1]) < 45) break; const f = field(cellOf(...b)), c = cellOf(...p); let n = c; for (const [i2, j] of NB) { const q = c + i2 + j * GW; if (q >= 0 && q < f.length && f[q] < f[n]) n = q; } if (n === c) break; p = mid(n); o.push(p); }
  o.push([...b]); return o;
}
