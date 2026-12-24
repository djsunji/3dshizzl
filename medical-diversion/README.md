# Medizinischer Notfall und Ausweichlandung (Medical Emergency & Diversion)

`medical-diversion/` (Seitentitel «Medical Emergency & Diversion», auf Englisch) zeigt den medizinischen Notfall eines Fluggasts aus 070 Operational Procedures: vom Zusammenbruch in Reihe 1 der A321neo bis zur Spitaltür. Reiter Lessons · Patient · Cabin · Cockpit · Divert · Practice.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/medical-diversion](https://djsunji.github.io/3dshizzl/medical-diversion/)

- Reiter Patient: ein durchsichtiger Mensch auf der Liege mit Ohnmacht, Herzinfarkt, Schlaganfall, Herzstillstand oder Infektion. Die betroffene Stelle in Herz, Hirn oder Lunge wächst, das EKG läuft mit, die richtige Hilfe wirkt sichtbar
- Reiter Cabin: aufgeschnittene Kabine. Drei Personen der Kabinenbesatzung legen den Fluggast auf den Boden, drücken, holen AED, Koffer und Sauerstoff und rufen die Piloten. Eine Ärztin kommt aus der Kabine, am Boden übernehmen Rettungskräfte. «Your turn»: elf Aufgaben in sinnvoller Reihenfolge, zwei Knöpfe sind gefährlich
- Reiter Cockpit: einer fliegt, einer spricht mit Kabine, Bodenarzt und Betreiber. Den Funkspruch PAN PAN selbst in die richtige Reihenfolge bringen
- Reiter Divert: Flug Zürich–Lissabon über echtem Relief mit dreizehn Plätzen. Säulen zeigen die Minuten bis zum richtigen Spital (Flug, Übergabe, Strasse, zweite Fahrt). Minute, Krankheitsbild, Nebel, Gewitter und Nacht wählbar, «New case» stellt eine Aufgabe
- Reiter Practice: 24 Fragen
- Piloten sind reine Hüllen ohne Innenleben. Nur der Patient zeigt Herz, Hirn, Lunge und Adern, und nur dort, wo das der Lernstoff ist: im Reiter Patient und im Blick «Chest». In den übrigen Ansichten ist auch er eine Hülle
- 25 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

Nebel, Gewitter und Wolken sind echte Volumen, keine Kugeln. Verwandte Modelle: [Pilot Incapacitation](../incapacitation/) (ein Pilot fällt aus) und [Health & Toxic Hazards](../gesundheit/).

## Bauen

Die Quellen liegen in `medical-diversion/src/`: `page.html`, `base.css`, `patient.js` (Patient mit Innenleben) und `js/` (`05-rechnen.js` Ablauf, Überleben, EKG, Flug, Plätze und Fragen, auch mit `node` prüfbar; `10-basis.js`; `20-szene.js` Bild und Wolkenschicht; `30-flugzeug.js` Kabine, Cockpit und Menschen; `35-geraete.js` AED, Koffer, Treppe, Rettungswagen, Liege; `45-ablauf.js` Haltung und Abläufe; `50-karte.js` Karte; `60-lektionen.js`; `65-uebung.js` Fragen und Übungen; `70-start.js` Kameras, Anzeigen, Bedienung).

```sh
node medical-diversion/src/build.js
node medical-diversion/src/pruefen.js
```

`build.js` holt den A321neo mit Kabine aus `a321neo/src/a321-auszug.js`, die Piloten aus `gemeinsam/glasmensch.js`, die Volumenwolken aus `gemeinsam/volumenwolken.js` und Kartenbild und Höhen aus `flugplan/src/`. `window.MEDIV` dient automatischen Prüfungen.

## Quellen

- Häufigkeit und Ausweichlandungen: [NEJM 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3740959/) (11'920 Ereignisse), JAMA Network Open 2025 (77'790 Ereignisse, 84 Fluggesellschaften; gelesen in der [Zusammenfassung von Duke Health](https://corporate.dukehealth.org/))
- Wiederbelebung: European Resuscitation Council 2025 (100 bis 120 je Minute, 5 bis 6 cm, 30:2, Hinweise für den Flug, keine medizinische Pflicht zur Landung nach erfolglosem Ende)
- Ausrüstung: Verordnung (EU) 965/2012, CAT.IDE.A.220, 225 und 230; EASA SIB 2018-03 zum AED
- Funk: SERA.14095 (Not und Dringlichkeit, PAN PAN MEDICAL nur für geschützte Sanitätstransporte); ICAO PANS-ATM 16.6 (Meldung einer übertragbaren Krankheit)
- Vorgehen der Besatzung: [SKYbrary](https://skybrary.aero/), NASA ASRS Callback 510

## Hinweis

Lernmodell, kein Erste-Hilfe-Kurs und nicht für den Flugbetrieb. Angenommene Lehrwerte sind Fahrzeiten und Eignung der Spitäler, Wetter, Gewicht, Verbrauch, Sinkflug und die Dauer der Schritte. Die Überlebenskurve nimmt die Formel von Larsen u. a. (1993): 67 % minus 2,3 je Minute bis zur Herzdruckmassage, minus 1,1 je Minute bis zum Schock, minus 2,1 je Minute bis zur weiteren Behandlung. Die Originalarbeit war nicht abrufbar, die Zahlen sind nicht am Original geprüft. Die Kabinenszene läuft viermal so schnell wie die Uhr. Im Flug gelten immer das Handbuch und die Checkliste des Betreibers. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
