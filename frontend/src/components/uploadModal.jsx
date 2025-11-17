import API from "../api/axios";
import { useState } from "react";
import { checkAuth } from '../api/authFront';
import { useNotification } from "../notificationProvider";

export default function UploadEvidenceModal({ isOpen, onClose, retoId, genNotif }) {
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [disabledUp, setDisabledUp] = useState(true);
  const [userId, setUserId] = useState(null);

  const { notify } = useNotification();

  // console.log("id: ", retoId);
  const handleFileChange = (e) => {
    setDisabledUp(false);
    const selected = e.target.files[0];
    if (!selected) return;

    if (selected.size > 10 * 1024 * 1024) {
      setError("El archivo no debe superar los 10 MB.");
      setFile(null);
      setPreview(null);
      return;
    }

    setError("");
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };


  const handleSubmit = async (e) => {
    setDisabledUp(true);
    e.preventDefault();
    if (!file) return alert("Por favor seleccioná una imagen.");

    try {
      setError("");

      // Verificar autenticación
      const response = await checkAuth();
      const user = response?.data?.user;
      if (!user) throw new Error("Usuario no autenticado.");

      const userId = user.id_usuario;

      // Crear el FormData para enviar tanto el archivo como los demás datos
      const formData = new FormData();
      formData.append("id_usuario", userId);
      formData.append("id_reto", retoId);
      formData.append("comentario", description);
      formData.append("file", file); // nombre del campo usado en multer

      // Hacer la petición al backend
      const res = await API.post("/evidence/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      console.log("✅ Evidencia subida correctamente:", res.data);

      // // Si querés actualizar la lista o notificar al padre:
      // if (handleUpload) handleUpload(res.data);

      // genNotif();
      notify("¡Progreso Guardado!", "Tu progreso y su evidencia se guardó correctamente");
      onClose();

      // Reset form
      setDescription("");
      setFile(null);
      setPreview(null);
    } catch (err) {
      console.error("❌ Error al subir evidencia:", err);
      setError(err?.response?.data?.message || err.message || "Error al subir evidencia.");
    }
  };


  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-[#C9CAD9] rounded-2xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-[#576490] text-white px-5 py-3 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Subir evidencia</h2>
          <button
            onClick={onClose}
            className="text-white text-xl hover:text-[#D1D2F9] transition"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-[#576490] font-medium mb-1">
              Comentario
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-[#A3BCF9] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#7796CB] text-[#576490] resize-none"
              rows="3"
              placeholder="Contanos un poco sobre esta evidencia..."
              required
            ></textarea>
          </div>

          <div>
            <label className="block text-[#576490] font-medium mb-1">
              Imagen (máx. 10 MB)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-[#576490]
                         file:mr-4 file:py-2 file:px-4
                         file:rounded-lg file:border-0
                         file:text-sm file:font-semibold
                         file:bg-[#A3BCF9] file:text-white
                         hover:file:bg-[#7796CB]
                         transition"
              required
            />
            {error && (
              <p className="text-red-600 text-sm mt-1 font-medium">{error}</p>
            )}
          </div>

          {/* Vista previa */}
          {preview && (
            <div className="mt-4">
              <p className="text-[#576490] text-sm mb-1 font-medium">
                Vista previa:
              </p>
              <img
                src={preview}
                alt="Vista previa"
                className="w-full rounded-lg shadow-md border border-[#A3BCF9] max-h-64 object-contain"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={disabledUp}
            className={`w-full py-2 rounded-lg font-semibold transition ${!disabledUp
              ? "bg-[#7796CB] text-white hover:bg-[#576490]"
              : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
          >
            Subir evidencia
          </button>
          {/* <button
            className={"w-full py-2 rounded-lg font-semibold transition bg-[#7796CB] text-white hover:bg-[#576490]"}
            onClick={ genNotif }
          >
            Test
          </button> */}
        </form>
      </div>
    </div>
  );
}
