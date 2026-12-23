# Akkubrand an Bord (Lithium Battery Fire)

`lithium-battery/` (Seitentitel «Lithium Battery Fire», auf Englisch) zeigt den Stoff Brand von Lithium-Batterien in Kabine und Cockpit aus 070 Operational Procedures am A321neo. Reiter Lessons · Battery · Cabin · Cockpit · Rules · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/lithium-battery](https://djsunji.github.io/3dshizzl/lithium-battery/)

- Reiter Battery: Telefon, Powerbank, Tablet oder Laptop auf dem Prüftisch, auch von innen (Kupfer, Graphit, Separator, Metalloxid, Aluminium). Auslöser Defekt, Quetschung oder Überladung, Ladezustand wählbar. Löscher, Wasser, Eis oder Decke wirken auf Temperatur und Nachbarzellen
- Reiter Cabin: aufgeschnittene Kabine mit Brand am Sitz, im Gepäckfach oder mit eingeklemmtem Telefon. Drei Personen der Kabinenbesatzung löschen, melden und holen Wasser; danach 10 bis 15 Minuten warten, ins Wasser legen, in der Toilette sichern und bewachen
- Reiter Cockpit: ein Tablet brennt in der Halterung. Sauerstoff zuerst, einer fliegt, einer löscht, dann Wasser, Rauch abführen und landen. Die Piloten sind durchsichtig, die Lunge ohne Maske wird dunkel
- «Your turn» in Cabin und Cockpit: die Befehle in der richtigen Reihenfolge geben, zwei davon sind gefährlich
- Reiter Rules: Wattstunden, Kabine oder Frachtraum, Regeln für Powerbanks
- Reiter Practice: 23 Fragen
- 25 Lektionen in fünf Gruppen, je mit Erklärung, «Exam tip» und Frage

Rauch und Flammen sind echte Volumen, keine Kugeln.

## Bauen

Die Quellen liegen in `lithium-battery/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Zellen, Wärme, Löschen, Rauch und Regeln, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild und Volumen; `30-flugzeug.js` Kabine, Cockpit und Menschen; `35-geraete.js` Geräte und Ausrüstung; `40-tisch.js` Prüftisch, Zelle und Regeln; `45-ablauf.js` Abläufe; `60-lektionen.js`; `65-uebung.js` Fragen und Trainer; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node lithium-battery/src/build.js
node lithium-battery/src/pruefen.js
```

`build.js` holt den A321neo mit Kabine aus `a321neo/src/a321-auszug.js`, die durchsichtigen Menschen aus `gemeinsam/glasmensch.js` und das Rauschen für den Rauch aus `gemeinsam/volumenwolken.js`. `window.LBF` dient automatischen Prüfungen.

## Quellen

- Vorgehen in Kabine und Cockpit: [Airbus Safety First](https://safetyfirst.airbus.com/lithium-battery-fire-in-the-cabin-or-in-the-cockpit/amp), Entwurf [FAA AC 120-80B](https://www.faa.gov/sites/faa.gov/files/2022-09/AC_120-80B_Coord_Copy.pdf) (10 bis 15 Minuten nicht bewegen, kein Eis, keine Prüfnorm für Schutzbeutel)
- Versuche der FAA: [Tablet im Cockpit](https://www.fire.tc.faa.gov/2013Conference/files/Battery_Fires_I/SummerEFB/SummerEFBAbs.pdf), [TC-TN15-17](https://www.fire.tc.faa.gov/pdf/TC-TN15-17.pdf)
- Regeln: [EASA SIB 2025-03](https://ad.easa.europa.eu/blob/EASA_SIB_2025_03.pdf/SIB_2025-03_1), [ICAO zu Powerbanks](https://www.icao.int/zh-hans/news/new-power-bank-restrictions-will-safeguard-international-aviation) (ab 27. März 2026)
- Ereignisse: [ATSB AO-2025-043](https://www.atsb.gov.au/sites/default/files/2026-01/AO-2025-043%20Final.pdf) (Sydney nach Hobart), [Air Busan 391](https://en.wikipedia.org/wiki/Air_Busan_Flight_391) (nur vorläufige Ergebnisse gefunden), [Zahlen der FAA für 2025](https://www.lion.com/lion-news/february-2026/faa-93-lithium-battery-air-incidents-in-2025)

## Hinweis

Lernmodell, nicht für den Flugbetrieb. Temperaturschwellen, Wärmeübergang, Rauchmenge und die Dauer der einzelnen Schritte sind vereinfachte Lehrwerte. Im Flug gelten immer das Handbuch und die Checkliste des Betreibers. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
