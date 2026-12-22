# Zeit, Sonnenaufgang und Dämmerung (Time, Sunrise & Twilight)

`zeit/` (Seitentitel «Time, Sunrise & Twilight», auf Englisch) zeigt UTC, Ortszeit, Zeitzonen, Datumsgrenze, Jahreszeiten, Auf- und Untergang und die Dämmerung an der drehenden Erde, für das Fach 061 General Navigation (Dejan, 22.12.2026). Reiter Lessons · Time · Sun · Year · Flight · Practice. Navigation auf der Kugel steht in `navigationsglobus/`, Jetlag und Müdigkeit im Modell dazu.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/zeit](https://djsunji.github.io/3dshizzl/zeit/)

- Reiter Time: Blick auf den Nordpol mit einem 24-Stunden-Ring aus Ortszeit (LMT), echte Zeitzonen mit Sommerzeit, Karte der Kalendertage und Datumsgrenze. Ort wählen oder auf die Erde tippen, die Umrechnung steht Schritt für Schritt daneben
- Reiter Sun: Tag, bürgerliche, nautische und astronomische Dämmerung als Bänder auf der Erde, als gläserne Himmelskuppel und vom Boden neben einer Cessna 172. Zeiten für jeden Ort und Tag, Jahresdiagramm und Tafel wie im Almanach
- Reiter Year: Umlaufbahn mit Neigung der Achse, Perihel und Aphel, Sternentag und Sonnentag, Zeitgleichung und Deklination
- Reiter Flight: Concorde London–New York (die Sonne geht im Westen auf), A350-900 Boston–Zürich (kurze Nacht), 787-9 Auckland–Honolulu und zurück über die Datumsgrenze
- Reiter Practice: Prüfungsaufgaben in sieben Arten mit immer neuen Zahlen und Lösungsweg
- 26 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `zeit/src/`: `page.html`, `base.css` und `js/` (`02-zonen.js` Zeitzonen, Orte und Datumsgrenze; `05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Erde und Linien; `25-uhr.js` Ring und Schilder; `30-umlauf.js` Umlaufbahn; `35-himmel.js` Kuppel und Horizont; `40-flug.js` Flugzeuge und Strecken; `45-tafel.js` Kurven; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node zeit/src/build.js
node zeit/src/pruefen.js
```

`build.js` fügt alles zu `zeit/index.html` zusammen und nimmt den Rahmen und die Flugzeug-Auszüge aus `gemeinsam/` (neu: `concorde-auszug.js`), dazu Concorde, A350-900, 787-9 und Cessna 172. `src/werkzeug/zonen.py` macht aus den Zonengrenzen die Karte `zonen.png` und `02-zonen.js`; das ist nur nötig, wenn sich Zeitzonen ändern. Beim Öffnen lädt die Seite Bilder aus `navigationsglobus/` und `gnss/`. Für automatische Prüfungen gibt es `window.ZEIT`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb; amtlich sind AIP und Almanach. Alle Zeiten gelten für das Jahr 2027. Sonnenstand nach Meeus, verglichen mit PyEphem auf rund eine Minute. Auf- und Untergang für den oberen Sonnenrand bei freiem Horizont auf Meereshöhe, FL 390 ohne Refraktion auf dem längeren Lichtweg. Zeitzonen nach IANA tzdata 2026f, Grenzen aus [timezone-boundary-builder](https://github.com/evansiroky/timezone-boundary-builder) (© OpenStreetMap-Mitwirkende, ODbL). Flüge auf dem Grosskreis mit fester Geschwindigkeit und gerundeten Zeiten, keine echten Flugpläne. Im Bild Sternentag/Sonnentag ist der Schritt auf der Bahn mit 24° statt 1° gezeichnet, Grössen und Abstände im Sonnensystem sind nicht massstäblich.
