// =============================================================================
// core/resize-css-variables.js
// Re-applies viewport-dependent CSS variables when the window resizes.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { ALERT_SPACE_CLASS_FONT_SIZE_DESKTOP, ALERT_SPACE_CLASS_FONT_SIZE_MOBILE, ALERT_SPACE_CLASS_LETTER_SPACING_DESKTOP, ALERT_SPACE_CLASS_LETTER_SPACING_MOBILE, ALERT_SPACE_CLASS_MARGIN_RIGHT_DESKTOP, ALERT_SPACE_CLASS_MARGIN_RIGHT_MOBILE, ALERT_SPACE_CLASS_VERTICAL_OFFSET_DESKTOP, ALERT_SPACE_CLASS_VERTICAL_OFFSET_MOBILE, ALERT_SPACE_WEATHER_ICON_Y_OFFSET_DESKTOP, ALERT_SPACE_WEATHER_ICON_Y_OFFSET_MOBILE, ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_DESKTOP, ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_MOBILE } from '../config/space-alerts-config.js';
import { RAIN_AREA_HEIGHT_DESKTOP, RAIN_AREA_HEIGHT_MOBILE, RAIN_FADE_BOTTOM_DESKTOP, RAIN_FADE_BOTTOM_MOBILE, RAIN_FADE_TOP_DESKTOP, RAIN_FADE_TOP_MOBILE, RAIN_OPACITY_DESKTOP, RAIN_OPACITY_MOBILE } from '../rain/rain-config.js';
import { SPACESHIP_BOTTOM_DESKTOP, SPACESHIP_BOTTOM_MOBILE, SPACESHIP_CROP_BOTTOM_DESKTOP, SPACESHIP_CROP_BOTTOM_MOBILE, SPACESHIP_LEFT_DESKTOP, SPACESHIP_LEFT_MOBILE, SPACESHIP_WIDTH_DESKTOP, SPACESHIP_WIDTH_MOBILE } from '../spaceship/spaceship-config.js';
import { DAILY_BAR_SHADOW_TOP_OFFSET_DESKTOP, DAILY_BAR_SHADOW_TOP_OFFSET_MOBILE, HOURLY_BAR_SHADOW_TOP_OFFSET_DESKTOP, HOURLY_BAR_SHADOW_TOP_OFFSET_MOBILE, LO_TEMP_SHADOW_TOP_OFFSET_DESKTOP, LO_TEMP_SHADOW_TOP_OFFSET_MOBILE } from '../config/forecast-config.js';
import { CLOCK_GRID_UV_LABEL_LETTER_SPACING_DESKTOP, CLOCK_GRID_UV_LABEL_LETTER_SPACING_MOBILE } from '../config/clock-grid-config.js';
import { SUNMOON_EVENT_LABEL_SIZE_DESKTOP, SUNMOON_EVENT_LABEL_SIZE_MOBILE, SUNMOON_EVENT_LABEL_Y_OFFSET_DESKTOP, SUNMOON_EVENT_LABEL_Y_OFFSET_MOBILE, SUNMOON_TIME_Y_OFFSET_DESKTOP, SUNMOON_TIME_Y_OFFSET_MOBILE } from '../config/layout-config.js';
import { ALERT_MODAL_BODY_TOP_MARGIN_DESKTOP, ALERT_MODAL_BODY_TOP_MARGIN_MOBILE, ALERT_MODAL_LINE_HEIGHT_DESKTOP, ALERT_MODAL_LINE_HEIGHT_MOBILE, ALERT_MODAL_TITLE_LINE_HEIGHT_DESKTOP, ALERT_MODAL_TITLE_LINE_HEIGHT_MOBILE } from '../config/hourly-config.js';
import { fitAllSpaceWeatherBanners } from '../alerts/banner-fit.js';

window.addEventListener('resize', () => {
  const isMobile = window.innerWidth <= 767;
  document.documentElement.style.setProperty('--rain-area-height', isMobile ? RAIN_AREA_HEIGHT_MOBILE : RAIN_AREA_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--rain-fade-top', isMobile ? RAIN_FADE_TOP_MOBILE : RAIN_FADE_TOP_DESKTOP);
  document.documentElement.style.setProperty('--rain-fade-bottom', isMobile ? RAIN_FADE_BOTTOM_MOBILE : RAIN_FADE_BOTTOM_DESKTOP);
  document.documentElement.style.setProperty('--rain-opacity', isMobile ? RAIN_OPACITY_MOBILE : RAIN_OPACITY_DESKTOP);
  document.documentElement.style.setProperty('--lo-temp-shadow-top', isMobile ? LO_TEMP_SHADOW_TOP_OFFSET_MOBILE : LO_TEMP_SHADOW_TOP_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--hourly-bar-shadow-top', isMobile ? HOURLY_BAR_SHADOW_TOP_OFFSET_MOBILE : HOURLY_BAR_SHADOW_TOP_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--daily-bar-shadow-top', isMobile ? DAILY_BAR_SHADOW_TOP_OFFSET_MOBILE : DAILY_BAR_SHADOW_TOP_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--alert-modal-line-height', isMobile ? ALERT_MODAL_LINE_HEIGHT_MOBILE : ALERT_MODAL_LINE_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--alert-modal-title-line-height', isMobile ? ALERT_MODAL_TITLE_LINE_HEIGHT_MOBILE : ALERT_MODAL_TITLE_LINE_HEIGHT_DESKTOP);
  document.documentElement.style.setProperty('--alert-modal-body-top-margin', isMobile ? ALERT_MODAL_BODY_TOP_MARGIN_MOBILE : ALERT_MODAL_BODY_TOP_MARGIN_DESKTOP);
  document.documentElement.style.setProperty('--sunmoon-event-label-size', isMobile ? SUNMOON_EVENT_LABEL_SIZE_MOBILE : SUNMOON_EVENT_LABEL_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--sunmoon-event-label-y', isMobile ? SUNMOON_EVENT_LABEL_Y_OFFSET_MOBILE : SUNMOON_EVENT_LABEL_Y_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--sunmoon-time-y', isMobile ? SUNMOON_TIME_Y_OFFSET_MOBILE : SUNMOON_TIME_Y_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--clock-grid-uv-label-letter-spacing', isMobile ? CLOCK_GRID_UV_LABEL_LETTER_SPACING_MOBILE : CLOCK_GRID_UV_LABEL_LETTER_SPACING_DESKTOP);
  document.documentElement.style.setProperty('--spaceship-width', isMobile ? SPACESHIP_WIDTH_MOBILE : SPACESHIP_WIDTH_DESKTOP);
  document.documentElement.style.setProperty('--spaceship-bottom', isMobile ? SPACESHIP_BOTTOM_MOBILE : SPACESHIP_BOTTOM_DESKTOP);
  document.documentElement.style.setProperty('--spaceship-left', isMobile ? SPACESHIP_LEFT_MOBILE : SPACESHIP_LEFT_DESKTOP);
  document.documentElement.style.setProperty('--spaceship-crop-bottom', isMobile ? SPACESHIP_CROP_BOTTOM_MOBILE : SPACESHIP_CROP_BOTTOM_DESKTOP);
  document.documentElement.style.setProperty('--alert-space-weather-type-y-offset', isMobile ? ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_MOBILE : ALERT_SPACE_WEATHER_TYPE_Y_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--alert-space-weather-icon-y-offset', isMobile ? ALERT_SPACE_WEATHER_ICON_Y_OFFSET_MOBILE : ALERT_SPACE_WEATHER_ICON_Y_OFFSET_DESKTOP);
  document.documentElement.style.setProperty('--alert-space-class-font-size', isMobile ? ALERT_SPACE_CLASS_FONT_SIZE_MOBILE : ALERT_SPACE_CLASS_FONT_SIZE_DESKTOP);
  document.documentElement.style.setProperty('--alert-space-class-letter-spacing', isMobile ? ALERT_SPACE_CLASS_LETTER_SPACING_MOBILE : ALERT_SPACE_CLASS_LETTER_SPACING_DESKTOP);
  document.documentElement.style.setProperty('--alert-space-class-margin-right', isMobile ? ALERT_SPACE_CLASS_MARGIN_RIGHT_MOBILE : ALERT_SPACE_CLASS_MARGIN_RIGHT_DESKTOP);
  document.documentElement.style.setProperty('--alert-space-class-vertical-offset', isMobile ? ALERT_SPACE_CLASS_VERTICAL_OFFSET_MOBILE : ALERT_SPACE_CLASS_VERTICAL_OFFSET_DESKTOP);
  if (typeof fitAllSpaceWeatherBanners === 'function') {
    fitAllSpaceWeatherBanners();
  }
});
