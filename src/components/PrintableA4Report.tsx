import React from 'react';
import { Printer } from 'lucide-react';
import { ChartStyle, ReportConfig, VargaKey, VedicChartResult } from '../types/vedic';
import { VARGA_META } from '../engine/constants';
import { formatUtcOffset } from '../data/cities';
import { KundaliChart } from './SouthIndianChart';
import { calculateAshtakavarga, calculateSadeSati } from '../engine/ashtakavarga';

interface PrintableA4ReportProps {
  chart: VedicChartResult;
  config: ReportConfig;
  onChangeConfig: (next: ReportConfig) => void;
  showControls?: boolean;
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export const A4ReportDocument: React.FC<{ chart: VedicChartResult; config: ReportConfig }> = ({
  chart,
  config,
}) => {
  const retroMap = Object.fromEntries(chart.planets.map((p) => [p.key, p.isRetrograde]));
  const av = config.includeAshtakavarga ? calculateAshtakavarga(chart) : null;
  const sadeSati = config.includeAshtakavarga ? calculateSadeSati(chart) : null;

  return (
    <div
      className="a4-sheet mx-auto bg-white text-[#1b1a17] border border-[#ddd7cc] shadow-md rounded-md p-8 max-w-[210mm]"
      style={{ fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif' }}
    >
      {/* Report Header */}
      <header className="pb-5 mb-6 border-b border-[#c9bfa9] flex flex-wrap items-end justify-between gap-4 print-avoid-break">
        <div>
          <p className="text-[11px] font-medium tracking-wider uppercase text-[#9a5a0c]">
            Surya-Patra · Vedic Janma Kundali
          </p>
          <h1
            className="text-3xl font-semibold text-[#1b1a17] mt-1"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            {chart.profile.name}
          </h1>
          {config.reportSubtitle && (
            <p className="text-xs text-[#5d5549] mt-0.5">{config.reportSubtitle}</p>
          )}
        </div>
        <div className="text-right text-xs text-[#4e473c] space-y-0.5 tabular-nums">
          <p>
            <strong>Date:</strong> {chart.profile.birthDate} ·{' '}
            {chart.profile.isTimeUnknown ? 'Time Unknown (12:00)' : chart.profile.birthTime}
          </p>
          <p>
            <strong>Place:</strong> {chart.profile.placeName}
          </p>
          <p>
            <strong>Coords:</strong> {chart.profile.latitude.toFixed(4)}°N, {chart.profile.longitude.toFixed(4)}°E ·{' '}
            {formatUtcOffset(chart.profile.utcOffsetMinutes)}
          </p>
          <p>
            <strong>Ayanamsha:</strong> {chart.ayanamshaLabel} ({chart.ayanamshaDegrees.toFixed(4)}°) ·{' '}
            {chart.profile.nodeMode === 'true' ? 'True' : 'Mean'} Nodes
          </p>
        </div>
      </header>

      {/* Section: Overview & D1 Chart */}
      {config.includeOverview && (
        <section className="mb-8 print-avoid-break">
          <h2
            className="text-lg font-semibold text-[#1b1a17] border-b border-[#e5dfd4] pb-1.5 mb-4"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            Lagna & Janma Rashi Overview
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="max-w-[290px] mx-auto w-full">
              <KundaliChart style={config.chartStyle} chart={chart.vargas.D1} forceLight retrogradeMap={retroMap} />
            </div>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="border border-[#e5dfd4] rounded p-2.5 bg-[#fbfaf8]">
                  <p className="text-[#6d6458]">Lagna (Ascendant)</p>
                  <p className="font-semibold text-sm mt-0.5">
                    {chart.ascendant.rashiName} ({chart.ascendant.dms})
                  </p>
                  <p className="text-[#6d6458]">{chart.ascendant.nakshatraName} · Pada {chart.ascendant.pada}</p>
                </div>
                <div className="border border-[#e5dfd4] rounded p-2.5 bg-[#fbfaf8]">
                  <p className="text-[#6d6458]">Janma Rashi (Moon)</p>
                  <p className="font-semibold text-sm mt-0.5">
                    {chart.planets.find((p) => p.key === 'Moon')?.rashiName}
                  </p>
                  <p className="text-[#6d6458]">
                    {chart.panchang.nakshatraName} · Pada {chart.panchang.nakshatraPada}
                  </p>
                </div>
              </div>
              <div className="border border-[#e5dfd4] rounded p-2.5 bg-[#fbfaf8]">
                <p className="text-[#6d6458]">Active Vimshottari Dasha</p>
                <p className="font-semibold text-sm mt-0.5">
                  {chart.vimshottari.activeMahadasha || '—'} / {chart.vimshottari.activeAntardasha || '—'} /{' '}
                  {chart.vimshottari.activePratyantardasha || '—'}
                </p>
                <p className="text-[#6d6458] mt-0.5">{chart.vimshottari.balanceSummary}</p>
              </div>
              <div className="border border-[#e5dfd4] rounded p-2.5 bg-[#fbfaf8]">
                <p className="text-[#6d6458]">Summary</p>
                <p className="mt-0.5 text-[#363129]">
                  {chart.yogasAndDoshas.filter((y) => y.category === 'yoga').length} classical Yogas and{' '}
                  {chart.yogasAndDoshas.filter((y) => y.category === 'dosha').length} Dosha indicators identified across the 12 Bhāvas.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section: Planetary Positions */}
      {config.includePlanets && (
        <section className="mb-8 print-avoid-break">
          <h2
            className="text-lg font-semibold text-[#1b1a17] border-b border-[#e5dfd4] pb-1.5 mb-3"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            Sidereal Planetary Positions (Graha Sthiti)
          </h2>
          <table className="w-full text-[11px] border-collapse tabular-nums">
            <thead>
              <tr className="border-b border-[#c9bfa9] text-left text-[#5d5549]">
                <th className="py-1.5 pr-2">Graha</th>
                <th className="py-1.5 pr-2">Rashi</th>
                <th className="py-1.5 pr-2">Degree</th>
                <th className="py-1.5 pr-2">Nakshatra (Pada)</th>
                <th className="py-1.5 pr-2">Lord</th>
                <th className="py-1.5 pr-2">H (WS/Ch)</th>
                <th className="py-1.5 pr-2">Dignity</th>
                <th className="py-1.5">State</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#eee9df]">
                <td className="py-1.5 pr-2 font-semibold text-[#9a5a0c]">Ascendant</td>
                <td className="py-1.5 pr-2">{chart.ascendant.rashiName}</td>
                <td className="py-1.5 pr-2">{chart.ascendant.dms}</td>
                <td className="py-1.5 pr-2">
                  {chart.ascendant.nakshatraName} ({chart.ascendant.pada})
                </td>
                <td className="py-1.5 pr-2">{chart.ascendant.rashiLord}</td>
                <td className="py-1.5 pr-2">1 / 1</td>
                <td className="py-1.5 pr-2">Lagna</td>
                <td className="py-1.5">Direct</td>
              </tr>
              {chart.planets.map((p) => (
                <tr key={p.key} className="border-b border-[#eee9df]">
                  <td className="py-1.5 pr-2 font-semibold">{p.name}</td>
                  <td className="py-1.5 pr-2">{p.rashiName}</td>
                  <td className="py-1.5 pr-2">{p.dms}</td>
                  <td className="py-1.5 pr-2">
                    {p.nakshatraName} ({p.pada})
                  </td>
                  <td className="py-1.5 pr-2">{p.rashiLord}</td>
                  <td className="py-1.5 pr-2">
                    {p.houseWholeSign} / {p.houseBhavaChalit}
                  </td>
                  <td className="py-1.5 pr-2">{p.dignity}</td>
                  <td className="py-1.5">
                    {p.isRetrograde ? 'Retrograde' : 'Direct'}
                    {p.isCombust ? ', Combust' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Section: Panchang */}
      {config.includePanchang && (
        <section className="mb-8 print-avoid-break">
          <h2
            className="text-lg font-semibold text-[#1b1a17] border-b border-[#e5dfd4] pb-1.5 mb-3"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            Birth Panchang
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] tabular-nums">
            {[
              ['Vara', chart.panchang.vara],
              ['Tithi', `${chart.panchang.tithiName} (${chart.panchang.paksha})`],
              ['Nakshatra', `${chart.panchang.nakshatraName} (P${chart.panchang.nakshatraPada})`],
              ['Yoga', `${chart.panchang.yogaName} (#${chart.panchang.yogaNumber})`],
              ['Karana', chart.panchang.karanaName],
              ['Sunrise / Sunset', `${chart.panchang.sunriseLocal.slice(0, 5)} / ${chart.panchang.sunsetLocal.slice(0, 5)}`],
              ['Rahu Kaal', chart.panchang.rahuKaal],
              ['Abhijit Muhurta', chart.panchang.abhijitMuhurta],
            ].map(([label, value]) => (
              <div key={label} className="border border-[#e5dfd4] rounded p-2 bg-[#fbfaf8]">
                <p className="text-[#6d6458]">{label}</p>
                <p className="font-semibold mt-0.5 text-[#1b1a17]">{value}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section: Bhava Chalit */}
      {config.includeBhavaChalit && (
        <section className="mb-8 print-avoid-break">
          <h2
            className="text-lg font-semibold text-[#1b1a17] border-b border-[#e5dfd4] pb-1.5 mb-3"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            Bhava Chalit & Planetary Aspects
          </h2>
          <table className="w-full text-[11px] border-collapse tabular-nums">
            <thead>
              <tr className="border-b border-[#c9bfa9] text-left text-[#5d5549]">
                <th className="py-1 pr-2">Bhāva</th>
                <th className="py-1 pr-2">Rashi / Lord</th>
                <th className="py-1 pr-2">Mid Cusp</th>
                <th className="py-1 pr-2">Occupants (WS)</th>
                <th className="py-1">Aspected By</th>
              </tr>
            </thead>
            <tbody>
              {chart.bhavas.map((b) => (
                <tr key={b.house} className="border-b border-[#eee9df]">
                  <td className="py-1 pr-2 font-semibold">
                    {b.house}. {b.sanskrit}
                  </td>
                  <td className="py-1 pr-2">
                    {b.rashiName} ({b.rashiLord})
                  </td>
                  <td className="py-1 pr-2">{b.cuspMid.toFixed(2)}°</td>
                  <td className="py-1 pr-2">
                    {b.occupantsWholeSign.length ? b.occupantsWholeSign.join(', ') : '—'}
                  </td>
                  <td className="py-1">{b.aspectedBy.length ? b.aspectedBy.join(', ') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Section: Selected Shodashavarga Charts */}
      {config.includeVargas && config.selectedVargas.length > 0 && (
        <section className="mb-8 print-page-break">
          <h2
            className="text-lg font-semibold text-[#1b1a17] border-b border-[#e5dfd4] pb-1.5 mb-4"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            Divisional Charts (Shodashavarga)
          </h2>
          <div className="grid grid-cols-2 gap-5">
            {config.selectedVargas.map((vk) => {
              const v = chart.vargas[vk];
              return (
                <div key={vk} className="border border-[#e5dfd4] rounded p-3 bg-[#fbfaf8] print-avoid-break">
                  <div className="flex items-baseline justify-between mb-2">
                    <p className="text-xs font-semibold text-[#1b1a17]">
                      {v.key} · {v.title}
                    </p>
                    <p className="text-[10px] text-[#6d6458]">{v.sanskrit}</p>
                  </div>
                  <div className="max-w-[230px] mx-auto">
                    <KundaliChart style={config.chartStyle} chart={v} compact forceLight retrogradeMap={retroMap} />
                  </div>
                  <p className="text-[10px] text-[#5d5549] mt-2 text-center">{v.focus}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Section: Vimshottari Dasha */}
      {config.includeDasha && (
        <section className="mb-8 print-avoid-break">
          <h2
            className="text-lg font-semibold text-[#1b1a17] border-b border-[#e5dfd4] pb-1.5 mb-3"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            Vimshottari Mahadasha Timeline
          </h2>
          <p className="text-[11px] text-[#5d5549] mb-2">{chart.vimshottari.balanceSummary}</p>
          <table className="w-full text-[11px] border-collapse tabular-nums">
            <thead>
              <tr className="border-b border-[#c9bfa9] text-left text-[#5d5549]">
                <th className="py-1 pr-2">Mahadasha Lord</th>
                <th className="py-1 pr-2">Years</th>
                <th className="py-1 pr-2">Start Date</th>
                <th className="py-1 pr-2">End Date</th>
                <th className="py-1">Status</th>
              </tr>
            </thead>
            <tbody>
              {chart.vimshottari.mahadashas.map((md, i) => (
                <tr key={`${md.lord}-${i}`} className="border-b border-[#eee9df]">
                  <td className="py-1 pr-2 font-semibold">{md.lord}</td>
                  <td className="py-1 pr-2">{md.years}</td>
                  <td className="py-1 pr-2">{fmtDate(md.start)}</td>
                  <td className="py-1 pr-2">{fmtDate(md.end)}</td>
                  <td className="py-1 font-medium text-[#9a5a0c]">
                    {md.isActive ? 'Active' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Section: Yogas & Doshas */}
      {config.includeYogas && (
        <section className="mb-6 print-avoid-break">
          <h2
            className="text-lg font-semibold text-[#1b1a17] border-b border-[#e5dfd4] pb-1.5 mb-3"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            Classical Yogas & Dosha Indicators
          </h2>
          <div className="space-y-2.5 text-[11px]">
            {chart.yogasAndDoshas.map((item) => (
              <div key={item.id} className="border border-[#e5dfd4] rounded p-2.5 bg-[#fbfaf8]">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-semibold text-[#1b1a17]">
                    {item.name} <span className="font-normal text-[#6d6458]">({item.sanskrit})</span>
                  </p>
                  <span
                    className={`font-medium ${
                      item.category === 'yoga' ? 'text-[#117852]' : 'text-[#a83e18]'
                    }`}
                  >
                    {item.category === 'yoga' ? 'Yoga' : 'Dosha'} · {item.strength}
                  </span>
                </div>
                <p className="text-[#363129] mt-1">{item.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section: Ashtakavarga & Sade Sati */}
      {config.includeAshtakavarga && av && sadeSati && (
        <section className="mb-8 print-avoid-break">
          <h2
            className="text-lg font-semibold text-[#1b1a17] border-b border-[#e5dfd4] pb-1.5 mb-3"
            style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
          >
            Sarvashtakavarga & Sade Sati
          </h2>
          <p className="text-[11px] text-[#363129] mb-2">
            <strong>Sade Sati Status:</strong> {sadeSati.phase} — {sadeSati.description}
          </p>
          <div className="grid grid-cols-6 gap-1.5 text-[10px] text-center tabular-nums">
            {av.sarvaByHouse.map((val, idx) => (
              <div key={idx} className="border border-[#e5dfd4] rounded p-1.5 bg-[#fbfaf8]">
                <div className="text-[#6d6458]">House {idx + 1}</div>
                <div className="font-semibold text-xs text-[#1b1a17]">{val}</div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-[#6d6458] mt-1.5">
            Total bindus: {av.totalBindus} · Strongest House: H{av.strongestHouse} · Lowest House: H{av.weakestHouse}
          </p>
        </section>
      )}

      <footer className="pt-4 border-t border-[#e5dfd4] text-[10px] text-[#6d6458] flex flex-wrap items-center justify-between gap-2">
        <span>Generated offline by Surya-Patra · {new Date().toLocaleDateString('en-GB')}</span>
        <span>Lahiri Ayanamsha · Authoritative desktop/mobile builds preserve Swiss Ephemeris (AGPL-3.0-or-later)</span>
      </footer>
    </div>
  );
};

export const ReportsSection: React.FC<PrintableA4ReportProps> = ({
  chart,
  config,
  onChangeConfig,
}) => {
  const toggleSection = (key: keyof ReportConfig) => {
    onChangeConfig({ ...config, [key]: !config[key] });
  };

  const toggleVarga = (vk: VargaKey) => {
    const exists = config.selectedVargas.includes(vk);
    const next = exists
      ? config.selectedVargas.filter((x) => x !== vk)
      : [...config.selectedVargas, vk];
    onChangeConfig({ ...config, selectedVargas: next });
  };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2.5">
              Report Sections to Include
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(
                [
                  ['includeOverview', 'Lagna & Overview'],
                  ['includePlanets', 'Planetary Positions'],
                  ['includePanchang', 'Birth Panchang'],
                  ['includeBhavaChalit', 'Bhava Chalit & Aspects'],
                  ['includeVargas', 'Divisional Charts'],
                  ['includeDasha', 'Vimshottari Dasha'],
                  ['includeYogas', 'Yogas & Doshas'],
                  ['includeAshtakavarga', 'Ashtakavarga & Sade Sati'],
                ] as Array<[keyof ReportConfig, string]>
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] cursor-pointer select-none hover:border-[var(--accent)]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(config[key])}
                    onChange={() => toggleSection(key)}
                    className="accent-[var(--accent)] w-3.5 h-3.5"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          {config.includeVargas && (
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Select Shodashavarga Charts ({config.selectedVargas.length} / 16)
                </span>
                <div className="flex gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig({ ...config, selectedVargas: VARGA_META.map((v) => v.key) })
                    }
                    className="text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    Select All 16
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeConfig({ ...config, selectedVargas: ['D1', 'D9', 'D10', 'D12'] })
                    }
                    className="text-[var(--text-secondary)] hover:underline cursor-pointer"
                  >
                    Core Four
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {VARGA_META.map((vm) => {
                  const active = config.selectedVargas.includes(vm.key);
                  return (
                    <button
                      key={vm.key}
                      type="button"
                      onClick={() => toggleVarga(vm.key)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                          : 'border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {vm.key}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t lg:border-t-0 lg:border-l border-[var(--border-hairline)] pt-4 lg:pt-0 lg:pl-5">
          <div>
            <span className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
              Chart Style in PDF
            </span>
            <div className="inline-flex w-full rounded-full border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-0.5 text-xs">
              {(['north', 'south'] as ChartStyle[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, chartStyle: st })}
                  className={`flex-1 rounded-full py-1.5 font-medium cursor-pointer transition-colors ${
                    config.chartStyle === st
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {st === 'north' ? 'North Indian' : 'South Indian'}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Report Subtitle</span>
            <input
              type="text"
              value={config.reportSubtitle}
              onChange={(e) => onChangeConfig({ ...config, reportSubtitle: e.target.value })}
              placeholder="e.g., Personal Jyotisha Record"
              className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] px-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
            />
          </label>
          <p className="text-[11px] text-[var(--text-muted)]">
            Printing always renders in crisp light-mode A4 portrait layout regardless of your active Dark Obsidian or Light Parchment screen theme.
          </p>
          <button
            type="button"
            onClick={() => window.print()}
            className="w-full rounded-full bg-[var(--accent)] text-[var(--accent-ink)] px-5 py-2.5 text-xs font-semibold hover:opacity-92 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print / Save A4 PDF
          </button>
        </div>
      </div>

      {/* Live Light-Mode A4 Preview */}
      <div className="pt-4 border-t border-[var(--border-hairline)]">
        <p className="text-xs text-[var(--text-muted)] mb-3">
          Live Light-Mode A4 Preview
        </p>
        <div className="rounded-xl bg-[#e7e4dd] p-4 sm:p-6 overflow-x-auto">
          <A4ReportDocument chart={chart} config={config} />
        </div>
      </div>
    </div>
  );
};
