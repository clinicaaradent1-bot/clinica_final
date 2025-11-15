const db = require('../config/db');

// Crear rol
const createRol = async (req, res) => {
  try {
    const { nombre } = req.body;

    if (!nombre) {
      return res.status(400).json({ mensaje: 'El nombre del rol es obligatorio' });
    }

    const [result] = await db.query(
      'INSERT INTO roles (nombre) VALUES (?)',
      [nombre]
    );

    res.status(201).json({ id: result.insertId, nombre });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ mensaje: 'Ese rol ya existe' });
    }
    console.error('Error al crear rol:', err.message);
    res.status(500).json({ mensaje: 'Error al crear rol' });
  }
};

// Listar roles
const getRoles = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM roles');
    res.json(rows);
  } catch (err) {
    console.error('Error al obtener roles:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener roles' });
  }
};

// Obtener rol por ID
const getRolById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM roles WHERE id=?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ mensaje: 'Rol no encontrado' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error al obtener rol:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener rol' });
  }
};

// Actualizar rol
const updateRol = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;

    if (!nombre) {
      return res.status(400).json({ mensaje: 'El nombre del rol es obligatorio' });
    }

    const [result] = await db.query(
      'UPDATE roles SET nombre=? WHERE id=?',
      [nombre, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Rol no encontrado' });
    }

    res.json({ mensaje: 'Rol actualizado con éxito' });
  } catch (err) {
    console.error('Error al actualizar rol:', err.message);
    res.status(500).json({ mensaje: 'Error al actualizar rol' });
  }
};

// Eliminar rol
const deleteRol = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM roles WHERE id=?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Rol no encontrado' });
    }

    res.json({ mensaje: 'Rol eliminado con éxito' });
  } catch (err) {
    console.error('Error al eliminar rol:', err.message);
    res.status(500).json({ mensaje: 'Error al eliminar rol' });
  }
};

module.exports = {
  createRol,
  getRoles,
  getRolById,
  updateRol,
  deleteRol
};
