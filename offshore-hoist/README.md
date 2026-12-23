# Helikopter offshore und Winde (Helicopter Offshore & Hoist)

`offshore-hoist/` (Seitentitel «Helicopter Offshore & Hoist», auf Englisch) zeigt, wie ein Hubschrauber auf einer Bohrinsel und auf einem Schiff landet und wie eine Winde über einem Windrad und über einem Schiff eingesetzt wird, für die Fächer 034 Performance (Helicopters) und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Fly · Practice. Kategorie A und die Leistungsklassen an Land stehen in `helikopter-leistung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/offshore-hoist](https://djsunji.github.io/3dshizzl/offshore-hoist/)

- Bohrinsel mit Helideck: D-Wert, Masse, gelber Kreis, H, Chevron, hindernisfreier Sektor 210°, begrenzter Sektor 150°, Fläche 5 : 1 unter dem Deck
- Turbulenz hinter dem Bohrturm und warmes Abgas der Turbinen, je nach Windrichtung, als Strömung und als Diagramm
- Lichter bei Nacht: grüner Rand, beleuchteter Kreis und H, rotes Blinklicht für «Deck nicht sicher»
- Anflug seitlich versetzt oder geradeaus mit Committal Point, Triebwerksausfall davor und danach, Radaranflug bis 0.75 NM mit Karte
- Start mit Rotationspunkt: Abstand zur Deckkante und Ausgesetztsein nach Masse, Wind, Temperatur und Höhe des Rotationspunkts
- Schiffsdeck mit Stampfen, Rollen und Tauchen: ruhige Phase abwarten oder hart aufsetzen
- Winde: Techniker auf das Windrad, statische Entladung, Pendel und Führungsleine (Hi-Line), Triebwerksausfall mit Person am Seil, eingehängter Haken und Seilschneider
- Winde selbst bedienen: mit Tasten oder auf dem Handy mit Knüppel und zwei Tasten, mit demselben Rechenkern
- Überleben auf See: Schwimmweste, Überlebensanzug, Rettungsinseln, Wetterminima zwischen zwei Decks
- 27 Lektionen in sechs Gruppen; Übung «Decide» (der Flug hält im entscheidenden Augenblick an), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `offshore-hoist/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `22-meer.js` See; `24-bau.js` Baukasten für Träger, Geländer und Menschen; `25-plattform.js`; `26-schiff.js` Schiff und Windrad; `30-heli.js` H145, Winde, Seil und Bildschirme; `40-zeichen.js` Sektoren, Strömung, Flugweg, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, Winde von Hand).

```sh
node offshore-hoist/src/build.js
node offshore-hoist/src/pruefen.js
```

`build.js` fügt alles zu `offshore-hoist/index.html` zusammen. Szene und Wolken kommen aus `helikopter-leistung/src/js/`, der Rahmen und die Volumenwolken aus `gemeinsam/`, die H145 schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `h145/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.OFFS`: `window.OFFS_STOP = true` vor dem Laden hält die Schleife an, `OFFS.advance(s)` und `OFFS.render(now, dt)` rechnen und zeichnen ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach EASA Air Operations SPA.HOFO, SPA.HHO und CAT.POL.H.305 bis 325 mit AMC und GM; Helideck nach ICAO Anhang 14 Band II und CAP 437 der britischen CAA; Windrad und Schiff nach den Vorgaben für Windenflächen in CAP 437; Seillänge, Hakenlast und Masse der H145 nach Airbus Helicopters. Lehrwerte aus der eigenen Rechnung sind: Lage der Entscheidungspunkte, Höhenverluste, Leistungen, Turbulenz und Abgaswärme, Bewegung des Schiffs, Pendel und Seilkraft, dazu die Grenzen 3° und 1 m/s für das Schiffsdeck. Sie sind keine Angaben aus dem Flughandbuch der H145; massgebend ist das Betriebshandbuch. D-Werte und Massen von AW139, S-92 und EH101 sind gerundet und nicht einzeln nachgeprüft. Bohrinsel, Schiff und Namen sind erfunden. Abgas und Strömung sind sichtbar gemacht, in Wirklichkeit sieht man sie nicht. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
