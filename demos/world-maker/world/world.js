/**
 * World Maker 簡易畫面（世界）：「對話 ＋ 物件」
 * 掛在 #world，透過 bridge 與 app.js 協作。
 */

const WORLD_LABELS = {
  // 輸入／輸出埠
  enabled: "開關",
  left_on: "左燈",
  right_on: "右燈",
  console_on: "主機",
  pressed: "手把按鍵",
  power: "有電",
  bulb_ok: "燈泡正常",
  mains_on: "總開關",
  device_ok: "插座正常",
  power_in: "有電",
  signal_in: "訊號",
  blinking: "閃爍中",
  light: "亮",
  display: "畫面",
  signal_out: "輸出訊號",
  // 零件
  bulb: "燈泡",
  switch: "開關",
  socket: "燈座",
  const: "固定值",
  intent: "指令",
  console_ps5: "遊戲主機",
  gamepad: "手把",
  tv: "電視",
  retrig_blink_bulb: "閃爍燈泡",
  cycle_switch: "循環開關",
};

const CYCLE_MODE_LABELS = ["全關", "左", "右", "兩個"];

const STATIC_PART_ORDER = ["retrig_blink_bulb", "cycle_switch", "console_ps5", "gamepad", "tv"];

const PAGE_START_MS = performance.now();

function $(sel) {
  return document.querySelector(sel);
}

function isStaticMode() {
  return Boolean(window.WORLD_MAKER_STATIC);
}

function isStructureKind(kind = "") {
  return String(kind).startsWith("structure.");
}

function cleanObjectLabel(obj) {
  const raw = obj?.label || obj?.id || "";
  if (raw === "PS5 主機" || obj?.kind === "device.console_ps5") return "遊戲主機";
  return raw;
}

function objectIcon(obj) {
  const kind = String(obj?.kind || "");
  const g = String(obj?.graph || "");
  if (kind.includes("lamp") || kind.includes("bulb") || g.includes("lamp")) return "💡";
  if (kind.includes("tv") || kind.includes("console") || g.includes("console")) return "📺";
  return "◆";
}

function litIsOn(val) {
  if (typeof val === "boolean") return val;
  if (val && typeof val === "object") return Boolean(val.left || val.right);
  return false;
}

export function createWorldController(bridge) {
  const startedInAdvanced = window.location.hash === "#advanced";

  const state = {
    mounted: false,
    loading: false,
    subtab: "world", // "world" | "parts"
    homePlan: null,
    homeTree: [],
    nodes: [],
    graphsById: new Map(),
    catalogByKind: new Map(),
    roomPills: [],
    activeRoomPath: null,
    groups: [], // [{ roomPath, label, moving: [], statics: [] }]
    movingByPath: new Map(),
    staticControlsByPath: new Map(), // staticPath -> { item, key }
    litMap: {},
    selectedPath: null,
    expandedObjectPath: null,
    expandedPartKind: null,
    partRows: new Map(), // kind -> { node, inputs, tickState, outputs, timer, busy, source, seq }
    room3d: null,
    aiAvailable: false,
  };

  const tour = {
    status: "idle", // "idle" | "waiting" | "playing" | "stopped" | "finished"
    ac: null,
    runId: 0,
    autoStarted: false,
    btnEl: null,
  };

  /**
   * 把清單裡的元素捲到看得見。只在清單自己是捲動區時（桌機雙欄）才捲；
   * 手機是整頁往下排，捲動會把上面的 3D 捲出畫面，所以不動。
   */
  function scrollListItem(el) {
    if (!el) return;
    const list = document.getElementById("world-list");
    if (!list || list.scrollHeight <= list.clientHeight || getComputedStyle(list).overflowY === "visible") return;
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function labelForKey(key, graph) {
    return graph?.labels?.[key] || WORLD_LABELS[key] || key;
  }

  /**
   * 零件分頁的輸入提示：從用到這個零件的組圖推出來。組圖裡 `$in.<key>` 接到這個零件的 `<port>`，
   * 而組圖把 `<key>` 標成 momentary（按一下）或給了標籤，零件單獨試的時候就照用。
   * 例：twin-lamp-cycle 的 `$in.pressed → cyc.pressed`、`controls.pressed = "momentary"`、`labels.pressed = "開關"`。
   */
  function partPortHint(kind, port) {
    for (const g of state.graphsById.values()) {
      for (const n of g?.nodes || []) {
        if (n.kind !== kind) continue;
        const e = (g.edges || []).find((x) => x.from?.[0] === "$in" && x.to?.[0] === n.id && x.to?.[1] === port);
        if (!e) continue;
        const key = e.from[1];
        const momentary = g.controls?.[key] === "momentary";
        const label = g.labels?.[key];
        if (momentary || label) return { momentary, label };
      }
    }
    return null;
  }

  function labelForPart(kind) {
    if (WORLD_LABELS[kind]) return WORLD_LABELS[kind];
    const cat = state.catalogByKind.get(kind);
    const summary = cat?.summary ? String(cat.summary) : "";
    if (summary) {
      const head = summary.split(/[：—，]/)[0].trim();
      if (head) return head;
    }
    return kind;
  }

  function stopAllPartTimers() {
    for (const row of state.partRows.values()) {
      if (row.timer) {
        clearInterval(row.timer);
        row.timer = null;
      }
    }
  }

  function syncPartTimers() {
    const active = bridge.isWorldView() && state.subtab === "parts";
    if (!active) {
      stopAllPartTimers();
      return;
    }
    for (const row of state.partRows.values()) {
      const hasTime = row.hasTimeInput;
      const anyOn = Object.values(row.inputs).some(Boolean);
      if (hasTime && anyOn && !row.timer) {
        row.timer = setInterval(() => {
          runPartTick(row).catch(() => {});
        }, 100);
      } else if ((!hasTime || !anyOn) && row.timer) {
        clearInterval(row.timer);
        row.timer = null;
      }
    }
  }

  async function fetchJson(url, opts) {
    const res = await fetch(url, opts);
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};
    if (!res.ok) throw new Error(data.error || `${res.status}`);
    return data;
  }

  function buildGroups(tree) {
    const groups = [];
    const movingByPath = new Map();
    const looseMoving = [];
    const looseStatic = [];

    const walkChildren = (children, parentPath, moving, statics) => {
      for (const child of children || []) {
        const path = `${parentPath}.${child.id}`;
        if (isStructureKind(child.kind)) {
          if (child.children?.length) walkChildren(child.children, path, moving, statics);
          continue;
        }
        if (child.graph) {
          const item = { obj: child, path };
          moving.push(item);
          movingByPath.set(path, item);
        } else if (!child.ref) {
          statics.push({ obj: child, path });
        }
        if (child.children?.length) walkChildren(child.children, path, moving, statics);
      }
    };

    for (const top of tree || []) {
      if (top.ref) {
        const moving = [];
        const statics = [];
        walkChildren(top.children, top.id, moving, statics);
        groups.push({
          roomPath: top.id,
          label: top.label || top.id,
          moving,
          statics,
        });
      } else if (!isStructureKind(top.kind)) {
        if (top.graph) {
          const item = { obj: top, path: top.id };
          looseMoving.push(item);
          movingByPath.set(top.id, item);
        } else {
          looseStatic.push({ obj: top, path: top.id });
        }
        if (top.children?.length) walkChildren(top.children, top.id, looseMoving, looseStatic);
      }
    }

    if (looseMoving.length || looseStatic.length) {
      groups.push({
        roomPath: null,
        label: "其他",
        moving: looseMoving,
        statics: looseStatic,
      });
    }

    return { groups, movingByPath };
  }

  function splitGraphInputs(graph) {
    const entries = Object.entries(graph?.inputs || {});
    const actions = [];
    const env = [];
    for (const [k, v] of entries) {
      if (typeof v !== "boolean") continue;
      if (v === false) actions.push(k);
      else env.push(k);
    }
    return { actions, env };
  }

  function buildStaticControls() {
    const map = new Map();
    for (const grp of state.groups) {
      for (const st of grp.statics) {
        const kind = String(st.obj?.kind || "");
        const shortKind = kind.includes(".") ? kind.slice(kind.lastIndexOf(".") + 1) : kind;
        if (!shortKind) continue;
        let found = null;
        for (const item of grp.moving) {
          const graph = state.graphsById.get(item.obj.graph);
          if (!graph) continue;
          const matchingNodeIds = new Set(
            (graph.nodes || []).filter((n) => n.kind === shortKind).map((n) => n.id)
          );
          if (!matchingNodeIds.size) continue;
          for (const edge of graph.edges || []) {
            if (!Array.isArray(edge.from) || !Array.isArray(edge.to)) continue;
            if (edge.from[0] !== "$in" || !matchingNodeIds.has(edge.to[0])) continue;
            const key = edge.from[1];
            if (typeof graph.inputs?.[key] === "boolean" && graph.inputs[key] === false) {
              found = { item, key };
              break;
            }
          }
          if (found) break;
        }
        if (found) map.set(st.path, found);
      }
    }
    return map;
  }

  function computeLabelState() {
    const map = {};
    for (const [staticPath, { item, key }] of state.staticControlsByPath.entries()) {
      map[staticPath] = Boolean(item.inputs?.[key]);
    }
    return map;
  }

  function syncLabelState() {
    state.room3d?.setLabelState?.(computeLabelState());
  }

  function clearItemChainTimers(item) {
    if (item.chainTimers?.length) {
      for (const t of item.chainTimers) clearTimeout(t);
    }
    item.chainTimers = [];
  }

  /**
   * 組成鏈依接線分層：沒有其他節點餵它的是第 0 層，其餘是「上游最深一層 + 1」。
   * 同一層的節點是並排的（例：雙頭燈左右兩條線路），不是一個接一個。
   */
  function chainLayers(graph) {
    const nodes = graph?.nodes || [];
    const ids = new Set(nodes.map((n) => n.id));
    const upstream = new Map(nodes.map((n) => [n.id, []]));
    for (const e of graph?.edges || []) {
      const from = e.from?.[0];
      const to = e.to?.[0];
      if (ids.has(from) && ids.has(to) && from !== to) upstream.get(to).push(from);
    }
    const depth = new Map();
    const visit = (id, seen) => {
      if (depth.has(id)) return depth.get(id);
      if (seen.has(id)) return 0; // 迴圈保護
      seen.add(id);
      const ups = upstream.get(id) || [];
      const d = ups.length ? Math.max(...ups.map((u) => visit(u, seen) + 1)) : 0;
      depth.set(id, d);
      return d;
    };
    for (const n of nodes) visit(n.id, new Set());
    const layers = [];
    for (const n of nodes) {
      const d = depth.get(n.id) || 0;
      (layers[d] ||= []).push(n);
    }
    return layers.filter(Boolean);
  }

  function animateChainSignal(item, result) {
    const graph = state.graphsById.get(item.obj.graph);
    const nodes = graph?.nodes || [];
    clearItemChainTimers(item);
    if (!item.nodeEnergized) item.nodeEnergized = {};
    const layerOf = new Map();
    chainLayers(graph).forEach((layer, li) => layer.forEach((n) => layerOf.set(n.id, li)));
    nodes.forEach((n) => {
      const idx = layerOf.get(n.id) || 0;
      const outputs = result?.nodes?.[n.id]?.outputs || {};
      const on = Object.values(outputs).some((v) => v === true);
      const apply = () => {
        item.nodeEnergized[n.id] = on;
        const chip = document.querySelector(
          `.world-obj-row[data-path="${CSS.escape(item.path)}"] .world-chip[data-node-id="${CSS.escape(n.id)}"]`
        );
        if (chip) chip.classList.toggle("on", on);
      };
      if (idx === 0) {
        apply();
      } else {
        item.chainTimers.push(setTimeout(apply, idx * 110));
      }
    });
  }

  function evalLitValue(graph, result) {
    const litPorts = (graph?.outputs || [])
      .map((entry) => String(entry).split("."))
      .filter(([, port]) => port === "light" || port === "display");
    const vals = litPorts.map(([nodeId, port]) =>
      Boolean(result?.nodes?.[nodeId]?.outputs?.[port])
    );
    if (vals.length === 1) return vals[0];
    if (vals.length >= 2) return { left: vals[0], right: vals[1] };
    return Boolean(result?.outputs?.light ?? result?.outputs?.display);
  }

  function cycleModeText(result) {
    const mode = result?.nodes?.cyc?.outputs?.mode;
    if (typeof mode === "number" && mode >= 0 && mode < CYCLE_MODE_LABELS.length) {
      return CYCLE_MODE_LABELS[mode];
    }
    return null;
  }

  function updateMovingMode(path, result) {
    const modeText = cycleModeText(result);
    if (!modeText) return;
    const row = document.querySelector(`.world-obj-row[data-path="${CSS.escape(path)}"]`);
    const badge = row?.querySelector(".world-cycle-mode");
    if (badge) {
      badge.textContent = modeText;
      badge.classList.toggle("active", result?.nodes?.cyc?.outputs?.mode > 0);
    }
  }

  function applyMovingResult(item, graph, result) {
    const litVal = evalLitValue(graph, result);
    state.litMap[item.path] = litVal;
    state.room3d?.setLitMap({ ...state.litMap });
    updateMovingDot(item.path, litIsOn(litVal));
    updateMovingMode(item.path, result);
    animateChainSignal(item, result);
  }

  function enqueueMovingRun(item, fn) {
    const gen = item.gen || 0;
    const next = (item.queue || Promise.resolve()).then(() => {
      if (gen !== (item.gen || 0)) return;
      return fn(gen);
    });
    item.queue = next.catch(() => {});
    return next;
  }

  function runMovingObject(item) {
    return enqueueMovingRun(item, async (gen) => {
      const graph = state.graphsById.get(item.obj.graph);
      if (!graph) return;
      const payloadInputs = { ...(graph.inputs || {}), ...(item.inputs || {}) };
      const r = await fetchJson("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          graphId: item.obj.graph,
          inputs: payloadInputs,
          ...(item.graphState ? { state: item.graphState } : {}),
        }),
      });
      if (gen !== (item.gen || 0)) return;
      item.graphState = r.result?.states || null;
      item.lastResult = r.result || null;
      applyMovingResult(item, graph, r.result);
    });
  }

  function pressMomentaryInput(item, key) {
    return enqueueMovingRun(item, async (gen) => {
      const graph = state.graphsById.get(item.obj.graph);
      if (!graph) return;
      const baseInputs = { ...(graph.inputs || {}), ...(item.inputs || {}) };
      const r1 = await fetchJson("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          graphId: item.obj.graph,
          inputs: { ...baseInputs, [key]: true },
          ...(item.graphState ? { state: item.graphState } : {}),
        }),
      });
      if (gen !== (item.gen || 0)) return;
      const midState = r1.result?.states || null;
      const r2 = await fetchJson("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          graphId: item.obj.graph,
          inputs: { ...baseInputs, [key]: false },
          ...(midState ? { state: midState } : {}),
        }),
      });
      if (gen !== (item.gen || 0)) return;
      item.inputs[key] = false;
      item.graphState = r2.result?.states || null;
      item.lastResult = r2.result || null;
      applyMovingResult(item, graph, r2.result);
    });
  }

  function updateMovingDot(path, on) {
    const row = document.querySelector(`.world-obj-row[data-path="${CSS.escape(path)}"]`);
    const dot = row?.querySelector(".world-status-dot");
    if (dot) dot.classList.toggle("lit", Boolean(on));
  }

  async function runPartTick(row) {
    if (row.busy) return;
    row.busy = true;
    const seq = ++row.seq;
    try {
      const portsIn = row.node.meta?.ports?.in || {};
      const inputs = {};
      for (const [pName, pType] of Object.entries(portsIn)) {
        if (pType === "bool") {
          inputs[pName] = Boolean(row.inputs[pName]);
        } else if (pType === "power") {
          inputs[pName] = true;
        } else if (pType === "number" && pName === "time") {
          inputs[pName] = (performance.now() - PAGE_START_MS) / 1000;
        }
      }
      const r = await fetchJson(`/api/nodes/${row.node.kind}/tick`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs, state: row.tickState }),
      });
      if (seq !== row.seq) return;
      row.tickState = r.result?.state || {};
      row.outputs = r.result?.outputs || {};
      updatePartOutputsDom(row);
    } finally {
      row.busy = false;
    }
  }

  function updatePartOutputsDom(row) {
    const rowEl = document.querySelector(`.world-part-row[data-kind="${CSS.escape(row.node.kind)}"]`);
    if (!rowEl) return;
    rowEl.querySelectorAll("[data-out]").forEach((el) => {
      const portName = el.dataset.out;
      const on = Boolean(row.outputs?.[portName]);
      el.classList.toggle("lit", on);
    });
  }

  function renderRoomPills() {
    const root = $("#world-room-pills");
    if (!root) return;
    root.innerHTML = "";

    const pills = [
      { label: "全家", path: null },
      ...state.roomPills,
    ];
    for (const p of pills) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "world-pill" + (state.activeRoomPath === p.path ? " active" : "");
      btn.dataset.roomPath = p.path ?? "";
      btn.textContent = p.label;
      btn.addEventListener("click", () => {
        state.activeRoomPath = p.path;
        renderRoomPills();
        state.room3d?.focus(p.path);
      });
      root.appendChild(btn);
    }
  }

  function updateSubtabCounts() {
    const objBtn = $("#world-tab-objects");
    const partBtn = $("#world-tab-parts");
    if (objBtn) {
      objBtn.textContent = `世界裡 ${state.movingByPath.size}`;
      objBtn.classList.toggle("active", state.subtab === "world");
    }
    if (partBtn) {
      partBtn.textContent = `零件 ${state.nodes.length}`;
      partBtn.classList.toggle("active", state.subtab === "parts");
    }
  }

  function setSubtab(tab) {
    state.subtab = tab === "parts" ? "parts" : "world";
    updateSubtabCounts();
    renderList();
    syncPartTimers();
  }

  function selectWorldObject(path, { focus = true, expand = false, scroll = false } = {}) {
    state.selectedPath = path;
    state.room3d?.setSelected(path);
    if (path && state.movingByPath.has(path)) {
      if (expand) state.expandedObjectPath = path;
      if (state.subtab !== "world") {
        state.subtab = "world";
        updateSubtabCounts();
        syncPartTimers();
      }
    }
    if (focus) {
      state.room3d?.focus(path ?? null);
    }
    if (state.subtab === "world") {
      renderWorldList();
      if (scroll && path) {
        const el = document.querySelector(`.world-obj-row[data-path="${CSS.escape(path)}"]`);
        scrollListItem(el);
      }
    }
  }

  function handle3dObjectClick(path) {
    if (!path) {
      selectWorldObject(null, { focus: false, expand: false, scroll: false });
      return;
    }
    if (state.movingByPath.has(path)) {
      const item = state.movingByPath.get(path);
      const graph = state.graphsById.get(item.obj.graph);
      const { actions } = splitGraphInputs(graph);
      const momentaryKey = actions.find((k) => graph?.controls?.[k] === "momentary");
      if (momentaryKey) {
        syncLabelState();
        selectWorldObject(item.path, { focus: false, expand: true, scroll: true });
        pressMomentaryInput(item, momentaryKey).catch(() => {});
        return;
      }
      if (actions.length) {
        const nextVal = actions.some((k) => !item.inputs[k]);
        for (const k of actions) item.inputs[k] = nextVal;
      }
      syncLabelState();
      selectWorldObject(item.path, { focus: false, expand: true, scroll: true });
      runMovingObject(item).catch(() => {});
      return;
    }
    if (state.staticControlsByPath.has(path)) {
      const { item, key } = state.staticControlsByPath.get(path);
      item.inputs[key] = !item.inputs[key];
      syncLabelState();
      selectWorldObject(item.path, { focus: false, expand: true, scroll: true });
      runMovingObject(item).catch(() => {});
      return;
    }
    selectWorldObject(path, { focus: false, expand: false, scroll: true });
  }

  function createMomentaryBtnEl({ label, portKey, onClick }) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "world-momentary-btn";
    if (portKey) btn.dataset.port = portKey;
    btn.textContent = label;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });
    return btn;
  }

  function createToggleEl({ label, checked, small = false, portKey, onChange }) {
    const wrap = document.createElement("label");
    wrap.className = "world-switch" + (small ? " sm" : "");
    if (portKey) wrap.dataset.port = portKey;
    wrap.addEventListener("click", (e) => e.stopPropagation());

    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(checked);
    input.addEventListener("change", (e) => {
      e.stopPropagation();
      onChange(input.checked);
    });

    const track = document.createElement("span");
    track.className = "world-switch-track";

    const text = document.createElement("span");
    text.className = "world-switch-label";
    text.textContent = label;

    wrap.append(input, track, text);
    return wrap;
  }

  function renderWorldList() {
    const list = $("#world-list");
    if (!list) return;
    list.innerHTML = "";

    for (const grp of state.groups) {
      const section = document.createElement("section");
      section.className = "world-group";

      const head = document.createElement("h3");
      head.className = "world-group-title";
      head.textContent = grp.label;
      section.appendChild(head);

      for (const item of grp.moving) {
        const graph = state.graphsById.get(item.obj.graph);
        const { actions, env } = splitGraphInputs(graph);
        const selected = state.selectedPath === item.path;
        const expanded = state.expandedObjectPath === item.path;

        const row = document.createElement("div");
        row.className = "world-obj-row" + (selected ? " selected" : "") + (expanded ? " expanded" : "");
        row.dataset.path = item.path;

        const toggleRow = () => {
          const willExpand = !(selected && expanded);
          state.selectedPath = item.path;
          state.expandedObjectPath = willExpand ? item.path : null;
          state.room3d?.setSelected(item.path);
          state.room3d?.focus(item.path);
          renderWorldList();
        };

        const mainLine = document.createElement("div");
        mainLine.className = "world-obj-main";
        mainLine.addEventListener("click", toggleRow);

        const titleWrap = document.createElement("div");
        titleWrap.className = "world-obj-title";
        const icon = document.createElement("span");
        icon.className = "world-obj-icon";
        icon.textContent = objectIcon(item.obj);
        const name = document.createElement("span");
        name.className = "world-obj-name";
        name.textContent = cleanObjectLabel(item.obj);
        titleWrap.append(icon, name);

        const controls = document.createElement("div");
        controls.className = "world-obj-controls";
        controls.addEventListener("click", (e) => e.stopPropagation());
        for (const k of actions) {
          if (graph?.controls?.[k] === "momentary") {
            controls.appendChild(
              createMomentaryBtnEl({
                label: labelForKey(k, graph),
                portKey: k,
                onClick: () => {
                  pressMomentaryInput(item, k).catch(() => {});
                },
              })
            );
          } else {
            controls.appendChild(
              createToggleEl({
                label: labelForKey(k, graph),
                checked: Boolean(item.inputs[k]),
                portKey: k,
                onChange: (val) => {
                  item.inputs[k] = val;
                  syncLabelState();
                  runMovingObject(item).catch(() => {});
                },
              })
            );
          }
        }

        const hasCycleNode = Boolean(graph?.nodes?.some((n) => n.id === "cyc"));
        const modeText = cycleModeText(item.lastResult) ?? (hasCycleNode ? "全關" : null);
        if (modeText) {
          const modeEl = document.createElement("span");
          const modeNum = item.lastResult?.nodes?.cyc?.outputs?.mode;
          modeEl.className = "world-cycle-mode" + (modeNum > 0 ? " active" : "");
          modeEl.textContent = modeText;
          controls.appendChild(modeEl);
        }

        const dot = document.createElement("span");
        dot.className = "world-status-dot" + (litIsOn(state.litMap[item.path]) ? " lit" : "");
        controls.appendChild(dot);

        mainLine.append(titleWrap, controls);
        row.appendChild(mainLine);

        if (graph?.nodes?.length) {
          const chainRow = document.createElement("div");
          chainRow.className = "world-obj-chain";
          chainRow.addEventListener("click", toggleRow);
          const compChain = document.createElement("div");
          compChain.className = "world-chain";
          chainLayers(graph).forEach((layer, li) => {
            if (li > 0) {
              const arrow = document.createElement("span");
              arrow.className = "world-chain-arrow";
              arrow.textContent = "→";
              compChain.appendChild(arrow);
            }
            // 同一層並排：包成一組，組內不畫箭頭
            const group = document.createElement("span");
            group.className = "world-chain-layer" + (layer.length > 1 ? " multi" : "");
            group.style.cssText =
              "display:inline-flex;flex-wrap:wrap;gap:0.2rem;align-items:center" +
              (layer.length > 1 ? ";padding:0.12rem;border-radius:8px;background:rgba(127,127,127,0.12)" : "");
            for (const n of layer) {
              const chip = document.createElement("span");
              chip.className = "world-chip" + (item.nodeEnergized?.[n.id] ? " on" : "");
              chip.dataset.nodeId = n.id;
              chip.textContent = labelForPart(n.kind);
              group.appendChild(chip);
            }
            compChain.appendChild(group);
          });
          chainRow.appendChild(compChain);
          row.appendChild(chainRow);
        }

        if (expanded) {
          const drawer = document.createElement("div");
          drawer.className = "world-drawer";

          if (env.length) {
            const envBlock = document.createElement("div");
            envBlock.className = "world-drawer-row";
            const envLbl = document.createElement("span");
            envLbl.className = "world-drawer-label";
            envLbl.textContent = "環境";
            const envVals = document.createElement("div");
            envVals.className = "world-drawer-items";
            for (const k of env) {
              envVals.appendChild(
                createToggleEl({
                  label: labelForKey(k, graph),
                  checked: Boolean(item.inputs[k]),
                  small: true,
                  portKey: k,
                  onChange: (val) => {
                    item.inputs[k] = val;
                    syncLabelState();
                    runMovingObject(item).catch(() => {});
                  },
                })
              );
            }
            envBlock.append(envLbl, envVals);
            drawer.appendChild(envBlock);
          }

          const footer = document.createElement("div");
          footer.className = "world-drawer-actions";
          const advBtn = document.createElement("button");
          advBtn.type = "button";
          advBtn.className = "world-link-btn";
          advBtn.textContent = "在進階工作台打開";
          advBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            bridge.openAdvancedGraph(item.obj.graph);
          });
          footer.appendChild(advBtn);
          drawer.appendChild(footer);

          row.appendChild(drawer);
        }

        section.appendChild(row);
      }

      if (grp.statics.length) {
        const staticRow = document.createElement("div");
        staticRow.className = "world-static-row";
        grp.statics.forEach((st, idx) => {
          if (idx > 0) {
            const sep = document.createElement("span");
            sep.className = "world-static-sep";
            sep.textContent = "・";
            staticRow.appendChild(sep);
          }
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "world-static-tag" + (state.selectedPath === st.path ? " selected" : "");
          btn.textContent = cleanObjectLabel(st.obj);
          btn.addEventListener("click", () => {
            selectWorldObject(st.path, { focus: true, expand: false });
          });
          staticRow.appendChild(btn);
        });
        section.appendChild(staticRow);
      }

      list.appendChild(section);
    }
  }

  function sortedNodes() {
    const list = [...state.nodes];
    if (isStaticMode()) {
      const rank = new Map(STATIC_PART_ORDER.map((k, i) => [k, i]));
      list.sort((a, b) => {
        const ra = rank.has(a.kind) ? rank.get(a.kind) : 999;
        const rb = rank.has(b.kind) ? rank.get(b.kind) : 999;
        if (ra !== rb) return ra - rb;
        return a.kind.localeCompare(b.kind);
      });
    } else {
      list.sort((a, b) => a.kind.localeCompare(b.kind));
    }
    return list;
  }

  function ensurePartRow(node) {
    const existing = state.partRows.get(node.kind);
    if (existing) {
      existing.node = node;
      existing.hasTimeInput = node.meta?.ports?.in?.time === "number";
      return existing;
    }
    const inputs = {};
    for (const [pName, pType] of Object.entries(node.meta?.ports?.in || {})) {
      if (pType === "bool") inputs[pName] = false;
    }
    const row = {
      node,
      inputs,
      tickState: {},
      outputs: {},
      hasTimeInput: node.meta?.ports?.in?.time === "number",
      timer: null,
      busy: false,
      source: null,
      seq: 0,
    };
    state.partRows.set(node.kind, row);
    return row;
  }

  function renderPartsList() {
    const list = $("#world-list");
    if (!list) return;
    list.innerHTML = "";

    const nodes = sortedNodes();
    for (const node of nodes) {
      const rowData = ensurePartRow(node);
      const expanded = state.expandedPartKind === node.kind;

      const row = document.createElement("div");
      row.className = "world-part-row" + (expanded ? " expanded" : "");
      row.dataset.kind = node.kind;

      const mainLine = document.createElement("div");
      mainLine.className = "world-part-main";
      mainLine.addEventListener("click", () => {
        state.expandedPartKind = expanded ? null : node.kind;
        renderPartsList();
      });

      const title = document.createElement("span");
      title.className = "world-part-name";
      title.textContent = labelForPart(node.kind);

      const controls = document.createElement("div");
      controls.className = "world-part-controls";
      controls.addEventListener("click", (e) => e.stopPropagation());

      for (const [pName, pType] of Object.entries(node.meta?.ports?.in || {})) {
        if (pType !== "bool") continue;
        const hint = partPortHint(node.kind, pName);
        if (hint?.momentary) {
          // 按一下＝按下再放開，兩次 tick 狀態接續（循環開關只在上升緣換段）
          controls.appendChild(
            createMomentaryBtnEl({
              label: hint.label || labelForKey(pName),
              portKey: pName,
              onClick: async () => {
                rowData.inputs[pName] = true;
                await runPartTick(rowData).catch(() => {});
                rowData.inputs[pName] = false;
                await runPartTick(rowData).catch(() => {});
              },
            })
          );
          continue;
        }
        controls.appendChild(
          createToggleEl({
            label: hint?.label || labelForKey(pName),
            checked: Boolean(rowData.inputs[pName]),
            portKey: pName,
            onChange: (val) => {
              rowData.inputs[pName] = val;
              runPartTick(rowData).catch(() => {});
              syncPartTimers();
            },
          })
        );
      }

      const outputs = document.createElement("div");
      outputs.className = "world-part-outputs";
      for (const [pName, pType] of Object.entries(node.meta?.ports?.out || {})) {
        const isLight = pName === "light" || pName === "display" || pType === "light";
        if (isLight) {
          const item = document.createElement("span");
          item.className = "world-out-item" + (rowData.outputs?.[pName] ? " lit" : "");
          item.dataset.out = pName;
          item.title = labelForKey(pName);
          const dot = document.createElement("span");
          dot.className = "world-status-dot";
          item.appendChild(dot);
          outputs.appendChild(item);
        } else if (pType === "bool") {
          const item = document.createElement("span");
          item.className = "world-out-item world-out-bool" + (rowData.outputs?.[pName] ? " lit" : "");
          item.dataset.out = pName;
          const dot = document.createElement("span");
          dot.className = "world-bool-dot";
          const lbl = document.createElement("span");
          lbl.textContent = labelForKey(pName);
          item.append(dot, lbl);
          outputs.appendChild(item);
        }
      }
      controls.appendChild(outputs);

      mainLine.append(title, controls);
      row.appendChild(mainLine);

      if (expanded) {
        const drawer = document.createElement("div");
        drawer.className = "world-drawer";

        const bench = document.createElement("div");
        bench.className = "world-part-bench";
        for (const [pName, pType] of Object.entries(node.meta?.ports?.out || {})) {
          const lit = Boolean(rowData.outputs?.[pName]);
          if (pName === "light") {
            const bulb = document.createElement("div");
            bulb.className = "world-bench-bulb" + (lit ? " lit" : "");
            bulb.dataset.out = pName;
            bulb.title = labelForKey(pName);
            bulb.innerHTML =
              '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>';
            bench.appendChild(bulb);
          } else if (pName === "display") {
            const screen = document.createElement("div");
            screen.className = "world-bench-display" + (lit ? " lit" : "");
            screen.dataset.out = pName;
            screen.title = labelForKey(pName);
            screen.innerHTML =
              '<svg width="30" height="24" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="13" rx="2"/><path d="M8 19h8"/><path d="M12 15v4"/></svg>';
            bench.appendChild(screen);
          } else if (pType === "bool") {
            const item = document.createElement("span");
            item.className = "world-out-item world-out-bool" + (lit ? " lit" : "");
            item.dataset.out = pName;
            const dot = document.createElement("span");
            dot.className = "world-bool-dot";
            const lbl = document.createElement("span");
            lbl.textContent = labelForKey(pName);
            item.append(dot, lbl);
            bench.appendChild(item);
          }
        }
        if (bench.childElementCount > 0) drawer.appendChild(bench);

        const details = document.createElement("details");
        details.className = "world-code-details";
        const summary = document.createElement("summary");
        summary.textContent = "看程式";
        const pre = document.createElement("pre");
        pre.className = "world-code-pre";
        const codeEl = document.createElement("code");
        if (rowData.source != null) codeEl.textContent = rowData.source;
        pre.appendChild(codeEl);
        details.append(summary, pre);
        details.addEventListener("toggle", async () => {
          if (!details.open || rowData.source != null) return;
          try {
            const d = await fetchJson(`/api/nodes/${node.kind}`);
            rowData.source = d.source || "";
            codeEl.textContent = rowData.source;
          } catch (e) {
            codeEl.textContent = String(e.message || e);
          }
        });
        drawer.appendChild(details);

        const footer = document.createElement("div");
        footer.className = "world-drawer-actions";
        const advBtn = document.createElement("button");
        advBtn.type = "button";
        advBtn.className = "world-link-btn";
        advBtn.textContent = "在進階工作台打開";
        advBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          bridge.openAdvancedNode(node.kind);
        });
        footer.appendChild(advBtn);
        drawer.appendChild(footer);

        row.appendChild(drawer);
      }

      list.appendChild(row);
    }
  }

  function renderList() {
    if (state.subtab === "parts") renderPartsList();
    else renderWorldList();
  }

  function getStaticChatWishes() {
    return (window.WORLD_MAKER_STATIC_WISHES || []).filter((w) => w?.chat);
  }

  function createChatDividerEl() {
    const divider = document.createElement("div");
    divider.className = "world-chat-divider";
    divider.innerHTML = `<span>當時的許願</span>`;
    return divider;
  }

  function createUserTurnEl(c, { animate = false } = {}) {
    const userGroup = document.createElement("div");
    userGroup.className = "world-chat-turn user" + (animate ? " world-chat-enter" : "");
    const userBubble = document.createElement("div");
    userBubble.className = "chat-msg user";
    userBubble.textContent = c.user;
    userGroup.appendChild(userBubble);
    if (c.userTag) {
      const tag = document.createElement("div");
      tag.className = "world-chat-meta";
      tag.textContent = c.userTag;
      userGroup.appendChild(tag);
    }
    return userGroup;
  }

  function createAiTypingTurnEl() {
    const aiGroup = document.createElement("div");
    aiGroup.className = "world-chat-turn ai world-chat-enter";
    const aiBubble = document.createElement("div");
    aiBubble.className = "chat-msg ai world-chat-typing";
    const dots = document.createElement("span");
    dots.className = "world-typing-dots";
    dots.append(document.createElement("span"), document.createElement("span"), document.createElement("span"));
    aiBubble.appendChild(dots);
    aiGroup.appendChild(aiBubble);
    return aiGroup;
  }

  function createAiTurnEl(c, { animate = false } = {}) {
    const aiGroup = document.createElement("div");
    aiGroup.className = "world-chat-turn ai" + (animate ? " world-chat-enter" : "");
    const aiBubble = document.createElement("div");
    aiBubble.className = "chat-msg ai";
    const aiText = document.createElement("div");
    aiText.textContent = c.ai;
    aiBubble.appendChild(aiText);

    if (c.action) {
      const actBtn = document.createElement("button");
      actBtn.type = "button";
      actBtn.className = "world-chat-action";
      actBtn.textContent = c.action.label;
      if (c.action.type) actBtn.dataset.actionType = c.action.type;
      if (c.action.kind) actBtn.dataset.actionKind = c.action.kind;
      if (c.action.path) actBtn.dataset.actionPath = c.action.path;
      actBtn.addEventListener("click", () => handleStaticChatAction(c.action));
      aiBubble.appendChild(actBtn);
    }
    aiGroup.appendChild(aiBubble);

    if (c.note) {
      const note = document.createElement("div");
      note.className = "world-chat-meta";
      note.textContent = c.note;
      aiGroup.appendChild(note);
    }
    return aiGroup;
  }

  function renderStaticChatDividerOnly() {
    const log = $("#world-chat-log");
    if (!log) return;
    log.innerHTML = "";
    if (!getStaticChatWishes().length) return;
    log.appendChild(createChatDividerEl());
  }

  function renderStaticChatHistory() {
    const log = $("#world-chat-log");
    if (!log) return;
    log.innerHTML = "";
    const wishes = getStaticChatWishes();
    if (!wishes.length) return;

    log.appendChild(createChatDividerEl());

    for (const w of wishes) {
      log.appendChild(createUserTurnEl(w.chat));
      log.appendChild(createAiTurnEl(w.chat));
    }
  }

  function handleStaticChatAction(action) {
    if (!action) return;
    if (action.type === "part" && action.kind) {
      state.expandedPartKind = action.kind;
      setSubtab("parts");
      requestAnimationFrame(() => {
        const el = document.querySelector(`.world-part-row[data-kind="${CSS.escape(action.kind)}"]`);
        const bench = el?.querySelector(".world-part-bench");
        scrollListItem(bench || el);
      });
    } else if (action.type === "object" && action.path) {
      state.activeRoomPath = action.room || null;
      renderRoomPills();
      // 有指定房間就框整間房（看得到電視、主機、手把的因果），沒有才貼近物件
      selectWorldObject(action.path, { focus: !action.room, expand: true, scroll: true });
      if (action.room) state.room3d?.focus(action.room);
    }
  }

  function syncAiInputState(available) {
    state.aiAvailable = Boolean(available);
    const input = $("#world-chat-input");
    const btn = $("#world-chat-send");
    if (!input || !btn) return;
    if (isStaticMode()) {
      input.disabled = true;
      btn.disabled = true;
      input.placeholder = "展示版沒接 AI";
    } else if (state.aiAvailable) {
      input.disabled = false;
      btn.disabled = false;
      input.placeholder = "想要什麼？例如：一盞關掉兩秒內再開會閃的燈";
    } else {
      input.disabled = true;
      btn.disabled = true;
      input.placeholder = "AI 未連線";
    }
  }

  function autoResizeChatInput(el) {
    if (!el) return;
    el.style.height = "auto";
    const cs = getComputedStyle(el);
    const lh = parseFloat(cs.lineHeight) || 20;
    const pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const maxH = lh * 3 + pad + 2;
    el.style.height = `${Math.min(el.scrollHeight, maxH)}px`;
  }

  function bindUi() {
    $("#world-tab-objects")?.addEventListener("click", () => setSubtab("world"));
    $("#world-tab-parts")?.addEventListener("click", () => setSubtab("parts"));

    const input = $("#world-chat-input");
    const sendBtn = $("#world-chat-send");

    const submitWorldChat = () => {
      if (!input || input.disabled) return;
      bridge.sendChat(undefined, input);
      requestAnimationFrame(() => autoResizeChatInput(input));
    };

    input?.addEventListener("input", () => autoResizeChatInput(input));
    input?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        submitWorldChat();
      }
    });
    sendBtn?.addEventListener("click", submitWorldChat);

    window.addEventListener("wm:changed", () => {
      if (state.mounted) reloadData().catch(() => {});
    });

    if (isStaticMode()) {
      ensureTourButton();
      bindTourInterrupts();
    }
  }

  function updateTourButton() {
    const btn = tour.btnEl;
    if (!btn) return;
    if (tour.status === "playing") {
      btn.textContent = "停止導覽";
      btn.classList.add("active");
    } else if (tour.status === "finished") {
      btn.textContent = "再看一次";
      btn.classList.remove("active");
    } else {
      btn.textContent = "播放導覽";
      btn.classList.remove("active");
    }
  }

  function ensureTourButton() {
    if (!isStaticMode()) return null;
    if (tour.btnEl && tour.btnEl.isConnected) return tour.btnEl;
    const wrap = $(".world-3d-wrap");
    if (!wrap) return null;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "world-tour-btn";
    btn.className = "world-pill world-tour-btn";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (tour.status === "playing") {
        stopTour();
      } else {
        startTour();
      }
    });
    wrap.appendChild(btn);
    tour.btnEl = btn;
    updateTourButton();
    return btn;
  }

  function clearTourVisuals() {
    document.querySelectorAll(".world-tap").forEach((el) => el.classList.remove("world-tap"));
    document.querySelectorAll(".world-3d-tap").forEach((el) => el.remove());
    const input = $("#world-chat-input");
    if (input) {
      input.classList.remove("world-tour-typing");
      input.value = "";
      autoResizeChatInput(input);
    }
  }

  function bindTourInterrupts() {
    const worldEl = $("#world");
    if (!worldEl) return;
    const onUserInteract = (e) => {
      if (!e.isTrusted) return;
      if (tour.status !== "playing" && tour.status !== "waiting") return;
      const btn = tour.btnEl;
      if (btn && (e.target === btn || btn.contains(e.target))) return;
      stopTour();
    };
    for (const evt of ["pointerdown", "wheel", "touchstart"]) {
      worldEl.addEventListener(evt, onUserInteract, { capture: true, passive: true });
    }
    document.addEventListener(
      "keydown",
      (e) => {
        if (!bridge.isWorldView()) return;
        onUserInteract(e);
      },
      { capture: true }
    );
  }

  function sleep(ms, signal) {
    if (signal?.aborted) return Promise.resolve();
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        clearTimeout(timer);
        resolve();
      };
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }

  function waitUntilVisible(signal) {
    if (!document.hidden || signal?.aborted) return Promise.resolve();
    return new Promise((resolve) => {
      const cleanup = () => {
        document.removeEventListener("visibilitychange", onVis);
        signal?.removeEventListener("abort", cleanup);
        resolve();
      };
      const onVis = () => {
        if (!document.hidden) cleanup();
      };
      document.addEventListener("visibilitychange", onVis);
      signal?.addEventListener("abort", cleanup, { once: true });
    });
  }

  async function tapElement(targetOrGetter, signal, actionFn) {
    const resolveEl = () => (typeof targetOrGetter === "function" ? targetOrGetter() : targetOrGetter);
    const el = resolveEl();
    if (!el || signal.aborted) return false;
    scrollListItem(el);
    await sleep(250, signal);
    if (signal.aborted) return false;
    const el2 = resolveEl();
    if (!el2 || !el2.isConnected) return false;
    el2.classList.add("world-tap");
    await sleep(500, signal);
    el2.classList.remove("world-tap");
    if (signal.aborted || !el2.isConnected) return false;
    if (actionFn) actionFn(el2);
    else el2.click();
    return true;
  }

  async function tap3dObject(path, signal, fallbackFn) {
    if (!path || signal.aborted) return false;
    const pos = state.room3d?.screenPosition?.(path);
    if (!pos) {
      if (fallbackFn) return await fallbackFn();
      return false;
    }
    const wrap = $(".world-3d-wrap");
    let ring = null;
    if (wrap) {
      ring = document.createElement("div");
      ring.className = "world-3d-tap";
      ring.style.left = `${pos.x}px`;
      ring.style.top = `${pos.y}px`;
      wrap.appendChild(ring);
    }
    await sleep(500, signal);
    ring?.remove();
    if (signal.aborted) return false;
    handle3dObjectClick(path);
    return true;
  }

  async function typeIntoChatInput(text, signal) {
    const input = $("#world-chat-input");
    if (!input || !text) return;
    input.classList.add("world-tour-typing");
    input.value = "";
    autoResizeChatInput(input);
    const chars = Array.from(String(text));
    const stepMs = Math.round(1000 / 28);
    let current = "";
    for (const ch of chars) {
      if (signal.aborted) break;
      current += ch;
      input.value = current;
      autoResizeChatInput(input);
      input.scrollTop = input.scrollHeight;
      await sleep(stepMs, signal);
    }
  }

  async function playChatTurn(chat, signal) {
    if (!chat || signal.aborted) return;
    const input = $("#world-chat-input");
    const sendBtn = $("#world-chat-send");
    const log = $("#world-chat-log");

    await typeIntoChatInput(chat.user, signal);
    if (signal.aborted) return;

    await tapElement(sendBtn, signal, () => {
      if (input) {
        input.value = "";
        input.classList.remove("world-tour-typing");
        autoResizeChatInput(input);
      }
    });
    if (signal.aborted) return;

    if (log) {
      const userTurn = createUserTurnEl(chat, { animate: true });
      log.appendChild(userTurn);
      log.scrollTop = log.scrollHeight;
    }

    await sleep(200, signal);
    if (signal.aborted) return;

    let typingTurn = null;
    if (log) {
      typingTurn = createAiTypingTurnEl();
      log.appendChild(typingTurn);
      log.scrollTop = log.scrollHeight;
    }

    await sleep(900, signal);
    if (signal.aborted) return;

    if (log) {
      const aiTurn = createAiTurnEl(chat, { animate: true });
      if (typingTurn && typingTurn.isConnected) typingTurn.replaceWith(aiTurn);
      else log.appendChild(aiTurn);
      log.scrollTop = log.scrollHeight;
    }
  }

  function findMovingItem({ path, roomPath, kind, label }) {
    if (path && state.movingByPath.has(path)) {
      return state.movingByPath.get(path);
    }
    const grp = roomPath ? state.groups.find((g) => g.roomPath === roomPath) : null;
    const pool = grp ? grp.moving : [...state.movingByPath.values()];
    if (label) {
      const byLabel = pool.find((m) => cleanObjectLabel(m.obj) === label);
      if (byLabel) return byLabel;
    }
    if (kind) {
      const byKind = pool.find((m) => m.obj?.kind === kind);
      if (byKind) return byKind;
    }
    return null;
  }

  function findObjectSwitch(item, portKey) {
    if (!item?.path || !portKey) return null;
    return document.querySelector(
      `.world-obj-row[data-path="${CSS.escape(item.path)}"] .world-switch[data-port="${CSS.escape(portKey)}"]`
    );
  }

  async function resetForTour() {
    clearTourVisuals();
    stopAllPartTimers();

    state.selectedPath = null;
    state.expandedObjectPath = null;
    state.expandedPartKind = null;
    state.subtab = "world";
    state.activeRoomPath = null;
    state.litMap = {};

    for (const item of state.movingByPath.values()) {
      clearItemChainTimers(item);
      item.gen = (item.gen || 0) + 1;
      item.nodeEnergized = {};
      item.graphState = null;
      item.lastResult = null;
      const g = state.graphsById.get(item.obj.graph);
      item.inputs = { ...(g?.inputs || {}) };
    }
    for (const row of state.partRows.values()) {
      for (const [pName, pType] of Object.entries(row.node.meta?.ports?.in || {})) {
        if (pType === "bool") row.inputs[pName] = false;
      }
      row.tickState = {};
      row.outputs = {};
      row.busy = false;
      row.seq = (row.seq || 0) + 1;
    }

    state.room3d?.setSelected(null);
    state.room3d?.focus(null);
    state.room3d?.setLitMap({});
    syncLabelState();
    renderRoomPills();
    updateSubtabCounts();
    renderList();
    const listEl = $("#world-list");
    if (listEl) listEl.scrollTop = 0;

    renderStaticChatDividerOnly();

    await Promise.all([
      ...[...state.movingByPath.values()].map((item) => runMovingObject(item).catch(() => {})),
      ...[...state.partRows.values()].map((row) => runPartTick(row).catch(() => {})),
    ]);
  }

  function cancelTourController() {
    if (tour.ac) {
      tour.ac.abort();
      tour.ac = null;
    }
    clearTourVisuals();
  }

  function stopTour() {
    if (tour.status !== "playing" && tour.status !== "waiting") return;
    tour.runId += 1;
    cancelTourController();
    tour.status = "stopped";
    updateTourButton();
    if (isStaticMode()) {
      renderStaticChatHistory();
    }
  }

  async function runTourScript(runId, signal) {
    await resetForTour();
    if (signal.aborted || runId !== tour.runId) return;

    const wishes = getStaticChatWishes();
    const wish1 =
      wishes.find((w) => w.chat?.action?.type === "part" && w.chat?.action?.kind === "retrig_blink_bulb") ||
      wishes.find((w) => w.chat?.action?.type === "part");
    const wish2 =
      wishes.find((w) => w.type === "chain" && w.chat?.action?.type === "object") ||
      wishes.find((w) => w.chat?.action?.type === "object" && w.chat?.action?.room === "game-1");
    const wish3 =
      wishes.find((w) => w.kind === "cycle_switch" && w.chat?.action?.type === "object") ||
      wishes.find((w) => w.chat?.action?.type === "object" && w !== wish2);

    // 1. 第一筆許願：閃爍燈泡
    if (wish1?.chat) {
      await playChatTurn(wish1.chat, signal);
      if (signal.aborted || runId !== tour.runId) return;

      // 2. 按「試試看」切到零件並展開閃爍燈泡
      const act1 = wish1.chat.action;
      if (act1?.type === "part" && act1.kind) {
        await tapElement(
          () =>
            document.querySelector(
              `#world-chat-log .world-chat-action[data-action-type="part"][data-action-kind="${CSS.escape(act1.kind)}"]`
            ),
          signal
        );
        if (signal.aborted || runId !== tour.runId) return;
        await sleep(400, signal);
        if (signal.aborted || runId !== tour.runId) return;
      }
    }

    // 3. 閃爍燈泡「開關」：開 → 1.4s → 關 → 兩秒內重開 → 閃爍 3s → 關
    const partKind = wish1?.chat?.action?.kind || "retrig_blink_bulb";
    const getPartSwitch = () =>
      document.querySelector(
        `.world-part-row[data-kind="${CSS.escape(partKind)}"] .world-switch[data-port="enabled"]`
      );
    if (state.partRows.has(partKind) && getPartSwitch()) {
      await tapElement(getPartSwitch, signal);
      if (signal.aborted || runId !== tour.runId) return;
      scrollListItem(
        document.querySelector(`.world-part-row[data-kind="${CSS.escape(partKind)}"] .world-part-bench`)
      );
      await sleep(1400, signal);
      if (signal.aborted || runId !== tour.runId) return;

      await tapElement(getPartSwitch, signal);
      if (signal.aborted || runId !== tour.runId) return;
      // 保留安全餘裕確保 (等待 + 點擊動畫 750ms) 落在 2 秒重觸發窗內
      await sleep(550, signal);
      if (signal.aborted || runId !== tour.runId) return;

      await tapElement(getPartSwitch, signal);
      if (signal.aborted || runId !== tour.runId) return;
      await sleep(3000, signal);
      if (signal.aborted || runId !== tour.runId) return;

      await tapElement(getPartSwitch, signal);
      if (signal.aborted || runId !== tour.runId) return;
      await sleep(400, signal);
      if (signal.aborted || runId !== tour.runId) return;
    }

    // 4. 第二筆許願：電玩遊戲室
    if (wish2?.chat) {
      await playChatTurn(wish2.chat, signal);
      if (signal.aborted || runId !== tour.runId) return;

      // 5. 按「去看看」切回世界並飛到電視
      const act2 = wish2.chat.action;
      if (act2?.type === "object" && act2.path) {
        await tapElement(
          () =>
            document.querySelector(
              `#world-chat-log .world-chat-action[data-action-type="object"][data-action-path="${CSS.escape(act2.path)}"]`
            ),
          signal
        );
        if (signal.aborted || runId !== tour.runId) return;
        await sleep(1000, signal);
        if (signal.aborted || runId !== tour.runId) return;
      }
    }

    // 6. 電視：在 3D 裡點遊戲主機（停 1 秒，電視不會亮）→ 再點手把 → 電視亮 → 停 2 秒
    const tvItem = findMovingItem({
      path: wish2?.chat?.action?.path,
      roomPath: wish2?.chat?.action?.room || "game-1",
      kind: "device.tv",
      label: "電視",
    });
    if (tvItem) {
      const tvGrp = state.groups.find((g) => g.moving.includes(tvItem));
      const tvGraph = state.graphsById.get(tvItem.obj.graph);
      const cosmeticSteps = [];
      if (tvGrp && tvGraph) {
        for (const node of tvGraph.nodes || []) {
          const st = tvGrp.statics.find((s) => {
            const kind = String(s.obj?.kind || "");
            const shortKind = kind.includes(".") ? kind.slice(kind.lastIndexOf(".") + 1) : kind;
            if (shortKind !== node.kind) return false;
            const ctrl = state.staticControlsByPath.get(s.path);
            return ctrl && ctrl.item === tvItem;
          });
          if (st && !cosmeticSteps.some((c) => c.path === st.path)) {
            cosmeticSteps.push({
              path: st.path,
              port: state.staticControlsByPath.get(st.path).key,
            });
          }
        }
      }
      for (let i = 0; i < cosmeticSteps.length; i++) {
        const step = cosmeticSteps[i];
        await tap3dObject(step.path, signal, () =>
          tapElement(() => findObjectSwitch(tvItem, step.port), signal)
        );
        if (signal.aborted || runId !== tour.runId) return;
        await sleep(i === 0 ? 1000 : 2000, signal);
        if (signal.aborted || runId !== tour.runId) return;
      }
    }

    // 6.5 第三筆許願：循環開關（雙頭燈單開關循環切換）
    if (wish3?.chat) {
      await playChatTurn(wish3.chat, signal);
      if (signal.aborted || runId !== tour.runId) return;

      const act3 = wish3.chat.action;
      if (act3?.type === "object" && act3.path) {
        await tapElement(
          () =>
            document.querySelector(
              `#world-chat-log .world-chat-action[data-action-type="object"][data-action-path="${CSS.escape(act3.path)}"]`
            ),
          signal
        );
        if (signal.aborted || runId !== tour.runId) return;
        await sleep(900, signal);
        if (signal.aborted || runId !== tour.runId) return;
      }

      const twinItem = findMovingItem({
        path: act3?.path,
        roomPath: act3?.room || "bedroom-1",
        kind: "device.twin_lamp",
        label: "雙頭燈",
      });
      if (twinItem) {
        const g = state.graphsById.get(twinItem.obj.graph);
        const { actions } = splitGraphInputs(g);
        const btnPort = actions.find((k) => g?.controls?.[k] === "momentary") || actions[0];
        const getTwinBtn = () =>
          btnPort
            ? document.querySelector(
                `.world-obj-row[data-path="${CSS.escape(twinItem.path)}"] .world-momentary-btn[data-port="${CSS.escape(btnPort)}"]`
              ) || findObjectSwitch(twinItem, btnPort)
            : null;

        // 在 3D 裡點雙頭燈三次：左 → 右 → 兩個，每次間隔約 1 秒，停 1 秒
        for (let i = 0; i < 3; i++) {
          await tap3dObject(twinItem.path, signal, () => tapElement(getTwinBtn, signal));
          if (signal.aborted || runId !== tour.runId) return;
          await sleep(1000, signal);
          if (signal.aborted || runId !== tour.runId) return;
        }
      }
    }

    // 7. 按左上角「全家」膠囊 → 停 0.8 秒 → 在 3D 裡依序點亮臥室桌燈、客廳立燈（雙頭燈已亮，不重複點）
    const homePill = () => document.querySelector('#world-room-pills .world-pill[data-room-path=""]');
    if (homePill()) {
      await tapElement(homePill, signal);
      if (signal.aborted || runId !== tour.runId) return;
      await sleep(800, signal);
      if (signal.aborted || runId !== tour.runId) return;
    }

    const lampItems = [];
    for (const grp of state.groups) {
      for (const item of grp.moving) {
        const g = state.graphsById.get(item.obj.graph);
        const hasLightOut = (g?.outputs || []).some((o) => String(o).endsWith(".light"));
        if (hasLightOut && item.obj.graph !== "twin-lamp-cycle" && !litIsOn(state.litMap[item.path])) {
          lampItems.push(item);
        }
      }
    }

    for (let i = 0; i < lampItems.length; i++) {
      const item = lampItems[i];
      const g = state.graphsById.get(item.obj.graph);
      const { actions } = splitGraphInputs(g);
      await tap3dObject(item.path, signal, async () => {
        for (const port of actions) {
          if (signal.aborted) return false;
          if (findObjectSwitch(item, port)) {
            await tapElement(() => findObjectSwitch(item, port), signal);
          }
        }
        return true;
      });
      if (signal.aborted || runId !== tour.runId) return;
      if (i < lampItems.length - 1) {
        await sleep(500, signal);
        if (signal.aborted || runId !== tour.runId) return;
      }
    }

    // 8. 停 2.5 秒結束，按鈕變「再看一次」
    await sleep(2500, signal);
    if (signal.aborted || runId !== tour.runId) return;

    tour.status = "finished";
    tour.ac = null;
    updateTourButton();
  }

  function startTour() {
    if (!isStaticMode() || !state.mounted) return;
    tour.autoStarted = true;
    tour.runId += 1;
    const runId = tour.runId;
    cancelTourController();
    const ac = new AbortController();
    tour.ac = ac;
    tour.status = "playing";
    updateTourButton();
    runTourScript(runId, ac.signal)
      .catch((e) => {
        if (!ac.signal.aborted) {
          console.error(e);
          if (runId === tour.runId && tour.status === "playing") {
            tour.status = "stopped";
            tour.ac = null;
            updateTourButton();
          }
        }
      })
      .finally(() => {
        if (runId === tour.runId) clearTourVisuals();
      });
  }

  async function scheduleAutoTour() {
    if (!isStaticMode() || startedInAdvanced || tour.autoStarted) return;
    tour.autoStarted = true;
    tour.runId += 1;
    const runId = tour.runId;
    const ac = new AbortController();
    tour.ac = ac;
    tour.status = "waiting";
    updateTourButton();

    await waitUntilVisible(ac.signal);
    if (ac.signal.aborted || runId !== tour.runId) return;
    await sleep(800, ac.signal);
    if (ac.signal.aborted || runId !== tour.runId) return;
    await waitUntilVisible(ac.signal);
    if (ac.signal.aborted || runId !== tour.runId) return;
    if (!bridge.isWorldView()) return;

    startTour();
  }

  async function reloadData() {
    const [homeRes, nodesRes, catalogRes] = await Promise.all([
      fetchJson("/api/rooms/home"),
      fetchJson("/api/nodes"),
      fetchJson("/api/catalog"),
    ]);

    state.homePlan = homeRes.plan;
    state.homeTree = homeRes.expanded?.tree || homeRes.plan?.objects || [];
    state.nodes = nodesRes.nodes || [];
    state.catalogByKind = new Map((catalogRes.objects || []).map((o) => [o.kind, o]));

    for (const n of state.nodes) ensurePartRow(n);

    state.roomPills = (state.homePlan?.objects || [])
      .filter((o) => o.ref)
      .map((o) => ({ label: o.label || o.id, path: o.id }));

    const prevSaved = new Map(
      [...state.movingByPath.entries()].map(([path, item]) => [
        path,
        { inputs: item.inputs, graphState: item.graphState, lastResult: item.lastResult },
      ])
    );
    const { groups, movingByPath } = buildGroups(state.homeTree);
    state.groups = groups;
    state.movingByPath = movingByPath;

    const graphIds = [...new Set([...movingByPath.values()].map((m) => m.obj.graph).filter(Boolean))];
    await Promise.all(
      graphIds.map(async (id) => {
        const g = await fetchJson(`/api/graphs/${id}`);
        state.graphsById.set(id, g);
      })
    );

    for (const [path, item] of state.movingByPath.entries()) {
      const g = state.graphsById.get(item.obj.graph);
      const saved = prevSaved.get(path);
      item.inputs = saved?.inputs ? { ...(g?.inputs || {}), ...saved.inputs } : { ...(g?.inputs || {}) };
      item.graphState = saved?.graphState || null;
      item.lastResult = saved?.lastResult || null;
    }
    state.staticControlsByPath = buildStaticControls();
    const initialLabelState = computeLabelState();

    const planFor3d = { ...(state.homePlan || {}), objects: state.homeTree };
    if (!state.room3d) {
      const container = $("#world-3d");
      const roomMod = await import("../room/room-app.bundle.js");
      state.room3d = roomMod.mountRoom3D(container, {
        simple: true,
        plan: planFor3d,
        litMap: state.litMap,
        labelState: initialLabelState,
        onSelect: handle3dObjectClick,
      });
    } else {
      state.room3d.setPlan(planFor3d);
      state.room3d.setLabelState?.(initialLabelState);
    }

    renderRoomPills();
    updateSubtabCounts();
    renderList();

    await Promise.all([
      ...[...state.movingByPath.values()].map((item) => runMovingObject(item).catch(() => {})),
      ...[...state.partRows.values()].map((row) => runPartTick(row).catch(() => {})),
    ]);
  }

  async function ensureMounted() {
    if (state.mounted || state.loading) {
      if (state.mounted) {
        requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
        syncPartTimers();
      }
      return;
    }
    state.loading = true;
    try {
      bindUi();
      syncAiInputState(bridge.isAiAvailable());
      const willAutoTour = isStaticMode() && !startedInAdvanced && !tour.autoStarted;
      if (isStaticMode()) {
        if (willAutoTour) renderStaticChatDividerOnly();
        else renderStaticChatHistory();
      }
      await reloadData();
      state.mounted = true;
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
      if (willAutoTour) scheduleAutoTour();
    } finally {
      state.loading = false;
    }
  }

  function onViewChanged(isWorld) {
    if (isWorld) {
      ensureMounted().catch((e) => console.error(e));
    } else {
      stopAllPartTimers();
      stopTour();
    }
  }

  return {
    ensureMounted,
    onViewChanged,
    syncAiInputState,
  };
}
