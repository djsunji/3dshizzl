# Head-up Display (Head-up Display & Synthetic Vision)

`hud/` (Seitentitel «Head-up Display & Synthetic Vision», auf Englisch) zeigt für das Fach 022 Instrumentation, wie ein Pilot durchs Head-up Display im Nebel landet und was Infrarotkamera und synthetisches Bild dazu beitragen (Dejan, 22.12.2026). Cockpit der Boeing 787-9, ILS auf Piste 14 in Zürich, echtes Gelände. Reiter Lessons · HUD · Vision · Fly. Nebel und Mindestwerte im Einzelnen stehen in `nebel/`, die Bildschirme im Cockpit in `cockpit-systeme/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/hud](https://djsunji.github.io/3dshizzl/hud/)

- Fünf Ansichten: durchs HUD, Blick nach unten auf PFD und ND, Optik von der Seite (Projektor, Combiner, Strahlen, Eyebox), von hinten und von der Seite. Ziehen zum Umschauen, Mausrad oder zwei Finger zum Vergrössern, Antippen eines Symbols zeigt seinen Namen
- Die Symbole liegen Winkel für Winkel über der Aussenwelt. Der Kopf lässt sich verschieben: gebündelt (collimated) bleiben sie auf der Piste, auf das Glas gemalt wandern sie mit
- Reiter HUD: alle 17 Symbole mit Erklärung, volle, reduzierte und Sichtflug-Anzeige, Helligkeit, Ausfall von Trägheitssystem, ILS oder Flight Director
- Reiter Vision: Infrarotbild (EVS), synthetisches Bild (SVS) oder beides (CVS) auf dem HUD, SVS auf dem PFD, Nebel, Tageszeit, Halogen- oder LED-Lampen, Anflüge CAT I, SA CAT I, CAT II und EFVS mit Entscheidung
- Reiter Fly: von Hand landen, mit Knüppel im Bild oder Pfeiltasten, mit Bewertung der Landung
- 26 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `hud/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugmechanik, Führung, Sicht, Sensorreichweite, Entscheidung und Optik, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`, `30-wolken.js`, `35-flughafen.js` Gelände, Nebel und Lichter aus `nebel/`, dazu Infrarot- und Datenbankfarben; `25-flugzeug.js` 787-9, Cockpit, Combiner, Projektor; `28-lage.js` Wetter und Sensorbilder; `40-symbole.js` HUD, PFD, ND; `50-optik.js` Kopf und Strahlen; `60-lektionen.js`; `70-start.js` Ansichten und Bedienung).

```sh
node hud/src/build.js
node hud/src/pruefen.js
```

`build.js` fügt alles zu `hud/index.html` zusammen, nimmt den Rahmen aus `gemeinsam/` und die 787-9 samt Cockpit aus `b787-9/`. Gelände und Luftbild kommen zur Laufzeit aus `luftraum/`. Für automatische Prüfungen gibt es `window.HUDX`: `window.HUDX_STOP = true` hält die Schleife an, `HUDX.frame(now, dt)` zeichnet ein Bild, `HUDX.openLesson(k, schritt)` öffnet eine Lektion.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Bildfeld (32° × 26°), Pistenlinien von 300 bis 60 ft, Flare cue, IDLE und APCH WARN nach dem Pilot Guide des Head-up Guidance System der Boeing 737; das HUD der 787 weicht in Einzelheiten ab. EVS, SVS, CVS und EFVS nach FAA AC 20-167A, Mindestwerte nach EASA Air OPS Part-SPA (SPA.LVO) für volle Anflugbefeuerung.

Die echte 787 hat für beide Piloten ein HUD, aber kein synthetisches Bild. SVS und Infrarotkamera sind hier zum Lernen ergänzt. Lehrwerte ohne Quelle sind: Grösse der Eyebox (10 × 6 × 10 cm), Abstand zum Glas (30 cm), Reichweite der Infrarotkamera im Nebel, Zeit für den Blick nach unten (2.7 s), Grenzen für APCH WARN, die vereinfachte Flugmechanik und der Knüppel (Ausschlag gleich Querlage, losgelassen Flügel gerade).
