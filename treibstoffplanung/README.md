# Treibstoffplanung (Fuel Planning)

`treibstoffplanung/` (Seitentitel «Fuel Planning», auf Englisch) zeigt für das Fach 033 Flight Planning, mit Bezügen zu 070, wofür jeder Teil des Treibstoffs an Bord ist und wie man unterwegs entscheidet (Dejan, 22.12.2026). Reiter Lessons · Plan · Flight · Island · Practice · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/treibstoffplanung](https://djsunji.github.io/3dshizzl/treibstoffplanung/)

- Gläserner Tank neben der Karte: Taxi, Trip, Contingency, Alternate, Final Reserve, Additional, Extra und Discretionary als farbige Schichten. Dieselbe Farbe zeigt auf der Karte, wo dieser Treibstoff geflogen würde
- Reiter Plan: A321neo von Zürich nach Porto. Ausweichflugplatz, Methode für Contingency (5 %, 3 % mit ERA-Kreis, 20 Minuten, Entscheidungspunkt), Wind, Extra und Discretionary einstellen; der Flug verbraucht den Plan bis zum letzten Tropfen
- Reiter Flight: anderer Wind, tiefere Flugfläche, Warteschleife, Nebel. Ein Rahmen am Glas zeigt den erwarteten Treibstoff bei der Landung. Beide Möglichkeiten offen halten, sich auf Porto festlegen oder ausweichen, mit MINIMUM FUEL und MAYDAY FUEL
- Reiter Island: 787-9 von Santiago de Chile zur Osterinsel ohne Ausweichflugplatz, mit zwei Stunden Vorrat und dem Point of no return als Tor
- Reiter Practice: vier Lagen im Cockpit und neun Arten von Rechenaufgaben mit immer neuen Zahlen
- 22 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `treibstoffplanung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-tank.js` Tank; `30-karte.js` Europa, Wege, Kreis; `35-insel.js` Pazifik und PNR; `40-wolken.js`; `50-anzeige.js` Anzeigen und Grafiken; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node treibstoffplanung/src/build.js
node treibstoffplanung/src/pruefen.js
```

`build.js` fügt alles zu `treibstoffplanung/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die Flugzeuge aus `a321neo/` und `b787-9/`, Kartenbild und Höhen aus `flugplan/src/` und die Küsten aus `navigationsglobus/land.js`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.FUELPLAN`; `window.FUEL_STOP = true` hält die Schleife an, `FUELPLAN.frame(now, dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach Verordnung (EU) Nr. 965/2012, CAT.OP.MPA.181, 182 und 185 mit den AMC der EASA. Verbrauch, Zeiten und Strecken sind gerundete Lehrwerte, 3 % Mehrverbrauch je Stunde für mitgeführten Treibstoff ist eine Faustregel. Höhen, Flugzeuge, Warteschleifen und Osterinsel sind stark vergrössert.
