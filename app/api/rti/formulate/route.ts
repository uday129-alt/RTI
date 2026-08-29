import { NextRequest, NextResponse } from 'next/server';
import { improveRtiRequest } from '@/lib/groq';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const question = (body.question || body.originalRequest || '').trim();

    if (!question) {
      return NextResponse.json({ error: 'Citizen question is required' }, { status: 400 });
    }

    const result = await improveRtiRequest(question);

    return NextResponse.json({
      success: true,
      summary: result.summary,
      questions: result.questions,
      suggestedDepartment: result.suggestedDepartment,
      suggestedAuthority: result.suggestedAuthority
    });

  } catch (error: any) {
    console.error('API /api/rti/formulate error:', error);
    return NextResponse.json({
      error: error?.message || 'Failed to formulate RTI questions'
    }, { status: 500 });
  }
}
