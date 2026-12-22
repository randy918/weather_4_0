// =============================================================================
// config/sun-config.js
// Refresh dots, sun animation and sun gauge configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { state } from '../core/state.js';

// --- Dots Countdown Config ---
// Easily editable settings for the top refresh dots row
export const REFRESH_DOTS_RIGHT_GAP_VW = 30; // EDITABLE: Empty space on the right side (in vw). Try 20 or 30!
const DOT_SIZE_VW = 0.9;  // Match sun/moon rows
const DOT_GAP_VW = 0.49;  // Match sun/moon rows
// Auto-calculates exactly how many dots fit in the remaining space!
export const DOTS_COUNT = Math.floor((100 - REFRESH_DOTS_RIGHT_GAP_VW + DOT_GAP_VW) / (DOT_SIZE_VW + DOT_GAP_VW)); 
const DOT_SIZE = `${DOT_SIZE_VW}vw`;
export const DOT_GAP = `${DOT_GAP_VW}vw`;
// Default to a mid-range temperature color (60s°F range) - will be overridden by actual temp color
export const DOT_COLOR_ACTIVE = 'hsl(80, 90%, 40%)';
export const DOT_COLOR_INACTIVE = 'hsla(80, 90%, 40%, 0.15)';

// --- Temp Format Buttons Config ---
export const TEMP_BTN_FONT_SIZE = '3.5vw'; // EDITABLE: Button font size (225%)
export const TEMP_BTN_FONT_FAMILY = "'bold', sans-serif"; // EDITABLE: Font style
export const TEMP_BTN_BORDER_RADIUS = '0vw'; // EDITABLE: Outline rounded corners
const TEMP_BTN_BORDER_THICKNESS = '0vw'; // EDITABLE: Outline thickness
export const TEMP_BTN_PADDING = '0.4vw 1.2vw'; // EDITABLE: Inside spacing (top/bottom left/right)
export const TEMP_BTN_GAP = '2vw'; // EDITABLE: Space between the two buttons
const TEMP_BTN_OFFSET_X = '5.25vw'; // EDITABLE: Left/Right position (positive = right, negative = left)
const TEMP_BTN_OFFSET_Y = '-24.75vw'; // EDITABLE: Up/Down position (negative = UP, positive = DOWN)

// --- Wind Dots Config ---
// Easily editable settings for the wind speed dots row
export const WIND_DOTS_COUNT = 60;
export const WIND_DOT_SIZE = '1vw'; // Adjusted to fit all 60 dots
const WIND_DOT_GAP = '0.2vw';  // Slightly larger gap
export const WIND_LABEL_FONT_SIZE = '4.5vw'; // 2x text size (was 2.25vw)
export const WIND_MAX_MPH = 60;
export const WIND_MARGIN_TOP = '1.5vw';       // EDITABLE: Gap above the wind dots row
export const WIND_LABEL_OFFSET_Y = '-1vw';   // EDITABLE: Gap between the dots and the label
export const WIND_MARGIN_BOTTOM = '4vw';    // EDITABLE: Gap below the wind dots row

// --- Humidity Dots Config ---
// Settings for the RH (relative humidity) dots row
export const HUMIDITY_DOTS_COUNT = 60;  // Match wind row dot count
export const HUMIDITY_DOT_SIZE = '1vw';
const HUMIDITY_DOT_GAP = '0.5vw';  // Match wind row gap
export const HUMIDITY_LABEL_FONT_SIZE = '4.5vw'; // 2x text size (was 2.25vw)
const HUMIDITY_MAX_PERCENT = 100;
export const HUMIDITY_MARGIN_TOP = '7.25vw';      // EDITABLE: Gap above the humidity dots row
export const HUMIDITY_LABEL_OFFSET_Y = '-1vw';  // EDITABLE: Gap between the dots and the label
export const HUMIDITY_MARGIN_BOTTOM = '4vw';   // EDITABLE: Gap below the humidity dots row

// --- Dewpoint Dots Config ---
// Settings for the dew point dots row (20° to 80°)
export const DEWPOINT_DOTS_COUNT = 61;  // 61 dots for 20° to 80° range (inclusive)
export const DEWPOINT_DOT_SIZE = '1vw';
const DEWPOINT_DOT_GAP = '0.46vw';
export const DEWPOINT_LABEL_FONT_SIZE = '4.5vw'; // Match humidity label size
export const DEWPOINT_MIN_TEMP = 20;  // Minimum temperature for dots
export const DEWPOINT_MAX_TEMP = 80;  // Maximum temperature for dots
export const DEWPOINT_MARGIN_TOP = '7.25vw';      // EDITABLE: Gap above the dewpoint dots row
export const DEWPOINT_LABEL_OFFSET_Y = '-1vw';  // EDITABLE: Gap between the dots and the label
export const DEWPOINT_MARGIN_BOTTOM = '4vw';   // EDITABLE: Gap below the dewpoint dots row

// --- Sun Position Dots Config ---
// Settings for the sun position dots row (24 hours visualization)
export const SUN_DOTS_COUNT = 72;  // 72 dots for 24 hours (20 minutes per dot)
export const SUN_DOT_SIZE = '0.9vw';  // Slightly smaller than wind/humidity dots
export const SUN_DOT_GAP = '0.46vw';
export const SUN_CURRENT_DOT_SCALE = 2.5;  // 250% bigger for the "dot of the moment"
export const SUN_MARGIN_TOP = '6.75vw';      // EDITABLE: Gap above the sun dots row
export const SUN_LABEL_OFFSET_Y = '-1.5vw'; // EDITABLE: Gap between the dots and the labels
export const SUN_LABEL_FONT_SIZE = '4.5vw'; // EDITABLE: Font size for sun labels
export const SUN_MARGIN_BOTTOM = '4vw';   // EDITABLE: Gap below the sun dots row

// --- Moon Rise/Set Dots Config ---
// Settings for the moon rise/set dots row (24 hours visualization)
export const MOON_DOTS_COUNT = 72;  // 72 dots for 24 hours (20 minutes per dot)
export const MOON_DOT_SIZE = '0.9vw';
export const MOON_DOT_GAP = '0.46vw';
export const MOON_CURRENT_DOT_SCALE = 2.5;  // 250% bigger for the "dot of the moment"
export const MOON_MARGIN_TOP = '6vw';       // EDITABLE: Gap above the moon dots row
export const MOON_LABEL_OFFSET_Y = '-1.5vw'; // EDITABLE: Gap between the dots and the labels
export const MOON_LABEL_FONT_SIZE = '4.5vw'; // EDITABLE: Font size for moon labels
export const MOON_MARGIN_BOTTOM = '-8vw';    // EDITABLE: Gap below the moon dots row

// --- Live Sun Image & Solar Animation Config (GOES-19 SUVI Fe195 Å) ---
// Live Sunspot & Coronal image from NOAA GOES-19 Solar Ultraviolet Imager
// Band: Fe195 Å (Iron XII, 195 Ångströms, signature orange-red)
// Website: https://www.star.nesdis.noaa.gov/goes/SUVI_band.php?sat=G19&band=Fe195&length=60
export const SUN_IMAGE_BASE_URL = 'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/';
export const SUN_IMAGE_URL = 'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/latest.jpg';

// Duo Celestial Mode (Side-by-Side: Pacific Dial, Big Sun, Big Earth, UK Dial) Controls (JCV)
export const SUN_DUO_MODE = true;                          // EDITABLE: true = celestial row active; false = single sun
export const EARTH_IMAGE_ENABLED = false;                  // EDITABLE: Set false to hide Earth image and show G-Scale instead
export const GEOMAGNETIC_STORM_DIAL_ENABLED = true;        // EDITABLE: Enable G-Scale dial in place of Earth


// Celestial Interactivity & Refresh Controls (JCV)
export const CELESTIAL_ROTATION_ON_CLICK = true;           // EDITABLE: Clicking Sun or Earth triggers 1 round of rotation
export const CELESTIAL_ROTATION_ON_REFRESH = true;         // EDITABLE: 5-minute countdown refresh triggers 1 round of rotation for both
export const CELESTIAL_ROTATE_ON_INITIAL_LOAD = false;     // EDITABLE: false = static live on page load until clicked or refreshed; true = 1 round on load

// Left Circle: Sun Live (GOES-19 SUVI Fe195 Å) 27-Day Rotation Controls (JCV)
export const SUN_ANIMATION_ENABLED = false;                 // EDITABLE: Enable/disable time-span rotation animation
export const SUN_ANIMATION_DAYS = 27;                      // EDITABLE: Number of data days in time span (27 = full solar synodic rotation)
const SUN_ANIMATION_FPS = 12;                       // EDITABLE: Default frames per second (e.g. 12 = ~4.5s for 54-frame rotation cycle)
export const SUN_ANIMATION_FPS_DESKTOP = 12;               // EDITABLE Desktop: Frames per second (playback speed)
export const SUN_ANIMATION_FPS_MOBILE = 12;                // EDITABLE Mobile: Frames per second (playback speed)
const SUN_ANIMATION_CROSSFADE_ENABLED = true;       // EDITABLE: Enable/disable smooth dual-buffer cross-fade between rotation frames
export const SUN_ANIMATION_CROSSFADE_MS_DESKTOP = 70;      // EDITABLE Desktop: Cross-fade transition duration in milliseconds (e.g. 50-70ms)
export const SUN_ANIMATION_CROSSFADE_MS_MOBILE = 70;       // EDITABLE Mobile: Cross-fade transition duration in milliseconds (e.g. 50-70ms)
export const SUN_ANIMATION_LOOP_PAUSE_MS_DESKTOP = 1200;   // EDITABLE Desktop: Pause in ms on the latest frame before returning to idle/sizzle
export const SUN_ANIMATION_LOOP_PAUSE_MS_MOBILE = 1200;    // EDITABLE Mobile: Pause in ms on the latest frame before returning to idle/sizzle
export const SUN_ANIMATION_LOOP_PAUSE_MS = 1200;           // EDITABLE: Fallback pause in ms
export const SUN_ANIMATION_RESOLUTION_DESKTOP = '600x600'; // EDITABLE Desktop: Resolution
export const SUN_ANIMATION_RESOLUTION_MOBILE = '600x600';  // EDITABLE Mobile: Resolution

// Ease-In & Ease-Out Playback Dynamics (JCV)
// Eases out of the Live frame pause (slow start accelerating to cruise speed)
// and eases into the Live frame stop (decelerating smoothly before the pause)
export const SUN_ANIMATION_EASE_ENABLED = true;              // EDITABLE: Enable/disable ease-in and ease-out speed ramping
export const SUN_ANIMATION_EASE_FRAMES_DESKTOP = 6;          // EDITABLE Desktop: Number of frames to ease in and ease out (e.g. 5-7)
export const SUN_ANIMATION_EASE_FRAMES_MOBILE = 6;           // EDITABLE Mobile: Number of frames to ease in and ease out
export const SUN_ANIMATION_EASE_MAX_DELAY_MS_DESKTOP = 280;  // EDITABLE Desktop: Delay in ms for slowest ease frame (cruising is ~83ms)
export const SUN_ANIMATION_EASE_MAX_DELAY_MS_MOBILE = 280;   // EDITABLE Mobile: Delay in ms for slowest ease frame

// Verified 27-day historical frame sequence (55 frames sampled at 12-hour intervals up to today noon, ending with live sun)
export const SUN_ANIMATION_FRAMES = [
  '20262300000468_GOES19-SUVI-Fe195-600x600.jpg',
  '20262301200483_GOES19-SUVI-Fe195-600x600.jpg',
  '20262310000499_GOES19-SUVI-Fe195-600x600.jpg',
  '20262311200514_GOES19-SUVI-Fe195-600x600.jpg',
  '20262320000529_GOES19-SUVI-Fe195-600x600.jpg',
  '20262321200544_GOES19-SUVI-Fe195-600x600.jpg',
  '20262330000560_GOES19-SUVI-Fe195-600x600.jpg',
  '20262331200575_GOES19-SUVI-Fe195-600x600.jpg',
  '20262340000590_GOES19-SUVI-Fe195-600x600.jpg',
  '20262341201005_GOES19-SUVI-Fe195-600x600.jpg',
  '20262350001020_GOES19-SUVI-Fe195-600x600.jpg',
  '20262351201036_GOES19-SUVI-Fe195-600x600.jpg',
  '20262360001051_GOES19-SUVI-Fe195-600x600.jpg',
  '20262361201066_GOES19-SUVI-Fe195-600x600.jpg',
  '20262370001081_GOES19-SUVI-Fe195-600x600.jpg',
  '20262371201096_GOES19-SUVI-Fe195-600x600.jpg',
  '20262380000011_GOES19-SUVI-Fe195-600x600.jpg',
  '20262381200026_GOES19-SUVI-Fe195-600x600.jpg',
  '20262390000042_GOES19-SUVI-Fe195-600x600.jpg',
  '20262391200057_GOES19-SUVI-Fe195-600x600.jpg',
  '20262400000072_GOES19-SUVI-Fe195-600x600.jpg',
  '20262401200087_GOES19-SUVI-Fe195-600x600.jpg',
  '20262410000102_GOES19-SUVI-Fe195-600x600.jpg',
  '20262411200117_GOES19-SUVI-Fe195-600x600.jpg',
  '20262420000132_GOES19-SUVI-Fe195-600x600.jpg',
  '20262421200147_GOES19-SUVI-Fe195-600x600.jpg',
  '20262430000163_GOES19-SUVI-Fe195-600x600.jpg',
  '20262431200178_GOES19-SUVI-Fe195-600x600.jpg',
  '20262440000193_GOES19-SUVI-Fe195-600x600.jpg',
  '20262441200208_GOES19-SUVI-Fe195-600x600.jpg',
  '20262450000223_GOES19-SUVI-Fe195-600x600.jpg',
  '20262451200238_GOES19-SUVI-Fe195-600x600.jpg',
  '20262460000253_GOES19-SUVI-Fe195-600x600.jpg',
  '20262461200268_GOES19-SUVI-Fe195-600x600.jpg',
  '20262470000283_GOES19-SUVI-Fe195-600x600.jpg',
  '20262471200298_GOES19-SUVI-Fe195-600x600.jpg',
  '20262480000312_GOES19-SUVI-Fe195-600x600.jpg',
  '20262481200327_GOES19-SUVI-Fe195-600x600.jpg',
  '20262490000342_GOES19-SUVI-Fe195-600x600.jpg',
  '20262491200357_GOES19-SUVI-Fe195-600x600.jpg',
  '20262500000372_GOES19-SUVI-Fe195-600x600.jpg',
  '20262501200387_GOES19-SUVI-Fe195-600x600.jpg',
  '20262510000402_GOES19-SUVI-Fe195-600x600.jpg',
  '20262511200417_GOES19-SUVI-Fe195-600x600.jpg',
  '20262520000400_GOES19-SUVI-Fe195-600x600.jpg',
  '20262521200415_GOES19-SUVI-Fe195-600x600.jpg',
  '20262530000430_GOES19-SUVI-Fe195-600x600.jpg',
  '20262531200445_GOES19-SUVI-Fe195-600x600.jpg',
  '20262540000460_GOES19-SUVI-Fe195-600x600.jpg',
  '20262541200474_GOES19-SUVI-Fe195-600x600.jpg',
  '20262550000489_GOES19-SUVI-Fe195-600x600.jpg',
  '20262551200004_GOES19-SUVI-Fe195-600x600.jpg',
  '20262560000019_GOES19-SUVI-Fe195-600x600.jpg',
  '20262561200034_GOES19-SUVI-Fe195-600x600.jpg',
  '20262570000048_GOES19-SUVI-Fe195-600x600.jpg',
  '20262571200063_GOES19-SUVI-Fe195-600x600.jpg',
  '20262580000078_GOES19-SUVI-Fe195-600x600.jpg',
  '20262581200093_GOES19-SUVI-Fe195-600x600.jpg',
  '20262590000107_GOES19-SUVI-Fe195-600x600.jpg',
  '20262591200122_GOES19-SUVI-Fe195-600x600.jpg',
  '20262600000137_GOES19-SUVI-Fe195-600x600.jpg',
  '20262601200353_GOES19-SUVI-Fe195-600x600.jpg',
  '20262610000368_GOES19-SUVI-Fe195-600x600.jpg',
  '20262611200411_GOES19-SUVI-Fe195-600x600.jpg',
  '20262620000426_GOES19-SUVI-Fe195-600x600.jpg',
  '20262621227468_GOES19-SUVI-Fe195-600x600.jpg',
  'latest.jpg'
];

// Left Sun ("Sizzling Live Sun") Controls (JCV)
// Plays back recent stepped frames back-and-forth (ping-pong) to show live solar flare activity & winking white dots
export const SUN_SIZZLE_ENABLED = true;                    // EDITABLE: Enable/disable animation for left sizzling sun
export const SUN_SIZZLE_BAND = 'Fe195';                    // EDITABLE: NOAA SUVI band: 'Fe195' (coronal loops/bronze), 'Fe094' (hot solar flares/blue), 'He304' (prominence eruptions/red)
export const SUN_SIZZLE_FETCH_LENGTH_DESKTOP = 720;          // EDITABLE Desktop: Historical buffer to pull from NOAA (60 = ~1 hr, 120 = ~2 hrs, 720 = ~24 hrs)
export const SUN_SIZZLE_FETCH_LENGTH_MOBILE = 720;           // EDITABLE Mobile: Historical buffer to pull from NOAA
export const SUN_SIZZLE_FRAME_STEP_DESKTOP = 5;              // EDITABLE Desktop: Cadence step (~3-4m apart so solar flares visibly boil)
export const SUN_SIZZLE_FRAME_STEP_MOBILE = 5;               // EDITABLE Mobile: Cadence step (Increase this if mobile browser drops frames to cover more time)
export const SUN_SIZZLE_FRAME_COUNT_DESKTOP = 144;            // EDITABLE Desktop: Number of recent stepped frames in loop (e.g. 24, 36, 48, 72, 144)
export const SUN_SIZZLE_FRAME_COUNT_MOBILE = 144;             // EDITABLE Mobile: Number of recent stepped frames in loop
export const SUN_SIZZLE_FPS_DESKTOP = 16;                  // EDITABLE Desktop: Sizzle playback speed in FPS (6-7 FPS gives eye time to track individual flares)
export const SUN_SIZZLE_FPS_MOBILE = 16;                   // EDITABLE Mobile: Sizzle playback speed in FPS
const SUN_SIZZLE_FPS = 16;                          // EDITABLE: Fallback / default FPS
export const SUN_SIZZLE_PAUSE_END_MS = 150;                // EDITABLE: Pause in ms at turnaround ends (live frame and oldest frame) before reversing (0 for instant)
export const SUN_SIZZLE_PLAYBACK_MODE = 'pingpong';        // EDITABLE: 'pingpong' (1..36..1) or 'forward' (1..36, 1..36)
export const SUN_SIZZLE_CROSSFADE_MS_DESKTOP = 50;         // EDITABLE Desktop: Cross-fade transition in ms between sizzle frames (eliminates flicker)
export const SUN_SIZZLE_CROSSFADE_MS_MOBILE = 50;          // EDITABLE Mobile: Cross-fade transition in ms between sizzle frames
export const SUN_SIZZLE_AUTO_REFRESH_MS = 3 * 60 * 1000;   // EDITABLE: Auto-fetch fresh SUVI frames every 3 minutes

// =========================================================================
// --- Sun Sizzle Loading Placeholder (Pulsating Circle + Astronomical Sun Symbol ☉) (JCV) ---
// Displayed while the live NOAA SUVI sizzling sun movie is being fetched & preloaded.
// Matches the standard page dial stroke opacity & thickness, with a linear astronomical Sun (☉) symbol inside.
// =========================================================================
export const SUN_LOADER_ENABLED = true;                          // EDITABLE: Show pulsating circle + astronomical Sun symbol (☉) while sun movie is created
export const SUN_LOADER_SIZE_DESKTOP = 'auto';                   // EDITABLE Desktop: 'auto' (scales via SUN_LOADER_SIZE_SCALE_DESKTOP below) or direct vw (e.g. '25vw')
export const SUN_LOADER_SIZE_MOBILE = 'auto';                    // EDITABLE Mobile: 'auto' (scales via SUN_LOADER_SIZE_SCALE_MOBILE below) or direct vw (e.g. '27vw')
export const SUN_LOADER_SIZE_SCALE_DESKTOP = 0.85;               // EDITABLE Desktop: Placeholder size scale centered in place (1.0 = original 100%, 0.85 = 85% size)
export const SUN_LOADER_SIZE_SCALE_MOBILE = 0.85;                // EDITABLE Mobile: Placeholder size scale centered in place (1.0 = original 100%, 0.85 = 85% size)
export const SUN_LOADER_STROKE_WIDTH_DESKTOP = 2.2;              // EDITABLE Desktop: Outer circle & inner Sun symbol stroke thickness (SVG viewBox units; 2.2 matches standard dials)
export const SUN_LOADER_STROKE_WIDTH_MOBILE = 2.2;               // EDITABLE Mobile: Outer circle & inner Sun symbol stroke thickness (SVG viewBox units)
export const SUN_LOADER_STROKE_COLOR_DESKTOP = '#ffffff';        // EDITABLE Desktop: Stroke & center-dot color of circle & Sun symbol (☉)
export const SUN_LOADER_STROKE_COLOR_MOBILE = '#ffffff';         // EDITABLE Mobile: Stroke & center-dot color of circle & Sun symbol (☉)
export const SUN_LOADER_OPACITY_DESKTOP = 0.20;                  // EDITABLE Desktop: Base opacity ("o") matching standard page circles (0.20)
export const SUN_LOADER_OPACITY_MOBILE = 0.20;                   // EDITABLE Mobile: Base opacity ("o") matching standard page circles (0.20)
export const SUN_LOADER_OFFSET_UP_Y_DESKTOP = '0vw';             // EDITABLE Desktop: Shift UP (N) in vw (positive moves UP)
export const SUN_LOADER_OFFSET_UP_Y_MOBILE = '0vw';              // EDITABLE Mobile: Shift UP (N) in vw (positive moves UP)
export const SUN_LOADER_OFFSET_DOWN_Y_DESKTOP = '0vw';           // EDITABLE Desktop: Shift DOWN (S) in vw (positive moves DOWN)
export const SUN_LOADER_OFFSET_DOWN_Y_MOBILE = '0vw';            // EDITABLE Mobile: Shift DOWN (S) in vw (positive moves DOWN)
export const SUN_LOADER_OFFSET_LEFT_X_DESKTOP = '0vw';           // EDITABLE Desktop: Shift LEFT (W) in vw (positive moves LEFT)
export const SUN_LOADER_OFFSET_LEFT_X_MOBILE = '0vw';            // EDITABLE Mobile: Shift LEFT (W) in vw (positive moves LEFT)
export const SUN_LOADER_OFFSET_RIGHT_X_DESKTOP = '0vw';          // EDITABLE Desktop: Shift RIGHT (E) in vw (positive moves RIGHT)
export const SUN_LOADER_OFFSET_RIGHT_X_MOBILE = '0vw';           // EDITABLE Mobile: Shift RIGHT (E) in vw (positive moves RIGHT)
export const SUN_LOADER_SYMBOL_SCALE_DESKTOP = 1.0;              // EDITABLE Desktop: Astronomical Sun symbol (☉) scale inside outer circle (1.0 = balanced default)
export const SUN_LOADER_SYMBOL_SCALE_MOBILE = 1.0;               // EDITABLE Mobile: Astronomical Sun symbol (☉) scale inside outer circle
export const SUN_LOADER_SYMBOL_RADIUS_DESKTOP = 16;              // EDITABLE Desktop: Inner ☉ symbol ring radius (SVG 0..100 viewBox units; outer ring is 46)
export const SUN_LOADER_SYMBOL_RADIUS_MOBILE = 16;               // EDITABLE Mobile: Inner ☉ symbol ring radius (SVG 0..100 viewBox units)
export const SUN_LOADER_DOT_RADIUS_DESKTOP = 2.8;                // EDITABLE Desktop: Center dot radius of ☉ symbol (SVG viewBox units)
export const SUN_LOADER_DOT_RADIUS_MOBILE = 2.8;                 // EDITABLE Mobile: Center dot radius of ☉ symbol (SVG viewBox units)
export const SUN_LOADER_PULSE_DURATION_DESKTOP = '1.8s';         // EDITABLE Desktop: Pulsating cycle duration
export const SUN_LOADER_PULSE_DURATION_MOBILE = '1.8s';          // EDITABLE Mobile: Pulsating cycle duration
export const SUN_LOADER_PULSE_MIN_OPACITY = 0.25;                // EDITABLE: Lowest pulse opacity multiplier (fraction of base opacity)
export const SUN_LOADER_PULSE_MAX_OPACITY = 1.0;                 // EDITABLE: Peak pulse opacity multiplier (fraction of base opacity)
export const SUN_LOADER_MIN_READY_FRAMES_DESKTOP = 8;            // EDITABLE Desktop: Valid frames preloaded before revealing sizzling sun
export const SUN_LOADER_MIN_READY_FRAMES_MOBILE = 6;             // EDITABLE Mobile: Valid frames preloaded before revealing sizzling sun

// Seed list of latest stepped real-time NOAA SUVI Fe195 frames (~4m cadence spanning ~2.5 hrs for vivid flare sizzling)
export const SUN_SIZZLE_FRAMES_SEED = [
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572148075_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572152075_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572156075_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572200575_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572204576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572208576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572212576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572216576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572220576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572224576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572228576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572232576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572236576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572240576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572244576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572248576_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572252577_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572256577_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572301477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572305477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572309477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572313477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572317477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572321477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572325477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572329477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572333477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572337477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572341477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572345477_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572349478_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572353478_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262572357478_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262580002578_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262580006578_GOES19-SUVI-Fe195-600x600.jpg',
  'https://cdn.star.nesdis.noaa.gov/GOES19/SUVI/FD/Fe195/20262580010578_GOES19-SUVI-Fe195-600x600.jpg'
];

// =========================================================================
// --- Sun & Earth Sizing Config (JCV) ---
// Direct vw unit configuration (e.g. '32vw', '20vw', or plain numbers like 32, 20)
// =========================================================================
export const SUN_IMAGE_WIDTH_DESKTOP = 'auto';             // EDITABLE Desktop: 'auto' (scales via SUN_SIZE_SCALE_DESKTOP below, e.g. 1.85) or direct vw (e.g. '32vw')
export const SUN_IMAGE_WIDTH_MOBILE = 'auto';              // EDITABLE Mobile: 'auto' (scales via SUN_SIZE_SCALE_MOBILE below) or direct vw

export const EARTH_IMAGE_WIDTH_DESKTOP = 'auto';           // EDITABLE Desktop: 'auto' (scales via EARTH_SIZE_SCALE_DESKTOP below, e.g. 0.92 = 16vw) or direct vw
export const EARTH_IMAGE_WIDTH_MOBILE = 'auto';            // EDITABLE Mobile: 'auto' (scales via EARTH_SIZE_SCALE_MOBILE below) or direct vw

// =========================================================================
// --- Space Above & Below Celestial Row (JCV) ---
// Space between the top Timezone Clocks row and this Celestial (Pacific, Sun, Earth, UK) row
// =========================================================================
export const CELESTIAL_ROW_MARGIN_TOP_DESKTOP = '1.5vw';   // EDITABLE Desktop: Space ABOVE celestial row (gap below timezone clocks)
export const CELESTIAL_ROW_MARGIN_TOP_MOBILE = '2vw';      // EDITABLE Mobile: Space ABOVE celestial row (gap below timezone clocks)
export const CELESTIAL_ROW_MARGIN_BOTTOM_DESKTOP = '2vw';  // EDITABLE Desktop: Space BELOW celestial row (gap above city switcher)
export const CELESTIAL_ROW_MARGIN_BOTTOM_MOBILE = '0vw';   // EDITABLE Mobile: Space BELOW celestial row

// Compatibility aliases
export const SUN_IMAGE_MARGIN_TOP_DESKTOP = CELESTIAL_ROW_MARGIN_TOP_DESKTOP;
export const SUN_IMAGE_MARGIN_TOP_MOBILE = CELESTIAL_ROW_MARGIN_TOP_MOBILE;
export const SUN_IMAGE_MARGIN_BOTTOM_DESKTOP = CELESTIAL_ROW_MARGIN_BOTTOM_DESKTOP;
export const SUN_IMAGE_MARGIN_BOTTOM_MOBILE = CELESTIAL_ROW_MARGIN_BOTTOM_MOBILE;

// =========================================================================
// --- Sun Sizing & Position Controls (JCV) ---
// =========================================================================
export const SUN_IMAGE_INNER_SCALE_DESKTOP = 'auto';       // EDITABLE Desktop: 'auto' (scales with Sun width * 1.08 to crop watermark) or custom vw string (e.g. '34.5vw')
export const SUN_IMAGE_INNER_SCALE_MOBILE = 'auto';        // EDITABLE Mobile: 'auto' or custom vw string
export const SUN_IMAGE_OFFSET_Y_DESKTOP = '0vw';           // EDITABLE Desktop: Vertical position in vw (positive = DOWN, negative = UP; e.g. '0vw', '-0.5vw', '1vw')
export const SUN_IMAGE_OFFSET_Y_MOBILE = '0vw';            // EDITABLE Mobile: Vertical position in vw (positive = DOWN, negative = UP)
// --- NOAA Crop Alignment ---
// The Live Sizzle images and 27-day Rotation images are provided by NOAA with slightly different internal centerings!
// The Sizzle sun is your gold standard (at 0vw).
export const SUN_IMAGE_OFFSET_X_DESKTOP = '0vw';           // EDITABLE Desktop: Inner image horizontal offset (e.g. '0vw')
export const SUN_IMAGE_OFFSET_X_MOBILE = '-3vw';            // EDITABLE Mobile: Inner image horizontal offset
export const SUN_ROTATION_OFFSET_X_DESKTOP = '2vw';       // EDITABLE Desktop: Shifts 27-day movie left/right without moving others
export const SUN_ROTATION_OFFSET_X_MOBILE = '-1.5vw';        // EDITABLE Mobile: Shifts 27-day movie left/right

export const SUN_MASK_RADIUS_DESKTOP = '49.5%';            // EDITABLE Desktop: Circular mask radius
export const SUN_MASK_RADIUS_MOBILE = '49.5%';             // EDITABLE Mobile: Circular mask radius
export const SUN_MASK_POSITION_Y_DESKTOP = '50%';          // EDITABLE Desktop: Mask center Y position
export const SUN_MASK_POSITION_Y_MOBILE = '50%';           // EDITABLE Mobile: Mask center Y position
export const SUN_IMAGE_OPACITY_DESKTOP = 1.0;              // EDITABLE Desktop: Overall opacity (0.0 to 1.0)
export const SUN_IMAGE_OPACITY_MOBILE = 1.0;               // EDITABLE Mobile: Overall opacity (0.0 to 1.0)
export const SUN_IMAGE_BLEND_MODE_DESKTOP = 'plus-lighter';  // EDITABLE Desktop: Inner frame-to-frame crossfade blend ('plus-lighter' prevents brightness dips)
export const SUN_IMAGE_BLEND_MODE_MOBILE = 'plus-lighter';   // EDITABLE Mobile: Inner frame-to-frame crossfade blend

// =========================================================================
// --- Sizzling Sun Interactive Zoom, Pinch, Drag & Z-Layer Controls (JCV) ---
// Desktop Mouse: 1st click -> 150%, 2nd click -> 200%, 3rd click -> reset to 100% & home; drag anytime.
// iPhone & iPad Touch: 2-finger pinch/spread (1.0x to 3.0x), 1-finger drag when zoomed, 1-finger tap to reset home.
// =========================================================================
export const SUN_ZOOM_ENABLED = true;                          // EDITABLE: Enable desktop 150% -> 200% -> 100% mouse click zoom cycle
export const SUN_ZOOM_STEP_1_SCALE_DESKTOP = 1.5;              // EDITABLE Desktop: 1st mouse click scale (1.5 = 150%)
export const SUN_ZOOM_STEP_1_SCALE_MOBILE = 1.5;               // EDITABLE Mobile: Fallback 1st step scale
export const SUN_ZOOM_STEP_2_SCALE_DESKTOP = 2.0;              // EDITABLE Desktop: 2nd mouse click scale (2.0 = 200%)
export const SUN_ZOOM_STEP_2_SCALE_MOBILE = 2.0;               // EDITABLE Mobile: Fallback 2nd step scale
export const SUN_PINCH_ZOOM_ENABLED = true;                    // EDITABLE: Enable fluid 2-finger touch pinch/de-zoom on iPhone & iPad
export const SUN_PINCH_MIN_SCALE_DESKTOP = 1.0;                // EDITABLE Desktop/iPad: Minimum pinch scale (1.0 = 100%)
export const SUN_PINCH_MIN_SCALE_MOBILE = 1.0;                 // EDITABLE Mobile/iPhone: Minimum pinch scale (1.0 = 100%)
export const SUN_PINCH_MAX_SCALE_DESKTOP = 3.0;                // EDITABLE Desktop/iPad: Maximum pinch scale (3.0 = 300%)
export const SUN_PINCH_MAX_SCALE_MOBILE = 3.0;                 // EDITABLE Mobile/iPhone: Maximum pinch scale (3.0 = 300%)
export const SUN_PINCH_SNAP_HOME_THRESHOLD = 1.03;             // EDITABLE: Pinching down at/below 103% smoothly settles back to 100% & home
export const SUN_ZOOM_TRANSITION_MS_DESKTOP = 360;             // EDITABLE Desktop: Smooth zoom & snap-home duration in ms
export const SUN_ZOOM_TRANSITION_MS_MOBILE = 360;              // EDITABLE Mobile: Smooth zoom & snap-home duration in ms
export const SUN_DRAG_ENABLED = true;                          // EDITABLE: Allow dragging the Sun to reposition away from gauges
export const SUN_DRAG_AT_DEFAULT_SCALE_DESKTOP = true;         // EDITABLE Desktop Mouse: Allow dragging even at 100% scale (resets on cycle)
export const SUN_DRAG_AT_DEFAULT_SCALE_MOBILE = false;         // EDITABLE Touch: false keeps 1-finger page scroll at 100%, drags when zoomed
export const SUN_DRAG_CLICK_THRESHOLD_PX = 6;                  // EDITABLE: Movement (px) separating a tap/click from a drag
export const SUN_CONTAINER_BLEND_MODE_DESKTOP = 'lighten';     // EDITABLE Desktop: Outer Sun blend over gauges & dark purple bg ('lighten')
export const SUN_CONTAINER_BLEND_MODE_MOBILE = 'lighten';      // EDITABLE Mobile: Outer Sun blend over gauges & dark purple bg ('lighten')
export const SUN_ZOOM_Z_MODE = 'above';                        // EDITABLE: 'above' (above all sun gauges/clocks/orrery) or 'under' (under all sun gauges)
export const SUN_ZOOM_Z_INDEX_ABOVE_DESKTOP = 500;             // EDITABLE Desktop: z-index when SUN_ZOOM_Z_MODE === 'above'
export const SUN_ZOOM_Z_INDEX_ABOVE_MOBILE = 500;              // EDITABLE Mobile: z-index when SUN_ZOOM_Z_MODE === 'above'
export const SUN_ZOOM_Z_INDEX_UNDER_DESKTOP = 1;               // EDITABLE Desktop: z-index when SUN_ZOOM_Z_MODE === 'under'
export const SUN_ZOOM_Z_INDEX_UNDER_MOBILE = 1;                // EDITABLE Mobile: z-index when SUN_ZOOM_Z_MODE === 'under'
export const SUN_GAUGES_Z_INDEX_DESKTOP = 5;                   // EDITABLE Desktop: Sun gauges z-index (sits below 500 in 'above', above 1 in 'under')
export const SUN_GAUGES_Z_INDEX_MOBILE = 5;                    // EDITABLE Mobile: Sun gauges z-index

state.sunZoomStep = 0;        // Desktop mouse step: 0 = 100%, 1 = 150%, 2 = 200%
state.sunCurrentScale = 1.0;  // Active continuous scale (1.0 .. 3.0)
state.sunPanXVw = 0;          // Dragged horizontal offset in vw
state.sunPanYVw = 0;          // Dragged vertical offset in vw
