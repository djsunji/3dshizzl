# RVSM: Reduzierte vertikale Staffelung (Reduced Vertical Separation Minimum)

`rvsm/` (Seitentitel «RVSM: Reduced Vertical Separation», am Handy kurz «RVSM», auf Englisch) zeigt RVSM für die Fächer 070 Operational Procedures, 010 Air Law, 022 Instrumentation und 033 Flight Planning (Dejan, 15.12.2026). Reiter Lessons · Levels · Altimetry · Contingency. Alle Höhen im Massstab 1 : 1: 1000 ft sind 305 m, der A321neo ist 44,5 m lang.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/rvsm](https://djsunji.github.io/3dshizzl/rvsm/)

- Reiter Levels: ein Stapel Flugflächen von FL260 bis FL450 auf einer Luftstrasse über einer Wolkendecke, Ostflächen blau, Westflächen orange, Dejans A321neo rosa (über seiner Gipfelhöhe eine 787-9). Verkehr aus allen Flugzeugmodellen des Repos (A321neo, Boeing 777-9, 747-8, 787-9, 737-200, Airbus A350-900, A380, Dash 8-400 nur bis FL270), jeder Typ nur bis zu seiner Gipfelhöhe, mit Kondensstreifen und blinkenden Blitz- und Drehlichtern, in der Ferne als Flugzeugsymbol in Flugrichtung. Ansicht «Traffic around you»: alle 12,5 s kreuzt Gegenverkehr 1000 ft darüber oder darunter, beim Kreuzen in Zeitlupe. Darunter eine Wolkendecke auf FL210 mit Quellwolken, der Himmel spiegelt sich auf den Flugzeugen; die Flächen blassen nahe der Kamera aus und zeigen dort ein 1-km-Raster. Umschalten zwischen «Before RVSM» (2000 ft über FL290, 7 Flächen) und RVSM (1000 ft bis FL410, 13 Flächen), missweisender Kurs als Regler (Halbkreisregel), Tabelle der Reiseflughöhen FL250–FL510 zum Antippen, Schalter «RVSM approved» (aus: 2000 ft Schutzraum, die Flächen darüber und darunter bleiben frei), Massstab des RVSM-Luftraums FL290–FL410
- Reiter Altimetry: eigenes Flugzeug auf FL350, eine Boeing 777-9 auf FL360 kreuzt darüber (beim Kreuzen in Zeitlupe). Regler für die Höhenmesserfehler beider Flugzeuge (ASE), Autopilot und starke Turbulenz (FTE); Balken zeigen die wahre Höhe gegenüber der Fläche (TVE), ein Pfeil den wirklichen Abstand. Grafiken: Fehlerbudget ASE, FTE, TVE mit den Grenzen ±65, ±200 und ±300 ft und «Fuss je Hektopascal» über der Höhe (27 ft am Boden, 88 ft auf FL350). Ansicht «Static ports»: die Statikdruck-Abnahmen am Bug mit dem «RVSM critical area»
- Reiter Contingency, vier Abläufe mit Zeitleiste, Ereignissen und Grafik: Ausfall eines Luftdatenrechners (Höhenmesser über 200 ft auseinander, «UNABLE RVSM DUE EQUIPMENT», 2000 ft, Sinken auf FL280), Ausweichen ohne Freigabe über dem Ozean (30°, 5 NM, 500 ft, Draufsicht), Wirbelschleppe eines A380 von 1000 ft darüber (mit dem Vorfall der Challenger 604 über dem Arabischen Meer 2017) (Wirbel sinken 2,4 m/s, mit oder ohne SLOP 1,5 NM rechts) und Steigen auf FL330 gegen Verkehr auf FL340 (mit 3000 ft/min bis zuletzt TA und RA «LEVEL OFF», mit 1500 ft/min in den letzten 1000 ft kein RA), mit Höhenmessern oder Variometer samt RA-Band oben rechts
- 16 Lektionen in drei Gruppen (Why RVSM, Approval and equipment, Flying in RVSM airspace), je in Schritten Watch · Try it · Exam tip · Question

## Bauen

Die Quellen liegen in `rvsm/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Reiseflughöhen nach ICAO Annex 2, Normatmosphäre, Höhenfehler und die vier Abläufe, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bühne aus `orientierung/`; `30-objekte.js` Himmel, Wolken, Platten, Flugzeuge, Wirbel; `40-ablauf.js`; `60-lektionen.js`; `70-start.js`).

```sh
node rvsm/src/build.js
node rvsm/src/pruefen.js
```

Das Skript schneidet den A321neo aus `a321neo/src/js/` aus (`a321neo/src/a321-auszug.js`) und die übrigen Flugzeuge mit `gemeinsam/flugzeug-auszug.js` aus ihren Ordnern (`b777-9/`, `b747-8/`, `b787-9/`, `a350-900/`, `a380/`, `b737-200/`, `dash8-400/`), je als Funktion `makeB7779`, `makeB7478` usw. Die Seite baut jedes Modell erst, wenn es im Bild gross genug wird, höchstens eines je Bild; Kopien im Verkehr teilen Formen und Werkstoffe. Zum Prüfen im Browser: `window.RVSM` (Zustand, Lektionen, Ansichten).

## Flugzeuge für andere Seiten: `gemeinsam/flugzeug-auszug.js`

Schneidet das Aussenmodell einer Flugzeugseite aus ihren Quellen (Rumpf, Flügel, Leitwerk, Fahrwerk, Triebwerke; ohne Kabine, Cockpit, Systeme und Vorfeld) und gibt den Quelltext einer Baufunktion zurück. Geht für alle Seiten, deren `src/js/01-core.js` die Marken «Mathe», «const scene = new T.Scene();» und «Geometrie-Helfer» hat: heute `b747-8`, `b777-9`, `b787-9`, `a350-900`, `a380`, `b737-200` und `dash8-400`.

```js
const src = require('gemeinsam/flugzeug-auszug.js')(repo, 'b777-9', 'makeB7779');
// im Browser: const M = makeB7779(THREE, renderer, { srgb, low });
// M.ROOT (Nase nach +x, links −z), M.root (Achsen der Quelle), M.comps, M.ENG, M.poseGear(1 aus, 0 ein), M.spin(winkel)
```

Das Fahrwerk ist eingefahren. Fehlt eine Marke, bricht der Bau mit einer Meldung ab.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Grundlagen: ICAO Annex 2 (Tabelle der Reiseflughöhen), Doc 7030 und Doc 4444 (15.2 Ausweichen ohne Freigabe in ozeanischem Luftraum, 16.5 SLOP), EASA Part-SPA.RVSM und CS-ACNS, FAA AC 91-85B (Grenzen der Höhenhaltung und meldepflichtige Fehler: TVE 300 ft, ASE 245 ft, AAD 300 ft), ICAO-Unterlagen zur RVSM-Ausbildung (75 ft am Boden, 200 ft zwischen den Höhenmessern, 150 ft Überschwingen, 1500 ft/min in den letzten 1000 ft). Alle Flugzeuge fliegen mit 485 kt über Grund. Die TCAS-Logik ist vereinfacht (TA bei 48 s, RA bei 35 s wie über FL200), die Wirbel sinken gleichmässig. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
