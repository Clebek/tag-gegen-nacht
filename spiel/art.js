// Alle Bilder werden beim Start in kleine Zwischenbilder gemalt. Licht kommt von links oben.
const PAL = [
  { main: '#ffc92e', deep: '#e4512b', lite: '#fff3c4', dark: '#8a2f1c', cloth: '#fbe6b4', metal: '#f6e7c4', glow: '255,206,96' },
  { main: '#8f6bff', deep: '#4a2b9c', lite: '#c8fff1', dark: '#22104a', cloth: '#6a4fc0', metal: '#8fa2d8', glow: '132,96,255' },
  { main: '#8fce5a', deep: '#5f6a5a', lite: '#d8ff9a', dark: '#3b4438', glow: '150,220,110' }
];
const Q = 3, SPR = {};
function sprite(name, w, h, fn) {
  const c = document.createElement('canvas'); c.width = w * Q; c.height = h * Q;
  const x = c.getContext('2d'); x.scale(Q, Q); x.translate(w / 2, h - 10); x.lineJoin = x.lineCap = 'round'; fn(x);
  SPR[name] = { c, w, h };
}
function put(x, name, px, py, flip = 1, s = 1, sq = 1) {
  const p = SPR[name]; x.save(); x.translate(px, py); x.scale(flip * s, s * sq); x.drawImage(p.c, -p.w / 2, -p.h + 10, p.w, p.h); x.restore();
}
const poly = (x, f, ...p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } };
const oval = (x, f, a, b, rx, ry = rx, r = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, 7); x.fillStyle = f; x.fill(); };
const line = (x, c, w, ...p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
const shape = (x, f, d) => { x.fillStyle = f; x.fill(new Path2D(d)); };
const shade = (x, rx, ry = rx * .38) => oval(x, 'rgba(28,10,44,.32)', rx * .18, 1, rx, ry);

function crescent(x, f, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, .5, 5.2); x.arc(cx + r * .42, cy - r * .12, r * .78, 4.9, .75, true); x.closePath(); x.fillStyle = f; x.fill(); }
function sunDisc(x, f, cx, cy, r, n = 12) { x.fillStyle = f; x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? r * .74 : r * 1.25; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); x.fill(); }

function body(x, s, wd, ht, cloth) {  // Rumpf mit Umhang, Schattenseite rechts
  const p = PAL[s];
  shape(x, p.dark, `M${-wd * .5} -4h${wd * .35}v5h${-wd * .35}zM${wd * .12} -4h${wd * .35}v5h${-wd * .35}z`);
  shape(x, cloth, `M${-wd * .5} -${ht}Q0 -${ht + 5} ${wd * .5} -${ht}L${wd * .68} -4Q0 1 ${-wd * .68} -4z`);
  shape(x, 'rgba(40,10,50,.25)', `M${wd * .1} -${ht + 2}Q${wd * .4} -${ht + 2} ${wd * .5} -${ht}L${wd * .68} -4Q${wd * .4} -2 ${wd * .1} -1z`);
  shape(x, s ? p.main : p.deep, `M${-wd * .57} -${ht * .52}L${wd * .57} -${ht * .52}L${wd * .59} -${ht * .36}L${-wd * .59} -${ht * .36}z`);
}
function head(x, s, y, r, crest) {
  const p = PAL[s];
  if (s) { // Kapuze mit leuchtenden Augen
    shape(x, p.deep, `M${-r * 1.25} ${y + r}Q${-r * 1.5} ${y - r * 1.2} ${-r * .1} ${y - r * 1.9}Q${r * 1.5} ${y - r * 1.1} ${r * 1.25} ${y + r}z`);
    oval(x, '#150828', r * .18, y + r * .05, r * .86, r * .92); oval(x, p.lite, r * .02, y, r * .2, r * .27); oval(x, p.lite, r * .66, y, r * .18, r * .27);
    if (crest) crescent(x, p.lite, 0, y - r * 2, r * .85);
  } else {
    if (crest) { sunDisc(x, p.main, 0, y - r * .2, r * 1.55); oval(x, p.lite, 0, y - r * .2, r * 1.15); }
    oval(x, '#d98a5b', r * .1, y, r); oval(x, p.dark, r * .2, y + r * .08, r * .13, r * .2); oval(x, p.dark, r * .72, y + r * .08, r * .12, r * .2);
    shape(x, crest ? p.deep : p.main, `M${-r * 1.12} ${y + r * .1}Q${-r * 1.1} ${y - r * 1.25} ${r * .1} ${y - r * 1.2}Q${r * 1.15} ${y - r * 1.1} ${r * 1.15} ${y - r * .25}L${-r * .4} ${y - r * .25}L${-r * .5} ${y + r * .7}z`);
  }
}
function turret(x, s, X, y, h) {      // Ecktürmchen ausgebauter Lager
  const p = PAL[s], a = s ? '#5a45a6' : '#f3d9a4', b = s ? '#2f2060' : '#b97a48', w = 9;
  shape(x, a, `M${X - w} ${y}L${X - w + 2} ${y - h * .72}h${w * 2 - 4}L${X + w} ${y}Q${X} ${y + 5} ${X - w} ${y}z`); shape(x, b, `M${X + 1} ${y + 2}V${y - h * .72}h${w - 3}L${X + w} ${y}z`);
  shape(x, p.deep, `M${X - w - 3} ${y - h * .7}L${X} ${y - h}L${X + w + 3} ${y - h * .7}z`); shape(x, 'rgba(40,5,40,.25)', `M${X + 1} ${y - h * .7}L${X} ${y - h}L${X + w + 3} ${y - h * .7}z`);
  oval(x, p.lite, X, y - h * .48, 2.6, 4.4); oval(x, p.main, X, y - h - 3, 3.6);
}
function paintSprites() {
  for (const s of [0, 1, 2]) {
    const p = PAL[s];
    const g = document.createElement('canvas'); g.width = g.height = 256; const c = g.getContext('2d'), r = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, `rgba(${p.glow},1)`); r.addColorStop(.35, `rgba(${p.glow},.4)`); r.addColorStop(1, `rgba(${p.glow},0)`); c.fillStyle = r; c.fillRect(0, 0, 256, 256); SPR['glow' + s] = { c: g };
  }
  for (const s of [0, 1]) {
    const p = PAL[s];
    sprite('hero' + s, 84, 84, x => {
      shade(x, 20);
      shape(x, s ? p.dark : p.deep, 'M-10 -34Q-26 -18 -23 -2Q-10 3 6 -3L8 -34z');
      body(x, s, 21, 34, s ? '#3b2288' : p.lite); shape(x, p.main, 'M-6 -32L0 -20L7 -32z');
      line(x, s ? '#1d0d3c' : '#7a3a1e', 3.2, 17, 0, 17, -52);
      if (s) { shape(x, p.lite, 'M17 -58Q35 -56 34 -38Q29 -49 16 -49z'); } else { shape(x, p.main, 'M17 -68L23 -52L17 -46L11 -52z'); shape(x, p.lite, 'M17 -68L17 -46L11 -52z'); }
      oval(x, s ? '#8f7bd0' : '#d98a5b', 16, -24, 4); head(x, s, -43, 9.5, true);
    });
    sprite('blade' + s, 60, 56, x => {
      shade(x, 13); body(x, s, 15, 21, p.cloth); head(x, s, -28, 7);
      if (s) { shape(x, p.lite, 'M12 -14Q28 -20 24 -38Q21 -24 9 -18z'); } else { shape(x, '#fffdf2', 'M11 -12L22 -36L25 -34L16 -10z'); line(x, p.dark, 2.5, 9, -14, 18, -10); }
      oval(x, p.main, -9, -13, 7, 8); oval(x, p.deep, -9, -13, 3.2, 3.8);
    });
    sprite('archer' + s, 60, 56, x => {
      shade(x, 12); shape(x, p.deep, 'M-7 -21Q-16 -10 -13 -1L0 -3z'); body(x, s, 12, 21, s ? '#3f7f9c' : '#f3a14a'); head(x, s, -28, 6.5);
      x.beginPath(); x.arc(8, -15, 14, -1.3, 1.3); x.strokeStyle = s ? p.lite : p.dark; x.lineWidth = 2.6; x.stroke(); line(x, '#fff', .9, 12, -28.5, 5, -15, 12, -1.5); line(x, p.lite, 1.8, 4, -15, 25, -15);
    });
    sprite('breaker' + s, 76, 68, x => {
      shade(x, 21); body(x, s, 28, 32, s ? '#35205f' : '#d9793a'); shape(x, p.metal, 'M-19 -33Q-10 -42 0 -34Q10 -42 19 -33L15 -22L-15 -22z'); shape(x, 'rgba(40,10,50,.22)', 'M4 -36Q12 -41 19 -33L15 -22L4 -22z');
      head(x, s, -40, 7.5); line(x, s ? '#1d0d3c' : '#6b3018', 4, 14, -8, 25, -46);
      if (s) { oval(x, p.metal, 25, -48, 9); crescent(x, p.lite, 25, -48, 7); } else { sunDisc(x, p.metal, 25, -48, 9, 8); oval(x, p.main, 25, -48, 6); }
    });
    sprite('rider' + s, 104, 92, x => { // Sonnenhirsch und Nachtmahr
      shade(x, 27, 9); const c = s ? '#33215f' : '#e9a24c', d = s ? '#1c0f3c' : '#b76a2c', l = s ? '#5b44a4' : '#ffd08a';
      for (const [X, k] of [[-17, d], [13, d], [-11, c], [19, c]]) shape(x, k, `M${X - 3.5} -20L${X - 2.5} 1h5.5L${X + 4} -20z`);
      shape(x, c, 'M-26 -31Q-24 -43 -4 -41Q12 -42 20 -48L25 -62Q31 -68 37 -61L45 -54Q45 -49 39 -49L33 -49Q32 -28 22 -18Q-2 -11 -22 -18Q-28 -23 -26 -31z');
      shape(x, l, 'M-24 -34Q-20 -42 -4 -40Q12 -41 20 -47L24 -58Q26 -46 18 -38Q2 -31 -24 -34z'); shape(x, d, 'M-22 -18Q-2 -11 22 -18Q28 -24 30 -32Q18 -22 -26 -26z');
      if (s) { shape(x, p.main, 'M26 -65Q14 -62 13 -45Q8 -50 11 -58Q15 -68 26 -65z'); shape(x, p.main, 'M-25 -34Q-40 -34 -39 -14Q-33 -22 -25 -24z'); oval(x, p.lite, 35, -58, 2.4); }
      else { for (const q of [0, 6]) { line(x, '#fff3c4', 2.4, 27 + q, -64, 24 + q, -78, 17 + q, -84); line(x, '#fff3c4', 2, 25 + q, -75, 31 + q, -83); } oval(x, p.dark, 35, -58, 1.8); shape(x, '#fff3c4', 'M-26 -34q-9 -2 -8 6q5 1 9 -1z'); }
      x.save(); x.translate(-3, -31); body(x, s, 14, 20, p.cloth); head(x, s, -27, 7); line(x, s ? '#1d0d3c' : '#7a3a1e', 2.8, -8, -4, 40, -22); shape(x, p.lite, 'M38 -27L55 -28L41 -17z'); oval(x, p.main, 7, -10, 4); x.restore();
    });
    sprite('tower' + s, 64, 100, x => {
      shade(x, 21); const a = s ? '#4c3a86' : '#e9c98d', b = s ? '#2f2060' : '#b97a48';
      shape(x, b, 'M-17 0L-13 -9L13 -9L17 0Q0 7 -17 0z'); shape(x, a, 'M-9 -7L-7 -46L7 -46L9 -7Q0 -3 -9 -7z'); shape(x, b, 'M2 -5L2 -46L7 -46L9 -7z');
      shape(x, a, 'M-14 -45L-10 -53L10 -53L14 -45Q0 -40 -14 -45z'); shape(x, p.deep, 'M-8 -30L8 -30L8 -25L-8 -25z');
    });
    sprite('gem' + s, 40, 52, x => { shape(x, p.main, 'M0 -36L10 -18L0 0L-10 -18z'); shape(x, p.lite, 'M0 -36L0 -18L-10 -18z'); shape(x, p.deep, 'M0 0L10 -18L0 -18z'); });
    for (const n of [0, 1, 2]) sprite('camp' + s + (n ? '_' + n : ''), 180, 150, x => {
      shade(x, 58 + n * 8, 25 + n * 2); if (n > 1) for (const X of [-58, 58]) turret(x, s, X, -6, 62); const w = s ? '#33235f' : '#a5653a', wl = s ? '#4d3a88' : '#d08b52';
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i + .5) * Math.PI / 9, X = Math.cos(a) * 50, Y = Math.sin(a) * 20 - 6; shape(x, w, `M${X - 6} ${Y}v-20l6 -8l6 8v20z`); }
      shape(x, s ? '#5a40b0' : p.cloth, 'M0 -76Q-10 -36 -38 -8Q0 6 38 -8Q10 -36 0 -76z'); shape(x, 'rgba(50,10,60,.28)', 'M0 -76Q10 -36 38 -8Q22 -1 10 0Q8 -40 0 -76z');
      shape(x, p.deep, 'M0 -76Q-5 -50 -17 -31Q-12 -28 -8 -31Q-2 -26 3 -31Q10 -27 17 -31Q5 -50 0 -76z'); shape(x, p.dark, 'M-2 -30Q-13 -14 -12 -1Q0 3 10 0Q8 -16 -2 -30z');
      line(x, p.dark, 2.6, 0, -74, 0, -106); shape(x, p.main, 'M1 -106Q14 -110 28 -102L22 -96L28 -89Q14 -96 1 -91z');
      for (let i = 0; i < 9; i++) { if (i === 4) continue; const a = (i + .5) * Math.PI / 9, X = Math.cos(a) * 52, Y = Math.sin(a) * 17; shape(x, wl, `M${X - 6} ${Y}v-17l6 -8l6 8v17z`); shape(x, 'rgba(40,10,50,.25)', `M${X + 1} ${Y}v-24l5 7v17z`); }
      if (n) for (const X of [-30, 30]) { line(x, p.dark, 2.4, X, 8, X, -52); shape(x, p.main, `M${X} -52h13v24l-6.5 -6l-6.5 6z`); shape(x, p.deep, `M${X} -44h13v5h-13z`); }
      if (n > 1) for (const X of [-66, 66]) turret(x, s, X, 8, 50);
    });
    for (const n of [0, 1, 2]) sprite('base' + s + (n ? '_' + n : ''), 280, 270, x => {
      shade(x, 92 + n * 9, 36 + n * 3); if (n) for (const X of [-84, 84]) turret(x, s, X, -14, n > 1 ? 104 : 80);
      if (!s) {
        for (const [r, y, c, d] of [[88, 0, '#c98a50', '#9a5a34'], [72, -14, '#e8bd7c', '#b97a48']]) { shape(x, d, `M${-r} ${y - 8}v10Q0 ${y + 40} ${r} ${y + 2}v-10z`); oval(x, c, 0, y - 8, r, r * .36); }
        const col = X => { shape(x, '#fff0cd', `M${X - 7} -20v-70h14v70z`); shape(x, '#dba968', `M${X + 1} -20v-70h6v70z`); };
        shape(x, '#7a2c1e', 'M-46 -22v-66h92v66z'); [-44, 44].forEach(col); shape(x, p.main, 'M-15 -14v-38a15 15 0 0130 0v38z'); shape(x, p.lite, 'M-9 -13v-36a9 9 0 0118 0v36z'); [-23, 23].forEach(col);
        shape(x, '#fbe6b4', 'M-62 -86L62 -86L56 -100L-56 -100z'); shape(x, p.deep, 'M-54 -100Q-46 -148 0 -152Q46 -148 54 -100z'); shape(x, 'rgba(60,5,40,.25)', 'M8 -152Q46 -146 54 -100L24 -100Q28 -130 8 -152z');
        if (n) sunDisc(x, p.deep, 0, -178, 27 + n * 5, 14); if (n > 1) for (let i = 0; i < 8; i++) { const a = i * .785 + .39; oval(x, p.main, Math.cos(a) * 45, -178 + Math.sin(a) * 45, 3.6); } sunDisc(x, p.main, 0, -178, 24, 14); oval(x, p.lite, 0, -178, 17); oval(x, p.main, 3, -176, 12);
      } else {
        oval(x, '#2a1a56', 0, -4, 88, 32); oval(x, '#43307f', 0, -11, 80, 27);
        for (const [X, h, w] of [[-52, 88, 17], [52, 76, 17], [-29, 124, 19], [30, 112, 19]]) { shape(x, '#5a45a6', `M${X - w} -8L${X - w * .55} ${-h * .6}L${X} ${-h}L${X + w * .6} ${-h * .55}L${X + w} -8z`); shape(x, '#2b1a5c', `M${X} ${-h}L${X + w * .6} ${-h * .55}L${X + w} -8L${X + 2} -6z`); }
        shape(x, '#7259c8', 'M-25 0L-17 -96L0 -160L17 -96L25 0Q0 8 -25 0z'); shape(x, '#37237a', 'M0 -160L17 -96L25 0Q12 5 3 5z');
        shape(x, '#140727', 'M-12 1v-30Q0 -52 12 -30v31z'); oval(x, p.lite, 0, -72, 5, 9); oval(x, p.lite, -30, -58, 3, 6); oval(x, p.lite, 31, -52, 3, 6);
        if (n) { x.beginPath(); x.arc(0, -184, 30 + n * 3, 0, 7); x.strokeStyle = p.main; x.lineWidth = 3 + n; x.stroke(); } if (n > 1) for (let i = 0; i < 8; i++) { const a = i * .785 + .39; oval(x, p.lite, Math.cos(a) * 45, -184 + Math.sin(a) * 45, 3.2); }
        crescent(x, p.lite, -2, -184, 23);
      }
      if (n > 1) for (const X of [-62, 62]) turret(x, s, X, 26, 58);
    });
    sprite('site' + s, 120, 60, x => { oval(x, s ? '#2a1a56' : '#b97a48', 0, -4, 44, 17); oval(x, s ? '#43307f' : '#e8bd7c', 0, -8, 38, 13); for (const X of [-30, 0, 30]) line(x, p.dark, 4, X, -6, X, -36); line(x, p.main, 3, -34, -28, 34, -28); });
    // Aufsätze ausgebauter Türme: weite Laterne oder brennende Linse
    sprite('far' + s, 84, 60, x => { shape(x, p.deep, 'M-19 0L19 0L14 8L-14 8z'); for (const X of [-15, 0, 15]) line(x, p.dark, 2.6, X, 0, X * .8, -27); shape(x, p.deep, 'M-19 -26L0 -44L19 -26z'); oval(x, p.main, 0, -13, 10, 12); oval(x, p.lite, 0, -13, 6, 8); });
    sprite('bright' + s, 84, 76, x => { line(x, p.dark, 4, -15, 4, -19, -18); line(x, p.dark, 4, 15, 4, 19, -18); sunDisc(x, p.main, 0, -24, 22, 10); oval(x, p.deep, 0, -24, 17); oval(x, p.lite, 0, -24, 13); oval(x, '#fff', -4, -28, 5, 4); });
  }
  { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); x.scale(1, .5); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(232,236,245,1)'); g.addColorStop(.5, 'rgba(226,231,242,.55)'); g.addColorStop(1, 'rgba(220,226,240,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); SPR.mist = { c }; }
  // Kampagne: Überlebende und Wegpunkte
  sprite('folk0', 60, 70, x => { shade(x, 11); body(x, 0, 14, 22, '#8fa7a0'); head(x, 0, -27, 7.5); shape(x, '#5d7a78', 'M-9 -30Q-10 -39 0 -39Q10 -38 9 -30L4 -33L-6 -32z'); line(x, '#7a3a1e', 2, 8, -18, 14, -20); oval(x, '#fff3c4', 14, -14, 4); oval(x, '#ffc92e', 14, -14, 2.6); });
  for (const on of [0, 1]) {
    sprite('pt_heart' + on, 110, 130, x => { shade(x, 40, 15); for (const [X, h, w, d] of [[-30, 46, 11, 1], [30, 54, 11, 1], [-14, 74, 13, 0], [16, 82, 13, 0], [0, 104, 17, 0]]) { shape(x, on ? '#fff0b8' : '#9b8fc2', `M${X - w} ${d * 5}L${X - w} ${-h * .68}L${X} ${-h}L${X} ${6 + d * 5}z`); shape(x, on ? '#f2a93c' : '#5d4f8c', `M${X + w} ${d * 5}L${X + w} ${-h * .68}L${X} ${-h}L${X} ${6 + d * 5}z`); shape(x, on ? '#fffdf0' : '#c3b9e0', `M${X - w} ${-h * .68}L${X} ${-h}L${X} ${-h * .55}z`); } });
    sprite('pt_hut' + on, 120, 110, x => { shade(x, 44, 17); for (const X of [-30, 30]) line(x, '#4a3328', 5, X, 4, X, -16); shape(x, '#9a6a42', 'M-36 -12L36 -12L32 -44L-32 -44z'); shape(x, '#6f472f', 'M6 -12L36 -12L32 -44L6 -44z'); shape(x, '#7d8f4e', 'M-46 -40Q-20 -78 0 -84Q22 -78 46 -40Q0 -30 -46 -40z'); shape(x, 'rgba(40,40,20,.28)', 'M0 -84Q22 -78 46 -40Q26 -35 8 -35z'); shape(x, '#3a241c', 'M-9 -12v-20a9 9 0 0118 0v20z'); for (const X of [-23, 23]) { shape(x, on ? '#ffe27a' : '#33234a', `M${X - 5} -36h10v11h-10z`); } });
    sprite('beacon' + on, 160, 210, x => { shade(x, 50, 20); shape(x, '#8c7a78', 'M-44 0L-34 -18L34 -18L44 0Q0 18 -44 0z'); shape(x, '#c9b49a', 'M-28 -14L-19 -128L19 -128L28 -14Q0 -4 -28 -14z'); shape(x, '#94796c', 'M6 -9L6 -128L19 -128L28 -14Q18 -9 6 -9z'); for (const Y of [-46, -84]) shape(x, 'rgba(70,40,60,.3)', `M-25 ${Y}h50v5h-50z`); shape(x, '#7a5a50', 'M-32 -126L-26 -140L26 -140L32 -126Q0 -118 -32 -126z'); if (on) { shape(x, '#f08a2c', 'M-20 -138Q-30 -170 -4 -192Q-2 -178 8 -182Q30 -164 20 -138z'); shape(x, '#ffd86a', 'M-12 -138Q-16 -160 0 -174Q16 -160 12 -138z'); shape(x, '#fffbe0', 'M-6 -138Q-7 -152 1 -160Q8 -150 6 -138z'); } else { shape(x, '#3b3040', 'M-20 -138Q0 -152 20 -138z'); } });
  }
  sprite('pt_fire', 70, 90, x => { shade(x, 20, 8); line(x, '#5a3a34', 4, -12, 2, 0, -24); line(x, '#5a3a34', 4, 12, 2, 0, -24); shape(x, '#8a5a48', 'M-20 -34L20 -34Q16 -18 0 -17Q-16 -18 -20 -34z'); shape(x, '#f08a2c', 'M-14 -34Q-20 -54 -2 -70Q-1 -60 6 -62Q20 -50 14 -34z'); shape(x, '#ffd86a', 'M-8 -34Q-9 -48 1 -56Q11 -46 8 -34z'); });
  sprite('pt_gate', 200, 170, x => { shade(x, 74, 24); for (const X of [-58, 58]) { shape(x, '#e8c795', `M${X - 20} 2L${X - 17} -92h34L${X + 20} 2Q${X} 10 ${X - 20} 2z`); shape(x, '#b3875c', `M${X + 3} 6V-92h14L${X + 20} 2z`); shape(x, '#e4512b', `M${X - 24} -90L${X} -128L${X + 24} -90z`); oval(x, '#ffe27a', X - 3, -60, 5, 9); } shape(x, '#d9b27c', 'M-42 -74h84v20h-84z'); shape(x, '#7a3a2a', 'M-38 0v-30a38 38 0 0176 0v30z'); shape(x, '#ffe9a8', 'M-26 0v-27a26 26 0 0152 0v27z'); sunDisc(x, '#ffc92e', 0, -92, 15, 10); });
  sprite('pt_sun', 90, 120, x => { shade(x, 16, 6); shape(x, '#ffc92e', 'M-4 -84L20 -52L10 -14L-8 -8L-20 -40z'); shape(x, '#fff6d0', 'M-4 -84L4 -46L-20 -40z'); shape(x, '#ffe27a', 'M4 -46L-8 -8L-20 -40z'); shape(x, '#e8802a', 'M4 -46L10 -14L-8 -8z'); });
  sprite('spring', 130, 90, x => {
    oval(x, '#4f6b3a', 0, -12, 52, 25); oval(x, '#2f8f5b', 0, -14, 43, 19); oval(x, '#7fe08a', -2, -15, 34, 14); oval(x, '#d8ffb8', -6, -17, 19, 7);
    for (const [X, Y, r] of [[-48, -6, 8], [-34, 6, 9], [40, 4, 10], [51, -12, 7], [4, 10, 7]]) { oval(x, '#8b8577', X, Y, r, r * .75); oval(x, '#bdb59c', X - 2, Y - 2, r * .65, r * .42); }
    for (const [X, f] of [[-30, -1], [32, 1]]) { shape(x, '#3fa65a', `M${X} -26q${f * 18} -10 ${f * 13} -34q${f * -18} 10 ${f * -13} 34z`); line(x, '#d8ffb8', 1.5, X, -27, X + f * 10, -52); }
  });
  // Bäume in drei Zuständen: belaubt, herbstlich, kahl
  const T = [['#2c6b4e', '#418c58', '#6fb061'], ['#3a7a3f', '#5b9f47', '#98c556'], ['#256060', '#368078', '#5fae8f']], F = [['#8f3b2a', '#c25a30', '#ee9340'], ['#96502a', '#d08a35', '#f3c353'], ['#6a4a3c', '#8d6a45', '#b8925a']];
  const crown = (x, i, c) => {
    if (i === 2) { shape(x, c[0], 'M0 -92Q8 -50 30 -14Q0 -4 -30 -14Q-8 -50 0 -92z'); shape(x, c[1], 'M0 -92Q0 -48 8 -11Q-14 -8 -30 -14Q-8 -50 0 -92z'); shape(x, c[2], 'M0 -92Q-4 -58 -14 -34Q-10 -62 0 -92z'); }
    else { oval(x, c[0], 4, -46, 30, 26); oval(x, c[0], 2, -68, 21, 18); oval(x, c[1], -4, -50, 25, 21); oval(x, c[1], -1, -71, 16, 14); oval(x, c[2], -11, -58, 12, 9); oval(x, c[2], -5, -76, 8, 6); }
  };
  for (const i of [0, 1, 2]) {
    sprite('lush' + i, 90, 110, x => { shape(x, '#5b3428', 'M-5 0L-3 -34L4 -34L6 0Q0 4 -5 0z'); crown(x, i, T[i]); });
    sprite('fall' + i, 90, 110, x => { shape(x, '#4f3030', 'M-5 0L-3 -34L4 -34L6 0Q0 4 -5 0z'); crown(x, i, F[i]); });
    sprite('bare' + i, 90, 110, x => {
      const w = '#5d4a5c', z = '#8c7889';
      shape(x, w, 'M-7 1Q-2 -20 -3 -44L3 -44Q3 -18 8 1Q0 5 -7 1z');
      const tw = i === 2 ? [[0, -40, 0, -86, 4], [0, -62, -13, -72, 2.2], [0, -60, 12, -74, 2], [0, -44, -19, -52, 2.6], [0, -40, 18, -53, 2.4], [0, -26, -23, -30, 2.6], [0, -24, 22, -32, 2.4]]
        : [[0, -40, -14, -64, 4.4], [0, -40, 12, -66, 4.2], [-14, -64, -27, -72, 2.4], [-14, -64, -10, -86, 2.6], [12, -66, 8, -88, 2.4], [12, -66, 27, -76, 2.4], [1, -30, 23, -45, 2.6], [23, -45, 32, -46, 1.6], [-2, -32, -25, -44, 2.4], [-10, -86, -17, -94, 1.4], [27, -76, 30, -88, 1.4]];
      for (const [a, b, c, d, e] of tw) line(x, w, e, a, b, c, d); for (const [a, b, c, d, e] of tw) if (c < 1) line(x, z, e * .35, a - 1, b, c - .6, d);
    });
  }
  sprite('rock', 70, 50, x => { shade(x, 24, 9); shape(x, '#77707c', 'M-24 0Q-26 -16 -10 -26Q8 -32 20 -16Q28 -4 22 1Q0 6 -24 0z'); shape(x, '#a9a29f', 'M-22 -5Q-22 -16 -9 -24Q4 -28 9 -20Q-4 -18 -8 -4Q-16 -2 -22 -5z'); });
  sprite('tuft', 36, 34, x => { for (const [a, b, c] of [[-8, -12, '#5d9a48'], [-3, -19, '#86bb55'], [4, -16, '#5d9a48'], [9, -10, '#86bb55']]) shape(x, c, `M${a * .4 - 2} 0Q${a * .6} ${b * .6} ${a} ${b}Q${a * .6 + 3} ${b * .5} ${a * .4 + 2} 0z`); });
  for (const [n, c, k] of [['bloom0', '#fff1c9', '#e4512b'], ['bloom1', '#ff9d7a', '#ffe9a0'], ['bloom2', '#fbd84a', '#a85a1c'], ['bloom3', '#c9a5f2', '#fff1c9']])
    sprite(n, 40, 38, x => { for (const [a, b] of [[-9, -8], [0, -17], [9, -7]]) { line(x, '#4e8a45', 1.6, a * .4, 0, a, b); for (let i = 0; i < 5; i++) oval(x, c, a + Math.cos(i * 1.257) * 3, b + Math.sin(i * 1.257) * 3, 2.5); oval(x, k, a, b, 1.9); } });
  sprite('shroom', 40, 38, x => { for (const [a, h, r] of [[-7, 9, 5], [2, 17, 7.5], [10, 7, 4]]) { line(x, '#a99fc4', 2.6, a, 0, a, -h); shape(x, '#3f8f9e', `M${a - r} ${-h}Q${a} ${-h - r * 1.7} ${a + r} ${-h}Q${a} ${-h + 3} ${a - r} ${-h}z`); oval(x, '#b7fff0', a - r * .25, -h - r * .45, r * .25); } });
  sprite('bone', 44, 26, x => { line(x, '#cfc6cf', 2.4, -12, -3, 12, -6); for (const a of [-7, -1, 5]) line(x, '#cfc6cf', 1.8, a, -4, a - 3, -12); oval(x, '#e4dce0', 15, -8, 5, 4.4); oval(x, '#3b2c45', 16.5, -8.5, 1.3); });
  sprite('mile', 40, 50, x => { shade(x, 10, 4); shape(x, '#8d8580', 'M-9 1L-8 -25Q0 -34 8 -25L9 1Q0 4 -9 1z'); shape(x, '#b9b0a4', 'M-9 1L-8 -25Q-2 -33 1 -30L1 3z'); sunDisc(x, '#f2c14a', 0, -19, 4.5, 8); line(x, '#5f5a5c', 1.3, -4, -9, 4, -9); line(x, '#5f5a5c', 1.3, -4, -5, 3, -5); });
  sprite('reed', 40, 46, x => { for (const [a, h] of [[-8, 22], [-2, 31], [5, 26], [10, 17]]) { line(x, '#4f8a4a', 2, a * .5, 0, a, -h); line(x, '#7a4a28', 4, a, -h, a + .5, -h - 6); } });
  sprite('dead', 40, 46, x => { for (const [a, h] of [[-9, 14], [-2, 22], [6, 18]]) line(x, '#5b5147', 1.8, a * .4, 0, a, -h, a + 6, -h + 5); });
  // Gebirge: grün mit Schnee oder tot und zerklüftet
  for (const [n, a, b, c, s] of [['peak0', '#93897f', '#6a6068', '#7fa85d', '#fffaf0'], ['peak1', '#5f5468', '#3b3048', '#4b4055', '#9d92ab']]) sprite(n, 170, 170, x => {
    shade(x, 66, 20); shape(x, a, 'M-74 2L-52 -48L-34 -62L-6 -132L18 -104L34 -72L52 -54L74 2Q0 22 -74 2z');
    shape(x, b, 'M-6 -132L18 -104L34 -72L52 -54L74 2Q40 14 8 13L20 -36L2 -70z'); shape(x, b, 'M-52 -48L-44 -20L-52 6L-74 2z');
    shape(x, s, 'M-6 -132L18 -104L24 -92L12 -84L5 -95L-6 -82L-13 -94L-23 -88z'); shape(x, c, 'M-74 2L-62 -24Q-50 -12 -38 -24Q-24 -4 -8 -14Q8 0 26 -12Q42 -2 58 -22L74 2Q0 22 -74 2z');
  });
  sprite('shard', 70, 90, x => { shade(x, 20, 8); for (const [X, h, w] of [[-13, 34, 8], [13, 40, 8], [0, 66, 11]]) { shape(x, '#fff0b8', `M${X - w} 0L${X - w} ${-h * .7}L${X} ${-h}L${X} 4z`); shape(x, '#f2a93c', `M${X + w} 0L${X + w} ${-h * .7}L${X} ${-h}L${X} 4z`); shape(x, '#fffdf0', `M${X - w} ${-h * .7}L${X} ${-h}L${X} ${-h * .55}z`); } });
  // Steinhirsch: schlafend, danach mit dem Leuchten der Seite, der er folgt
  const antler = (x, X, Y, f, c) => { for (const [k, w] of [[1, 5.5], [.98, 2]]) { const q = w > 3 ? '#6d6a66' : c; line(x, q, w, X, Y, X + 6 * f, Y - 16 * k, X + 20 * f, Y - 30 * k, X + 22 * f, Y - 48 * k); line(x, q, w * .8, X + 6 * f, Y - 16 * k, X - 5 * f, Y - 32 * k); line(x, q, w * .8, X + 20 * f, Y - 30 * k, X + 34 * f, Y - 38 * k); } };
  for (const s of [0, 1, 2]) sprite('titan' + s, 190, 176, x => {
    const p = PAL[s], g = p.lite, rune = d => { x.strokeStyle = g; x.lineWidth = 2.6; x.stroke(new Path2D(d)); };
    if (s === 2) {
      shade(x, 72, 24); shape(x, '#6f6c68', 'M-70 0Q-78 -34 -40 -50Q0 -62 34 -44Q66 -34 66 -4Q0 16 -70 0z'); shape(x, '#96918a', 'M-68 -6Q-70 -34 -38 -47Q-4 -57 24 -44Q-14 -36 -20 -8Q-40 4 -68 -6z'); shape(x, '#5fa052', 'M-60 -30Q-48 -52 -6 -55Q30 -54 44 -39Q26 -44 16 -34Q4 -46 -10 -36Q-24 -46 -34 -32Q-46 -40 -60 -30z');
      shape(x, '#7f7a74', 'M30 -6Q28 -30 48 -34Q66 -34 78 -14Q82 -2 70 2Q46 6 30 -6z'); shape(x, '#a5a098', 'M32 -10Q32 -28 48 -31Q60 -30 66 -20Q46 -20 40 -4z'); line(x, '#3f3b40', 2.4, 56, -15, 64, -13); antler(x, 44, -32, 1, '#c9c2b4'); antler(x, 40, -31, -1, '#c9c2b4');
      for (const [X, Y] of [[-44, -42], [-18, -50], [12, -48]]) { line(x, '#4e8a45', 1.6, X, Y, X + 2, Y - 9); oval(x, '#fff1c9', X + 2, Y - 10, 3.4); oval(x, '#e4512b', X + 2, Y - 10, 1.4); } return;
    }
    shade(x, 62, 20); for (const [X, c] of [[-40, '#5b5856'], [22, '#5b5856'], [-26, '#807b75'], [36, '#807b75']]) { shape(x, c, `M${X - 9} -44L${X - 6} -18L${X - 8} 2h15l1 -20L${X + 11} -44z`); shape(x, p.deep, `M${X - 8} -3h15v5h-15z`); }
    shape(x, '#6f6c68', 'M-58 -58Q-60 -86 -26 -88Q10 -92 34 -88Q52 -84 52 -56Q46 -30 4 -30Q-52 -28 -58 -58z'); shape(x, '#96918a', 'M-56 -62Q-54 -84 -26 -86Q8 -90 32 -86Q10 -74 4 -58Q-20 -46 -56 -62z'); shape(x, '#5fa052', 'M-54 -72Q-46 -92 -10 -92Q26 -94 40 -85Q24 -84 14 -74Q2 -84 -10 -74Q-24 -84 -34 -72Q-44 -78 -54 -72z');
    shape(x, '#7f7a74', 'M30 -52Q28 -90 46 -112L64 -108Q58 -80 52 -52z'); shape(x, '#8f8a83', 'M42 -106Q42 -126 58 -126Q72 -124 86 -108Q88 -98 76 -96Q54 -92 42 -106z'); shape(x, '#aaa49b', 'M44 -108Q46 -122 58 -123Q68 -120 74 -113Q58 -112 52 -99z');
    oval(x, g, 66, -111, 3.6, 3); antler(x, 56, -124, 1, g); antler(x, 50, -123, -1, g); rune('M-34 -60a10 10 0 1 1 10 10M-2 -66l10 12l-10 10M24 -72v22'); 
  });
  // Quellwächter aus Stein und Moos
  sprite('guard2', 84, 80, x => {
    shade(x, 22); shape(x, '#5f6a5a', 'M-15 -10h11v12h-12zM5 -10h11l1 12h-12z'); shape(x, '#8b9580', 'M-22 -44Q-20 -56 0 -55Q21 -56 23 -42L17 -8Q0 -1 -17 -8z'); shape(x, 'rgba(30,20,50,.28)', 'M6 -55Q21 -55 23 -42L17 -8Q9 -4 4 -4z');
    shape(x, '#7a8470', 'M-22 -46Q-37 -40 -34 -16Q-30 -8 -23 -13Q-25 -30 -16 -40z'); shape(x, '#626c5c', 'M22 -46Q37 -40 34 -14Q29 -6 22 -12Q25 -30 16 -40z'); shape(x, '#5fa052', 'M-23 -45Q-20 -60 0 -59Q22 -60 24 -44Q14 -50 9 -43Q2 -50 -5 -44Q-14 -50 -23 -45z');
    oval(x, '#d8ff9a', -5, -36, 3.2, 4); oval(x, '#d8ff9a', 9, -36, 3, 4); x.beginPath(); x.arc(1, -20, 5.5, 0, 5); x.strokeStyle = '#d8ff9a'; x.lineWidth = 2.2; x.stroke();
    line(x, '#4e8a45', 2, 1, -58, 3, -68); shape(x, '#8fce5a', 'M3 -67q11 -9 14 1q-9 5 -14 -1zM2 -64q-12 -6 -12 3q8 4 12 -3z');
  });
}


// Schattenriss eines Bildes, für lange Schatten
function dusk(name) { const k = 'dusk:' + name; if (!SPR[k]) { const p = SPR[name], c = document.createElement('canvas'); c.width = p.w; c.height = p.h; const x = c.getContext('2d'); x.drawImage(p.c, 0, 0, p.w, p.h); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1c0a2c'; x.fillRect(0, 0, p.w, p.h); SPR[k] = { c, w: p.w, h: p.h }; } return SPR[k]; }

// Boden in zwei Fassungen: im Licht blühend, in der Dunkelheit tot. ui.js blendet örtlich dazwischen.
const GS = .6; let ground = null, barren = null, decor = [];
function gild(n) {                   // Corvins Goldgarde: dieselben Bilder, ausgebleicht und golden
  const g = 'g:' + n; if (SPR[g]) return g; const p = SPR[n], c = document.createElement('canvas'); c.width = p.c.width; c.height = p.c.height; const x = c.getContext('2d'); x.drawImage(p.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,214,110,.5)'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = 'rgba(255,252,240,.3)'; x.fillRect(0, 0, c.width, c.height); SPR[g] = { c, w: p.w, h: p.h }; return g;
}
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
const SOIL = [
  { edge: 'rgba(104,122,58,.42)', base: '#cdb079', lite: 'rgba(238,215,160,.75)', dark: 'rgba(148,112,68,.35)', rut: 'rgba(126,88,52,.42)', stone: ['#b9ae9c', '#cbbfa8', '#a69c92', '#d6c8a8'], hi: 'rgba(255,248,225,.75)', gap: 'rgba(92,66,48,.5)', grass: ['#8cbb62', '#a5c968', '#74a858'] },
  { edge: 'rgba(44,32,54,.4)', base: '#796870', lite: 'rgba(150,132,134,.5)', dark: 'rgba(48,36,56,.4)', rut: 'rgba(38,28,48,.5)', stone: ['#8a7d8a', '#75697a', '#978a92', '#665a6c'], hi: 'rgba(200,186,205,.4)', gap: 'rgba(30,20,40,.6)', grass: ['#685a6c', '#74646f', '#5a4d62'] }
];
function slab(x, S, a, b, w, h, t, r) { // ein Pflasterstein mit Fuge und Lichtkante
  oval(x, S.gap, a + .8, b + 1.2, w + 1, h + .9, t); oval(x, S.stone[r() * 4 | 0], a, b, w, h, t); oval(x, S.hi, a - w * .25, b - h * .35, w * .5, h * .28, t);
}
function paintRoad(x, p, nodes, dead, r) {
  const S = SOIL[+dead], jit = p.map((_, i) => .85 + .2 * Math.sin(i * .37) + r() * .22), near = q => Math.min(...nodes.map(n => Math.hypot(n[0] - q[0], n[1] - q[1])));
  const nor = i => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
  const mass = (w, f) => { x.beginPath(); p.forEach((q, i) => { const n = nor(i), e = (r() - .5) * 7; x.moveTo(q[0] + n[0] * e + w * jit[i], q[1] + n[1] * e); x.arc(q[0] + n[0] * e, q[1] + n[1] * e, w * jit[i], 0, 6.3); }); x.fillStyle = f; x.fill(); };
  mass(22, S.edge); mass(16.5, S.base);
  p.forEach((q, i) => { const n = nor(i), e = (r() - .5) * 20; if (r() < .75) oval(x, r() < .6 ? S.lite : S.dark, q[0] + n[0] * e, q[1] + n[1] * e, 4 + r() * 8, 2 + r() * 3.5, Math.atan2(-n[0], n[1])); });
  for (const o of [-6.5, 6.5]) { x.beginPath(); let on = false; p.forEach((q, i) => { const n = nor(i), e = o + Math.sin(i * .5 + o) * 1.4; if (Math.sin(i * .21 + o * 3) < -.72) { on = false; return; } x[on ? 'lineTo' : 'moveTo'](q[0] + n[0] * e, q[1] + n[1] * e); on = true; }); x.lineWidth = 3; x.strokeStyle = S.rut; x.stroke(); }
  const ph = r() * 6;
  return () => p.forEach((q, i) => {
    const n = nor(i), a = Math.atan2(-n[0], n[1]), d = near(q), paved = d < 190 || Math.sin(i * .085 + ph) > .15; if (terrAt(...q) === BRIDGE || d < 60) return;
    if (paved) for (let e = -11 + (i % 2) * 3.5; e <= 11; e += 7.4) { if (r() < (d < 190 ? .1 : .3)) continue; slab(x, S, q[0] + n[0] * e + r() * 2, q[1] + n[1] * e + r() * 2, 3.6 + r() * 1.3, 2.6 + r() * .9, a + (r() - .5) * .5, r); }
    else if (r() < .4) slab(x, S, q[0] + n[0] * (r() - .5) * 24, q[1] + n[1] * (r() - .5) * 24, 1.8 + r() * 1.6, 1.3 + r(), a, r);
    for (const s of [-1, 1]) { const w = (17 + r() * 5) * s, X = q[0] + n[0] * w, Y = q[1] + n[1] * w; if (terrAt(X, Y) !== GRASS || d < 105) continue; const v = r(); if (v < .2) slab(x, S, X, Y, 4 + r() * 3.4, 3 + r() * 2, a + r(), r); else if (v < .75) for (let k = 0; k < 3; k++) shape(x, S.grass[k], `M${X + k * 3 - 5} ${Y + 2}q${(r() - .5) * 5} -6 ${(r() - .5) * 8} ${-7 - r() * 4}q2 6 1.5 8z`); }
  });
}
function paintPlaza(x, n, home, dead, r) { // Platz mit Steinringen um Quellen und Basislager
  const S = SOIL[+dead]; oval(x, S.edge, ...n, 110, 64); oval(x, S.base, ...n, 100, 56);
  for (let i = 0; i < 70; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * .9; oval(x, i % 3 ? S.lite : S.dark, n[0] + Math.cos(a) * 95 * q, n[1] + Math.sin(a) * 52 * q, 4 + r() * 9, 2 + r() * 4); }
  for (const k of home ? [1, .87, .74] : [1, .8]) { const c = Math.round(56 * k); for (let i = 0; i < c; i++) { if (r() < .08) continue; const a = i / c * 6.283 + k * 9; slab(x, S, n[0] + Math.cos(a) * 97 * k, n[1] + Math.sin(a) * 54 * k, 4.6 + r(), 3.2 + r() * .7, 0, r); } }
}
function paintWorld() {
  const rnd = rng(11 + MAP.i * 77), homes = MAP.home.filter(Boolean), nodes = [...homes, ...SOURCES, ...MAP.spots], roads = [], done = new Set();
  if (MAP.solo) for (const w of MAP.ways) for (let i = 1; i < w.length; i++) roads.push(wander(route(w[i - 1], w[i]), rnd)); else
  nodes.forEach((a, i) => nodes.map((b, j) => ({ b, j, d: Math.hypot(a[0] - b[0], a[1] - b[1]) })).filter(q => q.j !== i).sort((p, q) => p.d - q.d).slice(0, 3).forEach(q => { const k = Math.min(i, q.j) + '-' + Math.max(i, q.j); if (!done.has(k) && q.d < 1000) { done.add(k); roads.push(wander(route(a, q.b), rnd)); } }));
  for (const w of MAP.trails) roads.push(wander(route(...w), rnd));
  const blob = (x, e, k, r) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40 * 6.283, w = k * (1 + .06 * Math.sin(t * 3 + e[0]) + .05 * Math.sin(t * 5 + e[1])); x.lineTo(e[0] + Math.cos(t) * (e[2] * w + r), e[1] + Math.sin(t) * (e[3] * w + r)); } x.closePath(); };
  const paint = dead => {
    const r = rng(5 + MAP.i), c = document.createElement('canvas'); c.width = W * GS; c.height = H * GS; const x = c.getContext('2d'); x.scale(GS, GS); x.lineCap = x.lineJoin = 'round';
    const g = x.createLinearGradient(0, 0, W, H); (dead ? MAP.snow ? ['#9aa0bd', '#8087aa', '#6d7299'] : ['#7d6c78', '#6b5d72', '#5c5068'] : MAP.hue || ['#b9cf6b', '#8fbf72', '#6fae86']).forEach((k, i) => g.addColorStop(i / 2, k)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const cols = dead ? ['rgba(146,126,130,.3)', 'rgba(70,56,84,.3)', 'rgba(120,100,112,.35)', 'rgba(52,42,70,.25)'] : MAP.cols || ['rgba(214,219,122,.35)', 'rgba(96,160,96,.28)', 'rgba(160,200,110,.4)', 'rgba(74,140,104,.2)'];
    for (let i = 0; i < 200 * W * H / 5.4e6; i++) blob(x, [r() * W, r() * H, 50 + r() * 140, 30 + r() * 70], .9, 0), x.fillStyle = cols[i % 4], x.fill();
    if (dead) { x.strokeStyle = 'rgba(44,32,58,.55)'; for (let i = 0; i < 170 * W * H / 5.4e6; i++) { let X = r() * W, Y = r() * H, a = r() * 6.3; x.lineWidth = 1.5 + r() * 2; x.beginPath(); x.moveTo(X, Y); for (let j = 0; j < 5; j++) { a += (r() - .5) * 1.6; X += Math.cos(a) * 22; Y += Math.sin(a) * 13; x.lineTo(X, Y); if (r() < .4) { x.lineTo(X + Math.cos(a + 1) * 16, Y + Math.sin(a + 1) * 10); x.moveTo(X, Y); } } x.stroke(); } }
    for (const e of MAP.wood) { blob(x, e, 1, 22); x.fillStyle = dead ? 'rgba(48,36,58,.45)' : 'rgba(44,107,78,.4)'; x.fill(); blob(x, e, .85, 0); x.fillStyle = dead ? 'rgba(40,28,50,.4)' : 'rgba(35,92,72,.42)'; x.fill(); }
    for (const e of MAP.glow) { blob(x, e, 1, 14); x.fillStyle = '#e8c56a'; x.fill(); blob(x, e, .78, 0); x.fillStyle = '#fbe39a'; x.fill(); }
    if (MAP.river) {
      const p = new Path2D(); MAP.river.forEach(q => p.lineTo(...q));
      for (const [w, k] of dead ? [[104, '#4b3f4a'], [86, '#3f4a3c'], [58, '#4d5a40']] : [[100, '#d9cf8d'], [80, '#5aa9a6'], [54, '#7cc7bd']]) { x.lineWidth = w; x.strokeStyle = k; x.stroke(p); }
      if (dead) for (const q of MAP.river) for (let i = 0; i < 4; i++) { const X = q[0] + (r() - .5) * 66, Y = q[1] + (r() - .5) * 50; oval(x, ['#5f6b48', '#38402f', '#6d774e'][i % 3], X, Y, 6 + r() * 16, 4 + r() * 6); }
      else { x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.55)'; x.setLineDash([26, 70]); x.stroke(p); x.setLineDash([]); }
    }
    for (const e of MAP.bog) { for (const [k, q, f] of dead ? [[1, 14, '#463a46'], [1, 0, '#3a4438'], [.72, 0, '#465039']] : [[1, 14, '#8d8a55'], [1, 0, '#5d8a72'], [.72, 0, '#74a184']]) { blob(x, e, k, q); x.fillStyle = f; x.fill(); } for (let i = 0; i < 16; i++) { const a = r() * 6.3, q = r() * .85; oval(x, (dead ? ['#5f6b48', '#38402f', '#6d774e'] : ['#9cb96a', '#4c7a5e', '#b7c878'])[i % 3], e[0] + Math.cos(a) * e[2] * q, e[1] + Math.sin(a) * e[3] * q, 6 + r() * 14, 3 + r() * 5); } }
    for (const e of MAP.ice) { blob(x, e, 1, 16); x.fillStyle = dead ? '#a9b2cf' : '#f6fbfc'; x.fill(); }
    for (const e of MAP.ice) { blob(x, e, 1, 0); x.fillStyle = dead ? '#5f6f9c' : '#a9d3e2'; x.fill(); }
    for (const e of MAP.ice) { blob(x, e, .8, 0); x.fillStyle = dead ? '#56659a' : '#98c7dc'; x.fill(); }
    if (MAP.ice.length) for (let i = 0; i < 260; i++) { let X = r() * W, Y = r() * H, a = r() * 6.3; if (terrAt(X, Y) !== ICE) continue; if (i % 3 === 0) { oval(x, dead ? 'rgba(190,200,230,.25)' : 'rgba(255,255,255,.55)', X, Y, 26 + r() * 50, 7 + r() * 12); continue; } x.strokeStyle = dead ? 'rgba(200,215,245,.4)' : 'rgba(255,255,255,.8)'; x.lineWidth = 1.5 + r() * 2; x.beginPath(); x.moveTo(X, Y); for (let j = 0; j < 4; j++) { a += (r() - .5) * 1.1; X += Math.cos(a) * 34; Y += Math.sin(a) * 18; if (terrAt(X, Y) !== ICE) break; x.lineTo(X, Y); } x.stroke(); }
    for (const e of MAP.isle) { blob(x, e, 1, 8); x.fillStyle = dead ? '#b4bbd4' : '#ffffff'; x.fill(); blob(x, e, .92, 0); x.fillStyle = dead ? '#8389a8' : '#dde9ea'; x.fill(); }
    for (const e of MAP.lake) { for (const [k, q, f] of MAP.lava ? [[1, 18, dead ? '#3b2a30' : '#5d4844'], [1, 2, '#c2431f'], [.76, 0, '#f08a2c'], [.4, 0, '#ffd06a']] : dead ? [[1, 16, '#4b3f4a'], [1, 2, '#2a2438'], [.7, 0, '#352c48']] : [[1, 16, '#d9cf8d'], [1, 2, '#4a9aa3'], [.74, 0, '#6bbcbb']]) { blob(x, e, k, q); x.fillStyle = f; x.fill(); } for (let i = 0; i < 7; i++) { const X = e[0] + (r() - .5) * e[2], Y = e[1] + (r() - .5) * e[3]; line(x, dead ? 'rgba(150,120,190,.25)' : 'rgba(255,255,255,.55)', 3, X, Y, X + 24, Y); } }
    for (const e of MAP.rock) { blob(x, e, 1, 20); x.fillStyle = dead ? '#4b4055' : MAP.sand ? '#c39a5e' : '#7d9a62'; x.fill(); }
    const pave = roads.map((p, i) => paintRoad(x, p, nodes, dead, rng(91 + i * 37)));
    for (const b of MAP.bridges) { x.fillStyle = dead ? '#3a2c3c' : '#7a4a2c'; x.fillRect(b[0] - 82, b[1] - 32, 164, 66); for (let i = 0; i < 12; i++) { x.fillStyle = (dead ? ['#6d5a64', '#7a6670'] : ['#c98e55', '#dba469'])[i % 2]; x.fillRect(b[0] - 80 + i * 13.4, b[1] - 27, 12, 54); } x.fillStyle = dead ? '#4d3d4c' : '#96603a'; x.fillRect(b[0] - 84, b[1] - 36, 168, 8); x.fillRect(b[0] - 84, b[1] + 28, 168, 8); }
    if (MAP.den) { const e = [...MAP.den, 140, 78]; blob(x, e, 1, 12); x.fillStyle = dead ? 'rgba(40,24,40,.6)' : 'rgba(92,62,48,.5)'; x.fill(); blob(x, e, .85, 0); x.fillStyle = dead ? '#50404e' : '#a08a68'; x.fill(); }
    if (MAP.titan) { const e = [...MAP.titan, 84, 50]; blob(x, e, 1, 8); x.fillStyle = dead ? 'rgba(48,36,58,.5)' : 'rgba(58,104,66,.55)'; x.fill(); blob(x, e, .8, 0); x.fillStyle = dead ? '#5a4d5e' : '#8fb866'; x.fill(); }
    nodes.forEach((n, i) => paintPlaza(x, n, i < homes.length, dead, rng(400 + i * 13))); pave.forEach(f => f());
    return c;
  };
  ground = paint(false); barren = paint(true); decor = [];
  const onRoad = (x, y) => roads.some(p => p.some(q => Math.abs(q[0] - x) < 34 && Math.abs(q[1] - y) < 28)), off = (x, y) => nodes.some(n => Math.hypot(n[0] - x, (n[1] - y) * 1.4) < 125) || (MAP.titan && Math.hypot(MAP.titan[0] - x, (MAP.titan[1] - y) * 1.3) < 105) || (MAP.den && Math.hypot(MAP.den[0] - x, (MAP.den[1] - y) * 1.3) < 150) || MAP.chests.some(p => Math.hypot(p[0] - x, p[1] - y) < 45);
  const onRoad2 = (x, y) => roads.some(p => p.some(q => Math.hypot(q[0] - x, q[1] - y) < 24));
  const put1 = (n, x, y, s) => decor.push({ n, x, y, s, d: 1 });
  for (let y = 30; y < H + 10; y += 34) for (let x = 15; x < W; x += 38) {
    const X = x + (rnd() - .5) * 30, Y = y + (rnd() - .5) * 26, t = terrAt(X, Y), q = rnd(), s = .8 + rnd() * .4, i = rnd() * 3 | 0; if (off(X, Y)) continue; const road = onRoad(X, Y);
    if (t === WOOD) { if (!road && q < .72) put1('tree' + i, X, Y, s); }
    else if (t === GLOW) { if (q < .3) put1('shard', X, Y, s * .8); }
    else if (t === GRASS && road) { if (q < .012 && !onRoad2(X, Y)) put1('mile', X, Y, 1); }
    else if (t === GRASS && MAP.snow) { if (q < .03) put1('tree' + i, X, Y, s); else if (q < .06) put1('rock', X, Y, s); else if (q < .066) put1('bone', X, Y, s); }
    else if (t === GRASS && MAP.lava) { if (q < .05) put1('rock', X, Y, s); else if (q < .065) put1('bone', X, Y, s); else if (q < .1) put1('tuft', X, Y, s); }
    else if (t === GRASS && MAP.sand) { if (q < .03) put1('cactus' + (rnd() * 2 | 0), X, Y, s); else if (q < .05) put1('rock', X, Y, s); else if (q < .06) put1('bone', X, Y, s); else if (q < .085) put1('tuft', X, Y, s); }
    else if (t === GRASS) { if (q < .035) put1('tree' + i, X, Y, s); else if (q < .2) put1('tuft', X, Y, s); else if (q < .34) put1('bloom' + (rnd() * 4 | 0), X, Y, s); else if (q < .36) put1('rock', X, Y, s); else if (q < .4) put1('shroom', X, Y, s); else if (q < .405) put1('bone', X, Y, s); }
    if ((t === RIVER || t === LAKE) && [[34, 0], [-34, 0], [0, 30], [0, -30]].some(d => terrAt(X + d[0], Y + d[1]) === GRASS) && q < .5 && !MAP.lava) put1('reed', X, Y, s);
  }
  if (MAP.town) for (const e of MAP.rock) put1('house', e[0], e[1] + e[3] * .55, 1.1); else for (const e of MAP.rock) for (let y = -e[3] + 25; y <= e[3] + 8; y += 38) for (let x = -e[2]; x <= e[2]; x += 58) { const X = x + (rnd() - .5) * 24, Y = y + (rnd() - .5) * 12; if ((X / e[2]) ** 2 + ((Y - 8) / e[3]) ** 2 < .86 && !off(e[0] + X, e[1] + Y - 25)) put1(MAP.sand ? 'mesa' : 'peak', e[0] + X, e[1] + Y, .62 + rnd() * .4 * (1 - Math.abs(X) / e[2] * .6)); }
  if (MAP.old) for (let i = 0; i < 90; i++) { const X = rnd() * W, Y = 60 + rnd() * (H - 80); if (!off(X, Y) && !onRoad(X, Y)) put1('tree' + (i % 3), X, Y, 1); }
  // Wachstum je Zelle: 1 blüht, 0 ist tot
  lifeInit();
}
let life = new Float32Array(GW * GH), mi, row = 0; const mask = document.createElement('canvas'), mc = mask.getContext('2d');
function lifeSize() { if (mi && mi.width === GW && mi.height === GH) return; life = new Float32Array(GW * GH); mask.width = GW; mask.height = GH; mi = mc.createImageData(GW, GH); row = 0; }
function lifeGoal(c) {
  const p = mid(c), w = stage && stage.wave; if (w && Math.hypot(w.x - p[0], w.y - p[1]) < w.r) return w.s ? 0 : 1; if (stage && stage.split) return clamp((W / 2 - p[0]) / 300 + .5, 0, 1);
  if (terr[c] === GLOW) return 1; if (stage && stage.grow !== undefined) return clamp(stage.grow * 1.6 - .6 * (p[0] / W * .75 + (c * 7919 % 17) / 17 * .25), 0, 1); return bloomAt(p[0], p[1]); }
function lifeInit() { lifeSize(); for (let c = 0; c < life.length; c++) life[c] = lifeGoal(c); lifeMask(); }
function lifeStep(dt) {              // pro Bild ein Sechstel der Karte
  if (stage) { const v = dt * 1.5; for (let c = 0; c < life.length; c++) { const g = lifeGoal(c), s = v * (.6 + (c * 7919 % 17) / 17 * .8); life[c] = stage.grow !== undefined ? g : life[c] + clamp(g - life[c], -s, s); } return lifeMask(); }   // in Szenen jedes Bild ganz, sonst sieht man Stufen
  const v = dt * GH / 10 * .32; for (let k = 0; k < 10; k++) { row = (row + 1) % GH; for (let i = 0; i < GW; i++) { const c = row * GW + i, g = lifeGoal(c), s = v * (.6 + (c * 7919 % 17) / 17 * .8); life[c] += clamp(g - life[c], -s, s); } }
  lifeMask();
}
function lifeMask() { for (let c = 0; c < life.length; c++) { const v = life[c]; mi.data[c * 4 + 3] = 255 * (1 - v * v * (3 - 2 * v)); } mc.putImageData(mi, 0, 0); }
const lifeAt = (x, y) => life[cellOf(x, y)];

/* ---------- Gesichter der Kampagne ---------- */
function portrait(x, w, S) {         // Brustbild in einem Quadrat der Kantenlänge S
  if (nyraFace(x, w, S)) return;
  x.save(); x.scale(S / 120, S / 120); x.lineCap = x.lineJoin = 'round'; const dark = w === 'vael' || w === 'nyra';
  const g = x.createLinearGradient(0, 0, 0, 120); (dark ? ['#4a2f8e', '#1a0c3a'] : w === 'corvin' ? ['#f2c14e', '#9a4a24'] : w === 'tilo' ? ['#7fb7a4', '#35625e'] : ['#ffb84a', '#b8452c']).forEach((c, i) => g.addColorStop(i, c)); x.fillStyle = g; x.fillRect(0, 0, 120, 120);
  const skin = w === 'aurel' ? '#e6a877' : w === 'tilo' ? '#c98a5e' : w === 'corvin' ? '#dba57e' : '#8d86bd', low = w === 'aurel' ? '#c9834f' : w === 'tilo' ? '#a66b42' : w === 'corvin' ? '#b97f59' : '#665d9a';
  const eyes = (c, y = 56, o = 3.4) => { for (const X of [48, 72]) { oval(x, '#fffaf0', X, y, 5.4, o); oval(x, c, X + .6, y, 2.9, Math.min(3, o)); } };
  if (w === 'aurel') {
    sunDisc(x, 'rgba(255,240,180,.35)', 60, 50, 46, 14); shape(x, '#a35a1e', 'M28 60Q18 18 60 14Q102 18 92 60Q98 88 88 106L32 106Q22 88 28 60z'); shape(x, '#fbe6b4', 'M14 122Q18 92 46 88L74 88Q102 92 106 122z'); shape(x, '#e4512b', 'M44 88L60 108L76 88L84 91L60 122L36 91z'); shape(x, low, 'M50 74h20v16q-10 9 -20 0z'); oval(x, skin, 60, 55, 24, 28); shape(x, '#c9762c', 'M34 58Q30 26 60 22Q90 26 86 58Q80 40 66 34Q48 44 34 58z'); shape(x, '#e39a45', 'M42 34Q52 24 66 26Q50 30 40 46z');
    line(x, '#ffc92e', 3.4, 37, 41, 60, 35, 83, 41); sunDisc(x, '#ffc92e', 60, 34, 7, 8); eyes('#6b3a14'); line(x, '#8a4a1c', 2.4, 42, 49, 54, 48); line(x, '#8a4a1c', 2.4, 66, 48, 78, 49); line(x, low, 2, 60, 58, 58, 66, 61, 67); x.beginPath(); x.moveTo(52, 73); x.quadraticCurveTo(60, 78, 68, 73); x.strokeStyle = '#9c3f2a'; x.lineWidth = 2.6; x.stroke();
  } else if (w === 'tilo') {
    shape(x, '#4f7d78', 'M16 122Q22 96 46 92L74 92Q98 96 104 122z'); shape(x, '#d9c08a', 'M40 90Q60 106 80 90L84 98Q60 114 36 98z'); shape(x, low, 'M52 76h16v16q-8 7 -16 0z'); oval(x, skin, 34, 60, 5, 8); oval(x, skin, 86, 60, 5, 8); oval(x, skin, 60, 57, 25, 27); shape(x, '#3a241c', 'M33 56Q28 22 58 20Q92 18 88 54L82 42L74 46L68 36L58 45L50 36L44 48L38 44z'); eyes('#2c4a3c', 58, 4.6); line(x, '#3a241c', 2.6, 43, 49, 53, 47); line(x, '#3a241c', 2.6, 67, 47, 77, 49); oval(x, low, 60, 66, 3, 2.2); for (const X of [44, 49, 71, 76]) oval(x, low, X, 67, 1.1); x.beginPath(); x.moveTo(50, 74); x.quadraticCurveTo(60, 82, 70, 74); x.strokeStyle = '#7a3322'; x.lineWidth = 2.6; x.stroke();
  } else if (w === 'nyra') {
    crescent(x, 'rgba(200,255,241,.32)', 60, 44, 46); shape(x, '#c9cdf0', 'M26 62Q18 16 60 13Q102 16 94 62Q102 92 94 112L26 112Q18 92 26 62z'); shape(x, '#9fa3d6', 'M80 30Q100 50 94 74Q100 96 94 112L82 112Q90 70 80 30z'); shape(x, '#2f1b63', 'M12 122Q16 92 46 88L74 88Q104 92 108 122z'); shape(x, '#8fa2d8', 'M42 88L60 104L78 88L84 92L60 116L36 92z'); shape(x, '#7b72ab', 'M50 74h20v16q-10 9 -20 0z'); oval(x, '#a79fd0', 60, 55, 23.5, 27.5); shape(x, '#dfe1fa', 'M35 60Q30 26 60 21Q90 26 85 60Q82 42 70 33Q46 40 35 60z');
    line(x, '#8fa2d8', 3, 38, 42, 60, 37, 82, 42); crescent(x, '#c8fff1', 60, 33, 6.5); eyes('#1f9c8c', 56, 3.5); line(x, '#3a2a70', 2.6, 41, 50, 54, 50); line(x, '#3a2a70', 2.6, 66, 50, 79, 50); line(x, '#7b72ab', 2, 60, 58, 58, 66, 61, 67); x.beginPath(); x.moveTo(53, 74); x.quadraticCurveTo(60, 77, 67, 74); x.strokeStyle = '#4b2f78'; x.lineWidth = 2.6; x.stroke(); crescent(x, '#c8fff1', 60, 106, 6);
  } else if (w === 'corvin') {
    shape(x, '#8a2f1c', 'M8 122Q14 90 44 84L76 84Q106 90 112 122z'); shape(x, '#ffc92e', 'M40 85L60 122L80 85L88 88L68 122L52 122L32 88z'); shape(x, '#e9dfd0', 'M32 60Q26 20 60 18Q94 20 88 60L90 78L30 78z'); oval(x, skin, 60, 54, 23, 27); shape(x, '#f4ecdf', 'M38 60Q42 72 50 69Q60 63 70 69Q78 72 82 60Q88 92 60 112Q32 92 38 60z'); shape(x, '#d3c6b4', 'M60 72Q76 74 82 62Q88 92 60 112z'); shape(x, '#e9dfd0', 'M36 48Q34 24 60 22Q86 24 84 48Q74 34 60 34Q46 34 36 48z'); eyes('#a8721a', 54, 2.7); line(x, '#cfc2b0', 3.6, 41, 47, 54, 49); line(x, '#cfc2b0', 3.6, 66, 49, 79, 47); line(x, low, 2.2, 60, 54, 57, 64, 61, 65); line(x, '#8f4a35', 2.4, 54, 74, 66, 74); line(x, '#c9821e', 5, 104, 122, 104, 26); sunDisc(x, '#ffc92e', 104, 24, 11, 10); oval(x, '#fff3c4', 104, 24, 6);
  } else {
    crescent(x, 'rgba(200,255,241,.28)', 62, 46, 50); shape(x, '#22104a', 'M6 122Q10 88 42 84L78 84Q110 88 114 122z'); shape(x, '#8fa2d8', 'M8 116Q12 92 36 88L42 104z'); shape(x, '#6f82bd', 'M112 116Q108 92 84 88L78 104z'); shape(x, low, 'M50 74h20v16q-10 8 -20 0z'); oval(x, skin, 60, 55, 23, 28); shape(x, '#12062c', 'M32 66Q26 18 60 14Q94 18 88 66L82 52Q78 36 60 34Q42 36 38 52z'); shape(x, '#e6e2ff', 'M60 34Q46 22 40 40Q48 32 60 34z'); eyes('#1b7f74', 55, 3); line(x, '#12062c', 3, 41, 47, 54, 51); line(x, '#12062c', 3, 66, 51, 79, 47); line(x, '#d8d2f7', 2, 72, 44, 78, 68); line(x, low, 2, 60, 57, 57, 65, 61, 66); line(x, '#3d2f6e', 2.8, 52, 75, 68, 74); crescent(x, '#c8fff1', 60, 98, 7);
  }
  x.restore();
}
