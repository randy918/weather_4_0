// =============================================================================
// alerts/alerts-container.js
// Builds the alerts container and banner elements.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';
import { ALERT_ANIMATION_MS, RADAR_FADE_DURATION_MS, RADAR_INNER_STROKE_WIDTH, RADAR_LOOP_SPEED_MS, RADAR_OUTER_STROKE_WIDTH } from '../radar/radar-config.js';
import { CIRCLE_CELL_LEFT, WEATHER_CIRCLES_NIGHT_IMAGE, WEATHER_IMAGE_BORDER_RADIUS, WEATHER_IMAGE_HEIGHT, WEATHER_IMAGE_RIGHT, WEATHER_IMAGE_SCROLL_SPEED_S, WEATHER_IMAGE_TOP, WEATHER_IMAGE_WIDTH } from '../config/layout-config.js';
import { updateLowerGradientPosition } from '../ui/gradient-overlays.js';
import { RAIN_BANNER_HEIGHT_VW } from '../config/hourly-config.js';
import { initRainBannerContainer } from './rain-banner.js';

// Initialize the alert container and force bulletproof CSS transitions
export function initAlertsContainer() {
  if (document.getElementById('alerts-container')) return;
  
  // Inject bulletproof CSS for animations, scrollbar removal, glass effect, and text pulsing
  const style = document.createElement('style');
  style.id = 'alerts-style';
  style.textContent = `
      :root {
        --alert-temp-drop-type-y-offset: var(--alert-temp-drop-type-y-offset-desktop, 0.3vw);
        --alert-temp-drop-icon-y-offset: var(--alert-temp-drop-icon-y-offset-desktop, 0.4vw);
        --alert-temp-rise-type-y-offset: var(--alert-temp-rise-type-y-offset-desktop, 0.3vw);
        --alert-temp-rise-icon-y-offset: var(--alert-temp-rise-icon-y-offset-desktop, -0.15vw);
        --alert-nice-weather-type-y-offset: var(--alert-nice-weather-type-y-offset-desktop, 0.3vw);
        --alert-nice-weather-icon-y-offset: var(--alert-nice-weather-icon-y-offset-desktop, 0vw);
      }
      @media (max-width: 767px) {
        :root {
          --alert-temp-drop-type-y-offset: var(--alert-temp-drop-type-y-offset-mobile, 0.3vw);
          --alert-temp-drop-icon-y-offset: var(--alert-temp-drop-icon-y-offset-mobile, 0.4vw);
          --alert-temp-rise-type-y-offset: var(--alert-temp-rise-type-y-offset-mobile, 0.3vw);
          --alert-temp-rise-icon-y-offset: var(--alert-temp-rise-icon-y-offset-mobile, -0.15vw);
          --alert-nice-weather-type-y-offset: var(--alert-nice-weather-type-y-offset-mobile, 0.3vw);
          --alert-nice-weather-icon-y-offset: var(--alert-nice-weather-icon-y-offset-mobile, 0vw);
        }
      }
      html, body {
        margin: 0 !important;
      }
      #alerts-container {
        width: 100vw;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        overflow: hidden;
        height: 0vw;
        transition: height ${ALERT_ANIMATION_MS}ms ease !important;
      }
      #rain-forecast-banner {
        width: 100%;
        margin: 0 auto;
        height: 0vw;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        overflow: hidden;
        background-color: transparent;
        transition: height ${ALERT_ANIMATION_MS}ms ease !important;
      }
      .rain-forecast-inner {
        width: 100%;
        height: ${RAIN_BANNER_HEIGHT_VW}vw;
        display: grid;
        grid-template-columns: repeat(8, 1fr);
        gap: 1vw;
        flex-shrink: 0;
      }
      .alert-banner {
        width: 100vw;
        height: 10vw;
        display: flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        gap: 3vw;
        flex-shrink: 0;
        position: relative; /* Position context for children shadows */
        background-color: transparent;
        cursor: pointer !important;
        pointer-events: auto !important;
      }
      .alert-banner-bg {
        position: absolute;
        inset: 0;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border-bottom: 0.2vw solid rgba(255, 255, 255, 0.2);
        z-index: 1;
        cursor: pointer !important;
        pointer-events: auto !important;
      }


      .alert-banner-content {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 3vw;
        width: 100%;
        height: 100%;
        pointer-events: auto !important;
        cursor: pointer !important;
        white-space: nowrap;
        flex-wrap: nowrap;
      }
      .alert-space-weather-banner .alert-text,
      .alert-space-weather-banner .alert-banner-content {
        white-space: nowrap !important;
        flex-wrap: nowrap !important;
      }
      .alert-banner-icon {
        flex-shrink: 0;
        display: inline-block;
      }
      .alert-flood-icon {
        filter: url(#flood-distortion) !important;
        -webkit-filter: url(#flood-distortion) !important;
        will-change: filter;
      }
      .alert-banner-top-shadow {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 2vw;
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0.55), transparent), linear-gradient(to bottom, var(--prev-banner-color), transparent);
        pointer-events: none;
        z-index: 10;
        opacity: 0.5;
      }
      .alert-banner-bottom-shadow {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        height: 2vw;
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0.65), transparent);
        pointer-events: none;
        z-index: 10;
        opacity: 0.5;
      }
      .alert-text {
        font-size: 3.5vw;
        font-family: 'bold', sans-serif;
        text-transform: uppercase;
        letter-spacing: 0.18vw;
        line-height: var(--alert-banner-line-height, 1.1);
        color: #ffffff;
      }
      .alert-space-class {
        font-family: var(--alert-space-class-font-family, 'euro-bold', sans-serif);
        font-size: var(--alert-space-class-font-size, 3.5vw);
        letter-spacing: var(--alert-space-class-letter-spacing, 0.04vw);
        margin-right: var(--alert-space-class-margin-right, 0.8vw);
        display: inline-block;
        transform: translateY(var(--alert-space-class-vertical-offset, 0vw));
        vertical-align: baseline;
        text-transform: none;
      }
      .alert-expires {
        font-family: 'FiraSans', 'Fira Sans', sans-serif;
        font-weight: 300; /* Light weight */
        font-style: normal;
        color: #ffffff; /* White */
        font-size: 3.5vw; /* Same size as alert text */
        letter-spacing: -0.18vw; /* EDITABLE: Kerning for expiration time */
        text-transform: lowercase; /* Lowercase expires text */
      }
      #moon-phase-img {
        position: absolute !important;
        transform-origin: top left !important;
        transform: translateY(calc(var(--alert-push, 0vw) + var(--fragile-y-offset, 0vw))) scale(0.63) !important;
      }
      #wind-direction-arrow {
        position: absolute !important;
        top: 0vw !important;
        left: 16vw !important;
        width: 12vw !important;
        height: 12vw !important;
        z-index: 999 !important;
        pointer-events: none !important;
        opacity: 0.9 !important;
        transform-origin: center center !important;
        transform: translateY(calc(var(--alert-push, 0vw) + var(--fragile-y-offset, 0vw))) !important;
      }
      #analog-clock, #barometric-pressure-gauge {
        transform: translateY(calc(var(--alert-push, 0vw) + var(--fragile-y-offset, 0vw))) !important;
      }
      @keyframes scroll-weather-bg {
        0% { background-position: 0 center; }
        100% { background-position: 200vw center; }
      }
      #weather-desc-image {
        position: absolute;
        right: var(--circle-cell-right, ${WEATHER_IMAGE_RIGHT});
        top: var(--circle-cell-top, ${WEATHER_IMAGE_TOP});
        width: var(--circle-cell-size, ${WEATHER_IMAGE_WIDTH});
        height: var(--circle-cell-size, ${WEATHER_IMAGE_HEIGHT});
        margin-bottom: var(--circle-cell-margin-bottom, 0vw);
        background-color: #000;
        background-image: url('${WEATHER_CIRCLES_NIGHT_IMAGE}');
        background-size: auto 100%;
        background-repeat: repeat-x;
        background-position: center;
        --radar-loop-speed: ${RADAR_LOOP_SPEED_MS}ms;
        --radar-fade-duration: ${RADAR_FADE_DURATION_MS}ms;
        animation: scroll-weather-bg ${WEATHER_IMAGE_SCROLL_SPEED_S}s linear infinite !important;
        border-radius: ${WEATHER_IMAGE_BORDER_RADIUS};
        -webkit-mask-image: -webkit-radial-gradient(white, black);
        transform-origin: top right !important;
        transform: translateY(calc(var(--alert-push, 0vw) + var(--fragile-y-offset, 0vw))) !important;
        z-index: 50;
        overflow: hidden;
        opacity: 0; /* Hide initially to prevent page load flash */
      }
      #weather-desc-image.radar-mode {
        background-color: var(--radar-bg-color, transparent);
        background-image: var(--radar-bg-image, none);
        background-size: cover;
        background-repeat: no-repeat;
        animation: var(--radar-animation, none) !important;
        mix-blend-mode: var(--radar-blend-mode, lighten);
        box-sizing: border-box;
        border: none;
        box-shadow: inset 0 0 0 ${RADAR_OUTER_STROKE_WIDTH} var(--clock-grid-track-color, rgba(255, 255, 255, 0.2));
      }
      #weather-desc-image.radar-mode .radar-frame {
        /* Filter removal per workspace storm core isolation rules */
      }
      #weather-desc-image.radar-mode #simple-month {
        display: none !important;
      }
      #weather-desc-image-left {
        position: absolute;
        left: var(--circle-cell-left, ${CIRCLE_CELL_LEFT});
        top: var(--circle-cell-top, ${WEATHER_IMAGE_TOP});
        width: var(--circle-cell-size, ${WEATHER_IMAGE_WIDTH});
        height: var(--circle-cell-size, ${WEATHER_IMAGE_HEIGHT});
        margin-bottom: var(--circle-cell-margin-bottom, 0vw);
        background-color: #000;
        background-image: url('${WEATHER_CIRCLES_NIGHT_IMAGE}');
        background-size: auto 100%;
        background-repeat: repeat-x;
        background-position: center;
        --radar-loop-speed: ${RADAR_LOOP_SPEED_MS}ms;
        --radar-fade-duration: ${RADAR_FADE_DURATION_MS}ms;
        animation: scroll-weather-bg ${WEATHER_IMAGE_SCROLL_SPEED_S}s linear infinite !important;
        border-radius: ${WEATHER_IMAGE_BORDER_RADIUS};
        -webkit-mask-image: -webkit-radial-gradient(white, black);
        transform-origin: top left !important;
        transform: translateY(calc(var(--alert-push, 0vw) + var(--fragile-y-offset, 0vw))) !important;
        z-index: 50;
        overflow: hidden;
        opacity: 0; /* Hide initially to prevent page load flash */
      }
      #weather-desc-image-left.radar-mode {
        background-color: var(--radar-bg-color, transparent);
        background-image: var(--radar-bg-image, none);
        background-size: cover;
        background-repeat: no-repeat;
        animation: var(--radar-animation, none) !important;
        mix-blend-mode: var(--radar-blend-mode, lighten);
        box-sizing: border-box;
        border: none;
        box-shadow: inset 0 0 0 ${RADAR_OUTER_STROKE_WIDTH} var(--clock-grid-track-color, rgba(255, 255, 255, 0.2));
      }
      #weather-desc-image-left.radar-mode .radar-frame {
        /* Filter removal per workspace storm core isolation rules */
      }
      #weather-desc-image-left.radar-mode #simple-month-left {
        display: none !important;
      }
      .radar-map-bg {
        opacity: var(--radar-map-bg-opacity, 0.15);
        filter: var(--radar-map-bg-filter, none);
      }
      @keyframes radar-sweep {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      .radar-sweep-line {
        animation: radar-sweep var(--radar-sweep-duration, 6000ms) linear infinite !important;
      }
      .radar-ring-25-right {
        position: absolute;
        top: 50%;
        left: 50%;
        width: var(--radar-ring-25-diameter-right, 31.85%);
        height: var(--radar-ring-25-diameter-right, 31.85%);
        transform: translate(-50%, -50%);
        box-sizing: border-box;
        border: var(--radar-ring-25-stroke-right, 0.15vw) solid var(--clock-grid-track-color, rgba(255, 255, 255, 0.2));
        border-radius: 50%;
        z-index: 90;
        pointer-events: none;
      }
      .radar-ring-50-right {
        position: absolute;
        top: 50%;
        left: 50%;
        width: var(--radar-ring-50-diameter-right, 63.69%);
        height: var(--radar-ring-50-diameter-right, 63.69%);
        transform: translate(-50%, -50%);
        box-sizing: border-box;
        border: var(--radar-ring-50-stroke-right, 0.15vw) solid var(--clock-grid-track-color, rgba(255, 255, 255, 0.2));
        border-radius: 50%;
        z-index: 90;
        pointer-events: none;
      }
      .radar-frame,
      .radar-sweep-line,
      .radar-frames-container,
      .radar-map-bg,
      .radar-oklahoma-outline,
      .radar-screen {
        pointer-events: none !important;
      }
      .radar-screen {
        position: absolute;
        top: 50%;
        left: 50%;
        width: calc(100% - 2 * ${RADAR_OUTER_STROKE_WIDTH});
        height: calc(100% - 2 * ${RADAR_OUTER_STROKE_WIDTH});
        transform: translate(-50%, -50%);
        border-radius: 50%;
        overflow: hidden;
        -webkit-mask-image: -webkit-radial-gradient(white, black);
        pointer-events: none;
      }
      #weather-desc-image-left.radar-mode::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: var(--radar-inner-circle-diameter, 33.33%);
        height: var(--radar-inner-circle-diameter, 33.33%);
        transform: translate(-50%, -50%);
        box-sizing: border-box;
        border: ${RADAR_INNER_STROKE_WIDTH} solid var(--clock-grid-track-color, rgba(255, 255, 255, 0.2));
        border-radius: 50%;
        z-index: 90;
        pointer-events: none;
      }
      #weather-desc-image.radar-mode::after,
      #weather-desc-image-left.radar-mode::after,
      .radar-center-dot {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: var(--radar-center-dot-size, 1.0vw);
        height: var(--radar-center-dot-size, 1.0vw);
        background-color: var(--radar-center-dot-color, #ffffff) !important;
        opacity: var(--radar-center-dot-opacity, 1.0) !important;
        border-radius: 50%;
        transform: translate(-50%, -50%);
        z-index: var(--radar-center-dot-z-index, 100) !important;
        pointer-events: none;
      }
      .hiItem.animating-change,
      .loItem.animating-change {
        transition: height 0.8s cubic-bezier(0.4, 0, 0.2, 1) !important;
      }
      .day0-temp-line.animating-change {
        transition: top 0.8s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.8s ease !important;
      }
      body.transitions-ready #moon-phase-img {
        transition: transform ${ALERT_ANIMATION_MS}ms ease, filter 0.3s ease !important;
      }
      body.transitions-ready #weather-desc-image,
      body.transitions-ready #weather-desc-image-left {
        transition: transform ${ALERT_ANIMATION_MS}ms ease, filter 0.3s ease, opacity 0.5s ease !important;
      }
      body.transitions-ready #wind-direction-arrow {
        transition: transform ${ALERT_ANIMATION_MS}ms ease !important;
      }
      body.transitions-ready #analog-clock, 
      body.transitions-ready #barometric-pressure-gauge,
      body.transitions-ready #top-left-version {
        transition: transform ${ALERT_ANIMATION_MS}ms ease, color 0.5s ease, opacity 0.5s ease !important;
      }
      #alert-modal-overlay {
        position: fixed !important;
        top: 0 !important; left: 0 !important; width: 100vw !important; height: 100vh !important;
        background-color: rgba(0, 0, 0, 0.85) !important;
        z-index: 100000 !important;
        display: none !important;
        visibility: hidden !important;
        justify-content: center !important;
        align-items: center !important;
        opacity: 0 !important;
        pointer-events: none !important;
        transition: opacity 0.3s ease, visibility 0.3s ease !important;
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
      }
      #alert-modal-overlay.active {
        display: flex !important;
        opacity: 1 !important;
        pointer-events: auto !important;
        visibility: visible !important;
      }
      .alert-modal-content {
        position: relative;
        width: 85vw;
        max-height: 80vh;
        background: rgba(30, 30, 30, 0.95);
        border-radius: 3vw;
        padding: 6vw;
        color: rgba(255, 255, 255, 0.9);
        overflow-y: auto;
        box-shadow: 0 4vw 8vw rgba(0,0,0,0.8);
        font-family: 'light', sans-serif;
        font-size: 4vw;
        line-height: 1.4;
        text-align: center; /* Base alignment for modal */
      }
      .alert-modal-title {
        font-family: 'bold', sans-serif;
        font-size: 5vw;
        margin-bottom: 3vw;
        padding: 0 8vw; /* Keep text away from close button but evenly centered */
        line-height: var(--alert-modal-title-line-height); /* EDITABLE: Pulled from config at top */
        text-align: center; /* Guarantee title is centered */
      }
      .alert-modal-body {
        margin-top: var(--alert-modal-body-top-margin); /* EDITABLE: Linespace above body copy */
        font-size: 2.4vw; /* EDITABLE: Text size (60% of 4vw) */
        color: #ffffff; /* EDITABLE: Pure white text */
        text-align: left; /* EDITABLE: Flush left alignment */
        font-family: 'light', sans-serif; /* EDITABLE: Font style */
      }
      .alert-modal-body p {
        text-align: left; /* Explicitly force paragraphs to be flush left */
        line-height: var(--alert-modal-line-height) !important; /* EDITABLE: Pulled from config at top */
        margin-top: -1vw; /* EDITABLE: Space ABOVE each paragraph */
        margin-bottom: 3vw; /* EDITABLE: Space BELOW each paragraph */
      }
      .alert-modal-body p.alert-bullet {
        padding-left: 2.3vw; /* Indent the whole paragraph */
        text-indent: -2.3vw; /* Pull the bullet point back to the left margin */
        margin-top: -2vw; /* Keep bullets reasonably tight */
      }
      .alert-modal-body p:first-child,
      .alert-modal-body p.alert-bullet:first-child {
        margin-top: 0 !important; /* Preserves the line space above the body copy */
      }
      .alert-modal-body p.alert-bullet .heavy-bullet {
        font-family: 'bold', sans-serif;
        font-size: 3.6vw; /* Make the actual dot visibly larger/bolder */
        vertical-align: -0.24vw; /* Subtly lower the larger bullet to align with lowercase letters */
      }
      .alert-modal-body p:last-child {
        margin-bottom: 0; /* Keeps the bottom of the modal tidy */
      }
      .alert-modal-close {
        position: absolute;
        top: 4vw; right: 5vw;
        font-size: 8vw;
        color: rgba(255,255,255,0.5);
        cursor: pointer;
        line-height: 0.8;
      }
    `;
  document.head.appendChild(style);

  const container = document.createElement('div');
  container.id = 'alerts-container';
  container.addEventListener('transitionend', (e) => {
    if (e.propertyName === 'height') {
      updateLowerGradientPosition();
    }
  });
  document.body.insertBefore(container, document.body.firstChild);

  // Create rain forecast banner container immediately after alerts
  initRainBannerContainer();

  // Inject the SVG filter for removing blue haze on startup
  if (!document.getElementById('remove-blue-haze-svg')) {
    const rootStyles = getComputedStyle(document.documentElement);
    const mR = rootStyles.getPropertyValue('--radar-matrix-r').trim() || '3.0';
    const mG = rootStyles.getPropertyValue('--radar-matrix-g').trim() || '0.0';
    const mB = rootStyles.getPropertyValue('--radar-matrix-b').trim() || '-5.0';
    const mOffset = rootStyles.getPropertyValue('--radar-matrix-offset').trim() || '-0.6';
    
    const svgFilterHtml = `
        <svg xmlns="http://www.w3.org/2000/svg" id="remove-blue-haze-svg" style="position: absolute; top: -9999px; left: -9999px; visibility: hidden;" aria-hidden="true">
          <defs>
            <filter id="remove-blue-haze" color-interpolation-filters="sRGB">
              <feColorMatrix type="matrix" values="
                1   0   0   0   0
                0   1   0   0   0
                0   0   1   0   0
                ${mR} ${mG} ${mB} 1.0 ${mOffset}
              "/>
              <feComponentTransfer>
                <feFuncA type="linear" slope="10" intercept="-4"/>
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>
      `;
    document.body.insertAdjacentHTML('beforeend', svgFilterHtml);
  }

  // Create the 16:9 placeholder element
  if (!document.getElementById('weather-desc-image')) {
    const descImg = document.createElement('div');
    descImg.id = 'weather-desc-image';
    
    
    if (!state.SHOW_DOPPLER_RADAR_RIGHT) {
      // Random animation delay to start at different scroll position
      const randomDelay = -Math.random() * WEATHER_IMAGE_SCROLL_SPEED_S;
      descImg.style.setProperty('animation-delay', `${randomDelay}s`, 'important');
    }
    document.body.appendChild(descImg);
    
    // If simple-month was already created, move it inside the scrolling banner
    const simpleMonth = document.getElementById('simple-month');
    if (simpleMonth && !state.SHOW_DOPPLER_RADAR_RIGHT) {
      descImg.appendChild(simpleMonth);
    }
  }

  if (!document.getElementById('weather-desc-image-left')) {
    const descImgLeft = document.createElement('div');
    descImgLeft.id = 'weather-desc-image-left';
    if (!state.SHOW_DOPPLER_RADAR_LEFT) {
      // Random animation delay to start at different scroll position
      const randomDelay = -Math.random() * WEATHER_IMAGE_SCROLL_SPEED_S;
      descImgLeft.style.setProperty('animation-delay', `${randomDelay}s`, 'important');
    }
    document.body.appendChild(descImgLeft);
    
    // If simple-month-left was already created, move it inside the scrolling banner
    const simpleMonthLeft = document.getElementById('simple-month-left');
    if (simpleMonthLeft && !state.SHOW_DOPPLER_RADAR_LEFT) {
      descImgLeft.appendChild(simpleMonthLeft);
    }
  }

  // DUPLICATE CELL CODE (For backtracking/reference)
  /*
  if (!document.getElementById('weather-desc-image')) {
    const descImg = document.createElement('div');
    descImg.id = 'weather-desc-image';
    const randomDelay = -Math.random() * WEATHER_IMAGE_SCROLL_SPEED_S;
    descImg.style.setProperty('animation-delay', `${randomDelay}s`, 'important');
    document.body.appendChild(descImg);
    const simpleMonth = document.getElementById('simple-month');
    if (simpleMonth) {
      descImg.appendChild(simpleMonth);
    }
  }
  */
}
