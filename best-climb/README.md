# Bester Steigwinkel und beste Steigrate (Best Angle & Best Rate of Climb)

`best-climb/` (Seitentitel «Best Angle & Best Rate of Climb», auf Englisch) zeigt für das Fach 032 Performance den Unterschied zwischen V<sub>X</sub> und V<sub>Y</sub>: Zwei Cessna 172S steigen nebeneinander, die eine mit dem besten Winkel, die andere mit der besten Rate (Dejan, 23.12.2026). Reiter Lessons · Race · Curves · Fly · Practice. Start- und Landestrecken kleiner Flugzeuge stehen in `klasse-b/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/best-climb](https://djsunji.github.io/3dshizzl/best-climb/)

- Rennen im Steigflug: gleicher Weg (Tor), gleiche Höhe (Fläche), eine Marke alle 10 Sekunden
- Start mit einer Stromleitung nach der Piste: V<sub>X</sub> kommt darüber, V<sub>Y</sub> nicht
- Kraftpfeile (Schub, Widerstand, Teil des Gewichts) und das Dreieck «eine Sekunde Flug»
- «Steigberg»: Steigrate über Fahrt und Höhe als Körper, bei jeder Höhe aufgeschnitten, bis V<sub>X</sub> und V<sub>Y</sub> an der absoluten Gipfelhöhe zusammentreffen
- Masse, Klappen, Höhe, Temperatur und Wind einstellbar, dazu der A321neo als Jet
- Reiter Fly: Nase selbst halten, über die Leitung und auf 1,000 ft. Reiter Practice mit immer neuen Zahlen
- 21 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `best-climb/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Schub, Widerstand, Steigen, Start, Handflug und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `40-bahnen.js` Flugzeuge, Bahnen, Leitung und Pfeile; `45-huegel.js` Steigberg; `50-anzeige.js`; `55-handflug.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten und Bedienung).

```sh
node best-climb/src/build.js
node best-climb/src/pruefen.js
```

`build.js` fügt alles zu `best-climb/index.html` zusammen und nimmt Szene, Platz und Wolken aus `klasse-b/`, Rahmen und Volumenwolken aus `gemeinsam/`, die Cessna 172 aus `cessna-172/` und den A321neo aus `a321neo/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.CLIMB`; `window.CLIMB_STOP = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für die Flugvorbereitung. Aus dem Handbuch der Cessna 172S (2550 lb): V<sub>X</sub> 62 kt auf Meereshöhe und 67 kt auf 10,000 ft, V<sub>Y</sub> 74 und 72 kt, 730 ft/min auf Meereshöhe, 56 kt am 50-ft-Punkt mit Klappen 10°. Lehrwerte sind: Schub- und Widerstandskurven, Steigraten in der Höhe und die Gipfelhöhen (das Modell kommt auf eine Dienstgipfelhöhe von rund 14,800 ft), Fahrten bei anderer Masse oder mit Klappen, das Beschleunigen nach dem Abheben und alle Zahlen des A321neo (75 t auf 10,000 ft).

Im Rennen sind die Höhen dreifach gezeichnet, beim A321neo doppelt; der Knopf «Heights in true scale» zeigt sie echt. Start, Leitung und Handflug sind immer im echten Massstab. Aus der Ferne sind die Flugzeuge grösser gezeichnet.
