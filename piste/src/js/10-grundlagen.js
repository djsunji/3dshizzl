{
const $=s=>document.querySelector(s);
const fail=m=>{const l=$('#load');if(l)l.textContent=m};
if(!window.THREE||!THREE.OrbitControls){fail('The graphics library could not be loaded. Please reload the page.')}else try{
const T=THREE,D2R=Math.PI/180,TAN3=Math.tan(3*D2R),FT=.3048;
const RL=3000,TX=1800,PT=182.5,PAPIX=330,GSX=330,HA=1.0;
let HOLD=90;
const PA=[3.5,3+10/60,2+50/60,2.5];
const C={w:0xfff0c8,y:0xffaa1e,r:0xff2b18,g:0x20ff6e,b:0x3c78ff,f:0xe6eeff};
const CN={[C.w]:'white',[C.y]:'yellow',[C.r]:'red',[C.g]:'green',[C.b]:'blue',[C.f]:'white flashing'};
const css=n=>'#'+n.toString(16).padStart(6,'0');
const fmt=n=>Math.round(n).toLocaleString('en-GB');
const ang=a=>{const d=Math.floor(a+1e-6),m=Math.round((a-d)*60);return d+'°'+(m?String(m).padStart(2,'0')+'′':'')};
const st={W:45,mode:'night',cat:'cat3',ver:{npa:'simple',cat1:'icao1',cat2:'icao23',cat3:'icao23'},rlls:false,real:true,vis:{}};

/* Kategorien: jede verlangt ihre eigene Pisten- und Rollwegbefeuerung (ICAO Annex 14, Band I) und erlaubt bestimmte Anflugbefeuerungen */
const CATS={
 npa:{n:'Non-precision approach',s:'NPA',v:['simple','malsf','odals','none']},
 cat1:{n:'Precision approach CAT I',s:'CAT I',v:['icao1','calvert','malsr','alsf1']},
 cat2:{n:'Precision approach CAT II',s:'CAT II',v:['icao23','calvert23','alsf2']},
 cat3:{n:'Precision approach CAT III',s:'CAT III',v:['icao23','calvert23','alsf2']}};
const ALSK=()=>st.ver[st.cat];
/* cl: Abstand der Mittellinienfeuer (0 = keine), tdz: Abstand der Aufsetzzonen-Barretten, clw: Breite der Mittellinienmarkierung, hold: Rollhalt ab Pistenachse */
function RC(){const c=st.cat,P=c==='cat2'||c==='cat3';
 return{P,cl:P?15:c==='cat1'&&st.W>50?30:0,tdz:c==='cat3'?30:c==='cat2'?60:0,wing:c!=='npa',stop:P,tcl:P,clw:P?.9:.45,hold:c==='npa'?75:90,sign:'09-27'+(P?'  '+CATS[c].s:'')}}

/* Anflugbefeuerungen. B: Barretten {id,x,zs,c,nm}, S: Blitzfeuer [x,z] von aussen nach innen, G: Blitzgruppen, per: Takt in s */
const row=(n,sp)=>Array.from({length:n},(_,i)=>+((i-(n-1)/2)*sp).toFixed(3));
const seq=(a,b,s)=>{const o=[];for(let v=a;s>0?v<=b+1e-6:v>=b-1e-6;v+=s)o.push(+v.toFixed(3));return o};
function bar2(B,id,x,zs,c,nm){B.push({id,x,zs,c,nm},{id,x,zs:zs.map(z=>-z),c,nm})}
/* Calvert-Querbalken: die Enden liegen auf zwei Linien, die sich 300 m nach der Schwelle auf der Achse treffen */
function calv(B,d){const hw=15*(d+300)/600,n=Math.round((hw-2.25)/2.25)+1;bar2(B,'a_bar',-d,Array.from({length:n},(_,i)=>+(2.25+i*(hw-2.25)/(n-1)).toFixed(2)),C.w,'Crossbar '+d+' m')}
const NOSFL='Not installed: flashing lights belong to barrettes';
const ALS={
 icao23:{n:'ICAO barrettes',d:{a_cl:'Barrettes of 5 lights (4 m) every 30 m out to 900 m',a_bar:'Crossbars at 150 m (fills the gaps) and at 300 m (± 15 m)',a_side:'Red side rows in the inner 270 m, gauge 18 m',a_sfl:'Sequenced flashing lights from 900 to 330 m, twice per second'},
  f(){const B=[],S=[];for(const x of seq(30,900,30))B.push({id:'a_cl',x:-x,zs:row(5,1.05),c:C.w});
   bar2(B,'a_bar',-300,seq(3,15,1.5),C.w,'Crossbar 300 m');bar2(B,'a_bar',-150,[4.35,6.6],C.w,'Crossbar 150 m');
   for(const x of seq(30,270,30))bar2(B,'a_side',-x,[9,10.5,12],C.r,'Red side row');
   for(const x of seq(900,330,-30))S.push([-x,0]);
   return{B,S,per:.5,L:[['Crossbar 300 m',-300,18,17],['Crossbar 150 m',-150,18,-17],['Red side rows 30–270 m',-90,26,24],['Start of approach lighting 900 m',-900,24,0]]}}},
 calvert23:{n:'ICAO distance-coded (Calvert)',d:{a_cl:'Inner 300 m barrettes of 5 lights, then 2 and 3 single lights every 30 m out to 900 m',a_bar:'At 150 m (fills the gaps) and 300 m (± 15 m), plus 450, 600 and 750 m',a_side:'Red side rows in the inner 270 m, gauge 18 m',a_sfl:NOSFL},
  f(){const B=[];for(const x of seq(30,900,30))B.push({id:'a_cl',x:-x,zs:x<=300?row(5,1.05):row(x<=600?2:3,1.2),c:C.w});
   bar2(B,'a_bar',-150,[4.35,6.6],C.w,'Crossbar 150 m');bar2(B,'a_bar',-300,seq(3,15,1.5),C.w,'Crossbar 300 m');for(const d of[450,600,750])calv(B,d);
   for(const x of seq(30,270,30))bar2(B,'a_side',-x,[9,10.5,12],C.r,'Red side row');
   return{B,S:[],per:1,L:[['Crossbar 300 m',-300,18,17],['Red side rows 30–270 m',-90,26,24],['2 single lights',-450,14,0],['3 single lights',-750,14,0],['Start of approach lighting 900 m',-900,24,0]]}}},
 alsf2:{n:'FAA ALSF-2',d:{a_cl:'Barrettes of 5 lights every 100 ft (30 m) out to 2400 ft (730 m)',a_bar:'1000 ft bar (300 m) and 500 ft bar (150 m)',a_side:'Red side rows 100–900 ft, inner edge 36 ft (11 m) from the centreline',a_sfl:'15 flashing lights from 2400 to 1000 ft, twice per second'},
  f(){const B=[],S=[];for(let s=1;s<=24;s++)B.push({id:'a_cl',x:-s*100*FT,zs:row(5,1.07),c:C.w});
   bar2(B,'a_bar',-1000*FT,seq(0,7,1).map(i=>+(4.57+i*1.524).toFixed(2)),C.w,'1000 ft bar');bar2(B,'a_bar',-500*FT,[4.27,5.79,7.32,8.84],C.w,'500 ft bar');
   for(let s=1;s<=9;s++)bar2(B,'a_side',-s*100*FT,[10.97,12.5,14.02],C.r,'Red side row');
   for(let s=24;s>=10;s--)S.push([-s*100*FT,0]);
   return{B,S,per:.5,L:[['1000 ft bar',-1000*FT,18,17],['500 ft bar',-500*FT,18,-17],['Start 2400 ft (730 m)',-2400*FT,24,0]]}}},
 icao1:{n:'ICAO barrettes',d:{a_cl:'Barrettes of 5 lights (4 m) every 30 m out to 900 m',a_bar:'30 m crossbar at 300 m',a_side:'Not installed for CAT I',a_sfl:'One flashing light at each barrette, 900 to 30 m, twice per second'},
  f(){const B=[],S=[];for(const x of seq(30,900,30))B.push({id:'a_cl',x:-x,zs:row(5,1.05),c:C.w});
   bar2(B,'a_bar',-300,seq(3,15,1.5),C.w,'Crossbar 300 m');for(const x of seq(900,30,-30))S.push([-x,0]);
   return{B,S,per:.5,L:[['Crossbar 300 m',-300,18,17],['Start of approach lighting 900 m',-900,24,0]]}}},
 calvert:{n:'ICAO distance-coded (Calvert)',d:{a_cl:'Single lights every 30 m: 1 to 300 m, 2 to 600 m, 3 to 900 m',a_bar:'5 crossbars at 150 to 750 m, wider further out (22.5 to 52.5 m)',a_side:'Not installed for CAT I',a_sfl:NOSFL},
  f(){const B=[];for(const x of seq(30,900,30))B.push({id:'a_cl',x:-x,zs:row(x<=300?1:x<=600?2:3,1.2),c:C.w});
   for(const d of[150,300,450,600,750])calv(B,d);
   return{B,S:[],per:1,L:[['1 light',-150,14,0],['2 lights',-450,14,0],['3 lights',-750,14,0],['5 crossbars, wider further out',-600,26,34],['Start of approach lighting 900 m',-900,24,0]]}}},
 malsr:{n:'FAA MALSR',d:{a_cl:'7 barrettes of 5 lights every 200 ft (60 m) out to 1400 ft (430 m)',a_bar:'1000 ft bar: 2 × 5 lights, inner edge 23 ft (7 m) from the centreline',a_side:'Not installed',a_sfl:'RAIL: 5 flashing lights from 2400 to 1600 ft, twice per second'},
  f(){const B=[],S=[];for(let s=2;s<=14;s+=2)B.push({id:'a_cl',x:-s*100*FT,zs:row(5,.76),c:C.w});
   bar2(B,'a_bar',-1000*FT,[7,7.76,8.53,9.29,10.06],C.w,'1000 ft bar');for(let s=24;s>=16;s-=2)S.push([-s*100*FT,0]);
   return{B,S,per:.5,L:[['1000 ft bar',-1000*FT,18,17],['RAIL 1600–2400 ft',-2000*FT,20,0]]}}},
 alsf1:{n:'FAA ALSF-1',d:{a_cl:'Barrettes of 5 lights every 100 ft (30 m) out to 2400 ft (730 m)',a_bar:'1000 ft bar (300 m), 2 × 8 lights',a_side:'Red terminating bar at 200 ft and pre-threshold bar at 100 ft',a_sfl:'15 flashing lights from 2400 to 1000 ft, twice per second'},
  f(){const B=[],S=[];for(let s=1;s<=24;s++)B.push({id:'a_cl',x:-s*100*FT,zs:row(5,1.07),c:C.w});
   bar2(B,'a_bar',-1000*FT,seq(0,7,1).map(i=>+(4.57+i*1.524).toFixed(2)),C.w,'1000 ft bar');
   bar2(B,'a_side',-200*FT,[4.57,6.1,7.62],C.r,'Terminating bar');bar2(B,'a_side',-100*FT,seq(0,4,1).map(i=>+(22.86+i*1.07).toFixed(2)),C.r,'Pre-threshold bar');
   for(let s=24;s>=10;s--)S.push([-s*100*FT,0]);
   return{B,S,per:.5,L:[['1000 ft bar',-1000*FT,18,17],['Terminating Bar 200 ft',-200*FT,16,-14],['Pre-Threshold Bar 100 ft',-100*FT,22,30],['Start 2400 ft (730 m)',-2400*FT,24,0]]}}},
 simple:{n:'ICAO simple (420 m)',d:{a_cl:'Single lights every 60 m from 60 to 420 m',a_bar:'30 m crossbar at 300 m, lights every 2.7 m',a_side:'Not installed',a_sfl:'Not installed'},
  f(){const B=[];for(const x of seq(60,420,60))B.push({id:'a_cl',x:-x,zs:[0],c:C.w});
   bar2(B,'a_bar',-300,seq(1.35,14.85,2.7),C.w,'Crossbar 300 m');
   return{B,S:[],per:1,L:[['Crossbar 300 m',-300,18,17],['End 420 m',-420,18,0]]}}},
 malsf:{n:'FAA MALSF',d:{a_cl:'7 barrettes of 5 lights every 200 ft (60 m) out to 1400 ft (430 m)',a_bar:'1000 ft bar: 2 × 5 lights',a_side:'Not installed',a_sfl:'3 flashing lights on the outermost barrettes (1400 to 1000 ft)'},
  f(){const B=[],S=[];for(let s=2;s<=14;s+=2)B.push({id:'a_cl',x:-s*100*FT,zs:row(5,.76),c:C.w});
   bar2(B,'a_bar',-1000*FT,[7,7.76,8.53,9.29,10.06],C.w,'1000 ft bar');for(const s of[14,12,10])S.push([-s*100*FT,0]);
   return{B,S,per:.5,L:[['1000 ft bar',-1000*FT,18,17],['Flashing lights 1000–1400 ft',-1200*FT,20,0]]}}},
 odals:{n:'FAA ODALS',d:{a_cl:'Not installed',a_bar:'Not installed',a_side:'Not installed',a_sfl:'7 omnidirectional flashing lights: 5 on the centreline (1500 to 300 ft), then 2 at the threshold'},
  f(H){const S=[];for(const s of[15,12,9,6,3])S.push([-s*100*FT,0]);S.push([0,H+40*FT],[0,-(H+40*FT)]);
   return{B:[],S,G:[[0],[1],[2],[3],[4],[5,6]],per:1,omni:1,L:[['ODALS 300–1500 ft',-900*FT,20,0]]}}},
 none:{n:'No approach lighting',d:{a_cl:'Not installed',a_bar:'Not installed',a_side:'Not installed',a_sfl:'Not installed'},f(){return{B:[],S:[],per:1,L:[]}}}};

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
