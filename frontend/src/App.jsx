import { Link, Routes, Route, useNavigate } from 'react-router'
import { useEffect, useState } from 'react'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Admin from './pages/Admin.jsx'
import MyBookings from './pages/MyBookings.jsx'
import { apiRequest } from './config/api'

import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Search,
  Ticket,
  Sparkles,
  Heart,
} from 'lucide-react'

const categories = [
  'All Events',
  'Music',
  'Technology',
  'Sports',
  'Theatre',
]

function Home() {
  const navigate = useNavigate()

  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('All Events')

  const [events, setEvents] = useState([])
  const [eventsLoading, setEventsLoading] = useState(true)
  const [eventsError, setEventsError] = useState('')

  const [currentUser, setCurrentUser] = useState(() => {
    const token = localStorage.getItem('stagepass_token')
    const savedUser = localStorage.getItem('stagepass_user')

    if (!token || !savedUser) return null

    try {
      return JSON.parse(savedUser)
    } catch {
      return null
    }
  })

  const [accountOpen, setAccountOpen] = useState(false)
  const [bookingEventId, setBookingEventId] = useState(null)

  // FETCH EVENTS FROM MONGODB
  async function fetchEvents() {
    try {
      setEventsLoading(true)
      setEventsError('')

      const result = await apiRequest('/api/events')

      const categoryMap = {
        concert: 'Music',
        conference: 'Technology',
        sports: 'Sports',
        theatre: 'Theatre',
      }

      const images = {
        concert:
          'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=800',
        conference:
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        sports:
          'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800',
        theatre:
          'https://images.unsplash.com/photo-1503095396549-807759245b35?w=800',
      }

      setEvents(
        (result.events || []).map((event) => ({
          id: event._id,
          title: event.name,
          category: categoryMap[event.category] || event.category,
          date: new Date(event.dateTime).toLocaleDateString('en-IN'),
          venue: event.venue,
          price: event.ticketPrice,
          seatsAvailable: event.seatsAvailable,
          image:
            event.image ||
            images[event.category] ||
            images.concert,
        }))
      )
    } catch (error) {
      setEventsError(error.message)
    } finally {
      setEventsLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [])

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem('stagepass_token')
    localStorage.removeItem('stagepass_user')

    setCurrentUser(null)
    setAccountOpen(false)

    navigate('/')
  }

  // BOOK TICKETS
  async function handleBookNow(event) {
    const token = localStorage.getItem('stagepass_token')

    if (!token) {
      alert('Please login to book tickets.')
      navigate('/login')
      return
    }

    if (event.seatsAvailable <= 0) {
      alert('Sorry, this event is sold out.')
      return
    }

    const quantity = window.prompt(
      `Enter number of tickets.\nAvailable seats: ${event.seatsAvailable}`,
      '1'
    )

    if (quantity === null) return

    const tickets = Number(quantity)

    if (!Number.isInteger(tickets) || tickets < 1) {
      alert('Please enter a valid ticket quantity.')
      return
    }

    if (tickets > event.seatsAvailable) {
      alert('Not enough seats available.')
      return
    }

    try {
      setBookingEventId(event.id)

      const result = await apiRequest(
        `/api/events/${event.id}/book`,
        {
          method: 'POST',
          body: JSON.stringify({ tickets }),
        }
      )

      alert(
        `${result.message}\n\nEvent: ${event.title}\nTickets: ${tickets}\nTotal Amount: ₹${result.booking.totalPrice}`
      )

      // Refresh actual event availability from backend
      await fetchEvents()

    } catch (error) {
      alert(error.message)
    } finally {
      setBookingEventId(null)
    }
  }

  // FILTER EVENTS
  const filteredEvents = events.filter((event) => {
    const matchesCategory =
      activeCategory === 'All Events' ||
      event.category === activeCategory

    const matchesSearch =
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.venue.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-[#faf9f6] text-[#202020]">

      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">

        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Ticket size={23} />
            </div>

            <span className="text-2xl font-extrabold tracking-tight">
              Stage<span className="text-violet-600">Pass.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-8 text-sm font-medium text-gray-600 md:flex">
            <a href="#home" className="text-violet-600">
              Discover
            </a>

            <a href="#events" className="hover:text-violet-600">
              Explore Events
            </a>

            <a href="#about" className="hover:text-violet-600">
              About Us
            </a>
          </div>

          {/* ACCOUNT MENU */}
          <div className="flex items-center gap-3">

            {currentUser ? (

              <div className="relative">

                <button
                  onClick={() => setAccountOpen(!accountOpen)}
                  className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  My Account
                </button>

                {accountOpen && (
  <div className="absolute right-0 top-14 z-50 w-64 rounded-2xl border bg-white p-5 shadow-xl">

    <p className="font-bold text-gray-900">
      {currentUser.name}
    </p>

    <p className="mt-1 break-all text-sm text-gray-500">
  {currentUser.email}
</p>

<Link
  to="/my-bookings"
  onClick={() => setAccountOpen(false)}
  className="mt-4 block rounded-lg bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 hover:bg-violet-100"
>
  My Bookings
</Link>

    {currentUser.role === 'admin' && (
      <div className="mt-3 space-y-2">

        <Link
          to="/"
          onClick={() => setAccountOpen(false)}
          className="block rounded-lg bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-700"
        >
          User View
        </Link>

        <Link
          to="/admin"
          onClick={() => setAccountOpen(false)}
          className="block rounded-lg bg-violet-100 px-4 py-3 text-sm font-semibold text-violet-700"
        >
          Admin Panel
        </Link>

      </div>
    )}

    <hr className="my-4" />

    <button
      onClick={handleLogout}
      className="w-full rounded-lg bg-red-50 py-2 font-semibold text-red-600 hover:bg-red-100"
    >
      Logout
    </button>

  </div>
)}

              </div>

            ) : (

              <>
                <Link
                  to="/login"
                  className="hidden px-4 py-2 text-sm font-semibold md:block"
                >
                  Log In
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  Get Started
                </Link>
              </>

            )}

          </div>

        </nav>
      </header>

      {/* HERO SECTION */}
      <main id="home">

        <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">

          <div>

            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-2 text-sm font-semibold text-violet-700">
              <Sparkles size={16} />
              Discover experiences that matter
            </div>

            <h1 className="max-w-xl text-5xl font-black leading-tight tracking-tight md:text-7xl">
              Make your next moment
              <span className="text-violet-600"> unforgettable.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-gray-500">
              Discover amazing events, connect with people and create
              memories worth remembering. Your next experience starts here.
            </p>

            <div className="mt-9 flex max-w-lg items-center gap-3 rounded-2xl border border-gray-200 bg-white p-3 shadow-lg shadow-gray-200/50">

              <Search className="ml-2 shrink-0 text-gray-400" size={22} />

              <input
                type="text"
                placeholder="Search events or locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full border-none bg-transparent text-sm outline-none"
              />

              <a
                href="#events"
                className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white hover:bg-violet-700"
              >
                Search
              </a>

            </div>

            <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">

              <span className="flex items-center gap-2">
                <Ticket size={17} className="text-violet-600" />
                Easy Booking
              </span>

              <span className="flex items-center gap-2">
                <CalendarDays size={17} className="text-violet-600" />
                Amazing Events
              </span>

            </div>

          </div>

          {/* HERO IMAGE */}
          <div className="relative">

            <img
              src="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1200"
              alt="Live music event"
              className="h-[420px] w-full rounded-3xl object-cover shadow-2xl md:h-[530px]"
            />

            <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-white/95 p-5 shadow-xl backdrop-blur">

              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-medium text-violet-600">
                    FEATURED EXPERIENCE
                  </p>

                  <h3 className="mt-1 text-xl font-bold">
                    Live the Music
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Unforgettable nights start here.
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                  <ArrowRight size={24} />
                </div>

              </div>

            </div>

          </div>

        </section>

        {/* EVENTS SECTION */}
        <section id="events" className="bg-white py-20">

          <div className="mx-auto max-w-7xl px-6">

            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">

              <div>

                <p className="font-bold uppercase tracking-widest text-violet-600">
                  FIND YOUR EXPERIENCE
                </p>

                <h2 className="mt-3 text-4xl font-extrabold tracking-tight">
                  Upcoming Events
                </h2>

                <p className="mt-3 text-gray-500">
                  Explore experiences happening around you.
                </p>

              </div>

              <a
                href="#events"
                className="flex items-center gap-2 font-semibold text-violet-600"
              >
                View all events <ArrowRight size={18} />
              </a>

            </div>

            {/* CATEGORY FILTERS */}
            <div className="mt-10 flex flex-wrap gap-3">

              {categories.map((category) => (

                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-6 py-3 text-sm font-semibold transition ${
                    activeCategory === category
                      ? 'bg-violet-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-violet-100'
                  }`}
                >
                  {category}
                </button>

              ))}

            </div>

            {/* EVENT CARDS */}
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">

              {eventsLoading ? (

                <p className="text-gray-500">
                  Loading events...
                </p>

              ) : eventsError ? (

                <p className="text-red-500">
                  {eventsError}
                </p>

              ) : (

                filteredEvents.map((event) => (

                  <article
                    key={event.id}
                    className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-2 hover:shadow-xl"
                  >

                    <div className="relative overflow-hidden">

                      <img
                        src={event.image}
                        alt={event.title}
                        className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-violet-700">
                        {event.category}
                      </span>

                      <button
                        aria-label={`Save ${event.title}`}
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-600 hover:text-red-500"
                      >
                        <Heart size={19} />
                      </button>

                    </div>

                    <div className="p-6">

                      <h3 className="text-xl font-bold">
                        {event.title}
                      </h3>

                      <div className="mt-4 space-y-3 text-sm text-gray-500">

                        <p className="flex items-center gap-2">
                          <CalendarDays size={17} className="text-violet-600" />
                          {event.date}
                        </p>

                        <p className="flex items-center gap-2">
                          <MapPin size={17} className="text-violet-600" />
                          {event.venue}
                        </p>

                        <p className="text-xs">
                          {event.seatsAvailable} seats available
                        </p>

                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5">

                        <div>
                          <p className="text-xs text-gray-400">
                            Starting from
                          </p>

                          <p className="text-xl font-extrabold">
                            ₹{event.price.toLocaleString('en-IN')}
                          </p>
                        </div>

                        <button
                          onClick={() => handleBookNow(event)}
                          disabled={
                            event.seatsAvailable <= 0 ||
                            bookingEventId === event.id
                          }
                          className="rounded-lg bg-violet-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {bookingEventId === event.id
                            ? 'Booking...'
                            : event.seatsAvailable <= 0
                              ? 'Sold Out'
                              : 'Book Now'}
                        </button>

                      </div>

                    </div>

                  </article>

                ))

              )}

            </div>

            {!eventsLoading &&
              !eventsError &&
              filteredEvents.length === 0 && (

                <p className="mt-12 text-center text-gray-500">
                  No events found. Try another search.
                </p>

              )}

          </div>

        </section>

        {/* ABOUT SECTION */}
        <section id="about" className="bg-[#faf9f6] py-20">

          <div className="mx-auto max-w-7xl px-6 text-center">

            <div className="mx-auto max-w-2xl">

              <p className="font-bold uppercase tracking-widest text-violet-600">
                WHY STAGEPASS?
              </p>

              <h2 className="mt-4 text-4xl font-extrabold">
                Your moments deserve a great experience.
              </h2>

              <p className="mt-5 leading-relaxed text-gray-500">
                Find events, discover new experiences and manage your
                bookings — all in one place.
              </p>

            </div>

            <div className="mt-12">

              <a
                href="#events"
                className="inline-flex items-center gap-3 rounded-xl bg-violet-600 px-8 py-4 font-bold text-white transition hover:bg-violet-700"
              >
                Explore Events <ArrowRight size={20} />
              </a>

            </div>

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer className="bg-[#171525] py-10 text-white">

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 md:flex-row md:items-center">

          <div>

            <h2 className="text-2xl font-extrabold">
              Stage<span className="text-violet-400">Pass.</span>
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Discover. Book. Experience.
            </p>

          </div>

          <p className="text-sm text-gray-400">
            © 2026 StagePass. All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  )
}

// APPLICATION ROUTES
function App() {
  return (
    <Routes>

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />
      <Route path="/my-bookings" element={<MyBookings />} />

      <Route path="/admin" element={<Admin />} />

      <Route path="*" element={<Home />} />

    </Routes>
  )
}

export default App