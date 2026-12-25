// Kampagne: sechs Partien mit eigener Geschichte und eigenem Ziel.
// goal liefert [erreicht, nötig, Text]. Fällt das eigene Basislager, ist die Partie immer verloren.
const MISSIONS = [
  { name: 'Der erste Funke', me: 0, map: 0, diff: 0, first: 1e9,
    story: 'Seit hundert Jahren hat in Heliodor niemand mehr die alten Quellen berührt. Nun wird das Licht schwächer. Bring es zurück ins Tal, solange Nyxgard noch schläft.',
    task: 'Verbinde zwei Naturquellen mit Heliodor.',
    goal: () => { const b = baseOf(0); return [G.ents.filter(e => e.k === 'camp' && !e.s && e.src >= 0 && e.on && b && e.comp === b.comp).length, 2, 'Quellen am Netz']; } },
  { name: 'Drei lange Nächte', me: 0, map: 1, diff: 1, first: 50,
    story: 'Nyxgard ist erwacht. Durch die Pässe strömen Schatten, und jede Nacht bringt mehr von ihnen. Die Boten nach Süden brauchen Zeit. Gib sie ihnen.',
    task: 'Halte Heliodor drei Nächte lang.',
    goal: () => [Math.min(3, Math.floor((G.t + 5) / CYCLE.len)), 3, 'Nächte überstanden'] },
  { name: 'Der tote Wald', me: 0, map: 2, diff: 1, curse: [[860, 720], [1260, 340], [1240, 1440]],
    story: 'Drei Wälder im Seenland tragen auch am Tag kein Blatt mehr. Ein alter Fluch hält sie fest. Nur dein eigenes Licht kann ihn brechen, wenn es auf alle drei zugleich fällt.',
    task: 'Lass das Licht deiner Gebäude auf alle drei toten Wälder fallen.',
    goal: () => [G.curse.filter(c => fieldAt(0, c[0], c[1]) > 0).length, 3, 'Wälder im Licht'] },
  { name: 'Der Steinhirsch', me: 0, map: 0, diff: 1, shield: true,
    story: 'In der Mitte des Tals schläft ein Wesen, das älter ist als Tag und Nacht. Es folgt nur dem, der es bezwingt. Ein Schild aus Schatten schützt Nyxgard. Erst wenn der Steinhirsch bezwungen ist, zerbricht er.',
    task: 'Bezwinge den Steinhirsch und zerstöre ein Lager der Nacht.',
    goal: () => [(G.tamed ? 1 : 0) + (G.razed.camp > 0 ? 1 : 0), 2, G.tamed ? 'Jetzt ein Lager zerstören' : 'Bezwinge den Steinhirsch'] },
  { name: 'Die andere Seite', me: 1, map: 1, diff: 1,
    story: 'In Nyxgard erzählt man die Geschichte anders. Hier war die Nacht zuerst da, still und voller Sterne, bis die Lichter kamen und alles verbrannten. Heute führst du sie an.',
    task: 'Spiele die Nacht und zerstöre sechs Gebäude des Tages.',
    goal: () => [Math.min(6, G.razed.camp + G.razed.tower), 6, 'Gebäude zerstört'] },
  { name: 'Die letzte Dämmerung', me: 0, map: 2, diff: 1, strong: true,
    story: 'Alle Quellen, alle Wälder, alle Wege führen hierher. Nyxgard hat seine ganze Kraft gesammelt. Wenn die Sonne heute untergeht, soll sie auch wieder aufgehen.',
    task: 'Zerstöre das verstärkte Nyxgard.',
    goal: () => [0, 1, 'Zerstöre Nyxgard'] }
];
