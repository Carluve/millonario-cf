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
app.use('/logo.svg', serveStatic({ path: './public/logo.svg' }));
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
      text: '<p><strong>Sabadell Fin-Quest</strong> - Juego Educativo</p><p>Desarrollado con Cloudflare Workers, D1, KV, Workers AI y Hono.js</p><p>Diseño: Corporate Retro-Futurism</p>',
      back: 'Atrás'
    },
    en: {
      title: 'Credits',
      text: '<p><strong>Sabadell Fin-Quest</strong> - Educational Game</p><p>Built with Cloudflare Workers, D1, KV, Workers AI, and Hono.js</p><p>Design: Corporate Retro-Futurism</p>',
      back: 'Back'
    },
    ca: {
      title: 'Crèdits',
      text: '<p><strong>Sabadell Fin-Quest</strong> - Joc Educatiu</p><p>Desenvolupat amb Cloudflare Workers, D1, KV, Workers AI i Hono.js</p><p>Disseny: Corporate Retro-Futurism</p>',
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
      <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
    </head>
    <body>
      <div class="stars"></div>
      <div class="container">
        <div class="panel">
          <h1>${content.title}</h1>
          ${content.text}
          <a href="/?lang=${lang}" class="hex-btn btn-primary">← ${content.back}</a>
        </div>
      </div>
      
      <!-- Made with love footer -->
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

// API: Ask AI (Sabadell Sage) with Monetization + AI Gateway + Context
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
    }, 402); // 402 Payment Required
  }

  try {
    // Get context from KV first
    let knowledgeContext = await c.env.KNOWLEDGE.get(`context_${lang}`);
    if (!knowledgeContext) {
      knowledgeContext = 'Financial education context about banking, savings, and investments.';
    }

    // Build comprehensive system prompt
    const languageMap = { es: 'Spanish', en: 'English', ca: 'Catalan' };
    const targetLanguage = languageMap[lang] || 'Spanish';
    
    const systemPrompt = `You are Sabadell Sage, a friendly and knowledgeable financial education AI assistant. 
Your role is to help users understand financial concepts in simple, easy-to-understand language suitable for children, teenagers, and seniors.

IMPORTANT GUIDELINES:
- Always respond in ${targetLanguage}
- Keep responses concise (under 150 words)
- Use simple analogies and examples
- Be encouraging and supportive
- If the user asks about a quiz question, help them understand the concept without directly giving the answer
- Focus on educational value

KNOWLEDGE BASE:
${knowledgeContext}

${questionContext ? `CURRENT QUIZ CONTEXT:\n${questionContext}\n\nThe user may be asking for help understanding this question. Guide them to learn the concept.` : ''}`;

    // Build messages array with chat history for context continuity
    const messages = [
      { role: 'system', content: systemPrompt }
    ];

    // Add recent chat history (last 3 exchanges max)
    if (chatHistory && chatHistory.length > 0) {
      const recentHistory = chatHistory.slice(-6);
      recentHistory.forEach(msg => {
        messages.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content
        });
      });
    }

    // Add current question
    messages.push({ role: 'user', content: question });

    // Call Workers AI with AI Gateway integration
    // The AI binding automatically routes through AI Gateway when configured
    const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct', {
      messages: messages,
      max_tokens: 300,
      temperature: 0.7
    });

    // Extract the text response
    const answer = response.response || 'No response generated';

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
      model: 'llama-3.1-8b-instruct',
      ai_gateway: c.env.AI_GATEWAY_ID || 'default'
    });
  } catch (error) {
    console.error('AI Error:', error);
    const errorMessages = {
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
