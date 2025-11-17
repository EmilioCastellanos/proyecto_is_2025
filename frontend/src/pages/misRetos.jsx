import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Card from "../components/activeCard";
import CreatedRetoCard from "../components/createdRetoCard";
import { getParticipatingRetos, getCreatedRetos } from "../api/retosFront";
import { checkAuth } from "../api/authFront";
import Loading from "../components/loading";

const MisRetos = () => {
    const [retos, setRetos] = useState([]);
    const [retosCreados, setRetosCreados] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRetos = async () => {
            try {
                setLoading(true);
                // Obtener el ID del usuario autenticado
                const authResponse = await checkAuth();
                const userId = authResponse.data.user.id_usuario;

                // Obtener los retos en los que participa
                const responseParticipating = await getParticipatingRetos(userId);
                setRetos(responseParticipating.retos || []);

                // Obtener los retos creados por el usuario
                const responseCreated = await getCreatedRetos(userId);
                setRetosCreados(responseCreated.retos || []);
            } catch (err) {
                console.error("Error al obtener retos:", err);
                setError("Error al cargar tus retos");
            } finally {
                setLoading(false);
            }
        };

        fetchRetos();
    }, []);

    if (loading) {
        return <Loading />;
    }

    if (error) {
        return (
            <div className="p-4">
                <p className="text-red-500">{error}</p>
            </div>
        );
    }

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold mb-6 text-[#576490]">Retos activos</h2>
            {retos.length === 0 ? (
                <p className="text-[#576490]/80">No estás participando en ningún reto aún.</p>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center mb-12">
                    {retos.map((reto) => (
                        <div key={reto.id_reto} className="flex justify-center items-center w-full">
                            <Link to={`/reto/${reto.id_reto}`} className="inline-block">
                                <Card
                                    titulo={reto.titulo}
                                    estado={reto.estado}
                                />
                            </Link>
                        </div>
                    ))}
                </div>
            )}

            <h2 className="text-2xl font-bold mb-6 text-[#576490]">Retos creados por ti</h2>
            {retosCreados.length === 0 ? (
                <p className="text-[#576490]/80">No has creado ningún reto aún.</p>
            ) : (
                <div className="flex flex-col gap-4">
                    {retosCreados.map((reto) => (
                        <Link key={reto.id_reto} to={`/reto/${reto.id_reto}`} className="block">
                            <CreatedRetoCard
                                titulo={reto.titulo}
                                id_reto={reto.id_reto}
                            />
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MisRetos;
