import{Da as e,G as t,K as n,On as r,Qt as i,V as a,bn as o,br as s,c,cn as l,ga as u,n as d,no as f,o as p,s as m,t as h,u as g,vo as _,xn as v,yn as y,yo as b}from"./terrain-BQlPmTh-.js";import{n as x}from"./index-CA8xX8ap.js";import{c as S,r as C}from"./noise-DpJcf28Z.js";import{t as w}from"./weather-LGnqVuEM.js";var T=e=>e-Math.floor(e);function E(e,t){let n=T(e*.1031),r=T(t*.1031),i=T(e*.1031),a=n*(r+33.33)+r*(i+33.33)+i*(n+33.33);return n+=a,r+=a,i+=a,T((n+r)*i)}function D(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),c=E(n,r),l=E(n+1,r),u=E(n,r+1),d=E(n+1,r+1),f=c+(l-c)*o;return f+(u+(d-u)*o-f)*s}function O(e,t,n){let r=0,i=.5,a=0;for(let o=0;o<n;o++){r+=i*D(e,t),a+=i;let n=1.6*e-1.2*t+3.1,o=1.2*e+1.6*t-1.7;e=n,t=o,i*=.5}return r/a}var k=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function A(e,t,n=[0,0,0],r=null){let i=O(e*.0019+3,t*.0019+3,4),a=O(e*.011+1.7,t*.011+1.7,3),o=k(.38,.66,i),s=r?.062*r[0]:.062,c=r?.105*r[1]:.105,l=r?.026*r[2]:.026,u=s+(.098-s)*o,d=c+(.122-c)*o,f=l+(.035-l)*o,p=k(.6,.82,a)*.5;u+=(.15-u)*p,d+=(.135-d)*p,f+=(.068-f)*p;let m=.86+.24*D(e*.09,t*.09);return n[0]=u*m,n[1]=d*m,n[2]=f*m,n}var j=Math.PI*2,M=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},N=e=>Math.round(Math.min(1,Math.max(0,e))*255),P=e=>Math.floor((e/j%1+1)%1*256)&255;function F(e){return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var I=(e,t,n)=>(Math.imul(e,668265261)^Math.imul(t,374761393)^n)>>>0,L=.25,R={wallClear:[4,26],settlementClear:10,forestGrass:.08,forestHeight:.6,wetHeight:1.5};function z(e,t,n,r,{step:i=2,rules:a=R,tint:o=null,tintG:s=null,adjust:c=null}={}){let l=Math.round(r/i),u=(l+1)*(l+1),d=t*r,f=n*r,p=new Float32Array(u),m=new Float32Array(u),h=new Float32Array(u),g=new Float32Array(u),_=new Float32Array(u),v=new Float32Array(u),y=new Float32Array(u*3),b=e.FLOOR1,x=b?.town?.wallR??420,C=b?.sites?Object.values(b.sites):[],w={},T=[0,0,0],E={dens:0,tall:0,flower:0},D=0;for(let t=0;t<=l;t++)for(let n=0;n<=l;n++){let r=t*(l+1)+n,u=d+n*i,b=f+t*i;e.sample(u,b,w),p[r]=w.h;let O=Math.hypot(u,b),k=M(x+a.wallClear[0],x+a.wallClear[1],O);for(let e of C){let t=Math.hypot(u-e.x,b-e.z);k*=M(e.r+a.settlementClear*.4,e.r+a.settlementClear,t)}w.rim!==void 0&&(k*=M(1,6,w.rim));let j=-w.water;k*=M(.2,.45,j),k*=1-M(.12,.55,w.road),k*=1-M(.32,.5,w.rock);let N=M(.15,.6,w.forest);k*=1-N*(1-a.forestGrass);let P=(1-N*(1-a.forestHeight))*(1-.5*M(0,.5,w.road))*(.75+.25*M(.45,1.5,j));P*=1+(a.wetHeight-1)*w.wet,P*=.8+.5*M(.45,.75,S(u*.04+11.3,b*.04-4.1,211));let F=w.field||0,I=F>0&&w.crop===4,L=1;if(F>0&&(I?(P*=1-.6*F,k*=1-.45*F,L=1-.85*F):(k*=1-F,L=1-F)),c&&(E.dens=k,E.tall=P,E.flower=L,c(u,b,w,E),k=E.dens,P=E.tall,L=E.flower),m[r]=k,h[r]=P,g[r]=k*(1-N)*(1-w.wet)*(1-M(0,.3,w.road))*M(.6,1.5,j)*L,_[r]=w.wet,v[r]=N,A(u,b,T,s),o&&(T[0]*=o[0],T[1]*=o[1],T[2]*=o[2]),I){let e=S(u*.07,b*.07,151),t=F*.7;T[0]+=(.1+.03*e-T[0])*t,T[1]+=(.105+.012*e-T[1])*t,T[2]+=(.038+.01*e-T[2])*t}if(w.wet>0){let e=S(u*.6,b*.6,5),t=w.wet*.85;T[0]+=(.05+.06*e-T[0])*t,T[1]+=(.07+.03*e-T[1])*t,T[2]+=(.025+.02*e-T[2])*t}N>0&&(T[0]+=(.045-T[0])*N*.6,T[1]+=(.06-T[1])*N*.6,T[2]+=(.02-T[2])*N*.6),y[r*3]=T[0],y[r*3+1]=T[1],y[r*3+2]=T[2],D=Math.max(D,k)}for(let e=0;e<=l;e++)for(let t=0;t<=l;t++){let n=e*(l+1)+t,r=Math.max(0,t-1),a=Math.min(l,t+1),o=Math.max(0,e-1),s=Math.min(l,e+1),c=(p[e*(l+1)+a]-p[e*(l+1)+r])/((a-r)*i),u=(p[s*(l+1)+t]-p[o*(l+1)+t])/((s-o)*i),d=M(.66,.8,1/Math.hypot(c,1,u));m[n]*=d,g[n]*=d}return{x0:d,z0:f,n:l,step:i,size:r,h:p,g:m,t:h,f:g,w:_,fo:v,c:y,empty:D<.01}}function B(e,t,n){let{n:r,step:i,h:a}=e,o=Math.min(r-1e-4,Math.max(0,(t-e.x0)/i)),s=Math.min(r-1e-4,Math.max(0,(n-e.z0)/i)),c=Math.floor(o),l=Math.floor(s),u=o-c,d=s-l,f=r+1,p=a[l*f+c],m=a[l*f+c+1],h=a[(l+1)*f+c],g=a[(l+1)*f+c+1];return u+d<=1?p+(m-p)*u+(h-p)*d:g+(h-g)*(1-u)+(m-g)*(1-d)}function V(e,t,n,r,i=1,a=0){let{n:o,step:s}=e,c=Math.min(o-1e-4,Math.max(0,(n-e.x0)/s)),l=Math.min(o-1e-4,Math.max(0,(r-e.z0)/s)),u=Math.floor(c),d=Math.floor(l),f=c-u,p=l-d,m=o+1,h=t[(d*m+u)*i+a],g=t[(d*m+u+1)*i+a],_=t[((d+1)*m+u)*i+a],v=t[((d+1)*m+u+1)*i+a];return(h+(g-h)*f)*(1-p)+(_+(v-_)*f)*p}var H={height:.36,width:.019,seed:5902110,tufts:{loose:.45,blades:[5,14],radius:[.03,.1]}};function U(e,t,n,r,i){let a=t.size,o=Math.round(a*a*e.density);i=Math.min(i,o);let s=F(I(n,r,e.seed??H.seed)),c=e.tufts??H.tufts,l=e.wither??null,u=new Float32Array(i*3),d=new Uint8Array(i*12),f=new Uint32Array(256),p=0,m=1/0,h=-1/0,g=0,_=0,v=0,y=0,b=0,x=0;for(let e=0;e<i;e++){g===0&&s()>=c.loose&&(_=t.x0+s()*a,v=t.z0+s()*a,y=c.radius[0]+s()*(c.radius[1]-c.radius[0]),b=s(),x=s(),g=Math.min(o-e,c.blades[0]+Math.floor(s()*(c.blades[1]-c.blades[0]+1))));let n,r,i,S,w,T;if(g>0){g--;let e=s()*j,t=Math.sqrt(s());n=_+Math.cos(e)*t*y,r=v+Math.sin(e)*t*y,i=x,S=e+(s()-.5)*.9,w=.1+.9*t*(.55+.45*s()),T=b*.55+s()*.3+(1-t)*.15}else n=t.x0+s()*a,r=t.z0+s()*a,i=s(),S=s()*j,w=s()*.7,T=s()*.45;let E=s(),D=s(),O=V(t,t.g,n,r);if(i>=O)continue;let k=B(t,n,r);k<m&&(m=k),k>h&&(h=k);let A=V(t,t.t,n,r),M=Math.floor(e/o*255);u[p*3]=n,u[p*3+1]=k,u[p*3+2]=r;let F=p*12;d[F]=N(C(Math.floor(n*3.1),Math.floor(r*3.1),7)),d[F+1]=M,d[F+2]=P(S),d[F+3]=N(V(t,t.w,n,r)),d[F+4]=N(w),d[F+5]=N((.45+.85*Math.min(1,T))*A/1.6),d[F+6]=N(l?E<l.share?l.len[0]+E/l.share*(l.len[1]-l.len[0]):0:E<.25?.05+E*1.4:0),d[F+7]=N(D),d[F+8]=N(V(t,t.c,n,r,3,0)/L),d[F+9]=N(V(t,t.c,n,r,3,1)/L),d[F+10]=N(V(t,t.c,n,r,3,2)/L),d[F+11]=N(V(t,t.fo,n,r)),f[M]++,p++}for(let e=1;e<256;e++)f[e]+=f[e-1];return{pos:u.subarray(0,p*3),u8:d.subarray(0,p*12),count:p,total:o,built:i,cum:f,minY:m,maxY:h}}var W={species:[{name:`白瓣黃心（菊型）`,height:.42,share:.34},{name:`金黃小杯（毛茛型）`,height:.34,share:.3},{name:`藍紫星（風鈴型）`,height:.38,share:.2},{name:`粉紅球（三葉草型）`,height:.2,share:.16}],peak:3,seed:8327397};function ee(e,t){let n=S(e*.025-5.1,t*.025+2.7,301),r=S(e*.17+1.3,t*.17,303);return Math.max(M(.36,.64,n)*M(.3,.6,r),.05)}function te(e,t,n){let r=S(e*.03+7.7,t*.03-1.9,307),i=S(e*.05-3.3,t*.05+8.1,309),a=W.species,o=r<.36?0:r<.6?1:i<.55?2:3;if(n<.7)return o;let s=0,c=(n-.7)/.3;for(let e=0;e<a.length;e++)if(s+=a[e].share,c<=s)return e;return 0}function ne(e,t,n,r){let i=t.size,a=F(I(n,r,e.seed??W.seed)),o=Math.round(i*i*e.peak),s=[];for(let e=0;e<o;e++){let e=t.x0+a()*i,n=t.z0+a()*i,r=a(),o=1+Math.floor(a()*4),c=a()*j,l=a(),u=a();if(r>=ee(e,n)*V(t,t.f,e,n))continue;let d=te(e,n,u);for(let t=0;t<o;t++){let t=a()*j,r=a()*.14;s.push({x:e+Math.cos(t)*r,z:n+Math.sin(t)*r,sp:d,angle:c+(a()-.5)*2.5,lean:.1+a()*.6,hs:Math.min(1,Math.max(0,l+(a()-.5)*.4)),size:a(),variant:a(),open:.6+.4*a()})}}let c=s.length,l=new Float32Array(c*3),u=new Uint8Array(c*8),d=new Uint32Array(256),f=1/0,p=-1/0;for(let e=0;e<c;e++){let n=s[e],r=B(t,n.x,n.z);r<f&&(f=r),r>p&&(p=r),l[e*3]=n.x,l[e*3+1]=r,l[e*3+2]=n.z;let i=Math.floor(e/Math.max(1,c)*255),a=e*8;u[a]=n.sp,u[a+1]=i,u[a+2]=P(n.angle),u[a+3]=N(n.open),u[a+4]=N(n.lean),u[a+5]=N(n.hs),u[a+6]=N(n.size),u[a+7]=N(n.variant),d[i]++}for(let e=1;e<256;e++)d[e]+=d[e-1];return{pos:l,u8:u,count:c,total:c,cum:d,minY:f,maxY:p}}var G=`
// 一張陰影貼圖的 2×2 雙線性；inside：0（貼圖外）..1
float mdwShadowTap(highp sampler2D map, mat4 M, vec4 P, vec3 wp, vec3 nLight, out float inside) {
    vec4 sc = M * vec4(wp + nLight * P.z, 1.0);
    vec3 ndc = sc.xyz / sc.w;
    vec2 uv = ndc.xy * 0.5 + 0.5;
    vec2 edge = min(uv, 1.0 - uv);
    inside = smoothstep(0.0, 0.08, min(edge.x, edge.y));
    if (inside <= 0.0) {
        return 1.0;
    }
    float d = ndc.z * 0.5 + 0.5 - P.w;
    float size = P.y;
    vec2 st = uv * size - 0.5;
    vec2 f = fract(st);
    ivec2 i0 = ivec2(floor(st));
    ivec2 maxI = ivec2(int(size) - 1);
    float a = step(d, texelFetch(map, clamp(i0, ivec2(0), maxI), 0).r);
    float b = step(d, texelFetch(map, clamp(i0 + ivec2(1, 0), ivec2(0), maxI), 0).r);
    float c = step(d, texelFetch(map, clamp(i0 + ivec2(0, 1), ivec2(0), maxI), 0).r);
    float e = step(d, texelFetch(map, clamp(i0 + ivec2(1, 1), ivec2(0), maxI), 0).r);
    return mix(mix(a, b, f.x), mix(c, e, f.x), f.y);
}
// 近段在範圍內用近段；範圍外改讀遠段（總監加的兩段陰影，kit/shadow.js）
float mdwShadow(vec3 wp, vec3 nLight) {
    if (uShadowParams.x < 0.5) {
        return 1.0;
    }
    float in1;
    float s1 = mdwShadowTap(uShadowMap, uShadowMatrix, uShadowParams, wp, nLight, in1);
    if (in1 >= 1.0) return s1;
    float res = 1.0;
    if (uShadowParams2.x > 0.5) {
        float in2;
        float s2 = mdwShadowTap(uShadowMap2, uShadowMatrix2, uShadowParams2, wp, nLight, in2);
        res = mix(1.0, s2, in2);
    }
    return mix(res, s1, in1);
}
`,K=`
attribute vec3 aInstPos;
attribute vec4 aInstData;
attribute vec4 aInstShape;
attribute vec4 aInstGround;

uniform vec3 uViewerPos;
uniform vec4 uPusher;
uniform float uTime;
uniform vec4 uWind;
uniform vec4 uMdwGrass;
uniform vec4 uMdwGrass2;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vBlade;   // t, wet, tint, far
varying vec4 vBlade2;  // across, dead tip, variant, sheen
varying vec4 vGround;  // rgb ground albedo, a forest canopy

${m}
${w}

void main() {
    vec3 base = aInstPos;
    float rank = aInstData.y;
    float dist = length(base.xz - uViewerPos.xz);
    float lod = clamp(pow(uMdwGrass.x / max(dist, 0.001), uMdwGrass2.y), 0.0, 1.0);
    float keep = clamp((lod - rank) / max(0.25 * lod, 0.001), 0.0, 1.0);
    float R = uMdwGrass.y;
    float edge = 1.0 - smoothstep(R * 0.72, R, dist);
    float widthComp = clamp(inversesqrt(max(lod, 0.04)), 1.0, 5.0);
    float h2 = hash12(base.xz * 3.17);
    float h3 = hash12(base.zx * 5.31 + 7.7);

    float height = uMdwGrass.z * aInstShape.y * 1.6 * mix(0.9, 1.1, h2) * keep * edge;
    float width = uMdwGrass.w * mix(0.7, 1.3, h3) * widthComp * mix(1.0, 1.5, aInstData.w);

    float angle = aInstData.z * 6.2831853;
    vec2 facing = vec2(cos(angle), sin(angle));
    vec2 side = vec2(-facing.y, facing.x);
    float t = position.y;
    float lean = aInstShape.x;
    float variant = aInstShape.w;

    // wind (kit/weather.js, wave 9C): local strength with the gust fronts rolling in from upwind, the small-scale gust
    // patches and travelling wave drift with the integrated wind direction; the flutter clock runs faster in strong wind
    vec2 wdir = uWind.xy;
    float wl = wthWind(base.xz);
    vec2 wf = wthField(base.xz, 1.0);
    float windAmt = wl * (0.25 + 0.75 * wf.x) * (0.55 + 0.45 * wf.y);
    float flutter = sin(uWthGust.w * (4.0 + h2 * 3.0) + aInstData.z * 40.0) * 0.06 * wl;

    vec2 bend = facing * mix(0.06, 0.7, lean) * mix(0.85, 1.2, aInstShape.y) + wdir * windAmt + side * flutter;
    // pushed aside by a low camera and by the character's legs
    vec2 away = base.xz - uViewerPos.xz;
    float push = (1.0 - smoothstep(0.25, 0.9, length(away))) * (1.0 - smoothstep(1.5, 2.5, uViewerPos.y - base.y));
    bend += away / max(length(away), 1e-3) * (push * 0.9);
    vec2 away2 = base.xz - uPusher.xz;
    float push2 = (1.0 - smoothstep(0.2, 0.55, length(away2))) * uPusher.w * (1.0 - smoothstep(0.6, 1.2, abs(uPusher.y - base.y)));
    bend += away2 / max(length(away2), 1e-3) * (push2 * 1.1);
    float bend2 = min(dot(bend, bend), 1.5);
    vec2 off = bend * (t * t * height);
    vec3 center = vec3(off.x, height * t * (1.0 - 0.3 * bend2 * t), off.y);
    vec3 tangent = normalize(vec3(2.0 * t * bend.x, 1.0 - 0.6 * bend2 * t, 2.0 * t * bend.y));
    float tw = (variant - 0.5) * 1.8 * t;
    vec2 s2 = side * cos(tw) + facing * sin(tw);
    vec3 sideDir = vec3(s2.x, 0.0, s2.y);
    vec3 worldPos = base + center + sideDir * (position.x * width);

    vec3 normal = normalize(cross(tangent, sideDir));
    normal = normalize(normal + sideDir * (position.z * 0.7));
    float far = smoothstep(R * 0.3, R * 0.85, dist);
    normal = normalize(mix(normal, vec3(0.0, 1.0, 0.0), 0.25 + 0.75 * far));

    vWorldPos = worldPos;
    vNormal = normal;
    vBlade = vec4(t, aInstData.w, aInstData.x, far);
    // sheen bands (as kit/glsl.js windSheen), brighter inside a gust
    float sheen = smoothstep(0.45, 0.95, wf.x * 0.65 + wf.y * 0.35) * clamp(wl * 1.4, 0.0, 1.3);
    vBlade2 = vec4(position.z, aInstShape.z, variant, sheen);
    vGround = vec4(aInstGround.rgb * uMdwGrass2.x, aInstGround.a);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`,q=`
${m}
${p}
${c}
uniform vec4 uWind;
uniform float uTime;
${d}
${G}
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vBlade;
varying vec4 vBlade2;
varying vec4 vGround;

void main() {
    float t = vBlade.x;
    float wet = vBlade.y;
    float tint = vBlade.z;
    float far = vBlade.w;
    float s = vBlade2.x;
    float tipDead = vBlade2.y;
    float variant = vBlade2.z;
    float sheen = vBlade2.w;

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vNormal);
    if (dot(N, V) < 0.0) N = -N;
    vec3 L = uSunDir;

    // colour built on the ground turf under the blade: dark base, brighter tip (same palette as the terrain)
    vec3 g = vGround.rgb;
    float canopy = vGround.a;
    vec3 albedo = g * mix(0.42, 1.55, t) * mix(vec3(0.95, 1.0, 0.9), vec3(1.05, 1.0, 1.1), tint);
    albedo *= mix(0.82, 1.18, tint) * mix(vec3(1.0), vec3(0.8, 1.0, 0.72), smoothstep(0.6, 0.9, fract(tint * 7.31)));
    albedo *= grassPatchTint(vWorldPos.xz * 0.6);
    // wetland sedge: darker, olive
    albedo = mix(albedo, albedo * vec3(0.85, 0.9, 0.7), wet);
    // withered tips (summer: a few)
    float front = 1.0 - tipDead + 0.04 * sin(s * 4.0 + variant * 30.0);
    float wither = smoothstep(front - 0.05, front + 0.02, t) * step(0.01, tipDead);
    vec3 straw = mix(vec3(0.3, 0.24, 0.12), vec3(0.17, 0.14, 0.09), fract(tint * 3.7));
    albedo = mix(albedo, straw, wither);
    // midrib, faded out once the blade is a few pixels wide
    float fs = fwidth(s);
    float detail = 1.0 - smoothstep(0.15, 0.5, fs);
    float rib = 1.0 - smoothstep(0.0, 0.14 + fs, abs(s));
    albedo *= 1.0 + detail * 0.22 * rib;
    // gust bands
    albedo *= 1.0 + sheen * 0.25 * t * (1.0 - far);
    // far: becomes the ground turf colour (the blades shrink to nothing at the draw radius)
    albedo = mix(albedo, g, far * 0.85);

    float nl = dot(N, L);
    vec3 nLight = nl >= 0.0 ? N : -N;
    // under the forest canopy: mostly shade (also beyond the sun shadow map)
    float sunVis = mdwShadow(vWorldPos, nLight) * cloudShadow(vWorldPos) * (1.0 - 0.75 * canopy);
    // near: wrapped diffuse, deep canopy dark; far: the same lambert as the ground
    float diff = mix(clamp(nl * 0.6 + 0.4, 0.0, 1.0), max(nl, 0.0), far);
    float ao = mix(mix(0.35, 1.0, smoothstep(0.0, 0.9, t)), 1.0, far);
    float fwd = pow(clamp(dot(-V, L), 0.0, 1.0), 4.0) * smoothstep(0.1, 1.0, t) * 1.3 * (1.0 - far);
    float transl = clamp(-nl, 0.0, 1.0) * 0.3 * (1.0 - far);
    vec3 H = normalize(L + V);
    float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
    float spec = pow(max(dot(N, H), 0.0), 40.0) * (0.1 + 0.3 * fres) * t * (1.0 + sheen * 1.5) * (1.0 - far);

    vec3 col = albedo * (uSunColor * (diff * sunVis) + ambientLight(N) * ao);
    col += albedo * uSunColor * ((fwd + transl) * sunVis) * vec3(1.0, 1.06, 0.8);
    col += uSunColor * (spec * sunVis);
    vec3 lampC = albedo * townLampLight(vWorldPos, N);
    col += lampC;
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColor(col), 1.0);
}
`,re=`
attribute vec4 aPart;
attribute vec3 aInstPos;
attribute vec4 aInstData;
attribute vec4 aInstShape;
uniform vec3 uViewerPos;
uniform vec4 uPusher;
uniform float uTime;
uniform vec4 uWind;
uniform vec4 uMdwFlower;
uniform vec4 uMdwSpecies[4]; // x height, y petals (5/10/0), z head radius m, w cup (petal lift)
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vPart;
varying float vSpecies;
varying float vVar;
${m}
${w}
void main() {
    vec3 base = aInstPos;
    int sp = int(aInstData.x * 255.0 + 0.5);
    vec4 S = uMdwSpecies[sp];
    float dist = length(base.xz - uViewerPos.xz);
    float lod = clamp(pow(uMdwFlower.x / max(dist, 0.001), 1.5), 0.0, 1.0);
    float keep = clamp((lod - aInstData.y) / max(0.3 * lod, 0.001), 0.0, 1.0);
    float R = uMdwFlower.y;
    float edge = 1.0 - smoothstep(R * 0.7, R, dist);
    float grow = keep * edge;
    float H = S.x * mix(0.7, 1.3, aInstShape.y) * grow;
    float angle = aInstData.z * 6.2831853;
    vec2 facing = vec2(cos(angle), sin(angle));
    // stem bends: lean + wind + pushed by the character
    float wl = wthWind(base.xz); // kit/weather.js: local wind with the gust fronts
    vec2 wf = wthField(base.xz, 1.0);
    vec2 bend = facing * aInstShape.x * 0.35 + uWind.xy * wl * (0.2 + 0.6 * wf.x) * 0.5;
    bend += vec2(sin(uWthGust.w * 2.3 + aInstShape.w * 30.0), cos(uWthGust.w * 1.9 + aInstShape.w * 17.0)) * 0.03 * wl;
    vec2 away = base.xz - uPusher.xz;
    float push = (1.0 - smoothstep(0.2, 0.55, length(away))) * uPusher.w * (1.0 - smoothstep(0.6, 1.2, abs(uPusher.y - base.y)));
    bend += away / max(length(away), 1e-3) * push * 1.1;
    vec2 away2 = base.xz - uViewerPos.xz;
    bend += away2 / max(length(away2), 1e-3) * (1.0 - smoothstep(0.25, 0.8, length(away2))) * (1.0 - smoothstep(1.2, 2.0, uViewerPos.y - base.y)) * 0.8;
    float b2 = min(dot(bend, bend), 1.2);
    // stem top and its direction
    vec2 topOff = bend * H;
    vec3 top = vec3(topOff.x, H * (1.0 - 0.3 * b2), topOff.y);
    vec3 axis = normalize(vec3(bend.x * 1.6, 1.0, bend.y * 1.6));
    vec3 ref = abs(axis.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 U = normalize(cross(axis, ref));
    vec3 W = cross(axis, U);
    // rotate the head frame by the instance angle
    vec3 U2 = U * facing.x + W * facing.y;
    vec3 W2 = cross(axis, U2);
    float part = aPart.x;
    vec3 wp;
    vec3 n;
    float headR = S.z * uMdwFlower.z * mix(0.8, 1.25, aInstShape.z) * grow;
    if (part < 0.5) {
        // stem: thin ribbon along a quadratic curve
        float t = aPart.y;
        vec2 o = bend * (t * t * H);
        vec3 c = vec3(o.x, H * t * (1.0 - 0.3 * b2 * t), o.y);
        vec3 sd = vec3(-facing.y, 0.0, facing.x);
        wp = base + c + sd * (aPart.w * 0.0035 * mix(1.0, 3.0, smoothstep(6.0, 30.0, dist)));
        n = normalize(vec3(facing.x, 0.3, facing.y));
    } else if (part < 2.5 && part > 1.5) {
        // centre disc / ball: small dome on the stem top
        float a = aPart.z * 0.6283185;
        float r = aPart.y;
        float cr = headR * (sp == 3 ? 1.0 : 0.34);
        vec3 dir = U2 * cos(a) + W2 * sin(a);
        float dome = sp == 3 ? sqrt(max(1.0 - r * r, 0.0)) * 1.4 : sqrt(max(1.0 - r * r, 0.0)) * 0.35;
        wp = base + top + dir * (r * cr) + axis * (dome * cr);
        n = normalize(axis * 0.8 + dir * r);
    } else if (part > 2.5) {
        // leaf: a small blade near the stem foot
        float t = aPart.y;
        float a = aPart.z * 2.1 + angle;
        vec2 ld = vec2(cos(a), sin(a));
        float L = 0.09 * mix(0.7, 1.2, aInstShape.w) * grow;
        vec3 sd = vec3(-ld.y, 0.0, ld.x);
        wp = base + vec3(ld.x * t * L, (0.02 + 0.1 * t - 0.06 * t * t) * grow, ld.y * t * L) + sd * (aPart.w * 0.012 * sin(3.14159 * min(t * 1.2, 1.0)) * grow);
        n = normalize(vec3(0.0, 1.0, 0.0) + sd * aPart.w * 0.3);
    } else {
        // petal: rays around the centre; species with 5 petals collapse the odd ones
        float idx = aPart.z;
        float np = S.y;
        float alive = np > 7.5 ? 1.0 : (mod(idx, 2.0) < 0.5 ? 1.0 : 0.0);
        alive *= step(0.5, np);
        float a = idx * 0.6283185 + aInstShape.w * 0.5;
        vec3 dir = U2 * cos(a) + W2 * sin(a);
        float t = aPart.y;
        float wid = np > 7.5 ? 0.32 : 0.62;
        vec3 sd = cross(axis, dir);
        float open = aInstData.w;
        float lift = S.w * (1.0 - 0.5 * open) * t;
        float rr = headR * (0.3 + 0.7 * t);
        wp = base + top + dir * rr + axis * (lift * headR + 0.002) + sd * (aPart.w * wid * headR * sin(3.14159 * clamp(t * 0.9 + 0.1, 0.0, 1.0)) * 0.55);
        wp = mix(base + top, wp, alive);
        n = normalize(axis + dir * (S.w * 0.6 - 0.1 * t));
    }
    vWorldPos = wp;
    vNormal = n;
    vPart = aPart;
    vSpecies = float(sp);
    vVar = aInstShape.w;
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}
`,ie=`
${m}
${p}
${c}
uniform vec4 uWind;
uniform float uTime;
${d}
${G}
uniform vec3 uMdwPetal[4];
uniform vec3 uMdwCentre[4];
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vPart;
varying float vSpecies;
varying float vVar;
void main() {
    int sp = int(vSpecies + 0.5);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vNormal);
    if (dot(N, V) < 0.0) N = -N;
    vec3 L = uSunDir;
    float part = vPart.x;
    vec3 alb;
    float glow = 0.0;
    if (part < 0.5 || part > 2.5) {
        alb = mix(vec3(0.03, 0.06, 0.015), vec3(0.07, 0.12, 0.03), vPart.y);
    } else if (part < 1.5) {
        vec3 pc = uMdwPetal[sp] * mix(0.85, 1.1, vVar);
        // base of the petal a little darker / tinted, veins faint
        alb = pc * mix(0.75, 1.0, smoothstep(0.0, 0.4, vPart.y));
        glow = 0.35;
    } else {
        alb = uMdwCentre[sp] * mix(0.8, 1.15, hash12(floor(vWorldPos.xz * 400.0)));
        glow = sp == 3 ? 0.3 : 0.1;
    }
    float nl = dot(N, L);
    float diff = clamp(nl * 0.6 + 0.4, 0.0, 1.0);
    float sunVis = mdwShadow(vWorldPos, nl >= 0.0 ? N : -N) * cloudShadow(vWorldPos);
    float back = clamp(-nl, 0.0, 1.0) + pow(clamp(dot(-V, L), 0.0, 1.0), 3.0);
    vec3 col = alb * (uSunColor * diff * sunVis + ambientLight(N));
    col += alb * uSunColor * back * glow * sunVis;
    col += alb * townLampLight(vWorldPos, N);
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColor(col), 1.0);
}
`,J=1.6,ae=1.5,Y={low:{density:70,radius:55,near:5,flowerRadius:26,flowerNear:7,cover:0,coverRadius:0},medium:{density:120,radius:70,near:6.5,flowerRadius:36,flowerNear:9,cover:260,coverRadius:16},high:{density:160,radius:90,near:8,flowerRadius:48,flowerNear:11,cover:320,coverRadius:22},ultra:{density:210,radius:110,near:10,flowerRadius:60,flowerNear:13,cover:400,coverRadius:28}};function oe(e){if(!e)return`medium`;if(typeof e==`string`)return Y[e]?e:`medium`;let t=e.aoRays??20;return t<=10?`low`:t<=20?`medium`:t<=24?`high`:`ultra`}function X(e){let t=[],n=[];for(let n=0;n<e;n++){let r=n/e,i=(1-r)**.6*.5;t.push(-i,r,-1,i,r,1)}t.push(0,1,0);for(let t=0;t<e-1;t++){let e=t*2;n.push(e,e+1,e+3,e,e+3,e+2)}let r=(e-1)*2;return n.push(r,r+1,e*2),{attrs:{position:new i(t,3)},index:new f(n,1)}}function Z({stemSegs:e,petals:t,petalRows:n,centre:r,leaves:a}){let o=[],s=[],c=[],l=0,u=(e,t,n,r)=>(o.push(0,0,0),s.push(e,t,n,r),l++),d=null;for(let t=0;t<=e;t++){let n=t/e,r=u(0,n,0,-1),i=u(0,n,0,1);d&&c.push(d[0],d[1],i,d[0],i,r),d=[r,i]}for(let e=0;e<10;e++){if(t===5&&e%2)continue;let r=null;for(let t=0;t<n;t++){let i=t/n,a=u(1,i,e,-1),o=u(1,i,e,1);r&&c.push(r[0],r[1],o,r[0],o,a),r=[a,o]}let i=u(1,1,e,0);c.push(r[0],r[1],i)}let p=u(2,0,0,0),m=[],h=[];for(let e=0;e<r;e++)m.push(u(2,.6,e*10/r,0));for(let e=0;e<r;e++)h.push(u(2,1,e*10/r,0));for(let e=0;e<r;e++){let t=(e+1)%r;c.push(p,m[e],m[t],m[e],h[e],h[t],m[e],h[t],m[t])}for(let e=0;e<a;e++){let t=u(3,0,e,0),n=u(3,.5,e,-1),r=u(3,.5,e,1),i=u(3,1,e,0);c.push(t,n,r,n,i,r)}return{attrs:{position:new i(o,3),aPart:new i(s,4)},index:new f(c,1)}}var Q=[{shape:[.42,10,.026,.12],petal:[.62,.62,.56],centre:[.55,.36,.03]},{shape:[.34,5,.017,.55],petal:[.62,.42,.02],centre:[.4,.3,.02]},{shape:[.38,5,.02,.3],petal:[.16,.12,.5],centre:[.5,.5,.45]},{shape:[.2,0,.012,0],petal:[.5,.16,.3],centre:[.46,.14,.27]}],$=class{constructor(e){Object.assign(this,e),this.chunks=new Map,this.drawn=0}lodFactor(e){return e<=this.near?1:(this.near/e)**+this.lodExp}_dist(e,t,n,r){let i=this.size,a=Math.max(e-n,0,n-(e+i)),o=Math.max(t-r,0,r-(t+i));return Math.hypot(a,o)}_template(e){for(let t of this.templates)if(e<=t.maxDist)return t;return this.templates[this.templates.length-1]}_applyTemplate(e,t){for(let[n,r]of Object.entries(t.attrs))e.setAttribute(n,r);e.setIndex(t.index)}_build(t,n,r){let i=this.gridFor(t,n);if(i.empty)return{cx:t,cz:n,x0:t*this.size,z0:n*this.size,empty:!0};let c=this.fill(i,t,n,r);if(c.count===0)return{cx:t,cz:n,x0:t*this.size,z0:n*this.size,empty:!0,built:c.built,total:c.total};let l=new o,u=this.templates[0];this._applyTemplate(l,u),this.attach(l,c),l.instanceCount=0;let d=this.size,f=c.minY,p=c.maxY,m=new _(t*d+d/2,(f+p)/2+.4,n*d+d/2),h=Math.hypot(d/2+1,(p-f)/2+1,d/2+1);l.boundingSphere=new e(m,h),l.boundingBox=new a().setFromCenterAndSize(m,new _(h*2,h*2,h*2));let g=new s(l,this.material);return g.matrixAutoUpdate=!1,g.visible=!1,g.name=this.name,this.group.add(g),{cx:t,cz:n,x0:t*d,z0:n*d,mesh:g,geo:l,tpl:u,cum:c.cum,built:c.built,total:c.total,count:c.count}}_destroy(e){if(e.mesh){this.group.remove(e.mesh);for(let t of Object.keys(e.tpl.attrs))e.geo.deleteAttribute(t);e.geo.setIndex(null),e.geo.dispose()}}_need(e,t){let n=Math.min(255,Math.ceil((this.lodFactor(t)+1/255)*255));return e.cum[n]}_show(e,t){if(!e.mesh)return 0;let n=t>=this.radius?0:this._need(e,t);e.geo.instanceCount=n,e.mesh.visible=this.visible&&n>0;let r=this._template(t);return r!==e.tpl&&(this._applyTemplate(e.geo,r),e.tpl=r),e.mesh.visible?n:0}update(e,t){let n=this.size,r=this.radius,i=e.x,a=e.z,o=0,s=0;for(let[e,c]of this.chunks){let l=this._dist(c.x0,c.z0,i,a);if(l>r+n){this._destroy(c),this.chunks.delete(e);continue}let u=c;this.growable&&!u.empty&&u.built<u.total&&this.lodFactor(l)*u.total>u.built&&(s===0||performance.now()<t)&&(this._destroy(u),u=this._build(u.cx,u.cz,l),this.chunks.set(e,u),s++),o+=this._show(u,l)}let c=[];for(let e=Math.floor((a-r)/n);e<=Math.floor((a+r)/n);e++)for(let t=Math.floor((i-r)/n);t<=Math.floor((i+r)/n);t++){let o=`${t},${e}`;if(this.chunks.has(o))continue;let s=this._dist(t*n,e*n,i,a);s<r&&c.push({cx:t,cz:e,d:s,key:o})}c.sort((e,t)=>e.d-t.d);let l=0;for(;l<c.length&&!(s>0&&performance.now()>t);l++){let e=c[l],t=this._build(e.cx,e.cz,e.d);this.chunks.set(e.key,t),o+=this._show(t,e.d),s++}return this.drawn=o,this.pending=c.length-l,s}dispose(){for(let e of this.chunks.values())this._destroy(e);this.chunks.clear()}};function se({scene:e,shadow:i,quality:a,map:o,budgetMs:c=3,flowers:d=!0,grass:f=null,grid:p=void 0,...m}={}){let S=f?{...H,...f}:H,C={height:.15,width:.011,...S.cover},w=oe(a),T={...Y[w],...m},E=new l;E.name=`平原草花`,e.add(E);let D=new Map,O=(e,t)=>{let n=`${e},${t}`,r=D.get(n);return r||D.set(n,r=z(o,e,t,16,p)),r},k=new u({uniforms:{...g,uCloudShadow:h,uMdwGrass:{value:new b(T.near,T.radius,S.height,S.width)},uMdwGrass2:{value:new b(L,J,0,0)}},vertexShader:K,fragmentShader:q,side:2});k.name=`平原草`;let A={density:T.density,seed:S.seed,tufts:S.tufts,wither:S.wither},j=new $({name:`平原草`,group:E,size:16,radius:T.radius,near:T.near,lodExp:J,visible:!0,growable:!0,material:k,templates:[{maxDist:7,...X(5)},{maxDist:22,...X(3)},{maxDist:1/0,...X(1)}],gridFor:O,fill(e,t,n,r){let i=Math.round(256*A.density),a=r<=T.near?1:(T.near/r)**+J,o=Math.min(i,Math.max(256,Math.ceil(a*i*2)));return U(A,e,t,n,o)},attach(e,t){e.setAttribute(`aInstPos`,new y(t.pos,3));let n=new v(t.u8,12,1);e.setAttribute(`aInstData`,new r(n,4,0,!0)),e.setAttribute(`aInstShape`,new r(n,4,4,!0)),e.setAttribute(`aInstGround`,new r(n,4,8,!0))}}),M=null,N=null,P=new Map;if(T.cover>0){N=new u({uniforms:{...g,uCloudShadow:h,uMdwGrass:{value:new b(3,T.coverRadius,C.height,C.width)},uMdwGrass2:{value:new b(L,J,0,0)}},vertexShader:K,fragmentShader:q,side:2}),N.name=`短草皮`;let e={density:T.cover,seed:245991,tufts:{loose:1,blades:[1,1],radius:[0,0]}};M=new $({name:`短草皮`,group:E,size:8,radius:T.coverRadius,near:3,lodExp:J,visible:!0,growable:!0,material:N,templates:[{maxDist:5,...X(2)},{maxDist:1/0,...X(1)}],gridFor(e,t){let n=`${e},${t}`,r=P.get(n);return r||P.set(n,r=z(o,e,t,8,p)),r},fill(t,n,r,i){let a=Math.round(64*e.density),o=i<=3?1:(3/i)**J,s=Math.min(a,Math.max(256,Math.ceil(o*a*2)));return U(e,t,n,r,s)},attach:(e,t)=>j.attach(e,t)})}let F=null,I=null;d&&(I=new u({uniforms:{...g,uCloudShadow:h,uMdwFlower:{value:new b(T.flowerNear,T.flowerRadius,2.1,0)},uMdwSpecies:{value:Q.map(e=>new b(...e.shape))},uMdwPetal:{value:Q.map(e=>new _(...e.petal))},uMdwCentre:{value:Q.map(e=>new _(...e.centre))}},vertexShader:re,fragmentShader:ie,side:2}),I.name=`野花`,F=new $({name:`野花`,group:E,size:16,radius:T.flowerRadius,near:T.flowerNear,lodExp:ae,visible:!0,growable:!1,material:I,templates:[{maxDist:9,...Z({stemSegs:3,petals:10,petalRows:2,centre:8,leaves:2})},{maxDist:1/0,...Z({stemSegs:1,petals:5,petalRows:1,centre:5,leaves:0})}],gridFor:O,fill:(e,t,n)=>ne(W,e,t,n),attach(e,t){e.setAttribute(`aInstPos`,new y(t.pos,3));let n=new v(t.u8,8,1);e.setAttribute(`aInstData`,new r(n,4,0,!0)),e.setAttribute(`aInstShape`,new r(n,4,4,!0))}})),x(`meadow`,()=>{let e=new n;return e.setAttribute(`position`,new t(new Float32Array(9),3)),{objects:[k,N,I].filter(Boolean).map(t=>{let n=new s(e,t);return n.frustumCulled=!1,n}),dispose:()=>e.dispose()}});let R=new _,B=0;return{group:E,grass:j,cover:M,flowers:F,quality:w,update(e,t){let n=performance.now();R.copy(e),t?g.uPusher.value.set(t.x,t.y,t.z,1):g.uPusher.value.w=0;let r=n+c;if(j.update(R,r),M?.update(R,r),F?.update(R,r),P.size>200)for(let[e,t]of P)Math.hypot(t.x0+4-R.x,t.z0+4-R.z)>T.coverRadius+16&&P.delete(e);if(D.size>400){let e=T.radius+32;for(let[t,n]of D)Math.hypot(n.x0+8-R.x,n.z0+8-R.z)>e&&D.delete(t)}return B=performance.now()-n,this.pending()},pending(){return(j.pending||0)+(F?.pending||0)+(M?.pending||0)},setVisible(e){E.visible=e},stats(){let e=0,t=0;for(let t of j.chunks.values())t.mesh&&e++;if(F)for(let e of F.chunks.values())e.mesh&&t++;return{quality:w,grass:j.drawn,grassChunks:e,cover:M?.drawn??0,flowers:F?.drawn??0,flowerChunks:t,grids:D.size,updateMs:Math.round(B*100)/100,radius:T.radius}},dispose(){j.dispose(),M?.dispose(),N?.dispose(),F?.dispose(),k.dispose(),I?.dispose(),e.remove(E),D.clear()}}}export{se as t};