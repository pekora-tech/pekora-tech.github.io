import{d as e,p as t}from"./floor1-BZY-nQff.js";import{Da as n,G as r,K as i,On as a,Qt as o,V as s,bn as c,br as l,c as u,cn as d,ga as f,n as p,no as m,o as h,s as g,t as _,u as v,vo as y,xn as b,yn as x,yo as S}from"./terrain-B-B8cFWt.js";import{t as C}from"./weather-BD-okAN1.js";import{t as w}from"./index-Df4OQQOw.js";import{t as T}from"./trees-DYI8jy88.js";var E=e=>e-Math.floor(e);function D(e,t){let n=E(e*.1031),r=E(t*.1031),i=E(e*.1031),a=n*(r+33.33)+r*(i+33.33)+i*(n+33.33);return n+=a,r+=a,i+=a,E((n+r)*i)}function O(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=i*i*(3-2*i),s=a*a*(3-2*a),c=D(n,r),l=D(n+1,r),u=D(n,r+1),d=D(n+1,r+1),f=c+(l-c)*o;return f+(u+(d-u)*o-f)*s}function k(e,t,n){let r=0,i=.5,a=0;for(let o=0;o<n;o++){r+=i*O(e,t),a+=i;let n=1.6*e-1.2*t+3.1,o=1.2*e+1.6*t-1.7;e=n,t=o,i*=.5}return r/a}var A=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function j(e,t,n=[0,0,0],r=null){let i=k(e*.0019+3,t*.0019+3,4),a=k(e*.011+1.7,t*.011+1.7,3),o=A(.38,.66,i),s=r?.062*r[0]:.062,c=r?.105*r[1]:.105,l=r?.026*r[2]:.026,u=s+(.098-s)*o,d=c+(.122-c)*o,f=l+(.035-l)*o,p=A(.6,.82,a)*.5;u+=(.15-u)*p,d+=(.135-d)*p,f+=(.068-f)*p;let m=.86+.24*O(e*.09,t*.09);return n[0]=u*m,n[1]=d*m,n[2]=f*m,n}var M=Math.PI*2,N=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},P=e=>Math.round(Math.min(1,Math.max(0,e))*255),F=e=>Math.floor((e/M%1+1)%1*256)&255;function I(e){return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var L=(e,t,n)=>(Math.imul(e,668265261)^Math.imul(t,374761393)^n)>>>0,R=.25,z={wallClear:[4,26],settlementClear:10,forestGrass:.08,forestHeight:.6,wetHeight:1.5};function ee(e,n,r,i,{step:a=2,rules:o=z,tint:s=null,tintG:c=null,adjust:l=null}={}){let u=Math.round(i/a),d=(u+1)*(u+1),f=n*i,p=r*i,m=new Float32Array(d),h=new Float32Array(d),g=new Float32Array(d),_=new Float32Array(d),v=new Float32Array(d),y=new Float32Array(d),b=new Float32Array(d*3),x=e.FLOOR1,S=x?.town?.wallR??420,C=x?.sites?Object.values(x.sites):[],w={},T=[0,0,0],E={dens:0,tall:0,flower:0},D=0;for(let n=0;n<=u;n++)for(let r=0;r<=u;r++){let i=n*(u+1)+r,d=f+r*a,x=p+n*a;e.sample(d,x,w),m[i]=w.h;let O=Math.hypot(d,x),k=N(S+o.wallClear[0],S+o.wallClear[1],O);for(let e of C){let t=Math.hypot(d-e.x,x-e.z);k*=N(e.r+o.settlementClear*.4,e.r+o.settlementClear,t)}w.rim!==void 0&&(k*=N(1,6,w.rim));let A=-w.water;k*=N(.2,.45,A),k*=1-N(.12,.55,w.road),k*=1-N(.32,.5,w.rock);let M=N(.15,.6,w.forest);k*=1-M*(1-o.forestGrass);let P=(1-M*(1-o.forestHeight))*(1-.5*N(0,.5,w.road))*(.75+.25*N(.45,1.5,A));P*=1+(o.wetHeight-1)*w.wet,P*=.8+.5*N(.45,.75,t(d*.04+11.3,x*.04-4.1,211));let F=w.field||0,I=F>0&&w.crop===4,L=1;if(F>0&&(I?(P*=1-.6*F,k*=1-.45*F,L=1-.85*F):(k*=1-F,L=1-F)),l&&(E.dens=k,E.tall=P,E.flower=L,l(d,x,w,E),k=E.dens,P=E.tall,L=E.flower),h[i]=k,g[i]=P,_[i]=k*(1-M)*(1-w.wet)*(1-N(0,.3,w.road))*N(.6,1.5,A)*L,v[i]=w.wet,y[i]=M,j(d,x,T,c),s&&(T[0]*=s[0],T[1]*=s[1],T[2]*=s[2]),I){let e=t(d*.07,x*.07,151),n=F*.7;T[0]+=(.1+.03*e-T[0])*n,T[1]+=(.105+.012*e-T[1])*n,T[2]+=(.038+.01*e-T[2])*n}if(w.wet>0){let e=t(d*.6,x*.6,5),n=w.wet*.85;T[0]+=(.05+.06*e-T[0])*n,T[1]+=(.07+.03*e-T[1])*n,T[2]+=(.025+.02*e-T[2])*n}M>0&&(T[0]+=(.045-T[0])*M*.6,T[1]+=(.06-T[1])*M*.6,T[2]+=(.02-T[2])*M*.6),b[i*3]=T[0],b[i*3+1]=T[1],b[i*3+2]=T[2],D=Math.max(D,k)}for(let e=0;e<=u;e++)for(let t=0;t<=u;t++){let n=e*(u+1)+t,r=Math.max(0,t-1),i=Math.min(u,t+1),o=Math.max(0,e-1),s=Math.min(u,e+1),c=(m[e*(u+1)+i]-m[e*(u+1)+r])/((i-r)*a),l=(m[s*(u+1)+t]-m[o*(u+1)+t])/((s-o)*a),d=N(.66,.8,1/Math.hypot(c,1,l));h[n]*=d,_[n]*=d}return{x0:f,z0:p,n:u,step:a,size:i,h:m,g:h,t:g,f:_,w:v,fo:y,c:b,empty:D<.01}}function te(e,t,n){let{n:r,step:i,h:a}=e,o=Math.min(r-1e-4,Math.max(0,(t-e.x0)/i)),s=Math.min(r-1e-4,Math.max(0,(n-e.z0)/i)),c=Math.floor(o),l=Math.floor(s),u=o-c,d=s-l,f=r+1,p=a[l*f+c],m=a[l*f+c+1],h=a[(l+1)*f+c],g=a[(l+1)*f+c+1];return u+d<=1?p+(m-p)*u+(h-p)*d:g+(h-g)*(1-u)+(m-g)*(1-d)}function B(e,t,n,r,i=1,a=0){let{n:o,step:s}=e,c=Math.min(o-1e-4,Math.max(0,(n-e.x0)/s)),l=Math.min(o-1e-4,Math.max(0,(r-e.z0)/s)),u=Math.floor(c),d=Math.floor(l),f=c-u,p=l-d,m=o+1,h=t[(d*m+u)*i+a],g=t[(d*m+u+1)*i+a],_=t[((d+1)*m+u)*i+a],v=t[((d+1)*m+u+1)*i+a];return(h+(g-h)*f)*(1-p)+(_+(v-_)*f)*p}var V={height:.36,width:.019,seed:5902110,tufts:{loose:.45,blades:[5,14],radius:[.03,.1]}};function ne(t,n,r,i,a){let o=n.size,s=Math.round(o*o*t.density);a=Math.min(a,s);let c=I(L(r,i,t.seed??V.seed)),l=t.tufts??V.tufts,u=t.wither??null,d=new Float32Array(a*3),f=new Uint8Array(a*12),p=new Uint32Array(256),m=0,h=1/0,g=-1/0,_=0,v=0,y=0,b=0,x=0,S=0;for(let t=0;t<a;t++){_===0&&c()>=l.loose&&(v=n.x0+c()*o,y=n.z0+c()*o,b=l.radius[0]+c()*(l.radius[1]-l.radius[0]),x=c(),S=c(),_=Math.min(s-t,l.blades[0]+Math.floor(c()*(l.blades[1]-l.blades[0]+1))));let r,i,a,C,w,T;if(_>0){_--;let e=c()*M,t=Math.sqrt(c());r=v+Math.cos(e)*t*b,i=y+Math.sin(e)*t*b,a=S,C=e+(c()-.5)*.9,w=.1+.9*t*(.55+.45*c()),T=x*.55+c()*.3+(1-t)*.15}else r=n.x0+c()*o,i=n.z0+c()*o,a=c(),C=c()*M,w=c()*.7,T=c()*.45;let E=c(),D=c(),O=B(n,n.g,r,i);if(a>=O)continue;let k=te(n,r,i);k<h&&(h=k),k>g&&(g=k);let A=B(n,n.t,r,i),j=Math.floor(t/s*255);d[m*3]=r,d[m*3+1]=k,d[m*3+2]=i;let N=m*12;f[N]=P(e(Math.floor(r*3.1),Math.floor(i*3.1),7)),f[N+1]=j,f[N+2]=F(C),f[N+3]=P(B(n,n.w,r,i)),f[N+4]=P(w),f[N+5]=P((.45+.85*Math.min(1,T))*A/1.6),f[N+6]=P(u?E<u.share?u.len[0]+E/u.share*(u.len[1]-u.len[0]):0:E<.25?.05+E*1.4:0),f[N+7]=P(D),f[N+8]=P(B(n,n.c,r,i,3,0)/R),f[N+9]=P(B(n,n.c,r,i,3,1)/R),f[N+10]=P(B(n,n.c,r,i,3,2)/R),f[N+11]=P(B(n,n.fo,r,i)),p[j]++,m++}for(let e=1;e<256;e++)p[e]+=p[e-1];return{pos:d.subarray(0,m*3),u8:f.subarray(0,m*12),count:m,total:s,built:a,cum:p,minY:h,maxY:g}}var H={species:[{name:`白瓣黃心（菊型）`,height:.42,share:.34},{name:`金黃小杯（毛茛型）`,height:.34,share:.3},{name:`藍紫星（風鈴型）`,height:.38,share:.2},{name:`粉紅球（三葉草型）`,height:.2,share:.16}],peak:3,seed:8327397};function U(e,n){let r=t(e*.025-5.1,n*.025+2.7,301),i=t(e*.17+1.3,n*.17,303);return Math.max(N(.36,.64,r)*N(.3,.6,i),.05)}function re(e,n,r){let i=t(e*.03+7.7,n*.03-1.9,307),a=t(e*.05-3.3,n*.05+8.1,309),o=H.species,s=i<.36?0:i<.6?1:a<.55?2:3;if(r<.7)return s;let c=0,l=(r-.7)/.3;for(let e=0;e<o.length;e++)if(c+=o[e].share,l<=c)return e;return 0}function ie(e,t,n,r){let i=t.size,a=I(L(n,r,e.seed??H.seed)),o=Math.round(i*i*e.peak),s=[];for(let e=0;e<o;e++){let e=t.x0+a()*i,n=t.z0+a()*i,r=a(),o=1+Math.floor(a()*4),c=a()*M,l=a(),u=a();if(r>=U(e,n)*B(t,t.f,e,n))continue;let d=re(e,n,u);for(let t=0;t<o;t++){let t=a()*M,r=a()*.14;s.push({x:e+Math.cos(t)*r,z:n+Math.sin(t)*r,sp:d,angle:c+(a()-.5)*2.5,lean:.1+a()*.6,hs:Math.min(1,Math.max(0,l+(a()-.5)*.4)),size:a(),variant:a(),open:.6+.4*a()})}}let c=s.length,l=new Float32Array(c*3),u=new Uint8Array(c*8),d=new Uint32Array(256),f=1/0,p=-1/0;for(let e=0;e<c;e++){let n=s[e],r=te(t,n.x,n.z);r<f&&(f=r),r>p&&(p=r),l[e*3]=n.x,l[e*3+1]=r,l[e*3+2]=n.z;let i=Math.floor(e/Math.max(1,c)*255),a=e*8;u[a]=n.sp,u[a+1]=i,u[a+2]=F(n.angle),u[a+3]=P(n.open),u[a+4]=P(n.lean),u[a+5]=P(n.hs),u[a+6]=P(n.size),u[a+7]=P(n.variant),d[i]++}for(let e=1;e<256;e++)d[e]+=d[e-1];return{pos:l,u8:u,count:c,total:c,cum:d,minY:f,maxY:p}}var W=`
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
`,G=`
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
varying vec4 vBlade;
varying vec4 vBlade2;
varying vec4 vGround;

${g}
${C}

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

    vec2 wdir = uWind.xy;
    float wl = wthWind(base.xz);
    vec2 wf = wthField(base.xz, 1.0);
    float windAmt = wl * (0.25 + 0.75 * wf.x) * (0.55 + 0.45 * wf.y);
    float flutter = sin(uWthGust.w * (4.0 + h2 * 3.0) + aInstData.z * 40.0) * 0.06 * wl;

    vec2 bend = facing * mix(0.06, 0.7, lean) * mix(0.85, 1.2, aInstShape.y) + wdir * windAmt + side * flutter;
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
    float sheen = smoothstep(0.45, 0.95, wf.x * 0.65 + wf.y * 0.35) * clamp(wl * 1.4, 0.0, 1.3);
    vBlade2 = vec4(position.z, aInstShape.z, variant, sheen);
    vGround = vec4(aInstGround.rgb * uMdwGrass2.x, aInstGround.a);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`,K=`
${g}
${h}
${u}
uniform vec4 uWind;
uniform float uTime;
${p}
${W}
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

    vec3 g = vGround.rgb;
    float canopy = vGround.a;
    vec3 albedo = g * mix(0.42, 1.55, t) * mix(vec3(0.95, 1.0, 0.9), vec3(1.05, 1.0, 1.1), tint);
    albedo *= mix(0.82, 1.18, tint) * mix(vec3(1.0), vec3(0.8, 1.0, 0.72), smoothstep(0.6, 0.9, fract(tint * 7.31)));
    albedo *= grassPatchTint(vWorldPos.xz * 0.6);
    albedo = mix(albedo, albedo * vec3(0.85, 0.9, 0.7), wet);
    float front = 1.0 - tipDead + 0.04 * sin(s * 4.0 + variant * 30.0);
    float wither = smoothstep(front - 0.05, front + 0.02, t) * step(0.01, tipDead);
    vec3 straw = mix(vec3(0.3, 0.24, 0.12), vec3(0.17, 0.14, 0.09), fract(tint * 3.7));
    albedo = mix(albedo, straw, wither);
    float fs = fwidth(s);
    float detail = 1.0 - smoothstep(0.15, 0.5, fs);
    float rib = 1.0 - smoothstep(0.0, 0.14 + fs, abs(s));
    albedo *= 1.0 + detail * 0.22 * rib;
    albedo *= 1.0 + sheen * 0.25 * t * (1.0 - far);
    albedo = mix(albedo, g, far * 0.85);

    float nl = dot(N, L);
    vec3 nLight = nl >= 0.0 ? N : -N;
    float sunVis = mdwShadow(vWorldPos, nLight) * cloudShadow(vWorldPos) * (1.0 - 0.75 * canopy);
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
`,ae=`
attribute vec4 aPart;
attribute vec3 aInstPos;
attribute vec4 aInstData;
attribute vec4 aInstShape;
uniform vec3 uViewerPos;
uniform vec4 uPusher;
uniform float uTime;
uniform vec4 uWind;
uniform vec4 uMdwFlower;
uniform vec4 uMdwSpecies[4];
varying vec3 vWorldPos;
varying vec3 vNormal;
varying vec4 vPart;
varying float vSpecies;
varying float vVar;
${g}
${C}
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
    float wl = wthWind(base.xz);
    vec2 wf = wthField(base.xz, 1.0);
    vec2 bend = facing * aInstShape.x * 0.35 + uWind.xy * wl * (0.2 + 0.6 * wf.x) * 0.5;
    bend += vec2(sin(uWthGust.w * 2.3 + aInstShape.w * 30.0), cos(uWthGust.w * 1.9 + aInstShape.w * 17.0)) * 0.03 * wl;
    vec2 away = base.xz - uPusher.xz;
    float push = (1.0 - smoothstep(0.2, 0.55, length(away))) * uPusher.w * (1.0 - smoothstep(0.6, 1.2, abs(uPusher.y - base.y)));
    bend += away / max(length(away), 1e-3) * push * 1.1;
    vec2 away2 = base.xz - uViewerPos.xz;
    bend += away2 / max(length(away2), 1e-3) * (1.0 - smoothstep(0.25, 0.8, length(away2))) * (1.0 - smoothstep(1.2, 2.0, uViewerPos.y - base.y)) * 0.8;
    float b2 = min(dot(bend, bend), 1.2);
    vec2 topOff = bend * H;
    vec3 top = vec3(topOff.x, H * (1.0 - 0.3 * b2), topOff.y);
    vec3 axis = normalize(vec3(bend.x * 1.6, 1.0, bend.y * 1.6));
    vec3 ref = abs(axis.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 U = normalize(cross(axis, ref));
    vec3 W = cross(axis, U);
    vec3 U2 = U * facing.x + W * facing.y;
    vec3 W2 = cross(axis, U2);
    float part = aPart.x;
    vec3 wp;
    vec3 n;
    float headR = S.z * uMdwFlower.z * mix(0.8, 1.25, aInstShape.z) * grow;
    if (part < 0.5) {
        float t = aPart.y;
        vec2 o = bend * (t * t * H);
        vec3 c = vec3(o.x, H * t * (1.0 - 0.3 * b2 * t), o.y);
        vec3 sd = vec3(-facing.y, 0.0, facing.x);
        wp = base + c + sd * (aPart.w * 0.0035 * mix(1.0, 3.0, smoothstep(6.0, 30.0, dist)));
        n = normalize(vec3(facing.x, 0.3, facing.y));
    } else if (part < 2.5 && part > 1.5) {
        float a = aPart.z * 0.6283185;
        float r = aPart.y;
        float cr = headR * (sp == 3 ? 1.0 : 0.34);
        vec3 dir = U2 * cos(a) + W2 * sin(a);
        float dome = sp == 3 ? sqrt(max(1.0 - r * r, 0.0)) * 1.4 : sqrt(max(1.0 - r * r, 0.0)) * 0.35;
        wp = base + top + dir * (r * cr) + axis * (dome * cr);
        n = normalize(axis * 0.8 + dir * r);
    } else if (part > 2.5) {
        float t = aPart.y;
        float a = aPart.z * 2.1 + angle;
        vec2 ld = vec2(cos(a), sin(a));
        float L = 0.09 * mix(0.7, 1.2, aInstShape.w) * grow;
        vec3 sd = vec3(-ld.y, 0.0, ld.x);
        wp = base + vec3(ld.x * t * L, (0.02 + 0.1 * t - 0.06 * t * t) * grow, ld.y * t * L) + sd * (aPart.w * 0.012 * sin(3.14159 * min(t * 1.2, 1.0)) * grow);
        n = normalize(vec3(0.0, 1.0, 0.0) + sd * aPart.w * 0.3);
    } else {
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
`,oe=`
${g}
${h}
${u}
uniform vec4 uWind;
uniform float uTime;
${p}
${W}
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
`,q=1.6,se=1.5,ce={low:{density:70,radius:55,near:5,flowerRadius:26,flowerNear:7,cover:0,coverRadius:0},medium:{density:120,radius:70,near:6.5,flowerRadius:36,flowerNear:9,cover:260,coverRadius:16},high:{density:160,radius:90,near:8,flowerRadius:48,flowerNear:11,cover:320,coverRadius:22},ultra:{density:210,radius:110,near:10,flowerRadius:60,flowerNear:13,cover:400,coverRadius:28}};function le(e){if(!e)return`medium`;if(typeof e==`string`)return ce[e]?e:`medium`;let t=e.aoRays??20;return t<=10?`low`:t<=20?`medium`:t<=24?`high`:`ultra`}function J(e){let t=[],n=[];for(let n=0;n<e;n++){let r=n/e,i=(1-r)**.6*.5;t.push(-i,r,-1,i,r,1)}t.push(0,1,0);for(let t=0;t<e-1;t++){let e=t*2;n.push(e,e+1,e+3,e,e+3,e+2)}let r=(e-1)*2;return n.push(r,r+1,e*2),{attrs:{position:new o(t,3)},index:new m(n,1)}}function ue({stemSegs:e,petals:t,petalRows:n,centre:r,leaves:i}){let a=[],s=[],c=[],l=0,u=(e,t,n,r)=>(a.push(0,0,0),s.push(e,t,n,r),l++),d=null;for(let t=0;t<=e;t++){let n=t/e,r=u(0,n,0,-1),i=u(0,n,0,1);d&&c.push(d[0],d[1],i,d[0],i,r),d=[r,i]}for(let e=0;e<10;e++){if(t===5&&e%2)continue;let r=null;for(let t=0;t<n;t++){let i=t/n,a=u(1,i,e,-1),o=u(1,i,e,1);r&&c.push(r[0],r[1],o,r[0],o,a),r=[a,o]}let i=u(1,1,e,0);c.push(r[0],r[1],i)}let f=u(2,0,0,0),p=[],h=[];for(let e=0;e<r;e++)p.push(u(2,.6,e*10/r,0));for(let e=0;e<r;e++)h.push(u(2,1,e*10/r,0));for(let e=0;e<r;e++){let t=(e+1)%r;c.push(f,p[e],p[t],p[e],h[e],h[t],p[e],h[t],p[t])}for(let e=0;e<i;e++){let t=u(3,0,e,0),n=u(3,.5,e,-1),r=u(3,.5,e,1),i=u(3,1,e,0);c.push(t,n,r,n,i,r)}return{attrs:{position:new o(a,3),aPart:new o(s,4)},index:new m(c,1)}}var Y=[{shape:[.42,10,.026,.12],petal:[.62,.62,.56],centre:[.55,.36,.03]},{shape:[.34,5,.017,.55],petal:[.62,.42,.02],centre:[.4,.3,.02]},{shape:[.38,5,.02,.3],petal:[.16,.12,.5],centre:[.5,.5,.45]},{shape:[.2,0,.012,0],petal:[.5,.16,.3],centre:[.46,.14,.27]}],X=class{constructor(e){Object.assign(this,e),this.chunks=new Map,this.drawn=0}lodFactor(e){return e<=this.near?1:(this.near/e)**+this.lodExp}_dist(e,t,n,r){let i=this.size,a=Math.max(e-n,0,n-(e+i)),o=Math.max(t-r,0,r-(t+i));return Math.hypot(a,o)}_template(e){for(let t of this.templates)if(e<=t.maxDist)return t;return this.templates[this.templates.length-1]}_applyTemplate(e,t){for(let[n,r]of Object.entries(t.attrs))e.setAttribute(n,r);e.setIndex(t.index)}_build(e,t,r){let i=this.gridFor(e,t);if(i.empty)return{cx:e,cz:t,x0:e*this.size,z0:t*this.size,empty:!0};let a=this.fill(i,e,t,r);if(a.count===0)return{cx:e,cz:t,x0:e*this.size,z0:t*this.size,empty:!0,built:a.built,total:a.total};let o=new c,u=this.templates[0];this._applyTemplate(o,u),this.attach(o,a),o.instanceCount=0;let d=this.size,f=a.minY,p=a.maxY,m=new y(e*d+d/2,(f+p)/2+.4,t*d+d/2),h=Math.hypot(d/2+1,(p-f)/2+1,d/2+1);o.boundingSphere=new n(m,h),o.boundingBox=new s().setFromCenterAndSize(m,new y(h*2,h*2,h*2));let g=new l(o,this.material);return g.matrixAutoUpdate=!1,g.visible=!1,g.name=this.name,this.group.add(g),{cx:e,cz:t,x0:e*d,z0:t*d,mesh:g,geo:o,tpl:u,cum:a.cum,built:a.built,total:a.total,count:a.count}}_destroy(e){if(e.mesh){this.group.remove(e.mesh);for(let t of Object.keys(e.tpl.attrs))e.geo.deleteAttribute(t);e.geo.setIndex(null),e.geo.dispose()}}_need(e,t){let n=Math.min(255,Math.ceil((this.lodFactor(t)+1/255)*255));return e.cum[n]}_show(e,t){if(!e.mesh)return 0;let n=t>=this.radius?0:this._need(e,t);e.geo.instanceCount=n,e.mesh.visible=this.visible&&n>0;let r=this._template(t);return r!==e.tpl&&(this._applyTemplate(e.geo,r),e.tpl=r),e.mesh.visible?n:0}update(e,t){let n=this.size,r=this.radius,i=e.x,a=e.z,o=0,s=0;for(let[e,c]of this.chunks){let l=this._dist(c.x0,c.z0,i,a);if(l>r+n){this._destroy(c),this.chunks.delete(e);continue}let u=c;this.growable&&!u.empty&&u.built<u.total&&this.lodFactor(l)*u.total>u.built&&(s===0||performance.now()<t)&&(this._destroy(u),u=this._build(u.cx,u.cz,l),this.chunks.set(e,u),s++),o+=this._show(u,l)}let c=[];for(let e=Math.floor((a-r)/n);e<=Math.floor((a+r)/n);e++)for(let t=Math.floor((i-r)/n);t<=Math.floor((i+r)/n);t++){let o=`${t},${e}`;if(this.chunks.has(o))continue;let s=this._dist(t*n,e*n,i,a);s<r&&c.push({cx:t,cz:e,d:s,key:o})}c.sort((e,t)=>e.d-t.d);let l=0;for(;l<c.length&&!(s>0&&performance.now()>t);l++){let e=c[l],t=this._build(e.cx,e.cz,e.d);this.chunks.set(e.key,t),o+=this._show(t,e.d),s++}return this.drawn=o,this.pending=c.length-l,s}dispose(){for(let e of this.chunks.values())this._destroy(e);this.chunks.clear()}};function de({scene:e,shadow:t,quality:n,map:o,budgetMs:s=3,flowers:c=!0,grass:u=null,grid:p=void 0,...m}={}){let h=u?{...V,...u}:V,g={height:.15,width:.011,...h.cover},C=le(n),T={...ce[C],...m},E=new d;E.name=`平原草花`,e.add(E);let D=new Map,O=(e,t)=>{let n=`${e},${t}`,r=D.get(n);return r||D.set(n,r=ee(o,e,t,16,p)),r},k=new f({uniforms:{...v,uCloudShadow:_,uMdwGrass:{value:new S(T.near,T.radius,h.height,h.width)},uMdwGrass2:{value:new S(R,q,0,0)}},vertexShader:G,fragmentShader:K,side:2});k.name=`平原草`;let A={density:T.density,seed:h.seed,tufts:h.tufts,wither:h.wither},j=new X({name:`平原草`,group:E,size:16,radius:T.radius,near:T.near,lodExp:q,visible:!0,growable:!0,material:k,templates:[{maxDist:7,...J(5)},{maxDist:22,...J(3)},{maxDist:1/0,...J(1)}],gridFor:O,fill(e,t,n,r){let i=Math.round(256*A.density),a=r<=T.near?1:(T.near/r)**+q,o=Math.min(i,Math.max(256,Math.ceil(a*i*2)));return ne(A,e,t,n,o)},attach(e,t){e.setAttribute(`aInstPos`,new x(t.pos,3));let n=new b(t.u8,12,1);e.setAttribute(`aInstData`,new a(n,4,0,!0)),e.setAttribute(`aInstShape`,new a(n,4,4,!0)),e.setAttribute(`aInstGround`,new a(n,4,8,!0))}}),M=null,N=null,P=new Map;if(T.cover>0){N=new f({uniforms:{...v,uCloudShadow:_,uMdwGrass:{value:new S(3,T.coverRadius,g.height,g.width)},uMdwGrass2:{value:new S(R,q,0,0)}},vertexShader:G,fragmentShader:K,side:2}),N.name=`短草皮`;let e={density:T.cover,seed:245991,tufts:{loose:1,blades:[1,1],radius:[0,0]}};M=new X({name:`短草皮`,group:E,size:8,radius:T.coverRadius,near:3,lodExp:q,visible:!0,growable:!0,material:N,templates:[{maxDist:5,...J(2)},{maxDist:1/0,...J(1)}],gridFor(e,t){let n=`${e},${t}`,r=P.get(n);return r||P.set(n,r=ee(o,e,t,8,p)),r},fill(t,n,r,i){let a=Math.round(64*e.density),o=i<=3?1:(3/i)**q,s=Math.min(a,Math.max(256,Math.ceil(o*a*2)));return ne(e,t,n,r,s)},attach:(e,t)=>j.attach(e,t)})}let F=null,I=null;c&&(I=new f({uniforms:{...v,uCloudShadow:_,uMdwFlower:{value:new S(T.flowerNear,T.flowerRadius,2.1,0)},uMdwSpecies:{value:Y.map(e=>new S(...e.shape))},uMdwPetal:{value:Y.map(e=>new y(...e.petal))},uMdwCentre:{value:Y.map(e=>new y(...e.centre))}},vertexShader:ae,fragmentShader:oe,side:2}),I.name=`野花`,F=new X({name:`野花`,group:E,size:16,radius:T.flowerRadius,near:T.flowerNear,lodExp:se,visible:!0,growable:!1,material:I,templates:[{maxDist:9,...ue({stemSegs:3,petals:10,petalRows:2,centre:8,leaves:2})},{maxDist:1/0,...ue({stemSegs:1,petals:5,petalRows:1,centre:5,leaves:0})}],gridFor:O,fill:(e,t,n)=>ie(H,e,t,n),attach(e,t){e.setAttribute(`aInstPos`,new x(t.pos,3));let n=new b(t.u8,8,1);e.setAttribute(`aInstData`,new a(n,4,0,!0)),e.setAttribute(`aInstShape`,new a(n,4,4,!0))}})),w(`meadow`,()=>{let e=new i;return e.setAttribute(`position`,new r(new Float32Array(9),3)),{objects:[k,N,I].filter(Boolean).map(t=>{let n=new l(e,t);return n.frustumCulled=!1,n}),dispose:()=>e.dispose()}});let L=new y,z=0;return{group:E,grass:j,cover:M,flowers:F,quality:C,update(e,t){let n=performance.now();L.copy(e),t?v.uPusher.value.set(t.x,t.y,t.z,1):v.uPusher.value.w=0;let r=n+s;if(j.update(L,r),M?.update(L,r),F?.update(L,r),P.size>200)for(let[e,t]of P)Math.hypot(t.x0+4-L.x,t.z0+4-L.z)>T.coverRadius+16&&P.delete(e);if(D.size>400){let e=T.radius+32;for(let[t,n]of D)Math.hypot(n.x0+8-L.x,n.z0+8-L.z)>e&&D.delete(t)}return z=performance.now()-n,this.pending()},pending(){return(j.pending||0)+(F?.pending||0)+(M?.pending||0)},setVisible(e){E.visible=e},stats(){let e=0,t=0;for(let t of j.chunks.values())t.mesh&&e++;if(F)for(let e of F.chunks.values())e.mesh&&t++;return{quality:C,grass:j.drawn,grassChunks:e,cover:M?.drawn??0,flowers:F?.drawn??0,flowerChunks:t,grids:D.size,updateMs:Math.round(z*100)/100,radius:T.radius}},dispose(){j.dispose(),M?.dispose(),N?.dispose(),F?.dispose(),k.dispose(),I?.dispose(),e.remove(E),D.clear()}}}var Z={cell:20,near:400,kind:`beech`,shrubKind:`hazel`,heightPerR:2.05,understory:!0,understoryR:250,shrubR:220},Q=(e,t)=>`${e},${t}`;function fe(e,n,r,i,a){let o=t(n*7.31,r*3.17,91),s=t(n*2.13,r*5.71,93),c=(n+.15+.7*o)*i,l=(r+.15+.7*s)*i,u=!1;for(let t of e.FLOOR1.forests)Math.hypot(c-t.x,l-t.z)<t.r*1.4&&(u=!0);if(!u)return null;e.sample(c,l,a);let d=t(n*1.7+.5,r*1.3+.5,97);if(a.forest<.25||d>a.forest*1.05)return null;let f=i*(.42+.3*t(n*.9,r*.9,99));return{gx:n,gz:r,x:c,y:a.h,z:l,r:f,forest:a.forest}}function pe(e,n,r,i,a){let o=t(n*3.7+.3,r*6.1,113),s=t(n*5.3,r*2.9+.7,117),c=(n+.5+.5*(o-.5)+.5)*i,l=(r+.5+.5*(s-.5)+.5)*i,u=!1;for(let t of e.FLOOR1.forests)Math.hypot(c-t.x,l-t.z)<t.r*1.3&&(u=!0);return!u||(e.sample(c,l,a),a.forest<.5||t(n*2.3,r*1.9,119)>a.forest*.85)?null:{gx:n,gz:r,x:c,y:a.h,z:l,r:i*(.2+.12*t(n*1.1,r*1.3,121)),forest:a.forest}}function me(e,n,r,i,a){let o=t(n*4.1+.7,r*2.7,131),s=t(n*2.9,r*4.3+.3,133),c=(n+.2+.6*o)*i,l=(r+.2+.6*s)*i,u=!1;for(let t of e.FLOOR1.forests)Math.hypot(c-t.x,l-t.z)<t.r*1.4&&(u=!0);return!u||(e.sample(c,l,a),a.forest<.18||a.forest>.75)?null:{gx:n,gz:r,x:c,y:a.h,z:l,r:i*(.22+.14*t(n*1.9,r*.7,137)),forest:a.forest}}function he(e,n,r,i,a){let o=[];for(let s=0;s<6;s++){let c=t(n*5.3+s*1.7,r*3.1,141+s),l=t(n*3.7,r*5.9+s*2.3,147+s),u=(n+.05+.9*c)*i,d=(r+.05+.9*l)*i;e.sample(u,d,a),a.forest<.04||a.road>.01||a.forest>.8&&t(n*3.3+s*.7,r*2.7,157)>.22||o.push({x:u,y:a.h,z:d,h:2.6+3*t(n*2.1+s,r*1.3,151),k:s})}return o}var $=(e,t,n)=>((Math.imul(e,73856093)^Math.imul(t,19349663)^n)>>>0)%1e5;function ge(e,{cell:t=Z.cell}={}){let n=new Map,r=new Map,i={},a=(r,a)=>{let o=Q(r,a),s=n.get(o);return s===void 0&&n.set(o,s=fe(e,r,a,t,i)),s},o=new Map,s=(n,r)=>{let a=Q(n,r),s=o.get(a);return s===void 0&&o.set(a,s=me(e,n,r,t,i)),s},c=new Map,l=(n,r)=>{let a=Q(n,r),o=c.get(a);if(o===void 0){let s=!1,l=(n+.5)*t,u=(r+.5)*t;for(let t of e.FLOOR1.forests)Math.hypot(l-t.x,u-t.z)<t.r*1.45&&(s=!0);o=s?he(e,n,r,t,i):[],c.set(a,o)}return o},u=(n,a)=>{let o=Q(n,a),s=r.get(o);return s===void 0&&r.set(o,s=pe(e,n,a,t,i)),s};return{cell:t,near(n,r,i=Z.near,{sizeOf:o,kind:c=Z.kind,shrubKind:d=Z.shrubKind,understory:f=Z.understory,understoryR:p=Z.understoryR,shrubR:m=Z.shrubR}={}){let h=e.treeKindAt,g=(e,t,n)=>h&&h(e,t,n)||c,_=[],v=new Set,y=Math.floor((n-i)/t),b=Math.floor((n+i)/t),x=Math.floor((r-i)/t),S=Math.floor((r+i)/t),C=i*i,w=p*p;for(let e=x;e<=S;e++)for(let i=y;i<=b;i++){let c=a(i,e);if(c&&(c.x-n)**2+(c.z-r)**2<=C){let t=$(i,e,24301),n=g(c.x,c.z,c.y),r=o?o(n,t).height:24,a=Z.heightPerR*c.r*(.88+.12*Math.min(1,c.forest*1.4));_.push({kind:n,x:c.x,y:c.y-.15,z:c.z,seed:t,scale:a/r,rot:t*.618034%1*Math.PI*2,crown:Q(i,e)}),v.add(Q(i,e))}if(!f)continue;let p=s(i,e);if(p&&(p.x-n)**2+(p.z-r)**2<=C){let t=$(i,e,60830),n=g(p.x,p.z,p.y),r=o?o(n,t).height:24;_.push({kind:n,x:p.x,y:p.y-.1,z:p.z,seed:t,scale:p.r*2.4/r,rot:t*.7548777%1*Math.PI*2,edge:!0})}if(m>0){let a=(i+.5)*t,s=(e+.5)*t;if((a-n)**2+(s-r)**2<=m*m)for(let t of l(i,e)){let n=h?h(t.x,t.z,t.y,!0):null;if(n===`none`)continue;let r=n||d,a=$(i,e,23296+t.k),s=o?o(r,a).height:4;_.push({kind:r,x:t.x,y:t.y-.05,z:t.z,seed:a,scale:t.h/s,rot:a*.4142136%1*Math.PI*2,shrub:!0})}}let y=u(i,e);if(y&&(y.x-n)**2+(y.z-r)**2<=w){let t=$(i,e,31249),n=g(y.x,y.z,y.y),r=o?o(n,t).height:24;_.push({kind:n,x:y.x,y:y.y-.1,z:y.z,seed:t,scale:y.r*2.6/r,rot:t*.381966%1*Math.PI*2,under:!0})}}return{trees:_,crowns:v}},get cached(){return n.size+r.size+o.size+c.size}}}function _e({scene:e,shadow:t,quality:n,map:r,backdrop:i=null,near:a=Z.near,lodDist:o=[14,45],density:s=.55,moveStep:c=12,understory:l=Z.understory,shadowDist:u=40,lodFade:d=2,farFade:f=[340,380],ringR:p=900}={}){let m=f&&f[1]+c<=a?f:null,h=T({scene:e,shadow:t,quality:n,lodDist:o,cullBeyond:35,density:s,shadowLod:2,shadowDist:u,lodFade:d,farFade:m});h.group.name=`森林（山毛櫸）`;let g=ge(r,{cell:Z.cell}),_=(e,t)=>h.sizeOf(e,t,1),v=[Z.understoryR-c-36,Z.understoryR-c-2],y=[Z.shrubR-c-14-32,Z.shrubR-c-14],b=i?.forest?.geometry?.attributes?.aCrown??null,x=m?i?.forest?.userData?.bdfRing??null:null,S=new Map,C=null,w=null,E=null;if(b){let e=b.array;C=new Float32Array(e.length/4);for(let t=0;t<e.length/4;t++)C[t]=e[t*4+3],S.set(`${Math.floor(e[t*4]/g.cell)},${Math.floor(e[t*4+2]/g.cell)}`,t);x&&(x.setFade(m[0],m[1]),w=new Float32Array(e.length),E=new Float32Array(e.length))}let D=0,O={band:0,outer:0},k=[],A=[];function j(e,t,n){if(!b)return;let r=b.array,i=C.length;if(D=0,!x){for(let e=0;e<i;e++)r[e*4+3]=C[e];for(let e of n){let t=S.get(e);t!==void 0&&(r[t*4+3]=0,D++)}b.needsUpdate=!0;return}let a=Math.max(0,m[0]-c)**2,o=(m[1]+c)**2,s=Math.max(p,m[1]+c)**2;k.length=0,A.length=0;for(let n=0;n<i;n++){let i=r[n*4]-e,c=r[n*4+2]-t,l=i*i+c*c;l>=s||C[n]<=0?r[n*4+3]=C[n]:(r[n*4+3]=0,D++,l<a||(l<=o?k:A).push(l,n))}let l=(e,t,n)=>{let i=[];for(let e=0;e<t.length;e+=2)i.push(e);i.sort((e,n)=>t[e]-t[n]);let a=0;for(let e of i){let i=t[e+1];n[a*4]=r[i*4],n[a*4+1]=r[i*4+1],n[a*4+2]=r[i*4+2],n[a*4+3]=C[i],a++}return x.fill(e,n,a),a};O={band:l(`band`,k,w),outer:l(`outer`,A,E)},b.needsUpdate=!0}let M=[],N=1/0,P=1/0,F=0,I=0;function L(e,t){let n=performance.now(),r=g.near(e,t,a,{sizeOf:_,understory:l});for(let n of r.trees)n.d2=(n.x-e)**2+(n.z-t)**2,m&&n.under?n.fadeFar=v:m&&n.shrub&&(n.fadeFar=y);r.trees.sort((e,t)=>e.d2-t.d2),M=r.trees,h.setInstances(M),j(e,t,r.crowns),I=b?[...r.crowns].filter(e=>!S.has(e)).length:0,N=e,P=t,F=performance.now()-n}return{trees:h,group:h.group,get list(){return M},update(e,t){Math.hypot(e.x-N,e.z-P)>c&&L(e.x,e.z),h.update(e,t)},collidersNear(e,t,n=6){let r=[];for(let i of M){if(Math.abs(i.x-e)>n||Math.abs(i.z-t)>n)continue;let a=h.sizeOf(i.kind,i.seed,i.scale);r.push({x:i.x,z:i.z,r:a.trunkR+.25,h:a.height,wall:a.trunkR})}return r},stats(){let e=h.stats();return{trees:M.length,drawn:e.drawn,culled:e.culled,fading:e.fading,hiddenCrowns:D,ring:O,unmatched:I,placeMs:Math.round(F*10)/10}},dispose(){if(b){let e=b.array;for(let t=0;t<C.length;t++)e[t*4+3]=C[t];b.needsUpdate=!0}x?.clear(),h.dispose()}}}export{de as n,U as r,_e as t};