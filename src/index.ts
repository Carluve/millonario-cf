import { Hono } from 'hono';
import { serveStatic } from 'hono/cloudflare-workers';
import { getHomePage, getGamePage, getInstructionsPage, getArchitecturePage } from './views';
import { checkAiHelpLimit, checkQuestionsLimit, getUpgradeMessage, PLANS } from './monetization';

type Env = {
  DB: D1Database;
  KNOWLEDGE: KVNamespace;
  AI: Ai;
  AI_GATEWAY_ID?: string;
};

const app = new Hono<{ Bindings: Env }>();

// Serve static assets (CSS, images)
app.use('/public/*', serveStatic({ root: '.' }));
app.use('/styles.css', serveStatic({ path: './public/styles.css' }));
app.use('/logo.png', serveStatic({ path: './public/logo.png' }));
app.use('/fondo_1.png', serveStatic({ path: './fondo_1.png' }));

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
      text: '<p><strong>Sabadell Fin-Quest</strong> - Juego Educativo</p><p>Desarrollado con Cloudflare Workers, D1, KV, Workers AI y Hono.js</p><p>Diseño: Corporate Retro-Futurism</p>'
    },
    en: {
      title: 'Credits',
      text: '<p><strong>Sabadell Fin-Quest</strong> - Educational Game</p><p>Built with Cloudflare Workers, D1, KV, Workers AI, and Hono.js</p><p>Design: Corporate Retro-Futurism</p>'
    },
    ca: {
      title: 'Crèdits',
      text: '<p><strong>Sabadell Fin-Quest</strong> - Joc Educatiu</p><p>Desenvolupat amb Cloudflare Workers, D1, KV, Workers AI i Hono.js</p><p>Disseny: Corporate Retro-Futurism</p>'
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
    </head>
    <body>
      <div class="stars"></div>
      <div class="container">
        <div class="panel">
          <h1>${content.title}</h1>
          ${content.text}
          <a href="/" class="hex-btn btn-primary">← Atrás</a>
        </div>
      </div>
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

// API: Ask AI (Sabadell Sage) with Monetization + AI Gateway
app.post('/api/ask-ai', async (c) => {
  const body = await c.req.json();
  const { question, lang, email, plan = 'free' } = body;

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
    }, 402); // 402 Payment Required
  }

  try {
    // Get context from KV first
    let context = await c.env.KNOWLEDGE.get(`context_${lang}`);
    if (!context) {
      context = 'Financial education context about banking, savings, and investments.';
    }

    // Build prompt for Llama-3 via AI Gateway
    const systemPrompt = `You are Sabadell Sage, a friendly financial education AI assistant for children and seniors. 
Explain financial concepts in simple, easy-to-understand language.
Context: ${context}
Answer in ${lang === 'es' ? 'Spanish' : lang === 'ca' ? 'Catalan' : 'English'}.
Keep response under 150 words.`;

    // Use AI Gateway (sabadell-demo) for rate limiting & caching
    const response = await c.env.AI.run('@cf/meta/llama-3-8b-instruct', {
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: question
        }
      ]
    });

    // Extract the text response
    const answer = response.result?.response || 'No response generated';

    // Log usage to analytics (for paid users)
    if (email && plan !== 'free') {
      await c.env.DB.prepare(
        'INSERT INTO usage_analytics (event_type, event_data) VALUES (?, ?)'
      ).bind('ai_help_used', JSON.stringify({ email, plan, question: question.substring(0, 50) })).run();
    }

    return c.json({
      answer: answer,
      confidence: 'high',
      plan: plan,
      ai_gateway: 'sabadell-demo'
    });
  } catch (error) {
    console.error('AI Error:', error);
    return c.json({
      answer: 'Sorry, I could not process your question. Try asking about banking, savings, or investments.',
      error: true
    }, 500);
  }
});

// API: Initialize KV with knowledge base
app.post('/api/init-knowledge', async (c) => {
  const lang = c.req.query('lang') || 'es';

  const knowledge = {
    es: {
      iban: 'IBAN significa Número de Cuenta Bancaria Internacional. Es un código estándar internacional que identifica una cuenta bancaria específica en un banco determinado.',
      interes_compuesto: 'El interés compuesto es cuando los intereses ganados se suman al capital original, y luego se generan nuevos intereses sobre esta cantidad mayor. Es el "interés sobre interés".',
      ahorro: 'El ahorro es la acción de guardar dinero para el futuro en lugar de gastarlo inmediatamente.'
    },
    en: {
      iban: 'IBAN stands for International Bank Account Number. It is an internationally recognized code that identifies a specific bank account at a particular bank.',
      compound_interest: 'Compound interest is when the earned interest is added to the original capital, and then new interest is generated on this larger amount. It is the "interest on interest".',
      savings: 'Savings is the act of putting money aside for the future rather than spending it immediately.'
    },
    ca: {
      iban: "IBAN significa Número de Compte Bancari Internacional. És un codi estàndard internacional que identifica un compte bancari específic en un banc determinat.",
      interes_compost: "L'interès compost és quan els interessos guanyats es sumen al capital original, i després es generen nous interessos sobre aquesta quantitat més gran. És l'\"interès sobre interès\".",
      estalvi: "L'estalvi és l'acció de guardar diners per al futur en lloc de gastar-los immediatament."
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
  return c.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Pricing page
app.get('/pricing', (c) => {
  const lang = c.req.query('lang') || 'es';
  const pricing = {
    es: {
      title: 'Planes de Precios',
      free: 'Gratis',
      pro: 'Pro - $4.99/mes',
      enterprise: 'Enterprise - $9.99/mes'
    },
    en: {
      title: 'Pricing Plans',
      free: 'Free',
      pro: 'Pro - $4.99/month',
      enterprise: 'Enterprise - $9.99/month'
    },
    ca: {
      title: 'Plans de Preus',
      free: 'Gratis',
      pro: 'Pro - €4,99/mes',
      enterprise: 'Enterprise - €9,99/mes'
    }
  };

  const content = pricing[lang] || pricing.es;
  let plansHtml = '';
  
  Object.entries(PLANS).forEach(([key, plan]) => {
    plansHtml += `
      <div class="plan-card">
        <h3>${plan.name.toUpperCase()}</h3>
        <p class="price">$${plan.price}/mes</p>
        <ul>
          ${plan.features.map(f => `<li>✓ ${f}</li>`).join('')}
        </ul>
        <button class="hex-btn btn-primary">Upgrade</button>
      </div>
    `;
  });

  const html = `
    <!DOCTYPE html>
    <html lang="${lang}">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${content.title}</title>
      <link rel="stylesheet" href="/styles.css">
    </head>
    <body>
      <div class="stars"></div>
      <div class="language-switcher">
        <a href="/pricing?lang=es" class="lang-btn ${lang === 'es' ? 'active' : ''}">ES</a>
        <a href="/pricing?lang=en" class="lang-btn ${lang === 'en' ? 'active' : ''}">EN</a>
        <a href="/pricing?lang=ca" class="lang-btn ${lang === 'ca' ? 'active' : ''}">CA</a>
      </div>
      <div class="container">
        <div class="panel">
          <h1>${content.title}</h1>
          <div class="pricing-grid">
            ${plansHtml}
          </div>
          <a href="/" class="hex-btn btn-secondary">← ${lang === 'es' ? 'Atrás' : lang === 'ca' ? 'Enrere' : 'Back'}</a>
        </div>
      </div>
    </body>
    </html>
  `;
  return c.html(html);
});

// Stripe Webhook (simulated)
app.post('/webhooks/stripe', async (c) => {
  const body = await c.req.json();
  const { event_type, customer_id, subscription_id, plan } = body;

  if (event_type === 'customer.subscription.updated') {
    // Update user subscription in D1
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

  // Check if user exists, create if not
  const user = await c.env.DB.prepare(
    'SELECT id FROM users WHERE email = ?'
  ).bind(email).first();

  if (!user) {
    await c.env.DB.prepare(
      'INSERT INTO users (email, plan) VALUES (?, ?)'
    ).bind(email, plan).run();
  }

  // Generate Stripe checkout link (simplified)
  const checkoutUrl = `https://checkout.stripe.com/pay/cs_test_${btoa(`${email}:${plan}:${lang}`)}`;

  return c.json({
    checkout_url: checkoutUrl,
    plan: plan,
    price: PLANS[plan].price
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
  ).bind(email).first();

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
