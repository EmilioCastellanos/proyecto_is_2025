const pool = require("../db");
const { uploadToFirebase } = require("../utils/uploadFirebase.js");
const { deleteFolderFromFirebase } = require("../utils/deleteFromFirebase");

const deleteRetoEvidenceFolder = async (req, res) => {
    const { id_reto } = req.params;

    try {
        const folderPath = `evidencias/${id_reto}`;
        await deleteFolderFromFirebase(folderPath);

        res.status(200).json({ message: `Carpeta de evidencias del reto ${id_reto} eliminada correctamente` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error al eliminar carpeta de evidencias", error: err.message });
    }
};

const uploadEvidence = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { id_usuario, id_reto, comentario } = req.body;
    const file = req.file; // viene desde multer

    if (!file) {
      throw new Error("No se subió ningún archivo");
    }

    // Insertar en progreso_retos
    const insertProgreso = `
      INSERT INTO progreso_retos (id_usuario, id_reto, fecha_registro, completado, puntos_ganados)
      VALUES ($1, $2, NOW(), true, 20)
      RETURNING id_progreso;
    `;
    const { rows } = await client.query(insertProgreso, [id_usuario, id_reto]);
    const progresoId = rows[0].id_progreso;

    // Subir imagen a Firebase
    const path = `evidencias/${id_reto}/${id_usuario}/${Date.now()}_${file.originalname}`;
    const imageUrl = await uploadToFirebase(file, path);

    // Insertar en evidencias
    const insertEvidencia = `
      INSERT INTO evidencias (id_progreso, url_archivo, comentario)
      VALUES ($1, $2, $3);
    `;
    await client.query(insertEvidencia, [progresoId, imageUrl, comentario]);

    // Calcular y actualizar racha del usuario
    const ultimaFechaRes = await client.query(`
      SELECT MAX(fecha_registro) AS ultima_fecha
      FROM progreso_retos
      WHERE id_usuario = $1 AND id_progreso <> $2;
    `, [id_usuario, progresoId]);

    const ultimaFecha = ultimaFechaRes.rows[0].ultima_fecha;

    let nuevaRacha = 1; // Valor por defecto
    if (ultimaFecha) {
      const diffDiasRes = await client.query(`
        SELECT DATE_PART('day', NOW() - $1::timestamp) AS dias_diferencia;
      `, [ultimaFecha]);
      const diffDias = parseInt(diffDiasRes.rows[0].dias_diferencia, 10);

      // Obtener racha actual
      const userRes = await client.query(`
        SELECT racha_actual FROM usuarios WHERE id_usuario = $1;
      `, [id_usuario]);
      const rachaActual = userRes.rows[0]?.racha_actual || 0;

      if (diffDias === 1) {
        nuevaRacha = rachaActual + 1; // consecutivo
      } else if (diffDias === 0) {
        nuevaRacha = rachaActual; // ya hizo algo hoy
      } else {
        nuevaRacha = 1; // rompió la racha
      }
    }

    await client.query(`
      UPDATE usuarios
      SET racha_actual = $1
      WHERE id_usuario = $2;
    `, [nuevaRacha, id_usuario]);

    await client.query("COMMIT");
    res.json({
      message: "Evidencia registrada correctamente",
      progresoId,
      imageUrl,
      nuevaRacha
    });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({
      message: "Error al registrar evidencia",
      error: err.message,
    });
  } finally {
    client.release();
  }
};

// Obtener todas las evidencias de un usuario en un reto específico
const getUserEvidences = async (req, res) => {
    try {
        const { idUsuario, idReto } = req.params;

        const usuarioId = parseInt(idUsuario);
        const retoId = parseInt(idReto);

        if (isNaN(usuarioId) || isNaN(retoId)) {
            return res.status(400).json({ msg: "IDs inválidos." });
        }

        // Primero obtenemos los progresos del usuario en el reto
        const progresos = await pool.query(
            `SELECT id_progreso 
             FROM progreso_retos 
             WHERE id_usuario = $1 AND id_reto = $2`,
            [usuarioId, retoId]
        );

        if (progresos.rows.length === 0) {
            return res.status(404).json({ msg: "No se encontró progreso para este usuario en este reto." });
        }

        // Obtenemos todos los IDs de progreso (por si hay varios registros)
        const idsProgreso = progresos.rows.map(p => p.id_progreso);

        // Luego traemos todas las evidencias asociadas a esos progresos
        const evidencias = await pool.query(`
          SELECT 
              e.id_evidencia,
              e.url_archivo,
              e.comentario,
              p.fecha_registro,
              u.nombre,
              u.username
          FROM evidencias e
          JOIN progreso_retos p ON e.id_progreso = p.id_progreso
          JOIN usuarios u ON p.id_usuario = u.id_usuario
          WHERE e.id_progreso = ANY($1::int[])
          ORDER BY p.fecha_registro DESC
      `, [idsProgreso]);

        res.json({ evidencias: evidencias.rows });
    } catch (error) {
        console.error("Error al obtener las evidencias del usuario:", error);
        res.status(500).json({ msg: "Error del servidor." });
    }
};


module.exports = { uploadEvidence, getUserEvidences, deleteRetoEvidenceFolder };
