import { NextResponse } from 'next/server';
import { detectLanguageAndTranscript } from '@/lib/groq';

export async function POST(request: Request) {
  try {
    const { text } = await request.json();

    if (!text || !text.trim()) {
      return NextResponse.json({ error: 'Text input is required' }, { status: 400 });
    }

    const result = await detectLanguageAndTranscript(text);

    return NextResponse.json({
      success: true,
      ...result
    });
  } catch (error) {
    console.error('Transcribe API error:', error);
    return NextResponse.json(
      {
        success: false,
        transcript: '',
        detectedLanguage: 'English',
        confidence: 'low',
        error: 'Language detection failed'
      },
      { status: 500 }
    );
  }
}
