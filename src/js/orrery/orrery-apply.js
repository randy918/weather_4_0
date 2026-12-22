// =============================================================================
// orrery/orrery-apply.js
// Applies orrery configuration and exposes it on window.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { ORRERY_EARTH_AXIAL_TILT_DESKTOP, ORRERY_EARTH_AXIAL_TILT_MOBILE, ORRERY_EARTH_GLOW_BLUR_DESKTOP, ORRERY_EARTH_GLOW_BLUR_MOBILE, ORRERY_EARTH_GLOW_COLOR, ORRERY_EARTH_HEIGHT_DESKTOP, ORRERY_EARTH_HEIGHT_MOBILE, ORRERY_EARTH_KEEP_AXIAL_TILT, ORRERY_EARTH_OPACITY, ORRERY_EARTH_ORBIT_ANGLE_DESKTOP, ORRERY_EARTH_ORBIT_ANGLE_MOBILE, ORRERY_EARTH_ORBIT_PERIOD_DESKTOP, ORRERY_EARTH_ORBIT_PERIOD_MOBILE, ORRERY_EARTH_RADIAL_OFFSET_DESKTOP, ORRERY_EARTH_RADIAL_OFFSET_MOBILE, ORRERY_EARTH_RING_RADIUS_DESKTOP, ORRERY_EARTH_RING_RADIUS_MOBILE, ORRERY_EARTH_ROTATION_DIRECTION, ORRERY_EARTH_ROTATION_ENABLED, ORRERY_EARTH_WIDTH_DESKTOP, ORRERY_EARTH_WIDTH_MOBILE, ORRERY_EARTH_Z_INDEX, ORRERY_JUPITER_AXIAL_TILT_DESKTOP, ORRERY_JUPITER_AXIAL_TILT_MOBILE, ORRERY_JUPITER_GLOW_BLUR_DESKTOP, ORRERY_JUPITER_GLOW_BLUR_MOBILE, ORRERY_JUPITER_GLOW_COLOR, ORRERY_JUPITER_HEIGHT_DESKTOP, ORRERY_JUPITER_HEIGHT_MOBILE, ORRERY_JUPITER_KEEP_AXIAL_TILT, ORRERY_JUPITER_MOONS_ENABLED, ORRERY_JUPITER_MOONS_GLOW_BLUR_DESKTOP, ORRERY_JUPITER_MOONS_GLOW_BLUR_MOBILE, ORRERY_JUPITER_MOONS_GLOW_COLOR, ORRERY_JUPITER_MOONS_Y_OFFSET_DESKTOP, ORRERY_JUPITER_MOONS_Y_OFFSET_MOBILE, ORRERY_JUPITER_OPACITY, ORRERY_JUPITER_ORBIT_ANGLE_DESKTOP, ORRERY_JUPITER_ORBIT_ANGLE_MOBILE, ORRERY_JUPITER_ORBIT_PERIOD_DESKTOP, ORRERY_JUPITER_ORBIT_PERIOD_MOBILE, ORRERY_JUPITER_RADIAL_OFFSET_DESKTOP, ORRERY_JUPITER_RADIAL_OFFSET_MOBILE, ORRERY_JUPITER_RING_RADIUS_DESKTOP, ORRERY_JUPITER_RING_RADIUS_MOBILE, ORRERY_JUPITER_ROTATION_DIRECTION, ORRERY_JUPITER_ROTATION_ENABLED, ORRERY_JUPITER_WIDTH_DESKTOP, ORRERY_JUPITER_WIDTH_MOBILE, ORRERY_JUPITER_Z_INDEX, ORRERY_LABEL_COLLISION_BUFFER_DESKTOP, ORRERY_LABEL_COLLISION_BUFFER_MOBILE, ORRERY_LABEL_TRANSITION_DURATION, ORRERY_MARGIN_BOTTOM_DESKTOP, ORRERY_MARGIN_BOTTOM_MOBILE, ORRERY_MARGIN_TOP_DESKTOP, ORRERY_MARGIN_TOP_MOBILE, ORRERY_MARS_AXIAL_TILT_DESKTOP, ORRERY_MARS_AXIAL_TILT_MOBILE, ORRERY_MARS_GLOW_BLUR_DESKTOP, ORRERY_MARS_GLOW_BLUR_MOBILE, ORRERY_MARS_GLOW_COLOR, ORRERY_MARS_HEIGHT_DESKTOP, ORRERY_MARS_HEIGHT_MOBILE, ORRERY_MARS_KEEP_AXIAL_TILT, ORRERY_MARS_OPACITY, ORRERY_MARS_ORBIT_ANGLE_DESKTOP, ORRERY_MARS_ORBIT_ANGLE_MOBILE, ORRERY_MARS_ORBIT_PERIOD_DESKTOP, ORRERY_MARS_ORBIT_PERIOD_MOBILE, ORRERY_MARS_RADIAL_OFFSET_DESKTOP, ORRERY_MARS_RADIAL_OFFSET_MOBILE, ORRERY_MARS_RING_RADIUS_DESKTOP, ORRERY_MARS_RING_RADIUS_MOBILE, ORRERY_MARS_ROTATION_DIRECTION, ORRERY_MARS_ROTATION_ENABLED, ORRERY_MARS_WIDTH_DESKTOP, ORRERY_MARS_WIDTH_MOBILE, ORRERY_MARS_Z_INDEX, ORRERY_MERCURY_AXIAL_TILT_DESKTOP, ORRERY_MERCURY_AXIAL_TILT_MOBILE, ORRERY_MERCURY_GLOW_BLUR_DESKTOP, ORRERY_MERCURY_GLOW_BLUR_MOBILE, ORRERY_MERCURY_GLOW_COLOR, ORRERY_MERCURY_HEIGHT_DESKTOP, ORRERY_MERCURY_HEIGHT_MOBILE, ORRERY_MERCURY_KEEP_AXIAL_TILT, ORRERY_MERCURY_OPACITY, ORRERY_MERCURY_ORBIT_ANGLE_DESKTOP, ORRERY_MERCURY_ORBIT_ANGLE_MOBILE, ORRERY_MERCURY_ORBIT_PERIOD_DESKTOP, ORRERY_MERCURY_ORBIT_PERIOD_MOBILE, ORRERY_MERCURY_RADIAL_OFFSET_DESKTOP, ORRERY_MERCURY_RADIAL_OFFSET_MOBILE, ORRERY_MERCURY_RING_RADIUS_DESKTOP, ORRERY_MERCURY_RING_RADIUS_MOBILE, ORRERY_MERCURY_ROTATION_DIRECTION, ORRERY_MERCURY_ROTATION_ENABLED, ORRERY_MERCURY_WIDTH_DESKTOP, ORRERY_MERCURY_WIDTH_MOBILE, ORRERY_MERCURY_Z_INDEX, ORRERY_MOON_AXIAL_TILT_DESKTOP, ORRERY_MOON_AXIAL_TILT_MOBILE, ORRERY_MOON_DISTANCE_DESKTOP, ORRERY_MOON_DISTANCE_MOBILE, ORRERY_MOON_ENABLED, ORRERY_MOON_GLOW_BLUR_DESKTOP, ORRERY_MOON_GLOW_BLUR_MOBILE, ORRERY_MOON_GLOW_COLOR, ORRERY_MOON_HEIGHT_DESKTOP, ORRERY_MOON_HEIGHT_MOBILE, ORRERY_MOON_KEEP_AXIAL_TILT, ORRERY_MOON_OPACITY, ORRERY_MOON_ORBIT_ANGLE_DESKTOP, ORRERY_MOON_ORBIT_ANGLE_MOBILE, ORRERY_MOON_ORBIT_PERIOD_DESKTOP, ORRERY_MOON_ORBIT_PERIOD_MOBILE, ORRERY_MOON_RADIAL_OFFSET_DESKTOP, ORRERY_MOON_RADIAL_OFFSET_MOBILE, ORRERY_MOON_ROTATION_DIRECTION, ORRERY_MOON_ROTATION_ENABLED, ORRERY_MOON_TRACK_COLOR, ORRERY_MOON_TRACK_ENABLED, ORRERY_MOON_TRACK_OPACITY, ORRERY_MOON_TRACK_WIDTH_DESKTOP, ORRERY_MOON_TRACK_WIDTH_MOBILE, ORRERY_MOON_WIDTH_DESKTOP, ORRERY_MOON_WIDTH_MOBILE, ORRERY_MOON_Z_INDEX, ORRERY_PLANET_LABEL_FONT_SIZE_DESKTOP, ORRERY_PLANET_LABEL_FONT_SIZE_MOBILE, ORRERY_PLANET_LABEL_GAP_DESKTOP, ORRERY_PLANET_LABEL_GAP_MOBILE, ORRERY_PLANET_LABEL_MARGIN_TOP_DESKTOP, ORRERY_PLANET_LABEL_MARGIN_TOP_MOBILE, ORRERY_PLANET_SHADOW_BLUR_DESKTOP, ORRERY_PLANET_SHADOW_BLUR_MOBILE, ORRERY_PLANET_SHADOW_COLOR, ORRERY_PLANET_SHADOW_X_DESKTOP, ORRERY_PLANET_SHADOW_X_MOBILE, ORRERY_PLANET_SHADOW_Y_DESKTOP, ORRERY_PLANET_SHADOW_Y_MOBILE, ORRERY_RADIUS_DESKTOP, ORRERY_RADIUS_MOBILE, ORRERY_SATURN_AXIAL_TILT_DESKTOP, ORRERY_SATURN_AXIAL_TILT_MOBILE, ORRERY_SATURN_GLOW_BLUR_DESKTOP, ORRERY_SATURN_GLOW_BLUR_MOBILE, ORRERY_SATURN_GLOW_COLOR, ORRERY_SATURN_HEIGHT_DESKTOP, ORRERY_SATURN_HEIGHT_MOBILE, ORRERY_SATURN_KEEP_AXIAL_TILT, ORRERY_SATURN_OPACITY, ORRERY_SATURN_ORBIT_ANGLE_DESKTOP, ORRERY_SATURN_ORBIT_ANGLE_MOBILE, ORRERY_SATURN_ORBIT_PERIOD_DESKTOP, ORRERY_SATURN_ORBIT_PERIOD_MOBILE, ORRERY_SATURN_RADIAL_OFFSET_DESKTOP, ORRERY_SATURN_RADIAL_OFFSET_MOBILE, ORRERY_SATURN_ROTATION_DIRECTION, ORRERY_SATURN_ROTATION_ENABLED, ORRERY_SATURN_TRACK_WIDTH_DESKTOP, ORRERY_SATURN_TRACK_WIDTH_MOBILE, ORRERY_SATURN_WIDTH_DESKTOP, ORRERY_SATURN_WIDTH_MOBILE, ORRERY_SATURN_Z_INDEX, ORRERY_SUN_BLEND_MODE, ORRERY_SUN_ENABLED, ORRERY_SUN_GLOW_BLUR_DESKTOP, ORRERY_SUN_GLOW_BLUR_MOBILE, ORRERY_SUN_GLOW_COLOR, ORRERY_SUN_HEIGHT_DESKTOP, ORRERY_SUN_HEIGHT_MOBILE, ORRERY_SUN_OPACITY, ORRERY_SUN_PRIMARY_Z_INDEX, ORRERY_SUN_ROTATION_DIRECTION, ORRERY_SUN_ROTATION_ENABLED, ORRERY_SUN_ROTATION_PERIOD_DESKTOP, ORRERY_SUN_ROTATION_PERIOD_MOBILE, ORRERY_SUN_SCALE_DESKTOP, ORRERY_SUN_SCALE_MOBILE, ORRERY_SUN_SIZZLE_BLEND_MODE, ORRERY_SUN_SIZZLE_ENABLED, ORRERY_SUN_SIZZLE_OPACITY_DESKTOP, ORRERY_SUN_SIZZLE_OPACITY_MOBILE, ORRERY_SUN_SIZZLE_ROTATION_DIRECTION, ORRERY_SUN_SIZZLE_ROTATION_ENABLED, ORRERY_SUN_SIZZLE_ROTATION_PERIOD_DESKTOP, ORRERY_SUN_SIZZLE_ROTATION_PERIOD_MOBILE, ORRERY_SUN_SIZZLE_Z_INDEX, ORRERY_SUN_WIDTH_DESKTOP, ORRERY_SUN_WIDTH_MOBILE, ORRERY_SUN_Z_INDEX, ORRERY_TOP_OFFSET_DESKTOP, ORRERY_TOP_OFFSET_MOBILE, ORRERY_TRACK_COLOR, ORRERY_TRACK_WIDTH_DESKTOP, ORRERY_TRACK_WIDTH_MOBILE, ORRERY_VENUS_AXIAL_TILT_DESKTOP, ORRERY_VENUS_AXIAL_TILT_MOBILE, ORRERY_VENUS_GLOW_BLUR_DESKTOP, ORRERY_VENUS_GLOW_BLUR_MOBILE, ORRERY_VENUS_GLOW_COLOR, ORRERY_VENUS_HEIGHT_DESKTOP, ORRERY_VENUS_HEIGHT_MOBILE, ORRERY_VENUS_KEEP_AXIAL_TILT, ORRERY_VENUS_OPACITY, ORRERY_VENUS_ORBIT_ANGLE_DESKTOP, ORRERY_VENUS_ORBIT_ANGLE_MOBILE, ORRERY_VENUS_ORBIT_PERIOD_DESKTOP, ORRERY_VENUS_ORBIT_PERIOD_MOBILE, ORRERY_VENUS_RADIAL_OFFSET_DESKTOP, ORRERY_VENUS_RADIAL_OFFSET_MOBILE, ORRERY_VENUS_RING_RADIUS_DESKTOP, ORRERY_VENUS_RING_RADIUS_MOBILE, ORRERY_VENUS_ROTATION_DIRECTION, ORRERY_VENUS_ROTATION_ENABLED, ORRERY_VENUS_WIDTH_DESKTOP, ORRERY_VENUS_WIDTH_MOBILE, ORRERY_VENUS_Z_INDEX, ORRERY_Z_INDEX } from './orrery-config.js';
import { updateJupiterMoons } from './jupiter-moons.js';
import { createOrrerySectionIfMissing, resolveOrreryLabelCollisions } from './orrery-section.js';

export function applyOrreryConfig() {
  const isMobile = window.innerWidth <= 767;
  // Base Orrery section variables
  document.documentElement.style.setProperty('--orrery-top-offset', isMobile ? ORRERY_TOP_OFFSET_MOBILE : ORRERY_TOP_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--orrery-margin-top', isMobile ? ORRERY_MARGIN_TOP_MOBILE : ORRERY_MARGIN_TOP_DESKTOP);
  document.documentElement.style.setProperty('--orrery-margin-bottom', isMobile ? ORRERY_MARGIN_BOTTOM_MOBILE : ORRERY_MARGIN_BOTTOM_DESKTOP);
  document.documentElement.style.setProperty('--orrery-radius', isMobile ? ORRERY_RADIUS_MOBILE : ORRERY_RADIUS_DESKTOP);
  document.documentElement.style.setProperty('--orrery-track-color', ORRERY_TRACK_COLOR);
  document.documentElement.style.setProperty('--orrery-track-width', isMobile ? ORRERY_TRACK_WIDTH_MOBILE : ORRERY_TRACK_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-z-index', ORRERY_Z_INDEX);

  document.documentElement.style.setProperty('--orrery-planet-label-font-size', isMobile ? ORRERY_PLANET_LABEL_FONT_SIZE_MOBILE : ORRERY_PLANET_LABEL_FONT_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--orrery-planet-label-margin-top', isMobile ? ORRERY_PLANET_LABEL_MARGIN_TOP_MOBILE : ORRERY_PLANET_LABEL_MARGIN_TOP_DESKTOP);
  document.documentElement.style.setProperty('--orrery-planet-label-gap', isMobile ? ORRERY_PLANET_LABEL_GAP_MOBILE : ORRERY_PLANET_LABEL_GAP_DESKTOP);
  document.documentElement.style.setProperty('--orrery-label-collision-buffer', isMobile ? ORRERY_LABEL_COLLISION_BUFFER_MOBILE : ORRERY_LABEL_COLLISION_BUFFER_DESKTOP);
  document.documentElement.style.setProperty('--orrery-label-transition-duration', ORRERY_LABEL_TRANSITION_DURATION);

  // Planet Drop Shadow variables (Group Config for Desktop & Mobile)
  document.documentElement.style.setProperty('--orrery-planet-shadow-color', ORRERY_PLANET_SHADOW_COLOR);
  document.documentElement.style.setProperty('--orrery-planet-shadow-blur', isMobile ? ORRERY_PLANET_SHADOW_BLUR_MOBILE : ORRERY_PLANET_SHADOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-planet-shadow-x', isMobile ? ORRERY_PLANET_SHADOW_X_MOBILE : ORRERY_PLANET_SHADOW_X_DESKTOP);
  document.documentElement.style.setProperty('--orrery-planet-shadow-y', isMobile ? ORRERY_PLANET_SHADOW_Y_MOBILE : ORRERY_PLANET_SHADOW_Y_DESKTOP);

  // Universal SVG Mask data URI matching the 6 orbit tracks
  // (Ensures 100% cross-browser compatibility across Safari / WebKit and Chromium)
  const saturnMaskWidth = isMobile ? '0.35' : '0.30';
  const innerMaskWidth = isMobile ? '0.18' : '0.12';
  const maskSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
    `<circle cx="50" cy="50" r="50.00" fill="none" stroke="white" stroke-width="${saturnMaskWidth}"/>` +
    `<circle cx="50" cy="50" r="42.86" fill="none" stroke="white" stroke-width="${innerMaskWidth}"/>` +
    `<circle cx="50" cy="50" r="35.71" fill="none" stroke="white" stroke-width="${innerMaskWidth}"/>` +
    `<circle cx="50" cy="50" r="28.57" fill="none" stroke="white" stroke-width="${innerMaskWidth}"/>` +
    `<circle cx="50" cy="50" r="21.43" fill="none" stroke="white" stroke-width="${innerMaskWidth}"/>` +
    `<circle cx="50" cy="50" r="14.29" fill="none" stroke="white" stroke-width="${innerMaskWidth}"/>` +
  `</svg>`;
  document.documentElement.style.setProperty('--orrery-shadow-mask-image', `url("data:image/svg+xml;utf8,${encodeURIComponent(maskSvg)}")`);

  // Central Sun variables (Primary Layer)
  const sunPeriodDesktop = ORRERY_SUN_ROTATION_PERIOD_DESKTOP;
  const sunPeriodMobile = ORRERY_SUN_ROTATION_PERIOD_MOBILE;
  const sunPeriod = isMobile ? sunPeriodMobile : sunPeriodDesktop;
  document.documentElement.style.setProperty('--orrery-sun-display', ORRERY_SUN_ENABLED ? 'flex' : 'none');
  document.documentElement.style.setProperty('--orrery-sun-width', isMobile ? ORRERY_SUN_WIDTH_MOBILE : ORRERY_SUN_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-sun-height', isMobile ? ORRERY_SUN_HEIGHT_MOBILE : ORRERY_SUN_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--orrery-sun-scale', isMobile ? ORRERY_SUN_SCALE_MOBILE : ORRERY_SUN_SCALE_DESKTOP);
  document.documentElement.style.setProperty('--orrery-sun-opacity', ORRERY_SUN_OPACITY);
  document.documentElement.style.setProperty('--orrery-sun-blend-mode', ORRERY_SUN_BLEND_MODE);
  document.documentElement.style.setProperty('--orrery-sun-primary-z-index', ORRERY_SUN_PRIMARY_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-sun-z-index', ORRERY_SUN_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-sun-glow-blur', isMobile ? ORRERY_SUN_GLOW_BLUR_MOBILE : ORRERY_SUN_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-sun-glow-color', ORRERY_SUN_GLOW_COLOR);
  document.documentElement.style.setProperty('--orrery-sun-rotation-period-desktop', sunPeriodDesktop);
  document.documentElement.style.setProperty('--orrery-sun-rotation-period-mobile', sunPeriodMobile);
  document.documentElement.style.setProperty('--orrery-sun-rotation-period', sunPeriod);
  document.documentElement.style.setProperty('--orrery-sun-rotation-direction', ORRERY_SUN_ROTATION_DIRECTION);
  document.documentElement.style.setProperty('--orrery-sun-rotation-animation-name', ORRERY_SUN_ROTATION_ENABLED ? 'orrery-sun-spin' : 'none');
  document.documentElement.style.setProperty('--orrery-sun-rotation-play-state', ORRERY_SUN_ROTATION_ENABLED ? 'running' : 'paused');
  const sunImgEl = document.getElementById('orrery-sun-img');
  if (sunImgEl && sunImgEl.style.animation) {
    sunImgEl.style.removeProperty('animation');
  }

  // Sizzling Sun duplicate layer variables (Slowly Spinning Top Layer)
  const sizzlePeriodDesktop = ORRERY_SUN_SIZZLE_ROTATION_PERIOD_DESKTOP;
  const sizzlePeriodMobile = ORRERY_SUN_SIZZLE_ROTATION_PERIOD_MOBILE;
  const sizzlePeriod = isMobile ? sizzlePeriodMobile : sizzlePeriodDesktop;
  document.documentElement.style.setProperty('--orrery-sun-sizzle-display', (ORRERY_SUN_ENABLED && ORRERY_SUN_SIZZLE_ENABLED) ? 'block' : 'none');
  document.documentElement.style.setProperty('--orrery-sun-sizzle-opacity', isMobile ? ORRERY_SUN_SIZZLE_OPACITY_MOBILE : ORRERY_SUN_SIZZLE_OPACITY_DESKTOP);
  document.documentElement.style.setProperty('--orrery-sun-sizzle-blend-mode', ORRERY_SUN_SIZZLE_BLEND_MODE);
  document.documentElement.style.setProperty('--orrery-sun-sizzle-z-index', ORRERY_SUN_SIZZLE_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-sun-sizzle-rotation-period-desktop', sizzlePeriodDesktop);
  document.documentElement.style.setProperty('--orrery-sun-sizzle-rotation-period-mobile', sizzlePeriodMobile);
  document.documentElement.style.setProperty('--orrery-sun-sizzle-rotation-period', sizzlePeriod);
  document.documentElement.style.setProperty('--orrery-sun-sizzle-rotation-direction', ORRERY_SUN_SIZZLE_ROTATION_DIRECTION);
  document.documentElement.style.setProperty('--orrery-sun-sizzle-rotation-animation-name', (ORRERY_SUN_SIZZLE_ROTATION_ENABLED && ORRERY_SUN_SIZZLE_ENABLED) ? 'orrery-sun-counter-spin' : 'none');
  document.documentElement.style.setProperty('--orrery-sun-sizzle-rotation-play-state', (ORRERY_SUN_SIZZLE_ROTATION_ENABLED && ORRERY_SUN_SIZZLE_ENABLED) ? 'running' : 'paused');
  const sunSizzleEl = document.getElementById('orrery-sun-img-sizzle');
  if (sunSizzleEl && sunSizzleEl.style.animation) {
    sunSizzleEl.style.removeProperty('animation');
  }

  // Saturn Position & Alignment variables
  const saturnAngle = isMobile ? ORRERY_SATURN_ORBIT_ANGLE_MOBILE : ORRERY_SATURN_ORBIT_ANGLE_DESKTOP;
  const saturnTilt = isMobile ? ORRERY_SATURN_AXIAL_TILT_MOBILE : ORRERY_SATURN_AXIAL_TILT_DESKTOP;
  const saturnPeriod = isMobile ? ORRERY_SATURN_ORBIT_PERIOD_MOBILE : ORRERY_SATURN_ORBIT_PERIOD_DESKTOP;

  document.documentElement.style.setProperty('--orrery-saturn-orbit-angle', saturnAngle);
  document.documentElement.style.setProperty('--orrery-saturn-orbit-period', saturnPeriod);
  document.documentElement.style.setProperty('--orrery-saturn-axial-tilt', saturnTilt);
  document.documentElement.style.setProperty('--orrery-saturn-radial-offset', isMobile ? ORRERY_SATURN_RADIAL_OFFSET_MOBILE : ORRERY_SATURN_RADIAL_OFFSET_DESKTOP);

  // Saturn Size & Layer variables
  document.documentElement.style.setProperty('--orrery-saturn-width', isMobile ? ORRERY_SATURN_WIDTH_MOBILE : ORRERY_SATURN_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-saturn-height', isMobile ? ORRERY_SATURN_HEIGHT_MOBILE : ORRERY_SATURN_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--orrery-saturn-opacity', ORRERY_SATURN_OPACITY);
  document.documentElement.style.setProperty('--orrery-saturn-z-index', ORRERY_SATURN_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-saturn-track-width', isMobile ? ORRERY_SATURN_TRACK_WIDTH_MOBILE : ORRERY_SATURN_TRACK_WIDTH_DESKTOP);

  // Optional Atmosphere Glow variables
  document.documentElement.style.setProperty('--orrery-saturn-glow-blur', isMobile ? ORRERY_SATURN_GLOW_BLUR_MOBILE : ORRERY_SATURN_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-saturn-glow-color', ORRERY_SATURN_GLOW_COLOR);

  // Rotation Animation setup
  if (ORRERY_SATURN_ROTATION_ENABLED) {
    document.documentElement.style.setProperty('--orrery-saturn-orbit-animation', `orrery-orbit-spin ${saturnPeriod} linear infinite ${ORRERY_SATURN_ROTATION_DIRECTION}`);
    if (ORRERY_SATURN_KEEP_AXIAL_TILT) {
      document.documentElement.style.setProperty('--orrery-saturn-counter-animation', `orrery-saturn-counter-spin ${saturnPeriod} linear infinite ${ORRERY_SATURN_ROTATION_DIRECTION}`);
    } else {
      document.documentElement.style.setProperty('--orrery-saturn-counter-animation', 'none');
    }
  } else {
    document.documentElement.style.setProperty('--orrery-saturn-orbit-animation', 'none');
    document.documentElement.style.setProperty('--orrery-saturn-counter-animation', 'none');
  }

  // Static counter-rotation angle when keep axial tilt is active
  if (ORRERY_SATURN_KEEP_AXIAL_TILT) {
    document.documentElement.style.setProperty('--orrery-saturn-image-rotation', `rotate(calc(-1 * var(--orrery-saturn-orbit-angle, 0deg) + var(--orrery-saturn-axial-tilt, 0deg)))`);
  } else {
    document.documentElement.style.setProperty('--orrery-saturn-image-rotation', `rotate(var(--orrery-saturn-axial-tilt, 0deg))`);
  }

  // Jupiter Ring & Position variables
  document.documentElement.style.setProperty('--orrery-jupiter-ring-radius', isMobile ? ORRERY_JUPITER_RING_RADIUS_MOBILE : ORRERY_JUPITER_RING_RADIUS_DESKTOP);

  // Jupiter Position & Alignment variables
  const jupiterAngle = isMobile ? ORRERY_JUPITER_ORBIT_ANGLE_MOBILE : ORRERY_JUPITER_ORBIT_ANGLE_DESKTOP;
  const jupiterPeriod = isMobile ? ORRERY_JUPITER_ORBIT_PERIOD_MOBILE : ORRERY_JUPITER_ORBIT_PERIOD_DESKTOP;
  document.documentElement.style.setProperty('--orrery-jupiter-orbit-angle', jupiterAngle);
  document.documentElement.style.setProperty('--orrery-jupiter-orbit-period', jupiterPeriod);
  document.documentElement.style.setProperty('--orrery-jupiter-radial-offset', isMobile ? ORRERY_JUPITER_RADIAL_OFFSET_MOBILE : ORRERY_JUPITER_RADIAL_OFFSET_DESKTOP);

  // Jupiter Size & Layer variables
  document.documentElement.style.setProperty('--orrery-jupiter-width', isMobile ? ORRERY_JUPITER_WIDTH_MOBILE : ORRERY_JUPITER_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-jupiter-height', isMobile ? ORRERY_JUPITER_HEIGHT_MOBILE : ORRERY_JUPITER_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--orrery-jupiter-opacity', ORRERY_JUPITER_OPACITY);
  document.documentElement.style.setProperty('--orrery-jupiter-z-index', ORRERY_JUPITER_Z_INDEX);

  // Jupiter Optional Atmosphere Glow variables
  document.documentElement.style.setProperty('--orrery-jupiter-glow-blur', isMobile ? ORRERY_JUPITER_GLOW_BLUR_MOBILE : ORRERY_JUPITER_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-jupiter-glow-color', ORRERY_JUPITER_GLOW_COLOR);

  // Jupiter Rotation Animation + Orientation setup
  if (ORRERY_JUPITER_ROTATION_ENABLED) {
    document.documentElement.style.setProperty('--orrery-jupiter-orbit-animation', `orrery-jupiter-orbit-spin ${jupiterPeriod} linear infinite ${ORRERY_JUPITER_ROTATION_DIRECTION}`);
    if (ORRERY_JUPITER_KEEP_AXIAL_TILT) {
      document.documentElement.style.setProperty('--orrery-jupiter-counter-animation', `orrery-jupiter-counter-spin ${jupiterPeriod} linear infinite ${ORRERY_JUPITER_ROTATION_DIRECTION}`);
    } else {
      document.documentElement.style.setProperty('--orrery-jupiter-counter-animation', 'none');
    }
  } else {
    document.documentElement.style.setProperty('--orrery-jupiter-orbit-animation', 'none');
    document.documentElement.style.setProperty('--orrery-jupiter-counter-animation', 'none');
  }

  // Jupiter static image orientation
  const jupiterTilt = isMobile ? ORRERY_JUPITER_AXIAL_TILT_MOBILE : ORRERY_JUPITER_AXIAL_TILT_DESKTOP;
  document.documentElement.style.setProperty('--orrery-jupiter-axial-tilt', jupiterTilt);
  if (ORRERY_JUPITER_KEEP_AXIAL_TILT) {
    document.documentElement.style.setProperty('--orrery-jupiter-image-rotation', `rotate(calc(-1 * var(--orrery-jupiter-orbit-angle, 0deg) + var(--orrery-jupiter-axial-tilt, 0deg)))`);
  } else {
    document.documentElement.style.setProperty('--orrery-jupiter-image-rotation', `rotate(var(--orrery-jupiter-axial-tilt, 0deg))`);
  }

  // Jupiter Galilean Moons variables & live positioning
  document.documentElement.style.setProperty('--orrery-jupiter-moons-display', ORRERY_JUPITER_MOONS_ENABLED ? 'block' : 'none');
  document.documentElement.style.setProperty('--orrery-jupiter-moons-y-offset', isMobile ? ORRERY_JUPITER_MOONS_Y_OFFSET_MOBILE : ORRERY_JUPITER_MOONS_Y_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--orrery-jupiter-moons-glow-blur', isMobile ? ORRERY_JUPITER_MOONS_GLOW_BLUR_MOBILE : ORRERY_JUPITER_MOONS_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-jupiter-moons-glow-color', ORRERY_JUPITER_MOONS_GLOW_COLOR);
  const jupBodyEl = document.getElementById('orrery-jupiter-body');
  if (jupBodyEl) updateJupiterMoons(jupBodyEl);

  // Mars Ring & Position variables
  document.documentElement.style.setProperty('--orrery-mars-ring-radius', isMobile ? ORRERY_MARS_RING_RADIUS_MOBILE : ORRERY_MARS_RING_RADIUS_DESKTOP);
  const marsAngle = isMobile ? ORRERY_MARS_ORBIT_ANGLE_MOBILE : ORRERY_MARS_ORBIT_ANGLE_DESKTOP;
  const marsPeriod = isMobile ? ORRERY_MARS_ORBIT_PERIOD_MOBILE : ORRERY_MARS_ORBIT_PERIOD_DESKTOP;
  const marsTilt = isMobile ? ORRERY_MARS_AXIAL_TILT_MOBILE : ORRERY_MARS_AXIAL_TILT_DESKTOP;
  document.documentElement.style.setProperty('--orrery-mars-orbit-angle', marsAngle);
  document.documentElement.style.setProperty('--orrery-mars-orbit-period', marsPeriod);
  document.documentElement.style.setProperty('--orrery-mars-axial-tilt', marsTilt);
  document.documentElement.style.setProperty('--orrery-mars-radial-offset', isMobile ? ORRERY_MARS_RADIAL_OFFSET_MOBILE : ORRERY_MARS_RADIAL_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--orrery-mars-width', isMobile ? ORRERY_MARS_WIDTH_MOBILE : ORRERY_MARS_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-mars-height', isMobile ? ORRERY_MARS_HEIGHT_MOBILE : ORRERY_MARS_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--orrery-mars-opacity', ORRERY_MARS_OPACITY);
  document.documentElement.style.setProperty('--orrery-mars-z-index', ORRERY_MARS_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-mars-glow-blur', isMobile ? ORRERY_MARS_GLOW_BLUR_MOBILE : ORRERY_MARS_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-mars-glow-color', ORRERY_MARS_GLOW_COLOR);
  if (ORRERY_MARS_ROTATION_ENABLED) {
    document.documentElement.style.setProperty('--orrery-mars-orbit-animation', `orrery-mars-orbit-spin ${marsPeriod} linear infinite ${ORRERY_MARS_ROTATION_DIRECTION}`);
    document.documentElement.style.setProperty('--orrery-mars-counter-animation', ORRERY_MARS_KEEP_AXIAL_TILT ? `orrery-mars-counter-spin ${marsPeriod} linear infinite ${ORRERY_MARS_ROTATION_DIRECTION}` : 'none');
  } else {
    document.documentElement.style.setProperty('--orrery-mars-orbit-animation', 'none');
    document.documentElement.style.setProperty('--orrery-mars-counter-animation', 'none');
  }
  if (ORRERY_MARS_KEEP_AXIAL_TILT) {
    document.documentElement.style.setProperty('--orrery-mars-image-rotation', `rotate(calc(-1 * var(--orrery-mars-orbit-angle, 0deg) + var(--orrery-mars-axial-tilt, 0deg)))`);
  } else {
    document.documentElement.style.setProperty('--orrery-mars-image-rotation', `rotate(var(--orrery-mars-axial-tilt, 0deg))`);
  }

  // Earth Ring & Position variables
  document.documentElement.style.setProperty('--orrery-earth-ring-radius', isMobile ? ORRERY_EARTH_RING_RADIUS_MOBILE : ORRERY_EARTH_RING_RADIUS_DESKTOP);
  const earthAngle = isMobile ? ORRERY_EARTH_ORBIT_ANGLE_MOBILE : ORRERY_EARTH_ORBIT_ANGLE_DESKTOP;
  const earthPeriod = isMobile ? ORRERY_EARTH_ORBIT_PERIOD_MOBILE : ORRERY_EARTH_ORBIT_PERIOD_DESKTOP;
  const earthTilt = isMobile ? ORRERY_EARTH_AXIAL_TILT_MOBILE : ORRERY_EARTH_AXIAL_TILT_DESKTOP;
  document.documentElement.style.setProperty('--orrery-earth-orbit-angle', earthAngle);
  document.documentElement.style.setProperty('--orrery-earth-orbit-period', earthPeriod);
  document.documentElement.style.setProperty('--orrery-earth-axial-tilt', earthTilt);
  document.documentElement.style.setProperty('--orrery-earth-radial-offset', isMobile ? ORRERY_EARTH_RADIAL_OFFSET_MOBILE : ORRERY_EARTH_RADIAL_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--orrery-earth-width', isMobile ? ORRERY_EARTH_WIDTH_MOBILE : ORRERY_EARTH_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-earth-height', isMobile ? ORRERY_EARTH_HEIGHT_MOBILE : ORRERY_EARTH_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--orrery-earth-opacity', ORRERY_EARTH_OPACITY);
  document.documentElement.style.setProperty('--orrery-earth-z-index', ORRERY_EARTH_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-earth-glow-blur', isMobile ? ORRERY_EARTH_GLOW_BLUR_MOBILE : ORRERY_EARTH_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-earth-glow-color', ORRERY_EARTH_GLOW_COLOR);
  if (ORRERY_EARTH_ROTATION_ENABLED) {
    document.documentElement.style.setProperty('--orrery-earth-orbit-animation', `orrery-earth-orbit-spin ${earthPeriod} linear infinite ${ORRERY_EARTH_ROTATION_DIRECTION}`);
    document.documentElement.style.setProperty('--orrery-earth-counter-animation', ORRERY_EARTH_KEEP_AXIAL_TILT ? `orrery-earth-counter-spin ${earthPeriod} linear infinite ${ORRERY_EARTH_ROTATION_DIRECTION}` : 'none');
  } else {
    document.documentElement.style.setProperty('--orrery-earth-orbit-animation', 'none');
    document.documentElement.style.setProperty('--orrery-earth-counter-animation', 'none');
  }
  if (ORRERY_EARTH_KEEP_AXIAL_TILT) {
    document.documentElement.style.setProperty('--orrery-earth-image-rotation', `rotate(calc(-1 * var(--orrery-earth-orbit-angle, 0deg) + var(--orrery-earth-axial-tilt, 0deg)))`);
  } else {
    document.documentElement.style.setProperty('--orrery-earth-image-rotation', `rotate(var(--orrery-earth-axial-tilt, 0deg))`);
  }

  // Moon (Orbiting Earth) variables
  const moonDist = isMobile ? ORRERY_MOON_DISTANCE_MOBILE : ORRERY_MOON_DISTANCE_DESKTOP;
  const moonAngle = isMobile ? ORRERY_MOON_ORBIT_ANGLE_MOBILE : ORRERY_MOON_ORBIT_ANGLE_DESKTOP;
  const moonPeriod = isMobile ? ORRERY_MOON_ORBIT_PERIOD_MOBILE : ORRERY_MOON_ORBIT_PERIOD_DESKTOP;
  const moonTilt = isMobile ? ORRERY_MOON_AXIAL_TILT_MOBILE : ORRERY_MOON_AXIAL_TILT_DESKTOP;
  document.documentElement.style.setProperty('--orrery-moon-distance', moonDist);
  document.documentElement.style.setProperty('--orrery-moon-orbit-angle', moonAngle);
  document.documentElement.style.setProperty('--orrery-moon-orbit-period', moonPeriod);
  document.documentElement.style.setProperty('--orrery-moon-axial-tilt', moonTilt);
  document.documentElement.style.setProperty('--orrery-moon-radial-offset', isMobile ? ORRERY_MOON_RADIAL_OFFSET_MOBILE : ORRERY_MOON_RADIAL_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--orrery-moon-width', isMobile ? ORRERY_MOON_WIDTH_MOBILE : ORRERY_MOON_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-moon-height', isMobile ? ORRERY_MOON_HEIGHT_MOBILE : ORRERY_MOON_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--orrery-moon-opacity', ORRERY_MOON_OPACITY);
  document.documentElement.style.setProperty('--orrery-moon-z-index', ORRERY_MOON_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-moon-display', ORRERY_MOON_ENABLED ? 'flex' : 'none');
  document.documentElement.style.setProperty('--orrery-moon-track-display', (ORRERY_MOON_ENABLED && ORRERY_MOON_TRACK_ENABLED) ? 'block' : 'none');
  document.documentElement.style.setProperty('--orrery-moon-track-width', isMobile ? ORRERY_MOON_TRACK_WIDTH_MOBILE : ORRERY_MOON_TRACK_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-moon-track-color', ORRERY_MOON_TRACK_COLOR);
  document.documentElement.style.setProperty('--orrery-moon-track-opacity', ORRERY_MOON_TRACK_OPACITY);
  document.documentElement.style.setProperty('--orrery-moon-glow-blur', isMobile ? ORRERY_MOON_GLOW_BLUR_MOBILE : ORRERY_MOON_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-moon-glow-color', ORRERY_MOON_GLOW_COLOR);
  if (ORRERY_MOON_ROTATION_ENABLED) {
    document.documentElement.style.setProperty('--orrery-moon-orbit-animation', `orrery-moon-orbit-spin ${moonPeriod} linear infinite ${ORRERY_MOON_ROTATION_DIRECTION}`);
    document.documentElement.style.setProperty('--orrery-moon-counter-animation', ORRERY_MOON_KEEP_AXIAL_TILT ? `orrery-moon-counter-spin ${moonPeriod} linear infinite ${ORRERY_MOON_ROTATION_DIRECTION}` : 'none');
  } else {
    document.documentElement.style.setProperty('--orrery-moon-orbit-animation', 'none');
    document.documentElement.style.setProperty('--orrery-moon-counter-animation', 'none');
  }
  if (ORRERY_MOON_KEEP_AXIAL_TILT) {
    document.documentElement.style.setProperty('--orrery-moon-image-rotation', `rotate(calc(-1 * var(--orrery-moon-orbit-angle, 0deg) + var(--orrery-moon-axial-tilt, 0deg)))`);
  } else {
    document.documentElement.style.setProperty('--orrery-moon-image-rotation', `rotate(var(--orrery-moon-axial-tilt, 0deg))`);
  }

  // Venus Ring & Position variables
  document.documentElement.style.setProperty('--orrery-venus-ring-radius', isMobile ? ORRERY_VENUS_RING_RADIUS_MOBILE : ORRERY_VENUS_RING_RADIUS_DESKTOP);
  const venusAngle = isMobile ? ORRERY_VENUS_ORBIT_ANGLE_MOBILE : ORRERY_VENUS_ORBIT_ANGLE_DESKTOP;
  const venusPeriod = isMobile ? ORRERY_VENUS_ORBIT_PERIOD_MOBILE : ORRERY_VENUS_ORBIT_PERIOD_DESKTOP;
  const venusTilt = isMobile ? ORRERY_VENUS_AXIAL_TILT_MOBILE : ORRERY_VENUS_AXIAL_TILT_DESKTOP;
  document.documentElement.style.setProperty('--orrery-venus-orbit-angle', venusAngle);
  document.documentElement.style.setProperty('--orrery-venus-orbit-period', venusPeriod);
  document.documentElement.style.setProperty('--orrery-venus-axial-tilt', venusTilt);
  document.documentElement.style.setProperty('--orrery-venus-radial-offset', isMobile ? ORRERY_VENUS_RADIAL_OFFSET_MOBILE : ORRERY_VENUS_RADIAL_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--orrery-venus-width', isMobile ? ORRERY_VENUS_WIDTH_MOBILE : ORRERY_VENUS_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-venus-height', isMobile ? ORRERY_VENUS_HEIGHT_MOBILE : ORRERY_VENUS_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--orrery-venus-opacity', ORRERY_VENUS_OPACITY);
  document.documentElement.style.setProperty('--orrery-venus-z-index', ORRERY_VENUS_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-venus-glow-blur', isMobile ? ORRERY_VENUS_GLOW_BLUR_MOBILE : ORRERY_VENUS_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-venus-glow-color', ORRERY_VENUS_GLOW_COLOR);
  if (ORRERY_VENUS_ROTATION_ENABLED) {
    document.documentElement.style.setProperty('--orrery-venus-orbit-animation', `orrery-venus-orbit-spin ${venusPeriod} linear infinite ${ORRERY_VENUS_ROTATION_DIRECTION}`);
    document.documentElement.style.setProperty('--orrery-venus-counter-animation', ORRERY_VENUS_KEEP_AXIAL_TILT ? `orrery-venus-counter-spin ${venusPeriod} linear infinite ${ORRERY_VENUS_ROTATION_DIRECTION}` : 'none');
  } else {
    document.documentElement.style.setProperty('--orrery-venus-orbit-animation', 'none');
    document.documentElement.style.setProperty('--orrery-venus-counter-animation', 'none');
  }
  if (ORRERY_VENUS_KEEP_AXIAL_TILT) {
    document.documentElement.style.setProperty('--orrery-venus-image-rotation', `rotate(calc(-1 * var(--orrery-venus-orbit-angle, 0deg) + var(--orrery-venus-axial-tilt, 0deg)))`);
  } else {
    document.documentElement.style.setProperty('--orrery-venus-image-rotation', `rotate(var(--orrery-venus-axial-tilt, 0deg))`);
  }

  // Mercury Ring & Position variables
  document.documentElement.style.setProperty('--orrery-mercury-ring-radius', isMobile ? ORRERY_MERCURY_RING_RADIUS_MOBILE : ORRERY_MERCURY_RING_RADIUS_DESKTOP);
  const mercuryAngle = isMobile ? ORRERY_MERCURY_ORBIT_ANGLE_MOBILE : ORRERY_MERCURY_ORBIT_ANGLE_DESKTOP;
  const mercuryPeriod = isMobile ? ORRERY_MERCURY_ORBIT_PERIOD_MOBILE : ORRERY_MERCURY_ORBIT_PERIOD_DESKTOP;
  const mercuryTilt = isMobile ? ORRERY_MERCURY_AXIAL_TILT_MOBILE : ORRERY_MERCURY_AXIAL_TILT_DESKTOP;
  document.documentElement.style.setProperty('--orrery-mercury-orbit-angle', mercuryAngle);
  document.documentElement.style.setProperty('--orrery-mercury-orbit-period', mercuryPeriod);
  document.documentElement.style.setProperty('--orrery-mercury-axial-tilt', mercuryTilt);
  document.documentElement.style.setProperty('--orrery-mercury-radial-offset', isMobile ? ORRERY_MERCURY_RADIAL_OFFSET_MOBILE : ORRERY_MERCURY_RADIAL_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--orrery-mercury-width', isMobile ? ORRERY_MERCURY_WIDTH_MOBILE : ORRERY_MERCURY_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--orrery-mercury-height', isMobile ? ORRERY_MERCURY_HEIGHT_MOBILE : ORRERY_MERCURY_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--orrery-mercury-opacity', ORRERY_MERCURY_OPACITY);
  document.documentElement.style.setProperty('--orrery-mercury-z-index', ORRERY_MERCURY_Z_INDEX);
  document.documentElement.style.setProperty('--orrery-mercury-glow-blur', isMobile ? ORRERY_MERCURY_GLOW_BLUR_MOBILE : ORRERY_MERCURY_GLOW_BLUR_DESKTOP);
  document.documentElement.style.setProperty('--orrery-mercury-glow-color', ORRERY_MERCURY_GLOW_COLOR);
  if (ORRERY_MERCURY_ROTATION_ENABLED) {
    document.documentElement.style.setProperty('--orrery-mercury-orbit-animation', `orrery-mercury-orbit-spin ${mercuryPeriod} linear infinite ${ORRERY_MERCURY_ROTATION_DIRECTION}`);
    document.documentElement.style.setProperty('--orrery-mercury-counter-animation', ORRERY_MERCURY_KEEP_AXIAL_TILT ? `orrery-mercury-counter-spin ${mercuryPeriod} linear infinite ${ORRERY_MERCURY_ROTATION_DIRECTION}` : 'none');
  } else {
    document.documentElement.style.setProperty('--orrery-mercury-orbit-animation', 'none');
    document.documentElement.style.setProperty('--orrery-mercury-counter-animation', 'none');
  }
  if (ORRERY_MERCURY_KEEP_AXIAL_TILT) {
    document.documentElement.style.setProperty('--orrery-mercury-image-rotation', `rotate(calc(-1 * var(--orrery-mercury-orbit-angle, 0deg) + var(--orrery-mercury-axial-tilt, 0deg)))`);
  } else {
    document.documentElement.style.setProperty('--orrery-mercury-image-rotation', `rotate(var(--orrery-mercury-axial-tilt, 0deg))`);
  }

  // Ensure DOM exists
  createOrrerySectionIfMissing();
  syncOrrerySunAnimations();
  resolveOrreryLabelCollisions();
}

// Clear any legacy inline animations so stylesheet class rules drive the rotation
export function syncOrrerySunAnimations() {
  const sunImg = document.getElementById('orrery-sun-img');
  if (sunImg && sunImg.style.animation) {
    sunImg.style.removeProperty('animation');
  }
  const sunImgSizzle = document.getElementById('orrery-sun-img-sizzle');
  if (sunImgSizzle && sunImgSizzle.style.animation) {
    sunImgSizzle.style.removeProperty('animation');
  }
}
