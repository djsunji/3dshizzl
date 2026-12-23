# Notabstieg (Emergency Descent)

`emergency-descent/` (Seitentitel «Emergency Descent», auf Englisch) zeigt für das Fach 070 Operational Procedures den Druckverlust in FL390 und den Weg auf 10,000 ft (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 8), dazu die Hypoxie aus 040. Druckkabine und Sauerstoffsysteme als Technik zeigt `druckkabine/`, Mindesthöhen auf der Strecke `mindesthoehen/`, Triebwerksausfall über den Bergen `driftdown/`. Reiter Lessons · Scenario · Train · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/emergency-descent](https://djsunji.github.io/3dshizzl/emergency-descent/)

- Ein A321neo fliegt über die echten Alpen. Der Vorhang unter seinem Weg zeigt die Kabinenhöhe: grün bis 10,000 ft, gelb bis 14,000 ft, rot darüber.
- Vier Lecks: undichte Türdichtung, offenes Auslassventil, Fenster, Frachttür. Dazu drei Orte vor, über und hinter dem Hauptkamm.
- Besatzung: Masken nach 5, 15, 45 s oder nie, Zeit bis zur Handlungsunfähigkeit, automatischer Notabstieg zum Vergleich.
- Sinkflug mit Leerlauf, Bremsklappen, hoher oder gehaltener Geschwindigkeit und Fahrwerk. Weiter, von der Strecke weg oder umkehren.
- Grid MORA als farbige Stufen, aus dem echten Gelände gerechnet. Wer trotzdem auf 10,000 ft sinkt, trifft den Berg.
- Verlauf unten links: Flughöhe, Kabinenhöhe, Mindesthöhe und Sauerstoff der Fluggäste. Antippen springt an die Stelle.
- Cockpit mit Schnellmasken, PFD, Warnung und Seite CAB PRESS. Kabine mit Nebel und Masken, die bei 14,000 ft fallen.
- Vier andere Flugzeuge auf derselben Strecke mit dem kleinsten Abstand auf ihrer Höhe.
- Train: selbst die Besatzung sein, mit zufälligem Leck, Ort und Flugfläche. Die erste Minute läuft in Echtzeit, am Ende gibt es eine Wertung.
- 24 Lektionen in sieben Gruppen und Übungsfragen nach Thema, auch gerechnete. Wolken als Volumenwolken.
- Besatzung und Fluggäste sind durchsichtig (`gemeinsam/glasmensch.js`): Ohne Maske wird das Gehirn der Piloten mit dem Sauerstoffmangel blasser, am Ende sinken sie bewusstlos nach vorn.

## Bauen

Die Quellen liegen in `emergency-descent/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Gelände, Grid MORA, Kabinendruck, Hypoxie, Sinkflug; `06-fragen.js`; `10-basis.js` Zustand; `20-szene.js`, `25-gelaende.js`, `35-wolken.js` aus `sinkflug/`; `30-flugzeug.js` A321neo mit Cockpit, Kabine, Menschen, Masken und Bildschirmen; `32-bild.js` Weg, Vorhang und Stufen; `40-verlauf.js`; `45-spiel.js` Training; `60-lektionen.js`; `65-uebung.js`; `70-start.js`). `build.js` hängt die A321neo mit Kabine, `gemeinsam/volumenwolken.js`, `gemeinsam/glasmensch.js` und den Rahmen an. Gelände und Satellitenbild lädt die Seite aus `mindesthoehen/`.

```sh
node emergency-descent/src/build.js
node emergency-descent/src/pruefen.js
```

baut `emergency-descent/index.html` und prüft den Rechenkern (432 Flüge, rund 15,000 Einzelprüfungen: nie unter der Mindesthöhe, Grenzen der Geschwindigkeit, Kabinendruck, Lehrwerte der Lektionen, Fragen). Im Browser steht `window.EMDES` für Tests bereit, `window.EMDES_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Betrieb und nicht für die Navigation. Es gelten immer die Verfahren des Betreibers. Quellen: ICAO Doc 4444, 15.1.4 (Aufgaben von Besatzung, Flugsicherung und anderen Flugzeugen); CAT.IDE.A.235 (Sauerstoff); 14 CFR und CS 25.841, 25.1447 (Kabinenhöhe, Masken); SKYbrary (Emergency Descent, Mountainous Escape Routes); Zeiten bis zur Handlungsunfähigkeit nach FAA. Unfälle: Helios 522 (2005), Qantas 30 (2008, ATSB) und Ryanair 7312 (2018). Sie werden erwähnt, nicht nachgestellt.

Lehrwerte sind Lochgrössen, Zapfluft, Widerstand, Leerlaufschub, Masse 75 t, Strecke, Verkehr und Laufzeit der Generatoren. Kein Wind. Der automatische Notabstieg gehört zu neueren Mustern wie der A350; an der A321neo zeigt er nur das Prinzip. Gelände 1.8-fach überhöht, Flugzeuge grösser gezeichnet. Bilder: Contains modified Copernicus Sentinel data 2025/2026.
