import{$n as e,Dt as t,Ht as n,K as r,Qt as i,_o as a,bn as o,br as s,c,ea as l,ga as u,kt as d,no as f,nt as p,o as m,r as h,ro as g,s as _,u as v,un as y,yn as b,yo as x}from"./terrain-B-B8cFWt.js";import{r as S}from"./weather-BD-okAN1.js";import{n as C,p as w}from"./floor1-BZY-nQff.js";var{FLOOR1:T,sample:E}=C,D=T.lake,O={};function k(e,t){return E(e,t,O).raw}function A(e,t,n={}){E(e,t,n);let r=n.water;if(n.depth=r,r>0){n.h=n.raw;let e=Math.min(1,Math.max(0,(r-.3)/1.7));n.water=-(.075+-.06*e*e*(3-2*e))}return n}var j={...C,sample:A,heightAt:k},M=[-1960,-2980,-790,-1935];function N({bounds:e=M,cell:t=2,lo:n=-4,hi:r=12}={}){let i=typeof performance<`u`?performance.now():0,[a,o,s,c]=e,l=Math.floor((s-a)/t)+1,u=Math.floor((c-o)/t)+1,d=new Float32Array(l*u),f={};for(let e=0;e<u;e+=8)for(let i=0;i<l;i+=8){let s=Math.min(l-1,i+8),c=Math.min(u-1,e+8),p=!0;for(let[n,r]of[[i,e],[s,e],[i,c],[s,c],[i+s>>1,e+c>>1]])E(a+n*t,o+r*t,f).water>-6&&(p=!1);for(let s=e;s<Math.min(u,e+8);s++)for(let e=i;e<Math.min(l,i+8);e++){let i=n;p||(i=E(a+e*t,o+s*t,f).water),d[s*l+e]=Math.max(n,Math.min(r,i))}}return{data:d,nx:l,nz:u,x0:a,z0:o,cell:t,ms:typeof performance<`u`?performance.now()-i:0}}D.level;function P(e,{cell:t=1.7,max:n=4e4,seed:r=5,clear:i=[]}={}){let{data:a,nx:o,nz:s,x0:c,z0:l,cell:u}=e,d=T.wetland,f=(e,t)=>{let n=Math.min(o-1.001,Math.max(0,(e-c)/u)),r=Math.min(s-1.001,Math.max(0,(t-l)/u)),i=Math.floor(n),d=Math.floor(r),f=n-i,p=r-d,m=a[d*o+i],h=a[d*o+i+1],g=a[(d+1)*o+i],_=a[(d+1)*o+i+1];return(m+(h-m)*f)*(1-p)+(g+(_-g)*f)*p},p=[],m=c+(o-1)*u,h=l+(s-1)*u;for(let e=0;e*t<h-l;e++)for(let a=0;a*t<m-c;a++){let o=w(a*7.31+r,e*3.17,191),s=w(a*2.13,e*5.71+r,193),u=c+(a+.1+.8*o)*t,m=l+(e+.1+.8*s)*t,h=f(u,m);if(h<-.4||h>.6)continue;let g=Math.hypot(u-d.x,m-d.z)<d.r+60,_=w(u*.045,m*.045,197)*.7+w(u*.17,m*.17,199)*.3;if(!(g?h>-.35&&h<.45&&_>.6:h>-.2&&h<.55&&_>.53)||i.some(e=>(u-e.x)**2+(m-e.z)**2<e.r*e.r))continue;let v=.7+.6*w(u*.9,m*.9,201);if(p.push(u,D.level-h,m,v),p.length/4>=n)return new Float32Array(p)}return new Float32Array(p)}function F({scene:n=null,map:o=C,cell:c=2,meshCell:m=8,bounds:h=M}={}){let _=performance.now(),b=o.FLOOR1,S=b.lake.level,w=N({bounds:h,cell:c}),{nx:T,nz:E,x0:D,z0:O,data:k}=w,A=new Uint16Array(T*E);for(let e=0;e<A.length;e++)A[e]=d.toHalfFloat(k[e]);let j=new t(A,T,E,l,y);j.magFilter=e,j.minFilter=e,j.wrapS=p,j.wrapT=p,j.generateMipmaps=!1,j.needsUpdate=!0;let P=Math.max(1,Math.round(m/c)),F=Math.ceil((T-1)/P),R=Math.ceil((E-1)/P),z=new Uint8Array(F*R);for(let e=0;e<R;e++)for(let t=0;t<F;t++){let n=-1e9;for(let r=e*P;r<=Math.min(E-1,(e+1)*P);r++)for(let e=t*P;e<=Math.min(T-1,(t+1)*P);e++)n=Math.max(n,k[r*T+e]);n>-.6&&(z[e*F+t]=1)}let B=new Int32Array((F+1)*(R+1)).fill(-1),V=[],H=[],U=(e,t)=>{let n=t*(F+1)+e;return B[n]<0&&(B[n]=V.length/3,V.push(D+Math.min(e*P,T-1)*c,S,O+Math.min(t*P,E-1)*c)),B[n]},W=0;for(let e=0;e<R;e++)for(let t=0;t<F;t++){if(!z[e*F+t])continue;let n=U(t,e),r=U(t+1,e),i=U(t,e+1),a=U(t+1,e+1);H.push(n,i,r,r,i,a),W++}let G=new r;G.setAttribute(`position`,new i(V,3)),G.setIndex(V.length/3<65536?new f(H,1):new g(H,1)),G.computeBoundingSphere();let K=b.tower,q=new u({uniforms:{...v,uLakeDepth:{value:j},uLakeDepthRect:{value:new x(D,O,(T-1)*c,(E-1)*c)},uLakeTexel:{value:new a(1/T,1/E)},uLakeTower:{value:new x(K.x,K.z,K.r,K?520:0)},uLakeTowerBase:{value:K.baseY},uLakeParams:{value:new x(1,1,1,1)},uLakeWader:{value:new x(0,-1e4,0,0)}},vertexShader:I,fragmentShader:L,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4,blending:5,blendEquation:100,blendSrc:201,blendDst:205,blendSrcAlpha:201,blendDstAlpha:205}),J=new s(G,q);J.name=`湖面`,J.matrixAutoUpdate=!1,J.frustumCulled=!1,J.renderOrder=20,n&&n.add(J);let Y=performance.now()-_,X={};return{mesh:J,material:q,grid:w,params:q.uniforms.uLakeParams.value,level:S,depthAt(e,t){return o.sample(e,t,X).water},update(){return!1},setWader(e,t,n,r=0){q.uniforms.uLakeWader.value.set(e,t??-1e4,n,r)},stats(){return{vertices:V.length/3,triangles:H.length/3,cells:W,texture:`${T}×${E}`,gridMs:w.ms,ms:Y}},dispose(){J.parent&&J.parent.remove(J),G.dispose(),q.dispose(),j.dispose()}}}var I=`
${h}
${S}
varying vec3 vWorldPos;
varying float vLakeCs;
void main() {
    vWorldPos = position;
    vLakeCs = wthCsDark(position);
    gl_Position = farProject(position);
}
`,L=`
${_}
${m}
${c}
uniform float uTime;
uniform vec4 uWind;
uniform vec4 uWthDrift;
uniform sampler2D uLakeDepth;
uniform vec4 uLakeDepthRect;
uniform vec2 uLakeTexel;
uniform vec4 uLakeTower;
uniform float uLakeTowerBase;
uniform vec4 uLakeParams;
uniform vec4 uLakeWader;
uniform vec4 uWthCsB;
varying float vLakeCs;
varying vec3 vWorldPos;

const vec3 LAKE_ABSORB = vec3(1.05, 0.42, 0.85);
const float LAKE_TURBID = 0.35;
const vec3 LAKE_SCATTER = vec3(0.0065, 0.019, 0.014);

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

vec3 lakeWader(vec2 p, float level) {
    float sub = level - uLakeWader.y;
    if (sub <= 0.02) return vec3(0.0);
    vec2 d = p - uLakeWader.xz;
    float r = length(d);
    if (r > 6.0) return vec3(0.0);
    vec2 dir = d / max(r, 1e-3);
    float spd = uLakeWader.w;
    float amp = (0.04 + 0.1 * clamp(spd, 0.0, 2.0)) * smoothstep(0.02, 0.25, sub);
    float ph = r * 9.0 - uTime * 7.0;
    float env = exp(-r * 0.9) * smoothstep(0.15, 0.35, r);
    vec2 slope = dir * cos(ph) * 9.0 * amp * env * 0.12;
    float n = lakeVN(p * 14.0 + uTime * 1.5) * 0.6 + lakeVN(p * 31.0 - uTime * 2.0) * 0.4;
    float collar = (1.0 - smoothstep(0.16, 0.32 + 0.15 * clamp(spd, 0.0, 2.0), r)) * smoothstep(0.35, 0.6, n + 0.15 * clamp(spd, 0.0, 2.0));
    return vec3(slope, collar * smoothstep(0.02, 0.15, sub));
}

float lakeDepth(vec2 p) {
    vec2 uv = (p - uLakeDepthRect.xy) / uLakeDepthRect.zw;
    uv = uv * (1.0 - uLakeTexel) + 0.5 * uLakeTexel;
    return texture2D(uLakeDepth, uv).r;
}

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
        float ph = mod(dot(p, dir) * freq - uTime * sqrt(9.8 * freq) * 0.55, 6.2831853) + lakeVN(p * 0.03 + fi * 3.1) * 5.0;
        g += dir * cos(ph) * freq * amp * (i < 3 ? 1.0 : near);
    }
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

vec3 lakeSky(vec3 R, float soft) {
    float up = clamp(R.y, 0.0, 1.0);
    vec3 col = mix(uHorizonColor, uZenithColor, pow(up, 0.42));
    float day = 1.0 - uNight;
    vec3 glow = sunGlow(dot(R, uSunDir)) * day;
    if (uWthCsB.y != 1.0) glow *= uWthCsB.y;
    col += glow;
    vec2 drift = uWthDrift.zw * 0.004;
    vec2 p = R.xz / (R.y + 0.12) * 0.55 + drift;
    float n = fbm(p * 1.3, 3);
    float dens = smoothstep(0.55 - 0.06 * soft, 0.64 + 0.08 * soft, n) * smoothstep(0.0, 0.18, R.y);
    vec3 bright = uSunColor * 0.62 + uSkyAmbient;
    if (uWthCsB.y != 1.0) bright = uSunColor * (0.62 * uWthCsB.y) + uSkyAmbient;
    vec3 dark = uSkyAmbient * 0.95 + uHorizonColor * 0.15;
    vec3 cloud = mix(dark, bright, 0.55 * day + 0.15 * uNight) + uNight * uZenithColor * 1.6;
    return mix(col, cloud, dens * 0.92);
}

vec3 lakeReflection(vec3 R, vec3 wp, float sunVis, float soft) {
    vec3 col = lakeSky(R, soft);
    float hl = max(length(R.xz), 1e-3);
    vec2 Rh = R.xz / hl;
    float tanR = R.y / hl;
    float az = atan(Rh.y, Rh.x + 1e-5);
    float ridge = vnoise(vec2(az * 9.0, 1.3)) * 0.6 + vnoise(vec2(az * 31.0, 7.1)) * 0.4;
    float tanHor = 0.006 + 0.03 * ridge * ridge;
    vec3 shoreSun = uSunColor * 0.35 * max(uSunDir.y, 0.0);
    if (vLakeCs != 0.0) shoreSun *= 1.0 - vLakeCs;
    vec3 shore = mix(vec3(0.025, 0.045, 0.016), vec3(0.06, 0.085, 0.03), ridge) * (shoreSun + uSkyAmbient * 1.15);
    shore = mix(shore, hazeColor(vec3(Rh.x, 0.0, Rh.y)), 0.35);
    float occ = 1.0 - smoothstep(tanHor * 0.8, tanHor * 1.1, tanR);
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
            float fade = (1.0 - smoothstep(tanTop * 0.6, tanTop, tanR)) * (1.0 - smoothstep(halfW, halfW * 1.3, abs(side)));
            col = mix(col, lit, fade);
        }
    }
    return mix(col, shore, occ * 0.9);
}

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
    float lakeCs = 1.0 - vLakeCs;
    float sunVisC = sunVis;
    if (vLakeCs != 0.0) sunVisC = sunVis * lakeCs;
    vec3 refl = lakeReflection(R, wp, sunVis, 1.0 - smoothstep(15.0, 80.0, dist));
    refl += uNight * (uZenithColor * 0.6 + uSkyAmbient * 0.3);

    float mu = max(dot(R, uSunDir), 0.0);
    float rough = smoothstep(40.0, 1500.0, dist);
    float e1 = mix(2400.0, 260.0, rough);
    float e2 = mix(240.0, 40.0, rough);
    vec3 glint = uSunColor * (pow(mu, e1) * mix(55.0, 8.0, rough) + pow(mu, e2) * mix(1.6, 0.5, rough) + pow(mu, 24.0) * 0.06) * sunVisC * uLakeParams.z;
    if (fine > 0.0) {
        vec2 sg = wp.xz * 11.0 + uWthDrift.xy * 2.0;
        vec2 sc = floor(sg);
        float tw = hash12(sc + floor(uTime * 5.0 + hash12(sc) * 5.0) * 17.3);
        float dot1 = 1.0 - smoothstep(0.05, 0.18, length(fract(sg) - 0.5));
        glint += uSunColor * step(0.975, tw) * dot1 * pow(mu, 20.0) * 10.0 * fine * sunVisC * uLakeParams.z;
    }

    float cosI = clamp(NV, 0.03, 1.0);
    float path = dpos / sqrt(1.0 - (1.0 - cosI * cosI) / 1.77);
    float cosS = sqrt(1.0 - (1.0 - clamp(uSunDir.y, 0.03, 1.0) * clamp(uSunDir.y, 0.03, 1.0)) / 1.77);
    vec3 Tv = exp(-(LAKE_ABSORB + LAKE_TURBID) * path);
    vec3 Ts = exp(-LAKE_ABSORB * dpos / cosS);
    float tGray = dot(Tv * mix(vec3(1.0), Ts, 0.6), vec3(0.3, 0.5, 0.2));
    vec3 inscatter = LAKE_SCATTER * (uSunColor * (0.3 + 0.7 * sunVis) * max(uSunDir.y, 0.0) + uSkyAmbient * 1.3);
    if (vLakeCs != 0.0) inscatter = LAKE_SCATTER * (uSunColor * (0.3 * lakeCs + 0.7 * sunVisC) * max(uSunDir.y, 0.0) + uSkyAmbient * 1.3);
    vec3 body = inscatter * (1.0 - Tv) * 2.2;
    float cz = (1.0 - smoothstep(0.2, 2.5, dpos)) * (1.0 - smoothstep(25.0, 70.0, dist)) * (1.0 - uNight) * uLakeParams.w;
    if (cz > 0.0) {
        float cs = lakeCaustics(wp.xz - uLakeDepthRect.xy + g * 2.0, uTime);
        body += vec3(0.13, 0.12, 0.09) * uSunColor * max(uSunDir.y, 0.0) * sunVisC * Tv * Ts * cs * 0.55 * cz;
    }

    float a = 1.0 - (1.0 - Fr) * tGray;
    vec3 c = refl * Fr + body * (1.0 - Fr);

    float lap = 0.5 + 0.5 * sin(uTime * 0.9 + lakeVN(wp.xz * 0.05) * 12.0);
    float foamBand = 1.0 - smoothstep(0.04 + 0.1 * lap, 0.12 + 0.2 * lap, dpos);
    float fn = lakeVN(wp.xz * vec2(3.0, 3.0) + uTime * 0.2) * 0.6 + lakeVN(wp.xz * 11.0 - uTime * 0.3) * 0.4;
    float foam = foamBand * smoothstep(0.5, 0.75, fn) * 0.7 * uLakeParams.y * (1.0 - smoothstep(80.0, 300.0, dist));
    foam = max(foam, wade.z * 0.85 * uLakeParams.y);
    vec3 foamCol = vec3(0.7, 0.72, 0.7) * (uSunColor * (0.25 + 0.6 * max(uSunDir.y, 0.0)) * sunVisC + uSkyAmbient * mix(1.4, 0.6, uNight));
    c = mix(c, foamCol, foam);
    a = mix(a, 1.0, foam);

    float edge = smoothstep(-0.02, 0.05, depth);
    a *= edge;
    c *= edge;

    float fog = fogAmount(cameraPosition, wp);
    vec3 cu = applyFog(c / max(a, 1e-4), cameraPosition, wp);
    vec3 outC = finalColor(cu) * a;
    outC += finalColor(glint * Fr * (1.0 - foam) * edge * (1.0 - fog));
    gl_FragColor = vec4(outC, a);
}
`;function R({scene:e=null,grid:t,spots:r=null,clear:a=[],maxDist:c=190}={}){let l=r||P(t,{clear:a}),d=l.length/4,f=12345,p=()=>(f=f*1103515245+12345&2147483647)/2147483647,m=[],h=[],g=[],_=[];for(let e=0;e<12;e++){let t=e/12*Math.PI*2+p()*.8,n=[Math.cos(t),Math.sin(t)],r=.03+p()*.22,i=n[0]*r,a=n[1]*r,o=.95+p()*.85,s=.12+p()*.3,c=.014+p()*.012,l=t+Math.PI/2+(p()-.5)*.8,u=[Math.cos(l),0,Math.sin(l)],d=p(),f=p(),v=m.length/3;for(let e=0;e<=3;e++){let t=e/3,r=i+n[0]*s*t*t*o,l=a+n[1]*s*t*t*o,p=t*o*(1-.08*t*s),_=[n[0]*s*2*t*o,o,n[1]*s*2*t*o],v=Math.hypot(_[0],_[1],_[2]),y=[_[0]/v,_[1]/v,_[2]/v],b=[u[1]*y[2]-u[2]*y[1],u[2]*y[0]-u[0]*y[2],u[0]*y[1]-u[1]*y[0]],x=Math.hypot(b[0],b[1],b[2])||1,S=c*(1-.88*t);for(let e of[-1,1])m.push(r+u[0]*S*e,p,l+u[2]*S*e),h.push(b[0]/x,b[1]/x,b[2]/x),g.push(t,e,d,f)}for(let e=0;e<3;e++){let t=v+e*2;_.push(t,t+1,t+2,t+1,t+3,t+2)}}let y=new o;y.setAttribute(`position`,new i(m,3)),y.setAttribute(`normal`,new i(h,3)),y.setAttribute(`aBlade`,new i(g,4)),y.setIndex(_);let x=new Float32Array(Math.max(1,d)*4),S=new b(x,4);S.setUsage(n),y.setAttribute(`aInst`,S),y.instanceCount=0;let C=new u({uniforms:{...v,uReedMaxDist:{value:c}},vertexShader:z,fragmentShader:B,side:2}),w=new s(y,C);w.name=`蘆葦`,w.frustumCulled=!1,w.matrixAutoUpdate=!1,e&&e.add(w);let T={x:1e9,z:1e9},E=_.length/3;return{mesh:w,total:d,update(e){if(Math.hypot(e.x-T.x,e.z-T.z)<8)return!1;T.x=e.x,T.z=e.z;let t=0,n=(c+10)**2;for(let r=0;r<d;r++){let i=l[r*4]-e.x,a=l[r*4+2]-e.z;i*i+a*a>n||(x[t*4]=l[r*4],x[t*4+1]=l[r*4+1],x[t*4+2]=l[r*4+2],x[t*4+3]=l[r*4+3],t++)}return y.instanceCount=t,S.clearUpdateRanges(),S.addUpdateRange(0,Math.max(4,t*4)),S.needsUpdate=!0,!0},stats(){return{total:d,drawn:y.instanceCount,triangles:y.instanceCount*E}},dispose(){w.parent&&w.parent.remove(w),y.dispose(),C.dispose()}}}var z=`
${h}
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
`,B=`
${_}
${m}
${c}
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
    alb *= 0.45 + 0.55 * smoothstep(0.0, 0.6, t);
    alb *= 1.0 - 0.15 * (1.0 - abs(vBlade.y));
    float nl = dot(N, uSunDir);
    float sunVis = sunShadow(wp, N, 1.0);
    float diff = mix(max(nl, 0.0), abs(nl), 0.35);
    vec3 col = alb * (uSunColor * diff * sunVis + ambientLight(N));
    float back = pow(max(dot(-V, uSunDir), 0.0), 3.0);
    col += alb * uSunColor * back * 0.6 * sunVis * (1.0 - uNight);
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(col), 1.0);
}
`;export{R as n,j as r,F as t};