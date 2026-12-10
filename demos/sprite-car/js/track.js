// Stadium-shaped track baked into a pixel canvas. Also answers "is this point on asphalt?".
function buildTrack() {
  const WW = 900, WH = 560;
  const cx1 = 280, cx2 = 620, cy = 280, R = 190, half = 34, curb = 4;
  const c = document.createElement('canvas');
  c.width = WW; c.height = WH;
  const g = c.getContext('2d');
  const img = g.createImageData(WW, WH);
  const d = img.data;

  // distance from point to the stadium centerline; also arc parameter for curb stripes
  function centerDist(x, y) {
    const sx = Math.max(cx1, Math.min(cx2, x));
    return Math.hypot(x - sx, y - cy) - R;
  }
  function arcParam(x, y) {
    if (x >= cx1 && x <= cx2) return x;
    const cxx = x < cx1 ? cx1 : cx2;
    return Math.atan2(y - cy, x - cxx) * R;
  }
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const grass = ['#3f9a35', '#45a83a', '#3a8f31', '#4fb443'].map(hex);
  const asph = ['#3a3a3e', '#36363a', '#3e3e42'].map(hex);
  const red = hex('#d8402a'), white = hex('#ececec'), check = hex('#f2f2f2'), black = hex('#202020');

  for (let y = 0; y < WH; y++)
    for (let x = 0; x < WW; x++) {
      const dist = Math.abs(centerDist(x, y));
      let col;
      if (dist < half) {
        col = asph[(rnd() * asph.length) | 0];
        // start/finish checker line across the bottom straight
        if (x >= 446 && x < 454 && y > cy) col = (((x >> 2) + (y >> 2)) & 1) ? check : black;
      } else if (dist < half + curb) {
        col = (Math.floor(arcParam(x, y) / 8) & 1) ? red : white;
      } else {
        col = grass[(rnd() * grass.length) | 0];
      }
      const i = (y * WW + x) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);

  return {
    canvas: c, w: WW, h: WH,
    start: { x: 450, y: cy + R, angle: 0 },
    onTrack: (x, y) => Math.abs(centerDist(x, y)) < half + curb,
  };
}
