import { NextResponse } from 'next/server';
import { verifyPassword, createDemoSession, MOCK_DEMO_USER } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (email === MOCK_DEMO_USER.email && (password === 'demo123' || await verifyPassword(password, MOCK_DEMO_USER.passwordHash))) {
      const session = createDemoSession();
      const response = NextResponse.json({ success: true, user: session });
      
      // Set HTTP-Only session cookie
      response.cookies.set('rti_session', JSON.stringify(session), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7 // 7 days
      });

      return response;
    }

    return NextResponse.json({ success: false, error: 'Invalid credentials. Use demo@rtisaathi.in / demo123' }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Authentication failed' }, { status: 500 });
  }
}
