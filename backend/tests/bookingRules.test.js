const test = require('node:test');
const assert = require('node:assert/strict');

const { getTicketBookingError } = require('../src/utils/bookingRules');

test('should accept valid ticket quantity', () => {
  assert.equal(getTicketBookingError(2, 10), null);
});

test('should reject zero tickets', () => {
  assert.equal(
    getTicketBookingError(0, 10),
    'Ticket count must be a whole number of at least 1.'
  );
});

test('should reject negative tickets', () => {
  assert.equal(
    getTicketBookingError(-2, 10),
    'Ticket count must be a whole number of at least 1.'
  );
});

test('should reject decimal ticket quantity', () => {
  assert.equal(
    getTicketBookingError(1.5, 10),
    'Ticket count must be a whole number of at least 1.'
  );
});

test('should reject tickets exceeding available seats', () => {
  assert.equal(
    getTicketBookingError(15, 10),
    'Not enough seats available.'
  );
});