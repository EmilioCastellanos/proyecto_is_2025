const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

// Helper para crear token
const createToken = (user) => {
    return jwt.sign(
        { id: user.id_usuario, correo: user.correo, name: user.nombre },
        process.env.JWT_SECRET,
        { expiresIn: '2h' }
    );
};

// --- LOGIN ---
exports.login = async (req, res) => {
    body('correo').isEmail();
    body('pass').exists();
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { correo, pass } = req.body;
    try {
        const user = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
        if (user.rows.length === 0) return res.status(400).json({ msg: 'Usuario no encontrado' });

        const validPass = await bcrypt.compare(pass, user.rows[0].pass);
        if (!validPass) return res.status(400).json({ msg: 'Contraseña incorrecta' });

        const token = createToken(user.rows[0]);
        res.cookie('token', token, { httpOnly: false, secure: false, sameSite: 'strict' });
        res.json({ msg: 'Login exitoso', user: { nombre: user.rows[0].nombre } });

    } catch (err) {
        console.error(err);
        res.status(500).send('Error del servidor');
    }
};

// --- REGISTER ---
exports.register = async (req, res) => {
    body('correo').isEmail();
    body('pass').isLength({ min: 6 });

    //ver si el request tiene errores
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { nombre, correo, pass, username } = req.body;
    try {
        const userExist = await pool.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
        if (userExist.rows.length > 0) return res.status(400).json({ msg: 'Correo ya registrado' });

        const salt = await bcrypt.genSalt(10);
        const hashedPass = await bcrypt.hash(pass, salt);

        const newUser = await pool.query(
            'INSERT INTO usuarios (nombre, correo, pass, username) VALUES ($1, $2, $3, $4) RETURNING *',
            [nombre, correo, hashedPass, username]
        );

        // Crear token y setearlo en cookie
        const token = createToken(newUser.rows[0]);
        res.cookie('token', token, { httpOnly: false, secure: false, sameSite: 'strict' });
        res.status(201).json({ msg: 'Usuario registrado', user: { id: newUser.rows[0].id_usuario, nombre: newUser.rows[0].nombre } });

    } catch (err) {
        console.error(err);
        ; res.status(500).send('Error del servidor');
        ;
    }
};

// --- ME ---
exports.me = async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ msg: "No autorizado" });
        }

        // Verificar token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Buscar al usuario en la DB (por si acaso querés info actualizada)
        const user = await pool.query(
            "SELECT id_usuario, nombre, correo, racha_actual, puntos_totales FROM usuarios WHERE id_usuario = $1",
            [decoded.id]
        );

        if (user.rows.length === 0) {
            return res.status(404).json({ msg: "Usuario no encontrado" });
        }

        res.json({ user: user.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(401).json({ msg: "Token inválido o expirado" });
    }
};

// --- UPDATE USER ---
exports.updateUser = async (req, res) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({ msg: "No autorizado" });
        }

        // Verificar token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const { nombre, correo, pass } = req.body;

        // Validaciones
        if (!nombre || !correo) {
            return res.status(400).json({ msg: 'Nombre y correo son requeridos' });
        }

        if (!/\S+@\S+\.\S+/.test(correo)) {
            return res.status(400).json({ msg: 'El correo no es válido' });
        }

        // Verificar si el correo ya existe en otro usuario
        const existingUser = await pool.query(
            'SELECT id_usuario FROM usuarios WHERE correo = $1 AND id_usuario != $2',
            [correo, decoded.id]
        );

        if (existingUser.rows.length > 0) {
            return res.status(400).json({ msg: 'El correo ya está en uso por otro usuario' });
        }

        let updateQuery = 'UPDATE usuarios SET nombre = $1, correo = $2';
        let queryParams = [nombre, correo];
        let paramIndex = 3;

        // Si se proporciona una nueva contraseña, hashearla y actualizarla
        if (pass && pass.trim() !== '') {
            if (pass.length < 6) {
                return res.status(400).json({ msg: 'La contraseña debe tener al menos 6 caracteres' });
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPass = await bcrypt.hash(pass, salt);

            updateQuery += `, pass = $${paramIndex}`;
            queryParams.push(hashedPass);
            paramIndex++;
        }

        updateQuery += ` WHERE id_usuario = $${paramIndex} RETURNING id_usuario, nombre, correo, racha_actual, puntos_totales`;
        queryParams.push(decoded.id);

        const result = await pool.query(updateQuery, queryParams);

        if (result.rows.length === 0) {
            return res.status(404).json({ msg: 'Usuario no encontrado' });
        }

        // Crear nuevo token con los datos actualizados
        const newToken = createToken(result.rows[0]);
        res.cookie('token', newToken, { httpOnly: false, secure: false, sameSite: 'strict' });

        res.json({
            msg: 'Usuario actualizado exitosamente',
            user: result.rows[0]
        });

    } catch (err) {
        console.error(err);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ msg: 'Token inválido' });
        }
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

// --- LOGOUT ---
exports.logout = async (req, res) => {
    try {
        // Limpiar la cookie del token
        res.clearCookie('token', { httpOnly: false, secure: false, sameSite: 'strict' });
        res.json({ msg: 'Logout exitoso' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ msg: 'Error del servidor' });
    }
};

exports.checkUsername = async (req, res) => {
    try {
      const { username } = req.params;
  
      // Validar que venga el username
      if (!username || username.trim() === "") {
        return res.status(400).json({ msg: "El nombre de usuario es requerido." });
      }
  
      // Buscar si el username ya existe
      const result = await pool.query(
        `SELECT COUNT(*) AS count FROM usuarios WHERE username = $1`,
        [username]
      );
  
      const exists = parseInt(result.rows[0].count, 10) > 0;
  
      // Responder con el estado de disponibilidad
      res.json({ available: !exists });
    } catch (error) {
      console.error("Error al verificar username:", error);
      res.status(500).json({ msg: "Error del servidor." });
    }
  };
  