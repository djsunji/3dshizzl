# FMS programmieren (Programming the FMS)

`fms/` (Seitentitel «Programming the FMS», auf Englisch) zeigt für das Fach 022, wie man einen ganzen Flug in den Flight Management Computer eingibt und Fehler darin findet (Dejan, 23.12.2026, «einen ganzen Flug eingeben und Fehler finden»). Das Beispiel ist der Flug RDY321 von Zürich nach Barcelona mit einer A321neo. Reiter Lessons · Program · Find it · Quiz. Was die Anzeigen, der Autopilot und das FMS als System tun, steht in `cockpit-systeme/`, Data Link in `datalink/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fms](https://djsunji.github.io/3dshizzl/fms/)

- Bedienbare MCDU im Stil der A320-Familie, mit Maus, Finger oder Tastatur: Scratchpad, Zeilentasten, DATA, INIT A und B, F-PLN, LAT REV und VERT REV, AIRWAYS, DEPARTURE, ARRIVAL, DUPLICATE NAMES, FUEL PRED, PERF, PROG, RAD NAV, SEC F-PLN und DIR TO, mit den passenden Meldungen
- Jede Eingabe ist sofort in der Landschaft zu sehen: grün der aktive Plan, gelb gestrichelt der vorläufige, weiss die Strecke aus dem Flugplan, rot eine Lücke (Discontinuity)
- Gelände von Zürich bis Barcelona, Erdkugel für Punkte auf dem falschen Kontinent, Cockpit der A321neo, in dem MCDU, PFD und ND dasselbe zeigen
- Der Flug läuft genau so ab, wie er eingegeben wurde, auch mit den Fehlern. In einer Lücke fliegt das Flugzeug geradeaus weiter. Eingaben gehen auch im Flug
- Laufender Vergleich mit dem Operational Flight Plan: Distanz, Startgewicht, Treibstoff, Zeit
- «Find it»: ein Kollege hat programmiert, höchstens eine Eingabe ist falsch. 19 verschiedene Fehler, danach selbst reparieren oder zeigen lassen
- 23 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage, dazu Übungsfragen, auch gerechnete

## Bauen

Die Quellen liegen in `fms/src/`: `page.html`, `base.css` und `js/` (`03-navdaten.js` Navigationsdaten; `04-hoehen.js` Gelände; `05-rechnen.js` Rechenkern mit MCDU-Logik, Flugplan und Vorhersage; `06-fragen.js` Fragen; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-welt.js` Gelände, Meer, Pisten, Erdkugel; `30-flugzeug.js` A321neo; `35-strecke.js` Strecken und Beschriftung; `40-anzeigen.js` MCDU und Bildschirme; `50-ablauf.js` Tippen und Flug; `60-lektionen.js`; `65-uebung.js` Fehlersuche und Quiz; `70-start.js` Kameras und Menüs).

```sh
node fms/src/build.js
node fms/src/pruefen.js
```

`build.js` fügt alles zu `fms/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/` und das Flugzeug aus `a321neo/`. Nach Änderungen dort neu bauen. `pruefen.js` spielt alle Tastenfolgen, alle Fehler samt Reparatur und alle Fragen durch. `src/daten/hoehen_holen.py` und `src/daten/feuer_holen.py` haben Gelände und Funkfeuer geholt und werden zum Bauen nicht gebraucht. Beim Öffnen lädt die Seite `navigationsglobus/earth.webp`. Für automatische Prüfungen gibt es `window.FMS`; `window.FMS_STOP = true` vor dem Laden hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und kein Ersatz für die Handbücher. Vereinfacht sind:

- Erfunden sind Luftstrassen (Z55, T78), SID, STAR und Anflugpunkte (WIL1W, WIL1S, BGR1R, ILS24R mit BL241 und so weiter), die Datenbanknummern und der Flug selbst. Echt sind Flughäfen, Pisten und Funkfeuer, auch die doppelten Namen
- Zeiten, Treibstoff, V1/VR/V2, OPT und REC MAX sind Lehrwerte aus einem einfachen Rechenmodell, keine Airbus-Leistungsdaten
- Von der MCDU sind die Seiten nachgebaut, die ein normaler Flug braucht. Schrift, Feldlage und einzelne Meldungen können vom echten Gerät und je nach Softwarestand abweichen
- Der Flug hält Höhe und Geschwindigkeit aus der Vorhersage. In einer Lücke fliegt er mit dem letzten Steuerkurs weiter
- Höhen im Gelände sind 1,8-fach überhöht

Quellen: Dokumentation FlyByWire A32NX (MCDU), SKYbrary «FMS Data Input Errors» mit der IATA-Auswertung von 309 Meldungen (2007 bis 2011, 80 % Navigation, 20 % Leistung), SKYbrary und ANSV zur Boeing 777 in Mailand Malpensa (9.7.2024, 100 t zu wenig eingegeben), Airbus Safety First zur Absicherung der Startdaten, Unfallbericht Cali 1995 (Punkt «R»), AIRAC-Zyklus der ICAO. Daten: OurAirports (Funkfeuer, Flughäfen), Terrain Tiles auf AWS (Mapzen), Erdbild NASA Blue Marble.
