const express = require('express');
const router = express.Router();
const reciboController = require('../controllers/recibo.controller');
const { verifyToken } = require('../middlewares/auth.middleware');


//Obtener el listado de recibos completos
router.get('/', verifyToken, reciboController.getRecibos);
//  Obtener recibo por ID (solo autenticado)
router.get('/:id', verifyToken, reciboController.getReciboById);
//  Actualizar nota del recibo
router.put('/:id/nota', verifyToken, reciboController.updateNotaRecibo);
//  Aplicar o actualizar descuento
router.put('/:id/descuento', verifyToken, reciboController.updateDescuento);


module.exports = router;
