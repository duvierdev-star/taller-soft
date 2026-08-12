import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://duvierdev_db_user:LuxMRk85StCALqWc@cluster0.htqkpdn.mongodb.net/?appName=Cluster0';

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local');
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // eslint-disable-next-line no-var
  var mongoCache: MongooseCache | undefined;
}

let cached = globalThis.mongoCache;

if (!cached) {
  cached = globalThis.mongoCache = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached!.conn) {
    return cached!.conn;
  }
  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
    } as mongoose.ConnectOptions;
    cached!.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }
  cached!.conn = await cached!.promise;
  return cached!.conn;
}
