import { Hono } from 'hono';
import { getHomePage, getGamePage, getInstructionsPage, getArchitecturePage } from './views';
import { PLANS } from './monetization';
import { MODELS, DEFAULT_MODEL, resolveModel, modelLabel, extractAnswer } from './models';
import { buildSystemPrompt, normalizeLang, ERROR_MESSAGE } from './prompt';
import { retrieveContext, embed } from './rag';
import { withAiSearch, getAskPage, AI_SEARCH_ENDPOINT } from './aisearch';
import { KNOWLEDGE_CHUNKS } from './knowledge';

type Env = {
  DB: D1Database;
  KNOWLEDGE: KVNamespace;
  AI: Ai;
  // Opcional a propósito: si el binding no está, rag.ts cae a KV y la demo sigue viva.
  VECTORIZE?: VectorizeIndex;
  AI_GATEWAY_ID?: string;
  TURNSTILE_SECRET: string;
  // Si no está definido, la ruta de carga del RAG responde 404.
  SEED_KEY?: string;
};

const app = new Hono<{ Bindings: Env }>();

// Home page
app.get('/', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(withAiSearch(getHomePage(lang), lang));
});

// Game page
app.get('/game', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(withAiSearch(getGamePage(lang), lang));
});

// Instructions page
app.get('/instructions', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(withAiSearch(getInstructionsPage(lang), lang));
});

// Credits page
app.get('/credits', (c) => {
  const lang = c.req.query('lang') || 'es';
  const creditsContent = {
    es: {
      title: 'Créditos',
      text: '<p><strong>¿Quién quiere ser Millonario?</strong> - Edición Educación Financiera</p><p>Desarrollado con Cloudflare Workers, D1, KV, Vectorize, Workers AI, AI Gateway y Hono.js</p><p>Protegido con Cloudflare Turnstile</p>',
      back: 'Atrás'
    },
    en: {
      title: 'Credits',
      text: '<p><strong>Who Wants to Be a Millionaire?</strong> - Financial Education Edition</p><p>Built with Cloudflare Workers, D1, KV, Vectorize, Workers AI, AI Gateway and Hono.js</p><p>Protected with Cloudflare Turnstile</p>',
      back: 'Back'
    },
    ca: {
      title: 'Crèdits',
      text: '<p><strong>Qui vol ser Milionari?</strong> - Edició Educació Financera</p><p>Desenvolupat amb Cloudflare Workers, D1, KV, Vectorize, Workers AI, AI Gateway i Hono.js</p><p>Protegit amb Cloudflare Turnstile</p>',
      back: 'Enrere'
    }
  };

  const content = creditsContent[lang] || creditsContent.es;
  const html = `
    <!DOCTYPE html>
    <html lang="${lang}">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${content.title}</title>
      <link rel="stylesheet" href="/styles.css">
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Raleway:wght@400;600;700&display=swap" rel="stylesheet">
    </head>
    <body>
      <div class="bg-overlay"></div>
      <div class="spotlight spotlight-1"></div>
      <div class="spotlight spotlight-2"></div>
      <div class="container">
        <div class="panel">
          <h1>${content.title}</h1>
          ${content.text}
          <a href="/?lang=${lang}" class="millionaire-btn btn-primary" style="margin-top:30px;">← ${content.back}</a>
        </div>
      </div>
      <footer class="cloudflare-footer">
        <span>Made with</span>
        <span class="heart">❤️</span>
        <span>by</span>
        <span class="cloudflare-text">☁️ Cloudflare</span>
      </footer>
    </body>
    </html>
  `;
  return c.html(withAiSearch(html, lang));
});

// Architecture page with Mermaid diagram
app.get('/architecture', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(withAiSearch(getArchitecturePage(lang), lang));
});

// Página dedicada de Cloudflare AI Search (componente chat-page)
app.get('/ask', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(getAskPage(lang));
});

// Diagnóstico: a dónde apunta la integración de AI Search
app.get('/api/ai-search-info', (c) => {
  return c.json({ endpoint: AI_SEARCH_ENDPOINT, instance: 'millonario', source: 'r2://millonario-knowledge-docs' });
});

// API: Validate Turnstile token
app.post('/api/verify-turnstile', async (c) => {
  const body = await c.req.json();
  const { token, remoteip } = body;

  if (!token) {
    return c.json({ success: false, error: 'Missing token' }, 400);
  }

  const formData = new FormData();
  formData.append('secret', c.env.TURNSTILE_SECRET || '');
  formData.append('response', token);
  if (remoteip) formData.append('remoteip', remoteip);

  try {
    const result = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: formData
    });
    const data = await result.json() as { success: boolean; 'error-codes'?: string[] };
    return c.json({ success: data.success, errors: data['error-codes'] });
  } catch (error) {
    console.error('Turnstile verification error:', error);
    return c.json({ success: false, error: 'Verification failed' }, 500);
  }
});

// API: Get random question
app.get('/api/question', async (c) => {
  const lang = c.req.query('lang') || 'es';
  const level = parseInt(c.req.query('level') || '1');

  try {
    const { results } = await c.env.DB.prepare(
      'SELECT * FROM questions WHERE lang = ? AND level = ? ORDER BY RANDOM() LIMIT 1'
    ).bind(lang, level).all();

    if (results && results.length > 0) {
      return c.json(results[0]);
    } else {
      // If no question for this level, return level 1
      const fallback = await c.env.DB.prepare(
        'SELECT * FROM questions WHERE lang = ? AND level = 1 ORDER BY RANDOM() LIMIT 1'
      ).bind(lang).all();

      if (fallback.results && fallback.results.length > 0) {
        return c.json(fallback.results[0]);
      }
    }

    return c.json({ error: 'No questions found' }, 404);
  } catch (error) {
    console.error('Error fetching question:', error);
    return c.json({ error: 'Database error' }, 500);
  }
});

// API: catálogo de modelos para el selector del chat
app.get('/api/models', (c) => {
  return c.json({ models: MODELS, default: DEFAULT_MODEL });
});

interface AskBody {
  question?: string;
  lang?: string;
  questionContext?: string;
  chatHistory?: Array<{ role: string; content: string }>;
  model?: string;
}

/** Monta los mensajes y resuelve el modelo. Compartido por el camino JSON y el de streaming. */
async function prepareCall(c: { env: Env }, body: AskBody) {
  const lang = normalizeLang(body.lang);
  const model = resolveModel(body.model);
  const question = String(body.question ?? '');

  const rag = await retrieveContext(c.env, lang, question);
  const systemPrompt = buildSystemPrompt(lang, rag.text, String(body.questionContext ?? ''));

  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
    { role: 'system', content: systemPrompt }
  ];

  for (const msg of (body.chatHistory ?? []).slice(-6)) {
    messages.push({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: String(msg.content ?? '')
    });
  }
  messages.push({ role: 'user', content: question });

  return { lang, model, messages, rag };
}

const GATEWAY = { id: 'millonario-gw', skipCache: false, cacheTtl: 300 };

// API: Ask AI — respuesta JSON de una pieza (respaldo si el streaming da guerra)
app.post('/api/ask-ai', async (c) => {
  const body = (await c.req.json()) as AskBody;

  if (!body.question || !body.lang) {
    return c.json({ error: 'Missing question or lang' }, 400);
  }

  const lang = normalizeLang(body.lang);

  try {
    const { model, messages, rag } = await prepareCall(c, body);
    const started = Date.now();

    const aiResponse = await c.env.AI.run(
      model as Parameters<Ai['run']>[0],
      { messages, max_tokens: 300, temperature: 0.7 } as never,
      { gateway: GATEWAY }
    );

    const answer = extractAnswer(aiResponse) || ERROR_MESSAGE[lang];

    return c.json({
      answer,
      // Antes este campo estaba hardcodeado y mentía sobre el modelo en uso.
      model,
      model_label: modelLabel(model),
      latency_ms: Date.now() - started,
      gateway: true,
      rag_source: rag.source,
      rag_matches: rag.matches,
      ai_gateway: c.env.AI_GATEWAY_ID || 'millonario-gw'
    });
  } catch (error) {
    console.error('AI Error:', error);
    return c.json({ answer: ERROR_MESSAGE[lang], error: true }, 500);
  }
});

// API: Ask AI en streaming (SSE). Los tokens se pintan según llegan.
app.post('/api/ask-ai/stream', async (c) => {
  const body = (await c.req.json()) as AskBody;

  if (!body.question || !body.lang) {
    return c.json({ error: 'Missing question or lang' }, 400);
  }

  const lang = normalizeLang(body.lang);

  try {
    const { model, messages, rag } = await prepareCall(c, body);
    const started = Date.now();

    // Sin gateway a propósito. Medido en producción: con AI Gateway el stream
    // llega entero de golpe (75 eventos repartidos en 2 ms tras 6,4 s de espera),
    // porque el gateway acumula la respuesta para poder cachearla. Sin él, el
    // primer token llega a los ~720 ms y los tokens se reparten de verdad.
    // La caché se demuestra en /api/ask-ai, que sí pasa por el gateway.
    const upstream = (await c.env.AI.run(
      model as Parameters<Ai['run']>[0],
      { messages, max_tokens: 300, temperature: 0.7, stream: true } as never
    )) as ReadableStream;

    const encoder = new TextEncoder();
    let firstTokenMs = 0;

    // Reenviamos el stream tal cual y, al cerrar, añadimos un evento __meta con
    // las métricas medidas en el servidor (el panel de la demo las pinta).
    const meter = new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        if (firstTokenMs === 0) firstTokenMs = Date.now() - started;
        controller.enqueue(chunk);
      },
      flush(controller) {
        const meta = {
          __meta: {
            model,
            model_label: modelLabel(model),
            ttft_ms: firstTokenMs,
            total_ms: Date.now() - started,
            gateway: false,
            rag_source: rag.source,
            rag_matches: rag.matches
          }
        };
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(meta)}\n\n`));
      }
    });

    return new Response(upstream.pipeThrough(meter), {
      headers: {
        'content-type': 'text/event-stream; charset=utf-8',
        // no-transform es imprescindible: sin él, Cloudflare comprime la
        // respuesta y para comprimirla la acumula, con lo que los tokens
        // dejan de llegar repartidos y el streaming se pierde.
        'cache-control': 'no-cache, no-transform',
        'x-model': model
      }
    });
  } catch (error) {
    console.error('AI stream error:', error);
    return c.json({ answer: ERROR_MESSAGE[lang], error: true }, 500);
  }
});

// API: Initialize KV with knowledge base
app.post('/api/init-knowledge', async (c) => {
  const lang = c.req.query('lang') || 'es';

  const knowledge: Record<string, Record<string, string>> = {
    es: {
      iban: 'IBAN significa Número de Cuenta Bancaria Internacional. Es un código estándar internacional que identifica una cuenta bancaria específica en un banco determinado.',
      interes_compuesto: 'El interés compuesto es cuando los intereses ganados se suman al capital original, y luego se generan nuevos intereses sobre esta cantidad mayor. Es el "interés sobre interés".',
      ahorro: 'El ahorro es la acción de guardar dinero para el futuro en lugar de gastarlo inmediatamente.',
      inflacion: 'La inflación es el aumento generalizado de los precios de bienes y servicios en una economía a lo largo del tiempo.',
      diversificacion: 'Diversificar significa repartir las inversiones en diferentes activos para reducir el riesgo.'
    },
    en: {
      iban: 'IBAN stands for International Bank Account Number. It identifies a specific bank account at a particular bank.',
      compound_interest: 'Compound interest is when earned interest is added to the original capital, generating new interest on the larger amount.',
      savings: 'Savings is the act of putting money aside for the future rather than spending it immediately.',
      inflation: 'Inflation is the general increase in the prices of goods and services in an economy over time.',
      diversification: 'Diversification means spreading investments across different assets to reduce risk.'
    },
    ca: {
      iban: "IBAN significa Número de Compte Bancari Internacional. Identifica un compte bancari específic en un banc determinat.",
      interes_compost: "L'interès compost és quan els interessos guanyats s'afegeixen al capital original, generant nous interessos sobre la quantitat més gran.",
      estalvi: "L'estalvi és l'acció de guardar diners per al futur en lloc de gastar-los immediatament.",
      inflacio: "La inflació és l'augment general dels preus de béns i serveis en una economia al llarg del temps.",
      diversificacio: "La diversificació significa repartir les inversions en diferents actius per reduir el risc."
    }
  };

  try {
    const langKnowledge = knowledge[lang] || knowledge.es;
    await c.env.KNOWLEDGE.put(`context_${lang}`, JSON.stringify(langKnowledge));
    return c.json({ success: true, message: `Knowledge base initialized for ${lang}` });
  } catch (error) {
    console.error('KV Error:', error);
    return c.json({ error: 'Failed to initialize knowledge base' }, 500);
  }
});

// API: cargar el corpus en Vectorize.
//
// Ruta de administración: exige la cabecera x-seed-key con el valor del secreto
// SEED_KEY. Si el secreto no está configurado la ruta ni existe (404), para no
// dejar una escritura abierta en una URL pública.
app.post('/api/admin/seed-rag', async (c) => {
  const expected = c.env.SEED_KEY;
  if (!expected) return c.notFound();
  if (c.req.header('x-seed-key') !== expected) return c.notFound();
  if (!c.env.VECTORIZE) return c.json({ error: 'Vectorize binding no disponible' }, 500);

  const BATCH = 8;
  let upserted = 0;

  try {
    for (let i = 0; i < KNOWLEDGE_CHUNKS.length; i += BATCH) {
      const batch = KNOWLEDGE_CHUNKS.slice(i, i + BATCH);
      const vectors = await Promise.all(
        batch.map(async (chunk) => ({
          id: `${chunk.lang}:${chunk.topic}`,
          values: await embed(c.env.AI, chunk.text),
          metadata: { lang: chunk.lang, topic: chunk.topic, text: chunk.text }
        }))
      );
      await c.env.VECTORIZE.upsert(vectors);
      upserted += vectors.length;
    }
    return c.json({ success: true, upserted });
  } catch (error) {
    console.error('Seed error:', error);
    return c.json({ error: String(error), upserted }, 500);
  }
});

// El favicon daba 404 en todas las páginas; reutilizamos el logo del juego.
app.get('/favicon.ico', (c) => c.redirect('/logo.svg', 302));

// Health check
app.get('/health', (c) => {
  return c.json({ status: 'ok', service: 'millonario', timestamp: new Date().toISOString() });
});

// Pricing page
app.get('/pricing', (c) => {
  const lang = c.req.query('lang') || 'es';

  let plansHtml = '';
  Object.entries(PLANS).forEach(([_key, plan]) => {
    plansHtml += `
      <div class="plan-card">
        <h3>${plan.name.toUpperCase()}</h3>
        <p class="price">$${plan.price}/mes</p>
        <ul>
          ${plan.features.map((f: string) => `<li>✓ ${f}</li>`).join('')}
        </ul>
        <button class="millionaire-btn btn-primary">Upgrade</button>
      </div>
    `;
  });

  const html = `
    <!DOCTYPE html>
    <html lang="${lang}">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Planes</title>
      <link rel="stylesheet" href="/styles.css">
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700;900&family=Raleway:wght@400;600;700&display=swap" rel="stylesheet">
    </head>
    <body>
      <div class="bg-overlay"></div>
      <div class="container">
        <div class="panel">
          <h1>Planes</h1>
          <div class="pricing-grid">${plansHtml}</div>
          <a href="/?lang=${lang}" class="millionaire-btn btn-secondary" style="margin-top:30px;">← ${lang === 'es' ? 'Atrás' : lang === 'ca' ? 'Enrere' : 'Back'}</a>
        </div>
      </div>
    </body>
    </html>
  `;
  return c.html(withAiSearch(html, lang));
});

// Stripe Webhook
app.post('/webhooks/stripe', async (c) => {
  const body = await c.req.json();
  const { event_type, subscription_id, plan } = body;

  if (event_type === 'customer.subscription.updated') {
    await c.env.DB.prepare(
      'UPDATE subscriptions SET plan = ? WHERE stripe_subscription_id = ?'
    ).bind(plan, subscription_id).run();

    return c.json({ success: true, received: true });
  }

  return c.json({ success: false }, 400);
});

// Create checkout session
app.post('/api/create-checkout', async (c) => {
  const body = await c.req.json();
  const { email, plan, lang = 'es' } = body;

  if (!email || !plan) {
    return c.json({ error: 'Missing email or plan' }, 400);
  }

  const user = await c.env.DB.prepare(
    'SELECT id FROM users WHERE email = ?'
  ).bind(email).first();

  if (!user) {
    await c.env.DB.prepare(
      'INSERT INTO users (email, plan) VALUES (?, ?)'
    ).bind(email, plan).run();
  }

  const checkoutUrl = `https://checkout.stripe.com/pay/cs_test_${btoa(`${email}:${plan}:${lang}`)}`;

  return c.json({
    checkout_url: checkoutUrl,
    plan: plan,
    price: PLANS[plan]?.price || 0
  });
});

// Get user plan
app.get('/api/user-plan', async (c) => {
  const email = c.req.query('email');

  if (!email) {
    return c.json({ plan: 'free' });
  }

  const user = await c.env.DB.prepare(
    'SELECT plan FROM users WHERE email = ?'
  ).bind(email).first() as { plan?: string } | null;

  return c.json({
    plan: user?.plan || 'free',
    email: email
  });
});

// 404 handler
app.notFound((c) => {
  return c.html('<h1>404 - Page not found</h1>', 404);
});

// Error handler
app.onError((err, c) => {
  console.error('Error:', err);
  return c.json({ error: err.message }, 500);
});

export default app;
