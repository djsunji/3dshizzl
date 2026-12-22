# Dash 8-400, Turboprop-Systemmodell

`dash8-400/` ist ein interaktives 3D-Modell der De Havilland Canada Dash 8-400 (Q400) mit zwei Pratt & Whitney Canada PW150A und sechsblättrigen Dowty-R408-Propellern in der Lackierung «Horizont» von ATPLReady. Die Seite ist noch auf Deutsch und hat noch ihr eigenes Menü, nicht den gemeinsamen Rahmen.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/dash8-400](https://djsunji.github.io/3dshizzl/dash8-400/)

- Drei Modi: Modell (Bauteile ein- und ausblenden, Röntgen, Struktur, Schnitte, Cockpit, Kabine, Flugphasen, Fahrwerk, Klappen 0 bis 35°, Türen, Power und Condition Lever, drei Hydrauliksysteme mit PTU), Systeme (15 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen) und Flugphysik (6 Lektionen am fliegenden Flugzeug: Blattwinkel, Constant Speed mit Beta, Reverse und Segelstellung, Schub und Leistung, Triebwerksausfall mit Vmca, Propellerstrahl, Vereisung)
- Die ganze Aussenform ist an drei Fotos von Wikimedia Commons eingemessen (rechte Seite beim Ausrollen, von vorn beim Rollen, Grundriss von unten): Kameraposen ausgeglichen, dann Nase, Cockpitscheiben, Rumpfrücken und Kiel, Fenster, Türen, Flügel, Gondeln, Leitwerk und Fahrwerk über die Fotos gelegt, Restfehler 1 bis 2 Pixel (3 bis 5 cm)
- Das Flugzeug steht wie im Original 0,85° nach vorn geneigt auf einem Standplatz frei nach dem Flughafen Zürich

## Bauen

```sh
dash8-400/src/build.sh
```

fügt `dash8-400/src/js/*.js` zu `dash8-400/dash8.js` zusammen und kopiert `shell.html` nach `index.html`. Die Seite lädt three.js r128.

Für andere Seiten schneidet `dash8-400/src/dash8-auszug.js` beim Bauen das Aussenmodell (Rumpf, Flügel, Leitwerk, Gondeln, Fahrwerk, Propeller) aus `js/01-core.js` bis `js/05-gear-prop.js` aus und liefert `window.makeDash8(THREE, renderer)` mit `root`, `byId`, `ANIM`, `W` und `foilPt` (läuft auch mit three.js r147). Seit dem 15.12.2026 fliegt die Dash 8-400 so im Reiter Sweep von `hochgeschwindigkeit/` als Flugzeug mit geradem Flügel.

## Hinweis

Lehrmodell, kein offizielles Material von De Havilland Canada, Bombardier oder Pratt & Whitney Canada und nicht für operative Zwecke. Leitungsführung und Geräteorte sind schematisch, die Flugphysik rechnet mit vereinfachter Aerodynamik. Die linke Seite (Tür L1, vordere Fenster, Tür L3) ist nur nach Symmetrie und Herstellerangaben gebaut, die breitere Fensterlücke unter dem Flügel ist geschätzt. Das Modell ist im Stand 8,05 m hoch, die Herstellerangabe lautet 8,34 m; im Rollfoto von vorn liegt die Leitwerksspitze rund 0,1 m über dem Modell, der Rest dürfte von den im Stand eingefederten Federbeinen kommen.
