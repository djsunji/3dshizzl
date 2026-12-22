# Höhenwind und Höhenkarten (Upper Winds & Contour Charts)

`hoehenwind/` (Seitentitel «Upper Winds & Contour Charts», auf Englisch) zeigt den Stoff 050.02 (Höhenwind, thermischer Wind, Strahlströme, CAT) und die Höhenkarten aus 050.10 (Dejan, 21.12.2026). Reiter Lessons · Levels · Thermal · Jet · Flight · Quiz.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hoehenwind](https://djsunji.github.io/3dshizzl/hoehenwind/)

- Druckflächen von 850 bis 200 hPa als Relief über Europa und dem Nordatlantik, darunter dieselben Linien als Höhenkarte. Antippen setzt eine Marke: Höhe der Fläche, wahre Höhe, Temperatur mit ISA-Abweichung, Wind
- Kräfte am Luftteilchen (Druckgradient, Coriolis, Fliehkraft), geostrophischer Wind und Gradientwind im Trog und im Rücken
- Reiter Thermal: Windmast mit einem Pfeil je Niveau, thermischer Wind als Differenz zweier Pfeile, Rechts- und Rückdrehen mit der Höhe, zwei Luftsäulen (warm und kalt) mit verschiedener Dicke
- Reiter Jet: Polarfront- und Subtropenstrahlstrom als Röhren (80 und 120 kt), verschiebbarer Schnitt mit Isotachen, Isothermen und Tropopause, CAT nach der Scherung, Cirrus auf der warmen Seite als Volumenwolke, Karte mit den Zeichen der SIGWX-Karte (Pfeil, Fahnen, FL, 80-kt-Schicht, Doppelstrich, CAT-Gebiet)
- Reiter Flight: Eine A321neo folgt der Druckfläche von Algier nach Oslo und zurück oder über den Atlantik; wahre Höhe, Drift, Windkomponente und Flugzeit
- Drei Wetterlagen (Trog und Rücken, Westströmung, Kaltlufttropfen), 22 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage, dazu ein Quiz mit Zufallsfragen

## Bauen

Die Quellen liegen in `hoehenwind/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wetterfeld, Wind, Strahlströme, Scherung, Flug; `06-fragen.js` Quiz, beide auch mit `node` prüfbar; `10-basis.js` Zustand und Massstab; `20-szene.js` Bild; `25-karte.js` Karte, Windfahnen, SIGWX; `30-flaechen.js` Druckflächen; `35-strahl.js` Röhren, CAT, Cirrus, Schnitt; `40-saeule.js` Marke, Kräfte, Windmast, Luftsäulen; `50-flug.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node hoehenwind/src/build.js
```

fügt alles zu `hoehenwind/index.html` zusammen, mit dem Rahmen aus `gemeinsam/`, der A321neo aus `a321neo/src/a321-auszug.js` und den Küstenlinien aus `navigationsglobus/land.js`. Das Satellitenbild kommt beim Öffnen aus `navigationsglobus/`.

```sh
node hoehenwind/src/pruefen.js
```

prüft Wetterfeld, Wind, Strahlströme, CAT, Flüge, Quizfragen und den Aufbau der Lektionen ohne Browser.

## Hinweis

Lernmodell, nicht für die Flugplanung. Die Wetterlagen sind erfunden: Vorgegeben sind nur Bodendruck und Temperatur, daraus folgen Höhen (hydrostatisch) und Wind (geostrophisch, mit Krümmung). Höhen sind 200-fach überhöht, das Relief der Druckflächen nochmals dreifach. CAT-Schwellen nach FAA AC 00-30C (5 kt pro 1000 ft, 40 kt pro 150 Meilen), Zeichen für Strahlströme nach dem WAFS-SIGWX-Leitfaden. Die Regel «Temperatur steigt: steigen, fällt: sinken» ist eine Faustregel. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
