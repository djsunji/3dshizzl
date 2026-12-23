# Sandsturm und Haboob (Sandstorm & Haboob)

`haboob/` (Seitentitel «Sandstorm & Haboob», auf Englisch) zeigt für das Fach 050 Meteorology die Staubwand vor dem Gewitter: wie sie entsteht, wie Sand und Staub sich bewegen, was METAR, SPECI und SIGMET melden und was das für Anflug und abgestellte Flugzeuge heisst (Dejan, 23.12.2026). Reiter Lessons · Storm · Dust · Airfield · Approach. Den Scirocco zeigt `scirocco/`, Dunst und Sicht `luftmassen/`, das Gewitter selbst `superzelle/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/haboob](https://djsunji.github.io/3dshizzl/haboob/)

- Reiter Storm: Staubwand und Gewitter als echtes Volumen, von vorn, als Ganzes, aufgeschnitten und von oben. Drei Stärken, Zeitleiste vom Abwind bis zum Zerfall, dazu Direktweg und Umweg mit 20 NM Abstand
- Reiter Dust: Boden aus der Nähe mit rollenden, hüpfenden und schwebenden Körnern je nach Wind und Boden. Staubsturm ohne Wand (Tag und Nacht), Staubteufel, treibender und wehender Staub. Weltkugel mit den Staubgebieten
- Reiter Airfield: Die Wand erreicht einen Flugplatz. Sicht, Wind, Temperatur und Druck laufen mit, METAR und SPECI schreiben sich daraus, das SIGMET wird Wort für Wort erklärt. Abgestellte A321neo mit und ohne Abdeckungen
- Reiter Approach: Eine A321neo fliegt der Wand entgegen. Abstand und Stärke sind wählbar, ebenso Weiterfliegen, Abdrehen oder Durchstarten
- 22 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `haboob/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Staubwand, Wetter am Platz, Meldungen, Sandkörner und Anflug, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel, Volumen für Staub und Gewitter, Linien über dem Bild; `25-welt.js` Wüste, Tafelberge, Flugplatz; `30-dinge.js` Flugzeug mit Abdeckungen, Körner, Weltkugel, Pfeile; `40-ablauf.js` Wetter, Licht und Flug; `60-lektionen.js`; `70-start.js` Kameras, Diagramme, Bedienung).

```sh
node haboob/src/build.js
node haboob/src/pruefen.js
```

`build.js` holt die A321neo aus `a321neo/` und Rahmen und Volumenwolken aus `gemeinsam/`. Das Bild der Erde (`earth.webp`) lädt die Seite aus `navigationsglobus/`. `pruefen.js` prüft Rechnung und Lektionen ohne Browser. `window.HABOOB` dient automatischen Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Landschaft, Flugplatz HXXX und Gewitter sind erfunden. Höhe, Breite, Zugtempo und Sicht der Staubwand nach Berichten des US-Wetterdienstes über Arizona, Bewegung der Körner nach Kok und anderen (2012), Schwelle nach Shao und Lu, Sinkgeschwindigkeit nach Ferguson und Church, Grenzen für HVY DS und HVY SS nach dem SIGMET-Leitfaden der ICAO für Asien und Pazifik. Khartum 2005 nach dem Bericht der Flight Safety Foundation zur Untersuchung der AAIB (Bericht 5/2007); die 3D-Ansicht dazu zeigt nicht den echten Flug. Lehrwerte sind: Zeitablauf, Temperatursturz, Druckanstieg, Böen, Aufbau von Nase und Kopf, Wind am Gleitweg und Verhalten des Flugzeugs, Grenzen von DS und BLDU nach der Sicht. Die Körner sind stark vergrössert gezeichnet. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
