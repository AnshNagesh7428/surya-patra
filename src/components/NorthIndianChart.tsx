import React from 'react';
import { BodyKey, PlanetKey, VargaChartData } from '../types/vedic';
import { PLANET_META, RASHIS } from '../engine/constants';

export interface NorthIndianChartProps {
  chart: VargaChartData;
  size?: number | string;
  compact?: boolean;
  forceLight?: boolean;
  retrogradeMap?: Partial<Record<PlanetKey, boolean>>;
  transitSigns?: Partial<Record<PlanetKey, number>>;
  onSelectHouse?: (house: number) => void;
  svgId?: string;
}

/**
 * Standard North Indian Diamond Kundali geometry (400×400 coordinate space).
 * Houses are fixed counter-clockwise starting from top diamond = House 1 (Ascendant).
 */
const HOUSE_CENTERS: Record<number, { x: number; y: number; signX: number; signY: number }> = {
  1: { x: 200, y: 102, signX: 200, signY: 162 },
  2: { x: 100, y: 48, signX: 100, signY: 82 },
  3: { x: 42, y: 102, signX: 78, signY: 104 },
  4: { x: 106, y: 200, signX: 162, signY: 204 },
  5: { x: 42, y: 298, signX: 78, signY: 300 },
  6: { x: 100, y: 352, signX: 100, signY: 320 },
  7: { x: 200, y: 298, signX: 200, signY: 244 },
  8: { x: 300, y: 352, signX: 300, signY: 320 },
  9: { x: 358, y: 298, signX: 322, signY: 300 },
  10: { x: 294, y: 200, signX: 238, signY: 204 },
  11: { x: 358, y: 102, signX: 322, signY: 104 },
  12: { x: 300, y: 48, signX: 300, signY: 82 },
};

const HOUSE_POLYGONS: Record<number, string> = {
  1: '200,0 300,100 200,200 100,100',
  2: '0,0 200,0 100,100',
  3: '0,0 100,100 0,200',
  4: '100,100 200,200 100,300 0,200',
  5: '0,200 100,300 0,400',
  6: '0,400 100,300 200,400',
  7: '200,200 300,300 200,400 100,300',
  8: '200,400 300,300 400,400',
  9: '300,300 400,200 400,400',
  10: '200,200 300,100 400,200 300,300',
  11: '300,100 400,0 400,200',
  12: '200,0 400,0 300,100',
};

function formatBodyToken(body: BodyKey, retrogradeMap?: Partial<Record<PlanetKey, boolean>>): string {
  if (body === 'Asc') return 'Asc';
  const abbr = PLANET_META[body].abbr;
  return retrogradeMap?.[body] ? `${abbr}(R)` : abbr;
}

export const NorthIndianChart: React.FC<NorthIndianChartProps> = ({
  chart,
  size = '100%',
  compact = false,
  forceLight = false,
  retrogradeMap,
  transitSigns,
  onSelectHouse,
  svgId,
}) => {
  const strokeColor = forceLight ? '#4b4338' : 'var(--chart-line)';
  const accentStroke = forceLight ? '#9a5a0c' : 'var(--chart-line-strong)';
  const bgFill = forceLight ? '#fbfaf8' : 'var(--chart-fill)';
  const textPrimary = forceLight ? '#1b1a17' : 'var(--text-primary)';
  const textMuted = forceLight ? '#6b6257' : 'var(--text-muted)';
  const grahaColor = forceLight ? '#1a5ea8' : 'var(--node-graha)';
  const ascColor = forceLight ? '#9a5a0c' : 'var(--accent)';
  const transitColor = forceLight ? '#117852' : 'var(--node-yoga)';

  // Group transiting planets by house index (1..12) relative to chart ascendant
  const houseTransits: Record<number, PlanetKey[]> = {};
  if (transitSigns) {
    (Object.entries(transitSigns) as Array<[PlanetKey, number]>).forEach(([pk, sign]) => {
      const h = ((sign - chart.ascendantSign + 12) % 12) + 1;
      if (!houseTransits[h]) houseTransits[h] = [];
      houseTransits[h].push(pk);
    });
  }

  return (
    <svg
      id={svgId}
      viewBox="0 0 400 400"
      width={size}
      height={size}
      role="img"
      aria-label={`${chart.key} ${chart.title} North Indian Diamond Chart`}
      className="block max-w-full h-auto select-none"
      style={{ fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif' }}
    >
      {/* Background square */}
      <rect x="0" y="0" width="400" height="400" rx="8" fill={bgFill} stroke={accentStroke} strokeWidth="2.2" />

      {/* Interactive House Polygons */}
      {Object.entries(HOUSE_POLYGONS).map(([hStr, points]) => {
        const house = Number(hStr);
        return (
          <polygon
            key={house}
            points={points}
            fill="transparent"
            className={onSelectHouse ? 'cursor-pointer transition-colors hover:fill-[var(--accent-soft)]' : ''}
            onClick={onSelectHouse ? () => onSelectHouse(house) : undefined}
          />
        );
      })}

      {/* Outer diagonals & inner diamond */}
      <line x1="0" y1="0" x2="400" y2="400" stroke={strokeColor} strokeWidth="1.4" />
      <line x1="400" y1="0" x2="0" y2="400" stroke={strokeColor} strokeWidth="1.4" />
      <polygon points="200,0 400,200 200,400 0,200" fill="none" stroke={accentStroke} strokeWidth="1.7" />

      {/* Rashi numbers & Planet placements per house */}
      {Array.from({ length: 12 }, (_, idx) => {
        const house = idx + 1;
        const rashiNum = ((chart.ascendantSign + idx) % 12) + 1;
        const bodies = chart.housePlanets[house] || [];
        const transits = houseTransits[house] || [];
        const c = HOUSE_CENTERS[house];
        const fontSize = compact ? 13 : bodies.length > 4 ? 13.5 : 15;
        const perRow = bodies.length >= 4 ? 2 : 1;
        const yOffset = transits.length > 0 ? -9 : 0;

        // Place transit label slightly away from the sign number toward open house space
        const transitY =
          house === 1
            ? 128
            : house === 7
            ? 334
            : house === 2 || house === 12
            ? 24
            : house === 6 || house === 8
            ? 382
            : house === 4 || house === 10
            ? 238
            : house === 3 || house === 11
            ? 136
            : 332;
        const transitX =
          house === 3 || house === 5
            ? 42
            : house === 9 || house === 11
            ? 358
            : c.x;

        return (
          <g key={house} pointerEvents="none">
            <text
              x={c.signX}
              y={c.signY}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={compact ? 11.5 : 12}
              fontWeight="600"
              fill={textMuted}
            >
              {rashiNum}
            </text>

            {bodies.map((b, bIdx) => {
              const row = Math.floor(bIdx / perRow);
              const totalRows = Math.ceil(bodies.length / perRow);
              const col = bIdx % perRow;
              const itemsInRow = Math.min(perRow, bodies.length - row * perRow);

              const dx = itemsInRow === 2 ? (col === 0 ? -22 : 22) : 0;
              const dy = (row - (totalRows - 1) / 2) * (compact ? 16 : 18) + yOffset;

              return (
                <text
                  key={`${house}-${b}`}
                  x={c.x + dx}
                  y={c.y + dy}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={fontSize}
                  fontWeight={b === 'Asc' ? '700' : '600'}
                  fill={b === 'Asc' ? ascColor : b === 'Rahu' || b === 'Ketu' ? textPrimary : grahaColor}
                >
                  {formatBodyToken(b, retrogradeMap)}
                </text>
              );
            })}

            {transits.length > 0 && (
              <text
                x={transitX}
                y={transitY}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={compact ? 8 : 9.2}
                fontWeight="600"
                fill={transitColor}
              >
                T: {transits.map((t) => PLANET_META[t].abbr).join(' ')}
              </text>
            )}
          </g>
        );
      })}

      {/* Center subtle watermark label */}
      <text
        x="200"
        y="196"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="11"
        fontWeight="600"
        fill={textMuted}
        opacity="0.7"
      >
        {chart.key}
      </text>
      <text
        x="200"
        y="211"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="9"
        fill={textMuted}
        opacity="0.6"
      >
        {RASHIS[chart.ascendantSign].sanskrit}
      </text>
    </svg>
  );
};
