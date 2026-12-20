// 音效系統：基於 Web Audio API，支援音效載入、播放、音量、平移、循環、淡出停止與播放記錄

export function createAudio({ getTime, initialMuted = false } = {}) {
  let ctx = null;
  let masterGain = null;
  let isMuted = Boolean(initialMuted);

  const nameToUrl = new Map();
  const buffers = new Map();
  const lastPlayTime = new Map();
  const log = [];
  const stats = { played: 0, byName: {} };

  function getContext() {
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
          masterGain = ctx.createGain();
          masterGain.gain.value = isMuted ? 0 : 1;
          masterGain.connect(ctx.destination);
        } catch {
          ctx = null;
          masterGain = null;
        }
      }
    }
    return ctx;
  }

  function decodeAudioDataSafe(audioCtx, arrayBuffer) {
    return new Promise((resolve) => {
      try {
        const res = audioCtx.decodeAudioData(
          arrayBuffer,
          (buf) => resolve(buf),
          () => resolve(null)
        );
        if (res && typeof res.then === 'function') {
          res.then(resolve).catch(() => resolve(null));
        }
      } catch {
        resolve(null);
      }
    });
  }

  async function load(name, url) {
    nameToUrl.set(name, url);
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) return null;
      const arrayBuffer = await res.arrayBuffer();
      const audioCtx = getContext();
      if (!audioCtx) return null;
      const buf = await decodeAudioDataSafe(audioCtx, arrayBuffer);
      if (buf) {
        buffers.set(name, buf);
        return buf;
      }
      return null;
    } catch {
      return null;
    }
  }

  function play(name, opts = {}) {
    const rate = opts.rate ?? 1;
    const vol = opts.vol ?? 1;
    const pan = opts.pan ?? 0;
    const loop = Boolean(opts.loop);

    const now = typeof getTime === 'function' ? getTime() : 0;
    const lastT = lastPlayTime.get(name);
    // 同一個名稱 40 ms（0.04 秒）內重複觸發只播一次
    if (lastT !== undefined && now >= lastT && (now - lastT) < 0.04 - 1e-5) {
      return null;
    }
    lastPlayTime.set(name, now);

    stats.played += 1;
    stats.byName[name] = (stats.byName[name] || 0) + 1;

    const url = nameToUrl.get(name) || '';
    const logEntry = {
      t: now,
      name,
      url,
      rate,
      vol,
      pan,
      loop,
      stopT: null,
    };
    log.push(logEntry);
    if (log.length > 5000) {
      log.shift();
    }

    const handle = {
      logEntry,
      sourceNode: null,
      gainNode: null,
      stopped: false,
    };

    const audioCtx = getContext();
    const buf = buffers.get(name);
    if (audioCtx && buf) {
      try {
        const source = audioCtx.createBufferSource();
        source.buffer = buf;
        source.playbackRate.value = rate;
        source.loop = loop;

        const gain = audioCtx.createGain();
        gain.gain.value = vol;

        source.connect(gain);
        handle.sourceNode = source;
        handle.gainNode = gain;

        let targetNode = gain;
        if (audioCtx.createStereoPanner) {
          const panner = audioCtx.createStereoPanner();
          panner.pan.value = Math.max(-1, Math.min(1, pan));
          gain.connect(panner);
          targetNode = panner;
        }

        if (masterGain) {
          targetNode.connect(masterGain);
        } else {
          targetNode.connect(audioCtx.destination);
        }

        source.start(0);
      } catch {}
    }

    return handle;
  }

  function stop(handle) {
    if (!handle || typeof handle !== 'object' || handle.stopped) return;
    handle.stopped = true;
    if (handle.logEntry && handle.logEntry.stopT === null) {
      handle.logEntry.stopT = typeof getTime === 'function' ? getTime() : 0;
    }
    const audioCtx = handle.gainNode?.context || getContext();
    if (handle.gainNode && audioCtx) {
      try {
        const now = audioCtx.currentTime;
        handle.gainNode.gain.setValueAtTime(handle.gainNode.gain.value, now);
        handle.gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.03);
        setTimeout(() => {
          try {
            handle.sourceNode?.stop();
            handle.sourceNode?.disconnect();
            handle.gainNode?.disconnect();
          } catch {}
        }, 35);
      } catch {}
    }
  }

  function setMuted(b) {
    isMuted = Boolean(b);
    if (masterGain) {
      masterGain.gain.value = isMuted ? 0 : 1;
    }
    try {
      localStorage.setItem('mira-play-muted', String(isMuted));
    } catch {}
  }

  function unlock() {
    const audioCtx = getContext();
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  // 嘗試預先建立 AudioContext
  getContext();

  return {
    load,
    play,
    stop,
    setMuted,
    get muted() {
      return isMuted;
    },
    set muted(b) {
      setMuted(b);
    },
    unlock,
    log,
    stats,
  };
}
