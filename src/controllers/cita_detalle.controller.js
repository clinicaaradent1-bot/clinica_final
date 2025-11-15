const pool = require('../config/db');

// ✅ Agregar uno o varios servicios a una cita existente
exports.agregarDetalles = async (req, res) => {
  const { id } = req.params; // id de la cita
  const detalles = req.body; // arreglo de servicios

  try {
    // 1️⃣ Verificar que la cita exista
    const [citaRows] = await pool.query('SELECT id, estado FROM citas WHERE id = ?', [id]);
    if (citaRows.length === 0)
      return res.status(404).json({ message: 'Cita no encontrada' });

    const cita = citaRows[0];
    if (['atendida', 'cancelada', 'no_show'].includes(cita.estado)) {
      return res
        .status(400)
        .json({ message: `No se pueden agregar servicios a una cita con estado "${cita.estado}"` });
    }

    // 2️⃣ Validar body
    if (!Array.isArray(detalles) || detalles.length === 0)
      return res.status(400).json({ message: 'Debe enviar un arreglo con los servicios a registrar' });

    // 3️⃣ Insertar cada servicio
    for (const item of detalles) {
      const { servicio_id, cantidad, precio_unitario, observacion } = item;

      if (!servicio_id || !precio_unitario)
        return res.status(400).json({ message: 'Faltan campos: servicio_id o precio_unitario' });

      const [servicio] = await pool.query('SELECT id FROM servicios WHERE id = ?', [servicio_id]);
      if (servicio.length === 0)
        return res.status(400).json({ message: `El servicio con ID ${servicio_id} no existe` });

      await pool.query(
        `INSERT INTO cita_detalle (cita_id, servicio_id, cantidad, precio_unitario, observacion)
         VALUES (?, ?, ?, ?, ?)`,
        [id, servicio_id, cantidad || 1, precio_unitario, observacion || null]
      );
    }

    // 4️⃣ Cambiar automáticamente estado de la cita a "confirmada" si estaba programada
    if (cita.estado === 'programada') {
      await pool.query('UPDATE citas SET estado = ? WHERE id = ?', ['confirmada', id]);
    }

    res.status(201).json({
      message: 'Servicios agregados correctamente y cita confirmada',
      cita_id: id
    });
  } catch (error) {
    console.error('Error al agregar detalles de cita:', error);
    res.status(500).json({ message: 'Error en el servidor', error: error.message });
  }
};


// ✅ Listar servicios asociados a una cita
exports.listarDetallesPorCita = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(
      `SELECT 
         d.id, s.nombre AS servicio, d.cantidad, d.precio_unitario,
         d.total_linea, d.observacion, d.fecha_registro
       FROM cita_detalle d
       INNER JOIN servicios s ON d.servicio_id = s.id
       WHERE d.cita_id = ?`,
      [id]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error al listar detalles:', error);
    res.status(500).json({ message: 'Error al obtener los servicios de la cita' });
  }
};


// ✏️ Actualizar un detalle específico de la cita
exports.updateDetalle = async (req, res) => {
  try {
    const { id, detalleId } = req.params;
    const { cantidad, precio_unitario, observacion } = req.body;

    // 1️⃣ Validar que la cita no esté atendida o cerrada
    const [cita] = await pool.query(`SELECT estado FROM citas WHERE id = ?`, [id]);
    if (cita.length === 0) return res.status(404).json({ message: 'Cita no encontrada' });

    if (['atendida', 'cancelada', 'no_show'].includes(cita[0].estado)) {
      return res.status(400).json({ message: 'No se pueden modificar detalles de una cita atendida o cerrada' });
    }

    // 2️⃣ Validar que el detalle exista y pertenezca a la cita
    const [rows] = await pool.query(
      `SELECT id FROM cita_detalle WHERE id = ? AND cita_id = ?`,
      [detalleId, id]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'Detalle no encontrado o no pertenece a la cita' });

    // 3️⃣ Actualizar el detalle
    await pool.query(
      `UPDATE cita_detalle 
       SET cantidad = ?, precio_unitario = ?, observacion = ?
       WHERE id = ? AND cita_id = ?`,
      [cantidad, precio_unitario, observacion || null, detalleId, id]
    );

    res.json({ message: 'Detalle de cita actualizado correctamente' });
  } catch (error) {
    console.error('Error en updateDetalle:', error);
    res.status(500).json({ message: 'Error al actualizar detalle de cita' });
  }
};

// 🗑 Eliminar un detalle específico
exports.deleteDetalle = async (req, res) => {
  try {
    const { id, detalleId } = req.params;

    // 1️⃣ Validar que la cita exista y no esté atendida o cerrada
    const [cita] = await pool.query(`SELECT estado FROM citas WHERE id = ?`, [id]);
    if (cita.length === 0) return res.status(404).json({ message: 'Cita no encontrada' });

    if (['atendida', 'cancelada', 'no_show'].includes(cita[0].estado)) {
      return res.status(400).json({ message: 'No se pueden eliminar detalles de una cita atendida o cerrada' });
    }

    // 2️⃣ Verificar que el detalle exista y pertenezca a la cita
    const [rows] = await pool.query(
      `SELECT id FROM cita_detalle WHERE id = ? AND cita_id = ?`,
      [detalleId, id]
    );
    if (rows.length === 0)
      return res.status(404).json({ message: 'Detalle no encontrado o no pertenece a la cita' });

    // 3️⃣ Eliminar solo el detalle específico
    await pool.query(`DELETE FROM cita_detalle WHERE id = ? AND cita_id = ?`, [detalleId, id]);

    res.json({ message: 'Detalle de cita eliminado correctamente' });
  } catch (error) {
    console.error('Error en deleteDetalle:', error);
    res.status(500).json({ message: 'Error al eliminar detalle de cita' });
  }
};



