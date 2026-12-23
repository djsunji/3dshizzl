# Lockheed SR-71 Blackbird: Mach 3,2 in 80 000 ft

`sr-71/` (auf Englisch) zeigt die Lockheed SR-71A von aussen bis in den Einlauf: Titanzelle mit Chines, Deltaflügel, verschiebbare Kegel, zwei J58, Kraftstofftanks, Hydraulik, Sternnavigation, zwei Cockpits und Bremsschirm (081 Aerodynamik und 021 Flugzeugkunde, dazu 022, 040 und 061; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sr-71](https://djsunji.github.io/3dshizzl/sr-71/)

- 72 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das linke Triebwerk mit Einlauf lässt sich aufschneiden
- Von Mach 0,9 durch den Sinkflug bei Mach 1 bis Mach 3,2 beschleunigen: Machkegel, Hauttemperatur, Druckpunkt und Trimmung mit Kraftstoff
- Einlauf: Kegelstoss, Kegelweg 66 cm, Bypassklappen, Unstart mit und ohne Dämpfung, Schubanteile von Einlauf, Triebwerk und Schubdüse
- J58 mit Startwagen und TEB anlassen, Nachbrenner, Umgehungsrohre ab Mach 2, Triebwerksausfall
- Kurvenradius bei Mach 3,2, lecke Tanks am Boden, Landung mit und ohne Bremsschirm
- 23 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `sr-71/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-steuerung.js`; `15-cockpit.js`; `17-fahrwerk.js`; `20-einlauf.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node sr-71/src/build.js
node sr-71/src/pruefen.js
```

`build.js` fügt alles zu `sr-71/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und die durchsichtigen Menschen im Cockpit (`glasmensch.js`) aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Hauptmasse, Massen, Schub, Kegelweg, Rekorde und die Schubanteile bei Mach 2,2 und 3,2 sind veröffentlicht ([NASA FS-030](https://www.nasa.gov/centers/dryden/pdf/495839main_FS-030_SR-71.pdf), [NASA NTRS 19980217098](https://ntrs.nasa.gov/api/citations/19980217098/downloads/19980217098.pdf), [Aircraft Engine Historical Society](https://enginehistory.org/Convention/2013/SR-71Propul/SR-71Propul.shtml), [National Museum of the US Air Force](https://www.nationalmuseum.af.mil/Visit/Museum-Exhibits/Fact-Sheets/Display/Article/198054/)); die Kontur folgt dem [Dreiseitenriss auf Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lockheed_SR-71A_3view.svg). Bei der Überarbeitung vom 22.12.2026 wurde das Modell über diesen Riss gelegt und mit Fotos verglichen ([im Flug](https://commons.wikimedia.org/wiki/File:Lockheed_SR-71_Blackbird.jpg), [Kanzeln von oben](https://commons.wikimedia.org/wiki/File:SR71_closeup.jpg), [von vorn](https://commons.wikimedia.org/wiki/File:SR-71_Blackbird_Nosedown_View.jpg)): Kanzeln mit ebenen, schrägen Scheiben, scharfem Mittelsteg, schmalem Blechdach und trapezförmigen Fenstern in breiten Rahmen statt einer runden Haube; fast schwarzer, matter, verwitterter Lack mit Kraftstoffschlieren; Bypass- und Zusatzluftklappen schwenken nach innen; Fahrwerk in blankem Metall. Der Kegel steht weiter vor als im Riss, weil sein Stoss bei Mach 3,2 sonst nicht auf die Lippe träfe. Angenähert sind Auftrieb, Widerstand und Trimmung, Schub und Verbrauch zwischen den veröffentlichten Punkten, Hauttemperaturen, Stossfolge im Einlauf, das Innere des J58, Aufteilung der Tanks, Leitungen, Orte der Geräte und die Anordnung in den Cockpits. Beschleunigung, Erwärmung und Verbrauch laufen gerafft ab.
