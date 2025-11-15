# Guía de Endpoints - Clínica Backend

Este documento muestra cómo consumir los endpoints disponibles en la API, con ejemplos de uso y datos que se deben enviar en las pruebas.

---

## Autenticación

### Login
```
POST /api/auth/login
```

**Body (JSON)**
```json
{
  "nombre_usuario": "admin",
  "password": "123456"
}
```

**Respuesta**
```json
{
  "token": "JWT_GENERADO"
}
```

En todos los endpoints protegidos agrega el header:
```
Authorization: Bearer JWT_GENERADO
```

---

## Pacientes

### Listar pacientes
```
GET /api/pacientes
```

### Buscar paciente por ID
```
GET /api/pacientes/1
```

### Crear paciente adulto
```
POST /api/pacientes
```

**Body**
```json
{
  "nombre_completo": "Juan Pérez",
  "dpi": "1234567890101",
  "fecha_nacimiento": "1985-06-15",
  "telefono": "55551234",
  "direccion": "Ciudad",
  "correo": "juan@example.com"
}
```

### Crear paciente menor de edad
```
POST /api/pacientes
```

**Body**
```json
{
  "nombre_completo": "Carlos Gómez",
  "fecha_nacimiento": "2015-08-22",
  "telefono": "55556789",
  "direccion": "Zona 10",
  "responsable_id": 1
}
```

### Actualizar paciente
```
PUT /api/pacientes/1
```

**Body**
```json
{
  "telefono": "55550000",
  "direccion": "Zona 15"
}
```

### Eliminar paciente (soft delete)
```
DELETE /api/pacientes/1
```

---

## Responsables

### Listar responsables
```
GET /api/responsables
```

### Crear responsable
```
POST /api/responsables
```

**Body**
```json
{
  "nombre_completo": "María López",
  "dpi": "1234567890202",
  "telefono": "55557890",
  "direccion": "Mixco",
  "correo": "maria@example.com",
  "parentesco": "Madre"
}
```

### Actualizar responsable
```
PUT /api/responsables/1
```

**Body**
```json
{
  "telefono": "55559999",
  "direccion": "Villa Nueva"
}
```

### Eliminar responsable
```
DELETE /api/responsables/1
```

---

## Servicios

### Listar servicios
```
GET /api/servicios
```

### Crear servicio
```
POST /api/servicios
```

**Body**
```json
{
  "nombre": "Consulta general",
  "descripcion": "Atención médica básica",
  "precio": 200.00
}
```

### Actualizar servicio
```
PUT /api/servicios/1
```

**Body**
```json
{
  "precio": 250.00
}
```

### Eliminar servicio
```
DELETE /api/servicios/1
```

---

## Citas

### Listar citas
```
GET /api/citas
```

### Crear cita
```
POST /api/citas
```

**Body**
```json
{
  "paciente_id": 1,
  "servicio_id": 2,
  "fecha_cita": "2025-10-15 09:30:00",
  "observaciones": "Paciente con dolor de cabeza"
}
```

---

## Pagos y Recibos

### Registrar pago
```
POST /api/pagos
```

**Body**
```json
{
  "paciente_id": 1,
  "servicio_id": 2,
  "monto": 250.00,
  "metodo_pago": "Efectivo"
}
```

### Listar pagos
```
GET /api/pagos
```

### Listar recibos
```
GET /api/recibos
```

---

## Usuarios y Roles

### Listar usuarios
```
GET /api/usuarios
```

### Crear usuario
```
POST /api/usuarios
```

**Body**
```json
{
  "nombre_usuario": "operador1",
  "password": "123456",
  "rol_id": 2
}
```

### Listar roles
```
GET /api/roles
```
