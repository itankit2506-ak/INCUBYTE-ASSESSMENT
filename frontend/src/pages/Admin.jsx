import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { Ticket, Plus, Trash2, Users, CalendarDays } from 'lucide-react';
import { apiRequest } from '../config/api';

function Admin() {
  const [user] = useState(() => {
    const token = localStorage.getItem('stagepass_token');
    const savedUser = localStorage.getItem('stagepass_user');

    if (!token || !savedUser) return null;

    try {
      return JSON.parse(savedUser);
    } catch {
      return null;
    }
  });

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [form, setForm] = useState({
    eventCode: '',
    name: '',
    venue: '',
    category: 'concert',
    dateTime: '',
    ticketPrice: '',
    seatsAvailable: '',
  });

  useEffect(() => {
    async function loadEvents() {
      try {
        setLoading(true);

        const result = await apiRequest('/api/events');

        setEvents(result.events || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    if (user?.role === 'admin') {
      loadEvents();
    }
  }, [user]);

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  async function handleCreateEvent(e) {
    e.preventDefault();

    setError('');
    setSuccess('');

    try {
      const result = await apiRequest('/api/events', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          ticketPrice: Number(form.ticketPrice),
          seatsAvailable: Number(form.seatsAvailable),
          dateTime: new Date(form.dateTime).toISOString(),
        }),
      });

      setSuccess(result.message);
      setForm({
        eventCode: '',
        name: '',
        venue: '',
        category: 'concert',
        dateTime: '',
        ticketPrice: '',
        seatsAvailable: '',
      });

      const updated = await apiRequest('/api/events');
      setEvents(updated.events || []);

    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteEvent(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this event?'
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/api/events/${id}`, {
        method: 'DELETE',
      });

      setSuccess('Event deleted successfully.');

      setEvents((previous) =>
        previous.filter((event) => event._id !== id)
      );

    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddSeats(id) {
    const seats = Number(
      window.prompt('Enter additional seats:')
    );

    if (!Number.isInteger(seats) || seats <= 0) return;

    try {
      await apiRequest(`/api/events/${id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats }),
      });

      setSuccess('Seats added successfully.');

      const updated = await apiRequest('/api/events');
      setEvents(updated.events || []);

    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-[#faf9f6]">

      <header className="flex items-center justify-between border-b bg-white px-6 py-5">
        <h1 className="text-2xl font-extrabold text-violet-700">
          StagePass Admin
        </h1>

        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold">
            {user.name}
          </span>

          <Link
            to="/"
            className="rounded-lg bg-gray-100 px-4 py-2 font-semibold"
          >
            User View
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">

        <h2 className="text-3xl font-extrabold">
          Admin Dashboard
        </h2>

        <p className="mt-2 text-gray-500">
          Manage StagePass events and available tickets.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <CalendarDays className="text-violet-600" />
            <p className="mt-3 text-gray-500">Total Events</p>
            <h3 className="text-3xl font-bold">{events.length}</h3>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Ticket className="text-violet-600" />
            <p className="mt-3 text-gray-500">Available Seats</p>
            <h3 className="text-3xl font-bold">
              {events.reduce(
                (total, event) => total + event.seatsAvailable,
                0
              )}
            </h3>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Users className="text-violet-600" />
            <p className="mt-3 text-gray-500">Admin Account</p>
            <h3 className="text-lg font-bold">Active</h3>
          </div>

        </div>

        {error && (
          <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        {success && (
          <p className="mt-6 rounded-xl bg-green-50 p-4 text-green-700">
            {success}
          </p>
        )}

        <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">

          <h3 className="mb-6 flex items-center gap-2 text-xl font-bold">
            <Plus className="text-violet-600" />
            Create New Event
          </h3>

          <form
            onSubmit={handleCreateEvent}
            className="grid gap-4 sm:grid-cols-2"
          >

            {[
              ['eventCode', 'Event Code'],
              ['name', 'Event Name'],
              ['venue', 'Venue'],
            ].map(([field, label]) => (
              <input
                key={field}
                required
                placeholder={label}
                value={form[field]}
                onChange={(e) =>
                  setForm({ ...form, [field]: e.target.value })
                }
                className="rounded-xl border p-3 outline-none focus:border-violet-600"
              />
            ))}

            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
              className="rounded-xl border p-3"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>

            <input
              required
              type="datetime-local"
              value={form.dateTime}
              onChange={(e) =>
                setForm({ ...form, dateTime: e.target.value })
              }
              className="rounded-xl border p-3"
            />

            <input
              required
              type="number"
              min="0"
              placeholder="Ticket Price"
              value={form.ticketPrice}
              onChange={(e) =>
                setForm({ ...form, ticketPrice: e.target.value })
              }
              className="rounded-xl border p-3"
            />

            <input
              required
              type="number"
              min="0"
              placeholder="Available Seats"
              value={form.seatsAvailable}
              onChange={(e) =>
                setForm({ ...form, seatsAvailable: e.target.value })
              }
              className="rounded-xl border p-3"
            />

            <button
              type="submit"
              className="rounded-xl bg-violet-600 p-4 font-bold text-white hover:bg-violet-700 sm:col-span-2"
            >
              Create Event
            </button>

          </form>

        </section>

        <section className="mt-10">

          <h3 className="mb-6 text-2xl font-bold">
            Manage Events
          </h3>

          {loading && <p>Loading events...</p>}

          <div className="space-y-4">

            {events.map((event) => (
              <div
                key={event._id}
                className="flex flex-col justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >

                <div>
                  <h4 className="font-bold text-lg">
                    {event.name}
                  </h4>

                  <p className="text-sm text-gray-500">
                    {event.eventCode} · {event.venue}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    ₹{event.ticketPrice} · {event.seatsAvailable} seats
                  </p>
                </div>

                <div className="flex gap-3">

                  <button
                    onClick={() => handleAddSeats(event._id)}
                    className="rounded-lg bg-violet-100 px-4 py-2 font-semibold text-violet-700"
                  >
                    Add Seats
                  </button>

                  <button
                    onClick={() => handleDeleteEvent(event._id)}
                    className="rounded-lg bg-red-50 px-4 py-2 text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>

                </div>

              </div>
            ))}

          </div>

        </section>

      </main>
    </div>
  );
}

export default Admin;