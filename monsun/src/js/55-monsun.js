/* ---------- special scene: the South Asian monsoon through the year, 1 April to 31 December ---------- */
/* 1 unit = 200 km, map centred on 77° E 17° N, real coastlines (54-kueste.js). Onset and withdrawal dates after the normals
   of the India Meteorological Department (Kerala 1 June, Mumbai and Kolkata 11 June, Delhi 27 June, whole country 8 July,
   withdrawal from 17 September in the north-west to 15 October). Winds and pressure are smooth idealised fields. */
{
Object.assign(LBL_EN,{'Arabisches Meer':'Arabian Sea','Golf von Bengalen':'Bay of Bengal','Indischer Ozean':'Indian Ocean','Himalaya':'Himalayas','Tibet':'Tibet',
 'Westghats':'Western Ghats','Thar-Wüste':'Thar Desert','Dekkan':'Deccan','Gangesebene':'Ganges plain','Arabien':'Arabia','Somalia':'Somalia','Sri Lanka':'Sri Lanka',
 'Somali-Jet':'Somali jet','Tropischer Ostjet (TEJ)':'Tropical easterly jet (TEJ)','Subtropenjet':'Subtropical jet','Tibet-Hoch':'Tibetan high','Hitzetief':'Heat low',
 'Monsuntrog':'Monsoon trough','ITCZ':'ITCZ','Monsuntief':'Monsoon depression','Steigungsregen':'Orographic rain','Cherrapunji':'Cherrapunji',
 'Nordostmonsun':'North-east monsoon','Nebel in der Gangesebene':'Fog in the Ganges plain','Staub und Dunst':'Dust and haze','Monsungrenze':'Northern limit of the monsoon',
 'Rückzugslinie':'Withdrawal line','Südwestmonsun':'South-west monsoon',"Nor'wester (Gewitter)":"Nor'westers (thunderstorms)",'Auftrieb: kühles Wasser, Sc':'Upwelling: cool water, Sc',
 'Pause: Regen am Himalaya':'Break: rain along the Himalayas','Winterhoch':'Winter high','Onset-Wirbel':'Onset vortex','Westwindstörung':'Western disturbance','Regenschatten':'Rain shadow'});
const KM=200,LON0=77,LAT0=17,CX=111.32*Math.cos(LAT0*Math.PI/180)/KM,CZ=110.6/KM,TAU=6.2832;
const mx=lo=>(lo-LON0)*CX,mz=la=>-(la-LAT0)*CZ,lonOf=x=>LON0+x/CX,latOf=z=>LAT0-z/CZ;
/* ---- the year: monsoon strength, north-east monsoon, heat over land, trough, jets, special events (day of the year) ---- */
const MK=[[91,0],[130,0.1],[145,0.3],[152,0.6],[166,0.8],[189,1],[255,1],[272,0.65],[288,0.25],[300,0.05],[310,0]],
  NEK=[[91,0.35],[110,0.1],[125,0],[270,0],[288,0.4],[305,0.85],[320,1],[365,1]],
  HEATK=[[91,0.55],[120,0.9],[140,1],[160,0.9],[189,0.75],[230,0.6],[260,0.4],[290,0.15],[320,0]],
  TRK=[[91,3],[120,6],[140,9],[152,12],[166,17],[178,21],[189,23],[213,23.5],[224,25],[230,27],[240,27],[250,23],[262,22],[275,18],[288,12],[305,6],[319,3],[345,-2],[365,-4]],
  PMK=[[91,0.4],[115,0.9],[140,1],[155,0.5],[165,0]],DUSTK=[[91,0.45],[125,1],[150,0.9],[168,0.3],[180,0]],FOGK=[[320,0],[336,0.3],[350,0.9],[365,1]],
  STJK=[[91,28],[135,30.5],[150,36],[158,42],[262,42],[278,34],[290,29],[320,27.5],[365,27]],TEJK=[[91,0],[145,0.15],[160,0.7],[180,1],[250,1],[275,0.4],[290,0]],
  BRK=[[224,0],[229,1],[238,1],[243,0]],DEPK=[[204,0],[206,0.6],[209,1],[216,1],[220,0.5],[223,0]],NEMK=[[280,0],[295,1],[340,1],[365,0.6]],
  DEPT=[[205,89.5,19.5],[209,86.5,21.5],[213,83,22.8],[217,79.5,23.6],[221,76,24.5]],
  OVK=[[146,0],[149,0.6],[153,1],[157,0.7],[161,0]],OVT=[[146,73,10.5],[150,72.2,12],[154,71,13.8],[158,69.8,15.5],[162,68.5,17]],
  WDIK=[[342,0],[345,0.6],[349,1],[353,0.8],[357,0]];
/* normal onset and withdrawal (day of the year) at key places, interpolated in between */
const ONK=[[76.3,10,152],[75,13,155],[73,19,162],[72.8,21.5,165],[70,23,172],[71,27,189],[67,25,190],[74,31,185],[77,28.6,178],[81,27,172],[85,25.6,165],[88.4,22.5,162],
  [92,26,157],[94,22,154],[98,17,140],[96,20,148],[80.3,13,160],[82,17.5,162],[79,21,166],[83,22,163],[80.5,7,140],[91,23.7,158],[60,15,170],[88,13,150],[72,8,148],[63,24,192]],
  WDK=[[71,27,258],[67,25,258],[74,31,262],[77,28.6,268],[81,27,275],[85,25.6,280],[88.4,22.5,283],[92,26,285],[73,19,281],[79,21,280],[80.3,13,288],[76.3,10,290],
  [75,13,288],[82,17.5,286],[94,22,290],[98,17,295],[80.5,7,295],[63,24,255],[60,15,270],[88,13,292]];
const idw=(K,lo,la)=>{let s=0,w=0;for(const k of K){const dx=(lo-k[0])*0.95,dy=la-k[1],d=dx*dx+dy*dy+0.3,q=1/(d*d);s+=q*k[2];w+=q;}return s/w;};
const dayTxt=t=>{const M=EN?['January','February','March','April','May','June','July','August','September','October','November','December']:['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'],
  L=[31,28,31,30,31,30,31,31,30,31,30,31];let d=Math.round(t),m=0;while(m<11&&d>L[m]){d-=L[m];m++;}d=Math.max(1,d);return EN?`${d} ${M[m]}`:`${d}. ${M[m]}`;};
/* ---- relief (km): plateaus as soft polygons, ranges as ridges along polylines (lon, lat) ---- */
/*RELIEF{*/
const g2=(d,w)=>Math.exp(-(d/w)*(d/w));
const segD=(lo,la,P)=>{let b=1e9;for(let i=0;i<P.length-1;i++){const ax=P[i][0],ay=P[i][1],dx=P[i+1][0]-ax,dy=P[i+1][1]-ay,t=clamp(((lo-ax)*dx+(la-ay)*dy)/(dx*dx+dy*dy),0,1),ex=ax+dx*t-lo,ey=ay+dy*t-la;b=Math.min(b,ex*ex+ey*ey);}return Math.sqrt(b);};
const inPoly=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
/* a feature keeps its bounding box, so far points cost nothing */
const box=(P,m)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);}return [a-m,b+m,c-m,d+m];};
const POLY=(P,w)=>({P,C:P.concat([P[0]]),w,b:box(P,w*1.6)}),RID=(P,w)=>{let L=0;const A=[0];for(let i=1;i<P.length;i++){L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);A.push(L);}return {P,w,L,A,b:box(P,w*2.6)};};
const inB=(f,lo,la)=>lo>f.b[0]&&lo<f.b[1]&&la>f.b[2]&&la<f.b[3];
/* 0 outside, 1 inside, soft and slightly ragged at the edge */
const plat=(f,lo,la,e)=>{if(!inB(f,lo,la))return 0;const d=segD(lo,la,f.C)*(inPoly(lo,la,f.P)?1:-1);return smooth(-f.w,f.w,d+(e-0.5)*f.w*1.4);};
/* a range: highest along its middle, lower towards both ends, with a ragged edge */
const rid=(f,lo,la,e)=>{if(!inB(f,lo,la))return 0;const P=f.P;let b=1e9,bs=0;
  for(let i=0;i<P.length-1;i++){const ax=P[i][0],ay=P[i][1],dx=P[i+1][0]-ax,dy=P[i+1][1]-ay,l2=dx*dx+dy*dy,t=clamp(((lo-ax)*dx+(la-ay)*dy)/l2,0,1),ex=ax+dx*t-lo,ey=ay+dy*t-la,d=ex*ex+ey*ey;if(d<b){b=d;bs=f.A[i]+t*Math.sqrt(l2);}}
  const u=bs/f.L,tp=smooth(0,Math.min(0.3,1.2/f.L),u)*smooth(1,1-Math.min(0.3,1.2/f.L),u);return g2(Math.max(0,Math.sqrt(b)+(e-0.5)*f.w*0.9),f.w)*(0.35+0.65*tp);};
const blob=(lo,la,cx,cy,rx,ry)=>{const u=(lo-cx)/rx,v=(la-cy)/ry,q=u*u+v*v;return q>9?0:Math.exp(-q);};
const HIM=[[74.6,35.2],[75.5,34.3],[76.6,33.4],[77.6,32.4],[78.8,31.2],[80,30.4],[81.5,29.8],[83,29.2],[84.5,28.5],[86,28],[87.5,27.8],[89,27.8],[90.5,27.9],[92,27.9],[93.5,28.2],[95,29.3]],
  WG=[[77.2,8.3],[77.2,9.4],[77.1,10.1],[76.8,11.3],[76.2,12.3],[75.7,13.4],[75.2,14.6],[74.4,16],[73.9,17.4],[73.6,18.8],[73.5,20],[73.6,21]];
const ridgeLat=lo=>{if(lo<=HIM[0][0])return HIM[0][1];for(let i=1;i<HIM.length;i++)if(lo<=HIM[i][0]){const a=HIM[i-1],b=HIM[i];return a[1]+(b[1]-a[1])*(lo-a[0])/(b[0]-a[0]);}return HIM[HIM.length-1][1];};
const wgLon=la=>{if(la<=WG[0][1])return WG[0][0];for(let i=1;i<WG.length;i++)if(la<=WG[i][1]){const a=WG[i-1],b=WG[i];return a[0]+(b[0]-a[0])*(la-a[1])/(b[1]-a[1]);}return WG[WG.length-1][0];};
const TIB=POLY([[77.8,35.6],[78.6,33.8],[79.6,32.5],[81,30.9],[83,30],[85.5,29.2],[88,28.8],[90.5,28.6],[93,28.9],[95,29.6],[96.8,29.2],[98.2,28],[99.3,28.8],[100.6,30.6],[101.8,32.6],[102.6,34.6],[102.4,38.5],[95,39],[86,37.2],[81,36.6],[78.6,36.8]],0.75),
  AFG=POLY([[61.5,33.5],[63,32],[65,31.6],[67,32],[68.8,33],[70.2,34],[70.8,35.2],[69.5,36.5],[66,36.5],[63,35.6],[61.5,34.8]],0.9),
  BAL=POLY([[61.5,25.8],[64,25.7],[66.6,25.4],[67.2,26.8],[67.6,28.6],[68.6,29.6],[69.6,31],[70.3,32.8],[69.3,33.6],[67.5,32.2],[65,31.2],[62.5,29.8],[61.5,28.2]],0.6),
  IRN=POLY([[48.5,34.5],[50.5,32.5],[52.5,30.5],[54.5,29],[56.5,28],[58.5,27.2],[60.8,26.5],[61.8,28.5],[61.5,31],[61.2,34],[60,36.5],[56,37.6],[52,37.5],[49.5,37]],1.0),
  ARB=POLY([[42,12],[45,12.6],[49,14.2],[52,15.8],[55.5,17.2],[57.6,19],[59.6,22.3],[57,23.8],[56,26.2],[53,24.2],[51,25],[50,27],[48,29.5],[46,31],[42,31]],0.8),
  DEC=POLY([[73.3,21.3],[73.6,19.2],[74,17.2],[74.7,15.3],[75.5,13.5],[76.3,11.7],[77,10.2],[77.6,9.2],[78.2,10.4],[78.8,12.4],[79.5,14.4],[80.4,16.3],[81.8,17.6],[83.3,19.2],[84.6,21],[85.6,22.8],[84.5,24.2],[81.5,24.9],[78,25.1],[75.5,24.7],[74,23.4]],0.35),
  SHN=POLY([[96.3,21.5],[97.2,19.6],[98.6,19.2],[100.3,20],[101,21.6],[100.5,23.2],[98.8,24.5],[97.2,24]],0.5),
  YUN=POLY([[98.5,25],[99.8,23.6],[101.5,22.6],[103.5,22.8],[105.5,24],[106,26],[104.6,28],[102,28.8],[99.5,28.2],[98.5,27]],0.8),
  SOM=POLY([[45,4],[45,10.3],[47,10.8],[49,11.3],[51,11.6],[50.3,9.5],[48.5,6.5],[46.5,4.5]],0.9),
  IGP=POLY([[67.6,24],[69,23.8],[71,24.5],[72.5,25.4],[74.4,27.3],[76.5,28.7],[78.5,27.7],[80.5,26.7],[82.5,25.4],[84.5,24.9],[86,24.4],[87.3,23.4],[87.8,21.8],[89,21.6],[90.5,22],[91.5,23],[91.6,24.6],[90.4,25.1],[90.8,26],[92.5,26.1],[94.5,26.8],[95.5,27.6],[94,27.9],[92,26.9],[89.5,26.6],[88,26.6],[86,26.8],[84,27.3],[82,28.3],[80.3,28.9],[78.6,29.9],[77,30.9],[75.5,32.1],[74,32.6],[72.5,33.2],[71.2,32.9],[70.8,31.5],[70,29.5],[68.8,28.5],[68.1,27],[67.7,25.5]],0.35),
  IRR=POLY([[94.6,16],[96.3,16.2],[96.6,19],[96.3,21.5],[96,23.2],[95,23.5],[94.6,21],[94.8,18.5]],0.45),
  CHP=POLY([[99.8,13.4],[101,13.3],[100.8,16],[100.2,17.8],[99.4,17]],0.4),
  MEK=POLY([[104.5,9],[106.8,9.5],[106.8,11.5],[105,13],[104,11]],0.4);
const RIDGES=[[RID(HIM,0.5),5.7],[RID([[74.4,34.9],[76.4,33.1],[78.6,30.9],[81.4,29.4],[84.4,28.1],[87.5,27.5],[90.5,27.6],[93.5,27.9],[95,28.9]],0.85),3.3],
  [RID([[66.5,34.8],[68.5,35.4],[70.2,35.9],[71.5,36.3],[73,36.6],[74.5,36.8]],0.55),4.6],[RID([[74.5,36.3],[75.8,35.9],[76.8,35.6],[77.8,35.1],[78.8,34.5]],0.5),5.8],
  [RID([[67.5,28],[68.6,29.6],[69.6,31],[70.2,32.4]],0.4),2.0],[RID([[67.3,25.6],[67.2,27],[67.5,28]],0.3),1.6],[RID([[61.5,26.1],[63.5,26],[65.5,25.9]],0.35),1.2],
  [RID([[46,35],[47.5,33.8],[49,32.6],[50.5,31.2],[52,30],[53.5,29.2],[55,28.2],[56.6,27.6],[57.6,27.3]],0.8),2.4],[RID([[49,36.8],[51.5,36.2],[54,36.7]],0.4),3.0],
  [RID([[56.2,26],[56.5,24.6],[57.5,23.3],[59,22.6]],0.3),2.2],[RID([[46,14.3],[49,15],[51.5,16.2]],0.6),1.4],[RID([[45,10],[46.5,10.3],[48,10.6],[49.5,11],[51,11.3]],0.55),1.6],
  [RID(WG,0.24),1.15],[RID([[78.6,12.5],[79.4,13.8],[80,15],[81.2,16.7],[82.5,18],[84.2,19.8],[85.2,21]],0.4),0.85],
  [RID([[74.5,23],[76,22.9],[78,23.2],[80,23.7],[81.8,24.3]],0.35),0.7],[RID([[74.3,21.8],[76,21.6],[77.8,22],[79.5,22.4],[81.5,22.7]],0.35),0.85],
  [RID([[72.6,24.3],[73.5,25.2],[74.3,26.2],[75.4,27.2],[76.6,28.2]],0.35),0.75],
  [RID([[96.5,27.5],[95.4,26.6],[94.6,25.6],[94,24.4],[93.5,23],[93.4,21.5],[93.9,20],[94.3,18.5],[94.6,17],[94.8,16]],0.6),1.9],
  [RID([[98.6,27],[98.8,28.5],[99.2,30],[99.4,31.5]],0.5),4.0],[RID([[100.2,27.2],[100.6,29],[101.4,30.5]],0.5),3.6],
  [RID([[98.3,18.5],[98.6,16.5],[98.8,14.5],[99.1,12.5],[98.8,10.5]],0.45),1.3],[RID([[103.2,21.5],[104.5,19.6],[105.8,17.8],[107,16],[107.8,14.3],[108.3,12.6],[108,11.2]],0.6),1.5],
  [RID([[101,6.5],[101.4,5],[101.8,3.6],[102.6,2.3],[103.4,1.6]],0.4),1.2],[RID([[95.4,5.4],[96.8,4.3],[98,3],[99.2,1.6],[100.3,0],[101.3,-1.5],[102.5,-3],[103.8,-4.8]],0.5),1.8]];
const relief=(lo,la)=>{
  const n=fbm(lo*0.45+3.1,la*0.45),e=fbm(lo*0.9,la*0.9+7),r=fbm(lo*1.7+1,la*1.7);
  let h=0.07+0.38*n*n;
  /* plateaus */
  h=Math.max(h,(0.95-0.75*smooth(45,52,lo))*plat(ARB,lo,la,e)*(0.85+0.3*r));
  h=Math.max(h,0.9*plat(SOM,lo,la,e));
  {const p=plat(IRN,lo,la,e);if(p>0)h=Math.max(h,p*(1.25+0.5*(r-0.5))*(1-0.7*blob(lo,la,58.6,30.5,1.6,2.0))*(1-0.45*blob(lo,la,54.5,34.6,2.4,1.2)));}
  h=Math.max(h,plat(AFG,lo,la,e)*(2.4+1.2*(r-0.5)),plat(BAL,lo,la,e)*(1.15+0.5*(r-0.5)));
  {const p=plat(DEC,lo,la,e);if(p>0)h=Math.max(h,p*(0.42+0.38*(1-smooth(74.5,80.5,lo))+0.2*(r-0.5)));}
  h=Math.max(h,plat(SHN,lo,la,e)*(1.1+0.4*(r-0.5)),plat(YUN,lo,la,e)*(1.9+0.6*(r-0.5)));
  {const p=plat(TIB,lo,la,e);if(p>0)h=Math.max(h,p*(4.6+0.35*(r-0.5)+0.5*(n-0.5)));}
  /* plains and river valleys stay low */
  {const p=Math.max(plat(IGP,lo,la,e),plat(IRR,lo,la,e),plat(CHP,lo,la,e),plat(MEK,lo,la,e));if(p>0)h=lerp(h,0.04+0.22*n*smooth(91,70,lo),p);}
  /* ranges */
  for(const [f,H] of RIDGES){const g=rid(f,lo,la,e);if(g>0.01)h=Math.max(h,H*g*(0.72+0.5*r));}
  h=Math.max(h,2.3*blob(lo,la,76.7,11.4,0.42,0.3),2.3*blob(lo,la,77.2,10.2,0.5,0.3),1.6*blob(lo,la,91.2,25.5,1.3,0.32),2.0*blob(lo,la,80.8,7.0,0.42,0.55),
    1.0*blob(lo,la,54,17.2,1.1,0.4),0.65*blob(lo,la,85,23.4,1.4,0.8),1.3*blob(lo,la,72.7,24.6,0.25,0.25),2.6*blob(lo,la,44.2,15,0.9,1.8));
  return h;};
/*}RELIEF*/
/* deserts and dry steppe: little green even in the monsoon */
const arid=(lo,la)=>Math.max(smooth(12,16,la)*(1-smooth(59.5,61,lo)),smooth(24,26,la)*(1-smooth(69.5,71.5,lo)),0.75*smooth(24,25.5,la)*(1-smooth(29.5,30.5,la))*smooth(69,70.5,lo)*(1-smooth(74,75.5,lo)),0.6*smooth(6,8,la)*(1-smooth(49,51,lo)));
/* places that stay green all year: the south-west coast, Sri Lanka, the north-east, Myanmar, South-East Asia */
const wetB=(lo,la)=>Math.max(0.65*smooth(78,77,lo)*(1-smooth(14,16,la))*smooth(70,73,lo),0.7*smooth(89,92,lo)*smooth(5,9,la),0.6*g2(Math.hypot(lo-80.7,la-7.5),1.6),0.55*smooth(99,102,lo)*(1-smooth(22,26,la)));

/* ---- the state at one moment ---- */
const S={t:-1};
const trLat=lo=>clamp(S.tr+S.m*0.25*(80-clamp(lo,62,98)),-6,29);
const mstate=t=>{S.t=t;S.m=kf(MK,t);S.ne=kf(NEK,t);S.heat=kf(HEATK,t);S.tr=kf(TRK,t);S.pm=kf(PMK,t);S.dust=kf(DUSTK,t);S.fog=kf(FOGK,t);
  S.stj=kf(STJK,t);S.tej=kf(TEJK,t);S.brk=kf(BRK,t);S.dep=kf(DEPK,t);S.nem=kf(NEMK,t);S.itcz=S.tr;
  const trk=(T,o)=>{let i=1;while(i<T.length-1&&t>T[i][0])i++;const a=T[i-1],b=T[i],u=clamp((t-a[0])/(b[0]-a[0]),0,1);S[o+'lo']=lerp(a[1],b[1],u);S[o+'la']=lerp(a[2],b[2],u);};
  trk(DEPT,'d');trk(OVT,'o');S.ov=kf(OVK,t);S.wdi=kf(WDIK,t);S.wdx=lerp(58,84,clamp((t-342)/15,0,1));
  return S;};
/* wind in 1500 m (850 hPa), m/s: u to the east, v to the north */
const w850=(lo,la,o)=>{let u=0,v=0;const m=S.m,n=S.ne;
  if(m>0.01){u+=m*(14*Math.exp(-(((la-13.5)/7)**2))*(1-smooth(96,104,lo))-6*Math.exp(-(((la+5)/5)**2))-7*Math.exp(-(((la-(trLat(lo)+4.5))/3)**2))*smooth(72,76,lo)*(1-smooth(93,97,lo)));
    v+=m*(13*Math.exp(-(((lo-51.5)/3.5)**2))*Math.exp(-(((la-4)/9)**2))+3*Math.exp(-(((la+6)/6)**2))+5*Math.exp(-(((lo-89)/5)**2))*Math.exp(-(((la-16)/6)**2)));}
  if(n>0.01){const no=smooth(S.itcz-2,S.itcz+3,la);u+=n*(-6*no-4*(1-no));v+=n*(-4*no+2*(1-no));}
  const sp=clamp(1-m-n,0,1);if(sp>0.01){const k=smooth(16,23,la);u+=sp*(3.5*k-3*(1-k)*smooth(-2,4,la));v+=sp*(-1.5*k);}
  {const dx=(lo-69)*0.95,dy=la-27.5,r=Math.hypot(dx,dy)+0.01,w=S.heat*5*Math.min(1,r/3)*Math.exp(-(((r-3)/4)**2));u-=dy/r*w;v+=dx/r*w;}
  if(S.dep>0.01){const dx=(lo-S.dlo)*0.95,dy=la-S.dla,r=Math.hypot(dx,dy)+0.01,w=S.dep*12*Math.min(1,r/2)*Math.exp(-(((r-2)/3.5)**2));u-=dy/r*w;v+=dx/r*w;}
  o[0]=u;o[1]=v;return o;};
/* wind in the upper troposphere: tropical easterly jet (150 hPa), Tibetan high, subtropical westerly jet (200 hPa) */
const wUp=(lo,la,o)=>{let u=0,v=0;const j=S.tej;
  if(j>0.01){u-=36*j*Math.exp(-(((la-13)/4.5)**2))*smooth(44,52,lo)*(1-smooth(100,108,lo));
    const dx=(lo-88)*0.85,dy=la-29.5,r=Math.hypot(dx,dy)+0.01,w=j*16*Math.min(1,r/6)*Math.exp(-(((r-7)/5)**2));u+=dy/r*w;v-=dx/r*w;}
  u+=44*(1-0.5*j)*Math.exp(-(((la-S.stj)/3)**2));o[0]=u;o[1]=v;return o;};
/* surface pressure (hPa) */
const pres=(lo,la)=>{const dl=(lo-69)*0.95,dd=(lo-S.dlo)*0.95;
  return 1009-S.heat*8*Math.exp(-(dl*dl+(la-27.5)**2)/30)-S.m*4*Math.exp(-(((la-trLat(lo))/4)**2))*smooth(68,72,lo)*(1-smooth(93,97,lo))+S.m*8*smooth(5,-6,la)*(0.6+0.4*smooth(95,55,lo))
    +S.ne*(9*smooth(14,32,la)+4*Math.exp(-((lo-74)**2/50+(la-28)**2/20))+4*Math.exp(-((lo-47)**2/40+(la-24)**2/25)))-S.ne*2*Math.exp(-(((la-S.itcz)/5)**2))-S.dep*11*Math.exp(-(dd*dd+(la-S.dla)**2)/6);};

let G=null,MASK=null,RW=672,RH=448,VI=null,PK,PA,PL,PF,PC,ST={},JX={},isoL,limL,itzM,tejM,stjM,somM,dust=[],LB={},lastC=-99,lastCT=0;
const landAt=(x,z)=>{if(!MASK)return 0;const fx=clamp((x+XW)/(2*XW)*RW-0.5,0,RW-1.001),fz=clamp((z+ZW)/(2*ZW)*RH-0.5,0,RH-1.001),xa=Math.floor(fx),za=Math.floor(fz),ax=fx-xa,az=fz-za,
  g=(i,k)=>MASK[k*RW+i];return lerp(lerp(g(xa,za),g(xa+1,za),ax),lerp(g(xa,za+1),g(xa+1,za+1),ax),az);};
const hAt=(x,z)=>{const m=landAt(x,z);return m<0.5?0:relief(lonOf(x),latOf(z));};
const NXg=96,NZg=64,ONG=new Float32Array((NXg+1)*(NZg+1)),WDG=new Float32Array((NXg+1)*(NZg+1)),HGG=new Float32Array((NXg+1)*(NZg+1));
const gx=i=>-XW+2*XW*i/NXg,gz=k=>-ZW+2*ZW*k/NZg;
/* contour lines of a field on the coarse grid (marching squares), drawn on the ground */
const contour=(F,lev,out,n,yOf,skip)=>{
  for(let k=0;k<NZg;k++)for(let i=0;i<NXg;i++){const o=k*(NXg+1)+i,a=F[o],b=F[o+1],c=F[o+NXg+2],d=F[o+NXg+1];if(skip&&skip(o))continue;
    const s=(a>lev?1:0)|(b>lev?2:0)|(c>lev?4:0)|(d>lev?8:0);if(s===0||s===15)continue;
    const P=[],e=(p,q,fp,fq,x0,z0,x1,z1)=>{const u=(lev-fp)/(fq-fp);P.push([lerp(x0,x1,u),lerp(z0,z1,u)]);};
    const x0=gx(i),x1=gx(i+1),z0=gz(k),z1=gz(k+1);
    if((s&1)!==((s>>1)&1))e(0,1,a,b,x0,z0,x1,z0);if(((s>>1)&1)!==((s>>2)&1))e(1,2,b,c,x1,z0,x1,z1);if(((s>>2)&1)!==((s>>3)&1))e(2,3,c,d,x1,z1,x0,z1);if(((s>>3)&1)!==(s&1))e(3,0,d,a,x0,z1,x0,z0);
    for(let j=0;j+1<P.length;j+=2){if(n+6>out.length)return n;out[n++]=P[j][0];out[n++]=yOf(P[j][0],P[j][1]);out[n++]=P[j][1];out[n++]=P[j+1][0];out[n++]=yOf(P[j+1][0],P[j+1][1]);out[n++]=P[j+1][1];}}
  return n;};
const gH=(x,z)=>{const fi=clamp((x+XW)/(2*XW)*NXg,0,NXg-0.001),fk=clamp((z+ZW)/(2*ZW)*NZg,0,NZg-0.001),i=Math.floor(fi),k=Math.floor(fk),o=k*(NXg+1)+i,u=fi-i,v=fk-k;
  return lerp(lerp(HGG[o],HGG[o+1],u),lerp(HGG[o+NXg+1],HGG[o+NXg+2],u),v);};

/* ---------- clouds at the scale of a subcontinent ---------- */
/* One voxel of the cloud grid is about 30 km wide, so a single cumulus cannot show. A cluster of towers with a rain shield
   and an anvil stands for a mesoscale convective system; the anvil spreads with the upper wind (in summer the tropical
   easterly jet blows it to the west). */
const frac=v=>v-Math.floor(v);
/* a cluster site grows, matures and decays once per period (q[11] days) and drifts meanwhile */
const life=(q,t)=>{const u=frac(t/q[11]+q[1]);return [Math.pow(Math.sin(Math.PI*u),1.2),u];};
/* a broad tower: overlapping puffs (no gaps between them, else it reads as a string of beads) and a wider, cauliflower top */
const tower=(x,z,b0,top,r,lean)=>{const n=Math.max(2,Math.round((top-b0)/1.05));
  for(let i=0;i<=n;i++){const k=i/n,y=b0+0.4+(top-b0-1)*k,rk=r*(1.25-0.3*k)*(0.85+0.3*hsh(x*7.1+i,z*5.3));PK.add(x+lean*k*k,y,z+0.25*lean*k*k,rk,0.95,rk*(0.9+0.2*hsh(z*3.1+i,x)),0.6+0.4*k,i*1.3);}
  const a=hsh(x*2.3,z*4.1)*TAU;PK.add(x+lean,top-0.35,z+0.25*lean,r*1.15,0.95,r*1.15,1,0);
  for(let j=0;j<3;j++){const b=a+j*2.1;PK.add(x+lean+Math.cos(b)*r*0.7,top-0.9,z+0.25*lean+Math.sin(b)*r*0.7,r*0.8,0.85,r*0.8,0.95,0);}};
/* a flat cloud (anvil, cirrus shield, altostratus, stratocumulus): one puff in the middle and a ring around it */
const sheet=(P,x,z,y,R,th,sh,n)=>{P.add(x,y,z,R*0.6,th,R*0.6,sh,0);n=n||(R>0.6?7:5);const a0=hsh(x*3.3,z*2.7)*TAU;
  for(let j=0;j<n;j++){const a=a0+j/n*TAU;P.add(x+Math.cos(a)*R*0.58,y-0.12*th,z+Math.sin(a)*R*0.58,R*0.48,th*0.85,R*0.48,sh,a);}};
const cluster=(q,x,z,R,top,up,ux,uz)=>{
  const b0=Math.max(0,gH(x,z))+0.6,nc=1+Math.floor(q[3]*Math.min(3.99,R*5)),rc=clamp(0.2+0.18*R,0.2,0.36);
  for(let c=0;c<nc;c++){const a=TAU*hsh(q[4]*91+c,q[5]*17),r=R*0.5*Math.sqrt(hsh(q[5]*31+c,q[4]*7));
    tower(x+Math.cos(a)*r,z+Math.sin(a)*r,b0,top*(0.8+0.2*hsh(q[3]*13+c,q[6]*5)),rc,ux*0.3);}
  if(R>0.4)sheet(PL,x+ux*R*0.25,z+uz*R*0.25,Math.min(top-3.5,6),R*0.85,1.4,0.78);
  const Rs=R*(1.25+0.6*up);sheet(PA,x+ux*Rs*0.45,z+uz*Rs*0.45,top-1.2,Rs,1.0,1);
  if(R>0.45)sheet(PA,x+ux*Rs*0.25,z+uz*Rs*0.25,top-2.6,Rs*0.8,1.0,0.95);};
const ex2=(lo,la,cx,cy,sx,sy)=>Math.exp(-(((lo-cx)/sx)**2)-(((la-cy)/sy)**2));
/* how likely deep convection is at a place (0–1); q carries the normal onset (q[7]) and withdrawal (q[8]) there */
const conv=(lo,la,q,s)=>{
  const t=s.t;let a=0;
  if(s.m>0.02){const g=smooth(q[7]-4,q[7]+5,t)*(1-smooth(q[8]-6,q[8]+8,t));
    if(g>0){const tl=trLat(lo),b=s.brk;let v=0;
      v=Math.max(v,Math.exp(-(((la-tl+1.2)/3.4)**2))*smooth(71,76,lo)*(1-smooth(92,96,lo))*(0.78+0.22*smooth(78,86,lo))*(1-0.8*b));
      v=Math.max(v,0.95*ex2(lo,la,90.5,19,4,4.5),0.9*ex2(lo,la,93.8,19,1.6,4),0.85*ex2(lo,la,92,25.8,2.2,1.4));
      v=Math.max(v,0.75*Math.exp(-(((lo-wgLon(clamp(la,8.3,21))+2.2)/1.6)**2))*smooth(8,10,la)*(1-smooth(20,23,la))*(1-0.5*b));
      v=Math.max(v,(0.3+0.65*b)*Math.exp(-(((la-ridgeLat(clamp(lo,76,95))+2.4)/1.2)**2))*smooth(76,79,lo)*(1-smooth(95,97,lo)));
      v=Math.max(v,0.75*smooth(95.5,98,lo)*Math.exp(-(((la-14)/6)**2)),0.55*Math.exp(-(((la+2)/3)**2))*smooth(55,65,lo));
      v*=1-0.85*smooth(66,60,lo)*smooth(5,10,la);
      a=v*g*(0.55+0.45*s.m);}}
  const sp=clamp(1-s.m,0,1);if(sp>0.02)a=Math.max(a,sp*0.8*Math.exp(-(((la-trLat(lo))/2.6)**2))*(q[9]?0.6:1));
  if(s.nem>0.02)a=Math.max(a,s.nem*0.85*ex2(lo,la,81.2,10,2.4,3.2),s.nem*0.7*ex2(lo,la,108,13,2,3),s.nem*0.6*ex2(lo,la,103.5,4.5,1.5,2.5));
  if(s.pm>0.02)a=Math.max(a,s.pm*0.8*ex2(lo,la,89.5,24,2.6,2),s.pm*0.6*ex2(lo,la,77.5,9,2,2),s.pm*0.6*smooth(96,99,lo)*Math.exp(-(((la-16)/5)**2)));
  return a;};
/* a cyclonic system (monsoon depression, onset vortex): clusters along spiral bands, strongest on one side */
const vortex=(Q,cx,cz,str,rad,side,t)=>{const w=[0,0];
  for(const q of Q){const r=0.25+q[0]*rad*(0.6+0.4*str),ph=q[1]*TAU-1.9*Math.log(r/0.25),x=cx+Math.cos(ph)*r,z=cz-Math.sin(ph)*r,wq=0.5+0.5*Math.cos(ph-side);
    if(q[2]>str*wq)continue;wUp(lonOf(x),latOf(z),w);cluster(q,x,z,0.28+0.35*str*wq,lerp(11,16,str*wq),0.6,clamp(w[0]/28,-1,1),clamp(-w[1]/28,-1,1));}};
const clouds=s=>{
  const t=s.t,w=[0,0];
  PK.begin();PA.begin();PL.begin();PC.begin();PF.begin();
  /* deep convection: monsoon trough, Bay of Bengal, west coast, north-east, ITCZ, north-east monsoon, pre-monsoon storms */
  const dr=s.m>0.3?[-1.3,0.7]:s.pm>0.3?[0.9,-0.4]:[-1.4,0];
  for(const q of ST.cv){const A=conv(q[0],q[2],q,s);if(A<q[6]+0.02)continue;const [e,u]=life(q,t),k=A*e;if(k<q[6])continue;
    const kk=clamp((k-q[6])/(1-q[6]),0,1),lo=q[0]+dr[0]*(u-0.5),la=q[2]+dr[1]*(u-0.5);
    wUp(lo,la,w);cluster(q,mx(lo),mz(la),(0.22+0.6*kk)*(0.75+0.5*q[10]),lerp(10.5,16.5,kk),clamp(Math.hypot(w[0],w[1])/30,0,1),clamp(w[0]/28,-1,1),clamp(-w[1]/28,-1,1));}
  /* Western Ghats: moist south-westerly flow forced up the escarpment, rain all season long */
  for(const q of ST.wg){const g=smooth(q[7]-3,q[7]+5,t)*(1-smooth(q[8]-8,q[8]+6,t));if(g<=0.02)continue;
    const [e]=life(q,t),f=g*(0.45+0.55*s.m)*(1-0.45*s.brk)*(0.6+0.4*e);if(f<0.12+0.3*q[6])continue;
    const la=q[2],cr=wgLon(la),z=mz(la),top=lerp(4.5,8.2,f)*(0.85+0.3*q[3]),xs=mx(cr-0.22);
    tower(xs,z,Math.max(0.2,gH(xs,z))+0.3,top,0.22,0);
    if(q[4]<0.7)tower(mx(cr-0.7-0.4*q[5]),z+0.1,0.6,top*0.85,0.2,0);
    sheet(PL,mx(cr-0.9),z,1.8+0.8*q[5],0.45+0.2*f,0.9,0.85,5);
    if(q[5]<0.4*f)sheet(PA,mx(cr-1.3),z+0.1,top+0.6,0.4,0.6,1,5);}
  /* monsoon depression: heaviest rain south-west of the centre; onset vortex over the south-east Arabian Sea */
  if(s.dep>0.03){const cx=mx(s.dlo),cz=mz(s.dla);vortex(ST.dp,cx,cz,s.dep,2.7,3.93,t);
    sheet(PL,cx-0.35,cz+0.35,6.5,2.0*s.dep,2,0.8,9);sheet(PA,cx-0.7,cz+0.25,12.5,2.5*s.dep,0.9,1,9);}
  if(s.ov>0.03){const cx=mx(s.olo),cz=mz(s.ola);vortex(ST.ov,cx,cz,s.ov,1.8,4.7,t);sheet(PA,cx-0.4,cz+0.2,12,1.5*s.ov,0.9,1,7);}
  /* western disturbance in winter: frontal cloud band from south-west to north-east, rain and snow in the north-west */
  if(s.wdi>0.03){for(let i=0;i<9;i++){const f=i/8,lo=s.wdx-3.2+6.4*f,la=27+9*f,x=mx(lo),z=mz(la);
      sheet(PL,x,z,Math.max(4.5,gH(x,z)+1.5),0.75*s.wdi,1.6,0.82,5);sheet(PA,x+0.4,z,9.5,0.7*s.wdi,0.9,1,5);}}
  /* stratocumulus over the cool upwelling water off Somalia and Oman in summer */
  for(const q of ST.sc){if(q[6]>s.m*0.95)continue;PL.add(q[0],0.95+0.3*q[3],q[2],0.42+0.2*q[4],0.32,0.36+0.15*q[5],0.92,q[4]*3);}
  /* winter fog in the Ganges plain */
  for(const q of ST.fg){if(q[6]>s.fog)continue;PF.add(q[0],0.22+0.1*q[3],q[2],0.5+0.3*q[4],0.16,0.4+0.2*q[5],0.95,0.35);}
  /* shallow cumulus: over the sea all year, over land when the ground is moist */
  for(const q of ST.cu){const g=q[7]>0.5?clamp(smooth(q[8],q[8]+20,t)*(1-smooth(q[9]+10,q[9]+60,t)),0,1)*(1-q[10]*0.8)+q[11]*0.5:0.45;
    if(q[6]>g*0.8)continue;const b=q[7]>0.5?q[12]+1.1:0.9,a=0.24+0.16*q[3];PC.add(q[0],b+0.2*q[4],q[2],a,0.32,a*(0.7+0.5*q[5]),0.95,q[4]*3);}
  PK.end();PA.end();PL.end();PC.end();PF.end();
  for(const d of dust){d.material.opacity=0.2*s.dust*d.userData.k;d.visible=s.dust>0.03;}
};

/* ---------- ground: vegetation follows the rain ---------- */
const C_DRY=hexA('#b19c70'),C_GRN=hexA('#55803f'),C_DES=hexA('#cdb48b'),C_TIB=hexA('#9a8e76'),C_TIBG=hexA('#80915f'),C_ROCK=hexA('#857b6d'),C_SNOW=hexA('#eef2f6'),cc=[0,0,0];
const recolour=()=>{const t=S.t,B=G.lb;
  for(let i=0;i<VI.n;i++){const o=i*3;if(VI.h[i]<=0){continue;}
    const h=VI.h[i],ar=VI.ar[i],g=Math.max(VI.wb[i],clamp(smooth(VI.on[i],VI.on[i]+22,t)*(1-0.65*smooth(VI.wd[i]+12,VI.wd[i]+80,t)),0,1))*(1-0.85*ar);
    mixC(cc,C_DRY,C_GRN,g);if(ar>0.01)mixC(cc,cc,C_DES,ar*(1-g));
    if(h>3.6){mixC(cc,cc,VI.tib[i]?C_TIB:C_ROCK,smooth(3.6,4.4,h));if(VI.tib[i])mixC(cc,cc,C_TIBG,0.5*S.m*smooth(4.4,4.6,h)*(1-smooth(5,5.3,h)));}
    if(h>4.9)mixC(cc,cc,C_SNOW,smooth(4.9,5.4,h));
    const n=VI.n2[i];B[o]=cc[0]*n;B[o+1]=cc[1]*n;B[o+2]=cc[2]*n;}
  reshade(G.land,B);};

const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
const MON={id:'mon',wave:[1.6,0.45],sky:['#2f5f93','#7fa9c9','#e6e3d2'],t:tt('Monsun','Monsoon'),km:KM,top:18,fib:[11,14.5],exr:[0.08,0.8],ex:0.15,v0:'mon',keep:['mgr'],flash:[0,0,0,0],
 layers:[[tt('Monsun','Monsoon'),[['mcl',tt('Wolken und Regen','Clouds and rain'),tt('Monsuntrog, Steigungsregen, Monsuntief','Monsoon trough, orographic rain, depressions'),'monsun','#e4e9ee',true,true],
   ['mwind',tt('Strömung in 1500 m (850 hPa)','Flow at 1500 m (850 hPa)'),tt('Südwestmonsun, Somali-Jet, Nordostmonsun','South-west monsoon, Somali jet, north-east monsoon'),'monsun','#ffd23f'],
   ['mjet',tt('Jets in der Höhe','Upper-level jets'),tt('Tropischer Ostjet, Subtropenjet, Tibet-Hoch','Tropical easterly jet, subtropical jet, Tibetan high'),'monsun','#ff9f1c'],
   ['mitcz',tt('Monsuntrog und ITCZ','Monsoon trough and ITCZ'),tt('Lage der Konvergenzzone','Position of the convergence zone'),'monsun','#ff5d5d'],
   ['mlim',tt('Monsungrenze','Northern limit of the monsoon'),tt('Vorstoss und Rückzug nach IMD','Advance and withdrawal after IMD'),'monsun','#4cd964'],
   ['miso',tt('Isobaren (2 hPa)','Isobars (2 hPa)'),tt('Hitzetief, Trog, Winterhoch','Heat low, trough, winter high'),'monsun','#f4f8ff',false]]],
  [tt('Grundlage','Basics'),[['mgr',tt('Gelände','Terrain'),tt('Küsten nach Natural Earth, Vegetation im Jahreslauf','Coasts after Natural Earth, vegetation through the year'),'monsun','#7ba05b'],
   ['mcity',tt('Flugplätze','Airports'),tt('Mit ICAO-Code','With ICAO code'),'monsun','#ffffff'],
   ['msc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL530','ISA flight levels up to FL530'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  mon:{t:tt('Übersicht','Overview'),c:[0,2,0.4],o:[1.5*K,15*K,18*K],fit:12,topic:'monsun',show:['mcl','mwind','mitcz','mlim','mgr','mcity','msc','labels']},
  'mon-karte':{t:tt('Karte','Chart'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'monsun',show:['mwind','mitcz','mlim','miso','mgr','mcity','labels']},
  'mon-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'monsun',show:['mcl','mlim','mgr','labels']},
  'mon-schnitt':{t:tt('Nord–Süd-Schnitt','North–south section'),ex:0.3,c:[mx(80),7,mz(19)],o:[13,1.4,0],sec:['we',mx(80)],zoom:1.5,topic:'monsun',show:['mcl','mjet','mwind','mitcz','mgr','msc','labels']},
  'mon-ghats':{t:tt('Westghats','Western Ghats'),ex:0.35,c:[mx(76),4,mz(15.5)],o:[0,1.4,13],sec:['ns',mz(15.5)],zoom:1.1,topic:'monsun',show:['mcl','mwind','mgr','mcity','msc','labels']},
  'mon-jet':{t:tt('Jets','Jets'),c:[0,7,0],o:[-3*K,9*K,15*K],topic:'monsun',show:['mjet','mwind','mgr','msc','labels']}},
 secs:[['we',tt('Nord–Süd-Schnitt bei 80° O, Blick nach Westen','North–south section at 80° E, looking west')],['ns',tt('West–Ost-Schnitt bei 15,5° N, Blick nach Norden','West–east section at 15.5° N, looking north')]],
 secC:m=>m==='ns'?mz(15.5):mx(80),secD:1.6,
 shadow:()=>G?[[G.land,G.lb],[G.sea,G.sb]]:[],
 tl:{t0:91,t1:365,def:200,rate:5.5,
  stages:[
   st(91,'Vormonsun','Pre-monsoon','Das Land heizt sich auf, über Pakistan und Nordwestindien entsteht ein Hitzetief. Trockene, heisse Winde, Staub und Dunst.','The land heats up and a heat low forms over Pakistan and north-west India. Dry, hot winds, dust and haze.'),
   st(135,'Hitze vor dem Monsun','Heat before the monsoon',"Über 45 °C in der Thar-Wüste. Nachmittagsgewitter (Nor'wester) in Bengalen. Der Subtropenjet liegt noch südlich des Himalaya.","Above 45 °C in the Thar Desert. Afternoon thunderstorms (Nor'westers) in Bengal. The subtropical jet still lies south of the Himalayas."),
   st(152,'Onset in Kerala','Onset over Kerala','Der Subtropenjet springt nördlich über Tibet, der Somali-Jet setzt ein. Feuchte Südwestströmung erreicht Kerala, Starkregen an den Westghats. Oft entsteht dabei über dem südöstlichen Arabischen Meer ein Onset-Wirbel.','The subtropical jet jumps north over Tibet and the Somali jet sets in. Moist south-westerly flow reaches Kerala, heavy rain on the Western Ghats. An onset vortex often forms over the south-eastern Arabian Sea.'),
   st(162,'Vorstoss nach Norden','Advance to the north','Mumbai und Kolkata am 11. Juni: Der Arabische-Meer-Zweig zieht der Westküste entlang nach Norden, der Bengalen-Zweig über Nordostindien.','Mumbai and Kolkata on 11 June: the Arabian Sea branch moves north along the west coast, the Bay of Bengal branch over north-east India.'),
   st(178,'Delhi','Delhi','Die Monsungrenze erreicht Delhi. Der Monsuntrog liegt in der Gangesebene, der Tropische Ostjet ist voll ausgebildet.','The northern limit of the monsoon reaches Delhi. The monsoon trough lies over the Ganges plain, the tropical easterly jet is fully developed.'),
   st(189,'Ganz Indien','All of India','Der Monsun bedeckt das ganze Land. Der Monsuntrog reicht vom Hitzetief in Pakistan bis zum Golf von Bengalen.','The monsoon covers the whole country. The monsoon trough reaches from the heat low over Pakistan to the Bay of Bengal.'),
   st(209,'Monsuntief','Monsoon depression','Ein Tief entsteht über dem Golf von Bengalen und zieht nach Westnordwesten über Zentralindien, mit Starkregen auf seiner Südwestseite.','A low forms over the Bay of Bengal and moves west-north-west across central India, with heavy rain on its south-western side.'),
   st(232,'Monsunpause','Break','Der Trog liegt am Himalaya. Zentralindien bleibt trocken, an den Hängen und im Nordosten regnet es stark.','The trough lies along the Himalayas. Central India stays dry, it rains heavily on the slopes and in the north-east.'),
   st(260,'Rückzug beginnt','Withdrawal begins','Trockene Nordwestwinde in Rajasthan: Der Monsun zieht sich von Nordwesten her zurück.','Dry north-westerly winds over Rajasthan: the monsoon withdraws from the north-west.'),
   st(288,'Rückzug beendet','Withdrawal complete','Der Südwestmonsun hat Indien verlassen. Der Subtropenjet liegt wieder südlich des Himalaya.','The south-west monsoon has left India. The subtropical jet lies south of the Himalayas again.'),
   st(319,'Nordostmonsun','North-east monsoon','Trockene Nordostwinde über Land. Über dem Golf von Bengalen nehmen sie Feuchte auf und bringen Regen nach Tamil Nadu und Sri Lanka.','Dry north-easterly winds over land. Over the Bay of Bengal they pick up moisture and bring rain to Tamil Nadu and Sri Lanka.'),
   st(350,'Winter','Winter','Hochdruck über Nordindien, Inversion und dichter Nebel in der Gangesebene: tiefe Sichtweiten in Delhi und Lucknow. Westwindstörungen bringen Wolken, Regen und Schnee in den Nordwesten und den westlichen Himalaya.','High pressure over northern India, an inversion and dense fog in the Ganges plain: low visibility at Delhi and Lucknow. Western disturbances bring cloud, rain and snow to the north-west and the western Himalayas.')],
  apply(t){if(!PK)return;const s=mstate(t);clouds(s);lines(s);labs(s);},
  cap(t,i){const s=S;return `<b>${dayTxt(t)} · ${MON.tl.stages[i].h}</b> ${s.m>0.2?(EN?'Somali jet ':'Somali-Jet ')+Math.round(35*s.m)+' kt · ':''}${EN?'Trough':'Trog'} ${Math.round(trLat(80))}° ${trLat(80)<0?'S':'N'}`;},
  when:t=>dayTxt(t)},
 build(){
  seed=7171;
  /* coastlines into a land mask */
  {const cv=document.createElement('canvas');cv.width=RW;cv.height=RH;const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,RW,RH);c.fillStyle='#fff';c.beginPath();
   const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';let p=0,x=0,y=0;const num=()=>{let v=0,s=0,b;do{b=A.indexOf(KUESTE[p++]);v|=(b&31)<<s;s+=5;}while(b&32);return v;},unz=v=>v&1?-((v+1)>>1):v>>1;
   while(p<KUESTE.length){const n=num();for(let i=0;i<n;i++){x+=unz(num());y+=unz(num());const px=(mx(x/50)+XW)/(2*XW)*RW,py=(mz(y/50)+ZW)/(2*ZW)*RH;if(i)c.lineTo(px,py);else c.moveTo(px,py);}c.closePath();}
   c.fill('evenodd');const d=c.getImageData(0,0,RW,RH).data;MASK=new Float32Array(RW*RH);for(let i=0;i<RW*RH;i++)MASK[i]=d[i*4]/255;
   /* blurred a little, so the coast runs smoothly between the vertices of the ground */
   const T=new Float32Array(RW*RH),bl=(A,B,dx,dy,n)=>{for(let k=0;k<RH;k++)for(let i=0;i<RW;i++){let s=0;for(let j=-2;j<=2;j++){const ii=clamp(i+j*dx,0,RW-1),kk=clamp(k+j*dy,0,RH-1);s+=A[kk*RW+ii];}B[k*RW+i]=s/5;}};
   for(let r=0;r<2;r++){bl(MASK,T,1,0);bl(T,MASK,0,1);}}
  for(let k=0;k<=NZg;k++)for(let i=0;i<=NXg;i++){const o=k*(NXg+1)+i,lo=lonOf(gx(i)),la=latOf(gz(k));ONG[o]=idw(ONK,lo,la);WDG[o]=idw(WDK,lo,la);HGG[o]=hAt(gx(i),gz(k));}
  /* ground */
  G=sceneGround(L.mgr.g,224,150);sceneBase(L.mgr.g,'#0d2c4d');tag(G.sea,'monsun');tag(G.land,'monsun');
  const SD=hexA('#163f73'),SS=hexA('#2a7fae');
  G.paint((x,z,c)=>{const m=landAt(x,z);mixC(c,SD,SS,smooth(0.02,0.45,m)*0.9);const n=0.94+0.1*vn(x*2.1,z*2.1);c[0]*=n;c[1]*=n;c[2]*=n;},
    (x,z,c)=>{const m=landAt(x,z),h=m>0.5?relief(lonOf(x),latOf(z)):0;c[0]=c[1]=c[2]=0.5;return Math.max(-0.2,Math.min((m-0.5)*0.5,0.03))+(m>0.5?h*smooth(0.5,0.62,m):0);});
  {const p=G.land.geometry.attributes.position,n=p.count;VI={n,h:new Float32Array(n),on:new Float32Array(n),wd:new Float32Array(n),ar:new Float32Array(n),wb:new Float32Array(n),tib:new Uint8Array(n),n2:new Float32Array(n)};
   for(let i=0;i<n;i++){const x=p.getX(i),z=p.getZ(i),lo=lonOf(x),la=latOf(z);VI.h[i]=p.getY(i)>0.005?p.getY(i):0;VI.on[i]=idw(ONK,lo,la);VI.wd[i]=idw(WDK,lo,la);VI.ar[i]=arid(lo,la);VI.wb[i]=wetB(lo,la);
     VI.tib[i]=la>ridgeLat(lo)+0.6&&lo>76?1:0;VI.n2[i]=0.9+0.2*fbm(x*3.1+2,z*3.1);}}
  /* cloud sites, each with its own random numbers: [lon or x, phase, lat or z, r, r, r, threshold, onset, withdrawal, land, size, period, r] */
  const q7=(x,z,a,b,c)=>[x,rnd(),z,rnd(),rnd(),rnd(),rnd(),a,b,c,rnd(),rnd(),rnd()];
  ST.cv=[];for(let lo=46.2;lo<108.4;lo+=1.6)for(let la=-2.6;la<36.8;la+=1.6){const o=lo+rr(-0.6,0.6),a=la+rr(-0.6,0.6),q=q7(o,a,idw(ONK,o,a),idw(WDK,o,a),landAt(mx(o),mz(a))>0.5?1:0);
    q[6]=0.15+0.55*q[6];q[11]=4+5*q[11];ST.cv.push(q);}
  ST.wg=[];for(let la=8.5;la<21.2;la+=0.42){const q=q7(0,la,idw(ONK,wgLon(la),la),idw(WDK,wgLon(la),la));q[11]=5+3*q[11];ST.wg.push(q);}
  const arm=(n,k)=>{const A=[];for(let i=0;i<n;i++){const q=[Math.sqrt(rnd()),Math.floor(rnd()*k)/k+rr(-0.06,0.06),rnd()*0.9,rnd(),rnd(),rnd(),rnd()];A.push(q);}return A;};
  ST.dp=arm(34,3);ST.ov=arm(18,2);
  ST.sc=[];while(ST.sc.length<70){const lo=rr(50,62),la=rr(6,21),x=mx(lo),z=mz(la);if(landAt(x,z)<0.3)ST.sc.push(q7(x,z,0));}
  ST.fg=[];while(ST.fg.length<90){const u=rnd(),lo=lerp(73.5,89,u),la=lerp(30.2,24.8,u)+rr(-1.2,1.2),x=mx(lo),z=mz(la);if(landAt(x,z)>0.6&&relief(lo,la)<0.4)ST.fg.push(q7(x,z,0));}
  ST.cu=[];{const nx=44,nz=30;for(let i=0;i<nx;i++)for(let k=0;k<nz;k++){if(rnd()<0.45)continue;const x=-XW+(i+rr(0.1,0.9))*2*XW/nx,z=-ZW+(k+rr(0.1,0.9))*2*ZW/nz,lo=lonOf(x),la=latOf(z),land=landAt(x,z)>0.5;
    const q=q7(x,z,land?1:0,idw(ONK,lo,la),idw(WDK,lo,la));q[10]=arid(lo,la);q[11]=wetB(lo,la);q[12]=land?Math.max(0,relief(lo,la)):0;ST.cu.push(q);}}
  const g=L.mcl.g;
  PK=pool(5600,g,'monsun',[1,0],1);PA=pool(1800,g,'monsun',[0.35,0,0,0.8],1);PL=pool(1100,g,'monsun',[0.6,0],1);PC=pool(800,g,'monsun',[0.8,0,0,0.38],1);PF=pool(100,g,'monsun',[0.15,0],0.9);
  /* dust and haze: translucent layers over the deserts */
  [[69,26.5,9,2.6],[64,24,7,2],[72.5,27.5,6,2.2],[52,24,10,2]].forEach(([lo,la,w,hgt],i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),mBasic('#c99a5e',0.2,{depthWrite:false}));
    m.scale.set(w*CX*0.6,hgt,w*CZ*0.45);m.position.set(mx(lo),0,mz(la));m.userData.k=i===3?0.7:1;g.add(m);dust.push(m);});
  /* jets as tubes */
  const jt=(pts,r,col,lay)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>V3(mx(p[0]),p[2],mz(p[1]))));const m=new THREE.Mesh(new THREE.TubeGeometry(c,80,r,10,false),mLam(col,0.32));L[lay].g.add(m);tag(m,'monsun',true);return m;};
  tejM=jt([[106,13,14.4],[96,13.5,14.6],[86,13.5,14.8],[76,13,14.6],[66,12.5,14.4],[56,12,14],[47,11.5,13.6]],0.7,'#ffb347','mjet');
  stjM=jt([[44,LAT0,12],[60,LAT0,12],[76,LAT0,12],[92,LAT0,12],[110,LAT0,12]],0.7,'#ff9f1c','mjet');
  /* jet cores on a north–south cut: wind speed rings on the cut face */
  const jx=col=>{const g=new THREE.Group();[[1,0.2],[0.55,0.38]].forEach(([k,o])=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,48),mBasic(col,o,{depthWrite:false}));m.scale.set(k,k,1);g.add(m);});
    g.rotation.y=Math.PI/2;g.visible=false;L.mjet.g.add(g);return g;};
  JX.tej=jx('#ffb347');JX.stj=jx('#ff9f1c');
  somM=jt([[49,-3,1.4],[50.6,1.5,1.5],[52.3,6,1.5],[55.5,10,1.5],[61,13,1.5],[67,14.5,1.5]],0.55,'#ffd23f','mwind');
  /* trough, limit of the monsoon, isobars */
  isoL=new THREE.LineSegments(geoFrom(new Float32Array(60000)),mLine('#f4f8ff',0.75));isoL.frustumCulled=false;L.miso.g.add(isoL);
  limL=new THREE.LineSegments(geoFrom(new Float32Array(12000)),mLine('#4cd964',1));limL.frustumCulled=false;L.mlim.g.add(limL);
  itzM=new THREE.InstancedMesh(new THREE.BoxGeometry(0.24,0.12,0.07),mBasic('#ff5d5d'),140);itzM.frustumCulled=false;L.mitcz.g.add(itzM);tag(itzM,'monsun');
  /* winds: particles in 1500 m and in the upper troposphere */
  const w=[0,0];
  psys('mwind',1500,L.mwind.g,(p)=>{p.x=rr(-XW,XW);p.z=rr(-ZW,ZW);p.l=rr(2,9);},(p,dt)=>{if(S.t<0)return;
      p.l-=dt;if(p.l<0||Math.abs(p.x)>XW||Math.abs(p.z)>ZW){p.x=rr(-XW,XW);p.z=rr(-ZW,ZW);p.l=rr(4,9);}
      w850(lonOf(p.x),latOf(p.z),w);const vx=w[0]*0.055,vz=-w[1]*0.055,sp=Math.hypot(w[0],w[1]);p.x+=vx*dt;p.z+=vz*dt;p.y=1.5;
      p.tx=p.x-vx*0.45;p.ty=1.5;p.tz=p.z-vz*0.45;const hg=gH(p.x,p.z);p.r=1;p.g=0.82;p.b=0.25;p.a=hg>1.2?0:smooth(1,4,sp)*Math.min(1,p.l)*0.95;});
  psys('mjet',700,L.mjet.g,(p)=>{p.x=rr(-XW,XW);p.z=rr(-ZW,ZW);p.l=rr(2,7);},(p,dt)=>{if(S.t<0)return;
      p.l-=dt;if(p.l<0||Math.abs(p.x)>XW||Math.abs(p.z)>ZW){p.x=rr(-XW,XW);p.z=rr(-ZW,ZW);p.l=rr(3,7);}
      const la=latOf(p.z);wUp(lonOf(p.x),la,w);const vx=w[0]*0.045,vz=-w[1]*0.045,sp=Math.hypot(w[0],w[1]);p.x+=vx*dt;p.z+=vz*dt;p.y=14.4-2.4*smooth(S.stj-9,S.stj-4,la);
      p.tx=p.x-vx*0.4;p.ty=p.y;p.tz=p.z-vz*0.4;const e=w[0]>0;p.r=1;p.g=e?0.62:0.74;p.b=e?0.11:0.28;p.a=smooth(6,16,sp)*Math.min(1,p.l)*0.95;});
  /* airports */
  const AP=[['Mumbai · VABB',72.87,19.09],['Delhi · VIDP',77.1,28.57],['Kolkata · VECC',88.45,22.65],['Chennai · VOMM',80.17,12.99],['Kochi · VOCI',76.39,10.15],['Karachi · OPKC',67.16,24.9],['Dhaka · VGHS',90.4,23.84],['Colombo · VCBI',79.88,7.18]];
  const apm=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09,0.09,0.4,12),mLam('#ffffff'),AP.length),M4=new THREE.Matrix4();
  AP.forEach(([n,lo,la],i)=>{const x=mx(lo),z=mz(la),h=Math.max(0,hAt(x,z));M4.makeTranslation(x,h+0.2,z);apm.setMatrixAt(i,M4);addLabel(n,[x,h+0.5,z],'mcity','monsun',2,'v');});
  L.mcity.g.add(apm);tag(apm,'monsun');
  /* names */
  const nm=(t,lo,la,y,lay,pri)=>addLabel(t,[mx(lo),y,mz(la)],lay||'mgr','monsun',pri||2,'',null,60*K);
  nm('Arabisches Meer',64,14,0.3);nm('Golf von Bengalen',88,15,0.3);nm('Indischer Ozean',75,0,0.3);nm('Himalaya',82,29.3,6.4,'mgr',1);nm('Tibet',88,33,5.2);
  nm('Westghats',74.2,16.3,1.6);nm('Thar-Wüste',71.2,27,0.6);nm('Dekkan',77.8,17.5,0.9);nm('Gangesebene',82,26.1,0.5);nm('Arabien',50,21,1);nm('Somalia',46.5,6.5,1.3);nm('Sri Lanka',80.7,7.6,2.2);
  this.scaleObj=sceneScale('msc',[50,100,180,240,300,390,450,530],18,-XW+0.6,-ZW+0.6);
  /* phenomena */
  const lab=(k,t,l,pri,vf,cls,col)=>{const o=addLabel(t,[0,0,0],l,'monsun',pri,cls||'',col||null);o.vf=vf;LB[k]=o;};
  lab('som','Somali-Jet','mwind',1,()=>S.m>0.3);lab('tej','Tropischer Ostjet (TEJ)','mjet',1,()=>S.tej>0.3);lab('stj','Subtropenjet','mjet',1,()=>S.stj<35.5);
  lab('tib','Tibet-Hoch','mjet',2,()=>S.tej>0.4);lab('trog','Monsuntrog','mitcz',1,()=>S.m>0.35);lab('itcz','ITCZ','mitcz',1,()=>S.m<=0.35);
  lab('lim','Monsungrenze','mlim',1,()=>LB.lim.on);lab('ret','Rückzugslinie','mlim',1,()=>LB.ret.on);
  lab('heat',(EN?'L':'T')+'1000','miso',1,()=>S.heat>0.3,'big','#ff7b6e');lab('dep',(EN?'L':'T')+'990','miso',1,()=>S.dep>0.3,'big','#ff7b6e');lab('wh','H1020','miso',1,()=>S.ne>0.5,'big','#7fb0ff');
  lab('depc','Monsuntief','mcl',1,()=>S.dep>0.35);lab('oro','Steigungsregen','mcl',1,()=>S.m>0.45&&S.brk<0.5);lab('cher','Cherrapunji','mcl',2,()=>S.m>0.45);
  lab('brk','Pause: Regen am Himalaya','mcl',1,()=>S.brk>0.5);lab('nem','Nordostmonsun','mcl',1,()=>S.nem>0.45);lab('fog','Nebel in der Gangesebene','mcl',1,()=>S.fog>0.4);
  lab('dust','Staub und Dunst','mcl',1,()=>S.dust>0.45);lab('pm',"Nor'wester (Gewitter)",'mcl',2,()=>S.pm>0.55);lab('up','Auftrieb: kühles Wasser, Sc','mcl',2,()=>S.m>0.5);
  lab('swm','Südwestmonsun','mwind',1,()=>S.m>0.45);lab('ov','Onset-Wirbel','mcl',1,()=>S.ov>0.4);lab('rs','Regenschatten','mcl',2,()=>S.m>0.45&&S.brk<0.5);lab('wd','Westwindstörung','mcl',1,()=>S.wdi>0.4);lab('nemw','Nordostmonsun','mwind',2,()=>S.ne>0.45);
  LB.som.p.set(mx(53.5),2.4,mz(8.5));LB.rs.p.set(mx(76.6),3.2,mz(16.6));LB.tej.p.set(mx(70),15.6,mz(13));LB.tib.p.set(mx(88),13.5,mz(31.5));LB.oro.p.set(mx(73.4),7.5,mz(16));LB.cher.p.set(mx(91.7),3.4,mz(25.3));
  LB.brk.p.set(mx(84),11,mz(28));LB.nem.p.set(mx(80.6),9,mz(10.5));LB.fog.p.set(mx(80),1.2,mz(27));LB.dust.p.set(mx(69),3.6,mz(26.5));LB.pm.p.set(mx(89),11,mz(23.6));LB.up.p.set(mx(55),1.9,mz(15));
  LB.swm.p.set(mx(66),2.2,mz(11));LB.nemw.p.set(mx(86),2.2,mz(17));LB.heat.p.set(mx(69),0.6,mz(27.5));LB.wh.p.set(mx(74.5),0.9,mz(28));
 },
 frame(dt,now){
  if(!G||S.t<0)return;
  {const w=sec.mode==='we';JX.tej.visible=w&&S.tej>0.1;JX.stj.visible=w&&S.stj<36.5;
   if(w){const c=sec.c-0.03;JX.tej.position.set(c,14.4,mz(13));JX.tej.scale.set(2.3,1.6+1.2*S.tej,1);JX.stj.position.set(c,12,mz(S.stj));JX.stj.scale.set(1.7,2,1);
     LB.tej.p.set(c,16.9,mz(13));LB.stj.p.set(c,14.6,mz(S.stj));LB.tib.p.set(c,11.8,mz(30.5));}
   else{LB.tej.p.set(mx(70),15.6,mz(13));LB.stj.p.set(mx(62),13.4,mz(S.stj));LB.tib.p.set(mx(88),13.5,mz(31.5));}}
  if(S.t!==lastC&&(!TL.play||now-lastCT>140)){recolour();lastC=S.t;lastCT=now;}
  const f=this.flash;
  if(anim&&L.mcl.on&&(S.m>0.2||S.nem>0.4||S.pm>0.4)&&PK.i>40){if(now>(this.nF||0)){const m=PK.m.userData.m0,i=Math.floor(rnd()*PK.i)*16;f[0]=m[i+12];f[1]=m[i+13]*0.6;f[2]=m[i+14];this.fE=now+190;this.nF=now+600+rnd()*1800;}
    const left=(this.fE||0)-now;f[3]=left>0&&(left>120||left<70)?0.9:0;}else f[3]=0;
 }};
/* lines and labels that follow the season */
const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E4=new THREE.Euler(),Vs=new THREE.Vector3(1,1,1),Vp=new THREE.Vector3();
const lines=s=>{
  /* isobars every 2 hPa, not over the high ground */
  {const F=new Float32Array((NXg+1)*(NZg+1));for(let k=0;k<=NZg;k++)for(let i=0;i<=NXg;i++)F[k*(NXg+1)+i]=pres(lonOf(gx(i)),latOf(gz(k)));
   const a=isoL.geometry.attributes.position.array;let n=0;const sk=o=>HGG[o]>1.5||HGG[o+1]>1.5||HGG[o+NXg+1]>1.5||HGG[o+NXg+2]>1.5;
   for(let P=990;P<=1024;P+=2)n=contour(F,P,a,n,(x,z)=>Math.max(0,gH(x,z))+0.12,sk);
   isoL.geometry.attributes.position.needsUpdate=true;isoL.geometry.setDrawRange(0,n/3);
   let lo=1e9,li=0;for(let i=0;i<F.length;i++){const ii=i%(NXg+1),kk=Math.floor(i/(NXg+1)),la=latOf(gz(kk)),lon=lonOf(gx(ii));if(la>20&&la<32&&lon>62&&lon<76&&F[i]<lo){lo=F[i];li=i;}}
   const sm=(o,v)=>{const e=o.el.querySelector('small');const t=String(Math.round(v));if(e&&e.textContent!==t){e.textContent=t;o.w=0;}};
   sm(LB.heat,lo);LB.heat.p.set(gx(li%(NXg+1)),0.6,gz(Math.floor(li/(NXg+1))));sm(LB.dep,pres(s.dlo,s.dla));LB.dep.p.set(mx(s.dlo),0.8,mz(s.dla));sm(LB.wh,pres(74.5,28));}
  /* northern limit of the monsoon while it advances, and the withdrawal line */
  {const a=limL.geometry.attributes.position.array;let n=0;const yo=(x,z)=>Math.max(0,gH(x,z))+0.25;
   const adv=s.t>146&&s.t<193,ret=s.t>254&&s.t<292;LB.lim.on=adv;LB.ret.on=ret;
   if(adv)n=contour(ONG,s.t,a,n,yo);else if(ret)n=contour(WDG,s.t,a,n,yo);
   limL.material.color.set(ret?'#ff9f43':'#4cd964');limL.geometry.attributes.position.needsUpdate=true;limL.geometry.setDrawRange(0,n/3);
   if(n>=6){let b=1e9,bx=0,bz=0;for(let i=0;i<n;i+=3){const x=a[i],z=a[i+2],d=Math.abs(x-mx(adv?76:72))+Math.abs(z-mz(22))*0.2;if(d<b){b=d;bx=x;bz=z;}}(adv?LB.lim:LB.ret).p.set(bx,1.2,bz);}
   const t=`${adv?(EN?'Northern limit of the monsoon':'Monsungrenze'):(EN?'Withdrawal line':'Rückzugslinie')} · ${dayTxt(s.t)}`;const o=adv?LB.lim:LB.ret;if(o.el.textContent!==t){o.el.textContent=t;o.w=0;}}
  /* trough or ITCZ as a dashed red line */
  {const sum=s.m>0.35,l0=sum?66:44,l1=sum?96:110;let c=0;
   for(let lo=l0;lo<=l1&&c<140;lo+=0.62){const la=trLat(lo),x=mx(lo),z=mz(la),x2=mx(lo+0.3),z2=mz(trLat(lo+0.3)),h=Math.max(0,gH(x,z));
     Vp.set(x,h+0.3,z);Q4.setFromEuler(E4.set(0,Math.atan2(-(z2-z),x2-x),0));M4.compose(Vp,Q4,Vs);itzM.setMatrixAt(c++,M4);}
   itzM.count=c;itzM.instanceMatrix.needsUpdate=true;
   const lx=sum?79.5:58;(sum?LB.trog:LB.itcz).p.set(mx(lx),1.4,mz(trLat(lx)));}
  /* jets */
  tejM.visible=s.tej>0.06;tejM.material.opacity=0.08+0.3*s.tej;stjM.visible=s.stj<36.5;stjM.position.z=mz(s.stj);somM.visible=s.m>0.12;somM.material.opacity=0.1+0.3*s.m;
  {const t=`${EN?'Somali jet':'Somali-Jet'} · ${Math.round(35*s.m)} kt`;if(LB.som.el.textContent!==t){LB.som.el.textContent=t;LB.som.w=0;}
   const u=`${EN?'Tropical easterly jet (TEJ)':'Tropischer Ostjet (TEJ)'} · FL450 · ${Math.round(70*s.tej)} kt`;if(LB.tej.el.textContent!==u){LB.tej.el.textContent=u;LB.tej.w=0;}
   const v=`${EN?'Subtropical jet':'Subtropenjet'} · FL390`;if(LB.stj.el.textContent!==v){LB.stj.el.textContent=v;LB.stj.w=0;}}
};
const labs=s=>{LB.depc.p.set(mx(s.dlo),11,mz(s.dla));LB.ov.p.set(mx(s.olo),12.5,mz(s.ola));LB.wd.p.set(mx(s.wdx),10.5,mz(31.5));};
regScene(MON);
}
