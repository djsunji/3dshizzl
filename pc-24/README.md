# Pilatus PC-24, Systemmodell des Super Versatile Jet

`pc-24/` (auf Englisch) ist ein interaktives 3D-Modell des Pilatus PC-24 mit zwei Williams FJ44-4A am Heck, T-Leitwerk und grossem Frachttor in der ATPLReady-Lackierung (021 Flugzeugkunde, 032 Flugleistung und 081 Aerodynamik; Dejan, 22.12.2026). Reiter Parts · Controls · Systems · Flight physics · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pc-24](https://djsunji.github.io/3dshizzl/pc-24/)

- Parts und Controls: Bauteile ein- und ausblenden, Röntgen, Struktur, Rumpfschnitte, Cockpit mit vier Bildschirmen, Kabine mit sechs Sitzen, Bordküche, Toilette und Gepäckraum; Flugphasen, Fahrwerk, Fluggasttür mit Treppe, elektrisches Frachttor, Klappen 0 bis 33, Spoiler, Ruder, Höhenflossentrimmung, Bodenstrom und Quiet Power Mode
- Systems: 21 ATA-Kapitel mit Erklärung, Ablauf, Cockpit und Prüfungswissen; Knöpfe zeigen den Vorgang am Modell (rechtes Triebwerk im Quiet Power Mode statt einer APU, elektrisches Fahrwerk, Bremshydraulik, Gummi-Enteisung am Höhenleitwerk)
- Flight physics: 14 Lektionen am fliegenden Flugzeug, neu mit kurzen und unbefestigten Pisten und mit Hochauftrieb ohne Vorflügel
- Der Weiter-Knopf liegt in allen Reitern fest unten, am Handy über der Reiterleiste

## Bauen und prüfen

```sh
pc-24/src/build.sh
node pc-24/src/pruefen.js
```

`build.sh` fügt `pc-24/src/js/*.js` zu `pc-24/pc24.js` zusammen und setzt `shell.html` in den gemeinsamen Rahmen. `pruefen.js` vergleicht Abmessungen mit den Unterlagen und die Flugphysik mit den Aussagen der Lektionen. Die Seite lädt three.js r128. Im Browser liegt unter `window.PC24` ein Zugang für Tests.

## Quellen und Annahmen

Lehrmodell, kein offizielles Material von Pilatus oder Williams International und nicht für operative Zwecke.

- Länge, Spannweite, Höhe, Türen, Kabine, Massen und Leistungen: Pilatus, PC-24 Just The Facts (22.5.2026) und PC-24-Broschüre
- Flügelfläche, MAC, Geschwindigkeits- und Lastgrenzen, Kraftstoff: EASA-Datenblatt A.594; Triebwerk: EASA-Datenblatt des FJ44
- Systeme und Cockpit: Flugberichte von Business & Commercial Aviation (2018), AIN, Twin & Turbine und AOPA (August 2019), FAA MMEL PC-24 Rev. 4a und das Ground Servicing Manual
- Form: Foto vom Roll-out 2014 (Wikimedia Commons)

Geschätzt oder angenähert sind die Konturen zwischen den bekannten Massen, Pfeilung und V-Stellung, der Radstand, die Stationen von Fenstern und Türen, die Lage der Spoiler, das Innere des Triebwerks, Leitungen und Geräteorte, die Anordnung der Schalter im Cockpit und die Kabineneinrichtung. Die Flugphysik rechnet mit gerundeten Lehrwerten; der Winkel von rund 28° für den Nachlauf am Leitwerk folgt aus der Geometrie des Modells.
