# F-22A Raptor

`f-22/` (auf Englisch) zeigt die F-22A Raptor der US Air Force von aussen bis zur Turbine: Zelle mit Kanten gegen das Radar, schräge Einläufe, Waffenschächte, zwei F119-PW-100 mit Nachbrenner und schwenkbarer Flachdüse, Kraftstoff, Hydraulik, Elektrik, Radar und Cockpit (081 Aerodynamik, 021 Flugzeugkunde, 040 Höhe und Sauerstoff, 062 Radar; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/f-22](https://djsunji.github.io/3dshizzl/f-22/)

- 72 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das linke Triebwerk lässt sich aufschneiden
- Radarwellen an den Kanten, Reichweite eines Radars mit der vierten Wurzel der Echofläche, Türen der Waffenschächte und Aussentanks mit ihrem Widerstand
- Durch Mach 1 und ohne Nachbrenner im Überschall (Supercruise); schräger und senkrechter Stoss am Einlauf mit Druckverlust
- Kurvenflug bis 9 g, V-n-Diagramm, instabile Auslegung mit Neutralpunkt und Schwerpunkt
- Anstellwinkel bis 60° mit Schubvektor und zum Vergleich ohne; Rollen und Bremsen nur mit den Rudern
- Triebwerke mit der APU anlassen, Nachbrenner und Düse, Ausfall eines Triebwerks
- Hydrauliksysteme und Generatoren einzeln abschalten, Tanks leeren, in der Luft tanken, Radarstrahl schwenken
- Druckkabine und nutzbare Zeit ohne Sauerstoff
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage
- Aussehen nach Fotos der US Air Force (22.12.2026 überarbeitet): Bug mit scharfer Kante und schrägen Flanken, flache goldverspiegelte Kanzel mit Verkleidung in den Rücken, Tarnflecken mit hellerem Hof, Hoheitszeichen an der Einlaufseite, Kennung FF AF 03 042 (03-4042, der erste Raptor im Einsatzverband in Langley)

## Bauen

Die Quellen liegen in `f-22/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-fluegel.js`; `15-cockpit.js`; `17-fahrwerk.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt der F/A-18C.

```sh
node f-22/src/build.js
node f-22/src/pruefen.js
```

`build.js` fügt alles zu `f-22/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und die durchsichtigen Menschen im Cockpit (`glasmensch.js`) aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Nur öffentliche Quellen: Masse, Massen und Leistungen nach dem Datenblatt der US Air Force, Pfeilung, Neutralpunkt und Schwerpunkt nach den [Unterlagen von W. H. Mason (Virginia Tech)](https://archive.aoe.vt.edu/mason/Mason_f/F22Spr11.pdf), Werkstoffe nach [FlightGlobal](https://www.flightglobal.com/building-the-f-22/11042.article), Hydraulik und Elektrik nach globalsecurity.org, Sauerstoffprobleme 2011 nach der [Anhörung im US-Kongress](https://www.govinfo.gov/content/pkg/CHRG-112hhrg76215/html/CHRG-112hhrg76215.htm).

Angenähert oder als Lehrwerte gewählt sind Auftriebs- und Widerstandskurven, Klappenplan, die Grenze von 28° ohne Schubvektor, Aufteilung der Tanks, Kabinendruck, Ablenkung am Einlauf (10°), alle Echoflächen, Radstand und Spur, Neigung der Seitenflossen (28°), das Innere der Triebwerke, Leitungen, Geräteplätze und die Anzeigen im Cockpit. Die Kennung AF 09 000 ist ein Platzhalter.
