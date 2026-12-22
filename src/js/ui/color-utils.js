// =============================================================================
// ui/color-utils.js
// HSL color helpers and animated temperature gradient.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { tempToColor } from './temp-colors.js';

/* --- Animated background helpers (subtle, complementary pair) ---
  - Derives two soft background colors from the temp color (HSL) and sets
    the CSS custom property `--gradient` which `body.animated-gradient::before`
    already consumes.
  - Defaults: complementary pair, subtle saturation/lightness, low hue variance.
  - Keep this small and easy to tweak.
*/

export function parseHslString(hsl) {
  if (!hsl || typeof hsl !== 'string') return null;
  const m = hsl.match(/hsl\(\s*([\d\.]+)\s*,\s*([\d\.]+)%\s*,\s*([\d\.]+)%\s*\)/i);
  if (!m) return null;
  return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])];
}

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

export function deriveComplementaryPairFromHsl(h, s, l, opts = {}) {
  // opts: {variance: number, soften: number, alpha: number, lightDelta: number}
  // Produce a pair that is clearly related to the complementary hue, but with
  // slightly more perceptible difference: wider hue variance by default and a
  // small lightness delta so the two colors read as a pair yet remain subtle.
  const variance = (typeof opts.variance === 'number') ? opts.variance : 72; // larger hue spread (degrees)
  const soften = (typeof opts.soften === 'number') ? opts.soften : 0.6; // reduce saturation for backgrounds
  const alpha = (typeof opts.alpha === 'number') ? opts.alpha : 1;
  const lightDelta = (typeof opts.lightDelta === 'number') ? opts.lightDelta : 0.92; // make second slightly darker

  h = ((h % 360) + 360) % 360;
  const comp = (h + 180) % 360; // complementary hue

  // Both hues are variations around the complementary hue
  const h1 = (comp - variance / 2 + 360) % 360;
  const h2 = (comp + variance / 2) % 360;

  // Use similar saturation but allow second color to be a touch darker
  const sCommon = clamp(s * soften, 6, 78);
  const lCommon = clamp(l * 1.08, 34, 92);
  const l2 = clamp(lCommon * lightDelta, 28, 92);

  const c1 = `hsla(${h1.toFixed(1)}, ${sCommon.toFixed(1)}%, ${lCommon.toFixed(1)}%, ${alpha})`;
  const c2 = `hsla(${h2.toFixed(1)}, ${sCommon.toFixed(1)}%, ${l2.toFixed(1)}%, ${alpha})`;
  return [c1, c2];
}

// Derive a pair of darker variations based on the source HSL (same hue family)
// opts: { darken1, darken2, soften, alpha, hueShift }
export function deriveDarkerPairFromHsl(h, s, l, opts = {}) {
  // make defaults much darker: lower multiplicative factors produce darker shades
  // Make defaults much darker and increase contrast between the two shades.
  // darken1 (lighter of the pair) and darken2 (darker of the pair) are multiplicative
  // factors applied to the source lightness. Smaller values -> darker colors.
  // Increase contrast defaults: slightly darker lighter-shade, much darker darker-shade,
  // keep saturation high, and widen hue shift for stronger separation.
  const darken1 = (typeof opts.darken1 === 'number') ? opts.darken1 : 0.38;
  const darken2 = (typeof opts.darken2 === 'number') ? opts.darken2 : 0.08;
  // keep saturation near original to preserve vividness
  const soften = (typeof opts.soften === 'number') ? opts.soften : 1.0;
  const alpha = (typeof opts.alpha === 'number') ? opts.alpha : 1;

  // Use a random hue in the red-purple-blue range (240 to 370 modulo 360)
  // Spans from Blue (240) -> Violet -> Magenta -> Red -> Red-Orange (10)
  const minHue = 240;
  const maxHue = 370;
  const randomHue = (minHue + Math.floor(Math.random() * (maxHue - minHue + 1))) % 360;

  // allow boosting saturation for the background shades
  const saturate = (typeof opts.saturate === 'number') ? opts.saturate : 1.25; // 25% more saturation by default
  const sCommon = clamp(s * soften * saturate, 6, 100);
  // Compute initial lightness values
  let l1 = clamp(l * darken1, 5, 92);
  let l2 = clamp(l * darken2, 5, 92);
  // Enforce a minimum lightness delta so the two shades are perceptually distinct
  const minDelta = (typeof opts.minDelta === 'number') ? opts.minDelta : 18; // percentage points
  if (Math.abs(l1 - l2) < minDelta) {
    // Ensure l1 is the lighter of the pair; if not, swap
    if (l1 < l2) {
      const tmp = l1; l1 = l2; l2 = tmp;
    }
    // Lower l2 to guarantee separation while keeping within bounds
    l2 = clamp(l1 - minDelta, 5, 92);
  }

  const c1 = `hsla(${randomHue.toFixed(1)}, ${sCommon.toFixed(1)}%, ${l1.toFixed(1)}%, ${alpha})`;
  const c2 = `hsla(${randomHue.toFixed(1)}, ${sCommon.toFixed(1)}%, ${l2.toFixed(1)}%, ${alpha})`;
  
  console.log(`🎨 Background Gradient: Hue=${randomHue}° | Color1=${c1} | Color2=${c2}`);
  
  return [c1, c2];
}

// Compute a midpoint HSL color between two hsla(...) strings.
export function midpointHslColor(c1, c2) {
  const p1 = parseHslString(c1);
  const p2 = parseHslString(c2);
  if (!p1 && !p2) return null;
  if (!p1) return c2;
  if (!p2) return c1;
  let [h1, s1, l1] = p1;
  let [h2, s2, l2] = p2;
  // Interpolate hue on the shortest path around the circle
  let dh = h2 - h1;
  if (Math.abs(dh) > 180) {
    if (dh > 0) h1 += 360;
    else h2 += 360;
  }
  const hMid = ((h1 + h2) / 2) % 360;
  const sMid = (s1 + s2) / 2;
  const lMid = (l1 + l2) / 2;
  return `hsl(${hMid.toFixed(1)}, ${sMid.toFixed(1)}%, ${lMid.toFixed(1)}%)`;
}

export function setAnimatedGradientFromTemp(temp, opts = {}) {
  // opts: {type: 'linear'|'conic', variance, soften, alpha}
  // Default to linear subtle gradient (user requested linear)
  const type = opts.type || 'linear';
  const alpha = (typeof opts.alpha === 'number') ? opts.alpha : 1;
  // ensure we have a color
  const base = (typeof temp === 'number') ? tempToColor(temp) : null;
  let cols = null;
  if (base) {
    const parsed = parseHslString(base);
    if (parsed) {
      // By default derive two darker shades of the temp color (easily configurable via opts)
      cols = deriveDarkerPairFromHsl(parsed[0], parsed[1], parsed[2], opts);
      // If caller explicitly requests complementary behavior, allow it
      if (opts.mode === 'complementary') cols = deriveComplementaryPairFromHsl(parsed[0], parsed[1], parsed[2], opts);
    }
  }

  // fallback neutral pair
  if (!cols) cols = ['hsla(220, 12%, 92%, 1)', 'hsla(280, 10%, 88%, 1)'];

  // subtle linear gradient by default, full 0%..100% so colors remain similar
  let gradient = '';
  // allow angle override (use vertical/"to bottom" by default)
  const angle = (typeof opts.angle === 'string' || typeof opts.angle === 'number') ? opts.angle : '180deg';
  if (type === 'linear') {
    gradient = `linear-gradient(${angle}, ${cols[0]} 0%, ${cols[1]} 100%)`;
  } else {
    // keep conic available but more restrained
    gradient = `conic-gradient(from 0deg, ${cols[0]} 0%, ${cols[1]} 45%, ${cols[0]} 75%)`;
  }

  // apply the CSS variable used by the pseudo-element
  document.documentElement.style.setProperty('--gradient', gradient);
  // Store the lighter color (cols[0]) for use in banners/overlays
  document.documentElement.style.setProperty('--gradient-light', cols[0]);
  // Store the darker color (cols[1]) for reference
  document.documentElement.style.setProperty('--gradient-dark', cols[1]);
  document.body.classList.add('animated-gradient');

  // Use a dedicated fixed background layer to prevent iOS Safari black-screen bounce glitches.
  let bg = document.getElementById('fixed-bg');
  if (!bg) {
      bg = document.createElement('div');
      bg.id = 'fixed-bg';
      bg.style.position = 'fixed';
      bg.style.top = '0';
      bg.style.left = '0';
      bg.style.right = '0';
      bg.style.bottom = '0';
      bg.style.zIndex = '-9999';
      bg.style.pointerEvents = 'none';
      document.body.insertBefore(bg, document.body.firstChild);
  }
  bg.style.backgroundImage = gradient;
  
  // Remove buggy background styles from the body
  document.body.style.backgroundImage = 'none';
  document.body.style.backgroundAttachment = 'scroll';

  // Set the iOS overscroll areas (bounce areas) to permanent black
  document.documentElement.style.backgroundColor = 'black';
  document.body.style.backgroundColor = 'transparent'; // Let HTML black show through bounce, but keep gradient visible
  
  // Update the iOS Safari status bar (safe area) to match the top of the gradient
  let metaTheme = document.querySelector('meta[name="theme-color"]');
  if (!metaTheme) {
    metaTheme = document.createElement('meta');
    metaTheme.name = 'theme-color';
    document.head.appendChild(metaTheme);
  }
  metaTheme.content = 'black';
}
