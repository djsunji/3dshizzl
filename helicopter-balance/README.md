# Helicopter Mass & Balance

`helicopter-balance/` (Seitentitel «Helicopter Mass & Balance», auf Englisch) zeigt Masse und Schwerpunkt beim Hubschrauber, längs und quer, und was der Steuerknüppel danach noch hergibt, mit der R44 und der H145, für das Fach 031 Mass and Balance (Dejan, 23.12.2026). Reiter Lessons · Load · Fly · Practice. Beladung und Wägung von Flächenflugzeugen stehen in `beladung/`, `waegung/` und `fracht/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/helicopter-balance](https://djsunji.github.io/3dshizzl/helicopter-balance/)

- Der Rumpf hängt unter dem Rotor: Lot, Mast, Schwerpunkt und Kräfte im Bild, die Lage folgt laufend der Beladung
- Durchsichtige Zelle mit gläserner Besatzung, Gepäck und Tanks; die Grenzen des Schwerpunkts liegen in wahrer Grösse im Hubschrauber
- Hebelarme längs und quer von der Bezugsebene zu jeder Masse, dazu das Ladeblatt
- Vorn zu schwer, hinten zu schwer, Mindestmasse des Piloten, Ballast, Rückenwind, schneller Flug: das Feld des Steuerknüppels zeigt den Weg bis zum Anschlag
- Treibstoff im Zeitraffer verbrauchen: beim Start erlaubt, mit leeren Tanks ausserhalb
- Eine Kufe tief wegen des Heckrotors, alle auf einer Seite, ausgebaute Türen, Person an der Winde der H145
- Kippender Rotorkopf der R44 und lagerloser Kopf der H145 im Vergleich
- Selber schweben mit Tasten oder Knüppel im Bild: 20 Sekunden über dem Kreis bleiben
- 26 Lektionen in sechs Gruppen; Übung «Feel» (Beladung an der Schwebelage erkennen), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `helicopter-balance/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-heli.js` Hubschrauber, Besatzung, Tanks, Winde; `42-zeichen.js` Schwerpunkt, Lot, Hebelarme, Grenzen, Kräfte, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menüs, selber schweben).

```sh
node helicopter-balance/src/build.js
node helicopter-balance/src/pruefen.js
```

`build.js` fügt alles zu `helicopter-balance/index.html` zusammen. Szene, Flugplatz und Wolken kommen aus `helikopter-leistung/src/js/` und `circling/src/js/`, das Gerüst der Diagramme aus `rotorgrenzen/src/js/`, Rahmen und gläserne Menschen (`glasmensch.js`) aus `gemeinsam/`; R44 und H145 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `r44/` und `h145/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.HBAL`: `window.HBAL_STOP = true` vor dem Laden hält die Schleife an, `HBAL.advance(s)` und `HBAL.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für die Flugvorbereitung: Es gelten Flughandbuch und Wägebericht des eigenen Hubschraubers.

- R44 II: Höchstmasse, Grenzen längs und quer, Bezugsebene, Tankinhalt und Knüppelwege aus dem [Kennblatt der EASA](https://www.easa.europa.eu/en/downloads/7929/en), Arme von Sitzen, Gepäck, Tanks und Türen aus dem [Flughandbuch, Abschnitt 6](https://robinsonheli.com/wp-content/uploads/2024/04/r44_poh_6.pdf), Mindestmasse des Piloten aus [Abschnitt 2](https://robinsonheli.com/wp-content/uploads/2024/04/r44_poh_2.pdf)
- H145 (BK117 D-3): Höchstmasse, Grenzen und Bezugsebene aus dem [Kennblatt der EASA](https://www.easa.europa.eu/lt/downloads/7941/en)
- Anzeichen eines Schwerpunkts vorn, hinten oder seitlich nach dem FAA Helicopter Flying Handbook, Kapitel 6
- Lehrwerte sind: Leermasse und Leerschwerpunkt beider Muster, alle Arme und Knüppelwege der H145, Höhe des Schwerpunkts, Moment des Rotorkopfs, Schub des Heckrotors, Rückschlagen der Rotorebene mit der Fahrt und die Trägheiten. Beim Selberfliegen dämpft eine Hilfe die Drift, Blatthebel und Pedale führt der Rechner. Ob die Motorleistung für eine Beladung reicht, rechnet das Modell nicht
