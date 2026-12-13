import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { apiRequest } from '../config/api'
import { Ticket, CalendarDays, MapPin } from 'lucide-react'

function MyBookings() {
  const token = localStorage.getItem('stagepass_token')

  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  useEffect(() => {
    async function fetchBookings() {
      try {
        const result = await apiRequest('/api/bookings/me')
        setBookings(result.bookings || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) fetchBookings()
    else setLoading(false)
  }, [token])

  if (!token) {
    return <Navigate to="/login" replace />
  }

  async function handleCancel(id) {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return
    }

    try {
      setCancellingId(id)

      const result = await apiRequest(`/api/bookings/${id}/cancel`, {
        method: 'POST',
      })

      setBookings(previous =>
        previous.map(booking =>
          booking._id === id
            ? { ...booking, status: 'cancelled' }
            : booking
        )
      )

      alert(result.message)

    } catch (err) {
      setError(err.message)
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#faf9f6]">

      <header className="border-b bg-white px-6 py-5">
        <div className="mx-auto flex max-w-6xl justify-between">
          <Link to="/" className="text-2xl font-extrabold">
            Stage<span className="text-violet-600">Pass.</span>
          </Link>

          <Link to="/" className="font-semibold text-violet-600">
            Back to Events
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">

        <p className="font-bold uppercase tracking-widest text-violet-600">
          YOUR EXPERIENCES
        </p>

        <h1 className="mt-3 text-4xl font-extrabold">
          My Bookings
        </h1>

        <p className="mt-3 text-gray-500">
          View and manage your event tickets.
        </p>

        {error && (
          <p className="mt-6 rounded-xl bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <p className="mt-10">Loading your bookings...</p>
        ) : bookings.length === 0 ? (

          <div className="mt-10 rounded-2xl bg-white p-12 text-center shadow-sm">
            <Ticket size={45} className="mx-auto text-violet-500" />

            <h2 className="mt-5 text-2xl font-bold">
              No Bookings Yet
            </h2>

            <p className="mt-3 text-gray-500">
              Your booked tickets will appear here.
            </p>

            <Link
              to="/"
              className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 font-bold text-white"
            >
              Explore Events
            </Link>
          </div>

        ) : (

          <div className="mt-10 grid gap-6">

            {bookings.map(booking => {
              const event = booking.event

              return (
                <article
                  key={booking._id}
                  className="rounded-2xl border bg-white p-6 shadow-sm"
                >

                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                    booking.status === 'confirmed'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {booking.status.toUpperCase()}
                  </span>

                  <h2 className="mt-4 text-2xl font-bold">
                    {event?.name || 'Event unavailable'}
                  </h2>

                  <div className="mt-4 space-y-3 text-sm text-gray-500">

                    <p className="flex items-center gap-2">
                      <MapPin size={17} />
                      {event?.venue || 'Venue unavailable'}
                    </p>

                    <p className="flex items-center gap-2">
                      <CalendarDays size={17} />
                      {event?.dateTime
                        ? new Date(event.dateTime).toLocaleString('en-IN')
                        : 'Date unavailable'}
                    </p>

                    <p className="flex items-center gap-2">
                      <Ticket size={17} />
                      {booking.tickets} Ticket(s)
                    </p>

                  </div>

                  <div className="mt-5 border-t pt-5">

                    <p className="text-sm text-gray-500">
                      Total Amount
                    </p>

                    <h3 className="text-2xl font-extrabold text-violet-700">
                      ₹{booking.totalPrice?.toLocaleString('en-IN')}
                    </h3>

                    <p className="mt-3 break-all text-xs text-gray-400">
                      Booking ID: {booking._id}
                    </p>

                    {booking.status === 'confirmed' &&
                      event?.dateTime &&
                      new Date(event.dateTime) > new Date() && (

                      <button
                        onClick={() => handleCancel(booking._id)}
                        disabled={cancellingId === booking._id}
                        className="mt-5 rounded-lg bg-red-50 px-5 py-3 text-sm font-bold text-red-600 hover:bg-red-100"
                      >
                        {cancellingId === booking._id
                          ? 'Cancelling...'
                          : 'Cancel Booking'}
                      </button>

                    )}

                  </div>

                </article>
              )
            })}

          </div>
        )}

      </main>
    </div>
  )
}

export default MyBookings