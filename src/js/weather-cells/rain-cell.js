// =============================================================================
// weather-cells/rain-cell.js
// Animated rain weather cell (state, mini canvas, apply/clear).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { clearSnowWeatherCell } from './snow-cell.js';
import { RAIN_AND_SNOW_RAIN_BRIGHTNESS_DESKTOP, RAIN_AND_SNOW_RAIN_BRIGHTNESS_MOBILE, RAIN_CELL_BOTTOM_MIST_ALPHA, RAIN_CELL_BOTTOM_MIST_HEIGHT, RAIN_CELL_BRIGHT_TARGET_RGB, RAIN_CELL_ENABLED, RAIN_CELL_EXTREME_COUNT_DESKTOP, RAIN_CELL_EXTREME_COUNT_MOBILE, RAIN_CELL_GLASS_DROPS_DESKTOP, RAIN_CELL_GLASS_DROPS_MOBILE, RAIN_CELL_HEAVY_COUNT_DESKTOP, RAIN_CELL_HEAVY_COUNT_MOBILE, RAIN_CELL_HOURLY_COUNT_SCALE, RAIN_CELL_LIGHT_BRIGHTNESS_DESKTOP, RAIN_CELL_LIGHT_BRIGHTNESS_MOBILE, RAIN_CELL_LIGHT_COUNT_DESKTOP, RAIN_CELL_LIGHT_COUNT_MOBILE, RAIN_CELL_MEDIUM_COUNT_DESKTOP, RAIN_CELL_MEDIUM_COUNT_MOBILE, RAIN_CELL_OPACITY_MAX, RAIN_CELL_OPACITY_MIN, RAIN_CELL_SPEED_DESKTOP, RAIN_CELL_SPEED_MOBILE, RAIN_CELL_SPLASH_CHANCE, RAIN_CELL_SPLASH_COLOR_RGB, RAIN_CELL_SPLASH_ENABLED, RAIN_CELL_SPLASH_MAX_ACTIVE, RAIN_CELL_STREAK_COLOR_RGB, RAIN_CELL_STREAK_LEN_DESKTOP, RAIN_CELL_STREAK_LEN_MOBILE, RAIN_CELL_STREAK_WIDTH_DESKTOP, RAIN_CELL_STREAK_WIDTH_MOBILE, RAIN_CELL_VEIL_ALPHA_EXTREME_DESKTOP, RAIN_CELL_VEIL_ALPHA_EXTREME_MOBILE, RAIN_CELL_VEIL_ALPHA_HEAVY_DESKTOP, RAIN_CELL_VEIL_ALPHA_HEAVY_MOBILE, RAIN_CELL_WIND_ANGLE_DEG } from './rain-cell-config.js';
import { clearFreezingRainWeatherCell } from './freezing-rain-cell.js';
import { updateForecastImages } from '../forecast/forecast-images.js';

// Classify OpenWeather condition into one of the 4 rising rain states: light, medium, heavy, extreme (or null)
export function getRainCellState(description, weatherId) {
  if (!RAIN_CELL_ENABLED) return null;
  const desc = (description || '').toLowerCase().trim();
  const id = typeof weatherId === 'number' ? weatherId : null;
  const isRainId = id !== null && (
    (id >= 300 && id < 400) ||
    (id >= 500 && id < 600) ||
    id === 200 || id === 201 || id === 202 || id === 230 || id === 231 || id === 232
  );
  const isRainDesc = desc.includes('rain') || desc.includes('drizzle') || desc.includes('sprinkle');
  if (!isRainId && !isRainDesc) return null;
  // Let snow animation handle mixed snow-only descriptors if somehow matched
  if (desc.includes('snow') && !desc.includes('rain')) return null;

  let intensity = 'medium';
  if (
    id === 503 || id === 504 ||
    desc.includes('very heavy') || desc.includes('extreme')
  ) {
    intensity = 'extreme';
  } else if (
    id === 302 || id === 312 || id === 314 || id === 502 || id === 522 || id === 202 || id === 232 ||
    desc.includes('heavy intensity') || desc.includes('heavy rain') || desc.includes('heavy drizzle')
  ) {
    intensity = 'heavy';
  } else if (
    id === 300 || id === 301 || id === 310 || id === 311 || id === 313 || id === 321 ||
    id === 500 || id === 520 || id === 200 || id === 230 ||
    desc.includes('light') || desc.includes('drizzle') || desc.includes('sprinkle')
  ) {
    intensity = 'light';
  }

  return {
    intensity,
    key: `rain:${intensity}`
  };
}

// Shared RAF loop registry for mini-canvas rain cells (auto-prunes detached DOM nodes)
const _rainCellCanvasControllers = new Set();
let _rainCellRafId = null;
let _rainCellLastFrameTime = 0;

function _tickRainCellCanvases(now) {
  if (_rainCellCanvasControllers.size === 0) {
    _rainCellRafId = null;
    return;
  }

  const dtSec = _rainCellLastFrameTime
    ? Math.min(0.05, Math.max(0.004, (now - _rainCellLastFrameTime) / 1000))
    : 0.016;
  _rainCellLastFrameTime = now;

  if (!document.hidden) {
    for (const ctrl of Array.from(_rainCellCanvasControllers)) {
      if (!ctrl.el.isConnected || !ctrl.canvas.isConnected) {
        if (ctrl.resizeObserver) ctrl.resizeObserver.disconnect();
        _rainCellCanvasControllers.delete(ctrl);
        continue;
      }
      ctrl.stepAndDraw(dtSec);
    }
  }

  if (_rainCellCanvasControllers.size > 0) {
    _rainCellRafId = requestAnimationFrame(_tickRainCellCanvases);
  } else {
    _rainCellRafId = null;
  }
}

function _ensureRainCanvasLoop() {
  if (_rainCellRafId === null && _rainCellCanvasControllers.size > 0) {
    _rainCellLastFrameTime = performance.now();
    _rainCellRafId = requestAnimationFrame(_tickRainCellCanvases);
  }
}

export function clearRainWeatherCell(el) {
  if (!el) return;
  for (const ctrl of Array.from(_rainCellCanvasControllers)) {
    if (ctrl.el === el) {
      if (ctrl.resizeObserver) ctrl.resizeObserver.disconnect();
      _rainCellCanvasControllers.delete(ctrl);
    }
  }
  el.classList.remove(
    'rain-weather-cell',
    'rain-cell-light',
    'rain-cell-medium',
    'rain-cell-heavy',
    'rain-cell-extreme'
  );
  delete el.dataset.rainStateKey;
  el.querySelectorAll('.rain-cell-canvas').forEach(node => node.remove());
}

// Blend two "r, g, b" strings by degree t (0.0 = base, 1.0 = target) for JCV rain brightness control
function blendRgbStrings(baseRgbStr, targetRgbStr, degree) {
  const t = Math.max(0, Math.min(1, Number(degree) || 0));
  if (t <= 0) return baseRgbStr;
  const base = baseRgbStr.split(',').map(n => parseFloat(n.trim()) || 0);
  const target = targetRgbStr.split(',').map(n => parseFloat(n.trim()) || 0);
  return [0, 1, 2]
    .map(i => Math.round(base[i] + (target[i] - base[i]) * t))
    .join(', ');
}

// Real-physics mini-canvas rain controller:
// slanted streaks + bottom splash ripples + rising wet-glass beads/rivulets & spray mist
function initRainCellCanvas(el, rainState, span, variant, isMobile) {
  const { intensity } = rainState;
  const isMixed = el.classList.contains('rain-and-snow-cell');
  const lightBrightness = isMobile ? RAIN_CELL_LIGHT_BRIGHTNESS_MOBILE : RAIN_CELL_LIGHT_BRIGHTNESS_DESKTOP;
  const mixedBrightness = isMobile ? RAIN_AND_SNOW_RAIN_BRIGHTNESS_MOBILE : RAIN_AND_SNOW_RAIN_BRIGHTNESS_DESKTOP;
  const brightnessDegree = isMixed
    ? (intensity === 'light' ? Math.max(lightBrightness, mixedBrightness) : mixedBrightness)
    : (intensity === 'light' ? lightBrightness : 0);
  const streakColorRgb = blendRgbStrings(RAIN_CELL_STREAK_COLOR_RGB, RAIN_CELL_BRIGHT_TARGET_RGB, brightnessDegree);
  const splashColorRgb = blendRgbStrings(RAIN_CELL_SPLASH_COLOR_RGB, RAIN_CELL_BRIGHT_TARGET_RGB, brightnessDegree);
  const streakMidStop = brightnessDegree > 0 ? Math.max(0.35, 0.7 - brightnessDegree * 0.35) : 0.7;
  const streakMidAlphaScale = brightnessDegree > 0 ? Math.min(0.95, 0.72 + brightnessDegree * 0.2) : 0.72;
  const canvas = document.createElement('canvas');
  canvas.className = 'rain-cell-canvas';
  el.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const countBase = intensity === 'light'
    ? (isMobile ? RAIN_CELL_LIGHT_COUNT_MOBILE : RAIN_CELL_LIGHT_COUNT_DESKTOP)
    : intensity === 'heavy'
      ? (isMobile ? RAIN_CELL_HEAVY_COUNT_MOBILE : RAIN_CELL_HEAVY_COUNT_DESKTOP)
      : intensity === 'extreme'
        ? (isMobile ? RAIN_CELL_EXTREME_COUNT_MOBILE : RAIN_CELL_EXTREME_COUNT_DESKTOP)
        : (isMobile ? RAIN_CELL_MEDIUM_COUNT_MOBILE : RAIN_CELL_MEDIUM_COUNT_DESKTOP);

  const variantScale = variant === 'hourly' ? RAIN_CELL_HOURLY_COUNT_SCALE : 1;
  const dropCount = Math.max(6, Math.min(240, Math.round(countBase * Math.max(1, span) * variantScale)));
  const lenBase = (isMobile ? RAIN_CELL_STREAK_LEN_MOBILE : RAIN_CELL_STREAK_LEN_DESKTOP)[intensity] || 14;
  const widthBase = (isMobile ? RAIN_CELL_STREAK_WIDTH_MOBILE : RAIN_CELL_STREAK_WIDTH_DESKTOP)[intensity] || 1.15;
  const speedBase = (isMobile ? RAIN_CELL_SPEED_MOBILE : RAIN_CELL_SPEED_DESKTOP)[intensity] || 285;
  const angleRad = ((RAIN_CELL_WIND_ANGLE_DEG[intensity] || 11) * Math.PI) / 180;
  const sinA = Math.sin(angleRad);
  const cosA = Math.cos(angleRad);
  const opMin = RAIN_CELL_OPACITY_MIN[intensity] ?? 0.3;
  const opMax = RAIN_CELL_OPACITY_MAX[intensity] ?? 0.78;
  const splashChance = RAIN_CELL_SPLASH_CHANCE[intensity] ?? 0.7;
  const splashMax = Math.round((RAIN_CELL_SPLASH_MAX_ACTIVE[intensity] ?? 16) * Math.max(1, span));
  const glassDropCount = Math.round(((isMobile ? RAIN_CELL_GLASS_DROPS_MOBILE : RAIN_CELL_GLASS_DROPS_DESKTOP)[intensity] || 0) * Math.max(1, span) * variantScale);
  const mistAlpha = RAIN_CELL_BOTTOM_MIST_ALPHA[intensity] ?? 0.2;
  const mistHeightPct = parseFloat(RAIN_CELL_BOTTOM_MIST_HEIGHT[intensity] || '18') / 100;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let drops = [];
  let splashes = [];
  let glassDrops = [];
  let mistPhase = Math.random() * Math.PI * 2;

  function createDrop(randomY = false) {
    const depth = Math.random(); // 0 = far/dim/short/slow, 1 = near/bright/long/fast
    const speed = speedBase * (0.68 + depth * 0.64);
    const len = lenBase * (0.55 + depth * 0.85);
    const padX = Math.max(20, height * sinA + 20);
    return {
      x: Math.random() * (Math.max(1, width) + padX) - padX * 0.4,
      y: randomY ? Math.random() * Math.max(1, height) : -len - Math.random() * height * 0.35,
      len,
      w: Math.max(0.55, widthBase * (0.55 + depth * 0.7)),
      speed,
      opacity: opMin + depth * (opMax - opMin),
      depth
    };
  }

  function createGlassDrop(randomY = false) {
    const r = (1.1 + Math.random() * (intensity === 'extreme' ? 2.5 : 1.7)) * (isMobile ? 0.8 : 1);
    const trickling = Math.random() < (intensity === 'extreme' ? 0.55 : intensity === 'heavy' ? 0.38 : 0.2);
    return {
      x: Math.random() * Math.max(1, width),
      y: randomY ? Math.random() * Math.max(1, height) : Math.random() * Math.max(1, height * 0.35),
      r,
      vy: trickling ? (8 + Math.random() * (intensity === 'extreme' ? 26 : 16)) : 0,
      trailLen: trickling ? (r * 3 + Math.random() * (intensity === 'extreme' ? 22 : 12)) : 0,
      alpha: 0.22 + Math.random() * 0.32,
      wobblePhase: Math.random() * Math.PI * 2,
      life: 0,
      maxLife: trickling ? (3 + Math.random() * 5) : (4 + Math.random() * 7),
      pauseTimer: trickling ? Math.random() * 1.8 : 0
    };
  }

  function spawnSplash(x, depth) {
    if (!RAIN_CELL_SPLASH_ENABLED || splashes.length >= splashMax) return;
    if (Math.random() > splashChance) return;
    const sx = Math.max(2, Math.min(width - 2, x));
    splashes.push({
      x: sx,
      y: height - 1,
      rx: 1.5 + depth * 1.5,
      maxRx: (intensity === 'extreme' ? 11 : intensity === 'heavy' ? 8.5 : 6) * (0.65 + depth * 0.55),
      life: 0,
      maxLife: 0.24 + Math.random() * 0.16,
      alpha: (intensity === 'extreme' ? 0.7 : 0.5) * (0.6 + depth * 0.4),
      pips: intensity === 'light' ? 1 : (intensity === 'medium' ? 2 : 3)
    });
  }

  function resize() {
    const rect = el.getBoundingClientRect();
    const newW = Math.max(0, Math.round(rect.width));
    const newH = Math.max(0, Math.round(rect.height));
    if (newW <= 0 || newH <= 0) return;
    if (newW === width && newH === height) return;

    const oldW = width;
    const oldH = height;
    width = newW;
    height = newH;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (drops.length === 0) {
      for (let i = 0; i < dropCount; i++) drops.push(createDrop(true));
      for (let i = 0; i < glassDropCount; i++) glassDrops.push(createGlassDrop(true));
    } else {
      const xScale = oldW > 0 ? newW / oldW : 1;
      const yScale = oldH > 0 ? newH / oldH : 1;
      for (const d of drops) { d.x *= xScale; d.y *= yScale; }
      for (const g of glassDrops) { g.x *= xScale; g.y *= yScale; }
    }
  }

  function stepAndDraw(dtSec) {
    if (width <= 0 || height <= 0) {
      resize();
      if (width <= 0 || height <= 0) return;
    }

    ctx.clearRect(0, 0, width, height);
    mistPhase += dtSec * (intensity === 'extreme' ? 2.4 : intensity === 'heavy' ? 1.5 : 0.8);

    // 1. Subtle rising bottom spray mist (grows stronger with category)
    if (mistAlpha > 0.01) {
      const pulse = 0.88 + Math.sin(mistPhase) * 0.12;
      const mh = height * mistHeightPct;
      const grad = ctx.createLinearGradient(0, height, 0, height - mh);
      grad.addColorStop(0, `rgba(${splashColorRgb}, ${(mistAlpha * pulse).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${splashColorRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, height - mh, width, mh);
    }

    // 2. Heavy/Extreme driving rain sheet wash (JCV-controlled; 0 keeps the dark/black background matching snow cells)
    if (intensity === 'heavy' || intensity === 'extreme') {
      const veilBase = intensity === 'extreme'
        ? (isMobile ? RAIN_CELL_VEIL_ALPHA_EXTREME_MOBILE : RAIN_CELL_VEIL_ALPHA_EXTREME_DESKTOP)
        : (isMobile ? RAIN_CELL_VEIL_ALPHA_HEAVY_MOBILE : RAIN_CELL_VEIL_ALPHA_HEAVY_DESKTOP);
      if (veilBase > 0.001) {
        const veilAlpha = veilBase * (0.85 + Math.sin(mistPhase * 1.4) * 0.15);
        ctx.fillStyle = `rgba(170, 206, 232, ${veilAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, width, height);
      }
    }

    // 3. Slanted falling rain streaks
    ctx.lineCap = 'round';
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.x += d.speed * sinA * dtSec;
      d.y += d.speed * cosA * dtSec;

      const tailX = d.x - d.len * sinA;
      const tailY = d.y - d.len * cosA;

      const sg = ctx.createLinearGradient(tailX, tailY, d.x, d.y);
      sg.addColorStop(0, `rgba(${streakColorRgb}, 0)`);
      sg.addColorStop(streakMidStop, `rgba(${streakColorRgb}, ${(d.opacity * streakMidAlphaScale).toFixed(3)})`);
      sg.addColorStop(1, `rgba(${streakColorRgb}, ${d.opacity.toFixed(3)})`);

      ctx.strokeStyle = sg;
      ctx.lineWidth = d.w;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(d.x, d.y);
      ctx.stroke();

      if (d.y >= height) {
        spawnSplash(d.x, d.depth);
        drops[i] = createDrop(false);
      } else if (d.x > width + d.len + 24) {
        drops[i] = createDrop(false);
      }
    }

    // 4. Bottom-edge splash crowns & expanding ripples
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.life += dtSec;
      if (s.life >= s.maxLife) {
        splashes.splice(i, 1);
        continue;
      }
      const t = s.life / s.maxLife;
      const inv = 1 - t;
      const rx = s.rx + (s.maxRx - s.rx) * t;
      const ry = Math.max(0.7, rx * 0.24);

      ctx.globalAlpha = s.alpha * inv;
      ctx.strokeStyle = `rgba(${splashColorRgb}, 0.9)`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Tiny upward ballistic crown droplets
      const bounceH = (intensity === 'extreme' ? 9 : intensity === 'heavy' ? 6.5 : 4.2) * Math.sin(t * Math.PI);
      ctx.fillStyle = `rgba(${splashColorRgb}, 0.92)`;
      for (let p = 0; p < s.pips; p++) {
        const dir = s.pips === 1 ? 0 : (p / (s.pips - 1) - 0.5) * 2;
        const px = s.x + dir * (rx * 0.85);
        const py = s.y - bounceH * (p === 1 ? 1.15 : 0.82);
        ctx.beginPath();
        ctx.arc(px, py, 0.75 + inv * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 5. Wet-glass clinging droplets & slow trickling rivulets (higher categories)
    for (let i = 0; i < glassDrops.length; i++) {
      const g = glassDrops[i];
      g.life += dtSec;
      if (g.vy > 0) {
        if (g.pauseTimer > 0) {
          g.pauseTimer -= dtSec;
        } else {
          g.y += g.vy * dtSec;
          g.wobblePhase += dtSec * 3.2;
          g.x += Math.sin(g.wobblePhase) * 0.14;
          if (Math.random() < dtSec * 0.45) g.pauseTimer = 0.25 + Math.random() * 0.6;
        }
      }

      const fadeIn = Math.min(1, g.life / 0.45);
      const fadeOut = Math.min(1, Math.max(0, (g.maxLife - g.life) / 0.7));
      const a = g.alpha * fadeIn * fadeOut;

      if (a > 0.01) {
        if (g.trailLen > 0) {
          const tg = ctx.createLinearGradient(g.x, g.y - g.trailLen, g.x, g.y);
          tg.addColorStop(0, `rgba(210, 236, 255, 0)`);
          tg.addColorStop(1, `rgba(210, 236, 255, ${(a * 0.55).toFixed(3)})`);
          ctx.strokeStyle = tg;
          ctx.lineWidth = Math.max(0.8, g.r * 0.72);
          ctx.beginPath();
          ctx.moveTo(g.x, Math.max(0, g.y - g.trailLen));
          ctx.lineTo(g.x, g.y);
          ctx.stroke();
        }

        // Translucent wet bead body
        ctx.fillStyle = `rgba(210, 235, 255, ${(a * 0.48).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fill();

        // Crisp upper-left specular glint
        ctx.fillStyle = `rgba(255, 255, 255, ${(Math.min(1, a * 1.45)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(g.x - g.r * 0.32, g.y - g.r * 0.32, Math.max(0.45, g.r * 0.3), 0, Math.PI * 2);
        ctx.fill();
      }

      if (g.life >= g.maxLife || g.y > height + g.r + 6) {
        glassDrops[i] = createGlassDrop(false);
      }
    }
  }

  resize();
  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(el);
  }

  const controller = { el, canvas, resizeObserver, stepAndDraw };
  _rainCellCanvasControllers.add(controller);
  _ensureRainCanvasLoop();
}

// Render animated falling rain + splash ripples + wet-glass condensation inside a weather cell
export function applyRainWeatherCell(el, rainState, span = 1, variant = 'forecast', options = {}) {
  if (!el || !rainState) return;
  const isMobile = window.innerWidth <= 767;
  const { intensity, key } = rainState;
  const targetKey = `canvas:${key}:${span}:${variant}:${isMobile ? 'm' : 'd'}`;

  if (el.dataset.rainStateKey === targetKey && el.querySelector('.rain-cell-canvas')) {
    return;
  }

  if (!options.preserveSnow) {
    clearSnowWeatherCell(el);
  }
  if (!options.preserveMixed) {
    el.classList.remove('rain-and-snow-cell');
    delete el.dataset.mixedStateKey;
  }
  if (typeof clearFreezingRainWeatherCell === 'function') {
    clearFreezingRainWeatherCell(el);
  }
  clearRainWeatherCell(el);
  el.dataset.rainStateKey = targetKey;
  el.classList.add('rain-weather-cell', `rain-cell-${intensity}`);

  // Disable side-scrolling photo background for animated rain cells (matches snow cell look)
  el.style.backgroundImage = 'none';
  el.style.setProperty('animation', 'none', 'important');
  el.style.removeProperty('animation-delay');

  initRainCellCanvas(el, rainState, span, variant, isMobile);
}

// Console / DevTools demo toggle: window.toggleRainCellsDemo() | (true) | (false)
window.toggleRainCellsDemo = (force) => {
  state.TEST_RAIN_CELLS_SHOW_ALL_FOUR = typeof force === 'boolean' ? force : !state.TEST_RAIN_CELLS_SHOW_ALL_FOUR;
  if (typeof state.lastWeatherData !== 'undefined' && state.lastWeatherData) {
    updateForecastImages(state.lastWeatherData);
  }
  console.log(
    `🌧️ Rain cells demo preview: ${state.TEST_RAIN_CELLS_SHOW_ALL_FOUR ? 'ON (Light / Moderate / Heavy / Very Heavy)' : 'OFF (live weather)'}`
  );
  return state.TEST_RAIN_CELLS_SHOW_ALL_FOUR;
};
