import API from "./axios";

// Login
export const loginRequest = (correo, pass) => {
  return API.post("/auth/login", { correo, pass }, { withCredentials: true });
};

// Register
export const registerRequest = (nombre, correo, pass, username) => {
  return API.post("/auth/register", { nombre, correo, pass, username }, { withCredentials: true });
};

// Check si la cookie es válida y devuelve el user
export const checkAuth = () => {
  return API.get("/auth/me", { withCredentials: true });
};

// Update user
export const updateUserRequest = (nombre, correo, pass) => {
  return API.put("/auth/update", { nombre, correo, pass }, { withCredentials: true });
};

// Logout
export const logoutRequest = () => {
  return API.post("/auth/logout", {}, { withCredentials: true });
};

export const checkUsername = async (username) => {
  try {
    const res = await API.get(`/auth/check-username/${username}`);
    return res.data; // por ejemplo: { available: true } o { available: false }
  } catch (err) {
    console.error("Error al verificar username:", err);
    throw err;
  }
};
