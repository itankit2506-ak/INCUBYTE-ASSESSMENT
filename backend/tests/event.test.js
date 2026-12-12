const test = require('node:test');
const assert = require('node:assert/strict');

const Event = require('../src/models/Event');

function createValidEvent() {
  return new Event({
    eventCode: 'EVT-001',
    name: 'Live Music Night',
    venue: 'Ahmedabad Arena',
    category: 'concert',
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 1500,
    seatsAvailable: 200,
  });
}

test('should accept a valid event', () => {
  const event = createValidEvent();

  assert.equal(event.validateSync(), undefined);
});

test('should reject missing required fields', () => {
  const event = new Event({});
  const error = event.validateSync();

  assert.ok(error.errors.eventCode);
  assert.ok(error.errors.name);
  assert.ok(error.errors.venue);
  assert.ok(error.errors.category);
  assert.ok(error.errors.dateTime);
  assert.ok(error.errors.ticketPrice);
  assert.ok(error.errors.seatsAvailable);
});

test('should reject an invalid category', () => {
  const event = createValidEvent();
  event.category = 'party';

  assert.ok(event.validateSync().errors.category);
});

test('should reject negative ticket prices', () => {
  const event = createValidEvent();
  event.ticketPrice = -100;

  assert.ok(event.validateSync().errors.ticketPrice);
});

test('should reject negative available seats', () => {
  const event = createValidEvent();
  event.seatsAvailable = -5;

  assert.ok(event.validateSync().errors.seatsAvailable);
});

test('should reject decimal available seats', () => {
  const event = createValidEvent();
  event.seatsAvailable = 2.5;

  assert.ok(event.validateSync().errors.seatsAvailable);
});

test('should declare event code as unique', () => {
  assert.equal(
    Event.schema.path('eventCode').options.unique,
    true
  );
});