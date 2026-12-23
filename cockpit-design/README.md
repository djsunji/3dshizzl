# Cockpit-Gestaltung und Ergonomie (Cockpit Design & Ergonomics)

`cockpit-design/` (Seitentitel «Cockpit Design & Ergonomics», auf Englisch) zeigt, warum ein Cockpit so aussieht, wie es aussieht: Augpunkt, Reichweite, Form und Richtung der Hebel, Anzeigen, Anordnung, Farben und Licht. Für das Fach 040 Human Performance (040 03 02 04, Dejan, 23.12.2026). Das Modell ergänzt `informationsverarbeitung/` (Reaktion, Aufmerksamkeit, Täuschung), `warnsysteme/` (Logik der Warnungen) und `automation-surprise/` (überraschende Automatik) und wiederholt deren Inhalt nicht. Reiter Lessons · Eye · Controls · Displays · Layout.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/cockpit-design](https://djsunji.github.io/3dshizzl/cockpit-design/)

- Aufgeschnittenes Cockpit des A321neo mit Besatzung: Augpunkt, Sicht über die Nase, drei Kugeln zum Einstellen des Sitzes. Von aussen sieht man, wie viel Boden 100 ft über der Piste verdeckt ist und ob es für 3 Sekunden reicht, je nach Sitzhöhe und Sichtweite
- Durchsichtige Piloten mit Gehirn, Herz, Lunge und Adern: kleine und grosse (1,58 bis 1,90 m) greifen nach Hebeln und Schaltern; das Modell rechnet, wie weit sie sich vorlehnen
- Sechs Versuche, der Lernende ist die Versuchsperson: Klappen oder Fahrwerk bei gleichen und geformten Hebeln, welche Richtung, welcher Hebel zu welcher Anzeige (auch mit Wechsel des Musters), Höhenmesser ablesen (drei Zeiger, Trommel, Band), Triebwerke mit einem Blick prüfen, Störung im Überkopfpaneel finden (Lichter an oder dunkles Cockpit). Zeit und Fehler erscheinen im Vergleich
- Hebelformen bei Tag und Nacht, Sperren und Schutzklappen zum Bewegen, Basic T von der Uhrensammlung bis zum PFD, Blickfeld mit 15° und 35°, Farben der Meldungen, auch mit Rot-Grün-Schwäche und ohne Farbe
- 22 Lektionen in sieben Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `cockpit-design/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `22-volumenwolken.js` Kopie aus `gemeinsam/`; `30-cockpit.js` Flugzeug, Schnitt, Besatzung aus `gemeinsam/glasmensch.js` mit greifenden Armen, Sitz; `32-welt.js` Landschaft; `35-anzeigen.js` Bildschirme; `40-augpunkt.js` Sichtlinien, Ziele, Blickfelder, Lampen; `45-werkbank.js` Hebel, Uhren und Tafeln; `55-versuche.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node cockpit-design/src/build.js
node cockpit-design/src/pruefen.js
```

`build.js` fügt alles zu `cockpit-design/index.html` zusammen, das Flugzeug kommt aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`, der Rahmen aus `gemeinsam/`.

## Quellen

- Sicht aus dem Cockpit: 14 CFR/CS 25.773 und FAA AC 25.773-1 (Augpunkt, 17° nach unten, 3 Sekunden Boden aus 100 ft bei 1200 ft Sicht auf 2½° Gleitweg)
- Hebel: 14 CFR/CS 25.777 (Körpergrösse 5 ft 2 in bis 6 ft 3 in, Anordnung), 25.779 (Bewegung und Wirkung), 25.781 (Form der Griffe); Meldungen: 25.1322; Basic T: 25.1321
- Fitts und Jones 1947 (460 Bedienfehler), Chapanis (B-17), Chapanis und Lindenbaum 1959 (Herdversuch), AAIB 4/90 (Kegworth), Airbus Safety First «Are you properly seated?»
- Körpermasse nach Drillis und Contini, Rot-Grün-Schwäche nach Machado u. a. 2009

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Blickwinkel und verdeckter Boden sind im 3D-Modell gemessen, keine Werte von Airbus. Wie weit sich jemand vorlehnt, ist eine einfache Rechnung mit mittleren Körperproportionen, abgestimmt darauf, dass 1,58 m alle Haupthebel erreicht. 15°, 35° und die Lichtdeutung sind Lehrwerte. Die gemessenen Zeiten enthalten die Verzögerung von Bildschirm und Eingabe. Die Schutzklappen, das Rad am Fahrwerkhebel und die drei Kugeln sind für diese Seite in das Cockpit eingebaut. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
