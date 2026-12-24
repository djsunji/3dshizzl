# Wasserhosen und Staubteufel (Waterspouts & Dust Devils)

`waterspouts/` (Seitentitel «Waterspouts & Dust Devils», auf Englisch) zeigt für das Fach 050 Meteorology die kleinen Wirbel: wie Staubteufel und Wasserhosen entstehen, wie sie sich vom Tornado unterscheiden, was der METAR meldet und was das für die Landung und das abgestellte Flugzeug heisst (Dejan, 23.12.2026). Reiter Lessons · Dust · Water · Compare · Flying. Den Tornado in der Superzelle zeigt `superzelle/`, die Staubwand `haboob/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/waterspouts](https://djsunji.github.io/3dshizzl/waterspouts/)

- Reiter Dust: Staubteufel in drei Grössen, von weitem, aus der Nähe und mit Strömung, auch ohne Staub. Heisser Tag mit Uhrzeit, Wind, Bewölkung und Boden, dazu Temperatur über der Höhe. Luftsäule, die gestreckt wird und schneller dreht
- Reiter Water: Leben einer Wasserhose in fünf Stadien über einem See, vom Boot, aus der Luft und über der Wolkenreihe, mit Flugweg darunter und darum herum. Wetterlage mit Wassertemperatur, Temperatur und Wind in 850 hPa und zusammenströmendem Wind
- Reiter Compare: Staubteufel, Wasserhose und Tornado im gleichen Massstab, mit Tabelle, Windprofil, Druck und den Meldungen PO, VCPO, FC und +FC
- Reiter Flying: Eine Cessna 172 landet durch einen Staubteufel, im kurzen Endanflug, beim Abfangen oder beim Ausrollen, oder startet rechtzeitig durch. Abgestellte Cessna mit und ohne Spannseile
- 20 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `waterspouts/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Wirbel, Tagesgang, Wasserhose, Wetterlage, Landung und Meldungen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Himmel, Volumen für Staub, Schläuche, Gischt und Wolken, Linien über dem Bild; `25-welt.js` Wüste und Flugplatz; `26-see.js` See, Ufer und Boote; `30-dinge.js` Cessna, Seile, Strömung, Luftsäule, Bahnen; `40-ablauf.js` Wetter, Licht und Flug; `60-lektionen.js`; `70-start.js` Kameras, Diagramme, Bedienung).

```sh
node waterspouts/src/build.js
node waterspouts/src/pruefen.js
```

`build.js` holt die Cessna 172 über `instrumente/src/c172-auszug.js` und Rahmen und Volumenwolken aus `gemeinsam/`. Die fertige Seite braucht keine weiteren Dateien aus dem Repo. `pruefen.js` prüft Rechnung und Lektionen ohne Browser. `window.WIRBEL` dient automatischen Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Flugplatz HXXX, See und Meldungen sind erfunden. Stadien, Gischtring ab 40 kt, mittlerer Durchmesser, Dauer und Zugtempo der Wasserhosen nach dem US-Wetterdienst in Key West. Grösse, Tageszeit, Wind, Aufwind und Druck der Staubteufel nach einem Bericht der NOAA (CR-42), Unfälle und Ratschläge nach dem Sicherheitshinweis SA-088 des NTSB. Wetterlage nach dem Verfahren von Szilagyi und nach SRF Meteo. FC und +FC nach den EASA-Regeln zum METAR. Lehrwerte sind: Grenzen von 13 und 17 °C Unterschied zwischen See und 850 hPa, Mächtigkeit der Wolken, Zeitablauf und Wind während des Lebens, Masse des Tornados und Verhalten des Flugzeugs. Die Wirbel drehen in Zeitlupe, das Leben der Wasserhose läuft zwölfmal schneller. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
