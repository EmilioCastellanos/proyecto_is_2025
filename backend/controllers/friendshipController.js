// controllers/amistadesController.js
const pool = require("../db");

const searchUsers = async (req, res) => {
  const { q } = req.query;
  const idUsuarioActual = req.user?.id; // id del usuario autenticado

  try {
    const { rows } = await pool.query(
      `
      SELECT id_usuario, nombre, username
      FROM usuarios
      WHERE (nombre ILIKE $1 OR username ILIKE $1)
      AND id_usuario <> $2
      AND id_usuario NOT IN (
        SELECT CASE
          WHEN id_usuario1 = $2 THEN id_usuario2
          ELSE id_usuario1
        END
        FROM amistades
        WHERE $2 IN (id_usuario1, id_usuario2)
      )
      `,
      [`%${q}%`, idUsuarioActual]
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al buscar usuarios" });
  }
};

const getFriends = async (req, res) => {
  const userId = req.user?.id;

  try {
    const query = `
      SELECT 
        u.id_usuario,
        u.nombre,
        u.username,
        u.correo
      FROM amistades a
      JOIN usuarios u
        ON (u.id_usuario = a.id_usuario1 AND a.id_usuario2 = $1)
        OR (u.id_usuario = a.id_usuario2 AND a.id_usuario1 = $1)
      WHERE a.estado = 'aceptada';
    `;

    const { rows } = await pool.query(query, [userId]);

    res.json(rows);
  } catch (error) {
    console.error("Error al obtener amigos:", error);
    res.status(500).json({ message: "Error al obtener las amistades" });
  }
};

const deleteFriendship = async (req, res) => {
  const userId = req.user?.id;
  const { friendId } = req.params;

  try {
    const deleteQuery = `
      DELETE FROM amistades
      WHERE 
        (id_usuario1 = $1 AND id_usuario2 = $2)
        OR
        (id_usuario1 = $2 AND id_usuario2 = $1);
    `;

    const result = await pool.query(deleteQuery, [userId, friendId]);

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "No se encontró la amistad" });
    }

    res.json({ message: "Amistad eliminada correctamente" });
  } catch (error) {
    console.error("Error al eliminar la amistad:", error);
    res.status(500).json({ message: "Error al eliminar la amistad" });
  }
};

const sendFriendRequest = async (req, res) => {
  const userId = req.user?.id;
  const { friendId } = req.body;

  try {
    // 1️⃣ Evitar enviarse amistad a sí mismo
    if (userId === friendId) {
      return res.status(400).json({ message: "No podés enviarte una solicitud a vos mismo" });
    }

    // 2️⃣ Verificar si ya existe una relación (en cualquier dirección)
    const existing = await pool.query(
      `
      SELECT * FROM amistades
      WHERE 
        (id_usuario1 = $1 AND id_usuario2 = $2)
        OR
        (id_usuario1 = $2 AND id_usuario2 = $1);
      `,
      [userId, friendId]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ message: "Ya existe una solicitud o amistad con este usuario" });
    }

    // 3️⃣ Insertar nueva solicitud con estado pendiente
    await pool.query(
      `
      INSERT INTO amistades (id_usuario1, id_usuario2, estado, fecha)
      VALUES ($1, $2, 'pendiente', NOW());
      `,
      [userId, friendId]
    );

    res.json({ message: "Solicitud de amistad enviada correctamente" });
  } catch (error) {
    console.error("Error al enviar solicitud de amistad:", error);
    res.status(500).json({ message: "Error al enviar solicitud de amistad" });
  }
};

const getPendingFriendRequests = async (req, res) => {
  const userId = req.user?.id;

  try {
    const { rows } = await pool.query(
      `
      SELECT 
        a.id_usuario1 AS solicitante_id,
        u.nombre AS solicitante_nombre,
        u.username AS solicitante_username,
        u.correo AS solicitante_correo,
        a.fecha
      FROM amistades a
      JOIN usuarios u ON u.id_usuario = a.id_usuario1
      WHERE a.id_usuario2 = $1 AND a.estado = 'pendiente'
      ORDER BY a.fecha DESC;
      `,
      [userId]
    );

    res.json(rows);
  } catch (error) {
    console.error("Error al obtener solicitudes pendientes:", error);
    res.status(500).json({ message: "Error al obtener solicitudes pendientes" });
  }
};

const acceptFriendRequest = async (req, res) => {
  const userId = req.user?.id;
  const { friendId } = req.params;

  try {
    const result = await pool.query(
      `
      UPDATE amistades
      SET estado = 'aceptada'
      WHERE id_usuario1 = $1 AND id_usuario2 = $2 AND estado = 'pendiente'
      RETURNING *;
      `,
      [friendId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Solicitud no encontrada' });
    }

    res.json({ message: 'Solicitud aceptada' });
  } catch (error) {
    console.error('Error al aceptar solicitud:', error);
    res.status(500).json({ message: 'Error al aceptar solicitud' });
  }
};

const denyFriendRequest = async (req, res) => {
  const userId = req.user?.id;
  const { friendId } = req.params;

  try {
    const result = await pool.query(
      `
      DELETE FROM amistades
      WHERE id_usuario1 = $1 AND id_usuario2 = $2 AND estado = 'pendiente';
      `,
      [friendId, userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Solicitud no encontrada' });
    }

    res.json({ message: 'Solicitud rechazada' });
  } catch (error) {
    console.error('Error al rechazar solicitud:', error);
    res.status(500).json({ message: 'Error al rechazar solicitud' });
  }
};

module.exports = { searchUsers, getFriends, deleteFriendship, sendFriendRequest, getPendingFriendRequests, acceptFriendRequest, denyFriendRequest };