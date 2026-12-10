import{G as e,Ht as t,K as n,Qt as r,br as i,c as a,cn as o,ga as s,no as c,o as l,ro as u,s as d,u as f,yo as p}from"./terrain-B-B8cFWt.js";import{r as m}from"./weather-BD-okAN1.js";import{t as h}from"./index-Df4OQQOw.js";import{i as g,l as _,o as v,r as y,s as b,t as x}from"./trough-pzqSg_-5.js";import{u as S}from"./streetkit3-4JxI9MkT.js";function C(e){let t=(e%24+24)%24,n=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},r=.25+.2*n(17,18,t)*(1-n(21,22,t));return(t>=22||t<6.5)&&(r=t>=22?.25-.15*n(22,23,t):.1+.15*n(5,6.5,t)),r}function w(e,t){let n=Math.imul(Math.round(e*20)|0,2654435761)^Math.imul(Math.round(t*20)|0,2246822507);return n=Math.imul(n^n>>>15,739982445),n^=n>>>13,n=Math.imul(n,695872825),n^=n>>>16,(n>>>0)/4294967296}var T=null;function E(){return T||(T=new s({uniforms:{...f,uSmokeParams:{value:new p(150,1,11,1)}},vertexShader:N,fragmentShader:P,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:201,blendDstAlpha:205}),T.name=`炊煙`,T)}function D(r){let i=new n,a=new Float32Array(r*12),o=new Uint16Array(r*6),s=[-.5,-.5,.5,-.5,.5,.5,-.5,.5];for(let e=0;e<r;e++){for(let t=0;t<4;t++)a.set([s[t*2],s[t*2+1],0],(e*4+t)*3);o.set([e*4,e*4+1,e*4+2,e*4,e*4+2,e*4+3],e*6)}i.setAttribute(`position`,new e(a,3)),i.setIndex(new e(o,1));let c=new e(new Float32Array(r*16),4),l=new e(new Float32Array(r*8),2);return c.setUsage(t),l.setUsage(t),i.setAttribute(`aSrc`,c),i.setAttribute(`aPuff`,l),i.setDrawRange(0,0),i}var O=1.2,k=()=>f.uWthLight&&f.uWthLight.value.z||1;function A({scene:e=null,maxSources:t=40,puffs:n=18,near:r=150,nearSmall:a=80}={}){let s=E();s.uniforms.uSmokeParams.value.x=r;let c=Math.ceil(t*O),l=D(c*n),u=new i(l,s);u.name=`炊煙`,u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.renderOrder=24;let d=new o;d.name=`炊煙`,d.add(u),e&&e.add(d);let p=[],m=new Map,h=Array.from({length:c},()=>null),g=1e9,_=null,v=!0,y=null,b=l.attributes.aSrc,x=l.attributes.aPuff;function S(e){let t=h[e];for(let r=0;r<n;r++){let i=e*n+r;for(let e=0;e<4;e++){let a=i*4+e;if(t){let e=p[t.si];b.array.set([e.x,e.y,e.z,e.u],a*4)}x.array[a*2]=r/n,x.array[a*2+1]=t?t.cur:0}}}function T(){if(y!==null)return y;let e=f.uTownLight.value.y;return e>=0?e:12}function A(e){let n=Math.min(O,Math.max(.5,k())),i=C(T())*n,o=Math.min(c,Math.round(t*n)),s=[],l=Math.floor(e.x/32),u=Math.floor(e.z/32),d=Math.ceil(r/32);for(let t=l-d;t<=l+d;t++)for(let n=u-d;n<=u+d;n++){let o=m.get(t*4096+n);if(o)for(let t of o){let n=p[t];if(n.u>=i)continue;let o=Math.hypot(n.x-e.x,n.y-e.y,n.z-e.z);o<(n.main?r:a)&&s.push([o,t])}}s.sort((e,t)=>e[0]-t[0]);let f=new Set(s.slice(0,o).map(e=>e[1])),g=new Map;h.forEach((e,t)=>{e&&(g.set(e.si,t),e.target=+!!f.has(e.si))});let _=!1;for(let e of f){if(g.has(e))continue;let t=h.findIndex(e=>!e);t<0&&(t=h.findIndex(e=>e&&e.target===0&&e.cur<.15),t<0)||(h[t]={si:e,cur:+!!v,target:1},S(t),_=!0)}_&&(b.needsUpdate=!0),v=!1}return{group:d,mesh:u,material:s,setSources(e){p=e.map(e=>({x:e.x,y:e.y,z:e.z,main:e.main!==!1,u:e.u??w(e.x,e.z)})),m=new Map,p.forEach((e,t)=>{let n=Math.floor(e.x/32)*4096+Math.floor(e.z/32);m.has(n)||m.set(n,[]),m.get(n).push(t)}),h.fill(null);for(let e=0;e<c;e++)S(e);b.needsUpdate=!0,x.needsUpdate=!0,v=!0,g=1e9},setHour(e){y=e,g=1e9},update(e,t=1/60){let r=e?.isObject3D?e.position:e;if(!r||!p.length){l.setDrawRange(0,0);return}g+=t;let i=_&&Math.hypot(r.x-_.x,r.z-_.z)>40;i&&(v=!0),(g>.4||i)&&(A(r),g=0,_={x:r.x,z:r.z});let a=1-Math.exp(-t*1.6),o=0;for(let e=0;e<c;e++){let t=h[e];if(t){if(t.cur+=(t.target-t.cur)*a,Math.abs(t.target-t.cur)<.005&&(t.cur=t.target),t.target===0&&t.cur<.01)h[e]=null,S(e);else{for(let r=e*n*4;r<(e+1)*n*4;r++)x.array[r*2+1]=t.cur;o=e+1}}}x.needsUpdate=!0,l.setDrawRange(0,o*n*6)},stats(){let e=h.filter(Boolean);return{sources:p.length,smoking:e.length,puffs:l.drawRange.count/6,share:+(C(T())*k()).toFixed(3)}},debug(){return h.map((e,t)=>e&&[t,...[p[e.si].x,p[e.si].y,p[e.si].z,e.cur].map(e=>+e.toFixed(2))]).filter(Boolean)},dispose(){l.dispose(),d.parent&&d.parent.remove(d)}}}h(`chimneySmoke`,()=>{let e=D(1);e.setDrawRange(0,6);let t=new i(e,E());return t.frustumCulled=!1,{objects:[t],dispose:()=>e.dispose()}},{when:`now`});var j=l.indexOf(`uniform vec4 uTownLamps[24];`),M=l.indexOf(`vec3 acesFilm`),N=`
${j>=0&&M>j?`#define SMOKE_LAMP 1
uniform float uNight;
${l.slice(j,M)}
float smokeLampAt(vec3 c) {
    if (townEvening() < 0.04 || uTownLampCount == 0) return 0.0;
    float sum = 0.0;
    for (int i = 0; i < 24; i++) {
        if (i >= uTownLampCount) break;
        sum += townLampOne(uTownLamps[i], c, vec3(0.0, -1.0, 0.0), 8.0);
    }
    return sum * townLampGain();
}
`:``}
attribute vec4 aSrc;
attribute vec2 aPuff;
uniform float uTime;
uniform vec4 uWind;
uniform vec4 uSmokeParams;
#ifndef WTH_LIGHT_U
#define WTH_LIGHT_U
uniform vec4 uWthLight;
#endif
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWp;
varying vec3 vSeed;
varying float vAge;
varying float vSmH;
varying float vSmLamp;
float smHash(float n) { return fract(sin(mod(n, 6283.0) * 0.0123 + 1.7) * 43758.5453); }
void main() {
    float life = uSmokeParams.z * (0.85 + 0.3 * aSrc.w);
    float tt = uTime / life + aPuff.x + aSrc.w * 7.31;
    float a = fract(tt);
    float id = floor(tt) + aPuff.x * 97.0 + aSrc.w * 531.0;
    vec3 r = vec3(smHash(id), smHash(id + 17.3), smHash(id + 41.9));
    float ageS = a * life;
    vec2 wdir = length(uWind.xy) > 1e-3 ? normalize(uWind.xy) : vec2(1.0, 0.0);
    float ws = uWind.z;
    float wthW = uWthLight.w;
    float drift = (0.3 + 1.4 * ws) * (ageS - 1.5 * (1.0 - exp(-ageS / 1.5))) * (1.0 + 0.45 * wthW);
    float rise = uSmokeParams.w * (3.4 * (1.0 - exp(-ageS / 2.5)) + 0.34 * ageS) / (1.0 + 0.45 * ws + 0.9 * wthW * ws);
    vec2 sw = vec2(sin(ageS * 0.9 + r.x * 6.283), cos(ageS * 0.75 + r.y * 6.283)) * (0.1 + 0.12 * ageS) * (1.0 + 0.8 * wthW);
    vec3 c = aSrc.xyz + vec3(wdir.x * drift + sw.x, rise - 0.12 + (r.z - 0.5) * 0.2 * a, wdir.y * drift + sw.y);
    float size = mix(0.55, 3.8, pow(a, 0.6)) * (0.8 + 0.4 * r.z) * (1.0 + 0.2 * ws) * (1.0 + 0.35 * wthW * a);
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    float ang = r.x * 6.283 + ageS * (r.y - 0.5) * 0.3;
    vec2 q = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * position.xy;
    vec3 wp = c + (right * q.x + up * q.y) * size;
    float d = distance(cameraPosition, c);
    float fade = (1.0 - smoothstep(uSmokeParams.x * 0.75, uSmokeParams.x, d)) * smoothstep(1.5, 5.0, d);
    vAlpha = aPuff.y * fade * smoothstep(0.0, 0.012, a) * pow(1.0 - a, 1.4) * mix(1.7, 1.0, smoothstep(0.0, 0.35, a)) * uSmokeParams.y * (1.0 - 0.35 * wthW * a);
    vUv = position.xy + 0.5;
    vWp = wp;
    vSeed = r;
    vAge = a;
    vSmH = wp.y - aSrc.y;
    vSmLamp = 0.0;
#ifdef SMOKE_LAMP
    if (vAlpha > 0.002) vSmLamp = smokeLampAt(c);
#endif
    gl_Position = vAlpha > 0.002 ? projectionMatrix * viewMatrix * vec4(wp, 1.0) : vec4(0.0, 0.0, 2.0, 1.0);
}
`,P=`
${d}
${l}
uniform float uTime;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWp;
varying vec3 vSeed;
varying float vAge;
varying float vSmH;
varying float vSmLamp;
void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r2 = dot(p, p);
    float n = fbm(vUv * 2.3 + vSeed.xy * 13.0 + vec2(0.0, -vAge * 0.8), 3);
    float dens = 1.0 - smoothstep(0.15, 1.0, sqrt(r2) + (n - 0.5) * 0.75);
    dens *= 0.55 + 0.75 * n;
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 V = normalize(cameraPosition - vWp);
    vec3 nW = normalize(right * p.x + up * p.y + V * sqrt(max(1.0 - r2, 0.0)));
    vec3 L = uSunDir;
    float wrap = clamp(dot(nW, L) * 0.5 + 0.5, 0.0, 1.0);
    float back = pow(max(dot(-V, L), 0.0), 5.0) * (1.0 - dens) * 1.4;
    vec3 alb = mix(vec3(0.42, 0.43, 0.47), vec3(0.7, 0.71, 0.74), smoothstep(0.0, 0.6, vAge));
    vec3 col = alb * (ambientLight(nW) * 0.85 + uSunColor * (0.15 + 0.85 * wrap) * 0.75) + uSunColor * back * 0.5;
    float soft = smoothstep(-0.03, 0.4 + 1.6 * vAge, vSmH);
    vec3 lampC = alb * vSmLamp * 1.6 * TOWN_LAMP_COLOR;
    col += lampC;
    float lit = clamp(vSmLamp * 3.0, 0.0, 1.0);
    float a = clamp(dens * vAlpha * 0.85, 0.0, 1.0) * mix(1.0, 0.45, uNight * (1.0 - 0.6 * lit)) * soft;
    float keep = clamp(dot(lampC, vec3(0.3, 0.5, 0.2)) / max(dot(col, vec3(0.3, 0.5, 0.2)), 1e-4), 0.0, 1.0);
    col = applyFog(col, cameraPosition, vWp);
    vec3 o = finalColorKeep(col, keep);
    gl_FragColor = vec4(o * a, a);
}
`,F=[`fountain`,`wallfountain`,`trough`],I={fountain:[b,_],wallfountain:[g,v],trough:[x,y]};function L(e,t={}){let n=I[e];return n?n[1]({...n[0],...t}):null}function R(e,{steps:t=14}={}){let n=L(e.type,e.params);if(!n)return null;let r=Math.cos(e.rot??0),i=Math.sin(e.rot??0),a=[e.x??0,e.y??0,e.z??0],o=e=>[r*e[0]+i*e[2]+a[0],e[1]+a[1],-i*e[0]+r*e[2]+a[2]],s=[],c=[],l=(e,n)=>{for(let r of e){let e=S(r.p0,r.d,r.v,r.vy,r.yEnd,t).map(o);s.push({pts:e,r0:r.r0,r1:r.r1,kind:n});let i=e[e.length-1];c.push({p:[i[0],i[1]+.004,i[2]],r:n?.07:.11+r.v*.05})}};return l(n.spouts,0),l(n.bubbler,1),{jets:s,splashes:c,center:o([0,0,0])}}var z=8,B=null;function V(){return B||(B=new s({uniforms:{...f,uFlowParams:{value:new p(80,1,0,0)}},vertexShader:W,fragmentShader:G,transparent:!0,depthWrite:!1,side:0,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:201,blendDstAlpha:205}),B.name=`噴泉水柱`,B)}function H(e){let t=[],i=[],a=[],o=[],s=[],l=.137,d=()=>l=(l*9301+.49297)%1;for(let n of e){for(let e of n.jets){let n=e.pts.length,r=[0];for(let t=1;t<n;t++)r.push(r[t-1]+Math.hypot(e.pts[t][0]-e.pts[t-1][0],e.pts[t][1]-e.pts[t-1][1],e.pts[t][2]-e.pts[t-1][2]));let c=r[n-1],l=d(),u=t.length/3;for(let s=0;s<n;s++){let u=e.pts[Math.max(0,s-1)],d=e.pts[Math.min(n-1,s+1)],f=[d[0]-u[0],d[1]-u[1],d[2]-u[2]],p=Math.hypot(...f)||1;f=f.map(e=>e/p);let m=f[2],h=-f[0],g=Math.hypot(m,h);g<1e-4&&(m=1,h=0,g=1);let _=[m/g,0,h/g],v=[_[1]*f[2]-_[2]*f[1],_[2]*f[0]-_[0]*f[2],_[0]*f[1]-_[1]*f[0]],y=s/(n-1),b=e.r0+(e.r1-e.r0)*y;for(let n=0;n<=z;n++){let u=n/z*Math.PI*2,d=Math.cos(u),f=Math.sin(u),p=[_[0]*d+v[0]*f,_[1]*d+v[1]*f,_[2]*d+v[2]*f],m=e.pts[s];t.push(m[0]+p[0]*b,m[1]+p[1]*b,m[2]+p[2]*b),i.push(p[0],p[1],p[2]),a.push(n/z,y),o.push(r[s],c,l,e.kind)}}for(let e=0;e<n-1;e++)for(let t=0;t<z;t++){let n=u+e*9+t,r=n+z+1;s.push(n,n+1,r,n+1,r+1,r)}}for(let e of n.splashes){let n=t.length/3,r=d(),c=e.r*2.2;for(let[n,s]of[[-1,-1],[1,-1],[1,1],[-1,1]])t.push(e.p[0]+n*c,e.p[1]+.011,e.p[2]+s*c),i.push(0,1,0),a.push(n,s),o.push(0,e.r,r,2);s.push(n,n+2,n+1,n,n+3,n+2)}}let f=new n;return f.setAttribute(`position`,new r(t,3)),f.setAttribute(`normal`,new r(i,3)),f.setAttribute(`uv`,new r(a,2)),f.setAttribute(`aFlow`,new r(o,4)),f.setIndex(t.length/3<65536?new c(s,1):new u(s,1)),f}function U({scene:e=null,far:t=80}={}){let n=V();n.uniforms.uFlowParams.value.x=t;let r=new o;r.name=`噴泉水流`,e&&e.add(r);let a=null,s={sources:0,jets:0,splashes:0,vertices:0},c=[],l=0;return{group:r,material:n,setSources(e){a&&=(r.remove(a),a.geometry.dispose(),null);let t=e.map(e=>R(e)).filter(Boolean);if(c=t.map(e=>e.center),s={sources:t.length,jets:t.reduce((e,t)=>e+t.jets.length,0),splashes:t.reduce((e,t)=>e+t.splashes.length,0),vertices:0},!t.length)return;let o=H(t);s.vertices=o.attributes.position.count,a=new i(o,n),a.name=`噴泉水柱`,a.matrixAutoUpdate=!1,a.frustumCulled=!1,a.renderOrder=22,r.add(a)},update(e){let n=e?.isObject3D?e.position:e;if(!n)return;let r=0;for(let e of c)Math.hypot(e[0]-n.x,e[1]-n.y,e[2]-n.z)<t*1.1&&r++;l=r},stats(){return{...s,near:l}},dispose(){a&&a.geometry.dispose(),r.parent&&r.parent.remove(r)}}}h(`fountainFlow`,()=>{let e=H([{jets:[{pts:[[0,1,0],[.1,.9,0],[.2,.6,0]],r0:.02,r1:.03,kind:0}],splashes:[]}]),t=new i(e,V());return t.frustumCulled=!1,{objects:[t],dispose:()=>e.dispose()}},{when:`now`});var W=`
attribute vec4 aFlow;
uniform float uTime;
uniform vec4 uFlowParams;
${m}
varying vec3 vWp;
varying vec3 vN;
varying vec2 vUv;
varying vec4 vFlow;
varying float vFade;
varying float vFfCs;
void main() {
    vec3 wp = position;
    float d = distance(cameraPosition, wp);
    vFade = 1.0 - smoothstep(uFlowParams.x * 0.8, uFlowParams.x * 1.05, d);
    if (aFlow.w < 1.5) {
        float t = mod(uTime, 628.3185);
        float wob = sin(aFlow.x * 38.0 - t * 21.0 + aFlow.z * 40.0) * 0.5 + sin(aFlow.x * 71.0 - t * 33.0 + aFlow.z * 17.0) * 0.3;
        wp += normal * wob * 0.0035 * (0.4 + uv.y);
    }
    vWp = wp;
    vFfCs = wthCsDark(position);
    vN = normal;
    vUv = uv;
    vFlow = aFlow;
    gl_Position = vFade > 0.0 ? projectionMatrix * viewMatrix * vec4(wp, 1.0) : vec4(0.0, 0.0, 2.0, 1.0);
}
`,G=`
${d}
${l}
${a}
uniform float uTime;
uniform vec4 uFlowParams;
varying vec3 vWp;
varying vec3 vN;
varying vec2 vUv;
varying vec4 vFlow;
varying float vFade;
varying float vFfCs;

vec3 ffSky(vec3 R) {
    vec3 c = mix(uHorizonColor, uZenithColor, pow(clamp(R.y, 0.0, 1.0), 0.5));
    if (R.y < 0.0) c = uGroundAmbient * 1.3;
    return c + uNight * uZenithColor * 0.4;
}

void main() {
    float t = mod(uTime, 628.3185);
    vec3 V = normalize(cameraPosition - vWp);
    vec3 L = uSunDir;
    float kind = vFlow.w;
    float seed = vFlow.z;
    bool jet = kind < 1.5;
    vec3 N = jet ? normalize(vN) : vec3(0.0, 1.0, 0.0);
    float sunVis = sunShadow(vWp, N, 1.0);
    if (vFfCs != 0.0) sunVis *= 1.0 - vFfCs;
    vec3 lamp = townLampLight(vWp, jet ? normalize(N + V * 0.8) : N);
    vec3 col;
    float a;
    if (jet) {
        float NV = clamp(dot(N, V), 0.0, 1.0);
        float Fr = 0.02 + 0.98 * pow(1.0 - NV, 5.0);
        float s = vFlow.x;
        float sl = s / max(vFlow.y, 1e-3);
        float u = vUv.x;
        float sp = kind > 0.5 ? 9.0 : 6.5;
        float n1 = vnoise(vec2(u * 6.0 + seed * 37.0, s * 9.0 - t * sp));
        float n2 = vnoise(vec2(u * 14.0 - seed * 23.0, s * 24.0 - t * sp * 1.6));
        float streak = smoothstep(0.42, 0.92, n1 * 0.62 + n2 * 0.5);
        float bead = vnoise(vec2(u * 2.0 + seed * 11.0, s * 26.0 - t * sp * 2.2));
        float body = 1.0 - smoothstep(0.45, 1.0, sl) * smoothstep(0.3, 0.7, bead) * 0.85;
        vec3 R = reflect(-V, N);
        vec3 refl = ffSky(R);
        vec3 white = vec3(0.78, 0.84, 0.86) * (ambientLight(N) + uSunColor * (0.3 + 0.7 * max(dot(N, L), 0.0)) * sunVis);
        float glint = pow(max(dot(R, L), 0.0), 90.0) * 2.5 + pow(max(dot(R, L), 0.0), 12.0) * 0.15;
        float thru = pow(max(dot(-V, L), 0.0), 6.0) * 0.5;
        lamp *= 0.55 + 0.9 * streak;
        col = refl * (0.22 + Fr * 0.55) + white * (0.2 + streak * 0.7) + uSunColor * (glint + thru) * sunVis + lamp;
        a = clamp(0.36 + Fr * 0.3 + streak * 0.4, 0.0, 0.88) * body;
    } else {
        vec2 q = vUv * 2.2;
        float r = length(q);
        float core = 1.0 - smoothstep(0.1, 0.75, r);
        float fz = vnoise(q * 3.5 + vec2(t * 2.3, -t * 1.7) + seed * 19.0) * 0.6 + vnoise(q * 8.0 - t * 3.1 + seed * 7.0) * 0.4;
        float foam = core * smoothstep(0.3, 0.75, fz + core * 0.35);
        float rings = 0.0;
        for (int i = 0; i < 3; i++) {
            float ph = fract(t * 0.9 + float(i) / 3.0 + seed);
            float rr = 0.35 + ph * 1.8;
            float w = 0.12 + ph * 0.15;
            rings += (1.0 - smoothstep(0.0, w, abs(r - rr))) * (1.0 - ph) * 0.55;
        }
        rings *= smoothstep(0.35, 0.75, vnoise(q * 5.0 + seed * 3.0 + t * 0.5) + 0.25);
        lamp *= 0.9;
        col = vec3(0.8, 0.85, 0.87) * (ambientLight(N) + uSunColor * max(dot(N, L), 0.0) * sunVis * 0.9) + lamp;
        a = clamp(foam * 0.75 + rings * 0.5, 0.0, 0.85) * (1.0 - smoothstep(1.7, 2.15, r));
    }
    float keep = clamp(dot(lamp, vec3(0.3, 0.6, 0.1)) / max(dot(col, vec3(0.3, 0.6, 0.1)), 1e-4), 0.0, 1.0);
    col = applyFog(col, cameraPosition, vWp);
    vec3 o = finalColorKeep(col, keep);
    a *= vFade * uFlowParams.y;
    gl_FragColor = vec4(o * a, a);
}
`;export{F as n,A as r,U as t};