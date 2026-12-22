// =============================================================================
// config/earth-world-clock-config.js
// Earth image, orrery-adjacent and world clock configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// =========================================================================
// --- Earth Sizing & Position Controls (JCV) ---
// =========================================================================
export const EARTH_IMAGE_INNER_SCALE_DESKTOP = 'auto';     // EDITABLE Desktop: 'auto' (matches Earth width) or custom vw string (e.g. '16vw')
export const EARTH_IMAGE_INNER_SCALE_MOBILE = 'auto';      // EDITABLE Mobile: 'auto' or custom vw string
export const EARTH_IMAGE_OFFSET_Y_DESKTOP = '0vw';         // EDITABLE Desktop: Vertical position in vw (positive = DOWN, negative = UP; e.g. '0vw', '-0.5vw', '1vw')
export const EARTH_IMAGE_OFFSET_Y_MOBILE = '0vw';          // EDITABLE Mobile: Vertical position in vw (positive = DOWN, negative = UP)
export const EARTH_IMAGE_OFFSET_X_DESKTOP = '0vw';         // EDITABLE Desktop: Horizontal position in vw (positive = RIGHT, negative = LEFT; e.g. '0vw', '0.5vw', '-1vw')
export const EARTH_IMAGE_OFFSET_X_MOBILE = '0vw';          // EDITABLE Mobile: Horizontal position in vw (positive = RIGHT, negative = LEFT)

// =========================================================================
// --- Sun & Earth Sizing Scale Controls (JCV) ---
// Direct scale multipliers relative to the timezone clock dial size (var(--world-clock-size)):
// e.g. 1.0 = exactly matches clock size (17.4vw); 1.85 = 185% size (~32vw); 1.2 = 120% size (~21vw)
// =========================================================================
export const SUN_SIZE_SCALE_DESKTOP = 3.0;                // EDITABLE Desktop: Sun diameter multiplier (1.85 = ~32vw, 1.2 = ~21vw, 2.0 = ~35vw)
export const SUN_SIZE_SCALE_MOBILE = 3.2;                 // EDITABLE Mobile: Sun diameter multiplier
const SUN_CORONA_SCALE_DESKTOP = SUN_SIZE_SCALE_DESKTOP;
const SUN_CORONA_SCALE_MOBILE = SUN_SIZE_SCALE_MOBILE;
export const EARTH_SIZE_SCALE_DESKTOP = 1.35;              // EDITABLE Desktop: Earth diameter multiplier (0.92 = ~16vw, 1.0 = ~17.4vw)
export const EARTH_SIZE_SCALE_MOBILE = 1.55;               // EDITABLE Mobile: Earth diameter multiplier
export const EARTH_GLOBE_SCALE_DESKTOP = EARTH_SIZE_SCALE_DESKTOP;
export const EARTH_GLOBE_SCALE_MOBILE = EARTH_SIZE_SCALE_MOBILE;

// =========================================================================
// --- Celestial Row: 4-Object Gaps & Lateral Edge Anchors (JCV) ---
// Row sequence: [ Object 1: Pacific ] <--> [ Object 2: Sun (150%) ] <--> [ Object 3: Earth ] <--> [ Object 4: UK ]
// Dials #1 and #4 are anchored to the 95vw boundaries directly under Timezone Clocks #1 & #5.
// Gaps between dials adjust spacing WITHOUT moving dials #1 and #4 laterally.
// =========================================================================

// Exterior Edge Controls (establishes the 95% vw alignment directly under clocks #1 & #5)
// By default 0vw so Dial #1 is flush with the left of 95vw, and Dial #4 is flush with the right of 95vw.
export const CELESTIAL_ROW_EDGE_GAP_LEFT_DESKTOP = '0vw';          // EDITABLE Desktop: Edge offset for #1 (Pacific) from 95% left boundary
export const CELESTIAL_ROW_EDGE_GAP_LEFT_MOBILE = '0vw';           // EDITABLE Mobile: Edge offset for #1 (Pacific) from 95% left boundary
export const CELESTIAL_ROW_EDGE_GAP_RIGHT_DESKTOP = '0vw';         // EDITABLE Desktop: Edge offset for #4 (UK) from 95% right boundary
export const CELESTIAL_ROW_EDGE_GAP_RIGHT_MOBILE = '0vw';          // EDITABLE Mobile: Edge offset for #4 (UK) from 95% right boundary

// Object 1: Left Dial (Pacific/Flare) <--> Object 2: Sun
export const GAP_PACIFIC_TO_SUN_DESKTOP = '-2vw';                  // EDITABLE Desktop: Spacing between Left (Flare/Pacific) dial and the Sun
export const GAP_PACIFIC_TO_SUN_MOBILE = '0vw';                      // EDITABLE Mobile: Spacing between Left dial and the Sun
export const CELESTIAL_DIAL_LEFT_GAP_RIGHT_DESKTOP = GAP_PACIFIC_TO_SUN_DESKTOP; // Compatibility alias
export const CELESTIAL_DIAL_LEFT_GAP_RIGHT_MOBILE = GAP_PACIFIC_TO_SUN_MOBILE;   // Compatibility alias

// Object 2: Sun (150% size) <--> Object 3: Earth (Derived Middle Space)
export const SUN_GAP_LEFT_DESKTOP = '0vw';                     // EDITABLE Desktop: Additional gap to the left of Sun (perfected by user)
export const SUN_GAP_LEFT_MOBILE = '0vw';                          // EDITABLE Mobile: Additional gap to the left of Sun
// The gap between Sun and Earth is NOT explicitly defined; it is derived automatically
// from the remaining space in the 95vw row between the left pair (Pacific/Sun) and right pair (Earth/UK).
// Resizing Sun expands rightward into this space; resizing Earth expands leftward into this space.
export const GAP_SUN_TO_EARTH_DESKTOP = '-3.9vw';                   // DERIVED: Remaining space between Sun & Earth (automatic)
export const GAP_SUN_TO_EARTH_MOBILE = '-8vw';                      // DERIVED: Remaining space between Sun & Earth (automatic)
export const SUN_GAP_RIGHT_DESKTOP = GAP_SUN_TO_EARTH_DESKTOP;      // Compatibility alias
export const SUN_GAP_RIGHT_MOBILE = GAP_SUN_TO_EARTH_MOBILE;        // Compatibility alias

// Object 3: Earth <--> Object 4: Right Dial (UK)
// Editable fixed gap between Earth (#3) and UK dial (#4).
// Dial #4 (UK) is fixed at the right 95% edge. When Earth is resized, Dial #4 does NOT move,
// and this gap stays fixed (Earth grows/shrinks towards the Sun into the derived middle space).
export const GAP_EARTH_TO_UK_DESKTOP = '-0.5vw';                      // EDITABLE Desktop: Spacing between Earth and UK dial (e.g. '0vw', '-2vw', '2.5vw')
export const GAP_EARTH_TO_UK_MOBILE = '-0.5vw';                       // EDITABLE Mobile: Spacing between Earth and UK dial
export const EARTH_GAP_RIGHT_DESKTOP = GAP_EARTH_TO_UK_DESKTOP;     // Compatibility alias for Earth-to-UK gap
export const EARTH_GAP_RIGHT_MOBILE = GAP_EARTH_TO_UK_MOBILE;       // Compatibility alias
export const EARTH_GAP_LEFT_DESKTOP = '0vw';                        // EDITABLE Desktop: Additional gap to the left of Earth
export const EARTH_GAP_LEFT_MOBILE = '0vw';                         // EDITABLE Mobile: Additional gap to the left of Earth

// Object 4: Right Dial (UK)
export const CELESTIAL_DIAL_RIGHT_GAP_LEFT_DESKTOP = '0vw';         // EDITABLE Desktop: Gap to the left of Right Dial
export const CELESTIAL_DIAL_RIGHT_GAP_LEFT_MOBILE = '0vw';          // EDITABLE Mobile: Gap to the left of Right Dial

// Compatibility aliases
const SUN_DUO_GAP_DESKTOP = SUN_GAP_RIGHT_DESKTOP;
const SUN_DUO_GAP_MOBILE = SUN_GAP_RIGHT_MOBILE;
const CELESTIAL_DUO_WIDTH_DESKTOP = 'auto';
// =========================================================================
// --- EDITABLE: Solar Flare Scale Dial Config (JCV) ---
// Replaces the left flanking dial placeholder in the Celestial row
// =========================================================================
export const SOLAR_FLARE_DIAL_ENABLED = true;                         // EDITABLE: Enable/disable Solar Flare scale dial in celestial row
export const SOLAR_FLARE_MODE = 'live';                               // EDITABLE: 'manual' (uses manual class/value below) or 'live' (NOAA SWPC GOES satellite)
export const SOLAR_FLARE_CLASS_MANUAL = 'C';                          // EDITABLE: Manual test class: 'A', 'B', 'C', 'M', or 'X'
export const SOLAR_FLARE_VALUE_MANUAL = 2.8;                          // EDITABLE: Manual test value (e.g. 1.0 to 9.9, or higher for X)
export const SOLAR_FLARE_CLICK_CYCLES_CLASSES = true;                 // EDITABLE: Click/tap dial to cycle through test flare levels (A -> B -> C -> M -> X)
export const SOLAR_FLARE_AUTO_REFRESH_MS = 60000;                     // EDITABLE: Polling interval in ms for live NOAA flare data

// --- Temperature Colors per Solar Flare Level (JCV) ---
// Assign numeric temperature degree (maps directly to app's TEMP_COLORS palette)
// OR assign a custom CSS color string (e.g. 'hsl(30, 100%, 50%)', '#f2534b')
export const SOLAR_FLARE_COLOR_LEVEL_A = 55;                          // EDITABLE: Level A (Micro/Background) temperature color (50s green/aqua)
export const SOLAR_FLARE_COLOR_LEVEL_B = 75;                          // EDITABLE: Level B (Minor) temperature color (70s yellow-gold)
export const SOLAR_FLARE_COLOR_LEVEL_C = 85;                          // EDITABLE: Level C (Small) temperature color (80s orange, matching mockup)
export const SOLAR_FLARE_COLOR_LEVEL_M = 105;                         // EDITABLE: Level M (Medium) temperature color (100s vibrant red)
export const SOLAR_FLARE_COLOR_LEVEL_X = -5;                          // EDITABLE: Level X (Major) temperature color (Below 0 shocking magenta)
export const SOLAR_FLARE_COLOR_OVERRIDE = null;                       // EDITABLE: Optional universal color override (e.g. null, 95, or '#f2534b')

// --- Level Descriptive Labels (JCV) ---
export const SOLAR_FLARE_LABEL_A_LINE1 = 'MICRO';                     // EDITABLE: Line 1 label for Class A
export const SOLAR_FLARE_LABEL_A_LINE2 = 'FLARE';                     // EDITABLE: Line 2 label for Class A
export const SOLAR_FLARE_LABEL_B_LINE1 = 'MINOR';                     // EDITABLE: Line 1 label for Class B
export const SOLAR_FLARE_LABEL_B_LINE2 = 'FLARE';                     // EDITABLE: Line 2 label for Class B
export const SOLAR_FLARE_LABEL_C_LINE1 = 'SMALL';                     // EDITABLE: Line 1 label for Class C (matches screenshot)
export const SOLAR_FLARE_LABEL_C_LINE2 = 'FLARE';                     // EDITABLE: Line 2 label for Class C (matches screenshot)
export const SOLAR_FLARE_LABEL_M_LINE1 = 'MEDIUM';                    // EDITABLE: Line 1 label for Class M
export const SOLAR_FLARE_LABEL_M_LINE2 = 'FLARE';                     // EDITABLE: Line 2 label for Class M
export const SOLAR_FLARE_LABEL_X_LINE1 = 'MAJOR';                     // EDITABLE: Line 1 label for Class X
export const SOLAR_FLARE_LABEL_X_LINE2 = 'FLARE';                     // EDITABLE: Line 2 label for Class X

// --- Circular Progress Ring & Track (JCV) ---
export const SOLAR_FLARE_START_ANGLE_DEG = 90;                        // EDITABLE: Arc start angle (90deg in SVG = 6 o'clock / lowest point)
export const SOLAR_FLARE_TRACK_COLOR = 'rgba(255, 255, 255, 0.22)';  // EDITABLE: Background circular track ring color
export const SOLAR_FLARE_TRACK_STROKE_WIDTH_DESKTOP = 4.0;            // EDITABLE Desktop: SVG track stroke thickness
export const SOLAR_FLARE_TRACK_STROKE_WIDTH_MOBILE = 4.0;             // EDITABLE Mobile: SVG track stroke thickness
export const SOLAR_FLARE_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0;         // EDITABLE Desktop: SVG active progress stroke thickness
export const SOLAR_FLARE_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;          // EDITABLE Mobile: SVG active progress stroke thickness
export const SOLAR_FLARE_STROKE_LINECAP = 'round';                    // EDITABLE: Progress arc end cap ('butt' for flush radial cut as in screenshot, or 'round')
export const SOLAR_FLARE_ANIM_DURATION_S = 0.8;                       // EDITABLE: Transition duration in seconds for arc updates

// --- Dial Frame & Sizing (JCV) ---
export const SOLAR_FLARE_DIAL_SIZE_DESKTOP = 'auto';                  // EDITABLE Desktop: 'auto' (matches var(--celestial-dial-size)) or custom vw
export const SOLAR_FLARE_DIAL_SIZE_MOBILE = 'auto';                   // EDITABLE Mobile: 'auto' or custom vw
export const SOLAR_FLARE_OFFSET_X_DESKTOP = '0vw';                    // EDITABLE Desktop: Fine horizontal nudge for dial circle
export const SOLAR_FLARE_OFFSET_X_MOBILE = '0vw';                     // EDITABLE Mobile: Fine horizontal nudge
export const SOLAR_FLARE_OFFSET_Y_DESKTOP = '0vw';                    // EDITABLE Desktop: Fine vertical nudge for dial circle
export const SOLAR_FLARE_OFFSET_Y_MOBILE = '0vw';                     // EDITABLE Mobile: Fine vertical nudge
export const SOLAR_FLARE_DIAL_BG_COLOR = 'transparent';               // EDITABLE: Dial circle background color
export const SOLAR_FLARE_DIAL_INNER_SHADOW = 'inset 0 0 1vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Dial inner shadow

// --- Typography & Text Positioning (JCV) ---
// Top Label ("SMALL FLARE")
export const SOLAR_FLARE_LABEL_FONT_FAMILY = "'euro', sans-serif";    // EDITABLE: Top label font-family ("euro" = EurostileExtended)
export const SOLAR_FLARE_LABEL_FONT_SIZE_DESKTOP = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.088)'; // EDITABLE Desktop: Top label font size
export const SOLAR_FLARE_LABEL_FONT_SIZE_MOBILE = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.088)';  // EDITABLE Mobile: Top label font size
export const SOLAR_FLARE_LABEL_LINE_HEIGHT = 1.0;                     // EDITABLE: Top label line height
export const SOLAR_FLARE_LABEL_LETTER_SPACING_DESKTOP = '0.05vw';     // EDITABLE Desktop: Top label letter spacing
export const SOLAR_FLARE_LABEL_LETTER_SPACING_MOBILE = '0.05vw';      // EDITABLE Mobile: Top label letter spacing
export const SOLAR_FLARE_LABEL_OFFSET_Y_DESKTOP = '0vw';              // EDITABLE Desktop: Fine vertical nudge for top label
export const SOLAR_FLARE_LABEL_OFFSET_Y_MOBILE = '0vw';               // EDITABLE Mobile: Fine vertical nudge for top label
export const SOLAR_FLARE_GAP_LABEL_TO_CLASS_DESKTOP = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.025)'; // EDITABLE Desktop: Gap between label and giant class letter
export const SOLAR_FLARE_GAP_LABEL_TO_CLASS_MOBILE = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.025)';  // EDITABLE Mobile: Gap between label and giant class letter

// Middle Giant Class Letter ("C")
export const SOLAR_FLARE_CLASS_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE: Giant class letter font-family ("euro-bold" = EurostileExtendedBlack)
export const SOLAR_FLARE_CLASS_FONT_SIZE_DESKTOP = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.342)'; // EDITABLE Desktop: Giant class letter font size
export const SOLAR_FLARE_CLASS_FONT_SIZE_MOBILE = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.342)';  // EDITABLE Mobile: Giant class letter font size
export const SOLAR_FLARE_CLASS_LINE_HEIGHT = 0.82;                    // EDITABLE: Giant class letter line height
export const SOLAR_FLARE_CLASS_OFFSET_Y_DESKTOP = '0vw';              // EDITABLE Desktop: Fine vertical nudge for giant class letter
export const SOLAR_FLARE_CLASS_OFFSET_Y_MOBILE = '0vw';               // EDITABLE Mobile: Fine vertical nudge for giant class letter
export const SOLAR_FLARE_GAP_CLASS_TO_VALUE_DESKTOP = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02)'; // EDITABLE Desktop: Gap between giant class letter and bottom value
export const SOLAR_FLARE_GAP_CLASS_TO_VALUE_MOBILE = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02)';  // EDITABLE Mobile: Gap between giant class letter and bottom value

// Bottom Decimal Value ("2.8")
export const SOLAR_FLARE_VALUE_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE: Bottom value font-family ("euro-bold" = EurostileExtendedBlack)
export const SOLAR_FLARE_VALUE_FONT_SIZE_DESKTOP = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1575)'; // EDITABLE Desktop: Bottom value font size
export const SOLAR_FLARE_VALUE_FONT_SIZE_MOBILE = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1575)';  // EDITABLE Mobile: Bottom value font size
export const SOLAR_FLARE_VALUE_LINE_HEIGHT = 0.92;                    // EDITABLE: Bottom value line height
export const SOLAR_FLARE_VALUE_LETTER_SPACING_DESKTOP = '0.04vw';     // EDITABLE Desktop: Bottom value letter spacing
export const SOLAR_FLARE_VALUE_LETTER_SPACING_MOBILE = '0.04vw';      // EDITABLE Mobile: Bottom value letter spacing
export const SOLAR_FLARE_VALUE_OFFSET_Y_DESKTOP = '-.5vw';              // EDITABLE Desktop: Fine vertical nudge for bottom value
export const SOLAR_FLARE_VALUE_OFFSET_Y_MOBILE = '-.5vw';               // EDITABLE Mobile: Fine vertical nudge for bottom value

// Overall Content Block Alignment
export const SOLAR_FLARE_CONTENT_OFFSET_Y_DESKTOP = '0.9vw';          // EDITABLE Desktop: Vertical nudge for entire text block inside dial
export const SOLAR_FLARE_CONTENT_OFFSET_Y_MOBILE = '0.5vw';           // EDITABLE Mobile: Vertical nudge for entire text block inside dial

// Sublabel Below Dial (Strategy 3: Live Impact)
export const SOLAR_FLARE_SUBLABEL_ENABLED = true;                     // EDITABLE: Enable/disable live impact label below dial
export const SOLAR_FLARE_SUBLABEL_MODE = 'dynamic';                   // EDITABLE: 'dynamic' (strategy 3: changes with level) or 'static' (uses static text below)
export const SOLAR_FLARE_ARROW_MODE = 'trend';                        // EDITABLE: 'trend' (real live data trend: up/down based on recent flux history) or 'static' (uses level arrow constants below)
export const SOLAR_FLARE_SUBLABEL_TEXT_DESKTOP = 'Solar Flare';       // EDITABLE Desktop: Static fallback text
export const SOLAR_FLARE_SUBLABEL_TEXT_MOBILE = 'Solar Flare';        // EDITABLE Mobile: Static fallback text
export const SOLAR_FLARE_SUBLABEL_FONT_FAMILY = "var(--sun-label-font-family, 'light', sans-serif)"; // EDITABLE: Font family ('light', 'euro', 'bold', etc.)
export const SOLAR_FLARE_SUBLABEL_FONT_SIZE_DESKTOP = '1.35vw';        // EDITABLE Desktop: Sublabel font size
export const SOLAR_FLARE_SUBLABEL_FONT_SIZE_MOBILE = '1.95vw';         // EDITABLE Mobile: Sublabel font size
export const SOLAR_FLARE_SUBLABEL_LINE_HEIGHT_DESKTOP = 1.05;         // EDITABLE Desktop: Sublabel line height for multi-line
export const SOLAR_FLARE_SUBLABEL_LINE_HEIGHT_MOBILE = 0.8;          // EDITABLE Mobile: Sublabel line height for multi-line
export const SOLAR_FLARE_SUBLABEL_LETTER_SPACING_DESKTOP = '0.04vw';  // EDITABLE Desktop: Sublabel letter spacing
export const SOLAR_FLARE_SUBLABEL_LETTER_SPACING_MOBILE = '0.04vw';   // EDITABLE Mobile: Sublabel letter spacing
export const SOLAR_FLARE_SUBLABEL_COLOR = 'auto';                     // EDITABLE: 'auto' (matches dial color) or custom CSS color (e.g. 'rgba(255, 255, 255, 0.70)')
export const SOLAR_FLARE_SUBLABEL_MARGIN_TOP_DESKTOP = '0.6vw';       // EDITABLE Desktop: Margin top below dial circle
export const SOLAR_FLARE_SUBLABEL_MARGIN_TOP_MOBILE = '1.2vw';        // EDITABLE Mobile: Margin top below dial circle
export const SOLAR_FLARE_PEAK_TIME_MANUAL = '6h 45m ago';             // EDITABLE: Manual/fallback elapsed time since daily peak
export const SOLAR_FLARE_SUBLABEL_PEAK_MARGIN_TOP_DESKTOP = '1.5vw';  // EDITABLE Desktop: Margin top for the PEAK line
export const SOLAR_FLARE_SUBLABEL_PEAK_MARGIN_TOP_MOBILE = '3.0vw';   // EDITABLE Mobile: Margin top for the PEAK line
export const SOLAR_FLARE_SUBLABEL_PEAK_VALUE_MARGIN_TOP_DESKTOP = '0vw'; // EDITABLE Desktop: Margin top between PEAK class and value
export const SOLAR_FLARE_SUBLABEL_PEAK_VALUE_MARGIN_TOP_MOBILE = '1.0vw';// EDITABLE Mobile: Margin top between PEAK class and value
export const SOLAR_FLARE_SUBLABEL_PEAK_TIME_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 3rd peak line ("6h 45m ago") font family
export const SOLAR_FLARE_SUBLABEL_PEAK_TIME_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 3rd peak line font size
export const SOLAR_FLARE_SUBLABEL_PEAK_TIME_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 3rd peak line font size
export const SOLAR_FLARE_SUBLABEL_PEAK_TIME_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between peak value and time-since-peak
export const SOLAR_FLARE_SUBLABEL_PEAK_TIME_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between peak value and time-since-peak
export const SOLAR_FLARE_PEAK_DURATION_MANUAL = 'for 1h 13m';         // EDITABLE: Manual/fallback duration of daily peak division
export const SOLAR_FLARE_SUBLABEL_PEAK_DURATION_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 4th peak line ("for 1h 13m") font family
export const SOLAR_FLARE_SUBLABEL_PEAK_DURATION_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 4th peak line font size
export const SOLAR_FLARE_SUBLABEL_PEAK_DURATION_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 4th peak line font size
export const SOLAR_FLARE_SUBLABEL_PEAK_DURATION_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between time-since-peak and peak duration
export const SOLAR_FLARE_SUBLABEL_PEAK_DURATION_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between time-since-peak and peak duration
export const SOLAR_FLARE_SUBLABEL_OFFSET_Y_DESKTOP = '0vw';           // EDITABLE Desktop: Fine vertical nudge
export const SOLAR_FLARE_SUBLABEL_OFFSET_Y_MOBILE = '0vw';            // EDITABLE Mobile: Fine vertical nudge
export const SOLAR_FLARE_SUBLABEL_WIDTH_DESKTOP = '100%';             // EDITABLE Desktop: Sublabel width (100% fits dial, wider breaks out)
export const SOLAR_FLARE_SUBLABEL_WIDTH_MOBILE = '120%';              // EDITABLE Mobile: Sublabel width
export const SOLAR_FLARE_SUBLABEL_MAX_WIDTH_DESKTOP = 'var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw))'; // EDITABLE Desktop: Max width boundary
export const SOLAR_FLARE_SUBLABEL_MAX_WIDTH_MOBILE = 'none';          // EDITABLE Mobile: Max width boundary (none allows wider label)

// Strategy 3: Dynamic Live Impact Sublabels per Solar Flare Level (Static Fallback / Threshold Defaults)
export const SOLAR_FLARE_IMPACT_LEVEL_A_ARROW = 'down';               // EDITABLE: Fallback arrow direction ('up' or 'down')
export const SOLAR_FLARE_IMPACT_LEVEL_A_TEXT = 'Quiet Sun';           // EDITABLE: Situation text (can use <br> for multi-line)
export const SOLAR_FLARE_IMPACT_LEVEL_B_ARROW = 'down';               // EDITABLE: Fallback arrow direction ('up' or 'down')
export const SOLAR_FLARE_IMPACT_LEVEL_B_TEXT = 'Nominal Activity';    // EDITABLE: Situation text
export const SOLAR_FLARE_IMPACT_LEVEL_C_ARROW = 'up';                 // EDITABLE: Fallback arrow direction ('up' or 'down')
export const SOLAR_FLARE_IMPACT_LEVEL_C_TEXT = 'Low Activity';        // EDITABLE: Situation text
export const SOLAR_FLARE_IMPACT_LEVEL_M_ARROW = 'up';                 // EDITABLE: Fallback arrow direction ('up' or 'down')
export const SOLAR_FLARE_IMPACT_LEVEL_M_TEXT = 'Radio Comm<br>Advisory'; // EDITABLE: Situation text
export const SOLAR_FLARE_IMPACT_LEVEL_X_ARROW = 'up';                 // EDITABLE: Fallback arrow direction ('up' or 'down')
export const SOLAR_FLARE_IMPACT_LEVEL_X_TEXT = 'Radiation<br>Hazard'; // EDITABLE: Situation text

// =========================================================================
// --- EDITABLE: Solar Radiation Storm (S-Scale) Dial Config (JCV) ---
// Positioned directly underneath the Solar Flare dial in the Celestial row
// =========================================================================
export const SOLAR_RADIATION_STORM_DIAL_ENABLED = true;                 // EDITABLE: Enable/disable Solar Radiation Storm (S-Scale) dial
export const SOLAR_RADIATION_STORM_MODE = 'live';                       // EDITABLE: 'live' (NOAA SWPC real-time >=10 MeV protons) or 'manual'
export const SOLAR_RADIATION_STORM_CLASS_MANUAL = 'S0';                 // EDITABLE: Manual test class: 'S0', 'S1', 'S2', 'S3', 'S4', 'S5'
export const SOLAR_RADIATION_STORM_VALUE_MANUAL = 0.2;                  // EDITABLE: Manual test value in pfu (e.g. 0.2 pfu matches nominal background)
export const SOLAR_RADIATION_STORM_PEAK_CLASS_MANUAL = 'S0';            // EDITABLE: Manual test peak class
export const SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL = 0.2;             // EDITABLE: Manual test peak value in pfu
export const SOLAR_RADIATION_STORM_CLICK_CYCLES_CLASSES = true;         // EDITABLE: Click/tap dial to cycle through test levels (S0 -> S1 -> S2 -> S3 -> S4 -> S5 -> Live)
export const SOLAR_RADIATION_STORM_AUTO_REFRESH_MS = 60000;             // EDITABLE: Polling interval in ms for live NOAA proton data

// --- Temperature Colors per S-Scale Level (JCV) ---
// Assign numeric temperature degree (maps directly to app's TEMP_COLORS palette)
// OR assign a custom CSS color string (e.g. 'hsl(120, 100%, 50%)', '#4ade80')
export const SOLAR_RADIATION_STORM_COLOR_LEVEL_S0 = 55;                 // EDITABLE: Level S0 (Quiet / Normal) temperature color (50s green, matches G0 & R0)
export const SOLAR_RADIATION_STORM_COLOR_LEVEL_S1 = 75;                 // EDITABLE: Level S1 (Minor Storm >=10 pfu) temperature color (70s yellow-gold)
export const SOLAR_RADIATION_STORM_COLOR_LEVEL_S2 = 85;                 // EDITABLE: Level S2 (Moderate Storm >=100 pfu) temperature color (80s orange)
export const SOLAR_RADIATION_STORM_COLOR_LEVEL_S3 = 95;                 // EDITABLE: Level S3 (Strong Storm >=1000 pfu) temperature color (90s tomato coral/red)
export const SOLAR_RADIATION_STORM_COLOR_LEVEL_S4 = 105;                // EDITABLE: Level S4 (Severe Storm >=10000 pfu) temperature color (100s vibrant red)
export const SOLAR_RADIATION_STORM_COLOR_LEVEL_S5 = -5;                 // EDITABLE: Level S5 (Extreme Storm >=100000 pfu) temperature color (Below 0 shocking magenta)
export const SOLAR_RADIATION_STORM_COLOR_OVERRIDE = null;                // EDITABLE: Optional universal color override

// --- Level Descriptive Labels (JCV) ---
export const SOLAR_RADIATION_STORM_LABEL_S0_LINE1 = 'RADIATION';        // EDITABLE: Line 1 label for S0 (Matches user mockup)
export const SOLAR_RADIATION_STORM_LABEL_S0_LINE2 = 'QUIET';            // EDITABLE: Line 2 label for S0
export const SOLAR_RADIATION_STORM_LABEL_S1_LINE1 = 'MINOR';            // EDITABLE: Line 1 label for S1
export const SOLAR_RADIATION_STORM_LABEL_S1_LINE2 = 'RADIATION';        // EDITABLE: Line 2 label for S1
export const SOLAR_RADIATION_STORM_LABEL_S2_LINE1 = 'MODERATE';         // EDITABLE: Line 1 label for S2
export const SOLAR_RADIATION_STORM_LABEL_S2_LINE2 = 'RADIATION';        // EDITABLE: Line 2 label for S2
export const SOLAR_RADIATION_STORM_LABEL_S3_LINE1 = 'STRONG';           // EDITABLE: Line 1 label for S3
export const SOLAR_RADIATION_STORM_LABEL_S3_LINE2 = 'RADIATION';        // EDITABLE: Line 2 label for S3
export const SOLAR_RADIATION_STORM_LABEL_S4_LINE1 = 'SEVERE';           // EDITABLE: Line 1 label for S4
export const SOLAR_RADIATION_STORM_LABEL_S4_LINE2 = 'RADIATION';        // EDITABLE: Line 2 label for S4
export const SOLAR_RADIATION_STORM_LABEL_S5_LINE1 = 'EXTREME';          // EDITABLE: Line 1 label for S5
export const SOLAR_RADIATION_STORM_LABEL_S5_LINE2 = 'RADIATION';        // EDITABLE: Line 2 label for S5

// --- Circular Progress Ring & Track (JCV) ---
export const SOLAR_RADIATION_STORM_START_ANGLE_DEG_DESKTOP = 90;        // EDITABLE Desktop: Arc start angle (90deg in SVG = 6 o'clock)
export const SOLAR_RADIATION_STORM_START_ANGLE_DEG_MOBILE = 90;         // EDITABLE Mobile: Arc start angle
export const SOLAR_RADIATION_STORM_TRACK_COLOR = 'rgba(255, 255, 255, 0.22)'; // EDITABLE: Background circular track ring color
export const SOLAR_RADIATION_STORM_TRACK_STROKE_WIDTH_DESKTOP = 4.0;    // EDITABLE Desktop: SVG track stroke thickness
export const SOLAR_RADIATION_STORM_TRACK_STROKE_WIDTH_MOBILE = 4.0;     // EDITABLE Mobile: SVG track stroke thickness
export const SOLAR_RADIATION_STORM_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0; // EDITABLE Desktop: SVG active progress stroke thickness
export const SOLAR_RADIATION_STORM_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;  // EDITABLE Mobile: SVG active progress stroke thickness
export const SOLAR_RADIATION_STORM_PEAK_TRACK_STROKE_WIDTH_DESKTOP = 4.0;// EDITABLE Desktop: SVG peak outer track stroke thickness
export const SOLAR_RADIATION_STORM_PEAK_TRACK_STROKE_WIDTH_MOBILE = 4.0; // EDITABLE Mobile: SVG peak outer track stroke thickness
export const SOLAR_RADIATION_STORM_PEAK_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0; // EDITABLE Desktop: SVG peak outer progress stroke thickness
export const SOLAR_RADIATION_STORM_PEAK_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;  // EDITABLE Mobile: SVG peak outer progress stroke thickness
export const SOLAR_RADIATION_STORM_STROKE_LINECAP = 'round';            // EDITABLE: Progress arc end cap ('butt' or 'round')
export const SOLAR_RADIATION_STORM_ANIM_DURATION_S_DESKTOP = 0.8;       // EDITABLE Desktop: Transition duration in seconds for arc updates
export const SOLAR_RADIATION_STORM_ANIM_DURATION_S_MOBILE = 0.8;        // EDITABLE Mobile: Transition duration in seconds for arc updates

// --- Dial Frame & Sizing (JCV) ---
export const SOLAR_RADIATION_STORM_MARGIN_TOP_DESKTOP = '2.0vw';        // EDITABLE Desktop: Vertical gap between upper flare label and S dial
export const SOLAR_RADIATION_STORM_MARGIN_TOP_MOBILE = '4.0vw';         // EDITABLE Mobile: Vertical gap between upper flare label and S dial
export const SOLAR_RADIATION_STORM_DIAL_SIZE_DESKTOP = 'auto';          // EDITABLE Desktop: 'auto' (matches upper dial) or custom vw
export const SOLAR_RADIATION_STORM_DIAL_SIZE_MOBILE = 'auto';           // EDITABLE Mobile: 'auto' or custom vw
export const SOLAR_RADIATION_STORM_OFFSET_X_DESKTOP = '0vw';            // EDITABLE Desktop: Fine horizontal nudge
export const SOLAR_RADIATION_STORM_OFFSET_X_MOBILE = '0vw';             // EDITABLE Mobile: Fine horizontal nudge
export const SOLAR_RADIATION_STORM_OFFSET_Y_DESKTOP = '0vw';            // EDITABLE Desktop: Fine vertical nudge
export const SOLAR_RADIATION_STORM_OFFSET_Y_MOBILE = '0vw';             // EDITABLE Mobile: Fine vertical nudge
export const SOLAR_RADIATION_STORM_DIAL_BG_COLOR = 'transparent';       // EDITABLE: Dial circle background color
export const SOLAR_RADIATION_STORM_DIAL_INNER_SHADOW = 'inset 0 0 1vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Dial inner shadow

// --- Typography & Text Positioning (JCV) ---
// Top Label ("RADIATION QUIET")
export const SOLAR_RADIATION_STORM_LABEL_FONT_FAMILY = "'euro', sans-serif"; // EDITABLE: Top label font-family
export const SOLAR_RADIATION_STORM_LABEL_FONT_SIZE_DESKTOP = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)'; // EDITABLE Desktop: Top label font size
export const SOLAR_RADIATION_STORM_LABEL_FONT_SIZE_MOBILE = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)';  // EDITABLE Mobile: Top label font size
export const SOLAR_RADIATION_STORM_LABEL_LINE_HEIGHT_DESKTOP = 1.0;     // EDITABLE Desktop: Top label line height
export const SOLAR_RADIATION_STORM_LABEL_LINE_HEIGHT_MOBILE = 1.0;      // EDITABLE Mobile: Top label line height
export const SOLAR_RADIATION_STORM_LABEL_LETTER_SPACING_DESKTOP = '0.05vw'; // EDITABLE Desktop: Top label letter spacing
export const SOLAR_RADIATION_STORM_LABEL_LETTER_SPACING_MOBILE = '0.05vw';  // EDITABLE Mobile: Top label letter spacing
export const SOLAR_RADIATION_STORM_LABEL_OFFSET_Y_DESKTOP = '0vw';      // EDITABLE Desktop: Fine vertical nudge
export const SOLAR_RADIATION_STORM_LABEL_OFFSET_Y_MOBILE = '0vw';       // EDITABLE Mobile: Fine vertical nudge
export const SOLAR_RADIATION_STORM_GAP_LABEL_TO_CLASS_DESKTOP = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)'; // EDITABLE Desktop: Gap to class
export const SOLAR_RADIATION_STORM_GAP_LABEL_TO_CLASS_MOBILE = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)';  // EDITABLE Mobile: Gap to class

// Middle Giant Class ("S0")
export const SOLAR_RADIATION_STORM_CLASS_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE: Giant class font-family
export const SOLAR_RADIATION_STORM_CLASS_FONT_SIZE_DESKTOP = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)'; // EDITABLE Desktop: Giant class text font size
export const SOLAR_RADIATION_STORM_CLASS_FONT_SIZE_MOBILE = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)';  // EDITABLE Mobile: Giant class text font size
export const SOLAR_RADIATION_STORM_CLASS_LINE_HEIGHT_DESKTOP = 0.82;    // EDITABLE Desktop: Giant class line height
export const SOLAR_RADIATION_STORM_CLASS_LINE_HEIGHT_MOBILE = 0.82;     // EDITABLE Mobile: Giant class line height
export const SOLAR_RADIATION_STORM_CLASS_OFFSET_Y_DESKTOP = '0vw';      // EDITABLE Desktop: Fine vertical nudge
export const SOLAR_RADIATION_STORM_CLASS_OFFSET_Y_MOBILE = '0vw';       // EDITABLE Mobile: Fine vertical nudge
export const SOLAR_RADIATION_STORM_GAP_CLASS_TO_VALUE_DESKTOP = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)'; // EDITABLE Desktop: Gap to bottom value
export const SOLAR_RADIATION_STORM_GAP_CLASS_TO_VALUE_MOBILE = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)';  // EDITABLE Mobile: Gap to bottom value

// Bottom Value ("0.2 pfu")
export const SOLAR_RADIATION_STORM_UNIT = ' pfu';                       // EDITABLE: Proton Flux Unit symbol (' pfu', 'pfu', or '')
export const SOLAR_RADIATION_STORM_VALUE_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE: Bottom value font-family
export const SOLAR_RADIATION_STORM_VALUE_FONT_SIZE_DESKTOP = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)'; // EDITABLE Desktop: Bottom value font size
export const SOLAR_RADIATION_STORM_VALUE_FONT_SIZE_MOBILE = 'calc(var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)';  // EDITABLE Mobile: Bottom value font size
export const SOLAR_RADIATION_STORM_VALUE_LINE_HEIGHT_DESKTOP = 0.92;    // EDITABLE Desktop: Bottom value line height
export const SOLAR_RADIATION_STORM_VALUE_LINE_HEIGHT_MOBILE = 0.92;     // EDITABLE Mobile: Bottom value line height
export const SOLAR_RADIATION_STORM_VALUE_LETTER_SPACING_DESKTOP = '-0.02vw'; // EDITABLE Desktop: Bottom value letter spacing
export const SOLAR_RADIATION_STORM_VALUE_LETTER_SPACING_MOBILE = '-0.04vw';  // EDITABLE Mobile: Bottom value letter spacing
export const SOLAR_RADIATION_STORM_VALUE_OFFSET_Y_DESKTOP = '-.5vw';    // EDITABLE Desktop: Fine vertical nudge
export const SOLAR_RADIATION_STORM_VALUE_OFFSET_Y_MOBILE = '-.5vw';     // EDITABLE Mobile: Fine vertical nudge

// Overall Content Block Alignment
export const SOLAR_RADIATION_STORM_CONTENT_OFFSET_Y_DESKTOP = '0vw';    // EDITABLE Desktop: Vertical nudge for inner content
export const SOLAR_RADIATION_STORM_CONTENT_OFFSET_Y_MOBILE = '0vw';     // EDITABLE Mobile: Vertical nudge for inner content

// Sublabel Below Dial
export const SOLAR_RADIATION_STORM_SUBLABEL_ENABLED = true;             // EDITABLE: Enable/disable sublabel below dial
export const SOLAR_RADIATION_STORM_SUBLABEL_MODE = 'dynamic';           // EDITABLE: 'dynamic' (changes with level) or 'static'
export const SOLAR_RADIATION_STORM_ARROW_MODE = 'trend';                // EDITABLE: 'trend' or 'static'
export const SOLAR_RADIATION_STORM_SUBLABEL_TEXT_DESKTOP = 'Solar Radiation'; // EDITABLE Desktop: Static fallback text
export const SOLAR_RADIATION_STORM_SUBLABEL_TEXT_MOBILE = 'Solar Radiation';  // EDITABLE Mobile: Static fallback text
export const SOLAR_RADIATION_STORM_SUBLABEL_FONT_FAMILY = "var(--sun-label-font-family, 'light', sans-serif)"; // EDITABLE: Font family
export const SOLAR_RADIATION_STORM_SUBLABEL_FONT_SIZE_DESKTOP = '1.35vw'; // EDITABLE Desktop: Sublabel font size
export const SOLAR_RADIATION_STORM_SUBLABEL_FONT_SIZE_MOBILE = '1.95vw';  // EDITABLE Mobile: Sublabel font size
export const SOLAR_RADIATION_STORM_SUBLABEL_LINE_HEIGHT_DESKTOP = 1.05; // EDITABLE Desktop: Sublabel line height
export const SOLAR_RADIATION_STORM_SUBLABEL_LINE_HEIGHT_MOBILE = 0.8;   // EDITABLE Mobile: Sublabel line height
export const SOLAR_RADIATION_STORM_SUBLABEL_LETTER_SPACING_DESKTOP = '0.04vw'; // EDITABLE Desktop: Sublabel letter spacing
export const SOLAR_RADIATION_STORM_SUBLABEL_LETTER_SPACING_MOBILE = '0.04vw';  // EDITABLE Mobile: Sublabel letter spacing
export const SOLAR_RADIATION_STORM_SUBLABEL_COLOR = 'auto';             // EDITABLE: 'auto' (matches dial color) or custom CSS color
export const SOLAR_RADIATION_STORM_SUBLABEL_MARGIN_TOP_DESKTOP = '0.6vw'; // EDITABLE Desktop: Margin top below dial circle
export const SOLAR_RADIATION_STORM_SUBLABEL_MARGIN_TOP_MOBILE = '1.2vw';  // EDITABLE Mobile: Margin top below dial circle
export const SOLAR_RADIATION_STORM_PEAK_TIME_MANUAL = '6h 45m ago';     // EDITABLE: Manual/fallback elapsed time since daily peak
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_MARGIN_TOP_DESKTOP = '1.5vw'; // EDITABLE Desktop: Margin top for the PEAK line
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_MARGIN_TOP_MOBILE = '3.0vw';  // EDITABLE Mobile: Margin top for the PEAK line
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_VALUE_MARGIN_TOP_DESKTOP = '0vw'; // EDITABLE Desktop: Margin top between PEAK class and value
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_VALUE_MARGIN_TOP_MOBILE = '1.0vw'; // EDITABLE Mobile: Margin top between PEAK class and value
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_TIME_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 3rd peak line ("6h 45m ago") font family
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_TIME_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 3rd peak line font size
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_TIME_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 3rd peak line font size
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_TIME_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between peak value and time-since-peak
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_TIME_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between peak value and time-since-peak
export const SOLAR_RADIATION_STORM_PEAK_DURATION_MANUAL = 'for 1h 13m';              // EDITABLE: Manual/fallback duration of daily peak division
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_DURATION_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 4th peak line ("for 1h 13m") font family
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_DURATION_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 4th peak line font size
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_DURATION_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 4th peak line font size
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_DURATION_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between time-since-peak and peak duration
export const SOLAR_RADIATION_STORM_SUBLABEL_PEAK_DURATION_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between time-since-peak and peak duration
export const SOLAR_RADIATION_STORM_SUBLABEL_OFFSET_Y_DESKTOP = '0vw';   // EDITABLE Desktop: Fine vertical nudge
export const SOLAR_RADIATION_STORM_SUBLABEL_OFFSET_Y_MOBILE = '0vw';    // EDITABLE Mobile: Fine vertical nudge
export const SOLAR_RADIATION_STORM_SUBLABEL_WIDTH_DESKTOP = '100%';     // EDITABLE Desktop: Sublabel width
export const SOLAR_RADIATION_STORM_SUBLABEL_WIDTH_MOBILE = '120%';      // EDITABLE Mobile: Sublabel width
export const SOLAR_RADIATION_STORM_SUBLABEL_MAX_WIDTH_DESKTOP = 'var(--solar-radiation-storm-dial-size, var(--celestial-dial-size, 13.5vw))'; // EDITABLE Desktop: Max width boundary
export const SOLAR_RADIATION_STORM_SUBLABEL_MAX_WIDTH_MOBILE = 'none';  // EDITABLE Mobile: Max width boundary

// Dynamic Live Impact Sublabels per Level
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S0_ARROW = 'up';        // EDITABLE: Default arrow direction ('up' or 'down')
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S0_TEXT = 'Space is Quiet'; // EDITABLE: Situation text (User requested: "↑ Space is Quiet")
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S1_ARROW = 'up';        // EDITABLE: Fallback arrow direction
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S1_TEXT = 'Minor Radiation Risk'; // EDITABLE: Situation text
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S2_ARROW = 'up';        // EDITABLE: Fallback arrow direction
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S2_TEXT = 'Infrequent Events'; // EDITABLE: Situation text
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S3_ARROW = 'up';        // EDITABLE: Fallback arrow direction
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S3_TEXT = 'Radiation Advisory'; // EDITABLE: Situation text
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S4_ARROW = 'up';        // EDITABLE: Fallback arrow direction
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S4_TEXT = 'High Radiation Alert'; // EDITABLE: Situation text
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S5_ARROW = 'up';        // EDITABLE: Fallback arrow direction
export const SOLAR_RADIATION_STORM_IMPACT_LEVEL_S5_TEXT = 'Extreme Radiation Threat'; // EDITABLE: Situation text

// Aliases for backwards compatibility with SOLAR_FLARE_2
export const SOLAR_FLARE_2_DIAL_ENABLED = SOLAR_RADIATION_STORM_DIAL_ENABLED;
const SOLAR_FLARE_2_MODE = SOLAR_RADIATION_STORM_MODE;
const SOLAR_FLARE_2_CLASS_MANUAL = SOLAR_RADIATION_STORM_CLASS_MANUAL;
const SOLAR_FLARE_2_VALUE_MANUAL = SOLAR_RADIATION_STORM_VALUE_MANUAL;
const SOLAR_FLARE_2_PEAK_CLASS_MANUAL = SOLAR_RADIATION_STORM_PEAK_CLASS_MANUAL;
const SOLAR_FLARE_2_PEAK_VALUE_MANUAL = SOLAR_RADIATION_STORM_PEAK_VALUE_MANUAL;
const SOLAR_FLARE_2_CLICK_CYCLES_CLASSES = SOLAR_RADIATION_STORM_CLICK_CYCLES_CLASSES;
const SOLAR_FLARE_2_AUTO_REFRESH_MS = SOLAR_RADIATION_STORM_AUTO_REFRESH_MS;
const SOLAR_FLARE_2_MARGIN_TOP_DESKTOP = SOLAR_RADIATION_STORM_MARGIN_TOP_DESKTOP;
const SOLAR_FLARE_2_MARGIN_TOP_MOBILE = SOLAR_RADIATION_STORM_MARGIN_TOP_MOBILE;
const SOLAR_FLARE_2_DIAL_SIZE_DESKTOP = SOLAR_RADIATION_STORM_DIAL_SIZE_DESKTOP;
const SOLAR_FLARE_2_DIAL_SIZE_MOBILE = SOLAR_RADIATION_STORM_DIAL_SIZE_MOBILE;
const SOLAR_FLARE_2_OFFSET_X_DESKTOP = SOLAR_RADIATION_STORM_OFFSET_X_DESKTOP;
const SOLAR_FLARE_2_OFFSET_X_MOBILE = SOLAR_RADIATION_STORM_OFFSET_X_MOBILE;
const SOLAR_FLARE_2_OFFSET_Y_DESKTOP = SOLAR_RADIATION_STORM_OFFSET_Y_DESKTOP;
const SOLAR_FLARE_2_OFFSET_Y_MOBILE = SOLAR_RADIATION_STORM_OFFSET_Y_MOBILE;
const SOLAR_FLARE_2_DIAL_BG_COLOR = SOLAR_RADIATION_STORM_DIAL_BG_COLOR;
const SOLAR_FLARE_2_DIAL_INNER_SHADOW = SOLAR_RADIATION_STORM_DIAL_INNER_SHADOW;

// =========================================================================
// --- EDITABLE: Radio Blackout (R-Scale) Dial Config (JCV) ---
// Replaces the right flanking dial (UK) in the Celestial row
// =========================================================================
export const RADIO_BLACKOUT_DIAL_ENABLED = true;                      // EDITABLE: Enable/disable Radio Blackout dial in celestial row
export const RADIO_BLACKOUT_MODE = 'live';                            // EDITABLE: 'live' (NOAA SWPC real-time) or 'manual' (uses manual class/value below)
export const RADIO_BLACKOUT_CLASS_MANUAL = 'R2';                      // EDITABLE: Manual test class: 'R0', 'R1', 'R2', 'R3', 'R4', 'R5'
export const RADIO_BLACKOUT_VALUE_MANUAL = 2.8;                       // EDITABLE: Manual test value in dB (e.g. 2.8db matches mockup)
export const RADIO_BLACKOUT_CLICK_CYCLES_CLASSES = true;              // EDITABLE: Click/tap dial to cycle through test levels (R0 -> R1 -> R2 -> R3 -> R4 -> R5 -> Live)
export const RADIO_BLACKOUT_AUTO_REFRESH_MS = 60000;                  // EDITABLE: Polling interval in ms for live NOAA blackout data

// --- Temperature Colors per Radio Blackout Level (JCV) ---
// Assign numeric temperature degree (maps directly to app's TEMP_COLORS palette)
// OR assign a custom CSS color string (e.g. 'hsl(30, 100%, 50%)', '#f60')
export const RADIO_BLACKOUT_COLOR_LEVEL_R0 = 55;                      // EDITABLE: Level R0 (No Fade / Normal) temperature color (50s green)
export const RADIO_BLACKOUT_COLOR_LEVEL_R1 = 75;                      // EDITABLE: Level R1 (Weak Fade) temperature color (70s yellow-gold)
export const RADIO_BLACKOUT_COLOR_LEVEL_R2 = 85;                      // EDITABLE: Level R2 (Partial Fade) temperature color (80s orange, matches mockup)
export const RADIO_BLACKOUT_COLOR_LEVEL_R3 = 95;                      // EDITABLE: Level R3 (Strong Fade) temperature color (90s tomato coral/red)
export const RADIO_BLACKOUT_COLOR_LEVEL_R4 = 105;                     // EDITABLE: Level R4 (Severe Fade) temperature color (100s vibrant red)
export const RADIO_BLACKOUT_COLOR_LEVEL_R5 = -5;                      // EDITABLE: Level R5 (Extreme Fade) temperature color (Below 0 shocking magenta)
export const RADIO_BLACKOUT_COLOR_OVERRIDE = null;                    // EDITABLE: Optional universal color override (e.g. null, 85, or '#f60')

// --- Level Descriptive Labels (JCV) ---
export const RADIO_BLACKOUT_LABEL_R0_LINE1 = 'NO';                    // EDITABLE: Line 1 label for R0
export const RADIO_BLACKOUT_LABEL_R0_LINE2 = 'FADE';                  // EDITABLE: Line 2 label for R0
export const RADIO_BLACKOUT_LABEL_R1_LINE1 = 'WEAK';                  // EDITABLE: Line 1 label for R1
export const RADIO_BLACKOUT_LABEL_R1_LINE2 = 'FADE';                  // EDITABLE: Line 2 label for R1
export const RADIO_BLACKOUT_LABEL_R2_LINE1 = 'PARTIAL';               // EDITABLE: Line 1 label for R2 (matches mockup)
export const RADIO_BLACKOUT_LABEL_R2_LINE2 = 'FADE';                  // EDITABLE: Line 2 label for R2 (matches mockup)
export const RADIO_BLACKOUT_LABEL_R3_LINE1 = 'STRONG';                // EDITABLE: Line 1 label for R3
export const RADIO_BLACKOUT_LABEL_R3_LINE2 = 'FADE';                  // EDITABLE: Line 2 label for R3
export const RADIO_BLACKOUT_LABEL_R4_LINE1 = 'SEVERE';                // EDITABLE: Line 1 label for R4
export const RADIO_BLACKOUT_LABEL_R4_LINE2 = 'FADE';                  // EDITABLE: Line 2 label for R4
export const RADIO_BLACKOUT_LABEL_R5_LINE1 = 'EXTREME';               // EDITABLE: Line 1 label for R5
export const RADIO_BLACKOUT_LABEL_R5_LINE2 = 'FADE';                  // EDITABLE: Line 2 label for R5

// --- Circular Progress Ring & Track (JCV) ---
export const RADIO_BLACKOUT_START_ANGLE_DEG = 90;                     // EDITABLE: Arc start angle (90deg in SVG = 6 o'clock / lowest point)
export const RADIO_BLACKOUT_TRACK_COLOR = 'rgba(255, 255, 255, 0.22)';// EDITABLE: Background circular track ring color
export const RADIO_BLACKOUT_TRACK_STROKE_WIDTH_DESKTOP = 4.0;         // EDITABLE Desktop: SVG track stroke thickness
export const RADIO_BLACKOUT_TRACK_STROKE_WIDTH_MOBILE = 4.0;          // EDITABLE Mobile: SVG track stroke thickness
export const RADIO_BLACKOUT_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0;      // EDITABLE Desktop: SVG active progress stroke thickness
export const RADIO_BLACKOUT_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;       // EDITABLE Mobile: SVG active progress stroke thickness
export const RADIO_BLACKOUT_STROKE_LINECAP = 'round';                 // EDITABLE: Progress arc end cap ('butt' or 'round')
export const RADIO_BLACKOUT_ANIM_DURATION_S = 0.8;                    // EDITABLE: Transition duration in seconds for arc updates

// --- Dial Frame & Sizing (JCV) ---
export const RADIO_BLACKOUT_DIAL_SIZE_DESKTOP = 'auto';               // EDITABLE Desktop: 'auto' (matches var(--celestial-dial-size)) or custom vw
export const RADIO_BLACKOUT_DIAL_SIZE_MOBILE = 'auto';                // EDITABLE Mobile: 'auto' or custom vw
export const RADIO_BLACKOUT_OFFSET_X_DESKTOP = '-1.5vw';                 // EDITABLE Desktop: Fine horizontal nudge for dial circle
export const RADIO_BLACKOUT_OFFSET_X_MOBILE = '-3vw';                  // EDITABLE Mobile: Fine horizontal nudge
export const RADIO_BLACKOUT_OFFSET_Y_DESKTOP = '0vw';                 // EDITABLE Desktop: Fine vertical nudge for dial circle
export const RADIO_BLACKOUT_OFFSET_Y_MOBILE = '0vw';                  // EDITABLE Mobile: Fine vertical nudge
export const RADIO_BLACKOUT_DIAL_BG_COLOR = 'transparent';            // EDITABLE: Dial circle background color
export const RADIO_BLACKOUT_DIAL_INNER_SHADOW = 'inset 0 0 1vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Dial inner shadow

// --- Typography & Text Positioning (JCV) ---
// Top Label ("PARTIAL FADE")
export const RADIO_BLACKOUT_LABEL_FONT_FAMILY = "'euro', sans-serif"; // EDITABLE: Top label font-family ("euro" = EurostileExtended)
export const RADIO_BLACKOUT_LABEL_FONT_SIZE_DESKTOP = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)'; // EDITABLE Desktop: Top label font size
export const RADIO_BLACKOUT_LABEL_FONT_SIZE_MOBILE = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)';  // EDITABLE Mobile: Top label font size
export const RADIO_BLACKOUT_LABEL_LINE_HEIGHT = 1.0;                  // EDITABLE: Top label line height
export const RADIO_BLACKOUT_LABEL_LETTER_SPACING_DESKTOP = '0.05vw';  // EDITABLE Desktop: Top label letter spacing
export const RADIO_BLACKOUT_LABEL_LETTER_SPACING_MOBILE = '0.05vw';   // EDITABLE Mobile: Top label letter spacing
export const RADIO_BLACKOUT_LABEL_OFFSET_Y_DESKTOP = '0vw';           // EDITABLE Desktop: Fine vertical nudge for top label
export const RADIO_BLACKOUT_LABEL_OFFSET_Y_MOBILE = '0vw';            // EDITABLE Mobile: Fine vertical nudge for top label
export const RADIO_BLACKOUT_GAP_LABEL_TO_CLASS_DESKTOP = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)'; // EDITABLE Desktop: Gap between label and giant class text
export const RADIO_BLACKOUT_GAP_LABEL_TO_CLASS_MOBILE = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)';  // EDITABLE Mobile: Gap between label and giant class text

// Middle Giant Class ("R2")
export const RADIO_BLACKOUT_CLASS_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE: Giant class font-family ("euro-bold" = EurostileExtendedBlack)
export const RADIO_BLACKOUT_CLASS_FONT_SIZE_DESKTOP = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)'; // EDITABLE Desktop: Giant class text font size
export const RADIO_BLACKOUT_CLASS_FONT_SIZE_MOBILE = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)';  // EDITABLE Mobile: Giant class text font size
export const RADIO_BLACKOUT_CLASS_LINE_HEIGHT = 0.82;                 // EDITABLE: Giant class line height
export const RADIO_BLACKOUT_CLASS_OFFSET_Y_DESKTOP = '0vw';           // EDITABLE Desktop: Fine vertical nudge for giant class text
export const RADIO_BLACKOUT_CLASS_OFFSET_Y_MOBILE = '0vw';            // EDITABLE Mobile: Fine vertical nudge for giant class text
export const RADIO_BLACKOUT_GAP_CLASS_TO_VALUE_DESKTOP = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)'; // EDITABLE Desktop: Gap between giant class and bottom value
export const RADIO_BLACKOUT_GAP_CLASS_TO_VALUE_MOBILE = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)';  // EDITABLE Mobile: Gap between giant class and bottom value

// Bottom Value ("2.8dB")
export const RADIO_BLACKOUT_UNIT = 'dB';                              // EDITABLE: SI/IEEE decibel unit symbol ('dB', 'db', or '')
export const RADIO_BLACKOUT_TWO_SIG_DIGITS = true;                    // EDITABLE: If true, formats to 2 significant digits (e.g. 2.8dB, 16dB vs 16.0dB) to avoid circle crowding
export const RADIO_BLACKOUT_VALUE_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE: Bottom value font-family ("euro-bold" = EurostileExtendedBlack)
export const RADIO_BLACKOUT_VALUE_FONT_SIZE_DESKTOP = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)'; // EDITABLE Desktop: Bottom value font size
export const RADIO_BLACKOUT_VALUE_FONT_SIZE_MOBILE = 'calc(var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)';  // EDITABLE Mobile: Bottom value font size
export const RADIO_BLACKOUT_VALUE_LINE_HEIGHT = 0.92;                 // EDITABLE: Bottom value line height
export const RADIO_BLACKOUT_VALUE_LETTER_SPACING_DESKTOP = '-0.03vw'; // EDITABLE Desktop: Bottom value letter spacing
export const RADIO_BLACKOUT_VALUE_LETTER_SPACING_MOBILE = '-0.06vw';  // EDITABLE Mobile: Bottom value letter spacing
export const RADIO_BLACKOUT_VALUE_OFFSET_Y_DESKTOP = '-.5vw';           // EDITABLE Desktop: Fine vertical nudge for bottom value
export const RADIO_BLACKOUT_VALUE_OFFSET_Y_MOBILE = '-.5vw';            // EDITABLE Mobile: Fine vertical nudge for bottom value

// Overall Content Block Alignment
export const RADIO_BLACKOUT_CONTENT_OFFSET_Y_DESKTOP = '0vw';         // EDITABLE Desktop: Vertical nudge for entire text block inside dial
export const RADIO_BLACKOUT_CONTENT_OFFSET_Y_MOBILE = '0vw';          // EDITABLE Mobile: Vertical nudge for entire text block inside dial

// Sublabel Below Dial (Strategy 3: Live Impact)
export const RADIO_BLACKOUT_SUBLABEL_ENABLED = true;                  // EDITABLE: Enable/disable live impact label below dial
export const RADIO_BLACKOUT_SUBLABEL_MODE = 'dynamic';                // EDITABLE: 'dynamic' (strategy 3: changes with level) or 'static' (uses static text below)
export const RADIO_BLACKOUT_SUBLABEL_TEXT_DESKTOP = 'Radio Blackout'; // EDITABLE Desktop: Static fallback text
export const RADIO_BLACKOUT_SUBLABEL_TEXT_MOBILE = 'Radio Blackout';  // EDITABLE Mobile: Static fallback text
export const RADIO_BLACKOUT_SUBLABEL_FONT_FAMILY = "var(--sun-label-font-family, 'light', sans-serif)"; // EDITABLE: Font family ('light', 'euro', 'bold', etc.)
export const RADIO_BLACKOUT_SUBLABEL_FONT_SIZE_DESKTOP = '1.35vw';     // EDITABLE Desktop: Sublabel font size
export const RADIO_BLACKOUT_SUBLABEL_FONT_SIZE_MOBILE = '1.95vw';      // EDITABLE Mobile: Sublabel font size
export const RADIO_BLACKOUT_SUBLABEL_LINE_HEIGHT_DESKTOP = 1.05;      // EDITABLE Desktop: Sublabel line height for multi-line
export const RADIO_BLACKOUT_SUBLABEL_LINE_HEIGHT_MOBILE = 0.8;       // EDITABLE Mobile: Sublabel line height for multi-line
export const RADIO_BLACKOUT_SUBLABEL_LETTER_SPACING_DESKTOP = '0.04vw';// EDITABLE Desktop: Sublabel letter spacing
export const RADIO_BLACKOUT_SUBLABEL_LETTER_SPACING_MOBILE = '0.04vw'; // EDITABLE Mobile: Sublabel letter spacing
export const RADIO_BLACKOUT_SUBLABEL_COLOR = 'auto';                  // EDITABLE: 'auto' (matches dial color) or custom CSS color (e.g. 'rgba(255, 255, 255, 0.70)')
export const RADIO_BLACKOUT_SUBLABEL_MARGIN_TOP_DESKTOP = '0.6vw';    // EDITABLE Desktop: Margin top below dial circle
export const RADIO_BLACKOUT_SUBLABEL_MARGIN_TOP_MOBILE = '1.2vw';     // EDITABLE Mobile: Margin top below dial circle
export const RADIO_BLACKOUT_PEAK_TIME_MANUAL = '6h 45m ago';            // EDITABLE: Manual/fallback elapsed time since daily peak
export const RADIO_BLACKOUT_SUBLABEL_PEAK_MARGIN_TOP_DESKTOP = '1.5vw'; // EDITABLE Desktop: Margin top for the PEAK line
export const RADIO_BLACKOUT_SUBLABEL_PEAK_MARGIN_TOP_MOBILE = '3.0vw';  // EDITABLE Mobile: Margin top for the PEAK line
export const RADIO_BLACKOUT_SUBLABEL_PEAK_VALUE_MARGIN_TOP_DESKTOP = '0vw'; // EDITABLE Desktop: Margin top between PEAK class and value
export const RADIO_BLACKOUT_SUBLABEL_PEAK_VALUE_MARGIN_TOP_MOBILE = '1.0vw';  // EDITABLE Mobile: Margin top between PEAK class and value
export const RADIO_BLACKOUT_SUBLABEL_PEAK_TIME_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 3rd peak line ("6h 45m ago") font family
export const RADIO_BLACKOUT_SUBLABEL_PEAK_TIME_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 3rd peak line font size
export const RADIO_BLACKOUT_SUBLABEL_PEAK_TIME_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 3rd peak line font size
export const RADIO_BLACKOUT_SUBLABEL_PEAK_TIME_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between peak value and time-since-peak
export const RADIO_BLACKOUT_SUBLABEL_PEAK_TIME_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between peak value and time-since-peak
export const RADIO_BLACKOUT_PEAK_DURATION_MANUAL = 'for 1h 13m';              // EDITABLE: Manual/fallback duration of daily peak division
export const RADIO_BLACKOUT_SUBLABEL_PEAK_DURATION_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 4th peak line ("for 1h 13m") font family
export const RADIO_BLACKOUT_SUBLABEL_PEAK_DURATION_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 4th peak line font size
export const RADIO_BLACKOUT_SUBLABEL_PEAK_DURATION_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 4th peak line font size
export const RADIO_BLACKOUT_SUBLABEL_PEAK_DURATION_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between time-since-peak and peak duration
export const RADIO_BLACKOUT_SUBLABEL_PEAK_DURATION_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between time-since-peak and peak duration
export const RADIO_BLACKOUT_SUBLABEL_OFFSET_Y_DESKTOP = '0vw';        // EDITABLE Desktop: Fine vertical nudge
export const RADIO_BLACKOUT_SUBLABEL_OFFSET_Y_MOBILE = '0vw';         // EDITABLE Mobile: Fine vertical nudge
export const RADIO_BLACKOUT_SUBLABEL_WIDTH_DESKTOP = '100%';          // EDITABLE Desktop: Sublabel width
export const RADIO_BLACKOUT_SUBLABEL_WIDTH_MOBILE = '120%';           // EDITABLE Mobile: Sublabel width
export const RADIO_BLACKOUT_SUBLABEL_MAX_WIDTH_DESKTOP = 'var(--radio-blackout-dial-size, var(--celestial-dial-size, 13.5vw))'; // EDITABLE Desktop: Max width boundary
export const RADIO_BLACKOUT_SUBLABEL_MAX_WIDTH_MOBILE = 'none';       // EDITABLE Mobile: Max width boundary (none allows wider label)

// Dynamic Trend Arrow Control
export const RADIO_BLACKOUT_ARROW_MODE = 'trend';                     // EDITABLE: 'trend' (real live data trend: up/down based on recent flux history) or 'static' (uses level arrow constants below)

// Strategy 3: Dynamic Live Impact Sublabels per Radio Blackout Level (Static Fallback / Threshold Defaults)
export const RADIO_BLACKOUT_IMPACT_LEVEL_R0_ARROW = 'down';           // EDITABLE: Fallback arrow direction ('up' or 'down')
export const RADIO_BLACKOUT_IMPACT_LEVEL_R0_TEXT = 'All Bands Clear'; // EDITABLE: Situation text
export const RADIO_BLACKOUT_IMPACT_LEVEL_R1_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const RADIO_BLACKOUT_IMPACT_LEVEL_R1_TEXT = 'Minor HF Noise';  // EDITABLE: Situation text
export const RADIO_BLACKOUT_IMPACT_LEVEL_R2_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const RADIO_BLACKOUT_IMPACT_LEVEL_R2_TEXT = 'HF Signal Loss';  // EDITABLE: Situation text
export const RADIO_BLACKOUT_IMPACT_LEVEL_R3_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const RADIO_BLACKOUT_IMPACT_LEVEL_R3_TEXT = 'Wide HF Outage';  // EDITABLE: Situation text
export const RADIO_BLACKOUT_IMPACT_LEVEL_R4_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const RADIO_BLACKOUT_IMPACT_LEVEL_R4_TEXT = 'Major Day Outage';// EDITABLE: Situation text
export const RADIO_BLACKOUT_IMPACT_LEVEL_R5_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const RADIO_BLACKOUT_IMPACT_LEVEL_R5_TEXT = 'Total Dayside<br>Blackout'; // EDITABLE: Situation text

// =========================================================================
// --- EDITABLE: Geomagnetic Storm (G-Scale) Dial Config (JCV) ---
// Replaces the right flanking dial (UK) in the Celestial row
// =========================================================================
// const GEOMAGNETIC_STORM_DIAL_ENABLED = true;                      // EDITABLE: Enable/disable Geomagnetic Storm dial in celestial row (Moved to line 7768)
export const GEOMAGNETIC_STORM_MODE = 'live';                            // EDITABLE: 'live' (NOAA SWPC real-time) or 'manual' (uses manual class/value below)
export const GEOMAGNETIC_STORM_CLASS_MANUAL = 'G2';                      // EDITABLE: Manual test class: 'G0', 'G1', 'G2', 'G3', 'G4', 'G5'
export const GEOMAGNETIC_STORM_VALUE_MANUAL = 2.8;                       // EDITABLE: Manual test value in dB (e.g. 2.8Kp matches mockup)
export const GEOMAGNETIC_STORM_CLICK_CYCLES_CLASSES = true;              // EDITABLE: Click/tap dial to cycle through test levels (G0 -> G1 -> G2 -> G3 -> G4 -> G5 -> Live)
export const GEOMAGNETIC_STORM_AUTO_REFRESH_MS = 60000;                  // EDITABLE: Polling interval in ms for live NOAA blackout data

// --- Temperature Colors per Geomagnetic Storm Level (JCV) ---
// Assign numeric temperature degree (maps directly to app's TEMP_COLORS palette)
// OR assign a custom CSS color string (e.g. 'hsl(120, 100%, 50%)', '#f60')
export const GEOMAGNETIC_STORM_COLOR_LEVEL_G0 = 55;                      // EDITABLE: Level G0 (Magnetic Quiet) temperature color (50s green)
export const GEOMAGNETIC_STORM_COLOR_LEVEL_G1 = 75;                      // EDITABLE: Level G1 (Minor Storm) temperature color (70s yellow-gold)
export const GEOMAGNETIC_STORM_COLOR_LEVEL_G2 = 85;                      // EDITABLE: Level G2 (Moderate Storm) temperature color (80s orange, matches mockup)
export const GEOMAGNETIC_STORM_COLOR_LEVEL_G3 = 95;                      // EDITABLE: Level G3 (Strong Storm) temperature color (90s tomato coral/red)
export const GEOMAGNETIC_STORM_COLOR_LEVEL_G4 = 105;                     // EDITABLE: Level G4 (Severe Storm) temperature color (100s vibrant red)
export const GEOMAGNETIC_STORM_COLOR_LEVEL_G5 = -5;                      // EDITABLE: Level G5 (Extreme Storm) temperature color (Below 0 shocking magenta)
export const GEOMAGNETIC_STORM_COLOR_OVERRIDE = null;                    // EDITABLE: Optional universal color override (e.g. null, 85, or '#f60')

// --- Level Descriptive Labels (JCV) ---
export const GEOMAGNETIC_STORM_LABEL_G0_LINE1 = 'MAGNETIC';              // EDITABLE: Line 1 label for G0
export const GEOMAGNETIC_STORM_LABEL_G0_LINE2 = 'QUIET';                 // EDITABLE: Line 2 label for G0
export const GEOMAGNETIC_STORM_LABEL_G1_LINE1 = 'MINOR';                 // EDITABLE: Line 1 label for G1
export const GEOMAGNETIC_STORM_LABEL_G1_LINE2 = 'STORM';                 // EDITABLE: Line 2 label for G1
export const GEOMAGNETIC_STORM_LABEL_G2_LINE1 = 'MODERATE';              // EDITABLE: Line 1 label for G2 
export const GEOMAGNETIC_STORM_LABEL_G2_LINE2 = 'STORM';                 // EDITABLE: Line 2 label for G2 
export const GEOMAGNETIC_STORM_LABEL_G3_LINE1 = 'STRONG';                // EDITABLE: Line 1 label for G3
export const GEOMAGNETIC_STORM_LABEL_G3_LINE2 = 'STORM';                 // EDITABLE: Line 2 label for G3
export const GEOMAGNETIC_STORM_LABEL_G4_LINE1 = 'SEVERE';                // EDITABLE: Line 1 label for G4
export const GEOMAGNETIC_STORM_LABEL_G4_LINE2 = 'STORM';                 // EDITABLE: Line 2 label for G4
export const GEOMAGNETIC_STORM_LABEL_G5_LINE1 = 'EXTREME';               // EDITABLE: Line 1 label for G5
export const GEOMAGNETIC_STORM_LABEL_G5_LINE2 = 'STORM';                 // EDITABLE: Line 2 label for G5

// --- Circular Progress Ring & Track (JCV) ---
export const GEOMAGNETIC_STORM_START_ANGLE_DEG = 90;                     // EDITABLE: Arc start angle (90deg in SVG = 6 o'clock / lowest point)
export const GEOMAGNETIC_STORM_TRACK_COLOR = 'rgba(255, 255, 255, 0.22)';// EDITABLE: Background circular track ring color
export const GEOMAGNETIC_STORM_TRACK_STROKE_WIDTH_DESKTOP = 4.0;         // EDITABLE Desktop: SVG track stroke thickness
export const GEOMAGNETIC_STORM_TRACK_STROKE_WIDTH_MOBILE = 4.0;          // EDITABLE Mobile: SVG track stroke thickness
export const GEOMAGNETIC_STORM_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0;      // EDITABLE Desktop: SVG active progress stroke thickness
export const GEOMAGNETIC_STORM_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;       // EDITABLE Mobile: SVG active progress stroke thickness
export const GEOMAGNETIC_STORM_STROKE_LINECAP = 'round';                 // EDITABLE: Progress arc end cap ('butt' or 'round')
export const GEOMAGNETIC_STORM_ANIM_DURATION_S = 0.8;                    // EDITABLE: Transition duration in seconds for arc updates

// --- Dial Frame & Sizing (JCV) ---
export const GEOMAGNETIC_STORM_DIAL_SIZE_DESKTOP = 'auto';               // EDITABLE Desktop: 'auto' (matches var(--celestial-dial-size)) or custom vw
export const GEOMAGNETIC_STORM_DIAL_SIZE_MOBILE = 'auto';                // EDITABLE Mobile: 'auto' or custom vw
export const GEOMAGNETIC_STORM_OFFSET_X_DESKTOP = '-1.5vw';                 // EDITABLE Desktop: Fine horizontal nudge for dial circle
export const GEOMAGNETIC_STORM_OFFSET_X_MOBILE = '-3vw';                  // EDITABLE Mobile: Fine horizontal nudge
export const GEOMAGNETIC_STORM_OFFSET_Y_DESKTOP = '0vw';                 // EDITABLE Desktop: Fine vertical nudge for dial circle
export const GEOMAGNETIC_STORM_OFFSET_Y_MOBILE = '0vw';                  // EDITABLE Mobile: Fine vertical nudge
export const GEOMAGNETIC_STORM_DIAL_BG_COLOR = 'transparent';            // EDITABLE: Dial circle background color
export const GEOMAGNETIC_STORM_DIAL_INNER_SHADOW = 'inset 0 0 1vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Dial inner shadow

// --- Typography & Text Positioning (JCV) ---
// Top Label ("PARTIAL FADE")
export const GEOMAGNETIC_STORM_LABEL_FONT_FAMILY = "'euro', sans-serif"; // EDITABLE: Top label font-family ("euro" = EurostileExtended)
export const GEOMAGNETIC_STORM_LABEL_FONT_SIZE_DESKTOP = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)'; // EDITABLE Desktop: Top label font size
export const GEOMAGNETIC_STORM_LABEL_FONT_SIZE_MOBILE = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)';  // EDITABLE Mobile: Top label font size
export const GEOMAGNETIC_STORM_LABEL_LINE_HEIGHT = 1.0;                  // EDITABLE: Top label line height
export const GEOMAGNETIC_STORM_LABEL_LETTER_SPACING_DESKTOP = '0.05vw';  // EDITABLE Desktop: Top label letter spacing
export const GEOMAGNETIC_STORM_LABEL_LETTER_SPACING_MOBILE = '0.05vw';   // EDITABLE Mobile: Top label letter spacing
export const GEOMAGNETIC_STORM_LABEL_OFFSET_Y_DESKTOP = '0vw';           // EDITABLE Desktop: Fine vertical nudge for top label
export const GEOMAGNETIC_STORM_LABEL_OFFSET_Y_MOBILE = '0vw';            // EDITABLE Mobile: Fine vertical nudge for top label
export const GEOMAGNETIC_STORM_GAP_LABEL_TO_CLASS_DESKTOP = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)'; // EDITABLE Desktop: Gap between label and giant class text
export const GEOMAGNETIC_STORM_GAP_LABEL_TO_CLASS_MOBILE = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)';  // EDITABLE Mobile: Gap between label and giant class text

// Middle Giant Class ("G2")
export const GEOMAGNETIC_STORM_CLASS_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE: Giant class font-family ("euro-bold" = EurostileExtendedBlack)
export const GEOMAGNETIC_STORM_CLASS_FONT_SIZE_DESKTOP = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)'; // EDITABLE Desktop: Giant class text font size
export const GEOMAGNETIC_STORM_CLASS_FONT_SIZE_MOBILE = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)';  // EDITABLE Mobile: Giant class text font size
export const GEOMAGNETIC_STORM_CLASS_LINE_HEIGHT = 0.82;                 // EDITABLE: Giant class line height
export const GEOMAGNETIC_STORM_CLASS_OFFSET_Y_DESKTOP = '0vw';           // EDITABLE Desktop: Fine vertical nudge for giant class text
export const GEOMAGNETIC_STORM_CLASS_OFFSET_Y_MOBILE = '0vw';            // EDITABLE Mobile: Fine vertical nudge for giant class text
export const GEOMAGNETIC_STORM_GAP_CLASS_TO_VALUE_DESKTOP = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)'; // EDITABLE Desktop: Gap between giant class and bottom value
export const GEOMAGNETIC_STORM_GAP_CLASS_TO_VALUE_MOBILE = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)';  // EDITABLE Mobile: Gap between giant class and bottom value

// Bottom Value ("2.8Kp")
export const GEOMAGNETIC_STORM_UNIT = 'Kp';                              // EDITABLE: SI/IEEE decibel unit symbol ('dB', 'Kp', or '')
export const GEOMAGNETIC_STORM_TWO_SIG_DIGITS = true;                    // EDITABLE: If true, formats to 2 significant digits (e.g. 2.8Kp, 16Kp vs 16.0Kp) to avoid circle crowding
export const GEOMAGNETIC_STORM_VALUE_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE: Bottom value font-family ("euro-bold" = EurostileExtendedBlack)
export const GEOMAGNETIC_STORM_VALUE_FONT_SIZE_DESKTOP = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)'; // EDITABLE Desktop: Bottom value font size
export const GEOMAGNETIC_STORM_VALUE_FONT_SIZE_MOBILE = 'calc(var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)';  // EDITABLE Mobile: Bottom value font size
export const GEOMAGNETIC_STORM_VALUE_LINE_HEIGHT = 0.92;                 // EDITABLE: Bottom value line height
export const GEOMAGNETIC_STORM_VALUE_LETTER_SPACING_DESKTOP = '-0.03vw'; // EDITABLE Desktop: Bottom value letter spacing
export const GEOMAGNETIC_STORM_VALUE_LETTER_SPACING_MOBILE = '-0.06vw';  // EDITABLE Mobile: Bottom value letter spacing
export const GEOMAGNETIC_STORM_VALUE_OFFSET_Y_DESKTOP = '-.5vw';           // EDITABLE Desktop: Fine vertical nudge for bottom value
export const GEOMAGNETIC_STORM_VALUE_OFFSET_Y_MOBILE = '-.5vw';            // EDITABLE Mobile: Fine vertical nudge for bottom value

// Overall Content Block Alignment
export const GEOMAGNETIC_STORM_CONTENT_OFFSET_Y_DESKTOP = '0vw';         // EDITABLE Desktop: Vertical nudge for entire text block inside dial
export const GEOMAGNETIC_STORM_CONTENT_OFFSET_Y_MOBILE = '0vw';          // EDITABLE Mobile: Vertical nudge for entire text block inside dial

// Sublabel Below Dial (Strategy 3: Live Impact)
export const GEOMAGNETIC_STORM_SUBLABEL_ENABLED = true;                  // EDITABLE: Enable/disable live impact label below dial
export const GEOMAGNETIC_STORM_SUBLABEL_MODE = 'dynamic';                // EDITABLE: 'dynamic' (strategy 3: changes with level) or 'static' (uses static text below)
export const GEOMAGNETIC_STORM_SUBLABEL_TEXT_DESKTOP = 'Geomagnetic Storm'; // EDITABLE Desktop: Static fallback text
export const GEOMAGNETIC_STORM_SUBLABEL_TEXT_MOBILE = 'Geomagnetic Storm';  // EDITABLE Mobile: Static fallback text
export const GEOMAGNETIC_STORM_SUBLABEL_FONT_FAMILY = "var(--sun-label-font-family, 'light', sans-serif)"; // EDITABLE: Font family ('light', 'euro', 'bold', etc.)
export const GEOMAGNETIC_STORM_SUBLABEL_FONT_SIZE_DESKTOP = '1.35vw';     // EDITABLE Desktop: Sublabel font size
export const GEOMAGNETIC_STORM_SUBLABEL_FONT_SIZE_MOBILE = '1.95vw';      // EDITABLE Mobile: Sublabel font size
export const GEOMAGNETIC_STORM_SUBLABEL_LINE_HEIGHT_DESKTOP = 1.05;      // EDITABLE Desktop: Sublabel line height for multi-line
export const GEOMAGNETIC_STORM_SUBLABEL_LINE_HEIGHT_MOBILE = 0.8;       // EDITABLE Mobile: Sublabel line height for multi-line
export const GEOMAGNETIC_STORM_SUBLABEL_LETTER_SPACING_DESKTOP = '0.04vw';// EDITABLE Desktop: Sublabel letter spacing
export const GEOMAGNETIC_STORM_SUBLABEL_LETTER_SPACING_MOBILE = '0.04vw'; // EDITABLE Mobile: Sublabel letter spacing
export const GEOMAGNETIC_STORM_SUBLABEL_COLOR = 'auto';                  // EDITABLE: 'auto' (matches dial color) or custom CSS color (e.g. 'rgba(255, 255, 255, 0.70)')
export const GEOMAGNETIC_STORM_SUBLABEL_MARGIN_TOP_DESKTOP = '0.6vw';    // EDITABLE Desktop: Margin top below dial circle
export const GEOMAGNETIC_STORM_SUBLABEL_MARGIN_TOP_MOBILE = '1.2vw';     // EDITABLE Mobile: Margin top below dial circle
export const GEOMAGNETIC_STORM_PEAK_TIME_MANUAL = '6h 45m ago';            // EDITABLE: Manual/fallback elapsed time since daily peak
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_MARGIN_TOP_DESKTOP = '1.5vw'; // EDITABLE Desktop: Margin top for the PEAK line
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_MARGIN_TOP_MOBILE = '3.0vw';  // EDITABLE Mobile: Margin top for the PEAK line
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_VALUE_MARGIN_TOP_DESKTOP = '0vw'; // EDITABLE Desktop: Margin top between PEAK class and value
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_VALUE_MARGIN_TOP_MOBILE = '1.0vw';  // EDITABLE Mobile: Margin top between PEAK class and value
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_TIME_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 3rd peak line ("6h 45m ago") font family
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_TIME_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 3rd peak line font size
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_TIME_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 3rd peak line font size
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_TIME_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between peak value and time-since-peak
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_TIME_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between peak value and time-since-peak
export const GEOMAGNETIC_STORM_PEAK_DURATION_MANUAL = 'for 1h 13m';              // EDITABLE: Manual/fallback duration of daily peak division
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_DURATION_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 4th peak line ("for 1h 13m") font family
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_DURATION_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 4th peak line font size
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_DURATION_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 4th peak line font size
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_DURATION_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between time-since-peak and peak duration
export const GEOMAGNETIC_STORM_SUBLABEL_PEAK_DURATION_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between time-since-peak and peak duration
export const GEOMAGNETIC_STORM_SUBLABEL_OFFSET_Y_DESKTOP = '0vw';        // EDITABLE Desktop: Fine vertical nudge
export const GEOMAGNETIC_STORM_SUBLABEL_OFFSET_Y_MOBILE = '0vw';         // EDITABLE Mobile: Fine vertical nudge
export const GEOMAGNETIC_STORM_SUBLABEL_WIDTH_DESKTOP = '100%';          // EDITABLE Desktop: Sublabel width
export const GEOMAGNETIC_STORM_SUBLABEL_WIDTH_MOBILE = '120%';           // EDITABLE Mobile: Sublabel width
export const GEOMAGNETIC_STORM_SUBLABEL_MAX_WIDTH_DESKTOP = 'var(--geomagnetic-storm-dial-size, var(--celestial-dial-size, 13.5vw))'; // EDITABLE Desktop: Max width boundary
export const GEOMAGNETIC_STORM_SUBLABEL_MAX_WIDTH_MOBILE = 'none';       // EDITABLE Mobile: Max width boundary (none allows wider label)

// Dynamic Trend Arrow Control
export const GEOMAGNETIC_STORM_ARROW_MODE = 'trend';                     // EDITABLE: 'trend' (real live data trend: up/down based on recent flux history) or 'static' (uses level arrow constants below)

// Strategy 3: Dynamic Live Impact Sublabels per Geomagnetic Storm Level (Static Fallback / Threshold Defaults)
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G0_ARROW = 'down';           // EDITABLE: Fallback arrow direction ('up' or 'down')
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G0_TEXT = 'Field is Quiet';  // EDITABLE: Situation text
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G1_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G1_TEXT = 'Minor Grid Issues'; // EDITABLE: Situation text
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G2_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G2_TEXT = 'High-Lat Auroras';  // EDITABLE: Situation text
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G3_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G3_TEXT = 'Voltage Irregularities'; // EDITABLE: Situation text
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G4_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G4_TEXT = 'Severe Grid Issues';// EDITABLE: Situation text
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G5_ARROW = 'up';             // EDITABLE: Fallback arrow direction ('up' or 'down')
export const GEOMAGNETIC_STORM_IMPACT_LEVEL_G5_TEXT = 'Extreme Grid Danger'; // EDITABLE: Situation text

// =========================================================================
// --- EDITABLE: Solar Wind Bz (IMF Gatekeeper) Dial Config (JCV) ---
// Positioned directly underneath the Geomagnetic Storm (G-Scale) dial
// =========================================================================
export const SOLAR_WIND_BZ_DIAL_ENABLED = true;                 // EDITABLE: Enable/disable Solar Wind Bz dial
export const SOLAR_WIND_BZ_MODE = 'live';                       // EDITABLE: 'live' (NOAA SWPC real-time Bz) or 'manual'
export const SOLAR_WIND_BZ_CLASS_MANUAL = 'Bz0';                // EDITABLE: Manual test class: 'Bz0', 'Bz1', 'Bz2', 'Bz3', 'Bz4', 'Bz5'
export const SOLAR_WIND_BZ_VALUE_MANUAL = 1.2;                  // EDITABLE: Manual test value in nT
export const SOLAR_WIND_BZ_PEAK_CLASS_MANUAL = 'Bz0';           // EDITABLE: Manual test peak class
export const SOLAR_WIND_BZ_PEAK_VALUE_MANUAL = 1.2;            // EDITABLE: Manual test peak value in nT
export const SOLAR_WIND_BZ_CLICK_CYCLES_CLASSES = true;        // EDITABLE: Click/tap dial to cycle test levels
export const SOLAR_WIND_BZ_AUTO_REFRESH_MS = 60000;            // EDITABLE: Polling interval in ms

// Temperature Colors per Bz Level (JCV)
export const SOLAR_WIND_BZ_COLOR_LEVEL_BZ0 = 55;                // EDITABLE: Level Bz0 (North / Quiet / Shield Closed) green
export const SOLAR_WIND_BZ_COLOR_LEVEL_BZ1 = 75;                // EDITABLE: Level Bz1 (0 to -5 nT / Weak South) yellow-gold
export const SOLAR_WIND_BZ_COLOR_LEVEL_BZ2 = 85;                // EDITABLE: Level Bz2 (-5 to -10 nT / Moderate South) orange
export const SOLAR_WIND_BZ_COLOR_LEVEL_BZ3 = 95;                // EDITABLE: Level Bz3 (-10 to -15 nT / Strong South) tomato coral/red
export const SOLAR_WIND_BZ_COLOR_LEVEL_BZ4 = 105;               // EDITABLE: Level Bz4 (-15 to -20 nT / Severe South) vibrant red
export const SOLAR_WIND_BZ_COLOR_LEVEL_BZ5 = -5;                // EDITABLE: Level Bz5 (< -20 nT / Extreme South) shocking magenta
export const SOLAR_WIND_BZ_COLOR_OVERRIDE = null;               // EDITABLE: Universal color override

// Level Descriptive Labels (JCV)
export const SOLAR_WIND_BZ_LABEL_BZ0_LINE1 = 'IMF Bz';          // EDITABLE: Line 1 label for Bz0
export const SOLAR_WIND_BZ_LABEL_BZ0_LINE2 = 'NORTH*';          // EDITABLE: Line 2 label for Bz0 (* denotes custom 0-5 scale)
export const SOLAR_WIND_BZ_LABEL_BZ1_LINE1 = 'IMF Bz';          // EDITABLE: Line 1 label for Bz1
export const SOLAR_WIND_BZ_LABEL_BZ1_LINE2 = 'SOUTH*';          // EDITABLE: Line 2 label for Bz1 (* denotes custom 0-5 scale)
export const SOLAR_WIND_BZ_LABEL_BZ2_LINE1 = 'IMF Bz';          // EDITABLE: Line 1 label for Bz2
export const SOLAR_WIND_BZ_LABEL_BZ2_LINE2 = 'SOUTH*';          // EDITABLE: Line 2 label for Bz2 (* denotes custom 0-5 scale)
export const SOLAR_WIND_BZ_LABEL_BZ3_LINE1 = 'IMF Bz';          // EDITABLE: Line 1 label for Bz3
export const SOLAR_WIND_BZ_LABEL_BZ3_LINE2 = 'SOUTH*';          // EDITABLE: Line 2 label for Bz3 (* denotes custom 0-5 scale)
export const SOLAR_WIND_BZ_LABEL_BZ4_LINE1 = 'IMF Bz';          // EDITABLE: Line 1 label for Bz4
export const SOLAR_WIND_BZ_LABEL_BZ4_LINE2 = 'SOUTH*';          // EDITABLE: Line 2 label for Bz4 (* denotes custom 0-5 scale)
export const SOLAR_WIND_BZ_LABEL_BZ5_LINE1 = 'IMF Bz';          // EDITABLE: Line 1 label for Bz5
export const SOLAR_WIND_BZ_LABEL_BZ5_LINE2 = 'SOUTH*';          // EDITABLE: Line 2 label for Bz5 (* denotes custom 0-5 scale)

// Circular Progress Ring & Track (JCV)
export const SOLAR_WIND_BZ_START_ANGLE_DEG_DESKTOP = 90;        // EDITABLE Desktop: Arc start angle
export const SOLAR_WIND_BZ_START_ANGLE_DEG_MOBILE = 90;         // EDITABLE Mobile: Arc start angle
export const SOLAR_WIND_BZ_TRACK_COLOR = 'rgba(255, 255, 255, 0.22)'; // EDITABLE: Track ring color
export const SOLAR_WIND_BZ_TRACK_STROKE_WIDTH_DESKTOP = 4.0;    // EDITABLE Desktop: SVG track stroke thickness
export const SOLAR_WIND_BZ_TRACK_STROKE_WIDTH_MOBILE = 4.0;     // EDITABLE Mobile: SVG track stroke thickness
export const SOLAR_WIND_BZ_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0; // EDITABLE Desktop: SVG progress stroke thickness
export const SOLAR_WIND_BZ_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;  // EDITABLE Mobile: SVG progress stroke thickness
export const SOLAR_WIND_BZ_PEAK_TRACK_STROKE_WIDTH_DESKTOP = 4.0;// EDITABLE Desktop: SVG peak track stroke thickness
export const SOLAR_WIND_BZ_PEAK_TRACK_STROKE_WIDTH_MOBILE = 4.0; // EDITABLE Mobile: SVG peak track stroke thickness
export const SOLAR_WIND_BZ_PEAK_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0; // EDITABLE Desktop: SVG peak progress stroke thickness
export const SOLAR_WIND_BZ_PEAK_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;  // EDITABLE Mobile: SVG peak progress stroke thickness
export const SOLAR_WIND_BZ_STROKE_LINECAP = 'round';            // EDITABLE: Arc cap
export const SOLAR_WIND_BZ_ANIM_DURATION_S_DESKTOP = 0.8;       // EDITABLE Desktop: Animation duration
export const SOLAR_WIND_BZ_ANIM_DURATION_S_MOBILE = 0.8;        // EDITABLE Mobile: Animation duration

// Dial Frame & Sizing (JCV)
export const SOLAR_WIND_BZ_MARGIN_TOP_DESKTOP = '2.0vw';        // EDITABLE Desktop: Gap between upper G dial label and Bz dial
export const SOLAR_WIND_BZ_MARGIN_TOP_MOBILE = '4.0vw';         // EDITABLE Mobile: Gap between upper G dial label and Bz dial
export const SOLAR_WIND_BZ_DIAL_SIZE_DESKTOP = 'auto';          // EDITABLE Desktop: 'auto' or custom vw
export const SOLAR_WIND_BZ_DIAL_SIZE_MOBILE = 'auto';           // EDITABLE Mobile: 'auto' or custom vw
export const SOLAR_WIND_BZ_OFFSET_X_DESKTOP = '-1.5vw';         // EDITABLE Desktop: Fine horizontal nudge (matches G0 cluster)
export const SOLAR_WIND_BZ_OFFSET_X_MOBILE = '-3vw';            // EDITABLE Mobile: Fine horizontal nudge (matches G0 cluster)
export const SOLAR_WIND_BZ_OFFSET_Y_DESKTOP = '0vw';            // EDITABLE Desktop: Fine vertical nudge
export const SOLAR_WIND_BZ_OFFSET_Y_MOBILE = '0vw';             // EDITABLE Mobile: Fine vertical nudge
export const SOLAR_WIND_BZ_DIAL_BG_COLOR = 'transparent';       // EDITABLE: Dial background
export const SOLAR_WIND_BZ_DIAL_INNER_SHADOW = 'inset 0 0 1vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Inner shadow

// Typography & Text Positioning (JCV)
export const SOLAR_WIND_BZ_LABEL_FONT_FAMILY = "'euro', sans-serif"; // EDITABLE: Font family
export const SOLAR_WIND_BZ_LABEL_FONT_SIZE_DESKTOP = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_LABEL_FONT_SIZE_MOBILE = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_LABEL_LINE_HEIGHT_DESKTOP = 1.0;     // EDITABLE Desktop
export const SOLAR_WIND_BZ_LABEL_LINE_HEIGHT_MOBILE = 1.0;      // EDITABLE Mobile
export const SOLAR_WIND_BZ_LABEL_LETTER_SPACING_DESKTOP = '0.05vw'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_LABEL_LETTER_SPACING_MOBILE = '0.05vw';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_LABEL_OFFSET_Y_DESKTOP = '0vw';      // EDITABLE Desktop
export const SOLAR_WIND_BZ_LABEL_OFFSET_Y_MOBILE = '0vw';       // EDITABLE Mobile
export const SOLAR_WIND_BZ_GAP_LABEL_TO_CLASS_DESKTOP = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_GAP_LABEL_TO_CLASS_MOBILE = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)';  // EDITABLE Mobile

export const SOLAR_WIND_BZ_CLASS_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE
export const SOLAR_WIND_BZ_CLASS_FONT_SIZE_DESKTOP = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_CLASS_FONT_SIZE_MOBILE = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_CLASS_LINE_HEIGHT_DESKTOP = 0.82;    // EDITABLE Desktop
export const SOLAR_WIND_BZ_CLASS_LINE_HEIGHT_MOBILE = 0.82;     // EDITABLE Mobile
export const SOLAR_WIND_BZ_CLASS_OFFSET_Y_DESKTOP = '0vw';      // EDITABLE Desktop
export const SOLAR_WIND_BZ_CLASS_OFFSET_Y_MOBILE = '0vw';       // EDITABLE Mobile
export const SOLAR_WIND_BZ_GAP_CLASS_TO_VALUE_DESKTOP = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_GAP_CLASS_TO_VALUE_MOBILE = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)';  // EDITABLE Mobile

export const SOLAR_WIND_BZ_UNIT = ' nT';                        // EDITABLE: Unit
export const SOLAR_WIND_BZ_VALUE_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE
export const SOLAR_WIND_BZ_VALUE_FONT_SIZE_DESKTOP = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_VALUE_FONT_SIZE_MOBILE = 'calc(var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_VALUE_LINE_HEIGHT_DESKTOP = 0.92;    // EDITABLE Desktop
export const SOLAR_WIND_BZ_VALUE_LINE_HEIGHT_MOBILE = 0.92;     // EDITABLE Mobile
export const SOLAR_WIND_BZ_VALUE_LETTER_SPACING_DESKTOP = '-0.02vw'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_VALUE_LETTER_SPACING_MOBILE = '-0.04vw';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_VALUE_OFFSET_Y_DESKTOP = '-.5vw';    // EDITABLE Desktop
export const SOLAR_WIND_BZ_VALUE_OFFSET_Y_MOBILE = '-.5vw';     // EDITABLE Mobile

export const SOLAR_WIND_BZ_CONTENT_OFFSET_Y_DESKTOP = '0vw';    // EDITABLE Desktop
export const SOLAR_WIND_BZ_CONTENT_OFFSET_Y_MOBILE = '0vw';     // EDITABLE Mobile

// Sublabel Below Bz Dial
export const SOLAR_WIND_BZ_SUBLABEL_ENABLED = true;             // EDITABLE: Enable/disable sublabel
export const SOLAR_WIND_BZ_SUBLABEL_MODE = 'dynamic';           // EDITABLE: 'dynamic' or 'static'
export const SOLAR_WIND_BZ_ARROW_MODE = 'trend';                // EDITABLE: 'trend' or 'static'
export const SOLAR_WIND_BZ_SUBLABEL_TEXT_DESKTOP = 'Magnetic Gate'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_TEXT_MOBILE = 'Magnetic Gate';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_SUBLABEL_FONT_FAMILY = "var(--sun-label-font-family, 'light', sans-serif)"; // EDITABLE
export const SOLAR_WIND_BZ_SUBLABEL_FONT_SIZE_DESKTOP = '1.35vw'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_FONT_SIZE_MOBILE = '1.95vw';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_SUBLABEL_LINE_HEIGHT_DESKTOP = 1.05; // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_LINE_HEIGHT_MOBILE = 0.8;   // EDITABLE Mobile
export const SOLAR_WIND_BZ_SUBLABEL_LETTER_SPACING_DESKTOP = '0.04vw'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_LETTER_SPACING_MOBILE = '0.04vw';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_SUBLABEL_COLOR = 'auto';             // EDITABLE: 'auto' or custom color
export const SOLAR_WIND_BZ_SUBLABEL_MARGIN_TOP_DESKTOP = '0.6vw'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_MARGIN_TOP_MOBILE = '1.2vw';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_PEAK_TIME_MANUAL = '6h 45m ago';     // EDITABLE: Manual/fallback elapsed time since daily peak
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_MARGIN_TOP_DESKTOP = '1.5vw'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_MARGIN_TOP_MOBILE = '3.0vw';  // EDITABLE Mobile
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_VALUE_MARGIN_TOP_DESKTOP = '0vw'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_VALUE_MARGIN_TOP_MOBILE = '1.0vw'; // EDITABLE Mobile
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_TIME_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 3rd peak line ("6h 45m ago") font family
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_TIME_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 3rd peak line font size
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_TIME_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 3rd peak line font size
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_TIME_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between peak value and time-since-peak
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_TIME_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between peak value and time-since-peak
export const SOLAR_WIND_BZ_PEAK_DURATION_MANUAL = 'for 1h 13m';              // EDITABLE: Manual/fallback duration of daily peak division
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_DURATION_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 4th peak line ("for 1h 13m") font family
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_DURATION_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 4th peak line font size
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_DURATION_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 4th peak line font size
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_DURATION_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between time-since-peak and peak duration
export const SOLAR_WIND_BZ_SUBLABEL_PEAK_DURATION_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between time-since-peak and peak duration
export const SOLAR_WIND_BZ_SUBLABEL_OFFSET_Y_DESKTOP = '0vw';   // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_OFFSET_Y_MOBILE = '0vw';    // EDITABLE Mobile
export const SOLAR_WIND_BZ_SUBLABEL_WIDTH_DESKTOP = '100%';     // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_WIDTH_MOBILE = '120%';      // EDITABLE Mobile
export const SOLAR_WIND_BZ_SUBLABEL_MAX_WIDTH_DESKTOP = 'var(--solar-wind-bz-dial-size, var(--celestial-dial-size, 13.5vw))'; // EDITABLE Desktop
export const SOLAR_WIND_BZ_SUBLABEL_MAX_WIDTH_MOBILE = 'none';  // EDITABLE Mobile

// Dynamic Impact Strings per Bz Level
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ0_ARROW = 'up';       // EDITABLE: Fallback arrow direction
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ0_TEXT = 'Shield Closed'; // EDITABLE: Situation text
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ1_ARROW = 'down';     // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ1_TEXT = 'Weak Coupling'; // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ2_ARROW = 'down';     // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ2_TEXT = 'Gate Opening'; // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ3_ARROW = 'down';     // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ3_TEXT = 'Strong Coupling'; // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ4_ARROW = 'down';     // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ4_TEXT = 'Storm Influx'; // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ5_ARROW = 'down';     // EDITABLE
export const SOLAR_WIND_BZ_IMPACT_LEVEL_BZ5_TEXT = 'Severe Disruption'; // EDITABLE

// =========================================================================
// --- EDITABLE: Solar Wind Speed (W-Scale) Dial Config (JCV) ---
// Positioned directly underneath the Radio Blackout (R-Scale) dial
// =========================================================================
export const SOLAR_WIND_SPEED_DIAL_ENABLED = true;              // EDITABLE: Enable/disable Solar Wind Speed dial
export const SOLAR_WIND_SPEED_MODE = 'live';                    // EDITABLE: 'live' or 'manual'
export const SOLAR_WIND_SPEED_CLASS_MANUAL = 'W1';              // EDITABLE: Manual test class: 'W0', 'W1', 'W2', 'W3', 'W4', 'W5'
export const SOLAR_WIND_SPEED_VALUE_MANUAL = 474;               // EDITABLE: Manual test speed in km/s
export const SOLAR_WIND_SPEED_PEAK_CLASS_MANUAL = 'W1';         // EDITABLE: Manual test peak class
export const SOLAR_WIND_SPEED_PEAK_VALUE_MANUAL = 474;          // EDITABLE: Manual test peak value in km/s
export const SOLAR_WIND_SPEED_CLICK_CYCLES_CLASSES = true;      // EDITABLE: Click/tap to cycle test levels
export const SOLAR_WIND_SPEED_AUTO_REFRESH_MS = 60000;          // EDITABLE: Polling interval in ms

// Temperature Colors per Speed Level (JCV)
export const SOLAR_WIND_SPEED_COLOR_LEVEL_W0 = 55;              // EDITABLE: Level W0 (< 400 km/s / Normal) green
export const SOLAR_WIND_SPEED_COLOR_LEVEL_W1 = 75;              // EDITABLE: Level W1 (400 - 500 km/s / Elevated) yellow-gold
export const SOLAR_WIND_SPEED_COLOR_LEVEL_W2 = 85;              // EDITABLE: Level W2 (500 - 600 km/s / Moderate Stream) orange
export const SOLAR_WIND_SPEED_COLOR_LEVEL_W3 = 95;              // EDITABLE: Level W3 (600 - 700 km/s / High Speed Stream) tomato red
export const SOLAR_WIND_SPEED_COLOR_LEVEL_W4 = 105;             // EDITABLE: Level W4 (700 - 800 km/s / Severe Gale) vibrant red
export const SOLAR_WIND_SPEED_COLOR_LEVEL_W5 = -5;              // EDITABLE: Level W5 (>= 800 km/s / Extreme Gale) shocking magenta
export const SOLAR_WIND_SPEED_COLOR_OVERRIDE = null;            // EDITABLE: Universal color override

// Level Descriptive Labels (JCV)
export const SOLAR_WIND_SPEED_LABEL_W0_LINE1 = 'SOLAR';         // EDITABLE: Line 1 label for W0
export const SOLAR_WIND_SPEED_LABEL_W0_LINE2 = 'WIND*';         // EDITABLE: Line 2 label for W0 (* denotes custom 0-5 scale)
export const SOLAR_WIND_SPEED_LABEL_W1_LINE1 = 'ELEVATED';      // EDITABLE: Line 1 label for W1
export const SOLAR_WIND_SPEED_LABEL_W1_LINE2 = 'WIND*';         // EDITABLE: Line 2 label for W1 (* denotes custom 0-5 scale)
export const SOLAR_WIND_SPEED_LABEL_W2_LINE1 = 'FAST';          // EDITABLE: Line 1 label for W2
export const SOLAR_WIND_SPEED_LABEL_W2_LINE2 = 'STREAM*';       // EDITABLE: Line 2 label for W2 (* denotes custom 0-5 scale)
export const SOLAR_WIND_SPEED_LABEL_W3_LINE1 = 'HIGH SPEED';    // EDITABLE: Line 1 label for W3
export const SOLAR_WIND_SPEED_LABEL_W3_LINE2 = 'STREAM*';       // EDITABLE: Line 2 label for W3 (* denotes custom 0-5 scale)
export const SOLAR_WIND_SPEED_LABEL_W4_LINE1 = 'SEVERE';        // EDITABLE: Line 1 label for W4
export const SOLAR_WIND_SPEED_LABEL_W4_LINE2 = 'GALE*';         // EDITABLE: Line 2 label for W4 (* denotes custom 0-5 scale)
export const SOLAR_WIND_SPEED_LABEL_W5_LINE1 = 'EXTREME';       // EDITABLE: Line 1 label for W5
export const SOLAR_WIND_SPEED_LABEL_W5_LINE2 = 'GALE*';         // EDITABLE: Line 2 label for W5 (* denotes custom 0-5 scale)

// Circular Progress Ring & Track (JCV)
export const SOLAR_WIND_SPEED_START_ANGLE_DEG_DESKTOP = 90;     // EDITABLE Desktop: Arc start angle
export const SOLAR_WIND_SPEED_START_ANGLE_DEG_MOBILE = 90;      // EDITABLE Mobile: Arc start angle
export const SOLAR_WIND_SPEED_TRACK_COLOR = 'rgba(255, 255, 255, 0.22)'; // EDITABLE: Track ring color
export const SOLAR_WIND_SPEED_TRACK_STROKE_WIDTH_DESKTOP = 4.0; // EDITABLE Desktop: SVG track stroke thickness
export const SOLAR_WIND_SPEED_TRACK_STROKE_WIDTH_MOBILE = 4.0;  // EDITABLE Mobile: SVG track stroke thickness
export const SOLAR_WIND_SPEED_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0; // EDITABLE Desktop: SVG progress stroke thickness
export const SOLAR_WIND_SPEED_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;  // EDITABLE Mobile: SVG progress stroke thickness
export const SOLAR_WIND_SPEED_PEAK_TRACK_STROKE_WIDTH_DESKTOP = 4.0;// EDITABLE Desktop: SVG peak track stroke thickness
export const SOLAR_WIND_SPEED_PEAK_TRACK_STROKE_WIDTH_MOBILE = 4.0; // EDITABLE Mobile: SVG peak track stroke thickness
export const SOLAR_WIND_SPEED_PEAK_PROGRESS_STROKE_WIDTH_DESKTOP = 4.0; // EDITABLE Desktop: SVG peak progress stroke thickness
export const SOLAR_WIND_SPEED_PEAK_PROGRESS_STROKE_WIDTH_MOBILE = 4.0;  // EDITABLE Mobile: SVG peak progress stroke thickness
export const SOLAR_WIND_SPEED_STROKE_LINECAP = 'round';         // EDITABLE: Arc cap
export const SOLAR_WIND_SPEED_ANIM_DURATION_S_DESKTOP = 0.8;    // EDITABLE Desktop: Animation duration
export const SOLAR_WIND_SPEED_ANIM_DURATION_S_MOBILE = 0.8;     // EDITABLE Mobile: Animation duration

// Dial Frame & Sizing (JCV)
export const SOLAR_WIND_SPEED_MARGIN_TOP_DESKTOP = '2.0vw';     // EDITABLE Desktop: Gap between upper R dial label and Speed dial
export const SOLAR_WIND_SPEED_MARGIN_TOP_MOBILE = '4.0vw';      // EDITABLE Mobile: Gap between upper R dial label and Speed dial
export const SOLAR_WIND_SPEED_DIAL_SIZE_DESKTOP = 'auto';       // EDITABLE Desktop: 'auto' or custom vw
export const SOLAR_WIND_SPEED_DIAL_SIZE_MOBILE = 'auto';        // EDITABLE Mobile: 'auto' or custom vw
export const SOLAR_WIND_SPEED_OFFSET_X_DESKTOP = '-1.5vw';      // EDITABLE Desktop: Fine horizontal nudge (matches R0 cluster)
export const SOLAR_WIND_SPEED_OFFSET_X_MOBILE = '-3vw';         // EDITABLE Mobile: Fine horizontal nudge (matches R0 cluster)
export const SOLAR_WIND_SPEED_OFFSET_Y_DESKTOP = '0vw';         // EDITABLE Desktop: Fine vertical nudge
export const SOLAR_WIND_SPEED_OFFSET_Y_MOBILE = '0vw';          // EDITABLE Mobile: Fine vertical nudge
export const SOLAR_WIND_SPEED_DIAL_BG_COLOR = 'transparent';    // EDITABLE: Dial background
export const SOLAR_WIND_SPEED_DIAL_INNER_SHADOW = 'inset 0 0 1vw rgba(0, 0, 0, 0.5)'; // EDITABLE: Inner shadow

// Typography & Text Positioning (JCV)
export const SOLAR_WIND_SPEED_LABEL_FONT_FAMILY = "'euro', sans-serif"; // EDITABLE: Font family
export const SOLAR_WIND_SPEED_LABEL_FONT_SIZE_DESKTOP = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_LABEL_FONT_SIZE_MOBILE = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_LABEL_LINE_HEIGHT_DESKTOP = 1.0;  // EDITABLE Desktop
export const SOLAR_WIND_SPEED_LABEL_LINE_HEIGHT_MOBILE = 1.0;   // EDITABLE Mobile
export const SOLAR_WIND_SPEED_LABEL_LETTER_SPACING_DESKTOP = '0.05vw'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_LABEL_LETTER_SPACING_MOBILE = '0.05vw';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_LABEL_OFFSET_Y_DESKTOP = '0vw';   // EDITABLE Desktop
export const SOLAR_WIND_SPEED_LABEL_OFFSET_Y_MOBILE = '0vw';    // EDITABLE Mobile
export const SOLAR_WIND_SPEED_GAP_LABEL_TO_CLASS_DESKTOP = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_GAP_LABEL_TO_CLASS_MOBILE = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.02125)';  // EDITABLE Mobile

export const SOLAR_WIND_SPEED_CLASS_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE
export const SOLAR_WIND_SPEED_CLASS_FONT_SIZE_DESKTOP = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_CLASS_FONT_SIZE_MOBILE = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.2601)';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_CLASS_LINE_HEIGHT_DESKTOP = 0.82; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_CLASS_LINE_HEIGHT_MOBILE = 0.82;  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_CLASS_OFFSET_Y_DESKTOP = '0vw';   // EDITABLE Desktop
export const SOLAR_WIND_SPEED_CLASS_OFFSET_Y_MOBILE = '0vw';    // EDITABLE Mobile
export const SOLAR_WIND_SPEED_GAP_CLASS_TO_VALUE_DESKTOP = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_GAP_CLASS_TO_VALUE_MOBILE = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.017)';  // EDITABLE Mobile

export const SOLAR_WIND_SPEED_UNIT_TEXT = 'km/s';               // EDITABLE: Unit text
export const SOLAR_WIND_SPEED_VALUE_FONT_FAMILY = "'euro-bold', sans-serif"; // EDITABLE
export const SOLAR_WIND_SPEED_VALUE_FONT_SIZE_DESKTOP = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_VALUE_FONT_SIZE_MOBILE = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.1262)';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_VALUE_LINE_HEIGHT_DESKTOP = 0.92; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_VALUE_LINE_HEIGHT_MOBILE = 0.92;  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_VALUE_LETTER_SPACING_DESKTOP = '-0.02vw'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_VALUE_LETTER_SPACING_MOBILE = '-0.04vw';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_VALUE_OFFSET_Y_DESKTOP = '-0.15vw'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_VALUE_OFFSET_Y_MOBILE = '-0.15vw';  // EDITABLE Mobile

// Unit (Placed on line below value in same style as ELEVATED WIND)
export const SOLAR_WIND_SPEED_UNIT_FONT_FAMILY = "'euro', sans-serif"; // EDITABLE: Font family (same style as ELEVATED WIND)
export const SOLAR_WIND_SPEED_UNIT_FONT_SIZE_DESKTOP = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)'; // EDITABLE Desktop: Same size as label
export const SOLAR_WIND_SPEED_UNIT_FONT_SIZE_MOBILE = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.0748)';  // EDITABLE Mobile: Same size as label
export const SOLAR_WIND_SPEED_UNIT_LINE_HEIGHT_DESKTOP = 1.0;   // EDITABLE Desktop
export const SOLAR_WIND_SPEED_UNIT_LINE_HEIGHT_MOBILE = 1.0;    // EDITABLE Mobile
export const SOLAR_WIND_SPEED_UNIT_LETTER_SPACING_DESKTOP = '0.05vw'; // EDITABLE Desktop: Same as label
export const SOLAR_WIND_SPEED_UNIT_LETTER_SPACING_MOBILE = '0.05vw';  // EDITABLE Mobile: Same as label
export const SOLAR_WIND_SPEED_UNIT_TEXT_TRANSFORM = 'uppercase'; // EDITABLE: 'uppercase', 'lowercase', etc.
export const SOLAR_WIND_SPEED_UNIT_OFFSET_Y_DESKTOP = '0vw';    // EDITABLE Desktop
export const SOLAR_WIND_SPEED_UNIT_OFFSET_Y_MOBILE = '0vw';     // EDITABLE Mobile
export const SOLAR_WIND_SPEED_GAP_VALUE_TO_UNIT_DESKTOP = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.015 - 0.25vw)'; // EDITABLE Desktop: Gap above KM/S (decreased by .25vw)
export const SOLAR_WIND_SPEED_GAP_VALUE_TO_UNIT_MOBILE = 'calc(var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.015 - 0.25vw)';  // EDITABLE Mobile: Gap above KM/S (decreased by .25vw)

export const SOLAR_WIND_SPEED_CONTENT_OFFSET_Y_DESKTOP = '0.87vw'; // EDITABLE Desktop: Fine vertical nudge to align with BZ dial
export const SOLAR_WIND_SPEED_CONTENT_OFFSET_Y_MOBILE = '0.87vw';  // EDITABLE Mobile: Fine vertical nudge to align with BZ dial

// Sublabel Below Speed Dial
export const SOLAR_WIND_SPEED_SUBLABEL_ENABLED = true;          // EDITABLE: Enable/disable sublabel
export const SOLAR_WIND_SPEED_SUBLABEL_MODE = 'dynamic';        // EDITABLE: 'dynamic' or 'static'
export const SOLAR_WIND_SPEED_ARROW_MODE = 'trend';             // EDITABLE: 'trend' or 'static'
export const SOLAR_WIND_SPEED_SUBLABEL_TEXT_DESKTOP = 'Solar Wind'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_TEXT_MOBILE = 'Solar Wind';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_SUBLABEL_FONT_FAMILY = "var(--sun-label-font-family, 'light', sans-serif)"; // EDITABLE
export const SOLAR_WIND_SPEED_SUBLABEL_FONT_SIZE_DESKTOP = '1.35vw'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_FONT_SIZE_MOBILE = '1.95vw';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_SUBLABEL_LINE_HEIGHT_DESKTOP = 1.05; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_LINE_HEIGHT_MOBILE = 0.8;   // EDITABLE Mobile
export const SOLAR_WIND_SPEED_SUBLABEL_LETTER_SPACING_DESKTOP = '0.04vw'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_LETTER_SPACING_MOBILE = '0.04vw';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_SUBLABEL_COLOR = 'auto';          // EDITABLE: 'auto' or custom color
export const SOLAR_WIND_SPEED_SUBLABEL_MARGIN_TOP_DESKTOP = '0.6vw'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_MARGIN_TOP_MOBILE = '1.2vw';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_PEAK_TIME_MANUAL = '6h 45m ago';  // EDITABLE: Manual/fallback elapsed time since daily peak
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_MARGIN_TOP_DESKTOP = '1.5vw'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_MARGIN_TOP_MOBILE = '3.0vw';  // EDITABLE Mobile
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_VALUE_MARGIN_TOP_DESKTOP = '0vw'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_VALUE_MARGIN_TOP_MOBILE = '1.0vw'; // EDITABLE Mobile
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_TIME_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 3rd peak line ("6h 45m ago") font family
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_TIME_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 3rd peak line font size
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_TIME_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 3rd peak line font size
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_TIME_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between peak value and time-since-peak
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_TIME_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between peak value and time-since-peak
export const SOLAR_WIND_SPEED_PEAK_DURATION_MANUAL = 'for 1h 13m';              // EDITABLE: Manual/fallback duration of daily peak division
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_DURATION_FONT_FAMILY = "'euro-light', sans-serif"; // EDITABLE: 4th peak line ("for 1h 13m") font family
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_DURATION_FONT_SIZE_DESKTOP = 'inherit'; // EDITABLE Desktop: 4th peak line font size
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_DURATION_FONT_SIZE_MOBILE = 'inherit';  // EDITABLE Mobile: 4th peak line font size
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_DURATION_MARGIN_TOP_DESKTOP = '0vw';    // EDITABLE Desktop: Margin top between time-since-peak and peak duration
export const SOLAR_WIND_SPEED_SUBLABEL_PEAK_DURATION_MARGIN_TOP_MOBILE = '1.0vw';   // EDITABLE Mobile: Margin top between time-since-peak and peak duration
export const SOLAR_WIND_SPEED_SUBLABEL_OFFSET_Y_DESKTOP = '0vw';// EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_OFFSET_Y_MOBILE = '0vw'; // EDITABLE Mobile
export const SOLAR_WIND_SPEED_SUBLABEL_WIDTH_DESKTOP = '100%';  // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_WIDTH_MOBILE = '120%';   // EDITABLE Mobile
export const SOLAR_WIND_SPEED_SUBLABEL_MAX_WIDTH_DESKTOP = 'var(--solar-wind-speed-dial-size, var(--celestial-dial-size, 13.5vw))'; // EDITABLE Desktop
export const SOLAR_WIND_SPEED_SUBLABEL_MAX_WIDTH_MOBILE = 'none'; // EDITABLE Mobile

// Dynamic Impact Strings per Speed Level
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W0_ARROW = 'up';     // EDITABLE: Fallback arrow direction
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W0_TEXT = 'Wind is Calm'; // EDITABLE: Situation text
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W1_ARROW = 'up';     // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W1_TEXT = 'Elevated Flow'; // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W2_ARROW = 'up';     // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W2_TEXT = 'Fast Solar Stream'; // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W3_ARROW = 'up';     // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W3_TEXT = 'High Speed Gale'; // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_ARROW = 'up';     // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W4_TEXT = 'Severe Gale'; // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_ARROW = 'up';     // EDITABLE
export const SOLAR_WIND_SPEED_IMPACT_LEVEL_W5_TEXT = 'Extreme Solar Gale'; // EDITABLE

// --- EDITABLE: Paired Sublabel Overlap Detection Config (Bz & W Gauges, JCV) ---
// Senses horizontal overlap between paired arrow-text-lines (e.g. Bz and W gauges) and,
// when they collide, inserts a soft return (<br>) after the first word on both lines.
export const SOLAR_WIND_PAIR_OVERLAP_DETECTION_ENABLED_DESKTOP = false; // EDITABLE Desktop: Mobile-only for now
export const SOLAR_WIND_PAIR_OVERLAP_DETECTION_ENABLED_MOBILE = true;   // EDITABLE Mobile: Sense overlap & wrap after 1st word
export const SOLAR_WIND_PAIR_OVERLAP_BUFFER_DESKTOP = '0.4vw';          // EDITABLE Desktop: Minimum horizontal clearance buffer
export const SOLAR_WIND_PAIR_OVERLAP_BUFFER_MOBILE = '0.4vw';           // EDITABLE Mobile: Minimum horizontal clearance buffer
export const SOLAR_WIND_PAIR_WRAPPED_LINE_HEIGHT_DESKTOP = 1.05;        // EDITABLE Desktop: Line height when split into 2 lines
export const SOLAR_WIND_PAIR_WRAPPED_LINE_HEIGHT_MOBILE = 1.05;         // EDITABLE Mobile: Line height when split into 2 lines

// --- Flanking Duplicate Timezone Dials Config (JCV) ---
// Duplicates the 1st (Pacific) and 5th (UK) dials down to the Sun/Earth row: [Pacific, Big Sun, Big Earth, UK]
export const CELESTIAL_DIALS_ENABLED = true;                         // EDITABLE: Enable/disable flanking dials in celestial row
export const CELESTIAL_DIAL_LEFT_NAME_DESKTOP = 'Pacific';           // EDITABLE Desktop: Left dial label name (user can change content in future)
export const CELESTIAL_DIAL_LEFT_NAME_MOBILE = 'Pacific';            // EDITABLE Mobile: Left dial label name
export const CELESTIAL_DIAL_LEFT_TIMEZONE = 'America/Los_Angeles';   // EDITABLE: Left dial IANA timezone string
export const CELESTIAL_DIAL_LEFT_SHOW_TIME = true;                   // EDITABLE: Show dynamic time under left dial
export const CELESTIAL_DIAL_RIGHT_NAME_DESKTOP = 'UK';               // EDITABLE Desktop: Right dial label name (user can change content in future)
export const CELESTIAL_DIAL_RIGHT_NAME_MOBILE = 'UK';                // EDITABLE Mobile: Right dial label name
export const CELESTIAL_DIAL_RIGHT_TIMEZONE = 'Europe/London';        // EDITABLE: Right dial IANA timezone string
export const CELESTIAL_DIAL_RIGHT_SHOW_TIME = true;                  // EDITABLE: Show dynamic time under right dial

// --- Sweeping Gauge Two-Stage Animation & Reset Flash Controls (JCV) ---
const CELESTIAL_GAUGE_ANIM_ENABLED = true;                   // EDITABLE: Enable two-stage sweeping animation on value change (like Barometer/Humidity)
const CELESTIAL_GAUGE_STAGE1_MS = 600;                       // EDITABLE: Stage 1 duration (sweep to full if 'up', sweep to 0 if 'down') in ms
const CELESTIAL_GAUGE_STAGE2_MS = 600;                       // EDITABLE: Stage 2 duration (settle to target offset) in ms

// =========================================================================
// --- JCV Marker: Y Space Above the 3 Dials (Flare, G-Scale, R-Scale) ---
// Space above the 3 dials raised up to the top of the celestial row.
// Edit these constants to adjust the vertical Y space above all 3 dials.
// Note: The Sun's position and size remain 100% independent and unaffected.
// =========================================================================
export const CELESTIAL_DIALS_Y_SPACE_ABOVE_DESKTOP = '7vw';          // EDITABLE Desktop: Y space above the 3 dials (e.g. '0vw', '0.5vw', '1vw', '-0.5vw')
export const CELESTIAL_DIALS_Y_SPACE_ABOVE_MOBILE = '7vw';           // EDITABLE Mobile: Y space above the 3 dials (e.g. '0vw', '0.5vw', '1vw', '-0.5vw')
// Compatibility aliases
const CELESTIAL_DIALS_SPACE_ABOVE_DESKTOP = CELESTIAL_DIALS_Y_SPACE_ABOVE_DESKTOP;
const CELESTIAL_DIALS_SPACE_ABOVE_MOBILE = CELESTIAL_DIALS_Y_SPACE_ABOVE_MOBILE;
const CELESTIAL_DIAL_MARGIN_TOP_DESKTOP = CELESTIAL_DIALS_Y_SPACE_ABOVE_DESKTOP;
const CELESTIAL_DIAL_MARGIN_TOP_MOBILE = CELESTIAL_DIALS_Y_SPACE_ABOVE_MOBILE;

// Flanking Dials Lateral & Vertical Centering Controls (JCV)
// 'top' raises dials up near top divider; 'center' aligns horizontal midline with Sun equator
export const CELESTIAL_DIAL_VERTICAL_ALIGN_DESKTOP = 'top';          // EDITABLE Desktop: 'top' (raised up near top divider) or 'center' (equator aligned with Sun)
export const CELESTIAL_DIAL_VERTICAL_ALIGN_MOBILE = 'top';           // EDITABLE Mobile: 'top' or 'center'
export const CELESTIAL_DIAL_OFFSET_Y_DESKTOP = '0vw';                // EDITABLE Desktop: Fine vertical nudge for dial circle (positive = DOWN, negative = UP)
export const CELESTIAL_DIAL_OFFSET_Y_MOBILE = '0vw';                 // EDITABLE Mobile: Fine vertical nudge for dial circle
export const CELESTIAL_DIAL_OFFSET_X_DESKTOP = '0vw';                // EDITABLE Desktop: Fine horizontal nudge for dial circle (positive = RIGHT, negative = LEFT)
export const CELESTIAL_DIAL_OFFSET_X_MOBILE = '0vw';                 // EDITABLE Mobile: Fine horizontal nudge for dial circle
export const CELESTIAL_DIAL_SIZE_DESKTOP = 'auto';                   // EDITABLE Desktop: 'auto' (matches upper timezone dial size var(--world-clock-size)) or custom vw
export const CELESTIAL_DIAL_SIZE_MOBILE = 'auto';                    // EDITABLE Mobile: 'auto' or custom vw

// Flanking Dial Label Spacing & Nudge Controls (JCV)
export const CELESTIAL_DIAL_LABEL_MARGIN_TOP_DESKTOP = 'calc(var(--world-clock-size) * 0.06)'; // EDITABLE Desktop: Gap above dial label
export const CELESTIAL_DIAL_LABEL_MARGIN_TOP_MOBILE = 'calc(var(--world-clock-size) * 0.062)'; // EDITABLE Mobile: Gap above dial label
export const CELESTIAL_DIAL_LABEL_OFFSET_Y_DESKTOP = '0vw';          // EDITABLE Desktop: Vertical nudge for dial label
export const CELESTIAL_DIAL_LABEL_OFFSET_Y_MOBILE = '0vw';           // EDITABLE Mobile: Vertical nudge for dial label

// --- Sun & Earth Labels Config (JCV) ---
// Centered labels beneath each circle
// Default is 'Live' for both; changes to '27-Day Rotation' / '24-Hour Rotation' ONLY during animation
export const SUN_LABEL_LEFT_ENABLED = false;               // EDITABLE: Enable/disable centered label under left circle (Sun Sizzle)
export const SUN_LABEL_RIGHT_ENABLED = true;               // EDITABLE: Enable/disable centered label under right circle (Earth)
export const SUN_LABEL_LEFT_DEFAULT_TEXT = 'Live';         // EDITABLE: Default label under left circle (when not rotating)
export const SUN_LABEL_RIGHT_DEFAULT_TEXT = 'Live';        // EDITABLE: Default label under right circle (when not rotating)
export const SUN_LABEL_LEFT_ROTATING_TEXT = '27-Day Rotation'; // EDITABLE: Label under left circle during rotation animation
export const SUN_LABEL_RIGHT_ROTATING_TEXT = '24-Hour Rotation';// EDITABLE: Label under right circle during rotation animation

// Compatibility aliases
export const SUN_LABEL_LEFT_TEXT = SUN_LABEL_LEFT_DEFAULT_TEXT;
export const SUN_LABEL_RIGHT_TEXT = SUN_LABEL_RIGHT_DEFAULT_TEXT;

export const SUN_LABEL_FONT_SIZE_DESKTOP = '2.0vw';        // EDITABLE Desktop: Font size for sun labels
export const SUN_LABEL_FONT_SIZE_MOBILE = '2.6vw';         // EDITABLE Mobile: Font size for sun labels

export const SUN_LABEL_MARGIN_TOP_DESKTOP = '-2.5vw';       // EDITABLE Desktop: Gap between sun circle and label
export const SUN_LABEL_MARGIN_TOP_MOBILE = '-2vw';        // EDITABLE Mobile: Gap between sun circle and label

export const EARTH_LABEL_MARGIN_TOP_DESKTOP = 'auto';      // EDITABLE Desktop: Gap above Earth label ('auto' aligns baseline with Sun's label) or custom vw string
export const EARTH_LABEL_MARGIN_TOP_MOBILE = 'auto';       // EDITABLE Mobile: Gap above Earth label ('auto' aligns baseline with Sun's label) or custom vw string

export const SUN_LABEL_FONT_FAMILY = "'light', sans-serif";// EDITABLE: Font family (matches UI aesthetic)
export const SUN_LABEL_LETTER_SPACING_DESKTOP = '0.08vw';  // EDITABLE Desktop: Letter spacing / kerning
export const SUN_LABEL_LETTER_SPACING_MOBILE = '0.06vw';   // EDITABLE Mobile: Letter spacing / kerning

export const SUN_LABEL_COLOR = '#ffffff';                  // EDITABLE: Text color
export const SUN_LABEL_OPACITY = '0.70';                   // EDITABLE: Opacity (0.0 to 1.0)
export const SUN_LABEL_TEXT_TRANSFORM = 'none';            // EDITABLE: 'uppercase', 'capitalize', 'none'

// Horizontal Nudge / Alignment Offsets (JCV)
// Positive nudges label to the right, negative nudges label to the left
export const SUN_LABEL_OFFSET_X_DESKTOP = '0vw';        // EDITABLE Desktop: Global label horizontal nudge
export const SUN_LABEL_OFFSET_X_MOBILE = '0vw';         // EDITABLE Mobile: Global label horizontal nudge

export const SUN_LABEL_LEFT_OFFSET_X_DESKTOP = '0vw';   // EDITABLE Desktop: Left label specific horizontal nudge
export const SUN_LABEL_LEFT_OFFSET_X_MOBILE = '0vw';    // EDITABLE Mobile: Left label specific horizontal nudge

export const SUN_LABEL_RIGHT_OFFSET_X_DESKTOP = '0vw';  // EDITABLE Desktop: Right label specific horizontal nudge
export const SUN_LABEL_RIGHT_OFFSET_X_MOBILE = '0vw';   // EDITABLE Mobile: Right label specific horizontal nudge



// ==========================================
// --- EDITABLE: World Clocks Row Config (JCV) ---
// ==========================================
export const WORLD_CLOCKS_ENABLED = true;                         // EDITABLE: Enable/disable 5-clock world time row (Pacific, Mountain, Central, Eastern, UK)

// --- Primary Row Geometry Controls (JCV) ---
// The dials automatically become bigger or smaller as a group on their own from these two settings:
// Dial Diameter = (Row Width - (4 * Gap)) / 5
export const WORLD_CLOCKS_WIDTH_DESKTOP = '91.2vw';                 // EDITABLE Desktop: Row container width centered across viewport
export const WORLD_CLOCKS_WIDTH_MOBILE = '91.2vw';                  // EDITABLE Mobile: Row container width centered across viewport
export const WORLD_CLOCKS_GAP_DESKTOP = '2vw';                  // EDITABLE Desktop: Spacing between each clock column
export const WORLD_CLOCKS_GAP_MOBILE = '1.875vw';                 // EDITABLE Mobile: Spacing between each clock column

// Optional manual dial size override ('auto' computes dynamic diameter from Row Width & Gap)
export const WORLD_CLOCK_SIZE_DESKTOP = 'auto';                   // EDITABLE Desktop: 'auto' (dials scale on their own from width & gap) or custom string (e.g. '15.68vw')
export const WORLD_CLOCK_SIZE_MOBILE = 'auto';                    // EDITABLE Mobile: 'auto' (dials scale on their own from width & gap) or custom string (e.g. '16.5vw')

// --- Margin Above Clocks Row (JCV) ---
// When hourly blue rain inches boxes ARE present
export const WORLD_CLOCKS_MARGIN_TOP_DESKTOP = '-2.0vw';           // EDITABLE Desktop: Margin above clocks row (when hourly rain boxes are present)
export const WORLD_CLOCKS_MARGIN_TOP_MOBILE = '-2.0vw';            // EDITABLE Mobile: Margin above clocks row (when hourly rain boxes are present)

// When NO hourly blue rain inches boxes are present (compensates for no vertical box height)
export const WORLD_CLOCKS_MARGIN_TOP_NO_RAIN_DESKTOP = '-5.0vw';   // EDITABLE Desktop: Margin above clocks row when NO hourly rain boxes are present
export const WORLD_CLOCKS_MARGIN_TOP_NO_RAIN_MOBILE = '-5.0vw';    // EDITABLE Mobile: Margin above clocks row when NO hourly rain boxes are present

// Optional: Fine-tuning offset applied when NO hourly rain boxes are present
export const WORLD_CLOCKS_NO_RAIN_OFFSET_DESKTOP = '0vw';          // EDITABLE Desktop: Extra fine offset when NO rain boxes (e.g. '0vw', '-0.5vw')
export const WORLD_CLOCKS_NO_RAIN_OFFSET_MOBILE = '0vw';           // EDITABLE Mobile: Extra fine offset when NO rain boxes (e.g. '0vw', '-0.5vw')
export const WORLD_CLOCKS_MARGIN_BOTTOM_DESKTOP = '-6vw';        // EDITABLE Desktop: Margin below the clocks row
export const WORLD_CLOCKS_MARGIN_BOTTOM_MOBILE = '-4vw';         // EDITABLE Mobile: Margin below the clocks row

// Dial Track (outer ring without 5-min countdown)
export const WORLD_CLOCK_TRACK_COLOR_DESKTOP = 'rgba(255, 255, 255, 0.2)'; // EDITABLE Desktop: Default track stroke color
export const WORLD_CLOCK_TRACK_COLOR_MOBILE = 'rgba(255, 255, 255, 0.2)';  // EDITABLE Mobile: Default track stroke color
export const WORLD_CLOCK_TRACK_WIDTH_DESKTOP = 4;                 // EDITABLE Desktop: Track stroke thickness
export const WORLD_CLOCK_TRACK_WIDTH_MOBILE = 4;                  // EDITABLE Mobile: Track stroke thickness

// User Timezone Track Color Highlight (Matches current temperature color)
const WORLD_CLOCK_USER_TIMEZONE_TRACK_COLOR_MODE = 'temp'; // EDITABLE: 'temp' (matches current temp color) or custom color
export const WORLD_CLOCK_USER_TIMEZONE_TRACK_COLOR_DESKTOP = 'temp'; // EDITABLE Desktop: User timezone track color ('temp' or color string)
export const WORLD_CLOCK_USER_TIMEZONE_TRACK_COLOR_MOBILE = 'temp';  // EDITABLE Mobile: User timezone track color ('temp' or color string)
export const WORLD_CLOCK_USER_TIMEZONE_OVERRIDE = null;           // EDITABLE: Manual override (e.g. 'central', 'pacific', 'mountain', 'eastern', 'uk') or null for auto-detect

// Hands & Dot styling
export const WORLD_CLOCK_HANDS_COLOR_MODE = 'temp';               // EDITABLE: 'temp' (matches current temp color) or 'white' or custom string (e.g. 'rgba(255,255,255,0.9)')
const WORLD_CLOCK_HANDS_COLOR_DESKTOP = 'rgba(255, 255, 255, 0.9)'; // EDITABLE Desktop: Base hands color when mode is not temp
const WORLD_CLOCK_HANDS_COLOR_MOBILE = 'rgba(255, 255, 255, 0.9)';  // EDITABLE Mobile: Base hands color when mode is not temp
const WORLD_CLOCK_SECOND_HAND_COLOR = 'rgba(255, 255, 255, 0.2)';   // EDITABLE: Subtle second hand color matching clock dial
const WORLD_CLOCK_CENTER_DOT_OPACITY = 0;                  // EDITABLE: 0 to hide center dot (matching clock dial), 1 to show

// Labels below dials (Two lines: Line 1 Zone Name "where", Line 2 Actual Time "time")
export const WORLD_CLOCK_LABEL_ENABLED = true;                    // EDITABLE: Show labels under dials
export const WORLD_CLOCK_LABEL_SHOW_TIME = true;                  // EDITABLE: Include dynamic time string (e.g. "6:51a") with region name
export const WORLD_CLOCK_LABEL_LAYOUT_DESKTOP = 'column';         // EDITABLE Desktop: 'column' (two lines) or 'row' (side-by-side)
export const WORLD_CLOCK_LABEL_LAYOUT_MOBILE = 'column';          // EDITABLE Mobile: 'column' (two lines) or 'row' (side-by-side)
export const WORLD_CLOCK_LABEL_SPACES = 2;                        // EDITABLE: Number of typographic spaces if used in single row
export const WORLD_CLOCK_LABEL_GAP_DESKTOP = '0vw';               // EDITABLE Desktop: Extra spacing when in row layout
export const WORLD_CLOCK_LABEL_GAP_MOBILE = '0vw';                // EDITABLE Mobile: Extra spacing when in row layout
export const WORLD_CLOCK_LABEL_LINE_GAP_DESKTOP = 'calc(var(--world-clock-size) * 0.015)'; // EDITABLE Desktop: Vertical space between zone name and actual time (scales with dial)
export const WORLD_CLOCK_LABEL_LINE_GAP_MOBILE = 'calc(var(--world-clock-size) * 0.019)';  // EDITABLE Mobile: Vertical space between zone name and actual time (scales with dial)
export const WORLD_CLOCK_LABEL_MARGIN_TOP_DESKTOP = 'calc(var(--world-clock-size) * 0.06)'; // EDITABLE Desktop: Margin above label (scales with dial)
export const WORLD_CLOCK_LABEL_MARGIN_TOP_MOBILE = 'calc(var(--world-clock-size) * 0.062)'; // EDITABLE Mobile: Margin above label (scales with dial)

// Line 1: Zone Name ("where" - scales proportionally with dials)
export const WORLD_CLOCK_NAME_FONT_SIZE_DESKTOP = 'calc(var(--world-clock-size) * 0.13)';  // EDITABLE Desktop: Zone name (where) font size
export const WORLD_CLOCK_NAME_FONT_SIZE_MOBILE = 'calc(var(--world-clock-size) * 0.144)';  // EDITABLE Mobile: Zone name (where) font size
export const WORLD_CLOCK_NAME_FONT_FAMILY_DESKTOP = "'light', sans-serif"; // EDITABLE Desktop: Zone name font family
export const WORLD_CLOCK_NAME_FONT_FAMILY_MOBILE = "'light', sans-serif";  // EDITABLE Mobile: Zone name font family
export const WORLD_CLOCK_NAME_COLOR_DESKTOP = '#ffffff';          // EDITABLE Desktop: Zone name color
export const WORLD_CLOCK_NAME_COLOR_MOBILE = '#ffffff';           // EDITABLE Mobile: Zone name color
export const WORLD_CLOCK_NAME_OPACITY_DESKTOP = 0.85;             // EDITABLE Desktop: Zone name opacity
export const WORLD_CLOCK_NAME_OPACITY_MOBILE = 0.85;              // EDITABLE Mobile: Zone name opacity
export const WORLD_CLOCK_NAME_LETTER_SPACING_DESKTOP = '0.046vw'; // EDITABLE Desktop: Zone name letter spacing
export const WORLD_CLOCK_NAME_LETTER_SPACING_MOBILE = '0.02vw';   // EDITABLE Mobile: Zone name letter spacing

// Line 2: Actual Time ("time" - scales proportionally with dials)
export const WORLD_CLOCK_TIME_FONT_SIZE_DESKTOP = 'calc(var(--world-clock-size) * 0.13)';  // EDITABLE Desktop: Actual time font size
export const WORLD_CLOCK_TIME_FONT_SIZE_MOBILE = 'calc(var(--world-clock-size) * 0.144)';  // EDITABLE Mobile: Actual time font size
export const WORLD_CLOCK_TIME_FONT_FAMILY_DESKTOP = "'light', sans-serif"; // EDITABLE Desktop: Time font family
export const WORLD_CLOCK_TIME_FONT_FAMILY_MOBILE = "'light', sans-serif";  // EDITABLE Mobile: Time font family
export const WORLD_CLOCK_TIME_COLOR_DESKTOP = '#ffffff';          // EDITABLE Desktop: Time text color
export const WORLD_CLOCK_TIME_COLOR_MOBILE = '#ffffff';           // EDITABLE Mobile: Time text color
export const WORLD_CLOCK_TIME_OPACITY_DESKTOP = 0.85;             // EDITABLE Desktop: Time opacity
export const WORLD_CLOCK_TIME_OPACITY_MOBILE = 0.85;              // EDITABLE Mobile: Time opacity
export const WORLD_CLOCK_TIME_LETTER_SPACING_DESKTOP = '0.046vw'; // EDITABLE Desktop: Time letter spacing
export const WORLD_CLOCK_TIME_LETTER_SPACING_MOBILE = '0.02vw';   // EDITABLE Mobile: Time letter spacing

// Legacy fallback references
const WORLD_CLOCK_LABEL_FONT_SIZE_DESKTOP = WORLD_CLOCK_NAME_FONT_SIZE_DESKTOP;
const WORLD_CLOCK_LABEL_FONT_SIZE_MOBILE = WORLD_CLOCK_NAME_FONT_SIZE_MOBILE;
const WORLD_CLOCK_LABEL_LETTER_SPACING_DESKTOP = WORLD_CLOCK_NAME_LETTER_SPACING_DESKTOP;
const WORLD_CLOCK_LABEL_LETTER_SPACING_MOBILE = WORLD_CLOCK_NAME_LETTER_SPACING_MOBILE;
const WORLD_CLOCK_LABEL_FONT_FAMILY_DESKTOP = WORLD_CLOCK_NAME_FONT_FAMILY_DESKTOP;
const WORLD_CLOCK_LABEL_FONT_FAMILY_MOBILE = WORLD_CLOCK_NAME_FONT_FAMILY_MOBILE;
const WORLD_CLOCK_LABEL_COLOR_DESKTOP = WORLD_CLOCK_NAME_COLOR_DESKTOP;
const WORLD_CLOCK_LABEL_COLOR_MOBILE = WORLD_CLOCK_NAME_COLOR_MOBILE;
const WORLD_CLOCK_LABEL_OPACITY_DESKTOP = WORLD_CLOCK_NAME_OPACITY_DESKTOP;
const WORLD_CLOCK_LABEL_OPACITY_MOBILE = WORLD_CLOCK_NAME_OPACITY_MOBILE;
