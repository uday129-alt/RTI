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

  // Score sources based on intent keywords, topics, and query terms
  const searchTerms = [...intent.keywords, ...query.toLowerCase().split(/\s+/)].filter(t => t.length > 2);

  const scored = allSources.map(source => {
    let score = 0;
    const reasons: string[] = [];

    const sourceText = `${source.sourceName} ${source.department} ${source.description} ${source.topics.join(' ')} ${source.keywords.join(' ')}`.toLowerCase();

    for (const term of searchTerms) {
      if (sourceText.includes(term.toLowerCase())) {
        score += 2;
      }
    }

    if (intent.department && source.department.toLowerCase().includes(intent.department.toLowerCase())) {
      score += 5;
      reasons.push(`Directly matches department: ${source.department}`);
    }

    for (const topic of source.topics) {
      if (intent.topic.toLowerCase().includes(topic.toLowerCase())) {
        score += 3;
        reasons.push(`Covers relevant topic: ${topic}`);
      }
    }

    const matchReason = reasons.length > 0
      ? reasons.join('. ')
      : `May contain published documents regarding ${intent.topic}.`;

    return {
      ...source,
      score,
      matchReason
    };
  });

  // Sort by highest score first, filter out zero score if we have matches, else keep top 3
  scored.sort((a, b) => b.score - a.score);

  const matched = scored.filter(s => s.score > 0);
  const finalSources = matched.length > 0 ? matched.slice(0, 5) : scored.slice(0, 3);

  return {
    intent,
    sources: finalSources,
    usedGroq: true
  };
}
