import React, { useMemo, useState } from 'react';
import { Globe, MapPin, Plus, Save, Search, X } from 'lucide-react';
import { COMMON_TIMEZONES, OFFLINE_CITIES, formatUtcOffset } from '../data/cities';
import { BirthProfile, NodeMode } from '../types/vedic';

interface BirthDetailsDrawerProps {
  open: boolean;
  initialProfile: BirthProfile;
  onClose: () => void;
  onApplyProfile: (profile: BirthProfile, saveAsNew: boolean) => void;
}

export const BirthDetailsDrawer: React.FC<BirthDetailsDrawerProps> = ({
  open,
  initialProfile,
  onClose,
  onApplyProfile,
}) => {
  const [name, setName] = useState(initialProfile.name);
  const [birthDate, setBirthDate] = useState(initialProfile.birthDate);
  const [birthTime, setBirthTime] = useState(initialProfile.birthTime);
  const [isTimeUnknown, setIsTimeUnknown] = useState(initialProfile.isTimeUnknown);
  const [placeName, setPlaceName] = useState(initialProfile.placeName);
  const [latitude, setLatitude] = useState(String(initialProfile.latitude));
  const [longitude, setLongitude] = useState(String(initialProfile.longitude));
  const [timezoneId, setTimezoneId] = useState(initialProfile.timezoneId);
  const [utcOffsetMinutes, setUtcOffsetMinutes] = useState(initialProfile.utcOffsetMinutes);
  const [nodeMode, setNodeMode] = useState<NodeMode>(initialProfile.nodeMode);
  const [notes, setNotes] = useState(initialProfile.notes || '');

  const [cityQuery, setCityQuery] = useState('');
  const [geocoding, setGeocoding] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync form when reopening with a different profile
  React.useEffect(() => {
    if (!open) return;
    setName(initialProfile.name);
    setBirthDate(initialProfile.birthDate);
    setBirthTime(initialProfile.birthTime);
    setIsTimeUnknown(initialProfile.isTimeUnknown);
    setPlaceName(initialProfile.placeName);
    setLatitude(String(initialProfile.latitude));
    setLongitude(String(initialProfile.longitude));
    setTimezoneId(initialProfile.timezoneId);
    setUtcOffsetMinutes(initialProfile.utcOffsetMinutes);
    setNodeMode(initialProfile.nodeMode);
    setNotes(initialProfile.notes || '');
    setCityQuery('');
    setGeoError(null);
    setValidationError(null);
  }, [open, initialProfile]);

  const matchingCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return OFFLINE_CITIES.slice(0, 6);
    return OFFLINE_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [cityQuery]);

  const handleSelectOfflineCity = (city: (typeof OFFLINE_CITIES)[number]) => {
    setPlaceName(`${city.name}, ${city.region}, ${city.country}`);
    setLatitude(String(city.latitude));
    setLongitude(String(city.longitude));
    setTimezoneId(city.timezoneId);
    setUtcOffsetMinutes(city.utcOffsetMinutes);
    setCityQuery('');
    setGeoError(null);
  };

  const handleOnlineSearch = async () => {
    const q = cityQuery.trim();
    if (!q) return;
    setGeocoding(true);
    setGeoError(null);
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`,
      );
      if (!resp.ok) throw new Error('Geocoding service unavailable');
      const data = await resp.json();
      if (!Array.isArray(data) || data.length === 0) {
        setGeoError('No matching place found online. Enter coordinates manually below.');
      } else {
        const hit = data[0];
        setPlaceName(hit.display_name?.split(',').slice(0, 3).join(', ') || q);
        setLatitude(Number(hit.lat).toFixed(4));
        setLongitude(Number(hit.lon).toFixed(4));
        setTimezoneId('Manual');
      }
    } catch {
      setGeoError('Offline or blocked. Choose a city preset or enter coordinates manually.');
    } finally {
      setGeocoding(false);
    }
  };

  const handleTimezoneChange = (tzId: string) => {
    setTimezoneId(tzId);
    const match = COMMON_TIMEZONES.find((t) => t.id === tzId);
    if (match && tzId !== 'Manual') {
      setUtcOffsetMinutes(match.offsetMinutes);
    }
  };

  const handleSubmit = (saveAsNew: boolean) => {
    const lat = Number(latitude);
    const lon = Number(longitude);
    if (!name.trim()) {
      setValidationError('Please enter a name for this Kundali.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      setValidationError('Please enter a valid date (YYYY-MM-DD).');
      return;
    }
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      setValidationError('Latitude must be between -90 and 90.');
      return;
    }
    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      setValidationError('Longitude must be between -180 and 180.');
      return;
    }
    setValidationError(null);
    const now = new Date().toISOString();
    const nextProfile: BirthProfile = {
      id: saveAsNew ? `kundali-${Date.now()}` : initialProfile.id,
      name: name.trim(),
      birthDate,
      birthTime: isTimeUnknown ? '12:00' : birthTime || '12:00',
      isTimeUnknown,
      placeName: placeName.trim() || `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
      latitude: lat,
      longitude: lon,
      timezoneId,
      utcOffsetMinutes,
      nodeMode,
      notes: notes.trim() || undefined,
      createdAt: saveAsNew ? now : initialProfile.createdAt,
      updatedAt: now,
    };
    onApplyProfile(nextProfile, saveAsNew);
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Birth Details"
      onClick={onClose}
    >
      <div
        className="glass-panel-strong w-full max-w-2xl max-h-[90vh] overflow-y-auto subtle-scroll rounded-2xl p-6 text-[var(--text-primary)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="font-serif-classical text-2xl font-medium">Birth Details</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Calculated locally offline — your birth details never leave this device unless you opt to search online.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            aria-label="Close Birth Details"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Name & Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Optional Note</span>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Family, chart note, etc."
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          {/* Date, Time & Unknown Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Date of Birth</span>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Exact Time (24h)</span>
              <input
                type="time"
                value={birthTime}
                disabled={isTimeUnknown}
                onChange={(e) => setBirthTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 text-sm tabular-nums text-[var(--text-primary)] disabled:opacity-45 focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="flex items-center gap-2.5 pb-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isTimeUnknown}
                onChange={(e) => setIsTimeUnknown(e.target.checked)}
                className="accent-[var(--accent)] w-4 h-4 rounded"
              />
              <span className="text-xs text-[var(--text-secondary)]">Birth time unknown (use 12:00)</span>
            </label>
          </div>

          {/* Birthplace Offline Search + Optional Online Lookup */}
          <div className="pt-2 border-t border-[var(--border-hairline)]">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-[var(--text-secondary)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent)]" />
                Birthplace Search (Offline Presets + Optional Online Geocoding)
              </span>
            </div>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="Search city (Varanasi, Mumbai, London, New York...)"
                  className="w-full rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <button
                type="button"
                onClick={handleOnlineSearch}
                disabled={geocoding || !cityQuery.trim()}
                className="rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] disabled:opacity-45 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                title="Optional online OpenStreetMap Nominatim lookup"
              >
                <Globe className="w-3.5 h-3.5" />
                {geocoding ? 'Searching…' : 'Lookup Online'}
              </button>
            </div>
            {geoError && <p className="mt-1.5 text-xs text-[var(--node-dosha)]">{geoError}</p>}

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {matchingCities.map((city) => (
                <button
                  key={`${city.name}-${city.country}`}
                  type="button"
                  onClick={() => handleSelectOfflineCity(city)}
                  className="rounded-full border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {city.name}, {city.country}
                </button>
              ))}
            </div>
          </div>

          {/* Place Label, Lat, Lon */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <label className="sm:col-span-2 block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Place Label</span>
              <input
                type="text"
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Latitude (°N+)</span>
              <input
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Longitude (°E+)</span>
              <input
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          {/* Timezone & Manual Offset + Rahu/Ketu Node Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <label className="sm:col-span-2 block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Timezone ({formatUtcOffset(utcOffsetMinutes)})
              </span>
              <select
                value={timezoneId}
                onChange={(e) => handleTimezoneChange(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              >
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz.id} value={tz.id}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[var(--text-secondary)]">UTC Offset (min)</span>
              <input
                type="number"
                step="15"
                value={utcOffsetMinutes}
                onChange={(e) => {
                  setTimezoneId('Manual');
                  setUtcOffsetMinutes(Number(e.target.value) || 0);
                }}
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs tabular-nums text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Rahu–Ketu Node:</span>
              <div className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5">
                {(['mean', 'true'] as NodeMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setNodeMode(mode)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      nodeMode === mode
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mode === 'mean' ? 'Mean Node' : 'True Node'}
                  </button>
                ))}
              </div>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">Ayanamsha: Lahiri (Chitrapaksha)</span>
          </div>

          {validationError && (
            <p className="text-xs text-[var(--node-dosha)] font-medium">{validationError}</p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              className="rounded-full border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Save as New
            </button>
            <button
              type="button"
              onClick={() => handleSubmit(false)}
              className="rounded-full bg-[var(--accent)] text-[var(--accent-ink)] px-5 py-2 text-xs font-semibold hover:opacity-92 flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Generate Kundali
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
