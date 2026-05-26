# 🛡️ BlackWall — Cyber Defense & Threat Monitoring Platform

Plataforma distribuida de monitoreo y análisis de amenazas web en tiempo real.

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React + TypeScript + Vite + Tailwind + ECharts |
| Backend | NestJS + TypeScript |
| Mensajería | RabbitMQ |
| Base de datos | PostgreSQL |
| Caché | Redis |
| Realtime | Socket.IO |
| Monorepo | Turborepo + npm workspaces |
| Infra | Docker Compose |

## Servicios

| Servicio | Puerto | Responsabilidad |
|---------|--------|----------------|
| `frontend` | 5173 | Dashboard React |
| `api-gateway` | 3000 | Punto de entrada HTTP |
| `auth-service` | 3001 | JWT + RBAC |
| `alert-service` | 3002 | Detección de amenazas |
| `analytics-service` | 3003 | Métricas y análisis |
| `logs-service` | 3004 | Logs + WebSockets |

## Inicio rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar infraestructura (Postgres, RabbitMQ, Redis)
npm run docker:up

# 3. Copiar variables de entorno
cp apps/auth-service/.env.example apps/auth-service/.env
cp apps/alert-service/.env.example apps/alert-service/.env
cp apps/analytics-service/.env.example apps/analytics-service/.env
cp apps/logs-service/.env.example apps/logs-service/.env
cp apps/api-gateway/.env.example apps/api-gateway/.env

# 4. Levantar todos los servicios en modo dev
npm run dev
```

## Puertos de infraestructura

| Servicio | Puerto |
|---------|--------|
| PostgreSQL | 5432 |
| RabbitMQ | 5672 |
| RabbitMQ UI | 15672 |
| Redis | 6379 |

## Estructura

```
blackwall/
├── apps/
│   ├── frontend/           # React + Vite + Tailwind
│   ├── api-gateway/        # NestJS Gateway HTTP
│   ├── auth-service/       # JWT + RBAC
│   ├── alert-service/      # Threat Detection
│   ├── analytics-service/  # Metrics + AI
│   └── logs-service/       # Logs + WebSockets
├── packages/
│   └── shared/             # DTOs, eventos, enums compartidos
├── infra/
│   └── docker-compose.yml
├── turbo.json
└── package.json
```
