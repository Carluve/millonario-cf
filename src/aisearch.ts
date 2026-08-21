// Integración con Cloudflare AI Search (el producto gestionado).
//
// Convive a propósito con el asistente propio del juego: uno es un RAG montado
// a mano sobre Vectorize (embeddings, recuperación y prompt escritos por
// nosotros) y el otro es el producto gestionado, que indexa un bucket R2 y
// expone chat y búsqueda sin escribir nada de eso. En clase se ven los dos.
//
// Instancia: "millonario" (tipo r2, fuente millonario-knowledge-docs).
// Los componentes web se sirven desde el endpoint público de la instancia y
// llaman a POST /search y POST /chat/completions sobre esa misma base.

export const AI_SEARCH_ENDPOINT =
  'https://9224ce9e-2a43-4afc-a08b-a77f7600fbcb.search.ai.cloudflare.com';

/** Versión del bundle de componentes. Comprobada viva antes de fijarla. */
export const AI_SEARCH_SNIPPET_VERSION = 'v0.0.40';

const SNIPPET_SRC = `${AI_SEARCH_ENDPOINT}/assets/${AI_SEARCH_SNIPPET_VERSION}/search-snippet.es.js`;

interface Strings {
  placeholder: string;
  title: string;
  intro: string;
  back: string;
  compare: string;
}

const T: Record<string, Strings> = {
  es: {
    placeholder: 'Pregunta sobre educación financiera…',
    title: 'Buscador con IA',
    intro:
      'Esto es <strong>Cloudflare AI Search</strong>: el producto gestionado. Indexa por su cuenta el corpus de educación financiera guardado en R2 y responde con las fuentes que ha recuperado. No hay código de recuperación escrito por nosotros detrás de esta página.',
    back: 'Volver al juego',
    compare:
      'Compáralo con el asistente del juego, que hace lo mismo pero con un RAG construido a mano sobre Vectorize.'
  },
  en: {
    placeholder: 'Ask about financial education…',
    title: 'AI Search',
    intro:
      'This is <strong>Cloudflare AI Search</strong>: the managed product. It indexes the financial-education corpus stored in R2 on its own and answers with the sources it retrieved. There is no retrieval code of ours behind this page.',
    back: 'Back to the game',
    compare:
      'Compare it with the in-game assistant, which does the same thing with a hand-built RAG on Vectorize.'
  },
  ca: {
    placeholder: 'Pregunta sobre educació financera…',
    title: 'Cercador amb IA',
    intro:
      "Això és <strong>Cloudflare AI Search</strong>: el producte gestionat. Indexa pel seu compte el corpus d'educació financera desat a R2 i respon amb les fonts que ha recuperat. No hi ha codi de recuperació nostre darrere d'aquesta pàgina.",
    back: 'Torna al joc',
    compare:
      "Compara'l amb l'assistent del joc, que fa el mateix amb un RAG construït a mà sobre Vectorize."
  }
};

function strings(lang: string): Strings {
  return T[lang] || T.es;
}

/** Etiqueta <script> que carga los componentes. Va en el <head>. */
export function aiSearchScript(): string {
  return `<script type="module" src="${SNIPPET_SRC}"></script>
  <script type="module" src="/aisearch-theme.js"></script>`;
}

/** Burbuja flotante. Va antes de </body>. */
export function aiSearchBubble(lang: string): string {
  const t = strings(lang);
  return `<chat-bubble-snippet
    api-url="${AI_SEARCH_ENDPOINT}"
    placeholder="${t.placeholder}"
    max-results="6"
  ></chat-bubble-snippet>`;
}

/**
 * Inyecta script y burbuja en cualquier página ya renderizada.
 * Se aplica en un único punto del router en vez de en cada vista.
 */
export function withAiSearch(html: string, lang: string): string {
  let out = html;
  if (out.includes('</head>')) {
    out = out.replace('</head>', `  ${aiSearchScript()}\n</head>`);
  }
  if (out.includes('</body>')) {
    out = out.replace('</body>', `  ${aiSearchBubble(lang)}\n</body>`);
  }
  return out;
}

/** Página dedicada con el componente de chat a pantalla completa. */
export function getAskPage(lang: string): string {
  const t = strings(lang);
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t.title}</title>
  <link rel="stylesheet" href="/styles.css">
  <link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">
  ${aiSearchScript()}
</head>
<body>
  <div class="bg-overlay"></div>
  <div class="spotlight spotlight-1"></div>
  <div class="spotlight spotlight-2"></div>

  <div class="container">
    <div class="panel ask-panel">
      <h1>${t.title}</h1>
      <p class="ask-intro">${t.intro}</p>

      <div class="ask-chat">
        <chat-page-snippet
          api-url="${AI_SEARCH_ENDPOINT}"
          placeholder="${t.placeholder}"
          max-results="6"
        ></chat-page-snippet>
      </div>

      <p class="ask-compare">${t.compare}</p>
      <a href="/game?lang=${lang}" class="millionaire-btn btn-primary">← ${t.back}</a>
    </div>
  </div>

  <footer class="cloudflare-footer">
    <span>Made with</span>
    <span class="heart">❤️</span>
    <span>by</span>
    <span class="cloudflare-text">☁️ Cloudflare</span>
  </footer>
</body>
</html>`;
}
