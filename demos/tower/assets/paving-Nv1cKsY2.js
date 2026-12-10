import{G as e,K as t,br as n,c as r,ga as i,it as a,o,s,u as c,vo as l,yo as u}from"./terrain-B-B8cFWt.js";import{r as d}from"./weather-BD-okAN1.js";var f={avenue:0,street:1,ring:2,lane:3,plaza:4},p={plaza:5,avenue:4,ring:3,street:2,lane:1},m={y:.05,drainKinds:[`avenue`],drainDepth:.04,drainHalf:.2,drainRamp:1.5,splitAngle:25,band:{avenue:.9,street:.8,ring:.8,lane:.6},plazaBorder:2.2,segLen:6,period:2.4,plazaSegs:160,plazaRingStep:6},h=1e-6,g=1e-5;function _(e){let t=2166136261,n=String(e);for(let e=0;e<n.length;e++)t^=n.charCodeAt(e),t=Math.imul(t,16777619);return t>>>0&65535}var v=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)};function y(e,t,n=0){let r=[];for(let t of e.pts){let e=r[r.length-1];(!e||Math.hypot(t[0]-e[0],t[1]-e[1])>1e-4)&&r.push([t[0],t[1]])}let i=!!e.closed&&r.length>=3;if(i){let e=r[0],t=r[r.length-1];Math.hypot(e[0]-t[0],e[1]-t[1])<1e-4&&(r=r.slice(0,-1)),r.length<3&&(i=!1)}let a=r.length;if(a<2)return null;let o=i?a:a-1,s=[];for(let e=0;e<o;e++){let t=r[e],n=r[(e+1)%a],i=n[0]-t[0],o=n[1]-t[1],c=Math.hypot(i,o);s.push({a:t,b:n,L:c,nx:-o/c,nz:i/c})}let c=e=>{let t=i?s[(e-1+o)%o]:s[e-1],n=i?s[e%o]:s[e];if(!t)return[n.nx,n.nz];if(!n)return[t.nx,t.nz];let r=t.nx+n.nx,a=t.nz+n.nz,c=Math.hypot(r,a);if(c<1e-6)return[n.nx,n.nz];r/=c,a/=c;let l=1/Math.max(r*n.nx+a*n.nz,.4);return[r*l,a*l]},l=s.reduce((e,t)=>e+t.L,0),u=1;i&&(u=Math.max(t.period,Math.round(l/t.period)*t.period)/l);let d=[],f=0;for(let e=0;e<o;e++){let r=s[e],i=c(e),a=Math.max(1,Math.ceil(r.L/t.segLen));for(let e=0;e<a;e++){let t=e/a,o=e===0?i:[r.nx,r.nz];d.push({x:r.a[0]+(r.b[0]-r.a[0])*t,z:r.a[1]+(r.b[1]-r.a[1])*t,wx:o[0],wz:o[1],s:n+(f+r.L*t)*u})}f+=r.L}let p=c(i?0:a-1),m=i?r[0]:r[a-1];return d.push({x:m[0],z:m[1],wx:p[0],wz:p[1],s:n+l*u}),{list:d,length:l*u,closed:i}}function b(e,t){for(let n=0;n<e.length-1;n++){let r=e[n],i=e[n+1];if(t>r.s+.001&&t<i.s-.001){let a=(t-r.s)/(i.s-r.s);e.splice(n+1,0,{x:r.x+(i.x-r.x)*a,z:r.z+(i.z-r.z)*a,wx:r.wx+(i.wx-r.wx)*a,wz:r.wz+(i.wz-r.wz)*a,s:t});return}}}var x=(e,t,n,r)=>e*r-t*n;function S(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r.x*i.z-r.z*i.x}return t*.5}function C(e,t,n){return{x:e.x+(t.x-e.x)*n,z:e.z+(t.z-e.z)*n,b0:e.b0+(t.b0-e.b0)*n,b1:e.b1+(t.b1-e.b1)*n,b2:e.b2+(t.b2-e.b2)*n}}function w(e,t,n,r,i){let a=r-t,o=i-n,s=Math.hypot(a,o)||1,c=[],l=[],u=e.length,d=new Float64Array(u);for(let r=0;r<u;r++)d[r]=x(a,o,e[r].x-t,e[r].z-n)/s;for(let t=0;t<u;t++){let n=(t+1)%u,r=e[t],i=d[t],a=d[n];if(i>=-1e-6&&c.push(r),i<=h&&l.push(r),i>h&&a<-1e-6||i<-1e-6&&a>h){let t=C(r,e[n],i/(i-a));c.push(t),l.push(t)}}return[c,l]}function T(e,t){let n=[],r=e;for(let e=0;e<t.length;e++){let i=t[e],a=t[(e+1)%t.length],[o,s]=w(r,i[0],i[1],a[0],a[1]);if(s.length>=3&&Math.abs(S(s))>g&&n.push(s),o.length<3||Math.abs(S(o))<=g)return{inside:null,outs:n};r=o}return{inside:r,outs:n}}function E(e){let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let a of e){let e=a.x??a[0],o=a.z??a[1];e<t&&(t=e),e>r&&(r=e),o<n&&(n=o),o>i&&(i=o)}return[t,n,r,i]}var D=(e,t)=>e[0]<=t[2]+1e-6&&t[0]<=e[2]+1e-6&&e[1]<=t[3]+1e-6&&t[1]<=e[3]+1e-6;function O(e){let t=e=>{let t=0;for(let n=0;n<e.length;n++)t+=e[n][0]*e[(n+1)%e.length][1]-e[n][1]*e[(n+1)%e.length][0];return t*.5},n=e,r=t(n);if(Math.abs(r)<1e-6)return[];r<0&&(n=[...n].reverse());let i=!0;for(let e=0;e<n.length;e++){let t=n[e],r=n[(e+1)%n.length],a=n[(e+2)%n.length];x(r[0]-t[0],r[1]-t[1],a[0]-r[0],a[1]-r[1])<-1e-7&&(i=!1)}return i?[n]:[[n[0],n[1],n[2]],[n[0],n[2],n[3]]].filter(e=>Math.abs(t(e))>1e-6).map(e=>t(e)<0?e.reverse():e)}function k(e,t){let n=[];for(let t of e.pts){let e=n[n.length-1];(!e||Math.hypot(t[0]-e[0],t[1]-e[1])>1e-4)&&n.push([t[0],t[1]])}let r=!!e.closed&&n.length>=3;r&&Math.hypot(n[0][0]-n[n.length-1][0],n[0][1]-n[n.length-1][1])<1e-4&&n.pop(),n.length<3&&(r=!1);let i=n.length;if(i<2)return{pieces:[],corners:[]};let a=(e,t)=>{let n=t[0]-e[0],r=t[1]-e[1],i=Math.hypot(n,r)||1;return[n/i,r/i]},o=(e,n)=>{let r=a(e[n-1],e[n]),i=a(e[n],e[n+1]);return r[0]*i[0]+r[1]*i[1]<t},s=n,c=!1;if(r){let e=-1;for(let t=0;t<i&&e<0;t++)o([n[(t-1+i)%i],n[t],n[(t+1)%i]],1)&&(e=t);if(e<0)return{pieces:[{pts:n,closed:!0,s0:0}],corners:[]};s=[...n.slice(e),...n.slice(0,e),n[e]],c=!0}let l=[0];for(let e=1;e<s.length;e++)l.push(l[e-1]+Math.hypot(s[e][0]-s[e-1][0],s[e][1]-s[e-1][1]));let u=[];for(let e=1;e<s.length-1;e++)o(s,e)&&u.push(e);if(!u.length&&!c)return{pieces:[{pts:n,closed:!1,s0:0}],corners:[]};let d=[],f=[],p=0;for(let e of[...u,s.length-1])d.push({pts:s.slice(p,e+1),closed:!1,s0:l[p]}),p=e;for(let e of u)f.push({x:s[e][0],z:s[e][1],dA:a(s[e-1],s[e]),dB:a(s[e],s[e+1]),s:l[e]});if(c){let e=s.length;f.push({x:s[0][0],z:s[0][1],dA:a(s[e-2],s[e-1]),dB:a(s[0],s[1]),s:l[e-1]})}return{pieces:d,corners:f}}function A(e,t={}){let n=(typeof performance<`u`?performance:Date).now(),r={...m,...t,band:{...m.band,...t.band}},i=r.y,a=[],o=[],s=[],c=[],l=[],u=0,d=(e,t,n,r,i,l,d,f,p)=>(a.push(e,t,n),o.push(r,i,l),s.push(d,f),c.push(p[0],p[1],p[2],p[3]),u++),h=(e,t,n)=>{let r=a[t*3]-a[e*3],i=a[t*3+2]-a[e*3+2],o=a[n*3]-a[e*3],s=a[n*3+2]-a[e*3+2],c=i*o-r*s;Math.abs(c)<1e-9||(c>0?l.push(e,t,n):l.push(e,n,t))},g=[],S=r.drainHalf,C=Math.cos(r.splitAngle*Math.PI/180);if((e.streets||[]).forEach((e,t)=>{let n=f[e.kind]===void 0?`street`:e.kind;if(n===`plaza`)return;let a=Math.max(.5,(e.width||6)/2),o=Math.min(e.band??r.band[n]??.8,a*.3),s=_(e.id??t),c=(e.drain??r.drainKinds.includes(n))&&a>1.5,l=[f[n]+(c?16:0),Math.round(a*100),Math.round(o*100),s],u=p[n]*1e9-t*1e4,{pieces:d,corners:m}=k(e,C);d.forEach((e,t)=>{let i=y(e,r,e.s0);if(!i)return;let o=[],s=i.list;for(let e=0;e<s.length-1;e++){let t=s[e],n=s[e+1],r=[[t.x-t.wx*a,t.z-t.wz*a],[n.x-n.wx*a,n.z-n.wz*a],[n.x+n.wx*a,n.z+n.wz*a],[t.x+t.wx*a,t.z+t.wz*a]];for(let e of O(r))o.push(e)}g.push({type:`strip`,kind:n,rank:u-t,prm:l,cells:o,S:i,hw:a,drain:c})}),m.forEach((e,t)=>{let[r,o]=e.dA,s=-o,c=r,d=x(e.dA[0],e.dA[1],e.dB[0],e.dB[1])>0?-1:1,f=Math.atan2(d*c,d*s),p=Math.atan2(d*e.dB[0],d*-e.dB[1]),m=p-f;for(;m>Math.PI;)m-=2*Math.PI;for(;m<-Math.PI;)m+=2*Math.PI;let h=Math.max(2,Math.ceil(Math.abs(m)*a/.8)),_=Math.max(6,Math.ceil((2*Math.PI-Math.abs(m))*a/1.5)),v=[];for(let e=0;e<h;e++)v.push(f+m*e/h);let y=(2*Math.PI-Math.abs(m))*Math.sign(m||1);for(let e=0;e<_;e++)v.push(p+y*e/_);let b=v.map(t=>[e.x+Math.cos(t)*a,e.z+Math.sin(t)*a]),S=[[e.x,i,e.z,0,1,0,e.s,0]];for(let[t,n]of b)S.push([t,i,n,0,1,0,e.s+(t-e.x)*r+(n-e.z)*o,(t-e.x)*s+(n-e.z)*c]);let C=[];for(let e=0;e<b.length;e++)C.push([0,1+e,1+(e+1)%b.length]);g.push({type:`disc`,kind:n,rank:u+500+t,prm:l,cells:j(b),V:S,tris:C,forceJn:!0})})}),e.plaza&&e.plaza.r>0){let{x:t=0,z:n=0,r:a}=e.plaza,o=r.plazaSegs,s=[],c=Math.max(1,Math.ceil(a/r.plazaRingStep));for(let e=1;e<=c;e++)s.push(a*e/c);let l=[f.plaza,Math.round(a*100),Math.round(r.plazaBorder*100),_(`plaza`)],u=[[t,i,n,0,1,0,0,0]];for(let e of s)for(let r=0;r<o;r++){let a=r/o*Math.PI*2,s=Math.sin(a)*e,c=-Math.cos(a)*e;u.push([t+s,i,n+c,0,1,0,s,c])}let d=[],m=(e,t)=>1+e*o+t%o;for(let e=0;e<o;e++)d.push([0,m(0,e),m(0,e+1)]);for(let e=0;e<s.length-1;e++)for(let t=0;t<o;t++)d.push([m(e,t),m(e+1,t),m(e+1,t+1)],[m(e,t),m(e+1,t+1),m(e,t+1)]);let h=[];for(let e=0;e<o;e++)h.push([u[m(s.length-1,e)][0],u[m(s.length-1,e)][2]]);g.push({type:`plaza`,kind:`plaza`,rank:p.plaza*1e9+1,prm:l,V:u,tris:d,cells:j(h),plaza:!0})}let w=new Map,A=(e,t)=>(e+32768)*65536+(t+32768),M=[];g.forEach((e,t)=>{for(let n of e.cells){let e=E(n),r=M.length;M.push({poly:n,bb:e,item:t});for(let t=Math.floor(e[0]/8);t<=Math.floor(e[2]/8);t++)for(let n=Math.floor(e[1]/8);n<=Math.floor(e[3]/8);n++){let e=A(t,n),i=w.get(e);i||w.set(e,i=[]),i.push(r)}}});let N=(e,t,n)=>{let r=w.get(A(Math.floor(e/8),Math.floor(t/8)));if(!r)return!1;for(let i of r){let r=M[i];if(r.item===n)continue;let a=r.bb;if(e<a[0]||e>a[2]||t<a[1]||t>a[3])continue;let o=r.poly,s=!0;for(let n=0;n<o.length&&s;n++){let r=o[n],i=o[(n+1)%o.length];x(i[0]-r[0],i[1]-r[1],e-r[0],t-r[1])<-1e-6&&(s=!1)}if(s)return!0}return!1};g.forEach((e,t)=>{if(e.type!==`strip`)return;let{S:n,hw:a,drain:o}=e,s=n.list,c=s[0].s,l=s[s.length-1].s,u=r.drainRamp,d=()=>0;if(o){let e=e=>{let t=0;for(;t<s.length-2&&s[t+1].s<e;)t++;let n=s[t],r=s[t+1],i=Math.min(1,Math.max(0,(e-n.s)/(r.s-n.s||1)));return[n.x+(r.x-n.x)*i,n.z+(r.z-n.z)*i]},i=n=>{let r=e(n);return N(r[0],r[1],t)},a=(e,t,n)=>{for(let r=0;r<8;r++){let r=(e+t)/2;i(r)===n?e=r:t=r}return(e+t)/2},o=[],f=.25,p=i(c),m=p?c:null;for(let e=c+f;e<=l+1e-6;e+=f){let t=Math.min(e,l),n=i(t);if(n!==p){let e=a(t-f,t,p);n?m=e:o.push([m,e])}p=n}p&&o.push([m,l]);let h=!n.closed;d=e=>{let t=1/0;for(let[n,r]of o)t=Math.min(t,e<n?n-e:e>r?e-r:0);let n=t===1/0?1:v(t/u);return h&&(n*=v((e-c)/u)*v((l-e)/u)),r.drainDepth*n};let g=[];h&&g.push(c+u*.5,c+u,l-u,l-u*.5);for(let[e,t]of o)g.push(e-u,e-u*.5,e,t,t+u*.5,t+u);for(let e of g)e>c+.05&&e<l-.05&&b(s,e)}let f=o?[[-a,-S,0],[-S,0,1],[0,S,-1],[S,a,0]]:[[-a,a,0]],p=[],m=(e,t,n)=>(e*f.length+t)*2+n;for(let e=0;e<s.length;e++){let t=s[e],n=Math.hypot(t.wx,t.wz)||1,r=t.wx/n,a=t.wz/n,o=d(t.s),c=Math.hypot(o,S)||1;for(let[e,n,s]of f){let l=0,u=1,d=0;if(s!==0){let e=s*o/c;u=S/c,l=r*e,d=a*e}for(let r of[e,n]){let e=s!==0&&r===0?i-o:i;p.push([t.x+t.wx*r,e,t.z+t.wz*r,l,u,d,t.s,r])}}}let h=[];for(let e=0;e<s.length-1;e++)for(let t=0;t<f.length;t++){let n=m(e,t,0),r=m(e,t,1),i=m(e+1,t,0),a=m(e+1,t,1);h.push([n,i,a],[n,a,r])}e.V=p,e.tris=h});let P=0,F=0,I=0,L=new Int32Array(M.length).fill(-1),R=0;g.forEach((e,t)=>{let n=[e.prm[0]+8,e.prm[1],e.prm[2],e.prm[3]],r=new Int32Array(e.V.length).fill(-1),i=t=>{if(r[t]<0){let i=e.V[t];r[t]=d(i[0],i[1],i[2],i[3],i[4],i[5],i[6],i[7],e.forceJn?n:e.prm)}return r[t]};for(let r of e.tris){let a=e.V[r[0]],o=e.V[r[1]],s=e.V[r[2]],c=null;if(e.type!==`plaza`){let e=[Math.min(a[0],o[0],s[0]),Math.min(a[2],o[2],s[2]),Math.max(a[0],o[0],s[0]),Math.max(a[2],o[2],s[2])];R++;for(let n=Math.floor(e[0]/8);n<=Math.floor(e[2]/8);n++)for(let r=Math.floor(e[1]/8);r<=Math.floor(e[3]/8);r++){let i=w.get(A(n,r));if(i)for(let n of i){if(L[n]===R)continue;L[n]=R;let r=M[n];r.item!==t&&D(e,r.bb)&&(c||=[]).push(r)}}}if(!c){h(i(r[0]),i(r[1]),i(r[2])),e.forceJn&&I++;continue}let l=[{poly:[{x:a[0],z:a[2],b0:1,b1:0,b2:0},{x:o[0],z:o[2],b0:0,b1:1,b2:0},{x:s[0],z:s[2],b0:0,b1:0,b2:1}],jn:!1}],u=!1;for(let t of c){let n=g[t.item],r=[];for(let i of l){if(!D(E(i.poly),t.bb)){r.push(i);continue}let{inside:a,outs:o}=T(i.poly,t.poly);if(!a)r.push(i);else{u=!0;for(let e of o)r.push({poly:e,jn:i.jn});n.rank<e.rank&&r.push({poly:a,jn:!0})}}if(l=r,!l.length)break}if(!u)h(i(r[0]),i(r[1]),i(r[2]));else{P++;for(let t of l){F++;let r=t.jn||e.forceJn,i=r?n:e.prm,c=t.poly.map(e=>{let t=t=>a[t]*e.b0+o[t]*e.b1+s[t]*e.b2;return d(e.x,t(1),e.z,t(3),t(4),t(5),t(6),t(7),i)});for(let e=1;e<c.length-1;e++)h(c[0],c[e],c[e+1]),r&&I++}}}});let z=u,B=new Float32Array(a),V=new Int8Array(z*3);for(let e=0;e<z;e++){let t=o[e*3],n=o[e*3+1],r=o[e*3+2],i=Math.hypot(t,n,r)||1;V[e*3]=Math.round(t/i*127),V[e*3+1]=Math.round(n/i*127),V[e*3+2]=Math.round(r/i*127)}let H=new Float32Array(s),U=new Uint16Array(c),W=z<65536?new Uint16Array(l):new Uint32Array(l),G=1/0,K=1/0,q=-1/0,J=-1/0;for(let e=0;e<z;e++){let t=B[e*3],n=B[e*3+2];t<G&&(G=t),t>q&&(q=t),n<K&&(K=n),n>J&&(J=n)}let Y=(typeof performance<`u`?performance:Date).now();return{vertexCount:z,triangleCount:W.length/3,positions:B,normals:V,uvs:H,params:U,indices:W,bounds:[G,K,q,J],y:i,ms:Y-n,stats:{streets:(e.streets||[]).length,items:g.length,clippedTriangles:P,pieces:F,junctionTriangles:I}}}function j(e){let t=e.map(e=>[e[0],e[1]]),n=0;for(let e=0;e<t.length;e++)n+=t[e][0]*t[(e+1)%t.length][1]-t[e][1]*t[(e+1)%t.length][0];return[n<0?t.reverse():t]}function M(e,t=4){let{positions:n,indices:r,params:i}=e,[a,o,s,c]=e.bounds,l=Math.max(1,Math.ceil((s-a)/t)+1),u=Math.max(1,Math.ceil((c-o)/t)+1),d=Array(l*u),f=r.length/3;for(let e=0;e<f;e++){let i=r[e*3],s=r[e*3+1],c=r[e*3+2],u=[n[i*3],n[s*3],n[c*3]],f=[n[i*3+2],n[s*3+2],n[c*3+2]],p=Math.floor((Math.min(...u)-a)/t),m=Math.floor((Math.max(...u)-a)/t),h=Math.floor((Math.min(...f)-o)/t),g=Math.floor((Math.max(...f)-o)/t);for(let t=p;t<=m;t++)for(let n=h;n<=g;n++){let r=n*l+t;(d[r]||=[]).push(e)}}let p=(e,i)=>{let s=Math.floor((e-a)/t),c=Math.floor((i-o)/t);if(s<0||c<0||s>=l||c>=u)return null;let f=d[c*l+s];if(!f)return null;for(let t of f){let a=r[t*3],o=r[t*3+1],s=r[t*3+2],c=n[a*3],l=n[a*3+2],u=n[o*3]-c,d=n[o*3+2]-l,f=n[s*3]-c,p=n[s*3+2]-l,m=e-c,h=i-l,g=u*p-f*d;if(Math.abs(g)<1e-12)continue;let _=(m*p-f*h)/g,v=(u*h-m*d)/g;if(!(_<-1e-5||v<-1e-5||_+v>1+1e-5))return{y:n[a*3+1]+_*(n[o*3+1]-n[a*3+1])+v*(n[s*3+1]-n[a*3+1]),t,a}}return null};return{heightAt(e,t){let n=p(e,t);return n?n.y:null},kindAt(e,t){let n=p(e,t);return n?i[n.a*4]:-1}}}function N(e){let t=e*Math.PI/180;return[Math.sin(t),-Math.cos(t)]}function P(e,t,n=0,r=0){let i=N(t);return[n+i[0]*e,r+i[1]*e]}function F(e,t=0,n=360,{cx:r=0,cz:i=0,step:a=2.5}={}){let o=Math.abs(n-t)>=360-1e-9,s=Math.abs(n-t)/360*2*Math.PI*e,c=Math.max(o?12:1,Math.ceil(s/a)),l=[];for(let a=0;a<=(o?c-1:c);a++)l.push(P(e,t+(n-t)*a/c,r,i));return l}function I(e,t,n,r=0,i=0){return[P(t,e,r,i),P(n,e,r,i)]}function L(){let e=[];for(let t of[0,90,180,270])e.push({id:`avenue-${t}`,kind:`avenue`,width:14,pts:I(t,69,260)});for(let t of[45,135,225,315])e.push({id:`street-${t}`,kind:`street`,width:9,pts:I(t,69,260)});e.push({id:`ring-1`,kind:`ring`,width:12,closed:!0,pts:F(75,0,360)}),e.push({id:`ring-2`,kind:`ring`,width:10,closed:!0,pts:F(136,0,360)}),e.push({id:`ring-3`,kind:`ring`,width:10,closed:!0,pts:F(196,0,360)});let t=(e,t)=>P(e,t);return e.push({id:`lane-arc-110`,kind:`lane`,width:5,pts:F(110,0,45)}),e.push({id:`lane-arc-110b`,kind:`lane`,width:5,pts:F(110,90,135)}),e.push({id:`lane-arc-166`,kind:`lane`,width:6,pts:F(166,270,315)}),e.push({id:`lane-r-22`,kind:`lane`,width:4.5,pts:I(22.5,81,131)}),e.push({id:`lane-r-67`,kind:`lane`,width:4,pts:I(67.5,81,131)}),e.push({id:`lane-r-202`,kind:`lane`,width:4.5,pts:I(202.5,81,131)}),e.push({id:`lane-bent-1`,kind:`lane`,width:4,pts:[t(141,15),t(152,15),t(160,21),t(172,22),t(184,30),t(191,30)]}),e.push({id:`lane-bent-2`,kind:`lane`,width:5,pts:[t(141,337.5),t(158,339),t(174,335),t(191,336)]}),e.push({id:`lane-bent-3`,kind:`lane`,width:4,pts:[t(166,3),t(166.5,10),t(164,15)]}),{streets:e,plaza:{x:0,z:0,r:60}}}var R=`
attribute vec4 aParam;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;
varying vec4 vParam;
#ifndef SHADOW_PASS
varying float vWthCs;
${d}
#endif
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vUv = uv;
    vParam = vec4(aParam.x, aParam.y * 0.01, aParam.z * 0.01, aParam.w / 65535.0);
#ifndef SHADOW_PASS
    vWthCs = wthCsDark(wp.xyz);
#endif
    gl_Position = projectionMatrix * viewMatrix * wp;
}
`,z=`
void main() {
    gl_FragColor = vec4(1.0);
}
`,B=`
${s}
${o}
${r}
uniform float uDetail;
uniform float uDebug;
uniform vec3 uSett;
uniform vec3 uFlag;
uniform float uDrainHalf;
#define MAX_LAMPS 32
uniform vec4 uLamps[MAX_LAMPS];
uniform int uLampCount;
uniform vec3 uLampColor;
uniform float uLampRange;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;
varying vec4 vParam;
varying float vWthCs;
uniform vec4 uRain;

const float LINING = 0.28;

struct Pave {
    vec3 alb;
    vec2 bump;
    float ao;
    float spec;
    float gloss;
};

float keep(float fw, float size) {
    return 1.0 - smoothstep(size * 0.25, size * 0.6, fw);
}

vec3 settTint(vec4 h) {
    vec3 t = vec3(1.0, 0.975, 0.93);
    if (h.y > 0.42) t = vec3(1.08, 1.0, 0.84);
    if (h.y > 0.66) t = vec3(0.9, 0.9, 0.9);
    if (h.y > 0.82) t = vec3(1.02, 0.9, 0.78);
    if (h.y > 0.93) t = vec3(1.1, 0.94, 0.86);
    return t * (0.78 + 0.4 * h.x);
}

float roundedEdge(float eu, float ev, float rc) {
    vec2 k = max(vec2(rc) - vec2(eu, ev), 0.0);
    return (k.x > 0.0 && k.y > 0.0) ? rc - length(k) : min(eu, ev);
}

void courseCell(vec2 q, float rowH, float len0, float lenVar, float seed, float rc,
                out vec4 h, out vec2 toC, out vec2 halfSz, out float e) {
    float row = floor(q.y / rowH);
    float v = fract(q.y / rowH);
    vec4 hr = hash42(vec2(row, seed * 17.0));
    float len = len0 * (1.0 + lenVar * (hr.x - 0.5));
    float xq = q.x + hr.y * 7.3;
    float ci = floor(xq / len);
    float u = fract(xq / len);
    h = hash42(vec2(ci, row) + vec2(seed * 13.7, seed * 7.1));
    toC = vec2(u - 0.5, v - 0.5) * vec2(len, rowH);
    halfSz = vec2(len, rowH) * 0.5;
    e = roundedEdge(min(u, 1.0 - u) * len, min(v, 1.0 - v) * rowH, rc);
}

void wildCell(vec2 q, float size, out vec4 h, out vec2 toC, out vec2 halfSz, out float e) {
    vec2 g = floor(q / size);
    vec2 f = fract(q / size);
    float d1 = 8.0;
    float d2 = 8.0;
    vec2 best = vec2(0.0);
    vec2 bestR = vec2(0.0);
    for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
            vec2 o = vec2(float(i), float(j));
            vec2 c = o + 0.2 + 0.6 * hash42(g + o).xy;
            vec2 r = c - f;
            float d = dot(r, r);
            if (d < d1) {
                d2 = d1;
                d1 = d;
                best = g + o;
                bestR = r;
            } else if (d < d2) {
                d2 = d;
            }
        }
    }
    h = hash42(best + 31.0);
    toC = -bestR * size;
    halfSz = vec2(size * 0.5);
    e = (sqrt(d2) - sqrt(d1)) * 0.5 * size;
}

Pave stoneFromCell(vec2 q, vec4 h, vec2 toC, vec2 halfSz, float e, vec3 base, float jw, float dome,
                   float size, float fw, float traffic, float moss, float tintAmt, float missing) {
    float kJ = keep(fw, size * 0.45);
    float kL = keep(fw, size * 0.9);
    float kS = keep(fw, size * 2.2);
    float wob = ((vnoise(q * 31.0 + h.zw * 9.0) - 0.5) * 0.011 + (vnoise(q * 11.0 + h.xy * 5.0) - 0.5) * 0.012) * dome * kJ;
    float jwi = jw * (0.7 + 0.6 * h.z);
    float ee = e + wob;
    float jwEff = max(jwi, fw * 0.6);
    float joint = (1.0 - smoothstep(jwEff, jwEff + 0.003 + fw * 0.5, ee)) * (jwi / jwEff);
    vec3 stone = base * mix(vec3(0.98), settTint(h), tintAmt * mix(0.78, 1.0, kJ));
    stone *= 1.0 + (vnoise(q * 70.0 + h.xy * 40.0) - 0.5) * 0.14 * keep(fw, 0.014);
    stone *= 1.0 - 0.1 * smoothstep(0.55, 0.85, vnoise(q * 9.0 + h.yx * 20.0)) * (1.0 - traffic) * keep(fw, 0.06);
    float edge = smoothstep(0.0, 0.006 + 0.026 * dome, ee - jwi);
    stone *= mix(1.0, 1.07, traffic) * mix(1.0, mix(0.8, 1.0, edge), kJ);
    vec3 jointCol = base * vec3(0.5, 0.47, 0.42) * (0.8 + 0.4 * vnoise(q * 45.0));
    jointCol = mix(jointCol, vec3(0.04, 0.055, 0.022), moss * 0.8);
    float gone = step(1.0 - missing, h.w) * kJ;
    stone = mix(stone, vec3(0.06, 0.05, 0.038) * (0.8 + 0.4 * vnoise(q * 40.0)), gone);
    float jf = 0.9;
    vec3 alb = mix(stone * mix(jf, 1.0, kL), jointCol, joint * kL);
    alb = mix(base * (0.95 * jf), alb, kS);
    Pave s;
    s.alb = alb;
    vec2 n2 = toC / max(halfSz, vec2(1e-3));
    s.bump = (n2 * 0.14 * dome * (1.0 - gone) + normalize(toC + 1e-5) * (1.0 - edge) * (0.1 + 0.52 * dome)) * kJ;
    s.ao = mix(0.93, (1.0 - 0.35 * joint) * (1.0 - 0.35 * gone), kL);
    s.spec = mix(0.025, 0.11, traffic) * mix(1.0, (1.0 - joint) * (1.0 - gone), kL);
    s.gloss = mix(16.0, 42.0, traffic);
    return s;
}


void arcSetup(float s, float tt, float W, float seed, out vec2 q, out float cSeed, out float cut) {
    float n = max(1.0, floor(W / 1.7 + 0.5));
    float A = W / n;
    float col = clamp(floor(tt / A), 0.0, n - 1.0);
    float u = tt / A - col;
    float w2 = 2.0 * u - 1.0;
    float sag = A * 0.17 * (1.0 - w2 * w2);
    q = vec2(tt, s - sag);
    cSeed = seed + col * 7.0;
    cut = min(u, 1.0 - u) * A;
}

void plazaCell(vec2 p, float R, float border, float fw, out vec4 h, out vec2 toC, out vec2 hs, out float e,
               out vec3 col, out float traffic, out vec2 rd, out vec2 td) {
    float r = length(p);
    float th = atan(p.x, -p.y);
    if (th < 0.0) th += 6.2831853;
    rd = r > 1e-4 ? p / r : vec2(0.0, -1.0);
    td = vec2(-rd.y, rd.x);
    float inBorder = step(R - border, r);
    float cw = mix(0.62, border * 0.5, inBorder);
    float r0 = mix(0.0, R - border, inBorder);
    if (r < 9.6) cw = 0.48;
    float rr = r - r0;
    float ci = floor(rr / cw);
    float fr = fract(rr / cw);
    float rc = r0 + (ci + 0.5) * cw;
    float slabL = mix(0.9, 1.35, inBorder);
    float N = max(6.0, floor(6.2831853 * rc / slabL));
    float off = hash12(vec2(ci + r0 * 3.0, 7.0));
    float a = th / 6.2831853 * N + off;
    float ai = floor(a);
    float fa = fract(a);
    float arcL = 6.2831853 * rc / N;
    h = hash42(vec2(mod(ai, N), ci + r0 * 3.0));
    e = min(min(fr, 1.0 - fr) * cw, min(fa, 1.0 - fa) * arcL);
    toC = vec2((fr - 0.5) * cw, (fa - 0.5) * arcL);
    hs = vec2(cw, arcL) * 0.5;

    vec3 field = uFlag;
    vec3 dark = uFlag * vec3(0.34, 0.345, 0.36);
    vec3 ochreL = uFlag * vec3(1.07, 0.94, 0.76);
    vec3 ochreD = uFlag * vec3(0.84, 0.71, 0.55);
    vec3 slate = uFlag * vec3(0.6, 0.62, 0.65);
    col = field;
    float aa = fw + 1e-4;
    float cut = 1e3;
    if (r < 9.6) {
        float ring = step(0.5, fract(r / 2.4));
        col = mix(field, ochreD, ring);
        cut = min(cut, abs(fract(r / 1.2 + 0.5) - 0.5) * 1.2);
    }
    float seg = 6.2831853 / 8.0;
    float kp = floor(th / seg + 0.5);
    float dth = th - kp * seg;
    float phi = abs(dth);
    float isLong = 1.0 - mod(kp, 2.0);
    float rIn = 12.2;
    float rOut = mix(26.0, 35.0, isLong);
    vec2 pl = r * vec2(cos(phi), sin(phi));
    vec2 A = vec2(rOut, 0.0);
    vec2 ed = normalize(rIn * vec2(cos(seg * 0.5), sin(seg * 0.5)) - A);
    float sdStar = ed.x * (pl.y - A.y) - ed.y * (pl.x - A.x);
    float inStar = smoothstep(-aa, aa, sdStar) * smoothstep(-aa, aa, r - 10.8);
    vec3 starCol = mix(ochreD, ochreL, smoothstep(-aa, aa, dth * r));
    float outline = inStar * (1.0 - smoothstep(-aa, aa, sdStar - 0.3));
    col = mix(col, starCol, inStar);
    col = mix(col, dark, outline);
    if (r > 10.8 && r < 36.0) {
        cut = min(cut, abs(sdStar));
        if (sdStar > 0.0) cut = min(cut, min(abs(sdStar - 0.3), phi * r));
    }
    float sdR1 = 0.6 - abs(r - 10.2);
    float sdR2 = 0.5 - abs(r - 36.6);
    col = mix(col, dark, smoothstep(-aa, aa, sdR1));
    col = mix(col, dark, smoothstep(-aa, aa, sdR2));
    cut = min(cut, min(abs(sdR1), abs(sdR2)));
    float outerLim = R - border - 0.7;
    if (r > 37.0 && r < R - border + 0.5) {
        float wr = 47.5 + 1.6 * sin(th * 16.0);
        float ws = 1.6 * 16.0 / r * cos(th * 16.0);
        float sdW = 0.5 - abs(r - wr) / sqrt(1.0 + ws * ws);
        float raySeg = 6.2831853 / 16.0;
        float kr = floor(th / raySeg + 0.5);
        float d = abs(th - kr * raySeg) * r;
        float sdRay = min(0.32 - d, min(r - 37.1, outerLim - r));
        float sl = max(smoothstep(-aa, aa, sdW), smoothstep(-aa, aa, sdRay));
        col = mix(col, slate, sl);
        cut = min(cut, min(abs(sdW), abs(sdRay)));
    }
    float sdB = r - (R - border);
    col = mix(col, dark * 1.3, smoothstep(-aa, aa, sdB));
    cut = min(cut, abs(sdB));
    e = min(e, cut);

    traffic = 0.55 + 0.35 * (1.0 - smoothstep(12.0, 50.0, r));
}

vec3 lampLight(vec3 wp, vec3 Nb, vec3 V, vec3 alb, float specAmt, float gloss, float ao) {
    vec3 sum = vec3(0.0);
    if (townEvening() < 0.04 || uLampCount <= 0) return sum;
    for (int i = 0; i < MAX_LAMPS; i++) {
        if (i >= uLampCount) break;
        vec4 lp = uLamps[i];
        float E = townLampOne(lp, wp, Nb, 0.0);
        if (E <= 0.0) continue;
        vec3 l = normalize(lp.xyz - wp);
        vec3 h = normalize(l + V);
        float spec = pow(max(dot(Nb, h), 0.0), gloss * 1.6) * (specAmt * 6.0 + 0.03);
        sum += E * (alb * mix(0.75, 1.0, ao) + spec * ao);
    }
    return sum * townLampGain() * TOWN_LAMP_COLOR;
}

void main() {
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - wp);
    vec3 L = uSunDir;
    vec2 uv = vUv;
    float kindF = floor(vParam.x + 0.5);
    float hasDrain = step(15.5, kindF);
    kindF -= hasDrain * 16.0;
    float junction = step(7.5, kindF);
    int kind = int(kindF - junction * 8.0 + 0.5);
    float hw = vParam.y;
    float band = vParam.z;
    float seed = floor(vParam.w * 255.0 + 0.5);

    vec3 dp1 = dFdx(wp);
    vec3 dp2 = dFdy(wp);
    vec2 duv1 = dFdx(uv);
    vec2 duv2 = dFdy(uv);
    vec3 dp2perp = cross(dp2, N);
    vec3 dp1perp = cross(N, dp1);
    vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
    vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
    float invmax = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-14));
    T *= invmax;
    B *= invmax;
    float fw = length(fwidth(uv));

    float s = uv.x;
    float t = uv.y;
    float at = abs(t);
    float sgn = t < 0.0 ? -1.0 : 1.0;
    float edgeD = hw - at;
    float nearWall = (kind == 4 || junction > 0.5) ? 0.0 : 1.0 - smoothstep(0.0, 0.5, edgeD);
    float inner = hw - band;
    float traffic = 1.0 - smoothstep(1.0, max(inner - 0.3, 1.2), at) * 0.75;
    traffic *= 1.0 - smoothstep(inner - 1.5, inner, at);
    float mossN = smoothstep(0.45, 0.8, vnoise(wp.xz * 0.6 + seed));
    float moss = clamp(nearWall * 0.8 + (1.0 - traffic) * 0.35 * mossN, 0.0, 1.0);

    vec2 q = uv;
    vec4 h = vec4(0.0);
    vec2 toC = vec2(0.0);
    vec2 hs = vec2(1.0);
    float e = 1.0;
    vec3 base = uSett;
    float jw = 0.0045;
    float dome = 1.0;
    float size = 0.105;
    float sTraffic = traffic;
    float sMoss = moss;
    float tintAmt = 1.0;
    float missing = 0.0;
    bool course = true;
    float rowH = 0.1;
    float len0 = 0.11;
    float lenVar = 0.5;
    float cSeed = seed;
    float rc = 0.024;
    float arcCut = 1e3;
    int post = 0;
    mat2 jR = mat2(0.70710678, 0.70710678, -0.70710678, 0.70710678);
    vec2 rd = vec2(0.0);
    vec2 td = vec2(0.0);
    bool worldBump = false;
    bool wild = false;
    if (kind == 4) {
        course = false;
        plazaCell(uv, hw, band, fw, h, toC, hs, e, base, sTraffic, rd, td);
        dome = 0.08; size = 0.62; sMoss = 0.1; tintAmt = 0.45;
        post = 5;
    } else if (kind == 3 && (junction > 0.5 || at <= inner)) {
        wild = true;
    } else if (junction > 0.5) {
        q = jR * uv;
        rowH = 0.5; len0 = 0.56; lenVar = 0.45; cSeed = seed + 23.0; rc = 0.015;
        base = uFlag * vec3(0.95, 0.955, 0.97);
        dome = 0.12; size = 0.5; sTraffic = 0.6; sMoss = 0.15; tintAmt = 0.35;
        post = 4;
    } else if (hasDrain > 0.5 && at < uDrainHalf) {
        q = vec2(s, at);
        rowH = uDrainHalf; len0 = 0.42; lenVar = 0.3; cSeed = seed + 3.0; rc = 0.01;
        base = uSett * vec3(0.78, 0.8, 0.82);
        jw = 0.004; dome = 0.2; size = 0.3; sTraffic = 0.0; sMoss = 0.6; tintAmt = 0.5;
        post = 6;
    } else if (hasDrain > 0.5 && at < uDrainHalf + LINING) {
        q = vec2(s, at - uDrainHalf);
        rowH = LINING; len0 = 0.56; lenVar = 0.4; cSeed = seed + 5.0; rc = 0.012;
        base = uFlag * vec3(1.0, 0.98, 0.95);
        jw = 0.004; dome = 0.15; size = 0.35; sTraffic = traffic * 0.6; sMoss = 0.3; tintAmt = 0.55;
        post = 1;
    } else if (at > inner) {
        q = vec2(s, at - inner);
        rowH = band; len0 = 0.78; lenVar = 0.6; cSeed = seed + 11.0; rc = 0.015;
        base = uFlag;
        dome = 0.1; size = 0.55; sTraffic = 0.25; tintAmt = 0.5;
        post = 1;
    } else if (kind == 0) {
        float c0 = hasDrain * (uDrainHalf + LINING);
        arcSetup(s, at - c0, inner - c0, seed + (t < 0.0 ? 40.0 : 0.0), q, cSeed, arcCut);
        rowH = 0.105; len0 = 0.105; lenVar = 0.45; rc = 0.026;
        missing = 0.004;
        post = 3;
    } else if (kind == 1) {
        if (at < 0.26 && hasDrain < 0.5) {
            q = vec2(s, t + 0.26);
            rowH = 0.52; len0 = 0.62; lenVar = 0.4; cSeed = seed + 9.0; rc = 0.012;
            base = uFlag * vec3(0.97, 0.96, 0.95);
            dome = 0.12; size = 0.5; sMoss = 0.2; tintAmt = 0.5;
        } else {
            q = vec2(t, s);
            cSeed = seed + 2.0;
            base = uSett * vec3(0.98, 0.985, 1.0);
            missing = 0.004;
            post = 2;
        }
    } else if (kind == 2) {
        arcSetup(s, t + inner, 2.0 * inner, seed, q, cSeed, arcCut);
        rowH = 0.105; len0 = 0.105; lenVar = 0.45; rc = 0.026;
        missing = 0.004;
        post = 2;
    } else {
        wild = true;
    }
    if (wild) {
        course = false;
        q = wp.xz;
        wildCell(q, 0.13, h, toC, hs, e);
        base = uSett * vec3(1.02, 0.99, 0.95);
        jw = 0.0055; size = 0.13; missing = 0.006;
        worldBump = true;
    }
    if (course) courseCell(q, rowH, len0, lenVar, cSeed, rc, h, toC, hs, e);
    e = min(e, arcCut);
    Pave p = stoneFromCell(q, h, toC, hs, e, base, jw, dome, size, fw, sTraffic, sMoss, tintAmt, missing);
    vec2 bumpUV = p.bump;
    if (post == 1) {
        bumpUV.y *= sgn;
    } else if (post == 2) {
        bumpUV = p.bump.yx;
    } else if (post == 3) {
        bumpUV = vec2(p.bump.y, p.bump.x * sgn);
    } else if (post == 4) {
        bumpUV = p.bump * jR;
    } else if (post == 5) {
        bumpUV = rd * p.bump.x + td * p.bump.y;
    } else if (post == 6) {
        bumpUV.y *= sgn;
        float wetBand = 1.0 - smoothstep(0.02, 0.12, at);
        p.alb *= mix(1.0, 0.62, wetBand);
        p.spec = mix(p.spec, 0.32, wetBand * 0.8);
        p.gloss = mix(p.gloss, 70.0, wetBand);
    }

    float patchN = fbm(wp.xz * 0.085 + seed * 0.37, 3);
    p.alb *= mix(0.86, 1.08, patchN);
    float dirt = smoothstep(0.52, 0.85, fbm(wp.xz * 0.3 + 5.0, 3));
    p.alb *= 1.0 - 0.14 * dirt * (1.0 - 0.6 * traffic);
    if (kind == 0 && junction < 0.5) {
        float rut = exp(-pow((at - 2.4) / 0.28, 2.0)) + exp(-pow((at - 3.9) / 0.28, 2.0));
        p.alb *= 1.0 + 0.05 * rut;
        p.spec += 0.04 * rut;
    }
    p.alb *= 1.0 - 0.22 * nearWall;
    p.ao *= 1.0 - 0.28 * nearWall * (1.0 - smoothstep(0.0, 0.2, edgeD));

    if (uDebug > 0.5) {
        vec3 dc = vec3(0.5);
        if (kind == 0) dc = vec3(0.6, 0.15, 0.1);
        if (kind == 1) dc = vec3(0.15, 0.5, 0.15);
        if (kind == 2) dc = vec3(0.12, 0.25, 0.65);
        if (kind == 3) dc = vec3(0.6, 0.5, 0.1);
        if (kind == 4) dc = vec3(0.6, 0.6, 0.6);
        if (junction > 0.5) dc = mix(dc, vec3(0.7, 0.1, 0.7), 0.6);
        p.alb = mix(p.alb, dc * 0.5, 0.75);
    }

    vec3 Tb = worldBump ? vec3(1.0, 0.0, 0.0) : T;
    vec3 Bb = worldBump ? vec3(0.0, 0.0, 1.0) : B;
    vec3 Nb = normalize(N + (Tb * bumpUV.x + Bb * bumpUV.y) * uDetail);
    if (uRain.y > 0.0) {
        p.alb *= 1.0 - 0.42 * uRain.y;
        p.spec = mix(p.spec, max(p.spec, 0.3), uRain.y);
        p.gloss = mix(p.gloss, max(p.gloss, 60.0), uRain.y);
    }
    float ng = dot(N, L);
    float diff = clamp(dot(Nb, L), 0.0, 1.0) * smoothstep(-0.05, 0.05, ng);
    float sunVis = sunShadow(wp, N, 1.0) * (1.0 - vWthCs);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(Nb, H), 0.0), p.gloss) * p.spec * step(0.0, ng);
    vec3 col = p.alb * (uSunColor * diff * sunVis + ambientLight(Nb) * p.ao);
    col += uSunColor * spec * sunVis * p.ao;
    vec3 R = reflect(-V, Nb);
    vec3 sky = mix(uHorizonColor, uZenithColor, sqrt(clamp(R.y, 0.0, 1.0)));
    float ndv = clamp(dot(Nb, V), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 5.0);
    col += sky * fres * (0.04 + p.spec * 0.9) * p.ao;
    vec3 lamp = lampLight(wp, Nb, V, p.alb, p.spec, p.gloss, p.ao);
    col += lamp;
    float lampLum = dot(lamp, vec3(0.2126, 0.7152, 0.0722));
    float allLum = dot(col, vec3(0.2126, 0.7152, 0.0722)) + 1e-4;
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColorKeep(col, clamp(lampLum / allLum, 0.0, 1.0)), 1.0);
}
`,V={sett:`#8b7f6d`,flag:`#928979`},H={color:`#ffb069`,range:12,intensity:3},U=e=>{let t=new a(e);return new l(t.r,t.g,t.b)},W=null;function G(){if(W)return W;let e=new i({uniforms:{...c,uDetail:{value:1},uDebug:{value:0},uSett:{value:U(V.sett)},uFlag:{value:U(V.flag)},uDrainHalf:{value:.2},uLamps:{value:Array.from({length:32},()=>new u)},uLampCount:{value:0},uLampColor:{value:U(H.color).multiplyScalar(1)},uLampRange:{value:H.range}},vertexShader:R,fragmentShader:B,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2});return e.name=`石板街道`,W={main:e,shadow:new i({uniforms:{},vertexShader:R,fragmentShader:z,defines:{SHADOW_PASS:1}})},W}function K(){return G().main}function q(r,i=`石板街道`){let{main:a,shadow:o}=G(),s=new t;s.setAttribute(`position`,new e(r.positions,3)),s.setAttribute(`normal`,new e(r.normals,3,!0)),s.setAttribute(`uv`,new e(r.uvs,2)),s.setAttribute(`aParam`,new e(r.params,4,!1)),s.setIndex(new e(r.indices,1)),s.computeBoundingSphere(),s.computeBoundingBox();let c=new n(s,a);return c.name=i,c.matrixAutoUpdate=!1,c.userData.shadowMaterial=o,c}function J(e,t=null){let n=G().main.uniforms,r=e;e.length>32&&t&&(r=[...e].map(e=>({l:e,d:(e.x-t.x)**2+(e.y-t.y)**2+(e.z-t.z)**2})).sort((e,t)=>e.d-t.d).slice(0,32).map(e=>e.l));let i=Math.min(32,r.length);for(let e=0;e<i;e++){let t=r[e];n.uLamps.value[e].set(t.x,t.y,t.z,t.w??t.intensity??H.intensity)}n.uLampCount.value=i}function Y(e){e.geometry?.dispose()}export{J as a,M as c,L as d,K as i,P as l,q as n,F as o,Y as r,A as s,H as t,I as u};