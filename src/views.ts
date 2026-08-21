export const getHomePage = (lang: string = 'es') => {
  const content = {
    es: {
      title: '¿Quién quiere ser Millonario?',
      subtitle: 'El Concurso de Educación Financiera',
      play: 'JUGAR',
      instructions: 'INSTRUCCIONES',
      credits: 'CRÉDITOS',
      architecture: 'ARQUITECTURA',
      aisearch: 'BUSCADOR IA',
      verifying: 'Verificando que eres humano...',
      startGame: 'COMENZAR'
    },
    en: {
      title: 'Who Wants to Be a Millionaire?',
      subtitle: 'The Financial Education Quiz',
      play: 'PLAY',
      instructions: 'INSTRUCTIONS',
      credits: 'CREDITS',
      architecture: 'ARCHITECTURE',
      aisearch: 'AI SEARCH',
      verifying: 'Verifying you are human...',
      startGame: 'START'
    },
    ca: {
      title: 'Qui vol ser Milionari?',
      subtitle: "El Concurs d'Educació Financera",
      play: 'JUGAR',
      instructions: 'INSTRUCCIONS',
      credits: 'CRÈDITS',
      architecture: 'ARQUITECTURA',
      aisearch: 'CERCADOR IA',
      verifying: 'Verificant que ets humà...',
      startGame: 'COMENÇAR'
    }
  };

  const t = content[lang] || content.es;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${t.title}</title>
    <link rel="stylesheet" href="/styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">
    <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
</head>
<body>
    <div class="bg-overlay"></div>
    <div class="spotlight spotlight-1"></div>
    <div class="spotlight spotlight-2"></div>

    <div class="language-switcher">
        <a href="/?lang=es" class="lang-btn ${lang === 'es' ? 'active' : ''}" data-lang="es">ES</a>
        <a href="/?lang=en" class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</a>
        <a href="/?lang=ca" class="lang-btn ${lang === 'ca' ? 'active' : ''}" data-lang="ca">CA</a>
    </div>

    <div class="container">
        <div class="home-content">
            <div class="logo-container">
                <img src="/logo.svg" alt="¿Quién quiere ser Millonario?" class="logo pulse" style="width: min(480px, 90vw); height: auto;" />
            </div>

            <h1 class="title glow">${t.title}</h1>
            <p class="subtitle">${t.subtitle}</p>

            <!-- Turnstile widget -->
            <div id="turnstile-container" class="turnstile-wrapper">
                <div class="cf-turnstile"
                     data-sitekey="0x4AAAAAACqSunAZDbZMN6Lz"
                     data-callback="onTurnstileSuccess"
                     data-theme="dark">
                </div>
                <p class="turnstile-hint">${t.verifying}</p>
            </div>

            <div class="menu-buttons" id="menu-buttons" style="display:none;">
                <a href="/game?lang=${lang}" class="millionaire-btn btn-primary">${t.play}</a>
                <a href="/instructions?lang=${lang}" class="millionaire-btn btn-secondary">${t.instructions}</a>
                <a href="/credits?lang=${lang}" class="millionaire-btn btn-secondary">${t.credits}</a>
                <a href="/architecture?lang=${lang}" class="millionaire-btn btn-secondary">${t.architecture}</a>
                <a href="/ask?lang=${lang}" class="millionaire-btn btn-secondary">${t.aisearch}</a>
            </div>
        </div>
    </div>

    <!-- Made with love footer -->
    <footer class="cloudflare-footer">
        <span>Made with</span>
        <span class="heart">❤️</span>
        <span>by</span>
        <span class="cloudflare-text">☁️ Cloudflare</span>
    </footer>

    <script>
        function onTurnstileSuccess(token) {
            document.getElementById('turnstile-container').style.display = 'none';
            document.getElementById('menu-buttons').style.display = 'grid';
            // Store token for potential server-side verification
            window.__turnstileToken = token;
        }
    </script>
</body>
</html>`;
};

export const getGamePage = (lang: string = 'es') => {
  const content = {
    es: { loading: 'Cargando pregunta...', help: 'AYUDA IA', levelLabel: 'Pregunta', priceLabel: 'Premio', askPlaceholder: '¿Tienes dudas? Pregúntame...', send: 'Enviar', thinking: 'Pensando...', back: '← SALIR', fiftyFifty: '50/50', phoneCall: 'Llamada', askAudience: 'Público' },
    en: { loading: 'Loading question...', help: 'AI HELP', levelLabel: 'Question', priceLabel: 'Prize', askPlaceholder: 'Have questions? Ask me...', send: 'Send', thinking: 'Thinking...', back: '← EXIT', fiftyFifty: '50/50', phoneCall: 'Phone', askAudience: 'Audience' },
    ca: { loading: 'Carregant pregunta...', help: 'AJUDA IA', levelLabel: 'Pregunta', priceLabel: 'Premi', askPlaceholder: 'Tens dubtes? Pregunta\'m...', send: 'Enviar', thinking: 'Pensant...', back: '← SORTIR', fiftyFifty: '50/50', phoneCall: 'Trucada', askAudience: 'Públic' }
  };

  const t = content[lang] || content.es;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>¿Quién quiere ser Millonario?</title>
    <link rel="stylesheet" href="/styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">
</head>
<body>
    <div class="bg-overlay"></div>
    <div class="spotlight spotlight-1"></div>
    <div class="spotlight spotlight-2"></div>

    <div class="language-switcher">
        <a href="/game?lang=es" class="lang-btn ${lang === 'es' ? 'active' : ''}" data-lang="es">ES</a>
        <a href="/game?lang=en" class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</a>
        <a href="/game?lang=ca" class="lang-btn ${lang === 'ca' ? 'active' : ''}" data-lang="ca">CA</a>
    </div>

    <div class="game-container">
        <!-- Prize Ladder (right side) -->
        <div class="prize-ladder" id="prize-ladder">
            <div class="ladder-title">PREMIOS</div>
            <div class="ladder-item" data-level="15">€ 1.000.000</div>
            <div class="ladder-item guaranteed" data-level="10">€ 32.000</div>
            <div class="ladder-item guaranteed" data-level="5">€ 1.000</div>
            <div class="ladder-item" data-level="4">€ 500</div>
            <div class="ladder-item" data-level="3">€ 300</div>
            <div class="ladder-item" data-level="2">€ 200</div>
            <div class="ladder-item active" data-level="1">€ 100</div>
        </div>

        <div class="main-game">
            <!-- Score Board -->
            <div class="header">
                <div class="score-board">
                    <div class="score-item">
                        <span class="label">${t.levelLabel}</span>
                        <span class="value" id="level">1</span>
                    </div>
                    <div class="score-item logo-small">
                        <img src="/logo.svg" alt="Logo" style="height:40px;width:auto;" />
                    </div>
                    <div class="score-item">
                        <span class="label">${t.priceLabel}</span>
                        <span class="value money" id="money">€ 0</span>
                    </div>
                </div>
            </div>

            <!-- Lifelines -->
            <div class="lifelines">
                <button class="lifeline-btn" id="lifeline-fifty" title="${t.fiftyFifty}" onclick="useFiftyFifty()">
                    <span class="lifeline-icon">50:50</span>
                </button>
                <button class="lifeline-btn" id="lifeline-phone" title="${t.phoneCall}" onclick="usePhoneCall()">
                    <span class="lifeline-icon">📞</span>
                </button>
                <button class="lifeline-btn" id="lifeline-audience" title="${t.askAudience}" onclick="askAudience()">
                    <span class="lifeline-icon">👥</span>
                </button>
            </div>

            <!-- Question Panel -->
            <div class="question-panel">
                <div id="question-content" class="loading">
                    <p>${t.loading}</p>
                </div>
            </div>

            <!-- Options in diamond/circle layout -->
            <div class="options-grid" id="options-grid">
                <!-- Options will be loaded dynamically -->
            </div>

            <div class="action-buttons">
                <a href="/?lang=${lang}" class="millionaire-btn btn-back">${t.back}</a>
            </div>
        </div>
    </div>

    <!-- Floating AI Chat Button -->
    <button id="chat-toggle" class="chat-fab" title="Asistente IA">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2a10 10 0 0 1 10 10c0 5.5-4.5 10-10 10a10 10 0 0 1-10-10A10 10 0 0 1 12 2z"/>
            <circle cx="12" cy="10" r="3"/>
            <path d="M12 13c-4 0-6 2-6 4v1h12v-1c0-2-2-4-6-4z"/>
        </svg>
        <span class="fab-pulse"></span>
    </button>

    <!-- AI Chat Panel -->
    <div id="chat-panel" class="chat-panel hidden">
        <div class="chat-header">
            <div class="chat-avatar">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="8" r="5"/>
                    <path d="M3 21v-2a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7v2"/>
                </svg>
            </div>
            <div class="chat-title">
                <h3>Asistente Millonario</h3>
                <span class="chat-status">🟢 Online</span>
            </div>
            <button id="chat-close" class="chat-close-btn">&times;</button>
        </div>

        <div id="chat-messages" class="chat-messages">
            <div class="chat-message ai-message">
                <div class="message-avatar">🧠</div>
                <div class="message-bubble">
                    <p>${lang === 'es' ? '¡Hola! Soy tu asistente de educación financiera. ¿En qué puedo ayudarte con la pregunta actual?' : lang === 'ca' ? 'Hola! Sóc el teu assistent d\'educació financera. En què puc ajudar-te amb la pregunta actual?' : 'Hello! I\'m your financial education assistant. How can I help you with the current question?'}</p>
                </div>
            </div>
        </div>

        <div class="chat-meta">
            <label class="chat-meta-label" for="chat-model">${lang === 'en' ? 'Model' : 'Model'}</label>
            <select id="chat-model" class="chat-model-select" title="${lang === 'es' ? 'Cambia el modelo en caliente' : lang === 'ca' ? 'Canvia el model en calent' : 'Switch model on the fly'}"></select>
            <label class="chat-cache-toggle" title="${lang === 'es' ? 'Con caché la respuesta llega entera (y repetida vuelve en ~40 ms). Sin caché, se escribe token a token.' : lang === 'ca' ? 'Amb cau la resposta arriba sencera (i repetida torna en ~40 ms). Sense cau, s\'escriu token a token.' : 'With cache the answer arrives whole (and a repeat returns in ~40 ms). Without cache, it types out token by token.'}">
                <input type="checkbox" id="chat-cache"> ${lang === 'en' ? 'Gateway cache' : lang === 'ca' ? 'Cau gateway' : 'Caché gateway'}
            </label>
            <span id="chat-metrics" class="chat-metrics"></span>
        </div>

        <div class="chat-input-container">
            <textarea id="chat-input" placeholder="${t.askPlaceholder}" rows="2"></textarea>
            <button id="chat-send" class="chat-send-btn">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2 21l21-9L2 3v7l15 2-15 2v7z"/>
                </svg>
            </button>
        </div>
    </div>

    <!-- Game Over / Win Modal -->
    <div id="result-modal" class="modal hidden">
        <div class="modal-content">
            <h2 id="result-title">¡Resultado!</h2>
            <p id="result-text"></p>
            <div class="modal-actions">
                <button onclick="restartGame()" class="millionaire-btn btn-primary">Jugar de nuevo</button>
                <a href="/?lang=${lang}" class="millionaire-btn btn-secondary">Inicio</a>
            </div>
        </div>
    </div>

    <script>
        let currentLang = '${lang}';
        let currentQuestion = null;
        let score = 0;
        let level = 1;
        let chatHistory = [];
        let lifelinesUsed = { fifty: false, phone: false, audience: false };

        const PRIZES = [0, 100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];

        // Chat functionality
        const chatToggle = document.getElementById('chat-toggle');
        const chatPanel = document.getElementById('chat-panel');
        const chatClose = document.getElementById('chat-close');
        const chatInput = document.getElementById('chat-input');
        const chatSend = document.getElementById('chat-send');
        const chatMessages = document.getElementById('chat-messages');

        chatToggle.addEventListener('click', () => {
            chatPanel.classList.toggle('hidden');
            chatToggle.classList.toggle('active');
            if (!chatPanel.classList.contains('hidden')) {
                chatInput.focus();
            }
        });

        chatClose.addEventListener('click', () => {
            chatPanel.classList.add('hidden');
            chatToggle.classList.remove('active');
        });

        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });

        chatSend.addEventListener('click', sendMessage);

        const chatModel = document.getElementById('chat-model');
        const chatMetrics = document.getElementById('chat-metrics');
        const chatCache = document.getElementById('chat-cache');

        // Por debajo de este umbral es imposible que un modelo de 70B haya
        // generado los tokens: la respuesta viene de la cache del AI Gateway.
        const CACHE_MS = 200;

        const FALLBACK_TEXT = '${lang === 'es' ? 'Lo siento, no pude procesar tu pregunta.' : lang === 'ca' ? 'Ho sento, no he pogut processar la teva pregunta.' : 'Sorry, I could not process your question.'}';
        const CONN_ERROR = '${lang === 'es' ? 'Error de conexión. Intenta de nuevo.' : lang === 'ca' ? 'Error de connexió. Torna-ho a provar.' : 'Connection error. Try again.'}';

        // Carga el catalogo de modelos permitido por el servidor.
        (async function loadModels() {
            try {
                const res = await fetch('/api/models');
                const data = await res.json();
                chatModel.innerHTML = '';
                data.models.forEach(function (m) {
                    const opt = document.createElement('option');
                    opt.value = m.id;
                    opt.textContent = m.label + ' · ' + m.vendor;
                    opt.title = m.note;
                    if (m.id === data.default) opt.selected = true;
                    chatModel.appendChild(opt);
                });
            } catch (e) {
                chatModel.style.display = 'none';
            }
        })();

        function renderMetrics(meta) {
            // Por debajo del umbral no ha habido generación: solo la caché del
            // gateway puede devolver un 70B en esos tiempos.
            const cached = meta.gateway && meta.total_ms < CACHE_MS;
            const bits = [];
            bits.push('<b>' + escapeHtml(meta.model_label) + '</b>');
            if (cached) {
                bits.push('<span class="metric-cache">' + meta.total_ms + ' ms · ${lang === 'es' ? 'caché AI Gateway' : lang === 'ca' ? 'cau AI Gateway' : 'AI Gateway cache'}</span>');
            } else {
                if (meta.gateway) {
                    bits.push(meta.total_ms + ' ms ${lang === 'en' ? 'via gateway' : lang === 'ca' ? 'via gateway' : 'vía gateway'}');
                } else {
                    bits.push(meta.ttft_ms + ' ms ${lang === 'en' ? 'to first token' : lang === 'ca' ? 'al primer token' : 'al primer token'}');
                    bits.push(meta.total_ms + ' ms total');
                }
            }
            if (meta.rag_source === 'vectorize') {
                bits.push('<span class="metric-rag">RAG · ' + meta.rag_matches + ' ${lang === 'en' ? 'chunks' : 'fragmentos'}</span>');
            } else if (meta.rag_source === 'kv') {
                bits.push('<span class="metric-rag">KV fallback</span>');
            }
            chatMetrics.innerHTML = bits.join(' · ');
        }

        function createAiBubble() {
            const msgDiv = document.createElement('div');
            msgDiv.className = 'chat-message ai-message';
            const avatar = document.createElement('div');
            avatar.className = 'message-avatar';
            avatar.textContent = '🧠';
            const bubble = document.createElement('div');
            bubble.className = 'message-bubble';
            const p = document.createElement('p');
            p.className = 'streaming';
            bubble.appendChild(p);
            msgDiv.appendChild(avatar);
            msgDiv.appendChild(bubble);
            chatMessages.appendChild(msgDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            return p;
        }

        async function sendMessage() {
            const message = chatInput.value.trim();
            if (!message) return;

            addMessageToUI(message, 'user');
            chatInput.value = '';
            chatInput.disabled = true;
            chatSend.disabled = true;
            chatMetrics.innerHTML = '';

            const thinkingId = addThinkingIndicator();

            const questionContext = currentQuestion
                ? 'Pregunta actual del quiz: "' + currentQuestion.question + '"\\nOpciones: A) ' + currentQuestion.option_a + ', B) ' + currentQuestion.option_b + ', C) ' + currentQuestion.option_c + ', D) ' + currentQuestion.option_d
                : '';

            chatHistory.push({ role: 'user', content: message });

            let paragraph = null;
            let answer = '';

            const payload = {
                question: message,
                lang: currentLang,
                model: chatModel.value || undefined,
                questionContext: questionContext,
                chatHistory: chatHistory.slice(-6)
            };

            // Con la caché activada usamos el camino JSON, que sí pasa por el AI
            // Gateway. No se puede tener las dos cosas: el gateway acumula la
            // respuesta entera para poder cachearla, así que no hay streaming.
            if (chatCache.checked) {
                try {
                    const res = await fetch('/api/ask-ai', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    const data = await res.json();
                    removeThinkingIndicator(thinkingId);
                    const text = data.answer || FALLBACK_TEXT;
                    addMessageToUI(text, 'ai');
                    if (!data.error) {
                        chatHistory.push({ role: 'assistant', content: text });
                        renderMetrics({
                            model_label: data.model_label,
                            total_ms: data.latency_ms,
                            ttft_ms: data.latency_ms,
                            gateway: true,
                            rag_source: data.rag_source,
                            rag_matches: data.rag_matches
                        });
                    }
                } catch (e) {
                    removeThinkingIndicator(thinkingId);
                    addMessageToUI(CONN_ERROR, 'ai', 'error');
                }
                chatInput.disabled = false;
                chatSend.disabled = false;
                chatInput.focus();
                return;
            }

            try {
                const response = await fetch('/api/ask-ai/stream', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!response.ok || !response.body) throw new Error('stream unavailable');

                removeThinkingIndicator(thinkingId);
                paragraph = createAiBubble();

                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let buffer = '';

                while (true) {
                    const step = await reader.read();
                    if (step.done) break;
                    buffer += decoder.decode(step.value, { stream: true });

                    const events = buffer.split('\\n\\n');
                    buffer = events.pop();

                    for (let i = 0; i < events.length; i++) {
                        const line = events[i].trim();
                        if (line.indexOf('data:') !== 0) continue;
                        const payload = line.slice(5).trim();
                        if (payload === '[DONE]' || !payload) continue;

                        let obj;
                        try { obj = JSON.parse(payload); } catch (e) { continue; }

                        if (obj.__meta) { renderMetrics(obj.__meta); continue; }

                        // Llama manda el token en .response; los compatibles con
                        // OpenAI (gpt-oss, qwen) en choices[0].delta.content.
                        var token = '';
                        if (typeof obj.response === 'string') token = obj.response;
                        else if (obj.choices && obj.choices[0] && obj.choices[0].delta && typeof obj.choices[0].delta.content === 'string') token = obj.choices[0].delta.content;

                        if (token) {
                            // Algunos modelos abren con saltos de línea sueltos.
                            if (!answer) token = token.replace(/^\\s+/, '');
                            answer += token;
                            // textContent, no innerHTML: la salida del modelo no se interpreta como HTML.
                            paragraph.textContent = answer;
                            chatMessages.scrollTop = chatMessages.scrollHeight;
                        }
                    }
                }

                if (paragraph) paragraph.classList.remove('streaming');

                if (answer) {
                    chatHistory.push({ role: 'assistant', content: answer });
                } else if (paragraph) {
                    paragraph.textContent = FALLBACK_TEXT;
                }
            } catch (error) {
                removeThinkingIndicator(thinkingId);
                if (paragraph) {
                    paragraph.classList.remove('streaming');
                    if (!answer) paragraph.textContent = CONN_ERROR;
                } else {
                    addMessageToUI(CONN_ERROR, 'ai', 'error');
                }
            }

            chatInput.disabled = false;
            chatSend.disabled = false;
            chatInput.focus();
        }

        function addMessageToUI(text, sender, type = '') {
            const msgDiv = document.createElement('div');
            msgDiv.className = \`chat-message \${sender}-message \${type}\`;

            if (sender === 'user') {
                msgDiv.innerHTML = \`
                    <div class="message-bubble"><p>\${escapeHtml(text)}</p></div>
                    <div class="message-avatar">👤</div>
                \`;
            } else {
                msgDiv.innerHTML = \`
                    <div class="message-avatar">🧠</div>
                    <div class="message-bubble"><p>\${escapeHtml(text)}</p></div>
                \`;
            }

            chatMessages.appendChild(msgDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }

        function addThinkingIndicator() {
            const id = 'thinking-' + Date.now();
            const msgDiv = document.createElement('div');
            msgDiv.id = id;
            msgDiv.className = 'chat-message ai-message thinking';
            msgDiv.innerHTML = \`
                <div class="message-avatar">🧠</div>
                <div class="message-bubble">
                    <div class="typing-indicator"><span></span><span></span><span></span></div>
                </div>
            \`;
            chatMessages.appendChild(msgDiv);
            chatMessages.scrollTop = chatMessages.scrollHeight;
            return id;
        }

        function removeThinkingIndicator(id) {
            const el = document.getElementById(id);
            if (el) el.remove();
        }

        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        async function loadQuestion() {
            document.getElementById('question-content').classList.add('loading');
            document.getElementById('question-content').innerHTML = '<p>${t.loading}</p>';
            document.getElementById('options-grid').innerHTML = '';

            try {
                const response = await fetch(\`/api/question?lang=\${currentLang}&level=\${Math.min(level, 15)}\`);
                const data = await response.json();
                renderQuestion(data);
                updatePrizeLadder();
            } catch (error) {
                console.error('Error loading question:', error);
            }
        }

        function renderQuestion(question) {
            currentQuestion = question;
            const questionEl = document.getElementById('question-content');
            questionEl.classList.remove('loading');
            questionEl.innerHTML = \`<h2>\${question.question}</h2>\`;

            const grid = document.getElementById('options-grid');
            grid.innerHTML = '';
            const options = ['a', 'b', 'c', 'd'];
            const labels = ['A', 'B', 'C', 'D'];
            options.forEach((opt, idx) => {
                const btn = document.createElement('button');
                btn.className = 'option-btn';
                btn.dataset.option = opt;
                btn.innerHTML = \`<span class="option-letter">\${labels[idx]}</span><span class="option-text">\${question['option_' + opt]}</span>\`;
                btn.onclick = () => selectOption(opt);
                grid.appendChild(btn);
            });
        }

        function selectOption(selected) {
            const correct = currentQuestion.answer === selected;
            document.querySelectorAll('.option-btn').forEach(btn => {
                btn.disabled = true;
                if (btn.dataset.option === currentQuestion.answer) {
                    btn.classList.add('correct');
                } else if (btn.dataset.option === selected && !correct) {
                    btn.classList.add('incorrect');
                }
            });

            if (correct) {
                score = PRIZES[Math.min(level, 15)];
                document.getElementById('money').textContent = '€ ' + score.toLocaleString('es-ES');
                if (level >= 15) {
                    setTimeout(() => showResult(true), 1500);
                } else {
                    level++;
                    document.getElementById('level').textContent = level;
                    setTimeout(loadQuestion, 2000);
                }
            } else {
                // Find guaranteed prize
                const guaranteed = level >= 10 ? PRIZES[10] : (level >= 5 ? PRIZES[5] : 0);
                setTimeout(() => showResult(false, guaranteed), 1500);
            }
        }

        function updatePrizeLadder() {
            document.querySelectorAll('.ladder-item').forEach(item => {
                item.classList.remove('active');
                const itemLevel = parseInt(item.dataset.level);
                if (itemLevel === level) item.classList.add('active');
                if (itemLevel < level) item.classList.add('passed');
            });
        }

        function showResult(won, guaranteedPrize = 0) {
            const modal = document.getElementById('result-modal');
            const title = document.getElementById('result-title');
            const text = document.getElementById('result-text');

            if (won) {
                title.textContent = '🏆 ¡MILLONARIO!';
                text.textContent = '¡Enhorabuena! Has ganado €1.000.000 respondiendo todas las preguntas.';
            } else {
                title.textContent = '❌ Respuesta Incorrecta';
                text.textContent = \`Te vas a casa con €\${guaranteedPrize.toLocaleString('es-ES')}. ¡Sigue practicando!\`;
            }

            modal.classList.remove('hidden');
        }

        function restartGame() {
            document.getElementById('result-modal').classList.add('hidden');
            score = 0;
            level = 1;
            lifelinesUsed = { fifty: false, phone: false, audience: false };
            document.getElementById('level').textContent = level;
            document.getElementById('money').textContent = '€ 0';
            // Reset lifelines
            ['fifty', 'phone', 'audience'].forEach(l => {
                document.getElementById('lifeline-' + l).disabled = false;
                document.getElementById('lifeline-' + l).classList.remove('used');
            });
            loadQuestion();
        }

        function useFiftyFifty() {
            if (lifelinesUsed.fifty || !currentQuestion) return;
            lifelinesUsed.fifty = true;
            document.getElementById('lifeline-fifty').disabled = true;
            document.getElementById('lifeline-fifty').classList.add('used');

            const correct = currentQuestion.answer;
            const options = ['a', 'b', 'c', 'd'].filter(o => o !== correct);
            // Randomly pick 2 wrong answers to hide
            const toHide = options.sort(() => Math.random() - 0.5).slice(0, 2);
            toHide.forEach(opt => {
                const btn = document.querySelector(\`[data-option="\${opt}"]\`);
                if (btn) btn.style.visibility = 'hidden';
            });
        }

        function usePhoneCall() {
            if (lifelinesUsed.phone || !currentQuestion) return;
            lifelinesUsed.phone = true;
            document.getElementById('lifeline-phone').disabled = true;
            document.getElementById('lifeline-phone').classList.add('used');

            // Simulate phone call - 80% chance of correct hint
            const correct = currentQuestion.answer;
            const hint = Math.random() < 0.8 ? correct : ['a','b','c','d'].find(o => o !== correct);
            const labels = {a:'A', b:'B', c:'C', d:'D'};
            alert(\`📞 Tu amigo dice: "Creo que la respuesta es la opción \${labels[hint]}..."\`);
        }

        function askAudience() {
            if (lifelinesUsed.audience || !currentQuestion) return;
            lifelinesUsed.audience = true;
            document.getElementById('lifeline-audience').disabled = true;
            document.getElementById('lifeline-audience').classList.add('used');

            const correct = currentQuestion.answer;
            const options = ['a', 'b', 'c', 'd'];
            const results = {};
            let remaining = 100;
            options.forEach((opt, idx) => {
                if (idx === options.length - 1) {
                    results[opt] = remaining;
                } else if (opt === correct) {
                    results[opt] = Math.floor(Math.random() * 30) + 50;
                    remaining -= results[opt];
                } else {
                    const val = Math.floor(Math.random() * (remaining / (options.length - idx)));
                    results[opt] = val;
                    remaining -= val;
                }
            });

            const labels = {a:'A', b:'B', c:'C', d:'D'};
            const msg = options.map(o => \`\${labels[o]}: \${results[o]}%\`).join(' | ');
            alert(\`👥 El público ha votado:\\n\${msg}\`);
        }

        // Load first question
        loadQuestion();
    </script>

    <!-- Made with love footer -->
    <footer class="cloudflare-footer">
        <span>Made with</span>
        <span class="heart">❤️</span>
        <span>by</span>
        <span class="cloudflare-text">☁️ Cloudflare</span>
    </footer>
</body>
</html>`;
};

export const getInstructionsPage = (lang: string = 'es') => {
  const content = {
    es: {
      title: '¿Cómo Jugar?',
      text: `<ul>
        <li>🎯 Responde <strong>15 preguntas</strong> de educación financiera para ganar <strong>€1.000.000</strong>.</li>
        <li>💰 Cada pregunta correcta incrementa tu premio.</li>
        <li>🛡️ Hay <strong>2 salvavidas garantizados</strong>: en la pregunta 5 (€1.000) y en la 10 (€32.000).</li>
        <li>📞 <strong>Comodín 50:50</strong>: elimina 2 respuestas incorrectas.</li>
        <li>📞 <strong>Llamada a un amigo</strong>: recibe una pista de un amigo.</li>
        <li>👥 <strong>El público</strong>: mira cómo vota el público.</li>
        <li>🧠 <strong>Asistente IA</strong>: pulsa el botón flotante para pedir ayuda al asistente.</li>
      </ul>`
    },
    en: {
      title: 'How to Play?',
      text: `<ul>
        <li>🎯 Answer <strong>15 questions</strong> about financial education to win <strong>€1,000,000</strong>.</li>
        <li>💰 Each correct answer increases your prize.</li>
        <li>🛡️ There are <strong>2 guaranteed lifelines</strong>: at question 5 (€1,000) and at 10 (€32,000).</li>
        <li>📞 <strong>50:50</strong>: removes 2 wrong answers.</li>
        <li>📞 <strong>Phone a friend</strong>: get a hint from a friend.</li>
        <li>👥 <strong>Ask the audience</strong>: see how the audience votes.</li>
        <li>🧠 <strong>AI Assistant</strong>: tap the floating button to ask the AI assistant.</li>
      </ul>`
    },
    ca: {
      title: 'Com Jugar?',
      text: `<ul>
        <li>🎯 Respon <strong>15 preguntes</strong> d'educació financera per guanyar <strong>€1.000.000</strong>.</li>
        <li>💰 Cada resposta correcta incrementa el teu premi.</li>
        <li>🛡️ Hi ha <strong>2 salvavides garantits</strong>: a la pregunta 5 (€1.000) i a la 10 (€32.000).</li>
        <li>📞 <strong>50:50</strong>: elimina 2 respostes incorrectes.</li>
        <li>📞 <strong>Truca un amic</strong>: rep una pista d'un amic.</li>
        <li>👥 <strong>El públic</strong>: mira com vota el públic.</li>
        <li>🧠 <strong>Assistent IA</strong>: prem el botó flotant per demanar ajuda.</li>
      </ul>`
    }
  };

  const t = content[lang] || content.es;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${t.title}</title>
    <link rel="stylesheet" href="/styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">
</head>
<body>
    <div class="bg-overlay"></div>
    <div class="spotlight spotlight-1"></div>
    <div class="spotlight spotlight-2"></div>
    <div class="container">
        <div class="panel">
            <h1>${t.title}</h1>
            ${t.text}
            <a href="/?lang=${lang}" class="millionaire-btn btn-primary" style="margin-top:30px;">← ${lang === 'es' ? 'Atrás' : lang === 'ca' ? 'Enrere' : 'Back'}</a>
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
</html>`;
};

export const getArchitecturePage = (lang: string = 'es') => {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Arquitectura</title>
    <link rel="stylesheet" href="/styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
</head>
<body>
    <div class="bg-overlay"></div>
    <div class="spotlight spotlight-1"></div>
    <div class="spotlight spotlight-2"></div>
    <div class="container">
        <div class="architecture-panel">
            <h1>🏗️ Arquitectura - ¿Quién quiere ser Millonario?</h1>
            <div class="mermaid">
graph TD
    classDef gold fill:#FFD700,stroke:#FF8C00,stroke-width:2px,color:#1a0533;
    classDef cloudflare fill:#f38020,stroke:#fff,stroke-width:2px,color:#fff;
    classDef db fill:#1a0533,stroke:#FFD700,stroke-width:2px,color:#FFD700;

    User["👤 Jugador"] -->|HTTPS + Turnstile| CF["☁️ Cloudflare Network"]
    CF -->|Routing| Worker["⚙️ Worker millonario\nHono.js"]

    subgraph "¿Quién quiere ser Millonario? App"
        Worker -->|Static Assets| Assets["📂 HTML/CSS\nImágenes"]
        Worker -->|SQL Query| D1["🛢️ D1 Database\nPreguntas Quiz"]
        Worker -->|Validación| TS["🛡️ Turnstile\nBot Protection"]

        Worker -->|1· embedding de la pregunta| EMB["🔢 bge-m3\nmultilingüe ES/EN/CA"]
        EMB -->|vector 1024d| VEC["🧭 Vectorize\nmillonario-knowledge\n48 fragmentos"]
        VEC -->|2· top-4 filtrado por idioma| Worker
        Worker -.->|respaldo si Vectorize falla| KV["🗄️ KV Store\nfallback"]

        Worker -->|3a· caché ON| GW["🔀 AI Gateway\nmillonario-gw · caché 300s\nrespuesta entera"]
        GW -->|inferencia| AI["🧠 Workers AI\nmodelo seleccionable"]
        Worker -->|3b· caché OFF: directo| AI
        AI -->|SSE token a token| Worker
    end

    CF -->|snippets embebidos| AS["🔎 AI Search gestionado\ninstancia millonario"]
    AS -->|indexa solo| R2["🪣 R2\nmillonario-knowledge-docs\n48 documentos"]

    class User gold;
    class CF,Worker,AI,GW,EMB,AS cloudflare;
    class D1,KV,VEC,R2 db;
    class TS gold;
            </div>

            <div class="arch-notes">
                <h2>${lang === 'en' ? 'What to watch in the demo' : lang === 'ca' ? 'Què mirar a la demo' : 'Qué mirar en la demo'}</h2>
                <ol>
                    <li><strong>${lang === 'en' ? 'Real retrieval' : lang === 'ca' ? 'Recuperació real' : 'Recuperación real'}.</strong> ${lang === 'en' ? 'The question is embedded with bge-m3 and matched against 48 chunks in Vectorize, filtered by language. The metrics bar shows how many chunks fed the answer.' : lang === 'ca' ? 'La pregunta es converteix en vector amb bge-m3 i es compara amb 48 fragments a Vectorize, filtrats per idioma. La barra de mètriques mostra quants fragments han alimentat la resposta.' : 'La pregunta se convierte en vector con bge-m3 y se compara con 48 fragmentos en Vectorize, filtrados por idioma. La barra de métricas indica cuántos fragmentos alimentaron la respuesta.'}</li>
                    <li><strong>Streaming.</strong> ${lang === 'en' ? 'Tokens are painted as they arrive over SSE, so you see time-to-first-token, not just the total.' : lang === 'ca' ? 'Els tokens es pinten a mesura que arriben per SSE, així es veu el temps fins al primer token, no només el total.' : 'Los tokens se pintan según llegan por SSE, así se ve el tiempo hasta el primer token, no solo el total.'}</li>
                    <li><strong>${lang === 'en' ? 'Cache versus streaming' : lang === 'ca' ? 'Cau contra streaming' : 'Caché contra streaming'}.</strong> ${lang === 'en' ? 'The two pull against each other, and the toggle in the chat shows it. Cache on: the call goes through the AI Gateway, which must hold the whole answer to store it, so there is no streaming — but ask the same question twice and the second reply returns in tens of milliseconds instead of seconds. Cache off: the Worker calls the model directly and the first token lands in around 700 ms.' : lang === 'ca' ? 'Els dos tiren en direccions oposades, i l\'interruptor del xat ho ensenya. Amb cau: la crida passa per l\'AI Gateway, que ha d\'acumular la resposta sencera per desar-la, així que no hi ha streaming — però repeteix la pregunta i la segona resposta torna en desenes de mil·lisegons. Sense cau: el Worker crida el model directament i el primer token arriba cap als 700 ms.' : 'Los dos tiran en direcciones opuestas, y el interruptor del chat lo enseña. Con caché: la llamada pasa por el AI Gateway, que necesita acumular la respuesta entera para guardarla, así que no hay streaming — pero repite la pregunta y la segunda respuesta vuelve en decenas de milisegundos en vez de segundos. Sin caché: el Worker llama al modelo directamente y el primer token llega sobre los 700 ms.'}</li>
                    <li><strong>${lang === 'en' ? 'Model switching' : lang === 'ca' ? 'Canvi de model' : 'Cambio de modelo'}.</strong> ${lang === 'en' ? 'The selector swaps the model live across four vendors. The server validates it against an allow-list.' : lang === 'ca' ? 'El selector canvia el model en calent entre quatre proveïdors. El servidor el valida contra una llista blanca.' : 'El selector cambia el modelo en caliente entre cuatro proveedores. El servidor lo valida contra una lista blanca.'}</li>
                    <li><strong>${lang === 'en' ? 'Hand-built RAG versus managed product' : lang === 'ca' ? 'RAG fet a mà contra producte gestionat' : 'RAG a mano contra producto gestionado'}.</strong> ${lang === 'en' ? 'Two assistants run side by side on purpose. The one on the left of the game is ours: we wrote the embedding, retrieval and prompt code. The one on the right is Cloudflare AI Search, which indexes an R2 bucket on its own and serves chat and search with no retrieval code of ours. Same corpus, same question — compare the answers and the effort each one cost.' : lang === 'ca' ? 'Dos assistents conviuen a propòsit. El de l\'esquerra del joc és el nostre: hi hem escrit el codi d\'embeddings, recuperació i prompt. El de la dreta és Cloudflare AI Search, que indexa un bucket R2 pel seu compte i serveix xat i cerca sense codi de recuperació nostre. Mateix corpus, mateixa pregunta: compara les respostes i l\'esforç que ha costat cadascuna.' : 'Dos asistentes conviven a propósito. El de la izquierda del juego es el nuestro: hemos escrito el código de embeddings, recuperación y prompt. El de la derecha es Cloudflare AI Search, que indexa un bucket R2 por su cuenta y sirve chat y búsqueda sin código de recuperación nuestro. Mismo corpus, misma pregunta: compara las respuestas y el esfuerzo que ha costado cada una.'}</li>
                </ol>
            </div>

            <a href="/?lang=${lang}" class="millionaire-btn btn-primary">← ${lang === 'es' ? 'Atrás' : lang === 'ca' ? 'Enrere' : 'Back'}</a>
        </div>
    </div>

    <!-- Made with love footer -->
    <footer class="cloudflare-footer">
        <span>Made with</span>
        <span class="heart">❤️</span>
        <span>by</span>
        <span class="cloudflare-text">☁️ Cloudflare</span>
    </footer>

    <script>
        mermaid.initialize({ startOnLoad: true, theme: 'dark' });
        mermaid.contentLoaded();
    </script>
</body>
</html>`;
};
