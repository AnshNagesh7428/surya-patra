import { PlanetKey, VedicChartResult } from '../types/vedic';
import { PLANET_META } from './constants';

export interface KootaScore {
  name: string;
  sanskrit: string;
  maxPoints: number;
  scored: number;
  partnerA: string;
  partnerB: string;
  summary: string;
}

export interface AshtakootaResult {
  totalScored: number;
  totalMax: number;
  verdict: string;
  summary: string;
  kootas: KootaScore[];
  manglikA: boolean;
  manglikB: boolean;
  manglikNote: string;
}

// Varna by Rashi: 0=Shudra,1=Vaishya,2=Kshatriya,3=Brahmin
const RASHI_VARNA: Record<number, number> = {
  3: 3, 7: 3, 11: 3, // Water = Brahmin
  0: 2, 4: 2, 8: 2,  // Fire = Kshatriya
  1: 1, 5: 1, 9: 1,  // Earth = Vaishya
  2: 0, 6: 0, 10: 0, // Air = Shudra
};
const VARNA_LABELS = ['Shudra', 'Vaishya', 'Kshatriya', 'Brahmin'];

// Vashya groups by Rashi index
const RASHI_VASHYA = [
  'Chatushpada', 'Chatushpada', 'Dvipada', 'Jalachara',
  'Vanachara', 'Dvipada', 'Dvipada', 'Keeta',
  'Dvipada', 'Jalachara', 'Dvipada', 'Jalachara',
];

// Yoni animal & index by 27 Nakshatras
const NAK_YONI = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Serpent', 'Dog', 'Cat', 'Sheep', 'Cat',
  'Rat', 'Rat', 'Cow', 'Buffalo', 'Tiger', 'Buffalo', 'Tiger', 'Deer', 'Deer',
  'Dog', 'Monkey', 'Mongoose', 'Monkey', 'Lion', 'Horse', 'Lion', 'Cow', 'Elephant',
];
const YONI_ENEMIES: Array<[string, string]> = [
  ['Horse', 'Buffalo'], ['Elephant', 'Lion'], ['Sheep', 'Monkey'],
  ['Serpent', 'Mongoose'], ['Dog', 'Deer'], ['Cat', 'Rat'], ['Cow', 'Tiger'],
];

// Gana by 27 Nakshatras: 0=Deva, 1=Manushya, 2=Rakshasa
const NAK_GANA = [
  0, 1, 2, 1, 0, 1, 0, 0, 2,
  2, 1, 1, 0, 2, 0, 2, 0, 2,
  2, 1, 1, 0, 2, 2, 1, 1, 0,
];
const GANA_LABELS = ['Deva', 'Manushya', 'Rakshasa'];

// Nadi by 27 Nakshatras: 0=Adi (Vata), 1=Madhya (Pitta), 2=Antya (Kapha)
const NAK_NADI = [
  0, 1, 2, 2, 1, 0, 0, 1, 2,
  0, 1, 2, 2, 1, 0, 0, 1, 2,
  0, 1, 2, 2, 1, 0, 0, 1, 2,
];
const NADI_LABELS = ['Adi (Vata)', 'Madhya (Pitta)', 'Antya (Kapha)'];

function grahaMaitriScore(lA: PlanetKey, lB: PlanetKey): number {
  if (lA === lB) return 5;
  const fA = PLANET_META[lA].naturalFriends.includes(lB);
  const eA = PLANET_META[lA].naturalEnemies.includes(lB);
  const fB = PLANET_META[lB].naturalFriends.includes(lA);
  const eB = PLANET_META[lB].naturalEnemies.includes(lA);
  if (fA && fB) return 5;
  if ((fA && !eB) || (fB && !eA)) return 4;
  if (!fA && !eA && !fB && !eB) return 3;
  if ((fA && eB) || (fB && eA)) return 1;
  if ((!fA && !eA && eB) || (!fB && !eB && eA)) return 0.5;
  return 0;
}

export function calculateAshtakoota(
  chartA: VedicChartResult,
  chartB: VedicChartResult,
): AshtakootaResult {
  const mA = chartA.planets.find((p) => p.key === 'Moon')!;
  const mB = chartB.planets.find((p) => p.key === 'Moon')!;

  const rA = mA.rashiIndex;
  const rB = mB.rashiIndex;
  const nA = mA.nakshatraIndex;
  const nB = mB.nakshatraIndex;

  // 1. Varna (1 pt)
  const vA = RASHI_VARNA[rA];
  const vB = RASHI_VARNA[rB];
  const varnaScore = vA >= vB ? 1 : 0;

  // 2. Vashya (2 pts)
  const vaA = RASHI_VASHYA[rA];
  const vaB = RASHI_VASHYA[rB];
  const vashyaScore = vaA === vaB ? 2 : (vaA === 'Dvipada' && vaB === 'Jalachara') || (vaB === 'Dvipada' && vaA === 'Jalachara') ? 1 : vaA === 'Chatushpada' && vaB === 'Vanachara' ? 0.5 : 1;

  // 3. Tara (3 pts)
  const taraFwd = ((nB - nA + 27) % 27) % 9;
  const taraRev = ((nA - nB + 27) % 27) % 9;
  const badTaras = [2, 4, 6]; // 3rd Vipat, 5th Pratyak, 7th Naidhana (0-indexed)
  const okFwd = !badTaras.includes(taraFwd);
  const okRev = !badTaras.includes(taraRev);
  const taraScore = okFwd && okRev ? 3 : okFwd || okRev ? 1.5 : 0;

  // 4. Yoni (4 pts)
  const yA = NAK_YONI[nA];
  const yB = NAK_YONI[nB];
  const isYoniEnemy = YONI_ENEMIES.some(
    ([x, y]) => (x === yA && y === yB) || (x === yB && y === yA),
  );
  const yoniScore = yA === yB ? 4 : isYoniEnemy ? 0 : 2;

  // 5. Graha Maitri (5 pts)
  const maitriScore = grahaMaitriScore(mA.rashiLord, mB.rashiLord);

  // 6. Gana (6 pts)
  const gA = NAK_GANA[nA];
  const gB = NAK_GANA[nB];
  const ganaScore = gA === gB ? 6 : (gA === 0 && gB === 1) || (gA === 1 && gB === 0) ? 5 : (gA === 1 && gB === 2) || (gA === 2 && gB === 1) ? 1 : 0;

  // 7. Bhakoot (7 pts)
  const dist = ((rB - rA + 12) % 12) + 1;
  const badBhakoot = [2, 12, 6, 8, 5, 9].includes(dist);
  const bhakootScore = !badBhakoot ? 7 : maitriScore >= 4 ? 7 : 0;

  // 8. Nadi (8 pts)
  const naA = NAK_NADI[nA];
  const naB = NAK_NADI[nB];
  const nadiCancelled = naA === naB && rA === rB && nA !== nB;
  const nadiScore = naA !== naB ? 8 : nadiCancelled ? 8 : 0;

  const kootas: KootaScore[] = [
    {
      name: 'Varna',
      sanskrit: 'वर्ण',
      maxPoints: 1,
      scored: varnaScore,
      partnerA: VARNA_LABELS[vA],
      partnerB: VARNA_LABELS[vB],
      summary: 'Alignment of spiritual temperament and shared growth orientation.',
    },
    {
      name: 'Vashya',
      sanskrit: 'वश्य',
      maxPoints: 2,
      scored: vashyaScore,
      partnerA: vaA,
      partnerB: vaB,
      summary: 'Mutual receptivity, warmth, and natural cooperation.',
    },
    {
      name: 'Tara',
      sanskrit: 'तारा',
      maxPoints: 3,
      scored: taraScore,
      partnerA: mA.nakshatraName,
      partnerB: mB.nakshatraName,
      summary: 'Birth-star cadence supporting well-being and fortunate timing.',
    },
    {
      name: 'Yoni',
      sanskrit: 'योनि',
      maxPoints: 4,
      scored: yoniScore,
      partnerA: yA,
      partnerB: yB,
      summary: 'Instinctive affinity, affection, and physical harmony.',
    },
    {
      name: 'Graha Maitri',
      sanskrit: 'ग्रह मैत्री',
      maxPoints: 5,
      scored: maitriScore,
      partnerA: mA.rashiLord,
      partnerB: mB.rashiLord,
      summary: 'Mental rapport based on friendship between Moon sign lords.',
    },
    {
      name: 'Gana',
      sanskrit: 'गण',
      maxPoints: 6,
      scored: ganaScore,
      partnerA: GANA_LABELS[gA],
      partnerB: GANA_LABELS[gB],
      summary: 'Emotional nature and day-to-day temperament balance.',
    },
    {
      name: 'Bhakoot',
      sanskrit: 'भकूट',
      maxPoints: 7,
      scored: bhakootScore,
      partnerA: mA.rashiName,
      partnerB: mB.rashiName,
      summary:
        badBhakoot && maitriScore >= 4
          ? `Moon axis (${dist}/${14 - dist}) softened by friendly sign lords (${mA.rashiLord} & ${mB.rashiLord}).`
          : 'Emotional flow, family continuity, and shared prosperity.',
    },
    {
      name: 'Nadi',
      sanskrit: 'नाड़ी',
      maxPoints: 8,
      scored: nadiScore,
      partnerA: NADI_LABELS[naA],
      partnerB: NADI_LABELS[naB],
      summary:
        naA === naB && !nadiCancelled
          ? 'Same Nadi traditionally calls for closer full-chart review (Navamsha & Jupiter aspects).'
          : nadiCancelled
          ? 'Same Nadi offset by differing Nakshatras within the same Moon sign.'
          : 'Complementary vitality and constitutional balance.',
    },
  ];

  const totalScored = kootas.reduce((acc, k) => acc + k.scored, 0);
  const verdict =
    totalScored >= 28
      ? 'Excellent Alignment'
      : totalScored >= 22
      ? 'Very Good Compatibility'
      : totalScored >= 18
      ? 'Workable / Average Match'
      : 'Needs Deeper Chart Review';

  const summary =
    totalScored >= 18
      ? 'Above the classical 18-point threshold. Review individual Navamsha (D9) charts, 7th house lords, and running Dashas alongside Gun Milan.'
      : 'Below the traditional 18-point threshold. Practitioners evaluate full D1/D9 strengths, benefic aspects, and Dashas before drawing conclusions.';

  const mangalHouses = [1, 2, 4, 7, 8, 12];
  const marsA = chartA.planets.find((p) => p.key === 'Mars')!;
  const marsB = chartB.planets.find((p) => p.key === 'Mars')!;
  const manglikA = mangalHouses.includes(marsA.houseWholeSign);
  const manglikB = mangalHouses.includes(marsB.houseWholeSign);

  const manglikNote =
    manglikA && manglikB
      ? 'Both charts carry Mars in a Manglik house — traditionally considered mutually balanced.'
      : !manglikA && !manglikB
      ? 'Neither chart indicates classical Manglik placement from Lagna.'
      : `${manglikA ? chartA.profile.name : chartB.profile.name} shows Mars in House ${manglikA ? marsA.houseWholeSign : marsB.houseWholeSign}; review Jupiter's aspect and Mars dignity for mitigation.`;

  return {
    totalScored,
    totalMax: 36,
    verdict,
    summary,
    kootas,
    manglikA,
    manglikB,
    manglikNote,
  };
}
