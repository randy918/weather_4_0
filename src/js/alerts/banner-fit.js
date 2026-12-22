// =============================================================================
// alerts/banner-fit.js
// Shrinks space weather banner text to fit one line.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { ALERT_SPACE_BANNER_MAX_WIDTH_RATIO_DESKTOP, ALERT_SPACE_BANNER_MAX_WIDTH_RATIO_MOBILE, ALERT_SPACE_BANNER_MIN_SCALE, ALERT_SPACE_BANNER_SHRINK_FACTOR } from '../config/space-alerts-config.js';

// Helper: Fits space weather banner content to exactly ONE line by progressively shrinking by 10%
export function fitSpaceWeatherBannerToOneLine(banner, bannerContent, text) {
  if (!banner || !bannerContent) return;

  // Strict 1-line nowrap constraint
  bannerContent.style.whiteSpace = 'nowrap';
  bannerContent.style.flexWrap = 'nowrap';
  if (text) {
    text.style.whiteSpace = 'nowrap';
    text.style.flexShrink = '0';
  }

  // Reset transform scale to accurately measure natural layout scrollWidth
  bannerContent.style.transform = 'none';
  void bannerContent.offsetWidth; // Force layout reflow

  const contentWidth = bannerContent.scrollWidth;
  const isMobile = window.innerWidth <= 767;
  const ratio = isMobile ? ALERT_SPACE_BANNER_MAX_WIDTH_RATIO_MOBILE : ALERT_SPACE_BANNER_MAX_WIDTH_RATIO_DESKTOP;
  const containerWidth = banner.clientWidth || window.innerWidth;
  const maxAllowedWidth = containerWidth * ratio;

  let scale = 1.0;
  // Progressively shrink by 10% (scale *= 0.90) until bannerContent fits inside maxAllowedWidth
  while ((contentWidth * scale) > maxAllowedWidth && scale > ALERT_SPACE_BANNER_MIN_SCALE) {
    scale *= ALERT_SPACE_BANNER_SHRINK_FACTOR;
  }

  if (scale < 0.999) {
    bannerContent.style.transform = `scale(${scale.toFixed(4)})`;
    bannerContent.style.transformOrigin = 'center center';
    bannerContent.style.setProperty('--banner-content-scale', scale.toFixed(4));
  } else {
    bannerContent.style.transform = '';
    bannerContent.style.removeProperty('--banner-content-scale');
  }
}

export function fitAllSpaceWeatherBanners() {
  const banners = document.querySelectorAll('.alert-space-weather-banner');
  banners.forEach(b => {
    if (b._bannerContent) {
      fitSpaceWeatherBannerToOneLine(b, b._bannerContent, b._bannerText);
    }
  });
}
