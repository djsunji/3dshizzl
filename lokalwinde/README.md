# Local Winds & Turbulence

`lokalwinde/` (Seitentitel «Local Winds & Turbulence», auf Englisch) zeigt die örtlichen Winde und die Turbulenz in Bodennähe über einen Sommertag für das Fach 050 Meteorology (Dejan, 22.12.2026). Reiter Lessons · Day · Fly · Practice. Leewellen und Rotoren stehen in `foehn/`, Bise und Kanalwinde in `bise/`, Schichtung und Wolken in `atmosphaere/`, CAT in `hoehenwind/`, das Fliegen im Tal in `gebirgsflug/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/lokalwinde](https://djsunji.github.io/3dshizzl/lokalwinde/)

- Eine erfundene Küste mit Flugplatz 09/27, Ebene, Tal und Bergen. Uhrzeit frei wählbar oder laufend: Sonne, Temperaturen, Wind, Wolken und Nebel folgen der Zeit
- Küste: Land- und Seewind im Schnitt mit Druckflächen und Rückstrom, Seewindfront mit Quellwolken, Pistenwechsel, Drehung durch die Corioliskraft, Einfluss des allgemeinen Winds
- Berge: Hangaufwind und Hangabwind, Talwind und Bergwind, Kaltluftsee mit Talnebel, Düse in der Talenge
- Boden: Thermikquellen, Wolkenbasis aus dem Spread, Windprofil am Tag und in der Nacht mit Low-Level-Jet, Wirbel hinter den Hallen, Böe und Squall im METAR
- Reiter Fly: fünf Flüge mit der Cessna 172 (Ebene, Seewindfront, Anflug hinter den Hallen, Start in der Dämmerung, Turbulenzstufen) mit Streifen des Lastvielfachen; Höhe, Geschwindigkeit, Uhrzeit und Stärke wählbar
- 26 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen nach Thema

## Bauen

Die Quellen liegen in `lokalwinde/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Tagesgang, Winde, Thermik, Wirbel, Flüge und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht über Tag und Nacht; `24-natur.js` bis `27-baeume.js` Gelände, Meer, Flugplatz, Bäume; `30-objekte.js` Cessna 172, Windsäcke, Boote; `35-wolken.js` Volumenwolken und Nebel; `40-wind.js` Luftteilchen, Schnitt, Druckflächen, Front, Windprofil; `45-tafel.js` Tageskurve und Laststreifen; `60-lektionen.js`; `65-uebung.js`; `70-start.js` Ansichten, Schilder, Bedienung).

```sh
node lokalwinde/src/build.js
node lokalwinde/src/pruefen.js
```

`build.js` fügt alles zu `lokalwinde/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die Cessna 172 über den Auszug aus `instrumente/`. Für automatische Prüfungen gibt es `window.LOWI`; `window.LOWI_STOP = true` hält die Schleife an, `LOWI.frame(dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für die Navigation. Landschaft und Tag sind erfunden, die Winde sind ein Lehrmodell mit typischen Werten: Seewind 10 bis 15 kt und 1,000 bis 3,000 ft dick, Landwind um 5 kt, Talwind 10 bis 15 kt (Bureau of Meteorology, EUMeTrain, NWCG), Low-Level-Jet 20 bis 50 kt (Flight Safety Foundation), Turbulenzstufen nach ICAO (mässig 0.5 bis 1.0 g, stark über 1.0 g), Abstand von Gebäuden 35-mal die Höhe (NASF Guideline B). Uhrzeiten, Reichweite der Front, Böenfaktor und die Stärke der Turbulenz auf den Flügen sind Lehrwerte. Höhen sind doppelt so hoch gezeichnet, nur am Flugplatz stimmt in Bodennähe der Massstab. Die Neigung der Druckflächen ist stark übertrieben.
