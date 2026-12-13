import {
    CalendarDays, MapPin, Users, Ticket,
    Music, Laptop, Laugh, Utensils,
    Camera, Trophy, Sparkles
} from 'lucide-react';

const categoryStyles = {
    Music: {
        icon: Music,
        gradient: 'from-purple-900 via-violet-700 to-pink-600'
    },
    Technology: {
        icon: Laptop,
        gradient: 'from-blue-950 via-blue-700 to-cyan-600'
    },
    Comedy: {
        icon: Laugh,
        gradient: 'from-orange-900 via-orange-600 to-yellow-500'
    },
    Food: {
        icon: Utensils,
        gradient: 'from-red-950 via-red-700 to-orange-500'
    },
    Workshop: {
        icon: Camera,
        gradient: 'from-emerald-950 via-emerald-700 to-teal-500'
    },
    Sports: {
        icon: Trophy,
        gradient: 'from-indigo-950 via-indigo-700 to-blue-500'
    }
};

export default function EventCard({ event, onBook }) {
    const style = categoryStyles[event.category] || {
        icon: Sparkles,
        gradient: 'from-violet-950 to-purple-600'
    };

    const Icon = style.icon;

    const started = new Date(event.event_date) <= new Date();
    const soldOut = event.seats_available <= 0;

    const date = new Date(event.event_date).toLocaleString(
        'en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        }
    );

    return (
        <article className="glass-card overflow-hidden
            hover:border-violet-500/50 transition-all
            hover:-translate-y-1 duration-300 flex flex-col">

            <div className={`relative h-44 bg-gradient-to-br
                ${style.gradient} flex items-center justify-center`}>

                <Icon size={85}
                    strokeWidth={1.2}
                    className="text-white/70" />

                <span className="absolute top-4 left-4
                    bg-black/30 backdrop-blur-md
                    px-3 py-1 rounded-full text-xs">
                    {event.category}
                </span>

                <span className="absolute top-4 right-4
                    bg-black/30 px-3 py-1 rounded-full text-xs">
                    {event.event_code}
                </span>
            </div>

            <div className="p-5 flex flex-col flex-1">

                <h3 className="text-xl font-bold mb-4">
                    {event.name}
                </h3>

                <div className="space-y-3 text-sm text-gray-400">

                    <p className="flex items-center gap-2">
                        <MapPin size={16}
                            className="text-violet-400" />
                        {event.venue}
                    </p>

                    <p className="flex items-center gap-2">
                        <CalendarDays size={16}
                            className="text-violet-400" />
                        {date}
                    </p>

                    <p className={`flex items-center gap-2 ${
                        soldOut ? 'text-red-400' : 'text-emerald-400'
                    }`}>
                        <Users size={16} />
                        {soldOut
                            ? 'Sold out'
                            : `${event.seats_available} seats available`}
                    </p>
                </div>

                <div className="mt-auto pt-5">
                    <div className="border-t border-white/10
                        pt-5 flex items-center justify-between gap-2">

                        <div>
                            <p className="text-xs text-gray-500">
                                Per ticket
                            </p>

                            <p className="text-2xl font-bold
                                text-violet-400">
                                ₹{event.ticket_price.toLocaleString('en-IN')}
                            </p>
                        </div>

                        <button
                            disabled={soldOut || started}
                            onClick={() => onBook(event)}
                            className="primary-btn flex
                                items-center gap-2 text-sm"
                        >
                            <Ticket size={17} />

                            {started
                                ? 'Ended'
                                : soldOut
                                    ? 'Sold Out'
                                    : 'Book Now'}
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}