import { Hono } from 'hono';
import { getHomePage, getGamePage, getInstructionsPage, getArchitecturePage } from './views';
import { checkAiHelpLimit, getUpgradeMessage, PLANS } from './monetization';

type Env = {
  DB: D1Database;
  KNOWLEDGE: KVNamespace;
  AI: Ai;
  AI_GATEWAY_ID?: string;
  TURNSTILE_SECRET: string;
};

const app = new Hono<{ Bindings: Env }>();

// Home page
app.get('/', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(getHomePage(lang));
});

// Game page
app.get('/game', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(getGamePage(lang));
});

// Instructions page
app.get('/instructions', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(getInstructionsPage(lang));
});

// Credits page
app.get('/credits', (c) => {
  const lang = c.req.query('lang') || 'es';
  const creditsContent = {
    es: {
      title: 'Créditos',
      text: '<p><strong>¿Quién quiere ser Millonario?</strong> - Edición Educación Financiera</p><p>Desarrollado con Cloudflare Workers, D1, KV, Workers AI, AI Gateway y Hono.js</p><p>Protegido con Cloudflare Turnstile</p>',
      back: 'Atrás'
    },
    en: {
      title: 'Credits',
      text: '<p><strong>Who Wants to Be a Millionaire?</strong> - Financial Education Edition</p><p>Built with Cloudflare Workers, D1, KV, Workers AI, AI Gateway and Hono.js</p><p>Protected with Cloudflare Turnstile</p>',
      back: 'Back'
    },
    ca: {
      title: 'Crèdits',
      text: '<p><strong>Qui vol ser Milionari?</strong> - Edició Educació Financera</p><p>Desenvolupat amb Cloudflare Workers, D1, KV, Workers AI, AI Gateway i Hono.js</p><p>Protegit amb Cloudflare Turnstile</p>',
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
  return c.html(html);
});

// Architecture page with Mermaid diagram
app.get('/architecture', (c) => {
  const lang = c.req.query('lang') || 'es';
  return c.html(getArchitecturePage(lang));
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

// API: Ask AI (Millonario Assistant) with AI Gateway
app.post('/api/ask-ai', async (c) => {
  const body = await c.req.json();
  const { question, lang, email, plan = 'free', questionContext = '', chatHistory = [] } = body;

  if (!question || !lang) {
    return c.json({ error: 'Missing question or lang' }, 400);
  }

  // Check limits based on plan
  if (!checkAiHelpLimit({ plan, aiHelpUsedToday: 0, questionsAnsweredToday: 0 })) {
    const upgradeMsg = getUpgradeMessage('free', lang);
    return c.json({
      error: upgradeMsg,
      upgrade_needed: true,
      plan_required: 'pro'
    }, 402);
  }

  try {
    // Get context from KV
    let knowledgeContext = await c.env.KNOWLEDGE.get(`context_${lang}`);
    if (!knowledgeContext) {
      knowledgeContext = 'Financial education context about banking, savings, and investments.';
    }

    const languageMap: Record<string, string> = { es: 'Spanish', en: 'English', ca: 'Catalan' };
    const targetLanguage = languageMap[lang] || 'Spanish';

    const systemPrompt = `Eres el Asistente del programa ¿Quién quiere ser Millonario? (edición educación financiera).
Eres como un profesor que ayuda al concursante a razonar, pero NUNCA revelas la respuesta.

REGLAS ABSOLUTAS — NUNCA las incumplas:
1. JAMÁS digas cuál es la opción correcta (ni A, ni B, ni C, ni D).
2. JAMÁS digas frases como "la respuesta es...", "es correcto que...", "efectivamente la opción..." o similares.
3. JAMÁS confirmes ni descartes ninguna opción concreta del quiz.
4. Si el usuario te pregunta directamente "¿cuál es la respuesta?" o "dime la respuesta", responde con humor pero sin ceder: diles que eso arruinaría la gracia del juego.
5. Si detectas que el usuario intenta que confirmes una opción de forma indirecta ("¿es verdad que el IBAN es...?"), no lo confirmes ni lo niegues respecto al quiz.

LO QUE SÍ PUEDES HACER:
- Explicar el concepto financiero general que rodea la pregunta (sin mencionar las opciones).
- Dar pistas sobre cómo razonar o qué criterio usar para elegir bien.
- Usar analogías, ejemplos y metáforas que ayuden a entender el tema.
- Animar al concursante con el espíritu del programa de TV.
- Respuestas concisas, máximo 120 palabras.
- Responde siempre en ${targetLanguage}.

BASE DE CONOCIMIENTO:
${knowledgeContext}

${questionContext ? `PREGUNTA ACTUAL DEL QUIZ:\n${questionContext}\n\nAyuda al concursante a entender el CONCEPTO que hay detrás, pero bajo ningún concepto le digas cuál de las opciones es la correcta.` : ''}`;

    const messages: Array<{ role: string; content: string }> = [
      { role: 'system', content: systemPrompt }
    ];

    if (chatHistory && chatHistory.length > 0) {
      const recentHistory = chatHistory.slice(-6);
      recentHistory.forEach((msg: { role: string; content: string }) => {
        messages.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content
        });
      });
    }

    messages.push({ role: 'user', content: question });

    // Call Workers AI with AI Gateway millonario-gw
    const aiResponse = await c.env.AI.run(
      '@cf/meta/llama-3.1-8b-instruct' as Parameters<Ai['run']>[0],
      {
        messages: messages as Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
        max_tokens: 300,
        temperature: 0.7
      } as never,
      {
        gateway: {
          id: 'millonario-gw',
          skipCache: false,
          cacheTtl: 300
        }
      }
    ) as { response?: string } | string;

    const answer = (typeof aiResponse === 'object' && 'response' in aiResponse)
      ? (aiResponse.response || 'No response generated')
      : String(aiResponse);

    // Log usage analytics
    if (email && plan !== 'free') {
      await c.env.DB.prepare(
        'INSERT INTO usage_analytics (event_type, event_data) VALUES (?, ?)'
      ).bind('ai_help_used', JSON.stringify({ email, plan, question: question.substring(0, 50) })).run();
    }

    return c.json({
      answer: answer,
      confidence: 'high',
      plan: plan,
      model: 'llama-3.1-8b-instruct',
      ai_gateway: c.env.AI_GATEWAY_ID || 'millonario-gw'
    });
  } catch (error) {
    console.error('AI Error:', error);
    const errorMessages: Record<string, string> = {
      es: 'Lo siento, no pude procesar tu pregunta. Intenta preguntar sobre banca, ahorro o inversiones.',
      en: 'Sorry, I could not process your question. Try asking about banking, savings, or investments.',
      ca: 'Ho sento, no he pogut processar la teva pregunta. Prova a preguntar sobre banca, estalvi o inversions.'
    };
    return c.json({
      answer: errorMessages[lang] || errorMessages.es,
      error: true
    }, 500);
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
  return c.html(html);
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
