# GNSS-Störung (GNSS Jamming & Spoofing)

`gnss-stoerung/` (Seitentitel «GNSS Jamming & Spoofing», auf Englisch) zeigt für das Fach 062 Radio navigation, was im Cockpit geschieht, wenn GPS verstummt oder lügt (Dejan, 23.12.2026, Vorschlag 7). Eine A321neo fliegt über dem echten Gelände rund um Zypern. Orange ist, wo sie wirklich ist, magenta, wo GPS sie sieht. Reiter Lessons · Flight · Reach · Systems · Catch it. Wie GNSS funktioniert, steht in `gnss/`, ADS-B in `adsb/`, die Kreisel in `traegheitsnavigation/`, das Bodenwarngerät in `warnsysteme/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/gnss-stoerung](https://djsunji.github.io/3dshizzl/gnss-stoerung/)

- Reiter Flight: neun Situationen. Normaler Flug, Jamming, Verlassen des Gebiets, Sprung nach Beirut, Kreise, langsames Wegziehen, falsche Position am Gate, RNP-Anflug ohne GPS, ILS-Anflug mit falschem GPS. Die Crew kann GPS aus dem FMS nehmen, die Uhr auf INT stellen, TERR ausschalten, Steuerkurse fliegen, ATC fragen, hochziehen und durchstarten; jeder Schalter ändert den Flug
- Tafel oben rechts: GPS gegen IRS, VOR/DME, Höhenmesser, TAS und Armbanduhr, dazu EPU, ADS-B und Bodenwarngerät
- Reiter Reach: Leistung, Flughöhe und Abstand eines Senders auf einem Schiff oder in einem Lieferwagen. Die Fläche wird aus Leistung, Erdkrümmung und Gelände gerechnet
- Reiter Systems: welche Systeme an den GPS-Empfängern hängen und was sie bei Jamming und Spoofing tun
- Reiter Catch it: nur Werte, keine Farben. Jamming, Spoofing oder alles normal?
- PFD, ND und ECAM zeigen die passenden Meldungen (GPS PRIMARY LOST, NAV FM/GPS POS DISAGREE, PULL UP), vereinfacht nach der A320-Familie
- 24 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `gnss-stoerung/src/`: `page.html`, `base.css` und `js/` (`04-hoehen.js` echte Höhen; `05-rechnen.js` Funk, Sichtlinie, Navigation, Flug und Crew, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Licht und Himmel; `25-welt.js` Meer, Land, Wolken, Flughafen Larnaca; `30-flugzeug.js` A321neo, Cockpit und GPS-Flugzeug; `35-marken.js` Spuren, Sender, Signale, Systeme; `40-anzeigen.js` Bildschirme und Tafel; `50-ablauf.js` Abläufe und Spiel; `60-lektionen.js`; `70-start.js` Kameras und Bedienung).

```sh
node gnss-stoerung/src/build.js
node gnss-stoerung/src/pruefen.js
```

`build.js` fügt alles zu `gnss-stoerung/index.html` zusammen und nimmt Rahmen und Volumenwolken aus `gemeinsam/` und die A321neo aus `a321neo/`. `daten/hoehen_holen.py` lädt die Höhen neu. Für automatische Prüfungen gibt es `window.GJS`: `window.__stop = true` hält die Schleife an, `GJS.frame(now, dt)` zeichnet ein Bild.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Massgebend ist das Handbuch des eigenen Flugzeugs; Hersteller und Betreiber regeln verschieden, ob GPS vor einem Gebiet abgewählt und TERR ausgeschaltet wird.

Erfunden oder als Lehrwert gesetzt: alle Sender mit Ort und Leistung, Strecke und Wegpunkte NOLKA und RUVEM, falsche Zeit (+3 h 17 min), Wegziehen mit 31 m/s (rund 1 NM pro Minute), 10 dB Abschirmung durch den Rumpf, Schwellen des Empfängers (28 und 34 dB-Hz), Sprunggrenze des FMS (0,65 NM), DME-Fehler um 0,1 NM, IRS-Drift 0,5 NM/h, Wachsen der EPU, Zeitpunkte der Warnungen. Spoofing hat im Modell dieselbe Reichweite wie Jamming, in Wirklichkeit genügt oft weniger Leistung. Flugzeug und Sender sind aus grosser Entfernung vergrössert gezeichnet, das Gelände steht in natürlicher Höhe. Gebäude in Larnaca sind vereinfacht, die Geräte im Rumpf grösser und weiter auseinander als in Wirklichkeit.

Quellen: EASA SIB 2022-02R4 (GNSS outage and alterations, mit Sprechgruppen im Anhang), Airbus Safety First zu GNSS-Störungen und Airbus-Vortrag bei der ICAO MID 2024, OPSGROUP GPS Spoofing Final Report und Crew Guidance 2024, IATA-Risikobewertung zu GNSS-Störungen (Dauer der Erholung, Raten), GPS SPS Performance Standard (Mindestleistung am Boden), LRT zum Ryanair-Flug nach Vilnius am 16. Januar 2025, CBC zu Finnair und Tartu 2024. Aus allgemeinem Fachwissen: die Grenze von rund 2 NM/h für die IRS-Drift und die Reihenfolge der FMS-Quellen in ihrer einfachen Form.

Höhendaten: Terrain Tiles auf AWS (Mapzen/Tilezen Joerd), auf 2 km und um Larnaca auf 200 m gerechnet. Funkfeuer und Piste: OurAirports.

Geprüft am Bildschirm in Computer- und Handygrösse, nicht auf einem echten Handy und ohne echte Grafikkarte.
