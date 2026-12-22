# PBN: RNAV, RNP, RF-Legs und LPV (Performance-based Navigation)

`pbn/` (Seitentitel «PBN: RNAV, RNP, RF Legs & LPV», auf Englisch) zeigt die leistungsbasierte Navigation für die Fächer 062 Radio Navigation und 010 Air Law (Dejan, 18.12.2026). Ein A321neo fliegt RNP-Anflüge auf die Piste 24 eines erfundenen Alpentals. Das Modell ergänzt `gnss/` (Satelliten, DOP, RAIM, SBAS) und `verfahren/` (Holding, SID, STAR, Hindernisfreiheit) und wiederholt deren Inhalt nicht. Reiter Lessons · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pbn](https://djsunji.github.io/3dshizzl/pbn/)

- Zwei Verfahren: «RNP Y RWY 24 (AR)» mit zwei RF-Legs durch das enge Tal (RNP 0.3, 0.15 oder 0.1) und «RNP Z RWY 24» als T-Anflug über das offene Becken mit den Minima LPV, LNAV/VNAV und LNAV; Fehlanflug als CF und DF mit Linkskurve
- Röhre für 1 × RNP (grün, 95 % der Flugzeit) und 2 × RNP (orange, Integritätsgrenze); die Röhre wird im Endanflug von 1 NM auf 0.3 NM schmal
- Gesamtfehler TSE = PDE + FTE + NSE als drei Balken am Flugzeug; Autopilot, Handflug, schlechtes Navigationssignal; EPU wächst nach «GNSS lost», bis NAV ACCUR DOWNGRAD und UNABLE RNP kommen und die Crew durchstartet
- Fly-by mit Kurvenvorhalt Y = R · tan(Δ/2) und Geister bei 140 kt und 230 kt, Fly-over mit Überschiessen; Bahnabschnitte IF, TF, CF, DF und RF; RF-Leg gegen Fly-by im Vergleich, Querneigung tan φ = GS² / (g · R) mit Wind
- Minima-Ebenen LPV DA, LNAV/VNAV DA und LNAV MDA, 3°-Pfad, Baro-VNAV bei Kälte und Hitze (wahrer Pfad zu tief oder zu hoch, Mindesttemperatur)
- Navigationsspezifikationen RNAV 10 bis RNP AR APCH als Tabelle; Gelände mit Fels, Schnee, Feldern, See und Fluss, Detailtextur nach Landbedeckung (Baumkronen, Klüfte, Wiese), 3D-Wald nahe den Bahnen, Dörfer mit Strassen, Satteldächern und Kirche, Flugplatz mit Turm und Hallen, Dunst in der Ferne, Schatten des Flugzeugs am Boden; Cumulus als Volumenwolken (`gemeinsam/volumenwolken.js`, Bäusche nur ohne WebGL2)
- 17 Lektionen in vier Gruppen (PBN basics, Waypoints and legs, RNP approach minima, RNP AR), je mit «Exam tip» und Frage; Beschriftung sparsam nach Vorschlag B
- Reiter Fly: Verfahren, Start (IAF, FAF, 4 km), RNP im AR-Endanflug, Landen oder Durchstarten, Wind, ISA-Abweichung, Fehler, Röhren, Pfade; Practice mit rund 35 Fragen (Navspecs, Errors, Legs, Minima, RNP AR), Punkte bleiben im Browser
- Ansichten Overview, Behind the A321, Pilot, Profile und Map

## Bauen

Die Quellen liegen in `pbn/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Fixpunkte, Verfahren, Bahnaufbau mit Fly-by, Fly-over, CF, DF und RF, Höhen, Geschwindigkeiten, RNP, Minima, Temperatur und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` aus `winddreieck/`; `25-gelaende.js` Tal, Textur, Piste und Dörfer; `27-baeume.js` 3D-Wald; `30-objekte.js` A321neo, Röhren, Pfade, Fixpunkte, Minima, Fehlerbalken; `35-wolken.js`; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). Der A321neo kommt über `a321neo/src/a321-auszug.js`.

```sh
node pbn/src/build.js
node pbn/src/pruefen.js
```

baut `pbn/index.html` und prüft den Rechenkern (518 Prüfungen: Fixpunkte und Höhen, beide Bahnen, RF-Krümmung, Fly-by- und Fly-over-Geometrie, langsamer und schneller Kurvenflug, Fehlanflug, Querneigung, Wind, Temperatur, Reihenfolge der Minima, Navspecs, Übungsfragen). Im Browser steht `window.PBN` für Tests bereit.

## Hinweis

Lernmodell, nicht für die Navigation. Tal, Wegpunkte, Verfahren und Minima sind erfunden (Schwelle 1'500 ft, 3°-Gleitpfad, LPV DA 1'700 ft). Der Temperaturfehler von Baro-VNAV ist vereinfacht (wahre Höhe über der Schwelle im Verhältnis der absoluten Temperaturen). Die EPU wächst nach dem Ausfall von GNSS absichtlich schnell. Abstände und Höhen im echten Massstab, das Flugzeug vergrössert. Inhalt nach den EASA-Lernzielen 062 (PBN) und ICAO Doc 9613. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
