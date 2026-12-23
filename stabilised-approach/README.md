# Stabilisierter Anflug und Durchstarten (Stabilised Approach & Go-around)

`stabilised-approach/` (Seitentitel «Stabilised Approach & Go-around», auf Englisch) zeigt für das Fach 070 Operational Procedures, wann ein Anflug abgebrochen werden muss und was beim Durchstarten passiert (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 12). Den Seitenwind zeigt `seitenwind/`, die Platzrunde `circling/`, die Sinkflugplanung `sinkflug/`. Reiter Lessons · Approach · Go-around · Train · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/stabilised-approach](https://djsunji.github.io/3dshizzl/stabilised-approach/)

- Acht Prüfpunkte laufen immer mit: Gleitweg, Localizer, Fahrt, Sinkrate, Fahrwerk und Klappen, Schub, kleine Korrekturen, Checkliste. Die geflogene Bahn ist grün oder rot.
- Zwei Tore in der Luft: 1,000 ft bei IMC, 500 ft bei VMC. Sie werden grün oder rot, wenn der A321neo durchfliegt.
- Neun Situationen: nach Vorgabe, hoch und schnell, späte Klappen, zu langsam, Sturzflug am Ende, neben der Achse, Rückenwind, besetzte Piste, Nebel. Dazu ein eigener Anflug mit vier Reglern. Weiterfliegen zeigt Aufsetzpunkt und Rest der Piste.
- Durchstarten aus 5 bis 1,000 ft mit einem oder zwei Triebwerken, spätem Schub, zu kurzem Hebel, falscher Längsneigung, falschen Klappen, Fahrwerk unten oder gedrückter Nase. Ein blaues Vergleichsflugzeug macht es richtig.
- Fehlanflug: Fläche mit 2.5 %, SOC, die drei Abschnitte, zu früh abgedreht.
- Cockpit des A321neo mit lebendem PFD, FMA, Triebwerksanzeige und Schubhebeln.
- Train: «Decide» (zufälliger Anflug, durchstarten oder landen) und «Fly the go-around» (TOGA, Rotate, Flaps, Gear von Hand, mit Wertung).
- 22 Lektionen in vier Gruppen und Übungsfragen nach Thema. Wolken als Volumenwolken.

## Bauen

Die Quellen liegen in `stabilised-approach/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Flug, Prüfpunkte, Situationen und Fragen, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` bis `27-baeume.js` Gelände und Flugplatz aus `ils/`; `30-flugzeug.js` A321neo, Cockpit und Vergleichsflugzeug; `32-bild.js` Kanal, Tore, Bahnen, Fehlanflug, Kräfte; `35-wolken.js`; `40-anzeige.js` PFD und Kurven; `60-lektionen.js`; `65-uebung.js` Fragen und Training; `70-start.js`). `build.js` hängt die A321neo mit Kabine, `gemeinsam/volumenwolken.js` und den Rahmen an.

```sh
node stabilised-approach/src/build.js
node stabilised-approach/src/pruefen.js
```

baut `stabilised-approach/index.html` und prüft den Rechenkern (rund 137,000 Einzelprüfungen: alle Situationen an beiden Toren, Landungen, Durchstarten mit jeder Technik, zufällige Anflüge, Fragen, Lektionen). Im Browser steht `window.STAB` für Tests bereit.

## Hinweis

Lernmodell, nicht für den Betrieb. Es gilt immer das Operations Manual des Betreibers. Quellen: Kriterien und Tore nach Flight Safety Foundation, ALAR Briefing Notes 6.1 und 7.1; Zahlen zur Entscheidung aus der Go-around-Studie der Flight Safety Foundation (2017); Ablauf nach Airbus Safety First «Go-around handling»; Steiggradienten nach CS-25.119 und 25.121; Fehlanflug nach ICAO Doc 8168 (PANS-OPS). Erwähnt, aber nicht nachgestellt: Yogyakarta 2007 und San Francisco 2013.

Lehrwerte sind Masse 75 t, VREF 139 kt, Beiwerte, Schub, Hochlaufzeit, Höhenverluste und die Schubgrenze von 47 % N1. Flugplatz und Gelände sind erfunden. Von weitem ist das Flugzeug grösser gezeichnet.
