# Satellitennavigation, GNSS, DOP und RAIM

`gnss/` (Seitentitel «Satellite Navigation: GNSS, DOP & RAIM», auf Englisch) zeigt die Satellitennavigation im All für das Fach 062 Radio Navigation: Satelliten auf ihren Bahnen, wie der Empfänger die Position findet, wie gut sie ist (DOP) und wie er sich selbst prüft (RAIM), dazu EGNOS und GBAS.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gnss](https://djsunji.github.io/3dshizzl/gnss/)

- Die Erde mit den 24 GPS-Satelliten auf den Plätzen der Grundkonstellation (6 Bahnebenen A bis F, 55°, 20 200 km), Bahnen nach Ebene gefärbt; Galileo, GLONASS und BeiDou (mit drei geostationären Satelliten) zuschaltbar. Die Zeit läuft (1 min, 10 min oder 1 h pro Sekunde), die Satelliten wandern
- Ein Flugzeug auf FL350 über Zürich ist der Empfänger: Linien zu allen Satelliten in Sicht, Leuchtpunkte für die Signale, gestrichelt grau unter dem Maskenwinkel. Oben rechts laufend Uhrzeit, Zahl der Satelliten, PDOP, HDOP, VDOP und der Zustand von RAIM
- Reiter Sky: Himmelskarte wie im Empfänger (Azimut und Höhenwinkel, Bahnen der nächsten Stunde), alle DOP-Werte, Uhrzeit und Maskenwinkel einstellen, Baro-Aiding, Satelliten einzeln abschalten oder fehlerhaft machen, «Leave only 5», «Poor geometry»
- Positionsbestimmung zum Anschauen: Kugeln um vier Satelliten treffen sich im Flugzeug; mit einem Uhrfehler des Empfängers (bis 1 ms) treffen sie sich nicht mehr, und drei Satelliten allein ergeben eine falsche Position (roter Punkt)
- RAIM als Lehrlogik: ab 6 Messungen Fehler finden und ausschliessen (FDE), mit 5 nur erkennen (Alarm), darunter keine Prüfung; Baro-Aiding zählt als eine Messung mehr. Ein unerkannter Fehler zeigt, wie weit die Position daneben liegt
- Ionosphäre als Schale (50 bis 1000 km) mit den Wegstücken der Signale darin; Kontrollsegment von GPS (Master control station, Bodenantennen, Überwachungsstationen); EGNOS mit Referenzstationen (RIMS), den Zentralen Torrejón und Fucino und den geostationären Satelliten PRN 121 (5° W) und PRN 136 (5° E); GBAS am Flughafen Zürich mit etwa 23 NM
- 12 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage: das System (drei Segmente, GPS-Konstellation, vier Systeme, Signale und Navigationsnachricht), die Position (Entfernung messen, vier Satelliten, Maskenwinkel), Genauigkeit und Integrität (DOP, Fehler und Ionosphäre, RAIM) und Ergänzungssysteme (SBAS mit EGNOS, GBAS)
- Ansichten: Overview, Over Europe, From the pole und At the aircraft; am Handy kürzer (Europe, Pole, Aircraft) und eigene Blickwinkel
- Aussehen (Fassung 2, 13.12.2026): Weltraum mit Milchstrasse und Sternen in beiden Farbmustern dunkel (nur die Bedienung folgt hell und dunkel); Erde mit Tag und Nacht nach dem Stand der Sonne, Stadtlichtern auf der Nachtseite, Sonnenglanz auf dem Meer und Atmosphäre; Satelliten mit Solarzellen und Leuchtpunkt in der Systemfarbe, feine Bahnen und eine Leuchtspur hinter jedem Satelliten

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick verschiebt. Ein Tipp auf einen Satelliten zeigt Höhenwinkel, Azimut, Entfernung und Laufzeit des Signals.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal braucht die Seite einen kleinen Webserver (zum Beispiel `python3 -m http.server` im Hauptordner), weil sie das Erdbild aus `navigationsglobus/earth.webp` lädt (dazu `gnss/earth-night.webp` und `gnss/earth-water.webp`). three.js (r147) und die Schriften kommen aus dem Netz.

## Bauen

Die Quellen liegen in `gnss/src/`: `page.html` (Seite und Stil), `base.css` (Bild und Beschriftungen) und `js/` mit dem Code in Teilen (`10-basis.js` Bahnen und Zeit, `20-szene.js` Bild, `30-objekte.js` Satelliten, Flugzeug, Stationen, `40-rechnen.js` Sicht, DOP, RAIM und Kugeln, `50-anzeige.js` Beschriftungen und Anzeigen, `60-lektionen.js`, `70-start.js` Kamera und Bedienung).

```sh
node gnss/src/build.js
```

fügt alles zu `gnss/index.html` zusammen.

Die Nachtseite (Stadtlichter, NASA Black Marble) und die Wassermaske für den Sonnenglanz kommen wie das Tagbild aus dem npm-Paket three-globe:

```sh
python3 -I gnss/src/daten/build_textures.py <three-globe>/example/img gnss
```

## Hinweis

Lernmodell, nicht für die Navigation. GPS-Plätze nach dem GPS SPS Performance Standard (5. Ausgabe, 2020), Galileo, GLONASS und BeiDou nach ihren Nennwerten als Walker-Muster; Kreisbahnen, runde Erde, die Zeit ist ein Wintertag. Die Satelliten stehen also nicht dort, wo die echten heute sind. Bodenstationen von GPS und EGNOS an ungefähren Orten. Die RAIM-Anzeige ist eine vereinfachte Lehrlogik (Zahl der Messungen), kein echter Prüfalgorithmus mit Schutzradien. EGNOS-Satelliten nach dem Stand vom August 2025 (EUSPA), GBAS Zürich nach der Mitteilung des Flughafens Zürich (2013). Erdbild: NASA Blue Marble. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
