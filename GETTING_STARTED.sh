#!/usr/bin/env sh

# 🚀 GETTING STARTED - Sabadell Fin-Quest

cat << 'EOF'

╔════════════════════════════════════════════════════════════════════════════╗
║                                                                            ║
║          🎉 SABADELL FIN-QUEST - ¡BIENVENIDO! 🎉                        ║
║                                                                            ║
║            Juego Educativo Full-Stack en Cloudflare Workers              ║
║                                                                            ║
╚════════════════════════════════════════════════════════════════════════════╝

📖 DOCUMENTACIÓN RÁPIDA:

Antes de empezar, lee estos archivos (en este orden):

1️⃣  README.md
    └─ ¿Qué es Sabadell Fin-Quest?
    └─ Features principales
    └─ Stack tecnológico

2️⃣  DEPLOYMENT.md
    └─ Instrucciones paso a paso (15 pasos)
    └─ Primero dev local, luego producción
    └─ Solución de problemas (troubleshooting)

3️⃣  ARCHITECTURE.md
    └─ Documentación técnica profunda
    └─ Diagramas de flujo
    └─ Consultas SQL ejemplos
    └─ Para arquitectos/seniors

4️⃣  FEATURES.md
    └─ Features implementadas
    └─ Roadmap 12 meses
    └─ Métricas a monitorear

═══════════════════════════════════════════════════════════════════════════════

⚡ QUICK START (5 MINUTOS):

┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. Instalar herramientas                                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│ $ npm install                                                               │
│ $ npm install -g @cloudflare/wrangler                                      │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 2. Autenticar con Cloudflare                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│ $ wrangler login                                                            │
│ (Se abrirá navegador para autorizar)                                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 3. Crear D1 Database                                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│ $ wrangler d1 create sabadell-quiz                                          │
│                                                                             │
│ ⚠️  Copia el database_id que aparece en la salida                           │
│ Actualiza en wrangler.toml: database_id = "tu-id-aquí"                    │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 4. Crear KV Namespace                                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│ $ wrangler kv:namespace create "KNOWLEDGE"                                  │
│                                                                             │
│ ⚠️  Copia el ID que aparece                                                 │
│ Actualiza en wrangler.toml: id = "tu-id-aquí"                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 5. Seed Base de Datos                                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│ $ wrangler d1 execute sabadell-quiz --file=src/db.sql                       │
│                                                                             │
│ ✅ Ahora tienes 27 preguntas en tu D1                                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 6. Desarrollo Local                                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│ $ npm run dev                                                               │
│                                                                             │
│ 🌐 Abre en navegador: http://localhost:8787                                │
│ 👀 ¡Juega! Responde preguntas, prueba IA, etc.                            │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ 7. Deploy a Producción                                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│ $ npm run deploy                                                            │
│                                                                             │
│ 🚀 ¡Listo! Tu app está en:                                                 │
│ https://sabadell-finance-demo.cloudflare.app/                              │
└─────────────────────────────────────────────────────────────────────────────┘

═══════════════════════════════════════════════════════════════════════════════

🎮 FEATURES QUE PUEDES PROBAR:

Home Page (/)
└─ Logo con animación de latido
└─ Selector de idioma (ES | EN | CA)
└─ Menú: [JUGAR] [INSTRUCCIONES] [CRÉDITOS] [ARQUITECTURA]

Game (/game)
└─ Pregunta de educación financiera
└─ 4 opciones hexagonales
└─ Feedback inmediato (✓ verde o ✗ rojo)
└─ Marcador de dinero en tiempo real
└─ Botón "AYUDA IA" → Chat modal con Llama-3

Architecture (/architecture)
└─ Diagrama interactivo con Mermaid.js
└─ Muestra flujo: Usuario → Worker → D1, KV, AI

═══════════════════════════════════════════════════════════════════════════════

📁 ARCHIVOS IMPORTANTES:

Código Fuente:
├── src/index.ts           ← Servidor Hono (rutas + APIs)
├── src/views.ts           ← Templates HTML
├── src/db.sql             ← Schema + 27 preguntas
├── src/utils.ts           ← Funciones auxiliares
└── public/styles.css      ← CSS Retro-Futurismo

Configuración:
├── wrangler.toml          ← Cloudflare Workers config
├── package.json           ← Dependencias npm
└── tsconfig.json          ← TypeScript config

Documentación:
├── README.md              ← Overview (comienza aquí!)
├── DEPLOYMENT.md          ← Guía paso a paso
├── ARCHITECTURE.md        ← Docs técnicas
├── FEATURES.md            ← Roadmap futuro
├── RESUMEN.md             ← Executive summary
└── DELIVERY.md            ← Checklist de entrega

═══════════════════════════════════════════════════════════════════════════════

🤔 PREGUNTAS FRECUENTES:

P: ¿Necesito pagar para deployar?
R: Cloudflare Workers es gratis para empezar. AI requiere plan pago (~$5-20/mes)

P: ¿Puedo usar esto en una escuela/universidad?
R: ¡Sí! El código es open-source. Cambiar colores, agregar preguntas, etc.

P: ¿Cómo agrego más preguntas?
R: Edita src/db.sql o ejecuta SQL INSERT:
   $ wrangler d1 execute sabadell-quiz --command="INSERT INTO..."

P: ¿Funciona en móvil?
R: Sí, diseño responsive (mobile-first)

P: ¿Puedo cambiar los colores?
R: Sí, edita public/styles.css (variables CSS --sabadell-blue, etc.)

P: ¿Cómo hago que la IA responda diferente?
R: Edita el system prompt en src/index.ts (handler /api/ask-ai)

═══════════════════════════════════════════════════════════════════════════════

💡 TIPS PARA DESARROLLO:

1. Usa wrangler tail para ver logs en vivo:
   $ wrangler tail

2. Test rápido de APIs:
   $ bash scripts/test-api.sh http://localhost:8787

3. Ver datos de D1:
   $ wrangler d1 execute sabadell-quiz --command="SELECT * FROM questions LIMIT 5"

4. Ver KV:
   $ wrangler kv:key list --namespace-id=TU_KV_ID

5. Performance local:
   Abre DevTools (F12) → Network/Performance para análisis

═══════════════════════════════════════════════════════════════════════════════

🆘 PROBLEMAS COMUNES:

Error: "Database not found"
→ Asegúrate que database_id en wrangler.toml sea correcto
→ Ejecuta: wrangler d1 list

Error: "Workers AI not available"
→ Necesitas plan pago de Cloudflare
→ Upgrade en: https://dash.cloudflare.com/

Error: "Logo.png not found"
→ Descarga un logo y guárdalo en /public/logo.png
→ Puede ser cualquier PNG (el sitio funciona sin logo)

Error: Port 8787 en uso
→ Cambia el puerto: wrangler dev --port 8788

═══════════════════════════════════════════════════════════════════════════════

📚 RECURSOS EXTERNOS:

• Cloudflare Workers Docs: https://developers.cloudflare.com/workers/
• Hono.js: https://hono.dev/
• D1 Database: https://developers.cloudflare.com/d1/
• Workers AI: https://developers.cloudflare.com/workers-ai/
• Mermaid.js: https://mermaid.js.org/

═══════════════════════════════════════════════════════════════════════════════

🎯 PRÓXIMOS PASOS (después de probar):

1. ✅ Prueba localmente (npm run dev)
2. ✅ Prueba la IA (click "AYUDA IA")
3. ✅ Deploy a producción (npm run deploy)
4. ✅ Comparte la URL con usuarios
5. ✅ Lee FEATURES.md para ver roadmap
6. ✅ Personaliza colores/preguntas según tus necesidades

═══════════════════════════════════════════════════════════════════════════════

¿Listo? 🚀

$ npm install
$ wrangler login
$ npm run dev

Abre: http://localhost:8787

¡A JUGAR! 🎮

═══════════════════════════════════════════════════════════════════════════════

Preguntas? Ver documentación:
• README.md       → ¿Qué es?
• DEPLOYMENT.md   → ¿Cómo deployar?
• ARCHITECTURE.md → ¿Cómo funciona?

¡Disfruta Sabadell Fin-Quest! ✨

EOF
