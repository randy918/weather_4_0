// =============================================================================
// clocks/clock-grid-row.js
// Clock grid row (main clock grid dials).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { CLOCK_GRID_LABELS } from '../config/clock-grid-config.js';
import { updateStarfieldMask } from '../starfield/starfield.js';
import { tempToColor } from '../ui/temp-colors.js';
import { getMoonPhaseName } from '../celestial/moon-phase.js';
import { handleTimeDialReset } from '../ui/simple-month.js';

// Create and insert the 8-cell clock grid container dynamically
export function updateClockGridRow(data) {
  const containerId = 'clock-grid-container';
  let container = document.getElementById(containerId);
  
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    container.className = 'clockGridContainer';
    
    for (let i = 0; i < 8; i++) {
      const item = document.createElement('div');
      item.className = `clockGridItem clockGridItem-${i}`;
      
      let innerHtml = '';
      if (i === 1) {
        // Cell #2: Moon phase circle area only (no SVG countdown circle)
        innerHtml = `
            <svg class="clock-timer-svg grid-moon-track-svg" viewBox="0 0 100 100" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0;">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
            </svg>
            <div class="moon-phase-display grid-moon-phase" role="img" aria-label="Moon Phase"></div>
          `;
      } else if (i === 2) {
        // Cell #3: Wind direction gauge with standard countdown circle track and progress, a wind hand matching clock style, and wind speed number centered
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="gust-grad-8" gradientUnits="userSpaceOnUse" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="var(--temp-color)" stop-opacity="0.62" />
                  <stop offset="100%" stop-color="var(--temp-color)" stop-opacity="0" />
                </linearGradient>
              </defs>
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <g class="wind-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                <circle class="wind-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
              </g>
              <circle class="gust-progress" cx="50" cy="50" r="46" fill="none" stroke="url(#gust-grad-8)" />
              <circle class="gust-dot" r="1.75" />
            </svg>
            <div class="clock-face">
              <div class="clock-hand clock-hand-wind-direction"></div>
              <div class="clock-center-dot"></div>
            </div>
            <div class="grid-wind-speed-text"></div>
          `;
      } else if (i === 3) {
        // Cell #4: Humidity display with starting at bottom (6 o'clock) 0% to 100% (clockwise)
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <g class="humidity-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                <circle class="humidity-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
              </g>
            </svg>
            <div class="grid-humidity-text"></div>
          `;
      } else if (i === 4) {
        // Cell #5: UV Index display (Mobile Layout)
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="-5 -5 110 110">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="uv-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--clock-grid-stroke-width, 4);" />
              <circle class="uv-peak-progress" cx="50" cy="50" r="51" fill="none" style="stroke-width: 4; stroke-linecap: round; transition: stroke-dashoffset 0.5s ease-out, stroke 0.5s ease-out, opacity 0.5s ease;" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
            </svg>
            <div class="grid-uv-text"></div>
          `;
      } else if (i === 7) {
        // Cell #8: Barometric pressure display with radius 46 matching standard clock circles
        innerHtml = `
            <div class="barometric-pressure-display grid-barometric-pressure">
              <svg class="barometric-gauge-svg" viewBox="0 0 100 100">
                <circle class="barometric-track" cx="50" cy="50" r="46" fill="none" />
                <circle class="barometric-fill" cx="50" cy="50" r="46" fill="none" />
                <g class="barometric-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                  <circle class="barometric-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
                </g>
                <line class="barometric-needle" x1="50" y1="50" x2="50" y2="15" stroke-linecap="round" />
              </svg>
              <div class="barometric-text"></div>
            </div>
          `;
      } else if (i === 5) {
        // Cell #6: Sun dial showing daytime period
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <circle class="celestial-dot" cx="50" cy="4" r="1.5" style="display: none; fill: var(--grid-celestial-dot-fill); stroke-width: var(--grid-celestial-dot-stroke-width);" />
            </svg>
            <div class="grid-sun-text"></div>
          `;
      } else if (i === 6) {
        // Cell #7: Moon dial showing moonrise period
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <circle class="celestial-dot" cx="50" cy="4" r="1.5" style="display: none; fill: var(--grid-celestial-dot-fill); stroke-width: var(--grid-celestial-dot-stroke-width);" />
            </svg>
            <div class="grid-moon-text"></div>
          `;
      } else {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
            </svg>
          `;
        
        // Duplicate the main clock face (hands and center dot) in the first cell on the left
        if (i === 0) {
          item.style.cursor = 'pointer';
          item.addEventListener('click', handleTimeDialReset);
          innerHtml += `
              <div class="clock-face">
                <div class="clock-hour-hand"></div>
                <div class="clock-minute-hand"></div>
                <div class="clock-second-hand"></div>
                <div class="clock-center-dot"></div>
              </div>
            `;
        }
      }
      
      item.innerHTML = innerHtml;
      container.appendChild(item);
    }
    
    // Insert right below the refresh spacer container
    const refreshSpacer = document.getElementById('refresh-spacer-container');
    if (refreshSpacer && refreshSpacer.parentNode) {
      refreshSpacer.parentNode.insertBefore(container, refreshSpacer.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(container);
    }

    // Add labels container right after the clock grid
    const labelsContainerId = 'clock-grid-labels-container';
    let labelsContainer = document.getElementById(labelsContainerId);
    if (!labelsContainer) {
      labelsContainer = document.createElement('div');
      labelsContainer.id = labelsContainerId;
      labelsContainer.className = 'clockGridLabelsContainer';

      for (let i = 0; i < 8; i++) {
        const item = document.createElement('div');
        item.className = `clockGridLabel clockGridLabel-${i}`;
        // Extract active tempColor if data available
        if (data && data.current && typeof data.current.temp === 'number') {
           const tempColorLocal = tempToColor(data.current.temp);
           if(tempColorLocal) {
              item.style.color = tempColorLocal;
           }
        }
        
        let titleText = CLOCK_GRID_LABELS[i] || '';
        
        // If this is the "PHASE" dial (index 1), replace the title with the moon phase name
        if (i === 1 && data && data.daily && data.daily[0] && typeof data.daily[0].moon_phase === 'number') {
           titleText = getMoonPhaseName(data.daily[0].moon_phase);
        }
        
        // If this is the "WIND" dial (index 2), replace the title with "Gust [X] mph" or base wind speed
        if (i === 2 && data && data.current) {
           const windSpeed = data.current.wind_speed || 0;
           const rawWindGust = data.current.wind_gust || windSpeed;
           if (rawWindGust - windSpeed >= 5) {
              titleText = `${Math.round(rawWindGust)} mph Gusts`;
           } else {
              titleText = `${Math.round(windSpeed)} mph`;
           }
        }
        
        // If this is the "SUN" dial (index 5), show the OPPOSITE event of what's inside the dial
        if (i === 5 && data && data.daily && data.daily[0]) {
           const now = Date.now() / 1000;
           const sunrise = data.daily[0].sunrise;
           const sunset = data.daily[0].sunset;
           let oppEventTime = null;
           let oppEventLabel = '';
           
           if (typeof sunrise === 'number' && typeof sunset === 'number') {
              if (now < sunrise) {
                 oppEventTime = sunset;
                 oppEventLabel = 'Sunset';
              } else if (now < sunset) {
                 oppEventTime = data.daily[1]?.sunrise || (sunrise + 86400);
                 oppEventLabel = 'Sunrise';
              } else {
                 oppEventTime = data.daily[1]?.sunset || (sunset + 86400);
                 oppEventLabel = 'Sunset';
              }
              
              const oppDate = new Date(oppEventTime * 1000);
              let oppHours = oppDate.getHours();
              const oppMinutes = oppDate.getMinutes();
              const oppAmPm = oppHours >= 12 ? 'p' : 'a';
              oppHours = oppHours % 12 || 12;
              const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
              
              titleText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
           }
        }
        
        // If this is the "MOON" dial (index 6, cell #7), show the OPPOSITE event of what's inside the dial
        if (i === 6 && data && data.daily && data.daily[0]) {
           const now = Date.now() / 1000;
           const moonrise = data.daily[0].moonrise;
           const moonset = data.daily[0].moonset;
           let oppEventTime = null;
           let oppEventLabel = '';
           
           if (typeof moonrise === 'number' && typeof moonset === 'number') {
              if (moonrise < moonset) {
                 if (now < moonrise) {
                    oppEventTime = moonset;
                    oppEventLabel = 'Moonset';
                 } else if (now < moonset) {
                    oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                    oppEventLabel = 'Moonrise';
                 } else {
                    oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                    oppEventLabel = 'Moonset';
                 }
              } else {
                 if (now < moonset) {
                    oppEventTime = moonrise;
                    oppEventLabel = 'Moonrise';
                 } else if (now < moonrise) {
                    oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                    oppEventLabel = 'Moonset';
                 } else {
                    oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                    oppEventLabel = 'Moonrise';
                 }
              }
              
              const oppDate = new Date(oppEventTime * 1000);
              let oppHours = oppDate.getHours();
              const oppMinutes = oppDate.getMinutes();
              const oppAmPm = oppHours >= 12 ? 'p' : 'a';
              oppHours = oppHours % 12 || 12;
              const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
              
              titleText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
           }
        }
        
        item.innerHTML = `
            <span class="label-title label-title-${i}" id="clock-grid-val-${i}">${titleText}</span>
          `;
        labelsContainer.appendChild(item);
      }

      container.parentNode.insertBefore(labelsContainer, container.nextSibling);
    } else {
      // If container already exists but we're re-running this loop, update the colors directly
      if (data && data.current && typeof data.current.temp === 'number') {
        const tempColorLocal = tempToColor(data.current.temp);
        if(tempColorLocal) {
          const labels = labelsContainer.querySelectorAll('.clockGridLabel');
          labels.forEach(label => label.style.color = tempColorLocal);
        }
      }
      
      // Also update the phase text in case it changed overnight
      const phaseTitle = labelsContainer.querySelector('.label-title-1');
      if (phaseTitle && data && data.daily && data.daily[0] && typeof data.daily[0].moon_phase === 'number') {
         phaseTitle.innerText = getMoonPhaseName(data.daily[0].moon_phase);
      }
      
      // Also update the wind gust text live
      const windTitle = labelsContainer.querySelector('.label-title-2');
      if (windTitle && data && data.current) {
         const windSpeed = data.current.wind_speed || 0;
         const rawWindGust = data.current.wind_gust || windSpeed;
         if (rawWindGust - windSpeed >= 5) {
            windTitle.innerText = `${Math.round(rawWindGust)} mph Gusts`;
         } else {
            windTitle.innerText = `${Math.round(windSpeed)} mph`;
         }
      }
      
      // Also update the sun opposite event text live
      const sunTitle = labelsContainer.querySelector('.label-title-5');
      if (sunTitle && data && data.daily && data.daily[0]) {
         const now = Date.now() / 1000;
         const sunrise = data.daily[0].sunrise;
         const sunset = data.daily[0].sunset;
         
         if (typeof sunrise === 'number' && typeof sunset === 'number') {
            let oppEventTime = null;
            let oppEventLabel = '';
            
            if (now < sunrise) {
               oppEventTime = sunset;
               oppEventLabel = 'Sunset';
            } else if (now < sunset) {
               oppEventTime = data.daily[1]?.sunrise || (sunrise + 86400);
               oppEventLabel = 'Sunrise';
            } else {
               oppEventTime = data.daily[1]?.sunset || (sunset + 86400);
               oppEventLabel = 'Sunset';
            }
            
            const oppDate = new Date(oppEventTime * 1000);
            let oppHours = oppDate.getHours();
            const oppMinutes = oppDate.getMinutes();
            const oppAmPm = oppHours >= 12 ? 'p' : 'a';
            oppHours = oppHours % 12 || 12;
            const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
            
            sunTitle.innerText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
         }
      }
      
      // Also update the moon opposite event text live
      const moonTitle = labelsContainer.querySelector('.label-title-6');
      if (moonTitle && data && data.daily && data.daily[0]) {
         const now = Date.now() / 1000;
         const moonrise = data.daily[0].moonrise;
         const moonset = data.daily[0].moonset;
         
         if (typeof moonrise === 'number' && typeof moonset === 'number') {
            let oppEventTime = null;
            let oppEventLabel = '';
            
            if (moonrise < moonset) {
               if (now < moonrise) {
                  oppEventTime = moonset;
                  oppEventLabel = 'Moonset';
               } else if (now < moonset) {
                  oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                  oppEventLabel = 'Moonrise';
               } else {
                  oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                  oppEventLabel = 'Moonset';
               }
            } else {
               if (now < moonset) {
                  oppEventTime = moonrise;
                  oppEventLabel = 'Moonrise';
               } else if (now < moonrise) {
                  oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                  oppEventLabel = 'Moonset';
               } else {
                  oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                  oppEventLabel = 'Moonrise';
               }
            }
            
            const oppDate = new Date(oppEventTime * 1000);
            let oppHours = oppDate.getHours();
            const oppMinutes = oppDate.getMinutes();
            const oppAmPm = oppHours >= 12 ? 'p' : 'a';
            oppHours = oppHours % 12 || 12;
            const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
            
            moonTitle.innerText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
         }
      }
    }
  }

  // --- 8-cell grid layout & labels ---
  const indices8 = [0, 2, 7, 3, 8, 5, 6, 1];
  const containerId8 = 'clock-grid-container-8';
  let container8 = document.getElementById(containerId8);

  if (!container8) {
    container8 = document.createElement('div');
    container8.id = containerId8;
    container8.className = 'clockGridContainer8';

    for (let j = 0; j < 8; j++) {
      const i = indices8[j];
      const item = document.createElement('div');
      item.className = `clockGridItem clockGridItem8 clockGridItem-${i} clockGridItem8-${j}`;

      let innerHtml = '';
      if (i === 1) {
        innerHtml = `
            <svg class="clock-timer-svg grid-moon-track-svg" viewBox="0 0 100 100" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0;">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
            </svg>
            <div class="moon-phase-display grid-moon-phase" role="img" aria-label="Moon Phase"></div>
          `;
      } else if (i === 2) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="gust-grad-7" gradientUnits="userSpaceOnUse" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="var(--temp-color)" stop-opacity="0.62" />
                  <stop offset="100%" stop-color="var(--temp-color)" stop-opacity="0" />
                </linearGradient>
              </defs>
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <g class="wind-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                <circle class="wind-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
              </g>
              <circle class="gust-progress" cx="50" cy="50" r="46" fill="none" stroke="url(#gust-grad-7)" />
              <circle class="gust-dot" r="1.75" />
            </svg>
            <div class="clock-face">
              <div class="clock-hand clock-hand-wind-direction"></div>
              <div class="clock-center-dot"></div>
            </div>
            <div class="grid-wind-speed-text"></div>
          `;
      } else if (i === 3) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <g class="humidity-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                <circle class="humidity-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
              </g>
            </svg>
            <div class="grid-humidity-text"></div>
          `;
      } else if (i === 7) {
        innerHtml = `
            <div class="barometric-pressure-display grid-barometric-pressure">
              <svg class="barometric-gauge-svg" viewBox="0 0 100 100">
                <circle class="barometric-track" cx="50" cy="50" r="46" fill="none" />
                <circle class="barometric-fill" cx="50" cy="50" r="46" fill="none" />
                <g class="barometric-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                  <circle class="barometric-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
                </g>


                <line class="barometric-needle" x1="50" y1="50" x2="50" y2="15" stroke-linecap="round" />
              </svg>
              <div class="barometric-text"></div>
            </div>
          `;
      } else if (i === 5) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <circle class="celestial-dot" cx="50" cy="4" r="1.5" style="display: none; fill: var(--grid-celestial-dot-fill); stroke-width: var(--grid-celestial-dot-stroke-width);" />
            </svg>
            <div class="grid-sun-text"></div>
          `;
      } else if (i === 6) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <circle class="celestial-dot" cx="50" cy="4" r="1.5" style="display: none; fill: var(--grid-celestial-dot-fill); stroke-width: var(--grid-celestial-dot-stroke-width);" />
            </svg>
            <div class="grid-moon-text"></div>
          `;
      } else if (i === 8) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="-5 -5 110 110">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="uv-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--clock-grid-stroke-width, 4);" />
              <circle class="uv-peak-progress" cx="50" cy="50" r="51" fill="none" style="stroke-width: 4; stroke-linecap: round; transition: stroke-dashoffset 0.5s ease-out, stroke 0.5s ease-out, opacity 0.5s ease;" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
            </svg>
            <div class="grid-uv-text"></div>
          `;
      } else {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
            </svg>
          `;
        if (i === 0) {
          item.style.cursor = 'pointer';
          item.addEventListener('click', handleTimeDialReset);
          innerHtml += `
              <div class="clock-face">
                <div class="clock-hour-hand"></div>
                <div class="clock-minute-hand"></div>
                <div class="clock-second-hand"></div>
                <div class="clock-center-dot"></div>
              </div>
            `;
        }
      }

      item.innerHTML = innerHtml;
      container8.appendChild(item);
    }

    const labelsContainer8 = document.getElementById('clock-grid-labels-container');
    if (labelsContainer8 && labelsContainer8.parentNode) {
      labelsContainer8.parentNode.insertBefore(container8, labelsContainer8.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(container8);
    }
  }

  const labelsContainerId8 = 'clock-grid-labels-container-8';
  let labelsContainer8_desktop = document.getElementById(labelsContainerId8);
  if (!labelsContainer8_desktop) {
    labelsContainer8_desktop = document.createElement('div');
    labelsContainer8_desktop.id = labelsContainerId8;
    labelsContainer8_desktop.className = 'clockGridLabelsContainer8';

    for (let j = 0; j < 8; j++) {
      const i = indices8[j];
      const item = document.createElement('div');
      item.className = `clockGridLabel clockGridLabel8 clockGridLabel8-${j}`;
      
      if (data && data.current && typeof data.current.temp === 'number') {
         const tempColorLocal = tempToColor(data.current.temp);
         if(tempColorLocal) {
            item.style.color = tempColorLocal;
         }
      }

      let titleText = CLOCK_GRID_LABELS[i] || '';

      if (i === 1 && data && data.daily && data.daily[0] && typeof data.daily[0].moon_phase === 'number') {
         titleText = getMoonPhaseName(data.daily[0].moon_phase);
      }
      
      if (i === 2 && data && data.current) {
         const windSpeed = data.current.wind_speed || 0;
         const rawWindGust = data.current.wind_gust || windSpeed;
         if (rawWindGust - windSpeed >= 5) {
            titleText = `${Math.round(rawWindGust)} mph Gusts`;
         } else {
            titleText = `${Math.round(windSpeed)} mph`;
         }
      }
      
      if (i === 5 && data && data.daily && data.daily[0]) {
         const now = Date.now() / 1000;
         const sunrise = data.daily[0].sunrise;
         const sunset = data.daily[0].sunset;
         let oppEventTime = null;
         let oppEventLabel = '';
         
         if (typeof sunrise === 'number' && typeof sunset === 'number') {
            if (now < sunrise) {
               oppEventTime = sunset;
               oppEventLabel = 'Sunset';
            } else if (now < sunset) {
               oppEventTime = data.daily[1]?.sunrise || (sunrise + 86400);
               oppEventLabel = 'Sunrise';
            } else {
               oppEventTime = data.daily[1]?.sunset || (sunset + 86400);
               oppEventLabel = 'Sunset';
            }
            
            const oppDate = new Date(oppEventTime * 1000);
            let oppHours = oppDate.getHours();
            const oppMinutes = oppDate.getMinutes();
            const oppAmPm = oppHours >= 12 ? 'p' : 'a';
            oppHours = oppHours % 12 || 12;
            const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
            
            titleText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
         }
      }
      
      if (i === 6 && data && data.daily && data.daily[0]) {
         const now = Date.now() / 1000;
         const moonrise = data.daily[0].moonrise;
         const moonset = data.daily[0].moonset;
         let oppEventTime = null;
         let oppEventLabel = '';
         
         if (typeof moonrise === 'number' && typeof moonset === 'number') {
            if (moonrise < moonset) {
               if (now < moonrise) {
                  oppEventTime = moonset;
                  oppEventLabel = 'Moonset';
               } else if (now < moonset) {
                  oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                  oppEventLabel = 'Moonrise';
               } else {
                  oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                  oppEventLabel = 'Moonset';
               }
            } else {
               if (now < moonset) {
                  oppEventTime = moonrise;
                  oppEventLabel = 'Moonrise';
               } else if (now < moonrise) {
                  oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                  oppEventLabel = 'Moonset';
               } else {
                  oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                  oppEventLabel = 'Moonrise';
               }
            }
            
            const oppDate = new Date(oppEventTime * 1000);
            let oppHours = oppDate.getHours();
            const oppMinutes = oppDate.getMinutes();
            const oppAmPm = oppHours >= 12 ? 'p' : 'a';
            oppHours = oppHours % 12 || 12;
            const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
            
            titleText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
         }
      }

      item.innerHTML = `
          <span class="label-title label-title-${i}" id="clock-grid-val-8-${j}">${titleText}</span>
        `;
      labelsContainer8_desktop.appendChild(item);
    }

    container8.parentNode.insertBefore(labelsContainer8_desktop, container8.nextSibling);
  } else {
    if (data && data.current && typeof data.current.temp === 'number') {
      const tempColorLocal = tempToColor(data.current.temp);
      if (tempColorLocal) {
        const labels = labelsContainer8_desktop.querySelectorAll('.clockGridLabel8');
        labels.forEach(label => label.style.color = tempColorLocal);
      }
    }

    const phaseTitle = labelsContainer8_desktop.querySelector('.label-title-1');
    if (phaseTitle && data && data.daily && data.daily[0] && typeof data.daily[0].moon_phase === 'number') {
       phaseTitle.innerText = getMoonPhaseName(data.daily[0].moon_phase);
    }

    
    const windTitle = labelsContainer8_desktop.querySelector('.label-title-2');
    if (windTitle && data && data.current) {
       const windSpeed = data.current.wind_speed || 0;
       const rawWindGust = data.current.wind_gust || windSpeed;
       if (rawWindGust - windSpeed >= 5) {
          windTitle.innerText = `${Math.round(rawWindGust)} mph Gusts`;
       } else {
          windTitle.innerText = `${Math.round(windSpeed)} mph`;
       }
    }
    
    const sunTitle = labelsContainer8_desktop.querySelector('.label-title-5');
    if (sunTitle && data && data.daily && data.daily[0]) {
       const now = Date.now() / 1000;
       const sunrise = data.daily[0].sunrise;
       const sunset = data.daily[0].sunset;
       
       if (typeof sunrise === 'number' && typeof sunset === 'number') {
          let oppEventTime = null;
          let oppEventLabel = '';
          
          if (now < sunrise) {
             oppEventTime = sunset;
             oppEventLabel = 'Sunset';
          } else if (now < sunset) {
             oppEventTime = data.daily[1]?.sunrise || (sunrise + 86400);
             oppEventLabel = 'Sunrise';
          } else {
             oppEventTime = data.daily[1]?.sunset || (sunset + 86400);
             oppEventLabel = 'Sunset';
          }
          
          const oppDate = new Date(oppEventTime * 1000);
          let oppHours = oppDate.getHours();
          const oppMinutes = oppDate.getMinutes();
          const oppAmPm = oppHours >= 12 ? 'p' : 'a';
          oppHours = oppHours % 12 || 12;
          const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
          
          sunTitle.innerText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
       }
    }
    
    const moonTitle = labelsContainer8_desktop.querySelector('.label-title-6');
    if (moonTitle && data && data.daily && data.daily[0]) {
       const now = Date.now() / 1000;
       const moonrise = data.daily[0].moonrise;
       const moonset = data.daily[0].moonset;
       
       if (typeof moonrise === 'number' && typeof moonset === 'number') {
          let oppEventTime = null;
          let oppEventLabel = '';
          
          if (moonrise < moonset) {
             if (now < moonrise) {
                oppEventTime = moonset;
                oppEventLabel = 'Moonset';
             } else if (now < moonset) {
                oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                oppEventLabel = 'Moonrise';
             } else {
                oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                oppEventLabel = 'Moonset';
             }
          } else {
             if (now < moonset) {
                oppEventTime = moonrise;
                oppEventLabel = 'Moonrise';
             } else if (now < moonrise) {
                oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                oppEventLabel = 'Moonset';
             } else {
                oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                oppEventLabel = 'Moonrise';
             }
          }
          
          const oppDate = new Date(oppEventTime * 1000);
          let oppHours = oppDate.getHours();
          const oppMinutes = oppDate.getMinutes();
          const oppAmPm = oppHours >= 12 ? 'p' : 'a';
          oppHours = oppHours % 12 || 12;
          const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
          
          moonTitle.innerText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
       }
    }
  }

  // --- 4-cell grid layout & labels (Row 1: 0-3) ---
  const indices4_1 = [0, 2, 1, 3];
  const containerId4_1 = 'clock-grid-container-4-1';
  let container4_1 = document.getElementById(containerId4_1);

  if (!container4_1) {
    container4_1 = document.createElement('div');
    container4_1.id = containerId4_1;
    container4_1.className = 'clockGridContainer4';

    for (let j = 0; j < 4; j++) {
      const i = indices4_1[j];
      const item = document.createElement('div');
      item.className = `clockGridItem clockGridItem4 clockGridItem-${i} clockGridItem4-1-${j}`;

      let innerHtml = '';
      if (i === 1) {
        innerHtml = `
            <svg class="clock-timer-svg grid-moon-track-svg" viewBox="0 0 100 100" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 0;">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
            </svg>
            <div class="moon-phase-display grid-moon-phase" role="img" aria-label="Moon Phase"></div>
          `;
      } else if (i === 2) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="gust-grad-4" gradientUnits="userSpaceOnUse" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="var(--temp-color)" stop-opacity="0.62" />
                  <stop offset="100%" stop-color="var(--temp-color)" stop-opacity="0" />
                </linearGradient>
              </defs>
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <g class="wind-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                <circle class="wind-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
              </g>
              <circle class="gust-progress" cx="50" cy="50" r="46" fill="none" stroke="url(#gust-grad-4)" />
              <circle class="gust-dot" r="1.75" />
            </svg>
            <div class="clock-face">
              <div class="clock-hand clock-hand-wind-direction"></div>
              <div class="clock-center-dot"></div>
            </div>
            <div class="grid-wind-speed-text"></div>
          `;
      } else if (i === 3) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <g class="humidity-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                <circle class="humidity-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
              </g>
            </svg>
            <div class="grid-humidity-text"></div>
          `;
      } else {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
            </svg>
          `;
        if (i === 0) {
          item.style.cursor = 'pointer';
          item.addEventListener('click', handleTimeDialReset);
          innerHtml += `
              <div class="clock-face">
                <div class="clock-hour-hand"></div>
                <div class="clock-minute-hand"></div>
                <div class="clock-second-hand"></div>
                <div class="clock-center-dot"></div>
              </div>
            `;
        }
      }

      item.innerHTML = innerHtml;
      container4_1.appendChild(item);
    }

    const labelsContainer8_desktop_ref = document.getElementById('clock-grid-labels-container-8');
    if (labelsContainer8_desktop_ref && labelsContainer8_desktop_ref.parentNode) {
      labelsContainer8_desktop_ref.parentNode.insertBefore(container4_1, labelsContainer8_desktop_ref.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(container4_1);
    }
  }

  const labelsContainerId4_1 = 'clock-grid-labels-container-4-1';
  let labelsContainer4_1 = document.getElementById(labelsContainerId4_1);
  if (!labelsContainer4_1) {
    labelsContainer4_1 = document.createElement('div');
    labelsContainer4_1.id = labelsContainerId4_1;
    labelsContainer4_1.className = 'clockGridLabelsContainer4';

    for (let j = 0; j < 4; j++) {
      const i = indices4_1[j];
      const item = document.createElement('div');
      item.className = `clockGridLabel clockGridLabel4 clockGridLabel4-1-${j}`;
      
      if (data && data.current && typeof data.current.temp === 'number') {
         const tempColorLocal = tempToColor(data.current.temp);
         if(tempColorLocal) {
            item.style.color = tempColorLocal;
         }
      }

      let titleText = CLOCK_GRID_LABELS[i] || '';

      if (i === 1 && data && data.daily && data.daily[0] && typeof data.daily[0].moon_phase === 'number') {
         titleText = getMoonPhaseName(data.daily[0].moon_phase);
      }
      
      if (i === 2 && data && data.current) {
         const windSpeed = data.current.wind_speed || 0;
         const rawWindGust = data.current.wind_gust || windSpeed;
         if (rawWindGust - windSpeed >= 5) {
            titleText = `${Math.round(rawWindGust)} mph Gusts`;
         } else {
            titleText = `${Math.round(windSpeed)} mph`;
         }
      }

      item.innerHTML = `
          <span class="label-title label-title-${i}" id="clock-grid-val-4-1-${j}">${titleText}</span>
        `;
      labelsContainer4_1.appendChild(item);
    }

    container4_1.parentNode.insertBefore(labelsContainer4_1, container4_1.nextSibling);
  } else {
    if (data && data.current && typeof data.current.temp === 'number') {
      const tempColorLocal = tempToColor(data.current.temp);
      if (tempColorLocal) {
        const labels = labelsContainer4_1.querySelectorAll('.clockGridLabel4');
        labels.forEach(label => label.style.color = tempColorLocal);
      }
    }

    const phaseTitle = labelsContainer4_1.querySelector('.label-title-1');
    if (phaseTitle && data && data.daily && data.daily[0] && typeof data.daily[0].moon_phase === 'number') {
       phaseTitle.innerText = getMoonPhaseName(data.daily[0].moon_phase);
    }
    
    const windTitle = labelsContainer4_1.querySelector('.label-title-2');
    if (windTitle && data && data.current) {
       const windSpeed = data.current.wind_speed || 0;
       const rawWindGust = data.current.wind_gust || windSpeed;
       if (rawWindGust - windSpeed >= 5) {
          windTitle.innerText = `${Math.round(rawWindGust)} mph Gusts`;
       } else {
          windTitle.innerText = `${Math.round(windSpeed)} mph`;
       }
    }
  }

  // --- 4-cell grid layout & labels (Row 2: 4-7) ---
  const indices4_2 = [4, 5, 6, 7];
  const containerId4_2 = 'clock-grid-container-4-2';
  let container4_2 = document.getElementById(containerId4_2);

  if (!container4_2) {
    container4_2 = document.createElement('div');
    container4_2.id = containerId4_2;
    container4_2.className = 'clockGridContainer4';

    for (let j = 0; j < 4; j++) {
      const i = indices4_2[j];
      const item = document.createElement('div');
      item.className = `clockGridItem clockGridItem4 clockGridItem-${i} clockGridItem4-2-${j}`;

      let innerHtml = '';
      if (i === 7) {
        innerHtml = `
            <div class="barometric-pressure-display grid-barometric-pressure">
              <svg class="barometric-gauge-svg" viewBox="0 0 100 100">
                <circle class="barometric-track" cx="50" cy="50" r="46" fill="none" />
                <circle class="barometric-fill" cx="50" cy="50" r="46" fill="none" />
                <g class="barometric-future-dot-container" style="transform-origin: 50px 50px; transition: transform var(--gauge-transition-duration, 1s) var(--gauge-transition-easing, ease);">
                  <circle class="barometric-future-dot" cx="96" cy="50" r="3.5" fill="none" stroke-width="2" />
                </g>

                <line class="barometric-needle" x1="50" y1="50" x2="50" y2="15" stroke-linecap="round" />
              </svg>
              <div class="barometric-text"></div>
            </div>
          `;
      } else if (i === 5) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <circle class="celestial-dot" cx="50" cy="4" r="1.5" style="display: none; fill: var(--grid-celestial-dot-fill); stroke-width: var(--grid-celestial-dot-stroke-width);" />
            </svg>
            <div class="grid-sun-text"></div>
          `;
      } else if (i === 6) {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="0 0 100 100">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
              <circle class="celestial-dot" cx="50" cy="4" r="1.5" style="display: none; fill: var(--grid-celestial-dot-fill); stroke-width: var(--grid-celestial-dot-stroke-width);" />
            </svg>
            <div class="grid-moon-text"></div>
          `;
      } else {
        innerHtml = `
            <svg class="clock-timer-svg" viewBox="-5 -5 110 110">
              <circle class="countdown-track" cx="50" cy="50" r="46" fill="none" />
              <circle class="uv-peak-track countdown-track" cx="50" cy="50" r="51" fill="none" style="stroke-opacity: 0.2; stroke-width: var(--clock-grid-stroke-width, 4);" />
              <circle class="uv-peak-progress" cx="50" cy="50" r="51" fill="none" style="stroke-width: 4; stroke-linecap: round; transition: stroke-dashoffset 0.5s ease-out, stroke 0.5s ease-out, opacity 0.5s ease;" />
              <circle class="countdown-progress" cx="50" cy="50" r="46" fill="none" />
            </svg>
            <div class="grid-uv-text"></div>
          `;
      }

      item.innerHTML = innerHtml;
      container4_2.appendChild(item);
    }

    if (labelsContainer4_1 && labelsContainer4_1.parentNode) {
      labelsContainer4_1.parentNode.insertBefore(container4_2, labelsContainer4_1.nextSibling);
    } else {
      (document.querySelector('main.content') || document.body).appendChild(container4_2);
    }
  }

  const labelsContainerId4_2 = 'clock-grid-labels-container-4-2';
  let labelsContainer4_2 = document.getElementById(labelsContainerId4_2);
  if (!labelsContainer4_2) {
    labelsContainer4_2 = document.createElement('div');
    labelsContainer4_2.id = labelsContainerId4_2;
    labelsContainer4_2.className = 'clockGridLabelsContainer4';

    for (let j = 0; j < 4; j++) {
      const i = indices4_2[j];
      const item = document.createElement('div');
      item.className = `clockGridLabel clockGridLabel4 clockGridLabel4-2-${j}`;
      
      if (data && data.current && typeof data.current.temp === 'number') {
         const tempColorLocal = tempToColor(data.current.temp);
         if(tempColorLocal) {
            item.style.color = tempColorLocal;
         }
      }

      let titleText = CLOCK_GRID_LABELS[i] || '';

      if (i === 5 && data && data.daily && data.daily[0]) {
         const now = Date.now() / 1000;
         const sunrise = data.daily[0].sunrise;
         const sunset = data.daily[0].sunset;
         let oppEventTime = null;
         let oppEventLabel = '';
         
         if (typeof sunrise === 'number' && typeof sunset === 'number') {
            if (now < sunrise) {
               oppEventTime = sunset;
               oppEventLabel = 'Sunset';
            } else if (now < sunset) {
               oppEventTime = data.daily[1]?.sunrise || (sunrise + 86400);
               oppEventLabel = 'Sunrise';
            } else {
               oppEventTime = data.daily[1]?.sunset || (sunset + 86400);
               oppEventLabel = 'Sunset';
            }
            
            const oppDate = new Date(oppEventTime * 1000);
            let oppHours = oppDate.getHours();
            const oppMinutes = oppDate.getMinutes();
            const oppAmPm = oppHours >= 12 ? 'p' : 'a';
            oppHours = oppHours % 12 || 12;
            const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
            
            titleText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
         }
      }
      
      if (i === 6 && data && data.daily && data.daily[0]) {
         const now = Date.now() / 1000;
         const moonrise = data.daily[0].moonrise;
         const moonset = data.daily[0].moonset;
         let oppEventTime = null;
         let oppEventLabel = '';
         
         if (typeof moonrise === 'number' && typeof moonset === 'number') {
            if (moonrise < moonset) {
               if (now < moonrise) {
                  oppEventTime = moonset;
                  oppEventLabel = 'Moonset';
               } else if (now < moonset) {
                  oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                  oppEventLabel = 'Moonrise';
               } else {
                  oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                  oppEventLabel = 'Moonset';
               }
            } else {
               if (now < moonset) {
                  oppEventTime = moonrise;
                  oppEventLabel = 'Moonrise';
               } else if (now < moonrise) {
                  oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                  oppEventLabel = 'Moonset';
               } else {
                  oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                  oppEventLabel = 'Moonrise';
               }
            }
            
            const oppDate = new Date(oppEventTime * 1000);
            let oppHours = oppDate.getHours();
            const oppMinutes = oppDate.getMinutes();
            const oppAmPm = oppHours >= 12 ? 'p' : 'a';
            oppHours = oppHours % 12 || 12;
            const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
            
            titleText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
         }
      }

      item.innerHTML = `
          <span class="label-title label-title-${i}" id="clock-grid-val-4-2-${j}">${titleText}</span>
        `;
      labelsContainer4_2.appendChild(item);
    }

    container4_2.parentNode.insertBefore(labelsContainer4_2, container4_2.nextSibling);
  } else {
    if (data && data.current && typeof data.current.temp === 'number') {
      const tempColorLocal = tempToColor(data.current.temp);
      if (tempColorLocal) {
        const labels = labelsContainer4_2.querySelectorAll('.clockGridLabel4');
        labels.forEach(label => label.style.color = tempColorLocal);
      }
    }

    const sunTitle = labelsContainer4_2.querySelector('.label-title-5');
    if (sunTitle && data && data.daily && data.daily[0]) {
       const now = Date.now() / 1000;
       const sunrise = data.daily[0].sunrise;
       const sunset = data.daily[0].sunset;
       
       if (typeof sunrise === 'number' && typeof sunset === 'number') {
          let oppEventTime = null;
          let oppEventLabel = '';
          
          if (now < sunrise) {
             oppEventTime = sunset;
             oppEventLabel = 'Sunset';
          } else if (now < sunset) {
             oppEventTime = data.daily[1]?.sunrise || (sunrise + 86400);
             oppEventLabel = 'Sunrise';
          } else {
             oppEventTime = data.daily[1]?.sunset || (sunset + 86400);
             oppEventLabel = 'Sunset';
          }
          
          const oppDate = new Date(oppEventTime * 1000);
          let oppHours = oppDate.getHours();
          const oppMinutes = oppDate.getMinutes();
          const oppAmPm = oppHours >= 12 ? 'p' : 'a';
          oppHours = oppHours % 12 || 12;
          const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
          
          sunTitle.innerText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
       }
    }
    
    const moonTitle = labelsContainer4_2.querySelector('.label-title-6');
    if (moonTitle && data && data.daily && data.daily[0]) {
       const now = Date.now() / 1000;
       const moonrise = data.daily[0].moonrise;
       const moonset = data.daily[0].moonset;
       
       if (typeof moonrise === 'number' && typeof moonset === 'number') {
          let oppEventTime = null;
          let oppEventLabel = '';
          
          if (moonrise < moonset) {
             if (now < moonrise) {
                oppEventTime = moonset;
                oppEventLabel = 'Moonset';
             } else if (now < moonset) {
                oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                oppEventLabel = 'Moonrise';
             } else {
                oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                oppEventLabel = 'Moonset';
             }
          } else {
             if (now < moonset) {
                oppEventTime = moonrise;
                oppEventLabel = 'Moonrise';
             } else if (now < moonrise) {
                oppEventTime = data.daily[1]?.moonset || (moonset + 86400);
                oppEventLabel = 'Moonset';
             } else {
                oppEventTime = data.daily[1]?.moonrise || (moonrise + 86400);
                oppEventLabel = 'Moonrise';
             }
          }
          
          const oppDate = new Date(oppEventTime * 1000);
          let oppHours = oppDate.getHours();
          const oppMinutes = oppDate.getMinutes();
          const oppAmPm = oppHours >= 12 ? 'p' : 'a';
          oppHours = oppHours % 12 || 12;
          const oppMinutesStr = oppMinutes < 10 ? '0' + oppMinutes : oppMinutes;
          
          moonTitle.innerText = `${oppEventLabel} ${oppHours}:${oppMinutesStr}${oppAmPm}`;
       }
    }
  }
  requestAnimationFrame(updateStarfieldMask);
}
