import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import Loading from '../components/loading';
import UploadEvidenceModal from '../components/uploadModal';
import { getReto } from '../api/retosFront';
import EvidenciasTable from '../components/evicenciasTable';
import { checkAuth } from '../api/authFront'; // 👈 para verificar si el usuario es el dueño
import { Edit3 } from 'lucide-react'; // ícono de edición
import Notification from '../components/notification';

const Reto = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [reto, setReto] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isParticipating, setIsParticipating] = useState(false);
    const [participationLoading, setParticipationLoading] = useState(false);
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [isOwner, setIsOwner] = useState(false);
    const [showNotif, setShowNotif] = useState(false);

    useEffect(() => {
        fetchRetoData();
        checkUserParticipation();
    }, [id]);

    const fetchRetoData = async () => {
        try {
            const retoData = await getReto(id);
            setReto(retoData);

            // 🔐 Verificar si el usuario actual es el creador
            const user = await checkAuth();
            if (user?.data?.user?.id_usuario === retoData.creado_por) {
                setIsOwner(true);
            } else {
                setIsOwner(false);
            }
        } catch (err) {
            setError('Error al cargar el reto');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const checkUserParticipation = async () => {
        try {
            setParticipationLoading(true);
            const response = await axios.get(`/reto/${id}/participation`);
            setIsParticipating(response.data.isParticipating);
        } catch (err) {
            console.error('Error al verificar participación:', err);
            setIsParticipating(false);
        } finally {
            setParticipationLoading(false);
        }
    };

    const handleJoin = async () => {
        try {
            await axios.post(`/reto/${id}/join`);
            setIsParticipating(true);
            setError('');
        } catch (err) {
            setError(err.response?.data?.msg || 'Error al unirse al reto');
        }
    };

    const handleLeave = async () => {
        try {
            await axios.post(`/reto/${id}/leave`);
            setIsParticipating(false);
            setError('');
        } catch (err) {
            setError(err.response?.data?.msg || 'Error al desunirse del reto');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!reto) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Reto no encontrado</h1>
                    <p className="text-gray-600">El reto que buscas no existe o ha sido eliminado.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-full min-w-full py-8 relative">

            {/* <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50">
                {showNotif && (
                    <Notification
                        title="¡Progreso Guardado!"
                        message="Tu progreso y su evidencia se guardó correctamente"
                        onClose={() => setShowNotif(false)}
                    />
                )}
            </div> */}

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header del reto */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
                    <div className="px-6 py-8">
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                                    {reto.titulo}
                                </h1>
                                <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                                    {reto.descripcion}
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                    <div className="bg-blue-50 p-4 rounded-lg">
                                        <h3 className="font-semibold text-blue-900 mb-1">Fecha de inicio</h3>
                                        <p className="text-blue-700">{formatDate(reto.fecha_inicio)}</p>
                                    </div>
                                    <div className="bg-green-50 p-4 rounded-lg">
                                        <h3 className="font-semibold text-green-900 mb-1">Fecha de fin</h3>
                                        <p className="text-green-700">{formatDate(reto.fecha_fin)}</p>
                                    </div>
                                    <div className="bg-purple-50 p-4 rounded-lg">
                                        <h3 className="font-semibold text-purple-900 mb-1">Creado por</h3>
                                        <p className="text-purple-700">{reto.creador_nombre}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Botones de acción */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            {participationLoading ? (
                                <Loading />
                            ) : isParticipating ? (
                                <>
                                    <button
                                        onClick={handleLeave}
                                        className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
                                    >
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        Desunirse
                                    </button>

                                    <button
                                        disabled={reto.estado !== 'activo'}
                                        className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
                                        onClick={() => setIsUploadOpen(true)}
                                    >
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                        Agregar Progreso
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={handleJoin}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
                                >
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                    </svg>
                                    Unirse al Reto
                                </button>
                            )}
                        </div>

                        {/* Mensaje de error */}
                        {error && (
                            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
                                <p className="text-red-800">{error}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <UploadEvidenceModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} retoId={id} genNotif={() => setShowNotif(true)} />
            {isParticipating && <EvidenciasTable />}

            {/* 👇 Botón flotante solo si el usuario es el creador */}
            {isOwner && reto.estado != "finalizado" && (
                <button
                    onClick={() => navigate(`/edit/${id}`)}
                    className="fixed bottom-8 right-8 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition-transform transform hover:scale-110"
                    title="Editar reto"
                >
                    <Edit3 className="w-6 h-6" />
                </button>
            )}
        </div>
    );
};

export default Reto;
