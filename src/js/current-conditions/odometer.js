// =============================================================================
// current-conditions/odometer.js
// Rolling odometer digits for the current temperature.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// =========================================================================
// --- 1. STANDALONE TOP TEMPERATURE (When diff < 10°, NO "feels like") ---
// Controls the temperature directly under the city when feels-like is hidden (e.g. "72°")
// =========================================================================
export const CURRENT_TEMP_TOP_SIZE_DESKTOP = '7.25vw';       // EDITABLE Desktop: Font size of standalone temp at top
export const CURRENT_TEMP_TOP_SIZE_MOBILE = '13.25vw';       // EDITABLE Mobile: Font size of standalone temp at top
const CURRENT_TEMP_TOP_SIZE_DEFAULT = CURRENT_TEMP_TOP_SIZE_DESKTOP;
export const CURRENT_TEMP_TOP_SIZE_DUAL_DESKTOP = '5vw';     // EDITABLE Desktop: Dual F/C button mode font size
export const CURRENT_TEMP_TOP_SIZE_DUAL_MOBILE = '7.25vw';   // EDITABLE Mobile: Dual F/C button mode font size

export const CURRENT_TEMP_TOP_MARGIN_DESKTOP = '-.3vw';        // EDITABLE Desktop: Gap ABOVE standalone temp (under city)
export const CURRENT_TEMP_TOP_MARGIN_MOBILE = '-2vw';         // EDITABLE Mobile: Gap ABOVE standalone temp (under city)
export const CURRENT_TEMP_BOTTOM_MARGIN_DESKTOP = '0vw';     // EDITABLE Desktop: Gap BELOW standalone temp
export const CURRENT_TEMP_BOTTOM_MARGIN_MOBILE = '0vw';      // EDITABLE Mobile: Gap BELOW standalone temp
export const CURRENT_TEMP_X_OFFSET_DESKTOP = '0vw';          // EDITABLE Desktop: Fine horizontal nudge (+ right, - left)
export const CURRENT_TEMP_X_OFFSET_MOBILE = '0vw';           // EDITABLE Mobile: Fine horizontal nudge (+ right, - left)
export const CURRENT_TEMP_Y_OFFSET_DESKTOP = '0vw';          // EDITABLE Desktop: Fine vertical nudge (+ down, - up)
export const CURRENT_TEMP_Y_OFFSET_MOBILE = '0vw';           // EDITABLE Mobile: Fine vertical nudge (+ down, - up)

// Visual / Optical Centering (centers digits as if degree symbol isn't there - NON "feels like" modes only)
export const CURRENT_TEMP_OPTICAL_CENTERING = true;          // EDITABLE: Center digits disregarding degree symbol width
export const CURRENT_TEMP_DEGREE_X_OFFSET_DESKTOP = '0vw';   // EDITABLE Desktop: Fine horizontal nudge for degree symbol
export const CURRENT_TEMP_DEGREE_X_OFFSET_MOBILE = '0vw';    // EDITABLE Mobile: Fine horizontal nudge for degree symbol
export const CURRENT_TEMP_DEGREE_Y_OFFSET_DESKTOP = '0vw';   // EDITABLE Desktop: Fine vertical nudge for degree symbol
export const CURRENT_TEMP_DEGREE_Y_OFFSET_MOBILE = '0vw';    // EDITABLE Mobile: Fine vertical nudge for degree symbol

// =========================================================================
// --- 2. "FEELS LIKE" ACTIVE MODE (When difference >= 10°, WITH "feels like XX°") ---
// Active only when feels-like differs from core temp by 10°+ (e.g. "72° feels like 85°")
// =========================================================================
export const FEELS_LIKE_DIFF_THRESHOLD = 10;                 // EDITABLE: Degree difference (+/-) required to show "feels like"

// Spacing & Margins for the entire "feels like" row
export const FEELS_LIKE_TOP_MARGIN_DESKTOP = '1vw';          // EDITABLE Desktop: Gap ABOVE "feels like" row (under city)
export const FEELS_LIKE_TOP_MARGIN_MOBILE = '1vw';           // EDITABLE Mobile: Gap ABOVE "feels like" row (under city)
const FEELS_LIKE_TOP_MARGIN = FEELS_LIKE_TOP_MARGIN_DESKTOP;
export const FEELS_LIKE_BOTTOM_MARGIN_DESKTOP = '0vw';       // EDITABLE Desktop: Gap BELOW "feels like" row
export const FEELS_LIKE_BOTTOM_MARGIN_MOBILE = '0vw';        // EDITABLE Mobile: Gap BELOW "feels like" row
const FEELS_LIKE_BOTTOM_MARGIN = FEELS_LIKE_BOTTOM_MARGIN_DESKTOP;
export const FEELS_LIKE_Y_OFFSET_DESKTOP = '0vw';            // EDITABLE Desktop: Fine vertical nudge for entire row (+ down, - up)
export const FEELS_LIKE_Y_OFFSET_MOBILE = '0vw';             // EDITABLE Mobile: Fine vertical nudge for entire row (+ down, - up)
const FEELS_LIKE_Y_OFFSET = FEELS_LIKE_Y_OFFSET_DESKTOP;
export const FEELS_LIKE_VAL_Y_OFFSET = '0vw';                // EDITABLE: Tight vertical nudge for ONLY the feels-like temp value

// Font Sizes during "feels like" mode
// (a) First number (Core temp, e.g. "72°" in "72° feels like 85°")
export const FEELS_LIKE_CORE_TEMP_SIZE_DESKTOP = '5vw';      // EDITABLE Desktop: Size of core temp during feels-like mode
export const FEELS_LIKE_CORE_TEMP_SIZE_MOBILE = '5vw';       // EDITABLE Mobile: Size of core temp during feels-like mode
export const FEELS_LIKE_CORE_TEMP_SIZE_DUAL_DESKTOP = '4vw'; // EDITABLE Desktop: Dual F/C core temp size
export const FEELS_LIKE_CORE_TEMP_SIZE_DUAL_MOBILE = '4vw';  // EDITABLE Mobile: Dual F/C core temp size

// (b) Middle label text ("feels like")
export const FEELS_LIKE_TEXT_SIZE_DESKTOP = '5vw';           // EDITABLE Desktop: Size of "feels like" label text (single mode)
export const FEELS_LIKE_TEXT_SIZE_MOBILE = '5vw';            // EDITABLE Mobile: Size of "feels like" label text (single mode)
export const FEELS_LIKE_TEXT_SIZE_DUAL_DESKTOP = '4vw';      // EDITABLE Desktop: Size of "feels like" label text (dual mode)
export const FEELS_LIKE_TEXT_SIZE_DUAL_MOBILE = '4vw';       // EDITABLE Mobile: Size of "feels like" label text (dual mode)

// (c) Second number (Feels-like temp, e.g. "85°" in "72° feels like 85°")
export const FEELS_LIKE_TEMP_SIZE_DESKTOP = '7.25vw';        // EDITABLE Desktop: Size of feels-like temp (single mode)
export const FEELS_LIKE_TEMP_SIZE_MOBILE = '7.25vw';         // EDITABLE Mobile: Size of feels-like temp (single mode)
export const FEELS_LIKE_TEMP_SIZE_DUAL_DESKTOP = '6.25vw';   // EDITABLE Desktop: Size of feels-like temp (dual mode)
export const FEELS_LIKE_TEMP_SIZE_DUAL_MOBILE = '6.25vw';    // EDITABLE Mobile: Size of feels-like temp (dual mode)

// (d) Leading space before first number in "feels like" mode
export const FEELS_LIKE_FIRST_TEMP_LEADING_SPACE = true;     // EDITABLE: Add a space just before first temp in feels like line only (e.g. " 99° feels...")

// --- Odometer Config (JCV) ---
const ODOMETER_STEP_DURATION_DESKTOP = 280;           // EDITABLE Desktop: Milliseconds per digit step (e.g. 4->5->6 takes 2 * 280ms = 560ms)
const ODOMETER_STEP_DURATION_MOBILE = 280;            // EDITABLE Mobile: Milliseconds per digit step
const ODOMETER_MIN_DURATION_DESKTOP = 500;            // EDITABLE Desktop: Minimum roll duration in ms for 1-step moves
const ODOMETER_MIN_DURATION_MOBILE = 500;             // EDITABLE Mobile: Minimum roll duration in ms for 1-step moves
const ODOMETER_DIGIT_STAGGER_DESKTOP = 140;           // EDITABLE Desktop: Stagger between consecutive digits in ms
const ODOMETER_DIGIT_STAGGER_MOBILE = 140;            // EDITABLE Mobile: Stagger between consecutive digits in ms
const ODOMETER_STARTUP_DELAY_DESKTOP = 1350;          // EDITABLE Desktop: Delay in ms before initial roll (waits for startup loader to finish fading)
const ODOMETER_STARTUP_DELAY_MOBILE = 1350;           // EDITABLE Mobile: Delay in ms before initial roll (waits for startup loader to finish fading)
const ODOMETER_EASING_DESKTOP = 'cubic-bezier(0.35, 0.05, 0.25, 1)'; // EDITABLE Desktop: Smooth mechanical roll easing
const ODOMETER_EASING_MOBILE = 'cubic-bezier(0.35, 0.05, 0.25, 1)';  // EDITABLE Mobile: Smooth mechanical roll easing
const ODOMETER_ONE_MARGIN_LEFT_DESKTOP = '-0.44vw';   // EDITABLE Desktop: Left margin adjustment for digit 1 to tighten kerning
const ODOMETER_ONE_MARGIN_LEFT_MOBILE = '-0.80vw';    // EDITABLE Mobile: Left margin adjustment for digit 1 to tighten kerning
const ODOMETER_ONE_MARGIN_RIGHT_DESKTOP = '-0.44vw';  // EDITABLE Desktop: Right margin adjustment for digit 1 to tighten kerning
const ODOMETER_ONE_MARGIN_RIGHT_MOBILE = '-0.80vw';   // EDITABLE Mobile: Right margin adjustment for digit 1 to tighten kerning
const ODOMETER_SLASH_MARGIN_DESKTOP = '-0.20vw';      // EDITABLE Desktop: Dual-mode slash '/' left & right margins
const ODOMETER_SLASH_MARGIN_MOBILE = '-0.20vw';       // EDITABLE Mobile: Dual-mode slash '/' left & right margins

export function applyOdometerConfig() {
  const isMobile = window.innerWidth <= 767;
  const root = document.documentElement;
  root.style.setProperty('--odometer-easing', isMobile ? ODOMETER_EASING_MOBILE : ODOMETER_EASING_DESKTOP);
  root.style.setProperty('--odometer-one-margin-left', isMobile ? ODOMETER_ONE_MARGIN_LEFT_MOBILE : ODOMETER_ONE_MARGIN_LEFT_DESKTOP);
  root.style.setProperty('--odometer-one-margin-right', isMobile ? ODOMETER_ONE_MARGIN_RIGHT_MOBILE : ODOMETER_ONE_MARGIN_RIGHT_DESKTOP);
  root.style.setProperty('--odometer-slash-margin', isMobile ? ODOMETER_SLASH_MARGIN_MOBILE : ODOMETER_SLASH_MARGIN_DESKTOP);
}

let odometerStartupRevealed = false;
let isOdometerSpinning = false;
const ODOMETER_CYCLE_HTML = '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>';
const ODOMETER_FULL_STRIP_HTML = ODOMETER_CYCLE_HTML + ODOMETER_CYCLE_HTML + ODOMETER_CYCLE_HTML;
const ODOMETER_TOTAL_SPANS = 30;

// Roll a single strip from current digit to target digit using shortest path (bidirectional)
function rollDigitStrip(strip, targetDigit, isFullSpin = false, delayMs = 0) {
  if (!strip) return;
  const isMobile = window.innerWidth <= 767;
  const stepDuration = isMobile ? ODOMETER_STEP_DURATION_MOBILE : ODOMETER_STEP_DURATION_DESKTOP;
  const minDuration = isMobile ? ODOMETER_MIN_DURATION_MOBILE : ODOMETER_MIN_DURATION_DESKTOP;
  const easing = isMobile ? ODOMETER_EASING_MOBILE : ODOMETER_EASING_DESKTOP;

  const currentDigitIndex = parseInt(strip.getAttribute('data-digit') || '10', 10);
  const currentVal = currentDigitIndex % 10;
  const targetVal = targetDigit % 10;
  let steps = 0;

  if (isFullSpin) {
    steps = 10;
  } else {
    const upSteps = (targetVal - currentVal + 10) % 10;
    const downSteps = (currentVal - targetVal + 10) % 10;
    
    // Roll in the direction of the shortest path. If tie, prefer up.
    if (upSteps <= downSteps) {
      steps = upSteps;
    } else {
      steps = -downSteps;
    }
  }

  if (steps === 0) {
    strip.setAttribute('data-target-digit', targetVal);
    return;
  }

  const durationMs = Math.max(minDuration, Math.abs(steps) * stepDuration);
  const targetIndex = currentDigitIndex + steps;

  setTimeout(() => {
    strip.style.transition = `transform ${durationMs / 1000}s ${easing}`;
    void strip.offsetWidth; // Force reflow to guarantee browser registers transition before setting transform!
    strip.style.transform = `translateY(-${(targetIndex / ODOMETER_TOTAL_SPANS) * 100}%)`;
    strip.setAttribute('data-target-digit', targetVal);

    setTimeout(() => {
      // Silently normalize back to Cycle 1 (the middle cycle) so it has room to roll backwards next time
      const normalizedIndex = 10 + targetVal;
      strip.style.transition = 'none';
      strip.style.transform = `translateY(-${(normalizedIndex / ODOMETER_TOTAL_SPANS) * 100}%)`;
      strip.setAttribute('data-digit', normalizedIndex);
      void strip.offsetHeight; // Force reflow
    }, durationMs + 25);
  }, delayMs);
}

// Roll all digits in a container (sequential forward roll)
function rollOdometerContainer(container, isFullSpin = false) {
  if (!container) return;
  const digitWrappers = Array.from(container.querySelectorAll('.odometer-digit'));
  if (!digitWrappers || digitWrappers.length === 0) return;

  const isMobile = window.innerWidth <= 767;
  const staggerMs = isMobile ? ODOMETER_DIGIT_STAGGER_MOBILE : ODOMETER_DIGIT_STAGGER_DESKTOP;

  digitWrappers.forEach((wrapper, colIndex) => {
    const strip = wrapper.querySelector('.odometer-strip');
    if (!strip) return;
    const targetDigit = parseInt(strip.getAttribute('data-target-digit') || strip.getAttribute('data-digit') || '0', 10);
    rollDigitStrip(strip, targetDigit, isFullSpin, colIndex * staggerMs);
  });
}

export function triggerOdometerStartupReveal() {
  if (odometerStartupRevealed) return;
  odometerStartupRevealed = true;

  const isMobile = window.innerWidth <= 767;
  const startupDelay = isMobile ? ODOMETER_STARTUP_DELAY_MOBILE : ODOMETER_STARTUP_DELAY_DESKTOP;

  setTimeout(() => {
    const containers = document.querySelectorAll('.odometer-number');
    containers.forEach(container => {
      rollOdometerContainer(container, false);
    });
  }, startupDelay);
}

export function triggerOdometerSpin(container) {
  if (!container || isOdometerSpinning) return;
  isOdometerSpinning = true;
  rollOdometerContainer(container, true);
  const isMobile = window.innerWidth <= 767;
  const stepDuration = isMobile ? ODOMETER_STEP_DURATION_MOBILE : ODOMETER_STEP_DURATION_DESKTOP;
  const spinDuration = (10 * stepDuration) + 600;
  setTimeout(() => {
    isOdometerSpinning = false;
  }, spinDuration);
}

function createOdometerDigit(digit) {
  const digitEl = document.createElement('span');
  digitEl.className = 'odometer-digit';
  const initialIndex = 10;
  digitEl.innerHTML = `<span class="odometer-strip" style="transform: translateY(-${(initialIndex / ODOMETER_TOTAL_SPANS) * 100}%);" data-digit="${initialIndex}" data-target-digit="${digit}">` +
                      ODOMETER_FULL_STRIP_HTML +
                      `</span>`;
  return digitEl;
}

function createOdometerStatic(char) {
  const staticEl = document.createElement('span');
  staticEl.className = 'odometer-static';
  if (char === '°') {
    staticEl.classList.add('odometer-degree');
  } else if (char === '/') {
    staticEl.classList.add('odometer-slash');
  }
  if (char === ' ' || char === '\u00A0') {
    staticEl.innerHTML = '&nbsp;';
    staticEl.style.whiteSpace = 'pre';
  } else {
    staticEl.textContent = char;
  }
  return staticEl;
}

// Helper function to dynamically update odometer numbers with smooth sequential forward roll
export function updateOdometer(container, newStr) {
  if (!container) return;
  
  if (!container.classList.contains('odometer-number')) {
    container.classList.add('odometer-number');
  }
  
  const chars = Array.from(newStr);
  let anyDigitChanged = false;
  
  // Reconcile children to match chars length and types
  while (container.children.length > chars.length) {
    container.removeChild(container.lastElementChild);
    anyDigitChanged = true;
  }
  
  chars.forEach((char, i) => {
    const isDigit = char >= '0' && char <= '9';
    let child = container.children[i];
    
    // If child doesn't exist or has mismatched type (digit vs static), replace or append
    if (!child || (isDigit !== child.classList.contains('odometer-digit'))) {
      const newChild = isDigit
        ? createOdometerDigit(parseInt(char, 10))
        : createOdometerStatic(char);
        
      if (child) {
        container.replaceChild(newChild, child);
      } else {
        container.appendChild(newChild);
      }
      child = newChild;
      if (isDigit) anyDigitChanged = true;
    }
    
    // If it's a digit element, check if target changed
    if (isDigit) {
      const digit = parseInt(char, 10);
      const strip = child.querySelector('.odometer-strip');
      if (strip) {
        const oldTarget = parseInt(strip.getAttribute('data-target-digit') || strip.getAttribute('data-digit') || '0', 10);
        if (oldTarget !== digit) {
          anyDigitChanged = true;
        }
        strip.setAttribute('data-target-digit', digit);
      }
    } else {
      // Static character update
      if (char === ' ' || char === '\u00A0') {
        child.innerHTML = '&nbsp;';
        child.style.whiteSpace = 'pre';
      } else if (child.textContent !== char) {
        child.textContent = char;
      }
      if (char === '°') {
        child.classList.add('odometer-degree');
      } else {
        child.classList.remove('odometer-degree');
      }
      if (char === '/') {
        child.classList.add('odometer-slash');
      } else {
        child.classList.remove('odometer-slash');
      }
    }
  });
  
  // Apply digit "1" kerning margins
  const children = Array.from(container.children);
  children.forEach((child, i) => {
    let isOne = false;
    if (child.classList.contains('odometer-digit')) {
      const strip = child.querySelector('.odometer-strip');
      if (strip) {
        const digitVal = strip.getAttribute('data-digit') || strip.getAttribute('data-target-digit');
        isOne = (digitVal === '1');
      }
    } else {
      isOne = (child.textContent === '1');
    }

    if (isOne) {
      if (i > 0) {
        child.style.marginLeft = 'var(--odometer-one-margin-left, -0.44vw)';
      } else {
        child.style.marginLeft = '';
      }
      if (i < children.length - 1) {
        child.style.marginRight = 'var(--odometer-one-margin-right, -0.44vw)';
      } else {
        child.style.marginRight = '';
      }
    } else {
      child.style.marginLeft = '';
      child.style.marginRight = '';
    }
  });

  // If startup already revealed and digits changed, trigger the sequential mechanical roll!
  if (odometerStartupRevealed && anyDigitChanged) {
    rollOdometerContainer(container, false);
  }
}
