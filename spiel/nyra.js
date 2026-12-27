// Kampagne „Nyras Weg“: Der Spieler führt die Nacht. Eigene Karten und Kapitel, dazu die Liste aller Kampagnen für die Weltkarte.
// Wird nach weite.js geladen und hängt hinten an MAPS und MISSIONS. Neue Kapitel immer ans Ende, sonst passen alte Spielstände nicht mehr.
// Neue Zustände in G.sg (alles als JSON speicherbar):
//   dust/carry/cm/got: Mondstaub am Boden, bei Nyra, wie weit er geschmolzen ist, abgeliefert. clouds: [x, y, Radius x, Radius y]
// Merkmale an Einheiten: hm = darf nicht verletzt werden, daze = betäubt bis, lamp = trägt ein Licht mit diesem Radius, slow = Tempo
// Im Gespräch ist { ask, opts: [[Knopf, Wert, Antwortzeilen], …], note } eine Entscheidung. Der Wert landet unter picks[ask] im Fortschritt.
const NYRA0 = MISSIONS.length, NMAP = MAPS.length, GARDE = { nu: 1, gd: 1 };   // GARDE: versprengte Goldkrieger, ihnen schadet keine Tageszeit
MAPS.push(
  { name: 'Das Tal von Nyxgard', solo: true, home: [null, [1500, 900]], sources: [[1130, 560], [1930, 1250], [1060, 1310]], guards: [0, 0, 0], way: [[1500, 900], [1060, 1310], [640, 1230], [330, 380]], way2: [[1500, 900], [1930, 1250], [2500, 1580]], way3: [[1500, 900], [1130, 560], [1900, 480], [2650, 420]],
    wood: [[820, 860, 170, 120], [2280, 800, 180, 130], [1540, 1560, 190, 110]], lake: [[2050, 260, 230, 90], [700, 1640, 190, 80]], rock: [[420, 860, 150, 130], [1480, 240, 190, 110], [2760, 1050, 140, 210], [800, 260, 150, 110], [2160, 1640, 130, 80], [180, 1500, 120, 150]], glow: [],
    hue: ['#8fa58c', '#7a8fa3', '#6f78a8'], cols: ['rgba(160,175,165,.3)', 'rgba(80,80,140,.28)', 'rgba(150,165,190,.3)', 'rgba(70,64,125,.24)'] },
  { name: 'Die Sonnensteppe', solo: true, size: [150, 90], home: [null, null], sources: [], guards: [], way: [[4220, 1440], [3500, 1850], [2800, 920], [2100, 1800], [1420, 920], [840, 1700], [310, 1140]], way2: [[4220, 1440], [2800, 920], [1420, 920], [310, 1140]],
    wood: [[3500, 1850, 200, 140], [2790, 840, 200, 140], [2100, 1850, 200, 140], [1400, 860, 200, 140], [800, 1740, 180, 130]], rock: [[3840, 620, 280, 190], [3130, 1390, 170, 190], [2440, 1330, 140, 190], [1730, 1370, 150, 200], [1060, 1290, 130, 150], [2480, 2460, 390, 120], [2000, 230, 360, 120], [4080, 2400, 280, 150], [330, 2340, 300, 180], [480, 390, 310, 180], [3300, 2420, 160, 90]], lake: [[1480, 2230, 220, 110], [3080, 330, 190, 90]], glow: [],
    hue: ['#e6d488', '#d8c375', '#c7b468'], cols: ['rgba(255,240,170,.35)', 'rgba(180,150,80,.22)', 'rgba(240,220,140,.35)', 'rgba(160,135,70,.18)'] },
  { name: 'Lampenau', solo: true, town: true, home: [null, null], sources: [], guards: [], way: [[210, 1560], [760, 1100], [1240, 1080], [1500, 900], [1950, 720], [2340, 1010], [2800, 900]], way2: [[760, 1100], [780, 600], [1160, 560], [1500, 620], [1950, 720]], way3: [[1240, 1080], [1500, 1200], [1760, 1100], [2340, 1010]],
    rock: [[560, 480, 95, 62], [960, 380, 95, 62], [1330, 380, 95, 62], [1720, 380, 95, 62], [2130, 420, 95, 62], [2520, 520, 95, 62], [470, 900, 95, 62], [960, 850, 95, 62], [1230, 860, 85, 58], [1780, 860, 85, 58], [2130, 860, 95, 62], [2620, 1120, 95, 62], [640, 1330, 95, 62], [1010, 1330, 95, 62], [1360, 1400, 95, 62], [1700, 1400, 95, 62], [2060, 1310, 95, 62], [2420, 1420, 95, 62], [1190, 1660, 95, 62], [1880, 1670, 95, 62]],
    wood: [[240, 1560, 210, 130], [250, 300, 180, 120], [2800, 1620, 160, 110], [2790, 230, 150, 100], [760, 1640, 130, 70]], glow: [], hue: ['#a9b07a', '#93a078', '#7f8f80'], cols: ['rgba(200,195,140,.3)', 'rgba(90,100,90,.26)', 'rgba(180,180,130,.3)', 'rgba(80,85,95,.22)'] }
);
MAPS[NMAP + 1].spots = [[310, 1140]]; MAPS[NMAP + 2].spots = [[1500, 900]];
const RAIN = [[[1180, 1010]], [[640, 1230], [2650, 420]], [[330, 380], [2500, 1560]]];   // Mondstaub: erst eine nahe Stelle, dann jede Nacht zwei
const LAMPS = [[770, 1080], [1160, 610], [1500, 600], [1950, 640], [1230, 1130], [1770, 1130], [2360, 990]], LAMPR = 190, LAMPN = 5;
const nyraSay = t => chat('nyra', t), folkN = () => G.ents.filter(e => e.k === 'folk' && live(e)).length;
MISSIONS.push(
  { c: 1, saga: 0, name: 'Silberregen', map: NMAP, me: 1, diff: 0, day: 24, sh: 0,
    story: 'Der Mond ist zurück am Himmel, aber er hat Risse. Jede Nacht rieselt Silber von ihm herab, und jede Nacht wird er ein wenig schmaler.', task: 'Sammle mit Nyra drei Handvoll Mondstaub und bring sie nach Nyxgard.', hint: 'Mondstaub schmilzt im Sonnenlicht. In Wäldern und im Schatten deiner Türme bleibt er liegen.',
    talk: [['', 'Nyxgard, wenige Wochen nach dem ersten Morgen.', [1500, 860, .8]], ['nyra', 'Seht ihr das Silber dort oben? Der Mond verliert etwas.', [1180, 1010, .8]], ['morva', 'Er zerbröselt, Herrin. Das ist das Wort dafür. Ich bin Morva, Vaels Stellvertreterin. Er sagt, ich soll dir helfen und nicht so viel reden.', [1420, 960, 1]], ['nyra', 'Und, redest du viel?'], ['morva', 'Nur das Nötige. Der Staub schmilzt, sobald die Sonne ihn trifft. Du musst ihn vorher holen. Heute fällt er gleich hier vorn. Morgen vielleicht schon weiter draußen.', [1180, 1010, .9]], ['morva', 'Und Corvins Goldkrieger irren noch immer umher. Denen hat niemand gesagt, dass es vorbei ist. Also bilde Truppen aus.', [1500, 900, .8]]],
    after: [['', 'Dreimal Mondstaub, kaum mehr als eine Handvoll Licht. Im letzten steckt etwas Hartes.', [1500, 900, 1]], ['nyra', 'Ein Kettenglied. Es ist gesprengt. Das war ich, Morva. Aurel und ich haben die Ketten zerschlagen, und der Mond hing daran.'], ['morva', 'Das solltest du vielleicht nicht jedem erzählen.'], ['', 'Morva nimmt ein wenig Staub und geht zu ihrem Bruder Ilan. Seit der Mond gestohlen wurde, kennt er seinen eigenen Namen nicht mehr.'], ['ilan', 'Morva? Du hast ja graue Haare bekommen.'], ['morva', 'Ilan! Ilan, bleib da. Sieh mich an.'], ['', 'Es dauert nur einen Atemzug, dann ist sein Blick wieder leer.'], ['morva', 'Er war da. Hol diesen Mond zurück, Nyra. Ganz. Und bald.'], ['nyra', 'Vier große Scherben fehlen ihm. Vael wartet am Westtor, er weiß vielleicht, wo sie liegen.']],
    setup() { band(1, 1400, 960, [B, A, B, A]); const m = add('morva', 1, 1440, 1000); Object.assign(G.sg, { dust: [], carry: 0, cm: 0, got: 0, nights: 0, mo: m.id });
      band(0, 640, 1180, [B, A, B], GARDE); band(0, 2640, 470, [B, A, B, A, B], GARDE); band(0, 370, 430, [B, A, B, A, R], GARDE); band(0, 2470, 1520, [B, B, A, K], GARDE); },
    waves: { first: 80, every: 58, n: 99, at: [[60, 1080], [2940, 640], [1250, 1770], [2400, 60]], mk: i => [B, A, B, A, B, K].slice(0, Math.min(6, 2 + (i / 2 | 0))), o: () => GARDE },
    onWave(i) { if (!i) chat('morva', 'Da kommen sie, blank geputzt wie immer. Schützt Nyxgard!'); },
    tick(dt) { morvaTick(); dustTick(dt); },
    says: [[() => G.t > 2, 'morva', 'Da fällt der erste Staub! Lauf mit Nyra hin.'], [() => G.sg.carry > 0, 'morva', 'Du hast welchen! Jetzt zurück nach Nyxgard, bevor es hell wird.'], [() => plainSun(G.t + 12) > -.9 && G.t > 20, 'morva', 'Es dämmert. Raus aus der Sonne, in den Wald oder in den Schatten unserer Türme!']],
    goal() { const g = G.sg; return [g.got, 3, g.carry ? `Bring den Mondstaub nach Nyxgard (${g.got} von 3 geschafft)` : `Mondstaub in Nyxgard: ${g.got} von 3`, true]; } },
  { c: 1, saga: 1, name: 'Von Schatten zu Schatten', map: NMAP + 1, me: 1, diff: 0, day: 80, off: 78, sh: 0, pace: true, heat: 3,
    story: 'Zehn Mondlose haben gehört, dass in Nyxgard wieder ein Mond scheint. Zwischen ihnen und dem Westtor liegt eine Steppe, über der die Sonne kaum untergeht.', task: 'Führe Nyra und mindestens sechs der zehn Flüchtlinge zum Westtor.', hint: 'Unter Wolken und in Wäldern seid ihr sicher. Nyras Kuppel spendet Schatten, ihr Segen heilt alle ringsum.',
    talk: [['', 'Die Sonnensteppe. Kein Haus, kaum ein Baum und achtzig Sekunden Tag auf jede kurze Nacht.', [2250, 1350, .6]], ['ilan', 'Ist da vorne der Mond?', [4200, 1440, 1]], ['nyra', 'Nein, Ilan. Das ist die Sonne. Bleib bei mir. Bleibt alle bei mir.'], ['nyra', 'Seht ihr die Wolken? Sie ziehen nach Westen, genau wie wir. In ihrem Schatten können wir gehen.', [3500, 1300, .7]], ['nyra', 'Und wo keine Wolke ist, warten wir unter den Bäumen auf die nächste.', [3500, 1850, .8]]],
    after: [['vael', 'Nyra. Bei allen Sternen, du bringst sie durch die Mittagssonne.', [400, 1160, 1]], ['nyra', 'Durch den Schatten der Mittagssonne. Vael, dem Mond fehlen vier Scherben. Ich will ihn flicken.'], ['vael', 'Ein Mond, den man flicken muss, ist kein Mond.'], ['morva', 'Er meint: Schön, dass du lebst.'], ['vael', 'Ich meine, was ich sage. Wer hat ihn zerbrochen, Nyra? Du warst dabei.'],
      { ask: 'mond', who: 'nyra', text: 'Was antwortet Nyra?', note: 'Vael wird sich das merken.', opts: [
        ['Ich war es.', 1, [['nyra', 'Ich war es. Aurel und ich haben die Ketten gesprengt. Niemand hat uns gewarnt, aber getan habe ich es.'], ['vael', 'Das hätte ich lieber nicht gehört. Aber lieber von dir als von jemand anderem.'], ['morva', 'Dann bist du es uns auch schuldig, ihn zu heilen.']]],
        ['Das weiß ich nicht.', 0, [['nyra', 'Ich weiß es nicht. Es ging alles so schnell auf dem Berg.'], ['morva', 'Hm.'], ['vael', 'So. Dann werde ich mich wohl umhören müssen.']]]] },
      ['vael', 'Eine der Scherben ist gefallen, wo du sie nicht suchen möchtest. In Lampenau. Einem Dorf der Tagleute.'], ['nyra', 'Das Dorf, das nie eine Lampe löscht.']],
    setup() { band(1, 4260, 1450, Array(10).fill('folk')).forEach(e => { e.slow = .8; }); band(1, 4120, 1400, [B, A, B, A, B, A]); G.sg.pts = [pt('gate', 310, 1140)]; G.sg.clouds = [[4300, 900], [3650, 1750], [2950, 900], [2250, 1800], [1550, 950], [850, 1650], [150, 1000], [4950, 1650]].map(([x, y]) => [x, y, 340, 230]);
      band(0, 3080, 1010, [B, A, B], GARDE); band(0, 2420, 1600, [B, A, B], GARDE); band(0, 1650, 1000, [B, A, B, A], GARDE); band(0, 1010, 1560, [B, A, B], GARDE); band(0, 620, 1230, [B, A, B, A], GARDE); },
    tick(dt) { for (const c of G.sg.clouds) { c[0] -= 34 * dt; if (c[0] < -480) c[0] += 5600; } },
    says: [[() => G.t > 9, 'nyra', 'Die Sonne kommt. Schnell, unter die Bäume oder unter eine Wolke!'], [() => heroOf(1).x < 3000, 'ilan', 'Der Schatten läuft weg. Lauf hinterher!'], [() => plainSun(G.t) < -.5 && G.t > 30, 'nyra', 'Nacht! Sie ist kurz. Nutzt jeden Schritt.'], [() => heroOf(1).x < 1000, 'nyra', 'Dort steht das Westtor. Gleich sind wir da.']],
    goal() { const g = G.sg.pts[0], h = heroOf(1), n = near2(g, 200, e => e.k === 'folk').length; return [live(h) && dist(h, g) < 200 ? n : Math.min(n, 5), 6, `Flüchtlinge am Westtor: ${n} von 6, am Leben: ${folkN()}`, true]; },
    lost: () => !live(heroOf(1)) ? 'Nyra ist in der Sonne zusammengebrochen.' : folkN() < 6 ? 'Zu viele Flüchtlinge sind in der Sonne geblieben.' : '' },
  { c: 1, saga: 2, name: 'Das Dorf, das keine Lampe löscht', map: NMAP + 2, me: 1, diff: 0, day: 0, sh: 0, shard: 1, wave: true, pace: true, heat: 1.6,
    story: 'Seit der langen Nacht brennt in Lampenau jede Lampe, auch wenn alle schlafen. Auf dem Grund des Brunnens leuchtet etwas, das niemand dort hineingelegt hat.', task: 'Lösche fünf Lampen und hol die erste Scherbe aus dem Brunnen.', hint: 'Im Dunkeln sehen dich die Wachen erst aus der Nähe. Stell dich neben eine Lampe, um sie zu löschen.',
    talk: [['nyra', 'So viele Lichter. Sie haben Angst vor der Nacht. Vor uns.', [1500, 900, .55]], ['nyra', 'Ich werde hier niemandem wehtun. Ein Stoß betäubt die Wachen, mehr nicht.', [760, 1080, .8]], ['nyra', 'Die Scherbe liegt im Brunnen auf dem Marktplatz. Wenn fünf Lampen zugleich dunkel sind, sieht mich dort niemand.', [1500, 900, .9]], ['nyra', 'Nur der alte Laternenträger wird mir keine Ruhe lassen. Er zündet alles wieder an.', [2360, 1090, .9]]],
    after: [['', 'Der Eimer kommt herauf. Darin liegt ein Stück Mond, kühl und schwer wie ein schlafendes Tier.', [1500, 900, 1]], ['kind', 'Gehört der dir?'], ['nyra', 'Er gehört in den Himmel. Du solltest schlafen.'], ['kind', 'Ist er krank, der Mond?'], ['nyra', 'Ja. Aber ich weiß jetzt, wie man ihn gesund macht.'], ['kind', 'Dann mache ich meine Lampe aus. Damit er weiß, wo er hinsoll.'], ['', 'In dieser Nacht bleibt in Lampenau zum ersten Mal ein Fenster dunkel.']],
    setup() { Object.assign(G.sg, { camp: { x: 330, y: 1540 }, pat: [], falls: 0 }); G.sg.pts = LAMPS.map(p => pt('lamp', ...p, 3)); LAMPS.forEach((p, i) => lampOn(i)); G.sg.pts.push(pt('well', 1500, 900, 4, { lock: 'lamp' }), pt('kid', 1590, 800, 1e9));
      const w = (ks, path) => { patrolN(ks, path); }; w([B, B], [[640, 1100], [780, 640], [1150, 720], [800, 1180]]); w([B, A], [[1130, 740], [1640, 740], [1500, 500], [1120, 500]]); w([B, B], [[1950, 760], [2330, 700], [2300, 1120], [1940, 1080]]); w([A, B], [[1220, 1240], [1540, 1260], [1860, 1220], [1520, 1060]]);
      const l = add('folk', 0, 2420, 1110); Object.assign(l, { hm: 1, nu: 1, pa: 1, lamp: 110, slow: .5 }); G.sg.lm = { id: l.id, t: 0, i: 6 }; },
    wake(p) { if (p.k !== 'lamp') return; G.zones = G.zones.filter(z => z.lamp !== G.sg.pts.indexOf(p) + 1); const n = lampsOff(); if (!G.sg.first) { G.sg.first = 1; nyraSay('Aus. Und schon ist die Gasse unsere.'); } else if (n === 4) nyraSay('Noch eine, dann ist der Marktplatz dunkel.'); },
    tick(dt) { sneakTick(dt); lampTick(dt); },
    says: [[() => live(heroOf(1)) && dist(heroOf(1), { x: 1590, y: 800 }) < 210, 'kind', 'Psst. Ich verrate dich nicht.']],
    goal() { const w = G.sg.pts.find(p => p.k === 'well'), n = lampsOff(); return [w.done ? 1 : 0, 1, w.lock ? `Lampen gelöscht: ${n} von ${LAMPN}` : 'Hol die Scherbe aus dem Brunnen', true]; },
    lost: () => G.sg.falls >= 3 ? 'Dreimal gefasst. Lampenau zündet noch hundert Lampen mehr an.' : '' }
);

/* Alle Kampagnen für Menü und Weltkarte. first und n: Lage in MISSIONS, plan: so viele Kapitel sollen es werden, me: Seite, key: Fortschritt */
const TALES = [
  { t: 'Die gestohlene Sonne', sub: 'Fünf Splitter, eine lange Nacht. Hol den Morgen zurück.', first: SAGA0, n: 10, plan: 10, key: 'saga', hero: 'Aurel', home: ['Morgenwacht', 'Nacht'], all: 'Die Sonne ist zurück. Alle zehn Kapitel sind geschafft.' },
  { t: 'Nyras Weg', sub: 'Der Mond ist zurück, aber er zerbricht. Diesmal führst du die Nacht.', first: NYRA0, n: 3, plan: 8, key: 'nyra', hero: 'Nyra', home: ['Goldgarde', 'Nyxgard'], all: 'Die Fortsetzung folgt. Bis hierher ist alles geschafft.',
    shards: ['', 'Die erste Scherbe'], gifts: ['', 'Die erste Scherbe des Mondes gehört dir. Drei fehlen noch.'] }
];
const tale = () => TALES[(G && G.sg && G.sg.c) || 0];

/* ---------- Kapitel 1: Mondstaub ---------- */
function morvaTick() {               // Morva kämpft mit und kehrt nach einem Sturz zurück
  const g = G.sg, m = byId.get(g.mo); if (live(m)) return;
  if (!g.mt) { g.mt = G.t + 25; chat('morva', 'Nichts passiert. Ich hole mir nur schnell ein neues Schwert.'); } else if (G.t > g.mt) { g.mt = 0; const b = baseOf(1), e = add('morva', 1, ...freeSpot(b.x - 110, b.y + 70)); g.mo = e.id; emit('tele', { x: e.x, y: e.y, s: 1 }); }
}
function dustTick(dt) {
  const g = G.sg, h = heroOf(1), b = baseOf(1), s = plainSun(G.t); if (!b) return;
  if (s > 0) g.fell = 0; else if (s < -.9 && !g.fell && G.t > 2) { g.fell = 1; for (const [i, p] of RAIN[g.nights % RAIN.length].entries()) g.dust.push({ x: p[0], y: p[1], h: 620 + i * 500, m: 0 }); g.nights++; if (g.nights > 1) chat('morva', ['', '', 'Es rieselt wieder, diesmal an zwei Stellen. Eine ist weit weg.', 'Die dritte Nacht. Heute fällt er an den Rändern des Tals.'][g.nights] || 'Neuer Staub! Versuch es noch einmal.'); }
  for (const d of g.dust) {
    if (d.h > 0) { if ((d.h -= 210 * dt) <= 0) { d.h = 0; emit('dust', d); } continue; }
    if (lightAt(d.x, d.y) > .2) d.m += dt / 9; if (d.m >= 1) { d.out = 1; continue; }
    if (live(h) && dist(h, d) < 64) { d.out = 1; g.cm = Math.max(g.carry ? g.cm : 0, d.m); g.carry++; emit('dustup', d); }
  }
  const lost = g.dust.some(d => d.m >= 1); g.dust = g.dust.filter(d => !d.out); if (lost && !g.dust.length && !g.carry && !g.melt) { g.melt = 1; chat('morva', 'Geschmolzen. Morgen Nacht fällt neuer Staub, sei dann schneller.'); }
  if (!g.carry) return;
  if (!live(h)) { for (; g.carry; g.carry--) g.dust.push({ x: h.x + g.carry * 16 - 16, y: h.y, h: 0, m: g.cm }); return; }
  if (dist(h, b) < 165) { g.got += g.carry; g.carry = 0; g.cm = 0; b.store = Math.min(capOf(b), b.store + 40); emit('woke', { x: b.x, y: b.y - 20, s: 1 }); if (g.got < 3) nyraSay(g.got === 1 ? 'Die erste Handvoll. Es kribbelt, als würde sie leben.' : 'Noch eine Handvoll, dann reicht es.'); return; }
  if (lightAt(h.x, h.y) > .3 && (g.cm += dt / 16) >= 1) { g.carry = 0; g.cm = 0; nyraSay('Er ist mir in der Hand zerronnen. Die Sonne war schneller.'); }
}

/* ---------- Kapitel 2: Wolkenschatten ---------- */
const cloudAt = (x, y) => G.sg.clouds.some(c => ((x - c[0]) / c[2]) ** 2 + ((y - c[1]) / c[3]) ** 2 < 1);

/* ---------- Kapitel 3: Lampen, Wachen, Laternenträger ---------- */
const lampsOff = () => G.sg.pts.filter(p => p.k === 'lamp' && p.done).length;
const lampOn = i => G.zones.push({ s: 0, x: LAMPS[i][0], y: LAMPS[i][1], r: LAMPR, p: 1.5, end: 1e12, lamp: i + 1 });
const patrolN = (ks, path) => { const e = band(0, ...path[0], ks, { pa: 1, hm: 1, nu: 1 }); G.sg.pat.push({ ids: e.map(e => e.id), path, i: 0, see: 0, al: 0 }); };
function lampTick(dt) {
  const g = G.sg, w = g.pts.find(p => p.k === 'well'), l = byId.get(g.lm.id), h = heroOf(1);
  if (w.lock && lampsOff() >= LAMPN) { w.lock = 0; nyraSay('Jetzt ist es dunkel genug. Zum Brunnen!'); }
  if (h.dead && !g.told) { g.told = 1; nyraSay(g.falls > 1 ? 'Noch einmal lassen sie mich nicht entwischen.' : 'Sie haben mich vor das Dorf gesetzt. Beim dritten Mal sperren sie mich ein.'); } if (!h.dead) g.told = 0;
  if (!l || l.daze > G.t) return; const m = g.lm, off = g.pts.map((p, i) => [p, i]).filter(([p]) => p.k === 'lamp' && p.done);
  if (off.length) {                  // zur nächsten dunklen Lampe gehen und sie anzünden
    if (!g.pts[m.i].done) { m.i = off.sort((a, b) => dist(a[0], l) - dist(b[0], l))[0][1]; m.t = 0; l.o = null; }
    const p = g.pts[m.i]; if (dist(l, p) > 70) { if (!l.o) order([l], { t: 'go', x: p.x + 40, y: p.y + 20 }); m.t = 0; }
    else if ((m.t += dt) > 6) { p.done = false; p.t = 0; m.t = 0; lampOn(m.i); G.net = 0; emit('relit', p); if (!g.lit) { g.lit = 1; chat('traeger', 'Schon wieder aus? Dieser Wind heute Nacht.'); } }
  } else if (!l.o && (m.t -= dt) < 0) { m.t = 4; const p = LAMPS[Math.random() * LAMPS.length | 0]; order([l], { t: 'go', x: p[0] + 50, y: p[1] + 25 }); }
}
