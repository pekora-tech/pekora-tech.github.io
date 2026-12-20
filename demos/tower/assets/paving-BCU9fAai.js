import{G as e,K as t,br as n,c as r,ga as i,it as a,o,s,u as c,vo as l,yo as u}from"./terrain-BQlPmTh-.js";import{r as d}from"./weather-LGnqVuEM.js";var f=`
attribute vec4 aParam;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;
varying vec4 vParam;
#ifndef SHADOW_PASS
// wave 11 (11A): per-vertex cloud shadow on the sunlight (kit/weather.js wthCsDark; 0 = unchanged)
varying float vWthCs;
${d}
#endif
void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vUv = uv;
    // kind (+8 junction), half width m, edge band m, street seed 0..1
    vParam = vec4(aParam.x, aParam.y * 0.01, aParam.z * 0.01, aParam.w / 65535.0);
#ifndef SHADOW_PASS
    vWthCs = wthCsDark(wp.xyz);
#endif
    gl_Position = projectionMatrix * viewMatrix * wp;
}
`,p=`
void main() {
    gl_FragColor = vec4(1.0);
}
`,m=`
${s}
${o}
${r}
uniform float uDetail;
uniform float uDebug;
uniform vec3 uSett;       // sett stone base albedo (linear)
uniform vec3 uFlag;       // flagstone / plaza field albedo (linear)
uniform float uDrainHalf; // half width of the V drain (geometry), m
// street lamps (interface for object 4): xyz light position, w intensity (0 = off); lit from dusk on
#define MAX_LAMPS 32
uniform vec4 uLamps[MAX_LAMPS];
uniform int uLampCount;
uniform vec3 uLampColor;  // linear
uniform float uLampRange; // m, light reaches zero here
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec2 vUv;
varying vec4 vParam;
varying float vWthCs; // wave 11 (11A): per-vertex cloud shadow (pavingVertex)
uniform vec4 uRain; // wave 11 (11E): y = wet ground 0..1 (0 when dry: the lighting below is unchanged)

const float LINING = 0.28; // flat cut-stone course beside the drain

struct Pave {
    vec3 alb;
    vec2 bump;   // slope in the uv frame (x along uv.x, y along uv.y)
    float ao;
    float spec;
    float gloss;
};

float keep(float fw, float size) {
    return 1.0 - smoothstep(size * 0.25, size * 0.6, fw);
}

// sett palette: pale grey-brown limestone, sandstone and granite
vec3 settTint(vec4 h) {
    vec3 t = vec3(1.0, 0.975, 0.93);
    if (h.y > 0.42) t = vec3(1.08, 1.0, 0.84);   // warm beige sandstone
    if (h.y > 0.66) t = vec3(0.9, 0.9, 0.9);     // grey granite
    if (h.y > 0.82) t = vec3(1.02, 0.9, 0.78);   // brownish
    if (h.y > 0.93) t = vec3(1.1, 0.94, 0.86);   // pinkish
    return t * (0.78 + 0.4 * h.x);
}

// distance to the edge of a box with rounded corners, from the distances (eu, ev) to its sides
float roundedEdge(float eu, float ev, float rc) {
    vec2 k = max(vec2(rc) - vec2(eu, ev), 0.0);
    return (k.x > 0.0 && k.y > 0.0) ? rc - length(k) : min(eu, ev);
}

// one cell of a coursed layout: q.x runs along the course, q.y across the courses (course height rowH)
// rc: corner rounding radius (m)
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

// irregular setts (Wildpflaster): jittered cells, edge distance from F2 - F1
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

// shade a stone from its cell. dome: 0 sawn flag .. 1 domed sett; size: typical stone size (m);
// traffic: polished by feet and wheels 0..1; moss: joints grown green 0..1; tintAmt: stone-to-stone colour spread
Pave stoneFromCell(vec2 q, vec4 h, vec2 toC, vec2 halfSz, float e, vec3 base, float jw, float dome,
                   float size, float fw, float traffic, float moss, float tintAmt, float missing) {
    float kJ = keep(fw, size * 0.45);   // rounded arrises, bump, fine wobble
    float kL = keep(fw, size * 0.9);    // joint lines (prefiltered below, so they can stay longer)
    float kS = keep(fw, size * 2.2);    // stone-to-stone colour
    // hand-dressed setts are not true boxes: wobble the outline
    float wob = ((vnoise(q * 31.0 + h.zw * 9.0) - 0.5) * 0.011 + (vnoise(q * 11.0 + h.xy * 5.0) - 0.5) * 0.012) * dome * kJ;
    float jwi = jw * (0.7 + 0.6 * h.z);
    float ee = e + wob;
    // a joint thinner than a pixel is drawn one pixel wide but proportionally fainter (keeps its average darkness):
    // the course pattern (arcs, rows) stays readable at mid range without aliasing
    float jwEff = max(jwi, fw * 0.6);
    float joint = (1.0 - smoothstep(jwEff, jwEff + 0.003 + fw * 0.5, ee)) * (jwi / jwEff);
    // stone-to-stone colour spread calms down once the joints are sub-pixel (otherwise it reads as noise)
    vec3 stone = base * mix(vec3(0.98), settTint(h), tintAmt * mix(0.78, 1.0, kJ));
    // grain of the stone
    stone *= 1.0 + (vnoise(q * 70.0 + h.xy * 40.0) - 0.5) * 0.14 * keep(fw, 0.014);
    // worn-in dirt in the low spots, scuffs
    stone *= 1.0 - 0.1 * smoothstep(0.55, 0.85, vnoise(q * 9.0 + h.yx * 20.0)) * (1.0 - traffic) * keep(fw, 0.06);
    float edge = smoothstep(0.0, 0.006 + 0.026 * dome, ee - jwi);
    stone *= mix(1.0, 1.07, traffic) * mix(1.0, mix(0.8, 1.0, edge), kJ);
    // joints: grey-brown sand and grit, some grown with moss
    vec3 jointCol = base * vec3(0.5, 0.47, 0.42) * (0.8 + 0.4 * vnoise(q * 45.0));
    jointCol = mix(jointCol, vec3(0.04, 0.055, 0.022), moss * 0.8);
    // one stone in a few hundred is missing: packed soil in the hole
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

// The layouts below only pick their cell (h, toC, halfSz, e) and stone parameters; main() shades the stone with ONE
// stoneFromCell call. D3D inlines every call: with one call per layout (ten of them) this was the slowest program to
// compile in the whole town (5-11 s on ANGLE / D3D11), one call site cuts that to a fraction (wave 8 E).

// --- segmental arcs of setts across a strip of width W (tt from 0 at the strip's inner edge): the cell space q,
//     the course seed of this column and the cut joint where the arcs of neighbouring columns meet ---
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

// --- central plaza: concentric courses of cut slabs with an inlaid eight-point star, dark rings,
//     a wave ring and sixteen rays (original design). Gives the cell, the inlay colour, the foot traffic and the radial
//     frame (rd, td) the stone's bump is turned into ---
void plazaCell(vec2 p, float R, float border, float fw, out vec4 h, out vec2 toC, out vec2 hs, out float e,
               out vec3 col, out float traffic, out vec2 rd, out vec2 td) {
    float r = length(p);
    float th = atan(p.x, -p.y);           // azimuth from north, clockwise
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

    // inlay motif, evaluated per pixel; stones are cut to the shapes (extra joint along every boundary)
    vec3 field = uFlag;
    vec3 dark = uFlag * vec3(0.34, 0.345, 0.36);
    vec3 ochreL = uFlag * vec3(1.07, 0.94, 0.76);
    vec3 ochreD = uFlag * vec3(0.84, 0.71, 0.55);
    vec3 slate = uFlag * vec3(0.6, 0.62, 0.65);
    col = field;
    float aa = fw + 1e-4;
    float cut = 1e3;
    // centre rosette (mostly under the waystone): alternating cream / ochre rings
    if (r < 9.6) {
        float ring = step(0.5, fract(r / 2.4));
        col = mix(field, ochreD, ring);
        cut = min(cut, abs(fract(r / 1.2 + 0.5) - 0.5) * 1.2);
    }
    // eight-point compass star with straight edges: long points toward the avenues (N, E, S, W),
    // short points toward the side streets; each point is split along its axis into a light and a dark half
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
    // dark rings
    float sdR1 = 0.6 - abs(r - 10.2);
    float sdR2 = 0.5 - abs(r - 36.6);
    col = mix(col, dark, smoothstep(-aa, aa, sdR1));
    col = mix(col, dark, smoothstep(-aa, aa, sdR2));
    cut = min(cut, min(abs(sdR1), abs(sdR2)));
    // sixteen slate rays and a wave ring in the outer field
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
    // outer border of long dark kerb slabs
    float sdB = r - (R - border);
    col = mix(col, dark * 1.3, smoothstep(-aa, aa, sdB));
    cut = min(cut, abs(sdB));
    e = min(e, cut);

    traffic = 0.55 + 0.35 * (1.0 - smoothstep(12.0, 50.0, r));
}

// warm pools of the street lamps: the same falloff, colour, wall-lamp handling, per-lamp switch-on and overall gain as
// the walls (kit/glsl.js townLampOne), so a pool runs on from the street up the facade without a step (wave 7 D).
// uLamps[i].w packs intensity and the wall direction like uTownLamps (kit/glsl.js packTownLamp)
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
        // polished stone tops catch the lamp as small glints; broader sheen at grazing angles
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
    float hasDrain = step(15.5, kindF); // the street has the V drain geometry (+16)
    kindF -= hasDrain * 16.0;
    float junction = step(7.5, kindF);
    int kind = int(kindF - junction * 8.0 + 0.5);
    float hw = vParam.y;
    float band = vParam.z;
    float seed = floor(vParam.w * 255.0 + 0.5);

    // tangent frame from screen derivatives (uniform control flow, before any branch)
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
    // distance to the street's outer edge (walls stand there): grime, moss in the joints
    float edgeD = hw - at;
    float nearWall = (kind == 4 || junction > 0.5) ? 0.0 : 1.0 - smoothstep(0.0, 0.5, edgeD);
    float inner = hw - band;
    float traffic = 1.0 - smoothstep(1.0, max(inner - 0.3, 1.2), at) * 0.75;
    traffic *= 1.0 - smoothstep(inner - 1.5, inner, at);
    float mossN = smoothstep(0.45, 0.8, vnoise(wp.xz * 0.6 + seed));
    float moss = clamp(nearWall * 0.8 + (1.0 - traffic) * 0.35 * mossN, 0.0, 1.0);

    // pick the layout: its cell space q, the cell (courseCell / wildCell / plazaCell) and the stone parameters.
    // Then ONE stoneFromCell call shades it, and the bump is turned back into the uv frame (post)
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
    // coursed layouts: course height, stone length, length spread, course seed, corner rounding
    bool course = true;
    float rowH = 0.1;
    float len0 = 0.11;
    float lenVar = 0.5;
    float cSeed = seed;
    float rc = 0.024;
    float arcCut = 1e3;
    // 0 bump as is, 1 across-street sign, 2 swapped (courses run across the street), 3 swapped + sign,
    // 4 back from the diagonal junction frame, 5 back from the plaza's radial frame, 6 drain (sign + damp silt)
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
        // lanes: irregular setts laid in world space, so bends and lane crossings stay seamless
        wild = true;
    } else if (junction > 0.5) {
        // crossings and the round joins at sharp bends (the drain geometry is already flat here): large flags on the diagonal
        q = jR * uv;
        rowH = 0.5; len0 = 0.56; lenVar = 0.45; cSeed = seed + 23.0; rc = 0.015;
        base = uFlag * vec3(0.95, 0.955, 0.97);
        dome = 0.12; size = 0.5; sTraffic = 0.6; sMoss = 0.15; tintAmt = 0.35;
        post = 4;
    } else if (hasDrain > 0.5 && at < uDrainHalf) {
        // avenue drain: two courses of long cut stones forming the V, dark and damp
        q = vec2(s, at);
        rowH = uDrainHalf; len0 = 0.42; lenVar = 0.3; cSeed = seed + 3.0; rc = 0.01;
        base = uSett * vec3(0.78, 0.8, 0.82);
        jw = 0.004; dome = 0.2; size = 0.3; sTraffic = 0.0; sMoss = 0.6; tintAmt = 0.5;
        post = 6;
    } else if (hasDrain > 0.5 && at < uDrainHalf + LINING) {
        // flat cut-stone course beside the drain
        q = vec2(s, at - uDrainHalf);
        rowH = LINING; len0 = 0.56; lenVar = 0.4; cSeed = seed + 5.0; rc = 0.012;
        base = uFlag * vec3(1.0, 0.98, 0.95);
        jw = 0.004; dome = 0.15; size = 0.35; sTraffic = traffic * 0.6; sMoss = 0.3; tintAmt = 0.55;
        post = 1;
    } else if (at > inner) {
        // edge band in front of the houses: one course of sawn flags
        q = vec2(s, at - inner);
        rowH = band; len0 = 0.78; lenVar = 0.6; cSeed = seed + 11.0; rc = 0.015;
        base = uFlag;
        dome = 0.1; size = 0.55; sTraffic = 0.25; tintAmt = 0.5;
        post = 1;
    } else if (kind == 0) {
        // segmental arcs on both halves of the avenue (beside the drain if it has one)
        float c0 = hasDrain * (uDrainHalf + LINING);
        arcSetup(s, at - c0, inner - c0, seed + (t < 0.0 ? 40.0 : 0.0), q, cSeed, arcCut);
        rowH = 0.105; len0 = 0.105; lenVar = 0.45; rc = 0.026;
        missing = 0.004;
        post = 3;
    } else if (kind == 1) {
        if (at < 0.26 && hasDrain < 0.5) {
            // central course of cut stones
            q = vec2(s, t + 0.26);
            rowH = 0.52; len0 = 0.62; lenVar = 0.4; cSeed = seed + 9.0; rc = 0.012;
            base = uFlag * vec3(0.97, 0.96, 0.95);
            dome = 0.12; size = 0.5; sMoss = 0.2; tintAmt = 0.5;
        } else {
            // straight courses of setts across the street (Reihenpflaster)
            q = vec2(t, s);
            cSeed = seed + 2.0;
            base = uSett * vec3(0.98, 0.985, 1.0);
            missing = 0.004;
            post = 2;
        }
    } else if (kind == 2) {
        // one set of arcs across the whole street
        arcSetup(s, t + inner, 2.0 * inner, seed, q, cSeed, arcCut);
        rowH = 0.105; len0 = 0.105; lenVar = 0.45; rc = 0.026;
        missing = 0.004;
        post = 2;
    } else {
        wild = true;
    }
    if (wild) {
        // irregular small setts (Wildpflaster), world space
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
        bumpUV = p.bump * jR; // back to the uv frame (jR is orthonormal)
    } else if (post == 5) {
        bumpUV = rd * p.bump.x + td * p.bump.y;
    } else if (post == 6) {
        bumpUV.y *= sgn;
        // damp silt along the bottom of the drain
        float wetBand = 1.0 - smoothstep(0.02, 0.12, at);
        p.alb *= mix(1.0, 0.62, wetBand);
        p.spec = mix(p.spec, 0.32, wetBand * 0.8);
        p.gloss = mix(p.gloss, 70.0, wetBand);
    }

    // large-scale variation that stays visible far out (low frequency: no shimmer)
    float patchN = fbm(wp.xz * 0.085 + seed * 0.37, 3);
    p.alb *= mix(0.86, 1.08, patchN);
    float dirt = smoothstep(0.52, 0.85, fbm(wp.xz * 0.3 + 5.0, 3));
    p.alb *= 1.0 - 0.14 * dirt * (1.0 - 0.6 * traffic);
    if (kind == 0 && junction < 0.5) {
        // two pairs of faintly polished wheel ruts
        float rut = exp(-pow((at - 2.4) / 0.28, 2.0)) + exp(-pow((at - 3.9) / 0.28, 2.0));
        p.alb *= 1.0 + 0.05 * rut;
        p.spec += 0.04 * rut;
    }
    // grime and damp at the foot of the walls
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
        // rain (11E): wet stone darker, glossier; the joints and the drain (already damp) change less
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
    // faint sky sheen on the polished stone at grazing angles (reads as worn granite, and as a damp street at night)
    vec3 R = reflect(-V, Nb);
    vec3 sky = mix(uHorizonColor, uZenithColor, sqrt(clamp(R.y, 0.0, 1.0)));
    float ndv = clamp(dot(Nb, V), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 5.0);
    col += sky * fres * (0.04 + p.spec * 0.9) * p.ao;
    // street lamps: warm pools of light, glints on the polished tops of the setts
    vec3 lamp = lampLight(wp, Nb, V, p.alb, p.spec, p.gloss, p.ao);
    col += lamp;
    float lampLum = dot(lamp, vec3(0.2126, 0.7152, 0.0722));
    float allLum = dot(col, vec3(0.2126, 0.7152, 0.0722)) + 1e-4;
    col = applyFog(col, cameraPosition, wp);
    // lamp light keeps its colour at night (no moonlit-blue shift)
    gl_FragColor = vec4(finalColorKeep(col, clamp(lampLum / allLum, 0.0, 1.0)), 1.0);
}
`,h={sett:`#8b7f6d`,flag:`#928979`},g={color:`#ffb069`,range:12,intensity:3},_=e=>{let t=new a(e);return new l(t.r,t.g,t.b)},v=null;function y(){if(v)return v;let e=new i({uniforms:{...c,uDetail:{value:1},uDebug:{value:0},uSett:{value:_(h.sett)},uFlag:{value:_(h.flag)},uDrainHalf:{value:.2},uLamps:{value:Array.from({length:32},()=>new u)},uLampCount:{value:0},uLampColor:{value:_(g.color).multiplyScalar(1)},uLampRange:{value:g.range}},vertexShader:f,fragmentShader:m,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-2});return e.name=`石板街道`,v={main:e,shadow:new i({uniforms:{},vertexShader:f,fragmentShader:p,defines:{SHADOW_PASS:1}})},v}function b(){return y().main}function x(r,i=`石板街道`){let{main:a,shadow:o}=y(),s=new t;s.setAttribute(`position`,new e(r.positions,3)),s.setAttribute(`normal`,new e(r.normals,3,!0)),s.setAttribute(`uv`,new e(r.uvs,2)),s.setAttribute(`aParam`,new e(r.params,4,!1)),s.setIndex(new e(r.indices,1)),s.computeBoundingSphere(),s.computeBoundingBox();let c=new n(s,a);return c.name=i,c.matrixAutoUpdate=!1,c.userData.shadowMaterial=o,c}function S(e,t=null){let n=y().main.uniforms,r=e;e.length>32&&t&&(r=[...e].map(e=>({l:e,d:(e.x-t.x)**2+(e.y-t.y)**2+(e.z-t.z)**2})).sort((e,t)=>e.d-t.d).slice(0,32).map(e=>e.l));let i=Math.min(32,r.length);for(let e=0;e<i;e++){let t=r[e];n.uLamps.value[e].set(t.x,t.y,t.z,t.w??t.intensity??g.intensity)}n.uLampCount.value=i}export{b as n,S as r,x as t};