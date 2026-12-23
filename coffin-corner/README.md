# Coffin Corner: wo sich Überziehen und Machgrenze treffen (Stall Meets Mach Limit)

`coffin-corner/` (Seitentitel «Coffin Corner: Where Stall Meets Mach Limit», auf Englisch) zeigt für 081 Principles of Flight und 032 Performance, wie sich mit der Höhe das langsame und das schnelle Schütteln nähern (Dejan, 23.12.2026). Reiter Lessons · Explore · Fly · Chart · Practice. `hochgeschwindigkeit/` erklärt Machzahl und Verdichtungsstoss, `u-2a/` das Flugzeug; dieses Modell geht nur um die Grenzen des Fensters.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/coffin-corner](https://djsunji.github.io/3dshizzl/coffin-corner/)

- Speed window: hinter dem Heck steht eine gelbe Wand (zu langsam), vor der Nase eine rote (zu schnell). Der Abstand ist die Reserve in Knoten
- Envelope: ein Zelt aus Machzahl, Höhe und Lastvielfachem. Am First treffen sich die Grenzen, das Flugzeug fliegt darin an seinem Punkt
- Wing section: derselbe Zustand am Profil, mit Anstellwinkel, Überschallgebiet, Verdichtungsstoss und Ablösung
- Buffet chart: Tafel wie im Handbuch, vorwärts (Querlage zu zwei Machzahlen) und rückwärts (Machzahl zu Querlage) mit gezeichneter Ableselinie, zum Antippen
- Reiter Explore: Höhe, Machzahl, Masse, Querlage, Schwerpunkt, Temperatur, Böe und die drei Gipfelhöhen, mit A321neo und U-2A
- Reiter Fly: fünf Lagen mit Auswertung (warme Luft, Turbulenz, Windänderung, Kurve, U-2A in 70 500 ft)
- Reiter Practice: zufällige Aufgaben an der Tafel, «weiter oder enger?», 16 Prüfungsfragen
- 23 Lektionen in sechs Gruppen (Two limits, Climbing into the corner, What moves the walls, Margins and ceilings, Reading the buffet chart, Flying near the corner), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `coffin-corner/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Atmosphäre, Schüttelgrenzen, Gipfelhöhen, Flug, Aufgaben und Tafel, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` A321neo und U-2A; `35-fenster.js` die zwei Wände; `36-huelle.js` das Zelt; `38-profil.js` Flügelschnitt; `42-anzeige.js` Fahrtband, kleine Hülle, Tafel; `50-ablauf.js` Ablauf; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node coffin-corner/src/build.js
node coffin-corner/src/pruefen.js
```

`build.js` fügt alles zu `coffin-corner/index.html` zusammen und holt die A321neo aus `a321neo/`, die U-2A aus `u-2a/`, Bühne und Welt aus `warnsysteme/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` prüft ohne Browser die Grenzen, die Zahlen der Lektionen, alle Vorführungen, die fünf Aufgaben und 1500 Tafelaufgaben. `window.COFFIN` steht für Tests immer zur Verfügung.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Schüttelgrenzen, Schub, Gipfelhöhen und die Wirkung des Schwerpunkts sind plausible Lehrwerte, keine Herstellerdaten. Die 0.3 g Reserve und «frei von Schütteln bis VMO/MMO» folgen CS 25.251 und AMC 25.251(e), REC MAX und Green dot den Airbus-Heften «Safety first». Stromlinien und Ablösung am Flügelschnitt sind gezeichnet, nicht gerechnet. Die U-2A ist 2,4-mal vergrössert. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
