// =============================================================================
// orrery/orrery-config.js
// Orrery (solar system view) configuration (JCV).
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================

import { calcMoonOrreryAngle, calcPlanetOrreryAngle } from './orrery-math.js';

// ==========================================
// --- EDITABLE: Orrery / Planetary Orbit Ring Config (JCV) ---
// ==========================================
export const ORRERY_ENABLED = true;                         // EDITABLE: Toggle visibility of Orrery section
export const ORRERY_TOP_OFFSET_DESKTOP = '2vw';             // EDITABLE Desktop: Vertical offset below cumulative top banners
export const ORRERY_TOP_OFFSET_MOBILE = '-2vw';              // EDITABLE Mobile: Vertical offset below cumulative top banners
export const ORRERY_MARGIN_TOP_DESKTOP = '8vw';             // EDITABLE Desktop: Spacing above Orrery section
export const ORRERY_MARGIN_TOP_MOBILE = '-1vw';              // EDITABLE Mobile: Spacing above Orrery section
export const ORRERY_MARGIN_BOTTOM_DESKTOP = '-5vw';          // EDITABLE Desktop: Spacing below Orrery section
export const ORRERY_MARGIN_BOTTOM_MOBILE = '3vw';           // EDITABLE Mobile: Spacing below Orrery section
export const ORRERY_RADIUS_DESKTOP = '35vw';                // EDITABLE Desktop: Planetary orbit ring radius (diameter = 2x) — Saturn orbits here
export const ORRERY_RADIUS_MOBILE = '35vw';                 // EDITABLE Mobile: Planetary orbit ring radius (diameter = 2x) — Saturn orbits here
export const ORRERY_TRACK_COLOR = 'rgba(255, 255, 255, 0.2)'; // EDITABLE: Orbit ring track stroke color (matches app gauges)
export const ORRERY_TRACK_WIDTH_DESKTOP = '0.05vw';         // EDITABLE Desktop: Orbit ring track stroke width
export const ORRERY_TRACK_WIDTH_MOBILE = '0.10vw';          // EDITABLE Mobile: Orbit ring track stroke width
export const ORRERY_Z_INDEX = '10';                         // EDITABLE: Stacking context layer index

// --- EDITABLE: Planet Distance Labels Config (JCV) ---
export const ORRERY_PLANET_LABELS_ENABLED = true;                   // EDITABLE: Toggle visibility of planet distance labels
export const ORRERY_PLANET_LABEL_FONT_SIZE_DESKTOP = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.11)'; // EDITABLE Desktop: Label font size
export const ORRERY_PLANET_LABEL_FONT_SIZE_MOBILE = 'calc(var(--solar-flare-dial-size, var(--celestial-dial-size, 13.5vw)) * 0.11)';  // EDITABLE Mobile: Label font size
export const ORRERY_PLANET_LABEL_GAP_DESKTOP = '1vw';             // EDITABLE Desktop: Space/gap y-above planet distance labels (between labels and planets)
export const ORRERY_PLANET_LABEL_GAP_MOBILE  = '1vw';             // EDITABLE Mobile: Space/gap y-above planet distance labels
export const ORRERY_PLANET_LABEL_MARGIN_TOP_DESKTOP = ORRERY_PLANET_LABEL_GAP_DESKTOP; // Backward compatibility alias
export const ORRERY_PLANET_LABEL_MARGIN_TOP_MOBILE  = ORRERY_PLANET_LABEL_GAP_MOBILE;  // Backward compatibility alias
export const ORRERY_LABEL_COLLISION_DETECTION_ENABLED = true;        // EDITABLE: Toggle automatic label collision detection & 90-deg CCW avoidance
export const ORRERY_LABEL_COLLISION_BUFFER_DESKTOP = '0.5vw';        // EDITABLE Desktop: Safety cushion around obstacles
export const ORRERY_LABEL_COLLISION_BUFFER_MOBILE = '0.5vw';         // EDITABLE Mobile: Safety cushion around obstacles
export const ORRERY_LABEL_TRANSITION_DURATION = '0.35s';             // EDITABLE: Smooth gliding transition duration when pivoting

// --- EDITABLE: Central Sun In Orrery Config (JCV) ---
export const ORRERY_SUN_ENABLED = true;                         // EDITABLE: Toggle visibility of central Sun
export const ORRERY_SUN_IMAGE_URL = 'img/p-su.png';             // EDITABLE: Sun transparent/lighten PNG asset path
export const ORRERY_SUN_WIDTH_DESKTOP = '12.0vw';               // EDITABLE Desktop: Central Sun image width (doubled from 6.0vw)
export const ORRERY_SUN_WIDTH_MOBILE = '15.2vw';                // EDITABLE Mobile: Central Sun image width (doubled from 9.5vw)
export const ORRERY_SUN_HEIGHT_DESKTOP = 'auto';                // EDITABLE Desktop: Sun height ('auto' preserves aspect ratio)
export const ORRERY_SUN_HEIGHT_MOBILE = 'auto';                 // EDITABLE Mobile: Sun height
export const ORRERY_SUN_SCALE_DESKTOP = '0.75';                  // EDITABLE Desktop: Central Sun scale (e.g. 0.5 for half size)
export const ORRERY_SUN_SCALE_MOBILE = '0.75';                   // EDITABLE Mobile: Central Sun scale (e.g. 0.5 for half size)
export const ORRERY_SUN_ROTATION_ENABLED = true;                // EDITABLE: Toggle centered rotation of Sun
export const ORRERY_SUN_ROTATION_PERIOD_DESKTOP = '30s';        // EDITABLE Desktop: Rate of rotation for primary Sun (twirl speed)
export const ORRERY_SUN_ROTATION_PERIOD_MOBILE = '30s';         // EDITABLE Mobile: Rate of rotation for primary Sun
export const ORRERY_SUN_ROTATION_DIRECTION = 'reverse';          // EDITABLE: Rotation direction ('normal' = clockwise, 'reverse' = counter-clockwise)
export const ORRERY_SUN_OPACITY = '1.0';                        // EDITABLE: Sun opacity (0.0 to 1.0)
export const ORRERY_SUN_BLEND_MODE = 'screen';                  // EDITABLE: Primary Sun layer blend mode
export const ORRERY_SUN_PRIMARY_Z_INDEX = '1';                  // EDITABLE: Primary Sun relative z-index
export const ORRERY_SUN_Z_INDEX = '12';                         // EDITABLE: Stacking layer index for central Sun container
export const ORRERY_SUN_GLOW_BLUR_DESKTOP = '0.8vw';            // EDITABLE Desktop: Solar corona ambient glow blur
export const ORRERY_SUN_GLOW_BLUR_MOBILE = '1.2vw';             // EDITABLE Mobile: Solar corona ambient glow blur
export const ORRERY_SUN_GLOW_COLOR = 'rgba(255, 140, 0, 0.45)'; // EDITABLE: Solar corona ambient glow color

// --- EDITABLE: Sizzling Sun Duplicate Z-Layer Config (JCV) ---
export const ORRERY_SUN_SIZZLE_ENABLED = true;                         // EDITABLE: Toggle duplicate counter-rotating sizzling sun layer
export const ORRERY_SUN_SIZZLE_ROTATION_ENABLED = true;                // EDITABLE: Toggle rotation of sizzling duplicate layer
export const ORRERY_SUN_SIZZLE_ROTATION_PERIOD_DESKTOP = '30s';        // EDITABLE Desktop: Rate of rotation for duplicate sizzle Sun
export const ORRERY_SUN_SIZZLE_ROTATION_PERIOD_MOBILE = '30s';         // EDITABLE Mobile: Rate of rotation for duplicate sizzle Sun
export const ORRERY_SUN_SIZZLE_ROTATION_DIRECTION = 'reverse';          // EDITABLE: Counter-rotation direction ('normal' for counter-clockwise with counter-spin keyframes)
export const ORRERY_SUN_SIZZLE_OPACITY_DESKTOP = '1.0';                // EDITABLE Desktop: Sizzle duplicate layer opacity (0.0 to 1.0)
export const ORRERY_SUN_SIZZLE_OPACITY_MOBILE = '1.0';                 // EDITABLE Mobile: Sizzle duplicate layer opacity
export const ORRERY_SUN_SIZZLE_BLEND_MODE = 'screen';                  // EDITABLE: Blend mode for duplicate sizzle layer
export const ORRERY_SUN_SIZZLE_Z_INDEX = '2';                          // EDITABLE: Sizzle duplicate layer relative z-index (stacked above primary)

// --- EDITABLE: Orrery Orbit Ring Soft Fade Mask Config (JCV) ---
// Option 4: Smoothly fades the gray orbit tracks in and out around each planet,
// eliminating abrupt edges and creating a natural, soft shadow fade on the orbit wires.
export const ORRERY_RING_GAPS_ENABLED          = true;    // EDITABLE: Toggle soft fade gaps in orbit rings behind planets
const ORRERY_RING_GAP_PRESET            = 'BS-B';  // EDITABLE: Active preset: 'BS-A' (baseline) or 'BS-B' (+50% growth)

// === PRESET ARCHIVE: BS-A (Baseline Soft Fade) ===
// const ORRERY_RING_GAP_SCALE_DESKTOP     = 1.0;
// const ORRERY_RING_GAP_SCALE_MOBILE      = 1.0;
// const ORRERY_RING_GAP_CORE_PERCENT      = '25%';
// const ORRERY_RING_GAP_MID_PERCENT       = '60%';
// const ORRERY_SATURN_GAP_RADIUS_DESKTOP  = '7.5';
// const ORRERY_SATURN_GAP_RADIUS_MOBILE   = '8.5';
// const ORRERY_JUPITER_GAP_RADIUS_DESKTOP = '5.0';
// const ORRERY_JUPITER_GAP_RADIUS_MOBILE  = '5.8';
// const ORRERY_MARS_GAP_RADIUS_DESKTOP    = '3.6';
// const ORRERY_MARS_GAP_RADIUS_MOBILE     = '4.2';
// const ORRERY_EARTH_GAP_RADIUS_DESKTOP   = '4.2';
// const ORRERY_EARTH_GAP_RADIUS_MOBILE    = '4.8';
// const ORRERY_VENUS_GAP_RADIUS_DESKTOP   = '3.6';
// const ORRERY_VENUS_GAP_RADIUS_MOBILE    = '4.2';
// const ORRERY_MERCURY_GAP_RADIUS_DESKTOP = '3.0';
// const ORRERY_MERCURY_GAP_RADIUS_MOBILE  = '3.5';

// === ACTIVE PRESET: BS-B (+50% Growth Soft Fade) ===
export const ORRERY_RING_GAP_SCALE_DESKTOP     = 2;     // EDITABLE Desktop: Multiplier for gap size around planets (+50% growth for BS-B)
export const ORRERY_RING_GAP_SCALE_MOBILE      = 1.5;     // EDITABLE Mobile: Multiplier for gap size around planets (+50% growth for BS-B)
export const ORRERY_RING_GAP_CORE_PERCENT      = '25%';   // EDITABLE: Inner core fully masked (0% to 100%)
export const ORRERY_RING_GAP_MID_PERCENT       = '60%';   // EDITABLE: Midpoint of gradual shadow fade (0% to 100%)
export const ORRERY_SATURN_GAP_RADIUS_DESKTOP  = '7.5';   // EDITABLE Desktop: Saturn soft fade radius (SVG units, covers planetary rings)
export const ORRERY_SATURN_GAP_RADIUS_MOBILE   = '8.5';   // EDITABLE Mobile: Saturn soft fade radius
export const ORRERY_JUPITER_GAP_RADIUS_DESKTOP = '5.0';   // EDITABLE Desktop: Jupiter soft fade radius
export const ORRERY_JUPITER_GAP_RADIUS_MOBILE  = '5.8';   // EDITABLE Mobile: Jupiter soft fade radius
export const ORRERY_MARS_GAP_RADIUS_DESKTOP    = '3.6';   // EDITABLE Desktop: Mars soft fade radius
export const ORRERY_MARS_GAP_RADIUS_MOBILE     = '4.2';   // EDITABLE Mobile: Mars soft fade radius
export const ORRERY_EARTH_GAP_RADIUS_DESKTOP   = '4.2';   // EDITABLE Desktop: Earth soft fade radius
export const ORRERY_EARTH_GAP_RADIUS_MOBILE    = '4.8';   // EDITABLE Mobile: Earth soft fade radius
export const ORRERY_VENUS_GAP_RADIUS_DESKTOP   = '3.6';   // EDITABLE Desktop: Venus soft fade radius
export const ORRERY_VENUS_GAP_RADIUS_MOBILE    = '4.2';   // EDITABLE Mobile: Venus soft fade radius
export const ORRERY_MERCURY_GAP_RADIUS_DESKTOP = '3.0';   // EDITABLE Desktop: Mercury soft fade radius
export const ORRERY_MERCURY_GAP_RADIUS_MOBILE  = '3.5';   // EDITABLE Mobile: Mercury soft fade radius

// --- EDITABLE: Orrery Planet Drop Shadow Group Config (JCV) ---
// Configures planet drop shadows as a unified group on desktop & mobile.
// The orbit rings serve as masks so shadows cast ONLY onto the gray orbit rings.
export const ORRERY_PLANET_SHADOW_ENABLED      = false;   // EDITABLE: Toggle duplicate planet drop shadow layer (false when using virtual mask ring gaps)
export const ORRERY_PLANET_SHADOW_COLOR        = 'rgba(0, 0, 0, 0.90)'; // EDITABLE: Planet drop shadow color & opacity
export const ORRERY_PLANET_SHADOW_BLUR_DESKTOP = '0.8vw';         // EDITABLE Desktop: Group drop shadow blur radius
export const ORRERY_PLANET_SHADOW_BLUR_MOBILE  = '1.2vw';         // EDITABLE Mobile: Group drop shadow blur radius
export const ORRERY_PLANET_SHADOW_X_DESKTOP    = '0.2vw';         // EDITABLE Desktop: Group drop shadow horizontal offset
export const ORRERY_PLANET_SHADOW_X_MOBILE     = '0.35vw';        // EDITABLE Mobile: Group drop shadow horizontal offset
export const ORRERY_PLANET_SHADOW_Y_DESKTOP    = '0.3vw';         // EDITABLE Desktop: Group drop shadow vertical offset
export const ORRERY_PLANET_SHADOW_Y_MOBILE     = '0.55vw';        // EDITABLE Mobile: Group drop shadow vertical offset

// --- EDITABLE: Saturn Planet On Orbit Ring Config (JCV) ---
export const ORRERY_SATURN_IMAGE_URL = 'img/p-sa.png';       // EDITABLE: Saturn transparent PNG asset path
export const ORRERY_SATURN_WIDTH_DESKTOP = '6.5vw';         // EDITABLE Desktop: Saturn planet width (aspect ratio maintained)
export const ORRERY_SATURN_WIDTH_MOBILE = '8vw';           // EDITABLE Mobile: Saturn planet width (aspect ratio maintained)
export const ORRERY_SATURN_HEIGHT_DESKTOP = 'auto';         // EDITABLE Desktop: Saturn height ('auto' preserves natural 855:400 aspect ratio)
export const ORRERY_SATURN_HEIGHT_MOBILE = 'auto';          // EDITABLE Mobile: Saturn height ('auto' preserves natural 855:400 aspect ratio)
// AUTO-CALCULATED: Saturn's real ecliptic longitude for today → orrery clockwise CSS angle
// To override, replace calcPlanetOrreryAngle('saturn') with a literal e.g. '347deg'
export const ORRERY_SATURN_ORBIT_ANGLE_DESKTOP = calcPlanetOrreryAngle('saturn'); // AUTO: real ephemeris
export const ORRERY_SATURN_ORBIT_ANGLE_MOBILE  = calcPlanetOrreryAngle('saturn'); // AUTO: real ephemeris
export const ORRERY_SATURN_RADIAL_OFFSET_DESKTOP = '0vw';   // EDITABLE Desktop: Radial offset from orbit track (+ outward, - inward)
export const ORRERY_SATURN_RADIAL_OFFSET_MOBILE = '0vw';    // EDITABLE Mobile: Radial offset from orbit track
export const ORRERY_SATURN_ROTATION_ENABLED = false;        // EDITABLE: Toggle continuous revolution around orbit ring (true = orbiting, false = stationary at orbit angle)
export const ORRERY_SATURN_ORBIT_PERIOD_DESKTOP = '120s';   // EDITABLE Desktop: Duration for 1 full 360-degree orbit revolution
export const ORRERY_SATURN_ORBIT_PERIOD_MOBILE = '120s';    // EDITABLE Mobile: Duration for 1 full 360-degree orbit revolution
export const ORRERY_SATURN_ROTATION_DIRECTION = 'normal';   // EDITABLE: Orbit direction ('normal' = clockwise, 'reverse' = counter-clockwise)
export const ORRERY_SATURN_AXIAL_TILT_DESKTOP = '0deg';     // EDITABLE Desktop: Saturn ring tilt angle (e.g. 0deg, -15deg, 26.7deg)
export const ORRERY_SATURN_AXIAL_TILT_MOBILE = '0deg';      // EDITABLE Mobile: Saturn ring tilt angle
export const ORRERY_SATURN_KEEP_AXIAL_TILT = true;          // EDITABLE: Keep celestial axial ring tilt fixed in space during revolution
export const ORRERY_SATURN_OPACITY = '1.0';                 // EDITABLE: Saturn opacity (0.0 to 1.0)
export const ORRERY_SATURN_Z_INDEX = '15';                   // EDITABLE: Saturn layer index above orbit track
export const ORRERY_SATURN_TRACK_WIDTH_DESKTOP = '0.15vw';   // EDITABLE Desktop: Saturn outermost ring stroke width (independent of inner rings)
export const ORRERY_SATURN_TRACK_WIDTH_MOBILE  = '0.20vw';   // EDITABLE Mobile: Saturn outermost ring stroke width

// --- EDITABLE: Saturn Atmosphere Glow Config (JCV) ---
export const ORRERY_SATURN_GLOW_COLOR = 'rgba(255, 220, 150, 0.35)'; // EDITABLE: Optional atmospheric celestial glow color
export const ORRERY_SATURN_GLOW_BLUR_DESKTOP = '0vw';       // EDITABLE Desktop: Optional glow blur radius (set e.g. 0.8vw to enable aura)
export const ORRERY_SATURN_GLOW_BLUR_MOBILE = '0vw';        // EDITABLE Mobile: Optional glow blur radius

// --- EDITABLE: Jupiter Planet On Orbit Ring Config (JCV) ---
// Ring spacing rule: each inner ring's CIRCUMFERENCE is 1/6 less than the outer ring's.
// C_jupiter = C_saturn × (5/6)  →  since C = 2π·r, radius scales by the same ratio:
// Jupiter ring radius = Saturn radius × (5/6) = 30vw × 5/6 = 25vw
// (Jupiter circumference = 83.33% of Saturn circumference)
export const ORRERY_JUPITER_RING_RADIUS_DESKTOP = '30vw';     // EDITABLE Desktop: Jupiter orbit ring radius (shifted out one ring — was 25vw)
export const ORRERY_JUPITER_RING_RADIUS_MOBILE  = '30vw';     // EDITABLE Mobile: Jupiter orbit ring radius
export const ORRERY_JUPITER_IMAGE_URL = 'img/p-ju.png';       // EDITABLE: Jupiter transparent PNG asset path
export const ORRERY_JUPITER_WIDTH_DESKTOP = '4.5vw';          // EDITABLE Desktop: Jupiter planet image width
export const ORRERY_JUPITER_WIDTH_MOBILE  = '5.6vw';            // EDITABLE Mobile: Jupiter planet image width
export const ORRERY_JUPITER_HEIGHT_DESKTOP = 'auto';          // EDITABLE Desktop: Jupiter height ('auto' preserves aspect ratio)
export const ORRERY_JUPITER_HEIGHT_MOBILE  = 'auto';          // EDITABLE Mobile: Jupiter height
// AUTO-CALCULATED: Jupiter's real ecliptic longitude for today → orrery clockwise CSS angle
// To override, replace calcPlanetOrreryAngle('jupiter') with a literal e.g. '125deg'
export const ORRERY_JUPITER_ORBIT_ANGLE_DESKTOP = calcPlanetOrreryAngle('jupiter'); // AUTO: real ephemeris
export const ORRERY_JUPITER_ORBIT_ANGLE_MOBILE  = calcPlanetOrreryAngle('jupiter'); // AUTO: real ephemeris
export const ORRERY_JUPITER_RADIAL_OFFSET_DESKTOP = '0vw';    // EDITABLE Desktop: Radial offset from orbit track (+ outward, - inward)
export const ORRERY_JUPITER_RADIAL_OFFSET_MOBILE  = '0vw';    // EDITABLE Mobile: Radial offset from orbit track
export const ORRERY_JUPITER_ROTATION_ENABLED = false;         // EDITABLE: Toggle continuous revolution (true = orbiting, false = stationary)
export const ORRERY_JUPITER_ORBIT_PERIOD_DESKTOP = '90s';     // EDITABLE Desktop: Duration for 1 full orbit revolution (Jupiter ~11.9yr, faster than Saturn)
export const ORRERY_JUPITER_ORBIT_PERIOD_MOBILE  = '90s';     // EDITABLE Mobile: Duration for 1 full orbit revolution
export const ORRERY_JUPITER_ROTATION_DIRECTION = 'normal';    // EDITABLE: Orbit direction ('normal' = clockwise, 'reverse' = counter-clockwise)
export const ORRERY_JUPITER_AXIAL_TILT_DESKTOP = '0deg';      // EDITABLE Desktop: Image orientation tilt (e.g. '0deg' upright, '-23deg' tilted)
export const ORRERY_JUPITER_AXIAL_TILT_MOBILE  = '0deg';      // EDITABLE Mobile: Image orientation tilt
export const ORRERY_JUPITER_KEEP_AXIAL_TILT = true;           // EDITABLE: Keep image orientation fixed in space during revolution
export const ORRERY_JUPITER_OPACITY = '1.0';                  // EDITABLE: Jupiter opacity (0.0 to 1.0)
export const ORRERY_JUPITER_Z_INDEX = '14';                   // EDITABLE: Jupiter layer index

// --- EDITABLE: Jupiter Atmosphere Glow Config (JCV) ---
export const ORRERY_JUPITER_GLOW_COLOR = 'rgba(210, 180, 140, 0.30)'; // EDITABLE: Optional atmospheric glow color
export const ORRERY_JUPITER_GLOW_BLUR_DESKTOP = '0vw';        // EDITABLE Desktop: Optional glow blur radius (set e.g. 0.8vw to enable aura)
export const ORRERY_JUPITER_GLOW_BLUR_MOBILE  = '0vw';        // EDITABLE Mobile: Optional glow blur radius

// --- EDITABLE: Jupiter Galilean Moons Config (Telescope Simulation) (JCV) ---
export const ORRERY_JUPITER_MOONS_ENABLED = true;                 // EDITABLE: Toggle Galilean moons simulation (Io, Europa, Ganymede, Callisto)
export const ORRERY_JUPITER_MOONS_TRUE_LIMB_SCALE = true;         // EDITABLE: true = 1:1 true limb scale across Jupiter's disk (|r|<=1) + smooth outer compression so moons outside 1 Rj never sit inside Jupiter's icon
export const ORRERY_JUPITER_MOONS_OUTER_SCALE_DESKTOP = 0.28;     // EDITABLE Desktop: Outer compression scale beyond Jupiter's 1.0 Rj limb (keeps Callisto ~3.1 Rj wide)
export const ORRERY_JUPITER_MOONS_OUTER_SCALE_MOBILE  = 0.28;     // EDITABLE Mobile: Outer compression scale beyond Jupiter's 1.0 Rj limb
export const ORRERY_JUPITER_MOONS_OUTER_POWER = 0.62;             // EDITABLE: Outer power exponent (< 1 separates inner Io/Europa cleanly outside limb while reigning in Callisto)
export const ORRERY_JUPITER_MOONS_SPREAD_DESKTOP = 0.12;          // EDITABLE Desktop: Fallback linear spread factor when ORRERY_JUPITER_MOONS_TRUE_LIMB_SCALE = false
export const ORRERY_JUPITER_MOONS_SPREAD_MOBILE  = 0.12;          // EDITABLE Mobile: Fallback linear spread factor when ORRERY_JUPITER_MOONS_TRUE_LIMB_SCALE = false
export const ORRERY_JUPITER_MOONS_SIZE_DESKTOP = '0.32vw';        // EDITABLE Desktop: Base diameter of moon dots
export const ORRERY_JUPITER_MOONS_SIZE_MOBILE  = '0.50vw';        // EDITABLE Mobile: Base diameter of moon dots
export const ORRERY_JUPITER_MOONS_OPACITY = '0.95';               // EDITABLE: Opacity of Galilean moon dots (0.0 to 1.0)
export const ORRERY_JUPITER_MOONS_ECLIPSE_OPACITY = '0.20';       // EDITABLE: Dimmed opacity when a moon enters Jupiter's shadow cone (umbra eclipse)
export const ORRERY_JUPITER_MOONS_REFRESH_MS = 60000;             // EDITABLE: Real-time live ephemeris refresh interval in ms (60000 = every 1 minute)
export const ORRERY_JUPITER_MOONS_GLOW_BLUR_DESKTOP = '0.20vw';   // EDITABLE Desktop: Moon dot subtle starlight glow radius
export const ORRERY_JUPITER_MOONS_GLOW_BLUR_MOBILE  = '0.35vw';   // EDITABLE Mobile: Moon dot subtle starlight glow radius
export const ORRERY_JUPITER_MOONS_GLOW_COLOR = 'rgba(255, 255, 220, 0.85)'; // EDITABLE: Moon dot starlight glow color
export const ORRERY_JUPITER_MOONS_Y_OFFSET_DESKTOP = '0vw';       // EDITABLE Desktop: Vertical alignment along Jupiter's equator
export const ORRERY_JUPITER_MOONS_Y_OFFSET_MOBILE  = '0vw';       // EDITABLE Mobile: Vertical alignment along Jupiter's equator

// --- EDITABLE: Mars Planet On Orbit Ring Config (JCV) ---
// Ring scale: Saturn = 100% (30vw). Mars = 66.67% (2/3) of Saturn.
// Mars ring radius = 30vw × 66.67% = 20vw
export const ORRERY_MARS_RING_RADIUS_DESKTOP = '25vw';        // EDITABLE Desktop: Mars orbit ring radius (shifted out one ring — was 20vw)
export const ORRERY_MARS_RING_RADIUS_MOBILE  = '25vw';        // EDITABLE Mobile: Mars orbit ring radius
export const ORRERY_MARS_IMAGE_URL = 'img/p-ma.png';          // EDITABLE: Mars transparent PNG asset path
export const ORRERY_MARS_WIDTH_DESKTOP = '2.8vw';             // EDITABLE Desktop: Mars planet image width
export const ORRERY_MARS_WIDTH_MOBILE  = '3.6vw';             // EDITABLE Mobile: Mars planet image width
export const ORRERY_MARS_HEIGHT_DESKTOP = 'auto';             // EDITABLE Desktop: Mars height ('auto' preserves aspect ratio)
export const ORRERY_MARS_HEIGHT_MOBILE  = 'auto';             // EDITABLE Mobile: Mars height
// AUTO-CALCULATED: Mars's real ecliptic longitude for today → orrery clockwise CSS angle
export const ORRERY_MARS_ORBIT_ANGLE_DESKTOP = calcPlanetOrreryAngle('mars'); // AUTO: real ephemeris
export const ORRERY_MARS_ORBIT_ANGLE_MOBILE  = calcPlanetOrreryAngle('mars'); // AUTO: real ephemeris
export const ORRERY_MARS_RADIAL_OFFSET_DESKTOP = '0vw';       // EDITABLE Desktop: Radial offset from orbit track
export const ORRERY_MARS_RADIAL_OFFSET_MOBILE  = '0vw';       // EDITABLE Mobile: Radial offset
export const ORRERY_MARS_ROTATION_ENABLED = false;            // EDITABLE: Toggle continuous revolution
export const ORRERY_MARS_ORBIT_PERIOD_DESKTOP = '60s';        // EDITABLE Desktop: Duration for 1 full orbit revolution (Mars ~1.88yr)
export const ORRERY_MARS_ORBIT_PERIOD_MOBILE  = '60s';        // EDITABLE Mobile: Duration for 1 full orbit revolution
export const ORRERY_MARS_ROTATION_DIRECTION = 'normal';       // EDITABLE: Orbit direction ('normal' = clockwise)
export const ORRERY_MARS_AXIAL_TILT_DESKTOP = '0deg';         // EDITABLE Desktop: Image orientation tilt
export const ORRERY_MARS_AXIAL_TILT_MOBILE  = '0deg';         // EDITABLE Mobile: Image orientation tilt
export const ORRERY_MARS_KEEP_AXIAL_TILT = true;              // EDITABLE: Keep image orientation fixed in space during revolution
export const ORRERY_MARS_OPACITY = '1.0';                     // EDITABLE: Mars opacity (0.0 to 1.0)
export const ORRERY_MARS_Z_INDEX = '13';                      // EDITABLE: Mars layer index
export const ORRERY_MARS_GLOW_COLOR = 'rgba(200,100,60,0.25)'; // EDITABLE: Optional red glow color
export const ORRERY_MARS_GLOW_BLUR_DESKTOP = '0vw';           // EDITABLE Desktop: Optional glow blur radius
export const ORRERY_MARS_GLOW_BLUR_MOBILE  = '0vw';           // EDITABLE Mobile: Optional glow blur radius

// --- EDITABLE: Earth Planet On Orbit Ring Config (JCV) ---
// Ring scale: Saturn = 100% (30vw). Earth = 50% (1/2) of Saturn.
// Earth ring radius = 30vw × 50% = 15vw
export const ORRERY_EARTH_RING_RADIUS_DESKTOP = '20vw';       // EDITABLE Desktop: Earth orbit ring radius (shifted out one ring — was 15vw)
export const ORRERY_EARTH_RING_RADIUS_MOBILE  = '20vw';       // EDITABLE Mobile: Earth orbit ring radius
export const ORRERY_EARTH_IMAGE_URL = 'img/p-ea.png';         // EDITABLE: Earth transparent PNG asset path
export const ORRERY_EARTH_WIDTH_DESKTOP = '3.2vw';            // EDITABLE Desktop: Earth planet image width
export const ORRERY_EARTH_WIDTH_MOBILE  = '4.0vw';            // EDITABLE Mobile: Earth planet image width
export const ORRERY_EARTH_HEIGHT_DESKTOP = 'auto';            // EDITABLE Desktop: Earth height ('auto' preserves aspect ratio)
export const ORRERY_EARTH_HEIGHT_MOBILE  = 'auto';            // EDITABLE Mobile: Earth height
// AUTO-CALCULATED: Earth's real heliocentric ecliptic longitude for today → orrery angle
export const ORRERY_EARTH_ORBIT_ANGLE_DESKTOP = calcPlanetOrreryAngle('earth'); // AUTO: real ephemeris
export const ORRERY_EARTH_ORBIT_ANGLE_MOBILE  = calcPlanetOrreryAngle('earth'); // AUTO: real ephemeris
export const ORRERY_EARTH_RADIAL_OFFSET_DESKTOP = '0vw';      // EDITABLE Desktop: Radial offset from orbit track
export const ORRERY_EARTH_RADIAL_OFFSET_MOBILE  = '0vw';      // EDITABLE Mobile: Radial offset
export const ORRERY_EARTH_ROTATION_ENABLED = false;           // EDITABLE: Toggle continuous revolution
export const ORRERY_EARTH_ORBIT_PERIOD_DESKTOP = '40s';       // EDITABLE Desktop: Duration for 1 full orbit revolution (Earth = 1yr)
export const ORRERY_EARTH_ORBIT_PERIOD_MOBILE  = '40s';       // EDITABLE Mobile: Duration for 1 full orbit revolution
export const ORRERY_EARTH_ROTATION_DIRECTION = 'normal';      // EDITABLE: Orbit direction
export const ORRERY_EARTH_AXIAL_TILT_DESKTOP = '0deg';        // EDITABLE Desktop: Image orientation tilt
export const ORRERY_EARTH_AXIAL_TILT_MOBILE  = '0deg';        // EDITABLE Mobile: Image orientation tilt
export const ORRERY_EARTH_KEEP_AXIAL_TILT = true;             // EDITABLE: Keep image orientation fixed in space during revolution
export const ORRERY_EARTH_OPACITY = '1.0';                    // EDITABLE: Earth opacity
export const ORRERY_EARTH_Z_INDEX = '12';                     // EDITABLE: Earth layer index
export const ORRERY_EARTH_GLOW_COLOR = 'rgba(60,130,200,0.25)'; // EDITABLE: Optional blue glow color
export const ORRERY_EARTH_GLOW_BLUR_DESKTOP = '0vw';          // EDITABLE Desktop: Optional glow blur radius
export const ORRERY_EARTH_GLOW_BLUR_MOBILE  = '0vw';          // EDITABLE Mobile: Optional glow blur radius

// --- EDITABLE: Moon Orbit around Earth Config (JCV) ---
// Moon orbits Earth with editable distance (radius) and editable scale (default 25% of Earth size).
export const ORRERY_MOON_ENABLED = true;                          // EDITABLE: Toggle visibility of the Moon
export const ORRERY_MOON_IMAGE_URL = 'img/p-mo.png';              // EDITABLE: Moon transparent PNG asset path
// Size: 25% of Earth size (Earth is 3.2vw Desktop, 5.0vw Mobile -> Moon is 0.8vw Desktop, 1.25vw Mobile)
const ORRERY_MOON_SCALE_DESKTOP = 0.25;                    // EDITABLE Desktop: Scale ratio relative to Earth width (0.25 = 25%)
const ORRERY_MOON_SCALE_MOBILE  = 0.25;                    // EDITABLE Mobile: Scale ratio relative to Earth width (0.25 = 25%)
export const ORRERY_MOON_WIDTH_DESKTOP = '0.8vw';                 // EDITABLE Desktop: Moon image width (25% of Earth 3.2vw)
export const ORRERY_MOON_WIDTH_MOBILE  = '1.0vw';                // EDITABLE Mobile: Moon image width (25% of Earth 5.0vw)
export const ORRERY_MOON_HEIGHT_DESKTOP = 'auto';                 // EDITABLE Desktop: Moon height ('auto' preserves natural aspect ratio)
export const ORRERY_MOON_HEIGHT_MOBILE  = 'auto';                 // EDITABLE Mobile: Moon height
// Rotation distance (orbital radius) of Moon around Earth center:
export const ORRERY_MOON_DISTANCE_DESKTOP = '2.4vw';              // EDITABLE Desktop: Moon orbit distance from Earth center
export const ORRERY_MOON_DISTANCE_MOBILE  = '3.6vw';              // EDITABLE Mobile: Moon orbit distance from Earth center
// AUTO-CALCULATED: Moon's real-time position relative to Earth based on lunar elongation / phase
export const ORRERY_MOON_ORBIT_ANGLE_DESKTOP = calcMoonOrreryAngle(); // AUTO: real-time live lunar position
export const ORRERY_MOON_ORBIT_ANGLE_MOBILE  = calcMoonOrreryAngle(); // AUTO: real-time live lunar position
export const ORRERY_MOON_RADIAL_OFFSET_DESKTOP = '0vw';           // EDITABLE Desktop: Fine radial adjustment (+ outward, - inward)
export const ORRERY_MOON_RADIAL_OFFSET_MOBILE  = '0vw';           // EDITABLE Mobile: Fine radial adjustment
export const ORRERY_MOON_ROTATION_ENABLED = false;                // EDITABLE: Toggle continuous revolution around Earth (true = orbiting, false = stationary at live position)
export const ORRERY_MOON_ORBIT_PERIOD_DESKTOP = '10s';            // EDITABLE Desktop: Duration for 1 full lunar orbit revolution
export const ORRERY_MOON_ORBIT_PERIOD_MOBILE  = '10s';            // EDITABLE Mobile: Duration for 1 full lunar orbit revolution
export const ORRERY_MOON_ROTATION_DIRECTION = 'normal';           // EDITABLE: Orbit direction ('normal' = clockwise prograde)
export const ORRERY_MOON_AXIAL_TILT_DESKTOP = '0deg';             // EDITABLE Desktop: Moon image orientation tilt
export const ORRERY_MOON_AXIAL_TILT_MOBILE  = '0deg';             // EDITABLE Mobile: Moon image orientation tilt
export const ORRERY_MOON_KEEP_AXIAL_TILT = true;                  // EDITABLE: Keep image upright / fixed orientation in space
export const ORRERY_MOON_OPACITY = '1.0';                         // EDITABLE: Moon opacity (0.0 to 1.0)
export const ORRERY_MOON_Z_INDEX = '14';                          // EDITABLE: Moon layer index (above Earth body)
export const ORRERY_MOON_TRACK_ENABLED = true;                    // EDITABLE: Show faint orbital track ring around Earth
export const ORRERY_MOON_TRACK_OPACITY = '0';                     // EDITABLE: Opacity of tracking orbital moon ring (0.0 to 1.0, set to '0' for 0% opacity)
export const ORRERY_MOON_TRACK_WIDTH_DESKTOP = '0.04vw';          // EDITABLE Desktop: Moon orbit track stroke width
export const ORRERY_MOON_TRACK_WIDTH_MOBILE  = '0.12vw';          // EDITABLE Mobile: Moon orbit track stroke width
export const ORRERY_MOON_TRACK_COLOR = 'rgba(255, 255, 255, 0.18)'; // EDITABLE: Moon orbit track stroke color
export const ORRERY_MOON_GLOW_COLOR = 'rgba(255,255,255,0.15)';   // EDITABLE: Optional subtle white lunar glow
export const ORRERY_MOON_GLOW_BLUR_DESKTOP = '0vw';               // EDITABLE Desktop: Optional glow blur radius
export const ORRERY_MOON_GLOW_BLUR_MOBILE  = '0vw';               // EDITABLE Mobile: Optional glow blur radius

// --- EDITABLE: Venus Planet On Orbit Ring Config (JCV) ---
// Ring scale: Saturn = 100% (30vw). Venus = 33.33% (1/3) of Saturn.
// Venus ring radius = 30vw × 33.33% = 10vw
export const ORRERY_VENUS_RING_RADIUS_DESKTOP = '15vw';       // EDITABLE Desktop: Venus orbit ring radius (shifted out one ring — was 10vw)
export const ORRERY_VENUS_RING_RADIUS_MOBILE  = '15vw';       // EDITABLE Mobile: Venus orbit ring radius
export const ORRERY_VENUS_IMAGE_URL = 'img/p-ve.png';         // EDITABLE: Venus transparent PNG asset path
export const ORRERY_VENUS_WIDTH_DESKTOP = '2.8vw';            // EDITABLE Desktop: Venus planet image width
export const ORRERY_VENUS_WIDTH_MOBILE  = '3.6vw';            // EDITABLE Mobile: Venus planet image width
export const ORRERY_VENUS_HEIGHT_DESKTOP = 'auto';            // EDITABLE Desktop: Venus height ('auto' preserves aspect ratio)
export const ORRERY_VENUS_HEIGHT_MOBILE  = 'auto';            // EDITABLE Mobile: Venus height
// AUTO-CALCULATED: Venus's real ecliptic longitude for today → orrery clockwise CSS angle
export const ORRERY_VENUS_ORBIT_ANGLE_DESKTOP = calcPlanetOrreryAngle('venus'); // AUTO: real ephemeris
export const ORRERY_VENUS_ORBIT_ANGLE_MOBILE  = calcPlanetOrreryAngle('venus'); // AUTO: real ephemeris
export const ORRERY_VENUS_RADIAL_OFFSET_DESKTOP = '0vw';      // EDITABLE Desktop: Radial offset from orbit track
export const ORRERY_VENUS_RADIAL_OFFSET_MOBILE  = '0vw';      // EDITABLE Mobile: Radial offset
export const ORRERY_VENUS_ROTATION_ENABLED = false;           // EDITABLE: Toggle continuous revolution
export const ORRERY_VENUS_ORBIT_PERIOD_DESKTOP = '30s';       // EDITABLE Desktop: Duration for 1 full orbit revolution (Venus ~0.62yr)
export const ORRERY_VENUS_ORBIT_PERIOD_MOBILE  = '30s';       // EDITABLE Mobile: Duration for 1 full orbit revolution
export const ORRERY_VENUS_ROTATION_DIRECTION = 'normal';      // EDITABLE: Orbit direction
export const ORRERY_VENUS_AXIAL_TILT_DESKTOP = '0deg';        // EDITABLE Desktop: Image orientation tilt
export const ORRERY_VENUS_AXIAL_TILT_MOBILE  = '0deg';        // EDITABLE Mobile: Image orientation tilt
export const ORRERY_VENUS_KEEP_AXIAL_TILT = true;             // EDITABLE: Keep image orientation fixed in space during revolution
export const ORRERY_VENUS_OPACITY = '1.0';                    // EDITABLE: Venus opacity
export const ORRERY_VENUS_Z_INDEX = '11';                     // EDITABLE: Venus layer index
export const ORRERY_VENUS_GLOW_COLOR = 'rgba(255,240,180,0.25)'; // EDITABLE: Optional warm glow color
export const ORRERY_VENUS_GLOW_BLUR_DESKTOP = '0vw';          // EDITABLE Desktop: Optional glow blur radius
export const ORRERY_VENUS_GLOW_BLUR_MOBILE  = '0vw';          // EDITABLE Mobile: Optional glow blur radius

// --- EDITABLE: Mercury Planet On Orbit Ring Config (JCV) ---
// Ring scale: Saturn = 100% (30vw). Mercury = 16.67% (1/6) of Saturn.
// Mercury ring radius = 30vw × 16.67% = 5vw
// Center Sun gap = 5vw radius (equal to one ring-step, leaving the Sun area open)
export const ORRERY_MERCURY_RING_RADIUS_DESKTOP = '10vw';     // EDITABLE Desktop: Mercury orbit ring radius (shifted out one ring — was 5vw)
export const ORRERY_MERCURY_RING_RADIUS_MOBILE  = '10vw';     // EDITABLE Mobile: Mercury orbit ring radius
export const ORRERY_MERCURY_IMAGE_URL = 'img/p-me.png';       // EDITABLE: Mercury transparent PNG asset path
export const ORRERY_MERCURY_WIDTH_DESKTOP = '2.2vw';          // EDITABLE Desktop: Mercury planet image width
export const ORRERY_MERCURY_WIDTH_MOBILE  = '2.8vw';          // EDITABLE Mobile: Mercury planet image width
export const ORRERY_MERCURY_HEIGHT_DESKTOP = 'auto';          // EDITABLE Desktop: Mercury height ('auto' preserves aspect ratio)
export const ORRERY_MERCURY_HEIGHT_MOBILE  = 'auto';          // EDITABLE Mobile: Mercury height
// AUTO-CALCULATED: Mercury's real ecliptic longitude for today → orrery clockwise CSS angle
export const ORRERY_MERCURY_ORBIT_ANGLE_DESKTOP = calcPlanetOrreryAngle('mercury'); // AUTO: real ephemeris
export const ORRERY_MERCURY_ORBIT_ANGLE_MOBILE  = calcPlanetOrreryAngle('mercury'); // AUTO: real ephemeris
export const ORRERY_MERCURY_RADIAL_OFFSET_DESKTOP = '0vw';    // EDITABLE Desktop: Radial offset from orbit track
export const ORRERY_MERCURY_RADIAL_OFFSET_MOBILE  = '0vw';    // EDITABLE Mobile: Radial offset
export const ORRERY_MERCURY_ROTATION_ENABLED = false;         // EDITABLE: Toggle continuous revolution
export const ORRERY_MERCURY_ORBIT_PERIOD_DESKTOP = '15s';     // EDITABLE Desktop: Duration for 1 full orbit revolution (Mercury ~0.24yr)
export const ORRERY_MERCURY_ORBIT_PERIOD_MOBILE  = '15s';     // EDITABLE Mobile: Duration for 1 full orbit revolution
export const ORRERY_MERCURY_ROTATION_DIRECTION = 'normal';    // EDITABLE: Orbit direction
export const ORRERY_MERCURY_AXIAL_TILT_DESKTOP = '0deg';      // EDITABLE Desktop: Image orientation tilt
export const ORRERY_MERCURY_AXIAL_TILT_MOBILE  = '0deg';      // EDITABLE Mobile: Image orientation tilt
export const ORRERY_MERCURY_KEEP_AXIAL_TILT = true;           // EDITABLE: Keep image orientation fixed in space during revolution
export const ORRERY_MERCURY_OPACITY = '1.0';                  // EDITABLE: Mercury opacity
export const ORRERY_MERCURY_Z_INDEX = '10';                   // EDITABLE: Mercury layer index
export const ORRERY_MERCURY_GLOW_COLOR = 'rgba(200,180,150,0.20)'; // EDITABLE: Optional glow color
export const ORRERY_MERCURY_GLOW_BLUR_DESKTOP = '0vw';        // EDITABLE Desktop: Optional glow blur radius
export const ORRERY_MERCURY_GLOW_BLUR_MOBILE  = '0vw';        // EDITABLE Mobile: Optional glow blur radius
