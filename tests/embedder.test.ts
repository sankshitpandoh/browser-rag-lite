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
    await new Promise<void>((resolve, reject) => {
      jest.isolateModules(async () => {
        try {
          jest.resetModules();
          jest.doMock('@xenova/transformers', () => {
            return {
              pipeline: async () => async (_text: string) => [
                [1, 2],
                [3, 4],
              ],
            };
          });
          const fresh = await import('../src/embedder');
          const vec = await fresh.embed('world', {
            model: 'Xenova/all-MiniLM-L6-v2',
            pooling: 'mean',
            normalize: false,
          });
          expect(Array.from(vec)).toEqual([2, 3]);
          resolve();
        } catch (e) {
          reject(e);
        }
      });
    });
  });

  it('falls back to numeric fields if output is a plain object', async () => {
    await new Promise<void>((resolve, reject) => {
      jest.isolateModules(async () => {
        try {
          jest.resetModules();
          jest.doMock('@xenova/transformers', () => {
            return {
              pipeline: async () => async (_text: string) => ({ a: 1, b: 2, c: 'x' }),
            };
          });
          const fresh = await import('../src/embedder');
          const vec = await fresh.embed('misc', {
            model: 'Xenova/all-MiniLM-L6-v2',
            pooling: 'mean',
            normalize: false,
          });
          expect(Array.from(vec)).toEqual([1, 2]);
          resolve();
        } catch (e) {
          reject(e);
        }
      });
    });
  });
});


