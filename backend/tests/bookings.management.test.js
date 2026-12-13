const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');

const app = require('../src/app');
const connectDB = require('../src/config/db');

const User = require('../src/models/User');
const Event = require('../src/models/Event');
const Booking = require('../src/models/Booking');

let owner;
let otherUser;
let userToken;
let otherToken;
let adminToken;

const eventIds = [];

before(async () => {
  await connectDB();

  owner = await User.create({
    name: 'Booking Owner',
    email: `owner-${randomUUID()}@example.com`,
    password: 'test-hashed-password',
  });

  otherUser = await User.create({
    name: 'Other User',
    email: `other-${randomUUID()}@example.com`,
    password: 'test-hashed-password',
  });

  userToken = jwt.sign(
    { role: 'user' },
    process.env.JWT_SECRET,
    { subject: owner._id.toString(), expiresIn: '1h' }
  );

  otherToken = jwt.sign(
    { role: 'user' },
    process.env.JWT_SECRET,
    { subject: otherUser._id.toString(), expiresIn: '1h' }
  );

  adminToken = jwt.sign(
    { role: 'admin' },
    process.env.JWT_SECRET,
    { subject: randomUUID(), expiresIn: '1h' }
  );
});

after(async () => {
  await Booking.deleteMany({
    user: { $in: [owner._id, otherUser._id] },
  });

  await Event.deleteMany({
    _id: { $in: eventIds },
  });

  await User.deleteMany({
    _id: { $in: [owner._id, otherUser._id] },
  });

  await mongoose.disconnect();
});

async function createEvent(seats = 10, past = false) {
  const event = await Event.create({
    eventCode: `MANAGE-${randomUUID()}`,
    name: 'StagePass Management Test',
    venue: 'Surat Arena',
    category: 'concert',
    dateTime: past
      ? new Date(Date.now() - 86400000)
      : new Date(Date.now() + 86400000),
    ticketPrice: 500,
    seatsAvailable: seats,
  });

  eventIds.push(event._id);

  return event;
}

async function createBooking(user, event, tickets = 2, status = 'confirmed') {
  return Booking.create({
    user: user._id,
    event: event._id,
    tickets,
    totalPrice: tickets * event.ticketPrice,
    status,
  });
}

// 1. User can see their own bookings
test('should return only the logged-in users bookings', async () => {
  const event = await createEvent();

  const ownBooking = await createBooking(owner, event, 2);
  const otherBooking = await createBooking(otherUser, event, 1);

  const response = await request(app)
    .get('/api/bookings/me')
    .set('Authorization', `Bearer ${userToken}`);

  assert.equal(response.status, 200);

  const ids = response.body.bookings.map(b => b._id);

  assert.ok(ids.includes(ownBooking._id.toString()));
  assert.ok(!ids.includes(otherBooking._id.toString()));
});

// 2. Admin can add seats
test('should allow admin to add seats', async () => {
  const event = await createEvent(10);

  const response = await request(app)
    .post(`/api/events/${event._id}/add-seats`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ seats: 5 });

  assert.equal(response.status, 200);
  assert.equal(response.body.event.seatsAvailable, 15);
});

// 3. Normal user cannot add seats
test('should prevent normal users from adding seats', async () => {
  const event = await createEvent(10);

  const response = await request(app)
    .post(`/api/events/${event._id}/add-seats`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ seats: 5 });

  assert.equal(response.status, 403);

  const unchanged = await Event.findById(event._id);
  assert.equal(unchanged.seatsAvailable, 10);
});

// 4. Reject invalid seat quantity
test('should reject zero seats when adding seats', async () => {
  const event = await createEvent();

  const response = await request(app)
    .post(`/api/events/${event._id}/add-seats`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ seats: 0 });

  assert.equal(response.status, 400);
});

// 5. Booking owner can cancel and restore seats
test('should cancel booking and restore available seats', async () => {
  const event = await createEvent(8);
  const booking = await createBooking(owner, event, 2);

  const response = await request(app)
    .post(`/api/bookings/${booking._id}/cancel`)
    .set('Authorization', `Bearer ${userToken}`);

  assert.equal(response.status, 200);

  const updatedBooking = await Booking.findById(booking._id);
  const updatedEvent = await Event.findById(event._id);

  assert.equal(updatedBooking.status, 'cancelled');
  assert.equal(updatedEvent.seatsAvailable, 10);
});

// 6. Another user cannot cancel someone else's booking
test('should prevent users from cancelling another users booking', async () => {
  const event = await createEvent(8);
  const booking = await createBooking(owner, event, 2);

  const response = await request(app)
    .post(`/api/bookings/${booking._id}/cancel`)
    .set('Authorization', `Bearer ${otherToken}`);

  assert.equal(response.status, 403);

  const unchangedEvent = await Event.findById(event._id);
  assert.equal(unchangedEvent.seatsAvailable, 8);
});

// 7. Prevent duplicate cancellation
test('should prevent cancelling an already cancelled booking', async () => {
  const event = await createEvent(8);
  const booking = await createBooking(owner, event, 2, 'cancelled');

  const response = await request(app)
    .post(`/api/bookings/${booking._id}/cancel`)
    .set('Authorization', `Bearer ${userToken}`);

  assert.equal(response.status, 409);
});

// 8. Prevent cancellation after event has started
test('should reject cancellation for past events', async () => {
  const event = await createEvent(8, true);
  const booking = await createBooking(owner, event, 2);

  const response = await request(app)
    .post(`/api/bookings/${booking._id}/cancel`)
    .set('Authorization', `Bearer ${userToken}`);

  assert.equal(response.status, 400);

  const unchangedBooking = await Booking.findById(booking._id);
  assert.equal(unchangedBooking.status, 'confirmed');
});