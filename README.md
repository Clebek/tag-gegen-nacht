# Tag gegen Nacht

Echtzeit-Strategiespiel im Browser, für Touch und Maus. Licht schadet der Nacht, Dunkelheit schadet dem Tag. Wer das Basislager des Gegners zerstört, gewinnt.

**Spielen:** https://clebek.github.io/tag-gegen-nacht/

| Ordner | Inhalt |
|---|---|
| `index.html`, `spiel/` | das Spiel mit gezeichneter Grafik: Kampagne, freies Spiel, zu zweit |
| `original/`, `zu-zweit/` | nur Weiterleitungen für alte Links |
| `realistisch/` | allein mit realistischer Grafik, für später aufgehoben und nicht verlinkt |
| `zu-zweit-realistisch/` | zu zweit mit realistischer Grafik, ebenso aufgehoben |
| `server/` | der Spielserver für Partien zu zweit |
| `gemeinsam/` | was alle teilen: Karten, Computergegner, Kampagne, Musik, Schriften, Verbindung |

Es gibt keinen Bauschritt. Zum Ausprobieren auf dem eigenen Rechner genügt ein einfacher Webserver, etwa `python3 -m http.server`.

## Weite Karten

Drachenhorst, Dünenmeer und Krakensee sind gut doppelt so groß wie die übrigen Karten und haben eigene Bewohner. Die Karten stehen in `gemeinsam/weite.js`, die Regeln der Bewohner in `gemeinsam/wild.js`, ihre Bilder in `spiel/wild-art.js`. Jede dieser Karten hat zwei Startplätze je Seite (`starts`). Die realistischen Fassungen laden sie nicht.

## Zu zweit

Einer eröffnet die Partie und schickt den Link. Ein Konto braucht niemand. Beide Browser verbinden sich über `gemeinsam/verbindung.js` mit einem kleinen eigenen Server bei Cloudflare, der die Nachrichten zwischen ihnen weiterreicht. Er kennt keine Spielregeln und speichert nichts. Die Regeln rechnet der Browser dessen, der die Partie eröffnet hat (`gemeinsam/net.js`).

Der Server liegt in `server/` (Cloudflare Worker mit einem Durable Object je Code). Ändert er sich, muss er einzeln neu bereitgestellt werden, etwa mit `npx wrangler deploy` in diesem Ordner. GitHub Pages tut das nicht. Er nimmt nur Verbindungen von clebek.github.io und vom eigenen Rechner an.

Fremde Bestandteile: [LIZENZEN.md](LIZENZEN.md)
