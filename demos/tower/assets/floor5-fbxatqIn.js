const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./cityLab-CF6mZabI.js","./buildings-BrAkmi7r.js","./mesh-BLiAT_Yf.js","./rng-DV47Ajgr.js","./citywall-Cpjc7way.js","./streetkit-DDS6TMta.js","./spirittree-r7xd89_T.js","./register-BpVMSLVW.js","./buildPool-CcJN3cPW.js","./streetkit3-BaZph0z0.js","./cavekit-C_xnKVu0.js","./floor5-CIgMFLxQ.js","./rolldown-runtime-DK3Fl9T5.js","./noise-DpJcf28Z.js","./index-CA8xX8ap.js","./terrain-BQlPmTh-.js","./floor1-BHmiJXEs.js","./weather-LGnqVuEM.js","./index-CydF327w.css","./trees-XWYfNKwY.js"])))=>i.map(i=>d[i]);
import{t as e}from"./rolldown-runtime-DK3Fl9T5.js";import{a as t,c as n,i as r,n as i,o as a}from"./floor5-CIgMFLxQ.js";import{Da as o,K as s,Qt as c,bn as l,br as u,c as d,cn as f,ga as p,i as m,n as h,o as g,s as _,t as v,u as y,vo as b,yn as x,yo as S}from"./terrain-BQlPmTh-.js";import{t as C}from"./backdrop-Be5kVh2n.js";import{t as w}from"./forest-CENOsaHP.js";import{n as T,s as E,t as D}from"./scatterShader-BGMukHb_.js";import{t as O}from"./index-CA8xX8ap.js";var k=500,A=300,j=9,M=`
attribute vec4 iP0; // ax, az, bx, bz
attribute vec4 iP1; // ground y at a, ground y at b, height, thickness
attribute vec2 iP2; // seed 0..1, kind
uniform vec4 uRfHide; // x0, z0, x1, z1: far instances whose midpoint is inside are collapsed (the near tier draws them)
varying vec3 vWorldPos;
varying vec3 vLocal; // metres along the wall, height above the ground line, across (-0.5..0.5)
varying vec2 vInst;
float rfHash(float n) { return fract(sin(n) * 43758.5453); }
float rfNoise(float x) {
    float i = floor(x);
    float f = fract(x);
    float u = f * f * (3.0 - 2.0 * f);
    return mix(rfHash(i), rfHash(i + 1.0), u);
}
// broken top: 0.18..1 of the wall height along the wall (corners stand higher, some walls slump in the middle)
float rfProfile(float s, float len, float seed) {
    float n = rfNoise(s * 0.55 + seed * 97.0) * 0.62 + rfNoise(s * 1.9 + seed * 31.0) * 0.38;
    float p = 0.56 + 0.44 * n;
    float e = min(s, len - s);
    p = mix(1.0, p, smoothstep(0.0, 2.2, e));
    float slump = step(0.62, fract(seed * 7.31)) * (1.0 - smoothstep(0.0, len * 0.28 + 1.0, abs(s - len * (0.2 + 0.6 * fract(seed * 13.7))))) * 0.55;
    return clamp(p - slump, 0.18, 1.0);
}
void main() {
    vec2 a = iP0.xy;
    vec2 b = iP0.zw;
    vec2 d = b - a;
    float len = length(d);
    float t = iP1.w;
    vec2 dir = len > 0.01 ? d / len : vec2(0.7071, 0.7071);
    if (len < 0.01) {
        // a column: a square pillar t wide
        len = t;
        a -= dir * t * 0.5;
    }
    vec2 side = vec2(-dir.y, dir.x);
    float s = position.x * len;
    float base = mix(iP1.x, iP1.y, position.x);
    float prof = iP2.y > 4.5 ? 1.0 : rfProfile(s, len, iP2.x);
    float top = base + iP1.z * prof;
    float y = position.y > 0.5 ? top : base - 1.0;
    float th = t * (position.y > 0.5 ? 0.86 : 1.0);
    vec2 p = a + dir * s + side * position.z * th;
    vec3 wp = vec3(p.x, y, p.y);
#ifdef RF_FAR
    vec2 mid = (iP0.xy + iP0.zw) * 0.5;
    if (mid.x > uRfHide.x && mid.x < uRfHide.z && mid.y > uRfHide.y && mid.y < uRfHide.w) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
    }
#endif
    vWorldPos = wp;
    vLocal = vec3(s, y - base, position.z);
    vInst = iP2;
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`,N=`
${_}
${g}
${d}
uniform vec4 uWind;
uniform float uTime;
${h}
${T}
#ifndef SHADOW_PASS
${D}
#endif
varying vec3 vWorldPos;
varying vec3 vLocal;
varying vec2 vInst;
float rfHash2(float n) { return fract(sin(n) * 43758.5453); }
void main() {
#ifdef SHADOW_PASS
    gl_FragColor = vec4(1.0);
#else
    vec3 wp = vWorldPos;
    vec3 N = normalize(cross(dFdx(wp), dFdy(wp)));
    if (dot(N, cameraPosition - wp) < 0.0) N = -N;
    float dist = length(cameraPosition - wp);
    float seed = vInst.x;
    // old dark grey-brown stone, a little different per wall
    float tone = fract(seed * 17.31);
    vec3 stone = mix(vec3(0.062, 0.058, 0.052), vec3(0.112, 0.102, 0.09), tone);
    stone *= mix(vec3(1.0), vec3(1.05, 1.0, 0.92), step(0.7, fract(seed * 3.7)));
    float vert = 1.0 - smoothstep(0.45, 0.8, abs(N.y));
    float detail = 1.0 - smoothstep(50.0, 200.0, dist);
    if (detail > 0.0) {
        // coursed blocks: 0.52 m courses, staggered vertical joints, each block a little lighter or darker
        // uneven courses: each course 0.38..0.72 m (warp the height so course lines wander a little)
        float yy = vLocal.y + 0.06 * sin(vLocal.x * 0.9 + seed * 20.0);
        float cy = yy / 0.55 + seed * 5.0;
        float ci = floor(cy);
        float fy = fract(cy);
        float bw = 0.85 + 0.55 * rfHash2(ci * 1.7 + seed * 13.0);
        float sx = (vLocal.x + ci * 0.47) / bw;
        float fx = fract(sx);
        float joint = max(1.0 - smoothstep(0.0, 0.08, fy), 1.0 - smoothstep(0.0, 0.05, min(fx, 1.0 - fx)));
        float blk = rfHash2(floor(sx) * 7.13 + ci * 3.31 + seed * 11.0);
        float k = detail * vert;
        stone *= mix(1.0, 0.7 + 0.55 * blk * blk, k);
        stone *= mix(1.0, 0.5, joint * k);
        // weathering mottles
        stone *= mix(1.0, 0.8 + 0.4 * scatNoise3(vec3(vLocal.x * 0.9, vLocal.y * 0.9, seed * 30.0)), detail);
    }
    // dark rain streaks and grime toward the ground
    stone *= mix(0.68, 1.0, smoothstep(0.0, 1.6, vLocal.y));
    stone *= 1.0 - 0.18 * vert * smoothstep(0.55, 0.75, scatNoise3(vec3(vLocal.x * 1.3, vLocal.y * 0.08, seed * 23.0)));
    // moss on everything facing up (wall tops, broken slopes)
    float up = smoothstep(0.5, 0.9, N.y);
    stone = mix(stone, vec3(0.085, 0.105, 0.048), up * 0.8);
    // ivy: about half of the walls carry big patches hanging from the top
    float ivyOn = step(0.38, fract(seed * 5.71));
    float ivyN = scatNoise3(vec3(vLocal.x * 0.32, vLocal.y * 0.22, seed * 41.0));
    float ivy = ivyOn * vert * smoothstep(0.56, 0.64, ivyN + 0.12 * smoothstep(0.5, 3.5, vLocal.y));
    float leaf = scatNoise3(vec3(vLocal.x * 4.0, vLocal.y * 4.0, seed * 7.0 + vLocal.z * 3.0));
    stone = mix(stone, vec3(0.045, 0.078, 0.03) * (0.7 + 0.6 * leaf), ivy);
    float ao = mix(0.5, 1.0, smoothstep(-0.6, 2.0, vLocal.y)) * mix(1.0, 0.78, vert);
    vec3 c = scatLight(stone, wp, N, ao);
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
#endif
}
`;function P(e){let t=[],n=[],r=(e,r,i,a)=>{let o=t.length/3;t.push(...e,...r,...i,...a),n.push(o,o+1,o+2,o,o+2,o+3)};for(let t=0;t<e;t++){let n=t/e,i=(t+1)/e;r([n,0,.5],[i,0,.5],[i,1,.5],[n,1,.5]),r([i,0,-.5],[n,0,-.5],[n,1,-.5],[i,1,-.5]),r([n,1,.5],[i,1,.5],[i,1,-.5],[n,1,-.5])}r([0,0,-.5],[0,0,.5],[0,1,.5],[0,1,-.5]),r([1,0,.5],[1,0,-.5],[1,1,-.5],[1,1,.5]);let i=new s;return i.setAttribute(`position`,new c(t,3)),i.setIndex(n),i}function F(e){let t={...y,uCloudShadow:v,uScatNoise:{value:E()},uRfHide:e?e.hide:{value:new S(0,0,0,0)}},n=e?{RF_FAR:1}:{};return{mat:new p({uniforms:t,vertexShader:M,fragmentShader:N,defines:n}),shadowMat:new p({uniforms:t,vertexShader:M,fragmentShader:N,defines:{...n,SHADOW_PASS:1}})}}function I({scene:e,shadow:t,map:n,near:r=!0}){let i=new f;i.name=`古城廢墟`,e.add(i);let a={value:new S(1e9,1e9,-1e9,-1e9)},s=F({hide:a}),c=F(null),d=P(2),p=P(8),m=n.heightAt,h=n.FLOOR5,g={farWalls:0,nearWalls:0,farChunks:0,buildMs:0};function _(e,t,r,i,a,s,c,d){let f=[],p=[],h=[],g=0;n.forEachRuinWall(e,t,r,i,(e,t,n,r,i,a,o,s)=>{let c=m(e,t),l=e===n&&t===r?c:m(n,r);f.push(e,t,n,r),p.push(c,l,i,a),h.push(o,s),g+=c},a);let _=h.length/2;if(!_)return null;let v=new l;v.index=s.index,v.setAttribute(`position`,s.attributes.position),v.setAttribute(`iP0`,new x(new Float32Array(f),4)),v.setAttribute(`iP1`,new x(new Float32Array(p),4)),v.setAttribute(`iP2`,new x(new Float32Array(h),2)),v.instanceCount=_;let y=(e+r)/2,S=(t+i)/2;v.boundingSphere=new o(new b(y,g/_,S),Math.hypot(r-e,i-t)/2+40);let C=new u(v,c.mat);return C.name=d,C.userData.shadowMaterial=c.shadowMat,C.userData.walls=_,C}function v(e){if(e){t?.removeCaster(e),i.remove(e);for(let t of[`iP0`,`iP1`,`iP2`])e.geometry.deleteAttribute(t);e.geometry.dispose()}}let y=h.radius+150,C=[];for(let e=Math.floor((h.center[1]-y)/k)*k;e<h.center[1]+y;e+=k)for(let t=Math.floor((h.center[0]-y)/k)*k;t<h.center[0]+y;t+=k){let n=Math.max(h.center[0]-(t+k),0,t-h.center[0]),r=Math.max(h.center[1]-(e+k),0,e-h.center[1]);Math.hypot(n,r)>y||C.push({x0:t,z0:e,x1:t+k,z1:e+k})}let w=[],T=new Map,E=null,D=null,O=(e,t)=>e*1e5+t;function M(e){let n=performance.now();if(r){let r=Math.floor(e.x/A),o=Math.floor(e.z/A);if(D={ci:r,cj:o},!E||E.ci!==r||E.cj!==o){let e=!0;for(let t=-1;t<=1&&e;t++)for(let a=-1;a<=1;a++){let s=O(r+a,o+t);if(T.has(s))continue;if(performance.now()-n>j){e=!1;break}let l=(r+a)*A,u=(o+t)*A,d=_(l,u,l+A,u+A,{},p,c,`古城廢墟 近 ${r+a},${o+t}`);T.set(s,d),d&&(d.visible=!1,i.add(d))}if(e){for(let[e,n]of T){let i=Math.round(e/1e5),a=e-i*1e5,s=Math.abs(i-r)<=1&&Math.abs(a-o)<=1;!s&&(Math.abs(i-r)>2||Math.abs(a-o)>2)?(v(n),T.delete(e)):n&&(n.visible=s,s?t?.addCaster(n):t?.removeCaster(n))}E={ci:r,cj:o},a.value.set((r-1)*A,(o-1)*A,(r+2)*A,(o+2)*A),g.nearWalls=[...T.values()].reduce((e,t)=>e+(t?.visible?t.userData.walls:0),0)}}}if(C.length&&performance.now()-n<j)for(C.sort((t,n)=>Math.hypot(n.x0+k/2-e.x,n.z0+k/2-e.z)-Math.hypot(t.x0+k/2-e.x,t.z0+k/2-e.z));C.length&&performance.now()-n<j;){let e=C.pop(),n=_(e.x0,e.z0,e.x1,e.z1,{outerOnly:!0,minH:1.2},d,s,`古城廢墟 遠 ${e.x0},${e.z0}`);n&&(i.add(n),t?.addFarCaster(n),w.push(n),g.farWalls+=n.userData.walls),g.farChunks++}g.buildMs+=performance.now()-n}return{group:i,update:M,stats:g,pending:()=>C.length+(r&&(!E||!D||E.ci!==D.ci||E.cj!==D.cj)?1:0),dispose(){for(let e of w)v(e);for(let e of T.values())v(e);e.remove(i),d.dispose(),p.dispose();for(let e of[s,c])e.mat.dispose(),e.shadowMat.dispose()}}}var{FLOOR5:L}=i;function R(e,t,n,r=120){let i=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],a=Math.hypot(...i);return{label:e,pos:t,target:t.map((e,t)=>e+i[t]/a*Math.min(r,a))}}function z(e,t){let{w:r}=n(e,t,{}),i=e-r.x,a=t-r.z,o=r.c*i+r.s*a,s=-r.s*i+r.c*a,c=r.pitch,l=(Math.round(o/c-.5)+.5)*c,u=Math.round(s/c)*c+c*0;return{x:r.x+r.c*l-r.s*u,z:r.z+r.s*l+r.c*u,dx:-r.s,dz:r.c,w:r}}async function B({scene:e,url:n,shadow:o,quality:s}){let c=n.get(`ceiling`)===`1`;n.get(`clouds`)===`0`&&(v.value=0);let l=performance.now(),u=new m({map:i,n:Number(n.get(`n`)||144)}),d=performance.now()-l,f=C({map:i,heightAt:r,ceiling:c,forest:n.get(`forest`)!==`0`}),p=n.get(`forest`)===`0`||!o?null:w({scene:e,shadow:o,quality:s,map:i,backdrop:f});e.add(f.group);let h=n.get(`ruins`)===`0`?null:I({scene:e,shadow:o,map:i}),g=performance.now()-l,_=y.uFogParams.value.clone();y.uFogParams.value.x=L.fog.density,y.uFogParams.value.y=L.fog.falloff;let b=r,x=(e,t,n=1.7)=>[e,b(e,t)+n,t],S=L.town.castle,T=L.arrival,E=L.mine,D=L.vale,O=L.tower,k=L.greatWall,A=(e,t)=>{let n={};for(let r=0;r<900;r+=25)for(let i=0;i<12;i++){let o=i/12*Math.PI*2,s=z(e+Math.cos(o)*r,t+Math.sin(o)*r);a(s.x,s.z,n);let c=a(s.x+s.dx*40,s.z+s.dz*40,{});if(n.ruin>.9&&n.street>.9&&c.ruin>.9&&!n.town)return s}return z(e,t)},j=A(-1250,-1650),M=A(1500,-2300),N=[(k.pts[2][0]+k.pts[3][0])/2,(k.pts[2][1]+k.pts[3][1])/2],P=[k.pts[3][0]-k.pts[2][0],k.pts[3][1]-k.pts[2][1]],F=Math.hypot(...P),B={aerial:R(`整層空中（主城南邊上空往北：主城、古城廢墟、礦坑村、北端的迷宮塔）`,[300,1100,1900],[-200,0,-3600],900),aerialNorth:R(`整層空中（北端上空往南：迷宮塔、長城、礦坑、遠方的主城）`,[-1400,1150,-8400],[0,0,-2200],900),town:R(`主城空中（西南上空往東北：傳送門廣場、北廣場、東端的古城堡）`,[-420,260,380],[120,0,-60],400),castleView:R(`古城堡的露台往西俯瞰主城（之後換成真的露台位置）`,[S.x-30,S.top+16,S.z],[-80,0,-20],200),ruinsStreet:R(`古城廢墟的街裡（地面，沿街看）`,x(j.x,j.z,1.7),[j.x+j.dx*60,b(j.x,j.z)+2,j.z+j.dz*60],60),ruinsStreet2:R(`古城廢墟的街裡（東北的坊）`,x(M.x,M.z,1.7),[M.x+M.dx*60,b(M.x,M.z)+2.5,M.z+M.dz*60],60),ruinsLow:R(`古城廢墟（低空 60 m 斜看迷宮般的街區）`,[j.x-120,b(j.x,j.z)+60,j.z+140],[j.x+60,b(j.x,j.z),j.z-80],150),arrival:R(`抵達處（從往主城的路上回頭看傾頹的圓塔）`,x(T.x+42,T.z+34,1.7),[T.x,T.y+5,T.z],50),mine:R(`礦坑村（坑口南緣往北看露天礦坑）`,x(E.village.x,E.village.z-80,1.8),[E.x,E.y-E.depth*.7,E.z],200),mineAir:R(`露天礦坑（空中）`,[E.x+380,E.y+260,E.z+420],[E.x,E.y-40,E.z],300),vale:R(`黑精靈的谷（谷的東南上空往下看谷底的池）`,[D.x+260,D.floor+120,D.z+300],[D.x-30,D.floor,D.z-20],250),greatWall:R(`長城（牆頂步道，往北看迷宮塔）`,[N[0],b(N[0],N[1])+k.h+1.7,N[1]],[N[0]+P[0]/F*300,b(N[0],N[1])+k.h+8,N[1]+P[1]/F*300],120),maze:R(`塔四周的高牆迷宮（空中，往塔）`,[O.x+700,O.baseY+260,O.z+650],[O.x,O.baseY+30,O.z],400),tower:R(`迷宮塔的塔腳（迷宮裡往塔看）`,x(O.x+120,O.z+390,1.7),[O.x,O.baseY+160,O.z],300)},V=Number(n.get(`cap`)||0);if(V>0){let e=window.requestAnimationFrame.bind(window),t=0;window.requestAnimationFrame=n=>{let r=Math.max(0,t+1e3/V-performance.now());return setTimeout(()=>e(e=>{t=performance.now(),n(e)}),r)}}let H={x:NaN,y:0,z:NaN};return{ground:u,terrain:u,backdrop:f,ruins:h,views:B,defaultView:`town`,maxPolarAngle:Math.PI*.6,character:{x:0,z:40,yaw:Math.PI},update(e){let t=e.x-H.x,n=e.z-H.z;return t*t+n*n<.0025||(H.x=e.x,H.z=e.z),H.y=e.y,u.update(H),f.update(e),p?.update(e,window.lab?.camera),h?.update(e),!1},pending:()=>h?.pending()??0,stats:()=>{let e=u.stats(),t=h?.stats;return`地形 ${(e.vertices/1e3).toFixed(0)}k 頂點、${(e.triangles/1e3).toFixed(0)}k 三角形；古城廢墟：遠景 ${t?.farWalls??0} 段牆（${t?.farChunks??0} 塊）、近景 ${t?.nearWalls??0} 段、建塊共 ${(t?.buildMs??0).toFixed(0)} ms；產生 ${d.toFixed(0)}／${g.toFixed(0)} ms`},walkable:(e,t)=>!(a(e,t,{}).water>.5),collidersAt:(e,t)=>p?p.collidersNear(e,t,6):[],regionAt:(e,n)=>t(e,n),gui(e,t){e.add({c},`c`).name(`上一層底面`).onChange(e=>t({ceiling:e?1:null})),e.add(v,`value`,0,1,.01).name(`雲影`)},dispose(){e.remove(f.group),f.dispose(),p?.dispose?.(),h?.dispose(),u.dispose(),y.uFogParams.value.copy(_)}}}var V=e({create:()=>W,title:()=>H}),H=`第五層（遺跡層）`,U=Object.assign({"./cityLab.js":()=>O(()=>import(`./cityLab-CF6mZabI.js`),__vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]),import.meta.url)});async function W(e){let t=await B(e),n=U[`./cityLab.js`];if(!n||e.url.get(`city`)===`0`)return t;let{addRuinCity:r}=await n();return r?r(t,e):t}export{W as create,R as n,V as t,H as title};