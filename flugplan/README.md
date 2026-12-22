# Flugplan, NOTAM und Slots (Flight Plan, NOTAM & Slots)

`flugplan/` (Seitentitel «Flight Plan, NOTAM & Slots», auf Englisch) verfolgt einen Flug von Zürich nach Lissabon von der Flugplanaufgabe bis zur Landung, für 033 Flight Planning (Dejan, 22.12.2026). Reiter Lessons · Form · NOTAM · Slots · Flight · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugplan](https://djsunji.github.io/3dshizzl/flugplan/)

- Reiter Form: das ICAO-Formular des Flugs RDY418 (A321neo). Ein Feld antippen zeigt, was es beschreibt, am Flugzeug oder auf der Strecke; darunter die FPL-Meldung. «Find the mistake»: sieben Pläne mit je einem Fehler, mit der Angabe, ob IFPS ihn merkt
- Reiter NOTAM: zehn NOTAM im Originalformat, die Q-Zeile jeweils als Zylinder in richtiger Lage und Höhe. Für jede das Urteil nach Ort, Zeit und Höhe, für die eingereichte Route und die direkte Linie
- Reiter Slots: ein überlasteter Sektor als Glaskörper mit dem Verkehr darin. Kapazität, Regulierung und Streichungen einstellen, die Slotliste rechnet CTOT, Fenster (−5/+10 min) und TSAT aus. Vergleich von Warten, südlichem Umweg und tieferer Flugfläche
- Reiter Flight: der ganze Tag in UTC auf dem Vorfeld und über der Karte, von FPL, ACK, SAM, REA und SRM über Pushback, Rollen und Start im Slotfenster bis zur Landung
- 21 Lektionen in vier Gruppen, je mit Erklärung, «Try it», «Exam tip» und Frage

## Bauen

Die Quellen liegen in `flugplan/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Strecke, Flugplan, NOTAM und Slotliste, auch mit `node` prüfbar; `06-hoehen.js` Geländehöhen, erzeugt; `10-basis.js`; `20-szene.js`; `30-karte.js`; `32-notam.js`; `34-sektor.js`; `40-vorfeld.js`; `43-acker.js`; `45-umgebung.js`; `46-ablauf.js` Tagesablauf am Boden; `50-anzeige.js`; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Bedienung).

```sh
node flugplan/src/build.js
```

`build.js` fügt alles zu `flugplan/index.html` zusammen und nimmt dazu den Rahmen und die Wolken aus `gemeinsam/` und den A321neo aus `a321neo/`. Das Kartenbild `flugplan/src/karte.webp` (wird eingebettet) und die Höhen rechnet `flugplan/werkzeug/karte.py` aus den Daten von `flugprofil/`. Für automatische Prüfungen gibt es `window.FPLAN`.

## Prüfen

```sh
node flugplan/src/pruefen.js
```

prüft Flugweg und Zeiten, die Flugplanmeldung und jedes Rätsel, Q-Zeilen und Urteile, die Slotliste und die Zahlen in den Lektionen ohne Browser.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Flug, Kennzeichen, NOTAM, Sektor und Verkehr sind erfunden, die Wegpunkte und FIR-Grenzen vereinfacht, die Höhen überhöht. Fristen nach SERA.4001 und SERA.4015, Slots nach den Angaben von EUROCONTROL. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
