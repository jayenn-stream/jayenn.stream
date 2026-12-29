// Post colours, drawn from the file name so each post keeps its own. NCS-style approximation, not official NCS.
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,unlin=c=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055;
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
function lab(h){const [r,g,b]=rgb(h).map(lin),[l,m,s]=[.4122214708*r+.5363325363*g+.0514459929*b,.2119034982*r+.6806995451*g+.1073969566*b,.0883024619*r+.2817188376*g+.6299787005*b].map(Math.cbrt);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function hex(L,a,b){const [l,m,s]=[L+.3963377774*a+.2158037573*b,L-.1055613458*a-.0638541728*b,L-.0894841775*a-1.291485548*b].map(x=>x**3);return'#'+[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(c=>Math.round(255*Math.min(1,Math.max(0,unlin(Math.min(1,Math.max(0,c)))))).toString(16).padStart(2,'0')).join('')}
const HUES=['#ffd300','#c40233','#0087bd','#009f6b'].map(lab);
function ncs(hue,s,c){const i=Math.floor(hue/100)%4,t=(hue%100)/100,full=[0,1,2].map(k=>HUES[i][k]*(1-t)+HUES[(i+1)%4][k]*t);return hex((1-s-c)*.99+s*.15+c*full[0],c*full[1],c*full[2])}
const lum=h=>{const [r,g,b]=rgb(h).map(lin);return .2126*r+.7152*g+.0722*b},ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
function fit(col,bg,need,light){let [L,a,b]=lab(col);while(ratio(col,bg)<need&&L>0&&L<1){L+=light?-.01:.01;a*=.985;b*=.985;col=hex(L,a,b)}return col}
// A steady random stream from a piece of text.
export function stream(text){let h=2166136261;for(const c of text){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
 return(a,b)=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return a+((t^(t>>>14))>>>0)/4294967296*(b-a)}}

export function drawColours(seed){
 const rnd=stream(seed);
 // The anchor is the background: any hue, any nuance.
 const a=rnd(0,400);let s=rnd(0,1),c=rnd(0,1);if(s+c>1){s=1-s;c=1-c}
 let bg=ncs(a,s,c);
 const light=ratio(bg,'#000000')>=ratio(bg,'#ffffff'),end=light?'#000000':'#ffffff';
 let [L,x,y]=lab(bg);while(ratio(end,bg)<6){L+=light?.01:-.01;bg=hex(L,x,y)}
 // The text is a relative of the anchor. Either it keeps the hue, or it takes another hue (nearer ones likelier)
 // and keeps the chromaticness. Blackness is what moves, far enough to read.
 const sameHue=rnd(0,1)<.5,d=rnd(-1,1),b=sameHue?a:(a+d*Math.abs(d)*200+400)%400;
 const tc=Math.max(.08,Math.min(c,light?.45:.35));
 const base=light?ncs(b,Math.min(.45,1-tc),tc):ncs(b,.04,tc);
 const text=need=>fit(base,bg,need,light);
 return{bg,fg:text(4.5),muted:text(4.5),accent:fit(light?ncs(b,.25,Math.max(tc,.4)):ncs(b,.05,Math.max(tc,.3)),bg,4.5,light)}
}

// The bar: in between the background and the text, so it shares something with both.
export function barFor(s){
 const P=lab(s.bg),Q=lab(s.fg),bar=hex(...[0,1,2].map(i=>(P[i]+(Q[i]-P[i])*.3)*(i?1.15:1))),light=lum(s.bg)>lum(s.fg);
 return{bar,barFg:fit(s.fg,bar,4.5,light),barMuted:fit(s.muted,bar,4.5,light)}
}
