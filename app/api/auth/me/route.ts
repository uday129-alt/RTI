import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createDemoSession } from '@/lib/auth';

export async function GET() {
  const cookieStore = cookies();
  const sessionCookie = cookieStore.get('rti_session');

  if (sessionCookie?.value) {
    try {
      const user = JSON.parse(sessionCookie.value);
      return NextResponse.json({ authenticated: true, user });
    } catch {
      // Fallback
    }
  }

  // Auto-login default demo user for frictionless reviewer testing
  const defaultDemoUser = createDemoSession();
  return NextResponse.json({ authenticated: true, user: defaultDemoUser, isAutoDemo: true });
}
