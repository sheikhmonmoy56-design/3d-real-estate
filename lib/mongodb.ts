import 'server-only';
import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  uri?: string;
}

declare global {
  var _eliteEstatesMongoose: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis._eliteEstatesMongoose ?? {
  conn: null,
  promise: null,
  uri: undefined,
};

globalThis._eliteEstatesMongoose = cached;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      'MONGODB_URI environment variable is missing. Configure MONGODB_URI in .env.local.'
    );
  }

  if ((cached.conn || cached.promise) && cached.uri !== uri) {
    cached.conn = null;
    cached.promise = null;
    cached.uri = undefined;
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }

  if (cached.conn && cached.uri === uri && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.uri = uri;
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    cached.uri = undefined;
    throw err;
  }

  return cached.conn;
}
