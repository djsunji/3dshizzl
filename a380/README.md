# Airbus A380, Lehrmodell mit zwei Decks

`a380/` ist ein interaktives 3D-Modell der Airbus A380-800 mit vier Rolls-Royce Trent 900 in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a380](https://djsunji.github.io/3dshizzl/a380/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte Hauptdeck und Oberdeck, Cockpit, Kabinen, Flugphasen, Fahrwerk, Droop Noses, Vorflügel und Landeklappen CONF 0 bis FULL, Hydraulik grün und gelb mit 5000 psi, Kraftstoff, Luft und Strom, Schubumkehr an den Triebwerken 2 und 3) und Rundgang (9 Stationen: Masse, zwei Decks, Flügel mit Wingtip Fence, Trent 900, Hochauftrieb, 22 Räder auf fünf Fahrwerken, Cockpit zwischen den Decks, Decks und Fracht, Systeme)
- Rumpf, Nase, Türen, Fenster, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Dreiseitenansicht im Airbus-Dokument «A380 Aircraft Characteristics, Airport and Maintenance Planning» gelegt (Masse, Türpositionen und Bodenfreiheiten aus demselben Dokument)
- Nase und Cockpitscheiben sind zusätzlich an drei Fotos von Wikimedia Commons eingemessen (Emirates A6-EEA von vorn, Emirates A6-EDU von der Seite, Frontnahaufnahme «Airbus.A380.Headshot»): Kameraposen und Scheibenumrisse gemeinsam ausgeglichen, Restfehler 1 bis 3 Pixel
- Standplatz frei nach dem Flughafen Zürich

## Bauen

```sh
a380/src/build.sh
```

fügt `a380/src/js/*.js` zu `a380/a380.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

## Hinweis

Lehrmodell, kein offizielles Material von Airbus oder Rolls-Royce und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht.
