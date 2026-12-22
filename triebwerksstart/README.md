# Triebwerksstart und Störungen (Engine Start & Malfunctions)

`triebwerksstart/` (Seitentitel «Engine Start & Malfunctions», auf Englisch) zeigt das Anlassen eines Strahltriebwerks und was dabei und im Flug schiefgehen kann, für das Fach 021 (Dejan, 22.12.2026). Vorbild ist das CFM LEAP-1A der A321neo. Das Modell ergänzt `leap-1a/` (Weg der Luft, normaler Start), `systeme-e195/` (Brandschutz als System) und `vulkanasche/` (Asche im Triebwerk). Reiter Lessons · Start · Oil · In flight.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/triebwerksstart](https://djsunji.github.io/3dshizzl/triebwerksstart/)

- Reiter Start: normaler Start, Heissstart, hängender Start, keine Zündung, N1 steht, kein Öldruck, Startventil bleibt offen, Schubrohrbrand, krummer Rotor. Automatisch (FADEC bricht ab) oder von Hand mit Master off, Dry crank, Starterluft und Feuerknopf. «Mystery start» mit unbekanntem Fehler
- Luftstarter im Schnitt mit Ventil, Turbine, Planetengetriebe, Klinkenkupplung und Sollbruchstelle, dazu der Weg der Kraft bis zum Hochdruckrotor
- Reiter Oil: Ölkreislauf auf eine Ebene ausgelegt, mit Pumpen, Überdruckventil, Filter mit Umgehung, Lager mit Labyrinthdichtungen, Magnetstopfen und Kühler. Acht Störungen
- Reiter In flight: Pumpen, Flammabriss mit Bereich zum Wiederanlassen, EGT über der Grenze, Vibration, festgefressenes Triebwerk und Triebwerksbrand mit zwei Löschflaschen. Flammen, Rauch und Nebel sind Volumen
- Triebwerksanzeige mit N1, EGT, N2, Treibstofffluss, Öl und Kurven bleibt immer sichtbar
- 24 Lektionen in vier Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `triebwerksstart/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-formen.js` und `28-bauteile.js` Formen und Strömungspfeile aus `turbolader/`; `30-triebwerk.js` Triebwerk mit Schnitt, Teilchen und Funken; `35-flammen.js` Flammen und Rauch; `40-oel.js` Ölkreislauf; `45-starter.js` Luftstarter; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Anzeige, Kurven, Bedienung). Das Triebwerk kommt aus `a321neo/leap1a-geo.js`.

```sh
node triebwerksstart/src/build.js
node triebwerksstart/src/pruefen.js
```

Für automatische Prüfungen gibt es `window.START3D`: `hold(true)` hält die Bildschleife an, `step(dt)` rechnet ein Bild, `openLesson(k)`, `act(code)` und `setTime(t)` bedienen das Modell.

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Aus dem EASA-Kennblatt E.110: Grenzen für EGT, Öltemperatur und Öldruck. Aus einer Wartungsübersicht zum LEAP-1A (keine amtliche Quelle): Schritte des Starts in % N2, Grenzen des Starters, Wartezeiten. Vorgehen bei Störungen nach dem FAA-Lehrtext zu Triebwerksstörungen und Airbus «Safety First». Lehrwerte sind alle Kurven über der Zeit, Leerlaufdrehzahlen, Schwingungswerte, Ölmenge, Öldruck im Betrieb und die Grenzen zum Wiederanlassen. Das Startventil schliesst hier bei 63 % N2, in `leap-1a/` bei 60 %. Der Ölkreislauf ist ausgelegt, der Luftstarter vergrössert, der krumme Rotor stark übertrieben. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
