const pool = require('../config/db');

// ✅ Registrar nuevo pago
exports.createPago = async (req, res) => {
  try {
    const { recibo_id, metodo, monto, referencia, notas } = req.body;

    // Validaciones básicas
    if (!recibo_id || !metodo || !monto)
      return res.status(400).json({ message: 'recibo_id, metodo y monto son obligatorios' });

    // Validar que el recibo exista
    const [reciboRows] = await pool.query('SELECT id, saldo, estado FROM recibos WHERE id = ?', [recibo_id]);
    if (reciboRows.length === 0)
      return res.status(404).json({ message: 'Recibo no encontrado' });

    const recibo = reciboRows[0];

    // Evitar pagos si ya está pagado
    if (recibo.estado === 'pagado')
      return res.status(400).json({ message: 'El recibo ya está totalmente pagado' });

    // Evitar que se abone más del saldo pendiente
    if (parseFloat(monto) > parseFloat(recibo.saldo))
      return res.status(400).json({ message: `El monto del pago (${monto}) supera el saldo pendiente (${recibo.saldo})` });

    // Insertar pago
    const [result] = await pool.query(
      `INSERT INTO pagos (recibo_id, metodo, monto, referencia, notas)
       VALUES (?, ?, ?, ?, ?)`,
      [recibo_id, metodo, monto, referencia || null, notas || null]
    );

    // ✅ Los triggers en BD se encargan de actualizar saldo y estado
    res.status(201).json({
      message: 'Pago registrado correctamente',
      pago_id: result.insertId,
      recibo_id
    });
  } catch (error) {
    console.error('Error en createPago:', error);
    res.status(500).json({ message: 'Error al registrar el pago', error: error.message });
  }
};

// ✅ Listar pagos de un recibo específico
exports.getPagosByRecibo = async (req, res) => {
  try {
    const { recibo_id } = req.params;

    // Verificar que el recibo exista
    const [recibo] = await pool.query('SELECT id FROM recibos WHERE id = ?', [recibo_id]);
    if (recibo.length === 0)
      return res.status(404).json({ message: 'Recibo no encontrado' });

    // Obtener todos los pagos asociados
    const [pagos] = await pool.query(
      `SELECT 
         p.id, 
         p.metodo, 
         p.monto, 
         p.referencia, 
         p.notas, 
         DATE_FORMAT(p.fecha_pago, '%Y-%m-%d %H:%i') AS fecha_pago
       FROM pagos p
       WHERE p.recibo_id = ?
       ORDER BY p.fecha_pago DESC`,
      [recibo_id]
    );

    res.json({
      recibo_id,
      total_pagos: pagos.length,
      pagos
    });
  } catch (error) {
    console.error('Error en getPagosByRecibo:', error);
    res.status(500).json({ message: 'Error al obtener los pagos', error: error.message });
  }
};

// NUEVO: Listar todos los pagos
exports.getAllPagos = async (req, res) => {
  try {
    const [pagos] = await pool.query(
      `SELECT
         p.id,
         p.recibo_id,
         p.metodo,
         p.monto,
         p.referencia,
         p.notas,
         DATE_FORMAT(p.fecha_pago, '%Y-%m-%d %H:%i') AS fecha_pago
       FROM pagos p
       ORDER BY p.fecha_pago DESC`
    );

    res.json({
      total_pagos: pagos.length,
      pagos
    });
  } catch (error) {
    console.error('Error en getAllPagos:', error);
    res.status(500).json({
      message: 'Error al obtener los pagos',
      error: error.message
    });
  }
};



// ✅ Eliminar un pago (anular abono)
exports.deletePago = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que el pago exista
    const [pagoRows] = await pool.query('SELECT id FROM pagos WHERE id = ?', [id]);
    if (pagoRows.length === 0)
      return res.status(404).json({ message: 'Pago no encontrado' });

    // Eliminar pago (el trigger ajustará el saldo del recibo)
    await pool.query('DELETE FROM pagos WHERE id = ?', [id]);

    res.json({ message: 'Pago eliminado correctamente' });
  } catch (error) {
    console.error('Error en deletePago:', error);
    res.status(500).json({ message: 'Error al eliminar el pago', error: error.message });
  }
};


