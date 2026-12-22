# Hydraulik-Bauteile (Hydraulic Components)

`hydraulik/` (Seitentitel «Hydraulic Components», auf Englisch) zeigt die Bauteile einer Flugzeughydraulik aufgeschnitten und in Funktion, für das Fach 021 Airframe & Systems (Dejan, 22.12.2026). Reiter Lessons · Supply · Valves · Actuators · Circuit. Die Hydraulik eines ganzen Flugzeugs mit PTU und RAT steht in `systeme-e195/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hydraulik](https://djsunji.github.io/3dshizzl/hydraulik/)

- Die Farbe der Flüssigkeit zeigt den Druck (blau 0, violett 1000, rosa 2000, rot 3000 psi), weisse Pfeile zeigen den Fluss
- Reiter Supply: Taumelscheibenpumpe mit neun Kolben, Druckregler, Magnetventil und Sollbruchstelle, Zahnradpumpe mit Umschaltventil, Behälter mit Standrohr und Kavitation, drei Arten Druckspeicher
- Reiter Valves: Rückschlag-, Überdruck-, Wähl-, Wechsel-, Prioritäts- und Druckminderventil, Sicherung, Filter mit Umgehung und Drossel
- Reiter Actuators: Gesetz von Pascal, Dichtungen und Flüssigkeiten, drei Arten Zylinder, Servosteuerung vom Knüppel zum Querruder mit und ohne Druck
- Reiter Circuit: alle Teile in einem Kreislauf, mit Pumpenausfall, klemmendem Regler und Leck
- 30 Lektionen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `hydraulik/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Pumpenkennlinie, Speicher, Druckstoss, Ventile, Zylinder und Kreislauf, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht und Schilder; `25-formen.js` und `28-bauteile.js` Grundformen; `29-optik.js` Oberflächen von Flüssigkeit, Schnittflächen und Guss, Werkbank und Schautafel; `30-oel.js` Flüssigkeit, Schnittgehäuse, Federn und Pfeile; `35-pumpe.js`; `40-speicher.js`; `45-ventile.js`; `50-aktuator.js`; `55-kreislauf.js`; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node hydraulik/src/build.js
node hydraulik/src/pruefen.js
```

`build.js` fügt alles zu `hydraulik/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Für automatische Prüfungen gibt es `window.HYD3D`: `HYD3D.hold(true)` hält die Schleife an, `HYD3D.step(dt, n)` rechnet weiter.

## Hinweis

Lernmodell, nicht für Flugbetrieb oder Unterhalt. Die Bauteile sind vereinfacht und keinem Hersteller nachgebaut. Lehrwerte sind: Fördermenge 140 l/min, Einschaltdruck 2600 psi, Einstellwerte der Ventile, Flüssigkeit pro Bremsung, Druckstoss 4400 psi, Kavitationsgrenze und Kolbenflächen.
