/* Musikstile zum Aussuchen. „Original“ erzeugt ui.js selbst, die übrigen sind eingespielte Stücke in musik/, je eins für Tag und Nacht.
   len: Länge einer Schleife in Sekunden für Tag und Nacht, teile: Abschnitte darin. Der Ausklang jeder Datei ist länger und klingt in den Neubeginn hinein. */
const TUNES = {
  original: { n: 'Original', t: 'Helles Zupfen am Tag, tiefe Klänge in der Nacht' },
  orchester: { n: 'Orchester', t: 'Große Streicher mit Hörnern, Harfe und Pauken', len: [73.8462, 75.7895], teile: [4, 3] },
  spielleute: { n: 'Spielleute', t: 'Flöte, Fiedel, Laute und Handtrommel wie auf dem Marktplatz', len: [62.6087, 72.0000], teile: [5, 3] },
  klavier: { n: 'Klavier', t: 'Ruhig und verträumt, mit leisen Streichern dahinter', len: [68.5714, 65.4545], teile: [3, 3] },
  trommeln: { n: 'Schlachttrommeln', t: 'Wuchtige Trommeln, Hörner und Chor', len: [66.2069, 68.5714], teile: [4, 3] }
};
function jukebox(ac) {
  const out = ac.createGain(); out.connect(ac.destination);
  let style = null, raw = [], cur = null, pos = [0, 0], turn = 0, state = 'ok', tails = [];   // cur: laufendes Stück, pos: wo Tag und Nacht weitergehen
  const file = (k, n) => `../gemeinsam/musik/${k}-${n ? 'nacht' : 'tag'}.mp3`;
  const load = (k, n) => raw[n] = raw[n] || (async () => { const get = async () => { const r = await fetch(file(k, n)); if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }; return get().catch(get); })();
  function copy(c, at, from, rise) { // eine Runde der Schleife
    const s = ac.createBufferSource(); s.buffer = c.buf; s.connect(c.g); s.start(at, from); c.src.push(s); s.onended = () => { c.src = c.src.filter(x => x !== s); };
    if (rise) { c.g.gain.setValueAtTime(0, at); c.g.gain.linearRampToValueAtTime(1, at + rise); }
    c.next = at + c.len - from;
  }
  function drop(sec, whole) {        // ausblenden; whole: später am nächsten Abschnitt weiter statt an derselben Stelle
    const c = cur; cur = null; if (!c || !c.src.length) return; const t = ac.currentTime, p = Math.max(0, c.len - (c.next - t)) % c.len, part = c.len / c.teile;
    if (c.k === style) pos[c.n] = whole ? Math.ceil(p / part - .05) % c.teile * part : p;
    tails.push(c); fade(c, sec); setTimeout(() => { tails = tails.filter(x => x !== c); c.g.disconnect(); }, sec * 1000 + 300);
  }
  function fade(c, sec) { const t = ac.currentTime, v = c.g.gain.value; c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(v, t); c.g.gain.linearRampToValueAtTime(0, t + sec); for (const s of c.src) s.stop(t + sec + .05); }
  function start(n) {
    const T = TUNES[style], c = cur = { k: style, n, len: T.len[n], teile: T.teile[n], g: ac.createGain(), src: [], next: Infinity }; c.g.connect(out); state = 'load';
    load(style, n).then(b => ac.decodeAudioData(b.slice(0))).then(b => {
      if (cur !== c) return; state = 'ok'; c.buf = b; const from = pos[n]; copy(c, ac.currentTime + .06, from, from ? .8 : .02); load(c.k, 1 - n).catch(() => { raw[1 - n] = null; });
    }).catch(e => { console.warn('Musik', e); if (cur === c) { cur = null; state = 'fail'; raw = []; } });
  }
  return {
    out, get state() { return state; }, get cur() { return cur; }, retry() { if (state === 'fail') state = 'ok'; },
    run(k, n, on, now) {             // je Bild aufgerufen: Stil, Nacht?, soll es klingen?, sofort wechseln?
      if (k !== style) { drop(.6); style = k; raw = []; pos = [0, 0]; state = 'ok'; }
      if (!on || !TUNES[k].len) { for (const c of tails) fade(c, .4); tails = []; drop(.5); tails = []; return; } if (state === 'fail') return;
      const t = ac.currentTime; if (!cur) { turn = 0; return start(n); }
      if (cur.n === n) turn = 0; else if (now || (turn = turn || t) + 1.5 < t) { drop(now ? .6 : 3, true); turn = 0; return start(n); }   // ein Blitz macht noch keinen Tag
      if (cur.buf && cur.next - t < 1) { if (cur.next < t) cur.next = t + .02; copy(cur, cur.next, 0); }
    }
  };
}
