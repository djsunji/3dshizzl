# Wasserflugzeuge und Start vom Wasser (Seaplanes & Water Take-off)

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/seaplanes](https://djsunji.github.io/3dshizzl/seaplanes/)

`seaplanes/index.html`, Fach 081. Eine Cessna 172 auf Schwimmern startet vom Lago Maggiore: zuerst Boot, dann Wasserski, dann Flugzeug. 23 Lektionen in sechs Gruppen (Floating, Moving on the water, The take-off, Porpoising, Wind, weight and water, Landing and flying), dazu zwei freie Reiter: **Take-off lab** (Masse, Wind, Dichtehöhe, glattes Wasser, ein Schwimmer angehoben, Schwimmer ohne Stufe, mit Kurven für Schub, Widerstand und Gewichtsanteile) und **Fly** (selbst starten mit Schub und Höhenruder, mit Finger, Maus oder Tasten).

- **Ansichten:** von der Seite, unter Wasser (Schnitt durch den See neben dem rechten Schwimmer), Stufe, von vorn, von hinten, von oben, Heck und Pilot mit laufenden Instrumenten.
- **Rechnung** (`src/js/05-rechnen.js`, ohne Browser prüfbar): Auftrieb aus 36 Querschnitten je Schwimmer mit Lecks in einzelnen Kammern, Gleiten nach der Formel von Savitsky, Haften hinter der Stufe, Schub und Flügel über die Fahrt, Startlauf über die Zeit und das gefährliche Schaukeln (Porpoising) als eigene Schwingung mit unterer und oberer Grenze.
- **Gezeichnet:** Senkrechte Kräfte sind 1 m je 4000 N lang, waagrechte 1 m je 1333 N, also dreimal grösser. Gelände in natürlicher Höhe.
- **Gelände:** Lago Maggiore vor Locarno, 16 × 16 km. Luftbild SWISSIMAGE (© swisstopo), Höhen aus den freien Terrain Tiles auf AWS. `werkzeug/landschaft.py` holt beides neu und schreibt `see.webp`, `src/js/15-landschaft.js` und die Orte der Bäume und Häuser am Ufer (`src/js/16-ufer.js`, aus den Farben des Luftbilds).
- **Wasser:** Flugzeug, Bojen und Boote spiegeln sich im See (`src/js/32-spiegel.js`), die Berge über den Horizontwinkel. Am Handy ist das Spiegelbild kleiner und wird seltener neu gezeichnet.
- **Aus dem Repo:** Cessna 172 (`cessna-172/` über `propeller/src/c172-auszug.js`), Bühne aus `steuerung/`, Volumenwolken und gläserne Piloten aus `gemeinsam/`.
- **Abgrenzung:** Wasserflugzeuge sind kein eigenes Lernziel der ATPL-Theorie, das steht auch in der App. Die Kräfte dahinter gehören zu 081 und 032. Notwassern steht in `notfall/`, der Hubschrauber auf dem Wasser in `helicopter-ditching/`.
- **Lehrwerte, keine Herstellerdaten:** Form und Masse der Schwimmer (nach der üblichen Bauart, kein bestimmtes Produkt), Buckelwiderstand, Trimmwinkel und Grenzen des Schaukelns, Wirkung von glattem Wasser, Schub, Startstrecken und Windkräfte beim Rollen. Die Begegnungen mit dem Boot laufen nach einem festen Plan.

Bauen: `node seaplanes/src/build.js`, prüfen: `node seaplanes/src/pruefen.js` (399 Prüfungen). Nach Änderungen an `cessna-172/`, `propeller/src/c172-auszug.js`, `steuerung/src/js/20-szene.js` oder an `gemeinsam/` neu bauen. Für Tests steht `window.SEA` bereit: `SEA.stop = true` hält die Bildschleife an, `SEA.advance(s)` lässt Zeit vergehen, `SEA.frame(jetzt, dt)` zeichnet ein Bild, `SEA.openLesson(k, schritt)` öffnet eine Lektion, `SEA.act('kt:34')` drückt einen Knopf.
