import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Ticket, CalendarDays, MapPin,
    CheckCircle, XCircle, Clock,
    RefreshCw, ArrowRight, IndianRupee
} from 'lucide-react';

import api from '../services/api';

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [filter, setFilter] = useState('all');
    const [cancelling, setCancelling] = useState(null);

    const loadBookings = async () => {
        setLoading(true);
        setError('');

        try {
            const { data } = await api.get('/bookings/me');
            setBookings(data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load bookings'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadBookings();
    }, []);

    const cancelBooking = async (booking) => {
        const confirmed = window.confirm(
            `Cancel your ${booking.tickets} ticket(s) for ${booking.event_name}?`
        );

        if (!confirmed) return;

        setCancelling(booking.id);
        setError('');
        setSuccess('');

        try {
            await api.post(
                `/bookings/${booking.id}/cancel`
            );

            setSuccess(
                'Booking cancelled successfully.'
            );

            await loadBookings();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to cancel booking'
            );
        } finally {
            setCancelling(null);
        }
    };

    const confirmedBookings = bookings.filter(
        b => b.status === 'confirmed'
    );

    const cancelledBookings = bookings.filter(
        b => b.status === 'cancelled'
    );

    const totalTickets = confirmedBookings.reduce(
        (total, b) => total + b.tickets, 0
    );

    const totalAmount = confirmedBookings.reduce(
        (total, b) => total + b.total_price, 0
    );

    const filteredBookings = bookings.filter(
        b => filter === 'all' || b.status === filter
    );

    const stats = [
        {
            label: 'Confirmed Bookings',
            value: confirmedBookings.length,
            icon: CheckCircle,
            color: 'text-emerald-400',
            background: 'bg-emerald-500/10'
        },
        {
            label: 'Confirmed Tickets',
            value: totalTickets,
            icon: Ticket,
            color: 'text-violet-400',
            background: 'bg-violet-500/10'
        },
        {
            label: 'Booking Value',
            value: `₹${totalAmount.toLocaleString('en-IN')}`,
            icon: IndianRupee,
            color: 'text-blue-400',
            background: 'bg-blue-500/10'
        },
        {
            label: 'Cancelled Bookings',
            value: cancelledBookings.length,
            icon: XCircle,
            color: 'text-red-400',
            background: 'bg-red-500/10'
        }
    ];

    return (
        <main className="max-w-7xl mx-auto px-5 py-10 fade-in">

            {/* Page heading */}

            <div className="flex flex-wrap items-center
                justify-between gap-4 mb-8">

                <div>
                    <span className="text-violet-400
                        text-sm font-semibold">
                        YOUR EXPERIENCES
                    </span>

                    <h1 className="text-4xl font-bold mt-2">
                        My Tickets
                    </h1>

                    <p className="text-gray-400 mt-2">
                        Manage your bookings and upcoming experiences.
                    </p>
                </div>

                <Link to="/"
                    className="primary-btn flex items-center gap-2">
                    Explore Events
                    <ArrowRight size={18} />
                </Link>
            </div>

            {/* Statistics */}

            <div className="grid grid-cols-2
                lg:grid-cols-4 gap-4 mb-8">

                {stats.map(stat => {
                    const Icon = stat.icon;

                    return (
                        <div key={stat.label}
                            className="glass-card p-5">

                            <div className={`${stat.background}
                                ${stat.color} w-11 h-11
                                rounded-xl flex items-center
                                justify-center mb-4`}>

                                <Icon size={23} />
                            </div>

                            <p className="text-gray-400 text-sm">
                                {stat.label}
                            </p>

                            <h2 className="text-2xl
                                font-bold mt-2">
                                {stat.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* Messages */}

            {success && (
                <div role="status"
                    className="bg-emerald-500/10
                    border border-emerald-500/30
                    text-emerald-400 p-4 rounded-xl mb-6
                    flex items-center gap-3">

                    <CheckCircle size={20} />
                    {success}
                </div>
            )}

            {error && (
                <div role="alert"
                    className="bg-red-500/10
                    border border-red-500/30
                    text-red-400 p-4 rounded-xl mb-6">
                    {error}
                </div>
            )}

            {/* Filter tabs */}

            <div className="flex flex-wrap items-center
                justify-between gap-3 mb-6">

                <div className="flex flex-wrap gap-2">

                    {[
                        ['all', 'All Bookings'],
                        ['confirmed', 'Confirmed'],
                        ['cancelled', 'Cancelled']
                    ].map(([value, label]) => (

                        <button
                            key={value}
                            onClick={() => setFilter(value)}
                            className={`px-4 py-2.5 rounded-xl
                                text-sm font-medium ${
                                    filter === value
                                        ? 'bg-violet-600 text-white'
                                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                                }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <button
                    onClick={loadBookings}
                    disabled={loading}
                    aria-label="Refresh bookings"
                    className="border border-white/10
                        rounded-xl p-3"
                >
                    <RefreshCw size={18}
                        className={loading ? 'animate-spin' : ''} />
                </button>
            </div>

            {/* Booking list */}

            {loading ? (

                <div className="grid md:grid-cols-2 gap-5">
                    {[1, 2].map(i => (
                        <div key={i}
                            className="glass-card h-72 animate-pulse" />
                    ))}
                </div>

            ) : filteredBookings.length === 0 ? (

                <div className="glass-card p-14 text-center">

                    <Ticket size={55}
                        className="mx-auto text-violet-400 mb-5" />

                    <h2 className="text-2xl font-bold">
                        No bookings found
                    </h2>

                    <p className="text-gray-400 mt-3 mb-6">
                        Discover exciting events and book your tickets.
                    </p>

                    <Link to="/" className="primary-btn inline-block">
                        Browse Events
                    </Link>
                </div>

            ) : (

                <div className="grid grid-cols-1
                    lg:grid-cols-2 gap-6">

                    {filteredBookings.map(booking => {

                        const cancelled =
                            booking.status === 'cancelled';

                        const started =
                            new Date(booking.event_date) <= new Date();

                        const canCancel =
                            !cancelled && !started;

                        return (
                            <article key={booking.id}
                                className="glass-card overflow-hidden">

                                {/* Ticket header */}

                                <div className={`p-6 border-b
                                    border-white/10 bg-gradient-to-r ${
                                        cancelled
                                            ? 'from-red-950/40 to-transparent'
                                            : 'from-violet-900/40 to-transparent'
                                    }`}>

                                    <div className="flex items-center
                                        justify-between gap-3 mb-4">

                                        <span className="text-sm
                                            text-gray-400">
                                            BOOKING #{booking.id}
                                        </span>

                                        <span className={`flex items-center
                                            gap-1.5 text-xs px-3 py-1.5
                                            rounded-full ${
                                                cancelled
                                                    ? 'bg-red-500/10 text-red-400'
                                                    : 'bg-emerald-500/10 text-emerald-400'
                                            }`}>

                                            {cancelled
                                                ? <XCircle size={14} />
                                                : <CheckCircle size={14} />}

                                            {cancelled
                                                ? 'Cancelled'
                                                : 'Confirmed'}
                                        </span>
                                    </div>

                                    <h2 className="text-2xl font-bold">
                                        {booking.event_name}
                                    </h2>

                                    <p className="text-violet-400
                                        text-sm mt-2">
                                        {booking.event_code}
                                    </p>
                                </div>

                                {/* Ticket details */}

                                <div className="p-6">

                                    <div className="space-y-3
                                        text-sm text-gray-400">

                                        <p className="flex items-center gap-3">
                                            <MapPin size={17}
                                                className="text-violet-400" />
                                            {booking.venue}
                                        </p>

                                        <p className="flex items-center gap-3">
                                            <CalendarDays size={17}
                                                className="text-violet-400" />

                                            {new Date(
                                                booking.event_date
                                            ).toLocaleString('en-IN', {
                                                dateStyle: 'medium',
                                                timeStyle: 'short'
                                            })}
                                        </p>

                                        <p className="flex items-center gap-3">
                                            <Clock size={17}
                                                className="text-violet-400" />

                                            Booked on {
                                                new Date(
                                                    booking.booking_date
                                                        .replace(' ', 'T') + 'Z'
                                                ).toLocaleDateString('en-IN')
                                            }
                                        </p>
                                    </div>

                                    {/* Dashed ticket divider */}

                                    <div className="border-t
                                        border-dashed border-white/20
                                        my-6" />

                                    <div className="flex items-center
                                        justify-between mb-6">

                                        <div>
                                            <p className="text-gray-400 text-xs">
                                                Ticket quantity
                                            </p>

                                            <p className="text-2xl
                                                font-bold mt-1">
                                                {booking.tickets}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-gray-400 text-xs">
                                                Total booking amount
                                            </p>

                                            <p className="text-2xl
                                                font-bold text-violet-400 mt-1">

                                                ₹{booking.total_price
                                                    .toLocaleString('en-IN')}
                                            </p>
                                        </div>
                                    </div>

                                    {canCancel ? (

                                        <button
                                            disabled={cancelling !== null}
                                            onClick={() =>
                                                cancelBooking(booking)}
                                            className="w-full border
                                                border-red-500/30
                                                text-red-400 rounded-xl
                                                py-3 hover:bg-red-500/10"
                                        >
                                            {cancelling === booking.id
                                                ? 'Cancelling...'
                                                : 'Cancel Booking'}
                                        </button>

                                    ) : (

                                        <div className="bg-white/5
                                            rounded-xl p-3 text-center
                                            text-sm text-gray-500">

                                            {cancelled
                                                ? 'This booking has been cancelled'
                                                : 'Event has already started'}
                                        </div>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            <footer className="text-center text-gray-500
                text-sm border-t border-white/10 mt-14 py-7">
                © {new Date().getFullYear()} EventEase.
            </footer>
        </main>
    );
}