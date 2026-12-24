# Lichtung und Gipfel (Confined Areas & Pinnacles)

`confined-areas/` (Seitentitel «Confined Areas & Pinnacles», auf Englisch) zeigt, wie ein Helikopter in einer Waldlichtung und auf einem Berggipfel landet und wieder herauskommt, für das Fach 070 Operational Procedures (Dejan, 24.12.2026). Reiter Lessons · Fly · Practice. Geflogen wird mit dem Robinson R44 und dem Airbus H125. Den Wirbelring im Einzelnen zeigt `rotorgrenzen/`, die Leistung `helikopter-leistung/`, den Wind im Gebirge `gebirgsflug/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/confined-areas](https://djsunji.github.io/3dshizzl/confined-areas/)

- Hohe Erkundung mit einem Vollkreis, die fünf S (Size, Shape, Surrounds, Slope, Surface), Leitungen an Masten und Schneise erkennen
- Leistung vor dem Anflug: Schweben mit und ohne Bodeneffekt nach Masse, Druckhöhe und Temperatur
- In die Lichtung: mit einem Winkel, mit zwei Winkeln, senkrecht, als Probeanflug; zu flach (das Heck trifft die Bäume) und zu schnell senkrecht (Wirbelring)
- Sichtlinie des Piloten zum Aufsetzpunkt, Abstand von Rotor und Heck zu den Bäumen, Bäume von 8 bis 26 m
- In der Lichtung: Luft hinter den Bäumen, Drehen um den Mast oder um das Heck, seitlich versetzen und drehen, ein toter Baum im Weg
- Wieder hinaus: senkrecht, zu früh nach vorn, mit Anlauf bei wenig Leistung
- Am Berg: Aufwind, Abwind und Trennlinie, steiler Anflug, Anflug unter 45°, zu tief hinter dem Gipfel mit Wegdrehen oder Weiterfliegen, halbes Luftkissen, Abflug mit Fahrt vor Höhe, Landung auf dem Grat
- Ansichten von aussen, von oben, vom Boden und aus dem Cockpit; der Pilot ist eine leere gläserne Hülle
- Selbst fliegen: in der Lichtung oder auf dem Gipfel landen, mit Tasten oder auf dem Handy mit Knüppel und zwei Tasten, mit demselben Rechenkern
- 26 Lektionen in fünf Gruppen; Übung «Decide» (der Flug hält im entscheidenden Augenblick an), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `confined-areas/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern mit Leistung, Wind, Gelände und allen Flügen, auch mit `node` prüfbar; `10-basis.js` Zustand; `25-gelaende.js` Lichtung, Gipfel und Grat mit Bodenschnitt für die Seitenansicht; `27-natur.js` Wald, Gras, Steine, toter Baum, Leitung; `30-heli.js` R44 und H125 mit Pilot; `40-zeichen.js` Flugweg, Heckspur, Luftströmung, Trennlinie, Sichtlinie, Schilder; `50-diagramme.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Bedienung, Fliegen von Hand).

```sh
node confined-areas/src/build.js
node confined-areas/src/pruefen.js
```

`build.js` fügt alles zu `confined-areas/index.html` zusammen. Szene und Wolken kommen aus `helikopter-leistung/src/js/`, der Baukasten aus `offshore-hoist/src/js/24-bau.js`, Teile von Gelände, Wald und Diagrammen aus `external-loads/src/js/`, der Rahmen, die Volumenwolken und der gläserne Mensch aus `gemeinsam/`, die beiden Helikopter schneidet das Skript aus den Quellen von `r44/` und `h125/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.CONF`: `window.CONF_STOP = true` vor dem Laden hält die Schleife an, `CONF.advance(s)` und `CONF.render(now, dt)` rechnen und zeichnen ein Bild. Dunst, Sonnenstand und die Innenverkleidung des R44 passt `build.js` für dieses Modell an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Erkundung, Anflug- und Abflugarten, Drehen um das Heck und das Fliegen am Berg nach den EHEST-Heften HE 3 «Helicopter Off Airfield Landing Sites Operations» und HE 7 «Techniques for Helicopter Operations in Hilly and Mountainous Terrain» (EASA) und dem FAA Helicopter Flying Handbook, Kapitel 10. R44 Raven II: Höchstmasse 1134 kg, Schweben bei Höchstmasse ohne Bodeneffekt bis 4500 ft und mit Bodeneffekt bis 8950 ft nach der Broschüre von Robinson; der Rechenkern trifft beide Werte. H125: Höchstmasse 2370 kg.

Lehrwerte aus der eigenen Rechnung sind: Leermasse und Leistungsgrenze der H125, das Windfeld über Wald und Berg, der Winkel der Trennlinie (2° plus 0,55° je Knoten), Flugwege, Zeiten und der Auftriebsverlust im Wirbelring. Sie sind keine Angaben aus einem Flughandbuch; massgebend sind Flughandbuch und Betriebshandbuch. Lichtung, Gipfel und Grat sind erfunden. Strömung, Trennlinie und Sichtlinie sind sichtbar gemacht, in Wirklichkeit sieht man sie nicht. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
