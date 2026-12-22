// =============================================================================
// orrery/orrery-math.js
// Planet, moon and Galilean moon position math.
// (Split out of the former 29,000-line weather.js; behavior unchanged.)
// =============================================================================


// ==========================================
// --- Orrery Ephemeris: Real-Time Planet Position Calculator ---
// ==========================================
//
// calcPlanetOrreryAngle(planet) → string e.g. '347.2deg'
//
// Returns the planet's current ecliptic longitude converted to the orrery's
// clockwise CSS rotation convention:
//   0deg   = 12 o'clock  = Vernal Equinox (♈ Aries, 0° ecliptic)
//   90deg  = 3 o'clock   = Summer Solstice (♋ Cancer, 90° ecliptic)
//   180deg = 6 o'clock   = Autumnal Equinox (♎ Libra, 180° ecliptic)
//   270deg = 9 o'clock   = Winter Solstice (♑ Capricorn, 270° ecliptic)
//
// Uses simplified VSOP87 mean longitude elements (accurate to ~0.5° for
// display purposes). T is Julian centuries since J2000.0 (Jan 1.5, 2000).
//
// HOW TO USE FOR FUTURE OBJECTS:
//   Replace a hardcoded angle constant with calcPlanetOrreryAngle('jupiter')
//   Supported keys: 'mercury','venus','mars','jupiter','saturn','uranus','neptune'
//
export function calcPlanetOrreryAngle(planet, dateOverride = null) {
  // Mean longitude elements: L = L0 + L1 * T  (degrees)
  // Source: Meeus "Astronomical Algorithms" Table 31.a (VSOP87 abbreviated)
  const ELEMENTS = {
    mercury: { L0: 252.250906, L1: 149472.6746358 },
    venus:   { L0: 181.979801, L1:  58517.8156760 },
    earth:   { L0: 100.464457, L1:  36000.7698278 }, // heliocentric, same as Sun's geocentric + 180
    mars:    { L0: 355.433000, L1:  19140.2993313 },
    jupiter: { L0:  34.351519, L1:   3034.9056606 },
    saturn:  { L0:  50.077444, L1:   1222.1137943 },
    uranus:  { L0: 314.055005, L1:    428.4669983 },
    neptune: { L0: 304.348665, L1:    218.4862002 },
  };

  if (planet.toLowerCase() === 'moon') {
    return calcMoonOrreryAngle();
  }

  const el = ELEMENTS[planet.toLowerCase()];
  if (!el) {
    console.warn(`calcPlanetOrreryAngle: unknown planet '${planet}'. Returning 0deg.`);
    return '0deg';
  }

  // Julian Date for today (noon UTC)
  const now    = dateOverride || new Date();
  const JD     = (now.getTime() / 86400000) + 2440587.5;
  // Julian centuries since J2000.0
  const T      = (JD - 2451545.0) / 36525.0;

  // Mean ecliptic longitude, normalised to [0, 360)
  let lon = (el.L0 + el.L1 * T) % 360;
  if (lon < 0) lon += 360;

  // Orrery CSS convention: clockwise from 12 o'clock = ecliptic longitude
  // By doing 360 - lon, we reverse the mapping so that increasing longitude
  // results in counter-clockwise movement on the screen.
  lon = (360 - lon) % 360;
  const cssAngle = lon.toFixed(2);
  return `${cssAngle}deg`;
}

// ==========================================
// --- Calculate Distance to Earth (Millions of Miles) ---
// ==========================================
export function calcPlanetDistanceToEarth(planet, dateOverride = null, returnUnrounded = false) {
  // Semi-major axes in AU
  const a = {
    mercury: 0.387098,
    venus: 0.723332,
    earth: 1.000000,
    mars: 1.523679,
    jupiter: 5.2044,
    saturn: 9.5826,
    uranus: 19.2184,
    neptune: 30.11
  };
  if (planet.toLowerCase() === 'earth') return 0;
  
  // Get heliocentric longitudes (parsing out 'deg')
  const pAngleStr = calcPlanetOrreryAngle(planet, dateOverride);
  const eAngleStr = calcPlanetOrreryAngle('earth', dateOverride);
  const pAngle = parseFloat(pAngleStr);
  const eAngle = parseFloat(eAngleStr);
  
  // Difference in angle in radians
  const dTheta = (pAngle - eAngle) * Math.PI / 180;
  
  const r_p = a[planet.toLowerCase()];
  const r_e = a['earth'];
  
  if (!r_p) return 0;

  // Law of cosines: D^2 = R_p^2 + R_e^2 - 2*R_p*R_e*cos(dTheta)
  const distAU = Math.sqrt(r_p * r_p + r_e * r_e - 2 * r_p * r_e * Math.cos(dTheta));
  
  // Convert AU to millions of miles (1 AU ≈ 92.9558 million miles)
  const distM = distAU * 92.9558;
  
  // Return rounded integer for the label
  return returnUnrounded ? distM : Math.round(distM);
}

// ==========================================
// --- Moon Position Ephemeris: Real-Time Live Lunar Position ---
// ==========================================
//
// calcMoonOrreryAngle() → string e.g. '78.33deg'
//
// In the heliocentric orrery, Earth is positioned along its orbit at heliocentric
// longitude L_earth. The Moon orbits Earth once every ~29.53 days relative to the Sun.
//
// Geometrically & physically:
// - At New Moon (elongation D = 0°): The Moon is directly between Earth and the Sun
//   (on the inner sunward side of Earth, pointing toward the orrery center: 180° arm angle).
// - At First Quarter (elongation D = 90°): The Moon leads Earth prograde (90° clockwise: 90° arm angle).
// - At Full Moon (elongation D = 180°): The Moon is on the night side of Earth,
//   pointing directly outward away from the Sun (0° arm angle).
// - At Third Quarter (elongation D = 270°): The Moon trails behind Earth (270° arm angle).
//
// The Moon arm angle inside Earth's coordinate frame is:
//   angle = (180 - D + 360) % 360
// which exactly synchronizes with real-time astronomical lunar phases.
//
export function calcMoonOrreryAngle() {
  const now = new Date();
  const JD  = (now.getTime() / 86400000) + 2440587.5;
  const T   = (JD - 2451545.0) / 36525.0; // Julian centuries since J2000.0

  // Moon mean elongation from Sun: D = 297.8501921 + 445267.1114034 * T (Meeus Ch. 47)
  let D = (297.8501921 + 445267.1114034 * T) % 360;
  if (D < 0) D += 360;

  // Angle relative to Earth's radial arm:
  // D=0° (New Moon) -> 180° (towards Sun)
  // D=90° (First Quarter) -> 90° (ahead in orbit)
  // D=180° (Full Moon) -> 0° (away from Sun)
  // D=270° (Third Quarter) -> 270° (trailing in orbit)
  let angle = (180 - D) % 360;
  if (angle < 0) angle += 360;
  
  // Reverse for counter-clockwise display
  angle = (360 - angle) % 360;
  return `${angle.toFixed(2)}deg`;
}

// ==========================================
// --- Galilean Moons of Jupiter: High-Accuracy Meeus Ch. 44 Ephemeris ---
// ==========================================
// Computes real-time geocentric telescope positions of Io, Europa, Ganymede, and Callisto
// using Jean Meeus, "Astronomical Algorithms" (2nd ed., Chapter 44):
//   - Full Earth–Jupiter heliocentric geometry, Equation of Center (A, B), and distance Δ
//   - Speed-of-light travel time delay from Jupiter to Earth (τ = Δ / 173.1446327 days, ~33–53 min)
//   - Earth–Jupiter–Sun phase angle ψ and TT–UTC Dynamical Time offset (ΔT ≈ 69.2s)
//   - Mutual Laplace-resonance orbital perturbations (Io–Europa–Ganymede) & eccentricities (G, H)
//   - 2D Jovicentric declination of Earth (D_E) & Sun (D_S) for North/South tilt
//   - Oblate Jupiter disk occultations, front transits, and umbra shadow-cone eclipses
export function calcGalileanMoons(dateOverride = null) {
  const now = (dateOverride instanceof Date && !isNaN(dateOverride)) ? dateOverride : new Date();
  const JD_UTC = (now.getTime() / 86400000) + 2440587.5;
  const JDE = JD_UTC + (69.2 / 86400); // Terrestrial Dynamical Time (TT ≈ UTC + 69.2s)
  const d = JDE - 2451545.0;           // Days since J2000.0 TT
  const d2r = Math.PI / 180;
  const r2d = 180 / Math.PI;
  const sinD = (deg) => Math.sin(deg * d2r);
  const cosD = (deg) => Math.cos(deg * d2r);
  const norm360 = (deg) => ((deg % 360) + 360) % 360;

  // 1. Earth & Jupiter orbital anomalies, heliocentric radii (AU), and geocentric distance Δ
  const V = 172.74 + 0.00111588 * d;                  // Long-period Jupiter–Saturn term
  const M = 357.529 + 0.9856003 * d;                  // Earth mean anomaly
  const N = 20.020 + 0.0830853 * d + 0.329 * sinD(V); // Jupiter mean anomaly
  const J = 66.115 + 0.9025179 * d - 0.329 * sinD(V); // Mean heliocentric longitude diff (Earth - Jupiter)

  const A = 1.915 * sinD(M) + 0.020 * sinD(2 * M);    // Earth equation of center
  const B = 5.555 * sinD(N) + 0.168 * sinD(2 * N);    // Jupiter equation of center
  const K = J + A - B;

  const R = 1.00014 - 0.01671 * cosD(M) - 0.00014 * cosD(2 * M); // Sun–Earth distance (AU)
  const r = 5.20872 - 0.25208 * cosD(N) - 0.00611 * cosD(2 * N); // Sun–Jupiter distance (AU)
  const Delta = Math.sqrt(r * r + R * R - 2 * r * R * cosD(K));  // Earth–Jupiter distance (AU)

  // Phase angle ψ of Jupiter (Earth–Jupiter–Sun angle, ±12° max) & light-time corrected epoch t
  const psi = Math.asin(Math.max(-1, Math.min(1, (R / Delta) * sinD(K)))) * r2d;
  const t = d - (Delta / 173.1446327);

  // 2. Unperturbed geocentric arguments from inferior conjunction (0° = directly in front of Jupiter)
  const u1_0 = 163.8069 + 203.4058646 * t + psi - B;
  const u2_0 = 358.4140 + 101.2916335 * t + psi - B;
  const u3_0 =   5.7176 +  50.2345180 * t + psi - B;
  const u4_0 = 224.8092 +  21.4879800 * t + psi - B;

  // 3. Laplace resonance & eccentricity perturbations (G for Ganymede, H for Callisto)
  const G = 331.18 + 50.310482 * t;
  const H =  87.45 + 21.569231 * t;

  const u1 = norm360(u1_0 + 0.473 * sinD(2 * (u1_0 - u2_0)));
  const u2 = norm360(u2_0 + 1.065 * sinD(2 * (u2_0 - u3_0)));
  const u3 = norm360(u3_0 + 0.165 * sinD(G));
  const u4 = norm360(u4_0 + 0.843 * sinD(H));

  const r1 = 5.9057  - 0.0244 * cosD(2 * (u1_0 - u2_0));
  const r2 = 9.3966  - 0.0882 * cosD(2 * (u2_0 - u3_0));
  const r3 = 14.9883 - 0.0216 * cosD(G);
  const r4 = 26.3627 - 0.1939 * cosD(H);

  // 4. Jovicentric declination of the Sun (D_S) and Earth (D_E) for 2D tilt & shadow cone
  const lambdaJ = 34.35 + 0.083091 * d + 0.329 * sinD(V) + B;
  const Ds = 3.12 * sinD(lambdaJ + 42.8);
  const De = Ds - 2.22 * sinD(psi) * cosD(lambdaJ + 22.0) - 1.30 * ((r - Delta) / Delta) * sinD(lambdaJ - 100.5);

  const POLAR_RATIO = 0.93513; // Jupiter polar / equatorial radius (oblateness f ≈ 0.06487)

  const MOON_DATA = [
    { id: 'io',       name: 'Io',       u: u1, radRj: r1, color: '#ffea78', sizeRel: 0.90 },
    { id: 'europa',   name: 'Europa',   u: u2, radRj: r2, color: '#f0f5fa', sizeRel: 0.80 },
    { id: 'ganymede', name: 'Ganymede', u: u3, radRj: r3, color: '#ded7c8', sizeRel: 1.15 },
    { id: 'callisto', name: 'Callisto', u: u4, radRj: r4, color: '#b8b0a0', sizeRel: 1.05 },
  ];

  return MOON_DATA.map(m => {
    const x = m.radRj * sinD(m.u);                  // +X = West (right in upright North-up view), -X = East (left)
    const y = -m.radRj * cosD(m.u) * sinD(De);      // +Y = North (up), -Y = South (down)
    const z = m.radRj * cosD(m.u) * cosD(De);       // +Z = toward Earth (in front), -Z = behind Jupiter

    const onDisk = (x * x) + ((y / POLAR_RATIO) * (y / POLAR_RATIO)) < 1.0;
    const isBehind = z < 0 && onDisk;               // Occulted behind Jupiter's oblate disk
    const isTransiting = z > 0 && onDisk;           // Transiting across Jupiter's cloud face

    // Shadow-cone eclipse check (heliocentric angle u_sun = u - psi)
    const uSun = m.u - psi;
    const xSun = m.radRj * sinD(uSun);
    const ySun = -m.radRj * cosD(uSun) * sinD(Ds);
    const zSun = m.radRj * cosD(uSun) * cosD(Ds);
    const isEclipsed = !isBehind && zSun < 0 && ((xSun * xSun) + ((ySun / POLAR_RATIO) * (ySun / POLAR_RATIO)) < 1.0);

    return {
      id: m.id,
      name: m.name,
      xRj: x,
      yRj: y,
      z: z,
      isOcculted: isBehind,
      isTransiting: isTransiting,
      isEclipsed: isEclipsed,
      lightTimeMin: (Delta * 499.00478) / 60,
      color: m.color,
      sizeRel: m.sizeRel
    };
  });
}
