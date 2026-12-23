# Automatische Landung (Autoland)

`autoland/` (Seitentitel «Autoland», auf Englisch) zeigt für das Fach 022 Instrumentation, wie ein A321neo vom Einfangen des ILS bis zum Ausrollen selbst landet und was bei Ausfällen geschieht (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 6). Den Radiohöhenmesser selbst zeigt `radiohoehe/`, das ILS-Feld `ils/`, den stabilisierten Anflug `stabilised-approach/`. Reiter Lessons · Approach · Failures · Monitor · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/autoland](https://djsunji.github.io/3dshizzl/autoland/)

- Ganzer Flug: LOC*, G/S*, LAND bei 400 ft, FLARE bei 40 ft, THR IDLE und Ausrichten bei 30 ft, ROLL OUT, Rollgeschwindigkeit. Die Farbe der Bahn zeigt die Phase.
- Durchsichtiger A321neo mit zwei vollständigen Systemen: ILS-Empfänger, Radiohöhenmesser, Autopiloten, Ruder, Bugrad, Schub. Was ausfällt, wird rot.
- Neun Ausfälle in wählbarer Höhe: ein Autopilot, beide, Radiohöhe falsch, Localizer weg, Gleitweg weg, Localizer verbogen, Autothrust, FLARE fehlt, ROLL OUT fehlt. Die Crew reagiert richtig oder gar nicht, ein blaues Flugzeug fliegt zum Vergleich ohne Ausfall.
- Ein, zwei oder ein unüberwachter Autopilot: fail-passive, fail-operational und warum einer allein nicht genügt. Alert Height, DH, Anflugverbot bei 1,000 ft.
- Rote AUTOLAND-Leuchte mit ihren Grenzen als Rahmen in der Luft.
- Nebel nach RVR im Blick aus dem Cockpit, von aussen nur dünner Bodennebel, CAT-II/III-Befeuerung bei Tag und Nacht.
- 240 berechnete Landungen als Punkte in der Landezone.
- Monitor: zufälliger Anflug im Nebel, der Mensch entscheidet zwischen durchstarten, von Hand übernehmen und nichts tun.
- 22 Lektionen in vier Gruppen und Übungsfragen nach Thema. Wolken als Volumenwolken.

## Bauen

Die Quellen liegen in `autoland/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flugphysik, Autopilot, Ausfälle, Trainer und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz aus `stabilised-approach/`; `28-anlage.js` Antennen und Befeuerung; `30-flugzeug.js` A321neo, Cockpit, Vergleichsflugzeug und startendes Flugzeug; `32-bild.js` Leitstrahlen, Alert Height, Grenzen, Bahnen, Landepunkte; `33-system.js` durchsichtiger A321neo; `35-wolken.js`; `40-anzeige.js` PFD, FMA, Leuchte und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen und Monitor; `70-start.js`). `build.js` hängt die A321neo mit Kabine, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node autoland/src/build.js
node autoland/src/pruefen.js
```

baut `autoland/index.html` und prüft den Rechenkern (rund 2 Millionen Einzelprüfungen in etwa 15 s: Landungen bei allen erlaubten Winden, jeder Ausfall in mehreren Höhen mit und ohne Reaktion, Streuung, Trainer, Fragen, Lektionen). Im Browser steht `window.ALAND` für Tests bereit, `window.ALAND_STOP = true` hält die Bildschleife an.

## Hinweis

Lernmodell, nicht für den Betrieb. Es gilt immer das Operations Manual des Betreibers. Quellen:

- EASA CS-AWO: fail-passive, fail-operational, Alert Height (mindestens 100 ft, üblich bis 300 ft), Grenzen der Landezone (60 m, rund 820 m, Räder höchstens 21 m neben der Mitte).
- A320-Familie nach der Dokumentation des FlyByWire A32NX: Höhen der Modi, Bedingungen der AUTOLAND-Leuchte, Windgrenzen 30/20/10 kt, CAT 3 SINGLE und DUAL.
- ICAO WACAF, Unterlagen zu Low Visibility Operations: Minima und RVR-Werte.
- Airbus Safety First Nr. 12 «Automatic landings in daily operation»: ILS-Störungen bei gutem Wetter.
- Untersuchung der BFU zu München, 3. November 2011 (Boeing 777, Localizer durch ein startendes Flugzeug gestört), zitiert nach Aerossurance.

Lehrwerte sind Masse 75 t, Beiwerte, Regelgesetze, Grösse der Fehler (Radiohöhe +25 ft, Biegung des Localizers), Reaktionszeiten und die Streuung der Landepunkte. Aus allgemeinem Wissen stammen der RETARD-Ruf bei 10 ft (Autoland) und 20 ft (von Hand) sowie die Radiohöhe von −8 ft in Amsterdam 2009. Die EASA-Regeln zum Flugbetrieb (SPA.LVO) liessen sich nicht direkt abrufen, die Minima folgen den ICAO-Unterlagen. München ist nur als Prinzip mit einem A321neo gezeigt, nicht nachgestellt. Flugplatz und Gelände sind erfunden. Von weitem ist das Flugzeug grösser gezeichnet, von aussen ist der Nebel fast weggelassen.
