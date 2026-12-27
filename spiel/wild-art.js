// Bilder und Wirkungen der Bewohner auf den weiten Karten. Regeln dazu stehen in gemeinsam/wild.js.
function paintWild() {
  const S = '#8d8f9c', D = '#5d5f70', L = '#c3c6cf';
  sprite('wolf2', 84, 60, x => {
    shade(x, 22, 7); for (const [X, c] of [[-15, D], [11, D], [-10, S], [16, S]]) shape(x, c, `M${X - 3} -18L${X - 2.5} 1h5L${X + 3.5} -18z`);
    shape(x, D, 'M-22 -28Q-38 -32 -36 -14Q-31 -20 -20 -20z'); shape(x, S, 'M-24 -26Q-14 -36 4 -33L16 -38L22 -48L27 -39L31 -47L33 -36L45 -28Q45 -23 38 -23L28 -23Q24 -14 10 -13Q-12 -11 -22 -16Q-27 -20 -24 -26z');
    shape(x, L, 'M-22 -26Q-12 -34 4 -31Q12 -32 18 -37Q18 -26 6 -23Q-10 -20 -22 -26z'); shape(x, D, 'M28 -23Q24 -14 10 -13Q14 -20 22 -27z'); shape(x, '#e8e4dc', 'M31 -26L44 -27Q44 -23 38 -23L31 -23z');
    oval(x, '#ffd24a', 31, -32, 2.2, 1.8); oval(x, '#241a2c', 31.6, -32, 1); oval(x, '#241a2c', 44, -28, 2, 1.6);
  });
  const R = '#c8402a', RD = '#7e2230', RL = '#ef7a3c', B = '#f3c566';
  const hoard = x => { oval(x, '#8a5a1c', 0, -4, 92, 30); oval(x, '#d99a2a', 0, -9, 86, 25); for (let i = 0; i < 70; i++) { const a = i * 2.4, q = Math.sqrt(i / 70), X = Math.cos(a) * 82 * q, Y = -10 + Math.sin(a) * 21 * q; oval(x, ['#ffd95a', '#f2b533', '#fff0a8'][i % 3], X, Y, 5, 3); } for (const [X, Y, c] of [[-68, -10, '#5fd6c4'], [58, 0, '#e0527e'], [-30, 6, '#8f6bff'], [74, -14, '#5fd6c4']]) { poly(x, c, X - 6, Y, X, Y - 7, X + 6, Y, X, Y + 7); poly(x, 'rgba(255,255,255,.6)', X - 6, Y, X, Y - 7, X, Y); } };
  const dhead = (x, open) => {       // Kopf mit Hörnern, Schnauze nach rechts, Ursprung am Hals
    shape(x, B, 'M-6 -14Q-18 -26 -34 -24Q-22 -34 0 -22z'); shape(x, '#d59a42', 'M-2 -8Q-16 -14 -28 -10Q-18 -22 2 -16z');
    shape(x, R, 'M-12 4Q-12 -22 8 -22L20 -18L42 -12Q48 -6 42 -2L16 2Q4 12 -12 4z'); shape(x, RL, 'M-8 -6Q-6 -19 8 -20L20 -16L38 -11Q18 -10 6 -6z');
    if (open) { shape(x, '#4a0f1e', 'M14 1L42 -3L34 10L14 8z'); shape(x, RD, 'M4 6L14 6L36 12Q34 18 26 17L6 13z'); poly(x, '#fff7e0', 24, 0, 27, 6, 30, -1); poly(x, '#fff7e0', 34, -2, 36, 4, 39, -2); }
    oval(x, open ? '#fff3a0' : RD, 14, -11, 3.6, open ? 3 : 1); if (open) oval(x, '#2a0a14', 15, -11, 1.3, 2.8); oval(x, RD, 41, -9, 1.8, 1.4);
  };
  sprite('dragon2', 250, 145, x => { // schläft zusammengerollt auf seinem Hort
    x.translate(0, -22); shade(x, 96, 34); hoard(x);
    shape(x, RD, 'M-66 -10Q-84 -46 -40 -62Q10 -80 48 -58Q82 -40 70 -10Q58 8 30 4Q-30 14 -66 -10z'); shape(x, R, 'M-62 -14Q-76 -46 -38 -60Q8 -76 44 -56Q62 -44 58 -26Q20 -40 -14 -26Q-40 -12 -62 -14z'); shape(x, RL, 'M-56 -34Q-52 -54 -26 -61Q10 -72 38 -57Q8 -58 -14 -48Q-36 -40 -56 -34z');
    for (let i = 0; i < 7; i++) { const X = -48 + i * 15, Y = -56 - Math.sin((i + .6) / 7 * 3.1) * 15; poly(x, B, X - 6, Y + 5, X, Y - 9, X + 7, Y + 4); }
    shape(x, '#a33040', 'M-30 -50Q-6 -76 30 -60Q18 -30 -8 -16Q-14 -34 -30 -50z'); for (const [a, b] of [[4, -20], [-6, -28]]) line(x, RD, 2, -26, -50, a, b); shape(x, RD, 'M70 -12Q92 -2 60 8Q20 18 -20 10Q20 10 48 0z');
    x.save(); x.translate(18, -2); x.scale(.95, .95); dhead(x, false); x.restore();
  });
  sprite('dragon2a', 300, 240, x => { // wach, Flügel gespannt
    x.translate(0, -22); shade(x, 100, 34); hoard(x);
    const wing = (f, a, b) => { shape(x, a, `M${-6 * f} -78L${-58 * f} -176L${-134 * f} -150Q${-112 * f} -128 ${-116 * f} -102Q${-92 * f} -112 ${-84 * f} -84Q${-62 * f} -98 ${-52 * f} -66Q${-32 * f} -76 ${-10 * f} -50z`); for (const [X, Y] of [[-116, -102], [-84, -84], [-52, -66]]) line(x, b, 3, -58 * f, -176, X * f, Y); line(x, b, 6, -6 * f, -78, -58 * f, -176, -134 * f, -150); oval(x, B, -58 * f, -178, 4, 6); };
    wing(-1, '#8c2836', RD); shape(x, RD, 'M-44 -30Q-84 -22 -96 -52Q-100 -66 -112 -62Q-104 -78 -90 -66Q-82 -44 -40 -52z');
    for (const X of [-34, 26]) { shape(x, RD, `M${X - 13} -40L${X - 9} -4h20L${X + 13} -40z`); for (const q of [-7, 1, 9]) poly(x, '#fff0cc', X + q - 3, -4, X + q + 1, 4, X + q + 4, -4); }
    shape(x, R, 'M-52 -34Q-58 -74 -16 -82Q14 -88 34 -74Q50 -58 40 -30Q20 -12 -14 -14Q-46 -14 -52 -34z'); shape(x, B, 'M8 -76Q44 -72 40 -32Q24 -14 0 -16Q22 -40 8 -76z'); for (const Y of [-62, -48, -34]) line(x, '#c98a3c', 2.4, 16, Y, 38, Y + 4); shape(x, RL, 'M-48 -40Q-50 -72 -16 -79Q4 -82 10 -76Q-24 -68 -48 -40z');
    wing(1, '#b53a3a', RD);
    shape(x, R, 'M-4 -66Q2 -110 32 -126L52 -112Q34 -100 36 -66Q18 -54 -4 -66z'); shape(x, B, 'M22 -62Q22 -96 46 -110L52 -112Q34 -100 36 -66z'); for (let i = 0; i < 4; i++) { const X = 0 + i * 8, Y = -76 - i * 14; poly(x, B, X - 9, Y - 4, X + 3, Y - 8, X + 1, Y + 7); }
    x.save(); x.translate(46, -118); x.scale(1.12, 1.12); dhead(x, true); x.restore();
  });
  const arm = (x, X, h, f, c, d) => { shape(x, d, `M${X - 11} 0Q${X - 16 * f} ${-h * .5} ${X + 10 * f} ${-h * .75}Q${X + 24 * f} ${-h} ${X + 4 * f} ${-h - 4}Q${X + 40 * f} ${-h - 10} ${X + 26 * f} ${-h * .62}Q${X + 8 * f} ${-h * .4} ${X + 12} 0z`); for (let i = 1; i < 5; i++) oval(x, c, X + (i < 3 ? -2 : 8 + i * 2.4) * f, -h * i * .17, 4.6 - i * .5, 4 - i * .4); };
  sprite('kraken2d', 200, 100, x => { x.translate(0, -20); for (const [r, a] of [[78, .22], [54, .3]]) { x.beginPath(); x.ellipse(0, -8, r, r * .36, 0, 0, 7); x.strokeStyle = `rgba(255,255,255,${a + .2})`; x.lineWidth = 3; x.stroke(); } oval(x, 'rgba(40,14,58,.45)', 0, -8, 46, 17); for (const X of [-13, 13]) { oval(x, '#ffd24a', X, -11, 4.6, 3.4); oval(x, '#2a0d30', X, -11, 1.6, 3); } });
  sprite('kraken2', 260, 220, x => {
    x.translate(0, -24); oval(x, 'rgba(20,50,80,.4)', 0, -2, 108, 34); for (const [X, h, f] of [[-78, 104, -1], [78, 112, 1], [-50, 132, 1], [54, 138, -1]]) arm(x, X, h, f, '#f0b6c8', '#8a3a6e');
    shape(x, '#a8487e', 'M-42 -2Q-56 -46 -46 -86Q-34 -132 0 -138Q34 -132 46 -86Q56 -46 42 -2Q0 14 -42 -2z'); shape(x, 'rgba(50,10,60,.32)', 'M10 -137Q36 -130 46 -86Q56 -46 42 -2Q26 4 10 6Q34 -60 10 -137z'); shape(x, '#d06a9a', 'M-40 -60Q-44 -120 -6 -134Q-26 -108 -26 -66z'); for (const [X, Y, r] of [[-14, -112, 5], [6, -120, 4], [18, -100, 6], [-2, -98, 4]]) oval(x, '#8a3a6e', X, Y, r, r * .8);
    for (const X of [-17, 17]) { oval(x, '#fff3c0', X, -52, 12, 11); oval(x, '#ffc12e', X + 1, -52, 9, 9); oval(x, '#2a0d30', X + 1, -52, 3, 8); line(x, '#6a2452', 5, X - 13, -62 + (X > 0 ? 6 : -2), X + 13, -62 + (X > 0 ? -2 : 6)); }
    for (const [X, h, f] of [[-104, 58, 1], [104, 64, -1], [-28, 44, -1], [30, 50, 1]]) arm(x, X, h, f, '#f6c6d4', '#a8487e'); for (let i = 0; i < 11; i++) oval(x, 'rgba(255,255,255,.75)', -100 + i * 20, 2 + Math.sin(i * 2) * 6, 9, 3);
  });
  sprite('worm2', 200, 225, x => {
    x.translate(0, -14); oval(x, '#8a5f34', 0, -2, 76, 24); oval(x, '#5c3a24', 0, -6, 54, 16); const seg = [[0, -8, 36], [-3, -34, 35], [-5, -60, 33], [-1, -86, 32], [9, -110, 32], [25, -130, 32]];
    seg.forEach(([X, Y, r], i) => { oval(x, '#8d5a3a', X, Y, r, r * .72); oval(x, i % 2 ? '#c98f5c' : '#b97d4d', X - 3, Y - 3, r * .93, r * .62); oval(x, '#e5b988', X - r * .4, Y - 7, r * .32, r * .26); });
    oval(x, '#8d5a3a', 42, -144, 33, 34, .5); oval(x, '#5a1626', 46, -145, 26, 27, .5); oval(x, '#2a0914', 49, -145, 15, 16, .5); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = Math.cos(a), s = Math.sin(a); poly(x, '#fff2d8', 46 + c * 27 - s * 5, -145 + s * 28 + c * 5, 46 + c * 27 + s * 5, -145 + s * 28 - c * 5, 48 + c * 14, -145 + s * 15); }
    for (const [X, Y, r] of [[-60, -2, 11], [58, 2, 12], [-36, 8, 13], [30, 10, 12], [0, 12, 14]]) { oval(x, '#b9834a', X, Y, r * 1.3, r * .8); oval(x, '#e7c283', X - 2, Y - 3, r, r * .5); }
  });
  sprite('chest2', 80, 64, x => {
    shade(x, 24, 9); shape(x, '#6b3a20', 'M-24 0V-22H24V0Q0 6 -24 0z'); shape(x, '#a8622f', 'M-24 0V-22H10V3Q-10 4 -24 0z'); shape(x, '#8a4a26', 'M-26 -21Q-26 -42 0 -42Q26 -42 26 -21z'); shape(x, '#c67c3e', 'M-26 -21Q-26 -40 -4 -42Q-12 -34 -12 -21z');
    for (const X of [-19, 15]) { shape(x, '#f2c14a', `M${X - 2} 2V-40h6V3z`); } shape(x, '#f2c14a', 'M-27 -24H27V-18H-27z'); shape(x, '#fff0b0', 'M-7 -27h14v15l-7 5l-7 -5z'); oval(x, '#4a2412', 0, -18, 2.4, 3.4); sunDisc(x, 'rgba(255,240,170,.9)', 20, -46, 4.5, 4); sunDisc(x, 'rgba(255,240,170,.9)', -25, -36, 3, 4);
  });
  sprite('hare2', 60, 60, x => {
    shade(x, 14, 5); shape(x, '#d99a1f', 'M-13 0Q-18 -20 -2 -21L8 -22Q16 -16 12 0z'); shape(x, '#ffd042', 'M-13 -4Q-15 -19 -2 -20L8 -21Q6 -8 -13 -4z'); oval(x, '#fff6d8', -15, -9, 4.5);
    for (const X of [7, 13]) { shape(x, '#ffd042', `M${X - 3} -28Q${X - 9} -48 ${X - 3} -51Q${X + 3} -46 ${X + 3} -28z`); line(x, '#e8802a', 1.8, X - 1, -31, X - 2.6, -45); } oval(x, '#ffd042', 12, -25, 9, 8); oval(x, '#2c1238', 15, -27, 1.8, 2.2); oval(x, '#e4512b', 21, -24, 1.8, 1.5); shape(x, '#d99a1f', 'M4 -3h11v5h-11zM-12 -3h9v5h-9z');
  });
  sprite('gate2', 180, 170, x => {   // Steintor mit leuchtendem Durchgang
    x.translate(0, -12); shade(x, 62, 20); x.beginPath(); x.ellipse(0, -52, 36, 54, 0, 0, 7); const g = x.createRadialGradient(0, -52, 4, 0, -52, 54); g.addColorStop(0, '#f4fffb'); g.addColorStop(.5, '#6fe0d0'); g.addColorStop(1, '#2a7f93'); x.fillStyle = g; x.fill();
    const n = 11; for (let i = 0; i < n; i++) { const a = Math.PI * (1.12 - i / (n - 1) * 1.24), X = Math.cos(a) * 50, Y = -56 - Math.sin(a) * 66; x.save(); x.translate(X, Y); x.rotate(Math.PI / 2 - a); shape(x, '#6f6a72', 'M-14 11L-12 -12L12 -12L14 11z'); shape(x, '#a8a19c', 'M-14 11L-12 -12L4 -12L2 11z'); if (i % 2) { x.strokeStyle = '#8ff5e2'; x.lineWidth = 2.4; x.stroke(new Path2D('M-4 5L0 -6L5 5')); } x.restore(); }
    for (const X of [-54, 54]) { shape(x, '#6f6a72', `M${X - 19} 4L${X - 15} -26h30L${X + 19} 4Q${X} 12 ${X - 19} 4z`); shape(x, '#a8a19c', `M${X - 19} 4L${X - 15} -26h16L${X} 8z`); }
  });
  sprite('mesa', 170, 150, x => {   // Tafelberg der Wüste
    shade(x, 66, 20); shape(x, '#c07a48', 'M-72 2L-54 -30L-46 -74L-30 -104L22 -108L42 -86L50 -40L72 2Q0 22 -72 2z'); shape(x, '#8f5238', 'M4 -107L22 -108L42 -86L50 -40L72 2Q40 14 10 13L18 -40z'); shape(x, '#e9b878', 'M-46 -74L-30 -104L22 -108L32 -97Q0 -86 -44 -80z');
    for (const [Y, w] of [[-62, 47], [-40, 51], [-20, 59]]) shape(x, 'rgba(255,222,160,.5)', `M${-w} ${Y}Q0 ${Y + 12} ${w - 2} ${Y - 2}v5Q0 ${Y + 18} ${-w} ${Y + 6}z`); shape(x, '#e7c283', 'M-72 2Q-50 -12 -30 -4Q0 -14 30 -4Q54 -12 72 2Q0 22 -72 2z');
  });
  sprite('cactus0', 60, 80, x => { shade(x, 12, 5); for (const [w, c] of [[13, '#3f7a4c'], [7, '#66a862']]) { const o = w > 9 ? 0 : -2; line(x, c, w, o, -5, o, -56); line(x, c, w * .75, o, -22, o + 17, -24, o + 17, -42); line(x, c, w * .75, o, -30, o - 15, -32, o - 15, -47); } oval(x, '#ff7d9a', 0, -63, 5, 4); });
  sprite('cactus1', 50, 46, x => { shade(x, 15, 6); oval(x, '#3f7a4c', 0, -14, 17, 16); oval(x, '#66a862', -4, -16, 11, 12); for (const X of [-9, -2, 6]) line(x, '#3f7a4c', 1.4, X, -4, X * .8, -27); oval(x, '#ffb84a', 0, -30, 5, 3.6); });
}
const wildArt = e => e.k === 'dragon' ? e.awake > G.t ? 'dragon2a' : 'dragon2' : e.k === 'kraken' ? e.awake > G.t ? 'kraken2' : 'kraken2d' : e.k + 2;
const WILDBAR = { wolf: 62, dragon: 206, kraken: 160, worm: 190, chest: 60, hare: 62 };
/* Wirkungen: Beben, Feuer, Fangarm. Liefert true, wenn die Art hierher gehört */
function wildFx(x, f, clock, calm) {
  const q = f.l / f.a;
  if (f.t === 'quake') {             // hier bricht gleich der Sandwurm aus
    const p = 1 - q, w = calm ? 0 : Math.sin(clock * 34) * 3; x.save(); x.translate(f.x + w, f.y); oval(x, `rgba(120,64,24,${.18 + .3 * p})`, 0, 0, f.r); x.beginPath(); x.arc(0, 0, f.r, 0, 7); x.strokeStyle = '#ff5a36'; x.lineWidth = 5; x.setLineDash([16, 10]); x.stroke(); x.setLineDash([]); x.beginPath(); x.arc(0, 0, f.r * p, 0, 7); x.strokeStyle = 'rgba(255,240,200,.85)'; x.lineWidth = 4; x.stroke(); x.restore();
    for (let i = 0; i < 9; i++) { const a = i * .7, r = f.r * .7 * p; line(x, 'rgba(84,44,20,.75)', 3.5, f.x + Math.cos(a) * r * .2, f.y + Math.sin(a) * r * .2, f.x + Math.cos(a + .2) * r * .6, f.y + Math.sin(a + .2) * r * .6, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); } return true;
  }
  if (f.t === 'fire') {
    const p = 1 - q; x.save(); x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 16; i++) { const t = i / 15, on = Math.min(1, p * 3) - t; if (on < 0) continue; const w = 8 + t * f.r * .5, X = f.fx + (f.x - f.fx) * t + Math.sin(i * 5 + clock * 20) * w * .25, Y = f.fy + (f.y - f.fy) * t + Math.cos(i * 7 + clock * 17) * w * .2; oval(x, `rgba(255,${120 + 90 * (1 - t) | 0},40,${.4 * Math.min(1, q * 1.6)})`, X, Y, w); }
    x.restore(); return true;
  }
  if (f.t === 'slam') { const h = Math.sin(Math.min(1, (1 - q) * 1.3) * 3.14); x.globalAlpha = Math.min(1, q * 2); shape2(x, f.x, f.y, [[-16, 6], [-12, -70 * h], [4, -110 * h - 8], [12, -66 * h], [16, 6]], '#a8487e'); for (let i = 1; i < 4; i++) oval(x, '#f6c6d4', f.x, f.y - 24 * i * h, 5 - i, 4 - i * .7); x.beginPath(); x.ellipse(f.x, f.y, f.r * (1 - q * .7), f.r * .5 * (1 - q * .7), 0, 0, 7); x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 4; x.stroke(); x.globalAlpha = 1; return true; }
  return false;
}
