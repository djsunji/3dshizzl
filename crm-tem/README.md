# Fehler, Zusammenarbeit und TEM im Cockpit

`crm-tem/` (Seitentitel «Human Error, CRM & Threat and Error Management», auf Englisch) zeigt Fehler und Zusammenarbeit im Cockpit für das Fach 040 Human Performance (040.03). Gebaut im Cockpit des A321neo aus `a321neo/` mit Kommandant und Copilot.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/crm-tem](https://djsunji.github.io/3dshizzl/crm-tem/)

- Reiter Swiss cheese: fünf Käsescheiben nach Reason (Organisation, Aufsicht, Voraussetzungen, Handlung, Abwehr), deren Löcher wandern; der Gefahrenstrahl kommt nur durch, wenn alle Löcher in einer Linie stehen. Löcher einzeln schliessen, Zeitleiste
- Reiter TEM: Anflug mit Gewitter und später Pistenwechsel (Threat), falsch eingestellte Höhe (Error), zu schnell bei 1000 ft (Undesired aircraft state), Durchstarten oder Weiterfliegen (Outcome); Bildschirme PFD, ND, FCU und Gespräch im Cockpit
- Reiter Crew: Autoritätsgefälle mit Regler, PACE (Probe, Alert, Challenge, Emergency), FOR-DEC
- Reiter Workload: umgekehrtes U (Yerkes–Dodson) für einfache und schwierige Aufgaben, Stufen der Automatisierung mit FMA
- 15 Lektionen in vier Gruppen, je mit Erklärung, «Exam tip» und Frage

## Bauen

Quellen in `crm-tem/src/` (`page.html`, `base.css`, `js/`: `10-basis.js`, `20-szene.js`, `30-flugzeug.js` Cockpit, Besatzung, Bildschirme; `40-kaese.js`; `50-szenen.js` TEM, Crew, Workload; `60-lektionen.js`; `70-start.js`). Das Flugzeug kommt aus `a321neo/src/a321-auszug.js` mit `{ kabine: true }`.

```sh
node crm-tem/src/build.js
```

Die Menschen im Cockpit sind durchsichtig, mit Gehirn, Herz, Lunge und Adern. Sie kommen aus `gemeinsam/glasmensch.js`; nach Änderungen dort neu bauen.

Lernmodell, nicht für den Flugbetrieb. Quellen: EASA-Lernziele 040.03, ICAO Doc 9683 und Doc 9803 (LOSA/TEM), Reason 1990.
