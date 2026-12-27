// Kampagne „Die gestohlene Sonne“, Kapitel 6 bis 10. Setzt saga.js voraus und hängt weitere Karten und Kapitel an.
// Neue Zustände in G.sg (alles als JSON speicherbar):
//   crk/holes: Risse und Löcher im Eis, pat: Streifen im Wald, beam: Richtung des grellen Lichts, sky: kurz erzwungene Tageszeit
// Merkmale an Einheiten: nu = Tag und Nacht schaden nicht, sk = Aussehen der anderen Seite, gd = Corvins Goldgarde, pa = Streife, al = alarmiert
const MAP1 = MAPS.length;
MAPS.push(
  { name: 'Der gefrorene See', solo: true, snow: true, home: [[330, 1430], null], sources: [[720, 1130], [930, 1590], [420, 820]], guards: [0, 0, 0], way: [[330, 1430], [720, 1130], [1010, 830]], way2: [[330, 1430], [930, 1590], [1560, 1620], [2350, 1560], [2760, 1150]], way3: [[720, 1130], [420, 820], [560, 330], [1200, 190], [2050, 170], [2690, 330]],
    ice: [[1720, 860, 900, 560], [1120, 1010, 330, 300]], isle: [[1290, 900, 135, 90], [1760, 520, 140, 90], [1790, 1190, 140, 90], [2270, 800, 140, 90]],
    rock: [[900, 480, 130, 130], [2830, 760, 110, 170], [130, 1080, 90, 190], [2550, 1680, 200, 80], [230, 220, 190, 120], [1620, 1730, 240, 50]], wood: [[560, 560, 110, 80], [1230, 1660, 110, 70], [2640, 520, 100, 80], [180, 1700, 120, 60]], glow: [],
    hue: ['#eef3f4', '#d5e4ea', '#bfd3e2'], cols: ['rgba(255,255,255,.4)', 'rgba(160,190,215,.25)', 'rgba(240,248,250,.4)', 'rgba(140,170,205,.18)'] },
  { name: 'Der Wald ohne Wiederkehr', solo: true, home: [null, null], sources: [], guards: [], way: [[220, 1560], [820, 1190], [1330, 1500], [2060, 1370], [2520, 1080]], way2: [[820, 1190], [900, 560], [1580, 430], [2250, 620], [2520, 1080]], way3: [[1580, 430], [1620, 930], [2060, 1370], [2740, 330]],
    wood: [[470, 1330, 190, 120], [560, 1650, 200, 90], [560, 900, 200, 150], [1070, 930, 190, 130], [1090, 1330, 130, 90], [1050, 1690, 190, 80], [700, 420, 150, 120], [1210, 300, 210, 110], [1290, 680, 150, 110], [1700, 1220, 190, 100], [1640, 1660, 200, 90], [1890, 740, 170, 120], [1910, 270, 190, 110], [2220, 1000, 170, 130], [2330, 1560, 210, 120], [2480, 420, 130, 110], [2750, 740, 150, 120], [2790, 1360, 140, 150]],
    rock: [[230, 1130, 130, 130], [330, 480, 180, 160], [1430, 1090, 130, 90], [860, 110, 260, 80], [2000, 1720, 130, 70], [2150, 90, 280, 60], [2900, 1040, 90, 110]], lake: [[1840, 1010, 90, 60], [1310, 1270, 90, 50]], glow: [],
    hue: ['#7fa06a', '#5f8a62', '#4d7560'], cols: ['rgba(120,150,90,.3)', 'rgba(40,80,60,.32)', 'rgba(100,140,90,.3)', 'rgba(30,60,60,.28)'] },
  { name: 'Unter dem schwarzen Mond', solo: true, home: [[330, 900], null], sources: [[740, 470], [760, 1350], [1330, 1420]], guards: [0, 0, 0], way: [[330, 900], [960, 880], [1480, 760], [1960, 420], [2620, 480]], way2: [[330, 900], [760, 1350], [1330, 1420], [2230, 1400], [2700, 1010]], way3: [[330, 900], [740, 470], [1480, 760], [2230, 1400]],
    river: [[1200, -60], [1130, 240], [1190, 560], [1130, 900], [1060, 1180], [1130, 1500], [1080, 1860]], bridges: [[1135, 870], [1100, 1390]], rock: [[1720, 1060, 160, 130], [1560, 250, 150, 110], [2260, 830, 130, 130], [1790, 1690, 260, 70], [2880, 1480, 110, 200], [160, 260, 150, 120], [2230, 120, 200, 80]],
    wood: [[960, 180, 120, 80], [480, 1620, 170, 90], [1450, 1080, 90, 80], [2550, 1200, 100, 80], [2010, 1180, 90, 70]], glow: [[620, 900, 80, 50]], lake: [[1490, 1690, 110, 50]], hue: ['#a3b08c', '#8296a0', '#7a7fae'], cols: ['rgba(170,180,150,.3)', 'rgba(90,90,140,.28)', 'rgba(150,160,180,.3)', 'rgba(80,70,130,.24)'] },
  { name: 'Der Sonnenturm', solo: true, home: [[330, 1430], null], sources: [[720, 1040], [900, 1600], [430, 760]], guards: [0, 0, 0], way: [[330, 1430], [720, 1040], [1130, 560], [1760, 900]], way2: [[330, 1430], [900, 1600], [1440, 1400], [2260, 1370], [1760, 900]], way3: [[1130, 560], [1750, 270], [2380, 470], [2260, 1370]],
    rock: [[1080, 1160, 130, 120], [1430, 330, 120, 90], [2700, 900, 130, 230], [1880, 1660, 240, 80], [560, 330, 210, 130], [2060, 560, 70, 60], [1450, 1080, 70, 60]], lake: [[2080, 1080, 90, 60], [1390, 700, 80, 55]],
    wood: [[900, 760, 120, 90], [1240, 860, 80, 60], [1170, 1420, 100, 80], [1700, 1240, 110, 70], [1790, 520, 100, 70], [2350, 900, 110, 90], [2560, 1500, 130, 90], [2130, 200, 120, 70], [820, 280, 110, 80]], glow: [], hue: ['#ecd892', '#dcc27c', '#cfae70'], cols: ['rgba(255,240,180,.35)', 'rgba(190,150,80,.22)', 'rgba(250,225,150,.35)', 'rgba(170,130,70,.18)'] },
  { name: 'Der Gipfel des Morgens', solo: true, home: [[330, 900], null], sources: [[740, 430], [740, 1370], [1230, 900]], guards: [0, 0, 0], way: [[330, 900], [1230, 900], [1800, 900], [2660, 900]], way2: [[330, 900], [740, 430], [1660, 400], [2250, 520], [2660, 900]], way3: [[330, 900], [740, 1370], [1660, 1410], [2250, 1290], [2660, 900]],
    rock: [[1230, 600, 170, 90], [1230, 1210, 170, 90], [2040, 710, 110, 80], [2040, 1100, 110, 80], [2900, 380, 130, 190], [2900, 1430, 130, 200], [420, 180, 220, 90], [420, 1650, 220, 90]], lake: [[1500, 170, 170, 70], [1500, 1650, 170, 60]], wood: [[980, 220, 120, 80], [980, 1580, 120, 80], [1480, 760, 90, 60], [1480, 1060, 90, 60]], glow: [[980, 680, 80, 50], [980, 1120, 80, 50]], hue: ['#d2d68a', '#b4c786', '#a2b796'], cols: ['rgba(240,236,170,.35)', 'rgba(120,150,110,.25)', 'rgba(215,220,150,.35)', 'rgba(110,130,110,.2)'] }
);
const GOLD = { nu: 1, sk: 0, gd: 1 }, ALLY1 = { nu: 1, sk: 1 };        // Corvins Garde und verbündetes Nachtvolk
const gold = () => G.ents.filter(e => e.gd && live(e)), nyra = () => G.ents.find(e => e.k === 'nyra');
const ICEMAX = 6, HOLE = 78, SIGHT = 185, HIDE = 70;                // Eis trägt so viele Einheiten beisammen, Sichtweiten der Streifen
const joinNyra = (x, y) => { const n = add('nyra', 0, ...freeSpot(x, y)); Object.assign(n, ALLY1); G.sg.ny = 0; return n; };
const beamLen = () => 1290 - 150 * G.sg.pts.filter(p => p.k === 'mirror' && p.done).length;
const patrol = (ks, path) => { const e = band(1, ...path[0], ks, { pa: 1 }); G.sg.pat.push({ ids: e.map(e => e.id), path, i: 0, see: 0, al: 0 }); };
MISSIONS.push(
  { saga: 5, name: 'Der gefrorene See', map: MAP1, me: 0, diff: 0, day: 32, sh: 3, wave: true,
    story: 'Corvins Spur führt über einen See, der seit der langen Nacht nicht mehr taut. Das Eis ist dünn, und wer mit zu vielen geht, geht unter.', task: 'Entzünde die vier Signalfeuer auf den Inseln und finde Corvins Spur im Nordosten.', hint: 'Das Eis trägt höchstens sechs Einheiten dicht beisammen. Schick nur eine kleine Gruppe mit Aurel.',
    talk: [['tilo', 'Seine Fußspuren enden am Ufer. Er ist über das Eis gegangen!', [900, 1000, .8]], ['aurel', 'Auf den Inseln stehen alte Signalfeuer. Brennen sie, sehen wir den Weg.', [1760, 860, .55]], ['tilo', 'Es knackt schon, wenn ich nur hinschaue. Mit der ganzen Truppe brechen wir ein.'], ['vael', 'Kleines Licht! Gib acht. Viele der Unseren haben den Verstand verloren, seit der Mond fort ist. Sie greifen jeden an.', [2400, 900, .7]], ['aurel', 'Danke, Vael. Also wenige aufs Eis, und der Rest hält das Lager.', [330, 1430, .8]]],
    after: [['tilo', 'Hier! Wieder das Zeichen. Die Sonne im Käfig.'], ['aurel', 'Und darunter eine Zeile in Corvins Schrift: „Nie wieder soll ein Kind im Dunkeln warten.“'], ['tilo', 'Das klingt nicht böse. Das klingt traurig.'], ['aurel', 'Die Spur führt in den Wald, aus dem niemand zurückkehrt.']],
    setup() { band(0, 440, 1400, [B, A, B, A, B, A]); Object.assign(G.sg, { crk: [], holes: [] }); G.sg.pts = [[1290, 900], [1760, 520], [1790, 1190], [2270, 800]].map(p => pt('signal', ...p, 8)); G.sg.pts.push(pt('sign', 2690, 330, 4, { lock: 'signal' }));
      band(1, 1340, 860, [B, A, B]); band(1, 1800, 480, [B, B, A, A]); band(1, 1830, 1150, [B, A, B, A]); band(1, 2310, 760, [R, A, B, A]); band(1, 2660, 420, [R, B, A, B, A, K]); },
    waves: { first: 75, every: 48, n: 99, at: [[1600, 1640], [1250, 180], [2350, 1560]], mk: i => [B, A, B, K, A, B, R].slice(0, Math.min(6, 2 + (i * .5 | 0))) },
    wake(p) { if (p.k !== 'signal') return; glowZone(p.x, p.y, 270); const n = G.sg.pts.filter(q => q.k === 'signal' && q.done).length; if (n > 1) band(1, ...[[2350, 1560], [1250, 180], [2690, 330]][n - 2], [B, A, B, A].slice(0, n), { w: 1 }); chat(n % 2 ? 'tilo' : 'aurel', ['', 'Es brennt! Und das Eis hält. Noch.', 'Zwei Feuer. Man sieht schon das andere Ufer.', 'Nur noch eines! Bleibt auseinander.', 'Alle vier brennen. Dort im Nordosten steht ein Stein!'][n]); },
    tick: iceTick,
    goal() { const n = G.sg.pts.filter(q => q.done).length; return [n, 5, n < 4 ? `Signalfeuer entzündet: ${n} von 4` : 'Geh zum Stein im Nordosten', true]; } },
  { saga: 6, name: 'Der Wald ohne Wiederkehr', map: MAP1 + 1, me: 0, diff: 0, day: 0, sh: 3, shard: 4, wave: true, pace: true,
    story: 'Unter diesen Bäumen wird es nie Tag. Streifen der Mondlosen ziehen durch die Lichtungen, und nur die Irrlichter kennen den Weg.', task: 'Schleiche an den Streifen vorbei, sammle vier Irrlichter und hol den Splitter.', hint: 'Bleib außerhalb der hellen Kreise. Zwischen den Bäumen sehen dich die Streifen erst aus der Nähe.',
    talk: [['tilo', 'Hier hört man nicht einmal den Wind.', [330, 1500, .9]], ['aurel', 'Still. Dort vorn gehen welche. Viele.', [820, 1190, .8]], ['tilo', 'Gegen die alle kommen wir nie an!'], ['aurel', 'Das müssen wir auch nicht. Zwischen den Bäumen sehen sie uns kaum. Wir folgen den Irrlichtern.', [560, 900, .8]]],
    after: [['aurel', 'Der vierte Splitter. Er zeigt mir etwas. Corvin, viel jünger. Und eine Nacht, die nicht enden wollte.'], ['tilo', 'Was ist damals passiert?'], ['aurel', 'Sein Dorf hat auf den Morgen gewartet. Der Morgen kam zu spät.'], ['tilo', 'Darum also. Er will, dass es nie wieder Nacht wird.'], ['aurel', 'Und dafür hat er auch den Mond genommen. Wir müssen nach Nyxgard.']],
    setup() { band(0, 230, 1600, [A, A]); Object.assign(G.sg, { camp: { x: 170, y: 1560 }, pat: [], falls: 0 }); G.sg.pts = [[860, 1190], [900, 560], [1580, 470], [2060, 1370]].map(p => pt('wisp', ...p, 5)); G.sg.pts.push(pt('shard', 2740, 330, 5, { lock: 'wisp' })); glowZone(220, 1560, 200);
      patrol([B, B, A], [[760, 1210], [700, 700], [860, 640], [800, 1130]]); patrol([B, A, B, A], [[1000, 520], [1010, 1130], [900, 1480], [820, 700]]); patrol([B, B, A, A], [[1420, 480], [1600, 880], [1520, 1380], [1580, 900]]); patrol([R, B, B, A], [[1330, 1500], [2040, 1500], [2050, 1280], [1500, 1450]]); patrol([B, A, K, B], [[2200, 560], [2080, 860], [2030, 1210], [2090, 800]]); patrol([R, R, A, A], [[2520, 1120], [2560, 620], [2320, 640], [2480, 1240]]); patrol([B, B, A, A, R], [[2620, 300], [2310, 250], [2620, 560]]); },
    wake(p) { if (p.k !== 'wisp') return; glowZone(p.x, p.y, 230); G.sg.camp = { x: p.x - 110, y: p.y }; const n = G.sg.pts.filter(q => q.k === 'wisp' && q.done).length; chat(n % 2 ? 'aurel' : 'tilo', ['', 'Es folgt uns. Ganz warm ist es in der Hand.', 'Schon zwei! Hier können wir kurz verschnaufen.', 'Noch ein Irrlicht. Ganz ruhig jetzt.', 'Alle vier! Seht ihr das Leuchten im Nordosten?'][n]); },
    tick: sneakTick,
    goal() { const n = G.sg.pts.filter(q => q.done).length; return [n, 5, n < 4 ? `Irrlichter gefunden: ${n} von 4` : 'Hol den Splitter', true]; },
    lost: () => G.sg.falls >= 4 ? 'Der Wald hat Aurel verschluckt.' : '' },
  { saga: 7, name: 'Unter dem schwarzen Mond', map: MAP1 + 2, me: 0, diff: 0, day: 38, sh: 4, wave: true,
    story: 'Am Himmel über Nyxgard klafft ein schwarzes Loch, wo der Mond war. Goldene Krieger bewachen die Ketten, die ihn halten.', task: 'Finde Nyra, die Heldin der Nacht, und sprenge mit ihr die drei Mondketten.', hint: 'Nyra wird in der Mitte der Karte bedrängt. Bilde Truppen aus und hilf ihr.',
    talk: [['aurel', 'Nyxgard. Als Kind habe ich mich davor gefürchtet. Und jetzt tut es mir leid.', [2620, 480, .7]], ['vael', 'Unsere Heldin Nyra hält die Brücke seit Wochen. Goldene Krieger sind über uns gekommen.', [1480, 760, .8]], ['tilo', 'Golden? Aus Heliodor?'], ['vael', 'Sie sprechen nicht. Sie blinzeln nicht. In ihren Augen ist nur Licht.'], ['aurel', 'Dann helfen wir Nyra zuerst.', [330, 900, .8]]],
    after: [['', 'Drei Ketten zerspringen. Am Himmel glimmt ein schmaler, silberner Rand.'], ['nyra', 'Der Mond ist noch nicht frei. Aber er atmet wieder.'], ['aurel', 'Du hättest mich an der Brücke töten können, Nyra.'], ['nyra', 'Du hättest vorbeigehen können. Corvin sitzt im Sonnenturm. Dort brennt der letzte Splitter.'], ['tilo', 'Tag und Nacht, Seite an Seite. Das glaubt uns zu Hause niemand.']],
    setup() { band(0, 450, 900, [B, A, B, A, B, A]); G.sg.pts = [pt('nyra', 1480, 760, 3), ...[[1960, 420], [2230, 1400], [2700, 1010]].map(p => pt('chain', ...p, 7, { lock: 'nyra' })), pt('nyx', 2640, 470, 1e9)];
      band(1, 1590, 700, [B, A, B, A, B], GOLD); band(1, 1330, 1330, [B, A, B]); band(1, 1970, 1330, [B, A]); band(1, 2030, 470, [B, B, A, A], GOLD); band(1, 2290, 1340, [B, A, B, K, A], GOLD); band(1, 2640, 1060, [R, B, A, B, A, B], GOLD); },
    waves: { first: 70, every: 44, n: 99, at: [[2930, 1230], [1800, 60], [2050, 1560]], mk: i => [B, A, B, A, K, B, R].slice(0, Math.min(7, 2 + (i * .6 | 0))), o: () => G.sg.wave % 2 || G.sg.pts[0].done ? GOLD : {} },
    wake(p) { if (p.k === 'nyra') { for (const e of night()) if (!e.gd) { Object.assign(e, ALLY1, { s: 0, w: 0, o: null, tg: 0 }); emit('heal', e); } const n = joinNyra(p.x, p.y); band(0, p.x + 60, p.y + 60, [B, A, B, A], ALLY1); emit('tele', { x: n.x, y: n.y, s: 1 }); chat('nyra', 'Eine Tagheldin, die für uns kämpft? Dann stimmt es also. Gehen wir!'); return; }
      const n = G.sg.pts.filter(q => q.k === 'chain' && q.done).length; band(1, ...[[0, 0], [2900, 1300], [2300, 260], [0, 0]][n], [B, A, B, A].slice(0, 2 + n), { ...GOLD, w: 1 }); chat(n < 3 ? 'nyra' : 'aurel', ['', 'Eine Kette ist gesprengt. Spürst du die Flut?', 'Noch eine! Sie zieht schon an ihr.', 'Das war die letzte Kette!'][n]); },
    tick: allyTick,
    goal() { const p = G.sg.pts; return p[0].done ? [1 + p.filter(q => q.k === 'chain' && q.done).length, 4, `Mondketten gesprengt: ${p.filter(q => q.k === 'chain' && q.done).length} von 3`, true] : [0, 4, 'Hilf Nyra an der Brücke', true]; } },
  { saga: 8, name: 'Der Sonnenturm', map: MAP1 + 3, me: 0, diff: 0, day: 240, sh: 4, shard: 5, wave: true,
    story: 'Hier ist es immer Mittag. Von der Spitze des Turms wandert ein Strahl über das Land, so grell, dass selbst Kinder des Tages darin verbrennen.', task: 'Lösche die vier Spiegel und hol dir den letzten Splitter am Fuß des Turms.', hint: 'Weiche dem Strahl aus. Bäume, Nyras Schatten und Aurels Kuppel schützen vor ihm.',
    talk: [['tilo', 'So viel Sonne! Endlich! Aua, das brennt ja!', [700, 1200, .8]], ['nyra', 'Das ist kein Tag. Das ist ein Tag, der niemanden schlafen lässt.', [1760, 860, .7]], ['corvin', 'Aurel, mein Kind. Du hast mir die Splitter gebracht, einen nach dem anderen. Ich wusste, dass du sie findest.'], ['aurel', 'Du hast mich losgeschickt, um deine Sonne einzusammeln?'], ['corvin', 'Um sie zu vollenden. Kein Kind soll je wieder im Dunkeln warten. Tritt zur Seite.'], ['nyra', 'Bleib in meinem Schatten, Aurel. Vier Spiegel lenken den Strahl. Ohne sie ist er blind.', [1130, 560, .8]]],
    after: [['aurel', 'Fünf Splitter. Und keiner davon gehört ihm.'], ['corvin', 'Du verstehst es nicht. Ich habe sie alle verloren, Aurel. In einer einzigen Nacht.'], ['aurel', 'Ich weiß. Der Wald hat es mir gezeigt. Aber sieh dich um, Meister. Hier wächst nichts mehr.'], ['corvin', 'Dann komm auf den Gipfel und nimm mir den Morgen. Wenn du kannst.'], ['nyra', 'Er hat noch die Käfige. Sonne und Mond sind darin. Es endet dort oben.']],
    setup() { band(0, 440, 1400, [B, A, B, A, B]); joinNyra(470, 1490); band(0, 420, 1520, [B, A, B], ALLY1); G.sg.beam = 3.9; G.sg.pts = [[1130, 560], [1440, 1400], [2260, 1370], [2380, 470]].map(p => pt('mirror', ...p, 7)); G.sg.pts.push(pt('spire', 1760, 830, 1e9), pt('shard', 1760, 960, 5, { lock: 'mirror' }));
      band(1, 1190, 510, [B, A, B, A], GOLD); band(1, 1490, 1350, [B, A, B, A, B], GOLD); band(1, 2310, 1320, [R, B, A, K, A], GOLD); band(1, 2430, 520, [R, B, A, B, A, B], GOLD); band(1, 1810, 1010, [B, B, A, A], GOLD); },
    waves: { first: 65, every: 44, n: 99, at: [[1900, 1500], [1000, 60], [2930, 1250]], mk: i => [B, A, B, K, A, R, B].slice(0, Math.min(7, 2 + (i * .6 | 0))), o: () => GOLD },
    wake(p) { if (p.k !== 'mirror') return; const n = G.sg.pts.filter(q => q.k === 'mirror' && q.done).length; if (n > 1) band(1, 1760, 1020, [B, A, B, A].slice(0, n), { ...GOLD, w: 1 }); chat(['', 'nyra', 'tilo', 'corvin', 'aurel'][n], ['', 'Ein Spiegel ist blind. Der Strahl wird kürzer.', 'Zwei! Er reicht nicht mehr so weit!', 'Hör auf, Aurel! Du weißt nicht, was du tust!', 'Alle vier sind gelöscht. Zum Turm!'][n]); },
    tick(dt) { allyTick(dt); beamTick(dt); },
    goal() { const n = G.sg.pts.filter(q => q.done).length; return [n, 5, n < 4 ? `Spiegel gelöscht: ${n} von 4` : 'Hol den Splitter am Turm', true]; } },
  { saga: 9, name: 'Der erste Morgen', map: MAP1 + 4, me: 0, diff: 0, day: 50, sh: 5, wave: true,
    story: 'Auf dem Gipfel hält Corvin Sonne und Mond in drei goldenen Käfigen. Tag und Nacht steigen gemeinsam hinauf.', task: 'Zerstöre die drei goldenen Käfige und besiege Corvin.', hint: 'Solange ein Käfig steht, ist Corvin unverwundbar. Brecher reißen die Käfige am schnellsten nieder.',
    talk: [['', 'Der Gipfel des Morgens. Hier ging die Sonne auf, seit es Tage gibt.', [2660, 900, .7]], ['vael', 'Kleines Licht! Ganz Nyxgard steht hinter dir. Wer hätte das gedacht.', [420, 960, .9]], ['nyra', 'Drei Käfige nähren seinen Schild. Zerbrechen sie, ist er nur noch ein alter Mann.', [1660, 400, .8]], ['aurel', 'Er ist mein Lehrer. Ich will ihn aufhalten, nicht vernichten.'], ['corvin', 'Dann halte mich auf, mein Kind.', [2660, 900, .9]]],
    after: [['corvin', 'Es wird dunkel, Aurel. Ich fürchte mich.'], ['aurel', 'Ich weiß. Darum bleibe ich bei dir sitzen, bis es wieder hell wird. So hast du es mir beigebracht.'], ['nyra', 'Schau hinauf, alter Mann. Das ist der Mond. Er hat nie jemandem etwas getan.'], ['', 'In dieser Nacht löscht niemand die Lampen, und niemand hat Angst. Und dann geht die Sonne auf.'], ['tilo', 'Der erste Morgen! Aurel, sieh nur, er hört gar nicht mehr auf, schön zu sein!'], ['aurel', 'Doch, Tilo. Heute Abend. Und morgen kommt er wieder.']],
    setup() { band(0, 460, 880, [B, A, B, A, B, A]); joinNyra(520, 980); band(0, 420, 1010, [B, A, B], ALLY1); baseOf(0).store = 240; G.sg.pts = [pt('spire', 2790, 800, 1e9)]; G.sg.ph = 0;
      for (const [x, y] of [[1660, 400], [1660, 1410], [2250, 900]]) { const c = addStruct('camp', 1, x, y); Object.assign(c, { gd: 1, sk: 0, prog: 1, store: 100, hp: 2600, mx: 2600 }); band(1, x - 80, y + 50, [B, A, B, A, B, K], GOLD); }
      const c = add('corvin', 1, 2660, 900); Object.assign(c, GOLD, { hx: 2660, hy: 900 }); band(1, 2590, 960, [B, A, B, A], GOLD); },
    waves: { first: 60, every: 42, n: 99, at: [], mk: i => [B, A, B, K, A, R, B].slice(0, Math.min(7, 3 + (i / 2 | 0))), o: () => GOLD, from: () => { const l = G.ents.filter(e => e.gd && isS(e)).map(e => [e.x - 80, e.y + 40]); return l.length ? l : []; } },
    tick(dt) { allyTick(dt); corvinTick(dt); },
    goal() { const n = 3 - G.ents.filter(e => e.gd && isS(e)).length, c = G.ents.find(e => e.k === 'corvin'); return [n + (live(c) ? 0 : 1), 4, n < 3 ? `Goldene Käfige zerstört: ${n} von 3` : `Besiege Corvin, noch ${c ? Math.max(1, Math.ceil(c.hp / c.mx * 100)) : 0} %`, true]; },
    cap: ['Der erste Morgen', 'Sonne und Mond sind frei. Der Tag kehrt zurück, und jeden Abend folgt ihm die Nacht.'], end: 'Die Sonne ist zurück, und der Mond mit ihr. Du hast „Die gestohlene Sonne“ zu Ende gespielt. Danke, dass du den Morgen geholt hast!' }
);
GIFTS.push('Dunkelheit schadet deinen Truppen nur noch halb so sehr.', 'Aurels Angriffe sind 30 % stärker.');
MAPS[MAP1].spots = [[2690, 330]]; MAPS[MAP1 + 1].spots = [[860, 1190], [900, 560], [1580, 470], [2060, 1370], [2740, 330]]; MAPS[MAP1 + 2].spots = [[1480, 760], [1960, 420], [2230, 1400], [2700, 1010], [2640, 470]]; MAPS[MAP1 + 3].spots = [[1130, 560], [1440, 1400], [2260, 1370], [2380, 470], [1760, 900]]; MAPS[MAP1 + 4].spots = [[1660, 400], [1660, 1410], [2250, 900], [2660, 900]];

/* ---------- Eis: trägt nur kleine Gruppen, bricht mit Vorwarnung und friert wieder zu ---------- */
const weight = e => e.k === 'breaker' || e.k === 'rider' ? 2 : 1;
function iceTick(dt) {
  const g = G.sg; if (g.holes.some(h => h.end <= G.t)) { g.holes = g.holes.filter(h => h.end > G.t); freeze(); }
  if ((g.ic = (g.ic || 0) - dt) > 0) return; const D = .25; g.ic = D;
  const u = G.ents.filter(e => !isS(e) && live(e) && terrAt(e.x, e.y) === ICE); for (const c of g.crk) c.on = false;
  for (const e of u) {
    let n = 0, x = 0, y = 0; for (const q of u) if (dist(e, q) < 105) { const w = weight(q); n += w; x += q.x * w; y += q.y * w; } if (n <= ICEMAX) continue; x /= n; y /= n;
    let c = g.crk.find(c => Math.hypot(c.x - x, c.y - y) < 120); if (!c) { g.crk.push(c = { x, y, v: 0 }); emit('crack', { x, y }); } if (c.on) continue; c.on = true; c.me = c.me || e.s === 0; c.v += D / 3.2; c.x += (x - c.x) * .2; c.y += (y - c.y) * .2;
  }
  for (const c of g.crk) if (!c.on) c.v -= D / 5; else if (c.v >= 1) {
    c.v = -1; const h = { x: c.x, y: c.y, end: G.t + 26 }; g.holes.push(h); freeze(); emit('splash', h);
    for (const e of u) if (live(e) && Math.hypot(e.x - h.x, e.y - h.y) < HOLE + 12) { hurt(e, e.s ? 60 : 45, 1 - e.s); if (live(e)) { [e.x, e.y] = freeSpot(e.x, e.y); e.lx = e.x; e.ly = e.y; } }
  }
  g.crk = g.crk.filter(c => c.v > 0 || c.on && c.v >= 0);
}
function freeze() {                  // Eisfläche mit den offenen Löchern neu eintragen
  const h = (G.sg && G.sg.holes) || []; for (let c = 0; c < terr.length; c++) if (ice0[c]) { const p = mid(c); terr[c] = h.some(q => Math.hypot(q.x - p[0], q.y - p[1]) < HOLE - 12) ? LAKE : ICE; } fields.clear();
}

/* ---------- Streifen: sehen weit auf der Lichtung und kaum zwischen den Bäumen. Wer die Nacht spielt, wird im Dunkeln erst spät gesehen ---------- */
const sightOn = t => terrAt(t.x, t.y) === WOOD ? HIDE : !G.me ? SIGHT : lightAt(t.x, t.y) > -.4 ? 200 : 90;
function sneakTick(dt) {
  const g = G.sg, h = heroOf(G.me), us = [...armyOf(G.me), h].filter(live); if (h.dead && !g.down) { g.falls++; if (!g.c && g.falls < 4) chat('tilo', ['', 'Aurel! Das letzte Irrlicht holt sie zurück.', 'Schon wieder! Halte dich an die Bäume.', 'Noch einmal schafft das Irrlicht es nicht!'][g.falls]); } g.down = h.dead;
  if ((g.sn = (g.sn || 0) - dt) > 0) return; const D = .2; g.sn = D;
  for (const p of g.pat) {
    const m0 = p.ids.map(i => byId.get(i)).filter(live), m = m0.filter(e => !(e.daze > G.t)); if (!m0.length) p.gone = 1; if (!m.length) { p.see = p.al = 0; for (const e of m0) e.al = 0; continue; }
    let d = 1e9, t = null; for (const u of us) for (const e of m) { const q = dist(u, e), r = q / sightOn(u); if (r < d) { d = r; t = u; } }
    const was = p.al; if (m.some(e => G.t - e.hit < .6)) p.see = 1;
    if (p.al) { if (t && d < 1.35) p.al = G.t + 5; else if (G.t > p.al) p.al = 0; }
    else { p.see = clamp(p.see + (d < 1 ? D * (d < .5 ? 2.2 : 1.1) : -D * .6), 0, 1); if (p.see >= 1) { p.al = G.t + 6; emit('spot', m[0]); if (!g.warn && !g.c) { g.warn = 1; chat('tilo', 'Sie haben uns gesehen! Zurück zwischen die Bäume!'); } } }
    if (!!was !== !!p.al) for (const e of m) { e.al = p.al ? 1 : 0; e.o = null; e.tg = 0; } if (!p.al && was) p.see = 0;
    if (p.al) { if (t && d < 1.35) { const f = m.filter(e => !e.tg && !(e.o && Math.hypot(e.o.x - t.x, e.o.y - t.y) < 90)); if (f.length) order(f, { t: 'move', x: t.x, y: t.y }); } continue; }
    if (!m.some(e => e.o)) { if (p.wait > G.t) continue; if (p.wait) { p.wait = 0; p.i = (p.i + 1) % p.path.length; order(m, { t: 'move', x: p.path[p.i][0], y: p.path[p.i][1] }); } else p.wait = G.t + 2.2; }
  }
}

/* ---------- Verbündete, greller Strahl, Corvin ---------- */
function allyTick(dt) {              // Nyra schlägt selbst mit Schatten zu und kehrt nach einem Sturz zurück
  const g = G.sg, n = nyra(); if (g.ny === undefined) return;
  if (!n) { if (!g.ny) { g.ny = G.t + 25; chat('nyra', 'Nur eine Wunde. Ich komme wieder.'); } else if (G.t > g.ny) { const b = baseOf(0); if (b) { const e = joinNyra(b.x + 110, b.y + 60); emit('tele', { x: e.x, y: e.y, s: 1 }); } } return; }
  n.ab = Math.max(0, (n.ab || 0) - dt); if (n.ab) return; const f = G.ents.filter(e => e.s === 1 && !isS(e) && live(e) && dist(e, n) < 165 && !shielded(e));
  if (f.length > 1 || (f[0] && f[0].k === 'corvin')) { n.ab = 11; for (const e of f) hurt(e, 45, 0); emit('cast', { i: 0, x: n.x, y: n.y, s: 1, r: 165 }); }
}
function beamTick(dt) {
  const g = G.sg; if (g.pts.every(p => p.k !== 'mirror' || p.done)) { g.beam = null; return; } g.beam = (g.beam + dt * .2) % 6.2832; const L = beamLen(), T = g.pts.find(p => p.k === 'spire'), n = nyra();
  for (const e of G.ents) if (!e.s && !isS(e) && live(e) && e.k !== 'nyra') { const dx = e.x - T.x, dy = e.y - T.y, d = Math.hypot(dx, dy); if (d > L || d < 60) continue; const a = Math.abs(((Math.atan2(dy, dx) - g.beam) % 6.2832 + 9.4248) % 6.2832 - 3.1416); if (a * d > 62 && a > .075) continue; if (shaded(e, n)) continue; e.glare = G.t; hurt(e, 34 * dt, 1); if (!g.burnt && e.k === 'hero') { g.burnt = 1; chat('nyra', 'Aus dem Strahl! Zwischen die Bäume oder zu mir!'); } }
}
const shaded = (e, n) => terrAt(e.x, e.y) === WOOD || (live(n) && dist(e, n) < 135) || G.zones.some(z => z.s === 0 && Math.hypot(z.x - e.x, z.y - e.y) < z.r);
function corvinTick(dt) {
  const g = G.sg, c = G.ents.find(e => e.k === 'corvin'); if (!live(c)) return; const cages = G.ents.filter(e => e.gd && isS(e)).length;
  if (cages !== g.cg) { if (g.cg !== undefined) chat(...[['aurel', 'Der Schild ist fort. Meister, hör auf damit!'], ['nyra', 'Noch ein Käfig! Der Mond wird schon heller.'], ['corvin', 'Ihr zerbrecht den Morgen!']][cages]); g.cg = cages; }
  if (Math.hypot(c.x - c.hx, c.y - c.hy) > (cages ? 240 : 420)) { c.tg = 0; c.scan = 1.5; c.o = { t: 'go', x: c.hx, y: c.hy }; }
  c.ab = Math.max(0, (c.ab || 0) - dt); const f = G.ents.filter(e => !e.s && !isS(e) && live(e) && dist(e, c) < 175); if (!c.ab && f.length) { c.ab = 9; for (const e of f) hurt(e, 38, 1); emit('cast', { i: 0, x: c.x, y: c.y, s: 0, r: 175 }); }
  if (cages) return; const q = c.hp / c.mx;
  if (g.ph === 0 && q < .66) { g.ph = 1; c.inv = G.t + 9; g.sky = { v: -1, a: G.t, b: G.t + 22 }; band(1, 2560, 700, [B, A, B, R], { ...GOLD, w: 1 }); chat('corvin', 'Seht, wie sie ist, eure Nacht! Ohne Mond, ohne Trost!'); }
  else if (g.ph === 1 && q < .33) { g.ph = 2; c.inv = G.t + 9; g.sky = { v: 1, a: G.t, b: G.t + 40 }; band(1, 2560, 1100, [B, A, B, A, K], { ...GOLD, w: 1 }); if (live(nyra())) band(0, 2300, 930, [B, R, A, B], ALLY1); chat('vael', 'Nyxgard! Vorwärts! Für die Sonne!'); }
}
function sagaSky(t) { const k = G.sg && G.sg.sky; if (!k || G.t >= k.b || Math.abs(t - G.t) > .01) return null; return k; }
function sagaHint() {                // Hinweis in der Kopfzeile, geht dem allgemeinen Text vor
  const g = G.sg; if (g.crk && g.crk.some(c => c.me && c.v > .1)) return 'Das Eis knackt! Verteile deine Einheiten.';
  if (g.pat) { if (g.pat.some(p => p.al && !p.gone)) return g.c ? 'Entdeckt! Zurück ins Dunkle, bis sie aufgeben.' : 'Entdeckt! Versteck dich zwischen den Bäumen, bis sie aufgeben.'; if (g.pat.some(p => p.see > .15 && !p.gone)) return 'Eine Streife wird aufmerksam. Zieh dich zurück.'; }
  if (g.beam !== undefined && G.t - (heroOf(G.me).glare || -9) < .5) return 'Das grelle Licht verbrennt dich! Such Schatten.'; return '';
}
