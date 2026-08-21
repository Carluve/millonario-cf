# ¿Quién quiere ser Millonario? — Cloudflare AI Demo

Demo de educación financiera construida íntegramente sobre la plataforma Cloudflare. Replica la mecánica del programa de TV "¿Quién quiere ser Millonario?" con 15 preguntas de trivia financiera, comodines interactivos y un asistente de IA integrado.

**Live demo →** https://millonario.carluve.workers.dev

---

## Arquitectura

```
Browser
  │
  ▼
Cloudflare Network
  │
  ├─ Turnstile ──────────── Bot protection en la home
  │
  ▼
Worker "millonario" (Hono.js + TypeScript)
  │
  ├─ D1 "millonario-quiz" ─ Preguntas del quiz (SQL en el edge)
  ├─ Vectorize ──────────── "millonario-knowledge": 48 fragmentos ES/EN/CA
  │    └─ bge-m3 ────────── Embeddings multilingües (1024 dim, cosine)
  ├─ KV "KNOWLEDGE" ─────── Respaldo de contexto si Vectorize falla
  │
  ├─ Caché ON  ─ AI Gateway "millonario-gw" ─┐
  │                                          ├─ Workers AI (modelo seleccionable)
  └─ Caché OFF ─ llamada directa (streaming) ┘
```

## Inferencia

El asistente permite elegir modelo en caliente entre cuatro proveedores
(Llama 3.3 70B por defecto, Llama 4 Scout, GPT-OSS 120B y Qwen 3.8). El modelo
llega en la petición pero se valida contra una lista blanca en el servidor.

**Caché y streaming no se pueden tener a la vez**, y el interruptor del chat lo
enseña en vivo:

| | Camino | Primer token | Repetir la pregunta |
|---|---|---|---|
| Caché **OFF** | Worker → Workers AI | ~900 ms, token a token | vuelve a generar |
| Caché **ON** | Worker → AI Gateway → Workers AI | respuesta entera | ~13 ms |

El AI Gateway necesita acumular la respuesta completa para poder almacenarla,
así que anula el streaming. Medido en producción: con gateway, 75 eventos SSE
repartidos en 2 ms tras 6,4 s de espera; sin él, 64 eventos repartidos en 3,5 s.

> La respuesta en streaming se sirve con `Cache-Control: no-cache, no-transform`.
> Sin `no-transform`, Cloudflare comprime la respuesta y para comprimirla la
> acumula, con lo que los tokens dejan de llegar repartidos.

## Cloudflare AI Search (producto gestionado)

Además del RAG propio sobre Vectorize, el sitio embebe **Cloudflare AI Search**.
Los dos conviven a propósito: uno lo hemos escrito nosotros, el otro lo resuelve
el producto. Mismo corpus, mismas preguntas, esfuerzos muy distintos.

| | Asistente del juego | Cloudflare AI Search |
|---|---|---|
| Recuperación | Código nuestro: embeddings bge-m3 + Vectorize | Gestionada por el producto |
| Fuente | 48 fragmentos en `src/knowledge.ts` | 48 documentos en R2 `millonario-knowledge-docs` |
| Interfaz | Widget propio (HTML/CSS/JS a mano) | Web Components oficiales |
| Dónde | Burbuja izquierda en `/game` | Burbuja derecha en todo el sitio y `/ask` |

Instancia: `millonario` (tipo `r2`, embeddings `@cf/baai/bge-m3`, generación
`@cf/meta/llama-3.3-70b-instruct-fp8-fast`, a través del gateway `millonario-gw`).

Los componentes se cargan desde el endpoint público de la instancia y llaman a
`POST /search` y `POST /chat/completions` sobre esa misma base. Ojo: la
documentación pública menciona un endpoint `/ask` que **no existe** en el
endpoint desplegado; las rutas reales se leen en el propio bundle.

```html
<script type="module"
  src="https://<PUBLIC_ENDPOINT_ID>.search.ai.cloudflare.com/assets/v0.0.40/search-snippet.es.js"></script>

<chat-bubble-snippet api-url="https://<PUBLIC_ENDPOINT_ID>.search.ai.cloudflare.com" theme="dark"></chat-bubble-snippet>
<chat-page-snippet   api-url="https://<PUBLIC_ENDPOINT_ID>.search.ai.cloudflare.com" theme="dark"></chat-page-snippet>
```

La inyección se hace en un solo punto del router (`withAiSearch` en
`src/aisearch.ts`), no en cada vista.

El `system_prompt_ai_search` de la instancia lleva la regla de idioma escrita en
los tres idiomas. Sin ella el modelo respondía en español a preguntas en inglés,
arrastrado por el idioma dominante del corpus.

## Cargar el corpus del RAG

```bash
npx wrangler vectorize create millonario-knowledge --dimensions=1024 --metric=cosine
npx wrangler vectorize create-metadata-index millonario-knowledge --property-name=lang --type=string
npx wrangler secret put SEED_KEY          # elige un valor largo y aleatorio
curl -X POST https://<tu-worker>/api/admin/seed-rag -H "x-seed-key: <SEED_KEY>"
```

La ruta de carga responde 404 si `SEED_KEY` no está configurado o la cabecera no
coincide, para no dejar una escritura abierta en una URL pública.


## Servicios Cloudflare utilizados

| Servicio | Uso |
|---|---|
| **Workers** | Runtime principal (Hono.js, TypeScript) |
| **D1** | Base de datos SQL con preguntas del quiz en ES/EN/CA |
| **Vectorize** | Índice semántico del corpus de educación financiera (RAG a mano) |
| **AI Search** | RAG gestionado sobre R2, con chat page y chat bubble embebidos |
| **R2** | `millonario-knowledge-docs`: fuente que indexa AI Search |
| **KV** | Respaldo de contexto si Vectorize no responde |
| **Workers AI** | Asistente financiero, modelo seleccionable en la UI |
| **AI Gateway** | Caché y observabilidad de llamadas a la IA (`millonario-gw`) |
| **Turnstile** | Protección anti-bot en la página de inicio |
| **Assets** | Servicio de estáticos (CSS, SVG) |

## Características del juego

- **15 preguntas** con escalera de premios hasta €1.000.000
- **3 idiomas**: Español, Inglés, Catalán
- **3 comodines**: 50:50 · Llamada a un amigo · Consultar al público
- **Salvavidas garantizados** en pregunta 5 (€1.000) y 10 (€32.000)
- **Asistente IA** flotante con streaming, RAG sobre Vectorize y selector de modelo
- **Panel de métricas** en vivo: modelo, tiempo al primer token y fragmentos recuperados
- **Verificación Turnstile** antes de iniciar el juego

---

## Setup local

### Requisitos

- Node.js 20+
- Una cuenta Cloudflare con Workers habilitado

### 1. Instalar dependencias

```bash
npm install
```

### 2. Crear recursos en Cloudflare

```bash
# Base de datos D1
npx wrangler d1 create millonario-quiz

# KV Namespace
npx wrangler kv namespace create millonario-knowledge
```

Actualiza `wrangler.toml` con los IDs generados.

### 3. Poblar la base de datos

```bash
npm run db:seed
```

### 4. Configurar el secret de Turnstile

```bash
npm run secret:turnstile
# Pega el Secret Key de tu widget Turnstile cuando te lo pida
```

### 5. Inicializar la base de conocimiento (RAG)

```bash
# Después de arrancar el worker en local o desplegarlo:
curl -X POST http://localhost:8787/api/init-knowledge?lang=es
curl -X POST http://localhost:8787/api/init-knowledge?lang=en
curl -X POST http://localhost:8787/api/init-knowledge?lang=ca
```

### 6. Desarrollo local

```bash
npm run dev
# → http://localhost:8787
```

### 7. Despliegue

```bash
npm run deploy
```

---

## Variables de entorno

| Variable | Dónde | Descripción |
|---|---|---|
| `AI_GATEWAY_ID` | `wrangler.toml [vars]` | ID del AI Gateway (`millonario-gw`) |
| `TURNSTILE_SECRET` | Cloudflare Secret | Secret key del widget Turnstile |
| `CLOUDFLARE_API_TOKEN` | GitHub Secret | Para el workflow de CI/CD |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Secret | Para el workflow de CI/CD |

> **Nunca** commits secrets en el repositorio. Usa `wrangler secret put` para producción y `.dev.vars` para desarrollo local.

### `.dev.vars` (desarrollo local, ignorado por git)

```ini
TURNSTILE_SECRET=your_turnstile_secret_key
```

---

## Estructura del proyecto

```
millonario-cf/
├── src/
│   ├── index.ts          # Worker principal — rutas y APIs (Hono.js)
│   ├── views.ts          # Templates HTML (Home, Game, Instructions, Architecture)
│   ├── monetization.ts   # Lógica de planes y límites de uso
│   ├── utils.ts          # Tipos y helpers compartidos
│   └── db.sql            # Schema D1 + datos semilla (27 preguntas)
├── public/
│   ├── styles.css        # Design system completo (dark + gold)
│   └── logo.svg          # Logo SVG del juego
├── .github/workflows/
│   └── deploy.yml        # CI/CD — deploy automático a Workers
├── wrangler.toml         # Configuración de Cloudflare
└── package.json
```

---

## API Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/` | Home con Turnstile |
| `GET` | `/game` | Página del juego |
| `GET` | `/instructions` | Instrucciones |
| `GET` | `/architecture` | Diagrama de arquitectura |
| `GET` | `/api/question` | Pregunta aleatoria `?lang=es&level=1` |
| `POST` | `/api/ask-ai` | Consulta al asistente IA |
| `POST` | `/api/verify-turnstile` | Verificación server-side del token Turnstile |
| `POST` | `/api/init-knowledge` | Inicializa el contexto RAG en KV |
| `GET` | `/health` | Health check |

---

## Tecnologías

- **Runtime**: Cloudflare Workers (V8 isolates)
- **Framework**: [Hono.js](https://hono.dev) v4
- **Lenguaje**: TypeScript
- **IA**: `@cf/meta/llama-3.1-8b-instruct` vía Workers AI
- **Fuentes**: Cinzel + Inter (Google Fonts)

---

## Licencia

MIT
