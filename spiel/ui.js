{
const $ = i => document.getElementById(i), cv = $('view'), cx = cv.getContext('2d'), lc = document.createElement('canvas'), lx = lc.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, KEY = 'tag-gegen-nacht-1', DUELL = 'tag-gegen-nacht-duell-1';   // DUELL: hier lagen die Spielstände, als „Zu zweit“ noch eine eigene Seite war
try { const g = localStorage.getItem(DUELL); if (g && !localStorage.getItem(KEY)) localStorage.setItem(KEY, g); localStorage.removeItem(DUELL); } catch {}
let ME = 0, PL = 0;                  // Seite des Spielers: 0 Tag, 1 Nacht. PL: Spieler, im Teamspiel 0 bis 3
const my = e => isOf(e, PL), TINT = ['#ffc92e', '#a98bff', '#ff8f4a', '#4fc3ff'], HOME2 = ['Solanth', 'Umbrath'], tint = e => TINT[plr(e)] || '#8fce5a';   // Farbe je Spieler
const own = (d, n) => ME ? n : d;    // Text je Seite
const HOME = { get 0() { return isSaga() ? tale().home[0] : 'Heliodor'; }, get 1() { return isSaga() ? tale().home[1] : 'Nyxgard'; } };   // Namen der beiden Basislager
const homeName = p => p > 1 ? HOME2[p & 1] : HOME[p & 1];
const NAMES = { get base() { return homeName(PL); }, camp: 'Lager', tower: 'Turm' };
const UNITS = { blade: [['Sonnenklinge', 'Nachtklinge'], 'Nahkampf'], archer: [['Strahlschütze', 'Schattenschütze'], 'Fernkampf'], breaker: [['Morgenbrecher', 'Mondbrecher'], 'gegen Gebäude'], rider: [['Sonnenreiter', 'Nachtmahr'], 'schnell, stark'] };
const art = e => { if (WILD[e.k]) return wildArt(e); if (e.bk) return 'beacon' + +!!e.on; const n = (e.k === 'nyra' || e.k === 'corvin' ? 'hero' : e.k) + (e.sk ?? e.s) + (isC(e) && st(e) ? '_' + st(e) : ''); return e.gd ? gild(n) : n; };   // Bild passend zur Ausbaustufe
let vw = 1, vh = 1, dpr = 1, cam = { x: 450, y: 900, z: .7 }, follow = true, paused = true, started = false;
let sel = 'hero', group = [], picked = 0, build = null, ghost = null, tele = 0, box = null, fx = [], pings = [], alarm = -99, clock = 0;

/* ---------- Ton ---------- */
let ac = null, vol = 0; try { vol = +localStorage.getItem(KEY + 'mute') ? 2 : +localStorage.getItem(KEY + 'vol') || 0; } catch {}   // 0 alles, 1 ohne Musik, 2 stumm
let tune = 'original', loud = 1, hear = null, juke = null, oldOut = null; try { const k = localStorage.getItem(KEY + 'tune'), l = localStorage.getItem(KEY + 'loud'); if (k in TUNES) tune = k; if (l !== null && l >= 0 && l <= 2) loud = +l; } catch {}   // Musikstil, Lautstärke, Hörprobe (0 Tag, 1 Nacht)
const heard = {};
function snd(n, f, f2, d, type = 'triangle', v = .06) {
  if (vol > 1 || !ac || (heard[n] || 0) > clock - .09) return; heard[n] = clock;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
function icon() { $('bSound').innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z"/>${vol > 1 ? '<path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2.5" fill="none"/>' : vol ? '<path d="M16 8q3 4 0 8" stroke="currentColor" stroke-width="2.2" fill="none"/>' : '<path d="M16 8q3 4 0 8M19 5q5 7 0 14" stroke="currentColor" stroke-width="2.2" fill="none"/>'}</svg>`; }
const seen = p => p.x > cam.x - vw / cam.z / 2 - 80 && p.x < cam.x + vw / cam.z / 2 + 80 && p.y > cam.y - vh / cam.z / 2 - 80 && p.y < cam.y + vh / cam.z / 2 + 80;
function burst(x, y, s, n, sp = 80) { for (let i = 0; i < n && fx.length < 260; i++) { const a = Math.random() * 6.28, v = sp * (.3 + Math.random()); fx.push({ t: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, s, l: .5, a: .5, r: 2 + Math.random() * 3 }); } }

emit = (k, d) => {
  NET.overhear(k, d);
  if (k === 'hit') {
    const e = d.e;
    if (e.s === ME && isS(e) && (my(e) || e.k === 'base') && clock - alarm > 7) { alarm = clock; pings.push({ x: e.x, y: e.y, l: 5 }); toast(my(e) ? NAMES[e.k] + ' wird angegriffen' : `${NET.who(plr(e))} braucht Hilfe: ${homeName(plr(e))} wird angegriffen`); snd('alarm', 330, 220, .4, 'square', .04); }
    return;
  }
  const at = d.e || d.u || d;
  if (k === 'over') return end(d.win);
  if (k === 'shield') { if (clock - (heard.shield || -9) > 6) { heard.shield = clock; toast('Ein Schild schützt Nyxgard. Bezwinge zuerst den Steinhirsch.'.replace(/.*/, t => d.k === 'corvin' ? G.ents.some(e => e.gd && isS(e)) ? 'Corvins Schild hält. Zerstöre zuerst die goldenen Käfige.' : 'Corvin sammelt Kraft. Besiege solange seine Garde.' : t)); } return; }
  if (k === 'crack') { if (seen(d)) snd('crack', 900, 160, .25, 'square', .05); return; }
  if (k === 'splash') { if (seen(d)) { burst(d.x, d.y, 1, 26, 190); snd('splash', 240, 50, .7, 'sawtooth', .09); } return; }
  if (k === 'spot') { pings.push({ x: d.x, y: d.y, l: 3 }); toast('Eine Streife hat dich entdeckt!'); snd('alarm', 330, 220, .4, 'square', .04); return; }
  if (k === 'fell') { toast(d.s !== ME ? `${homeName(d.p)} ist gefallen. Ein Basislager steht noch.` : d.p === PL ? 'Dein Basislager ist gefallen. Kämpf weiter, dein Partner versorgt dich.' : `${homeName(d.p)} ist gefallen. Jetzt hängt alles an dir.`); pings.push({ x: d.x, y: d.y, l: 8 }); return; }
  if (k === 'leave') return toast(d.s === ME ? 'Der Steinhirsch kehrt in die Berge zurück' : 'Der Steinhirsch verlässt ' + (G.team ? 'eure Gegner' : 'deinen Gegner'));
  if (k === 'chat') return speak(d.w, d.t);
  if (k === 'dust') { pings.push({ x: d.x, y: d.y, l: 5 }); burst(d.x, d.y - 10, 1, 24, 160); snd('star', 1400, 700, .9, 'sine', .06); return; }
  if (k === 'dustup') { burst(d.x, d.y - 10, 1, 24, 180); snd('caught', 700, 1500, .4, 'sine', .07); return; }
  if (k === 'relit') { pings.push({ x: d.x, y: d.y, l: 3 }); toast('Der Laternenträger hat eine Lampe angezündet.'); burst(d.x, d.y - 80, 0, 16, 120); snd('relit', 300, 620, .3, 'triangle', .05); return; }
  if (k === 'daze') { burst(d.x, d.y - 30, 1, 8, 80); return; }
  if (k === 'woke') { fx.push({ t: 'beam', x: d.x, y: d.y, s: d.s, l: 1.2, a: 1.2 }, { t: 'ring', x: d.x, y: d.y, s: d.s, l: 1, a: 1, r: 320 }); burst(d.x, d.y - 40, d.s, 40, 240); snd('woke', 392, 1175, 1, 'sine', .09); return; }
  if (k === 'star') { toast('Eine Sternschnuppe fällt. Hol sie mit deinem Helden!'); pings.push({ x: d.x, y: d.y, l: 6 }); snd('star', 1400, 700, .9, 'sine', .06); return; }
  if (k === 'caught') { toast(d.s !== ME ? own('Der Nachtheld', 'Der Tagheld') + ' hat die Sternschnuppe geholt' : d.p !== PL ? NET.who(d.p) + ' hat die Sternschnuppe geholt' : 'Sternschnuppe: +60 Essenz'); burst(d.x, d.y, d.s, 24, 200); snd('caught', 700, 1500, .4, 'sine', .07); return; }
  if (k === 'level' && d.p === PL) { toast('Dein Held steigt auf Stufe ' + heroOf(PL).lv); snd('level', 520, 1040, .5, 'triangle', .08); }
  if (k === 'tamed') { if (d.s === ME && G.mi === 3) setTimeout(() => toast('Der Schild um Nyxgard ist zerbrochen'), 2400); toast(d.s === ME ? G.mi === 3 ? 'Der Steinhirsch folgt dir jetzt dauerhaft' : d.p === PL ? 'Der Steinhirsch folgt dir für 90 Sekunden' : `Der Steinhirsch folgt ${NET.who(d.p)} für 90 Sekunden` : 'Der Steinhirsch folgt deinem Gegner!'); pings.push({ x: d.x, y: d.y, l: 6 }); burst(d.x, d.y - 40, d.s, 50, 260); snd('tamed', 90, 360, 1.2, 'sawtooth', .07); return; }
  if (k === 'cast' && d.i === 3) { toast(d.s === ME ? own('Zenit! Die Sonne steht am Himmel.', 'Die Türme des Tages erlöschen.') : own('Der Nachtheld löscht deine Türme!', 'Der Tagheld ruft die Sonne!')); snd('ult', d.s ? 500 : 200, d.s ? 60 : 1200, 1.4, 'sine', .12); }
  if (k === 'nobuild') { if (d.p === PL) toast(d.why); return; }
  if (k === 'prize') { setTimeout(() => toast(prizeText(d), d.i === 4 ? 4500 : 2600), 60); burst(d.x, d.y - 10, 0, 26, 190); if (d.i === 4) pings.push({ x: d.x, y: d.y, l: 5 }); snd('prize', d.s === ME ? 620 : 420, d.s === ME ? 1300 : 300, .5, 'triangle', .07); return; }
  if (k === 'quake') { fx.push({ t: 'quake', x: d.x, y: d.y, s: 0, l: WORM.warn, a: WORM.warn, r: d.r || WORM.r }); if (G.ents.some(e => e.s === ME && !isS(e) && live(e) && Math.hypot(e.x - d.x, e.y - d.y) < 260)) { toast('Der Boden bebt! Lauf aus dem roten Kreis.'); pings.push({ x: d.x, y: d.y, l: 3.5 }); snd('quake', 60, 38, 1.6, 'sawtooth', .1); } return; }
  if (k === 'roar') { if (seen(d)) { fx.push({ t: 'ring', x: d.x, y: d.y - 30, s: 0, l: .8, a: .8, r: 200 }); toast(d.i ? 'Ein Kraken taucht auf! Bleib vom Ufer weg oder beschieße ihn.' : 'Der Drache erwacht!'); snd('roar', d.i ? 70 : 150, d.i ? 180 : 45, 1.1, 'sawtooth', .11); } return; }
  if (k === 'wormup') { if (seen(d)) { burst(d.x, d.y, 0, 34, 230); fx.push({ t: 'ring', x: d.x, y: d.y, s: 2, l: .6, a: .6, r: 110 }); snd('worm', d.i ? 120 : 50, d.i ? 40 : 140, .7, 'sawtooth', .11); } return; }
  if (k === 'site') { if (d.p === PL) snd('site', 200, 120, .15, 'square', .04); return; }
  if (!seen(at)) return;
  if (k === 'slash') { fx.push({ t: 'cut', x: d.x, y: d.y, s: d.s, l: .16, a: .16, r: Math.random() * 6 }); snd('cut', 520, 180, .07, 'sawtooth', .02); }
  if (k === 'spark') { burst(d.x, d.y, d.s, 3, 60); snd('shot', d.s ? 380 : 760, d.s ? 200 : 420, .08, 'triangle', .03); }
  if (k === 'die') { burst(d.x, d.y - 14, d.s, isS(d) ? 34 : 10, isS(d) ? 190 : 90); if (isS(d)) snd('boom', 130, 35, .6, 'sawtooth', .09); }
  if (k === 'fire') { fx.push({ t: 'fire', x: d.x, y: d.y - 12, fx: d.fx, fy: d.fy - 40, s: 0, l: .75, a: .75, r: d.r }); snd('fire', 420, 70, .6, 'sawtooth', .07); }
  if (k === 'slam') { fx.push({ t: 'slam', x: d.x, y: d.y, s: 1, l: .7, a: .7, r: d.r }); snd('slam', 160, 45, .4, 'sine', .11); }
  if (k === 'stomp') { fx.push({ t: 'ring', x: d.x, y: d.y, s: d.s, l: .5, a: .5, r: 80 }); burst(d.x, d.y, 2, 12, 150); snd('stomp', 90, 35, .35, 'sine', .12); }
  if (k === 'heal') fx.push({ t: 'ring', x: d.x, y: d.y, s: d.s, l: .6, a: .6, r: 30 });
  if (k === 'tele') { fx.push({ t: 'beam', x: d.x, y: d.y, s: d.s, l: .8, a: .8 }); snd('tele', 300, 1200, .4, 'sine', .06); }
  if (k === 'level') { fx.push({ t: 'beam', x: d.x, y: d.y, s: d.s, l: 1, a: 1 }); burst(d.x, d.y, d.s, 20, 150); }
  if (k === 'cast') { fx.push({ t: 'ring', x: d.x, y: d.y, s: d.s, l: .55, a: .55, r: d.r }); if (d.i === 0) burst(d.x, d.y, d.s, 26, 240); snd('cast' + d.i, d.i ? 420 : 900, d.i ? 840 : 140, .45, 'sine', .09); }
  if (k === 'built' || k === 'born') { fx.push({ t: 'ring', x: at.x, y: at.y, s: at.s, l: .5, a: .5, r: k === 'built' ? 90 : 24 }); if (my(at)) snd(k, 440, 660, .16, 'sine', .05); }
};

const prizeText = d => {             // im Teamspiel mit dem Namen dessen, der sie bekommen hat
  const [a, b] = PRIZES[d.i]; if (d.s === ME && (!G.team || d.p === PL)) return a; if (!G.team) return b;
  return b.replace('Dein Gegner', NET.who(d.p)).replace('Seine Truppen', d.s === ME ? 'Eure Truppen' : 'Die Truppen eurer Gegner');
};
// Text für Belohnungen: [selbst bekommen, der Gegner hat sie bekommen]
const PRIZES = [['Truhe: +70 Essenz', 'Dein Gegner hat eine Truhe gefunden'], ['Truhe: +60 Erfahrung für deinen Helden', 'Dein Gegner hat eine Truhe gefunden'], ['Truhe: Alle deine Einheiten sind geheilt', 'Dein Gegner hat eine Truhe gefunden'], ['Truhe: Drei Söldner schließen sich dir an', 'Dein Gegner hat eine Truhe gefunden'],
  ['Der Drache ist besiegt! +150 Essenz, deine Truppen schlagen 90 Sekunden lang stärker zu.', 'Dein Gegner hat den Drachen besiegt! Seine Truppen sind 90 Sekunden lang stärker.'], ['Kraken besiegt: +100 Essenz', 'Dein Gegner hat einen Kraken besiegt'], ['Sandwurm besiegt: +80 Essenz', 'Dein Gegner hat den Sandwurm besiegt'], ['Wolfsrudel besiegt: +45 Essenz', 'Dein Gegner hat ein Wolfsrudel besiegt'], ['Goldhase gefangen: +60 Essenz', 'Dein Gegner hat den Goldhasen gefangen']];

/* ---------- Auswahl und Eingabe ---------- */
const chosen = () => !G ? [] : sel === 'hero' ? [heroOf(PL)].filter(live) : sel === 'army' ? armyOf(PL) : sel === 'all' ? [...armyOf(PL), heroOf(PL)].filter(live) : (group = group.filter(i => live(byId.get(i)))).map(i => byId.get(i));
const squadOf = () => sel === 'group' ? group : sel;
function toast(t, ms = 2200) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => e.classList.remove('on'), ms); }
const say = r => { if (r) { toast(r); snd('no', 180, 140, .12, 'square', .03); } return !r; };
function pick(s) { sel = s; sync(); }
const world = (x, y) => ({ x: (x - vw / 2) / cam.z + cam.x, y: (y - vh / 2) / cam.z + cam.y });
function mode(b, t = 0) { build = b; tele = t; ghost = null; if (b || t) picked = 0; sync(); }
function command(p, foe) {
  const u = chosen(); if (!u.length) return toast(sel === 'hero' ? 'Dein Held kehrt gerade zurück' : 'Keine Einheiten ausgewählt');
  if (!say(foe ? NET.run('atk', squadOf(), foe.id) : NET.run('go', squadOf(), Math.round(p.x), Math.round(p.y)))) return;
  fx.push({ t: 'mark', x: foe ? foe.x : p.x, y: foe ? foe.y : p.y, s: foe ? 1 : 0, l: .5, a: .5 }); snd('go', foe ? 300 : 500, foe ? 240 : 620, .07, 'sine', .04);
}
function hitAt(p, f, px = 14) {
  let b = null, bd = 1e9; const pad = px / cam.z;
  for (const e of G.ents) if (live(e) && f(e)) { const D = DEF[e.k], d = Math.hypot(e.x - p.x, e.y - (isS(e) ? D.r * .7 : 14) - p.y) - D.r * (isS(e) ? 1 : 1.2); if (d < pad && d < bd) { bd = d; b = e; } }
  return b;
}
function grab(u) { if (u.k === 'hero') pick('hero'); else { group = armyOf(PL).filter(e => dist(e, u) < 170).map(e => e.id); pick('group'); } }
let hold = 0;                        // Halten wählt Einheiten aus, kurzes Tippen oder Klicken lässt gehen
function startHold(e) {
  clearTimeout(hold); if (e.button || e.shiftKey || pt.size !== 1 || !G || paused || build || tele) return;
  const x = e.clientX, y = e.clientY;
  hold = setTimeout(() => {
    if (moved || pt.size !== 1 || !G || paused || build || tele) return;
    const u = hitAt(world(x, y), e => my(e) && !isS(e), 24); if (!u) return;
    moved = true; grab(u); navigator.vibrate?.(15); toast(u.k === 'hero' ? 'Held ausgewählt' : `${group.length} ${group.length === 1 ? 'Einheit' : 'Einheiten'} ausgewählt`);
  }, 380);
}
function tap(p, right, touch) {
  if (!G || paused) return;
  if (build) { if (right) return mode(null); return place(p); }
  if (tele) { const c = hitAt(p, e => isC(e) && e.s === ME && e.id !== tele && e.prog >= 1); if (c) { if (say(NET.run('tele', tele, c.id))) { follow = false; cam.x = c.x; cam.y = c.y; } mode(null); } else { mode(null); toast('Teleport abgebrochen'); } return; }
  const foe = hitAt(p, e => e.s !== ME && !(e.k === 'kraken' && !wildSeen(e))); if (foe && foe.k === 'chest') return command({ x: foe.x, y: foe.y }); if (foe) return command(p, foe);
  if (!right) {
    const u = !chosen().length && hitAt(p, e => my(e) && !isS(e));
    if (u) return grab(u);
    const s = hitAt(p, e => my(e) && isS(e), touch ? 5 : 2); if (s) { picked = s.id; return sync(); }
    if (picked) { picked = 0; sync(); }
  }
  command(p);
}
function place(p) {
  const q = snapSrc(build, p.x, p.y), h = heroOf(PL), why = canPlace(build, ME, q.x, q.y) || (h.bq.some(b => Math.hypot(b.x - q.x, b.y - q.y) < 85) ? 'Hier ist schon etwas geplant' : '');
  if (!live(h)) { toast('Dein Held kehrt gerade zurück'); return; }
  if (!say(why)) return;
  if (!say(NET.run('plan', build, Math.round(q.x), Math.round(q.y)))) return; snd('plan', 600, 800, .08, 'sine', .05);
  if (build === 'camp') mode(null); sync();
}
const pt = new Map(); let moved = false, pinch = 0;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pt.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }); if (pt.size === 1) moved = false; else { moved = true; pinch = 0; ghost = null; } if (e.shiftKey && e.button === 0) box = { a: world(e.clientX, e.clientY), b: world(e.clientX, e.clientY) }; startHold(e); });
cv.addEventListener('pointermove', e => {
  const p = pt.get(e.pointerId);
  if (!p) { if (build) ghost = world(e.clientX, e.clientY); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (box) { box.b = world(p.x, p.y); if (Math.hypot(p.x - p.sx, p.y - p.sy) > 6) moved = true; return; }
  if (Math.hypot(p.x - p.sx, p.y - p.sy) > 10) moved = true;
  if (!moved) return;
  if (pt.size === 1) { if (build) ghost = world(p.x, p.y - (e.pointerType === 'mouse' ? 0 : 52)); else { follow = false; cam.x -= dx / cam.z; cam.y -= dy / cam.z; } }
  else if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom(d / pinch, (a.x + b.x) / 2, (a.y + b.y) / 2); pinch = d; cam.x -= dx / 2 / cam.z; cam.y -= dy / 2 / cam.z; follow = false; }
});
const up = e => {
  const p = pt.get(e.pointerId); if (!p) return; pt.delete(e.pointerId); pinch = 0; clearTimeout(hold);
  if (!G) return;
  if (e.type === 'pointercancel') { ghost = box = null; return; }
  if (box && !moved) { const u = hitAt(box.a, q => my(q) && !isS(q)); box = null; if (u) grab(u); return; }
  if (box) { const [x1, x2] = [box.a.x, box.b.x].sort((a, b) => a - b), [y1, y2] = [box.a.y, box.b.y].sort((a, b) => a - b); const u = G.ents.filter(q => my(q) && !isS(q) && live(q) && q.x > x1 && q.x < x2 && q.y > y1 && q.y < y2); box = null; if (u.length) { group = u.map(q => q.id); pick('group'); } return; }
  if (!moved) tap(world(e.clientX, e.clientY), e.button === 2, e.pointerType !== 'mouse'); else if (build && ghost && !pt.size) { place(ghost); if (e.pointerType !== 'mouse') ghost = null; }
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0012), e.clientX, e.clientY); }, { passive: false });
function zoom(f, x, y) { const a = world(x, y); cam.z = clamp(cam.z * f, Math.max(.3, Math.min(vw / W, vh / H)), 1.7); const b = world(x, y); if (!follow) { cam.x += a.x - b.x; cam.y += a.y - b.y; } }
const mini = $('mini'), mx = mini.getContext('2d');
const jump = e => { if (e.type === 'pointerdown') mini.setPointerCapture(e.pointerId); else if (!e.buttons) return; const r = mini.getBoundingClientRect(); follow = false; cam.x = (e.clientX - r.left) / r.width * W; cam.y = (e.clientY - r.top) / r.height * H; };
mini.addEventListener('pointerdown', jump); mini.addEventListener('pointermove', jump);

const act = {
  hero: () => pick('hero'), army: () => pick('army'), all: () => pick('all'),
  retreat: () => { const u = chosen(); if (u.length && say(NET.run('back', squadOf()))) { toast('Rückzug zum nächsten Lager'); } },
  center: () => { follow = true; }, cast: i => { say(NET.run('cast', i)); sync(); },
  build: k => { mode(build === k ? null : k); }
};
document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => act[b.dataset.s]());
document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act.cast(+b.dataset.a));
document.querySelectorAll('[data-b]').forEach(b => b.onclick = () => act.build(b.dataset.b));
$('bRetreat').onclick = act.retreat; $('bCenter').onclick = act.center; $('pClose').onclick = () => { picked = 0; sync(); };
$('bSound').onclick = () => { vol = (vol + 1) % 3; icon(); toast(['Musik und Geräusche an', 'Nur Geräusche', 'Ton aus'][vol]); try { localStorage.removeItem(KEY + 'mute'); localStorage.setItem(KEY + 'vol', vol); } catch {} };
$('bMenu').onclick = () => menu();
$('pGather').onclick = () => { const c = byId.get(picked), u = chosen(); if (c && u.length) { if (say(NET.run('go', squadOf(), c.x + 80, c.y + 35, 1))) toast('Auswahl ist unterwegs'); } };
$('pTele').onclick = () => { const id = picked; if (!nearCamp(byId.get(id)).length) return say('Keine Einheiten am Lager'); mode(null, id); cam.z = Math.min(cam.z, .5); };
document.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { say(NET.run('tower', picked, b.dataset.u)); sync(); });
document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const h = heroOf(PL), o = h.offer; if (!o) return; const k = o[+b.dataset.p]; if (!say(NET.run('perk', k))) return; toast(PERKS[k].n[ME] + ' gelernt'); snd('perk', 660, 990, .3, 'sine', .07); sync(); });
$('pStage').onclick = () => { if (say(NET.run('stage', picked))) snd('stage', 300, 600, .3, 'triangle', .06); sync(); };
$('pUp').onclick = () => { if (say(NET.run('up'))) toast('Truppen sind jetzt stärker'); sync(); };
// Tasten für das offene Gebäude drücken einfach dessen Knöpfe
const PANELKEY = { a: ['[data-k=blade]', '[data-u=far]'], s: ['[data-k=archer]', '[data-u=bright]'], d: ['[data-k=breaker]'], g: ['[data-k=rider]'], u: ['#pStage'], h: ['#pGather'], x: ['#pTele'], v: ['#pUp'] };
const shown = b => b && b.offsetParent !== null;
function panelKey(k) {
  if (!picked) return toast('Öffne zuerst ein Gebäude, zum Beispiel mit B');
  const b = PANELKEY[k].map(q => document.querySelector('#panel ' + q)).find(shown); if (b) b.click();
}
function nextCamp() {                // B öffnet das Basislager, danach reihum die Lager
  const l = G.ents.filter(e => live(e) && my(e) && isC(e) && e.prog >= 1).sort((a, b) => (b.k === 'base') - (a.k === 'base') || a.id - b.id);
  if (!l.length) return toast('Du hast hier kein Lager');
  const c = l[(l.findIndex(e => e.id === picked) + 1) % l.length]; mode(null); picked = c.id; follow = false; cam.x = c.x; cam.y = c.y; sync();
}
const takePerk = i => { const b = document.querySelector(`#perk [data-p="${i}"]`); if (shown(b)) b.click(); };
const HOTKEYS = { '[data-b=tower]': 'T', '[data-b=camp]': 'L', '[data-a="0"]': 'Q', '[data-a="1"]': 'W', '[data-a="2"]': 'E', '[data-a="3"]': 'F', '[data-s=hero]': '1', '[data-s=army]': '2', '[data-s=all]': '3', '#bRetreat': 'R', '#bCenter': 'Leer', '#bMenu': 'P', '[data-p="0"]': '4', '[data-p="1"]': '5', '#pClose': 'Esc' };
for (const k in PANELKEY) for (const q of PANELKEY[k]) HOTKEYS['#panel ' + q] = k.toUpperCase();
function labelKeys() { for (const q in HOTKEYS) { const b = document.querySelector(q); if (b) { b.dataset.hk = HOTKEYS[q]; b.setAttribute('aria-keyshortcuts', HOTKEYS[q] === 'Leer' ? 'Space' : HOTKEYS[q] === 'Esc' ? 'Escape' : HOTKEYS[q]); } } }
labelKeys(); if (matchMedia('(hover:hover) and (pointer:fine)').matches) document.body.classList.add('keys');
addEventListener('keydown', e => {
  document.body.classList.add('keys');   // Tastatur am Tablet oder Handy: Beschriftung ab dem ersten Tastendruck
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (!e.repeat && (k === 'escape' || k === 'p')) {   // aus der Steuerung zurück, aus der Pause weiter
    if (!$('mus').hidden) { if (k === 'escape') $('uBack').click(); return; }
    if (!$('ctrl').hidden) { if (k === 'escape') $('cBack').click(); return; }
    if (duel() && paused && !$('hold').hidden) { if (!$('hGo').hidden) { e.preventDefault(); $('hGo').click(); } return; }
    if (paused && started && !$('menu').hidden && !$('mCont').hidden) { e.preventDefault(); return $('mCont').click(); }
  }
  if (paused) return;
  const m = { 1: act.hero, 2: act.army, 3: act.all, q: () => act.cast(0), w: () => act.cast(1), e: () => act.cast(2), f: () => act.cast(3), t: () => act.build('tower'), l: () => act.build('camp'), r: act.retreat, b: nextCamp, 4: () => takePerk(0), 5: () => takePerk(1), ' ': act.center, p: () => menu(), escape: () => { if (build || tele) mode(null); else if (picked) { picked = 0; sync(); } else menu(); } }[k];
  if (m) { e.preventDefault(); if (!e.repeat) m(); return; }
  if (PANELKEY[k]) { if (!e.repeat) panelKey(k); return; }
  const a = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k]; if (a) { follow = false; cam.x += a[0] * 70 / cam.z; cam.y += a[1] * 70 / cam.z; }
});

/* ---------- Anzeige am Rand ---------- */
const txt = (e, t) => { if (e.textContent !== String(t)) e.textContent = t; };
const WX = {
  fog: ['Nebel in # s. Alle Lichtkreise und Schattenfelder schrumpfen.', 'Nebel: Alle Lichtkreise und Schattenfelder sind kleiner.'],
  storm: ['Gewitter in # s. Blitze machen die Nacht für Augenblicke hell.', 'Gewitter: Jeder Blitz verletzt die Nacht im Freien.'],
  rain: ['Regen in # s. Der Fluss wird anschwellen.', 'Regen: Der Fluss ist angeschwollen. Nimm die Brücken.']
};
function goal() {
  const m = G.ents.filter(e => my(e) && isS(e)), h = heroOf(PL);
  const ev = skyNow();
  if (ev && !build && !tele && ME) return ev.k === 'eclipse' ? (ev.wait ? `Sonnenfinsternis in ${Math.ceil(ev.wait)} s. Mach deine Truppen bereit zum Angriff.` : 'Sonnenfinsternis! Jetzt gehört dir auch der Tag.') : ev.wait ? `Vollmond in ${Math.ceil(ev.wait)} s. Diese Nacht schadet dem Tag nicht.` : 'Vollmond: Der Tag kann heute Nacht im Freien stehen.';
  if (ev && !build && !tele) return ev.k === 'eclipse' ? (ev.wait ? `Sonnenfinsternis in ${Math.ceil(ev.wait)} s. Bring deine Truppen ins Licht deiner Gebäude.` : 'Sonnenfinsternis! Die Dunkelheit ist mitten am Tag da.') : ev.wait ? `Vollmond in ${Math.ceil(ev.wait)} s. Diese Nacht kannst du draußen bleiben.` : 'Vollmond: Die Dunkelheit schadet dir nur in Schattenfeldern.';
  const wx = wxNow(); if (wx && !build && !tele && (wx.wait || wx.p < 7)) return WX[wx.k][wx.wait ? 0 : 1].replace('#', Math.ceil(wx.wait));
  if (build) return build === 'tower' ? 'Tippen setzt den Turm. Er muss im hellen Ring eines Nachbarn stehen.' : 'Setze das Lager auf eine grüne Quelle, in Reichweite deines Netzes.';
  if (tele) return 'Wähle das Lager, zu dem deine Einheiten springen sollen.';
  if (G.sg) { const w = sagaHint(); if (w) return w; const p = G.sg.pts.find(p => p.on && !p.done); if (p) return p.bad ? G.sg.pat && G.sg.c ? 'Schüttle zuerst die Wachen ab.' : 'Vertreibe zuerst die Gegner in der Nähe.' : 'Bleib hier stehen, bis der Ring voll ist.'; if (!G.sg.c && G.sg.n === 3 && G.t > 15) return G.sg.wave < 7 ? `Nächster Angriff in ${Math.ceil(G.sg.wt)} s` : 'Besiege Vael und seine letzten Truppen.'; if (G.t < 40 || !baseOf(ME)) return G.t < 40 ? MISSIONS[G.mi].hint : ''; }
  if (h.bq.length && purse(PL) < buildCost(h.bq[0].k, h)) return 'Der Bau wartet auf Essenz.';
  if (!m.some(e => e.k === 'tower') && !h.bq.length) return 'Baue einen Turm in Richtung einer grünen Quelle.';
  if (!m.some(e => e.src >= 0) && !h.bq.length) return 'Führe die Türme bis zur Quelle und baue dort ein Lager.';
  const cut = m.find(e => isC(e) && e.prog >= 1 && e.comp !== homeOf(PL)?.comp); if (cut) return 'Ein Lager ist vom Netz getrennt. Schließe die Lücke mit einem Turm.';
  if (armyOf(PL).length < 6 && G.t < 400) return `Tippe auf ${homeName(PL)}, dein Basislager, und bilde Truppen aus.`;
  if (G.t > 60 && G.t < 420 && !m.some(e => e.up || e.upk)) return 'Tippe auf einen Turm, um ' + own('sein Licht', 'seinen Schatten') + ' auszubauen.';
  if (G.t > 100 && G.t < 420 && !m.some(e => st(e) || e.upk === 'stage')) return 'Baue ' + homeName(PL) + ' aus für mehr Essenz oder ein Lager für stärkere Truppen.';
  if (MAP.big && G.t > 60) { const n = f => G.ents.some(e => f(e) && dist(e, h) < 620), w = MAP.gates.some(g => g.some(p => Math.hypot(p[0] - h.x, p[1] - h.y) < 420)); if (n(e => e.k === 'dragon')) return 'Der Drache schläft auf seinem Hort. Greif ihn nur mit einer großen Truppe an.'; if (n(e => e.k === 'kraken')) return 'Hier lebt ein Kraken. Nur Schützen und dein Held erreichen ihn im Wasser.'; if (n(e => e.k === 'hare')) return 'Ein Goldhase! Fang ihn für 60 Essenz.'; if (n(e => e.k === 'chest')) return 'In der Nähe liegt eine Truhe. Geh hin, um sie zu öffnen.'; if (w && G.t < 600) return 'Tippe auf ein Steintor: Deine Auswahl geht hindurch und kommt beim anderen Tor heraus.'; }
  if (G.ents.some(e => e.k === 'guard') && G.t < 420) return 'Manche Quellen werden bewacht. Besiege die Wächter mit deiner Truppe.';
  if (G.t < 420) return 'Greife bei ' + own('Tag', 'Nacht') + ' an. Brecher reißen Gebäude am schnellsten nieder.';
  return '';
}
function sync() {
  if (!G || !started) return;
  const b = homeOf(PL), h = heroOf(PL), army = armyOf(PL), money = Math.floor(purse(PL)), c = b && G.comps[b.comp];
  txt($('ess'), money); txt($('rate'), (c && c.rate >= 0 ? '+' : '') + (c ? c.rate.toFixed(1).replace('.', ',') : 0) + '/s'); txt($('nArmy'), army.length);
  const ev = skyNow(); txt($('phase'), ev && ev.left ? (ev.k === 'eclipse' ? 'Finsternis ' : 'Vollmond ') + Math.ceil(ev.left) + ' s' : phaseLeft(G.t) === Infinity ? G.day ? 'Ewiger Mittag' : 'Ewige Nacht' : (plainSun(G.t) > 0 ? 'Nacht in ' : 'Tag in ') + Math.ceil(phaseLeft(G.t)) + ' s');
  $('goal').classList.toggle('sky', !!ev && !build && !tele);
  const of = h.offer; $('perk').hidden = !of || !!picked;
  if (of) document.querySelectorAll('[data-p]').forEach(x => { const q = PERKS[of[x.dataset.p]]; txt(x.children[0], q.n[ME]); txt(x.children[1], q.d); });
  txt($('lv'), h.lv); $('xp').style.width = h.lv >= MAXLVL ? '100%' : h.xp / xpFor(h.lv) * 100 + '%';
  for (const s of [0, 1, 2, 3]) { const q = baseOf(s), row = $('hp' + s).parentNode.parentNode; row.hidden = s > 1 && !G.team || !!G.sg && !q; if (row.hidden) continue; $('hp' + s).style.width = (q ? q.hp / q.mx * 100 : 0) + '%'; $('hp' + s).style.background = G.team ? TINT[s] : ''; txt($('hn' + s), G.team ? s === PL ? 'Du' : fin(NET.plan[s]) ? 'Computer' : NET.who(s) : HOME[s]); } $('bars').classList.toggle('four', !!G.team);
  $('res').style.visibility = $('build').style.visibility = b ? '' : 'hidden';
  const M = MISSIONS[G.mi], ti = G.ents.find(e => e.k === 'titan' && e.s < 2); const fire = [0, 1].find(s => G.boon && G.boon[s] > G.t); $('task').hidden = !M && !ti && fire === undefined; { const q = M && M.goal(), l = []; if (M) l.push(q[3] || G.mi === 5 || G.mi === 3 || (G.sg && q[0] === 4 && q[1] === 5 && G.sg.n === 1) ? q[2] : q[1] === 100 ? `${q[2]}: ${q[0]} % geschafft` : q[1] === 60 ? `Leuchtfeuer brennt: noch ${60 - q[0]} s halten` : `${q[2]}: ${q[0]} von ${q[1]}`); if (ti) l.push(`Steinhirsch ${ti.s === ME ? 'folgt dir' : G.team ? 'folgt den Gegnern' : 'folgt dem Gegner'}${ti.till > 1e8 ? '' : `, ${Math.ceil(ti.till - G.t)} s`}`); if (fire !== undefined) l.push(`Drachenfeuer ${fire === ME ? 'stärkt deine Truppen' : 'stärkt den Gegner'}, ${Math.ceil(G.boon[fire] - G.t)} s`); txt($('task'), l.join('. ')); }
  document.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('act', x.dataset.s === sel));
  document.querySelectorAll('[data-b]').forEach(x => { x.classList.toggle('act', x.dataset.b === build); x.classList.toggle('off', x.dataset.b !== build && money < buildCost(x.dataset.b, h)); txt(x.querySelector('em'), buildCost(x.dataset.b, h)); });
  document.querySelectorAll('[data-a]').forEach(x => { const v = h.ab[x.dataset.a]; txt(x.querySelector('u'), +x.dataset.a === 3 && h.lv < 5 && !(G.sh >= 3) ? 'ab 5' : h.dead ? '–' : v > 0 ? Math.ceil(v) : ''); });
  txt($('goal'), picked ? '' : of && !build && !tele && !ev ? 'Wähle eine Verbesserung für deinen Helden.' : goal());
  const hurtU = army.filter(e => e.c < -.3).length, hh = live(h) && h.c < -.3, w = $('warn');
  const wt = h.dead ? `Dein Held kehrt in ${Math.ceil(h.rt)} s zurück` : hh || hurtU ? own('Dunkelheit', 'Licht') + ' schadet: ' + [hh && 'Held', hurtU && hurtU + (hurtU === 1 ? ' Einheit' : ' Einheiten')].filter(Boolean).join(', ') : '';
  w.hidden = !wt; txt(w, wt);
  const p = byId.get(picked), P = $('panel'); if (picked && (!p || p.hp <= 0)) picked = 0; P.hidden = !picked; $('build').parentNode.hidden = !!picked;
  if (picked) {
    const camp = isC(p); txt($('pName'), (p.bk ? 'Leuchtfeuer' : NAMES[p.k]) + (camp ? ', Stufe ' + (st(p) + 1) : ''));
    txt($('pState'), p.prog < 1 ? 'Im Bau' : !p.on ? 'Ohne Energie, kein ' + own('Licht', 'Schatten') : p.k === 'tower' ? `Verbunden, ${Math.round(p.hp)} von ${p.mx} Leben` : (p.comp === b?.comp ? 'Am Netz' : 'Vom Netz getrennt') + `, ${Math.round(p.hp)} von ${p.mx} Leben`);
    $('pTow').hidden = camp || p.prog < 1; if (!camp) { const m = avail(p.comp); $('pTow').querySelectorAll('button').forEach(x => { x.hidden = !!(p.up || p.upk); x.classList.toggle('off', !p.on || m < TOWUP[x.dataset.u].cost); }); txt($('pTowT'), p.upk ? `Ausbau läuft, noch ${Math.ceil(p.upt)} s` : p.up === 'far' ? own('Leuchtturm: Sein Licht reicht', 'Schattenturm: Sein Schatten reicht') + ' weit über einen normalen Turm hinaus.' : p.up === 'bright' ? own('Brennspiegel: Sein Licht verletzt die Nacht auch im Dunkeln, bei Tag dreimal so stark.', 'Finsterauge: Sein Schatten verletzt den Tag auch bei Sonne, bei Nacht dreimal so stark.') : ''); }
    for (const i of ['pStore', 'pTrain', 'pQueue', 'pStage', 'pAct']) $(i).hidden = !camp;
    if (camp) {
      const cap = capOf(p), m = avail(p.comp); $('pStore').firstChild.style.width = p.store / cap * 100 + '%'; txt($('pStore').lastChild, `Speicher ${Math.floor(p.store)} von ${cap}`);
      $('pTrain').querySelectorAll('button').forEach(x => { const lock = x.dataset.k === 'rider' && !st(p); x.classList.toggle('off', !p.on || lock || m < DEF[x.dataset.k].cost); if (x.dataset.k === 'rider') txt(x.querySelector('small'), lock ? 'ab Stufe 2' : UNITS.rider[1] + ', ' + DEF.rider.cost); });
      $('pTrain').classList.toggle('four', p.k === 'camp' || document.body.classList.contains('keys'));
      const S = STAGE[p.k], n = st(p); $('pStage').classList.toggle('off', n > 1 || !!p.upk || !p.on || m < S.cost[n]);
      txt($('pStage').firstChild, p.upk ? `Ausbau läuft, noch ${Math.ceil(p.upt)} s` : n > 1 ? 'Voll ausgebaut' : `${NAMES[p.k]} ausbauen, ${S.cost[n]}`);
      txt($('pStage').lastChild, p.k === 'base' ? (n > 1 && !p.upk ? `Meiste Essenz, Truppen von hier sind ${Math.round(RANK * 200)} % stärker` : `+${(S.gen * easeNow().plus).toFixed(1).replace('.', ',')} Essenz pro Sekunde, Truppen von hier ${Math.round(RANK * 100 * (n + 1))} % stärker` + (n ? '' : ', dazu Reiter')) : n > 1 && !p.upk ? `Truppen von hier sind ${Math.round(RANK * 200)} % stärker` : `Truppen von hier ${Math.round(RANK * 100 * (n + 1))} % stärker` + (n ? '' : ', dazu Reiter'));
      txt($('pQueue'), p.q.length ? `In Ausbildung: ${UNITS[p.q[0].k][0][ME]}, noch ${Math.ceil(p.q[0].t)} s` + (p.q.length > 1 ? `, dann ${p.q.length - 1} weitere` : '') : '');
      const near = nearCamp(p).length; txt($('pTele'), near ? `Teleport (${near} für ${near * TELE})` : 'Teleport ab hier'); $('pTele').classList.toggle('off', !near || !p.on);
      const lv = lvlOf(PL); $('pUp').hidden = p.k !== 'base'; txt($('pUp'), lv < 3 ? `Alle Truppen stärken (${UPCOST[lv]})` : 'Truppen voll gestärkt'); $('pUp').classList.toggle('off', lv > 2 || money < UPCOST[lv]);
    }
  }
  dial(); drawMini();
}
function dial() {
  const c = $('dial'), x = c.getContext('2d'), w = c.width, h = c.height, s = sunAt(G.t), k = (s + 1) / 2, p = (cyc() + 5) / CYCLE.len;
  const mix = (a, b) => `rgb(${a.map((v, i) => Math.round(v * k + b[i] * (1 - k)))})`, g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, mix([98, 190, 226], [30, 14, 66])); g.addColorStop(1, mix([255, 226, 150], [108, 62, 158])); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (G.day !== undefined) { if (s > -.6) { sunDisc(x, '#ffc92e', w / 2, 40 - s * 8, 17); oval(x, '#fff3c4', w / 2, 40 - s * 8, 12); } else crescent(x, '#e6fff8', w / 2, 34, 17); } else for (const [o, day] of [[0, 1], [.5, 0]]) { const q = ((p - o + 1) % 1) * 2; if (q > 1) continue; const X = 20 + q * (w - 40), Y = h - 14 - Math.sin(q * Math.PI) * (h - 42); if (day) { sunDisc(x, '#ffc92e', X, Y, 17); oval(x, '#fff3c4', X, Y, 12); } else crescent(x, '#e6fff8', X, Y, 17); }
  const ev = skyOf(cycN()), pp = cyc();
  if (ev === 'eclipse' && pp < ECL[1]) { const q = Math.min(1, p * 2), X = 20 + q * (w - 40) + clamp((ECL[0] + 9 - pp) * 3, -26, 60), Y = h - 14 - Math.sin(q * Math.PI) * (h - 42); oval(x, '#22104a', X, Y, 15); }
  if (ev === 'moon' && plainSun(G.t) < 0) { const q = ((p + .5) % 1) * 2, X = 20 + q * (w - 40), Y = h - 14 - Math.sin(q * Math.PI) * (h - 42); oval(x, 'rgba(255,250,220,.3)', X, Y, 27); oval(x, '#fffbe6', X, Y, 18); oval(x, '#e8dfc4', X - 5, Y + 3, 4); oval(x, '#e8dfc4', X + 6, Y - 5, 3); }
  x.fillStyle = mix([111, 160, 82], [34, 22, 70]); x.beginPath(); x.moveTo(0, h); x.lineTo(0, h - 12); x.quadraticCurveTo(w * .3, h - 26, w * .55, h - 10); x.quadraticCurveTo(w * .8, h - 20, w, h - 12); x.lineTo(w, h); x.fill();
}
function drawMini() {
  const w = mini.width = mini.clientWidth * dpr | 0, h = mini.height = mini.clientHeight * dpr | 0; if (!w) return;
  mx.drawImage(mapPic, 0, 0, w, h); mx.fillStyle = `rgba(24,10,60,${.55 * (1 - sunAt(G.t)) / 2 + .1})`; mx.fillRect(0, 0, w, h);
  const k = w / W; mx.save(); mx.scale(k, k);
  for (const a of auras) { mx.fillStyle = a.s ? 'rgba(60,20,130,.35)' : 'rgba(255,220,120,.3)'; mx.beginPath(); mx.arc(a.x, a.y, a.r, 0, 7); mx.fill(); }
  mx.lineWidth = 18; for (const [i, j] of G.links) { const a = byId.get(i), b = byId.get(j); if (a && b) line(mx, a.s ? '#a98bff' : '#ffc92e', 18, a.x, a.y, b.x, b.y); }
  for (const s of SOURCES) oval(mx, '#8dff9a', s[0], s[1], 38); for (const p of MAP.gates.flat()) { oval(mx, '#2c1238', p[0], p[1], 78); oval(mx, '#6fe0d0', p[0], p[1], 58); }
  for (const e of G.ents) if (live(e)) { if (isS(e)) { mx.fillStyle = e.gd ? '#ff6a3a' : G.team ? tint(e) : e.s ? '#8f6bff' : '#ffc92e'; const r = e.k === 'base' ? 85 : e.k === 'camp' ? 56 : 28; mx.fillRect(e.x - r, e.y - r, r * 2, r * 2); } else if (WILD[e.k] && e.k !== 'wolf') { const b = e.k !== 'chest' && e.k !== 'hare'; oval(mx, '#2c1238', e.x, e.y, b ? 86 : 50); oval(mx, { dragon: '#ff6a3a', kraken: '#e070a8', worm: '#c98f5c' }[e.k] || '#ffd95a', e.x, e.y, b ? 66 : 34); } else oval(mx, e.gd ? '#ff8a5a' : e.s === 2 ? '#8fce5a' : e.s ? '#e3d6ff' : e.k === 'hero' ? '#e4512b' : '#fff3c4', e.x, e.y, e.k === 'hero' ? 45 : 24); }
  if (G.sg) { for (const p of G.sg.pts) { if (p.k === 'fire' || p.k === 'city' || p.k === 'nyx' || p.k === 'kid') continue; oval(mx, '#2c1238', p.x, p.y, 74); sunDisc(mx, p.done ? '#8dff9a' : locked(p) ? '#a99ab8' : '#ffc92e', p.x, p.y, 52, 8); } const b = G.ents.find(e => e.bk); if (b) sunDisc(mx, b.on ? '#fff' : '#ff5a36', b.x, b.y, 80, 8); if (G.sg.creep) { mx.fillStyle = 'rgba(10,2,24,.8)'; mx.fillRect(0, 0, Math.max(0, G.sg.creep.x), H); } sagaMini(mx); nyraMini(mx); }
  if (G.star) sunDisc(mx, '#fff', G.star.x, G.star.y, 75, 5);
  for (const e of G.ents) if (e.k === 'titan') oval(mx, e.s === 2 ? '#d8ff9a' : PAL[e.s].main, e.x, e.y, 62, 46);
  if (G.curse) for (const c of G.curse) { mx.strokeStyle = fieldAt(0, ...c) > 0 ? '#ffc92e' : '#ff5a36'; mx.lineWidth = 22; mx.beginPath(); mx.arc(c[0], c[1], 110, 0, 7); mx.stroke(); }
  for (const p of pings) { mx.strokeStyle = '#ff5a36'; mx.lineWidth = 24; mx.beginPath(); mx.arc(p.x, p.y, 80 + (p.l * 160) % 160, 0, 7); mx.stroke(); }
  mx.strokeStyle = '#fff'; mx.lineWidth = 16; mx.strokeRect(cam.x - vw / cam.z / 2, cam.y - vh / cam.z / 2, vw / cam.z, vh / cam.z); mx.restore();
}

/* ---------- Spielfeld zeichnen ---------- */
function bar(e, y, w) { cx.fillStyle = 'rgba(30,10,44,.75)'; cx.fillRect(e.x - w / 2 - 1.5, y - 1.5, w + 3, 7); cx.fillStyle = e.gd ? '#ff6a3a' : tint(e); cx.fillRect(e.x - w / 2, y, w * clamp(e.hp / e.mx, 0, 1), 4); }
function tag(e) {                    // Teamspiel: Name am Helden und am Basislager
  const p = plr(e), base = e.k === 'base', y = e.y + (base ? 92 : 27); cx.font = '800 19px "Alegreya Sans", sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 4; cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(34,14,52,.85)';
  const n = p === PL ? 'Du' : fin(NET.plan[p]) ? 'Computer' : NET.who(p); cx.strokeText(n, e.x, y); cx.fillStyle = TINT[p]; cx.fillText(n, e.x, y);
}
function ring(x, y, r, c, w = 2) { cx.beginPath(); cx.ellipse(x, y, r, r * .5, 0, 0, 7); cx.strokeStyle = c; cx.lineWidth = w; cx.stroke(); }
function draw() {
  if (stage) cam.z = Math.max(cam.z, wideZ()); const z = cam.z * dpr, hw = vw / cam.z / 2, hh = vh / cam.z / 2;
  cam.x = hw * 2 > W ? W / 2 : clamp(cam.x, hw - 40, W - hw + 40); cam.y = hh * 2 > H + 300 ? H / 2 : clamp(cam.y, hh - 110, H - hh + 150);
  if (stage) { cam.x = clamp(cam.x, hw, Math.max(hw, W - hw)); cam.y = clamp(cam.y, hh, Math.max(hh, H - hh)); }
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#3f7560'; cx.fillRect(0, 0, cv.width, cv.height);
  cx.setTransform(z, 0, 0, z, cv.width / 2 - cam.x * z, cv.height / 2 - cam.y * z);
  const sx = clamp(cam.x - hw, 0, W), sy = clamp(cam.y - hh, 0, H), sw = Math.min(W, cam.x + hw) - sx, sh = Math.min(H, cam.y + hh) - sy;
  if (sw > 0 && sh > 0) {              // blühender Boden, darüber der tote, wo das Leben gewichen ist
    cx.drawImage(ground, sx * GS, sy * GS, sw * GS, sh * GS, sx, sy, sw, sh);
    const bw = bl.width, bh = bl.height; bx.globalCompositeOperation = 'copy'; bx.drawImage(mask, sx / CELL, sy / CELL, sw / CELL, sh / CELL, 0, 0, bw, bh);
    bx.globalCompositeOperation = 'source-in'; bx.drawImage(barren, sx * GS, sy * GS, sw * GS, sh * GS, 0, 0, bw, bh); cx.drawImage(bl, sx, sy, sw, sh);
  }
  const sun = sunAt(G.t), dark = (1 - sun) / 2, tw = clamp(1 - Math.abs(stage ? sun : plainSun(G.t)), 0, 1), h = heroOf(PL), units = stage ? [] : chosen(), wv = stage && stage.wave, chosenIds = new Set(units.map(e => e.id));
  if (build || tele) for (const e of G.ents) if (e.s === ME && isS(e) && e.prog >= 1) {
    if (build) { cx.beginPath(); cx.arc(e.x, e.y, LINK, 0, 7); cx.fillStyle = 'rgba(255,250,210,.1)'; cx.fill(); cx.strokeStyle = 'rgba(255,250,210,.65)'; cx.lineWidth = 2; cx.stroke(); }
    else if (isC(e) && e.id !== tele) ring(e.x, e.y, 80 + (calm ? 0 : Math.sin(clock * 5) * 6), '#fff', 5);
  }
  if (G.sg) sagaGround(cx, SV());
  if (raining() && MAP.river) { cx.beginPath(); let on = false; for (const q of MAP.river) { if (terrAt(...q) !== RIVER) { on = false; continue; } cx[on ? 'lineTo' : 'moveTo'](...q); on = true; } cx.lineCap = cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(74,140,160,.6)'; cx.lineWidth = 116; cx.stroke(); cx.strokeStyle = 'rgba(190,225,230,.45)'; cx.lineWidth = 3; cx.setLineDash([30, 46]); cx.lineDashOffset = calm ? 0 : -clock * 90; cx.stroke(); cx.setLineDash([]); }
  // Verbindungen: Leitung mit wandernden Energiepunkten
  for (const [i, j] of G.links) {
    const a = byId.get(i), b = byId.get(j); if (!a || !b || (stage && !(live(a) && live(b) && !a.fade && !b.fade))) continue; const on = a.on && b.on, ay = a.y - (isC(a) ? 30 : 58), by = b.y - (isC(b) ? 30 : 58);
    const m = { x: (a.x + b.x) / 2, y: (ay + by) / 2 + 26 }; if (!seen(m) && !seen(a) && !seen(b)) continue;
    cx.beginPath(); cx.moveTo(a.x, ay); cx.quadraticCurveTo(m.x, m.y, b.x, by); cx.strokeStyle = on ? (a.s ? 'rgba(168,130,255,.45)' : 'rgba(255,222,110,.5)') : 'rgba(70,60,80,.5)'; cx.lineWidth = on ? 7 : 3; cx.stroke(); if (!on) continue;
    cx.strokeStyle = a.s ? '#d9fff5' : '#fffbe0'; cx.lineWidth = 2; cx.stroke();
  }
  // Objekte von hinten nach vorn
  let list = [];
  for (const d of decor) if (seen(d)) list.push(d);
  SOURCES.forEach((s, i) => { const q = { x: s[0], y: s[1] - 1, n: 'spring', s: 1, d: 1 }; if (seen(q) && !G.ents.some(e => e.src === i)) list.push(q); });
  for (const e of G.ents) if (live(e) && (seen(e) || (e.k === 'base' && seen({ x: e.x, y: e.y - 150 })))) list.push(e);
  for (const p of MAP.gates.flat()) if (seen({ x: p[0], y: p[1] - 40 })) list.push({ d: 1, n: 'gate2', s: 1, x: p[0], y: p[1] });
  if (G.star) list.push({ star: 1, d: 1, n: 'star', x: G.star.x, y: G.star.y, s: 1 });
  if (G.sg) for (const p of G.sg.pts) if (seen(p) && !(p.k === 'shard' && p.done)) list.push({ pt: p, d: 1, n: 'pt', s: 1, x: p.x, y: p.y });
  if (cine && cine.fell) list.push({ fall: 1, d: 1, n: 'fall', s: 1, x: cine.x, y: cine.y });
  list.sort((a, b) => a.y - b.y);
  if (!eco) shadows(list, sun);
  for (const e of list) {
    if (e.fall) { collapse(cine); continue; } if (e.pt) { drawPt(e.pt); continue; } if (e.d) { flora(e); continue; } if (e.fade) { vanish(e); continue; }
    if (chosenIds.has(e.id)) ring(e.x, e.y, DEF[e.k].r + 8, '#fff', 2.5);
    if (e.id === picked) ring(e.x, e.y, DEF[e.k].r + 20, '#fff', 4);
    if (isS(e)) {
      if (e.prog < 1) { put(cx, 'site' + e.s, e.x, e.y, 1, e.k === 'tower' ? .5 : 1); cx.save(); cx.beginPath(); cx.rect(e.x - 80, e.y + 12 - 125 * e.prog, 160, 125 * e.prog); cx.clip(); put(cx, art(e), e.x, e.y); cx.restore(); continue; }
      put(cx, art(e), e.x, e.y);
      if (e.upk) { cx.strokeStyle = '#fff'; cx.lineWidth = 5; cx.beginPath(); cx.ellipse(e.x, e.y, DEF[e.k].r + 26, (DEF[e.k].r + 26) * .5, 0, -1.57, -1.57 + 6.283 * (1 - e.upt / (e.upk === 'stage' ? STAGE[e.k].time : TOWUP[e.upk].time))); cx.stroke(); }
      if (e.up) put(cx, e.up + e.s, e.x, e.y - 56);
      else if (e.k === 'tower') put(cx, 'gem' + e.s, e.x, e.y - 56 + (calm || !e.on ? 0 : Math.sin(clock * 2 + e.id) * 3), 1, e.on ? .85 : .6);
    } else {
      const mv = e.mv && G.t - e.mv < .15, bob = calm ? 0 : mv ? Math.abs(Math.sin(G.t * 11 + e.id)) * 4 : Math.sin(clock * 2.4 + e.id) * .7, sw = G.t - (e.sw ?? -9), lean = sw < .18 ? Math.sin(sw / .18 * 3.14) * 6 * e.f : 0;
      e.bob = bob; put(cx, art(e), e.x + lean, e.y - bob, e.f, (e.k === 'corvin' ? 1.35 : 1.12) + .07 * (e.rk || 0));
      for (let i = 0; i < (e.rk || 0); i++) { const X = e.x + (i - (e.rk - 1) / 2) * 9, Y = e.y + 9; poly(cx, '#2c1238', X - 5, Y, X, Y - 6, X + 5, Y, X, Y + 6); poly(cx, PAL[e.s].main, X - 3.5, Y, X, Y - 4.3, X + 3.5, Y, X, Y + 4.3); }
    }
  }
  if (stage) list = list.filter(e => !e.fade);
  // Baupläne
  if (h && !stage) for (const b of h.bq) { cx.globalAlpha = .55; put(cx, b.k + ME, b.x, b.y); cx.globalAlpha = 1; }
  if (build && ghost) {
    const q = snapSrc(build, ghost.x, ghost.y), bad = canPlace(build, ME, q.x, q.y);
    for (const e of [...G.ents.filter(e => e.s === ME && isS(e)), ...h.bq]) if (dist(e, q) <= LINK) line(cx, bad ? '#e4512b' : '#fff', 3, e.x, e.y - 10, q.x, q.y - 10);
    ring(q.x, q.y, build === 'camp' ? 62 : 30, bad ? '#ff5a36' : '#fff', 4); cx.globalAlpha = bad ? .4 : .8; put(cx, build + ME, q.x, q.y); cx.globalAlpha = 1;
  }
  // Nacht, Lichtfelder und Schattenfelder in grober Auflösung
  const k = .25, lz = cam.z * k; lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, lc.width, lc.height);
  lx.fillStyle = `rgba(26,8,92,${.58 * dark})`; lx.fillRect(0, 0, lc.width, lc.height); if (tw > .02) { lx.fillStyle = `rgba(255,104,52,${.26 * tw})`; lx.fillRect(0, 0, lc.width, lc.height); } lx.setTransform(lz, 0, 0, lz, lc.width / 2 - cam.x * lz, lc.height / 2 - cam.y * lz);
  const spotOn = (a, stops) => { const g = lx.createRadialGradient(a.x, a.y, 0, a.x, a.y, a.r); stops.forEach(s => g.addColorStop(...s)); lx.fillStyle = g; lx.beginPath(); lx.arc(a.x, a.y, a.r, 0, 7); lx.fill(); };
  const near = auras.filter(a => !(wv && a.s !== wv.s && Math.hypot(a.x - wv.x, a.y - wv.y) < wv.r) && a.x + a.r > cam.x - hw && a.x - a.r < cam.x + hw && a.y + a.r > cam.y - hh && a.y - a.r < cam.y + hh);
  const patch = (l, c, k = 1) => { for (const e of l) if (seen2(e)) { lx.save(); lx.translate(e[0], e[1]); lx.scale(e[2] * k, e[3] * k); const g = lx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${c})`); g.addColorStop(.7, `rgba(${c})`); g.addColorStop(1, `rgba(${c.replace(/[^,]+$/, '0')})`); lx.fillStyle = g; lx.beginPath(); lx.arc(0, 0, 1, 0, 7); lx.fill(); lx.restore(); } };
  patch(MAP.wood, `24,22,70,${.34 * (1 - dark)}`, 1.15);
  if (G.sg && G.sg.clouds && !stage) patch(G.sg.clouds, `24,20,74,${.6 * (1 - dark)}`, 1.06);
  if (stage) stageLight(wv, dark);
  lx.globalCompositeOperation = 'destination-out'; if (dark > .05 && !(wv && wv.r > 2500)) patch(MAP.glow, '0,0,0,.8', 1.35); for (const a of near) if (!a.s) spotOn(a, [[0, 'rgba(0,0,0,.95)'], [.8, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']]);
  lx.globalCompositeOperation = 'source-over'; for (const a of near) if (a.s) { const v = .4 * (1 - dark) + .15; spotOn(a, [[0, `rgba(48,18,112,${v})`], [.8, `rgba(48,18,112,${v * .8})`], [1, 'rgba(48,18,112,0)']]); }
  const cr = G.sg && G.sg.creep; if (cr) { const g = lx.createLinearGradient(cr.x - 240, 0, cr.x + 60, 0); g.addColorStop(0, 'rgba(7,1,18,.93)'); g.addColorStop(.75, 'rgba(7,1,18,.8)'); g.addColorStop(1, 'rgba(7,1,18,0)'); lx.fillStyle = g; lx.fillRect(-300, -300, cr.x + 360, H + 600); }
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = true; cx.drawImage(lc, 0, 0, cv.width, cv.height); cx.restore();
  // Figuren und Gebäude bleiben im Dunkeln erkennbar
  for (const e of list) if (!e.d && !(e.prog < 1)) { cx.globalAlpha = e.s === 1 ? .6 : .35; put(cx, art(e), e.x, e.y - (isS(e) ? 0 : e.bob || 0), isS(e) ? 1 : e.f, isS(e) ? 1 : 1.12 + .07 * (e.rk || 0)); }
  cx.globalAlpha = 1;
  // Leuchten über der Dunkelheit
  cx.globalCompositeOperation = 'lighter';
  const glow = (s, x, y, r, a) => { cx.globalAlpha = a; cx.drawImage(SPR['glow' + s].c, x - r, y - r, r * 2, r * 2); };
  for (const e of list) if (!e.d) { if (isS(e) && e.on) glow(e.gd ? 0 : e.s, e.x, e.y - (e.k === 'tower' ? 70 : 60), e.k === 'base' ? 260 : e.k === 'camp' ? 150 : 75, .18 + dark * .22); else if (e.k === 'hero') glow(e.s, e.x, e.y - 30, 60, .2 + dark * .35); }
  if (dark > .1) for (const g of MAP.glow) if (seen2(g)) glow(0, g[0], g[1] - 10, 170, .35 * dark);
  for (const e of list) if (!e.d && e.up === 'bright' && e.on) glow(e.s, e.x, e.y, 210, .3 + (calm ? 0 : Math.sin(clock * 3 + e.id) * .06));
  if (G.sg && !G.sg.c) for (const p of G.sg.pts) if (seen(p) && (p.done || p.k === 'fire' || p.k === 'gate' || p.k === 'shard') && !(cr && p.x < cr.x)) glow(0, p.x, p.y - (p.k === 'heart' ? 45 : 36), p.k === 'heart' || p.k === 'gate' ? 190 : 120, .55 + (calm ? 0 : Math.sin(clock * 4 + p.x) * .08));
  for (const e of list) if (e.k === 'base' && shielded(e)) { const q = calm ? 0 : Math.sin(clock * 2) * .05; cx.globalAlpha = 1; const g = cx.createRadialGradient(e.x, e.y - 70, 60, e.x, e.y - 70, 165); g.addColorStop(0, 'rgba(120,90,255,0)'); g.addColorStop(.8, `rgba(130,100,255,${.22 + q})`); g.addColorStop(1, `rgba(190,170,255,${.6 + q})`); cx.fillStyle = g; cx.beginPath(); cx.arc(e.x, e.y - 70, 165, 0, 7); cx.fill(); }
  for (const p of MAP.gates.flat()) if (seen({ x: p[0], y: p[1] })) glow(2, p[0], p[1] - 52, 120, .4 + dark * .4 + (calm ? 0 : Math.sin(clock * 2.4 + p[0]) * .08));
  for (const e of list) if (!e.d && (e.k === 'chest' || e.k === 'hare' || e.k === 'dragon')) glow(0, e.x, e.y - 18, e.k === 'dragon' ? 170 : 62, .25 + dark * .4);
  if (G.star) glow(0, G.star.x, G.star.y - 12, 90, .9);
  motes(dark, hw, hh, glow);
  for (const p of G.shots) if (seen(p)) glow(p.s, p.x, p.y, p.big ? 26 : 17, 1);
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  for (const [i, j] of G.links) { const a = byId.get(i), b = byId.get(j); if (!a || !b || !a.on || !b.on || !(seen(a) || seen(b)) || (stage && !(live(a) && live(b) && !a.fade && !b.fade))) continue; const ay = a.y - (isC(a) ? 30 : 58), by = b.y - (isC(b) ? 30 : 58), m = (ay + by) / 2 + 26; for (let n = 0; n < 3; n++) { const t = ((calm ? 0 : clock * .35) + n / 3) % 1, u = 1 - t; oval(cx, a.s ? '#d9fff5' : '#fffdf0', u * u * a.x + 2 * u * t * (a.x + b.x) / 2 + t * t * b.x, u * u * ay + 2 * u * t * m + t * t * by, 4); } }
  for (const p of G.shots) if (seen(p)) { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a || 0); oval(cx, p.s ? '#d9fff5' : '#fffbe0', 0, 0, p.big ? 9 : 7, p.big ? 4 : 2.6); cx.restore(); }
  if (!stage) for (const e of list) if (!e.d && !(e.k === 'kraken' && !wildSeen(e))) {
    if (!isS(e) && e.c < -.3 && !calm) { const t = (clock * 1.4 + e.id * .37) % 1; oval(cx, e.s ? '#ffe27a' : '#7a4bd6', e.x + Math.sin(e.id + clock * 3) * 8, e.y - 20 - t * 28, 4 * (1 - t) + 1); }
    if (e.hp < e.mx - 1 || chosenIds.has(e.id) || e.id === picked) bar(e, e.y - (WILDBAR[e.k] || (e.k === 'base' ? 222 : e.k === 'camp' ? 118 : e.k === 'tower' ? 112 : e.k === 'guard' ? 82 : e.k === 'titan' ? (e.s === 2 ? 98 : 185) : e.k === 'rider' ? 92 : e.k === 'corvin' ? 96 : e.k === 'hero' || e.k === 'nyra' ? 76 : 52)), WILD[e.k] ? e.k === 'wolf' || e.k === 'hare' ? 28 : 110 : e.k === 'base' ? 130 : isC(e) ? 84 : e.k === 'tower' ? 44 : e.k === 'corvin' ? 90 : e.k === 'hero' || e.k === 'nyra' ? 46 : 28);
    if (isC(e) && my(e) && e.k === 'camp' && e.prog >= 1) { cx.fillStyle = 'rgba(30,10,44,.75)'; cx.fillRect(e.x - 43.5, e.y - 109, 87, 7); cx.fillStyle = '#8dff9a'; cx.fillRect(e.x - 42, e.y - 107.5, 84 * e.store / capOf(e), 4); }
    if (e.k === 'base') { cx.font = '600 30px "Grenze Gotisch", serif'; cx.textAlign = 'center'; cx.lineWidth = 6; cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(34,14,52,.85)'; const n = homeName(plr(e)); cx.strokeText(n, e.x, e.y + 72); cx.fillStyle = e.s ? '#e3d6ff' : '#fff3c4'; cx.fillText(n, e.x, e.y + 72); }
    if (G.team && (e.k === 'base' || e.k === 'hero') && plr(e) >= 0) tag(e);
  }
  for (const f of fx) {
    if (wildFx(cx, f, clock, calm)) continue; const q = f.l / f.a, c = PAL[f.s];
    if (f.t === 'dot') { cx.globalAlpha = q; oval(cx, f.r > 3.5 ? c.main : c.lite, f.x, f.y, f.r * q + .5); }
    else if (f.t === 'leaf') { cx.globalAlpha = Math.min(1, q * 2); oval(cx, f.x % 2 < 1 ? '#ee9340' : '#c25a30', f.x + Math.sin(q * 9) * 7, f.y, 3.4, 1.8, q * 8); }
    else if (f.t === 'cut') { cx.globalAlpha = q; cx.beginPath(); cx.arc(f.x, f.y, 14, f.r, f.r + 2); cx.strokeStyle = c.lite; cx.lineWidth = 4; cx.stroke(); }
    else if (f.t === 'ring') { cx.globalAlpha = q; ring(f.x, f.y, f.r * 1.05 * (1 - q * q), c.main, 8 * q + 1); }
    else if (f.t === 'beam') { cx.globalAlpha = q; cx.fillStyle = c.lite; cx.fillRect(f.x - 30 * q, f.y - 260, 60 * q, 270); ring(f.x, f.y, 90 * (1 - q), c.main, 5); }
    else { cx.globalAlpha = q; ring(f.x, f.y, 26 * q + 6, f.s ? '#ff5a36' : '#fff', 4); }
    cx.globalAlpha = 1;
  }
  if (stage) return cineOver(); if (cr) creepEdge(cr.x); if (G.sg) { sagaOver(cx, SV()); if (G.sg.c) nyraOver(cx, SV()); } weather();
  if (box) { cx.strokeStyle = '#fff'; cx.lineWidth = 2 / cam.z; cx.strokeRect(box.a.x, box.a.y, box.b.x - box.a.x, box.b.y - box.a.y); }
}

function drawPt(p) {                 // Wegpunkte der Kampagne
  const n = p.k === 'heart' || p.k === 'hut' ? 'pt_' + p.k + +p.done : p.k === 'shard' ? 'pt_sun' : 'pt_' + p.k;
  if (sagaPt(cx, p, SV()) || nyraPt(cx, p, SV())) return;
  if (p.k === 'city') { put(cx, 'base0', p.x, p.y); put(cx, 'tower0', p.x + 105, p.y + 70); put(cx, 'camp0', p.x - 20, p.y + 330); return; }
  if (!p.done && p.need < 1e6 && p.k !== 'gate' && p.k !== 'fire') { ring(p.x, p.y, 105, p.bad ? '#ff5a36' : 'rgba(255,243,196,.75)', 3); if (p.t > 0) { cx.beginPath(); cx.ellipse(p.x, p.y, 105, 52, 0, -1.57, -1.57 + 6.283 * p.t / p.need); cx.strokeStyle = '#ffc92e'; cx.lineWidth = 9; cx.stroke(); } }
  if (p.k === 'gate') ring(p.x, p.y, 190, 'rgba(255,243,196,.6)', 3); put(cx, n, p.x, p.y - (p.k === 'shard' ? 8 + (calm ? 0 : Math.sin(clock * 2) * 5) : 0));
}
const SV = () => ({ seen, clock, calm, dark: (1 - sunAt(G.t)) / 2, stage });
function creepEdge(X) {              // die kriechende Dunkelheit
  if (X < cam.x - vw / cam.z / 2 - 200) return; cx.fillStyle = 'rgba(7,1,18,.72)';
  for (let y = -20; y < H + 40; y += 26) { const L = 30 + 120 * Math.abs(Math.sin(y * .37 + clock * .9) * Math.sin(y * .113 - clock * .5)), o = Math.sin(clock * 1.7 + y) * 16; cx.beginPath(); cx.moveTo(X - 60, y - 24); cx.quadraticCurveTo(X, y - 8, X + L, y + o); cx.quadraticCurveTo(X, y + 12, X - 60, y + 26); cx.fill(); }
}
const seen2 = e => seen({ x: clamp(cam.x, e[0] - e[2] * 1.4, e[0] + e[2] * 1.4), y: clamp(cam.y, e[1] - e[3] * 1.4, e[1] + e[3] * 1.4) });
const bl = document.createElement('canvas'), bx = bl.getContext('2d');
function flora(e) {                  // Pflanzen folgen dem Leben an ihrer Stelle
  if (e.star) { const t = Math.min(1, (G.t - G.star.born) / 1.2), f = (1 - t) * 500; sunDisc(cx, '#fff3c4', e.x + f * .7, e.y - 14 - f, 15, 5); oval(cx, '#fff', e.x + f * .7, e.y - 14 - f, 7); return; }
  const n = e.n, one = (s, a, k = 1) => { if (a > .02) { cx.globalAlpha = Math.min(1, a); put(cx, s, e.x, e.y, 1, e.s * k); cx.globalAlpha = 1; } };
  if (n === 'spring' || n === 'rock' || n === 'shard' || n === 'gate2' || n === 'house' || n === 'mesa' || n === 'bone') { if (n !== 'bone') return one(n, 1); return one(n, 1 - lifeAt(e.x, e.y) * 1.6); }
  const l = lifeAt(e.x, e.y);
  if (n.startsWith('tree')) {
    const i = n[4], sway = calm ? 0 : Math.sin(clock * 1.1 + e.x) * .012;
    cx.save(); cx.transform(1, 0, sway, 1, -sway * e.y, 0); if (l < .75) one('bare' + i, 1); one('fall' + i, l < .5 ? (l - .12) * 3.4 : l < .97 ? 1 : 0, l < .5 ? .84 + l * .32 : 1); one('lush' + i, (l - .5) * 2.4); cx.restore();
    if (l > .1 && l < .62 && e.l > l && !calm && Math.random() < .05 && fx.length < 220) fx.push({ t: 'leaf', x: e.x + (Math.random() - .5) * 40, y: e.y - 50 * e.s, vx: 14, vy: 6, s: 0, l: 1.3, a: 1.3 }); e.l = l;
  } else if (n === 'peak') { if (l < .98) one('peak1', 1); one('peak0', l * 1.05); }
  else if (n === 'reed') { one('dead', 1 - l * 1.3); one('reed', l * 1.6 - .5); }
  else if (n === 'shroom') one(n, (.45 - l) * 3, .5 + (1 - l) * .5);
  else one(n, (l - .3) * 3, clamp(l * 1.25, .2, 1));
}
function shadows(list, sun) {        // morgens nach Westen, abends nach Osten, mittags kurz
  const p = stage ? .22 : (cyc() + 5) % CYCLE.len / 60, day = p < 1, a = clamp(day ? sun : -plainSun(G.t) * .45, 0, 1) * .3; if (a < .02) return;
  const q = (day ? p : p - 1) * 2 - 1, k = q * 1.7; cx.globalAlpha = a;
  for (const e of list) { if (e.star || e.fall || e.pt || (e.d && (e.n === 'spring' || e.n.startsWith('bloom') || e.n === 'tuft' || e.n === 'shroom' || e.n === 'bone' || e.n === 'reed'))) continue;
    const l = e.d && e.n.startsWith('tree') ? lifeAt(e.x, e.y) : 1, n = e.d ? (e.n.startsWith('tree') ? (l > .45 ? 'lush' : 'bare') + e.n[4] : e.n === 'peak' ? 'peak0' : e.n) : e.prog < 1 ? 'site' + e.s : art(e), s = dusk(n), z = e.d ? e.s : 1;
    cx.save(); cx.transform(1, 0, -k, .34, e.x, e.y - 1); cx.scale(z, z); cx.drawImage(s.c, -s.w / 2, -s.h + 10, s.w, s.h); cx.restore(); }
  cx.globalAlpha = 1;
}
function motes(dark, hw, hh, glow) { // Glühwürmchen bei Nacht, Blütenstaub bei Tag, Dunst über totem Land
  if (calm) return; const S = 260, x0 = Math.floor((cam.x - hw) / S), x1 = Math.ceil((cam.x + hw) / S), y0 = Math.floor((cam.y - hh) / S), y1 = Math.ceil((cam.y + hh) / S);
  for (let i = x0; i < x1; i++) for (let j = y0; j < y1; j++) for (let k = 0; k < 2; k++) {
    const h = (i * 73 + j * 179 + k * 31 + 5000) % 97 / 97, x = (i + h) * S + Math.sin(clock * .5 + h * 40) * 45, y = (j + (h * 7) % 1) * S + Math.cos(clock * .37 + h * 60) * 34; if (x < 0 || y < 0 || x > W || y > H) continue; const l = lifeAt(x, y);
    if (dark > .5) { const v = Math.max(0, Math.sin(clock * 1.7 + h * 50)) * (dark - .4) * 1.4; glow(l > .5 ? 0 : 2, x, y - 20, 13, v); cx.globalAlpha = v; oval(cx, '#efffb0', x, y - 20, 1.9); }
    else if (l > .7) { cx.globalAlpha = .55 * Math.min(1, (.5 - dark) * 6); oval(cx, '#fff6cf', x, y - 24, 2); }
  }
  cx.globalAlpha = 1;
}

let bolt = null, boltOn = false;
function weather() {                 // Regen, Nebel und Blitze über dem ganzen Bild
  const w = wxNow(); if (!w || w.wait) { boltOn = false; return; } const f = Math.min(1, w.p / 3, w.left / 3), x0 = cam.x - vw / cam.z / 2, y0 = cam.y - vh / cam.z / 2, vW = vw / cam.z, vH = vh / cam.z;
  if (w.k === 'fog') { cx.fillStyle = `rgba(214,220,232,${.2 * f})`; cx.fillRect(x0, y0, vW, vH); for (let i = 0; i < 9; i++) { const S = 620, x = ((i * 397 + (calm ? 0 : clock * (14 + i * 2))) % (vW + S * 2)) + x0 - S, y = y0 + (i * 211 % 100) / 100 * vH; cx.globalAlpha = .34 * f; cx.drawImage(SPR.mist.c, x - S / 2, y - S * .22, S, S * .44); } cx.globalAlpha = 1; return; }
  cx.strokeStyle = `rgba(205,224,245,${.5 * f})`; cx.lineWidth = 1.6 / cam.z; cx.beginPath(); for (let i = 0; i < (eco ? 45 : 110); i++) { const t = calm ? .5 : (clock * (1.5 + i % 5 * .16) + i * .618) % 1, x = x0 + ((i * .381966) % 1) * vW * 1.1 - t * 34 / cam.z, y = y0 + t * vH; cx.moveTo(x, y); cx.lineTo(x - 5 / cam.z, y + 17 / cam.z); } cx.stroke();
  if (w.k !== 'storm') return; const on = flash();
  if (on && !boltOn) { const x = x0 + vW * (.15 + Math.random() * .7); bolt = [[x, y0]]; let X = x; for (let i = 1; i < 9; i++) bolt.push([X += (Math.random() - .5) * 90, y0 + vH * .6 * i / 8]); setTimeout(() => { snd('thunder', 110, 28, 1.6, 'sawtooth', .1); }, 350); } boltOn = on;
  if (on) { const q = 1 - w.p % 4.5; if (!calm) { cx.fillStyle = `rgba(240,244,255,${.38 * q * q})`; cx.fillRect(x0, y0, vW, vH); } if (q > .55 && bolt) { line(cx, 'rgba(200,190,255,.6)', 11 / cam.z, ...bolt.flat()); line(cx, '#fff', 4 / cam.z, ...bolt.flat()); } }
}

/* ---------- Musik: tagsüber helles Zupfen, nachts tiefe Klänge ---------- */
const NOTES = [[0, 4, 7, 9, 12, 16, 19, 21], [0, 3, 7, 8, 12, 15, 19, 20]], CH = [[0, 5, 9, 7], [0, 8, 3, 7]]; let beat = 0, nextBeat = 0, walkN = 3;
function tone(f, t, d, v, type, cut) { const o = ac.createOscillator(), g = ac.createGain(), q = ac.createBiquadFilter(); o.type = type; o.frequency.value = f; q.type = 'lowpass'; q.frequency.value = cut; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.6, d * .15)); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(q).connect(g).connect(oldOut); o.start(t); o.stop(t + d + .05); }
function music() {
  if (!ac) return; if (!juke) { juke = jukebox(ac); oldOut = ac.createGain(); oldOut.connect(ac.destination); level(); }
  if (cine && cine.done && score) { score.stop(); score = null; }
  const on = vol === 0 && ac.state === 'running' && !document.hidden && (hear !== null || !cine || cine.gate || cine.done), night = hear ?? (cine ? cine.done && cine.w ? 1 : 0 : started && sunAt(G.t) < 0 ? 1 : 0);   // auch auf dem Startbild, im Menü und in der Pause
  juke.run(tune, night, on, hear !== null); const old = on && (tune === 'original' || juke.state === 'fail'); if (old !== oldOn) { oldOn = old; level(); } if (!old) return; const now = ac.currentTime;   // laden die Stücke nicht, spielt das Original
  if (nextBeat < now - 1) nextBeat = now + .05;
  while (nextBeat < now + .25) {
    const n = night, hz = s => 220 * 2 ** ((s - (n ? 5 : 2)) / 12), len = n ? .52 : .36, bar8 = beat >> 3 & 3, root = CH[n][bar8];
    if (beat % 8 === 0) { for (const s of [0, 7, n ? 3 : 4]) tone(hz(root + s - 12), nextBeat, len * 8.5, .014, 'sawtooth', n ? 420 : 760); tone(hz(root - 24), nextBeat, len * 7, .05, 'sine', 500); }
    if (Math.random() < (n ? .34 : .62)) { walkN = clamp(walkN + (Math.random() * 5 | 0) - 2, 0, 7); tone(hz(NOTES[n][walkN] + (n ? 0 : 12)), nextBeat, n ? 1.6 : .7, n ? .022 : .028, n ? 'sine' : 'triangle', 2600); }
    beat++; nextBeat += len;
  }
}

/* Musikauswahl: eigene Seite aus dem Haupt- und Pausemenü, spielt die Auswahl gleich vor */
let oldOn = false;
function level() { if (juke) { juke.out.gain.value = .3 * loud; oldOut.gain.setTargetAtTime(oldOn ? loud : 0, ac.currentTime, oldOn ? .02 : .15); } }
function wake() { try { ac = ac || new AudioContext(); ac.resume(); } catch {} }
for (const k of ['pointerup', 'click', 'keydown']) addEventListener(k, () => { if (!ac || ac.state !== 'running') wake(); }, true);   // Ton erlaubt der Browser erst nach der ersten Berührung
function musicPage() {
  const off = vol > 0; $('uList').querySelectorAll('button').forEach(b => { const a = off ? b.dataset.t === 'aus' : b.dataset.t === tune; b.classList.toggle('act', a); b.setAttribute('aria-pressed', a); });
  [$('uDay'), $('uNight')].forEach((b, i) => { b.classList.toggle('act', !off && hear === i); b.setAttribute('aria-pressed', !off && hear === i); b.disabled = off; });
  $('uVol').disabled = off; txt($('mMusN'), off ? 'aus' : TUNES[tune].n);
}
function musicNote() { if (!$('mus').hidden) txt($('uNote'), vol > 0 || !juke || tune === 'original' ? '' : juke.state === 'load' ? 'Die Musik wird geladen …' : juke.state === 'fail' ? 'Die Musik konnte nicht geladen werden. Solange spielt das Original.' : ''); }
$('uList').innerHTML = Object.entries(TUNES).map(([k, t]) => `<button data-t="${k}"><b>${t.n}</b><span>${t.t}</span></button>`).join('') + '<button data-t="aus"><b>Ohne Musik</b><span>Nur Geräusche</span></button>';
$('uList').querySelectorAll('button').forEach(b => b.onclick = () => {
  const k = b.dataset.t; if (k === 'aus') vol = Math.max(vol, 1); else { vol = 0; tune = k; wake(); if (juke) juke.retry(); if (hear === null) hear = ME; }
  try { localStorage.removeItem(KEY + 'mute'); localStorage.setItem(KEY + 'vol', vol); localStorage.setItem(KEY + 'tune', tune); } catch {} icon(); musicPage();
});
[$('uDay'), $('uNight')].forEach((b, i) => b.onclick = () => { wake(); hear = hear === i ? null : i; musicPage(); });
$('uVol').value = loud; $('uVol').oninput = () => { loud = +$('uVol').value; level(); try { localStorage.setItem(KEY + 'loud', loud); } catch {} };
$('mMus').onclick = () => { hear = null; $('mus').hidden = false; $('mus').scrollTop = 0; musicPage(); $('uBack').focus({ preventScroll: true }); };
$('uBack').onclick = () => { hear = null; $('mus').hidden = true; $('mMus').focus(); };

/* ---------- Menü, Speichern, Schleife ---------- */
function store() { if (G && G.duel) return NET.save(); if (started && G && G.over === null) try { localStorage.setItem(KEY, JSON.stringify(G)); } catch {} }
function saved() { try { const g = JSON.parse(localStorage.getItem(KEY)); return g && g.ents && g.over === null ? g : null; } catch { return null; } }
let mapPic = document.createElement('canvas'), painted = -1;
function show() {                    // Karte malen, wenn sie gewechselt hat
  if (painted !== MAP.i) { paintWorld(); painted = MAP.i; mapPic.width = 400; mapPic.height = 240; const x = mapPic.getContext('2d'); x.drawImage(ground, 0, 0, 400, 240); for (const r of MAP.rock) oval(x, '#6a6068', r[0] / W * 400, r[1] / W * 400, r[2] / W * 400, r[3] / W * 400); } else lifeInit();
}
function load(g) { adopt(g); side(); show(); }
function side() {                    // Bedienung an die eigene Seite anpassen
  ME = G.me; PL = G.pl; document.body.classList.toggle('dark', !!ME); txt($('essN'), own('Lichtessenz', 'Schattenessenz')); txt($('uN'), own('Zenit', 'Erlöschen'));
  $('pTrain').innerHTML = Object.keys(UNITS).map(k => `<button data-k="${k}"><img alt="" src="${SPR[k + ME].c.toDataURL()}">${UNITS[k][0][ME]}<small>${UNITS[k][1]}, ${DEF[k].cost}</small></button>`).join(''); labelKeys();
  $('pTrain').querySelectorAll('button').forEach(b => b.onclick = () => { if (say(NET.run('train', picked, b.dataset.k))) snd('train', 500, 700, .1, 'sine', .05); sync(); });
  document.querySelectorAll('[data-u]').forEach(b => { const f = b.dataset.u === 'far'; txt(b.children[0], f ? own('Leuchtturm', 'Schattenturm') : own('Brennspiegel', 'Finsterauge')); txt(b.children[1], (f ? own('größerer Lichtkreis', 'größeres Schattenfeld') : own('stärkeres Licht', 'tieferer Schatten')) + ', ' + TOWUP[b.dataset.u].cost); });
}
let tab = 'free', mis = 0, done = 0; try { done = clamp(+localStorage.getItem(KEY + 'camp') || 0, 0, 6); } catch {}
const INTRO = 'Zwei Mächte, ein Land. Führe deinen Helden, baue ein Netz aus Energie und zerstöre das Basislager deines Gegners.';
function menu() {
  if (duel()) { say(NET.run('pause', 1)); return holdOn(); }
  if (started && !G.duel && tab === 'duel') tab = 'free'; paused = true; store(); $('menu').hidden = false; $('mRep').hidden = true; $('mIntro').hidden = started; $('mCont').hidden = !(started ? G.over === null : saved());
  const M = started && MISSIONS[G.mi]; txt($('mTitle'), started ? 'Pause' : 'Tag gegen Nacht'); txt($('mText'), M ? `${M.name}: ${M.task}` : INTRO); shelf();
}
function shelf() { txt($('mMusN'), vol > 0 ? 'aus' : TUNES[tune].n);                  // Auswahl unter dem Titel: freies Spiel oder Einführungskampagne
  $('tDuel').classList.toggle('act', tab === 'duel'); $('duel').hidden = tab !== 'duel'; $('mBtns').hidden = tab === 'duel'; if (tab === 'duel') $('dSet').append($('mSide'), $('mMap'), $('mBig')); else $('free').prepend($('mSide'), $('mMap'), $('mBig')); duelPage();
  $('tFree').classList.toggle('act', tab === 'free'); $('tCamp').classList.toggle('act', tab === 'camp'); $('free').hidden = tab !== 'free'; $('camp').hidden = tab !== 'camp';
  $('mList').innerHTML = MISSIONS.slice(0, SAGA0).map((m, i) => `<button data-m="${i}" class="${i === mis ? 'act' : ''}${i > done ? ' off' : ''}" ${i > done ? 'disabled' : ''}>${m.name}<small>${i < done ? 'geschafft' : i > done ? 'noch verschlossen' : m.me ? 'du spielst die Nacht' : 'bereit'}</small></button>`).join('');
  $('mList').querySelectorAll('button').forEach(b => b.onclick = () => { mis = +b.dataset.m; shelf(); });
  txt($('mStory'), MISSIONS[mis].story); txt($('mTask'), MISSIONS[mis].task); txt($('mNew'), tab === 'camp' ? 'Partie beginnen' : 'Neues Spiel');
}
$('tDuel').onclick = () => { tab = 'duel'; shelf(); }; $('tFree').onclick = () => { tab = 'free'; shelf(); }; $('tCamp').onclick = () => { tab = 'camp'; mis = Math.min(done, 5); shelf(); };
function play() { $('menu').hidden = true; $('hud').hidden = false; paused = false; started = true; try { ac = ac || new AudioContext(); ac.resume(); } catch {} size(); sync(); }
function reset() { clearCine(); sel = 'hero'; group = []; picked = 0; build = null; tele = 0; fx = []; pings = []; follow = true; }
function end(w) {
  if (!G.duel) try { localStorage.removeItem(KEY); } catch {}
  if (G.sg) return sagaEnd(w); if (w === ME && G.mi >= 0) { done = Math.max(done, G.mi + 1); try { localStorage.setItem(KEY + 'camp', done); } catch {} }
  startFin(w);
}
function verdict() {                 // Überschrift und Satz zum Ausgang
  if (G.sg) { const M = MISSIONS[G.mi], won = G.over === ME, T = tale(); return [won ? 'Geschafft!' : 'Noch nicht', won ? M.end || (M.shard ? T.gifts ? T.gifts[M.shard] : `Splitter ${M.shard} von 5 gehört dir. ${GIFTS[M.shard]}` : `„${M.name}“ ist gewonnen.`) : (G.why || HOME[ME] + ' ist gefallen.') + ' Versuch es noch einmal.']; }
  if (G.why === 'give') return [G.over ? 'Die Nacht hat gesiegt' : 'Der Tag hat gesiegt', G.team ? (G.over === ME ? 'Eure Gegner haben aufgegeben.' : 'Dein Team hat aufgegeben.') : G.over === ME ? 'Dein Gegner hat aufgegeben.' : 'Du hast aufgegeben.'];
  const w = G.over, won = w === ME, M = MISSIONS[G.mi], fell = !G.ents.some(e => e.k === 'base' && e.s !== ME && live(e));
  return [M ? (won ? (G.mi === 5 ? 'Das Licht bleibt' : 'Geschafft!') : 'Noch nicht') : w ? 'Die Nacht hat gesiegt' : 'Der Tag hat gesiegt',
    won ? (M ? (G.mi === 5 ? 'Nyxgard ist gefallen, und am Morgen blüht das Seenland. Die Einführungskampagne ist zu Ende. Danke fürs Spielen!' : `„${M.name}“ ist gewonnen. Die nächste Partie wartet.`) : fell ? (G.team ? 'Beide Basislager eurer Gegner liegen' : HOME[1 - ME] + ' liegt') + ' in Trümmern.' : '') : G.team ? 'Eure beiden Basislager sind gefallen. Helft euch beim nächsten Mal früher.' : `${HOME[ME]} ist gefallen. Halte beim nächsten Mal mehr Truppen in der Nähe.`];
}
function results() {                 // Auswertung zeigen, von dort geht es ins Menü
  const [t, x] = verdict(), M = MISSIONS[G.mi]; $('cine').hidden = true; $('hud').hidden = true; $('menu').hidden = true; $('report').hidden = false; $('report').scrollTop = 0;
  if (M && !G.sg) { tab = 'camp'; mis = G.over === ME ? Math.min(G.mi + 1, 5) : G.mi; }
  report({ el: $('rBody'), title: t, sub: `${x} ${G.sg ? 'Kapitel ' + (G.sg.n + 1) : M ? 'Einführungskampagne' : G.team ? 'Teamspiel' : ['Leicht', 'Mittel', 'Schwer', 'Duell'][G.diff]}, ${MAP.name}.`, home: G.team ? ['Tag', 'Nacht'] : HOME, units: UNITS, me: ME, team: G.team });
}
$('rNext').onclick = () => { if (G.sg) { if (rep) rep.run = false; $('report').hidden = true; return openSaga(tale()); } const [t, x] = verdict(); $('report').hidden = true; if (rep) rep.run = false; $('menu').hidden = false; $('mCont').hidden = true; $('mRep').hidden = false; $('mIntro').hidden = true; if (G.duel) tab = 'duel'; txt($('mTitle'), t); txt($('mText'), x); shelf(); };
$('mRep').onclick = () => { $('menu').hidden = true; $('report').hidden = false; };
$('mIntro').onclick = () => { $('menu').hidden = true; gate(); startIntro(); };

/* ---------- Vorspann und Schlussszene ---------- */
let cine = null, score = null;       // cine: laufende Szene, score: ihre Musik
const ease = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); }, mix = (a, b, q) => a + (b - a) * q;
const zoomOf = f => clamp(Math.min(vw / 700, vh / 720), .55, 1.1) * f, wideZ = () => Math.max(vw / W, vh / H);
function caption(t, big) { const e = $(big ? 'cTit' : 'cap'); if (e.textContent === t) return; e.textContent = t; e.classList.remove('in'); void e.offsetWidth; if (t) e.classList.add('in'); }
function clearCine() { if (score) score.stop(); score = null; cine = null; stage = null; fx = []; $('cine').hidden = true; $('report').hidden = true; $('talk').hidden = true; $('saga').hidden = true; tk = null; if (rep) rep.run = false; }
function sceneOn() { $('hud').hidden = true; $('menu').hidden = true; $('chat').hidden = true; $('cine').hidden = false; $('cine').classList.remove('gate'); $('iStart').hidden = true; $('cSkip').hidden = false; caption(''); caption('', 1); }

function startFin(w) {
  const b = G.ents.filter(e => e.k === 'base' && e.s === 1 - w).sort((a, b) => a.hp - b.hp)[0], fell = !!b && b.hp <= 0, o = baseOf(w) || baseOf(w + 2) || { x: W / 2, y: H / 2 }, sun = sunAt(G.t); paused = true; build = null; tele = 0; box = null; picked = 0; follow = false; drag0();
  stage = { sun, wave: null }; let at = fell ? b : o, to = fell ? o : b || o; if (G.sg && !fell) at = to = (w === ME && (G.sg.pts.find(p => p.k === 'shard' || p.k === 'well') || G.ents.find(e => e.bk))) || heroOf(ME) || o;
  cine = { k: 'fin', t: 0, w, fell, sun, x: at.x, y: at.y, to: { x: to.x, y: to.y }, cam: { ...cam }, boom: false };
  if (fell) shatter(cine, SPR[art(b)]);
  sceneOn(); if (ac && vol === 0) { score = finaleMusic(ac, w, fell); score.out.gain.value *= loud; }
}
function drag0() { ghost = null; }
function shatter(c, p) {             // Risse, Trümmerstücke und Ruine aus dem Bild des Basislagers
  const N = 7, tw = p.c.width / N, th = p.c.height / N, cv0 = () => { const q = document.createElement('canvas'); q.width = p.c.width; q.height = p.c.height; return q; }; c.p = p; c.bits = [];
  c.crack = cv0(); { const x = c.crack.getContext('2d'); x.scale(Q, Q); x.lineCap = 'round'; for (let i = 0; i < 11; i++) { let a = i / 11 * 6.283 + Math.random() * .4, X = p.w / 2, Y = p.h - 85; const l = [X, Y]; for (let k = 0; k < 9; k++) { a += (Math.random() - .5) * 1.3; X += Math.cos(a) * 20; Y += Math.sin(a) * 20; l.push(X, Y); } line(x, PAL[c.w].main, 6, ...l); line(x, '#fff', 2.4, ...l); } x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(p.c, 0, 0); }
  c.ruin = cv0(); { const x = c.ruin.getContext('2d'); x.drawImage(p.c, 0, 0); x.scale(Q, Q); x.globalCompositeOperation = 'destination-out'; const l = [0, 0, p.w, 0]; for (let X = p.w; X >= 0; X -= 13) l.push(X, p.h - 48 - Math.random() * 34 - 26 * Math.abs(Math.sin(X * .045))); poly(x, '#000', ...l); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(34,14,44,.42)'; x.fillRect(0, 0, p.w, p.h);
    x.globalCompositeOperation = 'source-over'; for (let i = 0; i < 26; i++) { const X = p.w / 2 + (Math.random() - .5) * 200, Y = p.h - 8 - Math.random() * 40, r = 5 + Math.random() * 11; poly(x, c.w ? '#a5744c' : '#372a63', X - r, Y, X - r * .5, Y - r, X + r * .6, Y - r * .8, X + r, Y); poly(x, c.w ? '#d9a972' : '#55458c', X - r, Y, X - r * .5, Y - r, X + r * .1, Y - r * .9, X - r * .1, Y); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const q = document.createElement('canvas'); q.width = tw + 16; q.height = th + 16; const x = q.getContext('2d'), r = () => Math.random() * tw * .3; poly(x, '#000', r(), r(), tw / 2, 0, tw + 12 - r(), r(), tw + 12, th / 2, tw + 12 - r(), th + 12 - r(), tw / 2, th + 12, r(), th + 12 - r(), 0, th / 2); x.globalCompositeOperation = 'source-in'; x.drawImage(p.c, -i * tw + 6, -j * th + 6);
    const X = (i + .5) * p.w / N - p.w / 2, Y = (j + .5) * p.h / N - p.h + 10, up = 1 - (j + .5) / N; c.bits.push({ q, X, Y, w: q.width / Q, h: q.height / Q, vx: X * (1.2 + Math.random() * 1.6) + (Math.random() - .5) * 90, vy: -120 - Math.random() * 330 * (.4 + up), g: 20 + Math.random() * 46, r: (Math.random() - .5) * 9, d: up * .28 * Math.random() });
  }
}
function collapse(c) {
  const t = c.t - FALL, p = c.p;
  if (t < 0) {
    const k = ease(c.t / FALL), s = calm ? 0 : k * k * 5; const x = c.x + Math.sin(c.t * 61) * s, y = c.y + Math.sin(c.t * 47) * s * .4; cx.drawImage(p.c, x - p.w / 2, y - p.h + 10, p.w, p.h); cx.globalAlpha = Math.min(1, k * 1.4); cx.drawImage(c.crack, x - p.w / 2, y - p.h + 10, p.w, p.h); cx.globalAlpha = 1; return;
  }
  cx.drawImage(c.ruin, c.x - p.w / 2, c.y - p.h + 10, p.w, p.h);
  for (const b of c.bits) {          // Flugbahn bis zum Boden, danach liegen bleiben und verblassen
    const u = Math.max(0, t - b.d), G0 = 620, land = (-b.vy + Math.sqrt(b.vy * b.vy + 2 * G0 * (b.g - b.Y))) / G0, q = Math.min(u, land), a = 1 - clamp((u - land - .8) / 1.2, 0, 1); if (a <= 0) continue;
    cx.save(); cx.globalAlpha = a; cx.translate(c.x + b.X + b.vx * q, c.y + b.Y + b.vy * q + G0 / 2 * q * q); cx.rotate(b.r * q); cx.drawImage(b.q, -b.w / 2, -b.h / 2, b.w, b.h); cx.restore();
  }
  if (t < 3.5) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, d = 60 + 190 * (1 - Math.exp(-t * 1.6)), S = 150 + t * 70; cx.globalAlpha = .5 * Math.min(1, t * 5) * (1 - t / 3.5); cx.drawImage(SPR.mist.c, c.x + Math.cos(a) * d - S / 2, c.y - 20 + Math.sin(a) * d * .45 - S * .22 - t * 14, S, S * .44); }
  cx.globalAlpha = 1;
}
function vanish(e) {                 // Einheiten lösen sich nach oben auf, Gebäude versinken
  const f = e.fade;
  if (isS(e)) { cx.save(); cx.beginPath(); cx.rect(e.x - 160, e.y - 300, 320, 314); cx.clip(); cx.globalAlpha = 1 - f * f; put(cx, art(e), e.x + (calm ? 0 : Math.sin(f * 60) * 3), e.y + f * (e.k === 'tower' ? 90 : 130)); cx.restore(); }
  else { cx.globalAlpha = (1 - f) * .9; put(cx, art(e), e.x + Math.sin(f * 7 + e.id) * 8 * f, e.y - f * 46, e.f, 1.12 * (1 - f * .35), 1 + f * 1.5); cx.globalAlpha = 1; }
}
function dissolve(dt, w, r, x, y, houses) {
  for (const e of G.ents) if (e.s === 1 - w && live(e)) {
    if (!e.fade) { if ((isS(e) && !houses) || Math.hypot(e.x - x, e.y - y) > r) continue; e.fade = .001; }
    if (seen(e) && fx.length < 230 && Math.random() < .55) fx.push({ t: 'dot', x: e.x + (Math.random() - .5) * 40, y: e.y - Math.random() * 50, vx: (Math.random() - .5) * 60, vy: -110 - Math.random() * 60, s: w, l: 1, a: 1, r: 2 + Math.random() * 4 });
    if ((e.fade += dt / (isS(e) ? 1.6 : 1.3)) >= 1) { e.hp = 0; e.fade = 0; }
  }
}
function cineStep(dt) {
  const c = cine; if (!c || c.gate) return; const was = c.t;
  if (c.man !== undefined) { c.t = c.man; } else if (score && c.t0 !== undefined && ac.state === 'running') { const off = ac.currentTime - c.t0 - c.t - dt; c.t = Math.max(c.t, c.t + dt + (Math.abs(off) > .25 ? off : off * .06)); } else c.t += dt;   // die Uhr des Tons läuft in Stufen, deshalb nur sanft angleichen
  dt = clamp(c.t - was, 0, .1);
  if (c.k === 'intro') return introStep(c, dt);
  const T = c.fell ? FALL : .6, z0 = zoomOf(.95), z1 = wideZ(), w = c.w;
  if (c.t < T + .9) { const q = ease(c.t / 1.1); cam.x = mix(c.cam.x, c.x, q); cam.y = mix(c.cam.y, c.y - 80, q); cam.z = mix(c.cam.z, z0, q); if (c.t < T && c.fell && !calm) cam.x += Math.sin(c.t * 53) * c.t * .8; }
  else { const q = (c.t - T - .9) / 5.4; cam.z = mix(z0, z1, ease(q * 2)); cam.x = mix(c.x, c.to.x, ease(q)); cam.y = mix(c.y - 80, H / 2, ease(q * 1.6)); }
  if (c.fell && c.t < T && Math.random() < c.t / T * .5) burst(c.x + (Math.random() - .5) * 150, c.y - Math.random() * 160, w, 3, 120);
  if (c.t >= T && !c.boom) { c.boom = true; if (c.fell) { burst(c.x, c.y - 90, w, 90, 460); snd('boom', 120, 28, 1.6, 'sawtooth', .16); } for (const r of [260, 520]) fx.push({ t: 'ring', x: c.x, y: c.y - 30, s: w, l: 1.1, a: 1.1, r }); }
  if (c.t > T + .3) {
    const q = clamp((c.t - T - .3) / 5, 0, 1), r = 60 + 3600 * q ** 1.7; stage.wave = { x: c.x, y: c.y, r, s: w }; stage.sun = mix(c.sun, w ? -1 : 1, ease((q - .7) / .3)); dissolve(dt, w, r, c.x, c.y, c.fell);
  }
  if (c.t > T + 3) { const [t] = verdict(), M = MISSIONS[G.mi], cap = G.sg && M.cap; const lost = w !== ME, T = tale(); caption(G.sg ? (lost ? 'Noch nicht' : cap ? cap[0] : T.shards ? T.shards[M.shard || 0] : ['Geschafft!', 'Der erste Splitter', 'Der zweite Splitter', 'Der dritte Splitter', 'Der vierte Splitter', 'Der fünfte Splitter'][M.shard || 0]) : c.fell ? (w ? 'Die Nacht hat gesiegt' : 'Der Tag hat gesiegt') : t, 1); caption(G.sg ? (lost ? G.why || HOME[ME] + ' ist gefallen.' : cap ? cap[1] : ME ? 'Für einen Augenblick wird der Mond ein wenig runder.' : 'Für einen Augenblick kehrt der Tag zurück.') : c.fell ? `${G.team ? 'Beide Basislager sind' : HOME[1 - w] + ' ist'} gefallen. ${w ? 'Alles versinkt in Dunkelheit.' : 'Das Licht kehrt in jeden Winkel des Landes zurück.'}` : 'Das Ziel ist erreicht. ' + (w ? 'Die Schatten rücken vor.' : 'Das Licht breitet sich aus.')); }
  if (c.t > T + 8.6) finDone();
}
function finDone() {                 // Endzustand herstellen, auch nach dem Überspringen
  const c = cine; if (!c || c.done) return; c.done = true; c.t = Math.max(c.t, FALL + 8.6); const w = c.w; stage.sun = w ? -1 : 1; stage.wave = { x: c.x, y: c.y, r: 5000, s: w }; for (const e of G.ents) if (e.s === 1 - w && live(e) && (c.fell || !isS(e))) { e.hp = 0; e.fade = 0; }
  lifeInit(); fx = []; cam.x = c.to.x; cam.y = H / 2; cam.z = wideZ(); if (G.sg && w === ME) talk(MISSIONS[G.mi].after, results); else results();
}

/* Licht der Szene in der groben Dunkelschicht: Innerhalb der Welle gilt schon die neue Zeit */
function stageLight(w, dark) {
  if (stage.split) { const g = lx.createLinearGradient(W / 2 - 170, 0, W / 2 + 170, 0); g.addColorStop(0, 'rgba(24,6,80,0)'); g.addColorStop(1, 'rgba(24,6,80,.66)'); lx.fillStyle = g; lx.fillRect(0, -200, W, H + 400); return; }
  if (!w || w.r < 1) return; const soft = Math.min(w.r * .5, 170), g = (c, a) => { const g = lx.createRadialGradient(w.x, w.y, Math.max(0, w.r - soft), w.x, w.y, w.r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); lx.fillStyle = g; lx.beginPath(); lx.arc(w.x, w.y, w.r, 0, 7); lx.fill(); };
  lx.globalCompositeOperation = 'destination-out'; g('0,0,0', 1); lx.globalCompositeOperation = 'source-over'; if (w.s) g('22,6,78', .62); else g('255,190,70', .1);
}
function disc(px, py, R, a, night) { // Sonne, schwarzer Mond (1) oder Mond mit fehlenden Scherben (2) am Himmel, Angaben in Bildschirmpunkten
  if (a <= 0) return; const p = world(px, py), r = R / cam.z, spin = calm ? 0 : clock * .06, L = Math.hypot(vw, vh) / cam.z;
  cx.save(); cx.translate(p.x, p.y); cx.globalCompositeOperation = night ? 'source-over' : 'lighter';
  for (let i = 0; i < 16; i++) { const q = i / 16 * 6.283 + spin * (i % 2 ? 1 : -.7), w = .05 + (i % 3) * .025; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(q - w) * L, Math.sin(q - w) * L); cx.lineTo(Math.cos(q + w) * L, Math.sin(q + w) * L); cx.fillStyle = night ? `rgba(16,4,46,${.13 * a})` : `rgba(255,214,110,${.10 * a})`; cx.fill(); }
  cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = a; cx.drawImage(SPR['glow' + (night ? 1 : 0)].c, -r * 4, -r * 4, r * 8, r * 8); cx.globalCompositeOperation = 'source-over';
  if (night === 2) scarMoon(cx, 0, 0, r, MISSIONS[G.mi].shard || 0, '#1b0d3c'); else if (night) { oval(cx, '#b9a2ff', 0, 0, r * 1.05); oval(cx, '#0e0420', r * .05, -r * .02, r); } else { cx.rotate(spin * 2); sunDisc(cx, '#ffb52e', 0, 0, r, 16); cx.rotate(-spin * 2); oval(cx, '#ffe27a', 0, 0, r * .76); oval(cx, '#fff6d6', -r * .08, -r * .08, r * .56); }
  cx.restore();
}
function front(w) {                  // sichtbarer Rand der Welle
  if (!w || w.r < 20 || w.r > 3900) return; const hoop = (r, c, l) => { cx.beginPath(); cx.arc(w.x, w.y, r, 0, 7); cx.strokeStyle = c; cx.lineWidth = l; cx.stroke(); };
  if (w.s) { if (w.r < 90) return; cx.fillStyle = 'rgba(18,5,48,.6)'; const n = Math.min(240, w.r / 7 | 0); for (let i = 0; i < n; i++) { const a = i / n * 6.283, L = 10 + 130 * Math.abs(Math.sin(i * 2.4 + clock * 1.6) * Math.sin(i * 5.1)), b = a + 70 / w.r * Math.sin(clock * 2 + i * 1.7), c = Math.cos(a), s = Math.sin(a), q = 24; if (!seen({ x: clamp(cam.x, w.x + c * w.r - 90, w.x + c * w.r + 90), y: clamp(cam.y, w.y + s * w.r - 90, w.y + s * w.r + 90) })) continue; cx.beginPath(); cx.moveTo(w.x + c * (w.r - 60) - s * q, w.y + s * (w.r - 60) + c * q); cx.quadraticCurveTo(w.x + c * w.r - s * q * .4, w.y + s * w.r + c * q * .4, w.x + Math.cos(b) * (w.r + L), w.y + Math.sin(b) * (w.r + L)); cx.quadraticCurveTo(w.x + c * w.r + s * q, w.y + s * w.r - c * q, w.x + c * (w.r - 60) + s * q, w.y + s * (w.r - 60) - c * q); cx.fill(); } hoop(w.r - 30, 'rgba(150,110,255,.35)', 10); }
  else { cx.globalCompositeOperation = 'lighter'; for (const [l, a] of [[150, .10], [70, .18], [22, .4], [6, .9]]) hoop(Math.max(1, w.r - 20), `rgba(255,214,120,${a})`, l); cx.globalCompositeOperation = 'source-over'; }
}
function cineOver() {
  const c = cine; if (!c) return; const veil = (col, a) => { if (a > .01) { const p = world(0, 0); cx.fillStyle = `rgba(${col},${a})`; cx.fillRect(p.x, p.y, vw / cam.z, vh / cam.z); } };
  if (stage.wave) front(stage.wave);
  if (c.k === 'fin') {
    const T = c.fell ? FALL : .6, t = c.t - T, w = c.w;
    if (c.fell && t < 1.2) { const k = t < 0 ? (c.t / T) ** 2 : 1 - t / 1.2, r = 120 + 420 * k; cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = k; cx.drawImage(SPR['glow' + w].c, c.x - r, c.y - 90 - r, r * 2, r * 2); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
    if (t > .2) { const q = ease((t - .9) / 2.4), sx = (c.x - cam.x) * cam.z + vw / 2, sy = (c.y - 170 - cam.y) * cam.z + vh / 2; disc(mix(sx, vw / 2, q), mix(sy, vh * .19, q), Math.min(vw, vh) * mix(.04, .1, ease(t / 3)), ease((t - .2) / 1.2), G.sg && G.sg.c && w ? 2 : w); }
    if (c.fell && t > 0 && t < .8) veil(w ? '40,14,90' : '255,250,230', (calm ? .3 : .8) * (1 - t / .8)); return;
  }
  if (c.gate) { veil('12,3,20', .28); return; }
  const n = c.n, l = c.t - n * SCENE, e = SCENE - l;
  if (n === 1) disc(vw * .5, mix(vh * .75, vh * .2, ease(l / 4.5)), Math.min(vw, vh) * .1, ease(l / 1.5) * ease(e / 1.4), 0);
  if (n === 4) disc(vw * .5, vh * .2, Math.min(vw, vh) * .09, ease(l / 1.5), 1);
  if (n === 6) { disc(vw * .2, vh * .17, Math.min(vw, vh) * .07, ease(l), 0); disc(vw * .8, vh * .17, Math.min(vw, vh) * .065, ease(l), 1); }
  veil('12,3,20', n === 0 ? 1 - ease(l / 2.5) : n > 2 ? 1 - ease(l / .9) : 0); if (n > 1) veil('12,3,20', 1 - ease(e / (n === 6 ? 1.1 : .8)));
}

/* Vorspann: sieben Szenen zu je zwei Takten */
const SCENE = BAR * 2, TALE = ['Am Anfang war nur Dunkelheit. Das Land schlief, kahl und stumm.', 'Dann ging zum ersten Mal die Sonne auf, und alles erwachte zum Leben.', 'Seit Jahrtausenden ringen Tag und Nacht um diese Welt. Keiner konnte den anderen je ganz vertreiben.', 'Der Tag erbaute Heliodor, die goldene Stadt, in der das Licht niemals erlischt.', 'Die Nacht antwortete mit Nyxgard, der Festung unter dem schwarzen Mond.', 'Nun führen zwei Helden ihre Heere in die letzte Schlacht. Nur einer wird bestehen.', 'Wem wird die Welt gehören?'];
function gate() {                    // Startbild. Ton erlaubt der Browser erst nach dem ersten Tippen
  clearCine(); newGame(1, 0); side(); painted = painted === 0 ? 0 : -1; const cast = G.ents.filter(e => e.s < 2), all = []; let nid = 9000;
  for (const s of [0, 1]) { const b = baseOf(s), d = s ? -1 : 1; ['blade', 'blade', 'archer', 'blade', 'rider', 'archer', 'blade', 'breaker', 'archer', 'blade', 'rider', 'archer', 'blade', 'blade'].forEach((k, i) => { const e = add(k, s, b.x + d * (190 + (i / 5 | 0) * 52), 790 + (i % 5) * 54); e.id = nid++; all.push(e); }); const h = heroOf(s); h.x = b.x + d * 380; h.y = 900; all.push(h); }
  cine = { k: 'intro', gate: true, t: 0, n: -1, base: cast.filter(e => e.k === 'base'), army: all }; duelists(); show(); lifeInit(); paused = true;
  cam.x = W / 2; cam.y = H / 2 + 60; cam.z = zoomOf(.8); $('hud').hidden = true; $('menu').hidden = true; $('cine').hidden = false; $('cine').classList.add('gate'); $('iStart').hidden = false; $('cSkip').hidden = true; caption('Tag gegen Nacht', 1); caption('Ein Kampf, so alt wie die Welt');
}
function line_up(x, y, gap, wide) { for (const s of [0, 1]) { const d = s ? 1 : -1; cine.army.filter(e => e.s === s).forEach((e, i, a) => { const hero = e.k === 'hero', r = hero ? 0 : 1 + (i / wide | 0); [e.x, e.y] = freeSpot(x + d * (gap + r * 46), y + (hero ? 0 : (i % wide - (wide - 1) / 2) * 50)); e.f = -d; e.o = null; e.tg = 0; e.hp = e.mx; }); } }
function duelists() { stage = { sun: 0, split: true }; G.ents = [...cine.army]; G.links = []; auras = []; line_up(W / 2, H / 2 + 120, 62, 5); index(); }
function startIntro() {
  if (!cine) gate(); try { ac = ac || new AudioContext(); ac.resume(); } catch {}
  sceneOn(); cine.gate = false; cine.t = 0; cine.n = -1; if (ac && vol === 0) { score = introMusic(ac, ac.currentTime + .12); score.out.gain.value *= loud; cine.t0 = ac.currentTime + .12; }
}
function leaveIntro() { clearCine(); newGame(1, 0); side(); show(); lifeInit(); cam.x = 450; cam.y = 900; cam.z = zoomOf(1); menu(); }
function introStep(c, dt) {
  const n = Math.min(6, c.t / SCENE | 0), l = c.t - n * SCENE, p = clamp(l / SCENE, 0, 1), go = (x, y, z, X, Y, Z) => { const q = calm ? .5 : ease(p) * .5 + p * .5; cam.x = mix(x, X, q); cam.y = mix(y, Y, q); cam.z = zoomOf(mix(z, Z, q)); };
  if (n !== c.n) {
    c.n = n; caption(TALE[n]); if (n === 6) caption('Tag gegen Nacht', 1);
    if (n < 3) { G.ents = []; G.links = []; auras = []; if (n === 0) { stage = { sun: -1, grow: 0 }; lifeInit(); } }
    if (n === 3 || n === 4) { G.ents = [...c.base, ...c.army]; for (const s of [0, 1]) { const b = c.base.find(e => e.s === s), d = s ? -1 : 1; b.store = 200; b.on = true; c.army.filter(e => e.s === s).forEach((e, i) => { const h = e.k === 'hero'; e.x = b.x + (h ? 0 : ((i % 7) - 3) * 48); e.y = b.y + (h ? 118 : 170 + (i / 7 | 0) * 48); e.f = d; }); } stage = { sun: n === 3 ? 1 : -1 }; index(); network(0); lifeInit(); }
    if (n === 5) { stage = { sun: 0 }; G.ents = [...c.base, ...c.army]; line_up(W / 2, H / 2 + 120, 150, 5); for (const e of c.army) e.o = { t: 'move', x: W / 2 + (e.s ? -60 : 60), y: e.y }; index(); lifeInit(); }
    if (n === 6) { duelists(); lifeInit(); }
  }
  if (n === 0) go(1900, 620, .8, 1500, 900, .62);
  if (n === 1) { go(1350, 900, .62, 1500, 900, .55); stage.sun = mix(-1, 1, ease(l / 5)); stage.grow = ease((l - .6) / 5); }
  if (n === 2) { go(1500, 900, .55, 1500, 900, .72); if (!calm) { stage.sun = Math.cos(p * 6.283); stage.grow = .5 + .5 * Math.cos(clamp(p - .05, 0, .95) * 6.614); } }   // eine Nacht kommt und geht
  if (n === 3) go(330, 1010, 1.05, 330, 850, .8);
  if (n === 4) go(W - 330, 1010, 1.05, W - 330, 850, .8);
  if (n === 5) { go(W / 2, H / 2 + 100, .85, W / 2, H / 2 + 100, 1.15); if (dt > 0) { stage.sun = 0; for (let q = dt; q > 0; q -= 1 / 30) { G.mi = -1; step(Math.min(q, 1 / 30)); } G.links = []; auras = []; stage.sun = 0; } }
  if (n === 6) go(W / 2, H / 2 + 60, .75, W / 2, H / 2 + 60, .95);
  if (c.t > SCENE * 7) leaveIntro();
}
$('iPlay').onclick = startIntro; $('iSkip').onclick = () => { const c = invited(); leaveIntro(); if (c) enterGame(c); };
$('cSkip').onclick = () => { if (!cine) return; cine.k === 'intro' ? leaveIntro() : finDone(); };

/* ---------- Kampagne: Weltkarte, Gespräche, Fortschritt ---------- */
const FACES = { aurel: 'Aurel', tilo: 'Tilo', corvin: 'Meister Corvin', vael: 'Hauptmann Vael', nyra: 'Nyra', morva: 'Morva', ilan: 'Ilan', kind: 'Ein Kind', traeger: 'Laternenträger' };
let tk = null, sg = 0;
const trips = TALES.map(T => { try { const t = JSON.parse(localStorage.getItem(KEY + T.key)); if (t && Array.isArray(t.heroes)) return t; } catch {} return { done: 0, heroes: [null] }; });   // Fortschritt je Kampagne. picks: Entscheidungen in Gesprächen
let T0 = TALES[0], trip = trips[0];  // die gerade geöffnete Kampagne
function pickTale(T) { T0 = T; trip = trips[TALES.indexOf(T)]; }
function keepTrip() { try { localStorage.setItem(KEY + T0.key, JSON.stringify(trip)); } catch {} }
function speak(w, t) { const c = $('chat'); c.hidden = false; portrait(c.firstChild.getContext('2d'), w, 120); txt(c.lastChild.firstChild, FACES[w]); txt(c.lastChild.lastChild, t); clearTimeout(speak.h); speak.h = setTimeout(() => { c.hidden = true; }, 6500); snd('chat', 620, 780, .12, 'sine', .04); }
function talk(lines, then) {         // Gespräch über dem Spielfeld, Tippen führt weiter
  tk = { lines, i: -1, then, to: null }; for (const i of ['hud', 'menu', 'cine', 'saga', 'report', 'chat']) $(i).hidden = true; $('talk').hidden = false; paused = true; follow = false; talkOn();
}
function talkOn() {
  if (tk.ask) return; const l = tk.lines[++tk.i]; if (!l) return talkEnd(); const [w, t, c] = l.ask ? [l.who, l.text] : l; $('tPick').hidden = !l.ask; $('tBtns').hidden = !!l.ask; if (l.ask) askOn(l); if (c) { tk.to = { x: c[0], y: c[1], z: zoomOf(c[2]) }; if (!tk.i || calm) Object.assign(cam, tk.to); }
  $('tBox').classList.toggle('solo', !w); if (w) { portrait($('tFace').getContext('2d'), w, 240); txt($('tWho'), FACES[w]); } txt($('tText'), t); $('tSkip').style.visibility = tk.i < tk.lines.length - 1 ? '' : 'hidden'; snd('chat', w === 'vael' ? 240 : w === 'corvin' ? 330 : 560, w === 'vael' ? 200 : 660, .12, 'sine', .04);
}
function askOn(l) {                  // Entscheidung: Die Antwortzeilen der Wahl folgen im Gespräch
  tk.ask = l; $('tPick').replaceChildren(...l.opts.map(([n, v, more]) => { const b = document.createElement('button'); b.textContent = n; b.onclick = e => {
    e.stopPropagation(); if (!tk || tk.ask !== l) return; (trip.picks ??= {})[l.ask] = v; keepTrip(); tk.lines = [...tk.lines.slice(0, tk.i + 1), ...more, ...tk.lines.slice(tk.i + 1)]; tk.ask = null; if (l.note) toast(l.note); talkOn(); }; return b; }));
}
function talkSkip() {                // überspringt bis zur nächsten Entscheidung, nie darüber hinweg
  const n = tk.lines.findIndex((l, i) => i > tk.i && l.ask); if (n < 0) return talkEnd(); tk.i = n - 1; talkOn();
}
function talkEnd() { const f = tk.then; tk = null; $('talk').hidden = true; f(); }
function talkCam(dt) { const t = tk.to; if (!t) return; const q = 1 - Math.exp(-dt * 1.7); cam.x += (t.x - cam.x) * q; cam.y += (t.y - cam.y) * q; cam.z += (t.z - cam.z) * q; }
$('tNext').onclick = e => { e.stopPropagation(); if (tk) talkOn(); }; $('tSkip').onclick = e => { e.stopPropagation(); if (tk && !tk.ask) talkSkip(); }; $('talk').onclick = () => { if (tk) talkOn(); };

const ROAD = [[110, 640], [270, 560], [470, 640], [620, 545], [440, 455], [180, 420], [130, 270], [350, 290], [590, 300], [440, 130]];
function openSaga(T) { NET.leave(); pickTale(T);
  clearCine(); for (const i of ['hud', 'menu']) $(i).hidden = true; paused = true; $('saga').hidden = false; $('saga').scrollTop = 0; sg = Math.min(trip.done, T.n - 1); txt($('sTit'), T.t); txt($('sSub'), T.sub); T.first === NYRA0 ? nyraAtlas($('sPic').getContext('2d'), trip.done) : atlas(); sagaCard();
}
function sagaCard() {
  const n = T0.n, C0 = T0.first, M = MISSIONS[C0 + sg], h = trip.heroes[sg];
  $('sDots').innerHTML = (M.c ? NROAD : ROAD).map((p, i) => { const open = i < n && i <= trip.done; return `<button data-c="${i}" style="left:${p[0] / 7.2}%;top:${p[1] / 7.5}%" class="${i < trip.done ? 'won' : ''}${i === sg ? ' act' : ''}" ${open ? '' : 'disabled'} aria-label="Kapitel ${i + 1}: ${i < n ? MISSIONS[C0 + i].name : 'folgt noch'}">${i + 1}</button>`; }).join('');
  $('sDots').querySelectorAll('button').forEach(b => b.onclick = () => { sg = +b.dataset.c; sagaCard(); });
  txt($('sName'), `${sg + 1}. ${M.name}`); txt($('sStory'), M.story); txt($('sTask'), 'Ziel: ' + M.task);
  txt($('sHero'), trip.done >= n ? T0.all : `${T0.hero} ist auf Stufe ${h ? h.lv : 1}. ${M.day >= 200 ? 'Hier geht die Sonne niemals unter.' : M.day ? `Der Tag dauert hier etwa ${M.day + 10} Sekunden.` : 'Hier wird es niemals Tag.'}`); txt($('sGo'), sg < trip.done ? 'Noch einmal spielen' : 'Kapitel beginnen');
}
function atlas() {                   // Weltkarte: Wo ein Kapitel geschafft ist, kehrt das Licht zurück
  const x = $('sPic').getContext('2d'), r = rng(77), n = trip.done; x.setTransform(2, 0, 0, 2, 0, 0); x.lineCap = x.lineJoin = 'round'; let g = x.createLinearGradient(0, 0, 0, 750); g.addColorStop(0, '#2b1650'); g.addColorStop(1, '#1b0d36'); x.fillStyle = g; x.fillRect(0, 0, 720, 750);
  const coast = (k, f) => { x.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.283, w = 1 + .05 * Math.sin(a * 5 + 1) + .035 * Math.sin(a * 11) + .02 * Math.sin(a * 23); x.lineTo(360 + Math.cos(a) * (322 * w + k), 385 + Math.sin(a) * (330 * w + k)); } x.closePath(); x.fillStyle = f; x.fill(); };
  coast(20, 'rgba(120,96,180,.22)'); coast(9, 'rgba(120,96,180,.3)'); coast(0, '#5d4d70'); x.save(); x.clip(); for (let i = 0; i < 90; i++) oval(x, i % 2 ? 'rgba(110,92,128,.4)' : 'rgba(64,50,86,.4)', r() * 720, r() * 750, 20 + r() * 50, 10 + r() * 22);
  const L = document.createElement('canvas'); L.width = 720; L.height = 750; const y = L.getContext('2d'); const gg = y.createLinearGradient(0, 700, 500, 0); ['#c7cf70', '#8fbf72', '#78b49a'].forEach((c, i) => gg.addColorStop(i / 2, c)); y.fillStyle = gg; y.fillRect(0, 0, 720, 750); for (let i = 0; i < 120; i++) oval(y, i % 2 ? 'rgba(230,226,130,.35)' : 'rgba(80,150,100,.3)', r() * 720, r() * 750, 16 + r() * 40, 8 + r() * 18);
  y.globalCompositeOperation = 'destination-in'; const m = document.createElement('canvas'); m.width = 720; m.height = 750; const z = m.getContext('2d'); for (let i = 0; i < n; i++) { const [a, b] = ROAD[i], q = z.createRadialGradient(a, b, 0, a, b, 165); q.addColorStop(0, '#000'); q.addColorStop(.65, 'rgba(0,0,0,.9)'); q.addColorStop(1, 'rgba(0,0,0,0)'); z.fillStyle = q; z.fillRect(0, 0, 720, 750); } y.drawImage(m, 0, 0); x.drawImage(L, 0, 0); x.restore();
  const way = smooth(ROAD); x.setLineDash([3, 11]); for (const [w, c] of [[8, 'rgba(24,10,40,.55)'], [4.5, '#f4dfae']]) line(x, c, w, ...way.flat()); x.setLineDash([]);
  const im = (k, a, b, s) => put(x, k, a, b, 1, s), lit = i => i < n;
  im('base0', 92, 610, .42); for (const [a, b] of [[235, 520], [300, 512], [318, 545]]) im('shard', a, b, .8); im(lit(1) ? 'pt_heart1' : 'pt_heart0', 268, 528, .6); im('pt_hut' + +lit(2), 440, 606, .6); im('pt_hut' + +lit(2), 512, 612, .5); im(lit(2) ? 'lush1' : 'bare1', 550, 670, .8);
  for (const [a, b, s] of [[585, 510, .7], [655, 520, .8], [668, 575, .6]]) im(lit(3) ? 'peak0' : 'peak1', a, b, s); im('beacon' + +lit(4), 440, 424, .55); im('tower0', 380, 480, .6); im('tower0', 500, 500, .6);
  oval(x, '#8fb4d8', 180, 372, 58, 20); oval(x, '#cfe6f5', 174, 368, 42, 12); for (const [a, b] of [[80, 240], [105, 222], [165, 228], [190, 250], [82, 300]]) im('bare' + (a % 3), a, b, .9); im('base1', 350, 258, .42); im('base0_2', 590, 268, .42); disc2(x, 440, 78, lit(9)); for (let i = 0; i < 5; i++) { const a = 262 + i * 49; x.globalAlpha = i < [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5][Math.min(n, 10)] ? 1 : .22; put(x, 'pt_sun', a, 728, 1, .42); } x.globalAlpha = 1;
}
function disc2(x, a, b, on) { x.globalAlpha = on ? 1 : .5; sunDisc(x, '#ffb52e', a, b, 26, 14); oval(x, '#fff3c4', a, b, 17); x.globalAlpha = 1; }
$('mSaga').onclick = () => openSaga(TALES[0]); $('mNyra').onclick = () => openSaga(TALES[1]); $('sBack').onclick = () => { $('saga').hidden = true; leaveIntro(); };
$('sGo').onclick = () => {
  const C0 = T0.first, M = MISSIONS[C0 + sg]; try { ac = ac || new AudioContext(); ac.resume(); } catch {} clearCine(); newGame(M.diff, M.map, { mi: C0 + sg, hero: trip.heroes[sg] }); side(); show(); reset(); started = true; if (!baseOf(ME) && armyOf(ME).length) sel = 'all';
  talk(M.talk, () => { const h = heroOf(ME); cam.x = h.x; cam.y = h.y; cam.z = zoomOf(1); follow = true; play(); });
};
function sagaEnd(w) {
  const M = MISSIONS[G.mi], n = G.sg.n; paused = true; clearTimeout(speak.h); $('chat').hidden = true; pickTale(tale()); if (w !== ME) return startFin(w);
  const h = heroOf(ME), p = { lv: h.lv, xp: h.xp, pk: { ...h.pk }, pend: h.pend }, old = trip.heroes[n + 1]; if (!old || old.lv <= p.lv) trip.heroes[n + 1] = p; trip.done = Math.max(trip.done, n + 1); keepTrip();
  if (M.wave) startFin(ME); else { picked = 0; build = null; talk(M.after, results); }
}

$('mNew').onclick = () => {
  NET.leave(); clearCine(); const v = n => +document.querySelector(`[name=${n}]:checked`).value, M = MISSIONS[mis];
  if (tab === 'camp') newGame(M.diff, M.map, { me: M.me, mi: mis }); else newGame(v('diff'), v('map'), { me: v('side') });
  side(); show(); reset(); const h = heroOf(PL); cam.x = h.x; cam.y = h.y; play();
};
function controls(keys) {
  $('ctrl').hidden = false; $('cM').hidden = !keys; $('cT').hidden = keys; $('cMouse').classList.toggle('act', keys); $('cTouch').classList.toggle('act', !keys);
}
$('mCtrl').onclick = () => { controls(document.body.classList.contains('keys')); $('ctrl').scrollTop = 0; $('cBack').focus({ preventScroll: true }); };
$('cMouse').onclick = () => controls(true); $('cTouch').onclick = () => controls(false);
$('cBack').onclick = () => { $('ctrl').hidden = true; $('mCtrl').focus(); };
$('mCont').onclick = () => { NET.leave(); if (!started) clearCine(); if (!started) { load(saved()); reset(); } play(); };
let eco = false, slow = 0;            // schwache Geräte: gröberes Bild ohne lange Schatten
function size() {
  dpr = Math.min(devicePixelRatio || 1, eco ? 1.25 : 2); const first = vw === 1; vw = Math.max(1, innerWidth); vh = Math.max(1, innerHeight); cv.width = vw * dpr; cv.height = vh * dpr; lc.width = Math.ceil(vw / 4); lc.height = Math.ceil(vh / 4); bl.width = Math.ceil(vw * dpr / 2); bl.height = Math.ceil(vh * dpr / 2);
  if (first) cam.z = clamp(Math.min(vw / 700, vh / 720), .55, 1.05);
}
addEventListener('resize', size); document.addEventListener('visibilitychange', () => { if (document.hidden) music(); if (cine && ac) document.hidden ? ac.suspend() : ac.resume(); if (document.hidden && started && !paused && !duel()) menu(); });
let last = 0, acc = 0, hud = 0, sav = 0;
function drift(dt) { for (const f of fx) { f.l -= dt; if (f.vx) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.t === 'leaf' ? 12 : 120) * dt; } } fx = fx.filter(f => f.l > 0); }
function frame(now) {
  requestAnimationFrame(frame);
  const real = (now - last) / 1000 || 0, dt = Math.min(.1, real); last = now; if (!G) return;
  if (G.duel) duelTick(dt);
  clock += dt; if ((!paused || cine) && !eco) { slow = slow * .98 + dt * .02; if (slow > .036 && !document.hidden) { eco = true; size(); } }
  if (!paused) {
    acc += dt; while (acc >= 1 / 30) { step(1 / 30); if (G.over === null && !G.duel) ai(1 - ME, 1 / 30); else if (G.over === null && !G.guest) for (const p in G.bots) ai(+p, 1 / 30); acc -= 1 / 30; }
    lifeStep(dt);
    drift(dt);
    for (const p of pings) p.l -= dt; pings = pings.filter(p => p.l > 0);
    if ((hud -= dt) <= 0) { hud = .15; sync(); } if ((sav -= dt) <= 0) { sav = 6; store(); }
    const h = heroOf(PL); if (follow && h && !h.dead) { cam.x += (h.x - cam.x) * Math.min(1, dt * 5); cam.y += (h.y - 20 - cam.y) * Math.min(1, dt * 5); }
  }
  music(); musicNote();
  if (tk) talkCam(dt); if (cine) { cineStep(Math.min(1, real)); lifeStep(dt); drift(dt); }
  draw();
}

/* ---------- Gemeinsam spielen: Lobby im Menü und Hinweise während der Partie ---------- */
const duel = () => started && !!G && !!G.duel && G.over === null && !!NET.seat;
const SIDE = ['Tag', 'Nacht'], picked1 = n => +document.querySelector(`[name=${n}]:checked`).value, teamMap = i => !!MAPS[i] && !!MAPS[i].starts;
function modePage() {                // zu viert gibt es nur Karten mit vier Startplätzen
  const team = tab === 'duel' && picked1('mode') === 4, l = [...document.querySelectorAll('[name=map]')]; txt($('dModeT'), team ? 'Zwei Tagspieler gegen zwei Nachtspieler. Es geht auch mit weniger: Freie Plätze übernimmt der Computer.' : '');
  for (const i of l) { i.disabled = team && !teamMap(+i.value); i.parentNode.classList.toggle('off', i.disabled); } const c = l.find(i => i.checked); if (!c || c.disabled) { const f = l.find(i => !i.disabled); if (f) f.checked = true; }
}
document.querySelectorAll('[name=mode]').forEach(i => i.onchange = modePage);
let seatKey = '';
function seatsPage() {               // Warteraum zu viert
  const t = !!NET.set && !!NET.set.team && NET.phase === 'wait' && NET.mine >= 0; $('dTeam').hidden = !t; if (!t) return; const h = NET.seat === 'h', free = NET.plan.filter(s => s === 0).length;
  $('dLv').hidden = !h || !free; $('dGo').hidden = !h; txt($('dGo'), free ? `Starten, Computer übernimmt ${free === 1 ? 'einen Platz' : free + ' Plätze'}` : 'Partie starten'); document.querySelectorAll('[name=lv]').forEach(i => { i.checked = +i.value === NET.set.lv; });
  const key = JSON.stringify([NET.plan, NET.mine]); if (key === seatKey) return; seatKey = key;
  $('dSeats').replaceChildren(...[0, 1].flatMap(s => { const q = document.createElement('h3'); q.textContent = SIDE[s]; return [q, ...[s, s + 2].map(p => {
    const b = document.createElement('button'), n = document.createElement('b'), d = document.createElement('span'), e = NET.plan[p] === 0; b.style.setProperty('--c', TINT[p]); b.className = e ? 'free' : ''; b.disabled = !e; b.dataset.seat = p;
    n.textContent = p === NET.mine ? 'Du' : e ? 'Frei' : Array.isArray(NET.plan[p]) && NET.plan[p][1] || 'Mitspieler'; d.textContent = p === NET.mine ? 'dein Platz' : e ? 'hierher wechseln' : 'ist da'; b.append(n, d); b.onclick = () => NET.sit(p); return b; })]; }));
}
function duelPage() {
  if ($('duel').hidden) return modePage(); modePage(); seatsPage(); const s = NET.state, seat = NET.seat, ph = NET.phase, on = s === 'on' || s === 'off', team = !!NET.set && !!NET.set.team;
  txt($('dState'), s === 'off' && LEITUNG.stuck ? 'Der Spielserver ist gerade nicht erreichbar. Prüf deine Internetverbindung. Es wird weiter versucht …' : s === 'load' || (s === 'off' && ph === 'wait') ? 'Verbindung wird aufgebaut …' : s === 'none' ? 'Dieser Browser kann keine Verbindung zu anderen aufbauen. Gegen den Computer kannst du trotzdem spielen.' : s === 'off' ? 'Die Verbindung ist unterbrochen und wird neu aufgebaut …' : seat ? '' : 'Eröffne eine Partie und schick den Link herum. Ein Konto braucht keiner von euch.');
  $('dHome').hidden = !on || !!seat; $('dWait').hidden = !(seat && ph === 'wait'); $('dAfter').hidden = !(seat && ph === 'over');
  if (seat && ph === 'wait') txt($('dCode'), NET.code);
  if (seat === 'h' && ph === 'wait') { const k = MAPS[NET.set.map].name; txt($('dHint'), team ? `Zwei gegen zwei, Karte ${k}. Schick den Link an deine Mitspieler oder nenn ihnen den Code, und lass die Seite offen.` : `Du spielst ${NET.set.side ? 'die Nacht' : 'den Tag'}, Karte ${k}. Schick deinem Mitspieler den Link oder nenn ihm den Code. Komm danach hierher zurück und lass die Seite offen.`); }
  $('dShare').hidden = seat !== 'h';
  if (seat === 'g' && ph === 'wait') txt($('dHint'), NET.full && NET.waited < 6000 ? 'In dieser Partie ist kein Platz mehr frei.' : NET.waited > 6000 ? 'Unter diesem Code meldet sich niemand. Stimmt der Code, und ist die Seite dort noch offen?' : team && NET.mine >= 0 ? `Du bist dabei. Karte ${MAPS[NET.set.map].name}. ${NET.who(NET.set.h)} startet die Partie.` : 'Du trittst der Partie bei …');
  if (ph === 'over') { txt($('dMore'), team ? NET.wants ? 'Warte auf die anderen …' : (NET.theirs ? 'Jemand möchte eine Revanche. ' : '') + 'Bei der Revanche tauschen die Teams die Seiten.' : !NET.here ? `${NET.foe} ist nicht mehr da.` : NET.theirs ? `${NET.foe} möchte eine Revanche.` : NET.wants ? `Warte auf ${NET.foe} …` : 'Bei der Revanche tauscht ihr die Seiten.'); $('dAgain').disabled = NET.wants || !(NET.here || team && seat === 'h'); }
  const old = !seat && NET.saved(); $('dOld').hidden = !old; if (old) txt($('dOld'), `Partie ${old.code} fortsetzen`);
}
function enterGame(c) { wake(); NET.join(c); }
$('dOpen').onclick = () => { wake(); modePage(); const team = picked1('mode') === 4; if (team && !teamMap(picked1('map'))) return; NET.drop(); NET.open(picked1('side'), picked1('map'), null, team); };
$('dGo').onclick = () => { wake(); NET.begin(); };
document.querySelectorAll('[name=lv]').forEach(i => i.onchange = () => NET.strength(+i.value));
$('dJoin').onsubmit = e => { e.preventDefault(); const c = $('dIn').value.trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(c)) return txt($('dErr'), 'Der Code besteht aus vier Buchstaben.'); txt($('dErr'), ''); $('dIn').value = ''; $('dIn').blur(); enterGame(c); };
/* Einladung: Der Link trägt den Code, der Mitspieler muss nur noch einmal tippen */
const invited = () => { const c = (new URLSearchParams(location.search).get('code') || '').toUpperCase(); const own = NET.saved(); return /^[A-Z]{4}$/.test(c) && !(own && own.code === c) ? c : ''; };   // den eigenen Link geöffnet: dann lieber fortsetzen
const uninvite = () => { const u = new URL(location.href); if (u.searchParams.has('code')) { u.searchParams.delete('code'); history.replaceState(null, '', u); } $('iPlay').hidden = false; txt($('iSkip'), 'Direkt ins Spiel'); };
$('dShare').onclick = async () => {
  const u = new URL(location.href); u.searchParams.set('code', NET.code); u.hash = ''; const url = u.href, text = `Spiel mit mir Tag gegen Nacht. Code: ${NET.code}`;
  if (navigator.share && matchMedia('(pointer:coarse)').matches) try { await navigator.share({ title: 'Tag gegen Nacht', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); txt($('dShare'), 'Link kopiert'); setTimeout(() => txt($('dShare'), 'Link an Mitspieler schicken'), 2500); } catch { txt($('dHint'), url); }
};
$('dName').value = LEITUNG.name; $('dName').onchange = () => { LEITUNG.name = $('dName').value; };
$('dStop').onclick = $('dBye').onclick = () => { uninvite(); NET.leave(); shelf(); };
$('dOld').onclick = () => { const o = NET.saved(); if (!o) return shelf(); wake(); NET.open(o.set.side, o.set.map, o); };
$('dAgain').onclick = () => { wake(); NET.again(); };
function enterField() { side(); show(); reset(); const h = heroOf(PL); cam.x = h.x; cam.y = h.y; cam.z = zoomOf(1); $('report').hidden = true; play(); paused = true; }
function duelTick(dt) {
  if (!NET.seat) return; const w = NET.tick(dt); NET.smooth(dt); if (G.over !== null || !started) { $('hold').hidden = true; return; }
  paused = !!w; holdOn(w); const ms = NET.rtt ? `${Math.round(NET.rtt)} ms` : ''; txt($('net'), G.team ? ms : NET.foe + (ms && ', ' + ms)); $('net').hidden = false;
}
let shownHold = '', heldFor = -1;
function holdOn(w = NET.tick(0)) {   // Tafel über dem Spielfeld, solange die Partie steht
  const k = w ? w.join() + (w[1] >= 0 ? NET.who(w[1]) : '') + NET.seat : ''; if (k === shownHold && $('hold').hidden === !w) return; shownHold = k; $('hold').hidden = !w; if (!w) return;
  const [r, v] = w, mine = v === PL, cnt = r === 'count', n = cnt ? '' : NET.who(v), wait = r === 'gone' || r === 'away'; $('hold').classList.toggle('count', cnt); if (build || tele) mode(null);
  txt($('hTit'), cnt ? v : r === 'pause' ? 'Pause' : r === 'full' ? 'Kein Platz frei' : r === 'sync' ? 'Gleich geht es los' : 'Die Partie wartet');
  txt($('hTxt'), cnt ? G.team ? `${ME ? 'Nacht' : 'Tag'}: du und ${fin(NET.plan[PL ^ 2]) ? 'der Computer' : NET.who(PL ^ 2)}` : `Du führst ${ME ? 'die Nacht' : 'den Tag'}` : r === 'pause' ? (mine ? 'Du hast angehalten. Die Partie steht für alle.' : `${n} hat angehalten.`) : r === 'full' ? 'Deinen Platz hat jetzt jemand anderes.' : r === 'sync' ? 'Das Schlachtfeld wird übertragen …' : r === 'gone' ? `${n} ist nicht verbunden. Mit dem Code ${NET.code} geht es weiter, sobald alle wieder da sind.` : mine ? 'Gleich geht es weiter.' : `${n} hat die Seite gerade nicht offen oder die Verbindung hängt. Es geht von selbst weiter.`);
  heldFor = v; $('hBot').hidden = !(wait && G.team && NET.seat === 'h' && !mine); txt($('hBot'), 'Computer übernimmt solange');
  const out = G.team && NET.seat === 'g'; $('hGo').hidden = r !== 'pause'; $('hGive').hidden = r !== 'pause'; $('hCtrl').hidden = $('hMus').hidden = r !== 'pause'; $('hOut').hidden = r === 'pause' || cnt; txt($('hGive'), out ? 'Aussteigen' : G.team ? 'Für dein Team aufgeben' : 'Aufgeben'); $('hGive').dataset.sure = '';
}
$('hBot').onclick = () => NET.takeOver(heldFor);
$('hGo').onclick = () => { say(NET.run('pause', 0)); };
$('hCtrl').onclick = () => $('mCtrl').click(); $('hMus').onclick = () => $('mMus').click();
$('hGive').onclick = () => {
  const b = $('hGive'), out = G.team && NET.seat === 'g'; if (!b.dataset.sure) { b.dataset.sure = '1'; return txt(b, out ? 'Wirklich? Der Computer spielt für dich weiter.' : 'Wirklich aufgeben?'); }
  if (say(NET.run('give')) && out) setTimeout(() => $('hOut').onclick(), 600);
};
$('hOut').onclick = () => { uninvite(); NET.save(); NET.leave(); $('hold').hidden = true; $('net').hidden = true; started = false; tab = 'duel'; leaveIntro(); };
const netUi = {
  key: DUELL + 'partie', lobby() { if (!$('menu').hidden) duelPage(); }, synced() { lifeInit(); const h = heroOf(PL); if (h) { cam.x = h.x; cam.y = h.y; } sync(); },
  begin(set, p, guest) { clearCine(); newGame(3, set.map, { me: p & 1, pl: p, team: set.team, off: set.seed % 2 ? 60 : 0, seed: set.seed, duel: true, guest }); enterField(); },
  resume(g) { clearCine(); adopt(g); enterField(); }
};
setInterval(() => { if (!$('menu').hidden) duelPage(); }, 1000);

paintSprites(); paintWild(); paintNyra(); icon();
$('mBig').innerHTML = MAPS.map((m, i) => m.big ? `<label><input type="radio" name="map" id="k${i}" value="${i}"><span>${m.name}<small>${m.note}</small></span></label>` : '').join('');
size(); gate();
function boot(d) { if (d && d.g && d.g.ents) { clearCine(); load(d.g); if (d.g.over === null) { play(); menu(); } } }
const hot = window.claude?.hot; hot?.snapshot?.(() => started && !G.duel && G.over === null ? { g: G } : {});
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
NET.start(netUi);
if (invited() || NET.saved()) tab = 'duel';
if (invited()) { $('iPlay').hidden = true; txt($('iSkip'), `Partie ${invited()} beitreten`); }
requestAnimationFrame(frame);
window.TGN = { get juke() { return juke; }, get ac() { return ac; }, get sel() { return sel; }, get cine() { return cine; }, seek: t => { cine.man = t; }, results, cam, get state() { return G; }, set: g => { G = g; }, draw, sync, look: (x, y, z) => { follow = false; cam.x = x; cam.y = y; if (z) cam.z = z; }, pick: i => { picked = i; sync(); } };
}
