import{a as e,i as t,n,o as r,r as i,s as a,t as o}from"./treetown-CIuv6xHg.js";import{Ct as s,Da as c,Dt as l,G as u,Ht as d,K as f,Kr as p,Qt as m,V as h,Wr as g,_o as _,aa as v,bn as y,br as b,c as x,cn as S,ga as C,i as w,it as T,l as E,o as D,pa as O,pn as k,qa as A,r as j,rn as ee,s as M,t as N,u as P,vo as F,yn as I,yo as te,yr as ne}from"./terrain-BQlPmTh-.js";import{t as L}from"./backdrop-Be5kVh2n.js";import{S as re,t as R,x as ie}from"./buildings-BrAkmi7r.js";import"./register-BpVMSLVW.js";import{t as z}from"./elfcamp-CD4sNNqg.js";import{_ as ae,a as oe,c as se,i as ce,n as le,o as ue,r as de,s as fe}from"./index-CA8xX8ap.js";import{t as pe}from"./buildPool-CcJN3cPW.js";import{c as B,i as V,n as H,r as U,s as me,t as W}from"./noise-DpJcf28Z.js";import{C as he,S as ge,_ as _e,a as ve,i as ye,m as be,n as xe,o as Se,p as Ce,r as we,x as G}from"./spirittree-r7xd89_T.js";import{n as Te,r as Ee}from"./paving-CQ_nX0gn.js";import{n as De,r as Oe,t as ke}from"./paving-BCU9fAai.js";import{s as Ae}from"./scatterShader-BGMukHb_.js";import{n as je,r as Me}from"./weather-LGnqVuEM.js";var K=Math.PI*2,Ne={cell:24,jitter:.36,density:[.38,.92],groveScale:.0033,r:[1.6,4.5],h:[55,105],clearBole:[.45,.6],crownK:[.14,.19],rootK:[2,2.5],snag:.025,broken:.04,stilt:.12,under:{fill:.8,h:[12,30]},roadClear:2,siteClear:6,rimClear:45,rockMax:.5,forestMin:.22,index:96},q={X:0,Y:1,Z:2,R:3,H:4,ROT:5,LX:6,LZ:7,SEED:8,KIND:9,CB:10,CR:11,STILT:12,ROOT:13,MOSS:14,AGE:15},J={GIANT:0,BROKEN:1,SNAG:2,UNDER:3,MEGA:4};function Pe(e){return 5+Math.floor(e*3.999)}function Fe(e,t,n,r){return r+e*K/t+.32*Math.sin(e*2.3+n*17)*(K/t)}function Ie(e,t=64,n=30){let r=[];for(let t of e.roads||[]){let e=t.path||t.pts;for(let n=0;n<e.length-1;n++)r.push([e[n][0],e[n][1],e[n+1][0],e[n+1][1],t.w*.5])}if(e.river){let t=e.river.path||e.river.pts;for(let n=0;n<t.length-1;n++)r.push([t[n][0],t[n][1],t[n+1][0],t[n+1][1],e.river.w*.6])}let i=new Map;for(let e=0;e<r.length;e++){let[a,o,s,c]=r[e],l=Math.floor((Math.min(a,s)-n)/t),u=Math.floor((Math.max(a,s)+n)/t),d=Math.floor((Math.min(o,c)-n)/t),f=Math.floor((Math.max(o,c)+n)/t);for(let t=l;t<=u;t++)for(let n=d;n<=f;n++){let r=t*65536+n,a=i.get(r);a||i.set(r,a=[]),a.push(e)}}return function(e,n){let a=i.get(Math.floor(e/t)*65536+Math.floor(n/t));if(!a)return 1e9;let o=1e9;for(let t of a){let[i,a,s,c,l]=r[t],u=s-i,d=c-a,f=W(((e-i)*u+(n-a)*d)/(u*u+d*d||1),0,1),p=Math.hypot(e-i-u*f,n-a-d*f)-l;p<o&&(o=p)}return o}}function Le(e,t=0){return ge({r:e.r,h:e.h,seed:e.seed}).pads.map(n=>({...n,x:e.x+n.x,y:t+n.y,z:e.z+n.z}))}function Re(e,t,n){return e.ceiling.y-n+15}function ze(e,t){let n=[];for(let r of e.town?.megaTrees||[]){let e=t?t(r.x,r.z):0;for(let t of Le(r,e))n.push({...t,tree:`mega`,tx:r.x,tz:r.z})}for(let r of e.spiritTrees||[]){let i=r.y??(t?t(r.x,r.z):0),a=he({r:r.r,h:Re(e,r,i),seed:r.seed,gateAz:r.gateAz??0});for(let e of a.pads)n.push({...e,x:r.x+e.x,y:i+e.y,z:r.z+e.z,tree:`spirit`,tx:r.x,tz:r.z})}let r=[];return n.forEach((e,t)=>{let n=Be(77001+t*131);e.seed=n();let i=Math.round((e.tree===`spirit`?22:16)*(e.r/25)),a=e.tree===`spirit`?24:15;for(let t=0;t<i;t++){let t=n()*K,i=Math.sqrt(V(.15,1,n()))*.85,o=e.x+Math.cos(t)*i*e.r,s=e.z+Math.sin(t)*i*e.r,c=e.y-e.ry*(.45-.25*i*i),l=V(3,a,n()**1.6)*(.6+.6*i);r.push({x:o,y:c,z:s,len:l,w:V(.5,1.3,n()),seed:n(),tree:e.tree})}}),{pads:n,strands:r}}function Be(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Ve(e,t={},n=null){let r={...Ne,...t},i=e.FLOOR1??e.FLOOR3,a=performance.now(),o=Ie(i),s=Object.values(i.sites||{}),c=i.town,l=i.center,u=r.cell,d={},f={},p=1024,m=new Float32Array(p*16),h=0,g=()=>{if(h>=p){p*=2;let e=new Float32Array(p*16);e.set(m),m=e}return h++*16},_=new Map,v={giant:0,broken:0,snag:0,stilt:0,under:0,mega:0,cells:0,rejected:{road:0,spacing:0,site:0,cliff:0}};if(n)m=n.data,h=n.count,Object.assign(v,n.counts);else{let t=Math.floor((l[0]-i.radius-100)/u),n=Math.floor((l[0]+i.radius+100)/u),a=Math.floor((l[1]-i.radius-100)/u),p=Math.floor((l[1]+i.radius+100)/u);for(let y=a;y<=p;y++)for(let a=t;a<=n;a++){let t=(a+.5+(U(a,y,11)-.5)*2*r.jitter)*u,n=(y+.5+(U(a,y,12)-.5)*2*r.jitter)*u;if(Math.hypot(t-l[0],n-l[1])>i.radius+150)continue;let p=Math.hypot(t,n);if(c&&p<c.blendR+6||(v.cells++,e.sample(t,n,d),d.rim<r.rimClear||d.water>-.5||d.rock>r.rockMax))continue;let b=d.forest;if(b<r.forestMin)continue;let x=d.mist||0,S=H(t*r.groveScale+7.3,n*r.groveScale-2.1,3,701),C=me(.38,.64,S),w=W(C*.65+(H(t*.0011-4.4,n*.0011+8.8,2,703)-.25)*.7,0,1),T=V(r.density[1],r.density[0],C)*me(r.forestMin,.7,b),E=U(a,y,13),D=!1;if(E<T){let i=W(.12+.72*w+.45*(U(a,y,14)-.5),0,1),l=V(r.r[0],r.r[1],i**1.25),u=V(r.h[0],r.h[1],i)*(.93+.14*U(a,y,15));u=W(u,r.h[0],r.h[1]);let b=U(a,y,16),S=r.stilt+.1*x+.08*C,T=U(a,y,17)<S,E=l*(T?V(2.3,2.7,U(a,y,18)):V(r.rootK[0],r.rootK[1],U(a,y,18))),O=!0;o(t,n)<E+r.roadClear&&(O=!1,v.rejected.road++);for(let e=0;O&&e<s.length;e++){let i=s[e];Math.hypot(t-i.x,n-i.z)<(i.flatR??i.r)+E+r.siteClear&&(O=!1,v.rejected.site++)}if(O&&c&&p<c.blendR+E+4&&(O=!1),O&&(d.rock>.04||(d.river??0)>0)){let r=d.h;for(let i=0;O&&i<4;i++){let a=i*1.5708+.4;Math.abs(e.sample(t+Math.cos(a)*E,n+Math.sin(a)*E,f).h-r)>E*.6+1.5&&(O=!1,v.rejected.cliff++)}e.sample(t,n,d)}for(let e=-1;O&&e<=1;e++)for(let r=-1;O&&r<=1;r++){let i=_.get((a+r)*65536+(y+e));if(i===void 0)continue;let o=i*16;Math.hypot(m[o+q.X]-t,m[o+q.Z]-n)<.6*(m[o+q.ROOT]+E)+5&&(O=!1,v.rejected.spacing++)}if(O){let e=g(),o=U(a,y,19),s=J.GIANT;o<r.snag&&i>.25?s=J.SNAG:o<r.snag+r.broken&&(s=J.BROKEN),s===J.SNAG&&(u*=V(.45,.8,U(a,y,20)));let c=U(a,y,21)*K,f=.022*U(a,y,22)**1.5;m[e+q.X]=t,m[e+q.Y]=d.h,m[e+q.Z]=n,m[e+q.R]=l,m[e+q.H]=u,m[e+q.ROT]=U(a,y,23)*K,m[e+q.LX]=Math.cos(c)*f,m[e+q.LZ]=Math.sin(c)*f,m[e+q.SEED]=b,m[e+q.KIND]=s,m[e+q.CB]=V(r.clearBole[1],r.clearBole[0],C*.6+.4*U(a,y,24)),m[e+q.CR]=u*V(r.crownK[0],r.crownK[1],.4*C+.6*U(a,y,25)),m[e+q.STILT]=T?Math.min(V(1.6,3.4,U(a,y,26)),.75*l+1.1):0,m[e+q.ROOT]=E,m[e+q.MOSS]=W(.3+.55*x+.3*(B(t*.01,n*.01,705)-.5)+.15*w,0,1),m[e+q.AGE]=i,_.set(a*65536+y,h-1),v[s===J.SNAG?`snag`:s===J.BROKEN?`broken`:`giant`]++,T&&v.stilt++,D=!0}}if(!D&&U(a,y,30)<r.under.fill*me(r.forestMin,.6,b)){let e=V(r.under.h[0],r.under.h[1],U(a,y,31)**.8),i=.16+.016*e;if(o(t,n)<i*3+2.5)continue;let c=!0;for(let e=0;c&&e<s.length;e++){let r=s[e];Math.hypot(t-r.x,n-r.z)<(r.flatR??r.r)+4&&(c=!1)}for(let e=-1;c&&e<=1;e++)for(let r=-1;c&&r<=1;r++){let i=_.get((a+r)*65536+(y+e));if(i===void 0)continue;let o=i*16;Math.hypot(m[o+q.X]-t,m[o+q.Z]-n)<m[o+q.ROOT]+2.5&&(c=!1)}if(!c)continue;let l=g(),u=U(a,y,32)*K,f=.03*U(a,y,33);m[l+q.X]=t,m[l+q.Y]=d.h,m[l+q.Z]=n,m[l+q.R]=i,m[l+q.H]=e,m[l+q.ROT]=U(a,y,34)*K,m[l+q.LX]=Math.cos(u)*f,m[l+q.LZ]=Math.sin(u)*f,m[l+q.SEED]=U(a,y,35),m[l+q.KIND]=J.UNDER,m[l+q.CB]=V(.12,.35,U(a,y,36)),m[l+q.CR]=e*V(.15,.21,U(a,y,37)),m[l+q.STILT]=0,m[l+q.ROOT]=i*1.6,m[l+q.MOSS]=W(.2+.5*x,0,1),m[l+q.AGE]=(e-r.under.h[0])/(r.under.h[1]-r.under.h[0]),v.under++}}}_.clear(),m=m.slice(0,h*16);let y=[],b=r.index,x=Math.floor((l[0]-i.radius-400)/b),S=Math.floor((l[1]-i.radius-400)/b),C=Math.ceil((2*i.radius+800)/b)+1,w=(e,t)=>W(Math.floor(e/b)-x,0,C-1)+W(Math.floor(t/b)-S,0,C-1)*C,T=new Int32Array(C*C+1);for(let e=0;e<h;e++)T[w(m[e*16],m[e*16+2])+1]++;for(let e=0;e<C*C;e++)T[e+1]+=T[e];let E=T.slice(0,C*C),D=new Int32Array(h);for(let e=0;e<h;e++)D[E[w(m[e*16],m[e*16+2])]++]=e;let O=y.map(e=>e.i);function k(e,t,n,r){let i=W(Math.floor((e-n)/b)-x,0,C-1),a=W(Math.floor((e+n)/b)-x,0,C-1),o=W(Math.floor((t-n)/b)-S,0,C-1),s=W(Math.floor((t+n)/b)-S,0,C-1),c=n*n;for(let n=o;n<=s;n++)for(let o=i;o<=a;o++){let i=o+n*C;for(let n=T[i];n<T[i+1];n++){let i=D[n];if(m[i*16+q.KIND]===J.MEGA)continue;let a=m[i*16]-e,o=m[i*16+2]-t;a*a+o*o<=c&&r(i)}}for(let i of O){let a=m[i*16]-e,o=m[i*16+2]-t,s=n+m[i*16+q.CR];a*a+o*o<=s*s&&r(i)}}let A=new Map,j=new Map,ee=new Map,M=e.heightAt??((t,n)=>e.sample(t,n,d).h);function N(e){let t=ee.get(e);if(t)return t;let n=e*16,r=m[n],i=m[n+2],a=Math.max(2,m[n+q.R]*1.5),o=m[n+1];t=[(M(r+a,i)-o)/a,(M(r,i+a)-o)/a];let s=Math.hypot(t[0],t[1]);return s>.6&&(t[0]*=.6/s,t[1]*=.6/s),ee.set(e,t),t}function P(e){let t=A.get(e);return t||(t=He(m,e,y.find(t=>t.i===e)?.mt),A.set(e,t),t)}function F(e){let t=j.get(e);return t||(t=Ue(m,e),j.set(e,t),t)}function I(e,t,n=900,r=6e3){for(let i of[A,j,ee])if(!(i.size<=r))for(let r of i.keys())Math.hypot(m[r*16]-e,m[r*16+2]-t)>n&&i.delete(r)}function te(e,t,n=6){let r=[];return k(e,t,n+30,i=>{let a=i*16,o=m[a+q.KIND];if(o===J.MEGA)return;let s=m[a],c=m[a+2],l=m[a+q.R],u=m[a+q.H],d=m[a+q.STILT];if(d>0){let a=F(i);for(let i=0;i<a.length;i+=8){let o=a[i];for(let l of[.35,.55,.72,.86,.97]){let u=a[i+3]*(1.3-.9*l);if(a[i+5]*(1-l**1.7)+a[i+4]*Math.sin(Math.PI*Math.min(l*1.06,1))*(1-.5*l)-u>1.8)continue;let d=a[i+1]+a[i+2]*l,f=s+Math.cos(o)*d,p=c+Math.sin(o)*d;Math.abs(f-e)>n+2||Math.abs(p-t)>n+2||r.push({x:f,z:p,r:u+.25,h:2})}}d-.24*l<1.9&&Math.abs(s-e)<n+l&&Math.abs(c-t)<n+l&&r.push({x:s,z:c,r:l*.9,h:u,wall:l*.8});return}let f=o===J.UNDER?l+.25:l*1.25+.3;Math.abs(s-e)>n+f||Math.abs(c-t)>n+f||r.push({x:s,z:c,r:f,h:u,wall:o===J.UNDER?l:l*1.1})}),r}let ne=n?.ms??performance.now()-a;return{data:m,count:h,rules:r,megaList:y,near:k,clumps:P,roots:F,slope:N,trim:I,collidersNear:te,edgeDist:o,stats(){let e=Math.PI*i.radius*i.radius;return{...v,trees:h,perHa:Math.round((v.giant+v.broken+v.snag)/e*1e4*10)/10,ms:Math.round(ne),cached:A.size}}}}var Y=new Float32Array(12);function He(e,t,n){let r=t*16,i=e[r+q.KIND],a=[],o=e[r],s=e[r+1],c=e[r+2],l=e[r+q.R],u=e[r+q.H],d=e[r+q.LX],f=e[r+q.LZ],p=e[r+q.CR],m=e[r+q.SEED],h=Be(Math.floor(m*4294967295)^1540483477),g=(e,t,n,r,i,o,s,c,l,u)=>{Y[0]=e,Y[1]=t,Y[2]=n,Y[3]=r,Y[4]=i,Y[5]=o,Y[6]=s,Y[7]=c,Y[8]=l,Y[9]=u,Y[10]=h(),Y[11]=0;for(let e=0;e<12;e++)a.push(Y[e])};if(i===J.SNAG)return new Float32Array;if(i===J.MEGA){for(let e of Le(n)){g(e.x,s+e.y,e.z,e.r*.72,e.ry*.95,W((e.y-u*.5)/(u*.5),0,1),0,-1e4,0,0);let t=12+Math.floor(h()*4);for(let n=0;n<t;n++){let t=n*2.39996+h()*.8,r=V(.45,.95,Math.sqrt(h())),i=e.r*V(.3,.45,h()),a=(h()-.3)*e.ry*1.1-r*r*e.ry*.35;g(e.x+Math.cos(t)*r*e.r*.7,s+e.y+a,e.z+Math.sin(t)*r*e.r*.7,i,i*V(.6,.8,h()),W((e.y+a-u*.5)/(u*.5),0,1),0,-1e4,0,0)}}return new Float32Array(a)}if(i===J.UNDER){let t=e[r+q.CB]*u,n=u-t,i=8+Math.floor(h()*5);for(let e=0;e<i;e++){let r=(e+.5*h())/i,a=t+n*r,l=p*(1-r)**.8*V(.75,1.05,h())+.5,u=h()*K,m=l*V(.2,.5,h()),_=l*V(.55,.75,h());g(o+d*a+Math.cos(u)*m,s+a,c+f*a+Math.sin(u)*m,_,Math.max(1,_*V(.55,.75,h())),r,0,-1e4,0,0)}let l=p*.18+.6;return g(o+d*u,s+u-l*.8,c+f*u,l,l*1.3,1,0,-1e4,0,0),new Float32Array(a)}let _=e[r+q.CB]*u,v=i===J.BROKEN?u*V(.7,.86,h()):u,y=Math.max(8,v-_),b=e[r+q.AGE],x=Math.round(18+14*b+4*h())-(i===J.BROKEN?5:0),S=e=>l*(1-.85*W(e/u,0,1)**.95);for(let e=0;e<x;e++){let t=(e+.2+.6*h())/x,n=_+y*t,r=p*(t<.3?.62+t/.3*.38:1-.82*((t-.3)/.7)**V(1.25,2.4,me(.5,.9,b)))*(i===J.BROKEN&&t>.7?.8:1),a=e*2.39996+h()*.9,l=r*V(.25,.72,h()),u=Math.max(1.8,r*V(.36,.52,h())),m=u*V(.5,.72,h()),v=o+d*n,C=c+f*n,w=v+Math.cos(a)*l,T=C+Math.sin(a)*l,E=n-m*.4-(1+2.5*h()),D=Math.max(.12,Math.min(S(E)*.42,.1+.07*u));g(w,s+n,T,u,m,t,o+d*E,s+E,c+f*E,D)}let C=2+Math.round(2*b);for(let e=0;e<C;e++){let t=(e+.5)/C*.9,n=_+y*t,r=t<.3?.62+t/.3*.38:1-.82*((t-.3)/.7)**1.4,i=Math.max(1.6,p*r*.55);g(o+d*n,s+n,c+f*n,i,Math.max(i*1.1,y/C*.75),t,0,-1e4,0,0)}if(i!==J.BROKEN){let e=Math.max(1.6,p*.2);g(o+d*u,s+u-e*.7,c+f*u,e,e*.95,1,0,-1e4,0,0)}return new Float32Array(a)}function Ue(e,t){let n=t*16,r=e[n+q.KIND];if(r===J.UNDER||r===J.MEGA)return new Float32Array;let i=e[n+q.R],a=e[n+q.SEED],o=e[n+q.ROT],s=e[n+q.STILT],c=e[n+q.ROOT],l=Be(Math.floor(a*4294967295)^739982445),u=Pe(a),d=[];for(let e=0;e<u;e++){let t=Fe(e,u,a,o);if(s>0){let e=i*V(.45,.65,l()),n=c*V(.85,1.2,l())-e;d.push(t,e,n,i*V(.22,.3,l()),s*V(.1,.3,l()),s+i*.15,l(),0);let r=l()<.6?1:l()<.5?2:0;for(let e=0;e<r;e++){let e=t+K/u*V(.3,.7,l()),n=i*V(.5,.75,l());d.push(e,n,c*V(.6,1.05,l())-n,i*V(.1,.16,l()),s*V(.1,.35,l()),s*V(.6,.9,l()),l(),0)}continue}if(l()>.72)continue;let n=l()<.2,r=i*1.3,f=Math.max(i*.6,c-r)*V(.9,1.4,l())+(n?i*.5:0),p=n?W(i*V(.3,.55,l()),1,2.5):i*V(.04,.14,l()),m=n?Math.min(.75,i*V(.13,.18,l())):i*V(.12,.2,l());d.push(t+(l()-.5)*.15,r,f,m,p,i*(n?.12:.22),l(),0)}return new Float32Array(d)}function We(e,t){let n=null,r=1e9;for(let i of t)for(let t of i.path){let i=Math.abs(Math.hypot(t[0]-e.x,t[1]-e.z)-300);i<r&&(r=i,n=t)}let i=n[0]-e.x,a=n[1]-e.z;return Math.atan2(i,-a)*180/Math.PI}var Ge={elfpavilion:3.1,camptent:1.5,weaponrack:.6,campfire:.8,barricade:1.2,rootarch:0,bannerpole:.3,crystalstaff:.2,lanternpost:.2};async function Ke({scene:e,shadow:t,quality:n,map:r}){let i=r.FLOOR3,a=pe(),o=[],s=[],c=performance.now(),l=0,u=[{site:i.sites.darkCamp,clan:0,name:`深色營`,road:[`南路`]},{site:i.sites.paleCamp,clan:1,name:`淺色營`,road:[`營路`]}];for(let c of u){let u=i.roads.filter(e=>c.road.includes(e.name));c.gateAz=We(c.site,u);let d=z({clan:c.clan,gateAz:c.gateAz,seed:3+c.clan});c.spec=d;let f=d.props.filter(e=>R[e.type]);(await Promise.all(f.map(e=>{let t=c.site.x+e.x,i=c.site.z+e.z,o=e.outside?r.heightAt(t,i):c.site.y;return a.build({...e,x:t,y:o,z:i,params:{...e.params,lod:0}},{aoRays:Math.min(n.aoRays,12)})}))).forEach((n,r)=>{let i=f[r],a=de(n,`${c.name}·${i.type}${r}`);e.add(a),o.push(a),a.traverse(e=>e.isMesh&&t.addCaster(e));let l=Ge[i.type];l&&s.push({x:c.site.x+i.x,z:c.site.z+i.z,r:l})}),l+=f.length}let d=i.arrival,f=Math.atan2(0-d.x,0-d.z),p=await a.build({type:`arrivalDrum`,x:d.x,y:d.y-.3,z:d.z,rot:f,seed:5,params:{lod:0}},{aoRays:Math.min(n.aoRays,12)}),m=de(p,`抵達亭`);e.add(m),o.push(m),m.traverse(e=>e.isMesh&&t.addCaster(e)),s.push({x:d.x,z:d.z,r:11.2});let h=[],g={};for(let e of i.roads){let t=e.path,n=null,i=()=>{if(!n)return;let t=[n.a[0]-n.d[0]*4,n.a[1]-n.d[1]*4],r=[n.b[0]+n.d[0]*4,n.b[1]+n.d[1]*4],i=Math.hypot(r[0]-t[0],r[1]-t[1]);i>8&&i<60&&h.push({a:t,b:r,L:i,road:e.name}),n=null};for(let e=0;e<t.length-1;e++){let a=Math.hypot(t[e+1][0]-t[e][0],t[e+1][1]-t[e][1]),o=[(t[e+1][0]-t[e][0])/a,(t[e+1][1]-t[e][1])/a];for(let s=0;s<a;s+=1){let a=t[e][0]+o[0]*s,c=t[e][1]+o[1]*s;r.sample(a,c,g),g.water>0&&g.river>.3?n?n.b=[a,c]:n={a:[a,c],b:[a,c],d:o}:i()}}i()}let _=[];for(let i of h){let s=r.heightAt(i.a[0],i.a[1]),c=r.heightAt(i.b[0],i.b[1]),l=Math.atan2(i.b[0]-i.a[0],i.b[1]-i.a[1]),u=.35,d=await a.build({type:`ropebridge`,x:i.a[0],y:s,z:i.a[1],rot:l,seed:9,params:{length:i.L,rise:c-s,sag:u,lod:0}},{aoRays:Math.min(n.aoRays,12)}),f=de(d,`過河吊橋·`+i.road);e.add(f),o.push(f),f.traverse(e=>e.isMesh&&t.addCaster(e));let p=(i.b[0]-i.a[0])/i.L,m=(i.b[1]-i.a[1])/i.L;_.push((e,t)=>{let n=(e-i.a[0])*p+(t-i.a[1])*m,r=Math.abs(-(e-i.a[0])*m+(t-i.a[1])*p);if(n<0||n>i.L||r>.75)return null;let a=n/i.L;return s+(c-s)*a-u*4*a*(1-a)+.08})}let v=performance.now()-c;return{camps:u,colliders:s,bridges:h,heightAt(e,t){for(let n of _){let r=n(e,t);if(r!==null)return r}return null},stats:()=>`營地 2 座 ${l} 件、過河吊橋 ${h.length} 座、${(v/1e3).toFixed(1)} s`,dispose(){for(let t of o)e.remove(t)}}}var qe=9,Je=7;function Ye(e){let t=[],n=[],r=[];for(let e=0;e<qe;e++){let i=e/qe*Math.PI*2+e%2*.25,a=1.15-e%3*.17,o=.78+e*37%10*.035,s=Math.cos(i),c=Math.sin(i),l=t.length/3;for(let r=0;r<=Je;r++){let i=r/Je;a-i*1.55;let l=0,u=0;for(let e=0;e<6;e++){let t=a-(e+.5)/6*i*1.55;l+=i/6*Math.cos(t)*o,u+=i/6*Math.sin(t)*o}let d=.17*Math.sin(Math.PI*Math.min(i,.999)**.75)+.012,f=s*l,p=c*l,m=-c*d,h=s*d,g=d*.25;t.push(f-m,u-g,p-h,f+m,u-g,p+h),n.push(i,-1,e,i,1,e)}for(let e=0;e<Je;e++){let t=l+e*2;r.push(t,t+1,t+2,t+1,t+3,t+2)}}let i=new y;return i.setIndex(r),i.setAttribute(`position`,new m(t,3)),i.setAttribute(`aFern`,new m(n,3)),i.setAttribute(`aI0`,new I(new Float32Array(e*4),4)),i.setAttribute(`aI1`,new I(new Float32Array(e*4),4)),i.instanceCount=0,i.boundingSphere=new c(new F,1e6),i}var Xe=`
uniform vec4 uWind;
uniform vec4 uWthGust;
uniform vec2 uFernFade;
attribute vec3 aFern;   // t along the frond, -1..1 across, frond index
attribute vec4 aI0;     // xyz root, w scale
attribute vec4 aI1;     // x rotation, y colour variation, z forest mask, w seed
varying vec3 vWp;
varying vec3 vN;
varying vec3 vFern;
varying vec3 vI;
varying float vDist;
void main() {
    float c = cos(aI1.x);
    float s = sin(aI1.x);
    vec3 p = position * aI0.w;
    p.xz = vec2(c * p.x - s * p.z, s * p.x + c * p.z);
    // wind: the tips sway along the wind direction, each frond with its own phase
    float t = aFern.x;
    float ph = aI1.w * 6.283 + aFern.z * 1.7;
    float sway = (0.35 + uWind.z) * (sin(uWthGust.w * 2.1 + ph) * 0.6 + sin(uWthGust.w * 3.7 + ph * 1.3) * 0.25);
    p.xz += uWind.xy * sway * 0.07 * t * t * aI0.w;
    p.y += sin(uWthGust.w * 2.6 + ph) * 0.012 * t * aI0.w;
    vec3 wp = p + aI0.xyz;
    vWp = wp;
    // shading normal: mostly up, tilted outward along the frond (soft clump shading)
    vec3 out_ = normalize(vec3(position.x, 0.0, position.z) + 1e-4);
    out_.xz = vec2(c * out_.x - s * out_.z, s * out_.x + c * out_.z);
    vN = normalize(vec3(0.0, 1.0, 0.0) + out_ * (0.25 + 0.6 * t));
    vFern = aFern;
    vI = aI1.yzw;
    vDist = distance(wp.xz, cameraPosition.xz);
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`,Ze=`
${D}
${x}
uniform vec2 uFernFade;
varying vec3 vWp;
varying vec3 vN;
varying vec3 vFern;
varying vec3 vI;
varying float vDist;
float fernBayer(vec2 p) {
    vec2 q = mod(floor(p), 4.0);
    float i = q.x + q.y * 4.0;
    // 4x4 ordered dither
    float b = mod(i * 7.0 + floor(i / 4.0) * 3.0, 16.0);
    return (b + 0.5) / 16.0;
}
void main() {
    float t = vFern.x;
    float v = abs(vFern.y);
    // pinnate frond: slanted leaflets toward the tip, a midrib, the outline tapers to the tip
    float q = fract(t * 26.0 - v * 0.9);
    float leaflet = step(q, 0.74) * step(v, 0.96 - 0.25 * t);
    float rib = step(v, 0.07);
    if (max(leaflet, rib) < 0.5) discard;
    // distance fade (screen-door)
    float fade = 1.0 - smoothstep(uFernFade.x, uFernFade.y, vDist);
    if (fade < fernBayer(gl_FragCoord.xy)) discard;
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) N = normalize(vec3(N.x, abs(N.y), N.z));
    vec3 dark = vec3(0.03, 0.075, 0.016);
    vec3 lite = vec3(0.075, 0.15, 0.028);
    vec3 alb = mix(dark, lite, clamp(vI.x * 0.8 + t * 0.35, 0.0, 1.0));
    alb = mix(alb, vec3(0.11, 0.16, 0.035), smoothstep(0.75, 1.0, t) * 0.5); // younger, yellower tips
    alb *= 0.8 + 0.3 * (1.0 - q); // leaflet base darker
    float sunVis = sunShadow(vWp, N, 1.0) * (1.0 - 0.75 * vI.y);
    float d = max(dot(N, uSunDir), 0.0);
    // translucency when the sun is behind the frond
    float back = max(dot(-N, uSunDir), 0.0) * 0.35 + 0.15;
    vec3 c = alb * (uSunColor * (d + back * 0.6) * sunVis + ambientLight(N) * (0.75 + 0.25 * t));
    c = applyFog(c, cameraPosition, vWp);
    gl_FragColor = vec4(finalColor(c), 1.0);
}`;function Qe({scene:e,map:t,radius:n=58,tile:r=16,step:i=1.3,cap:a=14e3}={}){let o=Ye(a),s=new C({uniforms:{...P,uFernFade:{value:new _(n-14,n)}},vertexShader:Xe,fragmentShader:Ze,side:2}),c=new b(o,s);c.name=`地被·蕨`,c.frustumCulled=!1,e.add(c);let l=o.attributes.aI0,u=o.attributes.aI1,d=new Map,f={};function p(e,n){let a=e+`,`+n,o=d.get(a);if(o)return o;let s=[],c=e*r,l=n*r,u=Math.round(r/i);for(let e=0;e<u;e++)for(let n=0;n<u;n++){let r=Math.round(c/i)+n,a=Math.round(l/i)+e,o=B(r*7.13+.5,a*3.71+.5,811),u=B(r*2.91+.5,a*5.37+.5,813),d=(r+.1+.8*o)*i,p=(a+.1+.8*u)*i;if(t.sample(d,p,f),f.road>.15||f.rock>.45||f.water>-.3||f.town>.2)continue;let m=B(d*.05,p*.05,815),h=f.forest*(.3+.7*m*m)+f.glade*(.3+.55*m),g=B(r*5.17+.5,a*1.93+.5,817);if(g>h)continue;let _=.75+1*m*(.6+.4*B(r*3.3,a*4.1,819))+f.glade*.25;s.push(d,f.h-.03,p,_,o*6.283,u,Math.min(1,f.forest),g)}return o=new Float32Array(s),d.set(a,o),d.size>600&&d.delete(d.keys().next().value),o}let m=NaN,h=NaN,g=0;function v(e,t){let i=Math.ceil(n/r),s=l.array,c=u.array,d=0;for(let o=h-i;o<=h+i;o++)for(let l=m-i;l<=m+i;l++){let i=Math.max(l*r,Math.min(e,(l+1)*r)),u=Math.max(o*r,Math.min(t,(o+1)*r));if(Math.hypot(i-e,u-t)>n+r)continue;let f=p(l,o);for(let e=0;e<f.length&&d<a;e+=8,d++)s[d*4]=f[e],s[d*4+1]=f[e+1],s[d*4+2]=f[e+2],s[d*4+3]=f[e+3],c[d*4]=f[e+4],c[d*4+1]=f[e+5],c[d*4+2]=f[e+6],c[d*4+3]=f[e+7]}g=d,o.instanceCount=d,l.needsUpdate=!0,u.needsUpdate=!0}return{mesh:c,update(e){let i=Math.floor(e.x/r),a=Math.floor(e.z/r);c.visible=e.y-t.heightAt(e.x,e.z)<n,c.visible&&(i!==m||a!==h)&&(m=i,h=a,v(e.x,e.z))},stats:()=>`蕨 ${g} 叢（${(g*qe*Je*2/1e3).toFixed(0)}k 三角形）`,dispose(){e.remove(c),o.dispose(),s.dispose()}}}var{FLOOR3:X}=t;function Z(e,t,n,r=120){let i=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],a=Math.hypot(...i);return{label:e,pos:t,target:t.map((e,t)=>e+i[t]/a*Math.min(r,a))}}var $e=new F;function et({map:e,base:t,on:n=!0}){let r=0,i=0,a=NaN,o=NaN;return{get value(){return r},update(s,c=1/60){let l=n?e.mistAt(s.x,s.z):0,u=e.heightAt(s.x,s.z);Math.hypot(s.x-a,s.z-o)<100||(r=l,i=u),a=s.x,o=s.z,r+=Math.max(-.5*c,Math.min(.5*c,l-r)),i+=(u-i)*Math.min(1,c*2);let d=P.uFogParams.value;if(d.x=t.density*(1+28*r*r)*(P.uWthCloud.value.w||1),d.y=t.falloff+(.018-t.falloff)*r,d.z=i*r,r>.001){let e=P.uHorizonColor.value,t=(e.x*.2126+e.y*.7152+e.z*.0722)*1.08;e.lerp($e.set(t,t*1.01,t*1.02),.45*r),P.uZenithColor.value.lerp(e,.8*r)}}}}async function tt({scene:n,url:i,shadow:o,quality:s}){let c=i.get(`ceiling`)===`1`;i.get(`clouds`)===`0`&&(N.value=0);let l=performance.now(),u=new w({map:t,n:Number(i.get(`n`)||144)}),d=performance.now()-l,f=L({map:t,heightAt:e,ceiling:c,forest:!1});n.add(f.group);let p=performance.now()-l,m=P.uFogParams.value.clone();P.uFogParams.value.x=X.fog.density,P.uFogParams.value.y=X.fog.falloff;let h=et({map:t,base:X.fog,on:i.get(`mist`)!==`0`}),g=i.get(`camps`)===`0`?null:await Ke({scene:n,shadow:o,quality:s,map:t}),_=[...g?.colliders??[]];if(g?.bridges?.length){let e=u.heightAt.bind(u);u.heightAt=(t,n,r)=>g.heightAt(t,n)??e(t,n,r)}let v=i.get(`ferns`)===`0`?null:Qe({scene:n,map:t}),y=e,b=X.tower,x=X.arrival,S=X.sites,C=(e,t,n=1.7)=>[e,y(e,t)+n,t],T=X.tors.find(e=>!e.cave)??X.tors[0],E=X.caves[0],D=(()=>{let e=X.lake,t={};for(let n=0;n<700;n+=4){let r=e.x+n*.8,i=e.z+n*.6;if(a(r,i,t).water<=.05)return[r+3,i+2]}return[e.x+400,e.z+100]})(),O=(()=>{let e=X.river.path,t=0;for(let n=0;n<e.length-1;n++){let r=Math.hypot(e[n+1][0]-e[n][0],e[n+1][1]-e[n][1]);if(t+r>2800){let i=(e[n+1][0]-e[n][0])/r,a=(e[n+1][1]-e[n][1])/r,o=(2800-t)/r,s=e[n][0]+(e[n+1][0]-e[n][0])*o,c=e[n][1]+(e[n+1][1]-e[n][1])*o;return[s-a*14,c+i*14,s+i*120,c+a*120]}t+=r}return[0,-300,100,-300]})(),k=X.glades.reduce((e,t)=>Math.hypot(e.x,e.z)<Math.hypot(t.x,t.z)?e:t),A={arrival:Z(`抵達點（往返階梯的塔頂亭外，往北看主城）`,C(x.x+26,x.z-14),[0,120,0],300),arrivalDrum:Z(`抵達亭（從南路看）`,C(x.x+40,x.z-50,1.7),[x.x,x.y+5,x.z],40),townEdge:Z(`主城空地邊（南路進城，往北看三棵巨樹）`,C(30,262),[0,100,-20],200),plaza:Z(`根間廣場（往北看最大的巨樹）`,[3,1.7,30],[0,40,-76],60),westRoad:Z(`西路（河南岸，往主城）`,C(-1300,-200),[0,80,0],200),southRoad:Z(`南路（霧林，往抵達點）`,C(-480,1800),[-240,15,1060],200),river:Z(`河（主城西北的南岸，往下游看）`,C(O[0],O[1],1.7),[O[2],y(O[2],O[3])+2,O[3]],120),glade:Z(`林間草地`,C(k.x-k.r*.8,k.z),[k.x,y(k.x,k.z)+4,k.z],80),tor:Z(`花崗岩露頭`,C(T.x-T.r*2.2,T.z-T.r*1.4),[T.x,y(T.x,T.z),T.z],80),cave:Z(`蜘蛛的洞窟（岩丘，從洞路看）`,C(E.x+E.r*2.4,E.z+30,1.8),[E.x,y(E.x,E.z)+10,E.z],100),cliff:Z(`斷崖（從河南岸往北看）`,C(-700,-500,2),[-900,120,-1100],400),passFoot:Z(`峽道口（往北看切進斷崖的窄道）`,C(-2195,-700,1.7),[-2205,60,-1150],200),passIn:Z(`峽道裡（往上走）`,C(-2208,-1e3,1.7),[-2180,y(-2180,-1300)+4,-1300],120),plateau:Z(`北半高台（崖頂回看霧林）`,C(-1200,-1150,2),[-900,0,400],600),lake:Z(`西北的湖（東南岸水邊往西北看斷崖）`,[D[0],X.lake.level+1.7,D[1]],[X.lake.x-250,30,X.lake.z-420],300),mistRoad:Z(`霧林裡的南路`,C(-900,2600),[-1450,10,3250],120),village:Z(`塔前的村（北半高台）`,C(S.village.x+20,S.village.z+170,3),[S.village.x,S.village.y+4,S.village.z],150),tower:Z(`迷宮巨塔（高台北端）`,C(b.x+150,b.z+1100,2),[b.x,b.baseY+160,b.z],300),spiritE:Z(`東靈樹（從東路看）`,C(800,-110,1.7),[1350,200,-250],400),spiritW:Z(`西靈樹（從湖路看）`,C(-4900,230,1.7),[-5450,200,450],400),aerial:Z(`空中 420 m（整層，往北：霧林、斷崖、高台、巨塔）`,[1200,420,3200],[-1700,0,-1500],600),aerialTown:Z(`空中看主城`,[380,260,420],[0,60,0],400),aerialMist:Z(`空中看霧林（主城上空往西南）`,[200,380,200],[-1800,0,2200],600)};for(let e of g?.camps??[]){let t=e.gateAz*Math.PI/180,n=Math.sin(t),r=-Math.cos(t),i=e.clan===0?`dark`:`pale`,a=e.site;A[i+`Gate`]=Z(e.name+`（營門外回看）`,C(a.x+n*78,a.z+r*78,1.8),[a.x,a.y+3,a.z],80),A[i+`In`]=Z(e.name+`（營火旁看指揮大帳）`,[a.x+n*12+r*3,a.y+1.7,a.z+r*12-n*3],[a.x-n*6,a.y+2.2,a.z-r*6],18)}let j=g?.bridges?.[0];if(j){let e=(j.b[0]-j.a[0])/j.L,t=(j.b[1]-j.a[1])/j.L;A.riverBridge=Z(`過河吊橋（西路，南岸往北看）`,C(j.a[0]-e*14+t*5,j.a[1]-t*14-e*5,1.7),[j.b[0],y(j.b[0],j.b[1])+2,j.b[1]],30)}let ee=Number(i.get(`cap`)||0);if(ee>0){let e=window.requestAnimationFrame.bind(window),t=0;window.requestAnimationFrame=n=>{let r=Math.max(0,t+1e3/ee-performance.now());return setTimeout(()=>e(e=>{t=performance.now(),n(e)}),r)}}let M={x:NaN,y:0,z:NaN},F=performance.now(),I=()=>{let e=u.stats();return`地形 ${(e.vertices/1e3).toFixed(0)}k 頂點、${(e.triangles/1e3).toFixed(0)}k 三角形（重算 ${e.rebuilds} 次）；岩丘 ${X.tors.length}、林間草地 ${X.glades.length}；霧 ${h.value.toFixed(2)}；產生 ${d.toFixed(0)}／${p.toFixed(0)} ms`};return{ground:u,terrain:u,backdrop:f,views:A,defaultView:`townEdge`,maxPolarAngle:Math.PI*.94,character:{x:-9,z:42,yaw:Math.PI},mist:h,update(e){let t=e.x-M.x,n=e.z-M.z;t*t+n*n<.0025||(M.x=e.x,M.z=e.z),M.y=e.y,u.update(M),f.update(e);let r=performance.now();return h.update(e,Math.min(.1,(r-F)/1e3)),F=r,v?.update(e),!1},camps:g,cover:v,pending:()=>0,stats:()=>I()+(g?`；`+g.stats():``)+(v?`；`+v.stats():``),collidersAt(e,t){let n=[];for(let r of _)Math.abs(r.x-e)<60&&Math.abs(r.z-t)<60&&n.push(r);return n},regionAt:(e,t)=>r(e,t),gui(e,t){e.add({c},`c`).name(`上一層底面`).onChange(e=>t({ceiling:e?1:null})),e.add(N,`value`,0,1,.01).name(`雲影`)},dispose(){n.remove(f.group),f.dispose(),u.dispose(),g?.dispose(),v?.dispose(),P.uFogParams.value.copy(m)}}}var nt=`
${j}
uniform vec3 uViewerPos;
uniform vec4 uGfFade;
uniform vec4 uGfLod;
uniform vec4 uWind;
${je}
#ifndef SHADOW_PASS
${Me}
#endif
`,rt=`
float gfDither(vec2 p) {
    vec2 a = floor(p);
    vec2 h = floor(a * 0.5);
    return fract(dot(a, vec2(0.5, a.y * 0.75))) + fract(dot(h, vec2(0.5, h.y * 0.75))) * 0.25 + 0.03125;
}
`,it=`
uniform highp sampler3D uGfNoise;
float gfN3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return texture(uGfNoise, (i + u + 0.5) / 32.0).r;
}
`,at=`
uniform float uGfCanopy;
float gfCanopy(vec3 wp, float hAbove, float crownY) {
    vec2 q = wp.xz - uSunDir.xz / max(uSunDir.y, 0.2) * wp.y;
    float fl = smoothstep(0.6, 0.78, vnoise(q * 0.07) * 0.6 + vnoise(q * 0.23 + 7.0) * 0.4);
    float under = 1.0 - smoothstep(crownY - 6.0, crownY + 22.0, hAbove);
    return mix(1.0, 0.1 + 0.85 * fl, under * uGfCanopy);
}
`,ot=`
float gfLobes(float th, float K, float seed, float rot, out float dL) {
    float best = 0.0;
    dL = 0.0;
    float w = 3.14159265 / K * 0.62;
    float iw2 = 1.0 / (w * w);
    for (int k = 0; k < 8; k++) {
        float fk = float(k);
        if (fk >= K) break;
        float a = rot + fk * 6.2831853 / K + 0.32 * sin(fk * 2.3 + seed * 17.0) * (6.2831853 / K);
        float d = mod(th - a + 3.14159265, 6.2831853) - 3.14159265;
        float amp = 0.8 + 0.2 * sin(fk * 5.1 + seed * 31.0);
        float e = amp * exp(-d * d * iw2);
        if (e > best) {
            best = e;
            dL = -2.0 * d * iw2 * e;
        }
    }
    return best;
}
`,st=`
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vBark;  // u, v (bark tiles), height above the ground (m), buttress valley 0..1
varying vec4 vInst;  // kind, moss, seed, dead above (m above the ground)
varying vec2 vCrown; // crown base above the ground (m), shade from the neighbouring crowns 0..1
#ifndef SHADOW_PASS
varying float vCs;
#endif
`,ct=`
attribute vec4 aTrunk;
attribute vec4 iA;
attribute vec4 iB;
attribute vec4 iC;
attribute vec4 iD;
${nt}
${ot}
${st}
const float GF_FLARE_TOP = 3.4;
float gfTaper(float y, float h) {
    return 1.0 - 0.86 * pow(clamp(y / h, 0.0, 1.0), 0.95);
}
void main() {
    float r = iA.w;
    float h = iB.x;
    float rot = iB.y;
    float seed = iC.x;
    float kind = iC.y;
    float stilt = iC.z;
    float dCam = length(iA.xz - uViewerPos.xz);
#ifdef GF_FAR
    bool hide = dCam < uGfFade.z;
#else
    bool hide = dCam >= uGfFade.z;
#endif
#ifdef SHADOW_PASS
    hide = hide || dCam >= uGfLod.y;
#endif
    if (hide) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = iA.xyz;
        vNormal = vec3(0.0, 1.0, 0.0);
        vBark = vec4(0.0);
        vInst = vec4(0.0);
        vCrown = vec2(0.0);
#ifndef SHADOW_PASS
        vCs = 0.0;
#endif
        return;
    }
    // understory: almost no flare; snags keep theirs; on stilt roots the roots take over from the buttresses
    float flareAmt = kind > 2.5 ? 0.12 : (kind > 1.5 ? 0.85 : 1.0);
    if (stilt > 0.0) flareAmt = 0.35;
    float th = aTrunk.x;
    float yTop = h - stilt;
    float yLoc = aTrunk.w < 0.5 ? aTrunk.y * r : GF_FLARE_TOP * r + aTrunk.z * max(yTop - GF_FLARE_TOP * r, 1.0);
    // stilt roots: a shallow dome under the raised trunk (0.24 r deep), so there is head room underneath
    if (stilt > 0.0 && aTrunk.w < 0.5 && aTrunk.y < 0.0) yLoc *= 0.4;
    float yr = aTrunk.w < 0.5 ? aTrunk.y : yLoc / r;
    float K = 5.0 + floor(seed * 3.999);
    float dL;
    float L = gfLobes(th, K, seed, rot, dL);
    float F = exp(-max(yr, 0.0) * 1.15);
    float lobeK = flareAmt * F * 1.25 + 0.045;
    float shape = 1.0 + flareAmt * F * 0.22 + lobeK * L;
    // stilt roots: the underside of the raised trunk is a dome (the roots come out of it)
    float under = stilt > 0.0 && yr < 0.0 ? sqrt(max(0.0, 1.0 + yr / 0.6)) : 1.0;
    float tap = gfTaper(max(yLoc, 0.0) + stilt, h);
    float rad = max(r * tap * shape * under, 0.002);
    // the very top ends in a point
    if (aTrunk.w > 0.5 && aTrunk.z > 0.999) rad = 0.002;
#ifdef SHADOW_PASS
    rad *= 0.95;
#endif
    // derivatives for the normal: around (lobes) and up (taper, flare, dome)
    float dRth = r * tap * under * lobeK * dL;
    float yr2 = yr + 0.05;
    float F2 = exp(-max(yr2, 0.0) * 1.15);
    float under2 = stilt > 0.0 && yr2 < 0.0 ? sqrt(max(0.0, 1.0 + yr2 / 0.6)) : 1.0;
    float rad2 = r * gfTaper(max(yLoc + 0.05 * r, 0.0) + stilt, h) * (1.0 + flareAmt * F2 * 0.22 + (flareAmt * F2 * 1.25 + 0.045) * L) * under2;
    float dRy = (max(rad2, 0.002) - rad) / (0.05 * r);
    float c = cos(th);
    float s = sin(th);
    // the flare follows the slope of the ground (a plane through the trunk), fading out up the trunk
    float wg = stilt > 0.0 ? 0.0 : 1.0 - smoothstep(0.3, 2.2, yr);
    vec2 off = vec2(c, s) * rad;
    float yAdj = dot(iD.xy, off) * wg;
    float yAbs = stilt + yLoc;
    vec3 wp = vec3(iA.x + off.x + iB.z * yAbs, iA.y + yAbs + yAdj, iA.z + off.y + iB.w * yAbs);
    vec3 dPth = vec3(-s * rad + c * dRth, 0.0, c * rad + s * dRth);
    dPth.y = dot(iD.xy, dPth.xz) * wg;
    vec3 dPy = vec3(c * dRy + iB.z, 1.0, s * dRy + iB.w);
    vec3 n = cross(dPy, dPth);
    vNormal = dot(n, n) > 1e-10 ? normalize(n) : vec3(0.0, sign(yr - 0.5), 0.0);
    vWorldPos = wp;
    // bark tiles: a whole number around the base circumference (no seam), about 2.8 m a tile
    float nRep = max(2.0, floor(6.2831853 * r / 2.8 + 0.5));
    if (kind > 2.5) nRep = 1.0;
    float valley = (1.0 - L) * F * flareAmt;
    vBark = vec4(th / 6.2831853 * nRep, yAbs / 2.8 + seed * 7.0, yAbs + yAdj * 0.3, valley);
    vInst = vec4(kind, iD.z, seed, iC.w);
    vCrown = vec2(iD.w, 0.0);
#ifndef SHADOW_PASS
    vCs = wthCsDark(wp);
#endif
    gl_Position = farProject(wp);
}
`,lt=`
attribute vec2 aRoot;
attribute vec4 jA;
attribute vec4 jB;
attribute vec4 jC;
attribute vec4 jD;
${nt}
${st}
// curve point (along, up, side) in the root's frame, sink 0..1 pulls it into the ground.
// Leaves the trunk almost level, then bends down ever more steeply (a convex arch, like a knee), dives in at the end
vec3 gfRootCurve(float t, float sink) {
    float s = jB.x + jB.y * t;
    float side = jB.y * 0.1 * sin(t * 3.2 + jC.w * 20.0) * t;
    float k = pow(t, 1.7);
    float y = jC.x * (1.0 - k) + jB.w * sin(3.14159265 * min(t * 1.06, 1.0)) * (1.0 - 0.5 * t);
    y -= (0.25 + jB.z * 0.8) * smoothstep(0.82, 1.0, t);
    y = y * (1.0 - sink) - sink * (jB.z * 1.4 + 0.3);
    return vec3(s, y, side);
}
void main() {
    float dCam = length(jA.xz - uViewerPos.xz);
    if (dCam >= uGfFade.w) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = jA.xyz;
        vNormal = vec3(0.0, 1.0, 0.0);
        vBark = vec4(0.0);
        vInst = vec4(0.0);
        vCrown = vec2(0.0);
#ifndef SHADOW_PASS
        vCs = 0.0;
#endif
        return;
    }
    float sink = smoothstep(uGfFade.w * 0.72, uGfFade.w, dCam);
    float t = aRoot.x;
    float ph = aRoot.y;
    vec3 c0 = gfRootCurve(t, sink);
    vec3 c1 = gfRootCurve(min(t + 0.02, 1.0), sink) - gfRootCurve(max(t - 0.02, 0.0), sink);
    vec2 dir = vec2(cos(jA.w), sin(jA.w));
    vec2 perp = vec2(-dir.y, dir.x);
    // frame in world space
    vec3 T = normalize(vec3(dir * c1.x + perp * c1.z, c1.y).xzy);
    vec3 B = normalize(cross(T, vec3(0.0, 1.0, 0.0)));
    vec3 U = cross(B, T);
    // fat where it leaves the trunk, thinner along, a swelling where it meets the ground
    float th = jB.z * (1.3 - 0.9 * t + 0.35 * exp(-pow((t - 0.86) / 0.08, 2.0)) + 0.4 * exp(-t * 14.0));
    vec2 xz = jA.xz + dir * c0.x + perp * c0.z;
    vec3 cen = vec3(xz.x, jA.y + c0.y + dot(jC.yz, xz - jA.xz), xz.y);
    // a little flatter than round (roots spread along the ground)
    vec3 wp = cen + th * (cos(ph) * B + sin(ph) * 0.78 * U);
    vNormal = normalize(cos(ph) * B + sin(ph) / 0.78 * U);
    vWorldPos = wp;
    float nRep = max(1.0, floor(6.2831853 * jB.z / 2.8 + 0.5));
    vBark = vec4(ph / 6.2831853 * nRep, (jB.x + jB.y * t) / 2.8 + jC.w * 5.0, max(c0.y + th * sin(ph) * 0.78, 0.0), 0.0);
    vInst = vec4(jD.y, jD.x, jC.w, 1e4);
    vCrown = vec2(jD.z, 0.0);
#ifndef SHADOW_PASS
    vCs = wthCsDark(wp);
#endif
    gl_Position = farProject(wp);
}
`,ut=`
attribute vec2 aLimb;
attribute vec4 lA;
attribute vec4 lB;
attribute vec4 lC;
${nt}
${st}
void main() {
    float dCam = length(lC.xy - uViewerPos.xz);
    if (dCam >= uGfFade.y) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = lA.xyz;
        vNormal = vec3(0.0, 1.0, 0.0);
        vBark = vec4(0.0);
        vInst = vec4(0.0);
        vCrown = vec2(0.0);
#ifndef SHADOW_PASS
        vCs = 0.0;
#endif
        return;
    }
    float t = aLimb.x;
    float ph = aLimb.y;
    vec3 d = lB.xyz - lA.xyz;
    float len = length(d);
    vec3 T = d / max(len, 1e-3);
    vec3 B = abs(T.y) > 0.97 ? vec3(1.0, 0.0, 0.0) : normalize(cross(T, vec3(0.0, 1.0, 0.0)));
    vec3 U = cross(B, T);
    // rising a little in the middle, sagging toward the tip (limbs of old conifers)
    vec3 cen = lA.xyz + d * t + vec3(0.0, sin(3.14159265 * t) * 0.07 * len - t * t * 0.05 * len, 0.0);
    float rr = mix(lA.w, lB.w, t);
    vec3 wp = cen + rr * (cos(ph) * B + sin(ph) * U);
    vNormal = normalize(cos(ph) * B + sin(ph) * U);
    vWorldPos = wp;
    vBark = vec4(ph / 6.2831853, len * t / 2.8 + lC.z * 9.0, 50.0, 0.0);
    vInst = vec4(0.0, 0.0, lC.z, 1e4);
    vCrown = vec2(lC.w, 0.0);
#ifndef SHADOW_PASS
    vCs = wthCsDark(wp);
#endif
    gl_Position = farProject(wp);
}
`,dt=`
${M}
${D}
${x}
${at}
${st}
uniform sampler2D uGfBark;
uniform sampler2D uGfMoss;
void main() {
#ifdef SHADOW_PASS
    gl_FragColor = vec4(1.0);
#else
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 Vd = cameraPosition - wp;
    float dist = length(Vd);
    float kind = vInst.x;
    float moss = vInst.y;
    float seed = vInst.z;
    float hAbove = vBark.z;
    vec2 uv = vBark.xy;
    // the bark image has a faint seam across its middle (both ways): there, take a second tap shifted by half a tile
    vec3 b1 = texture(uGfBark, uv).rgb;
    float sw = 1.0 - smoothstep(0.0, 0.05, min(abs(fract(uv.x) - 0.5), abs(fract(uv.y) - 0.5)));
    vec3 bark = b1;
    if (sw > 0.0) bark = mix(b1, texture(uGfBark, uv + vec2(0.5, 0.5)).rgb, sw);
    float lum = dot(bark, vec3(0.3, 0.5, 0.2));
    // fibrous relief (screen-space bump from a blurrier tap of the bark brightness, near only; the sharp tap speckles)
    float near = 1.0 - smoothstep(20.0, 45.0, dist);
    if (near > 0.0) {
        float hb = dot(texture(uGfBark, uv, 1.5).rgb, vec3(0.3, 0.5, 0.2));
        vec3 dpx = dFdx(wp);
        vec3 dpy = dFdy(wp);
        float dhx = dFdx(hb);
        float dhy = dFdy(hb);
        vec3 r1 = cross(dpy, N);
        vec3 r2 = cross(N, dpx);
        float det = dot(dpx, r1);
        vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
        N = normalize(abs(det) * N - grad * (0.035 * near));
    }
    // reddish-brown redwood; per-tree drift; darker and greyer up in the shaded bole
    vec3 alb = bark * mix(vec3(1.05, 0.92, 0.85), vec3(0.92, 0.88, 0.86), seed) * 0.85;
    // dead wood (snags, the spike above a broken top): silver-grey
    float dead = kind > 1.5 && kind < 2.5 ? 1.0 : smoothstep(vInst.w - 1.0, vInst.w + 3.0, hAbove);
    alb = mix(alb, vec3(lum) * vec3(0.95, 0.93, 0.9) * 1.15, dead * 0.85);
    // wet, darker foot; moss on the lower trunk (more on the north, -z, side), on root tops and in the buttress valleys
    float north = clamp(-N.z, 0.0, 1.0);
    float up = clamp(N.y, 0.0, 1.0);
    float mn = vnoise(vec2(uv.x * 2.3, uv.y * 0.7) + seed * 13.0) * 0.55 + vnoise(uv * 6.0 + 4.0) * 0.3 + vnoise(uv * 19.0) * 0.15;
    float mossH = mix(0.8, 4.5, moss) * (0.5 + 0.9 * north) * (0.6 + 0.8 * mn);
    float m = (1.0 - smoothstep(mossH * 0.5, mossH, hAbove)) * (0.25 + 0.75 * north) + up * 0.8 * (1.0 - smoothstep(0.5, 6.0, hAbove)) + vBark.w * 0.5;
    // patchy cushions, not a painted band
    m = smoothstep(0.5, 0.72, m * (0.5 + 0.6 * moss) + (mn - 0.5) * 0.9) * (1.0 - dead);
    if (m > 0.0) {
        vec3 mc = texture(uGfMoss, uv * vec2(1.7, 1.3) + 0.37).rgb;
        // the moss photo is bright and saturated: olive and darker on bark in the shade of the forest
        mc = mix(vec3(dot(mc, vec3(0.3, 0.55, 0.15))), mc, 0.75) * vec3(0.62, 0.62, 0.42);
        alb = mix(alb, mc, m);
    }
    float foot = 1.0 - smoothstep(0.0, 1.2, hAbove);
    alb *= 1.0 - 0.35 * foot * (1.0 - m);
    // light
    float fallback = gfCanopy(wp, hAbove, vCrown.x);
    float sunVis = sunShadow(wp, N, fallback) * (1.0 - vCs);
    float diff = max(dot(N, uSunDir), 0.0);
    // sky occlusion: buttress valleys, the foot, the shade of the canopy
    float ao = (1.0 - 0.55 * vBark.w) * mix(0.55, 1.0, smoothstep(0.0, 1.5, hAbove));
    ao *= mix(0.55, 1.0, smoothstep(vCrown.x - 30.0, vCrown.x + 10.0, hAbove));
    vec3 col = alb * (uSunColor * diff * sunVis + ambientLight(N) * ao);
    // anime light: a warm rim where the sun grazes the bark
    col += alb * uSunColor * vec3(1.0, 0.75, 0.45) * pow(clamp(1.0 - abs(dot(N, Vd / dist)), 0.0, 1.0), 3.0) * diff * sunVis * 0.6;
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(col), 1.0);
#endif
}
`,ft=`
attribute vec4 cA;
attribute vec4 cB;
attribute vec4 cC;
${nt}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vNe;
varying vec4 vClump; // height in crown, seed, tint, fade 0..1
varying vec3 vTree;  // tree x, z, horizontal radius
#ifndef SHADOW_PASS
varying float vCs;
#endif
void main() {
    // the town's mega trees (kind 4) are huge: their clumps hand over three times farther
    float dCam = length(cC.xy - uViewerPos.xz) / (cC.w > 3.5 ? 3.0 : 1.0);
    bool hide = dCam >= uGfFade.y;
#ifdef SHADOW_PASS
    hide = hide || dCam >= uGfLod.z;
#endif
    if (hide) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = cA.xyz;
        vNormal = vec3(0.0, 1.0, 0.0);
        vNe = vNormal;
        vClump = vec4(0.0);
        vTree = vec3(0.0);
#ifndef SHADOW_PASS
        vCs = 0.0;
#endif
        return;
    }
    vec3 p = position;
    float s = cB.z * 43.0;
#ifdef SHADOW_PASS
    // low-poly stand-in, a little smaller than the visible clump (no self-shadow acne on the lit side)
    vec3 q = p * 0.85;
#else
    float lump = 1.0 + 0.2 * sin(p.x * 3.3 + s) * sin(p.z * 2.9 + s * 1.7) + 0.12 * sin(p.y * 4.1 + p.x * 2.3 + s * 0.6);
    vec3 q = p * lump;
    // flatter underside, the outer sprays droop a little
    q.y = q.y < 0.0 ? q.y * 0.75 : q.y;
    q.y -= 0.16 * dot(q.xz, q.xz);
#endif
    float ca = cos(s);
    float sa = sin(s);
    q.xz = mat2(ca, -sa, sa, ca) * q.xz;
    vec3 wp = cA.xyz + vec3(q.x * cA.w, q.y * cB.x, q.z * cA.w);
    // slow sway of the high crowns with the weather (kit/weather.js)
    float wl = wthWind(cC.xy);
    wp.xz += uWind.xy * (wl * (0.3 + 0.4 * sin(uWthGust.w * 0.55 + cB.z * 31.0)) * (0.4 + 0.6 * cB.y) * 0.45);
    vec3 nE = normalize(vec3(q.x / cA.w, q.y / cB.x, q.z / cA.w));
    vec3 nC = normalize(wp - vec3(cC.x, cC.z, cC.y));
    vNe = nE;
    // shading normal mostly from the whole crown (reads as one mass, not a pile of balls)
    vNormal = normalize(nE * 0.45 + nC * 0.55);
    vWorldPos = wp;
    vClump = vec4(cB.y, cB.z, cB.w, smoothstep(uGfFade.x, uGfFade.y, dCam));
    vTree = vec3(cC.xy, cA.w);
#ifndef SHADOW_PASS
    vCs = wthCsDark(wp);
#endif
    gl_Position = farProject(wp);
}
`,pt=`
float gfShadowTap(highp sampler2D map, mat4 M, vec4 P, vec3 p, out float inside) {
    vec4 sc = M * vec4(p, 1.0);
    vec3 ndc = sc.xyz / sc.w;
    vec2 uv = ndc.xy * 0.5 + 0.5;
    vec2 edge = min(uv, 1.0 - uv);
    inside = smoothstep(0.0, 0.08, min(edge.x, edge.y));
    if (inside <= 0.0) return 1.0;
    float d = ndc.z * 0.5 + 0.5 - P.w;
    vec2 st = uv * P.y - 0.5;
    vec2 f = fract(st);
    ivec2 i0 = ivec2(floor(st));
    ivec2 mx = ivec2(int(P.y) - 1);
    float a = step(d, texelFetch(map, clamp(i0, ivec2(0), mx), 0).r);
    float b = step(d, texelFetch(map, clamp(i0 + ivec2(1, 0), ivec2(0), mx), 0).r);
    float c = step(d, texelFetch(map, clamp(i0 + ivec2(0, 1), ivec2(0), mx), 0).r);
    float e = step(d, texelFetch(map, clamp(i0 + ivec2(1, 1), ivec2(0), mx), 0).r);
    return mix(mix(a, b, f.x), mix(c, e, f.x), f.y);
}
float gfLeafShadow(vec3 p, float fallback) {
    if (uShadowParams.x < 0.5) return fallback;
    float in1;
    float s1 = gfShadowTap(uShadowMap, uShadowMatrix, uShadowParams, p, in1);
    if (in1 >= 1.0) return s1;
    float res = fallback;
    if (uShadowParams2.x > 0.5) {
        float in2;
        float s2 = gfShadowTap(uShadowMap2, uShadowMatrix2, uShadowParams2, p, in2);
        res = mix(fallback, s2, in2);
    }
    return mix(res, s1, in1);
}
`,mt=`
vec3 gfFoliage(vec3 wp, vec3 N, vec3 V, float spray, float cover, float facing, float vis, float tint, float cs) {
    vec3 L = uSunDir;
    float nl = dot(N, L);
    vec3 dark = vec3(0.018, 0.042, 0.034);
    vec3 mid = vec3(0.04, 0.078, 0.036);
    vec3 tip = vec3(0.12, 0.16, 0.045);
    // per tree: blue-green <-> yellow-green, and a little lighter or darker (a canopy of many trees, not one carpet)
    vec3 tintC = mix(vec3(0.85, 0.98, 1.12), vec3(1.22, 1.08, 0.82), tint) * (0.85 + 0.3 * fract(tint * 7.31));
    vec3 alb = mix(dark, mid, smoothstep(0.2, 0.8, spray)) * tintC;
    alb = mix(alb, tip, smoothstep(0.55, 0.85, spray) * smoothstep(0.0, 0.7, nl) * 0.55);
    float sunVis = vis * (1.0 - cs);
    float wrap = clamp(nl * 0.6 + 0.4, 0.0, 1.0);
    float ao = mix(0.42, 1.0, smoothstep(-0.6, 0.6, N.y)) * mix(0.55, 1.0, smoothstep(0.0, 0.6, cover));
    vec3 col = alb * (uSunColor * wrap * sunVis * 1.15 + ambientLight(N) * ao);
    // light through the thin rim of the sprays when looking toward the sun
    float through = pow(clamp(dot(-V, L), 0.0, 1.0), 4.0) * (1.0 - facing * 0.6);
    col += alb * vec3(1.5, 1.8, 0.55) * uSunColor * through * sunVis * 1.1;
    // undersides seen from the forest floor: green light coming through the needles from above (not black)
    col += alb * vec3(0.55, 0.85, 0.3) * uSunColor * clamp(-N.y, 0.0, 1.0) * (0.12 + 0.3 * sunVis) * (1.0 - cs * 0.7);
    // warm sunlit rim on the tops
    col += uSunColor * vec3(0.09, 0.075, 0.03) * pow(max(nl, 0.0), 3.0) * sunVis * smoothstep(0.4, 0.9, spray);
    return col;
}
`,ht=`
${M}
${D}
${x}
${rt}
${it}
#ifndef SHADOW_PASS
${pt}
${mt}
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vNe;
varying vec4 vClump;
varying vec3 vTree;
#ifndef SHADOW_PASS
varying float vCs;
#endif
void main() {
    vec3 wp = vWorldPos;
    float seed = vClump.y;
#ifdef SHADOW_PASS
    // holes in the shadow casters: sun flecks on the forest floor and the trunks
    if (gfN3(wp * 0.3 + seed * 9.0) < 0.4) discard;
    gl_FragColor = vec4(1.0);
#else
    // hand-over to the far blob (complementary dither)
    if (vClump.w > 0.0 && gfDither(gl_FragCoord.xy) < vClump.w) discard;
    vec3 Vd = cameraPosition - wp;
    float dist = length(Vd);
    vec3 V = Vd / dist;
    vec3 Ne = normalize(vNe);
    float facing = abs(dot(Ne, V));
    float detail = 1.0 - smoothstep(50.0, 200.0, dist);
    // spray pattern scaled to the clump (a big clump has bigger sprays), a finer octave up close
    float sc = 2.2 / clamp(vTree.z, 2.0, 9.0);
    float n1 = gfN3(wp * (0.55 * sc) + seed * 17.0);
    float n2 = gfN3(wp * 1.9 + seed * 5.0);
    float spray = mix(n1, n1 * 0.5 + n2 * 0.5, detail);
    // ragged sprays at the silhouette, small gaps inside (sky and the clumps behind show through); more solid far away
    float edge = 1.0 - facing;
    float cover = spray - edge * mix(0.95, 0.6, 1.0 - detail) + mix(0.1, 0.25, 1.0 - detail);
    float a = smoothstep(0.3, 0.4, cover);
    if (a < 0.02) discard;
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    // bend the shading normal with the sprays (near): bumps read as separate tufts
    N = normalize(N + (vec3(n2, gfN3(wp * 1.9 + 11.0), n1) - 0.5) * 1.1 * detail);
    // the side of the crown away from the sun and its lower part are in its own shade (beyond the shadow maps)
    vec2 side = wp.xz - vTree.xy;
    float sideL = dot(side / max(length(side), 1e-3), normalize(uSunDir.xz + vec2(1e-4)));
    float selfVis = clamp(0.35 + 0.3 * sideL + 0.45 * vClump.x + 0.25 * dot(N, uSunDir), 0.1, 1.0);
    // shadow maps (other crowns) soften to 70 % so the dapple does not punch black holes into the foliage
    float vis = mix(selfVis, gfLeafShadow(wp + uSunDir * 1.5 + N * 0.6, selfVis), 0.7) * mix(1.0, selfVis, 0.3);
    vec3 col = gfFoliage(wp, N, V, spray, cover, facing, vis, vClump.z, vCs);
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(col), a);
#endif
}
`,gt=`
attribute vec2 aCrown;
attribute vec4 kA;
attribute vec4 kB;
attribute vec4 kC;
${nt}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vK; // up (-1..1), seed, tint, fade
#ifndef SHADOW_PASS
varying float vCs;
#endif
float gfProfile(float t, float shape, float seed, float ph, float age) {
    float rr;
    if (shape < 0.5) {
        // old giants: blunt, rounded tops (same as the near clumps, world/meadow/giantforest.js)
        float ex = mix(1.25, 2.4, smoothstep(0.5, 0.9, age));
        rr = t < -0.45 ? mix(0.5, 1.0, smoothstep(-1.0, -0.45, t)) : mix(1.0, 0.05, pow((t + 0.45) / 1.45, ex));
    } else if (shape < 1.5) {
        rr = mix(0.95, 0.05, pow((t + 1.0) * 0.5, 0.9));
    } else {
        rr = sqrt(max(0.0, 1.0 - t * t)) * (t < 0.0 ? 0.9 : 1.0) + 0.05;
    }
    // big lumps and branch tiers so the canopy is not a field of smooth cones: each tier bulges on another side
    // (like the near clumps hung on the limbs), so the silhouette is clumpy, not a cone
    float tier = t * 4.5 + seed * 5.0;
    float side = cos(ph - floor(tier) * 2.39996 - seed * 13.0);
    rr *= 1.0 + 0.22 * max(side, -0.3) * sin(fract(tier) * 3.14159265);
    rr *= 1.0 + 0.12 * sin(ph * 3.0 + seed * 20.0 + t * 2.1) * sin(t * 4.3 + seed * 7.0) + 0.07 * sin(ph * 7.0 + t * 9.0 + seed * 3.0);
    return rr;
}
void main() {
    float dCam = length(kC.xy - uViewerPos.xz);
    // town mega-tree lobes (shape 2, own always-drawn mesh): hand over three times farther, no fine/coarse split
    float big = kB.z > 1.5 ? 1.0 : 0.0;
    float dF = dCam / (1.0 + 2.0 * big);
    // fine tiles (detailed blob) draw up to uGfLod.x, coarse tiles from there on: every tree drawn once by one of them
#ifdef GF_COARSE
    bool hide = dCam < uGfLod.x;
#else
    bool hide = dF < uGfFade.x || (dCam >= uGfLod.x && big < 0.5);
#endif
    if (hide) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = kA.xyz;
        vNormal = vec3(0.0, 1.0, 0.0);
        vK = vec4(0.0);
#ifndef SHADOW_PASS
        vCs = 0.0;
#endif
        return;
    }
    float t = aCrown.x;
    float ph = aCrown.y;
    float seed = kB.y;
    float shape = kB.z;
    float rr = gfProfile(t, shape, seed, ph, kC.z);
    float rr2 = gfProfile(t + 0.04, shape, seed, ph, kC.z);
    float drr = (rr2 - rr) / 0.04;
    // a little lopsided (one side of a crown reaches farther), same per tree
    float lop = 1.0 + 0.18 * cos(ph - seed * 40.0);
    vec3 wp = kA.xyz + vec3(cos(ph) * rr * lop * kB.x, t * kA.w, sin(ph) * rr * lop * kB.x);
    if (abs(t) > 0.999) wp.xz = kA.xz;
    vNormal = normalize(vec3(cos(ph) * kA.w, -drr * kB.x, sin(ph) * kA.w) + vec3(0.0, 0.25 * kA.w, 0.0));
    vWorldPos = wp;
    vK = vec4(t, seed, kB.w, 1.0 - smoothstep(uGfFade.x, uGfFade.y, dF));
#ifndef SHADOW_PASS
    vCs = wthCsDark(wp);
#endif
    gl_Position = farProject(wp);
}
`,_t=`
${M}
${D}
${x}
${rt}
${it}
${mt}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vK;
#ifndef SHADOW_PASS
varying float vCs;
#endif
void main() {
#ifdef GF_BAND
    // fading in where the near clumps fade out
    if (vK.w > 0.0 && gfDither(gl_FragCoord.xy) < vK.w) discard;
#endif
    vec3 wp = vWorldPos;
    vec3 Vd = cameraPosition - wp;
    float dist = length(Vd);
    vec3 V = Vd / dist;
    vec3 N = normalize(vNormal);
    // clumpy canopy: tufts of a few metres (bent normals, darker gaps), fading to the plain shape far away
    float k = 1.0 - smoothstep(1500.0, 4500.0, dist);
    float n1 = gfN3(wp * 0.3 + vK.y * 23.0);
    float n2 = gfN3(wp * 0.3 + vec3(5.2, 1.3, 9.7));
    float n3 = gfN3(wp * 0.3 + vec3(2.9, 7.7, 3.1));
    N = normalize(N + (vec3(n1, n2, n3) - 0.5) * 1.6 * k);
    float spray = mix(0.5, n1, k);
    float cover = mix(0.8, 0.35 + 0.6 * n2, k);
    float facing = abs(dot(N, V));
    // own shade: the lower part of the crown and the gaps between the tufts
    float selfVis = clamp(0.45 + 0.55 * vK.x + 0.3 * dot(N, uSunDir), 0.1, 1.0);
    vec3 col = gfFoliage(wp, N, V, spray, cover, facing, selfVis, vK.z, vCs);
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(col), 1.0);
}
`,vt=`
attribute vec2 aShaft; // along 0..1, across -1..1
attribute vec4 sA;
attribute vec4 sB;
${nt}
${x}
${pt}
uniform vec3 uSunDir;
uniform float uNight;
varying vec3 vWorldPos;
varying vec4 vShaft; // along, across, strength, seed
void main() {
    vec3 L = uSunDir;
    float sunUp = smoothstep(0.12, 0.3, L.y) * (1.0 - uNight);
    float dCam = length(sA.xz - uViewerPos.xz);
    float fade = smoothstep(6.0, 22.0, dCam) * (1.0 - smoothstep(120.0, 170.0, dCam));
    float lit = gfLeafShadow(sA.xyz + vec3(0.0, 0.3, 0.0), 0.45);
    float k = sunUp * fade * smoothstep(0.5, 0.9, lit) * sB.z;
    if (k <= 0.002) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = sA.xyz;
        vShaft = vec4(0.0);
        return;
    }
    float len = min(sB.y / max(L.y, 0.2), 70.0);
    vec3 p = sA.xyz + L * (aShaft.x * len);
    vec3 side = cross(L, normalize(p - cameraPosition));
    side = dot(side, side) > 1e-6 ? normalize(side) : vec3(1.0, 0.0, 0.0);
    float w = sA.w * (0.55 + 0.75 * aShaft.x);
    vec3 wp = p + side * (aShaft.y * w);
    vWorldPos = wp;
    vShaft = vec4(aShaft.x, aShaft.y, k, sB.x);
    gl_Position = farProject(wp);
}
`,yt=`
${M}
${D}
varying vec3 vWorldPos;
varying vec4 vShaft;
void main() {
    float s = vShaft.x;
    float across = vShaft.y;
    // soft across, fading in above the floor and out into the canopy, streaky along its length
    float prof = exp(-across * across * 2.6) * (1.0 - across * across) * smoothstep(0.0, 0.18, s) * (1.0 - smoothstep(0.55, 1.0, s));
    float streak = 0.55 + 0.45 * vnoise(vec2(across * 2.5 + vShaft.w * 31.0, s * 3.0 + vShaft.w * 7.0));
    // scattering grows with the air density (the mist of the south half), but the mist also dims the sun and the shaft
    float scat = clamp(0.035 + uFogParams.x * 60.0, 0.0, 0.1);
    float through = 1.0 - fogAmount(cameraPosition, vWorldPos);
    vec3 c = uSunColor * vec3(1.0, 0.9, 0.7) * (prof * streak * vShaft.z * scat * through);
    gl_FragColor = vec4(finalColor(c), 1.0);
}
`,bt=`
attribute float aPadAo;
attribute vec4 pA;
attribute vec4 pB;
attribute vec4 pC;
uniform vec2 uPadLod;
${nt}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vLocal;   // pad space position x radius (metres, rotated with the pad: sticks to it)
varying vec4 vPad;     // crevice ao, height in the pad -1..1, seed, kind
varying vec3 vCentre;
#ifndef SHADOW_PASS
varying float vCs;
#endif
void main() {
    float d = length(pA.xyz - uViewerPos);
    if (d < uPadLod.x || d >= uPadLod.y) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = pA.xyz;
        vNormal = vec3(0.0, 1.0, 0.0);
        vLocal = vec3(0.0);
        vPad = vec4(0.0);
        vCentre = pA.xyz;
#ifndef SHADOW_PASS
        vCs = 0.0;
#endif
        return;
    }
    float s = pB.z * 37.0;
    vec3 p = position;
    // a little irregular per pad (one side reaches farther, a slight tilt); no atan (Intel D3D11 atan(0, 0) hangs)
    vec2 dir = p.xz / max(length(p.xz), 1e-3);
    p.xz *= 1.0 + 0.1 * (dir.x * sin(s) + dir.y * cos(s * 1.7)) * (2.0 * dir.x * dir.y + 0.5);
    p.y += (p.x * sin(s * 1.3) + p.z * cos(s * 0.7)) * 0.04;
    float ca = cos(pB.y);
    float sa = sin(pB.y);
    mat2 rot = mat2(ca, -sa, sa, ca);
    p.xz = rot * p.xz;
    vec3 n = normal;
    n.xz = rot * n.xz;
#ifdef SHADOW_PASS
    p *= 0.9;
#endif
    vec3 sc = vec3(pA.w, pA.w * pB.x, pA.w);
    vec3 wp = pA.xyz + p * sc;
    // the whole pad nods with the weather (slowly: the limbs are huge)
    float wl = wthWind(pC.xy);
    wp.xz += uWind.xy * (wl * (0.25 + 0.35 * sin(uWthGust.w * 0.4 + pB.z * 23.0)) * 0.6);
    vNormal = normalize(n / sc);
    vWorldPos = wp;
    vLocal = vec3(p.x, p.y * pB.x, p.z) * pA.w;
    vPad = vec4(aPadAo, position.y / 0.4, pB.z, pB.w);
    vCentre = pA.xyz;
#ifndef SHADOW_PASS
    vCs = wthCsDark(wp);
#endif
    gl_Position = farProject(wp);
}
`,xt=`
${M}
${D}
${x}
${it}
#ifndef SHADOW_PASS
${pt}
${mt}
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vLocal;
varying vec4 vPad;
varying vec3 vCentre;
#ifndef SHADOW_PASS
varying float vCs;
#endif
void main() {
    vec3 wp = vWorldPos;
#ifdef SHADOW_PASS
    // holes in the cast shadow: sun flecks on the plaza and the trunks under the crowns
    // over half of each pad open in the shadow pass (2-4 m flecks): under two or three layers of pads the plaza still gets
    // sun flecks (with 25 % holes the overlap of three crowns made it one solid shadow)
    if (gfN3(vLocal * 0.3 + vPad.z * 9.0) * 0.7 + gfN3(vLocal * 0.09 + vPad.z * 3.0) * 0.3 < 0.53) discard;
    gl_FragColor = vec4(1.0);
#else
    vec3 Vd = cameraPosition - wp;
    float dist = length(Vd);
    vec3 V = Vd / dist;
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    float facing = abs(dot(N, V));
    // leaf clusters, painted: crisp rounded clusters (a sharpened noise) with dark gaps between them, the sun side of each
    // cluster lit (difference of the noise toward the sun), cluster-shaped tufts on the silhouette. Scale in pad space,
    // the finer octave fades out with distance (no shimmer far away)
    float detail = 1.0 - smoothstep(80.0, 520.0, dist);
    float fine = 1.0 - smoothstep(25.0, 140.0, dist);
    vec3 q = vLocal + vPad.z * 17.0;
    float n1 = gfN3(q * 0.22);
    float n2 = gfN3(q * 0.85);
    float n3 = gfN3(q * 2.6);
    float cl = mix(n1, n1 * 0.4 + n2 * 0.6, detail);
    cl = mix(cl, cl * 0.75 + n3 * 0.25, fine);
    // the sun side of each cluster: noise a little toward the sun is lower -> this point bulges toward the light
    vec3 Lp = vec3(uSunDir.x, uSunDir.y, uSunDir.z);
    float clS = mix(gfN3((q - Lp * 0.9) * 0.22), gfN3((q - Lp * 0.35) * 0.85) * 0.6 + gfN3((q - Lp * 0.9) * 0.22) * 0.4, detail);
    float lit = clamp((cl - clS) * 6.0 + 0.5, 0.0, 1.0);
    float blob = smoothstep(0.4, 0.5, cl);
    float edge = 1.0 - facing;
    // silhouette: whole clusters drop out toward the rim (rounded tufts, not fuzz); solid far away
    float cover = cl + 0.12 + vPad.x * 0.12 - edge * mix(0.85, 0.4, 1.0 - detail) + (1.0 - detail) * 0.22;
    float a = smoothstep(0.4, 0.46, cover);
    if (a < 0.02) discard;
    // shading normal: the puff normal bent toward each cluster's bulge
    N = normalize(N + (Lp * (lit - 0.5) * 0.9 + (vec3(n2, n3, n1) - 0.5) * 0.5) * detail);
    // own shade: deep in the crevices between puffs, the underside, the side away from the sun
    vec2 side = wp.xz - vCentre.xz;
    float sideL = dot(side / max(length(side), 1e-3), normalize(uSunDir.xz + vec2(1e-4)));
    float selfVis = clamp(0.2 + 0.45 * vPad.x + 0.2 * sideL + 0.35 * dot(N, uSunDir), 0.05, 1.0);
    float vis = mix(selfVis, gfLeafShadow(wp + uSunDir * 2.5 + N * 0.8, selfVis), 0.75) * mix(1.0, selfVis, 0.25);
    // spray 0.15..0.68: only the lit cluster tops get some of the young yellow-green (the pads were washing out to pale yellow)
    vec3 col = gfFoliage(wp, N, V, blob * 0.38 + lit * blob * 0.15 + 0.15, cover, facing, vis * 0.85, fract(vPad.z * 3.7), vCs);
    // gaps between clusters and the crevices between puffs: deep and cool; flat underside darker
    col *= mix(0.45, 1.0, blob) * mix(0.55, 1.0, vPad.x) * mix(0.72, 1.0, smoothstep(-0.6, 0.2, vPad.y));
    // lit cluster tops: a warm highlight (brush-stroke look), only where the sun reaches
    col += uSunColor * vec3(0.03, 0.034, 0.008) * lit * blob * smoothstep(0.1, 0.7, dot(N, uSunDir)) * vis * detail;
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(col), a);
#endif
}
`,St=`
attribute vec2 aStrand; // down 0..1, across -1..1
attribute vec4 sA;
attribute vec4 sB;
${nt}
varying vec3 vWorldPos;
varying vec3 vStrand; // across, down, seed
varying float vFadeS;
#ifndef SHADOW_PASS
varying float vCs;
#endif
void main() {
    float d = length(sA.xyz - uViewerPos);
    float far = sB.z > 0.5 ? 2600.0 : 1300.0;
    if (d > far) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = sA.xyz;
        vStrand = vec3(0.0);
        vFadeS = 0.0;
#ifndef SHADOW_PASS
        vCs = 0.0;
#endif
        return;
    }
    float t = aStrand.x;
    float wl = wthWind(sA.xz);
    float sw = sin(uWthGust.w * (1.1 + sB.y) + sB.y * 40.0 + t * 1.5);
    vec3 p = sA.xyz - vec3(0.0, sA.w * t, 0.0);
    p.xz += uWind.xy * (t * t * sA.w * 0.06 * wl * (0.6 + 0.5 * sw));
    vec3 v = p - cameraPosition;
    vec3 side = normalize(vec3(-v.z, 0.0, v.x) + vec3(1e-4, 0.0, 0.0));
    // a little wider far away (stays visible as a soft curtain instead of sub-pixel lines)
    float w = sB.x * (1.0 - 0.55 * t) * (1.0 + smoothstep(150.0, 900.0, d) * 1.5);
    vec3 wp = p + side * (aStrand.y * w);
    vWorldPos = wp;
    vStrand = vec3(aStrand.y, t, sB.y);
    vFadeS = 1.0 - smoothstep(far * 0.6, far, d);
#ifndef SHADOW_PASS
    vCs = wthCsDark(wp);
#endif
    gl_Position = farProject(wp);
}
`,Ct=`
${M}
${D}
varying vec3 vWorldPos;
varying vec3 vStrand;
varying float vFadeS;
#ifndef SHADOW_PASS
varying float vCs;
#endif
void main() {
#ifdef SHADOW_PASS
    gl_FragColor = vec4(1.0);
#else
    // five threads in the card, each its own length and wiggle; beard-like tufts along them
    float u = vStrand.x;
    float v = vStrand.y;
    float a = 0.0;
    for (int k = 0; k < 5; k++) {
        float fk = float(k);
        float h1 = fract(sin(vStrand.z * 91.7 + fk * 12.9) * 43758.5);
        float h2 = fract(sin(vStrand.z * 37.3 + fk * 78.2) * 24634.6);
        float o = (h1 * 2.0 - 1.0) * 0.7 + 0.12 * sin(v * (6.0 + 5.0 * h2) + fk * 2.0);
        float len = mix(0.35, 1.0, h2);
        float wdt = mix(0.05, 0.16, h1) * (1.0 + 0.6 * vnoise(vec2(v * 14.0, fk * 3.0)));
        a = max(a, (1.0 - smoothstep(wdt * 0.4, wdt, abs(u - o))) * (1.0 - smoothstep(len - 0.08, len, v)));
    }
    a *= vFadeS;
    if (a < 0.3) discard;
    vec3 L = uSunDir;
    vec3 Vd = normalize(cameraPosition - vWorldPos);
    vec3 alb = mix(vec3(0.07, 0.085, 0.05), vec3(0.13, 0.14, 0.08), vnoise(vec2(u * 3.0, v * 9.0) + vStrand.z * 20.0));
    float sun = (0.35 + 0.4 * max(dot(-Vd, L), 0.0)) * (1.0 - vCs);
    vec3 col = alb * (ambientLight(vec3(0.0, -0.2, 0.0)) * 0.9 + uSunColor * sun * 0.5);
    // backlit: the hanging moss glows
    col += alb * vec3(1.4, 1.6, 0.6) * uSunColor * pow(max(dot(-Vd, L), 0.0), 6.0) * 0.8 * (1.0 - vCs);
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColor(col), a);
#endif
}
`,wt=Math.PI*2,Tt=new c(new F,1e6),Et=700,Dt=2200;function Ot(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var kt=(e,t,n)=>e+(t-e)*n;function At(e,t){let n=Ot(t),r=e,i=[[0,0,0,.84,r*.62,.84],[0,-r*.1,0,.9,r*.3,.9]],a=r>.5,o=a?17:13;for(let e=0;e<o;e++){let t=e*2.39996+n()*.6,s=Math.sqrt((e+.5)/o)*.74,c=kt(.19,.29,n())*(1-.25*s)*(a?1.12:1),l=r*.62*Math.sqrt(Math.max(0,1-(s/.84)**2));i.push([Math.cos(t)*s,l-c*.42,Math.sin(t)*s,c,c*.85,c])}let s=a?12:15;for(let e=0;e<s;e++){let t=(e+n()*.6)/s*wt,a=kt(.76,.9,n()),o=kt(.15,.24,n()),c=kt(-.05,.22,n())*r-(n()<.3?.14*r:0);i.push([Math.cos(t)*a,c,Math.sin(t)*a,o,o*.8,o])}for(let e=0;e<6;e++){let e=n()*wt,t=kt(.25,.7,n()),a=kt(.12,.18,n());i.push([Math.cos(e)*t,-r*.3,Math.sin(e)*t,a,a*.55,a])}return i}function jt(e,t){let n=e[0]/t[3],r=e[1]/t[4],i=e[2]/t[5],a=t[0]/t[3],o=t[1]/t[4],s=t[2]/t[5],c=n*n+r*r+i*i,l=n*a+r*o+i*s,u=a*a+o*o+s*s-1,d=l*l-c*u;return d<0?-1:(l+Math.sqrt(d))/c}function Mt(e,t,n){let r=At(e,n),i=new k(1,t);i.deleteAttribute(`normal`),i.deleteAttribute(`uv`);let a=ae(i);i.dispose();let o=a.attributes.position,s=new Float32Array(o.count),c=1/0,l=-1/0,d=[0,0,0];for(let e=0;e<o.count;e++){d[0]=o.getX(e),d[1]=o.getY(e),d[2]=o.getZ(e);let t=0,n=0;r.forEach((e,r)=>{let i=jt(d,e);i>t&&(t=i),r<2&&i>n&&(n=i)}),o.setXYZ(e,d[0]*t,d[1]*t,d[2]*t),s[e]=Math.min(1,Math.max(0,(t-n)/.1)),c=Math.min(c,d[1]*t),l=Math.max(l,d[1]*t)}let f=(c+l)/2;for(let e=0;e<o.count;e++)o.setY(e,o.getY(e)-f);return a.setAttribute(`aPadAo`,new u(s,1)),a.computeVertexNormals(),a.userData.halfY=(l-c)/2,a}function Nt(e){let t=[],n=[],r=[];for(let r=0;r<=e;r++)t.push(r/e,-1,r/e,1),n.push(-1,-r/e,0,1,-r/e,0);for(let t=0;t<e;t++)r.push(t*2,t*2+2,t*2+1,t*2+1,t*2+2,t*2+3);let i=new f;return i.setIndex(r),i.setAttribute(`position`,new m(n,3)),i.setAttribute(`aStrand`,new m(t,2)),i}function Pt({group:e,shadow:t,map:n,shared:r}){let i=performance.now(),{pads:a,strands:o}=ze(n.FLOOR1??n.FLOOR3,n.heightAt),s=[{aspect:.36,kinds:[`pad`,`ceiling`],seed:501},{aspect:.58,kinds:[`dome`,`top`],seed:502}],c=[],l=[],u=[],d=[],f=0,p=(e,t,n={},i={})=>{let a=new C({uniforms:{...P,...r,uPadLod:{value:new _(t[0],t[1])}},vertexShader:bt,fragmentShader:xt,defines:n,...i});return a.name=`巨樹樹冠·${e}`,u.push(a),a},m={hi:p(`近`,[0,Et],{},{side:2,alphaToCoverage:!0}),lo:p(`中`,[Et,Dt],{},{side:2,alphaToCoverage:!0}),far:p(`遠`,[Dt,1e9],{},{side:2,alphaToCoverage:!0}),sh:p(`陰影`,[0,1600],{SHADOW_PASS:1},{side:2})};for(let n of s){let r=a.filter(e=>n.kinds.includes(e.kind));if(!r.length)continue;let i={hi:Mt(n.aspect,14,n.seed),lo:Mt(n.aspect,7,n.seed),far:Mt(n.aspect,3,n.seed)};d.push(...Object.values(i));let o=r.length,s=new Float32Array(o*4),u=new Float32Array(o*4),p=new Float32Array(o*4);r.forEach((e,t)=>{s.set([e.x,e.y,e.z,e.r],t*4),u.set([e.ry/e.r/i.hi.userData.halfY,e.seed*wt,e.seed,+(e.tree===`spirit`)],t*4),p.set([e.tx,e.tz,0,0],t*4)});let h={pA:new I(s,4),pB:new I(u,4),pC:new I(p,4)},g=(n,r,i,a=!1)=>{let s=new y;s.index=n.index;for(let[e,t]of Object.entries(n.attributes))s.setAttribute(e,t);for(let[e,t]of Object.entries(h))s.setAttribute(e,t);s.instanceCount=o,s.boundingSphere=Tt,l.push(s);let u=new b(s,r);return u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.renderOrder=i,a&&(u.layers.set(1),t?.addCaster?.(u)),e.add(u),c.push(u),f+=n.index.count/3*o,u};g(i.hi,m.hi,22),g(i.lo,m.lo,22),g(i.far,m.far,22),t?.enabled&&g(i.far,m.sh,0,!0)}let h=Nt(8);d.push(h);let g=o.length,v=new Float32Array(g*4),x=new Float32Array(g*4);o.forEach((e,t)=>{v.set([e.x,e.y,e.z,e.len],t*4),x.set([e.w,e.seed,+(e.tree===`spirit`),0],t*4)});let S=new y;S.index=h.index;for(let[e,t]of Object.entries(h.attributes))S.setAttribute(e,t);S.setAttribute(`sA`,new I(v,4)),S.setAttribute(`sB`,new I(x,4)),S.instanceCount=g,S.boundingSphere=Tt,l.push(S);let w=new C({uniforms:{...P,...r},vertexShader:St,fragmentShader:Ct,side:2,alphaToCoverage:!0});w.name=`巨樹樹冠·苔條`,u.push(w);let T=new b(S,w);T.frustumCulled=!1,T.matrixAutoUpdate=!1,T.renderOrder=23,e.add(T),c.push(T);let E=performance.now()-i;return{pads:a,strands:o,meshes:c,materials:{...m,strand:w},stats:()=>({pads:a.length,strands:g,ms:Math.round(E),trisAll:f}),dispose(){for(let n of c)n.layers.mask===2&&t?.removeCaster?.(n),e.remove(n);for(let e of l)e.dispose();for(let e of d)e.dispose();for(let e of u)e.dispose()}}}var Ft=Math.PI*2,It=new c(new F,1e6);function Lt(e,t,n){let r=[],i=[],a=[],o=[...t.map(e=>[e,0,0]),...n.map(e=>[0,e,1])];for(let[t,n,a]of o)for(let o=0;o<=e;o++){let s=o/e*Ft;r.push(s,t,n,a),i.push(Math.cos(s),a?3.4+n*20:t,Math.sin(s))}for(let t=0;t<o.length-1;t++)for(let n=0;n<e;n++){let r=t*(e+1)+n,i=r+e+1;a.push(r,i,r+1,r+1,i,i+1)}let s=new f;return s.setIndex(a),s.setAttribute(`position`,new m(i,3)),s.setAttribute(`aTrunk`,new m(r,4)),s}function Rt(e,t,n){let r=[],i=[],a=[];for(let n=0;n<=e;n++){let a=n/e;for(let e=0;e<=t;e++){let n=e/t*Ft;r.push(a,n),i.push(a,Math.cos(n),Math.sin(n))}}for(let n=0;n<e;n++)for(let e=0;e<t;e++){let r=n*(t+1)+e,i=r+t+1;a.push(r,i,r+1,r+1,i,i+1)}let o=new f;return o.setIndex(a),o.setAttribute(`position`,new m(i,3)),o.setAttribute(n,new m(r,2)),o}function zt(e){let t=[],n=[],r=[];for(let r=0;r<=e;r++)t.push(r/e,-1,r/e,1),n.push(-1,r/e,0,1,r/e,0);for(let t=0;t<e;t++)r.push(t*2,t*2+1,t*2+2,t*2+1,t*2+3,t*2+2);let i=new f;return i.setIndex(r),i.setAttribute(`position`,new m(n,3)),i.setAttribute(`aShaft`,new m(t,2)),i}function Bt(e){let t=new k(1,e);t.deleteAttribute(`normal`),t.deleteAttribute(`uv`);let n=ae(t);return t.dispose(),n}function Vt(e,t){let n=[],r=[],i=[];for(let i=0;i<e.length;i++)for(let a=0;a<=t;a++){let o=a/t*Ft+i*.4;n.push(e[i],o),r.push(Math.cos(o),e[i],Math.sin(o))}for(let n=0;n<e.length-1;n++)for(let e=0;e<t;e++){let r=n*(t+1)+e,a=r+t+1;i.push(r,a,r+1,r+1,a,a+1)}let a=new f;return a.setIndex(i),a.setAttribute(`position`,new m(r,3)),a.setAttribute(`aCrown`,new m(n,2)),a}function Ht(e,t,n){let r={names:e,templates:t,cap:0,attrs:{},arrays:{},geos:[],meshes:[],count:0};return r.alloc=n=>{r.cap=n;for(let t of e){let e=new I(new Float32Array(n*4),4);e.setUsage(d),r.attrs[t]=e,r.arrays[t]=e.array}let i=r.geos;r.geos=t.map(t=>{let n=new y;n.index=t.index;for(let[e,r]of Object.entries(t.attributes))n.setAttribute(e,r);for(let t of e)n.setAttribute(t,r.attrs[t]);return n.instanceCount=0,n.boundingSphere=It,n}),r.meshes.forEach((e,t)=>e.geometry=r.geos[e.userData.tpl??t]);for(let e of i)e.dispose()},r.ensure=e=>{e>r.cap&&r.alloc(Math.ceil(e*1.4))},r.commit=t=>{r.count=t;for(let e of r.geos)e.instanceCount=t;for(let n of e){let e=r.attrs[n];e.clearUpdateRanges(),e.addUpdateRange(0,Math.max(4,t*4)),e.needsUpdate=!0}},r.alloc(n),r}function Ut(e){return new Promise(t=>{let n=new A().load(e,()=>t(n),void 0,()=>t(n));n.wrapS=n.wrapT=v,n.colorSpace=O,n.anisotropy=8})}function Wt(e,t,n){let r=Math.imul(e,668265261)^Math.imul(t,374761393)^Math.imul(n+1013904242,2654435761);return r=Math.imul(r^r>>>15,2246822507),r=Math.imul(r^r>>>13,3266489909),((r^r>>>16)>>>0)/4294967296}var Gt=(e,t,n)=>e+(t-e)*n;function Kt({scene:e,shadow:t,map:n,url:r=new URLSearchParams,plan:i=null}={}){let a=performance.now(),o=i??Ve(n),s=i?i.stats().ms:performance.now()-a,c=o.data,u=Number(r.get(`gfnear`)||340),d=u-25,f=u+10+6,p=r.get(`shafts`)!==`0`,m={value:new te(d,u,u,170)},_={value:new te(900,170,240,0)},v=Ut(`textures/f3-bark.jpg`),x=Ut(`textures/f3-moss.jpg`),w={uGfBark:{value:null},uGfMoss:{value:null}},T=!1;Promise.all([v,x]).then(([e,t])=>{w.uGfBark.value=e,w.uGfMoss.value=t,T=!0});let E=new l(new Uint8Array([120,80,60,255]),1,1);E.needsUpdate=!0,w.uGfBark.value=E,w.uGfMoss.value=E;let D={uGfFade:m,uGfLod:_,uGfNoise:{value:Ae()},uGfCanopy:{value:1},...w},O=(e,t,n,r={},i={})=>{let a=new C({uniforms:{...P,...D},vertexShader:t,fragmentShader:n,defines:r,...i});return a.name=`巨木林·${e}`,a},k={trunk:O(`樹幹`,ct,dt),trunkFar:O(`遠景樹幹`,ct,dt,{GF_FAR:1}),root:O(`地表根`,lt,dt),limb:O(`大枝`,ut,dt),clump:O(`葉團`,ft,ht,{},{alphaToCoverage:!0}),crown:O(`遠景樹冠`,gt,_t),crownBand:O(`遠景樹冠·交接`,gt,_t,{GF_BAND:1}),crownCoarse:O(`遠景樹冠·粗`,gt,_t,{GF_COARSE:1}),shaft:O(`光束`,vt,yt,{},{transparent:!0,depthWrite:!1,blending:2,side:2}),trunkSh:O(`樹幹·陰影`,ct,dt,{SHADOW_PASS:1},{side:2}),clumpSh:O(`葉團·陰影`,ft,ht,{SHADOW_PASS:1},{side:2})},A=new S;A.name=`巨木林`,e.add(A);let j=r.get(`pads`)===`0`?null:Pt({group:A,shadow:t,map:n,shared:D}),M=t?.enabled?{near:t.depthRange,far:t.far?.depthRange,farR:t.far?.radius}:null,N=(e,n,r=null)=>{if(t?.enabled&&(t.depthRange=e,t.camera.far=e,t.camera.updateProjectionMatrix(),P.uShadowParams.value.w=.03*(t.size/t.used)/e,t.far&&n)){let e=t.far;if(e.depthRange=n,e.camera.far=n,r){let t=r/e.radius;e.radius=r,e.camera.left=e.camera.bottom=-r,e.camera.right=e.camera.top=r,P.uShadowParams2.value.z*=t}e.camera.updateProjectionMatrix(),P.uShadowParams2.value.w=.25*(e.size/e.used)*(e.radius/(M?.farR||e.radius))/n,e.ready=!1}};N(1100,1300,Math.max(t?.far?.radius??0,200));let L={trunkHi:Lt(40,[-.6,-.3,0,.1,.22,.38,.58,.84,1.18,1.62,2.2,2.85],[0,.03,.07,.12,.18,.26,.35,.45,.55,.65,.75,.84,.92,.97,1]),trunkMid:Lt(20,[-.6,-.3,0,.18,.45,.85,1.5,2.4],[0,.12,.3,.5,.7,.88,1]),trunkSh:Lt(10,[-.6,0,.4,1.2,2.4],[0,.3,.6,.85,1]),trunkFar:Lt(6,[-.8,.4,1.6],[0,.5,1]),root:Rt(14,8,`aRoot`),limb:Rt(3,6,`aLimb`),clumpHi:Bt(2),clumpLo:Bt(1),clumpSh:Bt(0),shaft:zt(10),crownMid:Vt([-1,-.86,-.68,-.48,-.28,-.08,.12,.32,.52,.7,.86,1],16),crownLow:Vt([-1,-.35,.35,1],5)},re=[`iA`,`iB`,`iC`,`iD`],R={trunkHi:Ht(re,[L.trunkHi,L.trunkSh],256),trunkMid:Ht(re,[L.trunkMid,L.trunkSh],1200),root:Ht([`jA`,`jB`,`jC`,`jD`],[L.root],1500),limb:Ht([`lA`,`lB`,`lC`],[L.limb],12e3),clumpHi:Ht([`cA`,`cB`,`cC`],[L.clumpHi,L.clumpSh],3e3),clumpLo:Ht([`cA`,`cB`,`cC`],[L.clumpLo,L.clumpSh],16e3),shaft:Ht([`sA`,`sB`],[L.shaft],128)},ie=[],z=(e,n,r,i,a=!1)=>{let o=new b(e.geos[n],r);return o.userData.tpl=n,o.frustumCulled=!1,o.matrixAutoUpdate=!1,o.renderOrder=i,e.meshes.push(o),a&&(o.layers.set(1),t?.addCaster?.(o)),A.add(o),ie.push(o),o};z(R.trunkHi,0,k.trunk,1),z(R.trunkMid,0,k.trunk,2),z(R.root,0,k.root,3),z(R.limb,0,k.limb,4),z(R.clumpHi,0,k.clump,20),z(R.clumpLo,0,k.clump,21),p&&z(R.shaft,0,k.shaft,60),t?.enabled&&(z(R.trunkHi,1,k.trunkSh,0,!0),z(R.trunkMid,1,k.trunkSh,0,!0),z(R.clumpHi,1,k.clumpSh,0,!0),z(R.clumpLo,1,k.clumpSh,0,!0));let ae=performance.now(),oe=new Map,se=new Map,ce=(e,t,n,r)=>{let i=Math.floor(n/t),a=Math.floor(r/t),o=i*4096+a,s=e.get(o);return s||e.set(o,s={kx:i,kz:a,size:t,crowns:[],trunks:[],y0:1/0,y1:-1/0}),s},ue=0,de=0,fe=[],pe=(e,t,n,r,i)=>{for(let a of[ce(oe,400,e,t),ce(se,1200,e,t)])a.crowns.push(...n),a.y0=Math.min(a.y0,r),a.y1=Math.max(a.y1,i);ue++};for(let e=0;e<o.count;e++){let t=e*16,n=c[t+q.KIND],r=c[t],i=c[t+1],a=c[t+2],s=c[t+q.H],l=c[t+q.SEED];if(n===J.MEGA){let t=o.megaList.find(t=>t.i===e)?.mt;for(let e of Le(t))fe.push(e.x,i+e.y,e.z,e.ry*1.25,e.r*1.05,(l*7.13+e.x*.01)%1,2,l,r,a,1,0)}else{if(n!==J.SNAG){let e=c[t+q.CB]*s,o=n===J.BROKEN?s*.78:s,u=(e+o)*.5,d=(o-e)*.5*(n===J.UNDER?1:1.05),f=c[t+q.CR]*(n===J.UNDER?1.1:1.18);pe(r,a,[r+c[t+q.LX]*u,i+u,a+c[t+q.LZ]*u,d,f,c[t+q.SEED],+(n===J.UNDER),l,r,a,c[t+q.AGE],0],i,i+s+5)}if(n<=J.SNAG){let t=ce(oe,400,r,a);t.trunks.push(...he(e,null)),t.y0=Math.min(t.y0,i-3),t.y1=Math.max(t.y1,i+s),de++}}}let B=[],V=[],H=(e,t,n)=>{let r=new y;r.index=e.index;for(let[t,n]of Object.entries(e.attributes))r.setAttribute(t,n);for(let[e,n]of t)r.setAttribute(e,n);return r.instanceCount=n,r.boundingSphere=It,r},U=(e,t,n)=>{let r=e.length/t,i=new Float32Array(e);return n.map((e,n)=>{let a=new Float32Array(r*4);for(let e=0;e<r;e++)for(let r=0;r<4;r++)a[e*4+r]=i[e*t+n*4+r];return[e,new I(a,4)]})},me=(e,t,n)=>{let r=new b(e,t);return r.frustumCulled=!1,r.matrixAutoUpdate=!1,r.renderOrder=n,r.visible=!1,A.add(r),B.push(r),r};for(let[e,t]of[[oe,!0],[se,!1]])for(let n of e.values()){let e=n.size,r={fine:t,box:new h(new F(n.kx*e-90,n.y0,n.kz*e-90),new F((n.kx+1)*e+90,n.y1,(n.kz+1)*e+90)),x0:n.kx*e,z0:n.kz*e,x1:(n.kx+1)*e,z1:(n.kz+1)*e,crown:null,trunk:null};if(n.crowns.length){let e=n.crowns.length/12;r.crown=me(H(t?L.crownMid:L.crownLow,U(n.crowns,12,[`kA`,`kB`,`kC`]),e),t?k.crown:k.crownCoarse,t?30:31)}if(n.trunks.length){let e=n.trunks.length/16;r.trunk=me(H(L.trunkFar,U(n.trunks,16,re),e),k.trunkFar,25)}V.push(r)}oe.clear(),se.clear(),fe.length&&(me(H(L.crownMid,U(fe,12,[`kA`,`kB`,`kC`]),fe.length/12),k.crownBand,29).visible=!0);let W=performance.now()-ae;function he(e,t){let n=e*16,r=c[n+q.KIND],i=c[n+q.H],a=r===J.BROKEN?i*.78:1e4,o=t??[0,0];return[c[n],c[n+1],c[n+2],c[n+q.R],i,c[n+q.ROT],c[n+q.LX],c[n+q.LZ],c[n+q.SEED],r,c[n+q.STILT],a,o[0],o[1],c[n+q.MOSS],c[n+q.CB]*i]}let ge=1/0,_e=1/0,ve=0,ye=0,be=[],xe=new Float32Array(4096);function Se(e,t,n,r){let i=he(n,r),a=e.arrays;for(let e=0;e<4;e++)a.iA[t*4+e]=i[e],a.iB[t*4+e]=i[4+e],a.iC[t*4+e]=i[8+e],a.iD[t*4+e]=i[12+e];if(c[n*16+q.KIND]===J.BROKEN){let e=o.clumps(n),r=0;for(let t=0;t<e.length;t+=12)r=Math.max(r,e[t+1]+e[t+4]-c[n*16+1]);a.iC[t*4+3]=r}}function Ce(e,t){let n=performance.now();be.length=0,o.near(e,t,f,e=>be.push(e));for(let{i:n}of o.megaList)!be.includes(n)&&Math.hypot(c[n*16]-e,c[n*16+2]-t)<3*f&&be.push(n);let r=be.length,i=r>xe.length?new Float32Array(r):xe;for(let n=0;n<r;n++){let r=be[n]*16;i[n]=(c[r]-e)**2+(c[r+2]-t)**2}let a=Array.from({length:r},(e,t)=>t).sort((e,t)=>i[e]-i[t]),s=0,l=0,u=0,d=0,m=0,h=0;for(let e of a){let t=be[e],n=t*16,r=c[n+q.KIND],a=Math.sqrt(i[e]);r!==J.MEGA&&(a<90?s++:l++,r<=J.SNAG&&a<184&&(u+=o.roots(t).length/8));let f=o.clumps(t).length/12;a<110?m+=f:h+=f,r<=J.BROKEN&&(d+=f)}R.trunkHi.ensure(s),R.trunkMid.ensure(l),R.root.ensure(u),R.limb.ensure(d),R.clumpHi.ensure(m),R.clumpLo.ensure(h);let g=0,_=0,v=0,y=0,b=0,x=0,S=R.root.arrays,C=R.limb.arrays;for(let e of a){let t=be[e],n=t*16,r=c[n+q.KIND],a=Math.sqrt(i[e]),s=c[n],l=c[n+1],u=c[n+2],d=c[n+q.CB]*c[n+q.H];if(r!==J.MEGA){let e=r===J.UNDER?null:o.slope(t);if(a<90?Se(R.trunkHi,g++,t,e):Se(R.trunkMid,_++,t,e),r<=J.SNAG&&a<184){let i=o.roots(t),a=e??[0,0];for(let e=0;e<i.length;e+=8)S.jA.set([s,l,u,i[e]],v*4),S.jB.set([i[e+1],i[e+2],i[e+3],i[e+4]],v*4),S.jC.set([i[e+5],a[0],a[1],i[e+6]],v*4),S.jD.set([c[n+q.MOSS],r,d,0],v*4),v++}}let f=o.clumps(t),p=(a<110?R.clumpHi:R.clumpLo).arrays,m=c[n+q.SEED],h=l+(d+c[n+q.H])*.5;for(let e=0;e<f.length;e+=12){let t=a<110?b++:x++;p.cA.set([f[e],f[e+1],f[e+2],f[e+3]],t*4),p.cB.set([f[e+4],f[e+5],f[e+10],m],t*4),p.cC.set([s,u,h,r],t*4),r<=J.BROKEN&&f[e+7]>-1e3&&(C.lA.set([f[e+6],f[e+7],f[e+8],f[e+9]],y*4),C.lB.set([f[e],f[e+1]-f[e+4]*.2,f[e+2],f[e+9]*.35],y*4),C.lC.set([s,u,f[e+10],d],y*4),y++)}}R.trunkHi.commit(g),R.trunkMid.commit(_),R.root.commit(v),R.limb.commit(y),R.clumpHi.commit(b),R.clumpLo.commit(x),p&&Ee(e,t),ye=r,ge=e,_e=t,o.trim(e,t),ve=performance.now()-n}let we=new Map,G={};function Te(e,t){let r=e*65536+t,i=we.get(r);if(i!==void 0)return i;if(i=null,Wt(e,t,1)<.3){let r=(e+.15+.7*Wt(e,t,2))*20,a=(t+.15+.7*Wt(e,t,3))*20;n.sample(r,a,G);let o=G.h,s=G.forest>.55&&G.water<-.5;for(let e=0;s&&e<4;e++)s=n.sample(r+Math.cos(e*1.57+.4)*35,a+Math.sin(e*1.57+.4)*35,G).forest>.5;G.h=o,s&&(i=[r,G.h,a,Gt(1.4,3.6,Wt(e,t,4)),Wt(e,t,5),Gt(32,50,Wt(e,t,6)),Gt(.5,1,Wt(e,t,7)),0])}return we.set(r,i),i}function Ee(e,t){let n=R.shaft,r=Math.floor(e/20),i=Math.floor(t/20),a=[];for(let n=i-9;n<=i+9;n++)for(let i=r-9;i<=r+9;i++){let r=Te(i,n);r&&Math.hypot(r[0]-e,r[2]-t)<180&&a.push(r)}n.ensure(a.length),a.forEach((e,t)=>{n.arrays.sA.set(e.slice(0,4),t*4),n.arrays.sB.set(e.slice(4,8),t*4)}),n.commit(a.length),we.size>2e4&&we.clear()}let De=new g,Oe=new ee,ke=new ne,je={fine:0,coarse:0,trunk:0,band:0};function Me(e,t){let n=null;t&&(De.copy(t,!1),De.far=3e4,De.updateProjectionMatrix(),t.updateMatrixWorld(),ke.multiplyMatrices(De.projectionMatrix,t.matrixWorldInverse),Oe.setFromProjectionMatrix(ke),n=Oe);let r={fine:0,coarse:0,trunk:0,band:0};for(let t of V){let i=Math.max(t.x0-e.x,0,e.x-t.x1),a=Math.max(t.z0-e.z,0,e.z-t.z1),o=Math.hypot(i,a)-90,s=Math.hypot(Math.max(Math.abs(e.x-t.x0),Math.abs(e.x-t.x1)),Math.max(Math.abs(e.z-t.z0),Math.abs(e.z-t.z1)))+90,c=(t.fine?o<900&&s>=d:s>=900)&&(!n||n.intersectsBox(t.box));t.crown&&(t.crown.visible=c,c&&r[t.fine?`fine`:`coarse`]++,t.fine&&(t.crown.material=o<u+10?k.crownBand:k.crown,c&&t.crown.material===k.crownBand&&r.band++)),t.trunk&&(t.trunk.visible=c&&s>=u,t.trunk.visible&&r.trunk++)}je=r}le(`giantForest`,()=>{let e=[],t=V.find(e=>e.fine&&e.crown)?.crown;t&&e.push(new b(t.geometry,k.crownBand),new b(t.geometry,k.crown));let n=V.find(e=>!e.fine&&e.crown)?.crown;n&&e.push(new b(n.geometry,k.crownCoarse));let r=V.find(e=>e.trunk)?.trunk;r&&e.push(new b(r.geometry,k.trunkFar));for(let t of e)t.frustumCulled=!1;return{objects:e}},{when:`now`});let K=performance.now()-a;return{plan:o,group:A,materials:k,uniforms:D,update(e,t){Math.hypot(e.x-ge,e.z-_e)>10&&Ce(e.x,e.z),Me(e,t)},crown:j,pending:()=>+!T,collidersNear:(e,t,n=6)=>o.collidersNear(e,t,n),stats(){let e=o.stats();return{trees:e.trees,giants:e.giant+e.broken+e.snag,under:e.under,stilt:e.stilt,perHa:e.perHa,planMs:Math.round(s),staticMs:Math.round(W),createMs:Math.round(K),tiles:[V.filter(e=>e.fine).length,V.filter(e=>!e.fine).length],farCrowns:ue,farTrunks:de,near:ye,trunks:[R.trunkHi.count,R.trunkMid.count],roots:R.root.count,limbs:R.limb.count,clumps:[R.clumpHi.count,R.clumpLo.count],far:je,placeMs:Math.round(ve*10)/10,crown:j?.stats()??null}},dispose(){M&&N(M.near,M.far,M.farR),j?.dispose(),e.remove(A);for(let e of[...ie,...B])e.layers.mask===2&&t?.removeCaster?.(e),e.geometry.dispose();for(let e of Object.values(L))e.dispose();for(let e of Object.values(k))e.dispose();E.dispose(),v.then(e=>e.dispose()),x.then(e=>e.dispose())}}}function Q(e,t,n,r=120){let i=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],a=Math.hypot(...i);return{label:e,pos:t,target:t.map((e,t)=>e+i[t]/a*Math.min(r,a))}}var qt=null;function Jt(){return qt||(qt=new Promise(e=>{try{let t=new Worker(new URL(new URL(`giantForestWorker-CQ2tG5FZ.js`,import.meta.url).href,``+import.meta.url),{type:`module`});t.onmessage=n=>{e(n.data),t.terminate()},t.onerror=n=>{console.warn(`巨木林排樹的 worker 失敗，改在主執行緒排：`,n.message),e(null),t.terminate()}}catch(t){console.warn(`巨木林排樹的 worker 開不起來，改在主執行緒排：`,t),e(null)}}),qt)}typeof window<`u`&&typeof Worker<`u`&&new URLSearchParams(location.search).get(`gf`)!==`0`&&Jt();async function Yt(n,r){if(r.url.get(`gf`)===`0`)return n;let a=performance.now(),o=typeof Worker<`u`?await Jt():null,s=performance.now()-a,c=Kt({scene:r.scene,shadow:r.shadow,map:t,url:r.url,plan:Ve(t,{},o)});c.planInfo={worker:!!o,waitMs:Math.round(s)},r.url.has(`canopy`)&&n.terrain?.material?.uniforms?.uTrnCanopy&&(n.terrain.material.uniforms.uTrnCanopy.value=Number(r.url.get(`canopy`)));let{plan:l}=c,u=l.data,d=e,f=(e,t,n,r,i)=>{let a=-1,o=-1/0;return l.near(e,t,n,e=>{if(!r(e))return;let t=i(e);t>o&&(o=t,a=e)}),a},p=(e,t)=>u[e*16+t],m=e=>p(e,q.KIND)===J.GIANT,h={},g=f(-900,350,800,e=>m(e)&&p(e,q.STILT)>2.4,e=>p(e,q.R));if(g>=0){let e=p(g,q.X),t=p(g,q.Z),n=.7,r=p(g,q.ROOT)+4,i=e+Math.cos(n)*r,a=t+Math.sin(n)*r;h.rootForest=Q(`高腳根之間（1.7 m）`,[i,d(i,a)+1.7,a],[e,d(e,t)+2.5,t],30)}let _=(e,t,n,r)=>{let i=!0;return l.near(e,t,n+14,a=>{if(a===r||p(a,q.KIND)===J.MEGA)return;let o=p(a,q.KIND)===J.UNDER?6:p(a,q.ROOT)+2;Math.hypot(p(a,q.X)-e,p(a,q.Z)-t)<Math.max(n,o)&&(i=!1)}),i},v=f(-700,1400,700,e=>m(e)&&p(e,q.STILT)===0,e=>p(e,q.R));if(v>=0){let e=p(v,q.X),t=p(v,q.Z),n=p(v,q.R)*2.7+3,r=0;for(let i=0;i<12;i++){let a=i/12*Math.PI*2;if(_(e+Math.cos(a)*n,t+Math.sin(a)*n,8,v)){r=a;break}}let i=e+Math.cos(r)*n,a=t+Math.sin(r)*n;h.lookUp=Q(`樹腳往上看（樹幹與林冠）`,[i,d(i,a)+1.7,a],[e,d(e,t)+70,t],60)}let y=f(-2500,900,1800,m,e=>p(e,q.AGE)*2+p(e,q.R)*.1-Math.hypot(p(e,q.X)+2500,p(e,q.Z)-900)*4e-4);if(y>=0){let e=p(y,q.X)+20,t=p(y,q.Z)+26;h.grove=Q(`老林的林床（1.7 m，大教堂般的疏林）`,[e,d(e,t)+1.7,t],[e-120,d(e-120,t-60)+18,t-60],80)}let b=f(-400,2400,1500,e=>p(e,q.KIND)<=J.BROKEN,e=>-p(e,q.AGE)*2-Math.hypot(p(e,q.X)+400,p(e,q.Z)-2400)*4e-4);if(b>=0){let e=p(b,q.X)+14,t=p(b,q.Z)-16;h.denseStand=Q(`密林（1.7 m）`,[e,d(e,t)+1.7,t],[e+100,d(e+100,t+70)+15,t+70],80)}h.canopyLow=Q(`林冠上 60 m（霧林北緣，往西南）`,[-1e3,d(-1e3,700)+150,700],[-2e3,40,1500],300),h.mistFloor=Q(`霧林的林床（1.7 m）`,[-2e3,d(-2e3,2600)+1.7,2600],[-2100,d(-2100,2720)+10,2720],60),h.megaUp=Q(`根間廣場仰望三棵巨樹的樹冠`,[10,1.7,4],[-5,190,-35],120),h.megaFork=Q(`站在最大巨樹 150 m 的分岔處（樹冠裡）`,[-14,152,-52],[70,168,40],120),h.plazaFloor=Q(`根間廣場的地面（樹冠的影子與光斑）`,[40,6,60],[-10,0,-10],60),h.megaAerial=Q(`空中斜看三棵巨樹的樹冠`,[260,330,320],[0,160,-20],300);let x=i.spiritTrees[0];return x&&(h.spiritUp=Q(`東靈樹樹腳仰望`,[x.x-120,(x.y??0)+1.7,x.z+90],[x.x,330,x.z],200),h.spiritAerial=Q(`空中看東靈樹與主城`,[600,380,500],[x.x,250,x.z],500)),{...n,views:{...n.views,...h},forest:c,update(e){let t=n.update(e);return c.update(e,window.lab?.camera),t},pending:()=>(n.pending?.()??0)+c.pending(),stats(){let e=c.stats();return`${n.stats()}；巨木林：巨木 ${e.giants}（高腳根 ${e.stilt}、每公頃 ${e.perHa}）、幼樹 ${e.under}；近景 ${e.near} 棵（樹幹 ${e.trunks.join(`/`)}、根 ${e.roots}、枝 ${e.limbs}、葉團 ${e.clumps.join(`/`)}，重排 ${e.placeMs} ms）；遠景 細塊 ${e.far.fine}/${e.tiles[0]}、粗塊 ${e.far.coarse}/${e.tiles[1]}、幹 ${e.far.trunk}；排樹 ${e.planMs} ms（${c.planInfo.worker?`背景，主執行緒等了 ${c.planInfo.waitMs} ms`:`主執行緒`}）／建 ${e.createMs} ms；樹冠團 ${e.crown?.pads??0}、苔條 ${e.crown?.strands??0}（${e.crown?.ms??0} ms）`},collidersAt:(e,t)=>[...n.collidersAt?.(e,t)??[],...c.collidersNear(e,t,6)],dispose(){c.dispose(),n.dispose()}}}var Xt=[520,580],Zt=[1300,1420],Qt=[`近`,`中`,`遠`],$t=.45,en=8;async function tn({scene:e,shadow:t,quality:n,map:r}){let i=r.FLOOR3.town,a=performance.now(),c=o({town:i,roads:r.FLOOR3.roads,heightAt:r.heightAt}),l=performance.now()-a,d=pe(),f=Math.min(n.aoRays??12,12),p=new URLSearchParams(globalThis.location?.search||``),m=[`0`,`1`,`2`].includes(p.get(`towntier`))?Number(p.get(`towntier`)):null,h=c.specs.filter(e=>R[e.type]),g=(e,t)=>t===0?e.params?.lod??0:1,_=(e,t,n=f)=>d.build({...e,params:{...e.params,lod:g(e,t)}},{aoRays:n}),v=await Promise.all(h.map(e=>_(e,0))),y=performance.now()-a,x=[];v.forEach((e,t)=>{let n=h[t],r=Math.cos(n.rot??0),i=Math.sin(n.rot??0);for(let t of e.info?.lights??[]){let e=t.p,a=(n.x??0)+r*e[0]+i*e[2],o=(n.y??0)+e[1],s=(n.z??0)-i*e[0]+r*e[2],c=E(1.8);if(t.wall){let e=r*t.wall[0]+i*t.wall[1],n=-i*t.wall[0]+r*t.wall[1];c=E(1.6,e,n)}x.push({x:a,y:o,z:s,w:c})}});let S=[],w=0,D=e=>(e.solid.indices.length+e.glass.indices.length)/3;function O(n,r,i,a=!1){let o=de(n,r,{decal:a});return o.userData.tris=D(n),w+=o.userData.tris,se(ue(o)),o.visible=!1,e.add(o),i&&o.traverse(e=>e.isMesh&&t.addCaster(e)),S.push(o),o}function k(e,t,n,r,i=!1){let a=new Map;for(let[n,r]of e){let e=t(n);a.has(e)||a.set(e,[]),a.get(e).push(r)}return[...a].map(([e,t])=>O(fe(t),`${n}·${e}`,r,i))}let A=h.map((e,t)=>[e,v[t]]),j=e=>e.tier===`small`,ee=e=>e.type===`mossground`,M=e=>e.tier===`hall`,N={always:[],near:[],mid:null,far:null};N.always.push(...k(A.filter(([e])=>ee(e)),e=>e.group,`巨樹之城·青苔地`,!1,!0));let I=[];for(let[e,t]of A.filter(([e])=>M(e))){let n=c.trees.find(t=>Math.abs(t.x-e.x)<.01&&Math.abs(t.z-e.z)<.01),r=O(t,`巨樹之城·樹裡·${e.group}`,!1);I.push({g:r,x:e.x,z:e.z,plan:n.plan})}N.near.push(...k(A.filter(([e])=>!j(e)&&!ee(e)&&!M(e)),e=>e.group,`巨樹之城`,!0)),N.near.push(...k(A.filter(([e])=>j(e)),e=>e.group,`巨樹之城·小物`,!0)),v.length=0,A.length=0;let te=Te(c.net),ne=ke(te,`巨樹之城·小徑`);e.add(ne);let L=Ee(te),z=De().uniforms,ae=[z.uSett.value.clone(),z.uFlag.value.clone()],le=e=>{let t=new T(e);return new F(t.r,t.g,t.b)};z.uSett.value.copy(le(`#6f6555`)),z.uFlag.value.copy(le(`#7a705f`)),Oe(x.filter(e=>e.y<3).map(e=>({x:e.x,y:e.y,z:e.z,w:e.w})),{x:0,y:0,z:0});let B=performance.now()-a,V=-1,H=0,U=0;function me(e){V=e;for(let e of N.always)e.visible=!0;for(let t of N.near)t.visible=e===0;for(let t of N.mid??[])t.visible=e===1;for(let t of N.far??[])t.visible=e===2}me(0);let W=0,he=0,ge=!1,ve=!1;function ye(){let e=performance.now(),t=async(t,n,r)=>{let i=await Promise.all(n.map(e=>_(e,1,6)));ve||(N[t]=k(n.map((e,t)=>[e,i[t]]),e=>e.group,r,!1),W--,he=performance.now()-e,V=-1)},n=e=>{W--,console.error(`巨樹之城：中遠級網格建置失敗`,e)};W=2,t(`mid`,h.filter(e=>!j(e)&&!ee(e)&&!M(e)),`巨樹之城 L1`).catch(n),t(`far`,h.filter(e=>e.tier===`tree`||e.tier===`deck`||e.tier===`bridge`||e.tier===`wall`),`巨樹之城 遠`).catch(n)}let xe=0,Se=P.uTownLampCount.value;function Ce(e){if(xe++%12)return;let t=[];for(let n of x){let r=(n.x-e.x)**2+(n.y-e.y)**2+(n.z-e.z)**2;r<8100&&t.push([r,n])}t.sort((e,t)=>e[0]-t[0]);let n=Math.min(24,t.length);for(let e=0;e<n;e++){let n=t[e][1];P.uTownLamps.value[e].set(n.x,n.y,n.z,n.w)}P.uTownLampCount.value=n}function we(e){ge||(ge=!0,ye()),oe(globalThis.lab?.renderer);let t=Math.hypot(e.x,e.y-60,e.z);U=t,H===0?t>Xt[1]&&(H=t>Zt[1]?2:1):H===1?t<Xt[0]?H=0:t>Zt[1]&&(H=2):t<Zt[0]&&(H=t<Xt[0]?0:1);let n=m??H;n===2&&!N.far&&(n=1),n===1&&!N.mid&&(n=0),n!==V&&me(n);for(let t of I){let n=e.x-t.x,r=e.z-t.z,i=Math.hypot(n,r),a=t.plan.hall,o=a.isHall?i<140:i<40&&e.y>a.base-20;t.g.visible=o,t.shaft&&(t.shaft.visible=o)}K.uDay.value=1-Math.min(1,Math.max(0,(P.uNight.value-.1)/.7)),K.uTime.value=performance.now()/1e3,Ce(e)}let G=c.plaza,Ae=c.trees.map(e=>Math.max(...e.plan.decks.map(e=>e.rOut))+1);function je(e,t){if(Math.abs(e)>i.flatR+20||Math.abs(t)>i.flatR+20)return null;let n=ie(e-G.x,t-G.z,{y:G.landmark.y});if(n!==null)return n;let r=re(c.amphi,e-G.x,t-G.z);if(r!==null)return r;for(let n of c.trees){if(!n.plan.hall?.isHall)continue;let r=e-n.x,i=t-n.z;if(r*r+i*i>900)continue;let a=_e(n.plan,r,i);if(a!==null)return a}return L.heightAt(e,t)}function Me(e,t,n){let r=-1/0;c.trees.forEach((i,a)=>{let o=e-i.x,s=t-i.z;if(o*o+s*s>Ae[a]*Ae[a])return;let c=be(i.plan,o,s,n,$t);c>r&&(r=c)});for(let i of c.walkways){let a=-1/0,o=!0;for(let r=0;r+1<i.pts.length;r++){let s=i.pts[r],c=i.pts[r+1],l=c[0]-s[0],u=c[2]-s[2],d=l*l+u*u,f=((e-s[0])*l+(t-s[2])*u)/(d||1),p=Math.max(0,Math.min(1,f));if(Math.hypot(e-s[0]-l*p,t-s[2]-u*p)>i.hw)continue;let m=s[1]+(c[1]-s[1])*p;if(m>n+$t)continue;let h=f<0||f>1;(o&&!h||h===o&&m>a)&&(a=m,o=h)}a>r&&(r=a)}for(let i of c.bridges){let a=e-i.a[0],o=t-i.a[2],s=a*i.u[0]+o*i.u[1];if(s<-.2||s>i.L+.2)continue;let c=-a*i.u[1]+o*i.u[0];if(Math.abs(c)>i.hw)continue;let l=Math.min(1,Math.max(0,s/i.L)),u=i.a[1]+i.rise*l-i.sag*4*l*(1-l)+.04;u<=n+$t&&u>r&&(r=u)}return r}let K={uDay:{value:1},uTime:{value:0},uSun:P.uSunColor},Ne=new C({uniforms:K,transparent:!0,depthWrite:!1,blending:2,side:2,vertexShader:`
      varying vec3 vN; varying vec3 vW; varying float vH;
      attribute float aH;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vH = aH;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,fragmentShader:`
      uniform float uDay; uniform float uTime; uniform vec3 uSun;
      varying vec3 vN; varying vec3 vW; varying float vH;
      void main() {
        vec3 V = normalize(cameraPosition - vW);
        float side = pow(abs(dot(normalize(vN), V)), 1.6);
        float dust = 0.8 + 0.2 * sin(vW.y * 0.7 + uTime * 0.6) * sin(vW.x * 1.3 - uTime * 0.4);
        float fade = smoothstep(0.0, 0.08, vH) * (0.55 + 0.45 * vH);
        vec3 c = mix(vec3(1.0, 0.93, 0.78), uSun, 0.3) * 0.16 * (0.3 + 0.7 * side) * dust * fade * (0.06 + 0.94 * uDay);
        gl_FragColor = vec4(c, 1.0);
      }`});Ne.name=`巨樹之城·天光柱`;for(let t of I){let n=t.plan.hall,r=n.isHall?.06:n.base+.05,i=n.yTop-.4,a=new s(n.rs*.82,n.isHall?4.6:n.rs*.9,i-r,20,8,!0),o=a.attributes.position,c=new Float32Array(o.count);for(let e=0;e<o.count;e++)c[e]=(o.getY(e)+(i-r)/2)/(i-r);a.setAttribute(`aH`,new u(c,1));let l=new b(a,Ne);l.position.set(t.x,(r+i)/2,t.z),l.updateMatrix(),l.matrixAutoUpdate=!1,l.renderOrder=5,l.frustumCulled=!0,l.name=`巨樹之城·天光柱`,l.visible=!1,e.add(l),t.shaft=l}let q=new Map,J=(e,t)=>e*100003+t;for(let e of c.colliders){let t=e.box?Math.hypot(e.hx,e.hz):e.r,n=Math.floor((e.x-t)/en),r=Math.floor((e.x+t)/en),i=Math.floor((e.z-t)/en),a=Math.floor((e.z+t)/en);for(let t=n;t<=r;t++)for(let n=i;n<=a;n++){let r=J(t,n);q.has(r)||q.set(r,[]),q.get(r).push(e)}}let Pe=0;function Fe(e,t){Pe++;let n=[],r=Math.floor(e/en),i=Math.floor(t/en);for(let e=r-1;e<=r+1;e++)for(let t=i-1;t<=i+1;t++){let r=q.get(J(e,t));if(r)for(let e of r)e._q!==Pe&&(e._q=Pe,n.push(e))}return n}let Ie=()=>S.reduce((e,t)=>e+(t.visible?t.userData.tris:0),0),Le=e=>`${((e??[]).reduce((e,t)=>e+t.userData.tris,0)/1e3).toFixed(0)}k`,Re=c.counts,ze=()=>`巨樹之城：平台 ${Re.decks}、樓梯 ${Re.steps} 階、平台小屋 ${Re.cabinsOnDecks}、地面小屋 ${Re.cabinsGround}、吊橋 ${Re.bridges}、配方 ${h.length} 件、燈 ${x.length}、碰撞 ${c.colliders.length}；配置 ${l.toFixed(0)} ms、建置 ${(y/1e3).toFixed(1)} s、合計 ${(B/1e3).toFixed(1)} s；分級 ${Qt[V]??`?`}（離城心 ${U.toFixed(0)} m）、顯示 ${S.filter(e=>e.visible).length}／${S.length} 塊、${(Ie()/1e3).toFixed(0)}k 三角形${W?`、背景還在建 ${W} 組`:`、中遠級背景 ${(he/1e3).toFixed(1)} s`}〔近 ${Le(N.near)}、中 ${Le(N.mid)}、遠 ${Le(N.far)}〕`;return globalThis.labTreeTownStats=ze,{S:c,lamps:x,solidAt:je,deckAt:Me,collidersAt:Fe,update:we,pending:()=>ge?W:1,stats:ze,loadMs:B,dispose(){ve=!0,globalThis.labTreeTownStats===ze&&delete globalThis.labTreeTownStats,P.uTownLampCount.value=Se,Oe([]),z.uSett.value.copy(ae[0]),z.uFlag.value.copy(ae[1]),e.remove(ne),ne.geometry?.dispose();for(let t of I)t.shaft&&(e.remove(t.shaft),t.shaft.geometry.dispose());Ne.dispose();for(let n of S)n.traverse(e=>e.isMesh&&t.removeCaster(e)),e.remove(n),ce(n)}}}function $(e,t,n,r=120){let i=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],a=Math.hypot(...i);return{label:e,pos:t,target:t.map((e,t)=>e+i[t]/a*Math.min(r,a))}}async function nn(r,i){let a=i.url.get(`town`)===`0`?null:await tn({scene:i.scene,shadow:i.shadow,quality:i.quality,map:t});if(!a)return r;let o=r.terrain,s=o.heightAt.bind(o);o.heightAt=(e,t,n)=>{let r=a.solidAt(e,t)??s(e,t);if(n===void 0)return r;let i=a.deckAt(e,t,n);return i>r?i:r};let c=a.S,l=c.trees[0],u=l.plan,d=(e,t,n,r)=>[e.x+t,n,e.z+r],f=(e,t,n,r)=>d(e,Math.cos(t)*n,r,Math.sin(t)*n),p={},m=u.roots.filter(e=>e.arch).sort((e,t)=>t.yA-e.yA)[0];if(m){let e=0,t=-1;m.pts.forEach((n,r)=>{let i=n[1]-m.b[r];Math.hypot(n[0],n[2])>u.r0+2&&i>t&&(t=i,e=r)});let r=m.pts[e],i=[-Math.sin(m.th),Math.cos(m.th)],a=null;for(let e of[9,12,15,7,18])for(let t of[1,-1]){let o=r[0]+i[0]*e*t,s=r[2]+i[1]*e*t;!a&&!n(u,o,s,1)&&Math.hypot(o,s)>u.r0+3&&(a=[o,s])}a??=[r[0]+i[0]*9,r[2]+i[1]*9],p.underRoot=$(`拱根（從側面看，底下可以走過去）`,d(l,a[0],1.7,a[1]),d(l,r[0],Math.max(2,r[1]-m.b[e])*.8,r[2]),30)}{let e=[...u.roots].sort((e,t)=>e.th-t.th),t=e[0].th,n=0;for(let r=0;r<e.length;r++){let i=e[r].th,a=r+1<e.length?e[r+1].th:e[0].th+Math.PI*2;a-i>n&&!u.clear.some(([e,t])=>Math.abs(Math.atan2(Math.sin((i+a)/2-e),Math.cos((i+a)/2-e)))<t+.2)&&(n=a-i,t=(i+a)/2)}p.roots=$(`板根之間（往樹幹走）`,f(l,t,u.r0*2.05,1.7),f(l,t,0,9),40)}let h=u.stair;p.stairUp=$(`螺旋樓梯起步（往上看）`,f(l,h.az0-h.dir*.32,u.r0+9,1.7),f(l,h.az0+h.dir*.75,u.r0,16),40);let g=h.stairAz(70);{let e=h.stairY(70),t=(u.radiusAt(g,e)+.12+Ce(u,e))/2,n=h.stairAz(84),r=h.stairY(84),i=(u.radiusAt(n,r)+.12+Ce(u,r))/2;p.stairOn=$(`樓梯上（第 70 階，往上走）`,f(l,g,t,e+1.7),f(l,n,i,r+1.2),20)}let _=u.decks[0],v=_.doors[0].th;p.deck=$(`第一層平台（沿平台往平台門看）`,f(l,v-.45,_.rIn+3,_.y+1.7),f(l,v,_.rIn+.5,_.y+2),25),p.deckOut=$(`第一層平台（從欄杆往廣場與別的樹看）`,f(l,Math.PI/2+.25,_.rOut-1.2,_.y+1.7),[10,12,30],60);let y=c.bridges[0];if(y){let e=.3,t=y.a[1]+y.rise*e-y.sag*4*e*.7;p.bridge=$(`吊橋上（往下一棵樹）`,[y.a[0]+y.u[0]*y.L*e,t+1.7,y.a[2]+y.u[1]*y.L*e],[y.a[0]+y.u[0]*y.L,y.a[1]+y.rise+4,y.a[2]+y.u[1]*y.L],40)}let b=l.cabins[0]?.[0];if(b){let e=b.th,t=(_.rIn+_.rOut)/2-1.6;p.deckCabin=$(`平台上的小木屋（走道上看門面）`,f(l,e-5/t,t-.4,_.y+1.7),[b.x,_.y+1.6,b.z],15)}let x=c.specs.find(e=>e.type===`treecabin`&&e.y===0&&e.params.porch);if(x){let e=Math.sin(x.rot),t=Math.cos(x.rot);p.cabinGround=$(`環城小徑旁的小屋（架高、露台）`,[x.x+e*9-t*4,1.7,x.z+t*9+e*4],[x.x,1.8,x.z],12)}let S=c.specs.filter(e=>e.group===`market`&&e.type===`stall`);S.length&&(p.market=$(`市集街（廣場往外的放射小徑）`,[S[0].x*.6,1.7,S[0].z*.6],[S[0].x*2.2,2,S[0].z*2.2],40));let C=c.trees.find(e=>e.plan.hall?.isHall);if(C){let e=C.plan.hall,t=Math.cos(e.th),n=Math.sin(e.th),r=e.levels[1];if(p.hallDoor=$(`大廳：門口往裡看`,[C.x+t*(e.door.dp+6),1.7,C.z+n*(e.door.dp+6)],[C.x-t*6,6,C.z-n*6],30),p.hallIn=$(`大廳：進門後（看店面與螺旋梯）`,[C.x+t*(e.R0-2.5),1.7,C.z+n*(e.R0-2.5)],[C.x-t*4-n*3,9,C.z-n*4+t*3],20),p.hallUp=$(`大廳中央往上看（井與天光）`,[C.x+t*5.5,1.6,C.z+n*5.5],[C.x,e.yTop,C.z],60),r){let e=r.bridgeTh+1.4,t=(r.galIn+r.rf)/2;p.gallery=$(`大廳的迴廊上（沿迴廊看）`,[C.x+Math.cos(e)*t,r.y+1.7,C.z+Math.sin(e)*t],[C.x+Math.cos(e+1.2)*t,r.y+1.5,C.z+Math.sin(e+1.2)*t],12)}}for(let e of c.trees){let t=e.plan.upper;if(!t)continue;let n=t.deck,r=(n.arc[0]+n.arc[1])/2,i=n.rOut0+30;e.k===0&&(p.forkVillage=$(`樹冠之鄉（北邊那棵，從外面平視）`,[e.x+Math.cos(r)*i,t.yF+6,e.z+Math.sin(r)*i],[e.x,t.yF+4,e.z],40),p.forkOn=$(`樹冠之鄉的平台上`,[e.x+Math.cos(t.exitTh)*(n.rIn+2.5),t.yF+1.7,e.z+Math.sin(t.exitTh)*(n.rIn+2.5)],[e.x+Math.cos(t.exitTh+.8)*n.rOut0,t.yF+2,e.z+Math.sin(t.exitTh+.8)*n.rOut0],15))}let w=c.walkways[0];if(w){let e=w.pts[1],t=w.pts.at(-1);p.walkway=$(`巨枝上的棧道（往枝梢走）`,[e[0],e[1]+1.7,e[2]],[t[0],t[1]+1,t[2]],20)}let T=c.hangStreets||[],E=T.find(e=>e.kind===`upper`);if(E){let e=E.modules[0],t=E.modules.at(-1),n=(e,t,n,r)=>[e.p[0]+e.u[0]*t+e.n[0]*n,e.p[1]+r,e.p[2]+e.u[1]*t+e.n[1]*n];p.hanging=$(`枝下的吊街（從旁邊看搖籃與吊屋）`,n(e,3,24,4),n(e,3,0,3.5),30),p.hangGable=$(`吊屋的山牆面（交叉斜索、夾住枝的擔子）`,n(t,t.aR+9,5,3),n(t,0,0,3),15);let r=E.pts[0],i=E.pts[1];if(p.hangJunction=$(`棧道上岔下吊梯的地方`,[r[0]-e.u[0]*6,r[1]+1.7,r[2]-e.u[1]*6],[i[0]+e.u[0]*3,i[1]-1.2,i[2]+e.u[1]*3],15),E.stairBot){let t=E.stairBot;p.hangStairBot=$(`吊梯下到底（轉進吊街）`,[t[0],t[1]+1.7,t[2]],n(e,0,0,1.6),15)}p.hangStreet=$(`吊街上（兩邊的屋子、頭上的屋簷）`,n(e,-e.aR-1.2,0,1.7),n(t,t.aR+2,0,1.4),20),E.stairTop&&(p.hangStair=$(`從棧道岔下去的吊梯`,[E.stairTop[0],E.stairTop[1]+1.7,E.stairTop[2]],[E.stairBot[0],E.stairBot[1]+.8,E.stairBot[2]],20))}let D=T.find(e=>e.kind===`lower`);if(D){let e=D.pts[0],t=D.modules[0];p.hangLower=$(`下層平台走出去的吊街`,[e[0],e[1]+1.7,e[2]],[t.p[0],t.p[1]+2,t.p[2]],20)}let O=c.gates[0];if(O){let t=Math.atan2(O.z,O.x);p.gate=$(`鑄鐵大門（城外往城裡看）`,[Math.cos(t)*(c.wallR+22),1.7+e(Math.cos(t)*(c.wallR+22),Math.sin(t)*(c.wallR+22)),Math.sin(t)*(c.wallR+22)],[0,25,0],60),p.wallIn=$(`原木牆（城內沿牆看）`,[Math.cos(t+.12)*(c.wallR-8),1.7,Math.sin(t+.12)*(c.wallR-8)],[Math.cos(t+.35)*c.wallR,3,Math.sin(t+.35)*c.wallR],40)}{let e=c.trees.reduce((e,t)=>t.z<e.z?t:e);p.amphi=$(`廣場北端的集會處`,[0,1.7,14],[e.x*.35,2.5,e.z*.35],30);let t=e.plan.openings.find(e=>e.kind===`bell`);t&&(p.bell=$(`樹幹上的鐘龕`,[e.x+Math.cos(t.th)*(t.dp+26),18,e.z+Math.sin(t.th)*(t.dp+26)],[e.x+Math.cos(t.th)*t.dp,t.y+3,e.z+Math.sin(t.th)*t.dp],25))}return p.plazaUp=$(`根間廣場（仰看吊橋與平台）`,[6,1.7,8],[20,55,-30],80),p.ringPath=$(`環城小徑（往城中的巨樹看）`,[Math.sin(.5)*135,1.7,-Math.cos(.5)*135],[0,40,0],120),p.aerialClose=$(`空中 140 m（俯看樹上的平台與吊橋）`,[120,140,110],[0,40,-10],160),{...r,views:{...r.views,...p},defaultView:`plaza`,town:a,update(e){let t=r.update(e);return a.update(e),t},pending:()=>(r.pending?.()||0)+a.pending(),stats:()=>r.stats()+`；`+a.stats(),collidersAt:(e,t)=>[...r.collidersAt?.(e,t)??[],...a.collidersAt(e,t)],dispose(){a.dispose(),r.dispose()}}}var rn=[820,900],an=[2300,2500],on=[`近`,`中`,`遠`],sn=8,cn=`
${j}
attribute vec4 aGlow; // x kind (0 deep core, 1 mouth haze, 2 ground spill), y intensity, zw unused
varying vec2 vUv;
varying vec4 vGlow;
varying vec3 vWorldPos;
void main() {
    vUv = uv;
    vGlow = aGlow;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = farProject(wp.xyz);
}
`,ln=`
${M}
${D}
uniform float uTime;
varying vec2 vUv;
varying vec4 vGlow;
varying vec3 vWorldPos;
void main() {
    // uv: x -1..1 across, y 0..1 up (ground spill: y 0 at the mouth .. 1 outward)
    float k = vGlow.x;
    float pulse = 0.82 + 0.18 * sin(uTime * 0.9 + vWorldPos.x * 0.01) + 0.06 * sin(uTime * 2.3);
    float a;
    vec3 col;
    if (k < 0.5) {
        // deep core: a tall soft lens of cyan-white light, brightest low, slow shimmer
        float across = 1.0 - smoothstep(0.0, 1.0, abs(vUv.x));
        float up = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.35, 1.0, vUv.y));
        float shim = 0.75 + 0.25 * vnoise(vec2(vUv.x * 3.0, vUv.y * 6.0 - uTime * 0.35));
        a = pow(across, 1.6) * up * shim;
        col = mix(vec3(0.3, 0.72, 1.0), vec3(0.85, 0.98, 1.0), 0.6 * pow(across, 5.0) * up);
    } else if (k < 1.5) {
        // haze hanging in the crack mouth (faint, bottom-heavy)
        float across = 1.0 - smoothstep(0.2, 1.0, abs(vUv.x));
        a = across * (1.0 - smoothstep(0.0, 0.8, vUv.y)) * 0.35;
        col = vec3(0.4, 0.82, 1.0);
    } else {
        // light spilling out over the threshold stones
        float across = 1.0 - smoothstep(0.0, 1.0, abs(vUv.x) * (0.6 + 0.6 * vUv.y));
        a = across * (1.0 - smoothstep(0.0, 1.0, vUv.y)) * 0.32;
        col = vec3(0.45, 0.85, 1.0);
    }
    // a little stronger by night; fog swallows it far away
    float I = vGlow.y * pulse * (1.0 + 1.6 * uNight);
    float f = fogAmount(cameraPosition, vWorldPos);
    gl_FragColor = vec4(col * a * I * (1.0 - f), 1.0);
}
`,un=null;function dn(){return un||(un=new C({uniforms:{...P},vertexShader:cn,fragmentShader:ln,transparent:!0,depthWrite:!1,blending:2,side:2}),un.name=`靈樹·裂縫的光`,un)}function fn(e,t){let n=t.gate,r=[n.dir[0],0,n.dir[1]],i=[n.side[0],0,n.side[1]],a=[e.x,e.y,e.z],o=[],s=[],c=[],l=[],u=(e,t,n,u,f,p,m=0)=>{let h=o.length/3;for(let[l,h]of[[-1,0],[1,0],[1,1],[-1,1]]){let g=m+l*t;o.push(a[0]+r[0]*e+i[0]*g,a[1]+d(n,u,h),a[2]+r[2]*e+i[2]*g),s.push(l,h),c.push(f,p,0,0)}l.push(h,h+1,h+2,h,h+2,h+3)},d=(e,t,n)=>e+(t-e)*n,p=n.backR+.35;u(p,n.hw(0)*(n.backR/n.mouthR)*.95,n.floorY,n.floorY+n.h*.72,0,.62,n.c(4)),u(p+3.5,n.hw(0)*.85,n.floorY,n.floorY+n.h*.55,1,.9,n.c(4)),u(n.mouthR-2,n.hw(0)*.95,n.floorY,n.floorY+n.h*.45,1,.55,n.c(3));{let e=o.length/3,u=xe(t),d=e=>{for(let t of u)if(e>=t.r0&&e<=t.r1)return t.y;return .12};for(let e=0;e<=8;e++){let t=e/8,l=n.mouthR-1.2+t*8.2,u=d(l)+.03;for(let e of[-1,1]){let n=e*3.2;o.push(a[0]+r[0]*l+i[0]*n,a[1]+u,a[2]+r[2]*l+i[2]*n),s.push(e,t),c.push(2,1,0,0)}}for(let t=0;t<8;t++){let n=e+t*2;l.push(n,n+1,n+3,n,n+3,n+2)}}let h=new f;return h.setAttribute(`position`,new m(o,3)),h.setAttribute(`uv`,new m(s,2)),h.setAttribute(`aGlow`,new m(c,4)),h.setIndex(l),h.computeBoundingSphere(),h}var pn=6,mn=`
${j}
attribute vec2 aCorner; // -1..1
attribute vec4 aCloud;  // center xyz, radius
attribute vec4 aPuff;   // seed, opacity, vertical squash, unused
varying vec2 vUv;
varying vec4 vPuff;
varying vec3 vWorldPos;
varying vec3 vCenter;
varying float vSize;
void main() {
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 wp = aCloud.xyz + (right * aCorner.x + up * aCorner.y * aPuff.z) * aCloud.w;
    vUv = aCorner;
    vPuff = aPuff;
    vWorldPos = wp;
    vCenter = aCloud.xyz;
    vSize = aCloud.w;
    gl_Position = farProject(wp);
}
`,hn=`
${M}
${D}
uniform vec4 uSpCapA[${pn}]; // capsule start xyz, radius
uniform vec4 uSpCapB[${pn}]; // capsule end xyz, radius
uniform float uTime;
varying vec2 vUv;
varying vec4 vPuff;
varying vec3 vWorldPos;
varying vec3 vCenter;
varying float vSize;
void main() {
    float r = length(vUv);
    if (r > 1.0) discard;
    float seed = vPuff.x;
    // puffy edge: billows from two noise scales, drifting very slowly
    vec2 q = vUv * 1.7 + vec2(seed * 7.13, seed * 3.71) + vec2(uTime * 0.004, 0.0);
    float n = fbm(q, 4);
    float n2 = vnoise(vUv * 5.0 + seed * 11.0);
    float edge = 1.0 - smoothstep(0.28, 1.0, r + (n - 0.5) * 0.7 + (n2 - 0.5) * 0.12);
    float a = edge * vPuff.y;
    // fade where the puff plane cuts through the trunk or a leader (analytic soft particle)
    float sd = 1e5;
    for (int i = 0; i < ${pn}; i++) {
        vec3 A = uSpCapA[i].xyz;
        vec3 B = uSpCapB[i].xyz;
        vec3 ba = B - A;
        float t = clamp(dot(vWorldPos - A, ba) / max(dot(ba, ba), 1e-3), 0.0, 1.0);
        float rad = mix(uSpCapA[i].w, uSpCapB[i].w, t);
        sd = min(sd, length(vWorldPos - (A + ba * t)) - rad);
    }
    a *= smoothstep(-1.0, 7.0, sd);
    // the camera inside / right next to a puff: thin it out
    float dc = distance(cameraPosition, vCenter);
    a *= smoothstep(vSize * 0.3, vSize * 1.1, dc);
    if (a < 0.004) discard;
    // light: a pseudo sphere normal on the puff, the top of the bank brighter, blue-grey undersides (anime cumulus)
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 N = normalize(right * vUv.x + up * vUv.y + V * sqrt(max(0.06, 1.0 - r * r)));
    float sun = smoothstep(-0.45, 0.85, dot(N, uSunDir));
    float hb = smoothstep(380.0, 500.0, vWorldPos.y);
    float lit = clamp(sun * (0.5 + 0.5 * hb) + 0.18 * (n - 0.5) + 0.1 * hb, 0.0, 1.0);
    vec3 shade = uSkyAmbient * 1.15 + uGroundAmbient * 0.25;
    vec3 col = 0.92 * mix(shade, uSunColor * 0.95 + uSkyAmbient * 0.55, lit);
    // silver lining when the sun is behind the puff
    float mu = max(dot(-V, uSunDir), 0.0);
    col += uSunColor * pow(mu, 5.0) * (1.0 - edge) * 0.7;
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColor(col) * a, a);
}
`;function gn(){let e={uSpCapA:{value:Array.from({length:pn},()=>new te(0,-1e4,0,0))},uSpCapB:{value:Array.from({length:pn},()=>new te(0,-1e4,0,0))}},t=new C({uniforms:{...P,...e},vertexShader:mn,fragmentShader:hn,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:201,blendDstAlpha:205});return t.name=`靈樹·雲帶`,t}function _n(e){let t=e>>>0||1;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function vn(e,t){let n=_n(e.seed*7331+17),r=[],i=[e.x,e.y,e.z],a=e.y+t.h,o=(e,t,i,a,o,s=1)=>r.push({x:e,y:t,z:i,r:a,seed:n()*10,op:o,sq:s});for(let e=0;e<14;e++){let e=n()*Math.PI*2,t=n()*80;o(i[0]+Math.cos(e)*t,a-10+n()*65,i[2]+Math.sin(e)*t,75+n()*40,.97,.85)}for(let e of t.sk.leaders){for(let t=0;t<6;t++){let t=G(e.pts,.6+n()*.35),r=n()*Math.PI*2,a=6+n()*24;o(i[0]+t[0]+Math.cos(r)*a,i[1]+t[1]-5+n()*40,i[2]+t[2]+Math.sin(r)*a,45+n()*35,.95,.85)}let t=e.pts[3],r=Math.hypot(t[0],t[2])||1;for(let e=0;e<3;e++){let a=4+e*14;o(i[0]+t[0]*(1+a/r)+(n()-.5)*20,i[1]+t[1]+8+n()*26,i[2]+t[2]*(1+a/r)+(n()-.5)*20,55+n()*25,.97,.85)}}for(let e=0;e<36;e++){let e=n()*Math.PI*2,t=Math.sqrt(n())*320;o(i[0]+Math.cos(e)*t,a-28+n()*24,i[2]+Math.sin(e)*t,60+n()*45,.8+n()*.15,.5)}let s=n()*Math.PI*2;for(let e=0;e<13;e++){let t=s+e/13*Math.PI*2+(n()-.5)*.4,r=60+n()*190,c=i[0]+Math.cos(t)*r,l=i[2]+Math.sin(t)*r,u=a-70+n()*40,d=6+Math.floor(n()*4);for(let e=0;e<d;e++){let e=n(),t=45*(1-.5*e);o(c+(n()-.5)*2*t,u+e*55+n()*8,l+(n()-.5)*2*t,34+34*(1-e)*n()+22,.88,.78)}}for(let e=0;e<18;e++){let e=n()*Math.PI*2,t=40+n()*230;o(i[0]+Math.cos(e)*t,a-125+n()*45,i[2]+Math.sin(e)*t,30+n()*30,.28+n()*.14,.55)}return r}function yn(e,t){let n=[];for(let{site:r,plan:i,puffs:a}of t){let t=a.length,o=new Float32Array(t*12),s=new Float32Array(t*8),c=new Float32Array(t*16),l=new Float32Array(t*16),p=[-1,-1,1,-1,1,1,-1,1];a.forEach((e,t)=>{for(let n=0;n<4;n++){let r=t*4+n;o.set([e.x,e.y,e.z],r*3),s.set([p[n*2],p[n*2+1]],r*2),c.set([e.x,e.y,e.z,e.r],r*4),l.set([e.seed,e.op,e.sq,0],r*4)}});let m=new f;m.setAttribute(`position`,new u(o,3)),m.setAttribute(`aCorner`,new u(s,2)),m.setAttribute(`aCloud`,new u(c,4)),m.setAttribute(`aPuff`,new u(l,4));let h=new u(new Uint16Array(t*6),1);h.setUsage(d),m.setIndex(h);let g=gn(),_=[r.x,r.y,r.z],v=[[[0,i.h-160,0],[0,i.h-50,0],i.Rb(i.h-160)*.9,i.Rb(i.h-50)*.9]];for(let e of i.sk.leaders)v.push([G(e.pts,.4),G(e.pts,.8),e.r0*.8,e.r1*1.1]);v.slice(0,pn).forEach(([e,t,n,r],i)=>{g.uniforms.uSpCapA.value[i].set(_[0]+e[0],_[1]+e[1],_[2]+e[2],n),g.uniforms.uSpCapB.value[i].set(_[0]+t[0],_[1]+t[1],_[2]+t[2],r)});let y=new b(m,g);y.name=`靈樹·雲帶·${r.name}`,y.frustumCulled=!1,y.matrixAutoUpdate=!1,y.renderOrder=22,e.add(y);let x=a.map((e,t)=>t),S=new Float32Array(t),C=null;n.push({mesh:y,sort:e=>{if(C&&Math.hypot(e.x-C[0],e.y-C[1],e.z-C[2])<3)return;C=[e.x,e.y,e.z],a.forEach((t,n)=>S[n]=(t.x-e.x)**2+(t.y-e.y)**2+(t.z-e.z)**2),x.sort((e,t)=>S[t]-S[e]);let t=h.array;x.forEach((e,n)=>t.set([e*4,e*4+1,e*4+2,e*4,e*4+2,e*4+3],n*6)),h.needsUpdate=!0},n:t})}return{meshes:n,count:n.reduce((e,t)=>e+t.n,0),update(e){for(let t of n)t.sort(e)},dispose(){for(let t of n)e.remove(t.mesh),t.mesh.geometry.dispose(),t.mesh.material.dispose()}}}async function bn({scene:e,shadow:t,quality:n,map:r,ceiling:i=!1,clouds:a=!i}){let o=r.FLOOR3,s=performance.now(),c=pe(),l=new URLSearchParams(globalThis.location?.search||``),u=[`0`,`1`,`2`].includes(l.get(`spirittier`))?Number(l.get(`spirittier`)):null,d=Math.min(n.aoRays??12,12),f=o.spiritTrees.map((e,t)=>{let n=Se(e,o,r.heightAt);return{i:t,site:n,plan:ve({...n,ceiling:i}),clan:+(e.name===`東靈樹`),tier:2,shown:-1,sets:[[],[],[]],lastD:0}}),h=performance.now()-s;function g(e){let{site:t,plan:n,clan:i}=e,a=n.gate,o=[],s=(e,n)=>[t.x+a.dir[0]*e+a.side[0]*n,t.z+a.dir[1]*e+a.side[1]*n],c=Math.atan2(a.dir[0],a.dir[1]),l=(e,t,n,a,l)=>{let[u,d]=s(t,n);o.push({type:e,x:u,y:r.heightAt(u,d),z:d,rot:c,seed:l,params:{...a,clan:i,lod:0,seed:l}})};for(let e of[-1,1]){let t=e*3.6;l(`crystalstaff`,a.surfAtLat(t)+1.4,t,{height:3.4},41+e);let n=e*6.2;l(`bannerpole`,a.surfAtLat(n)+2.6,n,{height:7.5,bannerW:1.3,bannerL:4.2},51+e)}let u=xe(n).at(-1).r1;for(let[e,t]of[[9,-1],[9,1],[20,-1],[20,1]])l(`lanternpost`,u+e,t*3.3,{height:2.6},61+e+t);return o.filter(e=>R[e.type])}let _=[];for(let e of f){for(let t of[0,1,2])_.push(c.build({type:`spirittree`,x:e.site.x,y:e.site.y,z:e.site.z,rot:0,seed:e.site.seed,params:{...e.site,ceiling:i,lod:t}},{aoRays:0}).then(n=>({T:e,lod:t,o:n})));let t=g(e);_.push(Promise.all(t.map(e=>c.build(e,{aoRays:d}))).then(t=>({T:e,lod:`props`,o:t.length?fe(t):null})))}let v=await Promise.all(_),y=performance.now()-s,x=[],S=0;for(let{T:n,lod:r,o:i}of v){if(!i)continue;let a=`靈樹·${n.site.name}·${r===`props`?`門口小物`:`lod`+r}`,o=de(i,a);o.userData.tris=(i.solid.indices.length+i.glass.indices.length)/3,S+=o.userData.tris,se(ue(o)),o.visible=!1,e.add(o);let s=r===`props`?0:r;o.traverse(e=>{e.isMesh&&(s===0||!t.addFarCaster?t.addCaster(e):t.addFarCaster(e),s===2&&(e.frustumCulled=!1))}),n.sets[s].push(o),x.push(o)}let C=dn();for(let t of f){let n=new b(fn(t.site,t.plan),C);n.name=`靈樹·${t.site.name}·裂縫的光`,n.matrixAutoUpdate=!1,n.renderOrder=21,n.visible=!1,e.add(n),t.sets[0].push(n),t.glow=n}le(`spiritGlow`,()=>{let e=new p(1,1);e.setAttribute(`aGlow`,new m(new Float32Array(16),4));let t=new b(e,C);return t.frustumCulled=!1,{objects:[t],dispose:()=>e.dispose()}},{when:`now`});let w=l.get(`spiritclouds`)===`1`||l.get(`spiritclouds`)!==`0`&&a?yn(e,f.map(e=>({site:e.site,plan:e.plan,puffs:vn(e.site,e.plan)}))):null,T=new Map,E=(e,t)=>e*100003+t,D=0;for(let e of f)for(let t of we(e.plan)){let n={x:t.x+e.site.x,z:t.z+e.site.z,r:t.r};D++;for(let e=Math.floor((n.x-n.r)/sn);e<=Math.floor((n.x+n.r)/sn);e++)for(let t=Math.floor((n.z-n.r)/sn);t<=Math.floor((n.z+n.r)/sn);t++){let r=E(e,t);T.has(r)||T.set(r,[]),T.get(r).push(n)}}let O=0;function k(e,t){O++;let n=[],r=Math.floor(e/sn),i=Math.floor(t/sn);for(let e=r-1;e<=r+1;e++)for(let t=i-1;t<=i+1;t++){let r=T.get(E(e,t));if(r)for(let e of r)e._q!==O&&(e._q=O,n.push(e))}return n}function A(e,t){for(let n of f){let r=e-n.site.x,i=t-n.site.z;if(r*r+i*i>4900)continue;let a=ye(n.plan,r,i);if(a!==null)return n.site.y+a}return null}function j(e,t){e.shown=t,e.sets.forEach((e,n)=>e.forEach(e=>e.visible=n===t))}function ee(e){oe(globalThis.lab?.renderer);for(let t of f){let n=e.y-t.site.y,r=n<0?-n:n>t.plan.h?n-t.plan.h:0,i=Math.hypot(e.x-t.site.x,e.z-t.site.z,r);t.lastD=i,t.tier===0?i>rn[1]&&(t.tier=i>an[1]?2:1):t.tier===1?i<rn[0]?t.tier=0:i>an[1]&&(t.tier=2):i<an[0]&&(t.tier=i<rn[0]?0:1);let a=u??t.tier;a!==t.shown&&j(t,a)}w?.update(e)}let M=performance.now()-s,N=()=>x.reduce((e,t)=>e+(t.visible?t.userData.tris:0),0),P=()=>`靈樹：${f.map(e=>`${e.site.name} ${on[e.shown]??`?`}（${e.lastD.toFixed(0)} m）`).join(`、`)}；顯示 ${(N()/1e3).toFixed(0)}k／全部 ${(S/1e3).toFixed(0)}k 三角形、雲 ${w?w.count:0} 團、碰撞 ${D}；規劃 ${h.toFixed(0)} ms、建置 ${(y/1e3).toFixed(1)} s、合計 ${(M/1e3).toFixed(1)} s`;return globalThis.labSpiritStats=P,{trees:f,solidAt:A,collidersAt:k,update:ee,pending:()=>0,stats:P,loadMs:M,dispose(){globalThis.labSpiritStats===P&&delete globalThis.labSpiritStats,w?.dispose();for(let t of f)e.remove(t.glow),t.glow.geometry.dispose();for(let n of x)n.traverse(e=>e.isMesh&&t.removeCaster(e)),e.remove(n),ce(n)}}}function xn(e,t,n,r=120){let i=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],a=Math.hypot(...i);return{label:e,pos:t,target:t.map((e,t)=>e+i[t]/a*Math.min(r,a))}}async function Sn(n,r){if(r.url.get(`spirit`)===`0`)return n;let a=r.url.get(`ceiling`)===`1`,o=await bn({scene:r.scene,shadow:r.shadow,quality:r.quality,map:t,ceiling:a}),s=n.terrain,c=s.heightAt.bind(s);s.heightAt=(e,t,n)=>o.solidAt(e,t)??c(e,t,n);let l=e,u=(e,t,n=1.7)=>[e,Math.max(l(e,t),o.solidAt(e,t)??-1e9)+n,t],d={},[f,p]=o.trees,m=(e,t,n=0)=>[e.site.x+e.plan.gate.dir[0]*t+e.plan.gate.side[0]*n,e.site.z+e.plan.gate.dir[1]*t+e.plan.gate.side[1]*n];for(let[e,t,n]of[[f,`spiritGate`,`東靈樹`],[p,`spiritGateW`,`西靈樹`]]){let r=e.plan.gate,[i,a]=m(e,r.mouthR+24,-2.5),[o,s]=m(e,r.mouthR,0);d[t]=xn(`${n}的門（裂縫，眼睛高度、離門 24 m）`,u(i,a),[o,e.site.y+7.5,s],30)}{let e=f.plan,t=e.roots.filter(e=>!e.minor).map(e=>e.th).sort((e,t)=>e-t),n=0,r=0;for(let i=0;i<t.length;i++){let a=t[i],o=i+1<t.length?t[i+1]:t[0]+Math.PI*2,s=(a+o)/2;Math.abs(Math.atan2(Math.sin(s-e.ga),Math.cos(s-e.ga)))>.8&&o-a>n&&(n=o-a,r=s)}let i=e.radiusAt(r,1)+14;d.spiritRootsUp=xn(`東靈樹：板根之間往上看樹幹`,u(f.site.x+Math.cos(r)*i,f.site.z+Math.sin(r)*i),[f.site.x+Math.cos(r)*20,f.site.y+260,f.site.z+Math.sin(r)*20],60)}{let e=i.roads.find(e=>e.name===f.site.road).path,t=e[0];for(let n=e.length-1;n>=0;n--)if(Math.hypot(e[n][0]-f.site.x,e[n][1]-f.site.z)>=400){t=e[n];break}d.spiritRoad=xn(`${f.site.road}上離東靈樹約 400 m`,u(t[0],t[1]),[f.site.x,f.site.y+190,f.site.z],300)}d.spiritTown=xn(`主城東門外往東看東靈樹（1.1 km）`,u(245,-35),[f.site.x,f.site.y+290,f.site.z],300);{let e=f.plan.ga+.7;d.spiritAerial=xn(`空中 600 m 看東靈樹`,[f.site.x+Math.cos(e)*620,600,f.site.z+Math.sin(e)*620],[f.site.x,230,f.site.z],400)}{let e=f.plan.ga-.9,t=f.plan.ga+2.2;d.spiritCrown=xn(`東靈樹頂端（離樹 300 m、高 400 m：領頭幹頂進岩底／穿進雲裡）`,[f.site.x+Math.cos(t)*300,400,f.site.z+Math.sin(t)*300],[f.site.x,455,f.site.z],200),d.spiritTop=xn(`東靈樹樹頂（離樹 520 m、高 320 m 往上看：雲帶／上一層岩底）`,[f.site.x+Math.cos(e)*520,320,f.site.z+Math.sin(e)*520],[f.site.x,440,f.site.z],400)}return d.spiritPlateau=xn(`北半高台（崖頂往南看東靈樹）`,u(1150,-1420,2),[f.site.x,f.site.y+240,f.site.z],500),d.spiritFar=xn(`主城廣場往西看西靈樹（5.5 km）`,u(-14,44),[p.site.x,p.site.y+240,p.site.z],600),{...n,views:{...n.views,...d},spirit:o,update(e){let t=n.update(e);return o.update(e),t},pending:()=>(n.pending?.()||0)+o.pending(),stats:()=>n.stats()+`；`+o.stats(),collidersAt:(e,t)=>[...n.collidersAt?.(e,t)??[],...o.collidersAt(e,t)],dispose(){s.heightAt=c,o.dispose(),n.dispose()}}}var Cn=`第三層（巨木霧林層）`;async function wn(e){let t=await tt(e);return t=await nn(t,e),t=await Yt(t,e),t=await Sn(t,e),{...t,defaultView:`townEdge`}}export{wn as create,et as createMist,Cn as title};