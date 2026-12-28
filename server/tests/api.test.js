import { describe, it, expect } from 'vitest';
const request = require('supertest');
const app = require('../server');

describe('API', () => {
  it('returns health fields', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('roll_no');
    expect(response.body.problem).toBe(2);
    expect(response.body.commit).toBeTruthy();
  });
  it('rejects invalid traffic', async () => {
    const response = await request(app).post('/api/estimate').send({
      scenarioName: 'Test',
      users: 1,
      storageGB: 0,
      dataOutGB: 0,
      needsOSControl: false,
      dataMustStayOnCampus: false,
      readyMadeSoftwareSuitable: false,
      sharedInstitutionalWorkload: false,
      traffic: [1, 2],
    });
    expect(response.status).toBe(400);
  });
  it('estimates a valid workload', async () => {
    const traffic = Array(24).fill(100);
    const response = await request(app).post('/api/estimate').send({
      scenarioName: 'Test',
      users: 800,
      storageGB: 100,
      dataOutGB: 50,
      needsOSControl: false,
      dataMustStayOnCampus: true,
      readyMadeSoftwareSuitable: false,
      sharedInstitutionalWorkload: false,
      traffic,
    });
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
  it('returns an invalid scenario ID status', async () => {
    const response = await request(app).get('/api/scenarios/not-an-id');
    expect(response.status).toBe(400);
  });
});
