# Flugprofil Zürich–Lissabon, Steigflug, Reiseflug und Sinkflug

`flugprofil/` (Seitentitel «Flight Profile: Climb, Cruise & Descent», auf Englisch) zeigt einen typischen Linienflug von Zürich nach Lissabon mit dem Airbus A321neo für die Fächer 033 Flight Planning & Monitoring und 032 Performance: das senkrechte Flugprofil über echtem Gelände, mit Geschwindigkeiten, Treibstoff und Massen an jeder Stelle der Strecke.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/flugprofil](https://djsunji.github.io/3dshizzl/flugprofil/)

- Strecke auf dem Grosskreis von LSZH nach LPPT, 931 NM, Anfangskurs 242° rechtweisend. Gelände aus den offenen AWS Terrain Tiles (0,5-km-Raster entlang der Strecke) mit den Farben der Blue Marble und Schummerung, rundum eine Europakarte. Die Höhen sind in allen Ansichten fest fünffach überhöht (Dejan, 13.12.2026: ohne Regler), in der Ansicht «Aircraft» nahe am Boden ohne Überhöhung
- Die Bahn ist nach Phase gefärbt (Climb grün, Cruise blau, Descent orange, Approach rot), darunter ein Vorhang bis zum Boden. Marken für FL100, Crossover, Top of climb, Step climb, Top of descent und Gleitweg; im Profil Flugflächen, Tropopause und Meilen
- Das Flugzeug ist das A321neo-Aussenmodell aus `a321neo/` in ATPLReady-Bemalung. Fahrwerk und Klappen folgen der Flugphase: nach dem Start Fahrwerk ein, Klappen bis etwa 3000 ft über Platz ein; im Anflug Klappen in Stufen, Fahrwerk bei etwa 2000 ft aus, Landung mit voll ausgefahrenen Klappen
- Pisten in echter Lage und Grösse (OurAirports, Dezember 2026): Start auf Piste 28 in Zürich, 1,5 NM geradeaus, dann Linkskurve auf die Strecke; Landung auf Piste 20 in Lissabon (Schwelle 597 m versetzt) über den Endanflug auf dem Gleitweg. Markierungen und Befeuerung nach ICAO Annex 14, vereinfacht: Schwelle, Ziffern, Zielpunkt, Aufsetzzone, Achse, Rand-, Achsen-, Aufsetzzonen- und Anflugbefeuerung, PAPI (Farben nach dem Höhenwinkel des Flugzeugs). In der Ansicht «Aircraft» ist bis 1000 ft über dem Platz alles in echter Grösse; bis 15 000 ft wächst die Darstellung stetig in die Reiseflug-Ansicht
- 10 Lektionen in drei Gruppen, je mit Erklärung, «Exam tip» und Frage: der Flug (Profil lesen, Start und Steigflug bis FL100, erst CAS dann Mach mit Crossover, Top of climb und Reiseflughöhe, Step climb), die Ankunft (Top of descent mit 3 NM pro 1000 ft, erst Mach dann CAS, Anflug und Landung) und Treibstoff (Treibstoffplan, Treibstoff und Masse unterwegs). In den Lektionen zu Start und Landung spielen die Knöpfe «Watch the take-off» und «Watch the landing» den Abschnitt in der Ansicht «Aircraft» ab
- Reiter Flight: Abspielen oder Schieberegler über die ganze Strecke, Verlauf von Höhe und Treibstoff, Liste der Phasen. Eine Anzeige oben rechts nennt Phase, Fläche oder Höhe, Mach, CAS und Grundgeschwindigkeit (die gerade geflogene hervorgehoben), Strecke, Zeit, Treibstoff und Masse
- Reiter Fuel: Treibstoffplan wie auf einem Operational Flight Plan (Taxi, Trip, Contingency, Alternate Porto, Final reserve, Extra) und die Massen ZFM, TOM und LM
- Ansichten: Overview (schräg über die ganze Strecke), Profile (von der Seite, Schnitt durchs Gelände), From above und Aircraft (Kamera fliegt hinter dem Flugzeug mit). Am Handy eigene Blickwinkel, bei dunkler Seite Nacht

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie die Geländebilder als Dateien lädt. three.js (r147) und die Schriften kommen aus dem Netz.

## Bauen

Die Quellen liegen in `flugprofil/src/`: `page.html` (Seite und Stil), `base.css` (Bild und Beschriftungen), `main.js` (der Code) und `../../a321neo/src/a321-auszug.js`, das beim Bauen die Aussenhaut des A321neo aus `a321neo/src/js/` ausschneidet.

```sh
node flugprofil/src/build.js
```

fügt alles zu `flugprofil/index.html` zusammen. Ändert sich `e195-e2/index.html`, genügt es, neu zu bauen; fehlt eine der Marken, an denen geschnitten wird, bricht der Bau mit einer Meldung ab.

Die Daten daneben entstehen mit den Python-Skripten in `flugprofil/werkzeug/` (Zwischendateien in `werkzeug/out/`, nicht im Repo):

```sh
cd flugprofil/werkzeug
python3 korridor.py 47.4647 8.5492 38.7742 -9.1342 150 150 260 0.5 8 out/strip
python3 korridor.py 47.4647 8.5492 38.7742 -9.1342 700 700 1000 2 6 out/map
python3 relief.py ../../navigationsglobus/earth.webp ..
python3 profil.py
```

`korridor.py` holt das Gelände entlang der Strecke und rundum, `relief.py` malt `fp-relief.webp` und `fp-map.webp`, `profil.py` rechnet das Flugprofil (Höhen, Geschwindigkeiten, Zeiten, Treibstoff, Massen) und schreibt `fp-data.js`.

## Hinweis

Lernmodell mit typischen, gerundeten Werten für einen Airbus A321neo, nicht aus einem Flughandbuch und nicht für die Flugplanung. Grenzwerte nach den Angaben von Airbus (MTOW 97 000 kg, MLW 79 200 kg, höchstens M0.82), Leermasse und Reisemach (M0.78) nach öffentlichen Angaben; Verbrauch, Steig- und Sinkraten sind plausibel gerechnet. Treibstoffregeln nach Verordnung (EU) Nr. 965/2012 in der Fassung 2021/1296 (CAT.OP.MPA.181), Halbkreisregel nach SERA.5015 und ICAO Annex 2. Das Profil folgt der geraden Linie zwischen den Flughäfen; echte Abflug- und Anflugwege, Luftstrassen und Pisten sind nicht dargestellt. Gelände: AWS Terrain Tiles (Mapzen, aus SRTM, GMTED und ETOPO1), Farben: NASA Blue Marble. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
