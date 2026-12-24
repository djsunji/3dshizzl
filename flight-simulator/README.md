# Full Flight Simulator (Inside a Full Flight Simulator)

`flight-simulator/` (Seitentitel «Inside a Full Flight Simulator», auf Englisch) zeigt, wie sechs Beine und ein Spiegel den Körper täuschen: Aufbau, Bewegung, Bild, Grenzen und Zulassungsstufen eines Full Flight Simulators. Für das Fach 040 Human Performance (Dejan, 23.12.2026). Reiter Lessons · Machine · Motion · Picture · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flight-simulator](https://djsunji.github.io/3dshizzl/flight-simulator/)

- Aufgeschnittener Simulator in seiner Halle: Cockpit des A321neo, Kuppel, Projektoren, Spiegel, Platz des Instruktors, Zugangsbrücke, durchsichtige Menschen
- Sechs Beine mit echter Geometrie: jede Achse einzeln oder alle zusammen von Hand bewegen, Anzeige der Beinlängen, Ringe werden orange und rot, wenn der Weg ausgeht
- Oben das echte Flugzeug, unten der Simulator: Start, Startabbruch, Kurve, Steilkurve und Landung im Vergleich, mit Pfeilen für das gefühlte «unten» (Stoss, Kippen, Rückkehr zur Mitte)
- Kippen mit 1,5 bis 12° pro Sekunde: ab wann der Pilot es merkt
- Lichtweg vom Projektor über Schirm und Spiegel bis ins Auge, und warum der Erste Offizier auf einem gewöhnlichen Schirm die Piste 20° daneben sieht
- Zwei Versuche: Flügel waagrecht halten mit einem um 100, 300 und 600 ms verspäteten Bild; Bewegung selbst abstimmen (Stoss, Kippen, Kipptempo) bis zu 100 Punkten
- Simulatorkrankheit, Grenzen (nie dauernd mehr als 1 g), Level A bis D, Zero Flight Time Training und die neue Signatur ab 2028
- 21 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `flight-simulator/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar: Beine, Abläufe, Bewegungsfilter, Spiegel, Verspätung; `10-basis.js` Zustand; `20-szene.js` Bühne; `30-halle.js` Halle und Brücke; `32-bild.js` Aussenbild als Shader; `34-maschine.js` Beine, Kabine, Cockpit, Menschen; `35-anzeigen.js` Bildschirme; `40-ablauf.js` Bewegung und Pfeile; `45-tafel.js` Werte; `55-versuche.js`; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Bedienung).

```sh
node flight-simulator/src/build.js
node flight-simulator/src/pruefen.js
```

`build.js` fügt alles zu `flight-simulator/index.html` zusammen, das Flugzeug kommt aus `a321neo/src/a321-auszug.js`, die durchsichtigen Menschen aus `gemeinsam/glasmensch.js`, der Rahmen aus `gemeinsam/`.

## Quellen

- Beine und Wege: [Moog Motion Systems E60](https://www.moog.com/content/dam/moog/literature/products/hexapods/Moog-MotionSystems-E60Series-OverviewBrochure-en.pdf) (Hub 1,52 m); die Wege des Modells liegen meist innerhalb von 10 bis 12 %, auf und ab innerhalb von 16 % des Datenblatts
- Kippen mit höchstens etwa 3° pro Sekunde: [Groen, TNO 2002](https://publications.tno.nl/publication/34640785/FBXeyK/groen-2002-spatial.pdf); Bewegungsfilter: [NASA 2004](https://ntrs.nasa.gov/api/citations/20040087111/downloads/20040087111.pdf)
- Level A bis D: [EASA CS-FSTD(A)](https://www.easa.europa.eu/en/downloads/1735/en)
- Zero Flight Time Training: FCL.730.A, Stunden nach [diesem Zitat der Regel](https://www.pprune.org/9033202-post78.html)
- Signatur (FCS): [Verordnung (EU) 2026/781](https://eur-lex.europa.eu/eli/reg_impl/2026/781/oj/eng/pdf), [Übersicht für Betreiber](https://fstd.aero/cs-fstd-issue-1-what-it-means-for-fstd-operators/)
- Simulatorkrankheit: [ADA434495](https://apps.dtic.mil/sti/pdfs/ADA434495.pdf)

## Hinweis

Lernmodell, nicht für den Flugbetrieb und kein Abbild eines bestimmten Herstellers. Die Tabelle der EASA zu Level A bis D war im abgerufenen Text schlecht lesbar; die Zuordnung zu den Stufen ist die wahrscheinlichste Lesart. Die Stunden für Zero Flight Time Training stammen aus einem Zitat in einem Forum, nicht direkt aus der Verordnung. Lehrwerte sind die Abläufe der Flüge, die Einstellungen der Bewegung, die Punkte im Versuch, Form und Lage des Spiegels und das Aussenbild. Der Pilot merkt das Kippen im Modell genau ab 3° pro Sekunde, in Wirklichkeit ist das von Mensch zu Mensch verschieden. Die Lernziele der EASA konnten beim Bau nicht im Wortlaut abgerufen werden. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
