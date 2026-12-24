# VDF und Homing: der Lotse peilt deinen Funk und führt dich heim (VDF & Homing)

`vdf-homing/` (Seitentitel «VDF & Homing», auf Englisch) zeigt für das Fach 062 Radio Navigation, wie eine Bodenstation den Funkspruch eines Flugzeugs anpeilt und wie man mit QDM nach Hause findet (Dejan, Vorschlagsliste vom 24.12.2026, Nummer 12). `vor/`, `ndb/` und `dme/` zeigen Geräte, die im Flugzeug messen; hier wird am Boden gemessen. Reiter Lessons · Bearing · Fly home · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vdf-homing](https://djsunji.github.io/3dshizzl/vdf-homing/)

- Die Funkwelle breitet sich von der Cessna 172 aus, sobald sie sendet. Der Tower zeigt QDM und Klasse, der Pilot sieht den Kurskreisel.
- QDM, QDR, QTE und QUJ als Winkel an derselben Linie, mit 3° Missweisung.
- Zwei Antennen aus der Nähe: Doppler-Peiler mit 16 Dipolen im Kreis und Adcock mit zwei Paaren und Hilfsantenne gegen die 180°-Zweideutigkeit.
- Fehler: Klassen A bis D als Fächer, Echo an Windrad oder Hangars mit Fehlerkurve für beide Bauarten, Steilkurve, zwei Sender zugleich, Berge in der Sichtlinie, «no bearing» über der Station.
- Flüge mit Wind: Homing in gerader Linie, Hundekurve, Lesen der QDM-Änderung, Bracketing, Tracking und Anschneiden eines QDM.
- VDF-Anflug und QGH auf demselben Weg, Standort aus zwei und drei Stationen.
- Fly home: nur mit QDM zur Station fliegen, Wind und Entfernung sind unbekannt.
- 22 Lektionen und Übungsfragen nach Thema. A321neo und Cessna 172 aus dem Repo, Wolken als Volumenwolken.

## Bauen

Die Quellen liegen in `vdf-homing/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Peilung, Echo, Standort, Flüge und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz aus `vor/`; `28-station.js` Peiler und Windrad; `30-objekte.js` Flugzeuge und Wege; `32-felder.js` Wellen, Fächer, Kegel und Linien; `35-wolken.js`; `40-anzeige.js` Tower-Anzeige, Kurskreisel und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen und Fly home; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node vdf-homing/src/build.js
node vdf-homing/src/pruefen.js
```

baut `vdf-homing/index.html` und prüft den Rechenkern (rund 14 700 Einzelprüfungen: Peilung aus der Wellensumme gegen die wahre Richtung, Q-Codes, Echo, Standort, alle Flüge mit Wind, beide Anflüge und die Übungsfragen). Im Browser steht `window.VDF` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Die Lernziele der EASA zu 062 und CAP 413 Kapitel 6 waren beim Bau nicht zugänglich. Klassen, Bezeichnungen, Reichweitenformel, Regeln zum Homing sowie VDF-Anflug und QGH stammen aus Sekundärquellen (Lehrunterlagen und Fachforen), der Wortlaut der Funksprüche ist deshalb nur ein Beispiel.

Vereinfacht oder angenommen:

- Ein Umlauf um die Doppler-Antenne dauert im Bild 6 Sekunden, in Wirklichkeit geschieht er viele Male pro Sekunde.
- Die Stärke des Echos, die Grösse der Antennen und die Grenze für «no bearing» sind Lehrwerte. Das Echo kommt von einem einzigen Punkt.
- Die Peilungen der drei Stationen für den Standort haben feste Fehler von +4°, −4° und +5°, damit das Fehlerdreieck sichtbar ist.
- Peilung alle 20 Sekunden, im Anflug alle 10 Sekunden. Eigengeschwindigkeit 100 kt, im Anflug 90 kt.
- Flugplatz, Gelände, Verfahren und die Stationen Waldau, Nordholz und Ostried sind erfunden. Flugzeuge sind aus der Ferne vergrössert.
- Die Welle an der Antenne ist in der Länge massstäblich (2,5 m), ihr Ausschlag von rund 30 cm ist nur gezeichnet. Die Lichtsäule über der Station ist ein Zeichen, damit man sie von weitem findet.
