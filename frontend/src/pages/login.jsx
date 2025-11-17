import React, { useState } from 'react';
import { loginRequest } from '../api/authFront';
import { useNavigate } from 'react-router-dom';
import Loading from '../components/loading';

const Login = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        correo: '',
        pass: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Limpiar error cuando el usuario empiece a escribir
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await loginRequest(formData.correo, formData.pass);
            console.log('Login exitoso:', response.data);
            navigate('/');
        } catch (err) {
            console.error('Error en login:', err);
            setError(err.response?.data?.msg || 'Error al iniciar sesión');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className='flex items-center h-screen'>
            <div className="formCont flex w-1/2 justify-center">
                <div className="max-w-md w-xs relative flex flex-col p-4 rounded-md bg-white">
                    <div className="text-2xl font-bold mb-2 text-center">Bienvenido</div>
                    <div className="text-sm font-normal mb-4 text-center">Inicia sesión para comenzar</div>
                    <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
                        <div className="block relative">
                            <label htmlFor="correo" className="block cursor-text text-sm leading-[140%] font-normal mb-2">Correo</label>
                            <input
                                type="email"
                                id="correo"
                                name="correo"
                                value={formData.correo}
                                onChange={handleChange}
                                required
                                className="rounded border border-gray-200 text-sm w-full font-normal leading-[18px] tracking-[0px] appearance-none block h-11 m-0 p-[11px] focus:ring-2 ring-offset-2 ring-gray-900 outline-0"
                            />
                        </div>
                        <div className="block relative">
                            <label htmlFor="pass" className="block cursor-text text-sm leading-[140%] font-normal mb-2">Contraseña</label>
                            <input
                                type="password"
                                id="pass"
                                name="pass"
                                value={formData.pass}
                                onChange={handleChange}
                                required
                                className="rounded border border-gray-200 text-sm w-full font-normal leading-[18px] tracking-[0px] appearance-none block h-11 m-0 p-[11px] focus:ring-2 ring-offset-2 ring-gray-900 outline-0"
                            />
                        </div>

                        {/* Manejo de errores */}
                        {error && (
                            <div className="text-red-500 text-sm text-center">
                                {error}
                            </div>
                        )}

                        {/* Loading */}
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
                            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                        </button>
                    </form>
                    <div className="text-sm text-center mt-[1.6rem]">¿Aún no tienes cuenta? <a className="text-sm text-brand-400" href="/register">¡Crea una!</a></div>
                    <div>
                    </div>
                </div>
            </div>
            <div className="imgCont flex w-1/2 h-full">
                <img src="log_img.jpg" alt="mew jaja" className='object-cover w-full' />
            </div>
        </div>
    );
}

export default Login;
