import { createWorldController } from "./world/world.js";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const state = {
  view: "world",
  aiAvailable: false,
  currentTab: "bricks",
  currentKind: null,
  currentGraphId: null,
  graphObj: null,
  nodes: [],
  graphs: [],
  chatSessionId: null,
  chatMsgs: [],
  chatBusy: false,
  chatPlan: null, // { goal, steps:[{action,wish,status,detail}] }
  floatOpen: false,
  flow: null,
  flowReady: false,
  roomPlan: null, // 來源 plan（存檔用；ref 未展開）
  roomTree: [], // 展開後 tree（3D 用）
  roomFlat: [], // 展開後平面清單（列表用）
  roomId: null,
  roomList: [],
  roomDirty: false,
  room3d: null,
  room3dReady: false,
  roomLitMap: {},
  roomSelectedId: null, // path，如 "bedroom-1.desk-1.lamp-1"
  roomHistory: [], // undo 堆疊：{ plan, tree, selectedId } 快照
  roomFuture: [], // redo 堆疊
};

const TAB_LABELS = {
  bricks: "① 積木",
  compose: "② 組圖",
  embed: "③ Embedding",
  play: "④ 試跑/房間",
};

async function fetchJson(url, opts) {
  const res = await fetch(url, opts);
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`${res.status} ${text.slice(0, 280)}`);
  }
  if (!res.ok) {
    // AI 失敗時 server 會帶 error / ai.stderr；避免只顯示截斷的 500 JSON
    const aiHint = [data?.ai?.stderr, data?.ai?.text, data?.stderr]
      .map((s) => (s && String(s).trim()) || "")
      .find(Boolean);
    const msg =
      data.error ||
      (aiHint ? aiHint.replace(/\s+/g, " ").slice(0, 400) : "") ||
      `${res.status} ${text.slice(0, 280)}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function toast(msg, ms = 2800) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add("hidden"), ms);
}

function setBusy(btn, busy, labelIdle) {
  if (!btn) return;
  btn.disabled = busy;
  if (busy) {
    btn.dataset.label = btn.textContent;
    btn.textContent = "處理中…";
  } else {
    btn.textContent = btn.dataset.label || labelIdle || btn.textContent;
  }
}

let worldView = null;

function isWorldView() {
  return state.view === "world";
}

function applyView(view, { updateHash = false } = {}) {
  const next = view === "advanced" ? "advanced" : "world";
  state.view = next;
  document.body.classList.toggle("view-world", next === "world");
  document.body.classList.toggle("view-advanced", next === "advanced");
  const btn = $("#btn-toggle-view");
  if (btn) btn.textContent = next === "advanced" ? "← 回到世界" : "進階";
  if (updateHash) {
    const targetHash = next === "advanced" ? "#advanced" : "#world";
    if (window.location.hash !== targetHash) window.location.hash = targetHash;
  }
  worldView?.onViewChanged(next === "world");
  if (next === "advanced") {
    onTabActivated(state.currentTab);
  }
}

function viewFromHash() {
  return window.location.hash === "#advanced" ? "advanced" : "world";
}

// ── tabs ──────────────────────────────────────────────
function switchTab(name) {
  const tab = document.querySelector(`.tab[data-tab="${name}"]`);
  if (!tab) return;
  tab.click();
}

function onTabActivated(name) {
  state.currentTab = name;
  updateAiFloatContext();
  if (name === "compose") {
    ensureFlow()
      .then(() => {
        if (state.graphObj) syncFlowFromGraph(state.graphObj);
      })
      .catch((e) => toast(String(e.message || e)));
  }
  if (name === "play") {
    ensureRoom3D()
      .then((api) => {
        if (state.roomPlan) api.setPlan(room3dPlan());
        api.setLitMap(state.roomLitMap || {});
        if (state.roomSelectedId) api.setSelected(state.roomSelectedId);
        requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
      })
      .catch((e) => toast(String(e.message || e)));
  }
}

function initTabs() {
  $$(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".tab").forEach((t) => t.classList.remove("active"));
      $$(".tab-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      $(`#tab-${tab.dataset.tab}`).classList.add("active");
      onTabActivated(tab.dataset.tab);
    });
  });
}

// ── AI / Ollama status ────────────────────────────────
async function refreshAiStatus() {
  const el = $("#ai-status");
  const emb = $("#embed-status");
  try {
    const st = await fetchJson("/api/ai/status");
    state.aiAvailable = Boolean(st.available);
    if (st.available) {
      el.textContent = `Claude ${st.version || "OK"}`;
      el.classList.add("ok");
      el.classList.remove("bad");
    } else {
      el.textContent = "Claude 不可用";
      el.classList.add("bad");
      el.classList.remove("ok");
    }
    if (st.aiBusy) el.textContent += " · busy";

    if (st.ollama?.ok) {
      const has = (st.ollama.models || []).some((m) =>
        String(m).includes("nomic-embed")
      );
      emb.textContent = has ? "Embed OK" : "Ollama OK";
      emb.classList.add("ok");
      emb.classList.remove("bad");
      if (st.ollama.base) $("#embed-endpoint").textContent = st.ollama.base;
      if (st.ollama.embedModel) $("#embed-model").textContent = st.ollama.embedModel;
    } else {
      emb.textContent = "Embed 離線";
      emb.classList.add("bad");
      emb.classList.remove("ok");
    }
  } catch {
    state.aiAvailable = false;
    el.textContent = "AI 狀態失敗";
    el.classList.add("bad");
  }
  worldView?.syncAiInputState(state.aiAvailable);
}

// ── Nodes workbench ───────────────────────────────────
async function loadNodeList(selectKind) {
  const data = await fetchJson("/api/nodes");
  state.nodes = data.nodes || [];
  const list = $("#node-list");
  list.innerHTML = "";
  for (const n of state.nodes) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "file-item" + (n.kind === state.currentKind ? " active" : "");
    btn.innerHTML = `<span>${n.kind}</span><span class="tag">${n.meta?.layer || "?"} ${n.loaded ? "" : "⚠"}</span>`;
    btn.addEventListener("click", () => openNode(n.kind));
    list.appendChild(btn);
  }
  fillPalette();
  if (selectKind) await openNode(selectKind);
  else if (!state.currentKind && state.nodes[0]) await openNode(state.nodes[0].kind);
}

async function openNode(kind) {
  const data = await fetchJson(`/api/nodes/${kind}`);
  state.currentKind = kind;
  $("#editor-kind").textContent = kind;
  const ports = data.meta?.ports;
  $("#editor-meta").textContent = data.meta
    ? `· ${data.meta.layer || ""} · ${data.meta.description || ""} · in:${Object.keys(ports?.in || {}).join(",") || "—"} out:${Object.keys(ports?.out || {}).join(",") || "—"}`
    : "· 未載入 meta";
  $("#node-source").value = data.source;
  // suggest tick inputs from ports
  if (ports?.in) {
    const sample = {};
    for (const [k, t] of Object.entries(ports.in)) {
      sample[k] = t === "string" ? "" : t === "number" ? 0 : true;
    }
    $("#tick-inputs").value = JSON.stringify(sample, null, 2);
  }
  $$("#node-list .file-item").forEach((el) => {
    el.classList.toggle("active", el.textContent.trim().startsWith(kind));
  });
}

async function saveNode() {
  if (!state.currentKind) return;
  const source = $("#node-source").value;
  try {
    const r = await fetchJson(`/api/nodes/${state.currentKind}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source }),
    });
    toast(`已儲存 ${r.kind}`);
    await loadNodeList(state.currentKind);
  } catch (e) {
    toast(String(e.message));
    $("#tick-out").textContent = String(e.message);
  }
}

async function previewWishSimilar() {
  const wish = $("#wish-text")?.value?.trim();
  if (!wish || wish.length < 2) {
    $("#wish-similar").textContent = "相似：—";
    return;
  }
  try {
    const r = await fetchJson("/api/embed/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: wish, topK: 4 }),
    });
    const lines = (r.hits || []).map(
      (h) => `${(h.score ?? 0).toFixed(3)} ${h.id} ${h.meta?.label || ""}`
    );
    const cluster = r.nearestCluster
      ? `\n群: #${r.nearestCluster.id} ${r.nearestCluster.label}`
      : "";
    $("#wish-similar").textContent =
      (lines.length ? "相似:\n" + lines.join("\n") : "相似: （無索引或無命中）") + cluster;
  } catch (e) {
    $("#wish-similar").textContent = `相似預覽失敗: ${e.message}`;
  }
}

async function wishCreateNode() {
  const wish = $("#wish-text")?.value?.trim();
  if (!wish) return toast("請寫許願內容（中文需求）");
  const btn = $("#btn-wish");
  setBusy(btn, true);
  $("#ai-node-log").textContent = "許願中：embedding 相似 → Claude 命名+寫檔…";
  try {
    await previewWishSimilar();
    const r = await fetchJson("/api/ai/wish-node", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wish }),
    });
    $("#ai-node-log").textContent = JSON.stringify(
      {
        ok: r.ok,
        kind: r.kind,
        created: r.created,
        similar: r.similar,
        embed: r.embed,
        durationMs: r.ai?.durationMs,
        text: r.ai?.text,
        stderr: r.ai?.stderr,
      },
      null,
      2
    );
    if (r.kind) {
      await loadNodeList(r.kind);
      toast(`許願完成：${r.kind}`);
      refreshEmbedStatus();
    } else {
      toast(r.ok ? "AI 完成但未解析到 kind" : "許願失敗");
    }
  } catch (e) {
    $("#ai-node-log").textContent = String(e.message);
    toast(String(e.message));
  } finally {
    setBusy(btn, false, "許願製作");
    refreshAiStatus();
  }
}

async function tickNode() {
  if (!state.currentKind) return;
  let inputs, params;
  try {
    inputs = JSON.parse($("#tick-inputs").value || "{}");
    params = JSON.parse($("#tick-params").value || "{}");
  } catch (e) {
    return toast("inputs/params JSON 無效");
  }
  try {
    const r = await fetchJson(`/api/nodes/${state.currentKind}/tick`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inputs, params }),
    });
    $("#tick-out").textContent = JSON.stringify(r, null, 2);
  } catch (e) {
    $("#tick-out").textContent = String(e.message);
  }
}

// ── 統一 floating AI（全階段 context + 可倒推自動生產）──
function stripActionsFence(text) {
  if (!text) return "";
  return String(text)
    .replace(/```wm-actions\s*[\s\S]*?```/gi, "")
    .replace(/```json\s*\{[\s\S]*?"steps"\s*:\s*\[[\s\S]*?\}\s*```/gi, "")
    .trim();
}

function collectAiContext() {
  return {
    stage: state.currentTab || "bricks",
    kind: state.currentKind || null,
    graphId: state.currentGraphId || null,
    roomId: state.roomId || null,
  };
}

function updateAiFloatContext() {
  const el = $("#ai-float-ctx");
  if (!el) return;
  const c = collectAiContext();
  const bits = [TAB_LABELS[c.stage] || c.stage];
  if (c.stage === "bricks" && c.kind) bits.push(`kind=${c.kind}`);
  if (c.stage === "compose" && c.graphId) bits.push(`graph=${c.graphId}`);
  if (c.stage === "play" && c.roomId) bits.push(`room=${c.roomId}`);
  el.textContent = bits.join(" · ");
  const sess = $("#ai-float-session");
  if (sess) {
    sess.textContent = state.chatSessionId
      ? `session ${state.chatSessionId.slice(0, 8)}`
      : "";
  }
}

function setFloatOpen(open) {
  state.floatOpen = open;
  const panel = $("#ai-float");
  if (!panel) return;
  panel.classList.toggle("hidden", !open);
  panel.setAttribute("aria-hidden", open ? "false" : "true");
  if (open) {
    updateAiFloatContext();
    $("#ai-float-input")?.focus();
  }
}

function openAiFloat(prefill) {
  setFloatOpen(true);
  if (typeof prefill === "string" && prefill.trim()) {
    const input = $("#ai-float-input");
    if (input) {
      input.value = prefill;
      input.focus();
    }
  }
}

function renderChat() {
  const log = $("#ai-float-log");
  if (log) {
    log.innerHTML = "";
    if (!state.chatMsgs.length) {
      log.innerHTML = `<div class="chat-empty">全站統一對話。目前：${
        TAB_LABELS[state.currentTab] || state.currentTab
      }。從房間倒推會列清單並可自動回①產零件。</div>`;
    }
    for (const m of state.chatMsgs) {
      const el = document.createElement("div");
      el.className = `chat-msg ${m.role}`;
      el.textContent = m.text;
      log.appendChild(el);
    }
    log.scrollTop = log.scrollHeight;
  }

  const worldLog = $("#world-chat-log");
  if (worldLog && !window.WORLD_MAKER_STATIC) {
    worldLog.innerHTML = "";
    for (const m of state.chatMsgs) {
      const el = document.createElement("div");
      el.className = `chat-msg ${m.role}`;
      el.textContent = m.text;
      worldLog.appendChild(el);
    }
    worldLog.scrollTop = worldLog.scrollHeight;
  }

  updateAiFloatContext();
  renderChatPlan();
}

function renderChatPlan() {
  const box = $("#ai-float-plan");
  if (!box) return;
  const plan = state.chatPlan;
  if (!plan?.steps?.length) {
    box.classList.add("hidden");
    box.innerHTML = "";
    return;
  }
  box.classList.remove("hidden");
  const rows = plan.steps
    .map((s, i) => {
      const st = s.status || "pending";
      const label =
        s.action === "wish_node"
          ? `① 產零件`
          : s.action === "wish_graph"
            ? `② 組圖`
            : s.action === "navigate"
              ? `前往 ${s.tab || s.wish || ""}`
              : s.action || "step";
      const body = s.wish || s.text || s.detail || "";
      return `<li class="${st}" data-i="${i}"><strong>${label}</strong> ${escapeHtml(
        body
      )}${s.detail ? ` <span class="muted">· ${escapeHtml(s.detail)}</span>` : ""}</li>`;
    })
    .join("");
  box.innerHTML = `<h4>計劃${plan.goal ? `：${escapeHtml(plan.goal)}` : ""}</h4><ol>${rows}</ol>`;
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function chatNew() {
  state.chatSessionId = null;
  state.chatMsgs = [];
  state.chatPlan = null;
  renderChat();
  toast("已開新對話");
}

function setChatBusy(busy) {
  state.chatBusy = busy;
  $("#btn-fab-ai")?.classList.toggle("busy", busy);
  const btn = $("#btn-float-send");
  if (btn) setBusy(btn, busy, "送出");
  const wBtn = $("#world-chat-send");
  if (wBtn && !window.WORLD_MAKER_STATIC && state.aiAvailable) setBusy(wBtn, busy, "送出");
}

async function chatSend(forcedMessage, inputEl) {
  const inWorld = isWorldView();
  const input = inputEl || $("#ai-float-input");
  const message = (forcedMessage ?? input?.value ?? "").trim();
  if (!message) return toast("請輸入訊息");
  if (state.chatBusy) return toast("AI 忙碌中");
  if (!inWorld) openAiFloat();

  // 既有計劃可直接重跑（不必再問 AI）
  if (
    /^(開始生產|執行計劃|開始執行|繼續生產)\s*[。.!！]?$/u.test(message) &&
    state.chatPlan?.steps?.length
  ) {
    if (input && forcedMessage == null) input.value = "";
    state.chatMsgs.push({ role: "user", text: message });
    renderChat();
    setChatBusy(true);
    try {
      // reset statuses
      state.chatPlan.steps.forEach((s) => {
        s.status = "pending";
        s.detail = "";
      });
      await runChatPlan({ inWorld });
    } finally {
      setChatBusy(false);
      refreshAiStatus();
      window.dispatchEvent(new CustomEvent("wm:changed"));
    }
    return;
  }

  setChatBusy(true);
  state.chatMsgs.push({ role: "user", text: message });
  state.chatMsgs.push({ role: "ai", text: "…思考中" });
  renderChat();
  if (input && forcedMessage == null) input.value = "";
  try {
    // 焦點積木：先存編輯器，避免 AI 蓋掉未存修改
    if (!inWorld && state.currentKind && state.currentTab === "bricks") {
      await fetchJson(`/api/nodes/${state.currentKind}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: $("#node-source").value }),
      }).catch(() => {});
    }
    // 焦點圖：同步畫布 → 編輯器
    if (!inWorld && state.currentTab === "compose" && state.flow) {
      try {
        const g = state.flow.getGraph();
        if (g) {
          state.graphObj = g;
          $("#graph-source").value = JSON.stringify(g, null, 2);
        }
      } catch {
        /* */
      }
    }

    const context = inWorld
      ? { stage: "play", roomId: "home", kind: null, graphId: null }
      : collectAiContext();

    const r = await fetchJson("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        sessionId: state.chatSessionId,
        context,
      }),
    });
    state.chatSessionId = r.sessionId || state.chatSessionId;
    const notes = [];
    if (r.created?.length) notes.push(`🧱 新積木：${r.created.join(", ")}`);
    if (r.createdGraphs?.length) notes.push(`📐 新圖：${r.createdGraphs.join(", ")}`);
    const display = stripActionsFence(r.ai?.text || "（無回覆）");
    state.chatMsgs[state.chatMsgs.length - 1] = {
      role: "ai",
      text: display + (notes.length ? `\n\n${notes.join("\n")}` : ""),
    };

    if ($("#ai-node-log")) {
      $("#ai-node-log").textContent = JSON.stringify(
        {
          ok: r.ok,
          stage: r.stage,
          created: r.created,
          actions: r.actions,
          durationMs: r.ai?.durationMs,
        },
        null,
        2
      );
    }
    if (r.source && state.currentKind) $("#node-source").value = r.source;
    if (r.graph && r.graphId) {
      state.graphObj = r.graph;
      $("#graph-source").value = JSON.stringify(r.graph, null, 2);
      if (state.flowReady) syncFlowFromGraph(r.graph);
    }
    await loadNodeList(state.currentKind);
    await loadGraphList(state.currentGraphId);
    if (r.created?.length) refreshEmbedStatus().catch(() => {});

    if (r.actions?.steps?.length) {
      state.chatPlan = {
        goal: r.actions.goal || "",
        steps: r.actions.steps.map((s) => ({
          ...s,
          status: "pending",
          detail: "",
        })),
      };
      renderChatPlan();
      const nav = r.actions.navigate;
      if (!inWorld && nav && TAB_LABELS[nav]) switchTab(nav);
      if (r.actions.autoRun !== false) {
        await runChatPlan({ inWorld });
      } else {
        state.chatMsgs.push({
          role: "sys",
          text: "已產生計劃（未自動執行）。可再說「開始生產」或重送需求。",
        });
      }
    }

    if (r.ai?.resumedFallback) {
      state.chatMsgs.push({
        role: "sys",
        text: "先前對話已失效，已自動開新對話繼續。",
      });
    }
    toast(r.ok ? "AI 回覆完成" : "AI 失敗");
  } catch (e) {
    // 壞 session 時清掉，下一則會走新 session
    const detail = String(e.message || e);
    if (/--resume requires a valid session|does not match any session/i.test(detail)) {
      state.chatSessionId = null;
    }
    state.chatMsgs[state.chatMsgs.length - 1] = {
      role: "ai",
      text: `錯誤：${detail}`,
    };
    toast(detail.slice(0, 160));
  } finally {
    renderChat();
    setChatBusy(false);
    refreshAiStatus();
    window.dispatchEvent(new CustomEvent("wm:changed"));
  }
}

/** 執行 wm-actions 計劃：wish_node / wish_graph / navigate / note */
async function runChatPlan({ inWorld = false } = {}) {
  const plan = state.chatPlan;
  if (!plan?.steps?.length) return;
  state.chatMsgs.push({ role: "sys", text: "開始執行計劃…" });
  renderChat();

  for (let i = 0; i < plan.steps.length; i++) {
    const step = plan.steps[i];
    const action = step.action || "note";
    step.status = "run";
    renderChatPlan();

    try {
      if (action === "navigate") {
        const tab = step.tab || step.wish || step.to;
        if (!inWorld && tab && TAB_LABELS[tab]) switchTab(tab);
        step.status = "done";
        step.detail = inWorld ? "略過" : `→ ${tab}`;
      } else if (action === "note") {
        step.status = "done";
        step.detail = "略過（備註）";
        state.chatMsgs.push({ role: "sys", text: `📝 ${step.wish || step.text || ""}` });
      } else if (action === "wish_node") {
        const wish = (step.wish || step.text || "").trim();
        if (!wish) throw new Error("wish_node 缺少 wish");
        if (!inWorld) switchTab("bricks");
        if ($("#wish-text")) $("#wish-text").value = wish;
        state.chatMsgs.push({ role: "sys", text: `① 許願零件：${wish}` });
        renderChat();
        const r = await fetchJson("/api/ai/wish-node", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wish }),
        });
        await loadNodeList(r.kind || state.currentKind);
        if (r.kind && !inWorld) await openNode(r.kind);
        if ($("#ai-node-log")) {
          $("#ai-node-log").textContent = JSON.stringify(
            { ok: r.ok, kind: r.kind, durationMs: r.ai?.durationMs },
            null,
            2
          );
        }
        step.status = "done";
        step.detail = r.kind ? `kind=${r.kind}` : "ok";
        state.chatMsgs.push({
          role: "sys",
          text: r.kind ? `✅ 已產零件 ${r.kind}` : `✅ 許願完成`,
        });
      } else if (action === "wish_graph") {
        const wish = (step.wish || step.text || "").trim();
        if (!wish) throw new Error("wish_graph 缺少 wish");
        if (!inWorld) switchTab("compose");
        if ($("#wish-graph-text")) $("#wish-graph-text").value = wish;
        state.chatMsgs.push({ role: "sys", text: `② 許願組圖：${wish}` });
        renderChat();
        const r = await fetchJson("/api/ai/wish-graph", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wish }),
        });
        if (r.graphId && !inWorld) {
          await loadGraphList(r.graphId);
          await openGraph(r.graphId);
        } else {
          await loadGraphList(r.graphId || state.currentGraphId);
        }
        if ($("#ai-graph-log")) {
          $("#ai-graph-log").textContent = JSON.stringify(
            {
              ok: r.ok,
              composeOk: r.composeOk,
              graphId: r.graphId,
              missingParts: r.missingParts,
            },
            null,
            2
          );
        }
        if (r.composeOk === false) {
          step.status = "fail";
          step.detail = `缺件：${(r.missingParts || []).join(", ") || "未知"}`;
          state.chatMsgs.push({
            role: "sys",
            text: `⚠️ 組圖缺件：${(r.missingParts || []).join(", ") || "—"}`,
          });
        } else {
          step.status = "done";
          step.detail = r.graphId ? `graph=${r.graphId}` : "ok";
          state.chatMsgs.push({
            role: "sys",
            text: r.graphId ? `✅ 已組圖 ${r.graphId}` : `✅ 組圖完成`,
          });
        }
      } else {
        step.status = "done";
        step.detail = `未知 action=${action}（略過）`;
      }
    } catch (e) {
      step.status = "fail";
      step.detail = e.message || String(e);
      state.chatMsgs.push({
        role: "sys",
        text: `❌ 步驟失敗：${step.detail}`,
      });
    }
    renderChatPlan();
    renderChat();
  }

  state.chatMsgs.push({ role: "sys", text: "計劃執行結束。可到①檢視零件、②接線、④擺房間。" });
  renderChat();
  refreshEmbedStatus().catch(() => {});
  refreshAiStatus();
}

// ── Embedding ─────────────────────────────────────────
async function refreshEmbedStatus() {
  try {
    const s = await fetchJson("/api/embed/status");
    $("#embed-summary").textContent = JSON.stringify(s, null, 2);
    const root = $("#cluster-view");
    root.innerHTML = "";
    for (const c of s.clusters || []) {
      const card = document.createElement("div");
      card.className = "cluster-card";
      card.innerHTML = `<h4>#${c.id} ${c.label} (${c.size})</h4><ul>${(c.members || [])
        .map((m) => `<li>${m}</li>`)
        .join("")}</ul>`;
      root.appendChild(card);
    }
    if (!s.ready) {
      root.innerHTML = `<p class="hint">${s.message || "尚未建索引"}</p>`;
    }
  } catch (e) {
    $("#embed-summary").textContent = String(e.message);
  }
}

async function rebuildEmbed() {
  const btn = $("#btn-embed-rebuild");
  setBusy(btn, true);
  $("#embed-summary").textContent = "重建中（呼叫 Ollama embedding）…";
  try {
    const r = await fetchJson("/api/embed/rebuild", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    $("#embed-summary").textContent = JSON.stringify(r, null, 2);
    toast(`索引完成：${r.count} 件 · k=${r.k} · dim=${r.dim}`);
    await refreshEmbedStatus();
  } catch (e) {
    $("#embed-summary").textContent = String(e.message);
    toast(String(e.message));
  } finally {
    setBusy(btn, false, "重建索引（全 catalog → vector → k-means）");
  }
}

async function searchEmbed() {
  const query = $("#embed-query").value.trim();
  if (!query) return toast("請輸入查詢");
  try {
    const r = await fetchJson("/api/embed/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, topK: 8 }),
    });
    $("#embed-search-out").textContent = JSON.stringify(r, null, 2);
  } catch (e) {
    $("#embed-search-out").textContent = String(e.message);
  }
}

// ── Ollama 連線設定（base URL 可存 / 對話模型清單）─────
function syncPresetFromBase(base) {
  const b = String(base || "").replace(/\/$/, "");
  const presets = state.ollamaCfg?.presets || [];
  const hit = presets.find((p) => p.base.replace(/\/$/, "") === b);
  const sel = $("#ollama-preset");
  if (sel) sel.value = hit ? hit.id : "custom";
}

async function loadOllamaConfig() {
  try {
    const cfg = await fetchJson("/api/ollama/config");
    state.ollamaCfg = cfg;
    $("#ollama-base").value = cfg.base || "";
    // 預設下拉照後端提供的 presets 重建（保持與 server 同步）
    const psel = $("#ollama-preset");
    if (psel && Array.isArray(cfg.presets)) {
      psel.innerHTML =
        cfg.presets.map((p) => `<option value="${p.id}">${p.label}</option>`).join("") +
        `<option value="custom">自訂…</option>`;
    }
    syncPresetFromBase(cfg.base);
    if (cfg.embedInfo) {
      $("#embed-model-name").textContent = cfg.embedInfo.model || "";
      $("#embed-model-dim").textContent = cfg.embedInfo.dim || "";
      $("#embed-install-cmd").textContent = cfg.embedInfo.install || cfg.embedInfo.pull || "";
    }
    await refreshOllamaModels(cfg.chatModel);
  } catch (e) {
    const st = $("#ollama-conn-status");
    if (st) st.textContent = `設定讀取失敗：${e.message}`;
  }
}

async function refreshOllamaModels(selectChat) {
  const sel = $("#ollama-chat-model");
  const statusEl = $("#ollama-conn-status");
  const want = selectChat ?? sel?.value ?? "";
  try {
    const r = await fetchJson("/api/ollama/tags");
    const models = r.models || [];
    if (sel) {
      sel.innerHTML =
        `<option value="">—（未指定）</option>` +
        models.map((m) => `<option value="${m}">${m}</option>`).join("");
      if (want && models.includes(want)) sel.value = want;
    }
    const hasEmbed = models.some((m) => String(m).includes("nomic-embed"));
    if (statusEl) {
      statusEl.textContent =
        `已連線 ${r.base} · ${models.length} 個模型` +
        (hasEmbed ? " · 含 embedding 模型 ✓" : " · ⚠ 尚未安裝 embedding 模型（見下方安裝指令）");
      statusEl.classList.remove("bad");
      statusEl.classList.add("ok");
    }
  } catch (e) {
    if (sel) sel.innerHTML = `<option value="">—</option>`;
    if (statusEl) {
      statusEl.textContent = `連線失敗：${e.message}`;
      statusEl.classList.remove("ok");
      statusEl.classList.add("bad");
    }
  }
}

async function saveOllamaConfig() {
  const btn = $("#btn-ollama-save");
  const base = $("#ollama-base").value.trim();
  const chatModel = $("#ollama-chat-model").value;
  if (!base) return toast("請輸入 Base URL");
  setBusy(btn, true);
  try {
    const r = await fetchJson("/api/ollama/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ base, chatModel }),
    });
    state.ollamaCfg = { ...state.ollamaCfg, ...r };
    if (r.ollama?.ok) {
      toast(`已儲存 · 連線 OK · ${(r.ollama.models || []).length} 個模型`);
    } else {
      toast(`已儲存，但連線失敗：${r.ollama?.error || "無法連線"}`);
    }
    await refreshOllamaModels(chatModel);
    await refreshAiStatus();
  } catch (e) {
    toast(String(e.message || e));
  } finally {
    setBusy(btn, false, "測試並儲存");
  }
}

// ── Graphs compose（React Flow） ──────────────────────
async function ensureFlow() {
  if (state.flowReady && state.flow) return state.flow;
  const root = $("#flow-root");
  if (!root) throw new Error("flow-root missing");
  const mod = await import("./flow/compose-app.bundle.js");
  state.flow = mod.mountComposeFlow(root, {
    graph: state.graphObj,
    nodes: state.nodes,
    onToast: toast,
    onChange: () => {
      /* dirty flag optional */
    },
  });
  state.flowReady = true;
  return state.flow;
}

function syncFlowFromGraph(graph) {
  if (!state.flow) return;
  state.flow.update({ graph, nodes: state.nodes });
}

function graphFromEditors() {
  // prefer live canvas
  if (state.flow) {
    const g = state.flow.getGraph();
    if (g) {
      state.graphObj = g;
      $("#graph-source").value = JSON.stringify(g, null, 2);
      return g;
    }
  }
  const g = JSON.parse($("#graph-source").value || "{}");
  state.graphObj = g;
  return g;
}

function fillPalette() {
  const pal = $("#palette");
  if (!pal) return;
  pal.innerHTML = "";
  for (const n of state.nodes) {
    const el = document.createElement("div");
    el.className = "pal-item";
    el.draggable = true;
    const ports = n.meta?.ports;
    el.innerHTML = `<strong>${n.kind}</strong><span>${n.meta?.description || ""}</span><code>in:${Object.keys(ports?.in || {}).join(",") || "—"} · out:${Object.keys(ports?.out || {}).join(",") || "—"}</code>`;
    el.title = "拖到畫布加入節點";
    el.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("application/world-kind", n.kind);
      e.dataTransfer.setData("text/plain", n.kind);
      e.dataTransfer.effectAllowed = "copy";
    });
    pal.appendChild(el);
  }
  if (state.flow) state.flow.update({ nodes: state.nodes });
}

async function loadGraphList(selectId) {
  const data = await fetchJson("/api/graphs");
  state.graphs = data.graphs || [];
  const list = $("#graph-list");
  list.innerHTML = "";
  for (const g of state.graphs) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "file-item" + (g.id === state.currentGraphId ? " active" : "");
    btn.innerHTML = `<span>${g.id}</span><span class="tag">${g.nodeCount}n ${g.edgeCount}e</span>`;
    btn.addEventListener("click", () => openGraph(g.id));
    list.appendChild(btn);
  }
  if (selectId) await openGraph(selectId);
  else if (!state.currentGraphId && state.graphs[0]) await openGraph(state.graphs[0].id);
}

async function openGraph(id) {
  await ensureFlow();
  const g = await fetchJson(`/api/graphs/${id}`);
  state.currentGraphId = id;
  state.graphObj = g;
  $("#graph-title").textContent = `${g.name || id} (${id})`;
  $("#graph-source").value = JSON.stringify(g, null, 2);
  if (g.inputs) {
    try {
      $("#compose-inputs").value = JSON.stringify(g.inputs, null, 2);
    } catch {
      /* */
    }
  }
  syncFlowFromGraph(g);
  $$("#graph-list .file-item").forEach((el) => {
    el.classList.toggle("active", el.querySelector("span")?.textContent === id);
  });
}

async function saveGraph() {
  if (!state.currentGraphId) return toast("先選或建圖");
  try {
    const graph = graphFromEditors();
    graph.id = state.currentGraphId;
    const r = await fetchJson(`/api/graphs/${state.currentGraphId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ graph }),
    });
    state.graphObj = r.graph || graph;
    $("#graph-source").value = JSON.stringify(state.graphObj, null, 2);
    toast(`已儲存圖 ${r.id}`);
    await loadGraphList(state.currentGraphId);
  } catch (e) {
    toast(String(e.message));
    $("#compose-out").textContent = String(e.message);
  }
}

function blankGraphLocal(id, description = "") {
  return {
    id,
    name: id,
    layer: "L2",
    description,
    inputs: {},
    nodes: [],
    edges: [],
    outputs: [],
  };
}

async function newBlankGraph() {
  const id = $("#new-graph-id").value.trim();
  if (!id) return toast("空白圖需填 graph id");
  await ensureFlow();
  const g = blankGraphLocal(id, $("#wish-graph-text")?.value?.trim() || "");
  state.currentGraphId = id;
  state.graphObj = g;
  $("#graph-title").textContent = id;
  $("#graph-source").value = JSON.stringify(g, null, 2);
  syncFlowFromGraph(g);
  try {
    await fetchJson(`/api/graphs/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ graph: g }),
    });
    $("#new-graph-id").value = "";
    toast(`空白圖 ${id}`);
    await loadGraphList(id);
  } catch (e) {
    toast(String(e.message));
  }
}

async function previewWishGraphSimilar() {
  const wish = $("#wish-graph-text")?.value?.trim();
  if (!wish || wish.length < 2) {
    $("#wish-graph-similar").textContent = "相似：—";
    return;
  }
  try {
    const r = await fetchJson("/api/embed/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: wish, topK: 5 }),
    });
    const lines = (r.hits || []).map(
      (h) => `${(h.score ?? 0).toFixed(3)} ${h.id} ${h.meta?.label || ""}`
    );
    $("#wish-graph-similar").textContent = lines.length
      ? "相似:\n" + lines.join("\n")
      : "相似: （無索引或無命中）";
  } catch (e) {
    $("#wish-graph-similar").textContent = `相似預覽失敗: ${e.message}`;
  }
}

/** 組圖狀態橫幅：成功 / 組合不了（缺件 → 未來自動產零件） */
function showComposeStatus(r) {
  const el = $("#compose-status");
  if (!el) return;
  if (!r) {
    el.className = "compose-status hidden";
    el.innerHTML = "";
    return;
  }

  el.classList.remove("hidden");

  if (r.composeOk === true) {
    el.className = "compose-status ok";
    el.innerHTML = `<div class="cs-title">✓ 組合成功</div>
      <div>${escapeHtml(r.summary || r.graphId || "已寫入 graph")}</div>
      <div class="muted">可在畫布拖零件微調，或「儲存圖」。</div>`;
    return;
  }

  if (r.composeOk === false) {
    el.className = "compose-status fail";
    const parts = r.missingParts || [];
    const list =
      parts.length > 0
        ? `<ul>${parts
            .map(
              (m) =>
                `<li><strong>${escapeHtml(m.need || "?")}</strong>${
                  m.reason ? ` — ${escapeHtml(m.reason)}` : ""
                }</li>`
            )
            .join("")}</ul>`
        : "";
    const wishes = r.suggestedWishNodes || [];
    const wishBtns = wishes
      .map(
        (w, i) =>
          `<button type="button" class="ghost sm cs-wish" data-wish="${escapeAttr(
            w
          )}">許願零件 ${i + 1}</button>`
      )
      .join("");
    el.innerHTML = `<div class="cs-title">✗ 組合不了（既有零件不足）</div>
      <div>${escapeHtml(r.reason || "無法用目前 src/nodes 組出此物件")}</div>
      ${list}
      ${
        r.partialNote
          ? `<div class="muted">${escapeHtml(r.partialNote)}</div>`
          : ""
      }
      <div class="muted">可從左側拖現有零件自己組；缺的零件可先到「積木」分頁許願（未來可自動產）。</div>
      ${wishBtns ? `<div class="cs-actions">${wishBtns}</div>` : ""}`;
    el.querySelectorAll(".cs-wish").forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = btn.getAttribute("data-wish") || "";
        const ta = $("#wish-text");
        if (ta) ta.value = w;
        const tab = document.querySelector('.tab[data-tab="bricks"]');
        tab?.click();
        toast("已帶入零件許願，可按「許願製作」");
      });
    });
    return;
  }

  el.className = "compose-status";
  el.innerHTML = `<div class="cs-title">組圖結果</div><div class="muted">見下方 AI log</div>`;
}

function escapeAttr(s) {
  return escapeHtml(s).replace(/'/g, "&#39;");
}

async function wishComposeGraph() {
  const wish = $("#wish-graph-text")?.value?.trim();
  if (!wish) return toast("請寫許願內容（中文需求）");
  const btn = $("#btn-wish-graph");
  setBusy(btn, true);
  showComposeStatus(null);
  $("#ai-graph-log").textContent = "許願組圖：空白圖 → embedding 相似 → Claude 組合既有零件…";
  try {
    await ensureFlow();
    await previewWishGraphSimilar();
    const graphId = $("#new-graph-id").value.trim() || undefined;
    // 有指定 id 時先顯示空白畫布（許願後仍可自己拖零件組）
    if (graphId) {
      const blank = blankGraphLocal(graphId, wish);
      state.currentGraphId = graphId;
      state.graphObj = blank;
      $("#graph-title").textContent = graphId;
      $("#graph-source").value = JSON.stringify(blank, null, 2);
      syncFlowFromGraph(blank);
    }
    const r = await fetchJson("/api/ai/wish-graph", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wish, graphId }),
    });
    $("#ai-graph-log").textContent = JSON.stringify(
      {
        ok: r.ok,
        composeOk: r.composeOk,
        graphId: r.graphId,
        created: r.created,
        summary: r.summary,
        reason: r.reason,
        missingParts: r.missingParts,
        suggestedWishNodes: r.suggestedWishNodes,
        autoPartHints: r.autoPartHints,
        kindCheck: r.kindCheck,
        similar: r.similar,
        embed: r.embed,
        durationMs: r.ai?.durationMs,
        text: r.ai?.text,
        stderr: r.ai?.stderr,
      },
      null,
      2
    );
    showComposeStatus(r);

    // 有圖就上畫布（失敗時也可能是空白／半成品，方便手動組）
    if (r.graph && r.graphId) {
      state.currentGraphId = r.graphId;
      state.graphObj = r.graph;
      $("#graph-title").textContent = `${r.graph.name || r.graphId} (${r.graphId})`;
      $("#graph-source").value = JSON.stringify(r.graph, null, 2);
      if (r.graph.inputs) {
        $("#compose-inputs").value = JSON.stringify(r.graph.inputs, null, 2);
      }
      syncFlowFromGraph(r.graph);
      await loadGraphList(r.graphId);
    } else if (!graphId) {
      // 未指定 id 且組合失敗：開一張本機空白圖讓人自己組
      const fallbackId = `wish_${Date.now().toString(36)}`;
      const blank = blankGraphLocal(fallbackId, wish);
      state.currentGraphId = fallbackId;
      state.graphObj = blank;
      $("#graph-title").textContent = `${fallbackId}（手動組）`;
      $("#graph-source").value = JSON.stringify(blank, null, 2);
      syncFlowFromGraph(blank);
    }

    if (r.composeOk === true) {
      toast(`許願組圖完成：${r.graphId}`);
    } else if (r.composeOk === false) {
      toast("組合不了：缺零件（見上方紅框）");
    } else {
      toast(r.graph ? `已取得圖 ${r.graphId}` : "許願組圖結束，請看 log");
    }
  } catch (e) {
    $("#ai-graph-log").textContent = String(e.message);
    showComposeStatus({
      composeOk: false,
      reason: String(e.message),
      missingParts: [],
    });
    toast(String(e.message));
  } finally {
    setBusy(btn, false, "許願組圖");
    refreshAiStatus();
  }
}

function applyJsonToCanvas() {
  try {
    const g = JSON.parse($("#graph-source").value);
    state.graphObj = g;
    if (g.id) {
      state.currentGraphId = g.id;
      $("#graph-title").textContent = `${g.name || g.id} (${g.id})`;
    }
    syncFlowFromGraph(g);
    toast("JSON → 畫布");
  } catch (e) {
    toast(String(e.message));
  }
}

async function runComposeGraph() {
  try {
    const graph = graphFromEditors();
    let inputs = {};
    try {
      inputs = JSON.parse($("#compose-inputs").value || "{}");
    } catch {
      return toast("inputs JSON 無效");
    }
    const intentText = $("#compose-intent").value.trim() || undefined;
    const r = await fetchJson("/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ graph, inputs, intentText, reload: true }),
    });
    $("#compose-out").textContent = JSON.stringify(r.result, null, 2);
    toast(r.result?.ok === false ? "執行有誤" : "試跑完成");
  } catch (e) {
    $("#compose-out").textContent = String(e.message);
    toast(String(e.message));
  }
}

async function aiCompose() {
  if (!state.currentGraphId) return toast("先選或建圖");
  const instruction = $("#ai-graph-instruction").value.trim();
  if (!instruction) return toast("請填指示");
  const btn = $("#btn-ai-compose");
  setBusy(btn, true);
  showComposeStatus(null);
  $("#ai-graph-log").textContent = "Claude 改圖中…";
  try {
    await saveGraph().catch(() => {});
    const r = await fetchJson("/api/ai/compose-graph", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ graphId: state.currentGraphId, instruction }),
    });
    $("#ai-graph-log").textContent = JSON.stringify(
      {
        ok: r.ok,
        composeOk: r.composeOk,
        reason: r.reason,
        missingParts: r.missingParts,
        suggestedWishNodes: r.suggestedWishNodes,
        autoPartHints: r.autoPartHints,
        kindCheck: r.kindCheck,
        durationMs: r.ai?.durationMs,
        text: r.ai?.text,
        stderr: r.ai?.stderr,
      },
      null,
      2
    );
    showComposeStatus({
      ...r,
      summary: r.composeOk ? `已改圖 ${r.graphId}` : r.summary,
    });
    if (r.graph) {
      state.graphObj = r.graph;
      $("#graph-source").value = JSON.stringify(r.graph, null, 2);
      syncFlowFromGraph(r.graph);
      await loadGraphList(state.currentGraphId);
    }
    if (r.composeOk === false) toast("改圖組合不了：缺零件");
    else toast(r.ok ? "AI 改圖完成" : "AI 失敗");
  } catch (e) {
    $("#ai-graph-log").textContent = String(e.message);
    showComposeStatus({ composeOk: false, reason: String(e.message), missingParts: [] });
    toast(String(e.message));
  } finally {
    setBusy(btn, false, "AI 改目前圖");
    refreshAiStatus();
  }
}

// ── Play / room ───────────────────────────────────────
/** 3D 端吃展開後 tree */
function room3dPlan() {
  return { ...(state.roomPlan || {}), objects: state.roomTree || [] };
}

function renderRoomList() {
  const plan = state.roomPlan;
  if (!plan) return;
  const refCount = (plan.objects || []).filter((o) => o.ref).length;
  $("#room-meta").textContent =
    `${plan.name} · ${plan.id} · ${state.roomFlat.length} 物件` +
    (refCount ? ` · ${refCount} 房間實例` : "") +
    (state.roomDirty ? " · 未儲存*" : "");
  const list = $("#room-list");
  list.innerHTML = "";
  for (const o of state.roomFlat) {
    const depth = (o.path.match(/\./g) || []).length;
    const row = document.createElement("div");
    row.className = "obj-row" + (state.roomSelectedId === o.path ? " selected" : "");
    row.dataset.id = o.path;
    row.style.paddingLeft = `${8 + depth * 14}px`;
    const pose = o.pose
      ? `(${fmtN(o.pose.x)}, ${fmtN(o.pose.y)}, ${fmtN(o.pose.z)}) ${o.pose.note ?? ""}`
      : "—";
    const tag = o.ref
      ? `ref:${o.ref}`
      : o.graph
        ? `graph:${o.graph}`
        : "static";
    row.innerHTML = `
      <span class="kind">${o.kind || "place.room"}${o.fromRef ? " 🔒" : ""}</span>
      <div><div>${o.label || o.id}</div><div class="pose">${pose}</div></div>
      <span class="tag ${o.graph ? "has-graph" : ""}">${tag}</span>`;
    row.addEventListener("click", () => {
      state.roomSelectedId = o.path;
      state.room3d?.setSelected(o.path);
      renderRoomList();
      // 有 graph 的物件 → 自動切試跑案例
      if (o.graph && PLAY_CASES[o.graph] && $("#play-case")) {
        if ($("#play-case").value !== o.graph) {
          $("#play-case").value = o.graph;
          applyPlayCaseUI();
          runPlayGraph().catch((e) => toast(e.message));
        }
      }
    });
    list.appendChild(row);
  }
}

function fmtN(v) {
  if (v == null || Number.isNaN(Number(v))) return "?";
  return Number(v).toFixed(1);
}

async function ensureRoom3D() {
  if (state.room3dReady && state.room3d) return state.room3d;
  const root = $("#room-3d");
  if (!root) throw new Error("room-3d missing");
  const mod = await import("./room/room-app.bundle.js");
  state.room3d = mod.mountRoom3D(root, {
    plan: room3dPlan(),
    litMap: state.roomLitMap,
    selectedId: state.roomSelectedId,
    onSelect(path) {
      state.roomSelectedId = path;
      renderRoomList();
    },
    onPoseChange(path, pose) {
      applyPoseToSource(path, pose);
    },
    onGesture() {
      pushRoomHistory();
    },
    onDelete(path) {
      deleteRoomObject(path);
    },
    onDuplicate(path) {
      duplicateRoomObject(path);
    },
    onUndo() {
      undoRoom();
    },
    onRedo() {
      redoRoom();
    },
  });
  state.room3dReady = true;
  syncRoomHistoryUI();
  return state.room3d;
}

/** 3D 拖曳（path 為展開 tree 路徑）→ 回寫來源 plan（ref 內物件不落地，改原房間檔） */
function applyPoseToSource(path, pose) {
  const segs = path.split(".");
  const walk = (objects, i) => {
    const o = (objects || []).find((x) => x.id === segs[i]);
    if (!o) return false; // ref 展開出來的物件：來源 plan 沒有，略過
    if (i === segs.length - 1) {
      o.pose = { ...o.pose, ...pose };
      return true;
    }
    return walk(o.children, i + 1);
  };
  if (state.roomPlan && walk(state.roomPlan.objects, 0)) {
    state.roomDirty = true;
  }
  // tree 是 3D 端自己維護的 state，同步一份到列表
  const t = (objects, i) => {
    const o = (objects || []).find((x) => x.id === segs[i]);
    if (!o) return;
    if (i === segs.length - 1) o.pose = { ...o.pose, ...pose };
    else t(o.children, i + 1);
  };
  t(state.roomTree, 0);
  refreshRoomFlat();
  renderRoomList();
}

// ── room undo / redo（Ctrl+Z 退一步：新增、拖曳、刪除都可復原）──
const ROOM_HISTORY_MAX = 50;

function snapshotRoom() {
  return {
    plan: structuredClone(state.roomPlan),
    tree: structuredClone(state.roomTree),
    selectedId: state.roomSelectedId,
  };
}

function syncRoomHistoryUI() {
  state.room3d?.setHistory?.({
    canUndo: state.roomHistory.length > 0,
    canRedo: state.roomFuture.length > 0,
  });
}

/** 在「一次可復原操作」開始前呼叫：記下當前快照 */
function pushRoomHistory() {
  if (!state.roomPlan) return;
  state.roomHistory.push(snapshotRoom());
  if (state.roomHistory.length > ROOM_HISTORY_MAX) state.roomHistory.shift();
  state.roomFuture.length = 0;
  syncRoomHistoryUI();
}

function resetRoomHistory() {
  state.roomHistory.length = 0;
  state.roomFuture.length = 0;
  syncRoomHistoryUI();
}

/** 展開 tree → 平面清單（結構變更後本地重算，不打 server） */
function flattenRoomTree(objects, parentPath = "", out = []) {
  for (const o of objects || []) {
    const path = parentPath ? `${parentPath}.${o.id}` : o.id;
    out.push({ ...o, children: undefined, path });
    flattenRoomTree(o.children, path, out);
  }
  return out;
}

function refreshRoomFlat() {
  state.roomFlat = flattenRoomTree(state.roomTree);
}

function applyRoomSnapshot(snap) {
  state.roomPlan = snap.plan;
  state.roomTree = snap.tree;
  refreshRoomFlat();
  state.roomDirty = true;
  const sel =
    snap.selectedId && state.roomFlat.some((o) => o.path === snap.selectedId)
      ? snap.selectedId
      : null;
  state.roomSelectedId = sel;
  renderRoomList();
  state.room3d?.setPlan(room3dPlan());
  state.room3d?.setSelected(sel);
}

function undoRoom() {
  if (!state.roomHistory.length) return toast("沒有可復原的步驟");
  state.roomFuture.push(snapshotRoom());
  applyRoomSnapshot(state.roomHistory.pop());
  syncRoomHistoryUI();
  toast(`已復原（還可退 ${state.roomHistory.length} 步）`, 1600);
}

function redoRoom() {
  if (!state.roomFuture.length) return toast("沒有可重做的步驟");
  state.roomHistory.push(snapshotRoom());
  applyRoomSnapshot(state.roomFuture.pop());
  syncRoomHistoryUI();
  toast("已重做", 1200);
}

// ── room 物件刪除／複製（來源 plan 為準；ref 展開物唯讀）──────
/** 取得 path 所在的同層清單與索引；找不到（ref 展開物）回 null */
function locateRoomNode(objects, segs) {
  const [head, ...rest] = segs;
  const list = objects || [];
  const i = list.findIndex((x) => x.id === head);
  if (i < 0) return null;
  if (!rest.length) return { list, index: i, node: list[i] };
  return locateRoomNode(list[i].children, rest);
}

function deleteRoomObject(path) {
  if (!path || !state.roomPlan) return;
  const segs = path.split(".");
  const src = locateRoomNode(state.roomPlan.objects, segs);
  if (!src) return toast("🔒 實例內物件唯讀：請到原房間檔刪除");
  pushRoomHistory();
  src.list.splice(src.index, 1);
  const inTree = locateRoomNode(state.roomTree, segs);
  if (inTree) inTree.list.splice(inTree.index, 1);
  state.roomDirty = true;
  if (
    state.roomSelectedId === path ||
    state.roomSelectedId?.startsWith(`${path}.`)
  ) {
    state.roomSelectedId = null;
    state.room3d?.setSelected(null);
  }
  refreshRoomFlat();
  renderRoomList();
  state.room3d?.setPlan(room3dPlan());
  toast(`已刪除 ${path}（Ctrl+Z 可復原）`);
}

function uniqueSiblingId(base, siblings) {
  const ids = new Set((siblings || []).map((o) => o.id));
  let id = `${base}-copy`;
  for (let n = 2; ids.has(id); n++) id = `${base}-copy${n}`;
  return id;
}

function duplicateRoomObject(path) {
  if (!path || !state.roomPlan) return;
  const segs = path.split(".");
  const src = locateRoomNode(state.roomPlan.objects, segs);
  if (!src) return toast("🔒 實例內物件唯讀：請到原房間檔複製");
  const inTree = locateRoomNode(state.roomTree, segs);
  if (!inTree) return;
  pushRoomHistory();
  const newId = uniqueSiblingId(src.node.id, [...src.list, ...inTree.list]);
  const cloneWithOffset = (node) => {
    const c = structuredClone(node);
    c.id = newId;
    c.pose = {
      ...(c.pose || {}),
      x: (Number(c.pose?.x) || 0) + 0.3,
      z: (Number(c.pose?.z) || 0) + 0.3,
    };
    return c;
  };
  src.list.splice(src.index + 1, 0, cloneWithOffset(src.node));
  inTree.list.splice(inTree.index + 1, 0, cloneWithOffset(inTree.node));
  state.roomDirty = true;
  const newPath = [...segs.slice(0, -1), newId].join(".");
  state.roomSelectedId = newPath;
  refreshRoomFlat();
  renderRoomList();
  state.room3d?.setPlan(room3dPlan());
  state.room3d?.setSelected(newPath);
  toast(`已複製為 ${newId}（Ctrl+Z 可復原）`);
}

function setRoomLitMap(litMap) {
  state.roomLitMap = litMap || {};
  state.room3d?.setLitMap(state.roomLitMap);
}

function renderRoom(plan, expanded) {
  state.roomPlan = plan;
  state.roomTree = expanded?.tree || plan.objects || [];
  state.roomFlat = expanded?.flat || [];
  state.roomDirty = false;
  if (expanded?.errors?.length) toast(`房間展開警告：${expanded.errors.join("；")}`);
  renderRoomList();
  // 3D 延遲到分頁開啟再 mount（避免 display:none 下 canvas 寬高為 0）
  if (state.room3dReady && state.room3d) {
    state.room3d.setPlan(room3dPlan());
    state.room3d.setLitMap(state.roomLitMap || {});
  }
}

// ── rooms（多房間：地＝物之組合）──────────────────────
async function loadRoomList(selectId) {
  const { rooms } = await fetchJson("/api/rooms");
  state.roomList = rooms;
  const sel = $("#room-select");
  if (sel) {
    sel.innerHTML = "";
    for (const r of rooms) {
      const opt = document.createElement("option");
      opt.value = r.id;
      opt.textContent = `${r.name}（${r.id}${r.refCount ? ` · ${r.refCount} ref` : ""}）`;
      sel.appendChild(opt);
    }
    if (selectId) sel.value = selectId;
  }
  return rooms;
}

async function loadRoom(id) {
  const { plan, expanded, validation } = await fetchJson(`/api/rooms/${id}`);
  if (!validation.ok) toast(`plan 驗證失敗：${validation.errors.join("；")}`);
  state.roomId = id;
  state.roomSelectedId = null;
  resetRoomHistory();
  renderRoom(plan, expanded);
}

async function saveRoom() {
  if (!state.roomId || !state.roomPlan) return;
  const btn = $("#btn-save-room");
  setBusy(btn, true);
  try {
    const r = await fetchJson(`/api/rooms/${state.roomId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: state.roomPlan }),
    });
    renderRoom(r.plan, r.expanded);
    toast(`已儲存 src/rooms/${state.roomId}.json`);
  } finally {
    setBusy(btn, false, "儲存房間");
  }
}

function renderCatalog(objects) {
  const root = $("#catalog");
  root.innerHTML = "";
  for (const o of objects) {
    const card = document.createElement("div");
    card.className = "cat-card";
    card.innerHTML = `
      <span class="layer">${o.layer} · ${o.kind}</span>
      <strong>${o.label || o.id}</strong>
      <p>${o.summary}</p>`;
    root.appendChild(card);
  }
}

/** 試跑案例定義（組裝階段示範） */
const PLAY_CASES = {
  "desk-lamp": {
    id: "desk-lamp",
    title: "桌燈",
    hint: "單鏈：intent → switch → socket → bulb · 意圖 {{開燈:true}}",
    intentSample: "{{開燈:true}}",
    chainHtml: `
      <div class="node-chip" data-id="intent">intent</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="sw">switch</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="sock">socket</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="bulb">bulb</div>`,
    bulbIcon: "💡",
    collectInputs() {
      return {
        enabled: $("#inp-enabled").checked,
        power: $("#inp-power").checked,
        bulb_ok: $("#inp-bulb").checked,
      };
    },
    applyEnv(env) {
      if (typeof env.enabled === "boolean") $("#inp-enabled").checked = env.enabled;
      if (typeof env.power === "boolean") $("#inp-power").checked = env.power;
      if (typeof env.bulb_ok === "boolean") $("#inp-bulb").checked = env.bulb_ok;
    },
    renderResult(r) {
      const lit = Boolean(r.outputs?.light);
      const viz = $("#lamp-viz");
      viz.dataset.lit = lit ? "true" : "false";
      $("#light-label").textContent = `light: ${lit}`;
      highlightChain(r.nodes, {
        litIds: lit ? ["bulb"] : [],
      });
      setRoomLitMap({ ...state.roomLitMap, "lamp-1": lit });
    },
  },
  "twin-lamp": {
    id: "twin-lamp",
    title: "雙頭燈",
    hint: "共用 power 幹線 + const(bulb_ok)；左右各 switch→socket→bulb · {{左燈:true}} {{右燈:true}}",
    intentSample: "{{左燈:true}} {{右燈:false}}",
    chainHtml: `
      <span class="branch-label">共用 power · const(ok)</span>
      <div class="node-chip" data-id="sw_l">sw_l</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="sock_l">sock_l</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="bulb_l">bulb_l</div>
      <span class="branch-label">｜</span>
      <div class="node-chip" data-id="sw_r">sw_r</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="sock_r">sock_r</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="bulb_r">bulb_r</div>
      <span class="arrow">·</span>
      <div class="node-chip" data-id="ok">const</div>`,
    bulbIcon: "💡💡",
    collectInputs() {
      return {
        left_on: $("#inp-left").checked,
        right_on: $("#inp-right").checked,
        power: $("#inp-power").checked,
      };
    },
    applyEnv(env) {
      if (typeof env.left_on === "boolean") $("#inp-left").checked = env.left_on;
      if (typeof env.right_on === "boolean") $("#inp-right").checked = env.right_on;
      if (typeof env.power === "boolean") $("#inp-power").checked = env.power;
    },
    renderResult(r) {
      const left = Boolean(r.outputs?.light_left);
      const right = Boolean(r.outputs?.light_right);
      const viz = $("#lamp-viz");
      viz.dataset.lit = left || right ? "true" : "false";
      $("#light-label").textContent = `left: ${left} · right: ${right}`;
      const litIds = [];
      if (left) litIds.push("bulb_l");
      if (right) litIds.push("bulb_r");
      highlightChain(r.nodes, { litIds });
      setRoomLitMap({
        ...state.roomLitMap,
        "lamp-twin-1": { left, right },
      });
    },
  },
  "game-console-set": {
    id: "game-console-set",
    title: "遊戲主機組",
    hint: "幹線 power → switch → socket → 分叉餵 PS5＋手把 → AND(switch) → tv 畫面 · 意圖 {{開機:true}} {{手把:true}}",
    intentSample: "{{開機:true}} {{手把:true}}",
    chainHtml: `
      <span class="branch-label">幹線 power</span>
      <div class="node-chip" data-id="sw_main">switch</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="sock_main">socket</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="ps5">ps5</div>
      <div class="node-chip" data-id="pad">gamepad</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="sw_and">AND</div>
      <span class="arrow">→</span>
      <div class="node-chip" data-id="tv">tv</div>`,
    bulbIcon: "📺",
    collectInputs() {
      return {
        power: $("#inp-power").checked,
        mains_on: $("#inp-mains").checked,
        console_on: $("#inp-console-on").checked,
        pressed: $("#inp-pressed").checked,
        device_ok: $("#inp-device-ok").checked,
      };
    },
    applyEnv(env) {
      if (typeof env.power === "boolean") $("#inp-power").checked = env.power;
      if (typeof env.mains_on === "boolean") $("#inp-mains").checked = env.mains_on;
      if (typeof env.console_on === "boolean") $("#inp-console-on").checked = env.console_on;
      if (typeof env.pressed === "boolean") $("#inp-pressed").checked = env.pressed;
      if (typeof env.device_ok === "boolean") $("#inp-device-ok").checked = env.device_ok;
    },
    renderResult(r) {
      const lit = Boolean(r.outputs?.display);
      const consoleSig = Boolean(r.outputs?.console_signal);
      const padSig = Boolean(r.outputs?.pad_signal);
      const viz = $("#lamp-viz");
      viz.dataset.lit = lit ? "true" : "false";
      $("#light-label").textContent = `畫面: ${lit}（主機 ${consoleSig} · 手把 ${padSig}）`;
      highlightChain(r.nodes, { litIds: lit ? ["tv"] : [] });
      setRoomLitMap({
        ...state.roomLitMap,
        "tv-1": lit,
        "game-1.tv-1": lit,
      });
    },
  },
};

function currentPlayCase() {
  const id = $("#play-case")?.value || "desk-lamp";
  return PLAY_CASES[id] || PLAY_CASES["desk-lamp"];
}

function applyPlayCaseUI() {
  const c = currentPlayCase();
  const root = document.body;
  root.dataset.playCase = c.id;
  $("#play-case-hint").textContent = c.hint;
  $("#inp-intent").placeholder = c.intentSample;
  $("#btn-run").textContent = `執行 ${c.id}`;
  const chain = $("#play-chain");
  if (chain) {
    chain.innerHTML = c.chainHtml;
    chain.classList.toggle("dual", c.id === "twin-lamp");
  }
  const icon = $("#bulb-icon");
  if (icon) icon.textContent = c.bulbIcon;
  $("#lamp-viz").dataset.case = c.id;
  $("#lamp-viz").dataset.lit = "false";
  $("#light-label").textContent = "light: —";

  // 依案例顯示控制項
  $$(".case-desk").forEach((el) => {
    el.style.display = c.id === "desk-lamp" ? "" : "none";
  });
  $$(".case-twin").forEach((el) => {
    el.style.display = c.id === "twin-lamp" ? "" : "none";
  });
  $$(".case-console").forEach((el) => {
    el.style.display = c.id === "game-console-set" ? "" : "none";
  });
}

function highlightChain(nodes, { litIds = [] } = {}) {
  const litSet = new Set(litIds);
  document.querySelectorAll("#lamp-viz .node-chip").forEach((chip) => {
    chip.classList.remove("hot", "lit");
    const snap = nodes?.[chip.dataset.id];
    if (!snap) return;
    const outs = snap.outputs || {};
    if (litSet.has(chip.dataset.id) || outs.light === true) chip.classList.add("lit");
    else if (outs.light || outs.power_out || outs.enabled || outs.power || outs.value)
      chip.classList.add("hot");
  });
}

async function runPlayGraph() {
  const c = currentPlayCase();
  const inputs = c.collectInputs();
  const intentText = $("#inp-intent").value.trim() || undefined;
  const data = await fetchJson("/api/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ graphId: c.id, inputs, intentText }),
  });
  const r = data.result;
  c.renderResult(r);
  c.applyEnv(r.env || {});
  $("#out-json").textContent = JSON.stringify(
    { ok: r.ok, graphId: c.id, steps: r.steps, env: r.env, outputs: r.outputs, events: r.events },
    null,
    2
  );
}

async function openPlayCaseInCompose() {
  const c = currentPlayCase();
  const tab = document.querySelector('.tab[data-tab="compose"]');
  tab?.click();
  try {
    await loadGraphList(c.id);
    toast(`已開啟圖 ${c.id}`);
  } catch (e) {
    toast(String(e.message || e));
  }
}

// ── bind ──────────────────────────────────────────────
function bind() {
  $("#btn-refresh-nodes").addEventListener("click", () => loadNodeList(state.currentKind));
  $("#btn-save-node").addEventListener("click", saveNode);
  $("#btn-wish").addEventListener("click", wishCreateNode);
  $("#wish-text")?.addEventListener("blur", () => previewWishSimilar().catch(() => {}));
  $("#btn-tick").addEventListener("click", tickNode);
  $("#btn-reload").addEventListener("click", async () => {
    await fetchJson("/api/reload", { method: "POST" });
    toast("已熱重載");
    await loadNodeList(state.currentKind);
  });
  $("#btn-fab-ai")?.addEventListener("click", () => {
    setFloatOpen(!state.floatOpen);
  });
  $("#btn-float-close")?.addEventListener("click", () => setFloatOpen(false));
  $("#btn-float-new")?.addEventListener("click", chatNew);
  $("#btn-float-send")?.addEventListener("click", () => chatSend());
  $("#ai-float-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      chatSend();
    }
  });
  $("#btn-open-ai-node")?.addEventListener("click", () => {
    const k = state.currentKind;
    openAiFloat(k ? `請檢視並依我的後續指示處理積木 ${k}。` : "");
  });
  $("#btn-open-ai-compose")?.addEventListener("click", () => {
    const g = state.currentGraphId;
    openAiFloat(g ? `目前圖是 ${g}，請依我後續指示調整（只用既有零件）。` : "");
  });

  $("#btn-embed-rebuild").addEventListener("click", rebuildEmbed);
  $("#btn-embed-refresh").addEventListener("click", refreshEmbedStatus);
  $("#btn-embed-search").addEventListener("click", searchEmbed);

  $("#ollama-preset")?.addEventListener("change", (e) => {
    const p = (state.ollamaCfg?.presets || []).find((x) => x.id === e.target.value);
    if (p) $("#ollama-base").value = p.base;
  });
  $("#ollama-base")?.addEventListener("input", (e) => syncPresetFromBase(e.target.value));
  $("#btn-ollama-save")?.addEventListener("click", saveOllamaConfig);
  $("#btn-copy-install")?.addEventListener("click", async () => {
    const cmd = $("#embed-install-cmd").textContent;
    try {
      await navigator.clipboard.writeText(cmd);
      toast("已複製安裝指令");
    } catch {
      toast("複製失敗，請手動選取");
    }
  });

  $("#btn-refresh-graphs").addEventListener("click", () => loadGraphList(state.currentGraphId));
  $("#btn-save-graph").addEventListener("click", saveGraph);
  $("#btn-new-graph").addEventListener("click", () => newBlankGraph().catch((e) => toast(e.message)));
  $("#btn-wish-graph")?.addEventListener("click", () =>
    wishComposeGraph().catch((e) => toast(e.message))
  );
  $("#wish-graph-text")?.addEventListener("blur", () => previewWishGraphSimilar().catch(() => {}));
  $("#btn-apply-json")?.addEventListener("click", applyJsonToCanvas);
  $("#btn-toggle-json")?.addEventListener("click", () => {
    const panel = $("#graph-json-panel");
    if (!panel) return;
    panel.open = !panel.open;
    if (panel.open) {
      try {
        const g = graphFromEditors();
        $("#graph-source").value = JSON.stringify(g, null, 2);
      } catch {
        /* */
      }
    }
  });
  $("#btn-run-compose").addEventListener("click", runComposeGraph);
  $("#btn-ai-compose").addEventListener("click", aiCompose);

  $("#play-case")?.addEventListener("change", () => {
    $("#inp-intent").value = "";
    applyPlayCaseUI();
    runPlayGraph().catch((e) => toast(e.message));
  });
  $("#btn-run").addEventListener("click", () => runPlayGraph().catch((e) => toast(e.message)));
  $("#btn-intent").addEventListener("click", () => {
    const c = currentPlayCase();
    $("#inp-intent").value = c.intentSample;
    if (c.id === "desk-lamp") $("#inp-enabled").checked = false;
    if (c.id === "twin-lamp") {
      $("#inp-left").checked = false;
      $("#inp-right").checked = false;
    }
    if (c.id === "game-console-set") {
      $("#inp-console-on").checked = false;
      $("#inp-pressed").checked = false;
    }
    runPlayGraph().catch((e) => toast(e.message));
  });
  $("#btn-open-case-graph")?.addEventListener("click", () =>
    openPlayCaseInCompose().catch((e) => toast(e.message))
  );
  $("#room-select")?.addEventListener("change", (e) =>
    loadRoom(e.target.value).catch((err) => toast(err.message))
  );
  $("#btn-save-room")?.addEventListener("click", () =>
    saveRoom().catch((e) => toast(e.message))
  );
  [
    "inp-enabled",
    "inp-power",
    "inp-bulb",
    "inp-left",
    "inp-right",
    "inp-mains",
    "inp-console-on",
    "inp-pressed",
    "inp-device-ok",
  ].forEach((id) => {
    $(`#${id}`)?.addEventListener("change", () => {
      $("#inp-intent").value = "";
      runPlayGraph().catch((e) => toast(e.message));
    });
  });

  // 3D 房間快捷鍵（只在試跑分頁、且不是在打字時生效）
  window.addEventListener("keydown", (e) => {
    const t = e.target;
    if (
      t &&
      (t.tagName === "INPUT" ||
        t.tagName === "TEXTAREA" ||
        t.tagName === "SELECT" ||
        t.isContentEditable)
    ) {
      return;
    }
    if (!$("#tab-play")?.classList.contains("active")) return;
    if (!state.roomPlan) return;
    const key = e.key.toLowerCase();
    const mod = e.ctrlKey || e.metaKey;
    if (mod && key === "z" && !e.shiftKey) {
      e.preventDefault();
      undoRoom();
    } else if ((mod && key === "y") || (mod && key === "z" && e.shiftKey)) {
      e.preventDefault();
      redoRoom();
    } else if (mod && key === "d") {
      e.preventDefault();
      if (state.roomSelectedId) duplicateRoomObject(state.roomSelectedId);
    } else if (key === "delete" || key === "backspace") {
      if (state.roomSelectedId) {
        e.preventDefault();
        deleteRoomObject(state.roomSelectedId);
      }
    }
  });
}

async function main() {
  worldView = createWorldController({
    isWorldView,
    isAiAvailable: () => state.aiAvailable,
    sendChat: (msg, inputEl) => chatSend(msg, inputEl),
    async openAdvancedGraph(graphId) {
      applyView("advanced", { updateHash: true });
      switchTab("compose");
      if (graphId) await loadGraphList(graphId);
    },
    async openAdvancedNode(kind) {
      applyView("advanced", { updateHash: true });
      switchTab("bricks");
      if (kind) await loadNodeList(kind);
    },
  });

  $("#btn-toggle-view")?.addEventListener("click", () => {
    applyView(state.view === "world" ? "advanced" : "world", { updateHash: true });
  });
  window.addEventListener("hashchange", () => {
    applyView(viewFromHash());
  });

  initTabs();
  bind();
  applyPlayCaseUI();
  await refreshAiStatus();
  applyView(viewFromHash());
  const [catalog] = await Promise.all([
    fetchJson("/api/catalog"),
    loadNodeList(),
    loadGraphList(),
    refreshEmbedStatus().catch(() => {}),
    loadOllamaConfig().catch(() => {}),
  ]);
  renderCatalog(catalog.objects || []);
  try {
    const rooms = await loadRoomList();
    const def = rooms.find((r) => r.id === "home") || rooms[0];
    if (def) {
      const sel = $("#room-select");
      if (sel) sel.value = def.id;
      await loadRoom(def.id);
    }
  } catch (e) {
    toast(`房間載入失敗：${e.message}`);
  }
  await runPlayGraph().catch(() => {});
}

main().catch((e) => {
  console.error(e);
  toast(String(e.message || e));
});
