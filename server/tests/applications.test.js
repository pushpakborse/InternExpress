import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import {
  addApplication,
  app,
  loginAs,
  useTestDatabase,
  validApplication,
} from './helpers/testApp.js';

useTestDatabase();

const URL = '/api/applications';
const UNKNOWN_ID = 'a'.repeat(24);

describe('access', () => {
  it('requires login', async () => {
    await request(app).get(URL).expect(401);
    await request(app).post(URL).send(validApplication).expect(401);
    await request(app).patch(`${URL}/${UNKNOWN_ID}/status`).send({}).expect(401);
  });

  it("hides one user's applications from another", async () => {
    const owner = await loginAs('owner@example.com');
    const other = await loginAs('other@example.com');
    const { id } = await addApplication(owner);

    await other.get(`${URL}/${id}`).expect(404);
    await other.patch(`${URL}/${id}`).send({ notes: 'changed' }).expect(404);
    await other.patch(`${URL}/${id}/status`).send({ status: 'offer' }).expect(404);
    await other.delete(`${URL}/${id}`).expect(404);
    assert.deepEqual((await other.get(URL)).body.applications, []);
    assert.equal((await other.get(`${URL}/summary`)).body.total, 0);

    const { body } = await owner.get(`${URL}/${id}`).expect(200);
    assert.equal(body.application.notes, '');
    assert.equal(body.application.status, 'applied');
  });

  it('answers 404 for unknown and malformed ids', async () => {
    const client = await loginAs();
    await client.get(`${URL}/${UNKNOWN_ID}`).expect(404);
    await client.get(`${URL}/not-an-id`).expect(404);
  });
});

describe('create', () => {
  it('fills in defaults and starts the status history', async () => {
    const application = await addApplication(await loginAs(), { company: '  Northwind ' });

    assert.equal(application.company, 'Northwind');
    assert.equal(application.status, 'applied');
    assert.equal(application.followUpDate, null);
    assert.equal(application.user, undefined);
    assert.deepEqual(
      application.statusHistory.map(({ status }) => status),
      ['applied'],
    );
  });

  it('starts the history with the chosen status', async () => {
    const application = await addApplication(await loginAs(), { status: 'interview' });
    assert.deepEqual(
      application.statusHistory.map(({ status }) => status),
      ['interview'],
    );
  });

  const invalidDetails = {
    company: ' ',
    role: 'a'.repeat(101),
    appliedDate: '2026-02-30',
    followUpDate: 'soon',
    status: 'unknown',
    jobUrl: 'javascript:alert(1)',
  };
  for (const [field, value] of Object.entries(invalidDetails)) {
    it(`rejects an invalid ${field}`, async () => {
      const client = await loginAs();
      const response = await client
        .post(URL)
        .send({ ...validApplication, [field]: value })
        .expect(400);
      assert.deepEqual(Object.keys(response.body.fields), [field]);
    });
  }
});

describe('update and delete', () => {
  it('changes only the fields that were sent', async () => {
    const client = await loginAs();
    const { id } = await addApplication(client, { followUpDate: '2026-12-20', notes: 'Call HR' });

    const { body } = await client.patch(`${URL}/${id}`).send({ followUpDate: '' }).expect(200);
    assert.equal(body.application.followUpDate, null);
    assert.equal(body.application.notes, 'Call HR');
    assert.equal(body.application.company, validApplication.company);
  });

  it('refuses empty changes, and changes to the status, history or owner', async () => {
    const client = await loginAs();
    const { id } = await addApplication(client);

    for (const changes of [{}, { status: 'offer' }, { statusHistory: [] }, { user: UNKNOWN_ID }]) {
      await client.patch(`${URL}/${id}`).send(changes).expect(400);
    }
  });

  it('deletes an application', async () => {
    const client = await loginAs();
    const { id } = await addApplication(client);
    await client.delete(`${URL}/${id}`).expect(204);
    await client.get(`${URL}/${id}`).expect(404);
  });
});

describe('status changes', () => {
  it('updates the status and adds to the history', async () => {
    const client = await loginAs();
    const { id } = await addApplication(client);

    await client.patch(`${URL}/${id}/status`).send({ status: 'interview' }).expect(200);
    const { body } = await client
      .patch(`${URL}/${id}/status`)
      .send({ status: 'offer' })
      .expect(200);

    const { status, statusHistory } = body.application;
    assert.equal(status, 'offer');
    assert.deepEqual(
      statusHistory.map((change) => change.status),
      ['applied', 'interview', 'offer'],
    );
    assert.ok(statusHistory.every(({ changedAt }) => !Number.isNaN(Date.parse(changedAt))));
  });

  it('rejects the current status and unknown ones', async () => {
    const client = await loginAs();
    const { id } = await addApplication(client);
    for (const status of ['applied', 'unknown', undefined]) {
      await client.patch(`${URL}/${id}/status`).send({ status }).expect(400);
    }
    await client.patch(`${URL}/${UNKNOWN_ID}/status`).send({ status: 'offer' }).expect(404);
  });

  it('records a change once when it is sent twice at the same time', async () => {
    const client = await loginAs();
    const { id } = await addApplication(client);

    const attempts = await Promise.all(
      [1, 2].map(() => client.patch(`${URL}/${id}/status`).send({ status: 'offer' })),
    );
    assert.deepEqual(attempts.map(({ status }) => status).sort(), [200, 400]);

    const { body } = await client.get(`${URL}/${id}`);
    assert.equal(body.application.statusHistory.length, 2);
  });
});

describe('list and summary', () => {
  async function seed() {
    const client = await loginAs();
    await addApplication(client, {
      company: 'beta',
      appliedDate: '2026-12-03',
      followUpDate: '2026-12-30',
      location: 'Pune',
    });
    await addApplication(client, {
      company: 'Alpha',
      role: 'QA (C++)',
      appliedDate: '2026-12-01',
      status: 'interview',
    });
    await addApplication(client, {
      company: 'Gamma',
      appliedDate: '2026-12-02',
      followUpDate: '2026-12-10',
    });
    return client;
  }

  it('searches, filters and sorts', async () => {
    const client = await seed();
    const expectations = [
      [{}, ['beta', 'Gamma', 'Alpha']],
      [{ sort: 'oldest' }, ['Alpha', 'Gamma', 'beta']],
      [{ sort: 'company' }, ['Alpha', 'beta', 'Gamma']],
      [{ sort: 'followUp' }, ['Gamma', 'beta', 'Alpha']],
      [{ status: 'interview' }, ['Alpha']],
      [{ search: 'PUNE' }, ['beta']],
      [{ search: '(c++)' }, ['Alpha']],
      [{ search: '.*' }, []],
      [{ search: 'developer', status: 'applied', sort: 'oldest' }, ['Gamma', 'beta']],
    ];

    for (const [query, expected] of expectations) {
      const { body } = await client.get(URL).query(query).expect(200);
      assert.deepEqual(
        body.applications.map(({ company }) => company),
        expected,
        JSON.stringify(query),
      );
    }
  });

  it('rejects an unknown status or sort order', async () => {
    const client = await loginAs();
    await client.get(URL).query({ status: 'unknown' }).expect(400);
    await client.get(URL).query({ sort: 'unknown' }).expect(400);
  });

  it('counts applications by status, including empty ones', async () => {
    const client = await seed();
    const { body } = await client.get(`${URL}/summary`).expect(200);
    assert.deepEqual(body, {
      total: 3,
      byStatus: { applied: 2, assessment: 0, interview: 1, offer: 0, rejected: 0 },
    });
  });
});
