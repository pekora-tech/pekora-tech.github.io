import{_ as e,a as t,c as n,d as r,g as i,h as a,i as o,l as s,m as c,n as l,o as u,p as d,r as f,s as p,u as m}from"./index-CA8xX8ap.js";import{a as h,i as g,n as _,r as v,t as y}from"./settlements-BcyMZOeP.js";import{a as b,i as x,m as S}from"./citywall-Cpjc7way.js";import{t as ee}from"./buildings-BrAkmi7r.js";import{a as C,c as w,i as T,n as E,s as D,t as O,u as k}from"./buildPool-CcJN3cPW.js";import{$n as A,Dt as te,G as j,Ht as M,K as N,Kt as P,Qt as F,Sn as ne,_o as re,ai as ie,bn as ae,br as I,c as L,cn as R,ea as z,ga as B,i as oe,kt as se,l as ce,n as le,no as V,nt as ue,o as H,pn as U,r as W,ro as de,s as fe,t as pe,u as G,un as me,vo as he,yn as K,yo as ge,yr as _e}from"./terrain-BQlPmTh-.js";import{t as ve}from"./rng-DV47Ajgr.js";import{t as ye}from"./trees-XWYfNKwY.js";import{n as be,r as xe}from"./paving-CQ_nX0gn.js";import{r as Se,t as Ce}from"./paving-BCU9fAai.js";import{a as q,n as J,o as we,r as Te,s as Ee,t as De}from"./floor1-BHmiJXEs.js";import{n as Oe,t as ke}from"./backdrop-Be5kVh2n.js";import{c as Ae}from"./noise-DpJcf28Z.js";import{r as Y}from"./weather-LGnqVuEM.js";import{t as je}from"./meadow-DvGl-YUC.js";import{t as Me}from"./forest-CENOsaHP.js";import{a as Ne,c as Pe,i as Fe,l as Ie,o as Le,r as Re,s as ze}from"./scatterShader-BGMukHb_.js";import{a as Be}from"./streetkit-DDS6TMta.js";var Ve=Math.PI/180;function He(e,{seed:t=5}={}){let n=ve(t),i=[],a=(e,t,r,a=1,o=1/0)=>i.push({kind:e,x:t,z:r,seed:Math.floor(n()*1e6),scale:a*(.88+n()*.24),rot:n()*Math.PI*2,maxDist:o}),o=(t,n)=>e.radials.some(e=>Math.abs((t-e.az+540)%360-180)<n),c=s.rings[Math.min(e.bands.length,s.rings.length-1)][1];if(e.bands.length>=5)for(let t of[c+5,e.wallR-7]){let e=Math.round(2*Math.PI*t/24);for(let n=0;n<e;n++){let i=n/e*360+(t>400?8.5/t/Ve:0);if(o(i,11/t/Ve)||s.gates.some(e=>Math.abs((i-e+540)%360-180)<(s.gateSquare/2+3)/t/Ve))continue;let c=r(i);a(`plane`,c[0]*t,c[1]*t,.95)}}let l=(t,n)=>(e.reserved??[]).some(e=>e.band===t&&n>e.az0-2&&n<e.az1+2);e.bands.forEach((e,t)=>{let i=e.ra+11.5+.6,o=e.rb-10.5-.6;if(o-i<8)return;let s=(i+o)/2;for(let c=0;c<e.cuts.length;c++){let u=e.cuts[c],d=e.cuts[(c+1)%e.cuts.length],f=u.az+((d.az-u.az)%360+360)%360,p=u.az+(u.width/2+12.4)/s/Ve,m=f-(d.width/2+12.4)/s/Ve;if(m-p<4||l(t,(p+m)/2%360))continue;let h=(m-p)*Ve*s,g=Math.max(1,Math.round(h/13));for(let e=0;e<g;e++){let t=p+(m-p)*(e+.5)/g+(n()-.5)*.15*((m-p)/g);for(let e of[(i+s)/2,(s+o)/2]){let i=n();if(i>.38)continue;let o=r(t),s=e+(n()-.5)*2.5;a(i<.1?`cypress`:`olive`,o[0]*s,o[1]*s,i<.1?.85:1,220)}}}});let u=e.reserved?.find(e=>e.kind===`temple`);if(u){let e=Math.cos(u.rot),t=Math.sin(u.rot),n=u.depth/2-3.5;for(let r of[-21,-17,17,21])a(`cypress`,u.x+e*r+t*n,u.z-t*r+e*n,1.05)}let d=e.reserved?.find(e=>e.kind===`market`);if(d){let e=Math.cos(d.rot),t=Math.sin(d.rot);for(let[n,r]of[[-d.width/2+2,-d.depth/2+2],[d.width/2-2,-d.depth/2+2],[-d.width/2+2,d.depth/2-3],[d.width/2-2,d.depth/2-3]])a(`plane`,d.x+e*n+t*r,d.z-t*n+e*r,.8)}return i}var{FLOOR1:Ue,sample:We}=J,Ge=Ue.lake,Ke={};function qe(e,t){return We(e,t,Ke).raw}function Je(e,t,n={}){We(e,t,n);let r=n.water;if(n.depth=r,r>0){n.h=n.raw;let e=Math.min(1,Math.max(0,(r-.3)/1.7));n.water=-(.075+-.06*e*e*(3-2*e))}return n}var Ye={...J,sample:Je,heightAt:qe},Xe=[-1960,-2980,-790,-1935];function Ze({bounds:e=Xe,cell:t=2,lo:n=-4,hi:r=12}={}){let i=typeof performance<`u`?performance.now():0,[a,o,s,c]=e,l=Math.floor((s-a)/t)+1,u=Math.floor((c-o)/t)+1,d=new Float32Array(l*u),f={};for(let e=0;e<u;e+=8)for(let i=0;i<l;i+=8){let s=Math.min(l-1,i+8),c=Math.min(u-1,e+8),p=!0;for(let[n,r]of[[i,e],[s,e],[i,c],[s,c],[i+s>>1,e+c>>1]])We(a+n*t,o+r*t,f).water>-6&&(p=!1);for(let s=e;s<Math.min(u,e+8);s++)for(let e=i;e<Math.min(l,i+8);e++){let i=n;p||(i=We(a+e*t,o+s*t,f).water),d[s*l+e]=Math.max(n,Math.min(r,i))}}return{data:d,nx:l,nz:u,x0:a,z0:o,cell:t,ms:typeof performance<`u`?performance.now()-i:0}}Ge.level;function Qe(e,{cell:t=1.7,max:n=4e4,seed:r=5,clear:i=[]}={}){let{data:a,nx:o,nz:s,x0:c,z0:l,cell:u}=e,d=Ue.wetland,f=(e,t)=>{let n=Math.min(o-1.001,Math.max(0,(e-c)/u)),r=Math.min(s-1.001,Math.max(0,(t-l)/u)),i=Math.floor(n),d=Math.floor(r),f=n-i,p=r-d,m=a[d*o+i],h=a[d*o+i+1],g=a[(d+1)*o+i],_=a[(d+1)*o+i+1];return(m+(h-m)*f)*(1-p)+(g+(_-g)*f)*p},p=[],m=c+(o-1)*u,h=l+(s-1)*u;for(let e=0;e*t<h-l;e++)for(let a=0;a*t<m-c;a++){let o=Ae(a*7.31+r,e*3.17,191),s=Ae(a*2.13,e*5.71+r,193),u=c+(a+.1+.8*o)*t,m=l+(e+.1+.8*s)*t,h=f(u,m);if(h<-.4||h>.6)continue;let g=Math.hypot(u-d.x,m-d.z)<d.r+60,_=Ae(u*.045,m*.045,197)*.7+Ae(u*.17,m*.17,199)*.3;if(!(g?h>-.35&&h<.45&&_>.6:h>-.2&&h<.55&&_>.53)||i.some(e=>(u-e.x)**2+(m-e.z)**2<e.r*e.r))continue;let v=.7+.6*Ae(u*.9,m*.9,201);if(p.push(u,Ge.level-h,m,v),p.length/4>=n)return new Float32Array(p)}return new Float32Array(p)}function $e({scene:e=null,map:t=J,cell:n=2,meshCell:r=8,bounds:i=Xe}={}){let a=performance.now(),o=t.FLOOR1,s=o.lake.level,c=Ze({bounds:i,cell:n}),{nx:l,nz:u,x0:d,z0:f,data:p}=c,m=new Uint16Array(l*u);for(let e=0;e<m.length;e++)m[e]=se.toHalfFloat(p[e]);let h=new te(m,l,u,z,me);h.magFilter=A,h.minFilter=A,h.wrapS=ue,h.wrapT=ue,h.generateMipmaps=!1,h.needsUpdate=!0;let g=Math.max(1,Math.round(r/n)),_=Math.ceil((l-1)/g),v=Math.ceil((u-1)/g),y=new Uint8Array(_*v);for(let e=0;e<v;e++)for(let t=0;t<_;t++){let n=-1e9;for(let r=e*g;r<=Math.min(u-1,(e+1)*g);r++)for(let e=t*g;e<=Math.min(l-1,(t+1)*g);e++)n=Math.max(n,p[r*l+e]);n>-.6&&(y[e*_+t]=1)}let b=new Int32Array((_+1)*(v+1)).fill(-1),x=[],S=[],ee=(e,t)=>{let r=t*(_+1)+e;return b[r]<0&&(b[r]=x.length/3,x.push(d+Math.min(e*g,l-1)*n,s,f+Math.min(t*g,u-1)*n)),b[r]},C=0;for(let e=0;e<v;e++)for(let t=0;t<_;t++){if(!y[e*_+t])continue;let n=ee(t,e),r=ee(t+1,e),i=ee(t,e+1),a=ee(t+1,e+1);S.push(n,i,r,r,i,a),C++}let w=new N;w.setAttribute(`position`,new F(x,3)),w.setIndex(x.length/3<65536?new V(S,1):new de(S,1)),w.computeBoundingSphere();let T=o.tower,E=new B({uniforms:{...G,uLakeDepth:{value:h},uLakeDepthRect:{value:new ge(d,f,(l-1)*n,(u-1)*n)},uLakeTexel:{value:new re(1/l,1/u)},uLakeTower:{value:new ge(T.x,T.z,T.r,T?520:0)},uLakeTowerBase:{value:T.baseY},uLakeParams:{value:new ge(1,1,1,1)},uLakeWader:{value:new ge(0,-1e4,0,0)}},vertexShader:et,fragmentShader:tt,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:201,blendDstAlpha:205}),D=new I(w,E);D.name=`湖面`,D.matrixAutoUpdate=!1,D.frustumCulled=!1,D.renderOrder=20,e&&e.add(D);let O=performance.now()-a,k={};return{mesh:D,material:E,grid:c,params:E.uniforms.uLakeParams.value,level:s,depthAt(e,n){return t.sample(e,n,k).water},update(){return!1},setWader(e,t,n,r=0){E.uniforms.uLakeWader.value.set(e,t??-1e4,n,r)},stats(){return{vertices:x.length/3,triangles:S.length/3,cells:C,texture:`${l}×${u}`,gridMs:c.ms,ms:O}},dispose(){D.parent&&D.parent.remove(D),w.dispose(),E.dispose(),h.dispose()}}}var et=`
${W}
${Y}
varying vec3 vWorldPos;
varying float vLakeCs;
void main() {
    vWorldPos = position;
    vLakeCs = wthCsDark(position);
    gl_Position = farProject(position);
}
`,tt=`
${fe}
${H}
${L}
uniform float uTime;
uniform vec4 uWind;
uniform vec4 uWthDrift; // 9C: integrated wind direction (xy), x cloud speed (zw)
uniform sampler2D uLakeDepth;
uniform vec4 uLakeDepthRect;
uniform vec2 uLakeTexel;
uniform vec4 uLakeTower;
uniform float uLakeTowerBase;
uniform vec4 uLakeParams;
uniform vec4 uLakeWader;
// 11F: sunlight x (1 - vLakeCs) per point (exactly 0.0 when off, applied through selects); uWthCsB.y = 1 / focus dim
// (uSunColor carries the dim): the reflected sky multiplies it back like the sky dome does (kit/sky.js), so the reflected
// clouds match the real ones
uniform vec4 uWthCsB;
varying float vLakeCs;
varying vec3 vWorldPos;

// lowland lake water: absorption per metre (reds go first, blues too: a little humic stain) plus grey turbidity (silt, algae),
// so the bed fades within a metre or two; in-scattered colour a little greener than a mountain stream.
// The per-colour part of the absorption cannot go through the single alpha: kit/terrain.js applies it to the bed
// (TRN_ABSORB / TRN_TURBID there must match these two)
const vec3 LAKE_ABSORB = vec3(1.05, 0.42, 0.85);
const float LAKE_TURBID = 0.35;
const vec3 LAKE_SCATTER = vec3(0.0065, 0.019, 0.014);

// value noise on an exact hash: kit hash12 turns a 1-ulp difference into a different value, and at the lake's world
// coordinates (2-3 km, x 1..30) the D3D compiler's re-association makes neighbouring cells disagree on their shared corner
// -> sharp-edged flat patches in the caustics and kinks in the waves. Same as kit/terrain.js trnVN: permutation polynomial
// mod 289, every product an integer below 2^24 (exact in any order); float only (integer multiplies are slow on Intel)
float lakePerm(float x) {
    return mod((x * 34.0 + 1.0) * x, 289.0);
}
float lakeH(float a) {
    return (a + 289.0 * (step(a, -0.5) - step(288.5, a))) * (1.0 / 289.0);
}
float lakeVN(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    vec2 m = mod(i, 289.0);
    float x0 = lakePerm(m.x);
    float x1 = lakePerm(m.x + 1.0);
    return mix(mix(lakeH(lakePerm(x0 + m.y)), lakeH(lakePerm(x1 + m.y)), u.x), mix(lakeH(lakePerm(x0 + m.y + 1.0)), lakeH(lakePerm(x1 + m.y + 1.0)), u.x), u.y);
}

// someone wading: (slope of the rings spreading from the legs, foam collar 0..1); level = water surface y
vec3 lakeWader(vec2 p, float level) {
    float sub = level - uLakeWader.y;
    if (sub <= 0.02) return vec3(0.0);
    vec2 d = p - uLakeWader.xz;
    float r = length(d);
    if (r > 6.0) return vec3(0.0);
    vec2 dir = d / max(r, 1e-3);
    float spd = uLakeWader.w;
    float amp = (0.04 + 0.1 * clamp(spd, 0.0, 2.0)) * smoothstep(0.02, 0.25, sub);
    // rings travel outward and die away
    float ph = r * 9.0 - uTime * 7.0;
    float env = exp(-r * 0.9) * smoothstep(0.15, 0.35, r);
    vec2 slope = dir * cos(ph) * 9.0 * amp * env * 0.12;
    // foam collar round the legs (broken, churned more when walking)
    float n = lakeVN(p * 14.0 + uTime * 1.5) * 0.6 + lakeVN(p * 31.0 - uTime * 2.0) * 0.4;
    float collar = (1.0 - smoothstep(0.16, 0.32 + 0.15 * clamp(spd, 0.0, 2.0), r)) * smoothstep(0.35, 0.6, n + 0.15 * clamp(spd, 0.0, 2.0));
    return vec3(slope, collar * smoothstep(0.02, 0.15, sub));
}

float lakeDepth(vec2 p) {
    vec2 uv = (p - uLakeDepthRect.xy) / uLakeDepthRect.zw;
    // texel centres: (i + 0.5) / n maps to grid point i
    uv = uv * (1.0 - uLakeTexel) + 0.5 * uLakeTexel;
    return texture2D(uLakeDepth, uv).r;
}

// surface slope (dh/dx, dh/dz): wind waves (directional sines around the wind) + fine chop near the camera
vec2 lakeSlope(vec2 p, float near, float fine, float calm) {
    vec2 w = normalize(uWind.xy + vec2(1e-4, 0.0));
    float wa = atan(w.y, w.x + 1e-5);
    vec2 g = vec2(0.0);
    for (int i = 0; i < 6; i++) {
        float fi = float(i);
        float a = wa + (fract(fi * 0.618) - 0.5) * 1.6;
        vec2 dir = vec2(cos(a), sin(a));
        float freq = 0.55 * pow(1.62, fi);
        float amp = 0.042 / pow(1.5, fi);
        // slow modulation along the crest so the pattern does not tile visibly
        // wrap the big part of the phase first (world xz x freq is ~1e4 rad: ANGLE / D3D cos is wrong that far out)
        float ph = mod(dot(p, dir) * freq - uTime * sqrt(9.8 * freq) * 0.55, 6.2831853) + lakeVN(p * 0.03 + fi * 3.1) * 5.0;
        g += dir * cos(ph) * freq * amp * (i < 3 ? 1.0 : near);
    }
    // fine chop near the camera: more short sines in scattered directions
    // (not value noise: its gradient kinks along the grid lines show up as rectangles in a mirror-like reflection)
    if (fine > 0.0) {
        for (int i = 0; i < 5; i++) {
            float fi = float(i);
            float a = wa + (fract(fi * 0.381 + 0.17) - 0.5) * 3.4;
            vec2 dir = vec2(cos(a), sin(a));
            float freq = 4.6 * pow(1.45, fi);
            float amp = 0.0055 / pow(1.35, fi);
            float ph = mod(dot(p, dir) * freq - uTime * sqrt(9.8 * freq) * 0.5, 6.2831853) + lakeVN(p * 0.21 + fi * 5.7) * 4.0;
            g += dir * cos(ph) * freq * amp * fine;
        }
    }
    return g * uLakeParams.x * (0.55 + 0.45 * uWind.z) * calm;
}

// sky in direction R: the same gradient, sun glow and cloud layer as the sky dome (fewer octaves)
// soft 0..1: wider cloud edges (near the camera the ripples cut sharp cloud edges into flat-looking patches)
vec3 lakeSky(vec3 R, float soft) {
    float up = clamp(R.y, 0.0, 1.0);
    vec3 col = mix(uHorizonColor, uZenithColor, pow(up, 0.42));
    float day = 1.0 - uNight;
    vec3 glow = sunGlow(dot(R, uSunDir)) * day;
    // 11F: written as a select so the clear-weather arithmetic stays exactly the old expression (uWthCsB.y == 1 there)
    if (uWthCsB.y != 1.0) glow *= uWthCsB.y;
    col += glow;
    vec2 drift = uWthDrift.zw * 0.004; // wave 9: same drift as the sky clouds (9C)
    vec2 p = R.xz / (R.y + 0.12) * 0.55 + drift;
    float n = fbm(p * 1.3, 3);
    float dens = smoothstep(0.55 - 0.06 * soft, 0.64 + 0.08 * soft, n) * smoothstep(0.0, 0.18, R.y);
    vec3 bright = uSunColor * 0.62 + uSkyAmbient;
    if (uWthCsB.y != 1.0) bright = uSunColor * (0.62 * uWthCsB.y) + uSkyAmbient;
    vec3 dark = uSkyAmbient * 0.95 + uHorizonColor * 0.15;
    vec3 cloud = mix(dark, bright, 0.55 * day + 0.15 * uNight) + uNight * uZenithColor * 1.6;
    return mix(col, cloud, dens * 0.92);
}

// what the reflection sees: sky, the far shore (tree line) low down, and the pale labyrinth tower to the north
vec3 lakeReflection(vec3 R, vec3 wp, float sunVis, float soft) {
    vec3 col = lakeSky(R, soft);
    float hl = max(length(R.xz), 1e-3);
    vec2 Rh = R.xz / hl;
    float tanR = R.y / hl;
    // the far shore: grass and tree crowns some 4 - 30 m above the water a few hundred metres away
    float az = atan(Rh.y, Rh.x + 1e-5);
    float ridge = vnoise(vec2(az * 9.0, 1.3)) * 0.6 + vnoise(vec2(az * 31.0, 7.1)) * 0.4;
    float tanHor = 0.006 + 0.03 * ridge * ridge;
    vec3 shoreSun = uSunColor * 0.35 * max(uSunDir.y, 0.0);
    if (vLakeCs != 0.0) shoreSun *= 1.0 - vLakeCs; // 11F: the near shore is under about the same cloud as the water here
    vec3 shore = mix(vec3(0.025, 0.045, 0.016), vec3(0.06, 0.085, 0.03), ridge) * (shoreSun + uSkyAmbient * 1.15);
    shore = mix(shore, hazeColor(vec3(Rh.x, 0.0, Rh.y)), 0.35);
    float occ = 1.0 - smoothstep(tanHor * 0.8, tanHor * 1.1, tanR);
    // the tower: a vertical strip at its azimuth, up to where it melts into the sky
    if (uLakeTower.w > 0.0) {
        vec2 toT = uLakeTower.xy - wp.xz;
        float dT = length(toT);
        vec2 dirT = toT / dT;
        float side = Rh.x * dirT.y - Rh.y * dirT.x;
        float along = dot(Rh, dirT);
        float halfW = uLakeTower.z / dT;
        float tanTop = (uLakeTower.w - wp.y) / dT;
        float tanBot = (uLakeTowerBase - wp.y) / dT;
        if (along > 0.0 && abs(side) < halfW * 1.3 && tanR < tanTop && tanR > tanBot - 0.01) {
            float u = side / halfW;
            float cyl = sqrt(max(0.0, 1.0 - u * u));
            vec3 nT = normalize(vec3(-dirT.x * cyl + dirT.y * u, 0.0, -dirT.y * cyl - dirT.x * u));
            vec3 alb = vec3(0.36, 0.35, 0.32);
            vec3 lit = alb * (uSunColor * max(dot(nT, uSunDir), 0.0) * 0.9 + uSkyAmbient * 1.2 + uNight * uZenithColor * 0.6);
            vec3 tp = vec3(uLakeTower.x, wp.y + tanR * dT, uLakeTower.y);
            float fogT = fogAmount(wp, tp);
            lit = mix(lit, hazeColor(normalize(tp - wp)), max(fogT, 0.25));
            // the top fades into the sky like the tower itself does
            float fade = (1.0 - smoothstep(tanTop * 0.6, tanTop, tanR)) * (1.0 - smoothstep(halfW, halfW * 1.3, abs(side)));
            col = mix(col, lit, fade);
        }
    }
    return mix(col, shore, occ * 0.9);
}

// caustics on the bed: a network of bright lines (contours of warped noise), drifting (p in metres)
float lakeCaustics(vec2 p, float t) {
    vec2 q = p * 1.6;
    float c = 0.0;
    for (int i = 0; i < 2; i++) {
        vec2 w = q + vec2(lakeVN(q * 0.55 + t * 0.35), lakeVN(q * 0.55 - t * 0.3 + 5.2)) * 1.8;
        float n = lakeVN(w);
        c += pow(1.0 - abs(n * 2.0 - 1.0), 6.0);
        q = mat2(1.6, 1.2, -1.2, 1.6) * q + vec2(1.7, 9.2);
    }
    return c;
}

void main() {
    vec3 wp = vWorldPos;
    vec3 toCam = cameraPosition - wp;
    float dist = length(toCam);
    vec3 V = toCam / dist;
    float depth = lakeDepth(wp.xz);
    if (depth < -0.02) discard;
    float dpos = max(depth, 0.0);

    // ripples: fade the fine slopes with distance (no shimmer far away); the very edge is calmer
    float near = 1.0 - smoothstep(60.0, 400.0, dist);
    float fine = 1.0 - smoothstep(8.0, 45.0, dist);
    float calm = 0.45 + 0.55 * smoothstep(0.0, 0.6, dpos);
    vec2 g = lakeSlope(wp.xz, near, fine, calm);
    vec3 wade = lakeWader(wp.xz, wp.y);
    g += wade.xy;
    float kd = 1.0 / (1.0 + dist * 0.004);
    vec3 N = normalize(vec3(-g.x * kd, 1.0, -g.y * kd));

    float NV = max(dot(N, V), 0.0);
    float Fr = 0.02 + 0.98 * pow(1.0 - NV, 5.0);
    vec3 R = reflect(-V, N);
    R.y = abs(R.y);
    float sunVis = sunShadow(wp, vec3(0.0, 1.0, 0.0), 1.0);
    // 11F: per-point cloud shadow on the sunlight, applied through selects (vLakeCs is exactly 0.0 in clear weather) so the
    // clear-weather path keeps the old arithmetic as written (no re-association around a multiply by 1.0)
    float lakeCs = 1.0 - vLakeCs;
    float sunVisC = sunVis;
    if (vLakeCs != 0.0) sunVisC = sunVis * lakeCs;
    vec3 refl = lakeReflection(R, wp, sunVis, 1.0 - smoothstep(15.0, 80.0, dist));
    // night: the moonlit clouds and sky glow are brighter than the bare gradient
    refl += uNight * (uZenithColor * 0.6 + uSkyAmbient * 0.3);

    // the sun (the moon at night) in the water: sharp near, a wider and dimmer streak far away (energy kept)
    float mu = max(dot(R, uSunDir), 0.0);
    float rough = smoothstep(40.0, 1500.0, dist);
    float e1 = mix(2400.0, 260.0, rough);
    float e2 = mix(240.0, 40.0, rough);
    vec3 glint = uSunColor * (pow(mu, e1) * mix(55.0, 8.0, rough) + pow(mu, e2) * mix(1.6, 0.5, rough) + pow(mu, 24.0) * 0.06) * sunVisC * uLakeParams.z;
    // sparkles near the camera: tiny facets catching the sun for an instant
    if (fine > 0.0) {
        vec2 sg = wp.xz * 11.0 + uWthDrift.xy * 2.0;
        vec2 sc = floor(sg);
        float tw = hash12(sc + floor(uTime * 5.0 + hash12(sc) * 5.0) * 17.3);
        float dot1 = 1.0 - smoothstep(0.05, 0.18, length(fract(sg) - 0.5));
        glint += uSunColor * step(0.975, tw) * dot1 * pow(mu, 20.0) * 10.0 * fine * sunVisC * uLakeParams.z;
    }

    // looking into the water: what is behind (the bed drawn by the terrain, submerged legs and stones) is absorbed along the view path
    // and by the sunlight that had to come down through the water first
    float cosI = clamp(NV, 0.03, 1.0);
    float path = dpos / sqrt(1.0 - (1.0 - cosI * cosI) / 1.77);
    float cosS = sqrt(1.0 - (1.0 - clamp(uSunDir.y, 0.03, 1.0) * clamp(uSunDir.y, 0.03, 1.0)) / 1.77);
    vec3 Tv = exp(-(LAKE_ABSORB + LAKE_TURBID) * path);
    vec3 Ts = exp(-LAKE_ABSORB * dpos / cosS);
    float tGray = dot(Tv * mix(vec3(1.0), Ts, 0.6), vec3(0.3, 0.5, 0.2));
    // the water body: light scattered back up by the water itself (dark teal-green), more where it is deep
    vec3 inscatter = LAKE_SCATTER * (uSunColor * (0.3 + 0.7 * sunVis) * max(uSunDir.y, 0.0) + uSkyAmbient * 1.3);
    if (vLakeCs != 0.0) inscatter = LAKE_SCATTER * (uSunColor * (0.3 * lakeCs + 0.7 * sunVisC) * max(uSunDir.y, 0.0) + uSkyAmbient * 1.3);
    vec3 body = inscatter * (1.0 - Tv) * 2.2;
    // caustics on the shallow bed (only near the camera, by day)
    float cz = (1.0 - smoothstep(0.2, 2.5, dpos)) * (1.0 - smoothstep(25.0, 70.0, dist)) * (1.0 - uNight) * uLakeParams.w;
    if (cz > 0.0) {
        // lake-local coordinates (world xz is ~2-3 km here; the warped noise loses precision and shows flat patches)
        float cs = lakeCaustics(wp.xz - uLakeDepthRect.xy + g * 2.0, uTime);
        body += vec3(0.13, 0.12, 0.09) * uSunColor * max(uSunDir.y, 0.0) * sunVisC * Tv * Ts * cs * 0.55 * cz;
    }

    // premultiplied: reflection weighted by Fresnel, the body under it; dst shows through by (1 - Fr) * tGray
    float a = 1.0 - (1.0 - Fr) * tGray;
    vec3 c = refl * Fr + body * (1.0 - Fr);

    // shore foam: a thin broken line that laps in and out at the waterline
    float lap = 0.5 + 0.5 * sin(uTime * 0.9 + lakeVN(wp.xz * 0.05) * 12.0);
    float foamBand = 1.0 - smoothstep(0.04 + 0.1 * lap, 0.12 + 0.2 * lap, dpos);
    float fn = lakeVN(wp.xz * vec2(3.0, 3.0) + uTime * 0.2) * 0.6 + lakeVN(wp.xz * 11.0 - uTime * 0.3) * 0.4;
    float foam = foamBand * smoothstep(0.5, 0.75, fn) * 0.7 * uLakeParams.y * (1.0 - smoothstep(80.0, 300.0, dist));
    foam = max(foam, wade.z * 0.85 * uLakeParams.y);
    vec3 foamCol = vec3(0.7, 0.72, 0.7) * (uSunColor * (0.25 + 0.6 * max(uSunDir.y, 0.0)) * sunVisC + uSkyAmbient * mix(1.4, 0.6, uNight));
    c = mix(c, foamCol, foam);
    a = mix(a, 1.0, foam);

    // soft waterline: the last few centimetres fade out
    float edge = smoothstep(-0.02, 0.05, depth);
    a *= edge;
    c *= edge;

    // to the display: tone-map the un-premultiplied colour, fogged like everything else
    float fog = fogAmount(cameraPosition, wp);
    vec3 cu = applyFog(c / max(a, 1e-4), cameraPosition, wp);
    vec3 outC = finalColor(cu) * a;
    // the glint on its own so it stays bright where the water is clear
    outC += finalColor(glint * Fr * (1.0 - foam) * edge * (1.0 - fog));
    gl_FragColor = vec4(outC, a);
}
`;function nt({scene:e=null,grid:t,spots:n=null,clear:r=[],maxDist:i=190}={}){let a=n||Qe(t,{clear:r}),o=a.length/4,s=12345,c=()=>(s=s*1103515245+12345&2147483647)/2147483647,l=[],u=[],d=[],f=[];for(let e=0;e<12;e++){let t=e/12*Math.PI*2+c()*.8,n=[Math.cos(t),Math.sin(t)],r=.03+c()*.22,i=n[0]*r,a=n[1]*r,o=.95+c()*.85,s=.12+c()*.3,p=.014+c()*.012,m=t+Math.PI/2+(c()-.5)*.8,h=[Math.cos(m),0,Math.sin(m)],g=c(),_=c(),v=l.length/3;for(let e=0;e<=3;e++){let t=e/3,r=i+n[0]*s*t*t*o,c=a+n[1]*s*t*t*o,f=t*o*(1-.08*t*s),m=[n[0]*s*2*t*o,o,n[1]*s*2*t*o],v=Math.hypot(m[0],m[1],m[2]),y=[m[0]/v,m[1]/v,m[2]/v],b=[h[1]*y[2]-h[2]*y[1],h[2]*y[0]-h[0]*y[2],h[0]*y[1]-h[1]*y[0]],x=Math.hypot(b[0],b[1],b[2])||1,S=p*(1-.88*t);for(let e of[-1,1])l.push(r+h[0]*S*e,f,c+h[2]*S*e),u.push(b[0]/x,b[1]/x,b[2]/x),d.push(t,e,g,_)}for(let e=0;e<3;e++){let t=v+e*2;f.push(t,t+1,t+2,t+1,t+3,t+2)}}let p=new ae;p.setAttribute(`position`,new F(l,3)),p.setAttribute(`normal`,new F(u,3)),p.setAttribute(`aBlade`,new F(d,4)),p.setIndex(f);let m=new Float32Array(Math.max(1,o)*4),h=new K(m,4);h.setUsage(M),p.setAttribute(`aInst`,h),p.instanceCount=0;let g=new B({uniforms:{...G,uReedMaxDist:{value:i}},vertexShader:rt,fragmentShader:it,side:2}),_=new I(p,g);_.name=`蘆葦`,_.frustumCulled=!1,_.matrixAutoUpdate=!1,e&&e.add(_);let v={x:1e9,z:1e9},y=f.length/3;return{mesh:_,total:o,update(e){if(Math.hypot(e.x-v.x,e.z-v.z)<8)return!1;v.x=e.x,v.z=e.z;let t=0,n=(i+10)**2;for(let r=0;r<o;r++){let i=a[r*4]-e.x,o=a[r*4+2]-e.z;i*i+o*o>n||(m[t*4]=a[r*4],m[t*4+1]=a[r*4+1],m[t*4+2]=a[r*4+2],m[t*4+3]=a[r*4+3],t++)}return p.instanceCount=t,h.clearUpdateRanges(),h.addUpdateRange(0,Math.max(4,t*4)),h.needsUpdate=!0,!0},stats(){return{total:o,drawn:p.instanceCount,triangles:p.instanceCount*y}},dispose(){_.parent&&_.parent.remove(_),p.dispose(),g.dispose()}}}var rt=`
${W}
uniform float uTime;
uniform vec4 uWind;
uniform float uReedMaxDist;
attribute vec4 aInst;
attribute vec4 aBlade;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vBlade;
void main() {
    float h = fract(sin(dot(aInst.xz, vec2(12.9898, 78.233))) * 43758.5453);
    float rot = h * 6.2831;
    float c = cos(rot);
    float sn = sin(rot);
    float s = aInst.w;
    vec3 p = position * vec3(s, s * (0.85 + 0.3 * fract(h * 7.13)), s);
    p = vec3(c * p.x + sn * p.z, p.y, -sn * p.x + c * p.z);
    vec3 n = vec3(c * normal.x + sn * normal.z, normal.y, -sn * normal.x + c * normal.z);
    // wind: the tips sway most; gusts roll across the reed bed
    float t = aBlade.x;
    vec2 wdir = uWind.xy;
    float gust = sin(uTime * 1.6 - dot(aInst.xz, wdir) * 0.25 + aBlade.z * 2.0) * 0.5 + 0.5;
    vec2 sway = wdir * uWind.z * (0.12 + 0.28 * gust) + vec2(sin(uTime * 2.3 + aBlade.z * 9.0 + h * 20.0), cos(uTime * 1.9 + aBlade.z * 7.0)) * 0.035;
    p.xz += sway * t * t * s;
    float d = distance(cameraPosition.xz, aInst.xz);
    float fade = 1.0 - smoothstep(uReedMaxDist * 0.75, uReedMaxDist, d);
    vec3 wp = aInst.xyz + p * fade;
    vWorldPos = wp;
    vNormal = n;
    vBlade = aBlade;
    gl_Position = farProject(wp);
}
`,it=`
${fe}
${H}
${L}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vBlade;
void main() {
    vec3 wp = vWorldPos;
    vec3 V = normalize(cameraPosition - wp);
    vec3 N = normalize(vNormal);
    if (dot(N, V) < 0.0) N = -N;
    float t = vBlade.x;
    vec3 green = mix(vec3(0.045, 0.07, 0.018), vec3(0.1, 0.115, 0.035), vBlade.z);
    vec3 dryC = mix(vec3(0.17, 0.13, 0.06), vec3(0.24, 0.2, 0.1), vBlade.z);
    vec3 alb = mix(green, dryC, smoothstep(0.45, 1.0, t) * (0.25 + 0.75 * vBlade.w));
    // darker low down (the clump shades its own base), a faint midrib
    alb *= 0.45 + 0.55 * smoothstep(0.0, 0.6, t);
    alb *= 1.0 - 0.15 * (1.0 - abs(vBlade.y));
    float nl = dot(N, uSunDir);
    float sunVis = sunShadow(wp, N, 1.0);
    float diff = mix(max(nl, 0.0), abs(nl), 0.35);
    vec3 col = alb * (uSunColor * diff * sunVis + ambientLight(N));
    // thin leaves glow when the sun is behind them
    float back = pow(max(dot(-V, uSunDir), 0.0), 3.0);
    col += alb * uSunColor * back * 0.6 * sunVis * (1.0 - uNight);
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(col), 1.0);
}
`;function X(e,t,n,r){let i=Math.imul(e|0,668265261)^Math.imul(t|0,374761393)^Math.imul(n|0,461845907)^Math.imul(r+1013904242,2654435761);return i=Math.imul(i^i>>>15,2246822507),i=Math.imul(i^i>>>13,3266489909),i^=i>>>16,(i>>>0)/4294967296}function Z(e,t,n,r){let i=Math.floor(e),a=Math.floor(t),o=Math.floor(n),s=e-i,c=t-a,l=n-o,u=s*s*(3-2*s),d=c*c*(3-2*c),f=l*l*(3-2*l),p=(e,t,n)=>e+(t-e)*n,m=(e,t,n)=>X(i+e,a+t,o+n,r);return p(p(p(m(0,0,0),m(1,0,0),u),p(m(0,1,0),m(1,1,0),u),d),p(p(m(0,0,1),m(1,0,1),u),p(m(0,1,1),m(1,1,1),u),d),f)}function at(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var ot=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function st(e){let t=at(1013+e*7919),n=[],r=(e=0)=>ot([t()*2-1,t()*2-1+e,t()*2-1]),i=.12,a=1.4;if(e===0){for(let e=0;e<7;e++)n.push([...r(),.58+.22*t(),.05]);i=.08}else if(e===1){for(let e=0;e<4;e++)n.push([...r(),.72+.12*t(),.1]);i=.17,a=1.3}else if(e===2){n.push([0,1,0,.5,.06],[0,-1,0,.55,.06]);for(let e=0;e<4;e++){let r=e/4*Math.PI*2+t()*.8;n.push([Math.cos(r),(t()-.5)*.4,Math.sin(r),.72+.15*t(),.06])}i=.07}else if(e===3){for(let e=0;e<6;e++)n.push([...r(-.2),.62+.2*t(),.07]);n.push([...ot([.5,1,.2]),.62,.05]),i=.1}else{for(let e=0;e<5;e++)n.push([...r(),.62+.2*t(),.06]);n.push([...ot([1,.25,.35]),.12,.03]),i=.09}return{cuts:n,amp:i,freq:a,seed:31+e*13}}var ct=(e,t)=>e>t?e:e<-t?0:(e+t)*(e+t)/(4*t);function lt(e,t){let{cuts:n,amp:r,freq:i,seed:a}=t,o=1+r*(Z(e[0]*i+5,e[1]*i,e[2]*i,a)*2-1)+r*.35*(Z(e[0]*4*i,e[1]*4*i,e[2]*4*i,a+1)*2-1),s=[e[0]*o,e[1]*o,e[2]*o];for(let[e,t,r,i,a]of n){let n=ct(s[0]*e+s[1]*t+s[2]*r-i,a);s[0]-=e*n,s[1]-=t*n,s[2]-=r*n}return s}function ut(t=5){let n=[];for(let r=0;r<t;r++){let t=st(r),i=[3,2,1].map(n=>{let r=new U(1,n);r.deleteAttribute(`normal`),r.deleteAttribute(`uv`);let i=e(r);r.dispose();let a=i.attributes.position;for(let e=0;e<a.count;e++){let n=lt(ot([a.getX(e),a.getY(e),a.getZ(e)]),t);a.setXYZ(e,n[0],n[1],n[2])}return i});i[0].computeBoundingBox();let a=i[0].boundingBox,o=a.getCenter(new he),s=a.getSize(new he).multiplyScalar(.5);for(let e of i){let t=e.attributes.position;for(let e=0;e<t.count;e++)t.setXYZ(e,(t.getX(e)-o.x)/s.x,(t.getY(e)-o.y)/s.y,(t.getZ(e)-o.z)/s.z);e.computeVertexNormals(),e.computeBoundingSphere()}n.push(i)}return n}var dt=[12,45],ft=1100;function pt(e,t,n={},r={}){return new B({uniforms:{...G,uCloudShadow:pe,uScatNoise:{value:ze()},...n},vertexShader:e,fragmentShader:t,defines:r})}function mt({detail:e=1,trunk:t=!0,cap:n,uScatSwap:r,shrubFar:i,name:a}){let o=new U(1,e);o.deleteAttribute(`uv`),o.deleteAttribute(`normal`);let s=[],c=[],l=[],u=[],d=new Map,f=o.attributes.position;for(let e=0;e<f.count;e++){let t=f.getX(e),n=f.getY(e),r=f.getZ(e),i=`${t.toFixed(4)},${n.toFixed(4)},${r.toFixed(4)}`,a=d.get(i);a===void 0&&(a=s.length/3,d.set(i,a),s.push(t,n,r),c.push(t,n,r),l.push(0)),u.push(a)}if(o.dispose(),t){let e=s.length/3;for(let e=0;e<6;e++){let t=e/6*Math.PI*2,n=Math.cos(t),r=Math.sin(t);s.push(n,0,r,n,1,r),c.push(n,0,r,n,0,r),l.push(1,1)}for(let t=0;t<6;t++){let n=e+t*2,r=e+(t+1)%6*2;u.push(n,n+1,r,r,n+1,r+1)}}let p=new ae;p.setIndex(u),p.setAttribute(`position`,new F(s,3)),p.setAttribute(`normal`,new F(c,3)),p.setAttribute(`aScatPart`,new F(l,1));let m=new K(new Float32Array(n*4),4),h=new K(new Float32Array(n*4),4);m.setUsage(M),h.setUsage(M),p.setAttribute(`aScatT0`,m),p.setAttribute(`aScatT1`,h),p.instanceCount=0;let g=pt(Fe,Re,{uScatSwap:r,uScatShrubFar:{value:i}}),_=new I(p,g);return _.frustumCulled=!1,_.matrixAutoUpdate=!1,_.name=a,{mesh:_,vertices:s.length/3,fill(e){e.length>n&&(n=Math.ceil(e.length*1.4),m=new K(new Float32Array(n*4),4),h=new K(new Float32Array(n*4),4),m.setUsage(M),h.setUsage(M),p.setAttribute(`aScatT0`,m),p.setAttribute(`aScatT1`,h));let t=e.length;for(let n=0;n<t;n++){let t=e[n];m.array.set([t.x,t.y,t.z,t.h],n*4),h.array.set([t.crownR,q[t.kind].code,t.seed%997/997,t.near],n*4)}p.instanceCount=t,m.clearUpdateRanges(),h.clearUpdateRanges(),m.addUpdateRange(0,t*4),h.addUpdateRange(0,t*4),m.needsUpdate=!0,h.needsUpdate=!0}}}var ht=(e,t)=>{let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)};function gt(e){let t=[],n=[],r=[],i=0;for(let a of e){let e=Math.floor(ht(a.x,a.z)*50),o=a.pts.length/4,s=-a.dz,c=a.dx,l=[];for(let t=0;t<o;t++){let n=a.pts[t*4],r=a.pts[t*4+1],i=a.pts[t*4+2],o=a.pts[t*4+3],s=(o-1)/.9,c=ht(n+e,1.3)-.5,u=ht(n+e,7.1)-.5,d=.05+.07*ht(n*1.7+e,3.3),f=.43*o,p=.4*o+.03*c,m=.3+.14*s+.03*u,h=.23+.06*s+.03*c;l.push({s:n,y:r,c:s,pts:[[-f,-.45],[-p,0],[-m,i*.78],[-h,i],[.02*u,i+d],[h,i],[m,i*.78],[p,0],[f,-.45]]})}let u=(r,o,l)=>(t.push(a.x+a.dx*r.s+s*o,r.y+l,a.z+a.dz*r.s+c*o),n.push(r.s,l,o,e+Math.min(.99,r.c)),i++);for(let e=0;e<8;e++){let t=i;for(let t=0;t<o;t++){let n=l[t];u(n,n.pts[e][0],n.pts[e][1]),u(n,n.pts[e+1][0],n.pts[e+1][1])}for(let e=0;e<o-1;e++){let n=t+e*2,i=n+1,a=n+2,o=n+3;r.push(n,i,a,i,o,a)}}for(let[e,t]of[[0,-1],[o-1,1]]){let n=l[e],i=n.pts[4][1],a=u(n,0,i*.45),o=n.pts.map(([e,t])=>u(n,e,t));for(let e=0;e<o.length;e++){let n=o[e],i=o[(e+1)%o.length];t>0?r.push(a,n,i):r.push(a,i,n)}}}let a=new N;return a.setAttribute(`position`,new F(t,3)),a.setAttribute(`aWall`,new F(n,4)),a.setIndex(i>65535?new de(r,1):new V(r,1)),a.computeVertexNormals(),a.computeBoundingSphere(),a}function _t({scene:e,shadow:t,quality:n,map:r,seed:i=1,rules:a,lodDist:o=[18,70],density:s=.8,buildBudget:c=5}={}){let u=performance.now(),d=we(r,{seed:i,rules:a,lazy:!0}),f=d.rules,p=performance.now()-u,m=new R;m.name=`平原點景`,e.add(m);let h=ye({scene:e,shadow:t,quality:n,lodDist:o,cullBeyond:40,density:s,shadowLod:2,shadowDist:40});h.group.name=`點景·真樹`,m.add(h.group);let g={value:new he(0,0,0)},_=[],v=[],y=mt({detail:1,trunk:!0,cap:6e3,uScatSwap:g,shrubFar:f.shrubFar,name:`點景·遠景樹團`}),b=mt({detail:0,trunk:!1,cap:4e3,uScatSwap:g,shrubFar:f.shrubFar,name:`點景·遠景灌木團`}),x=new R;x.name=`點景·遠景`,x.add(y.mesh,b.mesh),m.add(x);let S=[1/0,1/0];function ee(e,t){let n=(f.shrubFar+250)**2;b.fill(v.filter(r=>(r.x-e)**2+(r.z-t)**2<n)),S=[e,t]}let C=new R;C.name=`點景·巨石`;let w=new R;w.name=`點景·石牆`,m.add(C,w);let T=ut(5),E=pt(Le,Ne),D=pt(Le,Ne,{},{SHADOW_PASS:1}),O=[];function k(e,n){let r=O[e];if(r&&r.cap>=n)return r.mesh;r&&(t?.removeCaster(r.mesh),C.remove(r.mesh),r.mesh.dispose());let i=Math.max(32,Math.ceil(n*1.5)),a=Math.floor(e/3),o=e%3,s=new ne(T[a][o],E,i);return s.name=`點景·巨石 v${a} L${o}`,s.frustumCulled=!1,s.count=0,s.instanceMatrix.setUsage(M),s.userData.shadowMaterial=D,o<2&&t&&t.addCaster(s),C.add(s),O[e]={mesh:s,cap:i},s}let A=new P,te=new ie,F=new _e,re=new he,ae=new he;function L(e){if(e._m)return e._m;A.set(e.tx,e.yaw,e.tz,`XZY`),te.setFromEuler(A),F.compose(re.set(e.x,e.y,e.z),te,ae.set(e.sx/2,e.sy/2,e.sz/2));let t=new Float32Array(16);return F.toArray(t),t[3]=e.tone,t[7]=e.ground,t[11]=e.lichen,e._m=t}let z=pt(Ie,Pe),B=pt(Ie,Pe,{},{SHADOW_PASS:1});l(`scatter`,()=>{let e=new N;e.setAttribute(`position`,new j(new Float32Array(9),3)),e.setAttribute(`normal`,new j(new Float32Array(9),3));let t=[new ne(e,E,1),new ne(e,D,1),new I(e,z),new I(e,B)];for(let e of t)e.frustumCulled=!1;return{objects:t,dispose:()=>e.dispose()}},{when:`now`});let oe=[];function se(e){if(!e.length)return;let n=gt(e),r=new I(n,z);r.name=`點景·石牆`,r.matrixAutoUpdate=!1,r.userData.shadowMaterial=B,t&&t.addCaster(r),w.add(r),oe.push({mesh:r,c:n.boundingSphere.center.clone(),r:n.boundingSphere.radius,verts:n.attributes.position.count})}let ce=performance.now()-u,le=[],V={tx:1/0,tz:1/0,rx:1/0,rz:1/0,qx:1/0,qz:1/0},ue=[],H=0,U=0,W=[0,0,0],de=(e,t)=>h.sizeOf(e,t,1);function fe(e,t){let n=performance.now(),r=[];for(let n of d.trees){if(!n._ready)continue;let i=n.x-e,a=n.z-t,o=i*i+a*a;o>n.near*n.near||(n._scale===void 0&&(n._scale=n.h/de(n.kind,n.seed).height),r.push({kind:n.kind,x:n.x,y:n.y,z:n.z,seed:n.seed,scale:n._scale,rot:n.rot,d2:o}))}r.sort((e,t)=>e.d2-t.d2),le=r,h.setInstances(r),g.value.set(e,t,1),V.tx=e,V.tz=t,H=performance.now()-n}function pe(e,t){let n=performance.now();Math.hypot(e-V.qx,t-V.qz)>40&&(ue=d.rocksNear(e,t,480).concat(d.erratics),V.qx=e,V.qz=t);let r=Array.from({length:15},()=>[]);for(let n of ue){let i=Math.hypot(n.x-e,n.z-t);if(i>n.range)continue;let a=i/n.size,o=a<dt[0]?0:a<dt[1]?1:2;r[n.v*3+o].push(n)}W[0]=W[1]=W[2]=0;for(let e=0;e<15;e++){let t=r[e];if(!t.length){O[e]&&(O[e].mesh.count=0,O[e].mesh.visible=!1);continue}let n=k(e,t.length),i=n.instanceMatrix.array;for(let e=0;e<t.length;e++)i.set(L(t[e]),e*16);n.count=t.length,n.visible=!0,n.instanceMatrix.clearUpdateRanges(),n.instanceMatrix.addUpdateRange(0,t.length*16),n.instanceMatrix.needsUpdate=!0,W[e%3]+=t.length}V.rx=e,V.rz=t,U=performance.now()-n}return{group:m,plan:d,trees:h,crowns:x,rocks:C,walls:w,get treeList(){return le},update(e,t){d.pending()&&d.buildNear(e.x,e.z,c);let n=d.takeBuilt();if(n.length){let t=!1,r=!1;for(let i of n){for(let e of i.trees)e._ready=!0,(e.kind===`hazel`?v:_).push(e);se(i.walls);let n=Math.hypot((i.ex+.5)*f.estate-e.x,(i.ez+.5)*f.estate-e.z)-f.estate*.71;n<f.treeNear&&(t=!0),n<f.shrubFar+250&&(r=!0)}y.fill(_),t&&(V.tx=1/0),r&&(S=[1/0,1/0]),n.some(e=>e.cairns.length||e.rubble.length)&&(V.qx=1/0),V.rx=1/0}Math.hypot(e.x-V.tx,e.z-V.tz)>12&&fe(e.x,e.z),Math.hypot(e.x-S[0],e.z-S[1])>150&&ee(e.x,e.z),h.update(e,t),Math.hypot(e.x-V.rx,e.z-V.rz)>2.5&&pe(e.x,e.z);for(let t of oe)t.mesh.visible=Math.hypot(t.c.x-e.x,t.c.z-e.z)-t.r<ft},collidersNear(e,t,n=6){return d.collidersNear(e,t,n)},pending:()=>d.pending(),stats(){let e=d.stats(),t=h.stats(),n=0,r=0;for(let e of oe)n+=e.verts,e.mesh.visible&&r++;return{...e,realTrees:le.length,treeLod:t.drawn,treeCulled:t.culled,rocksDrawn:W.slice(),rockPool:ue.length,wallChunks:oe.length,wallChunksOn:r,wallVerts:n,crownVerts:y.vertices,farShrubs:b.mesh.geometry.instanceCount,planMs:Math.round(p),createMs:Math.round(ce),placeMs:Math.round(H*10)/10,rockMs:Math.round(U*10)/10}},dispose(){h.dispose();for(let e of O)e&&(t?.removeCaster(e.mesh),e.mesh.dispose());for(let e of T)for(let t of e)t.dispose();for(let e of oe)t?.removeCaster(e.mesh),e.mesh.geometry.dispose();for(let e of[y,b])e.mesh.geometry.dispose(),e.mesh.material.dispose();E.dispose(),D.dispose(),z.dispose(),B.dispose(),e.remove(m)}}}var vt=`
float fldPerm(float x) {
    return mod((x * 34.0 + 1.0) * x, 289.0);
}
float fldH(float a) {
    return (a + 289.0 * (step(a, -0.5) - step(288.5, a))) * (1.0 / 289.0);
}
float fldVN(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    vec2 m = mod(i, 289.0);
    float x0 = fldPerm(m.x);
    float x1 = fldPerm(m.x + 1.0);
    float a = fldH(fldPerm(x0 + m.y));
    float b = fldH(fldPerm(x1 + m.y));
    float c = fldH(fldPerm(x0 + m.y + 1.0));
    float d = fldH(fldPerm(x1 + m.y + 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
// two hash values for a lattice cell
vec2 fldCell(vec2 c) {
    vec2 m = mod(c, 289.0);
    float h = fldPerm(fldPerm(m.x) + m.y);
    return vec2(fldH(h), fldH(fldPerm(h + 17.0)));
}
// travelling wind swell over the crop (world xz): -1..1; the phase is wrapped before sin (D3D sin is wrong for big arguments)
#ifndef WTH_DRIFT_U
#define WTH_DRIFT_U
uniform vec4 uWthDrift; // 9C: integrated wind direction (xy), x cloud speed (zw)
uniform vec4 uWthGust;  // 9C: w = sway clock
#endif
// wave 9: drift by the integrated wind direction and phase by the sway clock (9C), so the swell does not sweep sideways when the wind turns
float fldWave(vec2 xz) {
    vec2 wd = normalize(uWind.xy + vec2(1e-4, 0.0));
    float gust = fldVN(xz * 0.045 - uWthDrift.xy * 0.6);
    float ph = mod(dot(xz, wd) * 0.35 - uWthGust.w * 2.4, 6.2831853);
    return sin(ph + gust * 4.0) * (0.4 + 0.6 * gust);
}
`,yt=`
${W}
uniform float uTime;
uniform vec4 uWind;
uniform float uFldGridErr;
uniform vec2 uFldWheatFade;
attribute vec4 aFldA;
attribute vec4 aFldB;
#ifdef FLD_FAR
attribute vec2 aFldE;
uniform vec2 uFldNear[16];
uniform int uFldNearN;
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vA;
varying vec3 vB;
${vt}
void main() {
    vA = aFldA;
    vNormal = normal;
#ifdef FLD_FAR
    // the near meshes of this estate are up: drop these triangles (all three corners outside the clip volume)
    for (int i = 0; i < 16; i++) {
        if (i >= uFldNearN) break;
        vec2 dd = abs(aFldE - uFldNear[i]);
        if (dd.x + dd.y < 0.5) {
            vWorldPos = position;
            vB = vec3(0.0);
            gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
            return;
        }
    }
#endif
    vec3 wp = position;
    float d = length(wp - cameraPosition);
    // lift over the terrain mesh: its clipmap grid is ~d/68 m here (worst-case interpolation error ~0.0045 s^1.33), plus our own grid
    float sl = clamp(d / 68.0, 1.0, 128.0);
    float lift = 0.02 + 1.3 * (0.0045 * pow(sl, 1.33) + uFldGridErr);
    float kind = floor(aFldA.w + 0.01);
    float up = aFldB.x;
    float hk = 1.0 - smoothstep(uFldWheatFade.x, uFldWheatFade.y, d);
    float h = lift;
    float hTop = aFldB.z * hk;
    if (up > 0.0) {
        // wheat: the ears level (and the ragged edge on top of the side), a slow swell in the wind
        h += (aFldB.z + aFldB.y + 0.035 * fldWave(wp.xz)) * hk;
    } else if (up < 0.0) {
        h = -0.3;
    }
    wp.y += h;
    vWorldPos = wp;
    // x height above the ground, y the stand height here, z t-axis angle
    vB = vec3(h - lift * step(0.0, up), max(hTop, 0.02), aFldB.w);
    gl_Position = farProject(wp);
}
`,bt=`
${fe}
${H}
${L}
uniform vec4 uWind;
uniform float uTime;
${le}
${vt}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vA;
varying vec3 vB;

// sun shadow, one bilinear 2x2 tap per map (same maps as kit sunShadow; the fields cover a lot of screen)
float fldShadowTap(highp sampler2D map, mat4 M, vec4 P, vec3 wp, vec3 n, out float inside) {
    vec4 sc = M * vec4(wp + n * P.z, 1.0);
    vec3 ndc = sc.xyz / sc.w;
    vec2 uv = ndc.xy * 0.5 + 0.5;
    vec2 edge = min(uv, 1.0 - uv);
    inside = smoothstep(0.0, 0.08, min(edge.x, edge.y));
    if (inside <= 0.0) return 1.0;
    float dz = ndc.z * 0.5 + 0.5 - P.w;
    vec2 st = uv * P.y - 0.5;
    vec2 f = fract(st);
    ivec2 i0 = ivec2(floor(st));
    ivec2 mx = ivec2(int(P.y) - 1);
    float a = step(dz, texelFetch(map, clamp(i0, ivec2(0), mx), 0).r);
    float b = step(dz, texelFetch(map, clamp(i0 + ivec2(1, 0), ivec2(0), mx), 0).r);
    float c = step(dz, texelFetch(map, clamp(i0 + ivec2(0, 1), ivec2(0), mx), 0).r);
    float e = step(dz, texelFetch(map, clamp(i0 + ivec2(1, 1), ivec2(0), mx), 0).r);
    return mix(mix(a, b, f.x), mix(c, e, f.x), f.y);
}
float fldShadow(vec3 wp, vec3 n) {
    if (uShadowParams.x < 0.5) return 1.0;
    float in1;
    float s1 = fldShadowTap(uShadowMap, uShadowMatrix, uShadowParams, wp, n, in1);
    if (in1 >= 1.0) return s1;
    float res = 1.0;
    if (uShadowParams2.x > 0.5) {
        float in2;
        float s2 = fldShadowTap(uShadowMap2, uShadowMatrix2, uShadowParams2, wp, n, in2);
        res = mix(1.0, s2, in2);
    }
    return mix(res, s1, in1);
}

// broad ridge-and-furrow "lands" across the strip (old ploughing, ~6-8 m): 0 furrow .. 1 ridge; fades once under a few pixels
float fldLands(float t, float var, float fwp) {
    float P = 6.0 + 2.5 * var;
    float k = 1.0 - smoothstep(P * 0.1, P * 0.3, fwp);
    return mix(0.5, 0.5 + 0.5 * cos((t / P + var * 3.0) * 6.2831853), k);
}

// clumps of ears (wave 8B): jittered cells of 0.3 m, each clump a random size (0.1..0.26 m), leaning its own way and
// swaying with the wind swell plus its own phase; the bigger clump wins where two overlap. wl: wind direction in st space.
// returns the clump coverage (0 in the deep gaps); rel: position in the clump (m); L: the clump's lean; rN: 0 centre .. 1 rim;
// seam: 1 on the parting between two clumps
float fldClump(vec2 p, vec2 wl, float wave, vec2 lean0, out vec2 rel, out vec2 L, out float rN, out vec2 cid, out float seam) {
    vec2 g = p / 0.3;
    vec2 ci = floor(g);
    float best = 1e3;
    float second = 1e3;
    rel = vec2(0.0);
    L = lean0;
    rN = 1.0;
    cid = ci;
    for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
            vec2 c = ci + vec2(float(i), float(j));
            vec2 h = fldCell(c);
            vec2 h2 = fldCell(c + vec2(57.0, 113.0));
            float rad = mix(0.34, 0.88, h2.x * h2.x);
            // sway (cell units): the swell pushes all heads downwind, each clump also nods at its own rate and phase
            float nod = sin(mod(uTime * (1.3 + 0.9 * h2.y) + h.x * 6.2832, 6.2831853));
            vec2 cc = c + 0.2 + 0.6 * h + wl * (wave * 0.16 + 0.06 * nod);
            vec2 d = g - cc;
            float r = length(d) / rad;
            float score = r - h2.x * 0.3;
            if (score < best) {
                second = best;
                best = score;
                rel = d * 0.3;
                rN = r;
                cid = c;
                L = normalize(lean0 + (h - 0.5) * 1.1 + wl * (wave * 0.7 + 0.25 * nod) + vec2(1e-4, 0.0));
            } else if (score < second) {
                second = score;
            }
        }
    }
    // where two clumps meet: a shaded parting between them (hides the seam of the two head patterns)
    seam = 1.0 - smoothstep(0.0, 0.5, second - best);
    return 1.0 - smoothstep(0.55, 1.25, rN);
}

// heads: long thin ellipses (6-9 cm x 2 cm) on a staggered grid along ax, each with its own offset, size and a
// +-0.3 rad twist, brighter toward the tip. returns the head mask; lit: brightness along the head
float fldEarsIn(vec2 rel, vec2 ax, vec2 cid, out float lit) {
    vec2 q = vec2(dot(rel, ax), dot(rel, vec2(-ax.y, ax.x)));
    vec2 e = q / vec2(0.075, 0.03);
    e.x += 0.5 * mod(floor(e.y), 2.0);
    vec2 ei = floor(e);
    vec2 ef = fract(e);
    vec2 hh = fldCell(ei + cid * 7.0);
    vec2 h3 = fldCell(ei.yx + cid * 3.0 + 41.0);
    // offset (cell units), then back to metres to twist the head, then to head units
    vec2 dd = (ef - vec2(0.5 + 0.36 * (hh.x - 0.5), 0.5 + 0.3 * (h3.x - 0.5))) * vec2(0.075, 0.03);
    float tw = (h3.y - 0.5) * 0.6;
    float cs = cos(tw);
    float sn = sin(tw);
    dd = vec2(cs * dd.x - sn * dd.y, sn * dd.x + cs * dd.y);
    float len = 0.075 * (0.36 + 0.26 * hh.x);
    float wid = 0.03 * (0.3 + 0.12 * h3.x);
    float er = length(vec2(dd.x / len, dd.y / wid));
    lit = clamp(0.9 + dd.x / len * 0.32 + (hh.y - 0.5) * 0.4, 0.5, 1.3);
    // a few heads missing (bent down into the stand)
    return (1.0 - smoothstep(0.62, 1.0, er)) * step(0.08, hh.y);
}

// ripe wheat seen from above: dense ears with dark gaps, soft tufts, patchy ripeness
vec3 fldWheatTop(vec2 st, float var, float fwp, float edge, vec2 wl, float wave, vec2 vst, float kv, out float ao) {
    vec3 gold = mix(vec3(0.19, 0.118, 0.03), vec3(0.235, 0.155, 0.044), var);
    // a few fields still yellow-green
    gold = mix(gold, vec3(0.135, 0.135, 0.042), smoothstep(0.8, 0.98, var) * 0.75);
    vec2 q = st + var * 173.0;
    float m1 = fldVN(q * 0.09);
    gold *= 0.88 + 0.24 * m1;
    // lodged / thinner patches a little darker and greener
    float lodge = smoothstep(0.66, 0.8, fldVN(q * 0.035 + 9.0));
    gold = mix(gold, gold * vec3(0.8, 0.84, 0.72), lodge * 0.6);
    gold *= mix(0.92, 1.05, fldLands(st.y, var, fwp));
    ao = 1.0;
    // soft tufts (~0.2 m, drawn out along the strip) while they are a few pixels wide
    float kC = 1.0 - smoothstep(0.03, 0.1, fwp);
    if (kC > 0.0) {
        float c = fldVN(q * vec2(2.3, 5.5));
        gold *= mix(1.0, 0.94 + 0.12 * c, kC);
        // clumps of random size (wave 8B: the old two layers of equal heads read as pebbles at 2-6 m)
        float kK = 1.0 - smoothstep(0.022, 0.06, fwp);
        if (kK > 0.0) {
            vec2 lean = vec2(cos(var * 6.2832), sin(var * 6.2832));
            vec2 rel;
            vec2 L;
            float rN;
            vec2 cid;
            float seam;
            float cov = fldClump(q, wl, wave, lean, rel, L, rN, cid, seam);
            vec2 ch = fldCell(cid + vec2(31.0, 7.0));
            // soft clumps: the centre stands higher in the light, the rim droops into shade; each its own ripeness
            float clumpB = (0.9 + 0.2 * ch.x) * mix(1.08, 0.7, smoothstep(0.25, 1.15, rN));
            // each level scaled to a mean of ~0.97 / ~0.91 up close (measured over the pattern with a JS port), so no ring where they hand over
            // (at 8-20 m only half the clump contrast: a full-strength cell pattern reads as cobbles there)
            float m = mix(1.0, clumpB * 1.16, 0.5);
            float aoN = mix(0.7, 1.0, cov);
            float kE = 1.0 - smoothstep(0.005, 0.014, fwp);
            if (kE > 0.0) {
                // seen at a low angle the heads stand up: squeeze the pattern along the view (so each head is longer
                // along the view on the ground and reads upright on screen) and turn them toward the view; from above, the lean
                vec2 relV = rel - vst * dot(rel, vst) * (1.0 - kv);
                vec2 ax = normalize(L * kv + vst * (1.0 - kv) * 1.6);
                vec2 ax2 = normalize((lean + vec2(0.3, -0.2) + wl * wave * 0.5) * kv + vst * (1.0 - kv) * 1.6);
                // top layer: heads of this clump; lower layer: heads everywhere, dimmer (also in the clump's frame: the
                // squeeze must stay near an origin, kv and vst change per pixel)
                float lit;
                float e1 = fldEarsIn(relV, ax, cid, lit) * min(cov * 1.6, 1.0);
                float lit2;
                float e2 = fldEarsIn(relV * 0.93 + 0.11, ax2, cid + 3.0, lit2);
                float low = e2 * (1.0 - e1);
                float val = e1 * 1.2 * lit + low * 0.8 * lit2 + (1.0 - e1) * (1.0 - e2) * 0.55;
                m = mix(m, val * clumpB * (1.4 - 0.2 * seam), kE);
                aoN = mix(aoN, mix(0.6, 1.0, max(e1, e2 * 0.7)), kE);
            }
            gold *= mix(1.0, m, kK);
            ao = mix(1.0, aoN, kK);
        }
    }
    // the outer metre: thinner, greener (weeds and the balk grass showing through)
    gold = mix(vec3(0.09, 0.1, 0.034), gold, smoothstep(-0.1, 0.9, edge + (fldVN(q * 0.7) - 0.5) * 0.6));
    return gold;
}

// wheat side (the edge of the stand): stalks, darker deep inside, ears in the top quarter
vec3 fldWheatSide(vec2 st, float hA, float var, float fwp, out float ao) {
    float along = st.x + st.y + var * 37.0;
    // (wave 8B: a little paler and the far average less deep -- from the wall walk the sides read as black lines)
    vec3 stalk = mix(vec3(0.2, 0.15, 0.055), vec3(0.27, 0.205, 0.08), var);
    float k = 1.0 - smoothstep(0.01, 0.04, fwp);
    float sN = fldVN(vec2(along * 38.0, hA * 1.5));
    float sN2 = fldVN(vec2(along * 9.0, 3.0));
    // between the stalks: the dark inside of the stand
    float gap = mix(0.88, smoothstep(0.25, 0.6, sN), k);
    vec3 col = stalk * mix(0.45, 1.0, gap) * (0.85 + 0.3 * sN2);
    // wave 9 (director): clumps you can still read at 20-60 m (the near stalk detail has faded there and the side became a flat
    // yellow wall): 1-2 m clumps that lean in and out (brightness), the ears band rising and falling with them, darker low down
    float clump = fldVN(vec2(along * 0.75, 11.0)) * 0.65 + fldVN(vec2(along * 2.1, 5.0)) * 0.35;
    col *= 0.78 + 0.4 * clump;
    col *= mix(0.62, 1.0, smoothstep(0.0, 0.7, hA));
    // ears band on top (ragged)
    float earB = smoothstep(0.62, 0.8, hA + (sN2 - 0.5) * 0.18 + (clump - 0.5) * 0.22);
    col = mix(col, vec3(0.29, 0.21, 0.075) * (0.75 + 0.5 * sN), earB);
    // green weeds and grass at the foot
    col = mix(col, vec3(0.07, 0.095, 0.032), (1.0 - smoothstep(0.05, 0.25 + 0.15 * sN2, hA)) * 0.7);
    ao = mix(mix(0.62, 0.4, k), 1.0, smoothstep(0.0, 0.85, hA));
    return col;
}

// freshly ploughed: furrows along the strip (ridge + furrow ~0.8 m), dry pale crests, dark moist bottoms, clods up close.
// returns the albedo; dh: slope of the furrow profile across the strip (for the light)
vec3 fldPlowed(vec2 st, float var, float fwp, float edge, out float dh, out float ao) {
    vec2 q = st + var * 211.0;
    float harrow = smoothstep(0.7, 0.85, var);
    vec3 dark = mix(vec3(0.062, 0.045, 0.031), vec3(0.075, 0.05, 0.03), smoothstep(0.3, 0.6, var));
    vec3 dry = mix(vec3(0.125, 0.098, 0.068), vec3(0.14, 0.1, 0.062), smoothstep(0.3, 0.6, var));
    float m1 = fldVN(q * 0.06);
    float P = mix(0.8, 0.45, harrow);
    float kF = 1.0 - smoothstep(P * 0.12, P * 0.4, fwp);
    float ph = st.y / P + fldVN(vec2(st.x * 0.05, st.y * 0.3) + var * 7.0) * 0.6;
    float f = fract(ph);
    float prof = 0.5 - 0.5 * cos(f * 6.2831853);
    // the average look once the furrows are under a few pixels: mostly the crests' colour
    float crest = mix(0.55, prof, kF);
    vec3 col = mix(dark, dry, crest * (0.75 + 0.25 * m1));
    col *= 0.9 + 0.2 * fldLands(st.y, var, fwp) * (1.0 - harrow);
    dh = 3.1416 * sin(f * 6.2831853) * mix(0.32, 0.12, harrow) * kF;
    ao = mix(1.0, mix(0.72, 1.0, prof), kF);
    // clods (~10 cm) up close
    float kc = 1.0 - smoothstep(0.012, 0.05, fwp);
    if (kc > 0.0) {
        float c = fldVN(q * 9.0);
        col *= mix(1.0, 0.78 + 0.42 * smoothstep(0.3, 0.75, c), kc);
    }
    // weeds coming back along the edge
    float wd = smoothstep(0.6, 0.8, fldVN(q * 1.3)) * (1.0 - smoothstep(0.0, 3.0, edge));
    col = mix(col, vec3(0.06, 0.085, 0.028), wd * 0.6);
    return col;
}

// vegetables and beans: green rows (~0.9 m) on ridged soil, blocks of different crops along the strip
vec3 fldVeg(vec2 st, float var, float fwp, float edge, out float dh, out float ao) {
    vec2 q = st + var * 97.0;
    float blk = floor((st.x + var * 40.0) / mix(9.0, 16.0, var));
    vec2 bh = fldCell(vec2(blk, var * 50.0));
    // crop of this block: beans (dark green), cabbage (blue-green, round), onions (pale, thin), lettuce (light green)
    vec3 plant = bh.x < 0.35 ? vec3(0.03, 0.06, 0.018) : (bh.x < 0.6 ? vec3(0.06, 0.088, 0.06) : (bh.x < 0.8 ? vec3(0.075, 0.1, 0.045) : vec3(0.07, 0.11, 0.03)));
    float wRow = bh.x < 0.35 ? 0.62 : (bh.x < 0.6 ? 0.5 : (bh.x < 0.8 ? 0.28 : 0.42));
    float P = 0.9;
    float kF = 1.0 - smoothstep(P * 0.12, P * 0.4, fwp);
    float f = fract(st.y / P + bh.y);
    float row = 1.0 - smoothstep(wRow * 0.5 - 0.06, wRow * 0.5 + 0.06, abs(f - 0.5));
    // single plants along the row (cabbages are round heads)
    float kp = 1.0 - smoothstep(0.02, 0.07, fwp);
    if (kp > 0.0) {
        float pl = fldVN(vec2(st.x * mix(2.2, 3.5, bh.y), floor(st.y / P) * 7.3 + bh.x * 50.0));
        row *= mix(1.0, smoothstep(0.2, 0.5, pl), kp * step(0.35, bh.x) * step(bh.x, 0.6));
    }
    vec3 soil = mix(vec3(0.07, 0.052, 0.035), vec3(0.11, 0.085, 0.058), fldVN(q * 0.5));
    float cover = mix(wRow * 0.85, row, kF);
    vec3 col = mix(soil, plant * (0.8 + 0.4 * fldVN(q * 2.3)), cover);
    dh = 3.1416 * sin(f * 6.2831853) * 0.18 * kF;
    ao = mix(1.0, mix(0.75, 1.0, row), kF);
    col *= 0.92 + 0.12 * fldVN(q * 0.08);
    float wd = smoothstep(0.62, 0.8, fldVN(q * 1.1)) * (1.0 - smoothstep(0.0, 2.0, edge));
    col = mix(col, vec3(0.06, 0.085, 0.028), wd * 0.5);
    return col;
}

// fallow (last year's stubble): straw-yellow stubble rows with short yellow-green grass and weeds coming through, dry patches
// (the grass on it is tinted the same way in world/meadow/field.js)
vec3 fldFallow(vec2 st, float var, float fwp) {
    vec2 q = st + var * 151.0;
    float green = smoothstep(0.3, 0.75, fldVN(q * 0.07)) * mix(0.35, 0.8, var);
    vec3 col = mix(vec3(0.135, 0.12, 0.052), vec3(0.09, 0.105, 0.036), green);
    col = mix(col, vec3(0.16, 0.135, 0.07), smoothstep(0.6, 0.8, fldVN(q * 0.21 + 3.0)) * 0.5);
    col *= 0.92 + 0.14 * fldLands(st.y, var, fwp);
    // stubble rows (~0.17 m) and tufts up close
    float k = 1.0 - smoothstep(0.02, 0.06, fwp);
    if (k > 0.0) {
        float row = smoothstep(0.55, 0.9, fract(st.y / 0.17 + fldVN(q * 0.5) * 0.4));
        col *= mix(1.0, (0.86 + 0.22 * row) * (0.85 + 0.3 * fldVN(q * vec2(6.0, 14.0))), k);
    }
    return col;
}

void main() {
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - wp);
    float dist = length(cameraPosition - wp);
    // metres per pixel on the surface (view-ray angular step x distance, foreshortened by the smooth normal; same as the terrain)
    float pixA = length(fwidth(normalize(wp - cameraPosition)));
    float fwp = dist * pixA / max(sqrt(abs(dot(N, V))), 0.3);
    float kind = floor(vA.w + 0.01);
    float var = fract(vA.w) / 0.9;
    vec2 st = vA.xy;
    float edge = vA.z;
    // t axis (short side) in the world; fields whose long side runs along v carry +8 (their s axis is flipped)
    float sFlip = vB.z > 4.0 ? -1.0 : 1.0;
    float tA = vB.z > 4.0 ? vB.z - 8.0 : vB.z;
    vec3 tdir = vec3(cos(tA), 0.0, sin(tA));
    float ao = 1.0;
    float dh = 0.0;
    vec3 alb;
    vec3 Nl = N;
    float wheat = 0.0;
    if (kind < 1.5) {
        wheat = 1.0;
        if (N.y < 0.5) {
            // side of the stand: lit like a loose canopy (half up)
            alb = fldWheatSide(st, clamp(vB.x / vB.y, 0.0, 1.2), var, fwp, ao);
            Nl = normalize(N + vec3(0.0, 0.7, 0.0));
        } else {
            // the wind (world xz) in the field's st space, and the swell here: the clumps sway with it
            vec2 wd = normalize(uWind.xy + vec2(1e-4, 0.0));
            vec2 sdir = sFlip * vec2(tdir.z, -tdir.x);
            vec2 wl = vec2(dot(wd, sdir), dot(wd, tdir.xz)) * clamp(uWind.z * 1.4, 0.0, 1.0);
            float wave = fldWave(wp.xz);
            // view direction along the ground in st space, and how steeply we look down (tan of the angle; 1 = 45 deg+)
            vec2 vxz = normalize(-V.xz + vec2(1e-5, 0.0));
            vec2 vst = vec2(dot(vxz, sdir), dot(vxz, tdir.xz));
            float kv = clamp(abs(V.y) / max(length(V.xz), 1e-3) * 1.2, 0.3, 1.0);
            alb = fldWheatTop(st, var, fwp, edge, wl, wave, vst, kv, ao);
            // looking straight down shows the dark gaps between the ears; at grazing angles only the ears
            alb *= mix(0.8, 1.0, smoothstep(0.15, 0.75, 1.0 - abs(dot(N, V))));
            // wind sheen: the gusts lay the ears over and show their paler side
            float sh = smoothstep(0.35, 0.95, wave * 0.5 + 0.5) * clamp(uWind.z * 1.4, 0.0, 1.0);
            alb *= 1.0 + 0.16 * sh * (1.0 - smoothstep(150.0, 600.0, dist));
        }
    } else if (kind < 2.5) {
        alb = fldPlowed(st, var, fwp, edge, dh, ao);
    } else if (kind < 3.5) {
        alb = fldVeg(st, var, fwp, edge, dh, ao);
    } else {
        alb = fldFallow(st, var, fwp);
    }
    if (dh != 0.0) Nl = normalize(N - tdir * dh);

    float sunVis = fldShadow(wp, N) * cloudShadow(wp);
    float diff = max(dot(Nl, uSunDir), 0.0);
    // the stand scatters light: a wrapped diffuse on the wheat
    if (wheat > 0.5) diff = clamp((dot(Nl, uSunDir) + 0.25) / 1.25, 0.0, 1.0);
    vec3 col = alb * (uSunColor * diff * sunVis + ambientLight(Nl) * ao);
    // backlit wheat glows (low sun behind the field)
    if (wheat > 0.5) col += alb * uSunColor * pow(max(dot(-V, uSunDir), 0.0), 4.0) * 0.35 * sunVis * (1.0 - uNight);
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(col), 1.0);
}
`,xt=e=>.0045*e**1.33;function St(){this.array=null}function Ct({scene:e,map:t=J,nearR:n=420,keepR:r=560,farG:i=24,nearG:a=4,block:o=4,wheatFade:s=[180,240],workers:c=2}={}){let u=t.FIELDS,d=u.rules.estate,f=new R;f.name=`平原田塊`;let p=new R;p.name=`田塊·近`;let m=new R;m.name=`田塊·遠`,f.add(p,m),e.add(f);let h={value:Array.from({length:16},()=>new re(1e4,1e4))},g={value:0},_={value:new re(s[0],s[1])},v=(e,t)=>new B({uniforms:{...G,uCloudShadow:pe,uFldGridErr:{value:xt(t)},uFldWheatFade:_,uFldNear:h,uFldNearN:g},vertexShader:yt,fragmentShader:bt,defines:e?{FLD_FAR:1}:{},polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),y=v(!0,i),b=v(!1,a);l(`fields`,()=>{let e=new N;e.setAttribute(`position`,new j(new Float32Array(9),3)),e.setAttribute(`normal`,new j(new Float32Array(9),3)),e.setAttribute(`aFldA`,new j(new Float32Array(12),4)),e.setAttribute(`aFldB`,new j(new Float32Array(12),4)),e.setAttribute(`aFldE`,new j(new Float32Array(6),2));let t=[new I(e,b),new I(e,y)];for(let e of t)e.frustumCulled=!1;return{objects:t,dispose:()=>e.dispose()}});let x=Array.from({length:c},()=>new Worker(new URL(new URL(`fieldWorker-ClefIne4.js`,import.meta.url).href,``+import.meta.url),{type:`module`})),S=x.slice(),ee=new Map,C=1,w=0;for(let e of x)e.onmessage=t=>{let n=ee.get(t.data.id);ee.delete(t.data.id),S.push(e),w+=t.data.ms,n?.done(t.data)},e.onerror=e=>console.error(`田塊 Worker 錯誤`,e.message);function T(e,t){let n=S.pop(),r=C++;ee.set(r,{done:t}),n.postMessage({id:r,...e})}function E(e,t,n){let r=new N;r.setAttribute(`position`,new j(e.pos,3)),r.setAttribute(`normal`,new j(e.nrm,3)),r.setAttribute(`aFldA`,new j(e.a,4)),r.setAttribute(`aFldB`,new j(e.b,4)),e.e&&r.setAttribute(`aFldE`,new j(e.e,2)),r.setIndex(new j(e.index,1)),r.computeBoundingSphere(),r.boundingSphere.radius+=4;for(let e of[...Object.values(r.attributes),r.index])e.onUpload(St);let i=new I(r,t);i.name=n,i.matrixAutoUpdate=!1,i.renderOrder=5;let a=e.pos.byteLength+e.nrm.byteLength+e.a.byteLength+e.b.byteLength+e.index.byteLength+(e.e?e.e.byteLength:0);return i.userData.bytes=a,i.userData.verts=e.verts,i.userData.tris=e.tris,i}let D=new Map;for(let[e,t]of u.estateList()){let n=Math.floor(e/o),r=Math.floor(t/o),i=`${n},${r}`,a=D.get(i);a||D.set(i,a={bx:n,bz:r,estates:[],mesh:null,state:0}),a.estates.push([e,t])}let O=(e,t,n)=>{let r=e.bx*o*d,i=e.bz*o*d,a=o*d;return Math.hypot(Math.max(r-t,0,t-r-a),Math.max(i-n,0,n-i-a))},k=new Map,A=(e,t,n,r)=>{let i=e*d,a=t*d;return Math.hypot(Math.max(i-n,0,n-i-d),Math.max(a-r,0,r-a-d))},te=new Set(u.estateList().map(([e,t])=>`${e},${t}`));function M(){let e=0;for(let t of k.values())t.state!==2||e>=16||h.value[e++].set(t.ex,t.ez);g.value=e}let P=new he(0,0,0),F=performance.now(),ne=0;function ie(){for(;S.length;){let e=null,t=1/0;for(let n of k.values()){if(n.state!==0)continue;let r=A(n.ex,n.ez,P.x,P.z);r<t&&(t=r,e=n)}if(e){let t=e;t.state=1,T({estates:[[t.ex,t.ez]],g:a,wheat:!0,tag:!1},e=>{t.dead||(t.mesh=E(e.geo,b,`田塊·近 ${t.ex},${t.ez}`),t.fields=e.fields,p.add(t.mesh),t.state=2,M())});continue}let n=null;t=1/0;for(let e of D.values()){if(e.state!==0)continue;let r=O(e,P.x,P.z);r<t&&(t=r,n=e)}if(!n)break;let r=n;r.state=1,T({estates:r.estates,g:i,wheat:!1,tag:!0},e=>{r.mesh=E(e.geo,y,`田塊·遠 ${r.bx},${r.bz}`),r.fields=e.fields,m.add(r.mesh),r.state=2,[...D.values()].some(e=>e.state!==2)||(ne=performance.now()-F)})}}function ae(e){P=e;let t=Math.floor((e.x-n)/d),i=Math.floor((e.x+n)/d),a=Math.floor((e.z-n)/d),o=Math.floor((e.z+n)/d);for(let r=a;r<=o;r++)for(let a=t;a<=i;a++){let t=`${a},${r}`;!k.has(t)&&te.has(t)&&(A(a,r,e.x,e.z)>n||k.set(t,{ex:a,ez:r,mesh:null,state:0}))}let s=!1;for(let[t,n]of k)A(n.ex,n.ez,e.x,e.z)<=r||(n.state===0?k.delete(t):n.state!==1&&(p.remove(n.mesh),n.mesh.geometry.dispose(),n.dead=!0,k.delete(t),s=!0));s&&M(),ie()}return{group:f,near:p,far:m,plan:u,update:ae,pending(){let e=0;for(let t of k.values())t.state!==2&&A(t.ex,t.ez,P.x,P.z)<=n&&e++;for(let t of D.values())t.state!==2&&O(t,P.x,P.z)<2500&&e++;return e},stats(){let e=e=>e.reduce((e,t)=>({verts:e.verts+t.userData.verts,tris:e.tris+t.userData.tris,mb:e.mb+t.userData.bytes/1048576}),{verts:0,tris:0,mb:0}),t=[...k.values()].filter(e=>e.mesh).map(e=>e.mesh),n=[...D.values()].filter(e=>e.mesh).map(e=>e.mesh),r=e=>({...e,mb:Math.round(e.mb*10)/10});return{near:{n:t.length,...r(e(t))},far:{n:n.length,of:D.size,...r(e(n))},workerMs:Math.round(w),allFarMs:Math.round(ne),plan:u.stats()}},dispose(){for(let e of x)e.terminate();for(let e of k.values())e.mesh?.geometry.dispose();for(let e of D.values())e.mesh?.geometry.dispose();y.dispose(),b.dispose(),e.remove(f)}}}function wt(e){let t=(e%24+24)%24,n=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},r=.25+.2*n(17,18,t)*(1-n(21,22,t));return(t>=22||t<6.5)&&(r=t>=22?.25-.15*n(22,23,t):.1+.15*n(5,6.5,t)),r}function Tt(e,t){let n=Math.imul(Math.round(e*20)|0,2654435761)^Math.imul(Math.round(t*20)|0,2246822507);return n=Math.imul(n^n>>>15,739982445),n^=n>>>13,n=Math.imul(n,695872825),n^=n>>>16,(n>>>0)/4294967296}var Et=null;function Dt(){return Et||(Et=new B({uniforms:{...G,uSmokeParams:{value:new ge(150,1,11,1)}},vertexShader:Nt,fragmentShader:Pt,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:201,blendDstAlpha:205}),Et.name=`炊煙`,Et)}function Ot(e){let t=new N,n=new Float32Array(e*12),r=new Uint16Array(e*6),i=[-.5,-.5,.5,-.5,.5,.5,-.5,.5];for(let t=0;t<e;t++){for(let e=0;e<4;e++)n.set([i[e*2],i[e*2+1],0],(t*4+e)*3);r.set([t*4,t*4+1,t*4+2,t*4,t*4+2,t*4+3],t*6)}t.setAttribute(`position`,new j(n,3)),t.setIndex(new j(r,1));let a=new j(new Float32Array(e*16),4),o=new j(new Float32Array(e*8),2);return a.setUsage(M),o.setUsage(M),t.setAttribute(`aSrc`,a),t.setAttribute(`aPuff`,o),t.setDrawRange(0,0),t}var Q=1.2,kt=()=>G.uWthLight&&G.uWthLight.value.z||1;function At({scene:e=null,maxSources:t=40,puffs:n=18,near:r=150,nearSmall:i=80}={}){let a=Dt();a.uniforms.uSmokeParams.value.x=r;let o=Math.ceil(t*Q),s=Ot(o*n),c=new I(s,a);c.name=`炊煙`,c.frustumCulled=!1,c.matrixAutoUpdate=!1,c.renderOrder=24;let l=new R;l.name=`炊煙`,l.add(c),e&&e.add(l);let u=[],d=new Map,f=Array.from({length:o},()=>null),p=1e9,m=null,h=!0,g=null,_=s.attributes.aSrc,v=s.attributes.aPuff;function y(e){let t=f[e];for(let r=0;r<n;r++){let i=e*n+r;for(let e=0;e<4;e++){let a=i*4+e;if(t){let e=u[t.si];_.array.set([e.x,e.y,e.z,e.u],a*4)}v.array[a*2]=r/n,v.array[a*2+1]=t?t.cur:0}}}function b(){if(g!==null)return g;let e=G.uTownLight.value.y;return e>=0?e:12}function x(e){let n=Math.min(Q,Math.max(.5,kt())),a=wt(b())*n,s=Math.min(o,Math.round(t*n)),c=[],l=Math.floor(e.x/32),p=Math.floor(e.z/32),m=Math.ceil(r/32);for(let t=l-m;t<=l+m;t++)for(let n=p-m;n<=p+m;n++){let o=d.get(t*4096+n);if(o)for(let t of o){let n=u[t];if(n.u>=a)continue;let o=Math.hypot(n.x-e.x,n.y-e.y,n.z-e.z);o<(n.main?r:i)&&c.push([o,t])}}c.sort((e,t)=>e[0]-t[0]);let g=new Set(c.slice(0,s).map(e=>e[1])),v=new Map;f.forEach((e,t)=>{e&&(v.set(e.si,t),e.target=+!!g.has(e.si))});let x=!1;for(let e of g){if(v.has(e))continue;let t=f.findIndex(e=>!e);t<0&&(t=f.findIndex(e=>e&&e.target===0&&e.cur<.15),t<0)||(f[t]={si:e,cur:+!!h,target:1},y(t),x=!0)}x&&(_.needsUpdate=!0),h=!1}return{group:l,mesh:c,material:a,setSources(e){u=e.map(e=>({x:e.x,y:e.y,z:e.z,main:e.main!==!1,u:e.u??Tt(e.x,e.z)})),d=new Map,u.forEach((e,t)=>{let n=Math.floor(e.x/32)*4096+Math.floor(e.z/32);d.has(n)||d.set(n,[]),d.get(n).push(t)}),f.fill(null);for(let e=0;e<o;e++)y(e);_.needsUpdate=!0,v.needsUpdate=!0,h=!0,p=1e9},setHour(e){g=e,p=1e9},update(e,t=1/60){let r=e?.isObject3D?e.position:e;if(!r||!u.length){s.setDrawRange(0,0);return}p+=t;let i=m&&Math.hypot(r.x-m.x,r.z-m.z)>40;i&&(h=!0),(p>.4||i)&&(x(r),p=0,m={x:r.x,z:r.z});let a=1-Math.exp(-t*1.6),c=0;for(let e=0;e<o;e++){let t=f[e];if(t){if(t.cur+=(t.target-t.cur)*a,Math.abs(t.target-t.cur)<.005&&(t.cur=t.target),t.target===0&&t.cur<.01)f[e]=null,y(e);else{for(let r=e*n*4;r<(e+1)*n*4;r++)v.array[r*2+1]=t.cur;c=e+1}}}v.needsUpdate=!0,s.setDrawRange(0,c*n*6)},stats(){let e=f.filter(Boolean);return{sources:u.length,smoking:e.length,puffs:s.drawRange.count/6,share:+(wt(b())*kt()).toFixed(3)}},debug(){return f.map((e,t)=>e&&[t,...[u[e.si].x,u[e.si].y,u[e.si].z,e.cur].map(e=>+e.toFixed(2))]).filter(Boolean)},dispose(){s.dispose(),l.parent&&l.parent.remove(l)}}}l(`chimneySmoke`,()=>{let e=Ot(1);e.setDrawRange(0,6);let t=new I(e,Dt());return t.frustumCulled=!1,{objects:[t],dispose:()=>e.dispose()}},{when:`now`});var jt=H.indexOf(`uniform vec4 uTownLamps[24];`),Mt=H.indexOf(`vec3 acesFilm`),Nt=`
${jt>=0&&Mt>jt?`#define SMOKE_LAMP 1
uniform float uNight;
${H.slice(jt,Mt)}
// lamp light on a puff (its centre, ball-like: lit from any side, wrap 8 -> 0.78..1)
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
attribute vec4 aSrc;   // xyz chimney top, w its hash
attribute vec2 aPuff;  // x phase of this puff in the cycle, y strength of the whole plume (fade in / out)
uniform float uTime;
uniform vec4 uWind;
uniform vec4 uSmokeParams;
// wave 10 (10A): w = windy 0..1 (more bent, more spread, lower)
#ifndef WTH_LIGHT_U
#define WTH_LIGHT_U
uniform vec4 uWthLight;
#endif
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWp;
varying vec3 vSeed;
varying float vAge;
varying float vSmH;    // height of this point above the chimney exit (m; linear over the quad, so exact)
varying float vSmLamp; // street-lamp light at the puff centre (colourless, gain and switch-on included)
float smHash(float n) { return fract(sin(mod(n, 6283.0) * 0.0123 + 1.7) * 43758.5453); }
void main() {
    float life = uSmokeParams.z * (0.85 + 0.3 * aSrc.w);
    float tt = uTime / life + aPuff.x + aSrc.w * 7.31;
    float a = fract(tt);
    float id = floor(tt) + aPuff.x * 97.0 + aSrc.w * 531.0;
    vec3 r = vec3(smHash(id), smHash(id + 17.3), smHash(id + 41.9));
    float ageS = a * life;
    // wind: xy direction, z strength 0..1.5 (gusts); the plume picks up the wind speed over ~1.5 s
    vec2 wdir = length(uWind.xy) > 1e-3 ? normalize(uWind.xy) : vec2(1.0, 0.0);
    float ws = uWind.z;
    float wthW = uWthLight.w;
    float drift = (0.3 + 1.4 * ws) * (ageS - 1.5 * (1.0 - exp(-ageS / 1.5))) * (1.0 + 0.45 * wthW);
    // buoyant rise that slows down, less of it in a strong wind (the plume bends over; windy weather presses it down further)
    float rise = uSmokeParams.w * (3.4 * (1.0 - exp(-ageS / 2.5)) + 0.34 * ageS) / (1.0 + 0.45 * ws + 0.9 * wthW * ws);
    // slow swirl that grows with age (windy: torn apart more)
    vec2 sw = vec2(sin(ageS * 0.9 + r.x * 6.283), cos(ageS * 0.75 + r.y * 6.283)) * (0.1 + 0.12 * ageS) * (1.0 + 0.8 * wthW);
    vec3 c = aSrc.xyz + vec3(wdir.x * drift + sw.x, rise - 0.12 + (r.z - 0.5) * 0.2 * a, wdir.y * drift + sw.y);
    float size = mix(0.55, 3.8, pow(a, 0.6)) * (0.8 + 0.4 * r.z) * (1.0 + 0.2 * ws) * (1.0 + 0.35 * wthW * a);
    // view-aligned quad, turned a little per puff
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
`,Pt=`
${fe}
${H}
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
    // puffy edge: the radius is broken up by noise drifting through the puff
    float n = fbm(vUv * 2.3 + vSeed.xy * 13.0 + vec2(0.0, -vAge * 0.8), 3);
    float dens = 1.0 - smoothstep(0.15, 1.0, sqrt(r2) + (n - 0.5) * 0.75);
    dens *= 0.55 + 0.75 * n;
    // as if the puff were a ball: a normal for the light
    vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 V = normalize(cameraPosition - vWp);
    vec3 nW = normalize(right * p.x + up * p.y + V * sqrt(max(1.0 - r2, 0.0)));
    vec3 L = uSunDir;
    float wrap = clamp(dot(nW, L) * 0.5 + 0.5, 0.0, 1.0);
    float back = pow(max(dot(-V, L), 0.0), 5.0) * (1.0 - dens) * 1.4; // silver edge when looking toward the sun
    // fresh smoke a little darker and bluer, thinning to a pale grey
    vec3 alb = mix(vec3(0.42, 0.43, 0.47), vec3(0.7, 0.71, 0.74), smoothstep(0.0, 0.6, vAge));
    vec3 col = alb * (ambientLight(nW) * 0.85 + uSunColor * (0.15 + 0.85 * wrap) * 0.75) + uSunColor * back * 0.5;
    // wave 11 (11L) cheap soft particle: the quads cut through the chimney cap / pots and the roof below the exit
    // (no depth texture) -> fade out toward the exit height and below it; the ramp widens as the puff grows
    // so a big low puff gets a soft bottom, not a flat cut
    float soft = smoothstep(-0.03, 0.4 + 1.6 * vAge, vSmH);
    // street lamps (computed per puff in the vertex shader): warm light scattered by the smoke, keeps its hue at night
    vec3 lampC = alb * vSmLamp * 1.6 * TOWN_LAMP_COLOR;
    col += lampC;
    float lit = clamp(vSmLamp * 3.0, 0.0, 1.0);
    float a = clamp(dens * vAlpha * 0.85, 0.0, 1.0) * mix(1.0, 0.45, uNight * (1.0 - 0.6 * lit)) * soft;
    float keep = clamp(dot(lampC, vec3(0.3, 0.5, 0.2)) / max(dot(col, vec3(0.3, 0.5, 0.2)), 1e-4), 0.0, 1.0);
    col = applyFog(col, cameraPosition, vWp);
    vec3 o = finalColorKeep(col, keep);
    gl_FragColor = vec4(o * a, a);
}
`,Ft=[`fountain`,`wallfountain`,`trough`],It={fountain:[w,k],wallfountain:[C,D],trough:[E,T]};function Lt(e,t={}){let n=It[e];return n?n[1]({...n[0],...t}):null}function Rt(e,{steps:t=14}={}){let n=Lt(e.type,e.params);if(!n)return null;let r=Math.cos(e.rot??0),i=Math.sin(e.rot??0),a=[e.x??0,e.y??0,e.z??0],o=e=>[r*e[0]+i*e[2]+a[0],e[1]+a[1],-i*e[0]+r*e[2]+a[2]],s=[],c=[],l=(e,n)=>{for(let r of e){let e=Be(r.p0,r.d,r.v,r.vy,r.yEnd,t).map(o);s.push({pts:e,r0:r.r0,r1:r.r1,kind:n});let i=e[e.length-1];c.push({p:[i[0],i[1]+.004,i[2]],r:n?.07:.11+r.v*.05})}};return l(n.spouts,0),l(n.bubbler,1),{jets:s,splashes:c,center:o([0,0,0])}}var zt=8,Bt=null;function Vt(){return Bt||(Bt=new B({uniforms:{...G,uFlowParams:{value:new ge(80,1,0,0)}},vertexShader:Wt,fragmentShader:Gt,transparent:!0,depthWrite:!1,side:0,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:201,blendDstAlpha:205}),Bt.name=`噴泉水柱`,Bt)}function Ht(e){let t=[],n=[],r=[],i=[],a=[],o=.137,s=()=>o=(o*9301+.49297)%1;for(let o of e){for(let e of o.jets){let o=e.pts.length,c=[0];for(let t=1;t<o;t++)c.push(c[t-1]+Math.hypot(e.pts[t][0]-e.pts[t-1][0],e.pts[t][1]-e.pts[t-1][1],e.pts[t][2]-e.pts[t-1][2]));let l=c[o-1],u=s(),d=t.length/3;for(let a=0;a<o;a++){let s=e.pts[Math.max(0,a-1)],d=e.pts[Math.min(o-1,a+1)],f=[d[0]-s[0],d[1]-s[1],d[2]-s[2]],p=Math.hypot(...f)||1;f=f.map(e=>e/p);let m=f[2],h=-f[0],g=Math.hypot(m,h);g<1e-4&&(m=1,h=0,g=1);let _=[m/g,0,h/g],v=[_[1]*f[2]-_[2]*f[1],_[2]*f[0]-_[0]*f[2],_[0]*f[1]-_[1]*f[0]],y=a/(o-1),b=e.r0+(e.r1-e.r0)*y;for(let o=0;o<=zt;o++){let s=o/zt*Math.PI*2,d=Math.cos(s),f=Math.sin(s),p=[_[0]*d+v[0]*f,_[1]*d+v[1]*f,_[2]*d+v[2]*f],m=e.pts[a];t.push(m[0]+p[0]*b,m[1]+p[1]*b,m[2]+p[2]*b),n.push(p[0],p[1],p[2]),r.push(o/zt,y),i.push(c[a],l,u,e.kind)}}for(let e=0;e<o-1;e++)for(let t=0;t<zt;t++){let n=d+e*9+t,r=n+zt+1;a.push(n,n+1,r,n+1,r+1,r)}}for(let e of o.splashes){let o=t.length/3,c=s(),l=e.r*2.2;for(let[a,o]of[[-1,-1],[1,-1],[1,1],[-1,1]])t.push(e.p[0]+a*l,e.p[1]+.011,e.p[2]+o*l),n.push(0,1,0),r.push(a,o),i.push(0,e.r,c,2);a.push(o,o+2,o+1,o,o+3,o+2)}}let c=new N;return c.setAttribute(`position`,new F(t,3)),c.setAttribute(`normal`,new F(n,3)),c.setAttribute(`uv`,new F(r,2)),c.setAttribute(`aFlow`,new F(i,4)),c.setIndex(t.length/3<65536?new V(a,1):new de(a,1)),c}function Ut({scene:e=null,far:t=80}={}){let n=Vt();n.uniforms.uFlowParams.value.x=t;let r=new R;r.name=`噴泉水流`,e&&e.add(r);let i=null,a={sources:0,jets:0,splashes:0,vertices:0},o=[],s=0;return{group:r,material:n,setSources(e){i&&=(r.remove(i),i.geometry.dispose(),null);let t=e.map(e=>Rt(e)).filter(Boolean);if(o=t.map(e=>e.center),a={sources:t.length,jets:t.reduce((e,t)=>e+t.jets.length,0),splashes:t.reduce((e,t)=>e+t.splashes.length,0),vertices:0},!t.length)return;let s=Ht(t);a.vertices=s.attributes.position.count,i=new I(s,n),i.name=`噴泉水柱`,i.matrixAutoUpdate=!1,i.frustumCulled=!1,i.renderOrder=22,r.add(i)},update(e){let n=e?.isObject3D?e.position:e;if(!n)return;let r=0;for(let e of o)Math.hypot(e[0]-n.x,e[1]-n.y,e[2]-n.z)<t*1.1&&r++;s=r},stats(){return{...a,near:s}},dispose(){i&&i.geometry.dispose(),r.parent&&r.parent.remove(r)}}}l(`fountainFlow`,()=>{let e=Ht([{jets:[{pts:[[0,1,0],[.1,.9,0],[.2,.6,0]],r0:.02,r1:.03,kind:0}],splashes:[]}]),t=new I(e,Vt());return t.frustumCulled=!1,{objects:[t],dispose:()=>e.dispose()}},{when:`now`});var Wt=`
attribute vec4 aFlow;
uniform float uTime;
uniform vec4 uFlowParams;
${Y}
varying vec3 vWp;
varying vec3 vN;
varying vec2 vUv;
varying vec4 vFlow;
varying float vFade;
varying float vFfCs; // wave 11 (11F): per-point cloud shadow on the sunlight (kit/weather.js wthCsDark; 0.0 when off)
void main() {
    vec3 wp = position;
    float d = distance(cameraPosition, wp);
    vFade = 1.0 - smoothstep(uFlowParams.x * 0.8, uFlowParams.x * 1.05, d);
    if (aFlow.w < 1.5) {
        // the stream necks and swells a little as pulses run down it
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
`,Gt=`
${fe}
${H}
${L}
uniform float uTime;
uniform vec4 uFlowParams;
varying vec3 vWp;
varying vec3 vN;
varying vec2 vUv;
varying vec4 vFlow;
varying float vFade;
// wave 11 (11F): applied through a select, so clear weather (vFfCs exactly 0.0) keeps the old arithmetic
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
    // shared once (the shadow taps and the 24-lamp loop are the expensive part): a jet uses its own normal,
    // lamps light it from both sides (wrap), a splash lies flat on the basin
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
        // white streaks running down the stream (faster for the thin bubbler threads)
        float sp = kind > 0.5 ? 9.0 : 6.5;
        float n1 = vnoise(vec2(u * 6.0 + seed * 37.0, s * 9.0 - t * sp));
        float n2 = vnoise(vec2(u * 14.0 - seed * 23.0, s * 24.0 - t * sp * 1.6));
        float streak = smoothstep(0.42, 0.92, n1 * 0.62 + n2 * 0.5);
        // the end of the fall breaks up into beads: gaps travel down with the water
        float bead = vnoise(vec2(u * 2.0 + seed * 11.0, s * 26.0 - t * sp * 2.2));
        float body = 1.0 - smoothstep(0.45, 1.0, sl) * smoothstep(0.3, 0.7, bead) * 0.85;
        vec3 R = reflect(-V, N);
        vec3 refl = ffSky(R);
        vec3 white = vec3(0.78, 0.84, 0.86) * (ambientLight(N) + uSunColor * (0.3 + 0.7 * max(dot(N, L), 0.0)) * sunVis);
        float glint = pow(max(dot(R, L), 0.0), 90.0) * 2.5 + pow(max(dot(R, L), 0.0), 12.0) * 0.15;
        // a little light through the column from the sun behind it
        float thru = pow(max(dot(-V, L), 0.0), 6.0) * 0.5;
        lamp *= 0.55 + 0.9 * streak;
        // wave 11: a 2-6 cm stream is not a glass rod: the rim (Fresnel) only adds a little over a fairly solid, whitish core,
        // so it no longer reads as a hollow tube when seen along its length (was refl * (0.15 + Fr * 1.1), a = 0.2 + Fr * 0.6 + ...)
        col = refl * (0.22 + Fr * 0.55) + white * (0.2 + streak * 0.7) + uSunColor * (glint + thru) * sunVis + lamp;
        a = clamp(0.36 + Fr * 0.3 + streak * 0.4, 0.0, 0.88) * body;
    } else {
        // splash: white water churned up where the stream lands, rings of foam spreading out
        vec2 q = vUv * 2.2; // in splash radii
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
`,Kt=`城（組城、可走動）`,qt={nearIn:80,nearOut:105,midIn:160,midOut:200,l2Release:220},Jt={in:45,out:65},Yt={0:null,1:8,2:4,3:4},Xt=10,$=24,Zt=Math.PI/180,Qt=(e,t)=>(Math.atan2(e,-t)/Zt+360)%360;async function $t({scene:e,shadow:s,quality:l,ground:C,url:w}){let T=performance.now(),E={},D=e=>E[e]=Math.round(performance.now()-T),k=Math.max(1,Math.min(5,Number(w.get(`bands`)||5)));if(w.get(`l2`)){let e=Number(w.get(`l2`));Object.assign(qt,{midIn:e,midOut:e+40,l2Release:e+60})}let A=m({bands:k,seed:Number(w.get(`seed`)||7)}),te=document.getElementById(`loading-msg`),j=O(),M=w.get(`world`)!==`0`,N=M?new oe({map:Ye}):null,P=M?ke({map:J,heightAt:Te,ceiling:w.get(`ceiling`)===`1`}):null;P&&e.add(P.group),M&&(G.uFogParams.value.x=De.fog.density,G.uFogParams.value.y=De.fog.falloff);let F=N??C,ne=M&&w.get(`grass`)!==`0`?je({scene:e,shadow:s,quality:l,map:J}):null,re=M&&w.get(`forest`)!==`0`?Me({scene:e,shadow:s,quality:l,map:J,backdrop:P}):null,ie=M&&w.get(`scatter`)!==`0`?_t({scene:e,shadow:s,quality:l,map:J}):null,ae=M&&w.get(`fields`)!==`0`?Ct({scene:e,map:J}):null;D(`地形遠景草森林`);let I=new Map,L=A.lots.map(e=>{let t=A.bands[e.band].cuts,n=Qt(e.x,e.z),r=t.length-1;for(let e=0;e<t.length;e++)t[e].az<=n&&(r=e);let i=`${e.band}:${r}`;I.has(i)||I.set(i,{key:i,houses:[],l3:null,l2:null,l2wait:0,mode:`far`,dNear:1/0,near:!1});let a={lot:e,spec:{type:`stonehouse`,x:e.x,z:e.z,rot:e.rot,seed:1e3+e.id,params:h(e)},meshes:[null,null],pending:[!1,!1],l2out:null,collided:!1,shown:-1,dist:1/0,want:1};return a.chunk=I.get(i),a.chunk.houses.push(a),a});if(w.get(`wall`)!==`0`&&x({r:A.wallR,from:-90,to:270,gates:[-90,0,90]}).forEach((e,t)=>{let n=e.params.az??(e.params.az0+e.params.az1)/2,r=`wall:`+Math.floor((n%360+360)%360/45);I.has(r)||I.set(r,{key:r,houses:[],l3:null,l2:null,l2wait:0,mode:`far`,dNear:1/0,near:!1});let i={lot:{id:`w`+t,x:e.center[0],z:e.center[1]},wall:!0,spec:e,meshes:[null,null],pending:[!1,!1],l2out:null,collided:!1,shown:-1,dist:1/0,want:1};i.chunk=I.get(r),i.chunk.houses.push(i),L.push(i)}),w.get(`plaza`)!==`0`){let e=(e,t)=>[Math.sin(e*Math.PI/180)*t,-Math.cos(e*Math.PI/180)*t];[...S({},16).map(e=>({type:`plazaArcade`,params:{az0:e.az0,az1:e.az1},az:(e.az0+e.az1)/2,r:64})),...b.map(e=>({type:`plazaGate`,params:{az:e.az,width:e.width},az:e.az,r:63})),{type:`waystone`,params:{},az:0,r:0}].forEach((t,n)=>{let r=t.type===`waystone`?`plaza:c`:`plaza:`+Math.floor((t.az%360+360)%360/45);I.has(r)||I.set(r,{key:r,houses:[],l3:null,l2:null,l2wait:0,mode:`far`,dNear:1/0,near:!1});let[i,a]=e(t.az,t.r),o={type:t.type,x:0,z:0,rot:0,seed:500+n,params:{...t.params,seed:500+n}},s={lot:{id:`p`+n,x:i,z:a},wall:!0,spec:o,meshes:[null,null],pending:[!1,!1],l2out:null,collided:!1,shown:-1,dist:1/0,want:1};s.chunk=I.get(r),s.chunk.houses.push(s),L.push(s)})}for(let e of A.reserved??[]){if(![`temple`,`belltower`,`inn`].includes(e.kind)||!ee[e.kind])continue;let t=`lm:`+e.kind;I.set(t,{key:t,houses:[],l3:null,l2:null,l2wait:0,mode:`far`,dNear:1/0,near:!1});let n={type:e.kind,x:e.x,z:e.z,rot:e.rot,seed:900,params:{seed:900}},r={lot:{id:e.kind,x:e.x,z:e.z},landmark:!0,spec:n,meshes:[null,null],pending:[!1,!1],l2out:null,collided:!1,shown:-1,dist:1/0,want:1};r.chunk=I.get(t),r.chunk.houses.push(r),L.push(r)}let z=[];if(M&&w.get(`settle`)!==`0`){let e=De.sites,t=[{site:e.smallTown,S:y({x:e.smallTown.x,z:e.smallTown.z,r:e.smallTown.r,gates:e.smallTown.gates})},{site:e.village,S:_({x:e.village.x,z:e.village.z})}];for(let{site:e,S:n}of t)z.push({site:e,S:n}),[...n.houses,...n.walls,...n.props,...n.mills.map(e=>({type:`windmill`,x:e.x,z:e.z,rot:e.rot,seed:77,params:{}}))].forEach((t,r)=>{let i=t.center?t.center[0]:t.x,a=t.center?t.center[1]:t.z,o=Math.floor((Math.atan2(i-e.x,-(a-e.z))*180/Math.PI+360)%360/90),s=`st:`+n.kind+`:`+o;I.has(s)||I.set(s,{key:s,houses:[],l3:null,l2:null,l2wait:0,mode:`far`,dNear:1/0,near:!1});let c={...t,y:e.y,seed:t.seed??3e3+r,params:{...t.params??{},seed:t.seed??3e3+r}};delete c.center;let l=t.type===`citywall`||t.type===`walltower`||t.type===`citygate`,u={lot:{id:n.kind+r,x:i,z:a},wall:l,spec:c,meshes:[null,null],pending:[!1,!1],l2out:null,collided:!1,shown:-1,dist:1/0,want:1};u.chunk=I.get(s),u.chunk.houses.push(u),L.push(u)})}let B=[...I.values()];for(let e of B)e.cx=e.houses.reduce((e,t)=>e+t.lot.x,0)/e.houses.length,e.cz=e.houses.reduce((e,t)=>e+t.lot.z,0)/e.houses.length,e.R=Math.max(...e.houses.map(t=>Math.hypot(t.lot.x-e.cx,t.lot.z-e.cz)))+8;let se=0,le=[],V=[];function ue(){for(;se<Xt&&le.length;){let e=le.shift();e.stale()||(se++,e.start(),j.build(e.spec,{aoRays:e.ao??l.aoRays}).then(t=>{se--,V.push(()=>e.done(t)),ue()}))}}let H=(e,t)=>e.spec.type===`stonehouse`?t===3?{...e.spec,type:`farhouse`}:{...e.spec,params:{...e.spec.params,lod:t}}:{...e.spec,params:{...e.spec.params,lod:Math.min(2,t)}},U=new Map,W=0,de=e=>e.solid.bytes+e.glass.bytes;function fe(e,t){if(!e||!t)return;let n=U.get(e);for(n&&(W-=n.userData.bytes,n!==t&&o(n)),U.delete(e),U.set(e,t),W+=t.userData.bytes;W>125829120&&U.size;){let[e,t]=U.entries().next().value;U.delete(e),W-=t.userData.bytes,o(t)}}function pe(e){let t=U.get(e);return t&&(U.delete(e),W-=t.userData.bytes),t}function me(t,n){return t.visible=!1,e.add(t),n===`far`?t.traverse(e=>e.isMesh&&s.addFarCaster?.(e)):n&&t.traverse(e=>e.isMesh&&s.addCaster(e)),t}function K(e,t,r,i=null,a={}){let o=f(e,t,a);return i&&(o.userData.cacheKey=i,o.userData.bytes=de(e)),n(u(o)),me(o,r)}function ge(t){t&&(t.traverse(e=>e.isMesh&&s.removeCaster(e)),e.remove(t),t.userData.cacheKey?fe(t.userData.cacheKey,t):o(t))}let _e=new Map,ve=(e,t)=>`${e},${t}`;function q(e,t,n,r,i){for(let a=Math.floor(t/$);a<=Math.floor(r/$);a++)for(let t=Math.floor(n/$);t<=Math.floor(i/$);t++){let n=ve(a,t);_e.has(n)||_e.set(n,{colliders:[],occluders:[],camOcc:[]}),e(_e.get(n))}}let we=new Set;function Ae(e,t){let n=e.info?.camBoxes;if(!n?.length)return;let r=Math.cos(t.rot??0),i=Math.sin(t.rot??0),a=e=>[r*e[0]+i*e[2],e[1],-i*e[0]+r*e[2]];for(let e of n){let n=a(e.c),r={c:[n[0]+(t.x??0),n[1]+(t.y??0),n[2]+(t.z??0)],axes:e.axes.map(a),h:e.h},i=Math.hypot(r.h[0],r.h[2]);q(e=>e.camOcc.push(r),r.c[0]-i,r.c[2]-i,r.c[0]+i,r.c[2]+i)}}let Y=[],Ne=w.get(`smoke`)===`0`?null:At({scene:e}),Pe=new Map,Fe=!1;function Ie(e,t){if(!Ne||Pe.has(e)||!t.info?.chimneys)return;let n=e.spec,r=Math.cos(n.rot??0),i=Math.sin(n.rot??0);Pe.set(e,t.info.chimneys.map(e=>({x:n.x+r*e.x+i*e.z,y:(n.y??0)+e.y,z:n.z-i*e.x+r*e.z,main:e.main}))),Fe=!0}let Le=new Map;function Re(e,t){let n=t.map(e=>e[0]),r=t.map(e=>e[1]);for(let t=Math.floor((Math.min(...n)-.5)/$);t<=Math.floor((Math.max(...n)+.5)/$);t++)for(let n=Math.floor((Math.min(...r)-.5)/$);n<=Math.floor((Math.max(...r)+.5)/$);n++){let r=ve(t,n);Le.has(r)||Le.set(r,[]),Le.get(r).push(e)}}let ze=(e,t,n)=>{let r=t-e.o[0],i=n-e.o[1];return[e.c*r-e.s*i,e.s*r+e.c*i]};function Be(e,t,n){let r=Le.get(ve(Math.floor(e/$),Math.floor(t/$)));if(!r)return-1/0;let i=-1/0;for(let a of r){if(a.deck&&!(n!==void 0&&n+d.up>=a.y))continue;let[r,o]=a.toL(e,t);if(a.arc){let e=r*r+o*o;if(e<a.r0sq||e>a.r1sq||a.y<=i)continue;((Math.atan2(r,-o)/Zt-a.az0)%360+360)%360<=a.span&&(i=a.y);continue}let s=a.st,[c,l]=ze(s,r,o);if(l<s.z0||l>s.zp)continue;let u=(c-s.xBot)*s.dir;if(u<0||u>s.run)continue;let f=a.oy+Math.min(s.n,Math.floor(u/s.tread)+1)*s.rise;f>i&&(i=f)}return i}function Ve(e,t,n=2){if(e.collided&&!e.landmark)return;if(e.wall)return e.collided?void 0:(e.collided=!0,qe(t,e));if(e.landmark&&(t.info.colliders||t.info.parts)){if(e.colLod!==void 0&&n>=e.colLod)return;let r=e.colLod===void 0;e.collided=!0,e.colLod=n;for(let t of e.colEntries??[])for(let e of t.cells)e.colliders.splice(e.colliders.indexOf(t.box)>>>0,1);e.colEntries=[];let a=Math.cos(e.spec.rot),o=Math.sin(e.spec.rot),s=(t,n)=>[e.spec.x+a*t+o*n,e.spec.z-o*t+a*n],c=([e,t,n,r])=>{let[i,c]=s((e+n)/2,(t+r)/2);return{box:!0,x:i,z:c,hx:(n-e)/2,hz:(r-t)/2,c:a,s:o}};for(let n of t.info.colliders??t.info.parts){if(n.id===`steps`)continue;let t=c(n.rect);n.y&&Object.assign(t,{y0:(e.spec.y??0)+n.y[0],y1:(e.spec.y??0)+n.y[1]}),n.h&&(t.h=n.h);let r=Math.hypot(t.hx,t.hz),i=[];q(e=>{e.colliders.push(t),i.push(e)},t.x-r,t.z-r,t.x+r,t.z+r),e.colEntries.push({box:t,cells:i})}for(let t=Y.length-1;t>=0;t--)Y[t].h===e&&Y.splice(t,1);for(let n of t.info.walk??[])Y.push({...i(n,s,a,o,e.spec.y??0),h:e});if(r){for(let n of t.info.lights??[]){if(n.inside===!0)continue;let[t,r]=s(n.p[0],n.p[2]);vt.push([t,(e.spec.y??0)+n.p[1],r,n.inside===!1?ce(1.6,o,a):ce(3)])}if(t.info.interior&&t.info.door){let[n,r]=s(t.info.door.x,t.info.door.z-.4);vt.push([n,(e.spec.y??0)+2.2,r,ce(.6,o,a)])}let n=t.boxes.filter(e=>!e.noAO);q(e=>e.occluders.push(...n),e.spec.x-30,e.spec.z-30,e.spec.x+30,e.spec.z+30),Ae(t,e.spec);for(let e of t.info.camSkip??[])t.boxes[e]&&we.add(t.boxes[e])}return}e.collided=!0;let r=t.info;if(!r?.footprint)return;let[a,o,s,c]=r.footprint,l=r.door?.under?r.arcadeBack:c,u=(a+s)/2,d=(o+l)/2,f=Math.cos(e.spec.rot),p=Math.sin(e.spec.rot),m={box:!0,x:e.spec.x+f*u+p*d,z:e.spec.z-p*u+f*d,hx:(s-a)/2,hz:(l-o)/2,c:f,s:p},h=Math.hypot(m.hx,m.hz),g=t.boxes.filter(e=>!e.noAO);q(e=>{e.colliders.push(m),e.occluders.push(...g)},m.x-h,m.z-h,m.x+h,m.z+h),Ae(t,e.spec);let _=(t,n)=>[e.spec.x+f*t+p*n,e.spec.z-p*t+f*n];for(let e of r.frontColliders??[]){let[t,n,r,i]=e.rect,[a,o]=_((t+r)/2,(n+i)/2),s={box:!0,x:a,z:o,hx:(r-t)/2,hz:(i-n)/2,c:f,s:p};e.h&&(s.h=e.h);let c=Math.hypot(s.hx,s.hz);q(e=>e.colliders.push(s),a-c,o-c,a+c,o+c)}for(let t of r.pierColliders??[]){let[n,i,a,o]=t.rect,[s,c]=_((n+a)/2,(i+o)/2),l={box:!0,x:s,z:c,hx:(a-n)/2,hz:(o-i)/2,c:f,s:p,y0:-1e9,y1:(e.spec.y??0)+(r.eaveY??30)},u=Math.hypot(l.hx,l.hz);q(e=>e.colliders.push(l),s-u,c-u,s+u,c+u)}for(let t of r.frontWalk??[])Y.push(i(t,_,f,p,e.spec.y??0))}let Ue=e=>{let t=[0,1,2].sort((t,n)=>Math.abs(e.axes[n][1])-Math.abs(e.axes[t][1]))[0],[n,r]=[0,1,2].filter(e=>e!==t),i=e.axes[n][0],a=e.axes[n][2],o=Math.hypot(i,a)||1;return{box:!0,x:e.c[0],z:e.c[2],hx:e.h[n],hz:e.h[r],c:i/o,s:-a/o}},We=e=>{let t=t=>Math.abs(e.axes[t][1])*e.h[t],n=t(0)+t(1)+t(2);return[e.c[1]-n,e.c[1]+n]},Ge=e=>{let t=Math.hypot(e.hx,e.hz);q(t=>t.colliders.push(e),e.x-t,e.z-t,e.x+t,e.z+t)},Ke=new Set([`citywall`,`walltower`,`citygate`]);function qe(e,t){if(!t||!Ke.has(t.spec.type)){t&&Ae(e,t.spec);for(let t of e.boxes){let[e,n]=We(t);t.noAO!==!0&&q(e=>e.occluders.push(t),t.c[0]-6,t.c[2]-6,t.c[0]+6,t.c[2]+6),e>.8||n<1.6||Ge(Ue(t))}return}let n=t.spec;Ae(e,n);let r=n.y??0,i=n.x??0,a=n.z??0,o=Math.cos(n.rot??0),s=Math.sin(n.rot??0),c=(e,t)=>{let n=e-i,r=t-a;return[o*n-s*r,s*n+o*r]},l=(e,t)=>[i+o*e+s*t,a-s*e+o*t],u=e.info??{},d=(u.stairs??[]).filter(e=>e.o),f=(e,t,n)=>{if(e.noAO||t-r>.05)return!1;let[i,a]=c(e.c[0],e.c[2]);return d.some(e=>{let[t,o]=ze(e,i,a),s=(t-e.xBot)*e.dir;return s>-.01&&s<e.run+.01&&o>e.z0-.01&&o<e.z1+.01&&n-r<e.walkY+.01})},p=new Set,m=new Set;for(let t of e.boxes){let[e,n]=We(t);if(t.noAO!==!0&&q(e=>e.occluders.push(t),t.c[0]-6,t.c[2]-6,t.c[0]+6,t.c[2]+6),t.round){let r=`${t.c[0].toFixed(2)},${t.c[2].toFixed(2)},${e.toFixed(2)},${n.toFixed(2)}`;if(!m.has(r)){m.add(r);let i={c:[t.c[0],(e+n)/2,t.c[2]],axes:[[1,0,0],[0,1,0],[0,0,1]],h:[t.round,(n-e)/2,t.round],round:t.round,cyl:!0};q(e=>e.camOcc.push(i),t.c[0]-t.round,t.c[2]-t.round,t.c[0]+t.round,t.c[2]+t.round)}}if(n-r<.1||e-r>12.5)continue;if(t.round){let i=`${t.c[0].toFixed(2)},${t.c[2].toFixed(2)},${e.toFixed(2)},${n.toFixed(2)}`;if(p.has(i))continue;p.add(i);let a=t.round+.28,o={x:t.c[0],z:t.c[2],r:a,wall:t.round,y0:e-r<.3?-1e9:e,y1:n,h:n-e};q(e=>e.colliders.push(o),o.x-a,o.z-a,o.x+a,o.z+a);continue}let i=Ue(t);if(f(t,e,n)){if(n-1-r<.3)continue;Object.assign(i,{y0:-1e9,y1:n-1})}else Object.assign(i,{y0:e-r<.3?-1e9:e,y1:n,h:n-e});Ge(i)}let h=u.walkArc;if(h){let e={arc:!0,toL:c,r0sq:(h.r+h.rho0)**2,r1sq:(h.r+h.rho1)**2,az0:h.az0,span:h.az1-h.az0,y:r+h.y};n.type===`citygate`&&(e.deck=!0);let t=[],i=Math.max(2,Math.ceil((h.az1-h.az0)/1.5));for(let e=0;e<=i;e++){let n=(h.az0+(h.az1-h.az0)*e/i)*Zt;for(let e of[h.r+h.rho0,h.r+h.rho1])t.push(l(e*Math.sin(n),-e*Math.cos(n)))}Re(e,t)}for(let e of d){let t={arc:!1,toL:c,st:e,oy:r},n=[];for(let t of[0,e.run])for(let r of[e.z0,e.z1]){let i=e.xBot+e.dir*t;n.push(l(e.o[0]+e.c*i+e.s*r,e.o[1]-e.s*i+e.c*r))}Re(t,n)}}let Je=(e,t,n)=>{let r=Math.floor(e/$),i=Math.floor(t/$),a=new Set;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)for(let o of _e.get(ve(r+e,i+t))?.[n]??[])a.add(o);return[...a]},Xe=performance.now(),Ze=0;await Promise.all(B.map(async e=>{let t=await Promise.all(e.houses.map(e=>j.build(H(e,3),{aoRays:Yt[3]})));e.l3=K(p(t),`街廓${e.key}·L3`,!1),e.l3.visible=!0,Ze+=e.houses.length,te&&(te.textContent=`建城……L3 ${Ze} / ${L.length}`)}));let Qe=performance.now()-Xe;D(`L3`),C.setYards([]);let et=.45,tt={...A.net,streets:A.net.streets.map(e=>({...e,width:e.width+2*et}))},rt=w.get(`paving`)===`0`?null:be(tt);if(rt){e.add(Ce(rt));let t=xe(rt),n=F.heightAt.bind(F);F.heightAt=(e,r)=>{let i=Math.hypot(e,r);if(i<9.05){let e=0;for(let t=0;t<3;t++)for(let n=0;n<3;n++)i<=9-t*1.6-n*.34&&(e=(t*3+n+1)*.15);return e}if(i>59.7&&i<65){let t=(Math.atan2(e,-r)*180/Math.PI+360)%360;if(!b.some(e=>Math.abs((t-e.az+540)%360-180)*(Math.PI/180)*i<e.width/2+2.5))return .12}return t.heightAt(e,r)??n(e,r)}}for(let t of z){if(!t.S.net.streets.length)continue;let n=be({...t.S.net,streets:t.S.net.streets.map(e=>({...e,width:e.width+2*et}))}),r=Ce(n);r.position.y=t.site.y,r.updateMatrix(),r.updateMatrixWorld(!0),e.add(r);let i=xe(n),a=F.heightAt,o=t.site.y,s=t.site.x,c=t.site.z,l=(t.site.r+30)**2;F.heightAt=(e,t)=>{if((e-s)**2+(t-c)**2<l){let n=i.heightAt(e,t);if(n!=null)return n+o}return a(e,t)}}for(let e of z){if(!e.S.ground?.length)continue;let t=await j.build({type:`yardfloors`,x:e.site.x,y:e.site.y,z:e.site.z,rot:0,params:{cells:e.S.ground,y:.02}},{aoRays:0});K(t,`聚落地面·${e.S.kind}`,!1,null,{decal:!0}).visible=!0}D(`鋪面`);let it=[];for(let t of z)for(let r of t.S.mills){let i=await j.build({type:`windmill`,x:0,y:0,z:0,rot:0,params:{lod:2}},{aoRays:4}),a=await j.build({type:`windmillSails`,x:0,y:0,z:0,rot:0,params:{lod:1,radius:i.info.sailRadius}},{aoRays:4}),o=new R;o.position.set(r.x,t.site.y,r.z),o.rotation.y=r.rot;let s=new R;s.position.set(...i.info.hub),s.rotation.z=Math.random()*6.28,s.add(n(u(f(a,`風車帆翼`)))),o.add(s),e.add(o),it.push(s)}D(`風車`);let X=M&&w.get(`lake`)!==`0`?$e({scene:e,map:J}):null,Z=M&&w.get(`ruins`)!==`0`?Ee():[],at=await Promise.all(Z.map(e=>j.build({type:`ruins`,x:e.x,y:e.y,z:e.z,rot:e.rot,seed:e.seed,params:{kind:e.kind,seed:e.seed,lod:1,ground:e.ground}},{aoRays:12}))),ot=[];if(at.forEach((t,r)=>{let i=Z[r],a=n(u(f(t,`遺跡·`+i.name)));e.add(a),a.traverse(e=>e.isMesh&&s.addCaster(e));let o=Math.cos(i.rot),c=Math.sin(i.rot),l=(e,t)=>[i.x+o*e+c*t,i.z-c*e+o*t];for(let e of t.info.colliders||[]){let[t,n]=l(e.x,e.z),r={x:t,z:n,r:e.r,h:e.h};q(e=>e.colliders.push(r),t-e.r,n-e.r,t+e.r,n+e.r)}let d=[];for(let e of t.info.floors||[]){let[t,n]=l(e.x,e.z);d.push({x:t,z:n,r:e.r,y:i.y+e.y})}ot.push(...d);let p=(e,t)=>d.reduce((n,r)=>(e-r.x)**2+(t-r.z)**2<r.r*r.r?Math.max(n,r.y):n,-1e9);for(let e of t.boxes){if(e.noAO||e.c[1]+e.h[1]<=p(e.c[0],e.c[2])+.06||Math.abs(e.axes[1][1])<.95)continue;let t=e.c[1]+e.h[1],n=e.c[1]-e.h[1];if(t<i.y+.55||n>i.y+1.6||e.h[0]<.25&&e.h[2]<.25)continue;let r={box:!0,x:e.c[0],z:e.c[2],hx:e.h[0],hz:e.h[2],c:e.axes[0][0],s:-e.axes[0][2]},a=Math.hypot(r.hx,r.hz);q(e=>e.colliders.push(r),r.x-a,r.z-a,r.x+a,r.z+a)}}),ot.length){let e=F.heightAt;F.heightAt=(t,n)=>{let r=e(t,n);for(let e of ot)e.y>r&&(t-e.x)**2+(n-e.z)**2<e.r*e.r&&(r=e.y);return r}}if(P){let e=Oe(De.tower,w.get(`ceiling`)===`1`?{topY:De.ceiling.y+40}:{});for(let t of e.circles)q(e=>e.colliders.push(t),t.x-t.r,t.z-t.r,t.x+t.r,t.z+t.r);for(let t of e.boxes)q(e=>e.colliders.push(t),t.x-t.hx,t.z-t.hz,t.x+t.hx,t.z+t.hz);for(let t of e.walk)Y.push(i(t))}let st=X&&w.get(`reeds`)!==`0`?nt({scene:e,grid:X.grid,clear:Z.map(e=>({x:e.x,z:e.z,r:e.r+32}))}):null;D(`湖遺跡蘆葦`);{let e=F.heightAt;F.heightAt=(t,n,r)=>{let i=e(t,n),o=Be(t,n,r);return a(o>i?o:i,Y,t,n,r)}}let ct=Number(w.get(`propFar`)??260),lt=[];function ut(e){for(let t of lt){let n=t.userData.bs;if(!n){let e=[];if(t.traverse(t=>t.geometry?.boundingSphere&&e.push(t.geometry.boundingSphere)),!e.length)continue;let r=e[0].center;n=t.userData.bs={x:r.x,y:r.y,z:r.z,r:Math.max(...e.map(e=>e.radius+e.center.distanceTo(r)))}}t.visible=Math.hypot(n.x-e.x,n.y-e.y,n.z-e.z)<n.r+ct}}te&&(te.textContent=`放小物……`);let dt=w.get(`props`)===`0`?[]:g(A,{life:w.get(`life`)!==`0`}),ft=w.get(`flow`)!==`0`;if(ft)for(let e of dt)Ft.includes(e.type)&&(e.params={...e.params,jetTube:!1});let pt=await Promise.all(dt.map(e=>j.build(e,{aoRays:6}))),mt=ft?Ut({scene:e}):null;mt&&mt.setSources(dt.filter(e=>Ft.includes(e.type)));let ht=new Map,gt=new Set([`bench`,`planter`,`bollard`,`trough`,`cafeset`,`broom`,`barrel`,`crate`,`sack`,`wallfountain`,`wares`]),vt=[];dt.forEach((e,t)=>{let n=pt[t];ht.has(e.chunk)||ht.set(e.chunk,[]),ht.get(e.chunk).push(n);let r=Math.cos(e.rot),i=Math.sin(e.rot);for(let t of n.info.lights??[])vt.push([e.x+r*t.p[0]+i*t.p[2],(e.y??0)+t.p[1],e.z-i*t.p[0]+r*t.p[2],e.type===`walllamp`?ce(1.6,i,r):ce(3)]);let a=n.info.footprint;if(e.type===`fountain`){let t=(e.params?.radius??2)+.1,r={x:e.x,z:e.z,r:t,h:(n.info.water??.6)+.2};q(e=>e.colliders.push(r),e.x-t,e.z-t,e.x+t,e.z+t)}else if(a&&e.type!==`bunting`){let[t,o,s,c]=a,l=(t+s)/2,u=(o+c)/2,d={box:!0,x:e.x+r*l+i*u,z:e.z-i*l+r*u,hx:(s-t)/2,hz:(c-o)/2,c:r,s:i};gt.has(e.type)&&n.info.height&&(d.h=n.info.height),q(e=>e.colliders.push(d),d.x-3,d.z-3,d.x+3,d.z+3)}}),D(`小物產生`);for(let[e,t]of ht){let n=e===`yards`?K(p(t),`中庭地面`,!1,null,{decal:!0}):K(p(t),`小物·${e}`,!0);n.visible=!0,e!==`yards`&&lt.push(n)}let yt=w.get(`gardens`)===`0`?[]:v(A);if(yt.length){let e=await Promise.all(yt.map(e=>j.build(e,{aoRays:6}))),t=new Map;yt.forEach((n,r)=>{t.has(n.chunk)||t.set(n.chunk,[]),t.get(n.chunk).push(e[r]);let[i,a,o,s]=e[r].info.footprint,c=Math.cos(n.rot),l=Math.sin(n.rot),u=(i+o)/2,d=(a+s)/2,f={box:!0,x:n.x+c*u+l*d,z:n.z-l*u+c*d,hx:(o-i)/2,hz:(s-a)/2,c,s:l,h:1.1};q(e=>e.colliders.push(f),f.x-10,f.z-10,f.x+10,f.z+10)});for(let[e,n]of t){let t=K(p(n),`菜園·${e}`,!0);t.visible=!0,lt.push(t)}}let bt=w.get(`trees`)===`0`?null:ye({scene:e,shadow:s,quality:l,lodDist:[20,60],density:.6});if(bt){let e=He(A);bt.setInstances(e);for(let t of e){let e=bt.sizeOf(t.kind,t.seed,t.scale),n={x:t.x,z:t.z,r:e.trunkR+.3,h:e.height,wall:e.trunkR};q(e=>e.colliders.push(n),t.x-1,t.z-1,t.x+1,t.z+1)}}D(`小物網格與樹`);function xt(e){let t=[];for(let n of vt){let r=(n[0]-e.x)**2+(n[2]-e.z)**2;r<12100&&t.push([r,n])}t.sort((e,t)=>e[0]-t[0]);let n=Math.min(24,t.length);for(let e=0;e<n;e++)G.uTownLamps.value[e].set(t[e][1][0],t[e][1][1],t[e][1][2],t[e][1][3]??3);G.uTownLampCount.value=n,rt&&Se(t.slice(0,32).map(([,e])=>({x:e[0],y:e[1],z:e[2],w:e[3]??3})),e)}let St=-1,wt=new he(1e9,0,0);function Tt(e){xt(e),ut(e);let t=[];for(let n of B){n.dNear=Math.max(0,Math.hypot(n.cx-e.x,n.cz-e.z,e.y*.5)-n.R);let r=n.dNear;n.near=n.near?r<qt.nearOut:r<qt.nearIn;let i=n.near||(n.mode===`far`?r<qt.midIn:r<qt.midOut);if(n.mode=n.near?`near`:i?`mid`:`far`,n.mode!==`far`&&!n.l2&&!n.l2wait)for(let e of n.houses)e.l2out||e.l2pending||t.push({prio:r,spec:H(e,2),ao:Yt[2],stale:()=>!!n.l2,start:()=>e.l2pending=!0,done:t=>{if(e.l2pending=!1,Ve(e,t,2),Ie(e,t),!n.l2&&(e.l2out=t,n.houses.every(e=>e.l2out))){n.l2=K(p(n.houses.map(e=>e.l2out)),`街廓${n.key}·L2`,`far`);for(let e of n.houses)e.l2out=null}}});n.l2&&r>qt.l2Release&&(ge(n.l2),n.l2=null);for(let r of n.houses){if(r.dist=Math.hypot(r.lot.x-e.x,r.lot.z-e.z,e.y*.5),!n.near){for(let e=0;e<2;e++)ge(r.meshes[e]),r.meshes[e]=null;r.shown=-1;continue}r.want=r.dist<(r.shown===0?Jt.out:Jt.in)?0:1,r.want===1&&r.meshes[0]&&r.shown!==0&&(ge(r.meshes[0]),r.meshes[0]=null);let i=r.want;if(!r.meshes[i]&&!r.pending[i]){let e=pe(`h:${r.lot.id}:${i}`);if(e){r.meshes[i]=me(e,!0);continue}t.push({prio:r.dist-200,spec:H(r,i),ao:Yt[i],stale:()=>!n.near,start:()=>r.pending[i]=!0,done:e=>{r.pending[i]=!1,Ve(r,e,i),Ie(r,e),n.near&&(r.meshes[i]=K(e,`街屋${r.lot.id}·L${i}`,!0,`h:${r.lot.id}:${i}`))}})}}}t.sort((e,t)=>e.prio-t.prio),le=t,ue()}function Et(){for(let e of B)if(e.near&&e.houses.every(e=>e.meshes[0]||e.meshes[1])){e.l3&&(e.l3.visible=!1),e.l2&&(e.l2.visible=!1);for(let t of e.houses){let e=t.meshes[t.want]?t.want:+!t.meshes[0];t.shown!==e&&(t.shown>=0&&t.meshes[t.shown]&&(t.meshes[t.shown].visible=!1),t.meshes[e].visible=!0,t.shown=e)}}else{for(let t of e.houses)t.shown>=0&&t.meshes[t.shown]&&(t.meshes[t.shown].visible=!1),t.shown=-1;let t=e.mode!==`far`&&e.l2;e.l2&&(e.l2.visible=!!t),e.l3.visible=!t}}function Dt(e){let n=performance.now(),r=window.lab;if(N&&N.update(e),X){X.update(e);let t=r?.character;t&&X.setWader(t.root.position.x,t.root.position.y,t.root.position.z,t.speed||0)}st&&st.update(e),ne&&ne.update(e,r?.character?.root.position),re&&re.update(e,r?.camera),ie&&ie.update(e,r?.camera),ae&&ae.update(e),P&&P.update(e);let i=Math.min(.1,(n-(Dt.lastSail??n))/1e3);Dt.lastSail=n;let a=.36*Math.min(2.4,.15+1.7*G.uWind.value.z);for(let e of it)e.rotation.z-=a*i;for(Ne&&(Fe&&(Fe=!1,Ne.setSources([...Pe.values()].flat())),Ne.update(e,i||1/60)),mt&&mt.update(e),bt&&bt.update(e,r?.camera);V.length&&performance.now()-n<4;)V.shift()();return t(r?.renderer),(n-St>250||e.distanceToSquared(wt)>16)&&(St=n,wt.copy(e),Tt(e)),Et(),Ot()}function Ot(){let e=0;for(let t of B)if(t.mode===`mid`&&!t.l2&&e++,t.near)for(let n of t.houses)n.meshes[n.want]||e++;return ne&&(e+=ne.pending()),ie&&(e+=ie.pending()),ae&&(e+=ae.pending()),e}let Q=(e,t,n)=>{let i=r(e);return[i[0]*t,n,i[1]*t]},kt=(e,t,n=300)=>{let r=[t[0]-e[0],t[1]-e[1],t[2]-e[2]],i=Math.hypot(...r);return[e[0]+r[0]/i*n,e[1]+r[1]/i*n,e[2]+r[2]/i*n]};return{views:{spawn:{label:`出生點（廣場南側，眼高看北）`,pos:[0,1.6,26],target:[0,6,-40]},plazaRing:{label:`廣場邊看拱廊一圈`,pos:Q(200,50,1.7),target:Q(20,40,7)},avenueN:{label:`北大街（眼高，往城門）`,pos:Q(0,88,1.6),target:Q(0,200,6)},avenueIn:{label:`北大街（眼高，回望廣場）`,pos:Q(0,150,1.6),target:Q(0,60,7)},ring1:{label:`環街 1（眼高沿街）`,pos:Q(20,75,1.6),target:Q(40,75,5)},ring2:{label:`環街 2（眼高沿街）`,pos:Q(110,136,1.6),target:Q(128,136,5)},lane:(()=>{let e=A.bands[1]??A.bands[0],t=e.cuts.find(e=>e.kind===`lane`)?.az??22.5;return{label:`小巷（眼高）`,pos:Q(t,e.ra+2,1.6),target:Q(t,e.rb,4)}})(),roofs:{label:`屋頂高度（25 m）`,pos:Q(30,105,25),target:Q(60,150,8)},...(()=>{let e=A.reserved?.find(e=>e.kind===`market`);if(!e)return{};let t=r(e.azm);return{market:{label:`市集（眼高，從環街 2 看進去）`,pos:[t[0]*(e.ra-3)+6*Math.cos(e.azm*Zt),1.6,t[1]*(e.ra-3)+6*Math.sin(e.azm*Zt)],target:[e.x,2,e.z]}}})(),outer:{label:`外圈街（r 316，眼高）`,pos:Q(60,316,1.6),target:Q(75,316,5)},...(()=>{let e={};for(let t of A.reserved??[]){if(t.kind===`inn`&&ee.inn){let n=Math.cos(t.rot),r=Math.sin(t.rot),i=(e,i,a)=>[t.x+n*e+r*i,a,t.z-r*e+n*i];e.inn={label:`旅館（可以走進大廳）`,pos:i(3,15,1.7),target:i(0,0,3.5)}}if(t.kind!==`temple`&&t.kind!==`belltower`)continue;let n=r(t.azm),i=t.kind===`temple`,a=i?t.ra-22:t.ra-4;e[t.kind]={label:i?`圓頂神殿（從廣場拱廊上方看）`:`鐘樓（從環街 1 仰看）`,pos:[n[0]*a-n[1]*6,i?18:1.7,n[1]*a+n[0]*6],target:[t.x,i?20:24,t.z]}}return e})(),gateIn:{label:`北門（城內，沿大街看城門）`,pos:Q(0,385,1.6),target:Q(0,430,7)},gateOut:{label:`北門（城外 50 m 看城牆）`,pos:Q(-8,472,1.7),target:Q(0,415,9)},plains:{label:`北門外（平原、遠方的迷宮巨塔）`,pos:[6,1.7,-470],target:kt([6,1.7,-470],[-520,60,-8250])},wallTop:{label:`城牆上望北（12 m）`,pos:[30,12,-425],target:kt([30,12,-425],[-520,120,-8250])},...z.length?{smalltown:{label:`第二大鎮（北路上，南門外 80 m）`,pos:[z[0].site.x+10,z[0].site.y+1.7,z[0].site.z+z[0].site.r+80],target:[z[0].site.x,z[0].site.y+10,z[0].site.z]},village:{label:`林邊小村`,pos:[z[1].site.x+50,z[1].site.y+3,z[1].site.z+55],target:[z[1].site.x,z[1].site.y+3,z[1].site.z]},villageRoad:{label:`小村（村路上 185 m，前景菜田）`,pos:[-2549,Te(-2549,-522)+1.7,-522],target:[z[1].site.x,z[1].site.y+3,z[1].site.z]},smalltownN:{label:`第二大鎮（北門外 255 m，前景菜田）`,pos:[-432,Te(-432,-6655)+1.7,-6655],target:[z[0].site.x,z[0].site.y+10,z[0].site.z]}}:{},...Z.length?{ruin:{label:`遺跡：`+Z[0].name,pos:[Z[0].x+14,Z[0].y+1.7,Z[0].z+16],target:[Z[0].x,Z[0].y+4,Z[0].z]}}:{},...X?{lake:{label:`湖岸（湖心 (−1450, −2550)，隔湖望北方的迷宮巨塔）`,pos:[-1180,6,-2140],target:kt([-1180,6,-2140],[-520,120,-8250])}}:{},forestEdge:{label:`林緣（北門外約 700 m，往北）`,pos:[470,(M?Te(470,-1045):0)+1.7,-1045],target:[505,(M?Te(505,-1160):0)+7,-1160]},aerial:{label:`空拍 180 m`,pos:[210,180,260],target:[0,0,0]},high:{label:`高空 600 m 全城`,pos:[0,600,560],target:[0,0,-40]}},defaultView:`spawn`,ground:N??void 0,walkable:X?(e,t)=>X.depthAt(e,t)<.85:null,waterAt:X?(e,t)=>X.depthAt(e,t):null,character:{x:0,z:22,yaw:Math.PI},layout:A,houses:L,trees:bt,meadow:ne,scatter:ie,fieldCrops:ae,chimneySmoke:Ne,fountainFlow:mt,chunks:B,update:Dt,pending:Ot,debug:()=>({load:E,inflight:se,queue:le.length,busy:j.busy.size,cacheN:U.size,cacheMB:Math.round(W/1048576)}),stats:()=>{let e={far:0,mid:0,near:0},t=0,n=0;for(let t of B)e[t.mode]++;for(let e of L)e.shown===0&&t++,e.shown===1&&n++;return`${L.length} 棟、${B.length} 街廓（遠 ${e.far}／中 ${e.mid}／近 ${e.near}）、逐棟 L0 ${t}／L1 ${n}；L3 全城 ${(Qe/1e3).toFixed(1)} s`},collidersAt:(e,t)=>{let n=Je(e,t,`colliders`);return re&&(n=n.concat(re.collidersNear(e,t,6))),ie&&(n=n.concat(ie.collidersNear(e,t,6))),n},occludersAt:(e,t)=>Je(e,t,`occluders`),camOccludersAt:(e,t)=>{let n=Je(e,t,`occluders`);return(we.size?n.filter(e=>!we.has(e)):n).concat(Je(e,t,`camOcc`))},ceilingAt:(e,t,n)=>c(Y,e,t,n),gui(e,t){e.add({bands:k},`bands`,{"1 帶（約 170 棟）":1,"2 帶（約 440 棟）":2,"3 帶（約 800 棟）":3,"4 帶（約 1300 棟）":4,"5 帶到城牆（約 1900 棟）":5}).name(`街廓帶`).onChange(e=>t({bands:e})),e.add({s:`WASD 走、Shift 跑`},`s`).name(`操作`).disable()}}}export{$t as create,Kt as title};