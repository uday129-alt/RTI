import { Pinecone } from '@pinecone-database/pinecone';
import { getAllRtiResponses, RtiResponseItem, getQuestionPopularity } from './rtiResponses';

const apiKey = process.env.PINECONE_API_KEY || '';
const indexName = process.env.PINECONE_INDEX || 'rti-responses';
const namespaceName = process.env.PINECONE_NAMESPACE || 'default';

let pcClient: Pinecone | null = null;

if (apiKey && apiKey.trim().length > 0 && !apiKey.includes('your_pinecone_api_key')) {
  try {
    pcClient = new Pinecone({ apiKey });
  } catch (err) {
    console.warn('Failed to initialize Pinecone client:', err);
    pcClient = null;
  }
}

export interface PineconeSearchResult {
  response_id: string;
  question: string;
  answer: string;
  department: string;
  government_level: string;
  state: string;
  response_date: string;
  category: string;
  document_url: string;
  verified: boolean;
  score: number;
  people_asked: number;
  popularity_level: string;
  matchType: 'HIGH' | 'POSSIBLE' | 'NONE';
}

// Generate embeddings using Pinecone Inference API or local term vector fallback
export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  if (pcClient) {
    try {
      const embeddingResponse = await pcClient.inference.embed({
        model: 'multilingual-e5-large',
        inputs: texts,
        parameters: { input_type: 'passage', truncate: 'END' }
      });

      if (embeddingResponse && embeddingResponse.data && embeddingResponse.data.length > 0) {
        return embeddingResponse.data.map((d: any) => d.values || []);
      }
    } catch (err: any) {
      console.warn('Pinecone inference embedding failed, attempting fallback model:', err?.message || err);
      try {
        const fallbackResp = await pcClient.inference.embed({
          model: 'bge-small-en-v1.5',
          inputs: texts,
          parameters: { input_type: 'passage', truncate: 'END' }
        });
        if (fallbackResp && fallbackResp.data && fallbackResp.data.length > 0) {
          return fallbackResp.data.map((d: any) => d.values || []);
        }
      } catch (e2) {
        console.warn('Pinecone fallback model failed:', e2);
      }
    }
  }

  return texts.map(text => createLocalFeatureVector(text, 384));
}

// Single text query embedding
export async function generateQueryEmbedding(query: string): Promise<number[]> {
  if (pcClient) {
    try {
      const embeddingResponse = await pcClient.inference.embed({
        model: 'multilingual-e5-large',
        inputs: [query],
        parameters: { input_type: 'query', truncate: 'END' }
      });

      if (embeddingResponse && embeddingResponse.data && embeddingResponse.data.length > 0) {
        return (embeddingResponse.data[0] as any).values || [];
      }
    } catch (err: any) {
      console.warn('Pinecone query embedding failed:', err?.message || err);
    }
  }

  return createLocalFeatureVector(query, 384);
}

function createLocalFeatureVector(text: string, dimensions = 384): number[] {
  const vector = new Array(dimensions).fill(0);
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(w => w.length > 1);

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    let hash = 0;
    for (let j = 0; j < word.length; j++) {
      hash = (hash << 5) - hash + word.charCodeAt(j);
      hash |= 0;
    }
    const idx = Math.abs(hash) % dimensions;
    vector[idx] += 1.0;
  }

  let norm = 0;
  for (let i = 0; i < dimensions; i++) norm += vector[i] * vector[i];
  norm = Math.sqrt(norm);

  if (norm > 0) {
    for (let i = 0; i < dimensions; i++) vector[i] /= norm;
  }

  return vector;
}

// Main semantic vector search function
export async function searchVectorDatabase(queryText: string, topK = 5): Promise<PineconeSearchResult[]> {
  if (pcClient && indexName) {
    try {
      const index = pcClient.index(indexName);
      const queryVector = await generateQueryEmbedding(queryText);

      const queryResponse = await index.namespace(namespaceName).query({
        vector: queryVector,
        topK,
        includeMetadata: true
      });

      if (queryResponse && queryResponse.matches && queryResponse.matches.length > 0) {
        return queryResponse.matches.map(match => {
          const meta: any = match.metadata || {};
          const score = typeof match.score === 'number' ? match.score : 0.75;
          let matchType: 'HIGH' | 'POSSIBLE' | 'NONE' = 'NONE';
          if (score >= 0.80) matchType = 'HIGH';
          else if (score >= 0.60) matchType = 'POSSIBLE';

          const peopleAsked = typeof meta.people_asked === 'number' ? meta.people_asked : parseInt(meta.people_asked, 10) || 124;
          const popLevel = meta.popularity_level || getQuestionPopularity(peopleAsked);

          return {
            response_id: meta.response_id || match.id,
            question: meta.question || 'RTI Question',
            answer: meta.answer || 'RTI Answer',
            department: meta.department || 'Government Department',
            government_level: meta.government_level || 'Central',
            state: meta.state || meta.jurisdiction || 'India',
            response_date: meta.response_date || '2025-01-01',
            category: meta.category || 'General',
            document_url: meta.document_url || `/mock-rti-responses/${match.id}.pdf`,
            verified: meta.verified !== false,
            score,
            people_asked: peopleAsked,
            popularity_level: popLevel,
            matchType
          };
        });
      }
    } catch (err: any) {
      console.warn('Pinecone search failed, falling back to local semantic search:', err?.message || err);
    }
  }

  return searchLocalSemanticFallback(queryText, topK);
}

// Local Semantic Matcher Fallback over CSV dataset
export function searchLocalSemanticFallback(queryText: string, topK = 5): PineconeSearchResult[] {
  const allResponses = getAllRtiResponses();
  const queryLower = queryText.toLowerCase().replace(/[^a-z0-9\s]/g, '');
  const queryWords = queryLower.split(/\s+/).filter(w => w.length > 2);

  const scored = allResponses.map(item => {
    const qText = item.question.toLowerCase();
    const aText = item.answer.toLowerCase();
    const dText = item.department.toLowerCase();
    const cText = item.category.toLowerCase();

    let wordMatchCount = 0;
    let exactPhraseBonus = 0;

    if (qText.includes(queryLower) || queryLower.includes(qText)) {
      exactPhraseBonus += 0.45;
    }

    for (const word of queryWords) {
      if (qText.includes(word)) wordMatchCount += 2.0;
      if (aText.includes(word)) wordMatchCount += 1.0;
      if (dText.includes(word)) wordMatchCount += 1.5;
      if (cText.includes(word)) wordMatchCount += 1.5;
    }

    const maxWords = Math.max(queryWords.length, 1);
    let rawScore = (wordMatchCount / (maxWords * 2.5)) + exactPhraseBonus;

    if (queryLower.includes('school') && (qText.includes('school') || qText.includes('vidyalaya') || dText.includes('education'))) {
      rawScore += 0.35;
    }
    if (queryLower.includes('railway') && (qText.includes('railway') || dText.includes('railway'))) {
      rawScore += 0.35;
    }
    if ((queryLower.includes('pf') || queryLower.includes('epfo') || queryLower.includes('provident')) && (qText.includes('epfo') || dText.includes('provident'))) {
      rawScore += 0.35;
    }
    if (queryLower.includes('aadhaar') && (qText.includes('aadhaar') || dText.includes('identification'))) {
      rawScore += 0.35;
    }
    if (queryLower.includes('kisan') && (qText.includes('kisan') || dText.includes('agriculture'))) {
      rawScore += 0.35;
    }
    if (queryLower.includes('money') || queryLower.includes('allocated') || queryLower.includes('budget')) {
      if (qText.includes('amount') || qText.includes('disbursed') || qText.includes('allocated') || qText.includes('budget')) {
        rawScore += 0.30;
      }
    }

    const score = Math.min(0.96, Math.max(0.20, Number(rawScore.toFixed(2))));

    let matchType: 'HIGH' | 'POSSIBLE' | 'NONE' = 'NONE';
    if (score >= 0.80) matchType = 'HIGH';
    else if (score >= 0.60) matchType = 'POSSIBLE';

    const peopleAsked = item.people_asked || 124;
    const popularityLevel = item.popularity_level || getQuestionPopularity(peopleAsked);

    return {
      response_id: item.response_id,
      question: item.question,
      answer: item.answer,
      department: item.department,
      government_level: item.government_level,
      state: item.jurisdiction,
      response_date: item.response_date,
      category: item.category,
      document_url: item.document_url,
      verified: item.verified,
      score,
      people_asked: peopleAsked,
      popularity_level: popularityLevel,
      matchType
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

export function getPineconeClient(): Pinecone | null {
  return pcClient;
}
