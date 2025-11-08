import { createRagDB } from '../src/index';

jest.mock('@xenova/transformers', () => {
  return {
    pipeline: async () => async (_text: string) => {
      // deterministic small vectors
      return [[1, 0, 0]];
    },
  };
});

describe('query topK behavior', () => {
  it('respects explicit topK limit', async () => {
    const db = await createRagDB({ name: 'topk-explicit' });
    await db.addDocuments(['a', 'b', 'c']);
    const res = await db.query('q', 1);
    expect(res.length).toBe(1);
  });
  it('uses default topK from config', async () => {
    const db = await createRagDB({ name: 'topk-default', topK: 2 });
    await db.addDocuments(['a', 'b', 'c']);
    const res = await db.query('q');
    expect(res.length).toBe(2);
  });
});


