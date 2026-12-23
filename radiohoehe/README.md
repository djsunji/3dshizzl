# Radiohöhenmesser: Höhe per Funkecho (Radio Altimeter)

`radiohoehe/` (Seitentitel «Radio Altimeter», auf Englisch) zeigt für das Fach 022 Instrumentation, wie ein A321neo mit einem Funkecho seine Höhe über dem Boden misst, von 2,500 ft bis zum Ausschweben bei der automatischen Landung (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 6). `sensoren/` streift das Thema unter vielen Sensoren; hier geht es nur um dieses eine Gerät, sein Gelände und seine Fehler. Reiter Lessons · Signal · Approach · Flare · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/radiohoehe](https://djsunji.github.io/3dshizzl/radiohoehe/)

- FMCW-Signal als farbiger Strahl: Die Farbe ist die Frequenz, das Echo kommt mit der alten Farbe zurück, der Unterschied ist die Höhe. Vier Antennen am Bauch, breiter Strahl, Quer- und Längslage.
- Runde Anzeige mit gedehnter Skala, Ziffern, Entscheidungshöhe, Ansagen, 0 ft beim Aufsetzen und kleine negative Werte am Boden.
- Anflug auf Piste 27 über einen bewaldeten Rücken und ein Tal mit Fluss: Radiohöhe und Höhe über der Piste im Vergleich, DA oder DH, ebene Fläche vor der Schwelle (Radio altimeter operating area).
- Wald, tiefer Schnee und Wasser unter dem Flugzeug.
- Wer die Radiohöhe braucht: TCAS, GPWS, Ansagen, Autoland. Flug auf einen Berghang zu: Das Gerät schaut nach unten, nicht nach vorn.
- Fehler: −8 ft und RETARD wie bei Turkish Airlines 1951, Übersprechen, doppelter Weg, 5G-Störung, zwei Geräte zeigen Verschiedenes.
- Flare: selbst nach den Ansagen abfangen, mit Wertung. Auf Wunsch liest eine Stimme die Ansagen vor.
- 19 Lektionen in vier Gruppen und Übungsfragen nach Thema. Wolken als Volumenwolken.
- Ansichten: Side, Behind, Pilot, Front, Antennas, Overview.

## Bauen

Die Quellen liegen in `radiohoehe/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Signal, Echo, Flüge und Übungsfragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz; `30-objekte.js` Flugzeug, Antennen, Schnee, Sendemast; `32-strahl.js` Strahl, Höhenlinie und falsche Echos; `35-wolken.js`; `40-anzeige.js` Anzeigen und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen, Stimme und Abfangen von Hand; `70-start.js` Kameras und Menüs). `build.js` hängt den A321neo, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node radiohoehe/src/build.js
node radiohoehe/src/pruefen.js
```

baut `radiohoehe/index.html` und prüft den Rechenkern (rund 15,000 Einzelprüfungen: Laufzeit und Frequenzunterschied, Querlage, Wald, falsche Echos, alle Flüge, Reihenfolge der Ansagen, Abfangen, Übungsfragen). Im Browser steht `window.RALT` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Frequenzband, Leistung, Strahlbreite und Genauigkeit nach ITU-R M.2059, Fristen für störfeste Geräte nach der FAA-Regel von 2026, Ablauf von Turkish Airlines 1951 (25.02.2009, Boeing 737-800) nach SKYbrary. Die Lektion zeigt dafür einen A321neo und stellt den Unfall nicht nach: Das Flugzeug wird hier abgefangen. Lehrwerte: 100 MHz Hub mit fester Rampe, Ort der Antennen, −2 ft am Boden, 20 m Baumhöhe, Schneetiefe, Bremsverlauf beim Fehler, Stärke der 5G-Störung und die Landephysik im Reiter Flare. Die TCAS-Höhen sind gerundet. Flugplatz und Gelände sind erfunden.
