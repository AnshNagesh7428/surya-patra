import { CosmosEdge, CosmosGraphData, CosmosNode, VedicChartResult } from '../types/vedic';

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
}

/**
 * Projects a VedicChartResult into a GitaViśva-inspired 3D cosmic knowledge constellation.
 * Semantic rings:
 *   - Middle ecliptic ring (r=7.2, y=0): 12 Bhāva nodes (#e3a44b)
 *   - Inner orbital shell (r=3.6..5.2, slight y tilt): 9 Grahas (#4ea1ff)
 *   - Upper harmonic halo (y=3.1..4.2, r=4.8): Active Yogas (#22b57e)
 *   - Lower counterpoint halo (y=-3.2..-4.1, r=5.0): Active Doshas (#e06133)
 *   - Outer cardinal pillars (y=±0.8, r=10.6): 4 Purushartha Domains (#9b8ff2)
 *   - Temporal crown ring (y=5.4, r=3.8): Vimshottari Dasha Life Events (#f4f1eb)
 */
export function buildCosmosGraph(chart: VedicChartResult): CosmosGraphData {
  const nodes: CosmosNode[] = [];
  const edges: CosmosEdge[] = [];

  // 1. 12 Bhāva Nodes around the ecliptic ring
  const bhavaRadius = 7.4;
  chart.bhavas.forEach((b, idx) => {
    const angle = (idx / 12) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * bhavaRadius;
    const z = Math.sin(angle) * bhavaRadius;
    const y = Math.sin(angle * 2) * 0.28;

    nodes.push({
      id: `bhava-${b.house}`,
      label: `Bhāva ${b.house}`,
      sublabel: `${b.rashiName} · ${b.english}`,
      category: 'bhava',
      position: [x, y, z],
      size: b.house === 1 || b.house === 4 || b.house === 7 || b.house === 10 ? 0.56 : 0.44,
      summary: b.significations,
      details: [
        { label: 'Sanskrit', value: b.sanskrit },
        { label: 'Rashi', value: `${b.rashiName} (${b.rashiLord})` },
        { label: 'Purushartha', value: b.purushartha },
        { label: 'Occupants', value: b.occupantsWholeSign.length ? b.occupantsWholeSign.join(', ') : 'Empty' },
        { label: 'Aspected By', value: b.aspectedBy.length ? b.aspectedBy.join(', ') : 'None' },
      ],
      jumpSection: 'bhava',
      metaKey: String(b.house),
    });
  });

  // 2. 9 Graha Nodes placed near their occupied Bhāva sector
  const occCount: Record<number, number> = {};
  chart.planets.forEach((p) => {
    const hIdx = p.houseWholeSign - 1;
    const slot = occCount[p.houseWholeSign] || 0;
    occCount[p.houseWholeSign] = slot + 1;

    const baseAngle = (hIdx / 12) * Math.PI * 2 - Math.PI / 2;
    const angleOffset = (slot - 0.35) * 0.19;
    const r = 4.2 + (slot % 2) * 0.85;
    const x = Math.cos(baseAngle + angleOffset) * r;
    const z = Math.sin(baseAngle + angleOffset) * r;
    const y = 0.65 * Math.sin(hIdx * 0.9 + slot * 1.4) + (slot % 2 === 0 ? 0.35 : -0.35);

    nodes.push({
      id: `graha-${p.key}`,
      label: p.name,
      sublabel: `${p.rashiName} ${p.dms} · H${p.houseWholeSign}`,
      category: 'graha',
      position: [x, y, z],
      size: p.key === 'Sun' || p.key === 'Moon' ? 0.56 : 0.44,
      summary: `${p.karakatva}. Currently in ${p.dignity} dignity in ${p.nakshatraName} (Pada ${p.pada}).`,
      details: [
        { label: 'Position', value: `${p.rashiName} ${p.dms}${p.isRetrograde ? ' (R)' : ''}` },
        { label: 'Nakshatra', value: `${p.nakshatraName} · Pada ${p.pada}` },
        { label: 'Bhava', value: `Whole Sign H${p.houseWholeSign} / Chalit H${p.houseBhavaChalit}` },
        { label: 'Dignity', value: `${p.dignity}${p.isCombust ? ' · Combust' : ''}` },
        { label: 'Strength Index', value: `${p.strengthIndex} / 100` },
      ],
      jumpSection: 'planets',
      metaKey: p.key,
    });

    // Edge: occupancy
    edges.push({
      id: `edge-occ-${p.key}-h${p.houseWholeSign}`,
      from: `graha-${p.key}`,
      to: `bhava-${p.houseWholeSign}`,
      kind: 'occupancy',
      label: `${p.name} occupies Bhāva ${p.houseWholeSign}`,
      strength: 0.78,
    });

    // Edge: planetary aspects (limit visual density to strongest 7th + special aspects)
    p.aspectsPlanets.forEach((targetKey) => {
      if (p.key < targetKey) {
        edges.push({
          id: `edge-asp-${p.key}-${targetKey}`,
          from: `graha-${p.key}`,
          to: `graha-${targetKey}`,
          kind: 'aspect',
          label: `${p.name} aspects ${targetKey}`,
          strength: 0.34,
        });
      }
    });
  });

  // Edge: lordship (subtle amber connection from each house to its lord)
  chart.bhavas.forEach((b) => {
    edges.push({
      id: `edge-lord-h${b.house}-${b.rashiLord}`,
      from: `bhava-${b.house}`,
      to: `graha-${b.rashiLord}`,
      kind: 'lordship',
      label: `${b.rashiLord} rules Bhāva ${b.house}`,
      strength: 0.25,
    });
  });

  // 3. Yogas (elevated emerald halo)
  const yogas = chart.yogasAndDoshas.filter((y) => y.category === 'yoga');
  yogas.forEach((y, i) => {
    const angle = (i / Math.max(yogas.length, 1)) * Math.PI * 2 + 0.35;
    const r = 4.9 + (i % 2) * 1.1;
    nodes.push({
      id: y.id,
      label: y.name,
      sublabel: `${y.strength} Yoga`,
      category: 'yoga',
      position: [Math.cos(angle) * r, 3.25 + (i % 3) * 0.45, Math.sin(angle) * r],
      size: y.strength === 'Strong' ? 0.46 : 0.36,
      summary: y.summary,
      details: [
        { label: 'Category', value: `Classical Yoga (${y.strength})` },
        { label: 'Grahas', value: y.involvedPlanets.join(', ') },
        { label: 'Bhāvas', value: y.involvedHouses.map((h) => `H${h}`).join(', ') },
        { label: 'Commentary', value: y.classicalNote },
      ],
      jumpSection: 'yogas',
      metaKey: y.id,
    });
    y.involvedPlanets.forEach((pk) => {
      edges.push({
        id: `edge-yoga-${y.id}-${pk}`,
        from: y.id,
        to: `graha-${pk}`,
        kind: 'yoga',
        label: `${pk} forms ${y.name}`,
        strength: 0.55,
      });
    });
  });

  // 4. Doshas (lower burnt-orange counterpoint halo)
  const doshas = chart.yogasAndDoshas.filter((d) => d.category === 'dosha');
  doshas.forEach((d, i) => {
    const angle = (i / Math.max(doshas.length, 1)) * Math.PI * 2 - 0.5;
    const r = 5.1;
    nodes.push({
      id: d.id,
      label: d.name,
      sublabel: `${d.strength} Dosha`,
      category: 'dosha',
      position: [Math.cos(angle) * r, -3.15 - (i % 2) * 0.55, Math.sin(angle) * r],
      size: d.strength === 'Strong' ? 0.44 : 0.36,
      summary: d.summary,
      details: [
        { label: 'Category', value: `Dosha / Tension (${d.strength})` },
        { label: 'Grahas', value: d.involvedPlanets.join(', ') },
        { label: 'Bhāvas', value: d.involvedHouses.map((h) => `H${h}`).join(', ') },
        { label: 'Context', value: d.classicalNote },
      ],
      jumpSection: 'yogas',
      metaKey: d.id,
    });
    d.involvedPlanets.forEach((pk) => {
      edges.push({
        id: `edge-dosha-${d.id}-${pk}`,
        from: d.id,
        to: `graha-${pk}`,
        kind: 'dosha',
        label: `${pk} indicates ${d.name}`,
        strength: 0.5,
      });
    });
  });

  // 5. Purushartha Domains (4 outer violet anchors)
  chart.domains.forEach((dom, i) => {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const r = 10.6;
    nodes.push({
      id: dom.id,
      label: dom.name,
      sublabel: dom.sanskrit,
      category: 'domain',
      position: [Math.cos(angle) * r, i % 2 === 0 ? 1.15 : -1.05, Math.sin(angle) * r],
      size: 0.62,
      summary: dom.summary,
      details: [
        { label: 'Houses', value: dom.houses.map((h) => `Bhāva ${h}`).join(' · ') },
        { label: 'Governing Grahas', value: dom.keyPlanets.join(', ') },
      ],
      jumpSection: 'bhava',
      metaKey: dom.id,
    });
    dom.houses.forEach((h) => {
      edges.push({
        id: `edge-dom-${dom.id}-h${h}`,
        from: dom.id,
        to: `bhava-${h}`,
        kind: 'domain',
        label: `${dom.name} governs Bhāva ${h}`,
        strength: 0.3,
      });
    });
  });

  // 6. Temporal Life Events (Active & upcoming Mahadasha + Active Antardasha)
  const mdList = chart.vimshottari.mahadashas;
  const activeIdx = Math.max(0, mdList.findIndex((m) => m.isActive));
  const selectedMds = mdList.slice(Math.max(0, activeIdx - 1), Math.min(mdList.length, activeIdx + 4));

  selectedMds.forEach((md, i) => {
    const angle = (i / Math.max(selectedMds.length, 1)) * Math.PI * 2;
    const r = 3.2;
    const id = `event-md-${md.lord}-${i}`;
    nodes.push({
      id,
      label: `${md.lord} Mahadasha`,
      sublabel: `${formatShortDate(md.start)} – ${formatShortDate(md.end)}${md.isActive ? ' (Active)' : ''}`,
      category: 'event',
      position: [Math.cos(angle) * r, md.isActive ? 5.65 : 5.05, Math.sin(angle) * r],
      size: md.isActive ? 0.48 : 0.34,
      summary: md.isActive
        ? `Currently unfolding major period ruled by ${md.lord}. Sub-period: ${chart.vimshottari.activeAntardasha || '—'} / ${chart.vimshottari.activePratyantardasha || '—'}.`
        : `${md.years}-year Vimshottari Mahadasha governed by ${md.lord}.`,
      details: [
        { label: 'Span', value: `${formatShortDate(md.start)} to ${formatShortDate(md.end)}` },
        { label: 'Duration', value: `${md.years} years` },
        { label: 'Status', value: md.isActive ? 'Active Now' : new Date(md.end) < new Date() ? 'Completed' : 'Upcoming' },
      ],
      jumpSection: 'dasha',
      metaKey: md.lord,
    });
    edges.push({
      id: `edge-dasha-${id}-${md.lord}`,
      from: id,
      to: `graha-${md.lord}`,
      kind: 'dasha',
      label: `${md.lord} rules this Dasha period`,
      strength: md.isActive ? 0.72 : 0.28,
    });
  });

  return { nodes, edges };
}
