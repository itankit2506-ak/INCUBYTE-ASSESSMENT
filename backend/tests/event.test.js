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

async function getValidationError(event) {
  try {
    await event.validate();
    return null;
  } catch (error) {
    return error;
  }
}

test('should accept a valid event', async () => {
  const event = createValidEvent();

  assert.equal(await getValidationError(event), null);
});

test('should reject missing required fields', async () => {
  const event = new Event({});
  const error = await getValidationError(event);

  assert.ok(error.errors.eventCode);
  assert.ok(error.errors.name);
  assert.ok(error.errors.venue);
  assert.ok(error.errors.category);
  assert.ok(error.errors.dateTime);
  assert.ok(error.errors.ticketPrice);
  assert.ok(error.errors.seatsAvailable);
});

test('should reject an invalid category', async () => {
  const event = createValidEvent();
  event.category = 'party';

  const error = await getValidationError(event);

  assert.ok(error.errors.category);
});

test('should reject negative ticket prices', async () => {
  const event = createValidEvent();
  event.ticketPrice = -100;

  const error = await getValidationError(event);

  assert.ok(error.errors.ticketPrice);
});

test('should reject negative available seats', async () => {
  const event = createValidEvent();
  event.seatsAvailable = -5;

  const error = await getValidationError(event);

  assert.ok(error.errors.seatsAvailable);
});

test('should reject decimal available seats', async () => {
  const event = createValidEvent();
  event.seatsAvailable = 2.5;

  const error = await getValidationError(event);

  assert.ok(error.errors.seatsAvailable);
});

test('should declare event code as unique', () => {
  assert.equal(
    Event.schema.path('eventCode').options.unique,
    true
  );
});