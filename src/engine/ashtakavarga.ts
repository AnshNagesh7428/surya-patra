import { PlanetKey, VedicChartResult } from '../types/vedic';
import { RASHIS } from './constants';
import { siderealPlanetLonAndSpeed, julianDayFromUtc } from './ephemeris';

export type Classical7Planet = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn';
const CLASSICAL_7: Classical7Planet[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

/**
 * Exact BPHS benefic house offsets (1..12) contributed by each reference body
 * (Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Ascendant) for each Bhinna Ashtakavarga chart.
 * Total Sarvashtakavarga bindus = exactly 337 across the 12 signs.
 */
const BAV_TABLES: Record<Classical7Planet, Record<Classical7Planet | 'Asc', number[]>> = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11],
    Moon: [3, 6, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12],
    Jupiter: [5, 6, 9, 11],
    Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Asc: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11],
    Jupiter: [1, 4, 7, 8, 10, 11, 12],
    Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11],
    Asc: [3, 6, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11],
    Moon: [3, 6, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11],
    Jupiter: [6, 10, 11, 12],
    Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11],
    Asc: [1, 3, 6, 10, 11],
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12],
    Moon: [2, 4, 6, 8, 10, 11],
    Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12],
    Jupiter: [6, 8, 11, 12],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11],
    Asc: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11],
    Moon: [2, 5, 7, 9, 11],
    Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11],
    Jupiter: [1, 2, 3, 4, 7, 8, 10, 11],
    Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12],
    Asc: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Sun: [8, 11, 12],
    Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Mars: [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11],
    Jupiter: [5, 8, 9, 10, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11],
    Asc: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11],
    Moon: [3, 6, 11],
    Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12],
    Jupiter: [5, 6, 11, 12],
    Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11],
    Asc: [1, 3, 4, 6, 10, 11],
  },
};

export interface AshtakavargaResult {
  bhinna: Record<Classical7Planet, number[]>; // index 0..11 by Rashi
  sarvaBySign: number[]; // index 0..11 by Rashi
  sarvaByHouse: number[]; // index 0..11 by House 1..12
  totalBindus: number;
  strongestHouse: number;
  weakestHouse: number;
}

export function calculateAshtakavarga(chart: VedicChartResult): AshtakavargaResult {
  const refSign: Record<Classical7Planet | 'Asc', number> = {
    Asc: chart.ascendant.rashiIndex,
    Sun: chart.planets.find((p) => p.key === 'Sun')!.rashiIndex,
    Moon: chart.planets.find((p) => p.key === 'Moon')!.rashiIndex,
    Mars: chart.planets.find((p) => p.key === 'Mars')!.rashiIndex,
    Mercury: chart.planets.find((p) => p.key === 'Mercury')!.rashiIndex,
    Jupiter: chart.planets.find((p) => p.key === 'Jupiter')!.rashiIndex,
    Venus: chart.planets.find((p) => p.key === 'Venus')!.rashiIndex,
    Saturn: chart.planets.find((p) => p.key === 'Saturn')!.rashiIndex,
  };

  const bhinna = {} as Record<Classical7Planet, number[]>;
  const sarvaBySign = new Array(12).fill(0);

  for (const target of CLASSICAL_7) {
    const scores = new Array(12).fill(0);
    const rules = BAV_TABLES[target];
    (Object.keys(rules) as Array<Classical7Planet | 'Asc'>).forEach((refBody) => {
      const startSign = refSign[refBody];
      for (const offset of rules[refBody]) {
        const signIdx = (startSign + offset - 1) % 12;
        scores[signIdx] += 1;
      }
    });
    bhinna[target] = scores;
    for (let s = 0; s < 12; s++) sarvaBySign[s] += scores[s];
  }

  const asc = chart.ascendant.rashiIndex;
  const sarvaByHouse = Array.from({ length: 12 }, (_, hIdx) => sarvaBySign[(asc + hIdx) % 12]);
  const totalBindus = sarvaBySign.reduce((a, b) => a + b, 0);

  let strongestHouse = 1;
  let weakestHouse = 1;
  for (let i = 1; i < 12; i++) {
    if (sarvaByHouse[i] > sarvaByHouse[strongestHouse - 1]) strongestHouse = i + 1;
    if (sarvaByHouse[i] < sarvaByHouse[weakestHouse - 1]) weakestHouse = i + 1;
  }

  return {
    bhinna,
    sarvaBySign,
    sarvaByHouse,
    totalBindus,
    strongestHouse,
    weakestHouse,
  };
}

export interface SadeSatiStatus {
  natalMoonSign: number;
  natalMoonSignName: string;
  saturnTransitSign: number;
  saturnTransitSignName: string;
  houseFromMoon: number;
  isActive: boolean;
  phase: 'Rising (1st Phase)' | 'Peak (2nd Phase)' | 'Setting (3rd Phase)' | 'Small Panoti (4th/8th Dhaiya)' | 'Not Active';
  description: string;
  guidance: string;
  saturnEntryWindow: string;
  saturnExitWindow: string;
}

export function calculateSadeSati(chart: VedicChartResult, refDate: Date = new Date()): SadeSatiStatus {
  const moonSign = chart.planets.find((p) => p.key === 'Moon')!.rashiIndex;
  const jd = julianDayFromUtc(
    refDate.getUTCFullYear(),
    refDate.getUTCMonth() + 1,
    refDate.getUTCDate(),
    refDate.getUTCHours() + refDate.getUTCMinutes() / 60,
  );
  const saturnLon = siderealPlanetLonAndSpeed('Saturn', jd, chart.profile.nodeMode).lon;
  const satSign = Math.floor(saturnLon / 30) % 12;
  const houseFromMoon = ((satSign - moonSign + 12) % 12) + 1;

  let isActive = false;
  let phase: SadeSatiStatus['phase'] = 'Not Active';
  let description = `Saturn is currently transiting ${RASHIS[satSign].name}, the ${houseFromMoon}th house from your natal Moon in ${RASHIS[moonSign].name}.`;
  let guidance = 'Continue steady long-term commitments and cultivate patience during Saturnian growth cycles.';

  if (houseFromMoon === 12) {
    isActive = true;
    phase = 'Rising (1st Phase)';
    description = `Saturn is moving through the 12th house from your Moon (${RASHIS[satSign].name}), opening the 7.5-year Sade Sati cycle.`;
    guidance = 'Prioritize rest, financial discipline, clearing lingering obligations, and inward reflection.';
  } else if (houseFromMoon === 1) {
    isActive = true;
    phase = 'Peak (2nd Phase)';
    description = `Saturn transits directly over your Janma Rashi (${RASHIS[moonSign].name}), marking the central peak phase of Sade Sati.`;
    guidance = 'Emphasize clarity, humility, emotional steadiness, and structured routines over rushed ambitions.';
  } else if (houseFromMoon === 2) {
    isActive = true;
    phase = 'Setting (3rd Phase)';
    description = `Saturn transits the 2nd house from your Moon (${RASHIS[satSign].name}), concluding Sade Sati while consolidating lessons learned.`;
    guidance = 'Focus on thoughtful speech, family harmony, sustainable resources, and grounding new responsibilities.';
  } else if (houseFromMoon === 4 || houseFromMoon === 8) {
    phase = 'Small Panoti (4th/8th Dhaiya)';
    description = `Saturn occupies the ${houseFromMoon}th house from your Moon (${RASHIS[satSign].name}), known as Ashtama or Kantaka Shani (2.5-year Dhaiya).`;
    guidance = 'Strengthen foundations around home, emotional boundaries, and steady work pacing.';
  }

  // Scan roughly ±4 years in 30-day steps to estimate entry/exit of current sign or next Sade Sati start
  const findSignChange = (startDate: Date, stepDays: number, targetCheck: (s: number) => boolean): string => {
    const d = new Date(startDate.getTime());
    const initHit = targetCheck(satSign);
    for (let i = 1; i <= 360; i++) {
      d.setUTCDate(d.getUTCDate() + stepDays);
      const tJd = julianDayFromUtc(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), 12);
      const s = Math.floor(siderealPlanetLonAndSpeed('Saturn', tJd, chart.profile.nodeMode).lon / 30) % 12;
      if (targetCheck(s) !== initHit) {
        return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
      }
    }
    return 'Beyond 30 yrs';
  };

  const inSadeSati = (s: number) => [12, 1, 2].includes(((s - moonSign + 12) % 12) + 1);
  const saturnEntryWindow = isActive
    ? findSignChange(refDate, -30, inSadeSati)
    : findSignChange(refDate, 30, inSadeSati);
  const saturnExitWindow = isActive
    ? findSignChange(refDate, 30, inSadeSati)
    : 'Starts at next entry';

  return {
    natalMoonSign: moonSign,
    natalMoonSignName: RASHIS[moonSign].name,
    saturnTransitSign: satSign,
    saturnTransitSignName: RASHIS[satSign].name,
    houseFromMoon,
    isActive,
    phase,
    description,
    guidance,
    saturnEntryWindow,
    saturnExitWindow,
  };
}

export const ASHTAKAVARGA_PLANETS: Classical7Planet[] = CLASSICAL_7;
