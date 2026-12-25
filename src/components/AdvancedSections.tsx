import React, { useMemo, useState } from 'react';
import { Calendar, Heart, RotateCcw, Sparkles } from 'lucide-react';
import { BirthProfile, ChartStyle, PlanetKey, VedicChartResult } from '../types/vedic';
import {
  ASHTAKAVARGA_PLANETS,
  calculateAshtakavarga,
  calculateSadeSati,
} from '../engine/ashtakavarga';
import { calculateTransits } from '../engine/transits';
import { calculateAshtakoota } from '../engine/matching';
import { calculateVedicChart } from '../engine/vedicEngine';
import { RASHIS } from '../engine/constants';
import { OFFLINE_CITIES } from '../data/cities';
import { KundaliChart } from './SouthIndianChart';

export const AshtakavargaSection: React.FC<{
  chart: VedicChartResult;
  onFocusCosmosNode: (id: string) => void;
}> = ({ chart, onFocusCosmosNode }) => {
  const av = useMemo(() => calculateAshtakavarga(chart), [chart]);
  const sadeSati = useMemo(() => calculateSadeSati(chart, new Date()), [chart]);
  const asc = chart.ascendant.rashiIndex;

  return (
    <div className="space-y-7 tabular-nums">
      {/* Sade Sati & Dhaiya Calculator */}
      <section className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              Saturn Transit Check (Sade Sati & Dhaiya)
            </p>
            <h3 className="font-serif-classical text-2xl font-medium mt-0.5 text-[var(--text-primary)]">
              {sadeSati.phase}
            </h3>
          </div>
          <span
            className={`text-xs font-semibold ${
              sadeSati.isActive
                ? 'text-[var(--node-dosha)]'
                : sadeSati.phase.includes('Dhaiya')
                ? 'text-[var(--accent)]'
                : 'text-[var(--node-yoga)]'
            }`}
          >
            Saturn in {sadeSati.saturnTransitSignName} · H{sadeSati.houseFromMoon} from Moon
          </span>
        </div>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{sadeSati.description}</p>
        <p className="text-xs font-serif-classical italic text-[var(--text-primary)]">
          {sadeSati.guidance}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--border-hairline)] text-xs">
          <div>
            <span className="text-[var(--text-muted)] block">Natal Moon Sign</span>
            <span className="font-medium">{sadeSati.natalMoonSignName}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">
              {sadeSati.isActive ? 'Cycle Started ~' : 'Next Entry Window ~'}
            </span>
            <span className="font-medium">{sadeSati.saturnEntryWindow}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">
              {sadeSati.isActive ? 'Cycle Concludes ~' : 'Current Status'}
            </span>
            <span className="font-medium">
              {sadeSati.isActive ? sadeSati.saturnExitWindow : 'Clear of Sade Sati'}
            </span>
          </div>
        </div>
      </section>

      {/* Sarvashtakavarga Summary by House */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">Sarvashtakavarga (Total House Strength)</h3>
            <p className="text-xs text-[var(--text-muted)]">
              28+ bindus indicates strong house support · Total across all 12 houses: {av.totalBindus} bindus
            </p>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            Peak: <strong className="text-[var(--node-yoga)]">H{av.strongestHouse}</strong> · Lowest:{' '}
            <strong className="text-[var(--node-dosha)]">H{av.weakestHouse}</strong>
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2">
          {av.sarvaByHouse.map((val, idx) => {
            const house = idx + 1;
            const signName = RASHIS[(asc + idx) % 12].sanskrit.slice(0, 3);
            const pct = Math.min(100, (val / 42) * 100);
            const strong = val >= 30;
            const low = val < 25;
            return (
              <button
                key={house}
                type="button"
                onClick={() => onFocusCosmosNode(`bhava-${house}`)}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-2.5 flex flex-col items-center gap-1.5 hover:border-[var(--accent)] cursor-pointer transition-colors"
              >
                <span className="text-[10px] text-[var(--text-muted)]">
                  H{house} · {signName}
                </span>
                <div className="w-full h-14 flex items-end justify-center">
                  <div
                    className={`w-5 rounded-t-md transition-all ${
                      strong
                        ? 'bg-[var(--node-yoga)]'
                        : low
                        ? 'bg-[var(--node-dosha)]'
                        : 'bg-[var(--accent)]'
                    }`}
                    style={{ height: `${Math.max(18, pct)}%` }}
                  />
                </div>
                <span className="text-sm font-semibold">{val}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Full Bhinna Ashtakavarga Matrix */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-semibold">Bhinna Ashtakavarga (Bindu Matrix by Rashi)</h3>
        <div className="overflow-x-auto subtle-scroll">
          <table className="w-full text-xs border-collapse text-center">
            <thead>
              <tr className="border-b border-[var(--border-strong)] text-[var(--text-muted)]">
                <th className="py-2 pr-3 text-left">Graha</th>
                {RASHIS.map((r) => (
                  <th key={r.name} className="py-2 px-1.5 font-medium">
                    {r.sanskrit.slice(0, 3)}
                  </th>
                ))}
                <th className="py-2 pl-2 font-semibold text-[var(--text-primary)]">Sum</th>
              </tr>
            </thead>
            <tbody>
              {ASHTAKAVARGA_PLANETS.map((pk) => {
                const row = av.bhinna[pk];
                const sum = row.reduce((a, b) => a + b, 0);
                return (
                  <tr key={pk} className="border-b border-[var(--border-hairline)]">
                    <td className="py-2 pr-3 text-left font-medium">{pk}</td>
                    {row.map((val, idx) => (
                      <td
                        key={idx}
                        className={`py-2 px-1.5 ${
                          val >= 5
                            ? 'text-[var(--node-yoga)] font-semibold'
                            : val <= 2
                            ? 'text-[var(--node-dosha)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {val}
                      </td>
                    ))}
                    <td className="py-2 pl-2 font-semibold">{sum}</td>
                  </tr>
                );
              })}
              <tr className="border-t border-[var(--border-strong)] font-semibold">
                <td className="py-2 pr-3 text-left text-[var(--accent)]">Sarva</td>
                {av.sarvaBySign.map((val, idx) => (
                  <td key={idx} className="py-2 px-1.5 text-[var(--accent)]">
                    {val}
                  </td>
                ))}
                <td className="py-2 pl-2 text-[var(--accent)]">{av.totalBindus}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export const TransitsSection: React.FC<{
  chart: VedicChartResult;
  chartStyle: ChartStyle;
  onChangeChartStyle: (s: ChartStyle) => void;
}> = ({ chart, chartStyle, onChangeChartStyle }) => {
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 10));
  const transitDate = useMemo(() => {
    const d = new Date(`${dateInput}T12:00:00Z`);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [dateInput]);

  const transits = useMemo(() => calculateTransits(chart, transitDate), [chart, transitDate]);
  const sadeSati = useMemo(() => calculateSadeSati(chart, transitDate), [chart, transitDate]);
  const transitSigns = useMemo(
    () =>
      Object.fromEntries(transits.map((t) => [t.key, t.rashiIndex])) as Partial<
        Record<PlanetKey, number>
      >,
    [transits],
  );
  const retroMap = useMemo(
    () => Object.fromEntries(chart.planets.map((p) => [p.key, p.isRetrograde])),
    [chart.planets],
  );

  return (
    <div className="space-y-6 tabular-nums">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-xs">
            <Calendar className="w-3.5 h-3.5 text-[var(--accent)]" />
            <input
              type="date"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="bg-transparent text-[var(--text-primary)] focus:outline-none"
            />
          </label>
          <button
            type="button"
            onClick={() => setDateInput(new Date().toISOString().slice(0, 10))}
            className="rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Today
          </button>
        </div>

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
              {s === 'north' ? 'North Indian' : 'South Indian'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Natal D1 + Live Gochar Overlay
            </span>
            <span className="text-[var(--node-yoga)]">T: Transiting Grahas</span>
          </div>
          <div className="max-w-[380px] mx-auto lg:mx-0">
            <KundaliChart
              style={chartStyle}
              chart={chart.vargas.D1}
              retrogradeMap={retroMap}
              transitSigns={transitSigns}
            />
          </div>
          <p className="text-[11px] text-[var(--text-muted)]">
            Sade Sati Status ({dateInput}): <strong className="text-[var(--text-primary)]">{sadeSati.phase}</strong>
          </p>
        </div>

        <div className="lg:col-span-7 space-y-2.5">
          {transits.map((t) => (
            <div
              key={t.key}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {t.name} {t.isRetrograde ? '(R)' : ''}
                  </span>
                  <span className="ml-2 text-[var(--text-secondary)]">
                    {t.rashiName} {t.degreeDms} · {t.nakshatraName}
                  </span>
                </div>
                <span
                  className={`font-semibold ${
                    t.gocharTone === 'Supportive'
                      ? 'text-[var(--node-yoga)]'
                      : t.gocharTone === 'Reflective'
                      ? 'text-[var(--node-dosha)]'
                      : 'text-[var(--node-graha)]'
                  }`}
                >
                  H{t.houseFromMoon} Moon · H{t.houseFromLagna} Lagna
                </span>
              </div>
              <p className="text-[var(--text-secondary)] mt-1.5 leading-relaxed">{t.interpretation}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const MatchingSection: React.FC<{
  primaryChart: VedicChartResult;
  profiles: BirthProfile[];
  chartStyle: ChartStyle;
}> = ({ primaryChart, profiles, chartStyle }) => {
  const [partnerMode, setPartnerMode] = useState<'saved' | 'custom'>(
    profiles.length > 1 ? 'saved' : 'custom',
  );
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(
    profiles.find((p) => p.id !== primaryChart.profile.id)?.id || primaryChart.profile.id,
  );
  const [partnerName, setPartnerName] = useState('Partner B');
  const [partnerDate, setPartnerDate] = useState('1994-06-21');
  const [partnerTime, setPartnerTime] = useState('10:15');
  const [partnerCityIdx, setPartnerCityIdx] = useState(0);

  const partnerChart = useMemo(() => {
    if (partnerMode === 'saved') {
      const p = profiles.find((x) => x.id === selectedPartnerId) || primaryChart.profile;
      return calculateVedicChart(p);
    }
    const city = OFFLINE_CITIES[partnerCityIdx] || OFFLINE_CITIES[0];
    const custom: BirthProfile = {
      id: 'matching-partner-b',
      name: partnerName.trim() || 'Partner B',
      birthDate: /^\d{4}-\d{2}-\d{2}$/.test(partnerDate) ? partnerDate : '1994-06-21',
      birthTime: /^\d{2}:\d{2}$/.test(partnerTime) ? partnerTime : '12:00',
      isTimeUnknown: false,
      placeName: `${city.name}, ${city.country}`,
      latitude: city.latitude,
      longitude: city.longitude,
      timezoneId: city.timezoneId,
      utcOffsetMinutes: city.utcOffsetMinutes,
      nodeMode: primaryChart.profile.nodeMode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    return calculateVedicChart(custom);
  }, [partnerMode, profiles, selectedPartnerId, partnerName, partnerDate, partnerTime, partnerCityIdx, primaryChart.profile]);

  const result = useMemo(
    () => calculateAshtakoota(primaryChart, partnerChart),
    [primaryChart, partnerChart],
  );
  const pct = Math.round((result.totalScored / result.totalMax) * 100);

  return (
    <div className="space-y-6 tabular-nums">
      {/* Partner selector */}
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs">
            <span className="text-[var(--text-muted)]">Matching </span>
            <strong className="text-[var(--text-primary)]">{primaryChart.profile.name}</strong>
            <span className="text-[var(--text-muted)]"> with:</span>
          </div>
          <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--surface-glass)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPartnerMode('custom')}
              className={`rounded-full px-3 py-1 cursor-pointer ${
                partnerMode === 'custom'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Enter Partner
            </button>
            <button
              type="button"
              onClick={() => setPartnerMode('saved')}
              className={`rounded-full px-3 py-1 cursor-pointer ${
                partnerMode === 'saved'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Saved Profile
            </button>
          </div>
        </div>

        {partnerMode === 'saved' ? (
          <select
            value={selectedPartnerId}
            onChange={(e) => setSelectedPartnerId(e.target.value)}
            className="w-full sm:w-80 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-glass-strong)] px-3 py-2 text-xs text-[var(--text-primary)]"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.birthDate})
              </option>
            ))}
          </select>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <input
              type="text"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="Partner Name"
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-glass-strong)] px-3 py-2"
            />
            <input
              type="date"
              value={partnerDate}
              onChange={(e) => setPartnerDate(e.target.value)}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-glass-strong)] px-3 py-2"
            />
            <input
              type="time"
              value={partnerTime}
              onChange={(e) => setPartnerTime(e.target.value)}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-glass-strong)] px-3 py-2"
            />
            <select
              value={partnerCityIdx}
              onChange={(e) => setPartnerCityIdx(Number(e.target.value))}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-glass-strong)] px-3 py-2"
            >
              {OFFLINE_CITIES.map((c, idx) => (
                <option key={`${c.name}-${idx}`} value={idx}>
                  {c.name}, {c.country}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Gun Milan Score Summary */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs text-[var(--accent)] font-medium">
            <Heart className="w-4 h-4" />
            Ashtakoota Gun Milan
          </div>
          <p className="font-serif-classical text-4xl font-semibold">
            {result.totalScored} <span className="text-lg font-normal text-[var(--text-muted)]">/ 36</span>
          </p>
          <div className="h-2 rounded-full bg-[var(--surface-glass)] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                result.totalScored >= 22
                  ? 'bg-[var(--node-yoga)]'
                  : result.totalScored >= 18
                  ? 'bg-[var(--accent)]'
                  : 'bg-[var(--node-dosha)]'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-sm font-semibold">{result.verdict}</p>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{result.summary}</p>
        </div>

        <div className="md:col-span-7 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
            <p className="text-[11px] font-medium text-[var(--text-secondary)] mb-2 truncate">
              {primaryChart.profile.name}
            </p>
            <KundaliChart style={chartStyle} chart={primaryChart.vargas.D1} compact />
          </div>
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3">
            <p className="text-[11px] font-medium text-[var(--text-secondary)] mb-2 truncate">
              {partnerChart.profile.name}
            </p>
            <KundaliChart style={chartStyle} chart={partnerChart.vargas.D1} compact />
          </div>
        </div>
      </div>

      {/* Manglik Cross-Check */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-4 py-3 text-xs flex items-start gap-2.5">
        <Sparkles className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" />
        <div>
          <strong className="text-[var(--text-primary)]">Manglik Cross-Check: </strong>
          <span className="text-[var(--text-secondary)]">{result.manglikNote}</span>
        </div>
      </div>

      {/* 8-Koota Breakdown Table */}
      <div className="overflow-x-auto subtle-scroll">
        <table className="w-full text-xs border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-strong)] text-[var(--text-muted)]">
              <th className="py-2 pr-3">Koota</th>
              <th className="py-2 pr-3">{primaryChart.profile.name.split(' ')[0]}</th>
              <th className="py-2 pr-3">{partnerChart.profile.name.split(' ')[0]}</th>
              <th className="py-2 pr-3">Score</th>
              <th className="py-2">Classical Meaning</th>
            </tr>
          </thead>
          <tbody>
            {result.kootas.map((k) => (
              <tr key={k.name} className="border-b border-[var(--border-hairline)]">
                <td className="py-2.5 pr-3 whitespace-nowrap font-semibold">
                  {k.name} <span className="font-normal text-[var(--text-muted)]">{k.sanskrit}</span>
                </td>
                <td className="py-2.5 pr-3">{k.partnerA}</td>
                <td className="py-2.5 pr-3">{k.partnerB}</td>
                <td
                  className={`py-2.5 pr-3 font-semibold whitespace-nowrap ${
                    k.scored === 0
                      ? 'text-[var(--node-dosha)]'
                      : k.scored >= k.maxPoints * 0.7
                      ? 'text-[var(--node-yoga)]'
                      : 'text-[var(--accent)]'
                  }`}
                >
                  {k.scored} / {k.maxPoints}
                </td>
                <td className="py-2.5 text-[var(--text-secondary)]">{k.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
