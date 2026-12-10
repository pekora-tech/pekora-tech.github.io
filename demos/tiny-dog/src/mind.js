// 狗狗的「心情與反應」：聽懂之後要怎麼反應，看牠當下的狀態，再加一點隨機。
// 這一層是規則，不是模型；模型只負責「聽」。

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x))

/** 可以「真的做一次給牠看」的事，順序就是畫面上按鈕的順序 */
export const ACTIONS = ["bath", "eat", "walk", "treat", "vet", "praise", "scold", "sit", "shake", "sleep", "come", "bye"]

export const PROPS = {
  bath: "🛁", eat: "🍚", walk: "🦮", treat: "🦴", vet: "💉", praise: "🤚",
  scold: "☝️", sit: "⬇️", shake: "🤝", sleep: "🛏️", come: "👋", bye: "🚪",
}

export class DogMind {
  constructor(rng = Math.random) {
    this.rng = rng
    // fullness 飽足、energy 精力：0～1；mood 心情：-1～1
    this.state = { fullness: 0.3, energy: 0.8, mood: 0.2 }
  }

  /** 聽到一句話（perception 來自 DogBrain.perceive） */
  hear(perception) {
    if (perception.band === "unknown") return { pose: "tilt", thought: "？", intent: null }
    if (perception.band === "maybe") return { pose: "wary", thought: "…？", intent: perception.intent }
    return this.#react(perception.intent, false)
  }

  /** 這件事真的發生了：反應之外，狀態也會變 */
  experience(intent) {
    return this.#react(intent, true)
  }

  #react(intent, real) {
    const s = this.state
    const chance = (p) => this.rng() < p
    const obeys = chance(s.mood < -0.3 ? 0.4 : 0.85) // 心情差就比較不聽話
    let pose, thought
    switch (intent) {
      case "bath":
        pose = "terror"; thought = "！！！"
        s.mood = clamp(s.mood - (real ? 0.6 : 0.3), -1, 1)
        break
      case "vet":
        pose = "hide"; thought = "…！"
        s.mood = clamp(s.mood - (real ? 0.6 : 0.3), -1, 1)
        break
      case "eat":
        if (s.fullness > 0.8) { pose = "meh"; thought = "飽" }
        else { pose = "joy"; thought = "！♪" }
        if (real) { s.fullness = clamp(s.fullness + 0.5); s.mood = clamp(s.mood + 0.2, -1, 1) }
        break
      case "treat":
        pose = "drool"; thought = "♪" // 再飽也吃得下零食
        if (real) { s.fullness = clamp(s.fullness + 0.1); s.mood = clamp(s.mood + 0.3, -1, 1) }
        break
      case "walk":
        if (s.energy < 0.25 && chance(0.7)) { pose = "meh"; thought = "累" }
        else { pose = "ecstatic"; thought = "！！♪" }
        if (real) { s.energy = clamp(s.energy - 0.4); s.fullness = clamp(s.fullness - 0.2); s.mood = clamp(s.mood + 0.5, -1, 1) }
        break
      case "praise":
        pose = "happy"; thought = "♪"
        s.mood = clamp(s.mood + 0.3, -1, 1)
        break
      case "scold":
        pose = "guilty"; thought = "…"
        s.mood = clamp(s.mood - 0.3, -1, 1)
        break
      case "sit":
        ;[pose, thought] = obeys ? ["sit", "。"] : ["ignore", "哼"]
        break
      case "shake":
        ;[pose, thought] = obeys ? ["paw", "。"] : ["ignore", "哼"]
        break
      case "come":
        ;[pose, thought] = obeys ? ["happy", "！"] : ["ignore", "哼"]
        break
      case "sleep":
        if (s.energy > 0.7 && !real) { pose = "ignore"; thought = "不要" }
        else { pose = "sleepy"; thought = "Zzz" }
        if (real) s.energy = 1
        break
      case "bye":
        pose = "sad"; thought = "…"
        s.mood = clamp(s.mood - 0.2, -1, 1)
        break
      default:
        return { pose: "tilt", thought: "？", intent: null }
    }
    return { pose, thought, intent }
  }
}
