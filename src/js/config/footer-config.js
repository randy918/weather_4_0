// =============================================================================
// config/footer-config.js
// Location switcher, version badge and footer credit configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// --- EDITABLE: Location Switcher Config (Positioned above Weather Last Updated) ---
export const LOCATION_SWITCHER_CONFIG = [
  { name: 'Tulsa', lat: 36.10336, lon: -95.92734 },
  { name: 'Traverse City', lat: 44.76306, lon: -85.62063 }
  // Future locations can easily be added here
];

export const LOCATION_GROUP_MARGIN_TOP = '8vw';        // EDITABLE: Top offset pushing the Location group down below grid/earth
export const LOCATION_GROUP_MARGIN_BOTTOM = '2vw';     // EDITABLE: Space below the Location group (above Weather Last Updated)
export const LOCATION_ITEM_MARGIN_TOP = '-2vw';       // EDITABLE: Space above each individual city entry
export const LOCATION_ITEM_MARGIN_BOTTOM = '0.5vw';    // EDITABLE: Space below each individual city entry
export const LOCATION_TYPESIZE = '5vw';                // EDITABLE: Font size (matches top city word size)
export const LOCATION_LETTER_SPACING = '-0.05vw';      // EDITABLE: Kerning / letter spacing (matches top city word)
export const LOCATION_FONT_FAMILY = "'light', sans-serif"; // EDITABLE: Font family / style (matches top city word)
export const LOCATION_ACTIVE_COLOR = '#ffffff';        // EDITABLE: Color for currently selected active location
export const LOCATION_ACTIVE_OPACITY = '1.0';          // EDITABLE: Opacity for active location
export const LOCATION_INACTIVE_COLOR = 'rgba(255, 255, 255, 0.45)'; // EDITABLE: Color for inactive location
export const LOCATION_INACTIVE_OPACITY = '0.45';      // EDITABLE: Opacity for inactive location
export const LOCATION_HOVER_OPACITY = '0.85';         // EDITABLE: Hover opacity for inactive locations

const LAST_UPDATED_MARGIN_TOP = LOCATION_GROUP_MARGIN_BOTTOM; // EDITABLE: Top offset pushing App Last Updated note below location switcher

// Font style & size (default style/size of "Tulsa" / "Traverse City", which is 5vw)
export const VERSION_FONT_SIZE_DESKTOP = '5vw';         // EDITABLE Desktop: Font size (matches Tulsa/Traverse City 5vw)
export const VERSION_FONT_SIZE_MOBILE  = '5vw';         // EDITABLE Mobile: Font size
export const VERSION_FONT_FAMILY       = "'light', sans-serif"; // EDITABLE: Font family (matches Tulsa/Traverse City)
export const VERSION_LETTER_SPACING_DESKTOP = '-0.05vw';// EDITABLE Desktop: Kerning / letter spacing (matches Tulsa/Traverse City)
export const VERSION_LETTER_SPACING_MOBILE  = '-0.05vw';// EDITABLE Mobile: Kerning / letter spacing

// Space above and below (JCV editable attributes)
export const VERSION_MARGIN_TOP_DESKTOP    = '0vw';   // EDITABLE Desktop: Space ABOVE version (gap below F/C row)
export const VERSION_MARGIN_TOP_MOBILE     = '1vw';     // EDITABLE Mobile: Space ABOVE version
export const VERSION_MARGIN_BOTTOM_DESKTOP = '1.5vw';   // EDITABLE Desktop: Space BELOW version (gap above Weather last updated)
export const VERSION_MARGIN_BOTTOM_MOBILE  = '2vw';     // EDITABLE Mobile: Space BELOW version

// Color & Opacity (uses current temperature color by default)
export const VERSION_COLOR_OVERRIDE = '';               // EDITABLE: Custom color override (leave '' to use current temperature color)
export const VERSION_OPACITY        = '1.0';            // EDITABLE: Opacity

// ==========================================
// --- EDITABLE: Upper-Left Version Number Badge (JCV) ---
// ==========================================
export const TOP_LEFT_VERSION_ENABLED                = true;                 // EDITABLE: Show version number in upper-left corner
export const TOP_LEFT_VERSION_PREFIX                 = '';                   // EDITABLE: Optional prefix (e.g. '' for '21g', 'v' for 'v21g')
export const TOP_LEFT_VERSION_TOP_DESKTOP            = '2.85vw';             // EDITABLE Desktop: Distance from top edge (aligned with top of city text, before alert banner push)
export const TOP_LEFT_VERSION_TOP_MOBILE             = '2.85vw';             // EDITABLE Mobile: Distance from top edge (aligned with top of city text, before alert banner push)
export const TOP_LEFT_VERSION_LEFT_DESKTOP           = '1.6vw';              // EDITABLE Desktop: Distance from left edge
export const TOP_LEFT_VERSION_LEFT_MOBILE            = '2.2vw';         
     // EDITABLE Mobile: Distance from left edge
export const TOP_LEFT_VERSION_FONT_SIZE_DESKTOP      = '2.4vw';              // EDITABLE Desktop: Font size
export const TOP_LEFT_VERSION_FONT_SIZE_MOBILE       = '3.6vw';              // EDITABLE Mobile: Font size
export const TOP_LEFT_VERSION_FONT_FAMILY            = "'light', sans-serif";// EDITABLE: Font family (light style)
export const TOP_LEFT_VERSION_LETTER_SPACING_DESKTOP = '-0.03vw';            // EDITABLE Desktop: Letter spacing
export const TOP_LEFT_VERSION_LETTER_SPACING_MOBILE  = '-0.03vw';            // EDITABLE Mobile: Letter spacing
export const TOP_LEFT_VERSION_OPACITY_DESKTOP        = '1.0';                // EDITABLE Desktop: Opacity
export const TOP_LEFT_VERSION_OPACITY_MOBILE         = '1.0';                // EDITABLE Mobile: Opacity
export const TOP_LEFT_VERSION_Z_INDEX                = '60';                 // EDITABLE: Stacking z-index

// ==========================================
// --- EDITABLE: Footer API Attribution Credits (JCV) ---
// ==========================================
export const FOOTER_API_CREDITS_SEPARATOR = '<br>';                          // EDITABLE: Separator between enabled API credits ('<br>' = 1 per line)
export const FOOTER_API_CREDITS = [
  { enabled: true, text: 'Radar data by RainViewer & NWS' },
  { enabled: true, text: 'Weather data by OpenWeather' },
  { enabled: true, text: 'Maps by Esri' },
  { enabled: true, text: 'Space weather & satellite imagery by NOAA' }
];
