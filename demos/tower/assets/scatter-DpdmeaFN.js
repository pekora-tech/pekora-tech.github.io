import{c as e,l as t}from"./floor1-BZY-nQff.js";import{t as n}from"./trees-DYI8jy88.js";import{$n as r,G as i,Ht as a,K as o,Kt as s,Qt as c,Sn as l,Tt as u,aa as d,ai as f,bn as p,br as m,c as h,cn as g,ea as _,ga as v,lo as y,n as b,no as x,o as S,pn as C,r as w,ro as T,s as E,t as D,u as O,vo as k,yn as A,yr as ee}from"./terrain-B-B8cFWt.js";import{f as j,t as te}from"./index-Df4OQQOw.js";import{n as M}from"./weather-BD-okAN1.js";function ne(e,t,n,r){let i=Math.imul(e|0,668265261)^Math.imul(t|0,374761393)^Math.imul(n|0,461845907)^Math.imul(r+1013904242,2654435761);return i=Math.imul(i^i>>>15,2246822507),i=Math.imul(i^i>>>13,3266489909),i^=i>>>16,(i>>>0)/4294967296}function N(e,t,n,r){let i=Math.floor(e),a=Math.floor(t),o=Math.floor(n),s=e-i,c=t-a,l=n-o,u=s*s*(3-2*s),d=c*c*(3-2*c),f=l*l*(3-2*l),p=(e,t,n)=>e+(t-e)*n,m=(e,t,n)=>ne(i+e,a+t,o+n,r);return p(p(p(m(0,0,0),m(1,0,0),u),p(m(0,1,0),m(1,1,0),u),d),p(p(m(0,0,1),m(1,0,1),u),p(m(0,1,1),m(1,1,1),u),d),f)}function P(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var F=e=>{let t=Math.hypot(e[0],e[1],e[2]);return[e[0]/t,e[1]/t,e[2]/t]};function I(e){let t=P(1013+e*7919),n=[],r=(e=0)=>F([t()*2-1,t()*2-1+e,t()*2-1]),i=.12,a=1.4;if(e===0){for(let e=0;e<7;e++)n.push([...r(),.58+.22*t(),.05]);i=.08}else if(e===1){for(let e=0;e<4;e++)n.push([...r(),.72+.12*t(),.1]);i=.17,a=1.3}else if(e===2){n.push([0,1,0,.5,.06],[0,-1,0,.55,.06]);for(let e=0;e<4;e++){let r=e/4*Math.PI*2+t()*.8;n.push([Math.cos(r),(t()-.5)*.4,Math.sin(r),.72+.15*t(),.06])}i=.07}else if(e===3){for(let e=0;e<6;e++)n.push([...r(-.2),.62+.2*t(),.07]);n.push([...F([.5,1,.2]),.62,.05]),i=.1}else{for(let e=0;e<5;e++)n.push([...r(),.62+.2*t(),.06]);n.push([...F([1,.25,.35]),.12,.03]),i=.09}return{cuts:n,amp:i,freq:a,seed:31+e*13}}var L=(e,t)=>e>t?e:e<-t?0:(e+t)*(e+t)/(4*t);function R(e,t){let{cuts:n,amp:r,freq:i,seed:a}=t,o=1+r*(N(e[0]*i+5,e[1]*i,e[2]*i,a)*2-1)+r*.35*(N(e[0]*4*i,e[1]*4*i,e[2]*4*i,a+1)*2-1),s=[e[0]*o,e[1]*o,e[2]*o];for(let[e,t,r,i,a]of n){let n=L(s[0]*e+s[1]*t+s[2]*r-i,a);s[0]-=e*n,s[1]-=t*n,s[2]-=r*n}return s}function re(e=5){let t=[];for(let n=0;n<e;n++){let e=I(n),r=[3,2,1].map(t=>{let n=new C(1,t);n.deleteAttribute(`normal`),n.deleteAttribute(`uv`);let r=j(n);n.dispose();let i=r.attributes.position;for(let t=0;t<i.count;t++){let n=R(F([i.getX(t),i.getY(t),i.getZ(t)]),e);i.setXYZ(t,n[0],n[1],n[2])}return r});r[0].computeBoundingBox();let i=r[0].boundingBox,a=i.getCenter(new k),o=i.getSize(new k).multiplyScalar(.5);for(let e of r){let t=e.attributes.position;for(let e=0;e<t.count;e++)t.setXYZ(e,(t.getX(e)-a.x)/o.x,(t.getY(e)-a.y)/o.y,(t.getZ(e)-a.z)/o.z);e.computeVertexNormals(),e.computeBoundingSphere()}t.push(r)}return t}var z=null;function B(){if(z)return z;let e=new Uint8Array(32768),t=625341585;for(let n=0;n<e.length;n++)t^=t<<13,t^=t>>>17,t^=t<<5,e[n]=t>>>0&255;return z=new u(e,32,32,32),z.format=_,z.type=y,z.minFilter=r,z.magFilter=r,z.wrapS=z.wrapT=z.wrapR=d,z.unpackAlignment=1,z.generateMipmaps=!1,z.needsUpdate=!0,z}var V=`
uniform highp sampler3D uScatNoise;
float scatNoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return texture(uScatNoise, (i + u + 0.5) / 32.0).r;
}
`,H=`
vec3 scatLimestone(vec3 o, vec3 N, float hAbove, float tone, float lichenAmt, float detail, float mid) {
    float n1 = scatNoise3(o * 0.9 + tone * 17.0);
    vec3 col = mix(vec3(0.15, 0.143, 0.128), vec3(0.265, 0.252, 0.222), clamp(tone * 0.55 + n1 * 0.6, 0.0, 1.0));
    col *= mix(vec3(1.0), vec3(1.08, 1.0, 0.88), smoothstep(0.65, 0.95, fract(tone * 7.13)));
    float up = N.y;
    float side = 1.0 - smoothstep(0.35, 0.8, abs(up));
    if (mid > 0.0) {
        float n2 = scatNoise3(o * 2.6 + 3.1);
        col *= mix(1.0, 0.8 + 0.34 * n2, mid);
        float st = scatNoise3(vec3(o.x * 5.0, o.y * 0.55, o.z * 5.0) + 9.0);
        col *= mix(1.0, 0.72 + 0.32 * smoothstep(0.25, 0.75, st), side * mid);
        float cr = abs(scatNoise3(o * 1.7 + 21.0) * 2.0 - 1.0);
        col *= 1.0 - 0.55 * (1.0 - smoothstep(0.02, 0.07, cr)) * mid;
    }
    float lc = scatNoise3(o * 2.3 + 5.0) * 0.7 + scatNoise3(o * 7.0 + 2.0) * 0.3 * detail;
    float pale = smoothstep(0.56, 0.64, lc) * (0.35 + 0.65 * lichenAmt);
    col = mix(col, vec3(0.36, 0.355, 0.33), pale * 0.8);
    float crust = smoothstep(0.58, 0.7, scatNoise3(o * 0.8 + 41.0)) * (0.4 + 0.6 * (1.0 - lichenAmt));
    col = mix(col, vec3(0.075, 0.075, 0.068), crust * 0.55);
    float pit = smoothstep(0.78, 0.86, scatNoise3(o * 11.0 + 3.0)) * detail;
    col *= 1.0 - 0.6 * pit;
    float orng = smoothstep(0.79, 0.85, scatNoise3(o * 3.7 + 11.0)) * smoothstep(-0.2, 0.6, up) * lichenAmt;
    col = mix(col, vec3(0.3, 0.19, 0.05), orng * 0.6);
    float dk = smoothstep(0.76, 0.82, scatNoise3(o * 5.5 + 31.0)) * mid;
    col = mix(col, vec3(0.045, 0.045, 0.04), dk * 0.7);
    float mossN = scatNoise3(o * 1.6 + 7.0);
    float mossW = clamp(0.4 * max(up, 0.0) + 0.55 * max(-N.z, 0.0) + 0.35 * (1.0 - smoothstep(0.03, 0.3, hAbove)), 0.0, 1.0);
    float moss = smoothstep(0.5, 0.72, mossN * 0.6 + mossW * 0.55);
    col = mix(col, vec3(0.045, 0.07, 0.022), moss * 0.85);
    float damp = 1.0 - smoothstep(0.0, 0.35, hAbove);
    col *= 1.0 - 0.3 * damp;
    col = mix(col, vec3(0.06, 0.05, 0.035), (1.0 - smoothstep(-0.02, 0.1, hAbove)) * 0.8);
    if (detail > 0.0) col *= mix(1.0, 0.88 + 0.24 * scatNoise3(o * 14.0), detail);
    return col;
}
`,U=`
float scatShadowTap(highp sampler2D map, mat4 M, vec4 P, vec3 wp, vec3 n, out float inside) {
    vec4 sc = M * vec4(wp + n * P.z, 1.0);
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
float scatShadow(vec3 wp, vec3 n) {
    if (uShadowParams.x < 0.5) return 1.0;
    float in1;
    float s1 = scatShadowTap(uShadowMap, uShadowMatrix, uShadowParams, wp, n, in1);
    if (in1 >= 1.0) return s1;
    float res = 1.0;
    if (uShadowParams2.x > 0.5) {
        float in2;
        float s2 = scatShadowTap(uShadowMap2, uShadowMatrix2, uShadowParams2, wp, n, in2);
        res = mix(1.0, s2, in2);
    }
    return mix(res, s1, in1);
}
vec3 scatLight(vec3 alb, vec3 wp, vec3 N, float ao) {
    float sunVis = scatShadow(wp, N) * cloudShadow(wp);
    float diff = max(dot(N, uSunDir), 0.0);
    return alb * (uSunColor * diff * sunVis + ambientLight(N) * ao);
}
`,ie=`
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vObj;
varying vec4 vInst;
void main() {
    mat4 m = instanceMatrix;
    vec3 extra = vec3(m[0][3], m[1][3], m[2][3]);
    m[0][3] = 0.0;
    m[1][3] = 0.0;
    m[2][3] = 0.0;
    vec4 wp = m * vec4(position, 1.0);
    mat3 M = mat3(m);
    vec3 s = vec3(length(M[0]), length(M[1]), length(M[2]));
    vNormal = normalize(M * (normal / (s * s)));
    vObj = position * s + vec3(extra.x * 37.0, extra.x * 11.0, extra.x * 23.0);
    vInst = vec4(extra, max(s.x, max(s.y, s.z)));
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
}
`,ae=`
${E}
${S}
${h}
uniform vec4 uWind;
uniform float uTime;
${b}
${V}
${H}
#ifndef SHADOW_PASS
${U}
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vObj;
varying vec4 vInst;
void main() {
#ifdef SHADOW_PASS
    gl_FragColor = vec4(1.0);
#else
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    float dist = length(cameraPosition - wp);
    float detail = 1.0 - smoothstep(6.0, 30.0, dist / max(vInst.w, 0.5) * 1.5);
    float mid = 1.0 - smoothstep(60.0, 420.0, dist);
    float hAbove = wp.y - vInst.y;
    if (mid > 0.2) {
        vec3 ob = vObj * 1.2;
        float n0 = scatNoise3(ob);
        vec3 g = vec3(scatNoise3(ob + vec3(0.2, 0.0, 0.0)), scatNoise3(ob + vec3(0.0, 0.2, 0.0)), scatNoise3(ob + vec3(0.0, 0.0, 0.2))) - n0;
        g *= 0.42 / 0.2 * smoothstep(0.2, 0.6, mid);
        if (detail > 0.0) {
            vec3 ob2 = vObj * 4.5 + 13.0;
            float m0 = scatNoise3(ob2);
            vec3 g2 = vec3(scatNoise3(ob2 + vec3(0.2, 0.0, 0.0)), scatNoise3(ob2 + vec3(0.0, 0.2, 0.0)), scatNoise3(ob2 + vec3(0.0, 0.0, 0.2))) - m0;
            g += g2 * (0.22 / 0.2) * detail;
        }
        N = normalize(N - (g - N * dot(g, N)));
    }
    vec3 alb = scatLimestone(vObj, N, hAbove, vInst.x, vInst.z, detail, mid) * vec3(1.06, 1.02, 0.94);
    float ao = mix(0.45, 1.0, smoothstep(-0.7, 0.5, N.y)) * mix(0.55, 1.0, smoothstep(0.0, 0.5, hAbove));
    vec3 c = scatLight(alb, wp, N, ao);
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
#endif
}
`,oe=`
attribute vec4 aWall;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vWall;
void main() {
    vWorldPos = position;
    vNormal = normal;
    vWall = aWall;
    gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,se=`
${E}
${S}
${h}
uniform vec4 uWind;
uniform float uTime;
${b}
${V}
${H}
#ifndef SHADOW_PASS
${U}
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vWall;

vec4 scatCells(vec2 p, out vec2 toC) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float d1 = 8.0;
    float d2 = 8.0;
    float id = 0.0;
    toC = vec2(0.0);
    for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
            vec2 g = vec2(float(x), float(y));
            vec4 h = hash42(i + g);
            vec2 r = g + 0.12 + 0.76 * h.xy - f;
            float d = dot(r, r);
            if (d < d1) {
                d2 = d1;
                d1 = d;
                id = h.z;
                toC = r;
            } else if (d < d2) {
                d2 = d;
            }
        }
    }
    return vec4(sqrt(d1), sqrt(d2) - sqrt(d1), id, 0.0);
}

vec3 scatWallStones(vec3 w, vec3 N, float seed, float collapse, float detail, out float joint, out float shade) {
    float top = smoothstep(0.55, 0.8, N.y);
    vec2 cellSize = mix(vec2(0.3, 0.17), vec2(0.13, 0.3), top);
    vec2 uv = mix(w.xy, vec2(w.x, w.z * 1.4 + 7.0), top);
    uv.y += (vnoise(vec2(w.x * 0.7, seed)) - 0.5) * 0.1;
    vec2 toC;
    vec4 c = scatCells(uv / cellSize + seed * 3.7, toC);
    float e = c.y * min(cellSize.x, cellSize.y) + (vnoise(uv * 9.0 + seed) - 0.5) * 0.03 * detail;
    joint = (1.0 - smoothstep(0.003, 0.017, e)) * (0.4 + 0.6 * detail);
    shade = (0.86 + 0.22 * clamp(-toC.y * 1.6, -1.0, 1.0) * (1.0 - top)) * mix(0.72, 1.0, smoothstep(0.0, 0.07, e));
    float h = c.z;
    vec3 o = vec3(w.x * 1.3, w.y * 1.3, h * 17.0);
    vec3 alb = scatLimestone(o, N, w.y, fract(h * 7.3), 0.5 + 0.5 * fract(h * 3.1), detail, 1.0);
    alb *= 0.86 + 0.34 * h;
    alb = mix(alb, vec3(0.022, 0.02, 0.016), joint * 0.92);
    alb = mix(alb, vec3(0.05, 0.075, 0.025), collapse * 0.35 * smoothstep(0.4, 0.7, vnoise(w.xy * 2.0 + seed)));
    return alb * vec3(1.22, 1.13, 0.96);
}

void main() {
#ifdef SHADOW_PASS
    gl_FragColor = vec4(1.0);
#else
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    float dist = length(cameraPosition - wp);
    float detail = 1.0 - smoothstep(10.0, 60.0, dist);
    float joint = 0.0;
    float shade = 1.0;
    float seed = floor(vWall.w);
    float collapse = fract(vWall.w);
    vec3 alb;
    if (dist < 320.0) {
        alb = scatWallStones(vWall.xyz, N, seed, collapse, detail, joint, shade);
    } else {
        alb = vec3(0.24, 0.225, 0.19);
    }
    float foot = 1.0 - smoothstep(0.02, 0.14 + 0.1 * vnoise(vWall.xy * vec2(3.0, 1.0)), vWall.y);
    alb = mix(alb, vec3(0.05, 0.08, 0.022), foot * 0.75);
    float ao = mix(0.55, 1.0, smoothstep(0.0, 0.5, vWall.y)) * mix(1.0, 0.5, joint) * mix(0.6, 1.0, smoothstep(-0.6, 0.4, N.y));
    alb *= shade;
    vec3 c = scatLight(alb, wp, N, ao);
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
#endif
}
`,ce=`
${w}
uniform vec4 uWind;
${M}
attribute vec4 aScatT0;
attribute vec4 aScatT1;
attribute float aScatPart;
uniform vec3 uScatSwap;
uniform float uScatShrubFar;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vScat;
varying float vUp;
void main() {
    vec3 base = aScatT0.xyz;
    float H = aScatT0.w;
    float cr = aScatT1.x;
    float kind = aScatT1.y;
    float seed = aScatT1.z;
    vScat = vec3(kind, seed, aScatPart);
    vec2 dv = base.xz - cameraPosition.xz;
    float dCam = length(dv);
    bool hide = uScatSwap.z > 0.5 && length(base.xz - uScatSwap.xy) < aScatT1.w;
    if (kind > 3.5 && dCam > uScatShrubFar) hide = true;
    if (hide) {
        gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
        vWorldPos = base;
        vNormal = vec3(0.0, 1.0, 0.0);
        vUp = 0.0;
        return;
    }
    vec3 p = position;
    vec3 wp;
    float bottom = 0.3;
    if (kind > 1.5 && kind < 2.5) bottom = 0.05;
    if (kind > 2.5 && kind < 3.5) bottom = 0.3;
    if (kind > 3.5) bottom = 0.0;
    float ry = H * (1.0 - bottom) * 0.5;
    float cy = H * bottom + ry;
    if (aScatPart < 0.5) {
        float lump = 1.0 + 0.2 * sin(p.x * 3.0 + seed * 20.0) * sin(p.z * 2.6 + seed * 13.0) + 0.1 * sin(p.y * 4.0 + seed * 7.0);
        vec3 q = p * lump;
        float rx = cr;
        if (kind > 1.5 && kind < 2.5) {
            q.xz *= mix(1.0, 0.18, smoothstep(-0.35, 1.0, p.y)) * 1.15;
        } else {
            q.y = q.y < 0.0 ? q.y * 0.75 : q.y;
        }
        wp = base + vec3(q.x * rx, cy + q.y * ry, q.z * rx);
        float wl = wthWind(base.xz);
        float hf = clamp((wp.y - base.y) / max(H, 1.0), 0.0, 1.2);
        float sw = sin(uWthGust.w * 0.8 + seed * 40.0);
        wp.xz += uWind.xy * (wl * (0.35 + (0.1 + 0.3 * wl) * sw) * hf * hf * H * 0.03);
        vNormal = normalize(normal + vec3(0.0, 0.25, 0.0));
        vUp = p.y;
    } else {
        float tr = max(0.12, H * 0.022);
        if (kind > 3.5) tr = 0.0;
        wp = base + vec3(p.x * tr, (cy - ry * 0.2) * p.y, p.z * tr);
        vNormal = normal;
        vUp = -1.0;
    }
    vWorldPos = wp;
    gl_Position = farProject(wp);
}
`,W=`
${E}
${S}
${h}
uniform vec4 uWind;
uniform float uTime;
${b}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vScat;
varying float vUp;
void main() {
    vec3 wp = vWorldPos;
    vec3 N = normalize(vNormal);
    float dist = length(cameraPosition - wp);
    float kind = vScat.x;
    float seed = vScat.y;
    vec3 alb;
    if (vScat.z > 0.5) {
        alb = kind < 0.5 ? vec3(0.13, 0.13, 0.12) : vec3(0.075, 0.065, 0.055);
        vec3 c = alb * (uSunColor * max(dot(N, uSunDir), 0.0) * 0.6 + ambientLight(N) * 0.5);
        c = applyFog(c, cameraPosition, wp);
        gl_FragColor = vec4(finalColor(c), 1.0);
        return;
    }
    alb = mix(vec3(0.035, 0.065, 0.02), vec3(0.06, 0.085, 0.022), seed);
    if (kind > 0.5 && kind < 1.5) alb = mix(vec3(0.045, 0.07, 0.024), vec3(0.07, 0.09, 0.03), seed);
    if (kind > 1.5 && kind < 2.5) alb = mix(vec3(0.018, 0.035, 0.016), vec3(0.03, 0.048, 0.02), seed);
    if (kind > 2.5 && kind < 3.5) alb = mix(vec3(0.06, 0.07, 0.045), vec3(0.08, 0.088, 0.06), seed);
    if (kind > 3.5) alb = mix(vec3(0.04, 0.07, 0.02), vec3(0.065, 0.09, 0.028), seed);
    float cl = vnoise(wp.xz * 0.45 + wp.y * 0.5) * (1.0 - smoothstep(150.0, 900.0, dist));
    alb *= 0.75 + 0.5 * cl;
    float ao = mix(0.35, 1.0, smoothstep(-0.6, 0.7, vUp));
    float wrap = clamp(dot(N, uSunDir) * 0.6 + 0.4, 0.0, 1.0);
    float sunVis = cloudShadow(wp);
    vec3 c = alb * (uSunColor * wrap * sunVis * ao + ambientLight(N) * ao);
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
}
`,le=[12,45],ue=1100;function G(e,t,n={},r={}){return new v({uniforms:{...O,uCloudShadow:D,uScatNoise:{value:B()},...n},vertexShader:e,fragmentShader:t,defines:r})}function de({detail:t=1,trunk:n=!0,cap:r,uScatSwap:i,shrubFar:o,name:s}){let l=new C(1,t);l.deleteAttribute(`uv`),l.deleteAttribute(`normal`);let u=[],d=[],f=[],h=[],g=new Map,_=l.attributes.position;for(let e=0;e<_.count;e++){let t=_.getX(e),n=_.getY(e),r=_.getZ(e),i=`${t.toFixed(4)},${n.toFixed(4)},${r.toFixed(4)}`,a=g.get(i);a===void 0&&(a=u.length/3,g.set(i,a),u.push(t,n,r),d.push(t,n,r),f.push(0)),h.push(a)}if(l.dispose(),n){let e=u.length/3;for(let e=0;e<6;e++){let t=e/6*Math.PI*2,n=Math.cos(t),r=Math.sin(t);u.push(n,0,r,n,1,r),d.push(n,0,r,n,0,r),f.push(1,1)}for(let t=0;t<6;t++){let n=e+t*2,r=e+(t+1)%6*2;h.push(n,n+1,r,r,n+1,r+1)}}let v=new p;v.setIndex(h),v.setAttribute(`position`,new c(u,3)),v.setAttribute(`normal`,new c(d,3)),v.setAttribute(`aScatPart`,new c(f,1));let y=new A(new Float32Array(r*4),4),b=new A(new Float32Array(r*4),4);y.setUsage(a),b.setUsage(a),v.setAttribute(`aScatT0`,y),v.setAttribute(`aScatT1`,b),v.instanceCount=0;let x=G(ce,W,{uScatSwap:i,uScatShrubFar:{value:o}}),S=new m(v,x);return S.frustumCulled=!1,S.matrixAutoUpdate=!1,S.name=s,{mesh:S,vertices:u.length/3,fill(t){t.length>r&&(r=Math.ceil(t.length*1.4),y=new A(new Float32Array(r*4),4),b=new A(new Float32Array(r*4),4),y.setUsage(a),b.setUsage(a),v.setAttribute(`aScatT0`,y),v.setAttribute(`aScatT1`,b));let n=t.length;for(let r=0;r<n;r++){let n=t[r];y.array.set([n.x,n.y,n.z,n.h],r*4),b.array.set([n.crownR,e[n.kind].code,n.seed%997/997,n.near],r*4)}v.instanceCount=n,y.clearUpdateRanges(),b.clearUpdateRanges(),y.addUpdateRange(0,n*4),b.addUpdateRange(0,n*4),y.needsUpdate=!0,b.needsUpdate=!0}}}var K=(e,t)=>{let n=Math.sin(e*12.9898+t*78.233)*43758.5453;return n-Math.floor(n)};function fe(e){let t=[],n=[],r=[],i=0;for(let a of e){let e=Math.floor(K(a.x,a.z)*50),o=a.pts.length/4,s=-a.dz,c=a.dx,l=[];for(let t=0;t<o;t++){let n=a.pts[t*4],r=a.pts[t*4+1],i=a.pts[t*4+2],o=a.pts[t*4+3],s=(o-1)/.9,c=K(n+e,1.3)-.5,u=K(n+e,7.1)-.5,d=.05+.07*K(n*1.7+e,3.3),f=.43*o,p=.4*o+.03*c,m=.3+.14*s+.03*u,h=.23+.06*s+.03*c;l.push({s:n,y:r,c:s,pts:[[-f,-.45],[-p,0],[-m,i*.78],[-h,i],[.02*u,i+d],[h,i],[m,i*.78],[p,0],[f,-.45]]})}let u=(r,o,l)=>(t.push(a.x+a.dx*r.s+s*o,r.y+l,a.z+a.dz*r.s+c*o),n.push(r.s,l,o,e+Math.min(.99,r.c)),i++);for(let e=0;e<8;e++){let t=i;for(let t=0;t<o;t++){let n=l[t];u(n,n.pts[e][0],n.pts[e][1]),u(n,n.pts[e+1][0],n.pts[e+1][1])}for(let e=0;e<o-1;e++){let n=t+e*2,i=n+1,a=n+2,o=n+3;r.push(n,i,a,i,o,a)}}for(let[e,t]of[[0,-1],[o-1,1]]){let n=l[e],i=n.pts[4][1],a=u(n,0,i*.45),o=n.pts.map(([e,t])=>u(n,e,t));for(let e=0;e<o.length;e++){let n=o[e],i=o[(e+1)%o.length];t>0?r.push(a,n,i):r.push(a,i,n)}}}let a=new o;return a.setAttribute(`position`,new c(t,3)),a.setAttribute(`aWall`,new c(n,4)),a.setIndex(i>65535?new T(r,1):new x(r,1)),a.computeVertexNormals(),a.computeBoundingSphere(),a}function q({scene:e,shadow:r,quality:c,map:u,seed:d=1,rules:p,lodDist:h=[18,70],density:_=.8,buildBudget:v=5}={}){let y=performance.now(),b=t(u,{seed:d,rules:p,lazy:!0}),x=b.rules,S=performance.now()-y,C=new g;C.name=`平原點景`,e.add(C);let w=n({scene:e,shadow:r,quality:c,lodDist:h,cullBeyond:40,density:_,shadowLod:2,shadowDist:40});w.group.name=`點景·真樹`,C.add(w.group);let T={value:new k(0,0,0)},E=[],D=[],O=de({detail:1,trunk:!0,cap:6e3,uScatSwap:T,shrubFar:x.shrubFar,name:`點景·遠景樹團`}),A=de({detail:0,trunk:!1,cap:4e3,uScatSwap:T,shrubFar:x.shrubFar,name:`點景·遠景灌木團`}),j=new g;j.name=`點景·遠景`,j.add(O.mesh,A.mesh),C.add(j);let M=[1/0,1/0];function ne(e,t){let n=(x.shrubFar+250)**2;A.fill(D.filter(r=>(r.x-e)**2+(r.z-t)**2<n)),M=[e,t]}let N=new g;N.name=`點景·巨石`;let P=new g;P.name=`點景·石牆`,C.add(N,P);let F=re(5),I=G(ie,ae),L=G(ie,ae,{},{SHADOW_PASS:1}),R=[];function z(e,t){let n=R[e];if(n&&n.cap>=t)return n.mesh;n&&(r?.removeCaster(n.mesh),N.remove(n.mesh),n.mesh.dispose());let i=Math.max(32,Math.ceil(t*1.5)),o=Math.floor(e/3),s=e%3,c=new l(F[o][s],I,i);return c.name=`點景·巨石 v${o} L${s}`,c.frustumCulled=!1,c.count=0,c.instanceMatrix.setUsage(a),c.userData.shadowMaterial=L,s<2&&r&&r.addCaster(c),N.add(c),R[e]={mesh:c,cap:i},c}let B=new s,V=new f,H=new ee,U=new k,ce=new k;function W(e){if(e._m)return e._m;B.set(e.tx,e.yaw,e.tz,`XZY`),V.setFromEuler(B),H.compose(U.set(e.x,e.y,e.z),V,ce.set(e.sx/2,e.sy/2,e.sz/2));let t=new Float32Array(16);return H.toArray(t),t[3]=e.tone,t[7]=e.ground,t[11]=e.lichen,e._m=t}let K=G(oe,se),q=G(oe,se,{},{SHADOW_PASS:1});te(`scatter`,()=>{let e=new o;e.setAttribute(`position`,new i(new Float32Array(9),3)),e.setAttribute(`normal`,new i(new Float32Array(9),3));let t=[new l(e,I,1),new l(e,L,1),new m(e,K),new m(e,q)];for(let e of t)e.frustumCulled=!1;return{objects:t,dispose:()=>e.dispose()}},{when:`now`});let J=[];function pe(e){if(!e.length)return;let t=fe(e),n=new m(t,K);n.name=`點景·石牆`,n.matrixAutoUpdate=!1,n.userData.shadowMaterial=q,r&&r.addCaster(n),P.add(n),J.push({mesh:n,c:t.boundingSphere.center.clone(),r:t.boundingSphere.radius,verts:t.attributes.position.count})}let me=performance.now()-y,Y=[],X={tx:1/0,tz:1/0,rx:1/0,rz:1/0,qx:1/0,qz:1/0},Z=[],he=0,Q=0,$=[0,0,0],ge=(e,t)=>w.sizeOf(e,t,1);function _e(e,t){let n=performance.now(),r=[];for(let n of b.trees){if(!n._ready)continue;let i=n.x-e,a=n.z-t,o=i*i+a*a;o>n.near*n.near||(n._scale===void 0&&(n._scale=n.h/ge(n.kind,n.seed).height),r.push({kind:n.kind,x:n.x,y:n.y,z:n.z,seed:n.seed,scale:n._scale,rot:n.rot,d2:o}))}r.sort((e,t)=>e.d2-t.d2),Y=r,w.setInstances(r),T.value.set(e,t,1),X.tx=e,X.tz=t,he=performance.now()-n}function ve(e,t){let n=performance.now();Math.hypot(e-X.qx,t-X.qz)>40&&(Z=b.rocksNear(e,t,480).concat(b.erratics),X.qx=e,X.qz=t);let r=Array.from({length:15},()=>[]);for(let n of Z){let i=Math.hypot(n.x-e,n.z-t);if(i>n.range)continue;let a=i/n.size,o=a<le[0]?0:a<le[1]?1:2;r[n.v*3+o].push(n)}$[0]=$[1]=$[2]=0;for(let e=0;e<15;e++){let t=r[e];if(!t.length){R[e]&&(R[e].mesh.count=0,R[e].mesh.visible=!1);continue}let n=z(e,t.length),i=n.instanceMatrix.array;for(let e=0;e<t.length;e++)i.set(W(t[e]),e*16);n.count=t.length,n.visible=!0,n.instanceMatrix.clearUpdateRanges(),n.instanceMatrix.addUpdateRange(0,t.length*16),n.instanceMatrix.needsUpdate=!0,$[e%3]+=t.length}X.rx=e,X.rz=t,Q=performance.now()-n}return{group:C,plan:b,trees:w,crowns:j,rocks:N,walls:P,get treeList(){return Y},update(e,t){b.pending()&&b.buildNear(e.x,e.z,v);let n=b.takeBuilt();if(n.length){let t=!1,r=!1;for(let i of n){for(let e of i.trees)e._ready=!0,(e.kind===`hazel`?D:E).push(e);pe(i.walls);let n=Math.hypot((i.ex+.5)*x.estate-e.x,(i.ez+.5)*x.estate-e.z)-x.estate*.71;n<x.treeNear&&(t=!0),n<x.shrubFar+250&&(r=!0)}O.fill(E),t&&(X.tx=1/0),r&&(M=[1/0,1/0]),n.some(e=>e.cairns.length||e.rubble.length)&&(X.qx=1/0),X.rx=1/0}Math.hypot(e.x-X.tx,e.z-X.tz)>12&&_e(e.x,e.z),Math.hypot(e.x-M[0],e.z-M[1])>150&&ne(e.x,e.z),w.update(e,t),Math.hypot(e.x-X.rx,e.z-X.rz)>2.5&&ve(e.x,e.z);for(let t of J)t.mesh.visible=Math.hypot(t.c.x-e.x,t.c.z-e.z)-t.r<ue},collidersNear(e,t,n=6){return b.collidersNear(e,t,n)},pending:()=>b.pending(),stats(){let e=b.stats(),t=w.stats(),n=0,r=0;for(let e of J)n+=e.verts,e.mesh.visible&&r++;return{...e,realTrees:Y.length,treeLod:t.drawn,treeCulled:t.culled,rocksDrawn:$.slice(),rockPool:Z.length,wallChunks:J.length,wallChunksOn:r,wallVerts:n,crownVerts:O.vertices,farShrubs:A.mesh.geometry.instanceCount,planMs:Math.round(S),createMs:Math.round(me),placeMs:Math.round(he*10)/10,rockMs:Math.round(Q*10)/10}},dispose(){w.dispose();for(let e of R)e&&(r?.removeCaster(e.mesh),e.mesh.dispose());for(let e of F)for(let t of e)t.dispose();for(let e of J)r?.removeCaster(e.mesh),e.mesh.geometry.dispose();for(let e of[O,A])e.mesh.geometry.dispose(),e.mesh.material.dispose();I.dispose(),L.dispose(),K.dispose(),q.dispose(),e.remove(C)}}}export{q as t};