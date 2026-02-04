# 🏗️ ARQUITECTURA - Documentación Técnica Detallada

## 📊 Vista General

```
┌─────────────────────────────────────────────────────────────┐
│                    Cloudflare Global Network                │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                     Cloudflare Worker                        │
│              (Hono.js Framework Runtime)                     │
├─────────────────────────────────────────────────────────────┤
│  Routes:                                                     │
│  • GET  / (Home Page)                                       │
│  • GET  /game (Game Interface)                              │
│  • GET  /architecture (Mermaid Diagram)                     │
│  • POST /api/ask-ai (AI Chat)                               │
│  • GET  /api/question (Quiz Data)                           │
│  • POST /api/init-knowledge (KV Setup)                      │
└─────────────────────────────────────────────────────────────┘
    ↓                    ↓                    ↓
┌──────────┐     ┌──────────────┐     ┌──────────────┐
│ D1 (SQL) │     │  KV (Cache)  │     │ Workers AI   │
│ Database │     │  Namespace   │     │  Llama-3-8B  │
│          │     │              │     │              │
│Questions │     │ Knowledge    │     │AI Inference  │
│Table     │     │Base (JSON)   │     │Engine        │
└──────────┘     └──────────────┘     └──────────────┘
```

---

## 🗄️ Base de Datos (D1)

### Schema

```sql
CREATE TABLE questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    level INTEGER NOT NULL,              -- 1=Easy, 2=Hard, 3=Expert
    lang TEXT NOT NULL,                  -- 'es', 'en', 'ca'
    question TEXT NOT NULL,              -- La pregunta
    option_a TEXT NOT NULL,              -- Opción A
    option_b TEXT NOT NULL,              -- Opción B
    option_c TEXT NOT NULL,              -- Opción C
    option_d TEXT NOT NULL,              -- Opción D
    answer TEXT NOT NULL,                -- 'a', 'b', 'c', o 'd'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Índices para optimización
CREATE INDEX idx_lang_level ON questions(lang, level);
CREATE INDEX idx_lang ON questions(lang);
```

### Contenido Actual

```
27 preguntas totales:
├── Español (ES): 9 preguntas
│   ├── Nivel 1 (Fácil): 3 preguntas
│   └── Nivel 2 (Difícil): 3 preguntas
├── English (EN): 9 preguntas
│   ├── Level 1 (Easy): 3 questions
│   └── Level 2 (Hard): 3 questions
└── Català (CA): 9 preguntas
    ├── Nivel 1 (Fàcil): 3 preguntas
    └── Nivel 2 (Difícil): 3 preguntas
```

### Consultas Comunes

```sql
-- Obtener pregunta aleatoria
SELECT * FROM questions WHERE lang=? AND level=? ORDER BY RANDOM() LIMIT 1;

-- Contar preguntas
SELECT COUNT(*) FROM questions;

-- Por idioma y nivel
SELECT COUNT(*) FROM questions WHERE lang='es' AND level=1;
```

---

## 🔐 KV Namespace (KNOWLEDGE)

### Propósito

Almacenar contexto de educación financiera para que Llama-3 lo use como referencia (RAG - Retrieval Augmented Generation).

### Estructura

```json
{
  "context_es": {
    "iban": "IBAN significa Número de Cuenta Bancaria...",
    "interes_compuesto": "El interés compuesto es...",
    "ahorro": "El ahorro es la acción de guardar dinero..."
  },
  "context_en": {
    "iban": "IBAN stands for International Bank Account...",
    "compound_interest": "Compound interest is...",
    "savings": "Savings is the act of putting money..."
  },
  "context_ca": {
    "iban": "IBAN significa Número de Compte...",
    "interes_compost": "L'interès compost és...",
    "estalvi": "L'estalvi és l'acció de guardar..."
  }
}
```

### Operaciones

```javascript
// Guardar
await KNOWLEDGE.put('context_es', JSON.stringify({...}), { 
  expirationTtl: 86400 // 24 horas
});

// Obtener
const context = await KNOWLEDGE.get('context_es');

// Eliminar
await KNOWLEDGE.delete('context_es');

// Listar
const keys = await KNOWLEDGE.list();
```

---

## 🧠 Workers AI Integration

### Modelo: Meta Llama-3-8B-Instruct

```javascript
const response = await AI.run('@cf/meta/llama-3-8b-instruct', {
  messages: [
    {
      role: 'system',
      content: 'Eres Sabadell Sage, un asistente educativo...'
    },
    {
      role: 'user',
      content: '¿Qué es una hipoteca?'
    }
  ]
});

// Response structure
{
  result: {
    response: "Una hipoteca es un préstamo...",
    shape: "text"
  }
}
```

### Límites

- **Tokens por request:** ~2048 (máx)
- **Respuesta máxima:** ~1024 tokens
- **Tiempo máximo:** 30s por request
- **Disponibilidad:** Solo en planes pagos

### Prompting Strategy

```
System Prompt (Sabadell Sage):
├── Identidad: "Sabadell Sage, asistente educativo"
├── Audiencia: "Niños y seniors (simplificar)"
├── Idioma: Dinámico (es/en/ca)
├── Contexto: Inyectado desde KV (base de conocimiento)
└── Límite: Respuestas cortas (<200 palabras)

User Prompt:
└── Pregunta del usuario (sanitizada)
```

---

## 🎨 Frontend Architecture

### Single Page App (SPA) Pattern

```html
HTML Structure:
├── Home Page (/)
│   ├── Logo (pulse animation)
│   ├── Language Switcher (ES|EN|CA)
│   └── Menu Buttons (Play, Instructions, etc.)
│
├── Game Page (/game)
│   ├── Header (Score Board)
│   ├── Question Panel
│   ├── Options Grid (4 hexagon buttons)
│   ├── Action Buttons
│   └── AI Help Modal (hidden by default)
│
├── Architecture Page (/architecture)
│   └── Mermaid Diagram (rendered client-side)
│
└── Static Pages
    ├── Instructions (/instructions)
    └── Credits (/credits)
```

### Client-Side Logic

```javascript
// Game.js (Embedded in HTML)
│
├── loadQuestion()
│   └── Fetch /api/question?lang=es&level=1
│
├── renderQuestion(data)
│   └── Update DOM with question and options
│
├── selectOption(selected)
│   ├── Compare with correct answer
│   ├── Add CSS class (correct/incorrect)
│   ├── Update score
│   └── Load next question after delay
│
└── askAI(question)
    └── Fetch /api/ask-ai (POST)
        └── Render response in modal
```

---

## 🔄 Request/Response Flow

### Quiz Question Flow

```
User clicks "JUGAR"
  ↓
GET /game?lang=es
  ↓
Hono renders HTML + JavaScript
  ↓
JS executes loadQuestion()
  ↓
GET /api/question?lang=es&level=1
  ↓
D1 Query: SELECT * FROM questions WHERE lang='es' AND level=1 ORDER BY RANDOM()
  ↓
Return JSON: {id, question, option_a, option_b, option_c, option_d, answer}
  ↓
JavaScript renderQuestion(data)
  ↓
Display question + 4 hex buttons
  ↓
User clicks answer
  ↓
selectOption() checks if correct
  ↓
CSS animation (green ✓ or red ✗)
  ↓
Update score
  ↓
Repeat
```

### AI Help Flow

```
User clicks "AYUDA IA"
  ↓
Modal opens (AI Chat)
  ↓
User types: "¿Qué es una hipoteca?"
  ↓
Click "Enviar"
  ↓
POST /api/ask-ai
  {
    "question": "¿Qué es una hipoteca?",
    "lang": "es"
  }
  ↓
Hono Handler:
  1. Get context from KV: KNOWLEDGE.get('context_es')
  2. Build system prompt with context
  3. Send to Workers AI:
     - System: "Eres Sabadell Sage..."
     - User: "¿Qué es una hipoteca?"
  ↓
Llama-3-8B generates response
  ↓
Return JSON:
  {
    "answer": "Una hipoteca es un préstamo...",
    "confidence": "high"
  }
  ↓
JavaScript appends to chat history
  ↓
User sees response in modal
```

---

## 📊 Routing Table

| Method | Path | Handler | Binding | Response |
|--------|------|---------|---------|----------|
| GET | `/` | getHomePage | - | HTML |
| GET | `/game` | getGamePage | - | HTML |
| GET | `/instructions` | getInstructionsPage | - | HTML |
| GET | `/credits` | getCreditsPage | - | HTML |
| GET | `/architecture` | getArchitecturePage | - | HTML (Mermaid) |
| GET | `/api/question` | queryDB | DB | JSON |
| POST | `/api/ask-ai` | callAI | AI, KV | JSON |
| POST | `/api/init-knowledge` | initKV | KV | JSON |
| GET | `/health` | health check | - | JSON |
| GET | `/styles.css` | static | - | CSS |
| GET | `/logo.png` | static | - | PNG |
| GET | `/fondo_1.png` | static | - | PNG |

---

## 🔐 Security Considerations

### Input Validation

```typescript
// User question sanitization
const question = sanitizeInput(userInput);
// Removes <>, limits length to 500 chars

// Query parameterization (using .bind())
await DB.prepare(
  'SELECT * FROM questions WHERE lang = ? AND level = ?'
).bind(lang, level).all();
// Prevents SQL injection
```

### CORS & Headers

- Cloudflare Workers maneja CORS automáticamente
- Respuestas incluyen:
  - `Content-Type: application/json` (APIs)
  - `Content-Type: text/html` (Pages)

### Rate Limiting

Configurar en Cloudflare Dashboard:
- API calls: 100/min por IP
- AI requests: 10/min (due to token limits)

---

## 📈 Performance Optimization

### D1 Query Optimization

```sql
-- ❌ SIN ÍNDICE (Lento)
SELECT * FROM questions WHERE lang = 'es' AND level = 1;

-- ✅ CON ÍNDICE (Rápido)
CREATE INDEX idx_lang_level ON questions(lang, level);
```

### KV Caching

```javascript
// Cache la respuesta del AI por 1 hora
const cacheKey = `ai_answer_${hashQuestion(question)}`;
const cached = await KV.get(cacheKey);

if (cached) {
  return cached; // Respuesta instantánea
} else {
  const response = await AI.run(...);
  await KV.put(cacheKey, response, { expirationTtl: 3600 });
  return response;
}
```

### Static Asset Caching

```javascript
// CSS y imágenes servidas con cache headers
app.use('/public/*', serveStatic({ 
  root: '.',
  rewriteRequestPath: (path) => path.replace(/^\/public/, ''),
}));

// Cloudflare CDN cachea automáticamente assets estáticos
```

---

## 🧪 Testing Endpoints

### Manual Testing

```bash
# Test pregunta (Spanish)
curl "http://localhost:8787/api/question?lang=es&level=1"

# Test AI
curl -X POST http://localhost:8787/api/ask-ai \
  -H "Content-Type: application/json" \
  -d '{"question":"¿Qué es el IBAN?","lang":"es"}'

# Health check
curl http://localhost:8787/health
```

### Automated Testing

Ver `scripts/test-api.sh` para suite completa de tests.

---

## 🚀 Escalabilidad

### Load

- Workers: 10,000+ requests/segundo (escala automática)
- D1: 1,000+ queries/segundo (SQLite límite)
- KV: 1,000,000+ reads/segundo
- AI: Limitado por tokens (~60 requests/minuto)

### Bottleneck: Workers AI

El cuello de botella está en Workers AI (Llama-3 tiene límites de tokens).

**Soluciones:**
1. Cache de respuestas en KV (ya implementado)
2. Implementar queue para batching
3. Usar modelo más pequeño (pero menos capabilities)
4. Limitar AI solo a usuarios premium

---

## 📋 Checklist de Deployment

- [ ] `wrangler.toml` con IDs correctos
- [ ] D1 database creada y poblada
- [ ] KV namespace creada
- [ ] `npm install` ejecutado
- [ ] `npm run build` sin errores
- [ ] `npm run dev` funciona localmente
- [ ] Todas las rutas testeadas
- [ ] `npm run deploy` exitoso
- [ ] URLs de producción responsive
- [ ] IA respondiendo correctamente

---

## 📚 Referencias

- [Hono.js Docs](https://hono.dev/)
- [Cloudflare Workers API](https://developers.cloudflare.com/workers/runtime-apis/)
- [D1 Documentation](https://developers.cloudflare.com/d1/)
- [Workers AI Guide](https://developers.cloudflare.com/workers-ai/)
- [Llama-3 Model Card](https://huggingface.co/meta-llama/Llama-2-7b-chat)
- [Mermaid.js Syntax](https://mermaid.js.org/)
