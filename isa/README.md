# Normatmosphäre und Dichtehöhe (Standard Atmosphere & Density Altitude)

`isa/` (Seitentitel «Standard Atmosphere & Density Altitude», auf Englisch) zeigt die Normatmosphäre vom Meer bis in die Stratosphäre und warum eine Cessna 172 kaum steigt, wenn es heiss und hoch ist (050 Meteorology, 032 Performance; Dejan, 22.12.2026). Reiter Lessons · Air · Take-off · Practice. Stabilität und Wolken stehen in `atmosphaere/`, der Höhenmesser in `hoehenmesser/`, der Flug über den Pass in `gebirgsflug/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/isa](https://djsunji.github.io/3dshizzl/isa/)

- Luftsäule bis 82'000 ft über dem Oberengadin, im gleichen Massstab wie das Gelände: Kurven für Temperatur, Druck und Dichte, Tropopause, Ballon und ein Kasten Luft mit Teilchen. U-2, Concorde, A321neo und Cessna 172 stehen auf ihren Höhen
- Luft verändern: Temperatur, QNH und Feuchte, dazu Polarwinter und Tropen; Druckhöhe und Dichtehöhe als Linien in der Säule
- Start in Samedan (5'600 ft) auf echtem Gelände, neben derselben Cessna auf Meereshöhe in blau: Rollstrecke, 50-ft-Tor, Steigen und Talboden bis St. Moritz
- Temperatur, QNH, Feuchte, Masse, Gegenwind und Piste einstellen; die Rechnung steht Schritt für Schritt daneben; Diagramme für Höhenprofil, Steigen und Leistung
- 22 Lektionen, je mit Watch, Try it, «Exam tip» und Frage; dazu ein Übungsteil mit immer neu gerechneten Fragen

## Bauen

Die Quellen liegen in `isa/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-gelaende.js` und `27-baeume.js` Gelände; `30-objekte.js` Cessna, Bahnen und Marken; `35-wolken.js` Volumenwolken; `40-diagramme.js`; `45-saeule.js` Luftsäule; `47-kasten.js` Luftkästen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node isa/src/build.js
node isa/src/pruefen.js
```

`build.js` fügt alles zu `isa/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Flugzeuge aus ihren eigenen Ordnern. Beim Öffnen lädt die Seite `samedan-data.js` und fünf Luftbilder daneben; `isa/werkzeug/gelaende.py` holt sie neu. Für automatische Prüfungen gibt es `window.ISA3D`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Normatmosphäre nach ICAO bis 32 km. Startstrecken und Steigen nach den Tabellen im Flughandbuch der Cessna 172S (kurzer Start, 2'550 lb); einzelne Werte bei 40 °C und alles über 12'000 ft sind ergänzt. Platzdaten und Regeln (120 ft je °C, 27 ft je hPa) nach dem Pilotenbriefing des Flughafens Samedan. Lehrwerte sind der Einfluss der Masse, die Leistungskurven, die Profile für Pol und Tropen, die Flugwege und die Stärke des Abwinds. Flugzeuge, Ballon und Luftteilchen sind in der Säule vergrössert. Luftbilder: SWISSIMAGE © swisstopo. Höhen: Terrain Tiles (AWS Open Data).
