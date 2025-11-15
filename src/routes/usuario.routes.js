const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuario.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');

// Crear nuevo usuario (solo admin)
router.post('/', verifyToken, requireRole('administrador'), usuarioController.createUsuario);

// Listar todos los usuarios (solo admin)
router.get('/', verifyToken, requireRole('administrador'), usuarioController.getUsuarios);

// Obtener usuario por ID (solo admin)
router.get('/:id', verifyToken, requireRole('administrador'), usuarioController.getUsuarioById);

// Actualizar usuario (ej. cambiar rol o estado) - solo admin
router.put('/:id', verifyToken, requireRole('administrador'), usuarioController.updateUsuario);

// Eliminar usuario (inactivar) - solo admin
router.delete('/:id', verifyToken, requireRole('administrador'), usuarioController.deleteUsuario);

module.exports = router;
