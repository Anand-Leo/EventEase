import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>

                <Navbar />

                <Routes>

                    <Route path="/login"
                        element={<Login />} />

                    <Route path="/register"
                        element={<Register />} />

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
                            <AdminDashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="*" element={
                        <Navigate to="/" replace />
                    } />

                </Routes>

            </AuthProvider>
        </BrowserRouter>
    );
}