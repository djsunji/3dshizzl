# Luftraum Zürich, Luftraumstruktur und Klassen

`luftraum/` (Seitentitel «Airspace Structure & Classes», auf Englisch) zeigt den echten Luftraum um den Flughafen Zürich für die Fächer 010 Air Law und 090 Communications: Kontrollzonen, Nahkontrollbezirk (TMA) und die Klassen C, D, E und G über echtem Gelände.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/luftraum](https://djsunji.github.io/3dshizzl/luftraum/)

- Gebiet 140 × 96 km von Olten bis St. Gallen, Gelände (250-m-Raster) und Luftbild SWISSIMAGE von swisstopo. Die Höhen sind überhöht: vierfach in den 3D-Ansichten, zehnfach in den Querschnitten (Regler im Reiter View)
- Lufträume aus den Geodaten des BAZL: CTR Zürich (D, GND bis 4500 ft), TMA Zürich (C) mit 17 Sektoren bis FL100, CTR und TMA Dübendorf (D, militärisch), dazu G bis 2000 ft über Grund, E darüber bis FL100 und C über FL100 (Swiss Radar)
- 15 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage: Aufbau und Klassen, rund um Zürich (CTR, TMA, E, G, über FL100, Dübendorf und HX-Sektoren), nahe am Boden (die Enge unter TMA 1) und Durchfliegen (VMC-Minima, 250 kt, drei Flüge)
- Querschnitt wie im Lehrbuch: die südliche oder östliche Hälfte weg, fester Boden im Schnitt, jede Klasse farbig mit Unter- und Obergrenze beschriftet, Höhenskala, Hintergrund im Dunst
- Drei Flüge (Reiter Fly): VFR von Fricktal-Schupfart nach Schaffhausen unter der TMA durch, IFR-Abflug Piste 32 und ILS-Anflug Piste 14. Eine Anzeige nennt an jeder Stelle Klasse, Höhe über Meer und über Grund, Freigabe, Funk, Transponder, Tempo, VMC oder Staffelung und die zuständige Stelle. Um den VFR-Flug zeigt ein Zylinder die Abstände von 1500 m und 1000 ft zu Wolken
- Schönwetter-Cumuli mit flacher Unterseite und Schatten am Boden, Himmel mit Sonne, bei dunkler Seite Nacht
- Reiter Airspace: alle Lufträume mit Grenzen, einzeln ein- und ausblenden; ein Klick zeigt die Regeln der Klasse

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf einen Luftraum zeigt seine Grenzen und Regeln.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie die Luftbilder als Dateien lädt. three.js (r147) und die Schriften kommen aus dem Netz.

## Bauen

Die Quellen liegen in `luftraum/src/`: `page.html` (Seite, Layout und Stil) und `main.js` (der Code).

```sh
node luftraum/src/build.js
```

fügt alles zu `luftraum/index.html` zusammen. Die Daten daneben (`zh-data.js` mit Lufträumen, Gelände und Flugplätzen, `zh-aerial.webp` und `zh-airport.webp`) entstehen mit den Python-Skripten in `luftraum/werkzeug/` aus den Geodaten des Bundes (geo.admin.ch): `fetch_dem.py` holt das Gelände, `compose.py`, `compose2.py` und `harmonize.py` setzen das Luftbild zusammen, `daten.py` schreibt `zh-data.js`.

## Hinweis

Lernmodell, nicht für die Flugvorbereitung. Massgebend sind die Luftfahrtkarte und das AIP der Schweiz. Seitliche Grenzen nach den Geodaten des BAZL, Höhen nach der Verfügung des BAZL vom 17.12.2025 und der AIC 001/2025 B: Die TMA Zürich reicht bis FL100 (die Geodaten nennen noch FL195). Regeln nach SERA (Verordnung (EU) Nr. 923/2012, Anhang 4 und SERA.5001) und ICAO Annex 11. Gelände und Luftbild © swisstopo. Die Flugwege sind Beispiele, keine veröffentlichten Verfahren. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
