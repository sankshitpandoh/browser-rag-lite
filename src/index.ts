import type { CreateOptions, RagDB, RagResult } from './types';
import { openDatabase, getAll, putMany } from './db';
import { embed } from './embedder';
import { cosineSimilarity } from './similarity';

const DEFAULTS = {
  name: 'ragdb',
  model: 'Xenova/all-MiniLM-L6-v2',
  pooling: 'mean' as const,
  normalize: true,
  topK: 3,
};

export async function createRagDB(options: CreateOptions = {}): Promise<RagDB> {
  const cfg = { ...DEFAULTS, ...options };
  const db = await openDatabase(cfg.name);

  async function addDocuments(texts: string[]): Promise<void> {
    const clean = texts.map((t) => t.trim()).filter((t) => t.length > 0);
    if (clean.length === 0) return;
    const vectors = await Promise.all(
      clean.map((t) => embed(t, { model: cfg.model, pooling: cfg.pooling, normalize: cfg.normalize })),
    );
    await putMany(db, clean, vectors);
  }

  async function query(queryText: string, topK?: number): Promise<RagResult[]> {
    const q = queryText.trim();
    if (!q) return [];
    const qVec = await embed(q, { model: cfg.model, pooling: cfg.pooling, normalize: cfg.normalize });
    const docs = await getAll(db);
    if (docs.length === 0) return [];
    const scores = docs.map((d) => ({
      id: d.id,
      text: d.text,
      score: cosineSimilarity(qVec, d.vector),
    }));
    scores.sort((a, b) => b.score - a.score);
    const k = Math.max(1, Math.min(typeof topK === 'number' ? topK : cfg.topK, scores.length));
    return scores.slice(0, k);
  }

  return { addDocuments, query };
}

export type { CreateOptions, RagDB, RagResult };


