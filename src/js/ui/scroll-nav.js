// =============================================================================
// ui/scroll-nav.js
// Scroll-to-top / scroll-to-bottom navigation buttons.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// ==========================================================================
// ==========================================================================
// --- Floating Sticky Scroll Navigation Button (JCV Config & Implementation) ---
// --- Merged Go-To-Top & Go-To-Bottom Single Button at Bottom Right (D & M) ---
// ==========================================================================
const SCROLL_NAV_BUTTON_ENABLED = true;                     // EDITABLE: Master toggle to enable/disable scroll nav button

// EDITABLE: Distance from viewport bottom in 'vw' (JCV Y-position for Desktop & Mobile)
const SCROLL_NAV_BOTTOM_DESKTOP = '2.0vw';                 // EDITABLE Desktop (D): Distance from viewport bottom in vw
const SCROLL_NAV_BOTTOM_MOBILE  = '4.5vw';                 // EDITABLE Mobile (M): Distance from viewport bottom in vw

// EDITABLE: Distance from viewport right edge in 'vw' (JCV X-position for Desktop & Mobile)
const SCROLL_NAV_RIGHT_DESKTOP  = '2.5vw';                 // EDITABLE Desktop (D): Distance from viewport right edge in vw
const SCROLL_NAV_RIGHT_MOBILE   = '5.0vw';                 // EDITABLE Mobile (M): Distance from viewport right edge in vw

// EDITABLE: Direction Flip Mode:
// 'threshold': Shows DOWN arrow (↓) when near top; flips to UP arrow (↑) once scrolled down past threshold px.
// 'midpoint': Shows DOWN arrow (↓) in top 50% of page; flips to UP arrow (↑) in bottom 50% of page.
const SCROLL_NAV_FLIP_MODE = 'threshold';                  // EDITABLE: 'threshold' (default) or 'midpoint'
const SCROLL_NAV_MIDPOINT_RATIO = 0.5;                     // EDITABLE: Page scroll ratio for midpoint mode (0.5 = 50%)

// EDITABLE: "FLIPS WHEN" scroll distance (in px) before arrow flips to UP (Go to top)
const SCROLL_NAV_FLIP_WHEN_DESKTOP = 350;                  // EDITABLE Desktop (D): Pixels scrolled down before arrow flips to UP
const SCROLL_NAV_FLIP_WHEN_MOBILE  = 280;                  // EDITABLE Mobile (M): Pixels scrolled down before arrow flips to UP (20% sooner than Desktop 350px)

// EDITABLE: Scroll Target Element & Offsets for DOWN Arrow (JCV Desktop & Mobile)
// When the DOWN arrow is clicked, the page scrolls directly so the five timezone clocks align with the top of the window.
const SCROLL_NAV_DOWN_TARGET_ID       = 'bottom';                   // EDITABLE: 'bottom' (scroll all the way to bottom where spaceship rests) or an element ID (e.g. 'world-clocks-row-wrapper')
const SCROLL_NAV_DOWN_OFFSET_DESKTOP  = '0vw';                      // EDITABLE Desktop (D): Space between top of window and clocks (e.g. '0vw' flush at top, '1vw' pushed down, '-1vw' higher)
const SCROLL_NAV_DOWN_OFFSET_MOBILE   = '0vw';                      // EDITABLE Mobile (M): Space between top of window and clocks (e.g. '0vw' flush at top, '2vw' pushed down, '-2vw' higher)
const SCROLL_NAV_UP_TARGET_Y          = 0;                          // EDITABLE: Target scroll position for UP arrow (0 = top of page)

// Compatibility aliases for threshold/appear constants
const SCROLL_TOP_APPEARS_WHEN_DESKTOP = SCROLL_NAV_FLIP_WHEN_DESKTOP;
const SCROLL_TOP_APPEARS_WHEN_MOBILE  = SCROLL_NAV_FLIP_WHEN_MOBILE;
const SCROLL_TOP_APPEARS_WHEN_PX_DESKTOP = SCROLL_NAV_FLIP_WHEN_DESKTOP;
const SCROLL_TOP_APPEARS_WHEN_PX_MOBILE  = SCROLL_NAV_FLIP_WHEN_MOBILE;
const SCROLL_TOP_THRESHOLD_PX_DESKTOP    = SCROLL_NAV_FLIP_WHEN_DESKTOP;
const SCROLL_TOP_THRESHOLD_PX_MOBILE     = SCROLL_NAV_FLIP_WHEN_MOBILE;
const SCROLL_BOTTOM_DISAPPEARS_WHEN_DESKTOP = SCROLL_NAV_FLIP_WHEN_DESKTOP;
const SCROLL_BOTTOM_DISAPPEARS_WHEN_MOBILE  = SCROLL_NAV_FLIP_WHEN_MOBILE;
const SCROLL_BOTTOM_DISAPPEARS_WHEN_PX_DESKTOP = SCROLL_NAV_FLIP_WHEN_DESKTOP;
const SCROLL_BOTTOM_DISAPPEARS_WHEN_PX_MOBILE  = SCROLL_NAV_FLIP_WHEN_MOBILE;

// Compatibility aliases for distance constants
const SCROLL_TOP_BOTTOM_DESKTOP = SCROLL_NAV_BOTTOM_DESKTOP;
const SCROLL_TOP_BOTTOM_MOBILE  = SCROLL_NAV_BOTTOM_MOBILE;
const SCROLL_TOP_RIGHT_DESKTOP  = SCROLL_NAV_RIGHT_DESKTOP;
const SCROLL_TOP_RIGHT_MOBILE   = SCROLL_NAV_RIGHT_MOBILE;
const SCROLL_BOTTOM_TOP_DESKTOP = SCROLL_NAV_BOTTOM_DESKTOP;
const SCROLL_BOTTOM_TOP_MOBILE  = SCROLL_NAV_BOTTOM_MOBILE;
const SCROLL_BOTTOM_RIGHT_DESKTOP = SCROLL_NAV_RIGHT_DESKTOP;
const SCROLL_BOTTOM_RIGHT_MOBILE  = SCROLL_NAV_RIGHT_MOBILE;
const SCROLL_TOP_BUTTON_ENABLED   = SCROLL_NAV_BUTTON_ENABLED;
const SCROLL_BOTTOM_BUTTON_ENABLED = SCROLL_NAV_BUTTON_ENABLED;
const SCROLL_NAV_BUTTONS_ENABLED = SCROLL_NAV_BUTTON_ENABLED;

// EDITABLE: Dimensions & Strokes (from movie app)
const SCROLL_NAV_SIZE_DESKTOP         = '3.2vw';           // EDITABLE Desktop (D): Button diameter
const SCROLL_NAV_SIZE_MOBILE          = '11.0vw';          // EDITABLE Mobile (M): Button diameter
const SCROLL_NAV_ICON_SIZE_DESKTOP    = '1.3vw';           // EDITABLE Desktop (D): Arrow icon font-size
const SCROLL_NAV_ICON_SIZE_MOBILE     = '4.5vw';           // EDITABLE Mobile (M): Arrow icon font-size
const SCROLL_NAV_BORDER_WIDTH_DESKTOP = '0.35vw';          // EDITABLE Desktop (D): Ring border thickness
const SCROLL_NAV_BORDER_WIDTH_MOBILE  = '1.1vw';           // EDITABLE Mobile (M): Ring border thickness
const SCROLL_NAV_ARROW_STROKE_DESKTOP = '0.04vw';          // EDITABLE Desktop (D): Arrow stroke thickness
const SCROLL_NAV_ARROW_STROKE_MOBILE  = '0.12vw';          // EDITABLE Mobile (M): Arrow stroke thickness

// EDITABLE: Colors (The Red from movie app)
const SCROLL_NAV_COLOR              = 'red';               // EDITABLE: Arrow color
const SCROLL_NAV_STROKE_COLOR       = 'red';               // EDITABLE: Ring border color
const SCROLL_NAV_HOVER_COLOR        = '#ff3333';           // EDITABLE: Hover arrow color
const SCROLL_NAV_HOVER_STROKE_COLOR = '#ff3333';           // EDITABLE: Hover ring border color

const SCROLL_NAV_BG            = 'rgba(0, 0, 0, 0.45)';    // EDITABLE: Button background color
const SCROLL_NAV_HOVER_BG      = 'rgba(0, 0, 0, 0.75)';    // EDITABLE: Button background color on hover
const SCROLL_NAV_OPACITY       = '0.9';                    // EDITABLE: Normal resting opacity when visible
const SCROLL_NAV_HOVER_OPACITY = '1.0';                    // EDITABLE: Hover opacity
const SCROLL_NAV_HOVER_SCALE   = '1.08';                   // EDITABLE: Hover scale
const SCROLL_NAV_Z_INDEX       = '9000';                   // EDITABLE: z-index layer

// Helper to parse offset values in vw, vh, px, or raw numbers
function parseScrollNavOffset(offsetVal) {
  if (typeof offsetVal === 'number') return offsetVal;
  if (typeof offsetVal === 'string') {
    const trimmed = offsetVal.trim();
    if (trimmed.endsWith('vw')) {
      return (parseFloat(trimmed) || 0) * (window.innerWidth / 100);
    }
    if (trimmed.endsWith('vh')) {
      return (parseFloat(trimmed) || 0) * (window.innerHeight / 100);
    }
    if (trimmed.endsWith('px')) {
      return parseFloat(trimmed) || 0;
    }
    const num = parseFloat(trimmed);
    return isNaN(num) ? 0 : num;
  }
  return 0;
}

function applyScrollNavConfig() {
  const isMobile = window.innerWidth <= 767;

  // Y position from bottom (vw)
  document.documentElement.style.setProperty('--scroll-nav-bottom-desktop', SCROLL_NAV_BOTTOM_DESKTOP);
  document.documentElement.style.setProperty('--scroll-nav-bottom-mobile', SCROLL_NAV_BOTTOM_MOBILE);
  document.documentElement.style.setProperty('--scroll-nav-bottom', isMobile ? SCROLL_NAV_BOTTOM_MOBILE : SCROLL_NAV_BOTTOM_DESKTOP);

  // X position from right (vw)
  document.documentElement.style.setProperty('--scroll-nav-right-desktop', SCROLL_NAV_RIGHT_DESKTOP);
  document.documentElement.style.setProperty('--scroll-nav-right-mobile', SCROLL_NAV_RIGHT_MOBILE);
  document.documentElement.style.setProperty('--scroll-nav-right', isMobile ? SCROLL_NAV_RIGHT_MOBILE : SCROLL_NAV_RIGHT_DESKTOP);

  // Size / diameter (vw)
  document.documentElement.style.setProperty('--scroll-nav-size-desktop', SCROLL_NAV_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--scroll-nav-size-mobile', SCROLL_NAV_SIZE_MOBILE);
  document.documentElement.style.setProperty('--scroll-nav-size', isMobile ? SCROLL_NAV_SIZE_MOBILE : SCROLL_NAV_SIZE_DESKTOP);

  // Icon size (vw)
  document.documentElement.style.setProperty('--scroll-nav-icon-size-desktop', SCROLL_NAV_ICON_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--scroll-nav-icon-size-mobile', SCROLL_NAV_ICON_SIZE_MOBILE);
  document.documentElement.style.setProperty('--scroll-nav-icon-size', isMobile ? SCROLL_NAV_ICON_SIZE_MOBILE : SCROLL_NAV_ICON_SIZE_DESKTOP);

  // Border width (vw)
  document.documentElement.style.setProperty('--scroll-nav-border-width-desktop', SCROLL_NAV_BORDER_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--scroll-nav-border-width-mobile', SCROLL_NAV_BORDER_WIDTH_MOBILE);
  document.documentElement.style.setProperty('--scroll-nav-border-width', isMobile ? SCROLL_NAV_BORDER_WIDTH_MOBILE : SCROLL_NAV_BORDER_WIDTH_DESKTOP);

  // Arrow stroke width (vw)
  document.documentElement.style.setProperty('--scroll-nav-arrow-stroke-desktop', SCROLL_NAV_ARROW_STROKE_DESKTOP);
  document.documentElement.style.setProperty('--scroll-nav-arrow-stroke-mobile', SCROLL_NAV_ARROW_STROKE_MOBILE);
  document.documentElement.style.setProperty('--scroll-nav-arrow-stroke-width', isMobile ? SCROLL_NAV_ARROW_STROKE_MOBILE : SCROLL_NAV_ARROW_STROKE_DESKTOP);

  // Colors and visual styling
  document.documentElement.style.setProperty('--scroll-nav-color', SCROLL_NAV_COLOR);
  document.documentElement.style.setProperty('--scroll-nav-stroke-color', SCROLL_NAV_STROKE_COLOR);
  document.documentElement.style.setProperty('--scroll-nav-hover-color', SCROLL_NAV_HOVER_COLOR);
  document.documentElement.style.setProperty('--scroll-nav-hover-stroke-color', SCROLL_NAV_HOVER_STROKE_COLOR);

  document.documentElement.style.setProperty('--scroll-nav-bg', SCROLL_NAV_BG);
  document.documentElement.style.setProperty('--scroll-nav-hover-bg', SCROLL_NAV_HOVER_BG);
  document.documentElement.style.setProperty('--scroll-nav-opacity', SCROLL_NAV_OPACITY);
  document.documentElement.style.setProperty('--scroll-nav-hover-opacity', SCROLL_NAV_HOVER_OPACITY);
  document.documentElement.style.setProperty('--scroll-nav-hover-scale', SCROLL_NAV_HOVER_SCALE);
  document.documentElement.style.setProperty('--scroll-nav-z-index', SCROLL_NAV_Z_INDEX);

  // DOWN navigation scroll destination top offset
  document.documentElement.style.setProperty('--scroll-nav-down-offset-desktop', String(SCROLL_NAV_DOWN_OFFSET_DESKTOP));
  document.documentElement.style.setProperty('--scroll-nav-down-offset-mobile', String(SCROLL_NAV_DOWN_OFFSET_MOBILE));
  document.documentElement.style.setProperty('--scroll-nav-down-offset', String(isMobile ? SCROLL_NAV_DOWN_OFFSET_MOBILE : SCROLL_NAV_DOWN_OFFSET_DESKTOP));

  // Backward compatibility CSS variables for existing selectors
  document.documentElement.style.setProperty('--scroll-top-bottom', isMobile ? SCROLL_NAV_BOTTOM_MOBILE : SCROLL_NAV_BOTTOM_DESKTOP);
  document.documentElement.style.setProperty('--scroll-top-right', isMobile ? SCROLL_NAV_RIGHT_MOBILE : SCROLL_NAV_RIGHT_DESKTOP);
  document.documentElement.style.setProperty('--scroll-top-size', isMobile ? SCROLL_NAV_SIZE_MOBILE : SCROLL_NAV_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--scroll-top-btn-border-width', isMobile ? SCROLL_NAV_BORDER_WIDTH_MOBILE : SCROLL_NAV_BORDER_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--scroll-top-icon-size', isMobile ? SCROLL_NAV_ICON_SIZE_MOBILE : SCROLL_NAV_ICON_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--scroll-top-arrow-stroke-width', isMobile ? SCROLL_NAV_ARROW_STROKE_MOBILE : SCROLL_NAV_ARROW_STROKE_DESKTOP);
}

// Compatibility aliases for callers across weather.js
export function applyScrollTopButtonConfig() {
  applyScrollNavConfig();
}
function applyScrollBottomButtonConfig() {
  applyScrollNavConfig();
}

let scrollNavInitialized = false;

function initScrollNavButton() {
  if (!SCROLL_NAV_BUTTON_ENABLED) return;

  // Clean up any cluster or duplicate buttons
  const cluster = document.getElementById('scroll-nav-cluster');
  if (cluster) cluster.remove();
  const oldStandaloneBottom = document.getElementById('scroll-to-bottom-btn');
  if (oldStandaloneBottom) oldStandaloneBottom.remove();

  let btn = document.getElementById('scroll-to-top-btn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'scroll-to-top-btn';
    btn.className = 'scroll-to-top-btn scroll-nav-btn is-visible mode-bottom';
    btn.setAttribute('type', 'button');
    btn.setAttribute('aria-label', SCROLL_NAV_DOWN_TARGET_ID === 'bottom' ? 'Scroll to bottom' : 'Scroll to timezone clocks');
    btn.innerHTML = `<i class="fa-solid fa-arrow-down" aria-hidden="true"></i>`;

    let lastNavActionTime = 0;
    const handleNavAction = (e) => {
      if (e) {
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
      }
      const now = Date.now();
      if (now - lastNavActionTime < 400) return; // Prevent double-trigger from touchend + synthetic click
      lastNavActionTime = now;

      if (btn.classList.contains('mode-top')) {
        window.scrollTo({
          top: SCROLL_NAV_UP_TARGET_Y,
          behavior: 'smooth'
        });
      } else {
        // DOWN arrow pressed: Scroll all the way to the bottom (where the spaceship rests), or to target element ID if configured
        const scrollToPageBottom = !SCROLL_NAV_DOWN_TARGET_ID || SCROLL_NAV_DOWN_TARGET_ID === 'bottom';
        const targetElement = scrollToPageBottom ? null : document.getElementById(SCROLL_NAV_DOWN_TARGET_ID);
        const isMobile = window.innerWidth <= 767;
        const offsetRaw = isMobile ? SCROLL_NAV_DOWN_OFFSET_MOBILE : SCROLL_NAV_DOWN_OFFSET_DESKTOP;
        const offsetPx = parseScrollNavOffset(offsetRaw);

        const totalHeight = Math.max(
          document.documentElement.scrollHeight || 0,
          document.body.scrollHeight || 0
        );
        const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
        const maxScroll = Math.max(0, totalHeight - viewportHeight);

        if (targetElement) {
          const currentScroll = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
          const rect = targetElement.getBoundingClientRect();
          const targetY = Math.max(0, Math.min(currentScroll + rect.top - offsetPx, maxScroll));

          window.scrollTo({
            top: targetY,
            behavior: 'smooth'
          });
        } else {
          window.scrollTo({
            top: maxScroll,
            behavior: 'smooth'
          });
        }
      }

      // Active polling during and after smooth scroll (mobile Safari throttles scroll events during programmatic scroll)
      [100, 250, 450, 700, 1000, 1400, 1900].forEach(ms => setTimeout(updateNavState, ms));
    };

    btn.addEventListener('click', handleNavAction);
    btn.addEventListener('touchend', handleNavAction, { passive: false });

    document.body.appendChild(btn);
  }

  applyScrollNavConfig();

  const updateNavState = () => {
    const currentBtn = document.getElementById('scroll-to-top-btn');
    if (!currentBtn) return;

    const isMobile = window.innerWidth <= 767;
    const scrollPosition = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 1;
    const totalHeight = Math.max(document.documentElement.scrollHeight || 0, document.body.scrollHeight || 0);
    const maxScroll = Math.max(0, totalHeight - viewportHeight);

    // Check configured target element position for flip state (none when targeting page bottom)
    const scrollToPageBottom = !SCROLL_NAV_DOWN_TARGET_ID || SCROLL_NAV_DOWN_TARGET_ID === 'bottom';
    const targetElement = scrollToPageBottom ? null : document.getElementById(SCROLL_NAV_DOWN_TARGET_ID);
    let targetClockY = 0;
    if (targetElement) {
      const rect = targetElement.getBoundingClientRect();
      targetClockY = Math.max(0, scrollPosition + rect.top);
    }

    let isGoToTop = false;
    if (maxScroll > 0 && scrollPosition >= (maxScroll - 60)) {
      // At or near the bottom of the page -> Always flip to UP arrow (Go to top)
      isGoToTop = true;
    } else if (scrollPosition <= 50) {
      // At or near the top of the page -> Always flip to DOWN arrow
      isGoToTop = false;
    } else if (targetClockY > 0 && scrollPosition >= (targetClockY - 40)) {
      // At or past the five timezone clocks -> Always flip to UP arrow (Go to top)
      isGoToTop = true;
    } else if (SCROLL_NAV_FLIP_MODE === 'midpoint') {
      const midpointBase = targetClockY > 0 ? targetClockY : maxScroll;
      isGoToTop = scrollPosition >= midpointBase * SCROLL_NAV_MIDPOINT_RATIO;
    } else {
      const mobileThreshold = Math.min(SCROLL_NAV_FLIP_WHEN_MOBILE, Math.max(120, maxScroll * 0.35));
      const threshold = isMobile ? mobileThreshold : SCROLL_NAV_FLIP_WHEN_DESKTOP;
      isGoToTop = scrollPosition > threshold;
    }

    if (isGoToTop) {
      if (!currentBtn.classList.contains('mode-top')) {
        currentBtn.classList.remove('mode-bottom');
        currentBtn.classList.add('mode-top');
        currentBtn.setAttribute('aria-label', 'Back to top');
        currentBtn.innerHTML = `<i class="fa-solid fa-arrow-up" aria-hidden="true"></i>`;
      }
    } else {
      if (!currentBtn.classList.contains('mode-bottom')) {
        currentBtn.classList.remove('mode-top');
        currentBtn.classList.add('mode-bottom');
        currentBtn.setAttribute('aria-label', scrollToPageBottom ? 'Scroll to bottom' : 'Scroll to timezone clocks');
        currentBtn.innerHTML = `<i class="fa-solid fa-arrow-down" aria-hidden="true"></i>`;
      }
    }

    currentBtn.classList.add('is-visible');
  };

  if (!scrollNavInitialized) {
    scrollNavInitialized = true;
    window.addEventListener('scroll', updateNavState, { passive: true });
    window.addEventListener('resize', () => {
      applyScrollNavConfig();
      updateNavState();
    }, { passive: true });
  }

  updateNavState();
  [100, 300, 800, 1500, 2500].forEach(ms => setTimeout(updateNavState, ms));
}

// Compatibility aliases
function initScrollNavCluster() {
  initScrollNavButton();
}
export function initScrollToTopButton() {
  initScrollNavButton();
}
export function initScrollToBottomButton() {
  initScrollNavButton();
}

applyScrollNavConfig();
initScrollNavButton();
