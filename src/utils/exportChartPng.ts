import { PlanetKey, VargaChartData } from '../types/vedic';
import { PLANET_META, RASHIS } from '../engine/constants';

/**
 * Exports any North Indian Diamond Varga chart as a crisp high-resolution PNG
 * directly offline via HTML5 Canvas (no external libraries or server calls).
 */
export function exportVargaChartToPng(
  chart: VargaChartData,
  profileName: string,
  retrogradeMap?: Partial<Record<PlanetKey, boolean>>,
): void {
  const size = 1000;
  const pad = 80;
  const box = size - pad * 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size + 70;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Light parchment print-friendly background
  ctx.fillStyle = '#fbfaf8';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header
  ctx.fillStyle = '#1b1a17';
  ctx.font = '600 28px "Source Serif 4", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${chart.key} · ${chart.title} (${chart.sanskrit})`, size / 2, 46);
  ctx.fillStyle = '#5f594f';
  ctx.font = '400 18px "Inter", Arial, sans-serif';
  ctx.fillText(`${profileName} — Ascendant: ${RASHIS[chart.ascendantSign].name}`, size / 2, size + 36);

  ctx.save();
  ctx.translate(pad, pad);
  const scale = box / 400;
  ctx.scale(scale, scale);

  // Outer square
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#9a5a0c';
  ctx.lineWidth = 2.4;
  ctx.fillRect(0, 0, 400, 400);
  ctx.strokeRect(0, 0, 400, 400);

  // Diagonals
  ctx.strokeStyle = '#6c6356';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(400, 400);
  ctx.moveTo(400, 0);
  ctx.lineTo(0, 400);
  ctx.stroke();

  // Inner diamond
  ctx.strokeStyle = '#9a5a0c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(200, 0);
  ctx.lineTo(400, 200);
  ctx.lineTo(200, 400);
  ctx.lineTo(0, 200);
  ctx.closePath();
  ctx.stroke();

  const centers: Record<number, { x: number; y: number; sx: number; sy: number }> = {
    1: { x: 200, y: 102, sx: 200, sy: 162 },
    2: { x: 100, y: 48, sx: 100, sy: 82 },
    3: { x: 42, y: 102, sx: 78, sy: 104 },
    4: { x: 106, y: 200, sx: 162, sy: 204 },
    5: { x: 42, y: 298, sx: 78, sy: 300 },
    6: { x: 100, y: 352, sx: 100, sy: 320 },
    7: { x: 200, y: 298, sx: 200, sy: 244 },
    8: { x: 300, y: 352, sx: 300, sy: 320 },
    9: { x: 358, y: 298, sx: 322, sy: 300 },
    10: { x: 294, y: 200, sx: 238, sy: 204 },
    11: { x: 358, y: 102, sx: 322, sy: 104 },
    12: { x: 300, y: 48, sx: 300, sy: 82 },
  };

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let house = 1; house <= 12; house++) {
    const rashiNum = ((chart.ascendantSign + house - 1) % 12) + 1;
    const bodies = chart.housePlanets[house] || [];
    const c = centers[house];

    ctx.fillStyle = '#6b6257';
    ctx.font = '600 12px "Inter", Arial, sans-serif';
    ctx.fillText(String(rashiNum), c.sx, c.sy);

    const perRow = bodies.length >= 4 ? 2 : 1;
    bodies.forEach((b, bIdx) => {
      const row = Math.floor(bIdx / perRow);
      const totalRows = Math.ceil(bodies.length / perRow);
      const col = bIdx % perRow;
      const inRow = Math.min(perRow, bodies.length - row * perRow);
      const dx = inRow === 2 ? (col === 0 ? -22 : 22) : 0;
      const dy = (row - (totalRows - 1) / 2) * 18;
      const label = b === 'Asc' ? 'Asc' : `${PLANET_META[b].abbr}${retrogradeMap?.[b] ? '(R)' : ''}`;
      ctx.fillStyle = b === 'Asc' ? '#9a5a0c' : b === 'Rahu' || b === 'Ketu' ? '#1b1a17' : '#1a5ea8';
      ctx.font = b === 'Asc' ? '700 14.5px "Inter", Arial, sans-serif' : '600 14.5px "Inter", Arial, sans-serif';
      ctx.fillText(label, c.x + dx, c.y + dy);
    });
  }

  ctx.restore();

  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const safeName = profileName.replace(/[^a-z0-9-_]+/gi, '_').toLowerCase();
  link.download = `surya-patra_${safeName}_${chart.key}.png`;
  link.href = url;
  link.click();
}
