import assert from 'node:assert/strict';
import { it } from 'node:test';
import request from 'supertest';
import { User } from '../src/models/user.model.js';
import { app, useTestDatabase } from './helpers/testApp.js';

useTestDatabase();

it('reports that the database is connected', async () => {
  const { body } = await request(app).get('/api/health').expect(200);
  assert.deepEqual(body, { status: 'ok', database: 'connected' });
});

it('answers unknown routes with JSON', async () => {
  const { body } = await request(app).get('/api/unknown').expect(404);
  assert.ok(body.message);
});

it('rejects malformed JSON', async () => {
  await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{broken')
    .expect(400);
});

it('hides the details of unexpected errors', async (t) => {
  t.mock.method(console, 'error', () => {});
  t.mock.method(User, 'findOne', () => {
    throw new Error('internal detail');
  });

  const response = await request(app)
    .post('/api/auth/login')
    .send({ email: 'asha@example.com', password: 'password123' })
    .expect(500);
  assert.ok(!response.text.includes('internal detail'));
});

// Last in the file, because it uses up the limit for this process.
it('blocks repeated failed logins', async () => {
  const login = () => request(app).post('/api/auth/login').send({ email: 'x', password: 'x' });

  let response;
  for (let attempt = 0; attempt <= 20; attempt += 1) {
    response = await login();
  }
  assert.equal(response.status, 429);
});
