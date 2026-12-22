# Flugzeugsysteme: Hydraulik, Fahrwerk, Elektrik, Treibstoff, Feuer

`systeme-e195/` (Seitentitel «Airliner Systems: Hydraulics, Gear, Electrics & Fuel», auf Englisch) zeigt die Systeme eines Verkehrsflugzeugs für das Fach 021 Airframe, Systems & Power Plant. Gebaut im A321neo aus `a321neo/` mit durchsichtiger Haut (Regler im Reiter Lessons); Flüssigkeit, Strom und Löschmittel laufen als Punkte durch die Leitungen des Modells. Bis zum 15.12.2026 stand hier die E195-E2; der Ordnername ist geblieben, damit die Adresse gleich bleibt (Dejan, 14.12.2026). Alle Zahlen sind Lehrwerte, keine Airbus-Daten.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/systeme-e195](https://djsunji.github.io/3dshizzl/systeme-e195/)

- Reiter Hydraulics: Green, Blue und Yellow mit 3000 psi; Green von der Pumpe an Triebwerk 1, Yellow von Triebwerk 2 und einer elektrischen Pumpe, Blue von einer elektrischen Pumpe und der RAT; die PTU überträgt Leistung zwischen Green und Yellow. Fälle Triebwerksstart, Ausfall Triebwerk 1 (PTU hält Green), Leck in Green (zuerst RSVR LO LVL, dann SYS LO PR) und beide Triebwerke aus (RAT, nur Blue). Hydraulikseite, Verbraucherliste und Druckverlauf
- Reiter Gear: Einfahren und Ausfahren mit Klappen, Uplocks und Downlocks (drei grün, rot, keine Lampe), Notausfahren mit der Kurbel (Gravity Extension) bei Ausfall von Green; Landung auf der Piste mit Autobrake LO/MED oder Handbremsung, Anti-Skid ein/aus, Piste trocken/nass/überflutet mit Schlupf, Aquaplaning, Bremstemperatur und geplatztem Reifen
- Reiter Electrics: IDG mit konstanter Frequenz (400 Hz) gegen Generator direkt am Triebwerk (Regler N2), AC BUS 1/2, AC ESS, DC BUS 1/2, DC BAT, DC ESS, TR 1/2, ESS TR, statischer Wechselrichter, Batterien, EXT PWR, APU GEN und Notgenerator (vom blauen System angetrieben); Fälle Bodenstrom, Triebwerksstart, IDG-Ausfall und ELEC EMER CONFIG
- Reiter Fuel: Flügeltanks und Mitteltank (Strahlpumpen füllen die Flügeltanks nach), Crossfeed, Ungleichgewicht und Treibstoffleck (Kontrolle «FOB + F.USED», kein Crossfeed bei Leck)
- Reiter Fire: Triebwerksfeuer mit zwei Feuermeldeschleifen, ENG FIRE-Drucktaste und Agent 1/2, APU-Feuer am Boden mit automatischer Löschung, Rauch im hinteren Frachtraum (Klasse C) mit zwei Flaschen
- 21 Lektionen in fünf Gruppen, je mit «Watch», «Try it», «Exam tip» und Frage

## Bauen

Die Quellen liegen in `systeme-e195/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechnungen: Hydraulikdruck und Füllstand, Fahrwerk, Landung mit Anti-Skid, Stromverteilung, Treibstoff, Feuer; auch mit node prüfbar; `10-basis.js`; `20-szene.js`; `30-flugzeug.js` Leitungen mit Punkten, Pumpen, PTU, Räder, Bremsen, Tanks, Feuer, Bodenstrom, Piste; `40-anzeigen.js` Systemseiten und Verläufe; `60-lektionen.js`; `70-start.js`). Das Flugzeug kommt aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`; `a321neo/src/kabine-anim.js` liefert dazu die Leitungen (`tubes`), das Fahrwerk in Bug und Haupt getrennt (`gearSep`), die Räder (`wheels`), die RAT (`rat`) und die APU-Klappe (`apuFlap`). Testhaken im Browser: `window.SYS`.

```sh
node systeme-e195/src/build.js
```
