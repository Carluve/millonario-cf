# 🚀 Sabadell Fin-Quest

**Juego Educativo Tipo "Concurso de TV de los 90"** - Estilo Tron/Futurista Corporate

Un proyecto full-stack desplegado en **Cloudflare Workers** que demuestra:
- ✅ **D1** (Base de Datos SQL)
- ✅ **KV Store** (Caché y Base de Conocimiento)
- ✅ **Workers AI** (Llama-3)
- ✅ **Hono.js** (Framework Web)

---

## 📊 Arquitectura

```mermaid
graph TD
    %% Estilos del Banco Sabadell
    classDef sabadell fill:#009ee3,stroke:#fff,stroke-width:2px,color:#fff;
    classDef cloudflare fill:#f38020,stroke:#fff,stroke-width:2px,color:#fff;
    classDef db fill:#2c3e50,stroke:#009ee3,stroke-width:2px,color:#fff;

    User["👤 Cliente / Niño"] -->|HTTPS| CF["☁️ Cloudflare Network"]
    CF -->|Routing| Worker["⚙️ Worker<br/>Hono.js"]
    
    subgraph "Sabadell Fin-Quest App"
        Worker -->|Static Assets| Assets["📂 HTML/CSS<br/>Images"]
        Worker -->|SQL Query| D1["🛢️ D1 Database<br/>Preguntas Quiz"]
        Worker -->|RAG Context| KV["🗄️ KV Store<br/>Base Conocimiento"]
        
        KV -.->|Contexto| AI["🧠 Workers AI<br/>Llama-3 Model"]
        Worker -->|Prompt + Contexto| AI
    end

    class User sabadell;
    class CF,Worker,AI cloudflare;
    class D1,KV db;
```

---

## 🎮 Características

### 1. **Frontend (Hono + HTML/HTMX)**
- **Pantalla Inicio:** Logo con animación "latido", menú principal
- **Selector de Idioma:** ES | EN | CA (siempre visible)
- **Juego:**
  - Pregunta con 4 opciones en forma de hexágono
  - Feedback visual inmediato (Verde ✅ / Rojo ❌)
  - Marcador dinámico de dinero/puntos

### 2. **Base de Datos (D1)**
- Tabla `questions` con preguntas multilíngues
- 3 preguntas por nivel (Fácil/Difícil) por idioma
- Temas: IBAN, Interés Compuesto, Ahorro, etc.

### 3. **Sabadell Sage AI (Workers AI + KV)**
- Botón flotante "AYUDA IA" en la pantalla de juego
- Chat modal donde el usuario puede preguntar
- IA responde usando contexto de KV + Llama-3
- Explica conceptos de forma sencilla para niños/seniors

### 4. **Diseño Visual**
- **Estilo:** Corporate Retro-Futurism (Neon Cyan + Sabadell Blue)
- **Tipografía:** Orbitron + Rajdhani (Google Fonts)
- **Efectos:** Glassmorphism, Neon Glow, Animaciones suaves
- **Fondo:** Imagen `/fondo_1.png` con animación de estrellas

---

## 📁 Estructura del Proyecto

```
sabadell-finance-demo/
├── wrangler.toml           # Configuración de Cloudflare Workers
├── package.json            # Dependencias
├── tsconfig.json           # Configuración TypeScript
├── .gitignore              # Git ignore
├── README.md               # Este archivo
│
├── src/
│   ├── index.ts            # Servidor Hono (rutas principales)
│   ├── views.ts            # Templates HTML
│   └── db.sql              # Schema y datos de prueba
│
├── public/
│   ├── styles.css          # CSS Retro-Futurismo
│   ├── logo.png            # Logo Sabadell
│   └── fondo_1.png         # Fondo animado
│
└── dist/                   # Output compilado (generado)
```

---

## 🛠️ Instalación y Despliegue

### Prerequisites
- Node.js >= 18
- Wrangler CLI (`npm install -g @cloudflare/wrangler`)
- Cuenta Cloudflare con acceso a Workers, D1, KV, y Workers AI

### 1. Clonar y Instalar Dependencias

```bash
git clone https://github.com/tu-repo/sabadell-finance-demo.git
cd sabadell-finance-demo
npm install
```

### 2. Configurar Cloudflare

Edita `wrangler.toml` y reemplaza:
- `database_id` en `[[d1_databases]]` (obtén de tu dashboard)
- `id` en `[[kv_namespaces]]` (obtén de tu dashboard)

```bash
# Login en Cloudflare
wrangler login
```

### 3. Crear Base de Datos

```bash
# Crear D1 database
wrangler d1 create sabadell-quiz

# Ejecutar migraciones
wrangler d1 migrations create sabadell-quiz --file=src/db.sql

# Insertar datos de prueba
wrangler d1 execute sabadell-quiz --file=src/db.sql
```

### 4. Crear KV Namespace

```bash
wrangler kv:namespace create "KNOWLEDGE"
```

### 5. Desarrollo Local

```bash
npm run dev
# Abre http://localhost:8787
```

### 6. Despliegue a Producción

```bash
npm run deploy
```

Tu app estará en: `https://sabadell-finance-demo.cloudflare.app`

---

## 🚀 Rutas Disponibles

| Ruta | Descripción |
|------|-------------|
| `GET /` | Home page con menú |
| `GET /game?lang=es` | Pantalla de juego |
| `GET /instructions?lang=es` | Instrucciones |
| `GET /credits?lang=es` | Créditos |
| `GET /architecture?lang=es` | Diagrama arquitectura (Mermaid.js) |
| `GET /api/question?lang=es&level=1` | Obtener pregunta aleatoria |
| `POST /api/ask-ai` | Chat con IA (JSON: `{question, lang}`) |
| `POST /api/init-knowledge` | Inicializar base de conocimiento en KV |
| `GET /health` | Health check |

---

## 🎨 Paleta de Colores

```css
--sabadell-blue: #009ee3      /* Azul Sabadell */
--neon-cyan: #00d9ff          /* Cian Neón */
--neon-magenta: #ff00ff       /* Magenta */
--metallic-silver: #e8e8e8    /* Plateado */
--dark-bg: #0a0e27            /* Fondo oscuro */
```

---

## 📝 Variables de Entorno

Ninguna requerida para desarrollo local. En producción, Cloudflare inyecta automáticamente:
- `DB` → Binding D1
- `KNOWLEDGE` → Binding KV
- `AI` → Binding Workers AI

---

## 🧠 Sabadell Sage (Workers AI)

El bot IA utiliza **Llama-3-8B-Instruct** para explicar conceptos financieros.

**Ejemplo de flujo:**
1. Usuario pregunta: "¿Qué es una hipoteca?"
2. Worker busca contexto en KV (`KNOWLEDGE`)
3. Crea prompt para Llama-3 con el contexto
4. Llama-3 genera explicación simple en el idioma del usuario
5. Respuesta se devuelve en el chat modal

---

## 🔧 Stack Tecnológico

| Componente | Tecnología |
|-----------|-----------|
| **Runtime** | Cloudflare Workers |
| **Framework** | Hono.js |
| **Base de Datos** | Cloudflare D1 (SQLite) |
| **Caché** | Cloudflare KV |
| **IA** | Workers AI (Meta Llama-3) |
| **Frontend** | HTML + CSS + Vanilla JS |
| **Estilos** | Custom CSS (Glassmorphism) |
| **Fuentes** | Orbitron + Rajdhani (Google Fonts) |

---

## 📊 Métricas D1

```sql
-- Ver todas las preguntas
SELECT COUNT(*) as total FROM questions;

-- Por idioma
SELECT lang, COUNT(*) FROM questions GROUP BY lang;

-- Por nivel
SELECT level, COUNT(*) FROM questions GROUP BY level;
```

---

## 🎓 Contenido Educativo

### Nivel 1 (Fácil)
- ¿Qué es el IBAN?
- Función principal de un banco
- ¿Qué es el ahorro?

### Nivel 2 (Difícil)
- ¿Qué es el interés compuesto?
- Depósito a plazo vs. Cuenta corriente
- ¿Qué es la diversificación?

Disponible en: **Español (ES)**, **Inglés (EN)**, **Catalán (CA)**

---

## 🐛 Troubleshooting

### "Database not found"
```bash
wrangler d1 list
# Asegúrate que el database_id en wrangler.toml sea correcto
```

### "AI model not available"
- Verifica que tengas acceso a Workers AI en tu plan
- Cloudflare requiere plan pago para AI

### "KV not syncing"
```bash
wrangler kv:namespace list
# Recrea el namespace si es necesario
```

---

## 📈 Roadmap

- [ ] Leaderboard global con Workers Analytics
- [ ] Preguntas dinámicas generadas por IA
- [ ] Sistema de logros/badges
- [ ] Integración con Google Analytics
- [ ] Modo multijugador (WebSocket)
- [ ] Más preguntas por nivel
- [ ] Sistema de dificultad adaptativa

---

## 📄 Licencia

MIT License - Libre para usar en proyectos educativos

---

## 👥 Autores

Construido por **Account Manager en Cloudflare** como demo técnica de:
- D1 (Database)
- KV (Cache)
- Workers AI (Machine Learning)
- Hono (Web Framework)

---

## 🔗 Enlaces Útiles

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Hono.js Docs](https://hono.dev/)
- [D1 Documentation](https://developers.cloudflare.com/d1/)
- [Workers AI](https://developers.cloudflare.com/workers-ai/)
- [Mermaid.js](https://mermaid.js.org/)

---

**¡Listos para jugar? 🎮** → `npm run dev`
