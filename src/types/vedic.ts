export type NodeMode = 'true' | 'mean';
export type ThemeMode = 'dark' | 'light';
export type ChartStyle = 'north' | 'south';

export type NavSection =
  | 'overview'
  | 'planets'
  | 'bhava'
  | 'panchang'
  | 'vargas'
  | 'dasha'
  | 'yogas'
  | 'ashtakavarga'
  | 'transits'
  | 'matching'
  | 'reports'
  | 'settings';

export type CosmosNodeCategory =
  | 'bhava'
  | 'graha'
  | 'yoga'
  | 'dosha'
  | 'domain'
  | 'event';

export type VargaKey =
  | 'D1'
  | 'D2'
  | 'D3'
  | 'D4'
  | 'D7'
  | 'D9'
  | 'D10'
  | 'D12'
  | 'D16'
  | 'D20'
  | 'D24'
  | 'D27'
  | 'D30'
  | 'D40'
  | 'D45'
  | 'D60';

export type PlanetKey =
  | 'Sun'
  | 'Moon'
  | 'Mars'
  | 'Mercury'
  | 'Jupiter'
  | 'Venus'
  | 'Saturn'
  | 'Rahu'
  | 'Ketu';

export type BodyKey = 'Asc' | PlanetKey;

export interface BirthProfile {
  id: string;
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:mm
  isTimeUnknown: boolean;
  placeName: string;
  latitude: number;
  longitude: number;
  timezoneId: string;
  utcOffsetMinutes: number;
  nodeMode: NodeMode;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RashiPosition {
  longitude: number; // 0..360 sidereal
  rashiIndex: number; // 0..11 (0 = Mesha/Aries)
  rashiName: string;
  rashiSanskrit: string;
  rashiLord: PlanetKey;
  degreeInSign: number; // 0..30
  dms: string;
  nakshatraIndex: number; // 0..26
  nakshatraName: string;
  nakshatraLord: PlanetKey;
  pada: number; // 1..4
}

export type DignityStatus =
  | 'Exalted'
  | 'Moolatrikona'
  | 'Own Sign'
  | 'Friendly'
  | 'Neutral'
  | 'Enemy'
  | 'Debilitated';

export interface PlanetPosition extends RashiPosition {
  key: PlanetKey;
  name: string;
  sanskrit: string;
  abbr: string;
  speed: number; // deg/day
  isRetrograde: boolean;
  isCombust: boolean;
  houseWholeSign: number; // 1..12
  houseBhavaChalit: number; // 1..12
  dignity: DignityStatus;
  aspectsHouses: number[]; // house numbers aspected
  aspectsPlanets: PlanetKey[];
  aspectedBy: PlanetKey[];
  strengthIndex: number; // 0..100 normalized classical composite
  strengthBreakdown: {
    dignity: number;
    directional: number;
    motional: number;
    temporal: number;
  };
  karakatva: string;
}

export interface BhavaInfo {
  house: number; // 1..12
  sanskrit: string;
  english: string;
  purushartha: 'Dharma' | 'Artha' | 'Kama' | 'Moksha';
  rashiIndex: number;
  rashiName: string;
  rashiLord: PlanetKey;
  cuspStart: number;
  cuspMid: number;
  cuspEnd: number;
  occupantsWholeSign: PlanetKey[];
  occupantsChalit: PlanetKey[];
  aspectedBy: PlanetKey[];
  significations: string;
}

export interface PanchangData {
  vara: string;
  varaLord: PlanetKey;
  tithiNumber: number; // 1..30
  tithiName: string;
  paksha: 'Shukla Paksha' | 'Krishna Paksha';
  tithiPercentElapsed: number;
  nakshatraName: string;
  nakshatraLord: PlanetKey;
  nakshatraPada: number;
  nakshatraPercentElapsed: number;
  yogaName: string;
  yogaNumber: number;
  karanaName: string;
  sunriseLocal: string;
  sunsetLocal: string;
  dayDurationHours: number;
  rahuKaal: string;
  abhijitMuhurta: string;
}

export interface VargaChartData {
  key: VargaKey;
  title: string;
  sanskrit: string;
  division: number;
  focus: string;
  ascendantSign: number; // 0..11
  positions: Record<PlanetKey, number>; // 0..11 rashiIndex
  housePlanets: Record<number, BodyKey[]>; // 1..12 -> bodies in that house (whole sign from varga Asc)
}

export interface Pratyantardasha {
  lord: PlanetKey;
  start: string; // ISO
  end: string; // ISO
  isActive: boolean;
}

export interface Antardasha {
  lord: PlanetKey;
  start: string;
  end: string;
  isActive: boolean;
  pratyantardashas: Pratyantardasha[];
}

export interface Mahadasha {
  lord: PlanetKey;
  start: string;
  end: string;
  years: number;
  isActive: boolean;
  antardashas: Antardasha[];
}

export interface VimshottariData {
  janmaNakshatra: string;
  janmaNakshatraLord: PlanetKey;
  balanceYearsAtBirth: number;
  balanceSummary: string;
  mahadashas: Mahadasha[];
  activeMahadasha?: PlanetKey;
  activeAntardasha?: PlanetKey;
  activePratyantardasha?: PlanetKey;
}

export interface YogaOrDoshaItem {
  id: string;
  name: string;
  sanskrit: string;
  category: 'yoga' | 'dosha';
  strength: 'Strong' | 'Moderate' | 'Mild';
  involvedPlanets: PlanetKey[];
  involvedHouses: number[];
  summary: string;
  classicalNote: string;
}

export interface DomainMapping {
  id: string;
  name: string;
  sanskrit: string;
  houses: number[];
  keyPlanets: PlanetKey[];
  summary: string;
}

export interface VedicChartResult {
  profile: BirthProfile;
  julianDayUtc: number;
  ayanamshaDegrees: number;
  ayanamshaLabel: string;
  engineLabel: string;
  mcLongitude: number;
  ascendant: RashiPosition;
  planets: PlanetPosition[];
  bhavas: BhavaInfo[];
  panchang: PanchangData;
  vargas: Record<VargaKey, VargaChartData>;
  vimshottari: VimshottariData;
  yogasAndDoshas: YogaOrDoshaItem[];
  domains: DomainMapping[];
}

export interface CosmosNode {
  id: string;
  label: string;
  sublabel: string;
  category: CosmosNodeCategory;
  position: [number, number, number];
  size: number;
  summary: string;
  details: Array<{ label: string; value: string }>;
  jumpSection?: NavSection;
  metaKey?: string;
}

export interface CosmosEdge {
  id: string;
  from: string;
  to: string;
  kind: 'occupancy' | 'lordship' | 'aspect' | 'yoga' | 'dosha' | 'domain' | 'dasha';
  label: string;
  strength: number;
}

export interface CosmosGraphData {
  nodes: CosmosNode[];
  edges: CosmosEdge[];
}

export interface ReportConfig {
  includeOverview: boolean;
  includePlanets: boolean;
  includeBhavaChalit: boolean;
  includePanchang: boolean;
  includeVargas: boolean;
  selectedVargas: VargaKey[];
  includeDasha: boolean;
  includeYogas: boolean;
  includeAshtakavarga?: boolean;
  chartStyle: ChartStyle;
  reportSubtitle: string;
}

export interface AppPreferences {
  theme: ThemeMode;
  chartStyle: ChartStyle;
  defaultNodeMode: NodeMode;
  show3DLabels: boolean;
  showOrbitRings: boolean;
  autoRotate: boolean;
  visibleCategories: Record<CosmosNodeCategory, boolean>;
}
