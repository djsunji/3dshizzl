# Trudeln und Ausleiten (Spin & Recovery)

`spin-recovery/` (Seitentitel «Spin & Recovery», auf Englisch) zeigt für 081 Principles of Flight, wie eine Cessna 172 ins Trudeln kommt, wie sie trudelt und wie man sie wieder herausholt (Dejan, 23.12.2026). Das Trudeln ist nicht gezeichnet, sondern gerechnet: ein starrer Körper mit sechs Freiheitsgraden, jeder Flügel in zehn Streifen mit eigenem Anstellwinkel. Das V-n-Diagramm steht in `flugbereich/`, die Steilspirale in `kurvenflug/`, das Abfangen eines Verkehrsflugzeugs in `upset-recovery/`. Reiter Lessons · Lab · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/spin-recovery](https://djsunji.github.io/3dshizzl/spin-recovery/)

- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage: Entstehung, Phasen, Ausleiten, Schwerpunkt und Massen, Höhe
- Bis zu vier Cessnas trudeln nebeneinander, das Band ihrer Flügelspitzen zeigt die Phase in Farbe: mit und ohne Gieren, Autorotation, nur Seitenruder oder nur Höhenruder, Querruder, Leistung, zweites Trudeln, Abfangen, Schwerpunkt, Umdrehungen, Skid im Endanflug
- Nah am Flugzeug: Kraft auf jedem Flügelstreifen, Anstellwinkel links und rechts, Nase und Flugweg, umlaufende Massen
- Lab: Richtung, Umdrehungen, Technik, Schwerpunkt, Leistung, Querruder, Massenverteilung und Klappen einstellen, Ergebnis ablesen
- Fly: selbst ausleiten, mit Pedalen, Steuer, Querrudern und Gas; vier Aufgaben mit Auswertung
- Practice: 33 Fragen gemischt oder nach Thema, mit passendem Trudeln im Bild
- Ansichten: ganzer Weg mit Höhenleiter, verfolgen, mitdrehen, vorne, seitlich, oben und aus dem Cockpit

## Bauen

Die Quellen liegen in `spin-recovery/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugphysik, Pilot, Vergleiche und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flieger.js` Flugzeuge; `40-kraefte.js` Band, Pfeile, Höhenleiter; `45-anzeigen.js` Ruderanzeige und Diagramme; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Schilder, Bedienung).

```sh
node spin-recovery/src/build.js
node spin-recovery/src/pruefen.js
```

`build.js` fügt alles zu `spin-recovery/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`, Gelände und Bühne aus `notlandung/src/`, Wolkenverteilung und Bordinstrumente aus `kurvenflug/src/` und die Cessna aus `cessna-172/`. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite das Gelände `notlandung/orbe-*`. Für automatische Prüfungen gibt es `window.SPIN`; `window.SPIN_STOP = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aus Cessna-Handbüchern stammen Massen, Grenzen, Reihenfolge des Ausleitens und die rund 1,000 ft für eine Umdrehung, aus NASA TN D-6575 die Phasen, die Einteilung nach Anstellwinkel und der Einfluss der Massenverteilung. Lehrwerte sind die Beiwerte von Flügel und Leitwerk nach dem Strömungsabriss und damit Drehrate, Sinken und Höhenverlust. Echte Flugzeuge trudeln von Mal zu Mal verschieden. Luftbild SWISSIMAGE © swisstopo.
