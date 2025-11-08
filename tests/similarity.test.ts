import { cosineSimilarity, l2Normalize, meanPool } from '../src/similarity';

describe('similarity', () => {
  it('l2Normalize returns unit norm', () => {
    const v = new Float32Array([3, 4]);
    const n = l2Normalize(v);
    const norm = Math.hypot(...Array.from(n));
    expect(norm).toBeCloseTo(1, 5);
  });
  it('l2Normalize returns copy for zero vector', () => {
    const v = new Float32Array([0, 0, 0]);
    const n = l2Normalize(v);
    expect(Array.from(n)).toEqual([0, 0, 0]);
    expect(n).not.toBe(v);
  });

  it('cosineSimilarity basic cases', () => {
    const a = new Float32Array([1, 0, 0]);
    const b = new Float32Array([0, 1, 0]);
    const c = new Float32Array([1, 0, 0]);
    expect(cosineSimilarity(a, b)).toBeCloseTo(0, 5);
    expect(cosineSimilarity(a, c)).toBeCloseTo(1, 5);
  });

  it('meanPool averages rows', () => {
    const m = [
      [1, 2, 3],
      [3, 2, 1],
    ];
    const r = meanPool(m);
    expect(Array.from(r)).toEqual([2, 2, 2]);
  });
});


