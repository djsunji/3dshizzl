# Helicopter Performance: Category A mit H145

`helikopter-leistung/` (auf Englisch) zeigt, was bei einem Triebwerksausfall im Start und in der Landung passiert: Eine H145 startet auf einem Flugplatz, einem Waldlandeplatz und dem Dach eines Spitals, eine H125 zeigt die Leistungsklasse 3 (034 Flugleistung Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/helikopter-leistung](https://djsunji.github.io/3dshizzl/helikopter-leistung/)

- Entscheidungspunkt als violetter Ring: vor dem TDP zurück auf die Fläche (rot), ab dem TDP weiter (orange), bei der Landung dasselbe mit dem LDP
- Triebwerk jederzeit ausfallen lassen, Masse, Druckhöhe, Temperatur und Gegenwind einstellen; RTODR, TODR, VTOSS, Steigsegmente und Abstand zu Hindernissen rechnen mit
- Einmotoren-Stufen 30 Sekunden, 2 Minuten und dauernd, mit Marken am Triebwerksbalken und im Cockpit
- Leistungsklasse 2 mit DPATO und Expositionszeit, Klasse 3 mit Höhen-Fahrt-Diagramm und Autorotation
- Diagramme: Höhe über Strecke, Leistungskurve, Schwebemassen, Massengrenze WAT
- 20 Lektionen in fünf Gruppen; Übung «Decide» (abbrechen oder weiterfliegen), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `helikopter-leistung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `25-gelaende.js` bis `27-baeume.js` Schauplätze; `30-heli.js`; `32-wege.js` Flugwege und Punkte; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node helikopter-leistung/src/build.js
node helikopter-leistung/src/pruefen.js
```

`build.js` fügt alles zu `helikopter-leistung/index.html` zusammen. Rahmen und Wolken kommen aus `gemeinsam/`, die beiden Hubschrauber schneidet `gemeinsam/heli-auszug.js` aus den Quellen von `h145/` und `h125/`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach EU 965/2012 (CAT.POL.H) und CS-29. TDP, LDP, VTOSS, Massengrenzen, Strecken und Leistungen sind gerechnete Lehrwerte und keine Angaben aus dem Flughandbuch der H145 oder H125. Die Schauplätze sind erfunden. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
