import { openDatabase, getAll, putMany } from '../src/db';

describe('db', () => {
  it('stores and retrieves documents', async () => {
    const db = await openDatabase('testdb');
    const texts = ['hello', 'world'];
    const vecs = [new Float32Array([1, 0]), new Float32Array([0, 1])];
    await putMany(db, texts, vecs);
    const all = await getAll(db);
    expect(all.length).toBe(2);
    expect(all[0]).toHaveProperty('id');
    expect(all[0].text).toBe('hello');
    expect(Array.from(all[0].vector)).toEqual([1, 0]);
  });
});


