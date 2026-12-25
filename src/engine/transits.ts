import { PlanetKey, VedicChartResult } from '../types/vedic';
import { NAKSHATRAS, PLANET_META, PLANET_ORDER, RASHIS } from './constants';
import { formatDms, julianDayFromUtc, siderealPlanetLonAndSpeed } from './ephemeris';

export interface TransitPlanet {
  key: PlanetKey;
  name: string;
  sanskrit: string;
  longitude: number;
  rashiIndex: number;
  rashiName: string;
  degreeDms: string;
  nakshatraName: string;
  isRetrograde: boolean;
  houseFromLagna: number;
  houseFromMoon: number;
  gocharTone: 'Supportive' | 'Active' | 'Reflective';
  interpretation: string;
}

const GOCHAR_FAVORABLE_FROM_MOON: Record<PlanetKey, number[]> = {
  Sun: [3, 6, 10, 11],
  Moon: [1, 3, 6, 7, 10, 11],
  Mars: [3, 6, 11],
  Mercury: [2, 4, 6, 8, 10, 11],
  Jupiter: [2, 5, 7, 9, 11],
  Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
  Saturn: [3, 6, 11],
  Rahu: [3, 6, 10, 11],
  Ketu: [3, 6, 11],
};

export function calculateTransits(
  natalChart: VedicChartResult,
  transitDate: Date,
): TransitPlanet[] {
  const jd = julianDayFromUtc(
    transitDate.getUTCFullYear(),
    transitDate.getUTCMonth() + 1,
    transitDate.getUTCDate(),
    transitDate.getUTCHours() + transitDate.getUTCMinutes() / 60,
  );
  const lagnaSign = natalChart.ascendant.rashiIndex;
  const moonSign = natalChart.planets.find((p) => p.key === 'Moon')!.rashiIndex;

  return PLANET_ORDER.map((key) => {
    const meta = PLANET_META[key];
    const { lon, speed } = siderealPlanetLonAndSpeed(key, jd, natalChart.profile.nodeMode);
    const rashiIndex = Math.floor(lon / 30) % 12;
    const deg = lon - rashiIndex * 30;
    const nakIdx = Math.floor(lon / (360 / 27)) % 27;
    const houseFromLagna = ((rashiIndex - lagnaSign + 12) % 12) + 1;
    const houseFromMoon = ((rashiIndex - moonSign + 12) % 12) + 1;
    const isFav = GOCHAR_FAVORABLE_FROM_MOON[key].includes(houseFromMoon);
    const isSensitive = [8, 12].includes(houseFromMoon) || (key === 'Saturn' && [1, 2, 4, 8, 12].includes(houseFromMoon));
    const gocharTone: TransitPlanet['gocharTone'] = isFav
      ? 'Supportive'
      : isSensitive
      ? 'Reflective'
      : 'Active';

    const interpretation = isFav
      ? `Classical Gochar places ${meta.name} in the favorable ${houseFromMoon}th from Moon (${houseFromLagna}th from Lagna), supporting ${meta.karakatva.toLowerCase()}.`
      : isSensitive
      ? `Moving through the ${houseFromMoon}th from Moon, encouraging patience, rest, and conscious adjustment around ${meta.karakatva.toLowerCase()}.`
      : `Activating your ${houseFromLagna}th house (${houseFromMoon}th from Moon) — brings steady focus to matters of that Bhāva.`;

    return {
      key,
      name: meta.name,
      sanskrit: meta.sanskrit,
      longitude: lon,
      rashiIndex,
      rashiName: RASHIS[rashiIndex].name,
      degreeDms: formatDms(deg),
      nakshatraName: NAKSHATRAS[nakIdx].name,
      isRetrograde: key === 'Rahu' || key === 'Ketu' ? speed <= 0.05 : speed < 0,
      houseFromLagna,
      houseFromMoon,
      gocharTone,
      interpretation,
    };
  });
}
