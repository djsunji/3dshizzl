# Fluggeschwindigkeiten (Airspeeds: IAS to Mach)

`airspeeds/` (Seitentitel «Airspeeds: IAS to Mach», auf Englisch) zeigt IAS, CAS, EAS, TAS, Groundspeed und Mach im selben Steigflug, für die Fächer 022 Instrumentation und 081 Principles of Flight (Dejan, 23.12.2026). Jede Geschwindigkeit ist ein Balken: so weit käme man damit in einer Sekunde, im selben Massstab wie das Flugzeug. Reiter Lessons · Climb · Race · Probe · Practice. Die Instrumente selbst stehen in `instrumente/`, die Atmosphäre in `isa/`, das Flugprofil in `flugprofil/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/airspeeds](https://djsunji.github.io/3dshizzl/airspeeds/)

- 21 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage: Staudruck, Einbaufehler, Kompressibilität, Dichte, Wind, Schallgeschwindigkeit, Mach, Steigen mit fester CAS und fester Mach, Crossover, ganzer Steig- und Sinkflug, VMO und MMO, Stall in der Höhe, gleiche CAS und gleiche Mach auf drei Höhen, Kopfrechnen
- Reiter Climb: CAS, Mach, TAS oder ganzen Flugplan festhalten, dann steigen oder sinken, mit Temperatur und Wind, Geschwindigkeitsband und Diagramm über die Höhe
- Reiter Race: drei A321neo auf drei Höhen fliegen eine Sekunde lang mit gleicher CAS, Mach oder TAS
- Reiter Probe: aufgeschnittenes Pitotrohr mit Luftteilchen, dazu die Druckverteilung am Rumpf und der Ort der statischen Öffnung
- Reiter Practice: 27 Fragen und sieben Arten Rechenaufgaben mit immer neuen Zahlen

## Bauen

Die Quellen liegen in `airspeeds/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Atmosphäre, Geschwindigkeiten, Crossover, Grenzen und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht, Himmel, Beschriftungen; `25-gelaende.js`; `30-objekte.js` Flugzeuge, Balken, Tore; `35-wolken.js`; `40-sonde.js` Pitotrohr; `45-statik.js` Druck am Rumpf; `50-anzeige.js` Geschwindigkeitsband und Diagramme; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node airspeeds/src/build.js
node airspeeds/src/pruefen.js
```

`build.js` fügt alles zu `airspeeds/index.html` zusammen und nimmt Rahmen, Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/`, dazu die A321neo und die Cessna 172. Beim Öffnen lädt die Seite Gelände und Luftbild aus `mindesthoehen/` (`alpen-data.js`, `alpen-bild.webp`). Für automatische Prüfungen gibt es `window.SPD`; `window.SPD_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Atmosphäre, CAS, EAS, TAS und Mach sind mit den Formeln der ISA und der kompressiblen Strömung gerechnet. Lehrwerte sind: Stallgeschwindigkeit (grösster Auftriebsbeiwert 1.45, ohne Machzahl-Einfluss), Druckverteilung am Rumpf und Fehler der statischen Öffnung, sowie die Tabelle IAS zu CAS der Cessna 172 (gerundet, nicht aus dem Handbuch abgeschrieben). VMO 350 kt und MMO .82 wie in den anderen Modellen. Das Gelände ist nicht überhöht. Luftbild: enthält veränderte Copernicus-Sentinel-Daten, Höhen: AWS Terrain Tiles.
