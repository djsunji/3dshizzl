/* ---------- special scene: hurricane, from the tropical wave to the remnant low ---------- */
/* Storm-relative frame: north up, 1 unit = 40 km, heights up to 18 km. The storm moves west-north-west and reaches a coast
   running north–south on day 8; sea and coast move under it. Intensity, sizes and life cycle after typical Atlantic hurricanes
   (NHC, Saffir-Simpson scale: TS from 34 kt, hurricane from 64 kt, category 5 from 137 kt). */
{
Object.assign(LBL_EN,{'Auge':'Eye','Augenwand':'Eyewall','Äussere Augenwand':'Outer eyewall','Graben (Moat)':'Moat','Spiralband':'Rainband',
 'Cirrusschirm (Ausfluss)':'Cirrus canopy (outflow)','Zentrale dichte Bewölkung (CDO)':'Central dense overcast (CDO)','Hot Towers':'Hot towers',
 'Gewitterhaufen in der Welle':'Thunderstorm clusters in the wave','Passat-Cumulus':'Trade wind cumulus','Einströmen am Boden':'Inflow near the surface',
 'Aufsteigen in der Augenwand':'Rising in the eyewall','Ausfluss in der Höhe':'Outflow aloft','Absinken im Auge, warmer Kern':'Sinking in the eye, warm core',
 'Absinken weit draussen':'Sinking far out','Gefährlicher Halbkreis':'Dangerous semicircle','Sturmflut':'Storm surge','Kalte Spur':'Cold wake','Meer':'Sea',
 'Kerndruck':'Central pressure','Küste':'Coast','Landfall':'Landfall','Schwere Turbulenz in der Augenwand':'Severe turbulence in the eyewall',
 'Turbulenz in den Spiralbändern':'Turbulence in the rainbands','Vereisung zwischen 0 °C und −20 °C':'Icing between 0 °C and −20 °C',
 'Nullgradgrenze ≈ FL160':'Freezing level ≈ FL160','Böen und Windscherung':'Gusts and wind shear'});
const KM=40,ku=k=>k/KM,TAU=6.2832;
/* intensity over the days: maximum wind (kt), central pressure (hPa), radius of maximum wind (km), shape of the wind profile */
const VK=[[0,25],[1.5,30],[2.6,42],[3.5,60],[4,70],[5,115],[6,145],[6.4,140],[6.9,112],[7.5,125],[8,120],[8.3,85],[8.8,50],[9.4,30],[10,20]],
  PK=[[0,1010],[1.5,1007],[2.6,1001],[3.5,991],[4,985],[5,950],[6,920],[6.4,922],[6.9,944],[7.5,934],[8,940],[8.3,965],[8.8,986],[9.4,999],[10,1006]],
  RMK=[[0,130],[1.5,95],[2.6,65],[4,38],[5,28],[6,21],[6.6,18],[6.85,32],[7.2,42],[7.6,38],[8,36],[8.5,46],[9.2,62],[10,90]],BK=[[0,1],[4,1.3],[6,1.7],[8,1.5],[10,1.05]],
/* structure: organisation, clear eye, inner and outer eyewall (strength, radius km), cloud top, canopy, CDO, rain bands, clusters in the wave */
  ORG=[[0,0],[1.5,0.3],[2.6,0.55],[4,0.85],[5,1],[8,1],[8.4,0.75],[9,0.4],[9.6,0.15],[10,0.05]],
  EYE=[[0,0],[3.6,0],[4.2,0.45],[5,0.9],[6,1],[6.5,0.9],[6.9,0.35],[7.3,0.7],[7.6,0.9],[8,0.8],[8.3,0.35],[8.7,0]],
  W1=[[2.8,0],[4.2,0.7],[5,1],[6.4,1],[6.8,0.5],[7.15,0]],R1=[[2.8,45],[4.2,36],[5,28],[6,20],[6.6,16],[7.15,13]],
  FILL=[[0,1],[3.6,1],[4.4,0.3],[5,0],[8.1,0],[8.6,0.5],[9.1,1]],
  W2=[[6.2,0],[6.55,0.6],[6.9,1],[8,1],[8.35,0.6],[8.8,0.2],[9.2,0]],R2=[[6.2,85],[6.6,66],[7,50],[7.5,40],[8,37],[8.5,46],[9.2,62]],
  TOPK=[[0,12.5],[2.6,14],[4,15],[6,16.5],[8,16],[9,13],[10,10]],
  RCAN=[[0,120],[1.5,180],[2.6,250],[4,330],[6,450],[7.2,520],[8,500],[9,380],[10,250]],CANO=[[0,0.3],[1.5,0.45],[2.6,0.7],[4,0.85],[6,1],[8.2,1],[9,0.55],[10,0.15]],
  RCDO=[[0,0],[1.5,50],[2.6,100],[4,140],[6,170],[7.2,200],[8,190],[8.8,120],[9.6,60],[10,30]],
  RBND=[[0,150],[1.5,250],[2.6,320],[4,380],[6,400],[8,420],[9,380],[10,300]],WB=[[0,0.15],[1.5,0.45],[2.6,0.8],[4,1],[8.4,1],[9.2,0.55],[10,0.25]],
  WPRE=[[0,1],[1.2,0.8],[2.2,0.3],[3,0]],HOT=[[4.3,0],[4.7,1],[5.4,1],[5.9,0]],LANDF=[[7.9,1],[8.4,0.55],[9.2,0.3],[10,0.15]],SURGE=[[7.6,0],[8,1],[8.3,0.55],[8.7,0]],
/* track: heading (degrees) and speed (units per day) */
  HB=[[0,276],[4,285],[8,297],[10,312]],SPK=[[0,12],[5,10],[8,8],[10,6]];
const TN=1000,PX=new Float32Array(TN+1),PZ=new Float32Array(TN+1);
{const vel=t=>{const b=kl(HB,t)*Math.PI/180,s=kl(SPK,t)/100;return [Math.sin(b)*s,-Math.cos(b)*s];};
 for(let i=801;i<=TN;i++){const d=vel((i-0.5)/100);PX[i]=PX[i-1]+d[0];PZ[i]=PZ[i-1]+d[1];}
 for(let i=799;i>=0;i--){const d=vel((i+0.5)/100);PX[i]=PX[i+1]-d[0];PZ[i]=PZ[i+1]-d[1];}}
const trk=t=>{const f=clamp(t,0,10)*100,i=Math.min(TN-1,Math.floor(f)),a=f-i;return [PX[i]+(PX[i+1]-PX[i])*a,PZ[i]+(PZ[i+1]-PZ[i])*a];};
/* coast in earth coordinates: land lies west of it; the storm reaches it at (0,0) */
const C0=0.8*Math.sin(0.7)+0.45*Math.sin(2.3),hCoast=Z=>0.8*Math.sin(0.19*Z+0.7)+0.45*Math.sin(0.47*Z+2.3)+0.18*Math.sin(1.3*Z)-C0;
/* state of the storm at the current time */
const S0={t:-1};
const hstate=t=>{const s=S0;s.t=t;s.v=kl(VK,t);s.pc=kl(PK,t);s.rm=kf(RMK,t);s.B=kl(BK,t);s.org=kf(ORG,t);s.eye=kf(EYE,t);
  s.w1=kf(W1,t);s.r1=kf(R1,t);s.fill=kf(FILL,t);s.w2=kf(W2,t);s.r2=kf(R2,t);s.top=kf(TOPK,t);s.rcan=kf(RCAN,t);s.cano=kf(CANO,t);s.rcdo=kf(RCDO,t);
  s.rbnd=kf(RBND,t);s.wb=kf(WB,t);s.wpre=kf(WPRE,t);s.hot=kf(HOT,t);s.landf=kf(LANDF,t);s.surge=kf(SURGE,t);
  const b=kl(HB,t)*Math.PI/180;s.ux=Math.sin(b);s.uz=-Math.cos(b);s.rx=-s.uz;s.rz=s.ux;s.sp=kl(SPK,t);s.c=s.sp*KM/24/1.852;s.vs=Math.max(10,s.v-0.7*s.c);
  const p=trk(t);s.px=p[0];s.pz=p[1];s.dp=Math.max(1,1012-s.pc);s.re=s.w2>s.w1?s.r2:s.r1;
  s.cat=catOf(s.v,t);return s;};
const catOf=(v,t)=>v<34?(t<1.5?-1:0):v<64?0.5:v<83?1:v<96?2:v<113?3:v<137?4:5;
const catT=c=>c<0?(EN?'Disturbance':'Störung'):c===0?'TD':c===0.5?'TS':(EN?'Cat. ':'Kat. ')+c;
const CATC={'-1':'#c8d0da','0':'#5ebaff','0.5':'#00e6e0','1':'#ffffcc','2':'#ffe775','3':'#ffc140','4':'#ff8f20','5':'#ff6060'};
/* wind (kt): Holland profile plus the motion of the storm on the right-hand side */
const vSym=r=>{if(r<0.5)return 0;const x=Math.pow(S0.rm/r,S0.B);return S0.vs*Math.sqrt(x*Math.exp(1-x));};
const wnd=(x,z)=>{const r=Math.hypot(x,z)*KM;if(r<0.5)return 0;return Math.max(0,vSym(r)+S0.c*((x*S0.rx+z*S0.rz)*KM/r)*Math.min(1,r/S0.rm));};
const isLand=(x,z)=>hCoast(S0.pz+z)>S0.px+x;
/* radius of an eyewall at height y: it leans outwards with height (stadium effect) */
const reAt=(R,y)=>ku(R)*(1+0.8*Math.pow(clamp(y/12,0,1.4),1.6));
const shY=(y,top)=>0.62+0.38*clamp(y/top,0,1);

let HZ=null,HZM={},G=null,PEW=null,PEF,PBD,PST,PCD,PCI,PPR,PCU,EJ,EF,BJ,HT,PR,PRP,CDOG,CIG,CUG,sstM=null,isoL,windM=[],windL=[],trkP,trkF,trkM,eyeArr;
const LB={},FP=[];let lastG=-9,lastGT=0,lastS=-9,lastST=0,nF=0,fEnd=0;
const NA=64,NL=19,NB=4,NE=64,BETA=0.31,NW=96;

/* ---------- clouds ---------- */
const wall=(P,k,R,w,s,rot)=>{
  if(w<0.02)return;const Ru=ku(R),top=s.top,na=clamp(Math.round(TAU*Ru*1.5/0.11),18,NA),A=0.13+0.12*Math.min(1,Ru);
  for(let j=0;j<na;j++)for(let l=0;l<NL;l++){
    const y=0.7+l*0.85;if(y>top-0.5)break;
    const q=((k*NA+j)*NL+l)*4,r1=EJ[q],r2=EJ[q+1],r3=EJ[q+2],r4=EJ[q+3];if(r1>w*1.12)continue;
    const a=A*(0.75+0.5*r2)*(0.55+0.45*w),ang=(j+r3*0.7)/na*TAU+rot,rr=reAt(R,y)+a*0.95+(r4-0.5)*0.06,x=Math.cos(ang)*rr,z=-Math.sin(ang)*rr;
    if(s.landf<1&&r1>w*s.landf&&isLand(x,z))continue;
    P.add(x,y+(r3-0.5)*0.35,z,a,0.5+0.22*r2,a,shY(y,top),0);}
  /* hot towers: overshooting tops in the eyewall while the storm deepens rapidly */
  if(k===0&&s.hot>0.05)for(let h=0;h<4;h++){const ang=HT[h*4]*TAU+rot,rr=reAt(R,top)+0.12,hh=s.hot*(1+0.9*HT[h*4+1]);
    for(let y=top-1.2;y<top-0.3+hh;y+=0.45){const f=(y-top+1.2)/(hh+0.9),a=0.24*(1-0.5*f);P.add(Math.cos(ang)*rr,y,-Math.sin(ang)*rr,a,0.42,a,1,0);}
    if(FP.length<48)FP.push([Math.cos(ang)*rr,top-3,-Math.sin(ang)*rr]);}
};
const eyeFill=(P,s)=>{
  /* convection fills the centre before the eye forms and after landfall, inside the innermost eyewall */
  const fill=s.fill*smooth(0.12,0.6,s.org),top=s.top,R=s.w1>0.15?s.r1:s.re;
  for(let i=0;i<220;i++){const q=i*5;if(EF[q]>fill)continue;
    const y=1+EF[q+1]*(top-2.2),rr=Math.sqrt(EF[q+2])*reAt(R,y)*1.05,ang=EF[q+3]*TAU,a=0.18+0.12*EF[q+4];
    P.add(Math.cos(ang)*rr,y,-Math.sin(ang)*rr,a,0.6,a,shY(y,top),0);}
  /* low stratocumulus at the bottom of the clear eye */
  for(let i=220;i<300;i++){const q=i*5;if(EF[q]>s.eye*0.9)continue;
    const y=0.6+EF[q+1]*1.4,rr=Math.sqrt(EF[q+2])*ku(R)*0.85,ang=EF[q+3]*TAU,a=0.08+0.08*EF[q+4];
    P.add(Math.cos(ang)*rr,y,-Math.sin(ang)*rr,a,0.25,a,0.86,0);}
};
let bandAt=null;
const bands=(PB,PS,s,rot)=>{
  const Rin=ku(Math.max(s.re,25))*2.3+0.4,Rout=ku(s.rbnd),top=s.top,jit=(1-s.org)*1.3;bandAt=null;
  if(Rout<=Rin+0.3)return;const Lr=Math.log(Rout/Rin);
  for(let b=0;b<NB;b++){const pb=b*1.5708+rot,wB=s.wb*[1,0.9,0.75,0.6][b];
    for(let e=0;e<NE;e++){const q=(b*NE+e)*6,sv=(e+0.5)/NE,env=0.55+0.45*Math.sin(sv*9+b*2.1+s.t*1.3),f=clamp((wB*env*(1-0.35*sv)-BJ[q])/0.18,0,1);if(f<=0)continue;
      const r=Rin*Math.exp(Lr*sv),ph=pb-Math.log(r/Rin)/BETA,cx=Math.cos(ph),cz=-Math.sin(ph),x=cx*r+(BJ[q+1]-0.5)*(0.3+jit),z=cz*r+(BJ[q+2]-0.5)*(0.3+jit);
      let ff=f;if(s.landf<1&&isLand(x,z))ff*=s.landf;if(ff<0.05)continue;
      const tb=lerp(top-1.2,8.5,sv)*(0.72+0.28*BJ[q+3])*(0.45+0.55*ff),a=(0.2+0.12*BJ[q+4])*(0.6+0.4*ff);
      for(let y=0.9;y<tb;y+=1.05){const k=y/tb,ak=a*(1-0.25*k);PB.add(x+(BJ[q+5]-0.5)*0.15*k,y,z,ak,0.55,ak,shY(y,top),0);}
      /* stratiform rain beside the cells */
      if(tb>6)for(let m=0;m<2;m++){const o=(m?1:-1)*(0.35+0.3*BJ[q+3]);PS.add(x+cx*o,5.4+1.6*BJ[q+4],z+cz*o,0.5*ff+0.1,0.7,0.42*ff+0.08,0.9,ph+1.5708);}
      if(tb>9&&FP.length<48&&(e&3)===0)FP.push([x,tb*0.55,z]);
      if(b===0&&!bandAt&&sv>0.7)bandAt=[x,4.5,z];}}
};
const cdo=(P,s,rot)=>{
  const Rc=ku(s.rcdo),top=s.top,on=smooth(0.2,0.55,s.org);if(Rc<0.2||on<0.02)return;
  for(let l=0;l<2;l++){const y=l?top-3.8:top-6.4,bh=l?1.2:1.5,reye=reAt(s.re,y)+0.62;
    for(let i=0;i<CDOG.length;i++){const g=CDOG[i],r=g[0];if(r>Rc+0.5)break;
      if(g[2+l]>clamp((Rc-r)/2+0.4,0,1)*on)continue;if(r<reye&&g[4]<s.eye)continue;
      const ang=g[1]+rot,a=(0.42+0.1*g[3])*(0.6+0.4*clamp((Rc-r)/1.5,0,1)),x=Math.cos(ang)*r,z=-Math.sin(ang)*r;
      if(s.landf<1&&g[3]>s.landf+0.3&&isLand(x,z))continue;
      P.add(x,y+(g[2]-0.5)*0.6,z,a,bh,a,0.85+0.15*l,0);}}
};
/* cirrus canopy: a closed shield over the core, feathery outflow streaks at the edge that curve anticyclonically */
const canopy=(P,s,rot)=>{
  const Rc=Math.max(ku(s.rcan),1),top=s.top,eyeR=reAt(s.re,top)+0.15;
  for(let i=0;i<CIG.length;i++){const g=CIG[i],r=g[0];if(r>Rc+1)break;
    if(g[2]>clamp((Rc-r)/1.6+0.35,0,1)*s.cano)continue;
    const e=smooth(0.5,1,r/Rc),a=(0.6+0.8*g[3]*g[3])*(0.45+0.55*smooth(eyeR,eyeR+3,r)),c=lerp(0.75,0.22,e)*(0.75+0.5*g[4]);
    if(r-a*1.45<eyeR&&g[4]<s.eye)continue;
    const ang=g[1]+rot,y=top-0.9-2.2*Math.pow(r/Rc,2)+(g[3]-0.5)*0.5;
    P.add(Math.cos(ang)*r,y,-Math.sin(ang)*r,a,0.3+0.12*(1-e),c,1,ang-0.75+(g[4]-0.5)*0.6);}
};
let preAt=null;
const pre=(P,s)=>{
  preAt=null;if(s.wpre<0.02)return;const conv=smooth(0,2.8,s.t)*0.8;let best=1e9;
  for(let c=0;c<8;c++){const q=c*8,lf=0.5+0.5*Math.sin(TAU*(s.t/0.9+PR[q])),st=s.wpre*(0.35+0.65*lf);if(st<0.12)continue;
    const cx=PRP[c][0]*(1-conv),cz=PRP[c][1]*(1-conv),top=9+5*st,a=0.22+0.15*st;
    for(let k=0;k<3;k++){const tx=cx+(PR[q+1+k]-0.5)*1.4,tz=cz+(PR[q+4+k]-0.5)*1.4;for(let y=0.9;y<top;y+=0.9)P.add(tx,y,tz,a,0.55,a,shY(y,top),0);}
    /* the anvil drifts west with the easterly wind aloft */
    const n=Math.round(10*st);for(let k=0;k<n;k++)P.add(cx-0.3-k*0.2,top-0.5-k*0.04,cz+(PR[q+7]-0.5)*0.6*k*0.2,0.55,0.32,0.45,1,0);
    if(FP.length<48)FP.push([cx,top*0.5,cz]);
    const d=Math.hypot(cx-2,cz-2);if(d<best){best=d;preAt=[cx,top+0.4,cz];}}
};
const cu=(P,s)=>{
  const Rc=ku(s.rcan),W=2*XW,Wz=2*ZW;
  for(let i=0;i<CUG.length;i++){const g=CUG[i],x=((g[0]-s.px)%W+W)%W-XW,z=((g[1]-s.pz)%Wz+Wz)%Wz-ZW,r=Math.hypot(x,z);
    /* fields of cumulus with gaps, thinner where the air sinks around the storm */
    if(g[2]>smooth(Rc*0.85,Rc*1.3+1.5,r)*(0.1+0.75*smooth(0.36,0.7,vn(g[0]*0.33+5,g[1]*0.33))))continue;
    /* a small cluster of soft, flat-based puffs (single puffs under about 0.22 units look blocky in the cloud volume) */
    const a=(0.22+0.14*g[3]*g[3])*(isLand(x,z)?1.15:1),y=1.05+0.25*g[4],n=1+Math.floor(g[4]*2.99),an=g[5]*TAU;
    for(let k=0;k<n;k++){const o=k?0.24+0.1*k:0,ak=a*(k?0.8:1);P.add(x+Math.cos(an+k*2.4)*o*a*2,y+(k?-0.05:0),z+Math.sin(an+k*2.4)*o*a*2,ak,0.3+0.12*g[3],ak*0.9,0.9+0.04*k,an);}
    if(g[5]<0.18){P.add(x+0.05,y+0.65,z,a*0.8,0.45,a*0.8,0.98,0);if(g[5]<0.07)P.add(x+0.1,y+1.3,z,a*0.62,0.45,a*0.62,1,0);}}
};
const clouds=s=>{
  FP.length=0;const rE=s.t*2.2,rB=s.t*0.7,rC=-s.t*0.3;
  PEW.begin();wall(PEW,0,s.r1,s.w1,s,rE);wall(PEW,1,s.r2,s.w2,s,rE*0.6);PEW.end();
  PEF.begin();eyeFill(PEF,s);PEF.end();
  PBD.begin();PST.begin();bands(PBD,PST,s,rB);PBD.end();PST.end();
  PCD.begin();cdo(PCD,s,rB*0.5);PCD.end();
  PCI.begin();canopy(PCI,s,rC);PCI.end();
  PPR.begin();pre(PPR,s);PPR.end();
  PCU.begin();cu(PCU,s);PCU.end();
};

/* ---------- sea, coast and storm surge ---------- */
const MUD=hexA('#80784f'),SEA0=hexA('#1b578f'),SEA1=hexA('#2f93b8'),FOAM=hexA('#dfe9f2'),SAND=hexA('#e6d5a3'),GR0=hexA('#5b8b46'),GR1=hexA('#3a6833'),GR2=hexA('#8f9a62');
const surgeW=Z=>S0.surge*0.5*Math.exp(-(((Z+1.1)/2.3)**2));
const paint=()=>{const s=S0;
/* the land height passes smoothly through sea level, so the coast is a smooth line between the grid points */
  G.paint((x,z,c)=>{const X=s.px+x,Z=s.pz+z,d=hCoast(Z)-X;
      if(d>0){c[0]=MUD[0];c[1]=MUD[1];c[2]=MUD[2];return;}
      mixC(c,SEA0,SEA1,smooth(-1.8,0,d)*0.85);
      const n=0.92+0.16*vn(X*1.3,Z*1.3);c[0]*=n;c[1]*=n;c[2]*=n;
      const f=smooth(42,125,wnd(x,z))*(0.45+0.25*vn(X*3.1+7,Z*3.1));if(f>0.01)mixC(c,c,FOAM,f);},
    (x,z,c)=>{const X=s.px+x,Z=s.pz+z,d0=hCoast(Z)-X,d=s.surge>0.02?d0-surgeW(Z):d0;
      const n=fbm(X*0.35,Z*0.35);
      if(d0<0.12){c[0]=SAND[0];c[1]=SAND[1];c[2]=SAND[2];}else{mixC(c,GR0,GR1,n);mixC(c,c,GR2,smooth(6,12,d0)*0.7);}
      return Math.max(-0.15,Math.min(d*0.4,0.03))+(d>0?0.22*smooth(0.2,3.5,d)*(0.5+0.5*n)+0.45*smooth(6,12,d)*fbm(X*0.6+3,Z*0.6):0);});
};
/* sea surface temperature: warm sea, cooler in the north, and the cold wake that the storm stirs up behind and to the right of its track */
const sstAt=(x,z)=>{const s=S0,X=s.px+x,Z=s.pz+z;let T=29.2-3.8*smooth(-2,-16,Z)+0.35*(vn(X*0.15+11,Z*0.15)-0.5)*2;
  const al=-(x*s.ux+z*s.uz);if(al>0){const tau=al/Math.max(1,s.sp),vp=s.t-tau>0?kl(VK,s.t-tau):0,lat=x*s.rx+z*s.rz;
    T-=3.8*Math.pow(vp/145,1.4)*Math.exp(-(((lat-0.9)/2.4)**2))*(1-Math.exp(-tau/0.35));}
  return T;};
const SSTC=[[24,'#2b6cb0'],[25.5,'#3f9bd6'],[26.5,'#7fd8d0'],[27.5,'#ffe08a'],[28.5,'#ffb347'],[29.5,'#ff7a33'],[30.5,'#d9412b']].map(([t,c])=>[t,hexA(c)]);
const sstCol=(T,c)=>{if(T<=SSTC[0][0])return mixC(c,SSTC[0][1],SSTC[0][1],0);for(let i=1;i<SSTC.length;i++)if(T<=SSTC[i][0]){const a=SSTC[i-1],b=SSTC[i];return mixC(c,a[1],b[1],(T-a[0])/(b[0]-a[0]));}return mixC(c,SSTC[6][1],SSTC[6][1],0);};
const paintSST=()=>{const p=sstM.geometry.attributes.position,c=sstM.geometry.attributes.color.array,cc=[0,0,0];
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(isLand(x,z)){c[i*4+3]=0;continue;}const T=sstAt(x,z);sstCol(T,cc);
    const iso=1-0.5*Math.exp(-(((T-26.5)/0.16)**2));c[i*4]=cc[0]*iso;c[i*4+1]=cc[1]*iso;c[i*4+2]=cc[2]*iso;c[i*4+3]=0.86;}
  sstM.geometry.attributes.color.needsUpdate=true;};

/* ---------- isobars, wind radii, track ---------- */
const isobars=s=>{const a=isoL.geometry.attributes.position.array;let n=0;
  for(const o of LB.iso)o.r=0;
  for(let P=Math.ceil((s.pc+1.5)/4)*4;P<=1008;P+=4){const q=(P-s.pc)/s.dp;if(q<=0||q>=0.995)continue;const r=ku(s.rm*Math.pow(-Math.log(q),-1/s.B));if(r<0.04||r>40||n>=a.length-720)continue;
    for(let k=0;k<120;k++){const a0=k/120*TAU,a1=(k+1)/120*TAU;a[n++]=Math.cos(a0)*r;a[n++]=0.3;a[n++]=-Math.sin(a0)*r;a[n++]=Math.cos(a1)*r;a[n++]=0.3;a[n++]=-Math.sin(a1)*r;}
    const o=LB.iso.find(o=>o.P===P);if(o)o.r=r;}
  isoL.geometry.attributes.position.needsUpdate=true;isoL.geometry.setDrawRange(0,n/3);
  for(const o of LB.iso){const ang=-1.2+0.12*LB.iso.indexOf(o);o.p.set(Math.cos(ang)*o.r,0.32,-Math.sin(ang)*o.r);}
  const t=`${Math.round(s.pc)} hPa`;if(LB.core.el.textContent!==t){LB.core.el.textContent=t;LB.core.w=0;}};
const windRadii=s=>{const TH=[34,50,64];
  for(let k=0;k<3;k++){const P=windM[k].geometry.attributes.position.array,Lp=windL[k].geometry.attributes.position.array,y=0.26+k*0.008;let any=false;
    for(let j=0;j<=NW;j++){const ph=j/NW*TAU,cx=Math.cos(ph),cz=-Math.sin(ph),cs=cx*s.rx+cz*s.rz,V=r=>vSym(r)+s.c*cs*Math.min(1,r/s.rm);let r=0;
      if(V(s.rm)>TH[k]){let lo=s.rm,hi=1600;for(let i=0;i<24;i++){const m=(lo+hi)/2;if(V(m)>TH[k])lo=m;else hi=m;}r=ku(lo);any=true;}
      P[(j+1)*3]=cx*r;P[(j+1)*3+1]=y;P[(j+1)*3+2]=cz*r;if(j<NW){Lp[j*3]=cx*r;Lp[j*3+1]=y+0.004;Lp[j*3+2]=cz*r;}
      if(j===75){LB.wr[k].r=r;LB.wr[k].p.set(cx*r,0.12,cz*r);}
      if(k===0&&Math.abs(cs-1)<0.0007+1/NW)LB.half.r=r;}
    windM[k].visible=windL[k].visible=any;windM[k].geometry.attributes.position.needsUpdate=true;windL[k].geometry.attributes.position.needsUpdate=true;}
  let r34=0;{const ph=Math.atan2(-s.rz,s.rx);const P=windM[0].geometry.attributes.position.array,j=Math.round(((ph%TAU)+TAU)%TAU/TAU*NW)%NW;r34=Math.hypot(P[(j+1)*3],P[(j+1)*3+2]);}
  LB.half.r=r34;LB.half.p.set(s.rx*r34*0.62,0.15,s.rz*r34*0.62);};
const track=s=>{const A=trkP.geometry.attributes.position.array,B=trkF.geometry.attributes.position.array;let na=0,nb=0;
  for(let i=0;i<=200;i++){const d=i*0.05,p=trk(d),x=p[0]-s.px,z=p[1]-s.pz;
    if(d<=s.t+0.025){A[na++]=x;A[na++]=0.32;A[na++]=z;}if(d>=s.t-0.025){B[nb++]=x;B[nb++]=0.32;B[nb++]=z;}}
  trkP.geometry.attributes.position.needsUpdate=true;trkP.geometry.setDrawRange(0,na/3);trkF.geometry.attributes.position.needsUpdate=true;trkF.geometry.setDrawRange(0,nb/3);
  const M=new THREE.Matrix4(),C=new THREE.Color();
  for(let d=0;d<=10;d++){const p=trk(d),x=p[0]-s.px,z=p[1]-s.pz;M.makeTranslation(x,0.33,z);trkM.setMatrixAt(d,M);C.set(CATC[String(catOf(kl(VK,d),d))]);if(d>s.t+0.01)C.multiplyScalar(0.55);trkM.setColorAt(d,C);
    const o=LB.day[d];if(o){o.p.set(x,0.12,z);o.past=d<=s.t+0.01;}}
  trkM.instanceMatrix.needsUpdate=true;trkM.instanceColor.needsUpdate=true;};
const inDom=p=>Math.abs(p.x)<XW-0.2&&Math.abs(p.z)<ZW-0.2;

/* ---------- labels that move with the storm ---------- */
const labels=s=>{
  const e1=reAt(s.r1,9.5),e2=reAt(s.r2,7.5),a1=0.12,a2=Math.PI-0.12;
  const ty=`${EN?'Eye':'Auge'} · ${Math.round(2*reAt(s.re,3)*KM/5)*5} km`;if(LB.eye.el.textContent!==ty){LB.eye.el.textContent=ty;LB.eye.w=0;}
  LB.eye.p.set(0,s.top+0.6,0);
  LB.wall.p.set(Math.cos(a1)*(e1+0.2),9.5,-Math.sin(a1)*(e1+0.2));LB.wall2.p.set(Math.cos(a2)*(e2+0.2),7.5,-Math.sin(a2)*(e2+0.2));
  {const r=(reAt(s.r1,3)+reAt(s.r2,3))/2,a=0.1;LB.moat.p.set(Math.cos(a)*r,2.6,-Math.sin(a)*r);}
  if(bandAt)LB.band.p.set(bandAt[0],bandAt[1],bandAt[2]);
  {const r=ku(s.rcan)*0.86,a=2.75;LB.can.p.set(Math.cos(a)*r,s.top-1.6,-Math.sin(a)*r);}
  {const r=Math.max(1.2,ku(s.rcdo)*0.6),a=2.4;LB.cdo.p.set(Math.cos(a)*r,s.top-1.4,-Math.sin(a)*r);}
  LB.hot.p.set(Math.cos(HT[0]*TAU+s.t*2.2)*reAt(s.r1,s.top),s.top+1.2,-Math.sin(HT[0]*TAU+s.t*2.2)*reAt(s.r1,s.top));
  if(preAt)LB.pre.p.set(preAt[0],preAt[1],preAt[2]);
  {const r=Math.max(ku(s.rcan)*1.25,6);LB.cu.p.set(-r*0.55,1.8,r*0.5);}
  {const a=0.08,r=3.8;LB.in.p.set(Math.cos(a)*r,0.7,-Math.sin(a)*r);}
  {const a=Math.PI-0.25,r=reAt(s.w1>0.15?s.r1:s.re,6)+0.3;LB.up.p.set(Math.cos(a)*r,6,-Math.sin(a)*r);}
  {const a=0.3,r=clamp(ku(s.rcan)*0.6,3,3.8);LB.out.p.set(Math.cos(a)*r,s.top-0.6,-Math.sin(a)*r);}
  LB.sink.p.set(0,7,0);{const r=Math.min(Math.max(ku(s.rcan)*1.02,5),10.5),a=2.6;LB.sinkO.p.set(Math.cos(a)*r,7,-Math.sin(a)*r);}
  {const Z=-1.1,X=hCoast(Z);LB.surge.p.set(X-s.px,0.2,Z-s.pz);const m=Math.round(s.surge*5);const t=EN?`Storm surge up to ${Math.max(1,m)} m`:`Sturmflut bis ${Math.max(1,m)} m`;if(LB.surge.el.textContent!==t){LB.surge.el.textContent=t;LB.surge.w=0;}}
  {const x=-s.ux*5+s.rx*0.9,z=-s.uz*5+s.rz*0.9;LB.wake.p.set(x,0.12,z);const d=Math.round((29.2-sstAt(x,z))*2)/2;const t=EN?`Cold wake · ${fmt(-d,1)} °C`:`Kalte Spur · ${fmt(-d,1)} °C`;if(LB.wake.el.textContent!==t){LB.wake.el.textContent=t;LB.wake.w=0;}}
  {const x=s.ux*3.2-s.rx*1.5,z=s.uz*3.2-s.rz*1.5;LB.sea.p.set(x,0.12,z);const t=`${EN?'Sea':'Meer'} ${fmt(sstAt(x,z),1)} °C`;if(LB.sea.el.textContent!==t){LB.sea.el.textContent=t;LB.sea.w=0;}}
  {const p=trk(8);LB.fall.p.set(p[0]-s.px,0.25,p[1]-s.pz);}
};

/* ---------- hazards for flying, drawn on the cross-section through the eye ---------- */
/* severe turbulence in the eyewall, lighter turbulence in the rainbands, icing between 0 °C (about 5 km, FL160) and −20 °C (about 8.5 km),
   gusts and wind shear near the sea under the eyewall; the freezing level lies higher in the warm core of the eye */
const hzSet=(m,polys)=>{const shapes=[];for(const P of polys)for(const sg of [1,-1]){const sh=new THREE.Shape();P.forEach(([x,y],i)=>i?sh.lineTo(sg*x,y):sh.moveTo(sg*x,y));shapes.push(sh);}
  m.geometry.dispose();m.geometry=new THREE.ShapeGeometry(shapes);};
const hazards=s=>{if(!HZ)return;const R=s.w1>0.15?s.r1:s.re,top=s.top-0.8,on=s.org>0.45;HZ.userData.on=on;if(!on)return;
  const wl=[],wr=[];for(let y=0.3;y<=top+1e-6;y+=0.5){wl.push([reAt(R,y)-0.12,y]);wr.push([reAt(R,y)+0.85,y]);}
  hzSet(HZM.turb,[wl.concat(wr.reverse())]);
  const Rin=ku(Math.max(s.re,25))*2.3+0.4,Rout=Math.max(Rin+0.5,ku(s.rbnd));hzSet(HZM.band,[[[Rin,0.5],[Rout,0.5],[Rout,7.5],[Rin,8.5]]]);
  const i0=reAt(R,5)-0.1,i1=Math.max(reAt(R,8.5)+1,ku(s.rcdo));hzSet(HZM.ice,[[[i0,5],[i1,5],[i1,8.5],[reAt(R,8.5)-0.1,8.5]]]);
  const g0=ku(s.rm)*0.55,g1=ku(s.rm)*3.2;hzSet(HZM.gust,[[[g0,0.02],[g1,0.02],[g1,1.3],[g0,1.3]]]);
  {const Rc=Math.max(ku(s.rcan),3),re=reAt(R,5),P=[];for(let k=0;k<=60;k++){const x=k/60*Rc;P.push([x,5+0.9*(1-smooth(re*0.6,re*1.1,x))]);}
   const Q=P.map(([x,y])=>[x,y-0.08]).concat(P.slice().reverse().map(([x,y])=>[x,y+0.08]));const sh=new THREE.Shape();Q.forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));
   const sh2=new THREE.Shape();Q.forEach(([x,y],i)=>i?sh2.lineTo(-x,y):sh2.moveTo(-x,y));HZM.frz.geometry.dispose();HZM.frz.geometry=new THREE.ShapeGeometry([sh,sh2]);}
  LB.hzT.lp=[-(reAt(R,9)+0.55),9];LB.hzB.lp=[Math.min((Rin+Rout)/2,Rin+1.1),3.2];LB.hzI.lp=[(i0+i1)/2+0.6,6.8];LB.hzG.lp=[-(g0+g1)/2,0.65];LB.hzF.lp=[reAt(R,5)+2.6,5.55];};
/* the zones stand in the plane of the section through the centre, just on the kept side of the cut (like the section lines) */
const hzPlace=()=>{if(!HZ)return;const m=sec.mode,ok=(m==='ns'||m==='we')&&Math.abs(sec.c)<0.35&&HZ.userData.on;HZ.visible=ok;HZ.userData.vis=ok;if(!ok)return;
  const we=m==='we',c=sec.c-0.012;HZ.rotation.y=we?Math.PI/2:0;HZ.position.set(we?c:0,0,we?0:c);
  for(const k of ['hzT','hzB','hzI','hzG','hzF']){const o=LB[k],[x,y]=o.lp||[0,0];if(we)o.p.set(c,y,-x);else o.p.set(x,y,c);}};

const st=(t,de,en,dde,den)=>({t,h:EN?en:de,d:EN?den:dde});
const HUR={id:'hur',sky:['#0b4f9e','#3f9ad8','#c4ecf0'],t:tt('Hurrikan','Hurricane'),km:KM,top:18,fib:[11,14.5],exr:[0.1,0.6],ex:0.3,v0:'hur',keep:['hgr'],flash:[0,0,0,0],
 layers:[[tt('Wirbelsturm','Tropical cyclone'),[['hcl',tt('Wolken','Clouds'),tt('Augenwand, Spiralbänder, CDO, Cirrusschirm','Eyewall, rainbands, CDO, cirrus canopy'),'hurrikan','#e4e9ee',true,true],
   ['hsec',tt('Ein- und Ausströmung','Inflow and outflow'),tt('Einströmen am Boden, Aufsteigen, Ausfluss oben','Inflow at the surface, rising, outflow aloft'),'hurrikan','#ff6b35'],
   ['hwind',tt('Windradien 34, 50, 64 kt','Wind radii 34, 50, 64 kt'),tt('Rechts der Zugbahn stärker','Stronger to the right of the track'),'hurrikan','#ffd23f',false],
   ['hiso',tt('Isobaren und Kerndruck','Isobars and central pressure'),tt('Bodendruck alle 4 hPa','Surface pressure every 4 hPa'),'hurrikan','#f4f8ff',false],
   ['hgef',tt('Gefahren fürs Fliegen','Hazards for flying'),tt('Im Schnitt: Turbulenz, Vereisung, Böen','In the section: turbulence, icing, gusts'),'hurfliegen','#e4342f',false]]],
  [tt('Meer und Zugbahn','Sea and track'),[['hsst',tt('Meerestemperatur','Sea surface temperature'),tt('Schwelle 26,5 °C, kalte Spur','Threshold 26.5 °C, cold wake'),'hurrikan','#ff8c42',false],
   ['htrk',tt('Zugbahn','Track'),tt('Tage und Stärke nach Saffir-Simpson','Days and Saffir-Simpson strength'),'hurrikan','#ffffff']]],
  [tt('Grundlage','Basics'),[['hgr',tt('Meer und Küste','Sea and coast'),tt('Gischt im Sturm, Sturmflut','Spray in the storm, storm surge'),'hurrikan','#2f93b8'],
   ['hsc',tt('Höhenskala FL und hPa','Altitude scale FL and hPa'),tt('ISA-Flugflächen bis FL530','ISA flight levels up to FL530'),'isa','#e9eef5'],
   ['labels',tt('Beschriftungen','Labels'),tt('Namen und Werte im Modell','Names and values in the model'),null,'#ffffff']]]],
 views:{
  hur:{t:tt('Übersicht','Overview'),c:[0,4,0.6],o:[6*K,13*K,17*K],fit:16,topic:'hurrikan',show:['hcl','hsec','htrk','hgr','hsc','labels']},
  'hur-auge':{t:tt('Schnitt durchs Auge','Section through the eye'),ex:0.3,zoom:0.9,c:[0,8,0],o:[0,1.4,13],sec:['ns',0],topic:'hurrikan',show:['hcl','hsec','hgr','hsc','labels']},
  'hur-sat':{t:tt('Satellitenbild','Satellite view'),c:[0,0,0],o:[0,29*K,0.01],fit:0.3,topic:'hurrikan',show:['hcl','hgr','htrk','labels']},
  'hur-wind':{t:tt('Windfeld','Wind field'),c:[0,0,0.8],o:[0,24*K,10*K],fit:1,topic:'hurrikan',show:['hwind','hiso','htrk','hgr','labels']},
  'hur-sst':{t:tt('Meerestemperatur','Sea temperature'),c:[0,0,0.8],o:[0,24*K,10*K],fit:1,topic:'hurrikan',show:['hsst','htrk','hgr','labels']},
  'hur-land':{t:tt('Landfall und Sturmflut','Landfall and storm surge'),c:[0,0,0],o:[3*K,13*K,10*K],topic:'hurrikan',show:['hwind','hiso','htrk','hgr','labels']},
  'hur-gef':{t:tt('Gefahren im Schnitt','Hazards in the section'),ex:0.3,zoom:0.9,c:[0,8,0],o:[0,1.4,13],sec:['ns',0],topic:'hurfliegen',show:['hcl','hgef','hgr','hsc','labels']}},
 secs:[['ns',tt('West–Ost-Schnitt, Blick nach Norden','West–east section, looking north')],['we',tt('Nord–Süd-Schnitt, Blick nach Westen','North–south section, looking west')]],
 secC:()=>0,
 shadow:()=>G?[[G.land,G.lb],[G.sea,G.sb]]:[],
 tl:{t0:0,t1:10,def:6,rate:0.22,
  stages:[
   st(0,'Tropische Welle','Tropical wave','Gewitterhaufen in einer Welle der Passatströmung über 29 °C warmem Meer. Noch keine geschlossene Zirkulation.','Thunderstorm clusters in a wave of the trade wind flow over sea at 29 °C. No closed circulation yet.'),
   st(1.5,'Tropisches Tief','Tropical depression','Die Gewitter sammeln sich, am Boden schliesst sich eine Zirkulation. Wind unter 34 kt.','The thunderstorms gather and a closed circulation forms at the surface. Wind below 34 kt.'),
   st(2.6,'Tropischer Sturm','Tropical storm','Ab 34 kt bekommt der Sturm einen Namen. Spiralbänder und eine zentrale Wolkenmasse (CDO) entstehen.','From 34 kt the storm gets a name. Rainbands and a central dense overcast (CDO) form.'),
   st(4,'Hurrikan','Hurricane','Ab 64 kt. Im Zentrum öffnet sich das Auge, der Cirrusschirm wächst.','From 64 kt. The eye opens in the centre and the cirrus canopy grows.'),
   st(5,'Rasche Intensivierung','Rapid intensification','Mindestens 30 kt mehr in 24 Stunden: sehr warmes Meer, feuchte Luft, kaum Windscherung. Hot Towers in der Augenwand.','At least 30 kt more within 24 hours: very warm sea, moist air, hardly any wind shear. Hot towers in the eyewall.'),
   st(6,'Höhepunkt','Peak','Kleines, klares Auge mit steiler Augenwand. Kerndruck 920 hPa, 145 kt.','Small, clear eye with a steep eyewall. Central pressure 920 hPa, 145 kt.'),
   st(6.8,'Augenwand-Ersatz','Eyewall replacement','Eine äussere Augenwand schneidet die innere von der Zufuhr ab. Der Sturm schwächt sich vorübergehend ab und wird grösser.','An outer eyewall cuts the inner one off from its supply. The storm weakens for a while and grows larger.'),
   st(8,'Landfall','Landfall','Kategorie 4 an der Küste. Rechts der Zugbahn die stärksten Winde und die höchste Sturmflut.','Category 4 at the coast. The strongest winds and the highest storm surge are to the right of the track.'),
   st(8.8,'Über Land','Over land','Ohne warmes Meer fehlt die Energie, und die Reibung bremst. Der Kerndruck steigt, der Regen bleibt.','Without the warm sea the energy is missing and friction slows the wind. The central pressure rises, the rain remains.'),
   st(10,'Auflösung','Dissipation','Ein Resttief mit Regen, die Wolken zerfallen.','A remnant low with rain, the clouds fall apart.')],
  apply(t){if(!PEW)return;const s=hstate(t);clouds(s);isobars(s);windRadii(s);track(s);labels(s);hazards(s);hzPlace();eyeArr.visible=s.eye>0.55;},
  cap(t,i){const s=S0;return `<b>${EN?'Day':'Tag'} ${fmt(t,1)} · ${HUR.tl.stages[i].h}</b> ${catT(s.cat)} · ${Math.round(s.v)} kt · ${Math.round(s.pc)} hPa`;},
  when:t=>(EN?'Day ':'Tag ')+(Math.abs(t-Math.round(t))<0.05?String(Math.round(t)):fmt(t,1))},
 dbg:{hurS:S0,hurRad:()=>{const s=S0,out={};for(const [nm,cs] of [['r',1],['l',-1]])out[nm]=[34,50,64].map(T=>{const V=r=>vSym(r)+s.c*cs*Math.min(1,r/s.rm);if(V(s.rm)<=T)return 0;let lo=s.rm,hi=1600;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(V(m)>T)lo=m;else hi=m;}return Math.round(lo);});return out;}},
 build(){
  seed=4242;const R=n=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=rnd();return a;};
  EJ=R(2*NA*NL*4);EF=R(300*5);BJ=R(NB*NE*6);HT=R(16);PR=R(64);
  PRP=[];for(let c=0;c<8;c++){const v=(c/7-0.5)*12+rr(-0.6,0.6);PRP.push([0.6+0.35*v+rr(-1.2,1.2),-0.94*v+rr(-0.5,0.5)]);}
  CDOG=[];for(let r=0.3;r<6.6;r+=0.42){const n=Math.max(1,Math.round(TAU*r/0.55));for(let k=0;k<n;k++)CDOG.push([r+rr(-0.12,0.12),(k+rnd()*0.7)/n*TAU,rnd(),rnd(),rnd()]);}
  CDOG.sort((a,b)=>a[0]-b[0]);
  CIG=[];for(let r=1.8;r<14.5;r+=0.8){const n=Math.round(TAU*r/1.15);for(let k=0;k<n;k++)CIG.push([r+rr(-0.42,0.42),(k+rnd())/n*TAU,rnd(),rnd(),rnd()]);}
  CIG.sort((a,b)=>a[0]-b[0]);
  CUG=[];{const nx=36,nz=24;for(let i=0;i<nx;i++)for(let k=0;k<nz;k++)CUG.push([(i+rr(0.1,0.9))*2*XW/nx,(k+rr(0.1,0.9))*2*ZW/nz,rnd(),rnd(),rnd(),rnd()]);}
  const g=L.hcl.g;
  PEW=pool(2500,g,'hurrikan',[1,0],1);PEF=pool(300,g,'hurrikan',[0.8,0],1);PBD=pool(3400,g,'hurrikan',[1,0],1);PST=pool(560,g,'hurrikan',[0.3,0],1);
  PCD=pool(1300,g,'hurrikan',[0.45,0],1);PCI=pool(760,g,'hurrikan',[0,0,0,0.8],0.75);PPR=pool(600,g,'hurrikan',[1,0],1);PCU=pool(2800,g,'hurrikan',[1,0],1);
  /* ground */
  G=sceneGround(L.hgr.g,168,112);sceneBase(L.hgr.g,'#0d2c4d');tag(G.sea,'hurrikan');tag(G.land,'hurrikan');
  /* sea surface temperature */
  {const geo=new THREE.PlaneGeometry(2*XW,2*ZW,112,75).rotateX(-Math.PI/2);geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*4),4));
   sstM=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,clippingPlanes:DOMAIN}));sstM.position.y=0.02;L.hsst.g.add(sstM);tag(sstM,'hurrikan',true);}
  /* isobars and central pressure */
  isoL=new THREE.LineSegments(geoFrom(new Float32Array(34*240*3)),mLine('#f4f8ff',0.8));isoL.frustumCulled=false;L.hiso.g.add(isoL);
  LB.iso=[1004,1000,992,980,968,960,948,940,928].map(P=>{const o=addLabel(`${P} hPa`,[0,0,0],'hiso','hurrikan',2,'v');o.P=P;o.r=0;o.vf=()=>o.r>0.15&&o.r<ZW;return o;});
  LB.core=addLabel('Kerndruck',[0,0.4,0],'hiso','hurrikan',1,'v');
  /* wind radii: filled areas with an outline */
  ['#ffd23f','#ff8c42','#e4342f'].forEach((c,k)=>{const n=NW+2,pos=new Float32Array(n*3),idx=[];for(let j=0;j<NW;j++)idx.push(0,j+1,j+2);
    const m=new THREE.Mesh(geoFrom(pos,idx),mBasic(c,0.22+0.04*k,{depthWrite:false}));m.frustumCulled=false;L.hwind.g.add(m);tag(m,'hurrikan',true);windM.push(m);
    const l=new THREE.LineLoop(geoFrom(new Float32Array(NW*3)),mLine(c,0.95));l.frustumCulled=false;L.hwind.g.add(l);windL.push(l);});
  LB.wr=['34 kt','50 kt','64 kt'].map(t=>{const o=addLabel(t,[0,0,0],'hwind','hurrikan',1,'v');o.r=0;o.vf=()=>o.r>0.1;return o;});
  LB.half=addLabel('Gefährlicher Halbkreis',[0,0,0],'hwind','hurrikan',1);LB.half.r=0;LB.half.vf=()=>LB.half.r>0.8;
  /* track with one marker per day */
  trkP=new THREE.Line(geoFrom(new Float32Array(201*3)),mLine('#ffffff',0.95));trkF=new THREE.Line(geoFrom(new Float32Array(201*3)),mLine('#ffffff',0.35));
  trkP.frustumCulled=trkF.frustumCulled=false;L.htrk.g.add(trkP,trkF);
  trkM=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17,0.17,0.06,20),mLam(0xffffff),11);trkM.frustumCulled=false;L.htrk.g.add(trkM);tag(trkM,'hurrikan');
  for(let d=0;d<=10;d++)trkM.setColorAt(d,new THREE.Color(0xffffff));
  LB.day=[];for(let d=0;d<=10;d+=2){LBL_EN[`Tag ${d}`]=`Day ${d}`;const o=addLabel(`Tag ${d}`,[0,0,0],'htrk','hurrikan',2,'v');o.vf=()=>inDom(o.p);LB.day[d]=o;}
  LB.fall=addLabel('Landfall',[0,0,0],'htrk','hurrikan',1);LB.fall.vf=()=>inDom(LB.fall.p)&&S0.t<8.6;
  /* labels of the clouds and the circulation */
  const lab=(k,t,l,pri,vf)=>{const o=addLabel(t,[0,0,0],l,'hurrikan',pri);o.vf=vf;LB[k]=o;};
  lab('eye','Auge','hcl',1,()=>S0.eye>0.45);lab('wall','Augenwand','hcl',1,()=>S0.w1>0.35);lab('wall2','Äussere Augenwand','hcl',1,()=>S0.w2>0.35);
  lab('moat','Graben (Moat)','hcl',2,()=>S0.w1>0.25&&S0.w2>0.4);lab('band','Spiralband','hcl',1,()=>!!bandAt&&S0.wb>0.4);
  lab('can','Cirrusschirm (Ausfluss)','hcl',1,()=>S0.cano>0.5);lab('cdo','Zentrale dichte Bewölkung (CDO)','hcl',2,()=>S0.org>0.45&&S0.rcdo>80&&S0.t<9.2);
  lab('hot','Hot Towers','hcl',1,()=>S0.hot>0.5);lab('pre','Gewitterhaufen in der Welle','hcl',1,()=>!!preAt&&S0.wpre>0.3);
  lab('cu','Passat-Cumulus','hcl',2,()=>inDom(LB.cu.p));
  lab('in','Einströmen am Boden','hsec',1,()=>S0.org>0.3);lab('up','Aufsteigen in der Augenwand','hsec',1,()=>S0.org>0.45);
  lab('out','Ausfluss in der Höhe','hsec',1,()=>S0.org>0.4);lab('sink','Absinken im Auge, warmer Kern','hsec',2,()=>S0.eye>0.55);
  lab('sinkO','Absinken weit draussen','hsec',2,()=>S0.org>0.5&&inDom(LB.sinkO.p));
  lab('surge','Sturmflut','hgr',1,()=>S0.surge>0.2&&inDom(LB.surge.p));
  lab('wake','Kalte Spur','hsst',1,()=>S0.t>3.5&&S0.v>60&&inDom(LB.wake.p));lab('sea','Meer','hsst',2,()=>!isLand(LB.sea.p.x,LB.sea.p.z));
  /* the circulation: in at the surface, up in the eyewall, out at the top, down far away */
  const COL=[[1,0.82,0.25],[1,0.42,0.21],[0.92,0.96,1],[0.23,0.53,1]];
  psys('hsec',900,L.hsec.g,(p,init)=>{p.ph=0;p.rd=rr(2,11.5);p.f=rnd()*TAU;p.h=rr(0.25,0.9);
      if(init){const q=rnd();if(q<0.2){p.ph=1;p.rd=1;p.h=rr(1,14);}else if(q<0.45){p.ph=2;p.rd=rr(1,10);p.h=14;}else if(q<0.55){p.ph=3;p.rd=rr(9,12);p.h=rr(2,13);}}},
    (p,dt)=>{const s=S0;if(s.t<0)return;const Rm=Math.max(0.35,ku(s.rm)),k=0.35+0.65*s.v/145,top=s.top;let dr=0,df=0,dy=0;
      if(p.ph===0){const r=p.rd,pr=r<Rm?r/Rm:Math.sqrt(Rm/r),vt=1.5*k*pr;dr=-(0.45*vt+0.08);df=Math.min(2.2,vt/Math.max(r,0.2));if(r<=reAt(s.re,1)*1.2+0.1)p.ph=1;}
      else if(p.ph===1){dy=1.6+1.4*k;p.rd=reAt(s.re,p.h)*1.1+0.05;df=Math.min(2.2,1.5*k/Math.max(p.rd,0.3));if(p.h>=top-1)p.ph=2;}
      else if(p.ph===2){const Rc=Math.max(ku(s.rcan),3);dr=0.5+0.9*Rm/Math.max(p.rd,Rm);df=-0.35*Math.min(1,1.5/Math.max(p.rd,0.5));p.h=top-0.8-2*Math.pow(clamp(p.rd/Rc,0,1.3),2);if(p.rd>Rc*1.05||p.rd>16)p.ph=3;}
      else{dy=-0.8;dr=0.03;if(p.h<0.8){p.ph=0;p.h=rr(0.25,0.9);p.rd=rr(6,11.5);}}
      p.rd=Math.max(0,p.rd+dr*dt);p.f+=df*dt;p.h+=dy*dt;
      const c=Math.cos(p.f),sn=Math.sin(p.f);p.x=c*p.rd;p.z=-sn*p.rd;p.y=p.h;
      const vx=dr*c-p.rd*df*sn,vz=-dr*sn-p.rd*df*c;p.tx=p.x-vx*0.6;p.tz=p.z-vz*0.6;p.ty=p.y-dy*0.5;
      const C=COL[p.ph];p.r=C[0];p.g=C[1];p.b=C[2];p.a=0.9*smooth(0.12,0.45,s.org);});
  eyeArr=new THREE.Group();L.hsec.g.add(eyeArr);vArrow(0,0,13,3,'#3a86ff',eyeArr,'hurrikan',0.06);
  /* hazards on the section */
  HZ=new THREE.Group();L.hgef.g.add(HZ);
  const zm=(k,c,o,ro)=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),mBasic(c,o,{depthWrite:false,depthTest:false}));m.renderOrder=ro;m.frustumCulled=false;HZ.add(m);tag(m,'hurfliegen',true);HZM[k]=m;};
  zm('band','#e4342f',0.22,5);zm('ice','#5fc8ff',0.32,6);zm('turb','#e4342f',0.36,7);zm('gust','#ff8c42',0.4,8);zm('frz','#ffffff',0.85,9);
  const hl=(k,t)=>{const o=addLabel(t,[0,0,0],'hgef','hurfliegen',1);o.vf=()=>!!HZ.userData.vis;LB[k]=o;};
  hl('hzT','Schwere Turbulenz in der Augenwand');hl('hzB','Turbulenz in den Spiralbändern');hl('hzI','Vereisung zwischen 0 °C und −20 °C');hl('hzG','Böen und Windscherung');hl('hzF','Nullgradgrenze ≈ FL160');
  this.scaleObj=sceneScale('hsc',[50,100,180,240,300,390,450,530],18,-XW+0.6,-ZW+0.6);
 },
 frame(dt,now){
  if(!G||S0.t<0)return;hzPlace();
  if(S0.t!==lastG&&(!TL.play||now-lastGT>90)){paint();lastG=S0.t;lastGT=now;}
  if(L.hsst.on&&S0.t!==lastS&&(!TL.play||now-lastST>160)){paintSST();lastS=S0.t;lastST=now;}
  /* lightning in the rain bands, and in the eyewall while the storm deepens rapidly */
  const f=this.flash;
  if(anim&&L.hcl.on&&FP.length){if(now>nF){const q=FP[Math.floor(rnd()*FP.length)];f[0]=q[0];f[1]=q[1];f[2]=q[2];fEnd=now+200;nF=now+700+rnd()*2400;}
    const left=fEnd-now;f[3]=left>0&&(left>120||left<70)?0.8:0;}else f[3]=0;
 }};
regScene(HUR);
}
