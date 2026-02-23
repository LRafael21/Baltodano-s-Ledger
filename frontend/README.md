# Frontend – Baltodano Accounts & Ledger

Aplicación móvil React Native (Expo) para gestión de cuentas bancarias, transacciones, transferencias y consulta de movimientos. Conecta al backend vía **GraphQL** (Apollo Client).

---

## Tabla de contenidos

- [Requisitos](#requisitos)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Pantallas y flujos](#pantallas-y-flujos)
- [Componentes (Atomic Design)](#componentes-atomic-design)

---

## Requisitos

- Node.js ≥ 18
- npm
- Expo Go (dispositivo o emulador)
- Backend en ejecución (http://localhost:3000 o la IP configurada)

---

## Configuración

1. Crear archivo `.env` con `EXPO_PUBLIC_API_URL` 

---

## Ejecución

```bash
npm install
npm run start
```

Luego escanea el QR con Expo Go o presiona la tecla correspondiente para abrir en emulador.

| Comando | Descripción |
|---------|-------------|
| `npm run start` | Inicia Expo dev server |
| `npm run test` | Ejecuta tests (Jest) |

---

## Estructura del proyecto

```
src/
├── api/                 # Apollo Client
│   └── apollo.ts        # Cliente, authLink, httpLink
│
├── context/             # Contextos React
│   ├── AuthContext.tsx  # Usuario, token, login, logout
│   └── ThemeContext.tsx # Tema claro/oscuro
│
├── graphql/             # Operaciones GraphQL
│   └── operations.ts    # Queries y mutations
│
├── navigation/          # Navegación
│   └── AppNavigator.tsx # Stack auth/main, tabs
│
├── screens/             # Pantallas
│   ├── LoginScreen.tsx
│   ├── RegisterScreen.tsx
│   ├── HomeScreen.tsx
│   ├── AccountsScreen.tsx
│   ├── AccountDetailScreen.tsx
│   ├── TransactionsScreen.tsx
│   ├── CreditDebitScreen.tsx
│   ├── TransferScreen.tsx
│   ├── PaymentsScreen.tsx
│   └── ProfileScreen.tsx
│
├── components/          # Atomic Design
│   ├── atoms/           # Button, Chip
│   ├── molecules/       # EmptyState, ErrorState
│   └── organisms/       # AccountCard, TransactionFilters, ToastRoot
│
├── theme.ts             # Colores, tipografía, espaciado
├── config.ts            # API_URL
└── types/               # Interfaces y tipos de navegación
```

---

## Pantallas y flujos

### Autenticación

| Pantalla | Descripción |
|----------|-------------|
| **LoginScreen** | Inicio de sesión (username/email + contraseña) |
| **RegisterScreen** | Registro de usuario |

### Principal (tabs)

| Tab | Pantalla | Descripción |
|-----|----------|-------------|
| **Inicio** | HomeScreen | Lista de cuentas, FAB para crear cuenta y transferir |
| **Actividad** | PaymentsScreen | Pestañas de movimientos y filtros |
| **Perfil** | ProfileScreen | Datos del usuario, cerrar sesión |

### Cuentas y transacciones

| Pantalla | Acceso | Descripción |
|----------|--------|-------------|
| **AccountDetailScreen** | Toque en cuenta | Balance, resumen créditos/débitos, acciones (ingresar, egresar, transferir) |
| **TransactionsScreen** | Desde detalle o Payments | Lista de movimientos con filtros (tipo, fechas) y paginación |
| **CreditDebitScreen** | Desde detalle | Formulario para crédito o débito |
| **TransferScreen** | FAB Home o desde detalle | Selección origen/destino, monto, descripción |

---

## Componentes (Atomic Design)

### Atoms

| Componente | Uso |
|------------|-----|
| **Button** | Botones con variantes (primary, secondary, danger) |
| **Chip** | Pills para filtros (Todos, Ingresos, Egresos) |

### Molecules

| Componente | Uso |
|------------|-----|
| **EmptyState** | Estado vacío con icono, título, subtítulo |
| **ErrorState** | Estado de error con mensaje y reintento |

### Organisms

| Componente | Uso |
|------------|-----|
| **AccountCard** | Tarjeta de cuenta con saldo y número |
| **TransactionFilters** | Filtros por tipo y rango de fechas |
| **ToastRoot** | Contenedor global de notificaciones toast |

### Uso

```tsx
import { AccountCard, EmptyState, Button } from './components';
```

