const db = require('../config/db');

// 🔹 Obtener todos los pacientes (con datos del responsable si aplica)
const getPacientes = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, 
             r.nombre_completo AS responsable_nombre, 
             r.telefono AS responsable_telefono, 
             r.parentesco AS responsable_parentesco
      FROM pacientes p
      LEFT JOIN responsables r ON p.responsable_id = r.id
      WHERE p.estado=1
      ORDER BY p.id DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error('Error al obtener pacientes:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener pacientes' });
  }
};

// NUEVO: Obtener un paciente con sus recibos y pagos
const getPacienteRecibosPagos = async (req, res) => {
  try {
    const { id } = req.params;

    // 1) Datos básicos del paciente
    const [pacRows] = await db.query(
      `SELECT id, nombre_completo
       FROM pacientes
       WHERE id=? AND estado=1`,
      [id]
    );

    if (pacRows.length === 0) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    }

    const paciente = pacRows[0];

    // 2) Recibos del paciente
    const [recibos] = await db.query(
      `SELECT
         r.id,
         r.cita_id,
         r.subtotal,
         r.descuento,
         r.total,
         r.saldo,
         r.estado,
         r.fecha_emision,
         r.notas
       FROM recibos r
       WHERE r.paciente_id = ?
       ORDER BY r.fecha_emision DESC`,
      [id]
    );

    // Si no tiene recibos, devolvemos solo el paciente y totales en 0
    if (recibos.length === 0) {
      return res.json({
        paciente,
        total_recibos: 0,
        total_pagado: 0,
        total_saldo: 0,
        recibos: []
      });
    }

    const reciboIds = recibos.map(r => r.id);

    // 3) Pagos de esos recibos
    const [pagos] = await db.query(
      `SELECT
         p.id,
         p.recibo_id,
         p.metodo,
         p.monto,
         p.referencia,
         p.notas,
         DATE_FORMAT(p.fecha_pago, '%Y-%m-%d %H:%i') AS fecha_pago
       FROM pagos p
       WHERE p.recibo_id IN (?)
       ORDER BY p.fecha_pago DESC`,
      [reciboIds]
    );

    // 4) Agrupar pagos por recibo
    const pagosPorRecibo = {};
    for (const pago of pagos) {
      if (!pagosPorRecibo[pago.recibo_id]) {
        pagosPorRecibo[pago.recibo_id] = [];
      }
      pagosPorRecibo[pago.recibo_id].push(pago);
    }

    // 5) Armar estructura final de recibos con sus pagos
    const recibosConPagos = recibos.map(r => ({
      ...r,
      pagos: pagosPorRecibo[r.id] || []
    }));

    const totalSaldo = recibos.reduce((sum, r) => sum + Number(r.saldo || 0), 0);
    const totalPagado = pagos.reduce((sum, p) => sum + Number(p.monto || 0), 0);

    res.json({
      paciente,
      total_recibos: recibos.length,
      total_pagado: totalPagado,
      total_saldo: totalSaldo,
      recibos: recibosConPagos
    });
  } catch (err) {
    console.error('Error en getPacienteRecibosPagos:', err.message);
    res.status(500).json({
      mensaje: 'Error al obtener recibos y pagos del paciente',
      error: err.message
    });
  }
};


// 🔹 Obtener paciente por ID
const getPacienteById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(`
      SELECT p.*, 
             r.nombre_completo AS responsable_nombre, 
             r.telefono AS responsable_telefono, 
             r.parentesco AS responsable_parentesco
      FROM pacientes p
      LEFT JOIN responsables r ON p.responsable_id = r.id
      WHERE p.id=? AND p.estado=1
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error('Error al obtener paciente:', err.message);
    res.status(500).json({ mensaje: 'Error al obtener paciente' });
  }
};

// 🔹 Crear paciente
const createPaciente = async (req, res) => {
  try {
    const {
      nombre_completo,
      dpi,
      fecha_nacimiento,
      sexo,
      tipo_sangre,
      alergias,
      enfermedades,
      observaciones_clinicas,
      telefono,
      email,
      direccion,
      responsable_id
    } = req.body;

    // Validación básica
    if (!nombre_completo || !fecha_nacimiento) {
      return res.status(400).json({ mensaje: 'Nombre y fecha de nacimiento son obligatorios' });
    }

    // Calcular edad
    const nacimiento = new Date(fecha_nacimiento);
    const edad = new Date().getFullYear() - nacimiento.getFullYear();
    const es_menor = edad < 18 ? 1 : 0;

    // Validación de DPI solo para adultos
    if (es_menor === 0 && !dpi) {
      return res.status(400).json({ mensaje: 'El DPI es obligatorio para pacientes adultos' });
    }

    // Validación de responsable solo para menores
    if (es_menor === 1 && !responsable_id) {
      return res.status(400).json({ mensaje: 'Un paciente menor de edad debe tener responsable_id' });
    }

    const [result] = await db.query(
      `INSERT INTO pacientes 
       (nombre_completo, dpi, fecha_nacimiento, sexo, tipo_sangre, alergias, enfermedades, observaciones_clinicas, telefono, email, direccion, saldo_pendiente, estado, es_menor, responsable_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.00, 1, ?, ?)`,
      [
        nombre_completo,
        dpi || null,
        fecha_nacimiento,
        sexo || null,
        tipo_sangre || null,
        alergias || null,
        enfermedades || null,
        observaciones_clinicas || null,
        telefono || null,
        email || null,
        direccion || null,
        es_menor,
        responsable_id || null
      ]
    );

    res.status(201).json({
      id: result.insertId,
      nombre_completo,
      dpi,
      fecha_nacimiento,
      sexo,
      tipo_sangre,
      alergias,
      enfermedades,
      observaciones_clinicas,
      telefono,
      email,
      direccion,
      es_menor,
      responsable_id
    });
  } catch (err) {
    console.error('Error al crear paciente:', err.message);
    res.status(500).json({ mensaje: 'Error al crear paciente' });
  }
};

// 🔹 Actualizar paciente
const updatePaciente = async (req, res) => {
  try {
    const { id } = req.params;

    const allowed = [
      'nombre_completo', 'dpi', 'fecha_nacimiento', 'sexo', 'tipo_sangre',
      'alergias', 'enfermedades', 'observaciones_clinicas',
      'telefono', 'email', 'direccion', 'responsable_id'
    ];

    const entries = Object.entries(req.body)
      .filter(([k, v]) => allowed.includes(k) && v !== undefined);

    if (entries.length === 0) {
      return res.status(400).json({ mensaje: 'No se enviaron campos válidos para actualizar' });
    }

    const setClause = entries.map(([k]) => `${k}=?`).join(', ');
    const values = entries.map(([, v]) => v);

    const [result] = await db.query(
      `UPDATE pacientes SET ${setClause} WHERE id=? AND estado=1`,
      [...values, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado o inactivo' });
    }

    res.json({ mensaje: 'Paciente actualizado con éxito' });
  } catch (err) {
    console.error('Error al actualizar paciente:', err.message);
    res.status(500).json({ mensaje: 'Error al actualizar paciente' });
  }
};

// 🔹 Eliminar paciente (soft delete)
const deletePaciente = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('UPDATE pacientes SET estado=0 WHERE id=?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Paciente no encontrado' });
    }

    res.json({ mensaje: 'Paciente eliminado (inactivado)' });
  } catch (err) {
    console.error('Error al eliminar paciente:', err.message);
    res.status(500).json({ mensaje: 'Error al eliminar paciente' });
  }
};

module.exports = {
  getPacientes,
  getPacienteById,
  createPaciente,
  updatePaciente,
  deletePaciente,
  getPacienteRecibosPagos
};
