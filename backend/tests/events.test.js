const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

const app = require('../src/app');
const connectDB = require('../src/config/db');
const Event = require('../src/models/Event');

test('event management API should enforce authentication and admin authorization', async () => {
  await connectDB();

  const eventCode = `TEST-${randomUUID()}`;

  const eventData = {
    eventCode,
    name: 'StagePass Music Festival',
    venue: 'Ahmedabad Arena',
    category: 'concert',
    dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    ticketPrice: 500,
    seatsAvailable: 100,
  };

  const adminToken = jwt.sign(
    { role: 'admin' },
    process.env.JWT_SECRET,
    {
      subject: randomUUID(),
      expiresIn: '1h',
    }
  );

  const userToken = jwt.sign(
    { role: 'user' },
    process.env.JWT_SECRET,
    {
      subject: randomUUID(),
      expiresIn: '1h',
    }
  );

  try {
    // 1. Unauthenticated users cannot view protected events
    const unauthorizedList = await request(app)
      .get('/api/events');

    assert.equal(unauthorizedList.status, 401);

    // 2. Unauthenticated users cannot create events
    const unauthorizedCreate = await request(app)
      .post('/api/events')
      .send(eventData);

    assert.equal(unauthorizedCreate.status, 401);

    // 3. Normal users cannot create events
    const userCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(eventData);

    assert.equal(userCreate.status, 403);

    // 4. Admin can create events
    const adminCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(eventData);

    assert.equal(adminCreate.status, 201);
    assert.equal(adminCreate.body.event.eventCode, eventCode);

    // 5. Duplicate event codes must be rejected
    const duplicateCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(eventData);

    assert.equal(duplicateCreate.status, 409);

    // 6. Authenticated users can view upcoming events
    const eventList = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken}`);

    assert.equal(eventList.status, 200);

    assert.ok(
      eventList.body.events.some(
        (event) => event.eventCode === eventCode
      )
    );

  } finally {
    await Event.deleteMany({ eventCode });
    await mongoose.disconnect();
  }
});