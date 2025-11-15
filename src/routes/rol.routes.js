const express = require('express');
const router = express.Router();
const rolController = require('../controllers/rol.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// Crear rol (solo admin)
router.post('/', verifyToken, requireRole('administrador'), rolController.createRol);

// Listar roles (solo admin)
router.get('/', verifyToken, requireRole('administrador'), rolController.getRoles);

// Obtener rol por ID (solo admin)
router.get('/:id', verifyToken, requireRole('administrador'), rolController.getRolById);

// Actualizar rol (solo admin)
router.put('/:id', verifyToken, requireRole('administrador'), rolController.updateRol);

// Eliminar rol (solo admin)
router.delete('/:id', verifyToken, requireRole('administrador'), rolController.deleteRol);

module.exports = router;
