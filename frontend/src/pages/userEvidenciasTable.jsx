import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getUserEvidences } from "../api/evidenciasFront";
import { Image as ImageIcon } from "lucide-react";
import Loading from "../components/loading";

function UserEvidenciasTable() {
  const { idReto, idUsuario } = useParams();
  const [evidencias, setEvidencias] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvidences = async () => {
      try {
        const data = await getUserEvidences(idReto, idUsuario);
        setEvidencias(data.evidencias || []);
      } catch (error) {
        console.error("Error al obtener evidencias:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvidences();
  }, [idReto, idUsuario]);

  if (loading) return <Loading />;

  const userName = evidencias[0]?.nombre || "Usuario";
  const userUsername = evidencias[0]?.username || "";

  return (
    <div className="bg-white rounded-2xl shadow p-6 mt-6 w-full max-w-4xl mx-auto relative max-h-max">
      {/* Encabezado */}
      <div className="flex items-center gap-2 mb-4 border-b pb-2">
        <ImageIcon className="w-6 h-6 text-indigo-600" />
        <h2 className="text-xl font-semibold text-zinc-800 ">
          Evidencias de {userName}
          {userUsername && (
            <span className="text-zinc-500 ml-1">
              @{userUsername}
            </span>
          )}
        </h2>
      </div>

      {/* Tabla */}
      {evidencias.length === 0 ? (
        <p className="text-zinc-500 text-center">
          Este usuario no ha subido evidencias todavía.
        </p>
      ) : (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-zinc-100 text-zinc-600 text-left">
              <th className="py-2 px-4 rounded-tl-lg">Fecha</th>
              <th className="py-2 px-4">Comentario</th>
              <th className="py-2 px-4 rounded-tr-lg text-center">Imagen</th>
            </tr>
          </thead>
          <tbody>
            {evidencias.map((ev, i) => (
              <tr
                key={i}
                className="border-b border-zinc-200 hover:bg-zinc-50 transition"
              >
                <td className="py-3 px-4 text-zinc-700">
                  {new Date(ev.fecha_registro).toLocaleDateString("es-ES")}
                </td>
                <td className="py-3 px-4 text-zinc-600">
                  {ev.comentario || <i>Sin comentario</i>}
                </td>
                <td className="py-3 px-4 text-center">
                  {ev.url_archivo ? (
                    <img
                      src={ev.url_archivo}
                      alt="Evidencia"
                      className="w-24 h-24 object-cover rounded-lg mx-auto cursor-pointer hover:scale-105 transition-transform"
                      onClick={() => setSelectedImage(ev.url_archivo)}
                    />
                  ) : (
                    <span className="text-zinc-500 italic">Sin imagen</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* Modal / Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="Evidencia ampliada"
            className="max-w-[90vw] max-h-[90vh] rounded-xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}

export default UserEvidenciasTable;
