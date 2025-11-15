const db = require('../config/db');

// Obtener todos los responsables
const getResponsables = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM responsables ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error('Error al obtener responsables:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener responsables' });
  }
};

// Obtener responsable por ID
const getResponsableById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM responsables WHERE id=?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ mensaje: 'Responsable no encontrado' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error al obtener responsable:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener responsable' });
  }
};

// Crear responsable
const createResponsable = async (req, res) => {
  try {
    const { nombre_completo, dpi, telefono, email, direccion, parentesco } = req.body;

    if (!nombre_completo || !dpi || !parentesco) {
      return res.status(400).json({ mensaje: 'Nombre, DPI y parentesco son obligatorios' });
    }

    const [result] = await db.query(
      `INSERT INTO responsables (nombre_completo, dpi, telefono, email, direccion, parentesco) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nombre_completo, dpi, telefono || null, email || null, direccion || null, parentesco]
    );

    res.status(201).json({
      id: result.insertId,
      nombre_completo,
      dpi,
      telefono,
      email,
      direccion,
      parentesco
    });
  } catch (err) {
    console.error('Error al crear responsable:', err.message);
    res.status(500).json({ mensaje: 'Error al crear responsable' });
  }
};

// Actualizar responsable
const updateResponsable = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_completo, dpi, telefono, email, direccion, parentesco } = req.body;

    const [result] = await db.query(
      `UPDATE responsables 
       SET nombre_completo=?, dpi=?, telefono=?, email=?, direccion=?, parentesco=?
       WHERE id=?`,
      [nombre_completo, dpi, telefono, email, direccion, parentesco, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Responsable no encontrado' });
    }

    res.json({ mensaje: 'Responsable actualizado con éxito' });
  } catch (err) {
    console.error('Error al actualizar responsable:', err.message);
    res.status(500).json({ mensaje: 'Error al actualizar responsable' });
  }
};

// Eliminar responsable (soft delete NO aplica aquí, pero lo puedes adaptar)
const deleteResponsable = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM responsables WHERE id=?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Responsable no encontrado' });
    }

    res.json({ mensaje: 'Responsable eliminado con éxito' });
  } catch (err) {
    console.error('Error al eliminar responsable:', err.message);
    res.status(500).json({ mensaje: 'Error al eliminar responsable' });
  }
};

module.exports = {
  getResponsables,
  getResponsableById,
  createResponsable,
  updateResponsable,
  deleteResponsable
};
