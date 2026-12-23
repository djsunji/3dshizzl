# DME von innen: Impulspaare, Schrägentfernung und Überlastung (DME from the Inside)

`dme/` (Seitentitel «DME from the Inside», auf Englisch) zeigt für das Fach 062 Radio Navigation, was im DME wirklich passiert (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 12). `funknavigation/` zeigt VOR, ADF und Anzeigen im Überblick, `ils/` ist das Gegenstück für das Landesystem. Reiter Lessons · Signal · Flight · Load · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/dme](https://djsunji.github.io/3dshizzl/dme/)

- Frage und Antwort in Zeitlupe: orange Wellen vom A321neo, türkise zurück, 50 µs Wartezeit am Boden, 12.36 µs je NM.
- Impulspaare und Decoder, X- und Y-Kanäle, Paarung der VHF-Frequenz mit dem UHF-Kanal, 63 MHz Abstand, Morsekennung bei 1,350 Hz (mit Ton).
- Wessen Antwort ist es? Der zufällige Rhythmus, das Suchfenster, Suchen und Verfolgen, 10 Sekunden Gedächtnis, ein Umweg über den Berg.
- Schrägentfernung als Dreieck, der Überflug, das falsche Tempo neben der Station, der DME-Bogen, das DME des ILS mit Null an der Schwelle.
- Region mit 440 km Umkreis: Horizont über der gekrümmten Erde und bis zu 240 Flugzeuge an einer Station. Bei Überlastung bleiben die stärksten Signale.
- DME/DME: zwei Kreisbänder von ±0.2 NM, Schnittwinkel und Fehler des Orts.
- 23 Lektionen in sechs Gruppen und Übungsfragen nach Thema. Wolken als Volumenwolken.
- Ansichten: Overview, Behind, Pilot, Side, Map, Station, in der Region Region, Side, Map.

## Bauen

Die Quellen liegen in `dme/src/`: `page.html`, `base.css`, `karte/` (Ausschnitt der Europakarte aus `satellitenbild/`) und `js/` (`05-rechnen.js` Laufzeit, Kanäle, Decoder, Suchen, Flüge, Sichtlinie, Auslastung, DME/DME und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz; `28-antennen.js` Stationen; `30-objekte.js` Flugzeuge; `32-signale.js` Wellen, Linien, Kreise; `33-region.js` Region und Verkehr; `35-wolken.js`; `40-anzeige.js` DME-Anzeige und Tafeln; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Kameras, Menüs, Bildschleife). `build.js` hängt den A321neo, die Volumenwolken und den Rahmen an.

```sh
node dme/src/build.js
node dme/src/pruefen.js
```

baut `dme/index.html` und prüft den Rechenkern (rund 17,000 Einzelprüfungen). Im Browser steht `window.DME` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Frequenzen, Impulsabstände, Verzögerung, Suchrate, Kapazität und Genauigkeit nach ICAO Annex 10 Band I und Lehrunterlagen. Vereinfacht: Das Suchfenster läuft langsamer als in echten Empfängern. Die Zeitlupe gilt nur für die Wellen, die Flugzeuge stehen dabei. Lehrwerte sind die Totzeit der Station (60 µs), 82 % beantwortete Fragen, die Verteilung des Verkehrs und die Sendeleistungen. In der Region sind Höhen achtfach und Berge knapp doppelt gezeichnet. Flugplatz, Stationen, Verfahren und das Gelände um Waldau sind erfunden.
