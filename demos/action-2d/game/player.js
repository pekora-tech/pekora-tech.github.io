import { ASSET_BASE } from './paths.js';
// 通用 Sprite 角色載入器與動畫播放類別

/**
 * 載入單張圖片並回傳 Promise<HTMLImageElement>
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`圖片載入失敗：${src}`));
    img.src = src;
  });
}

/**
 * 讀取 JSON 檔案（停用快取以確保素材更新後重新整理即可見）
 */
async function fetchJson(url) {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`無法讀取 ${url}（HTTP ${res.status}）`);
  }
  return res.json();
}

/**
 * 載入角色定義、所有視角與動作的 meta.json 及對應的 sheet 圖片
 * @param {string} [charId] 角色 ID；若未指定則取 index.json 的第一個角色
 */
export async function loadCharacter(charId) {
  const indexData = await fetchJson(ASSET_BASE + 'index.json');
  const characters = indexData?.characters;
  if (!characters || typeof characters !== 'object') {
    throw new Error('assets/index.json 格式錯誤：缺少 characters 欄位');
  }

  const charKeys = Object.keys(characters);
  if (charKeys.length === 0) {
    throw new Error('assets/index.json 中沒有任何角色資料');
  }

  const resolvedId = charId || charKeys[0];
  const charDef = characters[resolvedId];
  if (!charDef) {
    throw new Error(`找不到角色「${resolvedId}」（可用角色：${charKeys.join(', ')}）`);
  }

  const rawViews = charDef.views || {};
  const viewNames = Object.keys(rawViews);
  if (viewNames.length === 0) {
    throw new Error(`角色「${resolvedId}」沒有設定任何視角（views）`);
  }

  const defaultView = rawViews.side ? 'side' : viewNames[0];
  const views = {};

  for (const viewName of viewNames) {
    const viewDef = rawViews[viewName] || {};
    const actionNames = Array.isArray(viewDef.actions) ? viewDef.actions : [];
    const actions = {};

    await Promise.all(
      actionNames.map(async (actionName) => {
        const basePath = `${ASSET_BASE}${encodeURIComponent(resolvedId)}/${encodeURIComponent(viewName)}/${encodeURIComponent(actionName)}`;
        const meta = await fetchJson(`${basePath}/meta.json`);
        const sheetName = meta.sheet || 'sheet.png';
        const image = await loadImage(`${basePath}/${sheetName}`);
        actions[actionName] = {
          name: actionName,
          meta,
          image,
        };
      })
    );

    views[viewName] = {
      name: viewName,
      mirror: viewDef.mirror ? { ...viewDef.mirror } : {},
      actionOrder: [...actionNames],
      actions,
    };
  }

  const primaryView = views[defaultView];

  return {
    id: resolvedId,
    name: charDef.name || resolvedId,
    defaultView,
    views,
    // 提供預設視角的捷徑屬性，方便直接存取
    mirror: primaryView.mirror,
    actionOrder: primaryView.actionOrder,
    actions: primaryView.actions,
  };
}

/**
 * 單一角色的動畫播放與繪製狀態機
 */
export class Sprite {
  /**
   * @param {object} character 由 loadCharacter 回傳的角色物件
   * @param {object} [options] 初始狀態設定
   */
  constructor(character, options = {}) {
    if (!character) {
      throw new Error('建立 Sprite 時必須提供 character 物件');
    }
    this.character = character;
    const initialRequestedView = options.view || character.defaultView || 'side';
    this._requestedView = initialRequestedView;
    this.view = this._resolveView(initialRequestedView);
    this.action = '';
    this.frame = 0;
    this.timer = 0;
    this.facing = options.facing || 'right';
    this.x = options.x ?? 640;
    this.y = options.y ?? 520;
    this.scale = options.scale ?? 1.5;
    this.finished = false;
    this.flipped = false;

    this.play(options.action || 'idle', { restart: true });
  }

  /**
   * 解析實際可用的視角名稱：若指定視角不存在則退回 side
   * @param {string} [view]
   */
  _resolveView(view) {
    const views = this.character?.views;
    if (!views) return view || 'side';
    if (view && views[view]) return view;
    if (views.side) return 'side';
    return this.character.defaultView || Object.keys(views)[0] || 'side';
  }

  /**
   * 切換角色視角；若視角不存在則退回 side。
   * 切換視角後同名動作接著播（格數重新從 0 開始）；若該動作在該視角不存在則退回 idle。
   * @param {string} view 視角名稱（如 'side'、'front'、'back'）
   */
  setView(view) {
    const targetView = this._resolveView(view);
    const viewChanged = this.view !== targetView || this._requestedView !== view;
    this._requestedView = view;
    this.view = targetView;

    if (viewChanged) {
      this.play(this.action || 'idle', { restart: true });
    } else {
      this.flipped = this.shouldFlip();
    }
  }

  /**
   * 目前視角資料
   */
  get viewData() {
    return this.character?.views?.[this.view] || this.character;
  }

  /**
   * 目前動作的完整資料（含 meta 與 image）
   */
  get actionData() {
    return this.viewData?.actions?.[this.action] || null;
  }

  /**
   * 目前動作的 meta.json 物件
   */
  get meta() {
    return this.actionData?.meta || null;
  }

  /**
   * 目前動作的圖片物件
   */
  get image() {
    return this.actionData?.image || null;
  }

  /**
   * 判斷目前朝向是否需要以 anchor.x 為軸水平翻轉
   * 規則：朝向與 meta.facing 不同，且該視角的 mirror 有對應關係時才翻轉
   */
  shouldFlip() {
    const meta = this.meta;
    if (!meta) return false;

    const metaFacing = meta.facing || 'right';
    if (this.facing === metaFacing) return false;

    const mirror = this.viewData?.mirror || {};
    return Boolean(
      mirror[this.facing] === metaFacing || mirror[metaFacing] === this.facing
    );
  }

  /**
   * 切換或重播指定動作；若動作不存在則退回 idle
   * @param {string} action 動作名稱
   * @param {{ restart?: boolean }} [options]
   */
  play(action, { restart = false } = {}) {
    const actions = this.viewData?.actions || {};
    const order = this.viewData?.actionOrder || Object.keys(actions);

    let targetAction = action;
    if (!actions[targetAction]) {
      targetAction = actions.idle ? 'idle' : order[0] || '';
    }

    if (this.action === targetAction && !restart) {
      this.flipped = this.shouldFlip();
      return;
    }

    this.action = targetAction;
    this.frame = 0;
    this.timer = 0;
    this.finished = false;
    this.flipped = this.shouldFlip();
  }

  /**
   * 依經過秒數 dt 更新動畫格數（與畫面更新率無關）
   * @param {number} dt 經過時間（秒）
   */
  update(dt) {
    this.flipped = this.shouldFlip();
    const meta = this.meta;
    if (!meta || dt <= 0 || this.finished) return;

    const fps = meta.fps > 0 ? meta.fps : 12;
    const frameDuration = 1 / fps;
    const totalFrames = Math.max(1, meta.frames || 1);
    const isLoop = meta.loop !== false;

    this.timer += dt;
    while (this.timer >= frameDuration) {
      this.timer -= frameDuration;
      if (isLoop) {
        this.frame = (this.frame + 1) % totalFrames;
      } else if (this.frame < totalFrames - 1) {
        this.frame += 1;
      } else {
        // 非循環動作播完後停在最後一格
        this.frame = totalFrames - 1;
        this.timer = 0;
        this.finished = true;
        break;
      }
    }
  }

  /**
   * 單步前後移動一格（供調試模式「逐格」檢視使用）
   * @param {number} delta +1 往後一格，-1 往前一格
   */
  stepFrame(delta) {
    const meta = this.meta;
    if (!meta) return;
    const totalFrames = Math.max(1, meta.frames || 1);
    this.frame = ((this.frame + delta) % totalFrames + totalFrames) % totalFrames;
    this.timer = 0;
    this.finished = false;
  }

  /**
   * 計算目前 bbox 在畫面上的座標與尺寸（考慮縮放與水平翻轉）
   * @param {number} [camX=0] 相機 X 座標
   * @param {number} [camY=0] 相機 Y 座標
   */
  getScreenBBox(camX = 0, camY = 0) {
    const meta = this.meta;
    if (!meta || !meta.bbox) return null;

    const fw = meta.frameW || 256;
    const fh = meta.frameH || 256;
    const ax = meta.anchor?.x ?? fw / 2;
    const ay = meta.anchor?.y ?? fh;
    const { x: bx, y: by, w: bw, h: bh } = meta.bbox;

    const screenX = this.x - camX;
    const screenY = this.y - camY;
    const flip = this.shouldFlip();

    const offsetX = flip ? ax - (bx + bw) : bx - ax;
    const offsetY = by - ay;

    return {
      x: screenX + offsetX * this.scale,
      y: screenY + offsetY * this.scale,
      w: bw * this.scale,
      h: bh * this.scale,
    };
  }

  /**
   * 將目前動作格繪製到 Canvas 上，讓 anchor 對齊 (this.x - camX, this.y - camY)
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} [camX=0] 相機水平偏移
   * @param {number} [camY=0] 相機垂直偏移
   */
  draw(ctx, camX = 0, camY = 0) {
    const data = this.actionData;
    if (!data || !data.image || !data.meta) return;

    const { meta, image } = data;
    const cols = Math.max(1, meta.cols || meta.frames || 1);
    const totalFrames = Math.max(1, meta.frames || 1);
    const fw = meta.frameW;
    const fh = meta.frameH;

    const safeFrame = Math.max(0, Math.min(totalFrames - 1, this.frame));
    const col = safeFrame % cols;
    const row = Math.floor(safeFrame / cols);
    const sx = col * fw;
    const sy = row * fh;

    const ax = meta.anchor?.x ?? fw / 2;
    const ay = meta.anchor?.y ?? fh;
    const screenX = this.x - camX;
    const screenY = this.y - camY;
    const flip = this.shouldFlip();
    this.flipped = flip;

    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.scale(flip ? -this.scale : this.scale, this.scale);
    ctx.drawImage(image, sx, sy, fw, fh, -ax, -ay, fw, fh);
    ctx.restore();
  }
}
