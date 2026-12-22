# Kartenprojektionen: Mercator, Lambert, polarstereografisch

`karten/` (Seitentitel «Chart Projections: Mercator, Lambert & Polar Stereographic», am Handy «Chart Projections», auf Englisch) zeigt für das Fach 061 General Navigation, wie aus der Erdkugel eine Karte wird (Dejan, 14.12.2026). Reiter Lessons · Chart · Route · Scale.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/karten](https://djsunji.github.io/3dshizzl/karten/)

- Um die Erdkugel (Küstenlinien aus dem Navigationsglobus) liegt ein Zylinder (Mercator, berührt den Äquator), ein Kegel (Lambert, schneidet die Kugel an zwei Standardparallelen) oder eine Ebene (polarstereografisch, berührt den Nordpol). Auf der Zeitleiste: Licht an, das Kartenbild entsteht zuerst dort, wo die Fläche die Kugel berührt; Projektionslinien von der Erdachse durch die Kugel zur Fläche (bei der polarstereografischen Karte alle vom Südpol, eine echte Perspektive; bei Mercator und Lambert für jede Breite von einem anderen Punkt, weil diese Karten gerechnet sind); dann rollt die Fläche zur flachen Karte ab und legt sich neben die Kugel
- Reiter Chart: Projektion wählen, beim Lambert beide Standardparallelen einstellen (Bezugsbreite und Kegelkonstante n = sin φ0 laufen mit), Projektionslinien und Massstabskreise (Tissot) ein- und ausschalten, die flache Karte im Menü und eine Tabelle der Eigenschaften
- Reiter Route: von Zürich nach New York, Tokio, Anchorage oder Lissabon, Grosskreis (magenta) und Loxodrome (blau) auf Kugel und Karte, Meridiane an beiden Enden. Der A321neo (stark vergrössert, als Sinnbild) fliegt den Grosskreis oder die Loxodrome auf der Kugel, ein Punkt zeigt sie auf der Karte; oben rechts der Kurs. Ausschnitt der Karte mit der Kartenkonvergenz, Tabelle mit Entfernungen, Kursen, Erdkonvergenz, Konversionswinkel und Kartenkonvergenz
- Reiter Scale: violetter Massstabskreis auf einer wählbaren Breite, Diagramm Massstabsfaktor über der Breite für alle drei Karten, Flächenfaktor, 1:1 000 000 und 10 NM umgerechnet
- Ansichten Overview, From the side, Over the pole und The flat chart; Tasten 1, 2, 3 wechseln die Projektion, die Leertaste hält an
- Optik: Meer mit Farbverlauf zum Äquator, Eis in hohen Breiten, Glanzlicht und Atmosphärensaum an der Kugel, Sterne im dunklen Modus, Lichtpunkte, die entlang der Projektionslinien wandern, Kondensstreifen hinter des A321neo, Rand um die abgerollte Karte
- Karten im Menü mit weichen Küsten, Gradzahlen am Rand und Anzeige von Breite, Länge und Massstabsfaktor unter dem Finger oder der Maus; liegt die Kegelspitze oder der Pol im Ausschnitt, zeigt ein grüner Bogen die Kartenkonvergenz
- 12 Lektionen in fünf Gruppen (vom Globus zur Karte, Mercator, Lambert, polarstereografisch, Karte wählen), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `karten/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Grosskreis, Loxodrome, Konvergenz, die drei Projektionen mit Massstabsfaktor, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild, Linien, Beschriftungen; `30-erde.js` Landmaske, Kartenbild im Shader, Kugel, Flächen, Abrollen, Projektionslinien; `40-flugzeug.js` A321neo auf der Strecke; `50-karte2d.js` Karten und Diagramm im Menü; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node karten/src/build.js
node karten/src/test.js
```

Der Bau setzt die Küstenlinien aus `navigationsglobus/land.js` ein und schneidet die Aussenhaut des A321neo aus `a321neo/src/js/` aus (mit `a321neo/src/a321-auszug.js`). `test.js` prüft die Rechnungen (Grosskreis und Loxodrome Zürich–New York, Konvergenz, Massstab der drei Projektionen, Perspektive vom Südpol, Sechstel-Regel).

## Hinweis

Lernmodell, nicht für die Navigation. Die Erde ist eine Kugel mit 3440 NM (6371 km) Radius; Projektionen, Grosskreis, Loxodrome und Massstabsfaktoren sind dafür exakt gerechnet (Mercator × sec φ, Lambert n = sin φ0 mit zwei Standardparallelen, polarstereografisch × 2 ÷ (1 + sin φ)). Der Lambert-Kegel ist als Schnittkegel durch die beiden Standardparallelen gezeichnet, die Projektionslinien bei Mercator und Lambert zeigen nur, wohin ein Punkt kommt. Der A321neo ist viel zu gross gezeichnet und könnte die langen Strecken nicht ohne Zwischenlandung fliegen. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
