const express = require('express');
const router = express.Router();
const servicioController = require('../controllers/servicio.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// Consultar (todos los roles)
router.get('/', verifyToken, servicioController.getServicios);
router.get('/:id', verifyToken, servicioController.getServicioById);

// Crear / Actualizar (admin y operador)
router.post('/', verifyToken, requireRole('administrador', 'operador'), servicioController.createServicio);
router.put('/:id', verifyToken, requireRole('administrador', 'operador'), servicioController.updateServicio);

// Eliminar (solo admin)
router.delete('/:id', verifyToken, requireRole('administrador'), servicioController.deleteServicio);

module.exports = router;
