# Lasten, Ermüdung und Risse an der Zelle (Airframe Loads & Fatigue)

`struktur/` (Seitentitel «Airframe Loads & Fatigue», auf Englisch) zeigt den Stoff 021.01 (Zelle: Lasten, Bauweisen, Ermüdung und Unterhalt) aus 021 Airframe & Systems (Dejan, 21.12.2026). Reiter Lessons · Loads · Structure · Fatigue.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/struktur](https://djsunji.github.io/3dshizzl/struktur/)

- Reiter Loads: A321neo im Flug und am Boden. Lastvielfaches von −1 g bis 3,75 g, Masse und Treibstoff im Flügel regeln; der Flügel biegt sich mit, die Haut zeigt Druck (blau) und Zug (rot), Pfeile zeigen Auftrieb und Gewicht. Entlastung durch Treibstoff und Triebwerke, MZFM, Limit load und Ultimate load (× 1,5), Böen
- Reiter Structure: Prüfbank mit fünf Belastungsarten (Zug, Druck, Schub, Biegung, Torsion) und Zugversuch, aufgeschnittener Flügelkasten mit Holmen, Rippen und Stringern, Rumpftonne mit Spanten, Umfangs- und Längsspannung, runde und eckige Fenster, Aluminium, Kohlefaser und Wabenkern
- Reiter Fatigue: Druckzyklen, Riss ab dem Nietloch bis zur kritischen Länge, Rissstopper, viele kleine Risse, Korrosion, Wöhlerlinie, dazu drei Stände für Safe-life, Fail-safe und Damage tolerance mit Inspektionsplan
- 24 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `struktur/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Biegung, Rumpfdruck, Risswachstum, Wöhlerlinie und Prüfplan, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Landschaft, Wolken und Prüfhalle; `28-verformen.js` Verformung und Spannungsfarben im Shader; `30-flugzeug.js`; `40-fluegelkasten.js`; `45-rumpf.js`; `50-pruefstand.js`; `55-konzepte.js`; `60-lektionen.js`; `65-tafeln.js` Diagramme; `70-start.js` Ansichten, Schilder, Zeitleiste, Bedienung).

```sh
node struktur/src/build.js
```

holt den A321neo aus `a321neo/src/a321-auszug.js` und die Volumenwolken aus `gemeinsam/volumenwolken.js`.

```sh
node struktur/src/pruefen.js
```

prüft Rechnungen, Lektionen und die Zahlen in den Fragen ohne Browser. `window.STR` steht für automatische Prüfungen immer bereit.

## Hinweis

Lernmodell, keine Herstellerdaten und nicht für Unterhalt oder Flugbetrieb. Massen, Spannungen, Risslängen und Lebensdauern sind gerundete Lehrwerte in der Grösse einer A321neo; Verformungen des Rumpfs sind stark überhöht. Regeln nach CS-25 (25.303, 25.305, 25.337, 25.571). Unfälle: de Havilland Comet 1954 (FAA Lessons Learned), Dan-Air Boeing 707 bei Lusaka 1977, Aloha Airlines 243 1988 (NTSB). Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
