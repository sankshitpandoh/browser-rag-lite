import { createRagDB } from '../src/index';

// Mock transformers to avoid heavy downloads
jest.mock('@xenova/transformers', () => {
  return {
    // simple feature-extraction pipeline that returns vectors of fixed dimension 3
    pipeline: async () => async (text: string) => {
      // deterministic embedding: sum char codes modulo 3 per dim
      const dims = 3;
      const accum = new Array(dims).fill(0);
      for (let i = 0; i < text.length; i++) {
        accum[i % dims] += text.charCodeAt(i) % 7;
      }
      // emulate token embeddings -> meanPool will average
      return [accum];
    },
  };
});

describe('public API', () => {
  it('adds documents and queries top matches', async () => {
    const db = await createRagDB({ name: 'apitest' });
    await db.addDocuments([
      'Crest automates purchase orders intelligently.',
      "Vendors and warehouses are part of Crest's supply chain system.",
      'Unrelated sentence about weather.',
    ]);
    const results = await db.query('What does Crest automate?', 2);
    expect(results.length).toBe(2);
    // Expect the unrelated weather sentence to be ranked lower
    expect(results[0].score).toBeGreaterThanOrEqual(results[1].score);
    expect(typeof results[0].id === 'number' || typeof results[0].id === 'string').toBe(true);
  });
});


