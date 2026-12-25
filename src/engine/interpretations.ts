import { PlanetKey, PlanetPosition } from '../types/vedic';

export const LAGNA_READING: Record<number, string> = {
  0: 'Aries (Mesha) Lagna brings initiative, directness, and pioneering courage. Mars shapes how you begin new chapters.',
  1: 'Taurus (Vrishabha) Lagna values steadiness, beauty, tangible craft, and patient endurance guided by Venus.',
  2: 'Gemini (Mithuna) Lagna thrives on curiosity, synthesis, communication, and adaptability under Mercury.',
  3: 'Cancer (Karka) Lagna leads with emotional intelligence, protectiveness, memory, and intuitive care.',
  4: 'Leo (Simha) Lagna expresses warmth, dignity, creative leadership, and heartfelt self-expression ruled by the Sun.',
  5: 'Virgo (Kanya) Lagna refines details, service, analytical clarity, and practical improvement through Mercury.',
  6: 'Libra (Tula) Lagna seeks harmony, fairness, aesthetic balance, and thoughtful partnership under Venus.',
  7: 'Scorpio (Vrishchika) Lagna brings depth, resilience, investigative focus, and quiet transformative strength.',
  8: 'Sagittarius (Dhanu) Lagna moves with optimism, philosophy, ethical seeking, and teaching guided by Jupiter.',
  9: 'Capricorn (Makara) Lagna builds patiently toward lasting structure, mastery, and responsibility under Saturn.',
  10: 'Aquarius (Kumbha) Lagna thinks systemically, valuing collective progress, originality, and principled detachment.',
  11: 'Pisces (Meena) Lagna carries compassion, imagination, contemplative sensitivity, and spiritual receptivity.',
};

const PLANET_HOUSE_THEMES: Record<PlanetKey, Record<number, string>> = {
  Sun: {
    1: 'Confers self-assurance, visibility, and a clear personal calling rooted in vitality and honor.',
    2: 'Focuses pride and purpose around family values, speech, and building lasting resources.',
    3: 'Energizes initiative, creative courage, writing, and independent effort.',
    4: 'Centers authority and warmth inside the home, heritage, and inner emotional core.',
    5: 'Shines through intellect, creative expression, teaching, and principled leadership.',
    6: 'Supports resilience, service, administrative problem-solving, and overcoming obstacles.',
    7: 'Draws focus to partnership dynamics, public mirror, and balanced autonomy in alliances.',
    8: 'Deepens interest in research, inner renewal, and transformative self-discovery.',
    9: 'Aligns vitality with philosophy, higher learning, mentors, and ethical stewardship.',
    10: 'Strong directional dignity (Digbala); highlights career, public contribution, and responsibility.',
    11: 'Supports influential networks, long-range aspirations, and collaborative recognition.',
    12: 'Turns solar energy inward toward contemplation, distant lands, and quiet service.',
  },
  Moon: {
    1: 'Heightens emotional sensitivity, empathy, and an expressive, responsive presence.',
    2: 'Connects inner comfort with family closeness, nourishment, and gentle speech.',
    3: 'Fosters imaginative curiosity, short travels, artistic communication, and adaptability.',
    4: 'Strong Digbala; supports peace of mind, closeness to mother/home, and emotional grounding.',
    5: 'Blesses creative intuition, devotion, affectionate mentorship, and reflective wisdom.',
    6: 'Calls for steady emotional routines around daily work, rest, and service.',
    7: 'Seeks emotional reciprocity, caring partnership, and public connection.',
    8: 'Intensifies intuition, psychological insight, and sensitivity to life transitions.',
    9: 'Loves spiritual storytelling, pilgrimages, philosophy, and heart-centered faith.',
    10: 'Brings public care, adaptable vocation, and people-centered leadership.',
    11: 'Nourishes friendships, community belonging, and fulfillment of heartfelt hopes.',
    12: 'Enhances dreamlife, solitude, compassion, and contemplative restoration.',
  },
  Mars: {
    1: 'Drives active energy, decisiveness, and a direct physical approach to life.',
    2: 'Sharpens candid speech and determination around financial independence.',
    3: 'Exceptionally energized for courage, athletics, engineering, and self-made momentum.',
    4: 'Brings passionate protection toward home, property, and personal foundations.',
    5: 'Energizes strategic intelligence, competitive sports, and bold creative output.',
    6: 'Classical strength; excels at tackling challenges, discipline, and practical defense.',
    7: 'Adds intensity and passion in partnerships; rewards patient listening.',
    8: 'Fuels deep research, crisis resilience, and fearless inner transformation.',
    9: 'Defends ideals and convictions with strong energy toward action and travel.',
    10: 'Directional strength (Digbala); drives executive execution, craftsmanship, and ambition.',
    11: 'Turns drive into measurable gains, entrepreneurial teams, and active networks.',
    12: 'Channels vigor into behind-the-scenes work, retreat, or distant endeavors.',
  },
  Mercury: {
    1: 'Directional strength (Digbala); sharpens wit, curiosity, articulation, and learning.',
    2: 'Supports persuasive speech, accounting skill, languages, and resourceful planning.',
    3: 'Thrives in writing, media, teaching, trade, and skillful communication.',
    4: 'Brings lively intellect at home, love of study, and analytical comfort.',
    5: 'Enhances mathematics, design, storytelling, and playful mental brilliance.',
    6: 'Sharpens diagnostics, editing, coding, logistics, and methodical service.',
    7: 'Values witty conversation, balanced negotiation, and commercial alliances.',
    8: 'Supports subtle research, astrology, psychology, and decoding complex systems.',
    9: 'Synthesizes philosophy, higher education, publishing, and cross-cultural ideas.',
    10: 'Builds versatile careers in communication, commerce, analysis, or advisory work.',
    11: 'Multiplies ideas through communities, mentoring circles, and creative trade.',
    12: 'Draws intellect toward poetry, contemplation, foreign studies, and quiet reflection.',
  },
  Jupiter: {
    1: 'Directional strength (Digbala); lends grace, optimism, wise counsel, and ethical presence.',
    2: 'Blesses sincere speech, generous values, family harmony, and steady prosperity.',
    3: 'Encourages thoughtful communication, inspiring peers, and principled initiative.',
    4: 'Supports inner contentment, generous hospitality, and wisdom in foundational matters.',
    5: 'Expands intellect, creative blessings, mentorship, and spiritual discernment.',
    6: 'Turns adversity into learning, healing, advocacy, and constructive service.',
    7: 'Enriches partnerships with mutual respect, growth, and shared values.',
    8: 'Deepens interest in sacred wisdom, legacy, inner peace, and research.',
    9: 'Radiates dharma, philosophical breadth, gratitude, and natural goodwill.',
    10: 'Guides ethical leadership, education, advisory roles, and honored contribution.',
    11: 'Expands supportive friendships, learning communities, and long-term abundance.',
    12: 'Favors contemplative practice, generosity, retreat, and spiritual release.',
  },
  Venus: {
    1: 'Graces demeanor with warmth, aesthetic taste, diplomacy, and approachable charm.',
    2: 'Refines voice, appreciation for beauty, harmonious family ties, and comforts.',
    3: 'Inspires artistic expression, music, design, and gracious communication.',
    4: 'Directional strength (Digbala); creates peaceful, beautiful home environments.',
    5: 'Enriches romance, performing arts, creative joy, and appreciation of culture.',
    6: 'Brings harmony to daily craft, wellness routines, and service-oriented work.',
    7: 'Emphasizes devotion, elegance, artistic collaboration, and mutual fairness.',
    8: 'Deepens emotional intimacy, esoteric aesthetics, and shared transformation.',
    9: 'Unites art with philosophy, pilgrimage, beauty in travel, and grace.',
    10: 'Supports creative professions, design, diplomacy, hospitality, and goodwill.',
    11: 'Attracts joyful friendships, cultural circles, and pleasant gains.',
    12: 'Cultivates serenity, spiritual devotion, restful sanctuaries, and imagination.',
  },
  Saturn: {
    1: 'Shapes quiet seriousness, maturity, resilience, and respect for steady discipline.',
    2: 'Encourages careful speech, long-term saving, and enduring family duty.',
    3: 'Rewards persistent practice, structured writing, and dependable courage.',
    4: 'Asks for patience and responsibility around home, rest, and emotional foundations.',
    5: 'Deepens focused mastery in classical studies, architecture, or structured craft.',
    6: 'Excels in endurance, systematic problem-solving, healthcare, and public service.',
    7: 'Directional strength (Digbala); values loyalty, maturity, and durable partnership.',
    8: 'Builds deep stamina, philosophical realism, and mastery through life cycles.',
    9: 'Grounds belief in lived ethics, tradition, disciplined study, and duty.',
    10: 'Classic placement for sustained career building, governance, and legacy.',
    11: 'Delivers steady, lasting gains through trustworthy long-term alliances.',
    12: 'Encourages solitude, letting go, monastic discipline, and quiet service.',
  },
  Rahu: {
    1: 'Amplifies individuality, curiosity toward unconventional paths, and modern flair.',
    2: 'Draws focus to innovative speech, cross-cultural cuisine/values, and ambitious growth.',
    3: 'Energizes bold media, technology, communication, and self-invented skills.',
    4: 'Creates longing for distinctive spaces, distant relocation, or inner reinvention.',
    5: 'Sparks unconventional creativity, speculative curiosity, and original ideas.',
    6: 'Strong for overcoming competition, analytical innovation, and modern healing.',
    7: 'Attracts diverse, intriguing partnerships that widen personal horizons.',
    8: 'Pulls interest toward mysteries, deep psychology, occult science, and sudden shifts.',
    9: 'Questions inherited dogma in favor of global philosophy and lived inquiry.',
    10: 'Pushes toward visible innovation, emerging fields, and ambitious public roles.',
    11: 'Strong placement for wide networks, technology communities, and bold aspirations.',
    12: 'Draws awareness toward foreign cultures, vivid imagination, and transcendence.',
  },
  Ketu: {
    1: 'Lends natural intuition, quiet self-sufficiency, and subtle spiritual awareness.',
    2: 'Encourages simplicity in possessions, concise speech, and inner detachment.',
    3: 'Brings fearless instinct, quiet courage, and incisive insight.',
    4: 'Directs longing toward inner peace beyond outer surroundings.',
    5: 'Deepens mantra, subtle intuition, past-life mastery, and reflective inquiry.',
    6: 'Supports discernment, cutting through illusions, and dedicated behind-the-scenes work.',
    7: 'Invites spiritual depth and non-attachment in close relationships.',
    8: 'Classic placement for metaphysical intuition, meditation, and deep research.',
    9: 'Carries timeless philosophical resonance and independent inner faith.',
    10: 'Favors meaningful, mastery-driven vocation over superficial applause.',
    11: 'Prefers a small circle of sincere souls over noisy crowds.',
    12: 'Classical Moksha indicator; deepens contemplation, release, and inner silence.',
  },
};

export function getPlanetClassicalReading(p: PlanetPosition): string {
  const houseLine = PLANET_HOUSE_THEMES[p.key][p.houseWholeSign] || p.karakatva;
  const dignityNote =
    p.dignity === 'Exalted'
      ? ' Because it is exalted, these themes express with elevated clarity and confidence.'
      : p.dignity === 'Own Sign' || p.dignity === 'Moolatrikona'
      ? ` Placed in ${p.dignity}, it acts with self-contained steadiness and reliability.`
      : p.dignity === 'Debilitated'
      ? ' In debilitation, it invites conscious patience, learning, and supportive cancellation checks (Neecha Bhanga).'
      : '';
  const retroNote =
    p.isRetrograde && p.key !== 'Rahu' && p.key !== 'Ketu'
      ? ' Retrograde motion turns its energy more inward and reflective, often maturing strongly over time.'
      : '';
  return `${houseLine}${dignityNote}${retroNote}`;
}
