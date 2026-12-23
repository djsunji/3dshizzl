# F/A-18C Hornet der Schweizer Luftwaffe

`fa-18c/` (auf Englisch) zeigt die F/A-18C Hornet der Schweizer Luftwaffe von aussen bis zur Turbine: Zelle mit Strakes (LEX) und schrägen Seitenflossen, Klappflügel, Fahrwerk, zwei F404-GE-402 mit Nachbrenner, Kraftstoff, Hydraulik, Elektrik, Radar und Cockpit (081 Aerodynamik, 021 Flugzeugkunde, 010 Abfangsignale; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fa-18c](https://djsunji.github.io/3dshizzl/fa-18c/)

- 77 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; das linke Triebwerk lässt sich aufschneiden
- Wirbelauftrieb der Strakes bis 35° Anstellwinkel, Aufplatzen der Wirbel vor den Seitenflossen, Schütteln
- Beschleunigen durch Mach 1 mit Widerstandskurve, Stossfläche und Machkegel
- Kurvenflug bis 7,5 g mit Kräften, Radius und Drehrate; V-n-Diagramm mit der Grenze des Flügels und der Rechner
- Triebwerke mit der APU anlassen, Nachbrenner und Verstelldüse, Ausfall eines Triebwerks
- Beide Hydrauliksysteme und Generatoren einzeln abschalten; Tanks leeren sich mit dem Durchfluss
- Abfangsignale: Flügelwackeln, Wegdrehen, «Land here»
- 23 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `fa-18c/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js`; `10-zelle.js`; `12-fluegel.js`; `15-cockpit.js`; `17-fahrwerk.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt dem A109S.

```sh
node fa-18c/src/build.js
node fa-18c/src/pruefen.js
```

`build.js` fügt alles zu `fa-18c/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und die durchsichtigen Menschen im Cockpit (`glasmensch.js`) aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Umrisse folgen der Dreiseitenansicht der NASA (Dryden, 1998) und Fotos. Der Flügel ist als Trapez aus den Bezugsmassen der NASA gerechnet (Fläche 37,16 m², Spannweite 11,43 m, Streckung 3,5, Zuspitzung 0,35, Vorderkante 26,7° gepfeilt, 3° nach unten geneigt), das Klappgelenk liegt so, dass das Flugzeug gefaltet 8,4 m breit ist. Das Höhenleitwerk hat 47,2° Pfeilung und gerade abgeschnittene Spitzen. Die Lenkwaffen haben die Masse der AIM-9X (3,02 m, 127 mm) und der AIM-120C (3,66 m, 178 mm). Ruderausschläge nach [NASA 19920024160](https://ntrs.nasa.gov/citations/19920024160), Triebwerk nach dem Datenblatt F404 von GE. Angaben zur Schweizer Flotte (26 C und 8 D gekauft, 30 noch vorhanden) nach öffentlichen Quellen, Stand Dezember 2026. Angenähert oder als Lehrwerte gewählt sind Auftriebs- und Widerstandskurven, Klappenplan, Aufteilung der Tanks, Grenze von 7,5 g, Anflug mit 8,1° Anstellwinkel, Anlasszeiten, das Innere der Triebwerke, Leitungen und Geräteplätze. Die Hoheitszeichen sind kräftiger gezeichnet als am echten Flugzeug, und J-5011 steht für irgendein Flugzeug der Staffel.
