// Bilder: vorab in 3D berechnete Bögen aus img/, Licht von links vorn. Boden: siehe ground.js
const PAL = [
  { main: '#ffc92e', deep: '#e4512b', lite: '#fff3c4', dark: '#8a2f1c', cloth: '#fbe6b4', metal: '#f6e7c4', glow: '255,206,96' },
  { main: '#8f6bff', deep: '#4a2b9c', lite: '#c8fff1', dark: '#22104a', cloth: '#6a4fc0', metal: '#8fa2d8', glow: '132,96,255' },
  { main: '#8fce5a', deep: '#5f6a5a', lite: '#d8ff9a', dark: '#3b4438', glow: '150,220,110' }
];
const Q = 2.5, SPR = {};
const poly = (x, f, ...p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } };
const oval = (x, f, a, b, rx, ry = rx, r = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, 7); x.fillStyle = f; x.fill(); };
const line = (x, c, w, ...p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
const shape = (x, f, d) => { x.fillStyle = f; x.fill(new Path2D(d)); };
const shade = (x, rx, ry = rx * .38) => oval(x, 'rgba(28,10,44,.32)', rx * .18, 1, rx, ry);

function crescent(x, f, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, .5, 5.2); x.arc(cx + r * .42, cy - r * .12, r * .78, 4.9, .75, true); x.closePath(); x.fillStyle = f; x.fill(); }
function sunDisc(x, f, cx, cy, r, n = 12) { x.fillStyle = f; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? r * .74 : r * 1.25; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); }

/* ---------- Berechnete Bilder ----------
   IMG: geladene Bögen. SPR: einzelnes Bild als Ausschnitt eines Bogens (b: Bogen, x y w0 h0: Ausschnitt, ox oy0: Lage im Bild).
   ANI: Figuren mit 5 Blickrichtungen und 11 Haltungen (0 steht, 1-6 geht, 7-10 schlägt zu). */
const IMG = {}, ANI = {};
const fetchImg = async u => { const r = await fetch(u); if (!r.ok) throw Error(u); return URL.createObjectURL(await r.blob()); };   // über blob:, damit die Bilder als eigene gelten
async function loadArt(tick) {
  const l = [...ATLAS.sheets, ...TILES.map(t => 't_' + t), ...['aurel', 'tilo', 'corvin', 'vael', 'nyra'].map(f => 'f_' + f)]; let n = 0;
  await Promise.all(l.map(async k => { const i = new Image(), src = '../gemeinsam/img/' + k + (/^[tf]_/.test(k) ? '.jpg' : '.webp'); i.src = await fetchImg(src).catch(() => fetchImg(src)).catch(() => src); await i.decode(); IMG[k] = /^[tf]_/.test(k) || !self.createImageBitmap ? i : await createImageBitmap(i).catch(() => i); tick(++n / l.length); }));
}
class Pic {
  constructor(q, w, h, oy, s) { [this.b, this.x, this.y, this.w0, this.h0, this.ox, this.oy0] = q; this.w = w; this.h = h; this.oy = oy; this.q = s; }
  at(x) { const q = this.q; x.drawImage(IMG[this.b], this.x, this.y, this.w0, this.h0, this.ox / q - this.w / 2, this.oy0 / q - this.h + this.oy, this.w0 / q, this.h0 / q); }
  get c() { if (!this.full) { const c = this.full = document.createElement('canvas'); c.width = Math.round(this.w * Q); c.height = Math.round(this.h * Q); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.scale(Q, Q); x.translate(this.w / 2, this.h - this.oy); this.at(x); } return this.full; }
  get dark() { if (!this.sh) { const z = .5, c = this.sh = document.createElement('canvas'); c.width = Math.ceil(this.w * z); c.height = Math.ceil(this.h * z); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.scale(z, z); x.translate(this.w / 2, this.h - this.oy); this.at(x); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#07090d'; x.fillRect(0, 0, c.width, c.height); } return this.sh; }
}
function paintSprites() {
  for (const s of [0, 1, 2]) {
    const g = document.createElement('canvas'); g.width = g.height = 256; const c = g.getContext('2d'), r = c.createRadialGradient(128, 128, 0, 128, 128, 128), p = ['255,176,84', '122,96,255', '150,220,110'][s];
    for (const [t, a] of [[0, 1], [.12, .62], [.3, .27], [.55, .09], [.8, .02], [1, 0]]) r.addColorStop(t, `rgba(${p},${a})`); c.fillStyle = r; c.fillRect(0, 0, 256, 256); SPR['glow' + s] = { c: g };
  }
  { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.scale(1, .5); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(214,220,228,1)'); g.addColorStop(.5, 'rgba(206,213,222,.5)'); g.addColorStop(1, 'rgba(200,208,218,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); SPR.mist = { c }; }
  { const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d'); x.scale(1, .5); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(5,7,10,.62)'); g.addColorStop(.5, 'rgba(5,7,10,.36)'); g.addColorStop(1, 'rgba(5,7,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); SPR.foot = { c }; }
  for (const n in ATLAS.pic) { const [w, h, oy, ...q] = ATLAS.pic[n]; SPR[n] = new Pic(q, w, h, oy, ATLAS.q); }
  const frames = (n, b) => { const [w, h, oy, f, u] = ATLAS.ani[n]; return f.map(q => new Pic(b ? [b, ...q.slice(1)] : q, w, h, oy, u || ATLAS.uq)); };
  for (const n in ATLAS.ani) if (!n.endsWith('.n')) { ANI[n] = frames(n); SPR[n] ??= ANI[n][11]; }
  // Steinwesen: ein Körper, das Leuchten in den Rissen bekommt die Farbe der Seite
  for (const [n, k, col] of [['titan', 'titan0', '#ffb04a'], ['titan', 'titan1', '#9a78ff'], ['titan', 'titan2', '#b4f07c'], ['guard2', 'guard2', '#a6f06a']]) {
    const i = IMG['u_' + n + '.n'], c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    IMG[k + '.n'] = c; ANI[k + '.n'] = frames(n + '.n', k + '.n'); ANI[k] = ANI[n]; SPR[k] ??= ANI[k][11];
  }
}
const put = (x, n, px, py, flip = 1, s = 1, sq = 1) => { x.save(); x.translate(px, py); x.scale(flip * s, s * sq); SPR[n].at(x); x.restore(); };
function gild(n) {                   // Corvins Goldgarde: dieselben Bilder, ausgebleicht und golden
  const g = 'g:' + n; if (SPR[g]) return g; const p = SPR[n], b = 'g:' + p.b, tint = q => { const o = new Pic([b, q.x, q.y, q.w0, q.h0, q.ox, q.oy0], q.w, q.h, q.oy, q.q); return o; };
  if (!IMG[b]) { const i = IMG[p.b], c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,214,120,.42)'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = 'rgba(255,250,235,.22)'; x.fillRect(0, 0, c.width, c.height); IMG[b] = c; }
  SPR[g] = tint(p); if (ANI[n]) { ANI[g] = ANI[n].map(tint); SPR[g] = ANI[g][ANI[n].indexOf(p)] || SPR[g]; } return g;
}
const footing = (x, px, py, r) => x.drawImage(SPR.foot.c, px - r, py - r * .5, r * 2, r);

// Boden in zwei Fassungen: im Licht blühend, in der Dunkelheit tot. ui.js blendet örtlich dazwischen.
const GS = .6; let ground = null, barren = null, decor = [];
function rng(seed) { return () => (seed = seed * 16807 % 2147483647) / 2147483647; }
// Aus dem kürzesten Weg wird ein geschwungener Pfad, der Bergen und Wasser ausweicht
function wander(p, rnd) {
  const o = [p[0]], end = p[p.length - 1]; let c = p[0];
  for (let g = 0; g < 60; g++) { let k = p.length - 1; const s = p.indexOf(c); while (k > s + 1 && !(Math.hypot(p[k][0] - c[0], p[k][1] - c[1]) < 420 && clear(...c, ...p[k]))) k--; c = p[Math.min(k, p.length - 1)]; o.push(c); if (c === end) break; }
  const f1 = 90 + rnd() * 50, f2 = 45 + rnd() * 20, a1 = rnd() * 6.3, a2 = rnd() * 6.3, q = []; let len = 0; const total = o.reduce((a, v, i) => i ? a + Math.hypot(v[0] - o[i - 1][0], v[1] - o[i - 1][1]) : 0, 0);
  for (let i = 1; i < o.length; i++) {
    const [ax, ay] = o[i - 1], [bx, by] = o[i], d = Math.hypot(bx - ax, by - ay) || 1, n = Math.max(1, Math.round(d / 48));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const t = k / n, l = len + d * t, w = Math.min(1, l / 150, (total - l) / 150); let m = (Math.sin(l / f1 + a1) * 34 + Math.sin(l / f2 + a2) * 11) * Math.max(0, w); const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      if (terrAt(x, y) === BRIDGE || terrAt(x, y) === RIVER) m = 0;
      const ok = m => { const X = x - (by - ay) / d * m, Y = y + (bx - ax) / d * m; return [[0, 0], [30, 0], [-30, 0], [0, 24], [0, -24]].every(v => { const t = terrAt(X + v[0], Y + v[1]); return !wall(t) && (m === 0 || t !== RIVER); }); };
      while (Math.abs(m) > 4 && !ok(m)) m *= .5; if (Math.abs(m) <= 4) m = 0; q.push([x - (by - ay) / d * m, y + (bx - ax) / d * m]);
    }
    len += d;
  }
  return smooth(q);
}
const life = new Float32Array(GW * GH), mask = document.createElement('canvas'); mask.width = GW; mask.height = GH;
const mc = mask.getContext('2d'), mi = mc.createImageData(GW, GH); let row = 0;
function lifeGoal(c) {
  const p = mid(c), w = stage && stage.wave; if (w && Math.hypot(w.x - p[0], w.y - p[1]) < w.r) return w.s ? 0 : 1; if (stage && stage.split) return clamp((W / 2 - p[0]) / 300 + .5, 0, 1);
  if (terr[c] === GLOW) return 1; if (stage && stage.grow !== undefined) return clamp(stage.grow * 1.6 - .6 * (p[0] / W * .75 + (c * 7919 % 17) / 17 * .25), 0, 1); return bloomAt(p[0], p[1]); }
function lifeInit() { for (let c = 0; c < life.length; c++) life[c] = lifeGoal(c); lifeMask(); }
function lifeStep(dt) {              // pro Bild ein Sechstel der Karte
  if (stage) { const v = dt * 1.5; for (let c = 0; c < life.length; c++) { const g = lifeGoal(c), s = v * (.6 + (c * 7919 % 17) / 17 * .8); life[c] = stage.grow !== undefined ? g : life[c] + clamp(g - life[c], -s, s); } return lifeMask(); }   // in Szenen jedes Bild ganz, sonst sieht man Stufen
  const v = dt * 6 * .32; for (let k = 0; k < 10; k++) { row = (row + 1) % GH; for (let i = 0; i < GW; i++) { const c = row * GW + i, g = lifeGoal(c), s = v * (.6 + (c * 7919 % 17) / 17 * .8); life[c] += clamp(g - life[c], -s, s); } }
  lifeMask();
}
function lifeMask() { for (let c = 0; c < life.length; c++) { const v = life[c]; mi.data[c * 4 + 3] = 255 * (1 - v * v * (3 - 2 * v)); } mc.putImageData(mi, 0, 0); }
const lifeAt = (x, y) => life[cellOf(x, y)];

const portrait = (x, w, S) => { x.imageSmoothingQuality = 'high'; x.drawImage(IMG['f_' + w], 0, 0, S, S); };   // Gesichter der Kampagne
