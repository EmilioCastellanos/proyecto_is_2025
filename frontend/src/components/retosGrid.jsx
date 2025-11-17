import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAvailableRetos } from "../api/retosFront";
import RetoCard from "./retoCard";

export default function RetosGrid({ userId }) {
  const [retos, setRetos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    const fetchRetos = async () => {
      const res = await getAvailableRetos(userId, page);
      setRetos(res);
      setHasMore(res.length === 6);
    };
    fetchRetos().catch(err => console.error("Error al obtener retos:", err));
  }, [page, userId]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4 text-[#576490]">Descubre nuevos retos</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {retos.map((reto) => (
          <div key={reto.id_reto} className="flex justify-center items-center w-full">
            <Link to={`/reto/${reto.id_reto}`} className="inline-block">
              <RetoCard
                titulo={reto.titulo}
                descripcion={reto.descripcion}
                participantes={reto.participantes}
              />
            </Link>
          </div>
        ))}
      </div>

      <div className="flex justify-center items-center mt-6 gap-4">
        <button
          disabled={page === 1}
          onClick={() => setPage((p) => p - 1)}
          className={`px-4 py-2 rounded-lg font-semibold ${page === 1 ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-[#7796CB] text-white hover:bg-[#576490]"
            }`}
        >
          Anterior
        </button>
        <span className="font-medium">Página {page}</span>
        <button
          disabled={!hasMore}
          onClick={() => setPage((p) => p + 1)}
          className={`px-4 py-2 rounded-lg font-semibold ${!hasMore ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-[#7796CB] text-white hover:bg-[#576490]"
            }`}
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}
