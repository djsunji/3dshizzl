# Turbinenhelikopter: Airbus H125

`h125/` (Seitentitel «Airbus H125 · Turbine Helicopter», auf Englisch) ist der einmotorige Turbinenhelikopter Airbus H125 (Zulassung AS 350 B3 mit Arriel 2D) zum Anlassen, Schweben, Fliegen und Aufschneiden (021 Hubschraubersysteme und 082 Flugprinzip Hubschrauber; Dejan, 22.12.2026). Reiter Lessons · Parts · Run · View · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/h125](https://djsunji.github.io/3dshizzl/h125/)

- Form nach der Seitenansicht und den Fotos von Airbus, Hauptmasse nach dem EASA-Kennblatt R.008: Rumpf mit echten Fensterausschnitten, Türen (links hinten Schiebetür), Kufen, Heckausleger, Instrumentenbrett mit laufenden Anzeigen. Bemalung und Kennzeichen HB-ATPL sind erfunden
- Starflex-Kopf mit Stern, Hüllen, sphärischen Lagern und Frequenzadaptern, Taumelscheibe, Steuerstangen und Servos bewegen sich mit den Steuerknüppeln; Rotor von oben gesehen im Uhrzeigersinn
- Arriel 2D zum Aufschneiden und Auseinanderziehen, Hauptgetriebe mit Planetenstufe, Welle zum Heckrotor, zwei Hydrauliksysteme, Kraftstoff und Elektrik
- Reiter Run: Anlassen mit FADEC, Schweben mit und ohne Bodeneffekt, Reiseflug bis VNE, alle Steuerorgane, Systeme und Türen
- Pfeile und Strömung: Abwind, Drehmoment und Heckrotorschub, Anströmung des vor- und rücklaufenden Blatts, Phasenverschiebung, Zonen der Autorotation
- Umgebung: Heliport in den Bergen mit Volumenwolken
- 15 Lektionen in fünf Gruppen, je mit Watch · Try it · Exam tip · Question

## Bauen

Die Quellen liegen in `h125/src/`: `page.html` und `js/` (Übersicht der Teile oben in `build.js`; `00-rechnen.js` ist der Rechenkern und läuft auch mit `node`).

```sh
node h125/src/build.js
node h125/src/pruefen.js
```

`build.js` fügt alles zu `h125/index.html` zusammen und nimmt den Rahmen und die Volumenwolken aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` mit Zugängen für automatische Prüfungen; sie gehört nicht ins Repository.

## Hinweis

Lernmodell, keine Unterlage von Airbus Helicopters oder Safran und nicht für den Flugbetrieb. Masse, Drehzahlen und Leistungsgrenzen nach EASA TCDS R.008 und der technischen Beschreibung des H125. Feine Konturen, Leitungen, das Innere der Getriebe und des Triebwerks und die Lage kleiner Bauteile sind sinnvoll angenähert. Die Flugrechnung ist eine einfache Rotortheorie bei 2100 kg auf Meereshöhe. Für echte Werte gilt das Flughandbuch.
