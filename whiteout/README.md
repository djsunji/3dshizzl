# White-out und Brown-out (White-out & Brown-out)

`whiteout/` (Seitentitel «White-out & Brown-out», auf Englisch) zeigt, wie ein Hubschrauber bei der Landung in Schnee oder Staub die Sicht auf den Boden verliert und wie man trotzdem sicher landet oder durchstartet, für die Fächer 050 Meteorology und 082 Principles of Flight (Helicopter) (Dejan, 23.12.2026). Reiter Lessons · Fly · Practice. Wirbelring und Dynamic Rollover im Einzelnen stehen in `rotorgrenzen/`, Sinnestäuschungen allgemein in `orientierung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/whiteout](https://djsunji.github.io/3dshizzl/whiteout/)

- Zwei Orte: H125 auf einem Schneefeld in den Bergen, UH-60L in der Wüste
- Die Wolke ist ein echtes Volumen und wird gerechnet: Abwind aus Masse und Rotor, Wind am Boden, loser Schnee oder Staub, Rückführung durch den Rotor. Der weggeblasene Schnee fehlt danach am Boden
- Die Sicht vom Auge des Piloten zum Bezugspunkt entscheidet über jeden Flug
- Flaches Licht und White-out im Flug: ein ansteigender Hang, den man nicht sieht, Umkehr um 180°
- Luftströmung mit Abwind, Bodenstrahl und Rückführung, die Wolke auf Wunsch aufgeschnitten
- Sechs Untergründe (Pulver, gesetzter Schnee, Harsch, feiner Staub, grober Sand, nasser Kies), Masse, Wind und Fahrt
- Landung ohne Schweben, hoher Schwebeflug, rollende Landung und tiefer Schwebeflug im Vergleich, dazu Durchstarten und Start
- Scheinbewegung, unbemerkte Drift bis zum Umkippen, Landescheinwerfer bei Nacht, Schwebeanzeige
- Selbst landen: mit Tasten oder auf dem Handy mit Knüppel und zwei Tasten; die Wolke rechnet dabei mit
- 27 Lektionen in sechs Gruppen; Übung «Decide» (der Flug hält im entscheidenden Augenblick an), Wissen und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `whiteout/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern mit Strömung, Wolkengitter und allen Flügen, auch mit `node` prüfbar; `10-basis.js` Zustand; `25-gelaende.js` Schneefeld und Wüste; `27-natur.js` Fichten, Felsen, Hütte, Gehöft und Bezugspunkte; `30-heli.js` beide Hubschrauber und Bildschirme; `35-wolke.js` Wolke als 3D-Textur; `40-zeichen.js` Strömung, Flugweg, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Licht, Bedienung, selbst fliegen).

```sh
node whiteout/src/build.js
node whiteout/src/pruefen.js
```

`build.js` fügt alles zu `whiteout/index.html` zusammen. Die Bühne kommt aus `helikopter-leistung/src/js/`, der Baukasten für Hütte und Menschen aus `offshore-hoist/src/js/`, der Rahmen und das Rauschen der Volumenwolken aus `gemeinsam/`. H125 und UH-60L schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `h125/` und `uh-60/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.WHITE`: `window.WHITE_STOP = true` vor dem Laden hält die Schleife an, `WHITE.advance(s)` und `WHITE.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Verfahren und Begriffe nach FAA Aeronautical Information Manual 7-6-14, EASA Rotorcraft Community (Winterflug), Transport Canada Aviation Safety Letter 1/2025 und Studien der US-Streitkräfte zum Brown-out (DTIC ADA557615 und ADA509010). Masse und Rotor von H125 und UH-60L sind Musterwerte. Lehrwerte aus der eigenen Rechnung sind: wie leicht ein Untergrund aufwirbelt, Ausdehnung und Dichte der Wolke, alle Zeiten, Höhen und Fahrten, bei denen der Bezug verloren geht, die Drift und das Umkippen. Der Verlauf ist kein Ergebnis einer Strömungsrechnung (CFD). Von aussen ist die Wolke vor dem Hubschrauber dünner gezeichnet, damit man ihn sieht; aus dem Cockpit stimmt ihre Dichte. Schneefeld und Wüste sind erfunden. Massgebend sind Flughandbuch, Betriebshandbuch und die Schulung mit Fluglehrer.
