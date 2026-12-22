# Beladung: Masse und Schwerpunkt (Mass & Balance)

`beladung/` (Seitentitel «Mass & Balance: Loading, CG & Trim», auf Englisch) zeigt das Fach 031 Mass & Balance am A321neo am Stand (seit 15.12.2026, vorher an der E195-E2): Rumpf aufgeschnitten, 198 Sitze in vier Zonen (A Reihen 1–9 mit Business, B 10–22, C 23–29, D 30–35), vorderer und hinterer Frachtraum mit Bulk, Mitteltank und Flügeltanks. Reiter Lessons · Load · CG · Trim.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/beladung](https://djsunji.github.io/3dshizzl/beladung/)

- Reiter Load: Fluggäste je Zone (Standardmasse 84 kg oder 76 kg im Ferienflug), Gepäck und Fracht je Frachtraum, Treibstoff beim Start und Reisetreibstoff. Sechs Beispiele (typisch, voll, leer, bugschwer, hecklastig, zu schwer). Im Bild sitzen die Fluggäste in den Farben ihrer Zone, Koffer stapeln sich in den Frachträumen, die Tanks füllen sich von der Wurzel nach aussen. Tabelle der Massen (DOM, Traffic load, ZFM, TOM, LM) mit ihren Grenzen
- Reiter CG: Schwerpunkt als Kugel im Flugzeug mit Lot auf ein Lineal ab der Bezugslinie (Datum an der Nase), MAC-Lineal auf dem linken Flügel mit dem erlaubten Bereich, Wippe neben dem Flugzeug (Blöcke so hoch wie die Massen, der Keil steht im Schwerpunkt). Hüllkurve mit DOM, ZFM, TOM und LM und dem Weg beim Verbrennen, Momententabelle mit Rechnung, Umladen mit Δ CG = m · d ÷ M
- Reiter Trim: Trimmblatt mit Massen, zulässiger Startmasse (MZFM + TOF, MTOM, MLM + Trip, Underload), Index je Zone und Frachtraum, Hüllkurve in Indexeinheiten mit schrägen % MAC-Linien, Trimmung der Höhenflosse für den Start (im Bild drehbar) und Last-minute changes gegen das gedruckte Blatt
- Zeitleiste: Das Flugzeug fliegt, der Treibstoff nimmt ab, der Schwerpunkt wandert von TOM zu LM. Waagen unter den drei Fahrwerken für die Wägung der Leermasse
- 18 Lektionen in fünf Gruppen (Masses, Centre of gravity, Changing the load, Limits, Load & trim sheet), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `beladung/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Massen, Momente, % MAC, Hüllkurve, zulässige Startmasse, Treibstoff im Flügel, Index, Trimmung, Wägung; `10-basis.js` mit den Beispielen; `20-szene.js` Bild und Vorfeld; `30-flugzeug.js` Fluggäste, Koffer, Tanks, Höhenflosse, Schwerpunkt, Lineale, Wippe, Waagen; `60-lektionen.js`; `70-start.js` Ansichten, Anzeigen, Diagramme, Trimmblatt, Bedienung).

```sh
node beladung/src/build.js
```

holt den A321neo mit Kabine, Frachträumen und Tanks aus `a321neo/src/a321-auszug.js` (`{ kabine: true }`, `window.makeA321Kabine`). Sitzplan, Frachträume und Flügelgrundriss stehen im Rechenkern (`05-rechnen.js`) und müssen zum Modell in `a321neo/` passen.

```sh
node beladung/src/pruefen.js
```

prüft den Rechenkern und die Zahlen in den Fragen der Lektionen ohne Browser.

## Hinweis

Lernmodell, nicht für die Beladung eines Flugzeugs. Höchstmassen (MTOM 93'500 kg, MLM 79'200 kg, MZFM 75'600 kg), Treibstoffmenge (18'440 kg, 23'490 L ohne Zusatztanks) und Höchstlasten der Frachträume (5'670 kg vorn, 7'167 kg hinten mit Bulk) sind typische Werte eines A321neo, nicht aus einem Wägebericht geprüft. Leermasse (48'400 kg) und ihr Schwerpunkt, DOM 50'100 kg, Schwerpunktgrenzen (15–20 % vorn, 38–33 % hinten), Indexformel (Bezug 20,5 m) und Trimmwerte sind Lehrwerte, nicht aus dem Flughandbuch. MAC 4,194 m, Vorderkante 19,53 m hinter der Nase (Airbus: 22,07 m hinter dem Datum, das 2,54 m vor der Nase liegt; im Modell ist die Nase das Datum). Treibstoff im Tank vereinfacht: Inhalt je Flügelstreifen ∝ Tiefe² · Dicke, gefüllt von innen nach aussen. Standardmassen nach Air OPS CAT.POL.MAB.100. Die Höhenflosse dreht im Bild doppelt so weit wie die Trimmeinheiten. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
