// Musik für Vorspann und Finale. Alles wird erzeugt, es gibt keine Klangdateien.
const BAR = 3;                       // Sekunden je Takt, die Szenen des Vorspanns richten sich danach
const hzOf = m => 440 * 2 ** ((m - 69) / 12);
function orchestra(ac, loud = 1) {   // eigener Ausgang mit Hall, lässt sich ausblenden
  const out = ac.createGain(), dry = ac.createGain(), wet = ac.createGain(), room = ac.createConvolver(), lim = ac.createDynamicsCompressor(), n = ac.sampleRate * 2.6 | 0, ir = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; }
  room.buffer = ir; out.gain.value = loud; dry.gain.value = .8; wet.gain.value = .34; dry.connect(lim); room.connect(wet).connect(lim); lim.connect(out).connect(ac.destination);
  const bus = ac.createGain(); bus.connect(dry); bus.connect(room);
  const env = (t, d, v, att, rel) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.setValueAtTime(v, Math.max(t + att, t + d - rel)); g.gain.linearRampToValueAtTime(0, t + d); g.connect(bus); return g; };
  const osc = (type, f, t, d, to, cents = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = cents; o.connect(to); o.start(t); o.stop(t + d + .05); return o; };
  const low = (f, to, q = .7) => { const b = ac.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  return {
    out,
    strings(m, t, d, v, cut = 1500, att = .7) { const f = low(cut, env(t, d, v, att, Math.min(1, d * .4))); for (const c of [-9, 0, 8]) osc('sawtooth', hzOf(m), t, d, f, c); },
    choir(m, t, d, v) { const g = env(t, d, v, 1, 1.1); for (const [f, q] of [[620, 5], [1050, 6]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; b.connect(g); for (const c of [-13, 11]) osc('sawtooth', hzOf(m), t, d, b, c); } },
    horn(m, t, d, v) { const f = low(500, env(t, d, v, .09, .25), 1); f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(1900, t + .2); f.frequency.linearRampToValueAtTime(1000, t + d); osc('sawtooth', hzOf(m), t, d, f, -5); osc('sawtooth', hzOf(m), t, d, f, 5); osc('triangle', hzOf(m - 12), t, d, f); },
    harp(m, t, v) { const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + 1.5); g.connect(bus); osc('triangle', hzOf(m), t, 1.5, g); osc('sine', hzOf(m + 12), t, .8, g); },
    drum(t, v, f = 82) { const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + .75); g.connect(bus); const o = osc('sine', f * 1.9, t, .75, g); o.frequency.setValueAtTime(f * 1.9, t); o.frequency.exponentialRampToValueAtTime(f * .8, t + .16); const s = ac.createBufferSource(), h = ac.createGain(); s.buffer = noise; h.gain.setValueAtTime(v * .5, t); h.gain.exponentialRampToValueAtTime(.0008, t + .13); s.connect(low(900, h)); h.connect(bus); s.start(t); s.stop(t + .2); },
    swell(t, d, v, from = 300, to = 6000) { const s = ac.createBufferSource(), g = ac.createGain(), f = low(from, g); s.buffer = noise; s.loop = true; g.gain.setValueAtTime(.0005, t); g.gain.exponentialRampToValueAtTime(v, t + d); g.gain.exponentialRampToValueAtTime(.0005, t + d + 1.6); f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + d); g.connect(bus); s.connect(f); s.start(t); s.stop(t + d + 1.7); },
    stop() { const t = ac.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + .5); setTimeout(() => out.disconnect(), 700); }
  };
}
/* Vorspann: 14 Takte von der ersten Dunkelheit bis zum Titel */
function introMusic(ac, t0 = ac.currentTime + .1) {
  const o = orchestra(ac, .9), T = b => t0 + b * BAR, b = BAR;
  // Dunkelheit
  o.strings(38, T(0), b * 2.2, .10, 420, 2); o.strings(50, T(0), b * 2.2, .05, 700, 2.5); o.choir(57, T(.6), b * 1.5, .10); o.choir(53, T(1), b * 1.1, .10); o.drum(T(1), .3, 60); o.swell(T(1.2), b * .8, .10);
  // Der erste Sonnenaufgang
  [[46, 58, 62, 65], [48, 60, 64, 67]].forEach((c, i) => { c.forEach((m, j) => o.strings(m, T(2 + i), b * 1.1, j ? .042 : .07, 2000, .5)); [0, 1, 2, 3, 2, 1, 2, 3].forEach((n, k) => o.harp([c[1], c[2], c[3], c[1] + 12][n] + 12, T(2 + i) + k * b / 8, .10)); });
  o.horn(65, T(2), b * .5, .10); o.horn(67, T(2.5), b * .25, .10); o.horn(69, T(2.75), b * .25, .10); o.horn(72, T(3), b * .75, .12); o.drum(T(2), .5);
  // Ewiger Kampf: Trommeln und wechselnde Klänge
  [[38, 57, 62, 65], [43, 58, 62, 67]].forEach((c, i) => c.forEach((m, j) => o.strings(m, T(4 + i), b * 1.05, j ? .04 : .08, 1300, .2)));
  for (let k = 0; k < 16; k++) { const t = T(4) + k * b / 8; if ([0, 3, 4, 6, 7].includes(k % 8)) o.drum(t, k % 8 ? .38 : .65); o.strings(k % 2 ? 50 : 38, t, b / 8, .05, 900, .02); }
  o.horn(62, T(4), b * .5, .11); o.horn(65, T(4.5), b * .5, .11); o.horn(70, T(5), b * .5, .12); o.horn(67, T(5.5), b * .45, .11);
  // Heliodor
  [[41, 60, 65, 69], [48, 60, 64, 67]].forEach((c, i) => { c.forEach((m, j) => o.strings(m, T(6 + i), b * 1.1, j ? .045 : .075, 2400, .4)); o.choir(c[3], T(6 + i), b * 1.1, .10); });
  o.horn(69, T(6), b * .5, .13); o.horn(72, T(6.5), b * .5, .13); o.horn(76, T(7), b * .5, .12); o.horn(74, T(7.5), b * .25, .11); o.horn(72, T(7.75), b * .25, .11); o.drum(T(6), .6); o.drum(T(7), .5);
  // Nyxgard
  [[38, 50, 57, 65], [37, 49, 55, 64]].forEach((c, i) => { o.strings(c[0], T(8 + i), b * 1.1, .10, 500, .3); o.strings(c[1], T(8 + i), b * 1.1, .05, 800, .3); o.choir(c[2], T(8 + i), b * 1.15, .15); o.choir(c[3], T(8 + i), b * 1.15, .13); });
  [74, 73, 69, 65, 74, 73, 70, 64].forEach((m, i) => o.harp(m, T(8) + i * b / 4, .09)); o.drum(T(8), .6, 55); o.drum(T(9), .6, 55); o.swell(T(9.2), b * .8, .10);
  // Das letzte Gefecht
  [[43, 58, 62, 67], [45, 57, 61, 64]].forEach((c, i) => { c.forEach((m, j) => { o.strings(m, T(10 + i), b * 1.02, j ? .05 : .09, 1900, .1); }); o.choir(c[2] + 12, T(10 + i), b, .10); });
  for (let k = 0; k < 32; k++) { const t = T(10) + k * b / 16; if (k % 4 === 0 || k % 8 === 3 || k > 27) o.drum(t, k % 8 ? .42 : .7); if (k % 2 === 0) o.strings(k < 16 ? 55 : 57, t, b / 10, .05, 1700, .01); }
  o.horn(70, T(10), b * .5, .13); o.horn(74, T(10.5), b * .5, .13); o.horn(73, T(11), b * .5, .13); o.horn(76, T(11.5), b * .5, .14); o.swell(T(11), b, .16);
  // Titel in Dur
  for (const m of [38, 50, 57, 62, 66, 69]) o.strings(m, T(12), b * 2, m < 40 ? .1 : .05, 3000, .08); for (const m of [62, 66, 74]) o.choir(m, T(12), b * 2, .10); o.horn(74, T(12), b * 1.2, .14); o.horn(78, T(12.02), b * 1.2, .09); o.drum(T(12), .9, 62); o.drum(T(12) + .2, .5, 62); [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => o.harp(m, T(12) + .1 + i * .11, .1));
  return o;
}
/* Finale: Grollen, Einsturz und Schlussklang. fell: ein Basislager stürzt ein */
function finaleMusic(ac, night, fell, t0 = ac.currentTime + .03) {
  const o = orchestra(ac, .95), t = t0 + (fell ? FALL : .6);
  if (fell) { o.strings(night ? 37 : 38, t0, FALL, .09, 420, .6); for (let i = 0; i < 9; i++) o.drum(t0 + .1 + i * .32, .18 + i * .045, 58); o.swell(t0 + .5, FALL - .5, .2); }
  o.drum(t, 1, 52); o.drum(t + .13, .7, 44); o.drum(t + .4, .4, 60);
  if (night) {
    [[38, 50, 57, 65], [34, 53, 58, 62], [31, 55, 58, 62], [38, 50, 57, 62]].forEach((c, i) => c.forEach((m, j) => { const a = t + .2 + i * 1.7, d = i > 2 ? 4 : 1.9; o.strings(m, a, d, j ? .045 : .1, 800, .3); if (j) o.choir(m, a, d, .12); }));
    [69, 65, 62, 58, 57, 50].forEach((m, i) => o.horn(m, t + .3 + i * .85, i > 4 ? 3 : .85, .10)); for (let i = 0; i < 4; i++) o.drum(t + .2 + i * 1.7, .55, 50);
  } else {
    [[46, 58, 62, 65], [48, 60, 64, 67], [38, 62, 66, 69], [38, 62, 66, 74]].forEach((c, i) => { const a = t + .2 + i * 1.7, d = i > 2 ? 4 : 1.9; c.forEach((m, j) => o.strings(m, a, d, j ? .05 : .09, 2800, .2)); o.choir(c[3], a, d, .12); for (let k = 0; k < 8; k++) o.harp([c[1], c[2], c[3], c[1] + 12][k % 4] + (k > 3 ? 12 : 0), a + k * .21, .09); o.drum(a, .55); });
    [[65, 0], [70, .85], [72, 1.7], [76, 2.55], [74, 3.4], [78, 5.1]].forEach(([m, a], i) => o.horn(m, t + .2 + a, i > 4 ? 3.2 : i === 4 ? 1.7 : .85, .13));
  }
  return o;
}
const FALL = 3.1;                    // Sekunden bis zum Einsturz
