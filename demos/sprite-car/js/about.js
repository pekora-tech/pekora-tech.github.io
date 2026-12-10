// About/pipeline panel toggle, responsive docking, and slice/stack previews.
(() => {
  const WIDE_BREAKPOINT = 1100;
  const PANEL_WIDTH = 320;
  const toggleBtn = document.getElementById('about-toggle');
  const closeBtn = document.getElementById('about-close');
  const sliceCanvas = document.getElementById('slice-strip');
  const previewCanvas = document.getElementById('stack-preview');

  let wasWide = innerWidth >= WIDE_BREAKPOINT;
  let isOpen = wasWide;
  let previewStack = null;
  let previewAngle = -0.45;
  let previewLast = 0;
  let previewRaf = 0;

  window.getAboutPanelWidth = () => (isOpen && innerWidth >= WIDE_BREAKPOINT ? PANEL_WIDTH : 0);

  function drawPreviewFrame(t) {
    previewRaf = 0;
    if (!isOpen || !previewStack || !previewCanvas) return;
    if (previewLast) {
      const dt = Math.min(0.05, (t - previewLast) / 1000);
      previewAngle += dt * 0.65;
    }
    previewLast = t;

    const g = previewCanvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    // Left: stacked car (1px per layer); right: exploded layers (3px per layer).
    previewStack.draw(g, 38, 48, previewAngle, 1, 1);
    previewStack.draw(g, 106, 58, previewAngle, 3, 1);

    previewRaf = requestAnimationFrame(drawPreviewFrame);
  }

  function syncPreviewLoop() {
    if (isOpen && previewStack && !previewRaf) {
      previewLast = 0;
      previewRaf = requestAnimationFrame(drawPreviewFrame);
    } else if (!isOpen && previewRaf) {
      cancelAnimationFrame(previewRaf);
      previewRaf = 0;
    }
  }

  function applyState() {
    const wide = innerWidth >= WIDE_BREAKPOINT;
    document.body.classList.toggle('about-open', isOpen);
    document.body.classList.toggle('about-docked', wide);
    document.body.classList.toggle('about-overlay', !wide);
    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(isOpen));
    if (window.fitGame) window.fitGame();
    syncPreviewLoop();
  }

  function setOpen(next) {
    isOpen = next;
    applyState();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      setOpen(!isOpen);
      toggleBtn.blur();
    });
  }
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      setOpen(false);
      closeBtn.blur();
    });
  }

  addEventListener('keydown', e => {
    if (e.code === 'KeyI' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) {
      setOpen(!isOpen);
    }
  });

  addEventListener('resize', () => {
    const wide = innerWidth >= WIDE_BREAKPOINT;
    if (wide !== wasWide) {
      wasWide = wide;
      isOpen = wide;
      applyState();
    } else if (window.fitGame) {
      window.fitGame();
    }
  });

  // 切片排成格狀（4 欄、放大 2 倍），由左到右、由上到下是第 1 層（最底）到最頂層
  function renderSliceStrip(img, sheet) {
    if (!sliceCanvas) return;
    const gap = 2;
    const zoom = 2;
    const cols = 4;
    const rows = Math.ceil(sheet.count / cols);
    const cw = cols * sheet.w + (cols - 1) * gap;
    const ch = rows * sheet.h + (rows - 1) * gap;
    sliceCanvas.width = cw;
    sliceCanvas.height = ch;
    sliceCanvas.style.width = cw * zoom + 'px';
    sliceCanvas.style.height = ch * zoom + 'px';

    const g = sliceCanvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (let i = 0; i < sheet.count; i++) {
      const dx = (i % cols) * (sheet.w + gap);
      const dy = Math.floor(i / cols) * (sheet.h + gap);
      g.fillStyle = '#262930';
      g.fillRect(dx, dy, sheet.w, sheet.h);
      g.drawImage(img, i * sheet.w, 0, sheet.w, sheet.h, dx, dy, sheet.w, sheet.h);
    }
  }

  function initVisuals() {
    const sheet = (window.CAR_SHEETS && window.CAR_SHEETS[0]) || {
      name: 'rally_blue',
      src: 'assets/cars/rally_blue.png',
      w: 32,
      h: 16,
      count: 13,
    };
    const img = new Image();
    img.onload = () => {
      renderSliceStrip(img, sheet);
      if (previewCanvas && typeof SpriteStack === 'function') {
        previewCanvas.width = 144;
        previewCanvas.height = 80;
        previewStack = new SpriteStack(img, sheet.w, sheet.h, sheet.count, sheet.name);
        syncPreviewLoop();
      }
    };
    img.src = sheet.src;
  }

  applyState();
  initVisuals();
})();
