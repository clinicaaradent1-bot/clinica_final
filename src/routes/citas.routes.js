const express = require('express');
const router = express.Router();
const citaController = require('../controllers/citas.Controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// NUEVO: Obtener cita junto con su recibo
router.get('/:id/recibo', verifyToken, citaController.getCitaConRecibo);

//  Listar todas las citas
router.get('/', verifyToken, citaController.getCitas);

//  Obtener cita por ID
router.get('/:id', verifyToken, citaController.getCitaById);

//  Crear nueva cita (solo admin u operador)
router.post('/', verifyToken, requireRole('administrador','operador'), citaController.createCita);

//  Actualizar datos de cita (solo admin u operador)
router.put('/:id', verifyToken, requireRole('administrador','operador'), citaController.updateCita);

// Cambiar estado (solo admin u operador)
router.put('/:id/estado', verifyToken, requireRole('administrador','operador'), citaController.updateEstado);

//  Eliminar cita (solo administrador)
router.delete('/:id', verifyToken, requireRole('administrador'), citaController.deleteCita);

module.exports = router;
