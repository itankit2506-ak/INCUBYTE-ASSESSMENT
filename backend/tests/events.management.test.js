const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

const app = require('../src/app');
const connectDB = require('../src/config/db');
const Event = require('../src/models/Event');

let event1;
let event2;
let adminToken;
let userToken;

before(async () => {
  await connectDB();

  adminToken = jwt.sign(
    { role: 'admin' },
    process.env.JWT_SECRET,
    { subject: randomUUID(), expiresIn: '1h' }
  );

  userToken = jwt.sign(
    { role: 'user' },
    process.env.JWT_SECRET,
    { subject: randomUUID(), expiresIn: '1h' }
  );

  event1 = await Event.create({
    eventCode: `SEARCH-${randomUUID()}`,
    name: 'River Music Festival',
    venue: 'Surat Arena',
    category: 'concert',
    dateTime: new Date(Date.now() + 10 * 86400000),
    ticketPrice: 500,
    seatsAvailable: 100,
  });

  event2 = await Event.create({
    eventCode: `SEARCH-${randomUUID()}`,
    name: 'Technology Conference',
    venue: 'Ahmedabad Hall',
    category: 'conference',
    dateTime: new Date(Date.now() + 20 * 86400000),
    ticketPrice: 1000,
    seatsAvailable: 200,
  });
});

after(async () => {
  await Event.deleteMany({
    _id: { $in: [event1._id, event2._id] },
  });

  await mongoose.disconnect();
});

test('should search events by name', async () => {
  const response = await request(app)
    .get('/api/events/search?name=River')
    .set('Authorization', `Bearer ${userToken}`);

  assert.equal(response.status, 200);
  assert.ok(response.body.events.length >= 1);
});

test('should search events by category and venue', async () => {
  const response = await request(app)
    .get('/api/events/search?category=concert&venue=Surat')
    .set('Authorization', `Bearer ${userToken}`);

  assert.equal(response.status, 200);
  assert.ok(response.body.events.length >= 1);
});

test('should search events by price range', async () => {
  const response = await request(app)
    .get('/api/events/search?minPrice=400&maxPrice=600')
    .set('Authorization', `Bearer ${userToken}`);

  assert.equal(response.status, 200);
  assert.ok(response.body.events.length >= 1);
});

test('should update an event as admin', async () => {
  const response = await request(app)
    .put(`/api/events/${event1._id}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ name: 'Updated River Festival' });

  assert.equal(response.status, 200);
  assert.equal(response.body.event.name, 'Updated River Festival');
});

test('should prevent normal users from updating events', async () => {
  const response = await request(app)
    .put(`/api/events/${event1._id}`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ name: 'Unauthorized Update' });

  assert.equal(response.status, 403);
});

test('should delete an event as admin', async () => {
  const response = await request(app)
    .delete(`/api/events/${event2._id}`)
    .set('Authorization', `Bearer ${adminToken}`);

  assert.equal(response.status, 200);

  const deletedEvent = await Event.findById(event2._id);

  assert.equal(deletedEvent, null);
});