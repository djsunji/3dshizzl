/* ====================== SYSTEMFÜHRER NACH ATA-KAPITELN ======================
   Je System: gezeigte Bauteile (comps, deckend), Umfeld (ctx, deckend), Kamera (view), Kurztext, Ablauf, Cockpit, Prüfungswissen
   für die EASA-ATPL-Theorie (021, 022, 040, 050, 062, 081) und Vorführ-Schaltflächen (act). Werte gelten für die A320-Familie, gerundet. */
const SYSDOC = [
  { id: 'klima', ata: '21', name: 'Klimaanlage und Kabinendruck', col: 0x57e3c4, comps: ['klima', 'zapfluft'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.5, -0.28, 0.82], t: [16.8, -1.4, 0], span: 21 }, act: ['apu', 'eng'],
    kurz: 'Zwei Klimaaggregate (Packs) machen aus heisser Zapfluft kühle, trockene Kabinenluft. Der Kabinendruck entsteht, weil laufend Luft hineinströmt und das Auslassventil im Heck nur gedrosselt wieder hinauslässt. So bleibt die Kabinenhöhe auch auf FL 390 bei höchstens rund 8 000 ft.',
    ablauf: [
      'Zapfluft von Triebwerken oder APU strömt über die Durchflussventile in die Packs in der Rumpf-Flügel-Verkleidung.',
      'Im Pack kühlt ein Wärmetauscher die Luft mit Stauluft, ein Verdichter erhöht Druck und Temperatur, ein zweiter Wärmetauscher kühlt erneut, in der Kühlturbine dehnt sich die Luft aus und wird sehr kalt (Luftkreislauf-Kühlung). Ein Wasserabscheider trocknet sie.',
      'In der Mischkammer unter dem Kabinenboden kommt gefilterte Umluft aus der Kabine dazu.',
      'Heisse Zapfluft wird über Trimmventile zugemischt: Cockpit, vordere und hintere Kabine erhalten je ihre eigene Temperatur.',
      'Zwei automatische Druckregler steuern das Auslassventil, im Wechsel von Flug zu Flug. Im Steigflug steigt die Kabinenhöhe langsam mit, im Sinkflug führt der Regler sie auf die Platzhöhe des Zielflughafens.'
    ],
    cockpit: 'Overhead-Panel AIR COND mit PACK 1 und 2, Temperaturwahl je Zone, APU BLEED und X BLEED; Panel CABIN PRESS mit MODE SEL, MAN V/S CTL und DITCHING (schliesst alle Öffnungen unter der Wasserlinie). ECAM-Seiten BLEED, COND und CAB PRESS.',
    pruef: [
      'Höchste Druckdifferenz normal ca. 8,1 psi. Zwei Sicherheitsventile im hinteren Druckschott öffnen bei ca. 8,6 psi Überdruck und bei ca. −1 psi, wenn aussen mehr Druck herrscht als innen.',
      'Kabinenhöhe höchstens 8 000 ft; Warnung CAB PR EXCESS CAB ALT ab ca. 9 550 ft; Passagiermasken fallen bei ca. 14 000 ft.',
      'Zeit nutzbaren Bewusstseins (TUC) in Ruhe: FL 250 ca. 3–5 min, FL 300 ca. 1–2 min, FL 350 ca. 30–60 s, FL 400 ca. 15–20 s; bei schneller Dekompression etwa die Hälfte.',
      'Schnelle Dekompression: Knall, Nebel durch Kondensation, Kälte, umherfliegender Staub, Ohrenschmerz. Sauerstoffmasken auf, dann Notabstieg.',
      'Stauluftklappe (RAM AIR): Notbelüftung bei Ausfall beider Packs, öffnet nur unter 1 psi Druckdifferenz.'
    ] },
  { id: 'autoflug', ata: '22', name: 'Autopilot und Flugführung', col: 0x3fd6ff, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_cruise', 'ph_ldg', 'ph_park'],
    kurz: 'Zwei Flight Management and Guidance Computer (FMGC) führen das Flugzeug. Der FM-Teil kennt Route, Leistungsdaten und Kraftstoff und rechnet das ganze Flugprofil; der FG-Teil steuert Autopilot (AP), Flugdirektor (FD) und Autoschub (A/THR). Die Piloten wählen am FCU, ob ein Wert vorgegeben (selected) oder vom FMGC geflogen wird (managed).',
    ablauf: [
      'Vor dem Flug gibt die Crew am MCDU Route, Gewichte, Kraftstoff, Startdaten und Reiseflughöhe ein.',
      'Am FCU wird jeder Kanal (Geschwindigkeit, Kurs, Höhe, Steigen und Sinken) gezogen (selected, Pilotenwert) oder gedrückt (managed, FMGC-Profil).',
      'Die FMGCs rechnen Soll-Lage und Soll-Schub und geben sie an die Flugsteuerrechner und an die Triebwerksregler (FADEC). Der Autopilot bewegt die Sidesticks nicht.',
      'Der Autoschub regelt, ohne die Schubhebel zu bewegen: Sie stehen in der CL-Raste, der Schub bewegt sich zwischen Leerlauf und dieser Grenze.',
      'Die Flugmodusanzeige (FMA) oben im PFD zeigt in fünf Spalten, was aktiv (grün) und was vorgewählt (blau) ist. Im Modell: Reiseflug und Anflug wählen und im Pilotensitz aufs PFD schauen.'
    ],
    cockpit: 'FCU am Blendschutz mit AP1, AP2, A/THR, LOC und APPR; zwei MCDUs auf dem Podest; Schubhebel mit den Rasten TOGA, FLX/MCT, CL und IDLE; Abschalttaster am Sidestick und an den Schubhebeln.',
    pruef: [
      'Innere Regelschleife stabilisiert die Lage, äussere Schleife führt auf Kurs, Höhe oder Leitstrahl.',
      'Autoland mit zwei Autopiloten: fail-passive (CAT 3 SINGLE) bedeutet, ein Fehler schaltet ohne grosse Ablage ab und der Pilot übernimmt; fail-operational (CAT 3 DUAL) heisst, die Landung wird auch nach einem Fehler automatisch beendet.',
      'Alpha Floor: Bei sehr hohem Anstellwinkel setzt der Autoschub selbsttätig TOGA-Schub (A.FLOOR, danach TOGA LK).',
      'Flugdirektor: zeigt Steuerbefehle an, die der Pilot von Hand nachfliegt.',
      'Managed (gedrückt): Werte aus dem FMGC, Anzeige im FCU gestrichelt mit Punkt; selected (gezogen): Pilotenvorgabe.'
    ] },
  { id: 'funk', ata: '23', name: 'Funk und Kommunikation', col: 0xc5e86c, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.32, 0.72, 0.62], t: [18, 0.6, 0], span: 38 }, act: [],
    kurz: 'Drei VHF-Funkgeräte für Sprechfunk und Datenfunk, je nach Ausrüstung HF für Ozeanflüge und Satellitenfunk. Die Antennen sitzen als flache Messerantennen auf Rücken und Bauch. Im Cockpit stellt man Frequenzen an drei Radio Management Panels (RMP) ein und wählt am Audio Control Panel (ACP), was man hört und worauf man sendet.',
    ablauf: [
      'VHF 1 und 2 für Sprechfunk mit der Flugsicherung und der Firma, VHF 3 meist für Datenfunk (ACARS, CPDLC).',
      'Am RMP wird eine Frequenz vorgewählt (STBY) und mit dem Umschalter aktiv gesetzt.',
      'Durchsagen (PA) und Interphone laufen über das Kabinen-Datensystem (CIDS); Rufe zwischen Cockpit und Kabine kommen mit Leuchte und Gong.',
      'Der Notsender (ELT) hinten im Rumpf sendet nach einem Aufprall selbsttätig auf 406 MHz (Satellit) und 121,5 MHz (Peilung).'
    ],
    cockpit: 'Drei RMP und drei ACP auf dem Podest, Sendetaste am Sidestick, Handmikrofon, Headset; die Sauerstoffmaske hat ein eigenes Mikrofon.',
    pruef: [
      'VHF-Sprechfunk 118,000–136,975 MHz, in Europa im 8,33-kHz-Raster; Notfrequenz 121,5 MHz.',
      'VHF reicht nur auf Sicht: Reichweite in NM ≈ 1,23 · (√Höhe Sender + √Höhe Empfänger), Höhen in ft. Auf FL 350 rund 230 NM zu einer Bodenstation.',
      'HF (2–30 MHz) nutzt die Raumwelle, die an der Ionosphäre zurückgeworfen wird: tagsüber höhere, nachts tiefere Frequenzen.',
      'Transponder-Codes: 7700 Notfall, 7600 Funkausfall, 7500 widerrechtlicher Eingriff.',
      'SELCAL ruft die Besatzung mit einem Code aus vier Buchstaben, damit sie nicht dauernd mithören muss.'
    ] },
  { id: 'elektrik', ata: '24', name: 'Elektrische Energie', col: 0xb48cff, comps: ['elektrik'], ctx: ['triebwerk', 'pylone', 'apu'],
    view: { dir: [-0.45, 0.2, 0.87], t: [13, -0.9, 0], span: 31 }, act: ['ext', 'apu', 'eng', 'rat'],
    kurz: 'Ein Generator an jedem Triebwerk (IDG), einer an der APU und der Bodenstromanschluss liefern 115 V Wechselstrom mit 400 Hz. Transformator-Gleichrichter (TR) machen daraus 28 V Gleichstrom. Zwei Batterien, ein statischer Wechselrichter und ein von der blauen Hydraulik angetriebener Notgenerator sichern den Notbetrieb.',
    ablauf: [
      'Jeder Triebwerksgenerator speist seine eigene Seite (AC BUS 1 und 2); die Seiten sind getrennt (Split-Bus).',
      'Fällt ein Generator aus, schliessen Kuppelschütze und eine andere Quelle übernimmt. Vorrang: eigener Triebwerksgenerator, dann Bodenstrom, dann APU-Generator, dann der Generator der Gegenseite.',
      'TR 1, TR 2 und der Not-TR (ESS TR) versorgen die Gleichstromschienen; die Batterien hängen an der Batterieschiene.',
      'Fallen beide Wechselstromschienen im Flug aus, fährt die Stauluftturbine (RAT) aus. Sie treibt die blaue Hydraulik, und deren Hydraulikmotor dreht den Notgenerator für die wichtigsten Schienen (AC ESS, DC ESS).',
      'Bis der Notgenerator läuft und bei sehr kleiner Fahrt übernehmen die Batterien; der statische Wechselrichter liefert dann Wechselstrom für einen Teil der AC-ESS-Schiene.'
    ],
    cockpit: 'Overhead-Panel ELEC mit BAT 1 und 2, GEN 1 und 2, APU GEN, EXT PWR, BUS TIE, GALY & CAB und den IDG-Trennschaltern unter Schutzkappe. ECAM-Seite ELEC.',
    pruef: [
      'Wechselstrom 115/200 V, 400 Hz, dreiphasig: Bei 400 Hz sind Transformatoren und Motoren viel kleiner und leichter als bei 50 Hz.',
      'IDG = Generator mit eingebautem Konstantdrehzahlgetriebe (CSD): Die Frequenz bleibt fest, obwohl die Triebwerksdrehzahl schwankt.',
      'Ein IDG wird bei Übertemperatur oder Öldruckverlust vom Piloten abgekuppelt; wieder einkuppeln geht nur am Boden.',
      'Gleichstrom 28 V über TR-Einheiten; Batterien sichern Notversorgung und APU-Start.',
      'Lastabwurf: Bei knapper Leistung werden zuerst Bordküchen und Kabinenverbraucher abgeschaltet.'
    ] },
  { id: 'kabine', ata: '25', name: 'Kabine und Notausrüstung', col: 0xe8d3b0, comps: ['kabine', 'sauerstoff'], ctx: ['tueren'], cut: 'oben', view: 'top', act: [],
    kurz: 'Typisch 180 bis 220 Sitze in zwei Klassen, höchstens 244. Bordküchen vorn und hinten, Waschräume, Gepäckfächer und über jeder Sitzreihe eine Serviceeinheit mit Leselicht, Luftdüse, Anzeigen und Sauerstoffmasken. Dazu kommt die vorgeschriebene Notausrüstung.',
    ablauf: [
      'Das Flugbegleiter-Panel (FAP) bei Tür 1 steuert Licht, Temperatur, Wasseranzeige und Durchsagen über das Kabinen-Datensystem (CIDS).',
      'Notausrüstung: Schwimmwesten unter den Sitzen, Handfeuerlöscher, Erste-Hilfe-Ausrüstung, Megafone, Taschenlampen, Rauchschutzhauben (PBE), tragbarer Sauerstoff, Notsender.',
      'Bodennahe Fluchtwegmarkierung leuchtet ohne Strom nach und führt auch im Rauch zu den Ausgängen.',
      'Die Notbeleuchtung hat eigene Batterien und schaltet sich bei Stromausfall ein.'
    ],
    cockpit: 'Overhead-Panel SIGNS (Anschnall- und Rauchverbot), EMER EXIT LT, CALLS, EVAC (Evakuierungssignal) und Kabinenruf.',
    pruef: [
      'Mindestens ein Flugbegleiter je 50 Passagiersitze (EASA ORO.CC.100).',
      'Evakuierung aller Insassen in höchstens 90 s mit der Hälfte der Ausgänge (CS 25.803).',
      'Rauchschutzhaube (PBE) liefert ca. 15 min Sauerstoff für die Brandbekämpfung.',
      'Handfeuerlöscher: Halon für Brände in der Kabine, Wasser nur für feste Stoffe (Klasse A).'
    ] },
  { id: 'feuer', ata: '26', name: 'Brandschutz', col: 0xff4f4f, comps: ['brandschutz'], ctx: ['triebwerk', 'pylone', 'apu', 'fracht'],
    view: { dir: [-0.6, 0.38, 0.7], t: [22, -0.2, 0.5], span: 34 }, flow: ['fire'], act: [],
    kurz: 'Brände werden an den Triebwerken, an der APU, in den Frachträumen, den Waschräumen und im Avionikraum erkannt. Triebwerke und APU haben fest eingebaute Löschanlagen mit Flaschen, der Frachtraum eine eigene Flasche; in Kabine und Cockpit stehen Handfeuerlöscher.',
    ablauf: [
      'Jedes Triebwerk und die APU haben zwei Meldeschleifen (A und B). Feuer wird gemeldet, wenn beide ansprechen; ist eine defekt, genügt die andere.',
      'Bei Feuer: roter Feuertaster, MASTER WARN und Dauerton (CRC).',
      'Der Feuertaster (ENG FIRE) stellt den Ton ab, schliesst Kraftstoff-Niederdruckventil, Hydraulik-Brandhahn, Zapfluft- und Pack-Ventil, trennt den Generator, schaltet den FADEC stromlos und macht die Löschpatronen scharf.',
      'AGENT 1 entlädt die erste Flasche (im Flug nach 10 s Wartezeit), AGENT 2 nach weiteren 30 s, wenn das Feuer weiter brennt.',
      'Am Boden löscht die APU-Anlage selbsttätig; der Frachtraum-Löscher wird nach einer Rauchwarnung vom Cockpit ausgelöst.'
    ],
    cockpit: 'Overhead-Panel FIRE mit ENG 1 FIRE, APU FIRE und ENG 2 FIRE, AGENT-Tastern und TEST; Panel CARGO SMOKE; ECAM-Warnungen mit Checkliste.',
    pruef: [
      'Brandklassen: A feste Stoffe, B Flüssigkeiten, C Gase, D Metalle; Elektrobrände zuerst stromlos machen.',
      'Halon unterbricht die chemische Kettenreaktion; Wasser kühlt und eignet sich nur für Klasse A.',
      'Feuermelder: Widerstands- oder Kapazitätsschleifen (Temperatur) oder gasgefüllte pneumatische Schleifen; Rauchmelder optisch oder ionisierend.',
      'Rauch im Cockpit: Sauerstoffmasken auf 100 % oder Überdruck (EMERGENCY), Rauchbrille, Funkverbindung herstellen.'
    ] },
  { id: 'steuerung', ata: '27', name: 'Flugsteuerung (Fly-by-Wire)', col: 0x4d7dff, comps: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hoehenleitwerk', 'rechner'], ctx: [],
    view: { dir: [-0.3, 0.75, 0.6], t: [24, -0.5, 0], span: 40 }, act: ['ctl', 'flaps'],
    kurz: 'Sidesticks und Pedale geben elektrische Befehle an sieben Rechner: zwei ELAC (Höhen- und Querruder), drei SEC (Spoiler, Ersatz für das Höhenruder) und zwei FAC (Seitenruder, Gierdämpfer). Hydraulische Stellzylinder aus drei unabhängigen Systemen bewegen die Ruder. Im Normal Law schützen die Rechner den ganzen Flugbereich.',
    ablauf: [
      'Der Sidestick befiehlt im Normal Law keinen Ruderausschlag, sondern einen Wunsch: Nicken = Lastvielfaches (losgelassen 1 g, das Flugzeug hält die Bahn), Rollen = Rollrate.',
      'Die Rechner vergleichen Soll und Ist (Trägheitsdaten der ADIRUs) und bewegen die Stellzylinder; die Trimmflosse trimmt dabei selbsttätig.',
      'Rollen mit Querrudern und Spoilern 2 bis 5; Spoiler 2 bis 4 wirken auch als Luftbremse, alle fünf als Bodenspoiler nach der Landung.',
      'Seitenruder über die Pedale, dazu Gierdämpfung und Kurvenkoordination durch die FACs.',
      'Vorflügel und Klappen fahren über Drehwellen von je einer Antriebseinheit; zwei SFCC überwachen Lage und Gleichlauf, Flügelspitzenbremsen stoppen bei Asymmetrie.'
    ],
    cockpit: 'Zwei Sidesticks mit Prioritätstaster, Pedale, Trimmrad (mechanisch zur Trimmflosse), Speedbrake- und Klappenhebel, Overhead-Panel FLT CTL mit ELAC-, SEC- und FAC-Tastern. ECAM-Seite F/CTL.',
    pruef: [
      'Normal Law: Lastvielfaches +2,5/−1 g (mit Klappen +2/0 g), Längslage +30°/−15°, Querneigung höchstens 67° (losgelassen zurück auf 33°), Anstellwinkelschutz und Überfahrtschutz.',
      'Alternate Law: Schutzfunktionen fallen teilweise weg, Überziehwarnung aktiv. Direct Law: Sidestick wirkt direkt auf die Ruder, keine Autotrimmung (USE MAN PITCH TRIM).',
      'Mechanischer Notbetrieb: Seitenruder über die Pedale, Trimmflosse über das Trimmrad.',
      'Querruder hängen mit ausgefahrenen Klappen 5° nach unten (Aileron Droop) und erhöhen so den Auftrieb.',
      'A321: CONF 1 = 18/0, 1+F = 18/10, 2 = 22/14, 3 = 22/21, FULL = 27/25 (Vorflügel/Klappen in Grad).'
    ] },
  { id: 'kraftstoff', ata: '28', name: 'Kraftstoffanlage', col: 0xff9c33, comps: ['kraftstoff'], ctx: ['triebwerk', 'pylone', 'apu'], view: 'top', act: ['eng', 'apu'],
    kurz: 'Je ein Tank in jedem Flügel und der Mitteltank im Mittelflügelkasten, aussen kleine Entlüftungstanks. Die Triebwerke werden nur aus den Flügeltanks versorgt; der Mitteltank füllt sie über Strahlpumpen nach. Gesamt rund 23 500 L, mit Zusatztanks (A321LR, XLR) deutlich mehr.',
    ablauf: [
      'Je zwei elektrische Pumpen pro Flügeltank drücken den Kraftstoff über das Niederdruckventil im Pylon zum Triebwerk.',
      'Der Mitteltank hat keine Förderpumpen: Strahlpumpen, angetrieben vom Pumpenstrom der Flügeltanks, füllen die Flügeltanks nach, sobald dort Platz ist. Die Flügel bleiben lange voll und entlasten so die Flügelwurzel.',
      'Das Querspeiseventil (X FEED) verbindet beide Seiten, etwa bei Pumpenausfall oder Ungleichgewicht.',
      'Am Triebwerk erhöht die Hochdruckpumpe den Druck, der Regler dosiert nach dem FADEC-Befehl; der Kraftstoff kühlt dabei Triebwerksöl und Generator.',
      'Betankt wird unter Druck am Anschluss unter dem rechten Flügel, auf Wunsch automatisch bis zur eingestellten Menge.'
    ],
    cockpit: 'Overhead-Panel FUEL mit Pumpentastern L1, L2, R1, R2, Mitteltank-Transfer und X FEED; ENG MASTER schliesst Nieder- und Hochdruckventil. ECAM-Seite FUEL, Kraftstoff an Bord (FOB) auf dem E/WD.',
    pruef: [
      'Jet A-1: Gefrierpunkt höchstens −47 °C, Dichte ca. 0,8 kg/L; Jet A (USA) −40 °C; Jet B ist Breitschnitt-Kraftstoff mit Benzinanteil.',
      'Die A321 kann keinen Kraftstoff ablassen: Im Notfall ist eine Landung über dem Höchstlandegewicht erlaubt, danach folgt eine Inspektion.',
      'Entlüftungstanks mit NACA-Einlässen halten den Tank auf Umgebungsdruck und fangen Überlauf auf.',
      'Die höchste Masse ohne Kraftstoff (MZFM) schützt die Flügelwurzel: Last im Rumpf biegt den Flügel, Kraftstoff im Flügel wirkt dagegen.',
      'Beim Tanken Erdung (Bonding) gegen Funken durch statische Aufladung.'
    ] },
  { id: 'hydraulik', ata: '29', name: 'Hydraulik', col: 0x3fbf5f, comps: ['hyd_g', 'hyd_b', 'hyd_y'], ctx: ['vorfluegel', 'klappen', 'querruder', 'spoiler', 'hoehenruder', 'seitenruder', 'hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'],
    view: 'top', act: ['eng', 'eng1', 'yelec', 'rat'],
    kurz: 'Drei voneinander unabhängige Systeme, grün, blau und gelb, mit je 3 000 psi. Jede wichtige Steuerfläche hat Stellzylinder aus mindestens zwei Systemen; auch nach dem Ausfall von zwei Systemen bleibt das Flugzeug steuerbar.',
    ablauf: [
      'Grün: Triebwerkspumpe an Triebwerk 1. Gelb: Triebwerkspumpe an Triebwerk 2, Elektropumpe und Handpumpe für die Frachttüren. Blau: Elektropumpe, im Notfall die Stauluftturbine.',
      'Die PTU (Power Transfer Unit) koppelt grün und gelb ohne Flüssigkeitsaustausch: Sinkt der Druck in einem System um mehr als 500 psi unter den des anderen, treibt das gesunde System eine Pumpe im schwachen an. Am Boden hört man sie als typisches Bellen.',
      'Prioritätsventile sperren bei niedrigem Druck grosse Verbraucher, damit die Flugsteuerung Vorrang hat.',
      'Die Behälter stehen unter Zapfluftdruck, damit die Pumpen nicht kavitieren.',
      'Im Modell: nur Triebwerk 1 starten, dann versorgt die PTU das gelbe System.'
    ],
    cockpit: 'Overhead-Panel HYD mit ENG 1 PUMP, ENG 2 PUMP, ELEC PUMP blau und gelb, PTU und RAT MAN ON. ECAM-Seite HYD mit Druck, Füllstand und PTU-Pfeil.',
    pruef: [
      'Pascal: Der Druck wirkt überall gleich, Kraft = Druck × Fläche. 3 000 psi entsprechen rund 207 bar.',
      'Flüssigkeit: synthetisches Phosphatester-Öl (lila), schwer entflammbar, greift Haut, Augen und Lack an; nie mit Mineralöl (rot) mischen.',
      'Triebwerkspumpen sind Axialkolbenpumpen mit veränderlicher Fördermenge, sie halten den Druck konstant.',
      'Druckspeicher mit Stickstoff-Vorfüllung puffern Spitzen; der Bremsspeicher hält die Parkbremse.',
      'Fallen grün und gelb aus, bleiben mit blau Höhen-, Quer- und Seitenruder und die Vorflügel; Klappen und Trimmflosse stehen, die Landung erfolgt mit höherer Fahrt.'
    ] },
  { id: 'eis', ata: '30', name: 'Eis- und Regenschutz', col: 0xff70d0, comps: ['eisschutz'], ctx: ['zapfluft', 'triebwerk', 'pylone'],
    view: { dir: [-0.72, 0.5, 0.48], t: [19.5, -0.4, 8.5], span: 23 }, act: ['ai', 'eng'],
    kurz: 'Heisse Zapfluft hält die Nasen der Vorflügel 3 bis 5 und die Einlauflippen der Triebwerke eisfrei (Anti-Icing). Elektrisch beheizt werden Frontscheiben, Seitenfenster, Sonden und Abwassermasten. Gegen Regen arbeiten die Scheibenwischer.',
    ablauf: [
      'Flügel (WING): Zapfluft strömt durch gelochte Piccolo-Rohre in die Nasen der äusseren drei Vorflügel und tritt unten wieder aus. Am Boden läuft nur ein 30-s-Test.',
      'Triebwerke (ENG 1, ENG 2): Jedes Triebwerk heizt seine Einlauflippe mit eigener Hochdruck-Zapfluft, unabhängig von der übrigen Zapfluftanlage. Leerlaufdrehzahl und Verbrauch steigen leicht.',
      'Frontscheiben werden gegen Eis und Beschlag geheizt, Seitenfenster nur gegen Beschlag; zwei Regler (WHC) halten die Temperatur.',
      'Staurohre, statische Anschlüsse, Anstellwinkelgeber und Temperaturfühler heizen drei Sondenrechner (PHC), sobald ein Triebwerk läuft; am Boden die Staurohre nur schwach.',
      'Ein Eisanzeiger mit Lampe zwischen den Frontscheiben zeigt der Besatzung den Eisansatz.'
    ],
    cockpit: 'Overhead-Panel ANTI ICE mit WING, ENG 1, ENG 2 und PROBE/WINDOW HEAT; Wischerschalter je Seite (SLOW, FAST). ECAM-Memos WING A.ICE und ENG A.ICE.',
    pruef: [
      'Vereisungsbedingungen: OAT am Boden oder TAT im Flug höchstens 10 °C mit sichtbarer Feuchtigkeit (Wolken, Nebel unter 1 600 m Sicht, Regen, Schnee, Schneematsch).',
      'Anti-Icing verhindert den Eisansatz (laufend beheizt), De-Icing entfernt angesetztes Eis (zyklisch, etwa mit Gummimatten).',
      'Klareis: grosse unterkühlte Tropfen nahe 0 °C, glatt und schwer. Raueis: kleine Tropfen bei tieferen Temperaturen, rau und brüchig.',
      'Eis auf dem Flügel senkt CLmax und den kritischen Anstellwinkel und erhöht den Widerstand: Der Abriss kann vor der Überziehwarnung kommen.',
      'Bodenenteisung: Typ I (heiss, dünn, kurze Haltezeit), Typ II und IV (verdickt, länger). Die Haltezeit beginnt mit dem letzten Durchgang.'
    ] },
  { id: 'anzeigen', ata: '31', name: 'Anzeigen, Warnungen, Flugschreiber', col: 0xffb224, comps: ['cockpit', 'rechner'], ctx: [], view: 'pilot', act: ['ph_park', 'ph_to', 'ph_cruise'],
    kurz: 'Sechs gleiche Bildschirme: je Pilot ein PFD und ein ND, in der Mitte das ECAM mit dem E/WD (Triebwerke, Warnungen, Memos) und der SD (Systemseiten). Drei Display Management Computer (DMC) erzeugen die Bilder; zwei Warnrechner (FWC) und zwei Datenerfassungsrechner (SDAC) überwachen die Systeme.',
    ablauf: [
      'Die SDACs sammeln Systemdaten, die FWCs werten sie aus und erzeugen Warnungen, Memos und die Checklisten auf dem E/WD.',
      'Die SD zeigt selbsttätig die passende Systemseite zur Flugphase oder zur Störung, etwa DOOR am Boden oder HYD.',
      'Warnstufen: Stufe 3 rot mit MASTER WARN und Dauerton, Stufe 2 bernsteinfarben mit MASTER CAUT und Einzelton, Stufe 1 bernsteinfarben ohne Ton.',
      'Beim Start (T.O INHIBIT) und bei der Landung (LDG INHIBIT) werden weniger wichtige Warnungen zurückgehalten.',
      'Der Flugdatenschreiber (FDR) speichert Hunderte Parameter, der Stimmenrekorder (CVR) Gespräche und Geräusche im Cockpit. Beide sitzen im Heck und tragen Unterwasser-Ortungssender.'
    ],
    cockpit: 'Glascockpit mit sechs Bildschirmen, ECAM-Bedienteil auf dem Podest (Seitentasten, CLR, RCL, STS, EMER CANC), MASTER WARN und MASTER CAUT am Blendschutz, Bereitschaftsinstrument ISIS.',
    pruef: [
      'ECAM (Airbus) zeigt Störung und Abhilfe zusammen; EICAS (Boeing) zeigt Meldungen, die Checkliste ist getrennt.',
      'Farben: rot sofort handeln, bernstein beachten, grün normal, blau Handlung oder Vorwahl, magenta Vorgaben und Sonderhinweise, weiss Titel.',
      'FDR mindestens 25 h; CVR bei neuen grossen Flugzeugen 25 h, früher 2 h; Unterwasser-Ortungssender neu mindestens 90 Tage.',
      'Flugschreiber sind orange und gegen Aufprall, Feuer und Wasserdruck geschützt.'
    ] },
  { id: 'fahrwerk', ata: '32', name: 'Fahrwerk und Bremsen', col: 0xd9dee4, comps: ['hauptfahrwerk', 'bugfahrwerk'], ctx: ['hyd_g', 'hyd_y'],
    view: { dir: [-0.62, -0.12, 0.78], t: [14.5, -2.55, 0], span: 27 }, act: ['gear'],
    kurz: 'Bugfahrwerk mit Zwillingsrad und zwei Hauptfahrwerke mit je zwei Rädern, die seitlich in den Rumpf einfahren. Ein- und Ausfahren hydraulisch über das grüne System, gesteuert von zwei Fahrwerksrechnern (LGCIU). Kohlenstoff-Scheibenbremsen mit Antiblockiersystem und Autobrake.',
    ablauf: [
      'Fahrwerkhebel hoch: Klappen öffnen, das Fahrwerk fährt ein, die Klappen schliessen. Das geht nur in der Luft, wenn die Federbeine ausgefedert sind.',
      'Notausfahren: Die Kurbel im Cockpit (drei Umdrehungen) entriegelt Klappen und Fahrwerk, das durch Schwerkraft und Luftkraft ausfährt.',
      'Normalbremse über grün mit Antiblockiersystem und Autobrake (Rechner BSCU); Ersatzbremse über gelb mit Speicher, der auch die Parkbremse hält.',
      'Autobrake LO und MED für die Landung, MAX für den Startabbruch; die Bodenspoiler fahren bei Leerlauf und Bodenkontakt aus.',
      'Bugradlenkung über gelb: mit dem Handrad bis ±75°, mit den Pedalen ±6°.'
    ],
    cockpit: 'Fahrwerkhebel mit drei grünen Anzeigen, Autobrake-Taster LO, MED und MAX, Bremsdruckanzeige, Handrad (Tiller), Parkbremse am Podest. ECAM-Seite WHEEL.',
    pruef: [
      'Grenzgeschwindigkeiten: VLO ausfahren 250 kt, VLO einfahren 220 kt, VLE 280 kt oder M 0,67.',
      'Aquaplaning: Vp ≈ 9 · √(Reifendruck in psi) kt bei drehendem Rad, ≈ 7,7 · √p beim Aufsetzen mit stehendem Rad.',
      'Federbein: öl-pneumatisch, das Gaspolster federt, das Öl dämpft.',
      'Das Antiblockiersystem vergleicht Raddrehzahl und Referenzgeschwindigkeit und löst die Bremse, bevor das Rad blockiert.',
      'Schmelzsicherungen in den Felgen lassen nach hartem Bremsen Luft ab, bevor ein heisser Reifen platzt.'
    ] },
  { id: 'licht', ata: '33', name: 'Beleuchtung', col: 0xff5a5a, comps: ['licht'], ctx: [], view: 'home', act: ['light'],
    kurz: 'Positionslichter zeigen die Flugrichtung, Blitzlichter (Strobes) und das rote Drehlicht (Beacon) machen das Flugzeug sichtbar. Lande-, Roll- und Abrollscheinwerfer leuchten den Weg aus, Logo- und Flügellichter machen Leitwerk und Flügelvorderkante sichtbar.',
    ablauf: [
      'Beacon: ein, bevor ein Triebwerk startet oder das Flugzeug bewegt wird; aus nach dem Abstellen.',
      'Positionslichter: an, solange das Flugzeug in Betrieb ist.',
      'Strobes: beim Auffahren auf die Piste bis zum Verlassen nach der Landung.',
      'Landescheinwerfer: Start und Landung, üblich unter 10 000 ft.',
      'Flügellichter: Kontrolle der Flügelvorderkante auf Eisansatz bei Nacht.'
    ],
    cockpit: 'Overhead-Panel EXT LT mit STROBE, BEACON, WING, NAV & LOGO, RWY TURN OFF, LAND und NOSE (TAXI, T.O).',
    pruef: [
      'Positionslichter: rot links, grün rechts (je 110°), weiss hinten (140°).',
      'Sieht man rot und grün zugleich, fliegt das andere Flugzeug direkt entgegen; nur weiss heisst, man sieht es von hinten.',
      'Antikollisionslichter (Beacon rot, Strobe weiss) sind bei Nacht vorgeschrieben.'
    ] },
  { id: 'navigation', ata: '34', name: 'Luftdaten und Navigation', col: 0x58d68d, comps: ['sensoren', 'rechner'], ctx: [],
    view: { dir: [-0.5, 0.12, 0.86], t: [4.4, -0.35, 0], span: 11 }, act: ['radar'],
    kurz: 'Drei Luftdaten- und Trägheitsreferenzsysteme (ADIRS) liefern Fahrt, Höhe, Anstellwinkel, Lage und Position. Dazu kommen VOR, DME, ILS und GPS (zwei Multi-Mode-Empfänger), Funkhöhenmesser, Wetterradar, Transponder, Kollisionswarnung (TCAS) und Bodenannäherungswarnung (EGPWS).',
    ablauf: [
      'Drei Staurohre und sechs statische Anschlüsse liefern Gesamt- und statischen Druck, Druckwandler machen daraus Signale. Drei Anstellwinkelgeber und zwei Temperaturfühler ergänzen.',
      'Jede ADIRU vereint einen Luftdatenrechner (ADR) und eine Trägheitsplattform (IR) mit Laserkreiseln und Beschleunigungsmessern. Am Boden richtet sie sich in rund 10 min aus.',
      'Die FMGCs mischen Trägheits-, GPS- und Funkposition zur besten Position und berechnen deren Genauigkeit für RNP-Verfahren.',
      'Das Bereitschaftsinstrument ISIS hat eigene Sensoren und zeigt Lage, Fahrt und Höhe, auch wenn alle Bildschirme ausfallen.'
    ],
    cockpit: 'Overhead-Panel ADIRS (NAV, ATT, OFF), Umschalter AIR DATA und ATT HDG, EFIS-Bedienteile am Blendschutz, Transponder- und Wetterradar-Bedienteil auf dem Podest.',
    pruef: [
      'Staurohr verstopft, Ablauf offen: Fahrt fällt auf null. Staurohr und Ablauf verstopft: Der Fahrtmesser wirkt wie ein Höhenmesser und zeigt im Steigflug zu viel.',
      'Statische Öffnung verstopft: Höhenmesser bleibt stehen, Variometer zeigt null, Fahrt im Steigflug zu wenig, im Sinkflug zu viel.',
      'IAS → CAS (Einbau- und Instrumentenfehler) → EAS (Kompressibilität) → TAS (Dichte). In grosser Höhe ist TAS viel grösser als CAS.',
      'ILS: Landekurssender 108,10–111,95 MHz (ungerade Zehntel), Gleitweg 329–335 MHz, meist 3°.',
      'TCAS II: Verkehrshinweis (TA) rund 40 s, Ausweichempfehlung (RA) rund 25 s vor der grössten Annäherung. Einer RA folgt man immer, auch gegen eine Anweisung der Flugsicherung.'
    ] },
  { id: 'sauerstoff', ata: '35', name: 'Sauerstoff', col: 0x9be86f, comps: ['sauerstoff'], ctx: ['kabine'], cut: 'oben', view: { dir: [-0.15, 0.95, 0.27], t: [12, 0, 0], span: 22 }, flow: ['oxy'], act: [],
    kurz: 'Die Piloten atmen im Notfall aus Schnellmasken, die eine Hochdruckflasche im Avionikraum versorgt. Für die Passagiere sitzen über jeder Sitzreihe chemische Sauerstoffgeneratoren in den Serviceeinheiten.',
    ablauf: [
      'Cockpit: Die Flasche (ca. 1 850 psi) versorgt über einen Druckminderer die Schnellmasken.',
      'Die Schnellmaske lässt sich mit einer Hand in unter 5 s aufsetzen; Wahl N (verdünnt), 100 % und EMERGENCY (Überdruck gegen Rauch).',
      'Kabine: Über ca. 14 000 ft Kabinenhöhe öffnen die Klappen der Serviceeinheiten, die Masken fallen. Erst der Zug an der Maske zündet den Generator; er liefert rund 15 min Sauerstoff und wird dabei heiss.',
      'Die Besatzung kann die Masken mit MASK MAN ON auch von Hand auslösen.',
      'Tragbare Flaschen und Rauchschutzhauben für die Kabinenbesatzung.'
    ],
    cockpit: 'Overhead-Panel OXYGEN mit CREW SUPPLY, MASK MAN ON und PASSENGER SYS ON; Flaschendruck auf der ECAM-Seite DOOR/OXY.',
    pruef: [
      'EASA (CAT.IDE.A.235, vereinfacht): Besatzung braucht Sauerstoff über 13 000 ft Kabinenhöhe die ganze Zeit, zwischen 10 000 und 13 000 ft nach den ersten 30 min.',
      'Passagiere: über 15 000 ft alle, zwischen 14 000 und 15 000 ft 30 %, zwischen 10 000 und 14 000 ft 10 % nach 30 min.',
      'Flugzeuge, die über FL 250 fliegen: Schnellmasken für die Piloten und mindestens 10 min Vorrat für alle Passagiere.',
      'Hypoxie: hypoxisch (Höhe), anämisch (zu wenig Blutfarbstoff, etwa durch Kohlenmonoxid), stagnierend (Kreislauf), histotoxisch (Gifte, Alkohol).',
      'Chemische Generatoren (Natriumchlorat) lassen sich nicht abstellen und werden sehr heiss.'
    ] },
  { id: 'pneumatik', ata: '36', name: 'Pneumatik (Zapfluft)', col: 0xff6a3d, comps: ['zapfluft'], ctx: ['triebwerk', 'pylone', 'apu', 'klima'],
    view: { dir: [-0.45, 0.62, 0.64], t: [19.5, -0.8, 2.2], span: 30 }, act: ['apu', 'eng'],
    kurz: 'Heisse Druckluft wird aus dem Hochdruckverdichter beider Triebwerke entnommen, gekühlt, im Druck begrenzt und an Klimaanlage, Flügelenteisung, Triebwerksanlasser und Behälter verteilt. Am Boden liefert die APU oder ein Bodenwagen die Luft.',
    ablauf: [
      'Bei hoher Drehzahl kommt die Luft aus einer Zwischenstufe des Verdichters, im Leerlauf öffnet das HP-Ventil und entnimmt sie der Endstufe.',
      'Das Zapfluftventil begrenzt den Druck, der Vorkühler im Pylon kühlt mit Fan-Luft auf rund 200 °C.',
      'Zwei Zapfluftrechner (BMC) überwachen Druck, Temperatur und Lecks; Leckschleifen entlang der Leitungen lösen die Abschaltung aus.',
      'Ist die APU-Zapfluft offen, schliessen die Triebwerksventile und das Querverbindungsventil öffnet.',
      'Verbraucher: Klimaanlage und Druck, Flügelenteisung, Luftanlasser der Triebwerke, Druck in Hydraulik- und Wasserbehältern.'
    ],
    cockpit: 'Overhead-Panel AIR COND mit ENG 1 BLEED, ENG 2 BLEED, APU BLEED und X BLEED (SHUT, AUTO, OPEN). ECAM-Seite BLEED.',
    pruef: [
      'APU-Zapfluft: für den Triebwerksstart bis ca. 20 000 ft, für die Klimaanlage bis ca. 22 500 ft.',
      'Zapfluft kostet Schub und Kraftstoff; bei knapper Startleistung startet man deshalb mit ausgeschalteten Packs.',
      'Ein Leck bläst heisse Luft auf Struktur und Kabel, deshalb wird automatisch isoliert.',
      'Die Boeing 787 kommt ohne Zapfluft aus und erzeugt Kabinenluft mit elektrischen Verdichtern.'
    ] },
  { id: 'wasser', ata: '38', name: 'Wasser und Abwasser', col: 0x6fb6ff, comps: ['wasser'], ctx: ['kabine'], view: { dir: [-0.45, 0.4, 0.8], t: [30, -0.6, 0], span: 22 }, flow: ['water'], act: [],
    kurz: 'Ein Trinkwassertank im hinteren Unterflurbereich versorgt Bordküchen und Waschbecken. Die Toiletten arbeiten mit Unterdruck und fördern in einen Abwassertank daneben.',
    ablauf: [
      'Der Trinkwassertank steht unter Luftdruck (Zapfluft oder Kompressor); so fliesst das Wasser zu Küchen und Waschbecken.',
      'Grauwasser aus den Waschbecken geht über beheizte Abflussmasten über Bord.',
      'Die Vakuumtoiletten saugen in den Abwassertank; unter ca. 16 000 ft erzeugt ein Gebläse den Unterdruck, darüber genügt der Unterschied zwischen Kabine und Aussenluft.',
      'Am Boden wird über Servicepanels Trinkwasser nachgefüllt und Abwasser abgepumpt.'
    ],
    cockpit: 'Füllstände am Flugbegleiter-Panel (FAP) in der Kabine; im Cockpit nur Störungsmeldungen.',
    pruef: [
      'Abflussmasten sind beheizt, damit sich kein Eis bildet, das abbrechen und Schaden anrichten könnte.',
      'Grauwasser geht über Bord, Toilettenabwasser bleibt im Tank.'
    ] },
  { id: 'apu', ata: '49', name: 'Hilfstriebwerk (APU)', col: 0xc9b58a, comps: ['apu'], ctx: ['zapfluft', 'elektrik'], view: { dir: [0.72, 0.28, 0.64], t: [41.4, 0.55, 0], span: 10 }, act: ['apu'],
    kurz: 'Eine kleine Gasturbine im Heckkonus liefert am Boden und im Notfall Strom über einen eigenen Generator und Zapfluft für Klimaanlage und Triebwerksstart. Ein Brandschott trennt sie vom Rumpf.',
    ablauf: [
      'APU MASTER SW öffnet die Einlassklappe unter dem Heck, START dreht die Turbine mit einem elektrischen Anlasser aus den Batterien.',
      'Bei rund 95 % Drehzahl meldet ECAM APU AVAIL: Generator und Zapfluft sind nutzbar.',
      'Die APU-Steuerung (ECB) regelt Drehzahl und Abgastemperatur und schaltet bei Überschreitungen ab.',
      'Abstellen: zuerst die Zapfluft aus, nach Zapfluftbetrieb ein Abkühllauf, dann schliesst die Einlassklappe.'
    ],
    cockpit: 'Overhead-Panel APU mit MASTER SW und START, APU FIRE, APU GEN und APU BLEED. ECAM-Seite APU mit Drehzahl, Abgastemperatur und Klappenstellung.',
    pruef: [
      'Start mit Batterien bis ca. 25 000 ft, Betrieb bis ca. 39 000 ft; Zapfluft für den Triebwerksstart bis ca. 20 000 ft, für die Klimaanlage bis ca. 22 500 ft.',
      'Im Flug dient die APU als Ersatz-Stromquelle; für ETOPS muss sie sich im Flug zuverlässig starten lassen.',
      'Viele Flughäfen, auch Zürich, begrenzen die APU-Laufzeit am Standplatz; Strom und Klimaluft kommen dann vom Dock.'
    ] },
  { id: 'tueren', ata: '52', name: 'Türen und Notausgänge', col: 0xf2c14e, comps: ['tueren', 'fracht'], ctx: ['kabine'], view: 'side', act: ['door'],
    kurz: 'Vier Passagier- und Servicetüren je Seite, dazu zwei grosse Frachttüren rechts unten und eine Tür zum hinteren Schüttgutraum. Alle Rumpftüren sind Pfropfentüren: Der Kabinendruck presst sie in den Rahmen. Kabinenvarianten mit Notausgängen über dem Flügel statt Tür 2 gibt es ebenfalls.',
    ablauf: [
      'Zum Öffnen hebt sich die Tür an, löst sich aus den Anschlägen, schwenkt nach aussen und klappt parallel nach vorn an den Rumpf.',
      'Vor dem Flug werden die Notrutschen scharf gestellt (ARMED): Öffnet man die Tür dann, bläst sich die Rutsche in wenigen Sekunden auf; ein Druckzylinder hilft beim Öffnen.',
      'Die Frachttüren öffnen nach oben, angetrieben von der gelben Hydraulik, am Boden über die Elektro- oder Handpumpe.',
      'Die Cockpittür ist schuss- und einbruchsicher und wird elektrisch verriegelt; von aussen öffnet sie nur nach Freigabe durch die Piloten.'
    ],
    cockpit: 'ECAM-Seite DOOR/OXY mit jeder Tür, Rutsche und Klappe; Warnung bei offener Tür; Bedienteil der Cockpittür auf dem Podest.',
    pruef: [
      'Pfropfentür (Plug Door): grösser als ihre Öffnung, unter Druck nicht zu öffnen.',
      'Evakuierung in höchstens 90 s mit der Hälfte der Ausgänge (CS 25.803).',
      'Je nach Ausrüstung dienen die Rutschen bei einer Notwasserung auch als Floss (Slide-Raft).',
      'Vor dem Öffnen am Boden muss die Kabine drucklos sein, sonst kann eine Tür heftig aufschlagen.'
    ] },
  { id: 'triebwerke', ata: '70–80', name: 'Triebwerke CFM LEAP-1A', col: 0x9fb4c8, comps: ['triebwerk', 'gondel', 'anbau', 'pylone'], ctx: [], view: 'eng', act: ['eng', 'rev'],
    kurz: 'Zwei Zweiwellen-Turbofans mit einem Nebenstromverhältnis von rund 11 : 1; der grösste Teil des Schubs kommt vom Fan. Der Triebwerksregler (FADEC) regelt alles vom Anlassen bis zum Abstellen, die Schubumkehr lenkt nur den Nebenstrom nach vorn.',
    ablauf: [
      'Niederdruckwelle (N1): Fan und dreistufiger Booster, angetrieben von der siebenstufigen Niederdruckturbine.',
      'Hochdruckwelle (N2): zehnstufiger Verdichter, angetrieben von der zweistufigen Hochdruckturbine. Die Brennkammer (TAPS) verbrennt mager und mit wenig Stickoxiden.',
      'Anlassen: ENG MODE auf IGN/START, ENG MASTER ON. Der FADEC öffnet das Anlassventil, Zapfluft dreht den Luftanlasser, bei genug N2 folgen Zündung und Kraftstoff. Bei Heiss- oder Hängestart bricht der FADEC selbst ab.',
      'Geregelt wird nach N1: Die Schubhebel stehen in einer Raste (TOGA, FLX/MCT, CL, IDLE), der FADEC rechnet daraus den Sollwert.',
      'Schubumkehr: Schiebehülsen fahren nach hinten, Klappen sperren den Nebenstromkanal, Kaskaden lenken die Luft nach vorn; Hydraulik grün für Triebwerk 1, gelb für Triebwerk 2.'
    ],
    cockpit: 'ENG MASTER 1 und 2 und ENG MODE auf dem Podest, Schubhebel mit Umkehrhebeln, Anzeigen N1, EGT, N2 und Kraftstofffluss auf dem E/WD, ECAM-Seite ENG.',
    pruef: [
      'Schub ≈ Luftmassenstrom × Geschwindigkeitszunahme: Ein grosser Fan beschleunigt viel Luft wenig, das ist leiser und sparsamer.',
      'Verdichterpumpen (Stall, Surge): Strömungsabriss an den Verdichterschaufeln; verhindert durch verstellbare Leitschaufeln (VSV) und Abblaseventile.',
      'Heissstart: EGT über der Grenze. Hängestart: Drehzahl bleibt unter Leerlauf hängen. Nassstart: keine Zündung.',
      'Flex-Start: reduzierter Startschub mit angenommener Temperatur, schont das Triebwerk.',
      'Mit der Höhe sinken Luftdichte und Massenstrom und damit der Schub; über der Flat-Rating-Temperatur ebenfalls.'
    ] },
  { id: 'struktur', ata: '51–57', name: 'Rumpf, Flügel und Leitwerk', col: 0x8fa3b5, comps: ['struktur', 'fluegelstruktur'], ctx: ['hauptfahrwerk', 'bugfahrwerk', 'triebwerk', 'pylone'], view: 'home', act: [],
    kurz: 'Halbschalenbauweise: Spanten, Stringer und eine mittragende Aussenhaut aus Aluminiumlegierungen bilden den Rumpf. Der Flügelkasten aus Vorder- und Hinterholm, Rippen und versteiften Beplankungen ist zugleich Kraftstofftank. Höhen- und Seitenleitwerk, Verkleidungen und viele Ruder bestehen aus Kohlefaserverbund.',
    ablauf: [
      'Der Auftrieb biegt den Flügel nach oben; die Biegung tragen die Gurte der Holme und die Beplankung, die Torsion der geschlossene Kasten.',
      'Der Kabinendruck spannt die Rumpfhaut; in Umfangsrichtung ist die Spannung doppelt so gross wie in Längsrichtung.',
      'Vorderes und hinteres Druckschott schliessen die Druckkabine ab, das hintere als gewölbte Kalotte.',
      'Kraftstoff im Flügel wirkt gegen die Biegung durch den Auftrieb; deshalb wird der Mitteltank zuerst geleert.'
    ],
    cockpit: 'Grenzwerte im Handbuch: Höchstmassen (MTOM, MLM, MZFM), Lastvielfache, Druckdifferenz.',
    pruef: [
      'Grenzlast (Limit Load) darf keine bleibende Verformung erzeugen; Bruchlast = 1,5 × Grenzlast, mindestens 3 s ohne Bruch.',
      'Safe-Life: Bauteil wird nach fester Lebensdauer getauscht. Fail-Safe: andere Bauteile übernehmen. Damage Tolerance: Risse wachsen langsam und werden bei Inspektionen gefunden.',
      'Lastvielfache für Verkehrsflugzeuge (CS-25): +2,5 g bis −1 g, mit Klappen +2 g bis 0 g.',
      'Ermüdung durch Druckzyklen ist bei Kurzstrecken besonders hoch: gezählt werden Flugzyklen, nicht nur Stunden.'
    ] }
];
