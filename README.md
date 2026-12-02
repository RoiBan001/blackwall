<h1 align="center">🛡️ BlackWall</h1>

<p align="center">
  <b>Plataforma distribuida de monitoreo y detección de amenazas web en tiempo real.</b><br/>
  Microservicios orientados a eventos que detectan ataques comunes (SQLi, XSS, fuerza bruta, escaneo de endpoints),<br/>
  generan alertas por severidad y las muestran en vivo en un dashboard.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/estado-en_construcción-orange?style=flat-square"/>
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/RabbitMQ-FF6600?style=flat-square&logo=rabbitmq&logoColor=white"/>
  <img src="https://img.shields.io/badge/Redis-DC382D?style=flat-square&logo=redis&logoColor=white"/>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white"/>
  <img src="https://img.shields.io/badge/Socket.IO-010101?style=flat-square&logo=socketdotio&logoColor=white"/>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB"/>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white"/>
  <img src="https://img.shields.io/badge/Turborepo-EF4444?style=flat-square&logo=turborepo&logoColor=white"/>
</p>

> 🚧 **Estado actual:** está lista la base del monorepo (servicios, contratos compartidos e infraestructura con Docker). La lógica de cada servicio se está implementando; abajo está la [hoja de ruta](#️-hoja-de-ruta).

---

## 📌 El problema

Muchas aplicaciones web pequeñas y medianas no tienen visibilidad de los ataques que reciben. Las herramientas de nivel empresarial (SIEM, WAF administrados) son costosas o complejas de operar. BlackWall busca ser una alternativa liviana y autoalojada para **ver en tiempo real qué está pasando** y reaccionar a tiempo.

## 💡 Cómo funciona

1. Las aplicaciones monitoreadas envían sus logs de peticiones HTTP al **API Gateway**.
2. El **logs-service** los almacena y publica un evento `log.created` en RabbitMQ.
3. El **alert-service** analiza cada log con reglas de detección y, si encuentra una amenaza, publica `threat.detected` y crea una alerta clasificada por severidad (`LOW` → `CRITICAL`).
4. El **analytics-service** agrega métricas (ataques por tipo, por IP, por endpoint) usando Redis para contadores en tiempo real.
5. El **dashboard** recibe alertas y métricas al instante por **WebSockets**.

### Amenazas que detecta

| Tipo | Señal |
|---|---|
| `SQL_INJECTION` | Patrones de inyección SQL en query string, body o headers |
| `XSS` | Payloads de scripts e inyección de HTML/JS |
| `BRUTE_FORCE` | Ráfagas de intentos fallidos de login desde una misma IP |
| `ENDPOINT_SCAN` | Muchas rutas inexistentes (404) en poco tiempo, como hacen herramientas tipo Nikto |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    APP[Apps monitoreadas] -->|logs HTTP| GW[api-gateway :3000]
    FE[Dashboard React :5173] -->|REST| GW
    GW --> AUTH[auth-service :3001<br/>JWT + RBAC]
    GW --> LOGS[logs-service :3004]
    LOGS -- log.created --> MQ{{RabbitMQ}}
    MQ --> ALERT[alert-service :3002<br/>detección de amenazas]
    ALERT -- threat.detected / alert.created --> MQ
    MQ --> AN[analytics-service :3003<br/>métricas]
    AN <--> R[(Redis)]
    AUTH & LOGS & ALERT & AN --> PG[(PostgreSQL<br/>una BD por servicio)]
    LOGS -. Socket.IO .-> FE
```

### Decisiones de diseño

- **Microservicios orientados a eventos.** Los servicios no se llaman entre sí directamente: se comunican por eventos en RabbitMQ (`log.created`, `threat.detected`, `alert.created`, `metric.update`…). Así, una ráfaga de tráfico no tumba la detección, y se pueden agregar consumidores nuevos sin tocar los existentes.
- **Contratos compartidos.** `packages/shared` centraliza los DTOs, nombres de eventos y enums (tipos de amenaza, severidades, roles) para que productores y consumidores no se desincronicen.
- **Base de datos por servicio.** Un script de inicialización crea una base de datos independiente para cada servicio en la misma instancia de PostgreSQL.
- **RBAC** con tres roles: `admin`, `analyst` y `viewer`.

## 🛠️ Stack

| Capa | Tecnología |
|---|---|
| Servicios | NestJS + TypeScript, `@nestjs/microservices` |
| Mensajería | RabbitMQ (`amqplib`, `amqp-connection-manager`) |
| Datos | PostgreSQL 16, Redis 7 |
| Tiempo real | Socket.IO |
| Frontend | React 18 + TypeScript, Vite, Tailwind CSS, ECharts |
| Monorepo | Turborepo + npm workspaces |
| Infraestructura | Docker Compose |

## 📂 Estructura

```
blackwall/
├── apps/
│   ├── api-gateway/        # Punto de entrada HTTP
│   ├── auth-service/       # JWT + RBAC
│   ├── logs-service/       # Ingesta de logs + WebSockets
│   ├── alert-service/      # Detección de amenazas
│   ├── analytics-service/  # Métricas
│   └── frontend/           # Dashboard React
├── packages/
│   └── shared/             # DTOs, eventos y enums compartidos
├── infra/
│   ├── docker-compose.yml  # PostgreSQL, RabbitMQ, Redis
│   └── postgres-init/      # Crea una BD por servicio
└── turbo.json
```

## 🚀 Cómo ejecutarlo

```bash
git clone https://github.com/RoiBan001/BlackWall.git
cd BlackWall
npm install

# Infraestructura: PostgreSQL, RabbitMQ y Redis
npm run docker:up

# Variables de entorno de cada servicio
for s in api-gateway auth-service alert-service analytics-service logs-service; do
  cp apps/$s/.env.example apps/$s/.env
done

# Todos los servicios en modo desarrollo
npm run dev
```

| Infraestructura | Puerto |
|---|---|
| PostgreSQL | 5432 |
| RabbitMQ / UI de administración | 5672 / 15672 |
| Redis | 6379 |

## 🗺️ Hoja de ruta

- [x] Monorepo con Turborepo y servicios NestJS base
- [x] Contratos compartidos (eventos, DTOs, enums)
- [x] Infraestructura local con Docker Compose
- [ ] auth-service: registro/login con JWT, refresh tokens y guards por rol
- [ ] logs-service: endpoint de ingesta, persistencia y publicación de `log.created`
- [ ] alert-service: reglas de detección (SQLi, XSS, fuerza bruta, escaneo) y creación de alertas
- [ ] analytics-service: contadores en Redis y endpoints de métricas
- [ ] Dashboard en vivo con Socket.IO y gráficas en ECharts
- [ ] Simulador de ataques para demo (y validación con OWASP ZAP / Nikto)
- [ ] Tests unitarios y e2e de las reglas de detección
- [ ] CI con GitHub Actions y despliegue en AWS

## ⚠️ Uso responsable

BlackWall es una herramienta **defensiva**. Las pruebas de ataque (simulador, OWASP ZAP, Nikto) deben hacerse solo contra sistemas propios o con autorización explícita.

## 👤 Autor

**Steban Rivera**, Backend Developer · proyecto académico, Ingeniería de Software (FUMC)
[LinkedIn](https://www.linkedin.com/in/steban-rivera-1565a1346/) · [GitHub](https://github.com/RoiBan001)
