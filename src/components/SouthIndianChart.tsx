import React from 'react';
import { BodyKey, ChartStyle, PlanetKey, VargaChartData } from '../types/vedic';
import { PLANET_META, RASHIS } from '../engine/constants';
import { NorthIndianChart } from './NorthIndianChart';

export interface SouthIndianChartProps {
  chart: VargaChartData;
  size?: number | string;
  compact?: boolean;
  forceLight?: boolean;
  retrogradeMap?: Partial<Record<PlanetKey, boolean>>;
  transitSigns?: Partial<Record<PlanetKey, number>>;
  onSelectHouse?: (house: number) => void;
}

/**
 * Standard South Indian fixed-sign layout (clockwise starting at Pisces top-left).
 * 4x4 grid (each cell = 100×100 in 400×400 viewBox), middle 2x2 is open title block.
 */
const SIGN_CELLS: Array<{ sign: number; col: number; row: number }> = [
  { sign: 11, col: 0, row: 0 }, // Pisces
  { sign: 0, col: 1, row: 0 },  // Aries
  { sign: 1, col: 2, row: 0 },  // Taurus
  { sign: 2, col: 3, row: 0 },  // Gemini
  { sign: 3, col: 3, row: 1 },  // Cancer
  { sign: 4, col: 3, row: 2 },  // Leo
  { sign: 5, col: 3, row: 3 },  // Virgo
  { sign: 6, col: 2, row: 3 },  // Libra
  { sign: 7, col: 1, row: 3 },  // Scorpio
  { sign: 8, col: 0, row: 3 },  // Sagittarius
  { sign: 9, col: 0, row: 2 },  // Capricorn
  { sign: 10, col: 0, row: 1 }, // Aquarius
];

function fmtToken(body: BodyKey, retrogradeMap?: Partial<Record<PlanetKey, boolean>>): string {
  if (body === 'Asc') return 'Asc';
  const abbr = PLANET_META[body].abbr;
  return retrogradeMap?.[body] ? `${abbr}(R)` : abbr;
}

export const SouthIndianChart: React.FC<SouthIndianChartProps> = ({
  chart,
  size = '100%',
  compact = false,
  forceLight = false,
  retrogradeMap,
  transitSigns,
  onSelectHouse,
}) => {
  const strokeColor = forceLight ? '#4b4338' : 'var(--chart-line)';
  const accentStroke = forceLight ? '#9a5a0c' : 'var(--chart-line-strong)';
  const bgFill = forceLight ? '#fbfaf8' : 'var(--chart-fill)';
  const textPrimary = forceLight ? '#1b1a17' : 'var(--text-primary)';
  const textMuted = forceLight ? '#6b6257' : 'var(--text-muted)';
  const grahaColor = forceLight ? '#1a5ea8' : 'var(--node-graha)';
  const ascColor = forceLight ? '#9a5a0c' : 'var(--accent)';
  const transitColor = forceLight ? '#117852' : 'var(--node-yoga)';

  // Build sign -> bodies map
  const signBodies: Record<number, BodyKey[]> = {};
  for (let s = 0; s < 12; s++) signBodies[s] = [];
  signBodies[chart.ascendantSign].push('Asc');
  (Object.entries(chart.positions) as Array<[PlanetKey, number]>).forEach(([pk, s]) => {
    signBodies[s].push(pk);
  });

  // Build sign -> transit planets map
  const signTransits: Record<number, PlanetKey[]> = {};
  if (transitSigns) {
    (Object.entries(transitSigns) as Array<[PlanetKey, number]>).forEach(([pk, s]) => {
      if (!signTransits[s]) signTransits[s] = [];
      signTransits[s].push(pk);
    });
  }

  return (
    <svg
      viewBox="0 0 400 400"
      width={size}
      height={size}
      role="img"
      aria-label={`${chart.key} ${chart.title} South Indian Square Chart`}
      className="block max-w-full h-auto select-none"
      style={{ fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif' }}
    >
      <rect x="0" y="0" width="400" height="400" rx="8" fill={bgFill} stroke={accentStroke} strokeWidth="2.2" />

      {SIGN_CELLS.map(({ sign, col, row }) => {
        const x = col * 100;
        const y = row * 100;
        const isAsc = sign === chart.ascendantSign;
        const house = ((sign - chart.ascendantSign + 12) % 12) + 1;
        const bodies = signBodies[sign] || [];
        const transits = signTransits[sign] || [];

        return (
          <g
            key={sign}
            className={onSelectHouse ? 'cursor-pointer' : ''}
            onClick={onSelectHouse ? () => onSelectHouse(house) : undefined}
          >
            <rect
              x={x}
              y={y}
              width="100"
              height="100"
              fill={isAsc ? (forceLight ? 'rgba(154,90,12,0.06)' : 'rgba(227,164,75,0.08)') : 'transparent'}
              stroke={strokeColor}
              strokeWidth="1.2"
              className={onSelectHouse ? 'hover:fill-[var(--accent-soft)] transition-colors' : ''}
            />

            {/* Traditional diagonal corner slashes for Ascendant box */}
            {isAsc && (
              <>
                <line x1={x} y1={y + 18} x2={x + 18} y2={y} stroke={accentStroke} strokeWidth="1.6" />
                <line x1={x} y1={y + 26} x2={x + 26} y2={y} stroke={accentStroke} strokeWidth="1.1" />
              </>
            )}

            {/* Sign short name & house number */}
            <text x={x + 8} y={y + 16} fontSize={compact ? 8.5 : 9.5} fill={textMuted} fontWeight="500">
              {RASHIS[sign].sanskrit.slice(0, 3)}
            </text>
            <text x={x + 92} y={y + 16} textAnchor="end" fontSize={compact ? 8.5 : 9.5} fill={textMuted}>
              H{house}
            </text>

            {/* Natal Bodies */}
            <g transform={`translate(${x + 50}, ${y + (transits.length > 0 ? 43 : 54)})`}>
              {bodies.map((b, idx) => {
                const perRow = bodies.length >= 4 ? 3 : bodies.length >= 2 ? 2 : 1;
                const r = Math.floor(idx / perRow);
                const c = idx % perRow;
                const totalRows = Math.ceil(bodies.length / perRow);
                const inRow = Math.min(perRow, bodies.length - r * perRow);
                const dx = (c - (inRow - 1) / 2) * (perRow === 3 ? 28 : 34);
                const dy = (r - (totalRows - 1) / 2) * (compact ? 15 : 17);
                return (
                  <text
                    key={`${sign}-${b}`}
                    x={dx}
                    y={dy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize={compact ? 11 : 12.5}
                    fontWeight={b === 'Asc' ? '700' : '600'}
                    fill={b === 'Asc' ? ascColor : b === 'Rahu' || b === 'Ketu' ? textPrimary : grahaColor}
                  >
                    {fmtToken(b, retrogradeMap)}
                  </text>
                );
              })}
            </g>

            {/* Optional Transit Gochar Overlay */}
            {transits.length > 0 && (
              <text
                x={x + 50}
                y={y + 88}
                textAnchor="middle"
                fontSize={compact ? 8.5 : 9.5}
                fontWeight="600"
                fill={transitColor}
              >
                T: {transits.map((t) => PLANET_META[t].abbr).join(' ')}
              </text>
            )}
          </g>
        );
      })}

      {/* Center 2x2 Label Box */}
      <rect x="100" y="100" width="200" height="200" fill="none" stroke={accentStroke} strokeWidth="1.5" />
      <text
        x="200"
        y="186"
        textAnchor="middle"
        fontSize={compact ? 16 : 20}
        fontWeight="600"
        fill={textPrimary}
        style={{ fontFamily: '"Source Serif 4", Georgia, serif' }}
      >
        {chart.key} · {chart.title}
      </text>
      <text x="200" y="208" textAnchor="middle" fontSize={compact ? 10 : 12} fill={textMuted}>
        {chart.sanskrit}
      </text>
      <text x="200" y="228" textAnchor="middle" fontSize={compact ? 9.5 : 10.5} fill={ascColor} fontWeight="500">
        Lagna: {RASHIS[chart.ascendantSign].name}
      </text>
    </svg>
  );
};

export interface KundaliChartProps {
  style: ChartStyle;
  chart: VargaChartData;
  size?: number | string;
  compact?: boolean;
  forceLight?: boolean;
  retrogradeMap?: Partial<Record<PlanetKey, boolean>>;
  transitSigns?: Partial<Record<PlanetKey, number>>;
  onSelectHouse?: (house: number) => void;
}

export const KundaliChart: React.FC<KundaliChartProps> = ({ style, ...rest }) => {
  if (style === 'south') {
    return <SouthIndianChart {...rest} />;
  }
  return <NorthIndianChart {...rest} />;
};
