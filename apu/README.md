# Hilfsturbine (Auxiliary Power Unit)

`apu/` (Seitentitel «Auxiliary Power Unit», auf Englisch) zeigt die kleine Turbine im Heck eines Verkehrsflugzeugs, aufgeschnitten und vom Start bis zur Zapfluft, für das Fach 021 (Dejan, 23.12.2026). Vorbild ist die Honeywell 131-9 der A320-Familie, eingebaut in die A321neo. Das Modell ergänzt `klimaanlage/` (Packs und Kabinenluft), `systeme-e195/` (Systeme im Überblick), `triebwerksstart/` (Haupttriebwerke anlassen) und `pushback/` (Bodenbetrieb). Reiter Lessons · Start · Loads · Aircraft.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/apu](https://djsunji.github.io/3dshizzl/apu/)

- APU im Schnitt: Einlassklappe, Lastverdichter mit verstellbaren Leitschaufeln, eigener Verdichter, Umkehrbrennkammer, zweistufige Turbine, Getriebe, Generator, Starter, Zapfluftventil und Überströmventil gegen Pumpen (surge control valve)
- Reiter Start: normaler Start und normales Abstellen mit Nachlauf, dazu Heissstart, langsamer Start, keine Zündung, klemmende Klappe, Überdrehzahl, wenig Öldruck, Rückströmung und Brand. Zapfluft, Hauptschalter und Feuerknopf von Hand
- Reiter Loads: Strom, Zapfluft, Höhe und Aussentemperatur einstellen. Leitschaufeln, EGT und Treibstofffluss reagieren, bei der EGT-Grenze geht Strom vor Luft
- Reiter Aircraft: Kabel und Leitungen in der durchsichtigen A321neo. Acht Situationen vom Gate bis zum Ausfall beider Triebwerke
- Anzeige mit N, EGT, Generator, Zapfluft und Treibstofffluss bleibt immer sichtbar
- 22 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `apu/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-formen.js`, `28-bauteile.js` und `29-bauteile2.js` Formen, Ventile und Strömungspfeile aus `triebwerksstart/` und `klimaanlage/`; `35-flammen.js` Flammen und Rauch als Volumen; `40-apu.js` die APU im Schnitt; `50-flugzeug.js` Flugzeug mit Kabeln und Leitungen; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Anzeige, Kurven, Bedienung). Das Flugzeug kommt aus `a321neo/`, der Rahmen aus `gemeinsam/`: nach Änderungen dort neu bauen.

```sh
node apu/src/build.js
node apu/src/pruefen.js
```

Für automatische Prüfungen gibt es `window.APU3D`: `hold(true)` hält die Bildschleife an, `step(dt)` rechnet ein Bild, `openLesson(k)`, `act(code)`, `go(view)` und `setTime(t)` bedienen das Modell.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aufbau, Drehzahl (48 800 U/min), Druckverhältnis und Leitschaufelwinkel stammen aus einem Schulungsheft zur 131-9. Höhen- und EGT-Grenzen, Startversuche und Ablauf des Starts stammen aus Lernunterlagen zur A320, nicht aus dem Airbus-Handbuch. Der Verbrauch von rund 120 kg/h ist ein Richtwert aus der Fachpresse.

Aus Fachwissen, nicht auf einer Seite belegt: Generatordrehzahl 24 000 U/min und das automatische Löschen am Boden rund 3 s nach dem Alarm. Lehrwerte sind alle Kurven über der Zeit, Leistungen, Zapfluftmengen, EGT unter Last und der Treibstofffluss. Die Triebwerke und Leitungen im Flugzeug sind vereinfacht. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
