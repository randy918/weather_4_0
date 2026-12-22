// =============================================================================
// config/version.js
// Passive versioning (VERSION_NUMBER is rewritten by vite.config.js).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// ==========================================
// --- EDITABLE: Passive Versioning Config (JCV) ---
// ==========================================
export const VERSION_NUMBER = '28a';                   // EDITABLE: Auto-incremented (same day: 15a->15b; new coding day: ->16a) by passive-versioning plugin
export const VERSION_DATE = '2026-12-22';              // EDITABLE: Tracks last coding calendar date (YYYY-MM-DD) for day-based version number bump
export const VERSION_PREFIX = 'Version ';              // EDITABLE: Prefix text before number (e.g. 'Version ' for 'Version 1000')

// Keep browser tab title synchronized with the current app version
if (typeof document !== 'undefined') {
  document.title = `${VERSION_NUMBER} Weather`;
}
