# Kompass kompensieren und Magnetismus (Compass Swing & Magnetism)

`compass-swing/` (Seitentitel «Compass Swing & Magnetism», auf Englisch) zeigt für die Fächer 061 General Navigation und 022 Instrumentation, warum ein Kompass im Flugzeug falsch zeigt und wie man ihn kompensiert (Dejan, 22.12.2026). Reiter Lessons · Swing · Magnets · Practice. Drehfehler, Beschleunigungsfehler und Inklination stehen in `instrumente/`, das Erdmagnetfeld in hohen Breiten in `polar-grid/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/compass-swing](https://djsunji.github.io/3dshizzl/compass-swing/)

- Magnettisch: 315 kleine Kompassnadeln um einen Stabmagneten (hartes Eisen), einen Stab aus weichem Eisen, Aluminium oder einen Draht mit Strom
- Cessna 172 auf der Kompassrose: Erdfeld, P, Q und Kompass-Nord als Pfeile, die Deviation auf jedem Kurs als Band am Boden (aussen Ost, innen West), Eisenteile in der durchsichtigen Zelle, Blick auf Kompass und Deviationskarte
- Reiter Swing: von Hand drehen, ablesen, A, B und C ausrechnen, Schrauben stellen und das Ergebnis mit Karte prüfen, auch mit einem Flugzeug mit zufälligen Werten. Oder zwei ganze Abläufe ansehen: mit Koeffizienten und Kurs für Kurs (N und E ganz, S und W halb)
- Grosser Kompass mit den zwei Magnetpaaren der Kompensierung, Fluxvalve mit drei Schenkeln, Vermessung des Kompassplatzes mit Kabel, Halle, Stahlbeton und Schlepper
- 24 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Practice stellt Aufgaben mit immer neuen Zahlen

## Bauen

Die Quellen liegen in `compass-swing/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Felder, Deviation, Abläufe, Kompassplatz und Aufgaben, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` Cessna 172; `35-kompass.js` Kompass, Pfeile, Karte; `40-platz.js`; `45-tisch.js`; `48-flux.js`; `50-ablauf.js`; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node compass-swing/src/build.js
node compass-swing/src/pruefen.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js` (über `gemeinsam/glas-besatzung.js`); nach Änderungen dort neu bauen.

`build.js` fügt alles zu `compass-swing/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die Cessna 172 aus `cessna-172/` (mit `instrumente/src/c172-auszug.js`), Bild, Umland und Menschen aus `unfall/src/` und den Schlepper aus `geschaeftsmodelle/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.SWING`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb oder den Unterhalt. Grenzwerte und Abläufe nach FAA AC 43-215, dem CASA-Bulletin zur Kompasskalibrierung, CAAS AC SAR-2, UK MAA RA 3521 und 14 CFR 25.1327. Lehrwerte sind: Grösse aller Störungen im Flugzeug, durch Funk und Kopfhörer, Stärke der Störquellen am Kompassplatz und ihr Abstand. Das Erdfeld ist ein Dipol mit magnetischer Breite.
