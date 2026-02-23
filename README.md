# Baltodano Accounts & Ledger

Aplicación móvil para gestión de cuentas, transacciones (crédito/débito), transferencias entre cuentas y consulta de movimientos. 

## Tabla de contenidos

- [Arquitectura general](#arquitectura-general)
- [Requisitos previos](#requisitos-previos)
- [Ejecución rápida](#ejecución-rápida)
- [Documentación por proyecto](#documentación-por-proyecto)
- [Funcionalidades implementadas](#funcionalidades-implementadas)
- [Stack tecnológico](#stack-tecnológico)
- [Consultar datos](#consultar-datos)
- [Tests](#tests)

---

## Arquitectura general

| Componente | Tecnología | Puerto |
|------------|------------|--------|
| Backend | NestJS + GraphQL | 3000 |
| Base de datos | PostgreSQL 16 | 5432 |
| Caché | Redis 7 | 6379 |
| Frontend | React Native (Expo) |  |

---

## Requisitos previos

- **Node.js** >= 18 (recomendado >= 20)
- **Docker** y **Docker Compose** (PostgreSQL y Redis)
- **npm**
- **Expo Go** en dispositivo o emulador (para la app móvil)

---

## Ejecución rápida

### 1. Servicios (PostgreSQL + Redis)

El archivo `docker-compose.yml` se proporciona por separado Una vez obtenido:

```bash
docker-compose up -d
```

### 2. Backend

```bash
cd backend
# Crear .env con las variables requeridas 
npm install
npm run start:dev
```

- **API GraphQL:** http://localhost:3000/graphql
- **Swagger:** http://localhost:3000/api/docs
- **Health:** http://localhost:3000/health

### 3. Frontend

```bash
cd frontend

npm install
npm run start
```

Escanea el QR con Expo Go o abre en emulador.

> **Emulador Android:** Edita frontend/.env y usa EXPO_PUBLIC_API_URL=http://10.0.2.2:3000/graphql
> **Dispositivo físico:** Usa la IP de tu PC (ej. http://192.168.1.XXX:3000/graphql)

---

## Documentación por proyecto

| Documento | Descripción |
|-----------|-------------|
| **[backend/README.md](backend/README.md)** | Backend NestJS: arquitectura, módulos, API GraphQL |
| **[frontend/README.md](frontend/README.md)** | Frontend Expo: estructura, pantallas, componentes |

---

## Funcionalidades implementadas

| Área | Funcionalidad |
|------|---------------|
| **Cuentas** | Crear, listar, detalle, consultar balance |
| **Ledger** | Crédito, débito, validación de saldo, transacciones atómicas |
| **Transferencias** | Entre cuentas del usuario, validación origen ≠ destino, saldo suficiente |
| **Movimientos** | Listar, filtrar por fecha (desde/hasta), filtrar por tipo, paginación |
| **Resumen** | Balance actual, total créditos, total débitos |

---

## Stack tecnológico

### Backend

NestJS, TypeScript, TypeORM, PostgreSQL, GraphQL (Apollo), JWT, Redis (caché de balanceSummary), Swagger, class-validator, bcryptjs

### Frontend

React Native, Expo, TypeScript, Apollo Client, React Navigation, Atomic Design (atoms, molecules, organisms)

### DevOps

Docker Compose (PostgreSQL 16 + Redis 7)

---

## Consultar datos

### GraphQL Playground

1. Abre http://localhost:3000/graphql
2. Haz login/register para obtener un token
3. Añade en HTTP HEADERS: { "Authorization": "Bearer <token>" }
4. Ejecuta queries: myAccounts, transactions, balanceSummary, etc.

### PostgreSQL directo

Tablas: user, account, transaction.

---

## Tests

**Backend:**
```bash
cd backend
npm run test
npm run test:e2e
```

**Frontend:**
```bash
cd frontend
npm run test
```

---

## Estructura del proyecto

baltodano-accounts-ledger/
├── backend/           # NestJS + GraphQL + TypeORM + Redis
├── frontend/          # React Native (Expo)
└── README.md

> **Nota:** Los archivos `.env` y `docker-compose.yml` se proporcionan por separado por seguridad.