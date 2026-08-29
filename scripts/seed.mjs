import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { SEED_PUBLIC_SOURCES, SEED_AUTHORITIES, SEED_DEMO_REQUESTS, MOCK_DEMO_USER } from '../data/mockData.ts';

dotenv.config();

const uri = process.env.MONGODB_URI;

async function seed() {
  if (!uri || uri.includes('localhost:27017') || uri.includes('placeholder')) {
    console.log('No valid remote MONGODB_URI configured. Prototype will use built-in mock dataset automatically.');
    return;
  }

  console.log('Connecting to MongoDB...');
  const client = new MongoClient(uri);

  try {
    await client.connect();
    const db = client.db();

    console.log('Seeding public_sources...');
    await db.collection('public_sources').deleteMany({});
    await db.collection('public_sources').insertMany(SEED_PUBLIC_SOURCES);

    console.log('Seeding authorities...');
    await db.collection('authorities').deleteMany({});
    await db.collection('authorities').insertMany(SEED_AUTHORITIES);

    console.log('Seeding demo user...');
    await db.collection('users').deleteMany({ email: MOCK_DEMO_USER.email });
    await db.collection('users').insertOne(MOCK_DEMO_USER);

    console.log('Seeding rti_requests...');
    await db.collection('rti_requests').deleteMany({ userId: MOCK_DEMO_USER.id });
    if (SEED_DEMO_REQUESTS.length > 0) {
      await db.collection('rti_requests').insertMany(SEED_DEMO_REQUESTS);
    }

    console.log('Successfully seeded MongoDB Atlas!');
  } catch (err) {
    console.error('Seeding error:', err);
  } finally {
    await client.close();
  }
}

seed();
