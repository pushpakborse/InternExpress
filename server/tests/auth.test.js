import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { User } from '../src/models/user.model.js';
import { app, loginAs, useTestDatabase, validUser } from './helpers/testApp.js';

useTestDatabase();

describe('register', () => {
  it('creates the account, logs the user in and never returns the password', async () => {
    const client = request.agent(app);
    const response = await client
      .post('/api/auth/register')
      .send({ ...validUser, name: '  Asha Patil ', email: 'Asha@Example.com' })
      .expect(201);

    assert.deepEqual(Object.keys(response.body.user).sort(), ['email', 'id', 'name']);
    assert.equal(response.body.user.name, 'Asha Patil');
    assert.equal(response.body.user.email, 'asha@example.com');
    assert.match(response.headers['set-cookie'][0], /HttpOnly/);
    await client.get('/api/auth/me').expect(200);
  });

  it('stores a hash instead of the password', async () => {
    await loginAs();
    const user = await User.findOne().select('+passwordHash');
    assert.match(user.passwordHash, /^\$2/);
  });

  it('reports every missing field', async () => {
    const response = await request(app).post('/api/auth/register').send({}).expect(400);
    assert.deepEqual(Object.keys(response.body.fields).sort(), ['email', 'name', 'password']);
  });

  it('rejects an email that is taken, whatever its letter case', async () => {
    await loginAs();
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'ASHA@example.com' })
      .expect(409);
    assert.ok(response.body.fields.email);
  });

  it('creates one account when the same email registers twice at once', async () => {
    const attempts = await Promise.all(
      [1, 2].map(() => request(app).post('/api/auth/register').send(validUser)),
    );
    assert.deepEqual(attempts.map(({ status }) => status).sort(), [201, 409]);
  });
});

describe('login', () => {
  it('accepts the correct password', async () => {
    await loginAs();
    const { email, password } = validUser;
    await request(app).post('/api/auth/login').send({ email, password }).expect(200);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    await loginAs();
    const login = (email) =>
      request(app).post('/api/auth/login').send({ email, password: 'wrong-password' }).expect(401);

    const wrongPassword = await login(validUser.email);
    const unknownEmail = await login('nobody@example.com');
    assert.deepEqual(wrongPassword.body, unknownEmail.body);
  });

  it('rejects database operators in place of text', async () => {
    await loginAs();
    await request(app)
      .post('/api/auth/login')
      .send({ email: { $gt: '' }, password: { $gt: '' } })
      .expect(400);
  });
});

describe('session', () => {
  const requestWithToken = (token) =>
    request(app).get('/api/auth/me').set('Cookie', `token=${token}`);

  it('ends on logout', async () => {
    const client = await loginAs();
    await client.post('/api/auth/logout').expect(204);
    await client.get('/api/auth/me').expect(401);
  });

  it('rejects expired and forged tokens', async () => {
    await loginAs();
    const subject = (await User.findOne()).id;

    const expired = jwt.sign({}, process.env.JWT_SECRET, { subject, expiresIn: -1 });
    const forged = jwt.sign({}, 'a-different-secret', { subject });
    await requestWithToken(expired).expect(401);
    await requestWithToken(forged).expect(401);
  });

  it('ends when the account no longer exists', async () => {
    const client = await loginAs();
    await User.deleteMany({});
    await client.get('/api/auth/me').expect(401);
  });
});
