import { NextResponse } from 'next/server';
import { classifyJurisdiction } from '@/lib/groq';
import { CONTROLLED_AUTHORITIES } from '@/data/mockData';

export async function POST(request: Request) {
  try {
    const { originalRequest } = await request.json();

    if (!originalRequest || !originalRequest.trim()) {
      return NextResponse.json({ error: 'Original request text is required' }, { status: 400 });
    }

    const jurisdiction = await classifyJurisdiction(originalRequest, CONTROLLED_AUTHORITIES);

    return NextResponse.json({ success: true, ...jurisdiction });
  } catch (error) {
    console.error('AI jurisdiction classification error:', error);
    return NextResponse.json(
      {
        success: false,
        governmentLevel: 'UNCLEAR',
        confidence: 'LOW',
        suggestedCentralAuthority: null,
        reason: 'Could not automatically determine government level due to service interruption. Please review your target authority before continuing.',
        needsClarification: true
      },
      { status: 200 }
    );
  }
}
