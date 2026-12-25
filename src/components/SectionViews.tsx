import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Cloud,
  Compass,
  Copy,
  Download,
  Edit3,
  Grid,
  LogOut,
  Maximize2,
  Moon,
  RefreshCw,
  Search,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  AppPreferences,
  BirthProfile,
  ChartStyle,
  CosmosNodeCategory,
  NavSection,
  PlanetKey,
  VargaKey,
  VedicChartResult,
} from '../types/vedic';
import { PLANET_ORDER, RASHIS, VARGA_META } from '../engine/constants';
import { LAGNA_READING, getPlanetClassicalReading } from '../engine/interpretations';
import { formatUtcOffset } from '../data/cities';
import { KundaliChart } from './SouthIndianChart';
import { exportVargaChartToPng } from '../utils/exportChartPng';
import { exportBackupJson, parseBackupJson } from '../services/storage';

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

interface JumpProps {
  onFocusCosmosNode: (nodeId: string) => void;
  onNavigate?: (section: NavSection) => void;
}

export const OverviewSection: React.FC<
  {
    chart: VedicChartResult;
    chartStyle: ChartStyle;
    onChangeChartStyle: (style: ChartStyle) => void;
  } & JumpProps
> = ({ chart, chartStyle, onChangeChartStyle, onFocusCosmosNode, onNavigate }) => {
  const retroMap = useMemo(
    () => Object.fromEntries(chart.planets.map((p) => [p.key, p.isRetrograde])),
    [chart.planets],
  );
  const moon = chart.planets.find((p) => p.key === 'Moon')!;
  const sun = chart.planets.find((p) => p.key === 'Sun')!;
  const yogasCount = chart.yogasAndDoshas.filter((y) => y.category === 'yoga').length;
  const doshasCount = chart.yogasAndDoshas.filter((y) => y.category === 'dosha').length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Interactive D1 Chart (North / South Switcher) */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-serif-classical text-xl font-medium">D1 · Rashi Chart</h3>
            <p className="text-xs text-[var(--text-secondary)]">
              {chartStyle === 'north' ? 'North Indian Diamond' : 'South Indian Square'} · Tap any house for 3D view
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5 text-[11px]">
              {(['north', 'south'] as ChartStyle[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeChartStyle(s)}
                  className={`rounded-full px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                    chartStyle === s
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {s === 'north' ? 'North' : 'South'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => exportVargaChartToPng(chart.vargas.D1, chart.profile.name, retroMap)}
              className="rounded-full border border-[var(--border-hairline)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Export North Indian D1 PNG"
            >
              <Download className="w-3 h-3" />
              PNG
            </button>
          </div>
        </div>
        <div className="max-w-[380px] mx-auto lg:mx-0">
          <KundaliChart
            style={chartStyle}
            chart={chart.vargas.D1}
            retrogradeMap={retroMap}
            onSelectHouse={(h) => onFocusCosmosNode(`bhava-${h}`)}
          />
        </div>
      </div>

      {/* Right: Key Chart Pillars */}
      <div className="lg:col-span-7 space-y-5">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3">
          <p className="text-[11px] text-[var(--text-muted)]">Classical Lagna Overview</p>
          <p className="font-serif-classical text-sm text-[var(--text-primary)] leading-relaxed mt-1">
            {LAGNA_READING[chart.ascendant.rashiIndex]}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-b border-[var(--border-hairline)] pb-5">
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Lagna (Ascendant)</p>
            <p className="font-serif-classical text-lg font-medium mt-0.5 text-[var(--node-bhava)]">
              {chart.ascendant.rashiName}
            </p>
            <p className="text-xs text-[var(--text-secondary)] tabular-nums">
              {chart.ascendant.dms} · {chart.ascendant.nakshatraName}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Janma Rashi (Moon)</p>
            <p className="font-serif-classical text-lg font-medium mt-0.5 text-[var(--node-graha)]">
              {moon.rashiName}
            </p>
            <p className="text-xs text-[var(--text-secondary)] tabular-nums">
              {moon.nakshatraName} · Pada {moon.pada}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Surya Rashi (Sun)</p>
            <p className="font-serif-classical text-lg font-medium mt-0.5">
              {sun.rashiName}
            </p>
            <p className="text-xs text-[var(--text-secondary)] tabular-nums">
              {sun.dms} · House {sun.houseWholeSign}
            </p>
          </div>
        </div>

        {/* Active Vimshottari */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Unfolding Vimshottari Period</p>
            <p className="text-base font-medium mt-0.5 text-[var(--text-primary)]">
              {chart.vimshottari.activeMahadasha || '—'}
              <span className="text-[var(--text-muted)] mx-1.5">/</span>
              {chart.vimshottari.activeAntardasha || '—'}
              <span className="text-[var(--text-muted)] mx-1.5">/</span>
              {chart.vimshottari.activePratyantardasha || '—'}
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {chart.vimshottari.balanceSummary}
            </p>
          </div>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('dasha')}
              className="rounded-full border border-[var(--border-hairline)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
            >
              View Dasha Tree
            </button>
          )}
        </div>

        {/* Birth Panchang quick line */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-b border-[var(--border-hairline)] pb-5">
          <div>
            <span className="text-[var(--text-muted)] block">Tithi</span>
            <span className="font-medium mt-0.5 block">{chart.panchang.tithiName}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Paksha</span>
            <span className="font-medium mt-0.5 block">{chart.panchang.paksha}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Yoga</span>
            <span className="font-medium mt-0.5 block">{chart.panchang.yogaName}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Karana</span>
            <span className="font-medium mt-0.5 block">{chart.panchang.karanaName}</span>
          </div>
        </div>

        {/* Purushartha & Yogas Quick Actions */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[var(--text-secondary)]">
              <strong className="text-[var(--node-yoga)]">{yogasCount} Yogas</strong>
              <span className="mx-1.5 text-[var(--text-muted)]">·</span>
              <strong className="text-[var(--node-dosha)]">{doshasCount} Doshas</strong>
              <span className="mx-1.5 text-[var(--text-muted)]">·</span>
              16 Shodashavarga charts ready
            </span>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('vargas')}
                className="text-[var(--accent)] hover:underline cursor-pointer"
              >
                Open All 16 Vargas →
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {chart.domains.map((dom) => (
              <button
                key={dom.id}
                type="button"
                onClick={() => onFocusCosmosNode(dom.id)}
                className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--node-domain)] transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Compass className="w-3 h-3 text-[var(--node-domain)]" />
                {dom.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PlanetsSection: React.FC<{ chart: VedicChartResult } & JumpProps> = ({
  chart,
  onFocusCosmosNode,
}) => {
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetKey | null>(
    () => chart.planets[0]?.key || null,
  );
  const activeReadingPlanet = useMemo(
    () => chart.planets.find((p) => p.key === selectedPlanet) || chart.planets[0],
    [chart.planets, selectedPlanet],
  );

  return (
    <div className="space-y-5">
      <p className="text-xs text-[var(--text-secondary)]">
        Sidereal longitudes computed with Lahiri (Chitrapaksha) ayanamsha{' '}
        <span className="tabular-nums text-[var(--text-primary)]">{chart.ayanamshaDegrees.toFixed(4)}°</span> ·{' '}
        {chart.profile.nodeMode === 'true' ? 'True' : 'Mean'} Lunar Nodes. Tap any Graha to read its classical house & dignity interpretation.
      </p>
      <div className="overflow-x-auto subtle-scroll">
        <table className="w-full text-xs text-left border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-strong)] text-[var(--text-muted)] font-medium">
              <th className="py-2.5 pr-4 whitespace-nowrap">Graha</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">Rashi</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">Degree</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">Rashi Lord</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">Nakshatra · Pada</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">House (WS / Chalit)</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">Dignity</th>
              <th className="py-2.5 pr-4 whitespace-nowrap">State</th>
              <th className="py-2.5 whitespace-nowrap">Strength</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] cursor-pointer" onClick={() => onFocusCosmosNode('bhava-1')}>
              <td className="py-2.5 pr-4 font-semibold text-[var(--node-bhava)]">Ascendant (Lagna)</td>
              <td className="py-2.5 pr-4">{chart.ascendant.rashiName}</td>
              <td className="py-2.5 pr-4">{chart.ascendant.dms}</td>
              <td className="py-2.5 pr-4">{chart.ascendant.rashiLord}</td>
              <td className="py-2.5 pr-4">
                {chart.ascendant.nakshatraName} · {chart.ascendant.pada}
              </td>
              <td className="py-2.5 pr-4">1 / 1</td>
              <td className="py-2.5 pr-4 text-[var(--text-secondary)]">Rising Point</td>
              <td className="py-2.5 pr-4 text-[var(--text-muted)]">—</td>
              <td className="py-2.5 text-[var(--text-muted)]">—</td>
            </tr>
            {chart.planets.map((p) => {
              const isSelected = activeReadingPlanet?.key === p.key;
              return (
                <tr
                  key={p.key}
                  onClick={() => setSelectedPlanet(p.key)}
                  className={`border-b border-[var(--border-hairline)] cursor-pointer transition-colors ${
                    isSelected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    <span className="font-semibold text-[var(--text-primary)]">{p.name}</span>
                    <span className="ml-1.5 text-[11px] text-[var(--text-muted)]">{p.sanskrit}</span>
                  </td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">{p.rashiName}</td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">{p.dms}</td>
                  <td className="py-2.5 pr-4 whitespace-nowrap text-[var(--text-secondary)]">{p.rashiLord}</td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    {p.nakshatraName} · {p.pada}
                    <span className="ml-1 text-[11px] text-[var(--text-muted)]">({p.nakshatraLord})</span>
                  </td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    H{p.houseWholeSign} / H{p.houseBhavaChalit}
                  </td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    <span
                      className={
                        ['Exalted', 'Moolatrikona', 'Own Sign'].includes(p.dignity)
                          ? 'text-[var(--node-yoga)] font-medium'
                          : p.dignity === 'Debilitated'
                          ? 'text-[var(--node-dosha)] font-medium'
                          : 'text-[var(--text-secondary)]'
                      }
                    >
                      {p.dignity}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 whitespace-nowrap text-[var(--text-secondary)]">
                    {p.isRetrograde ? 'Retrograde' : 'Direct'}
                    {p.isCombust ? ' · Combust' : ''}
                  </td>
                  <td className="py-2.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--node-graha)]"
                          style={{ width: `${p.strengthIndex}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-[var(--text-secondary)]">{p.strengthIndex}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Classical Interpretation Panel */}
      {activeReadingPlanet && (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Classical House & Dignity Reading
              </p>
              <h3 className="font-serif-classical text-xl font-medium text-[var(--text-primary)]">
                {activeReadingPlanet.name} ({activeReadingPlanet.sanskrit}) in House {activeReadingPlanet.houseWholeSign} · {activeReadingPlanet.rashiName}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onFocusCosmosNode(`graha-${activeReadingPlanet.key}`)}
              className="rounded-full border border-[var(--border-hairline)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer whitespace-nowrap"
            >
              Focus in 3D Cosmos
            </button>
          </div>
          <p className="font-serif-classical text-sm leading-relaxed text-[var(--text-primary)]">
            {getPlanetClassicalReading(activeReadingPlanet)}
          </p>
          <p className="text-xs text-[var(--text-secondary)]">
            Nakshatra: <strong>{activeReadingPlanet.nakshatraName}</strong> (Pada {activeReadingPlanet.pada}, ruled by {activeReadingPlanet.nakshatraLord}) · Natural significations: {activeReadingPlanet.karakatva}
          </p>
        </div>
      )}
    </div>
  );
};

export const BhavaSection: React.FC<{ chart: VedicChartResult } & JumpProps> = ({
  chart,
  onFocusCosmosNode,
}) => {
  return (
    <div className="space-y-6">
      <div className="overflow-x-auto subtle-scroll">
        <table className="w-full text-xs text-left border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-strong)] text-[var(--text-muted)] font-medium">
              <th className="py-2 pr-3">Bhāva</th>
              <th className="py-2 pr-3">Rashi · Lord</th>
              <th className="py-2 pr-3">Purushartha</th>
              <th className="py-2 pr-3">Sandhi Start</th>
              <th className="py-2 pr-3">Madhya (Mid)</th>
              <th className="py-2 pr-3">Sandhi End</th>
              <th className="py-2 pr-3">Whole Sign</th>
              <th className="py-2 pr-3">Chalit</th>
              <th className="py-2">Aspected By</th>
            </tr>
          </thead>
          <tbody>
            {chart.bhavas.map((b) => (
              <tr
                key={b.house}
                onClick={() => onFocusCosmosNode(`bhava-${b.house}`)}
                className="border-b border-[var(--border-hairline)] hover:bg-[var(--surface-hover)] cursor-pointer"
              >
                <td className="py-2 pr-3 whitespace-nowrap">
                  <span className="font-semibold text-[var(--node-bhava)]">H{b.house}</span>
                  <span className="ml-1.5 font-medium">{b.english}</span>
                </td>
                <td className="py-2 pr-3 whitespace-nowrap">
                  {b.rashiName} <span className="text-[var(--text-muted)]">({b.rashiLord})</span>
                </td>
                <td className="py-2 pr-3 text-[var(--node-domain)]">{b.purushartha}</td>
                <td className="py-2 pr-3">{b.cuspStart.toFixed(1)}°</td>
                <td className="py-2 pr-3 font-medium">{b.cuspMid.toFixed(1)}°</td>
                <td className="py-2 pr-3">{b.cuspEnd.toFixed(1)}°</td>
                <td className="py-2 pr-3">
                  {b.occupantsWholeSign.length ? b.occupantsWholeSign.join(', ') : '—'}
                </td>
                <td className="py-2 pr-3">
                  {b.occupantsChalit.length ? b.occupantsChalit.join(', ') : '—'}
                </td>
                <td className="py-2 text-[var(--text-secondary)]">
                  {b.aspectedBy.length ? b.aspectedBy.join(', ') : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Classical Graha Drishti Summary */}
      <div className="pt-4 border-t border-[var(--border-hairline)]">
        <h3 className="text-sm font-semibold mb-3">Classical Graha Drishti (Planetary Aspects)</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {chart.planets.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => onFocusCosmosNode(`graha-${p.key}`)}
              className="text-left rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 hover:border-[var(--node-graha)] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{p.name}</span>
                <span className="text-[11px] text-[var(--text-muted)]">From H{p.houseWholeSign}</span>
              </div>
              <p className="text-[var(--text-secondary)] mt-1">
                Aspects houses: <span className="text-[var(--text-primary)]">{p.aspectsHouses.map((h) => `H${h}`).join(', ')}</span>
              </p>
              <p className="text-[var(--text-muted)] mt-0.5">
                Touches: {p.aspectsPlanets.length ? p.aspectsPlanets.join(', ') : 'Empty houses'}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const PanchangSection: React.FC<{ chart: VedicChartResult }> = ({ chart }) => {
  const p = chart.panchang;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="border-b sm:border-b-0 sm:border-r border-[var(--border-hairline)] pb-4 sm:pb-0 sm:pr-4">
          <p className="text-[11px] text-[var(--text-muted)]">Vara (Solar Weekday)</p>
          <p className="font-serif-classical text-xl font-medium mt-1">{p.vara}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">Ruled by {p.varaLord}</p>
        </div>

        <div className="border-b sm:border-b-0 lg:border-r border-[var(--border-hairline)] pb-4 sm:pb-0 lg:pr-4">
          <p className="text-[11px] text-[var(--text-muted)]">Tithi (Lunar Day #{p.tithiNumber})</p>
          <p className="font-serif-classical text-xl font-medium mt-1">{p.tithiName}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">{p.paksha}</p>
          <div className="mt-2 h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)]"
              style={{ width: `${Math.min(100, Math.max(2, p.tithiPercentElapsed))}%` }}
            />
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-1 tabular-nums">
            {p.tithiPercentElapsed.toFixed(1)}% elapsed at birth
          </p>
        </div>

        <div>
          <p className="text-[11px] text-[var(--text-muted)]">Nakshatra (Lunar Mansion)</p>
          <p className="font-serif-classical text-xl font-medium mt-1">{p.nakshatraName}</p>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Pada {p.nakshatraPada} · Lord {p.nakshatraLord}
          </p>
          <div className="mt-2 h-1.5 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--node-graha)]"
              style={{ width: `${Math.min(100, Math.max(2, p.nakshatraPercentElapsed))}%` }}
            />
          </div>
          <p className="text-[11px] text-[var(--text-muted)] mt-1 tabular-nums">
            {p.nakshatraPercentElapsed.toFixed(1)}% elapsed at birth
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[var(--border-hairline)] text-xs tabular-nums">
        <div>
          <p className="text-[var(--text-muted)]">Nitya Yoga (#{p.yogaNumber})</p>
          <p className="text-sm font-semibold mt-1">{p.yogaName}</p>
        </div>
        <div>
          <p className="text-[var(--text-muted)]">Karana</p>
          <p className="text-sm font-semibold mt-1">{p.karanaName}</p>
        </div>
        <div>
          <p className="text-[var(--text-muted)]">Sunrise / Sunset (Local)</p>
          <p className="text-sm font-semibold mt-1">
            {p.sunriseLocal.slice(0, 5)} / {p.sunsetLocal.slice(0, 5)}
          </p>
        </div>
        <div>
          <p className="text-[var(--text-muted)]">Day Length</p>
          <p className="text-sm font-semibold mt-1">{p.dayDurationHours.toFixed(2)} hrs</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--border-hairline)] text-xs tabular-nums">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3.5">
          <p className="text-[var(--node-yoga)] font-medium">Abhijit Muhurta (Midday Auspicious Window)</p>
          <p className="text-base font-semibold mt-1">{p.abhijitMuhurta}</p>
          <p className="text-[var(--text-muted)] mt-0.5">Centered on local apparent solar noon.</p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3.5">
          <p className="text-[var(--node-dosha)] font-medium">Rahu Kaal (Traditional Caution Window)</p>
          <p className="text-base font-semibold mt-1">{p.rahuKaal}</p>
          <p className="text-[var(--text-muted)] mt-0.5">Calculated from local sunrise-to-sunset octants.</p>
        </div>
      </div>
    </div>
  );
};

export const VargasSection: React.FC<{
  chart: VedicChartResult;
  chartStyle: ChartStyle;
  onChangeChartStyle: (style: ChartStyle) => void;
}> = ({ chart, chartStyle, onChangeChartStyle }) => {
  const [activeVarga, setActiveVarga] = useState<VargaKey>('D9');
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');
  const retroMap = useMemo(
    () => Object.fromEntries(chart.planets.map((p) => [p.key, p.isRetrograde])),
    [chart.planets],
  );
  const current = chart.vargas[activeVarga];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {VARGA_META.map((vm) => (
            <button
              key={vm.key}
              type="button"
              onClick={() => {
                setActiveVarga(vm.key);
                setViewMode('single');
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'single' && activeVarga === vm.key
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                  : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {vm.key}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5 text-xs">
            {(['north', 'south'] as ChartStyle[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeChartStyle(s)}
                className={`rounded-full px-3 py-1 font-medium cursor-pointer ${
                  chartStyle === s
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {s === 'north' ? 'North' : 'South'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('single')}
              className={`rounded-full px-3 py-1 text-xs flex items-center gap-1 cursor-pointer ${
                viewMode === 'single'
                  ? 'bg-[var(--surface-glass-strong)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Maximize2 className="w-3 h-3" /> Focus
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-full px-3 py-1 text-xs flex items-center gap-1 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[var(--surface-glass-strong)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              <Grid className="w-3 h-3" /> All 16
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'single' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif-classical text-xl font-medium">
                  {current.key} · {current.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">{current.sanskrit} (1/{current.division} division)</p>
              </div>
              <button
                type="button"
                onClick={() => exportVargaChartToPng(current, chart.profile.name, retroMap)}
                className="rounded-full border border-[var(--border-hairline)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export PNG
              </button>
            </div>
            <div className="max-w-[380px] mx-auto lg:mx-0">
              <KundaliChart style={chartStyle} chart={current} retrogradeMap={retroMap} />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="border-b border-[var(--border-hairline)] pb-4">
              <p className="text-xs text-[var(--text-muted)]">Classical Focus</p>
              <p className="font-serif-classical text-base mt-1 text-[var(--text-primary)]">
                {current.focus}
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Varga Lagna: <strong>{RASHIS[current.ascendantSign].name}</strong> ({RASHIS[current.ascendantSign].sanskrit})
              </p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs tabular-nums">
              {PLANET_ORDER.map((pk) => {
                const sIdx = current.positions[pk];
                const d1Idx = chart.vargas.D1.positions[pk];
                const isVargottama = current.key !== 'D1' && sIdx === d1Idx;
                return (
                  <div
                    key={pk}
                    className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{pk}</span>
                      {isVargottama && (
                        <span className="text-[10px] text-[var(--node-yoga)] font-medium">Same as D1</span>
                      )}
                    </div>
                    <p className="text-[var(--text-secondary)] mt-0.5">
                      {RASHIS[sIdx].name}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VARGA_META.map((vm) => {
            const vc = chart.vargas[vm.key];
            return (
              <div
                key={vm.key}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3 flex flex-col justify-between"
              >
                <div className="flex items-baseline justify-between mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveVarga(vm.key);
                      setViewMode('single');
                    }}
                    className="text-xs font-semibold hover:text-[var(--accent)] cursor-pointer text-left"
                  >
                    {vc.key} · {vc.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => exportVargaChartToPng(vc, chart.profile.name, retroMap)}
                    className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    aria-label={`Export ${vc.key} PNG`}
                    title="Export PNG"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                </div>
                <KundaliChart style={chartStyle} chart={vc} compact retrogradeMap={retroMap} />
                <p className="text-[10px] text-[var(--text-muted)] mt-2 line-clamp-2">{vc.focus}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const DashaSection: React.FC<{ chart: VedicChartResult } & JumpProps> = ({
  chart,
  onFocusCosmosNode,
}) => {
  const defaultOpenMd = useMemo(
    () => Math.max(0, chart.vimshottari.mahadashas.findIndex((m) => m.isActive)),
    [chart.vimshottari.mahadashas],
  );
  const [expandedMd, setExpandedMd] = useState<number | null>(defaultOpenMd);
  const [expandedAd, setExpandedAd] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div>
          <p className="text-xs text-[var(--text-secondary)]">
            Janma Nakshatra: <strong className="text-[var(--text-primary)]">{chart.vimshottari.janmaNakshatra}</strong>{' '}
            ({chart.vimshottari.janmaNakshatraLord}) · {chart.vimshottari.balanceSummary}
          </p>
        </div>
        {chart.vimshottari.activeMahadasha && (
          <span className="text-xs font-medium text-[var(--accent)]">
            Now: {chart.vimshottari.activeMahadasha} / {chart.vimshottari.activeAntardasha} /{' '}
            {chart.vimshottari.activePratyantardasha}
          </span>
        )}
      </div>

      <div className="space-y-2 tabular-nums">
        {chart.vimshottari.mahadashas.map((md, mdIdx) => {
          const isOpen = expandedMd === mdIdx;
          return (
            <div
              key={`${md.lord}-${mdIdx}`}
              className={`rounded-xl border transition-colors ${
                md.isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)]'
              }`}
            >
              <div className="flex items-center justify-between gap-3 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setExpandedMd(isOpen ? null : mdIdx)}
                  className="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                >
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[var(--text-muted)]" />
                  )}
                  <span className="font-semibold text-sm">{md.lord} Mahadasha</span>
                  <span className="text-xs text-[var(--text-muted)]">{md.years} yrs</span>
                  {md.isActive && (
                    <span className="text-[11px] font-medium text-[var(--accent)]">Active</span>
                  )}
                </button>
                <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                  <span>
                    {fmtDate(md.start)} — {fmtDate(md.end)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onFocusCosmosNode(`graha-${md.lord}`)}
                    className="hidden sm:inline text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Focus
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="px-4 pb-3 pt-1 border-t border-[var(--border-hairline)] space-y-1.5">
                  {md.antardashas.map((ad, adIdx) => {
                    const adKey = `${mdIdx}-${adIdx}`;
                    const adOpen = expandedAd === adKey || (ad.isActive && expandedAd === null);
                    return (
                      <div key={adKey} className="rounded-lg bg-[var(--surface-glass)] border border-[var(--border-hairline)]">
                        <button
                          type="button"
                          onClick={() => setExpandedAd(adOpen ? 'none' : adKey)}
                          className="w-full flex items-center justify-between gap-2 px-3 py-2 text-xs cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            {adOpen ? (
                              <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                            )}
                            <span className="font-medium">
                              {md.lord} – {ad.lord}
                            </span>
                            {ad.isActive && (
                              <span className="text-[10px] font-semibold text-[var(--node-yoga)]">Active</span>
                            )}
                          </span>
                          <span className="text-[var(--text-secondary)]">
                            {fmtDate(ad.start)} — {fmtDate(ad.end)}
                          </span>
                        </button>

                        {adOpen && (
                          <div className="px-3 pb-2.5 pt-1 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-[11px]">
                            {ad.pratyantardashas.map((pd, pdIdx) => (
                              <div
                                key={`${adKey}-${pdIdx}`}
                                className={`flex items-center justify-between px-2.5 py-1.5 rounded-md ${
                                  pd.isActive
                                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                                    : 'text-[var(--text-secondary)]'
                                }`}
                              >
                                <span>{pd.lord}</span>
                                <span>{fmtDate(pd.start)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const YogasSection: React.FC<{ chart: VedicChartResult } & JumpProps> = ({
  chart,
  onFocusCosmosNode,
}) => {
  const [filter, setFilter] = useState<'all' | 'yoga' | 'dosha'>('all');
  const filtered = chart.yogasAndDoshas.filter((item) =>
    filter === 'all' ? true : item.category === filter,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5">
          {(['all', 'yoga', 'dosha'] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                filter === key
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {key === 'all' ? 'All Indicators' : key === 'yoga' ? 'Yogas' : 'Doshas'}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          Showing {filtered.length} classical combinations · Click any card to locate in 3D cosmos
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onFocusCosmosNode(item.id)}
            className="text-left rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 hover:border-[var(--accent)] transition-colors cursor-pointer"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-serif-classical text-lg font-medium text-[var(--text-primary)]">
                {item.name}
              </h3>
              <span
                className={`text-[11px] font-semibold whitespace-nowrap ${
                  item.category === 'yoga' ? 'text-[var(--node-yoga)]' : 'text-[var(--node-dosha)]'
                }`}
              >
                {item.category === 'yoga' ? 'Yoga' : 'Dosha'} · {item.strength}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              {item.sanskrit} · {item.involvedPlanets.join(', ')} ·{' '}
              {item.involvedHouses.map((h) => `H${h}`).join(', ')}
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-2.5 leading-relaxed">
              {item.summary}
            </p>
            <p className="text-[11px] text-[var(--text-muted)] mt-2 italic font-serif-classical">
              {item.classicalNote}
            </p>
          </button>
        ))}
      </div>

      {/* Relative Shadbala-style Planetary Strength Comparison */}
      <div className="pt-5 border-t border-[var(--border-hairline)]">
        <h3 className="text-sm font-semibold mb-1">Graha Strength Comparison (Classical Composite Index)</h3>
        <p className="text-[11px] text-[var(--text-muted)] mb-4">
          Relative 0–100 index synthesizing dignity, directional Digbala, motional speed/retrograde, and diurnal alignment.
        </p>
        <div className="space-y-2.5 tabular-nums">
          {chart.planets.map((p) => (
            <div key={p.key} className="grid grid-cols-12 items-center gap-3 text-xs">
              <span className="col-span-3 sm:col-span-2 font-medium">{p.name}</span>
              <div className="col-span-7 sm:col-span-8 h-2 rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--node-graha)] transition-all duration-300"
                  style={{ width: `${p.strengthIndex}%` }}
                />
              </div>
              <span className="col-span-2 text-right text-[var(--text-secondary)]">
                {p.strengthIndex} / 100
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface SettingsSectionProps {
  preferences: AppPreferences;
  profiles: BirthProfile[];
  activeProfileId: string;
  user: User | null;
  syncStatus: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onPushLocalToCloud: () => void;
  onUpdatePreferences: (next: AppPreferences) => void;
  onSelectProfile: (id: string) => void;
  onEditProfile: (profile: BirthProfile) => void;
  onDuplicateProfile: (profile: BirthProfile) => void;
  onRenameProfile: (id: string, nextName: string) => void;
  onDeleteProfile: (id: string) => void;
  onImportBackup: (profiles: BirthProfile[], prefs?: Partial<AppPreferences>) => void;
}

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  preferences,
  profiles,
  activeProfileId,
  user,
  syncStatus,
  onSignIn,
  onSignOut,
  onPushLocalToCloud,
  onUpdatePreferences,
  onSelectProfile,
  onEditProfile,
  onDuplicateProfile,
  onRenameProfile,
  onDeleteProfile,
  onImportBackup,
}) => {
  const [search, setSearch] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(
      (p) => p.name.toLowerCase().includes(q) || p.placeName.toLowerCase().includes(q),
    );
  }, [profiles, search]);

  const handleExportBackup = () => {
    const json = exportBackupJson(profiles, preferences);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `surya-patra-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('Backup downloaded locally.');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseBackupJson(text);
      onImportBackup(parsed.profiles, parsed.preferences);
      setBackupMessage(`Restored ${parsed.profiles.length} saved Kundali profile(s).`);
    } catch (err) {
      setBackupMessage(err instanceof Error ? err.message : 'Unable to parse backup JSON.');
    } finally {
      e.target.value = '';
    }
  };

  const catLabels: Array<[CosmosNodeCategory, string]> = [
    ['bhava', 'Bhāvas (12 Houses)'],
    ['graha', 'Grahas (Planets)'],
    ['yoga', 'Yogas'],
    ['dosha', 'Doshas'],
    ['domain', 'Domains'],
    ['event', 'Life Events (Dasha)'],
  ];

  return (
    <div className="space-y-8">
      {/* Cloud Sign-In & Cross-Device Sync */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[var(--accent)]" />
            <h3 className="text-sm font-semibold">Cloud Account & Cross-Device Sync</h3>
          </div>
          {user ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Signed in as <strong className="text-[var(--text-primary)]">{user.displayName || user.email}</strong>
              {user.email ? ` (${user.email})` : ''}. Saved Kundalis and preferences sync privately across your devices.
            </p>
          ) : (
            <p className="text-xs text-[var(--text-secondary)]">
              Sign in with Google to back up and sync your saved Kundalis across phone, tablet, and desktop. Local offline use always works without signing in.
            </p>
          )}
          {syncStatus && <p className="text-[11px] text-[var(--node-yoga)]">{syncStatus}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user ? (
            <>
              <button
                type="button"
                onClick={onPushLocalToCloud}
                className="rounded-full border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Sync Local Charts
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="rounded-full border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--node-dosha)] flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="rounded-full bg-[var(--accent)] text-[var(--accent-ink)] px-5 py-2 text-xs font-semibold hover:opacity-92 flex items-center gap-2 cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              Sign in with Google
            </button>
          )}
        </div>
      </section>

      {/* Appearance & 3D Preferences */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-[var(--border-hairline)]">
        <div className="space-y-4">
          <h3 className="text-sm font-semibold">Appearance & Default Chart Style</h3>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-secondary)]">Color Theme</span>
            <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5">
              <button
                type="button"
                onClick={() => onUpdatePreferences({ ...preferences, theme: 'dark' })}
                className={`rounded-full px-3 py-1 text-xs flex items-center gap-1.5 cursor-pointer ${
                  preferences.theme === 'dark'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Moon className="w-3 h-3" /> Obsidian
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ ...preferences, theme: 'light' })}
                className={`rounded-full px-3 py-1 text-xs flex items-center gap-1.5 cursor-pointer ${
                  preferences.theme === 'light'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Sun className="w-3 h-3" /> Parchment
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-secondary)]">Default Chart Style</span>
            <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5">
              {(['north', 'south'] as ChartStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => onUpdatePreferences({ ...preferences, chartStyle: style })}
                  className={`rounded-full px-3 py-1 text-xs font-medium cursor-pointer ${
                    preferences.chartStyle === style
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {style === 'north' ? 'North Indian' : 'South Indian'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-secondary)]">3D Node Labels</span>
            <input
              type="checkbox"
              checked={preferences.show3DLabels}
              onChange={(e) => onUpdatePreferences({ ...preferences, show3DLabels: e.target.checked })}
              className="accent-[var(--accent)] w-4 h-4"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-secondary)]">Ecliptic Rings & Spokes</span>
            <input
              type="checkbox"
              checked={preferences.showOrbitRings}
              onChange={(e) => onUpdatePreferences({ ...preferences, showOrbitRings: e.target.checked })}
              className="accent-[var(--accent)] w-4 h-4"
            />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-secondary)]">Gentle Auto-Orbit</span>
            <input
              type="checkbox"
              checked={preferences.autoRotate}
              onChange={(e) => onUpdatePreferences({ ...preferences, autoRotate: e.target.checked })}
              className="accent-[var(--accent)] w-4 h-4"
            />
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Visible 3D Cosmos Layers</h3>
          <div className="grid grid-cols-2 gap-2">
            {catLabels.map(([cat, label]) => (
              <label
                key={cat}
                className="flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-2.5 py-2"
              >
                <input
                  type="checkbox"
                  checked={preferences.visibleCategories[cat]}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...preferences,
                      visibleCategories: {
                        ...preferences.visibleCategories,
                        [cat]: e.target.checked,
                      },
                    })
                  }
                  className="accent-[var(--accent)] w-3.5 h-3.5"
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Saved Kundalis Manager */}
      <section className="space-y-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">Saved Kundalis</h3>
            <p className="text-[11px] text-[var(--text-muted)]">
              {user
                ? 'Stored locally and synced privately to your Google account.'
                : 'Stored privately on this device — export or restore backups as JSON at any time.'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs flex items-center gap-1.5 hover:border-[var(--accent)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Backup JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs flex items-center gap-1.5 hover:border-[var(--accent)] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> Restore
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>

        {backupMessage && <p className="text-xs text-[var(--node-yoga)]">{backupMessage}</p>}

        <div className="relative max-w-sm">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter saved Kundalis..."
            className="w-full rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] pl-9 pr-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="space-y-2">
          {filteredProfiles.map((prof) => {
            const isActive = prof.id === activeProfileId;
            return (
              <div
                key={prof.id}
                className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
                  isActive
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-elevated)]'
                }`}
              >
                <div className="min-w-0 flex-1">
                  {renamingId === prof.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (renameText.trim()) onRenameProfile(prof.id, renameText.trim());
                        setRenamingId(null);
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={renameText}
                        onChange={(e) => setRenameText(e.target.value)}
                        className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-glass-strong)] px-2.5 py-1 text-xs"
                      />
                      <button type="submit" className="text-xs text-[var(--accent)] cursor-pointer">
                        Save
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectProfile(prof.id)}
                      className="text-left cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {prof.name}
                        {isActive && <span className="ml-2 text-[11px] font-medium text-[var(--accent)]">Active</span>}
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] tabular-nums truncate">
                        {prof.birthDate} · {prof.isTimeUnknown ? 'Time Unknown' : prof.birthTime} · {prof.placeName} ({formatUtcOffset(prof.utcOffsetMinutes)})
                      </p>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setRenamingId(prof.id);
                      setRenameText(prof.name);
                    }}
                    className="rounded-full px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                    title="Rename"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditProfile(prof)}
                    className="rounded-full p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                    title="Edit details"
                    aria-label="Edit details"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateProfile(prof)}
                    className="rounded-full p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                    title="Duplicate"
                    aria-label="Duplicate"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteProfile(prof.id)}
                      className="rounded-full p-1.5 text-[var(--node-dosha)] hover:bg-[var(--surface-hover)] cursor-pointer"
                      title="Delete"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Licensing & Cross-Platform Integration Note */}
      <section className="space-y-2 text-xs text-[var(--text-secondary)]">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">
          Architecture & AGPL-3.0-or-later License Notice
        </h3>
        <p className="leading-relaxed">
          This web workspace runs a built-in offline Lahiri sidereal TypeScript calculation engine behind a clean data contract ready to bind to your existing <strong>Python / FastAPI / Swiss Ephemeris</strong> backend. Desktop packaging targets <strong>Tauri 2</strong> (Windows & macOS) running the local FastAPI sidecar over loopback; mobile targets <strong>Flutter</strong> (Android & iOS) keeping Swiss Ephemeris as the authoritative source of truth.
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          Swiss Ephemeris is distributed under the <strong>AGPL-3.0-or-later</strong> license (or commercial license from Astrodienst AG). When bundling Python / pyswisseph / swisseph C libraries in desktop or mobile releases, preserve full AGPL-3.0-or-later source notices and license texts.
        </p>
      </section>
    </div>
  );
};
