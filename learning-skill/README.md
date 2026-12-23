# Lernen und Können (Learning & Skill)

`learning-skill/` (Seitentitel «Learning & Skill», auf Englisch) zeigt, wie aus bewusstem Üben Routine wird, was gutes Üben ausmacht, wie man vergisst und warum gerade die Routine den falschen Hebel bewegt. Für das Fach 040 Human Performance (Dejan, 23.12.2026). Das Modell ergänzt `informationsverarbeitung/` (Aufmerksamkeit, Gedächtnisarten, Reaktion) und `crm-tem/` (Fehlerketten) und wiederholt deren Inhalt nicht. Reiter Lessons · Practise · Phases · Memory · Slips.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/learning-skill](https://djsunji.github.io/3dshizzl/learning-skill/)

- Cockpit des A321neo mit durchsichtigen Piloten: derselbe Ablauf vom ersten bis zum tausendsten Mal. Aus sechs Einzelschritten mit Denkpausen werden Blöcke und am Schluss ein einziges Programm; im Kopf wandert das Leuchten von der bewussten Kontrolle zur Routine. Auch nur in Gedanken geübt
- Drei Versuche mit dem Lernenden als Versuchsperson: einen Ablauf auswendig lernen (mit eigener Lernkurve in 3D), derselbe Ablauf mit zwei vertauschten Hebeln (alte Gewohnheit stört), den Griff des anderen Piloten überwachen und rechtzeitig stoppen
- 60 Landungen als Pfosten auf der Piste: Plateau, mit und ohne Rückmeldung, in Blöcken oder gemischt geübt und eine Woche später geprüft
- Vergessenskurve mit echten Daten, drei Lernpläne bis zum Prüfungstag, Antrieb und Schwierigkeit als Fläche, und was bei 16 Linienpiloten zuerst verblasste
- Zwei echte Verwechslungen von Fahrwerk- und Klappenhebel (Amsterdam 2016, Gatwick 2011) als Wettlauf zweier Programme, dazu eigene Einstellungen und die Gegenwehr «berühren, hinschauen, bewegen»
- 19 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `learning-skill/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `22-volumenwolken.js` Kopie aus `gemeinsam/`; `30-cockpit.js` Flugzeug, Schnitt, Besatzung; `32-welt.js` Landschaft; `35-anzeigen.js` Bildschirme; `40-griffe.js` Hebel, Ziele, Handwege, Wettlauf; `42-ablauf.js` Phasen und Verwechslungen; `45-landungen.js`; `50-kurven.js` Studio; `55-versuche.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node learning-skill/src/build.js
node learning-skill/src/pruefen.js
```

`build.js` fügt alles zu `learning-skill/index.html` zusammen, das Flugzeug kommt aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`, die durchsichtigen Menschen aus `gemeinsam/glasmensch.js`, der Rahmen aus `gemeinsam/`.

## Quellen

- G-EZTZ, A320, Amsterdam, 16.2.2016: [AAIB Bulletin 8/2016](https://assets.publishing.service.gov.uk/media/578defbae5274a0da900011c/Airbus_A320-214_G-EZTZ_08-16.pdf)
- G-MAJS, A300B4-605R, London Gatwick, 26.7.2011: [AAIB Bulletin 1/2012](https://assets.publishing.service.gov.uk/media/5422eb52e5274a1317000067/Airbus_A300B4-605R_G-MAJS_01-12.pdf)
- Vergessenskurve: Ebbinghaus 1885 und [Murre und Dros 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4492928)
- Verblassende Fertigkeiten: [Casner u. a. 2014](https://gwern.net/doc/technology/2014-casner.pdf) (16 Piloten, Boeing 747-400), [Haslbeck und Hörmann 2016](https://elib.dlr.de/104258/) (126 Linienpiloten)
- Verteiltes Lernen: Cepeda u. a. 2008; gemischtes Üben: [Shea und Morgan 1979](https://www.gwern.net/doc/psychology/spaced-repetition/1979-shea.pdf); Antrieb: [Yerkes und Dodson 1908](https://psychclassics.yorku.ca/Yerkes/Law/); Üben in Gedanken: Driskell u. a. 1994; Phasen: Fitts und Posner, Anderson

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Echte Daten sind die Vergessenskurve, die Studie mit 16 Piloten und die beiden Fälle (gekürzt; der Fall Gatwick war ein A300 und wird im Cockpit des A321neo gezeigt). Lehrwerte sind die Zeiten und Fehler der Phasen, die Landungen, die Lernpläne, die Fläche für den Antrieb und die Säulen über den Hebeln: Sie zeigen die Richtung einer Wirkung, keine genauen Mengen. Der Ablauf mit sechs Griffen ist erfunden und kein Verfahren von Airbus. Die gemessenen Zeiten enthalten die Verzögerung von Bildschirm und Eingabe. Die Lernziele der EASA konnten beim Bau nicht im Wortlaut abgerufen werden. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
