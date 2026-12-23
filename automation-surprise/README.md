# Überraschende Automatik (Automation Surprise)

`automation-surprise/` (Seitentitel «Automation Surprise», auf Englisch) zeigt für das Fach 040 Human performance, was geschieht, wenn der Autopilot etwas anderes tut, als die Crew erwartet (Dejan, 22.12.2026, Vorschlag 13). Zwei A321neo fliegen zugleich: orange, was wirklich geschieht, blau und durchscheinend, was die Crew im Kopf hat. Das rote Band dazwischen ist die Überraschung. Reiter Lessons · Situations · Catch it · Awareness · Levels. Die Bedienung von FMA, FCU und FMS steht in `cockpit-systeme/`, Aufmerksamkeit und Gedächtnis in `informationsverarbeitung/`, die Zusammenarbeit in `crm-tem/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/automation-surprise](https://djsunji.github.io/3dshizzl/automation-surprise/)

- Reiter Situations: acht Fallen mit Auswegen. V/S statt FPA vor den Vogesen (nach Strassburg 1992, FCU-Fenster damals «−33» und heute «−3300»), Durchstart ohne TOGA (nach Melbourne 2007), Rückfall auf einen alten V/S-Wert, NAV vorgewählt und nie aktiv, Schub im Leerlauf (nach San Francisco 2013), falscher Radiohöhenmesser (nach Amsterdam 2009), falscher Wegpunkt bei Cali (nach 1995), Autopilot gibt in FL350 ab
- Tafel oben rechts: die FMA jetzt, darunter die FMA, die die Crew erwartet. Abweichende Spalten sind blau unterlegt
- Reiter Catch it: Der Plan steht in Worten da, der blaue Flug ist verborgen. Wer den Fehler sieht, drückt den Knopf; gemessen wird die Zeit. In drei von zehn Runden ist alles in Ordnung
- Reiter Awareness: die drei Stufen sehen, verstehen, vorausdenken, mit gerechnetem Blick voraus bis zum Boden. Dazu das Bild im Kopf, das ohne neuen Blick veraltet
- Reiter Levels: derselbe Flug von Hand, mit Flight director, Autopilot selected und managed. Dazu der späte Pistenwechsel, 45 s am FMS oder 5 s am Kursknopf
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `automation-surprise/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugmechanik, Betriebsarten, Situationen, FMA, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` und `25-welt.js` Licht, Himmel, Boden, Wolken; `24-gelaende-daten.js` und `26-gelaende.js` echte Höhen; `30-flugzeug.js` A321neo, Cockpit und Geist; `35-bahnen.js` Spuren und Blick voraus; `40-anzeigen.js` Bildschirme und FMA-Tafel; `50-ablauf.js` Abläufe und Spiel; `60-lektionen.js`; `70-start.js` Kameras, Bedienung).

```sh
node automation-surprise/src/build.js
node automation-surprise/src/pruefen.js
```

`build.js` fügt alles zu `automation-surprise/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo aus `a321neo/`. `pruefen.js` fliegt jede Falle ohne Eingriff, mit jedem Ausweg und ohne Fehler durch. Für automatische Prüfungen gibt es `window.AUTO`: `window.__stop = true` hält die Schleife an, `AUTO.frame(now, dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und keine Nachstellung der Unfälle: Alle Szenen zeigen das Prinzip mit einer A321neo. Lehrwerte sind Flugleistung, Reaktion der Autothrust, Zeiten bis zum Ende, die Länge des Tippens am FMS und die vereinfachte Logik der Betriebsarten. Aus grosser Entfernung sind die Flugzeuge vergrössert gezeichnet, das Gelände steht in natürlicher Höhe.

Quellen: FAA Lessons Learned zu F-GGED (Strassburg; die Verwechslung von V/S und FPA gilt dort als sehr wahrscheinlich, nicht als bewiesen), ATSB AO-2007-044 (Melbourne), Airbus Safety First zum falschen V/S-Wert beim Rückfall und zu Fehlern des Radiohöhenmessers, NTSB zu Asiana 214, Untersuchungsberichte zu Turkish 1951, American 965 und KAL 007, Parasuraman, Molloy und Singh 1993 (Überwachung und Zuverlässigkeit), EASA-Lernziele 040 03. Aus allgemeinem Fachwissen und nicht einzeln nachgeschlagen: die drei Stufen nach Endsley, der Unterschied von Startle und Surprise und das Verhalten der Autothrust nach dem Ausschalten beider Flight director.

Höhendaten: Terrain Tiles auf AWS (Mapzen/Tilezen Joerd; unter anderem SRTM und EU-DEM), auf 200 m (Vogesen) und 480 m (Cali) gerechnet.

Geprüft am Bildschirm in Computer- und Handygrösse, nicht auf einem echten Handy und ohne echte Grafikkarte.
