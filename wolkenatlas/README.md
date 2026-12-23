# Wolkenatlas (Cloud Atlas)

`wolkenatlas/` (Seitentitel «Cloud Atlas», auf Englisch) zeigt alle zehn Wolkengattungen als Volumenwolken, vom Boden, von der Seite, von oben und von innen, und was jede für einen Flug bedeutet (050 Meteorology; Dejan, 23.12.2026). Reiter Lessons · Atlas · Levels · Fly · Identify. Wie Wolken entstehen, steht in `atmosphaere/`, Kondensstreifen in `contrails/`, Gewitter im Detail in `superzelle/`, die Beobachtung in `wettermessung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/wolkenatlas](https://djsunji.github.io/3dshizzl/wolkenatlas/)

- Atlas: zehn Gattungen mit 25 Arten und Formen, am Tag und am Abend. Halo bei Cirrostratus, Sonne wie durch Mattglas bei Altostratus, Regen und Fetzen unter Nimbostratus, Mamma unter dem Amboss; dazu Kreise von 1° und 5° zum Messen der Ballen
- Levels: alle zehn auf ihrer wahren Höhe nebeneinander, mit den Stockwerken der Polargebiete, der gemässigten Breiten und der Tropen; eine Wolke antippen öffnet sie im Atlas
- Fly: mit dem A321neo durch jede Wolke, dazu ein Steigflug durch drei Stockwerke. Sicht, Vereisung und Turbulenz kommen aus der Dichte der gezeichneten Wolke an der Stelle des Flugzeugs, im Sommer oder im Winter
- Identify: Wolken bestimmen, mit Punktzahl und Begründung
- 24 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

Alle Wolken sind echte Volumenwolken: Ein Strahl läuft im Shader durch die Dichte, mit der Tiefe von Flugzeug und Gelände. Kugeln kommen nicht vor.

## Bauen

Die Quellen liegen in `wolkenatlas/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Gattungen, Stockwerke, Vereisung und Flugwege, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` Gelände, Felder und Bäume; `30-flugzeug.js`; `40-volumen.js` Rauschen, Dichte und Licht je Bauart, Schatten und Messpunkt; `45-himmel.js` Himmel zu jeder Art; `50-linien.js`; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node wolkenatlas/src/build.js
node wolkenatlas/src/pruefen.js
```

`build.js` fügt alles zu `wolkenatlas/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug aus seinem eigenen Ordner. Beim Öffnen lädt die Seite Gelände und Satellitenbild aus `mindesthoehen/`. Für automatische Prüfungen gibt es `window.CLA`; `window.CLA_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Gattungen, Arten, Stockwerke und die Angaben zu Sicht, Vereisung und Turbulenz vom Flugzeug aus stützen sich auf den [Internationalen Wolkenatlas der WMO](https://cloudatlas.wmo.int/).

Lehrwerte sind Untergrenze und Dicke der gezeigten Wolken, die Höhe der Tropopause je Region, die Dichte, die Stufen für Vereisung und Turbulenz und die Flugwege. In der Natur streuen sie stark. Der Flug durch den Cumulonimbus zeigt, warum man ihn meidet. Das Gelände ist nicht überhöht. Im Reiter Levels ist jede Schicht auf ein Stück von wenigen Kilometern zugeschnitten. Satellitenbild: Copernicus Sentinel-2.
