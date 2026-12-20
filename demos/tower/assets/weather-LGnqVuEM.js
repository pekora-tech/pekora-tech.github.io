import{h as e}from"./terrain-BQlPmTh-.js";var t=Math.PI*2,n={clear:{label:`晴（微風）`,wind:.47,gust:.42,cover:0,grey:0,low:0,fog:1,sun:1,amb:1,cloudShadow:1,cloudSpeed:1,soft:0,tilt:0,skyDim:0,cloudDim:0,smoke:1,dust:0},cloudy:{label:`多雲`,wind:.62,gust:.5,cover:.55,grey:.3,low:.2,fog:1.15,sun:.82,amb:1.2,cloudShadow:1.3,cloudSpeed:1.4,soft:.35,tilt:0,skyDim:.06,cloudDim:1,smoke:1.1,dust:0},windy:{label:`大風`,wind:.9,gust:.72,cover:.38,grey:.15,low:0,fog:1,sun:1,amb:1,cloudShadow:1.15,cloudSpeed:2.8,soft:0,tilt:0,skyDim:0,cloudDim:.7,smoke:1,dust:1},overcast:{label:`陰`,wind:.4,gust:.32,cover:1,grey:.85,low:.65,fog:1.4,sun:.32,amb:1.5,cloudShadow:.35,cloudSpeed:.7,soft:1,tilt:.6,skyDim:.35,cloudDim:.4,smoke:1.15,dust:0},rain:{label:`雨`,wind:.58,gust:.4,cover:1,grey:.95,low:.85,fog:2.1,sun:.2,amb:1.15,cloudShadow:.25,cloudSpeed:.9,soft:1,tilt:.8,skyDim:.6,cloudDim:.3,smoke:.85,dust:0,rain:1,wet:1}},r=Object.keys(n),i=[`wind`,`gust`,`cover`,`grey`,`low`,`fog`,`sun`,`amb`,`cloudShadow`,`cloudSpeed`,`soft`,`tilt`,`skyDim`,`cloudDim`,`smoke`,`dust`,`rain`,`wet`],a=360,o=480,s=150,c={clear:[[`cloudy`,.5],[`windy`,.3],[`overcast`,.2]],cloudy:[[`clear`,.4],[`overcast`,.35],[`windy`,.25]],windy:[[`cloudy`,.45],[`clear`,.4],[`overcast`,.15]],overcast:[[`cloudy`,.55],[`clear`,.3],[`windy`,.15]]},l=166464,u=6100,d=[[576,.4,0],[192,1,17],[64,.85,43],[24,.3,71]],f=1.5,p=1.1,m=e=>(e=(e%289+289)%289,(34*e+1)*e%289/289);function h(e){let t=Math.floor(e),n=e-t;n=n*n*(3-2*n);let r=m(t);return r+(m(t+1)-r)*n}function g(e){let t=0;for(let[n,r,i]of d)t+=(h(e/n+i)-.5)*r;return t}function _(e,t,n){let r=e*Math.exp(t*n*f);if(r<=p)return r;let i=.3999999999999999;return p+i*(1-Math.exp(-(r-p)/i))}function v(e){return .82+.28*Math.cos((e-15)/24*t)}function y(e,t,n=0){let r=Math.imul(e|0,2654435761)^Math.imul((t|0)+1663821227,2246822519)^Math.imul(n+1,3266489917);return r=Math.imul(r^r>>>16,2146121005),r=Math.imul(r^r>>>15,2221713035),r^=r>>>16,(r>>>0)/4294967296}var b=new Map;function x(e,t){let n=b.get(e);for(n||(n=[{t0:0,type:`clear`}],b.set(e,n));n[n.length-1].t0<=t+a+o;){let t=n.length,r=n[t-1],i=r.t0+a+o*y(e,t,1),s=y(e,t,2),l=0,u=c[r.type][0][0];for(let[e,t]of c[r.type])if(l+=t,s<l){u=e;break}n.push({t0:i,type:u})}return n}function S(e,t,r=null){if(r&&n[r])return[[r,1]];let i=x(e,t),a=0;for(;a+1<i.length&&i[a+1].t0<=t;)a++;if(a===0)return[[i[0].type,1]];let o=Math.min(1,Math.max(0,(t-i[a].t0)/s)),c=o*o*(3-2*o);return c>=1?[[i[a].type,1]]:[[i[a-1].type,1-c],[i[a].type,c]]}var C=Math.atan2(e.dir[1],e.dir[0]);function w(e,t){let n=37+e%97;return C+.9*(h(t/600+n)-h(n))}function T(e,t,r,a=null){let o=S(e,t,a),s={mix:o,type:o.length===1?o[0][0]:o[1][0]};for(let e of i)s[e]=0;for(let[e,t]of o)for(let r of i)s[r]+=(n[e][r]??0)*t;let c=v(r);s.diurnal=c,s.base=s.wind*c,s.amp=s.gust*(.75+.25*c);let d=w(e,t);return s.angle=d,s.dir=[Math.cos(d),Math.sin(d)],s.P=((11*t+u)%l+l)%l,s}function E(e,t,n){let r=t*e.dir[0]+n*e.dir[1]-e.P;return _(e.base,e.amp,g(r))}function D({seed:e=1,fixed:t=null,offset:r=0}={}){let i=.1,a={seed:e,fixed:t,offset:r,override:null,tInt:0,drift:[0,0],cloud:[0,0],tau:0,ref:null,cur:null},o=e=>.55+.9*e;function s(e,t,n){let r=T(a.seed,e,n,a.fixed),i=a.override?[Math.cos(C),Math.sin(C)]:r.dir,s=a.override?1:r.cloudSpeed;a.drift[0]+=i[0]*t,a.drift[1]+=i[1]*t,a.cloud[0]+=i[0]*s*t,a.cloud[1]+=i[1]*s*t,a.tau+=o(a.override?a.override.wind:r.base)*t}return{state:a,setFixed(e){a.fixed=n[e]?e:null},setOverride(e){a.override=e},update(e,t,n,r=0){let c=e+a.offset;a.tInt===0&&a.offset>0&&a.drift[0]===0&&(a.tInt=a.offset);let l=0;for(;a.tInt+i<=c&&l<600;)s(a.tInt,i,t),a.tInt+=i,l++;a.tInt+i<=c&&(a.tInt=c);let u=T(a.seed,c,t,a.fixed);if(a.override&&(u.base=a.override.wind,u.amp=0,u.angle=C,u.dir=[Math.cos(C),Math.sin(C)]),!a.ref||!n)a.ref=n?{x:n.x,z:n.z}:{x:0,z:0};else{let e=1-Math.exp(-r/1.5);a.ref.x+=(n.x-a.ref.x)*e,a.ref.z+=(n.z-a.ref.z)*e}u.wind=E(u,a.ref.x,a.ref.z);let d=c-a.tInt,f=o(u.base);u.drift=[a.drift[0]+u.dir[0]*d,a.drift[1]+u.dir[1]*d];let p=a.override?1:u.cloudSpeed;return u.cloud=[a.cloud[0]+u.dir[0]*p*d,a.cloud[1]+u.dir[1]*p*d],u.tau=a.tau+f*d,u.t=c,a.cur=u,u}}}function O(e,t,n=null){e.uWind.value.x=t.dir[0],e.uWind.value.y=t.dir[1],e.uWind.value.z=t.wind;let r=e.uWthGust.value;r.x=t.P,r.y=t.amp,r.z=t.base,r.w=t.tau,e.uWthDrift.value.set(t.drift[0],t.drift[1],t.cloud[0],t.cloud[1]),e.uWthCloud.value.set(t.cover,t.grey,t.low,t.fog),e.uRain&&e.uRain.value.set(t.rain||0,t.wet||0,0,0);let i=e.uFogParams.value,a=O._m||={fogW:null,fogB:0,csW:null,csB:0};i.x!==a.fogW&&(a.fogB=i.x),i.x=a.fogB*t.fog,a.fogW=i.x,n&&(n.value!==a.csW&&(a.csB=n.value),n.value=Math.min(1,a.csB*t.cloudShadow),a.csW=n.value)}var k=e=>e-Math.floor(e);function A(e,t){let n=k(e*.1031),r=k(t*.1031),i=k(e*.1031),a=n*(r+33.33)+r*(i+33.33)+i*(n+33.33);return n+=a,r+=a,i+=a,k((n+r)*i)}function j(e,t){let n=Math.floor(e),r=Math.floor(t),i=Math.floor(e+1),a=Math.floor(t+1),o=e-n,s=t-r,c=o*o*(3-2*o),l=s*s*(3-2*s),u=A(n,r),d=A(i,r),f=A(n,a),p=A(i,a),m=u+(d-u)*c;return m+(f+(p-f)*c-m)*l}function M(e,t,n){let r=0,i=.5,a=0;for(let o=0;o<n;o++){r+=i*j(e,t),a+=i;let n=1.6*e-1.2*t+3.1,o=1.2*e+1.6*t-1.7;e=n,t=o,i*=.5}return r/a}var N=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)};function P(e,t,n,r,i,a,o,s){if(a<=0)return 1;let c=(1500-t)/Math.max(r.y,.15),l=e+r.x*c-i.z*9,u=n+r.z*c-i.w*9,d=M(l*55e-5+3,u*55e-5+3,4);return 1-a*N(.52-.3*o,.66-.22*o,d)*(1-s)}var F={charSky:.85,dimTau:1.5,dimJump:.01},I={t:-1,prev:-1,off:0};function L(e){let t=performance.now(),n=I.t<0?0:Math.min((t-I.t)/1e3,1);return I.t=t,I.prev>=0&&Math.abs(e-I.prev)>F.dimJump&&(I.off+=I.prev-e),I.prev=e,I.off=n>0?I.off*Math.exp(-n/F.dimTau):0,Math.abs(I.off)<1e-4&&(I.off=0),I.off===0?e:Math.min(1,Math.max(.02,e+I.off))}function R(e,t,n,r=null,i=null){let a=t.sun,o=t.soft||0,s=e.uSunColor.value;if(o>0){let e=s.x*.2126+s.y*.7152+s.z*.0722,t=.7*o;s.x+=(e*.96-s.x)*t,s.y+=(e*1-s.y)*t,s.z+=(e*1.08-s.z)*t}s.multiplyScalar(a);let c=Math.min(t.tilt||0,.85);if(c>0){let t=e.uSunDir.value;if(t.x*=1-c,t.z*=1-c,t.y=t.y*(1-c)+c,t.normalize(),t.y>.96){let e=Math.hypot(t.x,t.z)||1,n=Math.sqrt(1-.9216)/e;t.x*=n,t.z*=n,t.y=.96}}let l=t.grey*.75;for(let t of[e.uZenithColor,e.uHorizonColor,e.uSkyAmbient]){let e=t.value,n=e.x*.3+e.y*.55+e.z*.15;e.x+=(n*1.02-e.x)*l,e.y+=(n*1.02-e.y)*l,e.z+=(n*1.06-e.z)*l}let u=t.dust||0;if(u>0){let t=e.uZenithColor.value,n=t.x*.3+t.y*.55+t.z*.15,r=.22*u;t.x+=(n*.86-t.x)*r,t.y+=(n*.98-t.y)*r,t.z+=(n*1.3-t.z)*r;let i=e.uHorizonColor.value,a=i.x*.3+i.y*.55+i.z*.15,o=.2*u;i.x+=(a*1.07-i.x)*o,i.y+=(a*1-i.y)*o,i.z+=(a*.84-i.z)*o}t.skyDim>0&&(e.uZenithColor.value.multiplyScalar(1-t.skyDim),e.uHorizonColor.value.multiplyScalar(1-t.skyDim)),e.uSkyAmbient.value.multiplyScalar(t.amb),e.uGroundAmbient.value.multiplyScalar(t.amb);let d=1,f=t.cloudDim>0&&i&&r;if(f){let n=P(r.x,r.y,r.z,e.uSunDir.value,e.uWthDrift.value,i.value,t.cover,e.uNight.value);d=1-t.cloudDim*(1-n)}if(d=L(d),d!==1&&s.multiplyScalar(d),e.uWthLight&&e.uWthLight.value.set(o,d,t.smoke??1,u),e.uWthCsB){let n=f?i.value*t.cloudDim*(1-e.uNight.value):0;if(n>0){let r=e.uSunDir.value,i=Math.max(r.y,.15),a=e.uWthDrift.value;e.uWthCsA.value.set(r.x/i,r.z/i,a.z*9,a.w*9),e.uWthCsB.value.set(n,1/d,.52-.3*t.cover,.66-.22*t.cover)}else e.uWthCsB.value.set(0,1/d,.52,.66)}let p=e.uSkyAmbient.value,m=F.charSky*o;return[s.x+p.x*m,s.y+p.y*m,s.z+p.z*m]}var z=`
uniform vec4 uWthCsA;
uniform vec4 uWthCsB;
float wthCsHash(vec2 p) {
    vec3 p3 = fract(vec3(p.x, p.y, p.x) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}
float wthCsNoise(vec2 p) {
    vec2 i0 = floor(p);
    vec2 i1 = floor(p + 1.0);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = wthCsHash(i0);
    float b = wthCsHash(vec2(i1.x, i0.y));
    float c = wthCsHash(vec2(i0.x, i1.y));
    float d = wthCsHash(i1);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float wthCsDark(vec3 wp) {
    if (uWthCsB.x <= 0.0) return 1.0 - uWthCsB.y;
    // same projection along the sun onto the 1500 m layer and drift as kit/terrain.js cloudShadow
    vec2 p = (wp.xz + uWthCsA.xy * (1500.0 - wp.y) - uWthCsA.zw) * 0.00055 + 3.0;
    float n = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
        n += amp * wthCsNoise(p);
        p = mat2(1.6, 1.2, -1.2, 1.6) * p + vec2(3.1, -1.7);
        amp *= 0.5;
    }
    float lit = 1.0 - uWthCsB.x * smoothstep(uWthCsB.z, uWthCsB.w, n / 0.9375);
    return 1.0 - lit * uWthCsB.y;
}
`,B=`
#ifndef WTH_DRIFT_U
#define WTH_DRIFT_U
uniform vec4 uWthGust;
uniform vec4 uWthDrift;
#endif
float wthHash(float i) {
    i = mod(i, 289.0);
    return mod((34.0 * i + 1.0) * i, 289.0) * (1.0 / 289.0);
}
float wthNoise1(float x) {
    float i = floor(x);
    float f = x - i;
    f = f * f * (3.0 - 2.0 * f);
    return mix(wthHash(i), wthHash(i + 1.0), f);
}
float wthGustN(float s) {
    return (wthNoise1(s * (1.0 / 576.0)) - 0.5) * ${d[0][1].toFixed(3)}
         + (wthNoise1(s * (1.0 / 192.0) + 17.0) - 0.5) * ${d[1][1].toFixed(3)}
         + (wthNoise1(s * (1.0 / 64.0) + 43.0) - 0.5) * ${d[2][1].toFixed(3)}
         + (wthNoise1(s * (1.0 / 24.0) + 71.0) - 0.5) * ${d[3][1].toFixed(3)};
}
float wthShape(float n) {
    float raw = uWthGust.z * exp(uWthGust.y * n * ${f.toFixed(3)});
    float room = ${.3999999999999999.toFixed(3)};
    return raw <= ${p.toFixed(3)} ? raw : ${p.toFixed(3)} + room * (1.0 - exp(-(raw - ${p.toFixed(3)}) / room));
}
float wthWind(vec2 xz) {
    return wthShape(wthGustN(dot(xz, uWind.xy) - uWthGust.x));
}
`,V=`
${B}
vec2 wthField(vec2 xz, float speed) {
    float gust = vnoise(xz * 0.045 - uWthDrift.xy * (0.6 * speed));
    float wave = sin(dot(xz, uWind.xy) * 0.35 - uWthGust.w * speed * 2.4 + gust * 4.0) * 0.5 + 0.5;
    return vec2(gust, wave);
}
`;export{r as a,D as c,n as i,B as n,O as o,z as r,R as s,V as t};