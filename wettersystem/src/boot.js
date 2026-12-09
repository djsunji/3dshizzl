/* language: #en / #de in the address, then the saved choice, then the browser language; English replaces the static texts before the 3D library loads */
(()=>{let l=null;const h=location.hash.slice(1).split(',');if(h.includes('en'))l='en';else if(h.includes('de'))l='de';
if(!l){try{const s=JSON.parse(localStorage.getItem('wetter3d-v1')||'{}');if(s&&(s.lg==='en'||s.lg==='de'))l=s.lg;}catch(e){}}
if(!l)l=/^de\b/i.test(navigator.language||'')?'de':'en';
window.WX_LANG=l;document.documentElement.lang=l==='en'?'en':'de-CH';
document.querySelectorAll('.langsw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l?'true':'false'));
if(l!=='en')return;
document.title='Weather System 3D Aviation';
const T={'Wettersystem 3D':'Weather System 3D','Flugwetter-Modell · Höhe 50-fach überhöht · nicht massstabsgetreu':'Aviation weather model · heights exaggerated 50× · not to scale',
'Menü ausblenden':'Hide menu','Lektionen':'Lessons','Themen':'Topics','Ziehen: drehen · Rad: zoomen · Rechtsklick: verschieben':'Drag: rotate · Wheel: zoom · Right-click: pan','Klick auf Wolken, Fronten oder Namen: Erklärung':'Click on clouds, fronts or names: explanation',
'3D-Modell wird geladen …':'Loading 3D model …','Ebenen':'Layers','Legende':'Legend',
'Lektionen zum Fach 050 Meteorologie der ATPL-Theorie (EASA). Jede Lektion führt Schritt für Schritt durchs Modell und endet mit Prüfungsfragen.':'Lessons for subject 050 Meteorology of the ATPL theory (EASA). Each lesson takes you step by step through the model and ends with exam questions.',
'Erklärungen zu jedem Phänomen mit Gefahren, Faustregeln und Codes. Ein Klick fliegt zur passenden Ansicht.':'Explanations of every phenomenon with hazards, rules of thumb and codes. A click flies to the matching view.',
'Blende die Phänomene einzeln ein und aus. Ein Klick im Modell auf Wolken, Fronten, Pfeile oder Namen öffnet die fliegerischen Details.':'Show and hide the phenomena one by one. Clicking on clouds, fronts, arrows or names in the model opens the aviation details.',
'Alles einblenden':'Show all','Alles ausblenden':'Hide all','Darstellung':'Display','Höhenüberhöhung':'Vertical exaggeration','50-fach':'50×',
'Querschnitt':'Cross-section','Kein Schnitt':'No cross-section','West–Ost-Schnitt, Blick nach Norden':'West–east section, looking north','Nord–Süd-Schnitt, Blick nach Westen':'North–south section, looking west','Quer zur Warmfront, Blick nach Nordwesten':'Across the warm front, looking north-west',
'Lage des Schnitts':'Position of the section','Realistische Wolken':'Realistic clouds','Volumenwolken mit Sonnenlicht, Eigenschatten und Wolkenschatten am Boden':'Volumetric clouds with sunlight, self-shadowing and cloud shadows on the ground',
'Wind, Jetstream, Föhnströmung, Auf- und Abwinde, Blitze':'Wind, jet stream, foehn flow, updraughts and downdraughts, lightning','Ansicht zurücksetzen':'Reset view',
'Frontsymbole':'Front symbols','Kaltfront, Dreiecke zeigen in Zugrichtung':'Cold front, the triangles point in the direction of movement','Warmfront, Halbkreise zeigen in Zugrichtung':'Warm front, the semicircles point in the direction of movement','Okklusion':'Occluded front','Stationäre Front (im Modell nicht vorhanden)':'Stationary front (not in the model)',
'Farben im Modell':'Colours in the model','Aufsteigende Luft':'Rising air','Absinkende Luft':'Sinking air','Bodenwind':'Surface wind','Isobaren (4 hPa)':'Isobars (4 hPa)','Jet ab 60 kt':'Jet from 60 kt','Jet ab 100 kt':'Jet from 100 kt','Jetkern ab 140 kt':'Jet core from 140 kt','CAT-Zone':'CAT zone',
'Nullgradgrenze':'Freezing level','Gefrierender Regen':'Freezing rain','Schnittbild: Kaltluft':'Cross-section: cold air','Schnittbild: Warmluft':'Cross-section: warm air','Schnittbild: Stratosphäre':'Cross-section: stratosphere',
'Wolken':'Clouds','Wolke':'Cloud','Höhe (Mitteleuropa)':'Height (central Europe)','Fliegerisch':'For pilots',
'Eiswolke, harmlos; Vorbote einer Warmfront':'Ice cloud, harmless; herald of a warm front','Halo um Sonne oder Mond: die Front naht':'Halo around the sun or moon: the front is approaching',
'ACSL (Lenticularis) zeigt Leewellen, Ac castellanus kündet Gewitter an':'ACSL (lenticularis) shows lee waves, Ac castellanus heralds thunderstorms','Sonne nur als heller Fleck; Vereisung möglich':'Sun only as a bright patch; icing possible',
'0,5 bis über 6 km':'0.5 to over 6 km','Dauerniederschlag, IMC, Vereisung':'Continuous precipitation, IMC, icing','0,5–2 km':'0.5–2 km','Leichte Turbulenz, Vereisung möglich':'Light turbulence, icing possible',
'0–0,6 km':'0–0.6 km','Hochnebel, tiefe Ceiling, Nebel am Boden':'Low stratus, low ceiling, fog on the ground','Basis 0,5–2 km':'Base 0.5–2 km','Thermik, Turbulenz unter und in der Wolke':'Thermals, turbulence below and inside the cloud',
'bis 6 km und mehr':'up to 6 km and more','Vorstufe des Gewitters':'Early stage of a thunderstorm','Basis 0,5–2 km, Top bis Tropopause':'Base 0.5–2 km, top up to the tropopause','Alle Gefahren: Turbulenz, Vereisung, Hagel, Blitz, Windscherung':'All hazards: turbulence, icing, hail, lightning, wind shear',
'METAR- und TAF-Codes':'METAR and TAF codes','Bedeutung':'Meaning','Gewitter, z.B. TSRA, +TSRAGR, VCTS':'Thunderstorm, e.g. TSRA, +TSRAGR, VCTS','Cumulonimbus, Towering Cumulus in der Wolkengruppe, z.B. SCT030CB':'Cumulonimbus, towering cumulus in the cloud group, e.g. SCT030CB',
'Hagel (ab 5 mm), Graupel oder kleiner Hagel':'Hail (5 mm or more), graupel or small hail','Schauer, z.B. SHRA, SHSN':'Showers, e.g. SHRA, SHSN','Gefrierender Regen, gefrierender Niesel':'Freezing rain, freezing drizzle','Gefrierender Nebel':'Freezing fog',
'Feuchter Dunst (Sicht 1–5 km), Nebel (unter 1 km), trockener Dunst':'Mist (visibility 1–5 km), fog (below 1 km), haze','Böen (Squall)':'Squall','In der Umgebung, 8–16 km vom Flugplatz':'In the vicinity, 8–16 km from the aerodrome','Stark / leicht':'Heavy / light',
'Sicht ab 10 km, keine Wolken unter 5000 ft (oder höchster MSA), kein Cb oder TCU, kein signifikantes Wetter':'Visibility 10 km or more, no cloud below 5000 ft (or the highest MSA), no Cb or TCU, no significant weather','Keine signifikanten Wolken':'No significant cloud',
'SIGMET und Significant Weather Chart':'SIGMET and significant weather chart','Begriff':'Term','Einzelne, in Schichten eingebettete Cb, unter 50 % des Gebiets':'Isolated Cb embedded in layers, less than 50 % of the area',
'Gelegentliche Cb, 50–75 % des Gebiets':'Occasional Cb, 50–75 % of the area','Häufige Cb, über 75 % des Gebiets, kaum Lücken':'Frequent Cb, more than 75 % of the area, hardly any gaps',
'Eingebettet in andere Wolken, von aussen nicht erkennbar':'Embedded in other cloud, cannot be seen from outside','Gewitter durch Dunst oder Rauch verdeckt':'Thunderstorms obscured by haze or smoke','Gewitterlinie (Squall Line)':'Squall line',
'Mässige / schwere Turbulenz':'Moderate / severe turbulence','Mässige / schwere Vereisung':'Moderate / severe icing','Obergrenze liegt über dem Kartenbereich':'Top lies above the chart range',
'Einzelne, nicht eingebettete Cb (ISOL CB) erscheinen auf der WAFC-SWC nicht. Jetstreams werden dort ab 80 kt im Kern eingetragen.':'Isolated, non-embedded Cb (ISOL CB) do not appear on the WAFC SWC. Jet streams are shown there from 80 kt in the core.',
'GAFOR Schweiz':'GAFOR Switzerland','Lage':'Category','Sicht':'Visibility','Ceiling über Gelände':'Ceiling above terrain','Oscar, offen':'Oscar, open','ab 8 km':'8 km or more','ab 2000 ft':'2000 ft or more',
'Delta, schwierig':'Delta, difficult','ab 5 km':'5 km or more','ab 1500 ft':'1500 ft or more','Mike, kritisch':'Mike, marginal','ab 2 km':'2 km or more','ab 1000 ft':'1000 ft or more','X-ray, geschlossen':'X-ray, closed','unter 2 km':'below 2 km','unter 1000 ft':'below 1000 ft',
'ISA-Standardatmosphäre':'ISA standard atmosphere','Fläche':'Level','Höhe':'Altitude','Druck':'Pressure','Temperatur':'Temperature',
'Lernmodell mit einer erfundenen, typischen Wetterlage. Ersetzt kein offizielles Flugwetter-Briefing.':'Learning model with an invented but typical weather situation. It does not replace an official aviation weather briefing.',
'Quellen:':'Sources:','MeteoSchweiz Flugwetter-Info':'MeteoSwiss aviation weather info (in German)','meteoblue: Föhn':'meteoblue: foehn',', FAA Advisory Circular 00-24C (Gewitter).':', FAA Advisory Circular 00-24C (thunderstorms).'};
const A={'3D-Modell des Wettersystems':'3D model of the weather system','Menü':'Menu','Menü ausblenden, das Modell füllt dann die ganze Breite (Taste M)':'Hide the menu, the model then fills the whole width (key M)',
'Vollbild':'Full screen','Vollbild (Taste F)':'Full screen (key F)','Menü einblenden':'Show menu','Vorheriger Schritt':'Previous step','Nächster Schritt':'Next step'};
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while((n=w.nextNode())){const t=n.nodeValue.trim();if(t&&T[t]!=null)n.nodeValue=n.nodeValue.replace(t,()=>T[t]);}
document.querySelectorAll('[aria-label],[title]').forEach(e=>{for(const a of ['aria-label','title']){const v=e.getAttribute(a);if(v&&A[v]!=null)e.setAttribute(a,A[v]);}});
})();
