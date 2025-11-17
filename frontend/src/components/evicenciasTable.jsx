import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getRetoParticipants } from "../api/retosFront";
import { FileText } from "lucide-react";
import Loading from "./loading";

function EvidenciasTable() {
  const { id } = useParams();
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const res = await getRetoParticipants(id);
        setParticipants(res.participantes);
      } catch (err) {
        console.error("Error obteniendo participantes:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchParticipants();
  }, [id]);

  if (loading) return <Loading />;

  return (
    <div className="bg-white rounded-2xl shadow p-6 mt-6 w-full max-w-3xl mx-auto">
      <div className="flex items-center gap-2 mb-4 border-b pb-2">
        <FileText className="w-6 h-6 text-indigo-600" />
        <h2 className="text-xl font-semibold text-zinc-800">
          Evidencias
        </h2>
      </div>

      {participants.length === 0 ? (
        <p className="text-zinc-500 text-center">
          No hay participantes aún.
        </p>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-zinc-100 text-zinc-600 text-left">
              <th className="py-2 px-4 rounded-tl-lg">Usuario</th>
              <th className="py-2 px-4 rounded-tr-lg text-center">Evidencias</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((p) => (
              <tr
                key={p.id_usuario}
                className="border-b border-zinc-200 hover:bg-zinc-50 transition cursor-pointer"
                onClick={() => navigate(`/evidencias/${id}/${p.id_usuario}`)}
              >
                <td className="py-2 px-4 text-zinc-800 ">
                  {p.nombre}@{p.username}
                </td>
                <td className="py-2 px-4 text-center text-indigo-600 font-medium">
                  Ver evidencias →
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default EvidenciasTable;
