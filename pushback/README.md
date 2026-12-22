# Pushback, Jet Blast und Bodenabfertigung (Pushback, Jet Blast & Ground Handling)

`pushback/` (Seitentitel «Pushback, Jet Blast & Ground Handling», auf Englisch) zeigt die Gefahrenzonen am Stand für das Fach 070 Operational Procedures (Dejan, 22.12.2026). Reiter Lessons · Jet blast · Stand · Pushback · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/pushback](https://djsunji.github.io/3dshizzl/pushback/)

- Reiter Jet blast: A321neo oder 777-9 mit Leerlauf, Losrollen, Losrollen mit einem Triebwerk und Startschub. Farbflächen zeigen den Wind am Boden bis zur Linie von 30 Knoten. Sechs Dinge dahinter (Person, Kegel, Gepäckwagen mit und ohne Bremse, leerer Container, Cessna 172) bleiben stehen, rollen, rutschen oder kippen, der Abstand ist einstellbar
- Reiter Stand: Abstände der Flügelspitzen, Ansaug- und Abgaszone mit Zugang, Propellerebene der Dash 8-400. Dazu die Ankunft in drei Fassungen: normal, zu früh, APU ausgefallen
- Reiter Pushback: ein ganzer Ablauf vom Sperrbolzen bis zum Rollen, mit Schleppstange oder stangenlosem Schlepper, und fünf Fehler (Bolzen vergessen, Bremse gesetzt, zu enger Winkel, keine Freigabe, zwei Pushbacks zugleich). Kameras auch im Cockpit und am Bugrad
- Reiter Practice: zwölf Lagen mit je drei Antworten
- 25 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage. Eine Gruppe behandelt eine 777-9, die den Vorplatz verlässt, mit einer Treppe im Strahl

## Bauen

Die Quellen liegen in `pushback/src/`: `page.html` und `js/` (`05-rechnen.js` Strahl, Gegenstände, Weg des Pushbacks und Abläufe, auch mit `node` prüfbar; `10-basis.js` Zustand; `30-flugzeuge.js` Flugzeuge, lenkbares Bugrad, Leuchten; `40-vorfeld.js` Markierungen, Brücken, Schlepper, Stange, Geräte; `45-strahl.js` Farbflächen, Zonen, Luftfäden; `50-ablauf.js` Abläufe; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```
node pushback/src/build.js
node pushback/src/pruefen.js
```

`build.js` fügt alles zu `pushback/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/`, die Flugzeuge aus `a321neo/`, `b777-9/`, `dash8-400/` und `cessna-172/`, Welt und Menschen aus `unfall/src/`, Schilder und `base.css` aus `lufttuechtigkeit/src/` sowie Geräte aus `geschaeftsmodelle/src/`. Nach Änderungen dort neu bauen. Für automatische Prüfungen gibt es `window.PUSH`, `window.PUSH_STOP` hält die Bildschleife an.

## Quellen

- Airbus, A321 Aircraft Characteristics (Ausgabe Juli 2026): Gefahrenzonen des LEAP-1A, Geschwindigkeiten im Strahl (dort für den PW1100G), Schub, Lenkwinkel 75°, Radstand, Bypass Pin, Scherbolzen
- Boeing, 777-9 Airplane Characteristics D6-86073 Rev G (September 2025): Reichweite des Strahls, Ansaugzonen, Schub
- ICAO Annex 14 (Abstände 3 / 4,5 / 7,5 m am Stand) und Doc 9157 (56 km/h oder 30 Knoten als Grenze, zitiert nach SKYbrary)
- IATA-Blatt zu den Gefahrenzonen, SKYbrary zum Pushback, AMC1 CAT.OP.MPA.205 zum stangenlosen Schleppen
- Unfälle: Montgomery 31.12.2022 (NTSB), Brisbane 14.10.2011 (ATSB AO-2011-137), Melbourne 9.9.2016 (ATSB AO-2016-117)

## Eigene Annahmen

- Wann etwas umfällt oder rollt, ist selbst geschätzt: Person 41 kt, Kegel 31 kt, Gepäckwagen 11 kt ohne und 54 kt mit Bremse, leerer Container 24 kt, Cessna 172 59 kt, Treppe 51 kt
- Die Form der Farbflächen zwischen den Werten der Hersteller ist genähert
- Vorplatz, Rollwege, Zeiten der Abläufe und der Weg des Pushbacks sind erfunden. Die Sicht aus dem Cockpit hat nur einen einfachen Fensterrahmen

Schematisches Lernmodell, nicht für operative Zwecke. Im Betrieb gelten die Handbücher von Hersteller, Betreiber und Flughafen.
