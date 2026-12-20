import{G as e,Ht as t,K as n,Qt as r,_o as i,bn as a,br as o,c as s,cn as c,ga as l,n as u,o as d,pn as f,r as p,s as m,t as h,u as g,vo as _,yn as v,yo as y}from"./terrain-BQlPmTh-.js";import{_ as b}from"./index-CA8xX8ap.js";import{a as x,c as S}from"./noise-DpJcf28Z.js";var C=Math.PI*2,w={PLINTH:0,WALL:1,RECESS:2,LEDGE:3,SPANDREL:4,CORBEL:5,PARAPET:6,WALK:7,BUTTRESS:8,BASTION:9,GATE:10,BARTIZAN:11,CAP:12,ROOF:13},T={tierH:150,tierGrow:.985,taper:.021,bays:16,pierFrac:.24,buttress:4.5,recess:7,loggiaH:40,gallery:8,galleryMajor:16,corbelH:6,parapetH:6.5,majorEvery:3,bartizans:6,segs:64,plinthSegs:120,bastions:8,simpleAbove:1900,simpleSegs:48},E=[{bays:16,style:0},{bays:16,style:0,rot:1,dmg:.06},{bays:16,style:1,major:6},{bays:32,style:3,rot:1,loggia:.8},{bays:8,style:2,loggia:1.15},{bays:16,style:1,rot:1,major:8},{bays:16,style:0,double:!0,dmg:.18},{bays:8,style:2,rot:1},{bays:32,style:3},{bays:16,style:1,rot:1,major:4,broken:1,dmg:.1},{bays:16,style:0,loggia:1.2},{bays:32,style:3,rot:1,double:!0},{bays:8,style:2,major:6,dmg:.8}];function D(e,t=null){let n=t??E,r=n[e]||(t?n[n.length-1]:null)||{bays:16,style:e%2?3:0,rot:e%2,major:e===15||e===17?6:0};return{bays:r.bays,style:r.style,rot:r.rot?Math.PI/r.bays:0,major:r.major||0,broken:r.broken??-1,loggia:r.loggia??1,double:!!r.double,dmg:r.dmg??-1,pierFrac:r.bays<12?.3:T.pierFrac}}function O(e=null){let t=new Float32Array(96);for(let n=0;n<24;n++){let r=D(n,e);t.set([r.bays,r.style,r.major,r.dmg],n*4)}return t}var k={halfW:30,back:22,landing:10,steps:20,rise:.15,tread:.4,cheekT:.8,cheekH:.9};function A(e,t=k){let n=Math.max(e.plinthR,e.r+40),r=e.baseY,i=n+16,a=i+t.landing;return{R:n,y0:r,zGate:i,zLand:a,zFoot:a+(t.steps-1)*t.tread,zBack:i-t.back,top:r+t.steps*t.rise}}function j(e,{topY:t=e.baseY+e.height,...n}={}){let r={...T,...n},i=k,a=A(e),{R:o,y0:s}=a,c=Math.min(1,Math.max(.45,(t-s)/420)),l=o+10-24/(14*c+3),u=24-24/(16*c+3),d=[{x:e.x,z:e.z,r:l+.3,h:80,wall:l}];for(let t=0;t<r.bastions;t++){let n=(.5/r.bastions+t/r.bastions)*C;d.push({x:e.x+Math.cos(n)*(o+3),z:e.z+Math.sin(n)*(o+3),r:u+.3,h:50,wall:u})}let f=(t,n,r,i)=>({box:!0,x:e.x+(t+r)/2,z:e.z+(n+i)/2,hx:(r-t)/2,hz:(i-n)/2,c:1,s:0}),p=[f(-22,o-14,22,a.zGate),{...f(-i.halfW-i.cheekT,a.zBack,-i.halfW,a.zFoot),h:i.cheekH+.2},{...f(i.halfW,a.zBack,i.halfW+i.cheekT,a.zFoot),h:i.cheekH+.2}],m=[{id:`towerLanding`,rect:[e.x-i.halfW,e.z+a.zBack,e.x+i.halfW,e.z+a.zLand],y:a.top}];for(let t=1;t<i.steps;t++){let n=a.zLand+(i.steps-1-t)*i.tread;m.push({id:`towerStep`,rect:[e.x-i.halfW,e.z+n,e.x+i.halfW,e.z+n+i.tread],y:s+t*i.rise})}return{circles:d,boxes:p,walk:m,top:a.top,gate:[e.x,e.z+a.zGate],foot:[e.x,e.z+a.zFoot]}}var M=class{constructor(){this.pos=[],this.nrm=[],this.part=[],this.uv=[],this.ao=[],this.idx=[]}get n(){return this.pos.length/3}vert(e,t,n,r,i,a,o,s,c){return this.pos.push(e[0],e[1],e[2]),this.nrm.push(t[0],t[1],t[2]),this.part.push(n,r,i,a),this.uv.push(o,s),this.ao.push(c),this.n-1}},N=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],P=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],F=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],I=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]};function ee(e,t,n,r,i,a,o){let[s,c]=i,[l,u]=a,d=l-s,f=u-c,p=Math.hypot(d,f)||1,m=f/p,h=-d/p,g=e.n,_=o.zoneY??c,v=Math.max(s,l),y=o.a0||0;for(let i=0;i<=r;i++){let a=i/r,d=y+a*C,f=Math.cos(d),p=Math.sin(d),g=[m*f,h,m*p];e.vert([t+s*f,c,n+s*p],g,o.part,o.tier,a,o.zoneH??0,a*C*v,c-_,o.ao0??1),e.vert([t+l*f,u,n+l*p],g,o.part,o.tier,a,o.zoneH??0,a*C*v,u-_,o.ao1??1)}for(let t=0;t<r;t++){let n=g+t*2,r=n+2;e.idx.push(n,n+1,r,r,n+1,r+1)}}function L(e,t,n,r,i,a){for(let o of i)ee(e,t,n,r,o.p0,o.p1,{...a,...o})}function R(e,t,n,r,i){let a=e.n;for(let a=0;a<t.length;a++){let[o,s]=i(t[a]);e.vert(t[a],n,r.part,r.tier,r.a01,r.zoneH??0,o,s,r.ao?.[a]??r.ao0??1)}let o=F(P(N(t[1],t[0]),N(t[2],t[0])),n)<0;for(let n=1;n<t.length-1;n++)o?e.idx.push(a,a+n+1,a+n):e.idx.push(a,a+n,a+n+1)}function te(e,t,n,r,i){let a=[Math.cos(t),0,Math.sin(t)],o=[-Math.sin(t),0,Math.cos(t)],s=(e,t,n)=>[a[0]*e+o[0]*n,t,a[2]*e+o[2]*n],c=n/2,l=(t/C%1+1)%1;for(let t of[-1,1])R(e,r.map(([e,n])=>s(e,n,t*c)),[o[0]*t,0,o[2]*t],{...i,a01:l,ao:r.map(([,e],t)=>t===0||t===1?i.aoLow:1)},e=>[F(e,a)*t,e[1]-i.zoneY]);for(let t=1;t<r.length-2;t++){let[n,u]=r[t],[d,f]=r[t+1],p=d-n,m=f-u,h=Math.hypot(p,m)||1,g=m/h,_=-p/h,v=I([a[0]*g,_,a[2]*g]);R(e,[s(n,u,-c),s(n,u,c),s(d,f,c),s(d,f,-c)],v,{...i,a01:l,ao:[t===1?i.aoLow:1,t===1?i.aoLow:1,1,1]},e=>[F(e,o),e[1]-i.zoneY])}}function z(e,t,n,r,i,a,o,s){R(e,[t,n,r,i],a,o,s)}function B(e,{topY:t=e.baseY+e.height,capital:n=!1,...r}={}){let i={...T,...r},a=new M,o=e.baseY,s=Math.max(e.plinthR,e.r+40),c=w,l=Math.min(1,Math.max(.45,(t-o)/420)),u=e=>o+e*l,d=Math.max(s-22,e.r+26),f=Math.min(e.r+18,d-4),p=u(82);L(a,0,0,i.plinthSegs,[{p0:[s+10,o-30],p1:[s+10,o-3],part:c.PLINTH,ao0:.6,ao1:.7},{p0:[s+10,o-3],p1:[s+2,u(14)],part:c.PLINTH,ao0:.7,ao1:.95},{p0:[s+2,u(14)],p1:[s,u(15.5)],part:c.PLINTH},{p0:[s,u(15.5)],p1:[s,u(30)],part:c.PLINTH,ao1:.85},{p0:[s,u(30)],p1:[s+3,u(33)],part:c.CORBEL,ao0:.55,ao1:.8,zoneY:u(30),zoneH:3*l},{p0:[s+3,u(33)],p1:[s+3,u(38)],part:c.PARAPET,zoneY:u(33),zoneH:5*l},{p0:[s+3,u(38)],p1:[s+1.5,u(38)],part:c.WALK},{p0:[s+1.5,u(38)],p1:[s+1.5,u(35)],part:c.WALK,ao1:.7},{p0:[s+1.5,u(35)],p1:[d,u(35)],part:c.WALK,ao0:.7,ao1:.75},{p0:[d,u(35)],p1:[d,u(58)],part:c.PLINTH,ao0:.75,ao1:.9,zoneY:u(35),zoneH:23*l},{p0:[d,u(58)],p1:[d+2.5,u(61)],part:c.CORBEL,ao0:.55,ao1:.8,zoneY:u(58),zoneH:3*l},{p0:[d+2.5,u(61)],p1:[d+2.5,u(66)],part:c.PARAPET,zoneY:u(61),zoneH:5*l},{p0:[d+2.5,u(66)],p1:[d+1,u(66)],part:c.WALK},{p0:[d+1,u(66)],p1:[d+1,u(63)],part:c.WALK,ao1:.7},{p0:[d+1,u(63)],p1:[f,u(63)],part:c.WALK,ao0:.7,ao1:.75},{p0:[f,u(63)],p1:[f,u(76)],part:c.PLINTH,ao0:.75,zoneY:u(63),zoneH:13*l},{p0:[f,u(76)],p1:[e.r,p],part:c.PLINTH}],{tier:-1,zoneY:o,zoneH:82*l});for(let e=0;e<i.bastions;e++){let t=(.5/i.bastions+e/i.bastions)*C;L(a,Math.cos(t)*(s+3),Math.sin(t)*(s+3),20,[{p0:[24,o-30],p1:[24,o-3],part:c.PLINTH,ao0:.6,ao1:.7},{p0:[24,o-3],p1:[16,u(16)],part:c.PLINTH,ao0:.7,ao1:.95},{p0:[16,u(16)],p1:[16,u(42)],part:c.BASTION,ao1:.85,zoneY:u(16),zoneH:26*l},{p0:[16,u(42)],p1:[18.2,u(45)],part:c.CORBEL,ao0:.55,ao1:.8,zoneY:u(42),zoneH:3*l},{p0:[18.2,u(45)],p1:[18.2,u(50)],part:c.PARAPET,zoneY:u(45),zoneH:5*l},{p0:[18.2,u(50)],p1:[16.8,u(50)],part:c.WALK},{p0:[16.8,u(50)],p1:[16.8,u(47)],part:c.WALK,ao1:.7},{p0:[16.8,u(47)],p1:[0,u(47)],part:c.WALK,ao0:.7,ao1:.8}],{tier:-2-e,zoneY:o,zoneH:50*l,a0:t})}{let e=s-14,t=s+16,n=o-30,r=u(49),i={part:c.GATE,tier:-1,a01:.25,zoneH:r-o};z(a,[-22,n,t],[22,n,t],[22,r,t],[-22,r,t],[0,0,1],i,e=>[e[0],e[1]-o]);let d={...i,part:c.BASTION,zoneH:26*l};z(a,[22,n,t],[22,n,e],[22,r,e],[22,r,t],[1,0,0],d,e=>[e[2],e[1]-u(16)]),z(a,[-22,n,e],[-22,n,t],[-22,r,t],[-22,r,e],[-1,0,0],d,e=>[e[2],e[1]-u(16)]),z(a,[-22,r,t],[22,r,t],[22,r,e],[-22,r,e],[0,1,0],{...i,part:c.WALK},e=>[e[0],e[2]])}ne(a,e);let m=[],h=n?t-60:t,g=p,_=e.r,v=0;for(;g<h-1;){let t=i.tierH*i.tierGrow**v;(g+t>h||h-(g+t)<.5*t)&&(t=h-g);let n=e.r*Math.max(.4,1-i.taper*(v+1)),r=D(v,i.tiers),o=r.major>0,s=g>i.simpleAbove,c=V(a,i,{k:v,yb:g,H:t,r:_,rn:n,rs:_/e.r,major:o,simple:s,plan:r,last:g+t>=h-1});m.push(c),g+=t,_=n,v++}if(_=m.length?m[m.length-1].r:e.r,n){let e=[],n=_,r=h;for(let t=1;t<=4;t++){let i=_*(1+.7*(t/4)**1.3);e.push({p0:[n,r],p1:[n,r+7],part:c.CAP,zoneY:r,zoneH:7}),e.push({p0:[n,r+7],p1:[i,r+15],part:c.CORBEL,ao0:.5,ao1:.8,zoneY:r+7,zoneH:8}),n=i,r+=15}e.push({p0:[n,r],p1:[n,t+30],part:c.CAP,zoneY:r,zoneH:t+30-r}),L(a,0,0,i.segs,e,{tier:v})}else L(a,0,0,i.simpleSegs,[{p0:[_,h],p1:[_*.9,h+10],part:c.CAP},{p0:[_*.9,h+10],p1:[0,h+12],part:c.CAP}],{tier:v,zoneY:h,zoneH:12});for(let e of m)H(a,i,e);return{position:new Float32Array(a.pos),normal:new Float32Array(a.nrm),part:new Float32Array(a.part),uv:new Float32Array(a.uv),ao:new Float32Array(a.ao),index:new Uint32Array(a.idx),tiers:m,topR:_,plinthTop:p,vertices:a.n,triangles:a.idx.length/3,opts:i,tierTable:O(i.tiers)}}function V(e,t,{k:n,yb:r,H:i,r:a,rn:o,rs:s,major:c,simple:l,plan:u,last:d}){let f=w,p=Math.min(1,i/t.tierH),m=c?t.galleryMajor:t.gallery,h=t.corbelH*(c?1.4:1),g=t.parapetH*(c?1.2:1),_=r+i,v=u.bays,y=C*a/v,b=y*(.5-u.pierFrac*.5),x=b+3.5,S=t.loggiaH*p*u.loggia,T=2.2,E=l?t.simpleSegs:t.segs,D={tier:n,a0:u.rot},O=[{p0:[a,_-h],p1:[a+m,_-1],part:f.CORBEL,ao0:.45,ao1:.75,zoneY:_-h,zoneH:h},{p0:[a+m,_-1],p1:[a+m,_+g],part:f.PARAPET,ao0:.9,zoneY:_-1,zoneH:g+1},{p0:[a+m,_+g],p1:[a+m-T,_+g],part:f.WALK},{p0:[a+m-T,_+g],p1:[a+m-T,_],part:f.WALK,ao1:.65},{p0:[a+m-T,_],p1:[o,_],part:f.WALK,ao0:.65,ao1:.7}],k={k:n,yb:r,yT:_,H:i,r:a,rn:o,major:c,simple:l,G:m,Cg:h,Ph:g,s:p,rs:s,bayW:y,halfOpen:b,plan:u};if(l||i<50){let t=d?_:_-h,n=[{p0:[a,r],p1:[a,t],part:f.WALL,ao0:.75,zoneY:r,zoneH:t-r}];return d||n.push(...O),L(e,0,0,E,n,D),{...k,loggia:!1,wallTop:t,last:d}}let A=_-h,j=A-x,M=j-S,N=t.recess,P=[],F=S*.45,I=r+(M-r)*.3;if(u.double&&M-I>F+x+8){let e=N*.6,t=I+F,n=t+x;P.push({p0:[a,r],p1:[a,I],part:f.WALL,ao0:.72,ao1:.95,zoneY:r,zoneH:I-r},{p0:[a,I],p1:[a-e,I],part:f.LEDGE,ao0:.8,ao1:.45},{p0:[a-e,I],p1:[a-e,t],part:f.RECESS,ao0:.45,ao1:.3,zoneY:I,zoneH:F},{p0:[a-e,t],p1:[a,t],part:f.LEDGE,ao0:.3,ao1:.5},{p0:[a,t],p1:[a,n],part:f.SPANDREL,ao0:.85,ao1:.8,zoneY:t,zoneH:x},{p0:[a,n],p1:[a,M],part:f.WALL,ao0:.85,ao1:.95,zoneY:n,zoneH:M-n})}else P.push({p0:[a,r],p1:[a,M],part:f.WALL,ao0:.72,ao1:.95,zoneY:r,zoneH:M-r});return P.push({p0:[a,M],p1:[a-N,M],part:f.LEDGE,ao0:.8,ao1:.45},{p0:[a-N,M],p1:[a-N,j],part:f.RECESS,ao0:.45,ao1:.3,zoneY:M,zoneH:S},{p0:[a-N,j],p1:[a,j],part:f.LEDGE,ao0:.3,ao1:.5},{p0:[a,j],p1:[a,A],part:f.SPANDREL,ao0:.85,ao1:.8,zoneY:j,zoneH:x}),d?P.push({p0:[a,A],p1:[a,_],part:f.SPANDREL,zoneY:j,zoneH:x}):P.push(...O),L(e,0,0,E,P,D),{...k,loggia:!0,yL0:M,yL1:j,ySp1:A,d:N,last:d}}function H(e,t,n){let r=w;if(n.simple||!n.loggia)return;let{k:i,yb:a,r:o,yL0:s,yL1:c,bayW:l,d:u,plan:d}=n,f=l*d.pierFrac,p=t.buttress*n.rs,m=p*.55,h=a+(s-a)*.55,g=o-u-.6,_=[[g,a-.5],[o+p,a-.5],[o+p,h],[o+m,h+(p-m)*1.4],[o+m,c-m*1.3],[o,c],[g,c]];for(let t=0;t<d.bays;t++)te(e,(t+.5)/d.bays*C+d.rot,f,_,{part:r.BUTTRESS,tier:i,zoneY:a,zoneH:c-a,aoLow:.75});if(!n.major||n.last)return;let v=6.5,y=o+n.G-1.2,b=n.yT,x=d.major;for(let t=0;t<x;t++){let a=(t+.25)/x*C+i*.37+d.rot,o=Math.cos(a)*y,s=Math.sin(a)*y,c=b+n.Ph+7;if(t===d.broken){let t=b+n.Ph*.6;L(e,o,s,12,[{p0:[.01,b-n.Cg-7],p1:[v,b-1],part:r.CORBEL,ao0:.4,ao1:.75,zoneY:b-n.Cg-7,zoneH:n.Cg+6},{p0:[v,b-1],p1:[v,t],part:r.BARTIZAN,zoneY:b-1,zoneH:n.Ph+8},{p0:[v,t],p1:[0,t+.8],part:r.WALK,ao1:.8}],{tier:i,a0:a})}else L(e,o,s,12,[{p0:[.01,b-n.Cg-7],p1:[v,b-1],part:r.CORBEL,ao0:.4,ao1:.75,zoneY:b-n.Cg-7,zoneH:n.Cg+6},{p0:[v,b-1],p1:[v,c],part:r.BARTIZAN,zoneY:b-1,zoneH:n.Ph+8},{p0:[v,c],p1:[7.4,c],part:r.ROOF,ao1:.7},{p0:[7.4,c],p1:[0,c+v*2.4],part:r.ROOF}],{tier:i,a0:a})}}function ne(e,t){let n=w,r=k,{y0:i,zLand:a,zFoot:o,zBack:s,top:c}=A(t,r),l=r.halfW,u={tier:-1,a01:.25},d=[0,1,0],f=[0,0,1],p=e=>[e[0],e[2]],m=e=>[e[0],e[1]-i];z(e,[-l,c,s],[l,c,s],[l,c,a],[-l,c,a],d,{...u,part:n.WALK,zoneH:3},p);for(let t=r.steps;t>=1;t--){let o=a+(r.steps-t)*r.tread,s=i+t*r.rise,c=s-r.rise-(t===1?.6:0);z(e,[-l,c,o],[l,c,o],[l,s,o],[-l,s,o],f,{...u,part:n.PLINTH,zoneH:3,ao:[.7,.7,.95,.95]},m),t<r.steps&&z(e,[-l,s,o-r.tread],[l,s,o-r.tread],[l,s,o],[-l,s,o],d,{...u,part:n.WALK,zoneH:3,ao:[.8,.8,1,1]},p)}let h=i-.8,g=i+r.rise+r.cheekH,_=c+r.cheekH,v=[[s,h],[o,h],[o,g],[a,_],[s,_]];for(let t of[-1,1]){for(let[a,o]of[[t*l,-t],[t*(l+r.cheekT),t]])R(e,v.map(([e,t])=>[a,t,e]),[o,0,0],{...u,part:n.PLINTH,zoneH:4,ao:[.65,.65,.95,1,1]},e=>[e[2]*o,e[1]-i]);let c=Math.min(t*l,t*(l+r.cheekT)),y=Math.max(t*l,t*(l+r.cheekT));z(e,[c,_,s],[y,_,s],[y,_,a],[c,_,a],d,{...u,part:n.WALK,zoneH:1},p);let b=I([0,o-a,_-g]);z(e,[c,_,a],[y,_,a],[y,g,o],[c,g,o],b,{...u,part:n.WALK,zoneH:1},p),z(e,[c,h,o],[y,h,o],[y,g,o],[c,g,o],f,{...u,part:n.PLINTH,zoneH:2},m)}}var U=Math.PI*2,W={value:new _(1,1,1)},G={value:new _(1,1,1)},K=`
uniform vec3 uBdRockTint;
vec3 limestone(vec3 wp, vec3 N, float mid) {
    float strata = wp.y * 0.42 + (vnoise(wp.xz * 0.011) - 0.5) * 6.0;
    float band = vnoise(vec2(strata, 3.7)) * 0.6 + vnoise(vec2(strata * 3.1, 9.1)) * 0.4 * mid;
    vec3 col = mix(vec3(0.15, 0.143, 0.128), vec3(0.27, 0.258, 0.232), band);
    float steep = 1.0 - smoothstep(0.35, 0.75, abs(N.y));
    float a = atan(N.z, N.x);
    float streak = vnoise(vec2(a * 9.0 + wp.x * 0.05 + wp.z * 0.05, wp.y * 0.03)) * mid;
    col *= mix(1.0, 0.6 + 0.42 * smoothstep(0.2, 0.8, streak), steep);
    float lichen = smoothstep(0.58, 0.82, vnoise(wp.xz * 0.13 + wp.y * 0.11));
    col = mix(col, vec3(0.19, 0.2, 0.12), lichen * 0.4 * mid);
    return col * uBdRockTint;
}
`;function q({vertex:e,fragment:t,uniforms:n={},side:r=0,extra:i={}}){return new l({uniforms:{...g,uBdRockTint:W,...n},vertexShader:e,fragmentShader:t,side:r,...i})}var J=Object.entries(w).map(([e,t])=>`const float TP_${e} = ${t.toFixed(1)};`).join(`
`),Y=`
${p}
attribute vec4 aPart;   // part, tier, angle 0..1 around its own axis, zone height (m)
attribute vec2 aUV;     // surface metres: u along, v up from the zone bottom
attribute float aAO;
uniform vec4 uTowerT[24]; // per tier: bays, window style, bartizans (0 = ordinary gallery), damage start (a01, -1 = none)
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vPart;
varying vec4 vTierS;
varying vec2 vUV;
varying float vAO;
void main() {
    vec3 wp = (modelMatrix * vec4(position, 1.0)).xyz;
    vWorldPos = wp;
    vNormal = normal;
    vPart = aPart;
    // looked up here (vertex-shader uniform arrays may be indexed dynamically everywhere); constant over a part
    vTierS = uTowerT[int(clamp(aPart.y, 0.0, 23.0) + 0.5)];
    vUV = aUV;
    vAO = aAO;
    gl_Position = farProject(wp);
}
`,X=`
${m}
${d}
${J}
uniform vec4 uTower;   // xz centre, base y, top y
uniform vec4 uTowerB;  // bays, pier fraction, loggia recess (m), buttress projection (m, first tier)
uniform vec4 uTowerG;  // gallery projection, major gallery projection, corbel height, major every n tiers
uniform vec4 uTowerC;  // first tier radius, -, -, -
uniform float uCeilingOn;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vPart;
varying vec4 vTierS;
varying vec2 vUV;
varying float vAO;

bool isPart(float p, float id) { return abs(p - id) < 0.5; }

vec3 skyAt(vec3 d) {
    float up = clamp(d.y, 0.0, 1.0);
    return mix(uHorizonColor, uZenithColor, pow(up, 0.42)) + sunGlow(dot(d, uSunDir)) * (1.0 - uNight);
}

// round-headed opening: p.x across (0 = centre), p.y up from the sill; hw half width, hr height of the straight part
float archSd(vec2 p, float hw, float hr) {
    if (p.y < hr) return max(abs(p.x) - hw, -p.y);
    return length(vec2(p.x, p.y - hr)) - hw;
}

// 1 inside (sd < 0), anti-aliased over w metres
float inside(float sd, float w) { return 1.0 - smoothstep(-w, w, sd); }

// dressed limestone: the same palette as the terrain rock (kit/backdrop.js limestone), courses instead of strata
vec3 towerStone(vec3 wp, vec2 uv, float mid) {
    float strata = wp.y * 0.42 + (vnoise(uv * vec2(0.011, 0.0)) - 0.5) * 6.0;
    float band = vnoise(vec2(strata, 3.7)) * 0.6 + vnoise(vec2(strata * 3.1, 9.1)) * 0.4 * mid;
    vec3 col = mix(vec3(0.15, 0.143, 0.128), vec3(0.27, 0.258, 0.232), band);
    float lichen = smoothstep(0.6, 0.85, vnoise(uv * 0.13 + wp.y * 0.05));
    col = mix(col, vec3(0.19, 0.2, 0.12), lichen * 0.25 * mid);
    return col;
}

void main() {
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    float dist = length(cameraPosition - wp);
    float pix = dist * 0.0013;              // ~ metres per pixel (50 deg fov at 720 px)
    float aw = max(pix * 0.75, 0.04);       // anti-alias width (m)
    float part = floor(vPart.x + 0.5);
    float tier = vPart.y;
    float a01 = vPart.z;
    float zoneH = vPart.w;
    float u = vUV.x;
    float v = vUV.y;
    vec2 d2 = wp.xz - uTower.xy;
    float r = length(d2);
    float y = wp.y - uTower.z;
    vec2 er = r > 0.01 ? d2 / r : vec2(1.0, 0.0);
    vec2 et = vec2(-er.y, er.x);
    float vertical = 1.0 - smoothstep(0.35, 0.7, abs(N.y));
    float mid = 1.0 - smoothstep(400.0, 2500.0, dist);

    // bays between the buttresses (bay centre: bx = 0); only meaningful on the tower's own drums.
    // wave 8: every tier has its own bay count / window style / gallery (world/terrain/mazeTower.js TOWER_TIERS)
    bool onTier = tier >= 0.0;
    // rounded: an interpolated varying is 15.99999, not 16 (the first-tier portal test below flickered on per pixel)
    float B = onTier ? floor(vTierS.x + 0.5) : uTowerB.x;
    float style = onTier ? floor(vTierS.y + 0.5) : 0.0;
    float bayF = a01 * B + 0.5;
    float bayI = floor(bayF);
    float bayW = 6.2831853 * r / B;
    float bx = (fract(bayF) - 0.5) * bayW;
    float pierFrac = B < 12.0 ? 0.3 : uTowerB.y;
    float pierW = bayW * pierFrac;
    float halfOpen = 0.5 * (bayW - pierW);
    float tierSeed = tier * 31.7;
    // far away a bay is only a few pixels wide: the buttresses take the drum's shading (no thin dark lines = no lattice look)
    float bayFar = smoothstep(0.08, 0.2, pix / max(bayW, 1.0));
    if (isPart(part, TP_BUTTRESS)) N = normalize(mix(N, vec3(er.x, N.y * 0.5, er.y), bayFar));
    bool major = onTier && vTierS.z > 0.5;
    float rel = r / uTowerC.x;              // radius relative to the first tier (buttresses shrink with it)

    // damage: about 1/9 of the way round on some tiers (ragged edges): soot-blackened, windows walled up, merlons gone
    float dmgK = 0.0;
    float dmgNear = 0.0;
    if (onTier && vTierS.w >= 0.0) {
        float da = fract(a01 - vTierS.w);
        float rag = vnoise(vec2(y * 0.07, tier * 3.0));
        float sd = max(da - 0.1 - 0.04 * rag, 0.01 + 0.015 * rag - da);
        float awA = max(aw / max(6.2831853 * r, 1.0), 0.0005);
        dmgK = inside(sd, awA);
        dmgNear = inside(abs(sd - 0.02) - 0.02, awA) * (1.0 - dmgK);
    }

    // ---- albedo
    vec3 alb = towerStone(wp, vUV, mid) * vec3(1.62, 1.5, 1.3);
    // each tier a slightly different batch of stone (rebuilt in different ages), dirtier low down
    float tt = hash12(vec2(tier * 1.37 + 3.0, 11.0));
    alb *= (0.9 + 0.17 * tt) * mix(vec3(1.0), vec3(1.05, 1.0, 0.92), step(0.55, tt));
    alb *= mix(0.84, 1.05, smoothstep(0.0, 1300.0, y));
    // large weathering patches (rain- and soot-darkened stone, paler renewed courses): read at any distance
    float patchN = vnoise(vec2(u * 0.012 + tier * 5.3, y * 0.01)) * 0.6 + vnoise(vec2(u * 0.035 - tier * 2.1, y * 0.03 + 7.0)) * 0.4;
    alb *= 0.86 + 0.26 * patchN;
    // block courses and joints (near only)
    bool rustic = isPart(part, TP_PLINTH) || isPart(part, TP_BASTION) || isPart(part, TP_GATE);
    float cH = rustic ? 2.3 : 1.6;
    float fineK = 1.0 - smoothstep(0.12, 0.45, pix / cH);
    float row = floor(v / cH);
    float bu = u / (cH * 2.3) + 0.5 * mod(row, 2.0);
    float blk = hash12(vec2(floor(bu), row + tierSeed));
    alb *= mix(1.0, 0.88 + 0.22 * blk, fineK * vertical);
    float jy = (0.5 - abs(fract(v / cH) - 0.5)) * cH;
    float jx = (0.5 - abs(fract(bu) - 0.5)) * cH * 2.3;
    float joint = max(1.0 - smoothstep(0.0, 0.07 + aw * 0.5, jy), 1.0 - smoothstep(0.0, 0.07 + aw * 0.5, jx));
    alb *= 1.0 - joint * (rustic ? 0.45 : 0.3) * fineK * vertical;
    // rain streaks under the ledges
    float streak = smoothstep(0.5, 0.85, vnoise(vec2(u * 0.16, tier * 7.0 + 1.0))) * smoothstep(zoneH * 0.15, zoneH, v);
    alb *= 1.0 - 0.2 * streak * vertical * mid;
    // repairs: paler, cleaner patches of newer stone (staggered 9-14 m x 6-8 m blocks), more of them around the damage
    if (onTier) {
        float rrow = floor(v / 7.0 + tier * 0.37);
        float rcol = floor(u / (9.0 + 5.0 * hash12(vec2(rrow, tierSeed + 4.0))) + 0.5 * mod(rrow, 2.0));
        float rp = hash12(vec2(rcol + tierSeed, rrow * 1.31 + 9.0));
        float repair = step(rp, 0.045 + 0.4 * dmgNear) * (1.0 - dmgK);
        alb = mix(alb, alb * vec3(1.17, 1.13, 1.04), repair * vertical);
    }
    // the damaged arc: soot and burn marks running upwards, darker towards the middle
    float soot = 0.55 + 0.45 * vnoise(vec2(u * 0.09, y * 0.02 + tier));
    alb *= mix(vec3(1.0), vec3(0.36, 0.34, 0.33) + 0.22 * soot, dmgK);

    // shading terms set per part
    float sunK = 1.0;      // direct-light visibility (self shadow of the overhangs and buttresses)
    float ambK = 1.0;
    float voidK = 0.0;     // 1 = looking into a dark opening (interior)
    float glow = 0.0;      // warm interior light at night (multiplied by uNight later)

    vec3 L = uSunDir;
    float Ln = dot(L.xz, er);
    float Lt = dot(L.xz, et);
    float LnC = max(Ln, 0.04);

    if (isPart(part, TP_WALL)) {
        // buttress side shadow on the wall between them (lower half: full projection, above the set-off: 55 %)
        float bp = uTowerB.w * rel * (v < zoneH * 0.55 ? 1.0 : 0.55);
        float sw = bp * abs(Lt) / LnC;
        float sx = sign(Lt) * bx;
        // far: the bays are only a few pixels wide, use the average shadow (no fine vertical stripes)
        sunK *= mix(1.0 - smoothstep(halfOpen - sw - aw, halfOpen - sw + aw, sx), 1.0 - clamp(sw / (2.0 * halfOpen), 0.0, 1.0), bayFar);
        // window rows per bay (style from the tier table), a few bays blind
        float wh = clamp(zoneH * 0.12, 5.0, 13.0);
        float ww = clamp(bayW * 0.07, 1.3, 2.3);
        float h1 = step(0.2, hash12(vec2(bayI + tierSeed, 1.0)));
        float h2 = step(0.2, hash12(vec2(bayI + tierSeed, 2.0)));
        // the plain wall band of a double arcade tier has no windows
        if (zoneH < 24.0) { h1 = 0.0; h2 = 0.0; }
        float w1s;
        float w2s;
        float cov1;
        float cov2;
        float wSize = ww;   // smallest feature, for the far fade
        float zArea = max(bayW * zoneH, 1.0);
        if (style > 1.5 && style < 2.5) {
            // 2: a pair of tall narrow lancets per bay with a round oculus above (wide 8-bay tiers)
            float pw = clamp(bayW * 0.032, 1.0, 1.9);
            float pwh = clamp(zoneH * 0.24, 7.0, 22.0);
            float off = pw * 1.9;
            float vp = zoneH * 0.28;
            w1s = max(inside(archSd(vec2(bx - off, v - vp), pw, pwh), aw), inside(archSd(vec2(bx + off, v - vp), pw, pwh), aw));
            float ocR = pw * 1.7;
            w2s = inside(length(vec2(bx, v - (vp + pwh + pw + ocR * 1.6))) - ocR, aw);
            cov1 = 4.0 * pw * (pwh + pw) / zArea;
            cov2 = 3.1416 * ocR * ocR / zArea;
            wSize = pw;
        } else if (style > 2.5) {
            // 3: three rows of small square-headed slits (narrow 32-bay tiers and the upper drums)
            float sw = clamp(bayW * 0.07, 0.8, 1.5);
            float sh = clamp(zoneH * 0.06, 2.5, 6.0);
            float r0 = inside(max(abs(bx) - sw, abs(v - zoneH * 0.22) - sh), aw);
            float r1 = inside(max(abs(bx) - sw, abs(v - zoneH * 0.48) - sh), aw);
            float r2 = inside(max(abs(bx) - sw, abs(v - zoneH * 0.74) - sh), aw);
            w1s = max(r0, r2);
            w2s = r1;
            cov1 = 8.0 * sw * sh / zArea;
            cov2 = 4.0 * sw * sh / zArea;
            wSize = sw;
        } else {
            // 0 (and 1): two rows of tall round-headed windows
            w1s = inside(archSd(vec2(bx, v - zoneH * 0.26), ww, wh), aw);
            w2s = inside(archSd(vec2(bx, v - zoneH * 0.62), ww, wh), aw);
            cov1 = 2.0 * ww * (wh + ww) / zArea;
            cov2 = cov1;
        }
        if (major || (style > 0.5 && style < 1.5)) {
            // 1 and the great galleries: a tall blind arcade (shallow recessed panels) with only the upper window row
            float bh = halfOpen * 0.82;
            float bd = archSd(vec2(bx, v - zoneH * 0.05), bh, zoneH * 0.8 - bh);
            float panel = inside(bd, aw);
            float lip = inside(abs(bd + 0.7) - 0.7, aw) * step(zoneH * 0.5, v);
            alb *= mix(1.0, 0.8, panel) * (1.0 - 0.3 * lip * (1.0 - bayFar));
            h1 = 0.0;
        }
        // in the damaged arc the windows are walled up (a paler infill where they were)
        float winFar = smoothstep(0.5, 1.6, pix / wSize);
        alb *= 1.0 + 0.16 * dmgK * max(w1s * h1, w2s * h2) * (1.0 - winFar);
        h1 *= 1.0 - dmgK;
        h2 *= 1.0 - dmgK;
        float w1 = w1s * h1;
        float w2 = w2s * h2;
        float lit1 = step(hash12(vec2(bayI + tierSeed, 7.7)), 0.11);
        float lit2 = step(hash12(vec2(bayI + tierSeed, 8.8)), 0.11);
        // far away the windows are sub-pixel: use their average coverage instead of the shape
        float win = mix(max(w1, w2), h1 * cov1 + h2 * cov2, winFar);
        float winLit = mix(max(w1 * lit1, w2 * lit2), lit1 * h1 * cov1 + lit2 * h2 * cov2, winFar);
        // the great portal on the first tier, facing the town (south, +z)
        // note (wave 8): bayI is an integer and B * 0.25 + 0.5 a half-integer, so this never matches; the portal has never
        // been drawn (the gatehouse is the entrance). Kept as it is so the approved look does not change.
        if (tier < 0.5 && abs(bayI - B * 0.25 - 0.5) < 0.5) {
            float ph = min(zoneH * 0.42, 52.0);
            float pd = archSd(vec2(bx, v), halfOpen * 0.8, ph - halfOpen * 0.8);
            float portal = inside(pd, aw);
            float frame = inside(abs(pd + 1.6) - 1.6, aw);
            alb *= 1.0 + 0.18 * frame;
            win = portal;
            winLit = portal * 1.6;
        }
        voidK = max(voidK, win * 0.95);
        glow += winLit * 0.9;
    } else if (isPart(part, TP_RECESS)) {
        // back wall of the arcade gallery: deep, mostly in shadow
        float d = uTowerB.z;
        float pierPhys = 6.2831853 * (r + d) / B * pierFrac;
        float hoR = 0.5 * (bayW - pierPhys);
        float bp = d + uTowerB.w * rel * 0.55;
        float sw = bp * abs(Lt) / LnC;
        float sx = sign(Lt) * bx;
        sunK *= mix(1.0 - smoothstep(hoR - sw - aw, hoR - sw + aw, sx), 1.0 - clamp(sw / (2.0 * hoR), 0.0, 1.0), bayFar);
        sunK *= 1.0 - smoothstep(zoneH - d * L.y / LnC - aw, zoneH - d * L.y / LnC + aw, v);
        alb *= 0.75;
        // an inner doorway per bay
        float door = inside(archSd(vec2(bx, v), min(3.5, hoR * 0.35), zoneH * 0.4), aw);
        voidK = max(voidK, door * 0.9 * (1.0 - smoothstep(0.6, 1.5, pix / 3.5)));
        float lit = step(hash12(vec2(bayI + tierSeed, 5.5)), 0.18) * (1.0 - dmgK);
        glow += lit * (0.35 + 0.25 * (1.0 - v / max(zoneH, 1.0))) + lit * door * 0.6;
        ambK *= 0.8;
    } else if (isPart(part, TP_SPANDREL)) {
        // arch heads spring from the pier caps: semicircles reaching up into this band
        float ad = length(vec2(bx, v)) - halfOpen;
        float arch = inside(ad, aw) * step(-aw, v);
        float ring = inside(abs(ad - 1.1) - 1.1, aw);
        alb *= 1.0 + 0.14 * ring;
        voidK = max(voidK, arch);
        float lit = step(hash12(vec2(bayI + tierSeed, 5.5)), 0.18) * (1.0 - dmgK);
        glow += arch * lit * 0.45;
        // shade under the gallery corbels
        float G = major ? uTowerG.y : uTowerG.x;
        float dy = G * L.y / LnC;
        float edgeV = zoneH + uTowerG.z * (major ? 1.4 : 1.0) - 1.0 - dy;
        sunK *= 1.0 - smoothstep(edgeV - aw, edgeV + aw, v);
    } else if (isPart(part, TP_CORBEL)) {
        // machicolation: corbels with dark drop-holes between them
        float q = abs(fract(u / 3.2) - 0.5) * 3.2;
        float bracket = 1.0 - smoothstep(0.55 - aw * 0.5, 0.55 + aw * 0.5, q);
        float farC = smoothstep(0.4, 1.2, pix / 1.2);
        alb *= mix(mix(0.35, 1.0, bracket), 0.6, farC);
    } else if (isPart(part, TP_PARAPET)) {
        // battlements: crenels in the upper part show the shadowed wall walk behind
        float q = abs(fract(u / 6.0) - 0.5) * 6.0;
        float crenel = (1.0 - smoothstep(1.25 - aw * 0.5, 1.25 + aw * 0.5, q)) * smoothstep(zoneH * 0.55 - aw, zoneH * 0.55 + aw, v);
        float farC = smoothstep(0.4, 1.2, pix / 2.5);
        voidK = max(voidK, mix(crenel, 0.42 * 0.45, farC) * 0.75);
        // damaged arc: the merlons are knocked off (an uneven broken top shows the wall walk behind)
        float brokenTop = zoneH * (0.35 + 0.25 * vnoise(vec2(u * 0.25, tier)));
        voidK = max(voidK, dmgK * inside(brokenTop - v, aw) * 0.75);
        // a string course along the foot of the parapet
        alb *= 1.0 + 0.12 * inside(abs(v - 0.6) - 0.5, aw);
    } else if (isPart(part, TP_WALK) || isPart(part, TP_LEDGE)) {
        alb *= 0.85;
    } else if (isPart(part, TP_BUTTRESS)) {
        alb *= 1.06;
    } else if (isPart(part, TP_BASTION)) {
        // arrow slits
        float q = abs(fract(u / 9.0) - 0.5) * 9.0;
        float slit = inside(max(q - 0.45, abs(v - zoneH * 0.5) - 3.0), aw);
        voidK = max(voidK, slit * (1.0 - smoothstep(0.5, 1.5, pix / 0.9)));
    } else if (isPart(part, TP_GATE)) {
        // gatehouse: a deep round-arched gate with a pale voussoir ring, battlements on top
        float gd = archSd(vec2(u, v), 8.0, 16.0);
        float gate = inside(gd, aw);
        float ring = inside(abs(gd - 1.4) - 1.4, aw);
        alb *= 1.0 + 0.15 * ring;
        float q = abs(fract(u / 6.0) - 0.5) * 6.0;
        float crenel = (1.0 - smoothstep(1.25 - aw * 0.5, 1.25 + aw * 0.5, q)) * step(zoneH * 0.92, v);
        // portcullis bars (near only)
        float bars = max(inside(abs(fract(u / 1.8) - 0.5) * 1.8 - 0.14, aw), inside(abs(fract(v / 2.2) - 0.5) * 2.2 - 0.14, aw));
        bars *= gate * (1.0 - smoothstep(0.3, 0.9, pix / 0.6));
        voidK = max(voidK, max(gate, crenel * 0.75));
        glow += gate * (0.3 + 0.45 * (1.0 - smoothstep(0.0, 22.0, v))) * (1.0 - 0.85 * bars);
    } else if (isPart(part, TP_BARTIZAN)) {
        // bartizans: four slit windows each; on most of the great galleries they are lit at night (a crown of lights)
        float q = abs(fract(a01 * 4.0) - 0.5) * 10.2;
        float slit = inside(max(q - 0.6, abs(v - zoneH * 0.55) - 2.2), aw);
        float slitFar = smoothstep(0.5, 1.5, pix / 1.2);
        float crown = step(hash12(vec2(tier, 4.4)), 0.7);
        voidK = max(voidK, slit * (1.0 - slitFar));
        glow += crown * mix(slit * 1.6, 0.35, slitFar);
    } else if (isPart(part, TP_ROOF)) {
        // conical stone-slab caps of the bartizans: dark grey
        alb = vec3(0.085, 0.085, 0.09) * (0.85 + 0.3 * vnoise(vUV * vec2(0.8, 2.0)));
    }
    // plinth: a little green and dirt low down
    if (rustic) alb = mix(alb, alb * vec3(0.8, 0.86, 0.7), (1.0 - smoothstep(0.0, 14.0, y)) * 0.6);

    // ---- light
    float ndl = max(dot(N, L), 0.0);
    vec3 interior = alb * 0.22;
    vec3 c = alb * (uSunColor * ndl * sunK + ambientLight(N) * vAO * ambK * (1.0 + 0.8 * uNight));
    vec3 ci = interior * (ambientLight(N) * 0.55 + uSunColor * ndl * 0.05);
    c = mix(c, ci, voidK);
    // lamplight inside: soft near, a little stronger far away (a lit opening is only a pixel or two there)
    vec3 glowC = vec3(1.0, 0.48, 0.17) * glow * uNight * mix(0.38, 0.75, smoothstep(800.0, 6000.0, dist));
    c += glowC;

    // fog: the landmark never disappears completely (capped); the upper tower dissolves into the sky
    vec3 dir = normalize(wp - cameraPosition);
    float f = min(fogAmount(cameraPosition, wp), 0.78);
    c = mix(c, hazeColor(dir), f);
    float dissolve = (1.0 - uCeilingOn) * smoothstep(500.0, 2450.0, y);
    c = mix(c, skyAt(dir), dissolve * 0.3);
    gl_FragColor = vec4(finalColorKeep(c, clamp(length(glowC) * 6.0, 0.0, 1.0)), 1.0 - dissolve * dissolve * (3.0 - 2.0 * dissolve));
}
`;function re(t,{ceiling:r}){let i=r?r.y+40:t.baseY+t.height,a=B(t,{topY:i,capital:!!r,...t.look??{}}),s=a.opts,c=new n;c.setAttribute(`position`,new e(a.position,3)),c.setAttribute(`normal`,new e(a.normal,3)),c.setAttribute(`aPart`,new e(a.part,4)),c.setAttribute(`aUV`,new e(a.uv,2)),c.setAttribute(`aAO`,new e(a.ao,1)),c.setIndex(new e(a.vertices>65535?a.index:new Uint16Array(a.index),1));let l=q({vertex:Y,fragment:X,uniforms:{uTower:{value:new y(t.x,t.z,t.baseY,i)},uTowerB:{value:new y(s.bays,s.pierFrac,s.recess,s.buttress)},uTowerG:{value:new y(s.gallery,s.galleryMajor,s.corbelH,s.majorEvery)},uTowerC:{value:new y(t.r,0,0,0)},uTowerT:{value:Array.from({length:24},(e,t)=>new y().fromArray(a.tierTable,t*4))},uCeilingOn:{value:+!!r}},extra:{transparent:!r}}),u=new o(c,l);return u.position.set(t.x,0,t.z),u.updateMatrixWorld(),u.matrixAutoUpdate=!1,u.frustumCulled=!1,u.name=`迷宮巨塔`,{mesh:u,vertices:a.vertices,triangles:a.triangles,tiers:a.tiers.length,topY:i}}function ie({y:e=-700,radius:t=19e3}={}){let i=[],a=[];i.push(0,0,0);for(let e=1;e<=72;e++){let n=e/72,r=60+(t-60)*n**2.2;for(let e=0;e<160;e++){let t=e/160*U;i.push(Math.cos(t)*r,0,Math.sin(t)*r)}}for(let e=0;e<160;e++)a.push(0,1+(e+1)%160,1+e);for(let e=1;e<72;e++){let t=1+(e-1)*160,n=1+e*160;for(let e=0;e<160;e++){let r=(e+1)%160;a.push(t+e,t+r,n+e,t+r,n+r,n+e)}}let s=new n;s.setAttribute(`position`,new r(i,3)),s.setIndex(a);let c=q({vertex:`
${m}
${p}
uniform vec3 uFollow;
uniform float uSeaY;
uniform float uTime;
uniform vec4 uWind;
varying vec3 vWorldPos;
varying float vBillow;
#ifndef WTH_DRIFT_U
#define WTH_DRIFT_U
uniform vec4 uWthGust;
uniform vec4 uWthDrift; // 9C: zw = integrated wind direction x cloud speed
#endif
void main() {
    vec3 wp = position + vec3(uFollow.x, 0.0, uFollow.z);
    vec2 drift = uWthDrift.zw * 1.5; // wave 9: no sideways sweep when the wind turns (9C)
    float b = fbm((wp.xz - drift) * 0.0011, 4);
    vBillow = b;
    wp.y = uSeaY + (b - 0.5) * 160.0;
    vWorldPos = wp;
    gl_Position = farProject(wp);
}
`,fragment:`
${m}
${d}
uniform float uTime;
uniform vec4 uWind;
#ifndef WTH_DRIFT_U
#define WTH_DRIFT_U
uniform vec4 uWthGust;
uniform vec4 uWthDrift;
#endif
uniform float uSeaY;
varying vec3 vWorldPos;
varying float vBillow;
void main() {
    vec3 wp = vWorldPos;
    float dist = length(cameraPosition - wp);
    vec2 drift = uWthDrift.zw * 1.5;
    vec2 q = (wp.xz - drift) * 0.0011;
    // billow tops: brighter where higher, a faint lit rim toward the sun, blue-grey troughs
    float fine = fbm((wp.xz - drift) * 0.006 + 7.0, 4) * (1.0 - smoothstep(3000.0, 12000.0, dist));
    float h = clamp(vBillow + (fine - 0.5) * 0.35, 0.0, 1.0);
    vec2 toSun = normalize(uSunDir.xz + 1e-4);
    float lit = fbm(q + toSun * 0.04, 4);
    float shade = clamp((vBillow - lit) * 5.0 + 0.6, 0.0, 1.0);
    float day = 1.0 - uNight;
    vec3 bright = uSunColor * 0.5 * max(uSunDir.y + 0.15, 0.0) * 1.4 + uSkyAmbient * 1.1;
    vec3 dark = uSkyAmbient * 0.75 + uHorizonColor * 0.12;
    vec3 c = mix(dark, bright, smoothstep(0.25, 0.75, h) * (0.55 + 0.45 * shade) * day + 0.12 * uNight);
    c += uNight * (uZenithColor * 1.4 + vec3(0.002, 0.003, 0.006) * (0.5 + h));
    // far: fades into the horizon haze (matches the sky below the horizon)
    vec3 dir = normalize(wp - cameraPosition);
    float f = 1.0 - exp(-dist * 0.00012);
    f = max(f, smoothstep(9000.0, 18000.0, dist));
    c = mix(c, hazeColor(dir), f);
    gl_FragColor = vec4(finalColor(c), 1.0);
}
`,uniforms:{uFollow:{value:new _},uSeaY:{value:e}}}),l=new o(s,c);return l.frustumCulled=!1,l.matrixAutoUpdate=!1,l.renderOrder=20,l.name=`雲海`,{mesh:l,vertices:s.attributes.position.count}}function ae(e,t){let i=e.FLOOR1,a=i.ceiling,[c,l]=i.center,u=[],f=[],h=[];u.push(c,a.y,l,0);for(let e=1;e<=120;e++){let t=e/120,n=a.r*t**.9;h.push(n);for(let e=0;e<384;e++){let t=e/384*U;u.push(c+Math.cos(t)*n,a.y,l+Math.sin(t)*n,0)}}let g=[[a.r+30,a.y+a.thick*.35,1],[a.r+10,a.y+a.thick,2]];for(let[e,t,n]of g)for(let r=0;r<384;r++){let i=r/384*U;u.push(c+Math.cos(i)*e,t,l+Math.sin(i)*e,n)}for(let e=0;e<384;e++)f.push(0,1+e,1+(e+1)%384);let _=120+g.length;for(let e=1;e<_;e++){let t=1+(e-1)*384,n=1+e*384;for(let e=0;e<384;e++){let r=(e+1)%384;f.push(t+e,n+e,t+r,t+r,n+e,n+r)}}let v=[],b=[];for(let e=0;e<u.length;e+=4)v.push(u[e],u[e+1],u[e+2]),b.push(u[e+3]);let x=new n;x.setAttribute(`position`,new r(v,3)),x.setAttribute(`aTag`,new r(b,1)),x.setIndex(f);let S=`
${m}
${p}
attribute float aTag;
uniform vec4 uCeil; // centre xz, y, radius
varying vec3 vWorldPos;
varying vec3 vN;
varying float vTag;
varying float vHang;
float hang(vec2 p) {
    // drooping rock: broad swells + clustered bulbous knobs (old dripstone), thinner toward the rim
    float big = fbm(p * 0.0011 + 4.0, 4);
    float knob = pow(max(fbm(p * 0.0042 + 2.0, 3) - 0.42, 0.0) * 1.9, 1.6);
    float edge = 1.0 - smoothstep(uCeil.w * 0.85, uCeil.w, length(p - uCeil.xy));
    return (big * 16.0 + knob * 34.0) * (0.3 + 0.7 * edge);
}
void main() {
    vec3 wp = position;
    vTag = aTag;
    float h = 0.0;
    vN = vec3(0.0, -1.0, 0.0);
    if (aTag < 0.5) {
        h = hang(wp.xz);
        float e = 8.0;
        float hx = (hang(wp.xz + vec2(e, 0.0)) - h) / e;
        float hz = (hang(wp.xz + vec2(0.0, e)) - h) / e;
        vN = normalize(vec3(hx, -1.0, hz));
    } else if (aTag < 1.5) {
        h = hang(wp.xz) * 0.3 - (fbm(wp.xz * 0.004, 3) - 0.5) * 40.0;
    }
    wp.y -= h;
    vHang = h;
    vWorldPos = wp;
    gl_Position = farProject(wp);
}
`,C=`
${m}
${d}
${K}
uniform vec4 uCeil;
varying vec3 vWorldPos;
varying vec3 vN;
varying float vTag;
varying float vHang;
void main() {
    vec3 wp = vWorldPos;
    float dist = length(cameraPosition - wp);
    vec3 c;
    if (vTag < 0.5) {
        vec3 N = normalize(vN);
        // dark grey-brown rock, paler on the hanging knobs (closer to the lit ground), dark in the recesses
        float m = fbm(wp.xz * 0.0035 + 9.0, 3);
        vec3 alb = mix(vec3(0.13, 0.125, 0.115), vec3(0.24, 0.225, 0.2), m);
        alb *= 0.55 + 0.6 * smoothstep(4.0, 34.0, vHang);
        // wet dripstone streaks
        alb *= 0.85 + 0.25 * vnoise(wp.xz * 0.05);
        // light: bounce from the sunny ground below, sky pouring in at the rim (from the outside)
        vec2 outDir = normalize(wp.xz - uCeil.xy + 1e-3);
        float r = length(wp.xz - uCeil.xy);
        float rimLight = smoothstep(uCeil.w * 0.5, uCeil.w, r);
        float faceOut = clamp(dot(N.xz, outDir) * 1.5 + 0.3, 0.0, 1.0);
        vec3 ground = uGroundAmbient * 2.6 + uSunColor * vec3(0.06, 0.07, 0.04) * max(uSunDir.y, 0.0);
        vec3 lit = ground * clamp(-N.y * 0.7 + 0.3, 0.0, 1.0) + uHorizonColor * (0.06 + 0.5 * rimLight * faceOut);
        c = alb * lit;
    } else {
        // the side of the slab, outside the rim: in the sun
        vec3 N = normalize(cross(dFdx(wp), dFdy(wp)));
        if (dot(N, cameraPosition - wp) < 0.0) N = -N;
        vec3 alb = limestone(wp, N, 1.0 - smoothstep(400.0, 2500.0, dist)) * 0.8;
        c = alb * (uSunColor * max(dot(N, uSunDir), 0.0) + ambientLight(N));
    }
    vec3 dir = normalize(wp - cameraPosition);
    float f = 1.0 - exp(-dist * 0.00026);
    f = max(f, fogAmount(cameraPosition, wp));
    c = mix(c, hazeColor(dir), min(f, 0.92));
    gl_FragColor = vec4(finalColor(c), 1.0);
}
`,w={value:new y(c,l,a.y,a.r)},T=q({vertex:S,fragment:C,uniforms:{uCeil:w},side:2}),E=new o(x,T);E.frustumCulled=!1,E.matrixAutoUpdate=!1,E.name=`上一層底面`;let D=oe(i.pillars,a,t),O=q({vertex:`
${p}
varying vec3 vWorldPos;
varying vec3 vNormal;
void main() {
    vWorldPos = position;
    vNormal = normal;
    gl_Position = farProject(position);
}
`,fragment:`
${m}
${d}
${s}
${K}
uniform vec4 uCeil;
varying vec3 vWorldPos;
varying vec3 vNormal;
void main() {
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    float dist = length(cameraPosition - wp);
    vec3 alb = limestone(wp, N, 1.0 - smoothstep(400.0, 2500.0, dist));
    // under the slab the sun reaches only the lower part at a slant; keep it simple: dimmer toward the top
    float up = smoothstep(uCeil.z * 0.35, uCeil.z, wp.y);
    float sunVis = sunShadow(wp, N, 1.0) * (1.0 - 0.7 * up);
    vec3 c = alb * (uSunColor * max(dot(N, uSunDir), 0.0) * sunVis + ambientLight(N) * (1.0 - 0.4 * up));
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
}
`,uniforms:{uCeil:w}}),k=new o(D,O);return k.frustumCulled=!1,k.matrixAutoUpdate=!1,k.name=`支撐岩柱`,{meshes:[E,k],vertices:x.attributes.position.count+D.attributes.position.count}}function oe(e,t,i){let a=[],o=[];e.forEach((e,n)=>{let r=i(e.x,e.z)-12,s=t.y+30,c=a.length/3;for(let t=0;t<=40;t++){let i=t/40,o=r+(s-r)*i,c=e.r*(1+2.2*Math.max(0,.32-i)**1.6*4+1.6*Math.max(0,i-.7)**1.7*5.5);for(let t=0;t<=48;t++){let r=t/48*U,s=Math.sin(r*11+i*2.5+n)*.06+Math.sin(r*5-i*1.5+n*2)*.08,l=(S(r*3+n*10,i*9,7+n)-.5)*.25,u=c*(1+s+l);a.push(e.x+Math.cos(r)*u,o,e.z+Math.sin(r)*u)}}for(let e=0;e<40;e++)for(let t=0;t<48;t++){let n=c+e*49+t,r=n+48+1;o.push(n,r,n+1,n+1,r,r+1)}});let s=new n;return s.setAttribute(`position`,new r(a,3)),s.setIndex(o),s.computeVertexNormals(),s}function se(e){let t=[],i=[];for(let n of e){let e=x(n.seed),r=Math.cos(n.leanDir)*n.lean,a=Math.sin(n.leanDir)*n.lean,o=t.length/3,s=n.y-6,c=1+Math.floor(e()*3),l=e()*U;for(let e=0;e<=14;e++){let i=e/14,o=s+(n.h+6)*i,u=n.r*(1+.9*Math.max(0,.25-i)*4)*(1-.25*i)*Math.sqrt(Math.max(0,1-Math.max(0,i-.78)/.22*.92));e===14&&(u=0);for(let e=0;e<=18;e++){let s=e/18*U,d=1+.18*Math.sin(s*c+l)+(S(s*2.5,i*5,n.seed&1023)-.5)*.5+(S(s*7,i*14,n.seed>>3&1023)-.5)*.18,f=u*d,p=(n.h+6)*i;t.push(n.x+Math.cos(s)*f+r*p,o,n.z+Math.sin(s)*f+a*p)}}for(let e=0;e<14;e++)for(let t=0;t<18;t++){let n=o+e*19+t,r=n+18+1;i.push(n,r,n+1,n+1,r,r+1)}}let a=new n;a.setAttribute(`position`,new r(t,3)),a.setIndex(i),a.computeVertexNormals();let c=q({vertex:`
${p}
varying vec3 vWorldPos;
varying vec3 vNormal;
void main() {
    vWorldPos = position;
    vNormal = normal;
    gl_Position = farProject(position);
}
`,fragment:`
${m}
${d}
${s}
${K}
varying vec3 vWorldPos;
varying vec3 vNormal;
void main() {
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    float dist = length(cameraPosition - wp);
    float mid = 1.0 - smoothstep(300.0, 1500.0, dist);
    vec3 alb = limestone(wp, N, mid) * 0.9;
    // vertical erosion grooves
    float ang = atan(N.z, N.x);
    alb *= 0.78 + 0.3 * smoothstep(0.2, 0.8, vnoise(vec2(ang * 4.0 + wp.x * 0.02, wp.y * 0.05)));
    // bushes clinging to the ledges (flat-ish facing up)
    float ledge = smoothstep(0.55, 0.85, N.y) * smoothstep(0.45, 0.7, vnoise(wp.xz * 0.5 + wp.y));
    alb = mix(alb, vec3(0.04, 0.065, 0.02), ledge * 0.85);
    float sunVis = sunShadow(wp, N, 1.0);
    vec3 c = alb * (uSunColor * max(dot(N, uSunDir), 0.0) * sunVis + ambientLight(N));
    c += alb * townLampLight(wp, N);
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
}
`}),l=new o(a,c);return l.frustumCulled=!1,l.matrixAutoUpdate=!1,l.name=`奇岩`,{mesh:l,vertices:a.attributes.position.count}}var Z=`
vec3 bdfForestTint(float s) {
    vec3 t = mix(vec3(0.88, 0.94, 0.97), vec3(1.1, 1.05, 1.02), s);
    return mix(t, vec3(1.4, 1.2, 1.3), step(0.86, s) * 0.5);
}
// forest season colour: the same formula as the real trees (objects/trees/shaders.js treSeason; kit/uniforms.js uSeason*)
uniform vec3 uSeasonA;
uniform vec3 uSeasonB;
uniform vec3 uSeasonEver;
uniform vec4 uSeasonSnow;
// k: snow multiplier (1 = broadleaf crowns; the conifer cones use the real firs' far-crown boost, objects/trees fir uTreK2.w)
vec3 bdfSeason(vec3 alb, float s, float rootY, float up, float k) {
    float ever = smoothstep(uSeasonSnow.x, uSeasonSnow.y, rootY);
    vec3 c = alb * mix(mix(uSeasonA, uSeasonB, smoothstep(0.45, 1.0, fract(s * 7.13))), uSeasonEver, ever);
    return mix(c, vec3(0.6, 0.64, 0.7), clamp(ever * uSeasonSnow.z * k * smoothstep(0.1, 0.7, up), 0.0, 1.0));
}
`,ce=`
${m}
${p}
attribute vec4 aCrown; // x, ground y, z, radius
uniform vec4 uSeasonSnow; // xy snow line band, w: crowns above it are conifers (floor 9 firs)
#ifdef BDF_FADE
uniform vec2 uBdfFade; // horizontal distance band of the fade-in (the real trees fade out over the same band)
varying float vBdfFade;
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vSeed;
varying float vUp;
varying float vRootY;
varying float vCone;
void main() {
    float r = aCrown.w;
    vRootY = aCrown.y;
    float seed = hash12(aCrown.xz);
    vSeed = seed;
#ifdef BDF_FADE
    vBdfFade = smoothstep(uBdfFade.x, uBdfFade.y, length(cameraPosition.xz - aCrown.xz));
    if (vBdfFade <= 0.0) {
        // still a real tree here: the whole crown collapses outside the clip volume
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
    }
#endif
    vec3 p = position;
    // lumpy crown: a few bulges, flattened bottom, a bit taller than wide
    float lump = 1.0 + 0.22 * sin(p.x * 3.0 + seed * 20.0) * sin(p.z * 2.6 + seed * 13.0) + 0.12 * sin(p.y * 4.0 + seed * 7.0);
#ifdef BDF_FINE
    // fine near ring (floor 8's 50 m giant-tree crowns, 642 vertices): smaller leafy bulges on top of the big ones, so a
    // crown seen up close is a cluster of rounded clumps instead of a smooth balloon
    lump += 0.07 * sin(p.x * 9.0 + seed * 31.0) * sin(p.y * 8.0 + seed * 17.0) * sin(p.z * 9.5 + seed * 5.0);
#endif
    p *= lump;
    p.y = p.y < 0.0 ? p.y * 0.45 : p.y * (0.85 + 0.3 * seed);
    vUp = position.y;
    vec3 wp = vec3(aCrown.x, aCrown.y + r * (0.95 + 0.25 * seed), aCrown.z) + p * r;
    // shading normal like the real trees' crowns: the crown ellipsoid with a slight upward bias
    vec3 nrm = normal + vec3(0.0, 0.08, 0.0);
    vCone = 0.0;
    // conifer crown above the snow line (12-05, floor 9's firs, objects/trees fir: a tall tiered cone, as tall as the
    // real tree here, forest.js heightPerR 2.05 x radius): the upper half of the ball becomes the cone's side, the lower
    // half its flat base
    if (uSeasonSnow.w * smoothstep(uSeasonSnow.x, uSeasonSnow.y, aCrown.y) > 0.5) {
        float ht = 2.05 * r * (0.86 + 0.18 * seed);
        float rc = 0.19 * ht;
        float rho = length(position.xz);
        vec2 dir = rho > 1e-4 ? position.xz / rho : vec2(1.0, 0.0);
        float yn = position.y > 0.0 ? 1.0 - rho : 0.0;
        // tiers: each one wide at its bottom rim, tucked in at its top; the rims wobble around the trunk
        float saw = fract(yn * 6.0 + seed * 3.0);
        float wob = 1.0 + 0.1 * sin(atan(dir.y, dir.x) * 3.0 + seed * 20.0);
        float rad = rc * rho * mix(1.0, 0.78, saw) * wob;
        wp = vec3(aCrown.x + dir.x * rad, aCrown.y + (0.04 + 0.96 * yn) * ht, aCrown.z + dir.y * rad);
        nrm = position.y > 0.0 ? vec3(dir.x * ht, rc, dir.y * ht) : vec3(0.0, -1.0, 0.0);
        vUp = position.y > 0.0 ? yn * 2.0 - 1.0 : -1.0;
        vCone = 1.0;
    }
    vWorldPos = wp;
    vNormal = normalize(nrm);
    gl_Position = farProject(wp);
}
`,le=`
${m}
${d}
${s}
uniform vec4 uWind;
uniform float uTime;
${u}
${Z}
#ifdef BDF_FADE
varying float vBdfFade;
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vSeed;
varying float vUp;
varying float vRootY;
varying float vCone;
// mean colour of the beech leaf atlas (linear) and its translucent glow, as in the trees' shader
const vec3 BDF_LEAF = vec3(0.0325, 0.07, 0.0145);
uniform vec3 uBdCrownTint;
const vec3 BDF_GLOW = vec3(0.9, 1.2, 0.4);
void main() {
#ifdef BDF_FADE
    // the same 4x4 Bayer threshold as the trees (treDither), the other half of the pixels
    vec2 a = floor(gl_FragCoord.xy);
    vec2 h = floor(a * 0.5);
    float b = fract(dot(a, vec2(0.5, a.y * 0.75))) + fract(dot(h, vec2(0.5, h.y * 0.75))) * 0.25 + 0.03125;
    if (b >= vBdfFade) discard;
#endif
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - wp);
    vec3 L = uSunDir;
    float dist = length(cameraPosition - wp);
    vec3 alb = BDF_LEAF * bdfForestTint(vSeed) * uBdCrownTint;
    // conifer cones (12-05 03:50): their steep sides barely face up, so the snow went to 0.3 at most and the far firs were
    // dark green specks next to the white near ones; use the height on the cone and the real firs' far-crown snow boost (2.5x)
    alb = bdfSeason(alb, vSeed, vRootY, mix(N.y * 0.4 + (vUp * 0.5 + 0.5) * 0.6, 0.35 + 0.65 * (vUp * 0.5 + 0.5), vCone), 1.0 + 1.5 * vCone);
    // leaf clumps like the real trees' crowns at this distance: light and dark, with a little relief
    // (bump from the screen-space gradient of the clump pattern: no extra noise), fading out where they get sub-pixel
    float nearK = 1.0 - smoothstep(200.0, 1000.0, dist);
    float cl = mix(0.5, vnoise(wp.xz * 0.3 + vec2(0.21, -0.33) * wp.y), nearK);
    vec3 dpdx = dFdx(wp);
    vec3 dpdy = dFdy(wp);
    vec3 r1 = cross(dpdy, N);
    vec3 r2 = cross(N, dpdx);
    float det = dot(dpdx, r1);
    if (abs(det) > 1e-9) {
        N = normalize(abs(det) * N - sign(det) * (dFdx(cl) * r1 + dFdy(cl) * r2) * 0.9 * nearK);
    }
    alb *= 0.6 + 0.55 * cl;
    // depth in the crown: the lower part and the clefts are deeper (darker), like the trees' crown depth
    float depth = mix(0.5, 0.15, smoothstep(-0.7, 0.6, vUp)) + 0.35 * (1.0 - cl) - 0.12;
    float nl = dot(N, L);
    float diff = clamp(nl * 0.6 + 0.4, 0.0, 1.0);
    float vis = sunShadow(wp, N, 1.0) * cloudShadow(wp);
    float ao = mix(1.0, 0.3, smoothstep(0.0, 0.9, depth));
    float lit = diff * vis * mix(1.0, 0.45, depth);
    float back = clamp(-nl, 0.0, 1.0);
    float through = pow(clamp(dot(-V, L), 0.0, 1.0), 3.0);
    vec3 c = alb * (uSunColor * lit + ambientLight(N) * ao);
    c += alb * BDF_GLOW * 0.7 * uSunColor * (back * 0.75 + through * 0.7) * vis * mix(1.0, 0.45, depth);
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
}
`;function Q(e){let t=new f(1,e);t.deleteAttribute(`normal`),t.deleteAttribute(`uv`);let n=b(t);return n.setAttribute(`normal`,n.attributes.position.clone()),n}function $(e,t,n,r){let i=new a;i.index=e.index,i.setAttribute(`position`,e.attributes.position),i.setAttribute(`normal`,e.attributes.normal),i.setAttribute(`aCrown`,t),i.instanceCount=t.count;let s=new o(i,n);return s.frustumCulled=!1,s.matrixAutoUpdate=!1,s.name=r,s}function ue(e,n=1){let r=(e,t=!1)=>{let n=q({vertex:ce,fragment:le,uniforms:{uBdCrownTint:G,...e?{uBdfFade:{value:new i(0,0)}}:{}}});return(e||t)&&(n.defines={...e?{BDF_FADE:1}:{},...t?{BDF_FINE:1}:{}}),n.uniforms.uCloudShadow=h,n},a=Q(0),o=$(a,new v(e,4),r(!1),`闊葉林（遠景樹冠）`),s=Q(n),c=r(!1,n>=3),l=r(!0),u={};for(let[n,r,i]of[[`band`,l,`交接帶`],[`outer`,c,`近環`]]){let a=new v(new Float32Array(e.length),4);a.setUsage(t);let c=$(s,a,r,`闊葉林（遠景樹冠·${i}）`);c.geometry.instanceCount=0,o.add(c),u[n]=c}let d={setFade(e,t){l.uniforms.uBdfFade.value.set(e,t)},fill(e,t,n){let r=u[e],i=r.geometry.attributes.aCrown;n=Math.min(n,i.count),i.array.set(t.subarray(0,n*4)),i.clearUpdateRanges(),i.addUpdateRange(0,n*4),i.needsUpdate=!0,r.geometry.instanceCount=n},clear(){for(let e of Object.values(u))e.geometry.instanceCount=0},get counts(){return{band:u.band.geometry.instanceCount,outer:u.outer.geometry.instanceCount}}};return o.userData.bdfRing=d,{mesh:o,instances:e.length/4,vertices:e.length/4*a.attributes.position.count}}function de({map:e,heightAt:t,ceiling:n=!1,forest:r=!0,crownCell:i=20,crownRingDetail:a=1}){let o=e.FLOOR1;W.value.set(...o.palette?.rockTint??[1,1,1]),G.value.set(...o.palette?.crownTint??[1,1,1]);let s=o.palette?.season;g.uSeasonA.value.set(...s?.a??[1,1,1]),g.uSeasonB.value.set(...s?.b??s?.a??[1,1,1]),g.uSeasonEver.value.set(...s?.ever??[1,1,1]),g.uSeasonSnow.value.set(...s?.snow??[1e6,1e6+1,0],+!!s?.conifer);let l=new c;l.name=`遠景`;let u={},d=re(o.tower,{ceiling:n?o.ceiling:null});l.add(d.mesh),u.tower=d.vertices;let f=ie({y:-400});l.add(f.mesh),u.cloudSea=f.vertices;let p=se(o.pinnacles);l.add(p.mesh),u.pinnacles=p.vertices;let m=null;if(r){let t=performance.now(),n=ue(e.forestCrowns(i,4e4),a);m=n.mesh,l.add(n.mesh),u.crowns=n.instances,u.crownVertices=n.vertices,u.crownMs=Math.round(performance.now()-t)}let h=[];if(n){let n=ae(e,t);h=n.meshes;for(let e of n.meshes)l.add(e);u.ceiling=n.vertices}return{group:l,tower:d,forest:m,pinnacles:p.mesh,ceiling:h,update(e){f.mesh.material.uniforms.uFollow.value.set(e.x,0,e.z)},stats:()=>u,dispose(){l.traverse(e=>{e.isMesh&&(e.geometry.dispose(),e.material.dispose())})}}}export{j as n,de as t};