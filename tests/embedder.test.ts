import { embed } from '../src/embedder';

jest.mock('@xenova/transformers', () => {
  return {
    pipeline: async () => async (_text: string) => {
      // Return an object with a data field (flat numeric array)
      return { data: [1, 2, 3, 4] };
    },
  };
});

describe('embedder', () => {
  it('embeds text using data field and normalizes by default', async () => {
    const vec = await embed('hello', { model: 'Xenova/all-MiniLM-L6-v2', pooling: 'mean', normalize: true });
    // normalized vector has unit norm
    const norm = Math.hypot(...Array.from(vec));
    expect(norm).toBeCloseTo(1, 5);
    expect(vec.length).toBe(4);
  });

  it('handles nested array outputs (tokens x dims)', async () => {
    // Override mock to return nested arrays
    (jest.requireMock('@xenova/transformers') as any).pipeline = async () => async (_text: string) => {
      return [
        [1, 2],
        [3, 4],
      ];
    };
    const vec = await embed('world', { model: 'Xenova/all-MiniLM-L6-v2', pooling: 'mean', normalize: false });
    expect(Array.from(vec)).toEqual([2, 3]);
  });
});


