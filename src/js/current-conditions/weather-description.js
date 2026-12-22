// =============================================================================
// current-conditions/weather-description.js
// Current weather description, image and radar circle.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import weatherConditions from '../../data/weather-conditions.json';
import { state } from '../core/state.js';
import { applySnowWeatherCell, getSnowCellState } from '../weather-cells/snow-cell.js';
import { applyRainAndSnowWeatherCell, clearAllAnimatedWeatherCells, getRainAndSnowCellState } from '../weather-cells/cell-visuals.js';
import { RADAR_FADE_DURATION_MS, RADAR_FRAME_COUNT, RADAR_OFFSET_X_LEFT, RADAR_OFFSET_X_RIGHT, RADAR_OFFSET_Y_LEFT, RADAR_OFFSET_Y_RIGHT, RADAR_SCALE_FACTOR, RADAR_ZOOM_LEFT, RADAR_ZOOM_RIGHT, RAINVIEWER_COLOR_SCHEME, RAINVIEWER_TILE_SIZE, RAINVIEWER_ZOOM_LEFT, RAINVIEWER_ZOOM_RIGHT, buildRadarBasemapStyles, generateOklahomaPath, isTulsaArea } from '../radar/radar-config.js';
import { WEATHER_CIRCLES_NIGHT_IMAGE, WEATHER_CIRCLES_NIGHT_IMAGE_FORCE_CLEAR } from '../config/layout-config.js';
import { updateStarfieldMask } from '../starfield/starfield.js';
import { tempToColor } from '../ui/temp-colors.js';
import { initDotsCountdown } from '../clocks/dots-countdown.js';
import { updateSimpleMonthColors } from '../ui/simple-month.js';
import { startRadarLoop } from '../radar/radar-loop.js';
import { getTileCoords } from '../dev/debug-tools.js';

// --- Weather Description Config ---
// Original movies app shadow settings (kept in case you want to switch back):
// const TEXT_LINE_SHADOW_DESKTOP = '0 0.6em 0.5em rgba(0,0,0,0.85)';
// const TEXT_LINE_SHADOW_MOBILE  = '0 0.7em 0.5em rgba(0,0,0,0.85)';

// More apparent shadows (stronger opacity and tighter blur, with a subtle spread):
// const TEXT_LINE_SHADOW_DESKTOP = '0 0.6em 0.4em rgba(0,0,0,1), 0 0.4em 1em rgba(0,0,0,0.6)';
// const TEXT_LINE_SHADOW_MOBILE  = '0 0.7em 0.4em rgba(0,0,0,1), 0 0.5em 1em rgba(0,0,0,0.6)';

// Inner gradient shadow to mask darkness strictly to the text shape
// Adjusted to match the softer, gradual roll-off of the original movies app drop shadow
export const TEXT_LINE_SHADOW_INNER_DESKTOP = 'linear-gradient(180deg, rgba(0,0,0,0.60) 0%, rgba(0,0,0,0) 55%)';
export const TEXT_LINE_SHADOW_INNER_MOBILE = 'linear-gradient(180deg, rgba(0,0,0,0.60) 0%, rgba(0,0,0,0) 60%)';

// Line 3: The API description (e.g., "Overcast clouds.")
const DESC_MARGIN_TOP_DESKTOP = '-1vw';     // EDITABLE Desktop: Space ABOVE the 3rd line
const DESC_MARGIN_TOP_MOBILE = '-1vw';      // EDITABLE Mobile: Space ABOVE the 3rd line
const DESC_MARGIN_BOTTOM_DESKTOP = '1vw';   // EDITABLE Desktop: Space BELOW the 3rd line
const DESC_MARGIN_BOTTOM_MOBILE = '1vw';    // EDITABLE Mobile: Space BELOW the 3rd line

// Line 4: The custom derived phrase (e.g., "Raw.")
const DERIVED_DESC_MARGIN_TOP_DESKTOP = '-1.5vw';    // EDITABLE Desktop: Space ABOVE the 4th line
const DERIVED_DESC_MARGIN_TOP_MOBILE = '-1.5vw';     // EDITABLE Mobile: Space ABOVE the 4th line
const DERIVED_DESC_MARGIN_BOTTOM_DESKTOP = '-1vw';  // EDITABLE Desktop: Space BELOW the 4th line / gap above summary
const DERIVED_DESC_MARGIN_BOTTOM_MOBILE = '3.0vw';   // EDITABLE Mobile: Space BELOW the 4th line / gap above summary

// Create and update weather description element
export function updateWeatherDescription(data) {
  const isMobile = window.innerWidth <= 767;
  const descMarginTop = isMobile ? DESC_MARGIN_TOP_MOBILE : DESC_MARGIN_TOP_DESKTOP;
  const descMarginBottom = isMobile ? DESC_MARGIN_BOTTOM_MOBILE : DESC_MARGIN_BOTTOM_DESKTOP;
  const derivedDescMarginTop = isMobile ? DERIVED_DESC_MARGIN_TOP_MOBILE : DERIVED_DESC_MARGIN_TOP_DESKTOP;
  const derivedDescMarginBottom = isMobile ? DERIVED_DESC_MARGIN_BOTTOM_MOBILE : DERIVED_DESC_MARGIN_BOTTOM_DESKTOP;
  const shadowValue = isMobile ? TEXT_LINE_SHADOW_INNER_MOBILE : TEXT_LINE_SHADOW_INNER_DESKTOP;

  const id = 'weather-description';
  let el = document.getElementById(id);
  
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    el.style.textAlign = 'center';
    el.style.width = 'max-content'; // Allows exact measurement
    el.style.display = 'block'; // Ensure block display for transform
    el.style.fontFamily = "'light', sans-serif";
    el.style.fontWeight = 'normal';
    el.style.position = 'relative'; // Required for z-index stacking
    el.style.zIndex = '50'; // Higher than duplicate to cast shadow downwards
    el.style.fontSize = '5vw';
    el.style.whiteSpace = 'nowrap'; // Force single line for shrink-to-fit
    el.style.lineHeight = '1';
    el.style.margin = `${descMarginTop} auto ${descMarginBottom}`;
    el.style.color = 'inherit';
    el.style.opacity = '1';
    el.style.textShadow = 'none'; // Removed drop shadow to prevent dark blobs on background
    el.style.letterSpacing = '-.225vw';
    
    const feelsLike = document.getElementById('weather-feels-like');
    if (feelsLike && feelsLike.parentNode) {
      feelsLike.parentNode.insertBefore(el, feelsLike.nextSibling);
    } else {
      const highContainer = document.querySelector('.container__high');
      if (highContainer && highContainer.parentNode) {
        highContainer.parentNode.insertBefore(el, highContainer);
      } else {
        (document.querySelector('main.content') || document.body).appendChild(el);
      }
    }
  }

  // Dynamic duplicate for later custom user data injection
  const dupId = 'weather-description-duplicate';
  let dupEl = document.getElementById(dupId);
  
  if (!dupEl) {
    dupEl = document.createElement('div');
    dupEl.id = dupId;
    dupEl.style.textAlign = 'center';
    dupEl.style.width = 'max-content'; 
    dupEl.style.fontFamily = "'light', sans-serif";
    dupEl.style.fontWeight = 'normal'; 
    dupEl.style.fontSize = '5vw';
    dupEl.style.whiteSpace = 'nowrap'; 
    dupEl.style.lineHeight = '1.2';

    dupEl.style.margin = '0 auto'; 
    dupEl.style.marginTop = derivedDescMarginTop; 
    dupEl.style.marginBottom = derivedDescMarginBottom; 
    
    dupEl.style.color = 'inherit';
    dupEl.style.opacity = '1';
    dupEl.style.position = 'relative'; // Required for z-index stacking
    dupEl.style.zIndex = '49'; // Lower than main description so shadow casts onto it
    
    // Apply inner shadow gradient to restrict darkness purely to the text
    dupEl.style.backgroundColor = 'currentcolor';
    dupEl.style.backgroundImage = shadowValue;
    dupEl.style.webkitBackgroundClip = 'text';
    dupEl.style.backgroundClip = 'text';
    dupEl.style.webkitTextFillColor = 'transparent';
    dupEl.style.textShadow = 'none';
    dupEl.style.letterSpacing = '-.225vw';
    dupEl.style.display = 'block'; // Ensure block display for transform centering
    
    if (el && el.parentNode) {
      el.parentNode.insertBefore(dupEl, el.nextSibling);
    }
  }

  el.style.transform = 'translateX(var(--middle-text-x-offset, 0vw))';
  if (dupEl) {
    dupEl.style.transform = 'translateX(var(--middle-text-x-offset, 0vw))';
  }
  
  const description = data?.current?.weather?.[0]?.description;
  const currentTemp = data?.current?.temp;
  const feelsLike = data?.current?.feels_like;
  const currentWind = data?.current?.wind_speed;
  const currentHum = data?.current?.humidity;

  // Helper to evaluate derived text from weather-conditions.json
  function getDerivedWeatherPhrase(t, w, h) {
    if (!weatherConditions || !weatherConditions.length) return '';
    // Priority 1 is highest, sort ascending
    const sorted = [...weatherConditions].sort((a, b) => a.priority - b.priority);
    for (const cond of sorted) {
      let match = true;
      if (cond.minTemp !== undefined && t < cond.minTemp) match = false;
      if (cond.maxTemp !== undefined && t > cond.maxTemp) match = false;
      if (cond.minWind !== undefined && w < cond.minWind) match = false;
      if (cond.maxWind !== undefined && w > cond.maxWind) match = false;
      if (cond.minHum !== undefined && h < cond.minHum) match = false;
      if (cond.maxHum !== undefined && h > cond.maxHum) match = false;
      
      if (match) {
        console.log(`🔍 Derived Phrase Match: "${cond.phrase}" (Temp: ${t}, Wind: ${w}, Hum: ${h})`);
        return cond.phrase + '.';
      }
    }
    console.log(`🔍 Derived Phrase: NO MATCH for Temp: ${t}, Wind: ${w}, Hum: ${h}`);
    return ''; // Fallback if no conditions match
  }
  
  // Console report: Current weather description
  console.log('🌤️ CURRENT Weather Description:', description || 'N/A');
  
  if (description) {
    const formattedDescription = description.charAt(0).toUpperCase() + description.slice(1) + '.';
    el.textContent = formattedDescription;
    el.style.color = tempToColor(currentTemp) || 'inherit';

    // Set duplicate content and color
    if (dupEl) {
      dupEl.textContent = getDerivedWeatherPhrase(currentTemp, currentWind, currentHum);
      
      // TEST VARIABLE: Uncomment the line below to force an extremely long sentence and test the 40vw condensing behavior.
    // dupEl.textContent = "vw v works!";
      
      dupEl.style.color = el.style.color; // Match the color
    }

    // Reset to default before measuring
    el.style.fontSize = '5vw';
    el.style.transform = 'none';
    el.style.display = 'block'; // Force display style for transform, 'block' ensures it stays on its own line
    el.style.width = 'max-content'; // Crucial: forces block width to tightly hug the text so scrollWidth and scaleX work perfectly
    el.style.margin = `${descMarginTop} auto ${descMarginBottom}`; // Apply editable margins
    
    if (dupEl) {
      dupEl.style.fontSize = '5vw';
      dupEl.style.transform = 'none';
      dupEl.style.display = 'block'; // 'block' forces line break
      dupEl.style.width = 'max-content'; 
      dupEl.style.margin = '0 auto';
      dupEl.style.marginTop = derivedDescMarginTop; 
      dupEl.style.marginBottom = derivedDescMarginBottom;
    }
    
    // Force repaint/reflow to ensure accurate measurement after resetting transforms
    void el.offsetHeight;
    if (dupEl) void dupEl.offsetHeight;

    // EDITABLE: Set the maximum width allowed for these text lines before they begin horizontally condensing (squishing).
    // Example: 0.85 means "85% of the screen width". 
    const MAX_WIDTH_RATIO = 0.85; 

    // EDITABLE: Set the maximum width specific to the secondary "Right now" verbal description.
    // Example: 40 means 40vw.
    const MAX_DUP_WIDTH_VW = 40;
    
    // Force synchronous layout to measure and shrink if necessary
    const targetWidth = window.innerWidth * MAX_WIDTH_RATIO; 
    const targetDupWidth = window.innerWidth * (MAX_DUP_WIDTH_VW / 100);

    // Measure using scrollWidth because it ignores bounding box limits if text tries to overflow
    if (el.scrollWidth > targetWidth) {
      const ratio = targetWidth / el.scrollWidth;
      // Squish horizontally (condense) rather than reducing height/font-size
      el.style.transform = `scaleX(${ratio})`;
      el.style.transformOrigin = 'center center';
    }

    // Apply same horizontal squish logic to duplicate if needed, using its own custom width
    if (dupEl) {
      // Default scale X is 1.0 to precisely match the "feels like" line
      // We only shrink further if that effective width exceeds targetDupWidth.
      const defaultScale = 1.0;
      const effectiveWidth = dupEl.scrollWidth * defaultScale;
      
      let finalScale = defaultScale;
      if (effectiveWidth > targetDupWidth) {
        // If it's too wide at 1.0, calculate the extra ratio needed
        finalScale = targetDupWidth / dupEl.scrollWidth;
      }
      
      dupEl.style.transform = `scaleX(${finalScale})`;
      dupEl.style.transformOrigin = 'center center';
    }

    // Update the side-scrolling image based on the description
    const descImageEl = document.getElementById('weather-desc-image');
    const descImageLeftEl = document.getElementById('weather-desc-image-left');
    if (descImageEl || descImageLeftEl) {
      // Determine if it is currently night time
      const now = Math.floor(Date.now() / 1000);
      const sunrise = data?.current?.sunrise || data?.daily?.[0]?.sunrise;
      const sunset = data?.current?.sunset || data?.daily?.[0]?.sunset;
      let isNight = false;
      if (sunrise && sunset) {
        isNight = now < sunrise || now >= sunset;
      }

      const baseFileName = 'desc-' + description.toLowerCase().replace(/\s+/g, '-') + '.jpg';

      // Update track variables for color checking
      state.currentIsNight = isNight;
      state.currentBaseFileName = baseFileName;

      // Update the simple month text colors immediately
      updateSimpleMonthColors();

      const dayImgPath = 'img/' + baseFileName;
      const nightImgPath = WEATHER_CIRCLES_NIGHT_IMAGE_FORCE_CLEAR ? WEATHER_CIRCLES_NIGHT_IMAGE : ('img/dark-' + baseFileName);
      const fallbackPath = 'img/desc-rem.jpg';
      const primaryImgPath = isNight ? nightImgPath : dayImgPath;

      // Determine effective display mode based on hover (opposite of current mode)
      const effectiveShowDopplerLeft = state.leftRadarHovered ? !state.SHOW_DOPPLER_RADAR_LEFT : state.SHOW_DOPPLER_RADAR_LEFT;
      const effectiveShowDopplerRight = state.rightRadarHovered ? !state.SHOW_DOPPLER_RADAR_RIGHT : state.SHOW_DOPPLER_RADAR_RIGHT;
      
      // Zoom levels and offsets are fixed constants (Close and Far views)
      const zoomLeft = RAINVIEWER_ZOOM_LEFT;
      const zoomRight = RAINVIEWER_ZOOM_RIGHT;
      
      const nwsZoomLeft = RADAR_ZOOM_LEFT;
      const nwsZoomRight = RADAR_ZOOM_RIGHT;
      
      const nwsOffsetXLeft = RADAR_OFFSET_X_LEFT;
      const nwsOffsetYLeft = RADAR_OFFSET_Y_LEFT;
      
      const nwsOffsetXRight = RADAR_OFFSET_X_RIGHT;
      const nwsOffsetYRight = RADAR_OFFSET_Y_RIGHT;
      
      // Pre-calculate slippy parameters for LEFT
      const coordsLeft = getTileCoords(state.LAT, state.LON, zoomLeft);
      const x0Left = Math.floor(coordsLeft.x);
      const y0Left = Math.floor(coordsLeft.y);
      const dXLeft = coordsLeft.x - x0Left;
      const dYLeft = coordsLeft.y - y0Left;
      const x_startLeft = (dXLeft < 0.5) ? x0Left - 1 : x0Left;
      const y_startLeft = (dYLeft < 0.5) ? y0Left - 1 : y0Left;

      // Pre-calculate slippy parameters for RIGHT
      const coordsRight = getTileCoords(state.LAT, state.LON, zoomRight);
      const x0Right = Math.floor(coordsRight.x);
      const y0Right = Math.floor(coordsRight.y);
      const dXRight = coordsRight.x - x0Right;
      const dYRight = coordsRight.y - y0Right;
      const x_startRight = (dXRight < 0.5) ? x0Right - 1 : x0Right;
      const y_startRight = (dYRight < 0.5) ? y0Right - 1 : y0Right;

      const currentWeatherId = data?.current?.weather?.[0]?.id;
      const currentMixedState = getRainAndSnowCellState(description, currentWeatherId);
      const currentSnowState = currentMixedState ? null : getSnowCellState(description, currentWeatherId);
      let framesRight = [];
      if (descImageEl) {
        if (effectiveShowDopplerRight) {
          clearAllAnimatedWeatherCells(descImageEl);
          descImageEl.classList.add('radar-mode');
          descImageEl.style.backgroundImage = '';
          descImageEl.style.backgroundColor = '';
          descImageEl.style.setProperty('--radar-fade-duration', `${RADAR_FADE_DURATION_MS}ms`);
          framesRight = descImageEl.querySelectorAll('.radar-frame');
          
          // Calculate coordinates and offsets dynamically to center the RainViewer map on LAT/LON for the right circle
          const coords = getTileCoords(state.LAT, state.LON, zoomRight);
          const x0 = Math.floor(coords.x);
          const y0 = Math.floor(coords.y);
          const dX = coords.x - x0;
          const dY = coords.y - y0;
          
          const x_start = (dX < 0.5) ? x0 - 1 : x0;
          const y_start = (dY < 0.5) ? y0 - 1 : y0;
          const dX_new = coords.x - x_start;
          const dY_new = coords.y - y_start;
          
          const gridLeftPct = (0.5 - dX_new) * 100;
          const gridTopPct = (0.5 - dY_new) * 100;

          let targetParentRight = descImageEl.querySelector('.radar-screen') || descImageEl;

          if (framesRight.length !== RADAR_FRAME_COUNT || descImageEl.getAttribute('data-zoom-level') !== String(zoomRight)) {
            descImageEl.setAttribute('data-zoom-level', String(zoomRight));
            descImageEl.querySelectorAll('.radar-frame').forEach(f => f.remove());
            descImageEl.querySelectorAll('.radar-sweep-line').forEach(l => l.remove());
            descImageEl.querySelectorAll('.radar-center-dot').forEach(d => d.remove());
            descImageEl.querySelectorAll('.radar-frames-container').forEach(c => c.remove());
            descImageEl.querySelectorAll('.radar-map-bg').forEach(m => m.remove());
            descImageEl.querySelectorAll('.radar-oklahoma-outline').forEach(o => o.remove());
            descImageEl.querySelectorAll('.radar-ring-25-right').forEach(r => r.remove());
            descImageEl.querySelectorAll('.radar-ring-50-right').forEach(r => r.remove());
            descImageEl.querySelectorAll('.radar-screen').forEach(s => s.remove());
            
            const screenContainer = document.createElement('div');
            screenContainer.className = 'radar-screen';
            descImageEl.appendChild(screenContainer);
            targetParentRight = screenContainer;

            const mapBg = document.createElement('div');
            mapBg.className = 'radar-map-bg';
            mapBg.style.cssText = `
                position: absolute;
                width: 200%; height: 200%;
                left: ${gridLeftPct}%;
                top: ${gridTopPct}%;
                background-position: 0% 0%, 100% 0%, 0% 100%, 100% 100%;
                background-size: 50% 50%, 50% 50%, 50% 50%, 50% 50%;
                background-repeat: no-repeat;
                z-index: 1;
                pointer-events: none;
              `;
            screenContainer.appendChild(mapBg);

            const framesContainer = document.createElement('div');
            framesContainer.className = 'radar-frames-container';
            framesContainer.style.cssText = `
                position: absolute;
                top: 0; left: 0;
                width: 100%; height: 100%;
                pointer-events: none;
                z-index: 2;
                filter: blur(var(--radar-blur-amount, 1.2px));
              `;
            screenContainer.appendChild(framesContainer);
            
            framesRight = [];
            for (let i = RADAR_FRAME_COUNT - 1; i >= 0; i--) {
              const frame = document.createElement('div');
              frame.className = 'radar-frame';
              frame.style.cssText = `
                  position: absolute;
                  width: 200%; height: 200%;
                  left: ${gridLeftPct}%;
                  top: ${gridTopPct}%;
                  background-position: 0% 0%, 100% 0%, 0% 100%, 100% 100%;
                  background-size: 50% 50%, 50% 50%, 50% 50%, 50% 50%;
                  background-repeat: no-repeat;
                  opacity: ${i === 0 ? 1 : 0};
                  transition: opacity var(--radar-fade-duration, 400ms) var(--radar-fade-timing, ease-in-out);
                  filter: url(\${window.location.href.split('#')[0]}#remove-blue-haze) !important;
                  will-change: opacity, transform;
                `;
              framesContainer.appendChild(frame);
              framesRight.push(frame);
            }

            // Create the sweep line element
            const sweepLine = document.createElement('div');
            sweepLine.className = 'radar-sweep-line';
            screenContainer.appendChild(sweepLine);

            // Create the center dot element (100% solid white, z above animation)
            const centerDot = document.createElement('div');
            centerDot.className = 'radar-center-dot';
            screenContainer.appendChild(centerDot);
          } else {
            framesRight.forEach(frame => {
              frame.style.left = `${gridLeftPct}%`;
              frame.style.top = `${gridTopPct}%`;
            });
            const mapBg = descImageEl.querySelector('.radar-map-bg');
            if (mapBg) {
              mapBg.style.left = `${gridLeftPct}%`;
              mapBg.style.top = `${gridTopPct}%`;
            }
            if (!descImageEl.querySelector('.radar-center-dot')) {
              const centerDot = document.createElement('div');
              centerDot.className = 'radar-center-dot';
              targetParentRight.appendChild(centerDot);
            }
          }

          // Create/update or remove Oklahoma state outline depending on whether current location is Tulsa
          if (isTulsaArea(state.LAT, state.LON)) {
            let okOutline = descImageEl.querySelector('.radar-oklahoma-outline');
            if (!okOutline) {
              okOutline = document.createElement('div');
              okOutline.className = 'radar-oklahoma-outline';
              okOutline.style.cssText = `
                  position: absolute;
                  width: 200%; height: 200%;
                  left: ${gridLeftPct}%;
                  top: ${gridTopPct}%;
                  pointer-events: none;
                  z-index: 3;
                `;
              okOutline.innerHTML = `
                  <svg viewBox="0 0 2 2" style="width: 100%; height: 100%; display: block; overflow: visible;">
                    <path d="${generateOklahomaPath(zoomRight, x_start, y_start)}" fill="none" stroke="var(--clock-grid-track-color, rgba(255, 255, 255, 0.2))" stroke-width="1.2px" vector-effect="non-scaling-stroke" />
                  </svg>
                `;
              targetParentRight.appendChild(okOutline);
            } else {
              okOutline.style.left = `${gridLeftPct}%`;
              okOutline.style.top = `${gridTopPct}%`;
              const pathEl = okOutline.querySelector('path');
              if (pathEl) {
                pathEl.setAttribute('d', generateOklahomaPath(zoomRight, x_start, y_start));
              }
            }
          } else {
            descImageEl.querySelectorAll('.radar-oklahoma-outline').forEach(o => o.remove());
          }
          
          // Append 25mi and 50mi range rings dynamically (Right circle is Close view)
          if (!descImageEl.querySelector('.radar-ring-25-right')) {
            const r25 = document.createElement('div');
            r25.className = 'radar-ring-25-right';
            targetParentRight.appendChild(r25);
          }
          if (!descImageEl.querySelector('.radar-ring-50-right')) {
            const r50 = document.createElement('div');
            r50.className = 'radar-ring-50-right';
            targetParentRight.appendChild(r50);
          }
        } else {
          descImageEl.classList.remove('radar-mode');
          descImageEl.querySelectorAll('.radar-frame').forEach(f => f.remove());
          descImageEl.querySelectorAll('.radar-sweep-line').forEach(l => l.remove());
          descImageEl.querySelectorAll('.radar-center-dot').forEach(d => d.remove());
          descImageEl.querySelectorAll('.radar-frames-container').forEach(c => c.remove());
          descImageEl.querySelectorAll('.radar-map-bg').forEach(m => m.remove());
          descImageEl.querySelectorAll('.radar-oklahoma-outline').forEach(o => o.remove());
          descImageEl.querySelectorAll('.radar-ring-25-right').forEach(r => r.remove());
          descImageEl.querySelectorAll('.radar-ring-50-right').forEach(r => r.remove());
          descImageEl.querySelectorAll('.radar-screen').forEach(s => s.remove());
          
          if (currentMixedState) {
            applyRainAndSnowWeatherCell(descImageEl, currentMixedState, 1, 'circle');
          } else if (currentSnowState) {
            applySnowWeatherCell(descImageEl, currentSnowState, 1, 'circle');
          } else {
            clearAllAnimatedWeatherCells(descImageEl);
            // Set standard background image
            const imgPreload = new Image();
            imgPreload.onload = () => {
              descImageEl.style.backgroundImage = `url('${primaryImgPath}')`;
            };
            imgPreload.onerror = () => {
              if (isNight) {
                const nightFallback = WEATHER_CIRCLES_NIGHT_IMAGE_FORCE_CLEAR ? WEATHER_CIRCLES_NIGHT_IMAGE : dayImgPath;
                const dayPreload = new Image();
                dayPreload.onload = () => { descImageEl.style.backgroundImage = `url('${nightFallback}')`; };
                dayPreload.onerror = () => { descImageEl.style.backgroundImage = `url('${fallbackPath}')`; };
                dayPreload.src = nightFallback;
              } else {
                descImageEl.style.backgroundImage = `url('${fallbackPath}')`;
              }
            };
            imgPreload.src = primaryImgPath;
          }
        }
      }

      let framesLeft = [];
      if (descImageLeftEl) {
        if (effectiveShowDopplerLeft) {
          clearAllAnimatedWeatherCells(descImageLeftEl);
          descImageLeftEl.classList.add('radar-mode');
          descImageLeftEl.style.backgroundImage = '';
          descImageLeftEl.style.backgroundColor = '';
          descImageLeftEl.style.setProperty('--radar-fade-duration', `${RADAR_FADE_DURATION_MS}ms`);
          framesLeft = descImageLeftEl.querySelectorAll('.radar-frame');
          
          // Calculate coordinates and offsets dynamically to center the RainViewer map on LAT/LON for the left circle
          const coords = getTileCoords(state.LAT, state.LON, zoomLeft);
          const x0 = Math.floor(coords.x);
          const y0 = Math.floor(coords.y);
          const dX = coords.x - x0;
          const dY = coords.y - y0;
          
          // Adjust the loaded tiles based on whether center coordinates fall in left/right or top/bottom halves of the tile
          const x_start = (dX < 0.5) ? x0 - 1 : x0;
          const y_start = (dY < 0.5) ? y0 - 1 : y0;
          const dX_new = coords.x - x_start;
          const dY_new = coords.y - y_start;
          
          const frameLeftPct = 50 - dX_new * 100 * RADAR_SCALE_FACTOR;
          const frameTopPct = 50 - dY_new * 100 * RADAR_SCALE_FACTOR;

          let targetParentLeft = descImageLeftEl.querySelector('.radar-screen') || descImageLeftEl;

          if (framesLeft.length !== RADAR_FRAME_COUNT || descImageLeftEl.getAttribute('data-zoom-level') !== String(zoomLeft)) {
            descImageLeftEl.setAttribute('data-zoom-level', String(zoomLeft));
            descImageLeftEl.querySelectorAll('.radar-frame').forEach(f => f.remove());
            descImageLeftEl.querySelectorAll('.radar-sweep-line').forEach(l => l.remove());
            descImageLeftEl.querySelectorAll('.radar-center-dot').forEach(d => d.remove());
            descImageLeftEl.querySelectorAll('.radar-frames-container').forEach(c => c.remove());
            descImageLeftEl.querySelectorAll('.radar-map-bg').forEach(m => m.remove());
            descImageLeftEl.querySelectorAll('.radar-oklahoma-outline').forEach(o => o.remove());
            descImageLeftEl.querySelectorAll('.radar-ring-25-right').forEach(r => r.remove());
            descImageLeftEl.querySelectorAll('.radar-ring-50-right').forEach(r => r.remove());
            descImageLeftEl.querySelectorAll('.radar-screen').forEach(s => s.remove());
            
            const screenLeft = document.createElement('div');
            screenLeft.className = 'radar-screen';
            descImageLeftEl.appendChild(screenLeft);
            targetParentLeft = screenLeft;

            const mapBg = document.createElement('div');
            mapBg.className = 'radar-map-bg';
            mapBg.style.cssText = `
                position: absolute;
                width: ${200 * RADAR_SCALE_FACTOR}%; height: ${200 * RADAR_SCALE_FACTOR}%;
                left: ${frameLeftPct}%;
                top: ${frameTopPct}%;
                background-position: 0% 0%, 100% 0%, 0% 100%, 100% 100%;
                background-size: 50% 50%, 50% 50%, 50% 50%, 50% 50%;
                background-repeat: no-repeat;
                z-index: 1;
                pointer-events: none;
              `;
            screenLeft.appendChild(mapBg);

            const framesContainer = document.createElement('div');
            framesContainer.className = 'radar-frames-container';
            framesContainer.style.cssText = `
                position: absolute;
                top: 0; left: 0;
                width: 100%; height: 100%;
                pointer-events: none;
                z-index: 2;
                filter: blur(var(--radar-blur-amount, 1.2px));
              `;
            screenLeft.appendChild(framesContainer);
            
            framesLeft = [];
            for (let i = RADAR_FRAME_COUNT - 1; i >= 0; i--) {
              const frame = document.createElement('div');
              frame.className = 'radar-frame';
              frame.style.cssText = `
                  position: absolute;
                  width: ${200 * RADAR_SCALE_FACTOR}%; height: ${200 * RADAR_SCALE_FACTOR}%;
                  left: ${frameLeftPct}%;
                  top: ${frameTopPct}%;
                  background-position: 0% 0%, 100% 0%, 0% 100%, 100% 100%;
                  background-size: 50% 50%, 50% 50%, 50% 50%, 50% 50%;
                  background-repeat: no-repeat;
                  opacity: ${i === 0 ? 1 : 0};
                  transition: opacity var(--radar-fade-duration, 400ms) var(--radar-fade-timing, ease-in-out);
                  filter: url(\${window.location.href.split('#')[0]}#remove-blue-haze) !important;
                  will-change: opacity, transform;
                `;
              framesContainer.appendChild(frame);
              framesLeft.push(frame);
            }

            // Create the sweep line element
            const sweepLine = document.createElement('div');
            sweepLine.className = 'radar-sweep-line';
            screenLeft.appendChild(sweepLine);

            // Create the center dot element (100% solid white, z above animation)
            const centerDot = document.createElement('div');
            centerDot.className = 'radar-center-dot';
            screenLeft.appendChild(centerDot);
          } else {
            framesLeft.forEach(frame => {
              frame.style.left = `${frameLeftPct}%`;
              frame.style.top = `${frameTopPct}%`;
            });
            const mapBg = descImageLeftEl.querySelector('.radar-map-bg');
            if (mapBg) {
              mapBg.style.left = `${frameLeftPct}%`;
              mapBg.style.top = `${frameTopPct}%`;
            }
            if (!descImageLeftEl.querySelector('.radar-center-dot')) {
              const centerDot = document.createElement('div');
              centerDot.className = 'radar-center-dot';
              targetParentLeft.appendChild(centerDot);
            }
          }

          // Create/update or remove Oklahoma state outline depending on whether current location is Tulsa
          if (isTulsaArea(state.LAT, state.LON)) {
            let okOutlineLeft = descImageLeftEl.querySelector('.radar-oklahoma-outline');
            if (!okOutlineLeft) {
              okOutlineLeft = document.createElement('div');
              okOutlineLeft.className = 'radar-oklahoma-outline';
              okOutlineLeft.style.cssText = `
                  position: absolute;
                  width: ${200 * RADAR_SCALE_FACTOR}%; height: ${200 * RADAR_SCALE_FACTOR}%;
                  left: ${frameLeftPct}%;
                  top: ${frameTopPct}%;
                  pointer-events: none;
                  z-index: 3;
                `;
              okOutlineLeft.innerHTML = `
                  <svg viewBox="0 0 2 2" style="width: 100%; height: 100%; display: block; overflow: visible;">
                    <path d="${generateOklahomaPath(zoomLeft, x_start, y_start)}" fill="none" stroke="var(--clock-grid-track-color, rgba(255, 255, 255, 0.2))" stroke-width="1.2px" vector-effect="non-scaling-stroke" />
                  </svg>
                `;
              targetParentLeft.appendChild(okOutlineLeft);
            } else {
              okOutlineLeft.style.left = `${frameLeftPct}%`;
              okOutlineLeft.style.top = `${frameTopPct}%`;
              const pathEl = okOutlineLeft.querySelector('path');
              if (pathEl) {
                pathEl.setAttribute('d', generateOklahomaPath(zoomLeft, x_start, y_start));
              }
            }
          } else {
            descImageLeftEl.querySelectorAll('.radar-oklahoma-outline').forEach(o => o.remove());
          }
          
          // Left circle is Far view, so ensure no range rings are appended
          descImageLeftEl.querySelectorAll('.radar-ring-25-right').forEach(r => r.remove());
          descImageLeftEl.querySelectorAll('.radar-ring-50-right').forEach(r => r.remove());
        } else {
          descImageLeftEl.classList.remove('radar-mode');
          descImageLeftEl.querySelectorAll('.radar-frame').forEach(f => f.remove());
          descImageLeftEl.querySelectorAll('.radar-sweep-line').forEach(l => l.remove());
          descImageLeftEl.querySelectorAll('.radar-center-dot').forEach(d => d.remove());
          descImageLeftEl.querySelectorAll('.radar-frames-container').forEach(c => c.remove());
          descImageLeftEl.querySelectorAll('.radar-map-bg').forEach(m => m.remove());
          descImageLeftEl.querySelectorAll('.radar-oklahoma-outline').forEach(o => o.remove());
          descImageLeftEl.querySelectorAll('.radar-screen').forEach(s => s.remove());
          
          if (currentMixedState) {
            applyRainAndSnowWeatherCell(descImageLeftEl, currentMixedState, 1, 'circle');
          } else if (currentSnowState) {
            applySnowWeatherCell(descImageLeftEl, currentSnowState, 1, 'circle');
          } else {
            clearAllAnimatedWeatherCells(descImageLeftEl);
            // Set standard background image
            const imgPreload = new Image();
            imgPreload.onload = () => {
              descImageLeftEl.style.backgroundImage = `url('${primaryImgPath}')`;
            };
            imgPreload.onerror = () => {
              if (isNight) {
                const nightFallback = WEATHER_CIRCLES_NIGHT_IMAGE_FORCE_CLEAR ? WEATHER_CIRCLES_NIGHT_IMAGE : dayImgPath;
                const dayPreload = new Image();
                dayPreload.onload = () => { descImageLeftEl.style.backgroundImage = `url('${nightFallback}')`; };
                dayPreload.onerror = () => { descImageLeftEl.style.backgroundImage = `url('${fallbackPath}')`; };
                dayPreload.src = nightFallback;
              } else {
                descImageLeftEl.style.backgroundImage = `url('${fallbackPath}')`;
              }
            };
            imgPreload.src = primaryImgPath;
          }
        }
      }

      const timeParam = Math.floor(Date.now() / 1200000);

      // Set static map backgrounds once (Esri Dark Gray Canvas by default, or CARTO dark_all if RADAR_CARTO_API_KEY is set)
      const mapBgLeft = descImageLeftEl ? descImageLeftEl.querySelector('.radar-map-bg') : null;
      if (effectiveShowDopplerLeft && mapBgLeft && state.latestRainViewerData) {
        const leftMapStyle = buildRadarBasemapStyles(zoomLeft, x_startLeft, y_startLeft);
        mapBgLeft.style.backgroundImage = leftMapStyle.backgroundImage;
        mapBgLeft.style.backgroundPosition = leftMapStyle.backgroundPosition;
        mapBgLeft.style.backgroundSize = leftMapStyle.backgroundSize;
        mapBgLeft.style.display = 'block';
      } else if (mapBgLeft) {
        mapBgLeft.style.backgroundImage = 'none';
        mapBgLeft.style.display = 'none';
      }

      const mapBgRight = descImageEl ? descImageEl.querySelector('.radar-map-bg') : null;
      if (effectiveShowDopplerRight && mapBgRight && state.latestRainViewerData) {
        const rightMapStyle = buildRadarBasemapStyles(zoomRight, x_startRight, y_startRight);
        mapBgRight.style.backgroundImage = rightMapStyle.backgroundImage;
        mapBgRight.style.backgroundPosition = rightMapStyle.backgroundPosition;
        mapBgRight.style.backgroundSize = rightMapStyle.backgroundSize;
        mapBgRight.style.display = 'block';
      } else if (mapBgRight) {
        mapBgRight.style.backgroundImage = 'none';
        mapBgRight.style.display = 'none';
      }

      for (let i = 0; i < RADAR_FRAME_COUNT; i++) {
        const frameNum = (RADAR_FRAME_COUNT - 1) - i;
        
        // Left circle (RainViewer)
        if (effectiveShowDopplerLeft && descImageLeftEl && framesLeft[i]) {
          if (state.latestRainViewerData && state.latestRainViewerData.radar && state.latestRainViewerData.radar.past) {
            const pastFrames = state.latestRainViewerData.radar.past;
            const frameIndex = pastFrames.length - 1 - frameNum;
            const rvFrame = pastFrames[frameIndex] || pastFrames[pastFrames.length - 1];
            const host = state.latestRainViewerData.host || 'https://tilecache.rainviewer.com';
            const path = rvFrame.path;
            
            const rvTiles = [
              `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomLeft}/${x_startLeft}/${y_startLeft}/${RAINVIEWER_COLOR_SCHEME}/0_0.png`,
              `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomLeft}/${x_startLeft+1}/${y_startLeft}/${RAINVIEWER_COLOR_SCHEME}/0_0.png`,
              `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomLeft}/${x_startLeft}/${y_startLeft+1}/${RAINVIEWER_COLOR_SCHEME}/0_0.png`,
              `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomLeft}/${x_startLeft+1}/${y_startLeft+1}/${RAINVIEWER_COLOR_SCHEME}/0_0.png`
            ];
            
            framesLeft[i].style.backgroundImage = `
                url('${rvTiles[0]}'), url('${rvTiles[1]}'), url('${rvTiles[2]}'), url('${rvTiles[3]}')
              `;
            framesLeft[i].style.backgroundPosition = '0% 0%, 100% 0%, 0% 100%, 100% 100%';
            framesLeft[i].style.backgroundSize = '50% 50%, 50% 50%, 50% 50%, 50% 50%';
          } else {
            const fallbackFrameNum = Math.min(3, frameNum);
            const conusUrl = `https://radar.weather.gov/ridge/standard/CONUS_${fallbackFrameNum}.gif?t=${timeParam}`;
            framesLeft[i].style.backgroundImage = `url('${conusUrl}')`;
            framesLeft[i].style.backgroundSize = `calc(${nwsZoomLeft} * 100%) auto`;
            framesLeft[i].style.backgroundPosition = `calc(50% + ${nwsOffsetXLeft}) calc(50% + ${nwsOffsetYLeft})`;
          }
        }

        // Right circle (RainViewer)
        if (effectiveShowDopplerRight && descImageEl && framesRight[i]) {
          if (state.latestRainViewerData && state.latestRainViewerData.radar && state.latestRainViewerData.radar.past) {
            const pastFrames = state.latestRainViewerData.radar.past;
            const frameIndex = pastFrames.length - 1 - frameNum;
            const rvFrame = pastFrames[frameIndex] || pastFrames[pastFrames.length - 1];
            const host = state.latestRainViewerData.host || 'https://tilecache.rainviewer.com';
            const path = rvFrame.path;
            
            const rvTiles = [
              `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomRight}/${x_startRight}/${y_startRight}/${RAINVIEWER_COLOR_SCHEME}/0_0.png`,
              `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomRight}/${x_startRight+1}/${y_startRight}/${RAINVIEWER_COLOR_SCHEME}/0_0.png`,
              `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomRight}/${x_startRight}/${y_startRight+1}/${RAINVIEWER_COLOR_SCHEME}/0_0.png`,
              `${host}${path}/${RAINVIEWER_TILE_SIZE}/${zoomRight}/${x_startRight+1}/${y_startRight+1}/${RAINVIEWER_COLOR_SCHEME}/0_0.png`
            ];
            
            framesRight[i].style.backgroundImage = `
                url('${rvTiles[0]}'), url('${rvTiles[1]}'), url('${rvTiles[2]}'), url('${rvTiles[3]}')
              `;
            framesRight[i].style.backgroundPosition = '0% 0%, 100% 0%, 0% 100%, 100% 100%';
            framesRight[i].style.backgroundSize = '50% 50%, 50% 50%, 50% 50%, 50% 50%';
          } else {
            const fallbackFrameNum = Math.min(3, frameNum);
            const url = `https://radar.weather.gov/ridge/standard/${state.currentRadarStation}_${fallbackFrameNum}.gif?t=${timeParam}`;
            framesRight[i].style.backgroundImage = `url('${url}')`;
            framesRight[i].style.backgroundSize = `calc(${nwsZoomRight} * 100%) auto`;
            framesRight[i].style.backgroundPosition = `calc(50% + ${nwsOffsetXRight}) calc(50% + ${nwsOffsetYRight})`;
          }
        }
      }

      if (effectiveShowDopplerRight || effectiveShowDopplerLeft) {
        startRadarLoop(
          effectiveShowDopplerRight ? framesRight : null,
          effectiveShowDopplerLeft ? framesLeft : null
        );
      } else {
        if (state.radarLoopIntervalId) {
          clearInterval(state.radarLoopIntervalId);
          state.radarLoopIntervalId = null;
        }
        if (state.radarSweepIntervalId) {
          clearInterval(state.radarSweepIntervalId);
          state.radarSweepIntervalId = null;
        }
      }
    }
    
    // Clear drop shadow on the white date and time text (removed as requested)
    const simpleMonthEl = document.getElementById('simple-month');
    const simpleMonthLeftEl = document.getElementById('simple-month-left');
    if (simpleMonthEl) simpleMonthEl.style.textShadow = 'none';
    if (simpleMonthLeftEl) simpleMonthLeftEl.style.textShadow = 'none';
  } else {
    el.textContent = '';
  }

  // Initialize dots countdown with current temperature
  initDotsCountdown(currentTemp);

  if (typeof updateStarfieldMask === 'function') {
    requestAnimationFrame(updateStarfieldMask);
  }
}
