# Leistung kleiner Flugzeuge, Klasse B (Light Aircraft Performance, Class B)

`klasse-b/` (Seitentitel «Light Aircraft Performance, Class B», auf Englisch) zeigt für das Fach 032 Performance, wie viel Bahn eine Cessna 172S für Start und Landung braucht und was die Vorschrift verlangt (Dejan, 22.12.2026). Reiter Lessons · Take-off · Landing · Practice · Info. Klasse A mit V1 steht in `startstrecken/`, verschneite und vereiste Pisten in `pistenzustand/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/klasse-b](https://djsunji.github.io/3dshizzl/klasse-b/)

- Kurze Bahn mit Belag oder Gras, trocken oder nass, Neigung bis 3 %, Stopway, Clearway und einer Baumreihe hinter dem Ende. Start, Abbruch bei halber Bahn und Landung laufen auf der Zeitleiste
- Farbiger Balken neben der Bahn: Handbuchwert, Höhe und Temperatur, Wind, Gras, Gefälle, Sicherheitsfaktor, jeder Zuschlag so lang wie in Wirklichkeit
- Blasse zweite Cessna zum Vergleich (Meereshöhe, leichter, Belag, ohne Wind, V<sub>Y</sub> statt V<sub>X</sub>)
- Reiter Take-off und Landing: alle Bedingungen einstellbar, Rechnung Schritt für Schritt, Ausschnitt aus der Handbuchtabelle, höchste erlaubte Masse
- 19 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Reiter Practice mit Rechenfragen und immer neuen Zahlen

## Bauen

Die Quellen liegen in `klasse-b/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Tabellen, Faktoren, Abläufe und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht, Himmel, Gelände; `25-platz.js` Bahn, Bäume, Gebäude, Windsack, Gras; `30-objekte.js` Cessna, Instrumente, Balken und Zeichen; `35-wolken.js`; `40-ablauf.js`; `50-anzeige.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten und Bedienung).

```sh
node klasse-b/src/build.js
node klasse-b/src/pruefen.js
```

`build.js` fügt alles zu `klasse-b/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 aus `cessna-172/`. Für automatische Prüfungen gibt es `window.CLSB`; `window.CLSB_STOP = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für die Flugvorbereitung. Strecken nach dem Handbuch der Cessna 172S (Short Field, 2550 lb und 2200 lb), Faktoren nach EASA Part-CAT CAT.POL.A.305, .330, .335 und .340 mit AMC und GM. Lehrwerte sind: Umrechnung auf andere Massen, Landestrecke bei weniger als 2550 lb, Verlängerung bei zu hoher Fahrt oder Höhe, Bremswirkung beim Abbruch, Steigen nach 50 ft und die Baumreihe (15 m hoch, 120 m nach dem Bahnende). Die Kontrolle «70 % der Abhebefahrt bei halber Bahn» ist gute Praxis und keine Vorschrift.
