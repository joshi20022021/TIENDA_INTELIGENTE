# Backend - Tienda Inteligente

API REST en Node.js + Express que expone el catalogo, autenticacion, administracion y agente de recomendaciones.

Para la documentacion completa del proyecto (frontend + backend, endpoints, variables de entorno y funcionamiento del agente) ver el [README.md de la raiz](../README.md).

## Comandos

```bash
npm install          # Instalar dependencias
npm run dev          # Levantar el servidor con nodemon
npm start            # Levantar el servidor sin recarga automatica
npm run create-admin # Crear el administrador inicial desde variables de entorno
npm test             # Ejecutar pruebas con Vitest
```

## Estructura

```text
src/
|-- config/env.js               # Variables de entorno centralizadas
|-- controllers/                # Controladores publicos, auth y administracion
|-- data/                       # JSON temporal: productos, usuarios, pedidos, auditoria
|-- middleware/                 # auth, admin, errorHandler, notFound, validateRequest
|-- routes/                     # Rutas publicas, auth y /api/admin/*
|-- services/
|   |-- providers/              # RecommendationProvider, LocalRecommendationProvider, OllamaRecommendationProvider
|   |-- auditService.js
|   |-- authService.js
|   |-- productService.js
|   `-- recommendationService.js
|-- utils/                      # fileDatabase, JWT y utilidades del agente
|-- app.js                      # Configuracion de Express y middlewares
`-- server.js                   # Arranque del servidor
```

## Variables de entorno

Ver `.env.example` para la lista completa. Para autenticacion se debe definir `JWT_SECRET`. Para crear el administrador inicial se usan `ADMIN_NAME`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`.

## Seguridad y auditoria

- `POST /api/auth/login` usa bcryptjs para validar passwords y JWT para emitir sesiones.
- Las rutas `/api/admin/*` requieren `authMiddleware` y `adminMiddleware`.
- El login tiene rate limit dedicado; el resto de `/api/*` tiene rate limit general.
- Las acciones administrativas se registran en `src/data/auditLog.json`.
- `GET /api/admin/audit` permite consultar el historial con filtros `action` y `adminId`.
- `GET /api/admin/settings` y `PUT /api/admin/settings` administran la configuracion general de la tienda.
