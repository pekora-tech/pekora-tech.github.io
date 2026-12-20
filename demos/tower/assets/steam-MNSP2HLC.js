import{Da as e,G as t,K as n,br as r,ga as i,o as a,s as o,u as s,vo as c}from"./terrain-BQlPmTh-.js";var l=`
attribute vec4 aSrc;   // xyz 出口、w 出口半徑
attribute vec4 aPuff;  // x 相位 0..1、y 種子、z 上升高度、w 濃度
uniform float uTime;
uniform vec3 uWind;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWorldPos;
varying float vSeed;
void main() {
    float life = 9.0 + 5.0 * aPuff.y;
    float age = fract(uTime / life + aPuff.x);
    // 上升：一開始快、後來慢（熱氣散了）
    float rise = aPuff.z * (1.0 - pow(1.0 - age, 1.7));
    vec2 wind = uWind.xy * (0.6 + 0.6 * uWind.z) * aPuff.z * 0.35 * age * age;
    float wob = sin(aPuff.y * 40.0 + uTime * 0.4) * aSrc.w * 0.6 * age;
    vec3 c = aSrc.xyz + vec3(wind.x + wob, rise, wind.y + wob * 0.6);
    float size = aSrc.w * (2.2 + age * 6.0) + aPuff.z * 0.32 * age;
    // 對著鏡頭的四邊形（view 空間展開）
    vec4 mv = viewMatrix * vec4(c, 1.0);
    mv.xy += position.xy * size;
    gl_Position = projectionMatrix * mv;
    vUv = position.xy + 0.5;
    vSeed = aPuff.y;
    vWorldPos = c;
    // 出口附近淡入、上去淡出
    vAlpha = aPuff.w * smoothstep(0.0, 0.08, age) * (1.0 - smoothstep(0.45, 1.0, age));
}`,u=`
${o}
${a}
uniform float uTime;
uniform vec3 uTint;
uniform float uGlow;
varying vec2 vUv;
varying float vAlpha;
varying vec3 vWorldPos;
varying float vSeed;
void main() {
    vec2 p = vUv - 0.5;
    float d = length(p) * 2.0;
    float n = vnoise(p * 3.0 + vSeed * 17.0 + uTime * 0.05) * 0.6 + vnoise(p * 7.0 - vSeed * 9.0) * 0.4;
    float a = (1.0 - smoothstep(0.3, 1.0, d + (n - 0.5) * 0.5)) * vAlpha * 0.62;
    if (a < 0.004) discard;
    // 受光：太陽色 + 天空的環境光；夜裡只剩一點點
    vec3 lit = uSunColor * (0.55 + 0.25 * n) + vec3(0.55, 0.6, 0.68) * 0.6;
    vec3 col = lit * uTint * mix(1.0, 0.18, uNight) + uTint * uGlow * uNight;
    col = applyFog(col, cameraPosition, vWorldPos);
    col = finalColor(col);
    gl_FragColor = vec4(col * a, a);
}`;function d(a,{puffs:o=14,tint:d=[1,1,1],glow:f=0}={}){let p=a.length*o,m=new n,h=new Float32Array(p*12),g=new Float32Array(p*16),_=new Float32Array(p*16),v=new Uint32Array(p*6),y=[-.5,-.5,.5,-.5,.5,.5,-.5,.5],b=0;a.forEach((e,t)=>{for(let n=0;n<o;n++,b++){let r=(t*7919+n*104729)%1e3/1e3;for(let t=0;t<4;t++)h.set([y[t*2],y[t*2+1],0],(b*4+t)*3),g.set([e.x,e.y,e.z,e.r],(b*4+t)*4),_.set([n/o+r*.07,r,e.h,e.k??1],(b*4+t)*4);v.set([b*4,b*4+1,b*4+2,b*4,b*4+2,b*4+3],b*6)}}),m.setAttribute(`position`,new t(h,3)),m.setAttribute(`aSrc`,new t(g,4)),m.setAttribute(`aPuff`,new t(_,4)),m.setIndex(new t(v,1));let x=0,S=0,C=0;for(let e of a)S+=e.x/Math.max(1,a.length),C+=e.z/Math.max(1,a.length);for(let e of a)x=Math.max(x,Math.hypot(e.x-S,e.z-C)+e.h*2);m.boundingSphere=new e(new c(S,0,C),x+200);let w=new i({uniforms:{...s,uTint:{value:new c(...d)},uGlow:{value:f}},vertexShader:l,fragmentShader:u,transparent:!0,depthWrite:!1,blending:5,blendEquation:100,blendSrc:201,blendDst:205});w.name=`蒸氣`;let T=new r(m,w);return T.name=`蒸氣柱`,T.frustumCulled=!1,T.renderOrder=20,{mesh:T,dispose(){m.dispose(),w.dispose()}}}export{d as t};