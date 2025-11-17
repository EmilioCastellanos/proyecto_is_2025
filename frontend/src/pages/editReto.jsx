import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { editReto, getReto } from "../api/retosFront";
import { deleteReto } from "../api/retosFront";
import { checkAuth } from "../api/authFront";
import { useNotification } from "../notificationProvider";

const EditReto = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { notify } = useNotification();

  const [reto, setReto] = useState({
    titulo: "",
    descripcion: "",
    fecha_inicio: "",
    fecha_fin: "",
    estado: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const user = await checkAuth();
        const retoData = await getReto(id);

        if (!retoData || !user) {
          navigate("/");
          return;
        }

        // 🔐 Verificar propiedad
        if (retoData.creado_por !== user.data.user.id_usuario || retoData.estado == "finalizado") {
          navigate(`/reto/${id}`);
          return;
        }

        setReto({
          titulo: retoData.titulo || "",
          descripcion: retoData.descripcion || "",
          fecha_inicio: retoData.fecha_inicio
            ? retoData.fecha_inicio.slice(0, 10)
            : "",
          fecha_fin: retoData.fecha_fin
            ? retoData.fecha_fin.slice(0, 10)
            : "",
            estado: retoData.estado || "",
        });
      } catch (err) {
        console.error("Error al cargar reto:", err);
        setError("No se pudo cargar el reto.");
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [id, navigate]);

  const handleChange = (e) => {
    setReto({ ...reto, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const hoy = new Date().toISOString().split("T")[0];

    if (reto.fecha_inicio < hoy) {
      setError("La fecha de inicio no puede ser anterior a hoy.",);
      console.log(reto.fecha_inicio, hoy);
      return;
    }

    if (reto.fecha_fin < hoy) {
      setError("La fecha de finalización no puede ser anterior a hoy.");
      return;
    }

    if (reto.fecha_fin < reto.fecha_inicio) {
      setError("La fecha de finalización no puede ser anterior a la de inicio.");
      return;
    }

    try {
      await editReto(id, reto);
      notify("Reto Actualizado", "Los datos del reto se actualizaron exitosamente");
      navigate(`/reto/${id}`);
    } catch (err) {
      console.error("Error al actualizar el reto:", err);
      setError("Hubo un problema al guardar los cambios.");
      // console.log("jajajaja")
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      // primera confirmación
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 5000); // vuelve a falso después de 5s
      return;
    }

    try {
      await deleteReto(id);
      notify("Reto Eliminado", "El reto y todos sus datos han sido eliminados");
      navigate("/mis_retos");
    } catch (err) {
      console.error("Error al eliminar el reto:", err);
      setError("Hubo un problema al eliminar el reto.");
    }
  };

  if (loading) return <p className="text-center mt-10">Cargando reto...</p>;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#C9CAD9] p-6">
      <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-2xl font-semibold text-[#576490] mb-4 text-center">
          Editar Reto
        </h2>

        {error && (
          <p className="text-red-500 text-sm mb-3 text-center">{error}</p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="text-[#576490] font-medium text-sm">
            Título
            <input
              type="text"
              name="titulo"
              value={reto.titulo}
              onChange={handleChange}
              required
              className="w-full border rounded-xl px-3 py-2 mt-1 outline-none focus:ring-2 focus:ring-[#7796CB]"
            />
          </label>

          <label className="text-[#576490] font-medium text-sm">
            Descripción
            <textarea
              name="descripcion"
              value={reto.descripcion}
              onChange={handleChange}
              required
              className="w-full border rounded-xl px-3 py-2 mt-1 outline-none resize-none focus:ring-2 focus:ring-[#7796CB]"
              rows={3}
            />
          </label>

          <div className="flex gap-2">
            <label className="flex-1 text-[#576490] font-medium text-sm">
              Fecha inicio
              <input
                type="date"
                name="fecha_inicio"
                value={reto.fecha_inicio}
                onChange={handleChange}
                required
                disabled={reto.estado == 'activo'}
                className="w-full border rounded-xl px-3 py-2 mt-1 outline-none focus:ring-2 focus:ring-[#7796CB]"
              />
            </label>
            <label className="flex-1 text-[#576490] font-medium text-sm">
              Fecha fin
              <input
                type="date"
                name="fecha_fin"
                value={reto.fecha_fin}
                onChange={handleChange}
                required
                className="w-full border rounded-xl px-3 py-2 mt-1 outline-none focus:ring-2 focus:ring-[#7796CB]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="bg-[#7796CB] text-white font-medium py-2 rounded-xl hover:bg-[#576490] transition"
          >
            Guardar cambios
          </button>
        </form>

        {/* 🧨 Botón para eliminar reto */}
        <div className="mt-6 text-center">
          <p className="text-sm text-red-600 mb-2">
            ⚠️ Si eliminas este reto, se borrarán permanentemente todas sus
            evidencias y no podrás recuperarlo.
          </p>
          <button
            onClick={handleDelete}
            className={`${
              confirmDelete
                ? "bg-red-700"
                : "bg-red-500 hover:bg-red-600"
            } text-white font-medium py-2 px-4 rounded-xl transition`}
          >
            {confirmDelete ? "Confirmar eliminación" : "Eliminar reto"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditReto;
