import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  Compass,
  FileText,
  Grid,
  Heart,
  History,
  Lock,
  Moon,
  Sun,
} from 'lucide-react';
import { BirthProfile, ChartStyle, NavSection, ThemeMode, VedicChartResult } from '../types/vedic';
import { VARGA_META } from '../engine/constants';
import { OFFLINE_CITIES } from '../data/cities';
import { KundaliChart } from './SouthIndianChart';
import { PWAInstallButton } from './PWAInstallButton';

interface WebsiteLandingProps {
  chart: VedicChartResult;
  theme: ThemeMode;
  chartStyle: ChartStyle;
  onChangeChartStyle: (style: ChartStyle) => void;
  onToggleTheme: () => void;
  onOpenStudio: (section?: NavSection | null, focusNodeId?: string) => void;
  onOpenBirthDetails: () => void;
  onQuickGenerate: (profile: BirthProfile) => void;
  isSignedIn?: boolean;
  onSignIn?: () => void;
}

export const WebsiteLanding: React.FC<WebsiteLandingProps> = ({
  chart,
  theme,
  chartStyle,
  onChangeChartStyle,
  onToggleTheme,
  onOpenStudio,
  onOpenBirthDetails,
  onQuickGenerate,
  isSignedIn,
  onSignIn,
}) => {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('1995-05-15');
  const [birthTime, setBirthTime] = useState('08:30');
  const [cityIdx, setCityIdx] = useState(0);

  const retroMap = React.useMemo(
    () => Object.fromEntries(chart.planets.map((p) => [p.key, p.isRetrograde])),
    [chart.planets],
  );
  const yogasCount = chart.yogasAndDoshas.filter((y) => y.category === 'yoga').length;

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const city = OFFLINE_CITIES[cityIdx] || OFFLINE_CITIES[0];
    const now = new Date().toISOString();
    const profile: BirthProfile = {
      id: `kundali-${Date.now()}`,
      name: name.trim() || 'My Kundali',
      birthDate: birthDate || '1995-05-15',
      birthTime: birthTime || '08:30',
      isTimeUnknown: false,
      placeName: `${city.name}, ${city.region}, ${city.country}`,
      latitude: city.latitude,
      longitude: city.longitude,
      timezoneId: city.timezoneId,
      utcOffsetMinutes: city.utcOffsetMinutes,
      nodeMode: chart.profile.nodeMode,
      createdAt: now,
      updatedAt: now,
    };
    onQuickGenerate(profile);
  };

  return (
    <div className="no-print min-h-screen w-full cosmic-backdrop text-[var(--text-primary)]">
      {/* Clean 3-Zone Website Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface-glass-strong)]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-serif-classical text-xl font-medium tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            Surya-Patra
          </a>

          <nav
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--text-secondary)]"
            aria-label="Primary Website Navigation"
          >
            <a href="#features" className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#reports" className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0">
              Reports
            </a>
            <a href="#methodology" className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0">
              Methodology
            </a>
            <a href="#privacy" className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0">
              Privacy
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenStudio(null)}
              className="rounded-full bg-[var(--accent)] text-[var(--accent-ink)] px-5 py-2 text-xs font-semibold hover:opacity-92 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Studio
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="max-w-6xl mx-auto px-6 pt-10 pb-16 lg:pt-16 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-medium text-[var(--text-secondary)] tracking-wide">
              Free Vedic Kundali · North & South Indian · Offline-Ready
            </p>
            <h1
              className="font-serif-classical text-[clamp(2.25rem,4.4vw,3.9rem)] font-medium leading-[1.08] tracking-tight text-[var(--text-primary)]"
              style={{ textWrap: 'balance' }}
            >
              Generate your Vedic Kundali in seconds.
            </h1>

            {/* Instant Inline Birth Details Generator */}
            <form
              onSubmit={handleQuickSubmit}
              className="glass-panel rounded-2xl p-5 space-y-3.5 max-w-2xl"
              aria-label="Instant Birth Chart Generator"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs">
                  <span className="text-[var(--text-muted)] font-medium">Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Rao"
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-[var(--text-muted)] font-medium">Birth City</span>
                  <select
                    value={cityIdx}
                    onChange={(e) => setCityIdx(Number(e.target.value))}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
                  >
                    {OFFLINE_CITIES.map((city, idx) => (
                      <option key={`${city.name}-${city.country}`} value={idx}>
                        {city.name}, {city.country}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-[var(--text-muted)] font-medium">Date of Birth</span>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] tabular-nums"
                  />
                </label>
                <label className="block space-y-1 text-xs">
                  <span className="text-[var(--text-muted)] font-medium">Time of Birth</span>
                  <input
                    type="time"
                    required
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)] tabular-nums"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="rounded-full bg-[var(--accent)] text-[var(--accent-ink)] px-6 py-2.5 text-sm font-semibold hover:opacity-92 flex items-center gap-2 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  Generate Kundali
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenBirthDetails}
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Custom City / Coordinates
                </button>
                <PWAInstallButton />
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs text-[var(--text-muted)]">
              <span>16 Shodashavarga</span>
              <span aria-hidden="true">·</span>
              <span>Ashtakavarga & Sade Sati</span>
              <span aria-hidden="true">·</span>
              <span>Live Gochar Transits</span>
              <span aria-hidden="true">·</span>
              <span>36-Point Gun Milan</span>
              {!isSignedIn && onSignIn && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Sign in to sync across devices
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Live Preview · D1 Rashi</p>
                  <h2 className="font-serif-classical text-lg font-medium mt-0.5">
                    {chart.profile.name}
                  </h2>
                </div>
                <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5 text-[11px]">
                  {(['north', 'south'] as ChartStyle[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onChangeChartStyle(s)}
                      className={`rounded-full px-2.5 py-1 font-medium cursor-pointer ${
                        chartStyle === s
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {s === 'north' ? 'North' : 'South'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-w-[330px] mx-auto">
                <KundaliChart
                  style={chartStyle}
                  chart={chart.vargas.D1}
                  retrogradeMap={retroMap}
                  onSelectHouse={(h) => onOpenStudio(null, `bhava-${h}`)}
                />
              </div>

              <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
                <span>
                  {chart.ascendant.rashiName} Lagna · {chart.panchang.nakshatraName} · {yogasCount} Yogas
                </span>
                <button
                  type="button"
                  onClick={() => onOpenStudio('overview')}
                  className="text-[var(--accent)] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Open full chart
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section id="features" className="border-t border-[var(--border-hairline)] py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-serif-classical text-3xl sm:text-4xl font-medium">
              Complete Vedic tools in one calm workspace.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Designed for students, practitioners, and families who want scholarly depth without ads, popups, or cloud tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="space-y-3 border-t border-[var(--border-strong)] pt-5">
              <Compass className="w-5 h-5 text-[var(--node-bhava)]" />
              <h3 className="font-serif-classical text-xl font-medium">3D Cosmic Constellation</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Inspect how the 12 Bhāvas, 9 Grahas, Yogas, Doshas, Purushartha domains, and Dasha periods link together in an interactive orbital graph.
              </p>
              <button
                type="button"
                onClick={() => onOpenStudio(null)}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Launch 3D view
              </button>
            </div>

            <div className="space-y-3 border-t border-[var(--border-strong)] pt-5">
              <Grid className="w-5 h-5 text-[var(--node-graha)]" />
              <h3 className="font-serif-classical text-xl font-medium">16 Shodashavarga Charts</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Exact Parashari divisional charts (D1–D60) rendered in both North Indian Diamond and South Indian Square layouts with crisp vector clarity.
              </p>
              <button
                type="button"
                onClick={() => onOpenStudio('vargas')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Browse all 16 charts
              </button>
            </div>

            <div className="space-y-3 border-t border-[var(--border-strong)] pt-5">
              <Activity className="w-5 h-5 text-[var(--node-yoga)]" />
              <h3 className="font-serif-classical text-xl font-medium">Ashtakavarga & Transits</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Full Bhinna and Sarvashtakavarga (337 bindus), Sade Sati & Dhaiya timeline checks, and live Gochar planetary transits overlaid on your natal chart.
              </p>
              <button
                type="button"
                onClick={() => onOpenStudio('ashtakavarga')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Explore Ashtakavarga
              </button>
            </div>

            <div className="space-y-3 border-t border-[var(--border-strong)] pt-5">
              <Heart className="w-5 h-5 text-[var(--node-dosha)]" />
              <h3 className="font-serif-classical text-xl font-medium">Kundali Matching (Gun Milan)</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Compare two charts using 36-point Ashtakoota scoring across Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, and Nadi plus Manglik cross-checks.
              </p>
              <button
                type="button"
                onClick={() => onOpenStudio('matching')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Open Kundali Matching
              </button>
            </div>

            <div className="space-y-3 border-t border-[var(--border-strong)] pt-5">
              <History className="w-5 h-5 text-[var(--node-graha)]" />
              <h3 className="font-serif-classical text-xl font-medium">Vimshottari & Panchang</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Three-level expandable Dasha hierarchy (Mahadasha, Antardasha, Pratyantardasha) paired with Tithi, Vara, Nakshatra, Yoga, Karana, and Rahu Kaal.
              </p>
              <button
                type="button"
                onClick={() => onOpenStudio('dasha')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Open Dasha timeline
              </button>
            </div>

            <div className="space-y-3 border-t border-[var(--border-strong)] pt-5">
              <FileText className="w-5 h-5 text-[var(--node-domain)]" />
              <h3 className="font-serif-classical text-xl font-medium">Printable A4 Reports</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Choose North or South Indian chart style, toggle sections including Ashtakavarga and divisional charts, and export high-contrast light-mode A4 PDFs.
              </p>
              <button
                type="button"
                onClick={() => onOpenStudio('reports')}
                className="text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                Configure A4 report
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Shodashavarga Reference Strip */}
      <section id="reports" className="border-t border-[var(--border-hairline)] py-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-serif-classical text-3xl font-medium">
              Built for printing, archiving, and offline reading.
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Whether you view Surya-Patra in Dark Obsidian or Light Parchment, your printable report switches automatically to crisp high-contrast light mode on A4 paper with vector diamond charts that stay sharp at any zoom level.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onOpenStudio('reports')}
                className="rounded-full bg-[var(--accent)] text-[var(--accent-ink)] px-5 py-2.5 text-xs font-semibold hover:opacity-92 cursor-pointer"
              >
                Preview A4 Report
              </button>
              <button
                type="button"
                onClick={() => onOpenStudio('settings')}
                className="rounded-full border border-[var(--border-strong)] px-5 py-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
              >
                Manage Saved Kundalis
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {VARGA_META.map((vm) => (
              <button
                key={vm.key}
                type="button"
                onClick={() => onOpenStudio('vargas')}
                className="text-left rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 hover:border-[var(--accent)] transition-colors cursor-pointer"
              >
                <p className="font-semibold text-[var(--accent)]">{vm.key}</p>
                <p className="text-[var(--text-primary)] mt-0.5">{vm.title}</p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">{vm.sanskrit}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Methodology & Cross-Platform Notes */}
      <section id="methodology" className="border-t border-[var(--border-hairline)] py-20">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-3">
            <h2 className="font-serif-classical text-2xl font-medium">Calculation Methodology</h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              This website computes sidereal planetary longitudes directly inside your browser using a self-contained TypeScript ephemeris implementing Lahiri (Chitrapaksha) ayanamsha, Meeus solar and lunar equations, Keplerian planetary orbits with primary perturbation terms, True or Mean lunar nodes, Whole Sign and Sripati Bhava Chalit cusps, and NOAA sunrise/sunset windows.
            </p>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              The data contract is modularized to pair cleanly with a local Python / FastAPI / Swiss Ephemeris service for upcoming desktop (Tauri 2) and mobile (Flutter) builds while preserving Swiss Ephemeris AGPL-3.0-or-later license notices.
            </p>
          </div>

          <div id="privacy" className="space-y-3 scroll-mt-24">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[var(--node-yoga)]" />
              <h2 className="font-serif-classical text-2xl font-medium">Privacy Policy</h2>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              You can generate and save charts completely privately on your own device without creating an account. If you voluntarily choose Google Sign-In in Settings, your saved Kundali profiles and display preferences are synced privately to your own account so you can access them across devices.
            </p>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              <strong>No Ads or Analytics Tracking:</strong> Only if you press &ldquo;Lookup Online&rdquo; inside the Birth Details dialog will a city search query be sent to OpenStreetMap&apos;s Nominatim geocoder. Offline city presets and manual coordinates require zero network requests.
            </p>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-[var(--border-hairline)] py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="font-serif-classical text-sm text-[var(--text-primary)]">Surya-Patra</span>
            <a href="#features" className="hover:text-[var(--text-primary)]">Features</a>
            <a href="#reports" className="hover:text-[var(--text-primary)]">Reports</a>
            <a href="#methodology" className="hover:text-[var(--text-primary)]">Methodology</a>
            <a href="#privacy" className="hover:text-[var(--text-primary)]">Privacy</a>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleTheme}
              className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {theme === 'dark' ? 'Light Parchment' : 'Dark Obsidian'}
            </button>
            <span>© {new Date().getFullYear()} Surya-Patra</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
