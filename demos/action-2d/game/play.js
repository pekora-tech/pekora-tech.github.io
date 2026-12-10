// 試玩：角色波次戰（橫向卷軸）。素材全部讀 assets/，招式缺素材時按鍵自動停用
// 判定：攻擊在動作的「出手區間」（佔總格數的比例）內，從錨點往面向延伸 reach，與敵人身體區間重疊即命中
import { ASSET_BASE } from './paths.js';
import { loadCharacter, Sprite } from './player.js';
import { createAudio } from './audio.js';

const W = 1280, H = 720, GROUND = 610, WORLD = 3600, DT = 1 / 60;
const P_SCALE = 1.15, G_SCALE = 1.3;

// 主角表：選 Mira 時數值與原本 PLAYER、MOVES 完全相同
const HEROES = {
  mira: {
    name: 'Mira', role: '劍士', desc: '存活力強、穩定輸出：防禦、後跳、二段跳、大招',
    hp: 100, speed: 230, runSpeed: 420, bodyHalf: 26, invuln: 0.9, attackSpeed: 1.25, hitCancel: 0.4,
    moves: {
      attack:   { key: 'j', name: '突刺', dmg: 12, window: [0.2, 0.5], reach: 1.0, knock: 160, meter: 9 },
      slash_v:  { key: 'k', name: '縱砍', dmg: 18, window: [0.3, 0.46], reach: 0.9, knock: 90, meter: 11 },
      slash_h:  { key: 'l', name: '橫砍', dmg: 14, window: [0.18, 0.4], reach: 0.95, knock: 240, meter: 9, back: 0.45 },
      charge:   { key: 'i', name: '蓄力', dmg: 34, window: [0.47, 0.62], reach: 1.05, knock: 360, meter: 14, shake: 10 },
      ultimate: { key: 'o', name: '大招', dmg: 16, window: [0.13, 0.55], reach: 1.5, knock: 220, meter: 0, cost: 100, rehit: 0.16, shake: 14, back: 0.45 },
    },
  },
  ren: {
    name: 'Ren', role: '武士', desc: '閃現貼身、居合一擊：傷害高，但血少、不能防禦。換招接連段有連携加成',
    hp: 60, dmgTakenMult: 1.5, speed: 250, runSpeed: 480, bodyHalf: 24, invuln: 0.7, attackSpeed: 1.25, hitCancel: 0.35,
    moves: {
      iai:      { key: 'j', name: '居合', dmg: 26, window: [0.16, 0.32], reach: 1.1, knock: 200, meter: 5, shake: 8 },
      combo:    { key: 'k', name: '連斬', dmg: 13, window: [0.09, 0.47], reach: 1.0, knock: 110, meter: 3, rehit: 0.28 },
      tsubame:  { key: 'i', name: '燕返', dmg: 16, window: [0.18, 0.46], reach: 1.0, knock: 40, meter: 4, rehit: 0.2, stun: 0.6 },
      tsuki:    { key: 'u', name: '突き', dmg: 24, window: [0.22, 0.48], reach: 1.15, knock: 320, meter: 5 },
      ultimate: { key: 'o', name: '一閃', dmg: 5, window: [0.08, 0.45], reach: 1.2, knock: 0, meter: 0, cost: 100, rehit: 0.12, back: 0.3,
                  sheathAt: 0.66, finisher: 38, finisherRange: 700 },
    },
  },
};

let PLAYER = HEROES.mira;
let MOVES = PLAYER.moves;

// 閃現規格（Ren 專屬）
const DASH = { key: 'l', range: 560, gap: 110, noTarget: 260, move: [0.23, 0.30], cd: 1.8, rate: 1.3, bonusTime: 0.6, bonusMult: 1.5 };

// 魔像基本規格（碰撞與判定框）
const GOLEM = { speed: 70, reach: 0.92, window: [0.45, 0.62], bodyHalf: 52 };

// 敵人種類（守衛 AI）：bodyPx＝畫面上的身體半寬；hp/dmg/cd 是乘在波次設定上的倍率
//   golem 魔像：慢、硬、近戰重擊（原本的數值）
//   wolf  獵犬：快、血少、撲咬會往前衝一段（lunge），逼玩家抓時機
//   eye   魔眼：浮空、保持距離、射出屬性彈（可跳開、防禦或用攻擊打掉）
const ENEMY_TYPES = {
  golem: { id: 'golem', name: '魔像', scale: G_SCALE, speed: GOLEM.speed, reach: GOLEM.reach, window: GOLEM.window, bodyPx: GOLEM.bodyHalf * G_SCALE, hp: 1, dmg: 1, cd: 1, voiceRate: 1 },
  wolf:  { id: 'wolf', name: '獵犬', scale: 0.8, speed: 220, reach: 1.0, window: [0.25, 0.62], bodyPx: 80, hp: 0.6, dmg: 0.8, cd: 0.75, voiceRate: 1.7, lunge: true },
  eye:   { id: 'eye', name: '魔眼', scale: 0.45, speed: 95, reach: 0, window: [0.5, 0.62], bodyPx: 50, hp: 0.5, dmg: 0.7, cd: 1.35, voiceRate: 0, hover: 150, keep: [330, 470], shot: { speed: 430, life: 2.2, r: 18 } },
};
// 各關卡的敵人種類權重（第 2 波起，非精英、非頭目）
const ENEMY_MIX = {
  forest:  { golem: 3, wolf: 3, eye: 1 },
  ruins:   { golem: 3, wolf: 1, eye: 3 },
  volcano: { golem: 3, wolf: 2, eye: 2 },
};

// 難度曲線（前 6 波固定，之後依公式漸增）
const WAVE_CONFIG = [
  null,
  { count: 2, hp: 40, dmg: 6, cd: [2.2, 3.4] }, // 第 1 波
  { count: 2, hp: 50, dmg: 8, cd: [1.8, 3.0] }, // 第 2 波
  { count: 3, hp: 65, dmg: 10, cd: [1.5, 2.6] }, // 第 3 波
  { count: 3, hp: 80, dmg: 12, cd: [1.3, 2.2] }, // 第 4 波
  { count: 4, hp: 95, dmg: 14, cd: [1.1, 2.0] }, // 第 5 波
  { count: 4, hp: 110, dmg: 16, cd: [1.0, 1.8] }, // 第 6 波
];

function getWaveConfig(wave) {
  if (wave < WAVE_CONFIG.length) return WAVE_CONFIG[wave];
  return {
    count: Math.min(5, 4 + Math.floor((wave - 6) / 2)),
    hp: 110 + (wave - 6) * 15,
    dmg: 16 + (wave - 6) * 2,
    cd: [Math.max(0.8, 1.0 - (wave - 6) * 0.05), Math.max(1.4, 1.8 - (wave - 6) * 0.05)],
  };
}

// 主角離世界邊緣的最小距離
const PLAYER_EDGE = 90;
// 背景音樂音量（動作與打擊音效是 1）
const BGM_VOL = 0.35;
const JUMP = { v1: 900, v2: 820, gravity: 2600, airSpeed: 210, dodgeHeight: 60 };

// 道具規格
const ITEMS = {
  heal_s:  { id: 'heal_s',  name: '小補血', weight: 40, hp: 20 },
  heal_l:  { id: 'heal_l',  name: '大補血', weight: 8,  hp: 45 },
  energy:  { id: 'energy',  name: '能量球', weight: 20, meter: 30 },
  berserk: { id: 'berserk', name: '狂暴',   weight: 10, duration: 10, dmgMult: 1.5 },
  haste:   { id: 'haste',   name: '疾風',   weight: 10, duration: 10, speedMult: 1.3, animMult: 1.2 },
  shield:  { id: 'shield',  name: '護盾',   weight: 12, duration: 20 },
};
const DROP = { chance: 0.45 };

// 屬性：水剋火、火剋風、風剋雷、雷剋水（循環相剋）
// 主角屬性來源：撿屬性珠（Lv1）；無屬性或同屬性時用重招打中屬性魔像 → 奪取（Lv2，特效與加成更大）
const ELEMENTS = {
  fire:    { id: 'fire',    name: '火', color: '#ff7a2f', beats: 'wind',
             tint: 'sepia(0.85) saturate(3.2) hue-rotate(-28deg) brightness(0.95)' },
  water:   { id: 'water',   name: '水', color: '#3fb5ff', beats: 'fire',
             tint: 'sepia(0.85) saturate(3) hue-rotate(160deg) brightness(0.95)' },
  thunder: { id: 'thunder', name: '雷', color: '#ffe14a', beats: 'water',
             tint: 'sepia(0.85) saturate(2.6) hue-rotate(225deg) brightness(1.05)' },
  wind:    { id: 'wind',    name: '風', color: '#7dffb0', beats: 'thunder',
             tint: 'sepia(0.85) saturate(2.6) hue-rotate(75deg) brightness(1.05)' },
};
const ELEM = {
  duration: [0, 20, 25],      // 各等級持續秒數
  dmgMult: [1, 1.2, 1.4],     // 打無屬性魔像
  weakMult: [1, 1.8, 2.3],    // 剋制（弱點）
  resistMult: 0.5,            // 被剋或同屬性
  enemyChance: 0.45,          // 第 2 波起每隻魔像帶屬性的機率（精英必帶）
  stageWeights: {             // 各關卡魔像屬性權重：火山多火、森林多風…
    forest:  { wind: 4, water: 2, thunder: 2, fire: 1 },
    ruins:   { thunder: 4, wind: 2, water: 2, fire: 1 },
    volcano: { fire: 5, thunder: 2, wind: 1, water: 1 },
  },
  burn: { tick: 0.5, dmg: [0, 3, 5], time: [0, 2.5, 3.5] },  // 火：燃燒
  slow: { time: [0, 2.5, 3.5], mult: 0.45 },                  // 水：減速、出拳變慢
  chain: { range: 380, ratio: [0, 0.45, 0.7], stun: 0.3 },     // 雷：連鎖到附近的魔像
  knock: [1, 1.7, 2.2],                                        // 風：擊退倍率
  absorbMinDmg: 24,           // 重招門檻（招式基礎傷害）；大招一律算
};
const ELEMENT_IDS = Object.keys(ELEMENTS);

// 樓層頭目（守衛長）：每 3 波的最後一波。身上有汙染護盾，只有剋制牠的屬性打得破（docs/SETTING.md）
const BOSS = {
  element: { forest: 'wind', ruins: 'thunder', volcano: 'fire' }, // 各層頭目屬性＝該層主屬性
  scale: 1.65, hpMult: 8, dmgMult: 1.4, cdMult: 1.3,
  shield: [120, 30],           // 護盾量＝120 + 30 ×（樓層 − 1）
  counterShieldMult: 1.5,      // 剋制屬性打護盾 ×1.5
  chip: 1,                     // 其他攻擊每下只削 1（卡關時的保底）
  breakStun: 2.2,              // 破盾後硬直秒數
  brokenDmgMult: 1.3,          // 破盾後受到傷害 ×1.3
  knockMult: 0.25,
  keyRespawn: 7,               // 鑰匙守衛（帶剋制屬性）死掉、主角又沒有剋制屬性時，幾秒後補一隻
};
const counterOf = (el) => ELEMENT_IDS.find((id) => ELEMENTS[id].beats === el);
const floorOf = (wave) => Math.ceil(Math.max(1, wave) / 3);
const isBossWave = (wave) => wave > 0 && wave % 3 === 0;
for (const id of ELEMENT_IDS) ITEMS[`orb_${id}`] = { id: `orb_${id}`, name: `${ELEMENTS[id].name}之珠`, weight: 5, element: id };
const vfxImages = {}; // vfxImages[屬性][burst|slash|orb] = Image（屬性含 neutral＝無屬性打擊）

// 波次事件規格
const EVENTS = {
  none: 45,
  elite: 20,
  golden: 15,
  rockfall: 20,
};

// 祝福規格（同 id 可重複堆疊）
const BLESSINGS = {
  vigor: { id: 'vigor', name: '強韌', desc: '最大血量 +20%（並補上增加的量）' },
  edge:  { id: 'edge',  name: '利刃', desc: '造成傷害 +15%' },
  swift: { id: 'swift', name: '迅捷', desc: '移動 +12%、動畫播放倍率 +10%' },
  vamp:  { id: 'vamp',  name: '吸血', desc: '每打倒一隻魔像回 4 HP' },
  lucky: { id: 'lucky', name: '幸運', desc: '掉落機率 ×1.5、寶箱機率 +15%' },
  focus: { id: 'focus', name: '專注', desc: '能量獲得 +40%' },
  flash: { id: 'flash', name: '迅影', desc: '閃現冷卻 −30%', heroCond: (ch) => has(ch, 'dash') },
  aegis: { id: 'aegis', name: '鐵壁', desc: '防禦成功回 3 HP', heroCond: (ch) => has(ch, 'guard') },
};

// 關卡與視差背景規格
const STAGE_ORDER = ['forest', 'ruins', 'volcano'];
let STAGE_DATA = {
  forest: {
    id: 'forest', name: '幽暗森林', ground: ['#2f3d2a', '#10160f'], midHeight: 300, particles: 'fireflies',
    far: { file: 'forest/far.jpg', w: 1376, h: 642 }, mid: { file: 'forest/mid.png', w: 1856, h: 392 },
  },
  ruins: {
    id: 'ruins', name: '古代遺跡', ground: ['#8a7650', '#3c3122'], midHeight: 290, particles: 'dust',
    far: { file: 'ruins/far.jpg', w: 1856, h: 583 }, mid: { file: 'ruins/mid.png', w: 1856, h: 369 },
  },
  volcano: {
    id: 'volcano', name: '熔岩火山', ground: ['#2a1612', '#0c0605'], midHeight: 240, particles: 'embers',
    far: { file: 'volcano/far.jpg', w: 1856, h: 568 }, mid: { file: 'volcano/mid.png', w: 1376, h: 397 },
  },
};
const stageImages = {};

function stageIndexForWave(wave) {
  const order = STAGE_ORDER.length > 0 ? STAGE_ORDER : ['forest', 'ruins', 'volcano'];
  return Math.floor((Math.max(1, wave) - 1) / 3) % order.length;
}

function setStage(i) {
  let stageId = null;
  if (typeof i === 'number') {
    const idx = ((i % STAGE_ORDER.length) + STAGE_ORDER.length) % STAGE_ORDER.length;
    stageId = STAGE_ORDER[idx];
  } else if (typeof i === 'string') {
    stageId = i;
  }
  if (stageId && STAGE_DATA[stageId]) {
    g.stage = stageId;
    initStageParticles(stageId);
  }
}

// 關卡環境裝飾粒子規格
const STAGE_PARTICLE_CONFIG = {
  fireflies: {
    count: 25,
    colors: ['#bef264', '#a3e635', '#fef08a'],
  },
  dust: {
    count: 40,
    color: 'rgba(245, 230, 180, 0.55)',
  },
  embers: {
    count: 35,
    colors: ['#ff4500', '#ff6b35', '#f97316', '#ffa07a'],
  },
};

let currentParticles = [];
let currentParticleStage = null;

function initStageParticles(stageId) {
  currentParticleStage = stageId;
  currentParticles = [];
  const type = STAGE_DATA[stageId]?.particles;
  if (!type) return;

  if (type === 'fireflies') {
    const cfg = STAGE_PARTICLE_CONFIG.fireflies;
    for (let i = 0; i < cfg.count; i++) {
      currentParticles.push({
        baseX: Math.random() * W,
        baseY: 100 + Math.random() * (GROUND - 180),
        r: 1.5 + Math.random() * 1.5,
        color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
        blinkSpeed: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
        driftSpeedX: 0.8 + Math.random() * 1.2,
        driftSpeedY: 0.6 + Math.random() * 1.0,
        driftAmpX: 15 + Math.random() * 25,
        driftAmpY: 10 + Math.random() * 20,
      });
    }
  } else if (type === 'dust') {
    const cfg = STAGE_PARTICLE_CONFIG.dust;
    for (let i = 0; i < cfg.count; i++) {
      currentParticles.push({
        x: Math.random() * W,
        y: 80 + Math.random() * (GROUND - 120),
        r: 1.0 + Math.random() * 1.5,
        vx: -(20 + Math.random() * 30),
        waveSpeed: 1.0 + Math.random() * 2.0,
        waveAmp: 6 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + Math.random() * 0.4,
      });
    }
  } else if (type === 'embers') {
    const cfg = STAGE_PARTICLE_CONFIG.embers;
    for (let i = 0; i < cfg.count; i++) {
      currentParticles.push({
        x: Math.random() * W,
        y: GROUND - Math.random() * 500,
        r: 1.5 + Math.random() * 2.0,
        vy: -(45 + Math.random() * 60),
        swaySpeed: 2.0 + Math.random() * 3.0,
        swayAmp: 12 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
        life: Math.random(),
        maxLife: 3.5 + Math.random() * 2.5,
      });
    }
  }
}

function updateStageParticles(dt) {
  if (currentParticleStage !== g.stage) {
    initStageParticles(g.stage);
  }
  const type = STAGE_DATA[g.stage]?.particles;
  if (!type) return;

  if (type === 'dust') {
    for (const p of currentParticles) {
      p.x += p.vx * dt;
      if (p.x < -10) {
        p.x = W + 10;
        p.y = 80 + Math.random() * (GROUND - 120);
      }
    }
  } else if (type === 'embers') {
    for (const p of currentParticles) {
      p.y += p.vy * dt;
      p.life += dt / p.maxLife;
      if (p.y < 40 || p.life >= 1) {
        p.x = Math.random() * W;
        p.y = GROUND - 10 - Math.random() * 30;
        p.life = 0;
        p.maxLife = 3.5 + Math.random() * 2.5;
        p.vy = -(45 + Math.random() * 60);
      }
    }
  }
}

function drawStageParticles() {
  const type = STAGE_DATA[g.stage]?.particles;
  if (!type || currentParticles.length === 0) return;

  ctx.save();
  if (type === 'fireflies') {
    for (const p of currentParticles) {
      const offsetX = Math.sin(g.time * p.driftSpeedX + p.phase) * p.driftAmpX;
      const offsetY = Math.cos(g.time * p.driftSpeedY + p.phase) * p.driftAmpY;
      const rawX = p.baseX + offsetX - g.camX * 0.6;
      const sx = ((rawX % W) + W) % W;
      const sy = p.baseY + offsetY;
      const alpha = 0.25 + 0.75 * Math.max(0, Math.sin(g.time * p.blinkSpeed + p.phase));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (type === 'dust') {
    ctx.fillStyle = STAGE_PARTICLE_CONFIG.dust.color;
    for (const p of currentParticles) {
      const sy = p.y + Math.sin(g.time * p.waveSpeed + p.phase) * p.waveAmp;
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, sy, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (type === 'embers') {
    const heatAlpha = 0.08 + 0.04 * Math.sin(g.time * 2.5);
    const heatGrad = ctx.createLinearGradient(0, 0, 0, 260);
    heatGrad.addColorStop(0, `rgba(255, 60, 20, ${heatAlpha})`);
    heatGrad.addColorStop(1, 'rgba(255, 60, 20, 0)');
    ctx.fillStyle = heatGrad;
    ctx.fillRect(0, 0, W, 260);

    for (const p of currentParticles) {
      const sx = p.x + Math.sin(g.time * p.swaySpeed + p.phase) * p.swayAmp;
      const alpha = Math.max(0, 1 - p.life);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(sx, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawParallaxLayer(img, targetH, targetBottomY, parallaxFactor) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return;
  const H_tile = targetH;
  const scale = H_tile / img.naturalHeight;
  const W_tile = img.naturalWidth * scale;
  const topY = targetBottomY - H_tile;
  const X_offset = -(g.camX * parallaxFactor);

  const kMin = Math.floor(-X_offset / W_tile) - 1;
  const kMax = Math.ceil((W - X_offset) / W_tile) + 1;

  for (let k = kMin; k <= kMax; k++) {
    const sx = X_offset + k * W_tile;
    const isFlipped = ((k % 2) + 2) % 2 === 1;
    const drawW = W_tile + 1;

    if (isFlipped) {
      ctx.save();
      ctx.translate(sx + W_tile, topY);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, drawW, H_tile);
      ctx.restore();
    } else {
      ctx.drawImage(img, sx, topY, drawW, H_tile);
    }
  }
}

// 可重現的亂數（mulberry32）
function mulberry32(seed) {
  let s = seed >>> 0;
  return function() {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let prng = null, elemPrng = null;
function resetRng() {
  const sp = new URLSearchParams(location.search).get('seed');
  if (sp !== null && !isNaN(Number(sp))) {
    prng = mulberry32(Number(sp) >>> 0);
    elemPrng = mulberry32((Number(sp) ^ 0x9e3779b9) >>> 0); // 魔像屬性用獨立的亂數流，不打亂掉落與事件的順序
  } else {
    prng = null; elemPrng = null;
  }
}
function elemRng() {
  return elemPrng ? elemPrng() : Math.random();
}
resetRng();

function rng() {
  return prng ? prng() : Math.random();
}

function pickWeighted(table, rand01 = rng) {
  let total = 0;
  for (const k in table) total += table[k];
  if (total <= 0) return null;
  let r = rand01() * total;
  for (const k in table) {
    if (r < table[k]) return k;
    r -= table[k];
  }
  return Object.keys(table)[Object.keys(table).length - 1];
}

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

const keys = new Set();
const pressed = new Set(); // 本步剛按下的鍵（只算一次）
let hero, heroId = 'mira';
const heroChars = {};
let golemChar;
const enemyChars = {}; // enemyChars[種類] = loadCharacter 的結果（缺素材的種類不會出現）
let shadowSprite = null;
const titleSprites = {};
let nextEnemyId = 1;

const initialMuted = params.has('mute') || (() => {
  try { return localStorage.getItem('mira-play-muted') === 'true'; } catch { return false; }
})();
const audio = createAudio({ getTime: () => g.time, initialMuted });

const g = {
  phase: 'loading', time: 0, camX: 0, shake: 0, hitStop: 0, paused: false, debug: params.has('debug'),
  audio,
  wave: 0, waveTimer: 1.0, score: 0, combo: 0, comboTimer: 0, bestCombo: 0,
  player: null, enemies: [], fx: [], texts: [], pickups: [], dashShadows: [], banner: null, error: null,
  vfx: [], bolts: [], elemFlash: null, vfxReady: {}, shots: [],
  chests: [], rocks: [], waveEvent: 'none', forcedEvent: null, blessOptions: [], blessSelect: 0, rockTimer: 0,
  rootShift: { backstep: { shift: 0, landFrame: 0 }, dashCx: [] },
  jumpInfo: null,
  stage: 'forest', stageFade: 0, stageTransition: null, bgReady: { forest: false, ruins: false, volcano: false },
  stats: {
    pickupsSpawned: 0, backsteps: 0, dodges: 0, guardBlocks: 0, jumps: 0, doubleJumps: 0, airDodges: 0,
    dashes: 0, dashIai: 0, issen: 0, chains: 0,
    chests: 0,
    events: { none: 0, elite: 0, golden: 0, rockfall: 0 },
    itemsPicked: { heal_s: 0, heal_l: 0, energy: 0, berserk: 0, haste: 0, shield: 0 },
    stages: 1,
    weakHits: 0, resistHits: 0, absorbs: 0, chainHits: 0, burnDmg: 0,
  },
  kills: 0,
  waveCleared: false,
  isNewRecord: false,
  dashTarget: null,
  slowmo: 0,
  flashScreen: 0,
};
window.game = g; // 給自動驗收用
g.ITEMS = ITEMS;
g.DROP = DROP;
g.EVENTS = EVENTS;
g.BLESSINGS = BLESSINGS;
g.rng = rng;
g.resetRng = resetRng;
g.pickWeighted = pickWeighted;
g.setStage = setStage;
g.ELEMENTS = ELEMENTS;
g.ELEM = ELEM;
g.setElement = (id, lv = 1) => { if (g.player) setPlayerElement(g.player, id, lv); };
g.setEnemyElement = (i, id) => { const e = g.enemies[i]; if (e) e.element = id || null; };
g.stageIndexForWave = stageIndexForWave;

Object.defineProperty(g, 'stageIndex', {
  get: () => {
    const idx = STAGE_ORDER.indexOf(g.stage);
    return idx >= 0 ? idx : 0;
  },
  set: (idx) => {
    setStage(idx);
  },
  configurable: true,
  enumerable: true,
});

Object.defineProperty(g, 'hero', {
  get: () => heroId,
  configurable: true,
  enumerable: true,
});

function selectHero(id) {
  if (!HEROES[id] || !heroChars[id]) return;
  heroId = id;
  hero = heroChars[id];
  PLAYER = HEROES[id];
  MOVES = PLAYER.moves;
  if (has(hero, 'backstep')) {
    g.rootShift.backstep = computeActionShift(hero, 'backstep');
  } else {
    g.rootShift.backstep = { shift: 0, landFrame: 0 };
  }
  if (has(hero, 'dash')) {
    g.rootShift.dashCx = computeActionCentroidsX(hero, 'dash');
  } else {
    g.rootShift.dashCx = [];
  }
  initJumpInfo();
  shadowSprite = new Sprite(hero, { scale: P_SCALE });
  try {
    localStorage.setItem('play-hero', id);
  } catch {}
  if (g.phase === 'title') {
    g.player = newPlayer();
  }
}

g.selectHero = (id) => {
  if (g.phase === 'title' && heroChars[id]) {
    selectHero(id);
  }
};

let unlockedAudio = false;
function onFirstGesture() {
  if (!unlockedAudio) {
    unlockedAudio = true;
    g.audio?.unlock();
  }
}
addEventListener('keydown', onFirstGesture, { once: true });
addEventListener('pointerdown', onFirstGesture, { once: true });

const actionsWithSfx = new Set();

const GOLEM_VOICE_VOL = 0.9;
function golemVoice(e, name) {
  if (!g.golemVoices?.has(name)) return;
  const rate = e?.T?.voiceRate ?? 1;
  if (!rate) return;
  g.golemVoiceAt ||= {};
  if (g.time - (g.golemVoiceAt[name] ?? -9) < 0.25) return;
  g.golemVoiceAt[name] = g.time;
  const { pan, vol } = e ? getGolemAudioProps(e, GOLEM_VOICE_VOL / 0.8) : { pan: 0, vol: GOLEM_VOICE_VOL };
  g.audio?.play(`golem-voice/${name}`, { pan, vol, rate });
}

function getGolemAudioProps(e, baseVol = 1.0) {
  const p = g.player;
  const screenX = e.s.x - g.camX;
  const pan = clamp((screenX - 640) / 640, -1, 1);
  const dist = p ? Math.abs(e.s.x - p.s.x) : 0;
  let factor = 1.0;
  if (dist <= 100) {
    factor = 1.0;
  } else if (dist >= 800) {
    factor = 0.2;
  } else {
    factor = 1.0 - ((dist - 100) / 700) * 0.8;
  }
  const vol = factor * 0.8 * baseVol;
  return { pan, vol };
}

function stopPlayerActionSound(p) {
  if (p?.actionHandle) {
    g.audio?.stop(p.actionHandle);
    p.actionHandle = null;
  }
}

function stopPlayerLoopSound(p) {
  if (p?.loopHandle) {
    g.audio?.stop(p.loopHandle);
    p.loopHandle = null;
    p.loopAction = null;
  }
}

function stopEnemySound(e) {
  if (e?.actionHandle) {
    g.audio?.stop(e.actionHandle);
    e.actionHandle = null;
  }
  if (e?.walkHandle) {
    g.audio?.stop(e.walkHandle);
    e.walkHandle = null;
    e.walkActive = false;
  }
}

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const has = (ch, a) => Boolean(ch?.views?.side?.actions?.[a]);
const progress = (s) => (s.meta ? s.frame / Math.max(1, s.meta.frames - 1) : 1);
// 動作 bbox 前緣到錨點的距離（世界座標）
const frontReach = (s) => { const m = s.meta; return m ? (m.bbox.x + m.bbox.w - m.anchor.x) * s.scale : 0; };

// 離屏量測動作每一格不透明像素（alpha > 32）重心 x
function computeActionCentroidsX(ch, actionName) {
  const act = ch?.views?.side?.actions?.[actionName];
  if (!act || !act.image || !act.meta) return [];
  const { meta, image } = act;
  const cols = Math.max(1, meta.cols || meta.frames || 1);
  const totalFrames = Math.max(1, meta.frames || 1);
  if (totalFrames <= 0) return [];
  const fw = meta.frameW;
  const fh = meta.frameH;

  const offscreen = document.createElement('canvas');
  offscreen.width = fw;
  offscreen.height = fh;
  const octx = offscreen.getContext('2d', { willReadFrequently: true });

  const centroids = [];
  for (let f = 0; f < totalFrames; f++) {
    const col = f % cols;
    const row = Math.floor(f / cols);
    const sx = col * fw;
    const sy = row * fh;
    octx.clearRect(0, 0, fw, fh);
    octx.drawImage(image, sx, sy, fw, fh, 0, 0, fw, fh);
    const data = octx.getImageData(0, 0, fw, fh).data;
    let sumX = 0, count = 0;
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const a = data[(y * fw + x) * 4 + 3];
        if (a > 32) {
          sumX += x;
          count++;
        }
      }
    }
    centroids.push(count > 0 ? sumX / count : fw / 2);
  }
  return centroids;
}

// 離屏計算動作每一格不透明像素（alpha > 32）重心 x，找出最靠後（x 最小）的落地格
function computeActionShift(ch, actionName) {
  const centroids = computeActionCentroidsX(ch, actionName);
  if (centroids.length <= 1) return { shift: 0, landFrame: 0 };
  const firstCentroidX = centroids[0];
  let minCentroidX = firstCentroidX;
  let landFrame = 0;
  for (let f = 1; f < centroids.length; f++) {
    const cx = centroids[f];
    if (cx < minCentroidX) {
      minCentroidX = cx;
      landFrame = f;
    }
  }

  const shift = minCentroidX - firstCentroidX;
  return { shift, landFrame };
}

function getBackstepShift() {
  if ((!g.rootShift?.backstep || !g.rootShift.backstep.landFrame) && has(hero, 'backstep')) {
    g.rootShift.backstep = computeActionShift(hero, 'backstep');
  }
  return g.rootShift?.backstep || { shift: 0, landFrame: 0 };
}

// 離屏量測動作每一格不透明像素（alpha > 32）外框：最低點 bottom（y）、中心點 cy
function analyzeActionFrames(act) {
  if (!act || !act.image || !act.meta) return null;
  const { meta, image } = act;
  const cols = Math.max(1, meta.cols || meta.frames || 1);
  const totalFrames = Math.max(1, meta.frames || 1);
  const fw = meta.frameW;
  const fh = meta.frameH;

  const offscreen = document.createElement('canvas');
  offscreen.width = fw;
  offscreen.height = fh;
  const octx = offscreen.getContext('2d', { willReadFrequently: true });

  const frames = [];
  for (let f = 0; f < totalFrames; f++) {
    const col = f % cols;
    const row = Math.floor(f / cols);
    const sx = col * fw;
    const sy = row * fh;
    octx.clearRect(0, 0, fw, fh);
    octx.drawImage(image, sx, sy, fw, fh, 0, 0, fw, fh);
    const data = octx.getImageData(0, 0, fw, fh).data;

    let minY = fh, maxY = -1;
    for (let y = 0; y < fh; y++) {
      for (let x = 0; x < fw; x++) {
        const a = data[(y * fw + x) * 4 + 3];
        if (a > 32) {
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxY === -1) {
      minY = 0;
      maxY = fh - 1;
    }
    const bottom = maxY;
    const cy = (minY + maxY) / 2;
    frames.push({ bottom, cy, minY, maxY });
  }
  return frames;
}

// jump 分段：以第 0 格 bottom 為地面，比地面高 10 px 以上為空中格；前半 rise、後半 fall；空中格後為 land
function segmentJump(frames) {
  const fallback = {
    groundBottom: frames?.[0]?.bottom ?? 292,
    frames: frames || [],
    rise: [5, 6, 7],
    fall: [8, 9, 10],
    land: [11, 12, 13, 14, 15],
  };
  if (!frames || frames.length < 12) return fallback;

  const groundBottom = frames[0].bottom;
  const runs = [];
  let currentRun = null;
  for (let i = 0; i < frames.length; i++) {
    if (groundBottom - frames[i].bottom >= 10) {
      if (!currentRun) currentRun = { start: i, end: i };
      else currentRun.end = i;
    } else {
      if (currentRun) {
        runs.push(currentRun);
        currentRun = null;
      }
    }
  }
  if (currentRun) runs.push(currentRun);

  if (runs.length === 0) return fallback;

  runs.sort((a, b) => (b.end - b.start) - (a.end - a.start));
  const longest = runs[0];
  const airStart = longest.start;
  const airEnd = longest.end;
  const airLen = airEnd - airStart + 1;

  if (airLen < 2) return fallback;

  const half = Math.floor(airLen / 2);
  const rise = [];
  for (let i = airStart; i < airStart + half; i++) rise.push(i);
  const fall = [];
  for (let i = airStart + half; i <= airEnd; i++) fall.push(i);

  const rawLandEnd = frames.length - 1 - 2;
  const landEnd = Math.max(airEnd + 1, rawLandEnd);
  const land = [];
  for (let i = airEnd + 1; i <= landEnd; i++) land.push(i);

  return {
    groundBottom,
    frames,
    rise: rise.length ? rise : fallback.rise,
    fall: fall.length ? fall : fallback.fall,
    land: land.length ? land : fallback.land,
  };
}

// double_jump 分段：找空中格當作 flip
function segmentDoubleJump(frames) {
  if (!frames || frames.length === 0) return null;
  const groundBottom = frames[0].bottom;
  const runs = [];
  let currentRun = null;
  for (let i = 0; i < frames.length; i++) {
    if (groundBottom - frames[i].bottom >= 10) {
      if (!currentRun) currentRun = { start: i, end: i };
      else currentRun.end = i;
    } else {
      if (currentRun) {
        runs.push(currentRun);
        currentRun = null;
      }
    }
  }
  if (currentRun) runs.push(currentRun);

  const flip = [];
  if (runs.length > 0) {
    runs.sort((a, b) => (b.end - b.start) - (a.end - a.start));
    for (let i = runs[0].start; i <= runs[0].end; i++) flip.push(i);
  } else {
    for (let i = 0; i < frames.length; i++) flip.push(i);
  }

  return {
    frames,
    flip,
    firstCy: flip.length > 0 ? frames[flip[0]].cy : frames[0].cy,
  };
}

function initJumpInfo() {
  if (!hero || !has(hero, 'jump')) {
    g.jumpInfo = null;
    return;
  }
  const jumpFrames = analyzeActionFrames(hero?.views?.side?.actions?.jump);
  const djFrames = analyzeActionFrames(hero?.views?.side?.actions?.double_jump);
  const djbFrames = analyzeActionFrames(hero?.views?.side?.actions?.double_jump_back);
  g.jumpInfo = {
    jump: segmentJump(jumpFrames),
    double_jump: segmentDoubleJump(djFrames),
    double_jump_back: segmentDoubleJump(djbFrames),
  };
}

function getJumpInfo() {
  if (!g.jumpInfo && has(hero, 'jump')) initJumpInfo();
  return g.jumpInfo;
}

// 起跳或二段跳時依面向與按鍵決定跳躍方向與水平速度
function computeJumpDirection(facing) {
  const dir = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  const faceDir = (facing === 'right') ? 1 : -1;
  if (dir === 0) {
    return { dir: 'up', vx: 0 };
  }
  if (dir === faceDir) {
    return { dir: 'forward', vx: faceDir * JUMP.airSpeed };
  } else {
    return { dir: 'back', vx: -faceDir * (JUMP.airSpeed * 0.8) };
  }
}

// 抵銷素材中畫好的高度，繪製高度只由 p.z 決定
function computePlayerDrawY(p) {
  const info = getJumpInfo();
  const pz = p.z || 0;
  if (p.isFlipping && p.flipAction) {
    const dj = info?.[p.flipAction];
    const frameInfo = dj?.frames?.[p.s.frame];
    const cy = frameInfo?.cy ?? dj?.firstCy ?? 0;
    const firstCy = dj?.firstCy ?? cy;
    return GROUND - pz + (firstCy - cy) * P_SCALE;
  }
  if (p.state === 'air') {
    const j = info?.jump;
    const frameInfo = j?.frames?.[p.s.frame];
    const bottom = frameInfo?.bottom ?? j?.groundBottom ?? 0;
    const groundBottom = j?.groundBottom ?? bottom;
    return GROUND - pz + (groundBottom - bottom) * P_SCALE;
  }
  if (pz > 0) {
    return GROUND - pz;
  }
  return GROUND;
}

function getBestScore(id = heroId) {
  try {
    const key = id === 'ren' ? 'ren-play-best' : 'mira-play-best';
    return Number(localStorage.getItem(key)) || 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score, id = heroId) {
  try {
    const key = id === 'ren' ? 'ren-play-best' : 'mira-play-best';
    const current = getBestScore(id);
    if (score > current) {
      localStorage.setItem(key, String(score));
      return true;
    }
  } catch {}
  return false;
}

function getBlessingCount(id) {
  const p = g.player;
  if (!p || !p.blessings) return 0;
  let count = 0;
  for (const b of p.blessings) {
    if (b === id) count++;
  }
  return count;
}

function newPlayer() {
  const s = new Sprite(hero, { x: 400, y: GROUND, scale: P_SCALE, facing: 'right', action: 'idle' });
  return {
    s, hp: params.has('god') ? 1e9 : PLAYER.hp, maxHp: params.has('god') ? 1e9 : PLAYER.hp, meter: params.has('full') ? 100 : 0,
    prevMeter: params.has('full') ? 100 : 0,
    actionHandle: null,
    loopHandle: null,
    loopAction: null,
    state: 'free', move: null, hitSet: new Set(), rehitTimer: 0, invuln: 0, vx: 0, buffered: null,
    recentHits: [], // 連續受擊記錄 [時間戳]
    lastBackTap: -999,
    lastBackFacing: null,
    z: 0, vz: 0, airJumps: 0,
    jumpDir: 'up',
    landTimer: 0, fallTimer: 0, flipTimer: 0,
    isFlipping: false, flipAction: null,
    dashCd: 0,
    dashStartX: 400,
    dashEndX: 400,
    dashBonusReady: false,
    dashBonusTimer: 0,
    dashShadowTimer: 0,
    isDashIai: false,
    lastMove: null,
    chainTimer: 0,
    chainBonus: false,
    chainShown: false,
    sheathDone: false,
    buffs: { berserk: 0, haste: 0, shield: 0 },
    blessings: [],
    hasteShadowTimer: 0,
    element: null, elemLv: 0, elemTime: 0,
    level: 1, xp: 0,
  };
}

// 魔像屬性：第 1 波固定一隻火（教學：先奪取），第 2 波起依關卡權重
function rollEnemyElement(isElite) {
  if (g.wave < 2) return null;
  if (!isElite && elemRng() >= ELEM.enemyChance) return null;
  return pickWeighted(ELEM.stageWeights[g.stage] || ELEM.stageWeights.forest, elemRng);
}

function rollEnemyType(isElite) {
  if (isElite || g.wave < 2) return 'golem';
  const table = {};
  for (const [id, w] of Object.entries(ENEMY_MIX[g.stage] || ENEMY_MIX.forest)) if (enemyChars[id]) table[id] = w;
  return pickWeighted(table, elemRng) || 'golem';
}

function spawnGolem(side, cfg, isElite = false, element = undefined, type = undefined) {
  const p = g.player;
  type = type || rollEnemyType(isElite);
  if (!enemyChars[type]) type = 'golem';
  const T = ENEMY_TYPES[type];
  const x = clamp((p ? p.s.x : 400) + side * rand(620, 760), 80, WORLD - 80);
  const scale = isElite ? T.scale * 1.25 : T.scale;
  const s = new Sprite(enemyChars[type] || golemChar, { x, y: T.hover ? GROUND - T.hover : GROUND, scale, facing: side > 0 ? 'left' : 'right', action: 'idle' });
  const hp = Math.round((isElite ? cfg.hp * 2.5 : cfg.hp) * T.hp);
  const dmg = Math.round((isElite ? cfg.dmg * 1.3 : cfg.dmg) * T.dmg);
  if (type !== 'golem' && !g.seenTypes?.has(type)) {
    (g.seenTypes ||= new Set()).add(type);
    sysMsg(`新型守衛を確認：${T.name}`, '#7fdcff');
  }
  g.enemies.push({
    id: nextEnemyId++,
    s, hp, maxHp: hp, state: 'approach',
    cd: rand(0.6, cfg.cd[0]),
    vx: 0, flash: 0, stun: 0, struck: false, dead: 0,
    dmg, cdRange: cfg.cd.map((c) => c * T.cd),
    type, T,
    wanderTimer: 0, wanderDir: 0,
    actionHandle: null,
    walkHandle: null,
    walkActive: false,
    attackAudioPlayed: false,
    isElite,
    element: element === undefined ? rollEnemyElement(isElite) : element,
    burn: 0, burnLv: 0, burnTick: 0, slow: 0,
  });
}

// 守衛長：普通魔像放大、血 ×4、帶本層主屬性與汙染護盾
function spawnBoss(cfg) {
  const el = BOSS.element[g.stage] || 'fire';
  spawnGolem(1, cfg, false, el, 'golem');
  const e = g.enemies[g.enemies.length - 1];
  const floor = floorOf(g.wave);
  Object.assign(e, {
    isBoss: true, floor,
    hp: Math.round(cfg.hp * BOSS.hpMult), maxHp: Math.round(cfg.hp * BOSS.hpMult),
    dmg: Math.round(cfg.dmg * BOSS.dmgMult), cdRange: cfg.cd.map((c) => c * BOSS.cdMult),
    shield: BOSS.shield[0] + BOSS.shield[1] * (floor - 1), shieldBroken: false,
  });
  e.maxShield = e.shield;
  e.s.scale = G_SCALE * BOSS.scale;
  e.s.x = clamp(g.player.s.x + 520, 120, WORLD - 120);
  return e;
}

// 鑰匙守衛：帶「剋制頭目」的屬性；打倒必掉該屬性碎片（屬性珠），無屬性時也能用重招奪取
function spawnKeyGolem(cfg, side = -1) {
  const boss = g.enemies.find((o) => o.isBoss && o.state !== 'dead');
  const el = counterOf(boss?.element || BOSS.element[g.stage] || 'fire');
  spawnGolem(side, cfg, false, el, 'golem');
  const e = g.enemies[g.enemies.length - 1];
  e.isKey = true;
  e.s.x = clamp(g.player.s.x + side * 380, 80, WORLD - 80);
  return e;
}

function spawnGoldenGolem() {
  const side = rng() < 0.5 ? -1 : 1;
  const p = g.player;
  const x = clamp((p ? p.s.x : 400) + side * (300 + rng() * 200), 100, WORLD - 100);
  const s = new Sprite(golemChar, { x, y: GROUND, scale: G_SCALE, facing: side > 0 ? 'right' : 'left', action: 'walk' });
  g.enemies.push({
    type: 'golem', T: ENEMY_TYPES.golem,
    id: nextEnemyId++,
    s, hp: 60, maxHp: 60, state: 'approach',
    cd: 999,
    vx: 0, flash: 0, stun: 0, struck: false, dead: 0,
    dmg: 0, cdRange: [999, 999],
    wanderTimer: 0, wanderDir: 0,
    actionHandle: null,
    walkHandle: null,
    walkActive: false,
    attackAudioPlayed: false,
    isGolden: true,
    escapeTimer: 12,
  });
}

function spawnChest(x = (g.player?.s.x ?? 400)) {
  const chest = {
    x: clamp(x, 80, WORLD - 80),
    y: GROUND,
    hp: 3,
    maxHp: 3,
    shake: 0,
    opened: false,
  };
  g.chests.push(chest);
  return chest;
}

function damageChest(chest, p) {
  chest.hp -= 1;
  chest.shake = 0.2;
  sparks(chest.x, GROUND - 20, (p?.s?.facing === 'right') ? 1 : -1, 8, '#fde047');
  if (chest.hp <= 0) {
    chest.opened = true;
    g.stats.chests = (g.stats.chests || 0) + 1;
    g.audio?.play('hit_heavy');
    g.shake = Math.max(g.shake, 6);
    floatText(chest.x, GROUND - 100, '寶箱！', '#ffd166', 28);
    sparks(chest.x, GROUND - 30, 1, 20, '#ffd166');
    sparks(chest.x, GROUND - 30, -1, 20, '#ffd166');
    const numItems = rng() < 0.5 ? 2 : 3;
    for (let i = 0; i < numItems; i++) {
      const table = {};
      const lowHp = p && (p.hp / p.maxHp < 0.35);
      for (const [id, item] of Object.entries(ITEMS)) {
        let w = item.weight;
        if (lowHp && (id === 'heal_s' || id === 'heal_l')) w *= 2;
        table[id] = w;
      }
      const chosen = pickWeighted(table);
      const side = (i % 2 === 0 ? 1 : -1);
      const vx = side * (80 + rng() * 120);
      const vy = -(220 + rng() * 140);
      spawnItem(chosen, chest.x + side * 15, vx, vy);
    }
  } else {
    g.audio?.play('hit_light');
    floatText(chest.x, GROUND - 70, '-1', '#ffd166', 20);
  }
}

function spawnItem(type = 'heal_s', x = (g.player?.s.x ?? 400), vx = 0, vy = 0) {
  g.stats.pickupsSpawned = (g.stats.pickupsSpawned || 0) + 1;
  const item = {
    type,
    x: clamp(x, 60, WORLD - 60),
    y: vy !== 0 ? GROUND - 50 : GROUND - 36,
    vx: vx || 0,
    vy: vy || 0,
    life: 12,
  };
  g.pickups.push(item);
  return item;
}

function spawnPickup(x) {
  return spawnItem('heal_s', x);
}

function rollDrop(x) {
  const p = g.player;
  const luckyCount = getBlessingCount('lucky');
  const dropChance = DROP.chance * (1 + 0.5 * luckyCount);
  if (rng() < dropChance) {
    const table = {};
    const lowHp = p && (p.hp / p.maxHp < 0.35);
    for (const [id, item] of Object.entries(ITEMS)) {
      let w = item.weight;
      if (lowHp && (id === 'heal_s' || id === 'heal_l')) w *= 2;
      table[id] = w;
    }
    const chosen = pickWeighted(table);
    if (chosen) spawnItem(chosen, x);
  }
}

function startBlessingPhase() {
  const available = Object.keys(BLESSINGS).filter((id) => {
    const b = BLESSINGS[id];
    return !b.heroCond || b.heroCond(hero);
  });
  const pool = [...available];
  const options = [];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const idx = Math.floor(rng() * pool.length);
    const id = pool[idx];
    const b = BLESSINGS[id];
    options.push({ id, name: b.name, desc: b.desc, icon: b.icon });
    pool.splice(idx, 1);
  }
  g.blessOptions = options;
  g.blessSelect = 0;
  g.phase = 'bless';
}

function chooseBlessing(choice) {
  let id = null;
  if (typeof choice === 'number') {
    if (g.blessOptions && choice >= 0 && choice < g.blessOptions.length) {
      const opt = g.blessOptions[choice];
      id = typeof opt === 'string' ? opt : opt.id;
    }
  } else if (typeof choice === 'string') {
    id = choice;
  }
  if (!id || !BLESSINGS[id]) return;
  const p = g.player;
  if (p) {
    p.blessings = p.blessings || [];
    p.blessings.push(id);
    if (id === 'vigor') {
      const addHp = Math.round(PLAYER.hp * 0.2);
      p.maxHp += addHp;
      p.hp += addHp;
    }
    floatText(p.s.x, GROUND - (p.z || 0) - 300, `${BLESSINGS[id].name}！`, '#ffd166', 32);
    sysMsg(`系統獎勵：${BLESSINGS[id].name}`, '#ffd166');
  }
  g.audio?.play('pickup');
  g.phase = 'play';

  const nextWave = g.wave + 1;
  const nextStageIdx = stageIndexForWave(nextWave);
  const nextStageId = STAGE_ORDER[nextStageIdx] || 'forest';
  if (nextStageId !== g.stage) {
    const stageNum = Math.floor((Math.max(1, nextWave) - 1) / 3) + 1;
    g.stageTransition = {
      timer: 0,
      nextWave,
      nextStageId,
      stageNum,
      switched: false,
    };
    g.stageFade = 0;
  } else {
    startWave();
  }
}

function startWave() {
  g.wave += 1;
  g.waveCleared = false;
  g.rocks = [];
  if (!g.stageTransition) {
    const expectedIdx = stageIndexForWave(g.wave);
    const expectedStage = STAGE_ORDER[expectedIdx] || 'forest';
    if (g.stage !== expectedStage) {
      g.stage = expectedStage;
    }
  }

  // 波次事件判定（第 2 波起）
  const forced = g.forcedEvent || (typeof g.forceEvent === 'string' ? g.forceEvent : null);
  if (forced !== null && forced !== undefined) {
    g.waveEvent = forced;
    g.forcedEvent = null;
    g.forceEvent = null;
  } else if (g.wave >= 2) {
    g.waveEvent = pickWeighted(EVENTS);
  } else {
    g.waveEvent = 'none';
  }
  g.bossWave = isBossWave(g.wave);
  if (g.bossWave && !forced) g.waveEvent = 'none';
  if (!g.stats.events) g.stats.events = { none: 0, elite: 0, golden: 0, rockfall: 0 };
  g.stats.events[g.waveEvent] = (g.stats.events[g.waveEvent] || 0) + 1;

  let bannerText = `第 ${g.wave} 波`;
  if (g.waveEvent === 'elite') {
    bannerText = `第 ${g.wave} 波・精英出現！`;
  } else if (g.waveEvent === 'golden') {
    bannerText = `第 ${g.wave} 波・黃金魔像！`;
  } else if (g.waveEvent === 'rockfall') {
    bannerText = `第 ${g.wave} 波・小心落石！`;
    g.rockTimer = 1.6 + rng() * 1.0;
  }
  if (!g.banner || !g.banner.isStage || g.banner.t <= 0) {
    g.banner = { text: bannerText, t: 1.5 };
  }

  // 寶箱判定：每波開始時 rng() < 0.35 + 0.15*lucky 生成一個寶箱
  const luckyCount = getBlessingCount('lucky');
  const chestChance = 0.35 + 0.15 * luckyCount;
  if (rng() < chestChance) {
    const side = rng() < 0.5 ? 1 : -1;
    const dist = 250 + rng() * 250;
    const cx = clamp((g.player?.s?.x ?? 400) + side * dist, 80, WORLD - 80);
    spawnChest(cx);
    sysMsg('隱藏寶箱を発見', '#ffd166');
  }

  // 生成魔像（頭目波：守衛長＋鑰匙守衛＋一隻普通守衛）
  const cfg = getWaveConfig(g.wave);
  if (g.bossWave) {
    const boss = spawnBoss(cfg);
    spawnKeyGolem(cfg, -1);
    spawnGolem(1, cfg, false, null);
    g.keyTimer = 0;
    g.banner = { text: `⚠ 警告　第 ${boss.floor} 層 守衛長出現`, t: 2.4, isStage: true, warn: true };
    sysMsg('屬性汙染を検出', '#ff5d5d', { warn: true });
    g.elemFlash = { color: '#ff3b3b', t: 0, life: 0.5 };
    g.shake = Math.max(g.shake, 12);
  } else {
    for (let i = 0; i < cfg.count; i++) {
      spawnGolem(i % 2 ? -1 : 1, cfg, i === 0 && g.waveEvent === 'elite', (g.wave === 1 && i === 1) ? 'fire' : undefined);
    }
  }
  if (g.waveEvent === 'golden') {
    spawnGoldenGolem();
    sysMsg('稀有守衛を確認', '#facc15');
  } else if (g.waveEvent === 'elite') {
    sysMsg('守衛隊長を確認', '#ef4444', { warn: true });
  } else if (g.waveEvent === 'rockfall') {
    sysMsg('警告：系統崩落', '#ff5d5d', { warn: true });
  }

  golemVoice(null, 'roar'); // 出場吼一聲
}

function reset() {
  resetRng();
  stopPlayerActionSound(g.player);
  stopPlayerLoopSound(g.player);
  for (const e of g.enemies) stopEnemySound(e);
  g.player = newPlayer();
  g.enemies = []; g.fx = []; g.texts = []; g.pickups = []; g.dashShadows = []; g.chests = []; g.rocks = []; g.vfx = []; g.bolts = []; g.elemFlash = null; g.sysMsgs = []; g.shots = []; g.seenTypes = new Set();
  g.hitStop = 0; g.shake = 0;
  const initialWave = Number(params.get('wave') || 1);
  const initialStageIdx = stageIndexForWave(initialWave);
  g.stage = STAGE_ORDER[initialStageIdx] || 'forest';
  g.stageFade = 0;
  g.stageTransition = null;
  g.stats = {
    pickupsSpawned: 0, backsteps: 0, dodges: 0, guardBlocks: 0, jumps: 0, doubleJumps: 0, airDodges: 0,
    dashes: 0, dashIai: 0, issen: 0, chains: 0,
    chests: 0,
    events: { none: 0, elite: 0, golden: 0, rockfall: 0 },
    itemsPicked: { heal_s: 0, heal_l: 0, energy: 0, berserk: 0, haste: 0, shield: 0 },
    stages: 1,
    weakHits: 0, resistHits: 0, absorbs: 0, chainHits: 0, burnDmg: 0,
  };
  initStageParticles(g.stage);
  g.waveEvent = 'none';
  g.forcedEvent = null;
  g.forceEvent = null;
  g.blessOptions = [];
  g.blessSelect = 0;
  g.slowmo = 0; g.flashScreen = 0;
  g.wave = Number(params.get('wave') || 1) - 1; g.waveTimer = 1.0;
  g.score = 0; g.combo = 0; g.bestCombo = 0; g.phase = 'play';
  if (g.bgmHandle) g.audio?.stop(g.bgmHandle);
  g.bgmHandle = g.audio?.play('bgm', { loop: true, vol: BGM_VOL });
  g.camX = 0; g.kills = 0; g.waveCleared = false; g.isNewRecord = false; g.paused = false;
  g.dashTarget = null;
}

// 測試介面綁定
g.forcedEvent = null;
g.forceEvent = null;
g.spawnItem = (type = 'heal_s', x, vx, vy) => spawnItem(type, x ?? g.player?.s.x, vx ?? 0, vy ?? 0);
g.spawnPickup = spawnPickup;
g.spawnChest = spawnChest;
g.chooseBlessing = chooseBlessing;
g.elementRelation = elementRelation;
g.BOSS = BOSS;
g.ENEMY_TYPES = ENEMY_TYPES;
g.enemyTypesReady = () => Object.keys(enemyChars);
g.spawnEnemy = (type, x, element = null) => { spawnGolem(1, getWaveConfig(Math.max(1, g.wave)), false, element, type); const e = g.enemies[g.enemies.length - 1]; e.s.x = x; return e; };
g.gainXp = (n) => gainXp(g.player, n);
g.sysMsg = (text, color, opts) => sysMsg(text, color, opts);
g.xpToNext = xpToNext;
g.counterOf = counterOf;
g.spawnGolemAt = (x, element = null) => { spawnGolem(1, getWaveConfig(Math.max(1, g.wave)), false, element); const e = g.enemies[g.enemies.length - 1]; e.s.x = x; return e; };

// ---------- 輸入 ----------
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['f1', ' ', 'arrowleft', 'arrowright', 'enter'].includes(k)) e.preventDefault();
  if (!keys.has(k)) pressed.add(k);
  keys.add(k);
  if (k === 'f1') g.debug = !g.debug;
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());

// ---------- 主角 ----------
// 主角人聲：有載入才播；出招吆喝在出手區間開始時喊（不是按鍵當下），1 秒內不重複
const VOICE_VOL = 0.9;
function voice(name) {
  if (g.voiceLines?.[heroId]?.has(name)) {
    const prefix = heroId === 'ren' ? 'ren-voice' : 'voice';
    g.audio?.play(`${prefix}/${name}`, { vol: VOICE_VOL });
  }
}

function tryStartMove(p, id) {
  const mv = MOVES[id];
  if (!mv || !has(hero, id)) return false;
  if (mv.cost && p.meter < mv.cost) { floatText(p.s.x, GROUND - 300, '能量不足', '#9aa7b8'); return false; }
  if (mv.cost) p.meter -= mv.cost;
  // 連段中也能轉身：出招時依按住的方向鍵決定面向
  const dir = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  if (dir) p.s.facing = dir > 0 ? 'right' : 'left';

  // 閃現居合判定：目前狀態是 dash 且進度 >= DASH.move[1]，或 dashBonusTimer > 0 都算閃現居合
  const t = progress(p.s);
  const isDashBonus = (p.state === 'dash' && t >= DASH.move[1]) || ((p.dashBonusTimer || 0) > 0);
  if (id === 'iai' && isDashBonus) {
    p.isDashIai = true;
  } else {
    p.isDashIai = false;
  }
  p.dashBonusTimer = 0; // 開始任何招式時把 dashBonusTimer 歸零

  // 連携加成判定（只限 Ren）
  let isChain = false;
  if (heroId === 'ren') {
    const prevMove = (p.state === 'attack' && p.move) ? p.move : (((p.chainTimer || 0) > 0) ? p.lastMove : null);
    if (prevMove && id !== prevMove) {
      isChain = true;
    }
    if (p.state === 'attack' && p.move) {
      p.lastMove = p.move;
    }
    p.chainTimer = 0;
    p.chainBonus = isChain;
    p.chainShown = false;
  }

  p.state = 'attack'; p.move = id; p.hitSet.clear(); p.rehitTimer = 0; p.vx = 0;
  p.sheathDone = false;
  p.voiced = id === 'ultimate';
  if (id === 'ultimate') voice('ultimate');

  p.s.play(id, { restart: true });
  stopPlayerActionSound(p);
  stopPlayerLoopSound(p);
  if (actionsWithSfx.has(`${heroId}/${id}`)) {
    p.actionHandle = g.audio?.play(`${heroId}/${id}`, { rate: PLAYER.attackSpeed, vol: 1 });
  }
  if (id === 'ultimate') {
    g.shake = Math.max(g.shake, 6);
    g.hitStop = 0.12;
    g.audio?.play('ultimate');
  }
  return true;
}

function startJump(p) {
  if (!has(hero, 'jump')) return false;
  const jumpInfo = computeJumpDirection(p.s.facing);
  p.state = 'air';
  p.jumpDir = jumpInfo.dir;
  p.vx = jumpInfo.vx;
  p.vz = JUMP.v1;
  p.airJumps = 0;
  p.fallTimer = 0;
  p.flipTimer = 0;
  p.isFlipping = false;
  p.flipAction = null;
  p.move = null;
  p.buffered = null;
  p.lastBackTap = -999;
  p.lastBackFacing = null;
  g.stats.jumps = (g.stats.jumps || 0) + 1;
  const info = getJumpInfo();
  p.s.play('jump', { restart: true });
  stopPlayerActionSound(p);
  stopPlayerLoopSound(p);
  if (actionsWithSfx.has(`${heroId}/jump`)) {
    p.actionHandle = g.audio?.play(`${heroId}/jump`, { rate: 1, vol: 1 });
  }
  if (info?.jump?.rise?.length) {
    p.s.frame = info.jump.rise[0];
  }
  return true;
}

function findDashTarget(p) {
  const faceDir = p.s.facing === 'right' ? 1 : -1;
  const alive = g.enemies.filter((e) => e.state !== 'dead');
  let bestEnemy = null;
  let bestDist = Infinity;
  for (const e of alive) {
    const dx = e.s.x - p.s.x;
    if (dx * faceDir > 0) {
      const dist = Math.abs(dx);
      if (dist <= DASH.range && dist < bestDist) {
        bestDist = dist;
        bestEnemy = e;
      }
    }
  }
  return bestEnemy;
}

function startDash(p) {
  const dir = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  if (dir) p.s.facing = dir > 0 ? 'right' : 'left';
  const faceDir = p.s.facing === 'right' ? 1 : -1;

  voice('dash');

  const targetEnemy = findDashTarget(p);
  const from = p.s.x;
  let to;
  if (targetEnemy) {
    to = targetEnemy.s.x - faceDir * ((targetEnemy.T?.bodyPx ?? GOLEM.bodyHalf * G_SCALE) + DASH.gap);
  } else {
    to = from + faceDir * DASH.noTarget;
  }
  to = clamp(to, PLAYER_EDGE, WORLD - PLAYER_EDGE);

  g.dashTarget = {
    from,
    to,
    target: targetEnemy ? targetEnemy.id : null,
  };

  p.state = 'dash';
  p.move = null;
  p.buffered = null;
  p.vx = 0;
  p.dashStartX = from;
  p.dashEndX = to;
  const flashCount = getBlessingCount('flash');
  p.dashCd = DASH.cd * Math.max(0.1, 1 - 0.25 * flashCount);
  p.dashBonusReady = false;
  p.dashShadowTimer = 0;

  g.stats.dashes = (g.stats.dashes || 0) + 1;

  p.s.play('dash', { restart: true });
  stopPlayerActionSound(p);
  stopPlayerLoopSound(p);
  if (actionsWithSfx.has(`${heroId}/dash`)) {
    p.actionHandle = g.audio?.play(`${heroId}/dash`, { rate: DASH.rate, vol: 1 });
  }
}

function updatePlayer(dt) {
  const p = g.player, s = p.s;
  p.invuln = Math.max(0, p.invuln - dt);
  p.dashCd = Math.max(0, (p.dashCd || 0) - dt);
  if (p.dashBonusTimer > 0) p.dashBonusTimer = Math.max(0, p.dashBonusTimer - dt);
  if (p.chainTimer > 0) p.chainTimer = Math.max(0, p.chainTimer - dt);
  if (p.element) {
    p.elemTime -= dt;
    if (p.elemTime <= 0) {
      floatText(p.s.x, GROUND - (p.z || 0) - 280, `${ELEMENTS[p.element].name}屬性消失`, '#94a3b8', 20);
      sysMsg(`${ELEMENTS[p.element].name}屬性　效果終了`, '#94a3b8');
      p.element = null; p.elemLv = 0; p.elemTime = 0;
    } else if (Math.random() < dt * (p.elemLv >= 2 ? 26 : 14)) {
      // 身上的屬性氣場（純裝飾）
      elemParticles(p.s.x + rand(-30, 30), GROUND - (p.z || 0) - rand(40, 220), 0, 1, p.element, 0.6);
    }
  }
  if (p.buffs) {
    if (p.buffs.berserk > 0) p.buffs.berserk = Math.max(0, p.buffs.berserk - dt);
    if (p.buffs.haste > 0) p.buffs.haste = Math.max(0, p.buffs.haste - dt);
    if (p.buffs.shield > 0) p.buffs.shield = Math.max(0, p.buffs.shield - dt);
  }

  // 疾風殘影（每 0.08 秒一個）
  if (p.buffs?.haste > 0) {
    p.hasteShadowTimer = (p.hasteShadowTimer || 0) + dt;
    if (p.hasteShadowTimer >= 0.08) {
      p.hasteShadowTimer -= 0.08;
      g.dashShadows.push({
        x: s.x,
        y: computePlayerDrawY(p),
        frame: s.frame,
        facing: s.facing,
        t: 0,
        life: 0.25,
        action: s.action,
        isHaste: true,
      });
    }
  }

  const hasteSpeedMult = (p.buffs?.haste > 0) ? 1.3 : 1;
  const swiftSpeedMult = 1 + 0.12 * getBlessingCount('swift');
  const totalMoveSpeedMult = hasteSpeedMult * swiftSpeedMult;

  if (p.state === 'dead') {
    if (p.z > 0) {
      p.vz -= JUMP.gravity * dt;
      p.z += p.vz * dt;
      if (p.z <= 0) { p.z = 0; p.vz = 0; }
    }
    s.update(dt);
    return;
  }

  const attackKey = (p.state === 'air') ? null : Object.keys(MOVES).find((id) => pressed.has(MOVES[id].key));
  const dirKey = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);

  // 收招取消：出手區間結束後、受擊後段、閃現移動到達後可以直接接下一個動作
  const t = progress(s);
  const curMove = (p.state === 'attack' && p.move) ? MOVES[p.move] : null;
  const attackCanAct = curMove ? (curMove.sheathAt ? (p.sheathDone && t > curMove.sheathAt + 0.05) : t > curMove.window[1] + 0.08) : false;
  const canAct = attackCanAct
    || (p.state === 'hit' && t > PLAYER.hitCancel)
    || (p.state === 'dash' && t > DASH.move[1]);

  // 後跳雙擊偵測（面向反方向鍵在 0.25 秒內按兩下；空中不能後跳）
  let doBackstep = false;
  if (has(hero, 'backstep') && p.state !== 'air') {
    const backPressed = (s.facing === 'right')
      ? (pressed.has('a') || pressed.has('arrowleft'))
      : (pressed.has('d') || pressed.has('arrowright'));
    const forwardPressed = (s.facing === 'right')
      ? (pressed.has('d') || pressed.has('arrowright'))
      : (pressed.has('a') || pressed.has('arrowleft'));

    if (forwardPressed) {
      p.lastBackTap = -999;
      p.lastBackFacing = null;
    } else if (backPressed) {
      const dtTap = g.time - (p.lastBackTap ?? -999);
      if (dtTap > 0 && dtTap <= 0.25 && p.lastBackFacing === s.facing) {
        if (p.state === 'free' || p.state === 'guard' || p.state === 'land' || canAct) {
          doBackstep = true;
        }
        p.lastBackTap = -999;
        p.lastBackFacing = null;
      } else {
        p.lastBackTap = g.time;
        p.lastBackFacing = s.facing;
      }
    }
  }

  // 起跳優先：若同時按下 Space 且可行動，以跳躍優先（不判斷後跳）
  const spaceJump = pressed.has(' ') && has(hero, 'jump') && (p.state === 'free' || p.state === 'guard' || p.state === 'land' || canAct);
  if (spaceJump) {
    p.lastBackTap = -999;
    p.lastBackFacing = null;
    startJump(p);
    return;
  }

  // 閃現偵測（Ren 專屬，L 鍵）：主角有 dash 素材且冷卻結束且可行動
  const canDash = has(hero, 'dash') && (p.dashCd <= 0) && p.state !== 'air' &&
    (p.state === 'free' || p.state === 'guard' || p.state === 'land' || canAct);
  if (pressed.has(DASH.key) && canDash) {
    p.lastBackTap = -999;
    p.lastBackFacing = null;
    if (p.state === 'attack' && heroId === 'ren' && p.move) {
      p.lastMove = p.move;
      p.chainTimer = 1.0;
    }
    startDash(p);
    return;
  }

  if (doBackstep) {
    p.state = 'backstep';
    p.move = null;
    p.buffered = null;
    p.vx = 0;
    s.play('backstep', { restart: true });
    stopPlayerActionSound(p);
    stopPlayerLoopSound(p);
    if (actionsWithSfx.has(`${heroId}/backstep`)) {
      p.actionHandle = g.audio?.play(`${heroId}/backstep`, { rate: 1.3, vol: 1 });
    }
  } else if (canAct) {
    const next = p.buffered || attackKey;
    p.buffered = null;
    if (next && tryStartMove(p, next)) return;
    if (has(hero, 'guard') && keys.has('s')) {
      stopPlayerActionSound(p);
      p.state = 'guard'; p.move = null; p.vx = 0; s.play('guard');
    } else if (dirKey) {
      stopPlayerActionSound(p);
      p.state = 'free'; p.move = null;
    }
  }

  if (p.state === 'free') {
    if (attackKey && tryStartMove(p, attackKey)) return;
    if (has(hero, 'guard') && keys.has('s')) {
      p.state = 'guard'; p.vx = 0; s.play('guard');
    } else {
      const dir = dirKey;
      const running = keys.has('shift') && has(hero, 'run');
      p.vx = dir * (running ? PLAYER.runSpeed : PLAYER.speed) * totalMoveSpeedMult;
      if (dir) s.facing = dir > 0 ? 'right' : 'left';
      s.play(dir ? (running ? 'run' : 'walk') : 'idle');
    }
  } else if (p.state === 'guard') {
    if (attackKey && tryStartMove(p, attackKey)) return;
    if (!keys.has('s')) {
      p.state = 'free';
      s.play('idle', { restart: true });
    } else {
      p.vx = 0;
      s.play('guard');
    }
  } else if (p.state === 'attack') {
    if (curMove?.sheathAt) {
      p.invuln = Math.max(p.invuln, 0.05);
      if (!p.sheathDone && t >= curMove.sheathAt) {
        p.sheathDone = true;
        let hitAny = false;
        const finisherMv = { dmg: curMove.finisher, knock: 260, stun: 1.0, meter: 0, heavy: true };
        const fRange = curMove.finisherRange || 700;
        for (const e of g.enemies) {
          if (e.state === 'dead') continue;
          const dist = Math.abs(e.s.x - p.s.x);
          if (dist <= fRange) {
            hitAny = true;
            const dir = e.s.x >= p.s.x ? 1 : -1;
            damageEnemy(e, finisherMv, dir);
          }
        }
        for (const chest of g.chests) {
          if (chest.opened) continue;
          if (Math.abs(chest.x - p.s.x) <= fRange) {
            damageChest(chest, p, true);
          }
        }
        floatText(p.s.x, GROUND - 320, '一閃', '#ffd166', 36);
        g.flashScreen = 0.3;
        g.slowmo = 0.6;
        g.shake = Math.max(g.shake, 16);
        if (hitAny) {
          g.stats.issen = (g.stats.issen || 0) + 1;
        }
      }
    }
    // 出手後可預輸入下一招（連段），收招取消時接上
    if (attackKey && curMove && t > curMove.window[0]) p.buffered = attackKey;
    resolvePlayerHits(p, dt);
  } else if (p.state === 'dash') {
    p.vx = 0;
    if (attackKey) p.buffered = attackKey;

    // 無敵：從開始到進度 move[1] + 0.1
    if (t <= DASH.move[1] + 0.1) {
      p.invuln = Math.max(p.invuln, 0.05);
    }

    // 移動線性插值：move[0] ~ move[1] 之間
    if (t < DASH.move[0]) {
      s.x = p.dashStartX;
    } else if (t <= DASH.move[1]) {
      const u = (t - DASH.move[0]) / (DASH.move[1] - DASH.move[0]);
      s.x = p.dashStartX + (p.dashEndX - p.dashStartX) * clamp(u, 0, 1);
    } else {
      s.x = p.dashEndX;
    }
    s.x = clamp(s.x, PLAYER_EDGE, WORLD - PLAYER_EDGE);

    // 殘影：移動期間每 0.03 秒記一個殘影
    if (t >= DASH.move[0] && t <= DASH.move[1]) {
      p.dashShadowTimer = (p.dashShadowTimer || 0) + dt;
      if (p.dashShadowTimer >= 0.03) {
        p.dashShadowTimer -= 0.03;
        let shiftX = 0;
        if (g.rootShift?.dashCx?.length) {
          const cx = g.rootShift.dashCx;
          const frame = Math.min(s.frame, cx.length - 1);
          shiftX = -(cx[frame] - cx[0]) * s.scale * (s.facing === 'right' ? 1 : -1);
        }
        g.dashShadows.push({
          x: s.x + shiftX,
          y: computePlayerDrawY(p),
          frame: s.frame,
          facing: s.facing,
          t: 0,
          life: 0.25,
          action: s.action,
        });
      }
    }

    // 閃現抵達判定：進度過 move[1]
    if (t >= DASH.move[1] && !p.dashBonusReady) {
      p.dashBonusReady = true;
      p.dashBonusTimer = DASH.bonusTime;
    }
  } else if (p.state === 'air') {
    // 空中二段跳偵測
    if (pressed.has(' ')) {
      if (p.airJumps === 0) {
        const jumpInfo = computeJumpDirection(s.facing);
        p.jumpDir = jumpInfo.dir;
        p.vx = jumpInfo.vx;
        p.vz = JUMP.v2;
        p.airJumps = 1;
        g.stats.doubleJumps = (g.stats.doubleJumps || 0) + 1;
        p.flipTimer = 0;

        const info = getJumpInfo();
        let flipAction = null;
        if (p.jumpDir === 'back') {
          if (info?.double_jump_back && info.double_jump_back.flip?.length > 0) {
            flipAction = 'double_jump_back';
          } else if (info?.double_jump && info.double_jump.flip?.length > 0) {
            flipAction = 'double_jump';
          }
        } else {
          if (info?.double_jump && info.double_jump.flip?.length > 0) {
            flipAction = 'double_jump';
          }
        }

        if (flipAction) {
          p.isFlipping = true;
          p.flipAction = flipAction;
          s.play(flipAction, { restart: true });
          s.frame = info[flipAction].flip[0];
        } else {
          p.isFlipping = false;
          p.flipAction = null;
          s.play('jump', { restart: true });
          if (info?.jump?.rise?.length) s.frame = info.jump.rise[0];
        }
        stopPlayerActionSound(p);
        const djAction = flipAction || 'double_jump';
        const djName = `${heroId}/${djAction}`;
        if (actionsWithSfx.has(djName)) {
          p.actionHandle = g.audio?.play(djName, { rate: 1, vol: 1 });
        }
      }
    }

    // 垂直物理
    p.vz -= JUMP.gravity * dt;
    p.z += p.vz * dt;

    if (p.z <= 0) {
      p.z = 0;
      p.vz = 0;
      p.vx = 0;
      p.airJumps = 0;
      p.isFlipping = false;
      p.flipAction = null;
      p.jumpDir = 'up';
      p.state = 'land';
      p.landTimer = 0;
      const info = getJumpInfo();
      const land = info?.jump?.land || [11, 12, 13, 14, 15];
      s.play('jump', { restart: true });
      s.frame = land[0];
    } else {
      const info = getJumpInfo();
      if (p.isFlipping && p.flipAction) {
        p.flipTimer += dt;
        const dj = info?.[p.flipAction];
        if (p.flipTimer < 0.45 && dj?.flip?.length > 0) {
          const flip = dj.flip;
          const idx = Math.min(flip.length - 1, Math.floor((p.flipTimer / 0.45) * flip.length));
          if (s.action !== p.flipAction) s.play(p.flipAction);
          s.frame = flip[idx];
        } else {
          p.isFlipping = false;
          p.flipAction = null;
          p.fallTimer = 0;
          const fall = info?.jump?.fall || [8, 9, 10];
          if (s.action !== 'jump') s.play('jump');
          s.frame = fall[0];
        }
      } else {
        if (p.vz > 0) {
          p.fallTimer = 0;
          const rise = info?.jump?.rise || [5, 6, 7];
          const vRef = p.airJumps > 0 ? JUMP.v2 : JUMP.v1;
          const prog = clamp(1 - p.vz / vRef, 0, 1);
          const idx = Math.min(rise.length - 1, Math.floor(prog * rise.length));
          if (s.action !== 'jump') s.play('jump');
          s.frame = rise[idx];
        } else {
          p.fallTimer += dt;
          const fall = info?.jump?.fall || [8, 9, 10];
          const idx = Math.min(fall.length - 1, Math.floor(p.fallTimer * 12));
          if (s.action !== 'jump') s.play('jump');
          s.frame = fall[idx];
        }
      }
    }
  } else if (p.state === 'land') {
    if (attackKey && tryStartMove(p, attackKey)) return;
    if (has(hero, 'guard') && keys.has('s')) {
      stopPlayerActionSound(p);
      p.state = 'guard'; p.vx = 0; s.play('guard'); return;
    }
    if (dirKey) {
      stopPlayerActionSound(p);
      p.state = 'free';
      const running = keys.has('shift') && has(hero, 'run');
      p.vx = dirKey * (running ? PLAYER.runSpeed : PLAYER.speed) * totalMoveSpeedMult;
      s.facing = dirKey > 0 ? 'right' : 'left';
      s.play(running ? 'run' : 'walk');
      const act = running ? 'run' : 'walk';
      if (p.loopAction !== act) {
        stopPlayerLoopSound(p);
        p.loopAction = act;
        if (actionsWithSfx.has(`${heroId}/${act}`)) {
          p.loopHandle = g.audio?.play(`${heroId}/${act}`, { loop: true, vol: 0.5 });
        }
      }
      return;
    }
    p.vx = 0;
    p.landTimer += dt;
    const info = getJumpInfo();
    const land = info?.jump?.land || [11, 12, 13, 14, 15];
    const frameIdx = Math.floor(p.landTimer * 18);
    if (frameIdx >= land.length) {
      p.state = 'free';
      s.play('idle', { restart: true });
    } else {
      if (s.action !== 'jump') s.play('jump');
      s.frame = land[frameIdx];
    }
  } else if (p.state === 'backstep') {
    p.vx = 0;
    const bs = getBackstepShift();
    const landProg = bs.landFrame > 0 ? s.frame / bs.landFrame : 1;
    if (landProg >= 0.05 && landProg <= 0.9) p.invuln = Math.max(p.invuln, 0.05);
  }

  // 空中受擊時照物理落地
  if (p.z > 0 && p.state !== 'air') {
    p.vz -= JUMP.gravity * dt;
    p.z += p.vz * dt;
    if (p.z <= 0) {
      p.z = 0;
      p.vz = 0;
    }
  }

  if (p.state !== 'dash') {
    s.x = clamp(s.x + p.vx * dt, PLAYER_EDGE, WORLD - PLAYER_EDGE);
  }
  if (p.state === 'hit') p.vx *= 0.88;
  const hasteAnimMult = (p.buffs?.haste > 0) ? 1.2 : 1;
  const swiftAnimMult = 1 + 0.10 * getBlessingCount('swift');
  const totalAnimMult = hasteAnimMult * swiftAnimMult;
  const speedMult = (p.state === 'attack' ? PLAYER.attackSpeed : (p.state === 'hit' || p.state === 'backstep') ? 1.3 : (p.state === 'dash' ? DASH.rate : 1)) * totalAnimMult;
  if (p.state !== 'air' && p.state !== 'land') {
    s.update(dt * speedMult);
  }

  const bs = getBackstepShift();
  const isBackstepEnd = (p.state === 'backstep' && ((bs.landFrame > 0 && s.frame >= bs.landFrame) || s.finished));

  if (isBackstepEnd) {
    p.actionHandle = null;
    const shift = (bs.shift || 0) * P_SCALE * (s.facing === 'right' ? 1 : -1);
    s.x = clamp(s.x + shift, PLAYER_EDGE, WORLD - PLAYER_EDGE);
    g.stats.backsteps = (g.stats.backsteps || 0) + 1;
    const next = p.buffered; p.buffered = null;
    p.state = 'free'; p.move = null; p.vx = 0;
    if (!(next && tryStartMove(p, next))) s.play('idle', { restart: true });
  } else if (p.state !== 'free' && p.state !== 'guard' && p.state !== 'air' && p.state !== 'land' && s.finished) {
    p.actionHandle = null;
    const next = p.buffered; p.buffered = null;
    if (p.state === 'attack' && heroId === 'ren' && p.move) {
      p.lastMove = p.move;
      p.chainTimer = 1.0;
    }
    p.state = 'free'; p.move = null; p.vx = 0;
    if (!(next && tryStartMove(p, next))) s.play('idle', { restart: true });
  }

  // 走路與奔跑循環音效更新
  if (p.state === 'free' && (s.action === 'walk' || s.action === 'run')) {
    if (p.loopAction !== s.action) {
      stopPlayerLoopSound(p);
      p.loopAction = s.action;
      if (actionsWithSfx.has(`${heroId}/${s.action}`)) {
        p.loopHandle = g.audio?.play(`${heroId}/${s.action}`, { loop: true, vol: 0.5 });
      }
    }
  } else {
    stopPlayerLoopSound(p);
  }

  // 能量滿音效
  if (p.meter >= 100 && (p.prevMeter ?? 0) < 100) {
    g.audio?.play('meter_full');
  }
  p.prevMeter = p.meter;
}

function playerHitRange(p) {
  const mv = MOVES[p.move], s = p.s;
  if (!mv) return [s.x, s.x];
  const dir = s.facing === 'right' ? 1 : -1;
  const reach = frontReach(s) * mv.reach;
  const back = mv.back ? reach * mv.back : 10;
  return dir > 0 ? [s.x - back, s.x + reach] : [s.x - reach, s.x + back];
}

function resolvePlayerHits(p, dt) {
  const mv = MOVES[p.move], t = progress(p.s);
  if (!mv || t < mv.window[0] || t > mv.window[1]) return;
  if (!p.voiced) {
    p.voiced = true;
    if (g.time - (g.lastShout ?? -9) > 1) { voice(g.shoutAlt ? 'attack2' : 'attack'); g.shoutAlt = !g.shoutAlt; g.lastShout = g.time; }
  }
  if (mv.rehit) { p.rehitTimer -= dt; if (p.rehitTimer <= 0) { p.hitSet.clear(); p.rehitTimer = mv.rehit; } }
  const [a, b] = playerHitRange(p);
  if (g.shots.length) cutShots(a, b);
  if (p.element && Math.random() < 0.7) {
    const tip = p.s.facing === 'right' ? b : a;
    elemParticles(tip + rand(-40, 10) * (p.s.facing === 'right' ? 1 : -1), GROUND - (p.z || 0) - rand(90, 200), p.s.facing === 'right' ? 1 : -1, p.elemLv >= 2 ? 3 : 2, p.element);
  }
  for (const e of g.enemies) {
    if (e.state === 'dead' || p.hitSet.has(e)) continue;
    const bh = e.T?.bodyPx ?? GOLEM.bodyHalf * G_SCALE;
    const [ea, eb] = [e.s.x - bh, e.s.x + bh];
    if (eb < a || ea > b) continue;
    p.hitSet.add(e);
    damageEnemy(e, mv, p.s.x < e.s.x ? 1 : -1);
    const focusCount = getBlessingCount('focus');
    p.meter = clamp(p.meter + mv.meter * (1 + 0.3 * focusCount), 0, 100);
  }
  for (const chest of g.chests) {
    if (chest.opened || p.hitSet.has(chest)) continue;
    const ca = chest.x - 30, cb = chest.x + 30;
    if (cb < a || ca > b) continue;
    p.hitSet.add(chest);
    const isFinisher = (p.move === 'iai' || p.move === 'ultimate' || (heroId === 'ren' && (p.chainBonus || p.move === 'smash')));
    damageChest(chest, p, isFinisher);
  }
}

function damageEnemy(e, mv, dir) {
  g.combo += 1; g.comboTimer = 2.2; g.bestCombo = Math.max(g.bestCombo, g.combo);
  const p = g.player;
  const isDashIai = Boolean(p?.isDashIai && p?.move === 'iai');
  const chainMult = (heroId === 'ren' && p?.chainBonus) ? 1.2 : 1;
  const berserkMult = (p?.buffs?.berserk > 0) ? 1.5 : 1;
  const edgeMult = 1 + 0.15 * getBlessingCount('edge');
  // 屬性：奪取（無屬性或同屬性＋重招打中屬性魔像）優先；否則照相剋算倍率
  const pEl = mv.noElem ? null : (p?.element || null);
  const isHeavyMove = Boolean(mv.cost || mv.dmg >= ELEM.absorbMinDmg || isDashIai);
  const absorb = Boolean(!mv.noElem && p && e.element && !e.isGolden && !e.isBoss && isHeavyMove && (!pEl || pEl === e.element));
  const rel = absorb ? 'none' : elementRelation(pEl, e.element);
  const lv = p?.elemLv || 0;
  const elemMult = rel === 'weak' ? ELEM.weakMult[lv] : rel === 'resist' ? ELEM.resistMult : rel === 'neutral' ? ELEM.dmgMult[lv] : 1;
  const levelMult = 1 + 0.03 * ((p?.level || 1) - 1);
  const baseDmg = mv.dmg * (isDashIai ? DASH.bonusMult : 1) * chainMult * berserkMult * edgeMult * elemMult * levelMult;
  let dmg = Math.round(baseDmg * (1 + Math.min(g.combo, 20) * 0.03));
  if (e.isBoss) {
    const shieldHit = bossShieldHit(e, dmg, rel, dir);
    if (shieldHit !== null) { mv = { ...mv, knock: 0, stun: e.shieldBroken ? BOSS.breakStun : 0 }; dmg = shieldHit; } // 剛破盾：保留破盾硬直
    else if (e.shieldBroken) dmg = Math.round(dmg * BOSS.brokenDmgMult);
  }
  e.hp -= dmg; e.flash = 0.12; e.vx = dir * mv.knock * (e.isBoss ? BOSS.knockMult : 1);
  const isHeavy = Boolean(mv.heavy || dmg >= 30 || (heroId === 'mira' && (mv === MOVES.ultimate || p?.move === 'ultimate')) || isDashIai);
  g.hitStop = Math.max(g.hitStop, (isHeavy || mv.dmg >= 30) ? 0.11 : 0.06);
  g.shake = Math.max(g.shake, isDashIai ? 10 : (mv.shake || 4));
  g.score += dmg * 10;

  if (isDashIai) {
    floatText(e.s.x, GROUND - 290, '閃現居合！', '#ffd166');
    g.stats.dashIai = (g.stats.dashIai || 0) + 1;
  }
  if (heroId === 'ren' && p?.chainBonus && !p?.chainShown) {
    p.chainShown = true;
    floatText(p.s.x, GROUND - 300, '連携', '#7ee0ff');
    g.stats.chains = (g.stats.chains || 0) + 1;
  }
  floatText(e.s.x, GROUND - 260, String(dmg), rel === 'weak' ? ELEMENTS[pEl].color : (isHeavy ? '#ffd166' : '#ffffff'), rel === 'weak' ? 34 : 26);
  sparks(e.s.x - dir * 30, GROUND - 150, dir, isHeavy ? 26 : 12, pEl ? ELEMENTS[pEl].color : '#fff3b0');
  elementalHit(e, mv, dir, { pEl, rel, lv, dmg, isHeavy, absorb });

  // 打擊感音效：dmg >= 30 或大招或閃現居合 -> hit_heavy，其他 -> hit_light（pan 同魔像）
  const pan = clamp(((e.s.x - g.camX) - 640) / 640, -1, 1);
  g.audio?.play(isHeavy ? 'hit_heavy' : 'hit_light', { pan });

  if (e.hp <= 0) {
    stopEnemySound(e);
    e.attackAudioPlayed = false;
    e.state = 'dead'; e.s.play('death', { restart: true }); e.vx = dir * 120;
    golemVoice(e, 'death');
    if (actionsWithSfx.has(`${e.type || 'golem'}/death`)) {
      const { pan: gPan, vol: gVol } = getGolemAudioProps(e);
      e.actionHandle = g.audio?.play(`${e.type || 'golem'}/death`, { rate: 1, pan: gPan, vol: gVol });
    }
    if (e.isKey) {
      spawnItem(`orb_${e.element || counterOf(BOSS.element[g.stage] || 'fire')}`, e.s.x);
      floatText(e.s.x, GROUND - 300, '屬性碎片！', ELEMENTS[e.element]?.color || '#fff', 26);
    }
    if (e.isBoss) floorCleared(e);
    gainXp(p, e.isBoss ? 100 : e.isGolden ? 40 : e.isElite ? 30 : 10);
    // 吸血祝福：打倒敵人回血
    const vampCount = getBlessingCount('vamp');
    if (vampCount > 0 && p && p.hp > 0) {
      const heal = vampCount * 4;
      p.hp = Math.min(p.maxHp, p.hp + heal);
      floatText(p.s.x, GROUND - (p.z || 0) - 280, `+${heal} HP`, '#5ee08a', 20);
      sparks(p.s.x, GROUND - (p.z || 0) - 140, 1, 6, '#5ee08a');
    }

    if (e.isGolden) {
      g.score += 2000;
      floatText(e.s.x, GROUND - 260, '黃金魔像！', '#ffd166', 28);
      for (let i = 0; i < 4; i++) {
        const table = {};
        const lowHp = p && (p.hp / p.maxHp < 0.35);
        for (const [id, item] of Object.entries(ITEMS)) {
          let w = item.weight;
          if (lowHp && (id === 'heal_s' || id === 'heal_l')) w *= 2;
          table[id] = w;
        }
        const chosen = pickWeighted(table);
        const side = (i % 2 === 0 ? 1 : -1);
        const vx = side * (60 + rng() * 120);
        const vy = -(200 + rng() * 140);
        spawnItem(chosen, e.s.x + side * 15, vx, vy);
      }
    } else {
      g.score += 500;
      g.kills = (g.kills || 0) + 1;
      if (e.isElite) {
        spawnItem('heal_l', e.s.x);
        rollDrop(e.s.x);
      } else {
        rollDrop(e.s.x);
      }
    }
  } else if (e.isBoss && !e.shieldBroken) {
    // 護盾還在：霸體，不會被打硬直
  } else if (e.state !== 'attack' || isHeavy || mv.dmg >= 30 || mv.cost) {
    stopEnemySound(e);
    e.attackAudioPlayed = false;
    // 重攻擊、大招、閃現居合打斷魔像出拳；輕攻擊只造成短暫硬直
    // 受擊悶哼：同一隻 0.8 秒內只哼一次（連段不會一直叫）
    if (g.time - (e.lastGrunt ?? -9) > 0.8) { e.lastGrunt = g.time; golemVoice(e, 'hurt'); }
    e.state = 'stagger';
    e.stun = mv.stun ?? (isHeavy ? 0.7 : 0.35);
    e.s.play(has(e.s.character, 'hit') ? 'hit' : 'idle', { restart: true });
    if (has(e.s.character, 'hit') && actionsWithSfx.has(`${e.type || 'golem'}/hit`)) {
      const { pan: gPan, vol: gVol } = getGolemAudioProps(e);
      e.actionHandle = g.audio?.play(`${e.type || 'golem'}/hit`, { rate: 1, pan: gPan, vol: gVol });
    }
  }
}

// ---------- 敵人 ----------
// 魔像互相推開：活著的魔像中心距離小於 120 px 時往兩邊推開（每秒最多推 200 px）
function separateEnemies(dt) {
  const alive = g.enemies.filter((e) => e.state !== 'dead');
  for (let i = 0; i < alive.length; i++) {
    for (let j = i + 1; j < alive.length; j++) {
      const e1 = alive[i], e2 = alive[j];
      const dx = e2.s.x - e1.s.x;
      const dist = Math.abs(dx);
      if (dist < 120) {
        const overlap = 120 - dist;
        const push = Math.min(overlap * 0.5, 200 * dt);
        const dir = dx === 0 ? (i < j ? -1 : 1) : Math.sign(dx);
        e1.s.x = clamp(e1.s.x - dir * push, 30, WORLD - 30);
        e2.s.x = clamp(e2.s.x + dir * push, 30, WORLD - 30);
      }
    }
  }
}

function updateEnemies(dt) {
  separateEnemies(dt);

  const alive = g.enemies.filter((e) => e.state !== 'dead');
  const attacking = alive.filter((e) => e.state === 'attack');
  const slotsAvailable = Math.max(0, 2 - attacking.length);

  // 決定擁有出拳靠近名額的魔像（至多 2 隻）
  const allowedSet = new Set(attacking);
  if (slotsAvailable > 0) {
    const candidates = alive.filter((e) => e.state !== 'attack' && !e.isGolden && !e.T?.hover);
    candidates.sort((a, b) => {
      const aReady = (a.cd <= 0 && a.state !== 'stagger') ? 0 : 1;
      const bReady = (b.cd <= 0 && b.state !== 'stagger') ? 0 : 1;
      if (aReady !== bReady) return aReady - bReady;
      return Math.abs(a.s.x - g.player.s.x) - Math.abs(b.s.x - g.player.s.x);
    });
    for (let i = 0; i < Math.min(slotsAvailable, candidates.length); i++) {
      allowedSet.add(candidates[i]);
    }
  }

  for (const e of g.enemies) {
    updateEnemy(e, dt, allowedSet.has(e));
  }
}

function updateEnemy(e, dt, hasSlot) {
  const s = e.s, p = g.player;
  if (e.isGolden) {
    e.flash = Math.max(0, e.flash - dt);
    s.x = clamp(s.x + e.vx * dt, 30, WORLD - 30);
    e.vx *= 0.86;
    if (e.state === 'dead') {
      s.update(dt);
      if (s.finished) e.dead += dt;
      return;
    }
    e.escapeTimer -= dt;
    if (e.escapeTimer <= 0) {
      e.state = 'dead';
      e.dead = 999;
      floatText(s.x, GROUND - 260, '逃走了…', '#ffd166');
      return;
    }
    if (e.state === 'stagger') {
      e.stun -= dt;
      if (e.stun <= 0) e.state = 'approach';
      s.update(dt);
      return;
    }
    // 遠離主角跑（速度 150，碰壁折返）
    const dx = s.x - p.s.x;
    let dir = dx >= 0 ? 1 : -1;
    if (s.x <= 80) dir = 1;
    else if (s.x >= WORLD - 80) dir = -1;
    s.facing = dir > 0 ? 'right' : 'left';
    s.x = clamp(s.x + dir * 150 * dt, 40, WORLD - 40);
    s.play('walk');
    if (Math.random() < 0.25) {
      g.fx.push({
        x: s.x + rand(-30, 30),
        y: GROUND - 250 + rand(-20, 20),
        vx: rand(-20, 20),
        vy: rand(-60, -20),
        t: 0,
        life: rand(0.3, 0.6),
        color: '#ffd166',
      });
    }
    s.update(dt);
    return;
  }
  if (e.state !== 'dead') {
    updateEnemyElement(e, dt);
    if (e.slow > 0) dt *= ELEM.slow.mult; // 水：整隻魔像（移動、出拳、冷卻）變慢
  }
  e.flash = Math.max(0, e.flash - dt);
  s.x = clamp(s.x + e.vx * dt, 30, WORLD - 30);
  e.vx *= 0.86;
  if (e.state === 'dead') {
    if (e.T?.hover) s.y = Math.min(GROUND, s.y + 520 * dt);
    s.update(dt); if (s.finished) e.dead += dt; return;
  }

  const dx = p.s.x - s.x, dist = Math.abs(dx);
  const T = e.T || ENEMY_TYPES.golem;
  const reach = frontReach(s) * T.reach;
  e.cd -= dt;
  if (T.hover) { updateEyeEnemy(e, dt, dx, dist); return; }
  if (e.state === 'stagger') {
    e.stun -= dt;
    if (e.stun <= 0) e.state = 'approach';
  } else if (e.state === 'approach') {
    s.facing = dx > 0 ? 'right' : 'left';
    if (p.state === 'dead') {
      s.play('idle');
    } else if (hasSlot) {
      // 擁有攻擊名額：逼近並出拳
      if (dist > reach * 0.85) {
        s.x += Math.sign(dx) * T.speed * dt;
        s.play('walk');
      } else if (e.cd <= 0 && g.enemies.filter((o) => o.state === 'attack').length < 2) {
        e.state = 'attack'; e.struck = false; s.play('attack', { restart: true });
      } else {
        s.play('idle');
      }
    } else {
      // 未有名額：在 220～300 px 處徘徊，不擠到主角身上
      if (dist > 280) {
        s.x += Math.sign(dx) * T.speed * dt;
        s.play('walk');
      } else if (dist < 220) {
        s.x -= Math.sign(dx) * T.speed * dt;
        s.play('walk');
      } else {
        e.wanderTimer -= dt;
        if (e.wanderTimer <= 0) {
          e.wanderTimer = rand(0.8, 1.8);
          e.wanderDir = Math.random() < 0.4 ? 0 : (Math.random() < 0.5 ? 1 : -1);
        }
        if (e.wanderDir === 0) {
          s.play('idle');
        } else {
          const step = e.wanderDir * Math.sign(dx) * T.speed * 0.35 * dt;
          const nextDist = Math.abs(p.s.x - (s.x + step));
          if (nextDist >= 220 && nextDist <= 300) {
            s.x += step;
            s.play('walk');
          } else {
            s.play('idle');
          }
        }
      }
    }
  } else if (e.state === 'attack') {
    if (!e.attackAudioPlayed) {
      e.attackAudioPlayed = true;
      // 出拳低吼：有第二個版本就交替
      golemVoice(e, g.golemVoices?.has('attack2') && (g.golemAtkAlt = !g.golemAtkAlt) ? 'attack2' : 'attack');
      if (e.walkHandle) { g.audio?.stop(e.walkHandle); e.walkHandle = null; e.walkActive = false; }
      if (e.actionHandle) { g.audio?.stop(e.actionHandle); e.actionHandle = null; }
      if (actionsWithSfx.has(`${e.type || 'golem'}/attack`)) {
        const { pan, vol } = getGolemAudioProps(e);
        e.actionHandle = g.audio?.play(`${e.type || 'golem'}/attack`, { rate: 1, pan, vol });
      }
    }
    const t = progress(s);
    if (!e.struck && t >= T.window[0] && t <= T.window[1]) {
      const dir = s.facing === 'right' ? 1 : -1;
      const [a, b] = dir > 0 ? [s.x, s.x + reach] : [s.x - reach, s.x];
      const pa = p.s.x - PLAYER.bodyHalf * P_SCALE, pb = p.s.x + PLAYER.bodyHalf * P_SCALE;
      if (pb >= a && pa <= b) {
        e.struck = true;
        if (p.z > JUMP.dodgeHeight) {
          floatText(p.s.x, GROUND - p.z - 260, '閃避', '#8cc4ff');
          g.stats.airDodges = (g.stats.airDodges || 0) + 1;
        } else {
          let dmg = e.dmg;
          if (e.element) {
            const rel = elementRelation(e.element, p.element);
            if (rel === 'weak') dmg = Math.round(dmg * 1.3);
            else if (rel === 'resist') dmg = Math.round(dmg * 0.7);
            spawnVfx(e.element, 'burst', p.s.x, GROUND - (p.z || 0) - 140, { scale: 0.45, life: 0.3 });
            elemSound(`elem_${e.element}`, p.s.x, { vol: 0.7, minGap: 0.35 });
          }
          damagePlayer(dmg, dir);
        }
      }
    }
    if (s.finished) {
      e.attackAudioPlayed = false;
      e.actionHandle = null;
      // 獵犬：撲咬的影片裡身體往前移了一段，收招時把這段位移加到座標上（不然換回待機會瞬移回原地）
      if (T.lunge) {
        const d = s.facing === 'right' ? 1 : -1;
        let nx = s.x + lungeShift(e) * d;
        const stop = p.s.x - d * T.bodyPx; // 撲過頭的話停在主角面前，不疊在身上
        if (d > 0 ? nx > stop && s.x < p.s.x : nx < stop && s.x > p.s.x) nx = stop;
        s.x = clamp(nx, 30, WORLD - 30);
      }
      e.state = 'approach'; e.cd = rand(...e.cdRange); s.play('idle', { restart: true });
    }
  }

  // 魔像走路音效循環
  if (e.state !== 'dead' && s.action === 'walk') {
    if (!e.walkActive) {
      e.walkActive = true;
      if (actionsWithSfx.has(`${e.type || 'golem'}/walk`)) {
        const { pan, vol } = getGolemAudioProps(e, 0.5);
        e.walkHandle = g.audio?.play(`${e.type || 'golem'}/walk`, { loop: true, pan, vol });
      }
    }
  } else {
    if (e.walkActive) {
      e.walkActive = false;
      if (e.walkHandle) {
        g.audio?.stop(e.walkHandle);
        e.walkHandle = null;
      }
    }
  }

  s.update(dt);
}

function damagePlayer(dmg, dir = 1) {
  const p = g.player;
  if (!p || p.state === 'dead' || g.stageTransition) return;

  // 護盾在最前面判斷：完全擋下傷害、浮字「護盾」、移除護盾、無敵 0.5 秒
  if (p.buffs?.shield > 0) {
    p.buffs.shield = 0;
    p.invuln = Math.max(p.invuln, 0.5);
    floatText(p.s.x, GROUND - (p.z || 0) - 280, '護盾', '#818cf8', 28);
    g.audio?.play('guard');
    return;
  }

  if (p.z > JUMP.dodgeHeight) {
    floatText(p.s.x, GROUND - p.z - 260, '閃避', '#8cc4ff');
    g.stats.airDodges = (g.stats.airDodges || 0) + 1;
    return;
  }
  if (p.invuln > 0) {
    if (p.state === 'backstep' || p.state === 'dash') {
      floatText(p.s.x, GROUND - 320, '迴避', '#8cc4ff');
      g.stats.dodges = (g.stats.dodges || 0) + 1;
    }
    return;
  }

  dmg = Math.round(dmg * (PLAYER.dmgTakenMult ?? 1)); // Ren 不能防禦也比較脆：受到的傷害 ×1.5

  // 防禦正面受擊判定
  const isFront = (p.s.facing === 'right' ? dir < 0 : dir > 0);
  if (p.state === 'guard' && isFront) {
    g.audio?.play('guard');
    const guardDmg = Math.max(1, Math.min(Math.floor(dmg * 0.3), Math.round(dmg * 0.25)));
    p.hp -= guardDmg;
    const focusCount = getBlessingCount('focus');
    p.meter = clamp(p.meter + 4 * (1 + 0.3 * focusCount), 0, 100);
    g.stats.guardBlocks = (g.stats.guardBlocks || 0) + 1;
    g.hitStop = 0.04;
    g.shake = Math.max(g.shake, 4);
    floatText(p.s.x, GROUND - 300, `防禦 -${guardDmg}`, '#8cc4ff');
    sparks(p.s.x, GROUND - 160, dir, 12, '#cce5ff');
    const pushDir = p.s.facing === 'right' ? -1 : 1;
    p.s.x = clamp(p.s.x + pushDir * 60, PLAYER_EDGE, WORLD - PLAYER_EDGE);

    // 鐵壁祝福回血
    const aegisCount = getBlessingCount('aegis');
    if (aegisCount > 0) {
      const heal = aegisCount * 3;
      p.hp = Math.min(p.maxHp, p.hp + heal);
      floatText(p.s.x, GROUND - 330, `+${heal} HP`, '#5ee08a', 20);
    }
    p.s.x = clamp(p.s.x + pushDir * 60, PLAYER_EDGE, WORLD - PLAYER_EDGE);

    if (p.hp <= 0) {
      stopPlayerActionSound(p);
      stopPlayerLoopSound(p);
      voice('death');
      p.hp = 0; p.state = 'dead'; p.vx = 0; p.s.play('death', { restart: true });
      if (actionsWithSfx.has(`${heroId}/death`)) {
        p.actionHandle = g.audio?.play(`${heroId}/death`, { rate: 1, vol: 1 });
      }
      g.phase = 'over';
      if (g.bgmHandle) { g.audio?.stop(g.bgmHandle); g.bgmHandle = null; }
      const oldBest = getBestScore();
      g.isNewRecord = g.score > oldBest;
      saveBestScore(g.score);
    }
    return;
  }

  stopPlayerActionSound(p);
  stopPlayerLoopSound(p);
  g.audio?.play('hurt');
  voice(p.hp - dmg <= 0 ? 'death' : 'hurt');
  p.hp -= dmg;
  g.combo = 0;
  g.shake = Math.max(g.shake, 8);
  g.hitStop = 0.08;
  const pz = p.z || 0;
  floatText(p.s.x, GROUND - pz - 260, `-${dmg}`, '#ff6b6b');
  sparks(p.s.x, GROUND - pz - 140, dir, 10, '#ff8a80');
  p.move = null; p.buffered = null;
  p.lastMove = null; p.chainTimer = 0; p.chainBonus = false; p.chainShown = false;
  p.airJumps = 0;
  p.isFlipping = false;
  p.flipAction = null;
  p.jumpDir = 'up';
  if (p.z > 0) {
    p.vz = 0;
  }

  if (p.hp <= 0) {
    p.hp = 0; p.state = 'dead'; p.vx = 0; p.s.play('death', { restart: true });
    if (actionsWithSfx.has(`${heroId}/death`)) {
      p.actionHandle = g.audio?.play(`${heroId}/death`, { rate: 1, vol: 1 });
    }
    g.phase = 'over';
    if (g.bgmHandle) { g.audio?.stop(g.bgmHandle); g.bgmHandle = null; }
    const oldBest = getBestScore();
    g.isNewRecord = g.score > oldBest;
    saveBestScore(g.score);
    return;
  }

  // 連續受擊保護：3 秒內被打中 3 次，第 3 次給予 2 秒無敵
  p.recentHits = (p.recentHits || []).filter((t) => g.time - t <= 3.0);
  p.recentHits.push(g.time);
  if (p.recentHits.length >= 3) {
    p.invuln = 2.0;
    p.recentHits = [];
  } else {
    p.invuln = PLAYER.invuln;
  }

  if (has(hero, 'hit')) {
    p.state = 'hit'; p.vx = dir * 260; p.s.play('hit', { restart: true });
    if (actionsWithSfx.has(`${heroId}/hit`)) {
      p.actionHandle = g.audio?.play(`${heroId}/hit`, { rate: 1.3, vol: 1 });
    }
  }
}

// ---------- 特效 ----------
function floatText(x, y, text, color, size = 26) { g.texts.push({ x, y, text, color, size, t: 0 }); }
function sparks(x, y, dir, n, color = '#fff3b0') {
  for (let i = 0; i < n; i++) {
    const a = rand(-1.1, 1.1) + (dir > 0 ? 0 : Math.PI);
    const v = rand(220, 620);
    g.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: 0, life: rand(0.25, 0.5), color });
  }
}

// ---------- 獵犬、魔眼 ----------
// 獵犬撲咬的整段位移（攻擊動畫最後一格與第一格的重心差，畫面像素）
const lungeCache = {};
function lungeShift(e) {
  if (!(e.type in lungeCache)) {
    const cx = computeActionCentroidsX(e.s.character, 'attack');
    lungeCache[e.type] = cx.length > 1 ? cx[cx.length - 1] - cx[0] : 0;
  }
  return lungeCache[e.type] * e.s.scale;
}

// 魔眼：浮在主角頭上高度附近，保持 keep 距離，冷卻好了就射一發
function updateEyeEnemy(e, dt, dx, dist) {
  const s = e.s, p = g.player, T = e.T;
  s.y = GROUND - T.hover + Math.sin(g.time * 2.4 + e.id) * 8;
  if (e.state === 'stagger') {
    e.stun -= dt;
    if (e.stun <= 0) e.state = 'approach';
  } else if (e.state === 'approach') {
    s.facing = dx > 0 ? 'right' : 'left';
    if (p.state === 'dead') s.play('idle');
    else if (dist > T.keep[1]) { s.x += Math.sign(dx) * T.speed * dt; s.play('walk'); }
    else if (dist < T.keep[0]) { s.x = clamp(s.x - Math.sign(dx) * T.speed * dt, 40, WORLD - 40); s.play('walk'); }
    else if (e.cd <= 0 && g.enemies.filter((o) => o.state === 'attack').length < 2) { e.state = 'attack'; e.struck = false; e.attackAudioPlayed = false; s.play('attack', { restart: true }); }
    else s.play('idle');
  } else if (e.state === 'attack') {
    if (!e.attackAudioPlayed) {
      e.attackAudioPlayed = true;
      if (actionsWithSfx.has('eye/attack')) { const { pan, vol } = getGolemAudioProps(e); e.actionHandle = g.audio?.play('eye/attack', { pan, vol }); }
    }
    if (!e.struck && progress(s) >= T.window[0]) { e.struck = true; fireShot(e); }
    if (s.finished) { e.state = 'approach'; e.cd = rand(...e.cdRange); s.play('idle', { restart: true }); }
  }
  s.update(dt);
}

function eyeCenterY(e) {
  const h = (e.s.meta?.bbox?.h || 140) * e.s.scale;
  return e.s.y - h * 0.5;
}

// 屬性彈：瞄準主角胸口；跳起來會從腳下飛過，防禦擋得住，攻擊打得掉
function fireShot(e) {
  const p = g.player, T = e.T;
  const dir = e.s.facing === 'right' ? 1 : -1;
  const x = e.s.x + dir * T.bodyPx, y = eyeCenterY(e);
  const flight = Math.max(0.3, Math.abs(p.s.x - x) / T.shot.speed);
  const vy = clamp((GROUND - 110 - y) / flight, -200, 260);
  g.shots.push({ x, y, vx: dir * T.shot.speed, vy, t: 0, life: T.shot.life, r: T.shot.r, el: e.element, dmg: e.dmg });
  g.stats.shots = (g.stats.shots || 0) + 1;
  spawnVfx(e.element || 'neutral', 'burst', x, y, { scale: 0.3, life: 0.2 });
}

function updateShots(dt) {
  const p = g.player;
  for (const sh of g.shots) {
    sh.t += dt; sh.x += sh.vx * dt; sh.y += sh.vy * dt;
    if (Math.random() < dt * 40) {
      if (sh.el) elemParticles(sh.x, sh.y, 0, 1, sh.el, 0.6);
      else g.fx.push({ x: sh.x, y: sh.y, vx: -sh.vx * 0.1, vy: rand(-30, 30), t: 0, life: 0.25, color: '#f0abfc', glow: true, size: 4, grav: 0 });
    }
    if (!p || p.state === 'dead' || sh.dead) continue;
    const pz = p.z || 0;
    const hitX = Math.abs(sh.x - p.s.x) < sh.r + PLAYER.bodyHalf * P_SCALE;
    const hitY = sh.y > GROUND - pz - 200 && sh.y < GROUND - pz;
    if (hitX && hitY) {
      sh.dead = true;
      spawnVfx(sh.el || 'neutral', 'burst', sh.x, sh.y, { scale: 0.5, life: 0.3 });
      if (sh.el) {
        const rel = elementRelation(sh.el, p.element);
        sh.dmg = Math.round(sh.dmg * (rel === 'weak' ? 1.3 : rel === 'resist' ? 0.7 : 1));
        elemSound(`elem_${sh.el}`, p.s.x, { vol: 0.6, minGap: 0.35 });
      }
      damagePlayer(sh.dmg, Math.sign(sh.vx));
    }
  }
  g.shots = g.shots.filter((sh) => !sh.dead && sh.t < sh.life && sh.x > 0 && sh.x < WORLD && sh.y < GROUND + 20);
}

// 主角的攻擊範圍打掉飛來的屬性彈
function cutShots(a, b) {
  for (const sh of g.shots) {
    if (sh.dead || sh.x < a - sh.r || sh.x > b + sh.r || sh.y < GROUND - 300) continue;
    sh.dead = true;
    g.stats.shotsCut = (g.stats.shotsCut || 0) + 1;
    floatText(sh.x, sh.y - 30, '斬落', '#e2e8f0', 20);
    sparks(sh.x, sh.y, Math.sign(sh.vx) * -1, 10, sh.el ? ELEMENTS[sh.el].color : '#f0abfc');
    g.audio?.play('guard', { vol: 0.5 });
  }
}

function drawShots() {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const sh of g.shots) {
    const x = sh.x - g.camX, col = sh.el ? ELEMENTS[sh.el].color : '#e879f9';
    const img = sh.el ? vfxImages[sh.el]?.orb : null;
    const pulse = 1 + 0.15 * Math.sin(g.time * 30 + sh.x);
    if (img) {
      const sz = sh.r * 2.6 * pulse;
      ctx.drawImage(img, x - sz / 2, sh.y - sz / 2, sz, sz);
    } else {
      const grad = ctx.createRadialGradient(x, sh.y, 2, x, sh.y, sh.r * 1.6 * pulse);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, col); grad.addColorStop(1, col + '00');
      ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(x, sh.y, sh.r * 1.6 * pulse, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// ---------- 樓層頭目 ----------
// 打到護盾：剋制屬性削護盾（×1.5）、其他攻擊只削 1；回傳要扣的 HP（護盾還在＝0），護盾已破回傳 null
function bossShieldHit(e, dmg, rel, dir) {
  if (e.shieldBroken || e.shield <= 0) return null;
  const counter = rel === 'weak';
  const sd = counter ? Math.round(dmg * BOSS.counterShieldMult) : BOSS.chip;
  e.shield = Math.max(0, e.shield - sd);
  const col = counter ? ELEMENTS[g.player.element].color : '#a5b4fc';
  floatText(e.s.x + rand(-30, 30), GROUND - 330 * e.s.scale / G_SCALE * 0.75, counter ? `護盾 -${sd}` : '無效', col, counter ? 30 : 22);
  if (!counter) {
    g.audio?.play('guard', { vol: 0.6 });
    if (g.time - (e.hintT ?? -9) > 2.5) {
      e.hintT = g.time;
      floatText(e.s.x, GROUND - 380, `破盾需要「${ELEMENTS[counterOf(e.element)].name}」屬性！`, ELEMENTS[counterOf(e.element)].color, 26);
    }
  }
  if (e.shield <= 0) breakShield(e, dir);
  return 0;
}

function breakShield(e, dir) {
  e.shieldBroken = true;
  sysMsg('汙染護盾　破壞', '#ffffff');
  g.stats.shieldBreaks = (g.stats.shieldBreaks || 0) + 1;
  floatText(e.s.x, GROUND - 400, '護盾破壞！', '#ffffff', 44);
  spawnVfx(e.element, 'burst', e.s.x, GROUND - 200, { scale: 2.0, life: 0.6, grow: [0.3, 1.5] });
  spawnVfx('neutral', 'burst', e.s.x, GROUND - 200, { scale: 1.4, life: 0.4, grow: [0.3, 1.4], delay: 0.05 });
  elemParticles(e.s.x, GROUND - 200, 0, 40, e.element);
  g.elemFlash = { color: '#ffffff', t: 0, life: 0.4 };
  g.hitStop = Math.max(g.hitStop, 0.22);
  g.shake = Math.max(g.shake, 18);
  g.audio?.play('hit_heavy');
  elemSound('elem_weak', e.s.x);
  stopEnemySound(e);
  e.state = 'stagger'; e.stun = BOSS.breakStun; e.vx = dir * 160;
  e.s.play(has(e.s.character, 'hit') ? 'hit' : 'idle', { restart: true });
  golemVoice(e, 'hurt');
}

// 頭目倒下：本層攻略完成。剩下的守衛停止運作、核心淨化的大爆炸
function floorCleared(boss) {
  g.stats.floors = (g.stats.floors || 0) + 1;
  sysMsg(`第 ${boss.floor} 層　核心淨化完了`, '#ffd166');
  for (const o of g.enemies) {
    if (o === boss || o.state === 'dead') continue;
    o.hp = 0; o.state = 'dead'; o.s.play('death', { restart: true });
    floatText(o.s.x, GROUND - 260, '停止運作', '#94a3b8', 20);
  }
  for (let k = 0; k < 4; k++) {
    spawnVfx(ELEMENT_IDS[k], 'burst', boss.s.x + rand(-80, 80), GROUND - 180 + rand(-60, 40), { scale: 1.3, life: 0.6, grow: [0.3, 1.5], delay: k * 0.08 });
  }
  floatText(boss.s.x, GROUND - 420, '核心淨化', '#ffd166', 40);
  g.slowmo = Math.max(g.slowmo || 0, 0.8);
  g.flashScreen = Math.max(g.flashScreen || 0, 0.3);
  g.score += 3000 * boss.floor;
  elemSound('elem_absorb', boss.s.x);
}

// 鑰匙守衛不在、主角也沒有剋制屬性、地上也沒有對的碎片 → 過一陣子補一隻（避免卡關）
function updateBossKey(dt) {
  const boss = g.enemies.find((o) => o.isBoss && o.state !== 'dead');
  if (!boss || boss.shieldBroken || g.phase !== 'play') return;
  const need = counterOf(boss.element);
  const ok = g.player?.element === need || g.enemies.some((o) => o.isKey && o.state !== 'dead')
    || g.pickups.some((pk) => ITEMS[pk.type]?.element === need);
  if (ok) { g.keyTimer = 0; return; }
  if ((g.keyTimer = (g.keyTimer || 0) + dt) >= BOSS.keyRespawn) {
    g.keyTimer = 0;
    const k = spawnKeyGolem(getWaveConfig(g.wave), g.player.s.x > boss.s.x ? 1 : -1);
    floatText(k.s.x, GROUND - 300, '鑰匙守衛出現', ELEMENTS[k.element].color, 24);
  }
}

// ---------- 屬性 ----------
// 攻方屬性對守方屬性：weak＝剋制、resist＝被剋或同屬性、neutral＝無關或守方無屬性、none＝攻方無屬性
function elementRelation(atk, def) {
  if (!atk) return 'none';
  if (!def) return 'neutral';
  if (ELEMENTS[atk].beats === def) return 'weak';
  if (atk === def || ELEMENTS[def].beats === atk) return 'resist';
  return 'neutral';
}

function setPlayerElement(p, id, lv = 1, { quiet = false } = {}) {
  if (!id || !ELEMENTS[id]) { p.element = null; p.elemLv = 0; p.elemTime = 0; return; }
  p.element = id; p.elemLv = lv; p.elemTime = ELEM.duration[lv];
  const E = ELEMENTS[id], pz = p.z || 0;
  if (!quiet) floatText(p.s.x, GROUND - pz - 310, `${E.name}屬性${lv >= 2 ? '・強化' : ''}！　剋${ELEMENTS[E.beats].name}`, E.color, 28);
  sysMsg(quiet ? `屬性竊取：${E.name}・強化` : `屬性取得：${E.name}　Lv${lv}`, E.color);
  spawnVfx(id, 'burst', p.s.x, GROUND - pz - 130, { scale: lv >= 2 ? 1.1 : 0.75, life: 0.45, grow: [0.3, 1.3] });
  if (!quiet) elemSound(`elem_${id}`, p.s.x, { vol: 0.8 });
  elemParticles(p.s.x, GROUND - pz - 130, 0, 24, id);
}

// 屬性命中聲是 H3 產的真實聲音（約 1.4 秒），連打時同一種 0.35 秒內只播一次，避免疊成一團
const elemSoundLast = {};
function elemSound(name, x, { minGap = 0, ...opts } = {}) {
  if (minGap && g.time - (elemSoundLast[name] ?? -9) < minGap) return null;
  elemSoundLast[name] = g.time;
  const pan = clamp(((x - g.camX) - 640) / 640, -1, 1);
  return g.audio?.play(name, { pan, ...opts });
}

// 命中後的屬性效果與特效（damageEnemy 呼叫）
function elementalHit(e, mv, dir, { pEl, rel, lv, dmg, isHeavy, absorb }) {
  const p = g.player;
  const hx = e.s.x - dir * 20, hy = GROUND - 150 + rand(-25, 25);
  const fxEl = pEl || mv.fxEl || 'neutral';
  const big = rel === 'weak' ? 1.35 : 1;
  const lvScale = pEl ? (lv >= 2 ? 1.25 : 1) : 0.8;
  // 刀光：沿著揮擊方向；面向左時水平翻轉
  if (!mv.noElem) {
    spawnVfx(fxEl, 'slash', hx - dir * 30, hy, { scale: 0.62 * lvScale * big * (isHeavy ? 1.2 : 1), flip: dir < 0, rot: rand(-0.35, 0.35), life: 0.2, grow: [0.85, 1.15] });
  }
  spawnVfx(fxEl, 'burst', e.s.x + rand(-15, 15), hy, { scale: 0.42 * lvScale * big * (isHeavy ? 1.3 : 1), rot: rand(0, Math.PI * 2), life: 0.26, grow: [0.45, 1.2] });
  if (pEl && rel !== 'resist') elemParticles(e.s.x, hy, dir, Math.round((isHeavy ? 16 : 9) * big * lvScale), pEl);

  if (absorb) {
    const el = e.element;
    e.element = null;
    setPlayerElement(p, el, 2, { quiet: true });
    g.stats.absorbs++;
    floatText(e.s.x, GROUND - 330, `奪取・${ELEMENTS[el].name}！`, ELEMENTS[el].color, 38);
    floatText(p.s.x, GROUND - (p.z || 0) - 280, `${ELEMENTS[el].name}・強化　剋${ELEMENTS[ELEMENTS[el].beats].name}`, ELEMENTS[el].color, 22);
    spawnVfx(el, 'burst', e.s.x, GROUND - 150, { scale: 1.5, life: 0.5, grow: [0.3, 1.4] });
    // 屬性從魔像身上流向主角
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      elemParticles(e.s.x + (p.s.x - e.s.x) * t, GROUND - 150 + Math.sin(t * Math.PI) * -60, 0, 1, el, 0.8);
    }
    g.elemFlash = { color: ELEMENTS[el].color, t: 0, life: 0.35 };
    g.hitStop = Math.max(g.hitStop, 0.16);
    g.shake = Math.max(g.shake, 14);
    elemSound(`elem_${el}`, e.s.x);
    elemSound('elem_absorb', e.s.x);
    return;
  }
  if (mv.isChain) elemSound('elem_thunder', e.s.x, { rate: 1.3, vol: 0.7, minGap: 0.35 });
  if (!pEl || mv.noElem) return;
  elemSound(`elem_${pEl}`, e.s.x, { vol: rel === 'resist' ? 0.4 : (lv >= 2 ? 1 : 0.8), minGap: 0.35 });

  if (rel === 'weak') {
    g.stats.weakHits++;
    elemSound('elem_weak', e.s.x);
    floatText(e.s.x, GROUND - 310, '弱點！', ELEMENTS[pEl].color, 34);
    spawnVfx(pEl, 'burst', e.s.x, GROUND - 160, { scale: 1.25 + 0.2 * lv, rot: rand(0, Math.PI * 2), life: 0.42, grow: [0.3, 1.35], delay: 0.04 });
    g.elemFlash = { color: ELEMENTS[pEl].color, t: 0, life: 0.25 };
    g.hitStop = Math.max(g.hitStop, 0.13);
    g.shake = Math.max(g.shake, 12);
  } else if (rel === 'resist') {
    g.stats.resistHits++;
    floatText(e.s.x, GROUND - 310, '抵抗', '#94a3b8', 22);
    return; // 被剋或同屬性：沒有附加效果
  }

  // 附加效果
  if (pEl === 'fire') {
    e.burn = ELEM.burn.time[lv]; e.burnLv = lv; e.burnTick = Math.min(e.burnTick || ELEM.burn.tick, ELEM.burn.tick);
  } else if (pEl === 'water') {
    e.slow = ELEM.slow.time[lv];
  } else if (pEl === 'wind') {
    e.vx *= ELEM.knock[lv];
  } else if (pEl === 'thunder' && !mv.isChain) {
    // 連鎖：打中後跳到最近的另一隻魔像
    let best = null, bd = ELEM.chain.range;
    for (const o of g.enemies) {
      if (o === e || o.state === 'dead' || o.isGolden) continue;
      const d = Math.abs(o.s.x - e.s.x);
      if (d < bd) { bd = d; best = o; }
    }
    if (best) {
      g.bolts.push({ x1: e.s.x, y1: GROUND - 160, x2: best.s.x, y2: GROUND - 150, t: 0, life: 0.28, color: ELEMENTS.thunder.color, w: lv >= 2 ? 5 : 3.5 });
      g.stats.chainHits++;
      damageEnemy(best, { dmg: Math.max(1, Math.round(mv.dmg * ELEM.chain.ratio[lv])), knock: 60, meter: 0, stun: ELEM.chain.stun, noElem: true, isChain: true, fxEl: 'thunder' }, best.s.x > e.s.x ? 1 : -1);
    }
  }
}

// 燃燒（不會燒死，最低留 1 HP）與屬性氣場；在魔像的 dt 被減速縮放之前呼叫
function updateEnemyElement(e, dt) {
  if (e.slow > 0) e.slow = Math.max(0, e.slow - dt);
  if (e.burn > 0) {
    e.burn -= dt; e.burnTick -= dt;
    if (e.burnTick <= 0) {
      e.burnTick += ELEM.burn.tick;
      const shielded = e.isBoss && !e.shieldBroken;
      const d = shielded ? 0 : Math.min(ELEM.burn.dmg[e.burnLv] || 3, Math.max(0, e.hp - 1));
      if (d > 0) {
        e.hp -= d; g.stats.burnDmg += d; g.score += d * 10;
        elemSound('elem_burn', e.s.x);
        floatText(e.s.x + rand(-20, 20), GROUND - 230, String(d), '#ff9a3c', 18);
      }
    }
    if (Math.random() < dt * 30) elemParticles(e.s.x + rand(-40, 40), GROUND - rand(30, 200), 0, 1, 'fire', 0.7);
  }
  if (e.slow > 0 && Math.random() < dt * 14) elemParticles(e.s.x + rand(-40, 40), GROUND - rand(60, 220), 0, 1, 'water', 0.6);
  if (e.element && Math.random() < dt * 10) elemParticles(e.s.x + rand(-50, 50), GROUND - rand(20, 240), 0, 1, e.element, 0.55);
}

// 屬性粒子：火往上飄、水滴有重力、雷短促直線、風水平拉長
function elemParticles(x, y, dir, n, el, sizeMult = 1) {
  if (!ELEMENTS[el]) return sparks(x, y, dir, n);
  for (let i = 0; i < n; i++) {
    const side = dir || (Math.random() < 0.5 ? -1 : 1);
    const f = { x, y, t: 0, glow: true, size: rand(3, 7) * sizeMult };
    if (el === 'fire') {
      Object.assign(f, { vx: side * rand(30, 220), vy: rand(-380, -120), grav: -260, life: rand(0.35, 0.7), color: Math.random() < 0.5 ? '#ffb347' : '#ff5a1f' });
    } else if (el === 'water') {
      Object.assign(f, { vx: side * rand(120, 480), vy: rand(-520, -160), grav: 1600, life: rand(0.35, 0.6), color: Math.random() < 0.6 ? '#8fdcff' : '#ffffff' });
    } else if (el === 'thunder') {
      const a = rand(0, Math.PI * 2), v = rand(400, 900);
      Object.assign(f, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, grav: 0, life: rand(0.1, 0.22), color: Math.random() < 0.6 ? '#fff6a0' : '#c9a0ff', streak: true });
    } else {
      Object.assign(f, { vx: side * rand(500, 1000), vy: rand(-120, 60), grav: 0, life: rand(0.18, 0.35), color: Math.random() < 0.6 ? '#c8ffe0' : '#ffffff', streak: true });
    }
    g.fx.push(f);
  }
}

// 貼圖特效：素材是 assets/vfx/<屬性>/<burst|slash|orb>.png，用加亮混合；放大、淡出
function spawnVfx(el, kind, x, y, { scale = 0.6, rot = 0, flip = false, life = 0.25, grow = [0.6, 1.15], delay = 0 } = {}) {
  if (!vfxImages[el]?.[kind]) return;
  g.vfx.push({ el, kind, x, y, scale, rot, flip, life, grow, t: -delay });
}

function updateVfx(dt) {
  for (const v of g.vfx) v.t += dt;
  g.vfx = g.vfx.filter((v) => v.t < v.life);
  for (const b of g.bolts) b.t += dt;
  g.bolts = g.bolts.filter((b) => b.t < b.life);
  if (g.elemFlash && (g.elemFlash.t += dt) >= g.elemFlash.life) g.elemFlash = null;
}

function drawVfx() {
  ctx.save();
  const base = ctx.getTransform(); // 保留畫面震動的位移
  for (const v of g.vfx) {
    if (v.t < 0) continue;
    const img = vfxImages[v.el][v.kind];
    const k = v.t / v.life;
    const sc = v.scale * (v.grow[0] + (v.grow[1] - v.grow[0]) * (1 - (1 - k) * (1 - k)));
    const a = k < 0.15 ? 1 : clamp(1 - (k - 0.15) / 0.85, 0, 1);
    ctx.setTransform(base);
    ctx.translate(v.x - g.camX, v.y);
    ctx.rotate(v.rot);
    ctx.scale(v.flip ? -sc : sc, sc);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = a * 0.85;
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * 0.6;
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
  }
  ctx.setTransform(base);
  ctx.globalCompositeOperation = 'lighter';
  // 連鎖閃電：每格重新抖動成鋸齒線
  for (const b of g.bolts) {
    const a = 1 - b.t / b.life;
    const segs = 9, pts = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, end = i === 0 || i === segs;
      pts.push([b.x1 + (b.x2 - b.x1) * t + (end ? 0 : rand(-14, 14)) - g.camX, b.y1 + (b.y2 - b.y1) * t + (end ? 0 : rand(-34, 34)) - Math.sin(t * Math.PI) * 50]);
    }
    // 紫色外框（亮背景也看得到）→ 黃色光暈（加亮）→ 白芯
    for (const [w, col, op, al] of [[b.w * 2.4, '#7c3aed', 'source-over', 0.85], [b.w * 3, b.color, 'lighter', 0.5], [b.w, '#ffffff', 'source-over', 1]]) {
      ctx.globalCompositeOperation = op;
      ctx.globalAlpha = a * al;
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }
  ctx.restore();
}

function update(dt) {
  if (pressed.has('m')) {
    g.audio?.setMuted(!g.audio.muted);
    try { localStorage.setItem('mira-play-muted', String(g.audio.muted)); } catch {}
    pressed.delete('m');
  }

  // 統一按鍵處理：enter、r、p 走 pressed
  if (g.phase === 'title') {
    g.time += dt;
    g.player?.s.update(dt);
    if (titleSprites.mira) titleSprites.mira.update(dt);
    if (titleSprites.ren) titleSprites.ren.update(dt);

    if (heroChars.ren) {
      if (pressed.has('a') || pressed.has('arrowleft') || pressed.has('1')) {
        selectHero('mira');
      } else if (pressed.has('d') || pressed.has('arrowright') || pressed.has('2')) {
        selectHero('ren');
      }
    }

    if (pressed.has('enter') || pressed.has('r')) {
      reset();
    }
    pressed.clear();
    return;
  }

  if (g.phase === 'over') {
    g.time += dt;
    for (const f of g.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.grav ?? 1400) * dt; }
    g.fx = g.fx.filter((f) => f.t < f.life);
    updateVfx(dt);
    for (const t of g.texts) { t.t += dt; t.y -= 60 * dt; }
    g.texts = g.texts.filter((t) => t.t < 0.9);
    g.shake = Math.max(0, g.shake - 40 * dt);
    g.player?.s.update(dt);
    for (const e of g.enemies) {
      if (e.state === 'dead') { e.s.update(dt); if (e.s.finished) e.dead += dt; }
      else e.s.update(dt);
    }
    if (pressed.has('r')) {
      reset();
    } else if (pressed.has('enter')) {
      // 結算畫面按 Enter 回到開始畫面更換角色
      stopPlayerActionSound(g.player);
      stopPlayerLoopSound(g.player);
      for (const e of g.enemies) stopEnemySound(e);
      if (g.bgmHandle) { g.audio?.stop(g.bgmHandle); g.bgmHandle = null; }
      g.player = newPlayer();
      g.enemies = []; g.fx = []; g.texts = []; g.pickups = []; g.dashShadows = []; g.chests = []; g.rocks = []; g.vfx = []; g.bolts = []; g.elemFlash = null; g.sysMsgs = []; g.shots = []; g.seenTypes = new Set();
      g.waveEvent = 'none'; g.blessOptions = [];
      g.stageFade = 0; g.stageTransition = null; g.stage = 'forest';
      g.phase = 'title';
    }
    pressed.clear();
    return;
  }

  if (g.phase === 'bless') {
    g.time += dt;
    if (pressed.has('a') || pressed.has('arrowleft')) {
      g.blessSelect = (g.blessSelect + (g.blessOptions.length - 1)) % Math.max(1, g.blessOptions.length);
    } else if (pressed.has('d') || pressed.has('arrowright')) {
      g.blessSelect = (g.blessSelect + 1) % Math.max(1, g.blessOptions.length);
    }
    if (pressed.has('1') && g.blessOptions.length > 0) {
      chooseBlessing(0);
    } else if (pressed.has('2') && g.blessOptions.length > 1) {
      chooseBlessing(1);
    } else if (pressed.has('3') && g.blessOptions.length > 2) {
      chooseBlessing(2);
    } else if (pressed.has('enter') || pressed.has(' ')) {
      chooseBlessing(g.blessSelect);
    }
    pressed.clear();
    return;
  }

  if (g.phase === 'play') {
    if (pressed.has('p')) {
      g.paused = !g.paused;
      pressed.delete('p');
    }
    if (pressed.has('r')) {
      reset();
      pressed.clear();
      return;
    }
  }

  if (g.paused || g.phase === 'loading' || g.phase === 'error') {
    pressed.clear();
    return;
  }

  if (g.hitStop > 0) {
    // 命中停頓期間按的鍵保留到停頓結束再處理
    g.hitStop -= dt;
    return;
  }

  const rawDt = dt;
  if (g.slowmo > 0) {
    g.slowmo = Math.max(0, g.slowmo - rawDt);
    dt = rawDt * 0.3;
  }
  if (g.flashScreen > 0) {
    g.flashScreen = Math.max(0, g.flashScreen - rawDt);
  }

  g.time += dt;
  for (const f of g.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.grav ?? 1400) * dt; }
  g.fx = g.fx.filter((f) => f.t < f.life);
  updateVfx(dt);
  updateSysMsgs(dt);
  updateShots(dt);
  for (const t of g.texts) { t.t += dt; t.y -= 60 * dt; }
  g.texts = g.texts.filter((t) => t.t < 0.9);
  for (const sh of g.dashShadows) { sh.t += dt; }
  g.dashShadows = g.dashShadows.filter((sh) => sh.t < sh.life);
  g.shake = Math.max(0, g.shake - 40 * dt);
  if (g.banner && (g.banner.t -= dt) <= 0) g.banner = null;

  // 換關過渡更新（0.5s 淡出成黑 -> 換背景/顯示大橫幅 -> 0.5s 淡入 -> startWave）
  if (g.stageTransition) {
    const tr = g.stageTransition;
    tr.timer += dt;
    if (tr.timer < 0.5) {
      g.stageFade = clamp(tr.timer / 0.5, 0, 1);
    } else {
      if (!tr.switched) {
        tr.switched = true;
        g.stage = tr.nextStageId;
        g.stats.stages = (g.stats.stages || 1) + 1;
        const stageName = STAGE_DATA[g.stage]?.name || '';
        g.banner = {
          text: `第 ${tr.stageNum} 關　${stageName}`,
          t: 2.0,
          isStage: true,
        };
      }
      if (tr.timer < 1.0) {
        g.stageFade = clamp(1 - (tr.timer - 0.5) / 0.5, 0, 1);
      } else {
        g.stageFade = 0;
        g.stageTransition = null;
        startWave();
      }
    }
  }

  updateStageParticles(dt);

  updatePlayer(dt);
  updateEnemies(dt);
  g.enemies = g.enemies.filter((e) => e.dead < 1.2);

  // 寶箱搖晃倒數與清除已開啟
  for (const chest of g.chests) {
    if (chest.shake > 0) chest.shake = Math.max(0, chest.shake - dt);
  }
  g.chests = g.chests.filter((c) => !c.opened);

  // 落石事件更新
  if (g.waveEvent === 'rockfall' && !g.waveCleared) {
    g.rockTimer -= dt;
    if (g.rockTimer <= 0) {
      g.rockTimer = 1.6 + rng() * 1.0;
      const p = g.player;
      const rx = clamp((p ? p.s.x : 400) + (rng() * 400 - 200), 80, WORLD - 80);
      g.rocks.push({ x: rx, t: 0, warnTime: 0.9, fallTime: 0.25, landed: false, done: false });
    }
  }

  for (const rock of g.rocks) {
    rock.t += dt;
    if (!rock.landed && rock.t >= rock.warnTime + rock.fallTime) {
      rock.landed = true;
      g.audio?.play('hit_heavy', { vol: 0.6 });
      g.shake = Math.max(g.shake, 6);
      sparks(rock.x, GROUND - 10, 1, 14, '#94a3b8');
      sparks(rock.x, GROUND - 10, -1, 14, '#94a3b8');

      // 主角在 50 px 內且離地 < JUMP.dodgeHeight 受 10 點傷害
      const p = g.player;
      if (p && p.state !== 'dead' && Math.abs(p.s.x - rock.x) <= 50) {
        if ((p.z || 0) < JUMP.dodgeHeight) {
          damagePlayer(10, p.s.x < rock.x ? -1 : 1);
        } else {
          floatText(p.s.x, GROUND - (p.z || 0) - 260, '閃避', '#8cc4ff');
          g.stats.airDodges = (g.stats.airDodges || 0) + 1;
        }
      }

      // 魔像在 60 px 內受 20 點傷害
      for (const e of g.enemies) {
        if (e.state === 'dead' || Math.abs(e.s.x - rock.x) > 60) continue;
        e.hp -= 20;
        e.flash = 0.12;
        floatText(e.s.x, GROUND - 260, '20', '#ffffff');
        sparks(e.s.x, GROUND - 140, 1, 10, '#ffffff');
        if (e.hp <= 0) {
          stopEnemySound(e);
          e.attackAudioPlayed = false;
          e.state = 'dead';
          e.s.play('death', { restart: true });
          golemVoice(e, 'death');
          if (actionsWithSfx.has(`${e.type || 'golem'}/death`)) {
            const { pan: gPan, vol: gVol } = getGolemAudioProps(e);
            e.actionHandle = g.audio?.play(`${e.type || 'golem'}/death`, { rate: 1, pan: gPan, vol: gVol });
          }
          if (e.isGolden) {
            g.score += 2000;
            floatText(e.s.x, GROUND - 260, '黃金魔像！', '#ffd166', 28);
          } else {
            g.score += 500;
            g.kills = (g.kills || 0) + 1;
            if (e.isElite) spawnItem('heal_l', e.s.x);
            rollDrop(e.s.x);
          }
        } else if (e.state !== 'attack') {
          stopEnemySound(e);
          e.state = 'stagger';
          e.stun = 0.4;
          e.s.play(has(e.s.character, 'hit') ? 'hit' : 'idle', { restart: true });
        }
      }
    }
    if (rock.t >= rock.warnTime + rock.fallTime + 0.3) {
      rock.done = true;
    }
  }
  g.rocks = g.rocks.filter((r) => !r.done);

  // 道具拾取判定、吸附與消失倒數
  for (let i = g.pickups.length - 1; i >= 0; i--) {
    const pick = g.pickups[i];
    pick.life -= dt;
    if (pick.life <= 0) {
      g.pickups.splice(i, 1);
      continue;
    }

    // 落地散開物理
    if (pick.y < GROUND - 36 || pick.vy !== 0) {
      pick.vy += 1200 * dt;
      pick.x = clamp(pick.x + pick.vx * dt, 60, WORLD - 60);
      pick.y += pick.vy * dt;
      if (pick.y >= GROUND - 36) {
        pick.y = GROUND - 36;
        pick.vx = 0;
        pick.vy = 0;
      }
    }

    const p = g.player;
    if (p && p.state !== 'dead') {
      const dx = p.s.x - pick.x;
      const dist = Math.abs(dx);
      // 主角 140 px 內時以 500 px/s 被吸過去
      if (dist <= 140 && dist > 0) {
        const move = Math.min(dist, 500 * dt);
        pick.x += Math.sign(dx) * move;
      }
      // 60 px 內拾取
      if (Math.abs(p.s.x - pick.x) <= 60) {
        g.audio?.play('pickup');
        const type = pick.type || 'heal_s';
        if (!g.stats.itemsPicked) g.stats.itemsPicked = { heal_s: 0, heal_l: 0, energy: 0, berserk: 0, haste: 0, shield: 0 };
        g.stats.itemsPicked[type] = (g.stats.itemsPicked[type] || 0) + 1;
        const pz = p.z || 0;
        if (type === 'heal_s') {
          p.hp = Math.min(p.maxHp, p.hp + 20);
          floatText(p.s.x, GROUND - pz - 300, '+20 HP', '#5ee08a');
          sparks(pick.x, GROUND - 140, 1, 14, '#5ee08a');
        } else if (type === 'heal_l') {
          p.hp = Math.min(p.maxHp, p.hp + 45);
          floatText(p.s.x, GROUND - pz - 300, '+45 HP', '#5ee08a', 30);
          sparks(pick.x, GROUND - 140, 1, 22, '#5ee08a');
        } else if (type === 'energy') {
          p.meter = clamp(p.meter + 30, 0, 100);
          floatText(p.s.x, GROUND - pz - 300, '+30 能量', '#7cc4ff');
          sparks(pick.x, GROUND - 140, 1, 14, '#7cc4ff');
        } else if (type === 'berserk') {
          p.buffs.berserk = 10;
          floatText(p.s.x, GROUND - pz - 300, '狂暴！', '#ef4444', 30);
          sparks(pick.x, GROUND - 140, 1, 14, '#ef4444');
        } else if (type === 'haste') {
          p.buffs.haste = 10;
          floatText(p.s.x, GROUND - pz - 300, '疾風！', '#06b6d4', 30);
          sparks(pick.x, GROUND - 140, 1, 14, '#06b6d4');
        } else if (type === 'shield') {
          p.buffs.shield = 20;
          floatText(p.s.x, GROUND - pz - 300, '護盾！', '#818cf8', 30);
          sparks(pick.x, GROUND - 140, 1, 14, '#818cf8');
        } else if (ITEMS[type]?.element) {
          const el = ITEMS[type].element;
          setPlayerElement(p, el, p.element === el ? Math.max(1, p.elemLv) : 1);
        }
        g.pickups.splice(i, 1);
      }
    }
  }

  if ((g.comboTimer -= dt) <= 0) g.combo = 0;
  updateBossKey(dt);

  // 波次清除與下一波
  if (g.phase === 'play' && !g.stageTransition) {
    const regularEnemies = g.enemies.filter((e) => !e.isGolden);
    const hasEnemies = regularEnemies.length > 0;
    const allDead = hasEnemies && !regularEnemies.some((e) => e.state !== 'dead');

    if (allDead) {
      if (!g.waveCleared) {
        g.waveCleared = true;
        const bonus = g.wave * 300;
        g.score += bonus;
        if (g.bossWave) {
          g.banner = { text: `第 ${floorOf(g.wave)} 層　攻略完成`, t: 2.6, isStage: true, clear: true };
          g.waveTimer = 2.6;
        } else {
          g.banner = { text: `第 ${g.wave} 波 清除！ +${bonus}`, t: 1.5 };
          g.waveTimer = 1.5;
        }
        g.audio?.play('wave_clear');
      }
      if ((g.waveTimer -= dt) <= 0) {
        if (g.wave % 3 === 0) {
          startBlessingPhase();
        } else {
          startWave();
        }
      }
    } else if (!hasEnemies) {
      if ((g.waveTimer -= dt) <= 0) {
        if (g.wave > 0 && g.wave % 3 === 0) {
          startBlessingPhase();
        } else {
          startWave();
        }
      }
    }
  }

  const target = g.player.s.x - W * 0.42;
  g.camX += (clamp(target, 0, WORLD - W) - g.camX) * Math.min(1, dt * 6);
  pressed.clear();
}

// ---------- 繪製 ----------
function hills(par, base, amp, freq, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let sx = 0; sx <= W; sx += 16) {
    const wx = sx + g.camX * par;
    const y = base - amp * (0.55 * Math.sin(wx * freq + seed) + 0.3 * Math.sin(wx * freq * 2.7 + seed * 2) + 0.15 * Math.sin(wx * freq * 6.1));
    ctx.lineTo(sx, y);
  }
  ctx.lineTo(W, H);
  ctx.fill();
}

function drawLegacyBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, '#1b2440'); sky.addColorStop(0.55, '#3d4f7a'); sky.addColorStop(1, '#c98f6b');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,236,200,0.85)';
  ctx.beginPath(); ctx.arc(980 - g.camX * 0.05, 170, 46, 0, Math.PI * 2); ctx.fill();
  hills(0.15, 420, 70, 0.004, '#2c3557', 1);
  hills(0.35, 500, 60, 0.007, '#26324a', 3);
  hills(0.6, 560, 40, 0.012, '#1f2b36', 5);
  const ground = ctx.createLinearGradient(0, GROUND, 0, H);
  ground.addColorStop(0, '#3a4a33'); ground.addColorStop(1, '#141a12');
  ctx.fillStyle = ground; ctx.fillRect(0, GROUND, W, H - GROUND);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let wx = Math.floor(g.camX / 120) * 120; wx < g.camX + W; wx += 120) ctx.fillRect(wx - g.camX, GROUND + 6, 60, 3);
  // 世界邊界
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  if (g.camX < 1) ctx.fillRect(0, 0, 20, H);
  if (g.camX > WORLD - W - 1) ctx.fillRect(W - 20, 0, 20, H);
}

function drawBackground() {
  const stageId = g.stage || 'forest';
  const stageDef = STAGE_DATA[stageId];
  const imgs = stageImages[stageId];
  const isReady = g.bgReady && g.bgReady[stageId] && imgs?.readyFar && imgs?.readyMid;

  if (!isReady || !stageDef) {
    drawLegacyBackground();
    return;
  }

  // 1. 遠景：縮放到高度 GROUND + 8，等比例算寬度。水平位移 -(g.camX × 0.15)，鏡像交替平鋪
  drawParallaxLayer(imgs.far, GROUND + 8, GROUND + 8, 0.15);

  // 2. 中景：縮放到高度 midHeight，底部對齊 GROUND + 12。位移 -(g.camX × 0.45)，鏡像交替平鋪
  const midH = stageDef.midHeight || 300;
  drawParallaxLayer(imgs.mid, midH, GROUND + 12, 0.45);

  // 3. 地面：GROUND 到畫面底部用 ground 的兩個顏色畫垂直漸層；保留現在地面上的淡色短線
  const gColors = stageDef.ground || ['#2f3d2a', '#10160f'];
  const ground = ctx.createLinearGradient(0, GROUND, 0, H);
  ground.addColorStop(0, gColors[0]);
  ground.addColorStop(1, gColors[1]);
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND, W, H - GROUND);

  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let wx = Math.floor(g.camX / 120) * 120; wx < g.camX + W; wx += 120) {
    ctx.fillRect(wx - g.camX, GROUND + 6, 60, 3);
  }

  // 4. 每關粒子（中景之後、角色之前）
  drawStageParticles();

  // 5. 世界邊界的暗條保留
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  if (g.camX < 1) ctx.fillRect(0, 0, 20, H);
  if (g.camX > WORLD - W - 1) ctx.fillRect(W - 20, 0, 20, H);
}

function shadow(x, r, alpha = 0.35) {
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x - g.camX, GROUND, r, r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
}

function drawActor(s, { flash = 0, alpha = 1, blink = false, dropShadow = null, filter = null } = {}) {
  if (blink && Math.floor(g.time * 20) % 2) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (flash > 0) {
    ctx.filter = 'brightness(2.4) saturate(0.4)';
  } else if (filter || dropShadow) {
    ctx.filter = [filter, dropShadow].filter(Boolean).join(' ');
  }
  s.draw(ctx, g.camX, 0);
  ctx.restore();
}

function bar(x, y, w, h, v, color, back = '#00000088') {
  ctx.fillStyle = back; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color; ctx.fillRect(x, y, w * clamp(v, 0, 1), h);
}

function drawChests() {
  for (const chest of g.chests) {
    if (chest.opened) continue;
    const sx = chest.x - g.camX;
    const sy = GROUND - 36;
    ctx.save();
    shadow(chest.x, 50, 0.4);
    if (chest.shake > 0) {
      ctx.translate(rand(-3, 3), 0);
    }
    // 呼吸的金色光暈，讓寶箱在背景上容易被看到
    const glow = ctx.createRadialGradient(sx, GROUND - 32, 6, sx, GROUND - 32, 90);
    glow.addColorStop(0, `rgba(255, 209, 102, ${0.32 + 0.18 * Math.sin(g.time * 4)})`);
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 90, GROUND - 122, 180, 122);
    // 以底部中心放大 1.8 倍（原本 56×36 在 1280 寬的畫面上太小）
    ctx.translate(sx, GROUND); ctx.scale(1.8, 1.8); ctx.translate(-sx, -GROUND);
    // 木箱（棕色、金色鑲邊）
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(sx - 28, sy, 56, 36);
    ctx.fillStyle = '#713f12';
    ctx.fillRect(sx - 26, sy + 14, 52, 2);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx - 28, sy, 56, 36);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - 5, sy + 10, 10, 12);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(sx, sy + 15, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawRocks() {
  for (const rock of g.rocks) {
    const sx = rock.x - g.camX;
    if (rock.t < rock.warnTime) {
      // 地上先出現影子 0.9 秒（越來越大越深）
      const prog = rock.t / rock.warnTime;
      const r = 12 + 28 * prog;
      const alpha = 0.15 + 0.55 * prog;
      ctx.save();
      // 光柱：從畫面上方照下來的淡紅光，告訴玩家「這裡會掉東西」
      const beam = ctx.createLinearGradient(0, 0, 0, GROUND);
      beam.addColorStop(0, 'rgba(255, 90, 60, 0)');
      beam.addColorStop(1, `rgba(255, 90, 60, ${0.12 + 0.2 * prog})`);
      ctx.fillStyle = beam;
      ctx.fillRect(sx - 34, 0, 68, GROUND);
      ctx.fillStyle = `rgba(30, 20, 20, ${alpha})`;
      ctx.beginPath();
      ctx.ellipse(sx, GROUND, r, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      // 危險範圍：和實際判定一樣大（50 px）的紅圈，越接近落地閃得越快
      const blink = 0.55 + 0.45 * Math.sin(rock.t * (8 + 22 * prog));
      ctx.strokeStyle = `rgba(255, 70, 50, ${(0.45 + 0.5 * prog) * blink})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(sx, GROUND, 50, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
      // 驚嘆號
      ctx.font = 'bold 34px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(255, 210, 80, ${0.5 + 0.5 * blink})`;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.lineWidth = 4;
      ctx.strokeText('！', sx, GROUND - 190);
      ctx.fillText('！', sx, GROUND - 190);
      ctx.restore();
    } else if (rock.t < rock.warnTime + rock.fallTime) {
      // 然後石頭落下（從畫面上方掉下的灰色石塊）
      const prog = (rock.t - rock.warnTime) / rock.fallTime;
      const curY = -80 + (GROUND - 20 - (-80)) * (prog * prog);
      ctx.save();
      ctx.fillStyle = 'rgba(20, 15, 15, 0.7)';
      ctx.beginPath();
      ctx.ellipse(sx, GROUND, 40, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 3;
      ctx.translate(sx, curY); ctx.scale(1.5, 1.5); ctx.translate(-sx, -curY); // 石頭放大 1.5 倍
      ctx.beginPath();
      ctx.moveTo(sx - 24, curY);
      ctx.lineTo(sx - 10, curY - 32);
      ctx.lineTo(sx + 18, curY - 26);
      ctx.lineTo(sx + 28, curY + 6);
      ctx.lineTo(sx + 6, curY + 22);
      ctx.lineTo(sx - 20, curY + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

function drawPickups() {
  for (const pick of g.pickups) {
    const sx = pick.x - g.camX;
    const bob = Math.sin((g.time + pick.x * 0.01) * 4) * 6;
    const sy = pick.y + bob;
    const alpha = pick.life < 2 ? (Math.floor(g.time * 10) % 2 ? 0.3 : 1) : 1;
    const type = pick.type || 'heal_s';
    const orbEl = ITEMS[type]?.element;
    if (orbEl) {
      ctx.save();
      ctx.globalAlpha = alpha;
      shadow(pick.x, 20);
      const img = vfxImages[orbEl]?.orb;
      const sz = 72 + Math.sin(g.time * 6) * 5;
      ctx.globalCompositeOperation = 'lighter';
      if (img) {
        ctx.drawImage(img, sx - sz / 2, sy - sz / 2, sz, sz);
      } else {
        ctx.fillStyle = ELEMENTS[orbEl].color;
        ctx.beginPath(); ctx.arc(sx, sy, 18, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = 'bold 15px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      ctx.strokeText(ELEMENTS[orbEl].name, sx, sy - sz / 2 - 4);
      ctx.fillStyle = ELEMENTS[orbEl].color; ctx.fillText(ELEMENTS[orbEl].name, sx, sy - sz / 2 - 4);
      ctx.restore();
      continue;
    }
    const isLarge = (type === 'heal_l');
    const r = isLarge ? 28 : 22;
    const rInner = isLarge ? 15 : 12;

    let glowCol = '#5ee08a', innerCol = '#22c55e';
    if (type === 'heal_l') { glowCol = '#34d399'; innerCol = '#059669'; }
    else if (type === 'energy') { glowCol = '#38bdf8'; innerCol = '#0284c7'; }
    else if (type === 'berserk') { glowCol = '#ef4444'; innerCol = '#dc2626'; }
    else if (type === 'haste') { glowCol = '#06b6d4'; innerCol = '#0891b2'; }
    else if (type === 'shield') { glowCol = '#818cf8'; innerCol = '#4f46e5'; }

    ctx.save();
    ctx.globalAlpha = alpha;
    shadow(pick.x, isLarge ? 22 : 18);
    const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
    grad.addColorStop(0, glowCol);
    grad.addColorStop(0.5, glowCol + '99');
    grad.addColorStop(1, glowCol + '00');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = innerCol;
    ctx.beginPath();
    ctx.arc(sx, sy, rInner, 0, Math.PI * 2);
    ctx.fill();

    // 符號繪製
    if (type === 'heal_s' || type === 'heal_l') {
      const arm = isLarge ? 9 : 7;
      const thick = isLarge ? 5 : 4;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - thick / 2, sy - arm, thick, arm * 2);
      ctx.fillRect(sx - arm, sy - thick / 2, arm * 2, thick);
    } else if (type === 'energy') {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(sx + 1, sy - 9);
      ctx.lineTo(sx - 6, sy + 1);
      ctx.lineTo(sx - 1, sy + 1);
      ctx.lineTo(sx - 3, sy + 9);
      ctx.lineTo(sx + 6, sy - 1);
      ctx.lineTo(sx + 1, sy - 1);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'berserk') {
      ctx.strokeStyle = '#ffffff';
      ctx.fillStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, sy - 8); ctx.lineTo(sx, sy + 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx - 4, sy + 3); ctx.lineTo(sx + 4, sy + 3); ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy + 7, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'haste') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(sx - 4, sy - 6); ctx.lineTo(sx + 2, sy); ctx.lineTo(sx - 4, sy + 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 6, sy); ctx.lineTo(sx, sy + 6); ctx.stroke();
    } else if (type === 'shield') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy - 7);
      ctx.lineTo(sx + 6, sy - 7);
      ctx.lineTo(sx + 6, sy);
      ctx.quadraticCurveTo(sx + 6, sy + 7, sx, sy + 9);
      ctx.quadraticCurveTo(sx - 6, sy + 7, sx - 6, sy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawHud() {
  const p = g.player;
  if (!p) return;
  // 左上玩家面板（全息）：名字、等級、斜切血條（數字）、能量條、經驗條
  holoPanel(14, 10, 480, 72);
  ctx.font = 'bold 18px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#e8f6ff';
  ctx.fillText(PLAYER.name, 28, 34);
  ctx.font = 'bold 12px ui-monospace, Consolas, monospace';
  ctx.fillStyle = '#7fdcff';
  ctx.fillText(`Lv.${p.level || 1}`, 28, 52);
  const hpK = p.hp / p.maxHp;
  holoBar(92, 20, 300, 16, hpK, hpK < 0.3 ? ['#ff5d5d', '#ff9a7a'] : hpK < 0.6 ? ['#f7c948', '#ffe28a'] : ['#38d39f', '#9ff5c8']);
  ctx.font = 'bold 12px ui-monospace, Consolas, monospace';
  ctx.fillStyle = '#e8f6ff'; ctx.textAlign = 'right';
  ctx.fillText(p.maxHp > 1e6 ? '∞' : `${Math.max(0, Math.ceil(p.hp))} / ${p.maxHp}`, 480, 33);
  ctx.textAlign = 'left';
  const full = p.meter >= 100;
  holoBar(92, 41, 300, 8, p.meter / 100, full ? [`hsl(${(g.time * 240) % 360} 90% 60%)`, '#ffffff'] : ['#3b82f6', '#7cc4ff']);
  ctx.font = '12px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = full ? '#ffd166' : '#9fb7cc'; ctx.fillText(full ? '大招就緒（O）' : 'SP', 400, 50);
  holoBar(92, 56, 300, 4, (p.xp || 0) / xpToNext(p.level || 1), ['#a78bfa', '#ddd6fe']);
  ctx.fillStyle = '#9fb7cc'; ctx.fillText('EXP', 400, 62);
  drawElementBadge(p);

  // 增益狀態圖示與剩餘秒數
  const activeBuffs = [];
  if (p.buffs?.berserk > 0) activeBuffs.push({ name: '狂暴', sec: Math.ceil(p.buffs.berserk), color: '#ef4444' });
  if (p.buffs?.haste > 0) activeBuffs.push({ name: '疾風', sec: Math.ceil(p.buffs.haste), color: '#06b6d4' });
  if (p.buffs?.shield > 0) activeBuffs.push({ name: '護盾', sec: Math.ceil(p.buffs.shield), color: '#818cf8' });
  let bx = 14;
  for (const b of activeBuffs) {
    ctx.fillStyle = 'rgba(8, 20, 40, 0.6)';
    ctx.fillRect(bx, 88, 68, 18);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx + 0.5, 88.5, 67, 17);
    ctx.font = 'bold 11px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = b.color;
    ctx.fillText(`${b.name} ${b.sec}s`, bx + 6, 101);
    bx += 74;
  }

  holoPanel(W - 300, 10, 286, 72);
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px ui-monospace, Consolas, monospace'; ctx.fillStyle = '#e8f6ff';
  ctx.fillText(String(g.score).padStart(7, '0'), W - 28, 34);
  ctx.textAlign = 'left';
  ctx.font = 'bold 11px ui-monospace, Consolas, monospace'; ctx.fillStyle = '#7fdcff';
  ctx.fillText('SCORE', W - 286, 33);
  const stageName = STAGE_DATA[g.stage]?.name || '幽暗森林';
  const wave = Math.max(1, g.wave);
  ctx.font = '13px system-ui, "Microsoft JhengHei", sans-serif'; ctx.fillStyle = '#cfe6f5';
  ctx.fillText(`第 ${floorOf(wave)} 層　${stageName}　${((wave - 1) % 3) + 1} / 3 波`, W - 286, 54);
  ctx.textAlign = 'right';
  ctx.fillStyle = g.audio?.muted ? '#ff8a80' : '#9fb7cc';
  ctx.fillText(`最高連擊 ${g.bestCombo}　${g.audio?.muted ? '🔇' : '🔊'}（M）`, W - 28, 73);
  if (g.combo >= 2) {
    ctx.font = `bold ${30 + Math.min(g.combo, 30)}px system-ui, sans-serif`;
    ctx.fillStyle = '#ffd166'; ctx.fillText(`${g.combo} 連擊`, W - 24, 120);
  }
  ctx.textAlign = 'left';

  // 左下角祝福縮寫列表
  if (p.blessings && p.blessings.length > 0) {
    const counts = {};
    for (const bId of p.blessings) counts[bId] = (counts[bId] || 0) + 1;
    const parts = [];
    for (const [bId, count] of Object.entries(counts)) {
      const bName = BLESSINGS[bId]?.name || bId;
      parts.push(count > 1 ? `${bName}×${count}` : bName);
    }
    ctx.font = '13px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(parts.join('　'), 24, H - 48);
  }

  // 招式列：沒有素材的招式顯示灰色
  let x = 24;
  ctx.font = '13px system-ui, "Microsoft JhengHei", sans-serif';
  for (const [id, mv] of Object.entries(MOVES)) {
    const ok = has(hero, id) && (!mv.cost || p.meter >= mv.cost);
    const label = `${mv.key.toUpperCase()} ${mv.name}${has(hero, id) ? '' : '（未製作）'}`;
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = p.move === id ? '#ffd16655' : 'rgba(8, 20, 40, 0.6)'; ctx.fillRect(x, H - 40, w, 24); holoFrame(x, H - 40, w, 24, ok ? 0.5 : 0.2);
    ctx.fillStyle = ok ? '#e8eef5' : '#6b7684'; ctx.fillText(label, x + 8, H - 23);
    x += w + 6;
  }

  // Ren 閃現格：主角有 dash 素材時顯示
  if (has(hero, 'dash')) {
    const cd = p.dashCd || 0;
    const ready = cd <= 0;
    const label = 'L 閃現';
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = p.state === 'dash' ? '#ffd16655' : 'rgba(8, 20, 40, 0.6)';
    ctx.fillRect(x, H - 40, w, 24);
    if (!ready) {
      const cdRatio = cd / DASH.cd;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(x, H - 40, w * (1 - cdRatio), 24);
      ctx.fillStyle = '#94a3b8';
    } else {
      ctx.fillStyle = '#e8eef5';
    }
    ctx.fillText(label, x + 8, H - 23);
    x += w + 6;
  }

  // 後跳：只在該主角有素材時顯示
  if (has(hero, 'backstep')) {
    const okBack = true;
    const labelBack = '⇠⇠ 後跳';
    const wBack = ctx.measureText(labelBack).width + 16;
    ctx.fillStyle = p.state === 'backstep' ? '#ffd16655' : 'rgba(8, 20, 40, 0.6)'; ctx.fillRect(x, H - 40, wBack, 24);
    ctx.fillStyle = okBack ? '#e8eef5' : '#6b7684'; ctx.fillText(labelBack, x + 8, H - 23);
    x += wBack + 6;
  }

  // 防禦：只在該主角有素材時顯示
  if (has(hero, 'guard')) {
    const okGuard = true;
    const labelGuard = 'S 防禦';
    const wGuard = ctx.measureText(labelGuard).width + 16;
    ctx.fillStyle = p.state === 'guard' ? '#ffd16655' : 'rgba(8, 20, 40, 0.6)'; ctx.fillRect(x, H - 40, wGuard, 24);
    ctx.fillStyle = okGuard ? '#e8eef5' : '#6b7684'; ctx.fillText(labelGuard, x + 8, H - 23);
    x += wGuard + 6;
  }

  // 跳躍：只在該主角有素材時顯示
  if (has(hero, 'jump')) {
    const hasDJ = has(hero, 'double_jump');
    const labelJump = hasDJ ? 'Space 跳躍／二段跳' : 'Space 跳躍';
    const wJump = ctx.measureText(labelJump).width + 16;
    ctx.fillStyle = (p.state === 'air' || p.state === 'land') ? '#ffd16655' : 'rgba(8, 20, 40, 0.6)';
    ctx.fillRect(x, H - 40, wJump, 24);
    ctx.fillStyle = '#e8eef5';
    ctx.fillText(labelJump, x + 8, H - 23);
    x += wJump + 6;
  }

  for (const e of g.enemies) {
    if (e.state === 'dead') continue;
    const barY = GROUND - 300 * e.s.scale / 1.3;
    const barW = e.isElite ? 100 : 80;
    if (e.element) {
      const E = ELEMENTS[e.element], ex = e.s.x - g.camX - barW / 2 - 16;
      const img = vfxImages[e.element]?.orb;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (img) ctx.drawImage(img, ex - 14, barY - 11, 28, 28);
      ctx.restore();
      ctx.font = 'bold 14px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      ctx.strokeText(E.name, ex, barY + 8); ctx.fillStyle = '#fff'; ctx.fillText(E.name, ex, barY + 8);
      ctx.textAlign = 'left';
      // 主角屬性剋這隻、或主角無屬性（可奪取）：血條上方提示
      const rel = elementRelation(p.element, e.element);
      if (rel === 'weak' || (!p.element && Math.floor(g.time * 2) % 2 === 0)) {
        ctx.font = 'bold 12px system-ui, "Microsoft JhengHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = rel === 'weak' ? E.color : '#e2e8f0';
        ctx.fillText(rel === 'weak' ? '▼ 弱點' : '重招可奪取', e.s.x - g.camX, barY - (e.isElite || e.isGolden ? 22 : 6));
        ctx.textAlign = 'left';
      }
    }
    if (e.isBoss) { drawBossBar(e); continue; }
    if (e.isKey) {
      ctx.font = 'bold 14px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      const kt = `🔑 鑰匙・${ELEMENTS[e.element]?.name || ''}`;
      ctx.strokeText(kt, e.s.x - g.camX, barY - 22); ctx.fillStyle = ELEMENTS[e.element]?.color || '#fff'; ctx.fillText(kt, e.s.x - g.camX, barY - 22);
      ctx.textAlign = 'left';
    }
    bar(e.s.x - g.camX - barW / 2, barY, barW, 6, e.hp / e.maxHp, e.isElite ? '#ef4444' : (e.isGolden ? '#facc15' : '#ff8a5c'));
    if (e.isElite) {
      ctx.font = 'bold 13px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = '#ef4444';
      ctx.textAlign = 'center';
      ctx.fillText('精英', e.s.x - g.camX, barY - 6);
      ctx.textAlign = 'left';
    } else if (e.isGolden) {
      ctx.font = 'bold 13px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = '#facc15';
      ctx.textAlign = 'center';
      ctx.fillText('黃金魔像', e.s.x - g.camX, barY - 6);
      ctx.textAlign = 'left';
    }
  }
}

// ---------- 全息介面 ----------
// 半透明深藍底、細框、四角亮括號、頂端高光、掃描線
function holoFrame(x, y, w, h, a = 0.6, col = '#78c8ff') {
  ctx.save();
  ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}

function holoPanel(x, y, w, h, accent = null) {
  const col = accent || '#78c8ff';
  ctx.save();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, 'rgba(20, 50, 90, 0.62)'); grad.addColorStop(1, 'rgba(6, 14, 30, 0.62)');
  ctx.fillStyle = grad; ctx.fillRect(x, y, w, h);
  ctx.globalAlpha = 0.07; ctx.fillStyle = '#bfe8ff';
  for (let yy = y + ((g.time * 20) % 3); yy < y + h; yy += 3) ctx.fillRect(x, yy, w, 1);
  ctx.globalAlpha = 0.45; ctx.strokeStyle = col; ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 6;
  const c = 9;
  ctx.beginPath();
  ctx.moveTo(x, y + c); ctx.lineTo(x, y); ctx.lineTo(x + c, y);
  ctx.moveTo(x + w - c, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + c);
  ctx.moveTo(x + w, y + h - c); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - c, y + h);
  ctx.moveTo(x + c, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - c);
  ctx.stroke();
  ctx.restore();
}

// 斜切的條（平行四邊形），漸層色、底槽、刻度
function holoBar(x, y, w, h, v, [c0, c1]) {
  const sk = h * 0.6;
  const shape = (ww) => { ctx.beginPath(); ctx.moveTo(x + sk, y); ctx.lineTo(x + sk + ww, y); ctx.lineTo(x + ww, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };
  ctx.save();
  shape(w); ctx.fillStyle = 'rgba(0, 10, 25, 0.7)'; ctx.fill();
  const k = clamp(v, 0, 1);
  if (k > 0) {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, c0); grad.addColorStop(1, c1);
    shape(Math.max(sk, w * k)); ctx.fillStyle = grad; ctx.fill();
  }
  if (h >= 8) {
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#000';
    for (let i = 1; i < 10; i++) ctx.fillRect(x + sk + (w * i) / 10, y, 1, h);
  }
  ctx.globalAlpha = 0.6; ctx.strokeStyle = '#9edcff'; ctx.lineWidth = 1; shape(w); ctx.stroke();
  ctx.restore();
}

// 系統訊息浮窗：右側往下疊，最多 3 個；從中線展開、時間到收合
function sysMsg(text, color = '#7fdcff', { warn = false, life = 2.6 } = {}) {
  g.sysMsgs = g.sysMsgs || [];
  g.sysMsgs.push({ text, color, warn, t: 0, life });
  if (g.sysMsgs.length > 3) g.sysMsgs.shift();
  g.stats.sysMsgs = (g.stats.sysMsgs || 0) + 1;
  g.audio?.play(warn ? 'sys_warn' : 'sys_msg', { vol: 0.7 });
}

function updateSysMsgs(dt) {
  if (!g.sysMsgs) return;
  for (const m of g.sysMsgs) m.t += dt;
  g.sysMsgs = g.sysMsgs.filter((m) => m.t < m.life);
}

function drawSysMsgs() {
  if (!g.sysMsgs?.length) return;
  const w = 330, h = 50, x = W - 14 - w;
  g.sysMsgs.forEach((m, i) => {
    const y = 140 + i * (h + 8);
    const open = clamp(m.t / 0.15, 0, 1), close = clamp((m.life - m.t) / 0.2, 0, 1);
    const sy = Math.min(open, close);
    if (sy <= 0) return;
    ctx.save();
    ctx.translate(0, y + h / 2); ctx.scale(1, sy); ctx.translate(0, -(y + h / 2));
    holoPanel(x, y, w, h, m.warn ? '#ff5d5d' : m.color);
    ctx.fillStyle = m.color; ctx.fillRect(x + 6, y + 8, 3, h - 16);
    ctx.font = 'bold 10px ui-monospace, Consolas, monospace';
    ctx.fillStyle = m.warn ? '#ff8a8a' : '#7fdcff';
    ctx.fillText(m.warn ? '▲ WARNING' : '◆ SYSTEM', x + 16, y + 17);
    ctx.font = 'bold 17px system-ui, "Microsoft JhengHei", "Yu Gothic", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(m.text, x + 16, y + 39);
    ctx.restore();
  });
}

// ---------- 等級 ----------
function xpToNext(lv) { return 40 + 20 * (lv - 1); }
function gainXp(p, n) {
  if (!p || p.state === 'dead') return;
  p.xp = (p.xp || 0) + n;
  p.level = p.level || 1;
  while (p.xp >= xpToNext(p.level)) {
    p.xp -= xpToNext(p.level);
    p.level += 1;
    const add = Math.round(PLAYER.hp * 0.05);
    if (p.maxHp < 1e6) { p.maxHp += add; p.hp = Math.min(p.maxHp, p.hp + add + Math.round(p.maxHp * 0.1)); }
    g.stats.levelUps = (g.stats.levelUps || 0) + 1;
    floatText(p.s.x, GROUND - (p.z || 0) - 330, 'LEVEL UP', '#ffd166', 34);
    spawnVfx('neutral', 'burst', p.s.x, GROUND - (p.z || 0) - 130, { scale: 0.9, life: 0.5, grow: [0.3, 1.3] });
    g.levelGlow = { x: p.s.x, t: 0 };
    sysMsg(`LEVEL UP　Lv.${p.level}`, '#ffd166');
    g.audio?.play('level_up', { vol: 0.9 });
  }
}

// 頭目的汙染護盾：屬性色的橢圓泡泡＋往上流動的掃描線，護盾越少越透明、越會閃
function drawBossShield(e) {
  const k = e.shield / e.maxShield;
  const col = ELEMENTS[e.element].color;
  const h = 300 * e.s.scale / 1.3;
  const cx = e.s.x - g.camX, cy = GROUND - h * 0.48, rx = h * 0.36, ry = h * 0.56;
  const flicker = k < 0.3 && Math.floor(g.time * 20) % 3 === 0 ? 0.35 : 1;
  ctx.save();
  ctx.globalAlpha = (0.35 + 0.55 * k) * flicker;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(cx, cy, rx * 0.3, cx, cy, ry);
  grad.addColorStop(0, col + '00'); grad.addColorStop(0.75, col + '22'); grad.addColorStop(1, col + '88');
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 18; ctx.stroke();
  ctx.clip();
  ctx.shadowBlur = 0; ctx.globalAlpha *= 0.35; ctx.fillStyle = col;
  for (let y = cy - ry + ((g.time * 60) % 14); y < cy + ry; y += 14) ctx.fillRect(cx - rx, y, rx * 2, 2);
  ctx.restore();
}

// 畫面上方的頭目大血條＋護盾條
function drawBossBar(e) {
  const x = W / 2 - 300, y = 118, E = ELEMENTS[e.element];
  ctx.save();
  holoPanel(x - 10, y - 26, 620, 54, '#ff5d5d');
  ctx.font = 'bold 16px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
  ctx.fillText(`第 ${e.floor} 層　守衛長・${E.name}`, x, y - 8);
  ctx.textAlign = 'right'; ctx.font = '13px system-ui, "Microsoft JhengHei", sans-serif';
  const need = ELEMENTS[counterOf(e.element)];
  ctx.fillStyle = e.shieldBroken ? '#ffd166' : need.color;
  ctx.fillText(e.shieldBroken ? '護盾破壞！傷害 ×1.3' : `汙染護盾　破盾需要「${need.name}」`, x + 600, y - 8);
  bar(x, y, 600, 12, e.hp / e.maxHp, '#ef4444');
  if (!e.shieldBroken) bar(x, y + 15, 600, 6, e.shield / e.maxShield, E.color);
  ctx.restore();
}

// 上方中央：目前屬性（珠＋名稱＋剩餘秒數＋剋誰）；無屬性時提示相剋循環
function drawElementBadge(p) {
  const x = 506, y = 10;
  ctx.save();
  holoPanel(x, y, 262, 52, p.element ? ELEMENTS[p.element].color : null);
  if (p.element) {
    const E = ELEMENTS[p.element];
    const img = vfxImages[p.element]?.orb;
    ctx.globalCompositeOperation = 'lighter';
    if (img) ctx.drawImage(img, x + 6, y + 6, 40, 40);
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = 'bold 16px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = E.color;
    ctx.fillText(`${E.name}屬性${p.elemLv >= 2 ? '・強化' : ''}`, x + 48, y + 19);
    ctx.font = '12px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#e2e8f0';
    const beatenBy = ELEMENT_IDS.find((id) => ELEMENTS[id].beats === p.element);
    ctx.fillText(`剋 ${ELEMENTS[E.beats].name}　被 ${ELEMENTS[beatenBy].name} 剋`, x + 48, y + 36);
    bar(x + 160, y + 10, 82, 6, p.elemTime / ELEM.duration[p.elemLv], E.color);
    ctx.fillStyle = '#cfd8e3';
    ctx.fillText(`${Math.ceil(p.elemTime)}s`, x + 190, y + 36);
  } else {
    ctx.font = 'bold 14px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('無屬性', x + 10, y + 19);
    ctx.font = '12px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('水→火→風→雷→水（箭頭＝剋）', x + 10, y + 36);
  }
  ctx.restore();
}

function drawBlessingScreen() {
  ctx.save();
  ctx.fillStyle = 'rgba(11, 15, 22, 0.88)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.font = 'bold 38px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#ffd166';
  ctx.shadowBlur = 16;
  ctx.fillText('選擇祝福', W / 2, 160);
  ctx.shadowBlur = 0;

  ctx.font = '15px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('A / D 或 ← / → 移動選擇，1 / 2 / 3 直接選，Enter 確定', W / 2, 200);

  const cardW = 260, cardH = 320, gap = 40;
  const totalW = g.blessOptions.length * cardW + (g.blessOptions.length - 1) * gap;
  const startX = (W - totalW) / 2;
  const cardY = 240;

  for (let i = 0; i < g.blessOptions.length; i++) {
    const id = g.blessOptions[i]?.id ?? g.blessOptions[i]; // blessOptions 是 { id, name, desc } 物件
    const bDef = BLESSINGS[id];
    if (!bDef) continue;
    const isSelected = (i === g.blessSelect);
    const cardX = startX + i * (cardW + gap);

    // 卡片本體
    ctx.fillStyle = isSelected ? 'rgba(30, 41, 59, 0.98)' : 'rgba(18, 25, 38, 0.92)';
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = isSelected ? '#ffd166' : '#334155';
    ctx.lineWidth = isSelected ? 3 : 1.5;
    if (isSelected) {
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 16;
    }
    ctx.strokeRect(cardX, cardY, cardW, cardH);
    ctx.shadowBlur = 0;

    // 序號 [1], [2], [3]
    ctx.font = 'bold 16px ui-monospace, Consolas, monospace';
    ctx.fillStyle = isSelected ? '#ffd166' : '#64748b';
    ctx.textAlign = 'left';
    ctx.fillText(`[ ${i + 1} ]`, cardX + 16, cardY + 32);

    // 目前擁有數量
    const owned = getBlessingCount(id);
    if (owned > 0) {
      ctx.textAlign = 'right';
      ctx.font = '13px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(`已擁有 ×${owned}`, cardX + cardW - 16, cardY + 32);
    }

    // 祝福名稱
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = isSelected ? '#ffd166' : '#ffffff';
    ctx.fillText(bDef.name, cardX + cardW / 2, cardY + 105);

    // 效果說明
    ctx.font = '15px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#cbd5e1';
    wrapText(ctx, bDef.desc, cardX + cardW / 2, cardY + 165, cardW - 36, 24);

    // 選取提示
    if (isSelected) {
      const alpha = 0.6 + 0.4 * Math.sin(g.time * 5);
      ctx.font = 'bold 15px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.fillStyle = `rgba(255, 209, 102, ${alpha})`;
      ctx.fillText('按 Enter 選擇', cardX + cardW / 2, cardY + 285);
    }
  }

  ctx.restore();
}

function getHeroControlsText(hId) {
  const hDef = HEROES[hId];
  const ch = heroChars[hId];
  const items = [];
  if (hId === 'ren') {
    for (const mId of ['iai', 'combo', 'tsubame', 'tsuki']) {
      if (has(ch, mId) && hDef.moves?.[mId]) {
        items.push(`${hDef.moves[mId].key.toUpperCase()} ${hDef.moves[mId].name}`);
      }
    }
    if (has(ch, 'dash')) {
      items.push(`L 閃現（冷卻 ${DASH.cd} 秒）`);
    }
    if (has(ch, 'ultimate') && hDef.moves?.ultimate) {
      items.push(`${hDef.moves.ultimate.key.toUpperCase()} ${hDef.moves.ultimate.name}（滿能量）`);
    }
    return items.join('　');
  }
  if (hDef?.moves) {
    for (const [mId, mv] of Object.entries(hDef.moves)) {
      if (has(ch, mId)) {
        items.push(`${mv.key.toUpperCase()} ${mv.name}`);
      }
    }
  }
  if (has(ch, 'dash')) {
    items.push(`L 閃現（冷卻 ${DASH.cd} 秒）`);
  }
  if (has(ch, 'jump')) {
    items.push(has(ch, 'double_jump') ? 'Space 跳躍／二段跳' : 'Space 跳躍');
  }
  if (has(ch, 'guard')) {
    items.push('S 防禦');
  }
  if (has(ch, 'backstep')) {
    items.push('←← 後跳');
  }
  if (has(ch, 'run')) {
    items.push('Shift 奔跑');
  }
  return items.join('　');
}

function wrapText(context, text, x, y, maxWidth, lineHeight) {
  if (!text) return;
  const isCjkText = !text.includes('　');
  const words = isCjkText ? text.split('') : text.split('　');
  const sep = isCjkText ? '' : '　';
  let line = '';
  let curY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + (line ? sep : '') + words[n];
    const metrics = context.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      context.fillText(line, x, curY);
      line = words[n];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line, x, curY);
}

function drawTitleScreen() {
  ctx.save();
  ctx.fillStyle = 'rgba(11, 15, 22, 0.88)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.font = 'bold 46px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#8cc4ff';
  ctx.shadowBlur = 18;
  ctx.fillText('試玩', W / 2, 75);
  ctx.shadowBlur = 0;

  ctx.font = '15px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('選擇角色（A / D 或 ← / → 或 1 / 2 切換，Enter 開始）', W / 2, 110);

  const availableHeroes = ['mira'];
  if (heroChars.ren) availableHeroes.push('ren');

  const cardW = 460;
  const cardH = 460;
  const cardY = 135;

  const cards = availableHeroes.map((id, index) => {
    let cardX;
    if (availableHeroes.length === 1) {
      cardX = (W - cardW) / 2;
    } else {
      const gap = 50;
      const totalW = cardW * 2 + gap;
      cardX = (W - totalW) / 2 + index * (cardW + gap);
    }
    return { id, x: cardX, y: cardY, w: cardW, h: cardH };
  });

  for (const card of cards) {
    const isSelected = (card.id === heroId);
    const hDef = HEROES[card.id];
    const best = getBestScore(card.id);

    // 卡片底色與外框
    ctx.fillStyle = isSelected ? 'rgba(29, 43, 66, 0.94)' : 'rgba(18, 25, 38, 0.84)';
    ctx.fillRect(card.x, card.y, card.w, card.h);
    ctx.strokeStyle = isSelected ? '#ffd166' : '#334155';
    ctx.lineWidth = isSelected ? 3 : 1.5;
    if (isSelected) {
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 14;
    }
    ctx.strokeRect(card.x, card.y, card.w, card.h);
    ctx.shadowBlur = 0;

    // 角色動畫 Sprite
    const spr = titleSprites[card.id];
    if (spr) {
      const origX = spr.x, origY = spr.y, origFacing = spr.facing;
      spr.x = card.x + card.w / 2;
      spr.y = card.y + 185;
      spr.facing = 'right';
      shadow(spr.x + g.camX, 32 * 0.9, 0.3);
      drawActor(spr);
      spr.x = origX; spr.y = origY; spr.facing = origFacing;
    }

    // 角色名字與職業
    ctx.textAlign = 'center';
    ctx.font = 'bold 24px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = isSelected ? '#ffd166' : '#ffffff';
    ctx.fillText(`${hDef.name} · ${hDef.role}`, card.x + card.w / 2, card.y + 225);

    // 最高分
    ctx.font = '14px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(`最高分：${best}`, card.x + card.w / 2, card.y + 250);

    // 血量條
    const barW = 240, barH = 10, barX = card.x + (card.w - barW) / 2, barY = card.y + 265;
    bar(barX, barY, barW, barH, 1, '#5ee08a');
    ctx.font = '12px ui-monospace, Consolas, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(`HP ${hDef.hp}`, card.x + card.w / 2, barY + barH + 16);

    // 描述 desc
    ctx.font = '13px system-ui, "Microsoft JhengHei", sans-serif';
    ctx.fillStyle = '#94a3b8';
    wrapText(ctx, hDef.desc, card.x + card.w / 2, card.y + 325, card.w - 30, 18);

    // 操作列表
    ctx.font = '12px ui-monospace, Consolas, "Microsoft JhengHei", monospace';
    ctx.fillStyle = '#e2e8f0';
    const controlsText = getHeroControlsText(card.id);
    wrapText(ctx, controlsText, card.x + card.w / 2, card.y + 365, card.w - 30, 20);
  }

  // 道具與祝福說明提示
  ctx.font = '14px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('打倒敵人會掉道具與屬性珠；每 3 波可選一個祝福', W / 2, 608);
  ctx.fillStyle = '#8cc4ff';
  ctx.fillText('屬性相剋 水→火→風→雷→水　無屬性時用重招打屬性魔像可「奪取」強化屬性', W / 2, 586);

  // 底部 Enter 提示
  const alpha = 0.55 + 0.45 * Math.sin(g.time * 5);
  ctx.font = 'bold 22px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = `rgba(140, 196, 255, ${alpha})`;
  ctx.fillText('按 Enter 開始', W / 2, 640);

  ctx.restore();
}

function drawGameOverScreen() {
  ctx.save();
  ctx.fillStyle = 'rgba(11, 15, 22, 0.82)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.font = 'bold 48px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#ff6b6b';
  ctx.shadowColor = '#ff6b6b';
  ctx.shadowBlur = 16;
  ctx.fillText('倒下了……', W / 2, 190);
  ctx.shadowBlur = 0;

  const boxW = 440, boxH = 186, boxX = (W - boxW) / 2, boxY = 230;
  ctx.fillStyle = 'rgba(29, 38, 51, 0.9)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  const best = getBestScore();
  ctx.font = '18px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(`最終分數：${g.score}`, W / 2, boxY + 42);
  ctx.fillText(`到達波數：第 ${Math.max(1, g.wave)} 波`, W / 2, boxY + 78);
  ctx.fillText(`最高連擊：${g.bestCombo} 連擊`, W / 2, boxY + 114);

  ctx.fillStyle = g.isNewRecord ? '#ffd166' : '#94a3b8';
  ctx.fillText(`最高分數：${best}${g.isNewRecord ? '  ★ 新紀錄！' : ''}`, W / 2, boxY + 150);

  const alpha = 0.55 + 0.45 * Math.sin(g.time * 5);
  ctx.font = 'bold 22px system-ui, "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.fillText('按 R 重新開始　　按 Enter 更換角色', W / 2, 480);
  ctx.restore();
}

function drawDebug() {
  const p = g.player;
  if (!p) return;
  ctx.save();
  ctx.lineWidth = 2;
  const box = (a, b, y, h, c) => { ctx.strokeStyle = c; ctx.strokeRect(a - g.camX, y, b - a, h); };
  const pz = p.z || 0;
  box(p.s.x - PLAYER.bodyHalf * P_SCALE, p.s.x + PLAYER.bodyHalf * P_SCALE, GROUND - pz - 250, 250, p.state === 'guard' ? '#38bdf8' : '#5ee08a');
  if (p.state === 'attack') {
    const [a, b] = playerHitRange(p), t = progress(p.s), mv = MOVES[p.move];
    if (mv) {
      box(a, b, GROUND - 200, 120, t >= mv.window[0] && t <= mv.window[1] ? '#ff4d4d' : '#ff4d4d44');
    }
  }
  for (const e of g.enemies) {
    box(e.s.x - (e.T?.bodyPx ?? 68), e.s.x + (e.T?.bodyPx ?? 68), GROUND - 280, 280, '#ffd166');
    if (e.state === 'attack') {
      const dir = e.s.facing === 'right' ? 1 : -1, r = frontReach(e.s) * (e.T?.reach ?? GOLEM.reach), t = progress(e.s);
      const on = t >= (e.T?.window ?? GOLEM.window)[0] && t <= (e.T?.window ?? GOLEM.window)[1];
      box(dir > 0 ? e.s.x : e.s.x - r, dir > 0 ? e.s.x + r : e.s.x, GROUND - 220, 120, on ? '#ff00ff' : '#ff00ff44');
    }
  }
  for (const pick of g.pickups) {
    box(pick.x - 60, pick.x + 60, GROUND - 60, 60, '#5ee08a55');
  }
  for (const chest of g.chests) {
    box(chest.x - 30, chest.x + 30, GROUND - 44, 44, '#d97706');
  }
  for (const r of g.rocks) {
    if (r.t >= r.warnTime && !r.landed) {
      const prog = (r.t - r.warnTime) / r.fallTime;
      const curY = -80 + (GROUND - 20 - (-80)) * (prog * prog);
      box(r.x - 25, r.x + 25, curY - 25, 50, '#ef4444');
    } else if (r.t < r.warnTime) {
      box(r.x - 25, r.x + 25, GROUND - 10, 10, '#ef444455');
    }
  }
  ctx.fillStyle = '#fff'; ctx.font = '12px ui-monospace, Consolas, monospace';
  ctx.fillText(`${heroId} ${p.state} ${p.s.action} f${p.s.frame}/${p.s.meta?.frames} z:${Math.round(p.z)} vz:${Math.round(p.vz)} dir:${p.jumpDir} inv:${p.invuln.toFixed(2)} cd:${p.dashCd?.toFixed(2)}`, 24, 80);
  ctx.restore();
}

function render() {
  ctx.save();
  if (g.shake > 0) ctx.translate(rand(-g.shake, g.shake), rand(-g.shake, g.shake) * 0.6);
  drawBackground();
  if (g.error) {
    ctx.fillStyle = '#fff'; ctx.font = '20px system-ui'; ctx.fillText(g.error, 40, 80);
    ctx.restore(); return;
  }
  if (!g.player) { ctx.restore(); return; }

  for (const e of g.enemies) shadow(e.s.x, 60);
  const pz = g.player.z || 0;
  const pFactor = clamp(1 - pz / 360, 0.3, 1);
  shadow(g.player.s.x, 34 * pFactor, 0.35 * pFactor);
  drawChests();
  drawPickups();
  for (const e of g.enemies) {
    const opts = { flash: e.flash, alpha: e.state === 'dead' ? clamp(1 - e.dead / 1.2, 0, 1) : 1 };
    if (e.isGolden) {
      opts.filter = 'sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.15)';
    } else if (e.element) {
      opts.filter = ELEMENTS[e.element].tint;
      opts.dropShadow = `drop-shadow(0 0 ${e.isElite ? 18 : 10}px ${ELEMENTS[e.element].color})`;
    } else if (e.isElite) {
      opts.dropShadow = 'drop-shadow(0 0 14px rgba(239, 68, 68, 0.9))';
    }
    drawActor(e.s, opts);
    if (e.isBoss && !e.shieldBroken && e.state !== 'dead') drawBossShield(e);
  }

  // 殘影繪製在主角身後
  if (g.dashShadows.length > 0 && shadowSprite) {
    for (const sh of g.dashShadows) {
      const alpha = 0.35 * Math.max(0, 1 - sh.t / sh.life);
      shadowSprite.action = sh.action;
      shadowSprite.frame = sh.frame;
      shadowSprite.facing = sh.facing;
      shadowSprite.x = sh.x;
      shadowSprite.y = sh.y;
      const opts = { alpha };
      if (sh.isHaste) {
        opts.dropShadow = 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.8))';
      }
      drawActor(shadowSprite, opts);
    }
  }

  const origPlayerX = g.player.s.x;
  const origPlayerY = g.player.s.y;
  g.player.s.y = computePlayerDrawY(g.player);
  if (g.player.s.action === 'dash' && g.rootShift?.dashCx?.length) {
    const cx = g.rootShift.dashCx;
    const frame = Math.min(g.player.s.frame, cx.length - 1);
    const shiftX = -(cx[frame] - cx[0]) * g.player.s.scale * (g.player.s.facing === 'right' ? 1 : -1);
    g.player.s.x += shiftX;
  }
  try {
    const playerOpts = { blink: g.player.invuln > 0 && g.player.state !== 'air' && g.player.state !== 'land' && g.player.state !== 'dead' };
    if (g.player.buffs?.berserk > 0) {
      playerOpts.dropShadow = 'drop-shadow(0 0 16px rgba(239, 68, 68, 0.95))';
    } else if (g.player.element) {
      const pulse = g.player.elemLv >= 2 ? 14 + 6 * Math.sin(g.time * 10) : 9;
      playerOpts.dropShadow = `drop-shadow(0 0 ${pulse.toFixed(1)}px ${ELEMENTS[g.player.element].color})`;
    }
    drawActor(g.player.s, playerOpts);
  } finally {
    g.player.s.x = origPlayerX;
    g.player.s.y = origPlayerY;
  }

  // 護盾防護罩泡泡
  if (g.player.buffs?.shield > 0) {
    ctx.save();
    const px = g.player.s.x - g.camX;
    const py = origPlayerY - pz - 110;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(px, py, 45, 95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 繪製落石
  drawRocks();

  if (g.player.move === 'ultimate') {
    const t = progress(g.player.s);
    ctx.strokeStyle = `rgba(140,200,255,${0.6 * (1 - t)})`; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(g.player.s.x - g.camX, GROUND - 130, 80 + t * 260, 0, Math.PI * 2); ctx.stroke();
  }
  for (const f of g.fx) {
    const a = 1 - f.t / f.life;
    if (f.streak) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a; ctx.strokeStyle = f.color; ctx.lineWidth = f.size * 0.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(f.x - g.camX, f.y); ctx.lineTo(f.x - g.camX - f.vx * 0.035, f.y - f.vy * 0.035); ctx.stroke();
      ctx.restore();
    } else if (f.glow) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a; ctx.fillStyle = f.color; ctx.shadowColor = f.color; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(f.x - g.camX, f.y, f.size * (0.5 + 0.5 * a), 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      ctx.globalAlpha = a; ctx.fillStyle = f.color;
      ctx.fillRect(f.x - g.camX - 2, f.y - 2, 4, 4);
    }
  }
  ctx.globalAlpha = 1;
  drawShots();
  drawVfx();
  ctx.textAlign = 'center';
  for (const t of g.texts) {
    ctx.font = `bold ${t.size || 26}px system-ui, sans-serif`;
    ctx.globalAlpha = 1 - t.t / 0.9;
    ctx.strokeStyle = '#000'; ctx.lineWidth = 4; ctx.strokeText(t.text, t.x - g.camX, t.y);
    ctx.fillStyle = t.color; ctx.fillText(t.text, t.x - g.camX, t.y);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
  ctx.restore();

  drawHud();
  if (g.debug) drawDebug();

  const msg = g.paused ? '暫停' : g.banner?.text;
  if (msg && g.phase === 'play') {
    if (g.banner?.isStage) {
      ctx.save();
      const warn = g.banner.warn;
      ctx.fillStyle = warn ? `rgba(120, 0, 0, ${0.55 + 0.2 * Math.sin(g.time * 18)})` : 'rgba(0, 0, 0, 0.65)';
      ctx.fillRect(0, 205, W, 90);
      if (warn) { ctx.fillStyle = '#ff3b3b'; ctx.fillRect(0, 205, W, 4); ctx.fillRect(0, 291, W, 4); }
      ctx.textAlign = 'center';
      ctx.font = 'bold 54px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 8;
      ctx.strokeText(msg, W / 2, 270);
      ctx.fillStyle = warn ? '#ffdddd' : '#ffd166';
      ctx.fillText(msg, W / 2, 270);
      ctx.restore();
    } else {
      ctx.textAlign = 'center'; ctx.font = 'bold 44px system-ui, "Microsoft JhengHei", sans-serif';
      ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.strokeText(msg, W / 2, 250);
      ctx.fillStyle = msg.includes('清除') ? '#ffd166' : '#fff'; ctx.fillText(msg, W / 2, 250); ctx.textAlign = 'left';
    }
  }

  drawSysMsgs(); // 系統浮窗在橫幅之上
  if (g.phase === 'title') drawTitleScreen();
  if (g.phase === 'bless') drawBlessingScreen();
  if (g.phase === 'over') drawGameOverScreen();

  if (g.elemFlash) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.28 * (1 - g.elemFlash.t / g.elemFlash.life);
    ctx.fillStyle = g.elemFlash.color;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  if (g.flashScreen > 0) {
    ctx.save();
    const alpha = 0.7 * clamp(g.flashScreen / 0.3, 0, 1);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  if (g.stageFade > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${clamp(g.stageFade, 0, 1)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}

// 自動驗收用：不靠 requestAnimationFrame 直接推進模擬（背景分頁的 rAF 會暫停）
g.step = (sec) => { for (let i = 0; i < Math.round(sec / DT); i++) update(DT); render(); };
g.press = (k) => { pressed.add(String(k).toLowerCase()); };
g.hold = (k, on) => {
  const key = String(k).toLowerCase();
  if (on) keys.add(key); else keys.delete(key);
};

// ---------- 迴圈 ----------
let last = performance.now(), acc = 0;
function loop(now) {
  acc += Math.min(0.25, (now - last) / 1000); last = now;
  while (acc >= DT) { update(DT); acc -= DT; }
  render();
  requestAnimationFrame(loop);
}

(async () => {
  try {
    const charLoads = [
      loadCharacter('mira').then((ch) => { heroChars.mira = ch; }).catch((e) => { throw new Error(`Mira 載入失敗：${e.message}`); }),
      loadCharacter('ren').then((ch) => { heroChars.ren = ch; }).catch(() => null),
      loadCharacter('golem').then((ch) => { golemChar = ch; enemyChars.golem = ch; }).catch((e) => { throw new Error(`Golem 載入失敗：${e.message}`); }),
      // 新守衛：五個動作都有才會出場（缺素材就只出魔像）
      ...['wolf', 'eye'].map((id) => loadCharacter(id).then((ch) => {
        if (['idle', 'walk', 'attack', 'hit', 'death'].every((a) => has(ch, a))) enemyChars[id] = ch;
      }).catch(() => null)),
    ];
    await Promise.all(charLoads);

    // 載入打擊感音效與角色動作音效
    const SFX_NAMES = ['hit_light', 'hit_heavy', 'guard', 'hurt', 'pickup', 'wave_clear', 'ultimate', 'meter_full',
      'elem_fire', 'elem_water', 'elem_thunder', 'elem_wind', 'elem_weak', 'elem_absorb', 'elem_burn', 'sys_msg', 'sys_warn', 'level_up'];
    const sfxLoads = SFX_NAMES.map((name) => g.audio.load(name, `${ASSET_BASE}sfx/${name}.mp3`));
    g.voiceLines = { mira: new Set(), ren: new Set() };
    g.golemVoices = new Set();
    sfxLoads.push(fetch(ASSET_BASE + 'golem/voice/voice.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { lines: {} })).catch(() => ({ lines: {} }))
      .then((v) => Promise.all(Object.entries(v.lines || {}).map(async ([name, line]) => {
        g.golemVoices.add(name);
        await g.audio.load(`golem-voice/${name}`, `${ASSET_BASE}golem/voice/${line.file}`);
      }))));
    // Mira 人聲：voice/<名稱>
    sfxLoads.push(fetch(ASSET_BASE + 'mira/voice/voice.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { lines: {} })).catch(() => ({ lines: {} }))
      .then((v) => Promise.all(Object.entries(v.lines || {}).map(async ([name, line]) => {
        g.voiceLines.mira.add(name);
        await g.audio.load(`voice/${name}`, `${ASSET_BASE}mira/voice/${line.file}`);
      }))));
    // Ren 人聲：ren-voice/<名稱>
    sfxLoads.push(fetch(ASSET_BASE + 'ren/voice/voice.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : { lines: {} })).catch(() => ({ lines: {} }))
      .then((v) => Promise.all(Object.entries(v.lines || {}).map(async ([name, line]) => {
        g.voiceLines.ren.add(name);
        await g.audio.load(`ren-voice/${name}`, `${ASSET_BASE}ren/voice/${line.file}`);
      }))));
    sfxLoads.push(g.audio.load('bgm', ASSET_BASE + 'sfx/bgm_battle.ogg'));

    const charDefs = [
      { id: 'mira', ch: heroChars.mira },
      { id: 'ren', ch: heroChars.ren },
      { id: 'golem', ch: golemChar },
      { id: 'wolf', ch: enemyChars.wolf },
      { id: 'eye', ch: enemyChars.eye },
    ];
    const actionLoads = [];
    for (const { id, ch } of charDefs) {
      if (!ch) continue;
      const actions = ch?.views?.side?.actions || {};
      for (const action of Object.keys(actions)) {
        // meta.json 標了 sfx: false（靜態展示版輸出時標的）就不去要一個不存在的 sfx.json，免得 console 出現 404
        if (actions[action]?.meta?.sfx === false) continue;
        actionLoads.push(
          (async () => {
            const jsonUrl = `${ASSET_BASE}${id}/side/${action}/sfx.json`;
            try {
              const res = await fetch(jsonUrl, { cache: 'no-store' });
              if (res.ok) {
                const sfxMeta = await res.json();
                const file = sfxMeta.file || 'sfx.mp3';
                await g.audio.load(`${id}/${action}`, `${ASSET_BASE}${id}/side/${action}/${file}`);
                actionsWithSfx.add(`${id}/${action}`);
              }
            } catch {}
          })()
        );
      }
    }

    // 載入關卡設定與視差背景圖片
    const stageLoad = (async () => {
      try {
        const res = await fetch(ASSET_BASE + 'bg/stages.json', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.order)) {
            STAGE_ORDER.length = 0;
            STAGE_ORDER.push(...json.order);
          }
          STAGE_DATA = json.stages || {};
        }
      } catch (e) {
        console.warn('stages.json 載入失敗', e);
      }

      const imgPromises = [];
      for (const id of STAGE_ORDER) {
        const def = STAGE_DATA[id];
        if (!def || !def.far?.file || !def.mid?.file) {
          g.bgReady[id] = false;
          continue;
        }
        stageImages[id] = {
          far: new Image(),
          mid: new Image(),
          readyFar: false,
          readyMid: false,
        };

        const loadFar = new Promise((resolve) => {
          const img = stageImages[id].far;
          img.onload = () => { stageImages[id].readyFar = true; resolve(true); };
          img.onerror = () => { stageImages[id].readyFar = false; resolve(false); };
          img.src = `${ASSET_BASE}bg/${def.far.file}`;
        });

        const loadMid = new Promise((resolve) => {
          const img = stageImages[id].mid;
          img.onload = () => { stageImages[id].readyMid = true; resolve(true); };
          img.onerror = () => { stageImages[id].readyMid = false; resolve(false); };
          img.src = `${ASSET_BASE}bg/${def.mid.file}`;
        });

        imgPromises.push(Promise.all([loadFar, loadMid]).then(([rf, rm]) => {
          g.bgReady[id] = Boolean(rf && rm);
        }));
      }
      await Promise.all(imgPromises);
    })();

    // 屬性特效素材（缺圖就不畫那一種，不影響遊戲）
    const vfxLoad = (async () => {
      try {
        const res = await fetch(ASSET_BASE + 'vfx/vfx.json', { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        const loads = [];
        for (const [el, def] of Object.entries(json.elements || {})) {
          vfxImages[el] = {};
          for (const kind of ['burst', 'slash', 'orb']) {
            if (!def[kind]?.file) continue;
            loads.push(new Promise((resolve) => {
              const img = new Image();
              img.onload = () => { vfxImages[el][kind] = img; resolve(); };
              img.onerror = () => resolve();
              img.src = `${ASSET_BASE}vfx/${def[kind].file}`;
            }));
          }
        }
        await Promise.all(loads);
        for (const el of Object.keys(vfxImages)) g.vfxReady[el] = Object.keys(vfxImages[el]);
      } catch (e) {
        console.warn('vfx.json 載入失敗', e);
      }
    })();

    await Promise.all([...sfxLoads, ...actionLoads, stageLoad, vfxLoad]);

    // 初始化開始畫面的角色預覽 Sprite
    if (heroChars.mira) titleSprites.mira = new Sprite(heroChars.mira, { scale: P_SCALE * 0.9, action: 'idle' });
    if (heroChars.ren) titleSprites.ren = new Sprite(heroChars.ren, { scale: P_SCALE * 0.9, action: 'idle' });

    // 預設選上次玩的（localStorage 鍵 play-hero，try/catch）；網址 ?hero=ren 優先
    const paramHero = params.get('hero')?.toLowerCase();
    let savedHero = 'mira';
    try {
      savedHero = localStorage.getItem('play-hero') || 'mira';
    } catch {}

    let initialHeroId = 'mira';
    if (paramHero && heroChars[paramHero]) {
      initialHeroId = paramHero;
    } else if (savedHero && heroChars[savedHero]) {
      initialHeroId = savedHero;
    }

    selectHero(initialHeroId);
    const initialWave = Number(params.get('wave') || 1);
    const initialStageIdx = stageIndexForWave(initialWave);
    g.stage = STAGE_ORDER[initialStageIdx] || 'forest';
    initStageParticles(g.stage);
    g.player = newPlayer();
    g.phase = 'title';
  } catch (err) {
    g.phase = 'error'; g.error = `素材載入失敗：${err.message}`;
  }
  requestAnimationFrame(loop);
})();
