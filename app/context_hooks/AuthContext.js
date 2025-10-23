'use client';

// src/context/AuthContext.js
import React, { createContext, useState, useEffect } from 'react';

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const number = localStorage.getItem('userPhoneNumber');
        const userJson = localStorage.getItem('userJson');
        if (userJson) {
            // axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            // localStorage.setItem('userPhoneNumber', number);
            // localStorage.setItem('userJson', user);
            // Fetch user data if needed
            const user = JSON.parse(userJson);
            setUser(user);
        }
        setLoading(false);
    }, []);

    const handleSetUser = async (userJson) => {
        localStorage.clear();
        localStorage.setItem('userJson', JSON.stringify(userJson));
        setUser(userJson); 
    };

    const logout = () => {
        localStorage.removeItem('userJson');
        setUser(null);
    };

    const handleEditUser = (user) => {
        localStorage.setItem('userJson', JSON.stringify(user));
        setUser(user);
    };

    return (
        <AuthContext.Provider value={{ user, loading, logout, handleSetUser, handleEditUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export { AuthProvider, AuthContext };
