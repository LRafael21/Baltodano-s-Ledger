# Backend – Baltodano Accounts & Ledger

API GraphQL para gestión de cuentas bancarias, transacciones (crédito/débito), transferencias y consulta de movimientos. Construido con **NestJS**, **TypeORM**, **PostgreSQL** y **Redis**.

---

## Tabla de contenidos

- [Requisitos](#requisitos)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [Estructura del proyecto](#estructura-del-proyecto)
- [API GraphQL](#api-graphql)

---

## Requisitos

- Node.js ≥ 18
- PostgreSQL 16 (Docker recomendado)
- Redis 7 (Docker recomendado)

---

## Configuración

1. Crear archivo `.env` con las variables requeridas (solicitar al equipo):
   - `PORT`, `POSTGRES_*`, `REDIS_*`, `JWT_SECRET`

---

## Ejecución

```bash
npm install
npm run start:dev
```

| Comando | Descripción |
|---------|-------------|
| `npm run start` | Inicia en modo producción |
| `npm run start:dev` | Desarrollo con hot-reload |
| `npm run test` | Tests unitarios |
| `npm run test:e2e` | Tests end-to-end |

### URLs

| Recurso | URL |
|---------|-----|
| **GraphQL Playground** | http://localhost:3000/graphql |
| **Swagger** | http://localhost:3000/api/docs |
| **Health** | http://localhost:3000/health |

---

## Estructura del proyecto

```
src/
├── app.module.ts          # Módulo raíz
├── main.ts                # Bootstrap
│
├── auth/                  # Autenticación
│   ├── auth.module.ts
│   ├── auth.service.ts    # Login, registro, JWT
│   ├── auth.resolver.ts   # Mutations login, register
│   └── strategies/        # JWT Strategy (Passport)
│
├── accounts/              # Cuentas bancarias
│   ├── accounts.module.ts
│   ├── accounts.service.ts
│   ├── accounts.resolver.ts  # createAccount, myAccounts, account, accountBalance
│   └── dto/
│
├── ledger/                # Transacciones
│   ├── ledger.module.ts
│   ├── ledger.service.ts    # credit, debit, transfer, findTransactions, balanceSummary
│   ├── ledger.resolver.ts
│   └── dto/
│
├── cache/                 # Redis
│   ├── cache.module.ts
│   └── cache.service.ts   # Caché de balanceSummary (TTL 60s)
│
├── health/                # Health check REST
│   └── health.controller.ts
│
├── entities/              # TypeORM
│   ├── user.entity.ts
│   ├── account.entity.ts
│   └── transaction.entity.ts
│
├── common/                # Compartido
│   ├── guards/            # GqlAuthGuard
│   ├── decorators/        # @CurrentUser()
│   └── graphql/           # Formateo de errores
│
└── config/                # Configuración
    └── configuration.ts
```

---

## API GraphQL

### Operaciones públicas (sin token)

| Operación | Tipo | Descripción |
|-----------|------|-------------|
| `register(input)` | Mutation | Registrar usuario |
| `login(input)` | Mutation | Iniciar sesión |

### Operaciones protegidas (requieren `Authorization: Bearer <token>`)

| Operación | Tipo | Descripción |
|-----------|------|-------------|
| `createAccount` | Mutation | Crear cuenta bancaria |
| `myAccounts` | Query | Listar cuentas del usuario |
| `account(id)` | Query | Detalle de cuenta |
| `accountBalance(accountId)` | Query | Saldo de cuenta |
| `credit(accountId, input)` | Mutation | Registrar crédito |
| `debit(accountId, input)` | Mutation | Registrar débito |
| `transfer(input)` | Mutation | Transferir entre cuentas |
| `transactions(accountId, filter, pagination)` | Query | Listar movimientos |
| `balanceSummary(accountId)` | Query | Resumen (balance, total créditos, total débitos) |

### Ejemplo: Login + listar cuentas

**1. Login**
```graphql
mutation {
  login(input: { username: "tu_usuario", password: "TuPassword123" }) {
    accessToken
    user { id email name }
  }
}
```

**2. Añadir token en HTTP HEADERS**
```json
{ "Authorization": "Bearer <accessToken>" }
```

**3. Listar cuentas**
```graphql
query {
  myAccounts {
    id
    accountNumber
    balance
    status
  }
}
```

Usa el **GraphQL Playground** (http://localhost:3000/graphql) para explorar el schema completo y probar más operaciones.
