import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import MyBookings from './pages/MyBookings';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';

function Placeholder({ title }) {
    return (
        <div className="max-w-7xl mx-auto p-10 fade-in">
            <h1 className="text-3xl font-bold text-violet-400">
                {title}
            </h1>
            <p className="text-gray-400 mt-3">
                Authentication successful!
            </p>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Navbar />

                <Routes>
                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />

                    <Route path="/" element={
                        <ProtectedRoute>
                            <Home />
                        </ProtectedRoute>
                    } />

                    <Route path="/bookings" element={
                         <ProtectedRoute>
                           <MyBookings />
                         </ProtectedRoute>
                    } />

                    <Route path="/admin" element={
                        <ProtectedRoute adminOnly>
                            <Placeholder title="Admin Dashboard" />
                        </ProtectedRoute>
                    } />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}