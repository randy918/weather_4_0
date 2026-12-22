// =============================================================================
// ui/footer.js
// Footer API credits text.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { FOOTER_API_CREDITS, FOOTER_API_CREDITS_SEPARATOR } from '../config/footer-config.js';

export function getFooterApiCreditsText() {
  const line = FOOTER_API_CREDITS
    .filter(item => item && item.enabled && item.text)
    .map(item => item.text)
    .join(FOOTER_API_CREDITS_SEPARATOR);
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--footer-api-credits', `"${line.replace(/"/g, '\\"')}"`);
  }
  return line;
}
