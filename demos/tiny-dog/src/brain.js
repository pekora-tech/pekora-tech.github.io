// 狗狗的「聽覺」：一個很小的文字分類器，加上一本牠自己學來的字典。
//  - 模型：8192 格連字特徵 → 16 個隱藏單元 → 13 種意圖，權重用 int8 存。
//  - 字典：主人說了牠聽不懂的話，接著真的做了某件事，牠就把那句話和那件事連起來。
//    不重新訓練模型，只記下那句話裡「以前沒聽過的連字」。
import { normalize, featurize, bigrams, DIM } from "./features.js"

export const SURE = 0.7 // 最像的意圖機率高於這個值：聽懂了
export const MAYBE = 0.3// 介於兩者之間：好像聽過，起疑
const LEARNED_SURE = 0.75 // 字典比對：新詞的連字有這個比例出現在句子裡，就算聽懂
const LEARNED_MAYBE = 0.4

function decodeInt8(b64) {
  const bin = typeof atob === "function" ? atob(b64) : Buffer.from(b64, "base64").toString("binary")
  const out = new Int8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = (bin.charCodeAt(i) << 24) >> 24
  return out
}

export class DogBrain {
  /**
   * @param model  train.mjs 匯出的 model.json 內容
   * @param memory 之前學過的字典（toJSON() 的結果），可省略
   */
  constructor(model, memory = []) {
    if (model.dim !== DIM) throw new Error(`模型的特徵格數 ${model.dim} 和程式的 ${DIM} 不一致`)
    this.labels = model.labels
    this.names = model.names
    this.hidden = model.hidden
    this.w1 = decodeInt8(model.w1)
    this.s1 = model.s1
    this.b1 = Float32Array.from(model.b1)
    this.w2 = decodeInt8(model.w2)
    this.s2 = model.s2
    this.b2 = Float32Array.from(model.b2)
    this.known = new Set(model.known.match(/../gu) ?? [])
    this.common = new Set(model.common)
    this.memory = []
    for (const m of memory) this.teach(m.phrase, m.intent, m.times)
  }

  /** 模型本身的輸出：每種意圖的機率 */
  infer(text) {
    const idx = featurize(normalize(text))
    const H = this.hidden
    const C = this.labels.length
    const h = new Float32Array(H)
    const v = idx.length ? this.s1 / Math.sqrt(idx.length) : 0
    for (const i of idx) {
      const row = i * H
      for (let j = 0; j < H; j++) h[j] += this.w1[row + j]
    }
    for (let j = 0; j < H; j++) h[j] = Math.max(0, h[j] * v + this.b1[j])
    const z = new Float32Array(C)
    let max = -Infinity
    for (let c = 0; c < C; c++) {
      let s = 0
      for (let j = 0; j < H; j++) s += this.w2[c * H + j] * h[j]
      z[c] = s * this.s2 + this.b2[c]
      if (z[c] > max) max = z[c]
    }
    let sum = 0
    for (let c = 0; c < C; c++) sum += z[c] = Math.exp(z[c] - max)
    for (let c = 0; c < C; c++) z[c] /= sum
    return z
  }

  /**
   * 狗狗聽到一句話。
   * band：sure（聽懂）、maybe（好像聽過）、unknown（聽不懂）
   * source：model（本來就會）或 learned（主人教的）
   */
  perceive(text) {
    const norm = normalize(text)
    const probs = this.infer(norm)
    const ranked = this.labels
      .map((id, i) => ({ id, p: probs[i] }))
      .filter((r) => r.id !== "other")
      .sort((a, b) => b.p - a.p)
    const out = { text: norm, intent: null, band: "unknown", source: "model", confidence: 0, ranked, learned: null }
    if (!norm) return out

    const best = ranked[0]
    const modelBand = best.p >= SURE ? "sure" : best.p >= MAYBE ? "maybe" : "unknown"

    const hit = this.recall(norm)
    if (hit && hit.score >= LEARNED_MAYBE) {
      const band = hit.score >= LEARNED_SURE ? "sure" : "maybe"
      // 模型已經很確定是別件事，而字典只是有點像：聽模型的
      const modelWins = modelBand === "sure" && band === "maybe" && best.id !== hit.intent
      if (!modelWins) {
        return { ...out, intent: hit.intent, band, source: "learned", confidence: hit.score, learned: hit }
      }
    }
    if (modelBand === "unknown") return { ...out, confidence: best.p }
    return { ...out, intent: best.id, band: modelBand, confidence: best.p }
  }

  /** 在字典裡找最像的一筆 */
  recall(norm) {
    const have = new Set(bigrams(norm))
    if ([...norm].length === 1) have.add(norm)
    let bestHit = null
    for (const m of this.memory) {
      let n = 0
      for (const g of m.key) if (have.has(g)) n++
      const score = n / m.key.length
      if (score > 0 && (!bestHit || score >= bestHit.score)) bestHit = { phrase: m.phrase, intent: m.intent, score, times: m.times }
    }
    return bestHit
  }

  /**
   * 教牠：這句話就是這件事。
   * 只記那句話裡牠沒聽過的連字，所以用長句教（「我們去洗澎澎囉」）之後，
   * 只講「洗澎澎」牠也認得。
   */
  teach(text, intent, times = 1) {
    const phrase = normalize(text)
    if (!phrase || !this.labels.includes(intent) || intent === "other") return null
    const all = bigrams(phrase)
    const fresh = all.filter((g) => !this.known.has(g))
    let key = fresh.length ? fresh : all
    if ([...phrase].length > 4) {
      // 長句：新詞兩邊常黏著「去、好、了」這類常聽到的字，把含這些字的連字修掉
      const core = key.filter((g) => ![...g].some((ch) => this.common.has(ch)))
      if (core.length) key = core
    }
    this.memory = this.memory.filter((m) => m.phrase !== phrase)
    const entry = { phrase, intent, key, times }
    this.memory.push(entry)
    return entry
  }

  forget(text) {
    const phrase = normalize(text)
    const before = this.memory.length
    this.memory = this.memory.filter((m) => m.phrase !== phrase)
    return this.memory.length < before
  }

  toJSON() {
    return this.memory.map(({ phrase, intent, times }) => ({ phrase, intent, times }))
  }
}
