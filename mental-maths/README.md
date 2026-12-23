# Kopfrechnen für Piloten (Mental Maths for Pilots)

`mental-maths/` (Seitentitel «Mental Maths for Pilots», auf Englisch) prüft 18 Faustformeln am fliegenden Flugzeug, für das Fach 061 General Navigation (Dejan, 23.12.2026). Du rechnest im Kopf, das rosa markierte Flugzeug fliegt deine Zahl, das grüne fliegt die genaue Rechnung. Der orange Abstand am Ende ist dein Fehler. Reiter Lessons · Fly it · Rules · Practice. Die Sinkflugplanung im Detail steht in `sinkflug/`, das Winddreieck in `winddreieck/`, die Sichtnavigation in `sichtnavigation/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/mental-maths](https://djsunji.github.io/3dshizzl/mental-maths/)

- 21 Lektionen, je mit Watch, Try it, «Exam tip» und Frage: 1:60-Regel, Abstand zum VOR, Wind auf der Uhr, Vorhaltewinkel, Gegenwind, 3-Grad-Sinkrate, Top of Descent, Steigrate aus dem Gradienten, rechtzeitig ausleveln, Meilen pro Minute, TAS aus CAS, Machzahl, Schräglage und Radius der Standardkurve, Dichtehöhe, 27 ft pro hPa, Kältekorrektur, Fuss in Meter
- Zu jeder Regel: Rechenweg im Kopf, genaue Formel, wie gut sie ist und wo sie versagt; die Kurve unten links zeigt Regel und genaue Rechnung über den ganzen Bereich
- Reiter Fly it: neue Aufgabe, Zahl eintippen, das Flugzeug fliegt sie
- Reiter Rules: jede Regel mit eigenen Werten
- Reiter Practice: Fragen mit immer neuen Zahlen, auch Einheiten umrechnen; die angetippte Antwort wird geflogen
- Cessna 172 und A321neo über dem echten Schweizer Gelände

## Bauen

Die Quellen liegen in `mental-maths/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Regeln, genaue Rechnung, Flüge und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht und Himmel; `25-gelaende.js`; `30-flieger.js` Flugzeuge, Wege, Fehlerfläche; `35-wolken.js`; `40-deko.js` Piste, Winduhr, VOR, Marken; `45-kurve.js` Kurve Regel gegen genau; `50-spiel.js` Reiter Fly it und Rules; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node mental-maths/src/build.js
node mental-maths/src/pruefen.js
```

`build.js` fügt alles zu `mental-maths/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die A321neo aus `a321neo/` und die Cessna 172 aus `instrumente/`. Beim Öffnen lädt die Seite Gelände und Luftbild aus `mindesthoehen/` (`alpen-data.js`, `alpen-bild.webp`). Für automatische Prüfungen gibt es `window.MENTAL`; `window.MENTAL_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Strecken, Pisten und VOR im Bild sind erfunden, Wind und Geschwindigkeit bleiben während eines Flugs gleich, Höhen sind 1.8-fach überhöht, die Flugzeuge sind vergrössert und fliegen im Zeitraffer. Das Ausleveln rechnet mit 0.08 g (Lehrwert). «Genau» heisst: Trigonometrie und Standardatmosphäre, ohne Trägheit und Böen. Die Kältekorrektur folgt der Formel aus ICAO Doc 8168; im Betrieb gelten die Tabellen des Betreibers. Luftbild: enthält veränderte Copernicus-Sentinel-Daten, Höhen: AWS Terrain Tiles.
