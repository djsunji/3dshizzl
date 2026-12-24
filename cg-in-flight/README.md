# Schwerpunkt im Flug und Trimmtank (CG in Flight)

`cg-in-flight/` (Seitentitel «CG in Flight», auf Englisch) zeigt, wie der Schwerpunkt mit dem Treibstoff wandert und wie ein Trimmtank im Höhenleitwerk Treibstoff spart, für das Fach 031 Mass & Balance (Dejan, 23.12.2026). Reiter Lessons · Flight · Balance · Practice. Die Beladung am Boden steht in `beladung/` und `loadsheet/`, das Verschieben für den Überschallflug in `concorde/`, Lecks und ungleich volle Flügel in `treibstoffleck/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/cg-in-flight](https://djsunji.github.io/3dshizzl/cg-in-flight/)

- Reiter Flight: A380 mit durchsichtiger Hülle, echtem Füllstand in elf Tanks, Leitung zum Heck und Lineal in % MAC unter dem Bauch; Flug über 13 Stunden oder 10 Stunden 20, Trimmtank beim Abflug gefüllt, im Steigflug gefüllt, leer oder von Hand gepumpt, dazu ein Ausfall der Pumpen; Masse gegen Schwerpunkt, Schwerpunkt über der Zeit und der Verbrauch im Vergleich
- Reiter Balance: Schwerpunkt und Masse frei wählen; Kraft am Leitwerk, Auftrieb, Mehrverbrauch, Überziehgeschwindigkeit und die Antwort auf eine Böe, bis hinter den Neutralpunkt
- Reiter Practice: den Schwerpunkt 13 Stunden lang von Hand halten, am Schluss ein Urteil gegen den Computer; neun Arten Rechenaufgaben mit neuen Zahlen
- 23 Lektionen, je mit Watch, Try it, «Exam tip» und Frage; zum Vergleich fliegt eine A350-900 ohne Trimmtank mit

## Bauen

Die Quellen liegen in `cg-in-flight/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Tanks, Grenzen, Kräfte, Mehrverbrauch, Böe und ganzer Flug, auch mit `node` prüfbar; `10-basis.js` Zustand und Flüge; `30-flugzeug.js` Hülle, Tankfüllung, Leitungen; `36-waage.js` Lineal, Schwerpunkt und Kraftpfeile; `55-tafeln.js` Diagramme; `60-lektionen.js`; `65-uebung.js` Handflug und Aufgaben; `70-start.js`).

```sh
node cg-in-flight/src/build.js
node cg-in-flight/src/pruefen.js
```

`build.js` fügt alles zu `cg-in-flight/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und den Flugzeug-Auszug aus `gemeinsam/`, Bühne und Wolkenschicht aus `contrails/`, das Meer aus `treibstoffleck/` und die Flugzeuge aus `a380/` und `a350-900/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.CGF` (`act('prog:aft')`, `openLesson(k)`, `go('cg')`, `frame(now, dt)`), `window.CGF_STOP = true` hält die Schleife an.

## Quellen

- EASA, Musterzulassung A.110 (Airbus A380): Inhalt aller elf Tanks, höchste Massen
- Airbus, A380 Aircraft Characteristics, Bild 2-3-0: Schwerpunktgrenzen 37.8 und 29 % vorne, 44 und 41 % hinten
- aircraftsystemstech.com, Treibstoffanlage der A380: Reihenfolge der Tanks, Entlastung des Flügels, Pumpen nach vorne, Schwerkraft als Reserve
- Lernunterlagen und Pilotenforen (PPRuNe): A330 pumpt ab FL 255 nach hinten und bei FL 245 oder 35 Minuten vor dem Ziel nach vorne; A350 ohne Trimmtank
- TU Delft, Abschlussarbeit zum Schwerpunkt im Reiseflug: Grössenordnung des Mehrverbrauchs

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gilt immer das Handbuch des eigenen Flugzeugs. Lehrwerte sind: die Grenzen zwischen den Eckpunkten, das Ziel 1.5 % vor der hinteren Grenze, Pumpleistung, Verbrauch, Beladung und Leermasse, Neutralpunkt 52 %, die Kräfte, der Mehrverbrauch, die Überziehgeschwindigkeiten und die Antwort auf die Böe. Die Airbus-Zahlen der Grenzen sind als % MAC gelesen. Der Pfeil am Leitwerk ist 15-mal so gross gezeichnet wie die anderen. Die A330 fehlt im Repo, darum wird ihr Pumpen im Steigflug an der A380 gezeigt.
