// Kampagne „Die gestohlene Sonne“. Eigene Karten ohne Spiegelung, eigene Ziele, ein Held, der seine Stufen behält.
// Kapitel hängen hinten an MISSIONS. G.sg ist ihr Zustand und bleibt als JSON speicherbar.
const SAGA0 = MISSIONS.length, MAP0 = MAPS.length;
MAPS.push(
  { name: 'Heliodors Tal', solo: true, home: [null, null], sources: [], guards: [], way: [[260, 900], [780, 1380], [1360, 500], [1950, 1330], [2360, 900], [2760, 640]],
    rock: [[800, 200, 120, 290], [810, 760, 105, 390], [1370, 1000, 110, 280], [1360, 1520, 130, 310], [1940, 180, 120, 260], [1950, 700, 110, 340], [2800, 1300, 150, 190], [300, 280, 170, 90]],
    river: [[2300, -60], [2400, 300], [2340, 620], [2370, 900], [2290, 1250], [2380, 1560], [2330, 1860]], bridges: [[2360, 900]],
    wood: [[430, 1560, 200, 100], [1120, 1540, 110, 110], [1660, 260, 130, 110], [2130, 330, 80, 110], [1080, 330, 110, 80]], glow: [[1640, 1500, 90, 60]], hue: ['#c2cd70', '#97bd72', '#78ab7c'] },
  { name: 'Kristalltal', solo: true, home: [null, null], sources: [], guards: [], way: [[260, 1500], [760, 1130], [1330, 1450], [2140, 1060], [2690, 380]], way2: [[760, 1130], [1420, 470], [2140, 1060]],
    rock: [[420, 700, 260, 110], [1000, 760, 90, 150], [1780, 1580, 200, 110], [1830, 240, 110, 190], [2560, 1420, 220, 140], [2330, 660, 100, 110], [920, 1720, 160, 80]],
    lake: [[1500, 960, 220, 130], [980, 260, 160, 90], [2060, 580, 110, 70]], wood: [[520, 1260, 100, 70], [1720, 1270, 120, 80], [1180, 1050, 90, 70]],
    glow: [[760, 1130, 170, 110], [1330, 1450, 170, 110], [1420, 470, 170, 110], [2140, 1060, 170, 110], [2690, 380, 190, 120], [260, 1500, 150, 100]], hue: ['#9fd0c4', '#8fb4c9', '#8b93c4'], cols: ['rgba(200,235,225,.3)', 'rgba(110,130,190,.25)', 'rgba(170,215,215,.35)', 'rgba(120,100,180,.2)'] },
  { name: 'Das Moor', solo: true, home: [[380, 1300], null], sources: [[860, 880], [1420, 1390], [1640, 560]], guards: [0, 0, 0], way: [[380, 1300], [860, 880], [780, 380]], way2: [[380, 1300], [1420, 1390], [2140, 1480], [2700, 1000]], way3: [[860, 880], [1480, 940], [1640, 560], [2350, 380]],
    bog: [[1130, 1120, 190, 110], [1180, 560, 200, 130], [1880, 960, 210, 150], [1800, 1610, 180, 70], [2480, 1240, 160, 90], [2040, 330, 130, 90], [480, 700, 150, 80], [2720, 560, 150, 100]],
    lake: [[640, 1640, 180, 80], [1280, 200, 150, 80], [2330, 800, 130, 80]], rock: [[2760, 1620, 160, 100], [220, 260, 140, 110]], wood: [[1010, 1520, 120, 80], [1960, 1240, 110, 70], [460, 1010, 90, 60], [2560, 260, 90, 60], [1330, 780, 90, 60]], glow: [], hue: ['#a9b46a', '#83a070', '#6a8f7c'], cols: ['rgba(190,186,110,.3)', 'rgba(80,110,80,.3)', 'rgba(130,150,90,.35)', 'rgba(70,90,90,.25)'] },
  { name: 'Aschepass', solo: true, home: [[380, 900], null], sources: [[760, 480], [720, 1360], [1330, 900]], guards: [0, 0, 0], way: [[380, 900], [1330, 900], [2050, 560], [2920, 420]], way2: [[1330, 900], [2050, 1240], [2920, 1380]],
    rock: [[1250, 380, 230, 230], [1250, 1430, 240, 240], [2060, 900, 330, 190], [1700, 110, 420, 110], [1700, 1720, 440, 110], [300, 200, 230, 130], [300, 1650, 250, 120], [2600, 130, 300, 90], [2600, 1720, 300, 80]],
    lake: [[1640, 560, 90, 60], [1650, 1250, 90, 60], [2620, 900, 170, 110], [1020, 1140, 60, 40]], wood: [], glow: [], lava: true, hue: ['#b9a68c', '#a08d80', '#8f7f7c'], cols: ['rgba(205,190,165,.3)', 'rgba(110,90,85,.3)', 'rgba(170,150,130,.35)', 'rgba(90,70,75,.25)'] },
  { name: 'Die Lichtstraße', solo: true, home: [[300, 900], null], sources: [[640, 430], [980, 1400], [1620, 420], [2080, 1390]], guards: [0, 0, 0, 0], way: [[300, 900], [980, 1400], [1500, 1130], [2080, 1390], [2720, 900]], way2: [[300, 900], [640, 430], [1130, 560], [1620, 420], [2230, 640], [2720, 900]],
    rock: [[830, 900, 150, 170], [1260, 880, 110, 140], [1760, 830, 190, 160], [1330, 160, 140, 90], [2330, 1010, 100, 130], [1560, 1660, 230, 90], [2620, 260, 170, 110], [480, 1650, 190, 90]],
    river: [[1160, -60], [1010, 260], [1060, 560], [1060, 900], [1230, 1180], [1190, 1500], [1260, 1860]], bridges: [[1030, 520], [1230, 1230]], lake: [[2050, 640, 90, 60], [2480, 1500, 170, 80]], wood: [[1450, 620, 110, 80], [1820, 1180, 100, 70], [420, 560, 80, 60], [2420, 480, 90, 60]], glow: [[1470, 1330, 70, 50]], hue: ['#d6c878', '#b7bd72', '#9bb27c'], cols: ['rgba(235,220,140,.35)', 'rgba(150,150,90,.25)', 'rgba(205,200,120,.35)', 'rgba(120,130,90,.2)'] }
);
const isSaga = () => !!G && !!G.sg, night = () => G.ents.filter(e => e.s === 1 - G.me && !isS(e) && live(e)), near2 = (p, r, f) => G.ents.filter(e => live(e) && f(e) && Math.hypot(e.x - p.x, e.y - p.y) < r);
const chat = (w, t) => emit('chat', { w, t });
const band = (s, x, y, ks, o = {}) => ks.map((k, i) => { const q = spot(i, 1.1), [X, Y] = freeSpot(x + q[0], y + q[1]), e = add(k, s, X, Y); return Object.assign(e, o); });
const pt = (k, x, y, need = 3, o = {}) => ({ k, x, y, t: 0, need, done: false, ...o });
const glowZone = (x, y, r, p = 1.5) => G.zones.push({ s: 0, x, y, r, p, end: 1e12 });
const B = 'blade', A = 'archer', K = 'breaker', R = 'rider';
/* day: Länge des Tages in Sekunden. shard: Splitter, den der Sieg bringt. talk/after: [Sprecher, Text, Kamera?] */
MISSIONS.push(
  { saga: 0, name: 'Der Morgen, der nicht kam', map: MAP0, me: 0, diff: 0, day: 0, sh: 0, pace: true,
    story: 'Die Sonne ist nicht aufgegangen. Etwas Schwarzes kriecht auf Heliodor zu und löscht jedes Licht.', task: 'Bring Aurel und mindestens fünf Überlebende zum Osttor.', hint: 'Bleib mit allen dicht bei Aurels Laterne. An Feuerschalen erholt ihr euch.',
    talk: [['', 'Heliodor, die goldene Stadt. Die Glocken läuten zum Morgen. Doch der Himmel bleibt schwarz.', [500, 900, .8]], ['tilo', 'Aurel! Die Lichter gehen aus, eines nach dem anderen. Im Westen ist schon alles dunkel!', [420, 900, 1]], ['corvin', 'Nimm die letzte Laterne, mein Kind, und führe sie nach Osten. Ich halte hier die Stellung.'], ['aurel', 'Meister Corvin, komm mit uns!'], ['corvin', 'Die Sonne wurde gestohlen. Finde ihre Splitter. Und nun lauf!'], ['aurel', 'Bleibt dicht bei meinem Licht. Niemand geht verloren.', [2760, 640, .7]]],
    after: [['tilo', 'Das Tor ist zu. Wir leben. Aber Heliodor ist fort.'], ['aurel', 'Nicht fort. Es schläft nur im Dunkeln. Wer hat das getan?'], ['tilo', 'Nyxgard natürlich! Wer sonst stiehlt eine Sonne?'], ['aurel', 'Corvin sprach von Splittern. Im Kristalltal soll nachts etwas leuchten. Dort fangen wir an.']],
    setup() { band(0, 330, 900, ['folk', 'folk', 'folk', B, 'folk', 'folk', A, 'folk', 'folk', B, 'folk']); G.sg.creep = { x: -420, v: 15, a: .10 }; G.sg.pts = [pt('gate', 2760, 640), pt('city', 190, 760), ...[[780, 1380], [1360, 470], [1950, 1330], [2230, 930]].map(p => pt('fire', ...p))]; for (const p of G.sg.pts) if (p.k !== 'city') glowZone(p.x, p.y, p.k === 'gate' ? 240 : 190);
      band(1, 560, 1190, [B, B]); band(1, 1080, 960, [B, A, B]); band(1, 1640, 760, [B, A, B, A]); band(1, 2140, 1140, [B, K, A, B]); band(1, 2590, 830, [B, A, B, B]); },
    goal() { const g = G.sg.pts[0], h = heroOf(0), n = near2(g, 190, e => e.k === 'folk').length; return [live(h) && dist(h, g) < 190 ? n : Math.min(n, 4), 5, 'Überlebende am Osttor']; },
    lost: () => !live(heroOf(0)) ? 'Aurel ist gefallen, und mit ihr erlosch die letzte Laterne.' : G.ents.filter(e => e.k === 'folk' && live(e)).length < 5 ? 'Zu viele Überlebende sind in der Dunkelheit geblieben.' : '',
    says: [[() => G.t > 7, 'tilo', 'Die Dunkelheit kommt näher. Weiter, immer am Weg entlang!'], [() => heroOf(0).x > 1250, 'aurel', 'Dort vorn brennt noch eine Feuerschale. Haltet durch!'], [() => heroOf(0).x > 2250, 'tilo', 'Das Tor! Ich kann das Osttor sehen!']] },
  { saga: 1, name: 'Das Kristalltal', map: MAP0 + 1, me: 0, diff: 0, day: 0, sh: 0, shard: 1, wave: true,
    story: 'In den Bergen leuchten Kristalle, die einst Sonnenlicht getrunken haben. Vier Herzen schlafen dort und mit ihnen der erste Splitter.', task: 'Erwecke alle vier Kristallherzen und hol dir den Splitter.', hint: 'Stell Aurel neben ein Kristallherz, bis es erwacht. Gegner in der Nähe stören dabei.',
    talk: [['', 'Drei Nächte später, wenn man sie noch zählen könnte.', [700, 1300, .7]], ['aurel', 'Seht ihr das? Die Kristalle leuchten. Sie erinnern sich an die Sonne.', [760, 1130, 1]], ['tilo', 'Und dort oben glüht etwas, das heller ist als alles andere!', [2690, 380, .9]], ['aurel', 'Ein Splitter. Aber ein Siegel liegt darüber. Wir müssen erst die vier Herzen wecken.', [1330, 1450, .8]]],
    after: [['aurel', 'Er ist warm. Als hätte jemand den Morgen in ein Stück Glas gesperrt.'], ['tilo', 'Aurel, deine Laterne! Sie brennt viel heller!'], ['aurel', 'Seltsam. Am Rand ist er ganz glatt, wie geschnitten. Die Nacht zerbricht Dinge. Sie schneidet nicht.']],
    setup() { band(0, 320, 1480, [B, A, B, A, B, A]); G.sg.camp = { x: 260, y: 1500 }; G.sg.pts = [[760, 1130], [1330, 1450], [1420, 470], [2140, 1060]].map(p => pt('heart', ...p, 9)); G.sg.pts.push(pt('shard', 2690, 380, 6, { lock: true }));
      band(1, 850, 1080, [B, B, A]); band(1, 1420, 1400, [B, A, B, B, A]); band(1, 1500, 420, [B, A, B, A, B]); band(1, 2220, 1000, [B, B, A, K, A, B]); band(1, 2620, 430, [R, A, A, B, B, R, K, A]); },
    waves: { first: 60, every: 45, n: 99, at: [[2920, 1000], [1500, 60], [1500, 1740]], mk: i => [B, B, A, B, A, B].slice(0, 2 + (i / 2 | 0)) },
    wake(p) { if (p.k === 'heart') { G.sg.camp = { x: p.x, y: p.y + 70 }; glowZone(p.x, p.y, 300); band(0, p.x + 50, p.y + 60, [B, A]); const n = G.sg.pts.filter(q => q.k === 'heart' && q.done).length; const [cx, cy] = [[0, 0], [760, 700], [1800, 1100], [2500, 1000], [2000, 200]][n]; band(1, cx, cy, [B, A, B, B, A].slice(0, 1 + n), { w: 1 }); chat(n < 4 ? 'tilo' : 'aurel', ['', 'Zwei Wächter treten aus dem Kristall. Sie folgen dir!', 'Schon zwei! Das ganze Tal beginnt zu singen.', 'Noch ein Herz, dann bricht das Siegel.', 'Das Siegel ist gebrochen. Auf zum Splitter!'][n]); } },
    goal() { const p = G.sg.pts, n = p.filter(q => q.done).length; return [n, 5, n < 4 ? 'Kristallherzen geweckt' : 'Hol den Splitter']; },
    lost: () => !live(heroOf(0)) && !armyOf(0).length ? 'Im Kristalltal ist es wieder still geworden.' : '' },
  { saga: 2, name: 'Das versunkene Dorf', map: MAP0 + 2, me: 0, diff: 0, day: 14, sh: 1, wx: 'fog',
    story: 'Seit einem Tag scheint die Sonne wieder, wenn auch nur für wenige Atemzüge. Im Moor harren Menschen in ihren Hütten aus.', task: 'Rette die Bewohner aller fünf Hütten.', hint: 'Baue Türme bis in die Nähe der Hütten und bring Aurel hin. Im Moor kommst du nur langsam voran.',
    talk: [['tilo', 'Ein Sonnenaufgang! Ein ganz kurzer. Aber ich habe ihn gesehen!', [380, 1300, .9]], ['aurel', 'Der Splitter wirkt. Und dort draußen im Nebel brennen noch Lampen.', [1480, 940, .7]], ['tilo', 'Das versunkene Dorf. Die Leute sitzen in ihren Hütten fest.', [2140, 1480, .8]], ['aurel', 'Dann bauen wir ihnen einen Weg aus Licht.', [380, 1300, .8]]],
    after: [['tilo', 'Alle fünf Hütten! Sie sagen, vor der langen Nacht kam ein Mann durchs Moor. Mit goldenem Stab.'], ['aurel', 'Golden? So etwas trägt in Nyxgard niemand.'], ['tilo', 'Er wollte zum Aschepass und hatte es eilig.'], ['aurel', 'Dann haben wir es auch eilig.']],
    setup() { band(0, 470, 1280, [B, A, B, A]); G.sg.pts = [[780, 380], [1480, 940], [2140, 1480], [2350, 380], [2700, 1000]].map(p => pt('hut', ...p, 7)); band(1, 850, 430, [B, A]); band(1, 1560, 900, [B, B, A]); band(1, 2220, 1440, [B, A, B]); band(1, 2300, 440, [B, A, B, K]); band(1, 2640, 950, [R, B, A, A]); },
    waves: { first: 70, every: 45, n: 99, at: [[2930, 700], [2930, 1450], [1900, 40]], mk: i => [B, A, B, K, B, A, R, B].slice(0, Math.min(8, 2 + (i * .6 | 0))) },
    wake(p) { glowZone(p.x, p.y, 230); band(0, p.x + 20, p.y + 80, [B, A, B]); const n = G.sg.pts.filter(q => q.done).length; chat(n % 2 ? 'tilo' : 'aurel', ['', 'Sie leben! Drei von ihnen wollen mitkämpfen.', 'Haltet das Feuer am Brennen, bis wir zurück sind.', 'Drei Hütten! Das halbe Dorf ist gerettet.', 'Nur noch eine Hütte. Gleich haben wir es geschafft.', ''][n]); },
    goal: () => [G.sg.pts.filter(q => q.done).length, 5, 'Hütten gerettet'] },
  { saga: 3, name: 'Der Aschepass', map: MAP0 + 3, me: 0, diff: 0, day: 14, sh: 1, shard: 2, wave: true,
    story: 'Zwischen glühenden Seen liegt der zweite Splitter offen im Staub. Es sieht aus wie eine Falle. Es ist eine.', task: 'Halte das Lager gegen sieben Angriffe.', hint: 'Der Engpass in der Mitte ist leicht zu halten. Setze dort ein Lager auf die Quelle und bilde viele Truppen aus.',
    talk: [['aurel', 'Da liegt er. Einfach so, mitten auf dem Weg.', [560, 900, .9]], ['tilo', 'Aurel, hinter den Glutseen bewegt sich etwas. Sehr viel Etwas.', [2700, 600, .8]], ['vael', 'Kleines Licht! Ich bin Vael, Hauptmann der Nacht. Gib heraus, was ihr uns gestohlen habt!', [2800, 1300, .9]], ['aurel', 'Wir euch? Ihr habt doch die Sonne gestohlen!'], ['vael', 'Lügnerin. Greift an!', [1330, 900, .7]]],
    after: [['vael', 'Genug. Du kämpfst nicht wie eine Diebin.'], ['aurel', 'Weil ich keine bin. Vael, was wurde euch gestohlen?'], ['vael', 'Der Mond, Aurel. In derselben Nacht wie eure Sonne.'], ['aurel', 'Dann jagen wir beide denselben Dieb.']],
    setup() { band(0, 520, 900, [B, A, B, A, B, A]); baseOf(0).store = 260; G.sg.pts = [pt('shard', 470, 980, 1e9)]; },
    waves: { first: 55, every: 46, n: 7, at: [[2920, 420], [2920, 1380]], mk: i => [[B, B, A], [B, B, A, A], [B, B, A, K, B], [R, B, A, A, B, B], [K, K, B, B, A, A, B], [R, R, B, A, A, B, K], ['hero', R, B, B, A, A, K, B]][i] },
    onWave(i) { chat(i === 6 ? 'vael' : 'tilo', ['Der erste Angriff! Sie kommen von rechts!', 'Der zweite Angriff kommt!', 'Diesmal sind Brecher dabei. Schützt die Gebäude!', 'Reiter! Haltet die Linie!', 'Es werden immer mehr!', 'Noch zwei Angriffe, dann haben wir es geschafft!', 'Dann erledige ich es eben selbst!'][i]); },
    goal() { const n = night().length, w = G.sg.wave; return [w < 7 ? Math.max(0, w - (n ? 1 : 0)) : n ? 6 : 7, 7, 'Angriffe abgewehrt']; } },
  { saga: 4, name: 'Die Lichtstraße', map: MAP0 + 4, me: 0, diff: 0, day: 26, sh: 2, shard: 3, wave: true,
    story: 'Am anderen Ende der Steppe steht das älteste Leuchtfeuer der Welt. Seit der langen Nacht ist es kalt.', task: 'Verbinde das Leuchtfeuer durch eine Turmkette mit deinem Basislager und halte sie 60 Sekunden.', hint: 'Baue Turm an Turm nach Osten. Reißt die Kette, beginnt die Zeit von vorn.',
    talk: [['tilo', 'So weit das Auge reicht nur Steppe. Und ganz hinten das alte Leuchtfeuer.', [2720, 900, .8]], ['aurel', 'In seinem Herzen steckt der dritte Splitter. Er gibt ihn erst frei, wenn das Feuer brennt.'], ['tilo', 'Aber es hat keine Quelle! Woher soll es Kraft bekommen?', [1700, 900, .55]], ['aurel', 'Von uns. Turm für Turm, quer durch das ganze Land. Eine Straße aus Licht.', [300, 900, .8]]],
    after: [['', 'Zum ersten Mal seit der langen Nacht brennt das Leuchtfeuer. Man sieht es bis an den Rand der Welt.'], ['tilo', 'Drei Splitter! Und die Tage werden länger!'], ['aurel', 'Schau, hier im Stein. Ein Zeichen, frisch eingeritzt. Eine Sonne in einem Käfig.'], ['tilo', 'Das kenne ich. Das stand auf den Büchern von Meister Corvin.'], ['aurel', 'Nein. Das kann nicht sein.']],
    setup() { band(0, 400, 900, [B, A, B, A, B]); const f = addStruct('camp', 0, 2720, 900); Object.assign(f, { prog: 1, store: 0, mx: 2600, hp: 2600, bk: 1 }); baseOf(0).store = 70; G.sg.hold = 0;
      for (const [i, x, y] of [[2, 1620, 420], [3, 2080, 1390]]) { const c = addStruct('camp', 1, x, y, i); c.prog = 1; c.hp = c.mx = 700; c.store = 100; band(1, x - 90, y + 40, [B, A, B, A, B]); } band(1, 1480, 1130, [B, B, A, A]); band(1, 2330, 740, [R, B, A, K, A]); band(1, 2560, 900, [B, A, B]); },
    waves: { first: 50, every: 36, n: 99, at: [], mk: i => [B, A, B, K, A, B, R].slice(0, Math.min(7, 3 + (i / 2 | 0))), from: () => { const l = G.ents.filter(e => e.k === 'camp' && e.s === 1).map(e => [e.x - 70, e.y + 40]); return l.length ? l : [[2920, 1500]]; } },
    tick(dt) { const b = baseOf(0), f = G.ents.find(e => e.bk), g = G.sg; if (b && f && f.on && f.comp === b.comp) { if (!g.hold) { chat('tilo', 'Es brennt! Das Leuchtfeuer brennt! Haltet die Kette!'); } const w = g.hold / 18 | 0; g.hold += dt; if ((g.hold / 18 | 0) !== w || g.hold <= dt) band(1, ...[[2920, 420], [2920, 1400], [1700, 1500]][w % 3], [B, B, A, K, A].slice(0, 3 + w), { w: 1 }); } else { if (g.hold > 1) chat('aurel', 'Die Kette ist gerissen! Schnell, schließt die Lücke!'); g.hold = 0; } },
    goal() { const g = G.sg; if (g.hold) return [Math.min(60, Math.floor(g.hold)), 60, 'Leuchtfeuer brennt, Sekunden']; const b = baseOf(0), n = b ? Math.max(...G.ents.filter(e => isS(e) && e.s === 0 && e.comp === b.comp).map(e => e.x)) : 0; return [Math.max(0, Math.min(99, Math.round((n - 300) / 24.2))), 100, 'Lichtstraße']; },
    lost: () => G.ents.some(e => e.bk) ? '' : 'Das Leuchtfeuer ist zerstört. Ohne es bleibt der dritte Splitter verloren.' }
);
/* Ab der Mitte steigt die Schwierigkeit mit jedem Kapitel. Kapitel 1 bis 4 spielen nach EASE (sim.js), danach gilt eine Zeile hieraus.
   dmg: Schaden der Gegner, sky: Schaden durch Dunkelheit, plus: Essenz des Spielers, tough: Leben der Gegner,
   every: Abstand der Angriffswellen, more: so viele Gegner kommen je Welle höchstens dazu */
const RISE = [
  { dmg: .66, sky: .6, plus: 1.3, tough: 1, every: 1, more: 1 },         // 5 Die Lichtstraße
  { dmg: .82, sky: .67, plus: 1.25, tough: 1.15, every: .88, more: 1 },  // 6 Der gefrorene See
  { dmg: .88, sky: .74, plus: 1.2, tough: 1.18, every: 1, more: 0 },     // 7 Der Wald ohne Wiederkehr (keine Wellen)
  { dmg: .96, sky: .8, plus: 1.16, tough: 1.22, every: .86, more: 2 },   // 8 Unter dem schwarzen Mond
  { dmg: 1, sky: .86, plus: 1.14, tough: 1.26, every: .84, more: 3 },    // 9 Der Sonnenturm
  { dmg: 1.02, sky: .9, plus: 1.13, tough: 1.26, every: .92, more: 2 }   // 10 Der erste Morgen (schon von sich aus das schwerste, deshalb weniger Zugabe)
], RISE0 = 4, EXTRA = ['blade', 'archer', 'breaker'];
const rise = () => (G.sg && G.sg.up && !G.sg.c && RISE[G.sg.n - RISE0]) || null;   // up fehlt in älteren Spielständen: die laufen unverändert weiter
const GIFTS = ['', 'Aurels Laterne leuchtet jetzt deutlich weiter.', 'Türme und Lager kosten 20 % weniger.', 'Zenit steht dir ab jetzt auf jeder Heldenstufe offen.'];
function sagaSetup(M, hero) {        // Der Spieler führt G.me, in „Die gestohlene Sonne“ immer den Tag. sg.c: Nummer der Kampagne, fehlt in der ersten
  const me = G.me;
  G.sg = { n: M.saga, ...(M.c ? { c: M.c } : {}), up: 1, pts: [], creep: null, wave: 0, wt: M.waves ? M.waves.first : 0, camp: null, said: [] }; G.sh = M.sh; const h = heroOf(me);
  if (hero) { h.lv = hero.lv; h.xp = hero.xp; h.pk = { ...hero.pk }; h.pend = hero.pend || 0; h.mx = h.hp = 420 + 15 * (h.lv - 1) + 100 * pk(h, 'life'); offer(h); }
  if (!MAP.home[me]) { const w = MAP.way[0]; h.x = w[0] + (me ? -60 : 60); h.y = w[1]; } M.setup(); index(); network(0);
}
const locked = p => !!p.lock && G.sg.pts.some(q => q.k === (p.lock === true ? 'heart' : p.lock) && !q.done);   // lock: Art der Punkte, die zuerst geschafft sein müssen
function sagaStep(dt) {
  const g = G.sg, M = MISSIONS[G.mi], me = G.me, h = heroOf(me), W0 = M.waves; if (g.creep) { const c = g.creep; if (G.t > 5) c.x += (c.v + G.t * c.a) * dt; const n = G.zones.length; G.zones = G.zones.filter(z => z.end < 1e11 || z.x > c.x - 60); if (n !== G.zones.length) G.net = 0; }
  for (const p of g.pts) {
    if (p.done || p.k === 'gate' || p.k === 'fire' || p.need >= 1e9 || p.k === 'city') continue; p.on = live(h) && dist(h, p) < 105 && !locked(p); p.bad = p.on && near2(p, 190, e => e.s === 1 - me && !(e.pa && !e.al)).length > 0;
    if (p.on && !p.bad) { if ((p.t += dt) >= p.need) { p.done = true; G.net = 0; emit('woke', { x: p.x, y: p.y, s: me }); if (M.wake) M.wake(p); } } else p.t = Math.max(0, p.t - dt);
  }
  if (W0 && g.wave < W0.n && (g.wt -= dt) <= 0) {
    const at = W0.from ? W0.from() : W0.at; const u = rise(); g.wt = W0.every * (u ? u.every : 1); if (at.length && night().length < 24) { const k = W0.mk(g.wave).concat(u ? EXTRA.slice(0, Math.min(u.more, g.wave / 2 | 0)) : []), p = at[g.wave % at.length]; band(1 - me, ...p, k, { ...(W0.o ? W0.o() : {}), w: 1 }); if (M.onWave) M.onWave(g.wave); g.wave++; }
  }
  if (M.tick) M.tick(dt);
  if ((g.chk = (g.chk || 0) - dt) > 0) return; g.chk = 1;
  for (const [i, s] of (M.says || []).entries()) if (!g.said[i] && s[0]()) { g.said[i] = 1; chat(s[1], s[2]); }
  const goals = G.ents.filter(e => e.s === me && isS(e) && live(e) && !(e.bk && !e.on)); if (!goals.length && live(h)) goals.push(h);
  for (const e of night()) if (e.w && !e.o && !e.tg && goals.length) { const t = goals.reduce((a, b) => dist(b, e) < dist(a, e) ? b : a); order([e], { t: 'move', x: t.x + (Math.random() - .5) * 90, y: t.y + 30 }); }
  const why = M.lost && M.lost(); if (why && G.over === null) { G.why = why; G.over = 1 - me; sample(); emit('over', { win: 1 - me }); }
}
MAPS[MAP0].spots = MAPS[MAP0].way.slice(1); MAPS[MAP0 + 1].spots = [[760, 1130], [1330, 1450], [1420, 470], [2140, 1060], [2690, 380], [260, 1500]]; MAPS[MAP0 + 2].spots = [[780, 380], [1480, 940], [2140, 1480], [2350, 380], [2700, 1000]]; MAPS[MAP0 + 4].spots = [[2720, 900]];
