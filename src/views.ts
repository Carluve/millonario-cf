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
        <a href="/?lang=es" class="lang-btn ${lang === 'es' ? 'active' : ''}">ES</a>
        <a href="/?lang=en" class="lang-btn ${lang === 'en' ? 'active' : ''}">EN</a>
        <a href="/?lang=ca" class="lang-btn ${lang === 'ca' ? 'active' : ''}">CA</a>
    </div>

    <div class="container">
        <div class="home-content">
            <div class="logo-container">
                <img src="/logo.png" alt="Sabadell" class="logo pulse">
            </div>
            
            <h1 class="title glow">${t.title}</h1>
            <p class="subtitle">${t.subtitle}</p>
            
            <div class="menu-buttons">
                <a href="/game" class="hex-btn btn-primary">${t.play}</a>
                <a href="/instructions?lang=${lang}" class="hex-btn btn-secondary">${t.instructions}</a>
                <a href="/credits?lang=${lang}" class="hex-btn btn-secondary">${t.credits}</a>
                <a href="/architecture?lang=${lang}" class="hex-btn btn-secondary">${t.architecture}</a>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/htmx.org"></script>
</body>
</html>`;
};

export const getGamePage = (lang: string = 'es') => {
  const content = {
    es: { loading: 'Cargando pregunta...', help: 'AYUDA IA', levelLabel: 'Nivel', priceLabel: 'Dinero' },
    en: { loading: 'Loading question...', help: 'AI HELP', levelLabel: 'Level', priceLabel: 'Money' },
    ca: { loading: 'Carregant pregunta...', help: 'AJUDA IA', levelLabel: 'Nivell', priceLabel: 'Diners' }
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
        <a href="/game?lang=es" class="lang-btn ${lang === 'es' ? 'active' : ''}">ES</a>
        <a href="/game?lang=en" class="lang-btn ${lang === 'en' ? 'active' : ''}">EN</a>
        <a href="/game?lang=ca" class="lang-btn ${lang === 'ca' ? 'active' : ''}">CA</a>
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
            <a href="/" class="hex-btn btn-back">← ATRÁS</a>
            <button id="help-btn" class="hex-btn btn-help">${t.help}</button>
        </div>
    </div>

    <!-- AI Help Modal -->
    <div id="ai-modal" class="modal hidden">
        <div class="modal-content">
            <button class="modal-close">&times;</button>
            <h2>🧠 Sabadell Sage AI</h2>
            <div id="chat-history" class="chat-history"></div>
            <div class="chat-input-area">
                <textarea id="user-question" placeholder="Pregunta sobre educación financiera..." rows="3"></textarea>
                <button id="send-btn" class="hex-btn btn-primary">Enviar</button>
            </div>
        </div>
    </div>

    <script>
        let currentLang = '${lang}';
        let currentQuestion = null;
        let score = 0;
        let level = 1;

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

        // AI Help
        document.getElementById('help-btn').addEventListener('click', () => {
            document.getElementById('ai-modal').classList.remove('hidden');
        });

        document.querySelector('.modal-close').addEventListener('click', () => {
            document.getElementById('ai-modal').classList.add('hidden');
        });

        document.getElementById('send-btn').addEventListener('click', async () => {
            const question = document.getElementById('user-question').value;
            if (!question.trim()) return;

            document.getElementById('chat-history').innerHTML += \`
                <div class="chat-message user-msg">
                    <p>\${question}</p>
                </div>
            \`;

            try {
                const response = await fetch('/api/ask-ai', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ question, lang: currentLang })
                });
                const data = await response.json();
                document.getElementById('chat-history').innerHTML += \`
                    <div class="chat-message ai-msg">
                        <p>\${data.answer}</p>
                    </div>
                \`;
                document.getElementById('user-question').value = '';
            } catch (error) {
                console.error('Error asking AI:', error);
            }
        });

        // Load first question
        loadQuestion();
    </script>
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
</head>
<body>
    <div class="stars"></div>
    <div class="container">
        <div class="panel">
            <h1>${t.title}</h1>
            <p>${t.text}</p>
            <a href="/" class="hex-btn btn-primary">← Atrás</a>
        </div>
    </div>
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
            <a href="/" class="hex-btn btn-primary">← Atrás</a>
        </div>
    </div>
    <script>
        mermaid.initialize({ startOnLoad: true, theme: 'dark' });
        mermaid.contentLoaded();
    </script>
</body>
</html>`;
};
