const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');

const Booking = require('../src/models/Booking');

const validBooking = {
  user: new mongoose.Types.ObjectId(),
  event: new mongoose.Types.ObjectId(),
  tickets: 2,
  totalPrice: 1000,
};

// Test 1: Accept valid booking
test('should accept a valid booking', async () => {
  const booking = new Booking(validBooking);

  await assert.doesNotReject(() => booking.validate());
});

// Test 2: Reject zero tickets
test('should reject zero tickets', async () => {
  const booking = new Booking({
    ...validBooking,
    tickets: 0,
  });

  await assert.rejects(() => booking.validate());
});

// Test 3: Reject negative tickets
test('should reject negative tickets', async () => {
  const booking = new Booking({
    ...validBooking,
    tickets: -2,
  });

  await assert.rejects(() => booking.validate());
});

// Test 4: Reject decimal tickets
test('should reject decimal ticket quantities', async () => {
  const booking = new Booking({
    ...validBooking,
    tickets: 1.5,
  });

  await assert.rejects(() => booking.validate());
});

// Test 5: Default status should be confirmed
test('should default booking status to confirmed', () => {
  const booking = new Booking(validBooking);

  assert.equal(booking.status, 'confirmed');
});

// Test 6: Reject invalid booking status
test('should reject invalid booking status', async () => {
  const booking = new Booking({
    ...validBooking,
    status: 'pending',
  });

  await assert.rejects(() => booking.validate());
});