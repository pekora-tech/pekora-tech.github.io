import{a as e,c as t,l as n,o as r,r as i,t as a,u as o}from"./floor13places-qlOCANgB.js";import{K as s,Qt as c,br as l,cn as u,ga as d,i as f,o as p,s as m,t as h,tt as g,u as _}from"./terrain-BQlPmTh-.js";import{t as v}from"./backdrop-Be5kVh2n.js";import{t as y}from"./forest-CENOsaHP.js";import{t as b}from"./buildings-BrAkmi7r.js";import"./register-BpVMSLVW.js";import{a as x,c as S,i as C,o as w,r as T,s as E}from"./index-CA8xX8ap.js";import{t as D}from"./buildPool-CcJN3cPW.js";import{t as O}from"./buildingCollisions-BAR2UID4.js";import{t as k}from"./trees-XWYfNKwY.js";var A=`
attribute float aFlow; // 沿河道的公尺數（圓盤是 0）
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vFlow;
void main() {
    vUv = uv;
    vFlow = aFlow;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
}`,j=`
${m}
${p}
uniform float uTime;
varying vec3 vWorldPos;
varying vec2 vUv;
varying float vFlow;
// 12-06：冷殼改成一塊塊多邊形（Voronoi，邊用雜訊扭曲）＋發光的裂縫，同地形 shader 的熔岩流（kit/terrain.js withFlow）
vec2 lavaHash2(vec2 c) {
    vec2 h = vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)));
    return fract(sin(h) * 43758.5453);
}
vec3 lavaVoronoi(vec2 x) {
    vec2 n = floor(x);
    vec2 f = x - n;
    float d1 = 8.0;
    float d2 = 8.0;
    float id = 0.0;
    for (int j = -1; j <= 1; j++) {
        for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(float(i), float(j));
            vec2 o = lavaHash2(n + g);
            vec2 r = g + o - f;
            float d = dot(r, r);
            if (d < d1) {
                d2 = d1;
                d1 = d;
                id = o.x;
            } else if (d < d2) {
                d2 = d;
            }
        }
    }
    return vec3(sqrt(d1), sqrt(d2) - sqrt(d1), id);
}
void main() {
    vec2 p = vWorldPos.xz;
    float fwp = length(fwidth(p));
    float fadeB = 1.0 - smoothstep(0.3, 1.2, fwp / 1.5);
    // 湖面的冷殼慢慢漂（河道照 vFlow 的方向；圓盤固定一個方向），兩相交替、不累積扭曲
    vec2 fd = step(0.5, vFlow) > 0.5 ? vec2(1.0, 0.0) : vec2(0.6, 0.8);
    float ph = fract(uTime * 0.02);
    float phB = fract(ph + 0.5);
    float wB = abs(ph * 2.0 - 1.0);
    vec2 pw = p + (vec2(vnoise(p * 0.12 + 3.7), vnoise(p * 0.12 - 5.2)) - 0.5) * 4.0 * fadeB;
    vec3 vA = lavaVoronoi((pw - fd * 10.0 * ph) * 0.14);
    vec3 vB = lavaVoronoi((pw - fd * 10.0 * phB) * 0.14 + 17.3);
    // 邊上（vUv.x 靠邊）冷得快：冷殼多、裂縫細；中間熱：露出亮的熔岩
    float edge = 1.0 - smoothstep(0.0, 0.35, min(vUv.x, 1.0 - vUv.x));
    float heat = clamp(0.8 - edge * 0.75 + (vnoise(p * 0.02 + uTime * 0.05) - 0.5) * 0.3, 0.0, 1.0);
    float plateFrac = mix(0.3, 1.0, smoothstep(0.75, 0.3, heat));
    float crackW = mix(0.03, 0.16, smoothstep(0.15, 0.7, heat));
    float aaC = fwp * 0.14;
    float plA = step(fract(vA.z * 7.13), plateFrac);
    float plB = step(fract(vB.z * 7.13), plateFrac);
    float lA = mix(1.0, 1.0 - smoothstep(crackW * 0.5 - aaC, crackW + aaC, vA.y), plA);
    float lB = mix(1.0, 1.0 - smoothstep(crackW * 0.5 - aaC, crackW + aaC, vB.y), plB);
    float plate = mix(plA, plB, wB);
    float avg = (1.0 - plateFrac) + plateFrac * crackW * 1.6;
    float open = mix(avg, mix(lA, lB, wB), fadeB);
    float hotK = smoothstep(0.35, 0.85, heat) * mix(avg, 1.0 - plate, fadeB);
    vec3 hot = mix(vec3(0.9, 0.17, 0.03), vec3(2.6, 0.75, 0.12), hotK);
    vec3 cold = vec3(0.045, 0.035, 0.032) * (0.8 + 0.4 * vnoise(p * 0.6));
    float pulse = 0.85 + 0.15 * vnoise(p * 0.02 + uTime * 0.2);
    vec3 col = mix(cold, hot * pulse, open);
    // 夜裡曝光被拉高：熔岩自己發光，不跟著拉（不然會過曝成白）；色調保留色相（同燈火：finalColorKeep 的 keep = 1）
    col *= mix(1.0, 0.32, uNight);
    col = applyFog(col, cameraPosition, vWorldPos);
    gl_FragColor = vec4(finalColorKeep(col, 1.0), 1.0);
}`;function M(e){let t=new u;t.name=`第十三層熔岩`;let n=new d({uniforms:{..._},vertexShader:A,fragmentShader:j}),r=[],i=(t,n)=>e.lavaLevel(t,n);for(let a of e.flowMap?[]:e.LAVA_FLOWS){let o=[],u=[],d=[],f=[],p=a.L.len,m=Math.ceil(p/5);for(let t=0;t<=m;t++){let n=t/m*p,[r,s]=e.linePoint(a.pts,n),[c,l]=e.linePoint(a.pts,Math.min(p,n+2)),[h,g]=e.linePoint(a.pts,Math.max(0,n-2)),_=c-h,v=l-g,y=Math.hypot(_,v)||1,b=-v/y,x=_/y,S=a.w*.45,C=(i(r,s)??e.heightAt(r,s)+.3)+.08;for(let e of[-1,1])o.push(r+b*S*e,C,s+x*S*e),u.push(e<0?0:1,n/20),d.push(n);if(t>0){let e=(t-1)*2;f.push(e,e+2,e+1,e+1,e+2,e+3)}}let h=new s;h.setAttribute(`position`,new c(o,3)),h.setAttribute(`uv`,new c(u,2)),h.setAttribute(`aFlow`,new c(d,1)),h.setIndex(f),h.computeBoundingSphere(),r.push(h),t.add(new l(h,n))}let a=e.FLOOR13.volcano,o=e.FLOOR13.lavaLake;for(let[s,u,d]of[[o.x,o.z,o.r*.97],[a.x,a.z,a.craterR*.9]]){let a=(i(s,u)??e.heightAt(s,u))+.08,o=new g(d,72);o.rotateX(-Math.PI/2),o.translate(s,a,u);let f=o.attributes.position.count;o.setAttribute(`aFlow`,new c(new Float32Array(f),1));let p=o.attributes.uv;for(let e=0;e<f;e++){let t=o.attributes.position.getX(e)-s,n=o.attributes.position.getZ(e)-u;p.setX(e,.5-.5*Math.min(1,Math.hypot(t,n)/d))}r.push(o),t.add(new l(o,n))}for(let e of t.children)e.renderOrder=5;return{group:t,dispose(){for(let e of r)e.dispose();n.dispose()}}}var{FLOOR13:N}=e,P=a(r).badlands.find(e=>e.type===`dinobones`)??null;function F(e,t,n,r=120){let i=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],a=Math.hypot(...i);return{label:e,pos:t,target:t.map((e,t)=>e+i[t]/a*Math.min(r,a))}}async function I({scene:a,url:s,shadow:c,quality:l}){let u=s.get(`ceiling`)===`1`;s.get(`clouds`)===`0`&&(h.value=0);let d=performance.now(),p=new f({map:e,n:Number(s.get(`n`)||144)}),m=performance.now()-d,g=v({map:e,heightAt:r,ceiling:u,forest:s.get(`forest`)!==`0`}),b=s.get(`forest`)===`0`||!c?null:y({scene:a,shadow:c,quality:l,map:e,backdrop:g});a.add(g.group);let x=s.get(`lava`)===`0`?null:M(e);x&&a.add(x.group);let S=performance.now()-d,C=_.uFogParams.value.clone();_.uFogParams.value.x=N.fog.density,_.uFogParams.value.y=N.fog.falloff;let w=r,T=(e,t,n=1.7)=>[e,w(e,t)+n,t],E=N.center,D=N.volcano;N.town;let O=N.dragonGate,k=N.lavaLake,A=N.arrival,j=N.tower,I=i.find(e=>e.name===`east`),L={top:F(`整層正上方（中央的火の山與三條熔岩河、南緣的燼磐鎮、西南的紅土荒野、北麓的熔岩湖、東翼的竜返し）`,[E[0]+20,5600,E[1]+2600],[E[0],0,E[1]],3e3),townTop:F(`燼磐鎮（暫名）俯瞰（玄武岩台地、環街與放射街的黑石房子、北門正對火山）`,[200,170,260],[0,0,-40],300),plaza:F(`傳送門廣場往北看（北大街、北門、遠處冒煙的火の山）`,T(0,30,1.7),[D.x,D.peak*.6,D.z],400),street:F(`燼磐鎮的環街（黑玄武岩與紅褐凝灰岩的房子）`,T(Math.sin(70*Math.PI/180)*95,-Math.cos(70*Math.PI/180)*95,1.7),[Math.sin(110*Math.PI/180)*95,3,-Math.cos(110*Math.PI/180)*95],80),mesa:F(`從台地下的荒野回望燼磐鎮（黑岩崖上的城）`,T(-260,380,1.8),[0,6,0],400),volcano:F(`火の山（南麓的火山灰坡往上看：山頂的火口、冒煙）`,T(120,-1300,1.8),[D.x,D.peak,D.z],900),crater:F(`火口（火口緣的上空往裡看熔岩湖）`,[D.x+D.craterR*1.4,w(D.x+D.craterR*1.4,D.z)+120,D.z+60],[D.x,w(D.x,D.z),D.z],160),lavaRiver:(()=>{let[e,n]=t(I.pts,I.L.len*.5),[r,i]=t(I.pts,I.L.len*.25);return F(`東邊的熔岩河（黑熔岩原上一道紅熱的河，往上游看火山）`,T(e+10,n+60,2),[r,w(r,i)+4,i],400)})(),dragonGate:F(`竜返し（火の山道從南岸往北：熔岩河上的石橋與擋龍的關門）`,T(O.x-95,O.z+120,1.8),[O.x,w(O.x,O.z)+9,O.z-34],160),badlands:P?F(`漂泊の荒野（乾裂的紅土、恐龍的骨骸、硫磺噴氣孔）`,T(P.x+24,P.z+18,1.7),[P.x,P.y+1.5,P.z],60):F(`漂泊の荒野`,T(-1400,-1e3,1.8),[-1500,10,-1100],200),lavaLake:F(`北麓的熔岩湖（湖岸的黑岩、礦坑前哨的營帳與火盆）`,T(k.x+40,k.z-k.r-120,2),[k.x,w(k.x,k.z)+2,k.z],300),labyrinth:F(`迷宮塔（西北層緣的高崖台地）`,[j.x+420,w(j.x+420,j.z+380)+40,j.z+380],[j.x,j.baseY+160,j.z],400),arrival:F(`往返階梯的玄武岩台（東北層緣）`,T(A.x-60,A.z+70,2),[A.x,A.y+A.raise+2,A.z],90)},R=Number(s.get(`cap`)||0);if(R>0){let e=window.requestAnimationFrame.bind(window),t=0;window.requestAnimationFrame=n=>{let r=Math.max(0,t+1e3/R-performance.now());return setTimeout(()=>e(e=>{t=performance.now(),n(e)}),r)}}let z={x:NaN,y:0,z:NaN};return{ground:p,terrain:p,backdrop:g,views:L,defaultView:`plaza`,maxPolarAngle:Math.PI*.6,character:{x:10,z:-10,yaw:Math.PI},update(e){let t=e.x-z.x,n=e.z-z.z;return t*t+n*n<.0025||(z.x=e.x,z.z=e.z),z.y=e.y,p.update(z),g.update(e),b?.update(e,window.lab?.camera),!1},pending:()=>0,stats:()=>{let e=p.stats();return`地形 ${(e.vertices/1e3).toFixed(0)}k 頂點、${(e.triangles/1e3).toFixed(0)}k 三角形；產生 ${m.toFixed(0)}／${S.toFixed(0)} ms`},walkable:(e,t)=>!(o(e,t,{}).water>.3),collidersAt:(e,t)=>b?b.collidersNear(e,t,6):[],regionAt:(e,t)=>n(e,t),gui(e,t){e.add({c:u},`c`).name(`上一層底面`).onChange(e=>t({ceiling:e?1:null})),e.add(h,`value`,0,1,.01).name(`雲影`)},dispose(){a.remove(g.group),g.dispose(),b?.dispose?.(),x&&(a.remove(x.group),x.dispose()),p.dispose(),_.uFogParams.value.copy(C)}}}var L=`第十三層（火山の荒野）`;async function R(e,t,{near:n=600,mid:r=0,start:i=[0,0],nearShadow:a=!0}={}){let o=t.filter(e=>b[e.type]||(console.warn(`第十三層：沒有配方`,e.type),!1)),s=D(),c=(e,t)=>({type:e.type,x:e.x,y:e.y,z:e.z,rot:e.rot??0,seed:e.seed??1,params:{...e.params,lod:t}}),l=new Map;for(let e of o)l.has(e.group)||l.set(e.group,[]),l.get(e.group).push(e);let u=(t,n,r)=>{let i=T(t,n);return S(w(i)),e.scene.add(i),r&&i.traverse(t=>t.isMesh&&e.shadow.addCaster(t)),i},d=[],f=!0;for(let[t,o]of l){let l=o.reduce((e,t)=>e+t.x,0)/o.length,p=o.reduce((e,t)=>e+t.z,0)/o.length,m=await Promise.all(o.map(e=>s.build(c(e,2),{aoRays:2})));e.buildings.addGroup(o,m);let h=u(E(m),`${t} L2`,!1),g={0:null,1:null},_={0:null,1:null},v=e=>_[e]??=Promise.all(o.map(t=>s.build(c(t,e),{aoRays:e===0?6:3}))).then(n=>{f&&(g[e]=u(E(n),`${t} L${e}`,a),g[e].visible=!1)}),y=Math.hypot(i[0]-l,i[1]-p);y<n+80&&await v(0),r>0&&y<r+150&&await v(1),d.push({update(e){let t=Math.hypot(e.x-l,e.z-p);!_[0]&&t<n+80&&v(0),r>0&&!_[1]&&t<r+150&&v(1);let i=t<n&&g[0],a=!i&&r>0&&t<r&&g[1];g[0]&&(g[0].visible=!!i),g[1]&&(g[1].visible=!!a),h.visible=!i&&!a},pending:()=>(_[0]&&!g[0]?1:0)+(_[1]&&!g[1]?1:0),built:()=>!!g[0],dispose(){f=!1;for(let t of[g[0],g[1],h])t&&(t.traverse(t=>t.isMesh&&e.shadow.removeCaster(t)),e.scene.remove(t),C(t))}})}return d}async function z(e){let t=await I(e);if(e.url.get(`city`)===`0`)return t;let n={buildings:O(),scene:e.scene,shadow:e.shadow,quality:e.quality},i=a((e,t)=>r(e,t)),o=[...await R(n,i.town,{near:180,mid:700}),...await R(n,i.gate,{near:700}),...await R(n,i.badlands,{near:600}),...await R(n,i.outpost,{near:600}),...await R(n,i.field,{near:600})],s=e.url.get(`trees`)===`0`||!i.trees?.length?null:k({scene:e.scene,shadow:e.shadow,quality:e.quality,lodDist:[30,90],density:.8});return s?.setInstances(i.trees),{...t,collidersAt:n.buildings.withBase(t.collidersAt),update(e){let n=t.update(e);for(let t of o)t.update(e);return s?.update(e,globalThis.lab?.camera),x(globalThis.lab?.renderer),n},stats:()=>t.stats()+`；地標 ${o.length} 組（近景已建 ${o.filter(e=>e.built()).length} 組）`,pending:()=>(t.pending?.()??0)+o.reduce((e,t)=>e+t.pending(),0),dispose(){for(let e of o)e.dispose();s?.dispose?.(),t.dispose()}}}export{z as create,L as title};