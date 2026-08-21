// Recuperación de contexto para el asistente.
//
// Camino principal: búsqueda semántica en Vectorize (embeddings bge-m3, que es
// multilingüe — el corpus está en es/en/ca y los bge-*-en dejarían fuera dos
// de los tres idiomas).
//
// Camino de respaldo: el blob de definiciones que ya vivía en KV. Si Vectorize
// falla, no responde o no encuentra nada por encima del umbral, el asistente
// sigue contestando con lo de antes en vez de quedarse mudo. En una demo en
// directo eso importa más que la calidad marginal del contexto.

export const EMBEDDING_MODEL = '@cf/baai/bge-m3';
export const TOP_K = 4;

/** Por debajo de esto la coincidencia es ruido y preferimos no inyectarla. */
const MIN_SCORE = 0.4;

export interface RagResult {
  text: string;
  source: 'vectorize' | 'kv' | 'none';
  matches: number;
}

interface RagEnv {
  AI: Ai;
  KNOWLEDGE: KVNamespace;
  VECTORIZE?: VectorizeIndex;
}

export async function embed(ai: Ai, text: string): Promise<number[]> {
  const out = (await ai.run(EMBEDDING_MODEL as Parameters<Ai['run']>[0], {
    text: [text]
  } as never)) as { data?: number[][] };

  const vector = out?.data?.[0];
  if (!vector) throw new Error('El modelo de embeddings no devolvió vector');
  return vector;
}

export async function retrieveContext(
  env: RagEnv,
  lang: string,
  query: string
): Promise<RagResult> {
  if (env.VECTORIZE) {
    try {
      const vector = await embed(env.AI, query);
      const res = await env.VECTORIZE.query(vector, {
        topK: TOP_K,
        filter: { lang },
        returnMetadata: 'all'
      });

      const hits = (res?.matches ?? []).filter((m) => (m.score ?? 0) >= MIN_SCORE);

      if (hits.length > 0) {
        const text = hits
          .map((m) => {
            const meta = (m.metadata ?? {}) as { topic?: string; text?: string };
            return `- [${meta.topic ?? 'general'}] ${meta.text ?? ''}`;
          })
          .join('\n');
        return { text, source: 'vectorize', matches: hits.length };
      }
    } catch (error) {
      // No propagamos: la demo continúa con el respaldo de KV.
      console.error('Vectorize retrieval failed, falling back to KV:', error);
    }
  }

  try {
    const raw = await env.KNOWLEDGE.get(`context_${lang}`);
    if (raw) {
      // KV guarda un objeto {tema: definición}; lo aplanamos a líneas.
      let text = raw;
      try {
        const parsed = JSON.parse(raw) as Record<string, string>;
        text = Object.entries(parsed)
          .map(([topic, def]) => `- [${topic}] ${def}`)
          .join('\n');
      } catch {
        // Si no era JSON, lo usamos tal cual.
      }
      return { text, source: 'kv', matches: 0 };
    }
  } catch (error) {
    console.error('KV fallback failed:', error);
  }

  return { text: '', source: 'none', matches: 0 };
}
