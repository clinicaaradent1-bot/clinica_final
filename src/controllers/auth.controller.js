const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const crypto = require('crypto');

// 🔐 Función auxiliar para hash del token
const sha256 = (token) => crypto.createHash('sha256').update(token, 'utf8').digest('hex');

// ===============================
// 🔑 LOGIN
// ===============================
const login = async (req, res) => {
  try {
    const { nombre_usuario, password } = req.body;

    if (!nombre_usuario || !password) {
      return res.status(400).json({ mensaje: 'Faltan credenciales' });
    }

    // Buscar usuario
    const [rows] = await db.query(
      `SELECT u.id, u.nombre_usuario, u.password, u.activo, r.nombre AS rol
       FROM usuarios u
       JOIN roles r ON r.id = u.rol_id
       WHERE u.nombre_usuario = ?
       LIMIT 1`,
      [nombre_usuario]
    );

    if (rows.length === 0) {
      return res.status(401).json({ mensaje: 'Usuario o contraseña inválidos' });
    }

    const user = rows[0];

    if (!user.activo) {
      return res.status(403).json({ mensaje: 'Usuario inactivo' });
    }

    // Validar contraseña
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ mensaje: 'Usuario o contraseña inválidos' });
    }

    // Crear token JWT
    const payload = { uid: user.id, role: user.rol, username: user.nombre_usuario };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d'
    });

    // 🔹 Obtener info adicional para registrar sesión
    const decoded = jwt.decode(token);
    const expiresAt = new Date(decoded.exp * 1000);
    const tokenHash = sha256(token);
    const userAgent = req.headers['user-agent'] || 'Desconocido';
    const ip = req.ip || req.connection.remoteAddress;

    // 🔹 Registrar sesión
    await db.query(
      `INSERT INTO jwt_sessions (user_id, token_hash, expires_at, ip, user_agent)
       VALUES (?, ?, ?, ?, ?)`,
      [user.id, tokenHash, expiresAt, ip, userAgent]
    );

    // 🔹 Responder al cliente
    res.json({
      mensaje: 'Inicio de sesión exitoso',
      token,
      usuario: { id: user.id, nombre_usuario: user.nombre_usuario, rol: user.rol },
      expira_en: process.env.JWT_EXPIRES_IN || '1d'
    });

  } catch (err) {
    console.error('Error en login:', err.message);
    res.status(500).json({ mensaje: 'Error interno' });
  }
};

// ===============================
// 🙋‍♂️ PERFIL (usuario logueado)
// ===============================
const me = async (req, res) => {
  res.json({ usuario: req.user });
};

// ===============================
// 🚪 LOGOUT (cerrar sesión)
// ===============================
const logout = async (req, res) => {
  try {
    const auth = req.headers.authorization || '';
    const parts = auth.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(400).json({ mensaje: 'Token no provisto' });
    }

    const token = parts[1];
    const decoded = jwt.decode(token);

    if (!decoded || !decoded.exp) {
      return res.status(400).json({ mensaje: 'Token inválido' });
    }

    const expiresAt = new Date(decoded.exp * 1000);
    const tokenHash = sha256(token);

    await db.query(
      `INSERT INTO jwt_blacklist (token_hash, expires_at)
       VALUES (?, ?)`,
      [tokenHash, expiresAt]
    );

    res.json({ mensaje: 'Sesión cerrada correctamente' });
  } catch (error) {
    console.error('Error en logout:', error.message);
    res.status(500).json({ mensaje: 'Error al cerrar sesión' });
  }
};

module.exports = { login, me, logout };
