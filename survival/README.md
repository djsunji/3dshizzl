# Überleben nach der Notlandung: Wüste, Arktis, Meer und Dschungel (Survival After Landing)

`survival/` (Seitentitel «Survival After Landing», auf Englisch) zeigt für das Fach 070 Operational Procedures, was nach einer Notlandung zählt: Schutz, Ortung, Wasser, Nahrung (Dejan, Vorschlagsliste vom 23.12.2026, Nummer 14). Ein Pilatus PC-12 liegt mit acht Menschen in der Wüste, in der Arktis, im Meer oder im Dschungel. Reiter Lessons · Survive · Practice. Bodenzeichen, Suchmuster und Phasen der Suche stehen in `suche-rettung/`, Evakuierung und Wasserung in `notfall/`, das Aufsetzen im Gelände in `notlandung/`.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/survival](https://djsunji.github.io/3dshizzl/survival/)

- Vier Orte mit Tagesgang: Sonne, Dämmerung und Nacht folgen der Uhr, die Werte für Luft, Sand und Kabine laufen mit
- Wüste: doppeltes Schattendach, Wasserverlust je Verhalten, Tage bis zum Ende, Arbeit und Marsch bei Nacht, aufgeschnittene Sonnendestille
- Arktis: Wind Chill mit Zeit bis zur Erfrierung, Kabine gegen Schneehaus (aufgeschnitten), Unterlage, Schnee schmelzen, Kohlenmonoxid
- Meer: Kälteschock bis Unterkühlung, HELP und Huddle, erste Handgriffe in der Rettungsinsel, Wasserration, Treibanker von unten gesehen, Fackeln, Rauch und Spiegel
- Dschungel: Schlafplattform mit Netz, Wasser abkochen, Signale am Fluss, Varig 254
- Vorschriften: CAT.IDE.A.305 (Überlebensausrüstung, Polarausrüstung) und CAT.IDE.A.285 (Schwimmwesten, Rettungsinseln)
- «Survive»: Verhalten der Gruppe wählen, dann laufen die Tage bis zur Rettung oder bis die Kräfte zu Ende sind, mit Hinweisen zum Plan
- 31 Lektionen in sechs Gruppen; Übung «Decide» (13 Lagen im Bild), Regeln und Rechnen mit Zufallswerten

## Bauen

Die Quellen liegen in `survival/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Himmel und Licht nach Uhrzeit; `22-boden.js`; `23-meer.js`; `24-dschungel.js`; `28-menschen.js` acht Menschen mit Gelenken; `30-flugzeug.js`; `32-lager.js` Unterkünfte, Insel, Signale; `35-rauch.js` Rauch, Feuer, Wolken; `38-leute.js` wer wo was tut; `40-schilder.js`; `50-diagramme.js`; `60-lektionen.js`; `62-plan.js`; `65-uebung.js`; `70-start.js` Kameras und Bedienung).

```sh
node survival/src/build.js
node survival/src/pruefen.js
```

`build.js` fügt alles zu `survival/index.html` zusammen. `pc12-auszug.js` schneidet das Flugzeug aus `pc-12/src/js/`, der Baukasten für Balken und Kisten kommt aus `offshore-hoist/src/js/24-bau.js`, Rahmen und Volumenwolken aus `gemeinsam/`. Nach Änderungen dort neu bauen. Rauch und Wolken sind echte Volumen. Für automatische Prüfungen gibt es `window.SURVIVAL`: `window.SURVIVAL_STOP = true` vor dem Laden hält die Bildschleife an, `SURVIVAL.LES.open(k)` öffnet eine Lektion, `SURVIVAL.act('hour:14')` drückt einen Knopf, `SURVIVAL.runPlan()` startet den Plan.

## Quellen

- EASA Air Operations: CAT.IDE.A.285 und A.305, AMC1 CAT.IDE.A.285, AMC1 und GM2 CAT.IDE.A.305 (ED Decision 2012/018/R; Verordnung 965/2012 in der Fassung auf legislation.gov.uk)
- FAA CAMI, Basic Survival Skills for Aviation: Dreierregel, «ration your sweat», Spiegel, Feuer im Dreieck, Rauch, Bodentemperatur im Death Valley
- US Army FM 90-3: Wasserbedarf beim Marsch bei Tag und Nacht, Leistungsverlust ab 2 Quarts
- Environment Canada: Wind-Chill-Formel und Zeiten bis zur Erfrierung
- Transport Canada TP 13822: Stufen im kalten Wasser, Überlebenszeit 1, 2 und 6 h bei 5, 10 und 15 °C; HELP kühlt etwa ein Drittel langsamer (Hayward)
- Handbücher für Rettungsboote: kein Wasser in den ersten 24 h, danach ½ l, Seekrankheit, Brenndauer der Signale
- CDC: Wasser 1 min kochen, über 2,000 m 3 min · Berichte zu Varig 254 · Wikipedia zu Schneehöhle und Sonnendestille

## Hinweis

Lernmodell, kein Ersatz für ein Überlebenstraining oder einen Erste-Hilfe-Kurs; massgebend ist die jeweils gültige Vorschrift. Lehrwerte sind: Temperaturen und Tagesgang der vier Orte, Wasserverlust je Stunde, Wärmehaushalt des Körpers (Abkühlung, Zittern, Kleidung), Kabinen- und Sandtemperatur, Abdrift der Insel, Zeit bis zur Rettung und die «Stärke» der Gruppe. Nicht an der Quelle nachgeprüft: die Tabelle der Wüstentage nach Adolph (1947; die Rechnung ist auf rund 2 Tage bei 49 °C, 3 bei 43 °C und 5 bei 38 °C eingestellt), die Reihenfolge «protection, location, water, food», «25-mal schneller» für den Wärmeverlust im Wasser und die Hinweise zu Malaria. Zum Zeitpunkt des Marsches bei Varig 254 gehen die Berichte auseinander. Auf einem echten Handy und mit echter Grafikkarte nicht getestet.
