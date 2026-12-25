import { NodeMode, PlanetKey } from '../types/vedic';

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function norm360(deg: number): number {
  const r = deg % 360;
  return r < 0 ? r + 360 : r;
}

export function norm180(deg: number): number {
  let r = norm360(deg);
  if (r > 180) r -= 360;
  return r;
}

export function julianDayFromUtc(
  year: number,
  month: number,
  day: number,
  hourDecimalUtc: number,
): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    hourDecimalUtc / 24 +
    b -
    1524.5
  );
}

export function julianCenturies(jd: number): number {
  return (jd - 2451545.0) / 36525.0;
}

/**
 * Lahiri / Chitrapaksha Ayanamsha approximation aligned to J2000.0 (23°51'25.5" at J2000)
 * Closely tracks Swiss Ephemeris SE_SIDM_LAHIRI across 1900–2100 CE.
 */
export function lahiriAyanamsha(jd: number): number {
  const T = julianCenturies(jd);
  const arcsec = 5028.796195 * T + 1.1054348 * T * T;
  return norm360(23.85305556 + arcsec / 3600);
}

function meanObliquityDeg(T: number): number {
  return (
    23.43929111 -
    0.013004167 * T -
    1.63889e-7 * T * T +
    5.03611e-7 * T * T * T
  );
}

function solveKepler(Mrad: number, e: number): number {
  let E = Mrad + e * Math.sin(Mrad) * (1 + e * Math.cos(Mrad));
  for (let i = 0; i < 6; i++) {
    const f = E - e * Math.sin(E) - Mrad;
    const fp = 1 - e * Math.cos(E);
    const delta = f / fp;
    E -= delta;
    if (Math.abs(delta) < 1e-9) break;
  }
  return E;
}

interface HeliocCoords {
  x: number;
  y: number;
  z: number;
}

interface OrbitalElements {
  L: number; // mean longitude deg
  a: number; // AU
  e: number;
  i: number; // inclination deg
  omega: number; // longitude of ascending node deg
  wBar: number; // longitude of perihelion deg
}

function heliocentricCoords(el: OrbitalElements): HeliocCoords {
  const M = norm360(el.L - el.wBar) * DEG2RAD;
  const w = (el.wBar - el.omega) * DEG2RAD;
  const Om = el.omega * DEG2RAD;
  const inc = el.i * DEG2RAD;

  const E = solveKepler(M, el.e);
  const xv = el.a * (Math.cos(E) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E);

  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const cosO = Math.cos(Om);
  const sinO = Math.sin(Om);
  const cosVW = Math.cos(v + w);
  const sinVW = Math.sin(v + w);
  const cosI = Math.cos(inc);
  const sinI = Math.sin(inc);

  return {
    x: r * (cosO * cosVW - sinO * sinVW * cosI),
    y: r * (sinO * cosVW + cosO * sinVW * cosI),
    z: r * (sinVW * sinI),
  };
}

function getElements(body: 'Earth' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn', T: number): OrbitalElements {
  switch (body) {
    case 'Earth':
      return {
        L: norm360(100.466457 + 36000.7698278 * T + 0.0003032 * T * T),
        a: 1.000001018,
        e: 0.016708634 - 0.000042037 * T - 0.0000001267 * T * T,
        i: 0,
        omega: 0,
        wBar: norm360(102.937348 + 1.71946 * T + 0.00045688 * T * T),
      };
    case 'Mercury':
      return {
        L: norm360(252.250906 + 149474.0722491 * T + 0.0003035 * T * T),
        a: 0.38709831,
        e: 0.20563175 + 0.000020407 * T - 0.0000000283 * T * T,
        i: 7.004986 + 0.0018215 * T,
        omega: norm360(48.330893 + 1.1861883 * T),
        wBar: norm360(77.456119 + 1.5564776 * T),
      };
    case 'Venus':
      return {
        L: norm360(181.979801 + 58519.2130302 * T + 0.0003101 * T * T),
        a: 0.72332982,
        e: 0.00677192 - 0.000047765 * T,
        i: 3.394662 + 0.0010037 * T,
        omega: norm360(76.67992 + 0.9011206 * T),
        wBar: norm360(131.563703 + 1.4022288 * T),
      };
    case 'Mars':
      return {
        L: norm360(355.433 + 19141.6964471 * T + 0.0003105 * T * T),
        a: 1.523679342,
        e: 0.09340065 + 0.000090484 * T,
        i: 1.849726 - 0.0006011 * T,
        omega: norm360(49.558093 + 0.7720959 * T),
        wBar: norm360(336.060234 + 1.8410449 * T),
      };
    case 'Jupiter': {
      // Include primary Jupiter-Saturn Great Inequality perturbation in L
      const Mj = norm360(19.895 + 3034.9056606 * T) * DEG2RAD;
      const Ms = norm360(316.967 + 1222.1138488 * T) * DEG2RAD;
      const pert =
        -0.332 * Math.sin(2 * Mj - 5 * Ms - 67.6 * DEG2RAD) -
        0.056 * Math.sin(2 * Mj - 2 * Ms + 21 * DEG2RAD) +
        0.042 * Math.sin(3 * Mj - 5 * Ms + 21 * DEG2RAD);
      return {
        L: norm360(34.351519 + 3036.3027748 * T + 0.0002233 * T * T + pert),
        a: 5.202603209,
        e: 0.04849793 + 0.000163225 * T,
        i: 1.303267 - 0.0054965 * T,
        omega: norm360(100.464407 + 1.0209774 * T),
        wBar: norm360(14.331207 + 1.6126352 * T),
      };
    }
    case 'Saturn': {
      const Mj = norm360(19.895 + 3034.9056606 * T) * DEG2RAD;
      const Ms = norm360(316.967 + 1222.1138488 * T) * DEG2RAD;
      const pert =
        0.812 * Math.sin(2 * Mj - 5 * Ms - 67.6 * DEG2RAD) -
        0.229 * Math.cos(2 * Mj - 4 * Ms - 2 * DEG2RAD) +
        0.119 * Math.sin(Mj - 2 * Ms - 3 * DEG2RAD) +
        0.046 * Math.sin(2 * Mj - 6 * Ms - 69 * DEG2RAD);
      return {
        L: norm360(50.077444 + 1223.5110686 * T + 0.0005191 * T * T + pert),
        a: 9.554909192,
        e: 0.05554814 - 0.000346641 * T,
        i: 2.488879 - 0.0037362 * T,
        omega: norm360(113.665503 + 0.877088 * T),
        wBar: norm360(93.057237 + 1.9637613 * T),
      };
    }
  }
}

/** Tropical Sun longitude (Meeus Ch. 25, accurate ~0.01°) */
export function tropicalSunLon(jd: number): number {
  const T = julianCenturies(jd);
  const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  const M = norm360(357.52911 + 35999.05029 * T - 0.0001537 * T * T) * DEG2RAD;
  const C =
    (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * M) +
    0.000289 * Math.sin(3 * M);
  const omega = norm360(125.04 - 1934.136 * T) * DEG2RAD;
  return norm360(L0 + C - 0.00569 - 0.00478 * Math.sin(omega));
}

/** Tropical Moon longitude (Meeus Ch. 47 truncated main periodic series, ~0.03°) */
export function tropicalMoonLon(jd: number): number {
  const T = julianCenturies(jd);
  const Lp = norm360(218.3164477 + 481267.88123421 * T - 0.0015786 * T * T);
  const D = norm360(297.8501921 + 445267.1114034 * T - 0.0018819 * T * T) * DEG2RAD;
  const M = norm360(357.5291092 + 35999.0502909 * T - 0.0001536 * T * T) * DEG2RAD;
  const Mp = norm360(134.9633964 + 477198.8675055 * T + 0.0087414 * T * T) * DEG2RAD;
  const F = norm360(93.272095 + 483202.0175233 * T - 0.0036539 * T * T) * DEG2RAD;
  const E = 1 - 0.002516 * T - 0.0000074 * T * T;

  const lon =
    Lp +
    6.288774 * Math.sin(Mp) +
    1.274027 * Math.sin(2 * D - Mp) +
    0.658314 * Math.sin(2 * D) +
    0.213618 * Math.sin(2 * Mp) -
    0.185116 * E * Math.sin(M) -
    0.114332 * Math.sin(2 * F) +
    0.058793 * Math.sin(2 * D - 2 * Mp) +
    0.057066 * E * Math.sin(2 * D - M - Mp) +
    0.053322 * Math.sin(2 * D + Mp) +
    0.045758 * E * Math.sin(2 * D - M) -
    0.040923 * E * Math.sin(M - Mp) -
    0.03472 * Math.sin(D) -
    0.030383 * E * Math.sin(M + Mp) +
    0.015327 * Math.sin(2 * D - 2 * F) -
    0.012528 * Math.sin(Mp + 2 * F) +
    0.01098 * Math.sin(Mp - 2 * F) +
    0.010675 * Math.sin(4 * D - Mp) +
    0.010034 * Math.sin(3 * Mp) +
    0.008548 * Math.sin(4 * D - 2 * Mp) -
    0.007888 * E * Math.sin(2 * D + M - Mp) -
    0.006766 * E * Math.sin(2 * D + M) -
    0.005163 * Math.sin(D - Mp) +
    0.004987 * E * Math.sin(D + M) +
    0.004036 * E * Math.sin(2 * D - M + Mp);

  return norm360(lon);
}

/** Tropical Mean or True Rahu (Lunar Ascending Node) */
export function tropicalRahuLon(jd: number, nodeMode: NodeMode): number {
  const T = julianCenturies(jd);
  const meanNode = norm360(
    125.0445479 - 1934.1362891 * T + 0.0020754 * T * T + (T * T * T) / 467441,
  );
  if (nodeMode === 'mean') return meanNode;

  // Approximate true osculating lunar node correction
  const D = norm360(297.8501921 + 445267.1114034 * T) * DEG2RAD;
  const M = norm360(357.5291092 + 35999.0502909 * T) * DEG2RAD;
  const Mp = norm360(134.9633964 + 477198.8675055 * T) * DEG2RAD;
  const F = norm360(93.272095 + 483202.0175233 * T) * DEG2RAD;
  const correction =
    -1.4979 * Math.sin(2 * (D - F)) -
    0.15 * Math.sin(M) -
    0.1226 * Math.sin(2 * D) +
    0.1176 * Math.sin(2 * F) -
    0.0801 * Math.sin(2 * (Mp - F));
  return norm360(meanNode + correction);
}

export function tropicalPlanetLon(planet: PlanetKey, jd: number, nodeMode: NodeMode): number {
  if (planet === 'Sun') return tropicalSunLon(jd);
  if (planet === 'Moon') return tropicalMoonLon(jd);
  if (planet === 'Rahu') return tropicalRahuLon(jd, nodeMode);
  if (planet === 'Ketu') return norm360(tropicalRahuLon(jd, nodeMode) + 180);

  const T = julianCenturies(jd);
  const earth = heliocentricCoords(getElements('Earth', T));
  const body = heliocentricCoords(getElements(planet, T));
  const xg = body.x - earth.x;
  const yg = body.y - earth.y;
  return norm360(Math.atan2(yg, xg) * RAD2DEG);
}

export function siderealPlanetLonAndSpeed(
  planet: PlanetKey,
  jd: number,
  nodeMode: NodeMode,
): { lon: number; speed: number } {
  const dtDays = 1 / 24; // 1 hour step
  const ayan = lahiriAyanamsha(jd);
  const trop = tropicalPlanetLon(planet, jd, nodeMode);
  const sid = norm360(trop - ayan);

  const t1 = tropicalPlanetLon(planet, jd - dtDays, nodeMode) - lahiriAyanamsha(jd - dtDays);
  const t2 = tropicalPlanetLon(planet, jd + dtDays, nodeMode) - lahiriAyanamsha(jd + dtDays);
  const speed = norm180(t2 - t1) / (2 * dtDays);

  return { lon: sid, speed };
}

/** Local Sidereal Time in degrees (0..360) */
export function localSiderealTimeDeg(jd: number, longitudeDeg: number): number {
  const T = julianCenturies(jd);
  const gmst =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000;
  return norm360(gmst + longitudeDeg);
}

/** Compute Sidereal Ascendant (Lagna) and MC (Midheaven) */
export function computeAscAndMc(
  jd: number,
  latitudeDeg: number,
  longitudeDeg: number,
): { ascendant: number; mc: number } {
  const T = julianCenturies(jd);
  const eps = meanObliquityDeg(T) * DEG2RAD;
  const lstRad = localSiderealTimeDeg(jd, longitudeDeg) * DEG2RAD;
  const latRad = latitudeDeg * DEG2RAD;
  const ayan = lahiriAyanamsha(jd);

  // Midheaven (MC)
  const mcTrop = norm360(Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(eps)) * RAD2DEG);

  // Ascendant formula (eastern horizon rising ecliptic degree)
  const y = -Math.cos(lstRad);
  const x = Math.sin(lstRad) * Math.cos(eps) + Math.tan(latRad) * Math.sin(eps);
  let ascTrop = norm360(Math.atan2(y, x) * RAD2DEG);
  // Ensure Ascendant is ~90° ahead of MC (eastern horizon correction for all hemispheres)
  if (norm360(ascTrop - mcTrop) > 180) {
    ascTrop = norm360(ascTrop + 180);
  }
  // Double check classic convention: atan2(cos(lst), -(sin(lst)*cos(eps)+tan(lat)*sin(eps)))
  const classicAscTrop = norm360(
    Math.atan2(
      Math.cos(lstRad),
      -(Math.sin(lstRad) * Math.cos(eps) + Math.tan(latRad) * Math.sin(eps)),
    ) * RAD2DEG,
  );
  // The classic Meeus Ascendant formula directly yields the eastern rising point
  ascTrop = classicAscTrop;

  return {
    ascendant: norm360(ascTrop - ayan),
    mc: norm360(mcTrop - ayan),
  };
}

/** Approximate Sunrise & Sunset local hours (0..24) via NOAA solar equation */
export function computeSunriseSunset(
  year: number,
  month: number,
  day: number,
  latitudeDeg: number,
  longitudeDeg: number,
  utcOffsetMinutes: number,
): { sunriseHour: number; sunsetHour: number } {
  const start = Date.UTC(year, 0, 0);
  const curr = Date.UTC(year, month - 1, day);
  const doy = Math.floor((curr - start) / 86400000);

  const gamma = ((2 * Math.PI) / 365) * (doy - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const latRad = latitudeDeg * DEG2RAD;
  const zenith = 90.833 * DEG2RAD;
  const cosHa =
    Math.cos(zenith) / (Math.cos(latRad) * Math.cos(decl)) - Math.tan(latRad) * Math.tan(decl);

  if (cosHa >= 1) return { sunriseHour: 6, sunsetHour: 18 };
  if (cosHa <= -1) return { sunriseHour: 0, sunsetHour: 24 };

  const haDeg = Math.acos(cosHa) * RAD2DEG;
  const sunriseMinUtc = 720 - 4 * (longitudeDeg + haDeg) - eqTime;
  const sunsetMinUtc = 720 - 4 * (longitudeDeg - haDeg) - eqTime;

  const sunriseHour = (((sunriseMinUtc + utcOffsetMinutes) / 60) % 24 + 24) % 24;
  const sunsetHour = (((sunsetMinUtc + utcOffsetMinutes) / 60) % 24 + 24) % 24;

  return { sunriseHour, sunsetHour };
}

export function formatHourToTime(hourDecimal: number): string {
  const norm = ((hourDecimal % 24) + 24) % 24;
  const h = Math.floor(norm);
  const m = Math.floor((norm - h) * 60);
  const s = Math.floor(((norm - h) * 60 - m) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDms(degInSign: number): string {
  const d = Math.floor(degInSign);
  const mf = (degInSign - d) * 60;
  const m = Math.floor(mf);
  const s = Math.round((mf - m) * 60);
  const adjS = s === 60 ? 0 : s;
  const adjM = s === 60 ? m + 1 : m;
  return `${String(d).padStart(2, '0')}°${String(adjM % 60).padStart(2, '0')}'${String(adjS).padStart(2, '0')}"`;
}
