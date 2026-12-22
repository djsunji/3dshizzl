# Sensoren und Triebwerksanzeigen (Sensors & Engine Instruments)

`sensoren/` (Seitentitel «Sensors & Engine Instruments», auf Englisch) zeigt für das Fach 022, wie Druck, Temperatur, Drehzahl, Schub, Drehmoment, Schwingung, Treibstoff und Radiohöhe gemessen werden (Dejan, 22.12.2026). Fahrtmesser, Höhenmesser und Kreisel stehen in `instrumente/`, die Rechner und Datenbusse in `bordrechner/`. Reiter Lessons · Pressure · Temp · Engine · Fuel · Height.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/sensoren](https://djsunji.github.io/3dshizzl/sensoren/)

- Jeder Fühler ist aufgeschnitten und bewegt seinen Zeiger wirklich. Alle Werte kommen aus demselben Rechenkern
- Reiter Pressure: Absolut-, Über- und Differenzdruck nebeneinander, Bourdonrohr mit Zahnsegment und Ritzel, Halbleitersensor mit Brückenschaltung
- Reiter Temp: Bimetall, Widerstandsfühler mit Atomen und Elektronen, Leitungsbruch und Kurzschluss, Thermoelement mit Vergleichsstelle, acht Sonden im Abgas, TAT-Sonde mit Heizung
- Reiter Engine: JT8D der Boeing 737-200 mit fünf Anzeigen und vereister Pt2-Sonde (Air Florida 90), Drehzahlmesser mit Welle oder drei Drähten, Zahnrad und Spule, Drehmoment der PW150A, Schwingungsaufnehmer
- Reiter Fuel: Schwimmer und Kapazitätssonden im Tank mit Querlage, Temperatur und Wasser, Volumen- und Massendurchfluss, verbrauchter Treibstoff und Leck
- Reiter Height: Radiohöhenmesser am A321neo, im Anflug über ein Tal zur Piste 27 oder waagrecht über Hügel, mit Frequenzdiagramm und Ansagen
- 30 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `sensoren/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `28-teile.js` Teile und Oszilloskop; `29-geraete.js` Zeigergeräte, Tafeln, Zahnräder; `30-druck.js`; `35-temperatur.js`; `40-triebwerk.js`; `45-treibstoff.js`; `50-radiohoehe.js`; `60-lektionen.js`; `70-start.js` Kameras, Grafiken, Bedienung). `jt8d-auszug.js` holt das Triebwerk aus `jt8d/`, der A321neo kommt aus `a321neo/`. Nach Änderungen an diesen beiden neu bauen.

```sh
node sensoren/src/build.js
node sensoren/src/pruefen.js
```

`build.js` fügt alles zu `sensoren/index.html` zusammen und nimmt den Rahmen aus `gemeinsam/`. Für automatische Prüfungen gibt es `window.SENS3D`.

## Hinweis

Lernmodell, nicht für Betrieb oder Wartung. Belegt sind die EPR-Werte von Air Florida 90 (2.04 angezeigt, rund 1.70 wirklich) und das Band des Radiohöhenmessers (4,200 bis 4,400 MHz). Lehrwerte sind die Kurven des JT8D, Schwingungswerte, Tankgrösse, Wirkung von Wasser, Heizfehler der TAT-Sonde und der Frequenzhub von 100 MHz in 5 ms. Verdrehung, Durchbiegung und Unwucht sind stark übertrieben, Drehungen stark verlangsamt.
