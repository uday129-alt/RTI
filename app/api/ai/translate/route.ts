import { NextResponse } from 'next/server';
import { translateRtiDraft } from '@/lib/groq';

export async function POST(request: Request) {
  try {
    const { questions, targetLanguage } = await request.json();

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ error: 'Questions array is required' }, { status: 400 });
    }

    const translatedQuestions = await translateRtiDraft(questions, targetLanguage || 'English');

    return NextResponse.json({
      success: true,
      targetLanguage,
      translatedQuestions
    });
  } catch (error) {
    console.error('Translate API error:', error);
    return NextResponse.json(
      { error: 'Failed to translate RTI draft' },
      { status: 500 }
    );
  }
}
