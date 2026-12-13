import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const user = await login(email, password);

            navigate(user.role === 'admin' ? '/admin' : '/');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to connect to the server'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-[85vh] flex items-center
            justify-center px-5 py-12 bg-[radial-gradient(
            ellipse_at_top,#281744,transparent_60%)]">

            <div className="glass-card w-full max-w-md
                p-8 sm:p-10 fade-in">

                <div className="bg-violet-600/20 text-violet-400
                    w-14 h-14 rounded-2xl flex items-center
                    justify-center mb-6">
                    <Ticket size={30} />
                </div>

                <h1 className="text-3xl font-bold mb-2">
                    Welcome back
                </h1>

                <p className="text-gray-400 mb-8">
                    Sign in to discover your next experience.
                </p>

                {error && (
                    <div role="alert" className="bg-red-500/10
                        border border-red-500/30 text-red-400
                        rounded-lg p-3 mb-5 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}
                    className="space-y-5">

                    <div>
                        <label htmlFor="login-email"
                            className="block text-sm mb-2">
                            Email address
                        </label>

                        <input
                            id="login-email"
                            type="email"
                            className="input-field"
                            placeholder="you@example.com"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div>
                        <label htmlFor="login-password"
                            className="block text-sm mb-2">
                            Password
                        </label>

                        <div className="relative">
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                className="input-field pr-12"
                                placeholder="Enter your password"
                                value={password}
                                onChange={e =>
                                    setPassword(e.target.value)}
                                required
                                autoComplete="current-password"
                            />

                            <button
                                type="button"
                                aria-label={showPassword
                                    ? 'Hide password'
                                    : 'Show password'}
                                onClick={() =>
                                    setShowPassword(!showPassword)}
                                className="absolute right-4 top-3.5
                                    text-gray-400"
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />}
                            </button>
                        </div>
                    </div>

                    <button type="submit"
                        disabled={loading}
                        className="primary-btn w-full flex
                            items-center justify-center gap-2">
                        {loading ? 'Signing in...' : 'Sign In'}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <p className="text-gray-400 text-sm text-center mt-7">
                    Don't have an account?{' '}
                    <Link to="/register"
                        className="text-violet-400 font-semibold">
                        Create account
                    </Link>
                </p>
            </div>
        </main>
    );
}