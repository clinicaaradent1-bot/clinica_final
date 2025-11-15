const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const crypto = require('crypto');

// 🔐 Función auxiliar para generar hash del token
const sha256 = (token) => crypto.createHash('sha256').update(token, 'utf8').digest('hex');

// ✅ Verificación del token + validación de blacklist
const verifyToken = async (req, res, next) => {
  try {
    const auth = req.headers.authorization || '';
    const parts = auth.split(' ');

    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({ mensaje: 'Token no provisto' });
    }

    const token = parts[1];

    // 1️⃣ Verificamos firma y validez del JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 2️⃣ Verificamos si el token está en la blacklist
    const tokenHash = sha256(token);
    const [rows] = await pool.query(
      `SELECT 1 FROM jwt_blacklist 
       WHERE token_hash = ? 
         AND expires_at > NOW() 
       LIMIT 1`,
      [tokenHash]
    );

    if (rows.length > 0) {
      return res.status(401).json({ mensaje: 'Sesión cerrada. Token inválido' });
    }

    // 3️⃣ Guardamos la info del usuario para usarla en los controladores
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
};

// ✅ Autorización por rol (sin cambios)
const requireRole = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.user?.role) return res.status(403).json({ mensaje: 'Sin permisos' });
    if (!rolesPermitidos.includes(req.user.role)) {
      return res.status(403).json({ mensaje: 'Rol no autorizado' });
    }
    next();
  };
};

module.exports = { verifyToken, requireRole };
