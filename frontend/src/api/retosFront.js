import API from "./axios";

export const getAvailableRetos = async (userId, page = 1) => {
    try {
        const res = await API.get(`/reto/available/${userId}?page=${page}`, { withCredentials: true });
        return res.data;
    } catch (err) {
        console.error("Error al obtener retos disponibles:", err);
        throw err;
    }
};

export const getCreatedRetos = async (userId) => {
    try {
        const res = await API.get(`/reto/created/${userId}`, { withCredentials: true });
        return res.data;
    } catch (err) {
        console.error("Error al obtener retos creados:", err);
        throw err;
    }
};

export const getParticipatingRetos = async (userId) => {
    try {
        const res = await API.get(`/reto/participating/${userId}`, { withCredentials: true });
        return res.data;
    } catch (err) {
        console.error("Error al obtener retos en los que participa:", err);
        throw err;
    }
};

export const editReto = async (idReto, retoData) => {
    try {
        const res = await API.put(`/reto/edit/${idReto}`, retoData, { withCredentials: true });
        return res.data;
    } catch (err) {
        console.error(`Error al editar el reto con ID ${idReto}:`, err);
        throw err;
    }
};

export const getReto = async (id) => {
    try {
        const response = await API.get(`/reto/${id}`);
        return(response.data.reto);
    } catch (err) {
        console.error(err);
    }
};

export const getRetoParticipants = async (idReto) => {
    try {
        const res = await API.get(`/reto/${idReto}/participants`, { withCredentials: true });
        return res.data;
    } catch (err) {
        console.error(`Error al obtener los participantes del reto con ID ${idReto}:`, err);
        throw err;
    }
};


export const deleteReto = async (idReto) => {
    try {
      const res = await API.delete(`/reto/delete/${idReto}`, {
        withCredentials: true,
      });
      return res.data; // { message: "Reto eliminado correctamente" }
    } catch (err) {
      console.error("Error al eliminar el reto:", err);
      throw err;
    }
  };
