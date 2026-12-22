# Airbus A380, Lehrmodell mit zwei Decks

`a380/` ist ein interaktives 3D-Modell der Airbus A380-800 mit vier Rolls-Royce Trent 900 in der Lackierung «Horizont» von ATPLReady. Die Seite ist englisch und sitzt im gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a380](https://djsunji.github.io/3dshizzl/a380/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte Hauptdeck und Oberdeck, Cockpit, Kabinen, Flugphasen, Fahrwerk, Droop Noses, Vorflügel und Landeklappen CONF 0 bis FULL, Hydraulik grün und gelb mit 5000 psi, Kraftstoff, Luft und Strom, Schubumkehr an den Triebwerken 2 und 3) und Rundgang (9 Stationen: Masse, zwei Decks, Flügel mit Wingtip Fence, Trent 900, Hochauftrieb, 22 Räder auf fünf Fahrwerken, Cockpit zwischen den Decks, Decks und Fracht, Systeme)
- Rumpf, Nase, Türen, Fenster, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Dreiseitenansicht im Airbus-Dokument «A380 Aircraft Characteristics, Airport and Maintenance Planning» gelegt (Masse, Türpositionen und Bodenfreiheiten aus demselben Dokument)
- Nase und Cockpitscheiben sind zusätzlich an drei Fotos von Wikimedia Commons eingemessen (Emirates A6-EEA von vorn, Emirates A6-EDU von der Seite, Frontnahaufnahme «Airbus.A380.Headshot»): Kameraposen und Scheibenumrisse gemeinsam ausgeglichen, Restfehler 1 bis 3 Pixel
- Überarbeitung vom 22.12.2026 (Airbus-Dokument, Ausgabe Dezember 2026, plus ein Foto des Trent 900 von Wikimedia Commons, «A380-trent900.JPG»):
  - Triebwerksgondel nach «Nacelle Dimensions – Trent 900» (Bild 2-12-0): schräg angeschnittener Einlauf (Oberlippe 0,33 m weiter vorn), breite blanke Lippe, dunkle Schallauskleidung, Stösse von Nose Cowl (1,3 m), Fan Cowl (2,18 m) und Schubumkehrer (2,39 m); Kerndüse und Konus enden 8,2 m hinter der Lippe statt wie bisher bei 9,5 m. Fan mit säbelförmigen Schaufeln, schwarzem Spinner und heller Spirale, ein Strake innen an jeder Gondel
  - fünf Klappenschienen-Verkleidungen je Flügel bei 9,36, 13,49, 17,65, 21,87 und 25,97 m (Schienen 2 bis 6, Draufsicht Bild 2-2-0 und Bild 2-3-0); bisher fehlte die äusserste, und die Aussenklappe endete 1,2 m zu weit innen
  - Vorflügel, Droop Noses und die Vorderkante des Höhenleitwerks blank, statische Entlader an Querrudern, Fences, Höhen- und Seitenruder
  - Antennen nach «Antennas and Probes» (Bild 2-11-0): VHF 1 bis 3, SATCOM, GPS, TCAS, ADF, DME, Marker, Radarhöhenmesser, ELT; Luftdatensonden als drei Multi-Function Probes, drei Side-Slip-Sonden, Statikplatten, Standby-Pitot und Eisdetektoren. Lage aus der Zeichnung abgegriffen, auf rund ±0,3 m genau
  - Vorzeichenfehler in `fpt()` behoben: Ein Abstand «nach aussen» schob Teile nach innen. Kabinen- und Cockpitscheiben standen darum vor der Haut, Pitotrohre steckten im Rumpf
  - eingefahrenes Hauptfahrwerk ragte mit Rädern durch Rumpfseite und Bauchverkleidung; es liegt jetzt hinter der geschlossenen Verkleidung (ausgeblendet), Reifen mit Längsrillen
  - Weiter-Leiste der Tour steht fest unten und ist in jedem Reiter sichtbar; der Reiter Controls ist aus der Tour heraus nicht mehr leer
  - weiterhin angenähert: Triebwerksinneres, Fahrwerksbeine und ihre Kinematik (am Flugzeug bleibt das Drehgestell des Rumpffahrwerks beim Einfahren waagrecht), Hauptfahrwerksklappen fehlen, Lackierung ist die von ATPLReady
- Standplatz frei nach dem Flughafen Zürich

## Bauen

```sh
a380/src/build.sh
```

fügt `a380/src/js/*.js` zu `a380/a380.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

## Hinweis

Lehrmodell, kein offizielles Material von Airbus oder Rolls-Royce und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht.
