// =============================================================================
// orrery/orrery-section.js
// Builds the orrery section and label collision handling.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { tempToColor } from '../ui/temp-colors.js';
import { calcPlanetDistanceToEarth } from './orrery-math.js';
import { ORRERY_EARTH_GAP_RADIUS_DESKTOP, ORRERY_EARTH_GAP_RADIUS_MOBILE, ORRERY_EARTH_IMAGE_URL, ORRERY_EARTH_ORBIT_ANGLE_DESKTOP, ORRERY_EARTH_ORBIT_ANGLE_MOBILE, ORRERY_ENABLED, ORRERY_JUPITER_GAP_RADIUS_DESKTOP, ORRERY_JUPITER_GAP_RADIUS_MOBILE, ORRERY_JUPITER_IMAGE_URL, ORRERY_JUPITER_ORBIT_ANGLE_DESKTOP, ORRERY_JUPITER_ORBIT_ANGLE_MOBILE, ORRERY_LABEL_COLLISION_BUFFER_DESKTOP, ORRERY_LABEL_COLLISION_BUFFER_MOBILE, ORRERY_LABEL_COLLISION_DETECTION_ENABLED, ORRERY_MARS_GAP_RADIUS_DESKTOP, ORRERY_MARS_GAP_RADIUS_MOBILE, ORRERY_MARS_IMAGE_URL, ORRERY_MARS_ORBIT_ANGLE_DESKTOP, ORRERY_MARS_ORBIT_ANGLE_MOBILE, ORRERY_MERCURY_GAP_RADIUS_DESKTOP, ORRERY_MERCURY_GAP_RADIUS_MOBILE, ORRERY_MERCURY_IMAGE_URL, ORRERY_MERCURY_ORBIT_ANGLE_DESKTOP, ORRERY_MERCURY_ORBIT_ANGLE_MOBILE, ORRERY_MOON_ENABLED, ORRERY_MOON_IMAGE_URL, ORRERY_PLANET_LABELS_ENABLED, ORRERY_PLANET_LABEL_GAP_DESKTOP, ORRERY_PLANET_LABEL_GAP_MOBILE, ORRERY_PLANET_LABEL_MARGIN_TOP_DESKTOP, ORRERY_PLANET_LABEL_MARGIN_TOP_MOBILE, ORRERY_PLANET_SHADOW_ENABLED, ORRERY_RING_GAPS_ENABLED, ORRERY_RING_GAP_CORE_PERCENT, ORRERY_RING_GAP_MID_PERCENT, ORRERY_RING_GAP_SCALE_DESKTOP, ORRERY_RING_GAP_SCALE_MOBILE, ORRERY_SATURN_GAP_RADIUS_DESKTOP, ORRERY_SATURN_GAP_RADIUS_MOBILE, ORRERY_SATURN_IMAGE_URL, ORRERY_SATURN_ORBIT_ANGLE_DESKTOP, ORRERY_SATURN_ORBIT_ANGLE_MOBILE, ORRERY_SUN_IMAGE_URL, ORRERY_VENUS_GAP_RADIUS_DESKTOP, ORRERY_VENUS_GAP_RADIUS_MOBILE, ORRERY_VENUS_IMAGE_URL, ORRERY_VENUS_ORBIT_ANGLE_DESKTOP, ORRERY_VENUS_ORBIT_ANGLE_MOBILE } from './orrery-config.js';
import { syncOrrerySunAnimations } from './orrery-apply.js';
import { updateJupiterMoons } from './jupiter-moons.js';

// --- Orrery Planet Distance Label Upright Transform Helper ---
// Calculates upright screen-space transform for 4 cardinal positions around a planet
function getOrreryLabelTransform(planetId, pos) {
  // Saturn is wider than tall because of its rings; use divisor 4 for top/bottom, 2 for left/right
  const widthDivisor = (planetId === 'saturn' && (pos === 'top' || pos === 'bottom')) ? 4 : 2;
  const dist = `calc(var(--orrery-${planetId}-width, 4vw) / ${widthDivisor} + var(--orrery-planet-label-gap, var(--orrery-planet-label-margin-top, 0.5vw)))`;
  switch (pos) {
    case 'right':
      return `translate(${dist}, -50%)`;
    case 'top':
      return `translate(-50%, calc(-100% - ${dist}))`;
    case 'left':
      return `translate(calc(-100% - ${dist}), -50%)`;
    case 'bottom':
    default:
      return `translate(-50%, ${dist})`;
  }
}

// --- Orrery Planet Distance Label Collision Detection & 90° CCW Avoidance ---
// Evaluates the 5 labeled planets outer-to-inner (Saturn -> Jupiter -> Mars -> Venus -> Mercury).
// If a label touches any physical celestial body or an already-placed label (including safety buffer),
// it tests candidate positions at 90-degree counter-clockwise intervals (bottom -> right -> top -> left).
export function resolveOrreryLabelCollisions() {
  if (!ORRERY_PLANET_LABELS_ENABLED || !ORRERY_LABEL_COLLISION_DETECTION_ENABLED) return;

  const section = document.getElementById('orrery-section');
  if (!section) return;

  const isMobile = window.innerWidth <= 767;
  const bufferVwStr = isMobile ? ORRERY_LABEL_COLLISION_BUFFER_MOBILE : ORRERY_LABEL_COLLISION_BUFFER_DESKTOP;
  const bufferVw = parseFloat(bufferVwStr) || 0.5;
  const bufferPx = (bufferVw * window.innerWidth) / 100;

  const rectsOverlap = (r1, r2, pad) => !(
    r1.right + pad < r2.left ||
    r1.left - pad > r2.right ||
    r1.bottom + pad < r2.top ||
    r1.top - pad > r2.bottom
  );

  // 1. Gather all planetary obstacles (physical planet spheres & Moon; Sun is intentionally ignored)
  const bodyDefs = [
    { id: 'saturn',  sel: '#orrery-saturn-img' },
    { id: 'jupiter', sel: '#orrery-jupiter-img' },
    { id: 'mars',    sel: '#orrery-mars-img' },
    { id: 'earth',   sel: '#orrery-earth-img' },
    { id: 'moon',    sel: '#orrery-moon-img' },
    { id: 'venus',   sel: '#orrery-venus-img' },
    { id: 'mercury', sel: '#orrery-mercury-img' }
  ];

  const obstacles = [];
  const planetImgRects = {};

  for (const b of bodyDefs) {
    const el = section.querySelector(b.sel);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        obstacles.push({ type: 'body', planetId: b.id, rect: r });
        planetImgRects[b.id] = r;
      }
    }
  }

  // 2. The 5 labeled planets, resolved outer-to-inner
  const labeledPlanets = ['saturn', 'jupiter', 'mars', 'venus', 'mercury'];
  // 90-degree counter-clockwise candidate search order from bottom:
  // 0: bottom (South), 1: right (East, +90° CCW), 2: top (North, +180° CCW), 3: left (West, +270° CCW)
  const candidates = ['bottom', 'right', 'top', 'left'];

  const marginTopVwStr = isMobile ? (ORRERY_PLANET_LABEL_GAP_MOBILE || ORRERY_PLANET_LABEL_MARGIN_TOP_MOBILE) : (ORRERY_PLANET_LABEL_GAP_DESKTOP || ORRERY_PLANET_LABEL_MARGIN_TOP_DESKTOP);
  const marginTopPx = (parseFloat(marginTopVwStr) || 0.5) * window.innerWidth / 100;

  const resolvedSummary = {};
  const posToNEWS = { bottom: 'S', right: 'E', top: 'N', left: 'W' };

  for (const planetId of labeledPlanets) {
    const label = section.querySelector(`#orrery-${planetId}-label`) || section.querySelector(`.orrery-${planetId}-body .orrery-planet-label`);
    const imgRect = planetImgRects[planetId];
    if (!label || !imgRect) continue;

    const labelRect = label.getBoundingClientRect();
    const W = labelRect.width;
    const H = labelRect.height;
    if (W === 0 || H === 0) continue;

    const cx = imgRect.left + imgRect.width / 2;
    const cy = imgRect.top + imgRect.height / 2;

    const Rx = imgRect.width / 2;
    const Ry = (planetId === 'saturn') ? (imgRect.width / 4) : (imgRect.height / 2);

    let chosenCandidate = 'bottom';
    let foundValid = false;

    for (const cand of candidates) {
      let candRect;
      if (cand === 'bottom') {
        candRect = {
          left: cx - W / 2,
          right: cx + W / 2,
          top: cy + Ry + marginTopPx,
          bottom: cy + Ry + marginTopPx + H
        };
      } else if (cand === 'right') {
        candRect = {
          left: cx + Rx + marginTopPx,
          right: cx + Rx + marginTopPx + W,
          top: cy - H / 2,
          bottom: cy + H / 2
        };
      } else if (cand === 'top') {
        candRect = {
          left: cx - W / 2,
          right: cx + W / 2,
          top: cy - Ry - marginTopPx - H,
          bottom: cy - Ry - marginTopPx
        };
      } else if (cand === 'left') {
        candRect = {
          left: cx - Rx - marginTopPx - W,
          right: cx - Rx - marginTopPx,
          top: cy - H / 2,
          bottom: cy + H / 2
        };
      }

      let collides = false;
      for (const obs of obstacles) {
        // A label never collides with its own parent planet sphere
        if (obs.planetId === planetId && obs.type === 'body') continue;
        if (rectsOverlap(candRect, obs.rect, bufferPx)) {
          collides = true;
          console.log(`[Orrery] ${planetId} candidate ${posToNEWS[cand] || cand} collided with:`, obs.planetId, `(${obs.type})`);
          break;
        }
      }

      if (!collides) {
        chosenCandidate = cand;
        foundValid = true;
        // Register this label as an obstacle for subsequent inner planets
        obstacles.push({ type: 'label', planetId, rect: candRect });
        break;
      }
    }

    if (!foundValid) {
      chosenCandidate = 'bottom';
      const candRect = {
        left: cx - W / 2,
        right: cx + W / 2,
        top: cy + Ry + marginTopPx,
        bottom: cy + Ry + marginTopPx + H
      };
      obstacles.push({ type: 'label', planetId, rect: candRect });
    }

    resolvedSummary[planetId] = posToNEWS[chosenCandidate] || chosenCandidate;

    // Update transform if position changed
    if (label.dataset.pos !== chosenCandidate) {
      label.dataset.pos = chosenCandidate;
      label.style.transform = getOrreryLabelTransform(planetId, chosenCandidate);
    }
  }

  if (Object.keys(resolvedSummary).length > 0) {
    console.log('🪐 Orrery Labels Positioned (N E W S):', resolvedSummary);
  }
}

// Render and position the Orrery / Solar System planetary orbit ring section
export function createOrrerySectionIfMissing() {
  if (!ORRERY_ENABLED) {
    const existing = document.getElementById('orrery-section');
    if (existing) existing.remove();
    return;
  }

  // Ring radii with ORRERY_RADIUS = 35vw (SVG scale: (radius_vw / 35) * 50):
  // Saturn: 50.00, Jupiter: 42.86, Mars: 35.71, Earth: 28.57, Venus: 21.43, Mercury: 14.29
  const orreryTrackDefs = [
    { cls: 'orrery-orbit-track',   id: 'orrery-saturn-track',  r: '50.00' }, // Saturn   35vw outer ring (thick)
    { cls: 'orrery-jupiter-track', id: 'orrery-jupiter-track', r: '42.86' }, // Jupiter  30vw
    { cls: 'orrery-mars-track',    id: 'orrery-mars-track',    r: '35.71' }, // Mars     25vw
    { cls: 'orrery-earth-track',   id: 'orrery-earth-track',   r: '28.57' }, // Earth    20vw
    { cls: 'orrery-venus-track',   id: 'orrery-venus-track',   r: '21.43' }, // Venus    15vw
    { cls: 'orrery-mercury-track', id: 'orrery-mercury-track', r: '14.29' }, // Mercury  10vw
  ];

  function renderOrreryTracks(svgEl) {
    if (!svgEl) return;
    svgEl.innerHTML = '';
    const isMobile = window.innerWidth <= 767;

    // Render visible orbit track circles directly (without inline SVG <mask> in the DOM,
    // because iOS Safari dark-mode extensions invert white/black inside inline DOM <mask>
    // elements, flipping the mask so rings disappear everywhere except near the planets).
    orreryTrackDefs.forEach(({ cls, id, r }) => {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('class', cls);
      c.id = id;
      c.setAttribute('cx', '50');
      c.setAttribute('cy', '50');
      c.setAttribute('r', r);
      svgEl.appendChild(c);
    });

    if (ORRERY_RING_GAPS_ENABLED) {
      const gapScale = isMobile ? ORRERY_RING_GAP_SCALE_MOBILE : ORRERY_RING_GAP_SCALE_DESKTOP;
      const planetGaps = [
        { r: 50.00, gap: isMobile ? ORRERY_SATURN_GAP_RADIUS_MOBILE : ORRERY_SATURN_GAP_RADIUS_DESKTOP,   angle: parseFloat(isMobile ? ORRERY_SATURN_ORBIT_ANGLE_MOBILE : ORRERY_SATURN_ORBIT_ANGLE_DESKTOP) || 0 },
        { r: 42.86, gap: isMobile ? ORRERY_JUPITER_GAP_RADIUS_MOBILE : ORRERY_JUPITER_GAP_RADIUS_DESKTOP, angle: parseFloat(isMobile ? ORRERY_JUPITER_ORBIT_ANGLE_MOBILE : ORRERY_JUPITER_ORBIT_ANGLE_DESKTOP) || 0 },
        { r: 35.71, gap: isMobile ? ORRERY_MARS_GAP_RADIUS_MOBILE : ORRERY_MARS_GAP_RADIUS_DESKTOP,       angle: parseFloat(isMobile ? ORRERY_MARS_ORBIT_ANGLE_MOBILE : ORRERY_MARS_ORBIT_ANGLE_DESKTOP) || 0 },
        { r: 28.57, gap: isMobile ? ORRERY_EARTH_GAP_RADIUS_MOBILE : ORRERY_EARTH_GAP_RADIUS_DESKTOP,     angle: parseFloat(isMobile ? ORRERY_EARTH_ORBIT_ANGLE_MOBILE : ORRERY_EARTH_ORBIT_ANGLE_DESKTOP) || 0 },
        { r: 21.43, gap: isMobile ? ORRERY_VENUS_GAP_RADIUS_MOBILE : ORRERY_VENUS_GAP_RADIUS_DESKTOP,     angle: parseFloat(isMobile ? ORRERY_VENUS_ORBIT_ANGLE_MOBILE : ORRERY_VENUS_ORBIT_ANGLE_DESKTOP) || 0 },
        { r: 14.29, gap: isMobile ? ORRERY_MERCURY_GAP_RADIUS_MOBILE : ORRERY_MERCURY_GAP_RADIUS_DESKTOP, angle: parseFloat(isMobile ? ORRERY_MERCURY_ORBIT_ANGLE_MOBILE : ORRERY_MERCURY_ORBIT_ANGLE_DESKTOP) || 0 },
      ];

      // Build an isolated SVG alpha mask via data URI (CSS mask-image is an external image resource,
      // completely untouched by iPhone Safari dark-mode DOM walkers).
      // In CSS luminance/alpha masking, opaque white = 100% visible ring, transparent = planet gap cutout.
      const corePct = parseFloat(ORRERY_RING_GAP_CORE_PERCENT) || 28;
      const midPct = parseFloat(ORRERY_RING_GAP_MID_PERCENT) || 60;
      const circlesXml = planetGaps.map(({ r, gap, angle }) => {
        const rad = (parseFloat(gap) * gapScale).toFixed(2);
        const cy = (50 - r).toFixed(2);
        return `<g transform="rotate(${angle} 50 50)"><circle cx="50" cy="${cy}" r="${rad}" fill="url(#g)"/></g>`;
      }).join('');

      const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 104 104"><defs><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="black"/><stop offset="${corePct}%" stop-color="black"/><stop offset="${midPct}%" stop-color="#666666"/><stop offset="85%" stop-color="#cccccc"/><stop offset="100%" stop-color="white"/></radialGradient><mask id="m" maskUnits="userSpaceOnUse" x="-2" y="-2" width="104" height="104"><rect x="-2" y="-2" width="104" height="104" fill="white"/>${circlesXml}</mask></defs><rect x="-2" y="-2" width="104" height="104" fill="white" mask="url(#m)"/></svg>`;
      const encodedMask = `url("data:image/svg+xml;utf8,${encodeURIComponent(maskSvg)}")`;
      svgEl.style.webkitMaskImage = encodedMask;
      svgEl.style.maskImage = encodedMask;
      svgEl.style.webkitMaskSize = '100% 100%';
      svgEl.style.maskSize = '100% 100%';
      svgEl.style.webkitMaskRepeat = 'no-repeat';
      svgEl.style.maskRepeat = 'no-repeat';
    } else {
      svgEl.style.webkitMaskImage = 'none';
      svgEl.style.maskImage = 'none';
    }
  }

  const planetShadowDefs = [
    { armCls: 'orrery-saturn-arm',  bodyCls: 'orrery-saturn-body',  imgCls: 'orrery-saturn-img',  url: ORRERY_SATURN_IMAGE_URL  || 'img/p-sa.png' },
    { armCls: 'orrery-jupiter-arm', bodyCls: 'orrery-jupiter-body', imgCls: 'orrery-jupiter-img', url: ORRERY_JUPITER_IMAGE_URL || 'img/p-ju.png' },
    { armCls: 'orrery-mars-arm',    bodyCls: 'orrery-mars-body',    imgCls: 'orrery-mars-img',    url: ORRERY_MARS_IMAGE_URL    || 'img/p-ma.png' },
    { armCls: 'orrery-earth-arm',   bodyCls: 'orrery-earth-body',   imgCls: 'orrery-earth-img',   url: ORRERY_EARTH_IMAGE_URL   || 'img/p-ea.png' },
    { armCls: 'orrery-venus-arm',   bodyCls: 'orrery-venus-body',   imgCls: 'orrery-venus-img',   url: ORRERY_VENUS_IMAGE_URL   || 'img/p-ve.png' },
    { armCls: 'orrery-mercury-arm', bodyCls: 'orrery-mercury-body', imgCls: 'orrery-mercury-img', url: ORRERY_MERCURY_IMAGE_URL || 'img/p-me.png' },
  ];

  function ensureOrreryShadowsLayer(container) {
    if (!container) return;
    let shadowsLayer = container.querySelector('.orrery-shadows-layer');
    if (!ORRERY_PLANET_SHADOW_ENABLED) {
      if (shadowsLayer) shadowsLayer.remove();
      return;
    }
    if (!shadowsLayer) {
      shadowsLayer = document.createElement('div');
      shadowsLayer.className = 'orrery-shadows-layer';
      const sunBody = container.querySelector('.orrery-sun-body');
      if (sunBody) {
        container.insertBefore(shadowsLayer, sunBody);
      } else {
        container.appendChild(shadowsLayer);
      }
    }
    planetShadowDefs.forEach(({ armCls, bodyCls, imgCls, url }) => {
      let arm = shadowsLayer.querySelector('.' + armCls);
      if (!arm) {
        arm = document.createElement('div');
        arm.className = armCls;
        const body = document.createElement('div');
        body.className = bodyCls;
        const img = document.createElement('img');
        img.className = `${imgCls} orrery-shadow-img`;
        img.src = url;
        img.alt = '';
        img.draggable = false;
        body.appendChild(img);
        if (armCls === 'orrery-earth-arm' && ORRERY_MOON_ENABLED) {
          const moonArm = document.createElement('div');
          moonArm.className = 'orrery-moon-arm';
          const moonBody = document.createElement('div');
          moonBody.className = 'orrery-moon-body';
          const moonImg = document.createElement('img');
          moonImg.className = 'orrery-moon-img orrery-shadow-img';
          moonImg.src = ORRERY_MOON_IMAGE_URL || 'img/p-mo.png';
          moonImg.alt = '';
          moonImg.draggable = false;
          moonBody.appendChild(moonImg);
          moonArm.appendChild(moonBody);
          body.appendChild(moonArm);
        }
        arm.appendChild(body);
        shadowsLayer.appendChild(arm);
      } else {
        const img = arm.querySelector('.orrery-shadow-img');
        if (img && url && img.getAttribute('src') !== url) img.src = url;
      }
    });
  }

  // Helper function for planet labels (scoped for both initial creation and DOM sync branches)
  function addPlanetLabel(body, shortName, distM, planetId) {
    if (!ORRERY_PLANET_LABELS_ENABLED) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'orrery-label-wrapper';
    wrapper.style.position = 'absolute';
    wrapper.style.top = '50%';
    wrapper.style.left = '50%';
    wrapper.style.width = '0';
    wrapper.style.height = '0';
    // Force 0 axial tilt on the wrapper so text stays horizontal
    wrapper.style.setProperty(`--orrery-${planetId}-axial-tilt`, '0deg');
    wrapper.style.transform = `rotate(calc(-1 * var(--orrery-${planetId}-orbit-angle, 0deg)))`;
    wrapper.style.animation = `var(--orrery-${planetId}-counter-animation, none)`;

    const label = document.createElement('div');
    label.className = 'orrery-planet-label';
    label.id = `orrery-${planetId}-label`;
    label.dataset.pos = 'bottom';
    
    let tempForColor = 60;
    if (distM < 50) tempForColor = 60;
    else if (distM >= 50 && distM < 100) tempForColor = 70;
    else if (distM >= 100 && distM < 500) tempForColor = 80;
    else if (distM >= 500 && distM < 1000) tempForColor = 90;
    else tempForColor = 100;
    
    const color = typeof tempToColor === 'function' ? tempToColor(tempForColor) : '#FFF';
    label.style.color = color;
    
    // Predict trend
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const distNowExact = calcPlanetDistanceToEarth(planetId, null, true);
    const distTomorrowExact = calcPlanetDistanceToEarth(planetId, tomorrow, true);
    
    let arrowClass = 'fa-arrows-up-down';
    if (distTomorrowExact > distNowExact) arrowClass = 'fa-arrow-up';
    else if (distTomorrowExact < distNowExact) arrowClass = 'fa-arrow-down';

    label.innerHTML = `&nbsp;&nbsp;${shortName} ${distM}M&nbsp;&nbsp;<i class="fa-solid ${arrowClass}" style="font-size: 0.8em; opacity: 0.7;"></i>`;
    label.style.transform = getOrreryLabelTransform(planetId, 'bottom');
    
    wrapper.appendChild(label);
    body.appendChild(wrapper);
  }

  const mainContainer = document.querySelector('main.content') || document.querySelector('main') || document.body;
  let section = document.getElementById('orrery-section');

  if (!section) {
    section = document.createElement('div');
    section.id = 'orrery-section';
    section.className = 'orrery-section';
    
    const ringContainer = document.createElement('div');
    ringContainer.className = 'orrery-ring-container';
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'orrery-svg');
    svg.setAttribute('viewBox', '-5 -5 110 110');
    renderOrreryTracks(svg);
    ringContainer.appendChild(svg);
    ensureOrreryShadowsLayer(ringContainer);

    // Create Central Sun
    const sunBody = document.createElement('div');
    sunBody.className = 'orrery-sun-body';
    sunBody.id = 'orrery-sun-body';

    const sunImg = document.createElement('img');
    sunImg.className = 'orrery-sun-img orrery-sun-img-primary';
    sunImg.id = 'orrery-sun-img';
    sunImg.src = ORRERY_SUN_IMAGE_URL || 'img/p-su.png';
    sunImg.alt = 'Sun';
    sunImg.draggable = false;
    sunBody.appendChild(sunImg);

    const sunImgSizzle = document.createElement('img');
    sunImgSizzle.className = 'orrery-sun-img orrery-sun-img-sizzle';
    sunImgSizzle.id = 'orrery-sun-img-sizzle';
    sunImgSizzle.src = ORRERY_SUN_IMAGE_URL || 'img/p-su.png';
    sunImgSizzle.alt = 'Sun Sizzle';
    sunImgSizzle.draggable = false;
    sunBody.appendChild(sunImgSizzle);

    ringContainer.appendChild(sunBody);

    // Create Saturn orbit arm and body
    const saturnArm = document.createElement('div');
    saturnArm.className = 'orrery-saturn-arm';
    saturnArm.id = 'orrery-saturn-arm';

    const saturnBody = document.createElement('div');
    saturnBody.className = 'orrery-saturn-body';
    saturnBody.id = 'orrery-saturn-body';

    const saturnImg = document.createElement('img');
    saturnImg.className = 'orrery-saturn-img';
    saturnImg.id = 'orrery-saturn-img';
    saturnImg.src = ORRERY_SATURN_IMAGE_URL || 'img/p-sa.png';
    saturnImg.alt = 'Saturn';
    saturnImg.draggable = false;

    saturnBody.appendChild(saturnImg);
    addPlanetLabel(saturnBody, 'Sa', calcPlanetDistanceToEarth('saturn'), 'saturn');
    saturnArm.appendChild(saturnBody);
    ringContainer.appendChild(saturnArm);

    // Create Jupiter orbit arm and body (inside Saturn)
    const jupiterArm = document.createElement('div');
    jupiterArm.className = 'orrery-jupiter-arm';
    jupiterArm.id = 'orrery-jupiter-arm';

    const jupiterBody = document.createElement('div');
    jupiterBody.className = 'orrery-jupiter-body';
    jupiterBody.id = 'orrery-jupiter-body';

    const jupiterImg = document.createElement('img');
    jupiterImg.className = 'orrery-jupiter-img';
    jupiterImg.id = 'orrery-jupiter-img';
    jupiterImg.src = ORRERY_JUPITER_IMAGE_URL || 'img/p-ju.png';
    jupiterImg.alt = 'Jupiter';
    jupiterImg.draggable = false;

    jupiterBody.appendChild(jupiterImg);
    addPlanetLabel(jupiterBody, 'Ju', calcPlanetDistanceToEarth('jupiter'), 'jupiter');
    updateJupiterMoons(jupiterBody);
    jupiterArm.appendChild(jupiterBody);
    ringContainer.appendChild(jupiterArm);

    // Create Mars orbit arm and body
    const marsArm = document.createElement('div');
    marsArm.className = 'orrery-mars-arm'; marsArm.id = 'orrery-mars-arm';
    const marsBody = document.createElement('div');
    marsBody.className = 'orrery-mars-body'; marsBody.id = 'orrery-mars-body';
    const marsImg = document.createElement('img');
    marsImg.className = 'orrery-mars-img'; marsImg.id = 'orrery-mars-img';
    marsImg.src = ORRERY_MARS_IMAGE_URL || 'img/p-ma.png'; marsImg.alt = 'Mars'; marsImg.draggable = false;
    marsBody.appendChild(marsImg);
    addPlanetLabel(marsBody, 'Ma', calcPlanetDistanceToEarth('mars'), 'mars');
    marsArm.appendChild(marsBody); ringContainer.appendChild(marsArm);

    // Create Earth orbit arm and body
    const earthArm = document.createElement('div');
    earthArm.className = 'orrery-earth-arm'; earthArm.id = 'orrery-earth-arm';
    const earthBody = document.createElement('div');
    earthBody.className = 'orrery-earth-body'; earthBody.id = 'orrery-earth-body';
    const earthImg = document.createElement('img');
    earthImg.className = 'orrery-earth-img'; earthImg.id = 'orrery-earth-img';
    earthImg.src = ORRERY_EARTH_IMAGE_URL || 'img/p-ea.png'; earthImg.alt = 'Earth'; earthImg.draggable = false;
    earthBody.appendChild(earthImg);
    // Earth has no label as requested

    // Moon orbit track circle around Earth
    const moonTrack = document.createElement('div');
    moonTrack.className = 'orrery-moon-track'; moonTrack.id = 'orrery-moon-track';
    earthBody.appendChild(moonTrack);

    // Moon orbit arm, body and image
    const moonArm = document.createElement('div');
    moonArm.className = 'orrery-moon-arm'; moonArm.id = 'orrery-moon-arm';
    const moonBody = document.createElement('div');
    moonBody.className = 'orrery-moon-body'; moonBody.id = 'orrery-moon-body';
    const moonImg = document.createElement('img');
    moonImg.className = 'orrery-moon-img'; moonImg.id = 'orrery-moon-img';
    moonImg.src = ORRERY_MOON_IMAGE_URL || 'img/p-mo.png'; moonImg.alt = 'Moon'; moonImg.draggable = false;
    moonBody.appendChild(moonImg); moonArm.appendChild(moonBody);
    earthBody.appendChild(moonArm);

    earthArm.appendChild(earthBody); ringContainer.appendChild(earthArm);

    // Create Venus orbit arm and body
    const venusArm = document.createElement('div');
    venusArm.className = 'orrery-venus-arm'; venusArm.id = 'orrery-venus-arm';
    const venusBody = document.createElement('div');
    venusBody.className = 'orrery-venus-body'; venusBody.id = 'orrery-venus-body';
    const venusImg = document.createElement('img');
    venusImg.className = 'orrery-venus-img'; venusImg.id = 'orrery-venus-img';
    venusImg.src = ORRERY_VENUS_IMAGE_URL || 'img/p-ve.png'; venusImg.alt = 'Venus'; venusImg.draggable = false;
    venusBody.appendChild(venusImg);
    addPlanetLabel(venusBody, 'Ve', calcPlanetDistanceToEarth('venus'), 'venus');
    venusArm.appendChild(venusBody); ringContainer.appendChild(venusArm);

    // Create Mercury orbit arm and body
    const mercuryArm = document.createElement('div');
    mercuryArm.className = 'orrery-mercury-arm'; mercuryArm.id = 'orrery-mercury-arm';
    const mercuryBody = document.createElement('div');
    mercuryBody.className = 'orrery-mercury-body'; mercuryBody.id = 'orrery-mercury-body';
    const mercuryImg = document.createElement('img');
    mercuryImg.className = 'orrery-mercury-img'; mercuryImg.id = 'orrery-mercury-img';
    mercuryImg.src = ORRERY_MERCURY_IMAGE_URL || 'img/p-me.png'; mercuryImg.alt = 'Mercury'; mercuryImg.draggable = false;
    mercuryBody.appendChild(mercuryImg);
    addPlanetLabel(mercuryBody, 'Me', calcPlanetDistanceToEarth('mercury'), 'mercury');
    mercuryArm.appendChild(mercuryBody); ringContainer.appendChild(mercuryArm);

    section.appendChild(ringContainer);
  } else {
    // Sync ALL SVG track circles and mask
    const svg = section.querySelector('.orrery-svg');
    if (svg) {
      renderOrreryTracks(svg);
    }

    const ringContainer = section.querySelector('.orrery-ring-container');
    if (ringContainer) {
      ensureOrreryShadowsLayer(ringContainer);
      let sunBody = ringContainer.querySelector('.orrery-sun-body');
      if (!sunBody) {
        sunBody = document.createElement('div');
        sunBody.className = 'orrery-sun-body';
        sunBody.id = 'orrery-sun-body';

        const sunImg = document.createElement('img');
        sunImg.className = 'orrery-sun-img orrery-sun-img-primary';
        sunImg.id = 'orrery-sun-img';
        sunImg.src = ORRERY_SUN_IMAGE_URL || 'img/p-su.png';
        sunImg.alt = 'Sun';
        sunImg.draggable = false;
        sunBody.appendChild(sunImg);

        const sunImgSizzle = document.createElement('img');
        sunImgSizzle.className = 'orrery-sun-img orrery-sun-img-sizzle';
        sunImgSizzle.id = 'orrery-sun-img-sizzle';
        sunImgSizzle.src = ORRERY_SUN_IMAGE_URL || 'img/p-su.png';
        sunImgSizzle.alt = 'Sun Sizzle';
        sunImgSizzle.draggable = false;
        sunBody.appendChild(sunImgSizzle);

        ringContainer.appendChild(sunBody);
      } else {
        let sunImg = sunBody.querySelector('#orrery-sun-img') || sunBody.querySelector('.orrery-sun-img-primary');
        if (!sunImg) {
          sunImg = sunBody.querySelector('.orrery-sun-img');
        }
        if (sunImg && ORRERY_SUN_IMAGE_URL && sunImg.getAttribute('src') !== ORRERY_SUN_IMAGE_URL) {
          sunImg.src = ORRERY_SUN_IMAGE_URL;
        }
        let sunImgSizzle = sunBody.querySelector('#orrery-sun-img-sizzle') || sunBody.querySelector('.orrery-sun-img-sizzle');
        if (!sunImgSizzle) {
          sunImgSizzle = document.createElement('img');
          sunImgSizzle.className = 'orrery-sun-img orrery-sun-img-sizzle';
          sunImgSizzle.id = 'orrery-sun-img-sizzle';
          sunImgSizzle.src = ORRERY_SUN_IMAGE_URL || 'img/p-su.png';
          sunImgSizzle.alt = 'Sun Sizzle';
          sunImgSizzle.draggable = false;
          sunBody.appendChild(sunImgSizzle);
        } else if (ORRERY_SUN_IMAGE_URL && sunImgSizzle.getAttribute('src') !== ORRERY_SUN_IMAGE_URL) {
          sunImgSizzle.src = ORRERY_SUN_IMAGE_URL;
        }
      }

      let saturnArm = ringContainer.querySelector('.orrery-saturn-arm');
      if (!saturnArm) {
        saturnArm = document.createElement('div');
        saturnArm.className = 'orrery-saturn-arm';
        saturnArm.id = 'orrery-saturn-arm';

        const saturnBody = document.createElement('div');
        saturnBody.className = 'orrery-saturn-body';
        saturnBody.id = 'orrery-saturn-body';

        const saturnImg = document.createElement('img');
        saturnImg.className = 'orrery-saturn-img';
        saturnImg.id = 'orrery-saturn-img';
        saturnImg.src = ORRERY_SATURN_IMAGE_URL || 'img/p-sa.png';
        saturnImg.alt = 'Saturn';
        saturnImg.draggable = false;

        saturnBody.appendChild(saturnImg);
        saturnArm.appendChild(saturnBody);
        ringContainer.appendChild(saturnArm);
      } else {
        const saturnImg = saturnArm.querySelector('.orrery-saturn-img');
        if (saturnImg && ORRERY_SATURN_IMAGE_URL && saturnImg.getAttribute('src') !== ORRERY_SATURN_IMAGE_URL) {
          saturnImg.src = ORRERY_SATURN_IMAGE_URL;
        }
      }

      // Ensure Jupiter arm exists
      let jupiterArm = ringContainer.querySelector('.orrery-jupiter-arm');
      if (!jupiterArm) {
        jupiterArm = document.createElement('div');
        jupiterArm.className = 'orrery-jupiter-arm';
        jupiterArm.id = 'orrery-jupiter-arm';

        const jupiterBody = document.createElement('div');
        jupiterBody.className = 'orrery-jupiter-body';
        jupiterBody.id = 'orrery-jupiter-body';

        const jupiterImg = document.createElement('img');
        jupiterImg.className = 'orrery-jupiter-img';
        jupiterImg.id = 'orrery-jupiter-img';
        jupiterImg.src = ORRERY_JUPITER_IMAGE_URL || 'img/p-ju.png';
        jupiterImg.alt = 'Jupiter';
        jupiterImg.draggable = false;

        jupiterBody.appendChild(jupiterImg);
        updateJupiterMoons(jupiterBody);
        jupiterArm.appendChild(jupiterBody);
        ringContainer.appendChild(jupiterArm);
      } else {
        const jupiterImg = jupiterArm.querySelector('.orrery-jupiter-img');
        if (jupiterImg && ORRERY_JUPITER_IMAGE_URL && jupiterImg.getAttribute('src') !== ORRERY_JUPITER_IMAGE_URL) {
          jupiterImg.src = ORRERY_JUPITER_IMAGE_URL;
        }
        const jupiterBody = jupiterArm.querySelector('.orrery-jupiter-body');
        if (jupiterBody) updateJupiterMoons(jupiterBody);
      }

      // Helper: ensure a planet arm exists — const arrow fn is valid in strict-mode blocks
      const ensurePlanetArm = (cls, armId, imgCls, imgId, imageUrl) => {
        let arm = ringContainer.querySelector('.' + cls);
        if (!arm) {
          arm = document.createElement('div');
          arm.className = cls; arm.id = armId;
          const body = document.createElement('div');
          body.className = cls.replace('-arm', '-body'); body.id = armId.replace('-arm', '-body');
          const img = document.createElement('img');
          img.className = imgCls; img.id = imgId;
          img.src = imageUrl; img.alt = armId.replace('orrery-', '').replace('-arm', ''); img.draggable = false;
          body.appendChild(img); arm.appendChild(body); ringContainer.appendChild(arm);
        } else {
          const img = arm.querySelector('.' + imgCls);
          if (img && imageUrl && img.getAttribute('src') !== imageUrl) img.src = imageUrl;
        }
      };

      ensurePlanetArm('orrery-mars-arm',    'orrery-mars-arm',    'orrery-mars-img',    'orrery-mars-img',    ORRERY_MARS_IMAGE_URL    || 'img/p-ma.png');
      ensurePlanetArm('orrery-earth-arm',   'orrery-earth-arm',   'orrery-earth-img',   'orrery-earth-img',   ORRERY_EARTH_IMAGE_URL   || 'img/p-ea.png');

      // Ensure Moon track and arm exist inside Earth body
      const earthBodyEl = ringContainer.querySelector('.orrery-earth-body');
      if (earthBodyEl) {
        if (!earthBodyEl.querySelector('.orrery-moon-track')) {
          const moonTrack = document.createElement('div');
          moonTrack.className = 'orrery-moon-track';
          moonTrack.id = 'orrery-moon-track';
          earthBodyEl.appendChild(moonTrack);
        }
        let moonArm = earthBodyEl.querySelector('.orrery-moon-arm');
        if (!moonArm) {
          moonArm = document.createElement('div');
          moonArm.className = 'orrery-moon-arm';
          moonArm.id = 'orrery-moon-arm';
          const moonBody = document.createElement('div');
          moonBody.className = 'orrery-moon-body';
          moonBody.id = 'orrery-moon-body';
          const moonImg = document.createElement('img');
          moonImg.className = 'orrery-moon-img';
          moonImg.id = 'orrery-moon-img';
          moonImg.src = ORRERY_MOON_IMAGE_URL || 'img/p-mo.png';
          moonImg.alt = 'Moon';
          moonImg.draggable = false;
          moonBody.appendChild(moonImg);
          moonArm.appendChild(moonBody);
          earthBodyEl.appendChild(moonArm);
        } else {
          const moonImg = moonArm.querySelector('.orrery-moon-img');
          if (moonImg && ORRERY_MOON_IMAGE_URL && moonImg.getAttribute('src') !== ORRERY_MOON_IMAGE_URL) {
            moonImg.src = ORRERY_MOON_IMAGE_URL;
          }
        }
      }

      ensurePlanetArm('orrery-venus-arm',   'orrery-venus-arm',   'orrery-venus-img',   'orrery-venus-img',   ORRERY_VENUS_IMAGE_URL   || 'img/p-ve.png');
      ensurePlanetArm('orrery-mercury-arm', 'orrery-mercury-arm', 'orrery-mercury-img', 'orrery-mercury-img', ORRERY_MERCURY_IMAGE_URL || 'img/p-me.png');

      // Ensure labels exist for all 5 planets in case of hot-reload or partial DOM reuse
      const ensurePlanetLabel = (planetId, shortName) => {
        const body = ringContainer.querySelector(`.orrery-${planetId}-body`);
        if (body && !body.querySelector('.orrery-planet-label')) {
          addPlanetLabel(body, shortName, calcPlanetDistanceToEarth(planetId), planetId);
        }
      };
      ensurePlanetLabel('saturn', 'Sa');
      ensurePlanetLabel('jupiter', 'Ju');
      ensurePlanetLabel('mars', 'Ma');
      ensurePlanetLabel('venus', 'Ve');
      ensurePlanetLabel('mercury', 'Me');
    }
  }

  // Position directly below #sun-image-spacer (or celestial row)
  const sunSpacer = document.getElementById('sun-image-spacer');
  const sunsRow = document.getElementById('suns-row-wrapper');
  const singleSunCol = document.querySelector('.sun-column.single-mode');
  const locSwitcher = document.getElementById('weather-location-switcher');

  let rowAnchor = null;
  if (sunSpacer && sunSpacer.parentNode === mainContainer) {
    rowAnchor = sunSpacer;
  } else if (sunsRow && sunsRow.parentNode === mainContainer) {
    rowAnchor = sunsRow;
  } else if (singleSunCol && singleSunCol.parentNode === mainContainer) {
    rowAnchor = singleSunCol;
  }

  if (rowAnchor && rowAnchor.parentNode === mainContainer) {
    if (rowAnchor.nextSibling !== section) {
      mainContainer.insertBefore(section, rowAnchor.nextSibling);
    }
  } else if (locSwitcher && locSwitcher.parentNode === mainContainer) {
    mainContainer.insertBefore(section, locSwitcher);
  } else if (section.parentNode !== mainContainer) {
    mainContainer.appendChild(section);
  }

  // Immediately synchronize CSS animations on the central sun layers
  syncOrrerySunAnimations();

  // Perform startup collision check and 90-degree CCW avoidance for planet labels
  resolveOrreryLabelCollisions();
  requestAnimationFrame(() => {
    resolveOrreryLabelCollisions();
  });
}
