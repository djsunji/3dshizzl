# Lizenzen und Dienstzeiten (Licences & Flight Time Limits)

`lizenzen/` (Seitentitel «Licences & Flight Time Limits», auf Englisch) zeigt Lizenzen, Ratings, Medicals und Dienstzeiten als Laufbahn eines Piloten für die Fächer 010 Air Law und 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Career · Validity · Duty · Practice. Schlaf, Müdigkeit und Jetlag stehen in `muedigkeit/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/lizenzen](https://djsunji.github.io/3dshizzl/lizenzen/)

- Reiter Career: bemalte Bahn auf dem Vorfeld vom ersten Alleinflug mit 16 bis zum Privatflug mit 70. Zehn Stationen mit Cessna 172, DA42, Dash 8-400, A321neo und 777-9, Schranke bei 65. Dazu sechs Glasröhren für die 1500 Stunden der ATPL
- Reiter Validity: sechs Karten vor dem Flugzeug (Lizenz, Rating, Medical, Übung, Alter, Fitness), die umfallen, wenn etwas fehlt. Zeitbänder für Medicals nach Alter, zwei Airline-Jahre mit allen Checks, zu früh und zu spät verlängern
- Reiter Duty: Flugdienst auf einer 24-Stunden-Uhr mit Grenze, Ermessen des Kommandanten, Bereitschaft, geteiltem Dienst, verstärkter Besatzung und Ruhezeit, mit eigenem Tag zum Einstellen. Dienstplan über 42 Tage mit rollenden Fenstern, zwei Jahre Flugzeit
- Reiter Practice: 14 Situationen zum Entscheiden
- 27 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `lizenzen/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` alle Regeln und Rechnungen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flotte.js` Flugzeuge; `40-karriere.js` Bahn, Schilder, Karten; `44-studio.js` Zeitbänder und Röhren; `48-uhr.js` Uhr und Dienstplan; `50-ablauf.js` Sichtbarkeit, Leute, Licht; `60-lektionen.js`; `70-start.js` Ansichten, Beschriftungen, Bedienung).

```sh
node lizenzen/src/build.js
node lizenzen/src/pruefen.js
```

`build.js` fügt alles zu `lizenzen/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, Vorfeld, Himmel und Leute aus `unfall/` und die Flugzeuge aus ihren Ordnern. Neu dafür ist `da42/src/da42-auszug.js`, das die DA42 auch anderen Modellen gibt. Für automatische Prüfungen gibt es `window.LICAPP`: `LICAPP_STOP = true` vor dem Laden hält die Schleife an, `LICAPP.frame(t)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gelten die Verordnung, das Handbuch und das genehmigte Dienstzeitenschema des Betreibers. Zahlen nach Part-FCL und Part-MED (EU 1178/2011), Subpart FTL und ORO.FC (EU 965/2012) und CS-FTL.1 für akklimatisierte Besatzungen im Linien- und Charterverkehr. Lufttaxi, Ambulanzflug und Betrieb mit einem Piloten haben eigene Regeln. Die Laufbahn, die Stunden pro Monat und die Dienstpläne sind erfunden, die Abstände auf der Bahn nicht massstäblich.
