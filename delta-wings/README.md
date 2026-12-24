# Deltaflügel und Wirbelauftrieb (Delta Wings & Vortex Lift)

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/delta-wings](https://djsunji.github.io/3dshizzl/delta-wings/)

`delta-wings/index.html`, Fach 081. 23 Lektionen in fünf Gruppen (How the vortex is born, The shape decides, When the vortex bursts, Concorde in slow flight, Borrowed vortices), dazu vier freie Reiter: **Tunnel** (Dreiecksflügel mit wählbarer Pfeilung, Anstellwinkel, Schiebewinkel, scharfer oder runder Kante, Lichtschnitt, Kräften, freiem Rollen), **Aircraft** (F/A-18C, A321neo, Concorde, Vergleich im Anflug), **Slow flight** (Concorde mit Fahrt und Masse, Landung im Bodeneffekt) und **Tasks** (fünf Aufgaben mit Prüfung).

- **Orte:** Prüfflügel in der Windkanalhalle, Flugzeuge am Himmel, Concorde über der Piste.
- **Rechnung** (`src/js/05-rechnen.js`, ohne Browser prüfbar): Querströmung um eine flache Platte mit zwei Wirbeln (Joukowski-Abbildung, glatter Abfluss an beiden Kanten). Die Rauchfäden folgen diesem Feld. Auftrieb nach Polhamus, Platzpunkt aus Messungen der NASA, Schiebeflug mit eigener wirksamer Pfeilung je Seite, Rollschwingung als Grenzzyklus, Langsamflug der Concorde.
- **Wirbel** (`33-wirbel.js`): Rauchfäden, Lichtschnitt mit Teilchen, Saugberge und Wasserdampf als echtes Volumen.
- **Flugzeuge aus dem Repo:** Concorde, F/A-18C und A321neo. Das kleine Blech an der Gondel des A321neo ist hier ergänzt.
- **Lehrwerte, keine Herstellerdaten:** Saugdruck, Widerstand, Schub, Rollmomente, Bodeneffekt und alle Werte der F/A-18C. Die Übereinstimmung mit den Messungen: Höchstauftrieb auf etwa 0.13 genau, Platzpunkt an der Hinterkante wie gemessen.
- **Quellen:** [Wentz und Kohlman, Wirbelplatzen an schlanken Flügeln, NASA CR-98737](https://ntrs.nasa.gov/citations/19690005430), [Rollschwingung am 80°-Delta, NTRS 19970017824](https://ntrs.nasa.gov/citations/19970017824), [Concorde, Stick Shaker und Wirbelauftrieb, Berichte der Besatzungen](https://paulross.github.io/pprune-concorde/docs/Stick_Shaker0.html), [Bleche an den Gondeln der DC-10](https://yarchive.net/air/airliners/dc10_nacelle_strakes.html).

Bauen: `node delta-wings/src/build.js`, prüfen: `node delta-wings/src/pruefen.js` (1234 Prüfungen). Nach Änderungen an den Flugzeugen, an `steuerung/src/js/20-szene.js`, `25-welt.js`, `28-verformen.js`, `winglets/src/js/26-boden.js`, `30-stroemung.js`, `35-pruefling.js`, `fluegelformen/src/js/35-kanal.js` oder an `gemeinsam/` neu bauen. Für Tests steht `window.DWV` bereit: `DWV.stop = true` hält die Bildschleife an, `DWV.frame(jetzt, dt)` zeichnet ein Bild, `DWV.openLesson(k, schritt)` öffnet eine Lektion.
