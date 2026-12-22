# EFIS, Autopilot und FMS

`cockpit-systeme/` (Seitentitel «EFIS, Autopilot & FMS», auf Englisch) zeigt die Avionik eines Verkehrsflugzeugs für das Fach 022 Instrumentation: Bildschirme, Luftdaten, Trägheitsnavigation, Autopilot mit Flugmodusanzeige und FMS. Gebaut im Cockpit des A321neo aus `a321neo/` (seit 15.12.2026, vorher in der E195-E2), im Anflug auf Zürich Piste 27 (Dejan, 14.12.2026). Betriebsarten, FMA und Bedienung folgen der Airbus-Logik (FCU: ziehen = gewählt, drücken = verwaltet). Reiter Lessons · Displays · Air data · Autopilot · FMS.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/cockpit-systeme](https://djsunji.github.io/3dshizzl/cockpit-systeme/)

- Cockpit des A321neo mit sechs Bildschirmen (PFD, ND, obere und untere ECAM-Anzeige, ND, PFD), FCU und EFIS-Bedienfeldern im Blendschutz, Hauptwarnleuchten, zwei MCDUs, Schub- und Klappenhebel, Sidesticks, Überkopfpaneel. Die Seite zeichnet ihre Anzeigen auf die Bildschirme des A321 (1040 × 800 mittig auf dem quadratischen Bildschirm) und führt die FCU-Fenster (Striche und Punkt bei verwalteten Werten) und die Leuchtbalken von AP1, A/THR, FD und APPR. Oben rechts immer das PFD des Kapitäns. Im Cockpit führt ein Tipp auf einen Bildschirm, die FCU oder eine MCDU dorthin; aus der Nähe lassen sich an der FCU die Tasten drücken, die Drehknöpfe drehen (linke Hälfte zurück, rechte vor) und die Fenster antippen (ziehen oder drücken), an der MCDU die Seitentasten (F-PLN, DIR, PROG, PERF, INIT, DATA) und die linken Zeilentasten; ein Tipp aufs ND oder auf den Drehschalter am EFIS-Bedienfeld wechselt ARC/ROSE/PLAN
- Reiter Displays: Teile des PFD zum Antippen (FMA, Fluglage, Flight director, Fahrt- und Höhenband, Variometer, Kurs, ILS, Radiohöhe), ND als ARC, ROSE und PLAN mit 5 bis 80 NM, Tabelle der Farben (Airbus: aktiv grün, vorgewählt blau, verwaltete Ziele magenta, Flugplan grün)
- Reiter Air data: drei Staurohre, statische Anschlüsse, Anstellwinkelgeber und TAT-Sonde am Bug des A321, Weg der Daten zu den drei ADIRUs und über die Bildschirmrechner (DMC) zu den Anzeigen; was der Luftdatenrechner aus pt, ps und TAT rechnet; verstopftes Pitotrohr, verstopfte statische Öffnung, Ausfall ADR 1 mit Flaggen und Vergleich links/rechts (der betroffene Fühler wird rot). IRS: Ausrichtung am Gate mit Erddrehung (waagrechter und senkrechter Teil, über 78,25° keine Ausrichtung), Drift mit und ohne GNSS. Laserkreisel mit zwei Strahlen, Interferenzstreifen, Lock-in und Dither
- Reiter Autopilot: Steigflug mit NAV, OP CLB und ALT*, die V/S-Falle (Schub am Anschlag, Fahrt fällt), ILS-Anflug mit LOC und G/S bis zum Aufsetzen, freier Flug. FCU mit SPD, HDG, ALT, V/S und den Griffen ziehen/drücken; wer bedient, übernimmt, der Rest des Ablaufs fällt weg. FMA in der Airbus-Reihenfolge Schub · vertikal · seitlich · eingeschaltet, mit aktiven (grün) und vorgewählten (blau) Betriebsarten und Rahmen bei jedem Wechsel
- Reiter FMS: verwalteter Sinkflug aus FL150, MCDU mit F-PLN, PERF (Sinkflug), INIT, PROG und Position monitor, DIR TO über die Zeilentasten, Top of descent, Cost index
- 21 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `cockpit-systeme/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Normatmosphäre, Luftdatenrechner, Flugzeug als Massenpunkt, Autopilot- und Autothrust-Modi, Route und VNAV-Pfad, IRS und Laserkreisel; auch mit `node` prüfbar; `10-basis.js`; `20-szene.js`; `30-flugzeug.js` A321 mit seinem Cockpit, Anker, FCU-Fenster und Leuchten, Sonden, ADIRUs und Bildschirmrechner; `35-welt.js` Gelände, Flughafen, ILS, Route; `40-anzeigen.js` PFD, ND, ECAM (E/WD und SD), MCDU und die Airbus-Namen der Betriebsarten (`abAt`, `abVert`, `abLat`; die Rechnung führt eigene Kürzel wie FLCH, ASEL, LNAV); `45-irs.js` Laserkreisel und Erddrehung; `60-lektionen.js`; `70-start.js` Kameras, Bedienung). Der A321neo kommt beim Bauen aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }` (`window.makeA321Kabine`); `API.ck` in `a321neo/src/kabine-anim.js` gibt Bildschirme, FCU-Zeichnung, Leuchten, Hebel und die Umrechnung eines Treffers auf Blendschutz oder MCDU in mm. Rechenwerte: 75 t, 122,6 m², 2 × 130 kN (so gewählt, dass die Lektionen gleich ablaufen wie vorher), VMO 350 kt; typische Werte, keine Airbus-Daten. Die Bilder auf den Bildschirmen sind Lehrbilder, nicht die Airbus-Darstellung.

```sh
node cockpit-systeme/src/build.js
node cockpit-systeme/src/pruefen.js
```

`DEBUG=1 node cockpit-systeme/src/build.js` schreibt stattdessen `debug.html`.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Bildschirme folgen dem Aufbau der E-Jets (Primus Epic), sind aber vereinfacht gezeichnet und keine Kopie der echten Anzeigen. Die Flugphysik ist ein Massenpunkt (52 t, 103 m², einfache Polare), die Modi und ihre Namen (SPDt/SPDe, FLCH, ASEL, VPTH, VALT, LIM, RETARD) folgen den E-Jets, ihre Regeln sind vereinfacht. Wegpunkte, Höhen und Geschwindigkeiten der Route sind erfunden. Ausrichtzeiten des IRS (10, 12, 17 Minuten, keine Ausrichtung über 78,25°) und Drift sind typische Werte. Für echte Werte gelten das Flughandbuch und die Unterlagen der Flugschule. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
