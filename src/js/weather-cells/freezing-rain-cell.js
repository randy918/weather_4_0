// =============================================================================
// weather-cells/freezing-rain-cell.js
// Animated freezing rain weather cell (mini canvas, apply/clear).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { FREEZING_RAIN_CRACK_COLOR_RGB, FREEZING_RAIN_CRACK_GLOW_RGB, FREEZING_RAIN_CRACK_MAX_SEGMENTS_DESKTOP, FREEZING_RAIN_CRACK_MAX_SEGMENTS_MOBILE, FREEZING_RAIN_CRACK_WIDTH_DESKTOP, FREEZING_RAIN_CRACK_WIDTH_MOBILE, FREEZING_RAIN_DROP_COUNT_DESKTOP, FREEZING_RAIN_DROP_COUNT_MOBILE, FREEZING_RAIN_DROP_SPEED_DESKTOP, FREEZING_RAIN_DROP_SPEED_MOBILE, FREEZING_RAIN_FADE_DURATION_S, FREEZING_RAIN_GROW_SPEED_SEG_SEC, FREEZING_RAIN_HOLD_DURATION_S, FREEZING_RAIN_HOURLY_SCALE } from './freezing-rain-config.js';
import { clearAllAnimatedWeatherCells } from './cell-visuals.js';

// Shared RAF loop registry for mini-canvas freezing rain cells (auto-prunes detached DOM nodes)
const _freezingRainCellControllers = new Set();
let _freezingRainRafId = null;
let _freezingRainLastFrameTime = 0;

function _tickFreezingRainCanvases(now) {
  if (_freezingRainCellControllers.size === 0) {
    _freezingRainRafId = null;
    return;
  }

  const dtSec = _freezingRainLastFrameTime
    ? Math.min(0.05, Math.max(0.004, (now - _freezingRainLastFrameTime) / 1000))
    : 0.016;
  _freezingRainLastFrameTime = now;

  if (!document.hidden) {
    for (const ctrl of Array.from(_freezingRainCellControllers)) {
      if (!ctrl.el.isConnected || !ctrl.canvas.isConnected) {
        if (ctrl.resizeObserver) ctrl.resizeObserver.disconnect();
        _freezingRainCellControllers.delete(ctrl);
        continue;
      }
      ctrl.stepAndDraw(dtSec);
    }
  }

  if (_freezingRainCellControllers.size > 0) {
    _freezingRainRafId = requestAnimationFrame(_tickFreezingRainCanvases);
  } else {
    _freezingRainRafId = null;
  }
}

function _ensureFreezingRainCanvasLoop() {
  if (_freezingRainRafId === null && _freezingRainCellControllers.size > 0) {
    _freezingRainLastFrameTime = performance.now();
    _freezingRainRafId = requestAnimationFrame(_tickFreezingRainCanvases);
  }
}

export function clearFreezingRainWeatherCell(el) {
  if (!el) return;
  for (const ctrl of Array.from(_freezingRainCellControllers)) {
    if (ctrl.el === el) {
      if (ctrl.resizeObserver) ctrl.resizeObserver.disconnect();
      _freezingRainCellControllers.delete(ctrl);
    }
  }
  el.classList.remove(
    'freezing-rain-weather-cell',
    'freezing-rain-cell-light',
    'freezing-rain-cell-medium',
    'freezing-rain-cell-heavy'
  );
  delete el.dataset.freezingRainStateKey;
  el.querySelectorAll('.freezing-rain-cell-canvas').forEach(node => node.remove());
}

// Real-physics mini-canvas freezing rain controller:
// progressively branching white ice cracks spreading across a dark cell + icy raindrop impacts
function initFreezingRainCellCanvas(el, freezingState, span, variant, isMobile) {
  const { intensity } = freezingState;
  const canvas = document.createElement('canvas');
  canvas.className = 'freezing-rain-cell-canvas';
  el.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const variantScale = variant === 'hourly' ? FREEZING_RAIN_HOURLY_SCALE : 1;
  const maxSegments = Math.max(
    24,
    Math.round((isMobile ? FREEZING_RAIN_CRACK_MAX_SEGMENTS_MOBILE : FREEZING_RAIN_CRACK_MAX_SEGMENTS_DESKTOP)[intensity] * Math.max(1, span) * variantScale)
  );
  const growSpeed = (FREEZING_RAIN_GROW_SPEED_SEG_SEC[intensity] || 18) * Math.max(1, span);
  const baseLineW = isMobile ? FREEZING_RAIN_CRACK_WIDTH_MOBILE : FREEZING_RAIN_CRACK_WIDTH_DESKTOP;
  const dropCount = Math.max(
    3,
    Math.round((isMobile ? FREEZING_RAIN_DROP_COUNT_MOBILE : FREEZING_RAIN_DROP_COUNT_DESKTOP)[intensity] * Math.max(1, span) * variantScale)
  );
  const dropSpeedBase = (isMobile ? FREEZING_RAIN_DROP_SPEED_MOBILE : FREEZING_RAIN_DROP_SPEED_DESKTOP)[intensity] || 280;
  const angleRad = (10 * Math.PI) / 180;
  const sinA = Math.sin(angleRad);
  const cosA = Math.cos(angleRad);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let segments = [];
  let frontiers = [];
  let drops = [];
  let sparks = [];
  let growAccumulator = 0;
  let cyclePhase = 'growing'; // 'growing' | 'holding' | 'fading'
  let phaseTimer = 0;
  let crackGlobalAlpha = 1;

  function createDrop(randomY = false) {
    const depth = Math.random();
    return {
      x: Math.random() * Math.max(1, width + 18) - 9,
      y: randomY ? Math.random() * Math.max(1, height) : -14 - Math.random() * height * 0.35,
      targetY: height * (0.15 + Math.random() * 0.8),
      len: (8 + depth * 10) * (isMobile ? 0.75 : 1),
      speed: dropSpeedBase * (0.75 + depth * 0.5),
      opacity: 0.28 + depth * 0.52
    };
  }

  function spawnNucleationStar(x, y, rays = 3, startGen = 0) {
    const baseAngle = Math.random() * Math.PI * 2;
    for (let r = 0; r < rays; r++) {
      const angle = baseAngle + (r * (Math.PI * 2)) / rays + (Math.random() - 0.5) * 0.55;
      frontiers.push({ x, y, angle, gen: startGen });
    }
    sparks.push({ x, y, life: 0, maxLife: 0.38, maxR: 4 + Math.random() * 4 });
  }

  function resetCrackNetwork() {
    segments = [];
    frontiers = [];
    sparks = [];
    growAccumulator = 0;
    cyclePhase = 'growing';
    phaseTimer = 0;
    crackGlobalAlpha = 1;

    if (width <= 0 || height <= 0) return;
    const seedCount = intensity === 'heavy' ? 4 : intensity === 'medium' ? 3 : 2;
    for (let s = 0; s < seedCount; s++) {
      const edgePick = Math.random();
      let sx = Math.random() * width;
      let sy = Math.random() * height;
      let angle = Math.random() * Math.PI * 2;
      if (edgePick < 0.33) {
        sx = Math.random() * width;
        sy = 2;
        angle = Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
      } else if (edgePick < 0.66) {
        sx = Math.random() < 0.5 ? 2 : width - 2;
        sy = Math.random() * height * 0.8;
        angle = sx < width * 0.5 ? (Math.random() - 0.5) * 1.1 : Math.PI + (Math.random() - 0.5) * 1.1;
      }
      frontiers.push({ x: sx, y: sy, angle, gen: 0 });
    }
    // Pre-grow a few starter segments so the cell is immediately recognizable as cracked ice
    for (let i = 0; i < 10; i++) advanceOneCrackStep();
  }

  function advanceOneCrackStep() {
    if (segments.length >= maxSegments) return;
    if (frontiers.length === 0) {
      spawnNucleationStar(
        width * (0.12 + Math.random() * 0.76),
        height * (0.12 + Math.random() * 0.76),
        3,
        0
      );
    }

    const idx = Math.floor(Math.random() * frontiers.length);
    const tip = frontiers[idx];
    const stepLen = (6 + Math.random() * 9) * (tip.gen === 0 ? 1.15 : 0.78) * (isMobile ? 0.78 : 1);
    const nextAngle = tip.angle + (Math.random() - 0.5) * 0.68;
    const nx = tip.x + Math.cos(nextAngle) * stepLen;
    const ny = tip.y + Math.sin(nextAngle) * stepLen;

    segments.push({
      x1: tip.x,
      y1: tip.y,
      x2: nx,
      y2: ny,
      gen: tip.gen,
      alpha: tip.gen === 0 ? 0.94 : tip.gen === 1 ? 0.74 : tip.gen === 2 ? 0.54 : 0.38
    });

    if (nx < -4 || nx > width + 4 || ny < -4 || ny > height + 4 || tip.gen > 3) {
      frontiers.splice(idx, 1);
    } else {
      tip.x = nx;
      tip.y = ny;
      tip.angle = nextAngle;

      // Branch into sharper secondary/tertiary white hairline cracks
      const branchChance = tip.gen === 0 ? 0.28 : tip.gen === 1 ? 0.22 : 0.12;
      if (tip.gen < 3 && frontiers.length < 32 && Math.random() < branchChance) {
        const sign = Math.random() < 0.5 ? 1 : -1;
        frontiers.push({
          x: nx,
          y: ny,
          angle: nextAngle + sign * (0.45 + Math.random() * 0.65),
          gen: tip.gen + 1
        });
      }
    }
  }

  function resize() {
    const rect = el.getBoundingClientRect();
    const newW = Math.max(0, Math.round(rect.width));
    const newH = Math.max(0, Math.round(rect.height));
    if (newW <= 0 || newH <= 0) return;
    if (newW === width && newH === height) return;

    width = newW;
    height = newH;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (drops.length === 0) {
      for (let i = 0; i < dropCount; i++) drops.push(createDrop(true));
    }
    resetCrackNetwork();
  }

  function stepAndDraw(dtSec) {
    if (width <= 0 || height <= 0) {
      resize();
      if (width <= 0 || height <= 0) return;
    }

    ctx.clearRect(0, 0, width, height);

    // 1. Progressively grow white ice cracks across the cell
    if (cyclePhase === 'growing') {
      growAccumulator += growSpeed * dtSec;
      const steps = Math.min(6, Math.floor(growAccumulator));
      if (steps > 0) {
        growAccumulator -= steps;
        for (let s = 0; s < steps; s++) advanceOneCrackStep();
      }
      if (segments.length >= maxSegments) {
        cyclePhase = 'holding';
        phaseTimer = 0;
      }
    } else if (cyclePhase === 'holding') {
      phaseTimer += dtSec;
      if (phaseTimer >= FREEZING_RAIN_HOLD_DURATION_S) {
        cyclePhase = 'fading';
        phaseTimer = 0;
      }
    } else if (cyclePhase === 'fading') {
      phaseTimer += dtSec;
      crackGlobalAlpha = Math.max(0, 1 - phaseTimer / FREEZING_RAIN_FADE_DURATION_S);
      if (crackGlobalAlpha <= 0.01) {
        resetCrackNetwork();
      }
    }

    // 2. Draw white ice cracks (subtle icy-white glow under-stroke + crisp white fracture line)
    if (segments.length > 0 && crackGlobalAlpha > 0.01) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        const w = Math.max(0.45, baseLineW * (seg.gen === 0 ? 1.0 : seg.gen === 1 ? 0.68 : 0.46));
        const a = seg.alpha * crackGlobalAlpha;

        if (seg.gen <= 1) {
          ctx.strokeStyle = `rgba(${FREEZING_RAIN_CRACK_GLOW_RGB}, ${(a * 0.28).toFixed(3)})`;
          ctx.lineWidth = w * 2.4;
          ctx.beginPath();
          ctx.moveTo(seg.x1, seg.y1);
          ctx.lineTo(seg.x2, seg.y2);
          ctx.stroke();
        }

        ctx.strokeStyle = `rgba(${FREEZING_RAIN_CRACK_COLOR_RGB}, ${a.toFixed(3)})`;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(seg.x1, seg.y1);
        ctx.lineTo(seg.x2, seg.y2);
        ctx.stroke();
      }
    }

    // 3. Freezing raindrop streaks that nucleate small white ice stars when they freeze on impact
    ctx.lineCap = 'round';
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.x += d.speed * sinA * dtSec;
      d.y += d.speed * cosA * dtSec;

      const tailX = d.x - d.len * sinA;
      const tailY = d.y - d.len * cosA;
      const sg = ctx.createLinearGradient(tailX, tailY, d.x, d.y);
      sg.addColorStop(0, `rgba(${FREEZING_RAIN_CRACK_GLOW_RGB}, 0)`);
      sg.addColorStop(1, `rgba(${FREEZING_RAIN_CRACK_COLOR_RGB}, ${d.opacity.toFixed(3)})`);
      ctx.strokeStyle = sg;
      ctx.lineWidth = isMobile ? 0.85 : 1.1;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();

      if (d.y >= d.targetY) {
        if (cyclePhase === 'growing' && segments.length < maxSegments && Math.random() < 0.35) {
          spawnNucleationStar(Math.max(4, Math.min(width - 4, d.x)), Math.max(4, Math.min(height - 4, d.y)), 3, 1);
        }
        drops[i] = createDrop(false);
      } else if (d.y > height + 10) {
        drops[i] = createDrop(false);
      }
    }

    // 4. Crisp white freeze-flash rings at new crack impact points
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.life += dtSec;
      if (sp.life >= sp.maxLife) {
        sparks.splice(i, 1);
        continue;
      }
      const t = sp.life / sp.maxLife;
      ctx.strokeStyle = `rgba(${FREEZING_RAIN_CRACK_COLOR_RGB}, ${(0.75 * (1 - t)).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.maxR * t, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  resize();
  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(el);
  }

  const controller = { el, canvas, resizeObserver, stepAndDraw };
  _freezingRainCellControllers.add(controller);
  _ensureFreezingRainCanvasLoop();
}

export function applyFreezingRainWeatherCell(el, freezingState, span = 1, variant = 'forecast') {
  if (!el || !freezingState) return;
  const isMobile = window.innerWidth <= 767;
  const { intensity, key } = freezingState;
  const targetKey = `canvas:${key}:${span}:${variant}:${isMobile ? 'm' : 'd'}`;

  if (el.dataset.freezingRainStateKey === targetKey && el.querySelector('.freezing-rain-cell-canvas')) {
    return;
  }

  clearAllAnimatedWeatherCells(el);
  el.dataset.freezingRainStateKey = targetKey;
  el.classList.add('freezing-rain-weather-cell', `freezing-rain-cell-${intensity}`);

  el.style.backgroundImage = 'none';
  el.style.setProperty('animation', 'none', 'important');
  el.style.removeProperty('animation-delay');

  initFreezingRainCellCanvas(el, freezingState, span, variant, isMobile);
}
