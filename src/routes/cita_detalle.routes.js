const express = require('express');
const router = express.Router();
const citaDetalleController = require('../controllers/cita_detalle.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// ➕ Agregar servicios a una cita (solo admin u operador)
router.post('/:id/detalle', verifyToken, requireRole('administrador', 'operador'), citaDetalleController.agregarDetalles);

// 📋 Listar servicios de una cita (solo usuarios autenticados)
router.get('/:id/detalle', verifyToken, citaDetalleController.listarDetallesPorCita);

// Actualizar un detalle específico (nuevo)
router.put('/:id/detalle/:detalleId', verifyToken, requireRole('administrador','operador'), citaDetalleController.updateDetalle);

// Eliminar un detalle específico (nuevo)
router.delete('/:id/detalle/:detalleId', verifyToken, requireRole('administrador','operador'), citaDetalleController.deleteDetalle);

module.exports = router;
