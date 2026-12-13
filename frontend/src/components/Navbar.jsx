import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    Ticket, LayoutDashboard, LogOut,
    Menu, X, Compass
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, isAdmin, logout } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setOpen(false);
        navigate('/login');
    };

    const linkStyle = ({ isActive }) =>
        `flex items-center gap-2 text-sm font-medium ${
            isActive
                ? 'text-violet-400'
                : 'text-gray-400 hover:text-white'
        }`;

    return (
        <header className="sticky top-0 z-50 border-b
            border-white/10 bg-[#0b0a12]/95 backdrop-blur-xl">

            <nav className="max-w-7xl mx-auto px-5 py-4
                flex items-center justify-between">

                <Link to="/" className="flex items-center gap-2">
                    <div className="bg-violet-600 p-2 rounded-xl">
                        <Ticket size={24} />
                    </div>

                    <span className="text-xl font-bold">
                        Event<span className="text-violet-400">
                            Ease
                        </span>
                    </span>
                </Link>

                <button
                    className="md:hidden"
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle navigation"
                    aria-expanded={open}
                >
                    {open ? <X /> : <Menu />}
                </button>

                <div className={`
                    ${open ? 'flex' : 'hidden'}
                    absolute top-full left-0 w-full p-5
                    bg-[#15131f] flex-col gap-5
                    md:static md:flex md:flex-row md:items-center
                    md:w-auto md:p-0 md:bg-transparent
                `}>
                    {user ? (
                        <>
                            <NavLink to="/" end
                                className={linkStyle}
                                onClick={() => setOpen(false)}>
                                <Compass size={17} />
                                Explore
                            </NavLink>

                            <NavLink to="/bookings"
                                className={linkStyle}
                                onClick={() => setOpen(false)}>
                                <Ticket size={17} />
                                My Tickets
                            </NavLink>

                            {isAdmin && (
                                <NavLink to="/admin"
                                    className={linkStyle}
                                    onClick={() => setOpen(false)}>
                                    <LayoutDashboard size={17} />
                                    Admin
                                </NavLink>
                            )}

                            <span className="text-sm text-gray-400">
                                Hi, {user.name.split(' ')[0]}
                            </span>

                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2
                                    text-sm text-red-400
                                    hover:text-red-300"
                            >
                                <LogOut size={17} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/login"
                                className={linkStyle}
                                onClick={() => setOpen(false)}>
                                Sign In
                            </NavLink>

                            <Link to="/register"
                                className="primary-btn text-center"
                                onClick={() => setOpen(false)}>
                                Get Started
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}