export const getHomePage = (lang: string = 'es') => {
  const content = {
    es: {
      title: 'Sabadell Fin-Quest',
      subtitle: 'El Concurso de Educación Financiera',
      play: 'JUGAR',
      instructions: 'INSTRUCCIONES',
      credits: 'CRÉDITOS',
      architecture: 'ARQUITECTURA'
    },
    en: {
      title: 'Sabadell Fin-Quest',
      subtitle: 'The Financial Education Quiz',
      play: 'PLAY',
      instructions: 'INSTRUCTIONS',
      credits: 'CREDITS',
      architecture: 'ARCHITECTURE'
    },
    ca: {
      title: 'Sabadell Fin-Quest',
      subtitle: "L'Concurs d'Educació Financera",
      play: 'JUGAR',
      instructions: 'INSTRUCCIONS',
      credits: 'CRÈDITS',
      architecture: 'ARQUITECTURA'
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
    <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="stars"></div>
    <div class="language-switcher">
        <a href="/?lang=es" class="lang-btn ${lang === 'es' ? 'active' : ''}" data-lang="es">ES</a>
        <a href="/?lang=en" class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</a>
        <a href="/?lang=ca" class="lang-btn ${lang === 'ca' ? 'active' : ''}" data-lang="ca">CA</a>
    </div>

    <div class="container">
        <div class="home-content">
            <div class="logo-container">
                <svg class="logo pulse" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 70" style="width: 280px; height: 70px;">
                    <circle cx="32" cy="35" r="28" fill="#009ee3"/>
                    <text x="32" y="46" font-family="Arial, sans-serif" font-size="32" font-weight="bold" fill="white" text-anchor="middle">B</text>
                    <text x="75" y="48" font-family="Arial, Helvetica, sans-serif" font-size="38" font-weight="bold" fill="#ffffff">Sabadell</text>
                </svg>
            </div>
            
            <h1 class="title glow">${t.title}</h1>
            <p class="subtitle">${t.subtitle}</p>
            
            <div class="menu-buttons">
                <a href="/game?lang=${lang}" class="hex-btn btn-primary">${t.play}</a>
                <a href="/instructions?lang=${lang}" class="hex-btn btn-secondary">${t.instructions}</a>
                <a href="/credits?lang=${lang}" class="hex-btn btn-secondary">${t.credits}</a>
                <a href="/architecture?lang=${lang}" class="hex-btn btn-secondary">${t.architecture}</a>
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

    <script src="https://cdn.jsdelivr.net/npm/htmx.org"></script>
</body>
</html>`;
};

export const getGamePage = (lang: string = 'es') => {
  const content = {
    es: { loading: 'Cargando pregunta...', help: 'AYUDA IA', levelLabel: 'Nivel', priceLabel: 'Dinero', askPlaceholder: '¿Tienes dudas sobre esta pregunta? Pregúntame...', send: 'Enviar', thinking: 'Pensando...' },
    en: { loading: 'Loading question...', help: 'AI HELP', levelLabel: 'Level', priceLabel: 'Money', askPlaceholder: 'Have questions about this? Ask me...', send: 'Send', thinking: 'Thinking...' },
    ca: { loading: 'Carregant pregunta...', help: 'AJUDA IA', levelLabel: 'Nivell', priceLabel: 'Diners', askPlaceholder: 'Tens dubtes sobre aquesta pregunta? Pregunta\'m...', send: 'Enviar', thinking: 'Pensant...' }
  };

  const t = content[lang] || content.es;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sabadell Fin-Quest - ${t.loading}</title>
    <link rel="stylesheet" href="/styles.css">
    <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="stars"></div>
    
    <div class="language-switcher">
        <a href="/game?lang=es" class="lang-btn ${lang === 'es' ? 'active' : ''}" data-lang="es">ES</a>
        <a href="/game?lang=en" class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</a>
        <a href="/game?lang=ca" class="lang-btn ${lang === 'ca' ? 'active' : ''}" data-lang="ca">CA</a>
    </div>

    <div class="game-container">
        <div class="header">
            <div class="score-board">
                <div class="score-item">
                    <span class="label">${t.levelLabel}</span>
                    <span class="value" id="level">1</span>
                </div>
                <div class="score-item">
                    <span class="label">${t.priceLabel}</span>
                    <span class="value money" id="money">€ 0</span>
                </div>
            </div>
        </div>

        <div class="question-panel">
            <div id="question-content" class="loading">
                <p>${t.loading}</p>
            </div>
        </div>

        <div class="options-grid" id="options-grid">
            <!-- Options will be loaded here -->
        </div>

        <div class="action-buttons">
            <a href="/?lang=${lang}" class="hex-btn btn-back">← ATRÁS</a>
        </div>
    </div>

    <!-- Floating AI Chat Button -->
    <button id="chat-toggle" class="chat-fab" title="Sabadell Sage AI">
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
                <h3>Sabadell Sage</h3>
                <span class="chat-status">🟢 Online</span>
            </div>
            <button id="chat-close" class="chat-close-btn">&times;</button>
        </div>
        
        <div id="chat-messages" class="chat-messages">
            <div class="chat-message ai-message">
                <div class="message-avatar">🧠</div>
                <div class="message-bubble">
                    <p>${lang === 'es' ? '¡Hola! Soy Sabadell Sage, tu asistente de educación financiera. ¿En qué puedo ayudarte con la pregunta actual?' : lang === 'ca' ? 'Hola! Sóc Sabadell Sage, el teu assistent d\'educació financera. En què puc ajudar-te amb la pregunta actual?' : 'Hello! I\'m Sabadell Sage, your financial education assistant. How can I help you with the current question?'}</p>
                </div>
            </div>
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

    <script>
        let currentLang = '${lang}';
        let currentQuestion = null;
        let score = 0;
        let level = 1;
        let chatHistory = [];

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

        async function sendMessage() {
            const message = chatInput.value.trim();
            if (!message) return;

            // Add user message to UI
            addMessageToUI(message, 'user');
            chatInput.value = '';
            chatInput.disabled = true;
            chatSend.disabled = true;

            // Add thinking indicator
            const thinkingId = addThinkingIndicator();

            // Build context from current question
            const questionContext = currentQuestion ? 
                \`Pregunta actual del quiz: "\${currentQuestion.question}"\\nOpciones: A) \${currentQuestion.option_a}, B) \${currentQuestion.option_b}, C) \${currentQuestion.option_c}, D) \${currentQuestion.option_d}\` : 
                '';

            // Add to chat history for context
            chatHistory.push({ role: 'user', content: message });

            try {
                const response = await fetch('/api/ask-ai', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        question: message, 
                        lang: currentLang,
                        questionContext: questionContext,
                        chatHistory: chatHistory.slice(-6) // Last 3 exchanges for context
                    })
                });
                
                const data = await response.json();
                removeThinkingIndicator(thinkingId);
                
                if (data.error && data.upgrade_needed) {
                    addMessageToUI(data.error, 'ai', 'upgrade');
                } else {
                    const answer = data.answer || '${lang === 'es' ? 'Lo siento, no pude procesar tu pregunta.' : lang === 'ca' ? 'Ho sento, no he pogut processar la teva pregunta.' : 'Sorry, I could not process your question.'}';
                    addMessageToUI(answer, 'ai');
                    chatHistory.push({ role: 'assistant', content: answer });
                }
            } catch (error) {
                removeThinkingIndicator(thinkingId);
                addMessageToUI('${lang === 'es' ? 'Error de conexión. Intenta de nuevo.' : lang === 'ca' ? 'Error de connexió. Torna-ho a provar.' : 'Connection error. Try again.'}', 'ai', 'error');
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
                    <div class="message-bubble">
                        <p>\${escapeHtml(text)}</p>
                    </div>
                    <div class="message-avatar">👤</div>
                \`;
            } else {
                msgDiv.innerHTML = \`
                    <div class="message-avatar">🧠</div>
                    <div class="message-bubble">
                        <p>\${text}</p>
                    </div>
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
                    <div class="typing-indicator">
                        <span></span><span></span><span></span>
                    </div>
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
            try {
                const response = await fetch(\`/api/question?lang=\${currentLang}&level=\${level}\`);
                const data = await response.json();
                renderQuestion(data);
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
            options.forEach(opt => {
                const btn = document.createElement('button');
                btn.className = 'hex-btn option-btn';
                btn.dataset.option = opt;
                btn.textContent = question['option_' + opt];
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
                score += level === 1 ? 500 : 1000;
                document.getElementById('money').textContent = '€ ' + score;
                setTimeout(() => {
                    level++;
                    document.getElementById('level').textContent = level;
                    loadQuestion();
                }, 1500);
            }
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
      title: 'Cómo Jugar',
      text: 'Responde correctamente las preguntas sobre educación financiera. Cada respuesta correcta suma dinero. Usa la IA para obtener ayuda.'
    },
    en: {
      title: 'How to Play',
      text: 'Answer financial education questions correctly. Each correct answer adds money. Use AI to get help.'
    },
    ca: {
      title: 'Com Jugar',
      text: "Respon correctament les preguntes sobre educació financera. Cada resposta correcta suma diners. Usa la IA per obtenir ajuda."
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
    <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="stars"></div>
    <div class="container">
        <div class="panel">
            <h1>${t.title}</h1>
            <p>${t.text}</p>
            <a href="/?lang=${lang}" class="hex-btn btn-primary">← ${lang === 'es' ? 'Atrás' : lang === 'ca' ? 'Enrere' : 'Back'}</a>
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
    <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
</head>
<body>
    <div class="stars"></div>
    <div class="container">
        <div class="architecture-panel">
            <h1>🏗️ Arquitectura Sabadell Fin-Quest</h1>
            <div class="mermaid">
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
            </div>
            <a href="/?lang=${lang}" class="hex-btn btn-primary">← ${lang === 'es' ? 'Atrás' : lang === 'ca' ? 'Enrere' : 'Back'}</a>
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
