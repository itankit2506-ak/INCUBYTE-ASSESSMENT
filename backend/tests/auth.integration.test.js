const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');

test('complete registration and login integration flow', async () => {
  await connectDB();

  const email = `test-${randomUUID()}@example.com`;
  const password = 'StagePassTest123!';

  try {
    // 1. Register user
    const registration = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email,
        password,
      });

    assert.equal(registration.status, 201);
    assert.equal(registration.body.user.email, email);

    // 2. Verify password is hashed in MongoDB
    const savedUser = await User.findOne({ email })
      .select('+password');

    assert.ok(savedUser);
    assert.notEqual(savedUser.password, password);

    assert.equal(
      await bcrypt.compare(password, savedUser.password),
      true
    );

    // 3. Login with correct credentials
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email, password });

    assert.equal(login.status, 200);
    assert.ok(login.body.token);

    // 4. Verify JWT token
    const decoded = jwt.verify(
      login.body.token,
      process.env.JWT_SECRET
    );

    assert.equal(decoded.sub, savedUser._id.toString());
    assert.equal(decoded.role, 'user');

    // 5. Reject incorrect password
    const invalidLogin = await request(app)
      .post('/api/auth/login')
      .send({
        email,
        password: 'WrongPassword123!',
      });

    assert.equal(invalidLogin.status, 401);

  } finally {
    // Clean up test user
    await User.deleteMany({ email });
    await mongoose.disconnect();
  }
});