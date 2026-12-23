# Relativbewegung und Annäherung (Relative Motion & Closing Speed)

`relative-motion/` (Seitentitel «Relative Motion & Closing Speed», auf Englisch) zeigt, wann sich zwei Flugzeuge treffen, einholen oder knapp verfehlen, für das Fach 061 General Navigation (Dejan, 23.12.2026). Du bist rosa, der andere blau. Die weissen Linien verbinden beide zum gleichen Zeitpunkt: Bleiben sie parallel, ist es ein Kollisionskurs. Orange ist die Bewegung des anderen, wie du sie siehst. Reiter Lessons · Meet · Cross · Practice. Die Staffelungsregeln stehen in `staffelung/`, die Warnlogik in `tcas/`, das Kopfrechnen in `mental-maths/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/relative-motion](https://djsunji.github.io/3dshizzl/relative-motion/)

- 21 Lektionen, je mit Watch, Try it, «Exam tip» und Frage: Begegnung, Treffpunkt, Wind, Überholen, frühere Abflugzeit, Minuten dahinter, später ankommen, Annäherung in der Höhe, Relativgeschwindigkeit, feste Peilung, vorn oder hinten vorbei, kleinster Abstand, Zeit statt Meilen, früh ausweichen, drehen oder bremsen, wanderndes Gewitter, Abfangen mit Vorhalt
- Reiter Meet: beide auf einer Linie, mit Weg-Zeit-Kurve und Rechenweg
- Reiter Cross: Kreuzen, Gewitter und Abfangen, mit Verkehrsschirm
- Reiter Practice: Fragen mit immer neuen Zahlen. Bei «Judge it» schaust du nur aus dem Fenster und entscheidest, ob es knallt
- Ansichten: Übersicht, Seite, von oben, «With you» (die Kamera fliegt mit dir) und «Eyes» (Blick aus dem Fenster in echter Grösse)
- A321neo, Boeing 777-9, Cessna 172 und F/A-18C aus dem Repo über dem echten Schweizer Gelände, das Gewitter ist eine Volumenwolke

## Bauen

Die Quellen liegen in `relative-motion/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Fälle, Wege und Relativbewegung; `06-fragen.js` Übungsfragen, beide auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht und Himmel; `25-gelaende.js`; `30-flieger.js` Flugzeuge und Gewitter; `35-wolken.js`; `40-linien.js` Wege, Sichtlinien, Pfeile, Peilscheibe; `45-schirm.js` Kurve und Verkehrsschirm; `50-labor.js` Reiter Meet und Cross; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node relative-motion/src/build.js
node relative-motion/src/pruefen.js
```

`build.js` fügt alles zu `relative-motion/index.html` zusammen und nimmt Rahmen, Volumenwolken, 777-9 und F/A-18C über `gemeinsam/`, die A321neo aus `a321neo/` und die Cessna 172 aus `instrumente/`. Beim Öffnen lädt die Seite Gelände und Luftbild aus `mindesthoehen/` (`alpen-data.js`, `alpen-bild.webp`). Für automatische Prüfungen gibt es `window.RELMO`; `window.RELMO_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Alle Flüge sind erfunden, Geschwindigkeit und Wind bleiben gleich, Kurven sind Knicke ohne Radius. Höhen sind 1.8-fach überhöht, beim Fall «Climb and descend» gut 5-fach. Die Flugzeuge sind vergrössert, ausser im Blick aus dem Fenster, und fliegen im Zeitraffer. Auf einer Linie sind sie nebeneinander gezeichnet, damit man beide sieht. Die 12.5 s Reaktionszeit und der Satz zur festen Peilung stammen aus FAA AC 90-48D. 5 NM (Radarstaffelung) und 20 NM (Abstand zu starken Gewittern) sind übliche Richtwerte. Luftbild: enthält veränderte Copernicus-Sentinel-Daten, Höhen: AWS Terrain Tiles.
