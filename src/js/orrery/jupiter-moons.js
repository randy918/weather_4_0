// =============================================================================
// orrery/jupiter-moons.js
// Live Jupiter moons ticker.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { calcGalileanMoons } from './orrery-math.js';
import { ORRERY_JUPITER_MOONS_ECLIPSE_OPACITY, ORRERY_JUPITER_MOONS_ENABLED, ORRERY_JUPITER_MOONS_OPACITY, ORRERY_JUPITER_MOONS_OUTER_POWER, ORRERY_JUPITER_MOONS_OUTER_SCALE_DESKTOP, ORRERY_JUPITER_MOONS_OUTER_SCALE_MOBILE, ORRERY_JUPITER_MOONS_REFRESH_MS, ORRERY_JUPITER_MOONS_SIZE_DESKTOP, ORRERY_JUPITER_MOONS_SIZE_MOBILE, ORRERY_JUPITER_MOONS_SPREAD_DESKTOP, ORRERY_JUPITER_MOONS_SPREAD_MOBILE, ORRERY_JUPITER_MOONS_TRUE_LIMB_SCALE, ORRERY_JUPITER_WIDTH_DESKTOP, ORRERY_JUPITER_WIDTH_MOBILE } from './orrery-config.js';

let _jupiterMoonsLiveTimer = null;
function ensureJupiterMoonsLiveTicker() {
  if (_jupiterMoonsLiveTimer || !(ORRERY_JUPITER_MOONS_REFRESH_MS > 0)) return;
  _jupiterMoonsLiveTimer = setInterval(() => {
    if (document.hidden) return;
    const jupBodyEl = document.getElementById('orrery-jupiter-body');
    if (jupBodyEl) updateJupiterMoons(jupBodyEl);
  }, ORRERY_JUPITER_MOONS_REFRESH_MS);

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      const jupBodyEl = document.getElementById('orrery-jupiter-body');
      if (jupBodyEl) updateJupiterMoons(jupBodyEl);
    }
  });
}

// Helper to render and position the 4 Galilean moons across Jupiter's image like through a telescope
export function updateJupiterMoons(jupiterBody) {
  if (!jupiterBody) return;
  let container = jupiterBody.querySelector('.orrery-jupiter-moons-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'orrery-jupiter-moons-container';
    container.id = 'orrery-jupiter-moons-container';
    jupiterBody.appendChild(container);
  }

  if (!ORRERY_JUPITER_MOONS_ENABLED) {
    container.style.display = 'none';
    return;
  }
  container.style.display = 'block';
  ensureJupiterMoonsLiveTicker();

  const isMobile = window.innerWidth <= 767;
  const spread = isMobile ? ORRERY_JUPITER_MOONS_SPREAD_MOBILE : ORRERY_JUPITER_MOONS_SPREAD_DESKTOP;
  const outerScale = isMobile ? ORRERY_JUPITER_MOONS_OUTER_SCALE_MOBILE : ORRERY_JUPITER_MOONS_OUTER_SCALE_DESKTOP;
  const jupWidthVw = parseFloat(isMobile ? ORRERY_JUPITER_WIDTH_MOBILE : ORRERY_JUPITER_WIDTH_DESKTOP) || 4.5;
  const rJupVw = jupWidthVw / 2; // Radius of Jupiter in vw

  const mapRjToDisplayRadii = (absRj) => {
    if (!ORRERY_JUPITER_MOONS_TRUE_LIMB_SCALE) return absRj * spread;
    if (absRj <= 1.0) return absRj; // 1:1 true limb scale across Jupiter's physical disk
    return 1.0 + outerScale * Math.pow(absRj - 1.0, ORRERY_JUPITER_MOONS_OUTER_POWER);
  };

  const moons = calcGalileanMoons();

  moons.forEach(m => {
    let moonEl = container.querySelector(`#orrery-moon-${m.id}`);
    if (!moonEl) {
      moonEl = document.createElement('div');
      moonEl.className = `orrery-galilean-moon orrery-moon-${m.id}`;
      moonEl.id = `orrery-moon-${m.id}`;
      moonEl.style.transition = 'left 0.8s linear, top 0.8s linear, opacity 0.35s ease';
      container.appendChild(moonEl);
    }

    const rSky = Math.hypot(m.xRj, m.yRj || 0);
    const rDisp = mapRjToDisplayRadii(rSky);
    const radialFactor = rSky > 1e-6 ? (rDisp / rSky) : 1.0;

    const xOffsetVw = m.xRj * radialFactor * rJupVw;
    const yOffsetVw = -(m.yRj || 0) * radialFactor * rJupVw; // +yRj (North) moves up (-Y in CSS)

    const dirEW = m.xRj >= 0 ? 'W' : 'E';
    const stateStr = m.isOcculted
      ? 'occulted behind Jupiter'
      : m.isEclipsed
        ? 'eclipsed in Jupiter shadow'
        : m.isTransiting
          ? 'transiting across Jupiter'
          : (m.z > 0 ? 'in front' : 'behind orbit');
    moonEl.title = `${m.name} (${Math.abs(m.xRj).toFixed(2)} Rj ${dirEW}, ${stateStr})`;

    moonEl.style.left = `calc(50% + ${xOffsetVw.toFixed(4)}vw)`;
    moonEl.style.top = `calc(50% + ${yOffsetVw.toFixed(4)}vw)`;
    moonEl.style.backgroundColor = m.color;

    const baseSizeVw = parseFloat(isMobile ? ORRERY_JUPITER_MOONS_SIZE_MOBILE : ORRERY_JUPITER_MOONS_SIZE_DESKTOP) || 0.32;
    const sizeVw = (baseSizeVw * m.sizeRel).toFixed(3);
    moonEl.style.width = `${sizeVw}vw`;
    moonEl.style.height = `${sizeVw}vw`;

    if (m.isOcculted) {
      moonEl.style.opacity = '0';
      moonEl.style.pointerEvents = 'none';
    } else if (m.isEclipsed) {
      moonEl.style.opacity = ORRERY_JUPITER_MOONS_ECLIPSE_OPACITY;
      moonEl.style.pointerEvents = 'auto';
      moonEl.style.zIndex = '13';
    } else {
      moonEl.style.opacity = ORRERY_JUPITER_MOONS_OPACITY;
      moonEl.style.pointerEvents = 'auto';
      moonEl.style.zIndex = m.z > 0 ? '16' : '13';
    }

    // Subtle dark contrast outline during front disk transits so the moon stays crisp over bright cloud bands
    if (m.isTransiting) {
      moonEl.style.boxShadow = `0 0 0.14vw rgba(0, 0, 0, 0.85), 0 0 var(--orrery-jupiter-moons-glow-blur, 0.20vw) var(--orrery-jupiter-moons-glow-color, rgba(255, 255, 220, 0.8))`;
    } else {
      moonEl.style.removeProperty('box-shadow');
    }
  });
}
