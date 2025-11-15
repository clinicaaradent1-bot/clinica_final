const bcrypt = require('bcrypt');
const db = require('../config/db');
require('dotenv').config();

async function seed() {
  try {
    // 1) Asegurar roles
    await db.query(`
      INSERT IGNORE INTO roles (id, nombre) VALUES
      (1, 'administrador'),
      (2, 'operador')
    `);

    // 2) Ver si ya existe el admin
    const [rows] = await db.query(
      'SELECT id FROM usuarios WHERE nombre_usuario = ? LIMIT 1',
      ['admin']
    );

    if (rows.length === 0) {
      const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
      const hash = await bcrypt.hash('Admin123*', saltRounds); // contraseña inicial

      await db.query(
        'INSERT INTO usuarios (nombre_usuario, password, rol_id, activo) VALUES (?, ?, ?, ?)',
        ['admin', hash, 1, 1]
      );

      console.log(' Usuario admin creado: usuario=admin, password=Admin123*');
    } else {
      console.log('ℹYa existe el usuario admin. No se creó otro.');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error en seed-admin:', err.message);
    process.exit(1);
  }
}

seed();
