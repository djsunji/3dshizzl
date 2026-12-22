# Fahrwerk, Räder und Bremsen (Landing Gear, Wheels & Brakes)

`fahrwerk/` (Seitentitel «Landing Gear, Wheels & Brakes», auf Englisch) zeigt das Haupt- und Bugfahrwerk des A321neo von innen für das Fach 021 (Dejan, 22.12.2026). Ein- und Ausfahren, Anzeigen und Autobrake stehen in `systeme-e195/`, Aquaplaning und Rutschwerte in `pistenzustand/`; beides wird hier nicht wiederholt. Reiter Lessons · Leg · Wheel · Brake · Nose.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/fahrwerk](https://djsunji.github.io/3dshizzl/fahrwerk/)

- Reiter Leg: Landung in Zeitlupe mit Öl und Stickstoff im aufgeschnittenen Federbein, richtig oder falsch gefüllt; Drehmomentschere; Seitenstrebe mit Knickverriegelung; Cessna 172, A321neo, 787-9 und 777-9 im Vergleich; Bugrad gegen Spornrad
- Reiter Wheel: Reifen im Schnitt mit abgeschälten Lagen (Radial und Diagonal), geteilte Felge, Schmelzsicherungen, Reifendruck mit Aufstandsfläche, Rutschmarken
- Reiter Brake: Bremspaket mit 4 Rotoren und 14 Kolben, Verschleissstift, Kohlenstoff und Stahl; Wärme nach Landung, Startabbruch und schleifender Bremse mit Schmelzsicherung und Gebläse; Anti-Skid mit Sensor, Rechner und Servoventil
- Reiter Nose: Lenkung mit Zahnstange, Schleppen mit Bypass Pin, Nachlauf, Flattern mit und ohne Dämpfer, Zentriernocken
- 29 Lektionen in sechs Gruppen, je mit Watch, Try it, «Exam tip» und Frage

Nachgeschlagen sind Reifengrösse, Last- und Geschwindigkeitsangaben, Zahl der Rotoren und Kolben, 70 MJ, Lenk- und Schleppwinkel, 9° Neigung und 50 mm Versatz am Bugrad, 177 °C der Schmelzsicherungen und die Druckgrenzen nach AC 20-97B. Der innere Aufbau des Federbeins ist ein vereinfachtes Lehrbuch-Federbein, nicht das genaue des A321. Drücke im Federbein, Dämpfung, Reibwerte, Bremswege, Temperaturverläufe und Radlasten sind Lehrwerte.

## Bauen

Die Quellen liegen in `fahrwerk/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `28-bauteile.js` Schnittflächen, Rohre, Strömung; `30-rad.js` Rad, Reifen, Bremse; `35-federbein.js` Hauptfahrwerk; `40-bugrad.js`; `45-szenen.js` Piste, Ventil, heisse Zonen, Flotte; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung). Die vier Flugzeuge kommen beim Bauen aus den Modellen des Repos: nach Änderungen dort neu bauen.

```sh
node fahrwerk/src/build.js
node fahrwerk/src/pruefen.js
```
