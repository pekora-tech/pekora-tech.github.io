// 部件式 2.5D 狗狗（WebGL）：一張水彩拆成身體、尾巴、頭、兩隻耳朵，加上可替換的眼睛與嘴巴貼片。
// 每個部件是一張網格，動的方式是「變形」而不是「切一塊下來轉」：
//  - 耳朵、尾巴：根部那條線釘住不動，越往末端轉得越多，所以和頭、身體的接合處永遠是原圖的樣子。
//  - 頭：依橢球景深位移（中間的五官比輪廓多動一點），再繞脖子轉。貼片和頭用同一個變形，不會錯位。
// 部件與座標來自 tools/build_layers.py 匯出的 dog/model.json（格式沿用 VTuber 引擎的 model.json）。

/** 每種反應的目標姿勢。角度是度（畫面上順時針為正），位移是畫布像素 */
const REST = {
  eyes: "base", mouth: "base",
  headRot: 0, headX: 0, headY: 0, wiggle: 0, // wiggle：頭左右搖的幅度（度）
  earL: 0, earR: 0, // 正值 = 往外往後貼（飛機耳），負值 = 豎起來
  tailRot: 0, tailAmp: 4, tailHz: 1.1, // tailRot 負值 = 尾巴往身體收（夾尾巴）
  shake: 0, bounce: 0, bounceHz: 3, bodyY: 0,
}
export const POSES = {
  idle: {},
  tilt: { headRot: 13, earL: 12, tailAmp: 0 },
  wary: { eyes: "wary", mouth: "wary", headRot: -3, headX: -4, earL: -8, earR: -8, tailAmp: 0 },
  terror: { eyes: "terror", mouth: "terror", headY: 8, earL: 48, earR: 48, shake: 5, bodyY: 5, tailRot: -16, tailAmp: 0 },
  hide: { eyes: "sad", mouth: "terror", headY: 44, earL: 42, earR: 42, shake: 2, bodyY: 8, tailRot: -18, tailAmp: 0 },
  joy: { mouth: "happy", earL: -5, earR: -5, bounce: 9, bounceHz: 3, tailAmp: 16, tailHz: 4 },
  ecstatic: { eyes: "happy", mouth: "happy", wiggle: 7, bounce: 16, bounceHz: 4.5, tailAmp: 20, tailHz: 6 },
  drool: { mouth: "happy", headY: -4, earL: -6, earR: -6, tailAmp: 12, tailHz: 3.5 },
  happy: { eyes: "happy", headRot: 4, bounce: 5, bounceHz: 2.5, tailAmp: 14, tailHz: 3.5 },
  meh: { eyes: "wary", headRot: -7, headY: 8, earL: 18, earR: 18, tailAmp: 0 },
  ignore: { eyes: "sleepy", mouth: "wary", headRot: -11, headX: -12, earL: 10, earR: 10, tailAmp: 0 },
  guilty: { eyes: "sad", mouth: "sad", headY: 20, earL: 34, earR: 34, tailRot: -12, tailAmp: 0 },
  sad: { eyes: "sad", mouth: "sad", headY: 12, earL: 26, earR: 26, tailRot: -8, tailAmp: 0 },
  sit: { headY: 5, tailAmp: 8, tailHz: 2 },
  paw: { mouth: "happy", headRot: 6, tailAmp: 12, tailHz: 3 },
  sleepy: { eyes: "sleepy", headRot: 9, headY: 24, earL: 20, earR: 20, tailAmp: 0 },
}

const NUMERIC = Object.keys(REST).filter((k) => typeof REST[k] === "number")
const GRID = 14 // 每個部件切成 14×14 格
const RAD = Math.PI / 180

const VS = `attribute vec2 p; attribute vec2 uv; uniform vec4 m; varying vec2 v;
void main(){ v = uv; gl_Position = vec4(p.x * m.x + m.z, p.y * m.y + m.w, 0.0, 1.0); }`
const FS = `precision mediump float; uniform sampler2D t; uniform float a; varying vec2 v;
void main(){ gl_FragColor = texture2D(t, v) * a; }`

function loadImage(src) {
  return new Promise((ok, fail) => {
    const img = new Image()
    img.onload = () => ok(img)
    img.onerror = () => fail(new Error("載入失敗：" + src))
    img.src = src
  })
}

/** 繞 c 轉 deg 度（畫面上順時針為正），結果寫回 out[i], out[i+1] */
function rotate(out, i, x, y, cx, cy, deg) {
  const s = Math.sin(deg * RAD), c = Math.cos(deg * RAD), dx = x - cx, dy = y - cy
  out[i] = cx + dx * c - dy * s
  out[i + 1] = cy + dx * s + dy * c
}

export async function createRig(container, base = "./dog/") {
  const model = await (await fetch(base + "model.json")).json()
  const [CW, CH] = model.canvas
  const canvas = document.createElement("canvas")
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;"
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: true })
  if (!gl) throw new Error("這個瀏覽器不支援 WebGL")

  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const sh = gl.createShader(type)
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh))
    gl.attachShader(prog, sh)
  }
  gl.linkProgram(prog)
  gl.useProgram(prog)
  const loc = { p: gl.getAttribLocation(prog, "p"), uv: gl.getAttribLocation(prog, "uv"), m: gl.getUniformLocation(prog, "m"), a: gl.getUniformLocation(prog, "a") }
  gl.enableVertexAttribArray(loc.p)
  gl.enableVertexAttribArray(loc.uv)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)

  // 共用的格線索引與貼圖座標
  const n1 = GRID + 1
  const uvs = new Float32Array(n1 * n1 * 2)
  const index = new Uint16Array(GRID * GRID * 6)
  for (let j = 0, k = 0; j < n1; j++) for (let i = 0; i < n1; i++) { uvs[k++] = i / GRID; uvs[k++] = j / GRID }
  for (let j = 0, k = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
    const a = j * n1 + i
    index.set([a, a + 1, a + n1, a + 1, a + n1 + 1, a + n1], k)
    k += 6
  }
  const uvBuf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf)
  gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW)
  const idxBuf = gl.createBuffer()
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW)

  const parts = {}
  await Promise.all(Object.entries(model.parts).map(async ([name, p]) => {
    const img = await loadImage(base + p.file)
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    const [x, y, w, h] = p.rect
    const rest = new Float32Array(n1 * n1 * 2)
    for (let j = 0, k = 0; j < n1; j++) for (let i = 0; i < n1; i++) { rest[k++] = x + (w * i) / GRID; rest[k++] = y + (h * j) / GRID }
    // 「彎」的權重：離根部那條線多遠（往末端那一側），0 = 釘住，1 = 完全跟著轉
    let weight = null
    const bend = model.bends[name]
    if (bend) {
      const [ax, ay] = bend.a, [bx, by] = bend.b
      const len = Math.hypot(bx - ax, by - ay)
      let nx = -(by - ay) / len, ny = (bx - ax) / len
      if ((bend.tip[0] - ax) * nx + (bend.tip[1] - ay) * ny < 0) { nx = -nx; ny = -ny }
      weight = new Float32Array(n1 * n1)
      for (let i = 0; i < weight.length; i++) {
        const d = Math.min(1, Math.max(0, ((rest[i * 2] - ax) * nx + (rest[i * 2 + 1] - ay) * ny) / bend.reach))
        weight[i] = d * d * (3 - 2 * d)
      }
    }
    const [kind, id] = name.split("_")
    parts[name] = { tex, rest, pos: new Float32Array(rest), buf: gl.createBuffer(), weight, bend, alpha: id ? 0 : 1, kind, id }
  }))
  container.replaceChildren(canvas)

  // 畫布座標 → 螢幕：等比例縮放、水平置中、貼齊底部
  let view = [0, 0, 0, 0]
  function fit() {
    const w = container.clientWidth, h = container.clientHeight
    if (!w || !h) return
    const dpr = Math.min(2, devicePixelRatio || 1)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    gl.viewport(0, 0, canvas.width, canvas.height)
    const s = Math.min(w / CW, h / CH)
    const ox = (w - CW * s) / 2, oy = h - CH * s
    view = [(2 * s) / w, (-2 * s) / h, (2 * ox) / w - 1, 1 - (2 * oy) / h]
  }
  new ResizeObserver(fit).observe(container)
  fit()

  // ---- 狀態 ----
  let target = { ...REST }
  const cur = { ...REST }
  const earVel = { earL: 0, earR: 0 }
  let blinkAt = 2, blinkUntil = 0, look = { x: 0, y: 0 }, lookCur = { x: 0, y: 0 }, tailPhase = 0, bouncePhase = 0
  let t = 0, last = performance.now(), running = true
  const [ex, ey, erx, ery] = model.headEllipse
  const [nx0, ny0] = model.pivots.head
  const [bx0, by0] = model.pivots.body

  function draw(part) {
    if (part.alpha <= 0.003) return
    gl.bindBuffer(gl.ARRAY_BUFFER, part.buf)
    gl.bufferData(gl.ARRAY_BUFFER, part.pos, gl.DYNAMIC_DRAW)
    gl.vertexAttribPointer(loc.p, 2, gl.FLOAT, false, 0, 0)
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf)
    gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0)
    gl.bindTexture(gl.TEXTURE_2D, part.tex)
    gl.uniform1f(loc.a, part.alpha)
    gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0)
  }

  function frame(now) {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    t += dt
    const ease = 1 - Math.exp(-dt * 14)
    for (const k of NUMERIC) if (k !== "earL" && k !== "earR") cur[k] += (target[k] - cur[k]) * ease
    // 耳朵用彈簧，換姿勢時會衝過頭再彈回來
    for (const k of ["earL", "earR"]) {
      earVel[k] += ((target[k] - cur[k]) * 260 - earVel[k] * 16) * dt
      cur[k] += earVel[k] * dt
    }
    lookCur.x += (look.x - lookCur.x) * (1 - Math.exp(-dt * 8))
    lookCur.y += (look.y - lookCur.y) * (1 - Math.exp(-dt * 8))

    // 眨眼：只有平常的眼睛會眨
    let eyes = target.eyes
    if (eyes === "base") {
      if (t > blinkAt) { blinkUntil = t + 0.12; blinkAt = t + 2.2 + Math.random() * 3.5 }
      if (t < blinkUntil) eyes = "sleepy"
    }
    const fade = Math.min(1, dt / 0.09)
    for (const p of Object.values(parts)) {
      if (!p.id) continue
      const want = (p.kind === "eyes" ? eyes : target.mouth) === p.id ? 1 : 0
      p.alpha += Math.sign(want - p.alpha) * Math.min(Math.abs(want - p.alpha), fade)
    }

    tailPhase += dt * cur.tailHz * Math.PI * 2
    bouncePhase += dt * cur.bounceHz * Math.PI * 2
    const breath = Math.sin(t * 1.9)
    const hop = -Math.abs(Math.sin(bouncePhase / 2)) * cur.bounce
    const shakeX = cur.shake * Math.sin(t * 75), shakeY = cur.shake * 0.35 * Math.sin(t * 61)
    const headRot = cur.headRot + cur.wiggle * Math.sin(bouncePhase / 2) + lookCur.x * 2
    const hx = cur.headX + shakeX + lookCur.x * 3, hy = cur.headY + hop + breath * 1.2 + shakeY + lookCur.y * 2
    const yaw = lookCur.x * 11, pitch = lookCur.y * 7 // 橢球中心最多位移幾個像素
    const bodyX = shakeX * 0.4, bodyY = cur.bodyY + hop * 0.45
    const sx = 1 - breath * 0.004, sy = 1 + breath * 0.006
    const bendDeg = { earL: -cur.earL, earR: cur.earR, tail: cur.tailRot + Math.sin(tailPhase) * cur.tailAmp }

    for (const [name, part] of Object.entries(parts)) {
      const { rest, pos, weight, bend } = part
      const inHead = name !== "body" && name !== "tail"
      for (let i = 0; i < rest.length; i += 2) {
        let x = rest[i], y = rest[i + 1]
        if (weight) {
          const w = weight[i / 2], deg = bendDeg[name]
          rotate(pos, i, x, y, bend.center[0], bend.center[1], deg * w)
          // 往後貼的耳朵看起來比較短：轉得越多，越往根部縮一點
          const k = 1 - (bend.squash ?? 0) * w * Math.min(1, Math.abs(deg) / 60)
          x = bend.center[0] + (pos[i] - bend.center[0]) * k
          y = bend.center[1] + (pos[i + 1] - bend.center[1]) * k
        }
        if (inHead) {
          // 橢球景深：中心 1、輪廓 0。用原本的位置算，耳朵彎了也不會跟著亂飄
          const u = (rest[i] - ex) / erx, v = (rest[i + 1] - ey) / ery
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v))
          rotate(pos, i, x + yaw * z, y + pitch * z, nx0, ny0, headRot)
          pos[i] += hx; pos[i + 1] += hy
        } else {
          pos[i] = bx0 + (x - bx0) * sx + bodyX
          pos[i + 1] = by0 + (y - by0) * sy + bodyY
        }
      }
    }

    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform4fv(loc.m, view)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf)
    for (const name of ["tail", "body", "head"]) draw(parts[name])
    for (const p of Object.values(parts)) if (p.id) draw(p)
    draw(parts.earL)
    draw(parts.earR)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)

  return {
    model,
    poses: Object.keys(POSES),
    setPose(name) { target = { ...REST, ...(POSES[name] ?? {}) } },
    /** 看向哪裡：x、y 各 -1～1（畫面右、下為正） */
    lookAt(x, y) { look = { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) } },
    /** 驗收用：直接跳到某個姿勢的穩定狀態 */
    snap(name, lookX = 0, lookY = 0) {
      this.setPose(name)
      for (const k of NUMERIC) cur[k] = target[k]
      earVel.earL = earVel.earR = 0
      look = { x: lookX, y: lookY }
      lookCur = { ...look }
      for (const p of Object.values(parts)) if (p.id) p.alpha = (p.kind === "eyes" ? target.eyes : target.mouth) === p.id ? 1 : 0
    },
    destroy() { running = false },
  }
}
