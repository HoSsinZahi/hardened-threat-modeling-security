const jwt = require('jsonwebtoken');
const { request, makeApp, authHeader, seedUsers, sampleModel } = require('../helpers');
const { createModel } = require('../../src/services/modelService');
const { generateFindings } = require('../../src/services/analysisService');
const { updateMitigation } = require('../../src/services/mitigationService');
const { evaluateGate } = require('../../src/services/gateService');
const { generateReport } = require('../../src/services/reportService');
const { solve } = require('../../src/solve');

describe('api integration', () => {
  test('health endpoint works', async () => {
    const res = await request(makeApp()).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('registration hashes password and login returns jwt', async () => {
    const app = makeApp();
    const register = await request(app).post('/auth/register').send({
      email: 'alice@example.com',
      password: 'StrongPass!123',
      role: 'viewer'
    });
    expect(register.status).toBe(201);
    const login = await request(app).post('/auth/login').send({
      email: 'alice@example.com',
      password: 'StrongPass!123'
    });
    expect(login.status).toBe(200);
    expect(login.body.data.token).toBeTruthy();
    expect(jwt.decode(login.body.data.token).email).toBe('alice@example.com');
  });

  test('duplicate email rejected', async () => {
    const app = makeApp();
    await request(app).post('/auth/register').send({
      email: 'alice@example.com',
      password: 'StrongPass!123',
      role: 'viewer'
    });
    const duplicate = await request(app).post('/auth/register').send({
      email: 'alice@example.com',
      password: 'AnotherStrong!123',
      role: 'viewer'
    });
    expect(duplicate.status).toBe(400);
  });

  test('missing token returns 401', async () => {
    const res = await request(makeApp()).get('/models');
    expect(res.status).toBe(401);
  });

  test('forbidden role returns 403', async () => {
    const users = seedUsers();
    const login = await request(makeApp()).post('/auth/login').send({
      email: users.viewer.email,
      password: 'ViewerStrong!123'
    });
    const res = await request(makeApp()).post('/models').set(authHeader(login.body.data.token)).send(sampleModel());
    expect(res.status).toBe(403);
  });

  test('model lifecycle endpoints work', async () => {
    const users = seedUsers();
    const login = await request(makeApp()).post('/auth/login').send({
      email: users.engineer.email,
      password: 'EngineerStrong!123'
    });
    const auth = authHeader(login.body.data.token);

    const created = await request(makeApp()).post('/models').set(auth).send(sampleModel());
    expect(created.status).toBe(201);

    const analyzed = await request(makeApp()).post(`/models/${created.body.data.model.id}/analyze`).set(auth).send({});
    expect(analyzed.status).toBe(200);
    expect(analyzed.body.data.findings).toHaveLength(12);

    const architectLogin = await request(makeApp()).post('/auth/login').send({
      email: users.architect.email,
      password: 'ArchitectStrong!123'
    });
    const gate = await request(makeApp())
      .post(`/models/${created.body.data.model.id}/gates`)
      .set(authHeader(architectLogin.body.data.token))
      .send({ reviewerApproval: true, reviewerName: 'architect' });
    expect(gate.status).toBe(200);

    const report = await request(makeApp()).get(`/models/${created.body.data.model.id}/report`).set(auth);
    expect(report.status).toBe(200);
    expect(report.body.data.report.totalFindings).toBe(12);
  });

  test('audit endpoint works for privileged roles', async () => {
    const users = seedUsers();
    const login = await request(makeApp()).post('/auth/login').send({
      email: users.engineer.email,
      password: 'EngineerStrong!123'
    });
    const res = await request(makeApp()).get('/audit').set(authHeader(login.body.data.token));
    expect(res.status).toBe(200);
  });

  test('solve workflow passes', () => {
    const result = solve();
    expect(result.success).toBe(true);
    expect(result.gateStatus).toBe('passed');
    expect(result.findingsCount).toBe(12);
    expect(result.reportSummary.totalFindings).toBe(12);
    expect(result.missingControls).toEqual([]);
  });
});
