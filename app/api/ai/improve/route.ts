import { NextResponse } from 'next/server';
import { improveRtiRequest } from '@/lib/groq';

export async function POST(request: Request) {
  try {
    const { originalRequest } = await request.json();

    if (!originalRequest) {
      return NextResponse.json({ error: 'Original request text is required' }, { status: 400 });
    }

    const result = await improveRtiRequest(originalRequest);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('AI Improvement error:', error);
    return NextResponse.json({ error: 'Failed to generate AI suggestions' }, { status: 500 });
  }
}
