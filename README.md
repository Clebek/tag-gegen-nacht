# Tag gegen Nacht

Echtzeit-Strategiespiel im Browser, für Touch und Maus. Licht schadet der Nacht, Dunkelheit schadet dem Tag. Wer das Basislager des Gegners zerstört, gewinnt.

**Spielen:** https://clebek.github.io/tag-gegen-nacht/

| Ordner | Inhalt |
|---|---|
| `original/` | allein gegen den Computer, mit Kampagne, gezeichnete Grafik |
| `realistisch/` | dasselbe mit realistischer Grafik |
| `zu-zweit/` | zwei Menschen gegeneinander, gezeichnete Grafik |
| `zu-zweit-realistisch/` | dasselbe mit realistischer Grafik |
| `gemeinsam/` | was alle teilen: Karten, Computergegner, Kampagne, Musik, Schriften, Verbindung |

Es gibt keinen Bauschritt. Zum Ausprobieren auf dem eigenen Rechner genügt ein einfacher Webserver, etwa `python3 -m http.server`.

## Zu zweit

Einer eröffnet die Partie und schickt den Link. Ein Konto braucht niemand. `gemeinsam/verbindung.js` lässt die beiden Browser einander über öffentliche MQTT-Vermittler finden und verbindet sie dann möglichst direkt (WebRTC). Gelingt das nicht, etwa in manchen Mobilfunknetzen, läuft die Partie verschlüsselt über den Vermittler weiter. Die Regeln rechnet der Browser dessen, der die Partie eröffnet hat (`gemeinsam/net.js`).

Fremde Bestandteile: [LIZENZEN.md](LIZENZEN.md)
