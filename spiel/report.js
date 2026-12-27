// Auswertung nach der Partie: Karte zum Zurückspulen, Verlauf, Vergleich und Wendepunkte
const INK = ['#c47a00', '#6a3fc4'];  // Tag und Nacht in den Grafiken, auf Trennbarkeit geprüft
const mmss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const num = v => (v % 1 ? v.toFixed(1).replace('.', ',') : String(v).replace(/\B(?=(\d{3})+$)/g, '.'));
const SERIES = [['Fläche', 1, ' %', 'Anteil der Karte in den Licht- und Schattenfeldern'], ['Truppen', 3, '', 'Einheiten auf dem Feld, ohne Held'], ['Türme', 5, '', 'Stehende Türme'], ['Essenz', 7, '', 'Erzeugte Essenz seit Beginn']];
let rep = null;
function report(o) {                 // o: {el, title, sub, home, units, me, next}
  const R = G.rec, S = R.s, end = S[S.length - 1][0], t0 = S[0][0]; cancelAnimationFrame(rep && rep.raf);
  rep = { o, S, R, end, t0, t: end, m: 0, run: false, raf: 0 };
  const key = s => `<span><i style="background:${INK[s]}"></i>${o.home[s]}${s === o.me ? o.team ? ' (dein Team)' : ' (du)' : ''}</span>`;
  const sum = a => Object.values(a).reduce((x, y) => x + y, 0), most = i => [0, 1].map(s => Math.max(...S.map(r => r[i + s]))), two = f => [f(0), f(1)];
  const bar = (n, v, u = '', img) => { const m = Math.max(...v, .001); return `<tr><th scope="row">${img ? `<img alt="" src="${img[0]}">` : ''}<span>${n}</span>${img ? `<img alt="" src="${img[1]}">` : ''}</th>${[0, 1].map(s => `<td class="d${s}"><b>${num(v[s])}${u}</b><i><u style="width:${v[s] / m * 100}%;background:${INK[s]}"></u></i></td>`).join('')}</tr>`; };
  const table = (cap, rows) => `<table class="duel"><caption>${cap}</caption><thead><tr><th>Wert</th><th>${o.home[0]}</th><th>${o.home[1]}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
  const r1 = v => Math.round(v), pic = k => [0, 1].map(s => SPR[k + s].c.toDataURL());
  o.el.innerHTML = `<h1>${o.title}</h1><p class="sub">${o.sub}</p>
  <div class="tiles"><div><b>${mmss(G.t)}</b>Spieldauer</div>${G.sg && !MAP.home[0] ? `<div><b>${num(G.kills[0])}</b>Gegner besiegt</div>` : `<div><b>${num(most(1)[o.me])} %</b>deine größte Fläche</div>`}<div><b>${num(sum(R.tr[o.me]))}</b>Einheiten ausgebildet</div></div>
  <section><h2>So lief die Partie</h2><div class="keys">${key(0)}${key(1)}</div>
    <canvas id="rMap" role="img" aria-label="Karte der Partie zum gewählten Zeitpunkt"></canvas>
    <div class="scrub"><button id="rPlay" aria-label="Verlauf abspielen"><svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z"/></svg></button><input id="rT" type="range" min="${t0}" max="${end}" step="0.5" value="${end}" aria-label="Zeitpunkt"><output id="rNow"></output></div>
    <div class="chips">${SERIES.map((q, i) => `<button data-i="${i}">${q[0]}</button>`).join('')}</div>
    <p id="rCap"></p><div id="rVal"></div><div id="rPlot"></div>
    <p class="note">Dunkle Streifen sind Nächte.${R.from > 2 ? ` Diese Partie wurde erst ab Minute ${mmss(R.from)} mitgeschrieben.` : ''}</p>
    <details><summary>Verlauf als Zahlen</summary><div class="wide"><table class="nums"><thead><tr><th>Zeit</th>${SERIES.map(q => `<th colspan="2">${q[0]}</th>`).join('')}</tr><tr><th></th>${SERIES.map(() => '<th>Tag</th><th>Nacht</th>').join('')}</tr></thead><tbody>${Array.from({ length: 9 }, (_, i) => S[Math.round(i * (S.length - 1) / 8)]).filter((r, i, a) => a.indexOf(r) === i).map(r => `<tr><td>${mmss(r[0])}</td>${r.slice(1, 9).map(v => `<td>${num(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>
  </section>
  ${turns(o, R, S)}
  <section><h2>Im Vergleich</h2><div class="keys">${key(0)}${key(1)}</div>
  ${table('Ausgebildete Einheiten', Object.keys(o.units).map(k => bar(o.units[k][0].join(' / '), two(s => R.tr[s][k] || 0), '', pic(k))))}
  ${table('Bauen', [bar('Lager gebaut', two(s => R.made[s].camp)), bar('Türme gebaut', two(s => R.made[s].tower)), bar('Meiste Türme gleichzeitig', most(5)), bar('Größte Fläche', most(1), ' %'), bar('Ausbaustufen von Lagern und Basis', two(s => R.up[s].stage)), bar('Türme mit größerem Feld', two(s => R.up[s].far)), bar('Türme mit stärkerem Feld', two(s => R.up[s].bright)), bar('Verbesserungen der Truppen', two(s => Math.max(G.lvl[s], G.lvl[s + 3] || 0)))])}
  ${table('Kämpfen', [bar('Schaden ausgeteilt', two(s => r1(R.dmg[s]))), bar('Gebäude zerstört', two(s => sum(R.fell[1 - s]) + (R.st.some(q => q.k === 'base' && q.s !== s && q.b !== null) ? 1 : 0))), bar('Einheiten verloren', two(s => G.lost[s])), bar('Größtes Heer', most(3)), bar('Schaden durch die falsche Tageszeit erlitten', two(s => r1(R.sky[s])))])}
  ${table('Held und Essenz', [bar('Heldenstufe', two(s => Math.max(1, ...heroesOf(s).map(h => h.lv)))), bar('Held gefallen', R.hdie), bar('Fähigkeiten eingesetzt', R.cast), bar('Essenz erzeugt', two(s => r1(R.ess[s]))), bar('Essenz ausgegeben', two(s => r1(R.spent[s]))), bar('Einheiten teleportiert', R.tele), bar('Wächter besiegt', R.guard), bar('Sternschnuppen gefangen', R.star)])}
  </section>`;
  const $ = i => document.getElementById(i), pic0 = document.createElement('canvas'); pic0.width = 1000; pic0.height = 600; const px = pic0.getContext('2d'); px.drawImage(ground, 0, 0, 1000, 600); for (const q of MAP.rock) oval(px, '#6a6068', q[0] / 3, q[1] / 3, q[2] / 3, q[3] / 3); rep.pic = pic0;
  $('rT').oninput = () => { rep.run = false; seek2(+$('rT').value); };
  $('rPlay').onclick = () => { rep.run = !rep.run; if (rep.run) { if (rep.t >= end - .5) rep.t = t0; let l = performance.now(); const go = n => { if (!rep.run) return; seek2(Math.min(end, rep.t + (n - l) / 1000 * Math.max(8, (end - t0) / 14))); l = n; if (rep.t >= end) { rep.run = false; glyph(); } else rep.raf = requestAnimationFrame(go); }; rep.raf = requestAnimationFrame(go); } glyph(); };
  o.el.querySelectorAll('.chips button').forEach(b => b.onclick = () => { rep.m = +b.dataset.i; plot(); });
  const glyph = () => { $('rPlay').firstChild.firstChild.setAttribute('d', rep.run ? 'M5 3h5v18H5zM14 3h5v18h-5z' : 'M6 3l15 9-15 9z'); $('rPlay').setAttribute('aria-label', rep.run ? 'Anhalten' : 'Verlauf abspielen'); }; rep.glyph = glyph;
  const p = $('rPlot'), move = e => { const b = p.getBoundingClientRect(); rep.run = false; seek2(clamp(t0 + (e.clientX - b.left - 34) / (b.width - 44) * (end - t0), t0, end)); };
  p.onpointerdown = e => { p.setPointerCapture(e.pointerId); move(e); }; p.onpointermove = e => { if (e.buttons || e.pointerType === 'mouse') move(e); };
  plot();
}
function turns(o, R, S) {            // die wichtigsten Augenblicke, höchstens acht
  const T = [], who = s => o.home[s]; let first = [0, 0];
  for (const [t, s, k] of R.ev) {
    if (k === 'camp') { if (!first[s]++) T.push([t, s, 2, `${who(s)} errichtet das erste neue Lager.`]); }
    else if (k === 'gone') T.push([t, s ? 0 : 1, 3, `${who(s)} verliert ein Lager.`]);
    else if (k === 'tame') T.push([t, s, 4, `Der Steinhirsch folgt ${who(s)}.`]);
    else if (k === 'stage1' || k === 'stage2') T.push([t, s, 1, `${who(s)} wird auf Stufe ${k === 'stage1' ? 2 : 3} ausgebaut.`]);
    else if (k === 'five') T.push([t, s, 2, `${s ? 'Der Nachtheld' : 'Der Tagheld'} erreicht Stufe 5.`]);
    else if (k === 'hero') T.push([t, 1 - s, 1, `${s ? 'Der Nachtheld' : 'Der Tagheld'} fällt im Kampf.`]);
  }
  let best = null; for (let i = 0, j = 0; i < S.length; i++) { while (S[i][0] - S[j][0] > 60) j++; for (const s of [0, 1]) { const g = S[i][1 + s] - S[j][1 + s]; if (g > 5 && (!best || g > best[0])) best = [g, s, S[j][0], S[i][0]]; } }
  if (best) T.push([best[3], best[1], 5, `Größter Vorstoß: ${who(best[1])} gewinnt binnen einer Minute ${num(Math.round(best[0]))} Prozentpunkte der Karte.`]);
  const l = T.sort((a, b) => b[2] - a[2] || a[0] - b[0]).slice(0, 7), fall = R.st.find(q => q.k === 'base' && q.b !== null);
  l.push([G.t, G.over, 9, fall ? `${who(fall.s)} stürzt ein.` : 'Das Ziel der Partie ist erreicht.']); l.sort((a, b) => a[0] - b[0]);
  return `<section><h2>Wendepunkte</h2><ol class="turns">${l.map(q => `<li><time>${mmss(q[0])}</time><i style="background:${INK[q[1]]}"></i><span>${q[3]}</span></li>`).join('')}</ol></section>`;
}
const rowAt = t => { const S = rep.S; let i = 0; while (i < S.length - 1 && S[i + 1][0] <= t) i++; return S[i]; };
function seek2(t) {
  rep.t = t; const $ = i => document.getElementById(i), r = rowAt(t), q = SERIES[rep.m]; $('rT').value = t; $('rNow').textContent = mmss(t); if (rep.glyph) rep.glyph();
  $('rVal').innerHTML = [0, 1].map(s => `<span><i style="background:${INK[s]}"></i><b>${num(r[q[1] + s])}${q[2]}</b> ${rep.o.home[s]}</span>`).join('');
  const x = 34 + (t - rep.t0) / Math.max(1, rep.end - rep.t0) * (rep.w - 44), g = $('rCur'); if (g) { g.setAttribute('transform', `translate(${x} 0)`); [0, 1].forEach(s => g.children[1 + s].setAttribute('cy', rep.y(r[q[1] + s]))); }
  replay(t, r);
}
function plot() {
  const $ = i => document.getElementById(i), q = SERIES[rep.m], S = rep.S, w = rep.w = $('rPlot').clientWidth || 320, h = 190, a = 34, b = w - 10, max0 = Math.max(4, ...S.map(r => Math.max(r[q[1]], r[q[1] + 1]))), mag = 10 ** Math.floor(Math.log10(max0)), step = [1, 2, 2.5, 5, 10].map(v => v * mag / 2).find(v => v * 4 >= max0 && v % 1 === 0) || Math.ceil(max0 / 4), max = step * Math.ceil(max0 / step);
  const X = t => a + (t - rep.t0) / Math.max(1, rep.end - rep.t0) * (b - a), Y = rep.y = v => 160 - v / max * 146; let g = '';
  document.querySelectorAll('.chips button').forEach((c, i) => { c.classList.toggle('act', i === rep.m); c.setAttribute('aria-pressed', i === rep.m); }); $('rCap').textContent = q[3];
  for (let t = rep.t0, on = null; t <= rep.end + 1; t++) { const n = plainSun(t) < 0 && t < rep.end; if (n && on === null) on = t; if (!n && on !== null) { g += `<rect x="${X(on)}" y="14" width="${X(Math.min(t, rep.end)) - X(on)}" height="146" class="nt"/>`; on = null; } }
  for (let v = 0; v <= max; v += step) g += `<line x1="${a}" x2="${b}" y1="${Y(v)}" y2="${Y(v)}" class="${v ? 'gr' : 'ax'}"/><text x="${a - 6}" y="${Y(v) + 4}" text-anchor="end">${num(v)}</text>`;
  const min = (rep.end - rep.t0) / 60, st = [.5, 1, 2, 5, 10, 20].find(v => min / v <= w / 75) || 30; for (let m = Math.ceil(rep.t0 / 60 / st) * st; m * 60 <= rep.end; m += st) g += `<text x="${X(m * 60)}" y="178" text-anchor="middle">${mmss(m * 60)}</text>`;
  for (const s of [1, 0]) g += `<path d="${S.map((r, i) => (i ? 'L' : 'M') + X(r[0]).toFixed(1) + ' ' + Y(r[q[1] + s]).toFixed(1)).join('')}" fill="none" stroke="${INK[s]}" stroke-width="2.5" stroke-linejoin="round"/>`;
  $('rPlot').innerHTML = `<svg width="${w}" height="${h}" role="img" aria-label="${q[3]}, Verlauf über die Partie">${g}<g id="rCur"><line y1="14" y2="160" class="cur"/>${INK.map(c => `<circle r="5" fill="${c}" class="dot"/>`).join('')}</g></svg>`;
  seek2(rep.t);
}
function replay(t, row) {            // Karte zum Zeitpunkt t: Felder, Gebäude, Helden
  const c = document.getElementById('rMap'), w = c.clientWidth || 320, d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(w * d * H / W); } if (!c.height) return;
  const x = c.getContext('2d'), k = c.width / W, dark = (1 - plainSun(t)) / 2, up = q => q.a <= t + .1 && (q.b === null || q.b > t), L = rep.lay = rep.lay || document.createElement('canvas'); L.width = c.width; L.height = c.height; const y = L.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(rep.pic, 0, 0, c.width, c.height); x.fillStyle = `rgba(24,10,60,${.12 + .38 * dark})`; x.fillRect(0, 0, c.width, c.height);
  const st = rep.R.st.filter(up);
  for (const s of [0, 1]) {
    y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, L.width, L.height); y.scale(k, k); y.fillStyle = s ? '#7c50e0' : '#ffc02e';
    for (const q of st) if (q.s === s && q.o.filter(v => v <= t + 1).length % 2) { y.beginPath(); y.arc(q.x, q.y, q.f !== null && q.f <= t ? TOWUP.far.aura : DEF[q.k].aura, 0, 7); y.fill(); }
    x.globalAlpha = .55; x.drawImage(L, 0, 0); x.globalAlpha = 1;
  }
  x.setTransform(k, 0, 0, k, 0, 0); const u = 3000 / (w * 1.0);
  for (const q of st) { const r = (q.k === 'base' ? 8 : q.k === 'camp' ? 5.5 : 3.4) * u, f = q.s ? '#4a2b9c' : '#e08a00', p = o => q.k === 'tower' ? poly(x, o, q.x, q.y - r, q.x + r, q.y, q.x, q.y + r, q.x - r, q.y) : oval(x, o, q.x, q.y, r); p('#fff'); const z = r; x.save(); x.translate(q.x, q.y); x.scale(.7, .7); x.translate(-q.x, -q.y); p(f); x.restore(); }
  for (const s of [0, 1]) { const hx = row[9 + s * 2], hy = row[10 + s * 2]; if (hx < 0) continue; const S = rep.S.filter(r => r[0] <= t && r[0] > t - 40 && r[9 + s * 2] >= 0); x.beginPath(); for (const r of S) x.lineTo(r[9 + s * 2], r[10 + s * 2]); x.strokeStyle = s ? '#d9ccff' : '#fff3c4'; x.lineWidth = 2 * u; x.stroke(); if (s) crescent(x, '#fff', hx, hy, 7 * u); else sunDisc(x, '#fff', hx, hy, 6 * u, 8); oval(x, s ? '#4a2b9c' : '#e08a00', hx - (s ? 2 * u : 0), hy, s ? 0 : 3.4 * u); }
}
