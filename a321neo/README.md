# Airbus A321neo, Systemmodell und Aussenmodell für die anderen Seiten

`a321neo/` ist ein interaktives 3D-Modell des Airbus A321neo mit zwei CFM LEAP-1A in der Lackierung «Horizont» von ATPLReady (gewählt von Dejan am 14.12.2026: weisser Rumpf über nachtblauem Bauch, das blaue Band dazwischen steigt ins Leitwerk). Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/a321neo](https://djsunji.github.io/3dshizzl/a321neo/)

- Drei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Schnitte, Cockpit, Kabine, Flugphasen, Fahrwerk, Klappen, Türen), Systeme (21 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen) und Flugphysik (12 Lektionen am fliegenden Flugzeug mit Kräften, Winkeln, Druckpunkt, Diagrammen)
- Nase, Cockpitfenster, Türen, Fenster und Triebwerkslage sind an einem Airbus-Bild und den Airbus-Unterlagen (Aircraft Characteristics) vermessen
- Standplatz frei nach dem Flughafen Zürich

Seit dem 14.12.2026 ist der A321neo das Flugzeug in den Seiten TCAS, Radar, Flugprofil, Startstrecken, Hochgeschwindigkeit, Vereisung, Karten, Verfahren, Orientierung, Wirbelschleppen und Stabilität (vorher die E195-E2). `a321neo/src/a321-auszug.js` schneidet dafür das Aussenmodell (Rumpf, Flügel, Leitwerk, Fahrwerk, Gondeln) aus den Quellen und verpackt es als `makeA321(THREE, renderer, opts)`; `a321neo/src/aussen-anim.js` beschreibt die Schnittstelle (Lage, `pose()`, Klappen, Fahrwerk, Flügelpunkte). Die Schnittstelle ist dieselbe wie beim früheren E195-Auszug, darum laufen die Seiten mit ihren alten Stellbefehlen weiter.

## Bauen

```sh
a321neo/src/build.sh
```

fügt `a321neo/src/js/*.js` zu `a321neo/a321.js` zusammen und kopiert `shell.html` nach `index.html`. `leap1a-geo.js` ist die Geometrie aus dem LEAP-1A-Schnittmodell. Die Seite lädt three.js r128; der Auszug läuft in den anderen Seiten unter r147. Nach einer Änderung am Modell die Seiten neu bauen, die es einsetzen (`node <seite>/src/build.js`).

## Hinweis

Lehrmodell, kein offizielles Material von Airbus oder CFM und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, die Flugphysik rechnet mit vereinfachter Aerodynamik. Die Rechenwerte von Flugprofil (`flugprofil/werkzeug/a321-werte.js`: ZFM 68 t, Trip 5,6 t), Startstrecken (MTOM 89 t, 2 × 143 kN, CONF 1+F/2/3) und Hochgeschwindigkeit (S 122,6 m², MMO 0,82, FL 391) sind auf den A321neo umgestellt; die Vereisung nutzt zusätzlich `wm`, `slatMeshes` und `probes` der Schnittstelle. Die Stabilität verstellt Leitwerke und V-Stellung über `shape({ fin, tail, dih })` und rechnet mit 75 t, S 122,6 m², MAC 4,19 m; die Wirbelschleppen mit 73 t im Anflug. Druckkabine und Beladung nutzen den Auszug mit Kabine, Cockpit und Systemen (`a321Auszug(repo, { kabine: true })`, `window.makeA321Kabine`, Zusatz `src/kabine-anim.js`: Baugruppen `G`, Teile mit `pid`, Hautpunkte `fpt`, `tAtY`, `surfFrame`, Sitzreihen `rows`, Frachttore `doorsArr`). Die Beladung nutzt denselben Auszug (dazu `zAt`, `matsOf`, Tanks mit `pid` `tankL`). Offen: EFIS/Autopilot/FMS und Flugzeugsysteme zeigen weiter die E195-E2 in «Horizont», weil sie deren Kabine, Cockpit und Systeme brauchen.
