import { PlanetKey, VargaKey } from '../types/vedic';

export const RASHIS: Array<{
  name: string;
  sanskrit: string;
  lord: PlanetKey;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  modality: 'Movable' | 'Fixed' | 'Dual';
  symbol: string;
}> = [
  { name: 'Aries', sanskrit: 'Mesha', lord: 'Mars', element: 'Fire', modality: 'Movable', symbol: '♈' },
  { name: 'Taurus', sanskrit: 'Vrishabha', lord: 'Venus', element: 'Earth', modality: 'Fixed', symbol: '♉' },
  { name: 'Gemini', sanskrit: 'Mithuna', lord: 'Mercury', element: 'Air', modality: 'Dual', symbol: '♊' },
  { name: 'Cancer', sanskrit: 'Karka', lord: 'Moon', element: 'Water', modality: 'Movable', symbol: '♋' },
  { name: 'Leo', sanskrit: 'Simha', lord: 'Sun', element: 'Fire', modality: 'Fixed', symbol: '♌' },
  { name: 'Virgo', sanskrit: 'Kanya', lord: 'Mercury', element: 'Earth', modality: 'Dual', symbol: '♍' },
  { name: 'Libra', sanskrit: 'Tula', lord: 'Venus', element: 'Air', modality: 'Movable', symbol: '♎' },
  { name: 'Scorpio', sanskrit: 'Vrishchika', lord: 'Mars', element: 'Water', modality: 'Fixed', symbol: '♏' },
  { name: 'Sagittarius', sanskrit: 'Dhanu', lord: 'Jupiter', element: 'Fire', modality: 'Dual', symbol: '♐' },
  { name: 'Capricorn', sanskrit: 'Makara', lord: 'Saturn', element: 'Earth', modality: 'Movable', symbol: '♑' },
  { name: 'Aquarius', sanskrit: 'Kumbha', lord: 'Saturn', element: 'Air', modality: 'Fixed', symbol: '♒' },
  { name: 'Pisces', sanskrit: 'Meena', lord: 'Jupiter', element: 'Water', modality: 'Dual', symbol: '♓' },
];

export const VIMSHOTTARI_ORDER: PlanetKey[] = [
  'Ketu',
  'Venus',
  'Sun',
  'Moon',
  'Mars',
  'Rahu',
  'Jupiter',
  'Saturn',
  'Mercury',
];

export const VIMSHOTTARI_YEARS: Record<PlanetKey, number> = {
  Ketu: 7,
  Venus: 20,
  Sun: 6,
  Moon: 10,
  Mars: 7,
  Rahu: 18,
  Jupiter: 16,
  Saturn: 19,
  Mercury: 17,
};

export const NAKSHATRAS: Array<{ name: string; lord: PlanetKey }> = [
  { name: 'Ashwini', lord: 'Ketu' },
  { name: 'Bharani', lord: 'Venus' },
  { name: 'Krittika', lord: 'Sun' },
  { name: 'Rohini', lord: 'Moon' },
  { name: 'Mrigashira', lord: 'Mars' },
  { name: 'Ardra', lord: 'Rahu' },
  { name: 'Punarvasu', lord: 'Jupiter' },
  { name: 'Pushya', lord: 'Saturn' },
  { name: 'Ashlesha', lord: 'Mercury' },
  { name: 'Magha', lord: 'Ketu' },
  { name: 'Purva Phalguni', lord: 'Venus' },
  { name: 'Uttara Phalguni', lord: 'Sun' },
  { name: 'Hasta', lord: 'Moon' },
  { name: 'Chitra', lord: 'Mars' },
  { name: 'Swati', lord: 'Rahu' },
  { name: 'Vishakha', lord: 'Jupiter' },
  { name: 'Anuradha', lord: 'Saturn' },
  { name: 'Jyeshtha', lord: 'Mercury' },
  { name: 'Mula', lord: 'Ketu' },
  { name: 'Purva Ashadha', lord: 'Venus' },
  { name: 'Uttara Ashadha', lord: 'Sun' },
  { name: 'Shravana', lord: 'Moon' },
  { name: 'Dhanishta', lord: 'Mars' },
  { name: 'Shatabhisha', lord: 'Rahu' },
  { name: 'Purva Bhadrapada', lord: 'Jupiter' },
  { name: 'Uttara Bhadrapada', lord: 'Saturn' },
  { name: 'Revati', lord: 'Mercury' },
];

export const PLANET_META: Record<
  PlanetKey,
  {
    name: string;
    sanskrit: string;
    abbr: string;
    ownSigns: number[];
    exaltSign: number;
    exaltDeg: number;
    debilSign: number;
    moolaSign: number;
    moolaRange: [number, number];
    naturalFriends: PlanetKey[];
    naturalEnemies: PlanetKey[];
    combustionOrb: number;
    digbalaHouse: number;
    karakatva: string;
    specialAspects: number[];
  }
> = {
  Sun: {
    name: 'Sun',
    sanskrit: 'Surya',
    abbr: 'Su',
    ownSigns: [4],
    exaltSign: 0,
    exaltDeg: 10,
    debilSign: 6,
    moolaSign: 4,
    moolaRange: [0, 20],
    naturalFriends: ['Moon', 'Mars', 'Jupiter'],
    naturalEnemies: ['Venus', 'Saturn'],
    combustionOrb: 0,
    digbalaHouse: 10,
    karakatva: 'Soul, vitality, authority, father, dharma',
    specialAspects: [],
  },
  Moon: {
    name: 'Moon',
    sanskrit: 'Chandra',
    abbr: 'Mo',
    ownSigns: [3],
    exaltSign: 1,
    exaltDeg: 3,
    debilSign: 7,
    moolaSign: 1,
    moolaRange: [3, 30],
    naturalFriends: ['Sun', 'Mercury'],
    naturalEnemies: [],
    combustionOrb: 12,
    digbalaHouse: 4,
    karakatva: 'Mind, emotion, mother, nourishment, receptivity',
    specialAspects: [],
  },
  Mars: {
    name: 'Mars',
    sanskrit: 'Mangala',
    abbr: 'Ma',
    ownSigns: [0, 7],
    exaltSign: 9,
    exaltDeg: 28,
    debilSign: 3,
    moolaSign: 0,
    moolaRange: [0, 12],
    naturalFriends: ['Sun', 'Moon', 'Jupiter'],
    naturalEnemies: ['Mercury'],
    combustionOrb: 17,
    digbalaHouse: 10,
    karakatva: 'Courage, energy, discipline, siblings, land',
    specialAspects: [4, 8],
  },
  Mercury: {
    name: 'Mercury',
    sanskrit: 'Budha',
    abbr: 'Me',
    ownSigns: [2, 5],
    exaltSign: 5,
    exaltDeg: 15,
    debilSign: 11,
    moolaSign: 5,
    moolaRange: [15, 20],
    naturalFriends: ['Sun', 'Venus'],
    naturalEnemies: ['Moon'],
    combustionOrb: 14,
    digbalaHouse: 1,
    karakatva: 'Intellect, speech, analysis, trade, learning',
    specialAspects: [],
  },
  Jupiter: {
    name: 'Jupiter',
    sanskrit: 'Guru',
    abbr: 'Ju',
    ownSigns: [8, 11],
    exaltSign: 3,
    exaltDeg: 5,
    debilSign: 9,
    moolaSign: 8,
    moolaRange: [0, 10],
    naturalFriends: ['Sun', 'Moon', 'Mars'],
    naturalEnemies: ['Mercury', 'Venus'],
    combustionOrb: 11,
    digbalaHouse: 1,
    karakatva: 'Wisdom, grace, children, teaching, expansion',
    specialAspects: [5, 9],
  },
  Venus: {
    name: 'Venus',
    sanskrit: 'Shukra',
    abbr: 'Ve',
    ownSigns: [1, 6],
    exaltSign: 11,
    exaltDeg: 27,
    debilSign: 5,
    moolaSign: 6,
    moolaRange: [0, 15],
    naturalFriends: ['Mercury', 'Saturn'],
    naturalEnemies: ['Sun', 'Moon'],
    combustionOrb: 10,
    digbalaHouse: 4,
    karakatva: 'Harmony, relationships, art, comfort, devotion',
    specialAspects: [],
  },
  Saturn: {
    name: 'Saturn',
    sanskrit: 'Shani',
    abbr: 'Sa',
    ownSigns: [9, 10],
    exaltSign: 6,
    exaltDeg: 20,
    debilSign: 0,
    moolaSign: 10,
    moolaRange: [0, 20],
    naturalFriends: ['Mercury', 'Venus'],
    naturalEnemies: ['Sun', 'Moon', 'Mars'],
    combustionOrb: 15,
    digbalaHouse: 7,
    karakatva: 'Karma, endurance, structure, duty, detachment',
    specialAspects: [3, 10],
  },
  Rahu: {
    name: 'Rahu',
    sanskrit: 'Rahu',
    abbr: 'Ra',
    ownSigns: [10],
    exaltSign: 1,
    exaltDeg: 20,
    debilSign: 7,
    moolaSign: 2,
    moolaRange: [0, 20],
    naturalFriends: ['Mercury', 'Venus', 'Saturn'],
    naturalEnemies: ['Sun', 'Moon', 'Mars'],
    combustionOrb: 0,
    digbalaHouse: 10,
    karakatva: 'North node, ambition, innovation, worldly pull',
    specialAspects: [5, 9],
  },
  Ketu: {
    name: 'Ketu',
    sanskrit: 'Ketu',
    abbr: 'Ke',
    ownSigns: [7],
    exaltSign: 7,
    exaltDeg: 20,
    debilSign: 1,
    moolaSign: 8,
    moolaRange: [0, 20],
    naturalFriends: ['Mars', 'Jupiter', 'Venus', 'Saturn'],
    naturalEnemies: ['Sun', 'Moon'],
    combustionOrb: 0,
    digbalaHouse: 12,
    karakatva: 'South node, liberation, intuition, past mastery',
    specialAspects: [5, 9],
  },
};

export const PLANET_ORDER: PlanetKey[] = [
  'Sun',
  'Moon',
  'Mars',
  'Mercury',
  'Jupiter',
  'Venus',
  'Saturn',
  'Rahu',
  'Ketu',
];

export const BHAVA_META: Array<{
  house: number;
  sanskrit: string;
  english: string;
  purushartha: 'Dharma' | 'Artha' | 'Kama' | 'Moksha';
  significations: string;
}> = [
  { house: 1, sanskrit: 'Tanu Bhava', english: 'Self & Vitality', purushartha: 'Dharma', significations: 'Identity, physical body, temperament, life path' },
  { house: 2, sanskrit: 'Dhana Bhava', english: 'Wealth & Speech', purushartha: 'Artha', significations: 'Accumulated resources, family lineage, voice, values' },
  { house: 3, sanskrit: 'Sahaja Bhava', english: 'Courage & Effort', purushartha: 'Kama', significations: 'Initiative, younger siblings, skills, short journeys' },
  { house: 4, sanskrit: 'Sukha Bhava', english: 'Home & Heart', purushartha: 'Moksha', significations: 'Inner peace, mother, dwelling, foundations, learning' },
  { house: 5, sanskrit: 'Putra Bhava', english: 'Wisdom & Creation', purushartha: 'Dharma', significations: 'Intellect, creativity, children, mantra, purva punya' },
  { house: 6, sanskrit: 'Ripu Bhava', english: 'Service & Resilience', purushartha: 'Artha', significations: 'Daily work, health routines, obstacles, competition' },
  { house: 7, sanskrit: 'Yuvati Bhava', english: 'Partnership', purushartha: 'Kama', significations: 'Marriage, alliances, public reflection, trade' },
  { house: 8, sanskrit: 'Randhra Bhava', english: 'Transformation', purushartha: 'Moksha', significations: 'Longevity, hidden knowledge, renewal, shared assets' },
  { house: 9, sanskrit: 'Dharma Bhava', english: 'Fortune & Higher Law', purushartha: 'Dharma', significations: 'Grace, guru, philosophy, long travel, righteousness' },
  { house: 10, sanskrit: 'Karma Bhava', english: 'Vocation & Action', purushartha: 'Artha', significations: 'Career, public contribution, honor, responsibility' },
  { house: 11, sanskrit: 'Labha Bhava', english: 'Gains & Community', purushartha: 'Kama', significations: 'Aspirations, networks, income, elder siblings' },
  { house: 12, sanskrit: 'Vyaya Bhava', english: 'Release & Solitude', purushartha: 'Moksha', significations: 'Liberation, contemplation, distant lands, rest' },
];

export const VARGA_META: Array<{
  key: VargaKey;
  title: string;
  sanskrit: string;
  division: number;
  focus: string;
}> = [
  { key: 'D1', title: 'Rashi', sanskrit: 'Janma Kundali', division: 1, focus: 'Physical constitution, overall life blueprint & core promise' },
  { key: 'D2', title: 'Hora', sanskrit: 'Hora', division: 2, focus: 'Wealth accumulation, sustenance & solar/lunar polarity' },
  { key: 'D3', title: 'Drekkana', sanskrit: 'Drekkana', division: 3, focus: 'Siblings, courage, initiative & vital drive' },
  { key: 'D4', title: 'Chaturthamsha', sanskrit: 'Chaturthamsha', division: 4, focus: 'Property, fortune, residence & inner contentment' },
  { key: 'D7', title: 'Saptamsha', sanskrit: 'Saptamsha', division: 7, focus: 'Children, lineage & creative fruitfulness' },
  { key: 'D9', title: 'Navamsha', sanskrit: 'Navamsha', division: 9, focus: 'Marriage, dharma, inner strength & later-life unfolding' },
  { key: 'D10', title: 'Dashamsha', sanskrit: 'Dashamsha', division: 10, focus: 'Career, vocation, leadership & social impact' },
  { key: 'D12', title: 'Dwadashamsha', sanskrit: 'Dwadashamsha', division: 12, focus: 'Parents, ancestry & inherited karmic roots' },
  { key: 'D16', title: 'Shodashamsha', sanskrit: 'Shodashamsha', division: 16, focus: 'Vehicles, comforts, pleasures & emotional ease' },
  { key: 'D20', title: 'Vimshamsha', sanskrit: 'Vimshamsha', division: 20, focus: 'Spiritual practice, devotion & upasana' },
  { key: 'D24', title: 'Chaturvimshamsha', sanskrit: 'Siddhamsha', division: 24, focus: 'Higher learning, scholarship & mastery of knowledge' },
  { key: 'D27', title: 'Saptavimshamsha', sanskrit: 'Bhamsha', division: 27, focus: 'Subtle strength, endurance & constitutional stamina' },
  { key: 'D30', title: 'Trimshamsha', sanskrit: 'Trimshamsha', division: 30, focus: 'Vulnerabilities, corrective lessons & trials' },
  { key: 'D40', title: 'Khavedamsha', sanskrit: 'Khavedamsha', division: 40, focus: 'Maternal lineage blessings & auspiciousness' },
  { key: 'D45', title: 'Akshavedamsha', sanskrit: 'Akshavedamsha', division: 45, focus: 'Paternal lineage, character & ethical refinement' },
  { key: 'D60', title: 'Shashtiamsha', sanskrit: 'Shashtiamsha', division: 60, focus: 'Finest karmic differentiation & root tendencies' },
];

export const TITHI_NAMES = [
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Purnima',
  'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
  'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
  'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi', 'Amavasya',
];

export const NITYA_YOGAS = [
  'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana',
  'Atiganda', 'Sukarma', 'Dhriti', 'Shula', 'Ganda',
  'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana', 'Vajra',
  'Siddhi', 'Vyatipata', 'Variyan', 'Parigha', 'Shiva',
  'Siddha', 'Sadhya', 'Shubha', 'Shukla', 'Brahma',
  'Indra', 'Vaidhriti',
];

export const KARANA_MOVABLE = [
  'Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti',
];

export const VARA_NAMES: Array<{ name: string; lord: PlanetKey; rahuKaalSlot: number }> = [
  { name: 'Ravivara (Sunday)', lord: 'Sun', rahuKaalSlot: 8 },
  { name: 'Somavara (Monday)', lord: 'Moon', rahuKaalSlot: 2 },
  { name: 'Mangalavara (Tuesday)', lord: 'Mars', rahuKaalSlot: 7 },
  { name: 'Budhavara (Wednesday)', lord: 'Mercury', rahuKaalSlot: 5 },
  { name: 'Guruvara (Thursday)', lord: 'Jupiter', rahuKaalSlot: 6 },
  { name: 'Shukravara (Friday)', lord: 'Venus', rahuKaalSlot: 4 },
  { name: 'Shanivara (Saturday)', lord: 'Saturn', rahuKaalSlot: 3 },
];
