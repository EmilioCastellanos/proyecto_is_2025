import React, { useState } from 'react';
import { registerRequest, checkUsername } from '../api/authFront';
import { useNavigate } from 'react-router-dom';
import Loading from '../components/loading';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: '',
        username: '',
        correo: '',
        pass: '',
        confirmPass: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Validaciones básicas
        if (formData.pass !== formData.confirmPass) {
            setError('Las contraseñas no coinciden');
            setLoading(false);
            return;
        }

        if (formData.pass.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            setLoading(false);
            return;
        }

        if (!formData.username.trim()) {
            setError('Debes ingresar un username');
            setLoading(false);
            return;
        }

        try {
            // Verificar si el username ya existe
            const res = await checkUsername(formData.username);
            if (!res.available) {
                setError('El username ya está en uso');
                setLoading(false);
                return;
            }

            // Registrar usuario
            const response = await registerRequest(
                formData.nombre,
                formData.correo,
                formData.pass,
                formData.username
            );
            console.log('Registro exitoso:', response.data);
            navigate('/');
        } catch (err) {
            console.error('Error en registro:', err);
            setError(err.response?.data?.msg || 'Error al registrarse');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='flex items-center h-screen'>
            <div className="formCont flex w-1/2 justify-center">
                <div className="max-w-md w-xs relative flex flex-col p-4 rounded-md bg-white">
                    <div className="text-2xl font-bold mb-2 text-center">Crear Cuenta</div>
                    <div className="text-sm font-normal mb-4 text-center">Regístrate para comenzar</div>
                    <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
                        <div className="block relative">
                            <label htmlFor="nombre" className="block text-sm font-normal mb-2">Nombre</label>
                            <input
                                type="text"
                                id="nombre"
                                name="nombre"
                                value={formData.nombre}
                                onChange={handleChange}
                                required
                                className="rounded border border-gray-200 text-sm w-full h-11 p-[11px] focus:ring-2 ring-offset-2 ring-gray-900 outline-0"
                            />
                        </div>

                        <div className="block relative">
                            <label htmlFor="username" className="block text-sm font-normal mb-2">Username</label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                required
                                className="rounded border border-gray-200 text-sm w-full h-11 p-[11px] focus:ring-2 ring-offset-2 ring-gray-900 outline-0"
                            />
                        </div>

                        <div className="block relative">
                            <label htmlFor="correo" className="block text-sm font-normal mb-2">Correo</label>
                            <input
                                type="email"
                                id="correo"
                                name="correo"
                                value={formData.correo}
                                onChange={handleChange}
                                required
                                className="rounded border border-gray-200 text-sm w-full h-11 p-[11px] focus:ring-2 ring-offset-2 ring-gray-900 outline-0"
                            />
                        </div>

                        <div className="block relative">
                            <label htmlFor="pass" className="block text-sm font-normal mb-2">Contraseña</label>
                            <input
                                type="password"
                                id="pass"
                                name="pass"
                                value={formData.pass}
                                onChange={handleChange}
                                required
                                minLength={6}
                                className="rounded border border-gray-200 text-sm w-full h-11 p-[11px] focus:ring-2 ring-offset-2 ring-gray-900 outline-0"
                            />
                        </div>

                        <div className="block relative">
                            <label htmlFor="confirmPass" className="block text-sm font-normal mb-2">Confirmar Contraseña</label>
                            <input
                                type="password"
                                id="confirmPass"
                                name="confirmPass"
                                value={formData.confirmPass}
                                onChange={handleChange}
                                required
                                className="rounded border border-gray-200 text-sm w-full h-11 p-[11px] focus:ring-2 ring-offset-2 ring-gray-900 outline-0"
                            />
                        </div>

                        {error && (
                            <div className="text-red-500 text-sm text-center">{error}</div>
                        )}

                        {loading && (
                            <div className="text-center">
                                <Loading />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-brand-400 text-brand-100 w-max m-auto px-6 py-2 rounded text-sm font-normal disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
                        </button>
                    </form>
                    <div className="text-sm text-center mt-[1.6rem]">
                        ¿Ya tienes cuenta? <a className="text-sm text-brand-400" href="/login">¡Inicia sesión!</a>
                    </div>
                </div>
            </div>

            <div className="imgCont flex w-1/2 h-full">
                <img src="log_img.jpg" alt="mew jaja" className='object-cover w-full' />
            </div>
        </div>
    );
};

export default Register;
