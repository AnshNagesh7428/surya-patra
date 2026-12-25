import {
  Antardasha,
  BhavaInfo,
  BirthProfile,
  BodyKey,
  DignityStatus,
  DomainMapping,
  Mahadasha,
  PanchangData,
  PlanetKey,
  PlanetPosition,
  Pratyantardasha,
  RashiPosition,
  VargaChartData,
  VargaKey,
  VedicChartResult,
  VimshottariData,
  YogaOrDoshaItem,
} from '../types/vedic';
import {
  BHAVA_META,
  KARANA_MOVABLE,
  NAKSHATRAS,
  NITYA_YOGAS,
  PLANET_META,
  PLANET_ORDER,
  RASHIS,
  TITHI_NAMES,
  VARA_NAMES,
  VARGA_META,
  VIMSHOTTARI_ORDER,
  VIMSHOTTARI_YEARS,
} from './constants';
import {
  computeAscAndMc,
  computeSunriseSunset,
  formatDms,
  formatHourToTime,
  julianDayFromUtc,
  lahiriAyanamsha,
  norm180,
  norm360,
  siderealPlanetLonAndSpeed,
} from './ephemeris';

function toRashiPosition(longitude: number): RashiPosition {
  const lon = norm360(longitude);
  const rashiIndex = Math.floor(lon / 30) % 12;
  const degreeInSign = lon - rashiIndex * 30;
  const nakSize = 360 / 27; // 13.333333°
  const nakshatraIndex = Math.floor(lon / nakSize) % 27;
  const degInNak = lon - nakshatraIndex * nakSize;
  const pada = Math.floor(degInNak / (nakSize / 4)) + 1;
  const rashi = RASHIS[rashiIndex];
  const nak = NAKSHATRAS[nakshatraIndex];

  return {
    longitude: lon,
    rashiIndex,
    rashiName: rashi.name,
    rashiSanskrit: rashi.sanskrit,
    rashiLord: rashi.lord,
    degreeInSign,
    dms: formatDms(degreeInSign),
    nakshatraIndex,
    nakshatraName: nak.name,
    nakshatraLord: nak.lord,
    pada,
  };
}

function getDignity(planet: PlanetKey, rashiIndex: number, degInSign: number): DignityStatus {
  const meta = PLANET_META[planet];
  if (rashiIndex === meta.exaltSign) return 'Exalted';
  if (rashiIndex === meta.debilSign) return 'Debilitated';
  if (rashiIndex === meta.moolaSign && degInSign >= meta.moolaRange[0] && degInSign <= meta.moolaRange[1]) {
    return 'Moolatrikona';
  }
  if (meta.ownSigns.includes(rashiIndex)) return 'Own Sign';
  const signLord = RASHIS[rashiIndex].lord;
  if (meta.naturalFriends.includes(signLord)) return 'Friendly';
  if (meta.naturalEnemies.includes(signLord)) return 'Enemy';
  return 'Neutral';
}

function wholeSignHouse(rashiIndex: number, ascSign: number): number {
  return ((rashiIndex - ascSign + 12) % 12) + 1;
}

/**
 * Parashari Shodashavarga sign calculator (0..11) for all 16 divisional charts.
 */
function calcVargaSign(siderealLon: number, varga: VargaKey): number {
  const lon = norm360(siderealLon);
  const sign = Math.floor(lon / 30) % 12;
  const deg = lon - sign * 30;
  const isOdd = sign % 2 === 0; // Aries (0) is odd (1st sign)
  const modality = sign % 3; // 0 = Movable, 1 = Fixed, 2 = Dual

  switch (varga) {
    case 'D1':
      return sign;
    case 'D2': {
      // Parashari Hora: Odd -> Leo(4)/Cancer(3); Even -> Cancer(3)/Leo(4)
      const firstHalf = deg < 15;
      if (isOdd) return firstHalf ? 4 : 3;
      return firstHalf ? 3 : 4;
    }
    case 'D3': {
      const part = Math.floor(deg / 10);
      return (sign + part * 4) % 12;
    }
    case 'D4': {
      const part = Math.floor(deg / 7.5);
      return (sign + part * 3) % 12;
    }
    case 'D7': {
      const part = Math.floor(deg / (30 / 7));
      const start = isOdd ? sign : (sign + 6) % 12;
      return (start + part) % 12;
    }
    case 'D9': {
      const part = Math.floor(deg / (30 / 9));
      const start = modality === 0 ? sign : modality === 1 ? (sign + 8) % 12 : (sign + 4) % 12;
      return (start + part) % 12;
    }
    case 'D10': {
      const part = Math.floor(deg / 3);
      const start = isOdd ? sign : (sign + 8) % 12;
      return (start + part) % 12;
    }
    case 'D12': {
      const part = Math.floor(deg / 2.5);
      return (sign + part) % 12;
    }
    case 'D16': {
      const part = Math.floor(deg / (30 / 16));
      const start = modality === 0 ? 0 : modality === 1 ? 4 : 8;
      return (start + part) % 12;
    }
    case 'D20': {
      const part = Math.floor(deg / 1.5);
      const start = modality === 0 ? 0 : modality === 1 ? 8 : 4;
      return (start + part) % 12;
    }
    case 'D24': {
      const part = Math.floor(deg / 1.25);
      const start = isOdd ? 4 : 3;
      return (start + part) % 12;
    }
    case 'D27': {
      const part = Math.floor(deg / (30 / 27));
      const element = sign % 4; // 0 Fire, 1 Earth, 2 Air, 3 Water
      const start = element === 0 ? 0 : element === 1 ? 3 : element === 2 ? 6 : 9;
      return (start + part) % 12;
    }
    case 'D30': {
      // Parashari Trimshamsha unequal segments
      if (isOdd) {
        if (deg < 5) return 0; // Mars / Aries
        if (deg < 10) return 10; // Saturn / Aquarius
        if (deg < 18) return 8; // Jupiter / Sagittarius
        if (deg < 25) return 2; // Mercury / Gemini
        return 6; // Venus / Libra
      } else {
        if (deg < 5) return 1; // Venus / Taurus
        if (deg < 12) return 5; // Mercury / Virgo
        if (deg < 20) return 11; // Jupiter / Pisces
        if (deg < 25) return 9; // Saturn / Capricorn
        return 7; // Mars / Scorpio
      }
    }
    case 'D40': {
      const part = Math.floor(deg / 0.75);
      const start = isOdd ? 0 : 6;
      return (start + part) % 12;
    }
    case 'D45': {
      const part = Math.floor(deg / (30 / 45));
      const start = modality === 0 ? 0 : modality === 1 ? 4 : 8;
      return (start + part) % 12;
    }
    case 'D60': {
      const part = Math.floor(deg / 0.5);
      return (sign + part) % 12;
    }
  }
}

/** Build Sripati-style Bhava Chalit cusps (12 house midpoints and sandhi boundaries) */
function computeSripatiCusps(ascLon: number, mcLon: number): Array<{ start: number; mid: number; end: number }> {
  const icLon = norm360(mcLon + 180);
  const dscLon = norm360(ascLon + 180);

  const spanFwd = (a: number, b: number) => norm360(b - a);
  const q1 = spanFwd(ascLon, icLon) / 3;
  const q2 = spanFwd(icLon, dscLon) / 3;
  const q3 = spanFwd(dscLon, mcLon) / 3;
  const q4 = spanFwd(mcLon, ascLon) / 3;

  // House midpoints (bhava madhya) in order 1..12
  // In Sripati/Porphyry convention going opposite diurnal motion: H1=Asc, H4=IC, H7=Dsc, H10=MC
  const mids = [
    ascLon,
    norm360(ascLon + q1),
    norm360(ascLon + 2 * q1),
    icLon,
    norm360(icLon + q2),
    norm360(icLon + 2 * q2),
    dscLon,
    norm360(dscLon + q3),
    norm360(dscLon + 2 * q3),
    mcLon,
    norm360(mcLon + q4),
    norm360(mcLon + 2 * q4),
  ];

  // Fallback to equal house if near-polar yields degenerate span
  const invalid = mids.some((_, idx) => {
    const next = mids[(idx + 1) % 12];
    const diff = spanFwd(mids[idx], next);
    return diff < 5 || diff > 85;
  });
  const finalMids = invalid
    ? Array.from({ length: 12 }, (_, i) => norm360(ascLon + i * 30))
    : mids;

  return finalMids.map((mid, i) => {
    const prevMid = finalMids[(i + 11) % 12];
    const nextMid = finalMids[(i + 1) % 12];
    const start = norm360(prevMid + spanFwd(prevMid, mid) / 2);
    const end = norm360(mid + spanFwd(mid, nextMid) / 2);
    return { start, mid, end };
  });
}

function findChalitHouse(lon: number, cusps: Array<{ start: number; mid: number; end: number }>): number {
  const n = norm360(lon);
  for (let i = 0; i < 12; i++) {
    const { start, end } = cusps[i];
    if (start <= end) {
      if (n >= start && n < end) return i + 1;
    } else {
      if (n >= start || n < end) return i + 1;
    }
  }
  return 1;
}

function computeVimshottari(moonLon: number, birthUtcMs: number): VimshottariData {
  const nakSize = 360 / 27;
  const nakIdx = Math.floor(norm360(moonLon) / nakSize) % 27;
  const degInNak = norm360(moonLon) - nakIdx * nakSize;
  const elapsedFraction = degInNak / nakSize;
  const remainingFraction = 1 - elapsedFraction;

  const startLord = NAKSHATRAS[nakIdx].lord;
  const startIdx = VIMSHOTTARI_ORDER.indexOf(startLord);
  const balanceYears = VIMSHOTTARI_YEARS[startLord] * remainingFraction;
  const YEAR_MS = 365.2425 * 86400000;
  const nowMs = Date.now();

  let cursorMs = birthUtcMs - elapsedFraction * VIMSHOTTARI_YEARS[startLord] * YEAR_MS;

  let activeMahadasha: PlanetKey | undefined;
  let activeAntardasha: PlanetKey | undefined;
  let activePratyantardasha: PlanetKey | undefined;

  const mahadashas: Mahadasha[] = [];

  for (let i = 0; i < 9; i++) {
    const mdLord = VIMSHOTTARI_ORDER[(startIdx + i) % 9];
    const mdYears = VIMSHOTTARI_YEARS[mdLord];
    const mdStartMs = cursorMs;
    const mdEndMs = mdStartMs + mdYears * YEAR_MS;
    const mdActive = nowMs >= mdStartMs && nowMs < mdEndMs;
    if (mdActive) activeMahadasha = mdLord;

    const mdLordIdx = VIMSHOTTARI_ORDER.indexOf(mdLord);
    let adCursor = mdStartMs;
    const antardashas: Antardasha[] = [];

    for (let j = 0; j < 9; j++) {
      const adLord = VIMSHOTTARI_ORDER[(mdLordIdx + j) % 9];
      const adDurationMs = (mdYears * VIMSHOTTARI_YEARS[adLord] / 120) * YEAR_MS;
      const adStartMs = adCursor;
      const adEndMs = adStartMs + adDurationMs;
      const adActive = nowMs >= adStartMs && nowMs < adEndMs;
      if (adActive) activeAntardasha = adLord;

      const adLordIdx = VIMSHOTTARI_ORDER.indexOf(adLord);
      let pdCursor = adStartMs;
      const pratyantardashas: Pratyantardasha[] = [];

      for (let k = 0; k < 9; k++) {
        const pdLord = VIMSHOTTARI_ORDER[(adLordIdx + k) % 9];
        const pdDurationMs = (adDurationMs * VIMSHOTTARI_YEARS[pdLord]) / 120;
        const pdStartMs = pdCursor;
        const pdEndMs = pdStartMs + pdDurationMs;
        const pdActive = nowMs >= pdStartMs && nowMs < pdEndMs;
        if (pdActive) activePratyantardasha = pdLord;

        pratyantardashas.push({
          lord: pdLord,
          start: new Date(pdStartMs).toISOString(),
          end: new Date(pdEndMs).toISOString(),
          isActive: pdActive,
        });
        pdCursor = pdEndMs;
      }

      antardashas.push({
        lord: adLord,
        start: new Date(adStartMs).toISOString(),
        end: new Date(adEndMs).toISOString(),
        isActive: adActive,
        pratyantardashas,
      });
      adCursor = adEndMs;
    }

    mahadashas.push({
      lord: mdLord,
      start: new Date(i === 0 ? Math.max(birthUtcMs, mdStartMs) : mdStartMs).toISOString(),
      end: new Date(mdEndMs).toISOString(),
      years: mdYears,
      isActive: mdActive,
      antardashas,
    });

    cursorMs = mdEndMs;
  }

  const wholeYears = Math.floor(balanceYears);
  const remMonths = (balanceYears - wholeYears) * 12;
  const wholeMonths = Math.floor(remMonths);
  const wholeDays = Math.round((remMonths - wholeMonths) * 30.4375);

  return {
    janmaNakshatra: NAKSHATRAS[nakIdx].name,
    janmaNakshatraLord: startLord,
    balanceYearsAtBirth: balanceYears,
    balanceSummary: `${wholeYears}y ${wholeMonths}m ${wholeDays}d of ${startLord} remaining at birth`,
    mahadashas,
    activeMahadasha,
    activeAntardasha,
    activePratyantardasha,
  };
}

function detectYogasAndDoshas(
  ascSign: number,
  planets: PlanetPosition[],
  bhavas: BhavaInfo[],
): YogaOrDoshaItem[] {
  const map = Object.fromEntries(planets.map((p) => [p.key, p])) as Record<PlanetKey, PlanetPosition>;
  const items: YogaOrDoshaItem[] = [];
  const inKendraFrom = (h1: number, h2: number) => [0, 3, 6, 9].includes((h2 - h1 + 12) % 12);
  const inKendra = (h: number) => [1, 4, 7, 10].includes(h);
  const inTrikona = (h: number) => [1, 5, 9].includes(h);

  // 1. Gajakesari Yoga
  if (inKendraFrom(map.Moon.houseWholeSign, map.Jupiter.houseWholeSign)) {
    const strong = ['Exalted', 'Own Sign', 'Moolatrikona'].includes(map.Jupiter.dignity);
    items.push({
      id: 'yoga-gajakesari',
      name: 'Gajakesari Yoga',
      sanskrit: 'गजकेसरी योग',
      category: 'yoga',
      strength: strong ? 'Strong' : 'Moderate',
      involvedPlanets: ['Moon', 'Jupiter'],
      involvedHouses: [map.Moon.houseWholeSign, map.Jupiter.houseWholeSign],
      summary: 'Jupiter sits in a kendra (angle) from the Moon, supporting wisdom, dignity, and enduring reputation.',
      classicalNote: 'Brihat Parashara Hora Shastra emphasizes balanced judgment and beneficence when Jupiter is uncombust and unafflicted.',
    });
  }

  // 2. Budhaditya Yoga
  if (map.Sun.rashiIndex === map.Mercury.rashiIndex) {
    items.push({
      id: 'yoga-budhaditya',
      name: 'Budhaditya Yoga',
      sanskrit: 'बुधादित्य योग',
      category: 'yoga',
      strength: map.Mercury.isCombust ? 'Mild' : 'Strong',
      involvedPlanets: ['Sun', 'Mercury'],
      involvedHouses: [map.Sun.houseWholeSign],
      summary: 'Conjunction of Sun and Mercury enhances analytical clarity, articulation, and intellectual leadership.',
      classicalNote: map.Mercury.isCombust
        ? 'Mercury is close to the Sun (combust), tempering expression slightly while retaining strong mental focus.'
        : 'Mercury is free from deep combustion, allowing crisp, independent reasoning.',
    });
  }

  // 3. Chandra-Mangala Yoga
  if (map.Moon.rashiIndex === map.Mars.rashiIndex || (map.Moon.houseWholeSign + 6 - 1) % 12 + 1 === map.Mars.houseWholeSign) {
    items.push({
      id: 'yoga-chandra-mangala',
      name: 'Chandra-Mangala Yoga',
      sanskrit: 'चन्द्र-मंगल योग',
      category: 'yoga',
      strength: 'Moderate',
      involvedPlanets: ['Moon', 'Mars'],
      involvedHouses: [map.Moon.houseWholeSign, map.Mars.houseWholeSign],
      summary: 'Moon and Mars link emotionally driven resolve with entrepreneurial momentum and practical resourcefulness.',
      classicalNote: 'Traditionally associated with commercial acumen and decisive action.',
    });
  }

  // 4. Guru-Mangala Yoga
  if (map.Jupiter.rashiIndex === map.Mars.rashiIndex) {
    items.push({
      id: 'yoga-guru-mangala',
      name: 'Guru-Mangala Yoga',
      sanskrit: 'गुरु-मंगल योग',
      category: 'yoga',
      strength: 'Moderate',
      involvedPlanets: ['Jupiter', 'Mars'],
      involvedHouses: [map.Jupiter.houseWholeSign],
      summary: 'Jupiter and Mars unite ethical purpose with disciplined energy, favoring teaching, defense, or engineering.',
      classicalNote: 'Channels martial drive toward constructive, principled undertakings.',
    });
  }

  // 5. Pancha Mahapurusha Yogas
  const mahapurusha: Array<{ key: PlanetKey; name: string; sanskrit: string; note: string }> = [
    { key: 'Mars', name: 'Ruchaka Yoga', sanskrit: 'रुचक योग', note: 'Vitality, valor, and executive command.' },
    { key: 'Mercury', name: 'Bhadra Yoga', sanskrit: 'भद्र योग', note: 'Scholarly brilliance, diplomacy, and eloquence.' },
    { key: 'Jupiter', name: 'Hamsa Yoga', sanskrit: 'हंस योग', note: 'Spiritual grace, noble character, and respected counsel.' },
    { key: 'Venus', name: 'Malavya Yoga', sanskrit: 'मालव्य योग', note: 'Artistic refinement, harmony, and material elegance.' },
    { key: 'Saturn', name: 'Shasha Yoga', sanskrit: 'शश योग', note: 'Endurance, administrative authority, and karmic stewardship.' },
  ];
  for (const mp of mahapurusha) {
    const p = map[mp.key];
    if (
      inKendra(p.houseWholeSign) &&
      ['Exalted', 'Own Sign', 'Moolatrikona'].includes(p.dignity)
    ) {
      items.push({
        id: `yoga-${mp.key.toLowerCase()}-mp`,
        name: mp.name,
        sanskrit: mp.sanskrit,
        category: 'yoga',
        strength: 'Strong',
        involvedPlanets: [mp.key],
        involvedHouses: [p.houseWholeSign],
        summary: `${mp.key} occupies a kendra (House ${p.houseWholeSign}) in ${p.dignity} dignity, forming a classical Pancha Mahapurusha Yoga.`,
        classicalNote: mp.note,
      });
    }
  }

  // 6. Dharma-Karmadhipati Raja Yoga (9th & 10th lords)
  const lord9 = bhavas[8].rashiLord;
  const lord10 = bhavas[9].rashiLord;
  if (lord9 !== lord10) {
    const p9 = map[lord9];
    const p10 = map[lord10];
    if (
      p9.rashiIndex === p10.rashiIndex ||
      p9.aspectsPlanets.includes(lord10) && p10.aspectsPlanets.includes(lord9)
    ) {
      items.push({
        id: 'yoga-dharma-karma',
        name: 'Dharma-Karmadhipati Raja Yoga',
        sanskrit: 'धर्म-कर्माधिपति योग',
        category: 'yoga',
        strength: 'Strong',
        involvedPlanets: [lord9, lord10],
        involvedHouses: [9, 10, p9.houseWholeSign, p10.houseWholeSign].filter((v, i, a) => a.indexOf(v) === i),
        summary: `The 9th lord (${lord9}) and 10th lord (${lord10}) connect by conjunction or mutual aspect, uniting purpose and vocation.`,
        classicalNote: 'One of the foremost Raja Yogas in Parashari Jyotisha for meaningful contribution and recognition.',
      });
    }
  }

  // 7. Dhana Yoga (2nd & 11th lord connection)
  const lord2 = bhavas[1].rashiLord;
  const lord11 = bhavas[10].rashiLord;
  if (lord2 !== lord11) {
    const p2 = map[lord2];
    const p11 = map[lord11];
    if (p2.rashiIndex === p11.rashiIndex || [1, 2, 5, 9, 11].includes(p2.houseWholeSign) && [1, 2, 5, 9, 11].includes(p11.houseWholeSign)) {
      items.push({
        id: 'yoga-dhana',
        name: 'Dhana Yoga',
        sanskrit: 'धन योग',
        category: 'yoga',
        strength: p2.rashiIndex === p11.rashiIndex ? 'Strong' : 'Moderate',
        involvedPlanets: [lord2, lord11],
        involvedHouses: [2, 11],
        summary: `Wealth lords ${lord2} (2nd) and ${lord11} (11th) align favorably to support sustainable prosperity and gains.`,
        classicalNote: 'Realizes most strongly during active Dashas of the participating lords.',
      });
    }
  }

  // 8. Amala Yoga (benefic in 10th from Lagna or Moon)
  const h10Planets = planets.filter(
    (p) => p.houseWholeSign === 10 && ['Jupiter', 'Venus', 'Mercury'].includes(p.key),
  );
  if (h10Planets.length > 0) {
    items.push({
      id: 'yoga-amala',
      name: 'Amala Yoga',
      sanskrit: 'अमला योग',
      category: 'yoga',
      strength: 'Moderate',
      involvedPlanets: h10Planets.map((p) => p.key),
      involvedHouses: [10],
      summary: `Natural benefic ${h10Planets.map((p) => p.name).join(', ')} occupies the 10th house, supporting clean reputation and ethical work.`,
      classicalNote: 'Brings goodwill and clarity in public or professional spheres.',
    });
  }

  // 9. Kendra-Trikona Raja Yoga (any 1,4,7,10 lord conjunct 5,9 lord)
  const trikonaLords = [bhavas[4].rashiLord, bhavas[8].rashiLord];
  const kendraLords = [bhavas[0].rashiLord, bhavas[3].rashiLord, bhavas[6].rashiLord, bhavas[9].rashiLord];
  for (const tl of trikonaLords) {
    for (const kl of kendraLords) {
      if (tl !== kl && map[tl].rashiIndex === map[kl].rashiIndex && !(tl === lord9 && kl === lord10)) {
        items.push({
          id: `yoga-raja-${tl}-${kl}`,
          name: 'Kendra-Trikona Raja Yoga',
          sanskrit: 'राज योग',
          category: 'yoga',
          strength: inKendra(map[tl].houseWholeSign) || inTrikona(map[tl].houseWholeSign) ? 'Strong' : 'Moderate',
          involvedPlanets: [tl, kl],
          involvedHouses: [map[tl].houseWholeSign],
          summary: `Conjunction of ${tl} (trikona lord) and ${kl} (kendra lord) in House ${map[tl].houseWholeSign} generates elevating momentum.`,
          classicalNote: 'Classical alignment of grace (trines) and structure (angles).',
        });
        break;
      }
    }
    if (items.filter((i) => i.id.startsWith('yoga-raja-')).length >= 2) break;
  }

  // === DOSHAS ===
  // 1. Mangal / Kuja Dosha
  const mangalHouses = [1, 2, 4, 7, 8, 12];
  const mFromLagna = map.Mars.houseWholeSign;
  const mFromMoon = wholeSignHouse(map.Mars.rashiIndex, map.Moon.rashiIndex);
  const lagnaHit = mangalHouses.includes(mFromLagna);
  const moonHit = mangalHouses.includes(mFromMoon);
  if (lagnaHit) {
    const softened =
      ['Own Sign', 'Exalted'].includes(map.Mars.dignity) ||
      map.Mars.aspectedBy.includes('Jupiter');
    items.push({
      id: 'dosha-mangal',
      name: softened ? 'Mangal Dosha (Mitigated)' : 'Mangal Dosha (Kuja Dosha)',
      sanskrit: 'मंगल दोष',
      category: 'dosha',
      strength: softened ? 'Mild' : moonHit ? 'Strong' : 'Moderate',
      involvedPlanets: ['Mars'],
      involvedHouses: [mFromLagna],
      summary: `Mars occupies House ${mFromLagna} from Lagna${moonHit ? ` and House ${mFromMoon} from Moon` : ''}, intensifying drive and assertiveness in partnerships.`,
      classicalNote: softened
        ? 'Jupiter aspect or strong Martian dignity traditionally softens intensity into constructive protection.'
        : 'Often balanced in compatibility assessment by comparable chart energy, maturity, or timing.',
    });
  }

  // 2. Kaal Sarp Dosha check (all 7 classical planets hemmed between Rahu and Ketu)
  const rLon = map.Rahu.longitude;
  const classical7 = planets.filter((p) => !['Rahu', 'Ketu'].includes(p.key));
  const allForward = classical7.every((p) => norm360(p.longitude - rLon) < 180);
  const allBackward = classical7.every((p) => norm360(p.longitude - rLon) >= 180);
  if (allForward || allBackward) {
    items.push({
      id: 'dosha-kaal-sarp',
      name: 'Kaal Sarp Yoga / Dosha',
      sanskrit: 'काल सर्प योग',
      category: 'dosha',
      strength: 'Moderate',
      involvedPlanets: ['Rahu', 'Ketu'],
      involvedHouses: [map.Rahu.houseWholeSign, map.Ketu.houseWholeSign],
      summary: `All seven classical Grahas reside within one arc between Rahu (H${map.Rahu.houseWholeSign}) and Ketu (H${map.Ketu.houseWholeSign}).`,
      classicalNote: 'Indicates intense focus around the nodal axis and alternating periods of rapid rise and inner reassessment.',
    });
  }

  // 3. Kemadruma Dosha (no classical planet other than Sun/nodes in 2nd or 12th from Moon)
  const adjFromMoon = classical7.filter(
    (p) =>
      p.key !== 'Moon' &&
      p.key !== 'Sun' &&
      [2, 12].includes(wholeSignHouse(p.rashiIndex, map.Moon.rashiIndex)),
  );
  if (adjFromMoon.length === 0) {
    const cancelled =
      classical7.some((p) => p.key !== 'Moon' && p.key !== 'Sun' && [1, 4, 7, 10].includes(p.houseWholeSign)) ||
      inKendra(map.Moon.houseWholeSign);
    items.push({
      id: 'dosha-kemadruma',
      name: cancelled ? 'Kemadruma (Bhanga / Cancelled)' : 'Kemadruma Dosha',
      sanskrit: 'केमद्रुम दोष',
      category: 'dosha',
      strength: cancelled ? 'Mild' : 'Moderate',
      involvedPlanets: ['Moon'],
      involvedHouses: [map.Moon.houseWholeSign],
      summary: 'No classical planet flanks the 2nd or 12th house from the Moon, suggesting periods of emotional self-reliance.',
      classicalNote: cancelled
        ? 'Kemadruma Bhanga applies because planets occupy kendras from Lagna, turning solitude into self-possession.'
        : 'Cultivating steady community and grounded daily routines supports lunar ease.',
    });
  }

  // 4. Guru Chandal indicator (Jupiter conjunct Rahu or Ketu)
  if (map.Jupiter.rashiIndex === map.Rahu.rashiIndex || map.Jupiter.rashiIndex === map.Ketu.rashiIndex) {
    const nodeKey: PlanetKey = map.Jupiter.rashiIndex === map.Rahu.rashiIndex ? 'Rahu' : 'Ketu';
    items.push({
      id: 'dosha-guru-chandal',
      name: 'Guru-Chandal Yoga',
      sanskrit: 'गुरु-चाण्डाल योग',
      category: 'dosha',
      strength: 'Moderate',
      involvedPlanets: ['Jupiter', nodeKey],
      involvedHouses: [map.Jupiter.houseWholeSign],
      summary: `Jupiter shares ${RASHIS[map.Jupiter.rashiIndex].name} with ${nodeKey}, questioning orthodoxy and inspiring unconventional philosophy.`,
      classicalNote: 'When channeled with discernment, favors original research and cross-cultural wisdom.',
    });
  }

  // 5. Grahan indicator (Sun or Moon within 12° of Rahu/Ketu)
  for (const lum of ['Sun', 'Moon'] as PlanetKey[]) {
    for (const node of ['Rahu', 'Ketu'] as PlanetKey[]) {
      const dist = Math.abs(norm180(map[lum].longitude - map[node].longitude));
      if (dist < 12) {
        items.push({
          id: `dosha-grahan-${lum.toLowerCase()}`,
          name: `${lum}-${node} Grahan Yoga`,
          sanskrit: 'ग्रहण योग',
          category: 'dosha',
          strength: dist < 6 ? 'Strong' : 'Mild',
          involvedPlanets: [lum, node],
          involvedHouses: [map[lum].houseWholeSign],
          summary: `${lum} lies ${dist.toFixed(1)}° from ${node}, amplifying sensitivity and introspective depth in House ${map[lum].houseWholeSign}.`,
          classicalNote: 'Rewards mindful self-awareness rather than reactive decision-making.',
        });
      }
    }
  }

  // Suppress unused variable warning while keeping ascSign available for extensions
  void ascSign;
  return items;
}

export function calculateVedicChart(profile: BirthProfile): VedicChartResult {
  const [yStr, mStr, dStr] = profile.birthDate.split('-');
  const year = parseInt(yStr, 10) || 2000;
  const month = parseInt(mStr, 10) || 1;
  const day = parseInt(dStr, 10) || 1;

  const timeStr = profile.isTimeUnknown ? '12:00' : profile.birthTime || '12:00';
  const [hhStr, mmStr] = timeStr.split(':');
  const localHour = (parseInt(hhStr, 10) || 0) + (parseInt(mmStr, 10) || 0) / 60;
  const utcHour = localHour - profile.utcOffsetMinutes / 60;

  const jdUtc = julianDayFromUtc(year, month, day, utcHour);
  const ayanamsha = lahiriAyanamsha(jdUtc);
  const { ascendant: ascLon, mc: mcLon } = computeAscAndMc(jdUtc, profile.latitude, profile.longitude);
  const ascPos = toRashiPosition(ascLon);
  const cusps = computeSripatiCusps(ascLon, mcLon);

  // Raw planetary positions
  const rawPlanets = PLANET_ORDER.map((key) => {
    const { lon, speed } = siderealPlanetLonAndSpeed(key, jdUtc, profile.nodeMode);
    return { key, lon, speed, rashiPos: toRashiPosition(lon) };
  });

  const sunLon = rawPlanets.find((p) => p.key === 'Sun')!.lon;
  const isDayBirth = wholeSignHouse(
    rawPlanets.find((p) => p.key === 'Sun')!.rashiPos.rashiIndex,
    ascPos.rashiIndex,
  ) >= 7;

  // Build PlanetPosition list
  const planets: PlanetPosition[] = rawPlanets.map(({ key, lon, speed, rashiPos }) => {
    const meta = PLANET_META[key];
    const hWS = wholeSignHouse(rashiPos.rashiIndex, ascPos.rashiIndex);
    const hChalit = findChalitHouse(lon, cusps);
    const dignity = getDignity(key, rashiPos.rashiIndex, rashiPos.degreeInSign);
    const distSun = Math.abs(norm180(lon - sunLon));
    const isCombust =
      meta.combustionOrb > 0 &&
      key !== 'Sun' &&
      distSun < meta.combustionOrb;
    const isRetrograde = key === 'Rahu' || key === 'Ketu' ? speed <= 0.05 : speed < 0;

    // Aspect targets (houses)
    const offsets = [7, ...meta.specialAspects];
    const aspectsHouses = offsets.map((off) => ((hWS + off - 2) % 12) + 1);

    // Relative Shadbala-style composite breakdown (normalized 0..100 for UI comparison)
    const dignityScoreMap: Record<DignityStatus, number> = {
      Exalted: 96,
      Moolatrikona: 86,
      'Own Sign': 80,
      Friendly: 66,
      Neutral: 52,
      Enemy: 36,
      Debilitated: 24,
    };
    const digDiff = Math.min(Math.abs(hWS - meta.digbalaHouse), 12 - Math.abs(hWS - meta.digbalaHouse));
    const directional = Math.round(100 - (digDiff / 6) * 65);
    const motional = key === 'Rahu' || key === 'Ketu' ? 58 : isRetrograde ? 82 : isCombust ? 34 : 64;
    const temporal =
      ['Sun', 'Jupiter', 'Saturn'].includes(key)
        ? isDayBirth ? 76 : 48
        : isDayBirth ? 50 : 78;
    const dignityScore = dignityScoreMap[dignity];
    const strengthIndex = Math.round(
      dignityScore * 0.42 + directional * 0.24 + motional * 0.18 + temporal * 0.16,
    );

    return {
      ...rashiPos,
      key,
      name: meta.name,
      sanskrit: meta.sanskrit,
      abbr: meta.abbr,
      speed,
      isRetrograde,
      isCombust,
      houseWholeSign: hWS,
      houseBhavaChalit: hChalit,
      dignity,
      aspectsHouses,
      aspectsPlanets: [],
      aspectedBy: [],
      strengthIndex,
      strengthBreakdown: {
        dignity: dignityScore,
        directional,
        motional,
        temporal,
      },
      karakatva: meta.karakatva,
    };
  });

  // Resolve planet-to-planet aspects
  for (const p of planets) {
    for (const target of planets) {
      if (target.key !== p.key && p.aspectsHouses.includes(target.houseWholeSign)) {
        p.aspectsPlanets.push(target.key);
        target.aspectedBy.push(p.key);
      }
    }
  }

  // Build Bhavas
  const bhavas: BhavaInfo[] = BHAVA_META.map((bm, i) => {
    const rashiIdx = (ascPos.rashiIndex + i) % 12;
    const rashi = RASHIS[rashiIdx];
    const occupantsWS = planets.filter((p) => p.houseWholeSign === bm.house).map((p) => p.key);
    const occupantsChalit = planets.filter((p) => p.houseBhavaChalit === bm.house).map((p) => p.key);
    const aspectedBy = planets.filter((p) => p.aspectsHouses.includes(bm.house)).map((p) => p.key);

    return {
      house: bm.house,
      sanskrit: bm.sanskrit,
      english: bm.english,
      purushartha: bm.purushartha,
      rashiIndex: rashiIdx,
      rashiName: rashi.name,
      rashiLord: rashi.lord,
      cuspStart: cusps[i].start,
      cuspMid: cusps[i].mid,
      cuspEnd: cusps[i].end,
      occupantsWholeSign: occupantsWS,
      occupantsChalit,
      aspectedBy,
      significations: bm.significations,
    };
  });

  // Build Panchang
  const moonLon = planets.find((p) => p.key === 'Moon')!.longitude;
  const sunMoonDiff = norm360(moonLon - sunLon);
  const tithiIdx = Math.floor(sunMoonDiff / 12) % 30;
  const tithiPercentElapsed = ((sunMoonDiff % 12) / 12) * 100;
  const paksha = tithiIdx < 15 ? 'Shukla Paksha' : 'Krishna Paksha';

  const moonNakSize = 360 / 27;
  const nakIdx = Math.floor(moonLon / moonNakSize) % 27;
  const nakPct = ((moonLon % moonNakSize) / moonNakSize) * 100;
  const moonPada = Math.floor(((moonLon % moonNakSize) / (moonNakSize / 4))) + 1;

  const yogaSum = norm360(sunLon + moonLon);
  const yogaIdx = Math.floor(yogaSum / moonNakSize) % 27;

  const karanaIdx = Math.floor(sunMoonDiff / 6) % 60;
  let karanaName = '';
  if (karanaIdx === 0) karanaName = 'Kimstughna';
  else if (karanaIdx === 57) karanaName = 'Shakuni';
  else if (karanaIdx === 58) karanaName = 'Chatushpada';
  else if (karanaIdx === 59) karanaName = 'Naga';
  else karanaName = KARANA_MOVABLE[(karanaIdx - 1) % 7];

  const localDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const dow = localDate.getUTCDay();
  const varaMeta = VARA_NAMES[dow];

  const { sunriseHour, sunsetHour } = computeSunriseSunset(
    year,
    month,
    day,
    profile.latitude,
    profile.longitude,
    profile.utcOffsetMinutes,
  );
  const dayDur = ((sunsetHour - sunriseHour) + 24) % 24;
  const slotDur = dayDur / 8;
  const rkStart = sunriseHour + (varaMeta.rahuKaalSlot - 1) * slotDur;
  const rkEnd = rkStart + slotDur;
  const noonSolar = sunriseHour + dayDur / 2;
  const abhStart = noonSolar - 24 / 60;
  const abhEnd = noonSolar + 24 / 60;

  const panchang: PanchangData = {
    vara: varaMeta.name,
    varaLord: varaMeta.lord,
    tithiNumber: tithiIdx + 1,
    tithiName: TITHI_NAMES[tithiIdx],
    paksha,
    tithiPercentElapsed,
    nakshatraName: NAKSHATRAS[nakIdx].name,
    nakshatraLord: NAKSHATRAS[nakIdx].lord,
    nakshatraPada: moonPada,
    nakshatraPercentElapsed: nakPct,
    yogaName: NITYA_YOGAS[yogaIdx],
    yogaNumber: yogaIdx + 1,
    karanaName,
    sunriseLocal: formatHourToTime(sunriseHour),
    sunsetLocal: formatHourToTime(sunsetHour),
    dayDurationHours: dayDur,
    rahuKaal: `${formatHourToTime(rkStart).slice(0, 5)} – ${formatHourToTime(rkEnd).slice(0, 5)}`,
    abhijitMuhurta: `${formatHourToTime(abhStart).slice(0, 5)} – ${formatHourToTime(abhEnd).slice(0, 5)}`,
  };

  // Build all 16 Shodashavarga charts
  const vargas = {} as Record<VargaKey, VargaChartData>;
  for (const meta of VARGA_META) {
    const ascSign = calcVargaSign(ascLon, meta.key);
    const positions = {} as Record<PlanetKey, number>;
    const housePlanets: Record<number, BodyKey[]> = {};
    for (let h = 1; h <= 12; h++) housePlanets[h] = [];
    housePlanets[1].push('Asc');

    for (const p of planets) {
      const pSign = calcVargaSign(p.longitude, meta.key);
      positions[p.key] = pSign;
      const h = wholeSignHouse(pSign, ascSign);
      housePlanets[h].push(p.key);
    }

    vargas[meta.key] = {
      ...meta,
      ascendantSign: ascSign,
      positions,
      housePlanets,
    };
  }

  // Build Vimshottari Dasha
  const birthUtcMs = Date.UTC(year, month - 1, day, 0, 0, 0) + utcHour * 3600000;
  const vimshottari = computeVimshottari(moonLon, birthUtcMs);

  // Detect Yogas & Doshas
  const yogasAndDoshas = detectYogasAndDoshas(ascPos.rashiIndex, planets, bhavas);

  // Purushartha / Life Domains
  const domains: DomainMapping[] = [
    {
      id: 'domain-dharma',
      name: 'Dharma',
      sanskrit: 'धर्म · Purpose',
      houses: [1, 5, 9],
      keyPlanets: ['Sun', 'Jupiter', bhavas[0].rashiLord, bhavas[8].rashiLord].filter(
        (v, i, a) => a.indexOf(v) === i,
      ) as PlanetKey[],
      summary: 'Calling, guiding principles, creativity, vitality, and higher alignment.',
    },
    {
      id: 'domain-artha',
      name: 'Artha',
      sanskrit: 'अर्थ · Vocation',
      houses: [2, 6, 10],
      keyPlanets: ['Mercury', 'Saturn', bhavas[1].rashiLord, bhavas[9].rashiLord].filter(
        (v, i, a) => a.indexOf(v) === i,
      ) as PlanetKey[],
      summary: 'Craft, service, livelihood, stewardship of resources, and public responsibility.',
    },
    {
      id: 'domain-kama',
      name: 'Kama',
      sanskrit: 'काम · Connection',
      houses: [3, 7, 11],
      keyPlanets: ['Venus', 'Mars', bhavas[6].rashiLord, bhavas[10].rashiLord].filter(
        (v, i, a) => a.indexOf(v) === i,
      ) as PlanetKey[],
      summary: 'Partnerships, creative desire, courage, friendships, and collective aspirations.',
    },
    {
      id: 'domain-moksha',
      name: 'Moksha',
      sanskrit: 'मोक्ष · Release',
      houses: [4, 8, 12],
      keyPlanets: ['Moon', 'Ketu', bhavas[3].rashiLord, bhavas[11].rashiLord].filter(
        (v, i, a) => a.indexOf(v) === i,
      ) as PlanetKey[],
      summary: 'Inner stillness, deep transformation, intuition, rest, and spiritual freedom.',
    },
  ];

  return {
    profile,
    julianDayUtc: jdUtc,
    ayanamshaDegrees: ayanamsha,
    ayanamshaLabel: 'Lahiri (Chitrapaksha)',
    engineLabel: 'Offline Sidereal TS Engine (Ready for FastAPI/Swiss Ephemeris)',
    mcLongitude: mcLon,
    ascendant: ascPos,
    planets,
    bhavas,
    panchang,
    vargas,
    vimshottari,
    yogasAndDoshas,
    domains,
  };
}
