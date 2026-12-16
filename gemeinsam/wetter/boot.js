/* language: English, German only with #de in the address; English replaces the static German texts of the page before the 3D library loads */
(()=>{const h=location.hash.slice(1).split(',');const l=h.includes('de')?'de':'en';/* English by default (ATPLReady, 11.12.2026); German only with #de in the address */
window.WX_LANG=l;document.documentElement.lang=l==='en'?'en':'de-CH';
document.querySelectorAll('.langsw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l?'true':'false'));
if(l!=='en')return;
const T={'Lektionen':'Lessons',
'Lektionen zum Fach 050 Meteorologie der ATPL-Theorie (EASA). Jede Lektion führt Schritt für Schritt durchs Modell und endet mit Prüfungsfragen.':'Lessons for subject 050 Meteorology of the ATPL theory (EASA). Each lesson takes you step by step through the model and ends with exam questions.',
'Erklärungen zu jedem Phänomen mit Gefahren, Faustregeln und Codes. Ein Klick fliegt zur passenden Ansicht.':'Explanations of every phenomenon with hazards, rules of thumb and codes. A click flies to the matching view.',
'Blende die Phänomene einzeln ein und aus. Ein Klick im Modell auf Wolken, Fronten, Pfeile oder Namen öffnet die fliegerischen Details.':'Show and hide the phenomena one by one. Clicking on clouds, fronts, arrows or names in the model opens the aviation details.',
'Alles einblenden':'Show all',
'Alles ausblenden':'Hide all',
'Höhenüberhöhung':'Vertical exaggeration',
'50-fach':'50×',
'Querschnitt':'Cross-section',
'Kein Schnitt':'No cross-section',
'Lage des Schnitts':'Position of the section',
'Szene':'Scene',
'Realistische Wolken':'Realistic clouds',
'Volumenwolken mit Sonnenlicht, Eigenschatten und Wolkenschatten am Boden':'Volumetric clouds with sunlight, self-shadowing and cloud shadows on the ground',
'Ansicht zurücksetzen':'Reset view',
'Wolken':'Clouds',
'Wolke':'Cloud',
'Lage':'Category',
'Höhe':'Altitude'};
/* texts of the app (legend, sources, animation): filled in by build.js */
Object.assign(T,/*TEXTE*/);
const A={'3D-Modell des Wettersystems':'3D model of the weather system','Menü':'Menu','Menü ausblenden, das Modell füllt dann die ganze Breite (Taste M)':'Hide the menu, the model then fills the whole width (key M)',
'Vollbild':'Full screen','Vollbild (Taste F)':'Full screen (key F)','Menü einblenden':'Show menu','Vorheriger Schritt':'Previous step','Nächster Schritt':'Next step','Szene':'Scene','Lebenslauf abspielen':'Play the life cycle','Zeitpunkt im Lebenslauf':'Time in the life cycle'};
const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
while((n=w.nextNode())){const t=n.nodeValue.trim();if(t&&T[t]!=null)n.nodeValue=n.nodeValue.replace(t,()=>T[t]);}
document.querySelectorAll('[aria-label],[title]').forEach(e=>{for(const a of ['aria-label','title']){const v=e.getAttribute(a);if(v&&A[v]!=null)e.setAttribute(a,A[v]);}});
})();
