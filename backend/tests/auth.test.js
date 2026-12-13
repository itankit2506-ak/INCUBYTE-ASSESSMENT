const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../src/app');

test('should reject registration with missing fields', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({});

  assert.equal(response.status, 400);

  assert.deepEqual(response.body, {
    message: 'Name, email and password are required.',
  });
});

test('should reject invalid email address', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Ankit',
      email: 'invalid-email',
      password: 'Password123',
    });

  assert.equal(response.status, 400);

  assert.deepEqual(response.body, {
    message: 'Please provide a valid email address.',
  });
});

test('should reject passwords shorter than 8 characters', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Ankit',
      email: 'ankit@example.com',
      password: '12345',
    });

  assert.equal(response.status, 400);

  assert.deepEqual(response.body, {
    message: 'Password must be at least 8 characters long.',
  });
});
test('should reject login with missing credentials', async () => {
  const response = await request(app)
    .post('/api/auth/login')
    .send({});

  assert.equal(response.status, 400);

  assert.deepEqual(response.body, {
    message: 'Email and password are required.',
  });
});

test('should reject login with invalid email address', async () => {
  const response = await request(app)
    .post('/api/auth/login')
    .send({
      email: 'invalid-email',
      password: 'Password123',
    });

  assert.equal(response.status, 400);

  assert.deepEqual(response.body, {
    message: 'Please provide a valid email address.',
  });
});