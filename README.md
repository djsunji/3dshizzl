# 3dshizzl

Interaktive 3D-Modelle, die direkt im Browser laufen.

## CFM LEAP-1A, Triebwerk im Schnitt

`leap-1a/` ist ein interaktives Schnittmodell des Mantelstromtriebwerks CFM LEAP-1A, das den Airbus A320neo antreibt.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/leap-1a](https://djsunji.github.io/3dshizzl/leap-1a/)

- 32 Baugruppen einzeln ein- und ausblenden oder durchsichtig schalten
- Längsschnitt (90°, 180°, 270°), Querschnitt und Explosionsansicht
- Triebwerkslauf vom Anlassen bis zum Startschub, mit Schubumkehr
- Beschriftungen, Messstationen mit Druck und Temperatur, Luftstrom
- Menüs ausblendbar, damit die Turbine das ganze Bild füllt (Knopf «Menü ausblenden» oder Taste M), Vollbild mit Taste F, wo der Browser es erlaubt
- Bedienung mit Maus oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Klick auf ein Bauteil zeigt Aufgabe und Kenndaten, ein Doppelklick fährt heran.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `leap-1a/index.html` im Browser zu öffnen. Die Seite lädt three.js (r128) und die Schriften aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

### Bauen

Die Quellen liegen in `leap-1a/src/`: `src/js/` enthält den Code in Teilen (Grundlagen, Fan, Kerntriebwerk, Wellen, Gondel, Systeme, Bedienung), `src/shell.html` die Seite mit Layout und Stil.

```sh
sh leap-1a/src/build.sh
```

fügt alles zu `leap-1a/index.html` und `leap-1a/leap1a.js` zusammen.

### Hinweis

Lehrmodell mit den Hauptabmessungen des Originals, kein offizielles Material von CFM International. Grundlage sind öffentlich zugängliche Angaben: EASA-Kennblatt E.110, Schulungsunterlagen zum A320neo und Angaben von CFM. Innere Konturen, Schaufelzahlen und Leitungsverläufe sind angenähert und keine Herstellerdaten.

## Navigationsglobus, General Navigation auf der Kugel

`navigationsglobus/` ist ein interaktiver 3D-Globus für die ATPL-Theorie General Navigation: zwei Positionen setzen, Thema wählen, Konstruktion auf der Kugel ansehen und den Rechenweg ablesen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/navigationsglobus](https://djsunji.github.io/3dshizzl/navigationsglobus/)

- Positionen eingeben, Beispiele laden oder eine von 197 Hauptstädten wählen; A und B lassen sich direkt auf dem Globus verschieben
- Sieben Themen mit Rechenweg: Position, Departure, Convergency und Conversion Angle, Grosskreis und Kursgleiche, Variation, Karten (Mercator, Lambert, polar-stereografisch), Zeit mit Sonnenstand und Tag-Nacht-Grenze
- Übungsmodus «Üben» mit 46 Arten von Rechenaufgaben und 58 Verständnisfragen; nach dem Prüfen zeigt der Globus die Lösung
- Gradnetz im Stil einer Luftfahrtkarte oder echte Farben als Satellitenbild, jeweils hell oder dunkel
- «Nur Globus» blendet Menü, Anzeige und Rechenweg aus (Knopf im Menü oder Taste M, zurück mit Esc), Vollbild mit Taste F, wo der Browser es erlaubt
- Bedienung mit Maus, Tastatur oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Pfeiltasten drehen. Ein Klick auf eine Hauptstadt setzt A oder B dorthin.

### Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal läuft die Seite auch direkt als Datei (`navigationsglobus/index.html`), nur die echten Farben brauchen einen Webserver, weil das Satellitenbild nachgeladen wird: zum Beispiel `python3 -m http.server` im Ordner `navigationsglobus/` starten und `http://localhost:8000` öffnen. Die Schrift Overpass kommt von Google Fonts.

### Bauen

Die Quellen liegen in `navigationsglobus/src/`: `page.html` (Seite, Layout und Stil), `math.js` (Rechenkern), `app.js` (Globus und Bedienung), `quiz.js` (Übungen), `boot.js` (Start) und `caps.js` (Hauptstädte).

```sh
node navigationsglobus/src/build.js
```

fügt alles zu `navigationsglobus/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

Die Daten entstehen mit den Werkzeugen in `navigationsglobus/src/daten/`:

- Küsten: `node navigationsglobus/src/daten/build_land.js land-50m.json 0.03 0.003 navigationsglobus/land.js`, mit `land-50m.json` aus dem npm-Paket world-atlas@2.0.2 (Natural Earth 1:50 Mio.)
- Hauptstädte: `node navigationsglobus/src/daten/build_caps.js ne_110m_populated_places.geojson cities.json navigationsglobus/src/caps.js`, mit Natural Earth (Populated Places) und dem npm-Paket cities.json (GeoNames)
- Satellitenbild: `python3 navigationsglobus/src/daten/build_earth.py earth-blue-marble.jpg navigationsglobus/earth.webp` (braucht Pillow), mit dem Bild der NASA aus dem npm-Paket three-globe

### Hinweis

Lernhilfe für die Theorie, nicht für Flugvorbereitung oder Navigation im Flug. Gerechnet wird wie in der Prüfung auf der Kugel mit 1′ Grosskreisbogen = 1 NM; Kurse sind rechtweisend. Variation aus dem World Magnetic Model WMM2025 (NOAA und British Geological Survey), gültig bis Ende 2029. Küsten und Hauptstädte: Natural Earth (gemeinfrei) und GeoNames (CC BY 4.0). Satellitenbild: NASA Earth Observatory, Blue Marble Next Generation mit Relief und Meerestiefen.
