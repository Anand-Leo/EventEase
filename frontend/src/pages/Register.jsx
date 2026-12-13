import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (form.password.length < 8) {
            return setError(
                'Password must contain at least 8 characters'
            );
        }

        if (form.password !== form.confirmPassword) {
            return setError('Passwords do not match');
        }

        setLoading(true);

        try {
            await register(
                form.name,
                form.email,
                form.password
            );

            navigate('/login');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Registration failed'
            );
        } finally {
            setLoading(false);
        }
    };

    const fields = [
        ['name', 'Full name', 'text', 'Enter your name'],
        ['email', 'Email address', 'email', 'you@example.com'],
        ['password', 'Password', 'password', 'Minimum 8 characters'],
        ['confirmPassword', 'Confirm password', 'password', 'Repeat password']
    ];

    return (
        <main className="min-h-[85vh] flex items-center
            justify-center px-5 py-12">

            <div className="glass-card w-full max-w-md
                p-8 sm:p-10 fade-in">

                <div className="bg-violet-600/20 text-violet-400
                    w-14 h-14 rounded-2xl flex items-center
                    justify-center mb-5">
                    <UserPlus size={28} />
                </div>

                <h1 className="text-3xl font-bold mb-2">
                    Create account
                </h1>

                <p className="text-gray-400 mb-7">
                    Your next great experience starts here.
                </p>

                {error && (
                    <div role="alert" className="bg-red-500/10
                        border border-red-500/30 text-red-400
                        rounded-lg p-3 mb-5 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}
                    className="space-y-4">

                    {fields.map(([name, label, type, placeholder]) => (
                        <div key={name}>
                            <label htmlFor={name}
                                className="block text-sm mb-2">
                                {label}
                            </label>

                            <input
                                id={name}
                                name={name}
                                type={type}
                                placeholder={placeholder}
                                className="input-field"
                                value={form[name]}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    ))}

                    <button
                        type="submit"
                        disabled={loading}
                        className="primary-btn w-full mt-3"
                    >
                        {loading
                            ? 'Creating account...'
                            : 'Create Account'}
                    </button>
                </form>

                <p className="text-gray-400 text-sm text-center mt-6">
                    Already have an account?{' '}
                    <Link to="/login"
                        className="text-violet-400 font-semibold">
                        Sign In
                    </Link>
                </p>
            </div>
        </main>
    );
}