# Tienda Inteligente 🛒

Tienda en línea full stack con un asistente inteligente que recomienda productos según la necesidad, búsqueda o presupuesto del usuario, escrito en JavaScript (sin TypeScript).

## Descripción del proyecto

Aplicación de comercio electrónico compuesta por dos servicios independientes:

- **frontend/**: React + Vite + Tailwind CSS. Catálogo, carrito, favoritos y un asistente conversacional.
- **backend/**: Node.js + Express. API REST que expone el catálogo y un agente de recomendaciones cuya lógica es intercambiable (reglas locales o un modelo de IA).

El frontend nunca accede directamente a los datos de productos: toda la información se obtiene a través de los endpoints del backend.

## Tecnologías utilizadas

**Frontend**
- React 19 + Vite
- Tailwind CSS 3
- React Router DOM
- Context API (carrito, favoritos, tema, notificaciones)
- Axios
- LocalStorage (carrito, favoritos, historial de búsquedas)
- Vitest + Testing Library

**Backend**
- Node.js + Express 4
- Autenticación con JWT y bcryptjs
- CORS, dotenv, Helmet, Morgan, express-rate-limit
- Validación de datos y manejo centralizado de errores
- Catálogo, usuarios, pedidos, categorías, inventario y auditoría en archivos JSON temporales
- Vitest (pruebas unitarias)

**Agente de recomendaciones**
- Proveedor local basado en reglas, palabras clave y un sistema de puntuación
- Proveedor Ollama (modelo local, por ejemplo `qwen3:4b`) ya implementado
- Arquitectura preparada para agregar OpenAI o Gemini

## Requisitos previos

- Node.js 18 o superior (se probó con v22)
- npm 9 o superior
- (Opcional) [Ollama](https://ollama.com) instalado localmente si se quiere usar el proveedor de IA en vez del proveedor local

## Instalación

Clona o descarga el proyecto y luego instala cada aplicación por separado.

### Backend

```bash
cd backend
npm install
copy .env.example .env    # en Windows (cmd). En bash: cp .env.example .env
```

### Frontend

```bash
cd frontend
npm install
```

El frontend ya incluye un archivo `.env` con `VITE_API_URL=http://localhost:3001/api`. Ajusta esa URL si el backend corre en otro host o puerto.

## Variables de entorno

### backend/.env

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `PORT` | Puerto del servidor Express | `3001` |
| `NODE_ENV` | Entorno de ejecución | `development` |
| `CORS_ORIGIN` | Origen permitido para CORS (URL del frontend) | `http://localhost:5173` |
| `RECOMMENDATION_PROVIDER` | Proveedor del agente: `local` \| `ollama` \| `openai` \| `gemini` | `local` |
| `OLLAMA_BASE_URL` | URL del servidor de Ollama (solo si el proveedor es `ollama`) | `http://localhost:11434` |
| `OLLAMA_MODEL` | Modelo a usar en Ollama | `qwen3:4b` |
| `RATE_LIMIT_WINDOW_MS` | Ventana de tiempo para el rate limit general | `900000` (15 min) |
| `RATE_LIMIT_MAX` | Máximo de solicitudes por ventana en `/api/*` | `100` |
| `MAX_MESSAGE_LENGTH` | Longitud máxima del mensaje enviado al agente | `500` |
| `JWT_SECRET` | Clave secreta para firmar JWT. Debe configurarse en `.env` | sin valor |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token | `8h` |
| `ADMIN_NAME` | Nombre del administrador inicial para `npm run create-admin` | `Administrador` |
| `ADMIN_EMAIL` | Correo del administrador inicial para `npm run create-admin` | sin valor |
| `ADMIN_PASSWORD` | Password inicial que se cifra con bcrypt en `users.json` | sin valor |

### frontend/.env

| Variable | Descripción | Valor por defecto |
|---|---|---|
| `VITE_API_URL` | URL base de la API del backend | `http://localhost:3001/api` |

## Ejecución en desarrollo

El frontend y el backend se ejecutan por separado, en terminales distintas.

```bash
# Terminal 1
cd backend
npm run create-admin
npm run dev
```

```bash
# Terminal 2
cd frontend
npm run dev
```

- Backend: http://localhost:3001
- Frontend: http://localhost:5173

Verifica que el backend esté activo visitando `http://localhost:3001/api/health`.

## Pruebas

```bash
# Backend (Vitest)
cd backend
npm test

# Frontend (Vitest + Testing Library)
cd frontend
npm test
```

## Autenticación y panel administrativo

El backend usa JWT para sesión y bcryptjs para almacenar passwords cifrados. Antes de iniciar sesión configura `JWT_SECRET`, `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `backend/.env`, luego crea el administrador inicial:

```bash
cd backend
npm run create-admin
```

Rutas principales:

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/api/auth/login` | Público | Devuelve `token` y usuario sin password |
| GET | `/api/auth/profile` | Usuario autenticado | Valida token y devuelve perfil |
| POST | `/api/auth/logout` | Usuario autenticado | Cierra la sesión del cliente |
| GET | `/api/admin/dashboard` | ADMIN | Estadísticas del panel |
| GET/POST/PUT/PATCH/DELETE | `/api/admin/products` | ADMIN | Gestión de productos |
| GET/POST/PUT/PATCH/DELETE | `/api/admin/categories` | ADMIN | Gestión de categorías |
| GET/POST | `/api/admin/inventory` | ADMIN | Inventario y movimientos |
| GET/PATCH | `/api/admin/orders` | ADMIN | Pedidos y cambios de estado |
| GET/POST/PUT/PATCH/DELETE | `/api/admin/users` | ADMIN | Usuarios y roles |
| GET | `/api/admin/audit` | ADMIN | Auditoría. Admite `action` y `adminId` |
| GET/PUT | `/api/admin/settings` | ADMIN | Configuración general de la tienda |

En frontend, `/login` autentica y redirige por rol. `/admin` y sus subrutas están protegidas con `AdminRoute`.

### Pagos

El checkout permite seleccionar tarjeta, transferencia bancaria o pago contra entrega. En este entorno local el pago con tarjeta es simulado: valida campos y registra el pedido como `PAID`, pero no procesa cargos reales ni almacena CVV o numero completo. La transferencia queda como `REQUIRES_REVIEW` y el pago contra entrega como `PENDING`.

## Estructura de carpetas

```
tienda-inteligente/
├── backend/
│   ├── src/
│   │   ├── config/          # Variables de entorno centralizadas
│   │   ├── controllers/     # Controladores de productos y recomendaciones
│   │   ├── data/             # products.json (catálogo)
│   │   ├── middleware/      # errorHandler, notFound, validateRequest
│   │   ├── routes/          # Definición de endpoints
│   │   ├── services/
│   │   │   ├── providers/   # RecommendationProvider, LocalRecommendationProvider, OllamaRecommendationProvider
│   │   │   ├── productService.js
│   │   │   └── recommendationService.js
│   │   ├── utils/           # extractKeywords, extractBudget, recommendationRules, relevanceScore
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # layout, products, cart, recommendations, common
    │   ├── context/         # CartContext, FavoritesContext, ThemeContext
    │   ├── hooks/           # useProducts, useCart, useRecommendations, etc.
    │   ├── pages/           # Home, Catalog, ProductDetail, Cart, Favorites, Assistant, Checkout, 404
    │   ├── services/        # api.js, productService.js, recommendationService.js
    │   ├── utils/           # currency, storage, productFilters
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env
    └── package.json
```

## Endpoints disponibles

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servidor y proveedor de IA activo |
| GET | `/api/products` | Lista de productos. Admite `category`, `subcategory`, `brand`, `minPrice`, `maxPrice`, `sort` (`price-asc`\|`price-desc`\|`rating`), `inStock`, `minRating` |
| GET | `/api/products/:id` | Detalle de un producto, incluye `relatedProductsData` |
| GET | `/api/products/category/:category` | Productos de una categoría |
| GET | `/api/products/search?q=texto` | Búsqueda por nombre, descripción, categoría, marca o tags |
| GET | `/api/products/complementary?ids=1,2,3` | Productos complementarios a un conjunto de ids (usado por el carrito) |
| GET | `/api/categories` | Categorías disponibles con conteo de productos |
| POST | `/api/recommendations` | Envía `{ "message": "..." }` y devuelve la respuesta del agente |

Todas las respuestas siguen el formato `{ success, data, count? }` o, en caso de error, `{ success: false, error: { message, statusCode, details? } }`.

## Funcionamiento del agente de recomendaciones

El agente analiza el mensaje del usuario en 5 pasos:

1. **Extracción de palabras clave** (`extractKeywords.js`): elimina stopwords y palabras demasiado genéricas.
2. **Extracción de presupuesto** (`extractBudget.js`): detecta "menos de", "máximo", "entre X y Y", montos con o sin símbolo de moneda.
3. **Detección de categoría e intención** (`recommendationRules.js`): compara las palabras del mensaje contra un mapa de palabras clave por categoría del catálogo real.
4. **Búsqueda y puntuación** (`relevanceScore.js`): cada producto activo y con stock recibe una puntuación según coincidencias de nombre (+10), categoría (+8), subcategoría (+7), tags (+5), descripción (+3), especificaciones (+5), producto destacado (+2), relación con otro producto (+4) y ajuste por presupuesto (+5 dentro de rango, -3 levemente sobre, -10 muy sobre). Los productos sin ninguna coincidencia de contenido reciben 0 puntos, sin importar si están destacados o dentro de presupuesto.
5. **Construcción de la respuesta**: se seleccionan hasta 3 recomendaciones principales, 3 alternativas y 4 complementarias (basadas en `complementaryCategories`), se calcula el total estimado y se genera una explicación por producto.

### Proveedores de recomendaciones

La lógica de "entender" el mensaje está detrás de la interfaz `RecommendationProvider`:

```javascript
class RecommendationProvider {
  async generateRecommendations(message) {
    throw new Error('Método no implementado');
  }
}
```

- **`LocalRecommendationProvider`**: usa únicamente reglas y palabras clave (sin dependencias externas).
- **`OllamaRecommendationProvider`**: usa un modelo local vía [Ollama](https://ollama.com) (probado con `qwen3:4b` y `qwen3:8b`) para interpretar la intención, categoría y palabras clave del mensaje. La categoría detectada localmente tiene prioridad sobre la del modelo (más confiable porque conoce las categorías reales del catálogo); si Ollama no responde, hay fallback automático al proveedor local. La búsqueda de productos y el cálculo de relevancia siempre son deterministas sobre `products.json`, el modelo nunca inventa productos.

El proveedor activo se selecciona con la variable `RECOMMENDATION_PROVIDER` en `backend/.env`.

### Cómo integrar una IA real posteriormente

Para agregar OpenAI o Gemini:

1. Crear `backend/src/services/providers/OpenAIRecommendationProvider.js` (o `Gemini...`) que extienda `RecommendationProvider` e implemente `generateRecommendations(message)`, similar a `OllamaRecommendationProvider.js`.
2. Dentro de esa función, generar un objeto de análisis (`{ originalMessage, keywords, budget, category, intent, isAmbiguous, relatedToIds }`) y pasarlo a `recommendationService.buildRecommendationResponse(analysis)` — esta función ya contiene toda la lógica de búsqueda, puntuación y armado de la respuesta, compartida por todos los proveedores.
3. Registrar el nuevo proveedor en `backend/src/services/providers/index.js` (agregar el `case` correspondiente en el switch).
4. Cambiar `RECOMMENDATION_PROVIDER` en `.env` al nombre del nuevo proveedor.

Para usar Ollama con otro modelo, solo cambia `OLLAMA_MODEL` en `.env` (por ejemplo `qwen3:8b`) sin reiniciar código.

## Ejemplos de solicitudes al agente

```bash
curl -X POST http://localhost:3001/api/recommendations \
  -H "Content-Type: application/json" \
  -d "{\"message\": \"Necesito una computadora para editar videos\"}"
```

```json
{
  "message": "Quiero una laptop para programar por menos de Q8000"
}
```

```json
{
  "message": "Busco una cámara para grabar videos de YouTube"
}
```

Otros ejemplos: "Necesito equipo para comenzar a hacer ejercicio en casa", "Quiero comprar una guitarra para principiantes", "Necesito mejorar mi espacio de trabajo".

## Notas de seguridad

- El endpoint `/api/recommendations` tiene un límite de solicitudes más estricto (15 por minuto por IP) que el resto de la API, ya que puede invocar un modelo de IA externo.
- El login tiene un rate limit dedicado para mitigar fuerza bruta.
- Las rutas administrativas requieren `Authorization: Bearer <token>` y rol `ADMIN`.
- Las passwords se guardan cifradas con bcryptjs y nunca se devuelven en respuestas HTTP.
- Las acciones administrativas importantes se registran en `backend/src/data/auditLog.json` y se consultan desde `/admin/audit`.
- Todas las entradas de texto se sanitizan (remoción básica de HTML) antes de procesarse.
- El body de las solicitudes tiene un límite de 100kb; el JSON malformado devuelve un 400 controlado.
