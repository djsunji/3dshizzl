# Sinkflugplanung (Descent & Glide Path Planning)

`sinkflug/` (Seitentitel «Descent & Glide Path Planning», auf Englisch) zeigt, wo der Sinkflug beginnt und wie man ihn im Kopf rechnet, für die Fächer 033 Flight Planning und 061 General Navigation (Dejan, 22.12.2026). Eine A321neo sinkt über die echten Alpen nach Zürich, Piste 34. Reiter Lessons · Fly · Calculate · Practice. Das ganze Flugprofil steht in `flugprofil/`, der leise Sinkflug (CDO) in `laerm/`, die Mindesthöhen in `mindesthoehen/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sinkflug](https://djsunji.github.io/3dshizzl/sinkflug/)

- 23 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage: Top of Descent, 3-Grad-Regel, Meilen zum Bremsen, Sinkrate aus der Groundspeed, Wind, Mach und CAS, Geschwindigkeit, Gewicht und Enteisung, zu hoch, zu tief, Berge, Abkürzung, Höhenfenster, falscher Gleitpfad, stabil auf 1,000 ft
- Sollweg (grün) und geflogener Weg (rosa, orange zu hoch, blau zu tief) im Gelände und im Höhenprofil unten im Bild
- Reiter Fly: Aufgabe mit Flughöhe, Wind und Gewicht, selbst sinken mit Leerlauf, 1,000 ft/min, Geschwindigkeit, Bremsklappen und Fahrwerk, danach Vergleich mit dem idealen Weg
- Reiter Calculate: Top of Descent, Punkt in einer Höhe überfliegen, Sinkrate, je mit Rechenweg und passendem Bild
- Reiter Practice: 22 Fragen und Rechenaufgaben mit immer neuen Zahlen

## Bauen

Die Quellen liegen in `sinkflug/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Strecke, Atmosphäre, Sinkprofil, Flüge und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht und Himmel; `25-gelaende.js`; `30-objekte.js` A321neo, Wege, Marken; `32-bahn.js` Piste, Gleitpfad, Höhenfenster, Mindesthöhen, Wind; `35-wolken.js`; `40-profil.js` Höhenprofil; `45-spiel.js` Reiter Fly; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node sinkflug/src/build.js
node sinkflug/src/pruefen.js
```

`build.js` fügt alles zu `sinkflug/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/` und die A321neo aus `a321neo/`. Beim Öffnen lädt die Seite Gelände und Luftbild aus `mindesthoehen/` (`alpen-data.js`, `alpen-bild.webp`). Für automatische Prüfungen gibt es `window.DESC`; `window.DESC_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Strecke, Wegpunkte, Höhenfenster und Mindesthöhen sind erfunden (Mindesthöhen aus dem Gelände gerechnet), Höhen sind 2.2-fach überhöht, das Flugzeug ist vergrössert. Widerstand, Leerlaufschub und Verbrauch der A321neo sind Lehrwerte, keine Herstellerdaten. Faustregeln (3 NM je 1,000 ft, 1 NM je 10 kt, 5 × Groundspeed, 10 % je 40 kt Wind) sind Näherungen. Rechenweg des Flugrechners und Tor auf 1,000 ft nach Airbus «Safety First», Einfluss von Gewicht und Geschwindigkeit nach Unterlagen von ICAO und Airbus zum CDO, falsche Gleitpfade nach dem niederländischen Untersuchungsrat (OVV). Luftbild: enthält veränderte Copernicus-Sentinel-Daten, Höhen: AWS Terrain Tiles.
