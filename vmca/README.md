# VMCA und ungleicher Schub (VMCA & Asymmetric Thrust)

`vmca/` (Seitentitel «VMCA & Asymmetric Thrust: Engine Failure at the Edge of Control», auf Englisch) zeigt für 081 Principles of Flight und 032 Performance, was bei einem Triebwerksausfall an der Grenze der Steuerbarkeit passiert (Dejan, 23.12.2026). Reiter Lessons · Fly · VMCA · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vmca](https://djsunji.github.io/3dshizzl/vmca/)

- Zwei Flugzeuge: Diamond DA42 (zwei Propeller, beide rechtsdrehend, linkes Triebwerk kritisch, Segelstellung) und A321neo (Strahltriebwerke, CS-25). Der Flug ist in sechs Freiheitsgraden gerechnet, mit Schub, Widerstand des toten Triebwerks, Seitenleitwerk, Schiebewinkel und Gewicht
- Im Bild: Pfeile für Schub, Widerstand, Ruderkraft und Gewichtsanteil, zwei Bögen für die Giermomente (im Gleichgewicht gleich lang), Schiebewinkel zwischen Nase und Bahn. Unter dem PFD stehen Seitenruder in Prozent und die VMCA für diesen Augenblick
- Abläufe: Ausfall im Flug mit richtiger, falscher und ohne Reaktion, langsam bis VMCA und darunter, Abfangen, Strömungsabriss vor VMCA (hoch oben, schwer), VMCG auf der Piste mit 30-ft-Grenze, Durchstarten mit einem Triebwerk (VMCL), Ausfall nach dem Abheben
- Reiter Fly: nach dem Ausfall (links oder rechts, zufällig) selbst übernehmen, mit Pedalen, Knüppel, Schubhebel, Fahrwerk und Segelstellung. Ein Hinweis nennt den nächsten Schritt, am Ende folgt eine Auswertung
- Reiter VMCA: Fahrt, Querlage, Schub, Schwerpunkt, Höhe, Masse und Propeller verstellen; Diagramm mit VMCA und Überziehfahrt
- Reiter Practice: «höher oder tiefer?» mit zwölf Bedingungen, dazu 18 Prüfungsfragen
- Ansichten: von oben, von hinten, von vorn, Seitenruder, bei der A321neo auch der Kapitänssitz
- 24 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `vmca/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugrechnung, Gleichgewicht, VMCA und VMCG, Abläufe und Pilot, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` beide Flugzeuge und Cockpit; `32-bild.js` Pfeile, Bögen, Schiebewinkel; `40-anzeigen.js` PFD, Balken, Diagramme; `50-ablauf.js` Ablauf, Handflug, Auswertung; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node vmca/src/build.js
node vmca/src/pruefen.js
```

`build.js` fügt alles zu `vmca/index.html` zusammen und holt die A321neo aus `a321neo/`, die DA42 aus `da42/`, Bühne und Welt aus `warnsysteme/`, den Knüppel aus `fly-by-wire/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` rechnet die Mindestfahrten nach, fliegt alle Abläufe mit Ausfall links und rechts ab und prüft die Lektionen. `window.VMC` steht für Tests immer zur Verfügung.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Bedingungen folgen CS 25.149, CS 25.107 und dem FAA Airplane Flying Handbook. VMCA 76 kt (DA42) und 112 kt (A321neo), VMCG, Momente und Steigraten sind Lehrwerte, keine Herstellerdaten; die Pfeile sind zwischen den zwei Flugzeugen nicht im gleichen Massstab. VMCA nie ohne Lehrperson und genug Höhe üben. Es gelten Flughandbuch und Verfahren des Betreibers.
