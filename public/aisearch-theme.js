/**
 * Tema pixel-art para los componentes de Cloudflare AI Search.
 *
 * POR QUÉ EXISTE ESTE FICHERO
 *
 * 1) El atributo theme="dark" de los componentes no fuerza el modo oscuro: sus
 *    colores oscuros viven dentro de @media (prefers-color-scheme: dark). En un
 *    equipo con el sistema en modo claro —un portátil de aula, un proyector— el
 *    componente se queda sin los colores claros (los bloquea theme="dark") y sin
 *    los oscuros (no aplica la media query), y sale a medio pintar. Por eso la
 *    paleta se define entera y explícitamente en styles.css, sin depender de su
 *    tema.
 *
 * 2) Los componentes no exponen ::part(), así que las variables CSS no permiten
 *    tocar tamaños, bordes ni barras de scroll. Como el shadow root es abierto,
 *    aquí se le adjunta una hoja de estilos.
 *
 * ACOPLAMIENTO: los selectores de abajo son clases internas del bundle
 * v0.0.40, fijado en src/aisearch.ts. Si se sube de versión, revisar aquí.
 * Todo va defensivo: si un selector deja de existir, no se rompe nada.
 */

const PIXEL_CSS = `
  /* ---- Botón flotante: mismo lenguaje que el FAB del juego ---- */
  /* Mismo box-shadow que .chat-fab en styles.css, para que las dos burbujas
     del juego se lean como piezas del mismo conjunto. Las custom properties
     del documento se heredan dentro del shadow DOM, así que var() funciona. */
  .bubble-button {
    border-radius: 0 !important;
    border: none !important;
    background: var(--px-purple, #2d0a6e) !important;
    color: var(--px-gold, #ffd700) !important;
    box-shadow:
      inset -3px -3px 0 rgba(0, 0, 0, .4),
      inset 3px 3px 0 rgba(255, 255, 255, .15),
      0 4px 0 rgba(0, 0, 0, .4),
      0 0 0 3px var(--px-gold3, #cc8800),
      0 0 14px rgba(255, 215, 0, .35) !important;
    transition: transform .08s !important;
  }
  .bubble-button:hover { background: #4a1aaa !important; }
  .bubble-button:hover { transform: translateY(-2px) !important; }
  .bubble-button:active { transform: translateY(2px) !important; }

  /* ---- Ventana del chat: borde grueso y esquinas duras ---- */
  .chat-window {
    border-radius: 0 !important;
    border: 3px solid var(--search-snippet-border-color) !important;
    box-shadow:
      0 0 0 3px #0a0a2e,
      0 6px 0 rgba(0, 0, 0, .5) !important;
  }
  /* Más estrecha y más baja que por defecto: en la página del juego tapaba
     las respuestas B y D. */
  .chat-window.expanded {
    width: 380px !important;
    height: 430px !important;
    max-height: calc(100vh - 150px) !important;
  }

  /* El componente limita cada mensaje al ~80% del ancho. En una ventana
     estrecha eso deja tres palabras por línea y se lee fatal. */
  .chat-message { max-width: 96% !important; }
  .chat-message-bubble { border-radius: 0 !important; }
  .chat-message-avatar { border-radius: 0 !important; flex: 0 0 auto !important; }

  /* ---- Cabeceras, pies y separadores ---- */
  .chat-header,
  .chat-page-header,
  .sidebar-header {
    border-bottom: 2px solid var(--search-snippet-border-color) !important;
  }
  .powered-by {
    border-top: 2px solid var(--search-snippet-border-color) !important;
    opacity: .85;
  }
  .chat-sidebar {
    border-right: 2px solid var(--search-snippet-border-color) !important;
  }
  .chat-input-area {
    border-top: 2px solid var(--search-snippet-border-color) !important;
  }

  /* ---- Botones y campos: nada redondeado ---- */
  .new-chat-button,
  .icon-button,
  .header-button,
  .chat-list-item,
  button,
  input,
  textarea {
    border-radius: 0 !important;
  }
  .new-chat-button {
    box-shadow:
      inset -2px -2px 0 rgba(0, 0, 0, .4),
      inset 2px 2px 0 rgba(255, 255, 255, .18) !important;
  }
  textarea, input {
    border: 2px solid var(--search-snippet-border-color) !important;
  }

  /* ---- Barras de scroll a juego ---- */
  * { scrollbar-width: thin; scrollbar-color: #cc8800 #0a0a2e; }
  *::-webkit-scrollbar { width: 10px; height: 10px; }
  *::-webkit-scrollbar-track { background: #0a0a2e; }
  *::-webkit-scrollbar-thumb {
    background: #cc8800;
    border: 2px solid #0a0a2e;
  }

  /* ---- Móvil: que la ventana no se salga ---- */
  @media (max-width: 640px) {
    .chat-window.expanded {
      width: calc(100vw - 24px) !important;
      height: 60vh !important;
    }
  }
`;

function applyTheme(el) {
  const root = el && el.shadowRoot;
  if (!root || root.__pixelThemed) return;

  try {
    if ('adoptedStyleSheets' in root && typeof CSSStyleSheet !== 'undefined') {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(PIXEL_CSS);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    } else {
      throw new Error('sin adoptedStyleSheets');
    }
  } catch (e) {
    // Navegadores sin hojas construibles: <style> al final del shadow root.
    const style = document.createElement('style');
    style.textContent = PIXEL_CSS;
    root.appendChild(style);
  }

  root.__pixelThemed = true;
}

const TAGS = ['chat-bubble-snippet', 'chat-page-snippet'];

function sweep() {
  for (const tag of TAGS) {
    for (const el of document.querySelectorAll(tag)) applyTheme(el);
  }
}

for (const tag of TAGS) {
  if (window.customElements && customElements.whenDefined) {
    customElements.whenDefined(tag).then(sweep).catch(() => {});
  }
}

// El shadow root puede no existir aún cuando se define el elemento.
document.addEventListener('DOMContentLoaded', sweep);
sweep();
new MutationObserver(sweep).observe(document.documentElement, { childList: true, subtree: true });
