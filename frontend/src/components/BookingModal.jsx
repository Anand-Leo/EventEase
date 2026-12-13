import { useState } from 'react';
import { X, Ticket, Plus, Minus } from 'lucide-react';
import api from '../services/api';

export default function BookingModal({
    event,
    onClose,
    onSuccess
}) {
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const total = event.ticket_price * quantity;

    const handleBooking = async () => {
        setLoading(true);
        setError('');

        try {
            const { data } = await api.post(
                `/events/${event.id}/book`,
                { tickets: quantity }
            );

            onSuccess(data);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Booking failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/75
            backdrop-blur-sm flex items-center justify-center p-5">

            <section role="dialog" aria-modal="true"
                aria-labelledby="booking-title"
                className="glass-card max-w-md w-full
                p-7 fade-in">

                <div className="flex items-center justify-between mb-6">

                    <div className="flex items-center gap-3">
                        <Ticket className="text-violet-400" />

                        <h2 id="booking-title"
                            className="text-xl font-bold">
                            Book Tickets
                        </h2>
                    </div>

                    <button onClick={onClose}
                        disabled={loading}
                        aria-label="Close booking"
                        className="text-gray-400 hover:text-white">
                        <X />
                    </button>
                </div>

                <div className="bg-white/5 rounded-xl p-4 mb-6">
                    <h3 className="font-bold text-lg">
                        {event.name}
                    </h3>

                    <p className="text-gray-400 text-sm mt-1">
                        {event.venue}
                    </p>

                    <p className="text-emerald-400 text-sm mt-2">
                        {event.seats_available} seats available
                    </p>
                </div>

                <div className="flex justify-between
                    items-center mb-6">

                    <div>
                        <p className="font-medium">
                            Number of tickets
                        </p>
                        <p className="text-gray-400 text-sm">
                            ₹{event.ticket_price} per ticket
                        </p>
                    </div>

                    <div className="flex items-center gap-4">

                        <button
                            aria-label="Decrease quantity"
                            disabled={quantity <= 1 || loading}
                            onClick={() => setQuantity(q => q - 1)}
                            className="bg-white/10 p-2 rounded-lg">
                            <Minus size={18} />
                        </button>

                        <span className="text-xl font-bold">
                            {quantity}
                        </span>

                        <button
                            aria-label="Increase quantity"
                            disabled={
                                quantity >= event.seats_available ||
                                loading
                            }
                            onClick={() => setQuantity(q => q + 1)}
                            className="bg-violet-600 p-2 rounded-lg">
                            <Plus size={18} />
                        </button>
                    </div>
                </div>

                <div className="border-t border-white/10
                    pt-5 mb-6 flex justify-between items-center">

                    <span className="text-gray-400">
                        Total amount
                    </span>

                    <span className="text-3xl font-bold text-violet-400">
                        ₹{total.toLocaleString('en-IN')}
                    </span>
                </div>

                {error && (
                    <p role="alert" className="text-red-400
                        bg-red-500/10 rounded-lg p-3 mb-4 text-sm">
                        {error}
                    </p>
                )}

                <button
                    disabled={loading || event.seats_available < 1}
                    onClick={handleBooking}
                    className="primary-btn w-full"
                >
                    {loading
                        ? 'Confirming booking...'
                        : 'Confirm Booking'}
                </button>

                <p className="text-xs text-center
                    text-gray-500 mt-4">
                    Your tickets will appear in My Tickets.
                </p>
            </section>
        </div>
    );
}