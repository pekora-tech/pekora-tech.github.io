/* Spark Lab — 從零手刻的迷你 GPT（零相依套件，瀏覽器與 Node 都能跑）
 *
 * 由下往上讀：
 *   Mat    一張矩陣，同時帶著數值 w 與梯度 g
 *   Tape   前向時記下「怎麼把梯度傳回去」，backward() 時倒著執行
 *   運算    matmul / embed / layernorm / gelu / causalSoftmax / dropout / crossEntropy …
 *   TinyGPT 把運算疊成 GPT：Embedding → N × TransformerBlock → LayerNorm → 輸出頭
 *   Adam   依梯度更新參數
 *
 * 一條序列就是一張 [T, d] 的矩陣（T 個 token，每個 d 維）；batch 用迴圈逐條累加梯度。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SparkGPT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- 可重現的亂數 ----------
  function makeRng(seed) {
    let a = seed >>> 0;
    const uniform = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const normal = () => {
      let u = 0;
      while (u === 0) u = uniform();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * uniform());
    };
    return { uniform, normal, int: (n) => Math.floor(uniform() * n) };
  }

  // ---------- 矩陣與反向傳播紀錄 ----------
  class Mat {
    constructor(r, c) {
      this.r = r;
      this.c = c;
      this.w = new Float64Array(r * c); // 數值
      this.g = new Float64Array(r * c); // 梯度 d(loss)/d(w)
    }
  }

  class Tape {
    constructor() {
      this.ops = [];
      this.on = true; // 推論時關掉，就不會記錄反向函式
    }
    push(fn) {
      if (this.on) this.ops.push(fn);
    }
    backward() {
      for (let i = this.ops.length - 1; i >= 0; i--) this.ops[i]();
      this.ops.length = 0;
    }
    reset() {
      this.ops.length = 0;
    }
  }

  // ---------- 基本運算（每個都附上自己的反向傳播） ----------

  // out = A · B        A:[n,m]  B:[m,p]
  function matmul(t, A, B) {
    const n = A.r, m = A.c, p = B.c, out = new Mat(n, p);
    const a = A.w, b = B.w, o = out.w;
    for (let i = 0; i < n; i++) {
      const io = i * p, ia = i * m;
      for (let k = 0; k < m; k++) {
        const aik = a[ia + k], kb = k * p;
        for (let j = 0; j < p; j++) o[io + j] += aik * b[kb + j];
      }
    }
    t.push(() => {
      const ag = A.g, bg = B.g, og = out.g;
      for (let i = 0; i < n; i++) {
        const io = i * p, ia = i * m;
        for (let k = 0; k < m; k++) {
          const aik = a[ia + k], kb = k * p;
          let s = 0;
          for (let j = 0; j < p; j++) {
            const g = og[io + j];
            s += g * b[kb + j];
            bg[kb + j] += aik * g;
          }
          ag[ia + k] += s;
        }
      }
    });
    return out;
  }

  // out = A · Bᵀ       A:[n,m]  B:[p,m]   （Q·Kᵀ 與權重共享的輸出頭都用它）
  function matmulBT(t, A, B) {
    const n = A.r, m = A.c, p = B.r, out = new Mat(n, p);
    const a = A.w, b = B.w, o = out.w;
    for (let i = 0; i < n; i++) {
      const ia = i * m, io = i * p;
      for (let j = 0; j < p; j++) {
        const jb = j * m;
        let s = 0;
        for (let k = 0; k < m; k++) s += a[ia + k] * b[jb + k];
        o[io + j] = s;
      }
    }
    t.push(() => {
      const ag = A.g, bg = B.g, og = out.g;
      for (let i = 0; i < n; i++) {
        const ia = i * m, io = i * p;
        for (let j = 0; j < p; j++) {
          const g = og[io + j];
          if (g === 0) continue;
          const jb = j * m;
          for (let k = 0; k < m; k++) {
            ag[ia + k] += g * b[jb + k];
            bg[jb + k] += g * a[ia + k];
          }
        }
      }
    });
    return out;
  }

  // 每一列加上同一個 bias     b:[1,c]
  function addBias(t, X, b) {
    const n = X.r, c = X.c, out = new Mat(n, c);
    for (let i = 0; i < n; i++) for (let j = 0; j < c; j++) out.w[i * c + j] = X.w[i * c + j] + b.w[j];
    t.push(() => {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < c; j++) {
          const g = out.g[i * c + j];
          X.g[i * c + j] += g;
          b.g[j] += g;
        }
    });
    return out;
  }

  // Shortcut（殘差）連接就是它：out = X + Y，梯度原封不動分給兩邊
  function add(t, X, Y) {
    const out = new Mat(X.r, X.c), N = out.w.length;
    for (let i = 0; i < N; i++) out.w[i] = X.w[i] + Y.w[i];
    t.push(() => {
      for (let i = 0; i < N; i++) {
        X.g[i] += out.g[i];
        Y.g[i] += out.g[i];
      }
    });
    return out;
  }

  // 查表：把 id 換成 E 的第 id 列。Token Embedding 與 Position Embedding 都是它
  function embed(t, E, ids) {
    const T = ids.length, d = E.c, out = new Mat(T, d);
    for (let i = 0; i < T; i++) out.w.set(E.w.subarray(ids[i] * d, ids[i] * d + d), i * d);
    t.push(() => {
      for (let i = 0; i < T; i++) {
        const e = ids[i] * d, o = i * d;
        for (let j = 0; j < d; j++) E.g[e + j] += out.g[o + j];
      }
    });
    return out;
  }

  // LayerNorm：每個 token 的向量各自減平均、除標準差，再乘 gamma 加 beta
  function layernorm(t, X, gamma, beta) {
    const n = X.r, d = X.c, out = new Mat(n, d);
    const xhat = new Float64Array(n * d), inv = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const o = i * d;
      let mean = 0;
      for (let j = 0; j < d; j++) mean += X.w[o + j];
      mean /= d;
      let v = 0;
      for (let j = 0; j < d; j++) {
        const c = X.w[o + j] - mean;
        v += c * c;
      }
      const is = 1 / Math.sqrt(v / d + 1e-5);
      inv[i] = is;
      for (let j = 0; j < d; j++) {
        const h = (X.w[o + j] - mean) * is;
        xhat[o + j] = h;
        out.w[o + j] = h * gamma.w[j] + beta.w[j];
      }
    }
    t.push(() => {
      for (let i = 0; i < n; i++) {
        const o = i * d;
        let m1 = 0, m2 = 0;
        for (let j = 0; j < d; j++) {
          const g = out.g[o + j];
          gamma.g[j] += g * xhat[o + j];
          beta.g[j] += g;
          const dh = g * gamma.w[j];
          m1 += dh;
          m2 += dh * xhat[o + j];
        }
        m1 /= d;
        m2 /= d;
        for (let j = 0; j < d; j++) X.g[o + j] += inv[i] * (out.g[o + j] * gamma.w[j] - m1 - xhat[o + j] * m2);
      }
    });
    return out;
  }

  // GELU（GPT-2 用的 tanh 近似版）
  const GELU_C = Math.sqrt(2 / Math.PI);
  function gelu(t, X) {
    const out = new Mat(X.r, X.c), N = out.w.length;
    const th = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const x = X.w[i];
      th[i] = Math.tanh(GELU_C * (x + 0.044715 * x * x * x));
      out.w[i] = 0.5 * x * (1 + th[i]);
    }
    t.push(() => {
      for (let i = 0; i < N; i++) {
        const x = X.w[i], h = th[i];
        const d = 0.5 * (1 + h) + 0.5 * x * (1 - h * h) * GELU_C * (1 + 3 * 0.044715 * x * x);
        X.g[i] += out.g[i] * d;
      }
    });
    return out;
  }

  // 取出第 start 欄起的 len 欄（把 Q/K/V 切給每個 head）
  function sliceCols(t, X, start, len) {
    const n = X.r, c = X.c, out = new Mat(n, len);
    for (let i = 0; i < n; i++) for (let j = 0; j < len; j++) out.w[i * len + j] = X.w[i * c + start + j];
    t.push(() => {
      for (let i = 0; i < n; i++) for (let j = 0; j < len; j++) X.g[i * c + start + j] += out.g[i * len + j];
    });
    return out;
  }

  // 把各個 head 的輸出左右接回去
  function concatCols(t, list) {
    const n = list[0].r, total = list.reduce((s, m) => s + m.c, 0), out = new Mat(n, total);
    let off = 0;
    const offs = [];
    for (const M of list) {
      offs.push(off);
      for (let i = 0; i < n; i++) for (let j = 0; j < M.c; j++) out.w[i * total + off + j] = M.w[i * M.c + j];
      off += M.c;
    }
    t.push(() => {
      list.forEach((M, q) => {
        for (let i = 0; i < n; i++) for (let j = 0; j < M.c; j++) M.g[i * M.c + j] += out.g[i * total + offs[q] + j];
      });
    });
    return out;
  }

  // 因果遮罩 + softmax：第 i 個 token 只能看 0..i（看不到未來），每列加總為 1
  function causalSoftmax(t, S, scale) {
    const T = S.r, out = new Mat(T, T);
    for (let i = 0; i < T; i++) {
      const o = i * T;
      let mx = -Infinity;
      for (let j = 0; j <= i; j++) mx = Math.max(mx, S.w[o + j] * scale);
      let sum = 0;
      for (let j = 0; j <= i; j++) {
        const e = Math.exp(S.w[o + j] * scale - mx);
        out.w[o + j] = e;
        sum += e;
      }
      for (let j = 0; j <= i; j++) out.w[o + j] /= sum;
    }
    t.push(() => {
      for (let i = 0; i < T; i++) {
        const o = i * T;
        let dot = 0;
        for (let j = 0; j <= i; j++) dot += out.g[o + j] * out.w[o + j];
        for (let j = 0; j <= i; j++) S.g[o + j] += scale * out.w[o + j] * (out.g[o + j] - dot);
      }
    });
    return out;
  }

  // Dropout：訓練時隨機關掉一部分數值（其餘放大補回來），推論時不動
  function dropout(t, X, p, rng) {
    if (!p) return X;
    const out = new Mat(X.r, X.c), N = out.w.length, keep = 1 / (1 - p);
    const mask = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      mask[i] = rng.uniform() < p ? 0 : keep;
      out.w[i] = X.w[i] * mask[i];
    }
    t.push(() => {
      for (let i = 0; i < N; i++) X.g[i] += out.g[i] * mask[i];
    });
    return out;
  }

  // 只取第 i 列（分類時只看最後一個 token）
  function pickRow(t, X, i) {
    const c = X.c, out = new Mat(1, c);
    out.w.set(X.w.subarray(i * c, i * c + c));
    t.push(() => {
      for (let j = 0; j < c; j++) X.g[i * c + j] += out.g[j];
    });
    return out;
  }

  function softmaxRow(w, off, n, temperature) {
    const p = new Float64Array(n), T = temperature || 1;
    let mx = -Infinity;
    for (let j = 0; j < n; j++) mx = Math.max(mx, w[off + j] / T);
    let sum = 0;
    for (let j = 0; j < n; j++) {
      p[j] = Math.exp(w[off + j] / T - mx);
      sum += p[j];
    }
    for (let j = 0; j < n; j++) p[j] /= sum;
    return p;
  }

  // Cross-Entropy：正確答案的機率越低，loss 越大。回傳平均 loss，並把梯度種在 logits 上
  function crossEntropy(t, logits, targets, weight) {
    const n = logits.r, V = logits.c;
    let loss = 0;
    for (let i = 0; i < n; i++) {
      const p = softmaxRow(logits.w, i * V, V);
      loss -= Math.log(p[targets[i]] + 1e-12);
      if (t.on) {
        const s = weight / n;
        for (let j = 0; j < V; j++) logits.g[i * V + j] = p[j] * s;
        logits.g[i * V + targets[i]] -= s;
      }
    }
    return loss / n;
  }

  // ---------- 參數量公式（與 TinyGPT 實際配置的參數一一對應） ----------
  function countParams(cfg) {
    const { vocab: V, ctx, d, layers: L } = cfg;
    const parts = {
      tokEmb: V * d,
      posEmb: ctx * d,
      attention: L * (3 * d * d + d * d + d), // Wq Wk Wv（無 bias）+ Wo + bo
      feedForward: L * (d * 4 * d + 4 * d + 4 * d * d + d),
      layerNorm: L * 4 * d + 2 * d,
      outHead: cfg.tie ? 0 : V * d,
      clsHead: cfg.nClass ? d * cfg.nClass + cfg.nClass : 0,
    };
    parts.total = Object.values(parts).reduce((a, b) => a + b, 0);
    return parts;
  }

  // ---------- 模型 ----------
  class TinyGPT {
    constructor(cfg) {
      this.cfg = Object.assign(
        { vocab: 64, ctx: 32, d: 32, layers: 2, heads: 4, tie: true, dropout: 0, nClass: 0, seed: 1, std: 0.02 },
        cfg
      );
      const c = this.cfg;
      if (c.d % c.heads) throw new Error('d 必須能被 heads 整除');
      const init = makeRng(c.seed);
      this.rng = makeRng(c.seed + 7919);
      this.tape = new Tape();
      this.params = [];
      const P = (name, r, cc, fill) => {
        const m = new Mat(r, cc);
        m.name = name;
        if (fill === 'normal') for (let i = 0; i < m.w.length; i++) m.w[i] = init.normal() * c.std;
        else if (fill === 'ones') m.w.fill(1);
        this.params.push(m);
        return m;
      };
      const d = c.d;
      this.tokE = P('tokE', c.vocab, d, 'normal');
      this.posE = P('posE', c.ctx, d, 'normal');
      this.blocks = [];
      for (let l = 0; l < c.layers; l++) {
        const n = (s) => `b${l}.${s}`;
        this.blocks.push({
          ln1g: P(n('ln1g'), 1, d, 'ones'), ln1b: P(n('ln1b'), 1, d),
          Wq: P(n('Wq'), d, d, 'normal'), Wk: P(n('Wk'), d, d, 'normal'), Wv: P(n('Wv'), d, d, 'normal'),
          Wo: P(n('Wo'), d, d, 'normal'), bo: P(n('bo'), 1, d),
          ln2g: P(n('ln2g'), 1, d, 'ones'), ln2b: P(n('ln2b'), 1, d),
          W1: P(n('W1'), d, 4 * d, 'normal'), b1: P(n('b1'), 1, 4 * d),
          W2: P(n('W2'), 4 * d, d, 'normal'), b2: P(n('b2'), 1, d),
        });
      }
      this.lnfg = P('lnfg', 1, d, 'ones');
      this.lnfb = P('lnfb', 1, d);
      // Weight Tying：輸出頭直接共用 Token Embedding 那張表，省下 vocab × d 個參數
      this.Wout = c.tie ? this.tokE : P('Wout', c.vocab, d, 'normal');
      if (c.nClass) {
        this.Wc = P('Wc', d, c.nClass, 'normal');
        this.bc = P('bc', 1, c.nClass);
      }
    }

    numParams() {
      return this.params.reduce((s, m) => s + m.w.length, 0);
    }

    // 複製權重到一顆新模型（可順便加上分類頭）：預訓練 → 微調 就是這個動作
    static from(src, extra) {
      const m = new TinyGPT(Object.assign({}, src.cfg, extra));
      const byName = new Map(src.params.map((p) => [p.name, p]));
      for (const p of m.params) {
        const s = byName.get(p.name);
        if (s && s.w.length === p.w.length) p.w.set(s.w);
      }
      return m;
    }

    // ids（長度 T）→ 最後一層的隱藏狀態 [T, d]
    forward(ids, opts) {
      const train = !!(opts && opts.train), capture = !!(opts && opts.capture);
      const t = this.tape, c = this.cfg, T = ids.length, dk = c.d / c.heads;
      const p = train ? c.dropout : 0;
      const pos = new Int32Array(T);
      for (let i = 0; i < T; i++) pos[i] = i;

      const tok = embed(t, this.tokE, ids); //         [T, d]  每個字查表
      const pe = embed(t, this.posE, pos); //          [T, d]  每個位置查表
      let x = dropout(t, add(t, tok, pe), p, this.rng);
      const cap = capture ? { tok, pos: pe, attn: [] } : null;

      for (const b of this.blocks) {
        // --- Masked Multi-Head Self-Attention ---
        const h = layernorm(t, x, b.ln1g, b.ln1b);
        const Q = matmul(t, h, b.Wq), K = matmul(t, h, b.Wk), V = matmul(t, h, b.Wv);
        const outs = [], maps = [];
        for (let hd = 0; hd < c.heads; hd++) {
          const q = sliceCols(t, Q, hd * dk, dk), k = sliceCols(t, K, hd * dk, dk), v = sliceCols(t, V, hd * dk, dk);
          const A = causalSoftmax(t, matmulBT(t, q, k), 1 / Math.sqrt(dk)); // [T, T] 注意力權重
          maps.push(A);
          outs.push(matmul(t, A, v)); //                                       依權重把 V 加總
        }
        const att = addBias(t, matmul(t, concatCols(t, outs), b.Wo), b.bo);
        x = add(t, x, dropout(t, att, p, this.rng)); //                        Shortcut ①

        // --- FeedForward ---
        const h2 = layernorm(t, x, b.ln2g, b.ln2b);
        const ff = addBias(t, matmul(t, gelu(t, addBias(t, matmul(t, h2, b.W1), b.b1)), b.W2), b.b2);
        x = add(t, x, dropout(t, ff, p, this.rng)); //                         Shortcut ②
        if (cap) cap.attn.push(maps);
      }
      if (cap) this.cap = cap;
      return layernorm(t, x, this.lnfg, this.lnfb);
    }

    lmLogits(x) {
      return matmulBT(this.tape, x, this.Wout); // [T, vocab]：每個位置對「下一個字」的評分
    }
    clsLogits(x) {
      const t = this.tape;
      return addBias(t, matmul(t, pickRow(t, x, x.r - 1), this.Wc), this.bc); // [1, nClass]
    }

    // 累加一個 batch 的梯度（還沒更新參數，更新交給 Adam.step）。回傳平均 loss
    gradLM(batch) {
      const w = 1 / batch.length;
      let loss = 0;
      for (const { x, y } of batch) {
        this.tape.reset();
        loss += w * crossEntropy(this.tape, this.lmLogits(this.forward(x, { train: true })), y, w);
        this.tape.backward();
      }
      return loss;
    }
    gradCls(batch) {
      const w = 1 / batch.length;
      let loss = 0;
      for (const { x, label } of batch) {
        this.tape.reset();
        loss += w * crossEntropy(this.tape, this.clsLogits(this.forward(x, { train: true })), [label], w);
        this.tape.backward();
      }
      return loss;
    }

    _infer(fn) {
      this.tape.on = false;
      try {
        return fn();
      } finally {
        this.tape.on = true;
        this.tape.reset();
      }
    }
    // 不訓練、只看結果的幾個入口
    inspect(ids) {
      return this._infer(() => {
        this.forward(ids, { capture: true });
        return this.cap;
      });
    }
    evalLM(x, y) {
      return this._infer(() => crossEntropy(this.tape, this.lmLogits(this.forward(x)), y, 1));
    }
    nextProbs(ids, temperature) {
      return this._infer(() => {
        const lg = this.lmLogits(this.forward(ids));
        return softmaxRow(lg.w, (lg.r - 1) * lg.c, lg.c, temperature);
      });
    }
    classify(ids) {
      return this._infer(() => softmaxRow(this.clsLogits(this.forward(ids)).w, 0, this.cfg.nClass));
    }
    // 自迴歸生成：猜一個字 → 接到後面 → 再猜下一個
    generate(ids, maxNew, o) {
      const { temperature = 0.8, stop = -1, rng = this.rng } = o || {};
      const seq = Array.from(ids), out = [];
      for (let n = 0; n < maxNew; n++) {
        const p = this.nextProbs(seq.slice(-this.cfg.ctx), temperature);
        let r = rng.uniform(), id = p.length - 1;
        for (let j = 0; j < p.length; j++) {
          r -= p[j];
          if (r <= 0) {
            id = j;
            break;
          }
        }
        if (id === stop) break;
        seq.push(id);
        out.push(id);
      }
      return out;
    }
  }

  // ---------- Adam 最佳化器（含梯度裁剪） ----------
  class Adam {
    constructor(params, o) {
      Object.assign(this, { lr: 3e-3, b1: 0.9, b2: 0.999, eps: 1e-8, clip: 1 }, o);
      this.params = params;
      this.m = params.map((p) => new Float64Array(p.w.length));
      this.v = params.map((p) => new Float64Array(p.w.length));
      this.t = 0;
    }
    step(lr) {
      lr = lr == null ? this.lr : lr;
      this.t++;
      let norm = 0;
      for (const p of this.params) for (let i = 0; i < p.g.length; i++) norm += p.g[i] * p.g[i];
      norm = Math.sqrt(norm);
      const s = this.clip && norm > this.clip ? this.clip / norm : 1;
      const c1 = 1 - Math.pow(this.b1, this.t), c2 = 1 - Math.pow(this.b2, this.t);
      this.params.forEach((p, q) => {
        const m = this.m[q], v = this.v[q];
        for (let i = 0; i < p.w.length; i++) {
          const g = p.g[i] * s;
          m[i] = this.b1 * m[i] + (1 - this.b1) * g;
          v[i] = this.b2 * v[i] + (1 - this.b2) * g * g;
          p.w[i] -= (lr * (m[i] / c1)) / (Math.sqrt(v[i] / c2) + this.eps);
          p.g[i] = 0;
        }
      });
      return norm;
    }
  }

  return { makeRng, Mat, Tape, TinyGPT, Adam, countParams };
});
