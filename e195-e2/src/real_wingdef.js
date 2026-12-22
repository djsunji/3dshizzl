// wing (realism pass): planform from the APM top view with the trailing-edge kink at the engine; gull shape: the inboard panel rises
// more steeply than the outer wing, so the tall nacelle fits under it; the tip keeps the APM height. Thicker at the root, washout to the tip.
const WY0=2.27,WDH=0.1007,WKS=5.4,WD1=Math.tan(8.2*D2R),WD2=(17.56*WDH-WKS*Math.tan(8.2*D2R))/(17.56-WKS);
const WDIH=s=>{const k=1.3,a=clamp((s-(WKS-k))/(2*k),0,1);                 // dihedral height, the kink blended over 2.6 m
 return s<=WKS-k?s*WD1:s>=WKS+k?WKS*WD1+(s-WKS)*WD2:(WKS-k)*WD1+(2*k)*(a*WD1+(WD2-WD1)*a*a/2);};
const WT=[[0,13.70,6.60,0.15],[1.5,14.35,5.95,0.142],[5.5,16.42,3.95,0.125],[11,19.07,2.60,0.112],[16.3,21.62,1.30,0.10],[16.95,22.18,0.92,0.098],[17.4,22.66,0.56,0.095],[17.56,22.92,0.33,0.09]];
const mkW=sd=>mkS(WT,(s,X,v)=>P(X,WY0+WDIH(s)+v,sd*s),{inc:s=>2.6-4.2*s/17.56,cam:0.02});
