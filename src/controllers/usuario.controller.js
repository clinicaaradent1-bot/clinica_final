const db = require('../config/db');
const bcrypt = require('bcrypt');

// Crear usuario
const createUsuario = async (req, res) => {
  try {
    const { nombre_usuario, password, rol_id } = req.body;

    if (!nombre_usuario || !password || !rol_id) {
      return res.status(400).json({ mensaje: 'Usuario, password y rol son obligatorios' });
    }

    // Encriptar password
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const [result] = await db.query(
      'INSERT INTO usuarios (nombre_usuario, password, rol_id) VALUES (?, ?, ?)',
      [nombre_usuario, hash, rol_id]
    );

    res.status(201).json({ 
      id: result.insertId, 
      nombre_usuario, 
      rol_id, 
      activo: 1 
    });
  } catch (err) {
    console.error('Error al crear usuario:', err.message);
    res.status(500).json({ mensaje: 'Error al crear usuario' });
  }
};

// Listar usuarios
const getUsuarios = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT u.id, u.nombre_usuario, u.activo, u.fecha_creacion, r.nombre AS rol
       FROM usuarios u
       JOIN roles r ON u.rol_id = r.id`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error al obtener usuarios:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener usuarios' });
  }
};

// Obtener usuario por ID
const getUsuarioById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(
      `SELECT u.id, u.nombre_usuario, u.activo, u.fecha_creacion, r.nombre AS rol
       FROM usuarios u
       JOIN roles r ON u.rol_id = r.id
       WHERE u.id=?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error al obtener usuario:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener usuario' });
  }
};

// Actualizar usuario (ej: cambiar rol o estado)
const updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { rol_id, activo } = req.body;

    const [result] = await db.query(
      'UPDATE usuarios SET rol_id=?, activo=? WHERE id=?',
      [rol_id, activo, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    res.json({ mensaje: 'Usuario actualizado con éxito' });
  } catch (err) {
    console.error('Error al actualizar usuario:', err.message);
    res.status(500).json({ mensaje: 'Error al actualizar usuario' });
  }
};

// Eliminar usuario (soft delete = activo=0)
const deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query(
      'UPDATE usuarios SET activo=0 WHERE id=?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }

    res.json({ mensaje: 'Usuario inactivado con éxito' });
  } catch (err) {
    console.error('Error al eliminar usuario:', err.message);
    res.status(500).json({ mensaje: 'Error al eliminar usuario' });
  }
};

module.exports = {
  createUsuario,
  getUsuarios,
  getUsuarioById,
  updateUsuario,
  deleteUsuario
};
