const pool = require('../config/db');



// 📋 Obtener todos los recibos
exports.getRecibos = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        r.id, 
        r.cita_id,
        p.nombre_completo AS paciente,
        r.subtotal,
        r.descuento,
        r.total,
        r.saldo,
        r.estado,
        r.fecha_emision,
        r.notas
      FROM recibos r
      INNER JOIN pacientes p ON r.paciente_id = p.id
      ORDER BY r.fecha_emision DESC
    `);

    res.json(rows);
  } catch (error) {
    console.error('Error al obtener recibos:', error);
    res.status(500).json({ message: 'Error al obtener recibos' });
  }
};


// ✅ Obtener recibo completo (encabezado + detalle)
exports.getReciboById = async (req, res) => {
  const { id } = req.params;
  try {
    // 1️⃣ Obtener encabezado del recibo
    const [encabezadoRows] = await pool.query(
      `SELECT 
          r.id,
          r.cita_id,
          r.paciente_id,
          p.nombre_completo AS paciente,
          r.responsable_id,
          resp.nombre_completo AS responsable,
          r.subtotal,
          r.descuento,
          r.total,
          r.estado,
          r.fecha_emision,
          r.notas
       FROM recibos r
       INNER JOIN pacientes p ON r.paciente_id = p.id
       LEFT JOIN responsables resp ON r.responsable_id = resp.id
       WHERE r.id = ?`,
      [id]
    );

    if (encabezadoRows.length === 0)
      return res.status(404).json({ message: 'Recibo no encontrado' });

    const recibo = encabezadoRows[0];

    // 2️⃣ Obtener detalle del recibo
    const [detalles] = await pool.query(
      `SELECT 
          d.id,
          s.nombre AS servicio,
          d.cantidad,
          d.precio_unitario,
          d.total_linea
       FROM recibo_detalle d
       INNER JOIN servicios s ON d.servicio_id = s.id
       WHERE d.recibo_id = ?`,
      [id]
    );

    // 3️⃣ Respuesta consolidada
    res.json({
      ...recibo,
      detalle: detalles
    });
  } catch (error) {
    console.error('Error al obtener el recibo:', error);
    res.status(500).json({ message: 'Error al obtener el recibo', error: error.message });
  }
};
// parte para poder buscar un recibo y agregarle una nota ya que el recibo se genera en automatico

// ✅ Actualizar nota del recibo
exports.updateNotaRecibo = async (req, res) => {
  const { id } = req.params;
  const { notas } = req.body;

  try {
    if (!notas || notas.trim() === '')
      return res.status(400).json({ message: 'Debe ingresar una nota válida' });

    const [result] = await pool.query(
      'UPDATE recibos SET notas = ? WHERE id = ?',
      [notas.trim(), id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Recibo no encontrado' });

    res.json({ message: 'Nota del recibo actualizada correctamente' });
  } catch (error) {
    console.error('Error al actualizar nota del recibo:', error);
    res.status(500).json({ message: 'Error al actualizar nota', error: error.message });
  }
};

// ✅ Actualizar descuento de un recibo
exports.updateDescuento = async (req, res) => {
  const { id } = req.params;
  const { descuento } = req.body;

  try {
    // Validar entrada
    if (descuento === undefined || isNaN(descuento) || descuento < 0)
      return res.status(400).json({ message: 'Debe ingresar un valor de descuento válido (número mayor o igual a 0)' });

    // Verificar que el recibo exista
    const [reciboRows] = await pool.query('SELECT id, subtotal, estado FROM recibos WHERE id = ?', [id]);
    if (reciboRows.length === 0)
      return res.status(404).json({ message: 'Recibo no encontrado' });

    const recibo = reciboRows[0];

    // Evitar cambios si el recibo ya está pagado o anulado
    if (['pagado', 'anulado'].includes(recibo.estado))
      return res.status(400).json({ message: 'No se puede modificar el descuento de un recibo pagado o anulado' });

    // Calcular nuevo total y saldo
    const nuevoTotal = parseFloat(recibo.subtotal) - parseFloat(descuento);
    const nuevoSaldo = nuevoTotal; // al cambiar descuento, reinicia el saldo base (antes de pagos)

    // Actualizar recibo
 await pool.query(
  `UPDATE recibos 
   SET descuento = ?, saldo = ?, estado = 'pendiente'
   WHERE id = ?`,
  [descuento, nuevoSaldo, id]
);

    res.json({
      message: 'Descuento aplicado correctamente',
      recibo_id: id,
      descuento_aplicado: parseFloat(descuento),
      nuevo_total: nuevoTotal,
      nuevo_saldo: nuevoSaldo
    });
  } catch (error) {
    console.error('Error en updateDescuento:', error);
    res.status(500).json({ message: 'Error al actualizar el descuento', error: error.message });
  }
};


