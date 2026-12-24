# Tragfähigkeit der Piste: ACR und PCR (Runway Strength: ACR & PCR)

`runway-strength/` (Seitentitel «Runway Strength: ACR & PCR», auf Englisch) zeigt für das Fach 010, welches Flugzeug eine Piste trägt (Dejan, 23.12.2026). Hindernisflächen und Sicherheitszonen stehen in `flugplatz/`, Reifen und Bremsen in `fahrwerk/`; beides wird hier nicht wiederholt. Reiter Lessons · Ground · ACR · PCR · Life.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/runway-strength](https://djsunji.github.io/3dshizzl/runway-strength/)

- Reiter Ground: aufgeschnittene Piste unter dem Fahrwerk mit dem Druck im Boden; Asphalt auf Schotter gegen Betonplatte, Dicke, vier Böden A bis D, Schnitt längs und quer, Einzelrad als Ersatz für das ganze Fahrwerk
- Reiter ACR: die Werte von 737-200, A321neo, 787-9, A350-900, 777-9, 747-8 und A380 als Säulen, nach Belag, Boden und Masse; alle acht Werte eines Flugzeugs
- Reiter PCR: den Code zusammenstellen und ein Flugzeug dagegen prüfen, mit Reifendruck und höchster passender Masse; Cessna 172 mit der einfachen Regel bis 5 700 kg
- Reiter Life: Risse und Spurrinnen über 25 Jahre, Überlast und nasser Boden; Rollweg über Flächen mit eigenem PCR
- 21 Lektionen in fünf Gruppen, je mit Watch, Try it, «Exam tip» und Frage

Nachgeschlagen sind die ACR bei hoher und tiefer Masse, Reifendrücke und Radabstände (Flugplatzhandbücher von Boeing und Airbus), die Definition des ACR, die Klassen A bis D und W bis Z, die Bedeutung von T und U, die Überlastregel mit 10 % und 5 % und der Stichtag der ICAO vom 28. November 2024. Zwischen den beiden Massen wird interpoliert; das Rechenbeispiel von Boeing für die 777-9 mit 283.5 t kommt so heraus.

Lehrwerte sind der Druck im Boden (Ersatzdicke nach Odemark, Verteilung nach Boussinesq), die Schichtdicken, die Lebensdauer (36 500 Überrollungen in 20 Jahren, Schaden mit der achten Potenz von ACR/PCR), der Einfluss von nassem Boden und die PCR des gezeigten Flugplatzes. Für den Betrieb gelten immer das Flugzeughandbuch und das AIP.

## Bauen

Die Quellen liegen in `runway-strength/src/`: `page.html`, `base.css` und `js/` (`05-rechnen.js` Rechenkern, auch mit `node` prüfbar; `10-basis.js` Zustand; `20-szene.js` Bühne; `25-boden.js` Boden, Schnittgrube, Druck, Spurrinnen, Umgebung; `30-flugzeuge.js`; `35-teile.js` Einzelrad, Säulen, Tafel, Rollwege; `60-lektionen.js`; `70-start.js` Kameras, Beschriftungen, Kurven, Bedienung). Die acht Flugzeuge kommen beim Bauen aus den Modellen des Repos: nach Änderungen dort neu bauen.

```sh
node runway-strength/src/build.js
node runway-strength/src/pruefen.js
```
