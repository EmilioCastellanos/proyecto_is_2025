// src/pages/amistades.jsx
import { useState, useEffect } from "react";
import { User, Hand, Trash2, Search, UserPlus, X, Check } from "lucide-react";
import {
  getNewFriend,
  getFriendsList,
  deleteFriend,
  sendFriendRequest,
  getPendingRequests,
  acceptFriendRequest,
  denyFriendRequest,
} from "../api/friendshipFront";

const Amistades = () => {
  const [amistades, setAmistades] = useState([]);
  const [pendientes, setPendientes] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [resultados, setResultados] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      const dataAmigos = await getFriendsList();
      const dataPendientes = await getPendingRequests();
      setAmistades(Array.isArray(dataAmigos) ? dataAmigos : []);
      setPendientes(Array.isArray(dataPendientes) ? dataPendientes : []);
    };
    cargarDatos();
  }, []);

  const handleSearch = async (query) => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResultados(null);
      return;
    }
    const data = await getNewFriend(trimmed);
    setResultados(Array.isArray(data) ? data : []);
  };

  const handleSaludo = (id) => {
    // función vacía por ahora
  };

  const handleEliminar = async (id) => {
    try {
      await deleteFriend(id);
      setAmistades((prev) => prev.filter((a) => (a.id || a.id_usuario) !== id));
      if (resultados !== null) {
        setResultados((prev) =>
          Array.isArray(prev)
            ? prev.filter((p) => (p.id || p.id_usuario) !== id)
            : prev
        );
      }
    } catch (e) {
      console.error("No se pudo eliminar la amistad:", e);
    }
  };

  const handleAdd = async (id) => {
    try {
      await sendFriendRequest(id);
      setResultados((prev) =>
        Array.isArray(prev)
          ? prev.filter((p) => (p.id || p.id_usuario) !== id)
          : prev
      );
    } catch (e) {
      console.error("No se pudo enviar la solicitud:", e);
    }
  };

  const handleAceptar = async (id) => {
    try {
      await acceptFriendRequest(id);
      // actualizar pendientes
      setPendientes((prev) => prev.filter((p) => (p.solicitante_id || p.id || p.id_usuario) !== id));
      // refrescar amistades para incluir la nueva aceptación
      const dataAmigos = await getFriendsList();
      setAmistades(Array.isArray(dataAmigos) ? dataAmigos : []);
    } catch (e) {
      console.error("No se pudo aceptar la solicitud:", e);
    }
  };

  const handleDenegar = async (id) => {
    try {
      await denyFriendRequest(id);
      setPendientes((prev) => prev.filter((p) => (p.solicitante_id || p.id || p.id_usuario) !== id));
    } catch (e) {
      console.error("No se pudo denegar la solicitud:", e);
    }
  };

  return (
    <div className="flex flex-col w-full p-6 min-h-full">
      {/* Barra de búsqueda */}
      <div className="flex items-center bg-white rounded-2xl shadow-md px-4 py-2 mb-6">
        <button
          type="button"
          aria-label="Buscar"
          className="text-[#576490] mr-2 hover:text-[#7796CB] transition-colors"
          onClick={() => handleSearch(searchTerm)}
        >
          <Search className="w-5 h-5" />
        </button>
        <input
          type="text"
          placeholder="Buscar nuevas amistades..."
          className="flex-1 outline-none text-[#576490] placeholder-[#576490]/70"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch(searchTerm);
          }}
        />
        <button
          type="button"
          aria-label="Limpiar búsqueda"
          className="text-[#576490] hover:text-[#7796CB] transition-colors"
          onClick={() => setResultados(null)}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Resultados de búsqueda */}
      {resultados !== null ? (
        <>
          <h2 className="text-[#576490] font-semibold mb-4">
            Resultados de búsqueda
          </h2>
          {resultados.length > 0 ? (
            <div className="grid gap-4">
              {resultados.map((persona) => (
                <div
                  key={persona.id || persona.id_usuario}
                  className="flex items-center justify-between bg-[#A3BCF9] rounded-2xl p-4 shadow-md hover:bg-[#7796CB]/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-[#576490] p-3 rounded-full">
                      <User className="text-white w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {persona.nombre ||
                          persona.nombre_completo ||
                          "Usuario"}
                      </p>
                      <p className="text-sm text-white/80">
                        {persona.username ? `@${persona.username}` : ""}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAdd(persona.id || persona.id_usuario)}
                    className="flex items-center gap-1 bg-[#576490] hover:bg-[#7796CB] text-white font-medium px-3 py-1.5 rounded-xl transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    Agregar
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#576490]/80 mt-4">
              No se encontraron resultados para tu búsqueda.
            </p>
          )}
        </>
      ) : (
        <>
          {/* Solicitudes pendientes */}
          <h2 className="text-[#576490] font-semibold mb-4">
            Solicitudes pendientes
          </h2>
          {pendientes.length > 0 ? (
            <div className="grid gap-4 mb-8">
              {pendientes.map((sol) => (
                <div
                  key={sol.solicitante_id || sol.id || sol.id_usuario}
                  className="flex items-center justify-between bg-[#A3BCF9] rounded-2xl p-4 shadow-md hover:bg-[#7796CB]/40 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-[#576490] p-3 rounded-full">
                      <User className="text-white w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {sol.solicitante_nombre || sol.nombre || sol.nombre_completo || "Usuario"}
                      </p>
                      <p className="text-sm text-white/80">
                        {sol.solicitante_username ? `@${sol.solicitante_username}` : (sol.username ? `@${sol.username}` : "")}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAceptar(sol.solicitante_id || sol.id || sol.id_usuario)}
                      className="flex items-center gap-1 bg-[#576490] hover:bg-[#7796CB] text-white font-medium px-3 py-1.5 rounded-xl transition-colors"
                    >
                      <Check className="w-4 h-4" />
                      Aceptar
                    </button>
                    <button
                      onClick={() => handleDenegar(sol.solicitante_id || sol.id || sol.id_usuario)}
                      className="flex items-center gap-1 bg-[#7796CB] hover:bg-[#576490] text-white font-medium px-3 py-1.5 rounded-xl transition-colors"
                    >
                      <X className="w-4 h-4" />
                      Denegar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#576490]/80 mb-8">
              No tienes solicitudes pendientes.
            </p>
          )}

          {/* Lista normal de amistades */}
          <h2 className="text-[#576490] font-semibold mb-4">Tus amistades</h2>
          {amistades.length > 0 ? (
            <div className="grid gap-4">
              {amistades.map((amigo) => (
                <div
                  key={amigo.id || amigo.id_usuario}
                  className="flex items-center justify-between bg-[#D1D2F9] rounded-2xl p-4 shadow-md hover:bg-[#A3BCF9]/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-[#7796CB] p-3 rounded-full">
                      <User className="text-white w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#576490]">
                        {amigo.nombre ||
                          amigo.nombre_completo ||
                          "Usuario"}
                      </p>
                      <p className="text-sm text-[#576490]/80">
                        {amigo.username ? `@${amigo.username}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {/* <button
                      onClick={() => handleSaludo(amigo.id || amigo.id_usuario)}
                      className="flex items-center gap-1 bg-[#A3BCF9] hover:bg-[#7796CB] text-white font-medium px-3 py-1.5 rounded-xl transition-colors"
                    >
                      <Hand className="w-4 h-4" />
                      Saludar
                    </button> */}
                    <button
                      onClick={() => handleEliminar(amigo.id || amigo.id_usuario)}
                      className="flex items-center gap-1 bg-[#576490] hover:bg-[#7796CB] text-white font-medium px-3 py-1.5 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#576490]/80 mt-4">
              No tienes amistades todavía.
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default Amistades;
