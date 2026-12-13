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

let user;
let userToken;
let events = [];

async function createEvent(seatsAvailable = 10, past = false) {
  const event = await Event.create({
    eventCode: `BOOK-${randomUUID()}`,
    name: 'StagePass Test Concert',
    venue: 'Surat Arena',
    category: 'concert',
    dateTime: past
      ? new Date(Date.now() - 86400000)
      : new Date(Date.now() + 86400000),
    ticketPrice: 500,
    seatsAvailable,
  });

  events.push(event._id);
  return event;
}

before(async () => {
  await connectDB();

  user = await User.create({
    name: 'Booking Test User',
    email: `booking-${randomUUID()}@example.com`,
    password: 'test-hashed-password',
  });

  userToken = jwt.sign(
    { role: 'user' },
    process.env.JWT_SECRET,
    {
      subject: user._id.toString(),
      expiresIn: '1h',
    }
  );
});

after(async () => {
  await Booking.deleteMany({ user: user._id });
  await Event.deleteMany({ _id: { $in: events } });
  await User.findByIdAndDelete(user._id);
  await mongoose.disconnect();
});

test('should reject booking without authentication', async () => {
  const event = await createEvent();

  const response = await request(app)
    .post(`/api/events/${event._id}/book`)
    .send({ tickets: 2 });

  assert.equal(response.status, 401);
});

test('should successfully book tickets and reduce available seats', async () => {
  const event = await createEvent(10);

  const response = await request(app)
    .post(`/api/events/${event._id}/book`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ tickets: 2 });

  assert.equal(response.status, 201);
  assert.equal(response.body.booking.tickets, 2);
  assert.equal(response.body.booking.totalPrice, 1000);
  assert.equal(response.body.booking.status, 'confirmed');

  const updatedEvent = await Event.findById(event._id);

  assert.equal(updatedEvent.seatsAvailable, 8);
});

test('should reject zero ticket booking', async () => {
  const event = await createEvent();

  const response = await request(app)
    .post(`/api/events/${event._id}/book`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ tickets: 0 });

  assert.equal(response.status, 400);
});

test('should reject booking when seats are insufficient', async () => {
  const event = await createEvent(1);

  const response = await request(app)
    .post(`/api/events/${event._id}/book`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ tickets: 2 });

  assert.equal(response.status, 409);

  const updatedEvent = await Event.findById(event._id);

  assert.equal(updatedEvent.seatsAvailable, 1);
});

test('should reject booking for past events', async () => {
  const event = await createEvent(10, true);

  const response = await request(app)
    .post(`/api/events/${event._id}/book`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ tickets: 1 });

  assert.equal(response.status, 400);
});

test('should prevent overselling during concurrent bookings', async () => {
  const event = await createEvent(1);

  const makeBooking = () => request(app)
    .post(`/api/events/${event._id}/book`)
    .set('Authorization', `Bearer ${userToken}`)
    .send({ tickets: 1 });

  const responses = await Promise.all([
    makeBooking(),
    makeBooking(),
  ]);

  const successful = responses.filter(
    response => response.status === 201
  );

  const rejected = responses.filter(
    response => response.status === 409
  );

  assert.equal(successful.length, 1);
  assert.equal(rejected.length, 1);

  const updatedEvent = await Event.findById(event._id);

  assert.equal(updatedEvent.seatsAvailable, 0);
});