CREATE DATABASE IF NOT EXISTS clinica;
USE clinica;

--  Tabla base sin dependencias
DROP TABLE IF EXISTS roles;
CREATE TABLE roles (
  id INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  PRIMARY KEY (id)
);

--  Tabla de usuarios (depende de roles)
DROP TABLE IF EXISTS usuarios;
CREATE TABLE usuarios (
  id INT NOT NULL AUTO_INCREMENT,
  nombre_usuario VARCHAR(100) NOT NULL,
  password VARCHAR(200) NOT NULL,
  rol_id INT NOT NULL,
  activo TINYINT DEFAULT 1,
  fecha_creacion TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY nombre_usuario (nombre_usuario),
  KEY fk_usuario_rol (rol_id),
  CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id) REFERENCES roles (id)
);

--  Tabla de responsables (no depende de nadie)
DROP TABLE IF EXISTS responsables;
CREATE TABLE responsables (
  id INT NOT NULL AUTO_INCREMENT,
  nombre_completo VARCHAR(150) NOT NULL,
  dpi VARCHAR(20) DEFAULT NULL,
  telefono VARCHAR(20) DEFAULT NULL,
  email VARCHAR(100) DEFAULT NULL,
  direccion VARCHAR(200) DEFAULT NULL,
  parentesco VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (id)
);

--  Tabla de pacientes (depende de responsables)
DROP TABLE IF EXISTS pacientes;
CREATE TABLE pacientes (
  id INT NOT NULL AUTO_INCREMENT,
  nombre_completo VARCHAR(150) NOT NULL,
  telefono VARCHAR(20) DEFAULT NULL,
  email VARCHAR(100) DEFAULT NULL,
  direccion VARCHAR(200) DEFAULT NULL,
  fecha_registro TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  dpi VARCHAR(20) DEFAULT NULL,
  fecha_nacimiento DATE DEFAULT NULL,
  sexo ENUM('M','F','Otro') DEFAULT 'M',
  tipo_sangre VARCHAR(5) DEFAULT NULL,
  alergias TEXT,
  enfermedades TEXT,
  observaciones_clinicas TEXT,
  saldo_pendiente DECIMAL(10,2) DEFAULT 0.00,
  estado TINYINT DEFAULT 1,
  es_menor TINYINT(1) DEFAULT 0,
  responsable_id INT DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY dpi (dpi),
  KEY fk_responsable (responsable_id),
  CONSTRAINT fk_responsable FOREIGN KEY (responsable_id) REFERENCES responsables (id)
);

--  Tabla de servicios (no depende de nadie)
DROP TABLE IF EXISTS servicios;
CREATE TABLE servicios (
  id INT NOT NULL AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL,
  estado TINYINT(1) DEFAULT 1,
  fecha_creacion TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
);

-- Tabla de citas (depende de pacientes, responsables y servicios)
DROP TABLE IF EXISTS citas;
CREATE TABLE citas (
  id INT NOT NULL AUTO_INCREMENT,
  paciente_id INT NOT NULL,
  responsable_id INT DEFAULT NULL,
  servicio_id INT NOT NULL,
  fecha_hora DATETIME NOT NULL,
  estado ENUM('programada','atendida','cancelada') DEFAULT 'programada',
  notas TEXT,
  PRIMARY KEY (id),
  KEY fk_cita_paciente (paciente_id),
  KEY fk_cita_servicio (servicio_id),
  KEY fk_citas_responsable (responsable_id),
  CONSTRAINT fk_cita_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes (id),
  CONSTRAINT fk_cita_servicio FOREIGN KEY (servicio_id) REFERENCES servicios (id),
  CONSTRAINT fk_citas_responsable FOREIGN KEY (responsable_id) REFERENCES responsables (id) ON DELETE SET NULL ON UPDATE CASCADE
);

--  Tabla de cita_detalle (depende de citas y servicios)
DROP TABLE IF EXISTS cita_detalle;
CREATE TABLE cita_detalle (
  id INT NOT NULL AUTO_INCREMENT,
  cita_id INT NOT NULL,
  servicio_id INT NOT NULL,
  cantidad TINYINT UNSIGNED NOT NULL DEFAULT 1,
  precio_unitario DECIMAL(10,2) NOT NULL,
  total_linea DECIMAL(10,2) GENERATED ALWAYS AS (cantidad * precio_unitario) STORED,
  observacion VARCHAR(200) DEFAULT NULL,
  fecha_registro TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY fk_detalle_cita (cita_id),
  KEY fk_detalle_servicio (servicio_id),
  CONSTRAINT fk_detalle_cita FOREIGN KEY (cita_id) REFERENCES citas (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_detalle_servicio FOREIGN KEY (servicio_id) REFERENCES servicios (id) ON DELETE RESTRICT ON UPDATE CASCADE
);

--  Tabla de pagos (depende de pacientes y citas)
DROP TABLE IF EXISTS pagos;
CREATE TABLE pagos (
  id INT NOT NULL AUTO_INCREMENT,
  paciente_id INT NOT NULL,
  cita_id INT NOT NULL,
  fecha_pago DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  monto DECIMAL(10,2) NOT NULL,
  metodo ENUM('efectivo','tarjeta','transferencia') DEFAULT 'efectivo',
  referencia VARCHAR(100) DEFAULT NULL,
  PRIMARY KEY (id),
  KEY fk_pago_paciente (paciente_id),
  KEY fk_pago_cita (cita_id),
  CONSTRAINT fk_pago_cita FOREIGN KEY (cita_id) REFERENCES citas (id),
  CONSTRAINT fk_pago_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes (id)
);

--  Tabla de recibos (depende de pagos)
DROP TABLE IF EXISTS recibos;
CREATE TABLE recibos (
  id INT NOT NULL AUTO_INCREMENT,
  pago_id INT NOT NULL,
  serie VARCHAR(10) DEFAULT NULL,
  numero VARCHAR(20) DEFAULT NULL,
  fecha_emision DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (id),
  KEY fk_recibo_pago (pago_id),
  CONSTRAINT fk_recibo_pago FOREIGN KEY (pago_id) REFERENCES pagos (id)
);

--Tabla de bitácora (depende de usuarios)
DROP TABLE IF EXISTS bitacora;
CREATE TABLE bitacora (
  id INT NOT NULL AUTO_INCREMENT,
  usuario_id INT DEFAULT NULL,
  accion VARCHAR(200) DEFAULT NULL,
  descripcion TEXT,
  fecha TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  ip_origen VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (id),
  KEY fk_bitacora_usuario (usuario_id),
  CONSTRAINT fk_bitacora_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);
