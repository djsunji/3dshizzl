# Pratt & Whitney JT8D, Mantelstromtriebwerk mit kleinem Nebenstromverhältnis

`jt8d/` ist ein interaktives Schnittmodell des JT8D, das die Boeing 737-200 antreibt. Seitentitel «The Low-Bypass Turbofan» (14.12.2026). Aufbau, Bedienung und Lektionen wie beim LEAP-1A.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/jt8d](https://djsunji.github.io/3dshizzl/jt8d/)

- 12 Lektionen, darunter Schubeinstellung mit EPR, die neun Rohrbrennkammern und die Klappen-Schubumkehr
- 35 Baugruppen, Längsschnitt, Querschnitt, Explosionsansicht, Reise des Luftteilchens durch Kern und Nebenstrom bis in die Mischstrecke
- Triebwerkslauf mit EPR (Zielmarke für Startschub), N1, EGT, N2 und Kraftstofffluss

Bauen: `sh jt8d/src/build.sh` fügt `src/shell.html`, den Rahmen und `src/js/*.js` zu `jt8d/index.html` und `jt8d/jt8d.js` zusammen.

Hinweis: Lehrmodell, kein offizielles Material von Pratt & Whitney. Grundlage sind das FAA-Kennblatt E2EA, Unfallberichte von NTSB, AAIB und TSB sowie NASA-Versuchsberichte. Die Werte im Lauf sind Richtwerte für das JT8D-9A.
