// =============================================================================
// celestial/sun-earth-images.js
// Creates the sizzling sun and earth images.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { CELESTIAL_ROTATE_ON_INITIAL_LOAD, CELESTIAL_ROTATION_ON_CLICK, EARTH_IMAGE_ENABLED, GEOMAGNETIC_STORM_DIAL_ENABLED, SUN_ANIMATION_DAYS, SUN_ANIMATION_ENABLED, SUN_ANIMATION_FPS_DESKTOP, SUN_ANIMATION_FPS_MOBILE, SUN_ANIMATION_FRAMES, SUN_ANIMATION_LOOP_PAUSE_MS, SUN_ANIMATION_LOOP_PAUSE_MS_DESKTOP, SUN_ANIMATION_LOOP_PAUSE_MS_MOBILE, SUN_ANIMATION_RESOLUTION_DESKTOP, SUN_ANIMATION_RESOLUTION_MOBILE, SUN_DRAG_AT_DEFAULT_SCALE_DESKTOP, SUN_DRAG_AT_DEFAULT_SCALE_MOBILE, SUN_DRAG_CLICK_THRESHOLD_PX, SUN_DRAG_ENABLED, SUN_DUO_MODE, SUN_IMAGE_BASE_URL, SUN_IMAGE_URL, SUN_LOADER_DOT_RADIUS_DESKTOP, SUN_LOADER_DOT_RADIUS_MOBILE, SUN_LOADER_ENABLED, SUN_LOADER_MIN_READY_FRAMES_DESKTOP, SUN_LOADER_MIN_READY_FRAMES_MOBILE, SUN_LOADER_SYMBOL_RADIUS_DESKTOP, SUN_LOADER_SYMBOL_RADIUS_MOBILE, SUN_PINCH_MAX_SCALE_DESKTOP, SUN_PINCH_MAX_SCALE_MOBILE, SUN_PINCH_MIN_SCALE_DESKTOP, SUN_PINCH_MIN_SCALE_MOBILE, SUN_PINCH_SNAP_HOME_THRESHOLD, SUN_PINCH_ZOOM_ENABLED, SUN_SIZZLE_AUTO_REFRESH_MS, SUN_SIZZLE_BAND, SUN_SIZZLE_CROSSFADE_MS_DESKTOP, SUN_SIZZLE_CROSSFADE_MS_MOBILE, SUN_SIZZLE_ENABLED, SUN_SIZZLE_FETCH_LENGTH_DESKTOP, SUN_SIZZLE_FETCH_LENGTH_MOBILE, SUN_SIZZLE_FPS_DESKTOP, SUN_SIZZLE_FPS_MOBILE, SUN_SIZZLE_FRAMES_SEED, SUN_SIZZLE_FRAME_COUNT_DESKTOP, SUN_SIZZLE_FRAME_COUNT_MOBILE, SUN_SIZZLE_FRAME_STEP_DESKTOP, SUN_SIZZLE_FRAME_STEP_MOBILE, SUN_SIZZLE_PAUSE_END_MS, SUN_SIZZLE_PLAYBACK_MODE, SUN_ZOOM_ENABLED, SUN_ZOOM_STEP_1_SCALE_DESKTOP, SUN_ZOOM_STEP_1_SCALE_MOBILE, SUN_ZOOM_STEP_2_SCALE_DESKTOP, SUN_ZOOM_STEP_2_SCALE_MOBILE } from '../config/sun-config.js';
import { CELESTIAL_DIALS_ENABLED, CELESTIAL_DIAL_LEFT_NAME_DESKTOP, CELESTIAL_DIAL_LEFT_NAME_MOBILE, CELESTIAL_DIAL_LEFT_SHOW_TIME, CELESTIAL_DIAL_LEFT_TIMEZONE, CELESTIAL_DIAL_RIGHT_NAME_DESKTOP, CELESTIAL_DIAL_RIGHT_NAME_MOBILE, CELESTIAL_DIAL_RIGHT_SHOW_TIME, CELESTIAL_DIAL_RIGHT_TIMEZONE, RADIO_BLACKOUT_DIAL_ENABLED, SOLAR_FLARE_2_DIAL_ENABLED, SOLAR_FLARE_DIAL_ENABLED, SOLAR_RADIATION_STORM_DIAL_ENABLED, SUN_LABEL_LEFT_DEFAULT_TEXT, SUN_LABEL_LEFT_ENABLED, SUN_LABEL_LEFT_ROTATING_TEXT, SUN_LABEL_LEFT_TEXT, SUN_LABEL_RIGHT_DEFAULT_TEXT, SUN_LABEL_RIGHT_ENABLED, SUN_LABEL_RIGHT_ROTATING_TEXT, SUN_LABEL_RIGHT_TEXT } from '../config/earth-world-clock-config.js';
import { EARTH_ANIMATION_AUTO_REFRESH_MS, EARTH_ANIMATION_CROSSFADE_ENABLED, EARTH_ANIMATION_CROSSFADE_MS_DESKTOP, EARTH_ANIMATION_CROSSFADE_MS_MOBILE, EARTH_ANIMATION_MODE, EARTH_ANIMATION_RESOLUTION, EARTH_DAYNIGHT_FETCH_LENGTH, EARTH_DAYNIGHT_FPS, EARTH_DAYNIGHT_FRAME_COUNT, EARTH_DAYNIGHT_FRAME_STEP, EARTH_FRAMES_SEED, EARTH_IMAGE_URL, EARTH_WEATHER_FETCH_LENGTH, EARTH_WEATHER_FPS, EARTH_WEATHER_FRAME_COUNT, EARTH_WEATHER_FRAME_STEP } from './earth-sun-config.js';
import { buildSolarFlareColumn } from '../space-weather/solar-flare-dial.js';
import { buildRadioBlackoutColumn } from '../space-weather/radio-blackout-dial.js';
import { buildGeomagneticStormColumn } from '../space-weather/geomagnetic-storm-dial.js';
import { buildWorldClockColumn, updateWorldClockHands } from '../clocks/world-clocks.js';
import { triggerCelestialRotations } from './celestial-rotations.js';
import { createOrrerySectionIfMissing } from '../orrery/orrery-section.js';

export function createSunImageIfMissing() {
  const existingSunsRow = document.getElementById('suns-row-wrapper');
  if (existingSunsRow) {
    const leftCol = document.getElementById('celestial-clock-left');
    const hasSolarDial = !!document.getElementById('solar-flare-dial');
    const hasSolarDial2 = !!(document.getElementById('solar-radiation-storm-dial') || document.getElementById('solar-flare-2-dial'));
    const isDial2Enabled = SOLAR_RADIATION_STORM_DIAL_ENABLED || SOLAR_FLARE_2_DIAL_ENABLED;
    const needsRebuild = CELESTIAL_DIALS_ENABLED && (!leftCol || (SOLAR_FLARE_DIAL_ENABLED && !hasSolarDial) || (!SOLAR_FLARE_DIAL_ENABLED && hasSolarDial) || (isDial2Enabled && !hasSolarDial2) || (!isDial2Enabled && hasSolarDial2));
    if (needsRebuild) {
      existingSunsRow.remove();
      const existingSpacer = document.getElementById('sun-image-spacer');
      if (existingSpacer) existingSpacer.remove();
    } else {
      return;
    }
  }
  if (document.getElementById('sun-image-container')) return;

  // Helper to build a styled circular sun element with dual buffer
  function buildSunCircle(containerId, imgId, initialUrl, altText, deferInitialImage = false) {
    const c = document.createElement('div');
    c.id = containerId;
    c.className = 'sun-image-container';
    c.style.width = 'var(--sun-image-width, 34vw)';
    c.style.height = 'var(--sun-image-width, 34vw)';
    c.style.marginTop = 'var(--sun-image-container-margin-top, 0vw)';
    c.style.borderRadius = '50%';
    c.style.overflow = 'hidden';
    c.style.clipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    c.style.WebkitClipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    c.style.position = 'relative';
    c.style.zIndex = 'var(--sun-active-z-index, 500)';
    c.style.opacity = '0';
    c.style.transition = 'opacity 1s ease, transform var(--sun-zoom-transition-ms, 360ms) cubic-bezier(0.22, 1, 0.36, 1)';
    c.style.mixBlendMode = 'var(--sun-container-blend-mode, lighten)';
    c.style.backgroundColor = 'transparent';
    c.style.flexShrink = '0';
    c.style.transformOrigin = '50% 50%';
    c.style.webkitBackfaceVisibility = 'hidden';
    c.style.backfaceVisibility = 'hidden';
    c.style.webkitTransform = 'translate3d(var(--sun-pan-x, 0vw), var(--sun-pan-y, 0vw), 0) scale(var(--sun-zoom-scale, 1))';
    c.style.transform = 'translate3d(var(--sun-pan-x, 0vw), var(--sun-pan-y, 0vw), 0) scale(var(--sun-zoom-scale, 1))';

    const durVar = '--sun-sizzle-crossfade-duration, 70ms';

    const im = document.createElement('img');
    im.id = imgId;
    im.className = 'sun-image sun-image-layer-a';
    if (!deferInitialImage && initialUrl) im.src = initialUrl;
    im.alt = altText;
    im.draggable = false;
    im.style.width = 'var(--sun-image-inner-scale, 36.7vw)';
    im.style.height = 'var(--sun-image-inner-scale, 36.7vw)';
    im.style.position = 'absolute';
    im.style.top = 'calc(50% + var(--sun-image-offset-y, 0vw))';
    im.style.left = 'calc(50% + var(--sun-image-offset-x, 0vw))';
    im.style.transform = 'translate3d(-50%, -50%, 0)';
    im.style.webkitTransform = 'translate3d(-50%, -50%, 0)';
    im.style.clipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    im.style.WebkitClipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    im.style.webkitBackfaceVisibility = 'hidden';
    im.style.backfaceVisibility = 'hidden';
    im.style.willChange = 'opacity';
    im.style.objectFit = 'cover';
    im.style.display = 'block';
    im.style.mixBlendMode = 'var(--sun-image-blend-mode, lighten)';
    im.style.zIndex = '1';
    im.style.opacity = deferInitialImage ? '0' : '1';
    if (deferInitialImage) im.style.visibility = 'hidden';
    im.style.transition = `opacity var(${durVar}) ease-in-out`;

    const imB = document.createElement('img');
    imB.id = imgId + '-b';
    imB.className = 'sun-image sun-image-layer-b';
    if (!deferInitialImage && initialUrl) imB.src = initialUrl;
    imB.alt = altText + ' Buffer';
    imB.draggable = false;
    imB.style.width = 'var(--sun-image-inner-scale, 36.7vw)';
    imB.style.height = 'var(--sun-image-inner-scale, 36.7vw)';
    imB.style.position = 'absolute';
    imB.style.top = 'calc(50% + var(--sun-image-offset-y, 0vw))';
    imB.style.left = 'calc(50% + var(--sun-image-offset-x, 0vw))';
    imB.style.transform = 'translate3d(-50%, -50%, 0)';
    imB.style.webkitTransform = 'translate3d(-50%, -50%, 0)';
    imB.style.clipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    imB.style.WebkitClipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    imB.style.webkitBackfaceVisibility = 'hidden';
    imB.style.backfaceVisibility = 'hidden';
    imB.style.willChange = 'opacity';
    imB.style.objectFit = 'cover';
    imB.style.display = 'block';
    imB.style.mixBlendMode = 'var(--sun-image-blend-mode, lighten)';
    imB.style.zIndex = '2';
    imB.style.opacity = '0';
    if (deferInitialImage) imB.style.visibility = 'hidden';
    imB.style.transition = `opacity var(${durVar}) ease-in-out`;

    const imRot = document.createElement('img');
    imRot.id = imgId + '-rot';
    imRot.className = 'sun-image sun-image-layer-rot';
    if (!deferInitialImage && initialUrl) imRot.src = initialUrl;
    imRot.alt = altText + ' Rotation';
    imRot.draggable = false;
    imRot.style.width = 'var(--sun-rotation-inner-scale, var(--sun-image-inner-scale, 36.7vw))';
    imRot.style.height = 'var(--sun-rotation-inner-scale, var(--sun-image-inner-scale, 36.7vw))';
    imRot.style.position = 'absolute';
    imRot.style.top = 'calc(50% + var(--sun-rotation-offset-y, var(--sun-image-offset-y, 0vw)))';
    imRot.style.left = 'calc(50% + var(--sun-rotation-offset-x, var(--sun-image-offset-x, 0vw)))';
    imRot.style.transform = 'translate3d(-50%, -50%, 0)';
    imRot.style.webkitTransform = 'translate3d(-50%, -50%, 0)';
    imRot.style.clipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    imRot.style.WebkitClipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    imRot.style.webkitBackfaceVisibility = 'hidden';
    imRot.style.backfaceVisibility = 'hidden';
    imRot.style.objectFit = 'cover';
    imRot.style.display = 'block';
    imRot.style.mixBlendMode = 'var(--sun-image-blend-mode, lighten)';
    imRot.style.zIndex = '3';
    imRot.style.opacity = '0';
    imRot.style.transition = 'none';

    const imRotB = document.createElement('img');
    imRotB.id = imgId + '-rot-b';
    imRotB.className = 'sun-image sun-image-layer-rot-b';
    if (!deferInitialImage && initialUrl) imRotB.src = initialUrl;
    imRotB.alt = altText + ' Rotation Buffer';
    imRotB.draggable = false;
    imRotB.style.width = 'var(--sun-rotation-inner-scale, var(--sun-image-inner-scale, 36.7vw))';
    imRotB.style.height = 'var(--sun-rotation-inner-scale, var(--sun-image-inner-scale, 36.7vw))';
    imRotB.style.position = 'absolute';
    imRotB.style.top = 'calc(50% + var(--sun-rotation-offset-y, var(--sun-image-offset-y, 0vw)))';
    imRotB.style.left = 'calc(50% + var(--sun-rotation-offset-x, var(--sun-image-offset-x, 0vw)))';
    imRotB.style.transform = 'translate3d(-50%, -50%, 0)';
    imRotB.style.webkitTransform = 'translate3d(-50%, -50%, 0)';
    imRotB.style.clipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    imRotB.style.WebkitClipPath = 'circle(var(--sun-mask-radius, 49.5%) at 50% var(--sun-mask-position-y, 50%))';
    imRotB.style.webkitBackfaceVisibility = 'hidden';
    imRotB.style.backfaceVisibility = 'hidden';
    imRotB.style.objectFit = 'cover';
    imRotB.style.display = 'block';
    imRotB.style.mixBlendMode = 'var(--sun-image-blend-mode, lighten)';
    imRotB.style.zIndex = '4';
    imRotB.style.opacity = '0';
    imRotB.style.transition = 'none';

    c.appendChild(im);
    c.appendChild(imB);
    c.appendChild(imRot);
    c.appendChild(imRotB);

    return { container: c, img: im, imgB: imB, imgRot: imRot, imgRotB: imRotB };
  }

  // Helper to build a styled circular Earth element with dual buffer
  function buildEarthCircle(containerId, imgId, initialUrl, altText) {
    const c = document.createElement('div');
    c.id = containerId;
    c.className = 'sun-image-container earth-image-container';
    c.style.width = 'var(--earth-image-width, 24vw)';
    c.style.height = 'var(--earth-image-width, 24vw)';
    c.style.marginTop = 'var(--earth-image-container-margin-top, 0vw)';
    c.style.borderRadius = '50%';
    c.style.position = 'relative';
    c.style.opacity = '0';
    c.style.transition = 'opacity 1s ease';
    c.style.mixBlendMode = 'lighten';
    c.style.backgroundColor = 'transparent';
    c.style.flexShrink = '0';
    c.style.webkitBackfaceVisibility = 'hidden';
    c.style.backfaceVisibility = 'hidden';
    c.style.webkitTransform = 'translate3d(0, 0, 0)';
    c.style.transform = 'translate3d(0, 0, 0)';

    const durVar = '--earth-animation-crossfade-duration, 70ms';

    const imA = document.createElement('img');
    imA.id = imgId;
    imA.className = 'earth-image earth-layer-a';
    imA.src = initialUrl;
    imA.alt = altText;
    imA.style.width = 'var(--earth-image-inner-scale, 23.2vw)';
    imA.style.height = 'var(--earth-image-inner-scale, 23.2vw)';
    imA.style.position = 'absolute';
    imA.style.top = 'calc(50% + var(--earth-image-offset-y, 0vw))';
    imA.style.left = 'calc(50% + var(--earth-image-offset-x, 0vw))';
    imA.style.transform = 'translate3d(-50%, -45.5%, 0)';
    imA.style.webkitTransform = 'translate3d(-50%, -45.5%, 0)';
    imA.style.clipPath = 'circle(var(--earth-mask-radius, 45.2%) at 50% var(--earth-mask-position-y, 45.5%))';
    imA.style.WebkitClipPath = 'circle(var(--earth-mask-radius, 45.2%) at 50% var(--earth-mask-position-y, 45.5%))';
    imA.style.webkitBackfaceVisibility = 'hidden';
    imA.style.backfaceVisibility = 'hidden';
    imA.style.willChange = 'opacity';
    imA.style.objectFit = 'cover';
    imA.style.display = 'block';
    imA.style.mixBlendMode = 'lighten';
    imA.style.filter = 'blur(var(--earth-image-blur, 0.8px))';
    imA.style.zIndex = '1';
    imA.style.opacity = '1';
    imA.style.transition = `opacity var(${durVar}) ease-in-out`;

    const imB = document.createElement('img');
    imB.id = imgId + '-b';
    imB.className = 'earth-image earth-layer-b';
    imB.src = initialUrl;
    imB.alt = altText + ' Buffer';
    imB.draggable = false;
    imB.style.width = 'var(--earth-image-inner-scale, 23.2vw)';
    imB.style.height = 'var(--earth-image-inner-scale, 23.2vw)';
    imB.style.position = 'absolute';
    imB.style.top = 'calc(50% + var(--earth-image-offset-y, 0vw))';
    imB.style.left = 'calc(50% + var(--earth-image-offset-x, 0vw))';
    imB.style.transform = 'translate3d(-50%, -45.5%, 0)';
    imB.style.webkitTransform = 'translate3d(-50%, -45.5%, 0)';
    imB.style.clipPath = 'circle(var(--earth-mask-radius, 45.2%) at 50% var(--earth-mask-position-y, 45.5%))';
    imB.style.WebkitClipPath = 'circle(var(--earth-mask-radius, 45.2%) at 50% var(--earth-mask-position-y, 45.5%))';
    imB.style.webkitBackfaceVisibility = 'hidden';
    imB.style.backfaceVisibility = 'hidden';
    imB.style.willChange = 'opacity';
    imB.style.objectFit = 'cover';
    imB.style.display = 'block';
    imB.style.mixBlendMode = 'lighten';
    imB.style.filter = 'blur(var(--earth-image-blur, 0.8px))';
    imB.style.zIndex = '2';
    imB.style.opacity = '0';
    imB.style.transition = `opacity var(${durVar}) ease-in-out`;

    const glowWrapper = document.createElement('div');
    glowWrapper.id = imgId + '-glow-wrapper';
    glowWrapper.style.position = 'absolute';
    glowWrapper.style.top = 'var(--earth-glow-wrapper-offset, -25%)';
    glowWrapper.style.left = 'var(--earth-glow-wrapper-offset, -25%)';
    glowWrapper.style.width = 'var(--earth-glow-wrapper-size, 150%)';
    glowWrapper.style.height = 'var(--earth-glow-wrapper-size, 150%)';
    glowWrapper.style.display = 'var(--earth-glow-display, block)';
    glowWrapper.style.mixBlendMode = 'lighten';
    glowWrapper.style.opacity = 'var(--earth-glow-opacity, 0.9)';
    glowWrapper.style.zIndex = '0';
    glowWrapper.style.pointerEvents = 'none';
    glowWrapper.style.filter = 'blur(var(--earth-glow-blur, 1vw))';

    const imGlow = document.createElement('img');
    imGlow.id = imgId + '-glow';
    imGlow.className = 'earth-image-glow';
    imGlow.src = initialUrl;
    imGlow.alt = altText + ' Glow';
    imGlow.style.width = 'var(--earth-image-inner-scale, 23.2vw)';
    imGlow.style.height = 'var(--earth-image-inner-scale, 23.2vw)';
    imGlow.style.position = 'absolute';
    imGlow.style.top = 'calc(50% + var(--earth-image-offset-y, 0vw))';
    imGlow.style.left = 'calc(50% + var(--earth-image-offset-x, 0vw))';
    imGlow.style.transform = 'translate3d(-50%, -45.5%, 0) scale(var(--earth-glow-scale, 1.15))';
    imGlow.style.webkitTransform = 'translate3d(-50%, -45.5%, 0) scale(var(--earth-glow-scale, 1.15))';
    
    // Safari WILL crash if we use mask-image + blur. So we use clip-path to extract the Earth, 
    // and let the parent glowWrapper's blur soften the sharp clip-path edge perfectly!
    imGlow.style.clipPath = 'circle(var(--earth-mask-radius, 45.2%) at 50% var(--earth-mask-position-y, 45.5%))';
    imGlow.style.WebkitClipPath = 'circle(var(--earth-mask-radius, 45.2%) at 50% var(--earth-mask-position-y, 45.5%))';
    imGlow.style.webkitBackfaceVisibility = 'hidden';
    imGlow.style.backfaceVisibility = 'hidden';
    imGlow.style.objectFit = 'cover';

    glowWrapper.appendChild(imGlow);
    c.appendChild(glowWrapper);
    c.appendChild(imA);
    c.appendChild(imB);

    return { container: c, img: imA, imgB: imB };
  }

  // Helper to build a vertical column containing circle and its centered label
  function buildCelestialColumn(colId, circleObj, labelText, labelId) {
    const col = document.createElement('div');
    col.id = colId;
    col.className = 'sun-column';
    col.style.display = 'flex';
    col.style.flexDirection = 'column';
    col.style.alignItems = 'center';
    col.style.justifyContent = 'flex-start';
    col.style.width = colId === 'sun-col-right' ? 'var(--earth-image-width, var(--sun-image-width, 34vw))' : 'var(--sun-image-width, 34vw)';
    col.style.position = 'relative';
    col.style.flexShrink = '0';
    col.style.backgroundColor = 'transparent';
    // Keep column wrapper mix-blend-mode normal so #sun-image-container's z-index participates directly against gauges & page
    col.style.mixBlendMode = 'normal';

    col.appendChild(circleObj.container);

    if (labelText) {
      const isLeft = colId === 'sun-col-left';
      if ((isLeft && SUN_LABEL_LEFT_ENABLED) || (!isLeft && SUN_LABEL_RIGHT_ENABLED)) {
        const lbl = document.createElement('div');
      lbl.id = labelId;
      lbl.className = 'sun-label';
      lbl.textContent = labelText;
      lbl.style.position = 'absolute';
      lbl.style.top = '100%';
      lbl.style.left = '50%';
      lbl.style.width = 'max-content';
      lbl.style.display = 'block';
      lbl.style.fontFamily = "var(--sun-label-font-family, 'light', sans-serif)";
      lbl.style.fontSize = 'var(--sun-label-font-size, 2.0vw)';
      lbl.style.letterSpacing = 'var(--sun-label-letter-spacing, 0.08vw)';
      lbl.style.paddingLeft = 'var(--sun-label-letter-spacing, 0.08vw)';
      lbl.style.color = 'var(--sun-label-color, #ffffff)';
      lbl.style.opacity = 'var(--sun-label-opacity, 0.70)';
      lbl.style.textTransform = 'var(--sun-label-text-transform, none)';
      lbl.style.marginTop = isLeft
        ? 'var(--sun-label-margin-top, 0.8vw)'
        : 'var(--earth-label-margin-top, var(--sun-label-margin-top, 0.8vw))';
      lbl.style.textAlign = 'center';
      lbl.style.whiteSpace = 'nowrap';
      lbl.style.userSelect = 'none';
      lbl.style.lineHeight = '1.2';
      lbl.style.boxSizing = 'border-box';
      lbl.style.transform = `translateX(calc(-50% + var(--sun-label-offset-x, 0vw) + var(--sun-label-${isLeft ? 'left' : 'right'}-offset-x, 0vw)))`;
      col.appendChild(lbl);
      }
    }

    return col;
  }

  // Left Circle: Sun Live (GOES-19 SUVI Fe195 Å)
  const useSunLoader = SUN_SIZZLE_ENABLED && SUN_LOADER_ENABLED;
  const leftSun = buildSunCircle(
    'sun-image-container',
    'sun-image',
    SUN_IMAGE_URL,
    'Live Sunspot & Coronal 27-Day Rotation Animation from GOES-19 SUVI Fe195',
    useSunLoader
  );
  const leftCol = buildCelestialColumn('sun-col-left', leftSun, SUN_LABEL_LEFT_TEXT, 'sun-label-left');

  // Pulsating Circle + Linear Astronomical Sun Symbol (☉) shown while sizzling sun movie is created
  let sunLoaderEl = null;
  if (useSunLoader) {
    const isMobLoader = window.innerWidth <= 767;
    const symRadius = isMobLoader ? SUN_LOADER_SYMBOL_RADIUS_MOBILE : SUN_LOADER_SYMBOL_RADIUS_DESKTOP;
    const dotRadius = isMobLoader ? SUN_LOADER_DOT_RADIUS_MOBILE : SUN_LOADER_DOT_RADIUS_DESKTOP;
    sunLoaderEl = document.createElement('div');
    sunLoaderEl.id = 'sun-sizzle-loader';
    sunLoaderEl.className = 'sun-sizzle-loader';
    sunLoaderEl.setAttribute('aria-label', 'Loading live sun movie');
    sunLoaderEl.innerHTML = `
        <svg class="sun-sizzle-loader-svg" viewBox="0 0 100 100" aria-hidden="true">
          <circle class="sun-loader-ring" cx="50" cy="50" r="46" />
          <g class="sun-loader-symbol-group">
            <circle class="sun-loader-symbol-circle" cx="50" cy="50" r="${symRadius}" />
            <circle class="sun-loader-symbol-dot" cx="50" cy="50" r="${dotRadius}" />
          </g>
        </svg>
      `;
    leftCol.appendChild(sunLoaderEl);
  }
  const existingSdo = document.getElementById('sdo-hmi-container');
  if (existingSdo) existingSdo.remove();

  // Right Circle: Earth Live (NOAA GOES-19 GeoColor Full Disk)
  const rightEarth = buildEarthCircle(
    'earth-image-container',
    'earth-image',
    EARTH_IMAGE_URL,
    'Live Earth GeoColor Full Disk from NOAA GOES-19 Satellite'
  );
  const rightCol = buildCelestialColumn('sun-col-right', rightEarth, SUN_LABEL_RIGHT_TEXT, 'sun-label-right');
  rightCol.classList.add('earth-column');

  let mainWrapper = null;

  if (SUN_DUO_MODE) {
    mainWrapper = document.createElement('div');
    mainWrapper.id = 'suns-row-wrapper';
    mainWrapper.className = 'suns-row-wrapper';
    mainWrapper.style.display = 'flex';
    mainWrapper.style.flexDirection = 'row';
    mainWrapper.style.justifyContent = 'flex-start';
    mainWrapper.style.alignItems = 'flex-start';
    mainWrapper.style.width = 'var(--world-clocks-width, 95vw)';
    mainWrapper.style.gap = '0'; // Controlled individually via left and right gap margins on all 4 objects
    mainWrapper.style.margin = 'var(--celestial-row-margin-top, var(--sun-image-margin-top, 0vw)) auto 0';
    mainWrapper.style.backgroundColor = 'transparent';
    // Keep row wrapper mix-blend-mode normal so #sun-image-container z-index floats above/under gauges, clocks, and Orrery freely
    mainWrapper.style.mixBlendMode = 'normal';
    mainWrapper.style.opacity = '0';
    mainWrapper.style.transition = 'opacity 1s ease';

    // 1. Left dial in celestial row: Solar Flare Scale dial (or duplicate Pacific dial)
    if (CELESTIAL_DIALS_ENABLED) {
      if (SOLAR_FLARE_DIAL_ENABLED) {
        const leftDial = buildSolarFlareColumn();
        mainWrapper.appendChild(leftDial);
      } else {
        const isMobile = window.innerWidth <= 767;
        const leftDial = buildWorldClockColumn({
          id: 'left',
          colId: 'celestial-clock-left',
          dialId: 'world-clock-dial-celestial-left',
          labelId: 'world-clock-label-celestial-left',
          timeId: 'world-clock-time-celestial-left',
          name: isMobile ? CELESTIAL_DIAL_LEFT_NAME_MOBILE : CELESTIAL_DIAL_LEFT_NAME_DESKTOP,
          timeZone: CELESTIAL_DIAL_LEFT_TIMEZONE,
          showTime: CELESTIAL_DIAL_LEFT_SHOW_TIME,
          isCelestial: true
        });
        mainWrapper.appendChild(leftDial);
      }
    }

    // 2. Big Sun column (150% size, vertically centered with other 3 circles)
    mainWrapper.appendChild(leftCol);

    // 3. Earth column or Geomagnetic Storm Dial
    if (EARTH_IMAGE_ENABLED) {
      mainWrapper.appendChild(rightCol);
    } else if (GEOMAGNETIC_STORM_DIAL_ENABLED) {
      const middleDial = buildGeomagneticStormColumn();
      mainWrapper.appendChild(middleDial);
    }

    // 4. Duplicate 5th timezone dial (UK) or Radio Blackout dial on the right
    if (CELESTIAL_DIALS_ENABLED) {
      if (RADIO_BLACKOUT_DIAL_ENABLED) {
        const rightDial = buildRadioBlackoutColumn();
        mainWrapper.appendChild(rightDial);
      } else {
        const isMobile = window.innerWidth <= 767;
        const rightDial = buildWorldClockColumn({
          id: 'right',
          colId: 'celestial-clock-right',
          dialId: 'world-clock-dial-celestial-right',
          labelId: 'world-clock-label-celestial-right',
          timeId: 'world-clock-time-celestial-right',
          name: isMobile ? CELESTIAL_DIAL_RIGHT_NAME_MOBILE : CELESTIAL_DIAL_RIGHT_NAME_DESKTOP,
          timeZone: CELESTIAL_DIAL_RIGHT_TIMEZONE,
          showTime: CELESTIAL_DIAL_RIGHT_SHOW_TIME,
          isCelestial: true
        });
        mainWrapper.appendChild(rightDial);
      }
    }
  } else {
    leftCol.classList.add('single-mode');
    leftCol.style.margin = 'var(--celestial-row-margin-top, var(--sun-image-margin-top, 2vw)) auto 0';
    mainWrapper = leftCol;
  }

  // Interactivity:
  // - Desktop Mouse: 3-stage click zoom (100% -> 150% -> 200% -> 100%) + free drag
  // - iPhone & iPad Touch: 2-finger fluid pinch/de-zoom (1x..3x), 1-finger drag when zoomed, 1-finger tap to reset home
  if (leftSun && leftSun.container && (SUN_ZOOM_ENABLED || SUN_PINCH_ZOOM_ENABLED || SUN_DRAG_ENABLED)) {
    const sunEl = leftSun.container;

    const isSunTransformed = () => (
      state.sunCurrentScale > 1.001 || Math.hypot(state.sunPanXVw, state.sunPanYVw) > 0.05
    );

    const syncSunTransformVars = (isLiveGesture = false) => {
      const isMob = window.innerWidth <= 767;
      const transformed = isSunTransformed();
      document.documentElement.style.setProperty('--sun-zoom-scale', state.sunCurrentScale.toFixed(4));
      document.documentElement.style.setProperty('--sun-pan-x', `${state.sunPanXVw.toFixed(3)}vw`);
      document.documentElement.style.setProperty('--sun-pan-y', `${state.sunPanYVw.toFixed(3)}vw`);

      sunEl.classList.toggle('is-sun-zoomed', transformed);
      // At default 1x, 'pan-y' allows 1-finger vertical page scrolling while blocking browser pinch-zoom;
      // once zoomed/moved, 'none' hands 1-finger dragging & 2-finger pinching completely to the Sun.
      sunEl.style.touchAction = (transformed || SUN_DRAG_AT_DEFAULT_SCALE_MOBILE) ? 'none' : 'pan-y';
      sunEl.style.cursor = isLiveGesture
        ? 'grabbing'
        : (transformed || (SUN_DRAG_ENABLED && !isMob && SUN_DRAG_AT_DEFAULT_SCALE_DESKTOP) ? 'grab' : 'pointer');
      sunEl.style.transition = isLiveGesture
        ? 'opacity 1s ease, transform 0ms linear'
        : 'opacity 1s ease, transform var(--sun-zoom-transition-ms, 360ms) cubic-bezier(0.22, 1, 0.36, 1)';
    };

    const resetSunToHome = () => {
      state.sunZoomStep = 0;
      state.sunCurrentScale = 1.0;
      state.sunPanXVw = 0;
      state.sunPanYVw = 0;
      syncSunTransformVars(false);
    };

    syncSunTransformVars(false);
    sunEl.setAttribute('role', 'button');
    sunEl.setAttribute('title', 'Click or pinch to zoom · Drag to move · Tap (on touch) to reset');

    // --- 1. DESKTOP MOUSE HANDLERS (Pointer Events restricted to mouse) ---
    let activeMousePointerId = null;
    let mouseStartX = 0;
    let mouseStartY = 0;
    let mouseStartPanXVw = 0;
    let mouseStartPanYVw = 0;
    let mouseMovedEnough = false;

    sunEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      const canMouseDrag = SUN_DRAG_ENABLED && (isSunTransformed() || SUN_DRAG_AT_DEFAULT_SCALE_DESKTOP);
      activeMousePointerId = e.pointerId;
      mouseStartX = e.clientX;
      mouseStartY = e.clientY;
      mouseStartPanXVw = state.sunPanXVw;
      mouseStartPanYVw = state.sunPanYVw;
      mouseMovedEnough = false;
      if (canMouseDrag && sunEl.setPointerCapture) {
        try { sunEl.setPointerCapture(e.pointerId); } catch (err) {}
      }
      e.preventDefault();
    });

    sunEl.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || activeMousePointerId !== e.pointerId) return;
      const canMouseDrag = SUN_DRAG_ENABLED && (isSunTransformed() || SUN_DRAG_AT_DEFAULT_SCALE_DESKTOP);
      if (!canMouseDrag) return;

      const dx = e.clientX - mouseStartX;
      const dy = e.clientY - mouseStartY;
      if (!mouseMovedEnough && Math.hypot(dx, dy) >= SUN_DRAG_CLICK_THRESHOLD_PX) {
        mouseMovedEnough = true;
      }
      if (mouseMovedEnough) {
        const vwFactor = 100 / Math.max(1, window.innerWidth);
        state.sunPanXVw = mouseStartPanXVw + dx * vwFactor;
        state.sunPanYVw = mouseStartPanYVw + dy * vwFactor;
        syncSunTransformVars(true);
      }
    });

    const finishMousePointer = (e) => {
      if (e.pointerType !== 'mouse' || activeMousePointerId !== e.pointerId) return;
      if (sunEl.hasPointerCapture && sunEl.hasPointerCapture(e.pointerId)) {
        try { sunEl.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      const wasDrag = mouseMovedEnough;
      activeMousePointerId = null;
      mouseMovedEnough = false;

      if (!wasDrag && e.type === 'pointerup' && SUN_ZOOM_ENABLED) {
        const isMob = window.innerWidth <= 767;
        const s1 = isMob ? SUN_ZOOM_STEP_1_SCALE_MOBILE : SUN_ZOOM_STEP_1_SCALE_DESKTOP;
        const s2 = isMob ? SUN_ZOOM_STEP_2_SCALE_MOBILE : SUN_ZOOM_STEP_2_SCALE_DESKTOP;
        state.sunZoomStep = (state.sunZoomStep + 1) % 3;
        if (state.sunZoomStep === 0) {
          state.sunCurrentScale = 1.0;
          state.sunPanXVw = 0;
          state.sunPanYVw = 0;
        } else {
          state.sunCurrentScale = state.sunZoomStep === 1 ? s1 : s2;
        }
      }
      syncSunTransformVars(false);
    };

    sunEl.addEventListener('pointerup', finishMousePointer);
    sunEl.addEventListener('pointercancel', finishMousePointer);

    // --- 2. iPHONE & iPAD TOUCH HANDLERS (2-finger pinch 1x..3x, 1-finger drag, 1-tap reset) ---
    let touchSessionActive = false;
    let gestureHadMultiTouch = false;
    let singleTouchMovedEnough = false;
    let singleTouchStartX = 0;
    let singleTouchStartY = 0;
    let singleTouchStartPanXVw = 0;
    let singleTouchStartPanYVw = 0;
    let pinchStartDist = 0;
    let pinchStartMidX = 0;
    let pinchStartMidY = 0;
    let pinchStartScale = 1.0;
    let pinchStartCenterX = 0;
    let pinchStartCenterY = 0;
    let pinchHomeCenterX = 0;
    let pinchHomeCenterY = 0;

    const anchorPinchBaseline = (t0, t1) => {
      const W = Math.max(1, window.innerWidth);
      const rect = sunEl.getBoundingClientRect();
      const currCx = rect.left + rect.width / 2;
      const currCy = rect.top + rect.height / 2;
      pinchHomeCenterX = currCx - (state.sunPanXVw / 100) * W;
      pinchHomeCenterY = currCy - (state.sunPanYVw / 100) * W;
      pinchStartCenterX = currCx;
      pinchStartCenterY = currCy;
      pinchStartDist = Math.max(10, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
      pinchStartMidX = (t0.clientX + t1.clientX) / 2;
      pinchStartMidY = (t0.clientY + t1.clientY) / 2;
      pinchStartScale = state.sunCurrentScale;
    };

    const anchorSingleTouchBaseline = (t0) => {
      singleTouchStartX = t0.clientX;
      singleTouchStartY = t0.clientY;
      singleTouchStartPanXVw = state.sunPanXVw;
      singleTouchStartPanYVw = state.sunPanYVw;
    };

    // Block Safari's proprietary viewport gesture zoom when pinching directly on the Sun
    sunEl.addEventListener('gesturestart', (e) => {
      if (SUN_PINCH_ZOOM_ENABLED) e.preventDefault();
    }, { passive: false });
    sunEl.addEventListener('gesturechange', (e) => {
      if (SUN_PINCH_ZOOM_ENABLED) e.preventDefault();
    }, { passive: false });

    sunEl.addEventListener('touchstart', (e) => {
      if (!touchSessionActive) {
        touchSessionActive = true;
        gestureHadMultiTouch = false;
        singleTouchMovedEnough = false;
      }

      if (e.touches.length >= 2 && SUN_PINCH_ZOOM_ENABLED) {
        gestureHadMultiTouch = true;
        e.preventDefault();
        anchorPinchBaseline(e.touches[0], e.touches[1]);
        syncSunTransformVars(true);
      } else if (e.touches.length === 1) {
        anchorSingleTouchBaseline(e.touches[0]);
        if (SUN_DRAG_ENABLED && (isSunTransformed() || SUN_DRAG_AT_DEFAULT_SCALE_MOBILE)) {
          e.preventDefault();
        }
      }
    }, { passive: false });

    sunEl.addEventListener('touchmove', (e) => {
      if (!touchSessionActive) return;

      if (e.touches.length >= 2 && SUN_PINCH_ZOOM_ENABLED) {
        e.preventDefault();
        if (!gestureHadMultiTouch) {
          gestureHadMultiTouch = true;
          anchorPinchBaseline(e.touches[0], e.touches[1]);
        }
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const currDist = Math.max(10, Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY));
        const currMidX = (t0.clientX + t1.clientX) / 2;
        const currMidY = (t0.clientY + t1.clientY) / 2;

        const isMob = window.innerWidth <= 767;
        const minScale = isMob ? SUN_PINCH_MIN_SCALE_MOBILE : SUN_PINCH_MIN_SCALE_DESKTOP;
        const maxScale = isMob ? SUN_PINCH_MAX_SCALE_MOBILE : SUN_PINCH_MAX_SCALE_DESKTOP;
        const nextScale = Math.min(maxScale, Math.max(minScale, pinchStartScale * (currDist / pinchStartDist)));
        const scaleRatio = nextScale / Math.max(0.01, pinchStartScale);

        // Keep the solar feature between your two fingers locked under the midpoint while scaling & panning
        const nextCenterX = currMidX - (pinchStartMidX - pinchStartCenterX) * scaleRatio;
        const nextCenterY = currMidY - (pinchStartMidY - pinchStartCenterY) * scaleRatio;
        const vwFactor = 100 / Math.max(1, window.innerWidth);

        state.sunCurrentScale = nextScale;
        state.sunPanXVw = (nextCenterX - pinchHomeCenterX) * vwFactor;
        state.sunPanYVw = (nextCenterY - pinchHomeCenterY) * vwFactor;
        syncSunTransformVars(true);
        return;
      }

      if (e.touches.length === 1 && SUN_DRAG_ENABLED && (isSunTransformed() || SUN_DRAG_AT_DEFAULT_SCALE_MOBILE)) {
        const t0 = e.touches[0];
        const dx = t0.clientX - singleTouchStartX;
        const dy = t0.clientY - singleTouchStartY;
        if (!singleTouchMovedEnough && Math.hypot(dx, dy) >= SUN_DRAG_CLICK_THRESHOLD_PX) {
          singleTouchMovedEnough = true;
        }
        if (singleTouchMovedEnough) {
          e.preventDefault();
          const vwFactor = 100 / Math.max(1, window.innerWidth);
          state.sunPanXVw = singleTouchStartPanXVw + dx * vwFactor;
          state.sunPanYVw = singleTouchStartPanYVw + dy * vwFactor;
          syncSunTransformVars(true);
        }
      }
    }, { passive: false });

    const finishTouchGesture = (e) => {
      if (!touchSessionActive) return;

      // If lifting from 2 fingers down to 1 remaining finger, re-anchor 1-finger pan smoothly without jumping
      if (e.touches.length === 1) {
        anchorSingleTouchBaseline(e.touches[0]);
        return;
      }

      if (e.touches.length === 0) {
        const wasMulti = gestureHadMultiTouch;
        const wasDrag = singleTouchMovedEnough;
        touchSessionActive = false;
        gestureHadMultiTouch = false;
        singleTouchMovedEnough = false;

        if (wasMulti) {
          // If pinched nearly all the way back down to 100%, settle cleanly back to home
          if (state.sunCurrentScale <= SUN_PINCH_SNAP_HOME_THRESHOLD) {
            resetSunToHome();
          } else {
            syncSunTransformVars(false);
          }
        } else if (!wasDrag && e.type === 'touchend') {
          // Clean 1-finger tap on iPhone / iPad resets size & location back to home
          if (isSunTransformed()) {
            resetSunToHome();
          } else {
            syncSunTransformVars(false);
          }
        } else {
          syncSunTransformVars(false);
        }
      }
    };

    sunEl.addEventListener('touchend', finishTouchGesture, { passive: true });
    sunEl.addEventListener('touchcancel', finishTouchGesture, { passive: true });

    sunEl.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
    });
  } else if (CELESTIAL_ROTATION_ON_CLICK) {
    leftCol.style.cursor = 'pointer';
    leftCol.setAttribute('role', 'button');
    leftCol.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof window.triggerSunRotation === 'function') window.triggerSunRotation();
    });
  }

  if (CELESTIAL_ROTATION_ON_CLICK) {
    rightCol.style.cursor = 'pointer';
    rightCol.setAttribute('role', 'button');
    rightCol.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof window.triggerEarthRotation === 'function') window.triggerEarthRotation();
    });
  }

  // Dedicated spacer below the duo row
  const spacer = document.createElement('div');
  spacer.id = 'sun-image-spacer';
  spacer.className = 'sun-image-spacer';
  spacer.style.height = 'var(--celestial-row-margin-bottom, var(--sun-image-margin-bottom, 2vw))';
  spacer.style.width = '100%';

  // Position directly below World Clocks (or above Cities Location Switcher / Last Updated)
  const worldClocks = document.getElementById('world-clocks-row-wrapper');
  const locSwitcher = document.getElementById('weather-location-switcher');
  const missingAssets = document.getElementById('weather-missing-assets');
  const lastUpdated = document.getElementById('weather-last-updated');
  const secondGauge = document.querySelector('.second-gauge-container');
  const mainContainer = document.querySelector('main.content') || document.querySelector('main') || document.body;

  if (worldClocks && worldClocks.parentNode === mainContainer) {
    mainContainer.insertBefore(mainWrapper, worldClocks.nextSibling);
    mainContainer.insertBefore(spacer, mainWrapper.nextSibling);
  } else if (locSwitcher && locSwitcher.parentNode === mainContainer) {
    mainContainer.insertBefore(mainWrapper, locSwitcher);
    mainContainer.insertBefore(spacer, locSwitcher);
  } else if (missingAssets && missingAssets.parentNode === mainContainer) {
    mainContainer.insertBefore(mainWrapper, missingAssets);
    mainContainer.insertBefore(spacer, missingAssets);
  } else if (lastUpdated && lastUpdated.parentNode === mainContainer) {
    mainContainer.insertBefore(mainWrapper, lastUpdated);
    mainContainer.insertBefore(spacer, lastUpdated);
  } else if (secondGauge && secondGauge.parentNode === mainContainer) {
    mainContainer.insertBefore(mainWrapper, secondGauge.nextSibling);
    mainContainer.insertBefore(spacer, mainWrapper.nextSibling);
  } else {
    mainContainer.appendChild(mainWrapper);
    mainContainer.appendChild(spacer);
  }

  // Ensure Orrery section, cities location switcher, F/C buttons, version #, and last updated are directly in mainContainer below celestial spacer
  createOrrerySectionIfMissing();
  const orrerySec = document.getElementById('orrery-section');
  const anchorForSwitcher = (orrerySec && orrerySec.parentNode === mainContainer) ? orrerySec : spacer;

  if (locSwitcher) {
    mainContainer.insertBefore(locSwitcher, anchorForSwitcher.nextSibling);
    const btnContainer = document.getElementById('temp-format-buttons');
    if (btnContainer) mainContainer.insertBefore(btnContainer, locSwitcher.nextSibling);
    const versionEl = document.getElementById('weather-version');
    if (versionEl) mainContainer.insertBefore(versionEl, (btnContainer || locSwitcher).nextSibling);
    if (lastUpdated) mainContainer.insertBefore(lastUpdated, (versionEl || btnContainer || locSwitcher).nextSibling);
  }

  // Clean up any stray standalone Earth container or spacer
  const oldEarthSpacer = document.getElementById('earth-image-spacer');
  if (oldEarthSpacer) oldEarthSpacer.remove();

  // Immediately synchronize world clocks and celestial flanking dials
  updateWorldClockHands();

  // =========================================================================
  // --- Left Sun: 27-Day Solar Rotation Engine (Single Cycle On-Demand) ---
  // =========================================================================
  let sunPreloadedImages = [];
  let isSunRotating = false;
  let sunFrameIndex = 0;
  let sunActiveLayer = 'a';

  if (Array.isArray(SUN_ANIMATION_FRAMES) && SUN_ANIMATION_FRAMES.length > 0) {
    const framesPerDay = SUN_ANIMATION_FRAMES.length > 27 ? 2 : 1;
    const targetCount = Math.max(1, Math.min(SUN_ANIMATION_FRAMES.length, Math.round(SUN_ANIMATION_DAYS * framesPerDay + 1)));
    const activeFrameNames = SUN_ANIMATION_FRAMES.slice(-targetCount);
    const frameUrls = activeFrameNames.map(name => {
      let fn = name;
      const isMobile = window.innerWidth <= 767;
      const resSetting = isMobile ? SUN_ANIMATION_RESOLUTION_MOBILE : SUN_ANIMATION_RESOLUTION_DESKTOP;
      if (resSetting === '300x300' && fn.includes('600x600')) {
        fn = fn.replace('600x600', '300x300');
      } else if (resSetting === '600x600' && fn.includes('300x300')) {
        fn = fn.replace('300x300', '600x600');
      }
      if (fn === 'latest.jpg') {
        const resFile = resSetting === '300x300' ? '300x300.jpg' : '600x600.jpg';
        return `${SUN_IMAGE_BASE_URL}${resFile}?t=${Date.now()}`;
      }
      return SUN_IMAGE_BASE_URL + fn;
    });

    sunPreloadedImages = frameUrls.map((url) => {
      const pImg = new Image();
      pImg.src = url;
      return pImg;
    });

    // Default: Live sizzling sun displayed on Layer A
    if (leftSun && leftSun.img) {
      leftSun.img.src = SUN_SIZZLE_FRAMES_SEED[SUN_SIZZLE_FRAMES_SEED.length - 1] || SUN_IMAGE_URL;
      leftSun.img.style.zIndex = '1';
      leftSun.img.style.opacity = '1';
    }
    if (leftSun && leftSun.imgB) {
      leftSun.imgB.src = SUN_SIZZLE_FRAMES_SEED[SUN_SIZZLE_FRAMES_SEED.length - 1] || SUN_IMAGE_URL;
      leftSun.imgB.style.zIndex = '2';
      leftSun.imgB.style.opacity = '0';
    }

    function runSunCycleStep() {
      if (!isSunRotating || sunPreloadedImages.length <= 1) {
        isSunRotating = false;
        const sunLabel = document.getElementById('sun-label-left');
        if (sunLabel) sunLabel.textContent = SUN_LABEL_LEFT_DEFAULT_TEXT;
        if (leftSun && leftSun.imgRot) leftSun.imgRot.style.opacity = '0';
        if (leftSun && leftSun.imgRotB) leftSun.imgRotB.style.opacity = '0';
        return;
      }

      const totalFrames = sunPreloadedImages.length;
      const nextIdx = sunFrameIndex + 1;
      const isMobile = window.innerWidth <= 767;

      if (nextIdx >= totalFrames) {
        isSunRotating = false;
        state.sunAnimationTimeoutId = null;
        const sunLabel = document.getElementById('sun-label-left');
        if (sunLabel) sunLabel.textContent = SUN_LABEL_LEFT_DEFAULT_TEXT;
        if (leftSun && leftSun.imgRot) leftSun.imgRot.style.opacity = '0';
        if (leftSun && leftSun.imgRotB) leftSun.imgRotB.style.opacity = '0';
        
        if (leftSun && leftSun.img) {
            leftSun.img.style.transition = 'none';
            leftSun.img.offsetHeight;
            if (sizzleActiveLayer === 'a') leftSun.img.style.opacity = '1';
        }
        if (leftSun && leftSun.imgB) {
            leftSun.imgB.style.transition = 'none';
            leftSun.imgB.offsetHeight;
            if (sizzleActiveLayer === 'b') leftSun.imgB.style.opacity = '1';
        }

        if (SUN_SIZZLE_ENABLED && typeof startSunSizzleLoop === 'function') {
          startSunSizzleLoop();
        }
        return;
      }

      const nextImg = sunPreloadedImages[nextIdx];
      if (!nextImg || (!nextImg.complete && nextImg.naturalWidth === 0)) {
        state.sunAnimationTimeoutId = setTimeout(runSunCycleStep, 40);
        return;
      }

      const fps = isMobile ? SUN_ANIMATION_FPS_MOBILE : SUN_ANIMATION_FPS_DESKTOP;
      const delay = Math.max(20, Math.round(1000 / Math.max(1, fps)));

      // Pre-decode into the inactive buffer before swapping to prevent flicker
      const targetBuffer = (sunActiveLayer === 'a') ? leftSun.imgRotB : leftSun.imgRot;
      if (targetBuffer) {
          targetBuffer.src = nextImg.src;
          
          // The position is fully controlled by var(--sun-rotation-offset-x) defined in buildSunCircle
          
          const doSwap = () => {
              if (!isSunRotating) return;
              if (sunActiveLayer === 'a') {
                  if (leftSun.imgRotB) leftSun.imgRotB.style.zIndex = '4';
                  if (leftSun.imgRot) leftSun.imgRot.style.zIndex = '3';
                  if (leftSun.imgRotB) leftSun.imgRotB.style.opacity = '1';
                  if (leftSun.imgRot) leftSun.imgRot.style.opacity = '0';
                  sunActiveLayer = 'b';
              } else {
                  if (leftSun.imgRot) leftSun.imgRot.style.zIndex = '4';
                  if (leftSun.imgRotB) leftSun.imgRotB.style.zIndex = '3';
                  if (leftSun.imgRot) leftSun.imgRot.style.opacity = '1';
                  if (leftSun.imgRotB) leftSun.imgRotB.style.opacity = '0';
                  sunActiveLayer = 'a';
              }
              
              sunFrameIndex = nextIdx;

              const isLastFrame = nextIdx === totalFrames - 1;
              if (isLastFrame) {
                const loopPause = isMobile ? SUN_ANIMATION_LOOP_PAUSE_MS_MOBILE : SUN_ANIMATION_LOOP_PAUSE_MS_DESKTOP;
                const pauseMs = (typeof loopPause === 'number' && loopPause > 0) ? loopPause : (SUN_ANIMATION_LOOP_PAUSE_MS || 1200);
                setTimeout(() => {
                  isSunRotating = false;
                  state.sunAnimationTimeoutId = null;
                  const sunLabel = document.getElementById('sun-label-left');
                  if (sunLabel) sunLabel.textContent = SUN_LABEL_LEFT_DEFAULT_TEXT;
                  if (leftSun && leftSun.imgRot) leftSun.imgRot.style.opacity = '0';
                  if (leftSun && leftSun.imgRotB) leftSun.imgRotB.style.opacity = '0';
                  
                  // Sync the Sizzle loop to its most recent frame so it matches the 27-day 'latest' frame
                  if (currentSizzleUrls && currentSizzleUrls.length > 0) {
                      sizzleIndex = currentSizzleUrls.length - 1;
                      sizzleDirection = -1;
                      const syncSrc = currentSizzleUrls[sizzleIndex];
                      if (leftSun && leftSun.img && sizzleActiveLayer === 'a') {
                          leftSun.img.src = syncSrc;
                          if (leftSun.img.decode) leftSun.img.decode().catch(()=>{});
                      }
                      if (leftSun && leftSun.imgB && sizzleActiveLayer === 'b') {
                          leftSun.imgB.src = syncSrc;
                          if (leftSun.imgB.decode) leftSun.imgB.decode().catch(()=>{});
                      }
                      
                      // Also sync the INACTIVE layer so the first crossfade doesn't jump to an old stale frame
                      const step = getNextSizzleStep(sizzleIndex, sizzleDirection, currentSizzleUrls.length);
                      const nextSrc = currentSizzleUrls[step.idx];
                      if (nextSrc) {
                          if (leftSun && leftSun.imgB && sizzleActiveLayer === 'a') {
                              leftSun.imgB.src = nextSrc;
                              if (leftSun.imgB.decode) leftSun.imgB.decode().catch(()=>{});
                          }
                          if (leftSun && leftSun.img && sizzleActiveLayer === 'b') {
                              leftSun.img.src = nextSrc;
                              if (leftSun.img.decode) leftSun.img.decode().catch(()=>{});
                          }
                      }
                  }
                  
                  if (leftSun && leftSun.img) {
                      leftSun.img.style.transition = 'none';
                      leftSun.img.offsetHeight;
                      if (sizzleActiveLayer === 'a') leftSun.img.style.opacity = '1';
                  }
                  if (leftSun && leftSun.imgB) {
                      leftSun.imgB.style.transition = 'none';
                      leftSun.imgB.offsetHeight;
                      if (sizzleActiveLayer === 'b') leftSun.imgB.style.opacity = '1';
                  }

                  if (SUN_SIZZLE_ENABLED && typeof startSunSizzleLoop === 'function') {
                    startSunSizzleLoop();
                  }
                }, pauseMs);
              } else {
                state.sunAnimationTimeoutId = setTimeout(runSunCycleStep, delay);
              }
          };

          if (targetBuffer.decode) {
              targetBuffer.decode().then(doSwap).catch(doSwap);
          } else {
              doSwap();
          }
      }
    }

    function triggerSunRotation() {
      if (!SUN_ANIMATION_ENABLED) return;
      if (isSunRotating || sunPreloadedImages.length <= 1) return;
      if (sunSizzleTimeoutId) {
        clearTimeout(sunSizzleTimeoutId);
        sunSizzleTimeoutId = null;
      }
      isSunRotating = true;
      sunFrameIndex = 0;
      sunActiveLayer = 'a';

      const sunLabel = document.getElementById('sun-label-left');
      if (sunLabel) sunLabel.textContent = SUN_LABEL_LEFT_ROTATING_TEXT;
      
      // Hide the Sizzle Sun instantly so it doesn't bleed through via mix-blend-mode
      if (leftSun && leftSun.img) {
          leftSun.img.style.transition = 'none';
          leftSun.img.style.opacity = '0';
      }
      if (leftSun && leftSun.imgB) {
          leftSun.imgB.style.transition = 'none';
          leftSun.imgB.style.opacity = '0';
      }

      if (leftSun && leftSun.imgRot && sunPreloadedImages[0]) {
        leftSun.imgRot.src = sunPreloadedImages[0].src;
        const isMobile = window.innerWidth <= 767;
        
        const startPlayback = () => {
            leftSun.imgRot.style.zIndex = '4';
            leftSun.imgRot.style.opacity = '1';
            if (leftSun.imgRotB) {
                leftSun.imgRotB.style.zIndex = '3';
                leftSun.imgRotB.style.opacity = '0';
            }
            const initFps = isMobile ? SUN_ANIMATION_FPS_MOBILE : SUN_ANIMATION_FPS_DESKTOP;
            const initDelay = Math.max(20, Math.round(1000 / Math.max(1, initFps)));
            if (state.sunAnimationTimeoutId) clearTimeout(state.sunAnimationTimeoutId);
            state.sunAnimationTimeoutId = setTimeout(runSunCycleStep, initDelay);
        };
        if (leftSun.imgRot.decode) {
            leftSun.imgRot.decode().then(startPlayback).catch(startPlayback);
        } else {
            startPlayback();
        }
      }
    }

    window.triggerSunRotation = triggerSunRotation;

    // =========================================================================
    // --- LEFT SUN SIZZLE ENGINE (Live Sizzling Solar Flare Loop) ---
    // =========================================================================
    let sunSizzleTimeoutId = null;
    let preloadedSizzleImages = [];
    let sizzleIndex = 0;
    let sizzleDirection = 1; // 1 = forward, -1 = backward
    let sizzleActiveLayer = 'a'; // 'a' or 'b' for dual-buffer smooth cross-dissolve
    let currentSizzleUrls = [...SUN_SIZZLE_FRAMES_SEED];
    let hasRevealedSizzleSun = !useSunLoader;
    let activeSizzleBatchId = 0;

    function revealSizzleSun(firstSrc, secondSrc) {
      hasRevealedSizzleSun = true;
      if (leftSun && leftSun.img && firstSrc) {
        leftSun.img.src = firstSrc;
        leftSun.img.style.visibility = 'visible';
        leftSun.img.style.zIndex = '1';
        leftSun.img.style.transitionDuration = '450ms';
        leftSun.img.style.opacity = '1';
      }
      if (leftSun && leftSun.imgB && secondSrc) {
        leftSun.imgB.src = secondSrc;
        leftSun.imgB.style.visibility = 'visible';
        leftSun.imgB.style.zIndex = '2';
        leftSun.imgB.style.opacity = '0';
      }
      if (sunLoaderEl) {
        sunLoaderEl.classList.add('is-hidden');
      }
    }

    function getNextSizzleStep(curIdx, curDir, total) {
      if (total <= 1) return { idx: 0, dir: 1, isEnd: true };
      if (SUN_SIZZLE_PLAYBACK_MODE === 'pingpong') {
        let newDir = curDir;
        let nextIdx = curIdx;
        let isEnd = false;
        if (newDir === 1) {
          if (curIdx >= total - 1) {
            newDir = -1;
            nextIdx = total - 2;
            isEnd = true;
          } else {
            nextIdx = curIdx + 1;
          }
        } else {
          if (curIdx <= 0) {
            newDir = 1;
            nextIdx = 1;
            isEnd = true;
          } else {
            nextIdx = curIdx - 1;
          }
        }
        return { idx: Math.max(0, Math.min(total - 1, nextIdx)), dir: newDir, isEnd };
      } else {
        const isEnd = curIdx >= total - 1;
        const nextIdx = (curIdx + 1) % total;
        return { idx: nextIdx, dir: 1, isEnd };
      }
    }

    function runSunSizzleStep() {
      if (!SUN_SIZZLE_ENABLED || isSunRotating || preloadedSizzleImages.length <= 1) return;

      const totalFrames = preloadedSizzleImages.length;
      if (totalFrames <= 1) return;

      sizzleIndex = Math.max(0, Math.min(totalFrames - 1, sizzleIndex));
      const step = getNextSizzleStep(sizzleIndex, sizzleDirection, totalFrames);
      const nextImg = preloadedSizzleImages[step.idx];
      if (!nextImg || !nextImg.complete || nextImg.naturalWidth === 0) {
        sunSizzleTimeoutId = setTimeout(runSunSizzleStep, 40);
        return;
      }

      const isMobile = window.innerWidth <= 767;
      const fps = isMobile ? SUN_SIZZLE_FPS_MOBILE : SUN_SIZZLE_FPS_DESKTOP;
      let delay = Math.max(30, Math.round(1000 / Math.max(1, fps)));
      if (step.isEnd && SUN_SIZZLE_PAUSE_END_MS > 0) delay += SUN_SIZZLE_PAUSE_END_MS;

      const sizzleFade = isMobile ? SUN_SIZZLE_CROSSFADE_MS_MOBILE : SUN_SIZZLE_CROSSFADE_MS_DESKTOP;
      const fadeDuration = Math.min(sizzleFade, Math.round(delay * 0.70));

      if (leftSun && leftSun.imgB) {
        if (leftSun.img) leftSun.img.style.transitionDuration = `${fadeDuration}ms`;
        if (leftSun.imgB) leftSun.imgB.style.transitionDuration = `${fadeDuration}ms`;

        if (sizzleActiveLayer === 'a') {
          leftSun.imgB.style.left = 'calc(50% + var(--sun-image-offset-x, 0vw))'; // Enforce before fade
          leftSun.imgB.style.zIndex = '2';
          leftSun.img.style.zIndex = '1';
          leftSun.imgB.style.opacity = '1';
          leftSun.img.style.opacity = '0';
          sizzleActiveLayer = 'b';
          sizzleIndex = step.idx;
          sizzleDirection = step.dir;

          const cueStep = getNextSizzleStep(sizzleIndex, sizzleDirection, totalFrames);
          const cueImg = preloadedSizzleImages[cueStep.idx];
          if (cueImg && cueImg.src) {
            setTimeout(() => {
              if (leftSun && leftSun.img && sizzleActiveLayer === 'b' && !isSunRotating) {
                leftSun.img.src = cueImg.src;
                if (leftSun.img.decode) leftSun.img.decode().catch(() => {});
              }
            }, fadeDuration + 10);
          }
        } else {
          leftSun.img.style.left = 'calc(50% + var(--sun-image-offset-x, 0vw))'; // Enforce before fade
          leftSun.img.style.zIndex = '2';
          leftSun.imgB.style.zIndex = '1';
          leftSun.img.style.opacity = '1';
          leftSun.imgB.style.opacity = '0';
          sizzleActiveLayer = 'a';
          sizzleIndex = step.idx;
          sizzleDirection = step.dir;

          const cueStep = getNextSizzleStep(sizzleIndex, sizzleDirection, totalFrames);
          const cueImg = preloadedSizzleImages[cueStep.idx];
          if (cueImg && cueImg.src) {
            setTimeout(() => {
              if (leftSun && leftSun.imgB && sizzleActiveLayer === 'a' && !isSunRotating) {
                leftSun.imgB.src = cueImg.src;
                if (leftSun.imgB.decode) leftSun.imgB.decode().catch(() => {});
              }
            }, fadeDuration + 10);
          }
        }
      } else if (leftSun && leftSun.img) {
        sizzleIndex = step.idx;
        sizzleDirection = step.dir;
        if (nextImg && nextImg.src) leftSun.img.src = nextImg.src;
      }

      sunSizzleTimeoutId = setTimeout(runSunSizzleStep, delay);
    }

    function startSunSizzleLoop() {
      if (!SUN_SIZZLE_ENABLED || isSunRotating || preloadedSizzleImages.length <= 1) return;
      if (sunSizzleTimeoutId) clearTimeout(sunSizzleTimeoutId);

      // Seamless resumption from the live sun frame without 0ms hard cuts or abrupt layer snaps
      sizzleIndex = Math.max(0, preloadedSizzleImages.length - 1);
      sizzleDirection = -1;
      sizzleActiveLayer = (sunActiveLayer === 'b') ? 'b' : 'a';

      const isMobile = window.innerWidth <= 767;
      const sizzleFade = isMobile ? SUN_SIZZLE_CROSSFADE_MS_MOBILE : SUN_SIZZLE_CROSSFADE_MS_DESKTOP;
      if (leftSun && leftSun.img) leftSun.img.style.transitionDuration = `${sizzleFade}ms`;
      if (leftSun && leftSun.imgB) leftSun.imgB.style.transitionDuration = `${sizzleFade}ms`;

      // Cue up next step on the inactive buffer
      const inactiveLayer = sizzleActiveLayer === 'a' ? (leftSun ? leftSun.imgB : null) : (leftSun ? leftSun.img : null);
      const activeLayer = sizzleActiveLayer === 'a' ? (leftSun ? leftSun.img : null) : (leftSun ? leftSun.imgB : null);
      
      // USER REQUEST: Instantly hide the 27-day movie's last frame to prevent ghost image flashing during the crossfade
      if (activeLayer) {
        activeLayer.style.transitionDuration = '0ms';
        activeLayer.style.opacity = '0';
      }

      const nextStep = getNextSizzleStep(sizzleIndex, sizzleDirection, preloadedSizzleImages.length);
      if (inactiveLayer && preloadedSizzleImages[nextStep.idx]) {
        inactiveLayer.style.opacity = '0';
        inactiveLayer.style.left = 'calc(50% + var(--sun-image-offset-x, 0vw))';
        if (inactiveLayer.src !== preloadedSizzleImages[nextStep.idx].src) {
          inactiveLayer.src = preloadedSizzleImages[nextStep.idx].src;
          if (inactiveLayer.decode) inactiveLayer.decode().catch(() => {});
        }
      }

      const fps = isMobile ? SUN_SIZZLE_FPS_MOBILE : SUN_SIZZLE_FPS_DESKTOP;
      const initDelay = Math.max(30, Math.round(1000 / Math.max(1, fps)));
      sunSizzleTimeoutId = setTimeout(runSunSizzleStep, initDelay);
    }

    function setupSizzleFrames(urls, isInitial = false) {
      const uniqueUrls = Array.from(new Set(urls)).sort();
      if (uniqueUrls.length === 0) return;

      const isMobile = window.innerWidth <= 767;
      const frameStep = isMobile ? SUN_SIZZLE_FRAME_STEP_MOBILE : SUN_SIZZLE_FRAME_STEP_DESKTOP;
      const steppedUrls = frameStep > 1
        ? uniqueUrls.filter((_, idx) => (uniqueUrls.length - 1 - idx) % frameStep === 0)
        : uniqueUrls;

      const maxCount = isMobile ? SUN_SIZZLE_FRAME_COUNT_MOBILE : SUN_SIZZLE_FRAME_COUNT_DESKTOP;
      const frameLimit = Math.max(2, Math.min(steppedUrls.length, maxCount));
      const resSetting = isMobile ? SUN_ANIMATION_RESOLUTION_MOBILE : SUN_ANIMATION_RESOLUTION_DESKTOP;
      const selectedUrls = steppedUrls.slice(-frameLimit).map(u => {
        if (resSetting === '300x300') {
          return u.replace('600x600', '300x300');
        }
        return u;
      });

      const batchId = ++activeSizzleBatchId;

      if (!useSunLoader && (isInitial || preloadedSizzleImages.length === 0)) {
        preloadedSizzleImages = selectedUrls.map(u => {
          const imgObj = new Image();
          imgObj.src = u;
          return imgObj;
        });
        sizzleIndex = 0;
        sizzleDirection = 1;
        sizzleActiveLayer = 'a';

        if (leftSun && leftSun.img && preloadedSizzleImages[0]) {
          leftSun.img.src = preloadedSizzleImages[0].src;
          leftSun.img.style.visibility = 'visible';
          leftSun.img.style.zIndex = '1';
          leftSun.img.style.opacity = '1';
        }
        if (leftSun && leftSun.imgB && preloadedSizzleImages.length > 1) {
          leftSun.imgB.src = preloadedSizzleImages[1].src;
          leftSun.imgB.style.visibility = 'visible';
          leftSun.imgB.style.zIndex = '2';
          leftSun.imgB.style.opacity = '0';
        }

        if (!sunSizzleTimeoutId && !isSunRotating && preloadedSizzleImages.length > 1) {
          const fps = isMobile ? SUN_SIZZLE_FPS_MOBILE : SUN_SIZZLE_FPS_DESKTOP;
          const initDelay = Math.max(30, Math.round(1000 / Math.max(1, fps)));
          sunSizzleTimeoutId = setTimeout(runSunSizzleStep, initDelay);
        }
      } else {
        // Verified throttled preloading: only valid loaded frames (naturalWidth > 0) enter playback
        // so Safari never displays broken-image '?' squares or flickers while building the movie.
        let validLoaded = 0;
        let settled = 0;
        let batchActivated = false;
        const minReady = isMobile ? SUN_LOADER_MIN_READY_FRAMES_MOBILE : SUN_LOADER_MIN_READY_FRAMES_DESKTOP;
        const readyTarget = !hasRevealedSizzleSun
          ? Math.min(Math.max(2, minReady), selectedUrls.length)
          : Math.min(3, selectedUrls.length);

        const syncValidBatch = () => {
          if (batchId !== activeSizzleBatchId) return;
          const validImages = newImages.filter(im => im.complete && im.naturalWidth > 0);
          if (!batchActivated) {
            if (validImages.length >= readyTarget || (settled >= selectedUrls.length && validImages.length >= 1)) {
              batchActivated = true;
              preloadedSizzleImages = validImages;
              if (!hasRevealedSizzleSun) {
                sizzleIndex = 0;
                sizzleDirection = 1;
                sizzleActiveLayer = 'a';
                revealSizzleSun(validImages[0].src, validImages[1] ? validImages[1].src : validImages[0].src);
                if (!sunSizzleTimeoutId && !isSunRotating && preloadedSizzleImages.length > 1) {
                  const fps = isMobile ? SUN_SIZZLE_FPS_MOBILE : SUN_SIZZLE_FPS_DESKTOP;
                  const initDelay = Math.max(30, Math.round(1000 / Math.max(1, fps)));
                  sunSizzleTimeoutId = setTimeout(runSunSizzleStep, initDelay);
                }
              } else {
                sizzleIndex = Math.max(0, Math.min(preloadedSizzleImages.length - 1, sizzleIndex));
              }
            }
          } else if (validImages.length > 0) {
            preloadedSizzleImages = validImages;
            sizzleIndex = Math.max(0, Math.min(preloadedSizzleImages.length - 1, sizzleIndex));
            if (!sunSizzleTimeoutId && !isSunRotating && preloadedSizzleImages.length > 1) {
              const fps = isMobile ? SUN_SIZZLE_FPS_MOBILE : SUN_SIZZLE_FPS_DESKTOP;
              const initDelay = Math.max(30, Math.round(1000 / Math.max(1, fps)));
              sunSizzleTimeoutId = setTimeout(runSunSizzleStep, initDelay);
            }
          }
        };

        const newImages = selectedUrls.map(() => {
          const imgObj = new Image();
          imgObj.onload = () => {
            if (imgObj.naturalWidth > 0) validLoaded++;
            settled++;
            syncValidBatch();
          };
          imgObj.onerror = () => {
            settled++;
            syncValidBatch();
          };
          // DO NOT immediately assign .src here, as 144 concurrent requests will make iOS Safari abort them.
          return imgObj;
        });

        // Throttle image loading to prevent iOS Safari from silently aborting massive concurrent requests
        let loadIdx = 0;
        function loadNextBatch() {
          if (batchId !== activeSizzleBatchId) return;
          const batchSize = isMobile ? 4 : 10;
          for (let b = 0; b < batchSize && loadIdx < selectedUrls.length; b++, loadIdx++) {
            newImages[loadIdx].src = selectedUrls[loadIdx];
          }
          if (loadIdx < selectedUrls.length) {
            setTimeout(loadNextBatch, isMobile ? 150 : 50);
          }
        }
        loadNextBatch();
      }
    }

    if (!useSunLoader && SUN_SIZZLE_ENABLED && Array.isArray(currentSizzleUrls) && currentSizzleUrls.length > 0) {
      setupSizzleFrames(currentSizzleUrls, true);
    }

    // Auto-fetch freshest live frames from NOAA STAR SUVI Fe195
    async function refreshLiveSizzleFrames() {
      try {
        const isMobile = window.innerWidth <= 767;
        const band = SUN_SIZZLE_BAND || 'Fe195';
        const fetchLen = isMobile ? SUN_SIZZLE_FETCH_LENGTH_MOBILE : SUN_SIZZLE_FETCH_LENGTH_DESKTOP;
        const length = Math.max(60, Math.min(720, fetchLen || 720));
        const res = await fetch(`https://www.star.nesdis.noaa.gov/goes/SUVI_band.php?sat=G19&band=${band}&length=${length}&_t=${Date.now()}`, {
          cache: 'no-store'
        });
        if (!res.ok) throw new Error(`SUVI HTTP status ${res.status}`);
        const html = await res.text();
        
        // NOAA serves different image resolutions (e.g. 1200x1200 or 300x300) depending on the User-Agent (Mobile vs Desktop).
        // To ensure we always get a match, we capture the timestamp and manually construct the 600x600.jpg URL.
        const regex = new RegExp(`src=['"]https:\\/\\/cdn\\.star\\.nesdis\\.noaa\\.gov\\/GOES19\\/SUVI\\/FD\\/${band}\\/([0-9]+)_GOES19-SUVI-${band}-[a-zA-Z0-9x]+\\.jpg['"]`, 'g');
        const matches = [...html.matchAll(regex)];
        if (matches && matches.length >= 2) {
          // Extract unique timestamps to avoid duplicates if NOAA serves multiple resolutions of the same frame
          const timestamps = Array.from(new Set(matches.map(m => m[1]))).sort();
          const rawUrls = timestamps.map(ts => `https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/${band}/${ts}_GOES19-SUVI-${band}-600x600.jpg`);
          
          currentSizzleUrls = rawUrls;
          setupSizzleFrames(currentSizzleUrls, false);
          return;
        }
        throw new Error('SUVI frame list returned fewer than 2 frames');
      } catch (err) {
        console.warn('Auto-refresh of SUVI frames skipped (using active frames):', err);
        // Graceful fallback if initial live fetch fails: verify latest.jpg before revealing
        if (!hasRevealedSizzleSun && SUN_IMAGE_URL) {
          const fallbackImg = new Image();
          fallbackImg.onload = () => {
            if (!hasRevealedSizzleSun && fallbackImg.naturalWidth > 0) {
              revealSizzleSun(fallbackImg.src, fallbackImg.src);
            }
          };
          fallbackImg.src = SUN_IMAGE_URL;
        }
      }
    }

    if (useSunLoader) {
      refreshLiveSizzleFrames();
    } else {
      setTimeout(refreshLiveSizzleFrames, 2500);
    }
    setInterval(refreshLiveSizzleFrames, SUN_SIZZLE_AUTO_REFRESH_MS);
  }

  // =========================================================================
  // --- Right Earth: GeoColor Rotation Engine (Single Cycle On-Demand) ---
  // =========================================================================
  let earthPreloadedImages = [];
  let isEarthRotating = false;
  let earthFrameIndex = 0;
  let earthActiveLayer = 'a';

  const isDayNight = EARTH_ANIMATION_MODE === 'daynight';
  const earthFetchLength = isDayNight ? EARTH_DAYNIGHT_FETCH_LENGTH : EARTH_WEATHER_FETCH_LENGTH;
  const earthFrameStep = Math.max(1, Math.round(isDayNight ? EARTH_DAYNIGHT_FRAME_STEP : EARTH_WEATHER_FRAME_STEP));
  const earthFrameCount = isDayNight ? EARTH_DAYNIGHT_FRAME_COUNT : EARTH_WEATHER_FRAME_COUNT;
  const earthFps = isDayNight ? EARTH_DAYNIGHT_FPS : EARTH_WEATHER_FPS;
  const earthResSize = EARTH_ANIMATION_RESOLUTION === '678x678' ? '678x678' : '1808x1808';

  function setupEarthPreload(rawUrls) {
    const uniqueUrls = Array.from(new Set(rawUrls)).sort();
    if (uniqueUrls.length === 0) return;

    const steppedUrls = earthFrameStep > 1
      ? uniqueUrls.filter((_, idx) => (uniqueUrls.length - 1 - idx) % earthFrameStep === 0)
      : uniqueUrls;

    const frameLimit = Math.max(2, Math.min(steppedUrls.length, earthFrameCount));
    const selectedUrls = steppedUrls.slice(-frameLimit).map(u => u.replace('1808x1808', earthResSize));

    earthPreloadedImages = selectedUrls.map(url => {
      const img = new Image();
      img.src = url;
      return img;
    });
  }

  // Seed frames loaded immediately
  if (Array.isArray(EARTH_FRAMES_SEED) && EARTH_FRAMES_SEED.length > 0) {
    setupEarthPreload(EARTH_FRAMES_SEED);
  }

  // Default: Static live Earth displayed on Layer A
  if (rightEarth && rightEarth.img) {
    rightEarth.img.src = EARTH_IMAGE_URL;
    rightEarth.img.style.zIndex = '1';
    rightEarth.img.style.opacity = '1';
  }
  if (rightEarth && rightEarth.imgB) {
    rightEarth.imgB.src = EARTH_IMAGE_URL;
    rightEarth.imgB.style.zIndex = '2';
    rightEarth.imgB.style.opacity = '0';
  }

  function runEarthCycleStep() {
    if (!isEarthRotating || earthPreloadedImages.length <= 1) {
      isEarthRotating = false;
      const earthLabel = document.getElementById('sun-label-right');
      if (earthLabel) earthLabel.textContent = SUN_LABEL_RIGHT_DEFAULT_TEXT;
      return;
    }

    const totalFrames = earthPreloadedImages.length;
    const nextIdx = earthFrameIndex + 1;

    if (nextIdx >= totalFrames) {
      isEarthRotating = false;
      state.earthAnimationTimeoutId = null;
      const earthLabel = document.getElementById('sun-label-right');
      if (earthLabel) earthLabel.textContent = SUN_LABEL_RIGHT_DEFAULT_TEXT;
      return;
    }

    const nextImg = earthPreloadedImages[nextIdx];
    if (!nextImg || (!nextImg.complete && nextImg.naturalWidth === 0)) {
      state.earthAnimationTimeoutId = setTimeout(runEarthCycleStep, 40);
      return;
    }

    const isLastFrame = nextIdx === totalFrames - 1;
    const delay = Math.round(1000 / Math.max(1, earthFps));
    const isMobile = window.innerWidth <= 767;
    const crossfadeDuration = isMobile ? EARTH_ANIMATION_CROSSFADE_MS_MOBILE : EARTH_ANIMATION_CROSSFADE_MS_DESKTOP;
    const fadeDuration = Math.min(crossfadeDuration, Math.round(delay * 0.65));

    if (rightEarth) {
      if (rightEarth.img) rightEarth.img.style.transitionDuration = `${fadeDuration}ms`;
      if (rightEarth.imgB) rightEarth.imgB.style.transitionDuration = `${fadeDuration}ms`;
    }

    if (EARTH_ANIMATION_CROSSFADE_ENABLED && rightEarth && rightEarth.imgB) {
      const incoming = (earthActiveLayer === 'a') ? rightEarth.imgB : rightEarth.img;
      const outgoing = (earthActiveLayer === 'a') ? rightEarth.img : rightEarth.imgB;
      const newActiveLayer = (earthActiveLayer === 'a') ? 'b' : 'a';

      if (nextImg && incoming.src !== nextImg.src) {
        incoming.src = nextImg.src;
      }

      incoming.style.zIndex = '2';
      outgoing.style.zIndex = '1';
      incoming.style.opacity = '1';
      earthActiveLayer = newActiveLayer;
      earthFrameIndex = nextIdx;

      const cueIdx = nextIdx + 1;
      const cueImg = earthPreloadedImages[cueIdx];

      setTimeout(() => {
        if (earthActiveLayer === newActiveLayer && isEarthRotating) {
          outgoing.style.transitionDuration = '0ms';
          outgoing.style.opacity = '0';
          if (cueImg && cueImg.src && outgoing.src !== cueImg.src) {
            outgoing.src = cueImg.src;
            if (outgoing.decode) outgoing.decode().catch(() => {});
          }
        }
      }, fadeDuration);
    } else if (rightEarth && rightEarth.img) {
      earthFrameIndex = nextIdx;
      if (nextImg && nextImg.src) rightEarth.img.src = nextImg.src;
    }

    if (isLastFrame) {
      setTimeout(() => {
        isEarthRotating = false;
        state.earthAnimationTimeoutId = null;
        const earthLabel = document.getElementById('sun-label-right');
        if (earthLabel) earthLabel.textContent = SUN_LABEL_RIGHT_DEFAULT_TEXT;
      }, fadeDuration + 50);
    } else {
      state.earthAnimationTimeoutId = setTimeout(runEarthCycleStep, delay);
    }
  }

  function triggerEarthRotation() {
    if (isEarthRotating || earthPreloadedImages.length <= 1) return;
    isEarthRotating = true;
    earthFrameIndex = -1;

    const earthLabel = document.getElementById('sun-label-right');
    if (earthLabel) earthLabel.textContent = SUN_LABEL_RIGHT_ROTATING_TEXT;

    const activeImg = (earthActiveLayer === 'b') ? rightEarth.imgB : rightEarth.img;
    const nextImg = (earthActiveLayer === 'b') ? rightEarth.img : rightEarth.imgB;

    if (activeImg) {
      activeImg.style.transitionDuration = '0ms';
      activeImg.style.zIndex = '1';
      activeImg.style.opacity = '1';
    }
    if (nextImg && earthPreloadedImages[0]) {
      nextImg.style.transitionDuration = '0ms';
      nextImg.src = earthPreloadedImages[0].src;
      nextImg.style.zIndex = '2';
      nextImg.style.opacity = '0';
      if (nextImg.decode) nextImg.decode().catch(() => {});
    }

    const initDelay = Math.round(1000 / Math.max(1, earthFps));
    if (state.earthAnimationTimeoutId) clearTimeout(state.earthAnimationTimeoutId);
    state.earthAnimationTimeoutId = setTimeout(runEarthCycleStep, initDelay);
  }

  window.triggerEarthRotation = triggerEarthRotation;

  async function refreshLiveEarthFrames() {
    try {
      const url = `https://www.star.nesdis.noaa.gov/goes/fulldisk_band.php?sat=G19&band=GEOCOLOR&length=${earthFetchLength}&_t=${Date.now()}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`NOAA Earth HTTP ${res.status}`);
      const html = await res.text();
      const matches = [...html.matchAll(/'(https:\/\/cdn\.star\.nesdis\.noaa\.gov\/GOES19\/ABI\/FD\/GEOCOLOR\/[0-9]+_GOES19-ABI-FD-GEOCOLOR-1808x1808\.jpg)'/g)];
      if (matches && matches.length >= 2) {
        const rawUrls = matches.map(m => m[1]);
        setupEarthPreload(rawUrls);
      }
    } catch (err) {
      console.warn('Auto-refresh of Earth satellite frames skipped:', err);
    }
  }

  setTimeout(refreshLiveEarthFrames, 2000);
  setInterval(refreshLiveEarthFrames, EARTH_ANIMATION_AUTO_REFRESH_MS);

  // Initial load trigger (default false: stays static live until clicked or 5-min refresh)
  if (CELESTIAL_ROTATE_ON_INITIAL_LOAD) {
    setTimeout(() => {
      triggerCelestialRotations();
    }, 1500);
  }
}

export function createEarthImageIfMissing() {
  // Earth is integrated side-by-side with Sun in the duo row
  createSunImageIfMissing();
}
