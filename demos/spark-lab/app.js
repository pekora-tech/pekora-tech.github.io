/* Spark Lab — 介面邏輯。模型本體在 gpt.js，這裡只負責「把模型裡的數字畫出來」與訓練迴圈。 */
(function () {
  'use strict';
  const { TinyGPT, Adam, countParams, makeRng } = SparkGPT;
  const INTENTS = SparkData.INTENTS;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));

  const CTX = 32, BATCH = 8, CLS_BATCH = 16, LM_CHUNK = 600, CLS_CHUNK = 400;
  const SIZES = {
    small: { d: 32, layers: 2, heads: 4, lr: 5e-3 },
    medium: { d: 64, layers: 3, heads: 4, lr: 3e-3 },
  };

  const S = {
    corpus: SparkData.buildCorpus(1),
    intents: SparkData.buildIntents(2),
    probe: '[lab] fix: 修正登入失敗的問題',
    size: 'small',
    emb: 'sum', layer: 0, head: 0, q: -1,
    lm: null, cls: null,
  };

  // ---------- 小工具 ----------
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const show = (ch) => (ch === ' ' ? '␣' : ch === '\n' ? '↵' : ch === '�' ? '?' : ch);
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  function fmtBig(n) {
    if (n >= 1e8) return (n / 1e8).toFixed(2) + ' 億';
    if (n >= 1e4) return (n / 1e4).toFixed(n >= 1e6 ? 0 : 1) + ' 萬';
    return fmt(n);
  }
  function canvas(cv, h) {
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth;
    if (h) cv.style.height = h + 'px';
    const hh = h || cv.clientHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(hh * dpr);
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, hh);
    return { g, w, h: hh };
  }
  function seg(el, onPick) {
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('button', el).forEach((x) => x.classList.toggle('on', x === b));
      onPick(b.dataset.v);
    });
  }

  // ---------- Tokenizer：一個字一顆 token ----------
  function buildTokenizer(texts) {
    const chars = ['�', '\n'];
    for (let c = 32; c < 127; c++) chars.push(String.fromCharCode(c));
    const seen = new Set(chars);
    for (const ch of Array.from(new Set(Array.from(texts.join('')))).sort()) if (!seen.has(ch)) chars.push(ch);
    const index = new Map(chars.map((c, i) => [c, i]));
    return {
      chars,
      size: chars.length,
      encode: (s) => Int32Array.from(Array.from(s), (c) => (index.has(c) ? index.get(c) : 0)),
      decode: (ids) => Array.from(ids, (i) => chars[i]).join(''),
    };
  }

  // ---------- 建立／重建全部 ----------
  function rebuild() {
    stopLM();
    stopCls();
    const rows = SparkData.parseIntents(S.intents);
    S.tok = buildTokenizer([S.corpus, rows.map((r) => r.text).join('')]);
    const z = SIZES[S.size];
    S.lm = {
      model: new TinyGPT({ vocab: S.tok.size, ctx: CTX, d: z.d, layers: z.layers, heads: z.heads, tie: true, dropout: 0.1, std: 0.05, seed: 1 }),
      data: S.tok.encode(S.corpus), rng: makeRng(3), step: 0, target: 0, raw: [], ema: [], run: false, lr: z.lr, ms: 0,
    };
    S.lm.opt = new Adam(S.lm.model.params, { lr: z.lr });
    const all = rows.map((r) => ({ x: S.tok.encode(r.text).subarray(0, CTX), label: r.label }));
    const nTest = Math.max(1, Math.floor(all.length * 0.15));
    S.clsData = { test: all.slice(0, nTest), train: all.slice(nTest) };
    resetCls();
    S.layer = Math.min(S.layer, z.layers - 1);
    S.head = Math.min(S.head, z.heads - 1);
    S.before = sample(3);
    $('#lm-before').innerHTML = S.before.map((s) => `<li>${esc(s) || '&nbsp;'}</li>`).join('');
    $('#lm-now').innerHTML = '<li class="note">還沒開始訓練</li>';
    $('#gen-out').innerHTML = '';
    buildAttControls();
    $('#blk-l').textContent = z.layers;
    $('#blk-times').textContent = `× ${z.layers} 層`;
    renderAll();
  }
  function resetCls() {
    stopCls();
    S.cls = { model: TinyGPT.from(S.lm.model, { nClass: INTENTS.length, seed: 11 }), rng: makeRng(4), step: 0, target: 0, raw: [], ema: [], run: false, acc: null, from: S.lm.step };
    S.cls.opt = new Adam(S.cls.model.params, { lr: 3e-3 });
  }
  const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  function sample(n, prompt, temperature) {
    const out = [], start = S.tok.encode('\n' + (prompt || ''));
    for (let i = 0; i < n; i++) out.push(S.tok.decode(S.lm.model.generate(start, 36, { stop: 1, temperature: temperature || 0.8 })));
    return out;
  }

  // ---------- 01 Token ----------
  function probeIds() {
    return S.tok.encode(Array.from(S.probe).slice(0, CTX).join('') || ' ');
  }
  function renderTokens() {
    const ids = probeIds();
    $('#tok-chips').innerHTML = Array.from(ids, (id) => `<span class="tk${id ? '' : ' unk'}"><b>${esc(show(S.tok.chars[id]))}</b><small>${id}</small></span>`).join('');
    const unk = Array.from(ids).filter((i) => i === 0).length;
    $('#tok-note').textContent = `${ids.length} 顆 token。詞表共 ${S.tok.size} 個字（ASCII 加上訓練資料裡出現過的中文字）` +
      (unk ? `；有 ${unk} 個字不在詞表裡，一律變成 0 號「不認識」。` : '。');
  }

  // ---------- 02 Embedding ----------
  function renderEmbedding(cap) {
    const d = S.lm.model.cfg.d, T = cap.tok.r, ids = probeIds();
    const pick = (i) => (S.emb === 'tok' ? cap.tok.w[i] : S.emb === 'pos' ? cap.pos.w[i] : cap.tok.w[i] + cap.pos.w[i]);
    let mx = 1e-9;
    for (let i = 0; i < T * d; i++) mx = Math.max(mx, Math.abs(pick(i)));
    const rowH = 18, left = 26;
    const { g, w } = canvas($('#emb-cv'), T * rowH + 12);
    const cw = (w - left - 8) / d;
    const pos = css('--accent'), neg = css('--cool');
    g.font = '12px ' + css('--sans');
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    for (let i = 0; i < T; i++) {
      g.globalAlpha = 1;
      g.fillStyle = css('--muted');
      g.fillText(show(S.tok.chars[ids[i]]), left / 2 + 2, 6 + i * rowH + rowH / 2);
      for (let j = 0; j < d; j++) {
        const v = pick(i * d + j) / mx;
        g.globalAlpha = Math.min(1, Math.abs(v));
        g.fillStyle = v > 0 ? pos : neg;
        g.fillRect(left + j * cw, 6 + i * rowH, Math.max(1, cw - 1), rowH - 2);
      }
    }
    g.globalAlpha = 1;
    $('#emb-d').textContent = d;
    $('#emb-shape').textContent = `[${T}] 個編號 → [${T} × ${d}] 的矩陣`;
  }

  // ---------- 03 Attention ----------
  function buildAttControls() {
    const c = S.lm.model.cfg;
    const mk = (n, cur) => Array.from({ length: n }, (_, i) => `<button data-v="${i}" class="${i === cur ? 'on' : ''}">${i + 1}</button>`).join('');
    $('#att-layer').innerHTML = mk(c.layers, S.layer);
    $('#att-head').innerHTML = mk(c.heads, S.head);
  }
  function renderAttention(cap) {
    const ids = probeIds(), T = ids.length;
    if (S.q < 0 || S.q >= T) S.q = T - 1;
    const A = cap.attn[S.layer][S.head], q = S.q;
    $('#att-strip').innerHTML = Array.from(ids, (id, j) => {
      const a = j <= q ? A.w[q * T + j] : 0;
      return `<button class="tk${j === q ? ' sel' : ''}${j > q ? ' masked' : ''}" data-j="${j}" style="--a:${(a * 0.85).toFixed(3)}" title="${j <= q ? (a * 100).toFixed(1) + '%' : '看不到（未來）'}"><b>${esc(show(S.tok.chars[id]))}</b><small>${j <= q ? Math.round(a * 100) + '%' : '·'}</small></button>`;
    }).join('');
    const top = Array.from({ length: q + 1 }, (_, j) => [A.w[q * T + j], j]).sort((a, b) => b[0] - a[0]).slice(0, 3);
    $('#att-top').textContent = `第 ${q + 1} 個字「${show(S.tok.chars[ids[q]])}」最注意：` +
      top.map(([a, j]) => `「${show(S.tok.chars[ids[j]])}」${Math.round(a * 100)}%`).join('、') + `。後面 ${T - 1 - q} 個字被遮住了。`;
    const trained = S.lm.step > 0;
    const badge = $('#att-badge');
    badge.textContent = trained ? `已訓練 ${S.lm.step} 步` : '模型還沒訓練：現在的注意力只是亂數，去第 5 站訓練後再回來看';
    badge.classList.toggle('ok', trained);

    const cv = $('#att-cv'), size = cv.clientWidth, m = 16;
    const { g } = canvas(cv, size);
    const cell = (size - m - 4) / T;
    g.font = `${Math.min(11, cell)}px ${css('--sans')}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const acc = css('--accent'), muted = css('--muted');
    for (let i = 0; i < T; i++) {
      g.globalAlpha = i === q ? 1 : 0.6;
      g.fillStyle = muted;
      if (cell >= 7) {
        g.fillText(show(S.tok.chars[ids[i]]), m / 2, m + i * cell + cell / 2);
        g.fillText(show(S.tok.chars[ids[i]]), m + i * cell + cell / 2, m / 2);
      }
      for (let j = 0; j <= i; j++) {
        g.globalAlpha = Math.min(1, A.w[i * T + j] * 1.15 + 0.04);
        g.fillStyle = acc;
        g.fillRect(m + j * cell, m + i * cell, Math.max(1, cell - 1), Math.max(1, cell - 1));
      }
    }
    g.globalAlpha = 1;
    g.strokeStyle = css('--ink');
    g.lineWidth = 1.5;
    g.strokeRect(m - 0.5, m + q * cell - 0.5, T * cell, cell);
  }

  function renderProbe() {
    $$('.probe').forEach((el) => {
      if (el.value !== S.probe) el.value = S.probe;
    });
    renderTokens();
    const cap = S.lm.model.inspect(probeIds());
    renderEmbedding(cap);
    renderAttention(cap);
  }

  // ---------- 04 架構說明與參數計算 ----------
  const EXPLAIN = {
    ids: ['Token 編號', '第 1 站的輸出：一串整數。', '[T]', 'encode()'],
    tok: ['Token Embedding', '每個編號查表換成 d 維向量。這張表是可訓練的參數，也是整個模型裡最大的一塊。', '[T] → [T, d]', 'embed(tokE, ids)'],
    pos: ['Position Embedding', 'Attention 本身不分先後，所以再查一張「位置表」加上去，讓第 1 個字與第 5 個字的同一個字長得不一樣。', '[T, d] + [T, d]', 'embed(posE, 0..T-1) → add()'],
    drop: ['Dropout', '訓練時隨機把一部分數值歸零，逼模型不要過度依賴任何單一路徑，減少死背。推論時完全不動作。', '形狀不變', 'dropout(x, p)'],
    ln: ['LayerNorm', '把每個 token 的向量調成平均 0、標準差 1，再乘上可學的 gamma、加上 beta。層數一多，數值容易越滾越大或越小，它負責把數值拉回穩定範圍。', '形狀不變', 'layernorm(x, gamma, beta)'],
    attn: ['Masked Multi-Head Attention', '第 3 站的主角。算出 Q、K、V，切成幾個 head 各自計算注意力，再接回來過一層 Linear。這是 token 之間唯一交換資訊的地方。', '[T, d] → [T, d]，中間有 [T, T] 的注意力矩陣', 'matmul → sliceCols → matmulBT → causalSoftmax → concatCols'],
    short: ['Shortcut（殘差連接）', '把進這段之前的 x 原封不動加回來：x = x + f(x)。這樣每一段只需要學「要修改什麼」，梯度也有一條直通的路可以走回前面的層，深的網路才訓練得動。', '[T, d] + [T, d]', 'add(x, …)'],
    ff: ['FeedForward', '每個 token 各自過一個小型兩層網路：先放大到 4d、過 GELU（平滑版的 ReLU）、再縮回 d。Attention 負責「蒐集資訊」，這裡負責「消化資訊」。模型大部分的參數在這裡。', '[T, d] → [T, 4d] → [T, d]', 'matmul → gelu → matmul'],
    lnf: ['Final LayerNorm', '最後再正規化一次，交給輸出頭。', '形狀不變', 'layernorm(x, lnfg, lnfb)'],
    head: ['輸出頭', '語言模型：每個位置的向量乘上 [vocab, d] 的矩陣，得到對詞表裡每個字的評分。權重共享就是讓這張矩陣直接沿用 Token Embedding 那張表。觸發器：換成只有 4 個輸出的小矩陣，而且只讀最後一個 token。', '[T, d] → [T, vocab]　或　[d] → [4]', 'lmLogits() / clsLogits()'],
    out: ['輸出', '評分經 softmax 變成機率。語言模型從中抽一個字接到句尾，再跑一次；觸發器直接看哪個意圖的機率超過門檻。', '機率，加總為 1', 'generate() / classify()'],
  };
  function explain(k) {
    const [name, text, shape, fn] = EXPLAIN[k];
    $('#explain').innerHTML = `<h4>${name}</h4><p>${text}</p><dl><dt>形狀</dt><dd>${shape}</dd><dt>gpt.js</dt><dd>${fn}</dd></dl>`;
    $$('#stack .node').forEach((n) => n.classList.toggle('sel', n.dataset.k === k));
  }

  const CALC = {
    gpt2: { vocab: 50257, ctx: 1024, d: 768, layers: 12, tie: false },
    spec: { vocab: 8192, ctx: 512, d: 256, layers: 4, tie: true },
  };
  function setCalc(c) {
    $('#c-vocab').value = c.vocab;
    $('#c-ctx').value = c.ctx;
    $('#c-d').value = c.d;
    $('#c-l').value = c.layers;
    $('#c-tie').checked = c.tie;
    renderCalc();
  }
  function renderCalc() {
    const n = (id) => Math.max(1, Math.floor(+$(id).value || 1));
    const p = countParams({ vocab: n('#c-vocab'), ctx: n('#c-ctx'), d: n('#c-d'), layers: n('#c-l'), tie: $('#c-tie').checked });
    $('#c-total').textContent = fmtBig(p.total);
    $('#c-exact').textContent = fmt(p.total) + ' 個參數';
    const rows = [['Token Embedding', p.tokEmb], ['Position Embedding', p.posEmb], ['Attention（全部層）', p.attention], ['FeedForward（全部層）', p.feedForward], ['LayerNorm', p.layerNorm], [p.outHead ? '輸出頭' : '輸出頭（共用 Embedding）', p.outHead]];
    const mx = Math.max(...rows.map((r) => r[1]));
    $('#c-rows').innerHTML = rows.map(([name, v]) => `<tr class="${v ? '' : 'zero'}"><td>${name}</td><td>${fmt(v)}</td><td><i class="bar" style="width:${((v / mx) * 100).toFixed(1)}%"></i></td></tr>`).join('');
    $('#c-size').textContent = `存成檔案：FP32 約 ${(p.total * 4 / 1e6).toFixed(p.total < 1e6 ? 2 : 0)} MB，INT8 量化後約 ${(p.total / 1e6).toFixed(p.total < 1e6 ? 2 : 0)} MB。`;
  }

  // ---------- 折線圖（loss） ----------
  function chart(cv, raw, ema, baseline, baseLabel) {
    const { g, w, h } = canvas(cv);
    const L = 34, R = 12, T = 12, B = 22;
    const ymax = baseline * 1.12, n = Math.max(raw.length, 50);
    const X = (i) => L + (i / (n - 1)) * (w - L - R), Y = (v) => T + (1 - Math.min(v, ymax) / ymax) * (h - T - B);
    g.font = '11px ' + css('--mono');
    g.fillStyle = css('--muted');
    g.strokeStyle = css('--line');
    g.lineWidth = 1;
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    const tick = baseline > 3 ? 2 : 0.5;
    for (let v = 0; v <= ymax; v += tick) {
      g.beginPath();
      g.moveTo(L, Y(v));
      g.lineTo(w - R, Y(v));
      g.stroke();
      g.fillText(v.toFixed(tick < 1 ? 1 : 0), L - 6, Y(v));
    }
    g.textAlign = 'center';
    g.textBaseline = 'top';
    g.fillText('0', L, h - B + 6);
    g.fillText(n - 1 + ' 步', w - R - 14, h - B + 6);
    g.setLineDash([5, 4]);
    g.strokeStyle = css('--muted');
    g.beginPath();
    g.moveTo(L, Y(baseline));
    g.lineTo(w - R, Y(baseline));
    g.stroke();
    g.setLineDash([]);
    g.textAlign = 'right';
    g.textBaseline = 'bottom';
    g.fillText(baseLabel, w - R, Y(baseline) - 3);
    if (!raw.length) {
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '13px ' + css('--sans');
      g.fillText('按上面的按鈕開始，loss 曲線會畫在這裡', (w + L) / 2, h / 2 + 10);
      return;
    }
    const line = (arr, color, width, alpha) => {
      g.globalAlpha = alpha;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineJoin = 'round';
      g.beginPath();
      arr.forEach((v, i) => (i ? g.lineTo(X(i), Y(v)) : g.moveTo(X(i), Y(v))));
      g.stroke();
      g.globalAlpha = 1;
    };
    line(raw, css('--accent'), 1, 0.28);
    line(ema, css('--accent'), 2, 1);
    const last = ema[ema.length - 1];
    g.fillStyle = css('--accent');
    g.beginPath();
    g.arc(X(ema.length - 1), Y(last), 3.5, 0, 7);
    g.fill();
    g.font = '600 12px ' + css('--mono');
    g.textAlign = X(ema.length - 1) > w - 60 ? 'right' : 'left';
    g.textBaseline = 'bottom';
    g.fillText(last.toFixed(2), X(ema.length - 1) + (g.textAlign === 'left' ? 7 : -7), Y(last) - 5);
  }
  function pushLoss(t, l) {
    t.raw.push(l);
    t.ema.push(t.ema.length ? t.ema[t.ema.length - 1] * 0.92 + l * 0.08 : l);
  }

  // ---------- 05 訓練語言模型 ----------
  function lmStep() {
    const t = S.lm, batch = [], t0 = performance.now();
    for (let b = 0; b < BATCH; b++) {
      const i = t.rng.int(t.data.length - CTX - 1);
      batch.push({ x: t.data.subarray(i, i + CTX), y: t.data.subarray(i + 1, i + CTX + 1) });
    }
    const loss = t.model.gradLM(batch); //                        前向 + 反向，算出梯度
    t.opt.step(t.lr * Math.min(1, (t.step + 1) / 30)); //         Adam 更新（前 30 步暖身）
    t.step++;
    pushLoss(t, loss);
    const ms = performance.now() - t0;
    t.ms = t.ms ? t.ms * 0.9 + ms * 0.1 : ms;
  }
  function lmTick() {
    const t = S.lm;
    if (!t.run) return;
    const t0 = performance.now();
    do lmStep();
    while (performance.now() - t0 < 12 && t.step < t.target);
    if (t.step % 100 < 2 || t.step >= t.target) showNow();
    renderLM();
    if (t.step % 16 < 2) renderProbe();
    if (t.step >= t.target) {
      stopLM();
      renderAll();
    } else requestAnimationFrame(lmTick);
  }
  function showNow() {
    $('#lm-now-h').textContent = `現在它寫的（第 ${S.lm.step} 步）`;
    $('#lm-now').innerHTML = sample(3).map((s) => `<li>${esc(s) || '&nbsp;'}</li>`).join('');
  }
  function stopLM() {
    if (S.lm) S.lm.run = false;
    renderLMButton();
  }
  function renderLMButton() {
    const t = S.lm;
    $('#lm-go').textContent = t && t.run ? '暫停' : t && t.step ? `再訓練 ${LM_CHUNK} 步` : `開始訓練 ${LM_CHUNK} 步`;
  }
  function renderLM() {
    const t = S.lm, last = t.ema[t.ema.length - 1];
    $('#lm-step').textContent = t.step;
    $('#lm-loss').textContent = last == null ? '–' : last.toFixed(3);
    $('#lm-speed').textContent = t.ms ? Math.round(1000 / t.ms) : '–';
    chart($('#lm-cv'), t.raw, t.ema, Math.log(S.tok.size), `亂猜的水準 ln(${S.tok.size}) = ${Math.log(S.tok.size).toFixed(2)}`);
    $('#st-params').textContent = fmt(t.model.numParams());
    $('#st-steps').textContent = t.step + ' 步';
    $('#st-loss').textContent = last == null ? '–' : last.toFixed(3);
  }

  // ---------- 06 觸發器 ----------
  function clsAccuracy() {
    const { test } = S.clsData;
    let hit = 0;
    for (const e of test) {
      const p = S.cls.model.classify(e.x);
      if (p.indexOf(Math.max(...p)) === e.label) hit++;
    }
    return hit / test.length;
  }
  function clsTick() {
    const t = S.cls;
    if (!t.run) return;
    const t0 = performance.now(), train = S.clsData.train;
    do {
      const batch = [];
      for (let b = 0; b < CLS_BATCH; b++) batch.push(train[t.rng.int(train.length)]);
      const loss = t.model.gradCls(batch);
      t.opt.step(3e-3 * Math.min(1, (t.step + 1) / 30));
      t.step++;
      pushLoss(t, loss);
    } while (performance.now() - t0 < 12 && t.step < t.target);
    if (t.step % 25 < 2 || t.step >= t.target) t.acc = clsAccuracy();
    if (t.step >= t.target) stopCls();
    renderCls();
    renderTrigger();
    if (t.run) requestAnimationFrame(clsTick);
  }
  function stopCls() {
    if (S.cls) S.cls.run = false;
    const t = S.cls;
    $('#cls-go').textContent = t && t.run ? '暫停' : t && t.step ? `再訓練 ${CLS_CHUNK} 步` : `訓練觸發器 ${CLS_CHUNK} 步`;
  }
  function renderCls() {
    const t = S.cls, last = t.ema[t.ema.length - 1];
    $('#cls-step').textContent = t.step;
    $('#cls-loss').textContent = last == null ? '–' : last.toFixed(3);
    $('#cls-acc').textContent = t.acc == null ? '–' : Math.round(t.acc * 100) + '%';
    $('#cls-from').textContent = t.step
      ? `軀幹起點：${t.from ? `訓練過 ${t.from} 步的語言模型` : '亂數（沒有預訓練）'}`
      : `按下訓練時，會複製第 5 站的軀幹（目前 ${S.lm.step} 步）再接上分類頭`;
    chart($('#cls-cv'), t.raw, t.ema, Math.log(INTENTS.length), `亂猜的水準 ln(${INTENTS.length}) = ${Math.log(INTENTS.length).toFixed(2)}`);
    $('#st-acc').textContent = t.step ? (t.acc == null ? '訓練中' : Math.round(t.acc * 100) + '%') : '未訓練';
  }
  let msAvg = 0;
  function renderTrigger() {
    const text = $('#cls-in').value, thr = +$('#thr').value / 100;
    $('#thr-v').textContent = Math.round(thr * 100) + '%';
    const lamp = $('#lamp');
    if (!text.trim()) {
      $('#cls-bars').innerHTML = INTENTS.map((it) => `<div class="b"><div>${it.name}<small>${it.hint}</small></div><i></i><span>–</span></div>`).join('');
      lamp.classList.remove('fire');
      $('#lamp-t').textContent = '待命';
      $('#lamp-s').textContent = '等你打字';
      return;
    }
    const ids = S.tok.encode(Array.from(text).slice(0, CTX).join(''));
    const t0 = performance.now();
    const p = S.cls.model.classify(ids);
    const ms = performance.now() - t0;
    msAvg = msAvg ? msAvg * 0.8 + ms * 0.2 : ms;
    const top = p.indexOf(Math.max(...p));
    $('#cls-bars').innerHTML = INTENTS.map((it, i) => `<div class="b${i === top ? ' top' : ''}"><div>${it.name}<small>${it.hint}</small></div><i style="--p:${(p[i] * 100).toFixed(1)}%"></i><span>${Math.round(p[i] * 100)}%</span></div>`).join('');
    const fire = S.cls.step > 0 && INTENTS[top].trigger && p[top] >= thr;
    lamp.classList.toggle('fire', fire);
    $('#lamp-t').textContent = fire ? `觸發：${INTENTS[top].name}` : '待命';
    $('#lamp-s').textContent = !S.cls.step ? '還沒訓練，四種意圖都差不多' : fire ? `${Math.round(p[top] * 100)}% ≥ 門檻` : INTENTS[top].trigger ? `${INTENTS[top].name} ${Math.round(p[top] * 100)}%，未達門檻` : '判斷你還在忙';
    $('#cls-ms').textContent = `這次判斷花了約 ${msAvg.toFixed(2)} 毫秒（規格書的目標是 15 毫秒內）`;
  }

  function renderAll() {
    renderLMButton();
    renderProbe();
    renderLM();
    renderCls();
    renderTrigger();
  }

  // ---------- 事件 ----------
  document.addEventListener('input', (e) => {
    if (e.target.classList.contains('probe')) {
      S.probe = e.target.value;
      S.q = -1;
      renderProbe();
    }
  });
  seg($('#emb-mode'), (v) => { S.emb = v; renderProbe(); });
  seg($('#att-layer'), (v) => { S.layer = +v; renderProbe(); });
  seg($('#att-head'), (v) => { S.head = +v; renderProbe(); });
  $('#att-strip').addEventListener('click', (e) => {
    const b = e.target.closest('.tk');
    if (b) { S.q = +b.dataset.j; renderProbe(); }
  });
  $('#stack').addEventListener('click', (e) => {
    const n = e.target.closest('.node');
    if (n) explain(n.dataset.k);
  });
  seg($('#calc-preset'), (v) => {
    const c = S.lm.model.cfg;
    setCalc(v === 'page' ? { vocab: c.vocab, ctx: c.ctx, d: c.d, layers: c.layers, tie: c.tie } : CALC[v]);
  });
  $$('.calc-in input').forEach((el) => el.addEventListener('input', renderCalc));

  $('#lm-go').addEventListener('click', () => {
    const t = S.lm;
    if (t.run) return stopLM();
    if (t.step >= t.target) t.target = t.step + LM_CHUNK;
    t.run = true;
    renderLMButton();
    requestAnimationFrame(lmTick);
  });
  $('#lm-reset').addEventListener('click', rebuild);
  $('#lm-size').addEventListener('change', (e) => { S.size = e.target.value; rebuild(); });
  $('#gen-temp').addEventListener('input', (e) => ($('#gen-temp-v').textContent = (+e.target.value).toFixed(1)));
  $('#gen-go').addEventListener('click', () => {
    const prompt = $('#gen-prompt').value;
    $('#gen-out').innerHTML = sample(3, prompt, +$('#gen-temp').value).map((s) => `<li><i>${esc(prompt)}</i>${esc(s)}</li>`).join('') +
      (S.lm.step ? '' : '<li class="note">模型還沒訓練，所以是亂碼。先按上面的「開始訓練」。</li>');
  });
  $('#corpus-apply').addEventListener('click', () => {
    const text = $('#corpus').value.trim();
    if (Array.from(text).length < CTX * 3) return ($('#corpus-err').textContent = `語料太短，至少要 ${CTX * 3} 個字。`);
    $('#corpus-err').textContent = '';
    S.corpus = text;
    rebuild();
  });

  $('#cls-go').addEventListener('click', () => {
    if (S.cls.run) return stopCls();
    if (!S.cls.step) resetCls(); // 第一次訓練：重新複製一份「此刻」的語言模型當起點
    const t = S.cls;
    t.target = t.step + CLS_CHUNK;
    t.run = true;
    $('#cls-go').textContent = '暫停';
    requestAnimationFrame(clsTick);
  });
  $('#cls-reset').addEventListener('click', () => { resetCls(); renderCls(); renderTrigger(); });
  $('#cls-in').addEventListener('input', renderTrigger);
  $('#thr').addEventListener('input', renderTrigger);
  const TRY = ['好了，這樣可以提交了', '先不要 commit', '跑一下測試', '這個錯誤是什麼意思', '我再改一下', 'looks good, ship it', '還沒測完', '為什麼跑不起來'];
  $('#cls-chips').innerHTML = TRY.map((s) => `<button>${esc(s)}</button>`).join('');
  $('#cls-chips').addEventListener('click', (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    $('#cls-in').value = e.target.textContent;
    renderTrigger();
  });
  $('#intents-apply').addEventListener('click', () => {
    const rows = SparkData.parseIntents($('#intents').value);
    const missing = INTENTS.filter((it, i) => rows.filter((r) => r.label === i).length < 5).map((it) => it.id);
    if (missing.length) return ($('#intents-err').textContent = `每種意圖至少要 5 句，不夠的：${missing.join('、')}`);
    $('#intents-err').textContent = '';
    S.intents = $('#intents').value;
    rebuild();
  });

  // 側欄：捲到哪一站就亮哪一站
  const links = new Map($$('#nav a').map((a) => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) links.forEach((a, id) => a.classList.toggle('on', id === en.target.id));
  }, { rootMargin: '-30% 0px -60% 0px' });
  $$('.station').forEach((s) => spy.observe(s));

  let rz;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(renderAll, 120); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', renderAll);

  // ---------- 啟動 ----------
  $('#corpus').value = S.corpus;
  $('#intents').value = S.intents;
  rebuild();
  explain('attn');
  setCalc(CALC.gpt2);
  window.SparkLab = S; // 方便在 DevTools 裡直接翻模型
})();
