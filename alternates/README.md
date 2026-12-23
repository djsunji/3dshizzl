# Ausweichflugplätze und Planungsminima (Alternates & Planning Minima)

`alternates/` (Seitentitel «Alternates & Planning Minima», auf Englisch) zeigt für das Fach 033 Flight Planning, mit Bezügen zu 070, wie gut eine Vorhersage sein muss, damit ein Flugplatz in den Flugplan darf, und wie viele Ausweichflugplätze es braucht (Dejan, 23.12.2026). Reiter Lessons · Minima · Forecast · Alternates · Practice · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/alternates](https://djsunji.github.io/3dshizzl/alternates/)

- Reiter Minima: Anflug von der Seite mit einer Höhenskala. Die blaue Ebene ist die Entscheidungshöhe, die gelbe die nötige Untergrenze für die Planung, die Wolke hängt auf der vorhergesagten Höhe. Am Boden dasselbe für die Sicht. Anflug, Rolle des Flugplatzes und Schema (AMC6, AMC8, AMC9) wählbar, dazu der Blick des Piloten auf der Entscheidungshöhe
- Reiter Forecast: elf Vorhersagen mit BECMG, FM, TEMPO, PROB und Wind. Jede Zeile sagt, ob sie zählt und warum; die Grafik zeigt das Wetter und den schlechtesten Fall, der für die Planung gilt
- Reiter Alternates: Flug von Zürich nach Madrid. Über jedem Flugplatz steht ein Glas mit seinem Wetter, der blaue Ring ist die nötige Untergrenze. Keiner, einer oder zwei Ausweichflugplätze, Startausweichflugplatz mit Kreis, Fuel ERA
- Reiter Practice: vier Lagen für die Flugvorbereitung und sieben Arten von Aufgaben mit immer neuen Zahlen
- 22 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `alternates/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern mit TAF-Auslegung, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `30-karte.js` Karte und Gläser; `32-anflug.js` Anflug, Wolke und Nebel; `50-anzeige.js` Anzeigen und Grafik; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node alternates/src/build.js
node alternates/src/pruefen.js
```

`build.js` fügt alles zu `alternates/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, das Flugzeug aus `a321neo/` und Kartenbild, Höhen und Felder aus `flugplan/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.ALTN`; `window.ALT_STOP = true` hält die Schleife an, `ALTN.frame(now, dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Regeln nach Verordnung (EU) Nr. 965/2012, CAT.OP.MPA.182 mit AMC1 bis AMC9 und CAT.OP.MPA.245, Stand Dezember 2026. Minima, Vorhersagen, NOTAM und Anflüge der Flugplätze sind erfundene Lehrwerte, Zeiten und Treibstoff gerundet. Im Anflugbild sind die Höhen 2,5-mal überhöht und das Flugzeug fünfmal zu gross.
