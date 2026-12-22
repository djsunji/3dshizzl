# Innere Uhr: Müdigkeit, Schlaf und Jetlag (Body Clock)

`muedigkeit/` (Seitentitel «Body Clock: Fatigue, Sleep & Jet Lag», auf Englisch) zeigt den Stoff 040.02.03 (Schlaf, Müdigkeit, Alkohol, Medikamente, Handlungsunfähigkeit) aus 040 Human Performance (Dejan, 20.12.2026). Reiter Lessons · Jet lag · Sleep · Duty · Fit to fly · Info.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/muedigkeit](https://djsunji.github.io/3dshizzl/muedigkeit/)

- Reiter Jet lag: Dejans 787-9 in ATPLReady-Bemalung fliegt über den Globus (Zürich–New York, New York–Zürich, Zürich–Singapur, Zürich–Johannesburg). Tag und Nacht auf der Erde, Zeitzonen als Streifen, die überflogenen Zonen hervorgehoben. Uhren an Abflug, Ziel und Flugzeug zeigen Ortszeit und Körperzeit; nach der Landung Tage regeln: 1,5 h pro Tag nach Westen, 1 h nach Osten
- Reiter Sleep: 24-Stunden-Zifferblatt mit Körpertemperatur als Wand (Tief 04–06, Hoch 17–21), WOCL 02:00–05:59, Schlafphasen als Säulen (90-Minuten-Zyklen, Tiefschlaf früh, REM spät), Schlafguthaben (2 pro Stunde Schlaf, −1 pro Stunde wach, höchstens 16), Alkohol am Abend verändert den Schlaf
- Reiter Duty: Tag-, Früh- und Nachtdienst mit und ohne Nickerchen, Wachheit aus Körperuhr und Schlafguthaben
- Reiter Fit to fly: Abend mit Getränken, Promillekurve (Abbau 0,15 ‰ pro Stunde), 8-Stunden-Regel und 0,2 ‰ bis zum Dienstbeginn; Medikamente (Antihistaminika, abschwellende Mittel, neue Medikamente: AME und 24 h) und Handlungsunfähigkeit (Zwei-Rufe-Regel)
- 19 Lektionen in fünf Gruppen (Body clock, Sleep, Jet lag, Fatigue on duty, Fit to fly), je mit Erklärung, «Exam tip» und Frage

## Bauen

Die Quellen liegen in `muedigkeit/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Geo, Körpertemperatur, Schlafphasen, Schlafguthaben, Flüge und Anpassung, Promille, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bild, Erde mit Tag/Nacht und Zeitzonen; `31-flugzeug.js` 787-9; `40-globus.js` Strecke, Uhren; `45-uhr.js` Zifferblatt; `60-lektionen.js`; `70-start.js` Zeit, Kameras, Grafiken, Bedienung).

```sh
node muedigkeit/src/build.js
```

`build.js` fügt alles zu `muedigkeit/index.html` zusammen und schneidet die Aussenhaut der 787-9 aus `b787-9/` aus (mit `gemeinsam/flugzeug-auszug.js`). Die Erdtexturen kommen beim Öffnen aus `navigationsglobus/` und `gnss/`. Mit `?debug` gibt es `window.__dbg` für automatische Prüfungen.

## Hinweis

Lernmodell, nicht für den Flugbetrieb und keine medizinische Beratung. Kurven der Körpertemperatur, Schlafphasen und Wachheit sind vereinfachte Lehrbuch-Verläufe; Zeiten im Winter (ohne Sommerzeit). Zahlen wie im Kurs 040 (Schlafguthaben, Anpassung pro Tag, Promilleabbau) und WOCL nach ORO.FTL.105 (VO (EU) Nr. 965/2012). Die Lektionen ersetzen den Unterricht einer Flugschule und den Rat eines Fliegerarztes nicht.
