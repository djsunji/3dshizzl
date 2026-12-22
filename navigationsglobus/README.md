# Navigationsglobus, General Navigation auf der Kugel

`navigationsglobus/` ist ein interaktiver 3D-Globus für die ATPL-Theorie General Navigation: zwei Positionen setzen, Thema wählen, Konstruktion auf der Kugel ansehen und den Rechenweg ablesen. Die Seite ist auf Englisch, für angehende Linienpilotinnen und Linienpiloten, mit den Begriffen der EASA-Prüfung. Im gemeinsamen Menü stehen Themen und Übungen unter Lessons, die Route unter Parts, die Einstellungen des Globus unter View und Anleitung und Quellen unter Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/navigationsglobus](https://djsunji.github.io/3dshizzl/navigationsglobus/)

- Positionen eingeben, Beispiele laden oder eine von 197 Hauptstädten wählen (Suche auf Englisch oder Deutsch); A und B lassen sich direkt auf dem Globus verschieben
- Sieben Themen: Position, Departure, Convergency und Conversion Angle, Great Circle und Rhumb Line, Variation, Karten (Mercator, Lambert, polar-stereografisch), Zeit mit Sonnenstand und Tag-Nacht-Grenze. Auf den ersten Blick steht nur das Wichtigste da; Rechenweg, Theorie, Koordinaten und alle Werte lassen sich aufklappen
- Übungsmodus «Practice»: pro Thema mindestens 20 Aufgaben (zusammen 70 Arten von Rechenaufgaben und 75 Verständnisfragen), in Runden zu 20 Aufgaben mit Punktestand; nach dem Prüfen zeigt der Globus die Lösung
- Standardmässig Satellitenbild, umschaltbar auf ein Gradnetz im Stil einer Luftfahrtkarte; Oberfläche hell oder dunkel
- «Hide menu» (Taste M) zeigt nur noch den Globus, «Full screen» (Taste F) schaltet das Vollbild des Browsers, wo er es erlaubt
- Bedienung mit Maus, Tastatur oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Pfeiltasten drehen. Ein Klick auf eine Hauptstadt setzt A oder B dorthin.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal läuft die Seite auch direkt als Datei (`navigationsglobus/index.html`), nur das Satellitenbild braucht einen Webserver, weil es nachgeladen wird (ohne Server zeigt der Globus flache Ersatzfarben): zum Beispiel `python3 -m http.server` im Ordner `navigationsglobus/` starten und `http://localhost:8000` öffnen. Die Schrift Overpass kommt von Google Fonts.

## Bauen

Die Quellen liegen in `navigationsglobus/src/`: `page.html` (Seite, Layout und Stil), `math.js` (Rechenkern), `app.js` (Globus und Bedienung), `quiz.js` (Übungen), `boot.js` (Start) und `caps.js` (Hauptstädte).

```sh
node navigationsglobus/src/build.js
```

fügt alles zu `navigationsglobus/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

Die Daten entstehen mit den Werkzeugen in `navigationsglobus/src/daten/`:

- Küsten: `node navigationsglobus/src/daten/build_land.js land-50m.json 0.03 0.003 navigationsglobus/land.js`, mit `land-50m.json` aus dem npm-Paket world-atlas@2.0.2 (Natural Earth 1:50 Mio.)
- Hauptstädte: `node navigationsglobus/src/daten/build_caps.js ne_110m_populated_places.geojson cities.json navigationsglobus/src/caps.js`, mit Natural Earth (Populated Places) und dem npm-Paket cities.json (GeoNames)
- Satellitenbild: `python3 navigationsglobus/src/daten/build_earth.py earth-blue-marble.jpg navigationsglobus/earth.webp` (braucht Pillow), mit dem Bild der NASA aus dem npm-Paket three-globe

## Hinweis

Lernhilfe für die Theorie, nicht für Flugvorbereitung oder Navigation im Flug. Gerechnet wird wie in der Prüfung auf der Kugel mit 1′ Grosskreisbogen = 1 NM; Kurse sind rechtweisend. Variation aus dem World Magnetic Model WMM2025 (NOAA und British Geological Survey), gültig bis Ende 2029. Küsten und Hauptstädte: Natural Earth (gemeinfrei) und GeoNames (CC BY 4.0). Satellitenbild: NASA Earth Observatory, Blue Marble Next Generation mit Relief und Meerestiefen.
