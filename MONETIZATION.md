# 💰 MONETIZACIÓN - Sabadell Fin-Quest

## Modelo de Negocio: Freemium

Sabadell Fin-Quest utiliza un modelo **Freemium** con 3 tiers de precios.

---

## 📊 PLANES DISPONIBLES

### 🟢 FREE (Gratis)
**Precio:** $0

**Límites:**
- ✓ 3 ayudas IA por día
- ✓ 10 preguntas por día
- ✓ Educación financiera esencial
- ✗ Sin leaderboard
- ✗ Sin certificados
- ✗ Con publicidad

**Ideal para:** Usuarios casuales, estudiantes

---

### 🔵 PRO ($4.99/mes)
**Precio:** $4.99 USD por mes

**Beneficios:**
- ✓ Ayuda IA **ilimitada**
- ✓ Preguntas **ilimitadas**
- ✓ Preguntas personalizadas
- ✓ Acceso a leaderboard
- ✓ Certificados descargables
- ✓ Sin publicidad
- ✓ Descuentos en futuros cursos

**Ideal para:** Estudiantes serios, adultos interesados

**Conversión esperada:** 5-10% de usuarios free

---

### 🟣 ENTERPRISE ($9.99/mes)
**Precio:** $9.99 USD por mes

**Beneficios (todo de PRO + ):**
- ✓ Acceso API
- ✓ Analytics avanzado personal
- ✓ Preguntas corporativas/customizadas
- ✓ Integración bancaria (datos Sabadell)
- ✓ Soporte prioritario (chat 24/7)
- ✓ Reportes mensuales
- ✓ Multi-usuario (familia/empresa)

**Ideal para:** Empresas, bancos, instituciones educativas

**Conversión esperada:** 1-2% de usuarios free

---

## 🏗️ ARQUITECTURA DE MONETIZACIÓN

```
┌─────────────────────────────────────────────┐
│           Usuario accede a app              │
└─────────────────────────────────────────────┘
                       ↓
           ┌───────────────────────┐
           │ ¿Tiene sesión activa? │
           └───────────────────────┘
            /          |          \
          SÍ         NO         ANÓNIMO
         /            |           \
        ↓             ↓            ↓
    [Cargar]    [Login]     [Plan FREE]
     Plan       (email)
     (DB)         ↓
     from      [Verificar
     D1        en D1]
              /    |    \
         FREE   PRO  ENTERPRISE
          ↓      ↓       ↓
        Aplicar límites según plan
        - AI Help daily limit
        - Questions daily limit
        - Features disponibles
```

---

## 💳 INTEGRACIÓN CON STRIPE

### Endpoints de Pago

**POST /api/create-checkout**
```json
{
  "email": "user@example.com",
  "plan": "pro",
  "lang": "es"
}
```

**Response:**
```json
{
  "checkout_url": "https://checkout.stripe.com/pay/...",
  "plan": "pro",
  "price": 4.99
}
```

**POST /webhooks/stripe**
Recibe eventos de Stripe:
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.payment_succeeded`

---

## 📊 TABLA: LÍMITES POR PLAN

| Feature | FREE | PRO | ENTERPRISE |
|---------|------|-----|------------|
| Ayuda IA por día | 3 | 50 | Ilimitado |
| Preguntas por día | 10 | 100 | Ilimitado |
| Preguntas personalizadas | ✗ | ✓ | ✓ |
| Leaderboard | ✗ | ✓ | ✓ |
| Certificados | ✗ | ✓ | ✓ |
| Sin publicidad | ✗ | ✓ | ✓ |
| API Access | ✗ | ✗ | ✓ |
| Analytics avanzado | ✗ | ✗ | ✓ |
| Soporte prioritario | ✗ | ✗ | ✓ |
| Integración bancaria | ✗ | ✗ | ✓ |
| **Precio** | **$0** | **$4.99/mes** | **$9.99/mes** |

---

## 🗄️ BASE DE DATOS (D1)

### Tabla: users
```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  plan TEXT DEFAULT 'free',  -- 'free', 'pro', 'enterprise'
  stripe_customer_id TEXT,
  ai_help_usage INTEGER DEFAULT 0,
  daily_ai_help_limit INTEGER,
  daily_questions_limit INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Tabla: subscriptions
```sql
CREATE TABLE subscriptions (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL,
  stripe_subscription_id TEXT,
  plan TEXT NOT NULL,
  price_monthly REAL,
  status TEXT DEFAULT 'active',
  created_at DATETIME,
  expires_at DATETIME,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Tabla: usage_analytics
```sql
CREATE TABLE usage_analytics (
  id INTEGER PRIMARY KEY,
  user_id INTEGER,
  event_type TEXT,  -- 'ai_help_used', 'question_answered', etc.
  event_data TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔐 VALIDACIÓN DE LÍMITES

### En Frontend (views.ts)
```javascript
// Mostrar botón "UPGRADE" si límite alcanzado
if (!canUseAI) {
  showUpgradeModal();
}
```

### En Backend (index.ts - /api/ask-ai)
```typescript
if (!checkAiHelpLimit(userContext)) {
  return c.json({
    error: 'Límite de AI Help alcanzado',
    upgrade_needed: true,
    plan_required: 'pro'
  }, 402); // 402 Payment Required
}
```

---

## 💰 PROYECCIONES DE INGRESOS

### Escenario: 10,000 DAU

```
Conversión a PRO: 5%
  → 500 suscriptores PRO × $4.99 = $2,495/mes

Conversión a ENTERPRISE: 1%
  → 100 suscriptores ENTERPRISE × $9.99 = $999/mes

────────────────────────────────
INGRESOS MENSUALES: ~$3,500
INGRESOS ANUALES: ~$42,000
```

### Escenario: 100,000 DAU

```
Conversión a PRO: 5%
  → 5,000 suscriptores PRO × $4.99 = $24,950/mes

Conversión a ENTERPRISE: 2%
  → 2,000 suscriptores ENTERPRISE × $9.99 = $19,980/mes

────────────────────────────────
INGRESOS MENSUALES: ~$44,930
INGRESOS ANUALES: ~$539,160
```

---

## 🚀 ROADMAP MONETIZACIÓN

### Fase 1 (Semanas 1-4)
- [x] Estructura de planes
- [x] Endpoints de pago (Stripe)
- [x] Validación de límites
- [ ] Integración Stripe Checkout

### Fase 2 (Semanas 5-8)
- [ ] Sistema de cupones/descuentos
- [ ] Trial de 7 días para PRO
- [ ] Gift subscriptions
- [ ] Partner discounts

### Fase 3 (Semanas 9-12)
- [ ] API premium endpoints
- [ ] Analytics dashboard para PRO
- [ ] Reporting para ENTERPRISE
- [ ] White-label options

### Fase 4 (Meses 4+)
- [ ] B2B licensing
- [ ] School/University bulk pricing
- [ ] Corporate training packages
- [ ] Revenue sharing program

---

## 📱 INTERFAZ DE USUARIO

### Modal de Upgrade (Free → Pro)

```
┌─────────────────────────────────┐
│  🎉 ¡Unlock Unlimited Features! │
├─────────────────────────────────┤
│                                 │
│  Obtén acceso a:                │
│  • Ayuda IA ilimitada           │
│  • Preguntas ilimitadas         │
│  • Certificados descargables    │
│  • Sin publicidad                │
│                                 │
│  [Upgrade a PRO - $4.99/mes]   │
│  [Upgrade a ENTERPRISE]         │
│  [Quizás más tarde]             │
└─────────────────────────────────┘
```

---

## 🔗 ENDPOINTS DE MONETIZACIÓN

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/pricing` | GET | Página de precios |
| `/api/create-checkout` | POST | Crear sesión de checkout |
| `/api/user-plan` | GET | Obtener plan del usuario |
| `/api/upgrade-plan` | POST | Cambiar plan |
| `/api/cancel-subscription` | POST | Cancelar suscripción |
| `/api/usage-stats` | GET | Estadísticas de uso |
| `/webhooks/stripe` | POST | Webhook de Stripe |

---

## ⚙️ VARIABLES DE ENTORNO STRIPE

```bash
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

---

## 📈 KPI MONETIZACIÓN

**Objetivo Año 1:**
- ARR (Annual Recurring Revenue): $50,000+
- Churn Rate: <5% (retención >95%)
- LTV (Lifetime Value): >$100 por usuario
- CAC (Customer Acquisition Cost): <$10
- Margen: >70% (después de infraestructura)

---

## 🎯 ESTRATEGIA DE CONVERSIÓN

### Email Marketing
- 7-day free trial reminder
- "Feature locked" notifications
- Win-back campaigns (30 días cancelados)

### In-App Messaging
- Feature gates con CTAs
- Limited edition promotions
- Testimonials de usuarios PRO

### Partnerships
- Banco Sabadell (referrals)
- EdTech platforms
- School/University integrations

---

## 📄 TÉRMINOS DE SERVICIO

Incluir en `/terms`:
- Política de cancelación (30 días)
- Política de reembolso (7 días)
- Cambios de precio (30 días notificación)
- Limitaciones de API
- SLA (99.9% uptime)

---

## 🔄 REFUND POLICY

- **7-day money-back guarantee** en PRO/ENTERPRISE
- No questions asked refunds
- Procesado en <48 horas

---

**Versión:** 1.0.0 Monetización
**Última actualización:** 3 de Febrero, 2026
**Status:** 🟢 Ready for Production
