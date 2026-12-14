/* ---------- geography of the Central Europe scene (x east, z south, 1 unit = 100 km, heights in km) ---------- */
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
