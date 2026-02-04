# 📋 DEPLOYMENT GUIDE - Sabadell Fin-Quest

Guía completa para desplegar la aplicación en Cloudflare Workers.

---

## ⏱️ Tiempo Estimado: 15-20 minutos

---

## 📋 Checklist Pre-Despliegue

- [ ] Tienes acceso a Cloudflare Dashboard
- [ ] Node.js >= 18 instalado
- [ ] Git configurado
- [ ] Plan Cloudflare con acceso a Workers (Free+)
- [ ] Plan Cloudflare con acceso a Workers AI (Pago)

---

## 🔧 PASO 1: Instalar Herramientas

```bash
# Instalar Wrangler CLI globalmente
npm install -g @cloudflare/wrangler

# Verificar versión
wrangler --version
# Output: wrangler 3.26.0 (o similar)
```

---

## 📁 PASO 2: Clonar Repositorio

```bash
# Clonar (o navegar a la carpeta existente)
git clone https://github.com/tu-user/sabadell-finance-demo.git
cd sabadell-finance-demo

# Instalar dependencias npm
npm install
```

---

## 🔐 PASO 3: Autenticar con Cloudflare

```bash
# Login en Cloudflare
wrangler login

# Se abrirá un navegador. Autoriza el acceso.
# Verificar autenticación:
wrangler whoami
# Output: Account: tu-email@example.com
```

---

## 🛢️ PASO 4: Crear Base de Datos D1

### Opción A: Desde CLI (Recomendado)

```bash
# Crear database D1
wrangler d1 create sabadell-quiz

# Output similar a:
# ✓ Creating database 'sabadell-quiz'
# Database ID: xxx-xxx-xxx-xxx
```

**Copia el `database_id` que aparece.**

### Opción B: Desde Dashboard Cloudflare

1. Ve a: https://dash.cloudflare.com
2. Workers & Pages → D1 → Create database
3. Nombre: `sabadell-quiz`
4. Copia el Database ID

### Actualizar wrangler.toml

```bash
# Reemplaza 'your-db-id' con el ID real
# Edita wrangler.toml:
```

```toml
[[d1_databases]]
binding = "DB"
database_name = "sabadell-quiz"
database_id = "AQUI_TU_DB_ID"  # ← Reemplaza esto
```

---

## 💾 PASO 5: Crear KV Namespace

```bash
# Crear namespace KV
wrangler kv:namespace create "KNOWLEDGE"

# Output similar a:
# ✓ Created namespace 'sabadell-finance-demo-KNOWLEDGE'
# Namespace ID: xxx-xxx-xxx-xxx
```

**Copia el `Namespace ID`.**

### Actualizar wrangler.toml

```toml
[[kv_namespaces]]
binding = "KNOWLEDGE"
id = "AQUI_TU_KV_ID"  # ← Reemplaza esto
```

---

## 🧠 PASO 6: Verificar Acceso a Workers AI

```bash
# Verificar que tengas acceso a AI
wrangler ai-list

# Si no funciona, debes estar en plan pago de Cloudflare
```

---

## 📊 PASO 7: Migrar Base de Datos (Seed)

```bash
# Crear tabla y insertar datos de prueba
wrangler d1 execute sabadell-quiz --file=src/db.sql

# Verificar que los datos se insertaron:
wrangler d1 execute sabadell-quiz --command="SELECT COUNT(*) as total FROM questions;"

# Output:
# ┌─────────┐
# │ total   │
# ├─────────┤
# │ 27      │  (3 niveles × 3 idiomas × 3 preguntas)
# └─────────┘
```

---

## 🧯 PASO 8: Inicializar Conocimiento en KV (Opcional)

```bash
# Una vez deployado, ejecuta:
curl -X POST https://sabadell-finance-demo.cloudflare.app/api/init-knowledge?lang=es
curl -X POST https://sabadell-finance-demo.cloudflare.app/api/init-knowledge?lang=en
curl -X POST https://sabadell-finance-demo.cloudflare.app/api/init-knowledge?lang=ca

# Output esperado:
# {"success":true,"message":"Knowledge base initialized for es"}
```

---

## 🧪 PASO 9: Prueba en Desarrollo Local

```bash
# Iniciar servidor local
npm run dev

# Output:
# ▲ [wrangler] Starting local server
# ▲ Listening on http://localhost:8787

# Abre en navegador:
# http://localhost:8787

# Prueba:
# - Home page
# - Game page
# - Selecciona idioma
# - Haz click en una respuesta
# - Prueba botón "AYUDA IA"
```

---

## 🚀 PASO 10: Deploy a Producción

```bash
# Compilar TypeScript
npm run build

# Deploy a Cloudflare
npm run deploy

# Output:
# ▲ [wrangler] Uploading ServiceWorker bundle
# ▲ [wrangler] Uploaded sabadell-fin-quest to https://sabadell-finance-demo.cloudflare.app
```

---

## ✅ PASO 11: Verificar Deploy

```bash
# Health check
curl https://sabadell-finance-demo.cloudflare.app/health

# Output esperado:
# {"status":"ok","timestamp":"2024-01-15T10:30:45.123Z"}

# Obtener una pregunta
curl "https://sabadell-finance-demo.cloudflare.app/api/question?lang=es&level=1"

# Output esperado (JSON):
# {
#   "id": 1,
#   "level": 1,
#   "lang": "es",
#   "question": "¿Qué es el IBAN?",
#   ...
# }
```

---

## 🎮 PASO 12: Usar la Aplicación

1. **Home Page:** https://sabadell-finance-demo.cloudflare.app/
2. **Juego:** https://sabadell-finance-demo.cloudflare.app/game
3. **Cambiar Idioma:** Haz clic en ES | EN | CA
4. **IA Help:** En la pantalla de juego, botón "AYUDA IA"
5. **Arquitectura:** Menú → ARQUITECTURA (Diagrama Mermaid)

---

## 🔍 Monitoreo y Logs

```bash
# Ver logs en tiempo real
wrangler tail

# Ver últimas 100 líneas de logs
wrangler tail --lines=100

# Filtrar por error
wrangler tail --status=error
```

---

## 📊 Inspeccionar D1 en Producción

```bash
# Ver schema
wrangler d1 execute sabadell-quiz --command=".schema"

# Contar preguntas
wrangler d1 execute sabadell-quiz --command="SELECT lang, level, COUNT(*) FROM questions GROUP BY lang, level;"

# Ver preguntas por idioma
wrangler d1 execute sabadell-quiz --command="SELECT * FROM questions WHERE lang='es' LIMIT 5;"
```

---

## 📦 Inspeccionar KV en Producción

```bash
# Listar keys en KV
wrangler kv:key list --namespace-id=TU_KV_ID

# Ver valor de una key
wrangler kv:key get --namespace-id=TU_KV_ID context_es

# Eliminar una key
wrangler kv:key delete --namespace-id=TU_KV_ID context_es
```

---

## 🐛 Troubleshooting

### Error: "Database not found"

```bash
# Verifica que el database_id sea correcto
wrangler d1 list

# Si no ves tu database, créalo de nuevo
wrangler d1 create sabadell-quiz
```

### Error: "Workers AI not available"

- Verifica tu plan de Cloudflare (AI requiere plan pago)
- En Dashboard → Billing → Upgrade Plan

### Error: "KV namespace not bound"

```bash
# Verifica wrangler.toml
wrangler kv:namespace list

# Recrea si es necesario
wrangler kv:namespace create "KNOWLEDGE"
```

### Error: "CORS issues"

En producción, Cloudflare maneja CORS automáticamente. Si hay problemas:

```bash
# Asegúrate que las rutas estén registradas correctamente
# Ver rutas disponibles:
wrangler routes list
```

### Error: "Static assets not found"

```bash
# Verifica que la carpeta public/ existe
ls -la public/

# Asegúrate que styles.css, logo.png, etc. existen
# Si falta logo.png, el sitio seguirá funcionando (fallback)
```

---

## 🔄 Actualizar Preguntas en Producción

```bash
# Editar src/db.sql con nuevas preguntas
# Luego ejecutar:
wrangler d1 execute sabadell-quiz --file=src/db.sql

# O insertar manualmente:
wrangler d1 execute sabadell-quiz --command="INSERT INTO questions (level, lang, question, option_a, option_b, option_c, option_d, answer) VALUES (1, 'es', 'Mi pregunta', 'a', 'b', 'c', 'd', 'a');"
```

---

## 📈 Monitoreo de Rendimiento

```bash
# Ver latencia y errores en Dashboard
# https://dash.cloudflare.com/workers/

# Métricas clave a monitorear:
# - Worker Requests (total)
# - Worker Errors (errores 5xx)
# - Latency P50, P95, P99
# - D1 Query Performance
# - KV Read/Write Latency
```

---

## 🎓 Mejores Prácticas

1. **Desarrollo:** Siempre usa `npm run dev` antes de deploy
2. **Testing:** Prueba todos los idiomas (ES, EN, CA)
3. **Security:** No expongas secrets en logs
4. **Performance:** Monitorea latencia de D1 y KV
5. **Scaling:** Con Workers AI hay limitaciones de tokens
6. **Backups:** Exporta regularmente datos de D1

---

## 📞 Soporte

- **Cloudflare Docs:** https://developers.cloudflare.com/workers/
- **D1 Issues:** https://github.com/cloudflare/d1-issues
- **Hono.js Help:** https://discord.gg/hono
- **Community:** https://discord.gg/cloudflaredev

---

## ✨ Siguiente Paso

¡Tu aplicación ya está en vivo! 

Ahora puedes:
- Compartir la URL con usuarios
- Agregar más preguntas a D1
- Personalizar el diseño CSS
- Implementar leaderboard
- Agregar webhooks para analytics

---

**¿Lista la aplicación? 🚀**

Visita: https://sabadell-finance-demo.cloudflare.app/
