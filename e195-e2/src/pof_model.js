
/* ================= PRINCIPLES OF FLIGHT (EASA ATPL 081) =================
   Simplified, self-consistent teaching model: ISA atmosphere, reference wing 103 m², MAC 3.665 m (EASA TCDS), span 35.12 m.
   Lift, drag, buffet and moment values are plausible model values, not data from the flight manual. */
const AC_={S:103,b:35.12,MAC:3.665,g:9.80665,KT:0.514444};AC_.AR=AC_.b*AC_.b/AC_.S;
// MAC position: spanwise station where the chord equals the MAC, leading edge there (model planform)
const MACS=(()=>{let s=0;for(;s<17;s+=0.01)if(W[1].pl(s).c<=AC_.MAC)break;return s;})(),XLEMAC=W[1].pl(MACS).xle,XHT=H[1].pl(2.0).xle+0.25*H[1].pl(2.0).c;
// configurations by flap lever: low-speed CLmax, critical AoA (body axis, deg), CD0 increment, wing Cm about the AC
const CFGS=[[1.45,15.5,0,-0.075],[1.85,18.0,0.010,-0.10],[1.95,17.6,0.014,-0.12],[2.15,16.6,0.030,-0.17],[2.30,17.6,0.036,-0.18],[2.40,17.2,0.044,-0.19],[2.62,16.0,0.080,-0.24]];
const CLA0=0.092,DLT=4,K_IND=1/(Math.PI*AC_.AR*0.80),XNP=0.48;
// buffet-onset CL at 1 g, clean, falling with Mach (low-speed branch = stall, high-speed branch = shock buffet)
const BUF=[[0.2,1.45],[0.3,1.42],[0.4,1.33],[0.5,1.25],[0.6,1.13],[0.7,1.0],[0.74,0.91],[0.78,0.80],[0.8,0.72],[0.82,0.62],[0.84,0.51],[0.86,0.40],[0.88,0.29],[0.92,0.13]];
const tab=(t,x)=>{if(x<=t[0][0])return t[0][1];for(let i=1;i<t.length;i++)if(x<=t[i][0]){const a=t[i-1],b=t[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return t[t.length-1][1];};
const claM=M=>CLA0/Math.sqrt(1-Math.min(M,0.8)**2);
const a0Of=c=>CFGS[c][1]-CFGS[c][0]/CLA0-DLT/2;
const clmaxOf=(c,M)=>CFGS[c][0]*tab(BUF,M)/1.45;
const acritOf=(c,M)=>a0Of(c)+clmaxOf(c,M)/claM(M)+DLT/2;
function clOf(a,c,M){const k=claM(M),a0=a0Of(c),cm=clmaxOf(c,M),ac=a0+cm/k+DLT/2,al=ac-DLT;
 if(a<=al)return k*(a-a0);if(a<=ac){const d=ac-a;return cm-k/(2*DLT)*d*d;}
 const e=a-ac;return cm*(1-0.30*Math.min(1,Math.pow(e/6,1.3)))-0.004*Math.max(0,e-6);}
const mcritOf=CL=>0.775-0.11*Math.max(0,CL-0.3);
function cdOf(CL,a,c,M,gear){let cd=0.0185+CFGS[c][2]+(gear?0.016:0)+K_IND*CL*CL;const mc=mcritOf(Math.max(CL,0)),dm=M-mc;
 if(dm>0)cd+=20*dm**4+(dm>0.1?3*(dm-0.1)**2:0);const e=a-acritOf(c,M);if(e>0)cd+=1.2*Math.sin(e*D2R)**2+0.02*Math.min(1,e/2);return cd;}
function isa(ft){const h=ft*0.3048;let Tk,p;if(h<11000){Tk=288.15-0.0065*h;p=101325*Math.pow(Tk/288.15,5.25588);}else{Tk=216.65;p=22632.06*Math.exp(-(h-11000)/6341.62);}return{T:Tk,p,rho:p/(287.053*Tk),a:Math.sqrt(1.4*287.053*Tk)};}
const P0=101325,RHO0=1.225,A0=340.294;
const casOf=(M,p)=>{const qc=p*(Math.pow(1+0.2*M*M,3.5)-1);return A0*Math.sqrt(5*(Math.pow(qc/P0+1,2/7)-1));};
const machOfCas=(V,p)=>{const qc=P0*(Math.pow(1+0.2*(V/A0)**2,3.5)-1);return Math.sqrt(5*(Math.pow(qc/p+1,2/7)-1));};
// buffet boundary at altitude ft, mass t and load factor n: lowest and highest Mach without buffet (null above the ceiling)
function buffetM(ft,mt,n){const at=isa(ft),k=mt*1000*AC_.g*n/(0.7*at.p*AC_.S);let lo=null,hi=null;for(let M=0.2;M<=0.95;M+=0.002){if(k/(M*M)<=tab(BUF,M)){if(lo===null)lo=M;hi=M;}}return lo===null?null:[lo,hi];}
const pf={on:false,les:0,drive:'speed',alpha:4,gamma:0,ias:250,mach:0.78,alt:10000,mass:52,bank:0,cg:25,flap:0,trim:true,gear:0,ail:0,ele:0,rud:0,spd:0,
 show:{F:true,A:true,P:true,S:true,foil:true},o:{}};
// solve the current flight state from the lesson's driver (angle of attack, IAS or Mach)
function pfSolve(){const s=pf,c=s.flap,at=isa(s.alt),Wt=s.mass*1000*AC_.g,phi=s.bank*D2R,gam=s.gamma*D2R,n=1/Math.cos(phi),nz=n*Math.cos(gam);let M,a,CL,stall=false;
 if(s.drive==='alpha'){a=s.alpha;M=0.3;for(let i=0;i<8;i++){CL=clOf(a,c,M);M=Math.sqrt(nz*Wt/(Math.max(CL,0.06)*AC_.S*0.7*at.p));if(M>0.95){M=0.95;break;}}
  if(a>acritOf(c,M)){stall=true;M=Math.sqrt(nz*Wt/(clmaxOf(c,M)*AC_.S*0.7*at.p));CL=clOf(a,c,M);}}
 else{M=s.drive==='mach'?s.mach:machOfCas(s.ias*AC_.KT,at.p);const q=0.7*at.p*M*M,CLr=nz*Wt/(q*AC_.S),cm=clmaxOf(c,M);
  if(CLr>cm){stall=true;a=acritOf(c,M)+2;CL=clOf(a,c,M);}else{let lo=a0Of(c)-6,hi=acritOf(c,M);for(let i=0;i<40;i++){const m=(lo+hi)/2;if(clOf(m,c,M)<CLr)lo=m;else hi=m;}a=(lo+hi)/2;CL=CLr;}}
 const q=0.7*at.p*M*M,V=M*at.a,cas=casOf(M,at.p),CD=cdOf(CL,a,c,M,s.gear),L=CL*q*AC_.S,D=CD*q*AC_.S;
 const acr=acritOf(c,M),mc=mcritOf(Math.max(CL,0.05)),dM=Math.max(0,M-mc);
 const vsM=Math.sqrt(nz*Wt/(clmaxOf(c,0.3)*AC_.S*0.7*at.p)),vs=casOf(vsM,at.p)/AC_.KT,vs1=casOf(Math.sqrt(Wt/(clmaxOf(c,0.3)*AC_.S*0.7*at.p)),at.p)/AC_.KT;
 const xac=0.25+Math.min(0.12,0.9*dM),cmac=CFGS[c][3]-1.6*dM;let xcp=xac-cmac/Math.max(CL,0.08);if(stall)xcp+=0.015*(a-acr);xcp=clamp(xcp,0,1.3);
 const Xcg=XLEMAC+s.cg/100*AC_.MAC,Xcp=XLEMAC+xcp*AC_.MAC,Lt=-L*(Xcp-Xcg)/(XHT-Xcp),Lw=L-Lt;
 const buf=buffetM(s.alt,s.mass,nz),cmx=clmaxOf(c,M),buffet=!stall&&CL>=0.96*cmx,warn=!stall&&!buffet&&CL>=0.88*cmx;
 const xs=dM>0?clamp(0.30+2.4*dM,0.3,0.78):0;
 let gEff=s.gamma,tuck=0;if(stall)gEff=-Math.min(14,3+(a-acr)*1.6);if(!s.trim&&dM>0)tuck=-Math.min(9,dM*90);
 const o={at,M,a,CL,CD,LD:CL/CD,L,D,Wt,T:D+Wt*Math.sin(gEff*D2R),q,V,cas,tas:V,n,nz,stall,acr,cm:clmaxOf(c,M),mc,dM,xac,xcp,cmac,Xcg,Xcp,Lt,Lw,sm:XNP*100-s.cg,vs,vs1,buf,buffet,xs,
  gam:gEff+tuck,th:a*Math.cos(phi)+gEff+tuck,tuck,warn,r:s.bank>0.5?V*V/(AC_.g*Math.tan(phi)):Infinity,rate:s.bank>0.5?AC_.g*Math.tan(phi)/V/D2R:0};
 pf.o=o;return o;}

// altitude (ft) for a static pressure (Pa), ISA
function altOfP(p){const h=p>=22632.06?288.15/0.0065*(1-Math.pow(p/101325,1/5.25588)):11000+6341.62*Math.log(22632.06/p);return h/0.3048;}
// highest altitude without buffet at Mach M, mass mt (t), load factor n (clean)
const buffetAlt=(M,mt,n)=>altOfP(mt*1000*AC_.g*n/(0.7*M*M*AC_.S*tab(BUF,M)));
