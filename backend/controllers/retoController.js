const pool = require('../db');
const jwt = require('jsonwebtoken');
const { deleteFolderFromFirebase } = require("../utils/deleteFromFirebase");

exports.deleteReto = async (req, res) => {
    const client = await pool.connect();
    try {
        const { id_reto } = req.params;

        await client.query("BEGIN");

        // 1️⃣ Borrar carpeta en Firebase
        const folderPath = `evidencias/${id_reto}`;
        await deleteFolderFromFirebase(folderPath);

        // 2️⃣ Borrar reto (las tablas dependientes se eliminan automáticamente por CASCADE)
        const result = await client.query(
            "DELETE FROM retos WHERE id_reto = $1 RETURNING *;",
            [id_reto]
        );

        if (result.rowCount === 0) {
            throw new Error("No se encontró el reto especificado");
        }

        await client.query("COMMIT");
        res.status(200).json({ message: "Reto eliminado correctamente" });
    } catch (err) {
        await client.query("ROLLBACK");
        console.error(err);
        res.status(500).json({ message: "Error al eliminar el reto", error: err.message });
    } finally {
        client.release();
    }
};

// --- GET RETO BY ID ---
exports.getReto = async (req, res) => {
    try {
        const { id } = req.params;
        const retoId = parseInt(id);

        if (isNaN(retoId)) {
            return res.status(400).json({ msg: 'ID de reto inválido' });
        }

        const reto = await pool.query(
            'SELECT r.*, u.nombre as creador_nombre FROM retos r JOIN usuarios u ON r.creado_por = u.id_usuario WHERE r.id_reto = $1',
            [retoId]
        );

        if (reto.rows.length === 0) {
            return res.status(404).json({ msg: 'Reto no encontrado' });
        }

        const hoy = new Date();
        if (reto.rows[0].estado == "activo") {
            const fechaFin = new Date(reto.rows[0].fecha_fin);
            // console.log('entró a activo');
            if (fechaFin.setHours(0,0,0,0) == hoy.setHours(0,0,0,0)) {
                const newEstado = await pool.query(
                    'UPDATE retos SET estado = $1 WHERE id_reto = $2 RETURNING estado;', ['finalizado', retoId]
                );
                reto.rows[0].estado = newEstado;
                console.log("Se actualizó a finalizado");
            }
        } else if (reto.rows[0].estado == "pendiente") {
            // console.log('entró a pendiente');
            const fechaInicio = new Date(reto.rows[0].fecha_inicio);
            // console.log(fechaInicio.setHours(0,0,0,0), hoy.setHours(0,0,0,0));
            if (fechaInicio.setHours(0,0,0,0) == hoy.setHours(0,0,0,0)) {
                const newEstado = await pool.query(
                    'UPDATE retos SET estado = $1 WHERE id_reto = $2 RETURNING estado;', ['activo', retoId]
                );
                reto.rows[0].estado = newEstado;
                console.log("Se actualizó a activo");
            }
        } else {
            // console.log("El reto ya está finalizado");
        }

        res.json({ reto: reto.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// --- GET ALL RETOS ---
exports.getAllRetos = async (req, res) => {
    try {
        const retos = await pool.query(
            'SELECT r.*, u.nombre as creador_nombre FROM retos r JOIN usuarios u ON r.creado_por = u.id_usuario ORDER BY r.fecha_inicio DESC'
        );

        res.json({ retos: retos.rows });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// --- CREATE RETO ---
exports.createReto = async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ msg: "No autorizado" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { titulo, descripcion, fecha_inicio, fecha_fin } = req.body;

        // Validaciones básicas
        if (!titulo || !descripcion || !fecha_inicio || !fecha_fin) {
            return res.status(400).json({ msg: 'Todos los campos son requeridos' });
        }

        // Validar fechas
        const inicio = new Date(fecha_inicio);
        const fin = new Date(fecha_fin);

        if (inicio >= fin) {
            return res.status(400).json({ msg: 'La fecha de fin debe ser posterior a la fecha de inicio' });
        }

        const newReto = await pool.query(
            'INSERT INTO retos (titulo, descripcion, fecha_inicio, fecha_fin, creado_por) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [titulo, descripcion, fecha_inicio, fin, decoded.id]
        );

        // Agregar al creador del reto a la tabla retos_usuarios
        await pool.query(
            'INSERT INTO usuarios_retos (id_usuario, id_reto, fecha_union, estado) VALUES ($1, $2, NOW(), $3)',
            [decoded.id, newReto.rows[0].id_reto, 'Activo']
        );

        res.status(201).json({
            msg: 'Reto creado exitosamente',
            reto: newReto.rows[0]
        });

    } catch (err) {
        console.error(err);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: 'Token inválido' });
        }
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// --- JOIN RETO ---
exports.joinReto = async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ msg: "No autorizado" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { id } = req.params;
        const retoId = parseInt(id);

        if (isNaN(retoId)) {
            return res.status(400).json({ msg: 'ID de reto inválido' });
        }

        // Unir al usuario al reto
        await pool.query(
            'INSERT INTO usuarios_retos (id_usuario, id_reto, fecha_union, estado) VALUES ($1, $2, NOW(), $3)',
            [decoded.id, retoId, "Activo"]
        );

        res.json({ msg: 'Te has unido al reto exitosamente' });

    } catch (err) {
        console.error(err);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: 'Token inválido' });
        }
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// --- LEAVE RETO ---
exports.leaveReto = async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ msg: "No autorizado" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { id } = req.params;
        const retoId = parseInt(id);

        if (isNaN(retoId)) {
            return res.status(400).json({ msg: 'ID de reto inválido' });
        }

        // Desunir al usuario del reto
        await pool.query(
            'DELETE FROM usuarios_retos WHERE id_reto = $1 AND id_usuario = $2',
            [retoId, decoded.id]
        );

        res.json({ msg: 'Te has desunido del reto exitosamente' });

    } catch (err) {
        console.error(err);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: 'Token inválido' });
        }
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// --- ADD PROGRESS ---
exports.addProgress = async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ msg: "No autorizado" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { id } = req.params;
        const retoId = parseInt(id);

        if (isNaN(retoId)) {
            return res.status(400).json({ msg: 'ID de reto inválido' });
        }

        const { descripcion, puntos } = req.body;

        // Agregar progreso
        const progress = await pool.query(
            'INSERT INTO progreso_reto (id_reto, id_usuario, descripcion, puntos, fecha_progreso) VALUES ($1, $2, $3, $4, NOW()) RETURNING *',
            [retoId, decoded.id, descripcion, puntos || 0]
        );

        res.status(201).json({
            msg: 'Progreso agregado exitosamente',
            progress: progress.rows[0]
        });

    } catch (err) {
        console.error(err);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: 'Token inválido' });
        }
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// --- CHECK USER PARTICIPATION IN RETO ---
exports.checkUserParticipation = async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ msg: "No autorizado" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { id } = req.params;
        const retoId = parseInt(id);

        if (isNaN(retoId)) {
            return res.status(400).json({ msg: 'ID de reto inválido' });
        }

        // Verificar si el usuario está participando en el reto
        const participation = await pool.query(
            'SELECT id_usuario, id_reto, fecha_union FROM usuarios_retos WHERE id_usuario = $1 AND id_reto = $2',
            [decoded.id, retoId]
        );

        if (participation.rows.length === 0) {
            return res.json({
                isParticipating: false,
                msg: 'El usuario no está participando en este reto'
            });
        }

        res.json({
            isParticipating: true,
            participation: participation.rows[0],
            msg: 'El usuario está participando en este reto'
        });

    } catch (err) {
        console.error(err);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: 'Token inválido' });
        }
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// --- GET AVAILABLE RETOS ---
exports.getAvailableRetos = async (req, res) => {
    const { id_usuario } = req.params;
    const page = parseInt(req.query.page) || 1;
    const offset = (page - 1) * 6;

    try {
        const query = `
      SELECT 
        r.id_reto,
        r.titulo,
        r.descripcion,
        COUNT(ur.id_usuario) AS participantes
      FROM retos r
      LEFT JOIN usuarios_retos ur ON ur.id_reto = r.id_reto
      WHERE r.id_reto NOT IN (
        SELECT id_reto FROM usuarios_retos WHERE id_usuario = $1
      )
      GROUP BY r.id_reto, r.titulo, r.descripcion
      ORDER BY r.id_reto ASC
      LIMIT 6 OFFSET $2;
    `;

        const { rows } = await pool.query(query, [id_usuario, offset]);
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Error al obtener retos" });
    }
};

// Obtener todos los retos creados por un usuario
exports.getCreatedRetos = async (req, res) => {
    try {
        const { idUsuario } = req.params;
        const usuarioId = parseInt(idUsuario);

        if (isNaN(usuarioId)) {
            return res.status(400).json({ msg: 'ID de usuario inválido' });
        }

        const retos = await pool.query(
            'SELECT * FROM retos WHERE creado_por = $1 ORDER BY fecha_inicio DESC',
            [usuarioId]
        );

        res.json({ retos: retos.rows });
    } catch (error) {
        console.error("Error al obtener los retos creados por el usuario:", error);
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// Obtener todos los retos en los que el usuario está participando
exports.getParticipatingRetos = async (req, res) => {
    try {
        const { idUsuario } = req.params;
        const usuarioId = parseInt(idUsuario);

        if (isNaN(usuarioId)) {
            return res.status(400).json({ msg: "ID de usuario inválido" });
        }

        // 1️⃣ Obtener todos los retos en los que participa el usuario
        const retosRes = await pool.query(
            `
        SELECT r.*
        FROM usuarios_retos ur
        JOIN retos r ON ur.id_reto = r.id_reto
        WHERE ur.id_usuario = $1
        ORDER BY r.fecha_inicio DESC
        `,
            [usuarioId]
        );

        const retos = retosRes.rows;

        // 2️⃣ Para cada reto, obtener la última fecha de progreso
        const resultados = [];

        for (const reto of retos) {
            const ultimaFechaRes = await pool.query(
                `
          SELECT MAX(fecha_registro) AS ultima_fecha
          FROM progreso_retos
          WHERE id_usuario = $1 AND id_reto = $2
          `,
                [usuarioId, reto.id_reto]
            );

            const ultimaFecha = ultimaFechaRes.rows[0].ultima_fecha;
            let estado = "perdido"; // valor por defecto

            // 3️⃣ Si tiene una fecha de progreso, calcular la diferencia
            if (ultimaFecha) {
                const diffDiasRes = await pool.query(
                    `SELECT DATE_PART('day', NOW() - $1::timestamp) AS dias_diferencia`,
                    [ultimaFecha]
                );
                const diffDias = parseInt(diffDiasRes.rows[0].dias_diferencia, 10);

                // console.log(reto.id_reto, reto.estado);
                if (diffDias === 0) {
                    estado = "hecho";
                } else if (diffDias === 1) {
                    estado = "falta";
                } else {
                    estado = "perdido";
                }
            }

            if(reto.estado == "pendiente"){
                estado = "pendiente";
            } else if (reto.estado == "finalizado"){
                estado = "finalizado";
            }

            // 4️⃣ Agregar reto con su estado al resultado final
            resultados.push({
                ...reto,
                estado,
            });
        }

        // 5️⃣ Devolver los resultados
        res.json({ retos: resultados });
    } catch (error) {
        console.error(
            "Error al obtener los retos en los que participa el usuario:",
            error
        );
        res.status(500).json({ msg: "Error del servidor" });
    }
};

exports.updateReto = async (req, res) => {
    try {
        const { idReto } = req.params;
        const { titulo, descripcion, fecha_inicio, fecha_fin } = req.body;

        const retoId = parseInt(idReto);

        if (isNaN(retoId)) {
            return res.status(400).json({ msg: "ID de reto inválido" });
        }

        // 1️⃣ Verificar si el reto existe
        const retoRes = await pool.query(
            `SELECT * FROM retos WHERE id_reto = $1`,
            [retoId]
        );

        if (retoRes.rows.length === 0) {
            return res.status(404).json({ msg: "El reto no existe" });
        }

        const reto = retoRes.rows[0];

        // 2️⃣ Validar fechas
        const hoy = new Date();
        const fechaInicio = new Date(`${fecha_inicio}T00:00:00`);
        const fechaFin = new Date(`${fecha_fin}T00:00:00`);

        // Si la fecha de inicio está en el pasado
        if (fechaInicio < hoy.setHours(0, 0, 0, 0)) {
            return res
                .status(400)
                .json({ msg: "La fecha de inicio no puede ser anterior a hoy." });
        }

        // Si la fecha de fin está en el pasado
        if (fechaFin < hoy.setHours(0, 0, 0, 0)) {
            return res
                .status(400)
                .json({ msg: "La fecha de finalización no puede ser anterior a hoy." });
        }

        // Si la fecha de fin es anterior a la de inicio
        if (fechaFin < fechaInicio) {
            return res.status(400).json({
                msg: "La fecha de finalización no puede ser anterior a la fecha de inicio.",
            });
        }

        // 3️⃣ Actualizar el reto
        const updatedReto = await pool.query(
            `
        UPDATE retos
        SET titulo = $1,
            descripcion = $2,
            fecha_inicio = $3,
            fecha_fin = $4
        WHERE id_reto = $5
        RETURNING *;
        `,
            [titulo, descripcion, fecha_inicio, fecha_fin, retoId]
        );

        res.json({
            msg: "Reto actualizado correctamente.",
            reto: updatedReto.rows[0],
        });
    } catch (error) {
        console.error("Error al actualizar el reto:", error);
        res.status(500).json({ msg: "Error del servidor" });
    }
};

// Obtener todos los participantes de un reto
exports.getParticipantsByReto = async (req, res) => {
    try {
        const { idReto } = req.params;
        const retoId = parseInt(idReto);

        if (isNaN(retoId)) {
            return res.status(400).json({ msg: "ID de reto inválido" });
        }

        const participantesRes = await pool.query(
            `
        SELECT 
          u.nombre, 
          u.username,
          u.id_usuario
        FROM usuarios_retos ur
        JOIN usuarios u ON ur.id_usuario = u.id_usuario
        WHERE ur.id_reto = $1
        ORDER BY u.nombre ASC;
        `,
            [retoId]
        );

        if (participantesRes.rows.length === 0) {
            return res.status(404).json({ msg: "No hay participantes en este reto" });
        }

        res.json({ participantes: participantesRes.rows });
    } catch (error) {
        console.error("Error al obtener los participantes del reto:", error);
        res.status(500).json({ msg: "Error del servidor" });
    }
};

