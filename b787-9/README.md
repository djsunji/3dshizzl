# Boeing 787-9 Dreamliner, Lehrmodell ohne Zapfluft

`b787-9/` ist ein interaktives 3D-Modell der Boeing 787-9 Dreamliner mit zwei GE GEnx-1B in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/b787-9](https://djsunji.github.io/3dshizzl/b787-9/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte längs, oben offen und quer, Cockpit, Kabine, Flugphasen, Fahrwerk und Türen, Klappenhebel UP bis 30, Speedbrake, Steuerhorn und Pedale, Hydraulik L, C und R mit 5000 psi, Kraftstoff, Luft und Strom ohne Zapfluft, Schubumkehr, Grössenvergleich mit dem A321neo) und Rundgang (9 Stationen: Masse, Rumpf aus CFK-Tonnen, biegsamer Flügel mit Raked Tips, GEnx-1B mit Chevrons, das elektrische Flugzeug ohne Zapfluft, Hochauftrieb mit Drooped Spoilers, Fahrwerk mit elektrischen Bremsen, Cockpit mit HUD, Kabine und Fracht)
- Rumpf, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Seiten-, Drauf- und Vorderansicht im Boeing-Dokument «787 Airplane Characteristics for Airport Planning» (D6-58333 Rev Q) gelegt und decken sich auf Strichbreite
- Nase, Radomnaht und Cockpitfenster sind zusätzlich an sechs Fotos von Wikimedia Commons eingemessen (EVA Air, Jetstar, Thai und Scoot schräg von vorn und von der Seite, Thomson G-TUIC und KLM PH-BHA genau von vorn): Kameraposen und Form gemeinsam ausgeglichen, mit den Linien der Boeing-Seiten- und Draufsicht als weiteren Beobachtungen, Restfehler 1 bis 2 Pixel; die Radomspitze ist rund
- Standplatz frei nach dem Flughafen Zürich

## Bauen

```sh
b787-9/src/build.sh
```

fügt `b787-9/src/js/*.js` zu `b787-9/b787.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

## Hinweis

Lehrmodell, kein offizielles Material von Boeing oder GE Aerospace und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht. Die Triebwerksgondel ist vorn rund 0,1 m grösser als in der Boeing-Zeichnung.
