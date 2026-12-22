// =============================================================================
// starfield/starfield.js
// Night-sky starfield canvas, meteors and test helpers.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { forceStars } from '../core/settings.js';
import { METEOR_SHOWER_BANNER_COLOR_DESKTOP, METEOR_SHOWER_BANNER_COLOR_MOBILE, METEOR_SHOWER_OCCURRENCE_MULTIPLIER_DESKTOP, METEOR_SHOWER_OCCURRENCE_MULTIPLIER_MOBILE, STARFIELD_CENTER_X_DESKTOP, STARFIELD_CENTER_X_MOBILE, STARFIELD_CENTER_Y_DESKTOP, STARFIELD_CENTER_Y_MOBILE, STARFIELD_CIRCLE_DIAMETER_DESKTOP, STARFIELD_CIRCLE_DIAMETER_MOBILE, STARFIELD_COLOR_PERCENT_CURRENT_TEMP_DESKTOP, STARFIELD_COLOR_PERCENT_CURRENT_TEMP_MOBILE, STARFIELD_COLOR_PERCENT_MINUS10_TEMP_DESKTOP, STARFIELD_COLOR_PERCENT_MINUS10_TEMP_MOBILE, STARFIELD_COLOR_PERCENT_PLUS10_TEMP_DESKTOP, STARFIELD_COLOR_PERCENT_PLUS10_TEMP_MOBILE, STARFIELD_CONTAINER_HEIGHT_DESKTOP, STARFIELD_CONTAINER_HEIGHT_MOBILE, STARFIELD_CONTAINER_TOP_DESKTOP, STARFIELD_CONTAINER_TOP_MOBILE, STARFIELD_COUNT_VARIANCE_DESKTOP, STARFIELD_COUNT_VARIANCE_MOBILE, STARFIELD_DIAL_MASK_PERCENT_DESKTOP, STARFIELD_DIAL_MASK_PERCENT_MOBILE, STARFIELD_DOPPLER_MASK_PERCENT_DESKTOP, STARFIELD_DOPPLER_MASK_PERCENT_MOBILE, STARFIELD_FADE_WINDOW_MINUTES, STARFIELD_FLARE_DURATION_S_DESKTOP, STARFIELD_FLARE_DURATION_S_MOBILE, STARFIELD_FLARE_INTERVAL_MAX_S_DESKTOP, STARFIELD_FLARE_INTERVAL_MAX_S_MOBILE, STARFIELD_FLARE_INTERVAL_MIN_S_DESKTOP, STARFIELD_FLARE_INTERVAL_MIN_S_MOBILE, STARFIELD_FLARE_SIZE_MULT_DESKTOP, STARFIELD_FLARE_SIZE_MULT_MOBILE, STARFIELD_MASK_END_DESKTOP, STARFIELD_MASK_END_MOBILE, STARFIELD_MASK_START_DESKTOP, STARFIELD_MASK_START_MOBILE, STARFIELD_MASK_WEATHER_CIRCLES, STARFIELD_METEOR_ANGLE_MAX_DEG_DESKTOP, STARFIELD_METEOR_ANGLE_MAX_DEG_MOBILE, STARFIELD_METEOR_ANGLE_MIN_DEG_DESKTOP, STARFIELD_METEOR_ANGLE_MIN_DEG_MOBILE, STARFIELD_METEOR_INTERVAL_MAX_S_DESKTOP, STARFIELD_METEOR_INTERVAL_MAX_S_MOBILE, STARFIELD_METEOR_INTERVAL_MIN_S_DESKTOP, STARFIELD_METEOR_INTERVAL_MIN_S_MOBILE, STARFIELD_METEOR_LENGTH_DESKTOP, STARFIELD_METEOR_LENGTH_MOBILE, STARFIELD_METEOR_SPEED_DESKTOP, STARFIELD_METEOR_SPEED_MOBILE, STARFIELD_OUT_OF_FOCUS_BLUR_DESKTOP, STARFIELD_OUT_OF_FOCUS_BLUR_MOBILE, STARFIELD_OUT_OF_FOCUS_RATIO_DESKTOP, STARFIELD_OUT_OF_FOCUS_RATIO_MOBILE, STARFIELD_ROTATION_DIRECTION_DESKTOP, STARFIELD_ROTATION_DIRECTION_MOBILE, STARFIELD_ROTATION_SPEED_S_DESKTOP, STARFIELD_ROTATION_SPEED_S_MOBILE, STARFIELD_STAR_COUNT_DESKTOP, STARFIELD_STAR_COUNT_MOBILE, STARFIELD_STAR_MAX_SIZE_DESKTOP, STARFIELD_STAR_MAX_SIZE_MOBILE, STARFIELD_STAR_MIN_SIZE_DESKTOP, STARFIELD_STAR_MIN_SIZE_MOBILE, STARFIELD_TOP_CUTOFF_DESKTOP, STARFIELD_TOP_CUTOFF_MOBILE, STARFIELD_TWINKLE_COMMONNESS_DESKTOP, STARFIELD_TWINKLE_COMMONNESS_MOBILE, STARFIELD_TWINKLE_DURATION_S_DESKTOP, STARFIELD_TWINKLE_DURATION_S_MOBILE, STARFIELD_TWINKLE_INTENSITY_DESKTOP, STARFIELD_TWINKLE_INTENSITY_MOBILE, STARFIELD_TWINKLE_RANDOMNESS_DESKTOP, STARFIELD_TWINKLE_RANDOMNESS_MOBILE, STARFIELD_Z_INDEX_DESKTOP, STARFIELD_Z_INDEX_MOBILE } from './starfield-config.js';
import { tempToColor } from '../ui/temp-colors.js';
import { checkMeteorShowerConditions } from '../space-weather/meteor-shower.js';
import { updateAlerts } from '../alerts/update-alerts.js';

// Helper: Parse hsl(H, S%, L%) into [r, g, b] array
function parseHslToRgb(hslStr) {
  if (!hslStr || typeof hslStr !== 'string') return [255, 255, 255];
  const match = hslStr.match(/hsl\s*\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/i);
  if (!match) return [255, 255, 255];
  const h = parseFloat(match[1]) / 360;
  const s = parseFloat(match[2]) / 100;
  const l = parseFloat(match[3]) / 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function getStarfieldTempColors(wData) {
  const data = wData || state.lastWeatherData || window.lastWeatherData;
  const currTemp = (typeof data?.current?.temp === 'number') ? data.current.temp : 72;
  const colorCurrHsl = (typeof tempToColor === 'function' ? tempToColor(currTemp) : null) || 'hsl(45, 100%, 50%)';
  const colorPlus10Hsl = (typeof tempToColor === 'function' ? tempToColor(currTemp + 10) : null) || 'hsl(30, 100%, 50%)';
  const colorMinus10Hsl = (typeof tempToColor === 'function' ? tempToColor(currTemp - 10) : null) || 'hsl(80, 90%, 40%)';

  return {
    currTemp,
    rgbCurr: parseHslToRgb(colorCurrHsl),
    rgbPlus10: parseHslToRgb(colorPlus10Hsl),
    rgbMinus10: parseHslToRgb(colorMinus10Hsl)
  };
}

export function refreshStarfieldTempColors(data) {
  if (!state.starFieldStars || state.starFieldStars.length === 0) return;
  const { rgbCurr, rgbPlus10, rgbMinus10 } = getStarfieldTempColors(data);
  state.starFieldStars.forEach(star => {
    if (star.colorType === 'curr') {
      star.rgb = rgbCurr;
    } else if (star.colorType === 'plus10') {
      star.rgb = rgbPlus10;
    } else if (star.colorType === 'minus10') {
      star.rgb = rgbMinus10;
    }
  });
}

function generateStarFieldData() {
  const isPhone = window.innerWidth < 768;
  const baseCount = isPhone ? STARFIELD_STAR_COUNT_MOBILE : STARFIELD_STAR_COUNT_DESKTOP;
  const variance = isPhone ? STARFIELD_COUNT_VARIANCE_MOBILE : STARFIELD_COUNT_VARIANCE_DESKTOP;
  const count = Math.max(10, Math.round(baseCount * (1 + (Math.random() * 2 - 1) * variance)));

  const minSize = isPhone ? STARFIELD_STAR_MIN_SIZE_MOBILE : STARFIELD_STAR_MIN_SIZE_DESKTOP;
  const maxSize = isPhone ? STARFIELD_STAR_MAX_SIZE_MOBILE : STARFIELD_STAR_MAX_SIZE_DESKTOP;
  const oofRatio = isPhone ? STARFIELD_OUT_OF_FOCUS_RATIO_MOBILE : STARFIELD_OUT_OF_FOCUS_RATIO_DESKTOP;
  const maxBlur = isPhone ? STARFIELD_OUT_OF_FOCUS_BLUR_MOBILE : STARFIELD_OUT_OF_FOCUS_BLUR_DESKTOP;

  // Temperature colors and percentage distribution
  const { rgbCurr, rgbPlus10, rgbMinus10 } = getStarfieldTempColors();
  const pctCurr = isPhone ? STARFIELD_COLOR_PERCENT_CURRENT_TEMP_MOBILE : STARFIELD_COLOR_PERCENT_CURRENT_TEMP_DESKTOP;
  const pctPlus10 = isPhone ? STARFIELD_COLOR_PERCENT_PLUS10_TEMP_MOBILE : STARFIELD_COLOR_PERCENT_PLUS10_TEMP_DESKTOP;
  const pctMinus10 = isPhone ? STARFIELD_COLOR_PERCENT_MINUS10_TEMP_MOBILE : STARFIELD_COLOR_PERCENT_MINUS10_TEMP_DESKTOP;

  const numCurr = Math.round(count * (pctCurr / 100));
  const numPlus10 = Math.round(count * (pctPlus10 / 100));
  const numMinus10 = Math.round(count * (pctMinus10 / 100));

  const colorAssignments = [];
  for (let i = 0; i < numCurr; i++) colorAssignments.push('curr');
  for (let i = 0; i < numPlus10; i++) colorAssignments.push('plus10');
  for (let i = 0; i < numMinus10; i++) colorAssignments.push('minus10');
  while (colorAssignments.length < count) colorAssignments.push('natural');

  // Shuffle distribution array so temperature stars are evenly dispersed throughout the night sky
  for (let i = colorAssignments.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [colorAssignments[i], colorAssignments[j]] = [colorAssignments[j], colorAssignments[i]];
  }

  const stars = [];
  for (let i = 0; i < count; i++) {
    // Uniform random distribution inside circle:
    const theta = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random());
    const normX = r * Math.cos(theta); // Normalized: -1 to +1
    const normY = r * Math.sin(theta); // Normalized: -1 to +1

    // Size distribution: power curve so faint pinpoints dominate with occasional bright stars
    const sizeFactor = Math.pow(Math.random(), 2.0);
    const size = minSize + sizeFactor * (maxSize - minSize);

    // Opacity / Brightness variation
    const alpha = 0.35 + Math.random() * 0.65;

    const colorType = colorAssignments[i] || 'natural';
    let rgb = [255, 255, 255]; // Pure white (default)

    if (colorType === 'curr') {
      rgb = rgbCurr;
    } else if (colorType === 'plus10') {
      rgb = rgbPlus10;
    } else if (colorType === 'minus10') {
      rgb = rgbMinus10;
    } else {
      const randNatural = Math.random();
      if (randNatural < 0.20) {
        rgb = [205, 225, 255]; // Subtle celestial blue
      } else if (randNatural < 0.40) {
        rgb = [255, 242, 215]; // Subtle warm amber
      }
    }

    const isOutOfFocus = Math.random() < oofRatio;
    const blur = isOutOfFocus ? (1.5 + Math.random() * (maxBlur - 1.5)) : 0;

    stars.push({
      normX,
      normY,
      size,
      alpha,
      rgb,
      colorType,
      isOutOfFocus,
      blur,
      twinkle: null
    });
  }

  state.starFieldStars = stars;
}

function scheduleNextTwinkle(nowSec) {
  const isPhone = window.innerWidth < 768;
  const baseCommonness = isPhone ? STARFIELD_TWINKLE_COMMONNESS_MOBILE : STARFIELD_TWINKLE_COMMONNESS_DESKTOP;
  const commonness = Math.max(0.05, typeof window !== 'undefined' && window.STARFIELD_TWINKLE_COMMONNESS_OVERRIDE !== undefined ? window.STARFIELD_TWINKLE_COMMONNESS_OVERRIDE : baseCommonness);
  const baseRandomness = isPhone ? STARFIELD_TWINKLE_RANDOMNESS_MOBILE : STARFIELD_TWINKLE_RANDOMNESS_DESKTOP;
  const randomness = Math.max(0, Math.min(1, typeof window !== 'undefined' && window.STARFIELD_TWINKLE_RANDOMNESS_OVERRIDE !== undefined ? window.STARFIELD_TWINKLE_RANDOMNESS_OVERRIDE : baseRandomness));

  // Base interval in seconds between twinkles:
  // At commonness = 1.0, average lull is ~3.5s.
  // At commonness = 2.0, average lull is ~1.75s.
  // At commonness = 0.5, average lull is ~7.0s.
  const baseInterval = 3.5 / commonness;

  // Poisson process exponential distribution for natural sporadic timing
  // -ln(U) has mean = 1.0, generating realistic clustered and spaced intervals
  const u = Math.max(0.0001, Math.random());
  const poissonInterval = -Math.log(u) * baseInterval;

  // Blend between clockwork regular (randomness = 0) and pure Poisson (randomness = 1)
  const actualInterval = Math.max(0.25, (1 - randomness) * baseInterval + randomness * poissonInterval);
  state.nextTwinkleTime = nowSec + actualInterval;
}

function scheduleNextFlare(nowSec) {
  const isPhone = window.innerWidth < 768;
  const minS = isPhone ? STARFIELD_FLARE_INTERVAL_MIN_S_MOBILE : STARFIELD_FLARE_INTERVAL_MIN_S_DESKTOP;
  const maxS = isPhone ? STARFIELD_FLARE_INTERVAL_MAX_S_MOBILE : STARFIELD_FLARE_INTERVAL_MAX_S_DESKTOP;
  state.nextFlareTime = nowSec + minS + Math.random() * (maxS - minS);
}

function scheduleNextMeteor(nowSec) {
  const isPhone = window.innerWidth < 768;
  let minS = isPhone ? STARFIELD_METEOR_INTERVAL_MIN_S_MOBILE : STARFIELD_METEOR_INTERVAL_MIN_S_DESKTOP;
  let maxS = isPhone ? STARFIELD_METEOR_INTERVAL_MAX_S_MOBILE : STARFIELD_METEOR_INTERVAL_MAX_S_DESKTOP;
  if (state.isMeteorShowerOccurring) {
    const mult = isPhone ? METEOR_SHOWER_OCCURRENCE_MULTIPLIER_MOBILE : METEOR_SHOWER_OCCURRENCE_MULTIPLIER_DESKTOP;
    minS = Math.max(0.2, minS / mult);
    maxS = Math.max(0.6, maxS / mult);
  }
  state.nextMeteorTime = nowSec + minS + Math.random() * (maxS - minS);
}

export function setMeteorShowerOccurring(active) {
  if (state.isMeteorShowerOccurring !== active) {
    state.isMeteorShowerOccurring = active;
    if (active) {
      state.nextMeteorTime = (performance.now() / 1000) + 0.3; // Trigger streak almost immediately!
    }
  }
}

function getCanvasRotationAngle(canvas) {
  if (!canvas) return 0;
  const style = window.getComputedStyle(canvas);
  const transform = style.transform || style.webkitTransform;
  if (!transform || transform === 'none') return 0;
  const match = transform.match(/^matrix\(([^)]+)\)$/);
  if (match) {
    const values = match[1].split(',').map(parseFloat);
    return Math.atan2(values[1], values[0]);
  }
  const match3d = transform.match(/^matrix3d\(([^)]+)\)$/);
  if (match3d) {
    const values = match3d[1].split(',').map(parseFloat);
    return Math.atan2(values[1], values[0]);
  }
  return 0;
}

function createMeteor(canvas, isPhone, nowSec, forcedDuration) {
  const dVw = parseFloat(isPhone ? STARFIELD_CIRCLE_DIAMETER_MOBILE : STARFIELD_CIRCLE_DIAMETER_DESKTOP) || 100;
  const diameterPx = Math.round((dVw / 100) * window.innerWidth);
  const radius = diameterPx / 2;
  const cx = radius;
  const cy = radius;

  // 1. Determine screen-space angle within lower 180° (0° is right, 90° is straight down, 180° is left)
  const minDeg = isPhone ? STARFIELD_METEOR_ANGLE_MIN_DEG_MOBILE : STARFIELD_METEOR_ANGLE_MIN_DEG_DESKTOP;
  const maxDeg = isPhone ? STARFIELD_METEOR_ANGLE_MAX_DEG_MOBILE : STARFIELD_METEOR_ANGLE_MAX_DEG_DESKTOP;
  const screenAngleDeg = minDeg + Math.random() * (maxDeg - minDeg);
  const screenAngleRad = screenAngleDeg * (Math.PI / 180);

  // 2. Counter-rotate to get canvas-local angle so visual motion on screen is always downward within the lower 180°
  const rotAngle = getCanvasRotationAngle(canvas);
  const localAngle = screenAngleRad - rotAngle;

  // 3. Screen-relative start position in the upper sky
  // Biased horizontally opposite the travel direction so the meteor streaks gracefully across the visible sky
  const isHeadingRight = screenAngleDeg < 90;
  const screenRelX = isHeadingRight
    ? (-0.55 + Math.random() * 0.75) * radius  // Starts left/center, streaks downward-right
    : (-0.20 + Math.random() * 0.75) * radius; // Starts right/center, streaks downward-left
  const screenRelY = -radius * (0.15 + Math.random() * 0.45); // -0.60 to -0.15 radius (upper sky)

  // 4. Transform screen-relative start position into canvas-local coordinates
  const localX = screenRelX * Math.cos(rotAngle) + screenRelY * Math.sin(rotAngle);
  const localY = -screenRelX * Math.sin(rotAngle) + screenRelY * Math.cos(rotAngle);
  const startX = cx + localX;
  const startY = cy + localY;

  const speed = isPhone ? STARFIELD_METEOR_SPEED_MOBILE : STARFIELD_METEOR_SPEED_DESKTOP;
  const length = isPhone ? STARFIELD_METEOR_LENGTH_MOBILE : STARFIELD_METEOR_LENGTH_DESKTOP;
  const duration = forcedDuration || (0.5 + Math.random() * 0.4);

  return {
    x: startX,
    y: startY,
    angle: localAngle,
    speed,
    length,
    startTime: nowSec,
    duration
  };
}

let cachedStarfieldMaskDials = [];
let lastStarfieldMaskDialsTime = 0;

function getStarfieldMaskDials() {
  const now = performance.now();
  if (cachedStarfieldMaskDials.length > 0 && (now - lastStarfieldMaskDialsTime < 400)) {
    return cachedStarfieldMaskDials;
  }
  lastStarfieldMaskDialsTime = now;

  const isPhone = window.innerWidth < 768;
  const dialMaskPercent = isPhone ? STARFIELD_DIAL_MASK_PERCENT_MOBILE : STARFIELD_DIAL_MASK_PERCENT_DESKTOP;
  const dopplerMaskPercent = isPhone ? STARFIELD_DOPPLER_MASK_PERCENT_MOBILE : STARFIELD_DOPPLER_MASK_PERCENT_DESKTOP;

  let selector = '.clockGridItem, #analog-clock';
  if (STARFIELD_MASK_WEATHER_CIRCLES) {
    selector += ', #weather-desc-image, #weather-desc-image-left';
  }

  const elements = document.querySelectorAll(selector);
  const dials = [];
  const starfieldCircle = document.getElementById('starfield-circle');
  const circleRect = starfieldCircle ? starfieldCircle.getBoundingClientRect() : null;
  const circleCenterX = circleRect ? (circleRect.left + circleRect.width / 2) : (window.innerWidth / 2);
  const circleCenterY = circleRect ? (circleRect.top + circleRect.height / 2) : 0;

  elements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const isDoppler = el.id === 'weather-desc-image' || el.id === 'weather-desc-image-left';
      const maskPct = isDoppler ? dopplerMaskPercent : dialMaskPercent;
      const radius = (rect.width / 2) * (maskPct / 100);
      dials.push({
        dx: (rect.left + rect.width / 2) - circleCenterX,
        dy: (rect.top + rect.height / 2) - circleCenterY,
        radius: radius
      });
    }
  });

  cachedStarfieldMaskDials = dials;
  return dials;
}

function drawStarfield(timestamp) {
  const canvas = document.getElementById('starfield-canvas');
  if (!canvas) return;

  if (!state.starFieldStars) {
    generateStarFieldData();
  }

  const isPhone = window.innerWidth < 768;
  const diameterStr = isPhone ? STARFIELD_CIRCLE_DIAMETER_MOBILE : STARFIELD_CIRCLE_DIAMETER_DESKTOP;
  const dVw = parseFloat(diameterStr) || 100;
  const diameterPx = Math.round((dVw / 100) * window.innerWidth);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(diameterPx * dpr);
  const targetH = Math.round(diameterPx * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(dpr, dpr);

  const cx = diameterPx / 2;
  const cy = diameterPx / 2;
  const radius = diameterPx / 2;
  const nowSec = (timestamp || performance.now()) / 1000;

  // Flare management
  if (state.STARFIELD_FLARE_ENABLED) {
    if (!state.nextFlareTime) scheduleNextFlare(nowSec);
    if (!state.activeFlare && nowSec >= state.nextFlareTime && state.starFieldStars.length > 0) {
      const starIdx = Math.floor(Math.random() * state.starFieldStars.length);
      const dur = isPhone ? STARFIELD_FLARE_DURATION_S_MOBILE : STARFIELD_FLARE_DURATION_S_DESKTOP;
      const mult = isPhone ? STARFIELD_FLARE_SIZE_MULT_MOBILE : STARFIELD_FLARE_SIZE_MULT_DESKTOP;
      state.activeFlare = {
        starIndex: starIdx,
        startTime: nowSec,
        duration: dur,
        sizeMult: mult
      };
    }
    if (state.activeFlare && nowSec >= state.activeFlare.startTime + state.activeFlare.duration) {
      state.activeFlare = null;
      scheduleNextFlare(nowSec);
    }
  }

  // Meteor management
  if (state.STARFIELD_METEOR_ENABLED) {
    if (!state.nextMeteorTime) scheduleNextMeteor(nowSec);
    if (nowSec >= state.nextMeteorTime) {
      state.activeMeteors.push(createMeteor(canvas, isPhone, nowSec));
      scheduleNextMeteor(nowSec);
    }
    state.activeMeteors = state.activeMeteors.filter(m => nowSec < m.startTime + m.duration);
  }

  // Random "now and then" star twinkle management
  if (state.STARFIELD_TWINKLE_ENABLED && state.starFieldStars.length > 0) {
    if (!state.nextTwinkleTime) scheduleNextTwinkle(nowSec);
    if (nowSec >= state.nextTwinkleTime) {
      // Pick an eligible star that is not currently twinkling or flaring
      const eligible = [];
      for (let i = 0; i < state.starFieldStars.length; i++) {
        if (!state.starFieldStars[i].twinkle && (!state.activeFlare || state.activeFlare.starIndex !== i)) {
          eligible.push(i);
        }
      }
      if (eligible.length > 0) {
        const chosenIdx = eligible[Math.floor(Math.random() * eligible.length)];
        const durBase = isPhone ? STARFIELD_TWINKLE_DURATION_S_MOBILE : STARFIELD_TWINKLE_DURATION_S_DESKTOP;
        const intensity = isPhone ? STARFIELD_TWINKLE_INTENSITY_MOBILE : STARFIELD_TWINKLE_INTENSITY_DESKTOP;
        const dur = durBase * (0.85 + Math.random() * 0.3);

        state.starFieldStars[chosenIdx].twinkle = {
          startTime: nowSec,
          duration: dur,
          intensity: intensity,
          phase: Math.random() * Math.PI * 2
        };
      }
      scheduleNextTwinkle(nowSec);
    }
  }

  // Draw stars
  state.starFieldStars.forEach((star, idx) => {
    const x = cx + star.normX * radius;
    const y = cy + star.normY * radius;
    const [r, g, b] = star.rgb;

    let currentAlpha = star.alpha;
    let currentSize = star.size;

    // Apply organic "now and then" twinkle (crisp scintillation, NO balloon/size pulsing)
    if (star.twinkle) {
      const elapsed = nowSec - star.twinkle.startTime;
      if (elapsed >= star.twinkle.duration) {
        star.twinkle = null;
      } else {
        const progress = elapsed / star.twinkle.duration; // 0.0 to 1.0

        // Organic scintillation envelope:
        // Rapid rise (attack ~20%), turbulent micro-scintillations (~50%), quick smooth release (~30%)
        let scintEnvelope = 0;
        if (progress < 0.20) {
          scintEnvelope = progress / 0.20;
        } else if (progress < 0.70) {
          const subP = (progress - 0.20) / 0.50;
          // 3 rapid asymmetric atmospheric micro-shimmer peaks
          scintEnvelope = 0.70 + 0.30 * Math.sin(subP * Math.PI * 5 + star.twinkle.phase);
        } else {
          const decP = (progress - 0.70) / 0.30;
          scintEnvelope = 1.0 - decP;
        }

        // Boost alpha towards 1.0 during sparkle (keeps star diameter stable, zero balloon pulsing)
        const alphaBoost = (1.0 - star.alpha) * scintEnvelope * star.twinkle.intensity;
        currentAlpha = Math.min(1.0, star.alpha + alphaBoost);

        // Render crisp micro-glint diffraction sparkle at peak brilliance
        if (scintEnvelope > 0.35 && star.twinkle.intensity > 0.25) {
          const glintAlpha = ((scintEnvelope - 0.35) / 0.65) * star.twinkle.intensity;
          const glintLen = (star.size + 2.5) * scintEnvelope;

          ctx.save();
          ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1.0, glintAlpha * 0.85)})`;
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          // Tiny 4-point celestial micro-glint cross
          ctx.moveTo(x - glintLen, y);
          ctx.lineTo(x + glintLen, y);
          ctx.moveTo(x, y - glintLen);
          ctx.lineTo(x, y + glintLen);
          ctx.stroke();

          // Brilliant white pinpoint core
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1.0, glintAlpha * 0.95)})`;
          ctx.beginPath();
          ctx.arc(x, y, Math.max(0.6, star.size * 0.6), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Apply flare bloom
    if (state.activeFlare && state.activeFlare.starIndex === idx) {
      const p = (nowSec - state.activeFlare.startTime) / state.activeFlare.duration;
      const flarePulse = Math.sin(p * Math.PI);
      currentSize = star.size * (1 + (state.activeFlare.sizeMult - 1) * flarePulse);
      currentAlpha = Math.min(1.0, star.alpha + 0.5 * flarePulse);

      const flareRadius = currentSize * 3.5;
      const flareGrad = ctx.createRadialGradient(x, y, 0, x, y, flareRadius);
      flareGrad.addColorStop(0, `rgba(255, 255, 255, ${0.9 * flarePulse})`);
      flareGrad.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, ${0.6 * flarePulse})`);
      flareGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = flareGrad;
      ctx.beginPath();
      ctx.arc(x, y, flareRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (star.isOutOfFocus) {
      const totalRadius = currentSize + star.blur;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, totalRadius);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${currentAlpha * 0.85})`);
      grad.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, ${currentAlpha * 0.35})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, totalRadius, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${currentAlpha})`;
      ctx.beginPath();
      ctx.arc(x, y, currentSize, 0, Math.PI * 2);
      ctx.fill();

      if (currentSize > 1.4) {
        const glowRad = currentSize * 2.2;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, glowRad);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${currentAlpha * 0.4})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, glowRad, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });

  // Draw meteors
  state.activeMeteors.forEach(m => {
    const elapsed = nowSec - m.startTime;
    const progress = elapsed / m.duration;
    const dist = elapsed * m.speed;
    const headX = m.x + Math.cos(m.angle) * dist;
    const headY = m.y + Math.sin(m.angle) * dist;
    const tailX = headX - Math.cos(m.angle) * m.length;
    const tailY = headY - Math.sin(m.angle) * m.length;

    const meteorAlpha = progress < 0.2 ? (progress / 0.2) : (1 - (progress - 0.2) / 0.8);

    const mGrad = ctx.createLinearGradient(tailX, tailY, headX, headY);
    mGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    mGrad.addColorStop(0.7, `rgba(200, 230, 255, ${meteorAlpha * 0.5})`);
    mGrad.addColorStop(1, `rgba(255, 255, 255, ${meteorAlpha * 0.95})`);

    ctx.strokeStyle = mGrad;
    ctx.lineWidth = isPhone ? 1.5 : 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(headX, headY);
    ctx.stroke();

    ctx.fillStyle = `rgba(255, 255, 255, ${meteorAlpha})`;
    ctx.beginPath();
    ctx.arc(headX, headY, isPhone ? 1.5 : 2.0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Mask out dials and Doppler circles directly on the canvas buffer (ensures shooting stars & stars are 100% masked)
  if (state.STARFIELD_MASK_DIALS_ENABLED) {
    const dials = getStarfieldMaskDials();
    if (dials.length > 0) {
      const rotAngle = getCanvasRotationAngle(canvas);
      const cos = Math.cos(-rotAngle);
      const sin = Math.sin(-rotAngle);

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 1)';

      for (let i = 0; i < dials.length; i++) {
        const d = dials[i];
        const localX = cx + (d.dx * cos - d.dy * sin);
        const localY = cy + (d.dx * sin + d.dy * cos);

        ctx.beginPath();
        ctx.arc(localX, localY, d.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  ctx.restore();
}

function starfieldAnimLoop(timestamp) {
  if (!state.starfieldAnimRunning) return;
  drawStarfield(timestamp);
  state.starfieldAnimId = requestAnimationFrame(starfieldAnimLoop);
}

function startStarfieldAnimation() {
  if (!state.starfieldAnimRunning) {
    state.starfieldAnimRunning = true;
    state.starfieldAnimId = requestAnimationFrame(starfieldAnimLoop);
  }
}

function stopStarfieldAnimation() {
  state.starfieldAnimRunning = false;
  if (state.starfieldAnimId) {
    cancelAnimationFrame(state.starfieldAnimId);
    state.starfieldAnimId = null;
  }
}

function calculateStarfieldOpacity(data) {
  const isLiveTest = state.TEST_SHOW_METEOR_LIVE_PREVIEW || state.METEOR_SHOWER_TEST_MODE === 'occurring';
  if (state.STARFIELD_TEST_MODE || forceStars || isLiveTest) {
    return 1.0;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const today = data?.daily?.[0];
  const sunriseSec = today?.sunrise ?? data?.current?.sunrise;
  const sunsetSec = today?.sunset ?? data?.current?.sunset;
  const fadeSec = Math.max(1, STARFIELD_FADE_WINDOW_MINUTES * 60);

  if (typeof sunriseSec !== 'number' || typeof sunsetSec !== 'number') {
    const hr = new Date().getHours();
    return (hr >= 20 || hr < 6) ? 1.0 : 0.0;
  }

  if (nowSec >= sunsetSec + fadeSec) {
    // Full night after dusk -> 1.0
    return 1.0;
  } else if (nowSec >= sunsetSec) {
    // 60 minutes AFTER sunset (dusk) -> fade IN from 0 to 1
    return Math.max(0, Math.min(1, (nowSec - sunsetSec) / fadeSec));
  } else if (nowSec >= sunriseSec) {
    // Full daytime between sunrise and sunset -> 0.0
    return 0.0;
  } else if (nowSec >= sunriseSec - fadeSec) {
    // 60 minutes PRECEDING sunrise (dawn) -> fade OUT from 1 to 0
    return Math.max(0, Math.min(1, (sunriseSec - nowSec) / fadeSec));
  } else {
    // Full night before dawn -> 1.0
    return 1.0;
  }
}

export function updateStarfieldOpacity(data) {
  const opacity = calculateStarfieldOpacity(data || state.lastWeatherData);
  document.documentElement.style.setProperty('--starfield-opacity', opacity.toFixed(4));
  if (opacity > 0) {
    startStarfieldAnimation();
  } else {
    stopStarfieldAnimation();
  }
  return opacity;
}

export function updateStarfieldMask() {
  cachedStarfieldMaskDials = []; // Invalidate canvas dial mask cache
  const starfieldContainer = document.getElementById('starfield-container');
  if (!starfieldContainer) return;

  const isPhone = window.innerWidth < 768;
  const maskStart = isPhone ? STARFIELD_MASK_START_MOBILE : STARFIELD_MASK_START_DESKTOP;
  const maskEnd = isPhone ? STARFIELD_MASK_END_MOBILE : STARFIELD_MASK_END_DESKTOP;

  if (!state.STARFIELD_MASK_DIALS_ENABLED) {
    starfieldContainer.style.setProperty('-webkit-mask-image', 'none');
    starfieldContainer.style.setProperty('mask-image', 'none');
    document.documentElement.style.setProperty('--starfield-mask-image', 'none');
    return;
  }

  const dialMaskPercent = isPhone ? STARFIELD_DIAL_MASK_PERCENT_MOBILE : STARFIELD_DIAL_MASK_PERCENT_DESKTOP;
  const dopplerMaskPercent = isPhone ? STARFIELD_DOPPLER_MASK_PERCENT_MOBILE : STARFIELD_DOPPLER_MASK_PERCENT_DESKTOP;

  // Container dimensions for SVG mask
  const containerRect = starfieldContainer.getBoundingClientRect();
  const w = Math.round(containerRect.width) || Math.max(document.documentElement.clientWidth, window.innerWidth);
  const h = Math.round(containerRect.height) || Math.max(document.documentElement.clientHeight, window.innerHeight);

  // Collect all active dial elements to mask out
  let selector = '.clockGridItem, #analog-clock';
  if (STARFIELD_MASK_WEATHER_CIRCLES) {
    selector += ', #weather-desc-image, #weather-desc-image-left';
  }

  const elements = document.querySelectorAll(selector);
  const pathParts = [`M 0 0 H ${w} V ${h} H 0 Z`];

  elements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const isDoppler = el.id === 'weather-desc-image' || el.id === 'weather-desc-image-left';
      const maskPct = isDoppler ? dopplerMaskPercent : dialMaskPercent;
      const radius = (rect.width / 2) * (maskPct / 100);
      // Position cutouts relative to starfield container (scroll-invariant)
      const cx = (rect.left + rect.width / 2) - containerRect.left;
      const cy = (rect.top + rect.height / 2) - containerRect.top;
      // SVG circle sub-path using evenodd rule:
      pathParts.push(`M ${(cx - radius).toFixed(1)} ${cy.toFixed(1)} a ${radius.toFixed(1)} ${radius.toFixed(1)} 0 1 0 ${(radius * 2).toFixed(1)} 0 a ${radius.toFixed(1)} ${radius.toFixed(1)} 0 1 0 ${(-radius * 2).toFixed(1)} 0 Z`);
    }
  });

  const fullPathD = pathParts.join(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs>` +
      `<linearGradient id="sf-grad" x1="0" y1="0" x2="0" y2="1">` +
        `<stop offset="${maskStart}" stop-color="white" stop-opacity="1"/>` +
        `<stop offset="${maskEnd}" stop-color="white" stop-opacity="0"/>` +
      `</linearGradient>` +
    `</defs>` +
    `<path fill="url(#sf-grad)" fill-rule="evenodd" d="${fullPathD}"/>` +
  `</svg>`;

  const maskValue = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  starfieldContainer.style.setProperty('-webkit-mask-image', maskValue);
  starfieldContainer.style.setProperty('mask-image', maskValue);
  document.documentElement.style.setProperty('--starfield-mask-image', maskValue);
}

function applyStarfieldProperties() {
  const isPhone = window.innerWidth < 768;
  
  const containerTop = isPhone ? STARFIELD_CONTAINER_TOP_MOBILE : STARFIELD_CONTAINER_TOP_DESKTOP;
  const containerHeight = isPhone ? STARFIELD_CONTAINER_HEIGHT_MOBILE : STARFIELD_CONTAINER_HEIGHT_DESKTOP;
  const zIndex = isPhone ? STARFIELD_Z_INDEX_MOBILE : STARFIELD_Z_INDEX_DESKTOP;
  const topCutoff = isPhone ? STARFIELD_TOP_CUTOFF_MOBILE : STARFIELD_TOP_CUTOFF_DESKTOP;
  const diameter = isPhone ? STARFIELD_CIRCLE_DIAMETER_MOBILE : STARFIELD_CIRCLE_DIAMETER_DESKTOP;
  const manualCenterY = isPhone ? STARFIELD_CENTER_Y_MOBILE : STARFIELD_CENTER_Y_DESKTOP;
  const centerX = isPhone ? STARFIELD_CENTER_X_MOBILE : STARFIELD_CENTER_X_DESKTOP;

  let centerY = manualCenterY;
  if (!centerY) {
    const radiusVal = (parseFloat(diameter) || 100) / 2;
    const cutoffVal = parseFloat(topCutoff) || 0;
    centerY = `${(radiusVal - cutoffVal).toFixed(2)}vw`;
  }

  const rotationSpeed = isPhone ? STARFIELD_ROTATION_SPEED_S_MOBILE : STARFIELD_ROTATION_SPEED_S_DESKTOP;
  const rotationDirection = isPhone ? STARFIELD_ROTATION_DIRECTION_MOBILE : STARFIELD_ROTATION_DIRECTION_DESKTOP;
  const maskStart = isPhone ? STARFIELD_MASK_START_MOBILE : STARFIELD_MASK_START_DESKTOP;
  const maskEnd = isPhone ? STARFIELD_MASK_END_MOBILE : STARFIELD_MASK_END_DESKTOP;
  const dialMaskPercent = isPhone ? STARFIELD_DIAL_MASK_PERCENT_MOBILE : STARFIELD_DIAL_MASK_PERCENT_DESKTOP;
  const dopplerMaskPercent = isPhone ? STARFIELD_DOPPLER_MASK_PERCENT_MOBILE : STARFIELD_DOPPLER_MASK_PERCENT_DESKTOP;

  document.documentElement.style.setProperty('--starfield-container-top', containerTop);
  document.documentElement.style.setProperty('--starfield-container-height', containerHeight);
  document.documentElement.style.setProperty('--starfield-z-index', zIndex);
  document.documentElement.style.setProperty('--starfield-top-cutoff', topCutoff);
  document.documentElement.style.setProperty('--starfield-diameter', diameter);
  document.documentElement.style.setProperty('--starfield-center-y', centerY);
  document.documentElement.style.setProperty('--starfield-center-x', centerX);
  document.documentElement.style.setProperty('--starfield-rotation-speed', `${rotationSpeed}s`);
  document.documentElement.style.setProperty('--starfield-rotation-direction', rotationDirection);
  document.documentElement.style.setProperty('--starfield-mask-start', maskStart);
  document.documentElement.style.setProperty('--starfield-mask-end', maskEnd);
  document.documentElement.style.setProperty('--starfield-color-pct-curr', `${isPhone ? STARFIELD_COLOR_PERCENT_CURRENT_TEMP_MOBILE : STARFIELD_COLOR_PERCENT_CURRENT_TEMP_DESKTOP}%`);
  document.documentElement.style.setProperty('--starfield-color-pct-plus10', `${isPhone ? STARFIELD_COLOR_PERCENT_PLUS10_TEMP_MOBILE : STARFIELD_COLOR_PERCENT_PLUS10_TEMP_DESKTOP}%`);
  document.documentElement.style.setProperty('--starfield-color-pct-minus10', `${isPhone ? STARFIELD_COLOR_PERCENT_MINUS10_TEMP_MOBILE : STARFIELD_COLOR_PERCENT_MINUS10_TEMP_DESKTOP}%`);
  document.documentElement.style.setProperty('--starfield-dial-mask-pct', `${dialMaskPercent}%`);
  document.documentElement.style.setProperty('--starfield-doppler-mask-pct', `${dopplerMaskPercent}%`);
  document.documentElement.style.setProperty('--starfield-twinkle-commonness', isPhone ? `${STARFIELD_TWINKLE_COMMONNESS_MOBILE}` : `${STARFIELD_TWINKLE_COMMONNESS_DESKTOP}`);
  document.documentElement.style.setProperty('--starfield-twinkle-randomness', isPhone ? `${STARFIELD_TWINKLE_RANDOMNESS_MOBILE}` : `${STARFIELD_TWINKLE_RANDOMNESS_DESKTOP}`);
  document.documentElement.style.setProperty('--starfield-twinkle-duration', isPhone ? `${STARFIELD_TWINKLE_DURATION_S_MOBILE}s` : `${STARFIELD_TWINKLE_DURATION_S_DESKTOP}s`);
  document.documentElement.style.setProperty('--starfield-twinkle-intensity', isPhone ? `${STARFIELD_TWINKLE_INTENSITY_MOBILE}` : `${STARFIELD_TWINKLE_INTENSITY_DESKTOP}`);
  document.documentElement.style.setProperty('--meteor-shower-banner-color', isPhone ? METEOR_SHOWER_BANNER_COLOR_MOBILE : METEOR_SHOWER_BANNER_COLOR_DESKTOP);

  updateStarfieldOpacity(state.lastWeatherData);
  drawStarfield();
  updateStarfieldMask();

  // Directly bind and synchronize the CSS animation on the canvas element (iPad/Safari optimization)
  const canvas = document.getElementById('starfield-canvas');
  if (canvas) {
    canvas.style.animation = 'none';
    void canvas.offsetWidth; // Force WebKit reflow to guarantee animation starts cleanly
    canvas.style.setProperty('animation', `starfield-rotate ${rotationSpeed}s linear infinite`, 'important');
    canvas.style.setProperty('animation-direction', rotationDirection, 'important');
    canvas.style.setProperty('transform-origin', '50% 50%', 'important');
  }
}

export function initStarfield() {
  // Inject bulletproof @keyframes to prevent minifiers from stripping angle units
  if (!document.getElementById('starfield-style')) {
    const style = document.createElement('style');
    style.id = 'starfield-style';
    style.textContent = `
        @keyframes starfield-rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `;
    document.head.appendChild(style);
  }

  let container = document.getElementById('starfield-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'starfield-container';
    const circle = document.createElement('div');
    circle.id = 'starfield-circle';
    const canvas = document.createElement('canvas');
    canvas.id = 'starfield-canvas';
    circle.appendChild(canvas);
    container.appendChild(circle);

    const fixedBg = document.getElementById('fixed-bg');
    if (fixedBg && fixedBg.parentNode) {
      fixedBg.parentNode.insertBefore(container, fixedBg.nextSibling);
    } else {
      document.body.insertBefore(container, document.body.firstChild);
    }
  }

  applyStarfieldProperties();
  setTimeout(updateStarfieldMask, 150);
  setTimeout(updateStarfieldMask, 600);
  setTimeout(updateStarfieldMask, 1500);
}

// Window event handlers for starfield
// Debounced resize for starfield: applyStarfieldProperties calls drawStarfield() (full canvas redraw),
// updateStarfieldMask(), and a forced reflow (void canvas.offsetWidth) to restart the CSS animation.
// Firing all that on every raw mousemove during resize was a major layout-thrash bottleneck.
let _starfieldResizeDebounceTimer = null;
const STARFIELD_RESIZE_DEBOUNCE_MS = 300; // EDITABLE: ms after last resize event before redrawing starfield
window.addEventListener('resize', () => {
  if (_starfieldResizeDebounceTimer) clearTimeout(_starfieldResizeDebounceTimer);
  _starfieldResizeDebounceTimer = setTimeout(applyStarfieldProperties, STARFIELD_RESIZE_DEBOUNCE_MS);
});
// Note: Starfield container is position: absolute and scrolls naturally on GPU compositor matching scrolling gradient overlays


// Periodic check (every 60s) to advance day/night opacity transition
setInterval(() => {
  updateStarfieldOpacity(state.lastWeatherData);
}, 60000);

// Expose Starfield helpers to window.Weather for manual console testing
if (!window.Weather) window.Weather = {};
window.Weather.setStarfieldTestMode = (enabled) => {
  state.STARFIELD_TEST_MODE = !!enabled;
  const op = updateStarfieldOpacity(state.lastWeatherData);
  console.log(`✨ Starfield test mode set to: ${state.STARFIELD_TEST_MODE}, opacity: ${op}`);
};
window.Weather.regenerateStarfield = () => {
  generateStarFieldData();
  drawStarfield();
  console.log(`✨ Starfield regenerated with ${state.starFieldStars ? state.starFieldStars.length : 0} stars`);
};
window.Weather.getStars = () => state.starFieldStars;
window.Weather.updateStarfieldMask = updateStarfieldMask;
window.Weather.setStarfieldMaskDials = (enabled) => {
  state.STARFIELD_MASK_DIALS_ENABLED = !!enabled;
  updateStarfieldMask();
  console.log(`✨ Starfield dial mask enabled: ${state.STARFIELD_MASK_DIALS_ENABLED}`);
};
window.Weather.setStarfieldTwinkle = (enabled) => {
  state.STARFIELD_TWINKLE_ENABLED = !!enabled;
  console.log(`✨ Starfield twinkling set to: ${state.STARFIELD_TWINKLE_ENABLED}`);
};
window.Weather.setStarfieldTwinkleConfig = ({ commonness, randomness, intensity, duration } = {}) => {
  if (commonness !== undefined) {
    window.STARFIELD_TWINKLE_COMMONNESS_OVERRIDE = commonness;
    console.log(`✨ Starfield twinkle commonness set to: ${commonness}`);
  }
  if (randomness !== undefined) {
    window.STARFIELD_TWINKLE_RANDOMNESS_OVERRIDE = randomness;
    console.log(`✨ Starfield twinkle randomness set to: ${randomness}`);
  }
};
window.Weather.triggerTwinkle = () => {
  if (state.starFieldStars && state.starFieldStars.length > 0) {
    const isPhone = window.innerWidth < 768;
    const starIdx = Math.floor(Math.random() * state.starFieldStars.length);
    const dur = isPhone ? STARFIELD_TWINKLE_DURATION_S_MOBILE : STARFIELD_TWINKLE_DURATION_S_DESKTOP;
    const intensity = isPhone ? STARFIELD_TWINKLE_INTENSITY_MOBILE : STARFIELD_TWINKLE_INTENSITY_DESKTOP;
    state.starFieldStars[starIdx].twinkle = {
      startTime: performance.now() / 1000,
      duration: dur,
      intensity: intensity,
      phase: Math.random() * Math.PI * 2
    };
    console.log(`✨ Triggered single sparkle on star #${starIdx}`);
  }
};
window.Weather.setStarfieldFlares = (enabled) => {
  state.STARFIELD_FLARE_ENABLED = !!enabled;
  console.log(`✨ Starfield flares set to: ${state.STARFIELD_FLARE_ENABLED}`);
};
window.Weather.setStarfieldMeteors = (enabled) => {
  state.STARFIELD_METEOR_ENABLED = !!enabled;
  console.log(`✨ Starfield meteors set to: ${state.STARFIELD_METEOR_ENABLED}`);
};
window.Weather.setMeteorShowerTest = (mode) => {
  state.METEOR_SHOWER_TEST_MODE = mode; // null, 'coming', or 'occurring'
  if (state.lastWeatherData) {
    updateAlerts(state.lastWeatherData);
    updateStarfieldOpacity(state.lastWeatherData);
  }
  console.log(`🌠 Meteor shower test mode set to: ${state.METEOR_SHOWER_TEST_MODE}`);
};
window.Weather.testMeteorCountdown = (enabled = true) => {
  state.TEST_SHOW_METEOR_COUNTDOWN_PREVIEW = !!enabled;
  if (enabled) state.TEST_SHOW_METEOR_LIVE_PREVIEW = false;
  if (state.lastWeatherData) {
    updateAlerts(state.lastWeatherData);
    updateStarfieldOpacity(state.lastWeatherData);
  }
  console.log(`🌠 Meteor countdown test preview: ${state.TEST_SHOW_METEOR_COUNTDOWN_PREVIEW}`);
};
window.Weather.testMeteorLive = (enabled = true) => {
  state.TEST_SHOW_METEOR_LIVE_PREVIEW = !!enabled;
  if (enabled) state.TEST_SHOW_METEOR_COUNTDOWN_PREVIEW = false;
  if (state.lastWeatherData) {
    updateAlerts(state.lastWeatherData);
    updateStarfieldOpacity(state.lastWeatherData);
  }
  console.log(`🌠 Meteor live event test preview: ${state.TEST_SHOW_METEOR_LIVE_PREVIEW}`);
};
window.Weather.clearMeteorTests = () => {
  state.TEST_SHOW_METEOR_COUNTDOWN_PREVIEW = false;
  state.TEST_SHOW_METEOR_LIVE_PREVIEW = false;
  state.METEOR_SHOWER_TEST_MODE = null;
  setMeteorShowerOccurring(false);
  try {
    window.history.replaceState({}, document.title, window.location.pathname);
  } catch (e) {}
  if (state.lastWeatherData) {
    updateAlerts(state.lastWeatherData);
    updateStarfieldOpacity(state.lastWeatherData);
  }
  console.log('🌠 All meteor test modes turned OFF.');
};
window.Weather.getMeteorShowerStatus = () => ({
  isOccurring: state.isMeteorShowerOccurring,
  testMode: state.METEOR_SHOWER_TEST_MODE,
  conditions: typeof checkMeteorShowerConditions === 'function' ? checkMeteorShowerConditions(state.lastWeatherData) : null
});
window.Weather.triggerFlare = () => {
  if (state.starFieldStars && state.starFieldStars.length > 0) {
    const isPhone = window.innerWidth < 768;
    const starIdx = Math.floor(Math.random() * state.starFieldStars.length);
    state.activeFlare = {
      starIndex: starIdx,
      startTime: performance.now() / 1000,
      duration: isPhone ? STARFIELD_FLARE_DURATION_S_MOBILE : STARFIELD_FLARE_DURATION_S_DESKTOP,
      sizeMult: isPhone ? STARFIELD_FLARE_SIZE_MULT_MOBILE : STARFIELD_FLARE_SIZE_MULT_DESKTOP
    };
    console.log(`✨ Triggered star flare on star #${starIdx}`);
  }
};
window.Weather.triggerMeteor = () => {
  const isPhone = window.innerWidth < 768;
  const canvas = document.getElementById('starfield-canvas');
  const nowSec = performance.now() / 1000;
  state.activeMeteors.push(createMeteor(canvas, isPhone, nowSec, 0.8));
  console.log('✨ Triggered shooting star (downward)');
};
