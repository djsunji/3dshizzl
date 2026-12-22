# Pratt & Whitney Canada PW150A, Turboprop

`pw150a/` ist ein interaktives Schnittmodell des Turboprops PW150A mit dem Sechsblattpropeller Dowty R408, der die Dash 8-400 antreibt. Seitentitel «The Turboprop» (14.12.2026). Aufbau, Bedienung und Lektionen wie beim LEAP-1A.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pw150a](https://djsunji.github.io/3dshizzl/pw150a/)

- 12 Lektionen: Propeller und Blattwinkel, Untersetzungsgetriebe und Drehmoment, Gasgenerator, Umkehrbrennkammer, Turbinen und ITT, freie Turbine und drei Wellen, Leistungshebel und Propellerdrehzahl, Anlassen, Lufteinlauf, Segelstellung, Zusammenfassung
- 35 Baugruppen, neun Schnellansichten, Längsschnitt, Querschnitt, Explosionsansicht
- Triebwerkslauf mit TRQ, NP, ITT, NH, NL und Kraftstofffluss; Leistungshebel von Rückschub über Disc und Flugleerlauf bis zur Raste, Propellerdrehzahl 1 020, 900 oder 850, Segelstellung

Bauen: `sh pw150a/src/build.sh` fügt `src/shell.html`, den Rahmen und `src/js/*.js` zu `pw150a/index.html` und `pw150a/pw150a.js` zusammen.

Hinweis: Lehrmodell, kein offizielles Material von Pratt & Whitney Canada. Grundlage sind die EASA-Kennblätter IM.E.049 (Triebwerk) und P.002 (Propeller), Schulungsunterlagen zur Dash 8-400, Unfallberichte und Angaben der Hersteller. Innere Konturen, Zähnezahlen und die Lage der Anbaugeräte sind angenähert.
