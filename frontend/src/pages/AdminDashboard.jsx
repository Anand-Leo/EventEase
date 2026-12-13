import { useEffect, useState } from 'react';
import {
    LayoutDashboard, CalendarDays, Ticket,
    Users, IndianRupee, Plus, Pencil, Trash2,
    X, RefreshCw, CheckCircle, Search
} from 'lucide-react';

import api from '../services/api';

const emptyForm = {
    event_code: '',
    name: '',
    venue: '',
    category: 'Music',
    event_date: '',
    ticket_price: '',
    seats_available: ''
};

const categories = [
    'Music', 'Technology', 'Comedy',
    'Food', 'Workshop', 'Sports',
    'Concert', 'Business', 'Other'
];

function localDate(value) {
    const date = new Date(value);

    return new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);
}

export default function AdminDashboard() {

    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [tab, setTab] = useState('events');
    const [search, setSearch] = useState('');

    const [modal, setModal] = useState(null);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [additionalSeats, setAdditionalSeats] = useState('');

    const loadData = async () => {
        setLoading(true);

        try {
            const [eventResponse, bookingResponse] =
                await Promise.all([
                    api.get('/events'),
                    api.get('/bookings')
                ]);

            setEvents(eventResponse.data);
            setBookings(bookingResponse.data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load dashboard'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const clearMessages = () => {
        setError('');
        setSuccess('');
    };

    const closeModal = () => {
        setModal(null);
        setSelectedEvent(null);
        setForm(emptyForm);
        setAdditionalSeats('');
    };

    const openCreate = () => {
        clearMessages();
        setSelectedEvent(null);
        setForm({ ...emptyForm });
        setModal('event');
    };

    const openEdit = (event) => {
        clearMessages();
        setSelectedEvent(event);

        setForm({
            event_code: event.event_code,
            name: event.name,
            venue: event.venue,
            category: event.category,
            event_date: localDate(event.event_date),
            ticket_price: event.ticket_price,
            seats_available: event.seats_available
        });

        setModal('event');
    };

    const openAddSeats = (event) => {
        clearMessages();
        setSelectedEvent(event);
        setAdditionalSeats('');
        setModal('seats');
    };

    const handleChange = (e) => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const saveEvent = async (e) => {
        e.preventDefault();
        clearMessages();
        setSaving(true);

        try {
            const payload = {
                ...form,
                event_date: new Date(
                    form.event_date
                ).toISOString(),
                ticket_price: Number(form.ticket_price),
                seats_available: Number(form.seats_available)
            };

            if (selectedEvent) {

                // Preserve current seat availability during edits.
                delete payload.seats_available;

                await api.put(
                    `/events/${selectedEvent.id}`,
                    payload
                );

                setSuccess('Event updated successfully');

            } else {
                await api.post('/events', payload);
                setSuccess('Event created successfully');
            }

            closeModal();
            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save event'
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteEvent = async (event) => {
        if (!window.confirm(
            `Are you sure you want to delete "${event.name}"?`
        )) return;

        clearMessages();

        try {
            await api.delete(`/events/${event.id}`);

            setSuccess('Event deleted successfully');

            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete event'
            );
        }
    };

    const addSeats = async (e) => {
        e.preventDefault();
        clearMessages();
        setSaving(true);

        try {
            await api.post(
                `/events/${selectedEvent.id}/add-seats`,
                { seats: Number(additionalSeats) }
            );

            setSuccess('Seats added successfully');

            closeModal();
            await loadData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to add seats'
            );
        } finally {
            setSaving(false);
        }
    };

    const confirmedBookings = bookings.filter(
        booking => booking.status === 'confirmed'
    );

    const totalTickets = confirmedBookings.reduce(
        (sum, booking) => sum + booking.tickets, 0
    );

    const bookingValue = confirmedBookings.reduce(
        (sum, booking) => sum + booking.total_price, 0
    );

    const availableSeats = events.reduce(
        (sum, event) => sum + event.seats_available, 0
    );

    const stats = [
        {
            label: 'Upcoming Events',
            value: events.length,
            icon: CalendarDays,
            color: 'text-violet-400',
            bg: 'bg-violet-500/10'
        },
        {
            label: 'Tickets Booked',
            value: totalTickets,
            icon: Ticket,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10'
        },
        {
            label: 'Available Seats',
            value: availableSeats,
            icon: Users,
            color: 'text-blue-400',
            bg: 'bg-blue-500/10'
        },
        {
            label: 'Booking Value',
            value: `₹${bookingValue.toLocaleString('en-IN')}`,
            icon: IndianRupee,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10'
        }
    ];

    const query = search.toLowerCase().trim();

    const filteredEvents = events.filter(event =>
        [
            event.name,
            event.event_code,
            event.venue,
            event.category
        ].some(value =>
            String(value).toLowerCase().includes(query)
        )
    );

    const filteredBookings = bookings.filter(booking =>
        [
            booking.id,
            booking.customer_name,
            booking.customer_email,
            booking.event_name,
            booking.status
        ].some(value =>
            String(value).toLowerCase().includes(query)
        )
    );

    return (
        <main className="max-w-7xl mx-auto px-5 py-10 fade-in">

            {/* Dashboard heading */}

            <div className="flex flex-wrap justify-between
                items-center gap-5 mb-8">

                <div>
                    <span className="text-violet-400 text-sm
                        font-semibold flex items-center gap-2">
                        <LayoutDashboard size={17} />
                        ADMIN CONTROL PANEL
                    </span>

                    <h1 className="text-4xl font-bold mt-3">
                        Admin Dashboard
                    </h1>

                    <p className="text-gray-400 mt-2">
                        Manage events, seats and customer bookings.
                    </p>
                </div>

                <button onClick={openCreate}
                    className="primary-btn flex items-center gap-2">
                    <Plus size={20} />
                    Create Event
                </button>
            </div>

            {/* Statistics */}

            <div className="grid grid-cols-2 lg:grid-cols-4
                gap-4 mb-8">

                {stats.map(stat => {
                    const Icon = stat.icon;

                    return (
                        <div key={stat.label}
                            className="glass-card p-5">

                            <div className={`${stat.bg}
                                ${stat.color} w-12 h-12
                                rounded-xl flex items-center
                                justify-center mb-4`}>

                                <Icon size={24} />
                            </div>

                            <p className="text-gray-400 text-sm">
                                {stat.label}
                            </p>

                            <h2 className="text-2xl font-bold mt-2">
                                {stat.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* Notifications */}

            {success && (
                <div role="status"
                    className="bg-emerald-500/10
                    border border-emerald-500/30
                    text-emerald-400 p-4 rounded-xl
                    mb-6 flex items-center gap-3">

                    <CheckCircle size={20} />
                    <span className="flex-1">{success}</span>

                    <button onClick={() => setSuccess('')}
                        aria-label="Dismiss message">
                        <X size={18} />
                    </button>
                </div>
            )}

            {error && !modal && (
                <div role="alert"
                    className="bg-red-500/10 text-red-400
                    border border-red-500/30
                    p-4 rounded-xl mb-6">
                    {error}
                </div>
            )}

            {/* Management panel */}

            <section className="glass-card overflow-hidden">

                <div className="p-5 border-b border-white/10
                    flex flex-wrap justify-between
                    items-center gap-4">

                    <div className="flex flex-wrap gap-2">

                        {[
                            ['events', 'Manage Events'],
                            ['bookings', 'All Bookings']
                        ].map(([value, label]) => (

                            <button key={value}
                                onClick={() => {
                                    setTab(value);
                                    setSearch('');
                                }}
                                className={`px-4 py-3 rounded-xl
                                    text-sm font-medium ${
                                        tab === value
                                            ? 'bg-violet-600'
                                            : 'bg-white/5 text-gray-400'
                                    }`}>

                                {label}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-3">

                        <div className="relative">
                            <Search size={18}
                                className="absolute left-4 top-1/2
                                -translate-y-1/2 text-gray-500
                                pointer-events-none" />

                            <input
                                className="input-field search-input"
                                placeholder="Search records..."
                                aria-label="Search records"
                                value={search}
                                onChange={e =>
                                    setSearch(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={() => {
                                clearMessages();
                                loadData();
                            }}
                            disabled={loading}
                            aria-label="Refresh dashboard"
                            className="p-3 border border-white/10
                                rounded-xl">

                            <RefreshCw size={19}
                                className={loading
                                    ? 'animate-spin' : ''} />
                        </button>
                    </div>
                </div>

                {loading ? (

                    <div className="p-14 text-center text-gray-400">
                        Loading dashboard...
                    </div>

                ) : tab === 'events' ? (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left
                            text-sm whitespace-nowrap">

                            <thead className="bg-white/5 text-gray-400">
                                <tr>
                                    {[
                                        'Event', 'Venue', 'Date',
                                        'Price', 'Seats', 'Actions'
                                    ].map(label => (
                                        <th key={label}
                                            className="p-5 font-medium">
                                            {label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {filteredEvents.map(event => (

                                    <tr key={event.id}
                                        className="border-b
                                        border-white/5 hover:bg-white/5">

                                        <td className="p-5">
                                            <p className="font-semibold">
                                                {event.name}
                                            </p>

                                            <p className="text-xs
                                                text-violet-400 mt-1">
                                                {event.event_code}
                                                {' · '}
                                                {event.category}
                                            </p>
                                        </td>

                                        <td className="p-5 text-gray-400">
                                            {event.venue}
                                        </td>

                                        <td className="p-5 text-gray-400">
                                            {new Date(event.event_date)
                                                .toLocaleString('en-IN', {
                                                    dateStyle: 'medium',
                                                    timeStyle: 'short'
                                                })}
                                        </td>

                                        <td className="p-5 font-medium">
                                            ₹{event.ticket_price
                                                .toLocaleString('en-IN')}
                                        </td>

                                        <td className="p-5">
                                            <span className={
                                                event.seats_available > 0
                                                    ? 'text-emerald-400'
                                                    : 'text-red-400'
                                            }>
                                                {event.seats_available}
                                            </span>
                                        </td>

                                        <td className="p-5">
                                            <div className="flex gap-2">

                                                <button
                                                    title="Edit event"
                                                    aria-label={`Edit ${event.name}`}
                                                    onClick={() => openEdit(event)}
                                                    className="p-2 rounded-lg
                                                    bg-blue-500/10 text-blue-400
                                                    hover:bg-blue-500/20">

                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    title="Add seats"
                                                    aria-label={`Add seats to ${event.name}`}
                                                    onClick={() => openAddSeats(event)}
                                                    className="p-2 rounded-lg
                                                    bg-emerald-500/10
                                                    text-emerald-400
                                                    hover:bg-emerald-500/20">

                                                    <Plus size={17} />
                                                </button>

                                                <button
                                                    title="Delete event"
                                                    aria-label={`Delete ${event.name}`}
                                                    onClick={() => deleteEvent(event)}
                                                    className="p-2 rounded-lg
                                                    bg-red-500/10 text-red-400
                                                    hover:bg-red-500/20">

                                                    <Trash2 size={17} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredEvents.length === 0 && (
                                    <tr>
                                        <td colSpan={6}
                                            className="p-12 text-center
                                            text-gray-400">
                                            No events found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left
                            text-sm whitespace-nowrap">

                            <thead className="bg-white/5 text-gray-400">
                                <tr>
                                    {[
                                        'Booking ID', 'Customer',
                                        'Event', 'Tickets',
                                        'Amount', 'Status'
                                    ].map(label => (
                                        <th key={label}
                                            className="p-5 font-medium">
                                            {label}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>

                                {filteredBookings.map(booking => (
                                    <tr key={booking.id}
                                        className="border-b border-white/5
                                        hover:bg-white/5">

                                        <td className="p-5 text-violet-400">
                                            #{booking.id}
                                        </td>

                                        <td className="p-5">
                                            <p className="font-medium">
                                                {booking.customer_name}
                                            </p>

                                            <p className="text-gray-500
                                                text-xs mt-1">
                                                {booking.customer_email}
                                            </p>
                                        </td>

                                        <td className="p-5">
                                            {booking.event_name}
                                        </td>

                                        <td className="p-5">
                                            {booking.tickets}
                                        </td>

                                        <td className="p-5">
                                            ₹{booking.total_price
                                                .toLocaleString('en-IN')}
                                        </td>

                                        <td className="p-5">
                                            <span className={`px-3 py-1.5
                                                rounded-full text-xs ${
                                                    booking.status === 'confirmed'
                                                        ? 'bg-emerald-500/10 text-emerald-400'
                                                        : 'bg-red-500/10 text-red-400'
                                                }`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}

                                {filteredBookings.length === 0 && (
                                    <tr>
                                        <td colSpan={6}
                                            className="p-12 text-center
                                            text-gray-400">
                                            No bookings found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Create / Edit Event modal */}

            {modal === 'event' && (
                <div className="fixed inset-0 z-[100]
                    bg-black/75 backdrop-blur-sm
                    flex items-center justify-center p-4">

                    <section role="dialog" aria-modal="true"
                        aria-labelledby="event-modal-title"
                        className="glass-card w-full max-w-2xl
                        max-h-[90vh] overflow-y-auto p-7 fade-in">

                        <div className="flex items-center
                            justify-between mb-6">

                            <h2 id="event-modal-title"
                                className="text-2xl font-bold">
                                {selectedEvent
                                    ? 'Edit Event'
                                    : 'Create New Event'}
                            </h2>

                            <button onClick={closeModal}
                                disabled={saving}
                                aria-label="Close dialog"
                                className="text-gray-400">
                                <X />
                            </button>
                        </div>

                        {error && (
                            <p role="alert"
                                className="bg-red-500/10
                                text-red-400 p-3 rounded-lg mb-5">
                                {error}
                            </p>
                        )}

                        <form onSubmit={saveEvent}
                            className="grid grid-cols-1
                            sm:grid-cols-2 gap-5">

                            {[
                                ['event_code', 'Event Code', 'text'],
                                ['name', 'Event Name', 'text'],
                                ['venue', 'Venue', 'text'],
                                ['event_date', 'Event Date & Time', 'datetime-local'],
                                ['ticket_price', 'Ticket Price (₹)', 'number'],
                                ...(!selectedEvent ? [
                                    ['seats_available', 'Available Seats', 'number']
                                ] : [])
                            ].map(([name, label, type]) => (

                                <label key={name}
                                    className="text-sm text-gray-400">

                                    {label}

                                    <input
                                        name={name}
                                        type={type}
                                        min={type === 'number'
                                            ? 0 : undefined}
                                        step={name === 'ticket_price'
                                            ? '0.01' : undefined}
                                        value={form[name]}
                                        onChange={handleChange}
                                        required
                                        className="input-field mt-2
                                            [color-scheme:dark]"
                                    />
                                </label>
                            ))}

                            <label className="text-sm text-gray-400">
                                Category

                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    className="input-field mt-2">

                                    {[...new Set([
                                        ...categories,
                                        form.category
                                    ])].map(category => (
                                        <option key={category}
                                            value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <div className="sm:col-span-2
                                flex justify-end gap-3 mt-3">

                                <button type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="px-5 py-3 rounded-xl
                                    border border-white/10">
                                    Cancel
                                </button>

                                <button type="submit"
                                    disabled={saving}
                                    className="primary-btn">

                                    {saving
                                        ? 'Saving...'
                                        : selectedEvent
                                            ? 'Update Event'
                                            : 'Create Event'}
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            )}

            {/* Add Seats modal */}

            {modal === 'seats' && (
                <div className="fixed inset-0 z-[100]
                    bg-black/75 backdrop-blur-sm
                    flex items-center justify-center p-5">

                    <section role="dialog" aria-modal="true"
                        aria-labelledby="seats-modal-title"
                        className="glass-card w-full max-w-md
                        p-7 fade-in">

                        <div className="flex justify-between
                            items-center mb-5">

                            <h2 id="seats-modal-title"
                                className="text-2xl font-bold">
                                Add Seats
                            </h2>

                            <button onClick={closeModal}
                                disabled={saving}
                                aria-label="Close dialog">
                                <X />
                            </button>
                        </div>

                        <p className="font-medium">
                            {selectedEvent.name}
                        </p>

                        <p className="text-gray-400 text-sm mt-2 mb-5">
                            Current availability:
                            {' '}{selectedEvent.seats_available} seats
                        </p>

                        {error && (
                            <p role="alert"
                                className="text-red-400
                                bg-red-500/10 rounded-lg p-3 mb-4">
                                {error}
                            </p>
                        )}

                        <form onSubmit={addSeats}>

                            <label className="text-sm text-gray-400">
                                Additional seats

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    required
                                    className="input-field mt-2"
                                    value={additionalSeats}
                                    onChange={e =>
                                        setAdditionalSeats(e.target.value)}
                                    placeholder="Enter number of seats"
                                />
                            </label>

                            <button type="submit"
                                disabled={saving}
                                className="primary-btn w-full mt-5">

                                {saving ? 'Adding...' : 'Add Seats'}
                            </button>
                        </form>
                    </section>
                </div>
            )}

            <footer className="text-center text-gray-500
                text-sm border-t border-white/10 mt-14 py-7">
                © {new Date().getFullYear()} EventEase Admin.
            </footer>
        </main>
    );
}