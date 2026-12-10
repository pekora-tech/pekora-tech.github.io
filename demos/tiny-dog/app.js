import { DogBrain } from "./src/brain.js"
import { DogMind, ACTIONS, PROPS } from "./src/mind.js"
import { createRig } from "./src/rig.js"

const STORE = "tiny-dog-memory"
const $ = (id) => document.getElementById(id)
const els = { dog: $("dog"), bubble: $("bubble"), prop: $("prop"), form: $("say"), text: $("text"), heard: $("heard"), teach: $("teach"), teachLabel: $("teach-label"), chips: $("chips"), dict: $("dict"), meters: $("meters"), size: $("size"), demo: $("demo") }

function loadMemory() {
  try { return JSON.parse(localStorage.getItem(STORE) ?? "[]") } catch { return [] }
}
function saveMemory() {
  try { localStorage.setItem(STORE, JSON.stringify(brain)) } catch { /* 存不了就只記在這一頁 */ }
}

const res = await fetch("./model.json")
const modelText = await res.text()
const model = JSON.parse(modelText)
const brain = new DogBrain(model, loadMemory())
const mind = new DogMind()
const rig = await createRig(els.dog)
// 牠會看游標：眼神跟頭一起偏一點
addEventListener("pointermove", (e) => {
  const r = els.dog.getBoundingClientRect()
  rig.lookAt((e.clientX - (r.left + r.width / 2)) / (r.width / 2), (e.clientY - (r.top + r.height * 0.3)) / (r.height / 2))
})
const name = (id) => model.names[id]
els.size.textContent = `模型 ${(new Blob([modelText]).size / 1024).toFixed(0)} KB，只在你的瀏覽器裡跑`

let pending = null // 牠剛剛沒聽懂的那句話
let calm = 0

function pose(reaction, prop = "") {
  rig.setPose(reaction.pose)
  els.bubble.textContent = reaction.thought ?? ""
  els.bubble.classList.toggle("on", !!reaction.thought)
  els.prop.textContent = prop
  els.prop.classList.toggle("on", !!prop)
  clearTimeout(calm)
  calm = setTimeout(() => pose({ pose: "idle" }), 2600)
  renderMeters()
}

function renderHeard(p) {
  if (!p.text) { els.heard.innerHTML = ""; return }
  const rows = p.ranked.slice(0, 3).map((r) => ({ label: name(r.id), value: r.p, top: false }))
  if (p.source === "learned") rows.unshift({ label: `${name(p.intent)}（教的）`, value: p.confidence, top: true })
  else if (p.band !== "unknown") rows[0].top = true
  els.heard.innerHTML = rows.slice(0, 3).map((r) =>
    `<div class="row${r.top ? " top" : ""}"><span>${r.label}</span><span class="bar"><i style="width:${Math.round(r.value * 100)}%"></i></span><span class="num">${Math.round(r.value * 100)}%</span></div>`).join("")
}

function renderDict() {
  els.dict.innerHTML = ""
  if (!brain.memory.length) {
    els.dict.innerHTML = `<li class="empty">還沒有</li>`
    return
  }
  for (const m of brain.memory) {
    const li = document.createElement("li")
    li.append(`「${m.phrase}」＝${name(m.intent)}`)
    const x = document.createElement("button")
    x.type = "button"
    x.textContent = "×"
    x.setAttribute("aria-label", `忘掉 ${m.phrase}`)
    x.onclick = () => { brain.forget(m.phrase); saveMemory(); renderDict() }
    li.append(x)
    els.dict.append(li)
  }
}

function renderMeters() {
  const s = mind.state
  const rows = [["飽足", s.fullness], ["精力", s.energy], ["心情", (s.mood + 1) / 2]]
  els.meters.innerHTML = rows.map(([k, v]) => `<div>${k}<div class="bar"><i style="width:${Math.round(v * 100)}%"></i></div></div>`).join("")
}

function ask(phrase) {
  pending = phrase
  els.teach.classList.toggle("asking", !!phrase)
  els.teachLabel.textContent = phrase ? `牠不確定「${phrase}」是什麼。做一次給牠看：` : "直接做一件事"
}

let lastLive = null
/** 邊打字邊聽：一聽懂就反應，不用等整句講完 */
function listen(text) {
  const p = brain.perceive(text)
  renderHeard(p)
  const key = p.band === "sure" ? p.intent : p.band
  if (p.text && p.band !== "unknown" && key !== lastLive) pose(mind.hear(p))
  lastLive = p.text ? key : null
  return p
}

/** 整句講完 */
function say(text) {
  const p = brain.perceive(text)
  renderHeard(p)
  lastLive = null
  if (!p.text) return
  if (p.band === "sure") { pose(mind.hear(p)); ask(null); return }
  pose(mind.hear(p))
  ask(p.text)
}

/** 真的做一件事；如果牠剛才有句話沒聽懂，就把那句話和這件事連起來 */
function act(intent) {
  pose(mind.experience(intent), PROPS[intent])
  if (pending) {
    brain.teach(pending, intent)
    saveMemory()
    renderDict()
    ask(null)
  }
}

for (const id of ACTIONS) {
  const b = document.createElement("button")
  b.type = "button"
  b.textContent = `${PROPS[id]} ${name(id)}`
  b.dataset.intent = id
  b.onclick = () => act(id)
  els.chips.append(b)
}

let composing = false // 注音、倉頡選字途中不算一句話
els.text.addEventListener("compositionstart", () => (composing = true))
els.text.addEventListener("compositionend", () => { composing = false; listen(els.text.value) })
els.text.addEventListener("input", () => { if (!composing) listen(els.text.value) })
els.form.addEventListener("submit", (e) => {
  e.preventDefault()
  if (composing) return
  say(els.text.value)
  els.text.value = ""
})

// ---- 示範：自己演一遍「從開心到驚恐，再教牠一個新詞」----
// 跑的是真的模型和真的教學流程，不是錄影。第一次進來（牠還沒學過任何話）會自動演；
// 訪客一碰畫面或鍵盤就停，換訪客自己玩。
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let touched = false
for (const ev of ["pointerdown", "keydown"]) addEventListener(ev, (e) => { if (e.isTrusted) touched = true }, { capture: true })

async function runDemo(auto) {
  const alive = () => !(auto && touched)
  const pause = async (ms) => { await wait(ms); return alive() }
  async function type(text) {
    els.text.value = ""
    for (const ch of text) {
      els.text.value += ch
      listen(els.text.value)
      if (!(await pause(240))) return false
    }
    if (!(await pause(450))) return false
    say(els.text.value)
    els.text.value = ""
    return true
  }
  async function press(intent) {
    const chip = els.chips.querySelector(`[data-intent="${intent}"]`)
    chip.classList.add("is-pressed")
    act(intent)
    await wait(500)
    chip.classList.remove("is-pressed")
    return alive()
  }
  els.demo.disabled = true
  document.body.classList.add("is-demo")
  brain.forget("洗澎澎")
  renderDict()
  const steps = [
    () => type("好乖"), () => pause(1900),
    () => type("洗澎澎"), () => pause(1800), // 牠沒學過：起疑
    () => press("bath"), () => pause(2300), // 做一次給牠看
    () => type("出去玩"), () => pause(2100),
    () => type("要不要洗澎澎"), () => pause(1600), // 這次牠懂了
  ]
  for (const step of steps) if (!(await step())) break
  if (!alive()) { els.text.value = ""; renderHeard(brain.perceive("")) }
  document.body.classList.remove("is-demo")
  els.demo.disabled = false
}
els.demo.onclick = () => runDemo(false)

renderDict()
renderMeters()
pose({ pose: "idle" })
if (!brain.memory.length) wait(900).then(() => !touched && runDemo(true))
