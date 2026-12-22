# EDTO, Critical Point und Point of No Return

`edto/` (Seitentitel «EDTO, Critical Point & Point of No Return», am Handy «Critical Point & Point of No Return») zeigt einen Flug Zürich–New York mit Dejans Boeing 777-9 auf dem Globus, für die Fächer 033 Flight Planning und 061 General Navigation (Dejan, 14.12.2026). Reiter Lessons · EDTO · CP · PNR · Fuel.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/edto](https://djsunji.github.io/3dshizzl/edto/)

- Reiter EDTO: Strecke auf dem Grosskreis über den Nordatlantik, Ausweichflughäfen (Paris, London, Shannon, Keflavík, Lajes, Gander, Halifax, Boston) mit Kreisen für 60 Minuten und für die genehmigte Zeit (120, 138, 180 min) mit einem Triebwerk bei Windstille. Die Fläche aller Kreise zusammen ist eingefärbt (grün 60 min, blau genehmigte Zeit) mit klarem Umriss; was ausserhalb liegt, wird entlang der Strecke rot. Flughäfen lassen sich in der Liste oder per Klick auf ihr Schild auf dem Globus schliessen; dann zeigt das Modell die Lücke, die nötige Zeit, Eintritts- und Austrittspunkt des EDTO-Abschnitts und die Grenze durch das Frachtraum-Feuerlöschsystem. Diagramm Entfernung zum nächsten Flughafen entlang der Strecke. Wind ist hier ausgeblendet, weil die Regel bei Windstille gilt
- Reiter CP: gleichzeitiger Punkt (ETP) zwischen zwei Ausweichflughäfen, mit Wind; ein zweites, durchsichtiges Flugzeug fliegt zurück, beide kommen gleichzeitig an. Fälle normal, Triebwerksausfall, Druckverlust, beides. Formel D·H/(O+H) mit Zahlen
- Reiter PNR: Punkt ohne Rückkehr aus Treibstoff an Bord und Reserve, mit Wind; Formel E·O·H/(O+H)
- Reiter Fuel: kritischer Treibstoff nach AMC 20-6 (Druckverlust auf 10 000 ft, Triebwerksausfall, beides) von jedem ETP, mit 5 %, Vereisung, APU, 15 min Warteschleife, Anflug; Vergleich mit dem normalen Plan und Zusatztreibstoff. Seitenansicht mit dem Notabstieg
- 17 Lektionen in vier Gruppen (EDTO, ETP, PNR, Critical fuel), je mit Watch · Try it · Exam tip · Question
- Flugzeug: Dejans Boeing 777-9 aus `b777-9/` in der Lackierung «Horizont» (feste Winglets, GE9X), beim Bauen mit `gemeinsam/flugzeug-auszug.js` ausgeschnitten (wie in `rvsm/`) und in `edto/src/js/31-b777.js` auf den Globus gesetzt (Fahrwerk eingefahren, Lichter); das ausgefallene Triebwerk dreht im Fahrtwind. Die frühere eigene 777-300ER (`edto/src/js/30-flugzeug.js`) baut EDTO nicht mehr ein, `wirbelschleppen/` übernimmt sie aber weiter beim Bauen. In den fernen Ansichten markiert ein Ring das Flugzeug, auf der Zeitleiste zeigen Marken Eintritt, Austritt, ETP, PNR und Umleitung

## Bauen

Die Quellen liegen in `edto/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Strecke, EDTO-Abdeckung, ETP, PNR, kritischer Treibstoff, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Erde, Wolken, Linien, Beschriftungen; `31-b777.js` die 777-9 aus `b777-9/` auf dem Globus; `40-karte.js` Flughäfen, Kreise, Strecke, Wind; `50-flug.js` Zeitleiste und Flug; `60-lektionen.js`; `70-start.js` Kameras, Anzeigen, Diagramme, Bedienung).

```sh
node edto/src/build.js
node edto/src/test.js
```

Wie die neueren Modelle lädt die Seite three.js r147. Sie braucht einen Webserver, weil sie die Erdbilder aus den Nachbarordnern lädt (`../navigationsglobus/earth.webp`, `../gnss/earth-water.webp`).

## Hinweis

Lernmodell, nicht für die Flugplanung. Geschwindigkeiten und Verbrauch sind gerundete Lehrwerte für die 777-9 (Reiseflug 7,5 t/h), nicht aus dem Flughandbuch oder einer Genehmigung. Regeln nach CAT.OP.MPA.140, SPA.ETOPS.110 bis .115 und AMC 20-6 (EASA). Höhen 12-fach gestreckt.
