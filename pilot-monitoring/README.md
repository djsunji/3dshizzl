# Pilot Monitoring (Überwachen im Cockpit)

`pilot-monitoring/` (Seitentitel «Pilot Monitoring», auf Englisch) zeigt, warum ein Pilot eine Abweichung ansieht und trotzdem nicht bemerkt, wie oft ein Blick nötig ist und wie man es richtig anspricht. Für das Fach 040 Human Performance (Dejan, 23.12.2026). Aufmerksamkeit allgemein steht in `informationsverarbeitung/`, das Lagebild in `situational-awareness/`, Betriebsarten in `automation-surprise/`, Checklisten in `sterile-cockpit/`. Hier geht es nur um die Arbeit des Überwachenden. Reiter Lessons · Eyes · Test · Flight · Facts.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pilot-monitoring](https://djsunji.github.io/3dshizzl/pilot-monitoring/)

- Zwei durchsichtige Piloten (nur Hülle) im Cockpit des A321neo, im Endanflug über echter 3D-Landschaft. Strahlen und Ringe zeigen, wohin jeder schaut, Säulen auf den Instrumenten die Blickzeit
- Sechs Arten zu überwachen beim gleichen Fehler: vergleichen, nur hinsehen (gleiche Blicke, aber sieben Mal nicht bemerkt), an einer Aufgabe festhängen, beide Köpfe unten, einer oben, eigener Abstand zwischen zwei Blicken
- Blick durch die Augen des Überwachenden
- Drei Versuche mit dem Lernenden: 75 Sekunden selbst überwachen (mit oder ohne Tippen im FMS, danach die eigene Blickverteilung), in vier Stufen richtig ansprechen, acht Aufgaben jetzt oder später
- Ein ganzer Flug als Profil: grün, gelb, rot nach Anfälligkeit des Flugwegs
- Asiana 214 (San Francisco 2013) Sekunde für Sekunde, mit Zielgeschwindigkeit und PAPI
- Zwei Studien in 3D
- 19 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `pilot-monitoring/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `40-blick.js` Anzeigen, Strahlen, Säulen; `42-ablauf.js` Endanflug; `50-studio.js` Flugprofil, Flug 214, Studien; `55-versuche.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node pilot-monitoring/src/build.js
node pilot-monitoring/src/pruefen.js
```

`build.js` fügt alles zu `pilot-monitoring/index.html` zusammen. Bühne, Volumenwolken, Cockpit, Landschaft und Bildschirme kommen aus `learning-skill/src/js/`, das Flugzeug aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`, die durchsichtigen Menschen aus `gemeinsam/glasmensch.js`, der Rahmen aus `gemeinsam/`. Nach Änderungen dort auch dieses Modell neu bauen.

## Quellen

- Stufen der Anfälligkeit, Blickhäufigkeit, Aufgabenverteilung: [Flight Safety Foundation 2014, A Practical Guide for Improving Flight Path Monitoring](https://hsi.arc.nasa.gov/flightcognition/Publications/Flight_Path_Monitoring_Guide.pdf)
- 60 Flüge, 899 Abweichungen, davon 391 beim Überwachen und 22 bemerkt: [Dismukes und Berman 2010, NASA/TM-2010-216396](https://hsi.arc.nasa.gov/publications/NASA-TM-2010-216396.pdf)
- 200 Meldungen (89 % neben anderen Aufgaben, 75 % in Steig-, Sink- oder Anflug, 30 % beim FMS): [Sumwalt u. a.](https://humansystems.arc.nasa.gov/flightcognition/Publications/FSF_Monitoring_FINAL.pdf)
- Asiana 214: [NTSB AAR-14/01](https://www.ntsb.gov/investigations/AccidentReports/Reports/AAR1401.pdf)

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Die Zahlen der Studien und die Zeitpunkte von Flug 214 sind echt, zwischen den Zeitpunkten ist geradlinig gerechnet. Lehrwerte sind: die Blickfolgen und Blickdauern, die Schwelle, ab der jemand etwas bemerkt, der Tempoverlust von 0,7 kt pro Sekunde, die Grenzen im Versuch, die Dichte der Blickmarken und die Einstufung des Rollens. Flug 214 war eine Boeing 777, das Cockpit im Modell ist das des A321neo. Die Lernziele der EASA konnten beim Bau nicht im Wortlaut abgerufen werden. Die Regeln der eigenen Fluggesellschaft gehen immer vor. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
