import { useEffect, useState } from 'react';
import {
    Search, SlidersHorizontal, Sparkles,
    CalendarDays, Ticket, CheckCircle,
    RefreshCw, X
} from 'lucide-react';

import { Link } from 'react-router-dom';
import api from '../services/api';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';

const initialFilters = {
    name: '',
    venue: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    startDate: '',
    endDate: ''
};

export default function Home() {
    const [events, setEvents] = useState([]);
    const [filters, setFilters] = useState(initialFilters);
    const [showFilters, setShowFilters] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [selectedEvent, setSelectedEvent] = useState(null);

    const categories = [
        'Music', 'Technology', 'Comedy',
        'Food', 'Workshop', 'Sports'
    ];

    const loadEvents = async (searchFilters = {}) => {
        setLoading(true);
        setError('');

        try {
            const params = Object.fromEntries(
                Object.entries(searchFilters)
                    .filter(([, value]) => value !== '')
            );

            if (params.startDate) {
                params.startDate = new Date(
                    `${params.startDate}T00:00:00`
                ).toISOString();
            }

            if (params.endDate) {
                params.endDate = new Date(
                    `${params.endDate}T23:59:59.999`
                ).toISOString();
            }

            const { data } = await api.get(
                Object.keys(params).length
                    ? '/events/search'
                    : '/events',
                { params }
            );

            setEvents(data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load events. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadEvents();
    }, []);

    const updateFilter = (e) => {
        setFilters(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSearch = (e) => {
        e.preventDefault();

        if (
            filters.minPrice !== '' &&
            filters.maxPrice !== '' &&
            Number(filters.minPrice) > Number(filters.maxPrice)
        ) {
            return setError(
                'Minimum price cannot exceed maximum price'
            );
        }

        if (
            filters.startDate &&
            filters.endDate &&
            filters.startDate > filters.endDate
        ) {
            return setError('Invalid date range');
        }

        loadEvents(filters);
    };

    const resetFilters = () => {
        setFilters(initialFilters);
        loadEvents();
    };

    const bookingSuccess = (booking) => {
        setSelectedEvent(null);

        setSuccess(
            `Successfully booked ${booking.tickets} ticket(s)!`
        );

        loadEvents(filters);
    };

    return (
        <main className="max-w-7xl mx-auto px-5 py-8 fade-in">

            {/* Hero section */}

            <section className="relative overflow-hidden
                rounded-3xl border border-violet-500/20
                bg-gradient-to-br from-[#21143d]
                via-[#171025] to-[#100e19]
                p-8 md:p-14 mb-10">

                <div className="absolute -right-24 -top-24
                    w-96 h-96 bg-violet-600/20
                    rounded-full blur-3xl pointer-events-none" />

                <div className="relative max-w-3xl">

                    <span className="inline-flex items-center gap-2
                        text-violet-300 bg-violet-500/10
                        border border-violet-500/20
                        rounded-full px-4 py-2 text-xs mb-6">
                        <Sparkles size={15} />
                        DISCOVER. BOOK. EXPERIENCE.
                    </span>

                    <h1 className="text-4xl md:text-6xl
                        font-bold leading-tight mb-5">
                        Your next unforgettable
                        <span className="block text-transparent
                            bg-clip-text bg-gradient-to-r
                            from-violet-400 to-fuchsia-400">
                            experience awaits.
                        </span>
                    </h1>

                    <p className="text-gray-400 text-lg max-w-xl mb-7">
                        Discover exciting events, explore new
                        experiences and book your tickets
                        in just a few clicks.
                    </p>

                    <div className="flex flex-wrap gap-3">

                        <a href="#events"
                            className="primary-btn flex items-center gap-2">
                            <CalendarDays size={19} />
                            Explore Events
                        </a>

                        <Link to="/bookings"
                            className="border border-white/15
                                hover:bg-white/5 px-5 py-3
                                rounded-xl flex items-center gap-2">
                            <Ticket size={19} />
                            My Tickets
                        </Link>
                    </div>
                </div>
            </section>

            {/* Booking confirmation */}

            {success && (
                <div role="status"
                    className="flex items-center gap-3
                    bg-emerald-500/10 border border-emerald-500/30
                    rounded-xl p-4 mb-6 text-emerald-400">

                    <CheckCircle size={22} />

                    <span className="flex-1">
                        {success}
                    </span>

                    <Link to="/bookings" className="underline text-sm">
                        View Tickets
                    </Link>

                    <button onClick={() => setSuccess('')}
                        aria-label="Dismiss confirmation">
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* Search and filters */}

            <section id="events" className="scroll-mt-24">

                <form onSubmit={handleSearch}
                    className="glass-card p-5 mb-7">

                    <div className="flex flex-col sm:flex-row gap-3">

                        <div className="relative flex-1">
                            <Search size={20}
                                className="absolute left-4 top-1/2
                                -translate-y-1/2 text-gray-500
                                      pointer-events-none" />

                            <input
                                name="name"
                                aria-label="Search event name"
                                placeholder="Search events by name..."
                                className="input-field search-input"
                                value={filters.name}
                                onChange={updateFilter}
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowFilters(v => !v)}
                            className="border border-white/10
                                rounded-xl px-5 py-3
                                flex items-center justify-center gap-2"
                        >
                            <SlidersHorizontal size={18} />
                            Filters
                        </button>

                        <button type="submit"
                            className="primary-btn">
                            Search
                        </button>
                    </div>

                    {showFilters && (
                        <div className="grid grid-cols-1
                            sm:grid-cols-2 lg:grid-cols-3
                            gap-4 mt-5 pt-5 border-t
                            border-white/10 fade-in">

                            <label className="text-sm text-gray-400">
                                Venue
                                <input
                                    name="venue"
                                    placeholder="Enter city or venue"
                                    className="input-field mt-2"
                                    value={filters.venue}
                                    onChange={updateFilter}
                                />
                            </label>

                            <label className="text-sm text-gray-400">
                                Category
                                <select
                                    name="category"
                                    className="input-field mt-2"
                                    value={filters.category}
                                    onChange={updateFilter}
                                >
                                    <option value="">
                                        All categories
                                    </option>

                                    {categories.map(category => (
                                        <option key={category}
                                            value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            {[
                                ['minPrice', 'Minimum price', 'number'],
                                ['maxPrice', 'Maximum price', 'number'],
                                ['startDate', 'From date', 'date'],
                                ['endDate', 'To date', 'date']
                            ].map(([name, label, type]) => (
                                <label key={name}
                                    className="text-sm text-gray-400">

                                    {label}

                                    <input
                                        type={type}
                                        name={name}
                                        min={type === 'number'
                                            ? 0 : undefined}
                                        step={type === 'number'
                                            ? '0.01' : undefined}
                                        className="input-field mt-2
                                            [color-scheme:dark]"
                                        value={filters[name]}
                                        onChange={updateFilter}
                                    />
                                </label>
                            ))}

                            <button type="button"
                                onClick={resetFilters}
                                className="text-violet-400
                                    text-sm text-left">
                                Reset all filters
                            </button>
                        </div>
                    )}
                </form>

                {/* Event listing */}

                <div className="flex items-center
                    justify-between mb-6">

                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold">
                            Upcoming Events
                        </h2>

                        <p className="text-gray-400 text-sm mt-1">
                            {events.length} events available
                        </p>
                    </div>

                    <button
                        aria-label="Refresh events"
                        onClick={() => loadEvents(filters)}
                        className="border border-white/10
                            p-3 rounded-xl hover:bg-white/5">
                        <RefreshCw size={19}
                            className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>

                {error && (
                    <div role="alert"
                        className="bg-red-500/10 text-red-400
                        rounded-xl p-4 mb-6">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="grid sm:grid-cols-2
                        lg:grid-cols-3 gap-6">

                        {[1, 2, 3].map(i => (
                            <div key={i}
                                className="glass-card h-96
                                    animate-pulse" />
                        ))}
                    </div>

                ) : events.length === 0 ? (
                    <div className="glass-card text-center p-14">
                        <Search size={42}
                            className="mx-auto text-gray-500 mb-4" />

                        <h3 className="text-xl font-bold">
                            No events found
                        </h3>

                        <p className="text-gray-400 mt-2 mb-5">
                            Try adjusting your search filters.
                        </p>

                        <button onClick={resetFilters}
                            className="primary-btn">
                            Clear Filters
                        </button>
                    </div>

                ) : (
                    <div className="grid grid-cols-1
                        sm:grid-cols-2 lg:grid-cols-3 gap-6">

                        {events.map(event => (
                            <EventCard
                                key={event.id}
                                event={event}
                                onBook={setSelectedEvent}
                            />
                        ))}
                    </div>
                )}
            </section>

            <footer className="text-center text-gray-500
                text-sm border-t border-white/10 mt-14 py-7">
                © {new Date().getFullYear()} EventEase.
                Discover. Book. Experience.
            </footer>

            {selectedEvent && (
                <BookingModal
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                    onSuccess={bookingSuccess}
                />
            )}
        </main>
    );
}