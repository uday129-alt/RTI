import { MongoClient, Db } from 'mongodb';

const uri = process.env.MONGODB_URI || '';

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient | null>;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient | null> | undefined;
}

if (!uri || uri.includes('localhost:27017') || uri.includes('placeholder')) {
  // If no URI or local default without server, return null promise gracefully
  clientPromise = Promise.resolve(null);
} else {
  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      client = new MongoClient(uri, {
        connectTimeoutMS: 5000,
        serverSelectionTimeoutMS: 5000,
      });
      global._mongoClientPromise = client.connect().catch((err) => {
        console.warn('MongoDB connection failed, falling back to mock storage:', err.message);
        return null;
      });
    }
    clientPromise = global._mongoClientPromise;
  } else {
    client = new MongoClient(uri, {
      connectTimeoutMS: 5000,
      serverSelectionTimeoutMS: 5000,
    });
    clientPromise = client.connect().catch((err) => {
      console.warn('MongoDB connection failed, falling back to mock storage:', err.message);
      return null;
    });
  }
}

export async function getDb(): Promise<Db | null> {
  try {
    const connectedClient = await clientPromise;
    if (!connectedClient) return null;
    return connectedClient.db();
  } catch (error) {
    console.warn('getDb error, returning null fallback:', error);
    return null;
  }
}

export default clientPromise;
