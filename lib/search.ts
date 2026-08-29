import { getDb } from './mongodb';
import { extractIntent, ExtractedIntent } from './groq';
import { SEED_PUBLIC_SOURCES, PublicSourceItem } from '../data/mockData';

export interface SearchResult {
  intent: ExtractedIntent;
  sources: (PublicSourceItem & { matchReason: string })[];
  usedGroq: boolean;
}

export async function searchPublicSources(query: string): Promise<SearchResult> {
  const intent = await extractIntent(query);

  let allSources: PublicSourceItem[] = [];

  const db = await getDb();
  if (db) {
    try {
      const dbSources = await db.collection('public_sources').find({ active: true }).toArray();
      if (dbSources && dbSources.length > 0) {
        allSources = dbSources as unknown as PublicSourceItem[];
      }
    } catch (err) {
      console.warn('MongoDB search fetch failed, fallback to mock dataset:', err);
    }
  }

  if (allSources.length === 0) {
    allSources = SEED_PUBLIC_SOURCES;
  }

  const qLower = query.toLowerCase();

  // Distinct Topic Detection Rules
  const isKisan = qLower.includes('pm-kisan') || qLower.includes('pm kisan') || qLower.includes('kisan') || qLower.includes('samman nidhi');
  const isRailway = qLower.includes('railway') || qLower.includes('train') || qLower.includes('irctc');
  const isCyber = qLower.includes('cyber') || qLower.includes('cybercrime') || qLower.includes('i4c');
  const isRoad = qLower.includes('road') || qLower.includes('highway') || qLower.includes('pmgsy') || qLower.includes('morth') || qLower.includes('pavement');
  const isEdu = qLower.includes('school') || qLower.includes('education') || qLower.includes('college') || qLower.includes('scholarship') || qLower.includes('rte');
  const isHealth = qLower.includes('hospital') || qLower.includes('health') || qLower.includes('phc') || qLower.includes('ayushman');
  const isTax = qLower.includes('tax') || qLower.includes('itr') || qLower.includes('refund') || qLower.includes('pan');

  const scored = allSources.map(source => {
    let score = 0;
    const reasons: string[] = [];

    const sourceText = `${source.sourceName} ${source.department} ${source.description} ${source.topics.join(' ')} ${source.keywords.join(' ')}`.toLowerCase();

    // High priority domain matching
    if (isKisan) {
      if (sourceText.includes('pm-kisan') || sourceText.includes('kisan')) {
        score += 60;
        reasons.push(`Official government portal for PM-KISAN scheme allocations and beneficiary records.`);
      } else if (sourceText.includes('road') || sourceText.includes('highway') || sourceText.includes('pmgsy')) {
        score -= 100; // Deduct heavily for unrelated road portals on PM-KISAN query
      }
    }

    if (isRailway) {
      if (sourceText.includes('railway') || sourceText.includes('train')) {
        score += 60;
        reasons.push(`Official portal for Indian Railways budget, project allocations, and train operations.`);
      } else if (sourceText.includes('road') || sourceText.includes('highway') || sourceText.includes('kisan')) {
        score -= 100;
      }
    }

    if (isCyber) {
      if (sourceText.includes('cyber') || sourceText.includes('i4c') || sourceText.includes('home affairs')) {
        score += 60;
        reasons.push(`Official Ministry of Home Affairs portal for national cybercrime statistics and grants.`);
      } else if (sourceText.includes('road') || sourceText.includes('highway') || sourceText.includes('kisan')) {
        score -= 100;
      }
    }

    if (isRoad) {
      if (sourceText.includes('road') || sourceText.includes('highway') || sourceText.includes('pmgsy') || sourceText.includes('morth')) {
        score += 60;
        reasons.push(`Official central portal tracking road construction, repair work orders, and allocations.`);
      } else if (sourceText.includes('kisan') || sourceText.includes('epf') || sourceText.includes('tax')) {
        score -= 100;
      }
    }

    if (isEdu) {
      if (sourceText.includes('education') || sourceText.includes('school') || sourceText.includes('scholarship')) {
        score += 60;
        reasons.push(`Official Ministry of Education portal for school grants and education schemes.`);
      }
    }

    if (isHealth) {
      if (sourceText.includes('health') || sourceText.includes('hospital') || sourceText.includes('ayushman')) {
        score += 60;
        reasons.push(`Official central health portal for hospital grants and public health programs.`);
      }
    }

    if (isTax) {
      if (sourceText.includes('tax') || sourceText.includes('itr') || sourceText.includes('refund')) {
        score += 60;
        reasons.push(`Official e-filing portal for income tax refunds and public tax notices.`);
      }
    }

    // Secondary keyword matching
    const searchTerms = [...intent.keywords, ...query.toLowerCase().split(/\s+/)].filter(t => t.length > 2);
    for (const term of searchTerms) {
      if (sourceText.includes(term.toLowerCase())) {
        score += 3;
      }
    }

    if (intent.department && source.department.toLowerCase().includes(intent.department.toLowerCase())) {
      score += 10;
      reasons.push(`Matches department: ${source.department}`);
    }

    const matchReason = reasons.length > 0
      ? reasons[0]
      : `Official government portal containing information related to ${intent.topic}.`;

    return {
      ...source,
      score,
      matchReason
    };
  });

  // Sort by highest score first
  scored.sort((a, b) => b.score - a.score);

  // Keep only positively matched items (score > 5)
  const matched = scored.filter(s => s.score > 5);
  const finalSources = matched.length > 0 ? matched.slice(0, 4) : scored.filter(s => s.score >= 0).slice(0, 2);

  return {
    intent,
    sources: finalSources,
    usedGroq: true
  };
}
