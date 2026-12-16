{
/*APP*/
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
/* the stage: XW and ZW are half its width and depth in world units; each scene says how many km one unit is (km) */
const K=1.4,XW=12*K,ZW=8*K,kk=p=>[p[0]*K,p[1]*K];
/* noise for clouds and relief */
function hsh(x,z){const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s);}
function vn(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=x-xi,zf=z-zi,u=xf*xf*(3-2*xf),v=zf*zf*(3-2*zf);const a=hsh(xi,zi),b=hsh(xi+1,zi),c=hsh(xi,zi+1),d=hsh(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(x,z){let s=0,a=0.5,f=1;for(let i=0;i<4;i++){s+=a*vn(x*f,z*f);f*=2.03;a*=0.5;}return s/0.9375;}
const tt=(de,en)=>EN?en:de;
/* the app fills these: topics TOP, lessons LES, views VIEWS (through its scenes), labels German -> English LBL_EN */
const TOP={},LES=[],VIEWS={},LBL_EN={'Kaltluft':'Cold air','Warmluft':'Warm air','Meer':'Sea','Küste':'Coast'};
/* English texts of an app: topics by key, lessons by id with the steps, questions and options in the same order */
function enTop(E){if(EN)for(const k in E)if(TOP[k])Object.assign(TOP[k],E[k]);}
function enLes(E){if(!EN)return;for(const l of LES){const e=E[l.id];if(!e)continue;
  for(const f of ['a','t','d','z'])if(e[f]!=null)l[f]=e[f];
  (e.st||[]).forEach((s,i)=>{if(l.st[i])Object.assign(l.st[i],s);});
  (e.q||[]).forEach((s,i)=>{if(l.q[i])Object.assign(l.q[i],s);});}}
/* coastlines from navigationsglobus/land.js (Natural Earth), cut by gemeinsam/wetter/daten/kueste.js: rings of [lon, lat] */
function coastRings(S){const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';let p=0,x=0,y=0;const out=[];
  const num=()=>{let v=0,s=0,b;do{b=A.indexOf(S[p++]);v|=(b&31)<<s;s+=5;}while(b&32);return v;},unz=v=>v&1?-((v+1)>>1):v>>1;
  while(p<S.length){const n=num(),r=[];for(let i=0;i<n;i++){x+=unz(num());y+=unz(num());r.push([x/50,y/50]);}out.push(r);}return out;}

