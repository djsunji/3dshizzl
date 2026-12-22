# Boeing 737-200, Systemmodell der klassischen 737

`b737-200/` ist ein interaktives 3D-Modell der Boeing 737-200 mit zwei Pratt & Whitney JT8D in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/b737-200](https://djsunji.github.io/3dshizzl/b737-200/)

- Drei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte, Cockpit, Pilotensicht, Kabine, Flugphasen, Fahrwerk, Klappen UP bis 40, Krügerklappen, Speedbrake, Steuerhorn und Pedale, Hydraulik A, B und Standby, Kraftstoff, Luft, Schubumkehr mit Bucket-Klappen), Systeme (21 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen) und Flugphysik (12 Lektionen am fliegenden Flugzeug, von den Kräften im Flug bis Mach Tuck und Coffin Corner)
- Rumpf, Flügelgrundriss, Fahrwerk und Leitwerke sind über die Dreiseitenansicht im Boeing-Dokument «737 Airplane Characteristics for Airport Planning» (D6-58325-6 Rev E) gelegt; Türlagen und die Radomspitze auf Höhe der Türschwelle nach den Türzeichnungen desselben Dokuments
- Nase und Cockpitscheiben sind zusätzlich an Fotos von Wikimedia Commons eingemessen (NASA 515 am Boden, Aviogenex YU-ANP und Delta N245WA im Anflug, eine 737 genau von vorn); Radom bis zum vorderen Druckschott mit Fuge, Blitzschutzstreifen nach dem Frontfoto; die oberen «Augenbrauenfenster» sind wie bei vielen Betreibern verschlossen
- Überarbeitung 22.12.2026 nach derselben Dreiseitenansicht (Rev A, 2.2.2): Triebwerke 4,83 m neben der Rumpfmitte und 1,1 m weiter hinten (Düsenende hinter der Flügelhinterkante), Spannweite 28,35 m mit Randbogen, Klappen, Krügerklappen, Vorflügel, Spoiler und Schienenverkleidungen um die neue Gondellage. Gondel mit festem Nasenkegel und Einlaufleitschaufeln des JT8D, Strahlrohr und Target-Schubumkehrer der Advanced: zwei um 35° gedrehte Schalen mit «Fischmaul»-Hinterkante, die an Lenkern nach hinten fahren und hinter der Düse schliessen. Weiter-Leiste fest unten in jedem Reiter
- Standplatz frei nach dem Flughafen Zürich

## Bauen

```sh
b737-200/src/build.sh
```

fügt `b737-200/src/js/*.js` zu `b737-200/b737.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

## Hinweis

Lehrmodell, kein offizielles Material von Boeing oder Pratt & Whitney und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, die Flugphysik rechnet mit vereinfachter Aerodynamik. Die Lage der JT8D ist aus der Draufsicht der Boeing-Zeichnung übernommen; Form und Einzelheiten der Gondel sind angenähert.
