# Fallschirm für das ganze Flugzeug (Whole-Aircraft Parachute)

`airframe-parachute/` (Seitentitel «Whole-Aircraft Parachute», auf Englisch) zeigt für 021 Airframe and Systems und 070 Operational Procedures, wie das Fallschirmsystem CAPS der Cirrus SR22 G5 funktioniert und ab welcher Höhe es rettet. Der Abstieg ist nicht gezeichnet, sondern gerechnet: Flugzeug und Schirm sind zwei Massen an einer Leine, mit Rakete, Leinenzug, gleitendem Ring, Öffnung, Pendeln, Leinenschneider, Wind und Luftdichte. Das Trudeln selbst steht in `spin-recovery/`, die Notlandung ohne Schirm in `notlandung/`. Reiter Lessons · Lab · Decide · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/airframe-parachute](https://djsunji.github.io/3dshizzl/airframe-parachute/)

- 24 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage: System, Höhe, Geschwindigkeit, unter dem Schirm, Aufsetzen und danach, Entscheidung
- Bis zu drei Cirrus nebeneinander, ihr Weg zeigt die Phase in Farbe, daneben eine Höhenleiter: Geradeausflug und Trudeln, 1,000, 600 und 250 ft, sofort ziehen oder erst probieren, umkehren, 100, 140 und 190 kt, Wind, dünne Luft, Gewicht
- Blick durch die Haut: Griff, Seil, Kasten mit Schirm und Rakete, Gurte; in der Kabine zwei durchsichtige Menschen, die ziehen und sich aufrecht hinsetzen
- Lab: Notfall, Höhe, Zeitpunkt, Fahrt, Wind, Masse und Luftdichte einstellen, Ergebnis ablesen
- Decide: fünf Notfälle mit laufender Uhr, rotem Griff und Auswertung
- Practice: Fragen gemischt oder nach Thema, mit passendem Ablauf im Bild
- Ansichten: ganzer Weg, ganzes System, nah, von oben, vom Boden, Kabine, Besatzung

## Bauen

Die Quellen liegen in `airframe-parachute/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Physik, Vergleiche, Aufgaben und Fragen; `10-basis.js` Zustand; `30-flieger.js` Cirrus SR22 mit Kabine; `40-schirm.js` Schirm, Leinen, Rakete, Weg und Höhenleiter; `45-anzeigen.js` Bildschirme und Diagramme; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Schilder, Bedienung).

```sh
node airframe-parachute/src/build.js
node airframe-parachute/src/pruefen.js
```

`build.js` fügt alles zu `airframe-parachute/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und die Glasmenschen aus `gemeinsam/`, Gelände und Bühne aus `notlandung/src/` und die Wolkenverteilung aus `kurvenflug/src/`. Nach Änderungen dort neu bauen. Beim Öffnen lädt die Seite das Gelände `notlandung/orbe-*`. Für automatische Prüfungen gibt es `window.CAPS`; `window.CAPS_STOP = true` vor dem Laden hält die Schleife an.

## Hinweis

Lernmodell, kein Ersatz für Handbuch und CAPS-Schulung. Aus dem Handbuch der SR22 (P/N 13772-004) und dem CAPS Guide von Cirrus stammen Massen, Fahrt (VPD 140 KIAS), Zeiten, Höhenverlust (561 ft im Geradeausflug, 1,081 ft im Trudeln), Sinken unter 1,700 ft/min und die Verfahren. Lehrwerte sind Öffnungsverlauf, Lasten, Pendeln, Trudeln und Steilspirale: Das Modell verliert rund 430 ft im Geradeausflug und 1,190 ft im Trudeln. Die Form folgt den veröffentlichten Massen, ohne Fotovorlage; die Farben des Schirms sind frei gewählt. Luftbild SWISSIMAGE © swisstopo.
