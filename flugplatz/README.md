# Aerodrome Design: Hindernisflächen, Referenzcode und Sicherheitsflächen (Aerodrome Design)

`flugplatz/` (Seitentitel «Aerodrome Design», auf Englisch) zeigt für das Fach 010 Air Law, was nach ICAO Annex 14 rund um eine Piste frei bleiben muss (Dejan, fünfte Vorschlagsrunde, 22.12.2026). Schauplatz ist der erfundene Flugplatz Waldau aus `circling/` (Piste 09/27, 2,600 m, Code 4C). Das Modell ergänzt `piste/` (Befeuerung, Markierungen), `rollen/` (Schilder), `startstrecken/` (TORA bis LDA) und `verfahren/` und wiederholt deren Inhalt nicht. Reiter Lessons · Obstacles · Runway · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugplatz](https://djsunji.github.io/3dshizzl/flugplatz/)

- Referenzcode mit echten Flugzeugen auf der Piste (Cessna 172, Dash 8-400, A321neo, 777-9, A380) und ihren Spannweiten.
- Flächen am Boden: Streifen, planierter Teil, RESA, Stoppfläche, Freifläche und Fangbett (EMAS). Der A321neo rollt über das Pistenende, setzt zu kurz auf oder kommt seitlich ab.
- Hindernisbegrenzungsflächen in 3D: Anflug-, Übergangs-, innere Horizontal-, Kegel- und Abflugfläche, die hindernisfreie Zone (OFZ) und die neuen Flächen ab 2030 (Änderung 18). Masse nach Pistenart und Codezahl. Höhen in den weiten Ansichten überhöht (×5 oder ×3), umschaltbar auf wahre Höhen.
- Hindernisse selbst setzen: Kran, Gebäude, Mast, Windrad oder Lastwagen auf den Boden tippen oder mit Reglern verschieben. Der Teil über der tiefsten Fläche wird rot, dazu das Urteil (erlaubt, nur nach Studie, nicht erlaubt) und die Hindernisfeuer bei Nacht.
- 21 Lektionen in vier Gruppen und Übungsfragen, die eine passende Szene zeigen. Wolken als Volumenwolken.
- Ansichten: Overview, Map, Side, Along runway, Behind, Pilot, Obstacle.

## Bauen

Die Quellen liegen in `flugplatz/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Masse, Flächen, Beurteilung der Hindernisse, Fahrten und Übungsfragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` bis `27-baeume.js` und `35-wolken.js` aus `circling/`; `30-objekte.js` Flugzeuge; `32-flaechen.js` alle Flächen; `33-hindernis.js` Hindernisse; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node flugplatz/src/build.js
node flugplatz/src/pruefen.js
```

baut `flugplatz/index.html` und prüft den Rechenkern (50,074 Prüfungen: Masse je Code, Höhe der Flächen, Hindernisse, Fahrten, Übungsfragen). Im Browser steht `window.ADR` für Tests bereit.

## Hinweis

Lernmodell, nicht für Planung oder Bewilligung. Masse nach ICAO Annex 14 Band I (Kapitel 1, 3, 4 und 6) und Änderung 18, anwendbar ab 21.11.2030. Flugplatz, Gelände und Hindernisse sind erfunden; Verzögerung auf Gras und im Fangbett sind Lehrwerte.
