import { createRagDB } from '../src/index';

jest.mock('@xenova/transformers', () => {
  return {
    pipeline: async () => async (_text: string) => {
      return [[1, 0, 0]]; // simple fixed embedding
    },
  };
});

describe('public API edge cases', () => {
  it('query on empty DB returns empty array', async () => {
    const db = await createRagDB({ name: 'edge-empty' });
    const res = await db.query('anything');
    expect(res).toEqual([]);
  });

  it('skips whitespace-only documents and handles empty query', async () => {
    const db = await createRagDB({ name: 'edge-skip' });
    await db.addDocuments(['   ', '\n']);
    const res = await db.query('   ');
    expect(res).toEqual([]);
  });
});


