# Robinson R44 Raven II: Kolbenhubschrauber

`r44/` (Seitentitel «Helicopter Systems & Principles of Flight», auf Englisch) ist ein interaktives 3D-Modell des Robinson R44 Raven II für die Fächer 021 (Systeme) und 082 (Principles of Flight, Hubschrauber). Alle Systeme lassen sich ein- und ausblenden und bedienen, und der Hubschrauber schwebt, fliegt und landet mit stehendem Motor.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/r44](https://djsunji.github.io/3dshizzl/r44/)

- 21 Lektionen (Lessons). Hubschrauber: Überblick. Motor und Antrieb: Motor mit Gebläsekühlung, Keilriemen, Kupplung und Freilauf, Getriebe und Wellen, Gas, Regler und Low-RPM-Warnung. Rotor und Steuerung: Rotorkopf, Taumelscheibe, Hydraulik. Dazu Kraftstoff und Elektrik. Flug: Drehmoment und Heckrotor, Schweben und Bodeneffekt, Übergangsauftrieb und Leistungskurve, Auftriebsunterschied am vor- und rücklaufenden Blatt, Strömungsabriss am rücklaufenden Blatt, Autorotation, Motorausfall mit Landung, Höhen-Fahrt-Diagramm, Wirbelringstadium, Low g und Mast Bumping. Zum Schluss Anlassen und Abstellen
- 67 Bauteile (Parts) mit Erklärung: antippen, ausblenden, durchsichtig schalten, heranfahren, nur das eigene System zeigen. Zwölf Schnellansichten
- Run: Motor anlassen, Rotor einkuppeln, Regler, Schweben von 1 bis 100 ft, Reiseflug bis zur Höchstgeschwindigkeit und Motorausfall mit Autorotation bis zum Aufsetzen. Gas, Blatthebel, Steuerknüppel und Pedale bewegen Gestänge, Taumelscheibe, Blätter und Heckrotor
- Farbige Rotorscheibe mit Anströmung, Anstellwinkel oder den drei Bereichen der Autorotation; Luftstrom durch den Rotor und Kraftpfeile
- Instrumentenkonsole im Cockpit läuft mit; Türen, Lichter, Hydraulikschalter und Triebwerksverkleidung sind bedienbar
- Heliport mit Hangar, Wald und Alpen, Volumenwolken, hell oder dunkel nach Einstellung des Geräts, eigenes Layout fürs Handy

## Bauen

Die Quellen liegen in `r44/src/`: `page.html` (Seite, Layout und Stil) und `js/` mit dem Code in Teilen (Rechenkern, Grundlagen, Volumenwolken, Heliport, Zelle, Rotor, Antrieb, Systeme, Bauteiltexte, Lektionen, Motorlauf, Strömung, Bedienung, Start).

```sh
node r44/src/build.js
node r44/src/pruefen.js
```

`build.js` fügt alles zu `r44/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Mit `DEBUG=1` entsteht `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository. `pruefen.js` prüft den Rechenkern ohne Browser: Untersetzungen, Leistungsbedarf, Regler, Kupplung, Anlassen, Autorotation und Aufsetzen.

## Hinweis

Lehrmodell, kein offizielles Material von Robinson oder Lycoming und nicht für operative Zwecke. Hauptabmessungen, Untersetzungen, Drehzahlen und Grenzen folgen dem veröffentlichten Flughandbuch des R44 II. Die Aussenform ist an Fotos ausgemessen. Lage und Form der inneren Bauteile, Leitungen und Gestänge sind angenähert; Leistung, Strömung und Notfälle sind vereinfacht gerechnet. Es gilt immer das Flughandbuch des einzelnen Hubschraubers.
