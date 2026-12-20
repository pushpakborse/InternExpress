import { createRequire } from 'node:module';
import { serverEnv } from './environment.js';

const mongoose = createRequire(new URL('../server/package.json', import.meta.url))('mongoose');

export default async function globalTeardown() {
  const connection = await mongoose.createConnection(serverEnv.MONGODB_URI).asPromise();
  await connection.dropDatabase();
  await connection.close();
}
