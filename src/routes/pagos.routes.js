const express = require('express');
const router = express.Router();
const pagosController = require('../controllers/pagos.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

// 📥 Registrar nuevo pago
router.post('/', verifyToken, pagosController.createPago);

// NUEVO: Listar todos los pagos
router.get('/', verifyToken, pagosController.getAllPagos);

// 📋 Listar pagos por recibo
router.get('/:recibo_id', verifyToken, pagosController.getPagosByRecibo);
// 🗑️ Eliminar pago
router.delete('/:id', verifyToken, pagosController.deletePago);



module.exports = router;
