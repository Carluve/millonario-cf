// Catálogo de modelos disponibles para el asistente.
//
// La URL es pública: el modelo llega en el body de la petición, así que NUNCA
// se pasa la cadena del cliente directamente a AI.run(). resolveModel() la
// valida contra esta lista blanca y cae al modelo por defecto si no encaja.

export interface ModelOption {
  id: string;
  label: string;
  vendor: string;
  note: string;
}

export const DEFAULT_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

export const MODELS: ModelOption[] = [
  {
    id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    label: 'Llama 3.3 70B',
    vendor: 'Meta',
    note: '70B cuantizado a fp8. El equilibrio por defecto entre calidad y latencia.'
  },
  {
    id: '@cf/meta/llama-4-scout-17b-16e-instruct',
    label: 'Llama 4 Scout 17B',
    vendor: 'Meta',
    note: 'Mixture-of-experts nativo multimodal. Más moderno, menos parámetros activos.'
  },
  {
    id: '@cf/openai/gpt-oss-120b',
    label: 'GPT-OSS 120B',
    vendor: 'OpenAI',
    note: 'El más grande del catálogo. Mejor razonamiento, algo más lento.'
  },
  {
    id: '@cf/qwen/qwen3.8-27b',
    label: 'Qwen 3.8 27B',
    vendor: 'Alibaba',
    note: 'Fuerte en multilingüe. Buen contraste frente a los modelos occidentales.'
  }
];

const ALLOWED = new Set(MODELS.map((m) => m.id));

/** Devuelve el id solo si está en la lista blanca; si no, el modelo por defecto. */
export function resolveModel(requested?: unknown): string {
  return typeof requested === 'string' && ALLOWED.has(requested) ? requested : DEFAULT_MODEL;
}

/** Nombre corto para mostrar en el panel de métricas. */
export function modelLabel(id: string): string {
  return MODELS.find((m) => m.id === id)?.label ?? id;
}

/**
 * Extrae el texto de la respuesta con independencia de la familia del modelo.
 *
 * Los Llama de Workers AI devuelven { response: "..." }. Los compatibles con
 * OpenAI (gpt-oss, qwen) devuelven { choices: [{ message: { content } }] } y
 * además traen un campo `reasoning` con el razonamiento interno que NO debe
 * mostrarse al usuario. Sin esta normalización, esos dos modelos pintaban
 * literalmente "[object Object]" en el chat.
 */
export function extractAnswer(out: unknown): string {
  if (typeof out === 'string') return out;
  if (!out || typeof out !== 'object') return '';

  const o = out as {
    response?: unknown;
    choices?: Array<{ message?: { content?: unknown } }>;
  };

  // Algunos modelos (Qwen) abren con saltos de línea sueltos.
  if (typeof o.response === 'string' && o.response.trim()) return o.response.trim();

  const content = o.choices?.[0]?.message?.content;
  if (typeof content === 'string' && content.trim()) return content.trim();

  return '';
}
