# Halos, Glorien und Regenbogen (Halos, Glories & Rainbows)

`halos/` (Seitentitel «Halos, Glories & Rainbows», auf Englisch) zeigt, was Lichtringe und Bögen über eine Wolke verraten: Eiskristalle oder flüssige Tropfen (050 Meteorology; Dejan, 23.12.2026). Das meiste ist Zusatzwissen, für die Prüfung zählt vor allem: Halo heisst Eiskristalle und Cirrostratus. Reiter Lessons · Sky · Lab · Fly · Identify. Die Wolkengattungen stehen in `wolkenatlas/`, Tropfen und Kristalle im Niederschlag in `niederschlag/`, Vereisung in `vereisung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/halos](https://djsunji.github.io/3dshizzl/halos/)

- Sky: neun Erscheinungen. Eis: 22°-Halo, Nebensonnen, Zirkumzenitalbogen, Lichtsäule, Untersonne. Wasser: Hof, Regenbogen, Nebelbogen, Glorie. Sonnenhöhe, Tropfengrösse und Höhe über der Wolke sind einstellbar; die Ansicht von aussen zeigt den Weg des Lichts zum Auge, Regen- und Nebelbogen gibt es auch aus der Luft
- Lab: ein Strahl durch Tropfen oder Eiskristall, mit Winkelmesser, einzeln oder als Bündel
- Fly: mit dem A321neo auf eine Wolke zu, mit Glorie bei −8 °C und +8 °C oder Untersonne bei −43 °C. Sicht und Vereisung kommen aus der Dichte der gezeichneten Wolke
- Identify: das Licht am Himmel benennen, mit Punktzahl und Begründung
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Ringe und Bögen sind nicht aufgemalt. Die Winkelverteilung des Lichts ist gerechnet und liegt auf den Teilchen der Volumenwolke: für Tropfen nach Mie, für regellose Eiskristalle aus 30 Millionen verfolgten Strahlen, für schwebende Plättchen laufend im Browser. Darum baut sich das Bild von Nebensonnen und Säule in den ersten Sekunden auf. Kugeln als Wolken kommen nicht vor.

## Bauen

Die Quellen liegen in `halos/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Winkel, Strahl durch Tropfen und Kristall, Schatten, Vereisung, auch mit `node` prüfbar; `06-tabellen.js` Tabellen der Lichtstreuung; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Gelände; `30-flugzeug.js` A321neo und sein Schatten; `35-licht.js` Licht der Ringe als Texturen; `40-volumen.js` Wolken; `45-himmel.js` Himmel zu jeder Erscheinung; `50-linien.js` Lichtwege von aussen; `55-labor.js`; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node halos/src/build.js
node halos/src/pruefen.js
node halos/src/werkzeug/tabellen.js   # nur nach Änderungen an der Streuung, rund 5 Minuten
```

`build.js` fügt alles zu `halos/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug aus seinem eigenen Ordner. Beim Öffnen lädt die Seite Gelände und Satellitenbild aus `mindesthoehen/`. Für automatische Prüfungen gibt es `window.HALO`; `window.HALO_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Winkel, Farben und Bedingungen stützen sich auf den [Internationalen Wolkenatlas der WMO](https://cloudatlas.wmo.int/), die Grösse der Glorie auf [npj Climate and Atmospheric Science 2022](https://www.nature.com/articles/s41612-022-00312-z), die Glorie als Zeichen für flüssiges Wasser auf die [Vereisungskurse der NASA](https://aircrafticing.grc.nasa.gov/1_2_2_2.html).

Lehrwerte sind Höhe, Dicke und Tropfengrösse der gezeigten Wolken, die Stufen der Vereisung, die Schaukelbewegung der Kristalle und die Helligkeit der Ringe; in der Natur sind viele davon schwächer. Der Kernschatten von 430 m ist aus der Breite der Sonne (0,53°) und einem 4 m breiten Rumpf gerechnet. Die Ringe auf dem Schirm im Lab sind vergrössert. Das Gelände ist nicht überhöht. Satellitenbild: Copernicus Sentinel-2.

Nicht geprüft: echtes Handy und Bildrate auf einer echten Grafikkarte.
