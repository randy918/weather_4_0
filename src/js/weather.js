// =============================================================================
// 🌤️ WEATHER.JS - Core Weather, Radar, Sun Gauges & Celestial Orrery Engine
// Version: 27b
// Last Updated: 2026-12-22 05:35 pm
// Changelog:
// - 2026-12-22 05:35 pm: Sorted top alert banners in alerts/update-alerts.js by expiration ascending (soonest expiry at the top; alerts without an `end` timestamp stay below).
// - 2026-12-18 09:22 am: SPLIT the former 29,000-line weather.js into ~100 small modules (config/, core/, forecast/, space-weather/, ...). This file is now only the header + entry point that imports them in startup order. VERSION_NUMBER / VERSION_DATE moved to config/version.js. Values that several modules assign now live on the shared `state` object (core/state.js). Behavior unchanged.
// - 2026-12-16 01:14 pm: Reverted Light Rain color/opacity brightening (RAIN_CELL_LIGHT_BRIGHTNESS_DESKTOP / _MOBILE = 0.0) and instead stepped Light Rain streak thickness up (RAIN_CELL_STREAK_WIDTH_DESKTOP.light = 1.6, _MOBILE.light = 1.25).
// - 2026-12-16 12:58 pm: Brightened Light Rain via JCV brightness degree constants (RAIN_CELL_LIGHT_BRIGHTNESS_DESKTOP / _MOBILE + RAIN_CELL_BRIGHT_TARGET_RGB), layered & brightened rain above snow in Rain & Snow mixed cells (RAIN_AND_SNOW_RAIN_BRIGHTNESS_DESKTOP / _MOBILE & --rain-and-snow-*-z-*), and enabled Rain & Snow mixed animation in current-weather circles.
// - 2026-12-16 08:35 am: Added dual Rain & Snow animated cells (snow + rain canvases together) and Freezing Rain animated cells (growing white ice-crack fractures on a dark background), with ?test_freezing_rain=true / ?test_rain_snow=true URL flags and window.toggleFreezingRainDemo() / window.toggleRainAndSnowDemo() console toggles.
// - 2026-12-11 07:17 pm: Removed milky pale-blue haze/veil/sheen overlays on animated rain weather cells (via JCV set to 0) and tightened bottom spray mist so the rain background matches the dark/black snow cell look while keeping the upper color tinge untouched.
// - 2026-12-11 06:41 pm: Added real-physics mini-canvas animated rain weather cells (4 rising categories: light / moderate / heavy / very heavy) with slanted depth-layered streaks, bottom-edge splash ripples, wet-glass condensation haze, slow-trickling glass droplets on heavy/extreme cells, ?test_rain_cells=true URL flag, and window.toggleRainCellsDemo() console toggle.
// - 2026-12-10 10:47 am: Moved the invisible leading degree spacer ("°") outside .temp-glyph-fill (and added visibility: hidden) on multi-hour hourly temperature bars so background-clip: text no longer paints it visibly as "°77°" in F&C mode.
// - 2026-12-08 01:10 pm: Updated footer API attribution credits (FOOTER_API_CREDITS) to use "by" instead of "from" and "Maps by Esri" instead of "Map tiles from Esri".
// - 2026-12-08 12:54 pm: Changed footer API attribution separator (FOOTER_API_CREDITS_SEPARATOR) from bullet to '<br>' so each API credit renders on its own line.
// - 2026-12-08 12:37 pm: Added JCV-configurable footer API attribution credits (FOOTER_API_CREDITS & FOOTER_API_CREDITS_SEPARATOR) covering OpenWeather, RainViewer & NWS, Esri, and NOAA.
// - 2026-12-08 11:02 am: Added MSD-style Title Case date relationship label (Today, Yesterday, X Days Ago, X Month(s) Ago, X Year(s) Ago) after two spaces in the upper-left version badge (#top-left-version).
// - 2026-12-08 10:51 am: Lowered upper-left version badge (TOP_LEFT_VERSION_TOP_DESKTOP / _MOBILE = '2.85vw') so the top of the version text aligns horizontally with the top of the city text.
// - 2026-12-08 10:43 am: Added upper-left version badge (#top-left-version) in current temperature color and 'light' font (JCV), wired to --alert-push so it lowers with all other elements when top alert banners appear.
// - 2026-12-08 10:30 am: Updated lower-right scroll-down button (SCROLL_NAV_DOWN_TARGET_ID = 'bottom') to scroll all the way to the bottom of the page where the spaceship rests.
// - 2026-12-08 10:19 am: Scaled all snow cell flakes down 50% via JCV (SNOW_CELL_FLAKE_SIZE_SCALE_DESKTOP / _MOBILE = 0.5), proportionally halving per-flake accumulation volume & spread.
// - 2026-12-08 10:16 am: Added continuous ~20% fill fade-and-restart cycle for mini-canvas snow accumulation (SNOW_CELL_CANVAS_RESET_THRESHOLD_PCT = 20, SNOW_CELL_CANVAS_FADE_DURATION_S = 2.5) so snow fades out smoothly while new flakes keep falling and accumulating uninterrupted.
// - 2026-12-08 10:03 am: Halved snow drop rate via JCV (SNOW_CELL_DROP_RATE_SCALE_DESKTOP / _MOBILE = 0.5) and simplified snow weather cells from 6 day/night states to 3 unified states (light, medium, heavy) using the inherited dark background for both day and night.
// - 2026-12-08 09:44 am: Added real-physics mini-canvas flake landing & bottom-edge snow accumulation (SNOW_CELL_MODE = 'canvas' | 'css' instant snap-back toggle).
// - 2026-12-08 09:27 am: Added animated falling-snow weather cells (6 states: day/night x light/medium/heavy) with clear-sky blue day background, inherited dark night background, and JCV-toggled bottom-edge snow accumulation (SNOW_CELL_ACCUMULATION_ENABLED).
// - 2026-12-05 02:23 pm: Added fluid 2-finger touch pinch-zoom (1x to 3x) + 1-finger drag + 1-tap home reset for Sizzling Sun on iPhone & iPad while keeping 3-stage mouse click-zoom on desktop.
// - 2026-12-05 02:10 pm: Scaled pulsating Sun movie placeholder (.sun-sizzle-loader) to 85% size centered in place via SUN_LOADER_SIZE_SCALE_DESKTOP / _MOBILE (0.85).
// - 2026-12-05 01:41 pm: Added Sizzling Sun 3-stage click zoom (100% -> 150% -> 200% -> reset) + free drag positioning with pure lighten blend mode above all sun gauges (plus SUN_ZOOM_Z_MODE = 'above' | 'under' JCV).
// - 2026-12-05 10:40 am: Replaced watermarked unauthenticated CARTO dark_all Doppler basemap tiles ("API KEY REQUIRED") with keyless Esri World Dark Gray Reference + Base tiles (plus optional RADAR_CARTO_API_KEY & RADAR_MAP_BG_* JCVs).
// - 2026-12-03 03:38 pm: Fixed iPhone blank weather startup (where only Orrery, 5 clocks, and up-arrow showed) via same-origin proxy URL, 15s cellular-safe proxy timeout, localStorage last-good payload fallback, isolated pre-render try/catch guards, and guaranteed Sun/Earth/Solar-Gauge rendering.
// - 2026-12-03 02:55 pm: Added in-flight weather fetch lock, throttled visibilitychange refreshes to respect the 5-min interval, eliminated duplicate fetch in handleTimeDialReset, and kept STALE_FALLBACK behind onecall-proxy.php to enforce the 288/day OneCall ceiling.
// - 2026-12-03 02:30 pm: Added alignWeatherDataToNow & getUpcomingHourly so the 24-hour forecast chart, rain boxes, current conditions, and top-of-hour rollovers always advance to the live clock hour even when OpenWeather returns 429 / cached STALE_FALLBACK data.
// - 2026-12-03 02:14 pm: Replaced Mars symbol (♂) inside the Sun loading placeholder circle with a linear astronomical Sun symbol (☉) driven by SUN_LOADER_* JCVs.
// - 2026-12-03 02:04 pm: Rejected stale GoDaddy Sub-API proxy responses (STALE_FALLBACK or >15m old) with automatic direct OpenWeather fallback, and filtered past hours out of updateRainBanner so expired hourly rain boxes never linger.
// - 2026-12-02 07:29 pm: Added pulsating Sun-size circle + linear Mars symbol (♂) loading placeholder (JCV) during live sizzling sun movie creation, eliminating broken-image '?' boxes and flicker.
// - 2026-12-02 06:54 pm: Added fetchWithTimeout guards, parallelized NWS/RainViewer/OneCall fetches, isolated updateFields in try/catch, and added automatic startup retry so iPhone never stalls on blank UI.
// - 2026-11-19 04:46 pm: Replaced 8-day bar child mix-blend-mode:multiply DOM nodes with direct CSS background-image gradients on .hiItem and .loItem::after, and prevented redundant geolocation re-fetch on iPhone when coordinates are unchanged.
// - 2026-11-19 04:28 pm: Fixed iPhone 8-day side-scrolling forecast images by assigning backgroundImage synchronously before DOM append and retaining preload references against iOS Safari GC.
// - 2026-11-19 04:02 pm: Synced VERSION_NUMBER to 18c and restored DAILY_BAR_SHADOW_Z_INDEX (3), iPhone Orrery CSS data-URI mask, and .temp-glyph-fill.
// - 2026-11-19 03:30 pm: Raised DAILY_BAR_SHADOW_Z_INDEX to 3 so 8-day directional vertical shadows render above .loItem::after on lower temp bars.
// - 2026-11-19 03:08 pm: Added iPhone dark-mode extension immunity for temperature numerals (.temp-glyph-fill) and Orrery track ring masks (CSS data-URI mask).
// - 2026-11-19 02:40 pm: Added 10° color-change vertical directional shadows to the 8-day forecast bars based on upper (high) temps.
// - 2026-11-08 02:02 pm: Omitted zero-minute ("0m" / "–m") display on sun gauge peak lines (e.g. "2h ago", "for 1h", and 1m minimum when < 1h).
// - 2026-11-08 12:31 pm: Added asterisk (*) to Line 2 top labels on Bz and W gauges (e.g., NORTH*, SOUTH*, WIND*, STREAM*, GALE*) to denote custom scale indices.
// - 2026-11-08 12:00 pm: Moved version number to front of tab title ("17e Weather").
// - 2026-11-08 11:53 am: Updated peak time & duration formatting ("h" unit, omit hours when < 1h, "0m" -> "–m").
// - 2026-11-08 11:25 am: Added 4th peak line ("for 1hr 13m" division duration in euro-light) to all 6 sun gauges.
// - 2026-11-08 09:33 am: Added 3rd peak line ("6hrs 45m ago" in euro-light) to all 6 sun gauges.
// =============================================================================
// This file is now only the entry point: it imports every module in startup order.
// All real code lives in the folders next to this file (config/, core/, forecast/, ...).
// =============================================================================

import './core/state.js';
import './core/settings.js';
import './config/season-colors.js';
import './config/space-alerts-config.js';
import './space-weather/space-weather-state.js';
import './config/gauge-timing-config.js';
import './rain/rain-config.js';
import './spaceship/spaceship-config.js';
import './spaceship/spaceship.js';
import './core/resize-css-variables.js';
import './snow/snow-config.js';
import './core/weather-state.js';
import './config/forecast-config.js';
import './weather-cells/snow-cell-config.js';
import './weather-cells/snow-cell.js';
import './weather-cells/rain-cell-config.js';
import './weather-cells/rain-cell.js';
import './weather-cells/freezing-rain-config.js';
import './weather-cells/freezing-rain-cell.js';
import './weather-cells/cell-visuals.js';
import './weather-cells/cell-demos.js';
import './config/clock-grid-config.js';
import './radar/radar-config.js';
import './config/layout-config.js';
import './ui/scroll-nav.js';
import './gauges/gauge-helpers.js';
import './ui/gradient-overlays.js';
import './starfield/starfield-config.js';
import './starfield/starfield.js';
import './config/wind-config.js';
import './config/hourly-config.js';
import './config/alert-colors.js';
import './weather/weather-data-config.js';
import './weather/weather-data.js';
import './ui/temp-colors.js';
import './celestial/moon-phase.js';
import './precipitation/precipitation.js';
import './weather/update-fields.js';
import './gauges/gauges.js';
import './alerts/alerts-container.js';
import './app/early-init.js';
import './layout/fragile-elements.js';
import './alerts/alert-modal.js';
import './space-weather/meteor-shower.js';
import './space-weather/space-weather-alerts.js';
import './alerts/banner-fit.js';
import './alerts/banner-broadcast.js';
import './alerts/update-alerts.js';
import './alerts/rain-banner.js';
import './current-conditions/odometer.js';
import './current-conditions/feels-like.js';
import './current-conditions/weather-description.js';
import './config/sun-config.js';
import './config/earth-world-clock-config.js';
import './celestial/earth-sun-config.js';
import './celestial/apply-celestial-config.js';
import './orrery/orrery-math.js';
import './orrery/orrery-config.js';
import './orrery/orrery-apply.js';
import './orrery/orrery-startup.js';
import './config/footer-config.js';
import './config/version.js';
import './ui/footer.js';
import './clocks/dots-countdown.js';
import './clocks/clock-grid-row.js';
import './dials/humidity-dewpoint-uv-dials.js';
import './ui/daily-summary.js';
import './dials/sun-moon-dials.js';
import './clocks/dots-rows.js';
import './ui/last-updated.js';
import './ui/location-switcher.js';
import './ui/version-display.js';
import './ui/missing-assets.js';
import './ui/simple-month.js';
import './ui/simple-month-init.js';
import './clocks/world-clock-zones.js';
import './space-weather/solar-flare-dial.js';
import './space-weather/solar-radiation-storm-dial.js';
import './space-weather/radio-blackout-dial.js';
import './space-weather/geomagnetic-storm-dial.js';
import './space-weather/solar-wind-bz-dial.js';
import './space-weather/solar-wind-speed-dial.js';
import './space-weather/space-weather-window-api.js';
import './clocks/world-clocks.js';
import './celestial/celestial-rotations.js';
import './celestial/sun-earth-images.js';
import './orrery/jupiter-moons.js';
import './orrery/orrery-section.js';
import './ui/color-utils.js';
import './ui/animated-gradient-startup.js';
import './forecast/daily-forecast.js';
import './forecast/condition-tooltip.js';
import './forecast/hourly-forecast.js';
import './forecast/bar-chart.js';
import './forecast/forecast-images.js';
import './ui/city-display.js';
import './radar/radar-loop.js';
import './weather/get-local-weather.js';
import './weather/auto-refresh.js';
import './clocks/clock-hands.js';
import './app/startup.js';
import './ui/resize-loader.js';
import './weather/display-state.js';
import './dials/wind-direction-arrow.js';
import './dev/debug-tools.js';
import './ui/text-shadows.js';
import './dev/fetch-weather-database.js';
