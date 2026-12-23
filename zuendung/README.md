# Zündmagnete und Zündung (Magnetos & Ignition)

`zuendung/` (Seitentitel «Magnetos & Ignition», auf Englisch) zeigt die Magnetzündung des Kolbenmotors für das Fach 021 (Dejan, 23.12.2026). Vorbild ist der Lycoming O-320 mit zwei Zündmagneten, wie in der Cessna 172. Reiter Lessons · Magneto · Start · Timing · Check.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/zuendung](https://djsunji.github.io/3dshizzl/zuendung/)

- Reiter Magneto: der Magnet offen auf einer Tafel ausgelegt, mit drehendem Dauermagneten, Eisenkern, zwei Wicklungen, Unterbrecherkontakten, Kondensator, Verteiler und P-lead zum Zündschalter. Feld und Strom laufen als Pfeile, dazu die Kurven einer Umdrehung und die Spannung je nach Öffnungspunkt (E-gap)
- Im selben Reiter eine Zündkerze im Schnitt: heisse und kalte Kerze, Russ, Blei, Öl, Abnutzung
- Reiter Start: Schnappkupplung (impulse coupling) hält den Magneten fest, spannt die Feder und lässt ihn vorschnellen, neben einem starren Antrieb zum Vergleich
- Reiter Timing: ein Zylinder mit zwei Kerzen und laufender Flamme. Zündzeitpunkt 0 bis 50° vor OT, eine oder beide Kerzen, Klopfen und Glühzündung, mit Druck, Leistung, CHT und EGT
- Reiter Check: der ganze Motor mit Zündschloss. Magnetcheck von Hand oder geführt, sieben Fehler, Fehlersuche mit Auswertung und die Probe, ob der Motor beim Drehen am Propeller trotz OFF zündet
- 25 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `zuendung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `29-optik.js` Bühne, Gussteile, Rohre und Pfeile aus `vergaser/` und `fadec/`; `30-strom.js` Kabel, Strom, Lichtbogen, kleine Kerze; `35-magnet.js` Zündmagnet; `40-kupplung.js`; `50-zylinder.js`; `52-kerze.js`; `55-motor.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung, Fehlersuche).

```sh
node zuendung/src/build.js
node zuendung/src/pruefen.js
```

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Das Flughandbuch des Flugzeugs entscheidet.

Aus Unterlagen von FAA (Airframe & Powerplant Handbook, Kapitel 4), Lycoming und Cessna (Handbuch 172R): Aufbau und Wirkung der Teile, rund 180 und 13'000 Windungen, bis 20'000 V, Verteiler mit halber Kurbelwellendrehzahl, Zündung 25° vor OT, Magnetcheck bei 1'800 rpm mit höchstens 150 rpm Abfall und 50 rpm Unterschied (Lycoming nennt 175 rpm).

Lehrwerte, für dieses Modell gerechnet: die Spannung je Drehzahl, der Drehzahlabfall bei jedem Fehler, Druck, CHT und EGT im Zylinder, die Grenze zum Klopfen, die Temperaturen der Kerzenspitze und die Drehzahl um 400 rpm, bei der die Schnappkupplung loslässt. Die Verzögerung der Kupplung (25°) ist ein typischer Wert. Vereinfacht gezeichnet: Die Teile des Magneten liegen auf der Tafel weiter auseinander als im Gehäuse, die beiden Kerzen sitzen im Schnitt links und rechts statt oben und unten, Orange (links) und Grün (rechts) sind Farben des Modells. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
