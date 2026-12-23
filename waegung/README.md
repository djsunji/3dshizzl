# Aircraft Weighing & Standard Masses: Flugzeug auf der Waage (031)

Wie eine Cessna 172 auf drei Waagen und ein Airbus A321neo auf Böcken gewogen werden, was das Ergebnis verfälscht und woher die Standardmassen für Fluggäste, Crew und Gepäck kommen. Beladung, Schwerpunkt und Trimmung stehen in `beladung/`, Fracht und Bodenlast in `fracht/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/waegung](https://djsunji.github.io/3dshizzl/waegung/)

- Reiter Weigh: Cessna 172 in der Halle mit Lineal, Lot und drei Waagen. Treibstoff, Werkzeug, fehlender Sitz, Schmutz, Keile, Bugfederbein und offenes Tor ändern die Anzeigen, das Wägeblatt rechnet mit. Dazu ein ganzer Ablauf vom Putzen bis zur leeren Masse, der A321neo auf Böcken mit Kraftmessdosen und eine Flotte mit der Grenze von ± 0,5 %
- Reiter People: 2000 Fluggäste gehen einzeln über die Waage, jeder wird ein Klotz im Diagramm. Kleine und grosse Gruppen, Rugbyteam, Schulklasse, die Verwechslung von «Miss» 2020 und aufgegebenes Gepäck
- Reiter Practice: zehn Arten von Prüfungsrechnungen mit immer neuen Zahlen
- 22 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `waegung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wägung, Böcke, Flotte, Stichproben und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` Cessna 172 und A321neo; `40-halle.js` Halle, Waagen, Böcke, Pfeile; `45-gate.js` Personenwaage, Diagramm, Gepäckband, Flottentafel; `50-ablauf.js` Ablauf, Leute und Licht; `60-lektionen.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node waegung/src/build.js
node waegung/src/pruefen.js
```

`build.js` fügt alles zu `waegung/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`, die Flugzeuge aus `cessna-172/` und `a321neo/`, Licht, Vorfeld, Wolken und Leute aus `unfall/`. Für automatische Prüfungen gibt es `window.WAAGE`: `WAAGE.frame(t)` zeichnet genau ein Bild und hält die Schleife an.

## Hinweis

Lernmodell, nicht zum Wägen oder Beladen eines Flugzeugs.

Aus Vorschriften und Handbüchern:

- Standardmassen, Fristen von 4 und 9 Jahren, ± 0,5 %, Zahl der zu wägenden Flugzeuge und Stichproben: Air OPS CAT.POL.MAB.100 mit AMC und GM (EASA, Easy Access Rules)
- Bockpunkte des A321neo: Airbus, Aircraft Characteristics A321, Kapitel 2-14
- Datum und Schwerpunktgrenzen der Cessna 172S: Flughandbuch. Vorgehen beim Wägen: Handbuch der Cessna 172RG und CASA
- «Miss»: AAIB-Bericht zur Boeing 737-800 G-TAWG, 21. Juli 2020

Lehrwerte sind: die drei Anzeigen und die leere Masse der Cessna, Höhe ihres Schwerpunkts, Auftrieb im Wind, Massen und Orte von Werkzeug, Sitz, Schmutz, Keilen und Umbauten, leere Masse und Schwerpunkt des A321neo, die Drift der Flotte, die Streuung der Massen von Fluggästen und Koffern sowie die Massen in den Gruppen.
