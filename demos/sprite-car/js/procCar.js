// Procedural voxel hatchback -> sprite-stack sheet (canvas).
// Used as the baseline to validate the renderer before AI-generated sheets exist.
function buildProceduralCar() {
  const L = 30, W = 16, H = 14;           // length (x, front=+x), width (y), layers (z)
  const C = {
    body: '#2266dd', bodyDark: '#173f96', bodyLight: '#4a8af0',
    stripe: '#eef3fb', glass: '#3b4a68', glassLight: '#6d7fa3',
    tire: '#161616', rim: '#8a8a8a', under: '#222630',
    head: '#fff6c8', tail: '#e23030',
  };

  // Occupancy: returns material name or null.
  function solid(x, y, z) {
    if (x < 0 || y < 0 || z < 0 || x >= L || y >= W || z >= H) return null;
    const wheelX = (x >= 4 && x <= 9) || (x >= 20 && x <= 25);
    const wheelY = y <= 1 || y >= W - 2;
    if (z <= 4 && wheelX && wheelY) return (z >= 1 && z <= 3 && (x === 6 || x === 7 || x === 22 || x === 23)) ? 'rim' : 'tire';
    // Lower body (rounded corners)
    const cornerCut = (x <= 1 || x >= L - 2) && (y <= 2 || y >= W - 3);
    if (z === 1 && x >= 2 && x <= L - 3 && y >= 3 && y <= W - 4) return 'under';
    if (z >= 2 && z <= 7 && x >= 1 && x <= L - 2 && y >= 2 - (z >= 3 ? 1 : 0) && y <= W - 2 - (z >= 3 ? 0 : 1) && !cornerCut) {
      if (z >= 5 && z <= 6 && x === L - 2 && (y === 3 || y === 4 || y === W - 4 || y === W - 5)) return 'head';
      if (z >= 5 && z <= 6 && x === 1 && (y === 3 || y === W - 4)) return 'tail';
      return 'body';
    }
    // Cabin: hatchback, windshield slopes toward the front, rear nearly vertical.
    if (z >= 8 && z <= 12) {
      const k = z - 8;
      const x0 = 4 + (k >= 3 ? 1 : 0), x1 = 20 - k * 2;
      const y0 = 2 + (k >= 3 ? 1 : 0), y1 = W - 3 - (k >= 3 ? 1 : 0);
      if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
        const edge = x === x0 || x === x1 || y === y0 || y === y1;
        if (k <= 2 && edge) return (x === 10 || x === 15) && (y === y0 || y === y1) ? 'body' : 'glass';
        return 'body';
      }
    }
    return null;
  }

  function color(x, y, z, m) {
    const top = !solid(x, y, z + 1);
    const edge = !solid(x + 1, y, z) || !solid(x - 1, y, z) || !solid(x, y + 1, z) || !solid(x, y - 1, z);
    const stripeY = (y === 6 || y === 9);
    switch (m) {
      case 'body':
        if (top && stripeY) return C.stripe;
        if (top) return C.body;
        if (edge) return z <= 3 ? C.bodyDark : (z === 7 ? C.bodyLight : C.body);
        return C.body;
      case 'glass': return z === 10 ? C.glassLight : C.glass;
      default: return C[m];
    }
  }

  const sheet = document.createElement('canvas');
  sheet.width = L * H; sheet.height = W;
  const g = sheet.getContext('2d');
  for (let z = 0; z < H; z++)
    for (let y = 0; y < W; y++)
      for (let x = 0; x < L; x++) {
        const m = solid(x, y, z);
        if (!m) continue;
        g.fillStyle = color(x, y, z, m);
        g.fillRect(z * L + x, y, 1, 1);
      }
  return new SpriteStack(sheet, L, W, H, 'procedural');
}
