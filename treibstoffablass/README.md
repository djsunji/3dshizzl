# Treibstoff ablassen und Landung mit Übergewicht

`treibstoffablass/` (Seitentitel «Fuel Jettison & Overweight Landing», auf Englisch) zeigt eine Boeing 777-9, die nach dem Start umkehrt und zum Landen zu schwer ist, aus 070 Operational Procedures und 032 Performance (Dejan, 22.12.2026). Reiter Lessons · Return · System · Fuel · Landing · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/treibstoffablass](https://djsunji.github.io/3dshizzl/treibstoffablass/)

- Ganzer Flug mit gerissener Frontscheibe: Treibstoff ablassen, in der Warterunde verbrennen oder sofort mit Übergewicht landen, für jedes Startgewicht von 290 bis 351 t, mit Vergleich von Zeit und Gewicht
- Ablass-System im durchsichtigen Flugzeug: drei Tanks, Pumpen, gemeinsame Leitung, Ventile, zwei Düsen; Bedienfeld mit ARM, Düsen links und rechts und «Fuel to remain»
- Treibstoffstrahl und sinkendes Band als Volumen; Höhe und Temperatur bestimmen, wie viel den Boden erreicht
- Luftraum für anderen Verkehr: 10 NM seitlich und voraus, dahinter 1.000 ft darüber oder 3.000 ft darunter
- Steiggradienten nach dem Durchstarten, mit einem und mit zwei Triebwerken
- Landung von 230 bis 351 t: Geschwindigkeit, Sinkrate und Grenze des Fahrwerks, Bremsweg, Bremsenergie, glühende Bremsen
- 25 Lektionen in sieben Gruppen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `treibstoffablass/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `25-wolken.js`; `30-objekte.js` Flugzeug, Lichter, Bremsen; `32-treibstoff.js` Strahl und Band; `37-tanks.js` Ablass-System; `39-raum.js` Staffelung, Steigflug, Flugwege; `42-ablauf.js`; `47-schilder.js`; `50-anzeige.js`; `60-lektionen.js`; `70-start.js`).

```sh
node treibstoffablass/src/build.js
node treibstoffablass/src/pruefen.js
```

`build.js` fügt alles zu `treibstoffablass/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, die Flugzeuge aus `b777-9/` und `a321neo/`, Bühne und Flugplatz aus `seitenwind/` und die Höhendaten aus `vogelschlag/`. Die drei Luftbilder lädt die Seite aus `vogelschlag/`. Für automatische Prüfungen gibt es `window.JETT`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Massen und Treibstoffmenge der 777-9 nach Boeing (777X Airport Planning, Rev. G, 2025), Übergewichtslandung nach Boeing AERO Q3/2007, Zulassung nach CS-25 (25.1001, 25.119, 25.121), Staffelung nach ICAO Doc 4444, Anteile am Boden nach dem Umweltbundesamt (2020, Ablassen aus 5.000 ft). Boeing hat für die 777-9 weder Ablassmenge noch Anfluggeschwindigkeiten veröffentlicht: Diese Werte sowie Schub, Widerstand, Bremsen, Aufteilung der Tanks und Fallzeiten sind Lehrwerte. Schalter und Restmenge von 5,2 t je Haupttank stammen von der älteren 777. In der Staffelung sind die Höhen 8-fach, beim Steigflug 3-fach gezeichnet.
