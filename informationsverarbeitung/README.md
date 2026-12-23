# Informationsverarbeitung: Aufmerksamkeit, Gedächtnis, Reaktion (Human Information Processing)

`informationsverarbeitung/` (Seitentitel «Human Information Processing», auf Englisch) zeigt, wie aus einem Reiz eine Handlung wird, für das Fach 040 Human Performance (040.03.01, Dejan, 22.12.2026). Das Modell ergänzt `crm-tem/` (Fehler, Zusammenarbeit, Stress), `muedigkeit/`, `koerper/` und `orientierung/` (Täuschungen im Flug) und wiederholt deren Inhalt nicht. Reiter Lessons · Mind · Attention · Memory · Reaction.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/informationsverarbeitung](https://djsunji.github.io/3dshizzl/informationsverarbeitung/)

- Gläserner Kopf: Reize von Auge, Ohr und Haut laufen durch Sinnesspeicher, Aufmerksamkeit, Wahrnehmung, Arbeitsgedächtnis mit sieben Plätzen, Entscheidung und Antwort. Menge der Reize, Blickrichtung der Aufmerksamkeit und Wiederholen regeln; Langzeitgedächtnis mit Fakten, Ereignissen und Fertigkeiten, auch bei Amnesie
- Fertigkeit, Regel, Wissen nach Rasmussen und die drei Phasen des Lernens als Weg durch denselben Kopf, mit Übungskurve
- Sechs Versuche im Cockpit des A321neo, der Lernende ist die Versuchsperson: Reaktionszeit mit 1 bis 8 Tasten (auch unter Zeitdruck, mit wandernden Tasten und als lange Wache), Ziffern merken (einzeln, in Gruppen, mit Unterbruch), Funk mit ähnlichen Rufzeichen, zwei Aufgaben zugleich, Warnungen zählen im Endanflug, Veränderung finden. Eigene Ergebnisse erscheinen in den Lektionen und Kurven
- Wahrnehmung: Kontext (B oder 13), Kippwürfel, Zeigerfeld, Müller-Lyer; Bedürfnispyramide nach Maslow
- 22 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `informationsverarbeitung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `22-volumenwolken.js` Kopie aus `gemeinsam/`; `25-formen.js` weiche Körper; `30-kopf.js` Kopf mit Gehirn; `35-formen.js` Wahrnehmung und Pyramide; `40-cockpit.js`; `45-welt.js` Landschaft, Berge, Volumenwolken und zweites Flugzeug; `50-anzeigen.js`; `55-versuche.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Grafiken, Bedienung).

```sh
node informationsverarbeitung/src/build.js
node informationsverarbeitung/src/pruefen.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js`; nach Änderungen dort neu bauen.

`build.js` fügt alles zu `informationsverarbeitung/index.html` zusammen, das Flugzeug kommt aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`, der Rahmen aus `gemeinsam/`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und kein psychologischer Test. Speicherzeiten, 0,15 s je Verdoppelung der Auswahl, Übungskurve und die Zeiten für Fertigkeit, Regel und Wissen sind Lehrwerte und je nach Person verschieden; die Kurve des Vergessens ist nach Peterson und Peterson (1959) vereinfacht. Gemessene Reaktionszeiten enthalten die Verzögerung von Bildschirm und Eingabe. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
