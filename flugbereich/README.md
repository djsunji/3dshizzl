# Flugbereich: V-n-Diagramm, Böen und Trudeln (Flight Envelope)

`flugbereich/` (Seitentitel «Flight Envelope: V-n Diagram, Gusts & Spin», auf Englisch, am Handy «V-n Diagram, Gusts & Spin») zeigt den Flugbereich für das Fach 081 Principles of Flight (Dejan, 15.12.2026). Dejans Cessna 172 fliegt 5,000 ft über Feldern und Schönwetterwolken; hinter ihr steht als Tafel ihr V-n-Diagramm, auf dem ein Punkt mitläuft. Reiter Lessons · Envelope · Turn · Spin.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugbereich](https://djsunji.github.io/3dshizzl/flugbereich/)

- Im Bild: Auftrieb je Flügel (blau, 1 g = halbes Gewicht), Gewicht (grau), Spur der Flugbahn, g-Messer mit Schleppzeigern in der Wertekarte; beim Überziehen werden die Pfeile violett, über der Grenzlast rot
- Reiter Envelope: Manöver (Hochziehen oder Drücken auf ein gewähltes Lastvielfaches bei einer gewählten Fahrt, auch durch Tippen ins Diagramm) oder Böe (25, 50 oder 66 ft/s, nach oben oder unten, bei VA, VNO, VNE oder langsam); Kategorie Normal oder Utility, Masse 800 bis 1,157 kg, Klappen 30°. Das Diagramm zeigt Überziehkurven, Grenz- und Bruchlast, VS, VA, VC, VNE, VD, die Böenlinien und darunter die Bögen des Fahrtmessers
- Reiter Turn: Kurve mit fester Querlage und Fahrt, Lastvielfaches über der Querlage, Überziehgeschwindigkeit in der Kurve, Radius und Drehrate; zu langsam überzieht die Cessna in der Kurve
- Reiter Spin: Trudeln nach links mit Ausleiten nach PARE, Schritt für Schritt, Anströmung an beiden Flügelspitzen (der abwärts gehende Flügel hat den grösseren Anstellwinkel), dazu der Spiralsturz zum Vergleich
- 16 Lektionen in vier Gruppen (Load factor, The V-n diagram, Gusts and turbulence, Spin), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B
- Ansichten je Teil: From the side, From behind und The board (Manöver und Böe), Behind, Front und Above (Kurve), Follow, Side und Above (Trudeln); Leertaste hält an

## Bauen

Die Quellen liegen in `flugbereich/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Grenzen nach CS-23, Böenformel nach CS 23.341 mit Abminderungsfaktor, Kurve und die Flugbahnen für Manöver, Böe, Kurve, Trudeln und Spirale, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `driftdown/`; `22-puffwolken.js` aus `gemeinsam/`; `25-welt.js` Boden, Wolken, Böe und Tafel; `30-flugzeug.js` Cessna, Pfeile und Spur; `40-flug.js`; `45-tafel.js` V-n-Diagramm, Kurvendiagramm und g-Messer; `60-lektionen.js`; `70-start.js`). Die Cessna 172 kommt über `instrumente/src/c172-auszug.js` aus `cessna-172/src/js`.

```sh
node flugbereich/src/build.js
node flugbereich/src/pruefen.js
```

baut `flugbereich/index.html` und prüft den Rechenkern (66 Prüfungen: VS, VA und Masse, Grenzlasten und Zonen, Böen bei VA, VC, VNE und VD, Kurve, Rate one, Überziehen, Trudeln mit Sinkrate und Höhenverlust, Spirale). Im Browser steht `window.FLUG` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Lehrwerte nahe einer Cessna 172S bei 1,157 kg (2,550 lb), keine Werte aus dem Flughandbuch: VS1 53 kt, VS0 48 kt, VA 103 kt (Utility 111 kt, bei 850 kg 88 kt), VNO 129 kt, VNE 163 kt, VD 181 kt, VFE 85 kt. Geschwindigkeiten als angezeigte Fahrt, in tiefer Höhe gleich EAS gesetzt; in den Manövern bleibt die Fahrt gleich. Grenzlasten nach CS-23 (Normal +3.8/−1.52 g, Utility +4.4/−1.76 g, Klappen +2.0 g, Bruchlast 1.5-fach). Trudeln und Spirale sind vorgegebene Abläufe mit typischen Werten (rund 3 s je Umdrehung, etwa 5,000 ft/min), keine Simulation. Ob und wie ein Flugzeug trudeln darf und wie es ausgeleitet wird, steht im Flughandbuch. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
