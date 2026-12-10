import{n as e}from"./floor1-BZY-nQff.js";import{G as t,K as n,_o as r,br as i,c as a,cn as o,ga as s,n as c,o as l,r as u,s as d,t as f,u as p,vo as m}from"./terrain-B-B8cFWt.js";import{t as h}from"./index-Df4OQQOw.js";var g=`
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
vec2 fldCell(vec2 c) {
    vec2 m = mod(c, 289.0);
    float h = fldPerm(fldPerm(m.x) + m.y);
    return vec2(fldH(h), fldH(fldPerm(h + 17.0)));
}
#ifndef WTH_DRIFT_U
#define WTH_DRIFT_U
uniform vec4 uWthDrift;
uniform vec4 uWthGust;
#endif
float fldWave(vec2 xz) {
    vec2 wd = normalize(uWind.xy + vec2(1e-4, 0.0));
    float gust = fldVN(xz * 0.045 - uWthDrift.xy * 0.6);
    float ph = mod(dot(xz, wd) * 0.35 - uWthGust.w * 2.4, 6.2831853);
    return sin(ph + gust * 4.0) * (0.4 + 0.6 * gust);
}
`,_=`
${u}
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
${g}
void main() {
    vA = aFldA;
    vNormal = normal;
#ifdef FLD_FAR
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
    float sl = clamp(d / 68.0, 1.0, 128.0);
    float lift = 0.02 + 1.3 * (0.0045 * pow(sl, 1.33) + uFldGridErr);
    float kind = floor(aFldA.w + 0.01);
    float up = aFldB.x;
    float hk = 1.0 - smoothstep(uFldWheatFade.x, uFldWheatFade.y, d);
    float h = lift;
    float hTop = aFldB.z * hk;
    if (up > 0.0) {
        h += (aFldB.z + aFldB.y + 0.035 * fldWave(wp.xz)) * hk;
    } else if (up < 0.0) {
        h = -0.3;
    }
    wp.y += h;
    vWorldPos = wp;
    vB = vec3(h - lift * step(0.0, up), max(hTop, 0.02), aFldB.w);
    gl_Position = farProject(wp);
}
`,v=`
${d}
${l}
${a}
uniform vec4 uWind;
uniform float uTime;
${c}
${g}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vA;
varying vec3 vB;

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

float fldLands(float t, float var, float fwp) {
    float P = 6.0 + 2.5 * var;
    float k = 1.0 - smoothstep(P * 0.1, P * 0.3, fwp);
    return mix(0.5, 0.5 + 0.5 * cos((t / P + var * 3.0) * 6.2831853), k);
}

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
    seam = 1.0 - smoothstep(0.0, 0.5, second - best);
    return 1.0 - smoothstep(0.55, 1.25, rN);
}

float fldEarsIn(vec2 rel, vec2 ax, vec2 cid, out float lit) {
    vec2 q = vec2(dot(rel, ax), dot(rel, vec2(-ax.y, ax.x)));
    vec2 e = q / vec2(0.075, 0.03);
    e.x += 0.5 * mod(floor(e.y), 2.0);
    vec2 ei = floor(e);
    vec2 ef = fract(e);
    vec2 hh = fldCell(ei + cid * 7.0);
    vec2 h3 = fldCell(ei.yx + cid * 3.0 + 41.0);
    vec2 dd = (ef - vec2(0.5 + 0.36 * (hh.x - 0.5), 0.5 + 0.3 * (h3.x - 0.5))) * vec2(0.075, 0.03);
    float tw = (h3.y - 0.5) * 0.6;
    float cs = cos(tw);
    float sn = sin(tw);
    dd = vec2(cs * dd.x - sn * dd.y, sn * dd.x + cs * dd.y);
    float len = 0.075 * (0.36 + 0.26 * hh.x);
    float wid = 0.03 * (0.3 + 0.12 * h3.x);
    float er = length(vec2(dd.x / len, dd.y / wid));
    lit = clamp(0.9 + dd.x / len * 0.32 + (hh.y - 0.5) * 0.4, 0.5, 1.3);
    return (1.0 - smoothstep(0.62, 1.0, er)) * step(0.08, hh.y);
}

vec3 fldWheatTop(vec2 st, float var, float fwp, float edge, vec2 wl, float wave, vec2 vst, float kv, out float ao) {
    vec3 gold = mix(vec3(0.19, 0.118, 0.03), vec3(0.235, 0.155, 0.044), var);
    gold = mix(gold, vec3(0.135, 0.135, 0.042), smoothstep(0.8, 0.98, var) * 0.75);
    vec2 q = st + var * 173.0;
    float m1 = fldVN(q * 0.09);
    gold *= 0.88 + 0.24 * m1;
    float lodge = smoothstep(0.66, 0.8, fldVN(q * 0.035 + 9.0));
    gold = mix(gold, gold * vec3(0.8, 0.84, 0.72), lodge * 0.6);
    gold *= mix(0.92, 1.05, fldLands(st.y, var, fwp));
    ao = 1.0;
    float kC = 1.0 - smoothstep(0.03, 0.1, fwp);
    if (kC > 0.0) {
        float c = fldVN(q * vec2(2.3, 5.5));
        gold *= mix(1.0, 0.94 + 0.12 * c, kC);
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
            float clumpB = (0.9 + 0.2 * ch.x) * mix(1.08, 0.7, smoothstep(0.25, 1.15, rN));
            float m = mix(1.0, clumpB * 1.16, 0.5);
            float aoN = mix(0.7, 1.0, cov);
            float kE = 1.0 - smoothstep(0.005, 0.014, fwp);
            if (kE > 0.0) {
                vec2 relV = rel - vst * dot(rel, vst) * (1.0 - kv);
                vec2 ax = normalize(L * kv + vst * (1.0 - kv) * 1.6);
                vec2 ax2 = normalize((lean + vec2(0.3, -0.2) + wl * wave * 0.5) * kv + vst * (1.0 - kv) * 1.6);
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
    gold = mix(vec3(0.09, 0.1, 0.034), gold, smoothstep(-0.1, 0.9, edge + (fldVN(q * 0.7) - 0.5) * 0.6));
    return gold;
}

vec3 fldWheatSide(vec2 st, float hA, float var, float fwp, out float ao) {
    float along = st.x + st.y + var * 37.0;
    vec3 stalk = mix(vec3(0.2, 0.15, 0.055), vec3(0.27, 0.205, 0.08), var);
    float k = 1.0 - smoothstep(0.01, 0.04, fwp);
    float sN = fldVN(vec2(along * 38.0, hA * 1.5));
    float sN2 = fldVN(vec2(along * 9.0, 3.0));
    float gap = mix(0.88, smoothstep(0.25, 0.6, sN), k);
    vec3 col = stalk * mix(0.45, 1.0, gap) * (0.85 + 0.3 * sN2);
    float clump = fldVN(vec2(along * 0.75, 11.0)) * 0.65 + fldVN(vec2(along * 2.1, 5.0)) * 0.35;
    col *= 0.78 + 0.4 * clump;
    col *= mix(0.62, 1.0, smoothstep(0.0, 0.7, hA));
    float earB = smoothstep(0.62, 0.8, hA + (sN2 - 0.5) * 0.18 + (clump - 0.5) * 0.22);
    col = mix(col, vec3(0.29, 0.21, 0.075) * (0.75 + 0.5 * sN), earB);
    col = mix(col, vec3(0.07, 0.095, 0.032), (1.0 - smoothstep(0.05, 0.25 + 0.15 * sN2, hA)) * 0.7);
    ao = mix(mix(0.62, 0.4, k), 1.0, smoothstep(0.0, 0.85, hA));
    return col;
}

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
    float crest = mix(0.55, prof, kF);
    vec3 col = mix(dark, dry, crest * (0.75 + 0.25 * m1));
    col *= 0.9 + 0.2 * fldLands(st.y, var, fwp) * (1.0 - harrow);
    dh = 3.1416 * sin(f * 6.2831853) * mix(0.32, 0.12, harrow) * kF;
    ao = mix(1.0, mix(0.72, 1.0, prof), kF);
    float kc = 1.0 - smoothstep(0.012, 0.05, fwp);
    if (kc > 0.0) {
        float c = fldVN(q * 9.0);
        col *= mix(1.0, 0.78 + 0.42 * smoothstep(0.3, 0.75, c), kc);
    }
    float wd = smoothstep(0.6, 0.8, fldVN(q * 1.3)) * (1.0 - smoothstep(0.0, 3.0, edge));
    col = mix(col, vec3(0.06, 0.085, 0.028), wd * 0.6);
    return col;
}

vec3 fldVeg(vec2 st, float var, float fwp, float edge, out float dh, out float ao) {
    vec2 q = st + var * 97.0;
    float blk = floor((st.x + var * 40.0) / mix(9.0, 16.0, var));
    vec2 bh = fldCell(vec2(blk, var * 50.0));
    vec3 plant = bh.x < 0.35 ? vec3(0.03, 0.06, 0.018) : (bh.x < 0.6 ? vec3(0.06, 0.088, 0.06) : (bh.x < 0.8 ? vec3(0.075, 0.1, 0.045) : vec3(0.07, 0.11, 0.03)));
    float wRow = bh.x < 0.35 ? 0.62 : (bh.x < 0.6 ? 0.5 : (bh.x < 0.8 ? 0.28 : 0.42));
    float P = 0.9;
    float kF = 1.0 - smoothstep(P * 0.12, P * 0.4, fwp);
    float f = fract(st.y / P + bh.y);
    float row = 1.0 - smoothstep(wRow * 0.5 - 0.06, wRow * 0.5 + 0.06, abs(f - 0.5));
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

vec3 fldFallow(vec2 st, float var, float fwp) {
    vec2 q = st + var * 151.0;
    float green = smoothstep(0.3, 0.75, fldVN(q * 0.07)) * mix(0.35, 0.8, var);
    vec3 col = mix(vec3(0.135, 0.12, 0.052), vec3(0.09, 0.105, 0.036), green);
    col = mix(col, vec3(0.16, 0.135, 0.07), smoothstep(0.6, 0.8, fldVN(q * 0.21 + 3.0)) * 0.5);
    col *= 0.92 + 0.14 * fldLands(st.y, var, fwp);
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
    float pixA = length(fwidth(normalize(wp - cameraPosition)));
    float fwp = dist * pixA / max(sqrt(abs(dot(N, V))), 0.3);
    float kind = floor(vA.w + 0.01);
    float var = fract(vA.w) / 0.9;
    vec2 st = vA.xy;
    float edge = vA.z;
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
            alb = fldWheatSide(st, clamp(vB.x / vB.y, 0.0, 1.2), var, fwp, ao);
            Nl = normalize(N + vec3(0.0, 0.7, 0.0));
        } else {
            vec2 wd = normalize(uWind.xy + vec2(1e-4, 0.0));
            vec2 sdir = sFlip * vec2(tdir.z, -tdir.x);
            vec2 wl = vec2(dot(wd, sdir), dot(wd, tdir.xz)) * clamp(uWind.z * 1.4, 0.0, 1.0);
            float wave = fldWave(wp.xz);
            vec2 vxz = normalize(-V.xz + vec2(1e-5, 0.0));
            vec2 vst = vec2(dot(vxz, sdir), dot(vxz, tdir.xz));
            float kv = clamp(abs(V.y) / max(length(V.xz), 1e-3) * 1.2, 0.3, 1.0);
            alb = fldWheatTop(st, var, fwp, edge, wl, wave, vst, kv, ao);
            alb *= mix(0.8, 1.0, smoothstep(0.15, 0.75, 1.0 - abs(dot(N, V))));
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
    if (wheat > 0.5) diff = clamp((dot(Nl, uSunDir) + 0.25) / 1.25, 0.0, 1.0);
    vec3 col = alb * (uSunColor * diff * sunVis + ambientLight(Nl) * ao);
    if (wheat > 0.5) col += alb * uSunColor * pow(max(dot(-V, uSunDir), 0.0), 4.0) * 0.35 * sunVis * (1.0 - uNight);
    col = applyFog(col, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(col), 1.0);
}
`,y=e=>.0045*e**1.33;function b(){this.array=null}function x({scene:a,map:c=e,nearR:l=420,keepR:u=560,farG:d=24,nearG:g=4,block:x=4,wheatFade:S=[180,240],workers:C=2}={}){let w=c.FIELDS,T=w.rules.estate,E=new o;E.name=`平原田塊`;let D=new o;D.name=`田塊·近`;let O=new o;O.name=`田塊·遠`,E.add(D,O),a.add(E);let k={value:Array.from({length:16},()=>new r(1e4,1e4))},A={value:0},j={value:new r(S[0],S[1])},M=(e,t)=>new s({uniforms:{...p,uCloudShadow:f,uFldGridErr:{value:y(t)},uFldWheatFade:j,uFldNear:k,uFldNearN:A},vertexShader:_,fragmentShader:v,defines:e?{FLD_FAR:1}:{},polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-4}),N=M(!0,d),P=M(!1,g);h(`fields`,()=>{let e=new n;e.setAttribute(`position`,new t(new Float32Array(9),3)),e.setAttribute(`normal`,new t(new Float32Array(9),3)),e.setAttribute(`aFldA`,new t(new Float32Array(12),4)),e.setAttribute(`aFldB`,new t(new Float32Array(12),4)),e.setAttribute(`aFldE`,new t(new Float32Array(6),2));let r=[new i(e,P),new i(e,N)];for(let e of r)e.frustumCulled=!1;return{objects:r,dispose:()=>e.dispose()}});let F=Array.from({length:C},()=>new Worker(new URL(new URL(`fieldWorker-ClefIne4.js`,import.meta.url).href,``+import.meta.url),{type:`module`})),I=F.slice(),L=new Map,R=1,z=0;for(let e of F)e.onmessage=t=>{let n=L.get(t.data.id);L.delete(t.data.id),I.push(e),z+=t.data.ms,n?.done(t.data)},e.onerror=e=>console.error(`田塊 Worker 錯誤`,e.message);function B(e,t){let n=I.pop(),r=R++;L.set(r,{done:t}),n.postMessage({id:r,...e})}function V(e,r,a){let o=new n;o.setAttribute(`position`,new t(e.pos,3)),o.setAttribute(`normal`,new t(e.nrm,3)),o.setAttribute(`aFldA`,new t(e.a,4)),o.setAttribute(`aFldB`,new t(e.b,4)),e.e&&o.setAttribute(`aFldE`,new t(e.e,2)),o.setIndex(new t(e.index,1)),o.computeBoundingSphere(),o.boundingSphere.radius+=4;for(let e of[...Object.values(o.attributes),o.index])e.onUpload(b);let s=new i(o,r);s.name=a,s.matrixAutoUpdate=!1,s.renderOrder=5;let c=e.pos.byteLength+e.nrm.byteLength+e.a.byteLength+e.b.byteLength+e.index.byteLength+(e.e?e.e.byteLength:0);return s.userData.bytes=c,s.userData.verts=e.verts,s.userData.tris=e.tris,s}let H=new Map;for(let[e,t]of w.estateList()){let n=Math.floor(e/x),r=Math.floor(t/x),i=`${n},${r}`,a=H.get(i);a||H.set(i,a={bx:n,bz:r,estates:[],mesh:null,state:0}),a.estates.push([e,t])}let U=(e,t,n)=>{let r=e.bx*x*T,i=e.bz*x*T,a=x*T;return Math.hypot(Math.max(r-t,0,t-r-a),Math.max(i-n,0,n-i-a))},W=new Map,G=(e,t,n,r)=>{let i=e*T,a=t*T;return Math.hypot(Math.max(i-n,0,n-i-T),Math.max(a-r,0,r-a-T))},K=new Set(w.estateList().map(([e,t])=>`${e},${t}`));function q(){let e=0;for(let t of W.values())t.state!==2||e>=16||k.value[e++].set(t.ex,t.ez);A.value=e}let J=new m(0,0,0),Y=performance.now(),X=0;function Z(){for(;I.length;){let e=null,t=1/0;for(let n of W.values()){if(n.state!==0)continue;let r=G(n.ex,n.ez,J.x,J.z);r<t&&(t=r,e=n)}if(e){let t=e;t.state=1,B({estates:[[t.ex,t.ez]],g,wheat:!0,tag:!1},e=>{t.dead||(t.mesh=V(e.geo,P,`田塊·近 ${t.ex},${t.ez}`),t.fields=e.fields,D.add(t.mesh),t.state=2,q())});continue}let n=null;t=1/0;for(let e of H.values()){if(e.state!==0)continue;let r=U(e,J.x,J.z);r<t&&(t=r,n=e)}if(!n)break;let r=n;r.state=1,B({estates:r.estates,g:d,wheat:!1,tag:!0},e=>{r.mesh=V(e.geo,N,`田塊·遠 ${r.bx},${r.bz}`),r.fields=e.fields,O.add(r.mesh),r.state=2,[...H.values()].some(e=>e.state!==2)||(X=performance.now()-Y)})}}function Q(e){J=e;let t=Math.floor((e.x-l)/T),n=Math.floor((e.x+l)/T),r=Math.floor((e.z-l)/T),i=Math.floor((e.z+l)/T);for(let a=r;a<=i;a++)for(let r=t;r<=n;r++){let t=`${r},${a}`;!W.has(t)&&K.has(t)&&(G(r,a,e.x,e.z)>l||W.set(t,{ex:r,ez:a,mesh:null,state:0}))}let a=!1;for(let[t,n]of W)G(n.ex,n.ez,e.x,e.z)<=u||(n.state===0?W.delete(t):n.state!==1&&(D.remove(n.mesh),n.mesh.geometry.dispose(),n.dead=!0,W.delete(t),a=!0));a&&q(),Z()}return{group:E,near:D,far:O,plan:w,update:Q,pending(){let e=0;for(let t of W.values())t.state!==2&&G(t.ex,t.ez,J.x,J.z)<=l&&e++;for(let t of H.values())t.state!==2&&U(t,J.x,J.z)<2500&&e++;return e},stats(){let e=e=>e.reduce((e,t)=>({verts:e.verts+t.userData.verts,tris:e.tris+t.userData.tris,mb:e.mb+t.userData.bytes/1048576}),{verts:0,tris:0,mb:0}),t=[...W.values()].filter(e=>e.mesh).map(e=>e.mesh),n=[...H.values()].filter(e=>e.mesh).map(e=>e.mesh),r=e=>({...e,mb:Math.round(e.mb*10)/10});return{near:{n:t.length,...r(e(t))},far:{n:n.length,of:H.size,...r(e(n))},workerMs:Math.round(z),allFarMs:Math.round(X),plan:w.stats()}},dispose(){for(let e of F)e.terminate();for(let e of W.values())e.mesh?.geometry.dispose();for(let e of H.values())e.mesh?.geometry.dispose();N.dispose(),P.dispose(),a.remove(E)}}}export{x as t};