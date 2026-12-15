const B=['terrain','labels','scale'];
/* ---------- Central Europe: views, layers and labels in English ---------- */
const EUV={
 over:{t:'Übersicht',c:[0,3,0.5*K],o:[7*K,15*K,20*K],fit:11,topic:'uebersicht',show:B.concat(['isobars','wind','low','high','fronts','wfc','cfc','cb','foehn','jet','tropo'])},
 tief:{t:'Tief & Fronten',c:[-1.8*K,2,-1.6*K],o:[3*K,17*K,11.5*K],topic:'tief',show:B.concat(['isobars','wind','low','fronts','wfc','cfc'])},
 kf:{t:'Querschnitt Kaltfront',ex:0.8,c:[-4*K,6,0],o:[0,1.4,13],topic:'kaltfront',sec:['ns',0],show:B.concat(['isobars','fronts','surf','cfc','fzl','jet','tropo'])},
 wf:{t:'Querschnitt Warmfront',ex:0.8,c:[5.76*K,6,-2.11*K],o:[9.44,1.4,8.94],sh:2.4,topic:'warmfront',sec:['wf'],show:B.concat(['isobars','fronts','surf','wfc','fzl','jet','tropo'])},
 cb:{t:'Gewitter',c:[-0.9*K,5.5,0.9*K],o:[-3.6,2.2,10.4],topic:'gewitter',show:B.concat(['isobars','fronts','cb','tropo'])},
 foehn:{t:'Föhn-Querschnitt',ex:0.8,c:[3.1*K,3.2,ridgeZ(3.2*K)-0.74],o:[9.5,1.4,0.3],topic:'foehn',sec:['we',3.2*K],show:B.concat(['isobars','foehn'])},
 hoch:{t:'Hoch & Inversion',c:[-10.4*K+1,1.5,6.6*K-1.2],o:[6.5,6,8],topic:'hoch',show:B.concat(['isobars','wind','high'])},
 jet:{t:'Jetstream & Tropopause',c:[-1.5*K,9,-1.5*K],o:[10*K,8*K,15*K],topic:'jet',show:B.concat(['fronts','surf','jet','tropo'])},
 karte:{t:'Bodenkarte',c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'wind',show:['terrain','labels','isobars','fronts','wind','low','high']},
 skala:{t:'Höhenskala',c:[-XW+2.6,6.2,-ZW+0.6],o:[3.2,1.1,10.5],topic:'isa',show:B.concat(['isobars','tropo'])},
 nebel:{t:'Hochnebel',c:[10.6*K-1.6,1.0,-4.6*K+1.2],o:[-3.6,2.6,6.2],topic:'hoch',show:B.concat(['isobars','high'])}
};
/* layers: [key, name, description, topic, colour, on at the start, part of the cloud volume] */
const EUL=[
 ['Druck und Wind',[['isobars','Isobaren, Hoch und Tief','Bodendruck alle 4 hPa','wind','#f4f8ff'],['wind','Bodenwind','Strömung um Hoch und Tief','wind','#ffd23f']]],
 ['Druckgebilde',[['low','Tiefdruckgebiet','Konvergenz, Hebung, Divergenz','tief','#ff6b35'],['high','Hochdruckgebiet','Absinken, Inversion, Hochnebel','hoch','#3a86ff',true,true]]],
 ['Fronten',[['fronts','Frontlinien am Boden','Warm-, Kalt- und Okklusionsfront','warmfront','#e3342f'],['surf','Frontflächen in 3D','Aufgleitfläche und Kaltluftkeil','kaltfront','#2259d6',false,false],['wfc','Warmfront- und Okklusionswolken','Ci, Cs, As, Ns, Kommawolke, St','warmfront','#e4e9ee',true,true],['cfc','Kaltfrontwolken','Cb-Linie, Schauer auf der Rückseite','kaltfront','#9aa6b4',true,true]]],
 ['Gewitter und Gebirge',[['cb','Gewitterzelle (Cb)','Multizelle mit Auf- und Abwinden','gewitter','#7b8aa0',true,true],['foehn','Föhn und Leewellen','Stau, Föhnmauer, Lenticularis, Rotor','foehn','#e8891c',true,true]]],
 ['Höhe',[['jet','Jetstream und CAT','Isotachen 60, 100 und 140 kt','jet','#ff9f1c'],['tropo','Tropopause','Höhe, Bruch und Falte','tropo','#9b7be0'],['fzl','Nullgradgrenze und Vereisung','0 °C, −20 °C, gefrierender Regen','nullgrad','#1fb6d9',false,false],['scale','Höhenskala FL und hPa','ISA-Flugflächen, im Schnitt am Bildrand','isa','#e9eef5']]],
 ['Grundlage',[['terrain','Gelände','Relief mit Alpen, Atlantik und Mittelmeer','uebersicht','#7ba05b'],['labels','Beschriftungen','Namen und Werte im Modell',null,'#ffffff']]]
];

if(EN){
  const vt={over:'Overview',tief:'Low & fronts',kf:'Cold front cross-section',wf:'Warm front cross-section',cb:'Thunderstorm',foehn:'Foehn cross-section',hoch:'High & inversion',jet:'Jet stream & tropopause',karte:'Surface chart',skala:'Altitude scale',nebel:'Low stratus'};
  for(const k in vt)EUV[k].t=vt[k];
  const lg=['Pressure and wind','Pressure systems','Fronts','Thunderstorms and mountains','Upper air','Basics'],
    ly={isobars:['Isobars, highs and lows','Surface pressure every 4 hPa'],wind:['Surface wind','Flow around highs and lows'],
      low:['Low-pressure area','Convergence, lifting, divergence'],high:['High-pressure area','Subsidence, inversion, low stratus'],
      fronts:['Surface fronts','Warm, cold and occluded front'],surf:['Frontal surfaces in 3D','Warm front surface and cold air wedge'],
      wfc:['Warm front and occlusion clouds','Ci, Cs, As, Ns, comma cloud, St'],cfc:['Cold front clouds','Cb line, showers behind the front'],
      cb:['Thunderstorm cell (Cb)','Multicell with updraughts and downdraughts'],foehn:['Foehn and lee waves','Stau, foehn wall, lenticularis, rotor'],
      jet:['Jet stream and CAT','Isotachs 60, 100 and 140 kt'],tropo:['Tropopause','Height, break and fold'],
      fzl:['Freezing level and icing','0 °C, −20 °C, freezing rain'],scale:['Altitude scale FL and hPa','ISA flight levels, at the edge in cross-sections'],
      terrain:['Terrain','Relief with Alps, Atlantic and Mediterranean'],labels:['Labels','Names and values in the model']};
  EUL.forEach((g,i)=>{g[0]=lg[i]||g[0];g[1].forEach(it=>{const e=ly[it[0]];if(e){it[1]=e[0];it[2]=e[1];}});});
}
/* labels in the model: German text -> English */
Object.assign(LBL_EN,{'Alpen':'Alps','Atlantik':'Atlantic','Mittelmeer':'Mediterranean','Mittelland':'Swiss Plateau',
 'Warmfront':'Warm front','Kaltfront':'Cold front','Okklusion':'Occlusion','Okklusionspunkt':'Triple point','Warmsektor':'Warm sector',
 'Warmfrontfläche 1:150':'Warm front surface 1:150','Kaltluftkeil 1:80':'Cold air wedge 1:80',
 'Ns, Landregen':'Ns, steady rain','Cb-Linie':'Cb line','Rückseite: Cu, Schauer':'Behind the front: Cu, showers','Kommawolke':'Comma cloud','St und Niesel':'St and drizzle',
 'Aufsteigende Luft':'Rising air','Konvergenz am Boden':'Convergence at the surface','Divergenz in der Höhe':'Divergence aloft',
 'Absinkende Luft':'Sinking air','Sc-Decke und Dunst':'Sc deck and haze','Hochnebel unter Inversion':'Low stratus under the inversion',
 'Gewitterzelle (Cb)':'Thunderstorm cell (Cb)','Amboss':'Anvil','Overshooting Top':'Overshooting top','Cumulusstadium (TCU)':'Cumulus stage (TCU)','Auflösungsstadium':'Dissipating stage',
 'Böenfront':'Gust front','Aufwind':'Updraught','Hagel unter dem Amboss':'Hail under the anvil','Vereisung 0 bis −20 °C':'Icing 0 to −20 °C',
 'Südföhn über den Alpen':'South foehn over the Alps','Stau und Niederschlag':'Stau: upslope cloud and rain','Föhnmauer':'Foehn wall','Föhnfenster':'Foehn gap',
 'Polarfrontjet · FL300 · 160 kt':'Polar front jet · FL300 · 160 kt','Subtropenjet · FL380':'Subtropical jet · FL380',
 'Tropopausenbruch':'Tropopause break','Stratosphäre':'Stratosphere','Troposphäre':'Troposphere',
 'Gefrierender Regen (FZRA)':'Freezing rain (FZRA)','Gefrierender Regen':'Freezing rain','Kaltluft':'Cold air','Warmluft':'Warm air','Jetstream':'Jet stream'});
