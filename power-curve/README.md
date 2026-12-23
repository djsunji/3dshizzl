# Rückseite der Leistungskurve (Back Side of the Power Curve)

`power-curve/` (Seitentitel «Back Side of the Power Curve: Slower Needs More Thrust», auf Englisch) zeigt für 081 Principles of Flight und 032 Performance, warum langsamer fliegen plötzlich mehr Schub braucht (Dejan, 23.12.2026). Reiter Lessons · Curve · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/power-curve](https://djsunji.github.io/3dshizzl/power-curve/)

- Das Flugzeug fliegt durch ein «Tal». Die Höhe der Fläche ist der Schub (oder die Leistung), den der waagrechte Flug braucht, nach rechts nimmt die Fahrt zu. Rot die Rückseite, blau die Vorderseite, links bricht es an der Überziehfahrt ab. Die Vorderwand zeigt auf Wunsch schädlichen und induzierten Widerstand
- Die grüne Scheibe steht auf der Höhe des eingestellten Schubs: liegt sie über dem Tal, bleibt Schub übrig, sonst fehlt er
- Zwei Flugzeuge: Cessna 172 und A321neo
- Abläufe: Bö auf der Vorder- und der Rückseite, Langsamflug, zu tief im Anflug (nur ziehen oder zuerst Gas), Vollgas und trotzdem sinken, zu früh abgehoben (Bodeneffekt), Fahrtverlust im Anflug mit Schub im Leerlauf
- Reiter Curve: Fahrt, Schub, Masse, Höhe, Querlage, Klappen und Triebwerke verstellen, dann freigeben und zusehen, wohin die Fahrt läuft
- Reiter Fly: vier Aufgaben mit Knüppel, Schubhebel und Klappen, mit Hinweisen und Auswertung
- Reiter Practice: «Was bewegt die Kurve?», VMD nur mit der Schubanzeige suchen, 14 Prüfungsfragen
- Ansichten: auf der Kurve, von der Seite mit Kräften und Randwirbeln, von hinten, Flugbahn, bei der A321neo auch der Kapitänssitz
- 22 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `power-curve/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Widerstand, Leistung, VMD, VMP, Flug, Pilot und Abläufe, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeug.js` beide Flugzeuge und Cockpit; `32-tal.js` Tal, Schubscheibe, Kräfte, Wirbel und Bahn; `40-anzeigen.js` Kurve und Werte, Diagramme; `50-ablauf.js` Ablauf, Regler, Handflug, Auswertung; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menü, Bedienung).

```sh
node power-curve/src/build.js
node power-curve/src/pruefen.js
```

`build.js` fügt alles zu `power-curve/index.html` zusammen und holt die A321neo aus `a321neo/`, die Cessna aus `cessna-172/` (über `instrumente/src/c172-auszug.js`), Bühne und Welt aus `warnsysteme/`, den Knüppel aus `fly-by-wire/`, den Rahmen und die Volumenwolken aus `gemeinsam/`. `pruefen.js` rechnet die Zahlen der Lektionen nach, fliegt alle Abläufe ab und prüft Lektionen und Fragen. `window.PWR` steht für Tests immer zur Verfügung.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Widerstandsbeiwerte, Schub, Fahrten und Höhenverluste sind Lehrwerte, keine Herstellerdaten; Fahrten sind angezeigte Fahrten ohne Anzeigefehler. Das Flugzeug ist über dem Tal grösser gezeichnet als dessen Massstab. Die Angaben zu Asiana 214 (Zielfahrt 137 kt, tiefste Fahrt um 103 kt) stammen aus dem Bericht NTSB AAR-14/01, aus dem Gedächtnis wiedergegeben. Langsamflug nur mit Lehrperson und genug Höhe üben. Es gelten Flughandbuch und Verfahren des Betreibers.
