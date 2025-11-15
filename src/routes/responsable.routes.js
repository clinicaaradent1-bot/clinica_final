const express = require('express');
const router = express.Router();
const responsableController = require('../controllers/responsable.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// Listar responsables (admin y operador)
router.get('/', verifyToken, requireRole('administrador','operador'), responsableController.getResponsables);

// Obtener responsable por ID
router.get('/:id', verifyToken, requireRole('administrador','operador'), responsableController.getResponsableById);

// Crear responsable (admin y operador)
router.post('/', verifyToken, requireRole('administrador','operador'), responsableController.createResponsable);

// Actualizar responsable (admin y operador)
router.put('/:id', verifyToken, requireRole('administrador','operador'), responsableController.updateResponsable);

// Eliminar responsable (solo admin)
router.delete('/:id', verifyToken, requireRole('administrador'), responsableController.deleteResponsable);

module.exports = router;
