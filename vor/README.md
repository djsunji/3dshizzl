# VOR von innen: zwei Signale ergeben einen Radial (VOR from the Inside)

`vor/` (Seitentitel «VOR from the Inside», auf Englisch) zeigt für das Fach 062 Radio Navigation, wie aus zwei 30-Hz-Signalen ein Radial wird, bis zum Doppler-VOR (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 11). `funknavigation/` zeigt das Fliegen nach VOR, ADF und HSI; hier geht es um das Signal selbst, den Empfänger und die Fehler. Gegenstück zu `ils/`. Reiter Lessons · Signal · Errors · Measure · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/vor](https://djsunji.github.io/3dshizzl/vor/)

- Referenz und variables Signal als Farben im Raum, dazu CDI und beide Töne. Ihre Phasendifferenz ist der Radial.
- Limaçon mit 30 % Modulation, Hilfsträger 9960 Hz, Spektrum, Weg durch den Empfänger, OBS, TO/FROM, Missweisung.
- Konventionelle Station und Doppler-VOR zum Umschalten: Antennenring von 13,5 m, laufende Quelle, Wellen vorn enger und hinten weiter, AM und FM vertauscht, Drehsinn umgekehrt.
- Fehler: Echo an Windrad oder Hangars mit Fehlerkurve für beide Bauarten, Scalloping, Cone of Confusion, Geländeschatten, Propeller der Cessna 172 bei 1800 RPM, defekte Station mit und ohne Monitor, VOT.
- Kennung WAL als Morsezeichen.
- Measure: selbst Empfänger sein, die Töne übereinanderschieben und den Radial ablesen.
- 23 Lektionen und Übungsfragen nach Thema. A321neo und Cessna 172 aus dem Repo, Wolken als Volumenwolken.

## Bauen

Die Quellen liegen in `vor/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Signale, Empfänger, Echo, Sichtlinie, Flüge und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz aus `ils/`; `28-station.js` Stationen und Windrad; `30-objekte.js` Flugzeuge; `32-felder.js` Felder, Keule, Kegel und Wellen; `35-wolken.js`; `40-anzeige.js` CDI, Töne und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen und Messen; `70-start.js`). `build.js` hängt die Flugzeuge, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node vor/src/build.js
node vor/src/pruefen.js
```

baut `vor/index.html` und prüft den Rechenkern (rund 14 000 Einzelprüfungen: Das Signal wird Punkt für Punkt erzeugt, demoduliert und mit den Formeln verglichen, dazu Echo, Anzeige, Flüge und Übungsfragen). Im Browser steht `window.VOR` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Der Wortlaut von ICAO Annex 10 war beim Bau nicht zugänglich: 40° Bedeckung nach oben, 1° Grenze des Monitors, Wiederholung der Kennung und ±4° beim VOT stammen aus Sekundärquellen und Allgemeinwissen.

Vereinfacht oder angenommen:

- Eine Umdrehung des Signals dauert im Bild 6 Sekunden statt 1/30 Sekunde. Die Doppler-Wellen sind rund 80 000-mal übertrieben.
- Das Echo kommt von einem einzigen Punkt, seine Stärke ist ein Lehrwert (beim Windrad ergibt das rund 4° bis 5° Fehler).
- Schwanken der Nadel im Kegel, Glättung im Empfänger (0,7 s), Propellerfehler bis ±6° und das Wachsen des Stationsfehlers (0,15° pro Sekunde) sind Lehrwerte.
- Flugplatz, Gelände und Station WAL sind erfunden.
