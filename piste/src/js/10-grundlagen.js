{
const $=s=>document.querySelector(s);
const fail=m=>{const l=$('#load');if(l)l.textContent=m};
if(!window.THREE||!THREE.OrbitControls){fail('Die 3D-Bibliothek konnte nicht geladen werden. Bitte Seite neu laden.')}else try{
const T=THREE,D2R=Math.PI/180,TAN3=Math.tan(3*D2R),FT=.3048;
const RL=3000,TX=1800,PT=182.5,PAPIX=330,GSX=330,HA=1.0;
let HOLD=90;
const PA=[3.5,3+10/60,2+50/60,2.5];
const C={w:0xfff0c8,y:0xffaa1e,r:0xff2b18,g:0x20ff6e,b:0x3c78ff,f:0xe6eeff};
const CN={[C.w]:'weiss',[C.y]:'gelb',[C.r]:'rot',[C.g]:'grün',[C.b]:'blau',[C.f]:'weiss blitzend'};
const css=n=>'#'+n.toString(16).padStart(6,'0');
const fmt=n=>Math.round(n).toLocaleString('de-CH');
const ang=a=>{const d=Math.floor(a+1e-6),m=Math.round((a-d)*60);return d+'°'+(m?String(m).padStart(2,'0')+'′':'')};
const st={W:45,mode:'night',cat:'cat3',ver:{npa:'simple',cat1:'icao1',cat2:'icao23',cat3:'icao23'},rlls:false,real:true,vis:{}};

/* Kategorien: jede verlangt ihre eigene Pisten- und Rollwegbefeuerung (ICAO Annex 14, Band I) und erlaubt bestimmte Anflugbefeuerungen */
const CATS={
 npa:{n:'Nicht-Präzisionsanflug',s:'NPA',v:['simple','malsf','odals','none']},
 cat1:{n:'Präzisionsanflug CAT I',s:'CAT I',v:['icao1','calvert','malsr','alsf1']},
 cat2:{n:'Präzisionsanflug CAT II',s:'CAT II',v:['icao23','calvert23','alsf2']},
 cat3:{n:'Präzisionsanflug CAT III',s:'CAT III',v:['icao23','calvert23','alsf2']}};
const ALSK=()=>st.ver[st.cat];
/* cl: Abstand der Mittellinienfeuer (0 = keine), tdz: Abstand der Aufsetzzonen-Barretten, clw: Breite der Mittellinienmarkierung, hold: Rollhalt ab Pistenachse */
function RC(){const c=st.cat,P=c==='cat2'||c==='cat3';
 return{P,cl:P?15:c==='cat1'&&st.W>50?30:0,tdz:c==='cat3'?30:c==='cat2'?60:0,wing:c!=='npa',stop:P,tcl:P,clw:P?.9:.45,hold:c==='npa'?75:90,sign:'09-27'+(P?'  '+CATS[c].s:'')}}

/* Anflugbefeuerungen. B: Barretten {id,x,zs,c,nm}, S: Blitzfeuer [x,z] von aussen nach innen, G: Blitzgruppen, per: Takt in s */
const row=(n,sp)=>Array.from({length:n},(_,i)=>+((i-(n-1)/2)*sp).toFixed(3));
const seq=(a,b,s)=>{const o=[];for(let v=a;s>0?v<=b+1e-6:v>=b-1e-6;v+=s)o.push(+v.toFixed(3));return o};
function bar2(B,id,x,zs,c,nm){B.push({id,x,zs,c,nm},{id,x,zs:zs.map(z=>-z),c,nm})}
/* Calvert-Querbalken: die Enden liegen auf zwei Linien, die sich 300 m nach der Schwelle auf der Achse treffen */
function calv(B,d){const hw=15*(d+300)/600,n=Math.round((hw-2.25)/2.25)+1;bar2(B,'a_bar',-d,Array.from({length:n},(_,i)=>+(2.25+i*(hw-2.25)/(n-1)).toFixed(2)),C.w,'Querbalken '+d+' m')}
const NOSFL='Nicht vorhanden: Blitzfeuer gehören zu Barretten';
const ALS={
 icao23:{n:'ICAO Barretten',d:{a_cl:'Barretten à 5 Feuer (4 m) alle 30 m bis 900 m',a_bar:'Querbalken bei 150 m (füllt die Lücken) und bei 300 m (± 15 m)',a_side:'Rote Seitenreihen in den inneren 270 m, Spurweite 18 m',a_sfl:'Lauffeuer von 900 bis 330 m, 2× pro Sekunde'},
  f(){const B=[],S=[];for(const x of seq(30,900,30))B.push({id:'a_cl',x:-x,zs:row(5,1.05),c:C.w});
   bar2(B,'a_bar',-300,seq(3,15,1.5),C.w,'Querbalken 300 m');bar2(B,'a_bar',-150,[4.35,6.6],C.w,'Querbalken 150 m');
   for(const x of seq(30,270,30))bar2(B,'a_side',-x,[9,10.5,12],C.r,'Rote Seitenreihe');
   for(const x of seq(900,330,-30))S.push([-x,0]);
   return{B,S,per:.5,L:[['Querbalken 300 m',-300,18,17],['Querbalken 150 m',-150,18,-17],['Rote Seitenreihen 30–270 m',-90,26,24],['Beginn Anflugbefeuerung 900 m',-900,24,0]]}}},
 calvert23:{n:'ICAO Distanzcode (Calvert)',d:{a_cl:'Innere 300 m Barretten à 5 Feuer, danach 2 und 3 Einzelfeuer alle 30 m bis 900 m',a_bar:'Bei 150 m (füllt die Lücken) und 300 m (± 15 m), dazu 450, 600 und 750 m',a_side:'Rote Seitenreihen in den inneren 270 m, Spurweite 18 m',a_sfl:NOSFL},
  f(){const B=[];for(const x of seq(30,900,30))B.push({id:'a_cl',x:-x,zs:x<=300?row(5,1.05):row(x<=600?2:3,1.2),c:C.w});
   bar2(B,'a_bar',-150,[4.35,6.6],C.w,'Querbalken 150 m');bar2(B,'a_bar',-300,seq(3,15,1.5),C.w,'Querbalken 300 m');for(const d of[450,600,750])calv(B,d);
   for(const x of seq(30,270,30))bar2(B,'a_side',-x,[9,10.5,12],C.r,'Rote Seitenreihe');
   return{B,S:[],per:1,L:[['Querbalken 300 m',-300,18,17],['Rote Seitenreihen 30–270 m',-90,26,24],['2 Einzelfeuer',-450,14,0],['3 Einzelfeuer',-750,14,0],['Beginn Anflugbefeuerung 900 m',-900,24,0]]}}},
 alsf2:{n:'FAA ALSF-2',d:{a_cl:'Barretten à 5 Feuer alle 100 ft (30 m) bis 2400 ft (730 m)',a_bar:'1000-ft-Balken (300 m) und 500-ft-Balken (150 m)',a_side:'Rote Seitenreihen 100–900 ft, innen 36 ft (11 m) von der Achse',a_sfl:'15 Blitzfeuer von 2400 bis 1000 ft, 2× pro Sekunde'},
  f(){const B=[],S=[];for(let s=1;s<=24;s++)B.push({id:'a_cl',x:-s*100*FT,zs:row(5,1.07),c:C.w});
   bar2(B,'a_bar',-1000*FT,seq(0,7,1).map(i=>+(4.57+i*1.524).toFixed(2)),C.w,'1000-ft-Balken');bar2(B,'a_bar',-500*FT,[4.27,5.79,7.32,8.84],C.w,'500-ft-Balken');
   for(let s=1;s<=9;s++)bar2(B,'a_side',-s*100*FT,[10.97,12.5,14.02],C.r,'Rote Seitenreihe');
   for(let s=24;s>=10;s--)S.push([-s*100*FT,0]);
   return{B,S,per:.5,L:[['1000-ft-Balken',-1000*FT,18,17],['500-ft-Balken',-500*FT,18,-17],['Beginn 2400 ft (730 m)',-2400*FT,24,0]]}}},
 icao1:{n:'ICAO Barretten',d:{a_cl:'Barretten à 5 Feuer (4 m) alle 30 m bis 900 m',a_bar:'Querbalken 30 m bei 300 m',a_side:'Bei CAT I nicht vorhanden',a_sfl:'An jeder Barrette ein Blitzfeuer, 900 bis 30 m, 2× pro Sekunde'},
  f(){const B=[],S=[];for(const x of seq(30,900,30))B.push({id:'a_cl',x:-x,zs:row(5,1.05),c:C.w});
   bar2(B,'a_bar',-300,seq(3,15,1.5),C.w,'Querbalken 300 m');for(const x of seq(900,30,-30))S.push([-x,0]);
   return{B,S,per:.5,L:[['Querbalken 300 m',-300,18,17],['Beginn Anflugbefeuerung 900 m',-900,24,0]]}}},
 calvert:{n:'ICAO Distanzcode (Calvert)',d:{a_cl:'Einzelfeuer alle 30 m: 1 bis 300 m, 2 bis 600 m, 3 bis 900 m',a_bar:'5 Querbalken bei 150 bis 750 m, nach aussen breiter (22,5 bis 52,5 m)',a_side:'Bei CAT I nicht vorhanden',a_sfl:NOSFL},
  f(){const B=[];for(const x of seq(30,900,30))B.push({id:'a_cl',x:-x,zs:row(x<=300?1:x<=600?2:3,1.2),c:C.w});
   for(const d of[150,300,450,600,750])calv(B,d);
   return{B,S:[],per:1,L:[['1 Feuer',-150,14,0],['2 Feuer',-450,14,0],['3 Feuer',-750,14,0],['5 Querbalken, nach aussen breiter',-600,26,34],['Beginn Anflugbefeuerung 900 m',-900,24,0]]}}},
 malsr:{n:'FAA MALSR',d:{a_cl:'7 Barretten à 5 Feuer alle 200 ft (60 m) bis 1400 ft (430 m)',a_bar:'1000-ft-Balken: 2 × 5 Feuer, innen 23 ft (7 m) von der Achse',a_side:'Nicht vorhanden',a_sfl:'RAIL: 5 Blitzfeuer von 2400 bis 1600 ft, 2× pro Sekunde'},
  f(){const B=[],S=[];for(let s=2;s<=14;s+=2)B.push({id:'a_cl',x:-s*100*FT,zs:row(5,.76),c:C.w});
   bar2(B,'a_bar',-1000*FT,[7,7.76,8.53,9.29,10.06],C.w,'1000-ft-Balken');for(let s=24;s>=16;s-=2)S.push([-s*100*FT,0]);
   return{B,S,per:.5,L:[['1000-ft-Balken',-1000*FT,18,17],['RAIL 1600–2400 ft',-2000*FT,20,0]]}}},
 alsf1:{n:'FAA ALSF-1',d:{a_cl:'Barretten à 5 Feuer alle 100 ft (30 m) bis 2400 ft (730 m)',a_bar:'1000-ft-Balken (300 m), 2 × 8 Feuer',a_side:'Rote Terminating Bar bei 200 ft und Pre-Threshold Bar bei 100 ft',a_sfl:'15 Blitzfeuer von 2400 bis 1000 ft, 2× pro Sekunde'},
  f(){const B=[],S=[];for(let s=1;s<=24;s++)B.push({id:'a_cl',x:-s*100*FT,zs:row(5,1.07),c:C.w});
   bar2(B,'a_bar',-1000*FT,seq(0,7,1).map(i=>+(4.57+i*1.524).toFixed(2)),C.w,'1000-ft-Balken');
   bar2(B,'a_side',-200*FT,[4.57,6.1,7.62],C.r,'Terminating Bar');bar2(B,'a_side',-100*FT,seq(0,4,1).map(i=>+(22.86+i*1.07).toFixed(2)),C.r,'Pre-Threshold Bar');
   for(let s=24;s>=10;s--)S.push([-s*100*FT,0]);
   return{B,S,per:.5,L:[['1000-ft-Balken',-1000*FT,18,17],['Terminating Bar 200 ft',-200*FT,16,-14],['Pre-Threshold Bar 100 ft',-100*FT,22,30],['Beginn 2400 ft (730 m)',-2400*FT,24,0]]}}},
 simple:{n:'ICAO einfach (420 m)',d:{a_cl:'Einzelfeuer alle 60 m von 60 bis 420 m',a_bar:'Querbalken 30 m bei 300 m, Feuer alle 2,7 m',a_side:'Nicht vorhanden',a_sfl:'Nicht vorhanden'},
  f(){const B=[];for(const x of seq(60,420,60))B.push({id:'a_cl',x:-x,zs:[0],c:C.w});
   bar2(B,'a_bar',-300,seq(1.35,14.85,2.7),C.w,'Querbalken 300 m');
   return{B,S:[],per:1,L:[['Querbalken 300 m',-300,18,17],['Ende 420 m',-420,18,0]]}}},
 malsf:{n:'FAA MALSF',d:{a_cl:'7 Barretten à 5 Feuer alle 200 ft (60 m) bis 1400 ft (430 m)',a_bar:'1000-ft-Balken: 2 × 5 Feuer',a_side:'Nicht vorhanden',a_sfl:'3 Blitzfeuer an den äussersten Barretten (1400 bis 1000 ft)'},
  f(){const B=[],S=[];for(let s=2;s<=14;s+=2)B.push({id:'a_cl',x:-s*100*FT,zs:row(5,.76),c:C.w});
   bar2(B,'a_bar',-1000*FT,[7,7.76,8.53,9.29,10.06],C.w,'1000-ft-Balken');for(const s of[14,12,10])S.push([-s*100*FT,0]);
   return{B,S,per:.5,L:[['1000-ft-Balken',-1000*FT,18,17],['Blitzfeuer 1000–1400 ft',-1200*FT,20,0]]}}},
 odals:{n:'FAA ODALS',d:{a_cl:'Nicht vorhanden',a_bar:'Nicht vorhanden',a_side:'Nicht vorhanden',a_sfl:'7 Rundum-Blitzfeuer: 5 auf der Achse (1500 bis 300 ft), dann 2 an der Schwelle'},
  f(H){const S=[];for(const s of[15,12,9,6,3])S.push([-s*100*FT,0]);S.push([0,H+40*FT],[0,-(H+40*FT)]);
   return{B:[],S,G:[[0],[1],[2],[3],[4],[5,6]],per:1,omni:1,L:[['ODALS 300–1500 ft',-900*FT,20,0]]}}},
 none:{n:'Keine Anflugbefeuerung',d:{a_cl:'Nicht vorhanden',a_bar:'Nicht vorhanden',a_side:'Nicht vorhanden',a_sfl:'Nicht vorhanden'},f(){return{B:[],S:[],per:1,L:[]}}}};

/* Lead-in-Feuer (RLLS): gekrümmter Anflugweg. s = Weglänge ab der innersten Gruppe nach aussen; liefert Lage und Richtung nach aussen */
const LI={x0:-1300,ls:700,rc:3000,th:50*D2R,gs:[5200,3900,2600,1300,0],sp:1300};
function liAt(s){const {x0,ls,rc,th}=LI;if(s<=ls)return[x0-s,0,-1,0];
 const p=Math.min(s-ls,rc*th)/rc,dx=-Math.cos(p),dz=Math.sin(p),e=Math.max(0,s-ls-rc*th);
 return[x0-ls-rc*Math.sin(p)+dx*e,rc-rc*Math.cos(p)+dz*e,dx,dz]}
/* Funknavigation: Standorte in m (x längs der Piste ab Schwelle 09, z quer, + = Süden, rechts im Anflug 09).
   Localizer 300 m hinter dem Pistenende; Gleitwegantenne 120 m neben der Achse, 300 m nach der Schwelle (ILS-Bezugshöhe 15,7 m);
   DVOR/DME frei im Feld nördlich der Piste; NDB als Locator auf der Anfluggrundlinie. Frequenzen und Kennungen erfunden, Paare gültig */
const NAV={loc:{x:RL+300,z:0},gs:{x:300,z:120},vor:{x:600,z:-1600},ndb:{x:-3300,z:0}};
const CLT=299.792458,LAMB={loc:CLT/109.5,gs:CLT/332.6,vor:CLT/115.35,ndb:CLT/.375};
