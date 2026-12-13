import { createContext, useContext, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const token = localStorage.getItem('eventease_token');
            return token
                ? JSON.parse(localStorage.getItem('eventease_user'))
                : null;
        } catch {
            return null;
        }
    });

    const login = async (email, password) => {
        const { data } = await api.post('/auth/login', {
            email,
            password
        });

        localStorage.setItem('eventease_token', data.token);
        localStorage.setItem(
            'eventease_user',
            JSON.stringify(data.user)
        );

        setUser(data.user);

        return data.user;
    };

    const register = async (name, email, password) => {
        const { data } = await api.post('/auth/register', {
            name,
            email,
            password
        });

        return data;
    };

    const logout = () => {
        localStorage.removeItem('eventease_token');
        localStorage.removeItem('eventease_user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            register,
            logout,
            isAdmin: user?.role === 'admin'
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);