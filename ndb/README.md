# NDB und ADF von innen: warum die Nadel abgelenkt wird (NDB & ADF from the Inside)

`ndb/` (Seitentitel «NDB & ADF from the Inside», auf Englisch) zeigt für das Fach 062 Radio Navigation, wie ein Flugzeug die Richtung zu einem Sender findet, der keine Richtung aussendet, und was die Nadel ablenkt (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 12). `funknavigation/` zeigt das Ablesen und Fliegen mit ADF und RMI; hier geht es um Welle, Antenne und Fehler. Gegenstück zu `vor/` und `ils/`. Reiter Lessons · Receiver · Errors · Find it · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/ndb](https://djsunji.github.io/3dshizzl/ndb/)

- Sender mit zwei Masten, Drahtantenne und Erdnetz. Wellenringe im wahren Abstand von 857 m.
- Rahmenantenne zum Drehen: Maximum, scharfes Minimum, Achterdiagramm, Hilfsantenne und Kardioide. Dazu der Rahmen im A321neo.
- Region Südwestfrankreich mit echter Küstenlinie, 330 km in jede Richtung: Reichweite über Land und Meer, D- und E-Schicht in wahrer Höhe, Bodenwelle und Raumwelle, zweiter Sender auf derselben Frequenz.
- Fehler: Nacht und Dämmerung, Küste, Berg, Gewitter, Rumpf (Quadrantal), Querlage, Kegel über dem Sender, Ausfall ohne Warnflagge.
- Kennung WLD oder PIN als Morsezeichen, A1A und A2A mit BFO.
- Find it: selbst der ADF sein, den Rahmen auf das leiseste Signal drehen und die Seite bestimmen, bei Tag und bei Nacht.
- 21 Lektionen und Übungsfragen nach Thema. A321neo aus dem Repo, Wolken und Gewitter als Volumenwolken.

## Bauen

Die Quellen liegen in `ndb/src/`: `page.html`, `base.css`, `karte/` (Bild und Höhen der Region) und `js/` (`04-karte.js` Land und Meer; `05-rechnen.js` Wellen, Peilung, Fehler, Flüge und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz aus `vor/`; `28-station.js` Sender und Prüfrahmen; `30-objekte.js` Flugzeug; `32-felder.js` Wellen, Linien und Kegel; `33-region.js` Region; `34-gewitter.js`; `35-wolken.js`; `40-anzeige.js` Nadel und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen und Find it; `70-start.js`). `build.js` hängt das Flugzeug, die gemeinsamen Wolken und den Rahmen an.

```sh
node ndb/src/build.js
node ndb/src/pruefen.js
```

baut `ndb/index.html` und prüft den Rechenkern (rund 6900 Einzelprüfungen). `python3 ndb/werkzeug/karte.py` erzeugt die Karte neu und ist nur bei Änderungen an der Region nötig. Im Browser steht `window.NDB` für Tests bereit.

## Rechenmodell

Die Nadel folgt keiner vorgegebenen Kurve. Für jede Position werden alle Wellen am Flugzeug zusammengezählt (Bodenwelle, Raumwelle mit gedrehter Polarisation, Echo, Blitz, zweiter Sender) und daraus das Minimum des Rahmens gesucht. Reichweite in NM: 3 √P über Meer, 2 √P über Land.

## Hinweis

Lernmodell, nicht für die Navigation. Quellen: CASA Operational Notes on NDB and ADF, EASA-Lernunterlagen und Lernkarten zu 062. Der Wortlaut von ICAO Annex 10 und PANS-OPS war beim Bau nicht zugänglich: 190 bis 1750 kHz, Kenntöne 1020 und 400 Hz, Abschaltung bei halber Leistung und der Kegel von 40° stammen aus Sekundärquellen und Allgemeinwissen.

Vereinfacht oder angenommen:

- Lehrwerte sind die Stärke von Raumwelle, Echo und Blitz, das Mass der Brechung an der Küste (Brechzahl 1,04), der Rumpffehler (12° ohne und 1,5° mit Korrektur) und die Glättung der Nadel.
- Der Querlagefehler zeigt nur die Geometrie. In echten Anlagen neigt sich die Nadel oft zusätzlich zum tiefen Flügel.
- Am Prüfrahmen ist die Welle mit 14 m statt 857 m gezeichnet, sonst wäre kein Unterschied zu sehen.
- Flugzeug und Sender sind aus der Ferne vergrössert. Die Sender WLD, PIN und OCC sowie der Flugplatz Waldau sind erfunden.
