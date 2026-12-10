/* 形態空間（Morphospace）各頁共用骨架。
 * 不用打包、不用伺服器：各頁用 <script src="../shared/morpho.js"> 載入，直接雙擊 HTML 就能開。
 *
 * Morpho.app(cfg)：「5×5 形態矩陣 + 單一檢視 + 滑桿 + 預設」的標準頁面，各頁只要給參數表與 draw()。
 * Morpho.page / card / sliders / chips / paint：給版面不同的頁面（Turing、Biomorph）自己組。
 */
(function () {
  'use strict';
  const M = (window.Morpho = {});

  const el = (M.el = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v === false || v == null) continue;
      if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid) e.append(kid);
    return e;
  });

  M.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  M.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 目前佈景的顏色（給 canvas 用），系統深淺色切換時重讀
  let colorCache = null;
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  M.onScheme = () => {};
  scheme.addEventListener('change', () => { colorCache = null; M.onScheme(); });
  M.colors = function () {
    if (colorCache) return colorCache;
    const s = getComputedStyle(document.documentElement);
    const v = (n) => s.getPropertyValue(n).trim();
    return (colorCache = { bg: v('--cell'), fg: v('--fg'), dim: v('--dim'), line: v('--line'), accent: v('--accent'), dark: scheme.matches });
  };

  // 旋轉：先繞 Y 軸（yaw）再繞 X 軸（pitch）。回傳的 Z 越大越靠近觀察者。
  M.rot = function (view) {
    const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    return (x, y, z) => {
      const X = x * cy + z * sy, Z = -x * sy + z * cy;
      return [X, y * cp - Z * sp, y * sp + Z * cp];
    };
  };

  // 讓 canvas 的像素數跟上顯示尺寸，回呼裡用 CSS 像素作畫；canvas 沒顯示時不畫
  M.paint = function (cv, fn) {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    fn(ctx, w, h, dpr);
  };

  M.page = function ({ title, subtitle, tabs, home = '../index.html' }) {
    const wrap = el('div', { class: 'wrap' });
    const btns = (tabs || []).map((t) => el('button', { type: 'button', role: 'tab', text: t }));
    const api = {
      wrap,
      onTab() {},
      setTab(i) {
        btns.forEach((b, j) => { b.classList.toggle('on', i === j); b.setAttribute('aria-selected', String(i === j)); });
      },
    };
    btns.forEach((b, i) => b.addEventListener('click', () => api.onTab(i)));
    wrap.append(
      el('header', { class: 'head' },
        el('div', { class: 'titles' },
          el('a', { class: 'back', href: home, text: '← 形態空間' }),
          el('h1', { text: title }),
          el('p', { html: subtitle })),
        tabs && el('div', { class: 'seg', role: 'tablist', 'aria-label': '檢視模式' }, btns)));
    document.body.append(wrap);
    return api;
  };

  M.card = function (parent, cls) {
    const c = el('section', { class: 'card ' + (cls || '') });
    parent.append(c);
    return c;
  };

  const decimals = (d) => d.dec ?? (String(d.step).split('.')[1] || '').length;
  M.fmt = (d, v) => Number(v).toFixed(decimals(d));

  // params: [{ key, sym, label(html), min, max, step, value, hint }]；p 是存值的物件
  M.sliders = function (parent, params, p, onInput) {
    const box = el('div', { class: 'sliders' });
    parent.append(box);
    const rows = params.map((d) => {
      const val = el('span', { class: 'mono val' });
      const input = el('input', { type: 'range', min: d.min, max: d.max, step: d.step, 'aria-label': d.name || d.sym || d.key });
      input.addEventListener('input', () => {
        p[d.key] = +input.value;
        val.textContent = M.fmt(d, p[d.key]);
        onInput(d.key);
      });
      box.append(el('label', { class: 'slider' },
        el('span', { class: 'row' }, el('span', { class: 'name', html: d.label }), val),
        input,
        d.hint && el('span', { class: 'hintline', text: d.hint })));
      return { d, input, val };
    });
    const sync = () => rows.forEach((r) => { r.input.value = p[r.d.key]; r.val.textContent = M.fmt(r.d, p[r.d.key]); });
    sync();
    return { sync };
  };

  // items: [{ name, values }]；回傳 mark(fn) 用來標示目前符合哪一個
  M.chips = function (parent, lead, items, onPick) {
    const box = el('div', { class: 'chips' }, el('span', { class: 'lead', text: lead }));
    const btns = items.map((it) => {
      const b = el('button', { type: 'button', class: 'chip', text: it.name, title: it.note });
      b.addEventListener('click', () => onPick(it));
      box.append(b);
      return b;
    });
    parent.append(box);
    return { mark: (isOn) => btns.forEach((b, i) => { const on = isOn(items[i]); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }) };
  };

  /* cfg: {
   *   title, subtitle(html), params, presets: [{ name, values }],
   *   matrix: { x: { key, values[5] }, y: { key, values[5] } },
   *   is3d,                 // 可拖曳旋轉、自動旋轉
   *   live,                 // 即時模擬：每一幀都重畫，並多一顆「重新開始」
   *   hint(mode, 預設文字) → 字串,   // 換掉畫布下方那行提示（可省略）
   *   describe(p) → 字串,   // 單一檢視時顯示的形態分類（可省略）
   *   draw(ctx, w, h, p, view)   // view: { yaw, pitch, cell, dpr, colors, slot, dt, epoch }
   * }
   * slot 是每張畫布自己的物件，讓即時模擬把狀態存在裡面；epoch 在按「重新開始」時加一。
   * 單一檢視的參數會寫進網址的 # 後面（例如 #m=5&n1=2），帶著這段開啟就直接進單一檢視。 */
  M.app = function (cfg) {
    const p = {};
    const byKey = {};
    cfg.params.forEach((d) => { p[d.key] = d.value; byKey[d.key] = d; });
    const is3d = !!cfg.is3d;
    const homeView = { yaw: cfg.yaw ?? 0.6, pitch: cfg.pitch ?? 0.25 };
    const view = { ...homeView };
    const mx = cfg.matrix, dx = byKey[mx.x.key], dy = byKey[mx.y.key];
    let mode = 0, dirty = true, auto = is3d && !M.reducedMotion, epoch = 0, dt = 0;
    const singleSlot = {};

    const page = M.page({ title: cfg.title, subtitle: cfg.subtitle, tabs: ['5×5 形態矩陣', '單一檢視'] });
    const card = M.card(page.wrap, 'view');
    const badge = el('span', { class: 'badge' }), pill = el('span', { class: 'pill mono' });
    card.append(el('div', { class: 'topbar' }, badge, pill));

    // 拖曳旋轉（矩陣與單一檢視共用）；拖過就不算點擊
    let start = null, moved = false;
    const down = (e) => { if (is3d) { start = [e.clientX, e.clientY]; moved = false; } };
    window.addEventListener('pointermove', (e) => {
      if (!start) return;
      const mxv = e.clientX - start[0], myv = e.clientY - start[1];
      if (!moved && Math.hypot(mxv, myv) < 5) return;
      moved = true;
      view.yaw += mxv * 0.01;
      view.pitch = M.clamp(view.pitch + myv * 0.01, -1.5, 1.5);
      start = [e.clientX, e.clientY];
      dirty = true;
    });
    const up = () => { start = null; };
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);

    const grid = el('div', { class: 'matrix' }, el('span'));
    mx.x.values.forEach((v) => grid.append(el('span', { class: 'mono lab', text: `${dx.sym}=${v}` })));
    const cells = [];
    mx.y.values.forEach((yv) => {
      grid.append(el('span', { class: 'mono lab', text: `${dy.sym}=${yv}` }));
      mx.x.values.forEach((xv) => {
        const cv = el('canvas');
        const b = el('button', { type: 'button', class: 'cell', 'aria-label': `${dx.sym}=${xv}，${dy.sym}=${yv}，點擊檢視` }, cv);
        b.addEventListener('click', () => {
          if (moved) return;
          p[mx.x.key] = xv; p[mx.y.key] = yv;
          setMode(1);
        });
        grid.append(b);
        cells.push({ cv, xv, yv, slot: {} });
      });
    });
    grid.addEventListener('pointerdown', down);
    const single = el('canvas', { class: 'single' + (is3d ? ' drag' : ''), role: 'img', 'aria-label': cfg.title });
    single.addEventListener('pointerdown', down);
    const hint = el('p', { class: 'hint' });
    card.append(grid, single, hint);

    const deck = M.card(page.wrap, 'deck');
    const chips = cfg.presets && M.chips(deck, '預設：', cfg.presets, (it) => { Object.assign(p, it.values); setMode(1); });
    const sl = M.sliders(deck, cfg.params, p, (key) => {
      // 矩陣的兩個軸已經把這個參數攤開了，動它就切到單一檢視才看得到變化
      if (mode === 0 && (key === mx.x.key || key === mx.y.key)) setMode(1);
      else refresh();
    });
    if (is3d) {
      const chk = el('input', { type: 'checkbox' });
      chk.checked = auto;
      chk.addEventListener('change', () => { auto = chk.checked; });
      const reset = el('button', { type: 'button', class: 'btn', text: '重設視角' });
      reset.addEventListener('click', () => { Object.assign(view, homeView); dirty = true; });
      deck.append(el('div', { class: 'foot' }, el('label', null, chk, el('span', { text: '自動緩慢旋轉' })), reset));
    }
    if (cfg.live) {
      const again = el('button', { type: 'button', class: 'btn', text: '重新開始' });
      again.addEventListener('click', () => { epoch++; dirty = true; });
      deck.append(el('div', { class: 'foot' }, el('span', { class: 'note', text: '模擬即時進行中' }), again));
    }
    if (cfg.note) deck.append(el('p', { class: 'note', html: cfg.note }));

    function refresh() {
      sl.sync();
      if (chips) chips.mark((it) => mode === 1 && Object.keys(it.values).every((k) => Math.abs(p[k] - it.values[k]) < 1e-9));
      const range = (d, a) => `${d.sym} = ${a.values[0]}–${a.values[a.values.length - 1]}`;
      if (mode === 0) {
        badge.innerHTML = `<b>形態空間總覽</b>橫軸 ${dx.sym} · 縱軸 ${dy.sym}`;
        pill.textContent = `${range(dx, mx.x)} · ${range(dy, mx.y)}`;
        hint.textContent = (is3d ? '拖曳旋轉全部 · ' : '') + '點任一格深入檢視';
      } else {
        badge.innerHTML = `<b>單一檢視</b>${(cfg.describe && cfg.describe(p)) || ''}`;
        pill.textContent = cfg.params.map((d) => `${d.sym}=${M.fmt(d, p[d.key])}`).join(' · ');
        hint.textContent = is3d ? '拖曳旋轉視角 · 調整下方滑桿改變形態' : '調整下方滑桿改變形態';
      }
      if (cfg.hint) hint.textContent = cfg.hint(mode, hint.textContent);
      // 單一檢視的參數寫進網址，方便分享；回到矩陣就清掉
      try {
        const q = cfg.params.map((d) => `${d.key}=${+Number(p[d.key]).toFixed(6)}`).join('&');
        history.replaceState(null, '', mode === 1 ? '#' + q : location.pathname + location.search);
      } catch (e) { /* 有些環境不准改網址，不影響使用 */ }
      dirty = true;
    }
    function fromHash() {
      let hit = false;
      for (const [k, v] of new URLSearchParams(location.hash.slice(1))) {
        const d = byKey[k], n = parseFloat(v);
        if (d && isFinite(n)) { p[k] = M.clamp(n, d.min, d.max); hit = true; }
      }
      return hit;
    }
    function setMode(m) {
      mode = m;
      page.setTab(m);
      grid.hidden = m !== 0;
      single.hidden = m !== 1;
      refresh();
    }
    page.onTab = setMode;

    function render() {
      const mk = (cell) => ({ yaw: view.yaw, pitch: view.pitch, cell, colors: M.colors(), dt, epoch });
      if (mode === 0) {
        for (const c of cells) {
          const q = { ...p, [mx.x.key]: c.xv, [mx.y.key]: c.yv };
          M.paint(c.cv, (ctx, w, h, dpr) => cfg.draw(ctx, w, h, q, { ...mk(true), dpr, slot: c.slot }));
        }
      } else {
        M.paint(single, (ctx, w, h, dpr) => cfg.draw(ctx, w, h, p, { ...mk(false), dpr, slot: singleSlot }));
      }
    }
    let prev = 0;
    function frame(now) {
      dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (auto && !start) { view.yaw += dt * 0.35; dirty = true; }
      if (dirty || cfg.live) { dirty = false; render(); }
      requestAnimationFrame(frame);
    }
    new ResizeObserver(() => { dirty = true; }).observe(card);
    M.onScheme = () => { dirty = true; };
    window.addEventListener('hashchange', () => { if (fromHash()) setMode(1); });
    setMode(fromHash() ? 1 : 0);
    requestAnimationFrame(frame);
    return { p, refresh, single };
  };
})();
