const express = require('express');
const router = express.Router();
const pacienteController = require('../controllers/paciente.controller');
const { verifyToken, requireRole } = require('../middlewares/auth.middleware');




// Listar pacientes
router.get('/', verifyToken, pacienteController.getPacientes);

// NUEVO: Obtener un paciente con sus recibos y pagos
router.get('/:id/recibos-pagos', verifyToken, pacienteController.getPacienteRecibosPagos);


// Obtener por ID
router.get('/:id', verifyToken, pacienteController.getPacienteById);

// Crear (admin u operador)
router.post('/', verifyToken, requireRole('administrador','operador'), pacienteController.createPaciente);

// Actualizar (admin u operador)
router.put('/:id', verifyToken, requireRole('administrador','operador'), pacienteController.updatePaciente);

// Eliminar (solo admin)
router.delete('/:id', verifyToken, requireRole('administrador'), pacienteController.deletePaciente);

module.exports = router;

