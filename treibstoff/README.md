# Flugtreibstoff (Aviation Fuel)

`treibstoff/` (Seitentitel «Aviation Fuel», auf Englisch) zeigt den Treibstoff selbst und das sichere Betanken für das Fach 021 (Dejan, 22.12.2026). Das Treibstoffsystem im Flugzeug steht in `systeme-e195/`, der Dieselmotor in `turbolader/`; beides wird hier nicht wiederholt. Reiter Lessons · Lab · Tank · Refuel.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/treibstoff](https://djsunji.github.io/3dshizzl/treibstoff/)

- Reiter Lab: sechs Versuche auf einem Labortisch. Sorten und Farben, Dichte mit Aräometer und Waage, Flammpunkt im geschlossenen Tiegel, Dampfblasen unter der Glocke, Kältebad, Wasserprobe mit Detektor
- Reiter Tank: Stück eines Flügeltanks im Schnitt. Woher das Wasser kommt, Bakterien und Pilze, Auskühlen im Reiseflug, Eis am Öl-Wärmetauscher
- Reiter Refuel: A321neo mit Druckbetankung, Liter und Kilogramm, Überlauf, Sicherheitszonen und Fluggästen an Bord. Cessna 172 mit Erdungskabel, Zapfpistolen, Drainprobe und Start mit falschem Treibstoff
- 27 Lektionen in sieben Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `treibstoff/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne und Licht; `28-menschen.js`; `30-labor.js`; `35-tank.js`; `40-vorfeld.js`, `43-acker.js`, `45-umgebung.js` und `47-betanken.js` für den A321neo; `50-cessna.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung). Die Flugzeuge kommen beim Bauen aus den Modellen des Repos.

```sh
node treibstoff/src/build.js
node treibstoff/src/pruefen.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js` (über `gemeinsam/glas-besatzung.js`); nach Änderungen dort neu bauen.

## Hinweis

Lehrmodell, nicht für operative Zwecke. Dichte, Flammpunkt, Gefrierpunkt, Dampfdruck, Farben und Stutzenmasse folgen veröffentlichten Datenblättern und FAA-Unterlagen. Lehrwerte sind die Dampfkurven zwischen den bekannten Punkten, die Wassermengen, das Auskühlen des Tanks, das Wachstum der Bakterien, das Eis am Wärmetauscher, der Durchfluss, die Spannung ohne Erdungskabel, die Oktanzahl von Gemischen und der verkürzte Start.
