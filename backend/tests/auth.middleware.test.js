const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET =
  process.env.JWT_SECRET || 'middleware-test-secret';

const {
  authenticateToken,
  authorizeAdmin,
} = require('../src/middleware/authMiddleware');

const app = express();

app.get('/protected', authenticateToken, (req, res) => {
  res.status(200).json({
    userId: req.user.id,
    role: req.user.role,
  });
});

app.get('/admin', authenticateToken, authorizeAdmin, (req, res) => {
  res.status(200).json({
    message: 'Admin access granted.',
  });
});

function generateToken(role = 'user') {
  return jwt.sign(
    { role },
    process.env.JWT_SECRET,
    {
      subject: '507f1f77bcf86cd799439011',
      expiresIn: '1h',
    }
  );
}

// Test 1: Reject requests without token
test('should reject requests without authentication token', async () => {
  const response = await request(app).get('/protected');

  assert.equal(response.status, 401);

  assert.deepEqual(response.body, {
    message: 'Authentication token is required.',
  });
});

// Test 2: Reject invalid token
test('should reject invalid authentication token', async () => {
  const response = await request(app)
    .get('/protected')
    .set('Authorization', 'Bearer invalid-token');

  assert.equal(response.status, 401);

  assert.deepEqual(response.body, {
    message: 'Invalid or expired token.',
  });
});

// Test 3: Allow authenticated user
test('should allow requests with valid authentication token', async () => {
  const token = generateToken();

  const response = await request(app)
    .get('/protected')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(response.status, 200);
  assert.equal(response.body.role, 'user');
});

// Test 4: Reject normal user from admin route
test('should reject normal users from admin routes', async () => {
  const token = generateToken('user');

  const response = await request(app)
    .get('/admin')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(response.status, 403);

  assert.deepEqual(response.body, {
    message: 'Admin access required.',
  });
});

// Test 5: Allow admin access
test('should allow admins to access admin routes', async () => {
  const token = generateToken('admin');

  const response = await request(app)
    .get('/admin')
    .set('Authorization', `Bearer ${token}`);

  assert.equal(response.status, 200);

  assert.deepEqual(response.body, {
    message: 'Admin access granted.',
  });
});