(()=>{var ce=Object.defineProperty;var B=e=>n=>{var t=e[n];if(t)return t();throw new Error("Module not found in bundle: "+n)};var $=(e,n)=>{for(var t in n)ce(e,t,{get:n[t],enumerable:!0})};var N={};$(N,{clearRegistry:()=>Z,getNode:()=>j,hasKind:()=>we,listCatalog:()=>ge,listKinds:()=>J,loadBuiltinNodes:()=>he,registerNode:()=>Y});var de=B({});var me=B({});var be=B({});var _e=B({});var fe=B({});var I=new Map;function Y(e){if(!e?.meta?.kind)throw new Error("registerNode: missing meta.kind");if(typeof e.tick!="function")throw new Error(`registerNode(${e.meta.kind}): tick must be a function`);return I.set(e.meta.kind,e),e}function Z(){I.clear()}function j(e){let n=I.get(e);if(!n)throw new Error(`Unknown node kind: ${e}`);return n}function J(){return[...I.keys()].sort()}function ge(){return[...I.values()].map(e=>({kind:e.meta.kind,layer:e.meta.layer??"L1",ports:e.meta.ports,description:e.meta.description??"",tags:e.meta.tags??[]}))}function we(e){return I.has(e)}async function he(){let e=await Promise.all([de(`../nodes/switch.mjs?t=${Date.now()}`),me(`../nodes/socket.mjs?t=${Date.now()}`),be(`../nodes/bulb.mjs?t=${Date.now()}`),_e(`../nodes/const.mjs?t=${Date.now()}`),fe(`../nodes/intent.mjs?t=${Date.now()}`)]);Z();for(let n of e)Y(n);return J()}var O=Object.freeze({bool:"bool",power:"power",light:"light",number:"number",string:"string",any:"any"}),ke={bool:new Set(["bool","power","light","any"]),power:new Set(["power","bool","any"]),light:new Set(["light","bool","any"]),number:new Set(["number","any"]),string:new Set(["string","any"]),any:new Set(["bool","power","light","number","string","any"])};function V(e,n){let t=ke[e];return t?t.has(n):!1}function P(e,n){switch(e){case O.bool:case O.power:case O.light:return!!n;case O.number:return Number(n);case O.string:return n==null?"":String(n);default:return n}}function X(e){if(!e||typeof e!="string")return{};let n={},t=/\{\{\s*([^:}]+)\s*:\s*([^}]+)\s*\}\}/g,r;for(;(r=t.exec(e))!==null;){let s=r[1].trim(),l=r[2].trim();n[s]=ye(l)}return n}function ye(e){return e==="true"?!0:e==="false"?!1:e==="null"?null:/^-?\d+(\.\d+)?$/.test(e)?Number(e):e}var _n=Object.freeze({\u958B\u71C8:"enabled",\u95DC\u71C8:"enabled_off",\u96FB\u529B:"power",\u71C8\u6CE1:"bulb_ok",\u5DE6\u71C8:"left_on",\u53F3\u71C8:"right_on",\u958B\u6A5F:"console_on",\u4E3B\u6A5F:"console_on",\u624B\u628A:"pressed",\u7E3D\u958B\u95DC:"mains_on",intent:"intent"});function Q(e){let n={...e};return"\u958B\u71C8"in e&&(n.enabled=!!e.\u958B\u71C8),"\u95DC\u71C8"in e&&(n.enabled=!e.\u95DC\u71C8),"\u96FB\u529B"in e&&(n.power=e.\u96FB\u529B),"\u71C8\u6CE1"in e&&(n.bulb_ok=e.\u71C8\u6CE1),"\u5DE6\u71C8"in e&&(n.left_on=!!e.\u5DE6\u71C8),"\u53F3\u71C8"in e&&(n.right_on=!!e.\u53F3\u71C8),"\u958B\u6A5F"in e&&(n.console_on=!!e.\u958B\u6A5F),"\u4E3B\u6A5F"in e&&(n.console_on=!!e.\u4E3B\u6A5F),"\u624B\u628A"in e&&(n.pressed=!!e.\u624B\u628A),"\u7E3D\u958B\u95DC"in e&&(n.mains_on=!!e.\u7E3D\u958B\u95DC),n}function ne(e,n={},t={}){let r=t.maxSteps??Math.max(32,(e.nodes?.length??0)*4),s=t.intentText?Q(X(t.intentText)):{},l={...e.inputs,...s,...n},o=new Map;for(let b of e.nodes){if(o.has(b.id))throw new Error(`Duplicate node id: ${b.id}`);o.set(b.id,b)}for(let b of e.edges){let[a,u]=b.from,[c,S]=b.to;if(a!=="$in"&&!o.has(a))throw new Error(`Edge from unknown node: ${a}`);if(c!=="$out"&&!o.has(c))throw new Error(`Edge to unknown node: ${c}`);if(a!=="$in"&&c!=="$out"){let L=j(o.get(a).kind),z=j(o.get(c).kind),v=L.meta.ports?.out?.[u],d=z.meta.ports?.in?.[S];if(v&&d&&!V(v,d))throw new Error(`Port type mismatch: ${a}.${u}(${v}) \u2192 ${c}.${S}(${d})`)}}let p=t.state&&typeof t.state=="object"?t.state:{},i=new Map;for(let b of e.nodes){let a=p[b.id];i.set(b.id,{outputs:{},state:a&&typeof a=="object"?{...a}:{},events:[],lastInputs:{}})}let m=[],f=0,g=!0;for(;g&&f<r;){g=!1,f++;for(let b of e.nodes){let a=j(b.kind),u=ve(b.id,e.edges,i,l,a),c=i.get(b.id),S=a.tick(u,c.state,b.params??{}),L=xe(a,S.outputs??{}),z=S.events??[],v=S.state??c.state;(!ee(c.outputs,L)||!ee(c.lastInputs,u))&&(g=!0),i.set(b.id,{outputs:L,state:v,events:z,lastInputs:u}),z.length&&m.push({step:f,nodeId:b.id,kind:b.kind,events:z})}}let w={},h={},x=[];for(let[b,a]of i){w[b]={kind:o.get(b).kind,inputs:a.lastInputs,outputs:a.outputs,events:a.events},h[b]=a.state;for(let u of a.events)x.push({nodeId:b,...Se(u)})}let y=$e(e,i,l);return{ok:f<r||!g,steps:f,stabilized:!g,env:l,outputs:y,nodes:w,states:h,events:x,log:m}}function ve(e,n,t,r,s){let l={},o=s.meta.ports?.in??{};for(let p of Object.keys(o))l[p]=void 0;for(let p of n){let[i,m]=p.from,[f,g]=p.to;if(f!==e)continue;let w;i==="$in"?w=r[m]:w=t.get(i)?.outputs?.[m];let h=o[g];l[g]=h?P(h,w):w}return l}function xe(e,n){let t=e.meta.ports?.out??{},r={...n};for(let[s,l]of Object.entries(t))s in r&&(r[s]=P(l,r[s]));return r}function $e(e,n,t){let r={},s=!1;for(let l of e.edges){let[o,p]=l.from,[i,m]=l.to;i==="$out"&&(s=!0,o==="$in"?r[m]=t[p]:r[m]=n.get(o)?.outputs?.[p])}if(s)return r;if(e.outputs?.length){for(let l of e.outputs){let[o,p]=l.split(".");r[l]=n.get(o)?.outputs?.[p]}return r}for(let[l,o]of n)for(let[p,i]of Object.entries(o.outputs))r[`${l}.${p}`]=i;return r}function Se(e){return typeof e=="string"?{type:e}:e}function ee(e,n){if(e===n)return!0;if(!e||!n)return!1;let t=Object.keys(e),r=Object.keys(n);if(t.length!==r.length)return!1;for(let s of t)if(e[s]!==n[s])return!1;return!0}function te(e,n,t,r){if(r>8){n.push(`${t}: nesting too deep (>8)`);return}let s=new Set;e.forEach((l,o)=>{let p=`${t}[${o}]`;if(!l||typeof l!="object"){n.push(`${p} must be object`);return}let i=l;typeof i.id!="string"||!i.id?n.push(`${p}.id required`):s.has(i.id)?n.push(`duplicate object id in ${t}: ${i.id}`):s.add(i.id);let m=typeof i.kind=="string"&&i.kind,f=typeof i.ref=="string"&&i.ref;!m&&!f&&n.push(`${p} needs kind or ref\uFF08ref\uFF1D\u628A\u53E6\u4E00\u4EFD room plan \u7576\u7269\u4EF6\u5BE6\u4F8B\uFF09`),i.children!=null&&(Array.isArray(i.children)?te(i.children,n,`${p}.children`,r+1):n.push(`${p}.children must be array`))})}function re(e){let n=[];if(!e||typeof e!="object")return{ok:!1,errors:["plan must be object"]};let t=e;return(typeof t.id!="string"||!t.id)&&n.push("id required string"),(typeof t.name!="string"||!t.name)&&n.push("name required string"),Array.isArray(t.objects)?te(t.objects,n,"objects",0):n.push("objects must be array"),n.length?{ok:!1,errors:n}:{ok:!0,errors:[],plan:e}}var Be=Math.PI/180;function ze(e,n){let t=e||{},r=n||{},s=Number(t.x)||0,l=Number(t.y)||0,o=Number(t.z)||0,p=(Number(t.rotY)||0)*Be,i=Number(r.x)||0,m=Number(r.y)||0,f=Number(r.z)||0,g=Math.cos(p),w=Math.sin(p);return{x:s+i*g+f*w,y:l+m,z:o-i*w+f*g,rotY:(Number(t.rotY)||0)+(Number(r.rotY)||0),note:r.note}}function oe(e,n={}){let t=n.resolveRef||(()=>null),r=n.maxDepth??4,s=[],l=[];function o(i,m,f,g,w){let h=m?`${m}.${i.id}`:i.id,x=ze(f,i.pose),y={...i,children:void 0,path:h,absPose:x,fromRef:w},b=Array.isArray(i.children)?i.children:[];if(i.ref)if(g.length>=r)s.push(`${h}: ref too deep (>${r})`);else if(g.includes(i.ref))s.push(`${h}: circular ref ${i.ref}`);else{let c=t(i.ref);c?(y.kind=y.kind||"place.room",y.label=y.label||c.name,y.size=y.size||c.size,b=[...b,...c.objects||[]]):s.push(`${h}: unknown ref "${i.ref}"\uFF08room plan \u4E0D\u5B58\u5728\uFF09`)}l.push(y);let a=i.ref?[...g,i.ref]:g,u=b.map(c=>o(c,h,x,a,i.ref?i.ref:w));return{...y,children:u}}return{tree:(e.objects||[]).map(i=>o(i,"",{},[],null)),flat:l,errors:s}}var M="\u5C55\u793A\u7248\u6C92\u6709\u9023\u63A5 AI\u3002";function se(e){let{registry:n,runGraph:t,validateRoomPlan:r,expandRoomPlan:s,nodeModules:l,data:o}=e;for(let a of l)n.registerNode(a);let p=a=>JSON.parse(JSON.stringify(a)),i=p(o.graphs),m=p(o.rooms),f=/^[a-zA-Z][a-zA-Z0-9_-]{0,63}$/;function g(){let a=n.listCatalog(),u=new Map(a.map(c=>[c.kind,c]));return Object.keys(o.nodeSources).sort().map(c=>({kind:c,file:`src/nodes/${c}.mjs`,loaded:u.has(c),meta:u.get(c)||null}))}function w(){return Object.keys(i).sort().map(a=>{let u=i[a];return{id:u.id||a,name:u.name||a,layer:u.layer,nodeCount:u.nodes?.length??0,edgeCount:u.edges?.length??0,file:`src/graphs/${a}.json`}})}function h(){return Object.keys(m).sort().map(a=>{let u=m[a];return{id:u.id||a,name:u.name||a,layer:u.layer,objectCount:u.objects?.length??0,refCount:(u.objects||[]).filter(c=>c.ref).length,file:`src/rooms/${a}.json`}})}function x(a){return s(a,{resolveRef:u=>m[u]||null})}function y(a){if(!a||typeof a!="object")return a;let u=c=>{if(!c||typeof c!="object")return c;let{path:S,absPose:L,fromRef:z,...v}=c;return v.ref?delete v.children:Array.isArray(v.children)&&(v.children=v.children.filter(d=>!d?.fromRef).map(u)),v};return{...a,objects:(a.objects||[]).map(u)}}async function b(a,u,c){if(u==="/api/health")return[200,{ok:!0,aiBusy:!1,static:!0}];if(u==="/api/ai/status")return[200,{available:!1,static:!0,aiBusy:!1,ollama:{ok:!1}}];if(u.startsWith("/api/ai/")||u.startsWith("/api/embed/")||u.startsWith("/api/ollama/"))return[503,{ok:!1,error:M}];if(u==="/api/catalog"&&a==="GET")return[200,{runtime:n.listCatalog(),objects:o.catalog.objects}];if(u==="/api/room/demo"&&a==="GET"){let d=m.home||m[Object.keys(m)[0]];return[200,{validation:r(d),plan:d,expanded:x(d)}]}if(u==="/api/rooms"&&a==="GET")return[200,{rooms:h()}];let S=u.match(/^\/api\/rooms\/([a-zA-Z][a-zA-Z0-9_-]*)$/);if(S){let d=S[1];if(a==="GET"){let _=m[d];return _?[200,{validation:r(_),plan:_,expanded:x(_)}]:[404,{error:`room not found: ${d}`}]}if(a==="PUT"){let _={...y(c?.plan||c),id:d},A=r(_);return A.ok?(m[d]=_,[200,{ok:!0,id:d,plan:_,expanded:x(_),staticNote:"\u53EA\u5B58\u5728\u9019\u500B\u5206\u9801"}]):[400,{error:`room plan invalid: ${A.errors.join("; ")}`}]}}if(u==="/api/nodes"&&a==="GET")return[200,{nodes:g()}];if(u==="/api/nodes"&&a==="POST")return[503,{ok:!1,error:M}];let L=u.match(/^\/api\/nodes\/([a-zA-Z][a-zA-Z0-9_-]*)\/tick$/);if(L&&a==="POST"){let d=L[1],_=n.getNode(d),A=c?.inputs||{},E=_.tick(A,c?.state||{},c?.params||{});return[200,{ok:!0,kind:d,inputs:A,result:{outputs:E.outputs??{},state:E.state??{},events:E.events??[]}}]}let z=u.match(/^\/api\/nodes\/([a-zA-Z][a-zA-Z0-9_-]*)$/);if(z){let d=z[1];if(a==="GET"){if(!(d in o.nodeSources))return[404,{error:`node not found: ${d}`}];let _=null;try{_=n.getNode(d).meta}catch{}return[200,{kind:d,path:`src/nodes/${d}.mjs`,source:o.nodeSources[d],meta:_}]}if(a==="PUT")return[503,{ok:!1,error:"\u975C\u614B\u5C55\u793A\u7248\u4E0D\u80FD\u6539\u96F6\u4EF6\u7A0B\u5F0F\uFF08\u700F\u89BD\u5668\u88E1\u6C92\u6709\u6A94\u6848\u7CFB\u7D71\uFF09\uFF1B\u53EF\u4EE5\u5728\u55AE\u9EDE tick \u8A66\u8DD1\u3002"}]}if(u==="/api/reload"&&a==="POST"){let d=n.listKinds();return[200,{ok:!0,loaded:d,errors:[],kinds:d}]}if(u==="/api/graphs"&&a==="GET")return[200,{graphs:w()}];let v=u.match(/^\/api\/graphs\/([a-zA-Z][a-zA-Z0-9_-]*)$/);if(v){let d=v[1];if(a==="GET")return i[d]?[200,p(i[d])]:[404,{error:`graph not found: ${d}`}];if(a==="PUT"){if(!f.test(d))return[400,{error:"graphId \u5FC5\u9808\u662F\u82F1\u6587 id"}];let _={...c?.graph||c,id:d};return!Array.isArray(_.nodes)||!Array.isArray(_.edges)?[400,{error:"graph.nodes / graph.edges must be array"}]:(i[d]=_,[200,{ok:!0,id:d,graph:_,staticNote:"\u53EA\u5B58\u5728\u9019\u500B\u5206\u9801"}])}}if(u==="/api/run"&&a==="POST"){let d=c?.graph||i[c?.graphId||"desk-lamp"];if(!d)return[404,{error:"graph not found"}];let _=t(d,c?.inputs||{},{intentText:c?.intentText,state:c?.state});return[200,{graphId:d.id,result:{ok:_.ok,stabilized:_.stabilized,steps:_.steps,env:_.env,outputs:_.outputs,events:_.events,nodes:_.nodes,states:_.states}}]}return[404,{error:"not found\uFF08\u975C\u614B\u5C55\u793A\u7248\uFF09",path:u}]}return{handle:b,wishes:o.wishes,AI_OFF:M}}function ie(e){let n=window.fetch.bind(window);window.fetch=async(t,r={})=>{let s=typeof t=="string"?t:t?.url||"";if(!s.startsWith("/api/"))return n(t,r);let l=new URL(s,"http://static.local"),o=(r.method||"GET").toUpperCase(),p=null;if(r.body)try{p=JSON.parse(r.body)}catch{p=null}let i,m;try{[i,m]=await e.handle(o,l.pathname,p)}catch(f){i=500,m={error:f?.message||String(f)}}return new Response(JSON.stringify(m),{status:i,headers:{"Content-Type":"application/json; charset=utf-8"}})}}var k=e=>String(e??"").replace(/[&<>"]/g,n=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[n]);function Le(e){document.querySelector(`.tab[data-tab="${e}"]`)?.click()}function ae(e,n){return`<details class="sw-code"><summary>${k(e)}</summary><pre><code>${k(n)}</code></pre></details>`}function Ie(e){if(e.type==="node")return`<article class="sw-card">
      <header><span class="sw-tag">\u96F6\u4EF6</span><h3>${k(e.title)}</h3><code>${k(e.file)}</code></header>
      <div class="sw-flow">
        <div class="sw-step"><b>\u8A31\u9858\u539F\u6587</b><blockquote>${k(e.wish)}</blockquote><small>${k(e.wishSource)}</small></div>
        <div class="sw-arrow">\u2192</div>
        <div class="sw-step"><b>AI \u7522\u51FA\u7684\u7A4D\u6728</b><p>${k(e.summary)}</p>
          <p class="sw-ports">in\uFF1A${k(e.portsIn)}\u3000out\uFF1A${k(e.portsOut)}</p>
          ${e.note?`<p class="sw-note">${k(e.note)}</p>`:""}
        </div>
      </div>
      ${ae(`\u770B\u7522\u51FA\u7684 ${e.file}`,e.source)}
      <div class="sw-actions"><button type="button" data-kind="${k(e.kind)}" class="sw-open-node">\u5728\u5DE6\u5074\u6253\u958B\u9019\u500B\u7A4D\u6728\u3001\u55AE\u9EDE tick \u8A66\u8DD1</button></div>
    </article>`;let n=e.steps.map((t,r)=>`<li><b>${r+1}. ${k(t.label)}</b>${t.detail?`<p>${k(t.detail)}</p>`:""}
        ${(t.items||[]).map(s=>`<div class="sw-item"><code>${k(s.file)}</code>
              ${s.spec?`<p><span class="sw-mini">AI \u62C6\u51FA\u7684\u96F6\u4EF6\u898F\u683C</span>${k(s.spec)}</p>`:""}
              ${s.summary?`<p><span class="sw-mini">\u7522\u51FA</span>${k(s.summary)}</p>`:""}
              ${s.source?ae(`\u770B ${s.file}`,s.source):""}</div>`).join("")}</li>`).join("");return`<article class="sw-card">
    <header><span class="sw-tag">\u5012\u63A8</span><h3>${k(e.title)}</h3></header>
    <ol class="sw-steps">${n}</ol>
    <div class="sw-actions">
      <button type="button" class="sw-go" data-tab="compose">\u5728\u2461\u770B\u9019\u5F35\u7D44\u5716</button>
      <button type="button" class="sw-go" data-tab="play">\u5728\u2463\u623F\u9593\u8A66\u8DD1</button>
    </div>
  </article>`}function le(e){let n=document.getElementById("static-wishes");n&&(n.innerHTML=`<div class="sw-head">
        <h2>\u8A31\u9858\u7D00\u9304</h2>
        <p class="hint">\u9019\u500B\u5C55\u793A\u7248\u6C92\u6709\u9023\u63A5 AI\u3002\u4E0B\u9762\u662F repo \u88E1\u4FDD\u5B58\u7684\u8A31\u9858\u539F\u6587\uFF08\u5B58\u5728 <code>src/catalog/objects.json</code> \u7684 <code>reuseHint</code>\uFF09\u8207\u5B83\u7522\u51FA\u7684\u6A94\u6848\uFF1B
        \u7576\u6642\u7684\u5C0D\u8A71\u6C92\u6709\u5B58\u6A94\uFF0C\u6240\u4EE5\u662F\u524D\u5F8C\u5C0D\u7167\u3001\u4E0D\u662F\u91CD\u64AD\u3002\u7522\u51FA\u7684\u96F6\u4EF6\u3001\u7D44\u5716\u3001\u623F\u9593\u90FD\u7531\u540C\u4E00\u500B\u78BA\u5B9A\u6027 engine \u5728\u4F60\u7684\u700F\u89BD\u5668\u88E1\u57F7\u884C\u3002</p>
      </div>
      <div class="sw-list">${e.map(Ie).join("")}</div>`,n.addEventListener("click",t=>{let r=t.target.closest(".sw-go");if(r){Le(r.dataset.tab);return}let s=t.target.closest(".sw-open-node");if(s){let l=s.dataset.kind,o=[...document.querySelectorAll("#node-list .file-item")].find(p=>p.querySelector("span")?.textContent.trim()===l);o&&(o.click(),document.querySelector("#tab-bricks .editor-pane")?.scrollIntoView({behavior:"smooth",block:"start"}))}}))}var pe={nodeSources:{bulb:`/**\r
 * L1 \u539F\u5B50\uFF1A\u71C8\u6CE1\uFF08\u88AB\u52D5\u8F49\u63DB\u5668\uFF09\r
 * in: power_in \u2192 out: light\r
 */\r
\r
export const meta = {\r
  kind: "bulb",\r
  layer: "L1",\r
  description: "\u71C8\u6CE1\uFF1A\u96FB\u529B \u2192 \u5149\u3002\u88AB\u52D5\uFF0C\u7121\u958B\u95DC\u8A9E\u610F",\r
  tags: ["device", "emitter", "light"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
    },\r
    out: {\r
      light: "light",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean }} inputs\r
 * @param {object} state\r
 * @param {{ label?: string }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const on = Boolean(inputs.power_in);\r
  const events = [];\r
  if (on) {\r
    events.push({\r
      type: "bulb_lit",\r
      message: params.label ? \`\${params.label}\u767C\u5149\` : "\u71C8\u6CE1\u767C\u5149",\r
    });\r
  } else {\r
    events.push({ type: "bulb_dark", message: "\u71C8\u6CE1\u7184\u6EC5" });\r
  }\r
  return {\r
    outputs: { light: on },\r
    state,\r
    events,\r
  };\r
}\r
`,console_ps5:`/**\r
 * L1 \u539F\u5B50\uFF1APS5 \u4E3B\u6A5F\uFF08\u96FB\u529B \xD7 \u958B\u6A5F\u65D7\u6A19 \u2192 \u8A0A\u865F\u8F38\u51FA\uFF09\r
 * in: power_in, enabled \u2192 out: signal_out\r
 * \u958B\u6A5F\u65D7\u6A19\u53EF\u7528 inputs.enabled \u6216 params.on\u3002\r
 */\r
\r
export const meta = {\r
  kind: "console_ps5",\r
  layer: "L1",\r
  description: "\u4E3B\u6A5F\u9598\u9053\uFF1A\u6709\u96FB\u4E14\u958B\u6A5F\u70BA\u771F\u624D\u8F38\u51FA\u8A0A\u865F\uFF0C\u5426\u5247\u5F85\u6A5F",\r
  tags: ["device", "console", "gate", "power"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      enabled: "bool",\r
    },\r
    out: {\r
      signal_out: "bool",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, enabled?: boolean }} inputs\r
 * @param {{ on?: boolean }} state\r
 * @param {{ on?: boolean }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const powerIn = Boolean(inputs.power_in);\r
  // \u958B\u6A5F\u65D7\u6A19\uFF1Ainputs.enabled \u512A\u5148\uFF0C\u9000\u56DE params.on\r
  const on = inputs.enabled !== undefined ? Boolean(inputs.enabled) : Boolean(params.on);\r
\r
  const signalOut = powerIn && on;\r
  const events = [];\r
\r
  if (!powerIn) {\r
    events.push({ type: "console_no_power" });\r
  } else if (on) {\r
    events.push({ type: "console_power_on", signal: true });\r
  } else {\r
    events.push({ type: "console_standby" });\r
  }\r
\r
  return {\r
    outputs: { signal_out: signalOut },\r
    state,\r
    events,\r
  };\r
}\r
`,const:`/**\r
 * \u5E38\u6578\u6E90\uFF1A\u628A params.value \u63A8\u5230 out.value\uFF08\u6E2C\u8A66\u8207\u5E79\u7DDA\u7528\uFF09\r
 */\r
\r
export const meta = {\r
  kind: "const",\r
  layer: "L0",\r
  description: "\u5E38\u6578\u8F38\u51FA",\r
  tags: ["source", "const"],\r
  ports: {\r
    in: {},\r
    out: {\r
      value: "any",\r
    },\r
  },\r
};\r
\r
export function tick(_inputs, state = {}, params = {}) {\r
  return {\r
    outputs: { value: params.value ?? true },\r
    state,\r
    events: [],\r
  };\r
}\r
`,cycle_switch:`/**
 * L1 \u539F\u5B50\uFF1A\u5FAA\u74B0\u958B\u95DC\uFF08\u4E00\u500B\u6309\u9215\u8F2A\u6D41\u5207\u63DB\uFF09
 * \u6309\u4E00\u4E0B\u63DB\u4E00\u6BB5\uFF1A\u5168\u95DC \u2192 \u5DE6 \u2192 \u53F3 \u2192 \u5169\u500B \u2192 \u5168\u95DC \u2026
 * in: pressed\uFF08bool\uFF0C\u6309\u4E0B\uFF1Dtrue\u3001\u653E\u958B\uFF1Dfalse\uFF1B\u53EA\u5728\u300C\u653E\u958B\u2192\u6309\u4E0B\u300D\u7684\u4E0A\u5347\u7DE3\u63DB\u6BB5\uFF09
 * out: left_on\uFF08bool\uFF09\u3001right_on\uFF08bool\uFF09\u3001mode\uFF08number\uFF1A0 \u5168\u95DC\u30011 \u5DE6\u30012 \u53F3\u30013 \u5169\u500B\uFF09
 * state: { prev_pressed, mode }
 */

export const meta = {
  kind: "cycle_switch",
  layer: "L1",
  description: "\u5FAA\u74B0\u958B\u95DC\uFF1A\u6309\u4E00\u4E0B\u63DB\u4E00\u6BB5\uFF0C\u5168\u95DC\u2192\u5DE6\u2192\u53F3\u2192\u5169\u500B\u2192\u5168\u95DC",
  tags: ["device", "switch", "cycle", "stateful"],
  ports: {
    in: {
      pressed: "bool",
    },
    out: {
      left_on: "bool",
      right_on: "bool",
      mode: "number",
    },
  },
};

const MODE_MESSAGES = [
  "\u5FAA\u74B0\u958B\u95DC\uFF1A\u5168\u95DC",
  "\u5FAA\u74B0\u958B\u95DC\uFF1A\u5DE6\u71C8",
  "\u5FAA\u74B0\u958B\u95DC\uFF1A\u53F3\u71C8",
  "\u5FAA\u74B0\u958B\u95DC\uFF1A\u5169\u500B\u90FD\u4EAE",
];

/**
 * @param {{ pressed?: boolean }} inputs
 * @param {{ prev_pressed?: boolean, mode?: number }} state
 */
export function tick(inputs, state = {}, _params = {}) {
  const pressed = Boolean(inputs.pressed);
  const prevPressed = Boolean(state.prev_pressed);
  const rawMode = Number(state.mode);
  let mode = Number.isInteger(rawMode) && rawMode >= 0 && rawMode <= 3 ? rawMode : 0;
  const events = [];

  // \u53EA\u5728\u300C\u653E\u958B \u2192 \u6309\u4E0B\u300D\u4E0A\u5347\u7DE3\u5207\u63DB\u4E0B\u4E00\u6BB5\uFF0C\u540C\u4E00\u8F2A\u591A\u6B21 tick \u6216\u6309\u4F4F\u4E0D\u653E\u4E0D\u6703\u91CD\u8907\u63DB\u6BB5
  if (pressed && !prevPressed) {
    mode = (mode + 1) % 4;
    events.push({
      type: "cycle_mode",
      message: MODE_MESSAGES[mode],
    });
  }

  return {
    outputs: {
      left_on: mode === 1 || mode === 3,
      right_on: mode === 2 || mode === 3,
      mode,
    },
    state: {
      prev_pressed: pressed,
      mode,
    },
    events,
  };
}
`,gamepad:`/**\r
 * L1 \u539F\u5B50\uFF1A\u904A\u6232\u624B\u628A\uFF08\u96FB\u529B \xD7 \u6309\u4E0B \u2192 \u8A0A\u865F\u8F38\u51FA\uFF09\r
 * in: power_in, pressed \u2192 out: signal_out\r
 * \u6709\u96FB\u4E14\u6309\u9375\u6309\u4E0B\u624D\u8F38\u51FA\u8A0A\u865F\uFF0C\u5426\u5247\u975C\u9ED8\u3002\r
 */\r
\r
export const meta = {\r
  kind: "gamepad",\r
  layer: "L1",\r
  description: "\u624B\u628A\u9598\u9053\uFF1A\u6709\u96FB\u4E14\u6309\u9375\u6309\u4E0B\u624D\u8F38\u51FA\u8A0A\u865F\uFF0C\u5426\u5247\u975C\u9ED8",\r
  tags: ["device", "gamepad", "gate", "power", "input"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      pressed: "bool",\r
    },\r
    out: {\r
      signal_out: "bool",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, pressed?: boolean }} inputs\r
 * @param {object} state\r
 * @param {{ label?: string }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const powerIn = Boolean(inputs.power_in);\r
  const pressed = Boolean(inputs.pressed);\r
\r
  const signalOut = powerIn && pressed;\r
  const label = params.label || "\u624B\u628A";\r
  const events = [];\r
\r
  if (!powerIn) {\r
    events.push({ type: "gamepad_no_power", message: \`\${label}\u6C92\u96FB\` });\r
  } else if (pressed) {\r
    events.push({ type: "gamepad_pressed", message: \`\${label}\u8F38\u5165\`, signal: true });\r
  } else {\r
    events.push({ type: "gamepad_idle", message: \`\${label}\u5F85\u6A5F\` });\r
  }\r
\r
  return {\r
    outputs: { signal_out: signalOut },\r
    state,\r
    events,\r
  };\r
}\r
`,intent:`/**
 * \u610F\u5716\u5165\u53E3\uFF1A\u628A $in \u7684 enabled/power/bulb_ok \u7B49\u900F\u50B3\u70BA\u660E\u78BA\u57E0
 * \u7576\u4F5C\u6D41\u7A0B\u7684\u8D77\u9EDE\uFF0C\u9935\u7B2C\u4E00\u7B46 payload
 */

export const meta = {
  kind: "intent",
  layer: "L0",
  description: "\u610F\u5716\u57E0\uFF1Aenabled / power / bulb_ok \u900F\u50B3",
  tags: ["source", "intent", "start"],
  ports: {
    in: {
      enabled: "bool",
      power: "power",
      bulb_ok: "bool",
    },
    out: {
      enabled: "bool",
      power: "power",
      bulb_ok: "bool",
    },
  },
};

export function tick(inputs, state = {}, _params = {}) {
  return {
    outputs: {
      enabled: Boolean(inputs.enabled),
      power: Boolean(inputs.power ?? true),
      bulb_ok: Boolean(inputs.bulb_ok ?? true),
    },
    state,
    events: [
      {
        type: "intent",
        enabled: Boolean(inputs.enabled),
        power: Boolean(inputs.power ?? true),
        bulb_ok: Boolean(inputs.bulb_ok ?? true),
      },
    ],
  };
}
`,retrig_blink_bulb:`/**\r
 * L1 \u539F\u5B50\uFF1A\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF08\u91CD\u89F8\u767C\u9583\u720D\u71C8\u6CE1\uFF09\r
 * \u7B2C\u4E00\u6B21\u958B \u2192 \u6046\u4EAE\uFF1B\u95DC \u2192 \u7184\u6EC5\u4E26\u8A18\u9304\u6642\u523B\uFF1B\r
 * \u95DC\u6389\u5F8C 2 \u79D2\u5167\u518D\u958B \u2192 \u9032\u5165\u9583\u720D\u6A21\u5F0F\uFF0C\u76F4\u5230\u95DC\u6389\u624D\u91CD\u7F6E\u56DE\u521D\u59CB\u72C0\u614B\u3002\r
 * in: power_in, enabled, time \u2192 out: light, blinking\r
 * time \u70BA\u5916\u90E8\u6642\u9418\uFF08\u79D2\uFF09\uFF1B\u672A\u63A5\u7DDA\u6642\u8996\u70BA 0\uFF08\u96E2\u6563\u4E16\u754C\u9000\u5316\uFF1A\u4EFB\u4F55\u518D\u958B\u90FD\u7B97\u7A97\u5167\uFF09\u3002\r
 */\r
\r
export const meta = {\r
  kind: "retrig_blink_bulb",\r
  layer: "L1",\r
  description:\r
    "\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF1A\u9996\u6B21\u958B\u6046\u4EAE\u3001\u95DC\u5F8C 2 \u79D2\u5167\u518D\u958B\u5247\u9583\u720D\uFF0C\u95DC\u6389\u5F8C\u91CD\u7F6E",\r
  tags: ["device", "light", "switch", "blink", "stateful", "timer"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      enabled: "bool",\r
      time: "number",\r
    },\r
    out: {\r
      light: "light",\r
      blinking: "bool",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, enabled?: boolean, time?: number }} inputs\r
 * @param {{ prev_enabled?: boolean, mode?: string, off_at?: number|null, blink_start?: number }} state\r
 * @param {{ label?: string, retrigger_window?: number, blink_interval?: number }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const windowSec = Number.isFinite(params.retrigger_window)\r
    ? params.retrigger_window\r
    : 2;\r
  const halfPeriod =\r
    Number.isFinite(params.blink_interval) && params.blink_interval > 0\r
      ? params.blink_interval\r
      : 0.25;\r
  const name = params.label ? String(params.label) : "\u71C8\u6CE1";\r
\r
  const enabled = Boolean(inputs.enabled);\r
  const powered = Boolean(inputs.power_in);\r
  const t = Number.isFinite(inputs.time) ? Number(inputs.time) : 0;\r
\r
  const prevEnabled = Boolean(state.prev_enabled);\r
  let mode = state.mode === "steady" || state.mode === "blink" ? state.mode : "off";\r
  let offAt = Number.isFinite(state.off_at) ? state.off_at : null;\r
  let blinkStart = Number.isFinite(state.blink_start) ? state.blink_start : 0;\r
  const events = [];\r
\r
  if (enabled && !prevEnabled) {\r
    // \u4E0A\u5347\u7DE3\uFF1A\u5224\u65B7\u662F\u5426\u843D\u5728\u91CD\u89F8\u767C\u7A97\u5167\r
    if (offAt !== null && t - offAt <= windowSec) {\r
      mode = "blink";\r
      blinkStart = t;\r
      events.push({\r
        type: "bulb_blink_start",\r
        message: \`\${name}\u65BC \${windowSec} \u79D2\u5167\u91CD\u958B\uFF1A\u9032\u5165\u9583\u720D\u6A21\u5F0F\`,\r
      });\r
    } else {\r
      mode = "steady";\r
      events.push({ type: "bulb_steady_on", message: \`\${name}\u6046\u4EAE\` });\r
    }\r
  } else if (!enabled && prevEnabled) {\r
    // \u4E0B\u964D\u7DE3\uFF1A\u9583\u720D\u4E2D\u95DC\u9589 \u2192 \u5B8C\u5168\u91CD\u7F6E\uFF1B\u6046\u4EAE\u4E2D\u95DC\u9589 \u2192 \u8A18\u9304\u95DC\u9589\u6642\u523B\r
    if (mode === "blink") {\r
      offAt = null;\r
      events.push({\r
        type: "bulb_reset",\r
        message: \`\${name}\u95DC\u9589\uFF1A\u9583\u720D\u7D50\u675F\uFF0C\u91CD\u7F6E\u56DE\u521D\u59CB\u72C0\u614B\`,\r
      });\r
    } else {\r
      offAt = t;\r
      events.push({ type: "bulb_off", message: \`\${name}\u7184\u6EC5\` });\r
    }\r
    mode = "off";\r
  }\r
\r
  let light = false;\r
  let blinking = false;\r
  if (enabled && powered && mode === "steady") {\r
    light = true;\r
  } else if (enabled && powered && mode === "blink") {\r
    blinking = true;\r
    light = Math.floor((t - blinkStart) / halfPeriod) % 2 === 0;\r
  }\r
\r
  return {\r
    outputs: { light, blinking },\r
    state: {\r
      prev_enabled: enabled,\r
      mode,\r
      off_at: offAt,\r
      blink_start: blinkStart,\r
    },\r
    events,\r
  };\r
}\r
`,socket:`/**\r
 * L1 \u539F\u5B50\uFF1A\u71C8\u5EA7\r
 * \u6700\u7C21\uFF1A\u63A5\u53D7\u300C\u96FB\u529B\u7B26\u5408\u300D+\u300C\u71C8\u6CE1\u7B26\u5408\u300D\u2192 \u8F38\u51FA\u96FB\u529B\u7D66\u71C8\u6CE1\r
 */\r
\r
export const meta = {\r
  kind: "socket",\r
  layer: "L1",\r
  description: "\u71C8\u5EA7\uFF1Apower_in \u2227 bulb_ok \u2192 power_out",\r
  tags: ["device", "fixture", "electric"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      bulb_ok: "bool",\r
    },\r
    out: {\r
      power_out: "power",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, bulb_ok?: boolean }} inputs\r
 * @param {object} state\r
 * @param {{ requireBulb?: boolean }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const requireBulb = params.requireBulb !== false;\r
  const powerIn = Boolean(inputs.power_in);\r
  const bulbOk = requireBulb ? Boolean(inputs.bulb_ok) : true;\r
  const powerOut = powerIn && bulbOk;\r
  const events = [];\r
  if (!bulbOk) events.push({ type: "socket_no_bulb" });\r
  else if (!powerIn) events.push({ type: "socket_no_power" });\r
  else events.push({ type: "socket_powered" });\r
  return {\r
    outputs: { power_out: powerOut },\r
    state,\r
    events,\r
  };\r
}\r
`,switch:`/**\r
 * L1 \u539F\u5B50\uFF1A\u96FB\u71C8\u958B\u95DC\uFF08\u96FB\u529B\u9598\u9053\u7684\u7A0B\u5F0F\u62BD\u8C61\uFF09\r
 * in: power_in, enabled \u2192 out: power_out\r
 */\r
\r
export const meta = {\r
  kind: "switch",\r
  layer: "L1",\r
  description: "\u5169\u8F38\u5165\u55AE\u8F38\u51FA\u9598\u9053\uFF1A\u96FB\u529B \xD7 \u958B\u95DC\u72C0\u614B \u2192 \u8F38\u51FA\u96FB\u529B",\r
  tags: ["device", "gate", "electric"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      enabled: "bool",\r
    },\r
    out: {\r
      power_out: "power",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, enabled?: boolean }} inputs\r
 */\r
export function tick(inputs, state = {}, _params = {}) {\r
  const powerIn = Boolean(inputs.power_in);\r
  const enabled = Boolean(inputs.enabled);\r
  const powerOut = powerIn && enabled;\r
  const events = [];\r
  if (enabled && powerIn) events.push({ type: "switch_closed", power: true });\r
  if (enabled && !powerIn) events.push({ type: "switch_closed_no_power" });\r
  if (!enabled) events.push({ type: "switch_open" });\r
  return {\r
    outputs: { power_out: powerOut },\r
    state,\r
    events,\r
  };\r
}\r
`,tv:`/**\r
 * L1 \u539F\u5B50\uFF1A\u96FB\u8996\uFF08\u96FB\u529B \xD7 \u8A0A\u865F \u2192 \u756B\u9762\u5149\uFF09\r
 * in: power_in, signal_in \u2192 out: display\r
 * \u6709\u96FB\u4E14 signal_in \u70BA\u771F\u624D\u9EDE\u4EAE\u756B\u9762\uFF0C\u5426\u5247\u9ED1\u756B\u9762\u3002\r
 */\r
\r
export const meta = {\r
  kind: "tv",\r
  layer: "L1",\r
  description: "\u96FB\u8996\uFF1A\u6709\u96FB\u4E14\u6709\u8A0A\u865F\u624D\u4EAE\u756B\u9762\uFF0C\u5426\u5247\u9ED1\u756B\u9762",\r
  tags: ["device", "tv", "display", "emitter", "light"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      signal_in: "bool",\r
    },\r
    out: {\r
      display: "light",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, signal_in?: boolean }} inputs\r
 * @param {object} state\r
 * @param {{ label?: string }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const powerIn = Boolean(inputs.power_in);\r
  const signalIn = Boolean(inputs.signal_in);\r
\r
  const display = powerIn && signalIn;\r
  const label = params.label || "\u96FB\u8996";\r
  const events = [];\r
\r
  if (!powerIn) {\r
    events.push({ type: "tv_no_power", message: \`\${label}\u6C92\u96FB\`, light: false });\r
  } else if (signalIn) {\r
    events.push({ type: "tv_display", message: \`\${label}\u986F\u793A\u756B\u9762\`, light: true });\r
  } else {\r
    events.push({ type: "tv_black", message: \`\${label}\u9ED1\u756B\u9762\`, light: false });\r
  }\r
\r
  return {\r
    outputs: { display },\r
    state,\r
    events,\r
  };\r
}\r
`},graphs:{"desk-lamp":{id:"desk-lamp",name:"\u684C\u71C8\uFF08\u958B\u95DC\u2192\u71C8\u5EA7\u2192\u71C8\u6CE1\uFF09",layer:"L2",description:"\u4EBA/AI \u610F\u5716\u89F8\u767C enabled\uFF1B\u96FB\u529B\u5E79\u7DDA\u8207\u71C8\u6CE1\u72C0\u614B\u7D93\u6A5F\u68B0 node \u8F38\u51FA light",inputs:{enabled:!1,power:!0,bulb_ok:!0},nodes:[{id:"intent",kind:"intent",params:{},ui:{x:80,y:120}},{id:"sw",kind:"switch",params:{},ui:{x:300,y:120}},{id:"sock",kind:"socket",params:{requireBulb:!0},ui:{x:520,y:120}},{id:"bulb",kind:"bulb",params:{label:"\u684C\u71C8\u71C8\u6CE1"},ui:{x:740,y:120}}],edges:[{from:["$in","enabled"],to:["intent","enabled"]},{from:["$in","power"],to:["intent","power"]},{from:["$in","bulb_ok"],to:["intent","bulb_ok"]},{from:["intent","power"],to:["sw","power_in"]},{from:["intent","enabled"],to:["sw","enabled"]},{from:["sw","power_out"],to:["sock","power_in"]},{from:["intent","bulb_ok"],to:["sock","bulb_ok"]},{from:["sock","power_out"],to:["bulb","power_in"]},{from:["bulb","light"],to:["$out","light"]},{from:["sw","power_out"],to:["$out","switched_power"]},{from:["sock","power_out"],to:["$out","socket_power"]}],outputs:["bulb.light"]},"game-console-set":{id:"game-console-set",name:"\u904A\u6232\u4E3B\u6A5F\u555F\u52D5\u93C8\uFF08\u5E79\u7DDA\u96FB\u529B + PS5 \xD7 \u624B\u628A \u2192 \u96FB\u8996\u756B\u9762\uFF09",layer:"L2",description:"\u5171\u7528\u5E79\u7DDA\uFF1Apower \xD7 mains_on \u2192 switch \u2192 socket(device_ok) \u2192 \u5E79\u7DDA\u96FB\u529B\u3002\u5E79\u7DDA\u5206\u53C9\u9935 console_ps5(console_on) \u8207 gamepad(pressed)\uFF0C\u5169\u8005 signal_out \u7528\u4E00\u500B switch \u505A AND \u5408\u6210\u8A0A\u865F\uFF0C\u518D\u9001\u9032 tv(\u6709\u5E79\u7DDA\u96FB) \u9EDE\u4EAE display\u3002\u53EA\u7528\u65E2\u6709 kind\u3002",inputs:{power:!0,mains_on:!0,console_on:!1,pressed:!1,device_ok:!0},nodes:[{id:"sw_main",kind:"switch",params:{},ui:{x:240,y:40}},{id:"sock_main",kind:"socket",params:{requireBulb:!0},ui:{x:460,y:40}},{id:"ps5",kind:"console_ps5",params:{},ui:{x:700,y:-40}},{id:"pad",kind:"gamepad",params:{label:"\u624B\u628A"},ui:{x:700,y:200}},{id:"sw_and",kind:"switch",params:{},ui:{x:940,y:80}},{id:"tv",kind:"tv",params:{label:"\u96FB\u8996"},ui:{x:1180,y:120}}],edges:[{from:["$in","power"],to:["sw_main","power_in"]},{from:["$in","mains_on"],to:["sw_main","enabled"]},{from:["sw_main","power_out"],to:["sock_main","power_in"]},{from:["$in","device_ok"],to:["sock_main","bulb_ok"]},{from:["sock_main","power_out"],to:["ps5","power_in"]},{from:["$in","console_on"],to:["ps5","enabled"]},{from:["sock_main","power_out"],to:["pad","power_in"]},{from:["$in","pressed"],to:["pad","pressed"]},{from:["ps5","signal_out"],to:["sw_and","power_in"]},{from:["pad","signal_out"],to:["sw_and","enabled"]},{from:["sock_main","power_out"],to:["tv","power_in"]},{from:["sw_and","power_out"],to:["tv","signal_in"]},{from:["tv","display"],to:["$out","display"]},{from:["ps5","signal_out"],to:["$out","console_signal"]},{from:["pad","signal_out"],to:["$out","pad_signal"]}],outputs:["tv.display","ps5.signal_out","pad.signal_out"],ui:{positions:{$in:{x:20,y:100},$out:{x:1420,y:120}}}},"twin-lamp":{id:"twin-lamp",name:"\u96D9\u982D\u71C8\uFF08\u5171\u7528\u5E79\u7DDA + \u96D9\u958B\u95DC\uFF09",layer:"L2",description:"\u540C\u4E00 power \u5E79\u7DDA\u5206\u53C9\u5230\u5DE6\u53F3\u5169\u7D44 switch\u2192socket\u2192bulb\uFF1Bbulb_ok \u7531\u5171\u7528 const \u4F9B\u7D66\u3002\u793A\u7BC4 switch/socket/bulb/const \u53EF\u91CD\u7528\u3002",inputs:{left_on:!1,right_on:!1,power:!0},nodes:[{id:"sw_l",kind:"switch",params:{},ui:{x:240,y:40}},{id:"sw_r",kind:"switch",params:{},ui:{x:240,y:240}},{id:"sock_l",kind:"socket",params:{requireBulb:!0},ui:{x:480,y:40}},{id:"sock_r",kind:"socket",params:{requireBulb:!0},ui:{x:480,y:240}},{id:"bulb_l",kind:"bulb",params:{label:"\u5DE6\u5074\u71C8\u6CE1"},ui:{x:720,y:40}},{id:"bulb_r",kind:"bulb",params:{label:"\u53F3\u5074\u71C8\u6CE1"},ui:{x:720,y:240}},{id:"ok",kind:"const",params:{value:!0},ui:{x:240,y:420}}],edges:[{from:["$in","power"],to:["sw_l","power_in"]},{from:["$in","power"],to:["sw_r","power_in"]},{from:["$in","left_on"],to:["sw_l","enabled"]},{from:["$in","right_on"],to:["sw_r","enabled"]},{from:["ok","value"],to:["sock_l","bulb_ok"]},{from:["ok","value"],to:["sock_r","bulb_ok"]},{from:["sw_l","power_out"],to:["sock_l","power_in"]},{from:["sw_r","power_out"],to:["sock_r","power_in"]},{from:["sock_l","power_out"],to:["bulb_l","power_in"]},{from:["sock_r","power_out"],to:["bulb_r","power_in"]},{from:["bulb_l","light"],to:["$out","light_left"]},{from:["bulb_r","light"],to:["$out","light_right"]},{from:["sw_l","power_out"],to:["$out","switched_left"]},{from:["sw_r","power_out"],to:["$out","switched_right"]}],outputs:["bulb_l.light","bulb_r.light"],ui:{positions:{$in:{x:20,y:160},$out:{x:960,y:160}}}},"twin-lamp-cycle":{id:"twin-lamp-cycle",name:"\u96D9\u982D\u71C8\uFF08\u55AE\u4E00\u958B\u95DC\u5FAA\u74B0\uFF09",layer:"L2",description:"\u4E00\u500B\u5FAA\u74B0\u958B\u95DC\u8F2A\u6D41\u9A45\u52D5\u5DE6\u53F3\u5169\u7D44 switch\u2192socket\u2192bulb\uFF1B\u6309\u4E00\u4E0B\u4F9D\u5E8F\u5207\u63DB\u5168\u95DC\u2192\u5DE6\u2192\u53F3\u2192\u5169\u500B\u2192\u5168\u95DC\u3002",inputs:{pressed:!1,power:!0},controls:{pressed:"momentary"},labels:{pressed:"\u958B\u95DC"},nodes:[{id:"cyc",kind:"cycle_switch",params:{},ui:{x:180,y:140}},{id:"sw_l",kind:"switch",params:{},ui:{x:400,y:40}},{id:"sw_r",kind:"switch",params:{},ui:{x:400,y:240}},{id:"sock_l",kind:"socket",params:{requireBulb:!0},ui:{x:620,y:40}},{id:"sock_r",kind:"socket",params:{requireBulb:!0},ui:{x:620,y:240}},{id:"bulb_l",kind:"bulb",params:{label:"\u5DE6\u5074\u71C8\u6CE1"},ui:{x:840,y:40}},{id:"bulb_r",kind:"bulb",params:{label:"\u53F3\u5074\u71C8\u6CE1"},ui:{x:840,y:240}},{id:"ok",kind:"const",params:{value:!0},ui:{x:400,y:420}}],edges:[{from:["$in","pressed"],to:["cyc","pressed"]},{from:["cyc","left_on"],to:["sw_l","enabled"]},{from:["cyc","right_on"],to:["sw_r","enabled"]},{from:["$in","power"],to:["sw_l","power_in"]},{from:["$in","power"],to:["sw_r","power_in"]},{from:["ok","value"],to:["sock_l","bulb_ok"]},{from:["ok","value"],to:["sock_r","bulb_ok"]},{from:["sw_l","power_out"],to:["sock_l","power_in"]},{from:["sw_r","power_out"],to:["sock_r","power_in"]},{from:["sock_l","power_out"],to:["bulb_l","power_in"]},{from:["sock_r","power_out"],to:["bulb_r","power_in"]},{from:["bulb_l","light"],to:["$out","light_left"]},{from:["bulb_r","light"],to:["$out","light_right"]},{from:["sw_l","power_out"],to:["$out","switched_left"]},{from:["sw_r","power_out"],to:["$out","switched_right"]}],outputs:["bulb_l.light","bulb_r.light"],ui:{positions:{$in:{x:20,y:160},$out:{x:1060,y:160}}}}},rooms:{bedroom:{id:"bedroom",name:"\u7C21\u6613\u81E5\u5BA4",layer:"L4",size:{w:4,d:3,h:2.5},spirit:"\u5730\u677F\uFF0F\u7246\uFF1Dstructure \u7269\u4EF6\uFF1B\u5169\u7A2E L2 \u7D44\u5716\uFF08desk-lamp / twin-lamp\uFF09",objects:[{id:"floor",kind:"structure.floor",label:"\u5730\u677F",pose:{x:0,y:0,z:0},size:{w:4,d:3}},{id:"wall-n",kind:"structure.wall",label:"\u5317\u7246",pose:{x:0,y:0,z:0},size:{w:4,h:2.5}},{id:"wall-w",kind:"structure.wall",label:"\u897F\u7246",pose:{x:0,y:0,z:3,rotY:90},size:{w:3,h:2.5}},{id:"bed-1",kind:"furniture.bed",label:"\u55AE\u4EBA\u5E8A",pose:{x:.5,y:0,z:1.5,note:"\u9760\u5DE6\u7246"},notes:"\u88AB\u52D5\u975C\u7269\uFF0C\u66AB\u7121 graph"},{id:"desk-1",kind:"furniture.desk",label:"\u66F8\u684C",pose:{x:3,y:0,z:.8,note:"\u9760\u7A97"},children:[{id:"lamp-1",kind:"device.desk_lamp",label:"\u684C\u71C8",pose:{x:.2,y:.75,z:0,note:"\u684C\u4E0A\uFF08\u76F8\u5C0D\u66F8\u684C\uFF09"},graph:"desk-lamp",params:{}}]},{id:"nightstand-1",kind:"furniture.nightstand",label:"\u5E8A\u982D\u6AC3",pose:{x:1.3,y:0,z:.75,note:"\u5E8A\u982D\u53F3\u5074"},children:[{id:"lamp-twin-1",kind:"device.twin_lamp",label:"\u96D9\u982D\u71C8",pose:{x:0,y:.5,z:0,note:"\u5E8A\u982D\u6AC3\u4E0A"},graph:"twin-lamp-cycle",params:{},notes:"\u5171\u7528 power \u5E79\u7DDA + const\uFF1B\u5DE6\u53F3\u7368\u7ACB\u958B\u95DC"}]},{id:"switch-wall-1",kind:"device.switch",label:"\u7246\u9762\u958B\u95DC",pose:{x:.1,y:1.2,z:2.5,note:"\u9580\u65C1"},graph:null,notes:"\u53EF\u65E5\u5F8C\u63A5\u5230\u4E3B\u71C8\uFF1B\u793A\u7BC4\u6E05\u55AE\u7528"}]},"game-room":{id:"game-room",name:"\u96FB\u73A9\u904A\u6232\u5BA4",layer:"L4",size:{w:4.5,d:3.5,h:2.5},spirit:"\u5730\uFF1D\u7269\u4E4B\u7D44\u5408\uFF1A\u96FB\u8996\u9760\u5317\u7246\u639B game-console-set \u5E79\u7DDA\u93C8\uFF1B\u4E3B\u6A5F\u684C\u64FA PS5\uFF0B\u624B\u628A\uFF08\u7D14\u5916\u89C0\uFF09\uFF0C\u6C99\u767C\u9762\u5411\u96FB\u8996",objects:[{id:"floor",kind:"structure.floor",label:"\u5730\u677F",pose:{x:0,y:0,z:0},size:{w:4.5,d:3.5}},{id:"wall-n",kind:"structure.wall",label:"\u5317\u7246",pose:{x:0,y:0,z:0},size:{w:4.5,h:2.5}},{id:"wall-w",kind:"structure.wall",label:"\u897F\u7246",pose:{x:0,y:0,z:3.5,rotY:90},size:{w:3.5,h:2.5}},{id:"tv-1",kind:"device.tv",label:"\u96FB\u8996",pose:{x:2.25,y:1,z:.1,note:"\u9760\u5317\u7246\u3001\u9762\u5411\u6C99\u767C"},graph:"game-console-set",params:{label:"\u96FB\u8996"},notes:"\u639B game-console-set \u5E79\u7DDA\u93C8\uFF1A\u8A66\u8DD1\u9EDE\u4EAE\u4EE5 device id tv-1 \u5C0D\u61C9 tv.display"},{id:"sofa-1",kind:"furniture.sofa",label:"\u6C99\u767C",pose:{x:2.25,y:0,z:2.9,facing:"north",note:"\u9762\u5411\u96FB\u8996"},notes:"\u88AB\u52D5\u975C\u7269"},{id:"desk-1",kind:"furniture.desk",label:"\u4E3B\u6A5F\u684C",pose:{x:3.6,y:0,z:1.6,note:"\u96FB\u8996\u65C1\u7684\u4E3B\u6A5F\u684C"},children:[{id:"console-1",kind:"device.console_ps5",label:"PS5 \u4E3B\u6A5F",pose:{x:0,y:.75,z:0,note:"\u684C\u4E0A\uFF08\u76F8\u5C0D\u4E3B\u6A5F\u684C\uFF09"},graph:null,params:{},notes:"\u5916\u89C0\u4EF6\uFF1B\u5BE6\u969B\u8A0A\u865F\u7531 tv-1 \u7684 game-console-set \u5E79\u7DDA\u93C8\u8CA0\u8CAC"},{id:"pad-1",kind:"device.gamepad",label:"\u624B\u628A",pose:{x:.3,y:.78,z:.15,note:"\u684C\u4E0A\uFF08\u76F8\u5C0D\u4E3B\u6A5F\u684C\uFF09"},graph:null,params:{label:"\u624B\u628A"},notes:"\u5916\u89C0\u4EF6"}]}]},home:{id:"home",name:"\u5BB6\uFF08\u4E09\u623F\u7D44\u5408\uFF09",layer:"L4",size:{w:14.3,d:4,h:2.5},spirit:"\u5730\uFF1D\u7269\u4E4B\u7D44\u5408\uFF1A\u623F\u9593\u672C\u8EAB\u662F\u7269\u4EF6\uFF0C\u53EF\u5BE6\u4F8B\u5316\u64FA\u9032\u66F4\u5927\u7684\u5730\uFF08ref\uFF09",objects:[{id:"bedroom-1",ref:"bedroom",label:"\u81E5\u5BA4",pose:{x:0,y:0,z:0}},{id:"living-1",ref:"living-room",label:"\u5BA2\u5EF3",pose:{x:4.4,y:0,z:0,note:"\u81E5\u5BA4\u6771\u5074\uFF0C\u4E2D\u9593\u7559\u8D70\u9053"}},{id:"game-1",ref:"game-room",label:"\u96FB\u73A9\u904A\u6232\u5BA4",pose:{x:9.8,y:0,z:0,note:"\u5BA2\u5EF3\u6771\u5074\uFF0C\u4E2D\u9593\u7559\u8D70\u9053"}}]},"living-room":{id:"living-room",name:"\u5BA2\u5EF3",layer:"L4",size:{w:5,d:4,h:2.5},spirit:"\u7B2C\u4E8C\u500B\u623F\u9593\uFF1A\u540C\u4E00\u6279\u96F6\u4EF6\uFF08desk-lamp graph\uFF09\u63DB\u500B\u5730\u91CD\u7528",objects:[{id:"floor",kind:"structure.floor",label:"\u5730\u677F",pose:{x:0,y:0,z:0},size:{w:5,d:4}},{id:"wall-n",kind:"structure.wall",label:"\u5317\u7246",pose:{x:0,y:0,z:0},size:{w:5,h:2.5}},{id:"wall-w",kind:"structure.wall",label:"\u897F\u7246",pose:{x:0,y:0,z:4,rotY:90},size:{w:4,h:2.5}},{id:"sofa-1",kind:"furniture.sofa",label:"\u6C99\u767C",pose:{x:2.5,y:0,z:3.2,note:"\u9762\u5411\u5317"},notes:"\u88AB\u52D5\u975C\u7269"},{id:"side-table-1",kind:"furniture.desk",label:"\u908A\u684C",pose:{x:4.2,y:0,z:3.2},children:[{id:"lamp-1",kind:"device.desk_lamp",label:"\u7ACB\u71C8",pose:{x:0,y:.75,z:0,note:"\u908A\u684C\u4E0A"},graph:"desk-lamp",params:{}}]}]}},catalog:{version:1,note:"\u7269\u4EF6\u63CF\u8FF0 JSON \u2192 \u65E5\u5F8C embedding \u2192 k-means\u3002\u6B64\u6A94\u70BA\u624B\u5BEB\u91D1\u6A23 catalog\u3002",objects:[{id:"switch",kind:"switch",layer:"L1",label:"\u958B\u95DC",summary:"\u96FB\u529B\u9598\u9053\uFF1Apower_in \xD7 enabled \u2192 power_out",ports:{in:["power_in","enabled"],out:["power_out"]},tags:["device","gate","electric","switch"],graph:null,reuseHint:"\u96FB\u71C8\u3001\u8A2D\u5099\u96FB\u6E90\u3001\u4EFB\u4F55 bool \u9598"},{id:"socket",kind:"socket",layer:"L1",label:"\u71C8\u5EA7",summary:"\u71C8\u5EA7\u9A57\u6536\uFF1A\u6709\u96FB\u4E14\u71C8\u6CE1\u76F8\u5BB9\u624D\u8F38\u51FA\u96FB\u529B",ports:{in:["power_in","bulb_ok"],out:["power_out"]},tags:["device","fixture","socket","electric"],graph:null,reuseHint:"\u5404\u5F0F\u71C8\u5177\u5E95\u5EA7"},{id:"bulb",kind:"bulb",layer:"L1",label:"\u71C8\u6CE1",summary:"\u88AB\u52D5\uFF1A\u96FB\u529B \u2192 \u5149",ports:{in:["power_in"],out:["light"]},tags:["device","emitter","light","bulb"],graph:null,reuseHint:"\u767C\u5149\u5143\u4EF6"},{id:"desk_lamp",kind:"device.desk_lamp",layer:"L2",label:"\u684C\u71C8",summary:"\u7D44\u4EF6\uFF1Aintent \u2192 switch \u2192 socket \u2192 bulb \u2192 light",ports:{in:["enabled","power","bulb_ok"],out:["light"]},tags:["device","lamp","furniture","light"],graph:"desk-lamp",reuseHint:"\u623F\u9593\u7167\u660E\u3001\u66F8\u684C\u914D\u4EF6"},{id:"twin_lamp",kind:"device.twin_lamp",layer:"L2",label:"\u96D9\u982D\u71C8",summary:"\u5171\u7528 power \u5E79\u7DDA + const(bulb_ok)\uFF1B\u5DE6\u53F3\u5404\u4E00\u7D44 switch\u2192socket\u2192bulb",ports:{in:["left_on","right_on","power"],out:["light_left","light_right"]},tags:["device","lamp","furniture","light","shared","dual"],graph:"twin-lamp",reuseHint:"\u793A\u7BC4\u5171\u7528\u5E79\u7DDA\u8207\u53EF\u91CD\u7528 switch/socket/bulb/const\uFF1B\u5E8A\u982D\u96D9\u71C8\u3001\u96D9\u51FA\u53E3\u71C8\u5177"},{id:"furniture.bed",kind:"furniture.bed",layer:"L3",label:"\u5E8A",summary:"\u88AB\u52D5\u975C\u7269\uFF08\u66AB\u7121 graph\uFF09",ports:{in:[],out:[]},tags:["furniture","bed","static"],graph:null,reuseHint:"\u81E5\u5BA4\u4F48\u5C40"},{id:"furniture.desk",kind:"furniture.desk",layer:"L3",label:"\u66F8\u684C",summary:"\u88AB\u52D5\u975C\u7269\uFF08\u66AB\u7121 graph\uFF09",ports:{in:[],out:[]},tags:["furniture","desk","static"],graph:null,reuseHint:"\u623F\u9593\u4F48\u5C40"},{id:"retrig_blink_bulb",kind:"retrig_blink_bulb",layer:"L1",label:"retrig_blink_bulb",summary:"\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF1A\u9996\u6B21\u958B\u6046\u4EAE\uFF0C\u95DC\u6389\u5F8C 2 \u79D2\u5167\u518D\u958B\u5247\u9583\u720D\uFF0C\u76F4\u5230\u95DC\u6389\u624D\u91CD\u7F6E\u3002",tags:["device","light","switch","blink","stateful","timer"],ports:{in:["power_in","enabled","time"],out:["light","blinking"]},graph:null,reuseHint:"\u6211\u9700\u8981\u4E00\u500B\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF0C\u7B2C\u4E00\u6B21\u958B\u5C31\u662F\u4EAE\uFF0C\u95DC\u5C31\u662F\u95DC\u4E0A\uFF0C\u4F46\u5169\u79D2\u5167\u518D\u958B\u7B2C\u6B21\uFF0C\u5C31\u662F\u9583\u720D\uFF0C\u76F4\u5230\u95DC\u6389\u624D\u91CD\u4F86"},{id:"structure.floor",kind:"structure.floor",layer:"L3",label:"\u5730\u677F",summary:"\u7D50\u69CB\u4EF6\uFF1A\u623F\u9593\u7684\u5730\u9762\uFF0Csize {w,d}\uFF1B\u5730\uFF1D\u7269\u4E4B\u7D44\u5408\u7684\u5E95\u5C64",ports:{in:[],out:[]},tags:["structure","floor","static","place"],graph:null,reuseHint:"\u4EFB\u4F55\u623F\u9593\uFF0F\u7A7A\u9593\u7684\u5730\u9762"},{id:"structure.wall",kind:"structure.wall",layer:"L3",label:"\u7246",summary:"\u7D50\u69CB\u4EF6\uFF1A\u6CBF\u5C40\u90E8 x \u8EF8\u7684\u7246\u9762\uFF0Csize {w:\u9577, h:\u9AD8}\uFF0Cpose.rotY \u8F49\u5411",ports:{in:[],out:[]},tags:["structure","wall","static","place"],graph:null,reuseHint:"\u623F\u9593\u908A\u754C\u3001\u9694\u9593"},{id:"structure.doorway",kind:"structure.doorway",layer:"L3",label:"\u9580\u53E3",summary:"\u7D50\u69CB\u4EF6\uFF1A\u623F\u8207\u623F\u7684\u9023\u901A\u53E3\uFF1B\u65E5\u5F8C\u53EF\u639B\u9580\u7684 graph\uFF08\u958B\uFF0F\u95DC\uFF0F\u9396\uFF09",ports:{in:[],out:[]},tags:["structure","doorway","door","static","place","link"],graph:null,reuseHint:"\u591A\u623F\u9593\u9023\u901A\uFF1B\u672A\u4F86\u4E8B\u4EF6\u93C8\uFF08\u958B\u9580\u2192\u901A\u884C\uFF09"},{id:"furniture.sofa",kind:"furniture.sofa",layer:"L3",label:"\u6C99\u767C",summary:"\u88AB\u52D5\u975C\u7269\uFF08\u66AB\u7121 graph\uFF09",ports:{in:[],out:[]},tags:["furniture","sofa","static"],graph:null,reuseHint:"\u5BA2\u5EF3\u4F48\u5C40"},{id:"place.room",kind:"place.room",layer:"L4",label:"\u623F\u9593\uFF08\u53EF\u5BE6\u4F8B\u5316\uFF09",summary:"\u5730\uFF1D\u7269\u4E4B\u7D44\u5408\uFF1Aroom plan \u4EE5 ref \u7576\u7269\u4EF6\u64FA\u9032\u66F4\u5927\u7684 plan\uFF08\u5982 home\uFF09",ports:{in:[],out:[]},tags:["place","room","composite","instance"],graph:null,reuseHint:"\u591A\u623F\u9593\u7D44\u5408\uFF1Ahome = bedroom \u5BE6\u4F8B + living-room \u5BE6\u4F8B"},{id:"console_ps5",kind:"console_ps5",layer:"L1",label:"console_ps5",summary:"PS5 \u4E3B\u6A5F\u2014\u2014\u6709\u96FB\u4E14\u958B\u6A5F\u70BA\u771F\u624D\u8F38\u51FA bool \u8A0A\u865F\uFF0C\u5426\u5247\u5F85\u6A5F\u3002",tags:["device","console","gate","power","signal"],ports:{in:["power_in","enabled"],out:["signal_out"]},graph:null,reuseHint:"\u505A console_ps5 \u4E3B\u6A5F\uFF1Ain power_in(power)\u3001\u958B\u6A5F\u65D7\u6A19\u7528 params.on \u6216 enabled(bool)\uFF1Bout signal_out(bool)\u3002tick \u908F\u8F2F\uFF1A\u6709\u96FB(power_in) \u4E14 \u958B\u6A5F\u70BA\u771F \u624D s"},{id:"gamepad",kind:"gamepad",layer:"L1",label:"gamepad",summary:"\u904A\u6232\u624B\u628A\u2014\u2014\u6709\u96FB\u4E14\u6309\u9375\u6309\u4E0B\u624D\u8F38\u51FA bool \u8A0A\u865F\uFF0C\u5426\u5247\u975C\u9ED8\u3002",tags:["device","gamepad","gate","power","input"],ports:{in:["power_in","pressed"],out:["signal_out"]},graph:null,reuseHint:"\u505A gamepad \u624B\u628A\uFF1Ain power_in(power) \u8207 pressed(bool)\uFF1Bout signal_out(bool)\u3002tick \u908F\u8F2F\uFF1A\u6709\u96FB\u4E14 pressed \u70BA\u771F \u624D signal_out=true\u3002\u53EF\u7528 params."},{id:"tv",kind:"tv",layer:"L1",label:"tv",summary:"\u96FB\u8996\u7A4D\u6728\u2014\u2014\u6709\u96FB\u4E14\u8A0A\u865F\u70BA\u771F\u624D\u9EDE\u4EAE\u756B\u9762\uFF0C\u5426\u5247\u9ED1\u756B\u9762\u3002",tags:["device","tv","display","emitter","light"],ports:{in:["power_in","signal_in"],out:["display"]},graph:null,reuseHint:"\u505A tv \u96FB\u8996\uFF1Ain power_in(power) \u8207 signal_in(bool)\uFF1Bout display(light)\u3002tick \u908F\u8F2F\uFF1A\u6709\u96FB\u4E14 signal_in \u70BA\u771F \u624D display=true(\u4EAE)\uFF0C\u5426\u5247\u7184\u3002\u767C events "},{id:"device.tv",kind:"device.tv",layer:"L2",label:"\u96FB\u8996",summary:"\u623F\u9593\u7528\u96FB\u8996\u88DD\u7F6E\uFF1A\u53EF\u639B game-console-set \u5E79\u7DDA\u93C8\u9EDE\u4EAE display",ports:{in:["power_in","signal_in"],out:["display"]},tags:["device","tv","display","emitter","light","furniture"],graph:null,reuseHint:"\u904A\u6232\u5BA4\uFF0F\u5BA2\u5EF3\u7684\u96FB\u8996\uFF1B\u639B game-console-set \u986F\u793A\u756B\u9762"},{id:"device.console_ps5",kind:"device.console_ps5",layer:"L2",label:"PS5 \u4E3B\u6A5F",summary:"\u623F\u9593\u7528 PS5 \u88DD\u7F6E\uFF1A\u6709\u96FB\u4E14\u958B\u6A5F\u624D\u8F38\u51FA signal_out",ports:{in:["power_in","enabled"],out:["signal_out"]},tags:["device","console","ps5","furniture"],graph:null,reuseHint:"\u904A\u6232\u5BA4\u4E3B\u6A5F\u684C\u4E0A\u7684\u904A\u6232\u4E3B\u6A5F"},{id:"device.gamepad",kind:"device.gamepad",layer:"L2",label:"\u624B\u628A",summary:"\u623F\u9593\u7528\u624B\u628A\u88DD\u7F6E\uFF1A\u6709\u96FB\u4E14 pressed \u624D\u8F38\u51FA signal_out",ports:{in:["power_in","pressed"],out:["signal_out"]},tags:["device","gamepad","input","furniture"],graph:null,reuseHint:"\u904A\u6232\u5BA4\u4E3B\u6A5F\u684C\u4E0A\u7684\u904A\u6232\u624B\u628A"},{id:"device.game_console_set",kind:"device.game_console_set",layer:"L3",label:"\u904A\u6232\u4E3B\u6A5F\u7D44",summary:"\u7D44\u4EF6\uFF1A\u5E79\u7DDA\u96FB\u529B \u2192 PS5 \xD7 \u624B\u628A \u2192 switch(AND) \u2192 tv display\uFF08\u53EA\u7528\u65E2\u6709 kind\uFF09",ports:{in:["power","mains_on","console_on","pressed","device_ok"],out:["display","console_signal","pad_signal"]},tags:["device","console","tv","gamepad","composite","signal"],graph:"game-console-set",reuseHint:"\u904A\u6232\u5BA4\uFF1A\u4E00\u9375\u7D44\u51FA\u4E3B\u6A5F\u555F\u52D5\u93C8\u9EDE\u4EAE\u96FB\u8996"},{id:"cycle_switch",kind:"cycle_switch",layer:"L1",label:"\u5FAA\u74B0\u958B\u95DC",summary:"\u5FAA\u74B0\u958B\u95DC\uFF1A\u6309\u4E00\u4E0B\u63DB\u4E00\u6BB5\uFF0C\u5168\u95DC\u2192\u5DE6\u2192\u53F3\u2192\u5169\u500B\u2192\u5168\u95DC",ports:{in:["pressed"],out:["left_on","right_on","mode"]},tags:["device","switch","cycle","stateful"],graph:null,reuseHint:"\u96D9\u982D\u71C8\u53EA\u7528\u4E00\u500B\u958B\u95DC\uFF1A\u6309\u7B2C\u4E00\u6B21\u5DE6\u71C8\u4EAE\u3001\u7B2C\u4E8C\u6B21\u53F3\u71C8\u4EAE\u3001\u7B2C\u4E09\u6B21\u5169\u500B\u90FD\u4EAE\u3001\u7B2C\u56DB\u6B21\u5168\u95DC\uFF0C\u5F80\u5FA9\u5FAA\u74B0"},{id:"twin_lamp_cycle",kind:"device.twin_lamp",layer:"L2",label:"\u96D9\u982D\u71C8\uFF08\u5FAA\u74B0\u958B\u95DC\uFF09",summary:"\u4E00\u500B\u5FAA\u74B0\u958B\u95DC\u8F2A\u6D41\u9A45\u52D5\u5DE6\u53F3\u5169\u7D44 switch\u2192socket\u2192bulb\uFF1B\u5168\u95DC\u2192\u5DE6\u2192\u53F3\u2192\u5169\u500B\u2192\u5168\u95DC",ports:{in:["pressed","power"],out:["light_left","light_right"]},tags:["device","lamp","furniture","light","cycle","dual"],graph:"twin-lamp-cycle",reuseHint:"\u81E5\u5BA4\u5E8A\u982D\u96D9\u982D\u71C8\uFF1A\u55AE\u4E00\u958B\u95DC\u5FAA\u74B0\u5207\u63DB\u5DE6\u71C8\uFF0F\u53F3\u71C8\uFF0F\u96D9\u4EAE\uFF0F\u5168\u95DC"}]},wishes:[{type:"node",kind:"retrig_blink_bulb",title:"\u91CD\u89F8\u767C\u9583\u720D\u71C8\u6CE1",file:"src/nodes/retrig_blink_bulb.mjs",wish:"\u6211\u9700\u8981\u4E00\u500B\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF0C\u7B2C\u4E00\u6B21\u958B\u5C31\u662F\u4EAE\uFF0C\u95DC\u5C31\u662F\u95DC\u4E0A\uFF0C\u4F46\u5169\u79D2\u5167\u518D\u958B\u7B2C\u6B21\uFF0C\u5C31\u662F\u9583\u720D\uFF0C\u76F4\u5230\u95DC\u6389\u624D\u91CD\u4F86",wishSource:"\u4F7F\u7528\u8005\u539F\u6587\uFF08catalog \u7684 reuseHint\uFF09",summary:"\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF1A\u9996\u6B21\u958B\u6046\u4EAE\uFF0C\u95DC\u6389\u5F8C 2 \u79D2\u5167\u518D\u958B\u5247\u9583\u720D\uFF0C\u76F4\u5230\u95DC\u6389\u624D\u91CD\u7F6E\u3002",portsIn:"power_in, enabled, time",portsOut:"light, blinking",note:"\u300C\u5169\u79D2\u5167\u300D\u4F86\u81EA\u8A31\u9858\uFF1B\u9583\u720D\u7684\u534A\u9031\u671F 0.25 \u79D2\u8A31\u9858\u6C92\u63D0\uFF0C\u662F AI \u81EA\u5DF1\u5B9A\u7684\u3002",source:`/**\r
 * L1 \u539F\u5B50\uFF1A\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF08\u91CD\u89F8\u767C\u9583\u720D\u71C8\u6CE1\uFF09\r
 * \u7B2C\u4E00\u6B21\u958B \u2192 \u6046\u4EAE\uFF1B\u95DC \u2192 \u7184\u6EC5\u4E26\u8A18\u9304\u6642\u523B\uFF1B\r
 * \u95DC\u6389\u5F8C 2 \u79D2\u5167\u518D\u958B \u2192 \u9032\u5165\u9583\u720D\u6A21\u5F0F\uFF0C\u76F4\u5230\u95DC\u6389\u624D\u91CD\u7F6E\u56DE\u521D\u59CB\u72C0\u614B\u3002\r
 * in: power_in, enabled, time \u2192 out: light, blinking\r
 * time \u70BA\u5916\u90E8\u6642\u9418\uFF08\u79D2\uFF09\uFF1B\u672A\u63A5\u7DDA\u6642\u8996\u70BA 0\uFF08\u96E2\u6563\u4E16\u754C\u9000\u5316\uFF1A\u4EFB\u4F55\u518D\u958B\u90FD\u7B97\u7A97\u5167\uFF09\u3002\r
 */\r
\r
export const meta = {\r
  kind: "retrig_blink_bulb",\r
  layer: "L1",\r
  description:\r
    "\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF1A\u9996\u6B21\u958B\u6046\u4EAE\u3001\u95DC\u5F8C 2 \u79D2\u5167\u518D\u958B\u5247\u9583\u720D\uFF0C\u95DC\u6389\u5F8C\u91CD\u7F6E",\r
  tags: ["device", "light", "switch", "blink", "stateful", "timer"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      enabled: "bool",\r
      time: "number",\r
    },\r
    out: {\r
      light: "light",\r
      blinking: "bool",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, enabled?: boolean, time?: number }} inputs\r
 * @param {{ prev_enabled?: boolean, mode?: string, off_at?: number|null, blink_start?: number }} state\r
 * @param {{ label?: string, retrigger_window?: number, blink_interval?: number }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const windowSec = Number.isFinite(params.retrigger_window)\r
    ? params.retrigger_window\r
    : 2;\r
  const halfPeriod =\r
    Number.isFinite(params.blink_interval) && params.blink_interval > 0\r
      ? params.blink_interval\r
      : 0.25;\r
  const name = params.label ? String(params.label) : "\u71C8\u6CE1";\r
\r
  const enabled = Boolean(inputs.enabled);\r
  const powered = Boolean(inputs.power_in);\r
  const t = Number.isFinite(inputs.time) ? Number(inputs.time) : 0;\r
\r
  const prevEnabled = Boolean(state.prev_enabled);\r
  let mode = state.mode === "steady" || state.mode === "blink" ? state.mode : "off";\r
  let offAt = Number.isFinite(state.off_at) ? state.off_at : null;\r
  let blinkStart = Number.isFinite(state.blink_start) ? state.blink_start : 0;\r
  const events = [];\r
\r
  if (enabled && !prevEnabled) {\r
    // \u4E0A\u5347\u7DE3\uFF1A\u5224\u65B7\u662F\u5426\u843D\u5728\u91CD\u89F8\u767C\u7A97\u5167\r
    if (offAt !== null && t - offAt <= windowSec) {\r
      mode = "blink";\r
      blinkStart = t;\r
      events.push({\r
        type: "bulb_blink_start",\r
        message: \`\${name}\u65BC \${windowSec} \u79D2\u5167\u91CD\u958B\uFF1A\u9032\u5165\u9583\u720D\u6A21\u5F0F\`,\r
      });\r
    } else {\r
      mode = "steady";\r
      events.push({ type: "bulb_steady_on", message: \`\${name}\u6046\u4EAE\` });\r
    }\r
  } else if (!enabled && prevEnabled) {\r
    // \u4E0B\u964D\u7DE3\uFF1A\u9583\u720D\u4E2D\u95DC\u9589 \u2192 \u5B8C\u5168\u91CD\u7F6E\uFF1B\u6046\u4EAE\u4E2D\u95DC\u9589 \u2192 \u8A18\u9304\u95DC\u9589\u6642\u523B\r
    if (mode === "blink") {\r
      offAt = null;\r
      events.push({\r
        type: "bulb_reset",\r
        message: \`\${name}\u95DC\u9589\uFF1A\u9583\u720D\u7D50\u675F\uFF0C\u91CD\u7F6E\u56DE\u521D\u59CB\u72C0\u614B\`,\r
      });\r
    } else {\r
      offAt = t;\r
      events.push({ type: "bulb_off", message: \`\${name}\u7184\u6EC5\` });\r
    }\r
    mode = "off";\r
  }\r
\r
  let light = false;\r
  let blinking = false;\r
  if (enabled && powered && mode === "steady") {\r
    light = true;\r
  } else if (enabled && powered && mode === "blink") {\r
    blinking = true;\r
    light = Math.floor((t - blinkStart) / halfPeriod) % 2 === 0;\r
  }\r
\r
  return {\r
    outputs: { light, blinking },\r
    state: {\r
      prev_enabled: enabled,\r
      mode,\r
      off_at: offAt,\r
      blink_start: blinkStart,\r
    },\r
    events,\r
  };\r
}\r
`,chat:{user:"\u6211\u9700\u8981\u4E00\u500B\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF0C\u7B2C\u4E00\u6B21\u958B\u5C31\u662F\u4EAE\uFF0C\u95DC\u5C31\u662F\u95DC\u4E0A\uFF0C\u4F46\u5169\u79D2\u5167\u518D\u958B\u7B2C\u6B21\uFF0C\u5C31\u662F\u9583\u720D\uFF0C\u76F4\u5230\u95DC\u6389\u624D\u91CD\u4F86",ai:"\u505A\u597D\u4E86\uFF1A\u9583\u720D\u71C8\u6CE1\u3002",note:"\u300C\u5169\u79D2\u5167\u300D\u662F\u4F60\u8AAA\u7684\uFF1B\u9583\u720D\u901F\u5EA6 0.25 \u79D2\u662F AI \u81EA\u5DF1\u5B9A\u7684\u3002",action:{label:"\u8A66\u8A66\u770B",type:"part",kind:"retrig_blink_bulb"}}},{type:"chain",title:"\u5F9E\u623F\u9593\u5012\u63A8\uFF1A\u4E00\u9593\u96FB\u73A9\u904A\u6232\u5BA4",chat:{user:"\u6211\u8981\u4E00\u9593\u96FB\u73A9\u904A\u6232\u5BA4",userTag:"\u5927\u610F\uFF0C\u539F\u8A71\u6C92\u5B58\u6A94",ai:"\u7F3A\u904A\u6232\u4E3B\u6A5F\u3001\u624B\u628A\u3001\u96FB\u8996\uFF1A\u505A\u4E86\u4E09\u500B\u96F6\u4EF6\uFF0C\u63A5\u6210\u904A\u6232\u4E3B\u6A5F\u7D44\uFF0C\u64FA\u9032\u904A\u6232\u5BA4\u3002",action:{label:"\u53BB\u770B\u770B",type:"object",path:"game-1.tv-1",room:"game-1"}},steps:[{label:"\u5728\u2463\u623F\u9593\u9801\u5C0D AI \u8AAA\u8981\u4E00\u9593\u96FB\u73A9\u904A\u6232\u5BA4",detail:"floating AI \u4F9D\u76EE\u524D\u623F\u9593\u5217\u51FA\u7F3A\u7684\u6771\u897F\uFF0C\u81EA\u52D5\u56DE\u2460\u8A31\u9858\u96F6\u4EF6\u3001\u2461\u8A31\u9858\u7D44\u5716\uFF08README \u7BC4\u4F8B\uFF1B\u7576\u6642\u7684\u5C0D\u8A71\u6C92\u6709\u5B58\u6A94\uFF09\u3002"},{label:"AI \u628A\u7F3A\u7684\u96F6\u4EF6\u62C6\u6210\u898F\u683C\uFF0C\u9010\u4E00\u8A31\u9858\u6210\u7A4D\u6728",items:[{file:"src/nodes/console_ps5.mjs",spec:"\u505A console_ps5 \u4E3B\u6A5F\uFF1Ain power_in(power)\u3001\u958B\u6A5F\u65D7\u6A19\u7528 params.on \u6216 enabled(bool)\uFF1Bout signal_out(bool)\u3002tick \u908F\u8F2F\uFF1A\u6709\u96FB(power_in) \u4E14 \u958B\u6A5F\u70BA\u771F \u624D s",summary:"PS5 \u4E3B\u6A5F\u2014\u2014\u6709\u96FB\u4E14\u958B\u6A5F\u70BA\u771F\u624D\u8F38\u51FA bool \u8A0A\u865F\uFF0C\u5426\u5247\u5F85\u6A5F\u3002",source:`/**\r
 * L1 \u539F\u5B50\uFF1APS5 \u4E3B\u6A5F\uFF08\u96FB\u529B \xD7 \u958B\u6A5F\u65D7\u6A19 \u2192 \u8A0A\u865F\u8F38\u51FA\uFF09\r
 * in: power_in, enabled \u2192 out: signal_out\r
 * \u958B\u6A5F\u65D7\u6A19\u53EF\u7528 inputs.enabled \u6216 params.on\u3002\r
 */\r
\r
export const meta = {\r
  kind: "console_ps5",\r
  layer: "L1",\r
  description: "\u4E3B\u6A5F\u9598\u9053\uFF1A\u6709\u96FB\u4E14\u958B\u6A5F\u70BA\u771F\u624D\u8F38\u51FA\u8A0A\u865F\uFF0C\u5426\u5247\u5F85\u6A5F",\r
  tags: ["device", "console", "gate", "power"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      enabled: "bool",\r
    },\r
    out: {\r
      signal_out: "bool",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, enabled?: boolean }} inputs\r
 * @param {{ on?: boolean }} state\r
 * @param {{ on?: boolean }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const powerIn = Boolean(inputs.power_in);\r
  // \u958B\u6A5F\u65D7\u6A19\uFF1Ainputs.enabled \u512A\u5148\uFF0C\u9000\u56DE params.on\r
  const on = inputs.enabled !== undefined ? Boolean(inputs.enabled) : Boolean(params.on);\r
\r
  const signalOut = powerIn && on;\r
  const events = [];\r
\r
  if (!powerIn) {\r
    events.push({ type: "console_no_power" });\r
  } else if (on) {\r
    events.push({ type: "console_power_on", signal: true });\r
  } else {\r
    events.push({ type: "console_standby" });\r
  }\r
\r
  return {\r
    outputs: { signal_out: signalOut },\r
    state,\r
    events,\r
  };\r
}\r
`},{file:"src/nodes/gamepad.mjs",spec:"\u505A gamepad \u624B\u628A\uFF1Ain power_in(power) \u8207 pressed(bool)\uFF1Bout signal_out(bool)\u3002tick \u908F\u8F2F\uFF1A\u6709\u96FB\u4E14 pressed \u70BA\u771F \u624D signal_out=true\u3002\u53EF\u7528 params.",summary:"\u904A\u6232\u624B\u628A\u2014\u2014\u6709\u96FB\u4E14\u6309\u9375\u6309\u4E0B\u624D\u8F38\u51FA bool \u8A0A\u865F\uFF0C\u5426\u5247\u975C\u9ED8\u3002",source:`/**\r
 * L1 \u539F\u5B50\uFF1A\u904A\u6232\u624B\u628A\uFF08\u96FB\u529B \xD7 \u6309\u4E0B \u2192 \u8A0A\u865F\u8F38\u51FA\uFF09\r
 * in: power_in, pressed \u2192 out: signal_out\r
 * \u6709\u96FB\u4E14\u6309\u9375\u6309\u4E0B\u624D\u8F38\u51FA\u8A0A\u865F\uFF0C\u5426\u5247\u975C\u9ED8\u3002\r
 */\r
\r
export const meta = {\r
  kind: "gamepad",\r
  layer: "L1",\r
  description: "\u624B\u628A\u9598\u9053\uFF1A\u6709\u96FB\u4E14\u6309\u9375\u6309\u4E0B\u624D\u8F38\u51FA\u8A0A\u865F\uFF0C\u5426\u5247\u975C\u9ED8",\r
  tags: ["device", "gamepad", "gate", "power", "input"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      pressed: "bool",\r
    },\r
    out: {\r
      signal_out: "bool",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, pressed?: boolean }} inputs\r
 * @param {object} state\r
 * @param {{ label?: string }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const powerIn = Boolean(inputs.power_in);\r
  const pressed = Boolean(inputs.pressed);\r
\r
  const signalOut = powerIn && pressed;\r
  const label = params.label || "\u624B\u628A";\r
  const events = [];\r
\r
  if (!powerIn) {\r
    events.push({ type: "gamepad_no_power", message: \`\${label}\u6C92\u96FB\` });\r
  } else if (pressed) {\r
    events.push({ type: "gamepad_pressed", message: \`\${label}\u8F38\u5165\`, signal: true });\r
  } else {\r
    events.push({ type: "gamepad_idle", message: \`\${label}\u5F85\u6A5F\` });\r
  }\r
\r
  return {\r
    outputs: { signal_out: signalOut },\r
    state,\r
    events,\r
  };\r
}\r
`},{file:"src/nodes/tv.mjs",spec:"\u505A tv \u96FB\u8996\uFF1Ain power_in(power) \u8207 signal_in(bool)\uFF1Bout display(light)\u3002tick \u908F\u8F2F\uFF1A\u6709\u96FB\u4E14 signal_in \u70BA\u771F \u624D display=true(\u4EAE)\uFF0C\u5426\u5247\u7184\u3002\u767C events ",summary:"\u96FB\u8996\u7A4D\u6728\u2014\u2014\u6709\u96FB\u4E14\u8A0A\u865F\u70BA\u771F\u624D\u9EDE\u4EAE\u756B\u9762\uFF0C\u5426\u5247\u9ED1\u756B\u9762\u3002",source:`/**\r
 * L1 \u539F\u5B50\uFF1A\u96FB\u8996\uFF08\u96FB\u529B \xD7 \u8A0A\u865F \u2192 \u756B\u9762\u5149\uFF09\r
 * in: power_in, signal_in \u2192 out: display\r
 * \u6709\u96FB\u4E14 signal_in \u70BA\u771F\u624D\u9EDE\u4EAE\u756B\u9762\uFF0C\u5426\u5247\u9ED1\u756B\u9762\u3002\r
 */\r
\r
export const meta = {\r
  kind: "tv",\r
  layer: "L1",\r
  description: "\u96FB\u8996\uFF1A\u6709\u96FB\u4E14\u6709\u8A0A\u865F\u624D\u4EAE\u756B\u9762\uFF0C\u5426\u5247\u9ED1\u756B\u9762",\r
  tags: ["device", "tv", "display", "emitter", "light"],\r
  ports: {\r
    in: {\r
      power_in: "power",\r
      signal_in: "bool",\r
    },\r
    out: {\r
      display: "light",\r
    },\r
  },\r
};\r
\r
/**\r
 * @param {{ power_in?: boolean, signal_in?: boolean }} inputs\r
 * @param {object} state\r
 * @param {{ label?: string }} params\r
 */\r
export function tick(inputs, state = {}, params = {}) {\r
  const powerIn = Boolean(inputs.power_in);\r
  const signalIn = Boolean(inputs.signal_in);\r
\r
  const display = powerIn && signalIn;\r
  const label = params.label || "\u96FB\u8996";\r
  const events = [];\r
\r
  if (!powerIn) {\r
    events.push({ type: "tv_no_power", message: \`\${label}\u6C92\u96FB\`, light: false });\r
  } else if (signalIn) {\r
    events.push({ type: "tv_display", message: \`\${label}\u986F\u793A\u756B\u9762\`, light: true });\r
  } else {\r
    events.push({ type: "tv_black", message: \`\${label}\u9ED1\u756B\u9762\`, light: false });\r
  }\r
\r
  return {\r
    outputs: { display },\r
    state,\r
    events,\r
  };\r
}\r
`}]},{label:"\u8A31\u9858\u7D44\u5716\uFF1A\u53EA\u80FD\u7528\u65E2\u6709\u96F6\u4EF6\uFF0C\u7D44\u4E0D\u51FA\u4F86\u5C31\u56DE\u7F3A\u4EF6",items:[{file:"src/graphs/game-console-set.json",summary:"\u5171\u7528\u5E79\u7DDA\uFF1Apower \xD7 mains_on \u2192 switch \u2192 socket(device_ok) \u2192 \u5E79\u7DDA\u96FB\u529B\u3002\u5E79\u7DDA\u5206\u53C9\u9935 console_ps5(console_on) \u8207 gamepad(pressed)\uFF0C\u5169\u8005 signal_out \u7528\u4E00\u500B switch \u505A AND \u5408\u6210\u8A0A\u865F\uFF0C\u518D\u9001\u9032 tv(\u6709\u5E79\u7DDA\u96FB) \u9EDE\u4EAE display\u3002\u53EA\u7528\u65E2\u6709 kind\u3002",source:`{
  "id": "game-console-set",
  "name": "\u904A\u6232\u4E3B\u6A5F\u555F\u52D5\u93C8\uFF08\u5E79\u7DDA\u96FB\u529B + PS5 \xD7 \u624B\u628A \u2192 \u96FB\u8996\u756B\u9762\uFF09",
  "layer": "L2",
  "description": "\u5171\u7528\u5E79\u7DDA\uFF1Apower \xD7 mains_on \u2192 switch \u2192 socket(device_ok) \u2192 \u5E79\u7DDA\u96FB\u529B\u3002\u5E79\u7DDA\u5206\u53C9\u9935 console_ps5(console_on) \u8207 gamepad(pressed)\uFF0C\u5169\u8005 signal_out \u7528\u4E00\u500B switch \u505A AND \u5408\u6210\u8A0A\u865F\uFF0C\u518D\u9001\u9032 tv(\u6709\u5E79\u7DDA\u96FB) \u9EDE\u4EAE display\u3002\u53EA\u7528\u65E2\u6709 kind\u3002",
  "inputs": {
    "power": true,
    "mains_on": true,
    "console_on": false,
    "pressed": false,
    "device_ok": true
  },
  "nodes": [
    {
      "id": "sw_main",
      "kind": "switch",
      "params": {},
      "ui": {
        "x": 240,
        "y": 40
      }
    },
    {
      "id": "sock_main",
      "kind": "socket",
      "params": {
        "requireBulb": true
      },
      "ui": {
        "x": 460,
        "y": 40
      }
    },
    {
      "id": "ps5",
      "kind": "console_ps5",
      "params": {},
      "ui": {
        "x": 700,
        "y": -40
      }
    },
    {
      "id": "pad",
      "kind": "gamepad",
      "params": {
        "label": "\u624B\u628A"
      },
      "ui": {
        "x": 700,
        "y": 200
      }
    },
    {
      "id": "sw_and",
      "kind": "switch",
      "params": {},
      "ui": {
        "x": 940,
        "y": 80
      }
    },
    {
      "id": "tv",
      "kind": "tv",
      "params": {
        "label": "\u96FB\u8996"
      },
      "ui": {
        "x": 1180,
        "y": 120
      }
    }
  ],
  "edges": [
    {
      "from": [
        "$in",
        "power"
      ],
      "to": [
        "sw_main",
        "power_in"
      ]
    },
    {
      "from": [
        "$in",
        "mains_on"
      ],
      "to": [
        "sw_main",
        "enabled"
      ]
    },
    {
      "from": [
        "sw_main",
        "power_out"
      ],
      "to": [
        "sock_main",
        "power_in"
      ]
    },
    {
      "from": [
        "$in",
        "device_ok"
      ],
      "to": [
        "sock_main",
        "bulb_ok"
      ]
    },
    {
      "from": [
        "sock_main",
        "power_out"
      ],
      "to": [
        "ps5",
        "power_in"
      ]
    },
    {
      "from": [
        "$in",
        "console_on"
      ],
      "to": [
        "ps5",
        "enabled"
      ]
    },
    {
      "from": [
        "sock_main",
        "power_out"
      ],
      "to": [
        "pad",
        "power_in"
      ]
    },
    {
      "from": [
        "$in",
        "pressed"
      ],
      "to": [
        "pad",
        "pressed"
      ]
    },
    {
      "from": [
        "ps5",
        "signal_out"
      ],
      "to": [
        "sw_and",
        "power_in"
      ]
    },
    {
      "from": [
        "pad",
        "signal_out"
      ],
      "to": [
        "sw_and",
        "enabled"
      ]
    },
    {
      "from": [
        "sock_main",
        "power_out"
      ],
      "to": [
        "tv",
        "power_in"
      ]
    },
    {
      "from": [
        "sw_and",
        "power_out"
      ],
      "to": [
        "tv",
        "signal_in"
      ]
    },
    {
      "from": [
        "tv",
        "display"
      ],
      "to": [
        "$out",
        "display"
      ]
    },
    {
      "from": [
        "ps5",
        "signal_out"
      ],
      "to": [
        "$out",
        "console_signal"
      ]
    },
    {
      "from": [
        "pad",
        "signal_out"
      ],
      "to": [
        "$out",
        "pad_signal"
      ]
    }
  ],
  "outputs": [
    "tv.display",
    "ps5.signal_out",
    "pad.signal_out"
  ]
}`}]},{label:"\u64FA\u9032\u904A\u6232\u5BA4\uFF0Chome \u7528 ref \u628A\u4E09\u500B\u623F\u9593\u5BE6\u4F8B\u5316\u6210\u4E00\u500B\u5BB6",items:[{file:"src/rooms/game-room.json",summary:"\u96FB\u73A9\u904A\u6232\u5BA4"},{file:"src/rooms/home.json",summary:"\u5BB6\uFF08\u4E09\u623F\u7D44\u5408\uFF09\uFF1Abedroom + living-room + game-room"}]}]},{type:"node",kind:"cycle_switch",title:"\u5FAA\u74B0\u958B\u95DC",file:"src/nodes/cycle_switch.mjs",wish:"\u96D9\u982D\u71C8\u53EA\u7528\u4E00\u500B\u958B\u95DC\uFF1A\u6309\u7B2C\u4E00\u6B21\u5DE6\u71C8\u4EAE\u3001\u7B2C\u4E8C\u6B21\u53F3\u71C8\u4EAE\u3001\u7B2C\u4E09\u6B21\u5169\u500B\u90FD\u4EAE\u3001\u7B2C\u56DB\u6B21\u5168\u95DC\uFF0C\u5F80\u5FA9\u5FAA\u74B0",wishSource:"\u4F7F\u7528\u8005\u539F\u6587\uFF08catalog \u7684 reuseHint\uFF09",summary:"\u5FAA\u74B0\u958B\u95DC\uFF1A\u6309\u4E00\u4E0B\u63DB\u4E00\u6BB5\uFF0C\u5168\u95DC\u2192\u5DE6\u2192\u53F3\u2192\u5169\u500B\u2192\u5168\u95DC",portsIn:"pressed",portsOut:"left_on, right_on, mode",note:"\u539F\u672C\u662F\u5DE6\u53F3\u5169\u500B\u7368\u7ACB\u958B\u95DC\uFF1B\u81E5\u5BA4\u7684\u96D9\u982D\u71C8\u6539\u7528\u5FAA\u74B0\u958B\u95DC\uFF08twin-lamp-cycle\uFF09\u4E26\u653E\u5230\u5E8A\u982D\u6AC3\u4E0A\u3002",source:`/**
 * L1 \u539F\u5B50\uFF1A\u5FAA\u74B0\u958B\u95DC\uFF08\u4E00\u500B\u6309\u9215\u8F2A\u6D41\u5207\u63DB\uFF09
 * \u6309\u4E00\u4E0B\u63DB\u4E00\u6BB5\uFF1A\u5168\u95DC \u2192 \u5DE6 \u2192 \u53F3 \u2192 \u5169\u500B \u2192 \u5168\u95DC \u2026
 * in: pressed\uFF08bool\uFF0C\u6309\u4E0B\uFF1Dtrue\u3001\u653E\u958B\uFF1Dfalse\uFF1B\u53EA\u5728\u300C\u653E\u958B\u2192\u6309\u4E0B\u300D\u7684\u4E0A\u5347\u7DE3\u63DB\u6BB5\uFF09
 * out: left_on\uFF08bool\uFF09\u3001right_on\uFF08bool\uFF09\u3001mode\uFF08number\uFF1A0 \u5168\u95DC\u30011 \u5DE6\u30012 \u53F3\u30013 \u5169\u500B\uFF09
 * state: { prev_pressed, mode }
 */

export const meta = {
  kind: "cycle_switch",
  layer: "L1",
  description: "\u5FAA\u74B0\u958B\u95DC\uFF1A\u6309\u4E00\u4E0B\u63DB\u4E00\u6BB5\uFF0C\u5168\u95DC\u2192\u5DE6\u2192\u53F3\u2192\u5169\u500B\u2192\u5168\u95DC",
  tags: ["device", "switch", "cycle", "stateful"],
  ports: {
    in: {
      pressed: "bool",
    },
    out: {
      left_on: "bool",
      right_on: "bool",
      mode: "number",
    },
  },
};

const MODE_MESSAGES = [
  "\u5FAA\u74B0\u958B\u95DC\uFF1A\u5168\u95DC",
  "\u5FAA\u74B0\u958B\u95DC\uFF1A\u5DE6\u71C8",
  "\u5FAA\u74B0\u958B\u95DC\uFF1A\u53F3\u71C8",
  "\u5FAA\u74B0\u958B\u95DC\uFF1A\u5169\u500B\u90FD\u4EAE",
];

/**
 * @param {{ pressed?: boolean }} inputs
 * @param {{ prev_pressed?: boolean, mode?: number }} state
 */
export function tick(inputs, state = {}, _params = {}) {
  const pressed = Boolean(inputs.pressed);
  const prevPressed = Boolean(state.prev_pressed);
  const rawMode = Number(state.mode);
  let mode = Number.isInteger(rawMode) && rawMode >= 0 && rawMode <= 3 ? rawMode : 0;
  const events = [];

  // \u53EA\u5728\u300C\u653E\u958B \u2192 \u6309\u4E0B\u300D\u4E0A\u5347\u7DE3\u5207\u63DB\u4E0B\u4E00\u6BB5\uFF0C\u540C\u4E00\u8F2A\u591A\u6B21 tick \u6216\u6309\u4F4F\u4E0D\u653E\u4E0D\u6703\u91CD\u8907\u63DB\u6BB5
  if (pressed && !prevPressed) {
    mode = (mode + 1) % 4;
    events.push({
      type: "cycle_mode",
      message: MODE_MESSAGES[mode],
    });
  }

  return {
    outputs: {
      left_on: mode === 1 || mode === 3,
      right_on: mode === 2 || mode === 3,
      mode,
    },
    state: {
      prev_pressed: pressed,
      mode,
    },
    events,
  };
}
`,chat:{user:"\u96D9\u982D\u71C8\u53EA\u7528\u4E00\u500B\u958B\u95DC\uFF1A\u6309\u7B2C\u4E00\u6B21\u5DE6\u71C8\u4EAE\u3001\u7B2C\u4E8C\u6B21\u53F3\u71C8\u4EAE\u3001\u7B2C\u4E09\u6B21\u5169\u500B\u90FD\u4EAE\u3001\u7B2C\u56DB\u6B21\u5168\u95DC\uFF0C\u5F80\u5FA9\u5FAA\u74B0",userTag:"2026-12-10 \u88DC\u4E0A\u7684\u8A31\u9858\uFF0C\u6574\u7406\u81EA\u53E3\u8FF0",ai:"\u505A\u597D\u4E86\uFF1A\u5FAA\u74B0\u958B\u95DC\uFF0C\u81E5\u5BA4\u7684\u96D9\u982D\u71C8\u6539\u7528\u5B83\u3002",note:"\u539F\u672C\u662F\u5DE6\u53F3\u5169\u500B\u7368\u7ACB\u958B\u95DC\u3002",action:{label:"\u8A66\u8A66\u770B",type:"object",path:"bedroom-1.nightstand-1.lamp-twin-1",room:"bedroom-1"}}}]};var T={};$(T,{meta:()=>je,tick:()=>Oe});var je={kind:"bulb",layer:"L1",description:"\u71C8\u6CE1\uFF1A\u96FB\u529B \u2192 \u5149\u3002\u88AB\u52D5\uFF0C\u7121\u958B\u95DC\u8A9E\u610F",tags:["device","emitter","light"],ports:{in:{power_in:"power"},out:{light:"light"}}};function Oe(e,n={},t={}){let r=!!e.power_in,s=[];return r?s.push({type:"bulb_lit",message:t.label?`${t.label}\u767C\u5149`:"\u71C8\u6CE1\u767C\u5149"}):s.push({type:"bulb_dark",message:"\u71C8\u6CE1\u7184\u6EC5"}),{outputs:{light:r},state:n,events:s}}var H={};$(H,{meta:()=>Ee,tick:()=>Ne});var Ee={kind:"console_ps5",layer:"L1",description:"\u4E3B\u6A5F\u9598\u9053\uFF1A\u6709\u96FB\u4E14\u958B\u6A5F\u70BA\u771F\u624D\u8F38\u51FA\u8A0A\u865F\uFF0C\u5426\u5247\u5F85\u6A5F",tags:["device","console","gate","power"],ports:{in:{power_in:"power",enabled:"bool"},out:{signal_out:"bool"}}};function Ne(e,n={},t={}){let r=!!e.power_in,s=e.enabled!==void 0?!!e.enabled:!!t.on,l=r&&s,o=[];return r?s?o.push({type:"console_power_on",signal:!0}):o.push({type:"console_standby"}):o.push({type:"console_no_power"}),{outputs:{signal_out:l},state:n,events:o}}var R={};$(R,{meta:()=>Pe,tick:()=>Me});var Pe={kind:"const",layer:"L0",description:"\u5E38\u6578\u8F38\u51FA",tags:["source","const"],ports:{in:{},out:{value:"any"}}};function Me(e,n={},t={}){return{outputs:{value:t.value??!0},state:n,events:[]}}var q={};$(q,{meta:()=>Te,tick:()=>Re});var Te={kind:"cycle_switch",layer:"L1",description:"\u5FAA\u74B0\u958B\u95DC\uFF1A\u6309\u4E00\u4E0B\u63DB\u4E00\u6BB5\uFF0C\u5168\u95DC\u2192\u5DE6\u2192\u53F3\u2192\u5169\u500B\u2192\u5168\u95DC",tags:["device","switch","cycle","stateful"],ports:{in:{pressed:"bool"},out:{left_on:"bool",right_on:"bool",mode:"number"}}},He=["\u5FAA\u74B0\u958B\u95DC\uFF1A\u5168\u95DC","\u5FAA\u74B0\u958B\u95DC\uFF1A\u5DE6\u71C8","\u5FAA\u74B0\u958B\u95DC\uFF1A\u53F3\u71C8","\u5FAA\u74B0\u958B\u95DC\uFF1A\u5169\u500B\u90FD\u4EAE"];function Re(e,n={},t={}){let r=!!e.pressed,s=!!n.prev_pressed,l=Number(n.mode),o=Number.isInteger(l)&&l>=0&&l<=3?l:0,p=[];return r&&!s&&(o=(o+1)%4,p.push({type:"cycle_mode",message:He[o]})),{outputs:{left_on:o===1||o===3,right_on:o===2||o===3,mode:o},state:{prev_pressed:r,mode:o},events:p}}var D={};$(D,{meta:()=>qe,tick:()=>De});var qe={kind:"gamepad",layer:"L1",description:"\u624B\u628A\u9598\u9053\uFF1A\u6709\u96FB\u4E14\u6309\u9375\u6309\u4E0B\u624D\u8F38\u51FA\u8A0A\u865F\uFF0C\u5426\u5247\u975C\u9ED8",tags:["device","gamepad","gate","power","input"],ports:{in:{power_in:"power",pressed:"bool"},out:{signal_out:"bool"}}};function De(e,n={},t={}){let r=!!e.power_in,s=!!e.pressed,l=r&&s,o=t.label||"\u624B\u628A",p=[];return r?s?p.push({type:"gamepad_pressed",message:`${o}\u8F38\u5165`,signal:!0}):p.push({type:"gamepad_idle",message:`${o}\u5F85\u6A5F`}):p.push({type:"gamepad_no_power",message:`${o}\u6C92\u96FB`}),{outputs:{signal_out:l},state:n,events:p}}var F={};$(F,{meta:()=>Fe,tick:()=>Ge});var Fe={kind:"intent",layer:"L0",description:"\u610F\u5716\u57E0\uFF1Aenabled / power / bulb_ok \u900F\u50B3",tags:["source","intent","start"],ports:{in:{enabled:"bool",power:"power",bulb_ok:"bool"},out:{enabled:"bool",power:"power",bulb_ok:"bool"}}};function Ge(e,n={},t={}){return{outputs:{enabled:!!e.enabled,power:!!(e.power??!0),bulb_ok:!!(e.bulb_ok??!0)},state:n,events:[{type:"intent",enabled:!!e.enabled,power:!!(e.power??!0),bulb_ok:!!(e.bulb_ok??!0)}]}}var G={};$(G,{meta:()=>Ce,tick:()=>Ke});var Ce={kind:"retrig_blink_bulb",layer:"L1",description:"\u6539\u826F\u71C8\u6CE1\u958B\u95DC\uFF1A\u9996\u6B21\u958B\u6046\u4EAE\u3001\u95DC\u5F8C 2 \u79D2\u5167\u518D\u958B\u5247\u9583\u720D\uFF0C\u95DC\u6389\u5F8C\u91CD\u7F6E",tags:["device","light","switch","blink","stateful","timer"],ports:{in:{power_in:"power",enabled:"bool",time:"number"},out:{light:"light",blinking:"bool"}}};function Ke(e,n={},t={}){let r=Number.isFinite(t.retrigger_window)?t.retrigger_window:2,s=Number.isFinite(t.blink_interval)&&t.blink_interval>0?t.blink_interval:.25,l=t.label?String(t.label):"\u71C8\u6CE1",o=!!e.enabled,p=!!e.power_in,i=Number.isFinite(e.time)?Number(e.time):0,m=!!n.prev_enabled,f=n.mode==="steady"||n.mode==="blink"?n.mode:"off",g=Number.isFinite(n.off_at)?n.off_at:null,w=Number.isFinite(n.blink_start)?n.blink_start:0,h=[];o&&!m?g!==null&&i-g<=r?(f="blink",w=i,h.push({type:"bulb_blink_start",message:`${l}\u65BC ${r} \u79D2\u5167\u91CD\u958B\uFF1A\u9032\u5165\u9583\u720D\u6A21\u5F0F`})):(f="steady",h.push({type:"bulb_steady_on",message:`${l}\u6046\u4EAE`})):!o&&m&&(f==="blink"?(g=null,h.push({type:"bulb_reset",message:`${l}\u95DC\u9589\uFF1A\u9583\u720D\u7D50\u675F\uFF0C\u91CD\u7F6E\u56DE\u521D\u59CB\u72C0\u614B`})):(g=i,h.push({type:"bulb_off",message:`${l}\u7184\u6EC5`})),f="off");let x=!1,y=!1;return o&&p&&f==="steady"?x=!0:o&&p&&f==="blink"&&(y=!0,x=Math.floor((i-w)/s)%2===0),{outputs:{light:x,blinking:y},state:{prev_enabled:o,mode:f,off_at:g,blink_start:w},events:h}}var C={};$(C,{meta:()=>Ue,tick:()=>We});var Ue={kind:"socket",layer:"L1",description:"\u71C8\u5EA7\uFF1Apower_in \u2227 bulb_ok \u2192 power_out",tags:["device","fixture","electric"],ports:{in:{power_in:"power",bulb_ok:"bool"},out:{power_out:"power"}}};function We(e,n={},t={}){let r=t.requireBulb!==!1,s=!!e.power_in,l=r?!!e.bulb_ok:!0,o=s&&l,p=[];return l?s?p.push({type:"socket_powered"}):p.push({type:"socket_no_power"}):p.push({type:"socket_no_bulb"}),{outputs:{power_out:o},state:n,events:p}}var K={};$(K,{meta:()=>Ye,tick:()=>Ze});var Ye={kind:"switch",layer:"L1",description:"\u5169\u8F38\u5165\u55AE\u8F38\u51FA\u9598\u9053\uFF1A\u96FB\u529B \xD7 \u958B\u95DC\u72C0\u614B \u2192 \u8F38\u51FA\u96FB\u529B",tags:["device","gate","electric"],ports:{in:{power_in:"power",enabled:"bool"},out:{power_out:"power"}}};function Ze(e,n={},t={}){let r=!!e.power_in,s=!!e.enabled,l=r&&s,o=[];return s&&r&&o.push({type:"switch_closed",power:!0}),s&&!r&&o.push({type:"switch_closed_no_power"}),s||o.push({type:"switch_open"}),{outputs:{power_out:l},state:n,events:o}}var U={};$(U,{meta:()=>Je,tick:()=>Ve});var Je={kind:"tv",layer:"L1",description:"\u96FB\u8996\uFF1A\u6709\u96FB\u4E14\u6709\u8A0A\u865F\u624D\u4EAE\u756B\u9762\uFF0C\u5426\u5247\u9ED1\u756B\u9762",tags:["device","tv","display","emitter","light"],ports:{in:{power_in:"power",signal_in:"bool"},out:{display:"light"}}};function Ve(e,n={},t={}){let r=!!e.power_in,s=!!e.signal_in,l=r&&s,o=t.label||"\u96FB\u8996",p=[];return r?s?p.push({type:"tv_display",message:`${o}\u986F\u793A\u756B\u9762`,light:!0}):p.push({type:"tv_black",message:`${o}\u9ED1\u756B\u9762`,light:!1}):p.push({type:"tv_no_power",message:`${o}\u6C92\u96FB`,light:!1}),{outputs:{display:l},state:n,events:p}}var W=se({registry:N,runGraph:ne,validateRoomPlan:re,expandRoomPlan:oe,nodeModules:[T,H,R,q,D,F,G,C,K,U],data:pe});ie(W);window.WORLD_MAKER_STATIC=!0;window.WORLD_MAKER_STATIC_WISHES=W.wishes;var ue=()=>le(W.wishes);document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ue):ue();})();
