# Segelflug (Gliding & Speed to Fly)

`segelflug/` (Seitentitel «Gliding & Speed to Fly», auf Englisch) zeigt die beste Gleitzahl, Wind, Aufwinde und die Sollfahrt im Segelflugzeug, für das Fach 081 Principles of Flight (Dejan, 23.12.2026). Geflogen wird eine Schleicher ASK 21 über dem echten Schweizer Jura. Den Gleitflug nach einem Motorausfall zeigen `notlandung/` und `all-engines-out/`. Reiter Lessons · Polar · Flights · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/segelflug](https://djsunji.github.io/3dshizzl/segelflug/)

- 24 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage: Gleitpolare, bewegte Luft und Masse, Kreisen im Aufwind, Sollfahrt nach MacCready, Endanflug
- Tafel am Himmel: acht ASK 21 starten am selben Punkt, jede mit ihrer Fahrt. Nach einer Minute zeichnet der Schwarm selbst die Polare; Wind, Auf- und Abwind verschieben ihn, die Tangente zeigt die beste Fahrt
- Aufwind über dem Chasseron: Querlage 20 bis 60 Grad im Vergleich, Kreis zentrieren, enger und breiter Aufwind
- Rennen vom Soliat nach Montricher (28 NM) mit drei Fahrten, Delfinflug durch Auf- und Abwindfelder, Endanflug mit Wind, Reserve und Gleitreichweite
- Variometer mit MacCready-Ring, im Bild und im Cockpit
- Fly: das Rennen selbst fliegen, gegen einen Piloten, der dem Ring folgt; zwölf Tage mit verschiedenen Aufwinden
- Practice: Fragen gemischt oder nach Thema

## Bauen

Die Quellen liegen in `segelflug/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Polare, MacCready, Aufwind, Flüge und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `25-gelaende.js`; `30-ask21.js` das Flugzeug; `32-flieger.js`; `35-wolken.js` Volumenwolken; `40-tafel.js` Tafel am Himmel; `45-anzeigen.js` Vario, Brett, Profil, Polare; `50-fluege.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Schilder, Bedienung).

```sh
node segelflug/src/build.js
node segelflug/src/pruefen.js
```

`build.js` fügt alles zu `segelflug/index.html` zusammen und nimmt Rahmen, Volumenwolken und die durchsichtigen Piloten ohne Organe (`glasmensch.js`) aus `gemeinsam/`, die Bühne aus `notlandung/src/js/20-szene.js` und die Helfer für Rumpf und Flügel aus `vorflug/src/js/30-flieger.js`. Nach Änderungen dort neu bauen. Das Gelände (`jura-daten.js`, `jura-*.webp`) kommt aus `segelflug/werkzeug/gelaende.py`. Für automatische Prüfungen gibt es `window.GLIDE`; `window.GLIDE_STOP = true` hält die Schleife an.

## Zahlen und Quellen

- ASK 21: Gleitzahl 34 bei 90 km/h, geringstes Sinken 0.64 m/s bei 67 km/h, höchstens 600 kg und 280 km/h ([Wikipedia](https://en.wikipedia.org/wiki/Schleicher_ASK_21)); Überziehen 35 kt bei 470 kg und 40 kt bei 600 kg (Angaben eines Segelflugzentrums für Piloten)
- Die Polare ist eine Kurve mit zwei Termen (induzierter und schädlicher Widerstand) durch die beste Gleitzahl. Sie ergibt 127 ft/min geringstes Sinken und trifft die MacCready-Fahrten einer Endanflugtafel für die ASK 21 mit 570 kg auf 3.5 kt genau
- Gegenwind, Aufwind, Ballast, MacCready-Ring, Delfinflug und Endanflug nach dem [Glider Flying Handbook der FAA](https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/glider_handbook), Kapitel 5 und 11

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Lehrwerte sind: Stärke und Breite der Aufwinde, das Sinken daneben, die Wolkenbasis (8,200 ft), je ein Aufwind über jedem Wendepunkt, die Luft im Delfinflug und die Längsneigung. Lufträume sind nicht eingezeichnet. Das Gelände ist nicht überhöht, nur die Tafel zeigt Höhen zehnfach (steht im Bild). Aus der Ferne sind die Flugzeuge grösser gezeichnet. Luftbilder SWISSIMAGE © swisstopo und BD ORTHO © IGN; Höhen Terrain Tiles auf AWS.
