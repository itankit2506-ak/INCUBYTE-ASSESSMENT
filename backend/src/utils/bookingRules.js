function getTicketBookingError(tickets, availableSeats) {
  // Validate ticket quantity
  if (!Number.isInteger(tickets) || tickets < 1) {
    return 'Ticket count must be a whole number of at least 1.';
  }

  // Check available seats
  if (tickets > availableSeats) {
    return 'Not enough seats available.';
  }

  return null;
}

module.exports = {
  getTicketBookingError,
};