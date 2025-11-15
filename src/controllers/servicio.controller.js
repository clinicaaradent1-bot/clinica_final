const db = require('../config/db');

// Obtener todos los servicios
const getServicios = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM servicios WHERE estado=1 ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error('Error al obtener servicios:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener servicios' });
  }
};

// Obtener servicio por ID
const getServicioById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM servicios WHERE id=? AND estado=1', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ mensaje: 'Servicio no encontrado' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error al obtener servicio:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener servicio' });
  }
};

// Crear servicio
const createServicio = async (req, res) => {
  try {
    const { nombre, descripcion, precio } = req.body;

    if (!nombre || !precio) {
      return res.status(400).json({ mensaje: 'Nombre y precio son obligatorios' });
    }

    // 🔹 Insertar nuevo servicio
    const [result] = await db.query(
      'INSERT INTO servicios (nombre, descripcion, precio, estado) VALUES (?, ?, ?, 1)',
      [nombre, descripcion || null, precio]
    );

    // 🔹 Consultar el registro recién insertado para obtener la fecha_creacion
    const [rows] = await db.query(
      'SELECT id, nombre, descripcion, precio, estado, fecha_creacion FROM servicios WHERE id = ?',
      [result.insertId]
    );

    // 🔹 Enviar el JSON con todos los datos, incluyendo la fecha
    res.status(201).json(rows[0]);

  } catch (err) {
    console.error('Error al crear servicio:', err.message);
    res.status(500).json({ mensaje: 'Error al crear servicio' });
  }
};


// Actualizar servicio
const updateServicio = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio } = req.body;

    const [result] = await db.query(
      'UPDATE servicios SET nombre=?, descripcion=?, precio=? WHERE id=? AND estado=1',
      [nombre, descripcion, precio, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Servicio no encontrado o inactivo' });
    }

    res.json({ mensaje: 'Servicio actualizado con éxito' });
  } catch (err) {
    console.error('Error al actualizar servicio:', err.message);
    res.status(500).json({ mensaje: 'Error al actualizar servicio' });
  }
};

// Eliminar servicio (soft delete)
const deleteServicio = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('UPDATE servicios SET estado=0 WHERE id=?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Servicio no encontrado' });
    }

    res.json({ mensaje: 'Servicio eliminado (inactivado)' });
  } catch (err) {
    console.error('Error al eliminar servicio:', err.message);
    res.status(500).json({ mensaje: 'Error al eliminar servicio' });
  }
};

module.exports = {
  getServicios,
  getServicioById,
  createServicio,
  updateServicio,
  deleteServicio
};
