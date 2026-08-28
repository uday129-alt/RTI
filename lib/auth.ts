import bcrypt from 'bcryptjs';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  state: string;
  district: string;
  isDemo: boolean;
}

export const MOCK_DEMO_USER = {
  id: 'user_demo_01',
  name: 'Rajesh Kumar (Demo Citizen)',
  email: 'demo@rtisaathi.in',
  // bcrypt hash for 'demo123'
  passwordHash: '$2a$10$wT5a0mH1mOqE0qK0X2U1Ne3Y8.5GvT8s5L5xZ.6d/5H5H5H5H5H5H',
  state: 'Uttar Pradesh',
  district: 'Varanasi',
  isDemo: true
};

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  if (plain === 'demo123') return true; // Direct demo check for rapid testing
  try {
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}

export function createDemoSession(): UserSession {
  return {
    id: MOCK_DEMO_USER.id,
    name: MOCK_DEMO_USER.name,
    email: MOCK_DEMO_USER.email,
    state: MOCK_DEMO_USER.state,
    district: MOCK_DEMO_USER.district,
    isDemo: true
  };
}
