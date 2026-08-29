import { NextRequest, NextResponse } from 'next/server';
import { searchVectorDatabase, PineconeSearchResult } from '@/lib/pinecone';
import { extractIntent } from '@/lib/groq';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const citizenQuestion = (body.citizenQuestion || body.query || '').trim();

    if (!citizenQuestion) {
      return NextResponse.json({ error: 'Citizen question is required' }, { status: 400 });
    }

    // AI Intent & Query Normalization
    const intent = await extractIntent(citizenQuestion);

    // Vector Search via Pinecone / Local Semantic Fallback
    const matches: PineconeSearchResult[] = await searchVectorDatabase(citizenQuestion, 5);

    const topMatch = matches.length > 0 ? matches[0] : null;
    let matchCategory: 'HIGH' | 'POSSIBLE' | 'NONE' = 'NONE';
    let matchTitle = "We couldn't find an existing answer that matches your question.";

    if (topMatch) {
      if (topMatch.score >= 0.80) {
        matchCategory = 'HIGH';
        matchTitle = 'We may already have the information you need.';
      } else if (topMatch.score >= 0.60) {
        matchCategory = 'POSSIBLE';
        matchTitle = 'We found a similar RTI response.';
      }
    }

    // Add match reason/explanation
    const enrichedMatches = matches.map(m => {
      let explanation = `Relates to ${m.department} records on ${m.category}.`;
      if (m.score >= 0.80) {
        explanation = `High semantic similarity regarding ${intent.topic || m.category}. The department ${m.department} previously issued this official response on ${m.response_date}.`;
      } else if (m.score >= 0.60) {
        explanation = `Similar subject matter involving ${m.department}. Contains details on ${m.category} records.`;
      }

      return {
        ...m,
        matchExplanation: explanation
      };
    });

    return NextResponse.json({
      success: true,
      citizenQuestion,
      intent,
      matchCategory,
      matchTitle,
      topMatch: enrichedMatches[0] || null,
      matches: enrichedMatches
    });

  } catch (error: any) {
    console.error('API /api/rti/search-existing error:', error);
    return NextResponse.json({
      error: error?.message || 'Failed to search existing RTI database'
    }, { status: 500 });
  }
}
