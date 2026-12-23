# Concorde: mit Mach 2 über den Atlantik

`concorde/` (auf Englisch) zeigt die Concorde von aussen bis in den Einlauf: Deltaflügel, Knicknase mit Visier, vier Olympus 593 mit Rampen, Nachbrenner und Schubumkehr, 13 Tanks, Hydraulik, Elektrik, Cockpit für drei und Kabine mit 100 Plätzen (081 Aerodynamik, 021 Flugzeugkunde, dazu 022, 032 und 040; Dejan, 22.12.2026). Die Bemalung ist erfunden, folgt aber dem Original: Rumpf, Flügel und Gondeln ganz weiss (wegen der Hitze bei Mach 2), Farbe nur an der Flosse und als feine Linie; Einlaufkanten schwarz, Düsen und Triebwerksklappen dunkles Metall, Hauptfahrwerk mit Teleskop-Seitenstrebe (abgeglichen mit Fotos auf Wikimedia Commons, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/concorde](https://djsunji.github.io/3dshizzl/concorde/)

- 86 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Triebwerk 1 mit Einlauf lässt sich aufschneiden
- Von Mach 0,95 bis Mach 2 beschleunigen: Machkegel, Wellenwiderstand, Hauttemperatur, Druckpunkt und Trimmung mit Kraftstoff
- Cockpitfenster wie beim Original: Frontscheibe aus zwei Scheiben, Visier aus sechs, je Seite zwei Fenster (nach Dreiseitenriss und heritageconcorde.com)
- Knicknase in allen Stellungen, auch mit Blick aus dem Cockpit; Wirbelauftrieb und Widerstand im Langsamflug
- Einlauf: schräge Stösse an den Rampen, Klappe im Boden, Triebwerksausfall bei Mach 2, Schubanteile von Einlauf, Triebwerk und Düse
- Anlassen mit Luftwagen, Start mit Nachbrenner, Landung mit und ohne Schubumkehr, Ausfall von Hydraulik und Generatoren
- Echte Schatten der Sonne; Innenteile unter der geschlossenen Haut werden nicht gezeichnet, und bei Ruckeln sinkt die Auflösung von selbst
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `concorde/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-steuerung.js`; `15-cockpit.js`; `17-fahrwerk.js`; `20-einlauf.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`).

```sh
node concorde/src/build.js
node concorde/src/pruefen.js
```

`build.js` fügt alles zu `concorde/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und die durchsichtigen Menschen im Cockpit (`glasmensch.js`) aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Schub, Stufenzahl und Schubanteile bei Mach 2 nach [Wikipedia, Olympus 593](https://en.wikipedia.org/wiki/Rolls-Royce/Snecma_Olympus_593), das Umpumpen von rund 20 t Kraftstoff und die Verschiebung des Schwerpunkts um etwa 2 m nach [Heritage Concorde](https://www.heritageconcorde.com/fuel-transfer); die Kontur folgt dem [Riss auf Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Concorde_v1.0.png). Hauptmasse, Massen, Tankinhalte, Nasen- und Klappenwinkel und Startfahrten sind allgemein veröffentlichte Werte und nicht mit dem Flughandbuch abgeglichen. Angenähert sind Auftrieb, Widerstand und Trimmung, Schub und Verbrauch zwischen den veröffentlichten Punkten, Hauttemperaturen, Winkel der Rampen, das Innere des Triebwerks, Umrisse der Tanks, Leitungen, Orte der Geräte und die Anordnung im Cockpit. Beschleunigung, Umpumpen und Verbrauch laufen gerafft ab.
