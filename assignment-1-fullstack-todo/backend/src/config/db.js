import mongoose from 'mongoose';

let memoryServer = null;

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return { uri: mongoose.connection.host, inMemory: Boolean(memoryServer) };
  }

  const useInMemory =
    process.env.USE_IN_MEMORY_DB === 'true' || !process.env.MONGODB_URI;

  let uri = process.env.MONGODB_URI;

  if (useInMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }

  await mongoose.connect(uri);
  return { uri, inMemory: useInMemory };
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
