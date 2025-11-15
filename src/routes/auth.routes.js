const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// 🔐 Iniciar sesión
router.post('/login', authController.login);

// 👤 Obtener datos del usuario logueado
router.get('/me', verifyToken, authController.me);

// 🚪 Cerrar sesión (invalida el token actual agregándolo a la blacklist)
router.post('/logout', verifyToken, authController.logout);

module.exports = router;
