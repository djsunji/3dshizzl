# Bombardier CRJ900, Systemmodell des Regionaljets

`crj900/` (auf Englisch) ist ein interaktives 3D-Modell des Bombardier CRJ900 mit zwei GE CF34-8C5 am Heck und T-Leitwerk in der ATPLReady-Lackierung (021 Flugzeugkunde und 081 Aerodynamik; Dejan, 22.12.2026). Reiter Parts · Controls · Systems · Flight physics · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/crj900](https://djsunji.github.io/3dshizzl/crj900/)

- Parts und Controls: Bauteile ein- und ausblenden, Röntgen, Struktur, Rumpfschnitte, Cockpit mit sechs Bildschirmen, Kabine mit 88 Sitzen; Flugphasen, Fahrwerk, Türen mit Fluggasttreppe, Vorflügel und Klappen 0 bis 45, Spoiler, Ruder, Höhenflossentrimmung, Schubumkehr, APU und Air-Driven Generator (ADG)
- Systems: 21 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen; Knöpfe zeigen den Vorgang am Modell (drei Hydrauliksysteme, ADG nach Ausfall aller Generatoren, Triebwerksstart mit Zapfluft)
- Flight physics: 13 Lektionen am fliegenden Flugzeug, neu mit Stick Shaker und Stick Pusher und mit dem Deep Stall des T-Leitwerks
- Der Weiter-Knopf liegt in allen Reitern fest unten, am Handy über der Reiterleiste

## Bauen und prüfen

```sh
crj900/src/build.sh
node crj900/src/pruefen.js
```

`build.sh` fügt `crj900/src/js/*.js` zu `crj900/crj900.js` zusammen und setzt `shell.html` in den gemeinsamen Rahmen. `pruefen.js` vergleicht Abmessungen mit den Unterlagen und die Flugphysik mit den Aussagen der Lektionen. Die Seite lädt three.js r128.

## Hinweis

Lehrmodell, kein offizielles Material von Bombardier, MHI RJ oder GE Aerospace und nicht für operative Zwecke. Hauptmasse, Türen und Bodenwinkel nach dem Airport Planning Manual CSP C-020, Lage der MAC, Grenzen und Kraftstoff nach dem EASA-Datenblatt. Die Konturen zwischen den bemassten Punkten, das Innere des Triebwerks, die Leitungsführung und die Geräteorte sind angenähert. Die Flugphysik rechnet mit gerundeten Lehrwerten; der Winkel von rund 20° für den Nachlauf am Leitwerk folgt aus der Geometrie des Modells.
