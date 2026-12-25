import { AppPreferences, BirthProfile } from '../types/vedic';

const PROFILES_KEY = 'surya_patra_profiles_v1';
const ACTIVE_PROFILE_KEY = 'surya_patra_active_profile_v1';
const PREFS_KEY = 'surya_patra_prefs_v1';

export const DEFAULT_PROFILE: BirthProfile = {
  id: 'sample-varanasi-1992',
  name: 'Aarav Sharma (Sample)',
  birthDate: '1992-10-14',
  birthTime: '06:42',
  isTimeUnknown: false,
  placeName: 'Varanasi, Uttar Pradesh, India',
  latitude: 25.3176,
  longitude: 82.9739,
  timezoneId: 'Asia/Kolkata',
  utcOffsetMinutes: 330,
  nodeMode: 'mean',
  notes: 'Illustrative sample chart — edit Birth Details to generate any Kundali offline.',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export const DEFAULT_PREFERENCES: AppPreferences = {
  theme: 'dark',
  chartStyle: 'north',
  defaultNodeMode: 'mean',
  show3DLabels: true,
  showOrbitRings: true,
  autoRotate: false,
  visibleCategories: {
    bhava: true,
    graha: true,
    yoga: true,
    dosha: true,
    domain: true,
    event: true,
  },
};

export function loadProfiles(): BirthProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return [DEFAULT_PROFILE];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return [DEFAULT_PROFILE];
    return parsed;
  } catch {
    return [DEFAULT_PROFILE];
  }
}

export function saveProfiles(profiles: BirthProfile[]): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadActiveProfileId(): string {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY) || DEFAULT_PROFILE.id;
  } catch {
    return DEFAULT_PROFILE.id;
  }
}

export function saveActiveProfileId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadPreferences(): AppPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PREFERENCES,
      ...parsed,
      visibleCategories: {
        ...DEFAULT_PREFERENCES.visibleCategories,
        ...(parsed?.visibleCategories || {}),
      },
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: AppPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function exportBackupJson(profiles: BirthProfile[], prefs: AppPreferences): string {
  return JSON.stringify(
    {
      application: 'Surya-Patra',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      preferences: prefs,
      profiles,
    },
    null,
    2,
  );
}

export function parseBackupJson(jsonText: string): {
  profiles: BirthProfile[];
  preferences?: Partial<AppPreferences>;
} {
  const data = JSON.parse(jsonText);
  if (!data || !Array.isArray(data.profiles)) {
    throw new Error('Invalid backup format: expected a profiles array.');
  }
  const validProfiles: BirthProfile[] = data.profiles
    .filter((p: unknown): p is BirthProfile => {
      if (!p || typeof p !== 'object') return false;
      const obj = p as Record<string, unknown>;
      return (
        typeof obj.id === 'string' &&
        typeof obj.name === 'string' &&
        typeof obj.birthDate === 'string' &&
        typeof obj.latitude === 'number' &&
        typeof obj.longitude === 'number'
      );
    })
    .map((p: BirthProfile) => ({
      ...p,
      birthTime: p.birthTime || '12:00',
      isTimeUnknown: Boolean(p.isTimeUnknown),
      placeName: p.placeName || 'Unknown Location',
      timezoneId: p.timezoneId || 'UTC',
      utcOffsetMinutes: typeof p.utcOffsetMinutes === 'number' ? p.utcOffsetMinutes : 0,
      nodeMode: p.nodeMode === 'true' ? 'true' : 'mean',
      createdAt: p.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
  if (validProfiles.length === 0) {
    throw new Error('Backup contains no valid birth profiles.');
  }
  return {
    profiles: validProfiles,
    preferences: data.preferences,
  };
}
