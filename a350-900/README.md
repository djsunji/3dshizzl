# Airbus A350-900, Lehrmodell des CFK-Langstreckenflugzeugs

`a350-900/` ist ein interaktives 3D-Modell der Airbus A350-900 (A350 XWB) mit zwei Rolls-Royce Trent XWB in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a350-900](https://djsunji.github.io/3dshizzl/a350-900/)

- Zwei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte längs, oben offen und quer, Cockpit, Pilotensicht, Kabine 3-3-3, Flugphasen, Fahrwerk und Türen, Klappenhebel 0 bis FULL mit Droop Nose, Vorflügeln und Klappen, Speedbrake und Bodenspoiler, Sidestick und Pedale, Schubumkehr, Hydraulik Grün und Gelb mit 5000 psi, Kraftstoff, Elektrik, Zapfluft und Klima, Enteisung, RAT, APU, Grössenvergleich mit dem A321neo) und Rundgang (10 Stationen: Masse, Bug mit der schwarzen Maske, CFK-Flügel, hochgebogene Flügelspitze, Trent XWB, Hochauftrieb, Vierrad-Hauptfahrwerk, Cockpit mit Sidesticks und Steuergesetzen, Kabine und Fracht, Systeme 2H/2E)
- Rumpf, Türen, Fenster, Flügelgrundriss, Triebwerkslage, Fahrwerk und Leitwerke sind über die Seiten-, Drauf- und Vorderansicht im Airbus-Dokument «A350 Aircraft Characteristics, Airport and Maintenance Planning» gelegt (Masse, Türpositionen und Bodenfreiheiten aus demselben Dokument)
- Cockpitscheiben und schwarze Maske sind an einem Airbus-Foto von vorn eingemessen und an einem Airbus-Rendering von der Seite nachgeprüft (Restabweichung 1 bis 2 cm); die Nase folgt der Airbus-Zeichnung mit runder Spitze und ist leicht an die Renderings angeglichen, die Lage der Spitze kommt aus der Masstabelle des Dokuments
- Überarbeitung vom 22.12.2026 (realitätsgetreuer): Trent XWB mit 22 verwundenen, gewölbten Fanschaufeln (an der Nabe steil, an der Spitze flach, Vorderkante S-förmig), dunklem Spinner mit Spirale, Leitschaufeln, schallschluckendem Einlaufkanal, blanker Einlauflippe und rund 4° geneigter Einlaufebene; Gondelhaut mit Fugen, Verschlüssen und Wartungsklappen. Hauptfahrwerk mit doppelten Seitenstreben, Drehmomentschere, Bremsleitungen, Rillenreifen, Felgen mit Kühlöffnungen und Bremsen; die Schachtklappen am Bauch öffnen nur während des Ein- und Ausfahrens. Bugfahrwerk mit Lenkzylindern, Schleppöse und Scheinwerfern. Flügel mit überkritischem Profil (flache Oberseite, hochgezogene Unterseite vor der Hinterkante). Neu: Antennen (VHF, TCAS, GPS, SATCOM, ATC/DME, Funkhöhenmesser), Stabentlader an Flügelspitzen und Rudern, Blitzableiterstreifen am Radom, Stauluft-Ein- und -Auslässe der Klimapacks, Ablaufmasten (`src/js/05b-details.js`)
- «Next» im Rundgang steht fest unten und ist in jedem Reiter sichtbar; der Reiter Controls ist aus dem Rundgang heraus nicht mehr leer
- Standplatz frei nach dem Flughafen Zürich

## Bauen

```sh
a350-900/src/build.sh
```

fügt `a350-900/src/js/*.js` zu `a350-900/a350.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

## Hinweis

Lehrmodell, kein offizielles Material von Airbus oder Rolls-Royce und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, das Cockpit innen ist vereinfacht, die Klappenstellungen sind vereinfachte Werte. Die Lage der Antennen, Ablaufmasten und Luftein- und -auslässe ist nach Fotos geschätzt, das Innere des Triebwerks und die Fahrwerkskinematik sind vereinfacht (die Streben falten nicht). Die Airbus-Renderings zeigen die Radomspitze rund 0,2 m weiter hinten und 0,15 m höher als die Masstabelle; das Modell folgt der Tabelle.
