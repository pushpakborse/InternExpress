import { after, before, beforeEach } from 'node:test';
import mongoose from 'mongoose';
import request from 'supertest';

// Each test file runs in its own process and gets its own temporary database,
// so tests never touch real data and can run at the same time.
const uri = new URL(process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017');
uri.pathname = `/internship_tracker_test_${process.pid}`;

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = uri.href;
process.env.JWT_SECRET = 'only-used-by-the-automated-tests-000000';

// Imported here because the app reads the environment as it loads.
const { default: app } = await import('../../src/app.js');
const { connectDatabase, disconnectDatabase } = await import('../../src/config/db.js');

export { app };

export const validUser = {
  name: 'Asha Patil',
  email: 'asha@example.com',
  password: 'password123',
};

export const validApplication = {
  company: 'Northwind',
  role: 'Developer Intern',
  appliedDate: '2026-12-01',
};

/** Call once at the top of a test file. */
export function useTestDatabase() {
  before(async () => {
    await connectDatabase(process.env.MONGODB_URI);
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).init()));
  });

  beforeEach(async () => {
    await Promise.all(mongoose.modelNames().map((name) => mongoose.model(name).deleteMany({})));
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
  });
}

/** Registers a user and returns a client that stays logged in. */
export async function loginAs(email = validUser.email) {
  const client = request.agent(app);
  await client
    .post('/api/auth/register')
    .send({ ...validUser, email })
    .expect(201);
  return client;
}

export async function addApplication(client, details = {}) {
  const response = await client
    .post('/api/applications')
    .send({ ...validApplication, ...details })
    .expect(201);
  return response.body.application;
}
