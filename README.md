# Clínica Backend

API REST construida con Express.js + MySQL para la gestión de una clínica: 
pacientes, responsables, servicios, citas, pagos y usuarios con roles.

---

## Requisitos

- Node.js 18+
- MySQL 8+
- Git
- Postman o cURL para probar los endpoints

---

## Instalación y ejecución local

1. Clona este repositorio:
   ```bash
   git clone https://github.com/TU_USUARIO/clinica-backend.git
   cd clinica-backend
   ```

2. Instala dependencias en la raiz del proyecto:
   ```bash
   npm install
   ```

3. Configura el archivo `.env`:
   - Copia el archivo de ejemplo:
     ```bash
     cp .env.example .env
     ```
   - Edita `.env` con tus credenciales de MySQL y claves de JWT.

4. Crea la base de datos y tablas en MySQL:
   ```sql
   SOURCE ./sql/clinica.sql;
   ```

5. Inserta los roles iniciales:
   ```sql
   INSERT INTO roles (nombre) VALUES ('administrador'), ('operador');
   ```

6. (Importante) Crea el usuario admin inicial Correr el seed-admin.js , solo una vez para crear el usuario despues se cierra, ya esta todo creado para que dispare la accion y cree el usuario con la clave encriptada.
 

7. Ejecutar en terminal seed-admin.js
   node src/seeds/seed-admin.js

8. Inicia el servidor:
   ```bash
   npm run dev
   ```
   El servidor quedará corriendo en http://localhost:3000

---

## Autenticación

- `POST /api/auth/login` devuelve un JWT para autenticar todas las demás rutas.
- Incluye el token en los headers:
  ```
  Authorization: Bearer TU_TOKEN
  ```

### Roles del sistema
- administrador → acceso total (usuarios, roles, servicios, pacientes, etc.).
- operador → acceso limitado (manejo de pacientes, responsables, citas, pagos y servicios; no puede crear usuarios ni roles, ni eliminar registros críticos).

---

## Lógica de Pacientes y Responsables

### Pacientes adultos (≥18 años)
- Obligatorio: nombre_completo, fecha_nacimiento, dpi.
- responsable_id = NULL.
- El backend marca automáticamente es_menor = 0.

### Pacientes menores (<18 años)
- Obligatorio: nombre_completo, fecha_nacimiento, responsable_id.
- dpi puede ir NULL.
- El backend marca automáticamente es_menor = 1.
- Deben estar asociados a un responsable existente.

### Responsables
- Representan al tutor/padre/madre de un paciente menor.
- Campos obligatorios: nombre_completo, dpi, parentesco.
- Un responsable puede estar vinculado a varios pacientes.

---

## Validaciones del backend

- Pacientes:
  - Adultos → DPI obligatorio.
  - Menores → responsable_id obligatorio.
  - fecha_nacimiento siempre obligatoria.
  - Eliminación → soft delete (estado=0).

- Responsables:
  - Obligatorio: nombre_completo, dpi, parentesco.
  - Eliminación → solo administrador.

- Servicios:
  - Crear/editar → administrador u operador.
  - Eliminar → solo administrador.

- Usuarios y roles:
  - Crear roles/usuarios → solo administrador.
  - Login devuelve JWT.

---

## Endpoints principales

### Pacientes
| Método | Ruta                  | Descripción                 | Permisos |
|--------|-----------------------|-----------------------------|----------|
| GET    | `/api/pacientes`      | Lista pacientes             | admin, operador |
| GET    | `/api/pacientes/:id`  | Detalle paciente            | admin, operador |
| POST   | `/api/pacientes`      | Crear paciente              | admin, operador |
| PUT    | `/api/pacientes/:id`  | Actualizar paciente         | admin, operador |
| DELETE | `/api/pacientes/:id`  | Inactivar paciente (soft)   | admin |

### Responsables
| Método | Ruta                       | Descripción                | Permisos |
|--------|----------------------------|----------------------------|----------|
| GET    | `/api/responsables`        | Lista responsables         | admin, operador |
| GET    | `/api/responsables/:id`    | Detalle responsable        | admin, operador |
| POST   | `/api/responsables`        | Crear responsable          | admin, operador |
| PUT    | `/api/responsables/:id`    | Actualizar responsable     | admin, operador |
| DELETE | `/api/responsables/:id`    | Eliminar responsable       | admin |

### Servicios
| Método | Ruta                 | Descripción         | Permisos |
|--------|----------------------|---------------------|----------|
| GET    | `/api/servicios`     | Lista servicios     | admin, operador |
| POST   | `/api/servicios`     | Crear servicio      | admin, operador |
| PUT    | `/api/servicios/:id` | Actualizar servicio | admin, operador |
| DELETE | `/api/servicios/:id` | Eliminar servicio   | admin |

### Citas
| Método | Ruta             | Descripción        | Permisos |
|--------|------------------|--------------------|----------|
| GET    | `/api/citas`     | Lista citas        | admin, operador |
| POST   | `/api/citas`     | Crear cita         | admin, operador |

### Pagos y Recibos
| Método | Ruta              | Descripción         | Permisos |
|--------|-------------------|---------------------|----------|
| GET    | `/api/pagos`      | Lista pagos         | admin, operador |
| POST   | `/api/pagos`      | Registrar pago      | admin, operador |
| GET    | `/api/recibos`    | Lista recibos       | admin, operador |

### Usuarios y Roles
| Método | Ruta              | Descripción         | Permisos |
|--------|-------------------|---------------------|----------|
| GET    | `/api/usuarios`   | Lista usuarios      | admin |
| POST   | `/api/usuarios`   | Crear usuario       | admin |
| GET    | `/api/roles`      | Lista roles         | admin |

---

## Scripts npm

- `npm run dev` → correr en modo desarrollo con nodemon.
- `npm start` → correr en modo producción.
