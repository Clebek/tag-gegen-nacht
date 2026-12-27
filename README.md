# Tag gegen Nacht

Echtzeit-Strategiespiel im Browser, für Touch und Maus. Licht schadet der Nacht, Dunkelheit schadet dem Tag. Wer das Basislager des Gegners zerstört, gewinnt.

**Spielen:** https://clebek.github.io/tag-gegen-nacht/

| Ordner | Inhalt |
|---|---|
| `index.html`, `spiel/` | das Spiel mit gezeichneter Grafik: Kampagne, freies Spiel, zu zweit, zwei gegen zwei |
| `original/`, `zu-zweit/` | nur Weiterleitungen für alte Links |
| `realistisch/` | allein mit realistischer Grafik, für später aufgehoben und nicht verlinkt |
| `zu-zweit-realistisch/` | zu zweit mit realistischer Grafik, ebenso aufgehoben |
| `server/` | der Spielserver für gemeinsame Partien |
| `gemeinsam/` | was alle teilen: Karten, Computergegner, Kampagne, Musik, Schriften, Verbindung |

Es gibt keinen Bauschritt. Zum Ausprobieren auf dem eigenen Rechner genügt ein einfacher Webserver, etwa `python3 -m http.server`.

## Weite Karten

Drachenhorst, Dünenmeer und Krakensee sind gut doppelt so groß wie die übrigen Karten und haben eigene Bewohner. Die Karten stehen in `gemeinsam/weite.js`, die Regeln der Bewohner in `gemeinsam/wild.js`, ihre Bilder in `spiel/wild-art.js`. Jede dieser Karten hat zwei Startplätze je Seite (`starts`). Die realistischen Fassungen laden sie nicht.

## Kampagnen

„Die gestohlene Sonne“ steht in `gemeinsam/saga.js` und `gemeinsam/saga2.js`, „Nyras Weg“ in `spiel/nyra.js` (Karten, Kapitel, Regeln, Liste aller Kampagnen) und `spiel/nyra-draw.js` (Bilder). In Nyras Weg führt der Spieler die Nacht, und Gespräche können Entscheidungen enthalten. Neue Karten und Kapitel gehören immer ans Ende der Listen, damit alte Spielstände passen.

## Zu zweit

Einer eröffnet die Partie und schickt den Link. Ein Konto braucht niemand. Beide Browser verbinden sich über `gemeinsam/verbindung.js` mit einem kleinen eigenen Server bei Cloudflare, der die Nachrichten zwischen ihnen weiterreicht. Er kennt keine Spielregeln und speichert nichts. Die Regeln rechnet der Browser dessen, der die Partie eröffnet hat (`gemeinsam/net.js`).

Der Server liegt in `server/` (Cloudflare Worker mit einem Durable Object je Code). Ändert er sich, muss er einzeln neu bereitgestellt werden, etwa mit `npx wrangler deploy` in diesem Ordner. GitHub Pages tut das nicht. Er nimmt nur Verbindungen von clebek.github.io und vom eigenen Rechner an.

Fremde Bestandteile: [LIZENZEN.md](LIZENZEN.md)

### Zwei gegen zwei

Zwei Tagspieler gegen zwei Nachtspieler, auf den Karten mit `starts`. Freie Plätze und Ausgefallene übernimmt der Computer. Spieler sind 0 und 2 (Tag), 1 und 3 (Nacht); was dem zweiten Spieler einer Seite gehört, trägt `b: 1`. Der Gastgeber rechnet die Partie und vergibt die Plätze (`gemeinsam/net.js`). Eine Seite hat verloren, wenn beide Basislager gefallen sind.
