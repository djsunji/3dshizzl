{
const $=s=>document.querySelector(s);
const LANG=window.WX_LANG==='en'?'en':'de',EN=LANG==='en';
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=11;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const rr=(a,b)=>a+(b-a)*rnd();
const fmt=(v,d=1)=>{const t=v.toFixed(d);return (EN?t:t.replace('.',',')).replace('-','−');};
const FLs=km=>'FL'+String(Math.round(km*3280.84/100/5)*5).padStart(3,'0');
const isaP=m=>m<=11000?1013.25*Math.pow(1-0.0065*m/288.15,5.25588):226.32*Math.exp(-9.80665*(m-11000)/(287.053*216.65));
const isaT=m=>m<=11000?15-0.0065*m:-56.5;
/* layout: the area is K times wider and longer than the first version, so the weather systems sit further apart; each system keeps its size */
const K=1.4,XW=12*K,ZW=8*K,kk=p=>[p[0]*K,p[1]*K];

/* ---------- geography (x east, z south, 1 unit = 100 km, heights in km) ---------- */
function hsh(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s);}
function vn(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);const a=hsh(xi,zi),b=hsh(xi+1,zi),c=hsh(xi,zi+1),d=hsh(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,z){let s=0,a=0.5,f=1;for(let i=0;i<4;i++){s+=a*vn(x*f,z*f);f*=2.03;a*=0.5;}return s/0.9375;}
const coastX=z=>K*(-6.8+0.9*Math.sin(z/K*0.55+1)+0.35*Math.sin(z/K*1.9));
const landDist=(x,z)=>Math.min(x-coastX(z),K*((Math.hypot((x/K-2.4)/6.4,(z/K-9.7)/3.0)-1)*2.6+0.2*Math.sin(x/K*1.4)));
const ridgeZ=x=>K*(3.55+0.45*Math.sin(0.42*x/K-0.9));
const alpsA=x=>3.25*Math.exp(-(((x/K-3.2)/3.7)**4));
function H(x,z){
  const ld=landDist(x,z);if(ld<=0)return -0.06;
  let h=0.1+0.42*fbm(x*0.55+3.1,z*0.55-1.7);
  const a=alpsA(x);
  if(a>0.02){const dz=(z-ridgeZ(x))/0.72;h+=a*Math.exp(-dz*dz)*(0.6+0.55*fbm(x*1.6+7,z*1.6));}
  return h*smooth(0,0.8,ld);
}

