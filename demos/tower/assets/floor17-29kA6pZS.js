import{a as e,d as t,i as n,l as r,o as i,r as a,s as o,t as s,u as c}from"./floor17places-zXXKOwqs.js";import{K as l,Qt as u,br as d,cn as f,ga as p,i as m,o as h,s as g,t as _,tt as v,u as y}from"./terrain-BQlPmTh-.js";import{t as b}from"./backdrop-Be5kVh2n.js";import{t as x}from"./forest-CENOsaHP.js";import{t as S}from"./steam-MNSP2HLC.js";import{t as C}from"./buildings-BrAkmi7r.js";import"./register-BpVMSLVW.js";import{a as w,c as T,i as E,o as D,r as O,s as k}from"./index-CA8xX8ap.js";import{t as A}from"./buildPool-CcJN3cPW.js";import{t as j}from"./buildingCollisions-BAR2UID4.js";import{t as M}from"./trees-XWYfNKwY.js";var N=`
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
}`,P=`
${g}
${h}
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
}`;function F(e){let t=new f;t.name=`第十七層熔岩`;let n=new p({uniforms:{...y},vertexShader:N,fragmentShader:P}),r=[],i=(t,n)=>e.lavaLevel(t,n);for(let a of e.flowMap?[]:e.LAVA_FLOWS){let o=[],s=[],c=[],f=[],p=a.L.len,m=Math.ceil(p/5);for(let t=0;t<=m;t++){let n=t/m*p,[r,l]=e.linePoint(a.pts,n),[u,d]=e.linePoint(a.pts,Math.min(p,n+2)),[h,g]=e.linePoint(a.pts,Math.max(0,n-2)),_=u-h,v=d-g,y=Math.hypot(_,v)||1,b=-v/y,x=_/y,S=a.w*.45,C=(i(r,l)??e.heightAt(r,l)+.3)+.08;for(let e of[-1,1])o.push(r+b*S*e,C,l+x*S*e),s.push(e<0?0:1,n/20),c.push(n);if(t>0){let e=(t-1)*2;f.push(e,e+2,e+1,e+1,e+2,e+3)}}let h=new l;h.setAttribute(`position`,new u(o,3)),h.setAttribute(`uv`,new u(s,2)),h.setAttribute(`aFlow`,new u(c,1)),h.setIndex(f),h.computeBoundingSphere(),r.push(h),t.add(new d(h,n))}let a=e.FLOOR17.volcano;for(let[o,s,c]of[[a.x,a.z,a.craterR*.9]]){let a=(i(o,s)??e.heightAt(o,s))+.08,l=new v(c,72);l.rotateX(-Math.PI/2),l.translate(o,a,s);let f=l.attributes.position.count;l.setAttribute(`aFlow`,new u(new Float32Array(f),1));let p=l.attributes.uv;for(let e=0;e<f;e++){let t=l.attributes.position.getX(e)-o,n=l.attributes.position.getZ(e)-s;p.setX(e,.5-.5*Math.min(1,Math.hypot(t,n)/c))}r.push(l),t.add(new d(l,n))}for(let e of t.children)e.renderOrder=5;return{group:t,dispose(){for(let e of r)e.dispose();n.dispose()}}}var{FLOOR17:I}=i,L=s(o);function R(e,t,n,r=120){let i=[n[0]-t[0],n[1]-t[1],n[2]-t[2]],a=Math.hypot(...i);return{label:e,pos:t,target:t.map((e,t)=>e+i[t]/a*Math.min(r,a))}}async function z({scene:s,url:l,shadow:u,quality:d}){let f=l.get(`ceiling`)===`1`;l.get(`clouds`)===`0`&&(_.value=0);let p=performance.now(),h=new m({map:i,n:Number(l.get(`n`)||144)}),g=performance.now()-p,v=b({map:i,heightAt:o,ceiling:f,forest:l.get(`forest`)!==`0`}),C=l.get(`forest`)===`0`||!u?null:x({scene:s,shadow:u,quality:d,map:i,backdrop:v});s.add(v.group);let w=l.get(`lava`)===`0`?null:F(i);w&&s.add(w.group);let T=l.get(`steam`)===`0`?null:S(e);T&&s.add(T.mesh);let E=performance.now()-p,D=y.uFogParams.value.clone();y.uFogParams.value.x=I.fog.density,y.uFogParams.value.y=I.fog.falloff;let O=o,k=(e,t,n=1.7)=>[e,O(e,t)+n,t],A=I.center,j=I.volcano,M=I.town,N=I.village,P=I.arrival,z=I.tower,B=a.find(e=>!0),V=L.wild.find(e=>e.type===`eggnest`),H=L.wild.find(e=>e.type===`dinobones`);n.find(e=>e.name===`south`);let U=L.flora.filter(e=>e.type===`treefern`&&e.group.startsWith(`flora_r0`))[6]??L.flora[0],W={top:R(`整層正上方（北緣冒煙的火山與熔岩、中央的古代林盆地、南緣高台的蕨磐城、東南的沼澤隱村）`,[A[0]+20,5600,A[1]+2600],[A[0],0,A[1]],3e3),townTop:R(`蕨磐城（暫名）俯瞰（玄武岩高台上的史前聚落：高腳茅草屋、黑石小屋、皮帳篷；外面一望無際的古代林、遠方冒煙的火山）`,[120,120,330],[0,10,-400],400),plaza:R(`傳送門廣場往北看（高腳茅草屋、黑石小屋、北邊街口的火盆、遠處冒煙的火山）`,k(0,30,1.7),[j.x,j.peak*.5,j.z],400),northGate:R(`北門外（玄武岩高台的崖下，古代林的林緣）`,k(30,-M.mesaR-60,1.7),[0,-2,-M.mesaR-400],200),road:R(`古代林の道（樹蕨、蘇鐵、木賊、鱗木夾道）`,k(U.x+6,U.z+10,1.7),[U.x-30,U.y+4,U.z-60],80),deepwood:(()=>{let e=I.basin,t=L.flora.filter(t=>t.type===`scaletree`&&Math.hypot(t.x-e.x,t.z-e.z)<e.r*.5),n=t[Math.floor(t.length/3)]??L.flora[0];return R(`エラプタイド古代林の深處（樹蕨、蘇鐵、木賊、高大的鱗木）`,k(n.x+22,n.z+16,1.7),[n.x-40,n.y+8,n.z-30],60)})(),glade:H?R(`古代林的空地（巨獸的骨骸）`,k(H.x+26,H.z+18,1.7),[H.x,H.y+2,H.z],40):R(`古代林的空地`,k(B.x+30,B.z),[B.x,O(B.x,B.z)+2,B.z],40),nest:V?R(`古代林的空地（巨蛋的空巢）`,k(V.x+9,V.z+7,1.7),[V.x,V.y+.6,V.z],15):R(`巢`,k(0,-2e3),[0,0,-2100],50),lava:(()=>{let e={h:-1,x:0,z:0,nx:1,nz:0};for(let i of n)for(let n=.55;n<=.85;n+=.03){let[a,o]=r(i.pts,i.L.len*n);for(let s=0;s<=90;s+=6)for(let c=0;c<(s===0?1:16);c++){let l=a+Math.cos(c/16*Math.PI*2)*s,u=o+Math.sin(c/16*Math.PI*2)*s,d=t(l,u,{}).heat??0;if(d>e.h){let[t,a]=r(i.pts,i.L.len*n-5),[o,s]=r(i.pts,i.L.len*n+5),c=Math.hypot(o-t,s-a)||1;e={h:d,x:l,z:u,nx:-(s-a)/c,nz:(o-t)/c}}}}let i=e.x+e.nx*30,a=e.z+e.nz*30;return R(`熔岩流進古代林的北緣（焦黑的林緣、冒煙，往上游看火山）`,k(i,a,4),[j.x,j.peak*.5,j.z],600)})(),volcano:R(`煙の山（古代林的上空往北看：冒煙的火口）`,[j.x+300,O(j.x+300,j.z+1800)+60,j.z+1800],[j.x,j.peak,j.z],900),village:R(`隔離の隱村（沼澤裡的高腳屋與木棧道、蘆葦）`,k(N.x+N.r*.75,N.z+N.r*.55,1.8),[N.x,N.marsh.level+3,N.z],200),labyrinth:R(`迷宮塔（西北層緣的高台）`,[z.x+420,O(z.x+420,z.z+380)+40,z.z+380],[z.x,z.baseY+160,z.z],400),arrival:R(`往返階梯的黑石岩台（東北層緣）`,k(P.x-60,P.z+70,2),[P.x,P.y+P.raise+2,P.z],90)},G=Number(l.get(`cap`)||0);if(G>0){let e=window.requestAnimationFrame.bind(window),t=0;window.requestAnimationFrame=n=>{let r=Math.max(0,t+1e3/G-performance.now());return setTimeout(()=>e(e=>{t=performance.now(),n(e)}),r)}}let K={x:NaN,y:0,z:NaN};return{ground:h,terrain:h,backdrop:v,views:W,defaultView:`plaza`,maxPolarAngle:Math.PI*.6,character:{x:10,z:-10,yaw:Math.PI},update(e){let t=e.x-K.x,n=e.z-K.z;return t*t+n*n<.0025||(K.x=e.x,K.z=e.z),K.y=e.y,h.update(K),v.update(e),C?.update(e,window.lab?.camera),!1},pending:()=>0,stats:()=>{let e=h.stats();return`地形 ${(e.vertices/1e3).toFixed(0)}k 頂點、${(e.triangles/1e3).toFixed(0)}k 三角形；產生 ${g.toFixed(0)}／${E.toFixed(0)} ms`},walkable:(e,n)=>!(t(e,n,{}).water>.3),collidersAt:(e,t)=>C?C.collidersNear(e,t,6):[],regionAt:(e,t)=>c(e,t),gui(e,t){e.add({c:f},`c`).name(`上一層底面`).onChange(e=>t({ceiling:e?1:null})),e.add(_,`value`,0,1,.01).name(`雲影`)},dispose(){s.remove(v.group),v.dispose(),C?.dispose?.(),w&&(s.remove(w.group),w.dispose()),T&&(s.remove(T.mesh),T.dispose()),h.dispose(),y.uFogParams.value.copy(D)}}}var B=`第十七層（火山腳下的史前古代林）`;async function V(e,t,{near:n=600,mid:r=0,start:i=[0,0],nearShadow:a=!0}={}){let o=t.filter(e=>C[e.type]||(console.warn(`第十七層：沒有配方`,e.type),!1)),s=A(),c=(e,t)=>({type:e.type,x:e.x,y:e.y,z:e.z,rot:e.rot??0,seed:e.seed??1,params:{...e.params,lod:t}}),l=new Map;for(let e of o)l.has(e.group)||l.set(e.group,[]),l.get(e.group).push(e);let u=(t,n,r)=>{let i=O(t,n);return T(D(i)),e.scene.add(i),r&&i.traverse(t=>t.isMesh&&e.shadow.addCaster(t)),i},d=[],f=!0;for(let[t,o]of l){let l=o.reduce((e,t)=>e+t.x,0)/o.length,p=o.reduce((e,t)=>e+t.z,0)/o.length,m=await Promise.all(o.map(e=>s.build(c(e,2),{aoRays:2})));e.buildings.addGroup(o,m);let h=u(k(m),`${t} L2`,!1),g={0:null,1:null},_={0:null,1:null},v=e=>_[e]??=Promise.all(o.map(t=>s.build(c(t,e),{aoRays:e===0?6:3}))).then(n=>{f&&(g[e]=u(k(n),`${t} L${e}`,a),g[e].visible=!1)}),y=Math.hypot(i[0]-l,i[1]-p);y<n+80&&await v(0),r>0&&y<r+150&&await v(1),d.push({update(e){let t=Math.hypot(e.x-l,e.z-p);!_[0]&&t<n+80&&v(0),r>0&&!_[1]&&t<r+150&&v(1);let i=t<n&&g[0],a=!i&&r>0&&t<r&&g[1];g[0]&&(g[0].visible=!!i),g[1]&&(g[1].visible=!!a),h.visible=!i&&!a},pending:()=>(_[0]&&!g[0]?1:0)+(_[1]&&!g[1]?1:0),built:()=>!!g[0],dispose(){f=!1;for(let t of[g[0],g[1],h])t&&(t.traverse(t=>t.isMesh&&e.shadow.removeCaster(t)),e.scene.remove(t),E(t))}})}return d}async function H(e){let t=await z(e);if(e.url.get(`city`)===`0`)return t;let n={buildings:j(),scene:e.scene,shadow:e.shadow,quality:e.quality},r=s((e,t)=>o(e,t)),i=[...await V(n,r.town,{near:180,mid:700}),...await V(n,r.flora,{near:120,mid:500}),...await V(n,r.wild,{near:400}),...await V(n,r.village,{near:400}),...await V(n,r.field,{near:600})],a=e.url.get(`trees`)===`0`||!r.trees?.length?null:M({scene:e.scene,shadow:e.shadow,quality:e.quality,lodDist:[30,90],density:.8});return a?.setInstances(r.trees),{...t,collidersAt:n.buildings.withBase(t.collidersAt),update(e){let n=t.update(e);for(let t of i)t.update(e);return a?.update(e,globalThis.lab?.camera),w(globalThis.lab?.renderer),n},stats:()=>t.stats()+`；地標 ${i.length} 組（近景已建 ${i.filter(e=>e.built()).length} 組）`,pending:()=>(t.pending?.()??0)+i.reduce((e,t)=>e+t.pending(),0),dispose(){for(let e of i)e.dispose();a?.dispose?.(),t.dispose()}}}export{H as create,B as title};