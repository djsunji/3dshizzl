# Reichweite, Flugdauer und Cost Index (Range, Endurance & Cost Index)

`reichweite/` (Seitentitel «Range, Endurance & Cost Index», auf Englisch) zeigt für die Fächer 032 Performance und 081 Principles of Flight, wie Geschwindigkeit, Höhe, Wind und Masse Reichweite und Flugdauer bestimmen (Dejan, 20.12.2026). Reiter Lessons · Range · Holding · Climb · Cost index.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/reichweite](https://djsunji.github.io/3dshizzl/reichweite/)

- Bis zu vier echte Flugzeuge (A321neo oder Dash 8-400, beide mit ATPLReady-Bemalung) fliegen nebeneinander mit der gleichen Treibstoffmenge; Tabelle oben rechts und im Menü zeigt, wer am weitesten oder am längsten kommt
- Reiter Range: Vergleich der Geschwindigkeiten (VMD, MRC, LRC, schnell bzw. beim Propeller VMP, VMD, LRC, Höchstgeschwindigkeit), der Flughöhen, des Winds und der Masse; Tafeln Widerstand (parasitär, induziert, Welle), Verbrauch mit Tangente (auch aus dem Wind), spezifische Reichweite, Höhe
- Reiter Holding: Warteschleifen über eigenen Funkfeuern; Jet am längsten bei VMD und hoch, Propeller bei VMP und tief
- Reiter Climb: Steigen mit Vx und Vy von parallelen Pisten über einen Grat; Gleiten ohne Triebwerke mit VMD (am weitesten), VMP (am längsten) und schneller, mit Wind
- Reiter Cost index: drei A321neo mit CI 0, eigenem CI und CI 999 auf der gleichen Strecke; Kosten pro NM aus Treibstoff und Zeit
- 21 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

Lernmodell mit vereinfachter Polare, Wellenwiderstand und Verbrauch (Lehrwerte, keine Herstellerdaten).

## Bauen

Die Quellen liegen in `reichweite/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` ISA, Polare, Verbrauch Jet und Turboprop, Kennzahlen VMD/VMP/MRC/LRC/ECON, Reise-, Warte-, Steig- und Gleitflug, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `driftdown/`; `22-puffwolken.js` aus `gemeinsam/`; `25-welt.js` Boden, Wolken, Pisten, Grat, Funkfeuer; `30-flieger.js` A321neo und Dash 8-400, Spuren; `40-ablauf.js` Bahnen; `45-tafeln.js` Grafiken; `60-lektionen.js`; `70-start.js`). A321neo aus `a321neo/src/a321-auszug.js`, Dash 8-400 aus `dash8-400/src/dash8-auszug.js`.

```sh
node reichweite/src/build.js
node reichweite/src/pruefen.js
```

Mit `DEBUG=1` entsteht `reichweite/debug.html` mit `window.RW` für Tests (nicht einchecken).
