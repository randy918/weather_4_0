// =============================================================================
// celestial/moon-phase.js
// Moon phase naming and moon phase image.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { tempToColor } from '../ui/temp-colors.js';

// EDITABLE: Moon Phase Window Thresholds (OpenWeather 0.0 to 1.0 scale)
// In the 29.53-day lunar cycle, each day is ~0.034.
// 0.05 creates a ~3-day window (~1.5 days on either side: day before, day of, and day after).
const NEW_MOON_THRESHOLD = 0.05;   // EDITABLE: Day on either side of New Moon (3-day window: [0.95, 1.0] and [0.0, 0.05])
const FULL_MOON_THRESHOLD = 0.05;  // EDITABLE: Day on either side of Full Moon (3-day window: [0.45, 0.55])

export function getMoonPhaseName(phase) {
  if (typeof phase !== 'number') return '';
  // Based on standard OpenWeather API moon_phase values (0..1)
  // Primary phases use a range so that "Full Moon", "New Moon", etc. cover full calendar days
  // 3-day window: day before, day of, and day after New Moon (matching Full Moon's 3-day window)
  if (phase <= NEW_MOON_THRESHOLD || phase >= (1 - NEW_MOON_THRESHOLD)) return 'New Moon';
  if (phase > NEW_MOON_THRESHOLD && phase < 0.21) return 'Waxing Crescent';
  if (phase >= 0.21 && phase <= 0.29) return 'First Quarter';
  if (phase > 0.29 && phase < (0.5 - FULL_MOON_THRESHOLD)) return 'Waxing Gibbous';
  if (phase >= (0.5 - FULL_MOON_THRESHOLD) && phase <= (0.5 + FULL_MOON_THRESHOLD)) return 'Full Moon'; // 3-day window: day before, day of, and day after Full Moon
  if (phase > (0.5 + FULL_MOON_THRESHOLD) && phase < 0.71) return 'Waning Gibbous';
  if (phase >= 0.71 && phase <= 0.79) return 'Last Quarter';
  if (phase > 0.79 && phase < (1 - NEW_MOON_THRESHOLD)) return 'Waning Crescent';
  return '';
}

export function updateMoonPhase(data) {
  const moonPhase = data?.daily?.[0]?.moon_phase;
  if (typeof moonPhase !== 'number') return;

  // OpenWeather moon_phase is 0..1 representing the lunar cycle:
  // 0 and 1 = new moon, 0.25 = first quarter, 0.5 = full moon, 0.75 = last quarter
  // Map to image index 1..30
  
  // PERMANENT OFFSET: Adjust this single number to calibrate your moon images.
  // Positive values shift forward, negative shift backward.
  // Calibrated on Jan 15, 2026 to show 2moon28.png
  const MOON_IMAGE_OFFSET = 0;
  
  // Calculate raw index from API value, then apply offset
  // Multiply by 30 so 0 and 1.0 both correctly resolve to image 01 (New Moon)
  let rawIndex = Math.round(moonPhase * 30);
  let imgIndex = ((rawIndex + MOON_IMAGE_OFFSET) % 30) + 1;
  
  // Ensure we stay in valid range 1-30
  if (imgIndex < 1) imgIndex = imgIndex + 30;
  if (imgIndex > 30) imgIndex = imgIndex - 30;

  // Format with leading zero if needed (e.g. 1 -> "01")
  const imgIndexStr = imgIndex.toString().padStart(2, '0');
  
  console.log(`Moon phase: ${moonPhase.toFixed(3)}, raw=${rawIndex}, offset=${MOON_IMAGE_OFFSET} -> 2moon${imgIndexStr}.png`);

  // EDITABLE: Set this to true to force show the track circle for testing/visual verification
  const DEBUG_FORCE_NEW_MOON_TRACK = true;

  const imgEl = document.getElementById('moon-phase-img');
  const gridImgEls = document.querySelectorAll('.grid-moon-phase');
  
  if (imgEl || gridImgEls.length > 0) {
    const moonSrcUrl = `url(img/2moon${imgIndexStr}.png)`;
    const isNewMoon = (imgIndex === 1) || DEBUG_FORCE_NEW_MOON_TRACK;
    
    if (imgEl) {
      imgEl.style.webkitMaskImage = moonSrcUrl;
      imgEl.style.maskImage = moonSrcUrl;
      imgEl.setAttribute('aria-label', `Moon Phase ${imgIndex} (${moonPhase})`);
    }
    gridImgEls.forEach(gridImgEl => {
      gridImgEl.style.webkitMaskImage = moonSrcUrl;
      gridImgEl.style.maskImage = moonSrcUrl;
      gridImgEl.setAttribute('aria-label', `Moon Phase ${imgIndex} (${moonPhase})`);
      
      // Show track circle around the moon phase photo
      const trackSvg = gridImgEl.parentNode.querySelector('.grid-moon-track-svg');
      if (trackSvg) {
        trackSvg.style.display = 'block';
      }
    });
    
    // Check if moon is currently risen (between moonrise and moonset)
    // EASY TOGGLE: Set to false to always show full opacity, true to dim it when moon is down
    const DIM_WHEN_MOON_DOWN = true;
    
    // Determine the target temperature color
    let tempColorStr = '#FFF';
    const currentTemp = data?.current?.temp;
    if (typeof currentTemp === 'number') {
      const color = tempToColor(currentTemp);
      if (color) tempColorStr = color;
    } else {
      const rootColor = document.documentElement.style.getPropertyValue('--temp-color');
      if (rootColor) tempColorStr = rootColor;
    }
    
    if (DIM_WHEN_MOON_DOWN) {
      const now = Math.floor(Date.now() / 1000); // current time in Unix seconds
      
      // Check today's and yesterday's moon data for accurate rise/set detection
      const today = data?.daily?.[0];
      const moonrise = today?.moonrise;
      const moonset = today?.moonset;
      
      let isMoonUp = false; // default to down if data unavailable
      
      if (typeof moonrise === 'number' && typeof moonset === 'number') {
        if (moonrise < moonset) {
          isMoonUp = now >= moonrise && now < moonset;
        } else {
          isMoonUp = now >= moonrise || now < moonset;
        }
      }
      
      if (isMoonUp) {
        if (imgEl) {
          imgEl.classList.remove('moon-down');
          imgEl.style.backgroundColor = '#FFFFFF'; // White when moon is risen
        }
        gridImgEls.forEach(gridImgEl => {
          gridImgEl.classList.remove('moon-down');
          gridImgEl.style.backgroundColor = '#FFFFFF';
        });
      } else {
        if (imgEl) {
          imgEl.classList.add('moon-down');
          imgEl.style.backgroundColor = tempColorStr; // Temp color when moon is set
        }
        gridImgEls.forEach(gridImgEl => {
          gridImgEl.classList.add('moon-down');
          gridImgEl.style.backgroundColor = tempColorStr;
        });
      }
    } else {
      if (imgEl) {
        imgEl.classList.remove('moon-down');
        imgEl.style.backgroundColor = '#FFFFFF';
      }
      gridImgEls.forEach(gridImgEl => {
        gridImgEl.classList.remove('moon-down');
        gridImgEl.style.backgroundColor = '#FFFFFF';
      });
    }
  }
}
