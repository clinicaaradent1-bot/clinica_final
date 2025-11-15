const pool = require('../config/db');

//  Obtener todas las citas
exports.getCitas = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.id, c.paciente_id, p.nombre_completo AS paciente,
             c.responsable_id, r.nombre_completo AS responsable,
             c.servicio_id, s.nombre AS servicio,
             c.fecha_hora, c.estado, c.notas
      FROM citas c
      INNER JOIN pacientes p ON c.paciente_id = p.id
      LEFT JOIN responsables r ON c.responsable_id = r.id
      LEFT JOIN servicios s ON c.servicio_id = s.id
      ORDER BY c.fecha_hora DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener citas' });
  }
};

//  Obtener cita por ID
exports.getCitaById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.query(
      `SELECT c.*, p.nombre_completo AS paciente, r.nombre_completo AS responsable
       FROM citas c
       INNER JOIN pacientes p ON c.paciente_id = p.id
       LEFT JOIN responsables r ON c.responsable_id = r.id
       WHERE c.id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Cita no encontrada' });
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener la cita' });
  }
};

// NUEVO: Obtener cita junto con su recibo (si existe)
exports.getCitaConRecibo = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT
         c.id AS cita_id,
         c.paciente_id AS cita_paciente_id,
         c.responsable_id AS cita_responsable_id,
         c.servicio_id AS cita_servicio_id,
         c.fecha_hora,
         c.estado AS estado_cita,
         c.notas AS notas_cita,
         p.nombre_completo AS paciente,
         resp.nombre_completo AS responsable,
         r.id AS recibo_id,
         r.subtotal,
         r.descuento,
         r.total,
         r.saldo,
         r.estado AS estado_recibo,
         r.fecha_emision,
         r.notas AS notas_recibo
       FROM citas c
       INNER JOIN pacientes p ON c.paciente_id = p.id
       LEFT JOIN responsables resp ON c.responsable_id = resp.id
       LEFT JOIN recibos r ON r.cita_id = c.id
       WHERE c.id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Cita no encontrada' });
    }

    const row = rows[0];

    const cita = {
      id: row.cita_id,
      paciente_id: row.cita_paciente_id,
      responsable_id: row.cita_responsable_id,
      servicio_id: row.cita_servicio_id,
      fecha_hora: row.fecha_hora,
      estado: row.estado_cita,
      notas: row.notas_cita,
      paciente: row.paciente,
      responsable: row.responsable
    };

    let recibo = null;
    if (row.recibo_id) {
      recibo = {
        id: row.recibo_id,
        subtotal: row.subtotal,
        descuento: row.descuento,
        total: row.total,
        saldo: row.saldo,
        estado: row.estado_recibo,
        fecha_emision: row.fecha_emision,
        notas: row.notas_recibo
      };
    }

    res.json({
      cita,
      recibo
    });
  } catch (error) {
    console.error('getCitaConRecibo:', error);
    res.status(500).json({ message: 'Error al obtener la cita con su recibo', error: error.message });
  }
};



// Crear nueva cita (con detección automática de responsable)
exports.createCita = async (req, res) => {
  try {
    const { paciente_id, servicio_id, fecha_hora, estado, notas } = req.body;

    if (!paciente_id || !fecha_hora)
      return res.status(400).json({ message: 'paciente_id y fecha_hora son obligatorios' });

    //  Obtener datos del paciente (fecha de nacimiento y responsable asignado)
    const [paciente] = await pool.query(
      'SELECT id, fecha_nacimiento, responsable_id FROM pacientes WHERE id = ?',
      [paciente_id]
    );

    if (paciente.length === 0)
      return res.status(400).json({ message: 'Paciente no válido' });

    const { fecha_nacimiento, responsable_id: responsableAsignado } = paciente[0];
    let responsableFinal = null;

    //  Calcular edad si tiene fecha_nacimiento
    if (fecha_nacimiento) {
      const hoy = new Date();
      const nacimiento = new Date(fecha_nacimiento);
      let edad = hoy.getFullYear() - nacimiento.getFullYear();
      const m = hoy.getMonth() - nacimiento.getMonth();
      if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) edad--;

      //  Si es menor de edad
      if (edad < 18) {
        if (!responsableAsignado) {
          return res.status(400).json({
            message: 'El paciente es menor de edad y no tiene responsable asignado en su ficha',
          });
        }
        responsableFinal = responsableAsignado;
      }
    }

    //  Validar servicio si viene (campo opcional)
    if (servicio_id) {
      const [servicio] = await pool.query('SELECT id FROM servicios WHERE id = ?', [servicio_id]);
      if (servicio.length === 0)
        return res.status(400).json({ message: 'Servicio no válido' });
    }

    //  Insertar cita
    const [result] = await pool.query(
      `INSERT INTO citas (paciente_id, responsable_id, servicio_id, fecha_hora, estado, notas)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        paciente_id,
        responsableFinal || null,
        servicio_id || null,
        fecha_hora,
        estado || 'programada',
        notas || null,
      ]
    );

    res.status(201).json({
      message: 'Cita creada correctamente',
      id: result.insertId,
      responsable_usado: responsableFinal || null,
    });
  } catch (error) {
    console.error('createCita:', error);
    res.status(500).json({ message: 'Error al crear la cita' });
  }
};

//  Actualizar cita
exports.updateCita = async (req, res) => {
  try {
    const { id } = req.params;
    const { responsable_id, servicio_id, fecha_hora, notas } = req.body;

    const [result] = await pool.query(
      `UPDATE citas SET responsable_id = ?, servicio_id = ?, fecha_hora = ?, notas = ? WHERE id = ?`,
      [responsable_id || null, servicio_id || null, fecha_hora || null, notas || null, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Cita no encontrada' });
    res.json({ message: 'Cita actualizada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al actualizar la cita' });
  }
};

// ✅ Actualizar estado y generar recibo automáticamente al marcar "atendida"
exports.updateEstado = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  try {
    if (!estado)
      return res.status(400).json({ message: 'Debe indicar el nuevo estado' });

    // 1️⃣ Verificar que la cita exista
    const [citaRows] = await pool.query(
      'SELECT id, paciente_id, responsable_id, estado FROM citas WHERE id = ?',
      [id]
    );
    if (citaRows.length === 0)
      return res.status(404).json({ message: 'Cita no encontrada' });

    const cita = citaRows[0];

    // 2️⃣ Evitar cambios si ya está cerrada
    if (['cancelada', 'no_show'].includes(cita.estado))
      return res.status(400).json({ message: 'No se puede modificar una cita cancelada o no_show' });

    // 3️⃣ Si el nuevo estado es "atendida", validar primero los servicios antes de cambiar el estado
    if (estado === 'atendida') {
      const [detalles] = await pool.query(
        `SELECT 
           servicio_id, 
           cantidad, 
           precio_unitario, 
           total_linea, 
           IFNULL(observacion, '') AS observacion
         FROM cita_detalle 
         WHERE cita_id = ?`,
        [id]
      );

      if (detalles.length === 0) {
        return res.status(400).json({
          message: 'No se puede marcar la cita como atendida: no tiene servicios registrados'
        });
      }

      // ✅ Cambiar estado a atendida y generar recibo
      await pool.query('UPDATE citas SET estado = ? WHERE id = ?', [estado, id]);

      const subtotal = detalles.reduce((sum, d) => sum + parseFloat(d.total_linea), 0);

      const [recibo] = await pool.query(
        `INSERT INTO recibos (cita_id, paciente_id, responsable_id, subtotal, descuento,saldo)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, cita.paciente_id, cita.responsable_id || null, subtotal, 0,subtotal]
      );

      const reciboId = recibo.insertId;

      for (const d of detalles) {
        await pool.query(
          `INSERT INTO recibo_detalle (recibo_id, servicio_id, descripcion, cantidad, precio_unitario)
           VALUES (?, ?, ?, ?, ?)`,
          [reciboId, d.servicio_id, d.observacion || null, d.cantidad, d.precio_unitario]
        );
      }

      return res.status(200).json({
        message: 'Cita marcada como atendida y recibo generado',
        recibo_id: reciboId,
        total_generado: subtotal
      });
    }

    // 4️⃣ Si no era "atendida", solo confirmar cambio
    await pool.query('UPDATE citas SET estado = ? WHERE id = ?', [estado, id]);
    res.status(200).json({ message: `Estado de cita actualizado a "${estado}"` });
  } catch (error) {
    console.error('Error en updateEstado:', error);
    res.status(500).json({ message: 'Error al actualizar el estado de la cita', error: error.message });
  }
};

//  Eliminar cita
exports.deleteCita = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM citas WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Cita no encontrada' });
    res.json({ message: 'Cita eliminada correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al eliminar la cita' });
  }
};
