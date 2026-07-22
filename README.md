# FutScript

API REST para administrar equipos y jugadores de escuelas de fútbol. El proyecto utiliza Express, PostgreSQL, JWT, Jest y Supertest.

## Funcionalidades

- Inicio de sesión de administrador con JWT.
- Consulta y creación de equipos.
- Consulta y creación de jugadores por equipo.
- Protección de las rutas de escritura mediante token.
- Consulta SQL con `INNER JOIN` para obtener la posición de cada jugador.
- Tests unitarios con mocks y tests de integración con PostgreSQL real.

## Requisitos

- Node.js.
- npm.
- PostgreSQL.
- Una instancia local de PostgreSQL disponible en el puerto `5432`.

La configuración actual espera las siguientes credenciales:

```text
Host: localhost
Puerto: 5432
Usuario: postgres
Contraseña: postgres
Base de datos: futscript
```

## Instalación

Instala las dependencias del proyecto:

```bash
npm install
```

## Preparar la base de datos

El archivo [`script.sql`](./script.sql) crea la base `futscript`, sus tablas y las posiciones iniciales.

Desde `psql`, puedes ejecutarlo con:

```bash
psql -U postgres -f script.sql
```

También puedes ejecutar manualmente su contenido desde una herramienta como pgAdmin o la consola SQL de Postgres.app.

El esquema contiene estas tablas:

- `equipos`: equipos registrados.
- `posiciones`: delantero, centrocampista, defensa y portero.
- `jugadores`: jugadores relacionados con un equipo y una posición.

> Si la base `futscript` ya existe, la instrucción `CREATE DATABASE` del script producirá un error. No elimines una base existente sin comprobar antes si contiene información importante.

## Ejecutar la API

```bash
node index.js
```

El servidor quedará disponible en:

```text
http://localhost:3000
```

## Autenticación

El único usuario administrador solicitado por el desafío es:

```json
{
  "username": "admin",
  "password": "1234"
}
```

Solicita un token mediante:

```http
POST /login
Content-Type: application/json

{
  "username": "admin",
  "password": "1234"
}
```

Respuesta esperada:

```json
{
  "token": "<JWT>"
}
```

Para utilizar las rutas protegidas, envía el token en la cabecera `Authorization`:

```http
Authorization: Bearer <JWT>
```

También se admite el token sin el prefijo `Bearer` para mantener compatibilidad con la colección Thunder Client incluida.

## Endpoints

### Iniciar sesión

```http
POST /login
```

- `200`: credenciales correctas.
- `400`: credenciales incorrectas.

### Listar equipos

```http
GET /equipos
```

Ejemplo de respuesta:

```json
[
  {
    "id": 1,
    "name": "Real Madrid"
  }
]
```

### Crear un equipo

Requiere JWT.

```http
POST /equipos
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "name": "Real Madrid"
}
```

Respuesta exitosa: `201 Created`.

### Listar jugadores de un equipo

```http
GET /equipos/:teamID/jugadores
```

Ejemplo de respuesta:

```json
[
  {
    "name": "Karim Benzema",
    "posicion": "delantero"
  }
]
```

### Crear un jugador

Requiere JWT. `position` corresponde al identificador de una posición:

1. delantero
2. centrocampista
3. defensa
4. portero

```http
POST /equipos/:teamID/jugadores
Authorization: Bearer <JWT>
Content-Type: application/json

{
  "name": "Karim Benzema",
  "position": 1
}
```

Respuesta exitosa: `201 Created`.

## Tests

El proyecto separa los tests unitarios de los tests de integración. Esta distinción permite identificar si un problema está en la API o en PostgreSQL.

### Tests unitarios

```bash
npm run test:unit
```

Ejecutan 4 casos con la base de datos simulada mediante mocks:

- `GET /equipos` responde un Array y status `200`.
- Login correcto devuelve un objeto con token.
- Login incorrecto devuelve status `400`.
- Crear un jugador con token válido devuelve status `201`.

Estos tests pueden ejecutarse aunque PostgreSQL no esté disponible.

### Tests de integración

```bash
npm run test:integration
```

Ejecutan 5 casos contra la base `futscript` real:

- Comprueban la conexión con PostgreSQL.
- Insertan un equipo.
- Insertan un jugador.
- Verifican `getTeams()`.
- Verifican el `INNER JOIN` de `getPlayers()`.

Los datos temporales utilizan identificadores únicos y se eliminan al terminar la suite.

### Suite completa

```bash
npm test
```

Ejecuta los 9 tests. Si los unitarios pasan y los de integración fallan, revisa:

- Que PostgreSQL esté activo.
- Que exista la base `futscript`.
- Que las credenciales coincidan con `db/consultas.js`.
- Que las tablas hayan sido creadas con `script.sql`.
- Que el puerto `5432` esté disponible.

## Estructura principal

```text
.
├── controllers/
│   ├── equipos.js
│   └── jugadores.js
├── db/
│   ├── consultas.js
│   └── consultas.integration.test.js
├── index.js
├── index.test.js
├── script.sql
├── utils.js
└── thunder-collection_Futscript.json
```

## Notas técnicas

- Las consultas utilizan parámetros `$1`, `$2` y `$3` para evitar concatenar valores directamente en SQL.
- `getPlayers()` usa `INNER JOIN` entre `jugadores` y `posiciones`.
- El token vence después de 5 minutos.
- `index.js` exporta la aplicación Express para que Supertest pueda probarla sin iniciar permanentemente el puerto `3000`.
- Las credenciales y la clave JWT están escritas en el código porque así fue entregado el ejercicio. En producción deberían almacenarse en variables de entorno.

## Material adicional

- `thunder-collection_Futscript.json`: colección de peticiones para Thunder Client.
- `Guia_FutScript_para_principiantes.docx`: explicación extensa y crítica de la solución.
