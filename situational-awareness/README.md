# Lagebewusstsein (Situational Awareness)

`situational-awareness/` (Seitentitel «Situational Awareness», auf Englisch) zeigt für das Fach 040 Human performance, was die Crew glaubt und was wirklich geschieht, nebeneinander und zur selben Sekunde (Dejan, 23.12.2026, Vorschlag 19). Blau und durchscheinend ist das Bild im Kopf, orange die Wirklichkeit. Reiter Lessons · Cases · Crew · Freeze · Practice. Überraschungen durch den Autopiloten stehen in `automation-surprise/`, Aufmerksamkeit und Gedächtnis in `informationsverarbeitung/`, die Zusammenarbeit in `crm-tem/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/situational-awareness](https://djsunji.github.io/3dshizzl/situational-awareness/)

- Reiter Cases: vier wirkliche Flüge. Eastern 401 (die Lampe), Comair 5191 (die falsche Piste), TWA 514 (der Bergrücken), Air Canada 759 (die Lichterreihe). Die Lücke zwischen beiden Bildern wird gemessen. Wer selbst einen Gegencheck auslöst, sieht, ob er noch gereicht hätte
- Ansichten: Seite, dahinter, von oben, Cockpit mit zwei durchsichtigen Piloten und ihren Blicken. Beide Bilder nebeneinander, einzeln oder ineinander
- Hilfslinien nach den drei Stufen: aus, verstehen (freigegebene Höhe, Pistenachse), vorausdenken (die nächsten Sekunden)
- Reiter Crew: Sechs Dinge ändern sich, jeweils nur ein Pilot merkt es. Schweigende Crew, sprechende Crew oder selber ansagen
- Reiter Freeze: 22 s fliegen, dann wird das Bild dunkel, und es kommt zu jeder Stufe eine Frage
- 22 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Dazu 22 Fragen im Reiter Practice

## Bauen

Die Quellen liegen in `situational-awareness/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flüge, Bild im Kopf, Crew, Standbild, Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `22-welten.js` vier Schauplätze, Lichter, Wolken; `24-gelaende-daten.js` echte Höhen; `30-flugzeug.js` A321neo, Geist, wartende Flugzeuge, Cockpit; `40-bild.js` Bildteilung, Linien, Kameras; `45-anzeige.js` Bildschirme; `60-lektionen.js`; `65-uebung.js`; `70-start.js`).

```sh
node situational-awareness/src/build.js
node situational-awareness/src/pruefen.js
```

`build.js` fügt alles zu `situational-awareness/index.html` zusammen. Rahmen, Volumenwolken und die durchsichtigen Menschen (`glasmensch.js`) kommen aus `gemeinsam/`, Licht und Himmel aus `stabilised-approach/`, die Flugzeuge aus `a321neo/` und `b787-9/`. `pruefen.js` fliegt jeden Fall ohne Check und mit Check zu 40 Zeitpunkten und prüft 1'499 Standbilder. Das Gelände holt `werkzeug/gelaende.py`. Für automatische Prüfungen gibt es `window.SITA`; `SITA_STOP = true` hält die Schleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und keine Nachstellung der Unfälle: Alle Szenen zeigen das Prinzip mit einer A321neo. Belegt sind die Höhen, Zeiten und Abstände der Meldepunkte. Lehrwerte sind der Flugweg dazwischen, die Flugleistung, die Reaktionszeiten, damit auch der «letzte nützliche Augenblick», der seitliche Abstand zu Rollweg C (152 m) und die ganze Crew-Übung mit ihren Prozentzahlen. In der Seitenansicht und von oben sind die Flugzeuge vergrössert gezeichnet, das Gelände steht in natürlicher Höhe. Als wartende Flugzeuge stehen 787-9 und A321neo da; in Wirklichkeit waren es eine A340, zwei 787 und eine 737.

Quellen: NTSB AAR-73-14 und FAA Lessons Learned (Eastern 401), NTSB AAR-07/05 (Comair 5191), NTSB AAR-75-16 (TWA 514), NTSB AIR-18/01 (Air Canada 759), SKYbrary und CASA zu den drei Stufen nach Endsley, FAA DOT/FAA/AM-97/13 (Endsley 1995: 72, 22 und 6 % der Fehler auf Stufe 1, 2 und 3), Airbus Flight Operations Briefing Notes. Der Wortlaut der EASA-Lernziele 040 liess sich nicht abrufen und ist nicht abgeglichen.

Höhendaten: Terrain Tiles auf AWS (Mapzen/Tilezen Joerd).

Geprüft am Bildschirm in Computer- und Handygrösse, nicht auf einem echten Handy und ohne echte Grafikkarte.
