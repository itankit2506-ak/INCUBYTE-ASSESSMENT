const express = require('express');
const mongoose = require('mongoose');

const Booking = require('../models/Booking');
const Event = require('../models/Event');

const {
  authenticateToken,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticateToken);

// GET /api/bookings/me
// Get logged-in user's bookings
router.get('/me', async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user.id,
    })
      .populate('event')
      .sort({ createdAt: -1 });

    return res.status(200).json({ bookings });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to fetch bookings.',
    });
  }
});

// POST /api/bookings/:id/cancel
// Cancel own booking and restore seats atomically
router.post('/:id/cancel', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      message: 'Invalid booking ID.',
    });
  }

  const session = await mongoose.startSession();
  let result;

  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(
        req.params.id
      ).session(session);

      if (!booking) {
        result = {
          status: 404,
          body: { message: 'Booking not found.' },
        };
        return;
      }

      if (booking.user.toString() !== req.user.id) {
        result = {
          status: 403,
          body: { message: 'You cannot cancel this booking.' },
        };
        return;
      }

      if (booking.status !== 'confirmed') {
        result = {
          status: 409,
          body: { message: 'Booking is already cancelled.' },
        };
        return;
      }

      const event = await Event.findById(
        booking.event
      ).session(session);

      if (!event) {
        result = {
          status: 404,
          body: { message: 'Event not found.' },
        };
        return;
      }

      if (event.dateTime <= new Date()) {
        result = {
          status: 400,
          body: {
            message: 'Cannot cancel booking after the event has started.',
          },
        };
        return;
      }

      const cancelledBooking = await Booking.findOneAndUpdate(
        {
          _id: booking._id,
          user: req.user.id,
          status: 'confirmed',
        },
        {
          $set: { status: 'cancelled' },
        },
        {
          returnDocument: 'after',
          session,
        }
      );

      if (!cancelledBooking) {
        result = {
          status: 409,
          body: { message: 'Booking is already cancelled.' },
        };
        return;
      }

      await Event.updateOne(
        { _id: event._id },
        { $inc: { seatsAvailable: booking.tickets } },
        { session }
      );

      result = {
        status: 200,
        body: {
          message: 'Booking cancelled successfully.',
          booking: cancelledBooking,
        },
      };
    });

    return res.status(result.status).json(result.body);

  } catch (error) {
    console.error('Cancellation error:', error.message);

    return res.status(500).json({
      message: 'Unable to cancel booking.',
    });

  } finally {
    await session.endSession();
  }
});

module.exports = router;