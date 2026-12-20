import{$n as e,Tt as t,aa as n,c as r,ea as i,lo as a,n as o,o as s,r as c,s as l}from"./terrain-BQlPmTh-.js";import{n as u}from"./weather-LGnqVuEM.js";var d=null;function f(){if(d)return d;let r=new Uint8Array(32768),o=625341585;for(let e=0;e<r.length;e++)o^=o<<13,o^=o>>>17,o^=o<<5,r[e]=o>>>0&255;return d=new t(r,32,32,32),d.format=i,d.type=a,d.minFilter=e,d.magFilter=e,d.wrapS=d.wrapT=d.wrapR=n,d.unpackAlignment=1,d.generateMipmaps=!1,d.needsUpdate=!0,d}var p=`
uniform highp sampler3D uScatNoise;
float scatNoise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return texture(uScatNoise, (i + u + 0.5) / 32.0).r;
}
`,m=`
vec3 scatLimestone(vec3 o, vec3 N, float hAbove, float tone, float lichenAmt, float detail, float mid) {
    float n1 = scatNoise3(o * 0.9 + tone * 17.0);
    vec3 col = mix(vec3(0.15, 0.143, 0.128), vec3(0.265, 0.252, 0.222), clamp(tone * 0.55 + n1 * 0.6, 0.0, 1.0));
    // a few rocks warmer (iron-stained) or greyer
    col *= mix(vec3(1.0), vec3(1.08, 1.0, 0.88), smoothstep(0.65, 0.95, fract(tone * 7.13)));
    float up = N.y;
    float side = 1.0 - smoothstep(0.35, 0.8, abs(up));
    // weathering mottles
    if (mid > 0.0) {
        float n2 = scatNoise3(o * 2.6 + 3.1);
        col *= mix(1.0, 0.8 + 0.34 * n2, mid);
        // rain streaks on the sides (stretched vertically)
        float st = scatNoise3(vec3(o.x * 5.0, o.y * 0.55, o.z * 5.0) + 9.0);
        col *= mix(1.0, 0.72 + 0.32 * smoothstep(0.25, 0.75, st), side * mid);
        // dissolution cracks: dark thin lines from the ridges of a noise
        float cr = abs(scatNoise3(o * 1.7 + 21.0) * 2.0 - 1.0);
        col *= 1.0 - 0.55 * (1.0 - smoothstep(0.02, 0.07, cr)) * mid;
    }
    // crustose lichen: pale grey-white rosettes, orange-yellow spots on the tops, dark specks
    float lc = scatNoise3(o * 2.3 + 5.0) * 0.7 + scatNoise3(o * 7.0 + 2.0) * 0.3 * detail;
    float pale = smoothstep(0.56, 0.64, lc) * (0.35 + 0.65 * lichenAmt);
    col = mix(col, vec3(0.36, 0.355, 0.33), pale * 0.8);
    // grey-black lichen crust in broad patches (reads from 30 m)
    float crust = smoothstep(0.58, 0.7, scatNoise3(o * 0.8 + 41.0)) * (0.4 + 0.6 * (1.0 - lichenAmt));
    col = mix(col, vec3(0.075, 0.075, 0.068), crust * 0.55);
    // solution pits: small dark holes up close
    float pit = smoothstep(0.78, 0.86, scatNoise3(o * 11.0 + 3.0)) * detail;
    col *= 1.0 - 0.6 * pit;
    float orng = smoothstep(0.79, 0.85, scatNoise3(o * 3.7 + 11.0)) * smoothstep(-0.2, 0.6, up) * lichenAmt;
    col = mix(col, vec3(0.3, 0.19, 0.05), orng * 0.6);
    float dk = smoothstep(0.76, 0.82, scatNoise3(o * 5.5 + 31.0)) * mid;
    col = mix(col, vec3(0.045, 0.045, 0.04), dk * 0.7);
    // moss: on the tops and the north (-z) faces, and near the ground
    float mossN = scatNoise3(o * 1.6 + 7.0);
    float mossW = clamp(0.4 * max(up, 0.0) + 0.55 * max(-N.z, 0.0) + 0.35 * (1.0 - smoothstep(0.03, 0.3, hAbove)), 0.0, 1.0);
    float moss = smoothstep(0.5, 0.72, mossN * 0.6 + mossW * 0.55);
    col = mix(col, vec3(0.045, 0.07, 0.022), moss * 0.85);
    // ground line: damp, soil-stained base
    float damp = 1.0 - smoothstep(0.0, 0.35, hAbove);
    col *= 1.0 - 0.3 * damp;
    col = mix(col, vec3(0.06, 0.05, 0.035), (1.0 - smoothstep(-0.02, 0.1, hAbove)) * 0.8);
    if (detail > 0.0) col *= mix(1.0, 0.88 + 0.24 * scatNoise3(o * 14.0), detail);
    return col;
}
`,h=`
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
`,g=`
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
`,_=`
${l}
${s}
${r}
uniform vec4 uWind;
uniform float uTime;
${o}
${p}
${m}
#ifndef SHADOW_PASS
${h}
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
    // pitted, lumpy surface: bend the normal along a noise gradient (object space; fine for random bumps)
    if (mid > 0.2) {
        // two octaves: broad lumps (1.2 /m) and, up close, pitting (4.5 /m)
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
    // sky occlusion: undersides and the ground contact darker
    float ao = mix(0.45, 1.0, smoothstep(-0.7, 0.5, N.y)) * mix(0.55, 1.0, smoothstep(0.0, 0.5, hAbove));
    vec3 c = scatLight(alb, wp, N, ao);
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
#endif
}
`,v=`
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
`,y=`
${l}
${s}
${r}
uniform vec4 uWind;
uniform float uTime;
${o}
${p}
${m}
#ifndef SHADOW_PASS
${h}
#endif
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vWall;

// dry stone: irregular stones from a stretched cell pattern (wider than tall, roughly coursed), deep dark voids, no mortar.
// returns the stone albedo; joint = 1 in the voids; shade = fake relief (lit from above, darker toward the stone edges)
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
    // sides: (along, up); top: stones set on edge across the ridge (along, across)
    vec2 cellSize = mix(vec2(0.3, 0.17), vec2(0.13, 0.3), top);
    vec2 uv = mix(w.xy, vec2(w.x, w.z * 1.4 + 7.0), top);
    uv.y += (vnoise(vec2(w.x * 0.7, seed)) - 0.5) * 0.1;
    vec2 toC;
    vec4 c = scatCells(uv / cellSize + seed * 3.7, toC);
    // edge distance in metres (approx.) with a ragged outline
    float e = c.y * min(cellSize.x, cellSize.y) + (vnoise(uv * 9.0 + seed) - 0.5) * 0.03 * detail;
    joint = (1.0 - smoothstep(0.003, 0.017, e)) * (0.4 + 0.6 * detail);
    // relief: upper part of each stone catches the sky, lower part and the rim are darker
    shade = (0.86 + 0.22 * clamp(-toC.y * 1.6, -1.0, 1.0) * (1.0 - top)) * mix(0.72, 1.0, smoothstep(0.0, 0.07, e));
    float h = c.z;
    vec3 o = vec3(w.x * 1.3, w.y * 1.3, h * 17.0);
    vec3 alb = scatLimestone(o, N, w.y, fract(h * 7.3), 0.5 + 0.5 * fract(h * 3.1), detail, 1.0);
    alb *= 0.86 + 0.34 * h;
    // small chinking stones in the bigger voids
    alb = mix(alb, vec3(0.022, 0.02, 0.016), joint * 0.92);
    // collapsed parts: moss and grass in between
    alb = mix(alb, vec3(0.05, 0.075, 0.025), collapse * 0.35 * smoothstep(0.4, 0.7, vnoise(w.xy * 2.0 + seed)));
    // warm limestone (the shaded side otherwise turns sky-blue)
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
    // grass growing at the foot of the wall
    float foot = 1.0 - smoothstep(0.02, 0.14 + 0.1 * vnoise(vWall.xy * vec2(3.0, 1.0)), vWall.y);
    alb = mix(alb, vec3(0.05, 0.08, 0.022), foot * 0.75);
    float ao = mix(0.55, 1.0, smoothstep(0.0, 0.5, vWall.y)) * mix(1.0, 0.5, joint) * mix(0.6, 1.0, smoothstep(-0.6, 0.4, N.y));
    alb *= shade;
    vec3 c = scatLight(alb, wp, N, ao);
    c = applyFog(c, cameraPosition, wp);
    gl_FragColor = vec4(finalColor(c), 1.0);
#endif
}
`,b=`
${c}
uniform vec4 uWind;
${u}
attribute vec4 aScatT0;
attribute vec4 aScatT1;
attribute float aScatPart;
uniform vec3 uScatSwap; // x, z of the real-tree list centre; z: 1 = on
uniform float uScatShrubFar;
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec3 vScat; // kind, seed, part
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
    // crown extent by kind: bottom of the crown (fraction of H)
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
            // cypress: a narrow flame, widest a third of the way up, pointed top
            q.xz *= mix(1.0, 0.18, smoothstep(-0.35, 1.0, p.y)) * 1.15;
        } else {
            q.y = q.y < 0.0 ? q.y * 0.75 : q.y;
        }
        wp = base + vec3(q.x * rx, cy + q.y * ry, q.z * rx);
        // the whole crown sways with the weather (kit/weather.js): lean with the local wind plus a swing that grows with it
        float wl = wthWind(base.xz);
        float hf = clamp((wp.y - base.y) / max(H, 1.0), 0.0, 1.2);
        float sw = sin(uWthGust.w * 0.8 + seed * 40.0);
        wp.xz += uWind.xy * (wl * (0.35 + (0.1 + 0.3 * wl) * sw) * hf * hf * H * 0.03);
        vNormal = normalize(normal + vec3(0.0, 0.25, 0.0));
        vUp = p.y;
    } else {
        // trunk: thin prism from the ground into the crown
        float tr = max(0.12, H * 0.022);
        if (kind > 3.5) tr = 0.0;
        wp = base + vec3(p.x * tr, (cy - ry * 0.2) * p.y, p.z * tr);
        vNormal = normal;
        vUp = -1.0;
    }
    vWorldPos = wp;
    gl_Position = farProject(wp);
}
`,x=`
${l}
${s}
${r}
uniform vec4 uWind;
uniform float uTime;
${o}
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
    // broadleaf greens close to kit/backdrop.js crowns; cypress darker blue-green; olive grey-green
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
`;export{_ as a,y as c,b as i,v as l,p as n,g as o,x as r,f as s,h as t};