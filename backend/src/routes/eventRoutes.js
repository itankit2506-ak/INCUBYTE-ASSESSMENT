const express = require('express');
const Event = require('../models/Event');

const {
  authenticateToken,
  authorizeAdmin,
} = require('../middleware/authMiddleware');

const router = express.Router();

// All event routes require authentication
router.use(authenticateToken);

// GET /api/events - Get all upcoming events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({
      dateTime: { $gt: new Date() },
    }).sort({ dateTime: 1 });

    return res.status(200).json({ events });
  } catch (error) {
    console.error('Event listing error:', error.message);

    return res.status(500).json({
      message: 'Unable to fetch events.',
    });
  }
});

// POST /api/events - Create event (Admin only)
router.post('/', authorizeAdmin, async (req, res) => {
  try {
    const {
      eventCode,
      name,
      venue,
      category,
      dateTime,
      ticketPrice,
      seatsAvailable,
    } = req.body || {};

    const existingEvent = await Event.findOne({ eventCode });

    if (existingEvent) {
      return res.status(409).json({
        message: 'Event code already exists.',
      });
    }

    const event = await Event.create({
      eventCode,
      name,
      venue,
      category,
      dateTime,
      ticketPrice,
      seatsAvailable,
    });

    return res.status(201).json({
      message: 'Event created successfully.',
      event,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Event code already exists.',
      });
    }

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        message: 'Invalid event details.',
      });
    }

    console.error('Event creation error:', error.message);

    return res.status(500).json({
      message: 'Unable to create event.',
    });
  }
});

module.exports = router;