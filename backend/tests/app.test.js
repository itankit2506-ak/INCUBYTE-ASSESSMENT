const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../src/app');

test('GET /api/health should return API status', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 200);

  assert.deepEqual(response.body, {
    status: 'ok',
    message: 'StagePass API is running',
  });
});