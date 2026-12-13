const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

const {
  authenticateToken,
  authorizeAdmin,
} = require('../middleware/authMiddleware');

const router = express.Router();


// Escape special regex characters in search input
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/events/search
router.get('/search', async (req, res) => {
  try {
    const {
      name,
      venue,
      category,
      startDate,
      endDate,
      minPrice,
      maxPrice,
    } = req.query;

    const filter = {
      dateTime: { $gt: new Date() },
    };

    if (name) {
      filter.name = {
        $regex: escapeRegex(name),
        $options: 'i',
      };
    }

    if (venue) {
      filter.venue = {
        $regex: escapeRegex(venue),
        $options: 'i',
      };
    }

    if (category) {
      filter.category = category.toLowerCase();
    }

    // Date range validation
    if (startDate) {
      const start = new Date(startDate);

      if (Number.isNaN(start.getTime())) {
        return res.status(400).json({
          message: 'Invalid start date.',
        });
      }

      filter.dateTime.$gte = start;
    }

    if (endDate) {
      const end = new Date(endDate);

      if (Number.isNaN(end.getTime())) {
        return res.status(400).json({
          message: 'Invalid end date.',
        });
      }

      filter.dateTime.$lte = end;
    }

    // Price range validation
    if (minPrice !== undefined || maxPrice !== undefined) {
      const min = minPrice !== undefined ? Number(minPrice) : 0;
      const max = maxPrice !== undefined ? Number(maxPrice) : Infinity;

      if (
        !Number.isFinite(min) ||
        min < 0 ||
        (maxPrice !== undefined &&
          (!Number.isFinite(max) || max < min))
      ) {
        return res.status(400).json({
          message: 'Invalid price range.',
        });
      }

      filter.ticketPrice = {
        $gte: min,
        $lte: max,
      };
    }

    const events = await Event.find(filter).sort({
      dateTime: 1,
    });

    return res.status(200).json({ events });

  } catch (error) {
    console.error('Event search error:', error.message);

    return res.status(500).json({
      message: 'Unable to search events.',
    });
  }
});

// GET /api/events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({
      dateTime: { $gt: new Date() },
    }).sort({ dateTime: 1 });

    return res.status(200).json({ events });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to fetch events.',
    });
  }
});

// POST /api/events - Admin only
router.post('/', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const event = await Event.create(req.body);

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

    if (
      error.name === 'ValidationError' ||
      error.name === 'CastError'
    ) {
      return res.status(400).json({
        message: 'Invalid event details.',
      });
    }

    return res.status(500).json({
      message: 'Unable to create event.',
    });
  }
});

// PUT /api/events/:id - Admin only
router.put('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid event ID.',
      });
    }

    const allowedFields = [
      'eventCode',
      'name',
      'venue',
      'category',
      'dateTime',
      'ticketPrice',
      'seatsAvailable',
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.hasOwn(req.body || {}, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'No valid event fields provided.',
      });
    }

    if (updates.eventCode) {
      const duplicate = await Event.findOne({
        eventCode: updates.eventCode,
        _id: { $ne: id },
      });

      if (duplicate) {
        return res.status(409).json({
          message: 'Event code already exists.',
        });
      }
    }

    const event = await Event.findByIdAndUpdate(
      id,
      { $set: updates },
{
  returnDocument: 'after',
  runValidators: true,
}
    );

    if (!event) {
      return res.status(404).json({
        message: 'Event not found.',
      });
    }

    return res.status(200).json({
      message: 'Event updated successfully.',
      event,
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Event code already exists.',
      });
    }

    if (
      error.name === 'ValidationError' ||
      error.name === 'CastError'
    ) {
      return res.status(400).json({
        message: 'Invalid event details.',
      });
    }

    return res.status(500).json({
      message: 'Unable to update event.',
    });
  }
});

// DELETE /api/events/:id - Admin only
router.delete('/:id', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid event ID.',
      });
    }

    const event = await Event.findByIdAndDelete(id);

    if (!event) {
      return res.status(404).json({
        message: 'Event not found.',
      });
    }

    return res.status(200).json({
      message: 'Event deleted successfully.',
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to delete event.',
    });
  }
});
// POST /api/events/:id/book
router.post('/:id/book', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { tickets } = req.body || {};

    // Validate event ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid event ID.',
      });
    }

    // Validate ticket quantity
    if (!Number.isInteger(tickets) || tickets < 1) {
      return res.status(400).json({
        message: 'Ticket quantity must be a positive whole number.',
      });
    }

    // Atomically reserve available seats.
    // This prevents concurrent requests from overselling tickets.
    const event = await Event.findOneAndUpdate(
      {
        _id: id,
        dateTime: { $gt: new Date() },
        seatsAvailable: { $gte: tickets },
      },
      {
        $inc: { seatsAvailable: -tickets },
      },
      {
        returnDocument: 'after',
        runValidators: true,
      }
    );

    // Find out why reservation failed
    if (!event) {
      const existingEvent = await Event.findById(id);

      if (!existingEvent) {
        return res.status(404).json({
          message: 'Event not found.',
        });
      }

      if (existingEvent.dateTime <= new Date()) {
        return res.status(400).json({
          message: 'Cannot book tickets for past events.',
        });
      }

      return res.status(409).json({
        message: 'Not enough seats available.',
      });
    }

    // Create booking after successful seat reservation
    try {
      const booking = await Booking.create({
        user: req.user.id,
        event: event._id,
        tickets,
        totalPrice: event.ticketPrice * tickets,
        status: 'confirmed',
      });

      return res.status(201).json({
        message: 'Tickets booked successfully.',
        booking,
      });

    } catch (bookingError) {
      // Restore seats if booking creation fails
      await Event.updateOne(
        { _id: event._id },
        { $inc: { seatsAvailable: tickets } }
      );

      throw bookingError;
    }

  } catch (error) {
    console.error('Booking error:', error.message);

    return res.status(500).json({
      message: 'Unable to complete booking.',
    });
  }
});
// POST /api/events/:id/add-seats - Admin only
router.post('/:id/add-seats', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { seats } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: 'Invalid event ID.',
      });
    }

    if (!Number.isInteger(seats) || seats <= 0) {
      return res.status(400).json({
        message: 'Seat quantity must be a positive whole number.',
      });
    }

    const event = await Event.findByIdAndUpdate(
      id,
      { $inc: { seatsAvailable: seats } },
      { returnDocument: 'after' }
    );

    if (!event) {
      return res.status(404).json({
        message: 'Event not found.',
      });
    }

    return res.status(200).json({
      message: 'Seats added successfully.',
      event,
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Unable to add seats.',
    });
  }
});
module.exports = router;