# Feuermelder und Löschanlagen (Fire Detection & Extinguishing)

`brandschutz/` (Seitentitel «Fire Detection & Extinguishing», auf Englisch) zeigt Feuerschleifen, Rauchmelder und Löschflaschen aufgeschnitten und in Funktion, für das Fach 021 Airframe & Systems (Dejan, 22.12.2026). Reiter Lessons · Heat · Smoke · Bottles · System. Das Vorgehen der Crew steht in `systeme-e195/`, `triebwerksstart/` und `notfall/`, die Feuerwehr am Boden in `feuerwehr/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/brandschutz](https://djsunji.github.io/3dshizzl/brandschutz/)

- Reiter Heat: Bimetallschalter und Thermoelement im Vergleich, elektrische Schleife mit Salz- oder Thermistorkern samt Drahtbruch, Kurzschluss und Kapazität, Gasschleife mit Helium, Wasserstoffkern, Alarm- und Überwachungsschalter, Doppelschleife mit UND-Logik
- Reiter Smoke: Streulicht- und Ionisationsmelder mit Schwelbrand, Flammen, Staub und Nebel, Toilette mit Abfalleimer, der sich selbst löscht
- Reiter Bottles: Löschflasche mit Zündpatrone, Berstscheibe, Schmelzsicherung, roter und gelber Scheibe, Druck nach Temperatur, Handlöscher
- Reiter System: LEAP-1A des A321neo mit Feuerzonen, Schleifen und Flaschen im Pylon, zwei Flaschen für zwei Triebwerke mit Feuerpanel zum Selberdrücken, Frachtraum mit schneller und langsamer Flasche
- 26 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `brandschutz/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Melder, Logik, Flaschen und Konzentrationen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `25-formen.js`, `28-bauteile.js` und `29-optik.js` Licht, Grundformen und Oberflächen aus `hydraulik/`; `30-schnitt.js` Schnittgehäuse, Lampen und Schilder; `35-flammen.js` Flammen, Rauch und Löschmittel als Volumen; `40-hitze.js`; `45-rauch.js`; `50-flasche.js` Flaschen, Zweitriebwerkssystem und Frachtraum; `55-triebwerk.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node brandschutz/src/build.js
node brandschutz/src/pruefen.js
```

`build.js` fügt alles zu `brandschutz/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und das Triebwerk aus `a321neo/leap1a-geo.js`. Für automatische Prüfungen gibt es `window.FIRE3D`: `FIRE3D.hold(true)` hält die Schleife an, `FIRE3D.step(dt, n)` rechnet weiter.

## Quellen

- CS-25 der EASA: 25.854 (Toiletten), 25.858 (Frachtraum, Anzeige innert einer Minute), 25.1199, 25.1203 und AMC 25.851(b) (5 % und 3 % im Frachtraum, Schutzzeit mit 15 Minuten Reserve)
- FAA: Aviation Maintenance Technician Handbook – Powerplant, Kapitel 9; Fire Safety Branch zu Halon 1301 (6 % während 0,5 s) und zum Abfalleimer der Toilette (rund 79 °C)
- EASA zu den Fristen für Halon (Verordnung (EU) Nr. 744/2010): Handlöscher Ende 2025 bestätigt; Toiletten Ende 2020 sowie Triebwerk, APU und Frachtraum Ende 2040 aus einer schlecht lesbaren Fassung der Tabelle

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Die Bauteile sind vereinfacht, nicht im gleichen Massstab und keinem Hersteller nachgebaut. Lehrwerte sind: Alarmtemperaturen und Widerstände der Schleifen (230 °C, 100 Ω), Gasdrücke, Schwellen der Rauchmelder, Schmelztemperatur der Flaschensicherung (96 °C), Grenze für zu wenig Druck (250 psi), Durchlüftung und Löschmittelmenge im Triebwerk, Undichtheit und Schutzzeit des Frachtraums (2 h 44 min), der zeitliche Ablauf in der Toilette sowie Druck und Sprühzeit des Handlöschers.
