import { NextResponse } from 'next/server';
import { suggestAuthority } from '@/lib/groq';
import { CONTROLLED_AUTHORITIES } from '@/data/mockData';

export async function POST(request: Request) {
  try {
    const { originalRequest } = await request.json();

    if (!originalRequest || !originalRequest.trim()) {
      return NextResponse.json({ error: 'Original request text is required' }, { status: 400 });
    }

    const suggestion = await suggestAuthority(
      originalRequest,
      CONTROLLED_AUTHORITIES
    );

    return NextResponse.json({ success: true, ...suggestion });
  } catch (error) {
    console.error('AI authority suggestion error:', error);
    return NextResponse.json(
      { error: 'Could not automatically identify a Central department. Please select one manually.' },
      { status: 500 }
    );
  }
}
