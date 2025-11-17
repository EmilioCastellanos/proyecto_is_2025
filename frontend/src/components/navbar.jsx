import { Link, useNavigate } from 'react-router-dom';
import { logoutRequest } from '../api/authFront';
import FireIcon from './FireIcon';
import { checkAuth } from '../api/authFront';
import React, { useState, useEffect } from 'react';

import { User } from "lucide-react";

const Navbar = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadUserData();
    }, []);

    const loadUserData = async () => {
        try {
            setLoading(true);
            const response = await checkAuth();
            if (response.data.user) {
                setUser(response.data.user);
            }
        } catch (error) {
            console.error('Error cargando datos del usuario:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logoutRequest();
            navigate('/login');
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="text-lg">Cargando perfil...</div>
            </div>
        );
    }

    return (
        <nav className="bg-white shadow-md px-6 py-4 sticky top-0 z-50">
            <div className="flex items-center justify-between">
                {/* Lado izquierdo */}
                <div className="flex items-center space-x-4">
                    {/* Círculo con ícono de usuario */}
                    <Link
                        to="/profile"
                        className="w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200 group bg-transparent hover:bg-[#D1D2F9] hover:shadow-inner focus:bg-gradient-to-r from-[#A3BCF9] to-[#7796CB] focus:text-white text-[#576490]"
                        title="Perfil de usuario"
                    >
                        <div className="bg-[#576490] p-3 rounded-full border">
                            <User className="text-white w-6 h-6" />
                        </div>
                    </Link>

                    {/* Cuadrado redondeado con texto */}
                    <div className="rounded-lg px-3 py-2 transition-colors duration-200 bg-transparent hover:bg-[#D1D2F9] hover:shadow-inner focus:bg-gradient-to-r from-[#A3BCF9] to-[#7796CB] focus:text-white text-[#576490]">
                        <span className="font-medium">KeepUp</span>
                    </div>

                    {/* Item Home */}
                    <Link
                        to="/"
                        className="rounded-lg px-3 py-2 text-[#576490] hover:bg-[#D1D2F9] hover:shadow-inner font-medium transition-colors duration-200"
                    >
                        Home
                    </Link>

                    {/* racha */}
                </div>

                {/* Lado derecho - Botón de logout */}
                <div className='flex'>
                    <div className='flex gap-1 items-center rounded-2xl px-2 cursor-pointer'>
                        <FireIcon />
                        <h1 className='text-[#ec7226] font-bold'>{user.racha_actual}</h1>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="cursor-pointer w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-200 group bg-transparent hover:bg-[#D1D2F9] hover:shadow-inner focus:bg-gradient-to-r from-[#A3BCF9] to-[#7796CB] focus:text-white text-[#576490]"
                        title="Cerrar sesión"
                    >
                        <svg className="w-5 h-5 text-current" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;