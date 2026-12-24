# Angle of Attack Sensors: eine kleine Fahne am Rumpf, und was passiert, wenn sie klemmt

`aoa-sensors/` (Seitentitel «Angle of Attack Sensors: One Small Vane & What Happens When It Jams», auf Englisch) zeigt für 022 Instrumentation, wie Anstellwinkelfühler gebaut sind, wer ihnen glaubt und was ein Flugzeug tut, wenn sie lügen (Dejan, 23.12.2026). Reiter Lessons · Sensor · Air · Vote · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/aoa-sensors](https://djsunji.github.io/3dshizzl/aoa-sensors/)

- Reiter Sensor: fünf Bauarten aufgeschnitten. Fahne mit Gegengewicht, Ölbremse, zwei Drehmeldern und Heizdraht, Kegel mit zwei Schlitzen, fester Mehrlochfühler, Streifen und Rohrzunge an der Flügelnase. Fehler: klemmt, verbogen, abgebrochen, falsch eingestellt; Heizung aus lässt Eis wachsen
- Reiter Air: Strömung um den Bug der A321neo. An der Haut steigt die Luft steiler als weit draussen, Schieben verfälscht links und rechts gegenläufig
- Reiter Vote: eine, zwei oder drei Fahnen und ein Rechner, der abstimmt. Zwei gleiche Lügner gewinnen gegen die gesunde Fahne
- Reiter Fly: fünf Situationen (alles gesund, eine Fahne klemmt, zwei klemmen im Steigflug, zwei klemmen beim Langsamwerden, ein Fühler steuert die Trimmung). Selbst fliegen mit Coach und Auswertung, nach Lehrbuch, mit Fehler oder beides im Vergleich
- Reiter Practice: aus Längsneigung und Flugweg die falsche Fahne finden, dazu 14 Prüfungsfragen
- 24 Lektionen in fünf Gruppen (What it measures, Inside the sensor, Who listens to it, When it jams, What pilots do), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `aoa-sensors/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Anströmung, Fehler, Abstimmung, Flug, Piloten und Auswertung, läuft auch in node; `10-basis.js` Zustand; `30-flugzeug.js` Flugzeuge und Fahnen am Bug; `31-pruefstand.js` aufgeschnittene Fühler; `32-bild.js` Stromlinien, Tafel der Abstimmung, Winkel im Flug, Wegansicht; `35-knueppel.js` Sidestick und Säule; `40-anzeigen.js` Anzeige und Kurven; `50-ablauf.js` Ablauf; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node aoa-sensors/src/build.js
node aoa-sensors/src/pruefen.js
```

`build.js` fügt alles zu `aoa-sensors/index.html` zusammen und holt die A321neo aus `a321neo/`, die Boeing 737-200 aus `b737-200/`, Bühne und Welt aus `warnsysteme/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` prüft ohne Browser Anströmung, Abstimmung, alle Flüge, 1,500 Übungstafeln und die Lektionen. `window.AOA` steht für Tests immer zur Verfügung.

## Quellen

- Perpignan 2008, Airbus A320 D-AXLA: [SKYbrary](https://skybrary.aero/accidents-and-incidents/a320-vicinity-perpignan-france-2008), BEA-Bericht d-la081127
- Pamplona 2014, Airbus A321 D-AIDP: [Aviation Safety Network](https://aviation-safety.net/wikibase/171411)
- Zwei ADR ausschalten, Anzeichen auf dem Fahrtband: EASA Emergency AD 2012-0264-E
- MCAS, Vergleich beider Fühler ab 5.5°, Lion Air 610 und Ethiopian 302: FAA, Boeing 737 MAX Return to Service Summary
- Örtlicher Winkel am Bug 1.5- bis 2-mal so gross: Boeing Aero 12, «Operational Use of Angle of Attack»
- Überziehwarnung bei Leichtflugzeugen: AVweb, «Stall Warning Systems»

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Es gelten die Verfahren des Betreibers und des Herstellers. Alle Winkel, Grenzen, Kräfte und Fahrten in den Flügen sind Lehrwerte, keine Herstellerdaten. Der MCAS-Flug zeigt das Prinzip mit einer Boeing 737-200, MCAS selbst gibt es nur auf der 737 MAX. Die Unfall-Lektionen stellen die Flüge nicht nach. Das Innenleben der Fühler ist vereinfacht, die Fahnen am Bug sind etwa dreimal vergrössert. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
