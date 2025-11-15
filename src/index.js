require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;


// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
const authRoutes = require('./routes/auth.routes');
const pacienteRoutes = require('./routes/paciente.routes');
const usuarioRoutes = require('./routes/usuario.routes');
const rolRoutes = require('./routes/rol.routes');
const servicioRoutes = require('./routes/servicio.routes');
const responsableRoutes = require('./routes/responsable.routes');
const citaRoutes = require('./routes/citas.routes');
const citaDetalleRoutes = require('./routes/cita_detalle.routes');
const reciboRoutes = require('./routes/recibo.routes');
const pagosRoutes = require('./routes/pagos.routes');


app.use('/api/auth', authRoutes);
app.use('/api/pacientes', pacienteRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/roles', rolRoutes);
app.use('/api/servicios', servicioRoutes);
app.use('/api/responsables', responsableRoutes);
app.use('/api/citas', citaRoutes);
app.use('/api/citas', citaDetalleRoutes);
app.use('/api/recibos', reciboRoutes);
app.use('/api/pagos', pagosRoutes);


// Ruta de prueba
app.get('/', (req, res) => {
  res.send('Servidor Express funcionando :)');
});

// Iniciar
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
