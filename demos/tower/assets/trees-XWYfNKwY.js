import{t as e}from"./rng-DV47Ajgr.js";import{$n as t,Da as n,Dt as r,G as i,Ht as a,K as o,Sn as s,_o as c,c as l,cn as u,ga as d,lo as f,mi as p,n as m,nt as h,o as g,pa as _,rn as v,rr as y,s as b,t as x,u as S,vo as C,yo as w,yr as ee}from"./terrain-BQlPmTh-.js";import{n as te}from"./index-CA8xX8ap.js";import{r as T,t as E}from"./weather-LGnqVuEM.js";var D=Math.PI*2,O=(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],k=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],A=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],j=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],M=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],N=e=>Math.hypot(e[0],e[1],e[2]),P=e=>{let t=N(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},F=(e,t,n)=>e+(t-e)*n,I=(e,t,n)=>Math.min(n,Math.max(t,e));function L(e,t,n){let r=Math.cos(n),i=Math.sin(n);return O(O(A(e,r),A(M(t,e),i)),A(t,j(t,e)*(1-r)))}function R(e){let t=M(e,[0,1,0]);return N(t)<1e-4?[1,0,0]:P(t)}function ne(e,t,n,r,i){let a=i*i,o=a*i,s=[0,0,0];for(let c=0;c<3;c++)s[c]=.5*(2*t[c]+(-e[c]+n[c])*i+(2*e[c]-5*t[c]+4*n[c]-r[c])*a+(-e[c]+3*t[c]-3*n[c]+r[c])*o);return s}var re=class{constructor(){this.pos=[],this.nrm=[],this.bark=[],this.bark2=[],this.idx=[],this.count=0}tube(e,t,n){let r=e.length,i=Math.max(1,n.subdiv||1),a=[];for(let n=0;n<r-1;n++){let o=e[Math.max(0,n-1)],s=e[n],c=e[n+1],l=e[Math.min(r-1,n+2)];for(let e=0;e<i;e++){let r=e/i;a.push({p:i===1?s:ne(o,s,c,l,r),r:F(t[n],t[n+1],r)})}}a.push({p:e[r-1],r:t[r-1]*.5});let[o,s]=n.radial||[4,12],c=Math.max(o,Math.min(s,Math.round(D*t[0]/.07))),l=n.order||0,u=n.height||10,d=n.base||[0,0,0],f=null,p=0,m=-1;for(let e=0;e<a.length;e++){let t=a[Math.max(0,e-1)].p,r=a[Math.min(a.length-1,e+1)].p,i=P(k(r,t));f||=Math.abs(i[1])<.95?[0,1,0]:[1,0,0];let o=P(M(i,f)),s=M(o,i);f=s,e>0&&(p+=N(k(a[e].p,a[e-1].p)));let h=this.count,g=a[e].p[1]-d[1],_=I(g/u,0,1),v=n.ao?n.ao(a[e].p):1;for(let t=0;t<=c;t++){let r=t/c*D,i=O(A(o,Math.cos(r)),A(s,Math.sin(r))),u=a[e].r;if(n.flute){let e=n.flute;u*=1+e.amp*Math.cos(e.lobes*(r+e.twist*p+(e.phase||0)))}if(n.flare){let e=Math.abs(Math.cos(2.5*r+(n.flare.phase||0)))**2;u*=1+Math.exp(-Math.max(0,g)/n.flare.h)*n.flare.amp*(.45+.55*e)}let d=O(a[e].p,A(i,u));this.pos.push(d[0],d[1],d[2]),this.nrm.push(i[0],i[1],i[2]),this.bark.push(r,p,u,l),this.bark2.push(v,_,n.phase||0,0),this.count++}if(m>=0)for(let e=0;e<c;e++){let t=m+e,n=h+e;this.idx.push(t,n,n+1,t,n+1,t+1)}m=h}}build(){return{position:new Float32Array(this.pos),normal:new Float32Array(this.nrm),aBark:new Float32Array(this.bark),aBark2:new Float32Array(this.bark2),index:new Uint32Array(this.idx)}}},ie=class{constructor(){this.pos=[],this.corner=[],this.nrm=[],this.cardA=[],this.leafA=[],this.idx=[],this.count=0}_vert(e,t,n,r,i,a,o,s){return this.pos.push(e[0],e[1],e[2]),this.corner.push(t[0],t[1],t[2]),this.nrm.push(n[0],n[1],n[2]),this.cardA.push(r,i,a,o),this.leafA.push(s[0],s[1],s[2],s[3]),this.count++}_quad(e,t,n,r,i,a,o,s,c){let l=[];for(let[u,d]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let f=O(A(t,u*r),A(n,d*i));l.push(this._vert(e,f,a,u,d,o,s,c))}this.idx.push(l[0],l[1],l[2],l[0],l[2],l[3])}card(e,t,n,r,i,a,o){let s=P(M(t,n)),c=P(M(n,s)),l=[o.depth??0,o.hFrac??.5,o.phase??0,Math.max(i,a)],u=o.seed??0,d=o.tone??.5;this._quad(e,s,c,i/2,a/2,r,d,u,l),o.crossed&&this._quad(e,n,c,i/2,a/2,r,d,(u+.37)%1,l)}blob(e,t,n){let r=n.segs||7,i=n.rings||5,a=[n.depth??.2,n.hFrac??.5,n.phase??0,Math.max(t[0],t[2])],o=n.seed??0,s=n.tone??.5,c=this.count,l=[0,0,0];for(let n=0;n<=i;n++){let c=n/i*Math.PI;for(let n=0;n<=r;n++){let i=n/r*D,u=[Math.sin(c)*Math.cos(i),Math.cos(c),Math.sin(c)*Math.sin(i)],d=[e[0]+u[0]*t[0],e[1]+u[1]*t[1],e[2]+u[2]*t[2]],f=P([u[0]/t[0],u[1]/t[1],u[2]/t[2]]);this._vert(d,l,f,0,0,s,o,a)}}for(let e=0;e<i;e++)for(let t=0;t<r;t++){let n=c+e*(r+1)+t,i=n+r+1;this.idx.push(n,i,n+1,n+1,i,i+1)}}cone(e,t,n,r){let i=r.segs||8,a=r.tiers||6,o=r.H||n,s=r.seed??0,c=r.tone??.5,l=n/a,u=e=>t*(1-e/a)**.92,d=[[0,n,0]];for(let e=a-1;e>=0;e--)e<a-1&&d.push([.6*u(e+1),(e+1)*l+.28*l,0]),d.push([u(e),e*l,1]);d.push([.15*t,.3*l,0],[0,.32*l,0]);let f=[0,0,0];for(let n=0;n+1<d.length;n++){let[a,l]=d[n],[u,p]=d[n+1],m=-(p-l),h=u-a,g=this.count;for(let[a,l,u]of[d[n],d[n+1]])for(let n=0;n<=i;n++){let d=n/i*D,p=u?1+.09*Math.sin(d*3+l*1.7+s*6.3)+.05*Math.sin(d*7+s*2.1):1,g=Math.cos(d),_=Math.sin(d),v=[e[0]+g*a*p,e[1]+l,e[2]+_*a*p],y=P([g*m,h,_*m]);this._vert(v,f,y,0,0,c,s,[r.depth??.15,I((e[1]+l)/o,0,1),r.phase??0,t])}for(let e=0;e<i;e++){let t=g+e,n=t+i+1;this.idx.push(t,n,t+1,t+1,n,n+1)}}}build(){return{position:new Float32Array(this.pos),aCorner:new Float32Array(this.corner),normal:new Float32Array(this.nrm),aCard:new Float32Array(this.cardA),aLeaf:new Float32Array(this.leafA),index:new Uint32Array(this.idx)}}},z={cypress:{label:`義大利柏`,variants:4,height:[12,20],crownR:[.75,1.5]},plane:{label:`懸鈴木`,variants:4,height:[15,22],crownR:[5.5,8.5]},olive:{label:`橄欖`,variants:4,height:[4,7],crownR:[2.2,3.8]},beech:{label:`山毛櫸`,variants:4,height:[20,29],crownR:[8,12]},beechSolo:{label:`山毛櫸（孤樹寬冠）`,variants:4,height:[13,20],crownR:[8,13]},hazel:{label:`林緣灌木（榛型）`,variants:4,height:[3,6],crownR:[1.6,3.4]},acacia:{label:`傘形樹（金合歡型）`,variants:4,height:[7,11],crownR:[4.2,7.5]},fir:{label:`冷杉（雪林的針葉樹）`,variants:4,height:[14,25],crownR:[2.6,4.8]},momiji:{label:`楓（紅葉；孤樹寬冠＋掌狀葉）`,variants:4,height:[13,20],crownR:[8,13]},tuft:{label:`垂枝葉簇（第八層走道旁，沒有樹幹）`,variants:4,height:[9,11],crownR:[7.5,8.5]}},B=2.39996323;function V(e){let t=e()*2-1,n=e()*D,r=Math.sqrt(1-t*t);return[r*Math.cos(n),t,r*Math.sin(n)]}function H(e,t,n,r,i,a){let o=[t],s=[i],c=P(n),l=t,u=r/a.segs,d=(a.curl||0)*(e()<.5?-1:1);for(let t=1;t<=a.segs;t++){let n=t/a.segs,r=O(c,[(e()-.5)*a.wobble,(a.up||0)-(a.sag||0)*Math.sin(Math.PI*n)*.5,(e()-.5)*a.wobble]);d&&(r=L(r,[0,1,0],d*.18)),a.pull&&(r=O(r,a.pull(l))),c=P(r),l=O(l,A(c,u)),o.push(l),s.push(i*F(1,a.taper??.3,n**.85))}return{pts:o,rad:s,length:r}}function U(e,t){let n=I(t,0,1)*(e.pts.length-1),r=Math.min(e.pts.length-2,Math.floor(n)),i=n-r;return{p:O(A(e.pts[r],1-i),A(e.pts[r+1],i)),tan:P(k(e.pts[r+1],e.pts[r])),r:F(e.rad[r],e.rad[r+1],i)}}function W(e,t,n){let r=r=>Math.hypot((r[0]-e[0])/t,(r[1]-e[1])/n,(r[2]-e[2])/t);return{c:e,rh:t,rv:n,ell:r,toSurface:(r,i)=>{let a=k(r,e),o=[i[0]/t,i[1]/n,i[2]/t],s=[a[0]/t,a[1]/n,a[2]/t],c=j(o,o),l=2*j(o,s),u=j(s,s)-1,d=l*l-4*c*u;return d<0||u>0?0:(-l+Math.sqrt(d))/(2*c)},pull:t=>{let n=r(t);return n<.9?[0,0,0]:A(P(k(e,t)),Math.min(.7,(n-.9)*1.8))},shade:r=>P([(r[0]-e[0])/(t*t),(r[1]-e[1])/(n*n)+.04,(r[2]-e[2])/(t*t)])}}function ae(t,n){let r=e(31+t*101),i=[13.5,15.5,18,19.5][t%4]*r.range(.96,1.04),a=i*r.range(.07,.085),o=r()*D,s=[(r()-.5)*.05*i,(r()-.5)*.05*i],c=r.range(.05,.12),l=e=>{let t=Math.sin(Math.PI*I(e,0,1)**.6)**.55;return a*t*(1+c*Math.sin(e*11+o)+.05*Math.sin(e*27+o*2))},u=e=>[s[0]*e*e,e*i,s[1]*e*e],d={kind:`cypress`,variant:t,height:i,crownR:a,trunkR:.2,clear:.5,branches:[],cards:[],blobs:[]},f=[],p=[];for(let e=0;e<=12;e++){let t=e/12;f.push(O(u(Math.min(1,t*.99)),[0,0,0])),p.push(i*.0125*F(1,.08,t**.8))}d.branches.push({order:0,pts:f,rad:p,phase:0,ao:e=>.5+.5*I(e[1]/2.5,0,1),flare:{h:.6,amp:.45,phase:o}}),d.trunkR=p[0];let m=Math.round(i*a*80*n);for(let e=0,t=0;e<m&&t<m*6;t++){let t=.035+.96*r()**.92,n=l(t)/a;if(r()>n*.6+.4)continue;let i=r()**.8*.8,o=e*B+r()*.8,s=Math.max(.05,l(t)*(1-.6*i)-.12),c=[Math.cos(o),0,Math.sin(o)],f=O(u(t),O(A(c,s),[0,(r()-.5)*.4,0])),p=F(.55,.1,t**1.5)+r()*.2,m=P(O(A(c,Math.sin(p)),[0,Math.cos(p),0])),h=P(O(c,A(m,-.25*(r()-.3)))),g=P(O(c,[0,.35+.5*t,0])),_=r.range(.62,.9)*F(1,.75,t);d.cards.push({c:f,axis:m,cardN:h,shadeN:g,w:_*.8,h:_*1.15,tone:r(),seed:r(),depth:i,hFrac:t,phase:r()*D,crossed:!1}),e++}for(let e=0;e<7;e++){let t=.02+(e+.5)/7*.96,n=Math.max(.12,l(t)*1.02);d.blobs.push({c:u(t),r:[n,i/7*.95,n],tone:r(),depth:.15,hFrac:t,phase:0})}return d}function oe(t,n){let r=e(53+t*173),i=[15,18,21,24][t%4]*r.range(.96,1.04),a=r.range(.05,.1),o=i*r.range(.17,.2),s=[(r()-.5)*.03*i,(r()-.5)*.03*i],c=e=>[s[0]*e*e,e*i,s[1]*e*e],l=e=>o*I((1-e)/(1-a),0,1)**.92,u={kind:`fir`,variant:t,height:i,crownR:o,trunkR:.2,clear:a*i,branches:[],cards:[],blobs:[]},d=[],f=[];for(let e=0;e<=14;e++){let t=e/14;d.push(c(Math.min(1,t*.995))),f.push(i*.016*F(1,.06,t**.85))}u.branches.push({order:0,pts:d,rad:f,phase:0,ao:e=>.45+.55*I(e[1]/i,0,1),flare:{h:.7,amp:.5,phase:r()*D}}),u.trunkR=f[0];let p=[];for(let e=a*i;e<i*.97;){let t=e/i;p.push({t,r:l(t)*r.range(.88,1.08),az:r()*D}),e+=F(1.15,.6,t)*r.range(.85,1.15)}let m=e=>F(.62,.38,e);for(let e of p){if(e.t>.8)continue;let t=5+Math.floor(r()*3),n=m(e.t);for(let a=0;a<t;a++){let o=e.az+a/t*D+(r()-.5)*.5,s=[Math.cos(o),0,Math.sin(o)],l=e.r*r.range(.75,.95),d=c(e.t),f=[],p=[];for(let t=0;t<=4;t++){let r=t/4;f.push(O(d,O(A(s,l*r),[0,-n*l*r*.85-.12*l*r*r-.08,0]))),p.push(F(i*.0042*(1-e.t)+.025,.012,r))}u.branches.push({order:2,pts:f,rad:p,phase:r()*D,ao:()=>.5})}}for(let e of p){let t=Math.round((8+10*e.r+1.2*e.r*e.r)*n),i=c(e.t),a=m(e.t);for(let n=0;n<t;n++){let t=e.az+n*B+r()*.6,o=[Math.cos(t),0,Math.sin(t)],s=[-o[2],0,o[0]],c=r()**.75,l=Math.max(.2,e.r*(1-.7*c)),d=l/Math.max(.3,e.r),f=a*(.85+.3*r())+.18*d,p=O(i,O(A(o,l-.35),[0,-a*l-.1*l*d+(r()-.5)*.16,0])),m=P(O(o,[0,-f,0])),h=(r()-.5)*.7,g=P(O(A(m,Math.cos(h)),A(s,Math.sin(h)))),_=P(O(A(o,f),[0,1,0])),v=P(O(A(o,.5+.3*d),[0,.8,0])),y=r.range(.8,1.15)*F(1,.6,e.t);u.cards.push({c:p,axis:g,cardN:_,shadeN:v,w:y*.9,h:y*1.45,tone:r(),seed:r(),depth:c*.8,hFrac:e.t,phase:r()*D,crossed:!1})}}return G(u.cards,r),u.cone={c:O(c(a),[0,-m(a)*o*.8,0]),r:o*1.02,h:i*(1-a)+m(a)*o*.8,tiers:Math.max(5,Math.round(i/3.2))},u}function se(t,n){let r=e(7+t*211),i=[15.5,17.5,20,22][t%4]*r.range(.97,1.03),a=i*r.range(.2,.26),o=(i-a)/1.9,s=i*r.range(.31,.37),c=[(r()-.5)*.8,a+o*.9,(r()-.5)*.8],l=W(c,s,o),u=i*r.range(.02,.026),d={kind:`plane`,variant:t,height:i,crownR:s,trunkR:u,clear:a,branches:[],cards:[],blobs:[],crown:l},f=e=>I(.42+.58*l.ell(e),.35,1),p=a+(i-a)*r.range(.12,.2),m=H(r,[0,-.3,0],P([(r()-.5)*.08,1,(r()-.5)*.08]),p+.3,u,{segs:10,wobble:.04,up:.03,taper:.62});d.branches.push({order:0,...m,phase:0,ao:e=>.55+.45*I(e[1]/3,0,1),flare:{h:.7,amp:.55,phase:r()*6}});let h=m.pts[m.pts.length-1],g=m.rad[m.rad.length-1],_=[],v=4+Math.floor(r()*3),y=r()*D,b=(e,t,n,i,a)=>{let o={order:1,...H(r,e,t,n,i,{segs:9,wobble:.07,up:.025,sag:.04,curl:.5,taper:.22,pull:l.pull}),phase:a,ao:f};d.branches.push(o),_.push(o)};for(let e=0;e<v;e++){y+=D/v+(r()-.5)*.6;let e=.35+r()*.5,t=P(O(A([Math.cos(y),0,Math.sin(y)],Math.sin(e)),[0,Math.cos(e),0]));b(h,t,Math.max(2.5,l.toSurface(h,t))*.93,g*Math.sqrt(1/v)*1.1,r()*D)}let x=2+Math.floor(r()*2);for(let e=0;e<x;e++){let t=U(m,F(a/(p+.3),.92,(e+r()*.5)/x));y+=B+r()*.4;let n=.95+r()*.3,i=P(O(A([Math.cos(y),0,Math.sin(y)],Math.sin(n)),[0,Math.cos(n),0]));b(t.p,i,Math.max(2.5,l.toSurface(t.p,i))*.9,t.r*.42,r()*D)}let S=[];for(let e of _){let t=Math.round((6+r()*3)*Math.max(.6,n));for(let i=0;i<t;i++){let a=U(e,F(.2,.97,(i+r()*.6)/t));if(l.ell(a.p)>1.02)continue;let o=L(R(a.tan),a.tan,(r()-.5)*.9+(i%2?Math.PI:0)),s=.7+r()*.35,u=P(O(A(a.tan,Math.cos(s)),A(o,Math.sin(s)))),p=P(k(a.p,c));u=P(O(u,A([p[0],p[1]*.4,p[2]],.7)));let m=l.toSurface(a.p,u);if(m<.8)continue;let h=H(r,a.p,u,m*r.range(.62,.88),Math.max(.02,a.r*.48),{segs:6,wobble:.1,up:0,sag:.05,taper:.28,pull:l.pull}),g={order:2,...h,phase:r()*D,ao:f};d.branches.push(g),S.push({p:h.pts[h.pts.length-1],tan:U(g,1).tan});let _=Math.round((3+r()*2.5)*n);for(let e=0;e<_;e++){let t=U(g,F(.3,1,(e+r()*.5)/_)),n=L(R(t.tan),t.tan,r()*D),i=P(O(A(t.tan,.55),A(n,.8+r()*.3))),a=H(r,t.p,i,r.range(.6,1.3),Math.max(.008,t.r*.5),{segs:2,wobble:.35,up:.02,taper:.5,pull:l.pull});d.branches.push({order:3,...a,phase:r()*D,ao:f}),S.push({p:a.pts[a.pts.length-1],tan:P(k(a.pts[2],a.pts[1]))})}}}for(let e of S){let t=Math.max(1,Math.round(4.2*n));for(let n=0;n<t;n++){let t=O(e.p,A(V(r),.55)),n=l.ell(t);if(n>1.12||t[1]<a-.2)continue;let o=I(1-(n-.55)/.45,0,1),s=l.shade(t),c=P(O(O(s,A(V(r),.6)),[0,.45,0])),u=r.range(1.5,2);d.cards.push({c:t,axis:R(c),cardN:c,shadeN:s,w:u,h:u,tone:r(),seed:r(),depth:o,hFrac:I(t[1]/i,0,1),phase:r()*D,crossed:!1})}}G(d.cards,r),d.blobs.push({c,r:[s*.8,o*.78,s*.8],tone:.5,depth:.7,hFrac:.7,phase:0});for(let e=0;e<22;e++){let e=P([(r()-.5)*2,(r()-.35)*1.2,(r()-.5)*2]),t=r.range(.2,.3),n=[c[0]+e[0]*s*.78,c[1]+e[1]*o*.78,c[2]+e[2]*s*.78];n[1]<a+.8&&(n[1]=a+.8),d.blobs.push({c:n,r:[s*t,o*t*.9,s*t],tone:r(),depth:.15,hFrac:I(n[1]/i,0,1),phase:r()*6})}return d}function ce(t,n){let r=e(19+t*313),i=[4.4,5.3,6.1,6.8][t%4]*r.range(.96,1.04),a=i*r.range(.52,.62),o=i*r.range(.4,.45),s=[(r()-.5)*.8,i-o,(r()-.5)*.8],c=W(s,a,o),l=i*r.range(.048,.068),u=r()*6,d={kind:`olive`,variant:t,height:i,crownR:a,trunkR:l,clear:i*.18,branches:[],cards:[],blobs:[],crown:c},f=e=>I(.4+.6*c.ell(e),.35,1),p=(e,t)=>({lobes:e,amp:t,twist:r.range(1.2,2.8)*(r()<.5?-1:1),phase:r()*6}),m=r.range(.7,1.2),h=H(r,[0,-.2,0],P([(r()-.5)*.7,1,(r()-.5)*.7]),m+.2,l,{segs:6,wobble:.3,up:.02,taper:.75,curl:.8});d.branches.push({order:0,...h,phase:0,ao:e=>.55+.45*I(e[1]/1.5,0,1),flare:{h:.3,amp:.2,phase:u},flute:p(4,.15)});let g=h.pts[h.pts.length-1],_=h.rad[h.rad.length-1],v=[],y=3+Math.floor(r()*2),b=r()*D;for(let e=0;e<y;e++){b+=D/y+(r()-.5)*.7;let e=.5+r()*.6,t=P(O(A([Math.cos(b),0,Math.sin(b)],Math.sin(e)),[0,Math.cos(e),0])),n={order:1,...H(r,g,t,Math.max(1.6,c.toSurface(g,t))*r.range(.7,.88),_*r.range(.72,.88),{segs:9,wobble:.42,up:.03,curl:1.8,taper:.3,pull:c.pull}),phase:r()*D,ao:f,flute:p(3,.14)};d.branches.push(n),v.push(n)}let x=[];for(let e of v){let t=Math.round((7+r()*3)*Math.max(.6,n));for(let i=0;i<t;i++){let a=U(e,F(.25,.97,(i+r()*.6)/t)),o=L(R(a.tan),a.tan,r()*D),l=.6+r()*.55,u=P(O(A(a.tan,Math.cos(l)),A(o,Math.sin(l)))),p=P(k(a.p,s));u=P(O(u,A(p,.5)));let m=c.toSurface(a.p,u)||1.1,h=H(r,a.p,u,m*r.range(.55,.85),Math.max(.018,a.r*.6),{segs:5,wobble:.35,up:.01,sag:.04,curl:1.2,taper:.3,pull:c.pull}),g={order:2,...h,phase:r()*D,ao:f};d.branches.push(g),x.push({p:h.pts[h.pts.length-1]});let _=Math.round((4+r()*3)*n);for(let e=0;e<_;e++){let t=U(g,F(.3,1,(e+r()*.5)/_)),n=L(R(t.tan),t.tan,r()*D),i=P(O(A(t.tan,.6),A(n,.7+r()*.3))),a=H(r,t.p,i,r.range(.45,1),Math.max(.007,t.r*.5),{segs:2,wobble:.25,up:.03,taper:.5,pull:c.pull});d.branches.push({order:3,...a,phase:r()*D,ao:f}),x.push({p:a.pts[a.pts.length-1]})}}}for(let e of x){let t=Math.max(1,Math.round(2.6*n));for(let n=0;n<t;n++){let t=O(e.p,A(V(r),.4)),n=c.ell(t);if(n>1.15)continue;let a=I(1-(n-.5)/.5,0,1),o=c.shade(t),s=P(O(o,A(V(r),.7))),l=P(O(V(r),[0,.5,0])),u=r.range(.7,.95);d.cards.push({c:t,axis:P(k(l,A(s,j(l,s)))),cardN:s,shadeN:o,w:u,h:u*1.1,tone:r(),seed:r(),depth:a,hFrac:I(t[1]/i,0,1),phase:r()*D,crossed:!0})}}G(d.cards,r);for(let e=0;e<9;e++){let e=P([(r()-.5)*2,(r()-.2)*1,(r()-.5)*2]),t=r.range(.3,.42),n=[s[0]+e[0]*a*.62,s[1]+e[1]*o*.62,s[2]+e[2]*a*.62];d.blobs.push({c:n,r:[a*t,o*t*1,a*t],tone:r(),depth:.2,hFrac:I(n[1]/i,0,1),phase:r()*6})}return d}function le(t,n){let r=e(43+t*389),i=[21,23.5,26,28.5][t%4]*r.range(.96,1.04),a=i*r.range(.27,.33),o=(i-a)/1.9,s=i*r.range(.42,.48),c=[(r()-.5)*1,a+o*.95,(r()-.5)*1],l=W(c,s,o),u=i*r.range(.016,.02),d={kind:`beech`,variant:t,height:i,crownR:s,trunkR:u,clear:a,branches:[],cards:[],blobs:[],crown:l},f=e=>I(.4+.6*l.ell(e),.32,1),p=H(r,[0,-.3,0],P([(r()-.5)*.06,1,(r()-.5)*.06]),i*.9,u,{segs:14,wobble:.035,up:.04,taper:.1});d.branches.push({order:0,...p,phase:0,ao:e=>e[1]<a?.62+.38*I(e[1]/3,0,1):f(e),flare:{h:.9,amp:.5,phase:r()*6}});let m=[],h=6+Math.floor(r()*4),g=r()*D;for(let e=0;e<h;e++){let t=U(p,F(a/(i*.9),.86,(e+r()*.6)/h));g+=B+(r()-.5)*.5;let n=F(1,.45,e/h)+(r()-.5)*.2,o=P(O(A([Math.cos(g),0,Math.sin(g)],Math.sin(n)),[0,Math.cos(n),0])),s=Math.max(2.2,l.toSurface(t.p,o)),c={order:1,...H(r,t.p,o,s*r.range(.82,.95),Math.max(.05,t.r*r.range(.42,.55)),{segs:9,wobble:.07,up:.02,sag:.03,curl:.3,taper:.2,pull:l.pull}),phase:r()*D,ao:f};d.branches.push(c),m.push(c)}let _=[];for(let e of m){let t=Math.round((6+r()*3)*Math.max(.6,n));for(let i=0;i<t;i++){let a=U(e,F(.25,.97,(i+r()*.6)/t));if(l.ell(a.p)>1.02)continue;let o=P(L(R(a.tan),a.tan,(i%2?Math.PI:0)+(r()-.5)*.7)),s=P(O(A(a.tan,.55),A(o,.85)));s=P([s[0],s[1]*.35+.05,s[2]]);let c=l.toSurface(a.p,s);if(c<.8)continue;let u=H(r,a.p,s,c*r.range(.6,.85),Math.max(.02,a.r*.45),{segs:6,wobble:.1,up:0,sag:.06,taper:.28,pull:l.pull}),p={order:2,...u,phase:r()*D,ao:f};d.branches.push(p),_.push({p:u.pts[u.pts.length-1]});let m=Math.round((3+r()*2)*n);for(let e=0;e<m;e++){let t=U(p,F(.3,1,(e+r()*.5)/m)),n=P(L(R(t.tan),t.tan,(e%2?Math.PI:0)+(r()-.5)*.6)),i=P([t.tan[0]*.5+n[0]*.8,.05+r()*.1,t.tan[2]*.5+n[2]*.8]),a=H(r,t.p,i,r.range(.7,1.4),Math.max(.008,t.r*.5),{segs:2,wobble:.3,up:0,taper:.5,pull:l.pull});d.branches.push({order:3,...a,phase:r()*D,ao:f}),_.push({p:a.pts[a.pts.length-1]})}}}for(let e of _){let t=Math.max(1,Math.round(4.2*n));for(let n=0;n<t;n++){let t=O(e.p,A(V(r),.8)),n=l.ell(t);if(n>1.12||t[1]<a-.5)continue;let o=I(1-(n-.55)/.45,0,1),s=l.shade(t),c=P(O(O(A(s,.45),[0,.9,0]),A(V(r),.45))),u=r.range(2.4,3.2);d.cards.push({c:t,axis:R(c),cardN:c,shadeN:s,w:u,h:u,tone:r(),seed:r(),depth:o,hFrac:I(t[1]/i,0,1),phase:r()*D,crossed:!1})}}G(d.cards,r),d.blobs.push({c,r:[s*.86,o*.84,s*.86],tone:.5,depth:.7,hFrac:.7,phase:0});for(let e=0;e<9;e++){let e=P([(r()-.5)*2,(r()-.3)*1.3,(r()-.5)*2]),t=r.range(.38,.48),n=[c[0]+e[0]*s*.6,c[1]+e[1]*o*.6,c[2]+e[2]*s*.6];n[1]<a+1&&(n[1]=a+1),d.blobs.push({c:n,r:[s*t,o*t*.9,s*t],tone:r(),depth:.15,hFrac:I(n[1]/i,0,1),phase:r()*6})}return d}function ue(t,n,r={}){let i=e(71+t*523),a=[14,15.5,17,18.5][t%4]*i.range(.95,1.05),o=a*i.range(.16,.21),s=(a-o)/1.75*(r.rv??1),c=a*i.range(.6,.68)*(r.rh??1),l=[(i()-.5)*1,o+s*.95,(i()-.5)*1],u=W(l,c,s),d=a*i.range(.026,.032),f={kind:r.kind??`beechSolo`,variant:t,height:a,crownR:c,trunkR:d,clear:o,branches:[],cards:[],blobs:[],crown:u},p=e=>I(.4+.6*u.ell(e),.32,1),m=H(i,[0,-.3,0],P([(i()-.5)*.06,1,(i()-.5)*.06]),a*.62,d,{segs:12,wobble:.05,up:.04,taper:.22});f.branches.push({order:0,...m,phase:0,ao:e=>e[1]<o?.62+.38*I(e[1]/3,0,1):p(e),flare:{h:.9,amp:.5,phase:i()*6}});let h=[],g=6+Math.floor(i()*3),_=i()*D;for(let e=0;e<g;e++){let t=U(m,F(o/(a*.62),.95,(e+i()*.6)/g));_+=B+(i()-.5)*.5;let n=F(1.2,.6,e/g)+(i()-.5)*.2,r=P(O(A([Math.cos(_),0,Math.sin(_)],Math.sin(n)),[0,Math.cos(n),0])),s=Math.max(2.2,u.toSurface(t.p,r)),c={order:1,...H(i,t.p,r,s*i.range(.86,.97),Math.max(.06,t.r*i.range(.55,.68)),{segs:9,wobble:.07,up:.02,sag:.03,curl:.3,taper:.2,pull:u.pull}),phase:i()*D,ao:p};f.branches.push(c),h.push(c)}let v=[];for(let e of h){let t=Math.round((8+i()*3)*Math.max(.6,n));for(let r=0;r<t;r++){let a=U(e,F(.25,.97,(r+i()*.6)/t));if(u.ell(a.p)>1.02)continue;let o=P(L(R(a.tan),a.tan,(r%2?Math.PI:0)+(i()-.5)*.7)),s=P(O(A(a.tan,.55),A(o,.85)));s=P([s[0],s[1]*.35+.05,s[2]]);let c=u.toSurface(a.p,s);if(c<.8)continue;let l=H(i,a.p,s,c*i.range(.6,.85),Math.max(.02,a.r*.45),{segs:6,wobble:.1,up:0,sag:.06,taper:.28,pull:u.pull}),d={order:2,...l,phase:i()*D,ao:p};f.branches.push(d),v.push({p:l.pts[l.pts.length-1]});let m=Math.round((3+i()*2)*n);for(let e=0;e<m;e++){let t=U(d,F(.3,1,(e+i()*.5)/m)),n=P(L(R(t.tan),t.tan,(e%2?Math.PI:0)+(i()-.5)*.6)),r=P([t.tan[0]*.5+n[0]*.8,.05+i()*.1,t.tan[2]*.5+n[2]*.8]),a=H(i,t.p,r,i.range(.7,1.4),Math.max(.008,t.r*.5),{segs:2,wobble:.3,up:0,taper:.5,pull:u.pull});f.branches.push({order:3,...a,phase:i()*D,ao:p}),v.push({p:a.pts[a.pts.length-1]})}}}for(let e of v){let t=Math.max(1,Math.round(5.6*n));for(let n=0;n<t;n++){let t=O(e.p,A(V(i),.8)),n=u.ell(t);if(n>1.12||t[1]<o-.5)continue;let r=I(1-(n-.55)/.45,0,1),s=u.shade(t),c=P(O(O(A(s,.45),[0,.9,0]),A(V(i),.45))),l=i.range(2.6,3.4);f.cards.push({c:t,axis:R(c),cardN:c,shadeN:s,w:l,h:l,tone:i(),seed:i(),depth:r,hFrac:I(t[1]/a,0,1),phase:i()*D,crossed:!1})}}G(f.cards,i),f.blobs.push({c:l,r:[c*.86,s*.84,c*.86],tone:.5,depth:.7,hFrac:.7,phase:0});for(let e=0;e<9;e++){let e=P([(i()-.5)*2,(i()-.3)*1.3,(i()-.5)*2]),t=i.range(.38,.48),n=[l[0]+e[0]*c*.6,l[1]+e[1]*s*.6,l[2]+e[2]*c*.6];n[1]<o+1&&(n[1]=o+1),f.blobs.push({c:n,r:[c*t,s*t*.9,c*t],tone:i(),depth:.15,hFrac:I(n[1]/a,0,1),phase:i()*6})}return f}function de(t,n){let r=e(61+t*467),i=[3.2,4,4.8,5.6][t%4]*r.range(.95,1.05),a=i*r.range(.5,.6),o=i*.5,s=[(r()-.5)*.4,i-o,(r()-.5)*.4],c=W(s,a,o),l={kind:`hazel`,variant:t,height:i,crownR:a,trunkR:.06,clear:.3,branches:[],cards:[],blobs:[],crown:c},u=e=>I(.35+.65*c.ell(e),.3,1),d=[],f=6+Math.floor(r()*5),p=r()*D;for(let e=0;e<f;e++){p+=B+(r()-.5)*.4;let e=.05+r()*.2,t=[Math.cos(p)*e,-.1,Math.sin(p)*e],i=.2+r()*.45,a=P(O(A([Math.cos(p),0,Math.sin(p)],Math.sin(i)),[0,Math.cos(i),0])),o=H(r,t,a,Math.max(1.2,c.toSurface(t,a))*r.range(.8,.95),r.range(.022,.045),{segs:6,wobble:.12,up:0,sag:.05,taper:.35,pull:c.pull}),s={order:1,...o,phase:r()*D,ao:u};l.branches.push(s),d.push({p:o.pts[o.pts.length-1]});let f=Math.round((4+r()*3)*Math.max(.6,n));for(let e=0;e<f;e++){let t=U(s,F(.3,.95,(e+r()*.5)/f)),n=L(R(t.tan),t.tan,r()*D),i=P(O(A(t.tan,.5),A(n,.85))),a=H(r,t.p,i,r.range(.4,.9),Math.max(.008,t.r*.5),{segs:2,wobble:.3,up:.02,taper:.5,pull:c.pull});l.branches.push({order:2,...a,phase:r()*D,ao:u}),d.push({p:a.pts[a.pts.length-1]})}}for(let e of d){let t=Math.max(1,Math.round(4.6*n));for(let n=0;n<t;n++){let t=O(e.p,A(V(r),.45)),n=c.ell(t);if(n>1.12||t[1]<.15)continue;let a=I(1-(n-.5)/.5,0,1),o=c.shade(t),s=P(O(O(o,[0,.4,0]),A(V(r),.6))),u=r.range(.9,1.3);l.cards.push({c:t,axis:R(s),cardN:s,shadeN:o,w:u,h:u,tone:r(),seed:r(),depth:a,hFrac:I(t[1]/i,0,1),phase:r()*D,crossed:!1})}}G(l.cards,r),l.blobs.push({c:s,r:[a*.86,o*.84,a*.86],tone:.5,depth:.7,hFrac:.6,phase:0});for(let e=0;e<6;e++){let e=P([(r()-.5)*2,(r()-.2)*1.2,(r()-.5)*2]),t=r.range(.38,.5),n=[s[0]+e[0]*a*.55,Math.max(o*.5,s[1]+e[1]*o*.55),s[2]+e[2]*a*.55];l.blobs.push({c:n,r:[a*t,o*t,a*t],tone:r(),depth:.15,hFrac:I(n[1]/i,0,1),phase:r()*6})}return l}function fe(t,n){let r=e(83+t*521),i=[7.6,8.2,7.9,8.5][t%4]*r.range(.96,1.04),a=i*r.range(.5,.58),o=[0,a,0],s=W(o,i,a),c=[],l=3+t%3;for(let e=0;e<l;e++){let t=e/l*D+r()*.8,n=e===0?0:r.range(.35,.5),o=e===0?.68:r.range(.45,.6);c.push(W([Math.cos(t)*i*n,a*(e===0?1.05:r.range(.75,1.15)),Math.sin(t)*i*n],i*o,a*o*r.range(1.05,1.3)))}let u=e=>Math.min(...c.map(t=>t.ell(e))),d=e=>{let t=c[0];for(let n of c)n.ell(e)<t.ell(e)&&(t=n);return t.shade(e)},f=[-i*1.12,a*2.05,(r()-.5)*i*.3],p=f[1],m={kind:`tuft`,variant:t,height:p,crownR:i,trunkR:.3,clear:0,branches:[],cards:[],blobs:[],crown:s},h=e=>I(.4+.6*s.ell(e),.32,1),g=H(r,f,P([.85,-.55,0]),i*1.55,.32,{segs:9,wobble:.06,up:.02,sag:.05,curl:.2,taper:.25});m.branches.push({order:1,...g,phase:r()*D,ao:h});let _=[],v=Math.round((12+r()*4)*Math.max(.6,n));for(let e=0;e<v;e++){let t=U(g,F(.3,.98,(e+r()*.6)/v)),i=e*B+r()*.6,a=P([Math.cos(i),-.15+r()*.3,Math.sin(i)]);a=P(O(a,A(t.tan,.35)));let o=Math.max(1.2,s.toSurface(t.p,a)),c=H(r,t.p,a,o*r.range(.7,.92),Math.max(.03,t.r*.45),{segs:6,wobble:.12,up:0,sag:.12,taper:.28,pull:s.pull}),l={order:2,...c,phase:r()*D,ao:h};m.branches.push(l),_.push({p:c.pts[c.pts.length-1]});let u=Math.round((4+r()*2)*n);for(let e=0;e<u;e++){let t=U(l,F(.25,1,(e+r()*.5)/u)),n=P(L(R(t.tan),t.tan,(e%2?Math.PI:0)+(r()-.5)*.6)),i=P([t.tan[0]*.5+n[0]*.7,-.25-r()*.35,t.tan[2]*.5+n[2]*.7]),a=H(r,t.p,i,r.range(.9,1.8),Math.max(.008,t.r*.5),{segs:2,wobble:.3,up:-.05,taper:.5});m.branches.push({order:3,...a,phase:r()*D,ao:h}),_.push({p:a.pts[a.pts.length-1]}),_.push({p:U(a,.5).p})}}for(let e of _){let t=Math.max(1,Math.round(5*n));for(let n=0;n<t;n++){let t=O(e.p,A(V(r),.9));if(u(t)>1.1)continue;let n=I(1-(s.ell(t)-.55)/.45,0,1),i=P(O(A(s.shade(t),.65),A(d(t),.35))),c=I((o[1]-t[1])/a,0,1),l=P(O(O(A(i,.45+.4*c),[0,.9-.55*c,0]),A(V(r),.45))),f=r.range(2,2.8);m.cards.push({c:t,axis:R(l),cardN:l,shadeN:i,w:f,h:f,tone:r(),seed:r(),depth:n,hFrac:I(t[1]/p,0,1),phase:r()*D,crossed:!1})}}G(m.cards,r);for(let e of c)m.blobs.push({c:e.c,r:[e.rh*.9,e.rv*.85,e.rh*.9],tone:r(),depth:.3,hFrac:I(e.c[1]/p,0,1),phase:r()*6});return m}function pe(t,n){let r=e(83+t*617),i=[7,8,9.2,10.5][t%4]*r.range(.96,1.04),a=i*r.range(.6,.72),o=i*r.range(.1,.125),s=[(r()-.5)*.12*i,i-o,(r()-.5)*.12*i],c=W(s,a,o),l=i*r.range(.022,.028),u=i*r.range(.34,.46),d={kind:`acacia`,variant:t,height:i,crownR:a,trunkR:l,clear:u,branches:[],cards:[],blobs:[],crown:c},f=e=>I(.45+.55*c.ell(e),.4,1),p=e=>t=>{if(c.ell(t)>1.5)return[0,0,0];let n=c.pull(t);return[n[0],n[1]+I((s[1]-t[1])/o,-1,1)*.35-e,n[2]]},m=H(r,[0,-.3,0],P([(r()-.5)*.22,1,(r()-.5)*.22]),u+.3,l,{segs:8,wobble:.09,up:.03,taper:.72,curl:.4});d.branches.push({order:0,...m,phase:0,ao:e=>.6+.4*I(e[1]/2,0,1),flare:{h:.4,amp:.35,phase:r()*6}});let h=m.pts[m.pts.length-1],g=m.rad[m.rad.length-1],_=[],v=3+Math.floor(r()*3),y=r()*D;for(let e=0;e<v;e++){y+=D/v+(r()-.5)*.7;let e=a*r.range(.4,.75),t=k([s[0]+Math.cos(y)*e,s[1]-o*.3,s[2]+Math.sin(y)*e],h),n=Math.hypot(t[0],t[1],t[2])+a*r.range(.15,.3),i={order:1,...H(r,h,P(t),n,g*Math.sqrt(1/v)*1.15,{segs:9,wobble:.1,up:0,curl:.5,taper:.22,pull:p(.3)}),phase:r()*D,ao:f};d.branches.push(i),_.push(i)}let b=[],x=p(0);for(let e of _){b.push({p:e.pts[e.pts.length-1]});let t=Math.round((6+r()*3)*Math.max(.6,n));for(let a=0;a<t;a++){let o=U(e,F(.42,.97,(a+r()*.6)/t)),l=P(L(R(o.tan),o.tan,(a%2?Math.PI:0)+(r()-.5)*.9)),u=c.ell(o.p)>1,p,m;if(u)p=P([o.tan[0]*.5+l[0]*.75,.55+r()*.25,o.tan[2]*.5+l[2]*.75]),m=(s[1]-o.p[1])*r.range(1.25,1.7)+.6;else{p=P([o.tan[0]*.5+l[0]*.85,.03+r()*.08,o.tan[2]*.5+l[2]*.85]);let e=c.toSurface(o.p,p);if(e<.7)continue;m=e*r.range(.6,.9)}let h=H(r,o.p,p,m,Math.max(.018,o.r*.5),{segs:6,wobble:.14,up:0,sag:.03,taper:.28,pull:x}),g={order:2,...h,phase:r()*D,ao:f};d.branches.push(g),b.push({p:h.pts[h.pts.length-1]});let _=Math.round((3+r()*2.5)*n);for(let e=0;e<_;e++){let t=U(g,F(.35,1,(e+r()*.5)/_));if(c.ell(t.p)>1.05)continue;let n=P(L(R(t.tan),t.tan,(e%2?Math.PI:0)+(r()-.5)*.8)),a=P([t.tan[0]*.5+n[0]*.8,.04+r()*.12,t.tan[2]*.5+n[2]*.8]),o=H(r,t.p,a,r.range(.5,1.2)*(i/9),Math.max(.007,t.r*.5),{segs:2,wobble:.3,up:0,taper:.5,pull:x});d.branches.push({order:3,...o,phase:r()*D,ao:f}),b.push({p:o.pts[o.pts.length-1]})}}}let S=i/9;for(let e of b){let t=Math.max(1,Math.round(3.6*n));for(let n=0;n<t;n++){let t=V(r),n=[e.p[0]+t[0]*.7*S,e.p[1]+t[1]*.3*S,e.p[2]+t[2]*.7*S],a=c.ell(n);if(a>1.18)continue;let o=I(1-(a-.5)/.5,0,1),s=c.shade(n),l=r()<.6?P(O([0,1,0],A(V(r),.4))):P(O(O(s,[0,.3,0]),A(V(r),.85))),u=r.range(1.25,1.7)*S;d.cards.push({c:n,axis:R(l),cardN:l,shadeN:s,w:u,h:u,tone:r(),seed:r(),depth:o,hFrac:I(n[1]/i,0,1),phase:r()*D,crossed:!1})}}G(d.cards,r),d.blobs.push({c:s,r:[a*.86,o*.85,a*.86],tone:.5,depth:.6,hFrac:.9,phase:0});for(let e=0;e<7;e++){let t=e/7*D+r()*.6,n=a*r.range(.45,.72),c=a*r.range(.28,.4),l=[s[0]+Math.cos(t)*n,s[1]+(r()-.35)*o*.6,s[2]+Math.sin(t)*n];d.blobs.push({c:l,r:[c,o*r.range(.65,.95),c],tone:r(),depth:.15,hFrac:I(l[1]/i,0,1),phase:r()*6})}return d}function G(e,t){for(let n=e.length-1;n>0;n--){let r=Math.floor(t()*(n+1));[e[n],e[r]]=[e[r],e[n]]}}var me=[{maxOrder:4,radialScale:1,subdiv:[3,2,1,1,1]},{maxOrder:2,radialScale:.55,subdiv:[2,1,1,1,1]},{maxOrder:1,radialScale:.4,subdiv:[1,1,1,1,1]}],he=[[10,28],[6,12],[4,8],[3,4],[3,3]],ge={cypress:{keep:.4,grow:1.4},plane:{keep:.4,grow:1.55},olive:{keep:.45,grow:1.4},beech:{keep:.4,grow:1.45},beechSolo:{keep:.4,grow:1.45},momiji:{keep:.4,grow:1.45},hazel:{keep:.45,grow:1.4},acacia:{keep:.5,grow:1.4},fir:{keep:.55,grow:1.3},tuft:{keep:.42,grow:1.4}};function _e(e,t){let n=me[t],r=new re;for(let i of e.branches){if(i.order>n.maxOrder)continue;let[a,o]=he[i.order];r.tube(i.pts,i.rad,{order:i.order,radial:[Math.max(3,Math.round(a*n.radialScale)),Math.max(3,Math.round(o*n.radialScale))],subdiv:n.subdiv[i.order],height:e.height,flute:t<2?i.flute:void 0,flare:i.flare,ao:i.ao,phase:i.phase})}return r.build()}function ve(e,t){let n=new ie;if(t===2&&e.cone){let t=e.cone;return n.cone(t.c,t.r,t.h,{segs:9,tiers:t.tiers,H:e.height,tone:.5,depth:.2,seed:e.variant*.37+.1}),{foliage:n.build(),blob:!0}}if(t===2){let t=e.kind===`beech`||e.kind===`beechSolo`||e.kind===`momiji`||e.kind===`hazel`?{segs:9,rings:6}:{segs:6,rings:4};for(let r of e.blobs)n.blob(r.c,r.r,{segs:t.segs,rings:t.rings,tone:r.tone,depth:r.depth,hFrac:r.hFrac,phase:r.phase,seed:r.tone});return{foliage:n.build(),blob:!0}}let r=ge[e.kind],i=t===0?e.cards:e.cards.slice(0,Math.ceil(e.cards.length*r.keep)),a=t===0?1:r.grow;for(let e of i)n.card(e.c,e.axis,e.cardN,e.shadeN,e.w*a,e.h*a,{tone:e.tone,seed:e.seed,depth:e.depth,hFrac:e.hFrac,phase:e.phase,crossed:t===0&&e.crossed});return{foliage:n.build(),blob:!1}}var ye={cypress:ae,plane:se,olive:ce,beech:le,beechSolo:ue,momiji:(e,t)=>ue(e,t,{kind:`momiji`,rv:.72,rh:1.12}),hazel:de,acacia:pe,fir:oe,tuft:fe},K=new Map;function be(e,t=0,{density:n=1}={}){let r=`${e}:${t}:${n}`;if(K.has(r))return K.get(r);let i=ye[e];if(!i)throw Error(`未知的樹種：${e}`);let a=Date.now(),o=i(t,n),s=[0,1,2].map(e=>{let t=_e(o,e),n=ve(o,e);return{bark:t,foliage:n.foliage,blob:n.blob}}),c={kind:e,variant:t,height:o.height,crownR:o.crownR,trunkR:o.trunkR,clear:o.clear,lods:s,stats:{ms:Date.now()-a,verts:s.map(e=>e.bark.position.length/3+e.foliage.position.length/3),tris:s.map(e=>(e.bark.index.length+e.foliage.index.length)/3),cards:o.cards.length}};return K.set(r,c),c}var q=512;function xe(e){return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var J=(e,t=1)=>`rgb(${Math.min(255,Math.round(e[0]*t))},${Math.min(255,Math.round(e[1]*t))},${Math.min(255,Math.round(e[2]*t))})`;function Se(e,t,n){let r=[62,84,38],i=[96,120,62],a=e=>1-Math.abs(((e*2.5/Math.PI+.5)%1+1)%1-.5)*2,o=e=>.99*(.36+.64*a(e))*(1-Math.min(1,Math.max(0,(Math.abs(e)-1.95)/.5))),s=(t,a,s,c,l,u)=>{let d=u?i:r;e.save(),e.translate(t,a),e.rotate(s),e.scale(c,c),e.beginPath();for(let t=0;t<=72;t++){let n=-Math.PI+t/72*Math.PI*2,r=o(n),i=r*Math.sin(n),a=r*Math.cos(n);t===0?e.moveTo(i,a):e.lineTo(i,a)}if(e.closePath(),e.fillStyle=n?`#fff`:J(d,l),e.fill(),!n){e.lineWidth=.05,e.strokeStyle=J(d,l*.72),e.stroke(),e.strokeStyle=J(d,l*1.35),e.lineWidth=.035;for(let t of[0,-1.257,1.257,-.63,.63])e.beginPath(),e.moveTo(0,0),e.lineTo(Math.sin(t)*o(t)*.82,Math.cos(t)*o(t)*.82),e.stroke()}e.restore()};for(let e=0;e<2;e++)for(let n=0;n<6;n++)for(let r=0;r<6;r++){let i=e?.5:0,a=e?.35:0,o=-1+(r+i)/5*2+(t()-.5)*.14,c=-1+(n+a)/5*2+(t()-.5)*.14;if(Math.hypot(o,c)>.9+.12*(t()-.5))continue;let l=.16+t()*.07,u=(.8+t()*.4)*(e?1.08:.82);s(o,c,t()*Math.PI*2,l,u,t()>.82)}}function Ce(e,t,n){let r=[66,82,56],i=[150,158,144],a=(t,a,o,s,c,l)=>{e.save(),e.translate(t,a),e.rotate(o),e.beginPath();for(let t=0;t<=10;t++){let n=-1+t/10*2,r=.15*Math.max(1-n*n,0)**.8*s;t===0?e.moveTo(r,n*s):e.lineTo(r,n*s)}for(let t=10;t>=0;t--){let n=-1+t/10*2;e.lineTo(-.15*Math.max(1-n*n,0)**.8*s,n*s)}e.closePath(),e.fillStyle=n?`#fff`:J(c?i:r,l),e.fill(),!n&&!c&&(e.strokeStyle=J(r,l*1.3),e.lineWidth=.012,e.beginPath(),e.moveTo(0,-s*.9),e.lineTo(0,s*.9),e.stroke()),e.restore()};for(let e=0;e<3;e++)for(let n=0;n<18;n++)for(let r=0;r<18;r++){let i=-1+(r+e*.31)/17*2+(t()-.5)*.16,o=-1+(n+e*.47)/17*2+(t()-.5)*.16;Math.hypot(i,o)>.93+.1*(t()-.5)||a(i,o,t()*Math.PI*2,.06+t()*.035,t()>.5,.8+t()*.4)}}function we(e,t,n){let r=[20,34,24],i=[33,54,34],a=e=>.95*(1-e**2.4)*Math.min(1,e/.1);e.lineCap=`round`;for(let[t,n,r,i]of[[0,0,0,.95],[-.42,-.15,.55,.62],[.42,-.1,-.55,.62]])e.save(),e.translate(t,n),e.rotate(r),e.scale(i,i),o(),e.restore();function o(){e.strokeStyle=n?`#fff`:J([52,40,30],1),e.lineWidth=.05,e.beginPath(),e.moveTo(0,-.97),e.lineTo(0,.95),e.stroke();for(let o=0;o<26;o++){let s=o/26+.01,c=-.95+s*1.9,l=a(s)*(.85+.3*t());for(let a of[-1,1]){let o=a*l,u=c+l*.7,d=t();e.strokeStyle=n?`#fff`:J(d>.5?i:r,.8+.5*t()),e.lineWidth=.075*(1-s*.5),e.beginPath(),e.moveTo(0,c),e.quadraticCurveTo(o*.5,c+l*.2,o,u),e.stroke();for(let s=1;s<=4;s++){let l=s/5,d=o*l*.9,f=c+(u-c)*l*.8;e.lineWidth=.05,e.strokeStyle=n?`#fff`:J(t()>.5?i:r,.8+.5*t()),e.beginPath(),e.moveTo(d,f),e.lineTo(d+a*.06,f+.17*(1-l*.5)),e.stroke()}}}}}function Te(e,t,n){let r=[46,72,30],i=[86,112,54],a=(t,a,o,s,c,l)=>{e.save(),e.translate(t,a),e.rotate(o);let u=s*.56;e.beginPath();for(let t=0;t<=18;t++){let n=t/18,r=-s+n*2*s,i=u*Math.sin(Math.PI*n**.85)**.9*(1+.05*Math.sin(n*40));t===0?e.moveTo(i,r):e.lineTo(i,r)}for(let t=18;t>=0;t--){let n=t/18,r=-s+n*2*s,i=u*Math.sin(Math.PI*n**.85)**.9*(1+.05*Math.sin(n*40+1));e.lineTo(-i,r)}if(e.closePath(),e.fillStyle=n?`#fff`:J(l?i:r,c),e.fill(),!n){e.strokeStyle=J(r,c*1.4),e.lineWidth=s*.06,e.beginPath(),e.moveTo(0,-s*.95),e.lineTo(0,s*.9),e.stroke(),e.lineWidth=s*.035;for(let t=1;t<=7;t++){let n=-s*.8+t/8*s*1.6,r=(n+s)/(2*s),i=u*Math.sin(Math.PI*r**.85)**.9*.85;e.beginPath(),e.moveTo(0,n),e.lineTo(i,n+s*.22),e.moveTo(0,n),e.lineTo(-i,n+s*.22),e.stroke()}}e.restore()},o=8+Math.floor(t()*3);for(let r=0;r<o;r++){let i=r/o*Math.PI*2+t()*.8,s=.05+t()*.45,c=Math.cos(i)*s*.4,l=Math.sin(i)*s*.4,u=i+(t()-.5)*.6,d=9+Math.floor(t()*4),f=(.85-s*.4)/d;n||(e.strokeStyle=J([60,44,30],1),e.lineWidth=.018);for(let i=0;i<d;i++){let o=u+(i%2?1:-1)*.25*.5,s=c+Math.cos(o)*f,p=l+Math.sin(o)*f;n||(e.beginPath(),e.moveTo(c,l),e.lineTo(s,p),e.stroke());let m=u+(i%2?1:-1)*(.75+t()*.35),h=(.1+t()*.035)*(1-i/d*.3),g=s+Math.cos(m)*h*.95,_=p+Math.sin(m)*h*.95;Math.hypot(g,_)<.92&&a(g,_,m-Math.PI/2,h,(.78+t()*.42)*(r%2?1.06:.9),t()>.85),c=s,l=p}}}function Ee(e,t,n){let r=[52,80,34],i=[92,118,60],a=(t,a,o,s,c,l)=>{e.save(),e.translate(t,a),e.rotate(o);let u=s*.8;e.beginPath();for(let t=1;t>=-1;t-=2)for(let n=0;n<=28;n++){let r=t>0?n/28:1-n/28,i=-s+r*2*s,a=u*Math.sin(Math.PI*r**.75)**.75*(1+.07*Math.abs(Math.sin(r*46))+.03*Math.sin(r*90));n===0&&t>0?e.moveTo(a*t,i):e.lineTo(a*t,i)}if(e.closePath(),e.fillStyle=n?`#fff`:J(l?i:r,c),e.fill(),!n){e.strokeStyle=J(r,c*1.35),e.lineWidth=s*.05,e.beginPath(),e.moveTo(0,-s*.95),e.lineTo(0,s*.85);for(let t=1;t<=6;t++){let n=-s*.75+t/7*s*1.5;e.moveTo(0,n),e.lineTo(u*.75,n+s*.25),e.moveTo(0,n),e.lineTo(-u*.75,n+s*.25)}e.stroke()}e.restore()},o=6+Math.floor(t()*3);for(let r=0;r<o;r++){let i=r/o*Math.PI*2+t()*.7,s=Math.cos(i)*.08,c=Math.sin(i)*.08,l=6+Math.floor(t()*3),u=.8/l;n||(e.strokeStyle=J([70,52,36],1),e.lineWidth=.02);for(let o=0;o<l;o++){let d=i+(o%2?.2:-.2),f=s+Math.cos(d)*u,p=c+Math.sin(d)*u;n||(e.beginPath(),e.moveTo(s,c),e.lineTo(f,p),e.stroke());let m=i+(o%2?1:-1)*(.8+t()*.4),h=(.12+t()*.04)*(1-o/l*.3),g=f+Math.cos(m)*h,_=p+Math.sin(m)*h;Math.hypot(g,_)<.9&&a(g,_,m-Math.PI/2,h,(.8+t()*.4)*(r%2?1.05:.9),t()>.85),s=f,c=p}}}function De(e,t,n){let r=[56,63,36],i=[80,81,47],a=[74,62,44];e.lineCap=`round`;let o=(a,o,s,c,l)=>{let u=Math.max(5,Math.round(c/.021)),d=Math.cos(s),f=Math.sin(s),p=t()>.72?i:r;n||(e.strokeStyle=J(p,l*.8),e.lineWidth=.006,e.beginPath(),e.moveTo(a,o),e.lineTo(a+d*c,o+f*c),e.stroke());for(let r=1;r<=u;r++){let i=r/u,m=a+d*c*i,h=o+f*c*i,g=.034*(.55+.45*Math.sin(Math.PI*Math.min(1,i*1.15)))*(.85+.3*t());for(let r of[-1,1]){if(t()<.06)continue;let i=s+r*(1.05+.25*t());e.strokeStyle=n?`#fff`:J(p,l*(.85+.3*t())),e.lineWidth=.0125,e.beginPath(),e.moveTo(m,h),e.lineTo(m+Math.cos(i)*g,h+Math.sin(i)*g),e.stroke()}}},s=(r,i,s,c,l)=>{let u=4+Math.floor(t()*4),d=Math.cos(s),f=Math.sin(s);e.strokeStyle=n?`#fff`:J(a,1),e.lineWidth=.011,e.beginPath(),e.moveTo(r,i),e.lineTo(r+d*c,i+f*c),e.stroke();for(let e=0;e<u;e++){let n=(e+.7)/(u+.2),a=r+d*c*n,p=i+f*c*n,m=c*(.36+.2*Math.sin(Math.PI*n))*(.85+.3*t());for(let e of[-1,1])o(a,p,s+e*(.85+.25*t()),m,l)}o(r+d*c,i+f*c,s+(t()-.5)*.3,c*.36,l)},c=6+Math.floor(t()*3);for(let r=0;r<c;r++){let i=r/c*Math.PI*2+t()*.7,o=Math.cos(i)*.04,l=Math.sin(i)*.04,u=4+Math.floor(t()*2),d=(.56+.14*t())/u,f=r%2?1.08:.88;for(let r=0;r<u;r++){let c=i+(r%2?.22:-.22)+(t()-.5)*.2,u=o+Math.cos(c)*d,p=l+Math.sin(c)*d;e.strokeStyle=n?`#fff`:J(a,.9),e.lineWidth=.016,e.beginPath(),e.moveTo(o,l),e.lineTo(u,p),e.stroke();let m=i+(r%2?1:-1)*(.7+.5*t()),h=.2+.09*t();Math.hypot(u+Math.cos(m)*h,p+Math.sin(m)*h)<.9&&s(u,p,m,h,f*(.85+.3*t())),o=u,l=p}s(o,l,i+(t()-.5)*.4,.2,f)}}var Oe={plane:Se,olive:Ce,cypress:we,beech:Te,hazel:Ee,acacia:De},ke={plane:[70,92,44],olive:[100,112,90],cypress:[26,42,29],beech:[48,72,32],hazel:[54,80,36],acacia:[58,65,38]},Y={};function Ae(e){if(Y[e])return Y[e];let n=q*2,i=t=>{let r=document.createElement(`canvas`);r.width=n,r.height=n;let i=r.getContext(`2d`,{willReadFrequently:!0});i.fillStyle=t?`#000`:J(ke[e]),i.fillRect(0,0,n,n);for(let n=0;n<4;n++){let r=n%2*q,a=Math.floor(n/2)*q;i.save(),i.beginPath(),i.rect(r,a,q,q),i.clip(),i.translate(r+q/2,a+q/2),i.scale(q/2,-256),Oe[e](i,xe(1e3+n*77+e.length*13),t),i.restore()}return i.getImageData(0,0,n,n).data},a=i(!1),o=i(!0),s=new Uint8Array(n*n*4);for(let e=0;e<n;e++){let t=(1023-e)*n*4,r=e*n*4;for(let e=0;e<n;e++)s[r+e*4]=a[t+e*4],s[r+e*4+1]=a[t+e*4+1],s[r+e*4+2]=a[t+e*4+2],s[r+e*4+3]=o[t+e*4]}let c=new r(s,n,n,p,f);return c.colorSpace=_,c.generateMipmaps=!0,c.minFilter=y,c.magFilter=t,c.wrapS=c.wrapT=h,c.anisotropy=4,c.needsUpdate=!0,Y[e]=c,c}var je=`
uniform vec4 uTreK;
uniform vec4 uTreK2;
`,Me=`
vec3 treForestTint(float s) {
    vec3 t = mix(vec3(0.88, 0.94, 0.97), vec3(1.1, 1.05, 1.02), s);
    // about one tree in seven is a paler yellow-green
    return mix(t, vec3(1.4, 1.2, 1.3), step(0.86, s) * 0.5);
}
// forest season colour (kit/uniforms.js uSeason*): the backdrop crowns use the same formula (kit/backdrop.js bdfSeason)
uniform vec3 uSeasonA;
uniform vec3 uSeasonB;
uniform vec3 uSeasonEver;
uniform vec4 uSeasonSnow;
vec3 treSeason(vec3 alb, float s, float rootY, float up) {
    float ever = smoothstep(uSeasonSnow.x, uSeasonSnow.y, rootY);
    vec3 c = alb * mix(mix(uSeasonA, uSeasonB, smoothstep(0.45, 1.0, fract(s * 7.13))), uSeasonEver, ever);
    return mix(c, vec3(0.6, 0.64, 0.7), ever * uSeasonSnow.z * smoothstep(0.1, 0.7, up));
}
// the other kinds (cypress as the snow-line conifer on floor 9): only the snow on the upward leaves, no season colour
vec3 treSnowOnly(vec3 alb, float rootY, float up, float k) {
    float ever = smoothstep(uSeasonSnow.x, uSeasonSnow.y, rootY);
    return mix(alb, vec3(0.6, 0.64, 0.7), clamp(ever * uSeasonSnow.z * k * smoothstep(0.1, 0.7, up), 0.0, 1.0));
}
`,Ne=`
#ifdef TRE_FADE
varying float vTreFade;
uniform float uTreFadeMode;
float treDither(vec2 p) {
    vec2 a = floor(p);
    vec2 h = floor(a * 0.5);
    return fract(dot(a, vec2(0.5, a.y * 0.75))) + fract(dot(h, vec2(0.5, h.y * 0.75))) * 0.25 + 0.03125;
}
void treFadeClip() {
#ifndef SHADOW_PASS
    float b = treDither(gl_FragCoord.xy);
    if ((b < vTreFade) != (uTreFadeMode > 0.5)) discard;
#endif
}
#endif
`,Pe=`
#ifdef TRE_FADE
uniform vec2 uTreFade; // horizontal distance band of the cross-fade (m)
varying float vTreFade;
#endif
`,Fe=`
#ifndef SHADOW_PASS
${T}
varying float vTreCs;
#endif
`,Ie=`
#ifndef SHADOW_PASS
varying float vTreCs;
#endif
`,Le=`
uniform float uTime;
uniform vec4 uWind;
uniform float uSway; // metres of tip displacement at wind 1 for a unit-scale tree
// per-instance data packed in the bottom row of instanceMatrix
vec3 instTint() { return vec3(instanceMatrix[0].w, instanceMatrix[1].w, instanceMatrix[2].w); }
vec3 instPos() { return instanceMatrix[3].xyz; }
mat3 instRot() { return mat3(instanceMatrix); }
${E}
// whole-tree sway with the weather (kit/weather.js, wave 9C), grows with height^2 (stiff trunk, free crown):
// a steady lean with the local wind wl = wthWind(root) (gust fronts roll in from upwind), plus the crown swinging at the
// tree's own rhythm (along and a little across the wind) by an amount that grows faster than the wind; the tau clock
// (uWthGust.w) runs faster in strong wind. At wind 0.5 this is close to the pre-9C sway.
vec2 treeLean(vec3 base, float hFrac, float scale, float phase, float wl) {
    vec2 wf = wthField(base.xz, 0.6);
    // above wind ~0.6 the crown gives way more and more (windy weather: clearly swaying)
    float k = hFrac * hFrac * uSway * scale * (1.0 + max(wl - 0.6, 0.0) * 0.8);
    float tau = uWthGust.w;
    float sw = sin(tau * 0.9 + phase * 6.2832);
    float sw2 = sin(tau * 1.9 + phase * 11.0);
    float s = (0.3 + 0.7 * wf.x) * wl + (0.1 + 0.6 * wl * wl) * wl * sw + 0.2 * wl * wl * sw2;
    vec2 across = vec2(-uWind.y, uWind.x) * (0.22 * wl * wl * sin(tau * 1.3 + phase * 9.0));
    return (uWind.xy * s + across) * k;
}
`,Re=`
attribute vec4 aBark;
attribute vec4 aBark2;
${b}
${Le}
${Pe}
${Fe}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vBark;
varying vec4 vBark2;
varying vec3 vTint;
void main() {
    mat3 R = instRot();
    vec3 T = instPos();
    vec3 tint = instTint();
    float sc = length(R[1]);
    vec3 wp = R * position + T;
    wp.xz += treeLean(T, aBark2.y, sc, tint.y, wthWind(T.xz));
    vWorldPos = wp;
#ifndef SHADOW_PASS
    vTreCs = wthCsDark(T);
#endif
    vNormal = normalize(R * normal);
    vBark = aBark;
    vBark2 = aBark2;
    vTint = tint;
#ifdef TRE_FADE
    vTreFade = smoothstep(uTreFade.x, uTreFade.y, length(cameraPosition.xz - T.xz));
#endif
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`,ze=`
${b}
${g}
${l}
${Ne}
${je}
${Ie}
uniform int uTreKind;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vBark;
varying vec4 vBark2;
varying vec3 vTint;

float vnoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    float a = hash13(i);
    float b = hash13(i + vec3(1, 0, 0));
    float c = hash13(i + vec3(0, 1, 0));
    float d = hash13(i + vec3(1, 1, 0));
    float e = hash13(i + vec3(0, 0, 1));
    float f1 = hash13(i + vec3(1, 0, 1));
    float g = hash13(i + vec3(0, 1, 1));
    float h = hash13(i + vec3(1, 1, 1));
    return mix(mix(mix(a, b, u.x), mix(c, d, u.x), u.y), mix(mix(e, f1, u.x), mix(g, h, u.x), u.y), u.z);
}

void main() {
#ifdef TRE_FADE
    treFadeClip();
#endif
#ifdef SHADOW_PASS
    gl_FragColor = vec4(1.0);
#else
    float ang = vBark.x;
    float v = vBark.y;
    float r = max(vBark.z, 0.002);
    float order = vBark.w;
    // seamless coordinates on the cylinder (metres); the instance seed shifts the pattern so copies differ
    vec3 cyl = vec3(cos(ang) * r, sin(ang) * r, v) + vTint.x * 37.0;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float dist = length(cameraPosition - vWorldPos);
    float detail = 1.0 - smoothstep(10.0, 40.0, dist);
    vec3 alb;
    float h = 0.0;

    if (uTreKind == 1) {
    // plane tree: smooth grey-olive bark that sheds in plates, leaving cream / pale olive / grey-brown patches
    float cell = vnoise3(cyl * vec3(2.6, 2.6, 1.6));
    float cell2 = vnoise3(cyl * vec3(5.5, 5.5, 3.4) + 9.0);
    float m = cell * 0.65 + cell2 * 0.35;
    vec3 grey = vec3(0.105, 0.105, 0.088);
    vec3 cream = vec3(0.34, 0.33, 0.255);
    vec3 olive = vec3(0.13, 0.135, 0.085);
    vec3 brown = vec3(0.17, 0.135, 0.1);
    alb = mix(grey, olive, smoothstep(0.35, 0.5, m));
    alb = mix(alb, cream, smoothstep(0.52, 0.6, m));
    alb = mix(alb, brown, smoothstep(0.66, 0.74, m) * 0.9);
    // dark thin edges where plates have flaked
    float edge = 1.0 - smoothstep(0.0, 0.025, abs(m - 0.56));
    alb *= 1.0 - 0.4 * edge * detail;
    h += (smoothstep(0.52, 0.6, m) - 0.5) * 0.8 + edge * -0.4;
    alb *= mix(0.9, 1.08, vnoise3(cyl * 22.0));
    // young twigs are smooth olive-brown
    alb = mix(alb, vec3(0.1, 0.085, 0.05), smoothstep(2.5, 3.5, order));
    float wet = clamp(0.5 - 0.5 * N.z, 0.0, 1.0);
    alb = mix(alb, vec3(0.06, 0.09, 0.035), smoothstep(0.55, 0.8, vnoise3(cyl * 1.8 + 5.0) + wet * 0.3 - 0.1) * 0.5 * step(order, 1.5));
    } else if (uTreKind == 2) {
    // olive: grey-brown bark, deeply fissured and twisted, pale lichen, dark cavities
    float fis = vnoise(vec2(ang * r * 11.0 + v * 2.6, v * 3.0) + vTint.x * 17.0);
    float fis2 = vnoise(vec2(ang * r * 28.0 - v * 5.0, v * 9.0));
    float ridge = smoothstep(0.35, 0.65, fis) * 0.7 + fis2 * 0.3;
    alb = mix(vec3(0.05, 0.042, 0.036), vec3(0.17, 0.15, 0.125), ridge);
    float lich = smoothstep(0.64, 0.78, vnoise3(cyl * 6.0 + 4.0));
    alb = mix(alb, vec3(0.2, 0.21, 0.16), lich * 0.5 * detail);
    h += ridge * 1.2 + lich * 0.3;
    alb = mix(alb, vec3(0.08, 0.07, 0.05), smoothstep(2.5, 3.5, order));
    float low = 1.0 - smoothstep(0.0, 0.7, vBark.y);
    alb = mix(alb, vec3(0.045, 0.07, 0.025), smoothstep(0.5, 0.75, vnoise3(cyl * 3.0 + 2.0)) * 0.5 * low * step(order, 0.5));
    } else if (uTreKind == 3) {
    // beech: smooth silver-grey bark (never fissured), soft darker mottling, faint horizontal lenticels,
    // rain streaks running down, green algae on the damp (north) side, moss at the foot
    float mott = vnoise3(cyl * vec3(1.6, 1.6, 0.7)) * 0.6 + vnoise3(cyl * vec3(4.5, 4.5, 2.2) + 3.0) * 0.4;
    alb = mix(vec3(0.085, 0.085, 0.078), vec3(0.165, 0.16, 0.145), mott);
    float streak = vnoise(vec2(ang * r * 6.0 + vTint.x * 11.0, v * 0.22));
    alb *= mix(1.0, 0.7, smoothstep(0.55, 0.82, streak));
    float lent = smoothstep(0.8, 0.95, vnoise(vec2(ang * r * 16.0, v * 36.0)));
    alb *= 1.0 - 0.28 * lent * detail;
    h += mott * 0.3 - lent * 0.5;
    float damp = clamp(0.5 - 0.5 * N.z, 0.0, 1.0);
    alb = mix(alb, vec3(0.055, 0.08, 0.032), smoothstep(0.5, 0.85, vnoise3(cyl * 1.3 + 7.0) * 0.7 + damp * 0.45) * 0.6 * step(order, 1.5));
    alb = mix(alb, vec3(0.085, 0.075, 0.06), smoothstep(2.5, 3.5, order));
    float mossFoot = 1.0 - smoothstep(0.0, 1.4, v);
    alb = mix(alb, vec3(0.035, 0.05, 0.018), mossFoot * 0.65 * step(order, 0.5));
    } else if (uTreKind == 4) {
    // forest-edge shrub: smooth grey-brown stems with pale lenticels
    float hz = vnoise(vec2(ang * r * 9.0, v * 2.0) + vTint.x * 7.0);
    alb = mix(vec3(0.07, 0.06, 0.045), vec3(0.14, 0.12, 0.09), hz);
    float hl = smoothstep(0.82, 0.95, vnoise(vec2(ang * r * 30.0, v * 25.0)));
    alb = mix(alb, vec3(0.2, 0.19, 0.16), hl * 0.6 * detail);
    h += hz * 0.4 + hl * 0.3;
    } else {
    // cypress: reddish grey-brown fibrous bark in long vertical strips
    float strip = vnoise(vec2(ang * r * 15.0, v * 1.2) + vTint.x * 13.0);
    float strip2 = vnoise(vec2(ang * r * 40.0, v * 3.5));
    alb = mix(vec3(0.07, 0.05, 0.04), vec3(0.17, 0.125, 0.1), strip * 0.7 + strip2 * 0.3);
    h += strip * 0.8 + strip2 * 0.3;
    alb = mix(alb, vec3(0.06, 0.05, 0.035), smoothstep(0.5, 2.5, order));
    }

    // bump from the pattern (screen-space derivatives)
    vec3 dpdx = dFdx(vWorldPos);
    vec3 dpdy = dFdy(vWorldPos);
    float hx = dFdx(h);
    float hy = dFdy(h);
    vec3 r1 = cross(dpdy, N);
    vec3 r2 = cross(N, dpdx);
    float det = dot(dpdx, r1);
    vec3 Nb = N;
    if (abs(det) > 1e-12) {
        vec3 grad = sign(det) * (hx * r1 + hy * r2);
        Nb = normalize(abs(det) * N - grad * 0.01 * detail);
    }
    alb *= vTint.z;
    vec3 L = uSunDir;
    float nl = dot(Nb, L);
    float vis = sunShadow(vWorldPos, N * 1.0, 1.0);
    vis *= 1.0 - vTreCs; // 11F: per-point cloud shadow (exactly 1.0 in clear weather)
    // forest trees: the trunk under the canopy is shaded by the neighbouring crowns (beyond the shadow map too)
    vis *= mix(1.0, mix(0.4, 1.0, smoothstep(0.22, 0.42, vBark2.y)), uTreK2.z);
    float diff = clamp(nl * 0.8 + 0.2, 0.0, 1.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(Nb, H), 0.0), 28.0) * 0.04;
    float ao = vBark2.x;
    // trunk base: dirt and shade at the foot
    float foot = smoothstep(0.0, 0.6, vBark.y) * 0.4 + 0.6;
    ao *= mix(1.0, foot, step(order, 0.5));
    vec3 col = alb * (uSunColor * diff * vis + ambientLight(Nb) * ao) + uSunColor * spec * vis;
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColor(col), 1.0);
#endif
}
`,Be=`
${je}
attribute vec3 aCorner;
attribute vec4 aCard;
attribute vec4 aLeaf;
${b}
${Le}
${Pe}
${Fe}
#if defined(BLOB) && !defined(SHADOW_PASS)
varying vec3 vTreObj;
#endif
#ifndef SHADOW_PASS
varying float vTreSeed;
varying float vTreRootY;
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vCard;
varying vec4 vLeaf;
varying vec3 vTint;
void main() {
    mat3 R = instRot();
    vec3 T = instPos();
    vec3 tint = instTint();
    float sc = length(R[1]);
    float wl = wthWind(T.xz); // local wind with the gust fronts (kit/weather.js)
    float w = wl * (0.8 + 0.4 * wl) * (1.0 + max(wl - 0.6, 0.0) * 1.5); // the leaves thrash more than linearly in strong wind
    float tau = uWthGust.w;
    float depth = aLeaf.x;
    // leaf-level flutter: the card nods and twists a little, outer cards more
    float ph = aLeaf.z * 7.0 + tint.y * 6.2832;
    float fl = sin(tau * (3.0 + aCard.z * 4.0) + ph);
    vec3 flu = vec3(fl, sin(tau * 2.3 + ph * 1.3), cos(tau * 3.1 + ph * 0.7)) * (0.035 * aLeaf.w * w * (1.0 - 0.6 * depth));
#ifdef BLOB
    flu = vec3(0.0);
#endif
    vec3 local = position + aCorner * (1.0 + fl * 0.04 * w) + flu;
    vec3 wp = R * local + T;
    wp.xz += treeLean(T, aLeaf.y, sc, tint.y, wl);
    vWorldPos = wp;
    vNormal = normalize(R * normal);
    vCard = aCard;
    vLeaf = aLeaf;
    vTint = tint;
#ifdef TRE_FADE
    vTreFade = smoothstep(uTreFade.x, uTreFade.y, length(cameraPosition.xz - T.xz));
#endif
#ifndef SHADOW_PASS
    vTreSeed = hash12(T.xz);
    vTreRootY = T.y;
    vTreCs = wthCsDark(T);
#endif
#if defined(BLOB) && !defined(SHADOW_PASS)
    // leaf atlas coordinates for the forest crown: tree-local (rotation only, no sway), in units of one L1 leaf card
    vTreObj = (R * position) / (sc * uTreK.y);
#endif
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`,Ve=`
${je}
uniform vec3 uTreBlob; // far crown blob albedo (linear)
uniform vec3 uTreGlow; // translucency tint
${b}
${g}
${l}
${Ne}
${Me}
${Ie}
uniform float uTime;
uniform vec4 uWind;
#ifndef SHADOW_PASS
varying float vTreSeed;
varying float vTreRootY;
#endif
#if defined(BLOB) && !defined(SHADOW_PASS)
varying vec3 vTreObj;
#endif
#if defined(BLOB) && defined(TRE_FADE) && !defined(SHADOW_PASS)
// only the forest crowns handing over to the backdrop crowns get the drifting cloud shadow those have
${m}
#define TRE_CLOUD 1
#endif
#ifndef SHADOW_PASS
// cheap sun shadow for leaves: one bilinear-weighted 2x2 tap (the shared 4x4 filter is too slow under heavy overdraw)
float leafShadow(vec3 wp, vec3 nLight) {
    if (uShadowParams.x < 0.5) {
        return 1.0;
    }
    vec4 sc = uShadowMatrix * vec4(wp + nLight * uShadowParams.z, 1.0);
    vec3 ndc = sc.xyz / sc.w;
    vec2 uv = ndc.xy * 0.5 + 0.5;
    vec2 edge = min(uv, 1.0 - uv);
    float inside = smoothstep(0.0, 0.08, min(edge.x, edge.y));
    if (inside <= 0.0) {
        return 1.0;
    }
    float d = ndc.z * 0.5 + 0.5 - uShadowParams.w;
    float size = uShadowParams.y;
    vec2 st = uv * size - 0.5;
    vec2 f = fract(st);
    ivec2 i0 = ivec2(floor(st));
    ivec2 maxI = ivec2(int(size) - 1);
    float a = step(d, texelFetch(uShadowMap, clamp(i0, ivec2(0), maxI), 0).r);
    float b = step(d, texelFetch(uShadowMap, clamp(i0 + ivec2(1, 0), ivec2(0), maxI), 0).r);
    float c = step(d, texelFetch(uShadowMap, clamp(i0 + ivec2(0, 1), ivec2(0), maxI), 0).r);
    float e = step(d, texelFetch(uShadowMap, clamp(i0 + ivec2(1, 1), ivec2(0), maxI), 0).r);
    return mix(1.0, mix(mix(a, b, f.x), mix(c, e, f.x), f.y), inside);
}
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vCard;
varying vec4 vLeaf;
varying vec3 vTint;

// leaf cluster atlas (made once on the CPU, see leafAtlas.js): 2x2 variants, mip-mapped sRGB colour + coverage alpha
uniform sampler2D uLeafTex;
vec4 leafTexel(vec2 p, float seed) {
    float k = floor(fract(seed) * 4.0);
    vec2 cell = vec2(mod(k, 2.0), floor(k * 0.5));
    return texture(uLeafTex, (cell + 0.5 + p * 0.49) * 0.5);
}

#if defined(BLOB) && !defined(SHADOW_PASS)
// one tap: mirrored repeat over the inner part of atlas cell k (continuous, so no seams and the mip level stays right)
vec4 treLeafTap(vec2 p, vec2 dx, vec2 dy, float k) {
    vec2 cell = vec2(mod(k, 2.0), floor(k * 0.5));
    vec2 q = abs(fract(p * 0.5) * 2.0 - 1.0) * 2.0 - 1.0;
    return textureGrad(uLeafTex, (cell + 0.5 + q * 0.44) * 0.5, dx * 0.44, dy * 0.44);
}
// leaf sprays projected on the crown blob: biplanar (the two dominant axes of the normal, blended, seamless).
// dpdx, dpdy = screen derivatives of p, taken by the caller in uniform control flow (this runs in a species branch)
vec4 treLeafBiplanar(vec3 p, vec3 dpdx, vec3 dpdy, vec3 n, float k) {
    n = abs(n);
    ivec3 ma = (n.x > n.y && n.x > n.z) ? ivec3(0, 1, 2) : ((n.y > n.z) ? ivec3(1, 2, 0) : ivec3(2, 0, 1));
    ivec3 mi = (n.x < n.y && n.x < n.z) ? ivec3(0, 1, 2) : ((n.y < n.z) ? ivec3(1, 2, 0) : ivec3(2, 0, 1));
    ivec3 me = ivec3(3) - mi - ma;
    vec4 a = treLeafTap(vec2(p[ma.y], p[ma.z]), vec2(dpdx[ma.y], dpdx[ma.z]), vec2(dpdy[ma.y], dpdy[ma.z]), k);
    vec4 b = treLeafTap(vec2(p[me.y], p[me.z]), vec2(dpdx[me.y], dpdx[me.z]), vec2(dpdy[me.y], dpdy[me.z]), mod(k + 1.0, 4.0));
    vec2 w = clamp((vec2(n[ma.x], n[me.x]) - 0.5773) / (1.0 - 0.5773), 0.0, 1.0);
    w.x += 1e-3;
    return (a * w.x + b * w.y) / (w.x + w.y);
}
#endif

void main() {
#ifdef TRE_FADE
    treFadeClip();
#endif
    float depth = vLeaf.x;
    float hFrac = vLeaf.y;
    float tone = vCard.z;
    vec4 tex = vec4(1.0);
    // forest kinds (beech, lone beech, hazel): leafy far crown, per-tree tint shared with the backdrop crowns
    bool forest = uTreK.x > 0.5;
#if defined(BLOB) && !defined(SHADOW_PASS)
    // forest crown blob standing in for the L1 leaf cards: the same leaf atlas projected on it at the card size
    vec3 tdx = dFdx(vTreObj);
    vec3 tdy = dFdy(vTreObj);
    vec4 lt = vec4(1.0);
    if (forest) lt = treLeafBiplanar(vTreObj, tdx, tdy, normalize(vNormal), floor(fract(vTint.x * 3.7) * 4.0));
#ifdef TRE_FADE
    // while it fades in for the L1 cards the crown also lets the light through between the sprays like the cards do,
    // filling in as the fade completes (only here: a discard on every far crown costs ~1 ms, it turns off early depth)
    if (forest && uTreFadeMode > 0.5 && lt.a < 0.5 * (1.0 - vTreFade)) discard;
#endif
#endif
#ifndef BLOB
    tex = leafTexel(vCard.xy, vCard.w);
#ifdef SHADOW_PASS
    if (tex.a < 0.5) discard;
#else
    // far away the mip-mapped coverage thins out: sharpen it so distant crowns stay solid
    float dist0 = length(cameraPosition - vWorldPos);
    tex.a = clamp(tex.a * (1.0 + 1.3 * smoothstep(12.0, 55.0, dist0)), 0.0, 1.0);
    if (tex.a < 0.25) discard;
#endif
#endif
#ifdef SHADOW_PASS
    gl_FragColor = vec4(1.0);
#else
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = uSunDir;

    vec3 alb = tex.rgb * mix(0.85, 1.15, tone) * vTint.z;
#ifdef BLOB
    if (forest) {
        // same colour as the cards; the gaps between the sprays read as looking deeper into the crown (darker), like the
        // holes between cards. Normals and depth come from the whole crown ellipsoid (trees.js), like the cards' shading
        // normal, so it does not read as a bunch of balls
        float la = clamp(lt.a * (1.0 + 1.3 * smoothstep(12.0, 55.0, length(cameraPosition - vWorldPos))), 0.0, 1.0);
        alb = lt.rgb * mix(0.85, 1.15, tone) * vTint.z;
        depth = clamp(depth + 0.12 + (1.0 - la) * 0.45, 0.0, 1.0);
    } else {
        alb = uTreBlob;
        // far crown blob: broken-up mottle so it does not read as a plain ball
        float mot = vnoise(vWorldPos.xz * 0.9 + vWorldPos.y * 1.7) * 0.6 + vnoise(vWorldPos.xz * 3.1 - vWorldPos.y * 2.3) * 0.4;
        alb *= (0.72 + 0.5 * mot) * mix(0.85, 1.15, tone) * vTint.z;
    }
#endif
    // forest: per-tree drift shared with the backdrop crown at the same spot; others: tint drift between trees of a kind
    alb *= forest ? treForestTint(vTreSeed) : mix(vec3(0.92, 1.0, 1.06), vec3(1.08, 1.0, 0.9), vTint.x);
    // season (autumn colours, evergreen with snow above the snow line; kit/uniforms.js uSeason*)
    if (forest) alb = treSeason(alb, vTreSeed, vTreRootY, abs(N.y) * 0.4 + hFrac * 0.6);
    // 非闊葉樹（第九層的冷杉）：雪只落在朝上的那面（面片的正面＝朝外上方；樹冠團朝下的底面沒有雪）
    // k：樹冠團（遠景）的雪另外乘 1 + uTreK2.w（冷杉的圓錐很乾淨、比葉片暗，不加重的話換手處看得出來）
    else {
        float snowK = 1.0;
#ifdef BLOB
        snowK += uTreK2.w;
#endif
        alb = treSnowOnly(alb, vTreRootY, (max(N.y, 0.0) * 0.6 + hFrac * 0.4) * smoothstep(-0.15, 0.25, N.y) * (gl_FrontFacing ? 1.0 : 0.15), snowK);
    }

    float nl = dot(N, L);
    float diff = clamp(nl * 0.6 + 0.4, 0.0, 1.0);
    vec3 nLight = normalize(N + L) * 10.0;
    float vis = leafShadow(vWorldPos, nLight);
    // 11F: per-point cloud shadow on the sunlight (1.0 in clear weather); the shrub scatter below uses (treCs - vis)
    float treCs = 1.0 - vTreCs;
#ifdef TRE_CLOUD
    // forest crowns handing over to the backdrop: towards the end of the fade the backdrop's full-strength cloudShadow takes over
    if (forest && uTreFadeMode < 0.5) {
        float treCk = smoothstep(0.0, 0.5, vTreFade);
        vis *= mix(1.0, cloudShadow(vWorldPos), treCk);
        treCs = 1.0 - vTreCs * (1.0 - treCk);
    }
#endif
    vis *= treCs;
    // interior is dark: light has to get through the crown. Forest-edge shrubs stand in the open next to the trees:
    // skylight still reaches their inside (uTreK.z 0.55 instead of 0.3; with the full occlusion they were nearly black)
    float ao = mix(1.0, uTreK.z, smoothstep(0.0, 0.9, depth));
    // cypress: dark foot
    ao *= mix(1.0, mix(0.55, 1.0, smoothstep(0.0, 0.25, hFrac)), uTreK2.x);
    float lit = diff * vis * mix(1.0, 0.45, depth);
    float back = clamp(-nl, 0.0, 1.0);
    float through = pow(clamp(dot(-V, L), 0.0, 1.0), 3.0);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 40.0) * 0.012;
    spec *= uTreK.w;
    vec3 col = alb * (uSunColor * lit + ambientLight(N) * ao);
    // shrubs: light scattered down through the canopy gaps onto the shaded shrub
    col += alb * uSunColor * uTreK2.y * (treCs - vis);
    float glowK = 0.7;
    col += alb * uTreGlow * glowK * uSunColor * (back * 0.75 + through * 0.7) * vis * mix(1.0, 0.45, depth);
    col += uSunColor * spec * vis;
    col = applyFog(col, cameraPosition, vWorldPos);
#ifdef BLOB
    gl_FragColor = vec4(finalColor(col), 1.0);
#else
    gl_FragColor = vec4(finalColor(col), tex.a);
#endif
#endif
}
`,He={cypress:.35,plane:.55,olive:.3,beech:.5,beechSolo:.45,momiji:.45,hazel:.18,acacia:.3,fir:.3,tuft:.4},X={cypress:{kind:0,k:[0,3.8,.3,1],k2:[1,0,0,0],blob:[.01,.024,.014],glow:[.4,.7,.3]},plane:{kind:1,k:[0,3.8,.3,1],k2:[0,0,0,0],blob:[.05,.085,.024],glow:[1,1.25,.45]},olive:{kind:2,k:[0,3.8,.3,2.5],k2:[0,0,0,0],blob:[.11,.13,.085],glow:[.6,.75,.45]},beech:{kind:3,k:[1,3.8,.3,1],k2:[0,0,1,0],blob:[.045,.075,.021],glow:[.9,1.2,.4]},hazel:{kind:4,k:[1,1.6,.55,1],k2:[0,.12,0,0],blob:[.04,.07,.02],glow:[.9,1.15,.4]}};X.beechSolo=X.beech,X.momiji=X.beech,X.acacia={kind:2,k:[0,3.8,.38,1.4],k2:[0,0,0,0],blob:[.034,.048,.02],glow:[1,1.1,.42]},X.fir={kind:3,k:[0,3.8,.26,.9],k2:[.7,0,1,1.5],blob:[.012,.026,.017],glow:[.35,.62,.3]},X.tuft=X.beech;var Ue={beechSolo:`beech`,momiji:`plane`,acacia:`acacia`,fir:`cypress`,tuft:`beech`},We=new Map;function Ge(e){let t=We.get(e);if(t)return t;let n=X[e];return t={uTreKind:{value:n.kind},uTreK:{value:new w(...n.k)},uTreK2:{value:new w(...n.k2)},uTreBlob:{value:new C(...n.blob)},uTreGlow:{value:new C(...n.glow)},uSway:{value:He[e]}},We.set(e,t),t}var Z=null,Ke=new Map;function qe(e,t){if(!(t===`card`||t===`blob`&&X[e].k[0]>0))return Z||(Z=new r(new Uint8Array([255,255,255,255]),1,1),Z.needsUpdate=!0),{value:Z};let n=Ue[e]??e;return Ke.has(n)||Ke.set(n,{value:Ae(n)}),Ke.get(n)}function Je(e,t,n=null){let r=Ge(e),i=t===`bark`?{}:{uLeafTex:qe(e,t),uCloudShadow:x},a={uTime:S.uTime,uWind:S.uWind,uWthGust:S.uWthGust,uWthDrift:S.uWthDrift,uWthCloud:S.uWthCloud,uSway:r.uSway,uTreKind:r.uTreKind,uTreK:r.uTreK,uTreK2:r.uTreK2,uTreBlob:r.uTreBlob,uTreGlow:r.uTreGlow,...i},o={};t===`blob`&&(o.BLOB=1);let s={};n&&(o.TRE_FADE=1,s.uTreFade={value:new c(n.band[0],n.band[1])},s.uTreFadeMode={value:n.mode===`o`?0:1});let l=t===`bark`?Re:Be,u=t===`bark`?ze:Ve,f=new d({uniforms:{...S,...a,...s},vertexShader:l,fragmentShader:u,defines:o,side:t===`bark`?0:t===`blob`?1:2,alphaToCoverage:t===`card`});f.name=`樹·${t}${n?`·淡`:``}`;let p=new d({uniforms:a,vertexShader:l,fragmentShader:u,defines:{...o,SHADOW_PASS:1},side:2});return p.name=`樹·${t}·陰影`,{main:f,shadow:p}}var Q=null;function Ye(){if(!Q){Q=[];for(let e of[`bark`,`card`,`blob`]){let t=Je(`plane`,e),n=Je(`beech`,e,{mode:`o`,band:[0,1]});Q.push({part:e,mats:[t.main,n.main,t.shadow]})}}let e=new o,t=new o,n=e=>new i(new Float32Array(3*e),e);for(let r of[e,t])r.setAttribute(`position`,n(3)),r.setAttribute(`normal`,n(3));e.setAttribute(`aBark`,n(4)),e.setAttribute(`aBark2`,n(4)),t.setAttribute(`aCorner`,n(3)),t.setAttribute(`aCard`,n(4)),t.setAttribute(`aLeaf`,n(4));let r=[];for(let{part:n,mats:i}of Q)for(let a of i){let i=new s(n===`bark`?e:t,a,1);i.frustumCulled=!1,r.push(i)}return{objects:r,dispose:()=>{e.dispose(),t.dispose()}}}var $=e=>{let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)},Xe=new Set([`beech`,`beechSolo`,`momiji`,`hazel`,`tuft`]),Ze={beech:{cell:4.6,r:.5,flat:.72},beechSolo:{cell:4.6,r:.5,flat:.72},momiji:{cell:4.6,r:.5,flat:.72},hazel:{cell:1.5,r:.55,flat:.8},tuft:{cell:3.4,r:.52,flat:.75}},Qe=[{segs:6,rings:4,maxDepth:.7},{segs:5,rings:3,maxDepth:.5}];function $e(e,t,{segs:n,rings:r,maxDepth:i}){let a=Ze[t],o=e.position,s=e.aLeaf,c=e.aCard,l=o.length/12,u=new Map;for(let e=0;e<l;e++){let t=e*12,n=o[t],r=o[t+1],i=o[t+2],l=`${Math.floor(n/a.cell)},${Math.floor(r/(a.cell*a.flat))},${Math.floor(i/a.cell)}`,d=u.get(l);d||u.set(l,d={x:0,y:0,z:0,n:0,depth:0,h:0,tone:0}),d.x+=n,d.y+=r,d.z+=i,d.n++,d.depth+=s[e*16],d.h+=s[e*16+1],d.tone+=c[e*16+2]}let d=new ie;for(let e of u.values()){let t=e.depth/e.n;if(t>i)continue;let o=a.cell*a.r*(.85+.12*Math.min(e.n-1,3));d.blob([e.x/e.n,e.y/e.n,e.z/e.n],[o,o*a.flat,o],{segs:n,rings:r,tone:e.tone/e.n,depth:t,hFrac:e.h/e.n,phase:0,seed:e.tone/e.n})}return d.build()}function et(e){let t=e.position,n=t.length/3,r=[1/0,1/0,1/0],i=[-1/0,-1/0,-1/0];for(let e=0;e<n;e++)for(let n=0;n<3;n++)r[n]=Math.min(r[n],t[e*3+n]),i[n]=Math.max(i[n],t[e*3+n]);let a=[0,1,2].map(e=>(r[e]+i[e])/2),o=Math.max(i[0]-r[0],i[2]-r[2])/2,s=(i[1]-r[1])/2,c=new Float32Array(e.normal),l=new Float32Array(e.aLeaf);for(let e=0;e<n;e++){let n=(t[e*3]-a[0])/o,r=(t[e*3+1]-a[1])/s,i=(t[e*3+2]-a[2])/o,u=Math.hypot(n,r,i);l[e*4]=Math.min(1,Math.max(0,1-(u-.55)/.45));let d=n/o,f=r/s+.04,p=i/o,m=Math.hypot(d,f,p)||1;d=d/m*.7+c[e*3]*.3,f=f/m*.7+c[e*3+1]*.3,p=p/m*.7+c[e*3+2]*.3;let h=Math.hypot(d,f,p)||1;c[e*3]=d/h,c[e*3+1]=f/h,c[e*3+2]=p/h}return{...e,normal:c,aLeaf:l}}function tt(e,t){let n=new o;n.setAttribute(`position`,new i(e.position,3)),n.setAttribute(`normal`,new i(e.normal,3));for(let[r,a]of t)n.setAttribute(r,new i(e[r],a));return n.setIndex(new i(e.index,1)),n}function nt({scene:e,shadow:t,quality:r,lodDist:i=[30,90],cullBeyond:o=60,variants:c=3,density:l,maxDist:d=1/0,shadowDist:f,shadowLod:p=1,lodFade:m=0,farFade:h=null}={}){let g=l??(r&&r.aoRays<=10?.6:r&&r.aoRays<=20?.85:1),_=f??(r?.shadow?.radius??30)*1.5+25,y=new u;y.name=`樹`,e.add(y),te(`trees`,Ye);let b={},x=(e,t,n=null)=>{let r=`${e}:${t}:${n?`${n.mode}${n.band[0]}-${n.band[1]}`:``}`;return b[r]??(b[r]=Je(e,t,n))},S=new Map,C=(e,t)=>Math.abs(Math.floor(t))%Math.min(c,z[e].variants);function w(e,t){let n=`${e}:${t}`,r=S.get(n);if(r)return r;let i=be(e,t,{density:g}),a=Xe.has(e),o=[[`aCorner`,3],[`aCard`,4],[`aLeaf`,4]];return r={data:i,lods:i.lods.map(t=>({bark:tt(t.bark,[[`aBark`,4],[`aBark2`,4]]),foliage:tt(t.blob&&a?et($e(i.lods[1].foliage,e,Qe[0])):t.foliage,o),blob:t.blob}))},a&&r.lods.push({bark:r.lods[2].bark,foliage:tt(et($e(i.lods[1].foliage,e,Qe[1])),o),blob:!0}),S.set(n,r),r}let T=[],E=new Map;function D(e,n,r,i,o,c){let l=E.get(e);if(!l||l.cap<i){l&&(t?.removeCaster(l.mesh),y.remove(l.mesh),l.mesh.dispose());let u=Math.max(16,Math.ceil(i*1.5)),d=new s(n,o===`only`?r.shadow:r.main,u);d.name=c,d.frustumCulled=!1,d.count=0,d.instanceMatrix.setUsage(a),d.userData.shadowMaterial=r.shadow,y.add(d),o&&t&&t.addCaster(d),o===`only`&&d.layers.set(1),l={mesh:d,cap:u},E.set(e,l)}return l.mesh}function O(e,t){let n=e.instanceMatrix.array;for(let e=0;e<t.length;e++){let r=t[e],i=r.scale,a=Math.cos(r.rot)*i,o=Math.sin(r.rot)*i,s=e*16;n[s]=a,n[s+1]=0,n[s+2]=-o,n[s+3]=$(r.seed*1.37+.5),n[s+4]=0,n[s+5]=i,n[s+6]=0,n[s+7]=$(r.seed*2.11+3.3),n[s+8]=o,n[s+9]=0,n[s+10]=a,n[s+11]=.9+.2*$(r.seed*4.7+9.1),n[s+12]=r.x,n[s+13]=r.y,n[s+14]=r.z,n[s+15]=1}e.count=t.length,e.instanceMatrix.clearUpdateRanges(),e.instanceMatrix.addUpdateRange(0,t.length*16),e.instanceMatrix.needsUpdate=!0,e.visible=!0}let k=new v,A=new ee,j=new n,M={drawn:[0,0,0],total:0,culled:0},N={group:y,kinds:z,hide:new Set,lodDist:i,lodFade:m,farFade:h,add(e,t,n,{seed:r=T.length,scale:i,rot:a,y:o=0,maxDist:s}={}){if(!z[e])throw Error(`未知的樹種：${e}`);let c=i??.9+.2*$(r*3.1+1);return T.push({kind:e,x:t,y:o,z:n,seed:r,scale:c,rot:a??$(r*5.7+2)*Math.PI*2,maxDist:s??d}),N},setInstances(e){T=[];for(let t of e)N.add(t.kind,t.x,t.z,{seed:t.seed??T.length,scale:t.scale,rot:t.rot,y:t.y??0,maxDist:t.maxDist}),t.fadeFar&&(T[T.length-1].fadeFar=t.fadeFar);return N},clear(){return T=[],N},get count(){return T.length},sizeOf(e,t=0,n=1){let r=w(e,C(e,t)).data;return{height:r.height*n,crownR:r.crownR*n,trunkR:r.trunkR*n}},update(e,n){n&&(A.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),k.setFromProjectionMatrix(A));let r=new Map,a=new Map,s=i[0]*i[0],c=i[1]*i[1],l=_*_,u=N.lodFade,d=u>0?[i[1]-2*u,i[1]]:null,f=(e,t,n,i,a)=>{let o=`${e}:${t}:${n}:${i?`${i.mode}${i.band[0]}-${i.band[1]}`:``}`,s=r.get(o);s||r.set(o,s={kind:e,v:t,lod:n,fade:i,list:[]}),s.list.push(a)},m=0,h=0;for(let r of T){let i=r.x-e.x,u=r.z-e.z,p=i*i+u*u,g=C(r.kind,r.seed),_=w(r.kind,g);if(t?.enabled&&p<l){let e=`${r.kind}:${g}`,t=a.get(e);t||a.set(e,t=[]),t.push(r)}let v=r.fadeFar??N.farFade;if(p>r.maxDist*r.maxDist||v&&p>v[1]*v[1]||n&&p>o*o&&(j.center.set(r.x,r.y+_.data.height*r.scale*.5,r.z),j.radius=Math.max(_.data.height*.55,_.data.crownR*1.2)*r.scale,!k.intersectsSphere(j))){m++;continue}let y=p<s?0:p<c?1:p>=14400&&_.lods[3]?3:2;d&&p>d[0]*d[0]&&p<d[1]*d[1]?(f(r.kind,g,1,{mode:`o`,band:d},r),f(r.kind,g,2,{mode:`i`,band:d},r),h++):v&&p>v[0]*v[0]?(f(r.kind,g,y,{mode:`o`,band:v},r),h++):f(r.kind,g,y,null,r)}for(let e of E.values())e.used=!1;let g=[0,0,0];for(let[e,{kind:t,v:n,lod:i,fade:a,list:o}]of r){let r=w(t,n).lods[i];for(let s of[`bark`,`foliage`]){let c=s===`bark`?`bark`:r.blob?`blob`:`card`;O(D(`${e}:${s}`,r[s],x(t,c,a),o.length,!1,`${z[t].label}·v${n}·L${i}${a?`·淡${a.mode===`o`?`出`:`入`}`:``}·${s===`bark`?`樹皮`:`葉`}`),o),E.get(`${e}:${s}`).used=!0}a&&a.mode===`i`||(g[i]=(g[i]??0)+o.length)}if(t?.enabled)for(let[e,t]of a){let[n,r]=e.split(`:`),i=Number(r),a=w(n,i).lods[p];for(let r of[`bark`,`foliage`]){let o=r===`bark`?`bark`:a.blob?`blob`:`card`,s=`${e}:S:${r}`;O(D(s,a[r],x(n,o),t.length,`only`,`${z[n].label}·v${i}·陰影·${r}`),t),E.get(s).used=!0}}for(let e of E.values())e.used?N.hide.size&&[...N.hide].some(t=>e.mesh.name.includes(t))&&(e.mesh.visible=!1):(e.mesh.count=0,e.mesh.visible=!1);M.drawn=g,M.total=T.length,M.culled=m,M.fading=h},stats(){let e={};for(let[t,n]of S)e[t]=n.data.stats;return{...M,variants:e}},dispose(){for(let e of E.values())t?.removeCaster(e.mesh),e.mesh.dispose();E.clear(),e.remove(y);for(let e of S.values())for(let t of e.lods)t.bark.dispose(),t.foliage.dispose();for(let e of Object.values(b))e.main.dispose(),e.shadow.dispose()}};return N}export{nt as t};