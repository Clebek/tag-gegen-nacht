# Tag gegen Nacht

Echtzeit-Strategiespiel im Browser, für Touch und Maus. Licht schadet der Nacht, Dunkelheit schadet dem Tag. Wer das Basislager des Gegners zerstört, gewinnt.

**Spielen:** https://clebek.github.io/tag-gegen-nacht/

| Ordner | Inhalt |
|---|---|
| `original/` | allein gegen den Computer, mit Kampagne, gezeichnete Grafik |
| `realistisch/` | dasselbe mit realistischer Grafik, für später aufgehoben und von der Startseite aus nicht verlinkt |
| `zu-zweit/` | zwei Menschen gegeneinander, gezeichnete Grafik |
| `zu-zweit-realistisch/` | zu zweit mit realistischer Grafik, ebenso aufgehoben |
| `server/` | der Spielserver für Partien zu zweit |
| `gemeinsam/` | was alle teilen: Karten, Computergegner, Kampagne, Musik, Schriften, Verbindung |

Es gibt keinen Bauschritt. Zum Ausprobieren auf dem eigenen Rechner genügt ein einfacher Webserver, etwa `python3 -m http.server`.

## Zu zweit

Einer eröffnet die Partie und schickt den Link. Ein Konto braucht niemand. Beide Browser verbinden sich über `gemeinsam/verbindung.js` mit einem kleinen eigenen Server bei Cloudflare, der die Nachrichten zwischen ihnen weiterreicht. Er kennt keine Spielregeln und speichert nichts. Die Regeln rechnet der Browser dessen, der die Partie eröffnet hat (`gemeinsam/net.js`).

Der Server liegt in `server/` (Cloudflare Worker mit einem Durable Object je Code). Ändert er sich, muss er einzeln neu bereitgestellt werden, etwa mit `npx wrangler deploy` in diesem Ordner. GitHub Pages tut das nicht. Er nimmt nur Verbindungen von clebek.github.io und vom eigenen Rechner an.

Fremde Bestandteile: [LIZENZEN.md](LIZENZEN.md)
