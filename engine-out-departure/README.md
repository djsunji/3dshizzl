# Abflug mit einem Triebwerk (Engine-Out Departure)

`engine-out-departure/` (Seitentitel «Engine-Out Departure», auf Englisch) zeigt für 032 Performance und 033 Flight Planning, was passiert, wenn beim Start ein Triebwerk ausfällt und der normale Abflugweg in den Berg führt (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 12, «Alle»). Ein A321neo startet auf Piste 26 in Innsbruck. Der normale Weg führt rechts über den Sattel von Seefeld, der Engine-Out-Weg das Inntal hinauf, auf dem Mieminger Plateau zurück und über den Platz. Startstrecken und Segmente zeigt `startstrecken/`, die Wahl von Schub und Klappen `startschub/`, den Ausfall im Reiseflug `driftdown/`. Reiter Lessons · Route · Limits · Fly · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/engine-out-departure](https://djsunji.github.io/3dshizzl/engine-out-departure/)

- Der normale Weg: mit zwei Triebwerken weit über dem Sattel, mit einem am Hang. Daneben der Engine-Out-Weg durchs Tal.
- Abzweigpunkt: davor gilt der Engine-Out-Weg, danach die SID.
- Brutto- und Netto-Flugweg, Hinderniszone am Boden (grün frei, rot zu nah), das nächste Hindernis mit Abstand, 35 und 50 ft.
- Umkehrkurve im Tal: Radius aus Fahrt und Querlage, zu frühes Beschleunigen, Klappen einfahren, zehn Minuten Startschub.
- «Limits»: Piste, Steigen, Hindernisse auf beiden Wegen nach Masse, Temperatur und Wind. Die kleinste Grenze zählt.
- «Fly»: Irgendwo fällt ein Triebwerk aus. Weg, Querlage und Beschleunigung wählt man selbst, mit Wertung.
- Cockpit des A321neo mit PFD, Triebwerksanzeige und einer Navigationsanzeige mit Gelände und beiden Wegen.
- 23 Lektionen in sechs Gruppen und Übungsfragen nach Thema. Echtes Gelände in natürlicher Höhe, Wolken als Volumenwolken.

## Bauen

Die Quellen liegen in `engine-out-departure/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Gelände, Start, beide Wege, Netto-Flugweg, Hinderniszone, Startmasse, Selberfliegen und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js`; `22-welt.js` Gelände, Piste, Häuser, Wald; `30-flugzeug.js` A321neo und Cockpit; `32-bild.js` Wege, Zone, Hindernis; `35-wolken.js`; `40-anzeige.js` Anzeigen und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen und Fliegen; `70-start.js`). `build.js` hängt die A321neo mit Kabine, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node engine-out-departure/src/build.js
node engine-out-departure/src/pruefen.js
```

baut `engine-out-departure/index.html` und prüft den Rechenkern (rund 1,040 Einzelprüfungen: Regelwerte, Flüge, Zone, Startmassen, Selberfliegen, Fragen, Lektionen). Im Browser steht `window.EOD` für Tests bereit.

`inntal-daten.js`, `inntal.webp` und `alpen.webp` erzeugen die Skripte in `werkzeug/` aus dem Copernicus-Höhenmodell GLO-30, Bildern von Sentinel-2 (19.9.2025) und 12,829 Gebäuden aus OpenStreetMap.

## Hinweis

Lernmodell, nicht für den Betrieb. **Beide Wege, der Abzweigpunkt und alle Flugzeugwerte sind erfunden.** Sie sind weder die veröffentlichte SID von Innsbruck noch das Verfahren eines Betreibers. Es gelten immer die Karten und die Verfahren des Betreibers.

Quellen: [EASA Easy Access Rules for Air Operations](https://www.easa.europa.eu/en/document-library/easy-access-rules/online-publications/easy-access-rules-air-operations?page=38), CAT.POL.A.210 und CAT.POL.A.215 mit AMC und GM (35 und 50 ft, Querlage 15° und 25°, halbe Breite der Zone, 300/600/900 m, Wind 50 und 150 %, Verfahren für den Triebwerksausfall, Abzweigpunkt); CS-25.115 und CS-25.121 (Netto −0.8 %, 2.4 % und 1.2 % für zwei Triebwerke). Lage und Höhe der Piste aus [OurAirports](https://ourairports.com/airports/LOWI/), Länge 2,000 m.

Nicht mit einer Quelle belegt, sondern allgemeines Fachwissen: das Verhalten der Flugrechner beim Engine-Out-Weg, die Grenzen von 5 und 10 Minuten Startschub, das Ausweichflughafen-Limit von einer Stunde und der Steiggradient von 3.3 % für SIDs. Lehrwerte sind Schub, Widerstand, Geschwindigkeiten, Startmassen und die Bremsleistung. Der Funkkontakt und die Verkehrslage fehlen. Von weitem ist das Flugzeug grösser gezeichnet.

Gelände: © DLR e.V. 2010-2014 und © Airbus Defence and Space GmbH 2014-2018, bereitgestellt im Rahmen von COPERNICUS durch die Europäische Union und die ESA. Bild: enthält veränderte Copernicus-Sentinel-Daten 2025. Gebäude: © OpenStreetMap-Mitwirkende (ODbL), über Overture Maps.
