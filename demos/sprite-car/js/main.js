// Game loop: top-down arcade driving with a sprite-stacked car.
const VW = 384, VH = 216;               // virtual (pixel-art) resolution
const screen = document.getElementById('screen');
const ctx = screen.getContext('2d');
const hud = document.getElementById('hud');
screen.width = VW; screen.height = VH;

function fit() {
  const panelW = window.getAboutPanelWidth ? window.getAboutPanelWidth() : 0;
  const availW = Math.max(1, innerWidth - panelW);
  const s = Math.max(1, Math.floor(Math.min(availW / VW, innerHeight / VH)));
  screen.style.width = VW * s + 'px';
  screen.style.height = VH * s + 'px';
  screen.style.marginLeft = Math.floor((availW - VW * s) / 2) + 'px';
  screen.style.marginTop = Math.floor((innerHeight - VH * s) / 2) + 'px';
}
window.fitGame = fit;
addEventListener('resize', fit); fit();

const track = buildTrack();
const cars = [buildProceduralCar()];
const CAR_NAMES = {
  procedural: '程序產生（對照）',
  rally_blue: 'Gemini 三視圖雕刻',
};
let carIdx = 0, spacing = 1, scale = 1, showStrip = false, userSwitchedCar = false;
(window.CAR_SHEETS || []).forEach(s => {
  const img = new Image();
  img.onload = () => {
    const idx = cars.push(new SpriteStack(img, s.w, s.h, s.count, s.name)) - 1;
    if (!userSwitchedCar && carIdx === 0) carIdx = idx;
  };
  img.src = s.src;
});

const car = { x: track.start.x, y: track.start.y, a: track.start.angle, vx: 0, vy: 0 };

const keys = {};
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyC') {
    userSwitchedCar = true;
    carIdx = (carIdx + 1) % cars.length;
  }
  if (e.code === 'KeyE') spacing = spacing === 1 ? 4 : 1;
  if (e.code === 'KeyZ') scale = scale === 1 ? 2 : 1;
  if (e.code === 'KeyS' && e.shiftKey) showStrip = !showStrip;
  if (e.code === 'KeyR') Object.assign(car, { x: track.start.x, y: track.start.y, a: 0, vx: 0, vy: 0 });
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; });

function update(dt) {
  const up = keys.ArrowUp || keys.KeyW, down = keys.ArrowDown || (keys.KeyS && !keys.ShiftLeft);
  const left = keys.ArrowLeft || keys.KeyA, right = keys.ArrowRight || keys.KeyD;
  const hand = keys.Space;
  const fx = Math.cos(car.a), fy = Math.sin(car.a);
  let fwd = car.vx * fx + car.vy * fy;            // forward speed
  let lat = -car.vx * fy + car.vy * fx;           // lateral speed
  const on = track.onTrack(car.x, car.y);

  if (up) fwd += 260 * dt;
  if (down) fwd -= (fwd > 0 ? 420 : 160) * dt;
  fwd *= Math.pow(on ? 0.55 : 0.15, dt);          // rolling drag (grass is sticky)
  fwd = Math.max(-80, Math.min(on ? 230 : 110, fwd));
  lat *= Math.pow(hand ? 0.4 : 0.0005, dt);        // grip; handbrake lets it slide

  const steer = (right ? 1 : 0) - (left ? 1 : 0);
  car.a += steer * 2.8 * Math.min(1, Math.abs(fwd) / 60) * Math.sign(fwd) * dt;

  const nfx = Math.cos(car.a), nfy = Math.sin(car.a);
  car.vx = nfx * fwd - nfy * lat;
  car.vy = nfy * fwd + nfx * lat;
  car.x = Math.max(0, Math.min(track.w, car.x + car.vx * dt));
  car.y = Math.max(0, Math.min(track.h, car.y + car.vy * dt));
  car.speed = fwd;
}

function render() {
  const camX = Math.round(Math.max(0, Math.min(track.w - VW, car.x - VW / 2)));
  const camY = Math.round(Math.max(0, Math.min(track.h - VH, car.y - VH / 2)));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(track.canvas, camX, camY, VW, VH, 0, 0, VW, VH);
  const stack = cars[carIdx];
  stack.draw(ctx, car.x - camX, car.y - camY, car.a, spacing, scale);

  if (showStrip) {                                   // debug: the raw slice strip
    ctx.fillStyle = 'rgba(0,0,0,.6)';
    ctx.fillRect(0, VH - stack.h - 4, Math.min(VW, stack.w * stack.count) + 4, stack.h + 4);
    ctx.drawImage(stack.image, 2, VH - stack.h - 2);
  }
  const carName = CAR_NAMES[stack.name] || stack.name;
  hud.textContent =
    `車：${carName}（${carIdx + 1}/${cars.length}）${stack.w}×${stack.h}×${stack.count} 層\n` +
    `速度 ${Math.abs(car.speed | 0)}\n` +
    `I：製程說明`;
}

let last = performance.now();
function frame(t) {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  update(dt); render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
