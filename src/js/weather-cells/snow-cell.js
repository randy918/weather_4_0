// =============================================================================
// weather-cells/snow-cell.js
// Animated snow weather cell (state, mini canvas, apply/clear).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { SNOW_CELL_ACCUMULATION_BACK_COLOR, SNOW_CELL_ACCUMULATION_ENABLED, SNOW_CELL_ACCUMULATION_FRONT_COLOR, SNOW_CELL_CANVAS_DEPOSIT_SCALE_DESKTOP, SNOW_CELL_CANVAS_DEPOSIT_SCALE_MOBILE, SNOW_CELL_CANVAS_FADE_DURATION_S, SNOW_CELL_CANVAS_HEAVY_MAX_HEIGHT_PCT, SNOW_CELL_CANVAS_INITIAL_SEED_FLAKES, SNOW_CELL_CANVAS_LIGHT_MAX_HEIGHT_PCT, SNOW_CELL_CANVAS_MAX_SLOPE, SNOW_CELL_CANVAS_MEDIUM_MAX_HEIGHT_PCT, SNOW_CELL_CANVAS_RESET_THRESHOLD_PCT, SNOW_CELL_CANVAS_SPREAD_PX_DESKTOP, SNOW_CELL_CANVAS_SPREAD_PX_MOBILE, SNOW_CELL_DROP_RATE_SCALE_DESKTOP, SNOW_CELL_DROP_RATE_SCALE_MOBILE, SNOW_CELL_FLAKE_COLOR, SNOW_CELL_FLAKE_OPACITY_MAX, SNOW_CELL_FLAKE_OPACITY_MIN, SNOW_CELL_FLAKE_SIZE_SCALE_DESKTOP, SNOW_CELL_FLAKE_SIZE_SCALE_MOBILE, SNOW_CELL_HEAVY_COUNT_DESKTOP, SNOW_CELL_HEAVY_COUNT_MOBILE, SNOW_CELL_HEAVY_DURATION_MAX_S, SNOW_CELL_HEAVY_DURATION_MIN_S, SNOW_CELL_HEAVY_SIZE_MAX_DESKTOP, SNOW_CELL_HEAVY_SIZE_MAX_MOBILE, SNOW_CELL_HEAVY_SIZE_MIN_DESKTOP, SNOW_CELL_HEAVY_SIZE_MIN_MOBILE, SNOW_CELL_HOURLY_COUNT_SCALE, SNOW_CELL_LIGHT_COUNT_DESKTOP, SNOW_CELL_LIGHT_COUNT_MOBILE, SNOW_CELL_LIGHT_DURATION_MAX_S, SNOW_CELL_LIGHT_DURATION_MIN_S, SNOW_CELL_LIGHT_SIZE_MAX_DESKTOP, SNOW_CELL_LIGHT_SIZE_MAX_MOBILE, SNOW_CELL_LIGHT_SIZE_MIN_DESKTOP, SNOW_CELL_LIGHT_SIZE_MIN_MOBILE, SNOW_CELL_MEDIUM_COUNT_DESKTOP, SNOW_CELL_MEDIUM_COUNT_MOBILE, SNOW_CELL_MEDIUM_DURATION_MAX_S, SNOW_CELL_MEDIUM_DURATION_MIN_S, SNOW_CELL_MEDIUM_SIZE_MAX_DESKTOP, SNOW_CELL_MEDIUM_SIZE_MAX_MOBILE, SNOW_CELL_MEDIUM_SIZE_MIN_DESKTOP, SNOW_CELL_MEDIUM_SIZE_MIN_MOBILE, SNOW_CELL_MODE, SNOW_CELL_SWAY_PX_DESKTOP, SNOW_CELL_SWAY_PX_MOBILE } from './snow-cell-config.js';
import { clearRainWeatherCell } from './rain-cell.js';
import { clearFreezingRainWeatherCell } from './freezing-rain-cell.js';

// Classify OpenWeather condition into one of the 3 snow states: light, medium, heavy (or null if not snow)
export function getSnowCellState(description, weatherId) {
  const desc = (description || '').toLowerCase().trim();
  const id = typeof weatherId === 'number' ? weatherId : null;
  const isSnowId = id !== null && id >= 600 && id < 700;
  const isSnowDesc = desc.includes('snow') || desc.includes('sleet') || desc.includes('flurr');
  if (!isSnowId && !isSnowDesc) return null;

  let intensity = 'medium';
  if (
    id === 600 || id === 612 || id === 615 || id === 620 ||
    desc.includes('light') || desc.includes('flurr')
  ) {
    intensity = 'light';
  } else if (
    id === 602 || id === 622 ||
    desc.includes('heavy') || desc.includes('blizzard')
  ) {
    intensity = 'heavy';
  }

  return {
    intensity,
    key: `snow:${intensity}`
  };
}

// Determine whether an hourly forecast entry falls at night
function isHourlySlotNight(hour, data) {
  const icon = hour?.weather?.[0]?.icon || '';
  if (icon.endsWith('n')) return true;
  if (icon.endsWith('d')) return false;

  const dt = hour?.dt;
  if (typeof dt === 'number' && Array.isArray(data?.daily)) {
    for (const day of data.daily) {
      if (typeof day?.sunrise === 'number' && typeof day?.sunset === 'number') {
        if (Math.abs(dt - day.sunrise) <= 43200 || Math.abs(dt - day.sunset) <= 43200) {
          return dt < day.sunrise || dt >= day.sunset;
        }
      }
    }
  }
  return false;
}

// Shared RAF loop registry for mini-canvas snow cells (auto-prunes detached DOM nodes)
const _snowCellCanvasControllers = new Set();
let _snowCellRafId = null;
let _snowCellLastFrameTime = 0;

function _tickSnowCellCanvases(now) {
  if (_snowCellCanvasControllers.size === 0) {
    _snowCellRafId = null;
    return;
  }

  const dtSec = _snowCellLastFrameTime
    ? Math.min(0.05, Math.max(0.004, (now - _snowCellLastFrameTime) / 1000))
    : 0.016;
  _snowCellLastFrameTime = now;

  if (!document.hidden) {
    for (const ctrl of Array.from(_snowCellCanvasControllers)) {
      if (!ctrl.el.isConnected || !ctrl.canvas.isConnected) {
        if (ctrl.resizeObserver) ctrl.resizeObserver.disconnect();
        _snowCellCanvasControllers.delete(ctrl);
        continue;
      }
      ctrl.stepAndDraw(dtSec);
    }
  }

  if (_snowCellCanvasControllers.size > 0) {
    _snowCellRafId = requestAnimationFrame(_tickSnowCellCanvases);
  } else {
    _snowCellRafId = null;
  }
}

function _ensureSnowCanvasLoop() {
  if (_snowCellRafId === null && _snowCellCanvasControllers.size > 0) {
    _snowCellLastFrameTime = performance.now();
    _snowCellRafId = requestAnimationFrame(_tickSnowCellCanvases);
  }
}

// Remove snow cell overlay & classes from an element (used when switching back to photo/radar)
export function clearSnowWeatherCell(el) {
  if (!el) return;
  for (const ctrl of Array.from(_snowCellCanvasControllers)) {
    if (ctrl.el === el) {
      if (ctrl.resizeObserver) ctrl.resizeObserver.disconnect();
      _snowCellCanvasControllers.delete(ctrl);
    }
  }
  el.classList.remove(
    'snow-weather-cell',
    'snow-cell-day',
    'snow-cell-night',
    'snow-cell-light',
    'snow-cell-medium',
    'snow-cell-heavy'
  );
  delete el.dataset.snowStateKey;
  el.querySelectorAll('.snow-cell-stage, .snow-cell-canvas').forEach(node => node.remove());
}

// Create a physics-accurate mini-canvas snow controller where flakes land and accumulate on the bottom edge
function initSnowCellCanvas(el, snowState, span, variant, isMobile) {
  const { intensity } = snowState;
  const canvas = document.createElement('canvas');
  canvas.className = 'snow-cell-canvas';
  el.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const countBase = intensity === 'light'
    ? (isMobile ? SNOW_CELL_LIGHT_COUNT_MOBILE : SNOW_CELL_LIGHT_COUNT_DESKTOP)
    : intensity === 'heavy'
      ? (isMobile ? SNOW_CELL_HEAVY_COUNT_MOBILE : SNOW_CELL_HEAVY_COUNT_DESKTOP)
      : (isMobile ? SNOW_CELL_MEDIUM_COUNT_MOBILE : SNOW_CELL_MEDIUM_COUNT_DESKTOP);

  const sizeMinVw = intensity === 'light'
    ? (isMobile ? SNOW_CELL_LIGHT_SIZE_MIN_MOBILE : SNOW_CELL_LIGHT_SIZE_MIN_DESKTOP)
    : intensity === 'heavy'
      ? (isMobile ? SNOW_CELL_HEAVY_SIZE_MIN_MOBILE : SNOW_CELL_HEAVY_SIZE_MIN_DESKTOP)
      : (isMobile ? SNOW_CELL_MEDIUM_SIZE_MIN_MOBILE : SNOW_CELL_MEDIUM_SIZE_MIN_DESKTOP);

  const sizeMaxVw = intensity === 'light'
    ? (isMobile ? SNOW_CELL_LIGHT_SIZE_MAX_MOBILE : SNOW_CELL_LIGHT_SIZE_MAX_DESKTOP)
    : intensity === 'heavy'
      ? (isMobile ? SNOW_CELL_HEAVY_SIZE_MAX_MOBILE : SNOW_CELL_HEAVY_SIZE_MAX_DESKTOP)
      : (isMobile ? SNOW_CELL_MEDIUM_SIZE_MAX_MOBILE : SNOW_CELL_MEDIUM_SIZE_MAX_DESKTOP);

  const durMin = intensity === 'light'
    ? SNOW_CELL_LIGHT_DURATION_MIN_S
    : intensity === 'heavy'
      ? SNOW_CELL_HEAVY_DURATION_MIN_S
      : SNOW_CELL_MEDIUM_DURATION_MIN_S;

  const durMax = intensity === 'light'
    ? SNOW_CELL_LIGHT_DURATION_MAX_S
    : intensity === 'heavy'
      ? SNOW_CELL_HEAVY_DURATION_MAX_S
      : SNOW_CELL_MEDIUM_DURATION_MAX_S;

  const maxHeightPct = intensity === 'light'
    ? SNOW_CELL_CANVAS_LIGHT_MAX_HEIGHT_PCT
    : intensity === 'heavy'
      ? SNOW_CELL_CANVAS_HEAVY_MAX_HEIGHT_PCT
      : SNOW_CELL_CANVAS_MEDIUM_MAX_HEIGHT_PCT;

  const variantScale = variant === 'hourly' ? SNOW_CELL_HOURLY_COUNT_SCALE : 1;
  const flakeCount = Math.max(4, Math.min(180, Math.round(countBase * Math.max(1, span) * variantScale)));
  const swayMaxPx = isMobile ? SNOW_CELL_SWAY_PX_MOBILE : SNOW_CELL_SWAY_PX_DESKTOP;
  const dropRateScale = Math.max(0.05, isMobile ? SNOW_CELL_DROP_RATE_SCALE_MOBILE : SNOW_CELL_DROP_RATE_SCALE_DESKTOP);
  const flakeSizeScale = Math.max(0.1, isMobile ? SNOW_CELL_FLAKE_SIZE_SCALE_MOBILE : SNOW_CELL_FLAKE_SIZE_SCALE_DESKTOP);
  const depositScale = isMobile ? SNOW_CELL_CANVAS_DEPOSIT_SCALE_MOBILE : SNOW_CELL_CANVAS_DEPOSIT_SCALE_DESKTOP;
  const spreadPx = isMobile ? SNOW_CELL_CANVAS_SPREAD_PX_MOBILE : SNOW_CELL_CANVAS_SPREAD_PX_DESKTOP;
  const flakeColor = SNOW_CELL_FLAKE_COLOR;
  const pileColor = SNOW_CELL_ACCUMULATION_FRONT_COLOR;
  const pileRimColor = SNOW_CELL_ACCUMULATION_BACK_COLOR;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let pile = new Float32Array(0);
  let fadingPile = null;
  let fadingAlpha = 0;
  let flakes = [];

  function createFlake(randomY = false) {
    const vwPx = window.innerWidth / 100;
    const depth = Math.random(); // 0 = far/small/slow, 1 = near/large/fast
    const diameterPx = Math.max(0.7, (sizeMinVw + depth * (sizeMaxVw - sizeMinVw)) * vwPx * flakeSizeScale);
    const r = diameterPx * 0.5;
    const fallDurS = (durMax - depth * (durMax - durMin)) / dropRateScale;
    const vy = (height > 0 ? height : 120) / Math.max(1, fallDurS);
    return {
      x: Math.random() * Math.max(1, width),
      y: randomY ? Math.random() * Math.max(1, height) : -r * 2 - Math.random() * 12,
      r,
      vy,
      swayAmp: (0.25 + Math.random() * 0.75) * swayMaxPx,
      swaySpeed: 0.7 + Math.random() * 1.1,
      swayPhase: Math.random() * Math.PI * 2,
      opacity: SNOW_CELL_FLAKE_OPACITY_MIN + depth * (SNOW_CELL_FLAKE_OPACITY_MAX - SNOW_CELL_FLAKE_OPACITY_MIN)
    };
  }

  function depositSnow(impactX, radiusPx) {
    if (!SNOW_CELL_ACCUMULATION_ENABLED || width <= 0 || height <= 0) return;
    const effectiveMaxPct = Math.max(maxHeightPct, SNOW_CELL_CANVAS_RESET_THRESHOLD_PCT + 6);
    const maxPilePx = height * (effectiveMaxPct / 100);
    const center = Math.max(0, Math.min(width - 1, Math.round(impactX)));
    const rad = Math.max(1, Math.round(spreadPx * flakeSizeScale + radiusPx * 0.8));
    const amount = Math.max(0.15, radiusPx * depositScale);

    // Deposit a soft bell-shaped mound centered right where the flake landed
    for (let dx = -rad; dx <= rad; dx++) {
      const col = center + dx;
      if (col < 0 || col >= width) continue;
      const t = dx / (rad + 0.5);
      const weight = Math.cos(t * Math.PI * 0.5); // smooth 1 -> 0 falloff
      const nextVal = pile[col] + amount * weight * weight;
      pile[col] = Math.min(maxPilePx, nextVal);
    }

    // Local angle-of-repose slumping so snow settles naturally without sharp spikes
    const leftBound = Math.max(0, center - rad - 6);
    const rightBound = Math.min(width - 1, center + rad + 6);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = leftBound; i < rightBound; i++) {
        const diff = pile[i] - pile[i + 1];
        if (Math.abs(diff) > SNOW_CELL_CANVAS_MAX_SLOPE) {
          const transfer = (Math.abs(diff) - SNOW_CELL_CANVAS_MAX_SLOPE) * 0.35;
          if (diff > 0) {
            pile[i] -= transfer;
            pile[i + 1] = Math.min(maxPilePx, pile[i + 1] + transfer);
          } else {
            pile[i + 1] -= transfer;
            pile[i] = Math.min(maxPilePx, pile[i] + transfer);
          }
        }
      }
    }
  }

  function resize() {
    const rect = el.getBoundingClientRect();
    const newW = Math.max(0, Math.round(rect.width));
    const newH = Math.max(0, Math.round(rect.height));
    if (newW <= 0 || newH <= 0) return;
    if (newW === width && newH === height) return;

    const oldW = width;
    const oldH = height;
    const oldPile = pile;

    width = newW;
    height = newH;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Resample existing accumulated snowpile proportionally on resize
    const nextPile = new Float32Array(width);
    if (oldW > 0 && oldH > 0 && oldPile.length > 0) {
      const hScale = newH / oldH;
      for (let x = 0; x < width; x++) {
        const srcIdx = Math.min(oldW - 1, Math.floor((x / width) * oldW));
        nextPile[x] = oldPile[srcIdx] * hScale;
      }
    }
    pile = nextPile;
    if (fadingPile && oldW > 0 && oldH > 0) {
      const nextFading = new Float32Array(width);
      const hScale = newH / oldH;
      for (let x = 0; x < width; x++) {
        const srcIdx = Math.min(oldW - 1, Math.floor((x / width) * oldW));
        nextFading[x] = fadingPile[srcIdx] * hScale;
      }
      fadingPile = nextFading;
    }

    if (flakes.length === 0) {
      for (let i = 0; i < flakeCount; i++) {
        flakes.push(createFlake(true));
      }
      for (let s = 0; s < SNOW_CELL_CANVAS_INITIAL_SEED_FLAKES; s++) {
        depositSnow(Math.random() * width, 2);
      }
    } else {
      // Rescale active flake positions smoothly on resize
      const xScale = oldW > 0 ? newW / oldW : 1;
      const yScale = oldH > 0 ? newH / oldH : 1;
      for (const f of flakes) {
        f.x *= xScale;
        f.y *= yScale;
      }
    }
  }

  function stepAndDraw(dtSec) {
    if (width <= 0 || height <= 0) {
      resize();
      if (width <= 0 || height <= 0) return;
    }

    ctx.clearRect(0, 0, width, height);

    // 1. Update & draw falling snowflakes
    ctx.fillStyle = flakeColor;
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.swayPhase += f.swaySpeed * dtSec;
      f.y += f.vy * dtSec;
      f.x += Math.cos(f.swayPhase) * f.swayAmp * dtSec * 0.9;

      // Wrap horizontally so flakes stay evenly distributed across cell
      if (f.x < -f.r) f.x = width + f.r;
      else if (f.x > width + f.r) f.x = -f.r;

      const col = Math.max(0, Math.min(width - 1, Math.floor(f.x)));
      const surfaceY = SNOW_CELL_ACCUMULATION_ENABLED ? (height - pile[col]) : (height + f.r * 2);

      if (f.y + f.r * 0.45 >= surfaceY) {
        if (SNOW_CELL_ACCUMULATION_ENABLED) {
          depositSnow(f.x, f.r);
        }
        // Respawn flake cleanly at the top
        const next = createFlake(false);
        flakes[i] = next;
        continue;
      }

      ctx.globalAlpha = f.opacity;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Check ~20% fill threshold: smoothly fade out old snowbank & begin fresh accumulation seamlessly
    if (SNOW_CELL_ACCUMULATION_ENABLED && pile.length === width && width > 0 && height > 0) {
      let sumPile = 0;
      for (let x = 0; x < width; x++) {
        sumPile += pile[x];
      }
      const avgFillPct = (sumPile / width / height) * 100;
      if (avgFillPct >= SNOW_CELL_CANVAS_RESET_THRESHOLD_PCT) {
        fadingPile = new Float32Array(pile);
        fadingAlpha = 1;
        pile.fill(0);
      }
    }

    // Helper to render a heightmap snowbank at a given opacity
    function drawSnowPile(pileArr, alpha) {
      if (!pileArr || pileArr.length !== width || alpha <= 0.005) return;
      let hasSnow = false;
      for (let x = 0; x < width; x++) {
        if (pileArr[x] > 0.15) {
          hasSnow = true;
          break;
        }
      }
      if (!hasSnow) return;

      // Soft subtle top rim / glow along the snow contour
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x < width; x++) {
        const topY = height - pileArr[x] - (pileArr[x] > 0.3 ? 1 : 0);
        ctx.lineTo(x + 0.5, topY);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = pileRimColor;
      ctx.fill();

      // Crisp main accumulated snow body
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x < width; x++) {
        ctx.lineTo(x + 0.5, height - pileArr[x]);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = pileColor;
      ctx.fill();
    }

    // 3. Draw fading previous snowbank (if mid-fade) and current live snow accumulation
    if (SNOW_CELL_ACCUMULATION_ENABLED) {
      if (fadingPile && fadingAlpha > 0) {
        fadingAlpha = Math.max(0, fadingAlpha - dtSec / Math.max(0.2, SNOW_CELL_CANVAS_FADE_DURATION_S));
        drawSnowPile(fadingPile, fadingAlpha);
        if (fadingAlpha <= 0) {
          fadingPile = null;
        }
      }
      drawSnowPile(pile, 1);
    }

    ctx.globalAlpha = 1;
  }

  resize();
  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(el);
  }

  const controller = { el, canvas, resizeObserver, stepAndDraw };
  _snowCellCanvasControllers.add(controller);
  _ensureSnowCanvasLoop();
}

// Render animated falling snow + optional bottom-edge accumulation inside a weather cell
export function applySnowWeatherCell(el, snowState, span = 1, variant = 'forecast', options = {}) {
  if (!el || !snowState) return;
  const isMobile = window.innerWidth <= 767;
  const { intensity, key } = snowState;
  const targetKey = `${SNOW_CELL_MODE}:${key}:${span}:${variant}:${isMobile ? 'm' : 'd'}:${SNOW_CELL_ACCUMULATION_ENABLED ? 1 : 0}`;

  // Skip rebuilding identical snow DOM on repeated ticks (e.g. current weather circles)
  if (el.dataset.snowStateKey === targetKey && el.querySelector('.snow-cell-stage, .snow-cell-canvas')) {
    return;
  }

  if (!options.preserveRain) {
    clearRainWeatherCell(el);
  }
  if (!options.preserveMixed) {
    el.classList.remove('rain-and-snow-cell');
    delete el.dataset.mixedStateKey;
  }
  if (typeof clearFreezingRainWeatherCell === 'function') {
    clearFreezingRainWeatherCell(el);
  }
  clearSnowWeatherCell(el);
  el.dataset.snowStateKey = targetKey;
  el.classList.add('snow-weather-cell', `snow-cell-${intensity}`);

  // Disable side-scrolling photo background for snow cells
  el.style.backgroundImage = 'none';
  el.style.setProperty('animation', 'none', 'important');
  el.style.removeProperty('animation-delay');

  // Mode 1: Real physics-accurate mini-canvas flake landing & accumulation
  if (SNOW_CELL_MODE === 'canvas') {
    initSnowCellCanvas(el, snowState, span, variant, isMobile);
    return;
  }

  // Mode 2 ('css'): Instant snap-back to CSS falling flakes + SVG drift

  const countBase = intensity === 'light'
    ? (isMobile ? SNOW_CELL_LIGHT_COUNT_MOBILE : SNOW_CELL_LIGHT_COUNT_DESKTOP)
    : intensity === 'heavy'
      ? (isMobile ? SNOW_CELL_HEAVY_COUNT_MOBILE : SNOW_CELL_HEAVY_COUNT_DESKTOP)
      : (isMobile ? SNOW_CELL_MEDIUM_COUNT_MOBILE : SNOW_CELL_MEDIUM_COUNT_DESKTOP);

  const sizeMin = intensity === 'light'
    ? (isMobile ? SNOW_CELL_LIGHT_SIZE_MIN_MOBILE : SNOW_CELL_LIGHT_SIZE_MIN_DESKTOP)
    : intensity === 'heavy'
      ? (isMobile ? SNOW_CELL_HEAVY_SIZE_MIN_MOBILE : SNOW_CELL_HEAVY_SIZE_MIN_DESKTOP)
      : (isMobile ? SNOW_CELL_MEDIUM_SIZE_MIN_MOBILE : SNOW_CELL_MEDIUM_SIZE_MIN_DESKTOP);

  const sizeMax = intensity === 'light'
    ? (isMobile ? SNOW_CELL_LIGHT_SIZE_MAX_MOBILE : SNOW_CELL_LIGHT_SIZE_MAX_DESKTOP)
    : intensity === 'heavy'
      ? (isMobile ? SNOW_CELL_HEAVY_SIZE_MAX_MOBILE : SNOW_CELL_HEAVY_SIZE_MAX_DESKTOP)
      : (isMobile ? SNOW_CELL_MEDIUM_SIZE_MAX_MOBILE : SNOW_CELL_MEDIUM_SIZE_MAX_DESKTOP);

  const durMin = intensity === 'light'
    ? SNOW_CELL_LIGHT_DURATION_MIN_S
    : intensity === 'heavy'
      ? SNOW_CELL_HEAVY_DURATION_MIN_S
      : SNOW_CELL_MEDIUM_DURATION_MIN_S;

  const durMax = intensity === 'light'
    ? SNOW_CELL_LIGHT_DURATION_MAX_S
    : intensity === 'heavy'
      ? SNOW_CELL_HEAVY_DURATION_MAX_S
      : SNOW_CELL_MEDIUM_DURATION_MAX_S;

  const variantScale = variant === 'hourly' ? SNOW_CELL_HOURLY_COUNT_SCALE : 1;
  const flakeCount = Math.max(4, Math.min(180, Math.round(countBase * Math.max(1, span) * variantScale)));
  const swayMaxPx = isMobile ? SNOW_CELL_SWAY_PX_MOBILE : SNOW_CELL_SWAY_PX_DESKTOP;
  const dropRateScale = Math.max(0.05, isMobile ? SNOW_CELL_DROP_RATE_SCALE_MOBILE : SNOW_CELL_DROP_RATE_SCALE_DESKTOP);
  const flakeSizeScale = Math.max(0.1, isMobile ? SNOW_CELL_FLAKE_SIZE_SCALE_MOBILE : SNOW_CELL_FLAKE_SIZE_SCALE_DESKTOP);

  const stage = document.createElement('div');
  stage.className = 'snow-cell-stage';

  const frag = document.createDocumentFragment();
  for (let i = 0; i < flakeCount; i++) {
    const flake = document.createElement('span');
    flake.className = 'snow-cell-flake';

    // Spread flakes evenly across width with slight random jitter
    const leftPct = ((i + Math.random()) / flakeCount) * 100;
    const depth = Math.random(); // 0 = far/small/slow, 1 = near/large/fast
    const sizeVw = (sizeMin + depth * (sizeMax - sizeMin)) * flakeSizeScale;
    const durationS = (durMax - depth * (durMax - durMin)) / dropRateScale;
    const delayS = -Math.random() * durationS;
    const opacity = SNOW_CELL_FLAKE_OPACITY_MIN + depth * (SNOW_CELL_FLAKE_OPACITY_MAX - SNOW_CELL_FLAKE_OPACITY_MIN);
    const swayDir = Math.random() < 0.5 ? -1 : 1;
    const swayPx = swayDir * (0.35 + Math.random() * 0.65) * swayMaxPx;

    flake.style.left = `${leftPct.toFixed(2)}%`;
    flake.style.setProperty('--flake-size', `${sizeVw.toFixed(3)}vw`);
    flake.style.setProperty('--flake-duration', `${durationS.toFixed(2)}s`);
    flake.style.setProperty('--flake-delay', `${delayS.toFixed(2)}s`);
    flake.style.setProperty('--flake-opacity', opacity.toFixed(2));
    flake.style.setProperty('--flake-sway', `${swayPx.toFixed(1)}px`);
    if (depth < 0.35) {
      flake.classList.add('snow-flake-far');
    }

    frag.appendChild(flake);
  }
  stage.appendChild(frag);

  // Optional snow accumulation along the upper part of the cell's lower edge (JCV toggle)
  if (SNOW_CELL_ACCUMULATION_ENABLED) {
    const accum = document.createElement('div');
    accum.className = 'snow-cell-accumulation';
    // Gently undulating two-layer snowdrift SVG stretched cleanly across cell width
    accum.innerHTML = `
        <svg class="snow-cell-drift-svg" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true">
          <path class="snow-drift-back" d="M0,40 L0,22 C24,10 52,26 82,16 C114,6 144,24 172,14 C186,9 194,14 200,18 L200,40 Z" />
          <path class="snow-drift-front" d="M0,40 L0,26 C28,16 56,30 92,20 C124,11 154,28 182,19 C191,16 196,19 200,22 L200,40 Z" />
        </svg>
      `;
    stage.appendChild(accum);
  }

  el.appendChild(stage);
}
