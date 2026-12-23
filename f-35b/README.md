# F-35B Lightning II

`f-35b/` (auf Englisch) zeigt die F-35B, die F-35 mit Hubgebläse, die kurz startet und senkrecht landet: Zelle, Hubsystem mit Welle, Kupplung, Getriebe, Schwenkdüse und Roll Posts, das Triebwerk F135-PW-600, Einläufe mit Beule statt Spalt, Kraftstoff, 270-V-Netz, Sensoren und Cockpit mit Helmvisier (081 Aerodynamik, 021 Flugzeugkunde, 032 Flugleistung; Dejan, 22.12.2026). Reiter Lessons · Parts · Fly · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/f-35b](https://djsunji.github.io/3dshizzl/f-35b/)

- 74 Bauteile zum Antippen, Ausblenden und Durchsichtigmachen; Hubgebläse, Kupplung und Triebwerk lassen sich längs aufschneiden
- Aussenform und Lackierung nach dem Seitenriss des Herstellers und nach Fotos: schräg abfallende Schultern über den Einlaufkanälen, gewölbte Flanken, gezackte Verkleidung um die Düse, Schacht- und Fahrwerksklappen mit Dicke und Rippen, dunkel getönte Haube mit gezacktem Rahmen, Bügel und Sprengschnur, dunkles Grau mit helleren Streifen über den Fugen, eigene Bilder für Rücken, Bauch und Flanke
- Senkrecht starten, schweben, auf der Stelle drehen, seitwärts gleiten und senkrecht landen; die Regler bedienen das Flugzeug auch von Hand
- Umbau im Flug: Klappen öffnen, die Kupplung bringt das Gebläse auf Drehzahl, die Verriegelung greift, die Düse schwenkt
- Kurzstart mit 15 bis 27 t, Übergang vom Flügel auf die Strahlen, rollende Landung mit 70 kt, Landung auf einem Schiffsdeck in Fahrt
- Kräfte und Momente der vier Strahlen, Schwebemasse bei Hitze und in der Höhe, Sog und Fontäne in Bodennähe
- Mach 1,6 mit Widerstandskurve und Machkegel, Kurven bis 7 g mit V-n-Diagramm, schräger und senkrechter Stoss am Einlauf
- Triebwerk anlassen, Nachbrenner, Generatorkanäle und Stellantriebe ausfallen lassen, Kraftstoff ablassen, in der Luft tanken
- 25 Lektionen, je mit Erklärung, Knöpfen, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `f-35b/src/`: `page.html` und `js/` (`00-rechnen.js` Rechenkern, auch mit `node` prüfbar; `05-grundlagen.js`; `07-flugplatz.js` Landefläche, Piste und Schiff; `10-zelle.js`; `12-fluegel.js`; `15-cockpit.js`; `17-fahrwerk.js`; `20-hubsystem.js`; `25-triebwerk.js`; `30-systeme.js`; `40-texte.js`; `45-lektionen.js`; `50-lauf.js`; `55-pfeile.js`; `60-bedienung.js`; `70-start.js`). Der Aufbau folgt der F-22A.

```sh
node f-35b/src/build.js
node f-35b/src/pruefen.js
```

`build.js` fügt alles zu `f-35b/index.html` zusammen und nimmt den Rahmen, die Volumenwolken und die durchsichtigen Menschen im Cockpit (`glasmensch.js`) aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` für automatische Prüfungen; diese Datei gehört nicht ins Repository.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Nur öffentliche Quellen: Masse und Leistungen nach dem [Datenblatt des Herstellers](https://www.f35.com/) und der [Royal Air Force](https://www.raf.mod.uk/aircraft/lightning/), Hubsystem mit Schubanteilen, Kupplung und Schwenkdüse nach Rolls-Royce und Wikipedia ([LiftSystem](https://en.wikipedia.org/wiki/Rolls-Royce_LiftSystem), [F135](https://en.wikipedia.org/wiki/Pratt_%26_Whitney_F135)), Steuerung im Schweben nach [Ingenia](https://www.ingenia.org.uk/), Umriss, Fugen und Farbton nach dem Seitenriss, der Draufsicht und Fotos auf [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Lockheed_Martin_F-35B_Lightning_II), Sog und Fontäne nach Berichten der NASA, rollende Landung nach [Wikipedia (SRVL)](https://en.wikipedia.org/wiki/Shipborne_rolling_vertical_landing).

Angenähert oder als Lehrwerte gewählt sind Auftriebs- und Widerstandskurven, Hubverlust in Bodennähe, Schwebemasse bei Hitze und Höhe, Startstrecken, Steuergesetze, Zeiten der Abläufe, Kupplungstemperatur, Aufteilung der Tanks, das Innere des Triebwerks, Leitungen, Geräteplätze und die Anzeigen im Cockpit und im Helm. Das Schiff ist ein neutrales Beispiel, die Kennung ein Platzhalter.
