import{K as e,Kr as t,Qt as n,br as r,cn as i,ga as a,o,s,u as c}from"./terrain-BQlPmTh-.js";var l=`
attribute vec3 aFlow; // x：流到這裡的秒數、y：落下的比例 0..1（貼水面那段是 0）、z：貼水面那段 1
varying vec3 vWorldPos;
varying vec2 vUv;
varying vec3 vFlow;
void main() {
    vUv = uv;
    vFlow = aFlow;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
}`,u=`
${s}
${o}
uniform float uTime;
varying vec3 vWorldPos;
varying vec2 vUv;
varying vec3 vFlow;
void main() {
    float t = vFlow.x - uTime;
    float fall = vFlow.y;
    float s1 = vnoise(vec2(vUv.x * 34.0, t * 1.3));
    float s2 = vnoise(vec2(vUv.x * 87.0 + 7.0, t * 2.9));
    float streak = smoothstep(0.3, 0.85, s1 * 0.6 + s2 * 0.4);
    // 兩側邊緣：越往下越破碎
    float ragged = vnoise(vec2(vUv.y * 9.0, t * 0.7)) * 0.08 * fall;
    float edge = smoothstep(0.0, 0.06 + ragged, vUv.x) * smoothstep(1.0, 0.94 - ragged, vUv.x);
    // 貼水面那段淡、越往下越白越密，最下面一成是水花
    float foot = smoothstep(0.93, 1.0, fall);
    float a = edge * mix(0.28 + 0.3 * streak, 0.62 + 0.33 * streak, smoothstep(0.0, 0.12, fall));
    a = max(a, edge * foot * 0.85);
    float foam = mix(0.25, 0.92, smoothstep(0.0, 0.2, fall)) * (0.55 + 0.45 * streak);
    vec3 ice = vec3(0.30, 0.46, 0.52);
    vec3 white = vec3(0.86, 0.91, 0.95);
    vec3 col = mix(ice, white, clamp(foam + foot * 0.5, 0.0, 1.0));
    vec3 n = normalize(vec3(0.0, 0.35, 1.0));
    col *= uSunColor * 0.42 + ambientLight(n);
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColor(col), a);
}`,d=`
${s}
${o}
uniform float uTime;
varying vec3 vWorldPos;
varying vec2 vUv;
varying vec3 vFlow;
void main() {
    vec2 p = vUv * 2.0 - 1.0;
    p.x *= 1.6; // 沿崖的方向拉長
    float r = length(p);
    float n1 = vnoise(p * 5.0 - normalize(p + 1e-4) * uTime * 0.9);
    float n2 = vnoise(p * 13.0 + 3.1 - normalize(p + 1e-4) * uTime * 1.7);
    float foam = smoothstep(0.35, 0.8, n1 * 0.6 + n2 * 0.4);
    float a = (1.0 - smoothstep(0.15, 1.0, r + (n1 - 0.5) * 0.35)) * mix(0.35, 0.9, foam);
    vec3 col = vec3(0.86, 0.91, 0.95) * (uSunColor * 0.55 + ambientLight(vec3(0.0, 1.0, 0.0)));
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColor(col), a * 0.85);
}`,f=`
${s}
${o}
uniform float uTime;
varying vec3 vWorldPos;
varying vec2 vUv;
varying vec3 vFlow;
void main() {
    float n = vnoise(vec2(vUv.x * 5.0, vUv.y * 3.0 - uTime * 0.35)) * 0.6 + vnoise(vec2(vUv.x * 11.0 + 4.0, vUv.y * 7.0 - uTime * 0.6)) * 0.4;
    float side = smoothstep(0.0, 0.3, vUv.x) * smoothstep(1.0, 0.7, vUv.x);
    float up = 1.0 - smoothstep(0.05, 1.0, vUv.y);
    float a = side * up * up * smoothstep(0.25, 0.75, n) * 0.42;
    vec3 col = vec3(0.86, 0.91, 0.96) * (uSunColor * 0.5 + ambientLight(vec3(0.0, 0.0, 1.0)));
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColor(col), a);
}`;function p(e){return new a({uniforms:{...c},vertexShader:l,fragmentShader:e,transparent:!0,depthWrite:!1,side:2})}function m(t){let r=t.fallW,i=9.8,a=t.z+t.lipZ,o=t.tarn.y+.08,s=t.poolY+.05,c=Math.sqrt(2*(o-s)/i),l=[],u=[],d=[];for(let e=0;e<=32;e++){let n=e/32,s=6.2*(1+.1*Math.sin(n*9.1+1.3)+.05*Math.sin(n*23.7+.4));for(let e=0;e<=50;e++){let f,p,m,h,g,_;if(e<=6){let i=e/6;f=t.x+(n-.5)*r*1.05,p=o,m=a-10*(1-i),h=-(10*(1-i))/1.6,g=0,_=1}else{let l=(e-6)/44,u=l*c;f=t.x+(n-.5)*r*(1.05+.18*l*l),p=o-.5*i*u*u,m=a+s*u,h=u,g=l,_=0}l.push(f,p,m),u.push(n,e/50),d.push(h,g,_)}}let f=[];for(let e=0;e<32;e++)for(let t=0;t<50;t++){let n=e*51+t,r=n+51;f.push(n,r,n+1,r,r+1,n+1)}let p=new e;return p.setAttribute(`position`,new n(l,3)),p.setAttribute(`uv`,new n(u,2)),p.setAttribute(`aFlow`,new n(d,3)),p.setIndex(f),p.computeBoundingSphere(),{geo:p,landZ:a+6.2*c}}function h(e){let a=new i;a.name=`第九層瀑布`;let{geo:o,landZ:s}=m(e),c=new r(o,p(u));c.name=`水簾`,c.renderOrder=30,c.frustumCulled=!0,a.add(c);let l=new t(e.fallW*1.9,30,1,1);l.rotateX(-Math.PI/2),l.setAttribute(`aFlow`,new n(new Float32Array(12),3));let h=new r(l,p(d));h.name=`潭面白沫`,h.position.set(e.x,e.poolY+.06,s+2),h.renderOrder=31,a.add(h);{let i=new t(e.fallW*1.9,26,1,1);i.translate(0,13,0),i.setAttribute(`aFlow`,new n(new Float32Array(12),3));let o=new r(i,p(f));o.name=`水霧`,o.position.set(e.x,e.poolY-.5,s+1.5),o.renderOrder=32,a.add(o)}return{group:a,dispose(){a.traverse(e=>{e.isMesh&&(e.geometry.dispose(),e.material.dispose())})}}}export{h as t};