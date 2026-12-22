# Cessna 172, Kolbenmotor und Flugzeugsysteme

`cessna-172/` (Seitentitel «Piston Engine & Light Aircraft Systems», auf Englisch) ist ein interaktives 3D-Modell der Cessna 172 Skyhawk für die Fächer 021 und 022: das ganze Flugzeug mit allen Systemen zum Ein- und Ausblenden und Bedienen, und als Hauptsache ein Lycoming-Vierzylinder-Boxer, der läuft, sich in Zeitlupe oder von Hand drehen und aufschneiden lässt.

**Im Browser öffnen:** [djsunji.github.io/3dshizzl/cessna-172](https://djsunji.github.io/3dshizzl/cessna-172/)

- 21 Lektionen (Lessons) in drei Gruppen. Flugzeug: Überblick. Kolbenmotor: Aufbau, vier Takte, Kurbeltrieb und Verdichtungsverhältnis, Zündfolge, Ventiltrieb und Steuerzeiten, Zündung, Vergaser, Vergaservereisung, Einspritzung, Gemisch, Schmierung, Kühlung, Ansaug- und Abgasanlage, Propeller, Anlassen mit Magnetcheck und Abstellen. Systeme: Kraftstoff, Elektrik, Steuerung mit Klappen und Trimmung, Fahrwerk und Bremsen, Pitot-Statik mit Unterdruck und Überziehwarnung. Jede Lektion stellt das Modell ein, hat einen «Exam tip» und meist Knöpfe, die das Modell bedienen
- Beim Öffnen steht nur die Cessna da: Motor und Strom aus, keine Strömungspunkte, keine Beschriftungen. Erst die Lektionen und der Reiter Run lassen den Motor laufen und zeigen, was fliesst
- Die Cessna steht auf einem kleinen Flugplatz: Abstellplatz 2 mit gelber Einfahrtslinie, Haltebalken für das Bugrad, Nummer und Verankerungsringen, Bremsklötze an den Haupträdern, Rollgasse mit Rollhalt vor der Piste, Hangar, Clubhaus mit Turm, Tankstelle und Windsack, dahinter Wald, Hügel und die Alpen. Bei dunkler Seite Abenddämmerung. Ist die Aussenhaut durchsichtig, wird die Umgebung dunkler, damit Leitungen und Strömungen gut zu sehen sind
- Motor innen mit richtiger Kinematik: Kurbelwelle mit vier Hubzapfen, Pleuel, Kolben mit Ringen, Nockenwelle mit sechs Nocken (je zwei gegenüberliegende Zylinder teilen sich einen Einlassnocken), Stössel, Stossstangen, Kipphebel, Ventile mit Federn, Steuerräder 2 : 1, zwei Magnete mit Dauermagnet, Spule und Verteiler, acht Kerzen. Zündfolge 1-3-2-4, Funke 25° vor OT, Steuerzeiten als typische Lehrwerte
- Schnitt (View): «Cylinders» nimmt die obere Hälfte von Zylindern und Köpfen weg, «Whole engine» auch die des Gehäuses, mit gefüllten Schnittflächen. Das Gas im Zylinder zeigt mit seiner Farbe den Takt, die Anzeige im Bild nennt ihn für alle vier Zylinder. Dazu eine Explosionsansicht des Motors
- Run: Anlassen, Magnetcheck und Abstellen als geführte Abläufe mit Erklärung zu jedem Schritt (der Einspritzmotor wie im Flughandbuch der 172S: vorpumpen, mit Gemisch auf «idle cut-off» anlassen, beim Anspringen reich), oder alles von Hand: Zündschloss, Gas, Gemisch, Tankwahlschalter, Vergaservorwärmung und Vereisung oder elektrische Kraftstoffpumpe. Anzeigen für Drehzahl, Durchfluss, EGT, CHT, Öltemperatur und Öldruck, Spannung, Batteriestrom und Unterdruck. Bewegung «Running», «Slow motion» oder «By hand» mit Kurbelwinkel, dazu Arbeitsdiagramm (p-V) und Steuerdiagramm für den gewählten Zylinder
- Gemischbildung umschaltbar: Einspritzung wie bei der 172S (IO-360-L2A: Regler, Verteiler, Düsen, Motorpumpe, elektrische Pumpe) oder Vergaser wie bei älteren 172 (O-320: durchsichtiger Schwimmervergaser mit Lufttrichter, Vorwärmung, Primer). Die Lektionen wählen die passende Bauart
- Zelle nach der 172S: Rumpf mit tiefer Motorhaube, Frontscheibe, Tür- und Seitenfenstern und Heckfenster, Flügel mit Streben, gepfeiltes Seitenleitwerk mit Rückenflosse, Höhenleitwerk, Fahrwerk mit Radverkleidungen. Das Flugzeug steht wie das Vorbild rund 4° mit der Nase hoch. Die Umrisse sind an einem Foto einer 172S im Flug abgeglichen, aus dem die Kamera zurückgerechnet wurde
- 115 Bauteile in 13 Gruppen (Parts), je mit Erklärung und Kenndaten: einzeln ein- und ausblenden, durchsichtig schalten, heranzoomen, nur das eigene System zeigen. Neun Schnellansichten
- Systeme mit Strömungspunkten, die nur laufen, wenn wirklich etwas fliesst: Kraftstoff aus dem gewählten Tank (der Füllstand sinkt), Öl (über den Kühler erst, wenn es warm ist), Ansaug- und Kühlluft, Abgas im Takt der Auslassventile, Strom vom Generator und zu den Verbrauchern, Unterdruck, Heizluft, Bremsflüssigkeit
- Bedienbar: Quer-, Höhen- und Seitenruder mit Steuerhorn und Pedalen, Trimmklappe, elektrische Klappen (ohne Strom bleiben sie stehen), Bugradlenkung, Bremsen, Türen, Lichter (Beacon und Blitzlichter blinken), Kabinenheizung. Das Instrumentenbrett im Cockpit zeigt die Werte des Motorlaufs
- Aussenhaut stufenlos durchsichtig, Motorhaube an, durchsichtig oder ab, sechs Kameraansichten bis ins Cockpit, Beschriftungen mit Linie zum Bauteil
- Oberfläche hell oder dunkel nach Einstellung des Geräts, Bedienung mit Maus oder Touch, eigenes Layout fürs Handy

Ziehen dreht, Mausrad oder zwei Finger zoomen, Rechtsklick oder zwei Finger verschieben. Ein Klick auf ein Bauteil zeigt Erklärung und Kenndaten im Reiter Parts, ein Doppelklick fährt heran. Die Leertaste hält die Animation an.

## Öffnen

Am einfachsten über GitHub Pages (Link oben). Lokal genügt es, `cessna-172/index.html` im Browser zu öffnen. Die Seite lädt three.js (r128) und die Schriften Inter und Barlow aus dem Netz, braucht also eine Internetverbindung, aber keinen eigenen Server.

## Bauen

Die Quellen liegen in `cessna-172/src/`: `page.html` (Seite, Layout und Stil) und `js/` mit dem Code in Teilen (Rechenkern, Grundlagen, Flugplatz, Zelle, Motor aussen, Motor innen, Systeme, Bauteiltexte, Lektionen, Motorlauf, Bedienung, Start).

```sh
node cessna-172/src/build.js
```

fügt alles zu `cessna-172/index.html` zusammen. Mit `DEBUG=1` entsteht stattdessen `debug.html` mit Zugängen für Tests; diese Datei gehört nicht ins Repository.

```sh
node cessna-172/src/pruefen.js
```

prüft den Rechenkern ohne Browser: Kurbeltrieb, Zündfolge, Steuerzeiten, Nockenwelle, Arbeitsdiagramm und den Motorlauf (Anlassen, Leerlauf, Standdrehzahl, Magnetcheck, Gemisch, Vergaservereisung, Elektrik, Kraftstoff, Klappen).

## Hinweis

Lehrmodell, kein offizielles Material von Textron Aviation oder Lycoming und nicht für operative Zwecke. Hauptabmessungen, Ruderausschläge und Systemdaten folgen den veröffentlichten Angaben zur Cessna 172S (Flughandbuch der 172S, Revision 5, und Kennblatt 3A12 der FAA); Die Aussenhaut folgt einem Foto mit zurückgerechneter Kamera, auf rund 2 cm genau; Leitungsführung und die Lage kleiner Bauteile sind angenähert, die Lackierung ist neutral und ohne Kennzeichen. Der Motor zeigt den Aufbau eines Lycoming-Vierzylinders mit den Massen des IO-360. Die Steuerzeiten sind typische Lehrwerte, der Rädertrieb ist vereinfacht (die Nockenwelle hängt direkt am Zahnrad der Kurbelwelle), je Ventil ist eine Feder gezeichnet und von den zwei Unterdruckpumpen der 172S eine. Der Motorlauf ist eine schematische Simulation für den Standlauf auf Meereshöhe mit plausiblen Werten, nicht mit Werten aus dem Flughandbuch; der Kraftstoffverbrauch läuft 15-fach beschleunigt, die Drehung ist stark verlangsamt dargestellt. Grenzwerte stehen immer im Flughandbuch des einzelnen Flugzeugs. Die Lektionen ersetzen den Unterricht einer Flugschule nicht.
