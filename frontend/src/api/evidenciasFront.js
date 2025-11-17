import API from "./axios";

export const getUserEvidences = async (idReto, idUsuario) => {
    try {
        const res = await API.get(`/evidence/evidencias/${idReto}/${idUsuario}`, { withCredentials: true });
        return res.data;
    } catch (err) {
        console.error(`Error al obtener evidencias del usuario ${idUsuario} en el reto ${idReto}:`, err);
        throw err;
    }
};
