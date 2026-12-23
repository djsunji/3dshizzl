# C-130 Hercules: Frachter für kurze, unbefestigte Pisten

`c-130/` (auf Englisch) zeigt die Lockheed C-130H Hercules von aussen bis in den Laderaum: Hochdecker mit Heckrampe, vier Allison T56 mit Vierblattpropellern Hamilton Standard 54H60, Fahrwerk in den Rumpfwülsten, Laderaum mit Paletten oder Fallschirmspringern, acht Tanks, drei Hydrauliksysteme, Elektrik, Zapfluft und Cockpit für fünf (021 Flugzeugkunde, dazu 022, 031, 032 und 081; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/c-130](https://djsunji.github.io/3dshizzl/c-130/)

- 77 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Triebwerk 1 lässt sich aufschneiden
- Rampe und Tor öffnen, Paletten verschieben: Der Schwerpunkt in % MAC wandert mit; Abwurf mit Fallschirm im Flug
- Triebwerk mit fester Welle: Anlassen mit der Luft der APU, immer 100 % Drehzahl, Blattwinkel nach Leistung und Geschwindigkeit, Beta-Bereich und Schubumkehr, NTS und Segelstellung
- Kritisches Triebwerk und VMCA mit Seitenruderbedarf, Auftrieb durch den Propellerstrahl, Kurzstart und Landung auf Erde
- Kraftstofffolge und Crossfeed, Biegung am Flügel, Ausfall von Hydraulik und Generatoren, Enteisung, Kabinendruck
- Cockpit mit Sicht von beiden Pilotensitzen und vom Bordingenieur
- 24 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `c-130/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-steuerung.js`; `15-cockpit.js`; `16-laderaum.js`; `17-fahrwerk.js`; `20-propeller.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node c-130/src/build.js
node c-130/src/pruefen.js
```

`build.js` fügt alles zu `c-130/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und die durchsichtigen Menschen im Cockpit (`glasmensch.js`) aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Kontur folgt dem [Dreiseitenriss auf Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Lockheed_C-130H_Hercules_Line_Drawing.svg) und einem Foto der C-130H 91-1236; Grenzwerte von Triebwerk, Propeller, Klappen und Fahrwerk nach den [C-130H1 Operating Limits](https://www.baseops.net/wp-content/uploads/2015/08/c130h1_Ops_Limits-1.pdf), Masse und Massen nach [GlobalSecurity](https://www.globalsecurity.org/military/systems/aircraft/c-130-specs.htm), Lage der MAC nach NASA CR-112272, V-Stellung nach [Tailhook Topics](https://tailhooktopics.blogspot.com/2017/01/c-130-dihedral.html). Die Werte sind nicht mit dem Flughandbuch abgeglichen. Angenähert sind Auftrieb und Widerstand, Schub und Verbrauch zwischen den Grenzwerten, VMCA, Biegemoment, Start- und Landestrecken, das Innere des Triebwerks, Umrisse der Tanks, Leitungen, Orte der Geräte und die Anordnung im Cockpit. Anlassen, Verbrauch und Druckaufbau laufen gerafft ab. Die Bemalung ist erfunden.
